import test from 'node:test';
import assert from 'node:assert/strict';
import '../public/js/songs.js';
import '../public/js/engine.js';
try { await import('../public/js/ear.js'); } catch {}
const { Ear, SONGS, Player } = globalThis;
const SR = 48000;

// Test sounds: harmonics [1, .5, ...], a fast attack, a slow fade, and a quick stop when the key is let go.
let seed = 1;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
function sound(seconds, notes, { noise = 0.001, harmonics = [1, 0.6, 0.4, 0.25, 0.12], fade = 1.2 } = {}) {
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
function listen(samples, onNote, ear = new Ear(SR)) {
  const got = [];
  for (let end = 2048; end <= samples.length; end += 800) {
    const m = ear.hear(samples.subarray(end - 2048, end), end / SR);
    if (m !== null) { got.push(m); onNote?.(m, end / SR); }
  }
  return got;
}

test('names every note from low C to high C', () => {
  for (let midi = 48; midi <= 84; midi++) assert.deepEqual(listen(sound(0.6, [{ midi, at: 0.1, len: 0.4 }])), [midi]);
});
test('names notes whose lowest harmonic is weak, as on small speakers', () => {
  for (const midi of [55, 60, 67]) assert.deepEqual(listen(sound(0.6, [{ midi, at: 0.1, len: 0.4 }], { harmonics: [0.25, 1, 0.7, 0.4] })).map((m) => m % 12), [midi % 12]);
});
test('hears the same key pressed twice as two notes', () => {
  assert.deepEqual(listen(sound(1.4, [{ midi: 60, at: 0.1, len: 0.45 }, { midi: 60, at: 0.6, len: 0.5 }])), [60, 60]);
});
test('a long held note counts once', () => {
  assert.deepEqual(listen(sound(3, [{ midi: 64, at: 0.1, len: 2.8 }])), [64]);
  assert.deepEqual(listen(sound(3, [{ midi: 64, at: 0.1, len: 2.8 }], { fade: 100 })), [64]);
});
test('hears the next note while the last one still rings', () => {
  assert.deepEqual(listen(sound(1.4, [{ midi: 60, at: 0.1, len: 0.55 }, { midi: 67, at: 0.6, len: 0.5 }])), [60, 67]);
});
test('letting go of one key does not count the other key again', () => {
  assert.deepEqual(listen(sound(1.6, [{ midi: 60, at: 0.1, len: 1.4, vol: 0.04 }, { midi: 67, at: 0.5, len: 0.4, vol: 0.2 }])), [60, 67]);
});
test('ignores silence and room noise', () => {
  assert.deepEqual(listen(sound(2, [], { noise: 0 })), []);
  assert.deepEqual(listen(sound(2, [], { noise: 0.08 })), []);
});
test('works for quiet and loud playing', () => {
  for (const vol of [0.015, 0.4]) assert.deepEqual(listen(sound(0.7, [{ midi: 65, at: 0.1, len: 0.5, vol }])), [65]);
});
test('uses the sample rate of the device', () => {
  // The same samples read at another rate at half speed sound one octave lower.
  const ear = new Ear(24000), got = listen(sound(0.6, [{ midi: 72, at: 0.1, len: 0.4 }]), null, ear);
  assert.deepEqual(got, [60]);
});
test('every song can be finished just by playing it on a real piano', () => {
  for (const song of SONGS) {
    const beat = 60 / (song.bpm * 0.8), notes = new Player(song).notes;
    const audio = sound(notes.at(-1).start * beat + 1.5, notes.map((n) => ({ midi: n.midi, at: 0.3 + n.start * beat, len: n.dur * beat * 0.85 })));
    assert.deepEqual(listen(audio), notes.map((n) => n.midi), song.id);
  }
});
