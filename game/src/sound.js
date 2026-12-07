// sound.js — all sound is synthesised with WebAudio: soft meows, blips,
// a pour, a lock click and a small win fanfare. The AudioContext is made
// on the first user gesture, and every call is guarded, so a silent
// environment never breaks the game.

let ctx = null;
let muted = false;

export function ensureAudio() {
  if (!ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    } catch (e) { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
}

export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }

function tone(freq, dur, type, vol, when = 0, slideTo = null) {
  if (!ctx || muted) return;
  try {
    const t0 = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  } catch (e) { /* silent */ }
}

function noise(dur, vol, when = 0, freq = 1200) {
  if (!ctx || muted) return;
  try {
    const t0 = ctx.currentTime + when;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass'; filter.frequency.value = freq;
    const gain = ctx.createGain();
    gain.gain.value = vol;
    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start(t0);
  } catch (e) { /* silent */ }
}

export function makeSfx() {
  return {
    meow() { tone(620, 0.28, 'sine', 0.16, 0, 880); tone(880, 0.18, 'sine', 0.10, 0.22, 520); },
    pickup() { tone(520, 0.09, 'triangle', 0.18); tone(780, 0.12, 'triangle', 0.18, 0.08); },
    unlock() { noise(0.05, 0.2, 0, 3000); tone(340, 0.1, 'square', 0.08, 0.06); tone(520, 0.14, 'square', 0.08, 0.16); },
    locked() { tone(180, 0.08, 'square', 0.12); tone(140, 0.1, 'square', 0.12, 0.1); },
    pour() { noise(0.5, 0.10, 0, 900); tone(300, 0.4, 'sine', 0.05, 0.05, 520); },
    purr() { tone(90, 0.5, 'sawtooth', 0.05); tone(95, 0.5, 'sawtooth', 0.05, 0.15); },
    click() { tone(700, 0.05, 'triangle', 0.12); },
    win() {
      [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.16, i * 0.13));
      tone(1319, 0.5, 'triangle', 0.14, 0.55);
    },
  };
}
