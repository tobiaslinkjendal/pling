/* Hears which key was pressed on a real piano. Knows nothing about microphones or the screen.
 * Give it the latest slice of sound many times a second; it answers with a note number once per key press. */
(function (root) {
  const LOW = 90, HIGH = 1200;   // Hz: a little wider than the notes children play
  const QUIET = 0.003;           // below this is silence
  const CLEAR = 0.82;            // how regular the wave must be to count as a tone (1 is perfect)
  const STEADY = 0.04;           // seconds a pitch must hold before it counts
  const SETTLE = 0.06;           // seconds after a key press before trusting the pitch

  class Ear {
    constructor(sampleRate) { this.rate = sampleRate / 2; this.reset(); }
    reset() { this.levels = []; this.last = null; this.maybe = null; this.since = 0; this.attack = this.heardAt = this.fell = -1; }

    hear(samples, now) {
      // Half the samples are plenty for these notes, and four times less work.
      const n = samples.length >> 1, x = (this.x = this.x?.length === n ? this.x : new Float32Array(n));
      for (let i = 0; i < n; i++) x[i] = (samples[2 * i] + samples[2 * i + 1]) / 2;

      let sum = 0; const from = n - (n >> 2);
      for (let i = from; i < n; i++) sum += x[i] * x[i];
      const level = (this.level = Math.sqrt(sum / (n - from)));

      // A key press is a jump in loudness compared with a moment ago.
      this.levels = this.levels.filter((l) => now - l.t < 0.12);
      const before = this.levels.length ? Math.min(...this.levels.map((l) => l.level)) : 0;
      const loudest = Math.max(level, ...this.levels.map((l) => l.level));
      this.levels.push({ t: now, level });
      if (level < loudest * 0.5) this.fell = now;
      if (level > QUIET && level > before * 1.6 && now - this.heardAt > 0.12 && now - this.attack > 0.15) { this.attack = now; this.maybe = null; }

      const midi = level > QUIET ? this.pitch(x) : null;
      if (midi === null) { this.maybe = null; if (level < QUIET) this.last = null; return null; }
      if (midi !== this.maybe) { this.maybe = midi; this.since = now; return null; }
      // Two notes ringing together can briefly sound like one note exactly an octave or two lower.
      const blend = this.last !== null && midi < this.last && (this.last - midi) % 12 === 0;
      if (now - this.since < (blend ? 0.15 : STEADY)) return null;

      // Until the slice of sound is all new, the old note is still in it.
      const age = now - this.attack;
      if (age < SETTLE) return null;
      const struck = age < 0.4 && this.attack > this.heardAt;
      if (!struck) {
        if (midi === this.last) return null;
        // Another key was let go, so this one was already down.
        if (this.since - this.fell < 0.25) { this.last = midi; return null; }
      }
      this.last = midi; this.heardAt = now;
      return midi;
    }

    /* Slide the wave along itself; it lines up again after exactly one cycle. */
    pitch(x) {
      const lo = Math.floor(this.rate / HIGH), hi = Math.min(Math.ceil(this.rate / LOW), x.length >> 1);
      const n = x.length - hi - 1, fit = (this.fit = this.fit?.length === hi + 2 ? this.fit : new Float32Array(hi + 2));
      for (let lag = lo - 1; lag <= hi + 1; lag++) {
        let same = 0, power = 0;
        for (let i = 0; i < n; i++) { const a = x[i], b = x[i + lag]; same += a * b; power += a * a + b * b; }
        fit[lag] = power ? (2 * same) / power : 0;
      }
      const peaks = [];
      let best = 0;
      for (let lag = lo; lag <= hi; lag++) if (fit[lag] > fit[lag - 1] && fit[lag] >= fit[lag + 1]) { peaks.push(lag); best = Math.max(best, fit[lag]); }
      if (best < CLEAR) return null;
      const p = peaks.find((lag) => fit[lag] >= best * 0.93);
      const a = fit[p - 1], b = fit[p], c = fit[p + 1], cycle = p + (a - c) / (2 * (a - 2 * b + c) || 1);
      return Math.round(69 + 12 * Math.log2(this.rate / cycle / 440));
    }
  }
  root.Ear = Ear;
})(globalThis);
