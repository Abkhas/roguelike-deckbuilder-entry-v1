// Shared drawing helpers: rounded shapes, outlined type, hexagons, fans of cards, wrapping text.
// Everything visual in the game goes through these so weight, spacing and corners stay consistent.

import { COL, FONT } from '../config.js';

export function roundRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export function panel(ctx, x, y, w, h, opts = {}) {
  const {
    fill = 'rgba(30,16,6,0.72)', edge = 'rgba(255,205,130,0.35)', radius = 12, lw = 1.5,
  } = opts;
  roundRect(ctx, x, y, w, h, radius);
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, opts.fillTop ?? fill);
  grad.addColorStop(1, opts.fillBottom ?? fill);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = edge;
  ctx.lineWidth = lw;
  ctx.stroke();
}

export function hex(ctx, cx, cy, r, rot = 0) {
  ctx.beginPath();
  for (let i = 0; i < 6; i += 1) {
    const a = rot + (Math.PI / 3) * i;
    const px = cx + Math.cos(a) * r;
    const py = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

export function text(ctx, str, x, y, opts = {}) {
  const {
    font = FONT.body, size = 16, color = COL.cream, align = 'left', baseline = 'alphabetic',
    weight = '', alpha = 1, shadow = 0, spacing = 0,
  } = opts;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = `${weight} ${size}px ${font}`.trim();
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  if (shadow) {
    ctx.fillStyle = 'rgba(12,5,2,0.85)';
    ctx.fillText(str, x + shadow, y + shadow);
  }
  if (spacing) {
    ctx.letterSpacing = `${spacing}px`;
  }
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
  ctx.letterSpacing = '0px';
  ctx.restore();
}

export function caps(ctx, str, x, y, opts = {}) {
  text(ctx, str.toUpperCase(), x, y, { font: FONT.display, weight: 'bold', spacing: opts.spacing ?? 2, ...opts });
}

export function wrap(ctx, str, x, y, maxW, lineH, opts = {}) {
  ctx.save();
  ctx.font = `${opts.weight ?? ''} ${opts.size ?? 14}px ${opts.font ?? FONT.body}`.trim();
  const words = String(str).split(/\s+/);
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line) lines.push(line);
  ctx.restore();
  lines.forEach((ln, i) => text(ctx, ln, x, y + i * lineH, opts));
  return lines.length;
}

export function glow(ctx, cx, cy, r, color, alpha = 0.5) {
  const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
  grad.addColorStop(0, color);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function shadowed(fn, blur = 12, color = 'rgba(10,4,1,0.55)', offY = 6) {
  return (ctx) => {
    ctx.save();
    ctx.shadowColor = color;
    ctx.shadowBlur = blur;
    ctx.shadowOffsetY = offY;
    fn(ctx);
    ctx.restore();
  };
}

export function bar(ctx, x, y, w, h, pct, opts = {}) {
  const { fill = COL.crimson, back = 'rgba(20,8,3,0.8)', edge = 'rgba(0,0,0,0.5)' } = opts;
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = back;
  ctx.fill();
  const ww = Math.max(0, Math.min(1, pct)) * (w - 2);
  if (ww > 1) {
    roundRect(ctx, x + 1, y + 1, ww, h - 2, (h - 2) / 2);
    const grad = ctx.createLinearGradient(x, y, x, y + h);
    grad.addColorStop(0, opts.fillTop ?? fill);
    grad.addColorStop(1, opts.fillBottom ?? fill);
    ctx.fillStyle = grad;
    ctx.fill();
  }
  ctx.strokeStyle = edge;
  ctx.lineWidth = 1;
  roundRect(ctx, x + 0.5, y + 0.5, w - 1, h - 1, h / 2);
  ctx.stroke();
}

export function chip(ctx, x, y, label, color, opts = {}) {
  const size = opts.size ?? 11;
  ctx.save();
  ctx.font = `bold ${size}px ${FONT.small}`;
  const w = ctx.measureText(label).width + 14;
  ctx.restore();
  roundRect(ctx, x, y, w, size + 9, (size + 9) / 2);
  ctx.fillStyle = 'rgba(18,9,4,0.85)';
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.stroke();
  text(ctx, label, x + 7, y + (size + 9) / 2 + 0.5, {
    size, weight: 'bold', color, font: FONT.small, baseline: 'middle',
  });
  return w;
}

export function dot(ctx, x, y, r, color) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

export function darken(ctx, w, h, alpha = 0.35) {
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, `rgba(10,4,1,${alpha + 0.2})`);
  grad.addColorStop(0.4, `rgba(10,4,1,${alpha * 0.3})`);
  grad.addColorStop(1, `rgba(10,4,1,${alpha + 0.25})`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
}
