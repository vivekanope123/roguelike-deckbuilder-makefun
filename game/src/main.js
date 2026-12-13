// Boot + input. Owns the app state, delegates every click and key
// to the engine, re-renders, and drains damage floaters onto the DOM.
// Screenshot modes (?shot=cover|map|boss|reward&seed=…) build real
// mid-run states through the same engine the player uses.

import {
  applyEvent, buyShopCard, buyShopPotion, buyShopRelic, endTurn, enterNode, genMap,
  leaveToMap, livingEnemies, newRun, playCard, reachable, restHeal,
  restUpgrade, shopRemove, startCombat, takeRewardCard, usePotion,
} from './engine.js';
import {
  combatHtml, deckPickHtml, endHtml, eventHtml, mapHtml, rewardHtml,
  restHtml, shopHtml, titleHtml,
} from './ui.js';
import { isMuted, sfx, startDrone, toggleMute } from './audio.js';
import { ACTS, RELIC_BY_ID } from './foes.js';

// Run history survives between visits (best effort: storage may be
// unavailable on some hosts, the game plays the same without it).
function loadHistory() {
  try { return JSON.parse(localStorage.getItem('gloamspire-history') ?? '[]'); }
  catch { return []; }
}
function recordHistory(run, won) {
  const s = run.stats;
  const score = run.floor * 100 + s.kills * 25 + s.damage + (won ? 2000 : 0) + run.hp * 5;
  app.history.unshift({
    won, cls: run.cls.name, floor: run.floor + 1, score,
    chain: s.bestChain ?? 0, seed: run.seed, at: new Date().toISOString().slice(0, 10),
  });
  app.history = app.history.slice(0, 12);
  try { localStorage.setItem('gloamspire-history', JSON.stringify(app.history)); } catch { /* play on */ }
}
export function dailySeed(date = new Date()) {
  return `daily-${date.toISOString().slice(0, 10)}`;
}

const app = {
  run: null, target: 0, ascension: 0, daily: false, recorded: false,
  seed: String(Math.floor(Math.random() * 900000) + 100000),
  deckMode: null, deckReturn: null, history: loadHistory(),
};
const root = document.getElementById('app');
const fxLayer = document.getElementById('fx');

function render() {
  const run = app.run;
  if (!run) { root.innerHTML = titleHtml(app); return; }
  if ((run.screen === 'victory' || run.screen === 'gameover') && !app.recorded) {
    app.recorded = true;
    recordHistory(run, run.screen === 'victory');
  }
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
  app.recorded = false;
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
  reseed: () => { app.daily = false; app.seed = String(Math.floor(Math.random() * 900000) + 100000); render(); },
  daily: () => { app.daily = true; app.seed = dailySeed(); sfx.click(); render(); },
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
// Each state is built through the real engine, then dressed to a dense
// mid-run moment: full hand, statuses, chain, relics, intents showing.
function shotFoe(run, def, hpFrac, extra = {}) {
  const foe = {
    key: `${def.id}-shot`, def, name: def.name, glyph: def.glyph, hue: def.hue,
    hp: Math.round(def.hp * hpFrac), maxHp: def.hp, block: 0,
    str: 0, vuln: 0, weak: 0, poison: 0, moveIdx: 0,
    intent: def.moves[0], dmgScale: 1, ...extra,
  };
  return foe;
}
function shotHand(run, ids) {
  run.combat.hand = ids.map(([id, up], i) => ({ uid: 7000 + i, id, up: !!up }));
}
function shotState(kind, seed) {
  app.seed = seed;
  if (kind === 'map') {
    app.run = newRun('alchemist', seed, 1);
    app.run.act = 1; app.run.floor = 8; app.run.hp = 51; app.run.gold = 214;
    app.run.relics.push('brass-key', 'ember-flask', 'metronome');
    app.run.potions.push('heal', 'fire', 'tempo');
    for (const id of ['acid-rain', 'venom-crescendo', 'thorn-metronome', 'encore', 'duet-of-bells']) {
      app.run.deck.push({ uid: 8100 + app.run.deck.length, id, up: id === 'acid-rain' });
    }
    app.run.map = genMap(app.run, 1);
    let node = reachable(app.run)[0];
    app.run.at = node.id; node.done = true;
    node = reachable(app.run)[0];
    app.run.at = node.id; node.done = true;
    node = reachable(app.run)[0];
    if (node) { app.run.at = node.id; node.done = true; }
    app.run.screen = 'map';
    app.run.log.push('Act II — The Thorn Galleries. The hedges whisper in threes.');
    app.run.log.push('Elite ahead: modifiers roll fresh every descent.');
  } else if (kind === 'boss') {
    app.run = newRun('oracle', seed, 0);
    app.run.act = 2; app.run.floor = 19; app.run.hp = 44; app.run.maxHp = 76; app.run.gold = 168;
    app.run.relics.push('hourglass', 'blood-ruby', 'silk-cloak', 'phoenix-ash', 'encore-bell');
    app.run.potions.push('energy', 'tempo');
    for (const id of ['glass-wave', 'moon-tide', 'foresight', 'echo-strike', 'ninth-wave', 'encore']) {
      app.run.deck.push({ uid: 9000 + app.run.deck.length, id, up: true });
    }
    startCombat(app.run, 'boss');
    const boss = app.run.combat.enemies[0];
    boss.hp = Math.round(boss.maxHp * 0.38);
    boss.vuln = 3; boss.phase2 = true; boss.str = 4;
    boss.intent = boss.def.moves[5];
    const c = app.run.combat;
    c.turn = 6; c.chain = 3; c.energy = 2; c.block = 14; c.str = 2; c.insight = 1;
    shotHand(app.run, [['ninth-wave', 1], ['glass-wave', 1], ['moon-tide', 0], ['encore', 0], ['still-pool', 1], ['duet-of-bells', 0]]);
    app.run.floaters.push(
      { who: boss.key, text: '-27', kind: 'dmg' },
      { who: boss.key, text: 'PHASE II!', kind: 'hurt' },
      { who: 'player', text: 'CHAIN ×3 DRAW', kind: 'chain' });
    app.run.log.push('Heart of the Gloamspire enters PHASE II (+2 Strength)!');
    app.run.log.push('Played Glass Wave+ (Chain ×3). Chain ×3 — draw 1.');
  } else if (kind === 'shop') {
    app.run = newRun('knight', seed, 0);
    app.run.floor = 5; app.run.hp = 58; app.run.gold = 263;
    app.run.relics.push('war-drum', 'brass-key');
    app.run.potions.push('heal');
    app.run.shop = {
      cards: [
        { id: 'sunfall', price: 165, sold: false },
        { id: 'duet-of-bells', price: 95, sold: false },
        { id: 'aegis-rite', price: 165, sold: false },
        { id: 'encore', price: 150, sold: false },
      ],
      relic: { id: 'metronome', price: 128, sold: false },
      potion: { id: 'tempo', price: 40, sold: false },
      removePrice: 75, removed: false,
    };
    app.run.screen = 'shop';
    app.run.log.push('The Sunken Stall surfaces, dripping. 263 gold to spend.');
  } else { // cover: three foes, chain hot, statuses and intents everywhere
    app.run = newRun('knight', seed, 0);
    app.run.floor = 4; app.run.hp = 63; app.run.gold = 142;
    app.run.relics.push('war-drum', 'ember-flask', 'brass-key', 'metronome');
    app.run.potions.push('heal', 'fire', 'tempo');
    for (const id of ['ember-arc', 'kindled-rage', 'reckoning', 'lantern-waltz', 'duet-of-bells', 'encore']) {
      app.run.deck.push({ uid: 8000 + app.run.deck.length, id, up: id === 'ember-arc' });
    }
    startCombat(app.run, 'combat');
    const normals = ACTS[0].normals;
    app.run.combat.enemies = [
      shotFoe(app.run, normals[0], 0.58, { vuln: 2, intent: normals[0].moves[1] }),
      shotFoe(app.run, normals[3], 0.81, { block: 9, str: 2, intent: normals[3].moves[0] }),
      shotFoe(app.run, normals[4], 0.72, { poison: 5, weak: 1, intent: normals[4].moves[2] }),
    ];
    const c = app.run.combat;
    c.turn = 3; c.chain = 4; c.energy = 2; c.block = 9; c.str = 2;
    c.discard = c.discard.concat([{ uid: 1, id: 'cleave-strike', up: false }, { uid: 2, id: 'bulwark', up: false }, { uid: 3, id: 'oathbound', up: false }, { uid: 4, id: 'lantern-swing', up: false }]);
    shotHand(app.run, [['ember-arc', 1], ['lantern-waltz', 0], ['kindled-rage', 0], ['duet-of-bells', 0], ['bulwark', 0], ['encore', 0]]);
    app.run.floaters.push(
      { who: app.run.combat.enemies[0].key, text: '-18', kind: 'dmg' },
      { who: app.run.combat.enemies[2].key, text: '☠-5', kind: 'poison' },
      { who: 'player', text: 'CHAIN ×4', kind: 'chain' });
    app.run.log.push('Mire Hound, Drowned Bell-Ringer and Lantern Moth block the stair.');
    app.run.log.push('Played Duet of Bells (Chain ×4) — chain damage rising. ×5 grants Energy!');
  }
  firstLivingTarget();
  render();
}

const params = new URLSearchParams(location.search);
if (params.get('shot')) shotState(params.get('shot'), params.get('seed') ?? '20261212');
else if (params.get('seed')) { app.seed = params.get('seed'); render(); }
else render();

window.__gloam = { app, startRun, render, isMuted };
