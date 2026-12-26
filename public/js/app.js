(function () {
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const LETTERS = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
  const COLOR = { 0: '#ffa3a8', 2: '#ffc58f', 4: '#fbe384', 5: '#abdf9f', 7: '#92dadd', 9: '#a9c0f9', 11: '#d5b2f3' };
  const INK = '#463d5c', SHARP = '#8d80b3';
  const isWhite = (m) => (m % 12) in COLOR;
  const color = (m) => COLOR[m % 12] || SHARP;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  const TEXT = {
    en: { free: 'Free play', settings: 'Settings', songs: 'Songs', mode: 'Mode', listen: 'Listen', myturn: 'My turn', slower: 'Slower', faster: 'Faster', speed: 'Speed',
      repeat: 'Repeat this part', letters: 'Letters on the keys', sound: 'Sound', close: 'Close', language: 'Language', on: 'On', off: 'Off', seventh: 'The key after A is called',
      midi: 'Digital piano', connect: 'Connect', labels: 'Labels for a real piano', labelsSay: 'Prints colour strips that match the screen', print: 'Print',
      play: 'Play', pause: 'Pause', part: 'Part', again: 'Again', won: 'You played it!', heard: 'Now you try!',
      midiAsk: 'Plug it in with a USB cable first', midiNone: 'No piano found. Check the cable and that the piano is on.', midiNo: 'This browser cannot connect to pianos. Try Chrome or Edge on a computer or Android tablet.', midiDenied: 'The browser blocked it. Allow MIDI devices for this page and try again.', midiOk: 'Connected: ',
      mic: 'Listen to my piano', micOn: 'I am listening. Play on your piano!', micNo: 'The microphone is blocked. Allow it for this page and try again.', micNone: 'No microphone found on this device.',
      middle: 'middle C', sheet: 'Print at 100% size (not “fit to page”). Cut along the outer edge and stand the strips behind the keys, or cut out each label and lay it on its key. Middle C is the C closest to the middle of the piano.' },
    no: { free: 'Spill fritt', settings: 'Innstillinger', songs: 'Sanger', mode: 'Modus', listen: 'Lytt', myturn: 'Min tur', slower: 'Saktere', faster: 'Raskere', speed: 'Fart',
      repeat: 'Gjenta denne delen', letters: 'Bokstaver på tangentene', sound: 'Lyd', close: 'Lukk', language: 'Språk', on: 'På', off: 'Av', seventh: 'Tangenten etter A heter',
      midi: 'Digitalt piano', connect: 'Koble til', labels: 'Merkelapper til et ekte piano', labelsSay: 'Skriver ut fargestriper som passer til skjermen', print: 'Skriv ut',
      play: 'Spill', pause: 'Pause', part: 'Del', again: 'Igjen', won: 'Du klarte det!', heard: 'Nå er det din tur!',
      midiAsk: 'Koble det til med USB-kabel først', midiNone: 'Fant ikke noe piano. Sjekk kabelen og at pianoet er på.', midiNo: 'Denne nettleseren kan ikke koble til piano. Prøv Chrome eller Edge på en PC eller et Android-nettbrett.', midiDenied: 'Nettleseren stoppet det. Tillat MIDI-enheter for denne siden og prøv igjen.', midiOk: 'Tilkoblet: ',
      mic: 'Hør på pianoet mitt', micOn: 'Jeg lytter. Spill på pianoet ditt!', micNo: 'Mikrofonen er blokkert. Tillat den for denne siden og prøv igjen.', micNone: 'Fant ingen mikrofon på denne enheten.',
      middle: 'midterste C', sheet: 'Skriv ut i 100 % størrelse (ikke «tilpass til siden»). Klipp langs ytterkanten og sett stripene bak tangentene, eller klipp ut hver lapp og legg den på tangenten. Midterste C er den C-en som er nærmest midten av pianoet.' },
  };

  /* ---------- Saved choices ---------- */
  const norsk = /^(no|nb|nn)/i.test(navigator.language || '');
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem('pling')) || {}; } catch {}
  const S = { lang: norsk ? 'no' : 'en', h: norsk, letters: true, sound: true, speed: 70, mic: false, stars: {}, ...saved };
  const save = () => { try { localStorage.setItem('pling', JSON.stringify(S)); } catch {} };
  const t = (k) => TEXT[S.lang][k];
  const letter = (m) => { const l = LETTERS[m % 12]; return l === 'B' && S.h ? 'H' : l; };

  /* ---------- Home ---------- */
  function drawHome() {
    $('#songs').innerHTML = SONGS.map((s, i) => {
      const k = 'cdefgab'[i % 7];
      return `<button class="song ${'cdfga'.includes(k) ? 'sharp' : ''}" data-id="${s.id}" style="--k:var(--${k})">
        ${songArt(s.id)}<span class="name">${s[S.lang]}</span>
        ${S.stars[s.id] ? '<span class="star"><svg class="ico"><use href="#i-star"/></svg></span>' : ''}</button>`;
    }).join('');
  }
  $('#songs').addEventListener('click', (e) => {
    const b = e.target.closest('.song');
    if (!b) return;
    const song = SONGS.find((s) => s.id === b.dataset.id);
    if (S.sound) { const m = parseSong(song).notes[0].midi; Piano.on(m); setTimeout(() => Piano.off(m), 350); }
    b.classList.add('down');
    setTimeout(() => location.assign('#' + song.id), calm.matches ? 0 : 130);
  });
  $('#free-btn').onclick = () => location.assign('#free');

  /* ---------- Which screen (so the browser's back button works) ---------- */
  let player = null, free = false, songKey = 'c';
  function route() {
    const id = decodeURIComponent(location.hash.slice(1));
    const i = SONGS.findIndex((s) => s.id === id);
    stop();
    free = id === 'free';
    player = null;
    const playing = free || i >= 0;
    $('#home').hidden = playing;
    $('#play').hidden = !playing;
    $('#play').classList.toggle('free', free);
    $$('.songonly').forEach((el) => (el.hidden = free));
    $('#done').hidden = true;
    $('#choose').hidden = free;
    trails = []; bits = [];
    if (!playing) { micOff(); document.title = 'Pling'; drawHome(); return; }
    if (free) {
      $('#title').textContent = t('free');
      layout();
      Piano.warm(keys.map((k) => k.m));
    } else openSong(SONGS[i], 'cdefgab'[i % 7]);
    document.title = $('#title').textContent + ' – Pling';
    requestAnimationFrame(frame);
  }
  function openSong(song, k) {
    songKey = k;
    player = new Player(song, {
      note(n) { sound(n.midi); light(n.midi, 'song', true); sparkle(n.midi); },
      hit(n) { light(n.midi, 'song', true); sparkle(n.midi); },
      end(n) {
        // The same key may already be playing its next note.
        if (player.notes.some((x) => x !== n && x.state === 'on' && x.midi === n.midi)) return;
        light(n.midi, 'song', false); if (!held.has(n.midi)) Piano.off(n.midi);
      },
      finish,
    });
    player.speed = S.speed / 100;
    player.repeat = false;
    $('#title').textContent = song[S.lang];
    drawPhrases();
    layout();
    sync();
  }
  function stop() {
    if (player) player.playing = false;
    Piano.allOff(); held.clear(); pointers.clear();
    lit.clear();
    $$('.key.on, .key.want').forEach((k) => k.classList.remove('on', 'want'));
    wake(false);
  }

  /* ---------- Song controls ---------- */
  function play(on = !player.playing) {
    if (!player) return;
    if (on && player.finished) { player.seek(0); player.notes.forEach((n) => (n.learned = false)); }
    Piano.start();
    if (on) Piano.warm(player.notes.map((n) => n.midi)); else Piano.allOff();
    player.playing = on;
    if (on && S.mic && player.mode === 'play') micOn();
    $('#choose').hidden = $('#done').hidden = true;
    wake(on);
    sync();
  }
  function setMode(mode) { player.setMode(mode); if (mode === 'listen') micOff(); else if (S.mic && player.playing) micOn(); sync(); }
  function setSpeed(v) {
    S.speed = Math.max(30, Math.min(120, v));
    if (player) player.speed = S.speed / 100;
    save(); sync();
  }
  function sync() {
    const r = $('#speed');
    r.value = S.speed;
    r.style.setProperty('--p', ((S.speed - 30) / 90) * 100 + '%');
    r.setAttribute('aria-valuetext', S.speed + ' %');
    $('#speed-out').textContent = S.speed + '%';
    $('#letters').setAttribute('aria-pressed', S.letters);
    $('#play').classList.toggle('noletters', !S.letters);
    $('#mic').setAttribute('aria-pressed', !!mic);
    $('#sound').setAttribute('aria-pressed', S.sound);
    $('#sound use').setAttribute('href', S.sound ? '#i-sound' : '#i-mute');
    $$('[data-set] button').forEach((b) => b.setAttribute('aria-pressed', String(S[b.parentNode.dataset.set] || '') === String(b.dataset.v && (b.dataset.v === '1' ? true : b.dataset.v))));
    if (!player) return;
    $$('[data-mode]').forEach((b) => b.setAttribute('aria-checked', b.dataset.mode === player.mode));
    $('#repeat').setAttribute('aria-pressed', player.repeat);
    $('#toggle use').setAttribute('href', player.playing ? '#i-pause' : '#i-play');
    $('#toggle').setAttribute('aria-label', t(player.playing ? 'pause' : 'play'));
  }
  function finish(star) {
    const id = player.song.id;
    const won = player.mode === 'play';
    if (won && star) { S.stars[id] = 1; save(); }
    wake(false);
    setTimeout(() => {
      if (!player || player.song.id !== id || !player.finished || player.playing) return;
      const d = $('#done');
      d.style.setProperty('--k', `var(--${songKey})`);
      $('.pic', d).innerHTML = songArt(id) + (won && star ? '<span class="star"><svg class="ico"><use href="#i-star"/></svg></span>' : '');
      $('p', d).textContent = t(won ? 'won' : 'heard');
      $('#again span').textContent = t(won ? 'again' : 'myturn');
      $('#again use').setAttribute('href', won ? '#i-again' : '#i-hand');
      d.classList.toggle('won', won);
      d.hidden = false;
      if (won && !calm.matches) party();
    }, 500);
    sync();
  }

  $('#toggle').onclick = () => play();
  $('#back').onclick = $('#more').onclick = () => location.assign('#');
  $('#again').onclick = () => { setMode('play'); play(true); };
  $$('[data-start]').forEach((b) => (b.onclick = () => { setMode(b.dataset.start); play(true); }));
  $$('[data-mode]').forEach((b) => (b.onclick = () => setMode(b.dataset.mode)));
  $('#speed').oninput = (e) => setSpeed(+e.target.value);
  $('#slower').onclick = () => setSpeed(S.speed - 10);
  $('#faster').onclick = () => setSpeed(S.speed + 10);
  $('#repeat').onclick = () => { player.repeat = !player.repeat; sync(); };
  $('#letters').onclick = () => { S.letters = !S.letters; save(); sync(); };
  $('#sound').onclick = () => { S.sound = !S.sound; if (!S.sound) Piano.allOff(); save(); sync(); };

  function drawPhrases() {
    const lo = Math.min(...player.notes.map((n) => n.midi)), hi = Math.max(...player.notes.map((n) => n.midi));
    $('#phrases').innerHTML = player.starts.map((s, i) => {
      const len = player.phraseEnd(i) - s;
      const marks = player.notes.filter((n) => n.phrase === i).map((n) =>
        `<rect x="${((n.start - s) / len) * 100}" y="${((hi - n.midi) / (hi - lo)) * 76}" width="${(n.dur / len) * 100 - 0.8}" height="24" fill="${color(n.midi)}"/>`).join('');
      return `<button style="flex-grow:${len}" aria-label="${t('part')} ${i + 1}"><svg viewBox="0 0 100 100" preserveAspectRatio="none">${marks}</svg><i></i></button>`;
    }).join('');
    $$('#phrases button').forEach((b, i) => (b.onclick = () => { player.seek(i); $('#done').hidden = true; Piano.allOff(); if (!player.playing) play(true); }));
  }

  /* ---------- The keyboard ---------- */
  let keys = [], W = 0, whites = 0, keyEls = new Map();
  const HOME_ROW = ['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG', 'KeyH', 'KeyJ', 'KeyK', 'KeyL', 'Semicolon', 'Quote', 'Backslash'];
  const TOP_ROW = ['KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT', 'KeyY', 'KeyU', 'KeyI', 'KeyO', 'KeyP', 'BracketLeft', 'BracketRight'];
  let typed = {};

  function layout() {
    if ($('#play').hidden) return;
    const width = $('#keys').clientWidth;
    let lo = 60, hi = 72;
    if (player) {
      const ms = player.notes.map((n) => n.midi), min = Math.min(...ms), max = Math.max(...ms);
      const count = (a, b) => { let c = 0; for (let m = a; m <= b; m++) c += isWhite(m); return c; };
      lo = Math.min(60, min); hi = max;
      if (width / count(lo, hi) < 44) lo = min;                       // small phone: only the keys the song needs
      while (count(lo, hi) < 8 || (width / count(lo, hi) > 118 && hi < 84)) hi++; // big screen: more piano
    } else while (hi < 84 && width / ((hi - lo) / 12 * 7 + 1) > 74) hi++;
    while (!isWhite(hi)) hi++;

    keys = []; whites = 0;
    for (let m = lo; m <= hi; m++) { keys.push({ m, white: isWhite(m), i: whites }); if (isWhite(m)) whites++; }
    W = 100 / whites;
    $('#keys').style.setProperty('--fs', Math.max(17, Math.min(34, (width / whites) * 0.36)) + 'px');
    typed = {};
    $('#keys').innerHTML = keys.map((k) => {
      if (k.white) typed[HOME_ROW[k.i]] = k.m; else typed[TOP_ROW[k.i]] = k.m;
      const left = k.white ? k.i * W : k.i * W - W * 0.31, w = k.white ? W : W * 0.62;
      return `<button tabindex="-1" class="key ${k.white ? 'white' : 'black'}" data-m="${k.m}" style="left:${left}%;width:${w}%;--k:${color(k.m)}"><span>${letter(k.m)}</span></button>`;
    }).join('');
    keyEls = new Map($$('.key').map((el) => [+el.dataset.m, el]));
    for (const [m, who] of lit) if (who.size) keyEls.get(m)?.classList.add('on');
    size();
  }

  /* A key can be lit by the song, a finger, the computer keyboard or a real piano at once. */
  const lit = new Map(), held = new Map(), pointers = new Map();
  function light(m, who, on) {
    if (!lit.has(m)) lit.set(m, new Set());
    lit.get(m)[on ? 'add' : 'delete'](who);
    keyEls.get(m)?.classList.toggle('on', lit.get(m).size > 0);
  }
  const sound = (m) => { if (S.sound) Piano.on(m); };

  function down(m, who, anyOctave = false) {
    held.set(m, who);
    sound(m);
    light(m, who, true);
    if (free) { trails.push({ m, on: now(), off: 0, who }); return; }
    const waiting = player.waiting;
    const hit = player.press(m, anyOctave);
    if (!hit && waiting && !calm.matches) {
      const el = keyEls.get(m);
      if (el) { el.classList.remove('oops'); void el.offsetWidth; el.classList.add('oops'); }
    }
  }
  function up(m, who) {
    held.delete(m);
    light(m, who, false);
    trails.forEach((x) => { if (x.m === m && x.who === who && !x.off) x.off = now(); });
    // Let a correctly played long note ring for its full length.
    if (!player || !player.notes.some((n) => n.state === 'on' && n.midi === m)) Piano.off(m);
  }

  const keyAt = (e) => { const el = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('.key'); return el ? +el.dataset.m : null; };
  $('#keys').addEventListener('pointerdown', (e) => {
    if (e.button) return;
    e.preventDefault();
    const m = keyAt(e);
    if (e.target.hasPointerCapture?.(e.pointerId)) e.target.releasePointerCapture(e.pointerId);
    pointers.set(e.pointerId, m);
    if (m !== null) down(m, 'p' + e.pointerId);
  });
  addEventListener('pointermove', (e) => {
    if (!pointers.has(e.pointerId)) return;
    const was = pointers.get(e.pointerId), m = keyAt(e);
    if (m === was) return;
    if (was !== null) up(was, 'p' + e.pointerId);
    pointers.set(e.pointerId, m);
    if (m !== null) down(m, 'p' + e.pointerId);
  });
  for (const ev of ['pointerup', 'pointercancel']) addEventListener(ev, (e) => {
    if (!pointers.has(e.pointerId)) return;
    const m = pointers.get(e.pointerId);
    pointers.delete(e.pointerId);
    if (m !== null) up(m, 'p' + e.pointerId);
  });
  $('#keys').addEventListener('contextmenu', (e) => e.preventDefault());
  // iPad Safari: stop long presses and double taps on the keys from selecting or zooming.
  $('#keys').addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });

  addEventListener('keydown', (e) => {
    if ($('#play').hidden || $('#settings').open || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code === 'Space' && player) {
      const b = document.activeElement;
      if (b?.tagName === 'BUTTON' && b.matches(':focus-visible')) return;
      e.preventDefault(); b?.blur?.();
      if (!e.repeat) play();
    }
    if (e.code === 'Escape') location.assign('#');
    const m = typed[e.code];
    if (m !== undefined) { e.preventDefault(); if (!e.repeat) down(m, 'kb'); }
  });
  addEventListener('keyup', (e) => { const m = typed[e.code]; if (m !== undefined && held.get(m) === 'kb') up(m, 'kb'); });

  /* ---------- Falling notes ---------- */
  const cv = $('#fall'), g = cv.getContext('2d');
  let cw = 0, ch = 0, trails = [], bits = [], last = 0;
  const now = () => performance.now() / 1000;
  function size() {
    const r = $('#stage').getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
    cw = r.width; ch = r.height;
    cv.width = Math.round(cw * d); cv.height = Math.round(ch * d);
    g.setTransform(d, 0, 0, d, 0, 0);
  }
  function lane(m) {
    const k = keys.find((x) => x.m === m);
    if (!k) return null;
    const w = cw / whites;
    return k.white ? { x: k.i * w, w } : { x: k.i * w - w * 0.31, w: w * 0.62 };
  }
  function block(m, bottom, h, alpha = 1) {
    const l = lane(m);
    if (!l) return;
    const pad = Math.max(2, l.w * 0.07), x = l.x + pad, w = l.w - pad * 2, r = Math.min(16, w / 2, h / 2);
    g.globalAlpha = alpha;
    g.fillStyle = color(m);
    g.beginPath(); g.roundRect(x, bottom - h, w, h, r); g.fill();
    g.fillStyle = 'rgba(70,61,92,.16)';
    g.save(); g.clip(); g.fillRect(x, bottom - 6, w, 6); g.restore();
    if (S.letters && h > 20) {
      const fs = Math.min(34, w * 0.5, h - 6);
      g.fillStyle = isWhite(m) ? INK : '#fff';
      g.font = `800 ${fs}px Grandstander, sans-serif`;
      g.textAlign = 'center'; g.textBaseline = 'alphabetic';
      g.fillText(letter(m), x + w / 2, bottom - 6 - Math.min(12, (h - 6 - fs * 0.72) / 2));
    }
    g.globalAlpha = 1;
  }
  function sparkle(m) {
    const l = lane(m);
    if (!l || calm.matches) return;
    for (let i = 0; i < 9; i++) bits.push({ x: l.x + l.w / 2, y: ch - 4, vx: (Math.random() - 0.5) * 260, vy: -140 - Math.random() * 240, r: 4 + Math.random() * 6, c: color(m), a: 1, fade: 1.7, gr: 520 });
  }
  function party() {
    const cs = Object.values(COLOR);
    for (let i = 0; i < 90; i++) bits.push({ x: Math.random() * cw, y: -20 - Math.random() * ch, vx: (Math.random() - 0.5) * 30, vy: 170 + Math.random() * 140, r: 6 + Math.random() * 8, c: cs[i % 7], a: 1.6, fade: 0.32, gr: 0 });
  }

  function frame(ms) {
    if ($('#play').hidden) { last = 0; return; }
    const dt = Math.min(0.05, last ? (ms - last) / 1000 : 0);
    last = ms;
    if (player) player.tick(dt);
    if (mic) hear();

    g.clearRect(0, 0, cw, ch);
    for (const k of keys) if (k.white) {
      const w = cw / whites;
      g.fillStyle = color(k.m); g.globalAlpha = lit.get(k.m)?.size ? 0.5 : 0.2;
      g.fillRect(k.i * w, 0, w, ch);
    }
    g.globalAlpha = 1;
    if (player) drawSong(); else drawTrails();

    for (const b of bits) {
      b.vy += b.gr * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a -= b.fade * dt;
      if (b.a <= 0) continue;
      g.globalAlpha = Math.min(1, b.a); g.fillStyle = b.c;
      g.beginPath(); g.arc(b.x, b.y, b.r, 0, 7); g.fill();
    }
    g.globalAlpha = 1;
    bits = bits.filter((b) => b.a > 0);
    requestAnimationFrame(frame);
  }
  function drawSong() {
    // Height of one count: show about 6 beats, but keep the shortest note tall enough for its letter.
    const px = Math.max(ch / (6.5 * player.pulse), 30 / player.shortest);
    const next = player.next;
    for (const n of player.notes) {
      if (n.state === 'skip' || n.state === 'done') continue;
      const bottom = ch - (n.start - player.time) * px, h = Math.max(12, n.dur * px - 5);
      if (bottom < 0 || bottom - h > ch) continue;
      block(n.midi, bottom, h);
    }
    const want = player.waiting && player.playing && next ? next.midi : null;
    for (const [m, el] of keyEls) el.classList.toggle('want', m === want);
    $$('#phrases button').forEach((b, i) => {
      const s = player.starts[i], p = Math.max(0, Math.min(1, (player.time - s) / (player.phraseEnd(i) - s)));
      b.setAttribute('aria-current', i === player.phrase);
      b.lastChild.style.width = p * 100 + '%';
    });
  }
  /* Free play: what you play floats up and away. */
  function drawTrails() {
    const v = ch / 4.5, tnow = now();
    trails = trails.filter((x) => !x.off || (tnow - x.off) * v < ch);
    for (const x of trails) {
      const bottom = ch - (x.off ? (tnow - x.off) * v : 0), h = Math.max(24, ((x.off || tnow) - x.on) * v);
      block(x.m, bottom, h, Math.max(0.15, Math.min(1, bottom / ch + 0.15)));
    }
  }

  /* ---------- A real piano, heard through the microphone. The sound never leaves this device. ---------- */
  let mic = null, micAsked = 0, deafUntil = 0, sayTimer = 0;
  function say(key, keep = 5000) {
    const el = $('#say');
    clearTimeout(sayTimer);
    el.hidden = !key;
    if (key) { el.textContent = t(key); sayTimer = setTimeout(() => (el.hidden = true), keep); }
  }
  async function micOn() {
    if (mic) return;
    const ask = ++micAsked;
    let stream;
    try {
      if (!navigator.mediaDevices) throw { name: 'NotAllowedError' };
      Piano.recording(true);
      // The clean-up meant for phone calls would remove the piano, so ask for the plain sound.
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    } catch (e) {
      if (ask !== micAsked) return;
      S.mic = false; save(); Piano.recording(false); sync();
      say(e.name === 'NotFoundError' ? 'micNone' : 'micNo', 7000);
      return;
    }
    // Turned off, or left the screen, while the browser was asking.
    if (ask !== micAsked) { stream.getTracks().forEach((x) => x.stop()); return; }
    const ctx = Piano.context(), source = ctx.createMediaStreamSource(stream), tap = ctx.createAnalyser();
    tap.fftSize = 2048;
    source.connect(tap);
    mic = { stream, source, tap, ctx, ear: new Ear(ctx.sampleRate), wave: new Float32Array(2048) };
    stream.getTracks()[0].onended = () => { micOff(); sync(); };
    sync(); say('micOn', 3500);
  }
  function micOff() {
    micAsked++;
    say(null);
    if (!mic) return;
    mic.stream.getTracks().forEach((x) => { x.onended = null; x.stop(); });
    mic.source.disconnect();
    mic = null;
    Piano.recording(false);
    $('#mic').style.removeProperty('--loud');
    sync();
  }
  function hear() {
    // Do not listen to our own piano coming out of the speaker.
    if (Piano.sounding) deafUntil = now() + 0.5;
    if (now() < deafUntil) { mic.ear.reset(); return; }
    mic.tap.getFloatTimeDomainData(mic.wave);
    const m = mic.ear.hear(mic.wave, mic.ctx.currentTime);
    $('#mic').style.setProperty('--loud', Math.min(1, Math.sqrt(mic.ear.level * 6)).toFixed(2));
    if (m === null) return;
    let k = m;                                   // show it on the nearest key we have on screen
    while (k < keys[0].m) k += 12;
    while (k > keys[keys.length - 1].m) k -= 12;
    if (player) player.press(m, true);
    else trails.push({ m: k, on: now(), off: now() + 0.35, who: 'mic' });
    light(k, 'mic', true);
    setTimeout(() => light(k, 'mic', false), 250);
  }
  $('#mic').onclick = () => {
    S.mic = !mic; save();
    if (mic) { micOff(); return; }
    if (player && player.mode !== 'play') player.setMode('play');
    if (player && !player.playing) play(true); else micOn();
    sync();
  };

  /* ---------- A real digital piano over USB (Web MIDI) ---------- */
  let midi = null;
  function midiPorts() {
    const ins = [...midi.inputs.values()].filter((p) => p.state === 'connected');
    for (const p of ins) p.onmidimessage = ({ data: [st, note, vel] }) => {
      if ($('#play').hidden || $('#settings').open) return;
      const cmd = st & 0xf0;
      if (cmd === 0x90 && vel) down(note, 'midi', true);
      else if (cmd === 0x80 || cmd === 0x90) up(note, 'midi');
    };
    $('#midi-say').textContent = ins.length ? t('midiOk') + ins.map((p) => p.name).join(', ') : t('midiNone');
  }
  async function connectMidi() {
    if (!navigator.requestMIDIAccess) { $('#midi-say').textContent = t('midiNo'); return; }
    try { midi = await navigator.requestMIDIAccess(); midi.onstatechange = midiPorts; midiPorts(); }
    catch { $('#midi-say').textContent = t('midiDenied'); }
  }
  $('#midi').onclick = connectMidi;
  navigator.permissions?.query({ name: 'midi' }).then((p) => { if (p.state === 'granted') connectMidi(); }).catch(() => {});

  /* ---------- Settings, language, printing ---------- */
  function translate() {
    document.documentElement.lang = S.lang === 'no' ? 'nb' : 'en';
    $$('[data-t]').forEach((el) => (el.textContent = t(el.dataset.t)));
    $$('[data-tl]').forEach((el) => { el.setAttribute('aria-label', t(el.dataset.tl)); el.title = t(el.dataset.tl); });
    if (midi) midiPorts(); else $('#midi-say').textContent = t('midiAsk');
    drawSheet(); sync();
  }
  function drawSheet() {
    const strip = (a, b) => { let h = ''; for (let m = a; m <= b; m++) if (isWhite(m)) h += `<div style="--k:${color(m)}"><small>${m === 60 ? t('middle') : ''}</small>${letter(m)}</div>`; return `<div class="strip">${h}</div>`; };
    $('#sheet').innerHTML = `<p>${t('sheet')}</p>` + strip(55, 71) + strip(72, 84);
  }
  $$('[data-open]').forEach((b) => (b.onclick = () => $('#settings').showModal()));
  $('[data-close]').onclick = () => $('#settings').close();
  $('#settings').onclick = (e) => { if (e.target.id === 'settings') e.target.close(); };
  $$('[data-set] button').forEach((b) => (b.onclick = () => {
    const k = b.parentNode.dataset.set;
    S[k] = k === 'lang' ? b.dataset.v : !!b.dataset.v;
    save(); translate(); drawHome();
  }));
  $('#print').onclick = () => print();

  /* ---------- Housekeeping ---------- */
  // iPads only allow sound after a finger lifts, and may pause it when the app is left.
  for (const ev of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(ev, () => Piano.start(), { capture: true, passive: true });
  let lock = null;
  async function wake(on) {
    try {
      if (on && !lock) { lock = await navigator.wakeLock?.request('screen'); lock?.addEventListener('release', () => (lock = null)); }
      if (!on && lock) { await lock.release(); lock = null; }
    } catch {}
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) { micOff(); if (player?.playing) play(false); } });
  addEventListener('blur', () => { for (const [m, who] of [...held]) if (who !== 'midi') up(m, who); });
  addEventListener('resize', () => layout());
  addEventListener('hashchange', route);
  document.addEventListener('gesturestart', (e) => e.preventDefault());

  translate();
  route();
  document.fonts?.load('800 20px Grandstander');
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
})();
