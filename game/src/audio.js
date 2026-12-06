/* Procedural WebAudio blips: clicks, chimes, purrs and the chest's clunk. No audio files. */

let audioCtx = null;

function ensureAudio() {
  if (audioCtx === null) {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    audioCtx = new Ctor();
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

/* One short oscillator note with a quick fade. */
function blip(freq, startAt, dur, type, vol) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, ctx.currentTime + startAt);
  gain.gain.linearRampToValueAtTime(vol || 0.08, ctx.currentTime + startAt + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + startAt + dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ctx.currentTime + startAt);
  osc.stop(ctx.currentTime + startAt + dur + 0.05);
}

export function playClick() {
  blip(660, 0, 0.09, 'triangle', 0.06);
}

export function playPickup() {
  blip(520, 0, 0.1, 'sine', 0.09);
  blip(780, 0.07, 0.14, 'sine', 0.09);
}

export function playChime() {
  [523, 659, 784, 1046].forEach((freq, i) => blip(freq, i * 0.16, 0.5, 'sine', 0.1));
}

export function playMatchStrike() {
  const ctx = ensureAudio();
  if (!ctx) return;
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 0.18, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) * 0.25;
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.connect(ctx.destination);
  src.start();
  blip(880, 0.1, 0.25, 'sine', 0.05);
}

export function playLanternLit() {
  blip(392, 0, 0.3, 'sine', 0.08);
  blip(523, 0.12, 0.4, 'sine', 0.08);
  blip(659, 0.24, 0.5, 'sine', 0.08);
}

export function playClunk() {
  blip(140, 0, 0.18, 'square', 0.07);
  blip(90, 0.08, 0.25, 'square', 0.06);
}

export function playPurr() {
  blip(110, 0, 0.3, 'triangle', 0.05);
  blip(130, 0.2, 0.3, 'triangle', 0.05);
}

export function playUnlock() {
  [440, 554, 659, 880].forEach((freq, i) => blip(freq, i * 0.1, 0.3, 'triangle', 0.09));
}

export function playDialogue() {
  blip(300, 0, 0.08, 'sine', 0.04);
  blip(360, 0.08, 0.1, 'sine', 0.04);
}
