// Painted scene layer: inline SVG backdrops, hero and enemy portraits,
// and card-art windows. Everything is generated from the act / foe /
// card data at render time — no image files, no network, and every
// portrait is seeded by the foe's id so a species always looks itself.

function hashOf(text) {
  let h = 2166136261;
  for (const ch of String(text)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); }
  return (h >>> 0) / 4294967296;
}
const pick = (seed, list) => list[Math.floor(seed * list.length) % list.length];

// A drowned-spire backdrop per act: moon, broken arches, hanging
// lanterns, flooded floor with reflections. `kind` darkens boss rooms.
export function actBackdropSvg(actIndex, kind = 'combat') {
  const palettes = [
    { sky: '#12283e', far: '#1d3a4a', near: '#0d1b28', glow: '#7fd4c1', moon: '#d9f2e4' },
    { sky: '#16281c', far: '#27402a', near: '#0e1a10', glow: '#b6f09c', moon: '#f2e6c8' },
    { sky: '#241539', far: '#33254d', near: '#150c26', glow: '#e8b64c', moon: '#ffe9b0' },
    // Act IV — the Sunken Dawn: ember sky, a sun rising underwater.
    { sky: '#3a1c14', far: '#4a2c1d', near: '#1d0f0a', glow: '#ff9a5c', moon: '#ffd9a0' },
  ];
  const p = palettes[actIndex] ?? palettes[0];
  const boss = kind === 'boss';
  const plain = kind === 'map';
  let arches = '';
  for (let i = 0; i < 5; i++) {
    const x = 60 + i * 230, h = 210 + (i % 2) * 46;
    arches += `<path d="M${x} 330 L${x} ${330 - h} Q${x + 62} ${268 - h} ${x + 124} ${330 - h} L${x + 124} 330 L${x + 104} 330 L${x + 104} ${342 - h} Q${x + 62} ${296 - h} ${x + 20} ${342 - h} L${x + 20} 330 Z" fill="${p.far}" opacity="${0.55 + (i % 3) * 0.14}"/>`;
  }
  let lanterns = '';
  for (let i = 0; i < 7; i++) {
    const x = 90 + i * 165 + (i % 2) * 34, y = 52 + (i % 3) * 30;
    lanterns += `<line x1="${x}" y1="0" x2="${x}" y2="${y}" stroke="#00000088" stroke-width="2"/>
      <circle cx="${x}" cy="${y + 12}" r="${boss ? 30 : 24}" fill="${p.glow}" opacity="0.16"/>
      <rect x="${x - 8}" y="${y}" width="16" height="23" rx="5" fill="#2a1c08" stroke="${p.glow}" stroke-width="1.6"/>
      <circle cx="${x}" cy="${y + 11}" r="5.5" fill="${p.moon}"/>`;
  }
  let ripples = '';
  for (let i = 0; i < 9; i++) {
    const y = 338 + i * 7, w = 60 + ((i * 137) % 240), x = (i * 211) % 980;
    ripples += `<rect x="${x}" y="${y}" width="${w}" height="2.4" rx="1.2" fill="${p.glow}" opacity="${0.34 - i * 0.03}"/>`;
  }
  // v4 painted upgrades: starfield, god-rays from the moon/sun, and
  // hanging banners in the act glow colour.
  let stars = '';
  for (let i = 0; i < 42; i++) {
    const x = (i * 173 + actIndex * 61) % 1200, y = (i * 47) % 190;
    stars += `<circle cx="${x}" cy="${y}" r="${i % 4 === 0 ? 2 : 1.2}" fill="#ffffff" opacity="${0.25 + (i % 5) * 0.12}"/>`;
  }
  const sunX = boss ? 600 : 1010, sunY = boss ? 92 : 74;
  let rays = '';
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + actIndex * 0.4;
    rays += `<line x1="${sunX}" y1="${sunY}" x2="${sunX + Math.cos(a) * 340}" y2="${sunY + Math.sin(a) * 240}" stroke="${p.glow}" stroke-width="${actIndex === 3 ? 10 : 5}" opacity="${actIndex === 3 ? 0.13 : 0.07}"/>`;
  }
  let banners = '';
  for (let i = 0; i < 4; i++) {
    const x = 150 + i * 300;
    banners += `<path d="M${x} 0 L${x + 44} 0 L${x + 44} 96 L${x + 22} 78 L${x} 96 Z" fill="${p.far}" stroke="${p.glow}" stroke-width="1.4" opacity="0.85"/>
      <circle cx="${x + 22}" cy="34" r="11" fill="none" stroke="${p.glow}" stroke-width="2" opacity="0.9"/>`;
  }
  return `<svg class="backdrop" viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="sky${actIndex}${kind}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${p.sky}"/><stop offset="0.72" stop-color="${p.far}"/>
      <stop offset="1" stop-color="${p.near}"/></linearGradient></defs>
    <rect width="1200" height="400" fill="url(#sky${actIndex}${kind})"/>
    ${stars}${rays}
    <circle cx="${sunX}" cy="${sunY}" r="${boss ? 58 : 42}" fill="${p.moon}" opacity="0.92"/>
    ${actIndex === 3 ? '' : `<circle cx="${boss ? 578 : 994}" cy="${boss ? 80 : 64}" r="${boss ? 50 : 36}" fill="${p.sky}" opacity="0.55"/>`}
    ${arches}${plain ? banners : lanterns}
    <rect y="328" width="1200" height="72" fill="${p.near}"/>
    <rect y="328" width="1200" height="3" fill="${p.glow}" opacity="0.5"/>${ripples}
  </svg>`;
}

// Enemy portrait: a horned / winged / tentacled silhouette in the foe's
// hue with glowing eyes, seeded by species id; bosses get a crown halo.
export function enemyPortraitSvg(foe, isBoss = false) {
  const seed = hashOf(foe.def?.id ?? foe.name);
  const hue = foe.hue ?? 260;
  const shape = pick(seed, ['horns', 'wings', 'tentacles', 'spikes', 'hood']);
  const body = `hsl(${hue} 46% 26%)`, dark = `hsl(${hue} 52% 13%)`, rim = `hsl(${hue} 78% 62%)`;
  const extras = {
    horns: `<path d="M38 44 Q14 6 34 2 Q30 30 52 40 Z" fill="${dark}" stroke="${rim}"/><path d="M112 44 Q136 6 116 2 Q120 30 98 40 Z" fill="${dark}" stroke="${rim}"/>`,
    wings: `<path d="M30 78 Q-6 40 8 12 Q34 34 44 62 Z" fill="${dark}" stroke="${rim}"/><path d="M120 78 Q156 40 142 12 Q116 34 106 62 Z" fill="${dark}" stroke="${rim}"/>`,
    tentacles: `<path d="M34 128 q-14 22 4 30 M58 134 q-6 24 10 28 M92 134 q6 24 -10 28 M116 128 q14 22 -4 30" stroke="${rim}" stroke-width="7" fill="none" stroke-linecap="round"/>`,
    spikes: `<path d="M40 40 L52 8 L64 36 L76 6 L88 36 L100 10 L108 42" fill="none" stroke="${rim}" stroke-width="6" stroke-linejoin="round"/>`,
    hood: `<path d="M75 4 Q126 22 118 78 L104 74 Q108 30 75 22 Q42 30 46 74 L32 78 Q24 22 75 4Z" fill="${dark}" stroke="${rim}"/>`,
  }[shape];
  const crown = isBoss
    ? `<path d="M48 26 L58 4 L72 20 L82 2 L94 20 L104 6 L102 30 L50 30 Z" fill="#e8b64c" stroke="#8a6420"/>
       <circle cx="75" cy="78" r="66" fill="none" stroke="#e8b64c" stroke-width="2" stroke-dasharray="4 7" opacity="0.8"/>`
    : '';
  const eyeY = 66 + Math.floor(seed * 10);
  return `<svg class="portrait-svg" viewBox="0 0 150 168" aria-hidden="true">
    <ellipse cx="75" cy="156" rx="52" ry="9" fill="#000" opacity="0.45"/>
    ${extras}
    <path d="M75 20 Q126 30 122 86 Q118 140 75 152 Q32 140 28 86 Q24 30 75 20Z" fill="${body}" stroke="${rim}" stroke-width="2.4"/>
    <path d="M75 34 Q104 44 101 86 Q98 126 75 136 Q52 126 49 86 Q46 44 75 34Z" fill="${dark}" opacity="0.72"/>
    ${crown}
    <circle cx="58" cy="${eyeY}" r="6" fill="#ffd166"/><circle cx="92" cy="${eyeY}" r="6" fill="#ffd166"/>
    <circle cx="58" cy="${eyeY}" r="2.4" fill="#160f02"/><circle cx="92" cy="${eyeY}" r="2.4" fill="#160f02"/>
    <path d="M56 ${eyeY + 30} Q75 ${eyeY + 20 + seed * 14} 94 ${eyeY + 30}" stroke="${rim}" stroke-width="3.4" fill="none" stroke-linecap="round"/>
    <path d="M62 ${eyeY + 27} l4 9 l4 -8 M80 ${eyeY + 27} l4 9 l4 -8" fill="#f3ead8"/>
  </svg><span class="foe-glyph">${foe.glyph}</span>`;
}

// The hero: hooded lantern-bearer in the class hue, facing the foes.
export function heroPortraitSvg(cls) {
  const hue = cls.hue ?? 42;
  return `<svg class="portrait-svg hero-svg" viewBox="0 0 150 168" aria-hidden="true">
    <ellipse cx="72" cy="156" rx="48" ry="9" fill="#000" opacity="0.5"/>
    <circle cx="116" cy="86" r="34" fill="#e8b64c" opacity="0.22"/>
    <path d="M70 16 Q104 26 100 66 L108 150 L36 150 L44 66 Q40 26 70 16Z"
      fill="hsl(${hue} 44% 24%)" stroke="hsl(${hue} 76% 60%)" stroke-width="2.4"/>
    <path d="M70 28 Q92 36 89 64 Q86 86 70 90 Q54 86 51 64 Q48 36 70 28Z" fill="#171126"/>
    <circle cx="61" cy="60" r="3.6" fill="#ffe9b0"/><circle cx="79" cy="60" r="3.6" fill="#ffe9b0"/>
    <path d="M96 78 L116 84" stroke="hsl(${hue} 60% 55%)" stroke-width="7" stroke-linecap="round"/>
    <rect x="106" y="74" width="20" height="27" rx="6" fill="#2a1c08" stroke="#e8b64c" stroke-width="2"/>
    <circle cx="116" cy="87" r="6.5" fill="#ffe9b0"/>
    <path d="M44 150 L52 104 L88 104 L98 150" fill="hsl(${hue} 40% 17%)"/>
  </svg><span class="foe-glyph">${cls.glyph}</span>`;
}

// Card-art window: rays / waves / thorns behind the glyph, by card type.
export function cardArtSvg(card) {
  const seed = hashOf(card.id);
  const hues = { attack: 8, skill: 212, power: 278, curse: 0, status: 96 };
  const hue = hues[card.t] ?? 42;
  let deco = '';
  if (card.t === 'attack') {
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2 + seed;
      deco += `<line x1="60" y1="42" x2="${60 + Math.cos(a) * 66}" y2="${42 + Math.sin(a) * 50}" stroke="hsl(${hue} 85% 62%)" stroke-width="3" opacity="0.55"/>`;
    }
  } else if (card.t === 'skill') {
    for (let i = 0; i < 4; i++) {
      deco += `<path d="M-6 ${22 + i * 16} Q30 ${8 + i * 16} 60 ${22 + i * 16} T126 ${22 + i * 16}" fill="none" stroke="hsl(${hue} 80% 66%)" stroke-width="3" opacity="0.6"/>`;
    }
  } else {
    for (let i = 0; i < 12; i++) {
      const x = 8 + ((i * 37 + seed * 40) % 104), y = 8 + ((i * 23) % 68);
      deco += `<circle cx="${x}" cy="${y}" r="${1.6 + (i % 3)}" fill="hsl(${hue} 85% 76%)" opacity="0.85"/>`;
    }
  }
  return `<svg class="cart-svg" viewBox="0 0 120 84" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="120" height="84" fill="hsl(${hue} 55% ${card.r === 'rare' ? 34 : 26}%)"/>${deco}
    <circle cx="60" cy="42" r="27" fill="#00000055"/></svg>`;
}
