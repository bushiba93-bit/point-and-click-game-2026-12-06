/* Procedural WebAudio blips: clicks, chimes, purrs and the chest's clunk. No audio files. */

import { MELODY_FREQS } from './config.js';

let audioCtx = null;
let muted = false;

/* M silences every sound; the game still plays on without them. */
export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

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
  if (muted) return;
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
  if (muted) return;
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

/* A gear seating into the train with a brass thunk. */
export function playGear() {
  blip(220, 0, 0.12, 'square', 0.06);
  blip(330, 0.08, 0.16, 'triangle', 0.08);
  blip(440, 0.16, 0.2, 'sine', 0.07);
}

/* One music-box bell note, by bell index. */
export function playMelodyNote(index) {
  const freq = MELODY_FREQS[index] || 523;
  blip(freq, 0, 0.5, 'sine', 0.1);
  blip(freq * 2, 0, 0.25, 'sine', 0.03);
}

/* Wren's chirp: two quick rising notes. */
export function playChirp() {
  blip(1200, 0, 0.09, 'sine', 0.06);
  blip(1600, 0.09, 0.12, 'sine', 0.06);
}

/* A firefly caught: a tiny rising sparkle. */
export function playFirefly() {
  [1046, 1318, 1568].forEach((freq, i) => blip(freq, i * 0.07, 0.3, 'sine', 0.06));
}

/* The tower bell: a deep toll that rings twice. */
export function playBell() {
  blip(196, 0, 1.6, 'sine', 0.12);
  blip(294, 0.05, 1.4, 'sine', 0.06);
  blip(392, 0.1, 1.0, 'sine', 0.04);
  blip(196, 1.4, 1.6, 'sine', 0.1);
  blip(294, 1.45, 1.4, 'sine', 0.05);
}

/* The great clock waking: a slow tick-tock turning into a chime. */
export function playClockWake() {
  blip(440, 0, 0.15, 'triangle', 0.07);
  blip(330, 0.25, 0.15, 'triangle', 0.07);
  [523, 659, 784].forEach((freq, i) => blip(freq, 0.55 + i * 0.16, 0.5, 'sine', 0.08));
}
