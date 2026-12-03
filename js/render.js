// Draws the hex map, minimap and markers onto canvases.
import { SQ } from './world.js';
import { CIVS, civColor } from './game.js';

export const BASE = {
  W: '#22528a', coast: '#3574ab', lake: '#4689c2',
  C: '#8b8d91', S: '#9fc06e', R: '#cdbb6e',
  Nwoods: '#5f7f4c', Nscrub: '#8a9a64', Ndesert: '#d6c28f', Nswamp: '#6f8f66', Nmount: '#8d8a7c'
};
const FOG_STALE = 'rgba(0,0,0,0.5)';
const UNIT_SPRITE = { committee: 'committee', recruiter: 'recruiter', groundskeepers: 'groundskeepers', adjuncts: 'adjuncts', vocational: 'diplomamill', bootcamp: 'bootcamp', mooc: 'mooc', canadian: 'canadian', faculty: 'faculty', mtf: 'mtf', pe: 'pe', transfer: 'transfer' };

// Each university system has a texture as well as a color, so systems with similar colors (and colorblind players) can tell them apart.
export const TEXTURES = { directional: 'diagonal', ivy: 'dots', cc: 'horizontal', ff: 'checks', uc: 'vertical', landgrant: 'crosshatch', catholic: 'waves', hbcu: 'diamonds', protestant: 'plus', tech: 'grid', online: 'zigzag', forprofit: 'bricks', darkacademia: 'rings', ivyplus: 'stars', megau: 'zigzag' };
const textureCache = {};
export function textureTile(civ, color, size = 10) {
  const key = civ + color + size; if (textureCache[key]) return textureCache[key];
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d');
  g.fillStyle = color; g.fillRect(0, 0, size, size);
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.fillStyle = 'rgba(255,255,255,.55)'; g.lineWidth = Math.max(1, size / 7);
  const n = size, h = n / 2, line = (x1, y1, x2, y2) => { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); };
  switch (TEXTURES[civ]) {
    case 'diagonal': line(-1, n + 1, n + 1, -1); line(-1, 1, 1, -1); line(n - 1, n + 1, n + 1, n - 1); break;
    case 'dots': g.beginPath(); g.arc(h, h, n / 6, 0, Math.PI * 2); g.fill(); break;
    case 'horizontal': line(0, h, n, h); break;
    case 'vertical': line(h, 0, h, n); break;
    case 'checks': g.fillRect(0, 0, h, h); g.fillRect(h, h, h, h); break;
    case 'crosshatch': line(-1, n + 1, n + 1, -1); line(-1, -1, n + 1, n + 1); break;
    case 'waves': g.beginPath(); g.moveTo(0, h); g.quadraticCurveTo(n / 4, h - n / 3, h, h); g.quadraticCurveTo(n * 3 / 4, h + n / 3, n, h); g.stroke(); break;
    case 'plus': line(h, n * 0.2, h, n * 0.8); line(n * 0.2, h, n * 0.8, h); break;
    case 'grid': line(0, 0.5, n, 0.5); line(0.5, 0, 0.5, n); break;
    case 'zigzag': g.beginPath(); g.moveTo(0, h + n / 5); g.lineTo(n / 4, h - n / 5); g.lineTo(h, h + n / 5); g.lineTo(n * 3 / 4, h - n / 5); g.lineTo(n, h + n / 5); g.stroke(); break;
    case 'bricks': line(0, 0.5, n, 0.5); line(0, h + 0.5, n, h + 0.5); line(h, 0, h, h); line(0.5, h, 0.5, n); break;
    case 'rings': g.beginPath(); g.arc(h, h, n / 4, 0, Math.PI * 2); g.stroke(); break;
    case 'diamonds': g.beginPath(); g.moveTo(h, 1); g.lineTo(n - 1, h); g.lineTo(h, n - 1); g.lineTo(1, h); g.closePath(); g.stroke(); break;
    case 'stars': g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? n / 9 : n / 4; g.lineTo(h + Math.cos(a) * rr, h + Math.sin(a) * rr); } g.closePath(); g.fill(); break;
  }
  return (textureCache[key] = c);
}

export function tileColor(world, c, r) {
  const d = world.devAt(c, r), p = world.phys(c, r);
  if (d === 'W') {
    if (p === '~') return BASE.lake;
    return world.neighbors(c, r).some(([a, b]) => !world.isWater(a, b)) ? BASE.coast : BASE.W;
  }
  if (d === 'N') return p === 'f' ? BASE.Nwoods : p === 'd' ? BASE.Ndesert : p === 's' ? BASE.Nswamp : p === 'm' ? BASE.Nmount : BASE.Nscrub;
  return BASE[d];
}

function devSprite(world, c, r) {
  const d = world.devAt(c, r), p = world.phys(c, r);
  if (d === 'C') return 'city';
  if (d === 'S') return 'suburb';
  if (d === 'R') return 'rural';
  if (d === 'N') return p === 'f' ? 'woods' : p === 'd' ? 'desert' : p === 's' ? 'swamp' : p === 'm' ? null : 'scrub';
  return null;
}

export function createRenderer({ canvas, minimap, world, sprites, game, ui }) {
  const state = game.state;
  let ctx = canvas.getContext('2d'); // swapped briefly while the terrain cache is redrawn
  const mainCtx = ctx;
  const mctx = minimap.getContext('2d');
  const view = { hw: 44, camX: 0, camY: 0, w: 0, h: 0, dpr: 1, grid: false };
  const ZOOMS = [24, 32, 44, 60];

  function resize() {
    const rect = canvas.getBoundingClientRect();
    view.dpr = window.devicePixelRatio || 1;
    view.w = rect.width; view.h = rect.height;
    canvas.width = Math.round(rect.width * view.dpr); canvas.height = Math.round(rect.height * view.dpr);
    const mw = minimap.getBoundingClientRect().width;
    minimap.width = Math.round(mw); minimap.height = Math.round(mw * (world.rows * SQ + 0.5) / (world.cols + 0.5));
    clamp(); draw();
  }

  function clamp() {
    const W = (world.cols + 0.5) * view.hw, H = (world.rows * SQ + 0.6) * view.hw;
    view.camX = Math.max(-view.hw, Math.min(W - view.w + view.hw, view.camX));
    view.camY = Math.max(-view.hw, Math.min(H - view.h + view.hw, view.camY));
  }

  const toScreen = (u, v) => [u * view.hw - view.camX, v * view.hw - view.camY];
  function screenToHex(x, y) { return world.hexOf((x + view.camX) / view.hw, (y + view.camY) / view.hw); }

  function centerOn(c, r) {
    const [u, v] = world.uv(c, r);
    view.camX = u * view.hw - view.w / 2; view.camY = v * view.hw - view.h / 2; clamp(); draw();
  }

  function zoom(dir, anchor) {
    const i = ZOOMS.indexOf(view.hw), ni = Math.max(0, Math.min(ZOOMS.length - 1, i + dir));
    if (ni === i) return;
    const ax = anchor ? anchor[0] : view.w / 2, ay = anchor ? anchor[1] : view.h / 2;
    const u = (ax + view.camX) / view.hw, v = (ay + view.camY) / view.hw;
    view.hw = ZOOMS[ni];
    view.camX = u * view.hw - ax; view.camY = v * view.hw - ay; clamp(); draw();
  }

  function hexPath(cx, cy, hw) {
    const R = hw / Math.sqrt(3);
    ctx.beginPath();
    for (let i = 0; i < 6; i++) { const a = Math.PI / 180 * (60 * i - 30); const x = cx + R * Math.cos(a) * 1.002, y = cy + R * Math.sin(a) * 1.002; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.closePath();
  }

  function spriteAt(name, cx, cy, scale, tint, dy = 0) {
    const img = sprites.get(name, tint);
    const w = img.width * scale, h = img.height * scale;
    ctx.drawImage(img, Math.round(cx - w / 2), Math.round(cy - h / 2 + dy), w, h);
  }

  function visibleRange() {
    const hw = view.hw;
    const c0 = Math.max(0, Math.floor(view.camX / hw) - 1), c1 = Math.min(world.cols - 1, Math.ceil((view.camX + view.w) / hw) + 1);
    const r0 = Math.max(0, Math.floor(view.camY / (hw * SQ)) - 1), r1 = Math.min(world.rows - 1, Math.ceil((view.camY + view.h) / (hw * SQ)) + 1);
    return { c0, c1, r0, r1 };
  }

  function polyline(pts, color, width, dash) {
    ctx.beginPath();
    pts.forEach(([u, v], i) => { const [x, y] = toScreen(u, v); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
    ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.setLineDash(dash || []); ctx.stroke(); ctx.setLineDash([]);
  }

  function label(text, x, y, size) {
    ctx.font = `${size}px Versa, Tahoma, sans-serif`;
    const w = ctx.measureText(text).width;
    return [x - w / 2 - 4, y, w + 8, size + 4];
  }
  function drawLabel(text, x, y, size) {
    ctx.font = `${size}px Versa, Tahoma, sans-serif`;
    const w = ctx.measureText(text).width;
    ctx.fillStyle = 'rgba(0,0,0,.72)';
    ctx.fillRect(Math.round(x - w / 2 - 4), Math.round(y), Math.round(w + 8), size + 4);
    ctx.fillStyle = '#fff'; ctx.textBaseline = 'top'; ctx.textAlign = 'center';
    ctx.fillText(text, Math.round(x), Math.round(y + 2));
  }

  // Interstate chains as simplified polylines (hex lists), computed once.
  let _polys = null, _polysFor = null, _forceKey = null;
  function interstatePolys() {
    // hexes the line must pass through exactly: campuses on the interstate and on-ramps (a feeder road or campus next door)
    const forceKey = state.roads.length + '|' + state.campuses.length;
    if (_polysFor === game.interstateLinks && _forceKey === forceKey) return _polys;
    const near = (c, r) => !!game.campusAt(c, r) || world.neighbors(c, r).some(([a, b]) => game.roadSet.has(a + ',' + b) || !!game.campusAt(a, b));
    const key = h => h[0] + ',' + h[1], adj = new Map(), hexOf = new Map();
    game.interstateLinks.forEach(([a, b]) => { [[a, b], [b, a]].forEach(([x, y]) => { hexOf.set(key(x), x); if (!adj.has(key(x))) adj.set(key(x), []); adj.get(key(x)).push(key(y)); }); });
    const used = new Set(), ek = (x, y) => x < y ? x + '|' + y : y + '|' + x, chains = [];
    const walk = (start, next) => { const ch = [start, next]; used.add(ek(start, next)); let prev = start, cur = next;
      while (adj.get(cur).length === 2) { const nx = adj.get(cur).find(n => n !== prev); if (used.has(ek(cur, nx))) break; used.add(ek(cur, nx)); ch.push(nx); prev = cur; cur = nx; }
      return ch; };
    [...adj.keys()].filter(k => adj.get(k).length !== 2).forEach(k => adj.get(k).forEach(n => { if (!used.has(ek(k, n))) chains.push(walk(k, n)); }));
    adj.forEach((ns, k) => ns.forEach(n => { if (!used.has(ek(k, n))) chains.push(walk(k, n)); })); // loops
    const P = k => world.uv(...hexOf.get(k)), EPS = 0.3;
    const rdp = pts => { if (pts.length < 3) return pts; const [ax, ay] = P(pts[0]), [bx, by] = P(pts[pts.length - 1]); const L = Math.hypot(bx - ax, by - ay) || 1;
      let iMax = 0, dMax = 0; for (let i = 1; i < pts.length - 1; i++) { const [px, py] = P(pts[i]); const d = Math.abs((bx - ax) * (ay - py) - (ax - px) * (by - ay)) / L; if (d > dMax) { dMax = d; iMax = i; } }
      return dMax <= EPS * unitW ? [pts[0], pts[pts.length - 1]] : [...rdp(pts.slice(0, iMax + 1)).slice(0, -1), ...rdp(pts.slice(iMax))]; };
    const [x0] = world.uv(0, 0), [x1] = world.uv(1, 0), unitW = Math.abs(x1 - x0); // one hex width in uv units
    const forced = k => { const h = hexOf.get(k); return near(h[0], h[1]); };
    const simplify = ch => { // split at forced hexes, simplify each piece
      const out = [ch[0]]; let start = 0;
      for (let i = 1; i < ch.length; i++) if (i === ch.length - 1 || forced(ch[i])) { out.push(...rdp(ch.slice(start, i + 1)).slice(1)); start = i; }
      return out;
    };
    _polys = chains.map(ch => simplify(ch).map(k => hexOf.get(k))); _polysFor = game.interstateLinks; _forceKey = forceKey;
    return _polys;
  }
  // ----- water: wave crests on open ocean, surf along coasts and lake shores -----
  const hash = (c, r, k = 0) => { let h = (c * 374761393 + r * 668265263 + k * 2246822519) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  function drawWater(c, r, cx, cy, hw, isLake) {
    const land = world.neighbors(c, r).filter(([a, b]) => world.inside(a, b) && !world.isWater(a, b));
    // surf: a light line just inside each edge shared with land
    if (land.length) {
      const R = hw / Math.sqrt(3);
      ctx.save(); hexPath(cx, cy, hw); ctx.clip();
      ctx.strokeStyle = isLake ? 'rgba(214,236,250,.55)' : 'rgba(226,242,252,.6)'; ctx.lineCap = 'round';
      land.forEach(([a, b]) => {
        const [nx, ny] = toScreen(...world.uv(a, b)); const dx = nx - cx, dy = ny - cy, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
        for (const [inset, wdt] of [[0.44, Math.max(1.5, hw / 16)], [0.33, Math.max(1, hw / 30)]]) {
          const mx = cx + ux * hw * inset, my = cy + uy * hw * inset;
          ctx.lineWidth = wdt; ctx.beginPath(); ctx.moveTo(mx - uy * R * 0.55, my + ux * R * 0.55); ctx.lineTo(mx + uy * R * 0.55, my - ux * R * 0.55); ctx.stroke();
        }
      });
      ctx.restore();
    }
    if (hw < 20) return;
    // wave crests (open water) or ripples (lakes), placed by a fixed hash so they don't shimmer while panning
    const n = isLake ? 1 : land.length ? 1 : 2;
    ctx.lineCap = 'round';
    for (let k = 0; k < n; k++) {
      if (hash(c, r, k) < (isLake ? 0.35 : 0.25)) continue;
      const x = cx + (hash(c, r, k + 5) - 0.5) * hw * 0.55, y = cy + (hash(c, r, k + 9) - 0.5) * hw * 0.45, w = hw * (0.16 + hash(c, r, k + 3) * 0.1);
      ctx.strokeStyle = isLake ? 'rgba(190,225,248,.55)' : 'rgba(150,196,236,.5)'; ctx.lineWidth = Math.max(1, hw / 26);
      ctx.beginPath(); ctx.moveTo(x - w, y); ctx.quadraticCurveTo(x - w / 2, y - w * 0.45, x, y); ctx.quadraticCurveTo(x + w / 2, y + w * 0.45, x + w, y); ctx.stroke();
    }
  }
  // ----- rivers: smoothed, gently meandering, widening toward the mouth, with banks and a glint -----
  let riverCache = null;
  function riverPaths() {
    if (riverCache) return riverCache;
    riverCache = Object.entries(world.map.rivers).map(([name, pts], ri) => {
      // Catmull-Rom through the control points, then a small meander
      const out = [];
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
        const segLen = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]), steps = Math.max(4, Math.ceil(segLen / 0.18));
        for (let k = 0; k < steps; k++) {
          const t = k / steps, t2 = t * t, t3 = t2 * t;
          const f = (a, b, c2, d) => 0.5 * (2 * b + (-a + c2) * t + (2 * a - 5 * b + 4 * c2 - d) * t2 + (-a + 3 * b - 3 * c2 + d) * t3);
          out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
        }
      }
      out.push(pts[pts.length - 1]);
      let s = 0;
      return out.map((p, i) => {
        const q = out[Math.min(out.length - 1, i + 1)], o = out[Math.max(0, i - 1)];
        const dx = q[0] - o[0], dy = q[1] - o[1], L = Math.hypot(dx, dy) || 1;
        if (i) s += Math.hypot(p[0] - out[i - 1][0], p[1] - out[i - 1][1]);
        const taper = Math.min(1, i / 6, (out.length - 1 - i) / 6);
        const m = (0.11 * Math.sin(s * 2.1 + ri * 1.7) + 0.05 * Math.sin(s * 5.3 + ri)) * taper;
        return [p[0] - dy / L * m, p[1] + dx / L * m, i / (out.length - 1)];
      });
    });
    return riverCache;
  }
  function drawRivers(hw) {
    const maxW = Math.max(2.5, hw / 7);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    riverPaths().forEach(path => {
      const P = path.map(([u, v, f]) => { const [x, y] = toScreen(u, v); return [x, y, f]; });
      const pass = (color, widthOf, dash) => {
        ctx.strokeStyle = color; ctx.setLineDash(dash || []);
        for (let i = 1; i < P.length; i++) { ctx.lineWidth = widthOf(P[i][2]); ctx.beginPath(); ctx.moveTo(P[i - 1][0], P[i - 1][1]); ctx.lineTo(P[i][0], P[i][1]); ctx.stroke(); }
        ctx.setLineDash([]);
      };
      const w = f => maxW * (0.45 + 0.55 * f);
      pass('#1d4673', f => w(f) + 3);          // banks
      pass('#3a7fc0', w);                     // water
      if (hw >= 24) pass('rgba(170,214,245,.75)', f => Math.max(1, w(f) * 0.28), [hw / 9, hw / 5]); // glint
    });
  }

  // ----- terrain cache: hexes and their sprites are the slow part of a frame, so they are drawn once into an
  // offscreen image a few hexes larger than the screen, and panning just moves that image.
  const tcache = { canvas: document.createElement('canvas'), key: '', ox: 0, oy: 0, ow: 0, oh: 0 };
  function terrainKey() {
    const fog = state.fog; let f = 0;
    for (let r = 0; r < fog.length; r++) { const row = fog[r]; for (let c = 0; c < row.length; c++) f = (f * 31 + (row[c] ? 1 : 0) + c) | 0; }
    return [view.hw, view.dpr, view.grid, state.year, f, view.w, view.h].join('|');
  }
  function drawTerrainCached() {
    const key = terrainKey(), M = view.hw * 4;
    const inside = view.camX >= tcache.ox && view.camY >= tcache.oy && view.camX + view.w <= tcache.ox + tcache.ow && view.camY + view.h <= tcache.oy + tcache.oh;
    if (key !== tcache.key || !inside) {
      const save = { camX: view.camX, camY: view.camY, w: view.w, h: view.h };
      tcache.ox = Math.floor(view.camX - M); tcache.oy = Math.floor(view.camY - M); tcache.ow = Math.ceil(view.w + 2 * M); tcache.oh = Math.ceil(view.h + 2 * M);
      const cv = tcache.canvas; cv.width = Math.ceil(tcache.ow * view.dpr); cv.height = Math.ceil(tcache.oh * view.dpr);
      const g = cv.getContext('2d'); g.setTransform(view.dpr, 0, 0, view.dpr, 0, 0); g.imageSmoothingEnabled = false;
      view.camX = tcache.ox; view.camY = tcache.oy; view.w = tcache.ow; view.h = tcache.oh;
      ctx = g;
      try {
        const { c0, c1, r0, r1 } = visibleRange(), hw = view.hw, fog = state.fog;
        const sprScale = hw >= 56 ? 3 : hw >= 32 ? 2 : 1;
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
      if (fog[r][c] === 0) continue;
      const [cx, cy] = toScreen(...world.uv(c, r));
      hexPath(cx, cy, hw); ctx.fillStyle = tileColor(world, c, r); ctx.fill();
      if (view.grid) { ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.lineWidth = 1; ctx.stroke(); }
      const d = world.devAt(c, r), p = world.phys(c, r);
      const s = devSprite(world, c, r);
      if (hw >= 30) {
        if (s) spriteAt(s, cx, cy, sprScale);
        if (p === 'm' && d !== 'C') spriteAt('mountain', cx, cy, sprScale, null, -hw * 0.06);
        else if (p === 'h' && (d === 'R' || d === 'N')) spriteAt('hills', cx, cy, sprScale, null, hw * 0.1);
      } else if (p === 'm' && d !== 'C') spriteAt('mountain', cx, cy, 1);
      if (d === 'W') drawWater(c, r, cx, cy, hw, p === '~');
    }
    drawRivers(hw);
      } finally { ctx = mainCtx; Object.assign(view, save); }
      tcache.key = key;
    }
    const d = view.dpr; // whole device pixels: a fractional offset forces a slow resampling copy
    ctx.drawImage(tcache.canvas, Math.round((tcache.ox - view.camX) * d) / d, Math.round((tcache.oy - view.camY) * d) / d, tcache.ow, tcache.oh);
  }

  function draw() {
    const { dpr, hw } = view;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#0b0b0b'; ctx.fillRect(0, 0, view.w, view.h);
    const { c0, c1, r0, r1 } = visibleRange();
    const scale = hw >= 56 ? 3 : hw >= 40 ? 2 : hw >= 30 ? 2 : 1;
    const sprScale = hw >= 56 ? 3 : hw >= 32 ? 2 : 1;
    const fog = state.fog;
    // 1. terrain, from a cached image that is only redrawn when the view leaves it or the map changes
    drawTerrainCached();
    // 2. rivers, borders
    const R = hw / Math.sqrt(3);
    ctx.strokeStyle = 'rgba(255,248,225,.9)'; ctx.lineWidth = Math.max(1.5, hw / 22); ctx.setLineDash([hw / 8, hw / 10]);
    ctx.beginPath();
    world.borderEdges.forEach(([c, r, dir]) => {
      if (r < r0 - 1 || r > r1 + 1 || c < c0 - 1 || c > c1 + 1) return;
      const [cx, cy] = toScreen(...world.uv(c, r));
      const corner = i => { const a = Math.PI / 180 * (60 * (i % 6) - 30); return [cx + R * Math.cos(a), cy + R * Math.sin(a)]; };
      ctx.moveTo(...corner(dir)); ctx.lineTo(...corner(dir + 1));
    });
    ctx.stroke(); ctx.setLineDash([]);
    // 2a. landscaped tiles: a trimmed lawn with hedges and flower beds
    (state.landscaped || []).forEach(([c, r]) => {
      if (r < r0 - 1 || r > r1 + 1 || c < c0 - 1 || c > c1 + 1 || fog[r][c] === 0) return;
      const [cx, cy] = toScreen(...world.uv(c, r)), k = hw / 30;
      ctx.fillStyle = 'rgba(120,200,90,.35)'; ctx.beginPath(); ctx.ellipse(cx, cy + 2 * k, 20 * k, 13 * k, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2f6b2a'; [[-14, -4], [-14, 6], [10, -4], [10, 6]].forEach(([x, y]) => { ctx.fillRect(cx + x * k, cy + y * k, 5 * k, 4 * k); });
      [[-3, -6, '#e8508a'], [3, -6, '#f2d04a'], [-3, 9, '#f2d04a'], [3, 9, '#e8508a'], [0, 1.5, '#ffffff']].forEach(([x, y, col]) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(cx + x * k, cy + y * k, Math.max(1, 1.8 * k), 0, Math.PI * 2); ctx.fill(); });
    });
    // 2b. roads, drawn hex center to hex center so they match how units move (Civ II style)
    const vis = (c, r) => r >= r0 - 1 && r <= r1 + 1 && c >= c0 - 1 && c <= c1 + 1 && fog[r][c] !== 0;
    const seg = (a, b) => { const [ax, ay] = toScreen(...world.uv(...a)), [bx, by] = toScreen(...world.uv(...b)); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); };
    ctx.lineCap = 'round';
    if (state.year >= 1956) {
      // Interstates: grey asphalt with a dashed yellow center line
      // Straight runs are drawn as straight lines: north-south hex chains zigzag, so each chain is simplified
      // (the line still passes through every hex on it).
      const polys = interstatePolys().filter(pl => pl.some(h => vis(...h)));
      const path = () => { ctx.beginPath(); polys.forEach(pl => pl.forEach((h, i) => { const [x, y] = toScreen(...world.uv(...h)); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); })); };
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#3d3d3d'; ctx.lineWidth = Math.max(3, hw / 6); path(); ctx.stroke();
      ctx.strokeStyle = '#6a6a6a'; ctx.lineWidth = Math.max(2, hw / 9); path(); ctx.stroke();
      if (hw >= 24) { ctx.strokeStyle = '#f2c230'; ctx.lineWidth = Math.max(1, hw / 40); ctx.setLineDash([hw / 7, hw / 9]); path(); ctx.stroke(); ctx.setLineDash([]); }
    }
    // Feeder roads: brown, linking each road hex to every neighboring road hex, campus or interstate (on-ramps)
    const isRoadHex = (c, r) => game.roadSet.has(c + ',' + r);
    const isInter = (c, r) => state.year >= 1956 && game.interstateSet.has(c + ',' + r);
    ctx.strokeStyle = '#7a5530'; ctx.lineWidth = Math.max(1.5, hw / 14); ctx.beginPath();
    const drawn = new Set();
    const local = [...state.roads.map(([c, r]) => [c, r]), ...state.campuses.map(cp => cp.hex)];
    local.forEach(([c, r]) => {
      if (!vis(c, r)) return;
      let linked = false;
      world.neighbors(c, r).forEach(([a, b]) => {
        const other = isRoadHex(a, b) || isInter(a, b) || !!game.campusAt(a, b);
        const self = isRoadHex(c, r);
        if (!other || (!self && !isRoadHex(a, b) && !isInter(a, b))) return; // campus-to-campus is not a road
        const k = [c, r, a, b].join(','), k2 = [a, b, c, r].join(',');
        if (drawn.has(k) || drawn.has(k2)) { linked = true; return; }
        drawn.add(k); seg([c, r], [a, b]); linked = true;
      });
      if (!linked && isRoadHex(c, r)) { const [cx, cy] = toScreen(...world.uv(c, r)); ctx.moveTo(cx - hw * 0.15, cy); ctx.lineTo(cx + hw * 0.15, cy); }
    });
    ctx.stroke();
    // 3. specials, huts, Ivy Plus
    const iconScale = hw >= 44 ? 2 : 1;
    if (hw >= 30) world.map.specials.forEach(([t, , u, v]) => {
      const h = world.hexOf(u, v); if (!h || fog[h[1]][h[0]] === 0) return;
      const [cx, cy] = toScreen(...world.uv(...h));
      spriteAt(t === 'G' ? 'grants' : 'donations', cx + hw * 0.26, cy + hw * 0.2, iconScale === 2 ? 1 : 1);
    });
    (state.ruins || []).forEach(h => {
      if (fog[h[1]][h[0]] === 0) return;
      const [cx, cy] = toScreen(...world.uv(...h)); spriteAt('ruins', cx, cy, sprScale);
    });
    state.huts.forEach(h => {
      if (fog[h[1]][h[0]] === 0) return;
      const [cx, cy] = toScreen(...world.uv(...h)); spriteAt('hut', cx, cy, sprScale);
      if (h[2] && hw >= 44) drawLabel(h[2], cx, cy + hw * 0.32, 11);
    });
    // 4. campuses (names are placed after all campuses, so crowded neighbors can step down a line)
    const names = [];
    state.campuses.forEach(cp => {
      const [c, r] = cp.hex; if (fog[r][c] === 0) return;
      cp.color = CIVS[cp.civ].color;
      const [cx, cy] = toScreen(...world.uv(c, r));
      hexPath(cx, cy, hw * 0.92);
      const tex = ctx.createPattern(textureTile(cp.civ, cp.color, Math.max(8, Math.round(hw / 4))), 'repeat');
      ctx.fillStyle = tex || cp.color; ctx.globalAlpha = 0.88; ctx.fill(); ctx.globalAlpha = 1;
      ctx.strokeStyle = '#fff'; ctx.lineWidth = Math.max(1.5, hw / 20); ctx.stroke();
      spriteAt('campus', cx, cy - hw * 0.05, sprScale, cp.color);
      const bs = Math.max(12, Math.round(hw * 0.32));
      ctx.fillStyle = cp.color; ctx.fillRect(Math.round(cx - hw * 0.5), Math.round(cy - hw * 0.5), bs, bs); // the size badge stays solid so the number reads
      ctx.strokeStyle = '#000'; ctx.lineWidth = 1; ctx.strokeRect(Math.round(cx - hw * 0.5) + 0.5, Math.round(cy - hw * 0.5) + 0.5, bs, bs);
      ctx.fillStyle = '#fff'; ctx.font = `bold ${Math.round(bs * 0.75)}px Tahoma, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(String(cp.size), Math.round(cx - hw * 0.5 + bs / 2), Math.round(cy - hw * 0.5 + bs / 2 + 1));
      if (hw >= 30) names.push({ text: cp.name, x: cx, y: cy + hw * 0.42, size: hw >= 44 ? 14 : 12 });
      if (cp.distress) {
        const s2 = Math.max(14, Math.round(hw * 0.34));
        ctx.fillStyle = '#c8102e'; ctx.beginPath(); ctx.arc(cx + hw * 0.36, cy - hw * 0.36, s2 / 2, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.font = `bold ${Math.round(s2 * 0.8)}px Tahoma, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('!', cx + hw * 0.36, cy - hw * 0.36 + 1);
      }
    });
    { // place names top to bottom; a name that would overlap one already placed steps down a line (or two)
      const placed = [], hit = (a, b) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];
      names.sort((a, b) => a.y - b.y || a.x - b.x).forEach(n => {
        let box = null, y = n.y;
        for (let k = 0; k < 4; k++) { y = n.y + k * (n.size + 6); box = label(n.text, n.x, y, n.size); if (!placed.some(p => hit(box, p))) break; }
        if (y !== n.y) { ctx.strokeStyle = 'rgba(0,0,0,.72)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(Math.round(n.x) + 0.5, n.y); ctx.lineTo(Math.round(n.x) + 0.5, y); ctx.stroke(); }
        placed.push(box); drawLabel(n.text, n.x, y, n.size);
      });
    }
    // 4a. hovered campus: a quick outline of its Recruitment Territory (in its system's color)
    if (ui.hoverCampus && ui.hoverCampus !== ui.campus && state.campuses.includes(ui.hoverCampus)) {
      const hcp = ui.hoverCampus, col = (CIVS[hcp.civ] || {}).color || '#fff';
      const pts = game.area(hcp).map(([c, r]) => toScreen(...world.uv(c, r))), Rr = hw / Math.sqrt(3), near = (x, y) => pts.some(([px, py]) => Math.abs(px - x) < hw * 0.3 && Math.abs(py - y) < hw * 0.3);
      ctx.globalAlpha = 0.14; ctx.fillStyle = col; pts.forEach(([cx, cy]) => { hexPath(cx, cy, hw); ctx.fill(); }); ctx.globalAlpha = 1;
      // only the outer border: an edge is drawn when the hex across it is outside the territory
      ctx.beginPath();
      pts.forEach(([cx, cy]) => { for (let i = 0; i < 6; i++) {
        const a1 = Math.PI / 180 * (60 * i - 30), a2 = Math.PI / 180 * (60 * (i + 1) - 30);
        const x1 = cx + Rr * Math.cos(a1), y1 = cy + Rr * Math.sin(a1), x2 = cx + Rr * Math.cos(a2), y2 = cy + Rr * Math.sin(a2);
        if (!near(cx + (x1 + x2 - 2 * cx), cy + (y1 + y2 - 2 * cy))) { ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); }
      } });
      ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.lineWidth = 5; ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.stroke();
    }
    // 4b. selected campus: Recruitment Area and worked tiles
    if (ui.campus) {
      const cp = ui.campus; const worked = new Set((cp._worked || []).map(h => h.join(',')));
      game.area(cp).forEach(([c, r]) => {
        const [cx, cy] = toScreen(...world.uv(c, r));
        hexPath(cx, cy, hw * 0.94);
        if (worked.has(c + ',' + r)) { ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fill(); }
        ctx.strokeStyle = worked.has(c + ',' + r) ? '#fff' : 'rgba(255,255,255,.45)'; ctx.lineWidth = 1.5; ctx.setLineDash([3, 3]); ctx.stroke(); ctx.setLineDash([]);
        if (hw >= 40 && worked.has(c + ',' + r)) {
          const y = game.tileYield(c, r); const t = `${y.s}·${y.g}·${y.d}`;
          ctx.font = 'bold 11px Tahoma, sans-serif'; const w = ctx.measureText(t).width;
          ctx.fillStyle = 'rgba(0,0,0,.75)'; ctx.fillRect(cx - w / 2 - 3, cy + hw * 0.18, w + 6, 14);
          ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillText(t, cx, cy + hw * 0.18 + 1);
        }
      });
    }
    // 4c. units (top unit per hex drawn on a civ-colored shield)
    const stacks = new Map();
    state.units.forEach(u => { if (ui.anim && u.id === ui.anim.id) return; const k = u.hex.join(','); if (!stacks.has(k)) stacks.set(k, []); stacks.get(k).push(u); });
    stacks.forEach(list => {
      const [c, r] = list[0].hex;
      const mine = list[0].civ === state.player;
      if (!mine && fog[r][c] !== 2) return;
      if (r < r0 - 1 || r > r1 + 1 || c < c0 - 1 || c > c1 + 1) return;
      const top = list.find(u => ui.active && u.id === ui.active.id) || list[list.length - 1];
      if (ui.active && top.id === ui.active.id && ui.blink) return;
      let [cx0, cy0] = toScreen(...world.uv(c, r));
      if (ui.anim && ui.anim.shake && ui.anim.to[0] === c && ui.anim.to[1] === r) { cx0 += Math.sin(performance.now() / 18) * hw * 0.08; } // defender rattles on impact
      const onCampus = !!game.campusAt(c, r);
      const sc = hw >= 56 ? 3 : hw >= 30 ? 2 : 1;
      const img = sprites.outlined((UNIT_SPRITE[top.type] || top.type), civColor(top.civ));
      const w = img.width * sc, h = img.height * sc;
      const fx = onCampus ? cx0 + hw * 0.24 : cx0, fy = onCampus ? cy0 + hw * 0.36 : cy0 + hw * 0.3; // feet position
      ctx.fillStyle = 'rgba(0,0,0,.35)';
      ctx.beginPath(); ctx.ellipse(fx, fy - sc, w * 0.32, Math.max(2, sc * 1.6), 0, 0, Math.PI * 2); ctx.fill();
      if (list.length > 1) { const g2 = sprites.outlined((UNIT_SPRITE[list.find(u => u !== top).type] || list.find(u => u !== top).type), civColor(top.civ)); ctx.globalAlpha = 0.85; ctx.drawImage(g2, Math.round(fx - w / 2 + 4 * sc), Math.round(fy - h + 1 * sc - 3 * sc), w, h); ctx.globalAlpha = 1; }
      ctx.drawImage(img, Math.round(fx - w / 2), Math.round(fy - h + 3 * sc), w, h);
      const tag = top.task === 'landscape' ? 'L' : top.task === 'road' ? 'R' : top.goal ? 'G' : top.sentry ? 'O' : list.length > 1 ? '+' + (list.length - 1) : '';
      if (tag) {
        const bx = Math.round(fx + w * 0.22), by = Math.round(fy - h * 0.72), bs = Math.max(11, sc * 6);
        ctx.fillStyle = tag.startsWith('+') ? '#fff' : civColor(top.civ); ctx.fillRect(bx, by, bs, bs); ctx.strokeStyle = tag.startsWith('+') ? '#000' : '#fff'; ctx.lineWidth = 1; ctx.strokeRect(bx + 0.5, by + 0.5, bs - 1, bs - 1);
        ctx.fillStyle = tag.startsWith('+') ? '#000' : '#fff'; ctx.font = `bold ${Math.round(bs * 0.7)}px Tahoma, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(tag, bx + bs / 2, by + bs / 2 + 1);
      }
    });
    // attack animation: the attacker lunges at the target and bounces back; losers fade out as ghosts
    const unitAt = (type, civ, x, y, alpha) => {
      const sc = hw >= 56 ? 3 : hw >= 30 ? 2 : 1;
      const img = sprites.outlined((UNIT_SPRITE[type] || type) || 'adjuncts', civColor(civ));
      const w = img.width * sc, h = img.height * sc, fy = y + hw * 0.3;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(x, fy - sc, w * 0.32, Math.max(2, sc * 1.6), 0, 0, Math.PI * 2); ctx.fill();
      ctx.drawImage(img, Math.round(x - w / 2), Math.round(fy - h + 3 * sc), w, h);
      ctx.globalAlpha = 1;
    };
    if (ui.anim) {
      const a = ui.anim, [x0, y0] = toScreen(...world.uv(...a.from)), [x1, y1] = toScreen(...world.uv(...a.to));
      const ax = x0 + (x1 - x0) * a.k, ay = y0 + (y1 - y0) * a.k;
      if (a.type) unitAt(a.type, a.civ, ax, ay, 1);
      if (a.shake) { // the clash: a flashing starburst where they meet
        const bx = x0 + (x1 - x0) * 0.8, by = y0 + (y1 - y0) * 0.8 - hw * 0.15, R1 = hw * (a.flash ? 0.42 : 0.3), R2 = R1 * 0.45;
        ctx.beginPath();
        for (let i = 0; i < 16; i++) { const ang = i * Math.PI / 8, rr = i % 2 ? R2 : R1; ctx.lineTo(bx + Math.cos(ang) * rr, by + Math.sin(ang) * rr); }
        ctx.closePath(); ctx.fillStyle = a.flash ? '#fff7b0' : '#ffb347'; ctx.fill(); ctx.strokeStyle = '#7a2e00'; ctx.lineWidth = 2; ctx.stroke();
      }
    }
    const tNow = performance.now();
    (ui.ghosts || []).forEach(g => {
      const left = (g.until - tNow) / g.ms; if (left <= 0) return;
      const [gx, gy] = g.at || toScreen(...world.uv(...g.hex));
      // blink out like Civ II: flicker, then fade
      if (left > 0.5 && Math.floor(tNow / 70) % 2) return;
      unitAt(g.type, g.civ, gx, gy - (1 - left) * hw * 0.3, Math.min(1, left * 1.6));
    });
    // goto path for the active unit
    if (ui.active && ui.active.path) {
      ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 2; ctx.setLineDash([4, 4]); ctx.beginPath();
      [ui.active.hex, ...ui.active.path].forEach((h, i) => { const [x, y] = toScreen(...world.uv(...h)); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
      ctx.stroke(); ctx.setLineDash([]);
    }
    // 5. fog: stale overlay, then unknown stays black
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
      if (fog[r][c] === 2) continue;
      const [cx, cy] = toScreen(...world.uv(c, r));
      hexPath(cx, cy, fog[r][c] === 0 ? hw * 1.03 : hw); ctx.fillStyle = fog[r][c] === 0 ? '#0b0b0b' : FOG_STALE; ctx.fill();
    }
    // 6. selection
    if (ui.tile) {
      const [cx, cy] = toScreen(...world.uv(...ui.tile));
      hexPath(cx, cy, hw * 0.96); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.setLineDash([4, 3]); ctx.stroke(); ctx.setLineDash([]);
    }
    // movement hints. ui.hints: 'compass' (small rose in the map corner), 'letters' (tiny letters at the unit's hex edges) or 'off'
    if (ui.active && !ui.anim && !ui.gotoMode && ui.hints && ui.hints !== 'off') {
      const [c, r] = ui.active.hex, odd = r % 2;
      const dirs = [['E', odd ? [c + 1, r - 1] : [c, r - 1], -60], ['D', [c + 1, r], 0], ['X', odd ? [c + 1, r + 1] : [c, r + 1], 60],
        ['Z', odd ? [c, r + 1] : [c - 1, r + 1], 120], ['A', [c - 1, r], 180], ['W', odd ? [c, r - 1] : [c - 1, r - 1], 240]];
      const kind = h => !world.inside(...h) || world.isWater(...h) ? 'water'
        : (game.campusAt(...h) && game.campusAt(...h).civ !== ui.active.civ) || state.units.some(o => o.civ !== ui.active.civ && o.hex[0] === h[0] && o.hex[1] === h[1] && fog[h[1]][h[0]] === 2) ? 'enemy' : 'ok';
      const color = k => k === 'enemy' ? '#ff6b5b' : k === 'water' ? 'rgba(255,255,255,.3)' : '#fff';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      if (ui.hints === 'always' || (ui.hints === 'hover' && ui.hoverUnit)) {
        // point at your unit: glowing spokes to its six neighbors, each tagged with its key
        const [ux, uy] = toScreen(...world.uv(c, r));
        ctx.font = `bold ${Math.max(11, Math.round(hw * 0.28))}px Tahoma, sans-serif`;
        dirs.forEach(([k, h]) => {
          const t = kind(h); if (!world.inside(...h)) return;
          const [x, y] = toScreen(...world.uv(...h));
          const col = t === 'enemy' ? '#ff6b5b' : t === 'water' ? 'rgba(170,200,255,.45)' : '#ffd24a';
          ctx.save();
          ctx.shadowColor = col; ctx.shadowBlur = t === 'water' ? 0 : 8;
          ctx.strokeStyle = col; ctx.lineWidth = t === 'water' ? 1.5 : 3; ctx.lineCap = 'round';
          if (t === 'water') ctx.setLineDash([3, 4]);
          ctx.beginPath(); ctx.moveTo(ux + (x - ux) * 0.28, uy + (y - uy) * 0.28); ctx.lineTo(ux + (x - ux) * 0.78, uy + (y - uy) * 0.78); ctx.stroke();
          ctx.restore();
          if (t === 'water') return;
          const lx = ux + (x - ux) * 0.92, ly = uy + (y - uy) * 0.92, rr = Math.max(9, hw * 0.2);
          ctx.fillStyle = 'rgba(0,0,0,.78)'; ctx.beginPath(); ctx.arc(lx, ly, rr, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = col; ctx.lineWidth = 1.5; ctx.stroke();
          ctx.fillStyle = col; ctx.fillText(k, lx, ly + 1);
        });
      } else if (ui.hints === 'letters' && hw >= 30) {
        const [ux, uy] = toScreen(...world.uv(c, r));
        ctx.font = `bold ${Math.max(9, Math.round(hw * 0.2))}px Tahoma, sans-serif`; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.7)';
        dirs.forEach(([k, h, ang]) => {
          const t = kind(h); if (t === 'water') return;
          const x = ux + Math.cos(ang * Math.PI / 180) * hw * 0.78, y = uy + Math.sin(ang * Math.PI / 180) * hw * 0.78;
          ctx.globalAlpha = 0.85; ctx.strokeText(k, x, y); ctx.fillStyle = color(t); ctx.fillText(k, x, y); ctx.globalAlpha = 1;
        });
      } else if (ui.hints === 'compass') {
        const R = 30, cx = 14 + R + 6, cy = 14 + R + 6; // top-left, clear of the tile box
        ctx.fillStyle = 'rgba(15,15,15,.62)'; ctx.beginPath(); ctx.arc(cx, cy, R + 12, 0, Math.PI * 2); ctx.fill();
        // a little hex in the middle
        ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = (60 * i - 90) * Math.PI / 180; ctx.lineTo(cx + Math.cos(a) * 9, cy + Math.sin(a) * 9); } ctx.closePath();
        ctx.fillStyle = civColor(ui.active.civ); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1; ctx.stroke();
        ctx.font = 'bold 12px Tahoma, sans-serif';
        dirs.forEach(([k, h, ang]) => {
          const t = kind(h), a = ang * Math.PI / 180;
          ctx.strokeStyle = color(t); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * 11, cy + Math.sin(a) * 11); ctx.lineTo(cx + Math.cos(a) * (R - 9), cy + Math.sin(a) * (R - 9)); ctx.stroke();
          ctx.fillStyle = color(t); ctx.fillText(k, cx + Math.cos(a) * R, cy + Math.sin(a) * R);
        });
      }
    }
    // 7. Go To: preview while choosing, and the destination flag of the active unit
    const pathLine = (from, path, color) => {
      ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.setLineDash([6, 4]); ctx.beginPath();
      [from, ...path].forEach((h, i) => { const [x, y] = toScreen(...world.uv(...h)); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
      ctx.stroke(); ctx.setLineDash([]);
    };
    const flag = (h, text, color) => {
      const [x, y] = toScreen(...world.uv(...h));
      hexPath(x, y, hw * 0.9); ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.stroke();
      if (text) { ctx.font = `bold ${Math.max(11, hw * 0.34)}px Versa, Tahoma, sans-serif`; const w = ctx.measureText(text).width;
        ctx.fillStyle = color; ctx.fillRect(x - w / 2 - 5, y - hw * 0.95, w + 10, hw * 0.42); ctx.fillStyle = '#111'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, x, y - hw * 0.74); }
    };
    if (ui.gotoPreview && ui.active) {
      const p = ui.gotoPreview;
      if (p.path) { pathLine(ui.active.hex, p.path, '#ffd24a'); flag(p.path[p.path.length - 1], p.turns === 1 ? 'this turn' : `${p.turns} turns`, '#ffd24a'); }
      else if (p.hex) flag(p.hex, 'no route', '#ff7b6b');
    } else if (ui.active && ui.active.goal) flag(ui.active.goal, 'Go To', '#ffd24a');
    // 8. combat results float over the target for a moment
    const now = Date.now();
    (ui.fx || []).forEach(f => {
      if (f.until < now) return;
      const [x, y] = toScreen(...world.uv(...f.hex)), t = 1 - (f.until - now) / f.ms;
      hexPath(x, y, hw * (1 + t * 0.4)); ctx.strokeStyle = f.color; ctx.globalAlpha = 1 - t * 0.6; ctx.lineWidth = 4; ctx.stroke();
      ctx.font = `bold ${Math.max(14, hw * 0.45)}px Versa, Tahoma, sans-serif`; const w = ctx.measureText(f.text).width;
      const ty = y - hw * (1.1 + t * 0.5);
      ctx.fillStyle = 'rgba(0,0,0,.8)'; ctx.fillRect(x - w / 2 - 8, ty - hw * 0.3, w + 16, hw * 0.6);
      ctx.fillStyle = f.color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(f.text, x, ty);
      ctx.globalAlpha = 1;
    });
    drawMinimapSoon();
  }
  let miniAt = 0, miniTimer = null;
  function drawMinimapSoon() { // the minimap only needs a few updates a second
    const now = performance.now();
    if (now - miniAt > 150) { miniAt = now; clearTimeout(miniTimer); miniTimer = null; drawMinimap(); }
    else if (!miniTimer) miniTimer = setTimeout(() => { miniTimer = null; miniAt = performance.now(); drawMinimap(); }, 160);
  }

  function drawMinimap() {
    const W = minimap.width, H = minimap.height, k = W / (world.cols + 0.5);
    mctx.fillStyle = '#0b0b0b'; mctx.fillRect(0, 0, W, H);
    const fog = state.fog;
    for (let r = 0; r < world.rows; r++) for (let c = 0; c < world.cols; c++) {
      if (fog[r][c] === 0) continue;
      const [u, v] = world.uv(c, r);
      mctx.fillStyle = tileColor(world, c, r);
      mctx.fillRect(Math.floor(u * k), Math.floor(v * k), Math.ceil(k) + 1, Math.ceil(k * SQ) + 1);
      if (fog[r][c] === 1) { mctx.fillStyle = FOG_STALE; mctx.fillRect(Math.floor(u * k), Math.floor(v * k), Math.ceil(k) + 1, Math.ceil(k * SQ) + 1); }
    }
    state.campuses.forEach(cp => { const [c, r] = cp.hex; if (fog[r][c] === 0) return; const [u, v] = world.uv(c, r); mctx.fillStyle = '#fff'; mctx.fillRect(u * k - 2, v * k - 2, 5, 5); mctx.fillStyle = civColor(cp.civ); mctx.fillRect(u * k - 1, v * k - 1, 3, 3); });
    mctx.strokeStyle = '#fff'; mctx.lineWidth = 1;
    mctx.strokeRect(view.camX / view.hw * k + 0.5, view.camY / view.hw * k + 0.5, view.w / view.hw * k, view.h / view.hw * k);
  }

  function minimapJump(mx, my) {
    const k = minimap.width / (world.cols + 0.5);
    view.camX = mx / k * view.hw - view.w / 2; view.camY = my / k * view.hw - view.h / 2; clamp(); draw();
  }

  // Panning redraws at most once per animation frame, so dragging stays smooth even when a frame is slow.
  let drawQueued = false;
  function requestDraw() { if (drawQueued) return; drawQueued = true; requestAnimationFrame(() => { drawQueued = false; draw(); }); }
  function pan(dx, dy) { view.camX += dx; view.camY += dy; clamp(); requestDraw(); }

  const isOnScreen = (c, r) => { const [x, y] = toScreen(...world.uv(c, r)); return x > view.hw && y > view.hw && x < view.w - view.hw && y < view.h - view.hw; };
  const toScreenHex = h => toScreen(...world.uv(...h));
  return { view, resize, draw, requestDraw, pan, zoom, centerOn, screenToHex, minimapJump, isOnScreen, toScreenHex };
}
