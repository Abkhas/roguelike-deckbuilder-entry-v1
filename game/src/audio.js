// Every sound is synthesised on the spot with a tiny oscillator, so the game ships no audio files
// and makes no network requests. Audio starts after the first click, and M mutes it.

let ctx = null;
let master = null;
let muted = false;

export function initAudio() {
  if (ctx || typeof window === 'undefined') return;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  try {
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.18;
    master.connect(ctx.destination);
  } catch {
    ctx = null;
  }
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.18;
  return muted;
}

export const isMuted = () => muted;

function tone({ freq = 440, to = null, dur = 0.12, type = 'sine', gain = 1, delay = 0, sweep = 0 }) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (to) osc.frequency.exponentialRampToValueAtTime(Math.max(30, to), t0 + dur);
  if (sweep) osc.frequency.linearRampToValueAtTime(freq + sweep, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g);
  g.connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export function sfx(name) {
  if (!ctx || muted) return;
  switch (name) {
    case 'click':
      tone({ freq: 620, to: 520, dur: 0.07, type: 'triangle', gain: 0.5 });
      break;
    case 'card':
      tone({ freq: 300, to: 520, dur: 0.1, type: 'triangle', gain: 0.4 });
      tone({ freq: 900, dur: 0.05, type: 'sine', gain: 0.16, delay: 0.02 });
      break;
    case 'hit':
      tone({ freq: 190, to: 80, dur: 0.16, type: 'sawtooth', gain: 0.5 });
      break;
    case 'block':
      tone({ freq: 520, to: 380, dur: 0.12, type: 'square', gain: 0.25 });
      break;
    case 'heal':
      tone({ freq: 520, to: 780, dur: 0.18, type: 'sine', gain: 0.35 });
      tone({ freq: 780, dur: 0.1, type: 'sine', gain: 0.2, delay: 0.1 });
      break;
    case 'deny':
      tone({ freq: 200, to: 150, dur: 0.12, type: 'square', gain: 0.3 });
      break;
    case 'gold':
      tone({ freq: 880, dur: 0.07, type: 'triangle', gain: 0.3 });
      tone({ freq: 1180, dur: 0.09, type: 'triangle', gain: 0.25, delay: 0.06 });
      break;
    case 'turn':
      tone({ freq: 260, to: 320, dur: 0.2, type: 'sine', gain: 0.3 });
      break;
    case 'win':
      [0, 0.12, 0.24, 0.38].forEach((d, i) => tone({ freq: [392, 494, 587, 784][i], dur: 0.3, type: 'triangle', gain: 0.35, delay: d }));
      break;
    case 'lose':
      [0, 0.14, 0.3].forEach((d, i) => tone({ freq: [330, 262, 196][i], dur: 0.4, type: 'sine', gain: 0.35, delay: d }));
      break;
    case 'map':
      tone({ freq: 440, to: 660, dur: 0.16, type: 'sine', gain: 0.22 });
      break;
    default:
      break;
  }
}
