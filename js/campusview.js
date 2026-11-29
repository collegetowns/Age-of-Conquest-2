// The campus screen: an isometric view of the campus drawn from what has been built,
// plus the Recruitment Territory, yields, capital projects, production and personnel (Civ II's city screen).
import { BUILDINGS, WONDERS } from './rules.js';
import { CIVS, UNITS, growthNeed } from './game.js';
import { tileColor } from './render.js';
import { SQ } from './world.js';
import { drawBuildingArt } from './buildingart.js';
import { drawWonderArt } from './wonderart.js';

const esc = s => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const money = v => (v < 0 ? '−' : '') + '$' + Math.abs(v).toFixed(2) + 'M';

// How each capital project looks: footprint w×d tiles, height px, color, roof, window color.
const LOOK = {
  oldmain: { w: 2, d: 1.6, h: 40, c: '#a4553a', roof: 'gable', win: '#f3e3b0' },
  library: { w: 1.8, d: 1.3, h: 34, c: '#9a8f7d', roof: 'gable', win: '#3d4f6b' },
  bursar: { w: 1.1, d: 1, h: 22, c: '#b8a07a', roof: 'flat', win: '#f3e3b0' },
  recruitoffice: { w: 1.4, d: 1, h: 26, c: '#c9b48a', roof: 'flat', win: '#f3e3b0' },
  parking: { w: 2, d: 2, h: 26, c: '#8c8c84', roof: 'flat', win: '#3a3a36' },
  quonset: { w: 2, d: 0.8, h: 6, c: '#9aa0a6', roof: 'quonset' },
  science: { w: 2, d: 1, h: 40, c: '#b87a4b', roof: 'flat', win: '#f3e3b0' },
  alumnihall: { w: 1.6, d: 1.2, h: 34, c: '#7a3b2e', roof: 'gable', win: '#f3e3b0' },
  tower: { w: 1.4, d: 1.4, h: 130, c: '#8c8c84', roof: 'flat', win: '#5b5b55' },
  finaid: { w: 1.1, d: 1, h: 26, c: '#d9cfb8', roof: 'flat', win: '#6d8fb0' },
  culture: { w: 1.5, d: 1, h: 26, c: '#c27a4a', roof: 'flat', win: '#ffe2a8' },
  techtransfer: { w: 1.5, d: 1, h: 36, c: '#6d8fb0', roof: 'flat', win: '#e8f1fa' },
  recwall: { w: 2, d: 1.4, h: 30, c: '#d0d4d9', roof: 'flat', win: '#e2b93b' },
  adjunctpool: { w: 1, d: 0.8, h: 14, c: '#a8a8a0', roof: 'flat', win: '#55554e' },
  stadium: { w: 2.2, d: 2, h: 26, c: '#c8b27a', roof: 'stadium' },
  brandoffice: { w: 1, d: 1, h: 32, c: '#e6e6e6', roof: 'flat', win: '#c94f4f' },
  intlcenter: { w: 1.5, d: 1, h: 32, c: '#5f8f7a', roof: 'flat', win: '#e8f1fa' },
  online: { w: 2, d: 1, h: 28, c: '#3d4a57', roof: 'flat', win: '#7cd67c' },
  investment: { w: 1, d: 1, h: 60, c: '#2f3b4a', roof: 'flat', win: '#8fbbe2' },
  zoom: { w: 1, d: 1, h: 22, c: '#6d8fb0', roof: 'flat', win: '#e8f1fa' },
  'w:masterplan': { w: 2.2, d: 2, h: 44, c: '#e2dccb', roof: 'dome', win: '#6b5a48' },
  'w:gothicquad': { w: 2.2, d: 2.2, h: 46, c: '#857b6c', roof: 'spire', win: '#3d4f6b' },
  'w:commonapp': { w: 2, d: 1.4, h: 40, c: '#e6e6e6', roof: 'flat', win: '#2f6aa3' },
  'w:lazyriver': { w: 2.2, d: 2.2, h: 0, c: '#3b9ad6', roof: 'river' },
  'w:starchitect': { w: 2.2, d: 2, h: 70, c: '#b9c4cf', roof: 'wavy', win: '#2f3b4a' },
  'w:bigendowment': { w: 1.6, d: 1.6, h: 110, c: '#1f2a36', roof: 'flat', win: '#e2b93b' },
  gradschool: { w: 2, d: 1.6, h: 48, c: '#5a5f7a', roof: 'gable', win: '#f3e3b0' },
  clearance: { w: 2, d: 1.6, h: 34, c: '#c9b48a', roof: 'flat', win: '#f3e3b0' },
  innovation: { w: 1.8, d: 1.6, h: 70, c: '#7fb3e6', roof: 'flat', win: '#e8f4ff' },
  luxapts: { w: 2.1, d: 1.6, h: 58, c: '#e9e2cf', roof: 'flat', win: '#4d6a8a' },
  branchabroad: { w: 1.6, d: 1.6, h: 26, c: '#f4efe0', roof: 'dome', win: '#4d6a8a' },
  'w:researchtriangle': { w: 2.2, d: 2, h: 32, c: '#e6e8ec', roof: 'flat', win: '#4d6a8a' },
  'w:regionalhub': { w: 2.2, d: 1.6, h: 46, c: '#c9c2b0', roof: 'flat', win: '#4d5966' },
  'w:legacygate': { w: 2, d: 0.8, h: 34, c: '#8b3a2b', roof: 'gable', win: '#1e1e22' },
  'w:transferpipeline': { w: 2, d: 1.2, h: 24, c: '#f2b705', roof: 'flat', win: '#cfe8fa' },
  'w:megastadium': { w: 2.4, d: 2.4, h: 34, c: '#9aa0a8', roof: 'stadium' },
  'w:extension': { w: 2, d: 1.4, h: 30, c: '#a8322a', roof: 'gable', win: '#f4f0e6' },
  'w:grotto': { w: 1.6, d: 1.4, h: 24, c: '#7d7468', roof: 'dome', win: '#ffd24a' },
  'w:homecomingyard': { w: 2.2, d: 2.2, h: 0, c: '#4f8a3a', roof: 'river' },
  'w:prayertower': { w: 1, d: 1, h: 120, c: '#d8dde3', roof: 'spire', win: '#3d6fb0' },
  'w:accelerator': { w: 2.2, d: 2, h: 30, c: '#e6e8ec', roof: 'dome', win: '#4d6a8a' },
  'w:serverfarm': { w: 2.2, d: 1.6, h: 26, c: '#2b3240', roof: 'flat', win: '#4ade80' },
  'w:callcenter': { w: 2, d: 1.4, h: 30, c: '#d9d4c7', roof: 'flat', win: '#c8102e' },
  'w:secretsociety': { w: 1.4, d: 1.4, h: 36, c: '#4a4640', roof: 'gable', win: '#4a4640' }
};
const OLD_MAIN_BY_CIV = { directional: 'Normal Hall', ivy: 'Old Hall', cc: 'Main Building', ff: 'Old Main', uc: 'Founders Hall', landgrant: 'Old Main', catholic: 'Founders Hall', hbcu: 'Founders Hall', protestant: 'Chapel Hall', tech: 'Machine Shop Hall', online: 'Administration Building', forprofit: 'Strip Mall Suite', darkacademia: 'The Old Library', ivyplus: 'Old Hall' };
const oldMain = civ => OLD_MAIN_BY_CIV[civ] || 'Old Main';

export function drawCampus(canvas, cp, game, hover = null) { // hover: the building id the player is pointing at (outlined and named)
  // the campus grows with its buildings: four quadrants of k x k building slots around the walkways (k = 2 is the
  // standard 11 x 11 campus); a bigger campus is drawn at the usual size and shrunk to fit the frame
  const need = 1 + cp.buildings.filter(b => b !== 'parking').length;
  const k = Math.max(2, Math.ceil(Math.sqrt(need / 4))), Q = Math.ceil(2.3 * k + 0.2), N = 2 * Q + 1, f = N / 11;
  const mainCtx = canvas.getContext('2d'), W0 = canvas.width, H0 = canvas.height;
  const work = f > 1 ? Object.assign(document.createElement('canvas'), { width: Math.round(W0 * f), height: Math.round(H0 * f) }) : canvas;
  let ctx = work.getContext('2d');
  const W = work.width, Hh = work.height, TW = Math.min(56, W / 11.4), TH = TW / 2;
  const OX = W / 2, OY = Math.max(90, Hh - N * TH - 24);
  const P = (x, y, z = 0) => [OX + (x - y) * TW / 2, OY + (x + y) * TH / 2 - z];
  const poly = (pts, fill) => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); };
  const shade = (hex, f) => { const n = parseInt(hex.slice(1), 16); const c = v => Math.max(0, Math.min(255, Math.round(v * f))).toString(16).padStart(2, '0'); return '#' + c(n >> 16) + c((n >> 8) & 255) + c(n & 255); };
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const civColor = CIVS[cp.civ].color;
  const hash = i => { let h = (cp.id * 374761393 + i * 668265263) ^ 0x5bd1e995; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

  ctx.fillStyle = '#4f6b3a'; ctx.fillRect(0, 0, W, Hh);
  // ground tiles
  const hasParking = cp.buildings.includes('parking');
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    let bg = (x + y) % 2 ? '#7fae55' : '#78a64f';
    if (x === Q || y === Q) bg = '#d8cfb4';
    if (hasParking && x >= N - 3 && y >= N - 3) bg = (x + y) % 2 ? '#5f646a' : '#666b71';
    poly([P(x, y), P(x + 1, y), P(x + 1, y + 1), P(x, y + 1)], bg);
  }
  // slots: four quadrants around the walkways, inner slots first
  const quads = [[0, 0], [Q + 1, 0], [0, Q + 1], [Q + 1, Q + 1]], slots = [];
  quads.forEach(([qx, qy], qi) => { for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) slots.push([qx + 0.3 + 2.3 * i, qy + 0.3 + 2.3 * j, qi]); });
  const mid = Q + 0.5; // inner slots (nearest the crossing walkways) fill first, going round the quadrants
  slots.sort((a, b) => (Math.max(Math.abs(a[0] + 1.1 - mid), Math.abs(a[1] + 1.1 - mid)) - Math.max(Math.abs(b[0] + 1.1 - mid), Math.abs(b[1] + 1.1 - mid))) || (Math.hypot(a[0] + 1.1 - mid, a[1] + 1.1 - mid) - Math.hypot(b[0] + 1.1 - mid, b[1] + 1.1 - mid)) || a[2] - b[2]);
  const items = [];
  const list = ['oldmain', ...cp.buildings.filter(b => b !== 'parking')];
  list.forEach((b, i) => { const look = LOOK[b]; if (!look || i >= slots.length) return; const [sx, sy] = slots[i]; items.push({ b, look, x: sx + (2.2 - look.w) / 2, y: sy + (2.2 - look.d) / 2 }); });
  if (hasParking) items.push({ b: 'parking', look: LOOK.parking, x: N - 2.6, y: N - 4.9 });
  // trees in empty slots
  slots.slice(list.length).forEach(([sx, sy], i) => { if (hasParking && sx >= Q + 1 && sy >= Q + 1) return; items.push({ tree: true, x: sx + 1.1, y: sy + 1.1, r: 0.7 + hash(i) * 0.4 }); if (hash(i + 50) > 0.4) items.push({ tree: true, x: sx + 0.4, y: sy + 1.7, r: 0.55 }); });
  // students on the walkways
  const nDots = Math.min(40, cp.size * 3);
  for (let i = 0; i < nDots; i++) {
    const onX = hash(i + 100) > 0.5, t = hash(i + 200) * N, o = Q + 0.15 + hash(i + 300) * 0.7;
    items.push({ person: true, x: onX ? t : o, y: onX ? o : t, c: hash(i + 400) < 0.7 ? '#2f6db3' : '#d18a2c' });
  }
  items.sort((a, b) => (a.x + (a.look ? a.look.w : 0) + a.y + (a.look ? a.look.d : 0)) - (b.x + (b.look ? b.look.w : 0) + b.y + (b.look ? b.look.d : 0)));
  const labels = [], hits = [];
  items.forEach(it => {
    if (it.tree) { const [px, py] = P(it.x, it.y); ctx.fillStyle = '#5a3d24'; ctx.fillRect(px - 2, py - 10, 4, 10); ctx.beginPath(); ctx.arc(px, py - 20 * it.r - 8, 12 * it.r + 4, 0, Math.PI * 2); ctx.fillStyle = '#2f5d2c'; ctx.fill(); ctx.beginPath(); ctx.arc(px - 3, py - 20 * it.r - 11, 6 * it.r + 2, 0, Math.PI * 2); ctx.fillStyle = '#3f7a37'; ctx.fill(); return; }
    if (it.person) { const [px, py] = P(it.x, it.y); ctx.fillStyle = it.c; ctx.fillRect(px - 2, py - 8, 4, 8); ctx.fillStyle = '#e2b48c'; ctx.fillRect(px - 2, py - 11, 4, 3); return; }
    const { look: L, x, y, b } = it, h = L.h;
    const A = P(x, y), B = P(x + L.w, y), C = P(x + L.w, y + L.d), D = P(x, y + L.d);
    const up = (p, z) => [p[0], p[1] - z];
    const col = b === 'oldmain' && cp.civ === 'ivy' ? '#8f8576' : L.c;
    if (L.roof === 'river') {
      poly([A, B, C, D], '#c9d6a3');
      for (let k = 0; k < 4; k++) { const t0 = 0.1 + k * 0.2; poly([lerp(A, D, t0), lerp(B, C, t0), lerp(B, C, t0 + 0.12), lerp(A, D, t0 + 0.12)], k % 2 ? '#3b9ad6' : '#5fb3e6'); }
      labels.push([b, b.startsWith('w:') ? WONDERS[b.slice(2)].name : WONDERS.lazyriver.name, (A[0] + C[0]) / 2, (A[1] + C[1]) / 2 - 10]); hits.push({ b, pts: [A, B, C, D] }); return;
    }
    if (L.roof === 'stadium') {
      poly([D, C, up(C, h), up(D, h)], col); poly([C, B, up(B, h), up(C, h)], shade(col, 0.8));
      poly([up(A, h), up(B, h), up(C, h), up(D, h)], shade(col, 1.1));
      const m = 0.25; poly([up(P(x + m, y + m), h), up(P(x + L.w - m, y + m), h), up(P(x + L.w - m, y + L.d - m), h), up(P(x + m, y + L.d - m), h)], '#3f8f3f');
      labels.push([b, b.startsWith('w:') ? WONDERS[b.slice(2)].name : BUILDINGS.stadium.name, (A[0] + C[0]) / 2, A[1] - h - 8]); hits.push({ b, pts: [D, C, B, up(B, h), up(A, h), up(D, h)] }); return;
    }
    poly([D, C, up(C, h), up(D, h)], col);
    poly([C, B, up(B, h), up(C, h)], shade(col, 0.78));
    if (L.win) {
      for (let z = 6; z + 6 < h - 2; z += 13) {
        const nL = Math.max(2, Math.round(L.w * 3)), nR = Math.max(2, Math.round(L.d * 3));
        for (let i = 0; i < nL; i++) { const a = lerp(D, C, (i + 0.25) / nL), bb = lerp(D, C, (i + 0.7) / nL); poly([up(a, z), up(bb, z), up(bb, z + 6), up(a, z + 6)], L.win); }
        for (let i = 0; i < nR; i++) { const a = lerp(C, B, (i + 0.25) / nR), bb = lerp(C, B, (i + 0.7) / nR); poly([up(a, z), up(bb, z), up(bb, z + 6), up(a, z + 6)], shade(L.win, 0.8)); }
      }
    }
    let top = h;
    if (L.roof === 'flat') poly([up(A, h), up(B, h), up(C, h), up(D, h)], shade(col, 1.12));
    if (['gable', 'quonset', 'spire', 'dome', 'wavy'].includes(L.roof)) {
      const rh = L.roof === 'quonset' ? 12 : L.roof === 'dome' ? 0 : Math.max(14, L.d * 14);
      if (L.roof === 'dome' || L.roof === 'wavy') {
        poly([up(A, h), up(B, h), up(C, h), up(D, h)], shade(col, 1.12));
        const [cx, cy] = up(P(x + L.w / 2, y + L.d / 2), h);
        ctx.beginPath(); ctx.ellipse(cx, cy, TW * 0.55, TW * (L.roof === 'dome' ? 0.45 : 0.2), 0, Math.PI, 0); ctx.fillStyle = L.roof === 'dome' ? '#c9c2ad' : '#dfe6ee'; ctx.fill();
        top = h + TW * 0.45;
      } else {
        const r1 = up(P(x, y + L.d / 2), h + rh), r2 = up(P(x + L.w, y + L.d / 2), h + rh);
        const rc = L.roof === 'quonset' ? '#b4b9be' : b === 'oldmain' ? shade(civColor, 0.9) : '#5a3a2a';
        poly([up(A, h), up(B, h), r2, r1], shade(rc, 0.85));
        poly([up(C, h), up(B, h), r2], shade(col, 0.78));
        poly([up(D, h), up(C, h), r2, r1], rc);
        top = h + rh;
        if (L.roof === 'spire' || (b === 'oldmain' && cp.civ === 'ivy')) {
          const sx = x + L.w - 0.6, sy = y + L.d / 2 - 0.3, s = 0.6, H2 = 40;
          const a = P(sx, sy), bb = P(sx + s, sy), c = P(sx + s, sy + s), d = P(sx, sy + s);
          poly([d, c, up(c, h + H2), up(d, h + H2)], col); poly([c, bb, up(bb, h + H2), up(c, h + H2)], shade(col, 0.78));
          const apex = up(P(sx + s / 2, sy + s / 2), h + H2 + 44);
          poly([up(d, h + H2), up(c, h + H2), apex], '#5e564a'); poly([up(c, h + H2), up(bb, h + H2), apex], '#4a443a');
          top = h + H2 + 44;
        }
      }
    }
    const name = b === 'oldmain' ? oldMain(cp.civ) : b.startsWith('w:') ? WONDERS[b.slice(2)].name : BUILDINGS[b].name;
    labels.push([b, name, (A[0] + C[0]) / 2, (A[1] + C[1]) / 2 - top - 6]);
    const midTop = up(P(x + L.w / 2, y + L.d / 2), top);
    hits.push({ b, pts: [D, C, B, up(B, h), up(A, h), midTop, up(D, h)].map(p => p) });
  });
  if (f > 1) { // shrink the big campus into the frame; outlines and names are drawn on top at full size
    mainCtx.fillStyle = '#4f6b3a'; mainCtx.fillRect(0, 0, W0, H0); mainCtx.drawImage(work, 0, 0, W0, H0); ctx = mainCtx;
    hits.forEach(h => { h.pts = h.pts.map(([px, py]) => [px / f, py / f]); });
    labels.forEach(l => { l[2] /= f; l[3] /= f; });
  }
  // the building being pointed at: a gold outline and its name (names show only on hover, so a crowded campus stays readable)
  const hit = hits.filter(h => h.b === hover).pop();
  if (hit) {
    ctx.beginPath(); hit.pts.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.closePath();
    ctx.fillStyle = 'rgba(255,230,120,.28)'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#f2c230'; ctx.stroke();
  }
  canvas._bpick = (mx, my) => { // which building is under the pointer (canvas pixels): the front-most one
    const inside = (pts) => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > my) !== (yj > my) && mx < (xj - xi) * (my - yi) / (yj - yi) + xi) c = !c; } return c; };
    for (let i = hits.length - 1; i >= 0; i--) if (inside(hits[i].pts)) return hits[i].b;
    return null;
  };
  ctx.font = '13px Versa, Tahoma, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
  labels.filter(l => l[0] === hover).map(l => l.slice(1)).forEach(([t, x, y]) => {
    const w = ctx.measureText(t).width;
    ctx.fillStyle = 'rgba(0,0,0,.62)'; ctx.fillRect(Math.round(x - w / 2 - 5), Math.round(y - 16), Math.round(w + 10), 17);
    ctx.fillStyle = '#fff'; ctx.fillText(t, Math.round(x), Math.round(y));
  });
}

function drawArea(canvas, cp, game, sprites) {
  const ctx = canvas.getContext('2d'), world = game.world;
  const tiles = game.area(cp), rad = game.campusRadius(cp);
  const hw = Math.min(54, canvas.width / (rad * 2 + 1.6));
  canvas._pick = (mx, my) => { // which area tile is under the pointer (canvas pixels)
    const [u0, v0] = world.uv(...cp.hex); let best = null, bd = 1e9;
    tiles.forEach(([c, r]) => { const [u, v] = world.uv(c, r); const x = canvas.width / 2 + (u - u0) * hw, y = canvas.height / 2 + (v - v0) * hw; const d = (x - mx) ** 2 + (y - my) ** 2; if (d < bd) { bd = d; best = [c, r]; } });
    return bd < hw * hw * 0.35 ? best : null;
  };
  ctx.fillStyle = '#0b0b0b'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingEnabled = false;
  const [u0, v0] = world.uv(...cp.hex);
  const worked = new Set((cp._worked || []).map(h => h.join(',')));
  tiles.forEach(([c, r]) => {
    const [u, v] = world.uv(c, r);
    const x = canvas.width / 2 + (u - u0) * hw, y = canvas.height / 2 + (v - v0) * hw;
    const R = hw / Math.sqrt(3);
    ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = Math.PI / 180 * (60 * i - 30); ctx[i ? 'lineTo' : 'moveTo'](x + R * Math.cos(a), y + R * Math.sin(a)); } ctx.closePath();
    ctx.fillStyle = tileColor(world, c, r); ctx.fill();
    const isCenter = c === cp.hex[0] && r === cp.hex[1];
    if (isCenter) { ctx.fillStyle = CIVS[cp.civ].color; ctx.fill(); ctx.drawImage(sprites.get('campus', CIVS[cp.civ].color), x - 16, y - 18, 32, 32); return; }
    ctx.strokeStyle = worked.has(c + ',' + r) ? '#fff' : 'rgba(0,0,0,.35)'; ctx.lineWidth = worked.has(c + ',' + r) ? 2 : 1; ctx.stroke();
    if (!worked.has(c + ',' + r)) { ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fill(); }
    // labels alternate up and down by column so neighbors in a row don't run together; on a crowded
    // (large) area only the worked tiles are labeled, and pointing at any tile shows its numbers below the map
    if (hw < 40 && !worked.has(c + ',' + r)) return;
    const y2 = game.tileYield(c, r), t = `${y2.s}·${y2.g}·${y2.d}`;
    const fs = hw < 36 ? 10 : 11, ly = y + (c % 2 ? hw * 0.26 : -hw * 0.26);
    ctx.font = `bold ${fs}px Tahoma, sans-serif`; const w = ctx.measureText(t).width;
    ctx.fillStyle = 'rgba(0,0,0,.72)'; ctx.fillRect(x - w / 2 - 2, ly - fs / 2 - 1, w + 4, fs + 2);
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(t, x, ly);
  });
}

export function openCampusScreen({ host, cp, game, sprites, onChange, onClose, onSwitch, onActivate, onPick, onHire, startPicking }) {
  const civ = game.state.civs[cp.civ];
  let picking = startPicking || false; // false | 'capital' | 'personnel'
  const statusOf = u => u.task === 'landscape' ? 'Landscaping' : u.task === 'road' ? 'Building a road' : u.goal ? 'On a Go To' : u.sentry ? 'Holding office hours' : u.moves > 0 ? 'Ready for orders' : 'Done this turn';
  function render() {
    const y = game.campusYield(cp), need = growthNeed(cp.size), cap = game.campusCap(cp);
    const econ = game.civEconomy(cp.civ), pc = econ.perCampus.find(p => p.cp === cp);
    const aid = Math.round(pc.rev * econ.aidShare * 0.6), melt = game.summerMelt(cp), surplus = y.s - cp.size * 2 + aid - melt;
    const info = game.buildInfo(cp), opts = game.buildOptions(cp), buy = game.buyPrice(cp);
    const turns = y.g > 0 ? Math.ceil(Math.max(0, info.cost - cp.store) / y.g) : '—';
    const units = game.unitsAt(...cp.hex);
    const mood = game.moodOf(cp);
    const commuters = (cp._worked || []).filter(h => ['C', 'S'].includes(game.world.devAt(...h))).length;
    const comShare = Math.round(commuters / Math.max(1, (cp._worked || []).length) * 100);
    const groups = { building: 'Capital projects', wonder: 'Wonders of Higher Ed', campaign: 'Nothing to build' };
    host.innerHTML = `
    <div class="cs" role="dialog" aria-label="${esc(cp.name)}">
      <header class="titlebar" style="background:${CIVS[cp.civ].color}">
        <span class="title">${esc(cp.name)}${game.longName(cp) ? `<span class="long-name"> · ${esc(game.longName(cp))}</span>` : ''}</span>
        <span class="title-info">${esc(CIVS[cp.civ].name)} · ${game.campusType(cp)} · size ${cp.size} of ${cap >= 99 ? 'no cap' : cap} · ${game.state.year}</span>
        <span class="cs-nav"><button class="btn small" data-cs="prev" aria-label="Previous campus">◀</button><button class="btn small" data-cs="next" aria-label="Next campus">▶</button><button class="btn small" data-cs="close">Close <kbd>Esc</kbd></button></span>
      </header>
      <div class="cs-grid">
        <section class="panel cs-area"><div class="wtitle">Recruitment Territory</div><canvas id="cs-area" width="300" height="250"></canvas>
          <div class="small muted pad" id="cs-area-tip">Bright outlines are worked tiles (Students·Funding·Philanthropy). Radius ${game.campusRadius(cp)}. Point at a tile for its numbers.</div></section>
        <section class="panel cs-view"><div class="cs-iso-wrap"><canvas id="cs-iso" width="660" height="440" aria-label="Isometric view of the campus"></canvas>
          <div class="cs-iso-cap" id="cs-iso-cap" hidden></div><div class="cs-iso-hint">Point at a building to see what it is</div></div>
          <div class="cs-students"><b>Students</b> ${(cp.size * 250).toLocaleString()} <span class="sw" style="background:#2f6db3"></span>Residential ${100 - comShare}% <span class="sw" style="background:#d18a2c"></span>Commuters ${comShare}%
            <span class="sw" style="background:#c8102e"></span>Unhappy ${mood.unhappy} of ${cp.size} (content up to ${mood.content})
            ${mood.protest ? '<b class="warn">PROTEST: no growth or building</b>' : mood.homecoming ? '<b style="color:#1d6b2a">Homecoming Week: +3 growth</b>' : ''}</div></section>
        <section class="panel"><div class="wtitle">Per turn</div><div class="pad">
          <div class="bar-label"><span>Students</span><span>${y.s} − ${cp.size * 2} upkeep${aid ? ` + ${aid} aid` : ''}${melt ? ` − ${melt} summer melt` : ''} = <b>${surplus >= 0 ? '+' : ''}${surplus}</b></span></div>
          <div class="bar"><i style="width:${Math.min(100, Math.max(0, cp.growth) / need * 100)}%;background:#4f8a3c"></i></div>
          <div class="small muted">${cp.size >= cap ? (cap >= 16 ? 'Full. A Parking Structure lifts the cap.' : game.campusType(cp) === 'College Town' ? 'College Towns stop at size 12.' : "Full. Build a Bursar's Office, then a Recruitment Office.") : `Grows in ${surplus > 0 ? Math.ceil((need - Math.max(0, cp.growth)) / surplus) : '—'} turns`}</div>
          <div class="kv"><span>Funding</span><b>${y.g}</b></div>
          <div class="kv"><span>Philanthropy</span><b>${y.d}</b></div>
          <div class="kv"><span>Revenue (Philanthropy + size)</span><b>${pc.rev}</b></div>
          <div class="kv"><span>Research</span><b>${y.research ? '+' + y.research : '0'}</b></div>
          <div class="kv"><span>Prestige</span><b>${y.prestige ? (y.prestige > 0 ? '+' : '') + y.prestige : '0'}</b></div>
        </div></section>
        <section class="panel cs-scroll"><div class="wtitle">Capital projects</div><div class="pad list">
          <div class="row" data-bhover="oldmain"><span>${oldMain(cp.civ)}</span><span class="muted">—</span></div>
          ${cp.buildings.map(b => b.startsWith('w:') ? `<div class="row" data-bhover="${b}"><span><canvas class="cs-wart small" data-wart="${b.slice(2)}"></canvas><b>${esc(WONDERS[b.slice(2)].name)}</b> (Wonder)</span><span class="muted">—</span></div>` : `<div class="row" data-bhover="${b}"><span title="${esc(BUILDINGS[b].about)}"><canvas class="cs-bart small" data-bart="${b}"></canvas>${esc(BUILDINGS[b].name)}</span><span class="muted">${money(BUILDINGS[b].upkeep)}</span>${cp.civ === game.state.player ? `<button class="btn tiny" data-sell="${b}">Sell</button>` : ''}</div>`).join('')}
        </div></section>
        <div class="cs-mid"><section class="panel"><div class="wtitle">Capital project</div><div class="pad">
          ${info.kind === 'campaign' ? `<div class="build-name">Capital Campaign</div><div class="small">${y.g} Funding a turn goes to the endowment (+${money(y.g * 0.01)}).</div>`
          : `<div class="build-name">${esc(info.name)} <span class="muted small">(${info.kind === 'wonder' ? 'Wonder' : 'improvement'})</span></div>
          <div class="bar-label"><span>${cp.store} of ${info.cost} Funding</span><span>${turns === 1 ? '1 turn' : turns + ' turns'}</span></div>
          <div class="bar"><i style="width:${Math.min(100, cp.store / info.cost * 100)}%;background:${CIVS[cp.civ].color}"></i></div>`}
          <div class="small muted" id="cs-about">${esc((opts.find(o => o.key === cp.build) || {}).about || '')}</div>
          <div class="orders"><button class="btn" id="cs-change">Change capital project…</button>${buy > 0 ? `<button class="btn" id="cs-buy" ${civ.treasury >= buy ? '' : 'disabled'}>Buy now for ${money(buy)}</button>` : ''}</div>
        </div></section>
        <section class="panel"><div class="wtitle">Personnel</div><div class="pad">
          ${cp.hired === game.state.turn
            ? `<div class="build-name">Waiting for HR paperwork to clear…</div><div class="small">${cp.pendingHire && UNITS[cp.pendingHire] ? `Your new ${esc(UNITS[cp.pendingHire].name)} reports for work next turn.` : 'Your new hire reports for work next turn.'} You can hire again next turn.</div>`
            : `<div class="build-name">Ready to hire</div><div class="small">One hire a turn at each campus, paid from the endowment. New hires report for work next turn, once HR paperwork clears.</div>`}
          <div class="orders"><button class="btn" id="cs-hire" ${cp.hired === game.state.turn ? 'disabled' : ''}>Hire personnel…</button></div>
          <div class="small muted">Endowment ${money(civ.treasury)}</div>
          <div class="small muted">Campus Security: Retention Power <b>${game.campusSecurity(cp)}</b> (grows with size and capital projects).</div>
        </div></section></div>
        <section class="panel cs-oncampus"><div class="wtitle">On campus</div><div class="pad list">
          ${units.length ? units.map((u, i) => { const t = UNITS[u.type]; return `<div class="cs-unit"><canvas class="cs-ico" data-ico="${t.sprite}" width="28" height="28"></canvas>
            <div class="cs-utext"><b>${esc(t.name)}</b> <span class="muted small" title="Recruitment Power · Retention Power · Moves">Recruit ${t.attack} · Retain ${t.defense} · Moves ${t.moves}</span><div class="small muted">${statusOf(u)}</div></div>
            ${onActivate ? `<button class="btn small" data-act-unit="${i}" title="Close the campus screen and give this staffer orders">Activate</button>` : ''}</div>`; }).join('') : '<div class="muted">No personnel here. Campus Security still defends it.</div>'}
          <div class="small muted" style="margin-top:8px">Every size uses 2 Students a turn. Financial Aid (in the budget) adds growth and keeps students content. Campus Security defends every campus; personnel holding office hours add to it.</div>
          <div class="small warn" id="cs-msg"></div>
        </div></section>
      </div>
      ${picking ? `<div class="cs-pick" role="dialog" aria-label="${picking === 'personnel' ? 'Hire personnel' : 'Change capital project'}"><div class="wtitle cs-tabs"><button class="cs-tab${picking === 'capital' ? ' on' : ''}" data-pickmode="capital">Capital projects</button><button class="cs-tab${picking === 'personnel' ? ' on' : ''}" data-pickmode="personnel">Personnel</button></div><div class="cs-pick-body">
        ${picking === 'capital' ? `<p class="small muted">Capital projects are built with this campus's Funding (${y.g} a turn).</p>` + Object.entries(groups).map(([k, label]) => { const os = opts.filter(o => o.kind === k); return os.length ? `<h4>${label}</h4>${os.map(o => { const turnsTo = y.g > 0 ? Math.ceil(o.cost / y.g) : '—';
          return `<button class="cs-opt${o.key === cp.build ? ' on' : ''}" data-pick="${o.key}">
            ${k === 'building' ? `<canvas class="cs-bart" data-bart="${o.key.slice(2)}"></canvas>` : k === 'wonder' ? `<canvas class="cs-wart" data-wart="${o.key.slice(2)}"></canvas>` : `<span class="cs-glyph ${k}">$</span>`}
            <span class="cs-otext"><b>${esc(o.name)}</b> <span class="muted small">${k === 'campaign' ? `+${money(y.g * 0.01)} a turn` : `${o.cost} Funding · ${turnsTo} turn${turnsTo === 1 ? '' : 's'}${o.upkeep ? ` · ${money(o.upkeep)}/turn upkeep` : ''}`}</span><span class="small">${esc(o.about || '')}</span></span></button>`; }).join('')}` : ''; }).join('')
        : `<p class="small muted">Hire one person or team a turn at each campus. They're paid from the endowment (${money(civ.treasury)}) and report for work next turn, once HR paperwork clears.${cp.hired === game.state.turn ? ' <b>This campus has already hired someone this turn.</b>' : ''}</p>` + game.personnelOptions(cp).map(o => { const chk = game.canHire(cp, o.id);
          return `<button class="cs-opt" data-hire="${o.id}" ${chk.ok ? '' : `disabled title="${esc(chk.why)}"`}>
            <canvas class="cs-ico" data-ico="${o.unit.sprite}" width="28" height="28"></canvas>
            <span class="cs-otext"><b>${esc(o.name)}</b> <span class="muted small">${money(o.cost)} · Recruitment Power ${o.unit.attack} · Retention Power ${o.unit.defense} · Moves ${o.unit.moves}</span><span class="small">${esc(o.about || '')}</span>${chk.ok ? '' : `<span class="small warn">${esc(chk.why)}</span>`}</span></button>`; }).join('')}
        ${(() => { const no = game.barredOptions ? game.barredOptions(cp).filter(o => o.kind === (picking === 'capital' ? 'building' : 'unit')) : []; return no.length ? `<h4>Not for ${esc(CIVS[cp.civ].label || CIVS[cp.civ].name)}</h4>${no.map(o => `<div class="cs-opt barred">${o.kind === 'building' ? `<canvas class="cs-bart" data-bart="${o.key.slice(2)}"></canvas>` : `<canvas class="cs-ico" data-ico="${UNITS[o.key.slice(2)].sprite}" width="28" height="28"></canvas>`}<span class="cs-otext"><b>${esc(o.name)}</b><span class="small">${esc(o.why)}</span></span></div>`).join('')}` : ''; })()}
        </div><div class="dbtns"><button class="btn" id="cs-pick-cancel">Cancel</button></div></div>` : ''}
    </div>`;
    host.querySelectorAll('canvas[data-bart]').forEach(c => drawBuildingArt(c, c.dataset.bart));
    host.querySelectorAll('canvas[data-wart]').forEach(c => drawWonderArt(c, c.dataset.wart));
    host.querySelectorAll('canvas[data-ico]').forEach(c => { const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.fillStyle = '#ece7d6'; g.fillRect(0, 0, 28, 28); g.drawImage(sprites.get(c.dataset.ico, CIVS[cp.civ].color), 0, 0, 28, 28); });
    host.querySelector('#cs-change').addEventListener('click', () => { picking = 'capital'; render(); host.querySelector('.cs-opt.on')?.scrollIntoView({ block: 'center' }); });
    host.querySelector('#cs-hire').addEventListener('click', () => { picking = 'personnel'; render(); });
    host.querySelectorAll('[data-tab]').forEach(b => b.addEventListener('click', () => { picking = b.dataset.tab; render(); }));
    host.querySelectorAll('[data-pickmode]').forEach(b => b.addEventListener('click', () => { picking = b.dataset.pickmode; render(); }));
    host.querySelectorAll('[data-hire]').forEach(b => b.addEventListener('click', () => { const r = game.hire(cp, b.dataset.hire); picking = false; onChange(); render(); if (onHire) onHire(cp, r); }));
    host.querySelector('#cs-pick-cancel')?.addEventListener('click', () => { picking = false; render(); });
    host.querySelectorAll('[data-pick]').forEach(b => b.addEventListener('click', () => { cp.build = b.dataset.pick; picking = false; onChange(); render(); if (onPick) onPick(cp, cp.build); }));
    host.querySelectorAll('[data-act-unit]').forEach(b => b.addEventListener('click', () => onActivate(units[+b.dataset.actUnit])));
    const iso = host.querySelector('#cs-iso'), isoCap = host.querySelector('#cs-iso-cap');
    const about = b => b === 'oldmain' ? `<b>${esc(oldMain(cp.civ))}</b>: the original building, where it all started.` : b.startsWith('w:') ? `<b>${esc(WONDERS[b.slice(2)].name)}</b> (Wonder of Higher Ed): ${esc(WONDERS[b.slice(2)].about)}` : `<b>${esc(BUILDINGS[b].name)}</b>: ${esc(BUILDINGS[b].about)}`;
    let hovered = null;
    const setHover = b => { // the same building lights up in the picture and in the list
      if (b === hovered) return; hovered = b; drawCampus(iso, cp, game, b);
      host.querySelectorAll('[data-bhover]').forEach(r => r.classList.toggle('hl', r.dataset.bhover === b));
      isoCap.innerHTML = b ? about(b) : ''; isoCap.hidden = !b;
    };
    drawCampus(iso, cp, game);
    iso.addEventListener('pointermove', e => { const rc = iso.getBoundingClientRect(), k = Math.min(rc.width / iso.width, rc.height / iso.height), ox = (rc.width - iso.width * k) / 2, oy = (rc.height - iso.height * k) / 2; // the picture is letterboxed (object-fit: contain)
      setHover(iso._bpick ? iso._bpick((e.clientX - rc.left - ox) / k, (e.clientY - rc.top - oy) / k) : null); iso.style.cursor = hovered ? 'help' : ''; });
    iso.addEventListener('pointerleave', () => setHover(null));
    host.querySelectorAll('[data-bhover]').forEach(r => { r.addEventListener('pointerenter', () => setHover(r.dataset.bhover)); r.addEventListener('pointerleave', () => setHover(null)); });
    const areaCv = host.querySelector('#cs-area'), areaTip = host.querySelector('#cs-area-tip'), areaTip0 = areaTip.innerHTML;
    drawArea(areaCv, cp, game, sprites);
    areaCv.addEventListener('pointermove', e => {
      const rc = areaCv.getBoundingClientRect(), h = areaCv._pick((e.clientX - rc.left) * areaCv.width / rc.width, (e.clientY - rc.top) * areaCv.height / rc.height);
      if (!h) { areaTip.innerHTML = areaTip0; return; }
      const t = game.tileYield(...h), isWorked = (cp._worked || []).some(w => w[0] === h[0] && w[1] === h[1]);
      areaTip.innerHTML = `<b>${t.s} Students · ${t.g} Funding · ${t.d} Philanthropy</b>${h[0] === cp.hex[0] && h[1] === cp.hex[1] ? ' (campus)' : isWorked ? ' (worked)' : ' (not worked)'}`;
    });
    areaCv.addEventListener('pointerleave', () => { areaTip.innerHTML = areaTip0; });
    host.querySelector('[data-cs="close"]').addEventListener('click', onClose);
    host.querySelector('[data-cs="prev"]').addEventListener('click', () => onSwitch(-1));
    host.querySelector('[data-cs="next"]').addEventListener('click', () => onSwitch(1));
    host.querySelector('#cs-buy')?.addEventListener('click', () => { const p = game.buyPrice(cp); if (civ.treasury >= p) { civ.treasury = +(civ.treasury - p).toFixed(2); cp.store = game.buildInfo(cp).cost; onChange(); render(); } });
    host.querySelectorAll('[data-sell]').forEach(b => b.addEventListener('click', () => { const r = game.sellBuilding(cp, b.dataset.sell); if (r && r.blocked) { const m = host.querySelector('#cs-msg'); if (m) m.textContent = r.blocked; return; } onChange(); render(); }));
  }
  render();
  return { render };
}
