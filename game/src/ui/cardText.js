// Card rules text, generated from the ops so the words can never disagree with the engine.
// `ruleSegments` also colours keywords, and `drawRule` wraps a run of segments into the card's text box.

import { FONT, COL } from '../config.js';
import { POWERS, resolveCard } from '../content/cards.js';

const number = (n) => `${n}`;

function attackPhrase(op) {
  const times = op.times ?? 1;
  let base;
  if (op.perComb) base = `Deal ${op.perComb} damage per Comb`;
  else if (op.perFervor) base = `Deal ${op.perFervor} damage per Fervor`;
  else if (op.perBarbs) base = `Deal ${op.perBarbs} damage per Barbs`;
  else if (op.perHand) base = `Deal ${op.perHand} damage per card in hand`;
  else base = `Deal ${number(op.hit ?? 0)} damage`;
  if (op.bonus) base += ` (${number((op.hit ?? 0) + op.bonus.add)} if Comb ${'\u2265'} ${op.bonus.gte})`;
  if (times === 2) base += ' twice';
  else if (times > 1) base += ` ${times} times`;
  if (op.all) base += ' to ALL foes';
  if (op.consumeComb) base += '. Lose all Comb';
  if (op.consumeHalf) base += '. Lose half your Comb';
  return base;
}

export function opPhrases(op) {
  const out = [];
  const hasAttack = 'hit' in op || op.perComb || op.perFervor || op.perBarbs || op.perHand;
  if (hasAttack) out.push(attackPhrase(op));
  if (op.drain) out.push(`Heal ${op.drain}`);
  if (op.wax) out.push(`Gain ${op.wax} Wax`);
  if (op.waxFromComb) {
    const t = op.waxFromComb === 1 ? 'equal to your Comb' : op.waxFromComb === 0.5 ? 'equal to half your Comb' : `equal to ${op.waxFromComb} x your Comb`;
    out.push(`Gain Wax ${t}`);
  }
  if (op.combFromWax) out.push('Gain Comb equal to your Wax');
  if (op.comb) out.push(`Gain ${op.comb} Comb`);
  if (op.draw) out.push(`Draw ${op.draw}${op.draw === 1 ? ' card' : ' cards'}`);
  if (op.nectar) out.push(`Gain ${op.nectar} Nectar`);
  if (op.heal) out.push(`Heal ${op.heal} HP`);
  if (op.selfDamage) out.push(`Lose ${op.selfDamage} HP`);
  if (op.multiply === 'pollen') out.push('Double the target\u2019s Pollen');
  if (op.foeStatus) {
    const name = { pollen: 'Pollen', waxed: 'Waxed', cracked: 'Cracked', fervor: 'Fervor', barbs: 'Barbs', nurse: 'Nurse' }[op.foeStatus] ?? op.foeStatus;
    out.push(`Apply ${op.n} ${name}${op.all ? ' to ALL foes' : ''}`);
  }
  if (op.selfStatus) {
    const name = { pollen: 'Pollen', waxed: 'Waxed', cracked: 'Cracked', fervor: 'Fervor', barbs: 'Barbs', nurse: 'Nurse', haste: 'Haste' }[op.selfStatus] ?? op.selfStatus;
    out.push(`Gain ${op.n} ${name}`);
  }
  if (op.power) out.push(POWERS[op.power] ?? `Gain ${op.power}`);
  if (op.weave) out.push(`Weave ${op.weave} strand${op.weave > 1 ? 's' : ''}`);
  return out;
}

// ink colours that stay readable on the pale card stock
const KEYWORDS = {
  Wax: '#7c5a1c', Comb: '#a06c0e', Pollen: '#68750f', Fervor: '#b8500f',
  Nectar: '#9a6a06', Barbs: '#9a4d18', Cracked: '#a3321f', Waxed: '#436a78',
  Nurse: '#2c6e42', Haste: '#35628f', HP: '#99251f', damage: '#8f3418',
  Deal: '#5b2a0c', Gain: '#5b2a0c', Heal: '#2c6e42', Draw: '#8a5c06', Lose: '#99251f',
  Apply: '#68750f', Double: '#68750f', ALL: '#8a4406', cards: '#8a5c06', card: '#8a5c06',
};

/** The rule text of a card as flat coloured segments, punctuation attached. */
export function ruleSegments(card) {
  const def = resolveCard(card);
  const phrases = def.ops.flatMap(opPhrases);
  const text = phrases.map((p) => (/[.!?]$/.test(p) ? p : `${p}.`)).join(' ');
  const tokens = text.split(' ');
  const segments = [];
  tokens.forEach((raw, i) => {
    const word = raw.replace(/[.,]/g, '');
    const color = KEYWORDS[word] ?? (/^\d+$/.test(word) ? '#4a2408' : null);
    const space = i < tokens.length - 1 ? ' ' : '';
    segments.push({ text: raw + space, color });
  });
  return segments;
}

/** Wrapped, keyword-coloured rules text. Returns the height used. */
export function drawRule(ctx, card, x, y, maxW, opts = {}) {
  const size = opts.size ?? 11.5;
  const lineH = opts.lineH ?? 14;
  const align = opts.align ?? 'left';
  const segments = ruleSegments(card);
  ctx.save();
  ctx.font = `${size}px ${FONT.body}`;

  // build lines by measuring
  const lines = [[]];
  let width = 0;
  for (const seg of segments) {
    const w = ctx.measureText(seg.text).width;
    if (width + w > maxW && lines[lines.length - 1].length) {
      lines.push([]);
      width = 0;
    }
    lines[lines.length - 1].push({ ...seg, w });
    width += w;
  }
  ctx.restore();

  lines.forEach((line, li) => {
    const lineW = line.reduce((s, seg) => s + seg.w, 0);
    let cx = align === 'center' ? x + (maxW - lineW) / 2 : x;
    for (const seg of line) {
      ctx.font = `${size}px ${FONT.body}`;
      ctx.fillStyle = seg.color ?? COL.inkSoft;
      ctx.fillText(seg.text, cx, y + li * lineH);
      cx += seg.w;
    }
  });
  return lines.length * lineH;
}

/** How much room a card's rules need, so the UI can shrink text on very wordy cards. */
export function ruleLength(card) {
  return ruleSegments(card).reduce((s, seg) => s + seg.text.length, 0);
}
