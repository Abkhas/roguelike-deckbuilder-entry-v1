// Relics are passive rules the run keeps for good. Each one is a bag of modifiers the combat and run
// engines fold in at known moments, so a relic never needs its own code path.
// Modifier keys the engines understand:
//   energy, handSize, maxComb, goldMul, shopDiscount, cardRewardPlus, restHealBonus
//   startWax, startComb, startFervor, startBarbs, startNectar
//   perTurnWax, perTurnComb, perTurnNectar, perTurnDraw, perTurnFervor
//   attackBonus, firstAttackBonus, pollenHitAdd, combOnKill, healOnKill, drawOnKill
//   fightHeal, dmgTakenMul

export const RELICS = [
  {
    id: 'thimble-cup', name: 'Thimble Cup', rarity: 'common', icon: 'cup',
    mods: { energy: 1 },
    text: 'Gain 1 additional Nectar each turn.',
    flavor: 'It holds exactly one more sip than it should.',
  },
  {
    id: 'wax-dipper', name: 'Wax Dipper', rarity: 'common', icon: 'wax',
    mods: { startWax: 8 },
    text: 'Start each fight with 8 Wax.',
    flavor: 'Still warm from whoever held it last.',
  },
  {
    id: 'honey-jar', name: 'Honey Jar', rarity: 'common', icon: 'jar',
    mods: { maxComb: 15 },
    text: 'Your Comb can hold 15 more.',
    flavor: 'Tall, sealed, and heavier than it looks.',
  },
  {
    id: 'pollen-sachet', name: 'Pollen Sachet', rarity: 'common', icon: 'pollen',
    mods: { pollenHitAdd: 1 },
    text: 'Whenever you apply Pollen, apply 1 more.',
    flavor: 'Do not open it indoors.',
  },
  {
    id: 'workers-strap', name: "Worker's Strap", rarity: 'common', icon: 'strap',
    mods: { drawOnKill: 1 },
    text: 'Whenever a foe dies, draw 1 card.',
    flavor: 'Worn thin by a hundred useful hands.',
  },
  {
    id: 'comb-chisel', name: 'Comb Chisel', rarity: 'common', icon: 'chisel',
    mods: { combOnKill: 2 },
    text: 'Whenever a foe dies, gain 2 Comb.',
    flavor: 'Salvage is a kind of hunting.',
  },
  {
    id: 'bent-spoon', name: 'Bent Spoon', rarity: 'common', icon: 'spoon',
    mods: { goldMul: 1.25 },
    text: 'Gain 25% more gold from fights.',
    flavor: 'It still scoops, mostly.',
  },
  {
    id: 'nurses-kit', name: "Nurse's Kit", rarity: 'common', icon: 'kit',
    mods: { fightHeal: 4 },
    text: 'Heal 4 HP after each fight.',
    flavor: 'Everything in here is sticky and clean.',
  },
  {
    id: 'amber-bead', name: 'Amber Bead', rarity: 'common', icon: 'bead',
    mods: { startComb: 6 },
    text: 'Start each fight with 6 Comb.',
    flavor: 'A single drop of tree, older than the hive.',
  },
  {
    id: 'barbs-charm', name: 'Barbs Charm', rarity: 'common', icon: 'barbs',
    mods: { startBarbs: 3 },
    text: 'Start each fight with 3 Barbs.',
    flavor: 'A knot of stingers on a leather cord.',
  },
  {
    id: 'old-hive-key', name: 'Old Hive Key', rarity: 'uncommon', icon: 'key',
    mods: { cardRewardPlus: 1 },
    text: 'Card rewards offer 1 extra choice.',
    flavor: 'The lock it fitted was sealed over long ago.',
  },
  {
    id: 'candle-stub', name: 'Candle Stub', rarity: 'uncommon', icon: 'candle',
    mods: { perTurnWax: 2 },
    text: 'Gain 2 Wax at the start of each turn.',
    flavor: 'Someone kept the dark off the comb.',
  },
  {
    id: 'royal-jelly-jar', name: 'Royal Jelly Jar', rarity: 'uncommon', icon: 'jar',
    mods: { restHealBonus: 15 },
    text: 'Resting heals 15 more.',
    flavor: 'Thick, golden, and reserved for the crown.',
  },
  {
    id: 'chitin-plate', name: 'Chitin Plate', rarity: 'uncommon', icon: 'plate',
    mods: { dmgTakenMul: 0.88 },
    text: 'Take 12% less damage from all sources.',
    flavor: 'Oil it. It squeaks otherwise.',
  },
  {
    id: 'pumice-stone', name: 'Pumice Stone', rarity: 'uncommon', icon: 'stone',
    mods: { attackBonus: 2 },
    text: 'Your attacks deal 2 more damage per hit.',
    flavor: 'Rubbed on the stinger before a fight.',
  },
  {
    id: 'merchants-seal', name: "Merchant's Seal", rarity: 'uncommon', icon: 'seal',
    mods: { shopDiscount: 0.8 },
    text: 'Market prices are 20% lower.',
    flavor: 'She will still overcharge you. Less.',
  },
  {
    id: 'drone-bell', name: 'Drone Bell', rarity: 'rare', icon: 'bell',
    mods: { perTurnDraw: 1 },
    text: 'Draw 1 additional card each turn.',
    flavor: 'Ring it once and the whole hive answers.',
  },
  {
    id: 'queens-sigil', name: "Queen's Sigil", rarity: 'rare', icon: 'crown',
    mods: { startFervor: 2 },
    text: 'Start each fight with 2 Fervor.',
    flavor: 'Her mark, pressed into wax while it was hot.',
  },
  {
    id: 'wax-tablet', name: 'Wax Tablet', rarity: 'rare', icon: 'tablet',
    mods: { handSize: 1 },
    text: 'Draw 1 more card in your opening hand.',
    flavor: 'Notes from the last worker who tried this.',
  },
  {
    id: 'great-frame', name: 'Great Frame', rarity: 'rare', icon: 'comb',
    mods: { maxComb: 20, startComb: 10 },
    text: 'Start each fight with 10 Comb; your Comb can hold 20 more.',
    flavor: 'A piece of the ceiling, cut to carry.',
  },
  {
    id: 'queens-thorn', name: "Queen's Thorn", rarity: 'boss', icon: 'thorn',
    mods: { energy: 1, dmgTakenMul: 1.15, startBarbs: 2 },
    text: 'Gain 1 Nectar each turn, but take 15% more damage.',
    flavor: 'Taken from her crown. It still hates you.',
  },
  {
    id: 'lastwing', name: 'Lastwing', rarity: 'boss', icon: 'wing',
    mods: { perTurnNectar: 1, handSize: 1, fightHeal: -2 },
    text: 'Gain 1 Nectar and draw 1 extra card each turn; lose 2 HP after each fight.',
    flavor: 'The wing of a moth that never landed.',
  },

  // ---- more of the frame: relics found deeper in the comb ----
  {
    id: 'glaze-brush', name: 'Glaze Brush', rarity: 'common', icon: 'chisel',
    mods: { startWax: 4, startBarbs: 1 },
    text: 'Start each fight with 4 Wax and 1 Barbs.',
    flavor: 'One coat is enough, usually.',
  },
  {
    id: 'sugar-cube', name: 'Sugar Cube', rarity: 'common', icon: 'bead',
    mods: { maxHp: 8 },
    text: 'Gain 8 max HP.',
    flavor: 'A treat that keeps you standing.',
  },
  {
    id: 'wax-seal', name: 'Wax Seal', rarity: 'common', icon: 'seal',
    mods: { firstAttackBonus: 3 },
    text: 'Your first attack each turn deals 3 more damage.',
    flavor: 'Break it open and the fight has already started.',
  },
  {
    id: 'nectar-spoon', name: 'Nectar Spoon', rarity: 'common', icon: 'spoon',
    mods: { perTurnDraw: 1, handSize: -1 },
    text: 'Draw 1 extra card each turn, but your opening hand is 1 smaller.',
    flavor: 'Short handle. Long reach.',
  },
  {
    id: 'honeycomb-shard', name: 'Honeycomb Shard', rarity: 'common', icon: 'comb',
    mods: { startComb: 4, maxComb: 5 },
    text: 'Start each fight with 4 Comb; your Comb can hold 5 more.',
    flavor: 'Still hexagonal, if you squint.',
  },
  {
    id: 'waxen-bandage', name: 'Waxen Bandage', rarity: 'common', icon: 'kit',
    mods: { restHealBonus: 8 },
    text: 'Resting heals 8 more.',
    flavor: 'Peel it off and the cut goes with it.',
  },
  {
    id: 'drone-chorus', name: 'Drone Chorus', rarity: 'uncommon', icon: 'bell',
    mods: { perTurnFervor: 1 },
    text: 'Gain 1 Fervor at the start of each turn.',
    flavor: 'A low hum that gets into your sting.',
  },
  {
    id: 'wax-mirror', name: 'Wax Mirror', rarity: 'uncommon', icon: 'tablet',
    mods: { dmgTakenMul: 0.92 },
    text: 'Take 8% less damage from all sources.',
    flavor: 'It shows you a softer hit than the one coming.',
  },
  {
    id: 'jelly-vial', name: 'Jelly Vial', rarity: 'uncommon', icon: 'cup',
    mods: { healOnKill: 2 },
    text: 'Whenever a foe dies, heal 2 HP.',
    flavor: 'One swallow for every one you outlive.',
  },
  {
    id: 'amber-lens', name: 'Amber Lens', rarity: 'uncommon', icon: 'bead',
    mods: { attackBonus: 1, firstAttackBonus: 2 },
    text: 'Your attacks deal 1 more damage; the first each turn deals 2 more.',
    flavor: 'Everything looks bigger through it. Everything is.',
  },
  {
    id: 'thorn-wreath', name: 'Thorn Wreath', rarity: 'uncommon', icon: 'thorn',
    mods: { startBarbs: 2, perTurnWax: 1 },
    text: 'Start each fight with 2 Barbs; gain 1 Wax each turn.',
    flavor: 'Worn on the head, where the wax is thinnest.',
  },
  {
    id: 'waxen-hourglass', name: 'Waxen Hourglass', rarity: 'uncommon', icon: 'candle',
    mods: { perTurnWax: 1, perTurnComb: 1 },
    text: 'Gain 1 Wax and 1 Comb at the start of each turn.',
    flavor: 'The sand is wax. It still runs.',
  },
  {
    id: 'crown-fragment', name: 'Crown Fragment', rarity: 'rare', icon: 'crown',
    mods: { perTurnNectar: 1 },
    text: 'Gain 1 Nectar at the start of each turn.',
    flavor: 'A shard of the old crown, still warm.',
  },
  {
    id: 'honeyed-heart', name: 'Honeyed Heart', rarity: 'rare', icon: 'jar',
    mods: { maxHp: 15, restHealBonus: 10 },
    text: 'Gain 15 max HP; resting heals 10 more.',
    flavor: 'It beats slow and sweet.',
  },
];

export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));
export const relicDef = (id) => RELIC_BY_ID[id] ?? RELICS[0];

/** Sum every relic modifier of a run into one flat object. */
const MULTIPLIER_MODS = new Set(['goldMul', 'dmgTakenMul']);

export function relicMods(run) {
  const out = {};
  for (const id of run.relics) {
    const def = relicDef(id);
    for (const [key, value] of Object.entries(def.mods ?? {})) {
      if (typeof value === 'number' && MULTIPLIER_MODS.has(key)) {
        out[key] = (out[key] ?? 1) * value;
      } else {
        out[key] = (out[key] ?? 0) + value;
      }
    }
  }
  if (!out.goldMul) out.goldMul = 1;
  if (!out.dmgTakenMul) out.dmgTakenMul = 1;
  return out;
}
