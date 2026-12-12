// The shell: canvas, input, and the walk between screens. Everything about fights, cards and the map
// lives in the engine; everything about what a room looks like lives in ui/. This file only routes.

import { W, H, TUNING } from './config.js';
import { resolveCard } from './content/cards.js';
import { RELICS, relicMods } from './content/relics.js';
import {
  newRun, enterRoom, completeRoom, rollCardChoices, deckCard, addRelic,
  heal, restHealAmount, eventContext, upgradeCard, removeCard, stokeHearth,
} from './engine/run.js';
import { createCombat, playCard, endPlayerTurn, canPlay, pushFeedback, harvest, ripen } from './engine/combat.js';
import { drawCombat, combatLayout } from './ui/drawCombat.js';
import { drawMap, mapLayout } from './ui/drawMap.js';
import {
  drawTitle, drawReward, drawMarket, drawRest, drawEvent, drawEnd, drawDeck,
  titleLayout, rewardLayout, marketLayout, restLayout, eventLayout, deckLayout, endLayout,
} from './ui/drawScreens.js';
import { updateFeedback } from './ui/fx.js';
import { stageShot } from './shots.js';
import { initAudio, sfx, toggleMute, isMuted } from './audio.js';

const params = new URLSearchParams(window.location.search);
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W;
canvas.height = H;

const RANDOM_SEED = () => Math.random().toString(36).slice(2, 10);

const state = {
  t: 0,
  screen: 'title',
  run: null,
  combat: null,
  combatRoom: null,
  layout: null,
  overlay: null,
  overlayLayout: null,
  deckPage: 0,
  deckMode: 'view',
  overlayBase: null,
  event: null,
  eventResult: '',
  restDone: false,
  restHeal: 0,
  selectedTarget: 0,
  shot: params.get('shot'),
  winTimer: 0,
  loseTimer: 0,
  rewardGiven: false,
  castFx: null,
  ui: {
    hoverCard: null, hoverEndTurn: false, hoverStart: false, hoverReward: -1,
    hoverSkip: false, hoverMarketCard: -1, hoverMarketRelic: -1, hoverRemove: false,
    hoverLeave: false, hoverHeal: false, hoverUpgrade: false, hoverChoice: -1,
    hoverAgain: false, hoverClose: false, hoverNode: null, hoverFork: null,
  },
};

// ---------------------------------------------------------------- screen plumbing

function resetHover() {
  Object.assign(state.ui, {
    hoverCard: null, hoverEndTurn: false, hoverStart: false, hoverReward: -1,
    hoverSkip: false, hoverMarketCard: -1, hoverMarketRelic: -1, hoverRemove: false,
    hoverLeave: false, hoverHeal: false, hoverUpgrade: false, hoverChoice: -1,
    hoverAgain: false, hoverClose: false, hoverNode: null, hoverFork: null,
  });
}

function syncLayout() {
  switch (state.screen) {
    case 'combat': state.layout = combatLayout(state.combat); break;
    case 'map': state.layout = mapLayout(state.run); break;
    case 'reward': state.layout = rewardLayout(state.run); break;
    case 'market': state.layout = marketLayout(state.run); break;
    case 'rest': state.layout = restLayout(); break;
    case 'event': state.layout = eventLayout(state.event); break;
    case 'victory':
    case 'defeat': state.layout = endLayout(); break;
    default: state.layout = titleLayout(); break;
  }
  state.overlayLayout = state.overlay ? deckLayout(state.run, state.deckPage) : null;
}

function setScreen(screen) {
  state.screen = screen;
  resetHover();
  syncLayout();
}

function startRun() {
  const seed = params.get('seed') || RANDOM_SEED();
  state.run = newRun(seed);
  state.combat = null;
  state.combatRoom = null;
  state.overlay = null;
  state.eventResult = '';
  state.rewardGiven = false;
  setScreen('map');
  sfx('map');
}

function goMap() {
  state.combat = null;
  state.combatRoom = null;
  state.overlay = null;
  setScreen('map');
  sfx('map');
}

function startCombat(room) {
  state.combat = createCombat(state.run, room.foes, room.kind, state.run.rng);
  state.combatRoom = room;
  state.selectedTarget = 0;
  state.rewardGiven = false;
  state.winTimer = 0;
  state.loseTimer = 0;
  setScreen('combat');
  sfx('turn');
}

function enterNode(nodeId) {
  if (!state.run.available.includes(nodeId)) return;
  const room = enterRoom(state.run, nodeId);
  if (!room) return;
  sfx('click');
  if (room.kind === 'market') {
    setScreen('market');
  } else if (room.kind === 'rest') {
    state.restDone = false;
    state.restHeal = restHealAmount(state.run);
    setScreen('rest');
  } else if (room.kind === 'drift') {
    state.event = room.event;
    state.eventResult = '';
    setScreen('event');
  } else {
    startCombat(room);
  }
}

function grantRelic() {
  const { run, combatRoom } = state;
  const pool = combatRoom?.boss ? ['rare', 'boss'] : combatRoom?.kind === 'elite' ? ['uncommon', 'rare'] : ['common', 'common', 'uncommon'];
  const owned = new Set(run.relics);
  for (let attempt = 0; attempt < 12; attempt += 1) {
    const rarity = run.rng.pick(pool);
    const options = run.rng.shuffle(RELICS.filter((r) => r.rarity === rarity && !owned.has(r.id)));
    if (options.length) return addRelic(run, options[0].id) ? options[0].id : null;
  }
  return null;
}

function openReward() {
  const { run, combat, combatRoom } = state;
  const mods = relicMods(run);
  const fightHeal = mods.fightHeal ?? 0;
  run.hp = Math.max(1, Math.min(run.maxHp, combat.player.hp + fightHeal));
  run.hearth = combat.hearth;
  run.score += combat.honey;
  const gold = Math.round((combatRoom.gold ?? 0) * mods.goldMul);
  run.gold += gold;
  run.kills += combat.enemies.length;
  const relic = grantRelic();
  const cards = rollCardChoices(run, combatRoom.kind === 'elite' || combatRoom.boss, TUNING.cardRewardCount + (mods.cardRewardPlus ?? 0));
  run.reward = { gold, cards, relic, boss: combatRoom.boss };
  state.rewardGiven = true;
  setScreen('reward');
  sfx('gold');
}

function finishRoom() {
  const { run } = state;
  run.reward = null;
  const result = completeRoom(run);
  if (result.won) {
    run.outcome = 'victory';
    setScreen('victory');
    sfx('win');
    return;
  }
  goMap();
}

function pickReward(index) {
  const reward = state.run.reward;
  if (!reward) return;
  const def = reward.cards[index];
  if (!def) return;
  deckCard(state.run, def.id);
  sfx('card');
  finishRoom();
}

// ---------------------------------------------------------------- market / rest / events

function buyMarketCard(index) {
  const shop = state.run.shop;
  const entry = shop?.cards[index];
  if (!entry || entry.sold || state.run.gold < entry.price) return sfx('deny');
  state.run.gold -= entry.price;
  entry.sold = true;
  deckCard(state.run, entry.card.id);
  sfx('gold');
}

function buyMarketRelic(index) {
  const shop = state.run.shop;
  const entry = shop?.relics[index];
  if (!entry || entry.sold || state.run.gold < entry.price) return sfx('deny');
  state.run.gold -= entry.price;
  entry.sold = true;
  addRelic(state.run, entry.relic.id);
  sfx('gold');
}

function beginRemove() {
  const shop = state.run.shop;
  if (!shop || shop.removed) return;
  if (state.run.gold < shop.removePrice || state.run.deck.length <= 5) return sfx('deny');
  state.overlay = 'remove';
  state.overlayBase = 'market';
  state.deckPage = 0;
  syncLayout();
}

function beginUpgrade() {
  state.overlay = 'upgrade';
  state.overlayBase = 'rest';
  state.deckPage = 0;
  syncLayout();
}

function closeOverlay() {
  state.overlay = null;
  state.overlayBase = null;
  state.overlayLayout = null;
  syncLayout();
}

function chooseOverlayCard(card) {
  if (state.overlay === 'remove') {
    const shop = state.run.shop;
    if (!removeCard(state.run, card.uid)) return sfx('deny');
    state.run.gold -= shop.removePrice;
    shop.removed = true;
    sfx('hit');
    closeOverlay();
  } else if (state.overlay === 'upgrade') {
    if (!upgradeCard(state.run, card.uid)) return sfx('deny');
    state.restDone = true;
    sfx('heal');
    closeOverlay();
  }
}

function chooseEvent(index) {
  if (state.eventResult) return;
  const choice = state.event?.choices?.[index];
  if (!choice) return;
  const result = choice.apply(eventContext(state.run));
  state.eventResult = result || 'The hive moves on.';
  sfx('click');
  if (state.run.hp <= 0) {
    state.run.outcome = 'defeat';
    setScreen('defeat');
  }
}

// ---------------------------------------------------------------- input

function toCanvas(ev) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((ev.clientX - rect.left) / rect.width) * W,
    y: ((ev.clientY - rect.top) / rect.height) * H,
  };
}

const inRect = (p, r) => r && p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;

function cardAt(p, slots) {
  for (let i = slots.length - 1; i >= 0; i -= 1) {
    const s = slots[i];
    const r = s.rect ?? { x: s.x, y: s.y, w: 150, h: 212 };
    if (inRect(p, r)) return s;
  }
  return null;
}

function foeAt(p, layout) {
  if (!layout?.foes) return null;
  for (const foe of layout.foes) {
    if (Math.abs(p.x - foe.x) < 74 * foe.scale && p.y > foe.y - 160 * foe.scale && p.y < foe.y + 46) return foe;
  }
  return null;
}

canvas.addEventListener('pointermove', (ev) => {
  const p = toCanvas(ev);
  resetHover();
  let pointer = false;

  if (state.overlay && state.overlayLayout) {
    const slot = cardAt(p, state.overlayLayout.cards.map((s) => s.rect));
    if (slot) pointer = true;
    state.ui.hoverClose = inRect(p, state.overlayLayout.close);
    if (state.ui.hoverClose) pointer = true;
    canvas.style.cursor = pointer ? 'pointer' : 'default';
    return;
  }

  switch (state.screen) {
    case 'combat': {
      state.ui.hoverEndTurn = inRect(p, state.layout.endTurn);
      state.ui.hoverFork = null;
      if (state.combat.phase === 'player' && !state.combat.forked) {
        if (inRect(p, state.layout.fork.harvest)) state.ui.hoverFork = 'harvest';
        else if (inRect(p, state.layout.fork.ripen)) state.ui.hoverFork = 'ripen';
      }
      const card = cardAt(p, state.layout.hand);
      state.ui.hoverCard = card ? card.card.uid : null;
      pointer = Boolean(card) || state.ui.hoverEndTurn || Boolean(state.ui.hoverFork) || Boolean(foeAt(p, state.layout));
      if (card) state.ui.hoverCardSlot = card;
      break;
    }
    case 'title':
      state.ui.hoverStart = inRect(p, state.layout.start);
      pointer = true;
      break;
    case 'reward':
      state.layout.cards.forEach((slot) => {
        if (inRect(p, slot.rect)) state.ui.hoverReward = slot.index;
      });
      state.ui.hoverSkip = inRect(p, state.layout.skip);
      pointer = state.ui.hoverReward >= 0 || state.ui.hoverSkip;
      break;
    case 'market':
      state.layout.cards.forEach((slot) => {
        if (inRect(p, slot.rect)) state.ui.hoverMarketCard = slot.index;
      });
      state.layout.relics.forEach((slot) => {
        if (inRect(p, slot.rect)) state.ui.hoverMarketRelic = slot.index;
      });
      state.ui.hoverRemove = inRect(p, state.layout.remove);
      state.ui.hoverLeave = inRect(p, state.layout.leave);
      pointer = state.ui.hoverMarketCard >= 0 || state.ui.hoverMarketRelic >= 0 || state.ui.hoverRemove || state.ui.hoverLeave;
      break;
    case 'rest':
      state.ui.hoverHeal = inRect(p, state.layout.heal);
      state.ui.hoverUpgrade = inRect(p, state.layout.upgrade);
      state.ui.hoverLeave = inRect(p, state.layout.leave);
      pointer = state.ui.hoverHeal || state.ui.hoverUpgrade || state.ui.hoverLeave;
      break;
    case 'event':
      state.layout.choices.forEach((slot) => {
        if (!state.eventResult && inRect(p, slot.rect)) state.ui.hoverChoice = slot.index;
      });
      state.ui.hoverLeave = inRect(p, state.layout.leave);
      pointer = state.ui.hoverChoice >= 0 || (state.eventResult && state.ui.hoverLeave);
      break;
    case 'map': {
      const node = state.layout.nodes.find((n) => Math.hypot(p.x - n.x, p.y - n.y) < 34);
      state.ui.hoverNode = node && state.run.available.includes(node.node.id) ? node.node.id : null;
      pointer = Boolean(state.ui.hoverNode);
      break;
    }
    case 'victory':
    case 'defeat':
      state.ui.hoverAgain = inRect(p, state.layout.again);
      pointer = state.ui.hoverAgain;
      break;
    default: break;
  }
  canvas.style.cursor = pointer ? 'pointer' : 'default';
});

canvas.addEventListener('pointerdown', () => {
  initAudio();
});

canvas.addEventListener('pointerup', (ev) => {
  const p = toCanvas(ev);
  initAudio();

  if (state.overlay && state.overlayLayout) {
    if (inRect(p, state.overlayLayout.close)) return closeOverlay();
    const slot = cardAt(p, state.overlayLayout.cards.map((s) => s.rect));
    if (slot) chooseOverlayCard(slot.card);
    return;
  }

  switch (state.screen) {
    case 'title':
      startRun();
      break;
    case 'combat': {
      const foe = foeAt(p, state.layout);
      if (foe) {
        state.selectedTarget = foe.index;
        sfx('click');
        return;
      }
      if (state.combat.phase === 'player') {
        if (!state.combat.forked && inRect(p, state.layout.fork.harvest)) {
          harvest(state.combat);
          sfx('gold');
          syncLayout();
          return;
        }
        if (!state.combat.forked && inRect(p, state.layout.fork.ripen)) {
          ripen(state.combat);
          sfx('gold');
          syncLayout();
          return;
        }
      }
      if (inRect(p, state.layout.endTurn)) {
        if (state.combat.phase === 'player') {
          endPlayerTurn(state.combat);
          sfx('turn');
        }
        return;
      }
      const slot = cardAt(p, state.layout.hand);
      if (slot) {
        if (!canPlay(state.combat, slot.card)) {
          pushFeedback(state.combat, 'player', 'not enough nectar', 'note');
          sfx('deny');
          return;
        }
        const castDef = resolveCard(slot.card);
        playCard(state.combat, slot.card.uid, state.selectedTarget);
        state.selectedTarget = state.combat.enemies[state.selectedTarget]?.alive ? state.selectedTarget : 0;
        const foePos = state.layout.foes.find((f) => f.index === state.selectedTarget) ?? state.layout.foes[0];
        state.castFx = {
          x: slot.x + 75, y: slot.y + 70,
          tx: foePos ? foePos.x : 700, ty: foePos ? foePos.y - 40 : 300,
          age: 0, attack: castDef.type === 'attack',
        };
        syncLayout();
        sfx(castDef.type === 'attack' ? 'hit' : 'card');
      }
      break;
    }
    case 'map': {
      const node = state.layout.nodes.find((n) => Math.hypot(p.x - n.x, p.y - n.y) < 34);
      if (node && state.run.available.includes(node.node.id)) enterNode(node.node.id);
      break;
    }
    case 'reward':
      if (state.ui.hoverSkip) finishRoom();
      else if (state.ui.hoverReward >= 0) pickReward(state.ui.hoverReward);
      break;
    case 'market':
      if (state.ui.hoverMarketCard >= 0) buyMarketCard(state.ui.hoverMarketCard);
      else if (state.ui.hoverMarketRelic >= 0) buyMarketRelic(state.ui.hoverMarketRelic);
      else if (state.ui.hoverRemove) beginRemove();
      else if (state.ui.hoverLeave) finishRoom();
      break;
    case 'rest':
      if (state.ui.hoverHeal && !state.restDone) {
        heal(state.run, state.restHeal);
        stokeHearth(state.run, TUNING.hearthRest);
        state.restDone = true;
        sfx('heal');
      } else if (state.ui.hoverUpgrade && !state.restDone) {
        stokeHearth(state.run, 2);
        beginUpgrade();
      } else if (state.ui.hoverLeave) {
        finishRoom();
      }
      break;
    case 'event':
      if (state.eventResult) {
        if (state.ui.hoverLeave) finishRoom();
      } else if (state.ui.hoverChoice >= 0) {
        chooseEvent(state.ui.hoverChoice);
        resetHover();
      }
      break;
    case 'victory':
    case 'defeat':
      if (state.ui.hoverAgain) startRun();
      break;
    default: break;
  }
});

canvas.addEventListener('pointerleave', () => resetHover());

window.addEventListener('keydown', (ev) => {
  initAudio();
  const key = ev.key;
  if (key === 'm' || key === 'M') {
    toggleMute();
    return;
  }
  if (state.overlay) {
    if (key === 'Escape' || key === 'd' || key === 'D') closeOverlay();
    else if (key === 'ArrowRight') { state.deckPage = Math.min(state.overlayLayout.pages - 1, state.deckPage + 1); syncLayout(); }
    else if (key === 'ArrowLeft') { state.deckPage = Math.max(0, state.deckPage - 1); syncLayout(); }
    return;
  }
  if (key === 'd' || key === 'D') {
    if (['map', 'combat', 'reward', 'market', 'rest'].includes(state.screen)) {
      state.overlay = 'view';
      state.deckPage = 0;
      syncLayout();
    }
    return;
  }
  if (key === 'Escape') return;

  if (state.screen === 'title' && (key === 'Enter' || key === ' ')) return startRun();
  if ((state.screen === 'victory' || state.screen === 'defeat') && (key === 'Enter' || key === ' ')) return startRun();

  if (state.screen === 'combat') {
    if (key === ' ') { endPlayerTurn(state.combat); sfx('turn'); return; }
    if (key >= '1' && key <= '9') {
      const slot = state.layout.hand[Number(key) - 1];
      if (slot && canPlay(state.combat, slot.card)) {
        playCard(state.combat, slot.card.uid, state.selectedTarget);
        syncLayout();
        sfx('card');
      } else if (slot) sfx('deny');
      return;
    }
    if (key === 'ArrowLeft' || key === 'ArrowRight') {
      const alive = state.combat.enemies.map((e, i) => ({ e, i })).filter(({ e }) => e.alive);
      if (alive.length > 1) {
        const at = alive.findIndex(({ i }) => i === state.selectedTarget);
        const next = (at + (key === 'ArrowRight' ? 1 : alive.length - 1)) % alive.length;
        state.selectedTarget = alive[next].i;
        sfx('click');
      }
    }
    return;
  }

  if (state.screen === 'combat' && state.combat.phase === 'player' && !state.combat.forked) {
    if (key === 'h') { harvest(state.combat); sfx('gold'); syncLayout(); return; }
    if (key === 'r') { ripen(state.combat); sfx('gold'); syncLayout(); return; }
  }
  if (state.screen === 'reward' && key >= '1' && key <= '3') return pickReward(Number(key) - 1);
  if (state.screen === 'reward' && key === 's') return finishRoom();
  if (state.screen === 'event' && key >= '1' && key <= '9') return chooseEvent(Number(key) - 1);
  if ((state.screen === 'rest' || state.screen === 'market') && key === ' ') return finishRoom();
});

// ---------------------------------------------------------------- update

function update(dt) {
  state.t += dt;
  if (state.screen === 'combat' && state.combat) {
    const combat = state.combat;
    updateFeedback(combat, state.shot ? 0 : dt);
    if (state.castFx) {
      state.castFx.age += state.shot ? 0 : dt;
      if (state.castFx.age > 0.45) state.castFx = null;
    }
    if (combat.phase === 'won' && !state.rewardGiven) {
      state.winTimer += dt;
      if (state.winTimer > 0.7) openReward();
    } else if (combat.phase === 'lost') {
      state.loseTimer += dt;
      if (state.loseTimer > 1.1) {
        state.run.hp = 0;
        state.run.hearth = combat.hearth;
        state.run.deathReason = combat.deathReason ?? 'THE HIVE FELL SILENT';
        state.run.outcome = 'defeat';
        setScreen('defeat');
        sfx('lose');
      }
    }
  }
}

// ---------------------------------------------------------------- render

function render() {
  ctx.clearRect(0, 0, W, H);
  if (!state.run) {
    state.run = newRun('honeywright');
  }
  switch (state.screen) {
    case 'title': drawTitle(ctx, state); break;
    case 'combat': drawCombat(ctx, state); break;
    case 'map': drawMap(ctx, state); break;
    case 'reward': drawReward(ctx, state); break;
    case 'market': drawMarket(ctx, state); break;
    case 'rest': drawRest(ctx, state); break;
    case 'event': drawEvent(ctx, state); break;
    case 'deck': break;
    case 'victory':
    case 'defeat': drawEnd(ctx, { ...state, victory: state.screen === 'victory' }); break;
    default: drawTitle(ctx, state); break;
  }
  if (state.overlay) {
    state.overlayLayout = deckLayout(state.run, state.deckPage);
    drawDeck(ctx, { ...state, page: state.deckPage, layout: state.overlayLayout });
  }
  if (isMuted()) {
    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.font = '10px monospace';
    ctx.fillStyle = '#e8c79a';
    ctx.textAlign = 'right';
    ctx.fillText('MUTED (M)', W - 12, H - 10);
    ctx.restore();
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  render();
  requestAnimationFrame(frame);
}

// ---------------------------------------------------------------- boot

function fit() {
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.style.width = `${Math.floor(W * scale)}px`;
  canvas.style.height = `${Math.floor(H * scale)}px`;
}
window.addEventListener('resize', fit);
fit();

if (state.shot) {
  const staged = stageShot(state.shot);
  if (staged) Object.assign(state, staged);
  syncLayout();
  state.ui = state.ui || {};
} else {
  syncLayout();
}

requestAnimationFrame((now) => {
  last = now;
  update(0);
  render();
  window.__shotReady = true;
  requestAnimationFrame(frame);
});

// keep a handle for the screenshot driver and debugging
window.__game = { state, startRun, syncLayout };
