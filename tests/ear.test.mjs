import test from 'node:test';
import assert from 'node:assert/strict';
import { Ear, SONGS, Player, SR, sound, listen } from './helpers/listen.mjs';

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
