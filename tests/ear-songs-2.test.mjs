// Every song can be finished just by playing it on a real piano. In four files so they run side by side.
import test from 'node:test';
import assert from 'node:assert/strict';
import { SONGS, Player, sound, listen } from './helpers/listen.mjs';
for (const song of SONGS.filter((_, i) => i % 4 === 1)) test(song.id + ' can be heard', () => {
  const beat = 60 / (song.bpm * 0.8), notes = new Player(song).notes;
  const audio = sound(notes.at(-1).start * beat + 1.5, notes.map((n) => ({ midi: n.midi, at: 0.3 + n.start * beat, len: n.dur * beat * 0.85 })));
  assert.deepEqual(listen(audio), notes.map((n) => n.midi));
});
