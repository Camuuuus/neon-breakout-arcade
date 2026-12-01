// NEON BREAKOUT — synthesized sound effects (WebAudio, no audio files).
// The context is created on the first user gesture; every call is guarded so
// a suspended or missing context can never break the game loop.

let audioCtx = null;
let masterGain = null;

function ensureAudio() {
  if (audioCtx) {
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    return audioCtx;
  }
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = 0.5;
    masterGain.connect(audioCtx.destination);
  } catch {
    audioCtx = null;
  }
  return audioCtx;
}

// One short oscillator blip, optionally sliding to another frequency.
function beep(freq, durMs, type, vol, slideTo) {
  if (muted) return;
  const ctx = ensureAudio();
  if (!ctx || !masterGain) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const t = ctx.currentTime;
    osc.type = type || 'square';
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t + durMs / 1000);
    gain.gain.setValueAtTime(vol || 0.12, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + durMs / 1000);
    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(t);
    osc.stop(t + durMs / 1000 + 0.02);
  } catch {
    // Audio is decoration; never let it throw into gameplay.
  }
}

// A burst of filtered noise, used for explosions.
function noiseBurst(durMs, vol) {
  if (muted) return;
  const ctx = ensureAudio();
  if (!ctx || !masterGain) return;
  try {
    const len = Math.floor(ctx.sampleRate * (durMs / 1000));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const gain = ctx.createGain();
    gain.gain.value = vol || 0.2;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 900;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);
    src.start();
  } catch {
    // Ignore audio failures.
  }
}

function sfx(name) {
  if (muted) return;
  switch (name) {
    case 'wall':
      beep(170, 60, 'square', 0.07);
      break;
    case 'paddle':
      beep(240, 70, 'square', 0.1, 320);
      break;
    case 'brick':
      beep(520, 55, 'triangle', 0.12, 700);
      break;
    case 'break':
      beep(700, 90, 'triangle', 0.13, 980);
      break;
    case 'explode':
      noiseBurst(260, 0.25);
      beep(140, 240, 'sawtooth', 0.12, 50);
      break;
    case 'steel':
      beep(120, 70, 'square', 0.09, 90);
      break;
    case 'drop':
      beep(660, 90, 'sine', 0.11, 990);
      beep(990, 110, 'sine', 0.1, 1320);
      break;
    case 'catch':
      beep(880, 80, 'sine', 0.12, 1170);
      break;
    case 'laser':
      beep(980, 60, 'sawtooth', 0.06, 420);
      break;
    case 'life':
      beep(520, 160, 'triangle', 0.13, 180);
      beep(360, 220, 'triangle', 0.12, 120);
      break;
    case 'clear':
      [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => beep(f, 130, 'triangle', 0.12), i * 95));
      break;
    case 'over':
      [392, 330, 262, 196].forEach((f, i) => setTimeout(() => beep(f, 180, 'triangle', 0.12), i * 130));
      break;
    case 'buy':
      beep(740, 70, 'sine', 0.11, 990);
      setTimeout(() => beep(990, 90, 'sine', 0.1), 70);
      break;
    case 'revive':
      [262, 392, 523, 784].forEach((f, i) => setTimeout(() => beep(f, 120, 'triangle', 0.12), i * 85));
      break;
    case 'click':
      beep(600, 40, 'sine', 0.08);
      break;
    default:
      break;
  }
}

function toggleMute() {
  muted = !muted;
  writeSave();
  return muted;
}
