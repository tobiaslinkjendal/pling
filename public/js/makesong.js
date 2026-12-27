/* Turns something played, or a MIDI file, into a Pling song. Knows nothing about the screen. */
(function (root) {
  const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const black = (m) => [1, 3, 6, 8, 10].includes(((m % 12) + 12) % 12);
  const median = (a) => [...a].sort((x, y) => x - y)[a.length >> 1];
  const LOW = 55, HIGH = 81;

  function name(m) { const o = Math.floor(m / 12) - 5, n = NAMES[((m % 12) + 12) % 12]; return o === 1 ? n.toLowerCase() : o === -1 ? n + ',' : n; }
  const token = (n, dur) => n + (dur === 1 ? '' : '*' + +dur.toFixed(2));

  /* Whole octaves first. Songs that are still too wide get single notes folded in. */
  function fit(notes) {
    const ms = notes.map((n) => n.midi), mid = (Math.min(...ms) + Math.max(...ms)) / 2;
    let by = 0, best = Infinity;
    for (let o = -6; o <= 6; o++) { const lo = Math.min(...ms) + o * 12, hi = Math.max(...ms) + o * 12, cost = Math.max(0, LOW - lo) * 100 + Math.max(0, hi - HIGH) * 100 + Math.abs(mid + o * 12 - 66); if (cost < best) { best = cost; by = o * 12; } }
    return notes.map((n) => { let m = n.midi + by; while (m < 48) m += 12; while (m > 83) m -= 12; return { ...n, midi: m }; });
  }

  /* notes: [{ midi, start, dur }] in counts, one at a time and in order */
  function write(notes, grid) {
    const q = (x) => Math.round(x / grid) * grid, t0 = notes[0].start, list = [];
    for (const n of fit(notes)) { const start = q(n.start - t0); if (list.length && start <= list.at(-1).start) { list.at(-1).start = Math.max(0, start - grid); if (list.length > 1 && list.at(-1).start <= list.at(-2).start) list.at(-1).start = list.at(-2).start + grid; n.start = list.at(-1).start + grid; } else n.start = start; list.push(n); }
    const usual = median(notes.map((n) => n.dur)), phrases = [];
    let line = [], len = 0;
    list.forEach((n, i) => {
      const room = i + 1 < list.length ? list[i + 1].start - n.start : Math.max(grid, q(n.dur));
      // Small gaps are just how people play. A real gap is a pause.
      const dur = room - n.dur >= 1 ? Math.min(room, Math.max(grid, q(n.dur))) : room, rest = room - dur;
      line.push(token(name(n.midi), dur)); if (rest > 0) line.push(token('-', rest));
      len += room;
      if (i + 1 < list.length && ((len >= 6 && (rest > 0 || dur >= usual * 1.7)) || len >= 14)) { phrases.push(line.join(' ')); line = []; len = 0; }
    });
    if (line.length) { if (phrases.length && line.length < 3) phrases[phrases.length - 1] += ' ' + line.join(' '); else phrases.push(line.join(' ')); }
    return phrases;
  }

  /* events: [{ midi, on, off }] in seconds */
  function fromTake(events) {
    const ev = [...events].sort((a, b) => a.on - b.on);
    if (!ev.length) throw new Error('empty');
    return { bpm: 120, phrases: write(ev.map((e) => ({ midi: e.midi, start: e.on * 2, dur: Math.max(0.5, Math.min(8, (e.off - e.on) * 2)) })), 0.5) };
  }

  function readMidi(buf) {
    const d = new DataView(buf); let p = 0;
    const str = () => { const s = String.fromCharCode(d.getUint8(p), d.getUint8(p + 1), d.getUint8(p + 2), d.getUint8(p + 3)); p += 4; return s; };
    if (d.byteLength < 14 || str() !== 'MThd') throw new Error('not midi');
    const head = d.getUint32(p); p += 6; const count = d.getUint16(p), div = d.getUint16(p + 2); p += head - 2;
    if (div & 0x8000 || !div) throw new Error('not midi');
    let tempo = 0; const groups = new Map();
    for (let t = 0; t < count && p + 8 <= d.byteLength; t++) {
      const id = str(), end = p + 4 + d.getUint32(p); p += 4;
      if (id !== 'MTrk') { p = end; continue; }
      const vlq = () => { let v = 0, b; do { b = d.getUint8(p++); v = (v << 7) | (b & 127); } while (b & 128); return v; };
      let at = 0, status = 0; const open = new Map();
      while (p < end) {
        at += vlq(); if (d.getUint8(p) & 0x80) status = d.getUint8(p++);
        if (status === 0xff) { const kind = d.getUint8(p++), n = vlq(); if (kind === 0x51 && !tempo) tempo = (d.getUint8(p) << 16) | d.getUint16(p + 1); p += n; continue; }
        if (status === 0xf0 || status === 0xf7) { p += vlq(); continue; }
        const cmd = status & 0xf0, ch = status & 15, a = d.getUint8(p++), b = cmd === 0xc0 || cmd === 0xd0 ? 0 : d.getUint8(p++);
        if ((cmd !== 0x90 && cmd !== 0x80) || ch === 9) continue;
        const key = t + '/' + ch, was = open.get(ch + '/' + a);
        if (was) { was.dur = at / div - was.start; open.delete(ch + '/' + a); }
        if (cmd === 0x90 && b) { const n = { midi: a, start: at / div, dur: 0.25 }; open.set(ch + '/' + a, n); if (!groups.has(key)) groups.set(key, []); groups.get(key).push(n); }
      }
      p = end;
    }
    return { bpm: 60e6 / (tempo || 500000), groups: [...groups.values()].filter((g) => g.length) };
  }

  /* The right hand usually sits highest, so take the highest part and then its top line. */
  function fromMidi(buf) {
    const { bpm, groups } = readMidi(buf);
    if (!groups.length) throw new Error('empty');
    const most = Math.max(...groups.map((g) => g.length)), mean = (g) => g.reduce((s, n) => s + n.midi, 0) / g.length;
    const part = groups.filter((g) => g.length >= most * 0.2).sort((a, b) => mean(b) - mean(a))[0].sort((a, b) => a.start - b.start || b.midi - a.midi);
    const top = [];
    for (const n of part) { const l = top.at(-1); if (l && n.start - l.start < 0.12) { if (n.midi > l.midi) top[top.length - 1] = n; } else top.push(n); }
    const tune = top.filter((n, i) => {
      if (top.slice(Math.max(0, i - 8), i).some((h) => h.midi > n.midi + 4 && h.start + h.dur - n.start > 0.2)) return false;         // under a note that still sounds
      const near = top.filter((h) => Math.abs(h.start - n.start) <= 4).map((h) => h.midi), high = near.sort((a, b) => b - a)[near.length >> 2];
      return n.midi > high - 13;                                                                                                       // left-hand depth
    });
    return { bpm: Math.round(Math.max(40, Math.min(240, bpm))), phrases: write(tune.map((n, i) => ({ ...n, dur: Math.min(n.dur, i + 1 < tune.length ? tune[i + 1].start - n.start : Infinity) })), 0.25) };
  }

  /* Same tune, in the key with the fewest black keys. */
  function easier(phrases) {
    const { notes } = root.parseSong({ id: 'song', phrases }); let best = 0, cost = Infinity;
    for (const by of [0, -1, 1, -2, 2, -3, 3, -4, 4, -5, 5, 6]) { const c = notes.filter((n) => black(n.midi + by)).length; if (c < cost) { cost = c; best = by; } }
    if (!best) return phrases;
    const ms = notes.map((n) => n.midi + best), o = Math.min(...ms) < 48 ? 12 : Math.max(...ms) > 83 ? -12 : 0;
    let i = 0;
    return phrases.map((l) => l.trim().split(/\s+/).map((tok) => (tok[0] === '-' ? tok : name(notes[i++].midi + best + o) + (/[*/].*$/.exec(tok)?.[0] || ''))).join(' '));
  }

  /* Songs can arrive in a link, so nothing is taken on trust. */
  function check(s) {
    if (!s || typeof s.navn !== 'string' || !s.navn.trim() || s.navn.length > 60) throw new Error('name');
    if (!(s.bpm >= 30 && s.bpm <= 300)) throw new Error('bpm');
    if (!Array.isArray(s.phrases) || !s.phrases.length || s.phrases.length > 80 || s.phrases.some((p) => typeof p !== 'string' || p.length > 2000)) throw new Error('phrases');
    const { notes } = root.parseSong({ id: 'song', phrases: s.phrases });
    if (!notes.length || notes.some((n) => !(n.dur > 0 && n.dur <= 32))) throw new Error('notes');
    return { navn: s.navn.trim(), art: /^[a-z]{1,12}$/.test(s.art) ? s.art : 'twinkle', bpm: Math.round(s.bpm), phrases: s.phrases.map((p) => p.trim().replace(/\s+/g, ' ')) };
  }
  function encode(s) { const b = new TextEncoder().encode(JSON.stringify(s)); let t = ''; for (const x of b) t += String.fromCharCode(x); return btoa(t).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function decode(code) { return check(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(code.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))))); }

  root.MakeSong = { fromTake, fromMidi, easier, check, encode, decode };
})(globalThis);
