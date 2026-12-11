// Card faces: parchment stock, a lit glyph plate, the cost bead, and the generated rules text.
// One function draws every card in the game, so the hand, rewards, shop and deck lists agree.

import { COL, FONT, CARD, SEASONS } from '../config.js';
import { resolveCard } from '../content/cards.js';
import { roundRect, text, glow, hex } from './theme.js';
import { drawGlyph } from './art.js';
import { drawRule } from './cardText.js';

const RARITY = {
  common: { edge: '#9a6a30', gem: '#a8792f', label: 'COMMON' },
  uncommon: { edge: '#3d7f6d', gem: '#3f8f78', label: 'UNCOMMON' },
  rare: { edge: '#c08a12', gem: '#e0a71c', label: 'RARE' },
};

export function cardHeight() {
  return CARD.h;
}

export function drawCard(ctx, card, x, y, opts = {}) {
  const def = resolveCard(card);
  const w = opts.w ?? CARD.w;
  const h = opts.h ?? CARD.h;
  const scale = opts.scale ?? 1;
  const rar = RARITY[def.rarity] ?? RARITY.common;

  ctx.save();
  ctx.translate(x, y);
  if (opts.rotate) {
    ctx.translate(w / 2, h);
    ctx.rotate(opts.rotate);
    ctx.translate(-w / 2, -h);
  }
  ctx.scale(scale, scale);
  if (opts.alpha !== undefined) ctx.globalAlpha = opts.alpha;

  // drop shadow
  ctx.save();
  ctx.shadowColor = 'rgba(8,3,1,0.6)';
  ctx.shadowBlur = opts.hover ? 26 : 14;
  ctx.shadowOffsetY = opts.hover ? 14 : 7;
  roundRect(ctx, 1, 1, w - 2, h - 2, CARD.radius);
  ctx.fillStyle = '#241206';
  ctx.fill();
  ctx.restore();

  // stock
  roundRect(ctx, 0, 0, w, h, CARD.radius);
  const stock = ctx.createLinearGradient(0, 0, 0, h);
  stock.addColorStop(0, '#fdf3da');
  stock.addColorStop(0.55, '#f5e5c2');
  stock.addColorStop(1, '#e7d0a4');
  ctx.fillStyle = stock;
  ctx.fill();

  // paper grain
  ctx.save();
  roundRect(ctx, 0, 0, w, h, CARD.radius);
  ctx.clip();
  ctx.globalAlpha = 0.06;
  for (let i = 0; i < 26; i += 1) {
    const gx = (i * 37) % w;
    const gy = (i * 71) % h;
    ctx.fillStyle = i % 2 ? '#6b3a18' : '#ffffff';
    ctx.fillRect(gx, gy, 22, 1);
  }
  ctx.restore();

  // rarity edge, double ruled
  roundRect(ctx, 0.5, 0.5, w - 1, h - 1, CARD.radius);
  ctx.strokeStyle = rar.edge;
  ctx.lineWidth = opts.hover ? 3 : 2.4;
  ctx.stroke();
  roundRect(ctx, 4.5, 4.5, w - 9, h - 9, CARD.radius - 4);
  ctx.strokeStyle = 'rgba(90,50,18,0.35)';
  ctx.lineWidth = 1;
  ctx.stroke();

  // art plate
  const plateY = 24;
  const plateH = 50;
  roundRect(ctx, 12, plateY, w - 24, plateH, 7);
  const plate = ctx.createLinearGradient(12, plateY, w - 12, plateY + plateH);
  plate.addColorStop(0, '#5c3014');
  plate.addColorStop(0.5, '#7a421c');
  plate.addColorStop(1, '#4a2410');
  ctx.fillStyle = plate;
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.globalAlpha = 0.35;
  for (let i = 0; i < 5; i += 1) {
    hex(ctx, 18 + i * 30, plateY + (i % 2 ? 14 : 46), 17, Math.PI / 6);
    ctx.strokeStyle = '#ffce88';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  ctx.restore();
  glow(ctx, w / 2, plateY + plateH / 2, 38, 'rgba(255,196,110,0.55)', 0.55);
  drawGlyph(ctx, def.icon, w / 2, plateY + plateH / 2, 19, '#ffe1a8');

  // season seal, top left beside the cost: the wheel quarter that makes this card bloom.
  // Kept out of the top-right corner so a fanned hand never covers it.
  const season = SEASONS.find((s) => s.key === def.season) ?? SEASONS[0];
  ctx.save();
  roundRect(ctx, 32, 7, 46, 13, 6.5);
  ctx.fillStyle = 'rgba(42,22,8,0.12)';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(41, 13.5, 3, 0, Math.PI * 2);
  ctx.fillStyle = season.color;
  ctx.fill();
  text(ctx, season.name.toUpperCase(), 47, 16, {
    size: 6.4, font: FONT.small, weight: 'bold', color: '#6a4320', spacing: 0.5,
  });
  ctx.restore();

  // type line, centred so overlapping neighbours cannot hide it
  text(ctx, def.type.toUpperCase(), w / 2, plateY + plateH + 11, {
    size: 7.5, font: FONT.small, weight: 'bold', color: '#8a5a2c', align: 'center', spacing: 1.2,
  });

  // name
  const nameSize = def.name.length > 15 ? 11 : 12.4;
  text(ctx, def.name, w / 2, plateY + plateH + 25, {
    size: nameSize, font: FONT.display, weight: 'bold', color: '#3b210c', align: 'center',
  });
  ctx.strokeStyle = 'rgba(120,80,35,0.4)';
  ctx.beginPath();
  ctx.moveTo(16, plateY + plateH + 32);
  ctx.lineTo(w - 16, plateY + plateH + 32);
  ctx.lineWidth = 1;
  ctx.stroke();

  // rules. The text box stops before the fan overlap, so every number stays readable.
  const textTop = plateY + plateH + 45;
  const room = h - textTop - 30;
  const ruleW = w - 50;
  let size = 10.8;
  let lineH = 12.8;
  let used = drawRule(ctx, def, 12, textTop, ruleW, { size, lineH });
  while (used > room && size > 8.2) {
    size -= 0.6;
    lineH -= 0.5;
    used = drawRule(ctx, def, 12, textTop, ruleW, { size, lineH });
  }

  // echo promise, at the foot of the card where the player can always see it
  if (def.echo) {
    const pct = Math.round(def.echo * 100);
    text(ctx, `ECHO ${pct}%  \u00b7  next turn`, 12, h - 18, {
      size: 7.4, font: FONT.small, weight: 'bold', color: '#3f6f63', spacing: 0.5,
    });
  }

  // cost bead
  const cxBead = 16;
  const cyBead = 18;
  ctx.beginPath();
  ctx.arc(cxBead, cyBead, 13, 0, Math.PI * 2);
  const bead = ctx.createRadialGradient(cxBead - 4, cyBead - 5, 1, cxBead, cyBead, 14);
  bead.addColorStop(0, '#ffe7a6');
  bead.addColorStop(0.6, '#f0b02c');
  bead.addColorStop(1, '#a86410');
  ctx.fillStyle = bead;
  ctx.fill();
  ctx.strokeStyle = '#5e3408';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  text(ctx, String(def.cost), cxBead, cyBead + 1, {
    size: 15, weight: 'bold', color: '#3a1c05', align: 'center', baseline: 'middle', font: FONT.display,
  });

  // exhaust marker / upgraded gem
  if (def.exhaust) {
    text(ctx, 'EXHAUST', w / 2, h - 7, {
      size: 7, font: FONT.small, weight: 'bold', align: 'center', color: '#8a4a1c', spacing: 1,
    });
  } else {
    ctx.beginPath();
    ctx.arc(w - 15, h - 12, 3.6, 0, Math.PI * 2);
    ctx.fillStyle = rar.gem;
    ctx.fill();
  }

  if (opts.dim) {
    roundRect(ctx, 0, 0, w, h, CARD.radius);
    ctx.fillStyle = 'rgba(20,10,4,0.5)';
    ctx.fill();
  }
  if (opts.selected) {
    roundRect(ctx, -2, -2, w + 4, h + 4, CARD.radius + 2);
    ctx.strokeStyle = '#ffd15c';
    ctx.lineWidth = 3;
    ctx.shadowColor = 'rgba(255,190,80,0.8)';
    ctx.shadowBlur = 18;
    ctx.stroke();
  }
  ctx.restore();
}

export function drawCardBack(ctx, x, y, opts = {}) {
  const w = opts.w ?? CARD.w;
  const h = opts.h ?? CARD.h;
  ctx.save();
  ctx.translate(x, y);
  roundRect(ctx, 0, 0, w, h, CARD.radius);
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, '#4b2711');
  g.addColorStop(0.5, '#331a0a');
  g.addColorStop(1, '#1f0e05');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = '#c99a45';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.save();
  roundRect(ctx, 0, 0, w, h, CARD.radius);
  ctx.clip();
  ctx.globalAlpha = 0.35;
  for (let row = 0; row < 5; row += 1) {
    for (let col = 0; col < 5; col += 1) {
      hex(ctx, 10 + col * 34 + (row % 2 ? 17 : 0), 12 + row * 44, 19, Math.PI / 6);
      ctx.strokeStyle = '#e8b466';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }
  ctx.restore();
  ctx.beginPath();
  ctx.arc(w / 2, h / 2, 20, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(30,15,6,0.9)';
  ctx.fill();
  ctx.strokeStyle = '#ffcf82';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  hex(ctx, w / 2, h / 2, 11, Math.PI / 6);
  ctx.strokeStyle = '#ffcf82';
  ctx.stroke();
  if (opts.count !== undefined) {
    text(ctx, String(opts.count), w / 2, h + 22, {
      size: 13, align: 'center', color: COL.parchment, weight: 'bold', font: FONT.mono,
    });
  }
  ctx.restore();
}
