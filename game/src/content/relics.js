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
    text: 'Gain 1 Nectar and draw 1 extra card each turn; heal 2 less after fights.',
    flavor: 'The wing of a moth that never landed.',
  },
];

export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));
export const relicDef = (id) => RELIC_BY_ID[id] ?? RELICS[0];

/** Sum every relic modifier of a run into one flat object. */
export function relicMods(run) {
  const out = {};
  for (const id of run.relics) {
    const def = relicDef(id);
    for (const [key, value] of Object.entries(def.mods ?? {})) {
      if (typeof value === 'number' && value > 1 && ['goldMul', 'dmgTakenMul'].includes(key)) {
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
