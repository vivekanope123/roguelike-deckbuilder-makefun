// The card pool. Cards are pure data: the engine reads `fx`, the UI
// renders text from the same numbers, so balance lives in one place.
// fx keys: dmg hits block draw energy vuln weak poison str dex heal
//          aoe exhaust self gold regen thorns ward insight curseAdd
//          resonate (build toward a chime) · keywords: retain, innate

export const CLASSES = [
  {
    id: 'knight', name: 'Lantern Knight', glyph: '♞', hue: 42,
    blurb: 'A warden of the last lit stair. Big blocks, heavier replies, and a lantern that never quite goes out.',
    hp: 82, gold: 99, relic: 'lantern',
    deck: ['cleave-strike', 'cleave-strike', 'cleave-strike', 'cleave-strike', 'bulwark', 'bulwark', 'bulwark', 'bulwark', 'lantern-swing', 'oathbound'],
  },
  {
    id: 'alchemist', name: 'Thorn Alchemist', glyph: '⚗', hue: 130,
    blurb: 'Brews venom from spire-thorn and patience. Poison stacks while the thorns do the arguing.',
    hp: 68, gold: 99, relic: 'thornvial',
    deck: ['prick', 'prick', 'prick', 'prick', 'barkskin', 'barkskin', 'barkskin', 'barkskin', 'venom-dart', 'briar-mantle'],
  },
  {
    id: 'oracle', name: 'Tide Oracle', glyph: '☾', hue: 205,
    blurb: 'Reads the flood that drowned the lower spire. Draws deep, strikes in flurries, drowns the rest.',
    hp: 70, gold: 120, relic: 'tideglass',
    deck: ['ripple', 'ripple', 'ripple', 'ripple', 'undertow', 'undertow', 'undertow', 'undertow', 'moon-reading', 'double-current'],
  },
  {
    id: 'cantor', name: 'Gloam Cantor', glyph: '🎶', hue: 318,
    blurb: 'Sings the spire back to sleep, one tolling verse at a time. Builds Resonance until the whole room chimes.',
    hp: 74, gold: 110, relic: 'cantor-bell',
    deck: ['hymn-note', 'hymn-note', 'hymn-note', 'hymn-note', 'veil-psalm', 'veil-psalm', 'veil-psalm', 'veil-psalm', 'tolling-word', 'choir-ward'],
  },
];

const C = (id, n, c, t, r, cls, g, fx, extra = {}) => ({ id, n, c, t, r, cls, g, fx, ...extra });

export const CARDS = [
  // --- starters ---
  C('cleave-strike', 'Cleave Strike', 1, 'attack', 'starter', 'knight', '⚔', { dmg: 8 }),
  C('bulwark', 'Bulwark', 1, 'skill', 'starter', 'knight', '🛡', { block: 6 }),
  C('lantern-swing', 'Lantern Swing', 1, 'attack', 'starter', 'knight', '🏮', { dmg: 5, vuln: 1 }),
  C('oathbound', 'Oathbound', 1, 'skill', 'starter', 'knight', '✦', { block: 4, draw: 1 }),
  C('prick', 'Thorn Prick', 1, 'attack', 'starter', 'alchemist', '🌿', { dmg: 4, poison: 2 }),
  C('barkskin', 'Barkskin', 1, 'skill', 'starter', 'alchemist', '🪵', { block: 5 }),
  C('venom-dart', 'Venom Dart', 0, 'attack', 'starter', 'alchemist', '🎯', { dmg: 3, poison: 3, exhaust: 1 }),
  C('briar-mantle', 'Briar Mantle', 1, 'skill', 'starter', 'alchemist', '🌵', { block: 5, thorns: 1 }),
  C('ripple', 'Ripple Cut', 1, 'attack', 'starter', 'oracle', '🌊', { dmg: 7, hits: 1 }),
  C('undertow', 'Undertow', 1, 'skill', 'starter', 'oracle', '🌀', { block: 7, draw: 1 }),
  C('moon-reading', 'Moon Reading', 0, 'skill', 'starter', 'oracle', '🌙', { draw: 2, exhaust: 1 }),
  C('double-current', 'Double Current', 1, 'attack', 'starter', 'oracle', '〰', { dmg: 3, hits: 2 }),
  C('hymn-note', 'Hymn Note', 1, 'attack', 'starter', 'cantor', '🎵', { dmg: 6, resonate: 1 }),
  C('veil-psalm', 'Veil Psalm', 1, 'skill', 'starter', 'cantor', '🎼', { block: 6, resonate: 1 }),
  C('tolling-word', 'Tolling Word', 0, 'attack', 'starter', 'cantor', '🔔', { dmg: 4, resonate: 1, exhaust: 1 }),
  C('choir-ward', 'Choir Ward', 1, 'skill', 'starter', 'cantor', '🕯', { block: 4, heal: 2 }),

  // --- knight pool ---
  C('ember-arc', 'Ember Arc', 2, 'attack', 'common', 'knight', '🔥', { dmg: 11, vuln: 2 }),
  C('shield-wall', 'Shield Wall', 2, 'skill', 'common', 'knight', '🧱', { block: 13 }),
  C('pommel', 'Pommel Oath', 1, 'attack', 'common', 'knight', '🔨', { dmg: 6, draw: 1 }),
  C('kindled-rage', 'Kindled Rage', 1, 'power', 'uncommon', 'knight', '♨', { str: 2 }),
  C('sunfall', 'Sunfall Blow', 3, 'attack', 'rare', 'knight', '☀', { dmg: 24, vuln: 2 }),
  C('aegis-rite', 'Aegis Rite', 2, 'power', 'rare', 'knight', '⛨', { ward: 4 }),
  C('reckoning', 'Reckoning', 2, 'attack', 'uncommon', 'knight', '⚖', { dmg: 8, hits: 2 }, { cheapUp: 1 }),
  C('second-wind', 'Second Wind', 1, 'skill', 'uncommon', 'knight', '💨', { heal: 5, exhaust: 1 }),

  // --- alchemist pool ---
  C('acid-rain', 'Acid Rain', 2, 'attack', 'uncommon', 'alchemist', '🌧', { dmg: 5, poison: 4, aoe: 1 }),
  C('catalyst-bloom', 'Catalyst Bloom', 1, 'skill', 'rare', 'alchemist', '🌸', { poison: 7 }, { cheapUp: 1 }),
  C('photosynth', 'Photosynthesis', 1, 'power', 'uncommon', 'alchemist', '🍃', { regen: 3 }),
  C('bramble-lash', 'Bramble Lash', 1, 'attack', 'common', 'alchemist', '🪢', { dmg: 7, weak: 1 }),
  C('spore-cloud', 'Spore Cloud', 1, 'skill', 'common', 'alchemist', '🍄', { weak: 2, block: 4, aoe: 1 }),
  C('thorn-crown', 'Thorn Crown', 2, 'power', 'rare', 'alchemist', '👑', { thorns: 4 }),
  C('distill', 'Distill', 0, 'skill', 'common', 'alchemist', '🧪', { energy: 1, draw: 1, exhaust: 1 }),
  C('grave-root', 'Grave Root', 2, 'attack', 'uncommon', 'alchemist', '🪦', { dmg: 10, poison: 5 }),

  // --- oracle pool ---
  C('tidal-flurry', 'Tidal Flurry', 1, 'attack', 'common', 'oracle', '💧', { dmg: 3, hits: 3 }),
  C('foresight', 'Foresight', 1, 'power', 'uncommon', 'oracle', '🔮', { insight: 1 }),
  C('drown', 'Drown', 2, 'attack', 'uncommon', 'oracle', '🫧', { dmg: 13, weak: 2 }),
  C('moon-tide', 'Moon Tide', 2, 'skill', 'rare', 'oracle', '🌕', { draw: 3, energy: 1 }),
  C('glass-wave', 'Glass Wave', 2, 'attack', 'rare', 'oracle', '🪞', { dmg: 7, hits: 2, aoe: 1 }),
  C('still-pool', 'Still Pool', 1, 'skill', 'common', 'oracle', '🪷', { block: 7, draw: 1 }),
  C('undertow-drag', 'Drag Below', 1, 'attack', 'common', 'oracle', '⚓', { dmg: 6, vuln: 2 }),
  C('star-chart', 'Star Chart', 0, 'skill', 'uncommon', 'oracle', '✨', { draw: 1, energy: 1, exhaust: 1 }),

  // --- shared pool ---
  C('wild-swing', 'Wild Swing', 1, 'attack', 'common', 'any', '🪓', { dmg: 9, self: 2 }),
  C('iron-stance', 'Iron Stance', 1, 'skill', 'common', 'any', '🧘', { block: 8 }),
  C('feint', 'Feint', 0, 'skill', 'common', 'any', '🎭', { weak: 1, draw: 1 }),
  C('blood-price', 'Blood Price', 0, 'skill', 'uncommon', 'any', '🩸', { energy: 2, self: 4, exhaust: 1 }),
  C('battle-trance', 'Battle Trance', 1, 'power', 'uncommon', 'any', '🌀', { str: 1, dex: 1 }),
  C('shatterpoint', 'Shatterpoint', 2, 'attack', 'uncommon', 'any', '💥', { dmg: 15 }),
  C('guardian-angel', 'Pale Guardian', 2, 'skill', 'rare', 'any', '🕊', { block: 16, heal: 4 }),
  C('greed', 'Gilded Greed', 1, 'skill', 'uncommon', 'any', '🪙', { gold: 18, draw: 1, exhaust: 1 }),
  C('echo-strike', 'Echo Strike', 1, 'attack', 'rare', 'any', '🔔', { dmg: 5, hits: 3 }, { cheapUp: 1 }),
  C('last-stand', 'Last Stand', 2, 'power', 'rare', 'any', '🏔', { dex: 2, ward: 2 }),
  C('cleansing-fire', 'Cleansing Fire', 1, 'attack', 'uncommon', 'any', '🕯', { dmg: 8, aoe: 1, exhaust: 1 }),
  C('whetstone', 'Whetstone', 1, 'power', 'common', 'any', '🪨', { str: 1 }),

  // --- v2 chain-synergy pool: cards that reward sequencing a turn ---
  C('lantern-waltz', 'Lantern Waltz', 1, 'attack', 'common', 'knight', '💃', { dmg: 5, chainDmg: 2 }),
  C('bell-keeper-oath', "Bell-Keeper's Oath", 2, 'skill', 'uncommon', 'knight', '🛎', { block: 9, chainBlock: 3, draw: 1 }),
  C('thorn-metronome', 'Thorn Metronome', 1, 'power', 'uncommon', 'alchemist', '🎼', { thorns: 2, regen: 1 }),
  C('venom-crescendo', 'Venom Crescendo', 2, 'attack', 'rare', 'alchemist', '🎻', { dmg: 6, poison: 4, chainDmg: 2 }),
  C('tide-reprise', 'Tide Reprise', 0, 'skill', 'common', 'oracle', '🔁', { block: 2, chainBlock: 2, draw: 1, exhaust: 1 }),
  C('ninth-wave', 'The Ninth Wave', 3, 'attack', 'rare', 'oracle', '🌊', { dmg: 9, hits: 2, chainDmg: 1 }),
  C('encore', 'Encore!', 0, 'skill', 'rare', 'any', '🎭', { draw: 2, chainBlock: 2, exhaust: 1 }),
  C('duet-of-bells', 'Duet of Bells', 1, 'attack', 'uncommon', 'any', '🔔', { dmg: 4, hits: 2, chainDmg: 1 }),
  C('gilded-parry', 'Gilded Parry', 1, 'skill', 'common', 'any', '🪙', { block: 7, gold: 6 }),

  // --- cantor pool: Resonance singers (4 Resonance = a chime) ---
  C('crescendo-choir', 'Crescendo Choir', 2, 'attack', 'uncommon', 'cantor', '🎤', { dmg: 8, resonate: 2 }),
  C('minor-key', 'Minor Key', 1, 'skill', 'common', 'cantor', '🎹', { weak: 2, resonate: 1, aoe: 1 }),
  C('grand-finale', 'Grand Finale', 3, 'attack', 'rare', 'cantor', '🎆', { dmg: 10, hits: 2, resonate: 2 }),
  C('call-and-response', 'Call & Response', 1, 'skill', 'common', 'cantor', '📣', { draw: 2, resonate: 1 }),
  C('bass-bell', 'Bass Bell', 1, 'skill', 'uncommon', 'cantor', '🛎', { block: 10, resonate: 1 }),
  C('silence', 'Silence', 2, 'skill', 'rare', 'cantor', '🤫', { weak: 2, vuln: 1, block: 6, aoe: 1 }),

  // --- v3 keyword pool: Retain (stays in hand) and Innate (opening hand) ---
  C('patient-blade', 'Patient Blade', 2, 'attack', 'uncommon', 'any', '🗡', { dmg: 13 }, { retain: 1 }),
  C('first-light', 'First Light', 0, 'skill', 'uncommon', 'any', '🌅', { draw: 2, exhaust: 1 }, { innate: 1 }),
  C('held-breath', 'Held Breath', 1, 'skill', 'common', 'any', '🫧', { block: 10 }, { retain: 1 }),
  C('dawn-banner', 'Dawn Banner', 1, 'power', 'rare', 'any', '🚩', { str: 1, dex: 1 }, { innate: 1 }),
  C('lantern-keeper-oath', "Keeper's Oath", 1, 'skill', 'common', 'knight', '🏮', { block: 9, draw: 1 }, { innate: 1 }),
  C('thorn-lullaby', 'Thorn Lullaby', 1, 'skill', 'uncommon', 'alchemist', '🌙', { poison: 7, weak: 1 }, { retain: 1 }),
  C('tide-anchor', 'Tide Anchor', 1, 'skill', 'common', 'oracle', '⚓', { block: 8, draw: 1 }, { retain: 1 }),
  C('opening-verse', 'Opening Verse', 0, 'skill', 'common', 'cantor', '📜', { resonate: 2, draw: 1, exhaust: 1 }, { innate: 1 }),

  // --- curses & status (added by enemies and events) ---
  C('doubt', 'Doubt', 0, 'curse', 'curse', 'any', '❓', { unplayable: 1 }),
  C('spore-rot', 'Spore Rot', 0, 'status', 'curse', 'any', '🦠', { unplayable: 1, rot: 1 }),
  C('lead-weight', 'Lead Weight', 1, 'curse', 'curse', 'any', '🏋', { exhaust: 1 }),
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));

export function upgradedFx(card, up) {
  const fx = { ...card.fx };
  if (!up) return fx;
  if (fx.dmg) fx.dmg += fx.hits > 1 ? 2 : 3;
  if (fx.block) fx.block += 3;
  for (const k of ['vuln', 'weak', 'poison', 'str', 'dex', 'regen', 'thorns', 'ward', 'draw', 'heal']) {
    if (fx[k]) fx[k] += k === 'heal' ? 3 : 1;
  }
  if (fx.gold) fx.gold += 10;
  if (fx.chainDmg) fx.chainDmg += 1;
  if (fx.chainBlock) fx.chainBlock += 1;
  return fx;
}

export function cardCost(card, up) {
  return Math.max(0, card.c - (up && card.cheapUp ? 1 : 0));
}

export function describeCard(card, up) {
  const fx = upgradedFx(card, up);
  if (fx.unplayable) return fx.rot ? 'Unplayable. Lose 1 HP at end of turn.' : 'Unplayable. It only sits there, doubting.';
  const parts = [];
  if (fx.dmg) parts.push(`Deal ${fx.dmg}${fx.hits > 1 ? ` × ${fx.hits}` : ''} damage${fx.aoe ? ' to ALL enemies' : ''}.`);
  if (fx.block) parts.push(`Gain ${fx.block} Block.`);
  if (fx.vuln) parts.push(`Apply ${fx.vuln} Vulnerable${fx.aoe ? ' to all' : ''}.`);
  if (fx.weak) parts.push(`Apply ${fx.weak} Weak${fx.aoe ? ' to all' : ''}.`);
  if (fx.poison) parts.push(`Apply ${fx.poison} Poison${fx.aoe ? ' to all' : ''}.`);
  if (fx.str) parts.push(`Gain ${fx.str} Strength.`);
  if (fx.dex) parts.push(`Gain ${fx.dex} Dexterity.`);
  if (fx.regen) parts.push(`Regenerate ${fx.regen} HP each turn.`);
  if (fx.thorns) parts.push(`Gain ${fx.thorns} Thorns.`);
  if (fx.ward) parts.push(`Gain ${fx.ward} Block each turn.`);
  if (fx.insight) parts.push(`Draw ${fx.insight} extra card each turn.`);
  if (fx.draw) parts.push(`Draw ${fx.draw} card${fx.draw > 1 ? 's' : ''}.`);
  if (fx.energy) parts.push(`Gain ${fx.energy} Energy.`);
  if (fx.heal) parts.push(`Heal ${fx.heal} HP.`);
  if (fx.gold) parts.push(`Gain ${fx.gold} gold.`);
  if (fx.chainDmg) parts.push(`Chain: +${fx.chainDmg} damage per card played before it this turn.`);
  if (fx.chainBlock) parts.push(`Chain: +${fx.chainBlock} Block per card played before it this turn.`);
  if (fx.resonate) parts.push(`Resonate ${fx.resonate} (4 = chime: 7 dmg to ALL, draw 1).`);
  if (card.retain) parts.push('Retain.');
  if (card.innate) parts.push('Innate.');
  if (fx.self) parts.push(`Lose ${fx.self} HP.`);
  if (fx.exhaust) parts.push('Exhaust.');
  return parts.join(' ');
}

export function rewardPool(clsId) {
  return CARDS.filter((c) => c.r !== 'starter' && c.r !== 'curse' && (c.cls === clsId || c.cls === 'any'));
}
