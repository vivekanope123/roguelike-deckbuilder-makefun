// Rendering: every screen is an HTML string built from run state.
// main.js owns the state and one delegated click/keyboard handler;
// buttons carry data-action attributes describing what they do.

import { CARD_BY_ID, CLASSES, cardCost, describeCard } from './cards.js';
import { ACTS, FAMILIARS, POTION_BY_ID, RELIC_BY_ID } from './foes.js';
import { ACHIEVEMENTS, ASCENSIONS, deckCounts, earnedAchievements, intentText, reachable } from './engine.js';
import { actBackdropSvg, cardArtSvg, enemyPortraitSvg, heroPortraitSvg } from './scene.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function cardHtml(cardInst, attrs = '', disabled = false, keyHint = '') {
  const card = CARD_BY_ID[cardInst.id];
  const cost = cardCost(card, cardInst.up);
  return `<button class="card ${card.t} ${card.r}${cardInst.up ? ' upgraded' : ''}" ${attrs} ${disabled ? 'disabled' : ''}
    title="${esc(card.n)} — ${esc(describeCard(card, cardInst.up))}">
    <span class="cost">${card.fx.unplayable ? '—' : cost}</span>
    <span class="cname">${esc(card.n)}${cardInst.up ? '+' : ''}</span>
    <span class="cart">${cardArtSvg(card)}<span class="cglyph">${card.g}</span></span>
    <span class="ctype">${card.t} · ${card.r}${card.fx.chainDmg || card.fx.chainBlock ? ' · ⛓ chain' : ''}${card.retain ? ' · retain' : ''}${card.innate ? ' · innate' : ''}${card.fx.resonate ? ' · 🔔 resonate' : ''}</span>
    <span class="ctext">${esc(describeCard(card, cardInst.up))}</span>
    ${keyHint ? `<span class="key">[${keyHint}]</span>` : ''}
  </button>`;
}

function topBar(run) {
  const pct = Math.max(0, Math.round(100 * run.hp / run.maxHp));
  const relics = run.relics.map((id) => {
    const r = RELIC_BY_ID[id];
    return `<span class="relic" title="${esc(r.name)} — ${esc(r.text)}">${r.glyph}</span>`;
  }).join('');
  const potions = run.potions.map((id, i) => {
    const p = POTION_BY_ID[id];
    return `<button data-action="potion" data-i="${i}" title="${esc(p.name)} — ${esc(p.text)}">${p.glyph}</button>`;
  }).join('');
  return `<div class="topbar">
    <span class="who">${run.cls.glyph} ${esc(run.cls.name)}</span>
    <span class="hpbar"><div style="width:${pct}%"></div><span>♥ ${run.hp} / ${run.maxHp}</span></span>
    <span class="chip">🪙 ${run.gold}</span>
    <span class="chip">${esc(ACTS[run.act].name.split('—')[0].trim())} · Floor ${run.floor + 1}</span>
    <span class="chip">🂠 Deck ${run.deck.length}</span>
    ${run.ascension ? `<span class="chip">Ascension ${run.ascension}</span>` : ''}
    <span class="spacer"></span>
    <span class="relicrow">${relics}</span>
    <span class="potionrow">${potions}</span>
    <button class="chip" data-action="deck" title="View deck (D)">Deck</button>
    <button class="chip" data-action="help" title="Help (H)">?</button>
    <button class="chip" data-action="mute" title="Mute (M)">♪</button>
  </div>`;
}

function logHtml(run) {
  const lines = run.log.slice(-3).map((l) => `<div>${esc(l)}</div>`).join('');
  return `<div class="log">${lines || '<div>The spire is quiet.</div>'}</div>`;
}

export function titleHtml(app) {
  const classes = CLASSES.map((c) => `
    <button class="classcard" style="--hue:${c.hue}" data-action="start" data-cls="${c.id}">
      <div class="glyph">${c.glyph}</div><h2>${esc(c.name)}</h2>
      <p>${esc(c.blurb)}</p>
      <div class="meta">♥ ${c.hp} &nbsp;·&nbsp; 🪙 ${c.gold} &nbsp;·&nbsp; ${RELIC_BY_ID[c.relic].glyph} ${esc(RELIC_BY_ID[c.relic].name)}</div>
      <div class="meta familiar-meta" title="${esc(FAMILIARS[c.id].text)}">${FAMILIARS[c.id].glyph} Familiar: ${esc(FAMILIARS[c.id].name)}</div>
    </button>`).join('');
  const asc = ASCENSIONS.map((a) => `
    <button data-action="asc" data-i="${a.level}" class="${app.ascension === a.level ? 'on' : ''}"
      title="${esc(a.text)}">${esc(a.name)}</button>`).join('');
  return `
    <h1 class="title">🏮 GLOAMSPIRE DESCENT</h1>
    <p class="subtitle">Three acts down a drowned spire. Build the deck, read the intents, chain your turn, keep the lantern lit.</p>
    <div class="featurestrip">
      <span><b>4</b> classes</span><span><b>78</b> cards</span><span><b>3</b> acts · <b>3</b> bosses</span>
      <span><b>30</b> foes</span><span><b>24</b> relics</span><span><b>10</b> potions</span>
      <span><b>12</b> events</span><span>⛓ <b>Chain</b> combos</span><span>🔔 <b>Resonance</b> chimes</span>
      <span>🐾 <b>familiars</b> that level up</span><span><b>8</b> elite modifiers</span>
      <span>boss <b>Phase II + III</b></span><span><b>Retain / Innate</b> keywords</span>
      <span><b>4</b> Ascensions</span><span>🏆 <b>12</b> achievements</span><span>📅 daily seed</span>
    </div>
    <div class="classes">${classes}</div>
    <div class="ascrow">${asc}</div>
    <p class="subtitle" style="font-size:15px">${esc(ASCENSIONS[app.ascension].text)} · Seed <b>${esc(app.seed)}</b>${app.daily ? ' 📅 <b>Daily Descent</b>' : ''}
      <button class="chip" data-action="reseed">↻ new seed</button>
      <button class="chip" data-action="daily">📅 Daily Descent seed</button></p>
    <div class="helpbox">
      <b>How to play:</b> pick a class, then choose your path on the branching map — fights, elites
      (each with a rolled modifier), rests, shops, events and treasure, ending each act at a boss
      that enters <b>Phase II</b> when wounded. In combat you have <b>3 Energy</b> and a hand of 5:
      click a card (or press <b>1–9</b>), click an enemy to target it, watch the <b>intent</b> above
      each foe, and press <b>E</b> to end your turn. Sequence matters — every card after the first
      builds your <b>⛓ Chain</b>: attacks hit harder, <b>Chain ×3 draws a card, Chain ×5 grants
      Energy</b>, and chain-synergy cards scale with it. Your <b>familiar</b> acts every turn and
      levels up after elites and bosses; <b>🔔 Resonance</b> cards build toward a chime (4 = 7 damage
      to ALL foes, draw 1); <b>Retain</b> cards stay in hand and <b>Innate</b> cards open every fight.
      Bosses enter <b>Phase II</b> at half HP and <b>Phase III</b> at a quarter. Win cards, relics and
      potions, thin your deck at shops, upgrade at rests. Survive all three acts to still the Heart.
      Keys: <b>←/→</b> target · <b>D</b> deck · <b>H</b> help · <b>M</b> mute.
    </div>
    ${app.history?.length ? `<div class="helpbox"><b>Recent descents:</b> ${app.history.slice(0, 5).map((h) =>
      `${h.won ? '🌅' : '🕯'} ${esc(h.cls)} · floor ${h.floor} · score ${h.score} · best chain ×${h.chain}`).join(' &nbsp;·&nbsp; ')}</div>` : ''}
    <div class="helpbox achievements"><b>🏆 Achievements (${(app.achievements ?? []).length}/${ACHIEVEMENTS.length}):</b>
      ${ACHIEVEMENTS.map((a) => {
        const got = (app.achievements ?? []).includes(a.id);
        return `<span class="ach ${got ? 'got' : ''}" title="${esc(a.text)}">${a.glyph} ${esc(a.name)}</span>`;
      }).join(' ')}</div>`;
}

const NODE_META = {
  combat: ['⚔', 'Fight'], elite: ['💀', 'Elite'], rest: ['🔥', 'Rest'], shop: ['🛒', 'Shop'],
  event: ['❓', 'Event'], treasure: ['🎁', 'Treasure'], boss: ['👑', 'BOSS'],
};

export function mapHtml(run) {
  const can = new Set(reachable(run).map((n) => n.id));
  // One coordinate system for edges (SVG) and nodes (absolute %):
  // boss at the top, starting rooms at the bottom.
  const pos = (n) => [12 + n.col * 25.3, 10 + (6 - n.row) * 13.1];
  let lines = '';
  for (const row of run.map.rows) for (const n of row) for (const eid of n.edges) {
    const [x1, y1] = pos(n); const [x2, y2] = pos(run.map.byId[eid]);
    const hot = can.has(eid) && run.at === n.id;
    lines += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${hot ? '#e8b64c' : '#55487a'}" stroke-width="${hot ? 0.55 : 0.32}" stroke-dasharray="1.1 0.9"/>`;
  }
  const body = run.map.rows.flat().map((n) => {
    const [glyph, label] = NODE_META[n.type];
    const [x, y] = pos(n);
    const cls = ['node', n.type, can.has(n.id) ? 'reachable' : '', n.done ? 'done' : ''].join(' ');
    return `<button class="${cls}" data-action="node" data-id="${n.id}" ${can.has(n.id) ? '' : 'disabled'}
      style="left:${x}%;top:${y}%" title="${label}">${glyph}<small>${label}</small></button>`;
  }).join('');
  const legend = Object.values(NODE_META).map(([g, l]) => `<span class="legenditem">${g} ${l}</span>`).join('');
  return `${topBar(run)}
    <div class="maphead">${esc(ACTS[run.act].name)} <span class="actprog">Act ${run.act + 1} of 3 · Floor ${run.floor + 1}</span></div>
    <p class="mapsub">Choose your next room — the boss waits at the crown. Deck (${run.deck.length}): ${Object.entries(deckCounts(run)).map(([k, v]) => `${v} ${k}`).join(' · ')}</p>
    <div class="mapwrap">${actBackdropSvg(run.act, 'map')}<svg class="mapedges" viewBox="0 0 100 100" preserveAspectRatio="none">${lines}</svg>${body}</div>
    <div class="maplegend">${legend}<span class="legenditem gold">— reachable path</span></div>
    ${logHtml(run)}`;
}

export function combatHtml(run, app) {
  const c = run.combat;
  const foes = c.enemies.map((e, i) => {
    const pct = Math.max(0, Math.round(100 * e.hp / e.maxHp));
    const calm = e.intent && e.intent.kind !== 'hit';
    const chip = (cls, text) => `<span class="stchip ${cls}">${text}</span>`;
    const status = [
      e.block ? chip('block', `🛡 Block ${e.block}`) : '',
      e.poison ? chip('poison', `☠ Poison ${e.poison}`) : '',
      e.vuln ? chip('vuln', `💢 Vuln ${e.vuln}`) : '',
      e.weak ? chip('weak', `🌀 Weak ${e.weak}`) : '',
      e.str ? chip('str', `⬆ Str ${e.str}`) : '',
      e.phase3 ? chip('phase', '🔥 PHASE III') : e.phase2 ? chip('phase', '🔥 PHASE II') : '',
    ].filter(Boolean).join('');
    const mod = e.mod ? `<div class="modplate" title="${esc(e.mod.text)}">${e.mod.glyph} ${esc(e.mod.name)} elite</div>` : '';
    return `<div class="foe ${e.def.kind === 'boss' ? 'bossfoe' : ''} ${e.dead ? 'dead' : 'targetable'} ${app.target === i && !e.dead ? 'selected' : ''}"
        data-action="target" data-i="${i}" id="foe-${esc(e.key)}">
      <div class="intent ${calm ? 'calm' : ''}" title="Next move: ${esc(e.intent?.label ?? '')}">${e.dead ? '☠' : esc(intentText(run, e))} ${esc(e.intent?.label ?? '')}</div>
      ${mod}
      <div class="portrait" style="--hue:${e.hue}">${enemyPortraitSvg(e, e.def.kind === 'boss')}</div>
      <div class="name">${esc(e.name)}</div>
      <div class="hpbar"><div style="width:${pct}%"></div><span>♥ ${Math.max(0, e.hp)} / ${e.maxHp}</span></div>
      <div class="status">${status || '&nbsp;'}</div>
    </div>`;
  }).join('');
  const hand = c.hand.map((cardInst, i) => {
    const card = CARD_BY_ID[cardInst.id];
    const afford = !card.fx.unplayable && cardCost(card, cardInst.up) <= c.energy;
    return cardHtml(cardInst, `data-action="card" data-i="${i}"`, !afford, i + 1);
  }).join('');
  const pStatus = [
    c.block ? `<span class="blocktag">🛡 Block ${c.block}</span>` : '',
    c.str ? `⬆ Str ${c.str}` : '', c.dex ? `🧘 Dex ${c.dex}` : '',
    c.regen ? `🌿 Regen ${c.regen}` : '', c.thorns ? `🌵 Thorns ${c.thorns}` : '',
    c.ward ? `⛨ Ward ${c.ward}` : '', c.insight ? `🔮 Insight ${c.insight}` : '',
    c.pWeak ? `🌀 Weak ${c.pWeak}` : '', c.pVuln ? `💢 Vuln ${c.pVuln}` : '',
  ].filter(Boolean).join(' · ');
  const heroPct = Math.max(0, Math.round(100 * run.hp / run.maxHp));
  const hero = `<div class="hero" id="hero">
      <div class="portrait heroport">${heroPortraitSvg(run.cls)}</div>
      <div class="name">${esc(run.cls.name)}</div>
      <div class="hpbar"><div style="width:${heroPct}%"></div><span>♥ ${run.hp} / ${run.maxHp}</span></div>
      <div class="status">${c.block ? `<span class="stchip block">🛡 Block ${c.block}</span>` : ''}${c.str ? `<span class="stchip str">⬆ Str ${c.str}</span>` : ''}</div>
      ${run.familiar ? `<div class="familiar" title="${esc(run.familiar.text)}">${run.familiar.glyph} ${esc(run.familiar.name)} <b>Lv${run.familiar.level}</b><small>${esc(run.familiar.text)}</small></div>` : ''}
    </div>`;
  const pips = [1, 2, 3, 4, 5].map((n) =>
    `<span class="pip${c.chain >= n ? ' lit' : ''}${n === 3 || n === 5 ? ' milestone' : ''}"></span>`).join('');
  const combo = `<span class="combo${c.chain >= 2 ? ' hot' : ''}" title="Chain: cards after the first hit harder; ×3 draws, ×5 grants Energy">
      ⛓ CHAIN ×${c.chain} ${pips}<small>${c.chain >= 5 ? '+⚡ earned' : c.chain >= 3 ? 'draw earned · ×5 = +⚡' : '×3 draw · ×5 +⚡'}</small></span>`;
  const resPips = [1, 2, 3, 4].map((n) =>
    `<span class="pip${(c.resonance ?? 0) >= n ? ' lit' : ''}"></span>`).join('');
  const resonance = `<span class="combo resonance${(c.resonance ?? 0) >= 3 ? ' hot' : ''}" title="Resonance: at 4, chime for 7 damage to ALL foes and draw 1">
      🔔 RESONANCE ${c.resonance ?? 0}/4 ${resPips}<small>chime = 7 dmg ALL + draw</small></span>`;
  return `${topBar(run)}
    <div class="arena">${actBackdropSvg(run.act, c.kind)}<div class="arena-row">${hero}<div class="versus">⚔</div>${foes}</div></div>
    <div class="playerline">
      <span class="energy">${c.energy}<small>ENERGY</small></span>
      ${combo}
      ${resonance}
      <span>Turn ${c.turn}${pStatus ? ` · ${pStatus}` : ''}</span>
      <span class="piles">
        <span class="pile"><b>${c.drawPile.length}</b>Draw</span>
        <span class="pile"><b>${c.discard.length}</b>Discard</span>
        <span class="pile"><b>${c.exhaust.length}</b>Exhaust</span>
      </span>
      <button id="endturn" data-action="endturn">End Turn ⏎</button>
    </div>
    <div class="hand">${hand || '<p class="subtitle">No cards in hand.</p>'}</div>
    ${logHtml(run)}`;
}

export function rewardHtml(run) {
  const r = run.reward;
  const cards = r.cards ? `<p>Choose a card for your deck — or skip and keep it lean.</p>
    <div class="choices">${r.cards.map((id) => cardHtml({ id, up: false }, `data-action="reward-card" data-id="${id}"`)).join('')}</div>
    <button class="bigbtn" data-action="reward-skip">Skip card</button>` :
    `<button class="bigbtn" data-action="reward-skip">Continue</button>`;
  return `${topBar(run)}<div class="panel">
    <h2>${r.kind === 'treasure' ? '🎁 Treasure!' : r.kind === 'boss' ? '👑 Boss felled!' : r.kind === 'elite' ? '💀 Elite felled!' : '⚔ Victory!'}</h2>
    <p>+${r.gold} gold${r.relic ? ` · Relic: ${r.relic.glyph} <b>${esc(r.relic.name)}</b> (${esc(r.relic.text)})` : ''}${r.potion ? ` · Potion: ${r.potion.glyph} ${esc(r.potion.name)}` : ''}</p>
    ${cards}</div>${logHtml(run)}`;
}

export function shopHtml(run) {
  const s = run.shop;
  const cards = s.cards.map((item, i) => `<div class="shopitem">
    ${cardHtml({ id: item.id, up: false }, `data-action="shop-card" data-i="${i}"`, item.sold || run.gold < item.price)}
    <div class="price">${item.sold ? 'SOLD' : `🪙 ${item.price}`}</div></div>`).join('');
  const relic = s.relic ? `<button class="choicebtn" data-action="shop-relic" ${s.relic.sold || run.gold < s.relic.price ? 'disabled' : ''}>
    ${RELIC_BY_ID[s.relic.id].glyph} <b>${esc(RELIC_BY_ID[s.relic.id].name)}</b> — ${esc(RELIC_BY_ID[s.relic.id].text)} · 🪙 ${s.relic.sold ? 'SOLD' : s.relic.price}</button>` : '';
  const potion = `<button class="choicebtn" data-action="shop-potion" ${s.potion.sold || run.gold < s.potion.price || run.potions.length >= 3 ? 'disabled' : ''}>
    ${POTION_BY_ID[s.potion.id].glyph} <b>${esc(POTION_BY_ID[s.potion.id].name)}</b> — ${esc(POTION_BY_ID[s.potion.id].text)} · 🪙 ${s.potion.sold ? 'SOLD' : s.potion.price}</button>`;
  return `${topBar(run)}<div class="panel">
    <h2>🛒 The Sunken Stall</h2>
    <p>"Everything must go. The water insists." You have 🪙 ${run.gold}.</p>
    <div class="shopgrid">${cards}</div>${relic}${potion}
    <button class="choicebtn" data-action="shop-remove" ${s.removed || run.gold < s.removePrice ? 'disabled' : ''}>
      ✂ Remove a card from your deck · 🪙 ${s.removed ? 'done' : s.removePrice}</button>
    <button class="bigbtn" data-action="leave">Leave shop</button>
  </div>${logHtml(run)}`;
}

export function restHtml(run) {
  return `${topBar(run)}<div class="panel">
    <h2>🔥 Cold Brazier</h2>
    <p>A rest site between the drowned floors. Heal, or sharpen what you carry. (♥ ${run.hp}/${run.maxHp})</p>
    <button class="choicebtn" data-action="rest-heal">😴 Rest — heal ${run.ascension >= 2 ? '26%' : '35%'} HP</button>
    <button class="choicebtn" data-action="rest-upgrade">⚒ Smith — upgrade a card</button>
  </div>${logHtml(run)}`;
}

export function eventHtml(run) {
  const ev = run.event;
  const choices = ev.choices.map((ch, i) =>
    `<button class="choicebtn" data-action="event" data-i="${i}">${esc(ch.label)}</button>`).join('');
  return `${topBar(run)}<div class="panel">
    <h2>${ev.glyph} ${esc(ev.title)}</h2><p>${esc(ev.body)}</p>${choices}
  </div>${logHtml(run)}`;
}

export function deckPickHtml(run, app) {
  const mode = app.deckMode; // 'view' | 'upgrade' | 'remove'
  const title = mode === 'upgrade' ? '⚒ Choose a card to upgrade'
    : mode === 'remove' ? '✂ Choose a card to remove' : `🂠 Your deck (${run.deck.length} cards)`;
  const sorted = run.deck.map((c, i) => [c, i])
    .sort((a, b) => CARD_BY_ID[a[0].id].n.localeCompare(CARD_BY_ID[b[0].id].n));
  const cards = sorted.map(([c, i]) => {
    const dis = mode === 'upgrade' && (c.up || CARD_BY_ID[c.id].r === 'curse');
    return cardHtml(c, `data-action="deck-pick" data-i="${i}"`, mode === 'view' || dis);
  }).join('');
  return `${topBar(run)}<div class="panel"><h2>${title}</h2>
    <div class="deckgrid">${cards}</div>
    <button class="bigbtn" data-action="deck-close">${mode === 'view' ? 'Close' : 'Cancel'}</button>
  </div>`;
}

export function endHtml(run, won) {
  const s = run.stats;
  const mins = Math.max(1, Math.round((Date.now() - s.startedAt) / 60000));
  const score = run.floor * 100 + s.kills * 25 + s.damage + (won ? 2000 : 0) + run.hp * 5;
  return `<div class="endtitle">${won ? '🌅 DAWN BREAKS' : '🕯 THE LANTERN DIES'}</div>
    <p class="subtitle">${won
      ? `The Heart of the Gloamspire stills, and ${esc(run.cls.name)} climbs into morning.`
      : `${esc(run.cls.name)} fell on floor ${run.floor + 1} of ${esc(ACTS[run.act].name)}. The spire keeps the deck.`}</p>
    <div class="stats">
      <div class="stat"><b>${score}</b>Score</div>
      <div class="stat"><b>${run.floor + 1}</b>Floors</div>
      <div class="stat"><b>${s.kills}</b>Kills</div>
      <div class="stat"><b>${s.damage}</b>Damage dealt</div>
      <div class="stat"><b>${s.cards}</b>Cards played</div>
      <div class="stat"><b>×${s.bestChain ?? 0}</b>Best chain</div>
      <div class="stat"><b>${run.deck.length}</b>Deck size</div>
      <div class="stat"><b>${run.relics.length}</b>Relics</div>
      <div class="stat"><b>${run.familiar ? `${run.familiar.glyph} Lv${run.familiar.level}` : '—'}</b>Familiar</div>
      <div class="stat"><b>${s.chimes ?? 0}</b>Chimes</div>
      <div class="stat"><b>${mins}m</b>Run time</div>
    </div>
    <div class="helpbox achievements"><b>🏆 Achievements earned this descent:</b>
      ${earnedAchievements(run, won).map((a) => `<span class="ach got" title="${esc(a.text)}">${a.glyph} ${esc(a.name)}</span>`).join(' ') || 'none yet — the spire remembers'}</div>
    <p style="text-align:center"><button class="bigbtn" data-action="again">↻ New descent (seed ${esc(run.seed)})</button></p>
    ${logHtml(run)}`;
}
