// Every card in the game, as data. A card is a cost, a type, a rarity, a glyph and a list of ops the
// combat engine applies in order; the rules text is generated from those ops so an upgraded card can
// never describe a number it does not do. Ops: hit, wax, comb, draw, nectar, heal, foeStatus,
// selfStatus, power, multiply, waxFromComb, combFromWax, selfDamage, and the per-* scalings.

export const POWERS = {
  amberCrown: 'At the start of your turn, gain 1 Nectar.',
  combGarden: 'At the start of your turn, gain 2 Comb.',
  pollenEngine: 'At the start of your turn, apply 1 Pollen to ALL foes.',
  queensGaze: 'At the start of your turn, gain 1 Fervor.',
};

const CARDS_RAW = [
  // ---- common attacks ----
  {
    id: 'barb-jab', name: 'Barb Jab', cost: 1, type: 'attack', rarity: 'common', icon: 'sting',
    ops: [{ hit: 6 }], up: { ops: [{ hit: 9 }] },
    flavor: 'A short sting, honestly given.',
  },
  {
    id: 'twin-sting', name: 'Twin Sting', cost: 1, type: 'attack', rarity: 'common', icon: 'swarm', target: true,
    ops: [{ hit: 4, times: 2 }], up: { ops: [{ hit: 5, times: 2 }] },
    flavor: 'Two barbs, one breath.',
  },
  {
    id: 'wax-sling', name: 'Wax Sling', cost: 1, type: 'attack', rarity: 'common', icon: 'wax', target: true,
    ops: [{ hit: 5 }, { wax: 3 }], up: { ops: [{ hit: 7 }, { wax: 4 }] },
    flavor: 'A hot bead of wax, thrown.',
  },
  {
    id: 'shield-stab', name: 'Shield Stab', cost: 1, type: 'attack', rarity: 'common', icon: 'shield', target: true,
    ops: [{ hit: 4 }, { wax: 5 }], up: { ops: [{ hit: 6 }, { wax: 7 }] },
    flavor: 'Hide behind the comb, then reach around it.',
  },
  {
    id: 'heavy-strike', name: 'Heavy Strike', cost: 2, type: 'attack', rarity: 'common', icon: 'hammer', target: true,
    ops: [{ hit: 13 }], up: { ops: [{ hit: 17 }] },
    flavor: 'The whole frame shudders.',
  },
  {
    id: 'swarm-rush', name: 'Swarm Rush', cost: 1, type: 'attack', rarity: 'common', icon: 'swarm', target: true,
    ops: [{ hit: 3, times: 3 }], up: { ops: [{ hit: 4, times: 3 }] },
    flavor: 'Three workers, all at once.',
  },
  {
    id: 'pollen-scatter', name: 'Pollen Scatter', cost: 1, type: 'attack', rarity: 'common', icon: 'pollen',
    ops: [{ hit: 3, all: true }, { foeStatus: 'pollen', n: 1, all: true }], up: { ops: [{ hit: 4, all: true }, { foeStatus: 'pollen', n: 2, all: true }] },
    flavor: 'Fine dust settles on every wing.',
  },
  {
    id: 'pollen-dart', name: 'Pollen Dart', cost: 0, type: 'attack', rarity: 'common', icon: 'pollen', target: true,
    ops: [{ foeStatus: 'pollen', n: 2 }], up: { ops: [{ foeStatus: 'pollen', n: 3 }] },
    flavor: 'Cheap, slow, and patient.',
  },
  {
    id: 'comb-cutter', name: 'Comb Cutter', cost: 1, type: 'attack', rarity: 'common', icon: 'comb', target: true,
    ops: [{ hit: 6, bonus: { gte: 10, add: 5 } }], up: { ops: [{ hit: 8, bonus: { gte: 10, add: 6 } }] },
    flavor: 'A blade that bites harder into a thick frame.',
  },
  {
    id: 'syrup-sling', name: 'Syrup Sling', cost: 1, type: 'attack', rarity: 'common', icon: 'waxed', target: true,
    ops: [{ hit: 6 }, { foeStatus: 'waxed', n: 1 }], up: { ops: [{ hit: 8 }, { foeStatus: 'waxed', n: 2 }] },
    flavor: 'Sticky hurts more than sharp.',
  },
  {
    id: 'snap-jaw', name: 'Snap Jaw', cost: 1, type: 'attack', rarity: 'common', icon: 'sting', target: true,
    ops: [{ hit: 10 }, { selfDamage: 2 }], up: { ops: [{ hit: 14 }, { selfDamage: 2 }] },
    flavor: 'Bite like the grubs do: no grace in it.',
  },

  // ---- common skills ----
  {
    id: 'wax-seal', name: 'Wax Seal', cost: 1, type: 'skill', rarity: 'common', icon: 'wax',
    ops: [{ wax: 6 }], up: { ops: [{ wax: 8 }] },
    flavor: 'Smear it while it is warm.',
  },
  {
    id: 'honeycomb', name: 'Honeycomb', cost: 1, type: 'skill', rarity: 'common', icon: 'comb',
    ops: [{ comb: 5 }], up: { ops: [{ comb: 7 }] },
    flavor: 'Wax that will not melt, spent only as it is struck.',
  },
  {
    id: 'groom', name: 'Groom', cost: 1, type: 'skill', rarity: 'common', icon: 'draw',
    ops: [{ draw: 2 }], up: { ops: [{ draw: 3 }] },
    flavor: 'Clean the wings, find the next idea.',
  },
  {
    id: 'sip', name: 'Sip', cost: 0, type: 'skill', rarity: 'common', icon: 'nectar', exhaust: true,
    ops: [{ nectar: 1 }], up: { ops: [{ nectar: 2 }] },
    flavor: 'One mouthful, then the cup is empty.',
  },
  {
    id: 'hardening', name: 'Hardening', cost: 1, type: 'skill', rarity: 'common', icon: 'comb',
    ops: [{ wax: 3 }, { comb: 3 }], up: { ops: [{ wax: 4 }, { comb: 4 }] },
    flavor: 'Half the frame stays for the hours to come.',
  },
  {
    id: 'pollen-cloud', name: 'Pollen Cloud', cost: 1, type: 'skill', rarity: 'common', icon: 'pollen',
    ops: [{ foeStatus: 'pollen', n: 3, all: true }], up: { ops: [{ foeStatus: 'pollen', n: 4, all: true }] },
    flavor: 'Fill the comb with something that keeps biting.',
  },
  {
    id: 'bristle', name: 'Bristle', cost: 1, type: 'skill', rarity: 'common', icon: 'barbs',
    ops: [{ selfStatus: 'barbs', n: 3 }], up: { ops: [{ selfStatus: 'barbs', n: 5 }] },
    flavor: 'Let the things that hit you regret it.',
  },
  {
    id: 'nurse-drone', name: 'Nurse Drone', cost: 1, type: 'skill', rarity: 'common', icon: 'nurse',
    ops: [{ heal: 6 }], up: { ops: [{ heal: 9 }] },
    flavor: 'There is always some of the hive to spare.',
  },
  {
    id: 'side-step', name: 'Side Step', cost: 0, type: 'skill', rarity: 'common', icon: 'wax',
    ops: [{ wax: 4 }, { draw: 1 }], up: { ops: [{ wax: 6 }, { draw: 1 }] },
    flavor: 'The frame bends; you are already elsewhere.',
  },

  // ---- uncommon ----
  {
    id: 'molt', name: 'Molt', cost: 1, type: 'skill', rarity: 'uncommon', icon: 'comb',
    ops: [{ comb: 9 }, { selfDamage: 3 }], up: { ops: [{ comb: 13 }, { selfDamage: 3 }] },
    flavor: 'Leave the old shell behind, wet and heavy.',
  },
  {
    id: 'glaze', name: 'Glaze', cost: 1, type: 'skill', rarity: 'uncommon', icon: 'wax',
    ops: [{ waxFromComb: 0.5 }], up: { ops: [{ waxFromComb: 1 }] },
    flavor: 'Every wall in the hive can be one more wall.',
  },
  {
    id: 'amber-ledger', name: 'Amber Ledger', cost: 1, type: 'skill', rarity: 'uncommon', icon: 'draw',
    ops: [{ draw: 2 }, { nectar: 1 }], up: { ops: [{ draw: 3 }, { nectar: 1 }] },
    flavor: 'Somebody wrote this down before you were born.',
  },
  {
    id: 'crack-the-comb', name: 'Crack the Comb', cost: 1, type: 'attack', rarity: 'uncommon', icon: 'crack',
    ops: [{ hit: 0, perComb: 2, all: true, consumeComb: true }], up: { ops: [{ hit: 0, perComb: 3, all: true, consumeComb: true }] },
    flavor: 'Banked safety is only damage waiting for a sharp edge.',
  },
  {
    id: 'waxstorm', name: 'Waxstorm', cost: 2, type: 'skill', rarity: 'uncommon', icon: 'wax',
    ops: [{ wax: 10 }, { selfStatus: 'barbs', n: 2 }], up: { ops: [{ wax: 14 }, { selfStatus: 'barbs', n: 3 }] },
    flavor: 'The whole frame runs, hot and slow.',
  },
  {
    id: 'sting-volley', name: 'Sting Volley', cost: 2, type: 'attack', rarity: 'uncommon', icon: 'swarm', target: true,
    ops: [{ hit: 4, times: 3 }], up: { ops: [{ hit: 5, times: 3 }] },
    flavor: 'Every worker of the low comb, all of them aiming.',
  },
  {
    id: 'fervent-hymn', name: 'Fervent Hymn', cost: 1, type: 'skill', rarity: 'uncommon', icon: 'fervor',
    ops: [{ selfStatus: 'fervor', n: 2 }, { draw: 1 }], up: { ops: [{ selfStatus: 'fervor', n: 3 }, { draw: 1 }] },
    flavor: "Sing the old frame's name and mean it.",
  },
  {
    id: 'syrup-trap', name: 'Syrup Trap', cost: 1, type: 'skill', rarity: 'uncommon', icon: 'waxed', target: true,
    ops: [{ foeStatus: 'waxed', n: 2 }, { foeStatus: 'cracked', n: 2 }], up: { ops: [{ foeStatus: 'waxed', n: 3 }, { foeStatus: 'cracked', n: 3 }] },
    flavor: 'Heavy, brittle, late.',
  },
  {
    id: 'pollen-bloom', name: 'Pollen Bloom', cost: 1, type: 'skill', rarity: 'uncommon', icon: 'pollen', target: true,
    ops: [{ multiply: 'pollen' }], up: { cost: 0, ops: [{ multiply: 'pollen' }] },
    flavor: 'What is already in its lungs can double.',
  },
  {
    id: 'hive-ward', name: 'Hive Ward', cost: 2, type: 'skill', rarity: 'uncommon', icon: 'shield',
    ops: [{ wax: 15 }], up: { ops: [{ wax: 20 }] },
    flavor: 'Nobody gets through the wall this turn.',
  },
  {
    id: 'sweet-revenge', name: 'Sweet Revenge', cost: 1, type: 'attack', rarity: 'uncommon', icon: 'barbs',
    ops: [{ hit: 0, perBarbs: 4, all: true }], up: { ops: [{ hit: 0, perBarbs: 5, all: true }] },
    flavor: 'Every thorn you carry, thrown at once.',
  },
  {
    id: 'drone-rush', name: 'Drone Rush', cost: 1, type: 'attack', rarity: 'uncommon', icon: 'fervor', target: true,
    ops: [{ hit: 0, perFervor: 3 }], up: { ops: [{ hit: 0, perFervor: 4 }] },
    flavor: 'The angrier you are, the harder they all hit.',
  },
  {
    id: 'sticky-sap', name: 'Sticky Sap', cost: 0, type: 'skill', rarity: 'uncommon', icon: 'waxed', target: true,
    ops: [{ foeStatus: 'waxed', n: 3 }], up: { ops: [{ foeStatus: 'waxed', n: 4 }] },
    flavor: 'Free, if you do not mind it on your gloves.',
  },
  {
    id: 'royal-jelly', name: 'Royal Jelly', cost: 1, type: 'skill', rarity: 'uncommon', icon: 'jar',
    ops: [{ heal: 8 }, { nectar: 1 }], up: { ops: [{ heal: 11 }, { nectar: 1 }] },
    flavor: 'The thick bright stuff from the top of the frame.',
  },
  {
    id: 'waxblade', name: 'Waxblade', cost: 2, type: 'attack', rarity: 'uncommon', icon: 'sting', target: true,
    ops: [{ hit: 11 }, { wax: 6 }], up: { ops: [{ hit: 14 }, { wax: 8 }] },
    flavor: 'Set while hot, and it holds a very fine edge.',
  },
  {
    id: 'frenzy', name: 'Frenzy', cost: 1, type: 'skill', rarity: 'uncommon', icon: 'fervor',
    ops: [{ selfStatus: 'haste', n: 2 }, { selfStatus: 'fervor', n: 1 }], up: { ops: [{ selfStatus: 'haste', n: 2 }, { selfStatus: 'fervor', n: 2 }] },
    flavor: 'No plan, just more bees.',
  },
  {
    id: 'pollen-veil', name: 'Pollen Veil', cost: 1, type: 'skill', rarity: 'uncommon', icon: 'pollen',
    ops: [{ wax: 5 }, { foeStatus: 'pollen', n: 2, all: true }], up: { ops: [{ wax: 7 }, { foeStatus: 'pollen', n: 3, all: true }] },
    flavor: 'Hunch down in the dust; they will breathe it.',
  },
  {
    id: 'hardshell', name: 'Hardshell', cost: 2, type: 'skill', rarity: 'uncommon', icon: 'shield',
    ops: [{ comb: 6 }, { wax: 6 }], up: { ops: [{ comb: 8 }, { wax: 8 }] },
    flavor: 'One wall for now, one wall for later.',
  },
  {
    id: 'comb-press', name: 'Comb Press', cost: 1, type: 'attack', rarity: 'uncommon', icon: 'comb', target: true,
    ops: [{ hit: 8 }, { combFromWax: 1 }], up: { ops: [{ hit: 10 }, { combFromWax: 1 }] },
    flavor: "Press yesterday's wall into a lump of sturdier stuff.",
  },
  {
    id: 'swarmlord', name: 'Swarmlord', cost: 2, type: 'attack', rarity: 'uncommon', icon: 'swarm', target: true,
    ops: [{ hit: 3, times: 4 }], up: { ops: [{ hit: 4, times: 4 }] },
    flavor: 'A column of stingers, taller than you.',
  },

  // ---- rare ----
  {
    id: 'queen-verdict', name: "Queen's Verdict", cost: 3, type: 'attack', rarity: 'rare', icon: 'crown', target: true,
    ops: [{ hit: 27 }], up: { ops: [{ hit: 36 }] },
    flavor: 'The sentence was always going to be the same.',
  },
  {
    id: 'comb-cascade', name: 'Comb Cascade', cost: 2, type: 'attack', rarity: 'rare', icon: 'crack',
    ops: [{ hit: 0, perComb: 1, all: true, consumeHalf: true }], up: { ops: [{ hit: 0, perComb: 2, all: true, consumeHalf: true }] },
    flavor: 'Bring the ceiling down, and keep half of it.',
  },
  {
    id: 'amber-crown', name: 'Amber Crown', cost: 2, type: 'power', rarity: 'rare', icon: 'crown',
    ops: [{ power: 'amberCrown' }], up: { cost: 1, ops: [{ power: 'amberCrown' }] },
    flavor: 'It does not fit. You keep it anyway.',
  },
  {
    id: 'comb-garden', name: 'Comb Garden', cost: 1, type: 'power', rarity: 'rare', icon: 'comb',
    ops: [{ power: 'combGarden' }], up: { cost: 0, ops: [{ power: 'combGarden' }] },
    flavor: 'Walls grow where you have walked.',
  },
  {
    id: 'pollen-plague', name: 'Pollen Plague', cost: 2, type: 'skill', rarity: 'rare', icon: 'pollen',
    ops: [{ foeStatus: 'pollen', n: 6, all: true }], up: { ops: [{ foeStatus: 'pollen', n: 9, all: true }] },
    flavor: 'The hive coughs for a week.',
  },
  {
    id: 'wax-colossus', name: 'Wax Colossus', cost: 3, type: 'skill', rarity: 'rare', icon: 'shield',
    ops: [{ wax: 26 }, { comb: 10 }], up: { ops: [{ wax: 34 }, { comb: 14 }] },
    flavor: 'Something the size of a door, breathing.',
  },
  {
    id: 'miracle-nectar', name: 'Miracle Nectar', cost: 1, type: 'skill', rarity: 'rare', icon: 'nectar', exhaust: true,
    ops: [{ nectar: 2 }, { draw: 2 }], up: { ops: [{ nectar: 3 }, { draw: 3 }] },
    flavor: 'One flower, out of season, exactly where you needed it.',
  },
  {
    id: 'last-sting', name: 'Last Sting', cost: 1, type: 'attack', rarity: 'rare', icon: 'sting',
    ops: [{ hit: 0, perHand: 4, all: true }], up: { ops: [{ hit: 0, perHand: 5, all: true }] },
    flavor: 'Everything you are still holding.',
  },
  {
    id: 'queens-gaze', name: "Queen's Gaze", cost: 2, type: 'power', rarity: 'rare', icon: 'gaze',
    ops: [{ power: 'queensGaze' }], up: { cost: 1, ops: [{ power: 'queensGaze' }] },
    flavor: 'To be looked at by her is to be made larger, briefly.',
  },
  {
    id: 'sweet-hunger', name: 'Sweet Hunger', cost: 1, type: 'attack', rarity: 'rare', icon: 'jar', target: true,
    ops: [{ hit: 10, drain: 6 }], up: { ops: [{ hit: 14, drain: 9 }] },
    flavor: 'Eat what you take from it.',
  },
  {
    id: 'pollen-engine', name: 'Pollen Engine', cost: 2, type: 'power', rarity: 'rare', icon: 'pollen',
    ops: [{ power: 'pollenEngine' }], up: { cost: 1, ops: [{ power: 'pollenEngine' }] },
    flavor: 'A little more dust, every hour, forever.',
  },

  // ---- the seasonal set: cards that bloom when the wheel shows their season ----
  {
    id: 'thaw-hymn', name: 'Thaw Hymn', cost: 1, type: 'skill', rarity: 'common', icon: 'nurse',
    ops: [{ heal: 3 }, { draw: 1 }], up: { ops: [{ heal: 5 }, { draw: 2 }] },
    flavor: 'Sung low, so the ice lets go of the comb.',
  },
  {
    id: 'summer-swell', name: 'Summer Swell', cost: 1, type: 'attack', rarity: 'uncommon', icon: 'fervor',
    ops: [{ hit: 5, all: true }, { selfStatus: 'fervor', n: 1 }], up: { ops: [{ hit: 7, all: true }, { selfStatus: 'fervor', n: 2 }] },
    flavor: 'The whole hive leans into the heat.',
  },
  {
    id: 'autumn-tithe', name: 'Autumn Tithe', cost: 1, type: 'skill', rarity: 'common', icon: 'comb',
    ops: [{ comb: 9 }], up: { ops: [{ comb: 12 }] },
    flavor: 'Set aside a cell before the cold counts it.',
  },
  {
    id: 'winter-shroud', name: 'Winter Shroud', cost: 1, type: 'skill', rarity: 'common', icon: 'shield',
    ops: [{ wax: 10 }], up: { ops: [{ wax: 13 }] },
    flavor: 'A lid of wax against the long white.',
  },
  {
    id: 'chorus-ward', name: 'Chorus Ward', cost: 1, type: 'skill', rarity: 'uncommon', icon: 'comb',
    ops: [{ wax: 4 }, { comb: 4 }], up: { ops: [{ wax: 6 }, { comb: 6 }] },
    flavor: 'Ten voices hold one note, and the frame holds.',
  },
  {
    id: 'drone-hymn', name: 'Drone Hymn', cost: 1, type: 'skill', rarity: 'common', icon: 'pollen',
    ops: [{ foeStatus: 'pollen', n: 2, all: true }], up: { ops: [{ foeStatus: 'pollen', n: 3, all: true }] },
    flavor: 'A dull drone that gets into everything.',
  },
  {
    id: 'frost-comb', name: 'Frost Comb', cost: 1, type: 'attack', rarity: 'uncommon', icon: 'crack', target: true,
    ops: [{ hit: 7 }, { foeStatus: 'cracked', n: 1 }], up: { ops: [{ hit: 9 }, { foeStatus: 'cracked', n: 2 }] },
    flavor: 'Cold makes the seams speak.',
  },
  {
    id: 'honeyed-word', name: 'Honeyed Word', cost: 1, type: 'skill', rarity: 'uncommon', icon: 'nectar',
    ops: [{ draw: 2 }, { heal: 2 }], up: { ops: [{ draw: 2 }, { heal: 4 }] },
    flavor: 'Sweet enough that the hive answers twice.',
  },
  {
    id: 'sting-duet', name: 'Sting Duet', cost: 1, type: 'attack', rarity: 'common', icon: 'sting', target: true,
    ops: [{ hit: 7 }], up: { ops: [{ hit: 10 }] },
    flavor: 'One voice, then its answer.',
  },
  {
    id: 'amber-veil', name: 'Amber Veil', cost: 1, type: 'skill', rarity: 'uncommon', icon: 'waxed',
    ops: [{ wax: 7 }, { selfStatus: 'waxed', n: 1 }], up: { ops: [{ wax: 9 }, { selfStatus: 'waxed', n: 2 }] },
    flavor: 'Wear the old amber; it remembers being a shield.',
  },
  {
    id: 'reaping-hook', name: 'Reaping Hook', cost: 1, type: 'attack', rarity: 'uncommon', icon: 'chisel', target: true,
    ops: [{ hit: 8 }, { comb: 3 }], up: { ops: [{ hit: 10 }, { comb: 4 }] },
    flavor: 'Cut, and keep what falls.',
  },
  {
    id: 'first-thaw', name: 'First Thaw', cost: 2, type: 'attack', rarity: 'uncommon', icon: 'nurse', target: true,
    ops: [{ hit: 8, drain: 4 }], up: { ops: [{ hit: 11, drain: 6 }] },
    flavor: 'The first warm thing in months, and it bites.',
  },
  {
    id: 'swarm-choir', name: 'Swarm Choir', cost: 2, type: 'attack', rarity: 'rare', icon: 'swarm',
    ops: [{ hit: 3, all: true, times: 2 }], up: { ops: [{ hit: 4, all: true, times: 2 }] },
    flavor: 'Every wing in the frame, on the same beat.',
  },
  {
    id: 'larder-blessing', name: 'Larder Blessing', cost: 1, type: 'skill', rarity: 'rare', icon: 'jar', exhaust: true,
    ops: [{ heal: 5 }, { comb: 6 }], up: { ops: [{ heal: 7 }, { comb: 9 }] },
    flavor: 'Open the winter store, just this once.',
  },
  {
    id: 'queens-anthem', name: "Queen's Anthem", cost: 1, type: 'skill', rarity: 'rare', icon: 'crown',
    ops: [{ selfStatus: 'fervor', n: 2 }, { draw: 1 }], up: { ops: [{ selfStatus: 'fervor', n: 3 }, { draw: 2 }] },
    flavor: 'The crown does not sing. It is sung about.',
  },
];

// The wheel needs every card to have a season, and the journal needs every echo to be honest.
// Kept as two explicit tables so the list above stays readable and a missing entry is obvious.
const SEASON_OF = {
  'barb-jab': 'summer', 'twin-sting': 'summer', 'wax-sling': 'autumn', 'shield-stab': 'winter',
  'heavy-strike': 'autumn', 'swarm-rush': 'summer', 'pollen-scatter': 'summer', 'pollen-dart': 'summer',
  'comb-cutter': 'autumn', 'syrup-sling': 'winter', 'snap-jaw': 'summer', 'wax-seal': 'winter',
  honeycomb: 'autumn', groom: 'spring', sip: 'spring', hardening: 'winter', 'pollen-cloud': 'winter',
  bristle: 'winter', 'nurse-drone': 'spring', 'side-step': 'winter', molt: 'spring', glaze: 'winter',
  'amber-ledger': 'autumn', 'crack-the-comb': 'autumn', waxstorm: 'winter', 'sting-volley': 'summer',
  'fervent-hymn': 'summer', 'syrup-trap': 'winter', 'pollen-bloom': 'spring', 'hive-ward': 'winter',
  'sweet-revenge': 'winter', 'drone-rush': 'summer', 'sticky-sap': 'autumn', 'royal-jelly': 'spring',
  waxblade: 'autumn', frenzy: 'summer', 'pollen-veil': 'spring', hardshell: 'winter',
  'comb-press': 'autumn', swarmlord: 'summer', 'queen-verdict': 'autumn', 'comb-cascade': 'autumn',
  'amber-crown': 'autumn', 'comb-garden': 'autumn', 'pollen-plague': 'winter', 'wax-colossus': 'winter',
  'miracle-nectar': 'spring', 'last-sting': 'summer', 'queens-gaze': 'summer', 'sweet-hunger': 'autumn',
  'pollen-engine': 'summer',
  'thaw-hymn': 'spring', 'summer-swell': 'summer', 'autumn-tithe': 'autumn', 'winter-shroud': 'winter',
  'chorus-ward': 'spring', 'drone-hymn': 'summer', 'frost-comb': 'winter', 'honeyed-word': 'spring',
  'sting-duet': 'summer', 'amber-veil': 'winter', 'reaping-hook': 'autumn', 'first-thaw': 'spring',
  'swarm-choir': 'summer', 'larder-blessing': 'autumn', 'queens-anthem': 'spring',
};

const ECHO_OF = {
  'barb-jab': 0.4, 'twin-sting': 0.5, 'pollen-scatter': 0.35, 'pollen-dart': 0.4,
  'wax-seal': 0.4, honeycomb: 0.45, groom: 0.4, sip: 0.5, hardening: 0.35, bristle: 0.4,
  'nurse-drone': 0.4, 'side-step': 0.45, molt: 0.4, 'amber-ledger': 0.5, 'hive-ward': 0.4,
  waxblade: 0.4, 'pollen-veil': 0.35, hardshell: 0.4, swarmlord: 0.5, 'amber-crown': 0.4,
  'comb-garden': 0.45, 'last-sting': 0.5, 'queens-gaze': 0.4, waxstorm: 0.3, 'sting-volley': 0.4,
  'royal-jelly': 0.5, 'thaw-hymn': 0.45, 'chorus-ward': 0.6, 'honeyed-word': 0.4,
  'drone-hymn': 0.45, 'sting-duet': 0.5, 'first-thaw': 0.4, 'queens-anthem': 0.5,
  'larder-blessing': 0.4, 'summer-swell': 0.4,
};

// Cards that lay a strand on the weave: every third strand snaps into THE WEAVE BURST.
const WEAVE_OF = {
  'barb-jab': 1, 'twin-sting': 1, 'pollen-scatter': 1, 'pollen-dart': 1, 'swarm-rush': 1,
  'sting-duet': 1, 'wax-sling': 1, 'comb-cutter': 1, 'swarm-choir': 1, 'drone-hymn': 1,
  'frost-comb': 1, 'reaping-hook': 1, 'chorus-ward': 1,
};

export const CARDS = CARDS_RAW.map((card) => ({
  ...card,
  ops: WEAVE_OF[card.id] ? [...card.ops, { weave: WEAVE_OF[card.id] }] : card.ops,
  season: SEASON_OF[card.id] ?? 'summer',
  echo: ECHO_OF[card.id] ?? 0,
}));

export const CARD_BY_ID = Object.fromEntries(CARDS.map((card) => [card.id, card]));

export const STARTER_DECK = ['barb-jab', 'barb-jab', 'barb-jab', 'barb-jab', 'wax-seal', 'wax-seal', 'wax-seal', 'honeycomb', 'groom', 'side-step'];

/** A card by id, or a fallback so a stale save can never crash a run. */
export function cardDef(id) {
  return CARD_BY_ID[id] ?? CARDS[0];
}

const SHARPEN = ['hit', 'wax', 'comb', 'heal', 'drain', 'nectar'];

/** The upgrade path of a card: its own numbers, or the sharpened default (+2 to each main number). */
export function upgradeOps(card) {
  if (card.up?.ops) return card.up.ops;
  return card.ops.map((op) => {
    const next = { ...op };
    for (const key of SHARPEN) if (typeof next[key] === 'number' && key !== 'nectar') next[key] += 2;
    if (typeof next.foeStatus === 'string') next.n = (next.n ?? 1) + 1;
    if (typeof next.selfStatus === 'string') next.n = (next.n ?? 1) + 1;
    return next;
  });
}

/** The ops and cost a deck instance actually uses, upgraded or not. */
export function resolveCard(instance) {
  const def = cardDef(instance.id);
  if (!instance.upgraded) return { ...def, ops: def.ops, cost: def.cost };
  const up = def.up ?? {};
  return { ...def, name: `${def.name}+`, upgraded: true, ops: upgradeOps(def), cost: up.cost ?? def.cost };
}
