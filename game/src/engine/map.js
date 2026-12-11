// The comb-shaped map. Three frames, twelve rows each, branching paths that cross the honeycomb:
// skirmishes, elite cells, rest cells, a market, drift rooms, and the frame's boss at the crown.
// Generation is seeded and guarantees every node can be reached and left, so a run can never dead-end.

const ROW_COUNTS = [1, 2, 3, 3, 4, 3, 3, 4, 3, 2, 2, 1];
const BOSS_ROW = ROW_COUNTS.length - 1;

const TYPE_TABLE = [
  { 0: [['skirmish', 1]] },
  { 1: [['skirmish', 3], ['drift', 1]] },
  { 2: [['skirmish', 3], ['market', 2], ['rest', 1]] },
  { 3: [['elite', 2], ['skirmish', 2], ['drift', 1]] },
  { 4: [['skirmish', 3], ['market', 2], ['rest', 1], ['drift', 1]] },
  { 5: [['elite', 2], ['skirmish', 2], ['drift', 1]] },
  { 6: [['skirmish', 3], ['rest', 2], ['drift', 1]] },
  { 7: [['elite', 3], ['skirmish', 2], ['market', 1], ['drift', 1]] },
  { 8: [['skirmish', 3], ['rest', 2], ['drift', 1]] },
  { 9: [['elite', 2], ['skirmish', 2], ['drift', 1]] },
  { 10: [['rest', 2], ['market', 1], ['skirmish', 1]] },
  { 11: [['boss', 1]] },
];

export const NODE_INFO = {
  skirmish: { label: 'Skirmish', short: 'Fight', color: 'honey' },
  elite: { label: 'Elite Cell', short: 'Elite', color: 'amber' },
  rest: { label: 'Rest Cell', short: 'Rest', color: 'green' },
  market: { label: 'Market', short: 'Market', color: 'gold' },
  drift: { label: 'Drift', short: 'Drift', color: 'violet' },
  boss: { label: 'The Crown', short: 'Boss', color: 'rose' },
};

export function generateAct(rng, act) {
  const rows = ROW_COUNTS.map((count, row) => {
    const nodes = [];
    const table = TYPE_TABLE[row][row] ?? TYPE_TABLE[row];
    const heavyElite = act === 3 && (row === 3 || row === 7);
    const weights = heavyElite ? [['elite', 4], ['drift', 1]] : act === 2 && row === 9 ? [['elite', 2], ['drift', 2]] : table;
    for (let col = 0; col < count; col += 1) {
      const type = row === 0 ? 'skirmish' : row === BOSS_ROW ? 'boss' : rng.weighted(weights.map(([value, weight]) => ({ value, weight })));
      nodes.push({ id: `a${act}r${row}c${col}`, row, col, type, act, x: 0, y: 0 });
    }
    return nodes;
  });

  const edges = [];
  for (let row = 0; row < rows.length - 1; row += 1) {
    const from = rows[row];
    const to = rows[row + 1];
    for (const node of from) {
      const anchored = to.reduce((best, cand) => (
        Math.abs(cand.col - node.col) < Math.abs(best.col - node.col) ? cand : best
      ), to[0]);
      edges.push([node.id, anchored.id]);
      if (to.length > 1 && rng.chance(0.55)) {
        const other = to.find((n) => n.id !== anchored.id && Math.abs(n.col - node.col) <= 1);
        if (other) edges.push([node.id, other.id]);
      }
    }
    for (const node of to) {
      if (!edges.some(([, b]) => b === node.id)) {
        const source = from.reduce((best, cand) => (
          Math.abs(cand.col - node.col) < Math.abs(best.col - node.col) ? cand : best
        ), from[0]);
        edges.push([source.id, node.id]);
      }
    }
  }

  return { act, rows, edges, nodes: rows.flat() };
}

export function generateMap(rng) {
  return [1, 2, 3].map((act) => generateAct(rng, act));
}

export function nodeById(actMap, id) {
  return actMap.nodes.find((n) => n.id === id) ?? null;
}

export function nextNodes(actMap, id) {
  const ids = actMap.edges.filter(([a]) => a === id).map(([, b]) => b);
  return ids.map((nid) => nodeById(actMap, nid)).filter(Boolean);
}

export function rowOf(actMap, row) {
  return actMap.rows[row] ?? [];
}

/** Room depth label used in headers and the map legend. */
export const ROOM_FLOOR = (run) => `FRAME ${run.act} / ROOM ${run.row + 1}`;
