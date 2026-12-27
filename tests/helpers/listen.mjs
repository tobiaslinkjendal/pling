// Makes piano sounds for the tests and feeds them to the ear.
import '../../public/js/songs.js';
import '../../public/js/engine.js';
try { await import('../../public/js/ear.js'); } catch {}
export const { Ear, SONGS, Player } = globalThis;
export const SR = 48000;

// Test sounds: harmonics [1, .5, ...], a fast attack, a slow fade, and a quick stop when the key is let go.
let seed = 1;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
export function sound(seconds, notes, { noise = 0.001, harmonics = [1, 0.6, 0.4, 0.25, 0.12], fade = 1.2 } = {}) {
  const out = new Float32Array(Math.round(seconds * SR));
  for (const { midi, at, len, vol = 0.12 } of notes) {
    const f = 440 * 2 ** ((midi - 69) / 12), a = Math.round(at * SR), end = Math.min(out.length, a + Math.round((len + 0.15) * SR));
    for (let i = a; i < end; i++) {
      const t = (i - a) / SR, env = Math.min(1, t / 0.005) * Math.exp(-t / fade) * (t > len ? Math.exp(-(t - len) / 0.03) : 1);
      let v = 0; harmonics.forEach((h, k) => (v += h * Math.sin(2 * Math.PI * f * (k + 1) * t)));
      out[i] += v * env * vol;
    }
  }
  for (let i = 0; i < out.length; i++) out[i] += rnd() * noise;
  return out;
}
// Feed it the way the browser does: the latest 2048 samples, about 60 times a second.
export function listen(samples, onNote, ear = new Ear(SR)) {
  const got = [];
  for (let end = 2048; end <= samples.length; end += 800) {
    const m = ear.hear(samples.subarray(end - 2048, end), end / SR);
    if (m !== null) { got.push(m); onNote?.(m, end / SR); }
  }
  return got;
}
