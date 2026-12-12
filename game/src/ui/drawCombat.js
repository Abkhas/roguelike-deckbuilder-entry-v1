// The fight screen: header, the stage with you and the hive, the fanned hand, the nectar bead, and
// the piles. It also publishes every clickable rectangle through `combatLayout`, so input handling
// never guesses where something was drawn.

import { W, H, COL, FONT, CARD, LAYOUT, SEASONS, TUNING, WEAVE } from '../config.js';
import { resolveCard, CARDS } from '../content/cards.js';
import { statusChips, outgoingDamage } from '../engine/status.js';
import { livingEnemies, forkQuote, echoPreview, playCard } from '../engine/combat.js';
import { roundRect, text, caps, bar, chip, glow, dot, hex, wrap } from './theme.js';
import { drawCreature, drawPlayer, drawGlyph } from './art.js';
import { drawCard, drawCardBack } from './cards.js';
import { drawBackdrop } from './backdrop.js';
import { drawFeedback } from './fx.js';
import { relicDef, RELICS } from '../content/relics.js';
import { codexTotals } from '../engine/run.js';
import { ENCOUNTERS, enemyDef, ENEMIES } from '../content/enemies.js';
import { EVENTS } from '../content/events.js';

const HAND_TOP = 402;
const HAND_GAP = 116;
const HAND_LEFT = 170;
const HAND_RIGHT = 830;

export function combatLayout(combat) {
  const alive = combat.enemies.map((e, i) => ({ e, i })).filter(({ e }) => e.alive);
  const n = Math.max(1, alive.length);
  const scale = n === 1 ? 1.28 : n === 2 ? 1.06 : 0.92;
  const spread = n === 1 ? 0 : n === 2 ? 190 : 150;
  const centerX = n === 1 ? 690 : 720;
  const foes = alive.map(({ e, i }, k) => ({
    enemy: e, index: i,
    x: centerX + (k - (n - 1) / 2) * spread,
    y: 338,
    scale,
  }));

  const hand = combat.hand;
  const count = hand.length;
  const gap = count > 1 ? Math.min(HAND_GAP, (HAND_RIGHT - HAND_LEFT - CARD.w) / (count - 1)) : 0;
  const startX = Math.round(W / 2 - ((count - 1) * gap + CARD.w) / 2);
  const cards = hand.map((card, i) => {
    const mid = (count - 1) / 2;
    const off = i - mid;
    const rot = count > 1 ? (off / Math.max(1, mid)) * 0.05 : 0;
    return {
      card, index: i,
      x: startX + i * gap,
      y: HAND_TOP + Math.abs(off) * 4,
      rot,
    };
  });
  return {
    foes, hand: cards,
    player: { x: 206, y: 348 },
    energy: { x: 74, y: 500, r: 39 },
    endTurn: { x: 840, y: 516, w: 162, h: 48 },
    fork: {
      harvest: { x: 318, y: 56, w: 186, h: 48 },
      ripen: { x: 508, y: 56, w: 186, h: 48 },
    },
    rail: { x: 706, y: 56, w: 300, h: 48 },
    weave: { x: 22, y: 434 },
    drawPile: { x: 20, y: 556 },
    discardPile: { x: 954, y: 556 },
  };
}

const ROAD_GLYPH = {
  skirmish: 'sting', elite: 'hammer', rest: 'nurse', market: 'jar', drift: 'gaze', boss: 'crown',
};

/** The frame's boss, named on the road so the crown always says who holds it. */
function crownName(run, combat) {
  if (combat.kind === 'boss' && combat.enemies[0]) return combat.enemies[0].def.name.toUpperCase();
  const id = ENCOUNTERS[run.act]?.boss;
  const def = id ? enemyDef(id) : null;
  return def ? def.name.toUpperCase() : 'THE CROWN';
}

// The road beneath the fight: one cell per row of the frame, climbed cells lit, the next one ringed,
// and the crown at the end named. Kept small so it reads at a glance and never crowds the fight.
function drawRoad(ctx, run, combat) {
  const actMap = run.acts[run.act - 1];
  if (!actMap) return;
  const x = 12;
  const y = 110;
  const w = 486;
  const h = 84;
  roundRect(ctx, x, y, w, h, 10);
  ctx.fillStyle = 'rgba(16,8,3,0.84)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,200,120,0.3)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // one cell per row: the one walked where the run has been, else the row's last, so the line reads as a road.
  const road = actMap.rows.map((row) => row.find((n) => run.visited.includes(n.id)) ?? row[row.length - 1]);
  const climbed = actMap.rows.filter((row) => row.some((n) => run.visited.includes(n.id))).length;

  caps(ctx, 'THE ROAD', x + 12, y + 16, { size: 9, color: '#c2925a', spacing: 2 });
  text(ctx, `${climbed} / ${actMap.rows.length} CELLS`, x + w - 12, y + 16, {
    size: 8, align: 'right', color: '#d3aa70', font: FONT.mono,
  });

  const left = x + 26;
  const right = x + w - 26;
  const ny = y + 50;
  const step = (right - left) / Math.max(1, road.length - 1);

  for (let i = 1; i < road.length; i += 1) {
    const ax = left + (i - 1) * step;
    const bx = left + i * step;
    const lit = run.visited.includes(road[i - 1].id) && run.visited.includes(road[i].id);
    ctx.beginPath();
    ctx.moveTo(ax, ny);
    ctx.lineTo(bx, ny);
    ctx.strokeStyle = lit ? 'rgba(255,208,130,0.8)' : 'rgba(200,150,90,0.24)';
    ctx.lineWidth = lit ? 3.2 : 1.6;
    if (!lit) ctx.setLineDash([4, 5]);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  road.forEach((node, i) => {
    const cx = left + i * step;
    const visited = run.visited.includes(node.id);
    const here = node.row === run.row;
    const boss = node.type === 'boss';
    const r = boss ? 12 : 9;

    if (here) glow(ctx, cx, ny, boss ? 38 : 26, 'rgba(255,196,90,0.5)', 0.6);
    hex(ctx, cx, ny, r, Math.PI / 6);
    const fill = ctx.createLinearGradient(cx, ny - r, cx, ny + r);
    if (visited) {
      fill.addColorStop(0, boss ? '#ffdf9a' : '#f0b445');
      fill.addColorStop(1, boss ? '#c9820f' : '#a9701a');
    } else {
      fill.addColorStop(0, 'rgba(52,30,14,0.95)');
      fill.addColorStop(1, 'rgba(26,14,6,0.95)');
    }
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = visited ? '#ffe6b4' : boss ? 'rgba(255,200,120,0.6)' : 'rgba(210,160,100,0.42)';
    ctx.lineWidth = visited ? 1.4 : 1.1;
    ctx.stroke();
    drawGlyph(ctx, ROAD_GLYPH[node.type] ?? 'sting', cx, ny - 1, boss ? 11 : 8.5, visited ? '#3a1c04' : 'rgba(240,196,132,0.72)');

    if (here) {
      ctx.beginPath();
      ctx.arc(cx, ny, r + 5, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,235,180,0.95)';
      ctx.lineWidth = 1.8;
      ctx.setLineDash([3, 4]);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  });

  text(ctx, `${crownName(run, combat)} WAITS AT THE CROWN`, x + w / 2, y + 80, {
    size: 10.5, align: 'center', weight: 'bold', color: '#ffd9a0', font: FONT.small, spacing: 1.1,
  });
}

function drawHeader(ctx, run, combat) {
  ctx.save();
  ctx.fillStyle = 'rgba(14,6,2,0.82)';
  ctx.fillRect(0, 0, W, 54);
  ctx.fillStyle = 'rgba(255,190,100,0.22)';
  ctx.fillRect(0, 52, W, 1.5);

  // you
  drawGlyph(ctx, 'comb', 28, 26, 13, '#ffce7a');
  text(ctx, 'YOU', 44, 20, { size: 9, weight: 'bold', color: '#c69a5e', spacing: 1.4, font: FONT.small });
  text(ctx, `${combat.player.hp}/${combat.player.maxHp}`, 44, 40, { size: 19, weight: 'bold', color: COL.cream, font: FONT.display });
  bar(ctx, 110, 28, 74, 8, combat.player.hp / combat.player.maxHp, { fill: COL.crimson, fillTop: '#e2594a', fillBottom: '#8f1d18' });

  drawGlyph(ctx, 'bead', 206, 27, 10, '#ffd873');
  text(ctx, 'SAP', 220, 20, { size: 8, weight: 'bold', color: '#c69a5e', spacing: 1.2, font: FONT.small });
  text(ctx, `${run.gold}`, 220, 34, { size: 15, weight: 'bold', color: COL.gold, font: FONT.display });

  // THE HEARTH: one big number. At zero the run is over, so it never hides behind a tooltip.
  const low = combat.hearth <= 3;
  const flame = low ? '#ff7d5c' : '#ffb45c';
  drawGlyph(ctx, 'candle', 262, 28, 12, flame);
  text(ctx, 'HEARTH', 282, 20, { size: 8, weight: 'bold', color: low ? '#ff9a82' : '#c69a5e', spacing: 1.4, font: FONT.small });
  text(ctx, `${combat.hearth}`, 282, 42, { size: 23, weight: 'bold', color: low ? '#ff8a70' : COL.cream, font: FONT.display });
  text(ctx, `/${combat.maxHearth}`, 316, 42, { size: 9, color: '#9d7448', font: FONT.mono });

  // where we are
  caps(ctx, `FRAME ${run.act}  \u00b7  ${['THE LOWER COMB', 'THE GLASS FRAME', 'THE CROWN COMB'][run.act - 1]}`, W / 2, 22, {
    size: 13, align: 'center', color: '#f3d6a2', spacing: 2.4,
  });
  const room = combat.kind === 'boss' ? (run.act === 3 ? 'THE CROWN' : 'BOSS CELL') : combat.kind === 'elite' ? 'ELITE CELL' : combat.kind === 'market' ? 'MARKET' : 'SKIRMISH';
  text(ctx, `ROOM ${run.floor}  \u00b7  ${room}  \u00b7  TURN ${combat.turn}`, W / 2, 41, {
    size: 11, align: 'center', color: '#b78d58', font: FONT.mono,
  });

  // deck + relics
  const deckN = combat.draw.length + combat.hand.length + combat.discard.length + combat.exhaust.length;
  text(ctx, `DECK ${deckN}`, W - 24, 22, { size: 10.5, align: 'right', color: '#c69a5e', font: FONT.mono });
  let rx = W - 24;
  for (let i = run.relics.length - 1; i >= 0; i -= 1) {
    rx -= 26;
    ctx.beginPath();
    ctx.arc(rx, 36, 11, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(58,30,10,0.9)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,200,120,0.6)';
    ctx.lineWidth = 1;
    ctx.stroke();
    drawGlyph(ctx, relicGlyph(run.relics[i]), rx, 36, 7, '#ffd98f');
  }
  ctx.restore();
}

const relicGlyph = (id) => relicDef(id).icon;

function intentInfo(move) {
  if (!move) return null;
  const map = {
    attack: { label: 'ATTACK', color: '#ff8a6a', icon: 'attack' },
    defend: { label: 'DEFEND', color: '#7fd3c6', icon: 'defend' },
    buff: { label: 'BUFF', color: '#ffc85c', icon: 'buff' },
    debuff: { label: 'HEX', color: '#c39be8', icon: 'debuff' },
    heal: { label: 'HEAL', color: '#8fe0a0', icon: 'heal' },
    attack_defend: { label: 'ATTACK', color: '#ffb27a', icon: 'attack' },
    attack_debuff: { label: 'ATTACK', color: '#ff9a86', icon: 'attack' },
  };
  return map[move.intent] ?? map.attack;
}

function intentIcon(ctx, kind, x, y, s, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 1.8;
  ctx.lineCap = 'round';
  if (kind === 'attack') {
    ctx.beginPath();
    ctx.moveTo(-s * 0.7, s * 0.7);
    ctx.lineTo(s * 0.6, -s * 0.7);
    ctx.lineTo(s * 0.15, s * 0.05);
    ctx.closePath();
    ctx.fill();
  } else if (kind === 'defend') {
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.8);
    ctx.lineTo(s * 0.7, -s * 0.45);
    ctx.quadraticCurveTo(s * 0.7, s * 0.4, 0, s * 0.85);
    ctx.quadraticCurveTo(-s * 0.7, s * 0.4, -s * 0.7, -s * 0.45);
    ctx.closePath();
    ctx.stroke();
  } else if (kind === 'buff') {
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.9);
    ctx.lineTo(s * 0.7, s * 0.1);
    ctx.lineTo(s * 0.25, s * 0.1);
    ctx.lineTo(s * 0.25, s * 0.9);
    ctx.lineTo(-s * 0.25, s * 0.9);
    ctx.lineTo(-s * 0.25, s * 0.1);
    ctx.lineTo(-s * 0.7, s * 0.1);
    ctx.closePath();
    ctx.fill();
  } else if (kind === 'debuff') {
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-s * 0.5, s * 0.5);
    ctx.lineTo(s * 0.5, -s * 0.5);
    ctx.stroke();
  } else if (kind === 'heal') {
    ctx.beginPath();
    ctx.moveTo(0, s * 0.8);
    ctx.lineTo(-s * 0.7, 0);
    ctx.lineTo(-s * 0.25, 0);
    ctx.lineTo(-s * 0.25, -s * 0.8);
    ctx.lineTo(s * 0.25, -s * 0.8);
    ctx.lineTo(s * 0.25, 0);
    ctx.lineTo(s * 0.7, 0);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawIntent(ctx, foe, x, y, combat) {
  const move = foe.intentMove ?? foe.def.moves[foe.intent];
  const info = intentInfo(move);
  if (!info) return;
  const inc = move.dmg ? incomingFor(foe, combat) : null;
  let label = info.label;
  if (move.dmg) {
    const per = inc ? inc.per : move.dmg + foe.status.fervor;
    const times = move.times ?? 1;
    label = `${info.label} ${per}${times > 1 ? ` \u00d7 ${times} = ${per * times}` : ''}`;
  } else if (move.wax) label = `BLOCK ${move.wax}`;
  const size = move.dmg ? 13 : 11;
  ctx.save();
  ctx.font = `bold ${size}px ${FONT.small}`;
  const tw = ctx.measureText(label).width;
  ctx.restore();
  const w = tw + 46;
  const h = move.dmg ? 31 : 27;
  const bx = x - w / 2;
  const by = y - h;
  roundRect(ctx, bx, by, w, h, h / 2);
  ctx.fillStyle = 'rgba(16,7,3,0.88)';
  ctx.fill();
  ctx.strokeStyle = info.color;
  ctx.lineWidth = 1.4;
  ctx.stroke();
  intentIcon(ctx, info.icon, bx + 17, by + h / 2, move.dmg ? 8 : 7, info.color);
  text(ctx, label, bx + 31, by + h / 2 + 0.5, {
    size, weight: 'bold', font: FONT.small, color: info.color, baseline: 'middle',
  });
  // threat ticks for multi-hits read at a glance
  if (move.times > 1) {
    for (let i = 0; i < Math.min(4, move.times); i += 1) {
      dot(ctx, bx + w - 6 - i * 4, by + h + 4, 1.3, 'rgba(255,150,110,0.75)');
    }
  }
}

function drawFoes(ctx, combat, layout, t, selectedTarget) {
  for (const pos of layout.foes) {
    const { enemy } = pos;
    const isTarget = selectedTarget === pos.index;

    if (isTarget) {
      glow(ctx, pos.x, pos.y - 60, 92 * pos.scale, 'rgba(255,196,90,0.4)', 0.55);
    }
    ctx.save();
    ctx.translate(pos.x, pos.y);
    ctx.scale(-1, 1);
    drawCreature(ctx, enemy.art, 0, 0, pos.scale, t + pos.index);
    ctx.restore();

    // name, hp, statuses
    const nx = pos.x;
    text(ctx, enemy.name.toUpperCase(), nx, pos.y + 20, {
      size: 10.5, align: 'center', color: enemy.kind === 'boss' ? '#ffcf7d' : '#e8c79a',
      weight: 'bold', spacing: 1.2, font: FONT.small,
    });
    const bw = 116;
    bar(ctx, nx - bw / 2, pos.y + 25, bw, 11, enemy.hp / enemy.maxHp, {
      fill: COL.crimson, fillTop: '#e0564a', fillBottom: '#7d1a16',
    });
    text(ctx, `${enemy.hp}`, nx, pos.y + 31, {
      size: 9, align: 'center', baseline: 'middle', color: '#ffe9c8', weight: 'bold', font: FONT.mono,
    });
    if (enemy.wax > 0) {
      chip(ctx, nx + bw / 2 + 4, pos.y + 23, `\u25c6 ${enemy.wax}`, '#8fd0da', { size: 9 });
    }

    let cx = nx - 40;
    for (const c of statusChips(enemy)) {
      const color = { fervor: '#ffb066', pollen: '#cbe05a', cracked: '#ff8a70', waxed: '#8fc4d6', barbs: '#e0a06a', nurse: '#8fe0a0', haste: '#9fc0ff' }[c.key] ?? '#ddd';
      const w = chip(ctx, cx, pos.y + 40, `${statusGlyph(c.key)} ${c.n}`, color, { size: 9 });
      cx += w + 4;
      if (cx > nx + 60) break;
    }

    // intent
    drawIntent(ctx, enemy, pos.x, Math.max(94, pos.y - 148 * pos.scale - 12), combat);
  }
}

const statusGlyph = (key) => ({
  fervor: 'Fv', pollen: 'Po', cracked: 'Cr', waxed: 'Wx', barbs: 'Br', nurse: 'Nu', haste: 'Ha',
}[key] ?? key.slice(0, 2));

function drawPlayerSide(ctx, combat, layout, t) {
  drawPlayer(ctx, layout.player.x, layout.player.y, 1.05, t);
  glow(ctx, layout.player.x, layout.player.y - 60, 90, 'rgba(255,220,150,0.22)', 0.5);

  // your plates: hp, wax, comb
  const px = 26;
  let py = 214;
  const plateW = 158;
  const line = (label, value, glyph, color) => {
    roundRect(ctx, px, py, plateW, 31, 8);
    ctx.fillStyle = 'rgba(18,9,4,0.78)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,200,120,0.28)';
    ctx.lineWidth = 1;
    ctx.stroke();
    drawGlyph(ctx, glyph, px + 16, py + 15, 8, color);
    text(ctx, label, px + 30, py + 13, { size: 8, color: '#b78d58', weight: 'bold', spacing: 1.2, font: FONT.small });
    text(ctx, value, px + plateW - 10, py + 22, { size: 14, align: 'right', weight: 'bold', color: COL.cream, font: FONT.display });
    py += 35;
  };
  line('HEALTH', `${combat.player.hp}/${combat.player.maxHp}`, 'comb', '#e0705e');
  line('WAX', `${combat.wax}`, 'shield', '#9fd6de');
  line('COMB', `${combat.comb}/${combat.maxComb}`, 'comb', '#ffcf7d');

  // your statuses under the bee
  let cx = layout.player.x - 56;
  for (const c of statusChips({ status: combat.player.status })) {
    const color = { fervor: '#ffb066', pollen: '#cbe05a', cracked: '#ff8a70', waxed: '#8fc4d6', barbs: '#e0a06a', nurse: '#8fe0a0', haste: '#9fc0ff' }[c.key] ?? '#ddd';
    const w = chip(ctx, cx, layout.player.y + 2, `${statusGlyph(c.key)} ${c.n}`, color, { size: 9 });
    cx += w + 4;
  }

  // barbs / powers note
  if (combat.powers.length) {
    const names = { amberCrown: 'Amber Crown', combGarden: 'Comb Garden', pollenEngine: 'Pollen Engine', queensGaze: "Queen's Gaze" };
    text(ctx, combat.powers.map((p) => names[p] ?? p).join('  \u00b7  '), layout.player.x - 84, 404, {
      size: 9, color: '#d8b078', font: FONT.small,
    });
  }
}

function drawHand(ctx, combat, layout, hoverUid, t) {
  const order = layout.hand.slice().sort((a, b) => (a.card.uid === hoverUid ? 1 : b.card.uid === hoverUid ? -1 : 0));
  for (const slot of order) {
    const hovered = slot.card.uid === hoverUid;
    const playable = combat.nectar >= resolveCard(slot.card).cost && combat.phase === 'player';
    drawCard(ctx, slot.card, slot.x + (hovered ? 0 : 0), slot.y - (hovered ? CARD.hoverLift : 0), {
      rotate: hovered ? 0 : slot.rot,
      hover: hovered,
      dim: combat.phase !== 'player' || (!playable && !hovered),
    });
  }
}

function drawPiles(ctx, combat, layout) {
  drawCardBack(ctx, layout.drawPile.x, layout.drawPile.y, { w: 42, h: 58, count: combat.draw.length });
  ctx.save();
  ctx.translate(layout.discardPile.x + 42, layout.discardPile.y);
  ctx.rotate(0.06);
  drawCardBack(ctx, -42, 0, { w: 42, h: 58, count: combat.discard.length });
  ctx.restore();
  text(ctx, 'DRAW', layout.drawPile.x + 21, layout.drawPile.y - 6, { size: 7.5, align: 'center', color: '#b78d58', font: FONT.mono });
  text(ctx, 'SPENT', layout.discardPile.x + 21, layout.discardPile.y - 6, { size: 7.5, align: 'center', color: '#b78d58', font: FONT.mono });
}

function drawEnergy(ctx, combat, layout, t) {
  const { x, y, r } = layout.energy;
  const pulse = 1 + Math.sin(t * 3) * 0.02;
  glow(ctx, x, y, r * 1.9, 'rgba(255,190,70,0.5)', 0.55);
  ctx.beginPath();
  ctx.arc(x, y, r * pulse, 0, Math.PI * 2);
  const g = ctx.createRadialGradient(x - 12, y - 14, 4, x, y, r);
  g.addColorStop(0, '#fff0b8');
  g.addColorStop(0.45, '#f3b93e');
  g.addColorStop(1, '#9a5a0c');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = '#5a3208';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, r - 7, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(90,50,8,0.4)';
  ctx.lineWidth = 1;
  ctx.stroke();
  text(ctx, String(combat.nectar), x, y + 2, {
    size: 34, weight: 'bold', align: 'center', baseline: 'middle', color: '#3b1c04', font: FONT.display,
  });
  text(ctx, 'THIS TURN', x, y + r + 15, { size: 8, align: 'center', color: '#e0b472', spacing: 1.6, weight: 'bold', font: FONT.small });

  // next-turn energy preview: the same number every turn, shown so the player never has to guess.
  text(ctx, 'NEXT TURN', x + 74, y - 12, { size: 6.8, weight: 'bold', color: '#9c7648', spacing: 1, font: FONT.mono });
  text(ctx, `${combat.nectarMax}`, x + 74, y + 9, { size: 20, weight: 'bold', color: '#f3d6a2', font: FONT.display });
}

// ---------- the economy band: wheel, fork, echo rail ----------

function drawWheel(ctx, combat) {
  const s = SEASONS[combat.season];
  roundRect(ctx, 14, 56, 292, 48, 8);
  ctx.fillStyle = 'rgba(16,8,3,0.84)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,200,120,0.3)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // the four seasons along the top right: the one showing is filled with its own colour
  const labels = ['SPR', 'SUM', 'AUT', 'WIN'];
  for (let i = 0; i < SEASONS.length; i += 1) {
    const x = 170 + i * 32;
    const on = i === combat.season;
    roundRect(ctx, x, 59, 30, 15, 4);
    if (on) {
      ctx.fillStyle = SEASONS[i].color;
      ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(255,210,150,0.07)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,205,140,0.16)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    text(ctx, labels[i], x + 15, 67, {
      size: 8, align: 'center', baseline: 'middle', weight: 'bold',
      color: on ? '#2b1604' : '#9c7648', font: FONT.small, spacing: 0.6,
    });
  }

  caps(ctx, 'THE WHEEL', 24, 70, { size: 8, color: '#b78d58', spacing: 1.8 });

  // the big state: the season showing, and how many cards in hand it doubles
  const name = s.name.toUpperCase();
  text(ctx, name, 24, 98, { size: 17, weight: 'bold', color: s.color, font: FONT.display, spacing: 1 });
  ctx.save();
  ctx.font = `bold 17px ${FONT.display}`;
  const nameW = ctx.measureText(name).width;
  ctx.font = `bold 10px ${FONT.small}`;
  const chipW = ctx.measureText('BLOOM \u00d72').width + 14;
  ctx.restore();
  const bloom = combat.hand.filter((c) => resolveCard(c).season === s.key).length;
  const bx = 24 + nameW + 10;
  roundRect(ctx, bx, 83, chipW, 17, 8.5);
  if (bloom) {
    ctx.fillStyle = s.color;
    ctx.fill();
  } else {
    ctx.fillStyle = 'rgba(255,210,150,0.07)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,205,140,0.25)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  text(ctx, 'BLOOM \u00d72', bx + 7, 92, {
    size: 10, weight: 'bold', baseline: 'middle', font: FONT.small,
    color: bloom ? '#2b1604' : '#7d5c38',
  });
  text(ctx, bloom ? `${bloom} IN HAND` : 'NONE IN HAND', bx + chipW + 8, 92, {
    size: 8, weight: 'bold', baseline: 'middle', font: FONT.mono, color: bloom ? s.color : '#7d5c38',
  });
}

function drawForkButton(ctx, rect, opts) {
  const { title, sub, tone, off, chosen, hover } = opts;
  const { x, y, w, h } = rect;
  roundRect(ctx, x, y, w, h, 9);
  const g = ctx.createLinearGradient(x, y, x, y + h);
  if (off && !chosen) {
    g.addColorStop(0, 'rgba(40,22,9,0.9)');
    g.addColorStop(1, 'rgba(24,12,5,0.9)');
  } else {
    g.addColorStop(0, hover && !off ? '#3a2410' : '#2b1a0a');
    g.addColorStop(1, '#170d05');
  }
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = chosen ? '#ffe3a0' : off ? 'rgba(255,205,140,0.18)' : tone;
  ctx.lineWidth = chosen ? 2 : 1.3;
  ctx.stroke();

  const alpha = off && !chosen ? 0.42 : 1;
  text(ctx, title, x + 12, y + 21, {
    size: 14, weight: 'bold', color: tone, font: FONT.display, spacing: 0.8, alpha,
  });
  text(ctx, sub, x + 12, y + 37, {
    size: 8.4, color: '#d7b184', font: FONT.body, alpha,
  });
  if (chosen) {
    text(ctx, 'TAKEN', x + w - 12, y + 21, {
      size: 8, align: 'right', weight: 'bold', color: '#ffe3a0', font: FONT.small, spacing: 1.2,
    });
  }
}

function drawFork(ctx, combat, layout, hover) {
  const q = forkQuote(combat);
  const open = combat.phase === 'player' && !combat.forked;
  drawForkButton(ctx, layout.fork.harvest, {
    title: `HARVEST ${q.banked}`,
    sub: `+${q.heal} HP \u00b7 hearth +${TUNING.hearthPerHarvest}`,
    tone: '#ffd071',
    off: !open,
    chosen: combat.forked && combat.forkChoice === 'harvest',
    hover: hover === 'harvest',
  });
  drawForkButton(ctx, layout.fork.ripen, {
    title: 'RIPEN \u00d74',
    sub: q.winter ? `\u2192 ${q.net}, frost eats ${q.rot}` : `\u2192 ${q.after} \u00b7 winter eats 30%`,
    tone: '#cfe06a',
    off: !open,
    chosen: combat.forked && combat.forkChoice === 'ripen',
    hover: hover === 'ripen',
  });
}

function drawEchoRail(ctx, combat, layout) {
  const { x, y, w } = layout.rail;
  roundRect(ctx, x, y, w, 48, 8);
  ctx.fillStyle = 'rgba(16,8,3,0.84)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,200,120,0.3)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  caps(ctx, 'NEXT TURN', x + 9, y + 14, { size: 8, color: '#b78d58', spacing: 1.6 });
  const preview = echoPreview(combat);
  text(ctx, preview.length ? `${preview.length} QUEUED` : 'EMPTY', x + w - 9, y + 14, {
    size: 7.5, align: 'right', color: preview.length ? '#ffcf7d' : '#7d5c38', font: FONT.mono,
  });

  if (!preview.length) {
    text(ctx, 'ECHO cards replay here at turn start', x + 9, y + 32, {
      size: 8, color: '#8d6a44', font: FONT.body,
    });
    return;
  }
  for (let i = 0; i < Math.min(3, preview.length); i += 1) {
    const e = preview[i];
    const yy = y + 26 + i * 8.4;
    const bits = [];
    if (e.dmg) bits.push(`${e.dmg} dmg`);
    if (e.wax) bits.push(`+${e.wax} wax`);
    if (e.comb) bits.push(`+${e.comb} comb`);
    const name = e.name.length > 15 ? `${e.name.slice(0, 14)}\u2026` : e.name;
    text(ctx, `\u25b8 ${name}`, x + 9, yy, { size: 8.2, color: '#f0d3a4', font: FONT.body, weight: 'bold' });
    text(ctx, bits.join(' ') || 'replays', x + w - 9, yy, {
      size: 8, align: 'right', color: '#a9d97a', font: FONT.mono,
    });
  }
  if (preview.length > 3) {
    text(ctx, `+${preview.length - 3} sooner`, x + w - 9, y + 45, {
      size: 7, align: 'right', color: '#8d6a44', font: FONT.mono,
    });
  }
}

function drawWeave(ctx, combat, layout) {
  const x = layout.weave.x;
  const y = layout.weave.y;
  text(ctx, 'WEAVE', x, y + 4, { size: 7.5, weight: 'bold', color: '#c69a5e', spacing: 1.4, font: FONT.small });
  for (let i = 0; i < WEAVE.need; i += 1) {
    const cx = x + 48 + i * 16;
    const cy = y + 1;
    const filled = i < combat.weave;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 6);
    ctx.lineTo(cx + 6, cy);
    ctx.lineTo(cx, cy + 6);
    ctx.lineTo(cx - 6, cy);
    ctx.closePath();
    ctx.fillStyle = filled ? '#cfe06a' : 'rgba(255,210,150,0.12)';
    ctx.fill();
    ctx.strokeStyle = filled ? '#eaf59a' : 'rgba(255,205,140,0.35)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  text(ctx, `${combat.weave}/${WEAVE.need} \u00b7 3rd = ${WEAVE.damage} to all`, x, y + 17, {
    size: 7, color: '#8d6a44', font: FONT.mono,
  });
}

// Cast juice: a short fading arc from the played card to its target, plus a ring on impact.
function drawCastTrail(ctx, state) {
  const fx = state.castFx;
  if (!fx) return;
  const p = Math.min(1, fx.age / 0.34);
  const ease = 1 - (1 - p) ** 3;
  const mx = (fx.x + fx.tx) / 2;
  const my = Math.min(fx.y, fx.ty) - 70;
  const pt = (u) => ({
    x: (1 - u) * (1 - u) * fx.x + 2 * (1 - u) * u * mx + u * u * fx.tx,
    y: (1 - u) * (1 - u) * fx.y + 2 * (1 - u) * u * my + u * u * fx.ty,
  });
  const color = fx.attack ? '#ffb066' : '#a9e0c8';
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';
  for (let i = 1; i <= 7; i += 1) {
    const a = pt(Math.max(0, ease - i * 0.028));
    const b = pt(Math.max(0, ease - (i - 1) * 0.028));
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.strokeStyle = color;
    ctx.globalAlpha = (1 - i / 8) * 0.7 * (1 - p * 0.5);
    ctx.lineWidth = 7 - i * 0.8;
    ctx.stroke();
  }
  const head = pt(ease);
  ctx.globalAlpha = 0.9 * (1 - p * 0.4);
  ctx.fillStyle = '#fff1c8';
  ctx.beginPath();
  ctx.arc(head.x, head.y, 4.5, 0, Math.PI * 2);
  ctx.fill();
  if (p > 0.62) {
    const q = (p - 0.62) / 0.38;
    ctx.globalAlpha = (1 - q) * 0.8;
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(fx.tx, fx.ty, 8 + q * 26, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawEndTurn(ctx, state) {
  const layout = state.layout;
  const { x, y, w, h } = layout.endTurn;
  const hover = state.ui.hoverEndTurn;
  roundRect(ctx, x, y, w, h, 10);
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, hover ? '#ffd77a' : '#f0b445');
  g.addColorStop(1, hover ? '#d99a2c' : '#b8791a');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = '#5c3608';
  ctx.lineWidth = 2;
  ctx.stroke();
  caps(ctx, 'END TURN', x + w / 2, y + 25, {
    size: 15, align: 'center', color: '#3a1c04', spacing: 2.6, weight: 'bold',
  });
  text(ctx, 'SPACE', x + w / 2, y + 38, { size: 8, align: 'center', color: 'rgba(58,28,4,0.65)', font: FONT.mono });
}

// ---------- the cover furniture: spec strip, relic tray, exact-math plan ----------

// One line at the floor of every fight: how big this frame actually is, counted from the content
// modules, so the number on the screen is the number in the game.
function drawSpecStrip(ctx) {
  const items = [
    [`${CARDS.length}`, 'CARDS'],
    [`${RELICS.length}`, 'RELICS'],
    [`${Object.keys(ENEMIES).length}`, 'FOES'],
    [`${EVENTS.length}`, 'EVENTS'],
    [`${TUNING.acts} \u00d7 ${TUNING.roomsPerAct}`, 'ACTS \u00d7 FLOORS'],
  ];
  ctx.save();
  ctx.fillStyle = 'rgba(14,6,2,0.9)';
  ctx.fillRect(0, H - 22, W, 22);
  ctx.fillStyle = 'rgba(255,190,100,0.22)';
  ctx.fillRect(0, H - 22, W, 1);
  const gap = 26;
  const parts = items.map(([n, label]) => {
    ctx.font = `bold 9px ${FONT.mono}`;
    const nw = ctx.measureText(n).width;
    ctx.font = `bold 8px ${FONT.small}`;
    const lw = ctx.measureText(label).width;
    return { n, label, nw, w: nw + 5 + lw };
  });
  const total = parts.reduce((s, p) => s + p.w, 0) + gap * (parts.length - 1);
  let x = W / 2 - total / 2;
  for (const p of parts) {
    text(ctx, p.n, x, H - 7.5, { size: 9, weight: 'bold', color: '#ffd98f', font: FONT.mono });
    text(ctx, p.label, x + p.nw + 5, H - 7.5, { size: 8, weight: 'bold', color: '#a87c4c', font: FONT.small, spacing: 1 });
    x += p.w + gap;
  }
  ctx.restore();
}

// What you carry, by name, with the effect each one is actually doing to this fight.
function drawRelicTray(ctx, run) {
  if (!run.relics.length) return 112;
  const x = 810;
  const y = 112;
  const w = 202;
  const rowH = 28;
  const pair = relicPair(run.relics);
  const h = 26 + run.relics.length * rowH + (pair ? 24 : 0);
  roundRect(ctx, x, y, w, h, 8);
  ctx.fillStyle = 'rgba(16,8,3,0.86)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,200,120,0.3)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  caps(ctx, 'RELICS HELD', x + 10, y + 15, { size: 7.5, color: '#c2925a', spacing: 1.6 });
  text(ctx, String(run.relics.length), x + w - 10, y + 15, { size: 8, align: 'right', color: '#d3aa70', font: FONT.mono });
  let ry = y + 24;
  for (const id of run.relics) {
    const def = relicDef(id);
    ctx.beginPath();
    ctx.arc(x + 17, ry + 9, 8, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(58,30,10,0.95)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,200,120,0.55)';
    ctx.lineWidth = 1;
    ctx.stroke();
    drawGlyph(ctx, def.icon, x + 17, ry + 9, 5.5, '#ffd98f');
    text(ctx, def.name.toUpperCase(), x + 30, ry + 6, { size: 7.6, weight: 'bold', color: '#ffe2b0', font: FONT.small, spacing: 0.5 });
    wrap(ctx, def.text, x + 30, ry + 15, w - 40, 8.5, { size: 7, color: 'rgba(240,210,170,0.75)', font: FONT.body });
    ry += rowH;
  }

  // The two held relics that multiply against each other, priced: each factor and the product the
  // fight actually uses (relicMods multiplies the same way).
  if (pair) {
    text(ctx, `${pair.a.toUpperCase()} + ${pair.b.toUpperCase()}`, x + 10, ry + 7, {
      size: 7, weight: 'bold', color: '#ffe2b0', font: FONT.small, spacing: 0.3,
    });
    text(ctx, `${pair.label} ${pair.x} \u00d7 ${pair.y} = ${pair.net}`, x + 10, ry + 17, {
      size: 6.9, color: pair.net > 1 === (pair.key === 'dmgTakenMul') ? '#ff9a6a' : '#8fd0da', font: FONT.mono,
    });
  }
  return y + h;
}

const PAIR_KEYS = [['dmgTakenMul', 'TAKEN'], ['goldMul', 'GOLD']];

function relicPair(ids) {
  for (let i = 0; i < ids.length; i += 1) {
    for (let j = i + 1; j < ids.length; j += 1) {
      const a = relicDef(ids[i]);
      const b = relicDef(ids[j]);
      for (const [key, label] of PAIR_KEYS) {
        const x = a.mods?.[key];
        const y = b.mods?.[key];
        if (!x || !y) continue;
        return { a: a.name, b: b.name, key, label, x, y, net: +(x * y).toFixed(3) };
      }
    }
  }
  return null;
}

// How much of the hive this run has met, counted from the content modules and the run's own log.
function drawCodex(ctx, run, y) {
  const { parts, seen, total } = codexTotals(run);
  const x = 810;
  const w = 202;
  const rowH = 9.5;
  const h = 22 + parts.length * rowH;
  roundRect(ctx, x, y, w, h, 8);
  ctx.fillStyle = 'rgba(16,8,3,0.86)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,200,120,0.3)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  caps(ctx, 'CODEX', x + 10, y + 13, { size: 7.5, color: '#c2925a', spacing: 1.6 });
  text(ctx, `${seen}/${total}`, x + w - 10, y + 13, { size: 8, align: 'right', weight: 'bold', color: '#ffe2b0', font: FONT.mono });
  let ry = y + 24;
  for (const [label, n, max] of parts) {
    text(ctx, label, x + 10, ry, { size: 7.2, weight: 'bold', color: '#a87c4c', font: FONT.small, spacing: 0.8 });
    bar(ctx, x + 56, ry - 4.5, 96, 3.5, n / max, { fill: '#c9820f', fillTop: '#ffd071', fillBottom: '#8a530c' });
    text(ctx, `${n}/${max}`, x + w - 10, ry, { size: 7.8, align: 'right', color: '#e8c79a', font: FONT.mono });
    ry += rowH;
  }
}

function incomingFor(foe, combat) {
  const move = foe.intentMove ?? foe.def.moves[foe.intent];
  if (!move?.dmg) return null;
  const per = Math.round(outgoingDamage(move.dmg, foe, combat.player) * (combat.mods.dmgTakenMul ?? 1));
  const times = move.times ?? 1;
  return { per, times, total: per * times };
}

// Every living foe's hit this turn, priced with the same math the attack uses, summed.
function incomingAll(combat) {
  const incs = combat.enemies.filter((e) => e.alive).map((e) => incomingFor(e, combat)).filter(Boolean);
  if (!incs.length) return null;
  return {
    per: incs[0].per, times: incs[0].times, foes: incs.length,
    parts: incs.map((i) => i.total), total: incs.reduce((s, i) => s + i.total, 0),
  };
}

function cloneCombat(combat) {
  return {
    ...combat,
    player: { ...combat.player, status: { ...combat.player.status } },
    enemies: combat.enemies.map((e) => ({ ...e, status: { ...e.status } })),
    hand: combat.hand.slice(),
    draw: combat.draw.slice(),
    discard: combat.discard.slice(),
    exhaust: combat.exhaust.slice(),
    echoes: combat.echoes.map((e) => ({ ...e })),
    feedback: [],
  };
}

// Replay one order of the hand through the real engine on a throwaway copy of the fight and read the
// exact deltas back out. Nothing here is estimated: every number is what playCard/hurtPlayer would do.
function replayLine(combat, order) {
  const clone = cloneCombat(combat);
  const living = () => clone.enemies.find((e) => e.alive) ?? null;
  const startHp = living()?.hp ?? 0;
  const steps = [];
  for (const card of order) {
    const def = resolveCard(card);
    const before = { hp: living()?.hp ?? 0, wax: clone.wax, comb: clone.comb };
    const targetIndex = Math.max(0, clone.enemies.findIndex((e) => e.alive));
    if (!playCard(clone, card.uid, targetIndex)) break;
    steps.push({
      name: def.name, ...before,
      hpAfter: living()?.hp ?? 0,
      waxAfter: clone.wax, combAfter: clone.comb,
    });
    if (!living()) break;
  }
  const last = steps[steps.length - 1];
  if (!last) return null;
  const foe = living();
  return {
    steps, startHp, endHp: last.hpAfter, dealt: startHp - last.hpAfter, kill: !foe, foe,
    wax: clone.wax, comb: clone.comb, clone,
  };
}

function* orders(n) {
  const idx = Array.from({ length: n }, (_, i) => i);
  function* walk(k) {
    if (k === n) { yield idx.slice(); return; }
    for (let i = k; i < n; i += 1) {
      [idx[k], idx[i]] = [idx[i], idx[k]];
      yield* walk(k + 1);
      [idx[k], idx[i]] = [idx[i], idx[k]];
    }
  }
  yield* walk(0);
}

// The same hand replayed in every order: the closest different line, priced against this one. Every
// order is a real replay, so the result is cached on the fight state that decides it.
let altCache = null;
function altLine(combat, n, main) {
  if (n < 2) return null;
  const key = JSON.stringify([
    n, main.dealt, main.kill, combat.turn, combat.season, combat.wax, combat.comb, combat.nectar,
    combat.player.hp, combat.player.status, combat.mods,
    combat.enemies.map((e) => [e.hp, e.alive, e.wax, e.status]),
    combat.hand.map((c) => [c.uid, c.id, c.upgraded]), combat.echoes.length,
  ]);
  if (altCache?.key === key) return altCache.value;
  const value = searchAlt(combat, n, main);
  altCache = { key, value };
  return value;
}

function searchAlt(combat, n, main) {
  const mainKey = `${main.dealt}|${main.kill}`;
  let best = null;
  for (const order of orders(n)) {
    const line = replayLine(combat, order.map((i) => combat.hand[i]));
    if (!line) continue;
    const key = `${line.dealt}|${line.kill}`;
    if (key === mainKey) continue;
    if (!best || line.dealt > best.line.dealt) best = { line, order };
  }
  if (!best) return null;
  const { line, order } = best;
  const incoming = line.foe ? incomingAll(line.clone) : null;
  const block = line.wax + line.comb;
  return {
    order: order.map((i) => i + 1), dealt: line.dealt, kill: line.kill,
    hpLeft: line.foe?.hp ?? 0, hpLoss: Math.max(0, (incoming?.total ?? 0) - block),
  };
}

export function planPreview(combat, limit = 4) {
  if (combat.phase !== 'player') return null;
  const main = replayLine(combat, combat.hand.slice(0, limit));
  if (!main) return null;
  const incoming = main.foe ? incomingAll(main.clone) : null;
  const block = main.wax + main.comb;
  return {
    steps: main.steps, startHp: main.startHp, endHp: main.endHp, dealt: main.dealt, kill: main.kill,
    foeName: combat.enemies[0]?.name ?? 'THE FOE',
    incoming, block, wax: main.wax, comb: main.comb,
    hpLoss: Math.max(0, (incoming?.total ?? 0) - block),
    echoDmg: echoPreview(main.clone).reduce((s, e) => s + e.dmg, 0),
    alt: altLine(combat, Math.min(limit, combat.hand.length), main),
  };
}

function drawPlan(ctx, combat) {
  const plan = planPreview(combat, 5);
  if (!plan) return;
  const x = 262;
  const y = 202;
  const w = 302;
  const h = 192;
  const rowH = 15.5;
  const rx = x + w - 12;

  // the widest a string can be drawn at a size, else the size that makes it fit
  const measure = (str, size, opts = {}) => {
    ctx.save();
    ctx.font = `${opts.weight ?? ''} ${size}px ${opts.font ?? FONT.body}`.trim();
    const width = ctx.measureText(str).width + (opts.spacing ?? 0) * str.length;
    ctx.restore();
    return width;
  };
  const fit = (str, size, maxW, opts) => (measure(str, size, opts) <= maxW ? size : Math.max(6.5, (size * maxW) / measure(str, size, opts)));

  roundRect(ctx, x, y, w, h, 8);
  ctx.fillStyle = 'rgba(16,8,3,0.9)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,200,120,0.32)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  caps(ctx, 'THE COMBO LEDGER', x + 12, y + 17, { size: 10, color: '#e0b472', spacing: 1.6 });
  text(ctx, plan.echoDmg ? `ECHO NEXT +${plan.echoDmg}` : 'EXACT \u00b7 ENGINE REPLAY', rx, y + 17, {
    size: 7.5, align: 'right', color: plan.echoDmg ? '#c9a6f0' : '#8d6a44', font: FONT.mono,
  });

  // column labels, so every number in a row says what it is
  text(ctx, 'CARD', x + 26, y + 32, { size: 7.5, weight: 'bold', color: '#8d6a44', font: FONT.mono, spacing: 0.6 });
  text(ctx, 'DMG', x + 196, y + 32, { size: 7.5, align: 'right', weight: 'bold', color: '#8d6a44', font: FONT.mono, spacing: 0.6 });
  text(ctx, 'FOE HP', x + 248, y + 32, { size: 7.5, align: 'right', weight: 'bold', color: '#8d6a44', font: FONT.mono, spacing: 0.6 });
  text(ctx, 'BLOCK', rx, y + 32, { size: 7.5, align: 'right', weight: 'bold', color: '#8d6a44', font: FONT.mono, spacing: 0.6 });

  // one row per card in play order: the hit, the foe's hp before -> after, the block it adds
  let ry = y + 46;
  plan.steps.forEach((s, i) => {
    const dmg = s.hp - s.hpAfter;
    text(ctx, `${i + 1}`, x + 12, ry, { size: 10, weight: 'bold', color: '#ffd98f', font: FONT.mono });
    const name = s.name.toUpperCase();
    const nameOpts = { weight: 'bold', color: '#f2d6aa', font: FONT.small, spacing: 0.3 };
    text(ctx, name, x + 26, ry, { ...nameOpts, size: fit(name, 11, 152, nameOpts) });
    text(ctx, dmg ? `\u2212${dmg}` : '\u00b7', x + 196, ry, { size: 12.5, align: 'right', weight: 'bold', color: dmg ? '#ff9a6a' : '#7d5c38', font: FONT.mono });
    text(ctx, `${s.hp}\u2192${s.hpAfter}`, x + 248, ry, { size: 11, align: 'right', color: '#e8c79a', font: FONT.mono });
    const gain = [s.waxAfter > s.wax ? `W+${s.waxAfter - s.wax}` : '', s.combAfter > s.comb ? `C+${s.combAfter - s.comb}` : ''].filter(Boolean).join(' ');
    if (gain) text(ctx, gain, rx, ry, { size: 11, align: 'right', color: '#8fd0da', font: FONT.mono });
    ry += rowH;
  });

  ctx.beginPath();
  ctx.moveTo(x + 12, y + 112);
  ctx.lineTo(rx, y + 112);
  ctx.strokeStyle = 'rgba(255,200,120,0.16)';
  ctx.lineWidth = 1;
  ctx.stroke();

  const label = (str, yy) => text(ctx, str, x + 12, yy, { size: 9.5, weight: 'bold', color: '#c99a6a', font: FONT.mono, spacing: 0.5 });
  const value = (str, yy, color, size = 12.5) => text(ctx, str, rx, yy, { size, align: 'right', weight: 'bold', color, font: FONT.mono });

  let fy = y + 127;
  if (plan.kill) {
    // the foe dies in the plan, so its hit never lands: the chip's KILL says why 0 HP is taken
    if (plan.incoming) {
      label('INCOMING', fy);
      const inc = plan.incoming;
      value(inc.times > 1 ? `${inc.per} \u00d7 ${inc.times} = ${inc.total}` : `${inc.total}`, fy, '#ff8a6a', 12.5);
    }
  } else if (plan.incoming) {
    label('INCOMING', fy);
    const inc = plan.incoming;
    value(inc.foes > 1 ? `${inc.parts.join(' + ')} = ${inc.total}` : inc.times > 1 ? `${inc.per} \u00d7 ${inc.times} = ${inc.total}` : `${inc.per}`, fy, '#ff8a6a', 12.5);
    fy += rowH - 0.5;
    label('BLOCK', fy);
    text(ctx, `${plan.wax} + ${plan.comb} = ${plan.block}`, x + 248, fy, { size: 11, align: 'right', weight: 'bold', color: '#8fd0da', font: FONT.mono });
    value(`\u2192 ${plan.hpLoss} HP`, fy, plan.hpLoss ? '#ff8a6a' : '#8fe0a0', 12.5);
  }

  // the headline decision, priced: what ending the turn costs
  const cy = y + 150;
  const tone = plan.kill ? '#8fe0a0' : plan.hpLoss === 0 ? '#ffd071' : '#ff8a6a';
  roundRect(ctx, x + 12, cy, w - 24, 22, 6);
  ctx.fillStyle = plan.kill ? 'rgba(36,70,36,0.9)' : plan.hpLoss === 0 ? 'rgba(80,58,16,0.9)' : 'rgba(78,26,16,0.9)';
  ctx.fill();
  ctx.strokeStyle = tone;
  ctx.lineWidth = 1;
  ctx.stroke();
  const head = plan.kill
    ? `END TURN \u00b7 KILL \u00b7 ${plan.dealt} DMG \u00b7 0 HP TAKEN`
    : `END TURN \u00b7 ${plan.dealt} DMG \u00b7 ${plan.hpLoss} HP TAKEN`;
  text(ctx, head, x + w / 2, cy + 11.5, {
    size: 12.5, align: 'center', baseline: 'middle', weight: 'bold', color: tone, font: FONT.display, spacing: 0.4,
  });

  if (plan.alt) {
    const better = plan.alt.dealt > plan.dealt;
    const color = better ? '#8fe0a0' : '#c9a06a';
        const lbl = better ? 'BEST ORDER' : 'ALT ORDER';
    const lblOpts = { weight: 'bold', color, font: FONT.mono, spacing: 0.5 };
    text(ctx, lbl, x + 12, y + 184, { ...lblOpts, size: 9 });
    const altStr = `${plan.alt.order.join('\u00b7')}  ${plan.alt.dealt} DMG  ${plan.alt.kill ? 'KILL' : `${plan.alt.hpLoss} TAKEN \u00b7 FOE ${plan.alt.hpLeft}`}`;
    const room = rx - (x + 12) - measure(lbl, 9, lblOpts) - 10;
    text(ctx, altStr, rx, y + 184, { size: fit(altStr, 9.5, room, { font: FONT.mono }), align: 'right', color, font: FONT.mono });
  }
}

export function drawCombat(ctx, state) {
  const { combat, run, t } = state;
  drawBackdrop(ctx, t, 0.12);
  drawHeader(ctx, run, combat);
  drawRoad(ctx, run, combat);
  const layout = state.layout;

  // stage floor marker
  ctx.save();
  const floor = ctx.createLinearGradient(0, 340, 0, 420);
  floor.addColorStop(0, 'rgba(255,180,90,0.06)');
  floor.addColorStop(1, 'rgba(255,180,90,0)');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 340, W, 80);
  ctx.restore();

  drawFoes(ctx, combat, layout, t, state.selectedTarget);
  drawPlayerSide(ctx, combat, layout, t);
  drawWheel(ctx, combat);
  drawFork(ctx, combat, layout, state.ui.hoverFork);
  drawEchoRail(ctx, combat, layout);
  drawCodex(ctx, run, drawRelicTray(ctx, run) + 6);
  drawPlan(ctx, combat);
  drawWeave(ctx, combat, layout);
  drawCastTrail(ctx, state);
  drawFeedback(ctx, combat, layout, t);
  drawPiles(ctx, combat, layout);
  drawEnergy(ctx, combat, layout, t);
  drawHand(ctx, combat, layout, state.ui.hoverCard, t);
  drawEndTurn(ctx, state);
  drawSpecStrip(ctx);

  if (combat.phase === 'won' || combat.phase === 'lost') {
    ctx.fillStyle = 'rgba(10,4,2,0.35)';
    ctx.fillRect(0, 0, W, H);
  }
}

export { HAND_TOP, HAND_GAP };
