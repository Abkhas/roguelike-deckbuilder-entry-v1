// The comb map: twelve rows of cells climbing to the frame's crown, with the paths between them.
// Reachable cells pulse and name their kind; spent cells are stamped. The same function serves
// all three frames.

import { W, H, COL, FONT, TUNING } from '../config.js';
import { drawBackdrop } from './backdrop.js';
import { hex, text, caps, glow, panel, roundRect, dot, chip } from './theme.js';
import { drawGlyph } from './art.js';
import { NODE_INFO } from '../engine/map.js';

const ROW_Y = (row) => 556 - row * 37;
const SPACING = 132;
const HEX_R = 16;

const TYPE_GLYPH = {
  skirmish: 'sting', elite: 'hammer', rest: 'nurse', market: 'jar', drift: 'gaze', boss: 'crown',
};

export function mapLayout(run) {
  const actMap = run.acts[run.act - 1];
  const nodes = actMap.nodes.map((n) => ({
    node: n,
    x: W / 2 + (n.col - (actMap.rows[n.row].length - 1) / 2) * SPACING,
    y: ROW_Y(n.row),
  }));
  const byId = Object.fromEntries(nodes.map((n) => [n.node.id, n]));
  return { nodes, byId, actMap };
}

function edgePath(ctx, a, b, lit) {
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  const midY = (a.y + b.y) / 2;
  ctx.bezierCurveTo(a.x, midY, b.x, midY, b.x, b.y);
  ctx.strokeStyle = lit ? 'rgba(255,208,130,0.85)' : 'rgba(200,150,90,0.22)';
  ctx.lineWidth = lit ? 2.4 : 1.4;
  if (!lit) ctx.setLineDash([5, 7]);
  ctx.stroke();
  ctx.setLineDash([]);
}

function drawNode(ctx, pos, state, t) {
  const { node, x, y } = pos;
  const info = NODE_INFO[node.type];
  const available = state.available.includes(node.id);
  const visited = state.visited.includes(node.id);
  const here = state.current === node.id;
  const boss = node.type === 'boss';

  if (available) {
    glow(ctx, x, y, HEX_R * (1.9 + Math.sin(t * 3) * 0.12), 'rgba(255,196,90,0.55)', 0.5);
  }

  hex(ctx, x, y, HEX_R, Math.PI / 6);
  const fill = ctx.createLinearGradient(x, y - HEX_R, x, y + HEX_R);
  if (visited) {
    fill.addColorStop(0, 'rgba(40,24,12,0.9)');
    fill.addColorStop(1, 'rgba(24,13,6,0.9)');
  } else if (available) {
    fill.addColorStop(0, boss ? '#f7c164' : '#6a3a17');
    fill.addColorStop(1, boss ? '#b06f16' : '#3c1e0b');
  } else {
    fill.addColorStop(0, 'rgba(52,30,14,0.92)');
    fill.addColorStop(1, 'rgba(34,18,8,0.92)');
  }
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = available ? '#ffd88f' : visited ? 'rgba(180,130,80,0.35)' : boss ? 'rgba(255,200,120,0.7)' : 'rgba(210,160,100,0.4)';
  ctx.lineWidth = available ? 2.6 : 1.3;
  ctx.stroke();

  const iconColor = available ? (boss ? '#3a1c04' : '#ffe3ae') : visited ? 'rgba(200,160,110,0.5)' : 'rgba(240,196,132,0.75)';
  drawGlyph(ctx, TYPE_GLYPH[node.type] ?? 'comb', x, y - 1, boss ? 12 : 9, iconColor);

  // With twelve rows the cells are tight, so only cells you can pick name themselves, off to one side.
  if (available || boss) {
    const side = x > W / 2 ? -1 : 1;
    text(ctx, info.short.toUpperCase(), x + side * (HEX_R + 6), y + 3, {
      size: 8, align: side > 0 ? 'left' : 'right', weight: 'bold', spacing: 0.8, font: FONT.small,
      color: available ? '#ffe9c4' : 'rgba(255,190,140,0.85)',
    });
  }

  if (visited) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255,210,140,0.6)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x - 7, y + 4);
    ctx.lineTo(x - 2, y + 9);
    ctx.lineTo(x + 8, y - 3);
    ctx.stroke();
    ctx.restore();
  }
  if (here) {
    ctx.beginPath();
    ctx.arc(x, y, HEX_R + 5, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,225,160,0.9)';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 5]);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

function drawLegend(ctx) {
  const items = ['skirmish', 'elite', 'rest', 'market', 'drift', 'boss'];
  const colors = { skirmish: '#ffcf7d', elite: '#ff9a5e', rest: '#8fe0a0', market: '#ffd873', drift: '#c9a0f0', boss: '#ff7f6a' };
  const total = items.reduce((s, it) => s + NODE_INFO[it].label.length * 6.4 + 30, 0);
  let x = W / 2 - total / 2;
  for (const it of items) {
    dot(ctx, x + 5, 594, 4, colors[it]);
    text(ctx, NODE_INFO[it].label, x + 14, 598, { size: 11, color: 'rgba(240,206,160,0.75)', font: FONT.small });
    x += NODE_INFO[it].label.length * 6.4 + 30;
  }
}

export function drawMap(ctx, state) {
  const { run, t } = state;
  drawBackdrop(ctx, t, 0.25);
  const { actMap, nodes, byId } = state.layout;

  // header
  ctx.fillStyle = 'rgba(14,6,2,0.82)';
  ctx.fillRect(0, 0, W, 54);
  ctx.fillStyle = 'rgba(255,190,100,0.22)';
  ctx.fillRect(0, 52, W, 1.5);
  drawGlyph(ctx, 'comb', 28, 26, 13, '#ffce7a');
  text(ctx, 'YOU', 44, 20, { size: 9, weight: 'bold', color: '#c69a5e', spacing: 1.4, font: FONT.small });
  text(ctx, `${run.hp}/${run.maxHp}`, 44, 40, { size: 19, weight: 'bold', color: COL.cream, font: FONT.display });
  drawGlyph(ctx, 'bead', 120, 27, 10, '#ffd873');
  text(ctx, 'SAP', 134, 20, { size: 8, weight: 'bold', color: '#c69a5e', spacing: 1.2, font: FONT.small });
  text(ctx, `${run.gold}`, 134, 34, { size: 15, weight: 'bold', color: COL.gold, font: FONT.display });
  drawGlyph(ctx, 'jar', 200, 27, 10, '#ffcf7d');
  text(ctx, 'HONEY', 214, 20, { size: 8, weight: 'bold', color: '#c69a5e', spacing: 1.2, font: FONT.small });
  text(ctx, `${run.score ?? 0}`, 214, 34, { size: 15, weight: 'bold', color: '#ffcf7d', font: FONT.display });

  const low = run.hearth <= 3;
  drawGlyph(ctx, 'candle', 304, 27, 11, low ? '#ff7d5c' : '#ffb45c');
  text(ctx, 'HEARTH', 320, 20, { size: 8, weight: 'bold', color: low ? '#ff9a82' : '#c69a5e', spacing: 1.2, font: FONT.small });
  text(ctx, `${run.hearth}`, 320, 41, { size: 18, weight: 'bold', color: low ? '#ff8a70' : COL.cream, font: FONT.display });
  text(ctx, `/${run.maxHearth}`, 348, 41, { size: 8, color: '#9d7448', font: FONT.mono });

  caps(ctx, 'THE HIVE', W / 2, 22, { size: 14, align: 'center', color: '#f3d6a2', spacing: 4 });
  text(ctx, `FRAME ${run.act} OF ${TUNING.acts}  \u00b7  ${actMap.nodes.filter((n) => run.visited.includes(n.id)).length} / ${actMap.nodes.length} CELLS`, W / 2, 41, {
    size: 10.5, align: 'center', color: '#b78d58', font: FONT.mono,
  });
  const names = ['THE LOWER COMB', 'THE GLASS FRAME', 'THE CROWN COMB'];
  text(ctx, names[run.act - 1], W / 2, 84, {
    size: 26, align: 'center', weight: 'bold', color: '#ffe0a8', font: FONT.display, shadow: 2,
  });
  text(ctx, run.available.length ? 'CHOOSE YOUR NEXT CELL' : 'THE FRAME IS SPENT', W / 2, 104, {
    size: 11, align: 'center', color: '#c99a5f', spacing: 2.4, font: FONT.small,
  });

  // edges then nodes
  for (const [aId, bId] of actMap.edges) {
    const a = byId[aId];
    const b = byId[bId];
    if (!a || !b) continue;
    const lit = run.available.includes(bId) || (run.visited.includes(aId) && run.visited.includes(bId));
    edgePath(ctx, a, b, lit);
  }
  for (const pos of nodes) drawNode(ctx, pos, run, t);

  drawLegend(ctx);

  // deck / relics footer strip
  text(ctx, `DECK ${run.deck.length}`, 24, 610, { size: 11, color: 'rgba(240,206,160,0.7)', font: FONT.mono });
  text(ctx, `${run.relics.length} RELICS`, W - 24, 610, { size: 11, align: 'right', color: 'rgba(240,206,160,0.7)', font: FONT.mono });
  text(ctx, `HONEY BANKED ${run.score ?? 0}`, W / 2, 610, { size: 11, align: 'center', color: 'rgba(255,207,125,0.8)', font: FONT.mono });
}

export { ROW_Y, HEX_R };
