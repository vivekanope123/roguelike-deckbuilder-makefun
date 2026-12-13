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
      F('drowned-chorister', 'Drowned Chorister', '🎶', 36, 318, [hit(6, 2, 'Verse ×2'), hex(1, 1, 'Off-Key'), hit(11, 1, 'Crescendo')]),
    ],
    elites: [
      F('stair-warden', 'Stair Warden', '♜', 82, 35, [hit(12), guard(12, 'Bar the Way'), hit(7, 2, 'Sweep ×2'), buff(2)], 'elite'),
      F('flood-mother', 'Flood Mother', '🐙', 74, 175, [hit(6, 3, 'Tentacles ×3'), hex(0, 2, 'Undertow Hex'), hit(15, 1, 'Crush')], 'elite'),
      F('sunken-cantor', 'The Sunken Cantor', '🎤', 88, 300, [curse('doubt', 'Sow Doubt'), hit(8, 2, 'Requiem ×2'), buff(2, 'Swell'), hit(16, 1, 'Final Note')], 'elite'),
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
      F('bramble-hound', 'Bramble Hound', '🐕', 48, 110, [hit(7, 2, 'Maul ×2'), guard(8, 'Thorn Hide'), hit(14, 1, 'Lunge')]),
    ],
    elites: [
      F('briar-knight', 'Briar Knight', '🌹', 108, 330, [hit(14), hit(8, 2, 'Thorn Lance ×2'), guard(14), buff(2)], 'elite'),
      F('moth-sovereign', 'Moth Sovereign', '🦋', 96, 265, [hex(2, 0, 'Dust Blind'), hit(7, 3, 'Wingbeat ×3'), curse('doubt', 'Sow Doubt'), hit(17)], 'elite'),
      F('gallery-saint', 'Gallery Saint', '🗿', 115, 60, [guard(16, 'Stone Veil'), hex(1, 1, 'Judgement'), hit(10, 2, 'Censer ×2'), hit(19, 1, 'Smite')], 'elite'),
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
      F('eclipse-herald', 'Eclipse Herald', '🌒', 58, 275, [hex(0, 2, 'Umbra'), hit(9, 2, 'Corona ×2'), buff(2, 'Darkening')]),
    ],
    elites: [
      F('spire-dragon', 'Spire Dragon', '🐉', 140, 0, [hit(18), hit(9, 3, 'Ember Breath ×3'), guard(16), buff(3)], 'elite'),
      F('twin-heralds', 'Twin Heralds', '👥', 125, 245, [hit(10, 2, 'Duet ×2'), hex(2, 1, 'Discord'), hit(21, 1, 'Crescendo')], 'elite'),
      F('crown-chorister', 'Crown Chorister', '👑', 132, 318, [hit(11, 2, 'Anthem ×2'), curse('lead-weight', 'Crushing Verse'), guard(18, 'Halo Guard'), hit(24, 1, 'Last Refrain')], 'elite'),
    ],
    boss: F('gloam-heart', 'Heart of the Gloamspire', '🫀', 280, 345,
      [hit(19), hit(9, 3, 'Pulse ×3'), curse('lead-weight', 'Crushing Dark'), guard(22, 'Obsidian Shell'), buff(4, 'Awakening'), hit(30, 1, 'Extinction')], 'boss'),
  },
  {
    // Act IV (v4): below the Heart, where the drowned dawn is kept.
    // Beating it ends the run; Endless Descent then loops the spire
    // with scaling foes for score-chasers.
    name: 'Act IV — The Sunken Dawn', tint: '#4a2c1d',
    normals: [
      F('dawn-husk', 'Dawn Husk', '🌅', 64, 28, [hit(14), hit(8, 2, 'First Light ×2'), hex(1, 1, 'Blinding')]),
      F('ember-choir', 'Ember Choir', '🎤', 58, 8, [hit(7, 3, 'Cinder Verse ×3'), buff(2, 'Stoke'), hit(17, 1, 'Crescendo')]),
      F('gear-wraith', 'Gear Wraith', '⚙', 70, 46, [guard(14, 'Rust Veil'), hit(15), hit(9, 2, 'Sawteeth ×2')]),
      F('ash-seraph', 'Ash Seraph', '🪽', 66, 18, [hit(16), curse('doubt', 'Burnt Scripture'), hit(10, 2, 'Wing of Coals ×2')]),
      F('tide-leviathan', 'Tide Leviathan Pup', '🐋', 84, 195, [hit(18), guard(16, 'Blubber'), hit(11, 2, 'Tail Sweep ×2')]),
      F('mirror-duelist', 'The Mirror Duelist', '🪞', 62, 280, [hit(9, 2, 'Your Own Moves ×2'), buff(3, 'Study You'), hit(20, 1, 'Riposte')]),
    ],
    elites: [
      F('sun-eater', 'The Sun-Eater', '🌑', 168, 30, [hit(20), hex(2, 1, 'Eclipse'), hit(11, 3, 'Corona ×3'), buff(3, 'Swallow Light')], 'elite'),
      F('clockwork-saint', 'Clockwork Saint', '🕰', 158, 48, [guard(20, 'Brass Halo'), hit(13, 2, 'Chime ×2'), curse('lead-weight', 'Crushing Hour'), hit(26, 1, 'Final Hour')], 'elite'),
      F('queen-of-ashes', 'Queen of Ashes', '👑', 176, 355, [hit(12, 2, 'Ash Lances ×2'), curse('spore-rot', 'Ash Rot'), buff(3, 'Coronation'), hit(28, 1, 'Pyre Decree')], 'elite'),
    ],
    boss: F('drowned-dawn', 'The Drowned Dawn Itself', '🌄', 340, 24,
      [hit(21), hit(10, 3, 'First Rays ×3'), hex(1, 2, 'Too Bright'), guard(26, 'Horizon Shell'), buff(4, 'Rising'), hit(34, 1, 'Sunrise')], 'boss'),
  },
];

// Familiars: one companion per class, acting every turn and levelling
// after elite and boss victories (max level 5).
export const FAMILIARS = {
  knight: { name: 'Ember Pup', glyph: '🐶', kind: 'bite', text: 'Bites the weakest foe each turn.' },
  alchemist: { name: 'Thorn Sprite', glyph: '🧚', kind: 'venom', text: 'Poisons ALL foes each turn.' },
  oracle: { name: 'Tide Eel', glyph: '🐍', kind: 'tide', text: 'Grants Block each turn; draws every 3rd turn.' },
  cantor: { name: 'Bell Bat', glyph: '🦇', kind: 'chime', text: 'Gains 1 Resonance and nips a foe each turn.' },
  duelist: { name: 'Cinder Fox', glyph: '🦊', kind: 'ember', text: 'Sets the strongest foe Burning each turn.' },
  tinker: { name: 'Scrap Sprite', glyph: '🤖', kind: 'scrap', text: 'Salvages Scrap each turn; zaps a foe every 3rd turn.' },
};

// Codex lore: short entries unlocked in the Codex screen, one per act
// and per system, so the spire's story is readable between descents.
export const LORE = [
  { title: 'The Drowning', glyph: '🌊', body: 'The spire was a lighthouse for a sea that rose indoors. Keepers lit the stair, then the galleries, then the crown — and the water followed the light up.' },
  { title: 'The Ninth Bell', glyph: '🛎', body: 'Eight bells marked the hours. The ninth marked the hour that never came: dawn. Its keeper still tolls for a sunrise the water stole.' },
  { title: 'The Thorn Galleries', glyph: '🌹', body: 'The Queen planted briars against the flood and the briars agreed, then kept growing. Her court is beautiful, patient, and entirely thorns.' },
  { title: 'The Heart', glyph: '🫀', body: 'At the crown the spire grew a heart to pump the sea back down. It beats in the dark, and everything with teeth beats with it.' },
  { title: 'Below the Heart', glyph: '🌄', body: 'Dawn did not vanish. It sank, and waits below the Heart, drowned but lit — Act IV, where the first light fights back.' },
  { title: 'The Chain', glyph: '⛓', body: 'Old keepers sequenced their lantern swings: third swing lit the next room, fifth rang the stair. Sequence is still power here.' },
  { title: 'Resonance', glyph: '🔔', body: 'Sing four true notes in the spire and the stone answers. Cantors call it a chime. The foes call it the worst sound in the world.' },
  { title: 'Burn & Scrap', glyph: '🔥', body: 'Duelists carry fire that keeps eating. Tinkers carry the spire itself, in pieces, and spend it. Both are ways of refusing to drown quietly.' },
  { title: 'Familiars', glyph: '🐾', body: 'Every climber is adopted. The pup, the sprite, the eel, the bat, the fox, the little machine — the spire sends company to those who descend.' },
  { title: 'Ascension', glyph: '👑', body: 'Win, and the spire remembers your shape. Next time it is hungrier: eight Ascensions of sharper teeth for those who ask.' },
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
  { id: 'cantor-bell', name: "Cantor's Bell", glyph: '🎶', text: 'Start each combat with 2 Resonance.' },
  { id: 'familiar-collar', name: 'Familiar Collar', glyph: '🐾', text: 'Your familiar acts 2 stronger.' },
  { id: 'choir-robe', name: 'Choir Robe', glyph: '🧥', text: 'Resonance chimes also heal 3 HP.' },
  { id: 'dawn-medal', name: 'Dawn Medal', glyph: '🏅', text: 'Heal 8 HP after elite and boss victories.' },
  { id: 'gamblers-die', name: "Gambler's Die", glyph: '🎲', text: 'Elites and bosses drop 15 extra gold.' },
  { id: 'paper-crane', name: 'Paper Crane', glyph: '🕊', text: 'The first card you play each combat costs 0.' },
  { id: 'ember-sigil', name: 'Ember Sigil', glyph: '🔥', text: 'Enemies start combat with 2 Burn.' },
  { id: 'gearheart', name: 'Gearheart', glyph: '⚙', text: 'Start each combat with 3 Scrap.' },
  { id: 'ashen-crown', name: 'Ashen Crown', glyph: '👑', text: 'Burn ticks deal +1 damage.' },
  { id: 'scrap-magnet', name: 'Scrap Magnet', glyph: '🧲', text: 'Gain 1 Scrap at the start of each turn.' },
  { id: 'echo-chamber', name: 'Echo Chamber', glyph: '🪞', text: 'The first Echo copy each combat costs 0.' },
  { id: 'dawn-shard', name: 'Dawn Shard', glyph: '🌅', text: 'Heal 3 HP at the start of each combat.' },
  { id: 'gambit-coin', name: "Gambit's Coin", glyph: '🃏', text: 'Gambit cards win their coin flip 65% of the time.' },
  { id: 'bottomless-bell', name: 'Bottomless Bell', glyph: '🔔', text: 'Resonance chimes deal 10 damage instead of 7.' },
];

// Elite modifiers: one is rolled onto every elite, shown in its name
// plate, and changes how the fight must be played.
export const ELITE_MODS = [
  { id: 'armored', name: 'Armored', glyph: '🛡', text: 'Gains 6 Block every turn.' },
  { id: 'frenzied', name: 'Frenzied', glyph: '💢', text: '+2 Strength, −15% HP.' },
  { id: 'regenerating', name: 'Regenerating', glyph: '🌿', text: 'Heals 6 HP every turn.' },
  { id: 'gilded', name: 'Gilded', glyph: '🪙', text: 'Drops 60 extra gold.' },
  { id: 'hexbound', name: 'Hexbound', glyph: '🌀', text: 'Shuffles a Doubt into your discard at fight start.' },
  { id: 'thorned', name: 'Thorned', glyph: '🌵', text: 'Reflects 3 damage when struck.' },
  { id: 'vampiric', name: 'Vampiric', glyph: '🧛', text: 'Heals for half the damage it deals.' },
  { id: 'greedy', name: 'Greedy', glyph: '💰', text: 'Steals 5 gold each time it hits you.' },
  { id: 'burning', name: 'Burning', glyph: '🔥', text: 'Its hits also set your hand ablaze: +1 Weak on you.' },
  { id: 'rusted', name: 'Rusted', glyph: '⚙', text: 'Starts combat Vulnerable 2, but hits +3 harder.' },
  { id: 'mirrored', name: 'Mirrored', glyph: '🪞', text: 'Copies your Strength each turn.' },
  { id: 'ancient', name: 'Ancient', glyph: '🗿', text: '+30% HP, drops a bonus potion and 40 gold.' },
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
  { id: 'resonance', name: 'Chime Draught', glyph: '🔔', text: 'Gain 3 Resonance.' },
  { id: 'familiar', name: 'Familiar Feast', glyph: '🍖', text: 'Your familiar strikes ALL foes for 8.' },
  { id: 'ward', name: 'Wardwine', glyph: '🍷', text: 'Gain 10 Block and 2 Ward.' },
  { id: 'burn', name: 'Dragonfire Flask', glyph: '🐉', text: 'Apply 6 Burn to ALL enemies.' },
  { id: 'scrap', name: 'Scrap Satchel', glyph: '🧲', text: 'Gain 6 Scrap.' },
  { id: 'echo', name: 'Echo Draught', glyph: '🪞', text: 'Draw 2 cards. Gain 1 Energy.' },
  { id: 'cleanse', name: 'Purifying Salts', glyph: '🧂', text: 'Cleanse and heal 8 HP.' },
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
  {
    id: 'bell-tower', title: 'The Ninth Bell Tower', glyph: '🛎',
    body: 'Eight bells hang silent. The ninth is warm, and humming a note only your deck can hear.',
    choices: [
      { label: 'Ring it — gain a random relic, lose 6 HP', fx: { relic: 1, self: 6 } },
      { label: 'Melt a clapper — gain 80 gold', fx: { gold: 80 } },
      { label: 'Leave the silence alone', fx: {} },
    ],
  },
  {
    id: 'familiar-shrine', title: 'Shrine of Small Companions', glyph: '🐾',
    body: 'Tiny pawprints circle a bowl of milk that never sours. Your familiar looks at you, hopeful.',
    choices: [
      { label: 'Feed your familiar — it levels up', fx: { familiarLevel: 1 } },
      { label: 'Drink the milk — heal 15 HP', fx: { heal: 15 } },
      { label: 'Bow and move on', fx: {} },
    ],
  },
  {
    id: 'observatory', title: 'Flooded Observatory', glyph: '🔭',
    body: 'A brass telescope points down into black water, where the stars are drowning slowly.',
    choices: [
      { label: 'Chart the drowned stars — add a rare card', fx: { rareCard: 1 } },
      { label: 'Salvage the lenses — gain 65 gold, take a Doubt', fx: { gold: 65, curse: 'doubt' } },
      { label: 'Close the dome', fx: {} },
    ],
  },
  {
    id: 'thorn-market', title: 'The Thorn Market', glyph: '🌹',
    body: 'Stalls grown from living briar. Everything is priced in memories, but gold works too.',
    choices: [
      { label: 'Sell a memory — remove a card, gain 40 gold', fx: { removeRandom: 1, gold: 40 } },
      { label: 'Buy thorn tea — heal 20 HP for 30 gold', fx: { gold: -30, heal: 20 } },
      { label: 'Keep your memories', fx: {} },
    ],
  },
  {
    id: 'ash-duel', title: 'The Ash Duelist\'s Grave', glyph: '🗡',
    body: 'A duelist\'s blade stands in warm ash, still smouldering years after the fire. It wants one more fight.',
    choices: [
      { label: 'Take the blade — add a rare card, lose 7 HP', fx: { rareCard: 1, self: 7 } },
      { label: 'Bank the coals — gain a potion', fx: { potion: 1 } },
      { label: 'Bow and pass', fx: {} },
    ],
  },
  {
    id: 'clockwork-shrine', title: 'Shrine of the Gearheart', glyph: '⚙',
    body: 'A brass heart beats in a glass case, ticking your name in Morse. The Tinkers left tools beside it.',
    choices: [
      { label: 'Wind it — gain a relic, lose 5 HP', fx: { relic: 1, self: 5 } },
      { label: 'Salvage the tools — gain 75 gold', fx: { gold: 75 } },
      { label: 'Listen, then leave', fx: {} },
    ],
  },
  {
    id: 'drowned-dawn', title: 'A Crack of Dawn', glyph: '🌅',
    body: 'Light leaks through a crack in the spire wall — real dawn, far below. Your lantern leans toward it.',
    choices: [
      { label: 'Bask — heal 30% HP', fx: { healPct: 30 } },
      { label: 'Bottle the light — gain 2 potions\' worth of luck (potion + 40 gold)', fx: { potion: 1, gold: 40 } },
      { label: 'Shade your eyes and climb', fx: {} },
    ],
  },
  {
    id: 'echo-well', title: 'The Echo Well', glyph: '🪞',
    body: 'Shout into the well and your voice returns twice, the second time saying something you have not said yet.',
    choices: [
      { label: 'Shout your name — upgrade 2 random cards', fx: { upgradeRandom: 2 } },
      { label: 'Shout a secret — gain 90 gold, take a Doubt', fx: { gold: 90, curse: 'doubt' } },
      { label: 'Stay silent', fx: {} },
    ],
  },
  {
    id: 'familiar-race', title: 'The Familiar Races', glyph: '🐾',
    body: 'Sprites bet acorns on familiars racing the stair rail. Yours is already stretching.',
    choices: [
      { label: 'Enter your familiar — it levels up', fx: { familiarLevel: 1 } },
      { label: 'Bet 40 gold on yours — double or nothing', fx: { gamble: 40 } },
      { label: 'Just watch, cheering', fx: {} },
    ],
  },
  {
    id: 'sunken-casino', title: 'The Sunken Casino', glyph: '🎲',
    body: 'A roulette wheel turns slowly underwater, attended by a crab in a bow tie. The house edge is literal: the table is tilted.',
    choices: [
      { label: 'Bet 60 gold — double or nothing', fx: { gamble: 60 } },
      { label: 'Buy the crab a drink — gain a rare card for 80 gold', fx: { gold: -80, rareCard: 1 } },
      { label: 'Keep your gold dry', fx: {} },
    ],
  },
];
