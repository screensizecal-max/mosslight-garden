// audio.js — tiny WebAudio synth. No audio files, no network; every sound
// is an oscillator blip. Mute is remembered in the UI, not in save data.
let ctx = null;
let muted = false;
export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.08, when = 0) {
  if (muted) return;
  const c = ac(); if (!c) return;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.value = freq;
  const t0 = c.currentTime + when;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(c.destination);
  o.start(t0); o.stop(t0 + dur + 0.05);
}
export const sfx = {
  plant() { tone(420, 0.12, 'triangle'); tone(560, 0.1, 'triangle', 0.05, 0.06); },
  water() { tone(300, 0.18, 'sine', 0.06); tone(240, 0.2, 'sine', 0.05, 0.08); tone(360, 0.14, 'sine', 0.04, 0.16); },
  harvest() { tone(660, 0.1, 'triangle'); tone(880, 0.12, 'triangle', 0.07, 0.07); tone(990, 0.16, 'triangle', 0.06, 0.14); },
  coin() { tone(990, 0.09, 'square', 0.04); tone(1320, 0.14, 'square', 0.04, 0.08); },
  error() { tone(180, 0.16, 'sawtooth', 0.05); },
  day() { [523, 659, 784].forEach((f, i) => tone(f, 0.14, 'triangle', 0.06, i * 0.09)); },
};
