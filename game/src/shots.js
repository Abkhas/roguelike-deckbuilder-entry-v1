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

function stageBoss() {
  const run = runWithDeck('honey-boss', MID_DECK, MID_RELICS, [1, 4, 9, 12, 15]);
  run.act = 2;
  run.hp = 47;
  run.maxHp = 80;
  run.gold = 214;
  run.floor = 6;
  run.hearth = 7;
  run.score = 388;
  run.visited = run.acts[1].rows.slice(0, 5).map((row) => row[0].id);

  const combat = createCombat(run, ['prince'], 'boss', run.rng);
  combat.turn = 7;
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

  const prince = combat.enemies[0];
  prince.hp = 118;
  prince.wax = 0;
  prince.patternIndex = 2;
  prince.intent = 'cut';
  prince.intentMove = prince.def.moves.cut;
  addStatus(prince, 'pollen', 4);
  addStatus(prince, 'cracked', 2);
  addStatus(prince, 'fervor', 2);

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
  if (name === 'cover') {
    const run = runWithDeck('honey-cover', MID_DECK.slice(0, 10), [], []);
    return { screen: 'title', run };
  }
  return null;
}

export const SHOT_NAMES = ['cover', 'map', 'boss', 'end'];
