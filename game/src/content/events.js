// Drift nodes: a small room where the hive makes you an offer. Each choice is applied through a
// context of run helpers, so an event cannot reach into state the rest of the game does not own.

export const EVENTS = [
  {
    id: 'drowned-larder',
    title: 'The Drowned Larder',
    art: 'jar',
    body: 'A honey store has burst its seal. The floor is an inch deep in amber and something is still moving under it, slow and patient.',
    choices: [
      {
        label: 'Reach in',
        detail: 'Lose 8 HP. Gain 45 gold.',
        apply: (c) => { c.damage(8); c.gold(45); return 'You come up with a fistful of coins and a numb arm.'; },
      },
      {
        label: 'Skim the surface',
        detail: 'Gain 20 gold and heal 5.',
        apply: (c) => { c.gold(20); c.heal(5); return 'What floated was worth something after all.'; },
      },
      {
        label: 'Leave it sealed',
        detail: 'Nothing happens.',
        apply: () => 'You let the larder keep its secret.',
      },
    ],
  },
  {
    id: 'wax-scribe',
    title: 'The Wax Scribe',
    art: 'tablet',
    body: 'An old worker sits pressing letters into a tablet with the tip of one claw. She does not look up.',
    choices: [
      {
        label: 'Pay for a lesson',
        detail: 'Pay 35 gold. Upgrade a random card.',
        apply: (c) => (c.pay(35) ? (c.upgradeRandom(), 'She fixes one of your cards without asking which.') : 'You cannot afford her time.'),
      },
      {
        label: 'Copy her work',
        detail: 'Add a copy of a random uncommon card.',
        apply: (c) => { c.addRandomCard('uncommon'); return 'The plate she was using is now in your satchel.'; },
      },
    ],
  },
  {
    id: 'broken-honeyfall',
    title: 'The Broken Honeyfall',
    art: 'crack',
    body: 'A crack in the frame has been running for a hundred years. The light coming through it is warm and wrong.',
    choices: [
      {
        label: 'Warm yourself',
        detail: 'Heal 18 HP.',
        apply: (c) => { c.heal(18); return 'You stand in it until your wings stop shaking.'; },
      },
      {
        label: 'Widen the crack',
        detail: 'Gain a random rare card. Lose 10 HP.',
        apply: (c) => { c.addRandomCard('rare'); c.damage(10); return 'The frame screams. Something useful falls out.'; },
      },
    ],
  },
  {
    id: 'larval-choir',
    title: 'The Larval Choir',
    art: 'pollen',
    body: 'Grubs in a nursery cell are humming the same note, over and over. It gets under your shell.',
    choices: [
      {
        label: 'Hum along',
        detail: 'Gain 2 Fervor at the start of every fight (adds a relic).',
        apply: (c) => { c.addRelic('queens-sigil'); return 'You will hear it in every fight now.'; },
      },
      {
        label: 'Feed the choir',
        detail: 'Pay 25 gold. Gain 12 max HP.',
        apply: (c) => (c.pay(25) ? (c.maxHp(12), 'They eat well. So do you, later.') : 'They will not sing for free.'),
      },
    ],
  },
  {
    id: 'empty-throne',
    title: 'The Empty Throne',
    art: 'crown',
    body: 'A cell at the top of a comb, swept clean, with a ring pressed into the wax where something large used to sit.',
    choices: [
      {
        label: 'Sit in it',
        detail: 'Lose 6 max HP. Gain a boss relic.',
        apply: (c) => { c.maxHp(-6); c.addRelic(c.randomRelic('boss')); return 'The ring fits. That is the worrying part.'; },
      },
      {
        label: 'Sweep it out',
        detail: 'Gain 60 gold.',
        apply: (c) => { c.gold(60); return 'The dust is worth more than the throne.'; },
      },
      {
        label: 'Leave without turning around',
        detail: 'Remove a card from your deck.',
        apply: (c) => { c.removeCard(); return 'You drop the heaviest thing you were carrying.'; },
      },
    ],
  },
  {
    id: 'glass-market',
    title: 'The Glass Market',
    art: 'jar',
    body: 'A moth trader unfolds a cloth of shining things, none of them food, all of them for sale.',
    choices: [
      {
        label: 'Buy the mirror',
        detail: 'Pay 50 gold. Gain a random relic.',
        apply: (c) => (c.pay(50) ? (c.addRelic(c.randomRelic('common')), 'It is not a mirror. It is a comb frame seen at an angle.') : 'She folds the cloth back up.'),
      },
      {
        label: 'Trade a memory',
        detail: 'Lose a random card. Gain 40 gold.',
        apply: (c) => { c.removeCard(); c.gold(40); return 'You cannot remember why you carried it anyway.'; },
      },
    ],
  },
  {
    id: 'winter-census',
    title: 'The Winter Census',
    art: 'tablet',
    body: 'A clerk with frost on her mandibles is counting every cell that will be sealed before the cold. She has not counted you yet.',
    choices: [
      {
        label: 'Give a false number',
        detail: 'Gain 35 gold. Lose 4 HP.',
        apply: (c) => { c.gold(35); c.damage(4); return 'She writes it down without looking up. The cold does not check.'; },
      },
      {
        label: 'Ask for the count',
        detail: 'Upgrade a random card.',
        apply: (c) => { c.upgradeRandom(); return 'She tells you which of your habits will not survive the winter.'; },
      },
      {
        label: 'Count yourself',
        detail: 'Heal 10 HP.',
        apply: (c) => { c.heal(10); return 'You come out of the ledger one warmer body than you went in.'; },
      },
    ],
  },
  {
    id: 'thawed-larder',
    title: 'The Thawed Larder',
    art: 'jar',
    body: 'A winter store has opened itself early. The honey inside has turned to something with a skin on it.',
    choices: [
      {
        label: 'Skim the sweet part',
        detail: 'Heal 12 HP.',
        apply: (c) => { c.heal(12); return 'Sweet enough. You do not ask what the skin was.'; },
      },
      {
        label: 'Bottle the rot',
        detail: 'Gain a random rare card. Lose 7 HP.',
        apply: (c) => { c.addRandomCard('rare'); c.damage(7); return 'The rot is useful if you keep it away from your own comb.'; },
      },
    ],
  },
  {
    id: 'echo-well',
    title: 'The Echo Well',
    art: 'bell',
    body: 'A shaft in the floor answers everything you say, a moment late and a little wrong.',
    choices: [
      {
        label: 'Sing into it',
        detail: 'Gain a random uncommon card.',
        apply: (c) => { c.addRandomCard('uncommon'); return 'It sings back a verse you did not know you knew.'; },
      },
      {
        label: 'Drop a coin',
        detail: 'Pay 20 gold. Gain 45 gold.',
        apply: (c) => (c.pay(20) ? (c.gold(45), 'The well returns your coin with interest and no explanation.') : 'The well is not a charity.'),
      },
    ],
  },
  {
    id: 'wax-orchard',
    title: 'The Wax Orchard',
    art: 'nurse',
    body: 'Trees of poured wax stand in rows, each one holding a single preserved bloom. The gardener is long gone.',
    choices: [
      {
        label: 'Take a bloom',
        detail: 'Gain a random card. Lose 5 HP.',
        apply: (c) => { c.addRandomCard(); c.damage(5); return 'The branch cracks like a knuckle as you pull.'; },
      },
      {
        label: 'Rest under the rows',
        detail: 'Heal 14 HP.',
        apply: (c) => { c.heal(14); return 'Nothing here wants anything from you. It is a rare feeling.'; },
      },
      {
        label: 'Burn the orchard',
        detail: 'Gain 70 gold.',
        apply: (c) => { c.gold(70); return 'Wax sells well when it is scarce.'; },
      },
    ],
  },
  {
    id: 'drone-deserter',
    title: 'The Drone Deserter',
    art: 'wing',
    body: 'A soldier sits with her back to the frame, wings folded wrong, watching a crack of daylight.',
    choices: [
      {
        label: 'Sit with her',
        detail: 'Heal 8 HP. Gain 15 gold.',
        apply: (c) => { c.heal(8); c.gold(15); return 'She gives you what she has and asks for nothing. It is not much.'; },
      },
      {
        label: 'Take her place',
        detail: 'Gain a random relic.',
        apply: (c) => { c.addRelic(c.randomRelic('common')); return 'Her kit fits. The frame does not ask where she went.'; },
      },
    ],
  },
  {
    id: 'comb-of-mirrors',
    title: 'The Comb of Mirrors',
    art: 'crack',
    body: 'The walls of this cell are polished amber. Every angle shows you arriving from somewhere else.',
    choices: [
      {
        label: 'Look for the crown',
        detail: 'Lose 9 HP. Gain 55 gold.',
        apply: (c) => { c.damage(9); c.gold(55); return 'You see it, and it sees you, and something is paid for the looking.'; },
      },
      {
        label: 'Study your own frame',
        detail: 'Upgrade a random card.',
        apply: (c) => { c.upgradeRandom(); return 'You find a seam you have been carrying since the first cell.'; },
      },
    ],
  },
  {
    id: 'last-honey',
    title: 'The Last Honey',
    art: 'cup',
    body: 'One cup of the old amber, kept in a locked cell. The lock is wax. The key is wax. Everything is waiting.',
    choices: [
      {
        label: 'Drink it',
        detail: 'Gain 15 max HP.',
        apply: (c) => { c.maxHp(15); return 'You feel the frame widen around you.'; },
      },
      {
        label: 'Sell it',
        detail: 'Gain 90 gold.',
        apply: (c) => { c.gold(90); return 'A collector pays without tasting. Wise.'; },
      },
      {
        label: 'Leave it for the queen',
        detail: 'Gain a boss relic.',
        apply: (c) => { c.addRelic(c.randomRelic('boss')); return 'The crown remembers a gift, even from a thief.'; },
      },
    ],
  },
  {
    id: 'molt-pit',
    title: 'The Molt Pit',
    art: 'wing',
    body: 'The floor of this cell is a drift of old shells, some of them still warm, some of them still moving.',
    choices: [
      {
        label: 'Take a shell',
        detail: 'Gain Wax equal to 15 at the start of every fight (adds a relic).',
        apply: (c) => { c.addRelic('chitin-plate'); return 'It does not fit. It will do.'; },
      },
      {
        label: 'Search the drift',
        detail: 'Gain 40 gold. Lose 6 HP.',
        apply: (c) => { c.damage(6); c.gold(40); return 'Something in the drift was using the coins as a nest.'; },
      },
    ],
  },
  {
    id: 'road-of-combs',
    title: 'The Road of Combs',
    art: 'comb',
    body: 'The path ahead is paved with the crowns of old frames, each one stamped with a queen who did not last.',
    choices: [
      {
        label: 'Walk the crowns',
        detail: 'Gain 50 gold. Lose 5 max HP.',
        apply: (c) => { c.gold(50); c.maxHp(-5); return 'You arrive at the far side lighter and richer.'; },
      },
      {
        label: 'Take one for your own',
        detail: 'Remove a card from your deck.',
        apply: (c) => { c.removeCard(); return 'You leave one of your old habits on the road behind you.'; },
      },
      {
        label: 'Step around them',
        detail: 'Heal 6 HP.',
        apply: (c) => { c.heal(6); return 'The old queens do not mind being avoided.'; },
      },
    ],
  },
  {
    id: 'keepers-bell',
    title: 'The Keeper\u2019s Bell',
    art: 'bell',
    body: 'A brass bell hangs in a cell with no door. Its clapper is a finger of old wax, and the floor beneath it is worn smooth by waiting.',
    choices: [
      {
        label: 'Ring it once',
        detail: 'Stoke the hearth by 4.',
        apply: (c) => { c.hearth(4); return 'The note runs down the comb and the cold pulls back from your cell.'; },
      },
      {
        label: 'Crack it for brass',
        detail: 'Gain 80 gold. Lose 4 HP.',
        apply: (c) => { c.gold(80); c.damage(4); return 'The bell splits cleanly. Something in the wall stops ringing.'; },
      },
      {
        label: 'Sit beneath it',
        detail: 'Heal 9 HP.',
        apply: (c) => { c.heal(9); return 'You rest in a silence that feels kept for you.'; },
      },
    ],
  },
];

/** Distinct events, drawn from the pool so one run rarely repeats one. */
export function pickEvents(rng, count) {
  const pool = rng.shuffle(EVENTS);
  return pool.slice(0, count);
}

export const eventById = (id) => EVENTS.find((e) => e.id === id);
