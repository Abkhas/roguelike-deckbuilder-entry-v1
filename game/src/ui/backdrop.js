// The hive interior every screen sits in: a hex-comb wall, a shaft of warm light, and the waxed
// wooden table the cards are played on. Painted once into an offscreen layer, then dust motes drift
// over it so the stills never look like flat art.

import { W, H } from '../config.js';
import { hex, text, glow } from './theme.js';

let layer = null;

function rngFactory(seed) {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    return s / 0x7fffffff;
  };
}

function paint() {
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const c = cv.getContext('2d');
  const rand = rngFactory(9182);

  const base = c.createLinearGradient(0, 0, 0, H);
  base.addColorStop(0, '#33180a');
  base.addColorStop(0.45, '#2a1307');
  base.addColorStop(1, '#170a04');
  c.fillStyle = base;
  c.fillRect(0, 0, W, H);

  // the comb wall, row after row of dark cells
  const r = 44;
  const hx = Math.sqrt(3) * r * 0.5;
  for (let row = -1; row < 10; row += 1) {
    for (let col = -1; col < 15; col += 1) {
      const cx = col * hx * 2 + (row % 2 ? hx : 0) - 30;
      const cy = row * r * 1.5 + 30;
      if (cy > 470) continue;
      const near = 1 - Math.hypot(cx - 700, cy - 160) / 900;
      hex(c, cx, cy, r * 0.94, Math.PI / 6);
      const g = c.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
      const a = 0.1 + Math.max(0, near) * 0.3;
      g.addColorStop(0, `rgba(255,196,110,${a * 0.55})`);
      g.addColorStop(0.6, `rgba(90,44,14,${a * 0.7})`);
      g.addColorStop(1, 'rgba(20,9,3,0.55)');
      c.fillStyle = g;
      c.fill();
      c.strokeStyle = `rgba(255,190,105,${0.05 + Math.max(0, near) * 0.16})`;
      c.lineWidth = 1.6;
      c.stroke();
      if (rand() > 0.72) {
        hex(c, cx, cy, r * 0.5, Math.PI / 6);
        c.fillStyle = `rgba(255,170,60,${0.05 + rand() * 0.12})`;
        c.fill();
      }
    }
  }

  // depth: the wall falls into shadow toward the corners
  const vg = c.createRadialGradient(W * 0.62, 190, 60, W * 0.5, 300, 720);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(6,2,1,0.88)');
  c.fillStyle = vg;
  c.fillRect(0, 0, W, H);

  // the table
  const tableY = 356;
  const wood = c.createLinearGradient(0, tableY, 0, H);
  wood.addColorStop(0, '#6a3a18');
  wood.addColorStop(0.08, '#5a3014');
  wood.addColorStop(1, '#2a1308');
  c.fillStyle = wood;
  c.fillRect(0, tableY, W, H - tableY);

  // planks and grain
  const plankH = 68;
  for (let py = tableY + 6; py < H; py += plankH) {
    c.fillStyle = 'rgba(28,12,5,0.55)';
    c.fillRect(0, py, W, 3);
    c.fillStyle = 'rgba(255,186,110,0.06)';
    c.fillRect(0, py + 3, W, 1);
    for (let i = 0; i < 46; i += 1) {
      const gx = rand() * W;
      const gy = py + 8 + rand() * (plankH - 14);
      c.strokeStyle = `rgba(${rand() > 0.5 ? '255,196,130' : '30,12,4'},${0.03 + rand() * 0.05})`;
      c.lineWidth = rand() * 1.6 + 0.4;
      c.beginPath();
      c.moveTo(gx, gy);
      c.bezierCurveTo(gx + 40, gy + rand() * 6 - 3, gx + 90, gy + rand() * 6 - 3, gx + 140 + rand() * 80, gy + rand() * 4 - 2);
      c.stroke();
    }
  }
  c.fillStyle = 'rgba(255,205,140,0.16)';
  c.fillRect(0, tableY, W, 2);

  // light shaft from the broken comb above
  c.save();
  c.globalCompositeOperation = 'lighter';
  const shaft = c.createLinearGradient(660, 0, 520, 460);
  shaft.addColorStop(0, 'rgba(255,196,110,0.30)');
  shaft.addColorStop(0.5, 'rgba(255,168,70,0.10)');
  shaft.addColorStop(1, 'rgba(255,150,40,0)');
  c.fillStyle = shaft;
  c.beginPath();
  c.moveTo(560, 0);
  c.lineTo(830, 0);
  c.lineTo(700, 500);
  c.lineTo(360, 500);
  c.closePath();
  c.fill();
  glow(c, 690, 60, 220, 'rgba(255,196,110,0.55)', 0.5);
  c.restore();

  // table-side warm bounce so card shadows have something to sit on
  const bounce = c.createLinearGradient(0, tableY, 0, H);
  bounce.addColorStop(0, 'rgba(255,170,70,0.10)');
  bounce.addColorStop(0.4, 'rgba(255,140,40,0.02)');
  bounce.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = bounce;
  c.fillRect(0, tableY, W, H - tableY);

  return cv;
}

/** Draw the room. `dim` pushes everything back so UI panels read on top of it. */
export function drawBackdrop(ctx, t, dim = 0) {
  if (!layer) layer = paint();
  ctx.drawImage(layer, 0, 0);
  if (dim) {
    ctx.fillStyle = `rgba(8,3,1,${dim})`;
    ctx.fillRect(0, 0, W, H);
  }
  // drifting motes in the shaft
  for (let i = 0; i < 34; i += 1) {
    const seed = i * 137.5;
    const x = 300 + ((seed * 7.3 + t * (6 + (i % 5) * 3)) % 460);
    const y = 40 + ((seed * 3.1 + t * (14 + (i % 7) * 4)) % 420);
    const a = 0.12 + 0.28 * Math.abs(Math.sin(t * 0.8 + i));
    ctx.beginPath();
    ctx.arc(x, y, 0.7 + (i % 3) * 0.7, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255,214,150,${a})`;
    ctx.fill();
  }
}

/** The honeycomb watermark behind screens that need a quieter background than the fight. */
export function combWatermark(ctx, alpha = 0.1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = '#ffcd82';
  ctx.lineWidth = 1;
  for (let row = 0; row < 8; row += 1) {
    for (let col = 0; col < 11; col += 1) {
      hex(ctx, 60 + col * 92 + (row % 2 ? 46 : 0), 60 + row * 80, 40, Math.PI / 6);
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function drawTitleSlab(ctx) {
  text(ctx, 'THE HIVE REMEMBERS', W / 2, 44, { align: 'center' });
}
