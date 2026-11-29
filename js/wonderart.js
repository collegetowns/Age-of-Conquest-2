// Pixel-art pictures for the Wonder bulletin (Civ II shows a picture when a Wonder is built).
// Drawn at 160x90 and scaled up with crisp pixels. Every picture is original, built from simple shapes.
const W = 160, H = 90;

function ctxOf(canvas) {
  canvas.width = W; canvas.height = H;
  const g = canvas.getContext('2d'); g.imageSmoothingEnabled = false;
  return g;
}
const R = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
const poly = (g, c, pts) => { g.fillStyle = c; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };
const line = (g, c, w, pts) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
const circ = (g, c, x, y, r) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); };
const windows = (g, c, x, y, cols, rows, dx, dy, w = 2, h = 3) => { for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) R(g, c, x + i * dx, y + j * dy, w, h); };
function sky(g, top = '#5aa0e0', bottom = '#bfe0f5', ground = '#4f8a3a', gy = 68) {
  for (let y = 0; y < gy; y++) { const t = y / gy; R(g, mix(top, bottom, t), 0, y, W, 1); }
  R(g, ground, 0, gy, W, H - gy); R(g, shade(ground, -18), 0, gy, W, 2);
}
function night(g, gy = 70) { for (let y = 0; y < gy; y++) R(g, mix('#0b1030', '#2a3a6a', y / gy), 0, y, W, 1); for (let i = 0; i < 40; i++) R(g, '#dfe6ff', (i * 53) % W, (i * 29) % (gy - 10), 1, 1); R(g, '#1d2a1a', 0, gy, W, H - gy); }
function hex2rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
function mix(a, b, t) { const A = hex2rgb(a), B = hex2rgb(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`; }
function shade(h, d) { const A = hex2rgb(h).map(v => Math.max(0, Math.min(255, v + d))); return `rgb(${A.join(',')})`; }
function tree(g, x, y, s = 1) { R(g, '#5a3b1e', x - 1, y - 2 * s, 2, 4 * s); circ(g, '#2f6b2a', x, y - 5 * s, 4 * s); circ(g, '#3f8a35', x - 1, y - 6 * s, 2.5 * s); }

const ART = {
  masterplan(g) {
    // a blueprint of the three tiers: a few research campuses on top, more state campuses, a wide base of community colleges
    R(g, '#1d4f91', 0, 0, W, H);
    g.globalAlpha = 0.22; for (let x = 0; x < W; x += 8) R(g, '#cfe3ff', x, 0, 1, H); for (let y = 0; y < H; y += 8) R(g, '#cfe3ff', 0, y, W, 1); g.globalAlpha = 1;
    const tiers = [[2, 14, 22, 16], [5, 42, 16, 12], [10, 66, 10, 9]]; // count, y, building w, h
    const spots = tiers.map(([n, y, w, h]) => Array.from({ length: n }, (_, i) => [Math.round(W / 2 + (i - (n - 1) / 2) * (W - 16) / Math.max(n, 3.2)), y, w, h]));
    g.strokeStyle = 'rgba(232,241,255,.55)'; g.lineWidth = 1;
    for (let t = 1; t < 3; t++) spots[t].forEach(([x2, y2]) => { const [x, y, , h] = spots[t - 1].reduce((a, b) => Math.abs(b[0] - x2) < Math.abs(a[0] - x2) ? b : a); g.beginPath(); g.moveTo(x + .5, y + h); g.lineTo(x + .5, (y + h + y2) / 2); g.lineTo(x2 + .5, (y + h + y2) / 2); g.lineTo(x2 + .5, y2); g.stroke(); });
    g.strokeStyle = '#e8f1ff';
    spots.forEach((row, t) => row.forEach(([x, y, w, h]) => {
      g.fillStyle = '#1d4f91'; g.fillRect(x - w / 2, y, w, h); g.strokeRect(x - w / 2 + .5, y + .5, w, h);
      if (t === 0) { poly(g, '#e8f1ff', [[x - w / 2 - 2, y], [x, y - 7], [x + w / 2 + 2, y]]); }
      else if (t === 1) R(g, '#e8f1ff', x - w / 2, y - 2, w, 2);
      windows(g, '#e8f1ff', x - w / 2 + 3, y + 3, Math.max(1, Math.floor((w - 4) / 5)), Math.max(1, Math.floor((h - 4) / 5)), 5, 5, 2, 2);
    }));
    R(g, '#e8f1ff', 6, 84, 40, 1);
  },
  gothicquad(g) {
    sky(g, '#6d8fb5', '#d9e4ee', '#5d8f3e', 70);
    R(g, '#8a8578', 20, 30, 120, 40);
    [[20, 12], [52, 18], [80, 4], [108, 18], [136, 12]].forEach(([x, y]) => { R(g, '#77726a', x - 4, y + 8, 8, 70 - y - 8); poly(g, '#5f5a52', [[x - 5, y + 8], [x, y], [x + 5, y + 8]]); });
    for (let i = 0; i < 9; i++) { const x = 28 + i * 12; R(g, '#2d3340', x, 42, 5, 12); circ(g, '#2d3340', x + 2.5, 42, 2.5); R(g, '#c9d4e0', x + 2, 44, 1, 9); }
    R(g, '#3f7d2c', 20, 56, 14, 14); R(g, '#3f7d2c', 128, 50, 12, 20); R(g, '#3f7d2c', 70, 60, 20, 10); // ivy
    R(g, '#6fa84d', 0, 74, W, 16); R(g, '#d8cfb6', 74, 70, 12, 20); // path across the quad
  },
  commonapp(g) {
    sky(g, '#7fb3e6', '#e2f0fb', '#7a9a5a', 74);
    R(g, '#2b2f38', 44, 18, 72, 46); R(g, '#e9f2fb', 48, 22, 64, 38); R(g, '#2b2f38', 36, 64, 88, 5);
    R(g, '#1f6fbf', 52, 26, 56, 7); R(g, '#ffffff', 56, 28, 26, 3);
    windows(g, '#9fb6cc', 54, 38, 3, 3, 18, 6, 14, 3);
    for (let i = 0; i < 7; i++) { const x = 10 + i * 22, y = 8 + (i % 3) * 9; R(g, '#f4efe0', x, y, 12, 8); poly(g, '#d8cfb0', [[x, y], [x + 6, y + 4], [x + 12, y]]); }
  },
  lazyriver(g) {
    sky(g, '#4aa3e8', '#bde5fb', '#6fa84d', 46);
    // dorms and halls all around the pool
    [[4, 20, 30, 26, '#c9b48a'], [36, 14, 26, 32, '#b87a4b'], [98, 16, 28, 30, '#c9b48a'], [128, 22, 30, 24, '#b87a4b']].forEach(([x, y, w, h, c]) => { R(g, c, x, y, w, h); R(g, shade(c, -25), x, y, w, 2); windows(g, '#f3e3b0', x + 3, y + 5, Math.floor((w - 4) / 5), Math.floor((h - 8) / 6), 5, 6, 2, 3); });
    R(g, '#e9e2cf', 64, 8, 32, 38); poly(g, '#d0c7ae', [[62, 8], [80, 0], [98, 8]]); windows(g, '#4d5966', 68, 14, 5, 4, 5, 7, 3, 4); // the rec center
    R(g, '#d9cfb6', 0, 46, W, 44); // pool deck
    g.fillStyle = '#2fb0d8'; g.beginPath(); g.ellipse(80, 68, 70, 16, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#d9cfb6'; g.beginPath(); g.ellipse(80, 68, 44, 7, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#5ec8ea'; for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; R(g, '#7fd8f2', 80 + Math.cos(a) * 58, 68 + Math.sin(a) * 12, 3, 1); }
    [[24, 64, '#ff6b5b'], [60, 80, '#ffd24a'], [104, 80, '#7ad66b'], [136, 66, '#ff8fd0'], [82, 56, '#ffffff']].forEach(([x, y, c]) => { circ(g, c, x, y, 3.5); circ(g, '#2fb0d8', x, y, 1.5); });
    [[8, 50], [150, 50]].forEach(([x, y]) => { R(g, '#8a5a2b', x, y - 20, 2, 22); for (let a = -2; a <= 2; a++) poly(g, '#2f8a3a', [[x + 1, y - 20], [x + 1 + a * 6, y - 14 + Math.abs(a)], [x + 1 + a * 5, y - 18]]); });
    [[40, 50], [112, 50]].forEach(([x, y]) => { R(g, '#ff6b5b', x, y, 10, 3); R(g, '#ffffff', x + 4, y - 8, 2, 8); poly(g, '#ff6b5b', [[x - 3, y - 8], [x + 5, y - 13], [x + 13, y - 8]]); }); // umbrellas
  },
  starchitect(g) {
    sky(g, '#7ec0ee', '#eaf6fd', '#8fa06e', 72);
    poly(g, '#4d7ea8', [[40, 72], [52, 14], [78, 8], [70, 72]]); poly(g, '#8fd3f4', [[70, 72], [78, 8], [118, 26], [106, 72]]);
    poly(g, '#d0eefc', [[106, 72], [118, 26], [126, 40], [120, 72]]);
    g.globalAlpha = 0.5; for (let y = 16; y < 70; y += 6) { R(g, '#ffffff', 54, y, 14, 1); R(g, '#ffffff', 80, y + 2, 22, 1); } g.globalAlpha = 1;
    R(g, '#c8c2b0', 30, 72, 100, 4);
    for (let i = 0; i < 5; i++) R(g, '#5b4a3a', 48 + i * 4, 60, 2, 12); // the books, far away
  },
  bigendowment(g) {
    // the vault: a round steel door swung open on a room heaped with gold coins
    R(g, '#4a443a', 0, 0, W, H); for (let y = 0; y < H; y += 9) R(g, '#3a352d', 0, y, W, 1); for (let y = 0; y < H; y += 9) for (let x = (y / 9 % 2) * 9; x < W; x += 18) R(g, '#3a352d', x, y, 1, 9);
    R(g, '#2a2620', 0, 80, W, 10);
    const top = x => 82 - 58 * Math.exp(-((x - 100) ** 2) / 1900) - 10 * Math.exp(-((x - 150) ** 2) / 300);
    for (let x = 34; x < W; x++) { const t = Math.round(top(x)); for (let y = t; y < 82; y++) R(g, (x + y) % 5 ? '#d9a400' : '#b8860b', x, y, 1, 1); }
    for (let i = 0; i < 360; i++) { const x = 36 + (i * 47) % (W - 38), y0 = top(x), y = y0 + ((i * 31) % Math.max(1, 82 - y0)); circ(g, '#8a6508', x + .5, y + .5, 1.9); circ(g, i % 3 ? '#f2c230' : '#ffe08a', x, y, 1.5); }
    for (let i = 0; i < 18; i++) { const x = 40 + (i * 61) % 110; circ(g, '#8a6508', x + .5, 85.5, 2); circ(g, '#f2c230', x, 85, 1.6); } // spilled coins
    [[72, 64], [84, 70], [78, 58], [122, 66], [132, 72]].forEach(([x, y]) => { R(g, '#8a6508', x, y + 4, 12, 2); R(g, '#e3b341', x, y, 12, 5); R(g, '#fff1b8', x + 1, y, 10, 1); }); // gold bars
    R(g, '#5b6066', 26, 6, 4, 70); // hinge side
    circ(g, '#5b6066', 22, 40, 22); circ(g, '#9aa0a8', 22, 40, 19); circ(g, '#7a7f86', 22, 40, 14); circ(g, '#9aa0a8', 22, 40, 11);
    for (let a = 0; a < 8; a++) { const t = a * Math.PI / 4; R(g, '#5b6066', 22 + Math.cos(t) * 16 - 2, 40 + Math.sin(t) * 16 - 2, 4, 4); }
    for (let a = 0; a < 3; a++) { const t = a * Math.PI * 2 / 3; line(g, '#5b6066', 2, [[22, 40], [22 + Math.cos(t) * 9, 40 + Math.sin(t) * 9]]); } circ(g, '#c9ced6', 22, 40, 3);
    for (let i = 0; i < 12; i++) R(g, '#fffbe0', 50 + (i * 37) % 105, 30 + (i * 23) % 50, 1, 1); // glints
  },
  legacygate(g) {
    sky(g, '#88a9cc', '#e4ecf3', '#4f8a3a', 72);
    R(g, '#8b3a2b', 30, 22, 16, 50); R(g, '#8b3a2b', 114, 22, 16, 50); R(g, '#a1503d', 28, 18, 20, 5); R(g, '#a1503d', 112, 18, 20, 5);
    g.strokeStyle = '#1e1e22'; g.lineWidth = 1.5; for (let x = 50; x <= 110; x += 6) { g.beginPath(); g.moveTo(x, 72); g.lineTo(x, 38); g.stroke(); }
    g.beginPath(); g.moveTo(46, 40); g.quadraticCurveTo(80, 14, 114, 40); g.stroke(); g.beginPath(); g.moveTo(46, 52); g.lineTo(114, 52); g.stroke();
    circ(g, '#c9a227', 80, 30, 4); R(g, '#3f7d2c', 30, 40, 6, 32); R(g, '#3f7d2c', 124, 34, 6, 38);
    windows(g, '#6b2a1e', 33, 30, 2, 4, 6, 9, 3, 2);
  },
  transferpipeline(g) {
    sky(g, '#77b4e5', '#ddeefa', '#6e9b4e', 66);
    R(g, '#6a6a6a', 0, 70, W, 8); for (let x = 2; x < W; x += 10) R(g, '#f2c230', x, 73, 5, 1);
    R(g, '#c9c2a8', 6, 46, 30, 24); windows(g, '#4d5966', 10, 50, 4, 3, 6, 6); // the community college
    R(g, '#b8a88a', 118, 26, 38, 44); poly(g, '#8a7a5e', [[114, 26], [137, 12], [160, 26]]); windows(g, '#4d5966', 122, 32, 5, 5, 6, 7); // the university
    [[48, 64], [84, 64]].forEach(([x, y]) => { R(g, '#f2b705', x, y, 22, 9); windows(g, '#cfe8fa', x + 2, y + 2, 4, 1, 5, 1, 3, 3); circ(g, '#222', x + 5, y + 9, 2); circ(g, '#222', x + 17, y + 9, 2); });
    g.strokeStyle = '#ffffff'; g.lineWidth = 1; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(38, 40); g.quadraticCurveTo(76, 14, 114, 32); g.stroke(); g.setLineDash([]);
  },
  megastadium(g) {
    sky(g, '#16224d', '#3c4f8a', '#2c4f24', 80);
    // a concrete bowl packed with fans
    g.fillStyle = '#6b7078'; g.beginPath(); g.ellipse(80, 54, 76, 31, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#9aa0a8'; g.beginPath(); g.ellipse(80, 54, 72, 28, 0, 0, Math.PI * 2); g.fill();
    for (let y = 26; y < 84; y += 2) for (let x = 6; x < 154; x += 2) {
      const e = ((x - 80) / 71) ** 2 + ((y - 54) / 27) ** 2, inner = ((x - 80) / 47) ** 2 + ((y - 54) / 16) ** 2;
      if (e < 1 && inner > 1) { const h = (x * 7 + y * 13) % 10; R(g, h < 6 ? '#c2410c' : h < 9 ? '#f4efe0' : '#3a2a1e', x, y, 1, 1); }
    }
    g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1; for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(80, 54, 52 + k * 8, 19 + k * 3, 0, 0, Math.PI * 2); g.stroke(); }
    g.fillStyle = '#4b4e55'; g.beginPath(); g.ellipse(80, 54, 47, 16, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#3d8a35'; g.beginPath(); g.ellipse(80, 55, 44, 13.5, 0, 0, Math.PI * 2); g.fill();
    R(g, '#c2410c', 40, 51, 7, 8); R(g, '#c2410c', 113, 51, 7, 8);
    for (let x = 48; x <= 112; x += 8) R(g, '#ffffff', x, 45, 1, 20);
    R(g, '#2b2f38', 62, 6, 36, 12); R(g, '#f2c230', 64, 8, 32, 8); R(g, '#555', 79, 18, 2, 6); // scoreboard
    [[10, 6], [150, 6]].forEach(([x, y]) => { R(g, '#555', x, y + 6, 2, 30); R(g, '#fffbe0', x - 5, y, 12, 6); });
  },
  extension(g) {
    sky(g, '#7cb4e6', '#e6f2fb', '#c9a94a', 58);
    for (let y = 60; y < H; y += 4) R(g, y % 8 ? '#a88a3a' : '#7d9a3a', 0, y, W, 2); // crop rows
    R(g, '#a8322a', 40, 30, 44, 30); poly(g, '#7a221c', [[36, 30], [62, 14], [88, 30]]); R(g, '#f4f0e6', 56, 42, 12, 18); R(g, '#f4f0e6', 56, 42, 12, 1);
    R(g, '#c8ccd2', 92, 16, 14, 44); circ(g, '#aab0b8', 99, 16, 7);
    R(g, '#2a5d9a', 116, 40, 34, 14); R(g, '#ffffff', 119, 43, 28, 2); R(g, '#ffffff', 119, 47, 20, 2); // "Extension Office" sign
    R(g, '#555', 122, 54, 2, 6); R(g, '#555', 142, 54, 2, 6);
  },
  grotto(g) {
    sky(g, '#5f7ea3', '#cbd8e6', '#3e6a2f', 72);
    poly(g, '#7d7468', [[24, 72], [36, 20], [80, 8], [124, 20], [136, 72]]); poly(g, '#2a2622', [[50, 72], [56, 34], [80, 24], [104, 34], [110, 72]]);
    R(g, '#e8eef8', 76, 36, 8, 20); circ(g, '#e8eef8', 80, 33, 4); R(g, '#7fb0e6', 76, 40, 8, 4);
    for (let i = 0; i < 12; i++) { const x = 56 + i * 4, y = 64 - (i % 3) * 3; R(g, '#f3efe2', x, y, 2, 4); R(g, '#ffd24a', x, y - 2, 2, 2); }
    tree(g, 14, 72, 1.2); tree(g, 146, 72, 1.2);
  },
  homecomingyard(g) {
    sky(g, '#2a2f6a', '#6b6fb0', '#4f8a3a', 64);
    for (let i = 0; i < 4; i++) { const x = 24 + i * 38, y = 14 + (i % 2) * 8; for (let a = 0; a < 8; a++) { const t = a * Math.PI / 4; R(g, ['#ffd24a', '#ff6b5b', '#7ad6ff', '#ffffff'][i], x + Math.cos(t) * 8, y + Math.sin(t) * 8, 2, 2); } }
    R(g, '#8b3a2b', 0, 50, W, 4); for (let x = 0; x < W; x += 12) poly(g, ['#c8102e', '#f2c230'][x / 12 % 2], [[x, 54], [x + 12, 54], [x + 6, 60]]);
    for (let i = 0; i < 12; i++) { const x = 10 + i * 12; R(g, '#f2f2f2', x, 70, 6, 10); R(g, '#c8102e', x, 70, 6, 3); circ(g, '#3a2a1e', x + 3, 67, 2.5); R(g, '#e3b341', x + 5, 72, 4, 2); }
  },
  prayertower(g) {
    sky(g, '#7fb3e6', '#f1f6fb', '#4f8a3a', 74);
    poly(g, '#d8dde3', [[72, 74], [76, 20], [84, 20], [88, 74]]); poly(g, '#b8bec6', [[80, 74], [80, 20], [84, 20], [88, 74]]);
    R(g, '#3d6fb0', 66, 30, 28, 6); for (let i = 0; i < 7; i++) R(g, '#2b4f80', 67 + i * 4, 36, 2, 3);
    poly(g, '#f2b705', [[80, 4], [74, 18], [86, 18]]); poly(g, '#ff7a1a', [[80, 9], [77, 18], [83, 18]]);
    R(g, '#e9e4d8', 30, 58, 100, 16); windows(g, '#4d5966', 36, 62, 15, 2, 6, 6, 3, 3);
  },
  accelerator(g) {
    // the tunnel: a curved concrete tube, a walkway on the left, blue magnets running away into the distance
    const vx = 70, vy = 40;
    for (let k = 10; k >= 0; k--) { const t = k / 10, rx = 8 + t * 100, ry = 6 + t * 64; g.fillStyle = mix('#3a4250', '#c9ced6', t); g.beginPath(); g.ellipse(vx + t * 20, vy + t * 14, rx, ry, 0, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = '#fffbe0'; g.beginPath(); g.ellipse(vx, vy, 6, 4, 0, 0, Math.PI * 2); g.fill(); // light at the far end
    poly(g, '#7d8590', [[vx - 4, vy + 3], [vx + 2, vy + 3], [62, H], [0, H], [0, 84]]); // walkway
    line(g, '#e2b93b', 2, [[vx - 3, vy + 3], [8, H]]); line(g, '#ffffff', 1, [[vx, vy + 3], [46, H]]);
    for (let i = 0; i < 4; i++) line(g, '#e8ecf0', 1.5 - i * 0.2, [[vx + 4, vy - 2 - i * 2], [W, 8 + i * 9]]); // pipes along the wall
    for (let i = 0; i < 10; i++) { const t = (i + 1) / 11; R(g, '#fffbe0', vx + t * 60, vy - 6 - t * 34, 2 + t * 6, 1); } // ceiling lights
    for (let i = 11; i >= 0; i--) { // magnet segments, far to near
      const t = (i / 11) ** 1.6, cx = vx + 6 + t * 74, cy = vy + 2 + t * 34, r = 2 + t * 17, len = 3 + t * 16;
      g.fillStyle = '#163b80'; g.beginPath(); g.ellipse(cx + len * .3, cy - len * .2, r * .75, r, 0, 0, Math.PI * 2); g.fill();
      R(g, '#1f4fa8', cx - r * .2, cy - r, len * .4 + 1, r * 2);
      g.fillStyle = '#2f62c4'; g.beginPath(); g.ellipse(cx, cy, r * .75, r, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#4f86e8'; g.beginPath(); g.ellipse(cx - r * .2, cy - r * .3, r * .35, r * .55, 0, 0, Math.PI * 2); g.fill();
      if (r > 6) R(g, '#e2b93b', cx - 1, cy + r * .5, 2, 2);
    }
  },
  serverfarm(g) {
    R(g, '#14181f', 0, 0, W, H); R(g, '#222833', 0, 72, W, 18);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) {
      const x = 8 + i * 25 + r * 4, y = 14 + r * 18, w = 18 - r * 2, h = 50 - r * 12;
      R(g, '#2b3240', x, y, w, h); for (let k = 0; k < h - 4; k += 4) { R(g, '#3a4352', x + 2, y + 2 + k, w - 4, 2); R(g, (i + k + r) % 3 ? '#4ade80' : '#60a5fa', x + w - 5, y + 2 + k, 1, 1); }
    }
    g.globalAlpha = 0.15; R(g, '#60a5fa', 0, 0, W, H); g.globalAlpha = 1;
  },
  callcenter(g) {
    R(g, '#d9d4c7', 0, 0, W, 60); R(g, '#8c8577', 0, 60, W, 30);
    R(g, '#c8102e', 38, 4, 84, 16); R(g, '#ffe3e3', 41, 7, 78, 10); // ENROLL NOW sign
    g.fillStyle = '#c8102e'; g.font = 'bold 7px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ENROLL NOW!', 80, 12.5); g.textAlign = 'left';
    for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { const x = 6 + i * 26, y = 32 + r * 26; R(g, '#9aa3b0', x, y, 22, 12); R(g, '#5b6573', x + 4, y - 6, 12, 8); R(g, '#7ad6ff', x + 5, y - 5, 10, 5); circ(g, '#3a2a1e', x + 10, y + 16, 3); R(g, '#222', x + 6, y + 13, 1, 3); }
  },
  secretsociety(g) {
    for (let y = 0; y < 72; y++) R(g, mix('#0b1030', '#2a3a6a', y / 72), 0, y, W, 1);
    for (let gx = 0; gx < 16; gx++) for (let gy = 0; gy < 6; gy++) { const h = (gx * 73 + gy * 151) % 97, x = gx * 10 + (h % 8), y = gy * 11 + ((h >> 3) % 9); if (h % 5) R(g, h % 7 ? '#dfe6ff' : '#fff6c2', x, y, 1, 1); }
    R(g, '#1d2a1a', 0, 72, W, H - 72);
    circ(g, '#f3eecf', 130, 16, 8); circ(g, '#0b1030', 133, 14, 7);
    R(g, '#4a4640', 46, 30, 68, 42); poly(g, '#3a3732', [[42, 30], [80, 14], [118, 30]]);
    R(g, '#2f2c28', 74, 50, 12, 22); circ(g, '#2f2c28', 80, 50, 6); // a door, no windows
    for (let i = 0; i < 4; i++) R(g, '#5a5650', 50 + i * 18, 34, 4, 36);
    [[24, 26], [32, 20], [138, 36]].forEach(([x, y]) => { poly(g, '#111', [[x - 4, y], [x, y - 2], [x + 4, y], [x, y + 1]]); });
  },
  researchtriangle(g) { // three universities at the corners of a triangle, the research park in the middle
    sky(g, '#7cb4e6', '#e6f2fb', '#5f9a43', 34);
    for (let i = 0; i < 16; i++) tree(g, 8 + (i * 41) % 146, 44 + (i * 17) % 42, 0.8);
    const A = [80, 22], B = [26, 72], C = [134, 72];
    g.strokeStyle = '#e6dcc2'; g.lineWidth = 4; g.beginPath(); g.moveTo(...A); g.lineTo(...B); g.lineTo(...C); g.closePath(); g.stroke(); // roads between them
    g.strokeStyle = '#c9bd9c'; g.lineWidth = 1; g.beginPath(); g.moveTo(...A); g.lineTo(...B); g.lineTo(...C); g.closePath(); g.stroke();
    R(g, '#e6e8ec', 66, 50, 28, 12); windows(g, '#4d6a8a', 69, 53, 5, 2, 5, 4, 3, 2); R(g, '#9fd3f4', 94, 54, 8, 8); // the research park
    [[...A, '#3f5f8f'], [...B, '#8b3a2b'], [...C, '#c9b48a']].forEach(([x, y, c]) => { const bx = x - 14, by = y - 14;
      R(g, c, bx, by, 28, 16); poly(g, shade(c, -30), [[bx - 2, by], [x, by - 9], [bx + 30, by]]); windows(g, '#f3e3b0', bx + 3, by + 4, 4, 2, 6, 6, 3, 3); R(g, shade(c, -40), x - 2, by + 10, 4, 6); });
  },
  regionalhub(g) {
    sky(g, '#7cb4e6', '#e6f2fb', '#6f9a4e', 70);
    R(g, '#c9c2b0', 50, 30, 60, 40); windows(g, '#4d5966', 56, 36, 8, 4, 6, 8);
    R(g, '#1f6b3a', 6, 20, 38, 18); R(g, '#ffffff', 9, 23, 32, 2); R(g, '#ffffff', 9, 28, 24, 2); R(g, '#ffffff', 9, 33, 28, 2); R(g, '#555', 22, 38, 2, 32); // a green highway sign
    g.strokeStyle = '#7a1f3d'; g.lineWidth = 1; circ(g, '#efe7d4', 130, 30, 12); g.beginPath(); g.moveTo(130, 16); g.lineTo(130, 44); g.moveTo(116, 30); g.lineTo(144, 30); g.stroke(); poly(g, '#7a1f3d', [[130, 18], [127, 30], [133, 30]]);
    R(g, '#6a6a6a', 0, 76, W, 6);
  }
};
// ----- era pictures: shown when a new era begins (and at the start of a game) -----
const ERA_ART = {
  'Postwar Boom'(g) { // veterans line up at a row of Quonset huts while new halls go up
    sky(g, '#8fb3d4', '#e9eef0', '#6f9a4c', 66);
    R(g, '#b8a88a', 98, 18, 52, 48); poly(g, '#8a7a5e', [[94, 18], [124, 6], [154, 18]]); windows(g, '#4d5966', 102, 24, 7, 5, 7, 8, 3, 4);
    R(g, '#8a6a3a', 140, 4, 2, 62); R(g, '#8a6a3a', 120, 4, 22, 2); R(g, '#555', 122, 6, 1, 14); R(g, '#c9a227', 119, 20, 6, 4); // a construction crane
    for (let i = 0; i < 3; i++) { const x = 6 + i * 30; g.fillStyle = '#9aa0a6'; g.beginPath(); g.ellipse(x + 13, 66, 13, 12, 0, Math.PI, 0); g.fill(); R(g, '#5a5f66', x + 10, 58, 6, 8); }
    for (let i = 0; i < 9; i++) { const x = 14 + i * 9; circ(g, '#e8c29a', x, 70, 2); R(g, '#5d6a3a', x - 2.5, 72, 5, 8); R(g, '#4b5530', x - 3, 69, 6, 1.5); R(g, '#3a2a1e', x - 2, 80, 1.5, 4); R(g, '#3a2a1e', x + 0.5, 80, 1.5, 4); }
    R(g, '#2b3a55', 104, 74, 30, 8); R(g, '#2b3a55', 110, 70, 16, 5); R(g, '#cfe8fa', 112, 71, 5, 3); R(g, '#cfe8fa', 119, 71, 5, 3); circ(g, '#111', 110, 83, 3); circ(g, '#111', 128, 83, 3); // a 1940s sedan
  },
  'Access Era'(g) { // a new community college opens; students march for open admissions
    sky(g, '#f0a860', '#fbe3b8', '#7a9a4a', 62);
    R(g, '#d9d0b8', 70, 22, 84, 40); R(g, '#bdb39a', 70, 20, 84, 3); windows(g, '#4d6a8a', 74, 28, 12, 3, 6.5, 10, 4, 6);
    R(g, '#2a5d9a', 90, 10, 44, 9); R(g, '#ffffff', 93, 13, 38, 3); // "Community College" sign
    for (let i = 0; i < 10; i++) { const x = 8 + i * 8, c = ['#c8102e', '#2b5ea8', '#e3b341', '#3f8a35', '#7f77dd'][i % 5]; circ(g, i % 3 ? '#e8c29a' : '#8a5a3a', x, 66, 2); R(g, c, x - 2.5, 68, 5, 8); R(g, '#2b3a55', x - 2, 76, 1.5, 5); R(g, '#2b3a55', x + 0.5, 76, 1.5, 5); }
    [[6, 46, 'OPEN'], [30, 44, 'ADMIT'], [54, 47, 'ALL']].forEach(([x, y, t]) => { R(g, '#5a3b1e', x + 9, y + 10, 1, 12); R(g, '#fffbe8', x, y, 20, 10); g.fillStyle = '#c8102e'; g.font = 'bold 6px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x + 10, y + 5.5); g.textAlign = 'left'; });
    circ(g, '#fff6c2', 30, 14, 8);
  },
  'Loan Era'(g) { // tuition climbs, and the loan paperwork piles up
    R(g, '#e6efe8', 0, 0, W, H); for (let x = 0; x < W; x += 10) R(g, '#d3e0d6', x, 0, 1, H); for (let y = 0; y < H; y += 10) R(g, '#d3e0d6', 0, y, W, 1);
    g.strokeStyle = '#2a2622'; g.lineWidth = 1; g.beginPath(); g.moveTo(10.5, 6); g.lineTo(10.5, 84.5); g.lineTo(156, 84.5); g.stroke();
    const pts = [[12, 78], [30, 74], [48, 70], [66, 62], [84, 54], [102, 42], [120, 30], [138, 18], [152, 8]];
    g.strokeStyle = '#c8102e'; g.lineWidth = 2.5; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); poly(g, '#c8102e', [[156, 4], [146, 8], [154, 14]]);
    g.fillStyle = '#c8102e'; g.font = 'bold 7px monospace'; g.fillText('TUITION', 112, 52);
    for (let i = 0; i < 9; i++) { R(g, i % 2 ? '#f4efe0' : '#ebe4cf', 24 + (i % 3) - 1, 76 - i * 4, 34, 4); R(g, '#9a8f7d', 27, 77 - i * 4, 22, 1); } // the stack of loan forms
    circ(g, '#e8c29a', 70, 52, 3); R(g, '#2b5ea8', 66, 56, 8, 12); R(g, '#2b3a55', 67, 68, 2, 9); R(g, '#2b3a55', 71, 68, 2, 9); R(g, '#f4efe0', 74, 58, 10, 7); R(g, '#9a8f7d', 76, 60, 6, 1);
    g.fillStyle = '#3f8a35'; g.font = 'bold 10px monospace'; g.fillText('$', 80, 46); g.fillText('$', 92, 38); g.fillText('$', 60, 40);
  },
  'Arms Race Era'(g) { // cranes everywhere: luxury dorms, a lazy river and a climbing wall
    sky(g, '#62a8e8', '#d4ecfb', '#6fa84d', 64);
    [[8, 14, 30], [96, 8, 36]].forEach(([x, y, w]) => { R(g, '#c9d4e0', x, y, w, 64 - y); for (let k = y + 4; k < 62; k += 6) R(g, '#7fb3e6', x + 3, k, w - 6, 3); });
    R(g, '#8fa0b4', 44, 24, 18, 40); [[47, 30, '#c8102e'], [54, 36, '#e3b341'], [49, 44, '#3f8a35'], [57, 50, '#2b5ea8'], [48, 56, '#c8102e']].forEach(([x, y, c]) => circ(g, c, x, y, 1.6)); // climbing wall
    [[80, 2], [146, 4]].forEach(([x, y]) => { R(g, '#e3b341', x, y, 2, 62); R(g, '#e3b341', x - 22, y, 34, 2); R(g, '#555', x - 18, y + 2, 1, 14); R(g, '#c9a227', x - 21, y + 16, 6, 4); });
    g.fillStyle = '#2fb0d8'; g.beginPath(); g.ellipse(100, 76, 46, 8, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#d9c894'; g.beginPath(); g.ellipse(100, 76, 26, 3.5, 0, 0, Math.PI * 2); g.fill();
    [[70, 76, '#ff6b5b'], [118, 80, '#ffd24a'], [136, 74, '#7ad66b']].forEach(([x, y, c]) => { circ(g, c, x, y, 3); circ(g, '#2fb0d8', x, y, 1.2); });
  },
  'COVID Era'(g) { // an empty quad, and everyone on screens
    sky(g, '#9fb6c8', '#e2e8ec', '#7d9a5a', 58);
    R(g, '#b8a88a', 6, 20, 54, 38); windows(g, '#3d4f6b', 10, 26, 8, 3, 6, 10, 3, 5); R(g, '#d8cfb6', 26, 58, 14, 32);
    R(g, '#f4efe0', 14, 64, 30, 10); g.fillStyle = '#c8102e'; g.font = 'bold 6px monospace'; g.textBaseline = 'top'; g.fillText('CLOSED', 18, 66.5);
    R(g, '#2b3240', 70, 10, 84, 60); R(g, '#3d4a57', 73, 13, 78, 50);
    for (let i = 0; i < 12; i++) { const x = 75 + (i % 4) * 19, y = 15 + Math.floor(i / 4) * 16; R(g, ['#6d8fb0', '#8a7ab0', '#6fa88a', '#b08a6d'][i % 4], x, y, 17, 14); circ(g, ['#e8c29a', '#8a5a3a', '#c99a6e'][i % 3], x + 8.5, y + 6, 3); R(g, '#2b3240', x + 5, y + 9, 7, 5); if (i % 5 === 2) R(g, '#9fd3f4', x + 6, y + 6, 5, 3); }
    R(g, '#8a95a3', 104, 70, 16, 4); R(g, '#6b7280', 96, 74, 32, 3);
  },
  'The Cliff'(g) { // the demographic cliff: fewer 18-year-olds, and campuses near the edge
    sky(g, '#c98a6a', '#f2d2a8', '#6f8a4a', 50);
    poly(g, '#6f8a4a', [[0, 50], [96, 50], [104, 90], [0, 90]]); poly(g, '#7a6a52', [[96, 50], [104, 90], [112, 90], [100, 50]]);
    R(g, '#2a3a55', 100, 50, 60, 40); for (let i = 0; i < 6; i++) R(g, '#3a4a6a', 104 + i * 9, 60 + (i * 7) % 24, 6, 1);
    R(g, '#b8a88a', 18, 22, 44, 28); poly(g, '#8a7a5e', [[14, 22], [40, 10], [66, 22]]); windows(g, '#3d4f6b', 22, 28, 6, 2, 7, 10, 3, 5);
    R(g, '#f4efe0', 70, 30, 24, 14); R(g, '#555', 81, 44, 2, 6); g.fillStyle = '#c8102e'; g.font = 'bold 5px monospace'; g.textBaseline = 'top'; g.fillText('FOR', 77, 32); g.fillText('SALE', 75, 38);
    g.strokeStyle = '#2a2622'; g.lineWidth = 2; g.beginPath(); g.moveTo(8, 8); g.lineTo(40, 10); g.lineTo(70, 14); g.lineTo(96, 18); g.lineTo(104, 46); g.stroke(); poly(g, '#2a2622', [[100, 44], [108, 44], [105, 52]]);
    g.fillStyle = '#2a2622'; g.font = 'bold 6px monospace'; g.fillText('18-YEAR-OLDS', 30, 2);
  }
};
export const ERA_NAMES = Object.keys(ERA_ART);
export function drawEraArt(canvas, era) {
  const g = ctxOf(canvas);
  (ERA_ART[era] || ERA_ART['Postwar Boom'])(g);
  g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 1; g.strokeRect(0.5, 0.5, W - 1, H - 1);
}
const FALLBACK = 'gothicquad';

export function drawWonderArt(canvas, id) {
  const g = ctxOf(canvas);
  (ART[id] || ART[FALLBACK])(g);
  // a thin frame
  g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 1; g.strokeRect(0.5, 0.5, W - 1, H - 1);
}

// ----- history bulletins (Summer Melt, COVID, the 2008 Recession…): one small scene per event -----
const hall = (g, x, y, w, h, c = '#c9b48a', roof = '#7a4a2a') => { R(g, c, x, y, w, h); poly(g, roof, [[x - 3, y], [x + w / 2, y - 10], [x + w + 3, y]]); windows(g, '#3d4a5a', x + 4, y + 5, Math.floor((w - 6) / 7), Math.floor((h - 8) / 9), 7, 9, 3, 4); };
const person = (g, x, y, shirt, skin = '#e8c29a', hair = '#3a2a1e') => { circ(g, skin, x, y, 2.2); R(g, hair, x - 2, y - 2.5, 4, 1.5); R(g, shirt, x - 2.5, y + 2, 5, 7); R(g, '#2b2b3a', x - 2, y + 9, 1.6, 4); R(g, '#2b2b3a', x + 0.4, y + 9, 1.6, 4); };
const sign = (g, x, y, w, text, bg = '#f5f0e0', fg = '#222') => { R(g, '#6a4a2a', x + w / 2 - 0.5, y + 7, 1, 8); R(g, bg, x, y, w, 8); g.fillStyle = fg; g.font = 'bold 5px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, x + w / 2, y + 4.5); g.textAlign = 'left'; g.textBaseline = 'alphabetic'; };
const label = (g, text, x, y, c = '#fff', size = 6) => { g.fillStyle = c; g.font = `bold ${size}px monospace`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, x, y); g.textAlign = 'left'; g.textBaseline = 'alphabetic'; };
const chart = (g, x, y, w, h, pts, c) => { R(g, '#10161e', x, y, w, h); g.globalAlpha = .25; for (let i = 1; i < 4; i++) R(g, '#8fa', x, y + i * h / 4, w, 1); g.globalAlpha = 1; line(g, c, 2, pts.map((v, i) => [x + 3 + i * (w - 6) / (pts.length - 1), y + h - 3 - v * (h - 6)])); };
const coin = (g, x, y, r = 4) => { circ(g, '#b8860b', x, y + 1, r); circ(g, '#f2c94c', x, y, r); label(g, '$', x, y + 0.5, '#8a6a10', r + 2); };
const courthouse = (g, x, y, w) => { poly(g, '#e8e4da', [[x - 4, y + 12], [x + w / 2, y], [x + w + 4, y + 12]]); R(g, '#d6d1c4', x - 4, y + 12, w + 8, 3); for (let i = 0; i < 6; i++) R(g, '#f2efe8', x + 2 + i * (w - 6) / 5, y + 16, 3, 28); R(g, '#c9c3b4', x - 6, y + 44, w + 12, 4); };
const screen = (g, x, y, w, h) => { R(g, '#333', x - 2, y - 2, w + 4, h + 4); R(g, '#1c2733', x, y, w, h); R(g, '#555', x + w / 2 - 6, y + h + 2, 12, 3); };

const HIST_ART = {
  sputnik(g) { night(g, 66); circ(g, '#cfd6dd', 112, 22, 5); circ(g, '#fff', 110, 20, 1.5); line(g, '#cfd6dd', 1, [[108, 25], [96, 36]]); line(g, '#cfd6dd', 1, [[116, 26], [128, 38]]); line(g, '#cfd6dd', 1, [[110, 27], [104, 40]]);
    g.globalAlpha = .4; line(g, '#9ab', 1, [[20, 40], [60, 28], [108, 22]]); g.globalAlpha = 1; hall(g, 14, 44, 60, 22, '#a89a80', '#5a3a2a'); R(g, '#8a8a8a', 96, 52, 6, 14); circ(g, '#bbb', 99, 50, 6); R(g, '#666', 98, 40, 2, 10); // a lab with a dish
    person(g, 120, 66, '#c8c8c8'); person(g, 132, 66, '#5a6a8a'); label(g, 'NDEA 1958', 40, 84, '#e8e0b0'); },
  civilrights(g) { sky(g, '#8fb8e0', '#e8f0f5', '#6a9a4a', 60); hall(g, 50, 26, 60, 34); R(g, '#e8e4d8', 74, 46, 12, 14);
    for (let i = 0; i < 8; i++) person(g, 12 + i * 18, 66, ['#f5f5f0', '#2a3a6a', '#7a2a2a', '#f5f5f0'][i % 4], ['#e8c29a', '#8a5a3a', '#5a3a22', '#c8946a'][i % 4]);
    sign(g, 22, 54, 30, 'EQUAL'); sign(g, 64, 54, 30, 'ACCESS'); sign(g, 106, 54, 34, 'ADMIT US'); },
  kentstate(g) { sky(g, '#7a8aa0', '#c8cdd4', '#5a7a44', 62); hall(g, 20, 30, 50, 32, '#b0a08a'); R(g, '#7a6a5a', 100, 40, 2, 22); R(g, '#e8e4d8', 102, 40, 14, 9); // half-mast flag
    for (let i = 0; i < 4; i++) { R(g, '#f5f0e0', 82 + i * 14, 72, 3, 6); circ(g, '#ffd060', 83.5 + i * 14, 70, 1.8); } circ(g, '#fff', 60, 80, 1); label(g, 'MAY 1970', 120, 82, '#f0ead8'); },
  titleix(g) { sky(g, '#7ec0ee', '#d8eef8', '#4f9a3a', 58); R(g, '#c25a3a', 0, 58, W, 32); for (let i = 0; i < 5; i++) R(g, '#f5f0e0', 0, 62 + i * 6, W, 1);
    for (let i = 0; i < 4; i++) { const x = 30 + i * 30; person(g, x, 64 - (i % 2) * 2, ['#2a5aa0', '#c9a227', '#7a2a5a', '#2a7a5a'][i], ['#e8c29a', '#8a5a3a', '#c8946a', '#5a3a22'][i], '#5a3a1e'); R(g, '#5a3a1e', x + 1, 60 - (i % 2) * 2, 3, 6); }
    R(g, '#f5f0e0', 136, 30, 2, 28); R(g, '#f5f0e0', 136, 30, 14, 2); label(g, 'TITLE IX', 30, 20, '#1a3a6a', 8); },
  prop13(g) { sky(g, '#f0c070', '#fae8c0', '#c9a860', 64); for (let i = 0; i < 3; i++) { const x = 10 + i * 34; R(g, '#e8d8b8', x, 44, 26, 20); poly(g, '#a85a3a', [[x - 2, 44], [x + 13, 34], [x + 28, 44]]); R(g, '#6a4a2a', x + 10, 54, 6, 10); }
    R(g, '#f5f0e0', 112, 16, 40, 52); label(g, 'PROP', 132, 26, '#222', 6); label(g, '13', 132, 38, '#b02a2a', 12); line(g, '#b02a2a', 2, [[116, 50], [124, 60], [148, 46]]); label(g, 'YES', 132, 64, '#222', 5); },
  tvrights(g) { R(g, '#3a2a1e', 0, 0, W, H); R(g, '#5a4030', 0, 70, W, 20); R(g, '#6a6a6a', 30, 10, 100, 64); R(g, '#222', 34, 14, 92, 52); R(g, '#3a8a3a', 36, 30, 88, 34); R(g, '#7ec0ee', 36, 16, 88, 14);
    for (let i = 0; i < 6; i++) R(g, '#f5f0e0', 40 + i * 14, 30, 1, 34); circ(g, '#a0522d', 80, 46, 3); R(g, '#ddd', 116, 18, 8, 6); label(g, 'LIVE', 120, 21, '#c22', 4); R(g, '#888', 60, 74, 6, 6); R(g, '#888', 94, 74, 6, 6); },
  statecut2(g) { sky(g, '#8a9aaa', '#d0d4d8', '#6a8a4a', 66); R(g, '#e8e4d8', 30, 26, 100, 40); poly(g, '#c8c2b0', [[24, 26], [80, 8], [136, 26]]); circ(g, '#d6c070', 80, 10, 8); R(g, '#e8e4d8', 70, 10, 20, 16);
    for (let i = 0; i < 6; i++) R(g, '#f5f0e0', 36 + i * 17, 30, 4, 34); poly(g, '#b02a2a', [[60, 70], [100, 70], [80, 86]]); R(g, '#b02a2a', 74, 62, 12, 10); label(g, '−25%', 80, 74, '#fff', 6); },
  promise(g) { sky(g, '#7ec0ee', '#e8f4fa', '#5a9a44', 62); R(g, '#d9d0b8', 20, 30, 120, 32); windows(g, '#4d6a8a', 26, 36, 15, 2, 7.5, 12, 4, 6); R(g, '#2a6a4a', 50, 24, 60, 8); label(g, 'COMMUNITY COLLEGE', 80, 28, '#fff', 5);
    for (let i = 0; i < 7; i++) person(g, 18 + i * 20, 68, ['#c9a227', '#2a5aa0', '#7a2a5a', '#2a7a5a'][i % 4], ['#e8c29a', '#8a5a3a', '#c8946a', '#5a3a22'][i % 4]); sign(g, 112, 6, 40, 'TUITION $0', '#fff6c0'); },
  nil(g) { sky(g, '#2a3a6a', '#5a7ab0', '#3a8a3a', 56); for (let i = 0; i < 10; i++) R(g, '#f5f0e0', i * 16, 56, 1, 34); person(g, 60, 52, '#c22a2a', '#8a5a3a'); R(g, '#f5f0e0', 58, 55, 5, 2); label(g, '7', 60, 57, '#fff', 4);
    R(g, '#fff', 84, 14, 64, 30); R(g, '#f2c94c', 84, 14, 64, 8); label(g, 'SPONSORED', 116, 18, '#5a3a10', 5); label(g, 'DEAL $$$', 116, 32, '#2a7a3a', 8); for (let i = 0; i < 4; i++) coin(g, 20 + i * 8, 76 - i * 4, 3.5); },
  sffa(g) { sky(g, '#8fb3d4', '#e9eef0', '#9aa0a6', 72); courthouse(g, 40, 14, 80); label(g, 'EQUAL JUSTICE UNDER LAW', 80, 30, '#555', 4); // a gavel resting on its sound block in front of the Court
    g.fillStyle = '#3a2414'; g.beginPath(); g.ellipse(80, 82, 22, 4, 0, 0, Math.PI * 2); g.fill(); R(g, '#5a3a22', 58, 78, 44, 4); g.fillStyle = '#7a5032'; g.beginPath(); g.ellipse(80, 78, 22, 4, 0, 0, Math.PI * 2); g.fill();
    g.save(); g.translate(86, 68); g.rotate(-0.35); R(g, '#8a5a32', -2, -2, 40, 4); R(g, '#a8743f', -2, -2, 40, 1); R(g, '#c9a227', -4, -3, 2, 6);
    R(g, '#5a3418', -16, -7, 14, 14); R(g, '#7a4a26', -16, -7, 14, 3); R(g, '#c9a227', -18, -7, 2, 14); R(g, '#c9a227', -2, -7, 2, 14); g.restore(); },
  encampments(g) { sky(g, '#c8d4e0', '#eef2f5', '#5a8a3a', 58); hall(g, 50, 18, 60, 40);
    for (let i = 0; i < 7; i++) { const x = 6 + i * 22, y = 66 + (i % 2) * 6; poly(g, ['#2a7a5a', '#c9a227', '#2a5aa0', '#a03a3a'][i % 4], [[x, y + 10], [x + 9, y], [x + 18, y + 10]]); R(g, '#222', x + 8, y + 4, 2, 6); }
    sign(g, 6, 50, 34, 'TEACH-IN'); },
  researchcut(g) { R(g, '#e8ecef', 0, 0, W, H); R(g, '#cfd6dc', 0, 64, W, 26); R(g, '#f5f7f8', 10, 50, 140, 14); for (let i = 0; i < 4; i++) { R(g, '#bfe0f5', 18 + i * 34, 30, 8, 20); R(g, '#7ab0d0', 18 + i * 34, 40, 8, 10); }
    R(g, '#f5f0e0', 40, 4, 80, 22); label(g, 'GRANT TERMINATED', 80, 11, '#b02a2a', 5); R(g, '#b02a2a', 52, 16, 56, 6); label(g, 'NIH · NSF', 80, 19.5, '#fff', 4); person(g, 136, 66, '#f5f5f5'); },
  forgiveness(g) { R(g, '#f5f0e0', 0, 0, W, H); for (let i = 0; i < 5; i++) { R(g, '#fff', 14 + i * 26, 18 + (i % 2) * 6, 22, 30); for (let j = 0; j < 4; j++) R(g, '#bbb', 17 + i * 26, 24 + j * 5 + (i % 2) * 6, 16, 1); }
    g.save(); g.translate(80, 52); g.rotate(-0.2); R(g, '#b02a2a', -40, -9, 80, 18); R(g, '#f5f0e0', -38, -7, 76, 14); label(g, 'FORGIVEN', 0, 0, '#b02a2a', 10); g.restore(); },
  aigov(g) { R(g, '#1a2230', 0, 0, W, H); for (let i = 0; i < 6; i++) windows(g, '#f2d27a', 6 + i * 26, 10, 3, 6, 6, 9, 3, 4); R(g, '#3a3a40', 0, 66, W, 24); R(g, '#5a3a22', 30, 60, 100, 10);
    person(g, 50, 46, '#222'); R(g, '#c22', 49.5, 48, 1, 5); person(g, 110, 46, '#222'); R(g, '#c22', 109.5, 48, 1, 5); R(g, '#f5f0e0', 66, 56, 28, 6); label(g, 'TERM SHEET', 80, 59, '#222', 4); coin(g, 80, 74); },
  loans(g) { R(g, '#e8e0c8', 0, 0, W, H); R(g, '#fff', 30, 8, 100, 74); R(g, '#2a4a7a', 30, 8, 100, 12); label(g, 'PROMISSORY NOTE', 80, 14, '#fff', 6); for (let j = 0; j < 6; j++) R(g, '#bbb', 38, 28 + j * 7, 84, 1);
    line(g, '#1a2a6a', 1.5, [[80, 72], [88, 66], [94, 72], [102, 66], [112, 70]]); R(g, '#999', 78, 74, 40, 1); label(g, 'SIGN HERE', 98, 78, '#888', 4); },
  intl(g) { sky(g, '#7ec0ee', '#e8f4fa', '#8a8a8a', 68); R(g, '#d8dce0', 0, 50, W, 18); for (let i = 0; i < 8; i++) R(g, '#bfe0f5', 6 + i * 20, 54, 14, 10);
    R(g, '#f5f5f5', 30, 22, 80, 8); poly(g, '#f5f5f5', [[60, 26], [76, 10], [84, 10], [76, 26]]); poly(g, '#f5f5f5', [[100, 24], [112, 16], [114, 24]]); R(g, '#2a5aa0', 34, 25, 70, 1);
    for (let i = 0; i < 6; i++) { person(g, 16 + i * 24, 70, ['#c22', '#2a7a5a', '#c9a227', '#2a5aa0'][i % 4], ['#e8c29a', '#8a5a3a', '#c8946a', '#5a3a22'][i % 4]); R(g, '#5a4a3a', 20 + i * 24, 76, 5, 6); } },
  recession(g) { R(g, '#1a1e26', 0, 0, W, H); chart(g, 10, 10, 90, 60, [.8, .85, .9, .7, .4, .2, .15, .25], '#e04a3a'); label(g, 'DOW', 55, 78, '#e04a3a', 7);
    R(g, '#d8d0bc', 110, 30, 40, 50); R(g, '#8a8a8a', 110, 24, 40, 6); label(g, 'BANK', 130, 27, '#fff', 5); R(g, '#3a3a3a', 124, 60, 12, 20); sign(g, 112, 40, 36, 'CLOSED', '#fff', '#b02a2a'); },
  bear7374(g) { R(g, '#3a2e22', 0, 0, W, H); chart(g, 10, 10, 100, 56, [.85, .8, .7, .55, .4, .35, .3, .38], '#e8a040'); R(g, '#7a5a3a', 118, 40, 34, 26); circ(g, '#6a4a2a', 125, 38, 5); circ(g, '#6a4a2a', 145, 38, 5); circ(g, '#8a6a4a', 135, 46, 10); circ(g, '#111', 131, 44, 1.2); circ(g, '#111', 139, 44, 1.2); R(g, '#3a2a1e', 133, 50, 4, 2); label(g, '1973–74', 60, 78, '#e8d0a0', 7); },
  dotcom(g) { R(g, '#14202c', 0, 0, W, H); screen(g, 20, 12, 70, 46); label(g, '404', 55, 30, '#e04a3a', 12); label(g, '.COM', 55, 46, '#7ab0d0', 7); chart(g, 100, 12, 52, 46, [.2, .5, .95, .6, .25, .15], '#e04a3a');
    for (let i = 0; i < 3; i++) { R(g, '#8a6a3a', 24 + i * 22, 70, 16, 12); R(g, '#a0804a', 24 + i * 22, 68, 16, 3); } label(g, '2000', 126, 76, '#cfe', 7); },
  summermelt(g) { // a dorm and an ice-cream cone melting under the August sun: students admitted in spring who never show
    sky(g, '#f0a040', '#fbe6a8', '#8aa04a', 66); circ(g, '#ffe070', 140, 16, 10); circ(g, '#fff4b0', 140, 16, 6);
    hall(g, 10, 30, 56, 36, '#c9a07a', '#8a3a2a'); sign(g, 68, 50, 22, 'FALL');
    poly(g, '#d8a060', [[94, 52], [110, 52], [102, 80]]); for (let i = 0; i < 3; i++) line(g, '#a87040', 1, [[96 + i * 4, 54], [102, 76]]); circ(g, '#f5c0d0', 102, 46, 9); circ(g, '#f8d4e0', 99, 43, 3);
    for (let i = 0; i < 3; i++) R(g, '#f5c0d0', 96 + i * 5, 52, 3, 6 + i * 3); g.fillStyle = '#f5c0d0'; g.beginPath(); g.ellipse(104, 84, 12, 3, 0, 0, Math.PI * 2); g.fill();
    for (let i = 0; i < 3; i++) { g.globalAlpha = .35 + i * .15; person(g, 124 + i * 8, 66, '#2a5aa0'); } g.globalAlpha = 1; label(g, 'NO-SHOWS', 132, 84, '#5a2a10', 5); },
  moocwave(g) { R(g, '#1a2a3a', 0, 0, W, H); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { screen(g, 10 + i * 50, 8 + j * 40, 40, 26); R(g, '#3a5a7a', 12 + i * 50, 10 + j * 40, 36, 3); person(g, 30 + i * 50, 20 + j * 40, '#c8c8c8'); }
    label(g, 'ENROLL FREE', 80, 86, '#7ae0a0', 6); },
  crackdown(g) { sky(g, '#8a9aaa', '#d0d4d8', '#7a7a6a', 66); R(g, '#d0c8b4', 20, 26, 70, 40); R(g, '#a89a80', 20, 20, 70, 6); label(g, 'CAREER INST.', 55, 23, '#fff', 5); windows(g, '#3a4a5a', 26, 32, 8, 3, 8, 10, 4, 5);
    R(g, '#d8d0bc', 22, 44, 66, 10); label(g, 'CLOSED', 55, 49.5, '#b02a2a', 8); R(g, '#f5f0e0', 104, 14, 46, 56); label(g, 'DEPT OF', 127, 22, '#2a4a7a', 5); label(g, 'EDUCATION', 127, 29, '#2a4a7a', 5); for (let j = 0; j < 4; j++) R(g, '#bbb', 110, 38 + j * 6, 34, 1); circ(g, '#c9a227', 127, 64, 4); },
  boom2021(g) { R(g, '#14201a', 0, 0, W, H); chart(g, 10, 10, 96, 60, [.2, .25, .2, .35, .5, .7, .95], '#4ae07a'); for (let i = 0; i < 7; i++) coin(g, 124 + (i % 2) * 12, 74 - i * 9, 5); label(g, 'ENDOWMENT +', 58, 80, '#4ae07a', 6); },
  endowtax1(g) { R(g, '#e8e0c8', 0, 0, W, H); R(g, '#fff', 20, 8, 72, 74); R(g, '#2a4a7a', 20, 8, 72, 10); label(g, 'IRS · EXCISE', 56, 13, '#fff', 5); for (let j = 0; j < 7; j++) R(g, '#bbb', 26, 24 + j * 7, 60, 1); label(g, '1.4%', 56, 74, '#b02a2a', 9);
    for (let i = 0; i < 5; i++) coin(g, 116 + (i % 2) * 12, 74 - i * 9, 5); },
  endowtax2(g) { R(g, '#e8e0c8', 0, 0, W, H); R(g, '#fff', 20, 8, 72, 74); R(g, '#2a4a7a', 20, 8, 72, 10); label(g, 'IRS · EXCISE', 56, 13, '#fff', 5); for (let j = 0; j < 7; j++) R(g, '#bbb', 26, 24 + j * 7, 60, 1); label(g, 'RAISED', 56, 74, '#b02a2a', 9);
    for (let i = 0; i < 3; i++) coin(g, 116 + (i % 2) * 12, 74 - i * 9, 5); poly(g, '#b02a2a', [[132, 20], [140, 8], [148, 20]]); R(g, '#b02a2a', 137, 20, 6, 10); },
  varsityblues(g) { sky(g, '#2a3a6a', '#6a8ab0', '#3a5a3a', 66); hall(g, 14, 32, 58, 34, '#a8906a', '#3a2a5a'); R(g, '#1a1a1a', 96, 46, 50, 20); R(g, '#3a3a3a', 104, 38, 30, 10); R(g, '#bfe0f5', 108, 40, 8, 6); R(g, '#bfe0f5', 120, 40, 8, 6); circ(g, '#111', 104, 67, 4); circ(g, '#111', 138, 67, 4);
    R(g, '#f5f0e0', 80, 70, 30, 14); label(g, 'ROWING', 95, 74, '#222', 4); label(g, 'RECRUIT?', 95, 80, '#b02a2a', 4); circ(g, '#ffd060', 148, 12, 3); },
  covid(g) { sky(g, '#9ab0c0', '#d8e0e4', '#6a8a4a', 58); hall(g, 50, 20, 60, 38); for (let i = 0; i < 4; i++) { R(g, '#6a4a2a', 12 + i * 40, 66, 18, 2); R(g, '#6a4a2a', 13 + i * 40, 68, 2, 4); R(g, '#6a4a2a', 27 + i * 40, 68, 2, 4); }
    screen(g, 104, 62, 50, 22); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { R(g, '#3a5a7a', 106 + i * 16, 64 + j * 10, 14, 8); circ(g, '#e8c29a', 113 + i * 16, 68 + j * 10, 2); } sign(g, 10, 44, 34, 'CLOSED'); },
  relief(g) { R(g, '#e8ecef', 0, 0, W, H); courthouse(g, 20, 14, 60); R(g, '#2a7a3a', 96, 26, 54, 28); R(g, '#3a9a4a', 98, 28, 50, 24); circ(g, '#2a7a3a', 123, 40, 8); label(g, '$', 123, 40.5, '#cfe8c0', 10); for (let i = 0; i < 4; i++) coin(g, 104 + i * 12, 70, 5); label(g, 'HEERF', 50, 84, '#2a4a7a', 6); },
  aicred(g) { R(g, '#1a1a2a', 0, 0, W, H); screen(g, 14, 10, 64, 44); R(g, '#7ab0d0', 18, 14, 56, 6); for (let j = 0; j < 5; j++) R(g, '#9ab', 18, 24 + j * 5, 40 + (j % 3) * 6, 2); label(g, 'AI', 46, 50, '#e0e0ff', 6);
    R(g, '#f5f0e0', 96, 14, 54, 40); label(g, 'DIPLOMA', 123, 22, '#3a2a10', 6); for (let j = 0; j < 3; j++) R(g, '#c8b890', 102, 30 + j * 5, 42, 1); label(g, '?', 123, 72, '#e04a3a', 18); },
  cliff(g) { // a line of 18-year-olds walks off the edge of a cliff: fewer high-school graduates after 2025
    sky(g, '#8fb3d4', '#e9eef0', '#6a8a4a', 90); R(g, '#3a6a9a', 0, 78, W, 12); for (let i = 0; i < 8; i++) R(g, '#5a8aba', i * 22, 82, 10, 1);
    poly(g, '#6a8a4a', [[0, 36], [92, 36], [92, 90], [0, 90]]); poly(g, '#8a7458', [[92, 36], [100, 50], [96, 64], [104, 78], [92, 78]]); R(g, '#4f7a3a', 0, 36, 92, 3);
    for (let i = 0; i < 7; i++) person(g, 12 + i * 11, 25, ['#2a5aa0', '#c9a227', '#7a2a5a'][i % 3], ['#e8c29a', '#8a5a3a', '#c8946a', '#5a3a22'][i % 4]);
    chart(g, 112, 8, 42, 30, [.9, .95, 1, .7, .45, .35], '#e04a3a'); label(g, '18-YEAR-OLDS', 46, 58, '#e8f0d8', 6); label(g, '2026', 133, 46, '#2a3a5a', 7); }
};
export const HIST_NAMES = Object.keys(HIST_ART);
export const hasHistArt = id => !!HIST_ART[id];
export function drawHistArt(canvas, id) {
  const g = ctxOf(canvas);
  (HIST_ART[id] || HIST_ART.summermelt)(g);
  g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 1; g.strokeRect(0.5, 0.5, W - 1, H - 1);
}
