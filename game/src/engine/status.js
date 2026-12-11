// Statuses are the shared vocabulary of the fight. Every actor (you, each foe) has the same bag, and
// these functions are the only place that adds, ticks or decays one, so the rules stay in one place.
//   fervor  +1 damage per hit, lasts the whole fight
//   pollen  takes N damage at the start of its turn, then N drops by 1
//   cracked +50% damage taken, N turns
//   waxed   -25% damage dealt, N turns
//   barbs   deals N damage back to anything that hits it, lasts the fight
//   nurse   heals N at the start of its turn, then N drops by 1
//   haste   draws N extra cards at the start of its turn, then N drops by 1

export const STATUS_ORDER = ['fervor', 'pollen', 'cracked', 'waxed', 'barbs', 'nurse', 'haste'];
const DECAYING = ['cracked', 'waxed'];

export function makeStatus() {
  return { fervor: 0, pollen: 0, cracked: 0, waxed: 0, barbs: 0, nurse: 0, haste: 0 };
}

export function addStatus(actor, key, amount) {
  if (!(key in actor.status)) return 0;
  actor.status[key] = Math.max(0, actor.status[key] + amount);
  return actor.status[key];
}

/** Damage one actor deals after its own buffs and the target's cracks. */
export function outgoingDamage(base, attacker, target) {
  let dmg = base + attacker.status.fervor;
  if (attacker.status.waxed > 0) dmg *= 0.75;
  if (target.status.cracked > 0) dmg *= 1.5;
  return Math.max(0, Math.round(dmg));
}

/** Start-of-turn effects that belong to the actor whose turn is beginning. */
export function startOfTurn(actor) {
  const events = [];
  if (actor.status.pollen > 0) {
    const bite = actor.status.pollen;
    actor.hp -= bite;
    actor.status.pollen -= 1;
    events.push({ kind: 'pollen', actor, amount: bite });
  }
  if (actor.status.nurse > 0) {
    const heal = Math.min(actor.status.nurse, actor.maxHp - actor.hp);
    if (heal > 0) actor.hp += heal;
    actor.status.nurse -= 1;
    events.push({ kind: 'nurse', actor, amount: heal });
  }
  return events;
}

/** End of an actor's turn: only the timed statuses fall away. */
export function decayTurn(actor) {
  for (const key of DECAYING) {
    if (actor.status[key] > 0) actor.status[key] -= 1;
  }
}

export function statusChips(actor) {
  return STATUS_ORDER.filter((key) => actor.status[key] > 0).map((key) => ({ key, n: actor.status[key] }));
}
