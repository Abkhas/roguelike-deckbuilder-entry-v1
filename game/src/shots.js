// Staged states for the four dossier screenshots (`?shot=cover|map|boss|end`). Each one is a real save
// state the game can render: a run at the right point, with a deck, relics, gold and a fight in progress.
// They progress in order: the title, a mid-run map, the frame's boss, and the end of a run.

import { newRun, deckCard, addRelic, seeCard, seeRelic, seeFoe, seeEvent } from './engine/run.js';
import { nextNodes } from './engine/map.js';
import { createCombat } from './engine/combat.js';
import { addStatus } from './engine/status.js';

const MID_DECK = [
  'barb-jab', 'barb-jab', 'twin-sting', 'wax-sling', 'shield-stab', 'heavy-strike',
  'swarm-rush', 'pollen-scatter', 'pollen-dart', 'comb-cutter', 'wax-seal', 'honeycomb',
  'groom', 'side-step', 'crack-the-comb', 'sweet-hunger', 'last-sting', 'miracle-nectar',
];

const MID_RELICS = ['thimble-cup', 'wax-dipper', 'honey-jar', 'workers-strap'];

const END_RELICS = [...MID_RELICS, 'chitin-plate', 'queens-thorn'];

const END_DECK = [
  ...MID_DECK, 'heavy-strike', 'twin-sting', 'sweet-hunger', 'pollen-engine', 'queens-gaze', 'crack-the-comb', 'last-sting',
];

// What the run had already met at each point, on top of the deck and relics it carries. The four
// shots are one run, so the codex only grows: map < boss < cover = end.
const MID_CODEX = {
  cards: ['wax-seal', 'shield-stab', 'swarm-rush', 'nurse-drone', 'sting-volley', 'hive-ward', 'sip', 'pollen-cloud', 'amber-ledger', 'glaze'],
  relics: ['pollen-sachet', 'comb-chisel', 'bent-spoon'],
  foes: ['comb-grub', 'wax-mite', 'stinging-drone', 'nurse-beetle', 'bark-beetle', 'pollen-moth', 'mantis-cutter', 'glass-midge', 'salka'],
  events: ['drowned-larder', 'wax-scribe'],
};

const BOSS_CODEX = {
  cards: MID_CODEX.cards,
  relics: MID_CODEX.relics,
  foes: [...MID_CODEX.foes, 'hive-guard', 'silk-weaver', 'hornet-captain', 'queens-echo', 'wax-sculptor'],
  events: [...MID_CODEX.events, 'broken-honeyfall'],
};

const END_CODEX = {
  cards: [...MID_CODEX.cards,
    'molt', 'syrup-sling', 'snap-jaw', 'bristle', 'hardening', 'fervent-hymn', 'syrup-trap', 'pollen-bloom',
    'sweet-revenge', 'drone-rush', 'sticky-sap', 'royal-jelly', 'waxblade', 'frenzy', 'pollen-veil', 'hardshell',
    'comb-press', 'swarmlord', 'queen-verdict', 'comb-cascade', 'amber-crown', 'comb-garden', 'pollen-plague',
    'wax-colossus', 'thaw-hymn', 'summer-swell', 'autumn-tithe', 'winter-shroud'],
  relics: [...MID_CODEX.relics, 'nurses-kit', 'amber-bead', 'barbs-charm', 'old-hive-key', 'candle-stub', 'royal-jelly-jar'],
  foes: [...BOSS_CODEX.foes, 'prince', 'vesper', 'chitin-soldier', 'royal-nurse', 'amber-warden', 'crown-sentry',
    'wax-pilgrim', 'comb-heretic', 'queens-hand', 'wax-revenant', 'amber-drake', 'royal-executioner', 'vesper-herald'],
  events: [...BOSS_CODEX.events, 'larval-choir', 'glass-market', 'winter-census', 'empty-throne'],
};

function stageCodex(run, codex) {
  for (const id of codex.cards) seeCard(run, id);
  for (const id of codex.relics) seeRelic(run, id);
  for (const id of codex.foes) seeFoe(run, id);
  for (const id of codex.events) seeEvent(run, id);
}

function buildDeck(run, ids, upgrades = []) {
  run.deck = [];
  ids.forEach((id, i) => {
    const card = deckCard(run, id, upgrades.includes(i));
    card.uid = `s${i}`;
  });
}

function runWithDeck(seed, ids, relics, upgrades) {
  const run = newRun(seed);
  buildDeck(run, ids, upgrades);
  for (const relic of relics) addRelic(run, relic);
  return run;
}

function stageMap() {
  const run = runWithDeck('honey-map', MID_DECK, MID_RELICS, [1, 4, 9, 12]);
  run.act = 2;
  run.hp = 58;
  run.maxHp = 80;
  run.gold = 168;
  run.floor = 3;
  run.hearth = 9;
  run.score = 305;

  const actMap = run.acts[1];
  const walk = [0, 1, 2];
  let id = actMap.rows[0][0].id;
  run.visited = [id];
  for (const row of walk.slice(1)) {
    const next = nextNodes(actMap, id);
    id = next[Math.min(next.length - 1, 1)]?.id ?? id;
    run.visited.push(id);
  }
  run.row = 2;
  run.currentNode = null;
  const onward = nextNodes(actMap, id);
  run.available = onward.map((n) => n.id);
  // a little of the other branch, so the map looks walked
  const side = actMap.rows[1][0].id;
  if (!run.visited.includes(side)) run.visited.push(side);
  stageCodex(run, MID_CODEX);

  return { screen: 'map', run };
}

function stageFight(opts) {
  const {
    seed, act, floor, row, boss, hp, bossHp, turn, intent, upgrades, rows, gold = 214,
    deck = MID_DECK, relics = MID_RELICS, nectar = 2, hearth = 7, maxHp = 80, score = 388, hand,
    codex = MID_CODEX,
  } = opts;
  const run = runWithDeck(seed, deck, relics, upgrades);
  run.act = act;
  run.hp = hp;
  run.maxHp = maxHp;
  run.gold = gold;
  run.floor = floor;
  run.row = row;
  run.hearth = hearth;
  run.score = score;
  run.visited = run.acts[act - 1].rows.slice(0, rows).map((r) => r[0].id);
  run.currentNode = run.visited[run.visited.length - 1];

  const combat = createCombat(run, [boss], 'boss', run.rng);
  seeFoe(run, boss);
  stageCodex(run, codex);
  combat.turn = turn;
  combat.season = 2;
  combat.nectar = nectar;
  combat.comb = 22;
  combat.wax = 7;
  combat.honey = 19;
  combat.weave = 2;
  combat.hearth = hearth;
  combat.echoes = [
    { cardId: 'wax-sling', name: 'Wax Sling', icon: 'bead', season: 'autumn', mult: 0.4, ops: [{ hit: 6 }], targetIndex: 0 },
    { cardId: 'honeycomb', name: 'Honeycomb', icon: 'jar', season: 'autumn', mult: 0.45, ops: [{ comb: 7 }], targetIndex: 0 },
    { cardId: 'barb-jab', name: 'Barb Jab', icon: 'sting', season: 'summer', mult: 0.4, ops: [{ hit: 4, weave: 1 }], targetIndex: 0 },
  ];
  combat.player.hp = run.hp;
  combat.player.status.fervor = 2;
  combat.player.status.barbs = 2;

  const foe = combat.enemies[0];
  foe.hp = bossHp;
  foe.wax = 0;
  foe.patternIndex = 2;
  foe.intent = intent;
  foe.intentMove = foe.def.moves[intent];
  addStatus(foe, 'pollen', 4);
  addStatus(foe, 'cracked', 2);
  addStatus(foe, 'fervor', 2);

  combat.hand = hand ?? [
    { uid: 'h1', id: 'wax-sling', upgraded: false },
    { uid: 'h2', id: 'comb-cutter', upgraded: true },
    { uid: 'h3', id: 'honeycomb', upgraded: false },
    { uid: 'h4', id: 'twin-sting', upgraded: false },
    { uid: 'h5', id: 'barb-jab', upgraded: false },
  ];
  // the piles add up to the run's deck, so the header's DECK count matches the other shots.
  combat.draw = Array.from({ length: Math.max(0, run.deck.length - combat.hand.length - 1) }, (_, i) => ({ uid: `d${i}`, id: 'barb-jab', upgraded: false }));
  combat.discard = [{ uid: 'x1', id: 'heavy-strike', upgraded: false }];
  combat.feedback = [
    { target: 'e0', text: '-23', type: 'damage', age: 0.18 },
    { target: 'player', text: '+9 wax', type: 'block', age: 0.32 },
  ];
  return { screen: 'combat', run, combat, combatRoom: { kind: 'boss', gold: 120, boss: true } };
}

// the frame's boss fight, part-way through the act: the road still has cells ahead of it.
function stageBoss() {
  return stageFight({
    seed: 'honey-boss', act: 2, floor: 6, row: 5, boss: 'prince', intent: 'cut',
    hp: 47, bossHp: 118, turn: 7, upgrades: [1, 4, 9, 12, 15], rows: 6, codex: BOSS_CODEX,
  });
}

// the cover: the last fight of the run, with all twelve cells of the frame climbed, so the road ends
// at the crown under a named queen. It shares the end screen's deck, relics, health and hearth, so
// the four shots read as one run.
function stageCover() {
  return stageFight({
    seed: 'honey-cover', act: 3, floor: 12, row: 11, boss: 'vesper', intent: 'sceptre',
    hp: 54, maxHp: 84, bossHp: 268, turn: 9, upgrades: [2, 5, 8, 12], rows: 12,
    deck: END_DECK, relics: END_RELICS, nectar: 6, hearth: 4, gold: 141, score: 388, codex: END_CODEX,
    hand: [
      { uid: 'h1', id: 'honeycomb', upgraded: false },
      { uid: 'h2', id: 'crack-the-comb', upgraded: false },
      { uid: 'h3', id: 'comb-cutter', upgraded: true },
      { uid: 'h4', id: 'heavy-strike', upgraded: false },
      { uid: 'h5', id: 'twin-sting', upgraded: false },
    ],
  });
}

function stageEnd() {
  const run = runWithDeck('honey-end', END_DECK, END_RELICS, [1, 4, 7, 9, 11, 13]);
  run.act = 3;
  run.hp = 54;
  run.maxHp = 84;
  run.gold = 261;
  run.kills = 23;
  run.hearth = 4;
  run.score = 412;
  run.visited = run.acts.flatMap((m) => m.rows.map((row) => row[0].id)).slice(0, 36);
  stageCodex(run, END_CODEX);
  run.outcome = 'victory';
  return { screen: 'victory', run, victory: true };
}

export function stageShot(name) {
  if (name === 'map') return stageMap();
  if (name === 'boss') return stageBoss();
  if (name === 'end') return stageEnd();
  if (name === 'cover') return stageCover();
  return null;
}

export const SHOT_NAMES = ['cover', 'map', 'boss', 'end'];
