// Higher Ed: Age of Conquest II — game shell: input, panels, dialogs, turn flow and saving.
import { createWorld, TILE_INFO, PHYS_NAMES } from './world.js';
import { loadSprites } from './sprites.js';
import { createRenderer } from './render.js';
import { createGame, CIVS, UNITS, eraOf, growthNeed, SIZE_CAP } from './game.js';

const SAVE_KEY = 'aoc2-save-v1';
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const money = v => (v < 0 ? '−' : '') + '$' + Math.abs(v).toFixed(1) + 'M';

async function start() {
  const [map, sprites] = await Promise.all([
    fetch('data/map.json').then(r => r.json()),
    loadSprites('data/sprites.json'),
    document.fonts.load('16px Versa').catch(() => {})
  ]);
  const world = createWorld(map);

  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); } catch (e) { saved = null; }
  if (saved && saved.v !== 1) saved = null;

  let game, R;
  const ui = { active: null, campus: null, tile: null, blink: false, queue: [], revealAll: false };

  function boot(savedState) {
    world.computeDevelopment(savedState ? savedState.year : 1946);
    game = createGame(world, { saved: savedState });
    if (R) { R = null; }
    R = createRenderer({ canvas: $('map'), minimap: $('minimap'), world, sprites, game, ui });
    R.resize();
    ui.active = null; ui.campus = null; ui.tile = null;
    const home = myCampuses()[0];
    R.centerOn(...home.hex);
    refreshStatus();
    if (!savedState) {
      showEvents([{ title: '1946: The Postwar Boom', text: `<p>The GI Bill is sending millions of veterans to college. You run <b>${esc(home.name)}</b>, a small teachers college in Michigan, for the <b>Directional Us</b>.</p><p>Start by moving your <b>Admissions Recruiter</b> out to explore, and use your <b>Founding Committee</b> to found a second campus a few hexes away. Press <b>Enter</b> or <b>End turn</b> when you're done.</p>` }], () => nextUnit());
    } else nextUnit();
  }

  const myCampuses = () => game.state.campuses.filter(c => c.civ === game.state.player);
  const myUnits = () => game.state.units.filter(u => u.civ === game.state.player);

  // ----- status panel -----
  function refreshStatus() {
    const st = game.state, s = game.civSummary(st.player), home = myCampuses()[0];
    $('status-title').textContent = `${st.year} · Turn ${st.turn} · ${eraOf(st.year).name}`;
    $('title-info').textContent = `${home ? home.name : ''} · ${CIVS[st.player].name}`;
    $('st-students').textContent = s.enrollment.toLocaleString();
    $('st-grants').textContent = `${s.grants} / turn`;
    $('st-donations').innerHTML = `${money(s.treasury)} <small style="color:${s.income >= 0 ? '#1d6b2a' : '#9b1c1c'}">${s.income >= 0 ? '+' : ''}${s.income.toFixed(2)}</small>`;
    $('st-prestige').textContent = s.prestige;
  }

  // ----- selection panel -----
  function renderSelection() {
    const box = $('sel-body'), title = $('sel-title');
    if (ui.active) {
      const u = ui.active, t = UNITS[u.type];
      title.textContent = t.name;
      const mv = u.moves / 3;
      const moves = Number.isInteger(mv) ? mv : mv.toFixed(1);
      const found = u.type === 'committee' ? game.canFound(u) : null;
      box.innerHTML = `
        <div class="unit-row"><canvas id="sel-sprite" width="32" height="32"></canvas><div>
          <div><b>Moves left:</b> ${moves} of ${t.moves}</div>
          <div class="muted">${u.task === 'road' ? `Building a Feeder Road (${u.taskLeft} turns left)` : u.path ? 'Moving to a destination' : u.sentry ? 'On sentry' : esc(t.about)}</div>
        </div></div>
        <div class="orders">
          ${u.type === 'committee' ? `<button class="btn" data-ord="found" ${found.ok ? '' : `title="${esc(found.why)}"`}>Found campus <kbd>B</kbd></button>` : ''}
          ${u.type === 'groundskeepers' ? '<button class="btn" data-ord="road">Build road <kbd>R</kbd></button>' : ''}
          <button class="btn" data-ord="skip">Skip <kbd>Space</kbd></button>
          <button class="btn" data-ord="sentry">Sentry <kbd>S</kbd></button>
          <button class="btn" data-ord="next">Next unit <kbd>N</kbd></button>
        </div>
        ${found && !found.ok ? `<div class="muted small">${esc(found.why)}</div>` : ''}
        <div class="muted small">Click a hex to move there, or use Q W E A D Z X C… see Help.</div>`;
      const sc = $('sel-sprite').getContext('2d'); sc.imageSmoothingEnabled = false;
      sc.fillStyle = '#ece7d6'; sc.fillRect(0, 0, 32, 32); sc.drawImage(sprites.get(t.sprite, CIVS[u.civ].color), 0, 0, 32, 32);
      box.querySelectorAll('[data-ord]').forEach(b => b.addEventListener('click', () => order(b.dataset.ord)));
      return;
    }
    if (ui.campus) {
      const cp = ui.campus, y = game.campusYield(cp), need = growthNeed(cp.size);
      const mine = cp.civ === game.state.player;
      title.textContent = cp.name;
      if (!mine) { box.innerHTML = `<div>${esc(CIVS[cp.civ].name)} · size ${cp.size}</div><div class="muted">${game.campusType(cp)}</div>`; return; }
      const ut = UNITS[cp.build], left = Math.max(0, ut.cost - cp.store);
      const turns = y.g > 0 ? Math.ceil(left / y.g) : '—';
      const buyCost = +(left * 0.02).toFixed(2);
      const surplus = y.s - cp.size * 2;
      box.innerHTML = `
        <div><b>${game.campusType(cp)}</b> · size ${cp.size} · ${(cp.size * 250).toLocaleString()} students</div>
        <div class="bar-label"><span>Growth</span><span>${surplus >= 0 ? '+' : ''}${surplus} / turn · ${Math.max(0, cp.growth)} of ${need}</span></div>
        <div class="bar"><i style="width:${Math.min(100, Math.max(0, cp.growth) / need * 100)}%;background:#4f8a3c"></i></div>
        ${cp.size >= SIZE_CAP ? '<div class="muted small">Full. Needs a Recruitment Office (Part 3).</div>' : ''}
        <div class="yields"><span>Students <b>${y.s}</b></span><span>Grants <b>${y.g}</b></span><span>Donations <b>${y.d}</b></span></div>
        <label class="bar-label" for="build-sel"><span>Training</span><span>${turns === 1 ? '1 turn' : turns + ' turns'}</span></label>
        <select id="build-sel">${Object.entries(UNITS).map(([k, v]) => `<option value="${k}" ${k === cp.build ? 'selected' : ''}>${v.name} (${v.cost} Grants)</option>`).join('')}</select>
        <div class="bar"><i style="width:${Math.min(100, cp.store / ut.cost * 100)}%;background:#14286e"></i></div>
        <div class="orders"><button class="btn" id="buy-btn" ${game.state.civs[cp.civ].treasury >= buyCost && left > 0 ? '' : 'disabled'}>Buy now for ${money(buyCost)}</button></div>
        <div class="muted small">Dotted hexes are its Recruitment Area; bright ones are being worked (Students·Grants·Donations). The full campus screen arrives in Part 3.</div>`;
      $('build-sel').addEventListener('change', e => { cp.build = e.target.value; renderSelection(); });
      $('buy-btn').addEventListener('click', () => { game.state.civs[cp.civ].treasury -= buyCost; cp.store = ut.cost; refreshStatus(); renderSelection(); setStatus(`Bought: ${ut.name} arrives next turn.`); save(); });
      return;
    }
    title.textContent = 'Selection';
    box.innerHTML = '<div class="muted">Click one of your units or campuses.</div>';
  }

  // ----- tile inspector (hover) -----
  function describe(hex) {
    const box = $('tile-info');
    if (!hex) return;
    const [c, r] = hex, fog = game.state.fog;
    if (fog[r][c] === 0) { box.innerHTML = '<b>Uncharted Market</b><div class="muted">Never seen. Send an Admissions Recruiter.</div>'; return; }
    const d = world.devAt(c, r), p = world.phys(c, r);
    const info = d === 'W' ? TILE_INFO.water : TILE_INFO[d];
    const feature = d === 'W' ? (p === '~' ? 'Lake' : 'Ocean') : PHYS_NAMES[p];
    const y = game.tileYield(c, r), sp = game.specialAt(c, r);
    const cp = game.campusAt(c, r);
    const ivy = map.ivyPlus.find(([, u, v]) => { const h = world.hexOf(u, v); return h && h[0] === c && h[1] === r; });
    const roadTxt = game.hasRoad(c, r) && !cp ? (game.interstateSet.has(c + ',' + r) && game.state.year >= 1956 ? ' · Interstate' : ' · Feeder Road') : '';
    box.innerHTML = `
      ${cp ? `<b>${esc(cp.name)}</b> <span class="muted">(${esc(CIVS[cp.civ].name)}, size ${cp.size})</span><br>` : ''}
      ${ivy ? `<b>${esc(ivy[0])}</b> <span class="muted">(Ivy Plus)</span><br>` : ''}
      ${game.hutAt(c, r) >= 0 ? '<b>Independent College</b> <span class="muted">(move a unit here)</span><br>' : ''}
      <b>${info.name}</b>${feature && d !== 'W' ? ` · ${feature}` : ''}${roadTxt}
      <div class="yields"><span>Students <b>${y.s}</b></span><span>Grants <b>${y.g}</b></span><span>Donations <b>${y.d}</b></span></div>
      ${sp ? `<div>${sp.t === 'G' ? 'Grants' : 'Donations'}: ${esc(sp.n)}</div>` : ''}
      <div class="muted small">${info.text}</div>`;
  }

  // ----- orders -----
  function order(kind) {
    const u = ui.active; if (!u) return;
    if (kind === 'found') {
      const res = game.found(u);
      if (!res.ok) { setStatus(res.why); return; }
      showEvents([{ title: 'A new campus', text: `<p><b>${esc(res.campus.name)}</b> opens its doors (${game.campusType(res.campus)}).</p>` }]);
      ui.active = null; afterAction();
    } else if (kind === 'road') {
      const res = game.startRoad(u); if (!res.ok) { setStatus(res.why); return; }
      ui.active = null; afterAction();
    } else if (kind === 'skip') { u.moves = 0; ui.active = null; afterAction(); }
    else if (kind === 'sentry') { u.sentry = true; ui.active = null; afterAction(); }
    else if (kind === 'next') { u._skipOnce = true; nextUnit(u); }
  }

  function moveActive(target) {
    const u = ui.active; if (!u) return;
    if (u.task) { setStatus('These Groundskeepers are busy building a road.'); return; }
    const path = game.findPath(u, target);
    if (!path) { setStatus("Can't get there. Units can't cross water or enter rival campuses."); return; }
    u.path = path; u.sentry = false;
    const evs = game.advance(u);
    refreshStatus(); R.draw();
    if (evs.length) showEvents(evs);
    if (u.moves <= 0 || !u.path) { if (u.moves <= 0) ui.active = null; }
    afterAction();
  }
  function moveDir(dir) {
    const u = ui.active; if (!u) return;
    const ns = world.neighbors(...u.hex);
    const [c, r] = u.hex, odd = r % 2;
    const target = { d: [c + 1, r], e: odd ? [c + 1, r - 1] : [c, r - 1], w: odd ? [c, r - 1] : [c - 1, r - 1], a: [c - 1, r], z: odd ? [c, r + 1] : [c - 1, r + 1], x: odd ? [c + 1, r + 1] : [c, r + 1] }[dir];
    if (target && ns.some(n => n[0] === target[0] && n[1] === target[1])) moveActive(target);
  }

  function afterAction() {
    save(); refreshStatus();
    if (!ui.active || ui.active.moves <= 0 || ui.active.task) nextUnit();
    else { renderSelection(); R.draw(); }
  }

  function nextUnit(skip) {
    const list = game.startTurnUnits().filter(u => u !== skip && !u._skipOnce);
    if (!list.length) game.state.units.forEach(u => { u._skipOnce = false; });
    ui.active = list[0] || null;
    if (ui.active) { ui.campus = null; if (!R.isOnScreen(...ui.active.hex)) R.centerOn(...ui.active.hex); setStatus(`${UNITS[ui.active.type].name} awaiting orders.`); }
    else setStatus('All units have orders. Press Enter or End turn.');
    renderSelection(); R.draw();
  }

  // ----- end turn -----
  function endTurn() {
    if (ui.queue.length) return;
    const { notes, events } = game.endTurn();
    ui.campus = null;
    refreshStatus(); save();
    if (notes.length) setStatus(notes.join(' '));
    const report = notes.length ? [{ title: `${game.state.year}: campus report`, text: '<ul>' + notes.map(n => `<li>${esc(n)}</li>`).join('') + '</ul>' }] : [];
    showEvents([...events, ...report], () => nextUnit());
    if (!events.length && !report.length) nextUnit();
  }

  // ----- dialogs -----
  const layer = $('dialog-layer');
  function showEvents(list, done) {
    ui.queue.push(...list.map(e => ({ ...e, done: null })));
    if (done && ui.queue.length) ui.queue[ui.queue.length - 1].done = done;
    if (!layer.innerHTML) popNext();
  }
  function popNext() {
    const e = ui.queue[0];
    if (!e) { layer.innerHTML = ''; return; }
    layer.innerHTML = `<div class="dialog" role="dialog" aria-label="${esc(e.title)}"><div class="wtitle">${esc(e.title)}</div><div class="dbody">${e.text}</div><div class="dbtns">${(e.buttons || [{ label: 'OK' }]).map((b, i) => `<button class="btn" data-i="${i}">${esc(b.label)}</button>`).join('')}</div></div>`;
    layer.querySelectorAll('[data-i]').forEach(btn => btn.addEventListener('click', () => {
      const b = (e.buttons || [{}])[+btn.dataset.i];
      ui.queue.shift(); layer.innerHTML = '';
      if (b && b.act) b.act();
      if (e.done) e.done();
      popNext();
    }));
    layer.querySelector('[data-i]').focus();
  }
  const dialog = (title, text, buttons) => showEvents([{ title, text, buttons }]);

  // ----- saving -----
  function save() {
    try { const s = { ...game.state }; s.campuses = s.campuses.map(({ _worked, _capNote, _sizeNote, color, ...rest }) => rest); s.units = s.units.map(({ _skipOnce, ...rest }) => rest); localStorage.setItem(SAVE_KEY, JSON.stringify(s)); } catch (e) { /* storage unavailable */ }
  }

  // ----- input -----
  const canvas = $('map'), minimap = $('minimap');
  let drag = null;
  canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, moved: false }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => {
    const rect = canvas.getBoundingClientRect();
    if (drag) {
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.moved && Math.abs(dx) + Math.abs(dy) > 4) { drag.moved = true; canvas.classList.add('dragging'); }
      if (drag.moved) { R.pan(-dx, -dy); drag.x = e.clientX; drag.y = e.clientY; }
    } else describe(R.screenToHex(e.clientX - rect.left, e.clientY - rect.top));
  });
  canvas.addEventListener('pointerup', e => {
    const rect = canvas.getBoundingClientRect();
    if (drag && !drag.moved && !ui.queue.length && e.button === 0) clickHex(R.screenToHex(e.clientX - rect.left, e.clientY - rect.top));
    drag = null; canvas.classList.remove('dragging');
  });
  function clickHex(hex, forceMove) {
    if (!hex) return;
    const [c, r] = hex;
    const mine = game.unitsAt(c, r).filter(u => u.civ === game.state.player);
    const cp = game.campusAt(c, r);
    if (ui.active && forceMove) { moveActive(hex); return; }
    if (cp && cp.civ === game.state.player) { if (ui.campus === cp && mine.length) selectUnit(mine); else selectCampus(cp); return; }
    if (mine.length) { selectUnit(mine); return; }
    if (ui.active) { moveActive(hex); return; }
    if (cp) { selectCampus(cp); return; }
    ui.tile = hex; ui.campus = null; describe(hex); renderSelection(); R.draw();
  }
  canvas.addEventListener('contextmenu', e => { e.preventDefault(); const rect = canvas.getBoundingClientRect(); if (!ui.queue.length) clickHex(R.screenToHex(e.clientX - rect.left, e.clientY - rect.top), true); });
  function selectUnit(list) {
    const i = ui.active ? list.indexOf(ui.active) : -1;
    const u = list[(i + 1) % list.length];
    u.sentry = false; ui.active = u; ui.campus = null; ui.tile = null;
    renderSelection(); R.draw();
  }
  function selectCampus(cp) { ui.campus = cp; ui.active = null; ui.tile = null; game.campusYield(cp); renderSelection(); R.draw(); }

  canvas.addEventListener('wheel', e => { e.preventDefault(); const rect = canvas.getBoundingClientRect(); R.zoom(e.deltaY < 0 ? 1 : -1, [e.clientX - rect.left, e.clientY - rect.top]); }, { passive: false });
  minimap.addEventListener('click', e => { const rect = minimap.getBoundingClientRect(); R.minimapJump((e.clientX - rect.left) * minimap.width / rect.width, (e.clientY - rect.top) * minimap.height / rect.height); });
  window.addEventListener('keydown', e => {
    if (e.target.closest('input, textarea, select')) return;
    if (ui.queue.length) { if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); layer.querySelector('[data-i]')?.click(); } return; }
    const k = e.key.toLowerCase();
    if (e.key === 'ArrowLeft') R.pan(-80, 0);
    else if (e.key === 'ArrowRight') R.pan(80, 0);
    else if (e.key === 'ArrowUp') R.pan(0, -80);
    else if (e.key === 'ArrowDown') R.pan(0, 80);
    else if (e.key === 'Enter') { e.preventDefault(); endTurn(); }
    else if (e.key === ' ') { e.preventDefault(); order('skip'); }
    else if (['q', 'w', 'e', 'a', 'd', 'z', 'x'].includes(k)) moveDir(k === 'q' ? 'a' : k);
    else if (k === 'b') order('found');
    else if (k === 'r') order('road');
    else if (k === 's') order('sentry');
    else if (k === 'n') nextUnit(ui.active);
    else if (k === 'c') { const h = ui.active ? ui.active.hex : myCampuses()[0].hex; R.centerOn(...h); }
    else if (k === 'g') { R.view.grid = !R.view.grid; R.draw(); }
    else if (e.key === '+' || e.key === '=') R.zoom(1);
    else if (e.key === '-' || e.key === '_') R.zoom(-1);
    else if (e.key === 'Escape') { closeMenus(); ui.campus = null; renderSelection(); R.draw(); }
  });

  // ----- menus -----
  const menubar = $('menubar');
  const closeMenus = () => menubar.querySelectorAll('.menu.open').forEach(m => m.classList.remove('open'));
  menubar.querySelectorAll('.menu > button').forEach(b => b.addEventListener('click', e => {
    const m = b.parentElement, was = m.classList.contains('open'); closeMenus(); if (!was) m.classList.add('open'); e.stopPropagation();
  }));
  document.addEventListener('click', () => closeMenus());

  const actions = {
    'zoom-in': () => R.zoom(1), 'zoom-out': () => R.zoom(-1),
    center: () => R.centerOn(...(ui.active ? ui.active.hex : myCampuses()[0].hex)),
    grid: () => { R.view.grid = !R.view.grid; R.draw(); },
    reveal: () => {
      ui.revealAll = !ui.revealAll;
      if (ui.revealAll) { ui.fogBackup = game.state.fog.map(r => r.slice()); game.state.fog.forEach(r => r.forEach((v, i) => { if (!v) r[i] = 1; })); game.updateFog(); }
      else if (ui.fogBackup) { game.state.fog = ui.fogBackup; game.updateFog(); }
      R.draw(); setStatus(ui.revealAll ? 'Preview: whole map revealed (dimmed). Choose it again to restore fog of war.' : 'Fog of war restored.');
    },
    new: () => dialog('New game', '<p>Start over in 1946? Your current game will be lost.</p>', [{ label: 'Start over', act: () => { try { localStorage.removeItem(SAVE_KEY); } catch (e) {} boot(null); } }, { label: 'Cancel' }]),
    endturn: () => endTurn(),
    found: () => order('found'), road: () => order('road'),
    help: () => dialog('How to play', `<table>
      <tr><th>Select</th><td>Click a unit or campus. Click a campus again to pick a unit standing in it. Units waiting for orders blink.</td></tr>
      <tr><th>Move</th><td>Click any hex to send the active unit there (right-click to move onto your own campus), or use the keys: <kbd>W</kbd>/<kbd>E</kbd> up-left/up-right, <kbd>A</kbd>/<kbd>D</kbd> left/right, <kbd>Z</kbd>/<kbd>X</kbd> down-left/down-right.</td></tr>
      <tr><th>Orders</th><td><kbd>B</kbd> found campus, <kbd>R</kbd> build road, <kbd>Space</kbd> skip, <kbd>S</kbd> sentry, <kbd>N</kbd> next unit.</td></tr>
      <tr><th>Turn</th><td><kbd>Enter</kbd> ends the turn (two years pass).</td></tr>
      <tr><th>Map</th><td>Drag or arrow keys to scroll, wheel or <kbd>+</kbd>/<kbd>−</kbd> to zoom, <kbd>C</kbd> to center.</td></tr>
      <tr><th>Campuses</th><td>Each works its center plus one Recruitment Area tile per size. Every size uses 2 Students a turn; the rest grows it, Grants train units, Donations fill the treasury.</td></tr></table>`),
    credits: () => dialog('About and credits', `
      <p><b>Higher Ed: Age of Conquest II</b>, a Civ II–inspired strategy game about American higher education, from <a href="https://www.collegetowns.org" target="_blank" rel="noopener">College Towns</a>.</p>
      <p>Title type: <b>Versa</b> by James Lewis, used under its license.</p>
      <p>Map built from US Census boundaries (us-atlas) and Natural Earth (world-atlas). All pixel art and names are original parody.</p>`),
    'pedia-tiles': () => dialog('Collegiopedia: tile types', `<table>${['C', 'S', 'R', 'N'].map(k => `<tr><th>${TILE_INFO[k].name}</th><td>${TILE_INFO[k].text}</td></tr>`).join('')}</table>`),
    'pedia-units': () => dialog('Collegiopedia: units', `<table>${Object.values(UNITS).map(u => `<tr><th>${u.name}</th><td>${u.cost} Grants · ${u.moves} move${u.moves > 1 ? 's' : ''}. ${u.about}</td></tr>`).join('')}</table>`),
    soon: btn => dialog('Coming soon', `<p>This arrives in Part ${btn.dataset.part} of the build.</p>`)
  };
  document.querySelectorAll('[data-act]').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); closeMenus(); actions[b.dataset.act]?.(b); }));

  function setStatus(t) { $('statusbar').textContent = t; }

  setInterval(() => { if (ui.active && !ui.queue.length) { ui.blink = !ui.blink; R.draw(); } else if (ui.blink) { ui.blink = false; R.draw(); } }, 450);
  window.addEventListener('resize', () => R.resize());

  window.AOC2 = { get game() { return game; }, get ui() { return ui; }, order, moveActive, endTurn };
  boot(saved);
}

start().catch(err => {
  document.getElementById('statusbar').textContent = 'Could not start the game: ' + err.message;
  console.error(err);
});
