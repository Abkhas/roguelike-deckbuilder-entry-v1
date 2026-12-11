// Staged states for the four dossier screenshots (`?shot=cover|map|boss|end`). Each one is a real save
// state the game can render: a run at the right point, with a deck, relics, gold and a fight in progress.
// They progress in order: the title, a mid-run map, the frame's boss, and the end of a run.

import { newRun, deckCard, addRelic } from './engine/run.js';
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

  return { screen: 'map', run };
}

function stageFight(opts) {
  const {
    seed, act, floor, row, boss, hp, bossHp, turn, intent, upgrades, rows, gold = 214,
  } = opts;
  const run = runWithDeck(seed, MID_DECK, MID_RELICS, upgrades);
  run.act = act;
  run.hp = hp;
  run.maxHp = 80;
  run.gold = gold;
  run.floor = floor;
  run.row = row;
  run.hearth = 7;
  run.score = 388;
  run.visited = run.acts[act - 1].rows.slice(0, rows).map((r) => r[0].id);
  run.currentNode = run.visited[run.visited.length - 1];

  const combat = createCombat(run, [boss], 'boss', run.rng);
  combat.turn = turn;
  combat.season = 2;
  combat.nectar = 2;
  combat.comb = 22;
  combat.wax = 7;
  combat.honey = 19;
  combat.weave = 2;
  combat.hearth = 7;
  combat.echoes = [
    { cardId: 'wax-sling', name: 'Wax Sling', icon: 'bead', season: 'autumn', mult: 0.4, ops: [{ hit: 6 }], targetIndex: 0 },
    { cardId: 'honeycomb', name: 'Honeycomb', icon: 'jar', season: 'autumn', mult: 0.45, ops: [{ comb: 7 }], targetIndex: 0 },
    { cardId: 'barb-jab', name: 'Barb Jab', icon: 'sting', season: 'summer', mult: 0.4, ops: [{ hit: 4, weave: 1 }], targetIndex: 0 },
  ];
  combat.player.hp = 47;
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

  combat.hand = [
    { uid: 'h1', id: 'wax-sling', upgraded: false },
    { uid: 'h2', id: 'comb-cutter', upgraded: true },
    { uid: 'h3', id: 'honeycomb', upgraded: false },
    { uid: 'h4', id: 'twin-sting', upgraded: false },
    { uid: 'h5', id: 'barb-jab', upgraded: false },
  ];
  combat.draw = Array.from({ length: 12 }, (_, i) => ({ uid: `d${i}`, id: 'barb-jab', upgraded: false }));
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
    hp: 47, bossHp: 118, turn: 7, upgrades: [1, 4, 9, 12, 15], rows: 6,
  });
}

// the cover: the last fight of the run, with all twelve cells of the frame climbed, so the road ends
// at the crown under a named queen.
function stageCover() {
  return stageFight({
    seed: 'honey-cover', act: 3, floor: 12, row: 11, boss: 'vesper', intent: 'sceptre',
    hp: 47, bossHp: 268, turn: 9, upgrades: [2, 5, 8, 12], rows: 12,
  });
}

function stageEnd() {
  const run = runWithDeck('honey-end', [...MID_DECK, 'heavy-strike', 'twin-sting', 'sweet-hunger', 'pollen-engine', 'queens-gaze', 'crack-the-comb', 'last-sting'], END_RELICS, [1, 4, 7, 9, 11, 13]);
  run.act = 3;
  run.hp = 54;
  run.maxHp = 84;
  run.gold = 261;
  run.kills = 23;
  run.hearth = 4;
  run.score = 412;
  run.visited = run.acts.flatMap((m) => m.rows.map((row) => row[0].id)).slice(0, 36);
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
