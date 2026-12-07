// audio.js — every sound in the game is synthesised live with WebAudio, so
// the game ships no sound files at all. One clear job: tiny bleeps and chimes.
let audioContext = null;

export function ensureAudio() {
  if (audioContext) return audioContext;
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return null;
  audioContext = new Ctor();
  return audioContext;
}

function tone(freq, seconds, type, gainValue, when = 0) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const start = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(gainValue, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + seconds + 0.05);
}

function noiseBurst(seconds, gainValue, when = 0) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const start = ctx.currentTime + when;
  const length = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(gainValue, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(1800, start);
  source.connect(filter).connect(gain).connect(ctx.destination);
  source.start(start);
}

export function playClick() {
  tone(660, 0.07, 'triangle', 0.08);
}

export function playPickup() {
  tone(523.25, 0.09, 'sine', 0.12);
  tone(783.99, 0.14, 'sine', 0.12, 0.08);
}

export function playPour() {
  noiseBurst(0.45, 0.1);
  tone(220, 0.4, 'sine', 0.05, 0.05);
}

export function playStrike() {
  noiseBurst(0.12, 0.16);
  tone(880, 0.1, 'square', 0.05, 0.05);
}

export function playIgnite() {
  noiseBurst(0.3, 0.12);
  tone(392, 0.5, 'sine', 0.1, 0.1);
  tone(523.25, 0.6, 'sine', 0.1, 0.25);
  tone(659.25, 0.8, 'sine', 0.1, 0.45);
}

export function playUnlock() {
  tone(330, 0.08, 'square', 0.08);
  tone(440, 0.08, 'square', 0.08, 0.09);
  tone(554.37, 0.2, 'square', 0.08, 0.18);
}

export function playSuccess() {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, i) => tone(freq, 0.35, 'triangle', 0.12, i * 0.12));
}

export function playMeow() {
  const ctx = ensureAudio();
  if (!ctx) return;
  const start = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(620, start);
  osc.frequency.exponentialRampToValueAtTime(880, start + 0.12);
  osc.frequency.exponentialRampToValueAtTime(520, start + 0.3);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(0.09, start + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.32);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + 0.35);
}
