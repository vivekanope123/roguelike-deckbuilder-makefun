// Synthesized sound: no audio files, everything is WebAudio.
// A slow minor drone under the menus, short blips for card play,
// a low thud for damage, a chime for rewards. M toggles mute.

let ctx = null;
let muted = false;
let droneNodes = null;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.08, slideTo = null, delay = 0) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export const sfx = {
  card() { tone(520, 0.12, 'triangle', 0.06, 760); },
  hit() { tone(160, 0.18, 'sawtooth', 0.07, 70); },
  block() { tone(240, 0.14, 'square', 0.04, 180); },
  hurt() { tone(110, 0.28, 'sawtooth', 0.09, 55); },
  coin() { tone(990, 0.09, 'sine', 0.05); tone(1320, 0.14, 'sine', 0.05, null, 0.07); },
  reward() { [523, 659, 784].forEach((f, i) => tone(f, 0.22, 'triangle', 0.06, null, i * 0.09)); },
  death() { tone(392, 0.5, 'triangle', 0.08, 98); },
  click() { tone(700, 0.05, 'sine', 0.03); },
  turn() { tone(330, 0.1, 'sine', 0.04, 440); },
};

export function startDrone() {
  if (muted || droneNodes) return;
  const ac = ensure();
  if (!ac) return;
  const gain = ac.createGain();
  gain.gain.value = 0.018;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  const oscs = [110, 164.8, 220].map((f) => {
    const o = ac.createOscillator();
    o.type = 'sine';
    o.frequency.value = f;
    o.connect(filter);
    o.start();
    return o;
  });
  filter.connect(gain).connect(ac.destination);
  droneNodes = { oscs, gain };
}

export function toggleMute() {
  muted = !muted;
  if (muted && droneNodes) {
    droneNodes.oscs.forEach((o) => o.stop());
    droneNodes = null;
  } else if (!muted) startDrone();
  return muted;
}
export function isMuted() { return muted; }
