// Boot + input. Owns the app state, delegates every click and key
// to the engine, re-renders, and drains damage floaters onto the DOM.
// Screenshot modes (?shot=cover|map|boss|reward&seed=…) build real
// mid-run states through the same engine the player uses.

import {
  applyEvent, buyShopCard, buyShopPotion, buyShopRelic, endTurn, enterNode,
  leaveToMap, livingEnemies, newRun, playCard, reachable, restHeal,
  restUpgrade, shopRemove, startCombat, takeRewardCard, usePotion,
} from './engine.js';
import {
  combatHtml, deckPickHtml, endHtml, eventHtml, mapHtml, rewardHtml,
  restHtml, shopHtml, titleHtml,
} from './ui.js';
import { isMuted, sfx, startDrone, toggleMute } from './audio.js';

const app = {
  run: null, target: 0, ascension: 0,
  seed: String(Math.floor(Math.random() * 900000) + 100000),
  deckMode: null, deckReturn: null,
};
const root = document.getElementById('app');
const fxLayer = document.getElementById('fx');

function render() {
  const run = app.run;
  if (!run) { root.innerHTML = titleHtml(app); return; }
  if (app.deckMode) { root.innerHTML = deckPickHtml(run, app); drainFloaters(); return; }
  const views = {
    map: () => mapHtml(run),
    combat: () => combatHtml(run, app),
    reward: () => rewardHtml(run),
    shop: () => shopHtml(run),
    rest: () => restHtml(run),
    event: () => eventHtml(run),
    victory: () => endHtml(run, true),
    gameover: () => endHtml(run, false),
  };
  root.innerHTML = (views[run.screen] ?? views.map)();
  drainFloaters();
}

function drainFloaters() {
  const run = app.run;
  if (!run) return;
  for (const f of run.floaters.splice(0)) {
    const anchor = f.who === 'player'
      ? root.querySelector('.playerline') ?? root.querySelector('.topbar')
      : document.getElementById(`foe-${f.who}`);
    if (!anchor) continue;
    const box = anchor.getBoundingClientRect();
    const el = document.createElement('div');
    el.className = `floater ${f.kind}`;
    el.textContent = f.text;
    el.style.left = `${box.left + box.width / 2 - 24 + (Math.random() * 36 - 18)}px`;
    el.style.top = `${box.top + 26}px`;
    fxLayer.appendChild(el);
    setTimeout(() => el.remove(), 1200);
    if (f.kind === 'hurt') { root.classList.remove('shake'); void root.offsetWidth; root.classList.add('shake'); }
  }
}

function firstLivingTarget() {
  const enemies = app.run?.combat?.enemies ?? [];
  const idx = enemies.findIndex((e) => !e.dead);
  app.target = idx >= 0 ? idx : 0;
}

function startRun(clsId) {
  app.run = newRun(clsId, app.seed, app.ascension);
  app.deckMode = null;
  firstLivingTarget();
  startDrone();
  sfx.reward();
  render();
}

const actions = {
  start: (el) => startRun(el.dataset.cls),
  asc: (el) => { app.ascension = Number(el.dataset.i); sfx.click(); render(); },
  reseed: () => { app.seed = String(Math.floor(Math.random() * 900000) + 100000); render(); },
  again: () => { app.run = null; app.seed = String(Math.floor(Math.random() * 900000) + 100000); render(); },
  mute: () => { toggleMute(); render(); },
  help: () => { app.run = null; render(); },
  node: (el) => {
    if (enterNode(app.run, el.dataset.id)) { firstLivingTarget(); sfx.click(); }
    render();
  },
  target: (el) => { app.target = Number(el.dataset.i); sfx.click(); render(); },
  card: (el) => {
    const before = app.run.hp;
    if (playCard(app.run, Number(el.dataset.i), app.target)) {
      sfx.card(); sfx.hit();
      if (app.run.hp < before) sfx.hurt();
      firstLivingTargetKeep();
    }
    render();
  },
  endturn: () => {
    const before = app.run.hp;
    endTurn(app.run);
    sfx.turn();
    if (app.run.hp < before) sfx.hurt();
    if (app.run.screen === 'reward') sfx.reward();
    if (app.run.screen === 'gameover') sfx.death();
    firstLivingTargetKeep();
    render();
  },
  potion: (el) => { if (usePotion(app.run, Number(el.dataset.i), app.target)) sfx.coin(); render(); },
  'reward-card': (el) => { takeRewardCard(app.run, el.dataset.id); sfx.coin(); render(); },
  'reward-skip': () => { takeRewardCard(app.run, null); render(); },
  'shop-card': (el) => { if (buyShopCard(app.run, Number(el.dataset.i))) sfx.coin(); render(); },
  'shop-relic': () => { if (buyShopRelic(app.run)) sfx.reward(); render(); },
  'shop-potion': () => { if (buyShopPotion(app.run)) sfx.coin(); render(); },
  'shop-remove': () => { app.deckMode = 'remove'; render(); },
  leave: () => { leaveToMap(app.run); render(); },
  'rest-heal': () => { restHeal(app.run); sfx.reward(); render(); },
  'rest-upgrade': () => { app.deckMode = 'upgrade'; render(); },
  event: (el) => { applyEvent(app.run, Number(el.dataset.i)); sfx.click(); render(); },
  deck: () => { app.deckMode = 'view'; render(); },
  'deck-close': () => { app.deckMode = null; render(); },
  'deck-pick': (el) => {
    const idx = Number(el.dataset.i);
    if (app.deckMode === 'upgrade') restUpgrade(app.run, idx);
    else if (app.deckMode === 'remove') shopRemove(app.run, idx);
    app.deckMode = null;
    sfx.coin();
    render();
  },
};

function firstLivingTargetKeep() {
  const enemies = app.run?.combat?.enemies ?? [];
  if (!enemies[app.target] || enemies[app.target].dead) firstLivingTarget();
}

root.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el || el.disabled) return;
  const fn = actions[el.dataset.action];
  if (fn) fn(el);
});

window.addEventListener('keydown', (event) => {
  const run = app.run;
  const key = event.key.toLowerCase();
  if (key === 'm') { toggleMute(); return; }
  if (!run) {
    if (key === '1') startRun('knight');
    if (key === '2') startRun('alchemist');
    if (key === '3') startRun('oracle');
    return;
  }
  if (app.deckMode) { if (key === 'escape' || key === 'd') { app.deckMode = null; render(); } return; }
  if (key === 'd') { app.deckMode = 'view'; render(); return; }
  if (key === 'h') { app.run = null; render(); return; }
  if (run.screen !== 'combat') return;
  if (key === 'e' || key === 'enter' || key === ' ') {
    event.preventDefault();
    actions.endturn();
  } else if (/^[1-9]$/.test(key)) {
    const idx = Number(key) - 1;
    if (run.combat.hand[idx]) actions.card({ dataset: { i: String(idx) } });
  } else if (key === 'arrowright' || key === 'arrowleft') {
    const living = livingEnemies(run);
    if (!living.length) return;
    const dir = key === 'arrowright' ? 1 : -1;
    let next = app.target;
    for (let step = 0; step < run.combat.enemies.length; step++) {
      next = (next + dir + run.combat.enemies.length) % run.combat.enemies.length;
      if (!run.combat.enemies[next].dead) break;
    }
    app.target = next;
    render();
  }
});

// ---------- screenshot / test states ----------
function shotState(kind, seed) {
  app.seed = seed;
  if (kind === 'map') {
    app.run = newRun('alchemist', seed, 1);
    app.run.relics.push('brass-key', 'ember-flask');
    app.run.potions.push('heal', 'fire');
    app.run.gold = 214; app.run.hp = 52; app.run.floor = 2;
    // walk two rows so the road behind and ahead both show
    let node = reachable(app.run)[0];
    app.run.at = node.id; node.done = true;
    node = reachable(app.run)[0];
    app.run.at = node.id; node.done = true;
    app.run.screen = 'map';
  } else if (kind === 'boss') {
    app.run = newRun('oracle', seed, 0);
    app.run.act = 2; app.run.floor = 19; app.run.hp = 47; app.run.maxHp = 76; app.run.gold = 168;
    app.run.relics.push('hourglass', 'blood-ruby', 'silk-cloak', 'phoenix-ash');
    app.run.potions.push('energy', 'draw');
    for (const id of ['glass-wave', 'moon-tide', 'foresight', 'echo-strike', 'still-pool']) {
      app.run.deck.push({ uid: 9000 + app.run.deck.length, id, up: true });
    }
    startCombat(app.run, 'boss');
    app.run.combat.enemies[0].hp = Math.round(app.run.combat.enemies[0].maxHp * 0.62);
    app.run.combat.enemies[0].vuln = 2;
    app.run.combat.block = 11; app.run.combat.str = 2; app.run.combat.insight = 1;
  } else if (kind === 'reward') {
    app.run = newRun('knight', seed, 0);
    app.run.floor = 5; app.run.hp = 58; app.run.gold = 187;
    app.run.relics.push('war-drum');
    app.run.reward = {
      kind: 'elite', gold: 63, cards: ['sunfall', 'aegis-rite', 'reckoning'],
      relic: { glyph: '⏳', name: 'Cracked Hourglass', text: 'Gain 1 Energy on turn 1 of each combat.' },
      potion: { glyph: '💣', name: 'Ember Bomb' }, nextAct: false,
    };
    app.run.relics.push('hourglass');
    app.run.screen = 'reward';
  } else { // cover: a rich mid-combat moment, deck/hand/energy/intents all visible
    app.run = newRun('knight', seed, 0);
    app.run.floor = 4; app.run.hp = 63; app.run.gold = 142;
    app.run.relics.push('war-drum', 'ember-flask', 'brass-key');
    app.run.potions.push('heal', 'fire', 'energy');
    for (const id of ['ember-arc', 'kindled-rage', 'reckoning', 'shatterpoint', 'iron-stance']) {
      app.run.deck.push({ uid: 8000 + app.run.deck.length, id, up: id === 'ember-arc' });
    }
    startCombat(app.run, 'combat');
    // guarantee a readable hand for the cover shot
    const want = ['ember-arc', 'bulwark', 'kindled-rage', 'cleave-strike', 'oathbound'];
    app.run.combat.hand = want.map((id, i) => ({ uid: 7000 + i, id, up: id === 'ember-arc' }));
    app.run.combat.energy = 3;
    app.run.combat.block = 6;
    if (app.run.combat.enemies[0]) app.run.combat.enemies[0].vuln = 2;
    if (app.run.combat.enemies[1]) app.run.combat.enemies[1].poison = 4;
  }
  firstLivingTarget();
  render();
}

const params = new URLSearchParams(location.search);
if (params.get('shot')) shotState(params.get('shot'), params.get('seed') ?? '20261212');
else if (params.get('seed')) { app.seed = params.get('seed'); render(); }
else render();

window.__gloam = { app, startRun, render, isMuted };
