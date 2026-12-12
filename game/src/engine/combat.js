// The fight. One combat is a small state machine: your turn (nectar, hand, cards), the hive's turn
// (each foe resolves its intent), and the two end states. All card effects, statuses, block, Comb and
// the per-hit maths are resolved here so the UI can stay a pure view.

import { TUNING, STATUS_NAMES, SEASONS, WEAVE } from '../config.js';
import { resolveCard, cardDef } from '../content/cards.js';
import { relicMods } from '../content/relics.js';
import { enemyDef } from '../content/enemies.js';
import {
  makeStatus, addStatus, outgoingDamage, startOfTurn, decayTurn,
} from './status.js';

let uidCounter = 1;
export const nextUid = () => `u${uidCounter++}`;

export function makeEnemy(id, rng) {
  const def = enemyDef(id);
  const hp = rng ? rng.range(def.maxHp[0], def.maxHp[1]) : def.maxHp[1];
  return {
    key: id, id, name: def.name, art: def.art, kind: def.kind,
    hp, maxHp: hp, wax: 0, status: makeStatus(), alive: true,
    patternIndex: 0, pattern2Index: 0, intent: def.pattern[0], def,
  };
}

export function createCombat(run, foeIds, kind, rng) {
  const mods = relicMods(run);
  const combat = {
    run, kind, rng, mods,
    enemies: foeIds.map((id) => makeEnemy(id, rng)),
    hand: [], draw: [], discard: [], exhaust: [],
    powers: [],
    nectar: 0, wax: 0, comb: 0,
    maxComb: TUNING.combMax + (mods.maxComb ?? 0),
    turn: 0, phase: 'player',
    season: 0, honey: TUNING.honeyStart + (mods.startHoney ?? 0), forked: false, forkChoice: null,
    hearth: run.hearth ?? TUNING.hearthStart, maxHearth: TUNING.hearthMax, weave: 0,
    echoes: [], echoFired: 0,
    cardsPlayed: 0, attacksThisTurn: 0,
    feedback: [], turnBanner: '',
    player: { hp: run.hp, maxHp: run.maxHp, status: makeStatus() },
  };
  combat.handSize = TUNING.handSize + (mods.handSize ?? 0);
  combat.nectarMax = TUNING.nectar + (mods.energy ?? 0);

  combat.draw = run.deck.map((inst) => ({ ...inst }));
  combat.draw = rng ? rng.shuffle(combat.draw) : combat.draw;
  combat.player.status.fervor += mods.startFervor ?? 0;
  combat.player.status.barbs += mods.startBarbs ?? 0;
  combat.comb = Math.min(combat.maxComb, mods.startComb ?? 0);
  combat.wax = mods.startWax ?? 0;
  combat.honey += mods.startHoney ?? 0;
  combat.nectar = combat.nectarMax;

  for (const foe of combat.enemies) pickIntent(foe);
  drawCards(combat, combat.handSize);
  combat.turn = 1;
  pushFeedback(combat, 'player', `Turn 1`, 'note');
  return combat;
}

export const livingEnemies = (combat) => combat.enemies.filter((e) => e.alive);

export function pushFeedback(combat, target, text, type) {
  combat.feedback.push({ target, text, type, age: 0 });
}

export function drawCards(combat, n) {
  let drawn = 0;
  for (let i = 0; i < n; i += 1) {
    if (combat.hand.length >= TUNING.handMax) break;
    if (!combat.draw.length) {
      if (!combat.discard.length) break;
      combat.draw = combat.rng ? combat.rng.shuffle(combat.discard) : combat.discard.slice();
      combat.discard = [];
    }
    const card = combat.draw.pop();
    if (!card) break;
    combat.hand.push(card);
    drawn += 1;
  }
  return drawn;
}

function pickIntent(foe) {
  if (!foe.alive) return;
  const def = foe.def;
  const second = def.pattern2 && foe.hp <= foe.maxHp / 2;
  const pattern = second ? def.pattern2 : def.pattern;
  const index = second ? foe.pattern2Index : foe.patternIndex;
  foe.intent = pattern[index % pattern.length];
  foe.intentMove = def.moves[foe.intent];
}

function advanceIntent(foe) {
  const def = foe.def;
  const second = def.pattern2 && foe.hp <= foe.maxHp / 2;
  if (second) foe.pattern2Index += 1;
  else foe.patternIndex += 1;
  pickIntent(foe);
}

export function canPlay(combat, card) {
  const def = resolveCard(card);
  return combat.phase === 'player' && combat.nectar >= def.cost;
}

// ---------- damage plumbing ----------

function enemyHurt(combat, foe, amount, opts = {}) {
  if (!foe.alive) return 0;
  let dmg = amount;
  if (!opts.ignoreBlock) {
    const absorbed = Math.min(foe.wax, dmg);
    foe.wax -= absorbed;
    dmg -= absorbed;
  }
  foe.hp = Math.max(0, foe.hp - dmg);
  pushFeedback(combat, `e${combat.enemies.indexOf(foe)}`, `-${Math.max(0, dmg)}`, 'damage');
  if (foe.hp <= 0) killEnemy(combat, foe);
  return dmg;
}

function killEnemy(combat, foe) {
  if (!foe.alive) return;
  foe.alive = false;
  foe.intent = null;
  foe.intentMove = null;
  pushFeedback(combat, 'kill', `${foe.name} falls`, 'kill');
  if (combat.mods.combOnKill) combat.comb = Math.min(combat.maxComb, combat.comb + combat.mods.combOnKill);
  if (combat.mods.healOnKill) combat.player.hp = Math.min(combat.player.maxHp, combat.player.hp + combat.mods.healOnKill);
  if (combat.mods.drawOnKill) drawCards(combat, combat.mods.drawOnKill);
  if (!livingEnemies(combat).length) combat.phase = 'won';
}

export function hurtPlayer(combat, amount, opts = {}) {
  let dmg = Math.max(0, Math.round(amount));
  if (dmg <= 0) return 0;
  const fromWax = Math.min(combat.wax, dmg);
  combat.wax -= fromWax;
  dmg -= fromWax;
  const fromComb = Math.min(combat.comb, dmg);
  combat.comb -= fromComb;
  dmg -= fromComb;
  if (dmg > 0) combat.player.hp = Math.max(0, combat.player.hp - dmg);
  pushFeedback(combat, 'player', dmg > 0 ? `-${dmg}` : 'blocked', dmg > 0 ? 'damage' : 'block');
  if (combat.player.hp <= 0) combat.phase = 'lost';
  return dmg;
}

// ---------- card resolution ----------

export function playCard(combat, cardUid, targetIndex = 0) {
  if (combat.phase !== 'player') return false;
  const handIndex = combat.hand.findIndex((c) => c.uid === cardUid);
  if (handIndex < 0) return false;
  const card = combat.hand[handIndex];
  const def = resolveCard(card);
  if (combat.nectar < def.cost) return false;

  combat.nectar -= def.cost;
  const target = combat.enemies[targetIndex]?.alive ? combat.enemies[targetIndex] : livingEnemies(combat)[0];
  combat.hand.splice(handIndex, 1);

  // BLOOM: a card played in its own season does everything twice as hard.
  const blooms = def.season === SEASONS[combat.season].key;
  const mult = blooms ? 2 : 1;
  for (const op of def.ops) applyOp(combat, def, op, target, mult);
  if (blooms) pushFeedback(combat, 'player', `${def.name} blooms`, 'bloom');

  // ECHO: the card is sung again at the top of next turn, at a fraction of its strength.
  if (def.echo && combat.echoes.length < 5) {
    const nextSeason = SEASONS[(combat.season + 1) % SEASONS.length];
    const echoMult = def.echo * (def.season === nextSeason.key ? 2 : 1);
    combat.echoes.push({
      cardId: def.id, name: def.name, icon: def.icon, season: def.season,
      mult: echoMult, ops: JSON.parse(JSON.stringify(def.ops)), targetIndex,
    });
  }

  if (def.type === 'attack') combat.attacksThisTurn += 1;
  combat.cardsPlayed += 1;

  if (def.exhaust) combat.exhaust.push(card);
  else combat.discard.push(card);

  if (combat.enemies.length && !livingEnemies(combat).length) combat.phase = 'won';
  return true;
}

function attackDamageFor(combat, op) {
  let base = op.hit ?? 0;
  if (op.perComb) base += op.perComb * combat.comb;
  if (op.perFervor) base += op.perFervor * combat.player.status.fervor;
  if (op.perBarbs) base += op.perBarbs * combat.player.status.barbs;
  if (op.perHand) base += op.perHand * combat.hand.length;
  if (op.bonus && combat.comb >= op.bonus.gte) base += op.bonus.add;
  if (combat.mods.attackBonus) base += combat.mods.attackBonus;
  if (combat.attacksThisTurn === 0 && combat.mods.firstAttackBonus) base += combat.mods.firstAttackBonus;
  return base;
}

function applyOp(combat, def, op, target, mult = 1) {
  const player = combat.player;
  const scaled = (v) => Math.max(0, Math.round(v * mult));

  if ('hit' in op || op.perComb || op.perFervor || op.perBarbs || op.perHand) {
    const base = attackDamageFor(combat, op) * mult;
    const times = op.times ?? 1;
    const targets = op.all ? livingEnemies(combat) : (target && target.alive ? [target] : []);
    let dealt = 0;
    for (let i = 0; i < times; i += 1) {
      for (const foe of targets) {
        if (!foe.alive) continue;
        const raw = outgoingDamage(base, player, foe);
        dealt += enemyHurt(combat, foe, raw);
        if (foe.status.barbs > 0) {
          const thorns = outgoingDamage(foe.status.barbs, foe, player);
          if (thorns > 0) hurtPlayer(combat, thorns, { ignoreBlock: false });
        }
      }
    }
    if (op.drain) {
      const heal = Math.min(scaled(op.drain), dealt);
      player.hp = Math.min(player.maxHp, player.hp + heal);
      if (heal > 0) pushFeedback(combat, 'player', `+${heal}`, 'heal');
    }
    if (op.consumeComb) combat.comb = 0;
    if (op.consumeHalf) combat.comb = Math.floor(combat.comb / 2);
  }

  if (op.wax) {
    const gain = scaled(op.wax);
    combat.wax += gain;
    pushFeedback(combat, 'player', `+${gain} wax`, 'block');
  }
  if (op.waxFromComb) {
    const gain = scaled(Math.floor(combat.comb * op.waxFromComb));
    if (gain > 0) { combat.wax += gain; pushFeedback(combat, 'player', `+${gain} wax`, 'block'); }
  }
  if (op.comb) {
    const gain = scaled(op.comb);
    combat.comb = Math.min(combat.maxComb, combat.comb + gain);
    pushFeedback(combat, 'player', `+${gain} comb`, 'comb');
  }
  if (op.combFromWax) {
    const gain = Math.min(combat.wax, combat.maxComb - combat.comb);
    if (gain > 0) { combat.comb += gain; pushFeedback(combat, 'player', `+${gain} comb`, 'comb'); }
  }
  if (op.draw) drawCards(combat, op.draw);
  if (op.nectar) {
    combat.nectar += op.nectar;
    pushFeedback(combat, 'player', `+${op.nectar} nectar`, 'nectar');
  }
  if (op.heal) {
    const want = scaled(op.heal);
    const heal = Math.min(want, player.maxHp - player.hp);
    if (heal > 0) player.hp += heal;
    pushFeedback(combat, 'player', `+${want}`, 'heal');
  }
  if (op.selfDamage) {
    player.hp = Math.max(0, player.hp - op.selfDamage);
    pushFeedback(combat, 'player', `-${op.selfDamage}`, 'damage');
    if (player.hp <= 0) combat.phase = 'lost';
  }
  if (op.foeStatus) {
    const amount = scaled(op.foeStatus === 'pollen' ? op.n + (combat.mods.pollenHitAdd ?? 0) : op.n);
    const targets = op.all ? livingEnemies(combat) : (target && target.alive ? [target] : []);
    for (const foe of targets) {
      addStatus(foe, op.foeStatus, amount);
      pushFeedback(combat, `e${combat.enemies.indexOf(foe)}`, `${STATUS_NAMES[op.foeStatus]} +${amount}`, 'status');
    }
  }
  if (op.multiply === 'pollen') {
    const targets = op.all ? livingEnemies(combat) : (target && target.alive ? [target] : []);
    for (const foe of targets) {
      foe.status.pollen *= 2;
      pushFeedback(combat, `e${combat.enemies.indexOf(foe)}`, `Pollen x2`, 'status');
    }
  }
  if (op.selfStatus) {
    const amount = scaled(op.n);
    addStatus(player, op.selfStatus, amount);
    pushFeedback(combat, 'player', `${STATUS_NAMES[op.selfStatus]} +${amount}`, 'status');
  }
  if (op.power) {
    combat.powers.push(op.power);
    pushFeedback(combat, 'player', `Power: ${def.name}`, 'power');
  }
  if (op.weave) {
    combat.weave += op.weave;
    pushFeedback(combat, 'player', `+${op.weave} weave`, 'weave');
    while (combat.weave >= WEAVE.need) {
      combat.weave -= WEAVE.need;
      weaveBurst(combat);
    }
  }
}

// ---------- turn cycle ----------

// Three woven strands snap into one burst: the match-three payoff, resolved on the board not in a menu.
function weaveBurst(combat) {
  pushFeedback(combat, 'player', 'WEAVE BURST', 'weave');
  for (const foe of livingEnemies(combat)) {
    const raw = outgoingDamage(WEAVE.damage, combat.player, foe);
    enemyHurt(combat, foe, raw, { ignoreBlock: true });
  }
  combat.wax += WEAVE.wax;
  combat.nectar += 1;
  pushFeedback(combat, 'player', `+${WEAVE.wax} wax`, 'block');
}

// ---------- the larder: harvest now or ripen for four ----------

export function forkQuote(combat) {
  const winter = SEASONS[combat.season].key === 'winter';
  const after = Math.floor(combat.honey * TUNING.ripenMul);
  const rot = winter ? Math.floor(after * TUNING.winterRot) : 0;
  return {
    honey: combat.honey, banked: combat.honey, after, rot, net: after - rot, winter,
    heal: Math.floor(combat.honey / TUNING.honeyBankPerHeal),
  };
}

/** Bank the comb into the run score; the hive pays a little health for a full larder. */
export function harvest(combat) {
  if (combat.phase !== 'player' || combat.forked) return 0;
  const banked = combat.honey;
  combat.forked = true;
  combat.forkChoice = 'harvest';
  combat.honey = 0;
  combat.hearth = Math.min(combat.maxHearth, combat.hearth + TUNING.hearthPerHarvest);
  if (!banked) return 0;
  combat.run.score = (combat.run.score ?? 0) + banked;
  const heal = Math.floor(banked / TUNING.honeyBankPerHeal);
  if (heal > 0) {
    const real = Math.min(heal, combat.player.maxHp - combat.player.hp);
    if (real > 0) combat.player.hp += real;
    pushFeedback(combat, 'player', `+${banked} banked, +${real} HP`, 'honey');
  } else {
    pushFeedback(combat, 'player', `+${banked} banked`, 'honey');
  }
  return banked;
}

/** Let it ripen: ×4 now, but winter takes its cut off the top. */
export function ripen(combat) {
  if (combat.phase !== 'player' || combat.forked) return 0;
  const quote = forkQuote(combat);
  combat.forked = true;
  combat.forkChoice = 'ripen';
  combat.honey = quote.net;
  pushFeedback(combat, 'player', quote.winter ? `ripened ${quote.net}, rot ${quote.rot}` : `ripened to ${quote.net}`, 'honey');
  return quote.net;
}

/** The exact list of cards that will replay at the top of next turn. */
export function echoPreview(combat) {
  return combat.echoes.map((entry) => {
    let dmg = 0;
    let wax = 0;
    let comb = 0;
    for (const op of entry.ops) {
      if ('hit' in op) dmg += Math.round((op.hit ?? 0) * (op.times ?? 1) * entry.mult);
      if (op.wax) wax += Math.round(op.wax * entry.mult);
      if (op.comb) comb += Math.round(op.comb * entry.mult);
    }
    return { ...entry, dmg, wax, comb };
  });
}

function resolveEchoes(combat) {
  if (!combat.echoes.length) return;
  const queued = combat.echoes;
  combat.echoes = [];
  for (const entry of queued) {
    if (combat.phase !== 'player') break;
    const target = combat.enemies[entry.targetIndex]?.alive
      ? combat.enemies[entry.targetIndex]
      : livingEnemies(combat)[0];
    pushFeedback(combat, 'player', `Echo: ${entry.name}`, 'echo');
    const def = { id: entry.cardId, name: entry.name, ops: entry.ops };
    for (const op of entry.ops) applyOp(combat, def, op, target, entry.mult);
    combat.echoFired += 1;
  }
}

export function beginPlayerTurn(combat) {
  combat.turn += 1;
  combat.season = (combat.turn - 1) % SEASONS.length;
  combat.wax = 0;
  combat.nectar = combat.nectarMax;
  combat.forked = false;
  combat.forkChoice = null;
  combat.honey += TUNING.honeyYield + (combat.mods.honeyYield ?? 0);
  resolveEchoes(combat);
  if (combat.phase !== 'player') return;
  combat.attacksThisTurn = 0;
  const extra = combat.player.status.haste;
  if (extra > 0) combat.player.status.haste -= 1;

  for (const effect of startOfTurn(combat.player)) {
    if (effect.kind === 'pollen') pushFeedback(combat, 'player', `-${effect.amount} pollen`, 'damage');
    else if (effect.amount > 0) pushFeedback(combat, 'player', `+${effect.amount} nurse`, 'heal');
  }
  if (combat.player.hp <= 0) { combat.phase = 'lost'; return; }

  for (const power of combat.powers) {
    if (power === 'amberCrown') combat.nectar += 1;
    if (power === 'combGarden') combat.comb = Math.min(combat.maxComb, combat.comb + 2);
    if (power === 'queensGaze') combat.player.status.fervor += 1;
    if (power === 'waxThrone') combat.wax += 3;
    if (power === 'thornGarden') combat.player.status.barbs += 1;
    if (power === 'pollenEngine') {
      for (const foe of livingEnemies(combat)) addStatus(foe, 'pollen', 1);
    }
  }
  if (combat.mods.perTurnWax) combat.wax += combat.mods.perTurnWax;
  if (combat.mods.perTurnComb) combat.comb = Math.min(combat.maxComb, combat.comb + combat.mods.perTurnComb);
  if (combat.mods.perTurnNectar) combat.nectar += combat.mods.perTurnNectar;
  if (combat.mods.perTurnFervor) combat.player.status.fervor += combat.mods.perTurnFervor;
  const draw = combat.handSize + (combat.mods.perTurnDraw ?? 0) + extra;
  drawCards(combat, draw);
  combat.turnBanner = `Turn ${combat.turn} · ${SEASONS[combat.season].name}`;
}

export function endPlayerTurn(combat) {
  if (combat.phase !== 'player') return;
  // Ending the turn with the fork untouched banks the comb automatically: safe, but no ripening.
  if (!combat.forked) harvest(combat);
  combat.discard.push(...combat.hand);
  combat.hand = [];

  for (const foe of combat.enemies) {
    if (!foe.alive) continue;
    // last turn's shell falls away before it acts, so a defend intent protects it through YOUR turn
    foe.wax = 0;
    // what a foe's own turn does to itself first: pollen bites, nurse mends
    for (const effect of startOfTurn(foe)) {
      const idx = `e${combat.enemies.indexOf(foe)}`;
      if (effect.kind === 'pollen') pushFeedback(combat, idx, `-${effect.amount} pollen`, 'damage');
      else if (effect.amount > 0) pushFeedback(combat, idx, `+${effect.amount} nurse`, 'heal');
    }
    if (foe.hp <= 0) { killEnemy(combat, foe); continue; }

    const move = foe.def.moves[foe.intent];
    if (move) {
      if (move.wax) {
        foe.wax += move.wax;
        pushFeedback(combat, `e${combat.enemies.indexOf(foe)}`, `+${move.wax} wax`, 'block');
      }
      if (move.selfStatus) {
        for (const [key, n] of Object.entries(move.selfStatus)) addStatus(foe, key, n);
      }
      if (move.heal) {
        const heal = Math.min(move.heal, foe.maxHp - foe.hp);
        if (heal > 0) foe.hp += heal;
        pushFeedback(combat, `e${combat.enemies.indexOf(foe)}`, `+${heal}`, 'heal');
      }
      if (move.dmg) {
        const times = move.times ?? 1;
        for (let i = 0; i < times; i += 1) {
          if (combat.phase !== 'player') break;
          const raw = outgoingDamage(move.dmg, foe, combat.player);
          const dmg = Math.round(raw * (combat.mods.dmgTakenMul ?? 1));
          hurtPlayer(combat, dmg);
          if (combat.player.status.barbs > 0 && foe.alive) {
            const thorns = outgoingDamage(combat.player.status.barbs, combat.player, foe);
            enemyHurt(combat, foe, thorns, { ignoreBlock: true });
          }
        }
      }
      if (move.foeStatus) {
        for (const [key, n] of Object.entries(move.foeStatus)) {
          addStatus(combat.player, key, n);
          pushFeedback(combat, 'player', `${STATUS_NAMES[key]} +${n}`, 'status');
        }
      }
    }
    if (combat.phase !== 'player') break;
    decayTurn(foe);
    advanceIntent(foe);
  }

  decayTurn(combat.player);
  // The hearth burns down one for every turn the hive fights; harvesting is how you stoke it.
  if (combat.phase === 'player') {
    combat.hearth -= TUNING.hearthPerTurn;
    if (combat.hearth <= 0) {
      combat.hearth = 0;
      combat.phase = 'lost';
      combat.deathReason = 'THE HEARTH WENT OUT';
      pushFeedback(combat, 'player', 'THE HEARTH GOES OUT', 'damage');
      return;
    }
    beginPlayerTurn(combat);
  }
}

/** Run a whole fight to a result with a naive policy: useful for balancing and for staged shots. */
export function simulate(run, foeIds, kind, rng, maxTurns = 40) {
  const combat = createCombat(run, foeIds, kind, rng);
  let turns = 0;
  while (combat.phase === 'player' && turns < maxTurns) {
    turns += 1;
    let playable = combat.hand.filter((c) => canPlay(combat, c)).sort((a, b) => resolveCard(b).cost - resolveCard(a).cost);
    while (playable.length) {
      const card = playable[0];
      const targetIdx = combat.enemies.findIndex((e) => e.alive);
      playCard(combat, card.uid, Math.max(0, targetIdx));
      if (combat.phase !== 'player') break;
      playable = combat.hand.filter((c) => canPlay(combat, c));
    }
    if (combat.phase !== 'player') break;
    endPlayerTurn(combat);
  }
  run.hp = Math.max(1, combat.player.hp);
  return { phase: combat.phase, turns: combat.turn };
}

export const cardTypeLabel = (type) => ({ attack: 'Attack', skill: 'Skill', power: 'Power' }[type] ?? type);
export const deckInstance = (id, upgraded = false) => ({ uid: nextUid(), id: cardDef(id).id, upgraded });
