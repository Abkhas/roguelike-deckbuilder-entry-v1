// One place for the numbers the whole game shares: canvas size, the warm palette, the card
// and layout measurements, and the tuning knobs a run is balanced on.
export const W = 1024;
export const H = 640;

export const COL = {
  ink: '#2a1608',
  inkSoft: '#5b3a1d',
  cream: '#fdf3e0',
  parchment: '#f6e7c6',
  parchmentDeep: '#e8d3a9',
  gold: '#ffd585',
  amber: '#f5b544',
  amberDeep: '#c97a18',
  rust: '#a8451f',
  crimson: '#b8322c',
  teal: '#20645f',
  jade: '#2f8f74',
  violet: '#5a3b74',
  shadow: '#150a03',
  wood: '#3a2110',
  wax: '#efe0b8',
  combGold: '#f0b429',
  pollen: '#c9d94a',
  barbs: '#d07a3a',
  waxed: '#7fa8b8',
  cracked: '#e0644a',
  fervor: '#e8863c',
  nurse: '#6fbf7a',
  haste: '#8fb7e8',
};

export const FONT = {
  display: 'Palatino Linotype, Palatino, Georgia, serif',
  body: 'Georgia, Palatino Linotype, serif',
  small: 'Georgia, serif',
  mono: 'Consolas, Courier New, monospace',
};

export const CARD = {
  w: 150,
  h: 212,
  radius: 10,
  handY: 452,
  hoverLift: 46,
  fanGap: 122,
};

export const LAYOUT = {
  header: 46,
  strip: 22,
  stageTop: 70,
  stageBottom: 410,
  handTop: 424,
  energy: { x: 74, y: 540, r: 40 },
  endTurn: { x: 918, y: 556, w: 150, h: 46 },
  drawPile: { x: 26, y: 566 },
  discardPile: { x: 986, y: 566 },
};

export const TUNING = {
  startHp: 72,
  startSap: 55,
  nectar: 3,
  handSize: 5,
  handMax: 10,
  combMax: 40,
  acts: 3,
  roomsPerAct: 12,
  restHealFraction: 0.3,
  cardRewardCount: 3,
  // the larder: the comb fills a little every turn, then you either bank it or let it ripen
  honeyStart: 12,
  honeyYield: 7,
  ripenMul: 4,
  winterRot: 0.3,
  honeyBankPerHeal: 18,
  // the hearth: one number that ends the run. It burns 1 every turn; harvesting stokes it.
  hearthStart: 12,
  hearthMax: 12,
  hearthPerTurn: 1,
  hearthPerHarvest: 2,
  hearthRest: 4,
};

// The weave: three strands of card-play snap into one burst. Kept in config so the meter and the
// engine can never disagree about how many pips are left.
export const WEAVE = { need: 3, damage: 12, wax: 6 };

// The wheel turns one notch at the start of every turn. A card whose season is showing
// BLOOMS: all of its numbers are doubled.
export const SEASONS = [
  { key: 'spring', name: 'Spring', color: '#a9d97a', icon: 'sprout' },
  { key: 'summer', name: 'Summer', color: '#ffc35c', icon: 'sun' },
  { key: 'autumn', name: 'Autumn', color: '#e08a4a', icon: 'leaf' },
  { key: 'winter', name: 'Winter', color: '#9fc7da', icon: 'flake' },
];

export const STATUS_NAMES = {
  fervor: 'Fervor',
  pollen: 'Pollen',
  cracked: 'Cracked',
  waxed: 'Waxed',
  barbs: 'Barbs',
  nurse: 'Nurse',
  haste: 'Haste',
};

export const STATUS_HELP = {
  fervor: '+1 damage per hit, each stack.',
  pollen: 'Loses HP at the start of its turn, then 1 fewer stack.',
  cracked: 'Takes 50% more attack damage.',
  waxed: 'Deals 25% less attack damage.',
  barbs: 'Deals this much back to whoever hits it.',
  nurse: 'Heals this much at the start of its turn, then 1 fewer stack.',
  haste: 'Draws this many extra cards next turn.',
};
