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
  regionalhub(g) {
    sky(g, '#7cb4e6', '#e6f2fb', '#6f9a4e', 70);
    R(g, '#c9c2b0', 50, 30, 60, 40); windows(g, '#4d5966', 56, 36, 8, 4, 6, 8);
    R(g, '#1f6b3a', 6, 20, 38, 18); R(g, '#ffffff', 9, 23, 32, 2); R(g, '#ffffff', 9, 28, 24, 2); R(g, '#ffffff', 9, 33, 28, 2); R(g, '#555', 22, 38, 2, 32); // a green highway sign
    g.strokeStyle = '#7a1f3d'; g.lineWidth = 1; circ(g, '#efe7d4', 130, 30, 12); g.beginPath(); g.moveTo(130, 16); g.lineTo(130, 44); g.moveTo(116, 30); g.lineTo(144, 30); g.stroke(); poly(g, '#7a1f3d', [[130, 18], [127, 30], [133, 30]]);
    R(g, '#6a6a6a', 0, 76, W, 6);
  }
};
const FALLBACK = 'gothicquad';

export function drawWonderArt(canvas, id) {
  const g = ctxOf(canvas);
  (ART[id] || ART[FALLBACK])(g);
  // a thin frame
  g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 1; g.strokeRect(0.5, 0.5, W - 1, H - 1);
}
