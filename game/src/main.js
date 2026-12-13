// Boot + input. Owns the app state, delegates every click and key
// to the engine, re-renders, and drains damage floaters onto the DOM.
// Screenshot modes (?shot=cover|map|boss|reward&seed=…) build real
// mid-run states through the same engine the player uses.

import {
  applyEvent, buyShopCard, buyShopPotion, buyShopRelic, earnedAchievements, endTurn,
  enterNode, genMap, leaveToMap, livingEnemies, mutatorForSeed, newRun, playCard, reachable, restHeal,
  restUpgrade, scoreRun, shopRemove, startCombat, startEndless, takeRewardCard, usePotion,
} from './engine.js';
import {
  codexHtml, combatHtml, deckPickHtml, endHtml, eventHtml, mapHtml, rewardHtml,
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
function loadAchievements() {
  try { return JSON.parse(localStorage.getItem('gloamspire-achievements') ?? '[]'); }
  catch { return []; }
}
function recordHistory(run, won) {
  const earned = earnedAchievements(run, won).map((a) => a.id);
  app.achievements = [...new Set([...(app.achievements ?? []), ...earned])];
  try { localStorage.setItem('gloamspire-achievements', JSON.stringify(app.achievements)); } catch { /* play on */ }
  const s = run.stats;
  const score = scoreRun(run, won);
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
  achievements: loadAchievements(), codex: false, mutator: null,
};
const root = document.getElementById('app');
const fxLayer = document.getElementById('fx');

function render() {
  const run = app.run;
  if (app.codex) { root.innerHTML = codexHtml(app); return; }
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
  app.codex = false;
  app.run = newRun(clsId, app.seed, app.ascension,
    app.daily ? { mutator: app.mutator ?? mutatorForSeed(app.seed) } : {});
  app.deckMode = null;
  firstLivingTarget();
  startDrone();
  sfx.reward();
  render();
}

const actions = {
  start: (el) => startRun(el.dataset.cls),
  asc: (el) => { app.ascension = Number(el.dataset.i); sfx.click(); render(); },
  reseed: () => { app.daily = false; app.mutator = null; app.seed = String(Math.floor(Math.random() * 900000) + 100000); render(); },
  daily: () => { app.daily = true; app.seed = dailySeed(); app.mutator = mutatorForSeed(app.seed); sfx.click(); render(); },
  again: () => { app.run = null; app.codex = false; app.seed = String(Math.floor(Math.random() * 900000) + 100000); render(); },
  endless: () => { if (app.run) { app.recorded = false; startEndless(app.run); sfx.reward(); } render(); },
  codex: () => { app.codex = true; sfx.click(); render(); },
  'codex-close': () => { app.codex = false; render(); },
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
  if (key === 'c') { app.codex = !app.codex; render(); return; }
  if (app.codex) { if (key === 'escape') { app.codex = false; render(); } return; }
  if (!run) {
    if (key === '1') startRun('knight');
    if (key === '2') startRun('alchemist');
    if (key === '3') startRun('oracle');
    if (key === '4') startRun('cantor');
    if (key === '5') startRun('duelist');
    if (key === '6') startRun('tinker');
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
}function shotState(kind, seed) {
  app.seed = seed;
  if (kind === 'codex') {
    // Dense meta screen: lore, keywords, acts, mutators, achievements
    // and a populated run history (seeded like a returning player).
    app.achievements = ['first-blood', 'elite-slayer', 'chain-5', 'chain-8', 'chime',
      'familiar-bond', 'rich', 'collector', 'phase3', 'act4', 'burn', 'echo'];
    app.history = [
      { won: true, cls: 'Ash Duelist', floor: 29, score: 8412, chain: 8, seed: 'daily-2026-12-12', at: '2026-12-12' },
      { won: false, cls: 'Clockwork Tinker', floor: 24, score: 6105, chain: 7, seed: '424242', at: '2026-12-12' },
      { won: false, cls: 'Gloam Cantor', floor: 21, score: 5230, chain: 9, seed: '777', at: '2026-12-11' },
      { won: true, cls: 'Lantern Knight', floor: 28, score: 7904, chain: 6, seed: '123456', at: '2026-12-11' },
    ];
    app.codex = true;
    render();
    return;
  } else if (kind === 'map') {
    // Act IV map: Ash Duelist deep in the Sunken Dawn.
    app.run = newRun('duelist', seed, 2);
    app.run.act = 3; app.run.floor = 23; app.run.hp = 44; app.run.maxHp = 78; app.run.gold = 286;
    app.run.familiar.level = 4;
    app.run.relics.push('ashen-crown', 'gambit-coin', 'metronome', 'familiar-collar', 'phoenix-ash');
    app.run.potions.push('burn', 'echo', 'cleanse');
    for (const id of ['all-in', 'wildfire-verse', 'final-flare', 'mirror-shard', 'dawnbreaker', 'encore', 'blood-ember', 'ghost-lantern']) {
      app.run.deck.push({ uid: 8100 + app.run.deck.length, id, up: id === 'all-in' });
    }
    app.run.map = genMap(app.run, 3);
    let node = reachable(app.run)[0];
    app.run.at = node.id; node.done = true;
    node = reachable(app.run)[0];
    app.run.at = node.id; node.done = true;
    node = reachable(app.run)[0];
    if (node) { app.run.at = node.id; node.done = true; }
    app.run.screen = 'map';
    app.run.log.push('Act IV — The Sunken Dawn. Cinder Fox Lv4 sets the strongest foe ablaze.');
    app.run.log.push('Elite ahead: 12 modifiers roll fresh — Mirrored, Ancient, Burning…');
  } else if (kind === 'boss') {
    // Act IV boss in Phase IV, Tinker hand loaded with Scrap spenders.
    app.run = newRun('tinker', seed, 0);
    app.run.act = 3; app.run.floor = 27; app.run.hp = 41; app.run.maxHp = 84; app.run.gold = 193;
    app.run.familiar.level = 5;
    app.run.relics.push('scrap-magnet', 'echo-chamber', 'bottomless-bell', 'phoenix-ash', 'familiar-collar', 'dawn-shard');
    app.run.potions.push('scrap', 'echo', 'burn');
    for (const id of ['doomsday-clock', 'scrap-cannon', 'recursive-gear', 'dawnbreaker', 'grand-design', 'encore']) {
      app.run.deck.push({ uid: 9000 + app.run.deck.length, id, up: true });
    }
    startCombat(app.run, 'boss');
    const boss = app.run.combat.enemies[0];
    boss.hp = Math.round(boss.maxHp * 0.11);
    boss.vuln = 3; boss.burn = 6; boss.phase2 = true; boss.phase3 = true; boss.phase4 = true;
    boss.str = 9; boss.block = 24;
    boss.intent = boss.def.moves[5];
    const c = app.run.combat;
    c.turn = 8; c.chain = 4; c.resonance = 3; c.scrap = 9; c.energy = 3; c.block = 16; c.str = 2;
    shotHand(app.run, [['doomsday-clock', 1], ['scrap-cannon', 1], ['recursive-gear', 0], ['dawnbreaker', 0], ['magnet-storm', 0], ['encore', 0]]);
    app.run.floaters.push(
      { who: boss.key, text: '-38', kind: 'dmg' },
      { who: boss.key, text: '☀ PHASE IV!', kind: 'hurt' },
      { who: 'player', text: '⚙ SCRAP 9 · CHAIN ×4', kind: 'chain' });
    app.run.log.push('The Drowned Dawn Itself enters PHASE IV (+3 Strength, +24 Block, mends)!');
    app.run.log.push('🤖 Scrap Sprite Lv5 salvages Scrap. Doomsday Clock cashes in all 9.');
  } else if (kind === 'shop') {
    app.run = newRun('duelist', seed, 0);
    app.run.act = 1; app.run.floor = 12; app.run.hp = 52; app.run.gold = 341;
    app.run.familiar.level = 3;
    app.run.relics.push('ashen-crown', 'brass-key', 'gambit-coin');
    app.run.potions.push('burn', 'cleanse');
    app.run.shop = {
      cards: [
        { id: 'all-in', price: 165, sold: false },
        { id: 'mirror-shard', price: 95, sold: false },
        { id: 'dawnbreaker', price: 165, sold: false },
        { id: 'ghost-lantern', price: 95, sold: false },
      ],
      relic: { id: 'echo-chamber', price: 128, sold: false },
      potion: { id: 'burn', price: 40, sold: false },
      removePrice: 75, removed: false,
    };
    app.run.screen = 'shop';
    app.run.log.push('The Sunken Stall surfaces: Echo, Ethereal and Gambit cards. 341 gold.');
  } else { // combat: Clockwork Tinker, Scrap banked, foes Burning, Chain hot
    app.run = newRun('tinker', seed, 1);
    app.run.act = 2; app.run.floor = 17; app.run.hp = 57; app.run.maxHp = 80; app.run.gold = 204;
    app.run.familiar.level = 4;
    app.run.relics.push('scrap-magnet', 'metronome', 'echo-chamber', 'ember-flask', 'paper-crane');
    app.run.potions.push('scrap', 'echo', 'burn');
    for (const id of ['scrap-cannon', 'recursive-gear', 'doomsday-clock', 'mirror-shard', 'echoing-bell', 'encore']) {
      app.run.deck.push({ uid: 8000 + app.run.deck.length, id, up: id === 'scrap-cannon' });
    }
    startCombat(app.run, 'combat');
    const normals = ACTS[2].normals;
    app.run.combat.enemies = [
      shotFoe(app.run, normals[4], 0.54, { vuln: 2, burn: 5, intent: normals[4].moves[0] }),
      shotFoe(app.run, normals[1], 0.78, { block: 15, str: 2, burn: 3, intent: normals[1].moves[1] }),
      shotFoe(app.run, normals[2], 0.66, { poison: 4, weak: 1, intent: normals[2].moves[0] }),
    ];
    const c = app.run.combat;
    c.turn = 4; c.chain = 4; c.resonance = 2; c.scrap = 7; c.energy = 2; c.block = 12; c.str = 1;
    c.discard = c.discard.concat([{ uid: 1, id: 'rivet-shot', up: false }, { uid: 2, id: 'plate-up', up: false }, { uid: 3, id: 'salvage', up: false }, { uid: 4, id: 'overclock', up: false }]);
    shotHand(app.run, [['scrap-cannon', 1], ['recursive-gear', 0], ['mirror-shard', 0], ['echoing-bell', 0], ['magnet-storm', 0], ['encore', 0]]);
    app.run.floaters.push(
      { who: app.run.combat.enemies[0].key, text: '🔥-5', kind: 'poison' },
      { who: app.run.combat.enemies[1].key, text: '-21', kind: 'dmg' },
      { who: 'player', text: 'CHAIN ×4 · ⚙ SCRAP 7', kind: 'chain' });
    app.run.log.push('Choir of Teeth, Crown Sentinel and Gloam Bat block the stair — two are Burning.');
    app.run.log.push('🤖 Scrap Sprite Lv4 salvages Scrap. Chain ×5 grants Energy; Echo copies return.');
  }
  firstLivingTarget();
  render();
}

const params = new URLSearchParams(location.search);
if (params.get('shot')) shotState(params.get('shot'), params.get('seed') ?? '20261212');
else if (params.get('seed')) { app.seed = params.get('seed'); render(); }
else render();

window.__gloam = { app, startRun, render, isMuted };
