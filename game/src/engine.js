// Run engine: map generation, combat, rewards, shop, rest, events.
// Pure logic with no DOM access, so the headless balance simulator
// imports this exact file and plays thousands of runs through it.

import { Rng } from './rng.js';
import { CARD_BY_ID, CLASSES, cardCost, rewardPool, upgradedFx } from './cards.js';
import { ACTS, ELITE_MODS, EVENTS, FAMILIARS, POTIONS, RELICS } from './foes.js';

// Meta-progression: 12 achievements checked against run stats at the
// end of a descent and kept between visits by the UI layer.
export const ACHIEVEMENTS = [
  { id: 'first-blood', name: 'First Blood', glyph: '🗡', text: 'Win a combat', test: (r) => r.stats.kills >= 1 },
  { id: 'elite-slayer', name: 'Elite Slayer', glyph: '💀', text: 'Fell 3 elites in one run', test: (r) => r.stats.elites >= 3 },
  { id: 'chain-5', name: 'Chain Reaction', glyph: '⛓', text: 'Reach Chain ×5', test: (r) => r.stats.bestChain >= 5 },
  { id: 'chain-8', name: 'Unbroken Chain', glyph: '🔗', text: 'Reach Chain ×8', test: (r) => r.stats.bestChain >= 8 },
  { id: 'chime', name: 'Perfect Chime', glyph: '🔔', text: 'Trigger 3 Resonance chimes', test: (r) => (r.stats.chimes ?? 0) >= 3 },
  { id: 'familiar-bond', name: 'Best Friends', glyph: '🐾', text: 'Raise your familiar to level 4', test: (r) => (r.familiar?.level ?? 1) >= 4 },
  { id: 'rich', name: 'Gilded', glyph: '🪙', text: 'Earn 500 gold in one run', test: (r) => r.stats.goldEarned >= 500 },
  { id: 'collector', name: 'Relic Hunter', glyph: '🏺', text: 'Hold 6 relics', test: (r) => r.relics.length >= 6 },
  { id: 'lean', name: 'Lean Deck', glyph: '🂠', text: 'Reach Act III with 14 cards or fewer', test: (r) => r.act >= 2 && r.deck.length <= 14 },
  { id: 'phase3', name: 'Phase Breaker', glyph: '🔥', text: 'Push a boss into Phase III', test: (r) => (r.stats.phase3 ?? 0) >= 1 },
  { id: 'dawn', name: 'Dawn Breaks', glyph: '🌅', text: 'Still the Heart of the Gloamspire', test: (r, won) => !!won },
  { id: 'ascendant', name: 'Ascendant', glyph: '👑', text: 'Win on Ascension 2+', test: (r, won) => !!won && r.ascension >= 2 },
];
export function earnedAchievements(run, won = false) {
  return ACHIEVEMENTS.filter((a) => a.test(run, won));
}

export const ASCENSIONS = [
  { level: 0, name: 'Standard', text: 'The spire as it was meant to be climbed.' },
  { level: 1, name: 'Ascension 1', text: 'Enemies have +12% HP.' },
  { level: 2, name: 'Ascension 2', text: 'Enemies hit +1 harder; resting heals less.' },
  { level: 3, name: 'Ascension 3', text: 'Elites and bosses are fiercer; shops charge more.' },
];

let uid = 1;
const inst = (id, up = false) => ({ uid: uid++, id, up });

export function newRun(clsId, seed, ascension = 0) {
  const cls = CLASSES.find((c) => c.id === clsId) ?? CLASSES[0];
  const rng = new Rng(seed);
  const run = {
    cls, seed: String(seed), ascension, rng,
    hp: cls.hp, maxHp: cls.hp, gold: cls.gold,
    deck: cls.deck.map((id) => inst(id)),
    relics: [cls.relic], potions: [],
    familiar: { ...FAMILIARS[cls.id], level: 1 },
    act: 0, floor: 0, screen: 'map',
    map: null, at: null, combat: null, reward: null, shop: null, event: null,
    log: [], floaters: [], phoenixUsed: false,
    stats: { turns: 0, cards: 0, damage: 0, kills: 0, goldEarned: 0, combats: 0, elites: 0, bestChain: 0, chimes: 0, phase3: 0, familiarActs: 0, startedAt: Date.now() },
  };
  run.map = genMap(run, 0);
  say(run, `${cls.name} enters ${ACTS[0].name}. Seed ${run.seed}.`);
  return run;
}

export function say(run, text) {
  run.log.push(text);
  if (run.log.length > 60) run.log.shift();
}
function float(run, who, text, kind) { run.floaters.push({ who, text, kind }); }

export function hasRelic(run, id) { return run.relics.includes(id); }

// ---------- map ----------
const ROWS = 7;
export function genMap(run, act) {
  const rng = run.rng;
  const rows = [];
  for (let r = 0; r < ROWS; r++) {
    const cols = r === ROWS - 1 ? [1.5] : [0, 1, 2, 3].filter(() => rng.chance(0.78));
    if (r < ROWS - 1 && cols.length < 2) cols.push(cols[0] === 0 ? 2 : 0);
    rows.push([...new Set(cols)].sort().map((col) => ({
      id: `${act}-${r}-${col}`, row: r, col, type: nodeType(run, r), edges: [], done: false,
    })));
  }
  for (let r = 0; r < ROWS - 1; r++) {
    for (const node of rows[r]) {
      const next = rows[r + 1].filter((n) => Math.abs(n.col - node.col) <= 1.6);
      const targets = next.length ? next : [rows[r + 1][0]];
      node.edges = targets.filter(() => rng.chance(0.75)).map((n) => n.id);
      if (!node.edges.length) node.edges = [rng.pick(targets).id];
    }
    // every next-row node reachable from somewhere
    for (const n of rows[r + 1]) {
      if (!rows[r].some((p) => p.edges.includes(n.id))) {
        const parent = rows[r].reduce((a, b) => Math.abs(b.col - n.col) < Math.abs(a.col - n.col) ? b : a);
        parent.edges.push(n.id);
      }
    }
  }
  rows[ROWS - 1][0].type = 'boss';
  return { act, rows, byId: Object.fromEntries(rows.flat().map((n) => [n.id, n])) };
}

function nodeType(run, row) {
  if (row === 0) return 'combat';
  if (row === ROWS - 2) return run.rng.chance(0.65) ? 'rest' : 'shop';
  return run.rng.weighted([
    ['combat', 46], ['elite', row >= 2 ? 13 : 0], ['rest', 11],
    ['shop', 9], ['event', 15], ['treasure', row === 3 ? 6 : 2],
  ]);
}

export function reachable(run) {
  if (!run.at) return run.map.rows[0];
  const here = run.map.byId[run.at];
  return here.edges.map((id) => run.map.byId[id]);
}

export function enterNode(run, nodeId) {
  const node = run.map.byId[nodeId];
  if (!node || !reachable(run).includes(node)) return false;
  run.at = nodeId;
  run.floor += 1;
  node.done = true;
  if (node.type === 'combat' || node.type === 'elite' || node.type === 'boss') {
    startCombat(run, node.type);
  } else if (node.type === 'rest') run.screen = 'rest';
  else if (node.type === 'shop') { run.shop = makeShop(run); run.screen = 'shop'; }
  else if (node.type === 'event') { run.event = run.rng.pick(EVENTS); run.screen = 'event'; }
  else if (node.type === 'treasure') {
    const relic = gainRandomRelic(run);
    const gold = gainGold(run, run.rng.int(30, 60));
    run.reward = { kind: 'treasure', gold, relic, cards: null };
    run.screen = 'reward';
  }
  return true;
}

// ---------- economy / deck helpers ----------
export function gainGold(run, amount) {
  const total = Math.round(amount * (hasRelic(run, 'brass-key') ? 1.25 : 1));
  run.gold += total;
  run.stats.goldEarned += total;
  return total;
}
export function heal(run, amount) {
  const before = run.hp;
  run.hp = Math.min(run.maxHp, run.hp + amount);
  return run.hp - before;
}
export function gainRandomRelic(run) {
  const pool = RELICS.filter((r) => !run.relics.includes(r.id));
  if (!pool.length) { gainGold(run, 50); return null; }
  const relic = run.rng.pick(pool);
  run.relics.push(relic.id);
  if (relic.id === 'iron-heart') { run.maxHp += 12; heal(run, 12); }
  say(run, `Relic gained: ${relic.name}.`);
  return relic;
}
export function gainRandomPotion(run) {
  if (run.potions.length >= 3) return null;
  const potion = run.rng.pick(POTIONS);
  run.potions.push(potion.id);
  return potion;
}
export function rollCardChoices(run, count, rareBoost = 0) {
  const pool = rewardPool(run.cls.id);
  const picks = [];
  let guard = 0;
  while (picks.length < count && guard++ < 80) {
    const rarity = run.rng.weighted([['common', 58], ['uncommon', 32], ['rare', 10 + rareBoost]]);
    const options = pool.filter((c) => c.r === rarity && !picks.includes(c.id));
    if (options.length) picks.push(run.rng.pick(options).id);
  }
  return picks;
}

// ---------- combat ----------
function scaleHp(run, base, kind) {
  // Balance pass after 500 simulated runs (win rate was 3-6%):
  // normals and elites soften, bosses keep their teeth.
  let mult = (kind === 'boss' ? 1.0 : kind === 'elite' ? 0.95 : 0.94)
    + run.act * 0.05 + (run.ascension >= 1 ? 0.12 : 0);
  if (run.ascension >= 3 && kind !== 'normal') mult += 0.15;
  return Math.round(base * mult * (0.95 + run.rng.next() * 0.1));
}

export function startCombat(run, kind) {
  const act = ACTS[run.act];
  let foes;
  if (kind === 'boss') foes = [act.boss];
  else if (kind === 'elite') foes = [run.rng.pick(act.elites)];
  else {
    const count = run.floor < 2
      ? run.rng.weighted([[1, 55], [2, 45]])
      : run.rng.weighted([[1, 42], [2, 43], [3, 15]]);
    foes = Array.from({ length: count }, () => run.rng.pick(act.normals));
  }
  const enemies = foes.map((f, i) => ({
    key: `${f.id}-${i}`, def: f, name: f.name, glyph: f.glyph, hue: f.hue,
    hp: scaleHp(run, f.hp, kind), maxHp: 0, block: 0,
    str: 0, vuln: 0, weak: 0, poison: hasRelic(run, 'thornvial') ? 3 : 0,
    moveIdx: run.rng.int(0, f.moves.length - 1), intent: null,
    dmgScale: kind === 'boss' ? 1.03 : kind === 'elite' ? 0.99 : 0.97,
  }));
  for (const e of enemies) { e.maxHp = e.hp; chooseIntent(run, e); }
  // Elites roll a modifier that changes the fight; bosses phase at 50%.
  if (kind === 'elite' && enemies[0]) {
    const mod = run.rng.pick(ELITE_MODS);
    const e = enemies[0];
    e.mod = mod;
    if (mod.id === 'frenzied') { e.str += 2; e.hp = e.maxHp = Math.round(e.maxHp * 0.85); }
    if (mod.id === 'armored') e.block = 6;
    say(run, `Modifier: ${mod.glyph} ${mod.name} — ${mod.text}`);
  }
  const shuffled = run.rng.shuffle(run.deck.map((c) => ({ ...c })));
  // Innate cards are guaranteed in the opening hand.
  const innate = shuffled.filter((c) => CARD_BY_ID[c.id].innate);
  run.combat = {
    kind, enemies, turn: 0, energy: 0, maxEnergy: 3,
    chain: 0, chainDrawn: false, chainEnergized: false,
    resonance: hasRelic(run, 'cantor-bell') ? 2 : 0,
    freeFirst: hasRelic(run, 'paper-crane'),
    innateCount: innate.length,
    drawPile: shuffled.filter((c) => !CARD_BY_ID[c.id].innate),
    hand: [...innate], discard: [], exhaust: [],
    block: hasRelic(run, 'lantern') ? 6 : 0,
    str: hasRelic(run, 'war-drum') ? 1 : 0,
    dex: hasRelic(run, 'silk-cloak') ? 1 : 0,
    regen: 0, thorns: hasRelic(run, 'thorn-charm') ? 2 : 0,
    ward: 0, insight: 0, pWeak: 0, pVuln: 0, over: false,
  };
  run.stats.combats += 1;
  if (kind === 'elite') run.stats.elites += 1;
  run.screen = 'combat';
  say(run, `${kind === 'boss' ? 'BOSS: ' : kind === 'elite' ? 'Elite: ' : ''}${enemies.map((e) => e.name).join(', ')} blocks the stair.`);
  if (enemies[0]?.mod?.id === 'hexbound') run.combat.discard.push(inst('doubt'));
  beginPlayerTurn(run);
}

function chooseIntent(run, enemy) {
  const moves = enemy.def.moves;
  let idx = run.rng.int(0, moves.length - 1);
  if (moves.length > 2 && idx === enemy.moveIdx) idx = (idx + 1) % moves.length;
  enemy.moveIdx = idx;
  enemy.intent = moves[idx];
}

export function intentText(run, enemy) {
  const m = enemy.intent;
  if (!m) return '';
  if (m.kind === 'hit') {
    const per = Math.max(0, Math.floor((m.dmg * enemy.dmgScale + enemy.str + (run.ascension >= 2 ? 1 : 0)) * (enemy.weak > 0 ? 0.75 : 1)));
    return `⚔ ${per}${m.hits > 1 ? `×${m.hits}` : ''}`;
  }
  if (m.kind === 'guard') return `🛡 ${m.block}`;
  if (m.kind === 'buff') return `⬆ +${m.str} Str`;
  if (m.kind === 'hex') return '🌀 Hex';
  if (m.kind === 'curse') return '☠ Curse';
  return m.label;
}

function drawCards(run, n) {
  const c = run.combat;
  for (let i = 0; i < n; i++) {
    if (!c.drawPile.length) {
      if (!c.discard.length) return;
      c.drawPile = run.rng.shuffle(c.discard);
      c.discard = [];
      say(run, 'Discard pile reshuffled into the deck.');
    }
    if (c.hand.length < 10) c.hand.push(c.drawPile.pop());
    else c.discard.push(c.drawPile.pop());
  }
}

function beginPlayerTurn(run) {
  const c = run.combat;
  c.chain = 0; c.chainDrawn = false; c.chainEnergized = false;
  c.turn += 1;
  run.stats.turns += 1;
  c.block = c.ward;
  c.energy = c.maxEnergy
    + (c.turn === 1 && hasRelic(run, 'hourglass') ? 1 : 0)
    + (c.turn % 3 === 0 && hasRelic(run, 'spare-battery') ? 1 : 0);
  if (c.regen) { heal(run, c.regen); float(run, 'player', `+${c.regen}`, 'heal'); }
  const opening = c.turn === 1 ? Math.max(0, 5 - (c.innateCount ?? 0)) : 5;
  drawCards(run, opening + c.insight + (c.turn === 1 && hasRelic(run, 'tideglass') ? 1 : 0));
  familiarAct(run);
}

// The familiar acts once per turn, before you play: small, reliable,
// and stronger as it levels after elite and boss victories.
export function familiarPower(run) {
  return 2 + (run.familiar?.level ?? 1) + (hasRelic(run, 'familiar-collar') ? 2 : 0);
}
function familiarAct(run) {
  const c = run.combat;
  const fam = run.familiar;
  if (!c || c.over || !fam || !livingEnemies(run).length) return;
  const power = familiarPower(run);
  run.stats.familiarActs += 1;
  if (fam.kind === 'bite') {
    const target = livingEnemies(run).reduce((a, b) => (b.hp < a.hp ? b : a));
    hurtEnemy(run, target, power);
    say(run, `${fam.glyph} ${fam.name} bites ${target.name} for ${power}.`);
  } else if (fam.kind === 'venom') {
    for (const e of livingEnemies(run)) { e.poison += 1; float(run, e.key, '☠+1', 'poison'); }
    say(run, `${fam.glyph} ${fam.name} dusts every foe with venom (+1 Poison).`);
  } else if (fam.kind === 'tide') {
    c.block += power;
    float(run, 'player', `🛡+${power}`, 'block');
    if (c.turn % 3 === 0) { drawCards(run, 1); say(run, `${fam.glyph} ${fam.name} coils a tide around you (+${power} Block, draw 1).`); }
    else say(run, `${fam.glyph} ${fam.name} coils a tide around you (+${power} Block).`);
  } else if (fam.kind === 'chime') {
    gainResonance(run, 1);
    const target = livingEnemies(run)[0];
    if (target) hurtEnemy(run, target, Math.max(1, power - 2));
    say(run, `${fam.glyph} ${fam.name} tolls softly (+1 Resonance).`);
  }
  checkCombatEnd(run);
}

// Resonance: every 4 stacks chime — 7 damage to ALL foes and draw 1.
export function gainResonance(run, amount) {
  const c = run.combat;
  if (!c) return;
  c.resonance = (c.resonance ?? 0) + amount;
  while (c.resonance >= 4 && livingEnemies(run).length) {
    c.resonance -= 4;
    run.stats.chimes += 1;
    for (const e of livingEnemies(run)) hurtEnemy(run, e, 7);
    drawCards(run, 1);
    if (hasRelic(run, 'choir-robe')) heal(run, 3);
    say(run, '🔔 Resonance chime! 7 damage to ALL foes, draw 1.');
    float(run, 'player', '🔔 CHIME!', 'chain');
  }
}

function hurtEnemy(run, enemy, raw) {
  const c = run.combat;
  let dmg = Math.floor(raw * (enemy.vuln > 0 ? 1.5 : 1));
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  dmg -= blocked;
  enemy.hp -= dmg;
  run.stats.damage += dmg;
  float(run, enemy.key, blocked && !dmg ? 'Blocked' : `-${dmg}`, dmg ? 'dmg' : 'block');
  if (enemy.hp <= 0 && !enemy.dead) {
    enemy.dead = true;
    run.stats.kills += 1;
    say(run, `${enemy.name} falls.`);
  }
  if (!enemy.dead && enemy.def.kind === 'boss' && !enemy.phase2
      && enemy.hp <= enemy.maxHp / 2) {
    // Boss phase II: wounded bosses hit harder — burst or be buried.
    enemy.phase2 = true;
    enemy.str += 2;
    say(run, `${enemy.name} enters PHASE II (+2 Strength)!`);
    float(run, enemy.key, 'PHASE II!', 'hurt');
  }
  if (!enemy.dead && enemy.def.kind === 'boss' && enemy.phase2 && !enemy.phase3
      && enemy.hp <= enemy.maxHp / 4) {
    // Phase III at quarter HP: a last, desperate shell and fury.
    enemy.phase3 = true;
    enemy.str += 2;
    enemy.block += 18;
    run.stats.phase3 += 1;
    say(run, `${enemy.name} enters PHASE III (+2 Strength, +18 Block)!`);
    float(run, enemy.key, 'PHASE III!', 'hurt');
  }
  // Thorned elites reflect — guarded so thorns cannot ping-pong forever.
  if (dmg > 0 && !enemy.dead && enemy.mod?.id === 'thorned' && !c.reflecting) {
    c.reflecting = true;
    hurtPlayer(run, 3, null);
    c.reflecting = false;
  }
  return dmg;
}

function hurtPlayer(run, raw, source) {
  const c = run.combat;
  let dmg = Math.floor(raw * (c.pVuln > 0 ? 1.5 : 1));
  const blocked = Math.min(c.block, dmg);
  c.block -= blocked;
  dmg -= blocked;
  run.hp -= dmg;
  float(run, 'player', blocked && !dmg ? 'Blocked' : `-${dmg}`, dmg ? 'hurt' : 'block');
  if (source && c.thorns && dmg >= 0 && !source.dead) hurtEnemy(run, source, c.thorns);
  if (run.hp <= 0) {
    if (hasRelic(run, 'phoenix-ash') && !run.phoenixUsed) {
      run.phoenixUsed = true;
      run.hp = Math.max(1, Math.round(run.maxHp * 0.3));
      say(run, 'Phoenix Ash flares — you rise again!');
      float(run, 'player', 'REVIVED', 'heal');
    } else {
      run.hp = 0;
      c.over = true;
      run.screen = 'gameover';
      say(run, 'The lantern goes out.');
    }
  }
  return dmg;
}

export function livingEnemies(run) {
  return run.combat ? run.combat.enemies.filter((e) => !e.dead) : [];
}

export function playCard(run, handIdx, targetIdx = 0) {
  const c = run.combat;
  if (!c || c.over || run.screen !== 'combat') return false;
  const cardInst = c.hand[handIdx];
  if (!cardInst) return false;
  const card = CARD_BY_ID[cardInst.id];
  const fx = upgradedFx(card, cardInst.up);
  if (fx.unplayable) { say(run, `${card.n} cannot be played.`); return false; }
  let cost = cardCost(card, cardInst.up);
  if (c.freeFirst) { cost = 0; c.freeFirst = false; say(run, '🕊 Paper Crane — first card is free.'); }
  if (cost > c.energy) { say(run, 'Not enough Energy.'); return false; }
  c.energy -= cost;
  c.hand.splice(handIdx, 1);
  run.stats.cards += 1;
  // Chain: every card after the first this turn hits harder, and
  // sequencing to ×3 / ×5 pays out — order of play is a real decision.
  c.chain += 1;
  run.stats.bestChain = Math.max(run.stats.bestChain, c.chain);
  const chainSteps = c.chain - 1;
  if (c.chain >= 2) float(run, 'player', `CHAIN ×${c.chain}`, 'chain');

  const living = livingEnemies(run);
  const target = living[Math.min(targetIdx, living.length - 1)] ?? living[0];
  const targets = fx.aoe ? living : (target ? [target] : []);

  if (fx.dmg) {
    const chainBonus = Math.min(chainSteps, 4) + (fx.chainDmg ?? 0) * chainSteps;
    const per = Math.max(0, Math.floor((fx.dmg + c.str + chainBonus) * (c.pWeak > 0 ? 0.75 : 1)));
    for (const t of targets) for (let h = 0; h < (fx.hits ?? 1); h++) if (!t.dead) hurtEnemy(run, t, per);
  }
  for (const t of targets) {
    if (t.dead) continue;
    if (fx.vuln) t.vuln += fx.vuln;
    if (fx.weak) t.weak += fx.weak;
    if (fx.poison) t.poison += fx.poison;
  }
  if (fx.block || fx.chainBlock) c.block += (fx.block ?? 0) + c.dex + (fx.chainBlock ?? 0) * chainSteps;
  if (fx.str) c.str += fx.str;
  if (fx.dex) c.dex += fx.dex;
  if (fx.regen) c.regen += fx.regen;
  if (fx.thorns) c.thorns += fx.thorns;
  if (fx.ward) c.ward += fx.ward;
  if (fx.insight) c.insight += fx.insight;
  if (fx.energy) c.energy += fx.energy;
  if (fx.heal) heal(run, fx.heal);
  if (fx.gold) gainGold(run, fx.gold);
  if (fx.self) hurtPlayer(run, fx.self, null);
  if (fx.draw) drawCards(run, fx.draw);
  if (fx.resonate) gainResonance(run, fx.resonate);

  // Chain milestones: ×3 draws (Metronome adds Energy), ×5 energizes.
  if (c.chain >= 3 && !c.chainDrawn) {
    c.chainDrawn = true;
    drawCards(run, 1);
    if (hasRelic(run, 'metronome')) c.energy += 1;
    say(run, 'Chain ×3 — draw 1.');
    float(run, 'player', 'CHAIN ×3 DRAW', 'chain');
  }
  if (c.chain >= 5 && !c.chainEnergized) {
    c.chainEnergized = true;
    c.energy += 1;
    if (hasRelic(run, 'encore-bell')) heal(run, 3);
    say(run, 'Chain ×5 — +1 Energy!');
    float(run, 'player', 'CHAIN ×5 +⚡', 'chain');
  }
  say(run, `Played ${card.n}${cardInst.up ? '+' : ''}${c.chain > 1 ? ` (Chain ×${c.chain})` : ''}.`);
  if (fx.exhaust || card.t === 'power') c.exhaust.push(cardInst);
  else c.discard.push(cardInst);
  checkCombatEnd(run);
  return true;
}

export function usePotion(run, idx, targetIdx = 0) {
  const c = run.combat;
  const id = run.potions[idx];
  if (!id || run.screen !== 'combat' || !c || c.over) return false;
  run.potions.splice(idx, 1);
  if (id === 'heal') heal(run, 14);
  else if (id === 'energy') c.energy += 2;
  else if (id === 'block') c.block += 14;
  else if (id === 'draw') drawCards(run, 3);
  else if (id === 'strength') c.str += 2;
  else if (id === 'fire') for (const e of livingEnemies(run)) hurtEnemy(run, e, 16);
  else if (id === 'tempo') { c.energy += 1; drawCards(run, 2); }
  else if (id === 'resonance') gainResonance(run, 3);
  else if (id === 'familiar') for (const e of livingEnemies(run)) hurtEnemy(run, e, 8);
  else if (id === 'ward') { c.block += 10; c.ward += 2; }
  say(run, `Used a potion (${id}).`);
  checkCombatEnd(run);
  return true;
}

export function endTurn(run) {
  const c = run.combat;
  if (!c || c.over || run.screen !== 'combat') return;
  // rot bites, hand discards
  for (const cardInst of c.hand) {
    const fx = CARD_BY_ID[cardInst.id].fx;
    if (fx.rot) { run.hp -= 1; float(run, 'player', '-1 rot', 'hurt'); }
  }
  if (run.hp <= 0) { hurtPlayer(run, 0, null); if (run.screen === 'gameover') return; }
  // Retain cards stay in hand for next turn; the rest discard.
  const retained = c.hand.filter((ci) => CARD_BY_ID[ci.id].retain);
  c.discard.push(...c.hand.filter((ci) => !CARD_BY_ID[ci.id].retain));
  c.hand = retained;
  if (retained.length) say(run, `Retained: ${retained.map((ci) => CARD_BY_ID[ci.id].n).join(', ')}.`);
  if (c.pWeak > 0) c.pWeak -= 1;
  if (c.pVuln > 0) c.pVuln -= 1;

  for (const enemy of livingEnemies(run)) {
    if (run.screen === 'gameover') return;
    enemy.block = enemy.mod?.id === 'armored' ? 6 : 0;
    if (enemy.mod?.id === 'regenerating' && enemy.hp > 0) {
      enemy.hp = Math.min(enemy.maxHp, enemy.hp + 6);
      float(run, enemy.key, '+6 regen', 'heal');
    }
    if (enemy.poison > 0) {
      enemy.hp -= enemy.poison;
      run.stats.damage += enemy.poison;
      float(run, enemy.key, `☠-${enemy.poison}`, 'poison');
      enemy.poison -= 1;
      if (enemy.hp <= 0) { enemy.dead = true; run.stats.kills += 1; say(run, `${enemy.name} succumbs to poison.`); continue; }
    }
    const m = enemy.intent;
    if (m.kind === 'hit') {
      const per = Math.max(0, Math.floor((m.dmg * enemy.dmgScale + enemy.str + (run.ascension >= 2 ? 1 : 0)) * (enemy.weak > 0 ? 0.75 : 1)));
      for (let h = 0; h < m.hits; h++) {
        const hpBefore = run.hp;
        hurtPlayer(run, per, enemy);
        const dealt = Math.max(0, hpBefore - run.hp);
        if (dealt > 0 && enemy.mod?.id === 'vampiric' && !enemy.dead) {
          enemy.hp = Math.min(enemy.maxHp, enemy.hp + Math.floor(dealt / 2));
          float(run, enemy.key, `🧛+${Math.floor(dealt / 2)}`, 'heal');
        }
        if (dealt > 0 && enemy.mod?.id === 'greedy') {
          const stolen = Math.min(5, run.gold);
          run.gold -= stolen;
          if (stolen) float(run, 'player', `💰-${stolen}`, 'hurt');
        }
        if (run.screen === 'gameover' || enemy.dead) break;
      }
      say(run, `${enemy.name} uses ${m.label} for ${per}${m.hits > 1 ? `×${m.hits}` : ''}.`);
    } else if (m.kind === 'guard') { enemy.block += m.block; say(run, `${enemy.name} guards (+${m.block} Block).`); }
    else if (m.kind === 'buff') { enemy.str += m.str; say(run, `${enemy.name} gains ${m.str} Strength.`); }
    else if (m.kind === 'hex') {
      c.pWeak += m.weak; c.pVuln += m.vuln;
      say(run, `${enemy.name} hexes you${m.weak ? ` (${m.weak} Weak)` : ''}${m.vuln ? ` (${m.vuln} Vulnerable)` : ''}.`);
    } else if (m.kind === 'curse') {
      c.discard.push(inst(m.card));
      say(run, `${enemy.name} shuffles ${CARD_BY_ID[m.card].n} into your discard.`);
    }
    if (enemy.vuln > 0) enemy.vuln -= 1;
    if (enemy.weak > 0) enemy.weak -= 1;
    if (!enemy.dead) chooseIntent(run, enemy);
  }
  if (checkCombatEnd(run)) return;
  beginPlayerTurn(run);
}

function checkCombatEnd(run) {
  const c = run.combat;
  if (!c || livingEnemies(run).length > 0) return false;
  c.over = true;
  if (hasRelic(run, 'ember-flask')) heal(run, 4);
  const kind = c.kind;
  if (kind !== 'combat') {
    if (hasRelic(run, 'dawn-medal')) heal(run, 8);
    if (run.familiar && run.familiar.level < 5) {
      run.familiar.level += 1;
      say(run, `${run.familiar.glyph} ${run.familiar.name} levels up to Lv${run.familiar.level}!`);
    }
  }
  if (kind === 'boss' && run.act === 2) {
    run.screen = 'victory';
    say(run, 'The Heart of the Gloamspire stills. Dawn, at last.');
    return true;
  }
  const modGold = c.enemies.some((e) => e.mod?.id === 'gilded') ? 60 : 0;
  const bellGold = kind !== 'combat' && hasRelic(run, 'gilded-bell') ? 30 : 0;
  const dieGold = kind !== 'combat' && hasRelic(run, 'gamblers-die') ? 15 : 0;
  const gold = gainGold(run, (kind === 'boss' ? run.rng.int(90, 120) : kind === 'elite' ? run.rng.int(45, 70) : run.rng.int(14, 30)) + modGold + bellGold + dieGold);
  const choices = rollCardChoices(run, 3 + (kind !== 'combat' && hasRelic(run, 'blood-ruby') ? 1 : 0), kind === 'boss' ? 22 : kind === 'elite' ? 12 : 0);
  run.reward = {
    kind, gold, cards: choices,
    relic: kind === 'combat' ? null : gainRandomRelic(run),
    potion: run.rng.chance(0.45) ? gainRandomPotion(run) : null,
    nextAct: kind === 'boss',
  };
  run.screen = 'reward';
  say(run, `Victory! +${gold} gold. Choose a card.`);
  return true;
}

export function takeRewardCard(run, cardId) {
  if (cardId) { run.deck.push(inst(cardId)); say(run, `Added ${CARD_BY_ID[cardId].n} to your deck.`); }
  finishReward(run);
}
export function finishReward(run) {
  const wasBoss = run.reward?.nextAct;
  run.reward = null;
  run.combat = null;
  if (wasBoss) {
    run.act += 1;
    heal(run, Math.round(run.maxHp * 0.4));
    run.map = genMap(run, run.act);
    run.at = null;
    say(run, `You descend into ${ACTS[run.act].name}. Healed 40%.`);
  }
  run.screen = 'map';
}

// ---------- shop / rest / event ----------
function priceFor(run, base) {
  let p = base * (hasRelic(run, 'oracle-coin') ? 0.8 : 1) * (run.ascension >= 3 ? 1.15 : 1);
  return Math.round(p);
}
export function makeShop(run) {
  const cards = rollCardChoices(run, 4, 6).map((id) => {
    const r = CARD_BY_ID[id].r;
    return { id, price: priceFor(run, r === 'rare' ? 165 : r === 'uncommon' ? 95 : 55), sold: false };
  });
  const relicPool = RELICS.filter((r) => !run.relics.includes(r.id));
  return {
    cards,
    relic: relicPool.length ? { id: run.rng.pick(relicPool).id, price: priceFor(run, 160), sold: false } : null,
    potion: { id: run.rng.pick(POTIONS).id, price: priceFor(run, 50), sold: false },
    removePrice: hasRelic(run, 'moth-wing') ? 0 : priceFor(run, 75),
    removed: false,
  };
}
export function buyShopCard(run, idx) {
  const item = run.shop?.cards[idx];
  if (!item || item.sold || run.gold < item.price) return false;
  run.gold -= item.price; item.sold = true;
  run.deck.push(inst(item.id));
  say(run, `Bought ${CARD_BY_ID[item.id].n} for ${item.price} gold.`);
  return true;
}
export function buyShopRelic(run) {
  const item = run.shop?.relic;
  if (!item || item.sold || run.gold < item.price) return false;
  run.gold -= item.price; item.sold = true;
  run.relics.push(item.id);
  if (item.id === 'iron-heart') { run.maxHp += 12; heal(run, 12); }
  return true;
}
export function buyShopPotion(run) {
  const item = run.shop?.potion;
  if (!item || item.sold || run.gold < item.price || run.potions.length >= 3) return false;
  run.gold -= item.price; item.sold = true;
  run.potions.push(item.id);
  return true;
}
export function shopRemove(run, deckIdx) {
  if (!run.shop || run.shop.removed || run.gold < run.shop.removePrice) return false;
  const [gone] = run.deck.splice(deckIdx, 1);
  if (!gone) return false;
  run.gold -= run.shop.removePrice;
  run.shop.removed = true;
  say(run, `Removed ${CARD_BY_ID[gone.id].n} from your deck.`);
  return true;
}
export function leaveToMap(run) { run.shop = null; run.event = null; run.screen = 'map'; }

export function restHeal(run) {
  const pct = run.ascension >= 2 ? 0.26 : 0.35;
  const healed = heal(run, Math.round(run.maxHp * pct));
  say(run, `You rest by a cold brazier. Healed ${healed} HP.`);
  run.screen = 'map';
  return healed;
}
export function restUpgrade(run, deckIdx) {
  const target = run.deck[deckIdx];
  if (!target || target.up) return false;
  target.up = true;
  say(run, `Upgraded ${CARD_BY_ID[target.id].n}.`);
  run.screen = 'map';
  return true;
}

export function applyEvent(run, choiceIdx) {
  const ev = run.event;
  const choice = ev?.choices[choiceIdx];
  if (!choice) return '';
  const fx = choice.fx;
  const notes = [];
  if (fx.gold) {
    if (fx.gold < 0 && run.gold < -fx.gold) return 'You cannot afford that.';
    if (fx.gold > 0) notes.push(`+${gainGold(run, fx.gold)} gold`);
    else { run.gold += fx.gold; notes.push(`${fx.gold} gold`); }
  }
  if (fx.healPct) notes.push(`healed ${heal(run, Math.round(run.maxHp * fx.healPct / 100))} HP`);
  if (fx.heal) notes.push(`healed ${heal(run, fx.heal)} HP`);
  if (fx.self) { run.hp = Math.max(1, run.hp - fx.self); notes.push(`lost ${fx.self} HP`); }
  if (fx.curse) { run.deck.push(inst(fx.curse)); notes.push(`gained ${CARD_BY_ID[fx.curse].n}`); }
  if (fx.potion) { const p = gainRandomPotion(run); notes.push(p ? `gained ${p.name}` : 'potion belt full'); }
  if (fx.familiarLevel && run.familiar) {
    if (run.familiar.level < 5) { run.familiar.level += 1; notes.push(`${run.familiar.name} reached Lv${run.familiar.level}`); }
    else notes.push(`${run.familiar.name} is already Lv5`);
  }
  if (fx.relic) { const r = gainRandomRelic(run); notes.push(r ? `gained ${r.name}` : 'gained gold instead'); }
  if (fx.rareCard) {
    const rares = rewardPool(run.cls.id).filter((c) => c.r === 'rare');
    const card = run.rng.pick(rares);
    run.deck.push(inst(card.id));
    notes.push(`added ${card.n}`);
  }
  if (fx.upgradeRandom) {
    for (let i = 0; i < fx.upgradeRandom; i++) {
      const options = run.deck.filter((c) => !c.up && CARD_BY_ID[c.id].r !== 'curse');
      if (!options.length) break;
      const target = run.rng.pick(options);
      target.up = true;
      notes.push(`upgraded ${CARD_BY_ID[target.id].n}`);
    }
  }
  if (fx.removeRandom) {
    const options = run.deck.map((c, i) => i).filter((i) => CARD_BY_ID[run.deck[i].id].r === 'starter');
    if (options.length) {
      const [gone] = run.deck.splice(run.rng.pick(options), 1);
      notes.push(`removed ${CARD_BY_ID[gone.id].n}`);
    }
  }
  if (fx.gamble) {
    if (run.gold < fx.gamble) return 'You cannot afford the wager.';
    run.gold -= fx.gamble;
    if (run.rng.chance(0.5)) notes.push(`won! +${gainGold(run, fx.gamble * 2)} gold`);
    else notes.push('the dice were unkind');
  }
  const message = notes.length ? `Outcome: ${notes.join(', ')}.` : 'Nothing happens. The spire shrugs.';
  say(run, `${ev.title}: ${message}`);
  run.event = null;
  run.screen = 'map';
  return message;
}

export function deckCounts(run) {
  const counts = {};
  for (const c of run.deck) counts[CARD_BY_ID[c.id].t] = (counts[CARD_BY_ID[c.id].t] ?? 0) + 1;
  return counts;
}
