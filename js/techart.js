// Small pixel pictures for every Advancement (Civ II shows one beside each advance).
// Drawn at 32x32 from a handful of simple motifs, on a background colored by era.
const S = 32;
const R = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const poly = (g, c, pts) => { g.fillStyle = c; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };
const circ = (g, c, x, y, r) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); };
const win = (g, c, x, y, cols, rows, dx, dy, w = 2, h = 2) => { for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) R(g, c, x + i * dx, y + j * dy, w, h); };
const line = (g, c, w, pts) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };

const ERA_BG = [[1946, '#c9b48a', '#a68d5f'], [1966, '#e0a060', '#b8743a'], [1982, '#6fb3a8', '#3f8077'], [2000, '#7ea6d8', '#4a6fa8'], [2020, '#a98ad0', '#6e529a'], [2026, '#6b7280', '#3f4652']];
const INK = '#2a2622', PAPER = '#f4efe0', GOLD = '#e3b341', RED = '#c8102e', BLUE = '#2b5ea8', GREEN = '#3f8a35';

const person = (g, x, y, c) => { circ(g, '#e8c29a', x, y, 2.5); R(g, c, x - 3, y + 3, 6, 7); R(g, INK, x - 2, y + 10, 1.5, 3); R(g, INK, x + 0.5, y + 10, 1.5, 3); };
const MOTIF = {
  diploma(g) { R(g, PAPER, 6, 12, 20, 10); circ(g, PAPER, 6, 17, 3); circ(g, '#d8cfb0', 26, 17, 3); R(g, RED, 14, 11, 3, 12); poly(g, INK, [[8, 6], [16, 3], [24, 6], [16, 9]]); R(g, INK, 12, 7, 8, 3); },
  flask(g) { R(g, PAPER, 13, 5, 6, 8); poly(g, PAPER, [[13, 12], [19, 12], [26, 26], [6, 26]]); poly(g, '#4ade80', [[10, 19], [22, 19], [26, 26], [6, 26]]); circ(g, '#bbf7d0', 14, 22, 1.2); circ(g, '#bbf7d0', 18, 24, 1); R(g, INK, 12, 4, 8, 2); },
  people(g) { person(g, 9, 8, BLUE); person(g, 16, 6, RED); person(g, 23, 8, GREEN); },
  pair(g) { person(g, 11, 7, BLUE); person(g, 21, 7, '#d94f8a'); },
  book(g) { poly(g, '#7a221c', [[4, 9], [16, 11], [16, 27], [4, 25]]); poly(g, '#a8322a', [[28, 9], [16, 11], [16, 27], [28, 25]]); poly(g, PAPER, [[6, 9], [16, 10], [16, 25], [6, 23]]); poly(g, '#e6dfca', [[26, 9], [16, 10], [16, 25], [26, 23]]); for (let i = 0; i < 4; i++) { R(g, '#9a8f7d', 8, 13 + i * 3, 6, 1); R(g, '#9a8f7d', 18, 13 + i * 3, 6, 1); } },
  bridge(g) { R(g, '#3b82c4', 0, 22, S, 10); line(g, '#8c8c84', 2, [[2, 18], [30, 18]]); g.strokeStyle = '#6b6b64'; g.lineWidth = 2; g.beginPath(); g.arc(16, 30, 13, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); for (let x = 6; x <= 26; x += 5) R(g, '#6b6b64', x, 18, 1, 6); R(g, '#555', 3, 18, 2, 10); R(g, '#555', 27, 18, 2, 10); },
  blueprint(g) { R(g, '#1d4f91', 4, 5, 24, 22); g.globalAlpha = 0.4; for (let i = 6; i < 28; i += 4) { R(g, '#cfe3ff', i, 5, 1, 22); R(g, '#cfe3ff', 4, i, 24, 1); } g.globalAlpha = 1; g.strokeStyle = '#fff'; g.lineWidth = 1; g.strokeRect(8.5, 9.5, 7, 6); g.strokeRect(18.5, 12.5, 6, 9); g.strokeRect(9.5, 19.5, 6, 4); },
  door(g) { R(g, '#b8a07a', 6, 4, 20, 24); R(g, '#5a3b1e', 10, 9, 12, 19); poly(g, '#fff6c2', [[22, 9], [28, 6], [28, 31], [22, 28]]); circ(g, GOLD, 12, 19, 1.2); R(g, '#fff6c2', 4, 28, 24, 2); },
  handshake(g) { R(g, BLUE, 2, 12, 8, 7); R(g, '#7a3b2e', 22, 12, 8, 7); R(g, '#e8c29a', 9, 13, 8, 5); R(g, '#c99a6e', 15, 14, 8, 5); for (let i = 0; i < 3; i++) R(g, '#e8c29a', 16 + i * 2, 12, 1.5, 3); },
  building(g) { poly(g, '#d8cfb6', [[3, 12], [16, 4], [29, 12]]); R(g, '#e9e2cf', 5, 12, 22, 3); for (let i = 0; i < 5; i++) R(g, PAPER, 6 + i * 4.5, 15, 2.5, 10); R(g, '#bdb39a', 4, 25, 24, 3); },
  chart(g) { R(g, PAPER, 4, 4, 24, 24); line(g, INK, 1, [[7, 7], [7, 25], [26, 25]]); R(g, BLUE, 10, 18, 3, 7); R(g, BLUE, 15, 14, 3, 11); R(g, BLUE, 20, 9, 3, 16); line(g, RED, 1.5, [[9, 17], [15, 12], [20, 13], [25, 6]]); },
  briefcase(g) { R(g, '#6b4a2a', 5, 11, 22, 15); R(g, '#3f2a17', 12, 7, 8, 4); R(g, '#c9b48a', 14, 8, 4, 3); R(g, '#3f2a17', 5, 16, 22, 2); R(g, GOLD, 14, 15, 4, 4); },
  tv(g) { R(g, '#5a3b1e', 4, 8, 24, 18); R(g, '#9fc3d9', 7, 11, 14, 12); R(g, '#3d8a35', 7, 18, 14, 5); R(g, '#fff', 13, 19, 1, 3); circ(g, GOLD, 24, 13, 1.5); circ(g, GOLD, 24, 18, 1.5); line(g, INK, 1, [[12, 8], [8, 2]]); line(g, INK, 1, [[16, 8], [21, 2]]); },
  megaphone(g) { poly(g, RED, [[7, 13], [24, 5], [24, 27], [7, 19]]); R(g, '#8a8a8a', 3, 13, 5, 6); R(g, INK, 10, 19, 3, 7); line(g, '#fff', 1, [[27, 10], [30, 8]]); line(g, '#fff', 1, [[27, 16], [31, 16]]); line(g, '#fff', 1, [[27, 22], [30, 24]]); },
  globe(g) { circ(g, '#3b82c4', 16, 16, 12); poly(g, GREEN, [[9, 9], [15, 7], [16, 13], [12, 16], [8, 14]]); poly(g, GREEN, [[18, 16], [24, 14], [25, 21], [20, 25]]); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 1; g.beginPath(); g.ellipse(16, 16, 5, 12, 0, 0, Math.PI * 2); g.stroke(); line(g, 'rgba(255,255,255,.5)', 1, [[4, 16], [28, 16]]); },
  laptop(g) { R(g, '#3d4a57', 6, 7, 20, 14); R(g, '#9fd3f4', 8, 9, 16, 10); poly(g, '#8a95a3', [[3, 23], [29, 23], [27, 27], [5, 27]]); R(g, '#3d4a57', 6, 21, 20, 2); },
  play(g) { MOTIF.laptop(g); poly(g, RED, [[13, 11], [13, 17], [19, 14]]); },
  coins(g) { for (let i = 0; i < 4; i++) { R(g, '#b8860b', 5, 22 - i * 4, 12, 4); R(g, GOLD, 5, 22 - i * 4, 12, 2); } for (let i = 0; i < 3; i++) { R(g, '#b8860b', 16, 23 - i * 4, 12, 4); R(g, GOLD, 16, 23 - i * 4, 12, 2); } circ(g, GOLD, 22, 8, 5); R(g, '#8a6508', 21, 5, 2, 7); },
  test(g) { R(g, PAPER, 7, 3, 18, 26); for (let i = 0; i < 6; i++) { circ(g, i % 2 ? INK : '#c9c2a8', 11, 8 + i * 3.5, 1.2); R(g, '#9a8f7d', 14, 7 + i * 3.5, 8, 1); } line(g, RED, 2.5, [[5, 27], [27, 5]]); },
  webcam(g) { MOTIF.laptop(g); circ(g, INK, 16, 5, 2); person(g, 16, 11, BLUE); },
  robot(g) { R(g, '#b8c4d0', 7, 8, 18, 15); R(g, '#3d4a57', 9, 11, 14, 7); circ(g, '#7ad6ff', 13, 14, 2); circ(g, '#7ad6ff', 19, 14, 2); R(g, '#7ad6ff', 12, 19, 8, 1); R(g, '#8a95a3', 15, 3, 2, 5); circ(g, RED, 16, 3, 2); R(g, '#8a95a3', 4, 13, 3, 6); R(g, '#8a95a3', 25, 13, 3, 6); R(g, '#8a95a3', 11, 23, 10, 5); },
  badge(g) { circ(g, GOLD, 16, 13, 9); circ(g, '#f6d77a', 16, 13, 6); poly(g, BLUE, [[10, 19], [14, 21], [12, 30], [9, 27]]); poly(g, BLUE, [[22, 19], [18, 21], [20, 30], [23, 27]]); poly(g, '#b8860b', [[16, 8], [17.5, 12], [21, 12], [18, 14.5], [19, 18], [16, 16], [13, 18], [14, 14.5], [11, 12], [14.5, 12]]); },
  tvball(g) { MOTIF.tv(g); R(g, '#3d8a35', 7, 11, 14, 12); for (let x = 9; x < 21; x += 3) R(g, '#fff', x, 11, 1, 12); g.fillStyle = '#7a3b1e'; g.beginPath(); g.ellipse(14, 17, 5, 3, -0.4, 0, Math.PI * 2); g.fill(); R(g, '#fff', 12, 16, 4, 1); },
  coinsmed(g) { for (let i = 0; i < 4; i++) { R(g, '#b8860b', 5, 22 - i * 4, 12, 4); R(g, GOLD, 5, 22 - i * 4, 12, 2); } for (let i = 0; i < 3; i++) { R(g, '#b8860b', 16, 23 - i * 4, 12, 4); R(g, GOLD, 16, 23 - i * 4, 12, 2); }
    circ(g, '#fff', 22, 8, 6); R(g, RED, 20.5, 4, 3, 8); R(g, RED, 18, 6.5, 8, 3); },
  puzzle(g) { // two pieces sliding together
    const [r0, g0, b0] = g.getImageData(4, 28, 1, 1).data; R(g, RED, 21, 8, 9, 17); circ(g, `rgb(${r0},${g0},${b0})`, 21, 16.5, 3.4);
    R(g, BLUE, 2, 8, 12, 17); circ(g, BLUE, 15.5, 16.5, 3); R(g, '#1f4a88', 2, 23, 12, 2); R(g, '#9a0c22', 21, 23, 9, 2);
    line(g, '#fff', 1.3, [[6, 4], [12, 4]]); poly(g, '#fff', [[12, 2], [15, 4], [12, 6]]); line(g, '#fff', 1.3, [[26, 28], [20, 28]]); poly(g, '#fff', [[20, 26], [17, 28], [20, 30]]);
  },
  crosscoins(g) { for (let i = 0; i < 3; i++) { R(g, '#b8860b', 3, 24 - i * 4, 11, 4); R(g, GOLD, 3, 24 - i * 4, 11, 2); } for (let i = 0; i < 2; i++) { R(g, '#b8860b', 19, 24 - i * 4, 11, 4); R(g, GOLD, 19, 24 - i * 4, 11, 2); } R(g, '#f4efe0', 14, 3, 4, 22); R(g, '#f4efe0', 9, 8, 14, 4); R(g, '#d8cfb0', 17, 3, 1, 22); },
  buildings(g) { const b = (x, y, s) => { poly(g, '#d8cfb6', [[x - 1, y + 4 * s], [x + 5 * s, y], [x + 10 * s + 1, y + 4 * s]]); for (let i = 0; i < 3; i++) R(g, PAPER, x + 1 + i * 3 * s, y + 4 * s, 1.5 * s, 6 * s); R(g, '#bdb39a', x, y + 10 * s, 10 * s, 1.5); };
    b(3, 6, 1); b(19, 6, 1); b(3, 18, 1); b(19, 18, 1); },
  bigbuilding(g) { poly(g, '#d8cfb6', [[1, 11], [16, 2], [31, 11]]); R(g, '#e9e2cf', 2, 11, 28, 3); circ(g, GOLD, 16, 8, 1.5); for (let i = 0; i < 7; i++) R(g, PAPER, 3.5 + i * 3.8, 14, 2.4, 12); R(g, '#bdb39a', 1, 26, 30, 2); R(g, '#a89f86', 0, 28, 32, 2); },
  steeple(g) { MOTIF.laptop(g); R(g, '#9fd3f4', 8, 9, 16, 10); R(g, '#fff', 13, 12, 6, 7); poly(g, '#fff', [[12, 12], [16, 8.5], [20, 12]]); R(g, '#fff', 15.5, 5, 1, 4); R(g, '#fff', 14.5, 6, 3, 1); R(g, '#c9a227', 15, 15, 2, 4); R(g, '#7fb0e6', 13.5, 13, 1, 2); R(g, '#7fb0e6', 17.5, 13, 1, 2); },
  satellite(g) { R(g, '#14181f', 0, 0, S, S); for (let i = 0; i < 14; i++) R(g, '#dfe6ff', (i * 11) % 31, (i * 7) % 29, 1, 1); circ(g, '#c9ced6', 14, 16, 5); circ(g, '#e8ecf0', 13, 15, 2);
    line(g, '#c9ced6', 1, [[18, 19], [28, 27]]); line(g, '#c9ced6', 1, [[17, 20], [24, 29]]); line(g, '#c9ced6', 1, [[11, 20], [4, 29]]); line(g, '#c9ced6', 1, [[10, 19], [2, 26]]);
    g.strokeStyle = '#ff6b5b'; g.lineWidth = 1; [4, 7].forEach(r => { g.beginPath(); g.arc(14, 16, r + 5, -1.2, -0.4); g.stroke(); }); },
  bulldozer(g) { R(g, '#a9cde8', 0, 0, S, 22); R(g, '#8c8577', 0, 22, S, 10); R(g, '#b87a4b', 20, 6, 10, 16); win(g, '#4d5966', 22, 8, 2, 3, 4, 4); poly(g, '#8c8577', [[18, 22], [21, 14], [26, 22]]);
    R(g, '#f2b705', 4, 14, 12, 7); R(g, '#f2b705', 8, 10, 6, 5); R(g, '#9fc3d9', 9, 11, 4, 3); R(g, INK, 3, 21, 14, 4); circ(g, '#555', 6, 23, 1.5); circ(g, '#555', 14, 23, 1.5); poly(g, '#8a8a8a', [[1, 13], [4, 13], [4, 25], [0, 25]]); },
  labpark(g) { R(g, '#a9cde8', 0, 0, S, 22); R(g, '#6fa84d', 0, 22, S, 10); R(g, '#e6e8ec', 4, 10, 16, 12); win(g, '#4d6a8a', 6, 12, 4, 2, 3.5, 5, 2, 3); R(g, '#e6e8ec', 21, 14, 8, 8); R(g, '#7ad6ff', 22, 15, 6, 6);
    [[3, 26], [12, 27], [26, 26]].forEach(([x, y]) => { circ(g, '#2f6b2a', x, y - 3, 3); R(g, '#5a3b1e', x - .5, y - 1, 1, 3); }); poly(g, '#4ade80', [[11, 3], [15, 3], [16, 8], [10, 8]]); R(g, PAPER, 12, 1, 2, 3); },
  plane(g) { R(g, '#a9cde8', 0, 0, S, S); circ(g, '#3b82c4', 16, 30, 14); poly(g, GREEN, [[6, 24], [12, 21], [16, 26], [10, 30]]); line(g, '#fff', 1, [[2, 14], [10, 12], [18, 13]]);
    poly(g, '#fff', [[8, 10], [26, 6], [28, 8], [12, 13]]); poly(g, '#e6e8ec', [[16, 8], [22, 2], [24, 3], [20, 9]]); poly(g, '#e6e8ec', [[17, 11], [21, 16], [19, 16], [14, 12]]); R(g, RED, 25, 6, 3, 2); },
  freecc(g) { MOTIF.door(g); R(g, '#3f8a35', 2, 2, 28, 7); g.fillStyle = '#fff'; g.font = 'bold 7px monospace'; g.textBaseline = 'top'; g.fillText('$0', 12, 2.5); },
  exchange(g) { // two arrows trading places
    R(g, PAPER, 3, 5, 9, 9); R(g, '#9a8f7d', 5, 8, 5, 1); R(g, '#9a8f7d', 5, 10, 4, 1); R(g, PAPER, 20, 18, 9, 9); R(g, '#9a8f7d', 22, 21, 5, 1); R(g, '#9a8f7d', 22, 23, 4, 1);
    line(g, BLUE, 2.5, [[13, 9], [24, 9], [24, 15]]); poly(g, BLUE, [[20, 14], [28, 14], [24, 18]]);
    line(g, RED, 2.5, [[19, 23], [8, 23], [8, 17]]); poly(g, RED, [[4, 18], [12, 18], [8, 14]]);
  },
  checklist(g) { R(g, PAPER, 6, 3, 20, 26); R(g, '#9a8f7d', 13, 2, 6, 3);
    [0, 1, 2, 3, 4].forEach(i => { const y = 7 + i * 4.5; R(g, '#fff', 8, y, 4, 4); g.strokeStyle = INK; g.lineWidth = 1; g.strokeRect(8.5, y + .5, 3, 3); R(g, '#9a8f7d', 14, y + 1.5, 9 - (i % 2) * 3, 1);
      if (i < 3) line(g, GREEN, 1.5, [[8.5, y + 2], [10, y + 3.5], [13, y - 0.5]]); else if (i === 3) line(g, RED, 1.3, [[8.5, y + .5], [11.5, y + 3.5]]); });
  },
  scissors(g) { circ(g, RED, 9, 23, 4); circ(g, RED, 23, 23, 4); circ(g, PAPER, 9, 23, 2); circ(g, PAPER, 23, 23, 2); line(g, '#8a95a3', 3, [[11, 20], [22, 4]]); line(g, '#aab4c0', 3, [[21, 20], [10, 4]]); },
  stocks(g) { R(g, '#14181f', 3, 4, 26, 24); line(g, '#4ade80', 1.5, [[5, 22], [10, 17], [14, 19], [19, 10], [23, 12], [27, 6]]); for (let i = 0; i < 4; i++) R(g, '#3a4352', 5, 8 + i * 5, 22, 1); circ(g, GOLD, 24, 22, 3.5); R(g, '#8a6508', 23.3, 20, 1.4, 4); },
  pin(g) { R(g, '#cfe3b0', 3, 5, 26, 22); line(g, '#c9a94a', 1, [[3, 14], [29, 18]]); line(g, '#9ab8d8', 2, [[12, 5], [16, 27]]); circ(g, RED, 20, 11, 5); poly(g, RED, [[16, 13], [24, 13], [20, 22]]); circ(g, '#fff', 20, 11, 2); },
  crest(g) { poly(g, '#7a1f3d', [[6, 5], [26, 5], [26, 16], [16, 28], [6, 16]]); poly(g, GOLD, [[9, 8], [23, 8], [23, 16], [16, 24], [9, 16]]); poly(g, '#7a1f3d', [[12, 11], [20, 11], [20, 15], [16, 20], [12, 15]]); R(g, GOLD, 15, 12, 2, 6); },
  envelope(g) { R(g, PAPER, 4, 8, 24, 17); poly(g, '#d8cfb0', [[4, 8], [16, 18], [28, 8]]); line(g, '#9a8f7d', 1, [[4, 25], [13, 16]]); line(g, '#9a8f7d', 1, [[28, 25], [19, 16]]); circ(g, RED, 16, 17, 3); },
  gear(g) { for (let a = 0; a < 8; a++) { const t = a * Math.PI / 4; R(g, '#6b7280', 16 + Math.cos(t) * 10 - 2.5, 16 + Math.sin(t) * 10 - 2.5, 5, 5); } circ(g, '#8a95a3', 16, 16, 9); circ(g, '#3d4a57', 16, 16, 3.5); },
  bus(g) { R(g, '#f2b705', 3, 9, 26, 15); for (let i = 0; i < 5; i++) R(g, '#cfe8fa', 5 + i * 4.6, 11, 3.5, 5); R(g, INK, 3, 18, 26, 1); circ(g, INK, 9, 25, 3); circ(g, INK, 23, 25, 3); circ(g, '#8a8a8a', 9, 25, 1.2); circ(g, '#8a8a8a', 23, 25, 1.2); },
  arrows(g) { R(g, '#cfe3b0', 3, 3, 26, 26); line(g, RED, 2.5, [[7, 22], [16, 14], [24, 8]]); poly(g, RED, [[25, 5], [27, 12], [20, 9]]); line(g, BLUE, 2.5, [[24, 24], [12, 21], [6, 13]]); poly(g, BLUE, [[4, 9], [10, 13], [4, 16]]); },
  stadium(g) { g.fillStyle = '#9aa0a8'; g.beginPath(); g.ellipse(16, 18, 14, 9, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#3d8a35'; g.beginPath(); g.ellipse(16, 19, 9, 5, 0, 0, Math.PI * 2); g.fill(); for (let x = 9; x <= 23; x += 3.5) R(g, '#fff', x, 16, 1, 6); R(g, '#555', 4, 3, 1, 10); R(g, '#fffbe0', 2, 2, 5, 3); R(g, '#555', 27, 3, 1, 10); R(g, '#fffbe0', 25, 2, 5, 3); },
  network(g) { const pts = [[16, 7], [7, 14], [25, 14], [10, 25], [22, 25]]; pts.forEach(a => pts.forEach(b => line(g, '#e9e2cf', 1, [a, b]))); pts.forEach(([x, y], i) => circ(g, i ? BLUE : GOLD, x, y, 3.5)); },
  flag(g) { R(g, '#6b6b64', 7, 3, 2, 26); poly(g, RED, [[9, 4], [27, 7], [9, 16]]); R(g, '#bdb39a', 4, 27, 8, 3); circ(g, GOLD, 8, 3, 1.5); },
  barn(g) { R(g, '#d9b44a', 0, 22, S, 10); for (let x = 1; x < S; x += 3) R(g, '#b8902e', x, 23, 1, 9); R(g, '#a8322a', 6, 11, 16, 12); poly(g, '#7a221c', [[4, 11], [14, 4], [24, 11]]); R(g, PAPER, 11, 15, 6, 8); R(g, '#c8ccd2', 24, 6, 5, 16); circ(g, '#aab0b8', 26.5, 6, 2.5); },
  cross(g) { R(g, GOLD, 14, 4, 4, 24); R(g, GOLD, 8, 10, 16, 4); R(g, '#b8860b', 17, 4, 1, 24); },
  nocross(g) { g.globalAlpha = 0.5; MOTIF.cross(g); g.globalAlpha = 1; line(g, RED, 2.5, [[6, 6], [26, 26]]); },
  merge(g) { R(g, '#b8a88a', 3, 12, 10, 14); poly(g, '#8a7a5e', [[2, 12], [8, 7], [14, 12]]); R(g, '#c9b0d8', 19, 12, 10, 14); poly(g, '#9a7ab0', [[18, 12], [24, 7], [30, 12]]); R(g, GOLD, 13, 18, 6, 3); },
  atom(g) { g.strokeStyle = '#7ad6ff'; g.lineWidth = 1.3; for (let a = 0; a < 3; a++) { g.beginPath(); g.ellipse(16, 16, 12, 4.5, a * Math.PI / 3, 0, Math.PI * 2); g.stroke(); } circ(g, RED, 16, 16, 3); },
  football(g) { g.fillStyle = '#7a3b1e'; g.beginPath(); g.ellipse(16, 16, 12, 7, -0.6, 0, Math.PI * 2); g.fill(); line(g, '#fff', 1.2, [[11, 20], [21, 12]]); for (let i = 0; i < 4; i++) line(g, '#fff', 1, [[13 + i * 2.2, 14.5 + i * -1.8], [15 + i * 2.2, 17 + i * -1.8]]); },
  rocket(g) { poly(g, '#e6e8ec', [[16, 3], [21, 11], [21, 22], [11, 22], [11, 11]]); poly(g, RED, [[16, 3], [21, 11], [11, 11]]); poly(g, RED, [[11, 17], [6, 25], [11, 22]]); poly(g, RED, [[21, 17], [26, 25], [21, 22]]); circ(g, '#7ad6ff', 16, 14, 2.2); poly(g, '#ff9a1a', [[12, 22], [20, 22], [16, 30]]); poly(g, GOLD, [[14, 22], [18, 22], [16, 27]]); },
  bulb(g) { circ(g, '#fff6a0', 16, 13, 8); circ(g, '#fffbe0', 14, 11, 3); R(g, '#8a95a3', 12, 20, 8, 6); R(g, '#6b7280', 12, 22, 8, 1); R(g, '#6b7280', 12, 24, 8, 1); for (let a = 0; a < 6; a++) { const t = -Math.PI / 2 + (a - 2.5) * 0.5; line(g, GOLD, 1, [[16 + Math.cos(t) * 10, 13 + Math.sin(t) * 10], [16 + Math.cos(t) * 13, 13 + Math.sin(t) * 13]]); } },
  phone(g) { R(g, INK, 10, 3, 12, 26); R(g, '#7ad6ff', 12, 6, 8, 16); R(g, RED, 13, 9, 6, 2); R(g, '#fff', 13, 13, 6, 1); R(g, '#fff', 13, 15, 4, 1); circ(g, '#8a95a3', 16, 25.5, 1.5); },
  ivy(g) { R(g, '#8b3a2b', 0, 0, S, S); for (let y = 2; y < S; y += 5) for (let x = (y % 2) * 3; x < S; x += 6) R(g, '#6b2a1e', x, y, 5, 1); [[6, 6], [12, 12], [20, 8], [8, 20], [16, 22], [24, 18], [26, 26]].forEach(([x, y]) => { poly(g, GREEN, [[x, y - 4], [x + 4, y], [x, y + 3], [x - 4, y]]); R(g, '#2f6b2a', x, y - 3, 1, 6); }); },
  lifebuoy(g) { circ(g, '#fff', 16, 16, 12); circ(g, 'rgba(0,0,0,0)', 16, 16, 6); for (let a = 0; a < 4; a++) { g.fillStyle = RED; g.beginPath(); g.arc(16, 16, 12, a * Math.PI / 2 + 0.2, a * Math.PI / 2 + 0.75); g.arc(16, 16, 6, a * Math.PI / 2 + 0.75, a * Math.PI / 2 + 0.2, true); g.fill(); } g.globalCompositeOperation = 'destination-out'; circ(g, '#000', 16, 16, 6); g.globalCompositeOperation = 'source-over'; },
  scroll(g) { R(g, PAPER, 7, 6, 18, 20); circ(g, '#d8cfb0', 7, 6, 3); circ(g, '#d8cfb0', 25, 26, 3); R(g, '#d8cfb0', 4, 6, 3, 1); for (let i = 0; i < 5; i++) R(g, '#9a8f7d', 10, 10 + i * 3, 12, 1); R(g, INK, 10, 9, 5, 2); g.fillStyle = BLUE; g.font = 'bold 7px monospace'; g.fillText('III', 14, 25); },
  gift(g) { R(g, RED, 6, 13, 20, 14); R(g, '#a00d25', 5, 10, 22, 4); R(g, GOLD, 14, 10, 4, 17); poly(g, GOLD, [[16, 10], [9, 4], [9, 9]]); poly(g, GOLD, [[16, 10], [23, 4], [23, 9]]); },
  ninety(g) { R(g, PAPER, 5, 5, 22, 22); g.fillStyle = INK; g.font = 'bold 9px monospace'; g.textBaseline = 'middle'; g.fillText('90', 7, 12); g.fillStyle = RED; g.fillText('10', 17, 21); line(g, INK, 1.2, [[22, 7], [10, 25]]); }
};
const TECH_MOTIF = {
  gibill: 'diploma', fedresearch: 'flask', alumni: 'people', greatbooks: 'book', bridges: 'bridge', masterplan: 'blueprint',
  openadmissions: 'door', coeducation: 'pair', affirmative: 'handshake', newdepts: 'buildings', becomeuniv: 'bigbuilding',
  enrollmgmt: 'chart', adjunctification: 'briefcase', tvcontracts: 'tv', branding: 'megaphone', intlagents: 'globe', opm: 'laptop',
  moocs: 'play', endowment: 'coins', testoptional: 'test', hyflex: 'webcam', genai: 'robot', adultlearners: 'badge',
  progprior: 'checklist', hedgefund: 'stocks', regional: 'puzzle', legacy: 'crest', earlydecision: 'envelope', workforce: 'gear',
  dualenroll: 'bus', realignment: 'arrows', stadiumbubble: 'stadium', unified: 'network', transferguarantee: 'exchange', flagship: 'flag',
  extension: 'barn', jesuit: 'cross', sistermerger: 'merge', nationallab: 'atom', outofstate: 'pin', football: 'football',
  dropdenom: 'nocross', grants: 'envelope', denomfunding: 'crosscoins', onlineministry: 'steeple', defenselab: 'rocket', incubator: 'bulb', superbowl: 'tvball', ndea: 'satellite', urbanrenewal: 'bulldozer', researchpark: 'labpark', global: 'plane', promise: 'freecc',
  windfall: 'coinsmed', leadgen: 'phone', ninetyten: 'ninety', ivycovered: 'ivy', alumnirescue: 'lifebuoy', title3: 'scroll', megadonor: 'gift'
};
export const TECH_MOTIFS = TECH_MOTIF;

export function drawTechArt(canvas, tech) {
  canvas.width = S; canvas.height = S;
  const g = canvas.getContext('2d'); g.imageSmoothingEnabled = false;
  const year = tech && tech.year || 1946, bg = [...ERA_BG].reverse().find(e => year >= e[0]) || ERA_BG[0];
  for (let y = 0; y < S; y++) { g.fillStyle = y < S / 2 ? bg[1] : bg[2]; g.fillRect(0, y, S, 1); }
  g.fillStyle = bg[1]; g.fillRect(0, 0, S, S); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, S / 2, S, S / 2);
  try { (MOTIF[TECH_MOTIF[tech && tech.id]] || MOTIF.book)(g); } catch (e) { /* a picture is decoration */ }
  g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 1; g.strokeRect(0.5, 0.5, S - 1, S - 1);
}
// <canvas data-tech-art="id"> anywhere inside el gets its picture
export function paintTechArt(el, techById) {
  el.querySelectorAll('canvas[data-tech-art]').forEach(c => drawTechArt(c, techById(c.dataset.techArt)));
}
