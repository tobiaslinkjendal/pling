/* A soft felt-piano sound, built from sine waves so there are no samples to download. */
(function (root) {
  let ctx, out, buffers = {}, voices = new Map();

  function start() {
    if (ctx) { if (ctx.state !== 'running') ctx.resume(); return; }
    const AC = root.AudioContext || root.webkitAudioContext;
    if (!AC) return;
    // Lets sound play on iPads and iPhones even when the silent switch is on.
    session('playback');
    ctx = new AC({ latencyHint: 'interactive' });
    ctx.resume();
    out = ctx.createGain();
    out.gain.value = 0.75;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14; comp.ratio.value = 4;
    const room = ctx.createConvolver(), wet = ctx.createGain();
    room.buffer = impulse(1.1); wet.gain.value = 0.16;
    out.connect(comp); out.connect(room); room.connect(wet); wet.connect(comp);
    comp.connect(ctx.destination);
  }

  function session(type) { try { if (navigator.audioSession) navigator.audioSession.type = type; } catch {} }

  function impulse(sec) {
    const n = Math.floor(ctx.sampleRate * sec), b = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c); let lp = 0;
      for (let i = 0; i < n; i++) { lp += 0.35 * ((Math.random() * 2 - 1) - lp); d[i] = lp * Math.pow(1 - i / n, 3); }
    }
    return b;
  }

  function tone(midi) {
    if (buffers[midi]) return buffers[midi];
    const sr = ctx.sampleRate, f0 = 440 * 2 ** ((midi - 69) / 12), n = Math.floor(sr * 3);
    const b = ctx.createBuffer(1, n, sr), d = b.getChannelData(0);
    const bright = Math.min(1, 262 / f0);
    for (let k = 1; k <= 9; k++) {
      const f = f0 * k * Math.sqrt(1 + 0.0004 * k * k);
      if (f > 9000) break;
      const amp = (1 / k ** 1.5) * (k === 1 ? 1 : 0.55 + 0.35 * bright);
      const decay = 1.1 * (262 / f0) ** 0.5 / (1 + 0.45 * (k - 1));
      for (const cents of [-0.6, 0.7]) {
        // A rotating phasor is much cheaper than calling Math.sin per sample.
        const w = 2 * Math.PI * f * 2 ** (cents / 1200) / sr, cw = Math.cos(w), sw = Math.sin(w);
        const fast = Math.exp(-1 / (sr * decay * 0.35)), slow = Math.exp(-1 / (sr * decay * 1.4));
        let x = 1, y = 0, a = amp * 0.32, c = amp * 0.18;
        for (let i = 0; i < n; i++) {
          d[i] += y * (a + c);
          const nx = x * cw - y * sw; y = x * sw + y * cw; x = nx;
          a *= fast; c *= slow;
        }
      }
    }
    let lp = 0;
    for (let i = 0; i < sr * 0.03; i++) { lp += 0.12 * ((Math.random() * 2 - 1) - lp); d[i] += lp * 0.5 * Math.exp(-i / (sr * 0.007)); }
    const attack = sr * 0.004, tail = sr * 0.2;
    for (let i = 0; i < attack; i++) d[i] *= i / attack;
    for (let i = 0; i < tail; i++) d[n - 1 - i] *= i / tail;
    let peak = 0;
    for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(d[i]));
    for (let i = 0; i < n; i++) d[i] *= 0.6 / peak;
    return (buffers[midi] = b);
  }

  function on(midi, gain = 1) {
    start();
    if (!ctx) return;
    off(midi, 0.06);
    const s = ctx.createBufferSource(), g = ctx.createGain();
    s.buffer = tone(midi); g.gain.value = gain;
    s.connect(g); g.connect(out); s.start();
    voices.set(midi, { s, g });
  }

  function off(midi, release = 0.28) {
    const v = voices.get(midi);
    if (!v) return;
    voices.delete(midi);
    v.g.gain.setTargetAtTime(0, ctx.currentTime, release / 3);
    v.s.stop(ctx.currentTime + release * 3);
  }

  root.Piano = {
    start, on, off,
    /* The microphone needs the same audio context, and iPads need to be told we also record. */
    context() { start(); return ctx; },
    recording(yes) { session(yes ? 'play-and-record' : 'playback'); },
    allOff() { for (const m of [...voices.keys()]) off(m); },
    // Build the notes for a song ahead of time, one per idle slice.
    warm(midis) {
      start();
      if (!ctx) return;
      const todo = [...new Set(midis)].filter((m) => !buffers[m]);
      (function step() { if (todo.length) { tone(todo.shift()); setTimeout(step, 0); } })();
    },
    get sounding() { return voices.size > 0; },
    get state() { return ctx ? ctx.state : 'none'; },
  };
})(globalThis);
