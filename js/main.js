// Higher Ed: Age of Conquest II — Part 1: map, fog of war, minimap and window frame.
import { createWorld, TILE_INFO, PHYS_NAMES } from './world.js';
import { loadSprites } from './sprites.js';
import { createRenderer } from './render.js';

const ERAS = [
  { name: 'Postwar Boom', from: 1946 }, { name: 'Access Era', from: 1966 }, { name: 'Loan Era', from: 1982 },
  { name: 'Maturity Era', from: 2000 }, { name: 'COVID Era', from: 2020 }, { name: 'The Cliff', from: 2026 }
];
const eraOf = y => [...ERAS].reverse().find(e => y >= e.from);

const CIVS = {
  directional: { name: 'Directional Us', stage: 'Normal College', color: '#8b1e3f' },
  ivy: { name: 'Ivy League', stage: 'Ivy League', color: '#1f5130' },
  cc: { name: 'Community Colleges', stage: 'Junior College', color: '#0f766e' },
  ff: { name: 'Football Factory', stage: 'State College', color: '#c2410c' }
};

async function start() {
  const [map, sprites] = await Promise.all([
    fetch('data/map.json').then(r => r.json()),
    loadSprites('data/sprites.json'),
    document.fonts.load('16px Versa').catch(() => {})
  ]);
  const world = createWorld(map);
  const state = { year: 1946, turn: 1, campuses: [], huts: [], fog: [], selected: null, revealAll: false };
  world.computeDevelopment(state.year);

  const H = key => world.hexOf(...map.places[key]);
  state.campuses = [
    { civ: 'directional', name: 'Central Normal College', size: 2, hex: H('playerStart'), mine: true },
    { civ: 'ivy', name: 'Old Pemberton University', size: 4, hex: H('ivyStart') },
    { civ: 'cc', name: 'Tri-County Junior College', size: 1, hex: H('ccStart1') },
    { civ: 'cc', name: 'Gateway Junior College', size: 1, hex: H('ccStart2') },
    { civ: 'cc', name: 'Lakeland Junior College', size: 1, hex: H('ccStart3') },
    { civ: 'ff', name: 'The Fighting Tide', size: 2, hex: H('ffStart') }
  ].map(c => ({ ...c, color: CIVS[c.civ].color }));
  state.huts = map.huts.map(p => world.hexOf(...p)).filter(Boolean);

  // Fog of war: 0 = Uncharted Market, 1 = Last Year's Data, 2 = Recruitment Area (seen now)
  state.fog = Array.from({ length: world.rows }, () => new Array(world.cols).fill(0));
  const reveal = (hex, radius) => {
    for (let r = 0; r < world.rows; r++) for (let c = 0; c < world.cols; c++)
      if (world.distHex(hex, [c, r]) <= radius + 0.01) state.fog[r][c] = 2;
  };
  const home = state.campuses.find(c => c.mine);
  reveal(home.hex, 2.2);
  for (let r = 0; r < world.rows; r++) for (let c = 0; c < world.cols; c++)
    if (state.fog[r][c] === 0 && world.distHex(home.hex, [c, r]) <= 5.5) state.fog[r][c] = 1;

  const canvas = document.getElementById('map');
  const minimap = document.getElementById('minimap');
  const R = createRenderer({ canvas, minimap, world, sprites, state });

  // ----- status panel -----
  const civ = CIVS[home.civ];
  document.getElementById('title-info').textContent = `${home.name} · ${civ.name} · ${civ.stage}`;
  document.getElementById('status-title').textContent = `${state.year} · Turn ${state.turn} · ${eraOf(state.year).name}`;
  document.getElementById('st-students').textContent = '200';
  document.getElementById('st-grants').textContent = '2 / turn';
  document.getElementById('st-donations').textContent = '$0.1M';
  document.getElementById('st-prestige').textContent = '1';

  // ----- tile inspector -----
  const tileInfo = document.getElementById('tile-info');
  function describe(hex) {
    if (!hex) return;
    const [c, r] = hex;
    if (state.fog[r][c] === 0) { tileInfo.innerHTML = '<h3>Uncharted Market</h3><div class="muted">Never seen. Send an Admissions Recruiter to reveal it.</div>'; return; }
    const d = world.devAt(c, r), p = world.phys(c, r);
    const info = d === 'W' ? TILE_INFO.water : TILE_INFO[d];
    const feature = d === 'W' ? (p === '~' ? 'Lake' : 'Ocean') : PHYS_NAMES[p];
    const extras = [];
    map.specials.forEach(([t, n, u, v]) => { const h = world.hexOf(u, v); if (h && h[0] === c && h[1] === r) extras.push(t === 'G' ? `Grants: ${n}` : `Donations: ${n}`); });
    const camp = state.campuses.find(cp => cp.hex[0] === c && cp.hex[1] === r);
    const ivy = map.ivyPlus.find(([, u, v]) => { const h = world.hexOf(u, v); return h && h[0] === c && h[1] === r; });
    const hut = state.huts.some(h => h[0] === c && h[1] === r);
    const country = { U: 'United States', C: 'Canada (barbarian lands)', M: 'Mexico' }[world.country(c, r)] || '';
    tileInfo.innerHTML = `
      ${camp ? `<h3>${camp.name}</h3><div>${CIVS[camp.civ].name} · size ${camp.size}${camp.mine ? ' · yours' : ''}</div><hr>` : ''}
      ${ivy ? `<h3>${ivy[0]}</h3><div class="muted">Ivy Plus. Can't be drained or merged; court it with Donations and Prestige.</div><hr>` : ''}
      ${hut ? `<h3>Independent College</h3><div class="muted">A struggling little college. The first unit to arrive gets a surprise.</div><hr>` : ''}
      <h3>${info.name}${feature && d !== 'W' ? ` · ${feature}` : ''}</h3>
      <div>${info.text}</div>
      ${extras.map(e => `<div><b>${e}</b></div>`).join('')}
      <div class="muted" style="margin-top:6px">${country}${state.fog[r][c] === 1 ? " · Last Year's Data" : ''}</div>`;
  }

  // ----- input: drag to pan, wheel to zoom, keys -----
  let drag = null;
  canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, moved: false }; canvas.setPointerCapture(e.pointerId); canvas.classList.add('dragging'); });
  canvas.addEventListener('pointermove', e => {
    const rect = canvas.getBoundingClientRect();
    if (drag) {
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 3) drag.moved = true;
      if (drag.moved) { R.pan(-dx, -dy); drag.x = e.clientX; drag.y = e.clientY; }
    } else describe(R.screenToHex(e.clientX - rect.left, e.clientY - rect.top));
  });
  canvas.addEventListener('pointerup', e => {
    const rect = canvas.getBoundingClientRect();
    if (drag && !drag.moved) { state.selected = R.screenToHex(e.clientX - rect.left, e.clientY - rect.top); describe(state.selected); R.draw(); }
    drag = null; canvas.classList.remove('dragging');
  });
  canvas.addEventListener('wheel', e => { e.preventDefault(); const rect = canvas.getBoundingClientRect(); R.zoom(e.deltaY < 0 ? 1 : -1, [e.clientX - rect.left, e.clientY - rect.top]); }, { passive: false });
  minimap.addEventListener('click', e => { const rect = minimap.getBoundingClientRect(); R.minimapJump((e.clientX - rect.left) * minimap.width / rect.width, (e.clientY - rect.top) * minimap.height / rect.height); });
  window.addEventListener('keydown', e => {
    if (e.target.closest('input, textarea')) return;
    const step = 80, k = e.key;
    if (k === 'ArrowLeft' || k === 'a') R.pan(-step, 0);
    else if (k === 'ArrowRight' || k === 'd') R.pan(step, 0);
    else if (k === 'ArrowUp' || k === 'w') R.pan(0, -step);
    else if (k === 'ArrowDown' || k === 's') R.pan(0, step);
    else if (k === '+' || k === '=') R.zoom(1);
    else if (k === '-' || k === '_') R.zoom(-1);
    else if (k === 'c' || k === 'C') R.centerOn(...home.hex);
    else if (k === 'g' || k === 'G') { R.view.grid = !R.view.grid; R.draw(); }
    else if (k === 'Escape') { closeMenus(); closeDialog(); }
  });

  // ----- menus and dialogs -----
  const menubar = document.getElementById('menubar');
  const closeMenus = () => menubar.querySelectorAll('.menu.open').forEach(m => m.classList.remove('open'));
  menubar.querySelectorAll('.menu > button').forEach(b => b.addEventListener('click', e => {
    const m = b.parentElement, was = m.classList.contains('open'); closeMenus(); if (!was) m.classList.add('open'); e.stopPropagation();
  }));
  document.addEventListener('click', () => closeMenus());

  const layer = document.getElementById('dialog-layer');
  function closeDialog() { layer.innerHTML = ''; }
  function dialog(title, html) {
    layer.innerHTML = `<div class="dialog" role="dialog" aria-label="${title}"><div class="wtitle">${title}</div><div class="dbody">${html}</div><div class="dbtns"><button class="btn" id="dlg-ok">OK</button></div></div>`;
    document.getElementById('dlg-ok').addEventListener('click', closeDialog);
    document.getElementById('dlg-ok').focus();
  }

  const actions = {
    'zoom-in': () => R.zoom(1), 'zoom-out': () => R.zoom(-1), center: () => R.centerOn(...home.hex),
    grid: () => { R.view.grid = !R.view.grid; R.draw(); },
    reveal: () => {
      state.revealAll = !state.revealAll;
      for (let r = 0; r < world.rows; r++) for (let c = 0; c < world.cols; c++) {
        if (state.revealAll) state.fog[r][c] = Math.max(state.fog[r][c], 1);
      }
      if (state.revealAll) reveal(home.hex, 2.2);
      else { for (let r = 0; r < world.rows; r++) state.fog[r].fill(0); reveal(home.hex, 2.2); for (let r = 0; r < world.rows; r++) for (let c = 0; c < world.cols; c++) if (state.fog[r][c] === 0 && world.distHex(home.hex, [c, r]) <= 5.5) state.fog[r][c] = 1; }
      R.draw();
      setStatus(state.revealAll ? 'Preview: whole map revealed (dimmed). Choose it again to restore fog of war.' : 'Fog of war restored.');
    },
    new: () => dialog('New game', '<p>The setup screen (civ, rivals, starting era, difficulty) arrives in Part 2. For now you start as <b>Directional Us</b> in 1946.</p>'),
    credits: () => dialog('About and credits', `
      <p><b>Higher Ed: Age of Conquest II</b> — a Civ II–inspired strategy game about American higher education, from <a href="https://www.collegetowns.org" target="_blank" rel="noopener">College Towns</a>.</p>
      <p>Title type: <b>Versa</b> by James Lewis (jameslewis.com), used under its license.</p>
      <p>Map built from US Census boundaries (us-atlas) and Natural Earth (world-atlas). All pixel art and names are original parody.</p>`),
    'pedia-tiles': () => dialog('Collegiopedia: tile types', `<table>${['C', 'S', 'R', 'N'].map(k => `<tr><th>${TILE_INFO[k].name}</th><td>${TILE_INFO[k].text}</td></tr>`).join('')}</table>`),
    soon: btn => dialog('Coming soon', `<p>This arrives in Part ${btn.dataset.part} of the build.</p>`)
  };
  document.querySelectorAll('[data-act]').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); closeMenus(); actions[b.dataset.act]?.(b); }));

  const statusbar = document.getElementById('statusbar');
  function setStatus(t) { statusbar.textContent = t; }

  window.addEventListener('resize', () => R.resize());
  R.resize();
  R.centerOn(...home.hex);
  describe(home.hex);
}

start().catch(err => {
  document.getElementById('statusbar').textContent = 'Could not start the game: ' + err.message;
  console.error(err);
});
