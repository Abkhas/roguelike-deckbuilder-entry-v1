// All the art is drawn here, in vectors: the player bee, every foe, the relic glyphs, the card
// icons and the map room marks. No image files, no network, and each silhouette is built from the
// same warm inks with a lit rim so the hive reads as one world.

import { COL } from '../config.js';
import { glow } from './theme.js';

const INK = '#241206';
const BODY = '#43220f';
const LIGHT = '#6b3a18';
const RIM = '#ffc074';

function ellipse(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function rim(ctx, path, color = RIM, w = 2) {
  ctx.strokeStyle = color;
  ctx.lineWidth = w;
  ctx.stroke();
}

function eyes(ctx, x, y, spread, r, color = '#ffe9a8') {
  for (const dir of [-1, 1]) {
    ellipse(ctx, x + dir * spread, y, r, r * 1.25, color);
    ellipse(ctx, x + dir * spread + dir * 0.6, y, r * 0.42, r * 0.7, '#27120a');
  }
}

function leg(ctx, x1, y1, x2, y2, x3, y3, color = INK, w = 3) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(x2, y2, x3, y3);
  ctx.strokeStyle = color;
  ctx.lineWidth = w;
  ctx.lineCap = 'round';
  ctx.stroke();
}

function wings(ctx, x, y, s, color = 'rgba(255,232,190,0.30)', edge = 'rgba(255,240,210,0.6)') {
  ctx.save();
  ctx.translate(x, y);
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(dir * 28 * s, -46 * s, dir * 76 * s, -44 * s, dir * 58 * s, -6 * s);
    ctx.bezierCurveTo(dir * 46 * s, 12 * s, dir * 16 * s, 12 * s, 0, 0);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = edge;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(dir * 6 * s, -4 * s);
    ctx.quadraticCurveTo(dir * 40 * s, -26 * s, dir * 54 * s, -8 * s);
    ctx.strokeStyle = 'rgba(255,235,195,0.28)';
    ctx.stroke();
  }
  ctx.restore();
}

// ---------------------------------------------------------------- creatures
// Each creature is drawn with its feet at (0,0), facing right, roughly 150 units tall.

const CREATURES = {
  grub(ctx, t) {
    const b = Math.sin(t * 2) * 1.5;
    for (let i = 0; i < 4; i += 1) {
      ellipse(ctx, -34 + i * 22, -18 - i * 10 + b * (i % 2 ? 1 : -1), 22 - i * 2, 20 - i * 1.5, i % 2 ? LIGHT : BODY);
    }
    ellipse(ctx, 46, -62 + b, 21, 19, LIGHT);
    eyes(ctx, 52, -66 + b, 9, 4.4);
    // mandibles
    ctx.beginPath();
    ctx.moveTo(62, -56 + b);
    ctx.quadraticCurveTo(74, -52 + b, 68, -44 + b);
    ctx.moveTo(62, -60 + b);
    ctx.quadraticCurveTo(76, -62 + b, 70, -68 + b);
    ctx.strokeStyle = '#d9b98a';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    for (let i = 0; i < 3; i += 1) leg(ctx, -10 + i * 16, -14, -16 + i * 16, 0, -8 + i * 16, 0, '#1a0c05', 2.4);
  },
  mite(ctx, t) {
    const b = Math.sin(t * 3) * 1.2;
    for (let i = 0; i < 4; i += 1) {
      leg(ctx, 0, -20, -14 + i * 9, -8 + i * 2, -26 + i * 16, 0, '#1a0c05', 2);
    }
    ellipse(ctx, 0, -26 + b, 20, 17, BODY);
    ellipse(ctx, -6, -32 + b, 11, 9, LIGHT);
    eyes(ctx, 8, -30 + b, 6, 3.2);
    ctx.beginPath();
    ctx.moveTo(-4, -42 + b);
    ctx.quadraticCurveTo(-12, -54 + b, -2, -50 + b);
    ctx.strokeStyle = RIM;
    ctx.lineWidth = 2;
    ctx.stroke();
  },
  wasp(ctx, t) {
    const b = Math.sin(t * 2.4) * 1.6;
    wings(ctx, -6, -70 + b, 0.9);
    ellipse(ctx, -2, -38 + b, 15, 30, BODY, 0.1);
    for (let i = 0; i < 3; i += 1) {
      ellipse(ctx, -2 + i * 1, -22 - i * 13 + b, 14 - i, 5, COL.amber);
    }
    // stinger
    ctx.beginPath();
    ctx.moveTo(-8, -64 + b);
    ctx.lineTo(-30, -84 + b);
    ctx.lineTo(-12, -74 + b);
    ctx.fillStyle = '#d9b98a';
    ctx.fill();
    ellipse(ctx, 10, -74 + b, 15, 13, LIGHT);
    eyes(ctx, 14, -78 + b, 7, 3.6);
    for (let i = 0; i < 3; i += 1) leg(ctx, 0, -26 + i * 9, 16 * (i - 1), -12 + i * 8, 22 * (i - 1) + 6, 0, '#1a0c05', 2.4);
  },
  beetle(ctx, t) {
    const b = Math.sin(t * 1.8) * 1.2;
    for (let i = 0; i < 3; i += 1) leg(ctx, 0, -24 + i * 6, 22 * (i - 1), -16, 30 * (i - 1) + 4, 0, '#1a0c05', 3);
    ctx.beginPath();
    ctx.ellipse(0, -34 + b, 36, 32, 0, Math.PI, 0);
    ctx.fillStyle = BODY;
    ctx.fill();
    ctx.strokeStyle = RIM;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -66 + b);
    ctx.quadraticCurveTo(2, -34 + b, 0, -4 + b);
    ctx.strokeStyle = 'rgba(0,0,0,0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ellipse(ctx, 0, -38 + b, 22, 12, 'rgba(255,176,88,0.14)');
    ellipse(ctx, 28, -30 + b, 14, 13, LIGHT);
    eyes(ctx, 31, -33 + b, 6, 3);
    // horn
    ctx.beginPath();
    ctx.moveTo(36, -40 + b);
    ctx.quadraticCurveTo(52, -52 + b, 44, -30 + b);
    ctx.strokeStyle = '#e2c294';
    ctx.lineWidth = 3.4;
    ctx.stroke();
  },
  spider(ctx, t) {
    const b = Math.sin(t * 2) * 1.4;
    for (let i = 0; i < 4; i += 1) {
      const dir = i % 2 ? 1 : -1;
      const spread = 18 + i * 8;
      leg(ctx, dir * 10, -30 + b, dir * spread - 6, -52 + i * 3, dir * (spread + 8), 0, '#1a0c05', 2.6);
    }
    ellipse(ctx, 0, -30 + b, 26, 22, BODY);
    ellipse(ctx, 16, -34 + b, 15, 14, LIGHT);
    eyes(ctx, 22, -36 + b, 5, 2.6, '#ffdca0');
    ellipse(ctx, -14, -36 + b, 4, 4, COL.amber);
  },
  larva(ctx, t) {
    const b = Math.sin(t * 1.6) * 2;
    for (let i = 0; i < 5; i += 1) {
      const s = 34 - i * 3;
      ellipse(ctx, -46 + i * 20, -20 - Math.sin(i) * 8 + b * (i % 2 ? 1 : -1), s, s * 0.9, i % 2 ? LIGHT : BODY);
    }
    ellipse(ctx, 44, -58 + b, 28, 26, '#5a3016');
    eyes(ctx, 50, -64 + b, 12, 5, '#ffdf9a');
    ctx.beginPath();
    ctx.arc(50, -50 + b, 12, 0.2, Math.PI - 0.2);
    ctx.strokeStyle = '#1a0c05';
    ctx.lineWidth = 3;
    ctx.stroke();
    for (let i = 0; i < 4; i += 1) {
      ellipse(ctx, 30 + i * 6, -40 + i * 8 + b, 5, 3, '#e8cf9c');
    }
  },
  salka(ctx, t) {
    const b = Math.sin(t * 1.3) * 2.4;
    for (let i = 0; i < 4; i += 1) {
      const x = -70 + i * 30;
      leg(ctx, x, -20, x - 26, -6, x - 34, 0, '#150a04', 5);
    }
    for (let i = 0; i < 5; i += 1) {
      const s = 46 - i * 4;
      ellipse(ctx, -62 + i * 26, -34 - Math.sin(i * 0.8) * 12 + b * (i % 2 ? 1 : -1), s, s * 0.92, i % 2 ? '#5e3216' : BODY);
      if (i > 1) ellipse(ctx, -62 + i * 26, -46 - Math.sin(i * 0.8) * 12 + b * (i % 2 ? 1 : -1), s * 0.6, s * 0.3, 'rgba(255,185,95,0.13)');
    }
    ellipse(ctx, 62, -98 + b, 34, 30, '#6b3a18');
    eyes(ctx, 70, -104 + b, 14, 6.5, '#ffeaa6');
    // crown of larval horns
    for (let i = -2; i <= 2; i += 1) {
      ctx.beginPath();
      ctx.moveTo(62 + i * 10, -124 + b);
      ctx.lineTo(62 + i * 16, -146 + b + Math.abs(i) * 5);
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#e6c791';
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(66, -84 + b, 18, 0.15, Math.PI - 0.15);
    ctx.strokeStyle = '#1a0c05';
    ctx.lineWidth = 4;
    ctx.stroke();
  },
  glasswing(ctx, t) {
    const b = Math.sin(t * 2.2) * 1.4;
    ctx.save();
    for (const dir of [-1, 1]) {
      for (let i = 0; i < 3; i += 1) {
        ctx.beginPath();
        ctx.moveTo(0, -66 + b);
        ctx.lineTo(dir * (54 + i * 8), -104 - i * 14 + b);
        ctx.lineTo(dir * (70 + i * 6), -58 + i * 6 + b);
        ctx.closePath();
        ctx.fillStyle = `rgba(190,235,230,${0.10 + i * 0.04})`;
        ctx.fill();
        ctx.strokeStyle = 'rgba(220,255,248,0.45)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }
    ctx.restore();
    ellipse(ctx, 0, -44 + b, 12, 30, '#2b1a10');
    ellipse(ctx, 10, -78 + b, 13, 12, '#402a18');
    eyes(ctx, 13, -80 + b, 6, 3, '#d8fff4');
    ctx.beginPath();
    ctx.moveTo(2, -50 + b);
    ctx.quadraticCurveTo(-14, -20, -4, -4);
    ctx.strokeStyle = '#d8fff4';
    ctx.lineWidth = 1.4;
    ctx.stroke();
  },
  sentinel(ctx, t) {
    const b = Math.sin(t * 1.4) * 1.2;
    ctx.beginPath();
    ctx.moveTo(-36, 0);
    ctx.lineTo(-30, -70 + b);
    ctx.lineTo(-14, -96 + b);
    ctx.lineTo(16, -96 + b);
    ctx.lineTo(34, -64 + b);
    ctx.lineTo(30, 0);
    ctx.closePath();
    ctx.fillStyle = '#5a3718';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,190,110,0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.moveTo(-26, -20 - i * 22 + b);
      ctx.lineTo(24, -26 - i * 22 + b);
      ctx.strokeStyle = 'rgba(255,180,90,0.2)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
    ellipse(ctx, 2, -70 + b, 13, 9, '#2a1508');
    eyes(ctx, 2, -70 + b, 5, 2.6, '#ffcf7d');
    ctx.beginPath();
    ctx.arc(0, -46 + b, 6, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,205,120,0.75)';
    ctx.fill();
    glow(ctx, 0, -46 + b, 22, 'rgba(255,190,90,0.5)', 0.5);
  },
  moth(ctx, t) {
    const b = Math.sin(t * 2.6) * 1.6;
    wings(ctx, 0, -58 + b, 1.05, 'rgba(230,210,170,0.22)', 'rgba(255,230,190,0.45)');
    for (const dir of [-1, 1]) {
      ellipse(ctx, dir * 34, -84 + b, 9, 9, 'rgba(80,46,20,0.55)');
      ellipse(ctx, dir * 34, -84 + b, 4, 4, 'rgba(255,220,150,0.5)');
    }
    ellipse(ctx, 0, -40 + b, 14, 26, '#4a2a15');
    ellipse(ctx, 0, -70 + b, 11, 10, '#5c381c');
    // feathery antennae
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(dir * 4, -78 + b);
      ctx.quadraticCurveTo(dir * 20, -96 + b, dir * 28, -92 + b);
      ctx.strokeStyle = '#e8cfa0';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    eyes(ctx, 4, -71 + b, 5, 2.6);
  },
  mantis(ctx, t) {
    const b = Math.sin(t * 2) * 1.4;
    leg(ctx, 4, -34, 22, -44, 40, -8, '#1a0c05', 3);
    for (let i = 0; i < 2; i += 1) leg(ctx, -4, -20 + i * 8, -22, -6, -30, 0, '#1a0c05', 3);
    ellipse(ctx, -2, -40 + b, 11, 34, '#3f7a4a', 0.22);
    ellipse(ctx, 2, -50 + b, 9, 22, '#2f5c3a', 0.22);
    ellipse(ctx, 8, -76 + b, 13, 11, '#4c8a58');
    eyes(ctx, 12, -78 + b, 6, 3.2, '#fff3b0');
    // blade arms
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(8, -62 + b);
      ctx.quadraticCurveTo(34 * dir, -78 + b, 30 * dir, -44 + b);
      ctx.lineWidth = 3.4;
      ctx.strokeStyle = '#a9d9a0';
      ctx.stroke();
    }
  },
  guard(ctx, t) {
    const b = Math.sin(t * 1.7) * 1.2;
    ctx.beginPath();
    ctx.ellipse(0, -40 + b, 34, 40, 0, Math.PI, 0);
    ctx.fillStyle = '#3d3a1e';
    ctx.fill();
    ctx.strokeStyle = 'rgba(220,215,150,0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.arc(0, -40 + b, 12 + i * 10, Math.PI + 0.3, -0.3);
      ctx.strokeStyle = 'rgba(255,220,150,0.18)';
      ctx.stroke();
    }
    // shield
    ctx.beginPath();
    ctx.moveTo(-2, -74 + b);
    ctx.lineTo(-46, -66 + b);
    ctx.lineTo(-46, -18 + b);
    ctx.lineTo(-2, -4 + b);
    ctx.closePath();
    ctx.fillStyle = '#5a3a1a';
    ctx.fill();
    ctx.strokeStyle = '#ffc074';
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ellipse(ctx, 12, -72 + b, 13, 12, '#4c2a12');
    eyes(ctx, 16, -74 + b, 5, 2.8, '#ffe08a');
    for (let i = 0; i < 3; i += 1) leg(ctx, 0, -18, 18 * (i - 1), -8, 22 * (i - 1), 0, '#120801', 3);
  },
  weaver(ctx, t) {
    const b = Math.sin(t * 1.9) * 1.6;
    for (let i = 0; i < 4; i += 1) {
      const dir = i % 2 ? 1 : -1;
      const spread = 24 + i * 10;
      leg(ctx, dir * 8, -34 + b, dir * (spread + 16), -70 + i * 6, dir * spread, 0, '#1a0c05', 2.2);
    }
    ellipse(ctx, -10, -56 + b, 30, 26, '#4a3050');
    ellipse(ctx, 14, -44 + b, 18, 16, '#5e3d66');
    for (let i = 0; i < 4; i += 1) ellipse(ctx, 8 + i * 5, -52 + b, 3, 3, '#ffdf9a');
    ctx.beginPath();
    ctx.moveTo(-30, -74 + b);
    ctx.quadraticCurveTo(-6, -96 + b, 22, -78 + b);
    ctx.strokeStyle = 'rgba(255,240,210,0.25)';
    ctx.lineWidth = 1;
    ctx.stroke();
  },
  hornet(ctx, t) {
    const b = Math.sin(t * 2.3) * 1.8;
    wings(ctx, -10, -86 + b, 1.15);
    ellipse(ctx, -4, -46 + b, 19, 40, BODY, 0.08);
    for (let i = 0; i < 4; i += 1) ellipse(ctx, -4, -24 - i * 15 + b, 18 - i, 5.5, COL.amber);
    ctx.beginPath();
    ctx.moveTo(-12, -80 + b);
    ctx.lineTo(-38, -100 + b);
    ctx.lineTo(-16, -88 + b);
    ctx.fillStyle = '#e6c795';
    ctx.fill();
    ellipse(ctx, 14, -92 + b, 18, 15, '#6b3a18');
    eyes(ctx, 19, -96 + b, 8, 4, '#ffd479');
    // captain's crown
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(14 + i * 8, -106 + b);
      ctx.lineTo(14 + i * 12, -124 + b);
      ctx.strokeStyle = '#ffcf7d';
      ctx.lineWidth = 2.6;
      ctx.stroke();
    }
  },
  prince(ctx, t) {
    const b = Math.sin(t * 1.8) * 1.8;
    ctx.save();
    for (const dir of [-1, 1]) {
      for (let i = 0; i < 4; i += 1) {
        ctx.beginPath();
        ctx.moveTo(0, -100 + b);
        ctx.lineTo(dir * (60 + i * 12), -168 - i * 4 + b);
        ctx.lineTo(dir * (84 + i * 6), -96 + i * 12 + b);
        ctx.lineTo(dir * 18, -60 + b);
        ctx.closePath();
        ctx.fillStyle = `rgba(200,240,240,${0.08 + i * 0.035})`;
        ctx.fill();
        ctx.strokeStyle = 'rgba(230,255,250,0.4)';
        ctx.lineWidth = 1.1;
        ctx.stroke();
      }
    }
    ctx.restore();
    // body and cloak
    ctx.beginPath();
    ctx.moveTo(-26, 0);
    ctx.quadraticCurveTo(-20, -100 + b, 0, -132 + b);
    ctx.quadraticCurveTo(20, -100 + b, 26, 0);
    ctx.closePath();
    ctx.fillStyle = '#2a2018';
    ctx.fill();
    ctx.strokeStyle = 'rgba(210,255,248,0.35)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ellipse(ctx, 0, -140 + b, 18, 20, '#3b3128');
    eyes(ctx, 4, -144 + b, 7, 3.6, '#d6fff6');
    for (let i = -2; i <= 2; i += 1) {
      ctx.beginPath();
      ctx.moveTo(i * 8, -158 + b);
      ctx.lineTo(i * 14, -186 + b + Math.abs(i) * 6);
      ctx.strokeStyle = '#e8fffa';
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }
    // long glass blade
    ctx.beginPath();
    ctx.moveTo(24, -110 + b);
    ctx.lineTo(78, -34);
    ctx.lineTo(30, -94 + b);
    ctx.closePath();
    ctx.fillStyle = 'rgba(220,255,250,0.35)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(240,255,252,0.7)';
    ctx.stroke();
  },
  soldier(ctx, t) {
    const b = Math.sin(t * 2.4) * 1.2;
    for (let i = 0; i < 3; i += 1) leg(ctx, 0, -26 + i * 10, 18 * (i - 1), -12, 24 * (i - 1) + 4, 0, '#1a0c05', 2.6);
    ellipse(ctx, -2, -38 + b, 30, 22, '#4a2410');
    ellipse(ctx, 18, -52 + b, 18, 16, '#5e3216');
    eyes(ctx, 24, -55 + b, 8, 3.6, '#ffcf7d');
    // spear
    ctx.beginPath();
    ctx.moveTo(30, -44 + b);
    ctx.lineTo(86, -96 + b);
    ctx.strokeStyle = '#c9a878';
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(86, -96 + b);
    ctx.lineTo(98, -104 + b);
    ctx.lineTo(88, -88 + b);
    ctx.fillStyle = '#ffe5b0';
    ctx.fill();
    // crest
    ctx.beginPath();
    ctx.moveTo(18, -66 + b);
    ctx.quadraticCurveTo(22, -82 + b, 36, -76 + b);
    ctx.strokeStyle = COL.crimson;
    ctx.lineWidth = 3;
    ctx.stroke();
  },
  nurse(ctx, t) {
    const b = Math.sin(t * 1.6) * 1.2;
    ellipse(ctx, 0, -38 + b, 32, 30, '#3f4a24');
    ellipse(ctx, 2, -48 + b, 22, 18, '#556030');
    eyes(ctx, 4, -52 + b, 7, 3.4, '#f4ffc0');
    // jar of jelly
    ctx.beginPath();
    ctx.moveTo(-44, -46 + b);
    ctx.lineTo(-30, -46 + b);
    ctx.lineTo(-30, -6);
    ctx.lineTo(-44, -6);
    ctx.closePath();
    ctx.fillStyle = '#c98a1e';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,230,170,0.6)';
    ctx.stroke();
    for (let i = 0; i < 2; i += 1) leg(ctx, 0, -16, 18, -4, 26, 0, '#120801', 2.6);
    ctx.beginPath();
    ctx.moveTo(2, -66 + b);
    ctx.lineTo(2, -82 + b);
    ctx.moveTo(-6, -74 + b);
    ctx.lineTo(10, -74 + b);
    ctx.strokeStyle = '#a9e0b0';
    ctx.lineWidth = 3;
    ctx.stroke();
  },
  zealot(ctx, t) {
    const b = Math.sin(t * 2.5) * 2;
    wings(ctx, -4, -66 + b, 0.8);
    ellipse(ctx, 0, -36 + b, 14, 26, '#4a2410');
    for (let i = 0; i < 3; i += 1) ellipse(ctx, 0, -18 - i * 12 + b, 13, 4.5, '#c9801f');
    ellipse(ctx, 8, -66 + b, 12, 11, '#5e3216');
    eyes(ctx, 12, -68 + b, 6, 3, '#ffe6a0');
    // raised staff
    ctx.beginPath();
    ctx.moveTo(24, -20);
    ctx.lineTo(34, -96 + b);
    ctx.strokeStyle = '#c9a878';
    ctx.lineWidth = 3;
    ctx.stroke();
    ellipse(ctx, 34, -100 + b, 6, 6, 'rgba(255,220,140,0.85)');
    glow(ctx, 34, -100 + b, 18, 'rgba(255,200,100,0.5)', 0.6);
  },
  warden(ctx, t) {
    const b = Math.sin(t * 1.2) * 1;
    ctx.beginPath();
    ctx.moveTo(-40, 0);
    ctx.lineTo(-34, -86 + b);
    ctx.lineTo(-12, -112 + b);
    ctx.lineTo(14, -108 + b);
    ctx.lineTo(36, -80 + b);
    ctx.lineTo(38, 0);
    ctx.closePath();
    const g = ctx.createLinearGradient(0, -112, 0, 0);
    g.addColorStop(0, 'rgba(255,196,90,0.55)');
    g.addColorStop(1, 'rgba(150,90,20,0.35)');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = '#ffd48a';
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ellipse(ctx, 2, -84 + b, 10, 8, '#3a2008');
    eyes(ctx, 2, -84 + b, 4, 2.2, '#fff0c0');
    // claw
    ctx.beginPath();
    ctx.moveTo(36, -60 + b);
    ctx.quadraticCurveTo(64, -54 + b, 56, -30 + b);
    ctx.strokeStyle = '#ffd48a';
    ctx.lineWidth = 4;
    ctx.stroke();
  },
  hand(ctx, t) {
    const b = Math.sin(t * 1.7) * 1.6;
    ctx.beginPath();
    ctx.moveTo(-24, 0);
    ctx.quadraticCurveTo(-14, -60 + b, 4, -78 + b);
    ctx.quadraticCurveTo(20, -60 + b, 24, 0);
    ctx.closePath();
    ctx.fillStyle = '#33201c';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,150,120,0.5)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(-18 + i * 12, -76 + b);
      ctx.quadraticCurveTo(-28 + i * 16, -108 + b, -14 + i * 12, -122 + b);
      ctx.strokeStyle = '#d8b08a';
      ctx.lineWidth = 4.2;
      ctx.lineCap = 'round';
      ctx.stroke();
    }
    eyes(ctx, 0, -60 + b, 8, 3.4, '#ffb8a0');
  },
  revenant(ctx, t) {
    const b = Math.sin(t * 1.5) * 2.4;
    ctx.beginPath();
    ctx.moveTo(-26, 0);
    ctx.quadraticCurveTo(-30, -60 + b, -10, -100 + b);
    ctx.quadraticCurveTo(8, -118 + b, 18, -96 + b);
    ctx.quadraticCurveTo(32, -56 + b, 24, 0);
    ctx.closePath();
    ctx.fillStyle = 'rgba(240,210,150,0.7)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,240,200,0.65)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.moveTo(-14 + i * 14, -14);
      ctx.quadraticCurveTo(-18 + i * 14, 4, -12 + i * 14, 10);
      ctx.strokeStyle = 'rgba(255,225,160,0.8)';
      ctx.lineWidth = 4;
      ctx.stroke();
    }
    eyes(ctx, 6, -84 + b, 7, 3.6, '#ff9b5a');
    // held wick
    ctx.beginPath();
    ctx.moveTo(20, -80 + b);
    ctx.lineTo(52, -32 + b);
    ctx.strokeStyle = 'rgba(255,230,180,0.55)';
    ctx.lineWidth = 2;
    ctx.stroke();
  },
  vesper(ctx, t) {
    const b = Math.sin(t * 1.4) * 2.6;
    ctx.save();
    const wingGrad = ctx.createLinearGradient(0, -230, 0, -40);
    wingGrad.addColorStop(0, 'rgba(255,210,130,0.34)');
    wingGrad.addColorStop(1, 'rgba(255,170,60,0.06)');
    for (const dir of [-1, 1]) {
      for (let i = 0; i < 3; i += 1) {
        ctx.beginPath();
        ctx.moveTo(0, -150 + b);
        ctx.bezierCurveTo(dir * (70 + i * 16), -240 - i * 8 + b, dir * (130 + i * 6), -160 + b, dir * (46 + i * 14), -70 + b);
        ctx.closePath();
        ctx.fillStyle = wingGrad;
        ctx.fill();
        ctx.strokeStyle = `rgba(255,220,150,${0.5 - i * 0.1})`;
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }
    }
    ctx.restore();
    // royal abdomen, banded
    ctx.beginPath();
    ctx.moveTo(-40, 0);
    ctx.quadraticCurveTo(-52, -110 + b, -4, -150 + b);
    ctx.quadraticCurveTo(44, -110 + b, 38, 0);
    ctx.closePath();
    ctx.fillStyle = '#3a1c0c';
    ctx.fill();
    for (let i = 0; i < 4; i += 1) {
      ellipse(ctx, -2, -20 - i * 30 + b * 0.4, 40 - i * 7, 10 - i * 1.4, i % 2 ? 'rgba(255,180,70,0.85)' : 'rgba(50,26,10,0.0)');
    }
    // collar and head
    ctx.beginPath();
    ctx.moveTo(-30, -142 + b);
    ctx.quadraticCurveTo(-6, -196 + b, 30, -150 + b);
    ctx.closePath();
    ctx.fillStyle = '#4a2410';
    ctx.fill();
    ellipse(ctx, 4, -176 + b, 26, 22, '#5a3018');
    eyes(ctx, 8, -180 + b, 11, 5, '#ffe7a0');
    // crown
    ctx.beginPath();
    ctx.moveTo(-16, -192 + b);
    ctx.lineTo(-22, -224 + b);
    ctx.lineTo(-6, -208 + b);
    ctx.lineTo(4, -232 + b);
    ctx.lineTo(14, -208 + b);
    ctx.lineTo(28, -224 + b);
    ctx.lineTo(22, -192 + b);
    ctx.closePath();
    ctx.fillStyle = '#ffcf7d';
    ctx.fill();
    ctx.strokeStyle = '#ffe6b4';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    // sceptre
    ctx.beginPath();
    ctx.moveTo(40, -20);
    ctx.lineTo(60, -170 + b);
    ctx.strokeStyle = '#e6c08a';
    ctx.lineWidth = 4;
    ctx.stroke();
    ellipse(ctx, 60, -178 + b, 10, 12, 'rgba(255,220,130,0.9)');
    glow(ctx, 60, -178 + b, 40, 'rgba(255,190,80,0.55)', 0.65);
    glow(ctx, 4, -176 + b, 70, 'rgba(255,170,50,0.28)', 0.7);
  },
};

export function drawCreature(ctx, key, x, y, scale = 1, t = 0) {
  const fn = CREATURES[key] ?? CREATURES['comb-grub'];
  ctx.save();
  ctx.translate(x, y);
  ctx.save();
  ctx.scale(1, 0.24);
  ctx.beginPath();
  ctx.arc(0, 6, 56, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fill();
  ctx.restore();
  ctx.scale(scale, scale);
  fn(ctx, t);
  ctx.restore();
}

/** The player: a worker bee with a chipped wing and a wax-caked apron. */
export function drawPlayer(ctx, x, y, scale, t, opts = {}) {
  const b = Math.sin(t * 2.4) * 2;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, 0.24);
  ctx.beginPath();
  ctx.arc(0, 6, 48, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  wings(ctx, -10, -74 + b, 0.85, opts.wingColor ?? 'rgba(240,230,200,0.2)');
  // body
  ellipse(ctx, 0, -44 + b, 20, 30, '#4a2410');
  for (let i = 0; i < 3; i += 1) ellipse(ctx, 0, -28 - i * 14 + b, 19 - i, 5.2, '#e3a72c');
  // apron
  ctx.beginPath();
  ctx.moveTo(-16, -50 + b);
  ctx.lineTo(16, -50 + b);
  ctx.lineTo(12, -8 + b);
  ctx.lineTo(-12, -8 + b);
  ctx.closePath();
  ctx.fillStyle = 'rgba(246,231,198,0.85)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(160,110,50,0.5)';
  ctx.lineWidth = 1;
  ctx.stroke();
  // head
  ellipse(ctx, 6, -78 + b, 15, 13, '#5c3016');
  eyes(ctx, 9, -80 + b, 7, 3.4, '#ffe9ae');
  // antennae
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(6 + dir * 4, -90 + b);
    ctx.quadraticCurveTo(6 + dir * 16, -110 + b, 10 + dir * 20, -104 + b);
    ctx.strokeStyle = '#e8cfa0';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }
  // stinger blade
  ctx.beginPath();
  ctx.moveTo(18, -56 + b);
  ctx.lineTo(48, -70 + b);
  ctx.lineTo(20, -48 + b);
  ctx.fillStyle = '#f0d09a';
  ctx.fill();
  // legs
  for (let i = 0; i < 2; i += 1) leg(ctx, 0, -24 + i * 10, 14, -10 + i * 8, 20, 0, '#1a0c05', 2.6);
  ctx.restore();
}

// ---------------------------------------------------------------- glyphs

const GLYPHS = {
  sting(ctx, s) {
    ctx.beginPath();
    ctx.moveTo(-s * 0.4, s * 0.5);
    ctx.quadraticCurveTo(s * 0.5, s * 0.1, s * 0.28, -s * 0.55);
    ctx.quadraticCurveTo(s * 0.1, s * 0.05, -s * 0.15, s * 0.2);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-s * 0.5, s * 0.55);
    ctx.lineTo(-s * 0.1, s * 0.3);
    ctx.stroke();
  },
  swarm(ctx, s) {
    for (const [dx, dy, r] of [[-0.35, 0.25, 0.2], [0.3, 0.3, 0.18], [0, -0.2, 0.24]]) {
      ellipse(ctx, dx * s, dy * s, r * s, r * s * 1.3, ctx.fillStyle);
      ctx.beginPath();
      ctx.moveTo(dx * s - r * s, dy * s - r * s * 0.4);
      ctx.lineTo(dx * s + r * s, dy * s - r * s * 0.4);
      ctx.stroke();
    }
  },
  wax(ctx, s) {
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.55);
    ctx.bezierCurveTo(s * 0.4, -s * 0.05, s * 0.38, s * 0.5, 0, s * 0.55);
    ctx.bezierCurveTo(-s * 0.38, s * 0.5, -s * 0.4, -s * 0.05, 0, -s * 0.55);
    ctx.fill();
  },
  comb(ctx, s) {
    ctx.save();
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      for (let k = 0; k < 6; k += 1) {
        const a = Math.PI / 6 + (Math.PI / 3) * k;
        const px = Math.cos(a) * s * 0.28 + (i === 0 ? 0 : i === 1 ? s * 0.34 : s * 0.17);
        const py = Math.sin(a) * s * 0.28 + (i === 0 ? -s * 0.18 : s * 0.16);
        if (!k) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  },
  pollen(ctx, s) {
    for (const [dx, dy, r] of [[-0.3, 0.2, 0.11], [0.25, 0.3, 0.09], [0, 0, 0.14], [0.34, -0.2, 0.08], [-0.28, -0.28, 0.07], [0.05, -0.35, 0.06]]) {
      ellipse(ctx, dx * s, dy * s, r * s * 1.6, r * s * 1.6, ctx.fillStyle);
    }
  },
  shield(ctx, s) {
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.55);
    ctx.lineTo(s * 0.44, -s * 0.34);
    ctx.quadraticCurveTo(s * 0.44, s * 0.34, 0, s * 0.56);
    ctx.quadraticCurveTo(-s * 0.44, s * 0.34, -s * 0.44, -s * 0.34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  },
  draw(ctx, s) {
    for (const off of [-0.18, 0.12]) {
      ctx.beginPath();
      ctx.rect(-s * 0.3 + off * s, -s * 0.42 + off * s * 0.4, s * 0.44, s * 0.66);
      ctx.stroke();
    }
  },
  nectar(ctx, s) {
    ctx.beginPath();
    ctx.moveTo(-s * 0.4, -s * 0.2);
    ctx.lineTo(s * 0.4, -s * 0.2);
    ctx.lineTo(s * 0.2, s * 0.5);
    ctx.lineTo(-s * 0.2, s * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, -s * 0.2, s * 0.4, Math.PI, 0);
    ctx.stroke();
  },
  barbs(ctx, s) {
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(i * s * 0.28, s * 0.4);
      ctx.lineTo(i * s * 0.42, -s * 0.45);
      ctx.lineTo(i * s * 0.14, s * 0.1);
      ctx.closePath();
      ctx.fill();
    }
  },
  crack(ctx, s) {
    ctx.beginPath();
    ctx.moveTo(-s * 0.4, -s * 0.5);
    ctx.lineTo(-s * 0.05, -s * 0.1);
    ctx.lineTo(s * 0.22, -s * 0.24);
    ctx.lineTo(0, s * 0.12);
    ctx.lineTo(s * 0.34, s * 0.5);
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-s * 0.05, -s * 0.1);
    ctx.lineTo(-s * 0.24, s * 0.26);
    ctx.stroke();
  },
  crown(ctx, s) {
    ctx.beginPath();
    ctx.moveTo(-s * 0.5, s * 0.34);
    ctx.lineTo(-s * 0.42, -s * 0.3);
    ctx.lineTo(-s * 0.16, -s * 0.02);
    ctx.lineTo(0, -s * 0.5);
    ctx.lineTo(s * 0.16, -s * 0.02);
    ctx.lineTo(s * 0.42, -s * 0.3);
    ctx.lineTo(s * 0.5, s * 0.34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  },
  hammer(ctx, s) {
    ctx.beginPath();
    ctx.rect(-s * 0.34, -s * 0.5, s * 0.68, s * 0.34);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.16);
    ctx.lineTo(0, s * 0.52);
    ctx.lineWidth = 4;
    ctx.stroke();
  },
  jar(ctx, s) {
    ctx.beginPath();
    ctx.moveTo(-s * 0.32, -s * 0.34);
    ctx.lineTo(s * 0.32, -s * 0.34);
    ctx.quadraticCurveTo(s * 0.38, s * 0.2, s * 0.2, s * 0.5);
    ctx.lineTo(-s * 0.2, s * 0.5);
    ctx.quadraticCurveTo(-s * 0.38, s * 0.2, -s * 0.32, -s * 0.34);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.rect(-s * 0.36, -s * 0.48, s * 0.72, s * 0.16);
    ctx.fill();
  },
  gaze(ctx, s) {
    ctx.beginPath();
    ctx.moveTo(-s * 0.5, 0);
    ctx.quadraticCurveTo(0, -s * 0.46, s * 0.5, 0);
    ctx.quadraticCurveTo(0, s * 0.46, -s * 0.5, 0);
    ctx.closePath();
    ctx.stroke();
    ellipse(ctx, 0, 0, s * 0.16, s * 0.16, ctx.fillStyle);
  },
  nurse(ctx, s) {
    ctx.beginPath();
    ctx.rect(-s * 0.12, -s * 0.44, s * 0.24, s * 0.88);
    ctx.rect(-s * 0.44, -s * 0.12, s * 0.88, s * 0.24);
    ctx.fill();
  },
  waxed(ctx, s) {
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.5);
    ctx.bezierCurveTo(s * 0.46, -s * 0.02, s * 0.4, s * 0.52, 0, s * 0.52);
    ctx.bezierCurveTo(-s * 0.4, s * 0.52, -s * 0.46, -s * 0.02, 0, -s * 0.5);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-s * 0.24, s * 0.1);
    ctx.quadraticCurveTo(0, s * 0.26, s * 0.24, s * 0.1);
    ctx.stroke();
  },
  fervor(ctx, s) {
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.52);
    ctx.bezierCurveTo(s * 0.4, -s * 0.1, s * 0.28, s * 0.5, 0, s * 0.52);
    ctx.bezierCurveTo(-s * 0.28, s * 0.5, -s * 0.4, -s * 0.1, 0, -s * 0.52);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.06);
    ctx.quadraticCurveTo(s * 0.16, s * 0.16, 0, s * 0.34);
    ctx.quadraticCurveTo(-s * 0.16, s * 0.16, 0, -s * 0.06);
    ctx.fillStyle = 'rgba(255,245,200,0.8)';
    ctx.fill();
  },
  cup(ctx, s) {
    GLYPHS.nectar(ctx, s);
  },
  strap(ctx, s) {
    ctx.beginPath();
    ctx.moveTo(-s * 0.4, -s * 0.3);
    ctx.quadraticCurveTo(0, s * 0.1, s * 0.4, -s * 0.3);
    ctx.moveTo(-s * 0.4, s * 0.3);
    ctx.quadraticCurveTo(0, -s * 0.1, s * 0.4, s * 0.3);
    ctx.lineWidth = 3;
    ctx.stroke();
  },
  chisel(ctx, s) {
    ctx.beginPath();
    ctx.moveTo(-s * 0.3, s * 0.5);
    ctx.lineTo(s * 0.1, -s * 0.1);
    ctx.lineTo(s * 0.36, -s * 0.5);
    ctx.lineTo(s * 0.5, -s * 0.34);
    ctx.lineTo(s * 0.2, s * 0.0);
    ctx.lineTo(-s * 0.14, s * 0.5);
    ctx.closePath();
    ctx.fill();
  },
  spoon(ctx, s) {
    ellipse(ctx, 0, s * 0.26, s * 0.24, s * 0.3, ctx.fillStyle);
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.02);
    ctx.lineTo(s * 0.14, -s * 0.5);
    ctx.lineWidth = 3;
    ctx.stroke();
  },
  kit(ctx, s) {
    ctx.beginPath();
    ctx.rect(-s * 0.42, -s * 0.28, s * 0.84, s * 0.62);
    ctx.fill();
    ctx.beginPath();
    ctx.rect(-s * 0.16, -s * 0.44, s * 0.32, s * 0.18);
    ctx.stroke();
  },
  bead(ctx, s) {
    ellipse(ctx, 0, 0, s * 0.38, s * 0.46, ctx.fillStyle);
    ellipse(ctx, -s * 0.1, -s * 0.14, s * 0.1, s * 0.12, 'rgba(255,240,190,0.55)');
  },
  key(ctx, s) {
    ellipse(ctx, -s * 0.16, -s * 0.2, s * 0.2, s * 0.2, 'rgba(0,0,0,0)');
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(-s * 0.16, -s * 0.2, s * 0.2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-s * 0.02, -s * 0.06);
    ctx.lineTo(s * 0.4, s * 0.4);
    ctx.moveTo(s * 0.24, s * 0.24);
    ctx.lineTo(s * 0.4, s * 0.08);
    ctx.stroke();
  },
  candle(ctx, s) {
    ctx.beginPath();
    ctx.rect(-s * 0.16, -s * 0.1, s * 0.32, s * 0.6);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.14);
    ctx.quadraticCurveTo(s * 0.2, -s * 0.4, 0, -s * 0.56);
    ctx.quadraticCurveTo(-s * 0.2, -s * 0.4, 0, -s * 0.14);
    ctx.fillStyle = 'rgba(255,240,190,0.9)';
    ctx.fill();
  },
  plate(ctx, s) {
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.5);
    ctx.lineTo(s * 0.44, -s * 0.2);
    ctx.lineTo(s * 0.36, s * 0.4);
    ctx.lineTo(0, s * 0.52);
    ctx.lineTo(-s * 0.36, s * 0.4);
    ctx.lineTo(-s * 0.44, -s * 0.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  },
  stone(ctx, s) {
    ctx.beginPath();
    ctx.moveTo(-s * 0.4, s * 0.32);
    ctx.lineTo(-s * 0.34, -s * 0.24);
    ctx.lineTo(0, -s * 0.44);
    ctx.lineTo(s * 0.4, -s * 0.12);
    ctx.lineTo(s * 0.3, s * 0.4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  },
  seal(ctx, s) {
    ellipse(ctx, 0, s * 0.06, s * 0.42, s * 0.42, ctx.fillStyle);
    ctx.beginPath();
    ctx.arc(0, s * 0.06, s * 0.22, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(20,10,4,0.55)';
    ctx.lineWidth = 2;
    ctx.stroke();
  },
  bell(ctx, s) {
    ctx.beginPath();
    ctx.moveTo(-s * 0.4, s * 0.3);
    ctx.quadraticCurveTo(-s * 0.3, -s * 0.3, 0, -s * 0.46);
    ctx.quadraticCurveTo(s * 0.3, -s * 0.3, s * 0.4, s * 0.3);
    ctx.closePath();
    ctx.fill();
    ellipse(ctx, 0, s * 0.44, s * 0.1, s * 0.1, ctx.fillStyle);
  },
  tablet(ctx, s) {
    ctx.beginPath();
    ctx.rect(-s * 0.34, -s * 0.44, s * 0.68, s * 0.88);
    ctx.fill();
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.moveTo(-s * 0.22, -s * 0.2 + i * s * 0.22);
      ctx.lineTo(s * 0.2, -s * 0.2 + i * s * 0.22);
      ctx.strokeStyle = 'rgba(30,14,4,0.5)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  },
  thorn(ctx, s) {
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(i * s * 0.2, s * 0.45);
      ctx.quadraticCurveTo(i * s * 0.5, s * 0.1, i * s * 0.34, -s * 0.5);
      ctx.quadraticCurveTo(i * s * 0.24, s * 0.1, i * s * 0.06, s * 0.45);
      ctx.closePath();
      ctx.fill();
    }
  },
  wing(ctx, s) {
    ctx.beginPath();
    ctx.moveTo(-s * 0.4, s * 0.2);
    ctx.bezierCurveTo(-s * 0.44, -s * 0.44, s * 0.3, -s * 0.5, s * 0.42, -s * 0.1);
    ctx.bezierCurveTo(s * 0.3, s * 0.3, -s * 0.1, s * 0.4, -s * 0.4, s * 0.2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-s * 0.3, s * 0.16);
    ctx.quadraticCurveTo(0, -s * 0.1, s * 0.34, -s * 0.24);
    ctx.stroke();
  },
  step(ctx, s) {
    ctx.beginPath();
    ctx.moveTo(-s * 0.4, s * 0.4);
    ctx.lineTo(s * 0.4, s * 0.4);
    ctx.moveTo(-s * 0.4, 0);
    ctx.lineTo(s * 0.1, 0);
    ctx.lineWidth = 3;
    ctx.stroke();
  },
};

/** Draw a card or relic glyph. Falls back to a hex so a typo in data never leaves a blank card. */
export function drawGlyph(ctx, key, cx, cy, size, color) {
  const fn = GLYPHS[key] ?? GLYPHS.comb;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  fn(ctx, size);
  ctx.restore();
}
