// Every card in the game, as data. A card is a cost, a type, a rarity, a glyph and a list of ops the
// combat engine applies in order; the rules text is generated from those ops so an upgraded card can
// never describe a number it does not do. Ops: hit, wax, comb, draw, nectar, heal, foeStatus,
// selfStatus, power, multiply, waxFromComb, combFromWax, selfDamage, and the per-* scalings.

export const POWERS = {
  amberCrown: 'At the start of your turn, gain 1 Nectar.',
  combGarden: 'At the start of your turn, gain 2 Comb.',
  pollenEngine: 'At the start of your turn, apply 1 Pollen to ALL foes.',
  queensGaze: 'At the start of your turn, gain 1 Fervor.',
  waxThrone: 'At the start of your turn, gain 3 Wax.',
  thornGarden: 'At the start of your turn, gain 1 Barbs.',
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
    ops: [{ comb: 3 }, { selfStatus: 'fervor', n: 2 }], up: { ops: [{ comb: 5 }, { selfStatus: 'fervor', n: 3 }] },
    flavor: 'The crown does not sing. It is sung about.',
  },

  // ---- the deep comb: more of every shape, so a run keeps finding new ones ----
  {
    id: 'grit-sting', name: 'Gritty Sting', cost: 1, type: 'attack', rarity: 'common', icon: 'sting', target: true,
    ops: [{ hit: 7 }, { foeStatus: 'waxed', n: 1 }], up: { ops: [{ hit: 9 }, { foeStatus: 'waxed', n: 2 }] },
    flavor: 'The barb goes in dirty and comes out worse.',
  },
  {
    id: 'wax-shiv', name: 'Wax Shiv', cost: 0, type: 'attack', rarity: 'common', icon: 'wax', target: true,
    ops: [{ hit: 4 }, { selfDamage: 1 }], up: { ops: [{ hit: 6 }, { selfDamage: 1 }] },
    flavor: 'It cools in your hand as you use it.',
  },
  {
    id: 'sting-and-run', name: 'Sting and Run', cost: 1, type: 'attack', rarity: 'common', icon: 'wing', target: true,
    ops: [{ hit: 6 }, { draw: 1 }], up: { ops: [{ hit: 8 }, { draw: 1 }] },
    flavor: 'One jab, then the next idea.',
  },
  {
    id: 'mend-bite', name: 'Mend Bite', cost: 1, type: 'attack', rarity: 'common', icon: 'nurse', target: true,
    ops: [{ hit: 5, drain: 3 }], up: { ops: [{ hit: 7, drain: 4 }] },
    flavor: 'The hive heals from whatever it eats.',
  },
  {
    id: 'frame-knock', name: 'Frame Knock', cost: 1, type: 'attack', rarity: 'common', icon: 'hammer', target: true,
    ops: [{ hit: 6 }, { foeStatus: 'cracked', n: 1 }], up: { ops: [{ hit: 8 }, { foeStatus: 'cracked', n: 2 }] },
    flavor: 'Knock on the shell and hear where it is hollow.',
  },
  {
    id: 'brood-swat', name: 'Brood Swat', cost: 1, type: 'attack', rarity: 'common', icon: 'swarm', target: true,
    ops: [{ hit: 2, times: 3 }, { selfStatus: 'fervor', n: 1 }], up: { ops: [{ hit: 3, times: 3 }, { selfStatus: 'fervor', n: 1 }] },
    flavor: 'Three small hits and a grudge to carry.',
  },
  {
    id: 'honey-lance', name: 'Honey Lance', cost: 2, type: 'attack', rarity: 'common', icon: 'sting', target: true,
    ops: [{ hit: 14 }, { selfDamage: 2 }], up: { ops: [{ hit: 18 }, { selfDamage: 2 }] },
    flavor: 'Heavy, sweet, and badly balanced.',
  },
  {
    id: 'comb-sledge', name: 'Comb Sledge', cost: 2, type: 'attack', rarity: 'common', icon: 'comb', target: true,
    ops: [{ hit: 8, bonus: { gte: 12, add: 8 } }], up: { ops: [{ hit: 10, bonus: { gte: 12, add: 10 } }] },
    flavor: 'Swing the wall you built.',
  },
  {
    id: 'powder-kick', name: 'Powder Kick', cost: 1, type: 'attack', rarity: 'common', icon: 'pollen',
    ops: [{ hit: 3, all: true }, { wax: 3 }], up: { ops: [{ hit: 4, all: true }, { wax: 4 }] },
    flavor: 'A bootful of dust for everyone in the room.',
  },
  {
    id: 'nurse-nip', name: 'Nurse Nip', cost: 1, type: 'attack', rarity: 'common', icon: 'nurse', target: true,
    ops: [{ hit: 6 }, { heal: 3 }], up: { ops: [{ hit: 8 }, { heal: 5 }] },
    flavor: 'A small bite, then a small bandage.',
  },
  {
    id: 'wax-guardian', name: 'Wax Guardian', cost: 1, type: 'attack', rarity: 'common', icon: 'shield', target: true,
    ops: [{ hit: 3 }, { wax: 6 }], up: { ops: [{ hit: 5 }, { wax: 8 }] },
    flavor: 'Stand behind the shield you just made.',
  },
  {
    id: 'double-dip', name: 'Double Dip', cost: 2, type: 'attack', rarity: 'common', icon: 'jar', target: true,
    ops: [{ hit: 6, times: 2, drain: 3 }], up: { ops: [{ hit: 7, times: 2, drain: 4 }] },
    flavor: 'Two scoops, and the second one is yours.',
  },
  {
    id: 'wax-poultice', name: 'Wax Poultice', cost: 1, type: 'skill', rarity: 'common', icon: 'wax',
    ops: [{ wax: 5 }, { heal: 3 }], up: { ops: [{ wax: 7 }, { heal: 5 }] },
    flavor: 'Warm, clean, and it holds the cut closed.',
  },
  {
    id: 'pollen-sniff', name: 'Pollen Sniff', cost: 1, type: 'skill', rarity: 'common', icon: 'pollen',
    ops: [{ foeStatus: 'pollen', n: 2, all: true }, { draw: 1 }], up: { ops: [{ foeStatus: 'pollen', n: 3, all: true }, { draw: 1 }] },
    flavor: 'Breathe it in, then find something useful.',
  },
  {
    id: 'steady-wing', name: 'Steady Wing', cost: 0, type: 'skill', rarity: 'common', icon: 'wing',
    ops: [{ selfStatus: 'fervor', n: 1 }], up: { ops: [{ selfStatus: 'fervor', n: 2 }] },
    flavor: 'One clean beat, and the rest follow it.',
  },
  {
    id: 'combside-mend', name: 'Combside Mend', cost: 2, type: 'skill', rarity: 'common', icon: 'nurse',
    ops: [{ heal: 10 }], up: { ops: [{ heal: 14 }] },
    flavor: 'Sit down. Let someone else carry the wax.',
  },
  {
    id: 'amber-chip', name: 'Amber Chip', cost: 0, type: 'skill', rarity: 'common', icon: 'bead',
    ops: [{ comb: 3 }], up: { ops: [{ comb: 5 }] },
    flavor: 'A flake of the old wall, still hard.',
  },
  {
    id: 'barbshell', name: 'Barbshell', cost: 2, type: 'skill', rarity: 'common', icon: 'barbs',
    ops: [{ wax: 8 }, { selfStatus: 'barbs', n: 3 }], up: { ops: [{ wax: 10 }, { selfStatus: 'barbs', n: 4 }] },
    flavor: 'Pull in your legs and let the shell speak.',
  },
  {
    id: 'thrift', name: 'Thrift', cost: 0, type: 'skill', rarity: 'common', icon: 'draw',
    ops: [{ draw: 1 }], up: { ops: [{ draw: 2 }] },
    flavor: 'One more look at what you already have.',
  },
  {
    id: 'wax-penny', name: 'Wax Penny', cost: 1, type: 'skill', rarity: 'common', icon: 'bead',
    ops: [{ comb: 4 }, { draw: 1 }], up: { ops: [{ comb: 6 }, { draw: 1 }] },
    flavor: 'Saved for a rainy season that never comes.',
  },
  {
    id: 'huddle', name: 'Huddle', cost: 1, type: 'skill', rarity: 'common', icon: 'comb',
    ops: [{ wax: 4 }, { selfStatus: 'haste', n: 1 }], up: { ops: [{ wax: 6 }, { selfStatus: 'haste', n: 1 }] },
    flavor: 'Close together, the whole cluster hums faster.',
  },
  {
    id: 'sticky-wall', name: 'Sticky Wall', cost: 1, type: 'skill', rarity: 'common', icon: 'waxed',
    ops: [{ wax: 5 }, { foeStatus: 'waxed', n: 1, all: true }], up: { ops: [{ wax: 7 }, { foeStatus: 'waxed', n: 2, all: true }] },
    flavor: 'Everything that touches it leaves something behind.',
  },
  {
    id: 'winter-bank', name: 'Winter Bank', cost: 2, type: 'skill', rarity: 'common', icon: 'shield',
    ops: [{ wax: 12 }], up: { ops: [{ wax: 16 }] },
    flavor: 'Set the wall thick before the cold gets in.',
  },
  {
    id: 'nurse-hum', name: 'Nurse Hum', cost: 1, type: 'skill', rarity: 'common', icon: 'nurse',
    ops: [{ heal: 4 }, { draw: 1 }], up: { ops: [{ heal: 6 }, { draw: 1 }] },
    flavor: 'The tune the nurseries keep all night.',
  },
  {
    id: 'acid-dip', name: 'Acid Dip', cost: 1, type: 'attack', rarity: 'uncommon', icon: 'crack', target: true,
    ops: [{ hit: 6 }, { foeStatus: 'cracked', n: 2 }], up: { ops: [{ hit: 8 }, { foeStatus: 'cracked', n: 3 }] },
    flavor: 'The shell softens where it lands.',
  },
  {
    id: 'honey-thorns', name: 'Honey Thorns', cost: 1, type: 'skill', rarity: 'uncommon', icon: 'barbs',
    ops: [{ selfStatus: 'barbs', n: 4 }, { wax: 3 }], up: { ops: [{ selfStatus: 'barbs', n: 6 }, { wax: 4 }] },
    flavor: 'Sweet enough to touch, once.',
  },
  {
    id: 'wax-lattice', name: 'Wax Lattice', cost: 2, type: 'skill', rarity: 'uncommon', icon: 'comb',
    ops: [{ waxFromComb: 0.8 }, { comb: 4 }], up: { ops: [{ waxFromComb: 1 }, { comb: 6 }] },
    flavor: 'Fold the wall into a wall.',
  },
  {
    id: 'echo-chamber', name: 'Echo Chamber', cost: 1, type: 'skill', rarity: 'uncommon', icon: 'jar',
    ops: [{ comb: 5 }, { draw: 1 }], up: { ops: [{ comb: 7 }, { draw: 2 }] },
    flavor: 'Say it once; the comb says it back.',
  },
  {
    id: 'pollen-lance', name: 'Pollen Lance', cost: 1, type: 'attack', rarity: 'uncommon', icon: 'pollen', target: true,
    ops: [{ hit: 4 }, { foeStatus: 'pollen', n: 3 }], up: { ops: [{ hit: 6 }, { foeStatus: 'pollen', n: 4 }] },
    flavor: 'Point it at the seam and breathe.',
  },
  {
    id: 'comb-bloom', name: 'Comb Bloom', cost: 2, type: 'skill', rarity: 'uncommon', icon: 'pollen',
    ops: [{ multiply: 'pollen', all: true }], up: { cost: 1, ops: [{ multiply: 'pollen', all: true }] },
    flavor: 'Every lung in the room fills at once.',
  },
  {
    id: 'wax-armor', name: 'Wax Armor', cost: 2, type: 'skill', rarity: 'uncommon', icon: 'plate',
    ops: [{ wax: 12 }, { selfStatus: 'waxed', n: 2 }], up: { ops: [{ wax: 16 }, { selfStatus: 'waxed', n: 3 }] },
    flavor: 'Heavy plate, and heavier to swing in.',
  },
  {
    id: 'furious-guard', name: 'Furious Guard', cost: 1, type: 'attack', rarity: 'uncommon', icon: 'shield', target: true,
    ops: [{ hit: 4 }, { wax: 6 }, { selfStatus: 'fervor', n: 1 }], up: { ops: [{ hit: 6 }, { wax: 8 }, { selfStatus: 'fervor', n: 2 }] },
    flavor: 'Hold the line, and get angrier holding it.',
  },
  {
    id: 'drone-dance', name: 'Drone Dance', cost: 1, type: 'attack', rarity: 'uncommon', icon: 'swarm',
    ops: [{ hit: 4, all: true }, { selfStatus: 'haste', n: 1 }], up: { ops: [{ hit: 6, all: true }, { selfStatus: 'haste', n: 1 }] },
    flavor: 'All of them at once, and all of them early.',
  },
  {
    id: 'thick-honey', name: 'Thick Honey', cost: 1, type: 'skill', rarity: 'uncommon', icon: 'jar',
    ops: [{ heal: 7 }, { wax: 4 }], up: { ops: [{ heal: 10 }, { wax: 6 }] },
    flavor: 'Slow enough to spread, thick enough to stay.',
  },
  {
    id: 'wax-echo', name: 'Wax Echo', cost: 2, type: 'skill', rarity: 'uncommon', icon: 'wax',
    ops: [{ wax: 8 }, { nectar: 1 }], up: { ops: [{ wax: 10 }, { nectar: 1 }] },
    flavor: 'The wall answers the wall.',
  },
  {
    id: 'stinger-sweep', name: 'Stinger Sweep', cost: 2, type: 'attack', rarity: 'uncommon', icon: 'sting',
    ops: [{ hit: 6, all: true }], up: { ops: [{ hit: 9, all: true }] },
    flavor: 'One long arc, and everyone ducks.',
  },
  {
    id: 'nurse-cocoon', name: 'Nurse Cocoon', cost: 2, type: 'skill', rarity: 'uncommon', icon: 'nurse',
    ops: [{ heal: 8 }, { selfStatus: 'nurse', n: 4 }], up: { ops: [{ heal: 10 }, { selfStatus: 'nurse', n: 6 }] },
    flavor: 'Wrap it up and let the hive do the rest.',
  },
  {
    id: 'barbed-crown', name: 'Barbed Crown', cost: 1, type: 'attack', rarity: 'uncommon', icon: 'thorn', target: true,
    ops: [{ hit: 0, perBarbs: 6 }], up: { ops: [{ hit: 0, perBarbs: 8 }] },
    flavor: 'Every thorn you wear, pointed one way.',
  },
  {
    id: 'amber-lance', name: 'Amber Lance', cost: 2, type: 'attack', rarity: 'uncommon', icon: 'bead', target: true,
    ops: [{ hit: 8 }, { combFromWax: 1 }, { draw: 1 }], up: { ops: [{ hit: 10 }, { combFromWax: 1 }, { draw: 2 }] },
    flavor: 'Old resin, new point.',
  },
  {
    id: 'swarm-tithe', name: 'Swarm Tithe', cost: 1, type: 'skill', rarity: 'uncommon', icon: 'swarm',
    ops: [{ comb: 3 }, { foeStatus: 'pollen', n: 2, all: true }], up: { ops: [{ comb: 5 }, { foeStatus: 'pollen', n: 3, all: true }] },
    flavor: 'The swarm takes its share in dust.',
  },
  {
    id: 'glass-wing', name: 'Glass Wing', cost: 1, type: 'skill', rarity: 'uncommon', icon: 'wing',
    ops: [{ selfStatus: 'haste', n: 2 }, { wax: 3 }], up: { ops: [{ selfStatus: 'haste', n: 3 }, { wax: 4 }] },
    flavor: 'Thin enough to see through, fast enough to matter.',
  },
  {
    id: 'royal-decree', name: 'Royal Decree', cost: 2, type: 'skill', rarity: 'uncommon', icon: 'crown',
    ops: [{ selfStatus: 'fervor', n: 3 }, { comb: 6 }], up: { ops: [{ selfStatus: 'fervor', n: 4 }, { comb: 8 }] },
    flavor: 'It is not a request. The comb hardens around it.',
  },
  {
    id: 'waxen-heart', name: 'Waxen Heart', cost: 2, type: 'skill', rarity: 'uncommon', icon: 'wax',
    ops: [{ heal: 6 }, { wax: 6 }, { selfStatus: 'barbs', n: 3 }], up: { ops: [{ heal: 9 }, { wax: 8 }, { selfStatus: 'barbs', n: 4 }] },
    flavor: 'It beats, slowly, and it does not forgive.',
  },
  {
    id: 'sting-for-sting', name: 'Sting for Sting', cost: 1, type: 'attack', rarity: 'uncommon', icon: 'barbs', target: true,
    ops: [{ hit: 8 }, { selfStatus: 'barbs', n: 2 }], up: { ops: [{ hit: 10 }, { selfStatus: 'barbs', n: 3 }] },
    flavor: 'Trade one for two, if you are quick.',
  },
  {
    id: 'queens-writ', name: "Queen's Writ", cost: 2, type: 'power', rarity: 'rare', icon: 'seal',
    ops: [{ power: 'waxThrone' }], up: { cost: 1, ops: [{ power: 'waxThrone' }] },
    flavor: 'Signed in wax, sealed in wax, enforced in wax.',
  },
  {
    id: 'thorn-crown', name: 'Thorn Crown', cost: 2, type: 'power', rarity: 'rare', icon: 'thorn',
    ops: [{ power: 'thornGarden' }], up: { cost: 1, ops: [{ power: 'thornGarden' }] },
    flavor: 'It grows into you a little each day.',
  },
  {
    id: 'grand-ripening', name: 'Grand Ripening', cost: 2, type: 'skill', rarity: 'rare', icon: 'jar',
    ops: [{ foeStatus: 'pollen', n: 4, all: true }, { multiply: 'pollen', all: true }], up: { cost: 1, ops: [{ foeStatus: 'pollen', n: 4, all: true }, { multiply: 'pollen', all: true }] },
    flavor: 'Everything in the frame comes due at once.',
  },
  {
    id: 'last-ward', name: 'Last Ward', cost: 2, type: 'skill', rarity: 'rare', icon: 'shield',
    ops: [{ wax: 20 }, { selfStatus: 'barbs', n: 6 }], up: { ops: [{ wax: 26 }, { selfStatus: 'barbs', n: 8 }] },
    flavor: 'The door holds. You hold the door.',
  },
  {
    id: 'fury-of-frame', name: 'Fury of the Frame', cost: 3, type: 'attack', rarity: 'rare', icon: 'swarm',
    ops: [{ hit: 7, all: true, times: 2 }], up: { ops: [{ hit: 9, all: true, times: 2 }] },
    flavor: 'The whole hive, twice.',
  },
  {
    id: 'honey-verdict', name: 'Honey Verdict', cost: 2, type: 'attack', rarity: 'rare', icon: 'crown', target: true,
    ops: [{ hit: 0, perHand: 7, drain: 8 }], up: { ops: [{ hit: 0, perHand: 9, drain: 10 }] },
    flavor: 'Everything still in your hands, and all of it sweet.',
  },
  {
    id: 'amber-tide', name: 'Amber Tide', cost: 1, type: 'skill', rarity: 'rare', icon: 'wax',
    ops: [{ waxFromComb: 1 }, { draw: 2 }], up: { ops: [{ waxFromComb: 1 }, { draw: 3 }] },
    flavor: 'The old wall runs, and you drink what it brings.',
  },
  {
    id: 'queens-supper', name: "Queen's Supper", cost: 2, type: 'skill', rarity: 'rare', icon: 'nectar', exhaust: true,
    ops: [{ heal: 12 }, { nectar: 2 }], up: { ops: [{ heal: 16 }, { nectar: 2 }] },
    flavor: 'One seat at the table. You are the meal or the guest.',
  },
  {
    id: 'stingstorm', name: 'Stingstorm', cost: 2, type: 'attack', rarity: 'rare', icon: 'sting',
    ops: [{ hit: 0, perFervor: 4, all: true }], up: { ops: [{ hit: 0, perFervor: 5, all: true }] },
    flavor: 'Every drop of anger, spread thin over everyone.',
  },
  {
    id: 'wax-wing', name: 'Wax Wing', cost: 1, type: 'skill', rarity: 'rare', icon: 'wing',
    ops: [{ draw: 3 }, { wax: 5 }], up: { ops: [{ draw: 4 }, { wax: 7 }] },
    flavor: 'Melt it onto your back and the air gets easier.',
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
  'grit-sting': 'winter', 'wax-shiv': 'winter', 'sting-and-run': 'summer', 'mend-bite': 'spring',
  'frame-knock': 'autumn', 'brood-swat': 'summer', 'honey-lance': 'summer', 'comb-sledge': 'autumn',
  'powder-kick': 'autumn', 'nurse-nip': 'spring', 'wax-guardian': 'winter', 'double-dip': 'spring',
  'wax-poultice': 'winter', 'pollen-sniff': 'summer', 'steady-wing': 'summer', 'combside-mend': 'spring',
  'amber-chip': 'autumn', barbshell: 'winter', thrift: 'spring', 'wax-penny': 'autumn',
  huddle: 'spring', 'sticky-wall': 'autumn', 'winter-bank': 'winter', 'nurse-hum': 'spring',
  'acid-dip': 'autumn', 'honey-thorns': 'winter', 'wax-lattice': 'winter', 'echo-chamber': 'autumn',
  'pollen-lance': 'summer', 'comb-bloom': 'spring', 'wax-armor': 'winter', 'furious-guard': 'summer',
  'drone-dance': 'summer', 'thick-honey': 'autumn', 'wax-echo': 'winter', 'stinger-sweep': 'summer',
  'nurse-cocoon': 'spring', 'barbed-crown': 'winter', 'amber-lance': 'autumn', 'swarm-tithe': 'summer',
  'glass-wing': 'spring', 'royal-decree': 'autumn', 'waxen-heart': 'winter', 'sting-for-sting': 'summer',
  'queens-writ': 'autumn', 'thorn-crown': 'winter', 'grand-ripening': 'spring', 'last-ward': 'winter',
  'fury-of-frame': 'summer', 'honey-verdict': 'autumn', 'amber-tide': 'autumn', 'queens-supper': 'spring',
  stingstorm: 'summer', 'wax-wing': 'winter',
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
  'sting-and-run': 0.4, 'wax-poultice': 0.45, 'pollen-sniff': 0.4, 'nurse-hum': 0.4,
  'echo-chamber': 0.45, 'thick-honey': 0.5, 'glass-wing': 0.5, 'wax-echo': 0.4,
  'stinger-sweep': 0.4, 'nurse-cocoon': 0.4, 'royal-decree': 0.4, 'waxen-heart': 0.4,
  'queens-writ': 0.45, 'thorn-crown': 0.4, 'last-ward': 0.4, 'wax-wing': 0.5,
  'amber-tide': 0.5, 'honey-verdict': 0.45,
};

// Cards that lay a strand on the weave: every third strand snaps into THE WEAVE BURST.
const WEAVE_OF = {
  'barb-jab': 1, 'twin-sting': 1, 'pollen-scatter': 1, 'pollen-dart': 1, 'swarm-rush': 1,
  'sting-duet': 1, 'wax-sling': 1, 'comb-cutter': 1, 'swarm-choir': 1, 'drone-hymn': 1,
  'frost-comb': 1, 'reaping-hook': 1, 'chorus-ward': 1,
  'grit-sting': 1, 'brood-swat': 1, 'honey-lance': 1, 'comb-sledge': 1, 'powder-kick': 1,
  'double-dip': 1, 'pollen-lance': 1, 'stinger-sweep': 1, 'barbed-crown': 1, 'sting-for-sting': 1,
  'fury-of-frame': 1, stingstorm: 1, 'wax-echo': 1, 'amber-lance': 1, 'drone-dance': 1,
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
