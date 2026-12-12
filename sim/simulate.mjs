// Headless balance simulator for HONEYWRIGHT: plays complete runs (map, fights, rewards, market,
// rest, events) with one fixed heuristic policy, so the same yardstick can compare the content pool
// before and after a change. Not part of the entry: `node sim/simulate.mjs [runs] [seed]`.
import { newRun, enterRoom, completeRoom, rollCardChoices, deckCard, addRelic, heal, restHealAmount, eventContext, stokeHearth, nodeAt, upgradeCard } from '../game/src/engine/run.js';
import { createCombat, playCard, endPlayerTurn, canPlay, harvest, ripen, forkQuote } from '../game/src/engine/combat.js';
import { resolveCard } from '../game/src/content/cards.js';
import { RELICS } from '../game/src/content/relics.js';

const RUNS = Number(process.argv[2] ?? 200);
const SEED = process.argv[3] ?? 'sim';
// sharp: always plays the best card and ripens when it pays. casual: a hurried player who
// takes whatever is in hand, banks the comb early and never optimizes a reward.
const MODE = process.argv[4] ?? 'sharp';
const CASUAL = MODE === 'casual' || MODE === 'sloppy';
const SLOPPY = MODE === 'sloppy';

function hashPick(n, salt) {
  let h = 2166136261;
  for (const ch of String(salt)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  return Math.abs(h) % n;
}

// ---------------------------------------------------------------- combat policy

function cardValue(combat, card) {
  const def = resolveCard(card);
  const living = combat.enemies.filter((e) => e.alive).length;
  let v = 0;
  for (const op of def.ops) {
    if ('hit' in op || op.perComb || op.perFervor || op.perBarbs || op.perHand) {
      let dmg = op.hit ?? 0;
      if (op.perComb) dmg += op.perComb * combat.comb;
      if (op.perFervor) dmg += op.perFervor * combat.player.status.fervor;
      if (op.perBarbs) dmg += op.perBarbs * combat.player.status.barbs;
      if (op.perHand) dmg += op.perHand * combat.hand.length;
      if (op.bonus && combat.comb >= op.bonus.gte) dmg += op.bonus.add;
      v += dmg * (op.times ?? 1) * (op.all ? living : 1) * 0.9;
    }
    if (op.wax) v += op.wax * 0.7;
    if (op.waxFromComb) v += Math.floor(combat.comb * op.waxFromComb) * 0.7;
    if (op.comb) v += op.comb * 0.8;
    if (op.combFromWax) v += Math.min(combat.wax, combat.maxComb - combat.comb) * 0.8;
    if (op.draw) v += op.draw * 4;
    if (op.nectar) v += op.nectar * 6;
    if (op.heal) v += op.heal * (combat.player.hp < combat.player.maxHp * 0.5 ? 1.2 : 0.4);
    if (op.foeStatus === 'pollen') v += (op.n ?? 0) * 1.2 * (op.all ? 2 : 1);
    if (op.foeStatus === 'cracked') v += (op.n ?? 0) * 2 * (op.all ? 2 : 1);
    if (op.foeStatus === 'waxed') v += (op.n ?? 0) * 1.5 * (op.all ? 2 : 1);
    if (op.selfStatus === 'fervor') v += op.n * 3;
    if (op.selfStatus === 'barbs') v += op.n * 2;
    if (op.selfStatus === 'haste') v += op.n * 4;
    if (op.selfStatus === 'waxed') v += op.n * 1;
    if (op.power) v += 12;
    if (op.multiply) v += 6;
    if (op.weave) v += 2;
    if (op.selfDamage) v -= op.selfDamage * 0.8;
  }
  return v - def.cost * 0.4;
}

function bestTarget(combat) {
  const alive = combat.enemies.map((e, i) => ({ e, i })).filter(({ e }) => e.alive);
  alive.sort((a, b) => a.e.hp - b.e.hp);
  return alive[0]?.i ?? 0;
}

function fight(combat) {
  let guard = 0;
  let lowest = 1;
  const trackLow = () => { lowest = Math.min(lowest, combat.player.hp / combat.player.maxHp); };
  while (combat.phase === 'player' && guard++ < 120) {
    trackLow();
    if (!combat.forked) {
      const quote = forkQuote(combat);
      const threshold = SLOPPY ? Infinity : CASUAL ? 45 : 24;
      if (combat.hearth <= 7 || quote.net < threshold) harvest(combat);
      else ripen(combat);
    }
    for (;;) {
      if (combat.phase !== 'player') break;
      const playable = combat.hand.filter((c) => canPlay(combat, c));
      if (!playable.length) break;
      playable.sort((a, b) => cardValue(combat, b) - cardValue(combat, a));
      const pick = CASUAL && hashPick(2, `${combat.turn}-${playable[0].uid}`) === 0 ? playable[1] ?? playable[0] : playable[0];
      playCard(combat, pick.uid, bestTarget(combat));
      trackLow();
    }
    if (combat.phase !== 'player') break;
    endPlayerTurn(combat);
    trackLow();
  }
  combat.lowestHpFrac = lowest;
  return combat;
}

// ---------------------------------------------------------------- run policy

function pickNode(run) {
  const hpFrac = run.hp / run.maxHp;
  const score = (n) => {
    let s = (n.id.length % 7) * 0.01;
    if (n.type === 'rest') s += hpFrac < 0.55 ? 10 : 3;
    if (n.type === 'market') s += run.gold > 110 ? 4 : 2;
    if (n.type === 'elite') s += hpFrac > 0.7 ? 5 : -8;
    if (n.type === 'drift') s += 2;
    if (n.type === 'boss') s += 100;
    if (n.type === 'skirmish') s += hpFrac > 0.4 ? 3 : 1;
    return s;
  };
  return run.available.map((id) => nodeAt(run, id)).sort((a, b) => score(b) - score(a))[0];
}

function grantRelic(run, kind, boss) {
  const pool = boss ? ['rare', 'boss'] : kind === 'elite' ? ['uncommon', 'rare'] : ['common', 'common', 'uncommon'];
  const owned = new Set(run.relics);
  for (let attempt = 0; attempt < 12; attempt += 1) {
    const rarity = run.rng.pick(pool);
    const options = run.rng.shuffle(RELICS.filter((r) => r.rarity === rarity && !owned.has(r.id)));
    if (options.length) return addRelic(run, options[0].id) ? options[0].id : null;
  }
  return null;
}

const cardTier = (c) => (c.rarity === 'rare' ? 3 : c.rarity === 'uncommon' ? 2 : 1) + (c.type === 'power' ? 0.5 : 0) + (c.type === 'attack' ? 0.2 : 0);

function openReward(run, combat, room) {
  run.hp = Math.max(1, combat.player.hp);
  run.hearth = combat.hearth;
  run.score += combat.honey;
  run.gold += room.gold ?? 0;
  run.kills += combat.enemies.length;
  grantRelic(run, room.kind, room.boss);
  const cards = rollCardChoices(run, room.kind === 'elite' || room.boss, 3);
  const best = CASUAL ? cards[hashPick(cards.length, `${room.id}-${run.floor}`)] : [...cards].sort((a, b) => cardTier(b) - cardTier(a))[0];
  if (best) deckCard(run, best.id);
}

function visitMarket(run) {
  const shop = run.shop;
  if (!shop) return;
  for (const entry of shop.relics) {
    if (!entry.sold && run.gold >= entry.price) {
      run.gold -= entry.price;
      entry.sold = true;
      addRelic(run, entry.relic.id);
    }
  }
  for (const entry of shop.cards) {
    if (!entry.sold && run.gold >= entry.price + 40) {
      run.gold -= entry.price;
      entry.sold = true;
      deckCard(run, entry.card.id);
    }
  }
}

function visitRest(run) {
  if (!SLOPPY && (CASUAL || run.hp < run.maxHp * 0.7)) {
    heal(run, restHealAmount(run));
    stokeHearth(run, 4);
  } else {
    stokeHearth(run, 2);
    const options = run.deck.filter((c) => !c.upgraded);
    if (options.length) upgradeCard(run, run.rng.pick(options).uid);
  }
}

function visitEvent(run, event) {
  const choice = event.choices[0];
  if (choice) choice.apply(eventContext(run));
  if (run.hp <= 0) run.outcome = 'defeat';
}

function playRun(seed) {
  const run = newRun(seed);
  let fights = 0;
  let lowestHp = 1;
  for (let step = 0; step < 200 && !run.outcome; step += 1) {
    const node = pickNode(run);
    if (!node) break;
    const room = enterRoom(run, node.id);
    if (!room) break;
    if (room.kind === 'market') visitMarket(run);
    else if (room.kind === 'rest') visitRest(run);
    else if (room.kind === 'drift') visitEvent(run, room.event);
    else {
      fights += 1;
      const combat = fight(createCombat(run, room.foes, room.kind, run.rng));
      if (combat.phase !== 'won') { run.outcome = 'defeat'; run.hp = 0; break; }
      lowestHp = Math.min(lowestHp, combat.lowestHpFrac);
      if (process.env.SIM_DEBUG) console.error(`${room.id} ${room.kind} hp ${combat.player.hp}/${combat.player.maxHp} turns ${combat.turn} lowest ${(combat.lowestHpFrac * 100).toFixed(0)}%`);
      openReward(run, combat, room);
    }
    if (run.outcome === 'defeat') break;
    const result = completeRoom(run);
    if (result.won) run.outcome = 'victory';
  }
  if (!run.outcome) run.outcome = 'defeat';
  return { outcome: run.outcome, act: run.act, floor: run.floor, score: run.score, deck: run.deck.length, relics: run.relics.length, fights, lowestHp };
}

// ---------------------------------------------------------------- report

const results = [];
for (let i = 0; i < RUNS; i += 1) results.push(playRun(`${SEED}-${i}`));

const wins = results.filter((r) => r.outcome === 'victory').length;
const avg = (key) => (results.reduce((sum, r) => sum + r[key], 0) / results.length).toFixed(2);
const byAct = [1, 2, 3].map((act) => results.filter((r) => r.act === act).length);
console.log(JSON.stringify({
  runs: RUNS,
  winRate: +((wins / RUNS) * 100).toFixed(1),
  wins,
  avgAct: +avg('act'),
  avgFloor: +avg('floor'),
  avgScore: +avg('score'),
  avgDeck: +avg('deck'),
  avgRelics: +avg('relics'),
  avgFights: +avg('fights'),
  endedInAct: byAct,
  avgLowestHpPct: +((results.reduce((sum, r) => sum + r.lowestHp, 0) / results.length) * 100).toFixed(1),
  runsBelow20PctHp: results.filter((r) => r.lowestHp < 0.2).length,
  policy: MODE,
}, null, 2));
