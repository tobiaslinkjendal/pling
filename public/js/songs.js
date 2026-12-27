/* Songs. Every tune here is a traditional or public-domain melody. The Norwegian ones are
 * transcribed from printed versions (trillian.mit.edu ABC collection, bethsnotesplus.com, Wikipedia).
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
    { id: 'mikkel', en: "Mikkel the Fox", no: 'Mikkel Rev', bpm: 112, bar: 4, phrases: [
      'E G C - E G C -',
      'F A c A A*2 G*2',
      'E G C - E G C -',
      'D E F B, D*2 C*2' ] },
    { id: 'bae', en: "Baa Baa Little Lamb", no: 'Bæ, bæ, lille lam', bpm: 168, bar: 4, phrases: [
      'C*2 G*2 E E C*2 D D G, G, C*4',
      'C*2 G*2 E E C*2 D D G, G, C*4',
      'A F F F G*3 E F E D D E*2 - C',
      'A*2 F*2 G*2 E E F F B, B, C*2 -*2' ] },
    { id: 'bjornen', en: "The Bear Is Sleeping", no: 'Bjørnen sover', bpm: 168, bar: 4, phrases: [
      'C C C E D D D F E E D D C*4',
      'E E E E G*2 F*2 D D D D F*2 E*2',
      'C C C E D D D F E E D D C*4' ] },
    { id: 'kjole', en: "Look at My Dress", no: 'Se min kjole', bpm: 120, bar: 4, phrases: [
      'C C D D B,/2 B,/2 A,/2 B,/2 C E',
      'C C/2 C/2 D D G,/2 G,/2 A,/2 B,/2 C*2',
      'E E/2 G/2 F F D/2 E/2 F/2 D/2 E C',
      'C C D D G,/2 G,/2 A,/2 B,/2 C*2' ] },
    { id: 'hjulene', en: "The Wheels on the Bus", no: 'Hjulene på bussen', bpm: 176, bar: 8, pulse: 2, pickup: 1, phrases: [
      'G, C C/2 C/2 C E G E C*2',
      'D D D*2 B, A, G,*1.5 G,/2',
      'C C/2 C/2 C E G E C*2',
      'D*2 G,*1.5 G,/2 C*3' ] },
    { id: 'enebaer', en: "Round the Juniper Bush", no: 'Så går vi rundt om en enebærbusk', bpm: 192, bar: 4, phrases: [
      'G G/2 A/2 G G/2 A/2 G G/2 F/2 E -',
      'F F/2 E/2 D - G G/2 F/2 E -',
      'G G/2 A/2 G G/2 A/2 G G/2 F/2 E -',
      'F D G B, D*2 C*2' ] },
    { id: 'glad', en: "If You're Happy", no: 'Er du veldig glad og vet det', bpm: 216, bar: 6, pulse: 3, pickup: 3, phrases: [
      'G,*2 G, C*2 C C*2 C C*2 C B,*2 C D*3 -*3 -*3',
      'G,*2 G, D*2 D D*2 D D*2 D C*2 D E*3 -*3 -*3',
      'E*2 E F*2 F F*2 F A*2 A F*2 F E*2 E E*2 D C*2 C',
      'E*2 E D*2 D D*2 C B,*2 B, A,*2 B, C*3 -*3 -*3' ] },
    { id: 'paal', en: "Paul and His Chickens", no: 'Pål sine høner', bpm: 208, bar: 8, pulse: 2, phrases: [
      'C*2 C E G*2 G E A*2 A F G*2 G*2',
      'F*2 F D E*2 E C D*2 D B, C*2 -*2',
      'G*3 E C*2 C E D*2 D C B,*2 G,*2',
      'G*3 E C*2 C E D*2 D C B,*2 G,*2',
      'C*2 C E G*2 G E A*2 A F G*2 G*2',
      'F*2 F D E*2 E C D*2 D B, C*2 -*2' ] },
    { id: 'fiske', en: "Row to the Fishing Spot", no: 'Ro, ro til fiskeskjær', bpm: 168, bar: 4, phrases: [
      'G*2 G G A A A*2 G A G F E D C*2',
      'F E D E F E D*2 F E D E F E D A',
      'G F E D C c c A G F E D D C C*2' ] },
    { id: 'per', en: "Per the Fiddler", no: 'Per Spelmann', bpm: 144, bar: 3, pickup: 1, phrases: [
      'G G D F E C c B c A G*2',
      'G G D F E C c B c A G*2 G',
      'G*1.5 A/2 B c G E E*1.5 F/2 D G*2 G',
      'G*1.5 A/2 B c G E E*1.5 F/2 D C*2 G',
      'c*2 G E*2 D C/2 C/2 C E',
      'C/2 C/2 C E D*2 B, C*2' ] },
    { id: 'kjerringa', en: "The Old Woman with the Staff", no: 'Kjerringa med staven', bpm: 208, bar: 6, pulse: 2, phrases: [
      'G*2 G*2 E*1.5 E/2 G*4 E*2 G*2 G*1.5 G/2 E*1.5 E/2 G*4 E*2',
      'C*1.5 D/2 E*1.5 F/2 G*1.5 E/2 D*1.5 E/2 F*1.5 G/2 E*2 C*2 E*2 D*1.5 B,/2 C*4 C*2',
      'C*1.5 D/2 E*1.5 F/2 G*1.5 E/2 D*1.5 E/2 F*1.5 G/2 E*2 C*2 E*2 D*1.5 B,/2 C*4 C*2' ] },
    { id: 'julekveld', en: "I Am So Glad Each Christmas Eve", no: 'Jeg er så glad hver julekveld', bpm: 168, bar: 6, pulse: 3, pickup: 1, phrases: [
      'G, C*2 C E*1.5 D/2 C B,*2 C D*2',
      'G, D*2 E F*1.5 E/2 D E*4 -',
      'G, C*2 C E*1.5 D/2 C B,*2 A, F*2',
      'D C*2 C B,*1.5 A,/2 B, C*5' ] },
    { id: 'gladejul', en: "Silent Night", no: 'Glade jul', bpm: 144, bar: 6, pulse: 3, phrases: [
      'G*1.5 A/2 G E*3 G*1.5 A/2 G E*3',
      'd*2 d B*2 B c*2 c G*3',
      'A*2 A c*1.5 B/2 A G*1.5 A/2 G E*3',
      'A*2 A c*1.5 B/2 A G*1.5 A/2 G E*3',
      'd*2 d f*1.5 d/2 B c*3 e*2 -',
      'c G E G*1.5 F/2 D C*3 -*3' ] },
    { id: 'ojul', en: "O Christmas, You Season", no: 'O jul med din glede', bpm: 168, bar: 8, pulse: 2, pickup: 1, phrases: [
      'C G*2 G G E*2 C C A*2 A A G*2 -',
      'G c*2 G F E*2 G E D*4 C*3',
      'c B B/2 c/2 d B G*2 c*2 B c d B G*2',
      'c*2 B*2 A*2 G*2 F*2 E*2 D*2 C*2',
      'E*2 D E F A G*2 F B, D*4 C*2 E*2 D*4 C*3' ] },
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
