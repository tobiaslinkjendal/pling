/* Songs. Every tune here is a traditional or public-domain melody.
 *
 * How to write one:
 *   C D E F G A B   notes in the middle octave (C = middle C)
 *   c d e ...       one octave higher
 *   G, A, B,        one octave lower
 *   C#              the black key above C
 *   -               a pause
 *   C*2  C/2        twice as long, half as long
 * One string per phrase (a line you would sing in one breath).
 *   bpm   counts per minute at 100% speed
 *   pulse counts per felt beat (3 for the rocking 6/8 songs)
 */
(function (root) {
  const SONGS = [
    { id: 'buns', en: 'Hot Cross Buns', no: 'Hot Cross Buns', bpm: 100, bar: 4, phrases: [
      'E D C*2 E D C*2',
      'C/2 C/2 C/2 C/2 D/2 D/2 D/2 D/2 E D C*2' ] },
    { id: 'lisa', en: 'Lisa Went to School', no: 'Lisa gikk til skolen', bpm: 112, bar: 4, phrases: [
      'C D E F G*2 G*2',
      'A A A A G*4',
      'F F F F E*2 E*2',
      'D D D D C*4' ] },
    { id: 'mary', en: 'Mary Had a Little Lamb', no: 'Mary hadde et lite lam', bpm: 112, bar: 4, phrases: [
      'E D C D E E E*2',
      'D D D*2 E G G*2',
      'E D C D E E E E',
      'D D E D C*4' ] },
    { id: 'moon', en: 'Au Clair de la Lune', no: 'Au clair de la lune', bpm: 112, bar: 4, phrases: [
      'C C C D E*2 D*2 C E D D C*4',
      'C C C D E*2 D*2 C E D D C*4',
      'D D D D A,*2 A,*2 D C B, A, G,*4',
      'C C C D E*2 D*2 C E D D C*4' ] },
    { id: 'twinkle', en: 'Twinkle Twinkle', no: 'Blinke, blinke', bpm: 104, bar: 4, phrases: [
      'C C G G A A G*2',
      'F F E E D D C*2',
      'G G F F E E D*2',
      'G G F F E E D*2',
      'C C G G A A G*2',
      'F F E E D D C*2' ] },
    { id: 'bridge', en: 'London Bridge', no: 'London Bridge', bpm: 116, bar: 4, phrases: [
      'G*1.5 A/2 G F E F G*2',
      'D E F*2 E F G*2',
      'G*1.5 A/2 G F E F G*2',
      'D*2 G*2 E C*3' ] },
    { id: 'joy', en: 'Ode to Joy', no: 'Til gleden', bpm: 116, bar: 4, phrases: [
      'E E F G G F E D C C D E E*1.5 D/2 D*2',
      'E E F G G F E D C C D E D*1.5 C/2 C*2',
      'D D E C D E/2 F/2 E C D E/2 F/2 E D C D G,*2',
      'E E F G G F E D C C D E D*1.5 C/2 C*2' ] },
    { id: 'jacques', en: 'Frère Jacques', no: 'Fader Jakob', bpm: 108, bar: 4, phrases: [
      'C D E C C D E C',
      'E F G*2 E F G*2',
      'G/2 A/2 G/2 F/2 E C G/2 A/2 G/2 F/2 E C',
      'C G, C*2 C G, C*2' ] },
    { id: 'jingle', en: 'Jingle Bells', no: 'Bjelleklang', bpm: 132, bar: 4, phrases: [
      'E E E*2 E E E*2 E G C*1.5 D/2 E*4',
      'F F F*1.5 F/2 F E E E/2 E/2 E D D E D*2 G*2',
      'E E E*2 E E E*2 E G C*1.5 D/2 E*4',
      'F F F*1.5 F/2 F E E E/2 E/2 G G F D C*4' ] },
    { id: 'saints', en: 'When the Saints', no: 'When the Saints', bpm: 138, bar: 4, pickup: 3, phrases: [
      'C E F G*4 - C E F G*4 -',
      'C E F G*2 E*2 C*2 E*2 D*4 -',
      'E E D C*3 C E*2 G G G F*3 -*2',
      'E F G*2 E*2 C*2 D*2 C*4' ] },
    { id: 'farm', en: 'Old MacDonald', no: 'Old MacDonald', bpm: 120, bar: 4, phrases: [
      'G G G D E E D*2 B B A A G*3',
      'D G G G D E E D*2 B B A A G*3',
      'D/2 D/2 G G G D/2 D/2 G G G*2',
      'G/2 G/2 G G/2 G/2 G G/2 G/2 G/2 G/2 G G',
      'G G G D E E D*2 B B A A G*4' ] },
    { id: 'boat', en: 'Row, Row, Row Your Boat', no: 'Ro, ro, ro din båt', bpm: 216, bar: 6, pulse: 3, phrases: [
      'C*3 C*3 C*2 D E*3',
      'E*2 D E*2 F G*6',
      'c c c G G G E E E C C C',
      'G*2 F E*2 D C*6' ] },
    { id: 'spider', en: 'Itsy Bitsy Spider', no: 'Lille Petter Edderkopp', bpm: 216, bar: 6, pulse: 3, pickup: 1, phrases: [
      'G, C*2 C C*2 D E*3 E*2 E D*2 C D*2 E C*3 -*3',
      'E*3 E*2 F G*3 G*2 G F*2 E F*2 G E*3 -*3',
      'C*3 C*2 D E*3 E*2 E D*2 C D*2 E C*3',
      'G,*2 G, C*2 C C*2 D E*3 E*2 E D*2 C D*2 E C*5' ] },
    { id: 'cake', en: 'Happy Birthday', no: 'Happy Birthday', bpm: 104, bar: 3, pickup: 1, phrases: [
      'G/2 G/2 A G c B*2',
      'G/2 G/2 A G d c*2',
      'G/2 G/2 g e c B A',
      'f/2 f/2 e c d c*2' ] },
  ];

  const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const TOKEN = /^(?:(-)|([A-Ga-g])(#?)(,?))(?:([*/])(\d+(?:\.\d+)?))?$/;

  function parse(song) {
    const notes = [], starts = [];
    let t = 0;
    song.phrases.forEach((line, phrase) => {
      starts.push(t);
      for (const tok of line.trim().split(/\s+/)) {
        const m = TOKEN.exec(tok);
        if (!m) throw new Error(`${song.id}: cannot read "${tok}"`);
        const dur = !m[5] ? 1 : m[5] === '*' ? +m[6] : 1 / +m[6];
        if (!m[1]) {
          const up = m[2].toUpperCase();
          const midi = 60 + SEMI[up] + (m[3] ? 1 : 0) + (m[2] !== up ? 12 : 0) - (m[4] ? 12 : 0);
          notes.push({ midi, start: t, dur, phrase, state: 'idle', learned: false });
        }
        t += dur;
      }
    });
    return { notes, starts, total: t };
  }

  root.SONGS = SONGS;
  root.parseSong = parse;
})(globalThis);
