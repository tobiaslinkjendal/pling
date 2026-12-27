import test from 'node:test';
import assert from 'node:assert/strict';
import '../public/js/songs.js';
import '../public/js/engine.js';
const { SONGS, parseSong, Player } = globalThis;
const LET = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
const run = (p, s) => { for (let i = 0; i < s * 60; i++) p.tick(1 / 60); };

test('28 songs with unique ids', () => {
  assert.equal(SONGS.length, 28);
  assert.equal(new Set(SONGS.map((s) => s.id)).size, 28);
});

for (const s of SONGS) test(`${s.id}: fits its bars and the keyboard`, () => {
  const { notes, total, starts } = parseSong(s);
  const body = total - (s.pickup || 0);
  // the last bar may be shortened by the pickup
  const left = body % s.bar;
  assert.ok(left === 0 || left === s.bar - (s.pickup || 0), `total ${total}, left over ${left}`);
  // no note runs over a bar line
  for (const n of notes) {
    const pos = (((n.start - (s.pickup || 0)) % s.bar) + s.bar) % s.bar;
    assert.ok(pos + n.dur <= s.bar + 1e-9, `${LET[n.midi % 12]} at ${n.start} crosses a bar`);
    assert.ok(n.midi >= 55 && n.midi <= 79);
    assert.ok(!LET[n.midi % 12].includes('#'), 'white keys only');
  }
  assert.equal(starts.length, s.phrases.length);
});

test('listen plays every note once, in order, and finishes', () => {
  for (const s of SONGS) {
    const got = []; let ended = 0, fin = 0;
    const p = new Player(s, { note: (n) => got.push(n.midi), end: () => ended++, finish: () => fin++ });
    p.playing = true; run(p, 300);
    assert.deepEqual(got, p.notes.map((n) => n.midi));
    assert.equal(ended, got.length); assert.equal(fin, 1);
  }
});

test('my turn waits for the right key, ignores wrong ones', () => {
  const p = new Player(SONGS[0]); p.setMode('play'); p.playing = true;
  run(p, 30);
  assert.ok(p.waiting); assert.equal(p.time, 0);
  assert.equal(p.press(60), null); assert.ok(p.next === p.notes[0]);
  assert.ok(p.press(64)); run(p, 5);
  assert.equal(p.time, 1);
  assert.equal(p.press(74), null); assert.ok(p.press(74, true));
});

test('my turn: a finished song earns the star', () => {
  for (const s of SONGS) {
    let star = null;
    const p = new Player(s, { finish: (all) => (star = all) }); p.setMode('play'); p.playing = true;
    for (let i = 0; i < 60 * 600 && star === null; i++) { p.tick(1 / 60); if (p.waiting) p.press(p.next.midi); }
    assert.equal(star, true);
  }
});

test('too-early presses do not count', () => {
  const p = new Player(SONGS[0]); p.setMode('play'); p.playing = true;
  assert.equal(p.press(64), null);
});

test('repeat stays inside the phrase, in both modes', () => {
  for (const mode of ['listen', 'play']) {
    const heard = [];
    const p = new Player(SONGS.find((s) => s.id === 'lisa'), { note: (n) => heard.push(n.phrase), hit: (n) => heard.push(n.phrase), finish: () => assert.fail('finished') });
    p.setMode(mode); p.repeat = true; p.seek(1); p.playing = true;
    for (let i = 0; i < 60 * 60; i++) { p.tick(1 / 60); if (p.waiting) p.press(p.next.midi); }
    assert.ok(heard.length > 10); assert.ok(heard.every((x) => x === 1));
  }
});

test('slower speed takes longer', () => {
  const at = (speed) => { const p = new Player(SONGS[4]); p.speed = speed; p.playing = true; let i = 0; while (p.playing) { p.tick(1 / 60); i++; } return i; };
  assert.ok(Math.abs(at(0.5) / at(1) - 2) < 0.01);
});
