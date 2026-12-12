// The run: HP, gold, deck, relics, the map walk, and every reward between rooms. This is the only
// module that mutates long-lived state, which keeps save/replay and the screenshot staging simple.

import { TUNING } from '../config.js';
import { CARDS, STARTER_DECK, cardDef } from '../content/cards.js';
import { RELICS, relicDef, relicMods } from '../content/relics.js';
import { ENCOUNTERS, ENEMIES } from '../content/enemies.js';
import { EVENTS, pickEvents } from '../content/events.js';
import { generateMap, nodeById, nextNodes, NODE_INFO } from './map.js';
import { createRandom } from '../random.js';

let uid = 1;
const mkUid = () => `c${uid++}`;

export function newRun(seed) {
  const rng = createRandom(seed);
  const run = {
    seed, rng,
    hp: TUNING.startHp, maxHp: TUNING.startHp,
    hearth: TUNING.hearthStart, maxHearth: TUNING.hearthMax,
    gold: 55,
    deck: STARTER_DECK.map((id) => ({ uid: mkUid(), id, upgraded: false })),
    relics: [],
    acts: generateMap(rng),
    act: 1, row: -1,
    currentNode: null,
    available: [],
    visited: [],
    floor: 0,
    score: 0,
    events: pickEvents(rng, 4),
    seenEvents: [],
    kills: 0, cardsPlayed: 0, damageDealt: 0,
    // Everything this run has met, once each: the catalogue behind the codex counter.
    codex: { cards: [], relics: [], foes: [], events: [] },
    outcome: null,
    shop: null,
    reward: null,
    restUsed: false,
  };
  run.available = run.acts[0].rows[0].map((n) => n.id);
  for (const card of run.deck) seeCard(run, card.id);
  return run;
}

// ---------- the codex ----------

const note = (list, id) => {
  if (id && !list.includes(id)) list.push(id);
};

export const seeCard = (run, id) => note(run.codex.cards, id);
export const seeRelic = (run, id) => note(run.codex.relics, id);
export const seeFoe = (run, id) => note(run.codex.foes, id);
export const seeEvent = (run, id) => note(run.codex.events, id);

/** Seen and total per catalogue, counted from the content modules themselves. */
export function codexTotals(run) {
  const cx = run.codex;
  const parts = [
    ['CARDS', cx.cards.length, CARDS.length],
    ['RELICS', cx.relics.length, RELICS.length],
    ['FOES', cx.foes.length, Object.keys(ENEMIES).length],
    ['EVENTS', cx.events.length, EVENTS.length],
  ];
  return {
    parts,
    seen: parts.reduce((s, p) => s + p[1], 0),
    total: parts.reduce((s, p) => s + p[2], 0),
  };
}

export const actMap = (run) => run.acts[run.act - 1];

export function nodeAt(run, id) {
  return nodeById(actMap(run), id);
}

/** Try to walk into a node; returns the room payload the screen should open. */
export function enterRoom(run, nodeId) {
  if (!run.available.includes(nodeId)) return null;
  const node = nodeAt(run, nodeId);
  if (!node) return null;
  run.currentNode = node.id;
  run.row = node.row;
  run.floor += 1;
  run.restUsed = false;

  if (node.type === 'skirmish' || node.type === 'elite' || node.type === 'boss') {
    const encounter = rollEncounter(run, node.type);
    for (const foe of encounter.foes) seeFoe(run, foe);
    return { kind: node.type, ...encounter };
  }
  if (node.type === 'market') {
    run.shop = rollShop(run);
    return { kind: 'market' };
  }
  if (node.type === 'drift') {
    const pool = run.events.filter((e) => !run.seenEvents.includes(e.id));
    const event = (pool.length ? pool : EVENTS)[Math.floor(run.rng.next() * (pool.length || EVENTS.length))];
    run.seenEvents.push(event.id);
    seeEvent(run, event.id);
    run.activeEvent = event.id;
    return { kind: 'drift', event };
  }
  return { kind: 'rest' };
}

export function rollEncounter(run, kind) {
  const table = ENCOUNTERS[run.act];
  if (kind === 'boss') return { foes: [table.boss], gold: 85, boss: true };
  if (kind === 'elite') {
    return { foes: [run.rng.pick(table.elite)], gold: run.rng.range(34, 46) };
  }
  const pool = table.basic;
  const count = run.act === 1 ? (run.rng.chance(0.45) ? 2 : 1) : run.rng.range(1, 3);
  const foes = [];
  for (let i = 0; i < count; i += 1) foes.push(run.rng.pick(pool));
  return { foes, gold: run.rng.range(12, 19) + run.act * 3 };
}

/** Close the room, unlock the next row, and advance the frame when the crown falls. */
export function completeRoom(run) {
  const node = nodeAt(run, run.currentNode);
  if (!node) return { actCleared: false, won: false };
  if (!run.visited.includes(node.id)) run.visited.push(node.id);
  run.currentNode = null;

  if (node.type === 'boss') {
    if (run.act >= 3) {
      run.outcome = 'victory';
      return { actCleared: true, won: true };
    }
    run.act += 1;
    run.row = -1;
    run.available = actMap(run).rows[0].map((n) => n.id);
    run.events = pickEvents(run.rng, 3);
    run.seenEvents = [];
    return { actCleared: true, won: false };
  }

  const onward = nextNodes(actMap(run), node.id);
  run.available = onward.length ? onward.map((n) => n.id) : [];
  return { actCleared: false, won: false };
}

// ---------- rewards ----------

const rarityWeight = (rarity, act, elite) => {
  if (rarity === 'common') return 60 - act * 6;
  if (rarity === 'uncommon') return 30 + act * 3;
  return 10 + act * 2 + (elite ? 12 : 0);
};

export function rollCardChoices(run, elite = false, count = 3) {
  const pool = CARDS.filter((c) => c.type !== 'power' || run.rng.chance(0.5));
  const picks = [];
  const used = new Set();
  while (picks.length < count) {
    const rarity = run.rng.weighted(['common', 'uncommon', 'rare'].map((r) => ({ value: r, weight: rarityWeight(r, run.act, elite) })));
    const options = pool.filter((c) => c.rarity === rarity && !used.has(c.id));
    if (!options.length) continue;
    const card = run.rng.pick(options);
    used.add(card.id);
    seeCard(run, card.id);
    picks.push(card);
  }
  return picks;
}

export function rollShop(run) {
  const mods = relicMods(run);
  const discount = mods.shopDiscount ?? 1;
  const cards = rollCardChoices(run, false, 4).map((card) => ({
    card,
    price: Math.round((card.rarity === 'rare' ? 78 : card.rarity === 'uncommon' ? 52 : 36) * discount),
    sold: false,
  }));
  const owned = new Set(run.relics);
  const relics = run.rng.shuffle(RELICS.filter((r) => r.rarity !== 'boss' && !owned.has(r.id))).slice(0, 2).map((relic) => {
    seeRelic(run, relic.id);
    return {
      relic,
      price: Math.round((relic.rarity === 'rare' ? 148 : 100) * discount),
      sold: false,
    };
  });
  return { cards, relics, removePrice: Math.round(75 * discount) };
}

// ---------- mutations used by rewards, events and rest ----------

export const deckCard = (run, id, upgraded = false) => {
  const instance = { uid: mkUid(), id, upgraded };
  run.deck.push(instance);
  seeCard(run, id);
  return instance;
};

export function heal(run, n) {
  run.hp = Math.min(run.maxHp, run.hp + n);
}

export function damage(run, n) {
  run.hp = Math.max(0, run.hp - n);
  if (run.hp <= 0) run.outcome = 'defeat';
}

export function gold(run, n) {
  run.gold = Math.max(0, run.gold + n);
}

/** Stoke the hearth outside a fight: rest sites, warm events, the occasional relic. */
export function stokeHearth(run, n) {
  run.hearth = Math.min(run.maxHearth, Math.max(0, run.hearth + n));
}

export function addMaxHp(run, n) {
  run.maxHp = Math.max(10, run.maxHp + n);
  run.hp = Math.min(run.maxHp, Math.max(1, run.hp + Math.max(0, n)));
}

export function addRelic(run, id) {
  if (!id || run.relics.includes(id)) return false;
  run.relics.push(id);
  seeRelic(run, id);
  const bonus = relicDef(id).mods?.maxHp;
  if (bonus) addMaxHp(run, bonus);
  return true;
}

export function upgradeCard(run, cardUid) {
  const card = run.deck.find((c) => c.uid === cardUid);
  if (!card || card.upgraded) return false;
  card.upgraded = true;
  return true;
}

export function removeCard(run, cardUid) {
  const idx = run.deck.findIndex((c) => c.uid === cardUid);
  if (idx < 0 || run.deck.length <= 5) return false;
  run.deck.splice(idx, 1);
  return true;
}

export function randomUpgrade(run) {
  const options = run.deck.filter((c) => !c.upgraded);
  if (!options.length) return null;
  const card = run.rng.pick(options);
  card.upgraded = true;
  return card;
}

/** Context handed to event choices: every mutation an event is allowed to make. */
export function eventContext(run) {
  const owned = new Set(run.relics);
  return {
    heal: (n) => heal(run, n),
    damage: (n) => damage(run, n),
    gold: (n) => gold(run, n),
    maxHp: (n) => addMaxHp(run, n),
    pay: (n) => (run.gold >= n ? (run.gold -= n, true) : false),
    addRelic: (id) => addRelic(run, id),
    hearth: (n) => stokeHearth(run, n),
    randomRelic: (rarity) => {
      const pool = RELICS.filter((r) => r.rarity === rarity && !owned.has(r.id));
      if (!pool.length) return null;
      const id = run.rng.pick(pool).id;
      seeRelic(run, id);
      return id;
    },
    addRandomCard: (rarity) => {
      const pool = rarity ? CARDS.filter((c) => c.rarity === rarity) : CARDS;
      const pick = run.rng.pick(pool);
      deckCard(run, pick.id);
      return pick;
    },
    upgradeRandom: () => randomUpgrade(run),
    removeCard: () => {
      if (run.deck.length <= 5) return false;
      const worst = run.deck.filter((c) => !c.upgraded && cardDef(c.id).rarity === 'common');
      const card = (worst.length ? run.rng.pick(worst) : run.rng.pick(run.deck));
      return removeCard(run, card.uid);
    },
  };
}

export function restHealAmount(run) {
  return Math.floor(run.maxHp * TUNING.restHealFraction) + (relicMods(run).restHealBonus ?? 0);
}

export { NODE_INFO, relicDef, cardDef };
