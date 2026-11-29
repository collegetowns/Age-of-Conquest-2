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
  masterplan(g) { // a blueprint of a whole university system
    R(g, '#1d4f91', 0, 0, W, H);
    g.globalAlpha = 0.25; for (let x = 0; x < W; x += 8) R(g, '#cfe3ff', x, 0, 1, H); for (let y = 0; y < H; y += 8) R(g, '#cfe3ff', 0, y, W, 1); g.globalAlpha = 1;
    g.strokeStyle = '#e8f1ff'; g.lineWidth = 1;
    [[20, 20, 30, 18], [62, 14, 36, 26], [110, 22, 30, 16], [30, 52, 24, 18], [100, 52, 40, 20]].forEach(([x, y, w, h]) => { g.strokeRect(x + .5, y + .5, w, h); windows(g, '#e8f1ff', x + 4, y + 4, Math.floor(w / 6), Math.floor(h / 7), 6, 7, 2, 2); });
    g.beginPath(); g.moveTo(50, 29); g.lineTo(62, 27); g.moveTo(98, 27); g.lineTo(110, 30); g.moveTo(42, 52); g.lineTo(70, 40); g.lineTo(110, 52); g.stroke();
    R(g, '#e8f1ff', 6, 78, 60, 1); R(g, '#e8f1ff', 6, 74, 1, 8); R(g, '#e8f1ff', 66, 74, 1, 8);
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
    sky(g, '#4aa3e8', '#bde5fb', '#d9c894', 60);
    g.fillStyle = '#2fb0d8'; g.beginPath(); g.ellipse(80, 74, 66, 13, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#d9c894'; g.beginPath(); g.ellipse(80, 74, 40, 6, 0, 0, Math.PI * 2); g.fill();
    [[30, 72, '#ff6b5b'], [66, 84, '#ffd24a'], [112, 80, '#7ad66b'], [128, 70, '#ff8fd0']].forEach(([x, y, c]) => { circ(g, c, x, y, 3.5); circ(g, '#2fb0d8', x, y, 1.5); });
    [[14, 60], [146, 60]].forEach(([x, y]) => { R(g, '#8a5a2b', x, y - 28, 2, 28); for (let a = -2; a <= 2; a++) poly(g, '#2f8a3a', [[x + 1, y - 28], [x + 1 + a * 6, y - 22 + Math.abs(a)], [x + 1 + a * 5, y - 26]]); });
    R(g, '#f4f4f4', 70, 34, 20, 14); R(g, '#ff6b5b', 68, 30, 24, 5); // lifeguard stand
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
    R(g, '#2a2620', 0, 0, W, H); R(g, '#3a352d', 0, 70, W, 20);
    circ(g, '#7a7f86', 56, 44, 30); circ(g, '#9aa0a8', 56, 44, 26); circ(g, '#7a7f86', 56, 44, 8);
    for (let a = 0; a < 6; a++) { const t = a * Math.PI / 3; R(g, '#5b6066', 56 + Math.cos(t) * 16 - 2, 44 + Math.sin(t) * 16 - 2, 4, 4); }
    for (let s = 0; s < 4; s++) for (let i = 0; i < 6 - s; i++) { R(g, '#e3b341', 98 + i * 9 + s * 4, 76 - s * 6, 8, 5); R(g, '#f6d77a', 98 + i * 9 + s * 4, 76 - s * 6, 8, 1); }
    R(g, '#e3b341', 130, 22, 18, 10); R(g, '#2a2620', 134, 24, 10, 6); R(g, '#e3b341', 136, 25, 6, 4); // a "$" plaque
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
    sky(g, '#1d2c5a', '#5a6fa8', '#2c4f24', 76);
    g.fillStyle = '#9aa0a8'; g.beginPath(); g.ellipse(80, 60, 74, 26, 0, Math.PI, 0); g.fill();
    g.fillStyle = '#7a8088'; g.beginPath(); g.ellipse(80, 60, 74, 26, 0, 0, Math.PI); g.fill();
    g.fillStyle = '#3d8a35'; g.beginPath(); g.ellipse(80, 62, 50, 13, 0, 0, Math.PI * 2); g.fill();
    for (let x = 42; x <= 118; x += 9) R(g, '#ffffff', x, 52, 1, 20);
    for (let i = 0; i < 70; i++) R(g, ['#c2410c', '#ffffff', '#f2c230'][i % 3], 12 + (i * 13) % 136, 38 + (i * 7) % 12, 1, 1); // the crowd
    [[14, 8], [146, 8]].forEach(([x, y]) => { R(g, '#555', x, y + 6, 2, 30); R(g, '#fffbe0', x - 6, y, 14, 6); g.globalAlpha = 0.2; poly(g, '#fffbe0', [[x - 6, y + 6], [x + 8, y + 6], [80, 70], [60, 70]]); g.globalAlpha = 1; });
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
    sky(g, '#86b8e2', '#e8f2fa', '#6d9a4c', 54);
    g.strokeStyle = '#d0d6de'; g.lineWidth = 5; g.beginPath(); g.ellipse(80, 70, 70, 14, 0, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = '#8fa0b4'; g.lineWidth = 1; g.beginPath(); g.ellipse(80, 70, 70, 14, 0, 0, Math.PI * 2); g.stroke();
    R(g, '#e6e8ec', 62, 34, 36, 26); poly(g, '#c9ced6', [[58, 34], [80, 22], [102, 34]]); windows(g, '#4d6a8a', 66, 40, 5, 3, 6, 6);
    g.strokeStyle = '#7ad6ff'; g.lineWidth = 1; g.beginPath(); g.moveTo(80, 22); g.lineTo(78, 12); g.lineTo(84, 8); g.stroke(); circ(g, '#bff0ff', 84, 8, 1.5);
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
    R(g, '#c8102e', 38, 6, 84, 12); R(g, '#ffe3e3', 42, 9, 76, 6); // ENROLL NOW sign
    g.fillStyle = '#c8102e'; g.font = 'bold 7px monospace'; g.textBaseline = 'top'; g.fillText('ENROLL NOW!', 52, 8);
    for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { const x = 6 + i * 26, y = 32 + r * 26; R(g, '#9aa3b0', x, y, 22, 12); R(g, '#5b6573', x + 4, y - 6, 12, 8); R(g, '#7ad6ff', x + 5, y - 5, 10, 5); circ(g, '#3a2a1e', x + 10, y + 16, 3); R(g, '#222', x + 6, y + 13, 1, 3); }
  },
  secretsociety(g) {
    night(g, 72);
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
