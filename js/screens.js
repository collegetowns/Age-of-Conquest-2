// Title screen (Civ II style), the commencement diploma / Teach-Out notice, and the Hall of Fame.
import { CIVS, PLAYABLE, LEVELS, UNITS, eraOf, IVY_PLUS_YEAR, sysLabel, systemName } from './game.js';
import { drawSeal } from './seals.js';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const money = v => '$' + v.toFixed(1) + 'M';
const sysName = systemName;

// ---------------- the articles behind the game ----------------
export const READING = [
  { title: 'US Higher Ed is in the Age of Conquest', where: 'College Towns', when: 'September 8, 2025', url: 'https://www.collegetowns.org/p/us-higher-ed-is-in-the-age-of-conquest' },
  { title: "Welcome to Academe's Age of Cutthroat Competition", where: 'The Chronicle of Higher Education', when: 'March 5, 2026', url: 'https://www.chronicle.com/article/welcome-to-academes-age-of-cutthroat-competition' }
];
export const readingLinks = () => READING.map(r => `<a href="${r.url}" target="_blank" rel="noopener"><b>${esc(r.title)}</b><span>Ryan M. Allen · ${esc(r.where)} · ${esc(r.when)}</span></a>`).join('');
export const FOOTER_HTML = 'Higher Ed: Age of Conquest II &middot; a <a href="https://www.collegetowns.org/" target="_blank" rel="noopener">College Towns</a> project &middot; More free apps in the <a href="https://applocker.collegetowns.org/" target="_blank" rel="noopener">College Towns App Locker</a>';

// ---------------- Hall of Fame storage (per browser) ----------------
const HALL_KEY = 'aoc2-hall';
export const VICTORIES = [
  { id: 'conquest', name: 'Conquest', about: 'Absorb or close every rival campus.' },
  { id: 'enrollment', name: 'Enrollment', about: 'Enroll more than half of all students (after 1966).' },
  { id: 'endowment', name: 'Endowment', about: 'Grow the endowment past $250M.' },
  { id: 'rankings', name: 'Rankings', about: 'Hold #1 in the national ranking three issues in a row.' },
  { id: 'survived', name: 'Accredited', about: 'Reach 2040 with your system still open.' }
];
export function loadHall() {
  let h = {}; try { h = JSON.parse(localStorage.getItem(HALL_KEY) || '{}'); } catch (e) {}
  return Object.assign({ games: 0, wins: {}, systems: {}, battles: 0, battlesWon: 0, takeovers: 0, trained: {}, bestRank: null, bestEndowment: 0, history: [] }, h);
}
function saveHall(h) { try { localStorage.setItem(HALL_KEY, JSON.stringify(h)); } catch (e) {} }
// a victory happened during play: count it once per game
export function recordVictory(state, id) {
  state.flags.hallWins = state.flags.hallWins || [];
  if (state.flags.hallWins.includes(id)) return;
  state.flags.hallWins.push(id);
  const h = loadHall(); h.wins[id] = (h.wins[id] || 0) + 1;
  (h.systems[state.player] = h.systems[state.player] || []).includes(id) || h.systems[state.player].push(id);
  saveHall(h);
}
// the game ended: fold in its stats once
export function recordGameEnd(state, report) {
  if (state.flags.hallFinal) return; state.flags.hallFinal = true;
  const alive = state.campuses.some(c => c.civ === state.player);
  if (alive && !(state.over && state.over.resigned)) recordVictory(state, 'survived');
  const h = loadHall(), st = state.stats || {};
  h.games++; h.battles += st.battles || 0; h.battlesWon += st.battlesWon || 0; h.takeovers += st.takeovers || 0;
  Object.entries(st.trained || {}).forEach(([k, v]) => { h.trained[k] = (h.trained[k] || 0) + v; });
  if (st.bestRank && (!h.bestRank || st.bestRank < h.bestRank)) h.bestRank = st.bestRank;
  h.bestEndowment = Math.max(h.bestEndowment, st.peakEndowment || 0);
  const me = report.find(r => r.id === state.player);
  h.history.unshift({ when: new Date().toISOString().slice(0, 10), civ: state.player, level: state.level, start: state.startYear || 1946, end: state.year, won: [...(state.flags.hallWins || [])].filter(w => w !== 'survived'), alive, score: me ? me.score : 0, rank: report.findIndex(r => r.id === state.player) + 1 });
  h.history = h.history.slice(0, 20);
  saveHall(h);
}

// ---------------- title screen ----------------
export function showTitle(env) {
  const { host, world, tileColor, hasSave, audio, onChoose } = env;
  host.querySelector('#title-screen')?.remove();
  const el = document.createElement('div');
  el.id = 'title-screen';
  const items = [
    ...(hasSave ? [['continue', 'Continue Saved Game']] : []),
    ['new', 'Start a New Game'],
    ['quick', 'Quick Game'],
    ['hall', 'View Hall of Fame'],
    ['help', 'How to Play'],
    ['credits', 'View Credits'],
    ['feedback', 'Send Feedback']
  ];
  el.innerHTML = `
    <div class="ts-seal"><canvas id="ts-seal"></canvas></div>
    <div class="ts-mapframe"><canvas id="ts-map" width="460" height="290"></canvas><div class="ts-year" id="ts-year"></div></div>
    <div class="ts-menu">
      <div class="ts-menu-title">Higher Ed: Age of Conquest II <span class="beta-chip">BETA</span></div>
      <div class="ts-beta">This is a beta: the game is still in development, so expect rough edges and changes (saved games may not carry over). Found a bug or have an idea? Choose <b>Send Feedback</b>.</div>
      <div class="ts-list">${items.map(([k, label], i) => `<label class="ts-item"><input type="radio" name="ts" value="${k}" ${i === 0 ? 'checked' : ''}><span class="ts-dot"></span>${esc(label)}</label>`).join('')}</div>
      <div class="ts-btns"><button class="btn" id="ts-ok">OK</button></div>
    </div>
    <div class="ts-reading"><h4>Read the articles behind the game</h4>${readingLinks()}</div>
    <button class="ts-band" id="ts-band" type="button"></button>
    <div class="ts-foot">${FOOTER_HTML} &middot; <span id="ts-sound"></span></div>`;
  host.appendChild(el);
  const mb = host.querySelector('#menubar');
  const fitTop = () => { if (mb && el.isConnected) el.style.top = (mb.offsetTop + mb.offsetHeight) + 'px'; }; // sits right under the menu bar, which can wrap on narrow windows
  fitTop();
  const ro = mb && typeof ResizeObserver !== 'undefined' ? new ResizeObserver(fitTop) : null; if (ro) ro.observe(mb);
  window.addEventListener('resize', fitTop);
  drawSeal(el.querySelector('#ts-seal'), 'title', { size: Math.min(470, Math.round(host.clientHeight * 0.6)), dpr: 2 });
  const choose = () => { const v = el.querySelector('input[name="ts"]:checked').value; onChoose(v); };
  el.querySelector('#ts-ok').addEventListener('click', choose);
  el.querySelectorAll('.ts-item').forEach(l => l.addEventListener('dblclick', choose));
  const soundLine = () => { el.querySelector('#ts-sound').innerHTML = `<button class="link" id="ts-music">${env.prefs.music ? '♪ Music on' : '♪ Turn music on'}</button>`; el.querySelector('#ts-music').addEventListener('click', () => { audio.setMusic(!env.prefs.music); if (env.prefs.music) audio.playMusic('title'); soundLine(); typeof bandLine === 'function' && bandLine(); env.onSoundChange && env.onSoundChange(); }); };
  const band = el.querySelector('#ts-band');
  const bandLine = () => { const on = env.prefs.music; band.classList.toggle('on', !!on);
    band.innerHTML = on ? `<span class="tb-note">♪</span><span><b>The band is playing</b><small>Click to turn the music off</small></span>` : `<span class="tb-note">♪</span><span><b>Strike up the band!</b><small>Click to turn on the music</small></span>`; };
  band.addEventListener('click', () => { audio.setMusic(!env.prefs.music); if (env.prefs.music) audio.playMusic('title'); bandLine(); soundLine(); env.onSoundChange && env.onSoundChange(); });
  soundLine();
  bandLine();
  const keys = e => {
    if (!document.body.contains(el)) { window.removeEventListener('keydown', keys, true); return; }
    if (env.isBlocked && env.isBlocked()) return;
    const radios = [...el.querySelectorAll('input[name="ts"]')], i = radios.findIndex(r => r.checked);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); e.stopPropagation(); radios[(i + (e.key === 'ArrowDown' ? 1 : radios.length - 1)) % radios.length].checked = true; }
    else if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); choose(); }
    else e.stopPropagation();
  };
  window.addEventListener('keydown', keys, true);
  startLivingMap(el.querySelector('#ts-map'), el.querySelector('#ts-year'), world, tileColor, env.starts);
  audio.playMusic('title');
  return { close: () => { el.remove(); window.removeEventListener('keydown', keys, true); window.removeEventListener('resize', fitTop); if (ro) ro.disconnect(); } };
}

// The little window in the corner: North America filling up with colleges from 1946 to 2040, on a loop.
function startLivingMap(canvas, yearEl, world, tileColor, starts) {
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  const s = Math.min(W / (world.cols + 0.5), H / (world.rows * 0.866 + 0.5)) , hw = s * 0.58;
  const ox = (W - s * (world.cols + 0.5)) / 2, oy = (H - s * world.rows * 0.866) / 2;
  const pos = (c, r) => [ox + s * (c + (r % 2 ? 1 : 0.5)), oy + s * (r * 0.866 + 0.5)];
  // the base map, drawn once
  const base = document.createElement('canvas'); base.width = W; base.height = H;
  const b = base.getContext('2d'); b.fillStyle = '#123d6b'; b.fillRect(0, 0, W, H);
  for (let r = 0; r < world.rows; r++) for (let c = 0; c < world.cols; c++) {
    const [x, y] = pos(c, r); b.fillStyle = tileColor(world, c, r);
    b.beginPath(); for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; b.lineTo(x + Math.cos(a) * hw, y + Math.sin(a) * hw); } b.closePath(); b.fill();
  }
  // campuses appear over time: each metro area goes to the nearest starting system, biggest places first
  const seeds = [];
  world.map.metros.forEach(([name, u, v, s1946, sNow]) => {
    const h = world.hexOf(u, v); if (!h || world.isWater(...h)) return;
    let best = null, bd = Infinity; starts.forEach(st => { const d = Math.hypot(st.u - u, st.v - v); if (d < bd) { bd = d; best = st; } });
    const year = Math.round(1946 + Math.max(0, 3.2 - s1946) * 22 + (bd > 18 ? 12 : 0) + ((u * 7 + v * 13) % 9));
    seeds.push({ hex: h, civ: best.civ, year: Math.min(2030, year), size: sNow });
  });
  (world.map.ivyPlus || []).forEach(([name, u, v]) => { const h = world.hexOf(u, v); if (h) seeds.push({ hex: h, civ: name === 'Lone Star Global University' ? 'megau' : 'ivyplus', year: IVY_PLUS_YEAR[name] || 1966, size: 3, star: true }); });
  // flash once to each era, showing the map as it stands at the era's end; stop on The Cliff
  const ERAS_SHOWN = [['Postwar Boom', 1946, 1965], ['Access Era', 1966, 1981], ['Loan Era', 1982, 1999], ['Arms Race Era', 2000, 2019], ['COVID Era', 2020, 2025], ['The Cliff', 2026, 2040]];
  const HOLD = 3500, FLASH = 350, t0 = performance.now();
  let raf;
  const frame = now => {
    if (!document.body.contains(canvas)) { cancelAnimationFrame(raf); return; }
    const el = Math.max(0, now - t0), idx = Math.min(ERAS_SHOWN.length - 1, Math.floor(el / HOLD));
    const [ename, from, to] = ERAS_SHOWN[idx], inStage = el - idx * HOLD;
    ctx.drawImage(base, 0, 0);
    seeds.forEach(sd => {
      if (sd.year > to) return;
      const age = Math.min(1, (to - sd.year) / 14), [x, y] = pos(...sd.hex), col = CIVS[sd.civ] ? CIVS[sd.civ].color : '#444';
      const rad = hw * (1.1 + Math.max(0.3, age) * Math.min(2.4, sd.size * 0.8));
      ctx.globalAlpha = 0.35; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1; ctx.fillStyle = col; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1;
      if (sd.star) { ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? hw * 0.7 : hw * 1.6; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); ctx.stroke(); }
      else { ctx.fillRect(x - hw * 0.9, y - hw * 0.9, hw * 1.8, hw * 1.8); ctx.strokeRect(x - hw * 0.9, y - hw * 0.9, hw * 1.8, hw * 1.8); }
      // campuses that opened during this era get a ring while the era is fresh
      if (sd.year >= from && inStage < 1600) { ctx.globalAlpha = 1 - inStage / 1600; ctx.strokeStyle = '#fff6b0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, hw * (2.5 + inStage / 400), 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1; }
    });
    if (inStage < FLASH) { ctx.globalAlpha = 0.85 * (1 - inStage / FLASH); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; } // the flash between eras
    yearEl.textContent = `${ename} · ${from}–${to}`;
    if (idx === ERAS_SHOWN.length - 1 && inStage > 1700) return; // done: rest on The Cliff
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
}

// ---------------- the diploma (victory / end of game) and the Teach-Out notice ----------------
const VNAME = { conquest: 'the Conquest Victory', enrollment: 'the Enrollment Victory', endowment: 'the Endowment Victory', rankings: 'the Rankings Victory', survived: 'Full Accreditation' };
export function diplomaHTML({ state, report, kind, victory }) {
  const P = state.player, me = report.find(r => r.id === P) || {}, rank = report.findIndex(r => r.id === P) + 1;
  const home = state.campuses.find(c => c.civ === P);
  const level = (LEVELS[state.level] || {}).name || '';
  const wins = (state.won || []).map(w => VNAME[w]).filter(Boolean);
  const stats = `<div class="dip-stats">
      <div><b>#${rank}</b><span>of ${report.length} systems</span></div>
      <div><b>${(me.enrollment || 0).toLocaleString()}</b><span>students</span></div>
      <div><b>${me.campuses || 0}</b><span>campus${me.campuses === 1 ? '' : 'es'}</span></div>
      <div><b>${money(me.treasury || 0)}</b><span>endowment</span></div>
      <div><b>${me.score || 0}</b><span>score</span></div></div>`;
  if (kind === 'resigned') {
    return `<div class="diploma notice">
      <div class="dip-head">Resignation Accepted</div>
      <p class="dip-small">Office of the Board of Trustees · ${state.year}</p>
      <p class="dip-body">The Board of Trustees of the <b>${esc(sysName(P))}</b> accepts, with thanks, the resignation of its President, effective immediately. The President leaves to "spend more time with family" and will join the faculty after one year of paid leave.</p>
      <p class="dip-small">Where the system stood on the way out</p>
      ${stats}
      <p class="dip-body small">Played at the <b>${esc(level)}</b> level, ${state.startYear || 1946}–${state.year}. A search committee has been formed.</p>
      <div class="dip-sign"><div><span class="sig">Chair, Board of Trustees</span><i>Office of the Board</i></div><canvas class="dip-seal" data-civ="${P}"></canvas></div>
    </div>`;
  }
  if (kind === 'closed') {
    return `<div class="diploma notice">
      <div class="dip-head">Notice of Teach-Out Agreement</div>
      <p class="dip-small">Office of the Accreditor · ${state.year}</p>
      <p class="dip-body">Be it known that the <b>${esc(sysName(P))}</b> has closed its last campus. Its students have been transferred to institutions in good standing, its records sent to the state archive, and its mascot retired.</p>
      <p class="dip-body small">Played at the <b>${esc(level)}</b> level, from ${state.startYear || 1946}. Better luck in the next enrollment cycle.</p>
      <div class="dip-sign"><div><span class="sig">The Accreditor</span><i>Regional Accrediting Commission</i></div></div>
    </div>`;
  }
  const title = kind === 'victory' ? 'Certificate of Victory' : wins.length ? 'Commencement' : 'Certificate of Accreditation';
  const line = kind === 'victory'
    ? `has achieved <b>${esc(VNAME[victory] || 'a Victory')}</b> in the year <b>${state.year}</b>`
    : wins.length ? `has completed the years ${state.startYear || 1946}–${state.year} with ${wins.map(w => `<b>${esc(w)}</b>`).join(' and ')}` : `has remained open and accredited through <b>${state.year}</b>`;
  return `<div class="diploma">
    <div class="dip-head">${esc(title)}</div>
    <p class="dip-small">By authority of the American Bulletin &amp; National Report and the Board of Trustees</p>
    <p class="dip-small">it is hereby certified that</p>
    <div class="dip-name">${esc(sysName(P))}</div>
    ${home ? `<p class="dip-small">led from ${esc(home.name)}</p>` : ''}
    <p class="dip-body">${line}, and is entitled to all the rights, privileges and parking permits pertaining thereto.</p>
    ${stats}
    <div class="dip-sign">
      <div><span class="sig">Interim President</span><i>Office of the President</i></div>
      <canvas class="dip-seal" data-civ="${P}"></canvas>
      <div><span class="sig">Chair, Board of Trustees</span><i>${esc(level)} level · from ${state.startYear || 1946}</i></div>
    </div>
  </div>`;
}
export function paintDiplomaSeals(root) { root.querySelectorAll('canvas.dip-seal').forEach(c => drawSeal(c, c.dataset.civ, { size: 110, dpr: 2 })); }

// ---------------- Hall of Fame ----------------
export function hallHTML() {
  const h = loadHall();
  const fav = Object.entries(h.trained).sort((a, b) => b[1] - a[1])[0];
  const medal = v => `<div class="hof-medal ${h.wins[v.id] ? 'won' : ''}" title="${esc(v.about)}"><div class="hof-disc">${{ conquest: '⚔', enrollment: '🎓', endowment: '$', rankings: '#1', survived: '✓' }[v.id]}</div><div class="hof-ribbon"></div><b>${esc(v.name)}</b><span>${h.wins[v.id] ? `won ${h.wins[v.id]}×` : 'not yet'}</span></div>`;
  const seal = id => `<div class="hof-sys" title="${esc(sysName(id))}${h.systems[id] ? ': ' + h.systems[id].join(', ') : ': no victory yet'}"><canvas class="hof-seal" data-civ="${id}" data-dim="${h.systems[id] ? 0 : 1}"></canvas><span>${esc(sysName(id))}</span></div>`;
  const hist = h.history.length ? `<table class="hof-hist"><tr><th>Date</th><th>System</th><th>Level</th><th>Years</th><th>Result</th><th>Score</th></tr>${h.history.map(g => `<tr><td>${g.when}</td><td>${esc(sysName(g.civ))}</td><td>${esc((LEVELS[g.level] || {}).name || '')}</td><td>${g.start}–${g.end}</td><td>${g.won.length ? g.won.map(w => (VICTORIES.find(v => v.id === w) || {}).name).join(', ') : g.alive ? 'Accredited' : 'Closed'} · #${g.rank}</td><td>${g.score}</td></tr>`).join('')}</table>` : '<p class="muted">No finished games yet. Games count here when they reach 2040 or your last campus closes.</p>';
  return `<div class="hof">
    <h3>Victory progress</h3><div class="hof-medals">${VICTORIES.map(medal).join('')}</div>
    <h3>University systems</h3><p class="small muted">A seal fills in once you win with that system.</p><div class="hof-systems">${PLAYABLE.map(seal).join('')}</div>
    <h3>Record</h3>
    <div class="hof-stats">
      <div><span>Games finished</span><b>${h.games}</b></div>
      <div><span>Battles fought</span><b>${h.battles}</b> <i>(${h.battlesWon} won)</i></div>
      <div><span>Campuses taken over</span><b>${h.takeovers}</b></div>
      <div><span>Favorite staffer</span><b>${fav ? esc(UNITS[fav[0]] ? UNITS[fav[0]].name : fav[0]) : '—'}</b> ${fav ? `<i>${fav[1]} trained</i>` : ''}</div>
      <div><span>Best national ranking</span><b>${h.bestRank ? '#' + h.bestRank : '—'}</b></div>
      <div><span>Biggest endowment</span><b>${h.bestEndowment ? money(h.bestEndowment) : '—'}</b></div>
    </div>
    <h3>Recent games</h3>${hist}
    <p class="small muted">The Hall of Fame is saved in this browser only.</p>
  </div>`;
}
export function paintHallSeals(root) { root.querySelectorAll('canvas.hof-seal').forEach(c => drawSeal(c, c.dataset.civ, { size: 84, dpr: 2, dim: c.dataset.dim === '1' })); }
