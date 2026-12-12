// Every screen that is not a fight: the title, the reward after a cell, the market, the rest cell,
// a drift event, the deck viewer, and the two endings. Layout helpers live here so input can hit-test
// exactly what was drawn.

import { W, H, COL, FONT, CARD, TUNING } from '../config.js';
import { drawBackdrop } from './backdrop.js';
import {
  text, caps, panel, roundRect, glow, hex, wrap, dot, bar, chip,
} from './theme.js';
import { drawGlyph } from './art.js';
import { drawCard } from './cards.js';
import { relicDef } from '../content/relics.js';
import { codexTotals } from '../engine/run.js';

// ---------------------------------------------------------------- shared furniture

export function runHeader(ctx, run, center, sub) {
  ctx.save();
  ctx.fillStyle = 'rgba(14,6,2,0.82)';
  ctx.fillRect(0, 0, W, 54);
  ctx.fillStyle = 'rgba(255,190,100,0.22)';
  ctx.fillRect(0, 52, W, 1.5);
  drawGlyph(ctx, 'comb', 28, 26, 13, '#ffce7a');
  text(ctx, 'YOU', 44, 20, { size: 9, weight: 'bold', color: '#c69a5e', spacing: 1.4, font: FONT.small });
  text(ctx, `${run.hp}/${run.maxHp}`, 44, 40, { size: 19, weight: 'bold', color: COL.cream, font: FONT.display });
  bar(ctx, 110, 28, 74, 8, run.hp / run.maxHp, { fill: COL.crimson, fillTop: '#e2594a', fillBottom: '#8f1d18' });
  drawGlyph(ctx, 'bead', 206, 27, 10, '#ffd873');
  text(ctx, 'SAP', 220, 20, { size: 8, weight: 'bold', color: '#c69a5e', spacing: 1.2, font: FONT.small });
  text(ctx, `${run.gold}`, 220, 34, { size: 15, weight: 'bold', color: COL.gold, font: FONT.display });

  // the hearth, one big number, on every non-combat screen too
  const low = run.hearth <= 3;
  drawGlyph(ctx, 'candle', 262, 28, 12, low ? '#ff7d5c' : '#ffb45c');
  text(ctx, 'HEARTH', 282, 20, { size: 8, weight: 'bold', color: low ? '#ff9a82' : '#c69a5e', spacing: 1.4, font: FONT.small });
  text(ctx, `${run.hearth}`, 282, 42, { size: 23, weight: 'bold', color: low ? '#ff8a70' : COL.cream, font: FONT.display });
  text(ctx, `/${run.maxHearth}`, 316, 42, { size: 9, color: '#9d7448', font: FONT.mono });

  caps(ctx, center, W / 2, 22, { size: 13, align: 'center', color: '#f3d6a2', spacing: 2.4 });
  text(ctx, sub, W / 2, 41, { size: 10.5, align: 'center', color: '#b78d58', font: FONT.mono });
  text(ctx, `DECK ${run.deck.length}`, W - 24, 22, { size: 10.5, align: 'right', color: '#c69a5e', font: FONT.mono });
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
    drawGlyph(ctx, relicDef(run.relics[i]).icon, rx, 36, 7, '#ffd98f');
  }
  ctx.restore();
}

export function button(ctx, rect, label, opts = {}) {
  const { hover = false, tone = 'gold', size = 14, sub } = opts;
  const { x, y, w, h } = rect;
  const tones = {
    gold: ['#ffd77a', '#d99a2c', '#5c3608', '#3a1c04'],
    green: ['#a8e6a0', '#4f9a52', '#1f4a22', '#12310f'],
    ghost: ['rgba(70,40,18,0.92)', 'rgba(44,24,10,0.92)', 'rgba(255,205,130,0.45)', '#f0d2a2'],
    rose: ['#ff9d84', '#a83a2a', '#5a1c12', '#2d0c06'],
  };
  const [top, bottom, edge, ink] = tones[tone] ?? tones.gold;
  roundRect(ctx, x, y, w, h, 10);
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, hover && tone !== 'ghost' ? '#ffe9ad' : top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = edge;
  ctx.lineWidth = 2;
  ctx.stroke();
  if (hover) glow(ctx, x + w / 2, y + h / 2, w * 0.62, 'rgba(255,210,120,0.28)', 0.5);
  caps(ctx, label, x + w / 2, y + h / 2 + (sub ? -2 : 1), {
    size, align: 'center', color: ink, spacing: 2.2, weight: 'bold', baseline: 'middle',
  });
  if (sub) {
    text(ctx, sub, x + w / 2, y + h / 2 + 14, {
      size: 8.5, align: 'center', color: ink, alpha: 0.7, font: FONT.mono,
    });
  }
}

function dimAll(ctx, a = 0.55) {
  ctx.fillStyle = `rgba(8,3,1,${a})`;
  ctx.fillRect(0, 0, W, H);
}

// ---------------------------------------------------------------- title / cover

export function titleLayout() {
  return {
    start: { x: 50, y: 480, w: 280, h: 54 },
  };
}

// A three-foe teaching plaque: name, both intents spelled out, and one line of flavour.
function foePlaque(ctx, x, y, w, h, foe) {
  panel(ctx, x, y, w, h, { fill: 'rgba(22,11,5,0.82)', edge: 'rgba(255,205,130,0.28)' });
  text(ctx, foe.name.toUpperCase(), x + 10, y + 20, {
    size: 10, weight: 'bold', color: '#ffd9a0', font: FONT.small, spacing: 0.8,
  });
  text(ctx, `${foe.hp} HP`, x + w - 10, y + 20, { size: 8, align: 'right', color: '#a5804f', font: FONT.mono });
  ctx.fillStyle = 'rgba(255,205,140,0.16)';
  ctx.fillRect(x + 10, y + 28, w - 20, 1);
  for (let i = 0; i < foe.moves.length; i += 1) {
    const m = foe.moves[i];
    const yy = y + 45 + i * 21;
    const color = m.intent === 'attack' ? '#ff9270' : m.intent === 'defend' ? '#8fd0da' : m.intent === 'buff' ? '#ffc85c' : '#c39be8';
    roundRect(ctx, x + 9, yy - 11, w - 18, 17, 4);
    ctx.fillStyle = 'rgba(255,190,120,0.07)';
    ctx.fill();
    text(ctx, m.label, x + 16, yy + 0.5, { size: 8.4, weight: 'bold', color, font: FONT.small, baseline: 'middle' });
    text(ctx, m.price, x + w - 16, yy + 0.5, { size: 8, align: 'right', color: '#e6c79a', font: FONT.mono, baseline: 'middle' });
  }
  wrap(ctx, foe.flavour, x + 10, y + h - 22, w - 20, 10, { size: 7.8, color: '#9c7a52', font: FONT.body });
}

// The road at a glance: three acts, twelve floors each, and the crown at the end.
function drawRoad(ctx, x, y) {
  panel(ctx, x, y, 488, 160, { fill: 'rgba(20,10,4,0.84)', edge: 'rgba(255,205,130,0.3)' });
  caps(ctx, 'THE ROAD', x + 14, y + 20, { size: 9, color: '#ffcf7d', spacing: 2.2 });
  text(ctx, '36 FLOORS TO THE CROWN', x + 474, y + 20, {
    size: 8, align: 'right', color: '#a5804f', font: FONT.mono,
  });

  const labels = [['ACT I', 'LOWER COMB'], ['ACT II', 'GLASS FRAME'], ['ACT III', 'CROWN COMB']];
  for (let a = 0; a < 3; a += 1) {
    const ax = x + 18 + a * 128;
    text(ctx, labels[a][0], ax, y + 42, { size: 8, weight: 'bold', color: '#c99a5f', font: FONT.small, spacing: 1.4 });
    text(ctx, labels[a][1], ax, y + 53, { size: 6.8, color: '#7d5c38', font: FONT.small, spacing: 0.8 });
    for (let i = 0; i < 4; i += 1) {
      const cx = ax + 12 + i * 27;
      const cy = y + 78;
      hex(ctx, cx, cy, 11, Math.PI / 6);
      ctx.fillStyle = a === 0 ? 'rgba(255,195,92,0.22)' : a === 1 ? 'rgba(159,199,218,0.18)' : 'rgba(224,138,74,0.22)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,215,150,0.55)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      dot(ctx, cx, cy, 2.2, 'rgba(255,235,190,0.8)');
    }
  }
  // boss crown past the last floor
  const bx = x + 452;
  const by = y + 78;
  ctx.save();
  glow(ctx, bx, by, 26, 'rgba(255,196,90,0.5)', 0.7);
  ctx.restore();
  drawGlyph(ctx, 'crown', bx, by, 15, '#ffd071');
  text(ctx, 'BOSS', bx, by + 25, { size: 7.5, align: 'center', weight: 'bold', color: '#c99a5f', font: FONT.small, spacing: 1 });

  text(ctx, 'THE ROAD ENDS AT QUEEN VESPER', x + 14, y + 118, {
    size: 12, weight: 'bold', color: '#ffe2a8', font: FONT.small, spacing: 1.2,
  });
  text(ctx, '340 HP \u00b7 SCEPTRE 12\u00d72 \u00b7 HIVE HYMN 14 + 24 WAX', x + 14, y + 135, {
    size: 8.4, color: '#c08e5c', font: FONT.mono,
  });
}

export function drawTitle(ctx, state) {
  const { t } = state;
  drawBackdrop(ctx, t, 0.08);
  glow(ctx, 250, 200, 300, 'rgba(255,174,60,0.3)', 0.7);

  // wordmark, one stack, kept clear of the panels
  ctx.save();
  ctx.textAlign = 'left';
  ['HONEY', 'WRIGHT'].forEach((line, i) => {
    const y = 118 + i * 62;
    ctx.font = `bold 62px ${FONT.display}`;
    ctx.letterSpacing = '2px';
    ctx.shadowColor = 'rgba(60,20,0,0.85)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 4;
    const g = ctx.createLinearGradient(0, y - 52, 0, y + 6);
    g.addColorStop(0, '#fff2c0');
    g.addColorStop(0.48, '#ffcf6b');
    g.addColorStop(1, '#d3862a');
    ctx.fillStyle = g;
    ctx.fillText(line, 50, y);
  });
  ctx.restore();
  text(ctx, 'A ROGUELIKE DECKBUILDER IN THE HIVE', 52, 198, {
    size: 10.5, color: '#f2cf96', spacing: 3, weight: 'bold', font: FONT.small, shadow: 1,
  });

  // THE FORK: a priced choice with a named loss, the cover's headline decision
  panel(ctx, 44, 218, 424, 178, { fill: 'rgba(20,10,4,0.86)', edge: 'rgba(255,205,130,0.34)' });
  caps(ctx, 'THE DAILY FORK', 60, 240, { size: 9.5, color: '#ffcf7d', spacing: 2.4 });
  text(ctx, 'Every turn, one comb of honey. Choose once.', 60, 258, {
    size: 9, color: '#b08a5c', font: FONT.body,
  });

  const forkRows = [
    ['\u2460', 'HARVEST 19', 'bank 19 score \u00b7 heal 1 \u00b7 hearth +2', '#ffd071'],
    ['\u2461', 'RIPEN \u00d74 \u2192 76', 'winter eats 23 \u00b7 hearth left cold', '#cfe06a'],
  ];
  forkRows.forEach(([num, title, sub, color], i) => {
    const yy = 284 + i * 45;
    text(ctx, num, 62, yy + 14, { size: 17, color: '#c99a5f', font: FONT.display });
    text(ctx, title, 84, yy + 12, { size: 17, weight: 'bold', color, font: FONT.display, spacing: 0.4 });
    text(ctx, sub, 84, yy + 27, { size: 8.4, color: '#bd9466', font: FONT.body });
  });

  // season tracker: the wheel that makes BLOOM cards double. Winter is lit because the
  // priced fork above names winter's rot as its loss, so the cover teaches one true turn.
  const seasons = [['SPR', '#a9d97a'], ['SUM', '#ffc35c'], ['AUT', '#e08a4a'], ['WIN', '#9fc7da']];
  const currentSeason = 3;
  seasons.forEach(([name, color], i) => {
    const sx = 60 + i * 62;
    roundRect(ctx, sx, 366, 54, 18, 4);
    ctx.fillStyle = i === currentSeason ? color : 'rgba(255,210,150,0.08)';
    ctx.fill();
    if (i !== currentSeason) { ctx.strokeStyle = 'rgba(255,205,140,0.22)'; ctx.lineWidth = 1; ctx.stroke(); }
    text(ctx, name, sx + 27, 379, {
      size: 8, align: 'center', baseline: 'middle', weight: 'bold', color: i === currentSeason ? '#2b1604' : '#9c7648', font: FONT.small,
    });
  });

  const pulse = 0.65 + Math.sin(t * 2.6) * 0.35;
  button(ctx, titleLayout().start, 'CLIMB THE ROAD', { hover: state.ui.hoverStart, tone: 'gold', size: 16 });
  text(ctx, 'Click anywhere to wake the hive', 52, 552, {
    size: 10.5, color: 'rgba(240,206,160,0.6)', alpha: pulse * 0.8 + 0.2, font: FONT.body,
  });

  // the road, visible on the cover: never a button, never a menu
  drawRoad(ctx, 500, 72);

  // three named foes with their intents spelled out
  const plaques = [
    {
      name: 'Comb Grub', hp: 27,
      moves: [{ label: 'GNASH', price: 'ATTACK 5', intent: 'attack' }, { label: 'CURL UP', price: 'WAX 6', intent: 'defend' }],
      flavour: 'It eats the floor you stand on.',
    },
    {
      name: 'Mantis Cutter', hp: 46,
      moves: [{ label: 'CLEAVE', price: '8 \u00d7 2', intent: 'attack' }, { label: 'WHET', price: '+2 FERVOR', intent: 'buff' }],
      flavour: 'Sharpens before it swings.',
    },
    {
      name: 'Hive Guard', hp: 58,
      moves: [{ label: 'SHIELD BASH', price: '8 + WAX 8', intent: 'attack' }, { label: 'WALL', price: 'WAX 16', intent: 'defend' }],
      flavour: 'The door you cannot afford.',
    },
  ];
  plaques.forEach((foe, i) => foePlaque(ctx, 500 + i * 164, 244, 156, 152, foe));

  // RULE panel: three lines, one season wheel, one death condition
  panel(ctx, 500, 408, 488, 156, { fill: 'rgba(20,10,4,0.86)', edge: 'rgba(255,205,130,0.3)' });
  caps(ctx, 'THE RULE', 514, 430, { size: 9.5, color: '#ffcf7d', spacing: 2.4 });
  const rules = [
    'In-season cards BLOOM \u00d72. The wheel turns every turn.',
    'Cards with ECHO replay next turn, previewed above your hand.',
    'Every 3rd WEAVE strand bursts 12 to ALL foes.',
  ];
  rules.forEach((line, i) => {
    text(ctx, `${i + 1}`, 516, 454 + i * 18, { size: 9, color: '#c99a5f', font: FONT.mono });
    text(ctx, line, 528, 454 + i * 18, { size: 9.2, color: '#e2c49a', font: FONT.body });
  });
  text(ctx, 'HARVEST stokes the HEARTH. RIPEN does not.', 514, 514, {
    size: 9.2, weight: 'bold', color: '#cfe06a', font: FONT.body,
  });
  drawGlyph(ctx, 'candle', 514, 536, 9, '#ff8a70');
  text(ctx, 'HEARTH 0 \u2014 the run ends. One number, always on screen.', 530, 539, {
    size: 9, color: '#ff9a82', font: FONT.body,
  });

  // footer spec strip: the full contents at a glance
  panel(ctx, 44, 584, 936, 40, { fill: 'rgba(18,9,4,0.8)', edge: 'rgba(255,205,130,0.24)' });
  const specs = [['120', 'CARDS'], ['36', 'RELICS'], ['36', 'FOES'], ['16', 'EVENTS'], ['3\u00d712', 'FLOORS']];
  specs.forEach(([big, small], i) => {
    const sx = 70 + i * 184;
    text(ctx, big, sx, 610, { size: 16, weight: 'bold', color: '#ffd88b', font: FONT.display });
    text(ctx, small, sx + 46, 609, { size: 8, color: '#b08a5c', spacing: 1.4, font: FONT.small });
  });
}

// ---------------------------------------------------------------- reward

export function rewardLayout(run) {
  const cards = run.reward?.cards ?? [];
  const n = Math.max(1, cards.length);
  const scale = 1.16;
  const w = CARD.w * scale;
  const gap = 226;
  const start = W / 2 - ((n - 1) * gap) / 2;
  return {
    cards: cards.map((def, i) => ({
      def,
      index: i,
      x: start + i * gap - w / 2,
      y: 186,
      scale,
      rect: { x: start + i * gap - w / 2, y: 186, w, h: CARD.h * scale },
    })),
    skip: { x: W / 2 - 90, y: 556, w: 180, h: 44 },
    takeHint: { x: 0, y: 560, w: 0, h: 0 },
  };
}

export function drawReward(ctx, state) {
  const { run, t } = state;
  drawBackdrop(ctx, t, 0.45);
  runHeader(ctx, run, 'REWARD', 'THE CELL IS CLEARED');
  const layout = state.layout;

  caps(ctx, 'THE CELL IS CLEARED', W / 2, 90, {
    size: 30, align: 'center', color: '#ffe2a8', spacing: 3, weight: 'bold',
  });
  const gold = run.reward?.gold ?? 0;
  drawGlyph(ctx, 'bead', W / 2 - 34, 116, 11, '#ffd873');
  text(ctx, `+${gold} SAP`, W / 2 - 18, 122, { size: 15, color: '#ffd985', font: FONT.mono });
  if (run.reward?.relic) {
    drawGlyph(ctx, relicDef(run.reward.relic).icon, W / 2 + 108, 116, 11, '#ffd98f');
  }

  text(ctx, 'TAKE ONE CARD', W / 2, 158, {
    size: 11, align: 'center', color: '#c99a5f', spacing: 2.6, font: FONT.small,
  });

  for (const slot of layout.cards) {
    const hover = state.ui.hoverReward === slot.index;
    drawCard(ctx, slot.def, slot.rect.x, slot.rect.y - (hover ? 10 : 0), {
      scale: slot.scale, hover,
    });
    if (hover) {
      text(ctx, 'CLICK TO TAKE', slot.rect.x + slot.rect.w / 2, slot.rect.y + slot.rect.h + 26, {
        size: 10.5, align: 'center', color: '#ffe2ac', weight: 'bold', font: FONT.small, spacing: 1.4,
      });
    }
  }
  layout.cards.forEach((slot, i) => {
    text(ctx, `${i + 1}`, slot.rect.x + slot.rect.w / 2, slot.rect.y + slot.rect.h + 20, {
      size: 11, align: 'center', color: 'rgba(255,224,170,0.55)', font: FONT.mono,
    });
  });

  button(ctx, layout.skip, 'SKIP', { hover: state.ui.hoverSkip, tone: 'ghost', size: 13, sub: 'no card' });

  text(ctx, `HP ${run.hp}/${run.maxHp}   \u00b7   SAP ${run.gold}   \u00b7   DECK ${run.deck.length}`, W / 2, 618, {
    size: 10.5, align: 'center', color: 'rgba(240,206,160,0.55)', font: FONT.mono,
  });
}

// ---------------------------------------------------------------- market

export function marketLayout(run) {
  const shop = run.shop;
  const cards = shop?.cards ?? [];
  const w = CARD.w * 0.9;
  const gap = 168;
  const start = 300 - ((cards.length - 1) * gap) / 2;
  const relics = shop?.relics ?? [];
  return {
    cards: cards.map((entry, i) => ({
      entry, index: i,
      x: start + i * gap - w / 2, y: 178, scale: 0.9,
      rect: { x: start + i * gap - w / 2, y: 178, w, h: CARD.h * 0.9 },
    })),
    relics: relics.map((entry, i) => ({
      entry, index: i,
      rect: { x: 716, y: 150 + i * 96, w: 268, h: 82 },
    })),
    remove: { x: 716, y: 352, w: 268, h: 74 },
    leave: { x: 716, y: 520, w: 268, h: 48 },
  };
}

function priceTag(ctx, x, y, price, affordable) {
  drawGlyph(ctx, 'bead', x, y, 8, affordable ? '#ffd873' : 'rgba(255,150,120,0.8)');
  text(ctx, `${price}`, x + 12, y + 5, {
    size: 14, color: affordable ? '#ffdf9a' : '#ff9f8a', font: FONT.mono, weight: 'bold',
  });
}

export function drawMarket(ctx, state) {
  const { run, t } = state;
  drawBackdrop(ctx, t, 0.42);
  runHeader(ctx, run, 'THE MARKET', 'WAX, HONEY AND BORROWED WINGS');
  const layout = state.layout;
  const shop = run.shop;

  caps(ctx, 'THE MARKET', 24, 92, { size: 26, color: '#ffe0a8', spacing: 3, weight: 'bold' });
  text(ctx, 'Everything here was somebody else\u2019s once.', 26, 112, {
    size: 11.5, color: 'rgba(230,196,148,0.7)', font: FONT.body,
  });

  // cards for sale
  for (const slot of layout.cards) {
    const { entry } = slot;
    const hover = state.ui.hoverMarketCard === slot.index && !entry.sold;
    const afford = run.gold >= entry.price;
    if (entry.sold) {
      ctx.save();
      ctx.globalAlpha = 0.28;
      drawCard(ctx, entry.card, slot.rect.x, slot.rect.y, { scale: slot.scale });
      ctx.restore();
      text(ctx, 'SOLD', slot.rect.x + slot.rect.w / 2, slot.rect.y + slot.rect.h / 2, {
        size: 20, align: 'center', weight: 'bold', color: '#ffcf9a', alpha: 0.7, font: FONT.display,
      });
      continue;
    }
    if (hover) glow(ctx, slot.rect.x + slot.rect.w / 2, slot.rect.y + slot.rect.h / 2, 110, 'rgba(255,205,120,0.3)', 0.55);
    drawCard(ctx, entry.card, slot.rect.x, slot.rect.y - (hover ? 8 : 0), {
      scale: slot.scale, hover, dim: !afford && !hover,
    });
    priceTag(ctx, slot.rect.x + slot.rect.w / 2 - 14, slot.rect.y + slot.rect.h + 22, entry.price, afford);
  }

  // relics and services
  text(ctx, 'RELICS', 716, 134, { size: 10, color: '#c99a5f', spacing: 2.4, font: FONT.small, weight: 'bold' });
  for (const slot of layout.relics) {
    const { entry, rect } = slot;
    const hover = state.ui.hoverMarketRelic === slot.index && !entry.sold;
    panel(ctx, rect.x, rect.y, rect.w, rect.h, {
      fill: entry.sold ? 'rgba(22,12,6,0.6)' : hover ? 'rgba(72,40,16,0.85)' : 'rgba(32,17,7,0.8)',
      edge: hover ? '#ffcf84' : 'rgba(255,205,130,0.3)',
    });
    ctx.save();
    ctx.globalAlpha = entry.sold ? 0.35 : 1;
    ctx.beginPath();
    ctx.arc(rect.x + 34, rect.y + 34, 20, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(60,32,12,0.9)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,200,120,0.6)';
    ctx.stroke();
    drawGlyph(ctx, relicDef(entry.relic.id).icon, rect.x + 34, rect.y + 34, 12, '#ffd98f');
    text(ctx, entry.relic.name, rect.x + 62, rect.y + 28, {
      size: 13.5, weight: 'bold', color: '#ffe2b0', font: FONT.display,
    });
    wrap(ctx, entry.relic.text, rect.x + 62, rect.y + 46, rect.w - 74, 13, {
      size: 10, color: 'rgba(240,210,170,0.8)', font: FONT.body,
    });
    priceTag(ctx, rect.x + rect.w - 58, rect.y + 22, entry.price, run.gold >= entry.price);
    ctx.restore();
    if (entry.sold) {
      text(ctx, 'SOLD', rect.x + rect.w - 30, rect.y + 62, { size: 10, align: 'right', color: '#ffcf9a', weight: 'bold', font: FONT.small });
    }
  }

  // card removal service
  const remove = layout.remove;
  const canRemove = run.deck.length > 5;
  panel(ctx, remove.x, remove.y, remove.w, remove.h, {
    fill: state.ui.hoverRemove ? 'rgba(72,40,16,0.85)' : 'rgba(32,17,7,0.8)',
    edge: state.ui.hoverRemove ? '#ffcf84' : 'rgba(255,205,130,0.3)',
  });
  drawGlyph(ctx, 'chisel', remove.x + 32, remove.y + 30, 12, '#e8b27a');
  text(ctx, 'CUT A CARD', remove.x + 58, remove.y + 26, {
    size: 13.5, weight: 'bold', color: '#ffe2b0', font: FONT.display,
  });
  text(ctx, 'Wax over one card in your deck, for good.', remove.x + 58, remove.y + 44, {
    size: 10, color: 'rgba(240,210,170,0.75)', font: FONT.body,
  });
  priceTag(ctx, remove.x + remove.w - 58, remove.y + 56, shop?.removePrice ?? 75, canRemove && run.gold >= (shop?.removePrice ?? 75));

  button(ctx, layout.leave, 'LEAVE THE MARKET', { hover: state.ui.hoverLeave, tone: 'ghost', size: 12.5 });

  text(ctx, `SAP ${run.gold}`, 26, 618, { size: 12, color: '#ffd985', font: FONT.mono });
  text(ctx, 'click a card or relic to buy', W / 2, 618, {
    size: 10, align: 'center', color: 'rgba(240,206,160,0.45)', font: FONT.mono,
  });
}

// ---------------------------------------------------------------- rest

export function restLayout() {
  return {
    heal: { x: 210, y: 250, w: 280, h: 190 },
    upgrade: { x: 534, y: 250, w: 280, h: 190 },
    leave: { x: 412, y: 500, w: 200, h: 46 },
  };
}

export function drawRest(ctx, state) {
  const { run, t } = state;
  drawBackdrop(ctx, t, 0.4);
  runHeader(ctx, run, 'THE REST CELL', 'A DRY COMB AND A WARM LAMP');
  const layout = state.layout;
  const heal = state.restHeal;

  caps(ctx, 'THE REST CELL', W / 2, 112, {
    size: 28, align: 'center', color: '#ffe2a8', spacing: 3, weight: 'bold',
  });
  text(ctx, 'The wax is soft here. Choose how to spend the quiet.', W / 2, 136, {
    size: 12, align: 'center', color: 'rgba(235,200,155,0.75)', font: FONT.body,
  });

  const cards = [
    { rect: layout.heal, glyph: 'nurse', title: 'MEND', desc: `Heal ${heal} HP, hearth +${TUNING.hearthRest}.`, sub: `${run.hp} \u2192 ${Math.min(run.maxHp, run.hp + heal)}`, tone: '#8fe0a0', hover: state.ui.hoverHeal },
    { rect: layout.upgrade, glyph: 'chisel', title: 'SHARPEN', desc: 'Upgrade one card, hearth +2.', sub: 'better numbers, same cost', tone: '#ffcf7d', hover: state.ui.hoverUpgrade },
  ];
  for (const c of cards) {
    const { rect } = c;
    panel(ctx, rect.x, rect.y, rect.w, rect.h, {
      fill: c.hover ? 'rgba(72,40,16,0.9)' : 'rgba(30,16,7,0.82)',
      edge: c.hover ? '#ffcf84' : 'rgba(255,205,130,0.3)',
      radius: 14,
    });
    if (c.hover) glow(ctx, rect.x + rect.w / 2, rect.y + rect.h / 2, 130, 'rgba(255,200,110,0.25)', 0.6);
    ctx.beginPath();
    ctx.arc(rect.x + rect.w / 2, rect.y + 58, 26, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(60,32,12,0.9)';
    ctx.fill();
    ctx.strokeStyle = c.tone;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    drawGlyph(ctx, c.glyph, rect.x + rect.w / 2, rect.y + 58, 15, c.tone);
    caps(ctx, c.title, rect.x + rect.w / 2, rect.y + 112, {
      size: 18, align: 'center', color: '#ffe2b0', spacing: 2.4, weight: 'bold',
    });
    text(ctx, c.desc, rect.x + rect.w / 2, rect.y + 136, {
      size: 11.5, align: 'center', color: 'rgba(240,210,170,0.8)', font: FONT.body,
    });
    text(ctx, c.sub, rect.x + rect.w / 2, rect.y + 162, {
      size: 11, align: 'center', color: c.tone, font: FONT.mono,
    });
  }

  if (state.restDone) {
    text(ctx, 'You rest a while. The hive hums.', W / 2, 470, {
      size: 13, align: 'center', color: '#ffe2ac', font: FONT.body,
    });
  }
  button(ctx, layout.leave, state.restDone ? 'WALK ON' : 'LEAVE', {
    hover: state.ui.hoverLeave, tone: 'ghost', size: 12.5,
  });
  text(ctx, state.restDone ? 'Your choice is made.' : 'One choice only.', W / 2, 618, {
    size: 10, align: 'center', color: 'rgba(240,206,160,0.5)', font: FONT.mono,
  });
}

// ---------------------------------------------------------------- drift event

export function eventLayout(event) {
  const choices = event?.choices ?? [];
  return {
    choices: choices.map((c, i) => ({ choice: c, index: i, rect: { x: 214, y: 404 + i * 56, w: 596, h: 46 } })),
    leave: { x: 442, y: 574, w: 140, h: 38 },
  };
}

export function drawEvent(ctx, state) {
  const { run, t, event } = state;
  drawBackdrop(ctx, t, 0.5);
  runHeader(ctx, run, 'THE DRIFT', 'A ROOM THAT IS NOT ON THE MAP');
  const layout = state.layout;

  panel(ctx, 172, 116, 680, 486, {
    fill: 'rgba(26,14,6,0.9)', edge: 'rgba(255,205,130,0.4)', radius: 16,
  });
  glow(ctx, 512, 200, 260, 'rgba(255,180,80,0.16)', 0.6);

  ctx.beginPath();
  ctx.arc(512, 168, 28, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(58,32,12,0.9)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,210,140,0.6)';
  ctx.stroke();
  drawGlyph(ctx, event?.art ?? 'key', 512, 168, 15, '#ffd98f');

  caps(ctx, event?.title ?? 'DRIFT', 512, 218, {
    size: 21, align: 'center', color: '#ffe2a8', spacing: 2.6, weight: 'bold',
  });
  wrap(ctx, event?.body ?? '', 236, 244, 552, 18, {
    size: 12.5, color: 'rgba(240,212,175,0.85)', font: FONT.body,
  });

  for (const slot of layout.choices) {
    const { choice, rect } = slot;
    const hover = state.ui.hoverChoice === slot.index;
    panel(ctx, rect.x, rect.y, rect.w, rect.h, {
      fill: hover ? 'rgba(76,42,17,0.95)' : 'rgba(38,21,9,0.92)',
      edge: hover ? '#ffd48a' : 'rgba(255,205,130,0.28)',
      radius: 8,
    });
    text(ctx, choice.label, rect.x + 16, rect.y + 20, {
      size: 13, color: hover ? '#ffe2ac' : '#efce9e', font: FONT.display, weight: 'bold',
    });
    text(ctx, choice.detail ?? '', rect.x + 16, rect.y + 36, {
      size: 10, color: 'rgba(235,200,155,0.65)', font: FONT.body,
    });
    text(ctx, `${slot.index + 1}`, rect.x + rect.w - 16, rect.y + 26, {
      size: 11, align: 'right', color: 'rgba(255,220,160,0.45)', font: FONT.mono,
    });
  }

  if (state.eventResult) {
    panel(ctx, 236, 400, 552, 60, { fill: 'rgba(30,16,7,0.9)', edge: 'rgba(255,205,130,0.4)' });
    wrap(ctx, state.eventResult, 252, 426, 520, 16, {
      size: 12, color: '#ffe2ac', font: FONT.body,
    });
    button(ctx, layout.leave, 'WALK ON', { hover: state.ui.hoverLeave, tone: 'ghost', size: 12 });
  }
  text(ctx, 'drift rooms are never on the map twice', 512, 618, {
    size: 9.5, align: 'center', color: 'rgba(240,206,160,0.4)', font: FONT.mono,
  });
}

// ---------------------------------------------------------------- deck viewer

export function deckLayout(run, page) {
  const perRow = 6;
  const rows = 2;
  const perPage = perRow * rows;
  const cards = run.deck.slice(page * perPage, page * perPage + perPage);
  const scale = 0.82;
  const w = CARD.w * scale;
  const h = CARD.h * scale;
  const gapX = 158;
  const start = W / 2 - ((perRow - 1) * gapX) / 2;
  return {
    cards: cards.map((card, i) => ({
      card, index: i,
      rect: {
        x: start + (i % perRow) * gapX - w / 2,
        y: 150 + Math.floor(i / perRow) * 210,
        w, h,
      },
      scale,
    })),
    pages: Math.ceil(run.deck.length / perPage),
    close: { x: W / 2 - 70, y: 574, w: 140, h: 38 },
  };
}

export function drawDeck(ctx, state) {
  const { run, page } = state;
  dimAll(ctx, 0.72);
  const layout = state.layout;
  caps(ctx, `YOUR DECK  \u00b7  ${run.deck.length} CARDS`, W / 2, 62, {
    size: 24, align: 'center', color: '#ffe2a8', spacing: 2.6, weight: 'bold',
  });
  text(ctx, 'every card you own, in order of acquisition', W / 2, 86, {
    size: 11, align: 'center', color: 'rgba(235,200,155,0.6)', font: FONT.body,
  });
  for (const slot of layout.cards) {
    drawCard(ctx, slot.card, slot.rect.x, slot.rect.y, { scale: slot.scale });
  }
  text(ctx, `PAGE ${page + 1} / ${Math.max(1, layout.pages)}`, W / 2, 548, {
    size: 10.5, align: 'center', color: 'rgba(240,206,160,0.6)', font: FONT.mono,
  });
  button(ctx, layout.close, 'CLOSE', { hover: state.ui.hoverClose, tone: 'ghost', size: 12 });
  text(ctx, '\u2190 \u2192 page   \u00b7   D closes', W / 2, 632, {
    size: 9, align: 'center', color: 'rgba(240,206,160,0.4)', font: FONT.mono,
  });
}

// ---------------------------------------------------------------- endings

export function endLayout() {
  return { again: { x: W / 2 - 130, y: 496, w: 260, h: 52 } };
}

export function drawEnd(ctx, state) {
  const { run, t, victory } = state;
  drawBackdrop(ctx, t, victory ? 0.3 : 0.6);
  const layout = state.layout;
  if (victory) glow(ctx, W / 2, 200, 380, 'rgba(255,206,110,0.35)', 0.8);

  const title = victory ? 'THE CROWN IS QUIET' : 'THE HIVE TAKES YOU';
  caps(ctx, title, W / 2, 150, {
    size: 42, align: 'center', color: victory ? '#ffe9b8' : '#e8b3a0', spacing: 4, weight: 'bold',
  });
  text(ctx, victory
    ? 'Three frames climbed. Every cell behind you, every wing stilled.'
    : run.deathReason ?? 'Your wax cools in the dark. Some other worker will climb in your place.', W / 2, 184, {
    size: 13.5, align: 'center', color: 'rgba(240,210,170,0.8)', font: FONT.body,
  });
  if (victory) {
    caps(ctx, 'QUEEN VESPER IS UNSEATED \u00b7 THE COMB IS YOURS', W / 2, 214, {
      size: 10.5, align: 'center', color: '#d8a862', spacing: 2.2, weight: 'bold',
    });
  }

  if (victory) {
    glow(ctx, W / 2, 292, 130, 'rgba(255,214,140,0.28)', 0.6);
    drawGlyph(ctx, 'crown', W / 2, 292, 44, '#ffd071');
  } else {
    ctx.save();
    ctx.globalAlpha = 0.55;
    drawGlyph(ctx, 'candle', W / 2, 292, 36, '#ff8a70');
    ctx.restore();
  }

  const stats = [
    ['FRAMES', run.act], ['CELLS', run.visited.length], ['SCORE', run.score], ['HEARTH', run.hearth],
    ['DECK', run.deck.length], ['RELICS', run.relics.length], ['KILLS', run.kills], ['SAP', run.gold],
  ];
  let sx = W / 2 - (stats.length * 108) / 2;
  for (const [label, value] of stats) {
    panel(ctx, sx, 396, 96, 54, { fill: 'rgba(24,12,5,0.78)', edge: 'rgba(255,205,130,0.3)' });
    text(ctx, String(value), sx + 48, 420, { size: 20, align: 'center', weight: 'bold', color: '#ffd88b', font: FONT.display });
    text(ctx, label, sx + 48, 438, { size: 8, align: 'center', color: '#c09560', spacing: 1.4, font: FONT.small });
    sx += 108;
  }

  const codex = codexTotals(run);
  text(ctx, `CODEX ${codex.seen}/${codex.total} SEEN`, W / 2, 472, {
    size: 10, align: 'center', weight: 'bold', color: '#c9a06a', font: FONT.mono, spacing: 0.8,
  });

  button(ctx, layout.again, victory ? 'CLIMB AGAIN' : 'TRY AGAIN', {
    hover: state.ui.hoverAgain, tone: victory ? 'gold' : 'rose', size: 15,
  });
  text(ctx, 'ENTER', W / 2, 564, { size: 9, align: 'center', color: 'rgba(240,206,160,0.45)', font: FONT.mono });
}

// ---------------------------------------------------------------- map heading (shared style)

export function mapTitle(ctx, run) {
  const names = ['THE LOWER COMB', 'THE GLASS FRAME', 'THE CROWN COMB'];
  caps(ctx, names[run.act - 1] ?? 'THE HIVE', W / 2, 96, {
    size: 30, align: 'center', color: '#ffe0a8', spacing: 3.4, weight: 'bold',
  });
}
