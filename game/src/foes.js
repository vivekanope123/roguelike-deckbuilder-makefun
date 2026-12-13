// Bestiary, relics, potions and events. Enemy behaviour is a move
// list the engine cycles or weights; intents are shown before they land.
// Move kinds: hit (dmg x hits), guard (block), buff (str), hex (weak/
// vuln on you), curse (add card), summon is boss-only flavour via hit.

const F = (id, name, glyph, hp, hue, moves, kind = 'normal') =>
  ({ id, name, glyph, hp, hue, moves, kind });
const hit = (dmg, hits = 1, label) => ({ kind: 'hit', dmg, hits, label: label ?? 'Attack' });
const guard = (block, label = 'Guard') => ({ kind: 'guard', block, label });
const buff = (str, label = 'Rage') => ({ kind: 'buff', str, label });
const hex = (weak = 0, vuln = 0, label = 'Hex') => ({ kind: 'hex', weak, vuln, label });
const curse = (card, label = 'Curse') => ({ kind: 'curse', card, label });

export const ACTS = [
  {
    name: 'Act I — The Drowned Stair', tint: '#1d3a4a',
    normals: [
      F('mire-hound', 'Mire Hound', '🐺', 34, 150, [hit(7), hit(5, 2, 'Snap ×2'), guard(6)]),
      F('silt-wraith', 'Silt Wraith', '👻', 28, 190, [hit(8), hex(1, 0, 'Chill'), hit(10, 1, 'Drown Grasp')]),
      F('cistern-rat', 'Cistern Rat', '🐀', 22, 90, [hit(4, 2, 'Gnaw ×2'), hit(6)]),
      F('bell-ringer', 'Drowned Bell-Ringer', '🔔', 40, 45, [hit(9), guard(9, 'Toll'), buff(2, 'Frenzy')]),
      F('lantern-moth', 'Lantern Moth', '🦋', 26, 55, [hit(5, 2, 'Wing Dust ×2'), hex(0, 1, 'Dim the Light'), hit(9, 1, 'Singe')]),
    ],
    elites: [
      F('stair-warden', 'Stair Warden', '♜', 82, 35, [hit(12), guard(12, 'Bar the Way'), hit(7, 2, 'Sweep ×2'), buff(2)], 'elite'),
      F('flood-mother', 'Flood Mother', '🐙', 74, 175, [hit(6, 3, 'Tentacles ×3'), hex(0, 2, 'Undertow Hex'), hit(15, 1, 'Crush')], 'elite'),
    ],
    boss: F('keeper', 'Keeper of the Ninth Bell', '🛎', 150, 40,
      [hit(13), hit(6, 3, 'Tolling ×3'), guard(16, 'Bronze Skin'), buff(3, 'Resonance'), hit(19, 1, 'Final Toll')], 'boss'),
  },
  {
    name: 'Act II — The Thorn Galleries', tint: '#27402a',
    normals: [
      F('thorn-sprite', 'Thorn Sprite', '🧚', 38, 120, [hit(6, 2, 'Darts ×2'), hex(1, 0, 'Itch'), hit(11)]),
      F('gallery-golem', 'Gallery Golem', '🗿', 58, 80, [hit(13), guard(11), hit(9, 2, 'Slam ×2')]),
      F('spore-priest', 'Spore Priest', '🍄', 44, 280, [curse('spore-rot', 'Sow Rot'), hit(9), hex(0, 1, 'Mildew')]),
      F('glass-fox', 'Glass Fox', '🦊', 36, 20, [hit(5, 3, 'Shards ×3'), hit(12, 1, 'Pounce')]),
      F('hedge-witch', 'Hedge Witch', '🧙', 46, 140, [hex(1, 1, 'Bramble Hex'), hit(8, 2, 'Thorn Bolts ×2'), curse('doubt', 'Sow Doubt')]),
    ],
    elites: [
      F('briar-knight', 'Briar Knight', '🌹', 108, 330, [hit(14), hit(8, 2, 'Thorn Lance ×2'), guard(14), buff(2)], 'elite'),
      F('moth-sovereign', 'Moth Sovereign', '🦋', 96, 265, [hex(2, 0, 'Dust Blind'), hit(7, 3, 'Wingbeat ×3'), curse('doubt', 'Sow Doubt'), hit(17)], 'elite'),
    ],
    boss: F('thorn-queen', 'The Thorn Queen', '👸', 205, 320,
      [hit(16), curse('spore-rot', 'Rot Bloom'), hit(8, 3, 'Rose Storm ×3'), guard(18, 'Petal Aegis'), buff(3, 'Verdant Fury'), hit(24, 1, 'Execution Vine')], 'boss'),
  },
  {
    name: 'Act III — The Gloamspire Crown', tint: '#33254d',
    normals: [
      F('void-acolyte', 'Void Acolyte', '🌑', 52, 260, [hit(12), hex(0, 2, 'Unmaking'), hit(8, 2, 'Starfall ×2')]),
      F('crown-sentinel', 'Crown Sentinel', '♞', 72, 230, [guard(15), hit(16), hit(10, 2, 'Twin Lances ×2')]),
      F('gloam-bat', 'Gloam Bat', '🦇', 40, 290, [hit(6, 3, 'Flurry ×3'), hit(13, 1, 'Dive')]),
      F('mirror-saint', 'Mirror Saint', '🪞', 60, 200, [buff(3, 'Reflect'), hit(14), guard(12), hex(1, 1, 'Inversion')]),
      F('choir-of-teeth', 'Choir of Teeth', '🦷', 56, 355, [hit(7, 3, 'Harmony ×3'), hex(0, 2, 'Discord'), hit(16, 1, 'Crescendo Bite')]),
    ],
    elites: [
      F('spire-dragon', 'Spire Dragon', '🐉', 140, 0, [hit(18), hit(9, 3, 'Ember Breath ×3'), guard(16), buff(3)], 'elite'),
      F('twin-heralds', 'Twin Heralds', '👥', 125, 245, [hit(10, 2, 'Duet ×2'), hex(2, 1, 'Discord'), hit(21, 1, 'Crescendo')], 'elite'),
    ],
    boss: F('gloam-heart', 'Heart of the Gloamspire', '🫀', 280, 345,
      [hit(19), hit(9, 3, 'Pulse ×3'), curse('lead-weight', 'Crushing Dark'), guard(22, 'Obsidian Shell'), buff(4, 'Awakening'), hit(30, 1, 'Extinction')], 'boss'),
  },
];

export const RELICS = [
  { id: 'lantern', name: 'Everlit Lantern', glyph: '🏮', text: 'Start each combat with 6 Block.' },
  { id: 'thornvial', name: 'Thorn Vial', glyph: '🧪', text: 'Enemies start combat with 3 Poison.' },
  { id: 'tideglass', name: 'Tideglass', glyph: '🔭', text: 'Draw 1 extra card on turn 1.' },
  { id: 'brass-key', name: 'Brass Stair-Key', glyph: '🗝', text: 'Gain 25% more gold.' },
  { id: 'iron-heart', name: 'Iron Heart', glyph: '🫀', text: 'Gain 12 Max HP. Heal 12.' },
  { id: 'war-drum', name: 'War Drum', glyph: '🥁', text: 'Start each combat with 1 Strength.' },
  { id: 'silk-cloak', name: 'Silk Cloak', glyph: '🧣', text: 'Start each combat with 1 Dexterity.' },
  { id: 'ember-flask', name: 'Ember Flask', glyph: '🍶', text: 'Heal 4 HP after each combat.' },
  { id: 'hourglass', name: 'Cracked Hourglass', glyph: '⏳', text: 'Gain 1 Energy on turn 1 of each combat.' },
  { id: 'blood-ruby', name: 'Blood Ruby', glyph: '♦', text: 'Elites and bosses drop an extra card choice.' },
  { id: 'moth-wing', name: 'Moth Wing', glyph: '🦋', text: 'Card removal at shops is free.' },
  { id: 'spare-battery', name: 'Spare Battery', glyph: '🔋', text: 'Gain 1 extra Energy every 3rd turn.' },
  { id: 'thorn-charm', name: 'Thorn Charm', glyph: '🌵', text: 'Gain 2 Thorns in every combat.' },
  { id: 'oracle-coin', name: 'Oracle Coin', glyph: '🪙', text: 'Shops charge 20% less.' },
  { id: 'phoenix-ash', name: 'Phoenix Ash', glyph: '🔥', text: 'The first time you would die, revive at 30% HP instead.' },
  { id: 'metronome', name: 'Brass Metronome', glyph: '🎼', text: 'Reaching Chain ×3 also grants 1 Energy.' },
  { id: 'encore-bell', name: 'Encore Bell', glyph: '🎭', text: 'Reaching Chain ×5 heals 3 HP.' },
  { id: 'gilded-bell', name: 'Gilded Bell', glyph: '🔔', text: 'Elites and bosses drop 30 extra gold.' },
];

// Elite modifiers: one is rolled onto every elite, shown in its name
// plate, and changes how the fight must be played.
export const ELITE_MODS = [
  { id: 'armored', name: 'Armored', glyph: '🛡', text: 'Gains 6 Block every turn.' },
  { id: 'frenzied', name: 'Frenzied', glyph: '💢', text: '+2 Strength, −15% HP.' },
  { id: 'regenerating', name: 'Regenerating', glyph: '🌿', text: 'Heals 6 HP every turn.' },
  { id: 'gilded', name: 'Gilded', glyph: '🪙', text: 'Drops 60 extra gold.' },
  { id: 'hexbound', name: 'Hexbound', glyph: '🌀', text: 'Shuffles a Doubt into your discard at fight start.' },
];
export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));

export const POTIONS = [
  { id: 'heal', name: 'Mend Draught', glyph: '🧴', text: 'Heal 14 HP.' },
  { id: 'energy', name: 'Spark Tonic', glyph: '⚡', text: 'Gain 2 Energy.' },
  { id: 'block', name: 'Stonebrew', glyph: '🪨', text: 'Gain 14 Block.' },
  { id: 'fire', name: 'Ember Bomb', glyph: '💣', text: 'Deal 16 damage to ALL enemies.' },
  { id: 'draw', name: 'Clarity Phial', glyph: '💎', text: 'Draw 3 cards.' },
  { id: 'strength', name: 'Giant\'s Sip', glyph: '💪', text: 'Gain 2 Strength.' },
  { id: 'tempo', name: 'Tempo Tonic', glyph: '🎵', text: 'Gain 1 Energy. Draw 2 cards.' },
];
export const POTION_BY_ID = Object.fromEntries(POTIONS.map((p) => [p.id, p]));

export const EVENTS = [
  {
    id: 'fountain', title: 'The Weeping Fountain', glyph: '⛲',
    body: 'Black water weeps upward from a cracked basin. It smells of rain and old coins.',
    choices: [
      { label: 'Drink deep — heal 25% HP', fx: { healPct: 25 } },
      { label: 'Fish for coins — gain 60 gold, take a Doubt', fx: { gold: 60, curse: 'doubt' } },
      { label: 'Walk away', fx: {} },
    ],
  },
  {
    id: 'shrine', title: 'Shrine of Small Hours', glyph: '🕰',
    body: 'A shrine to the minutes nobody used. Offerings of bent nails and bus tickets.',
    choices: [
      { label: 'Offer 40 gold — upgrade a random card', fx: { gold: -40, upgradeRandom: 1 } },
      { label: 'Pray — gain a random potion', fx: { potion: 1 } },
      { label: 'Leave it be', fx: {} },
    ],
  },
  {
    id: 'gambler', title: 'The Stair Gambler', glyph: '🎲',
    body: '"One roll, traveller. The spire loves a wager almost as much as I do."',
    choices: [
      { label: 'Bet 50 gold — double or nothing', fx: { gamble: 50 } },
      { label: 'Buy a relic for 90 gold', fx: { gold: -90, relic: 1 } },
      { label: 'Decline politely', fx: {} },
    ],
  },
  {
    id: 'library', title: 'Drowned Library', glyph: '📚',
    body: 'Shelves sag under waterlogged treatises. One book is still dry, and warm.',
    choices: [
      { label: 'Read it — add a rare card', fx: { rareCard: 1 } },
      { label: 'Burn it for warmth — heal 12, remove a card', fx: { heal: 12, removeRandom: 1 } },
      { label: 'Close the door quietly', fx: {} },
    ],
  },
  {
    id: 'forge', title: 'Abandoned Forge', glyph: '⚒',
    body: 'The coals remember being hot. Your deck feels heavier here, in a good way.',
    choices: [
      { label: 'Reforge — upgrade 2 random cards, lose 6 HP', fx: { upgradeRandom: 2, self: 6 } },
      { label: 'Take the tools — gain a relic', fx: { relic: 1 } },
      { label: 'Move on', fx: {} },
    ],
  },
  {
    id: 'choir', title: 'The Sunken Choir', glyph: '🎵',
    body: 'Voices harmonise under black water, keeping perfect time. Your cards hum along.',
    choices: [
      { label: 'Sing the third part — gain the Brass Metronome\'s rhythm (random relic)', fx: { relic: 1 } },
      { label: 'Hold your breath — heal 18 HP, take a Spore Rot', fx: { heal: 18, curse: 'spore-rot' } },
      { label: 'Hum quietly and leave', fx: {} },
    ],
  },
  {
    id: 'mirror', title: 'Hall of Wet Mirrors', glyph: '🪞',
    body: 'Every mirror shows you one turn ahead, playing a card you do not own yet.',
    choices: [
      { label: 'Take the shown card — add a rare card, lose 5 HP', fx: { rareCard: 1, self: 5 } },
      { label: 'Shatter a mirror — gain 70 gold', fx: { gold: 70 } },
      { label: 'Cover your eyes and pass', fx: {} },
    ],
  },
  {
    id: 'tidepool', title: 'Tidepool of Small Hours', glyph: '🌊',
    body: 'A pool that reflects last Tuesday. Something glints at the bottom, twice.',
    choices: [
      { label: 'Reach in twice — gain 2 potions', fx: { potion: 1 } },
      { label: 'Drink yesterday — upgrade a random card', fx: { upgradeRandom: 1 } },
      { label: 'Let the tide keep it', fx: {} },
    ],
  },
];
