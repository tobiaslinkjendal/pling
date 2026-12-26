/* The song clock. Knows nothing about the screen or sound, so it can be tested on its own. */
(function (root) {
  class Player {
    constructor(song, on = {}) {
      Object.assign(this, root.parseSong(song));
      this.song = song;
      this.pulse = song.pulse || 1;
      this.shortest = Math.min(...this.notes.map((n) => n.dur));
      this.lead = 3 * this.pulse;
      this.on = on;
      this.mode = 'listen';
      this.speed = 0.7;
      this.repeat = false;
      this.playing = false;
      this.seek(0);
    }

    phraseEnd(i) { return i + 1 < this.starts.length ? this.starts[i + 1] : this.total; }
    get next() { return this.notes.find((n) => n.state === 'idle'); }

    /* Jump to a phrase, with a short run-up so the first note can be seen coming. */
    seek(phrase) {
      for (const n of this.notes) {
        if (n.state === 'on') this.on.end?.(n);
        n.state = n.phrase < phrase ? 'skip' : 'idle';
      }
      this.phrase = phrase;
      this.time = this.starts[phrase] - this.lead;
      this.waiting = false;
      this.finished = false;
    }

    setMode(mode) { this.mode = mode; this.waiting = false; }

    tick(seconds) {
      if (!this.playing) return;
      let t = this.time + (seconds * this.song.bpm * this.speed) / 60;

      this.waiting = false;
      if (this.mode === 'play') {
        const n = this.next;
        if (n && t >= n.start) { t = n.start; this.waiting = true; }
      }

      if (this.repeat && t >= this.phraseEnd(this.phrase)) { this.seek(this.phrase); return; }

      this.time = t;
      for (const n of this.notes) {
        if (this.mode === 'listen' && n.state === 'idle' && n.start <= t) { n.state = 'on'; this.on.note?.(n); }
        if (n.state === 'on' && n.start + n.dur <= t) { n.state = 'done'; this.on.end?.(n); }
      }
      while (this.phrase + 1 < this.starts.length && t >= this.starts[this.phrase + 1]) this.phrase++;

      if (t >= this.total) {
        this.playing = false;
        this.finished = true;
        this.on.finish?.(this.notes.every((n) => n.learned));
      }
    }

    /* A key went down. Returns the note it matched, or null. */
    press(midi, anyOctave = false) {
      if (this.mode !== 'play' || !this.playing) return null;
      const n = this.next;
      if (!n || n.start - this.time > this.pulse) return null;
      if (n.midi !== midi && !(anyOctave && (n.midi - midi) % 12 === 0)) return null;
      n.state = 'on';
      n.learned = true;
      this.waiting = false;
      this.on.hit?.(n);
      return n;
    }
  }
  root.Player = Player;
})(globalThis);
