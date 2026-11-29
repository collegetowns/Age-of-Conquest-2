// Sound effects and music, synthesized in the browser (Web Audio) in a retro chip style.
// No audio files: tunes are public-domain melodies written in ABC notation and played by a tiny synth.

// ---------- tunes (ABC). Sources: public-domain melodies; see credits in the About dialog. ----------
export const TUNES = {
  // Gaudeamus igitur, traditional student song (melody as published by Erk). Transcription from the Essen folksong collection via abcnotation.com.
  gaudeamus: { title: 'Gaudeamus igitur', credit: 'Traditional student song, 18th century', tempo: 104, abc: `
M:3/4
L:1/16
K:C
C3G,G,4C4 | A,3A,A,8 | B,2C2D4B,4 | C2E2C4z4 |
B,3CD4D4 | E2C2D4D4 | B,3CD4D4 | E2C2D4D4 |
C3B,A,4F2D2 | C4B,4C4 | C3B,A,4F2D2 | C4B,4C4 |` },
  // Anchors Aweigh, Charles A. Zimmermann, 1906 (melody line from a folktunefinder.com transcription).
  semper: { title: 'Semper Fidelis', school: 'U.S. Marine Corps', credit: 'John Philip Sousa, 1888 (trio and final strain, from the U.S. Marine Band edition)', file: 'music/semper.mp3' },
  anchors: { title: 'Anchors Aweigh', credit: 'Charles A. Zimmermann, 1906', tempo: 112, abc: `
M:2/4
L:1/4
K:D
|:D2|F A|B>F|B2|d2|e A|d2-|d2|B2|d B|A B|c d|[1 ^G B|e d|c/z/ A|G E:|[2 f/z//A// ^G/A/|e/z//A//^G/A/|d2-|d z||` },
  // Pomp and Circumstance March No. 1 (trio), Edward Elgar, 1901 (folktunefinder.com transcription).
  pomp: { title: 'Pomp and Circumstance', credit: 'Edward Elgar, 1901', tempo: 80, abc: `
M:4/4
L:1/4
K:G
D (3D/2D/2D/2 DD|DDEF|:G2 F/2G/2A|E2D2|C2B,/2C/2D|A,4|B,2^C/2 DE/2|A2D2|G2G/2FE/2|D4|
G2F/2G/2A|E2D2|C2 B,/2C/2D|A,4|B,2 ^C/2 DE/2|A2D2|c2 c/2 BA/2|B[BG][BF][B=F]|E2 F/2GA/2|D2G2|
G,2C/2 B,A,/2|[1G,(3D/2D/2D/2 DD:|[2G,4|]` },
  // Two short marches written for this game.
  quad: { title: 'Quad March', credit: 'Original, for this game', tempo: 120, abc: `
M:2/4
L:1/8
K:F
|:FA cA|f2 c2|dB GB|d2 B2|ce gc|ag fe|fc AF|G4|
FA cA|f2 c2|dB GB|d2 B2|ce gc|ag fe|f2 c2|f4:|` },
  committee: { title: 'Committee Meeting', credit: 'Original, for this game', tempo: 108, abc: `
M:4/4
L:1/8
K:G
|:G2 B2 d2 B2|c2 e2 d4|B2 G2 A2 B2|A6 D2|G2 B2 d2 g2|f2 e2 d2 c2|B2 A2 G2 F2|G6 z2:|` }
};
export const PLAYLIST = ['anchors', 'victors', 'boomer', 'wisconsin', 'semper', 'notredame', 'ramblin', 'quad', 'committee', 'gaudeamus'];
// Band recordings made for this game (synthesized pep-band arrangements of public-domain melodies, in music/).
// school: the college a song belongs to, shown in the now-playing note.
export const TRACKS = {
  semper: { title: 'Semper Fidelis', school: 'U.S. Marine Corps', credit: 'John Philip Sousa, 1888 (trio and final strain, from the U.S. Marine Band edition)', file: 'music/semper.mp3' },
  anchors: { title: 'Anchors Aweigh', school: 'U.S. Naval Academy', credit: 'Charles A. Zimmermann, 1906', file: 'music/anchors.mp3' },
  quad: { title: 'Quad March', school: null, credit: 'Original, for this game', file: 'music/quad.mp3' },
  committee: { title: 'Committee Meeting', school: null, credit: 'Original, for this game', file: 'music/committee.mp3' },
  gaudeamus: { title: 'Gaudeamus igitur', school: null, credit: 'Traditional student song, 18th century', file: 'music/gaudeamus.mp3' },
  pomp: { title: 'Pomp and Circumstance', school: null, credit: 'Edward Elgar, 1901: the graduation march', file: 'music/pomp.mp3' },
  victors: { title: 'The Victors', school: 'University of Michigan', credit: 'Louis Elbel, 1898', file: 'music/victors.mp3' },
  boomer: { title: 'Boomer Sooner', school: 'University of Oklahoma', credit: 'Words Arthur M. Alden, 1905, to "Yale Boola" by A. M. Hirsh, 1901, with the "Sooner Born" tag', file: 'music/boomer.mp3' },
  wisconsin: { title: 'On, Wisconsin!', school: 'University of Wisconsin', credit: 'W. T. Purdy, 1909', file: 'music/wisconsin.mp3' },
  notredame: { title: 'Notre Dame Victory March', school: 'University of Notre Dame', credit: 'Michael J. and John F. Shea, 1908', file: 'music/notredame.mp3' },
  ramblin: { title: "Ramblin' Wreck from Georgia Tech", school: 'Georgia Tech', credit: 'Frank Roman, 1929, on the older "Son of a Gambolier"', file: 'music/ramblin.mp3' },
  odetojoy: { title: 'Ode to Joy', school: null, credit: 'Ludwig van Beethoven, Symphony No. 9, 1824', file: 'music/odetojoy.mp3' },
  // two real old records, in the public domain, for flavor
  victor1916: { title: 'Favorite College Songs', school: null, credit: 'Victor Male Chorus, recorded 1916 (Library of Congress National Jukebox)', file: 'music/victor-1916.mp3', vintage: true },
  quartette1923: { title: 'College Songs', school: null, credit: 'National Male Quartette, Banner Records, 1923', file: 'music/quartette-1923.mp3', vintage: true }
};
// the song that opens a game, for systems that have one
export const SYSTEM_SONG = { catholic: 'notredame', tech: 'ramblin', ff: 'boomer', landgrant: 'wisconsin', ivy: 'gaudeamus', directional: 'victors', online: 'anchors' };

// ---------- a small ABC reader: melody only (first voice), keys, accidentals, lengths, ties, triplets, repeats, first/second endings ----------
const KEY_SIG = { C: {}, G: { F: 1 }, D: { F: 1, C: 1 }, A: { F: 1, C: 1, G: 1 }, F: { B: -1 }, Bb: { B: -1, E: -1 }, Eb: { B: -1, E: -1, A: -1 } };
const STEP = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
function parseABC(src) {
  const lines = src.trim().split('\n');
  let unit = 1 / 8, key = 'C';
  const body = [];
  for (const raw of lines) {
    const ln = raw.trim(); if (!ln || ln.startsWith('%')) continue;
    if (/^V:\s*2/.test(ln)) break; // melody only
    const m = ln.match(/^([A-Za-z]):(.*)$/);
    if (m && m[1] !== '|') { if (m[1] === 'L') { const [a, b] = m[2].trim().split('/').map(Number); unit = a / b; } if (m[1] === 'K') key = m[2].trim().split(/\s/)[0]; continue; }
    body.push(ln);
  }
  const text = body.join(' ').replace(/![^!]*!/g, '').replace(/"[^"]*"/g, '').replace(/%%[^\n]*/g, '');
  const sig = KEY_SIG[key] || {};
  // tokenize into bars-aware sequence with repeat structure
  const seq = []; // items: {midi|null, dur} or markers
  let i = 0, barAcc = {}, triplet = 0;
  while (i < text.length) {
    const ch = text[i];
    if (ch === '|' || ch === ':' || ch === ']') {
      let tok = ''; while (i < text.length && '|:]'.includes(text[i])) tok += text[i++];
      if (/^\[?[12]/.test(text.slice(i))) { /* ending number right after a bar */ }
      if (tok.includes(':') && tok.indexOf(':') < tok.indexOf('|')) seq.push({ mark: 'endrep' });
      if (tok.includes(':') && tok.lastIndexOf(':') > tok.lastIndexOf('|')) seq.push({ mark: 'startrep' });
      if (tok === '|:' || tok === '||:') seq.push({ mark: 'startrep' });
      barAcc = {}; continue;
    }
    if (ch === '[' && /[12]/.test(text[i + 1])) { seq.push({ mark: 'ending', n: +text[i + 1] }); i += 2; continue; }
    if (/[12]/.test(ch) && (text[i - 1] === '|' || text[i - 1] === ']')) { seq.push({ mark: 'ending', n: +ch }); i++; continue; }
    if (ch === '(' && /\d/.test(text[i + 1])) { triplet = +text[i + 1]; i += 2; continue; }
    if (ch === '[') { // chord: keep the first note, skip the rest
      const end = text.indexOf(']', i); const inner = text.slice(i + 1, end); const after = text.slice(end + 1).match(/^[\d\/]*/)[0];
      const first = inner.match(/^[\^_=]?[A-Ga-gz][,']*/);
      if (first) { const r = readNote(first[0] + after, 0); if (r) push(r.note); }
      i = end + 1 + after.length; continue;
    }
    if ('^_=ABCDEFGabcdefgz'.includes(ch)) { const r = readNote(text, i); if (r) { push(r.note); i = r.next; continue; } }
    if (ch === '-') { const last = [...seq].reverse().find(s => s.dur); if (last) last.tie = true; i++; continue; }
    if (ch === '>' || ch === '<') { // broken rhythm: a>b = 3/2, 1/2
      const prev = [...seq].reverse().find(s => s.dur); const r = readNote(text, i + 1);
      if (prev && r) { const f = ch === '>' ? [1.5, 0.5] : [0.5, 1.5]; prev.dur *= f[0]; r.note.dur *= f[1]; push(r.note); i = r.next; continue; }
    }
    i++;
  }
  function push(n) { if (triplet > 0) { n.dur *= 2 / 3; triplet--; } seq.push(n); }
  function readNote(t, j) {
    const m = t.slice(j).match(/^([\^_=]*)([A-Ga-gz])([,']*)(\d*)(\/*)(\d*)/); if (!m) return null;
    const [whole, acc, letter, oct, num, slashes, den] = m;
    let dur = (num ? +num : 1); if (slashes) dur /= den ? +den : Math.pow(2, slashes.length);
    dur *= unit * 4; // in quarter notes
    if (letter === 'z') return { note: { midi: null, dur }, next: j + whole.length };
    const L = letter.toUpperCase();
    let midi = 60 + STEP[L] + (letter === letter.toLowerCase() ? 12 : 0);
    for (const o of oct) midi += o === "'" ? 12 : -12;
    let alter;
    if (acc) { alter = acc.startsWith('^') ? acc.length : acc.startsWith('_') ? -acc.length : 0; barAcc[L + oct + (letter === L ? '' : 'l')] = alter; }
    else alter = barAcc[L + oct + (letter === L ? '' : 'l')] ?? sig[L] ?? 0;
    return { note: { midi: midi + alter, dur }, next: j + whole.length };
  }
  // expand repeats and endings
  const out = [];
  let start = 0, k = 0;
  while (k < seq.length) {
    const s = seq[k];
    if (s.mark === 'startrep') { start = out.length; k++; continue; }
    if (s.mark === 'ending' && s.n === 1) { // play through ending 1 to the end-repeat, then jump back and skip to ending 2
      const sec1Start = k; let e = k + 1; while (e < seq.length && seq[e].mark !== 'endrep') e++;
      const firstPass = out.slice(start);
      seq.slice(sec1Start + 1, e).forEach(n => n.dur && out.push({ ...n }));
      firstPass.forEach(n => out.push({ ...n }));
      let e2 = e; while (e2 < seq.length && !(seq[e2].mark === 'ending' && seq[e2].n === 2)) e2++;
      k = e2 + 1; continue;
    }
    if (s.mark === 'endrep') { out.slice(start).forEach(n => out.push({ ...n })); start = out.length; k++; continue; }
    if (s.dur) out.push({ ...s });
    k++;
  }
  // merge ties
  const merged = [];
  out.forEach(n => { const last = merged[merged.length - 1]; if (last && last.tie && last.midi === n.midi) { last.dur += n.dur; last.tie = n.tie; } else merged.push({ ...n }); });
  return merged;
}

// ---------- the synth ----------
export function createAudio(prefs, savePrefs) {
  let ctx = null, master = null, sfxBus = null, musicBus = null, music = null;
  const cache = {};
  function ensure() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
    sfxBus = ctx.createGain(); sfxBus.gain.value = 0.55; sfxBus.connect(master);
    musicBus = ctx.createGain(); musicBus.gain.value = 0.28; musicBus.connect(master);
    return ctx;
  }
  // browsers only allow sound after the first click or key press
  const unlock = () => { ensure(); if (prefs.music && pendingTune) { const t = pendingTune; pendingTune = null; playMusic(t); } };
  window.addEventListener('pointerdown', unlock, { once: false, passive: true });
  window.addEventListener('keydown', unlock, { once: false });

  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  function tone(bus, type, freq, t, dur, vol, slideTo) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(bus); o.start(t); o.stop(t + dur + 0.02);
    return o;
  }
  function noise(bus, t, dur, vol, hp = 1000) {
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = buf; f.type = 'highpass'; f.frequency.value = hp;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(bus); src.start(t); src.stop(t + dur + 0.02);
  }
  // A stadium crowd cheering (Civ's Wonder moment): a swelling roar, scattered applause and a few rising "whoo!"s
  function cheer(len = 3.4, peak = 0.32) {
    const t = ctx.currentTime, n = Math.floor(ctx.sampleRate * (len + 0.2));
    const buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
    let b = 0; for (let i = 0; i < n; i++) { b = 0.97 * b + 0.03 * (Math.random() * 2 - 1); d[i] = (Math.random() * 2 - 1) * 0.6 + b * 3; } // hiss plus rumble
    const src = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), lp = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = buf; bp.type = 'bandpass'; bp.frequency.value = 1100; bp.Q.value = 0.6; lp.type = 'lowpass'; lp.frequency.value = 3800;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + 0.7);
    for (let x = 0.75; x < len - 0.9; x += 0.12) g.gain.linearRampToValueAtTime(peak * (0.75 + Math.random() * 0.35), t + x); // the crowd ebbs and surges
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    src.connect(bp); bp.connect(lp); lp.connect(g); g.connect(sfxBus); src.start(t); src.stop(t + len + 0.1);
    for (let i = 0; i < 70; i++) { const at = t + 0.25 + Math.random() * (len - 0.9); noise(sfxBus, at, 0.025 + Math.random() * 0.02, 0.03 + Math.random() * 0.07, 1400 + Math.random() * 1200); } // applause
    for (let i = 0; i < 9; i++) { // whoo!
      const at = t + 0.2 + Math.random() * 1.6, f0 = 260 + Math.random() * 260, dur = 0.5 + Math.random() * 0.5;
      const o = ctx.createOscillator(), v = ctx.createGain(), f = ctx.createBiquadFilter(), vib = ctx.createOscillator(), vg = ctx.createGain();
      o.type = 'sawtooth'; o.frequency.setValueAtTime(f0, at); o.frequency.exponentialRampToValueAtTime(f0 * 1.7, at + dur * 0.45); o.frequency.exponentialRampToValueAtTime(f0 * 1.3, at + dur);
      vib.frequency.value = 5 + Math.random() * 2; vg.gain.value = f0 * 0.03; vib.connect(vg); vg.connect(o.frequency);
      f.type = 'lowpass'; f.frequency.value = 1300;
      v.gain.setValueAtTime(0.0001, at); v.gain.exponentialRampToValueAtTime(0.025 + Math.random() * 0.02, at + 0.08); v.gain.exponentialRampToValueAtTime(0.0001, at + dur);
      o.connect(f); f.connect(v); v.connect(sfxBus); o.start(at); vib.start(at); o.stop(at + dur + 0.05); vib.stop(at + dur + 0.05);
    }
  }
  const arp = (notes, step, type = 'square', vol = 0.18, len = 0.16) => { const t = ctx.currentTime; notes.forEach((m, i) => tone(sfxBus, type, hz(m), t + i * step, len, vol)); };

  const SFX = {
    whoosh: () => { noise(sfxBus, ctx.currentTime, 0.25, 0.12, 2500); },
    clash: () => { const t = ctx.currentTime; noise(sfxBus, t, 0.18, 0.35, 800); tone(sfxBus, 'square', 220, t, 0.12, 0.2, 110); tone(sfxBus, 'square', 330, t + 0.09, 0.1, 0.15, 160); },
    victory: () => arp([67, 72, 76, 79], 0.09, 'square', 0.16, 0.2),
    defeat: () => arp([64, 60, 55, 48], 0.12, 'triangle', 0.25, 0.25),
    takeover: () => { arp([60, 64, 67, 72, 67, 72], 0.1, 'square', 0.16, 0.18); setTimeout(() => ctx && tone(sfxBus, 'square', hz(76), ctx.currentTime, 0.5, 0.14), 620); },
    found: () => { const t = ctx.currentTime; [72, 79, 84].forEach((m, i) => tone(sfxBus, 'sine', hz(m), t + i * 0.12, 0.9, 0.18)); },
    tech: () => arp([72, 76, 79, 84, 88], 0.07, 'square', 0.12, 0.14),
    era: () => { const t = ctx.currentTime; [60, 64, 67, 72].forEach(m => tone(sfxBus, 'triangle', hz(m), t, 1.4, 0.12)); [48].forEach(m => tone(sfxBus, 'square', hz(m), t, 1.0, 0.08)); },
    chime: () => arp([79, 84, 91], 0.08, 'sine', 0.2, 0.5),
    bad: () => { const t = ctx.currentTime; tone(sfxBus, 'sawtooth', 220, t, 0.6, 0.12, 110); tone(sfxBus, 'sawtooth', 233, t, 0.6, 0.08, 116); },
    turn: () => { const t = ctx.currentTime; tone(sfxBus, 'square', 523, t, 0.05, 0.08); tone(sfxBus, 'square', 784, t + 0.06, 0.07, 0.08); },
    cheer: () => { cheer(); arp([67, 72, 76, 79], 0.11, 'square', 0.1, 0.22); },
    cheerSmall: () => cheer(2.2, 0.14),
    click: () => tone(sfxBus, 'square', 880, ctx.currentTime, 0.03, 0.05)
  };
  function sfx(name) {
    if (!prefs.sfx) return;
    if (!ensure() || !SFX[name]) return;
    try { SFX[name](); } catch (e) { /* audio is best-effort */ }
  }

  // ---------- music ----------
  let pendingTune = null;
  function scheduleTune(id, onEnd) {
    const tune = TUNES[id]; if (!tune) return null;
    const notes = cache[id] || (cache[id] = parseABC(tune.abc));
    const bus = ctx.createGain(); bus.gain.value = 1; bus.connect(musicBus);
    const beat = 60 / tune.tempo;
    let t = ctx.currentTime + 0.15, beatPos = 0;
    notes.forEach(n => {
      const d = n.dur * beat;
      if (n.midi != null) {
        tone(bus, 'square', hz(n.midi + 12 > 84 ? n.midi : n.midi + 12), t, Math.max(0.06, d * 0.9), 0.11); // lead, an octave up for a chip sound
        // bass: the melody note two octaves down on each beat
        if (Math.abs(beatPos - Math.round(beatPos)) < 0.01) tone(bus, 'triangle', hz(n.midi - 12), t, Math.min(d, beat) * 0.9, 0.22);
      }
      if (Math.abs(beatPos - Math.round(beatPos)) < 0.01 && Math.round(beatPos) % 2 === 1) noise(bus, t, 0.05, 0.05, 3000); // light snare on the offbeat
      t += d; beatPos += n.dur;
    });
    const total = t - ctx.currentTime;
    const timer = setTimeout(() => onEnd && onEnd(), total * 1000 + 200);
    return { bus, timer };
  }
  function stopMusic() {
    if (music) { clearTimeout(music.timer); clearTimeout(music.gap); try { music.bus.gain.setTargetAtTime(0, ctx.currentTime, 0.1); const b = music.bus; setTimeout(() => b.disconnect(), 600); } catch (e) {} }
    music = null;
  }
  // ----- music: band tracks streamed from music/, one at a time with a short pause between -----
  // which: 'title', 'game' (shuffles the playlist) or 'end'
  let current = null, el = null, gapTimer = null, playingId = null, onTrack = null, era = { year: 2000, first: null }, lastVintage = -99, celebrating = false;
  function stopTrack() { clearTimeout(gapTimer); gapTimer = null; if (el) { el.pause(); el.src = ''; el = null; } playingId = null; }
  function playMusic(which) {
    // already playing this kind of music (e.g. the title song while the player picks a new game): let it run on
    if (which === current && which !== 'game' && prefs.music && (el && !el.paused || gapTimer)) return;
    current = which;
    stopMusic(); stopTrack();
    if (!prefs.music) return;
    const order = which === 'title' ? ['victor1916', 'anchors'] : which === 'end' ? ['pomp'] : which === 'victory' ? ['odetojoy', 'pomp'] : PLAYLIST.slice().sort(() => Math.random() - 0.5);
    if (which === 'game' && era.first && order.includes(era.first)) { order.splice(order.indexOf(era.first), 1); order.unshift(era.first); era.first = null; }
    let idx = 0, played = 0;
    const next = () => {
      // in the early decades, now and then an old 78 comes on, like a radio in the dorm
      let id = order[idx % order.length];
      if (which === 'game' && played > 0 && era.year < 1966 && played - lastVintage >= 3 && Math.random() < 0.35) { id = Math.random() < 0.5 ? 'quartette1923' : 'victor1916'; lastVintage = played; }
      else idx++;
      played++;
      const tr = TRACKS[id]; if (!tr) return;
      el = new Audio(tr.file); el.volume = 0.55; playingId = id;
      el.addEventListener('ended', () => { if (playingId === id) gapTimer = setTimeout(next, which === 'game' ? 8000 : 4000); });
      el.play().then(() => { if (onTrack) onTrack(tr); }).catch(() => { pendingTune = which; }); // browsers wait for a click before playing
    };
    next();
  }
  // Ode to Joy for big moments (Civ II plays it for "We Love the King Day"): interrupts the song, then the playlist resumes
  function celebrate() {
    if (!prefs.music || celebrating || current === 'title') return;
    const resume = current; celebrating = true;
    stopTrack();
    const tr = TRACKS.odetojoy; el = new Audio(tr.file); el.volume = 0.6; playingId = 'odetojoy';
    el.addEventListener('ended', () => { celebrating = false; if (playingId === 'odetojoy') gapTimer = setTimeout(() => playMusic(resume || 'game'), 2500); });
    el.play().then(() => { if (onTrack) onTrack(tr); }).catch(() => { celebrating = false; });
  }
  function setMusic(on) { prefs.music = on; savePrefs(); if (on) { ensure(); playMusic(current || 'game'); } else { stopMusic(); stopTrack(); } }
  function setSfx(on) { prefs.sfx = on; savePrefs(); if (on) sfx('click'); }
  return { sfx, playMusic, celebrate, setEra: (year, system) => { era.year = year; if (system !== undefined) era.first = SYSTEM_SONG[system] || null; },
    stopMusic: () => { stopMusic(); stopTrack(); }, setMusic, setSfx, onTrack: fn => { onTrack = fn; },
    nowPlaying: () => playingId && TRACKS[playingId] ? TRACKS[playingId].title : null, parse: id => parseABC(TUNES[id].abc) };
}
export { parseABC };
