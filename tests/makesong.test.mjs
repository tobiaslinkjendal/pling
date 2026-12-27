import test from 'node:test';
import assert from 'node:assert/strict';
import '../public/js/songs.js';
import '../public/js/makesong.js';
const { MakeSong: M, parseSong, SONGS } = globalThis;
const midis = (phrases) => parseSong({ id: 'x', phrases }).notes.map((n) => n.midi);

/* A tiny MIDI writer. tracks: [[tick, onOff, note, channel]] */
function midi(tracks, { tempo = 500000, div = 480 } = {}) {
  const vlq = (n) => { const b = [n & 127]; while ((n >>= 7)) b.unshift((n & 127) | 128); return b; };
  const chunk = (id, d) => [...Buffer.from(id), ...[24, 16, 8, 0].map((s) => (d.length >> s) & 255), ...d];
  const t = tracks.map((ev, i) => { let at = 0; const d = i ? [] : [0, 0xff, 0x51, 3, (tempo >> 16) & 255, (tempo >> 8) & 255, tempo & 255];
    for (const [tick, on, n, ch = 0] of [...ev].sort((a, b) => a[0] - b[0] || a[1] - b[1])) { d.push(...vlq(tick - at), (on ? 0x90 : 0x80) | ch, n, on ? 90 : 0); at = tick; } d.push(0, 0xff, 0x2f, 0); return chunk('MTrk', d); });
  return new Uint8Array([...chunk('MThd', [0, 1, 0, tracks.length, div >> 8, div & 255]), ...t.flat()]).buffer;
}
const spill = (noter, ch = 0) => noter.flatMap(([n, s, d]) => [[s * 480, 1, n, ch], [(s + d) * 480, 0, n, ch]]);
const MEL = [60, 62, 64, 65, 67, 67, 69, 69, 69, 69, 67].map((n, i) => [n, i, 0.95]);

test('a recording keeps the notes, their order and their rough lengths', () => {
  const s = M.fromTake([[64, 5, 5.4], [62, 5.5, 5.9], [60, 6, 6.9]].map(([midi, on, off]) => ({ midi, on, off })));
  assert.deepEqual(midis(s.phrases), [64, 62, 60]);
  const { notes } = parseSong({ id: 'x', phrases: s.phrases });
  assert.equal(notes[0].start, 0); assert.equal(notes[1].start, 1); assert.equal(notes[2].start, 2);
});
test('a long pause becomes a pause, not a very long note', () => {
  const s = M.fromTake([{ midi: 60, on: 0, off: 0.4 }, { midi: 62, on: 4, off: 4.4 }]);
  assert.ok(s.phrases.join(' ').includes('-')); assert.ok(parseSong({ id: 'x', phrases: s.phrases }).notes[0].dur <= 2);
});
test('MIDI: takes the right hand when the hands are separate tracks', () => {
  const s = M.fromMidi(midi([spill(MEL), spill([[48, 0, 4], [43, 4, 4], [41, 8, 4]])]));
  assert.deepEqual(midis(s.phrases), MEL.map((m) => m[0])); assert.equal(s.bpm, 120);
});
test('MIDI: takes the top line out of one track with chords and bass', () => {
  const bass = Array.from({ length: 22 }, (_, i) => [i % 2 ? 43 : 48, i / 2, 0.45]);
  const s = M.fromMidi(midi([spill([...MEL, ...MEL.map(([n, st, d]) => [n - 3, st, d]), ...bass])]));
  assert.deepEqual(midis(s.phrases), MEL.map((m) => m[0]));
});
test('MIDI: ignores drums', () => { assert.deepEqual(midis(M.fromMidi(midi([spill(MEL), spill([[90, 0, 1], [92, 1, 1]], 9)])).phrases), MEL.map((m) => m[0])); });
test('MIDI: a file that is not MIDI, or has no notes, is refused', () => { assert.throws(() => M.fromMidi(new Uint8Array([1, 2, 3]).buffer)); assert.throws(() => M.fromMidi(midi([[]]))); });
test('high or low songs are moved by whole octaves onto the screen keys', () => {
  for (const by of [-36, -24, 24, 36]) { const got = midis(M.fromMidi(midi([spill(MEL.map(([n, s, d]) => [n + by, s, d]))])).phrases); assert.deepEqual(got, MEL.map((m) => m[0])); }
});
test('easier: moves a song to the key with fewest black keys, same tune', () => {
  const up = MEL.map(([n]) => n + 1), easy = midis(M.easier(M.fromTake(up.map((midi, i) => ({ midi, on: i / 2, off: i / 2 + 0.4 }))).phrases));
  assert.ok(easy.every((n) => ![1, 3, 6, 8, 10].includes(n % 12)));
  assert.equal(new Set(easy.map((n, i) => n - up[i])).size, 1);
});
test('long songs are split into phrases that can be practised', () => {
  const s = M.fromTake(Array.from({ length: 60 }, (_, i) => ({ midi: 60 + (i % 5), on: i / 2, off: i / 2 + 0.4 })));
  assert.ok(s.phrases.length >= 4 && s.phrases.length <= 10); assert.equal(midis(s.phrases).length, 60);
});
test('a song survives being sent as a link, æøå included', () => {
  const song = { navn: 'Når snøen smelter «æøå»', art: 'boat', bpm: 96, phrases: ['C D# E,', 'c*2 -'] };
  assert.deepEqual(M.decode(M.encode(song)), song);
});
test('a broken or hostile link is refused', () => {
  const pack = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
  for (const bad of ['', '%%%', pack({}), pack({ navn: 'x', bpm: 100, phrases: ['<b>'] }), pack({ navn: 'x', bpm: 1e9, phrases: ['C'] }), pack({ navn: 'x', bpm: 100, phrases: ['- -'] }), pack({ navn: 'x', bpm: 100, phrases: Array(500).fill('C') })]) assert.throws(() => M.decode(bad), undefined, bad);
});
test('built-in songs pass the same check as added ones', () => { for (const s of SONGS) M.check({ navn: s.no, art: s.id, bpm: s.bpm, phrases: s.phrases }); });
