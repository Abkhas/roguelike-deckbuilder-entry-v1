// Floating combat text: damage, blocks, heals, status ticks and the callout when something dies.
// The combat engine only pushes events; this module decides where each one floats and how it fades.

import { FONT, COL } from '../config.js';
import { text } from './theme.js';

const COLORS = {
  damage: '#ff8a72',
  block: '#9fd8e2',
  heal: '#8fe0a0',
  comb: '#ffd06b',
  status: '#d9b6f2',
  nectar: '#ffe08a',
  power: '#ffcf7d',
  kill: '#ffb0a0',
  note: '#e8c79a',
};

export function updateFeedback(combat, dt) {
  for (const f of combat.feedback) f.age += dt;
  combat.feedback = combat.feedback.filter((f) => f.age < 1.5).slice(-14);
}

function anchorFor(target, layout) {
  if (target === 'player') return { x: layout.player.x, y: layout.player.y - 120 };
  if (target === 'kill') return { x: 700, y: 150 };
  const m = /^e(\d+)$/.exec(target);
  if (m) {
    const pos = layout.foes.find((f) => f.index === Number(m[1]));
    if (pos) return { x: pos.x, y: pos.y - 55 * pos.scale };
  }
  return { x: 700, y: 150 };
}

export function drawFeedback(ctx, combat, layout, t) {
  const seen = {};
  for (const f of combat.feedback) {
    const base = anchorFor(f.target, layout);
    const key = f.target;
    seen[key] = (seen[key] ?? 0) + 1;
    const stack = seen[key] - 1;
    const life = f.age / 1.5;
    const alpha = life < 0.1 ? life / 0.1 : Math.max(0, 1 - (life - 0.55) / 0.45);
    const rise = f.age * 34 + stack * 17;
    const size = f.type === 'kill' ? 15 : 16 - Math.min(4, life * 4);
    text(ctx, f.text, base.x + Math.sin(f.age * 9 + stack) * 2, base.y - rise, {
      size,
      weight: 'bold',
      align: 'center',
      color: COLORS[f.type] ?? COL.cream,
      alpha: Math.max(0, alpha),
      shadow: 1.5,
      font: FONT.display,
    });
  }
}

/** A one-line callout across the stage, e.g. "Grubmother Salka falls". */
export function drawCallout(ctx, message, alpha) {
  if (!message || alpha <= 0) return;
  text(ctx, message, 512, 96, {
    size: 17, weight: 'bold', align: 'center', color: '#ffe2ac', alpha, shadow: 2, font: FONT.display,
  });
}
