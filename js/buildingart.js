// Small pixel pictures for every Capital Project, drawn at 32x32 (shown beside them in the build list,
// the campus screen and Collegiopedia).
const S = 32;
const R = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const poly = (g, c, pts) => { g.fillStyle = c; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };
const circ = (g, c, x, y, r) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); };
const line = (g, c, w, pts) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
const win = (g, c, x, y, cols, rows, dx, dy, w = 2, h = 2) => { for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) R(g, c, x + i * dx, y + j * dy, w, h); };
const INK = '#2a2622', PAPER = '#f4efe0', GOLD = '#e3b341', RED = '#c8102e', BLUE = '#2b5ea8', GREEN = '#3f8a35', LIT = '#f3e3b0';

function backdrop(g, sky = '#a9cde8', ground = '#6fa84d') { R(g, sky, 0, 0, S, 24); R(g, ground, 0, 24, S, 8); R(g, 'rgba(0,0,0,.12)', 0, 24, S, 1); }

const ART = {
  library(g) { backdrop(g); R(g, '#9a8f7d', 3, 10, 26, 15); poly(g, '#7d7468', [[2, 10], [16, 3], [30, 10]]);
    for (let i = 0; i < 4; i++) { R(g, '#3d4f6b', 5 + i * 6.5, 13, 4, 8); circ(g, '#3d4f6b', 7 + i * 6.5, 13, 2); }
    R(g, '#7a221c', 12, 26, 4, 5); R(g, BLUE, 16, 26, 4, 5); R(g, GREEN, 20, 27, 3, 4); R(g, GOLD, 9, 27, 3, 4); }, // books on the lawn
  bursar(g) { R(g, '#d9cfb8', 0, 0, S, S); R(g, '#8c6a45', 2, 18, 28, 14); R(g, '#b8a07a', 4, 4, 24, 14); R(g, '#cfe8fa', 7, 6, 18, 10);
    for (let x = 9; x < 25; x += 3) R(g, '#8a95a3', x, 6, 1, 10); R(g, GOLD, 13, 20, 6, 6); R(g, '#8a6508', 15, 20, 2, 6); R(g, PAPER, 22, 21, 6, 4); R(g, '#9a8f7d', 23, 22, 4, 1); },
  recruitoffice(g) { backdrop(g); R(g, '#c9b48a', 4, 11, 22, 14); R(g, '#a68d5f', 3, 9, 24, 3); win(g, LIT, 7, 14, 4, 2, 5, 5, 3, 3); R(g, '#5a3b1e', 14, 19, 4, 6);
    R(g, '#555', 28, 3, 1, 22); poly(g, RED, [[29, 3], [29, 10], [20, 6.5]]); R(g, PAPER, 6, 26, 7, 5); R(g, BLUE, 7, 27, 5, 1); R(g, '#9a8f7d', 7, 29, 4, 1); },
  parking(g) { backdrop(g, '#bcd3e4'); R(g, '#8c8c84', 2, 5, 28, 20); for (let y = 5; y < 25; y += 6.5) { R(g, '#6b6b64', 2, y, 28, 2); }
    [[4, 8, RED], [12, 8, BLUE], [21, 14, GOLD], [6, 14, '#e6e6e6'], [15, 20, GREEN], [24, 20, RED]].forEach(([x, y, c]) => { R(g, c, x, y + 1, 6, 3); R(g, '#9fc3d9', x + 1, y, 3, 1); });
    R(g, '#2b5ea8', 25, 2, 6, 6); R(g, '#fff', 26.5, 3, 3, 4); R(g, '#2b5ea8', 27.5, 4, 1.5, 1); },
  quonset(g) { backdrop(g); g.fillStyle = '#9aa0a6'; g.beginPath(); g.ellipse(16, 25, 14, 13, 0, Math.PI, 0); g.fill();
    for (let x = 4; x < 29; x += 3) line(g, '#7d838a', 1, [[x, 25], [x, 25 - Math.sqrt(Math.max(0, 169 - ((x - 16) * 13 / 14) ** 2))]]); R(g, '#5a5f66', 13, 18, 6, 7); R(g, LIT, 6, 19, 3, 3); R(g, LIT, 23, 19, 3, 3); },
  science(g) { backdrop(g); R(g, '#b87a4b', 2, 8, 28, 17); R(g, '#8f5a33', 2, 7, 28, 2); win(g, LIT, 4, 10, 6, 2, 4.5, 6, 3, 4);
    R(g, PAPER, 12, 19, 8, 6); poly(g, '#4ade80', [[14, 18], [18, 18], [20, 24], [12, 24]]); R(g, PAPER, 15, 15, 2, 4); circ(g, '#bbf7d0', 16, 22, 1); },
  alumnihall(g) { backdrop(g); R(g, '#7a3b2e', 3, 10, 26, 15); poly(g, '#5e2a20', [[2, 10], [16, 3], [30, 10]]); win(g, LIT, 5, 13, 5, 2, 5, 6, 3, 3); R(g, '#3a2a1e', 14, 19, 4, 6);
    R(g, GOLD, 10, 6.5, 12, 3); R(g, '#7a3b2e', 12, 7.5, 8, 1); },
  tower(g) { R(g, '#bcd3e4', 0, 0, S, S); R(g, '#6fa84d', 0, 28, S, 4); R(g, '#8c8c84', 8, 1, 16, 28); R(g, '#a3a39a', 8, 1, 3, 28);
    for (let y = 3; y < 27; y += 3) R(g, '#5b5b55', 12, y, 11, 1.5); R(g, '#6b6b64', 6, 26, 20, 3); },
  finaid(g) { R(g, '#d9e6f2', 0, 0, S, S); R(g, PAPER, 3, 8, 26, 17); poly(g, '#d8cfb0', [[3, 8], [16, 17], [29, 8]]);
    R(g, '#e8f5e0', 9, 3, 20, 10); R(g, GREEN, 9, 3, 20, 2); R(g, '#9a8f7d', 11, 7, 10, 1); g.fillStyle = GREEN; g.font = 'bold 8px monospace'; g.textBaseline = 'top'; g.fillText('$', 22, 5);
    R(g, RED, 13, 19, 6, 4); },
  culture(g) { backdrop(g); R(g, '#c27a4a', 3, 9, 26, 16); R(g, '#a35f35', 3, 8, 26, 2);
    ['#c8102e', '#f2c230', '#2b5ea8', '#3f8a35', '#7f77dd'].forEach((c, i) => { R(g, c, 5 + i * 4.6, 11, 3, 8); poly(g, c, [[5 + i * 4.6, 19], [8 + i * 4.6, 19], [6.5 + i * 4.6, 21]]); });
    R(g, '#ffe2a8', 13, 21, 6, 4); },
  techtransfer(g) { R(g, '#dbe7f2', 0, 0, S, S); R(g, PAPER, 3, 8, 15, 20); for (let i = 0; i < 5; i++) R(g, '#9a8f7d', 5, 12 + i * 3, 10, 1); R(g, INK, 5, 9, 7, 2);
    circ(g, RED, 14, 24, 3); circ(g, '#fff6a0', 23, 11, 6); circ(g, '#fffbe0', 21.5, 9.5, 2); R(g, '#8a95a3', 20, 16, 6, 5); R(g, '#6b7280', 20, 18, 6, 1);
    for (let a = 0; a < 5; a++) { const t = -Math.PI / 2 + (a - 2) * 0.55; line(g, GOLD, 1, [[23 + Math.cos(t) * 8, 11 + Math.sin(t) * 8], [23 + Math.cos(t) * 10.5, 11 + Math.sin(t) * 10.5]]); } },
  recwall(g) { R(g, '#d0d4d9', 0, 0, S, S); poly(g, '#8fa0b4', [[4, 30], [10, 2], [28, 2], [28, 30]]);
    [[12, 6, RED], [18, 9, GOLD], [24, 5, GREEN], [14, 14, BLUE], [21, 17, RED], [11, 22, GOLD], [25, 23, GREEN], [17, 26, '#7f77dd']].forEach(([x, y, c]) => circ(g, c, x, y, 1.6));
    line(g, '#555', 1, [[19, 0], [19, 12]]); R(g, '#e8c29a', 18, 11, 3, 3); R(g, BLUE, 17, 14, 5, 5); line(g, INK, 1.2, [[18, 19], [16, 23]]); line(g, INK, 1.2, [[21, 19], [23, 21]]); },
  adjunctpool(g) { backdrop(g); R(g, '#a8a8a0', 3, 13, 26, 11); R(g, '#8c8c84', 3, 12, 26, 2); win(g, '#55554e', 6, 16, 4, 1, 6, 1, 3, 4);
    R(g, '#555', 2, 24, 3, 3); R(g, '#555', 27, 24, 3, 3); R(g, '#555', 14, 24, 2, 2); R(g, PAPER, 10, 5, 12, 6); g.fillStyle = INK; g.font = 'bold 5px monospace'; g.textBaseline = 'top'; g.fillText('RM 9B', 10.5, 5.8); },
  stadium(g) { R(g, '#a9cde8', 0, 0, S, S); g.fillStyle = '#c8b27a'; g.beginPath(); g.ellipse(16, 20, 15, 10, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#a8925a'; g.beginPath(); g.ellipse(16, 21, 11, 6, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#3d8a35'; g.beginPath(); g.ellipse(16, 21.5, 9.5, 4.8, 0, 0, Math.PI * 2); g.fill();
    for (let x = 9; x <= 23; x += 3.5) R(g, '#fff', x, 18, 1, 7); R(g, '#555', 2, 3, 1, 10); R(g, '#fffbe0', 0, 2, 5, 3); R(g, '#555', 29, 3, 1, 10); R(g, '#fffbe0', 27, 2, 5, 3); },
  brandoffice(g) { backdrop(g); R(g, '#555', 9, 17, 2, 8); R(g, '#555', 21, 17, 2, 8); R(g, '#fff', 3, 4, 26, 14); R(g, '#c94f4f', 3, 4, 26, 3);
    circ(g, '#c94f4f', 10, 12, 3.5); circ(g, '#fff', 10, 12, 1.5); R(g, '#9a8f7d', 16, 10, 10, 1.5); R(g, '#9a8f7d', 16, 13, 7, 1.5); g.fillStyle = '#c94f4f'; g.font = 'bold 5px monospace'; g.textBaseline = 'top'; g.fillText('TM', 24, 13); },
  intlcenter(g) { backdrop(g); R(g, '#5f8f7a', 3, 13, 26, 12); win(g, '#e8f1fa', 5, 16, 5, 2, 5, 4, 3, 2);
    circ(g, '#3b82c4', 16, 8, 6); poly(g, GREEN, [[12, 5], [15, 4], [16, 8], [13, 9]]); poly(g, GREEN, [[17, 9], [20, 7], [21, 11], [18, 12]]);
    [[3, RED], [8, GOLD], [24, BLUE], [29, '#fff']].forEach(([x, c]) => { R(g, '#555', x, 3, 1, 10); R(g, c, x + 1, 3, 3, 2); }); },
  online(g) { R(g, '#1f2933', 0, 0, S, S); R(g, '#3d4a57', 5, 9, 22, 14); R(g, '#7cd67c', 7, 11, 18, 10); poly(g, '#8a95a3', [[2, 25], [30, 25], [28, 29], [4, 29]]);
    g.strokeStyle = '#1f2933'; g.lineWidth = 1.5; [3, 6].forEach(r => { g.beginPath(); g.arc(16, 19, r, -Math.PI * .8, -Math.PI * .2); g.stroke(); }); circ(g, '#1f2933', 16, 19, 1.2); },
  investment(g) { R(g, '#cfe0ef', 0, 0, S, S); R(g, '#2f3b4a', 8, 2, 16, 28); for (let y = 4; y < 28; y += 3) R(g, '#8fbbe2', 10, y, 12, 1.5);
    R(g, 'rgba(20,24,31,.85)', 1, 10, 14, 10); line(g, '#4ade80', 1.2, [[2, 18], [5, 15], [8, 16], [11, 12], [14, 11]]); circ(g, GOLD, 25, 25, 4); R(g, '#8a6508', 24.3, 22.5, 1.4, 5); },
  gradschool(g) { backdrop(g); R(g, '#5a5f7a', 4, 10, 24, 14); poly(g, '#3f4359', [[2, 10], [16, 3], [30, 10]]); win(g, LIT, 6, 13, 6, 2, 3.8, 5, 2, 3); R(g, '#2a2622', 14, 18, 4, 6);
    poly(g, INK, [[8, 26], [16, 23], [24, 26], [16, 29]]); R(g, INK, 13, 27, 6, 3); R(g, GOLD, 23, 26, 1, 4); // a mortarboard on the lawn
    R(g, '#e8f5e0', 22, 1, 9, 6); g.fillStyle = GREEN; g.font = 'bold 6px monospace'; g.textBaseline = 'top'; g.fillText('$', 24.5, 1.2); },
  clearance(g) { R(g, '#a9cde8', 0, 0, S, 22); R(g, '#8c8577', 0, 22, S, 10); R(g, '#c9b48a', 16, 6, 14, 16); win(g, LIT, 18, 8, 3, 3, 4, 4, 2, 2);
    [[2, 16], [8, 18]].forEach(([x, y]) => { R(g, '#a8a090', x, y, 5, 6); poly(g, '#7d7468', [[x - 1, y], [x + 2.5, y - 3], [x + 6, y]]); }); R(g, '#f2b705', 2, 24, 10, 4); R(g, INK, 1, 28, 12, 2); R(g, '#c8102e', 13, 20, 2, 8); R(g, '#fff', 13, 22, 2, 1); },
  innovation(g) { R(g, '#cfe0ef', 0, 0, S, S); R(g, '#6fa84d', 0, 28, S, 4); R(g, '#7fb3e6', 3, 8, 9, 20); R(g, '#9fd3f4', 13, 3, 9, 25); R(g, '#5f8fb8', 23, 12, 7, 16);
    for (let y = 5; y < 27; y += 3) { R(g, 'rgba(255,255,255,.5)', 14, y, 7, 1); if (y > 9) R(g, 'rgba(255,255,255,.4)', 4, y, 7, 1); } circ(g, '#fff6a0', 26, 8, 3); R(g, '#c27a4a', 2, 24, 8, 4); },
  luxapts(g) { R(g, '#a9cde8', 0, 0, S, 22); R(g, '#6fa84d', 0, 22, S, 10); R(g, '#e9e2cf', 4, 3, 24, 20); win(g, '#4d6a8a', 6, 5, 5, 4, 4.5, 4.5, 3, 3); R(g, '#c9a227', 4, 2, 24, 2);
    R(g, '#2fb0d8', 6, 25, 20, 5); R(g, '#7fd8f2', 8, 26, 6, 1); R(g, RED, 27, 14, 3, 9); R(g, '#fff', 27, 16, 3, 1); },
  branchabroad(g) { R(g, '#f2c58a', 0, 0, S, 22); R(g, '#e3c88a', 0, 22, S, 10); R(g, '#f4efe0', 6, 12, 20, 11); circ(g, '#f4efe0', 16, 12, 6); circ(g, '#c9a227', 16, 11, 4.5); win(g, '#4d6a8a', 8, 15, 5, 2, 4, 4, 2, 3);
    [[3, 22], [29, 22]].forEach(([x, y]) => { R(g, '#8a5a2b', x, y - 10, 1, 10); poly(g, '#2f8a3a', [[x, y - 11], [x - 4, y - 7], [x + 4, y - 7]]); }); R(g, '#555', 16, 1, 1, 5); R(g, RED, 17, 1, 4, 3); },
  zoom(g) { R(g, '#2b3240', 0, 0, S, S); R(g, '#3d4a57', 2, 4, 28, 20); [[4, 6], [17, 6], [4, 15], [17, 15]].forEach(([x, y], i) => { R(g, ['#6d8fb0', '#8a7ab0', '#6fa88a', '#b08a6d'][i], x, y, 11, 7); circ(g, '#e8c29a', x + 5.5, y + 3, 1.8); R(g, '#2b3240', x + 3.5, y + 5, 4, 2); });
    R(g, '#8a95a3', 12, 26, 8, 2); circ(g, INK, 16, 2, 1.5); R(g, RED, 26, 25, 4, 4); }
};

export function drawBuildingArt(canvas, id) {
  canvas.width = S; canvas.height = S;
  const g = canvas.getContext('2d'); g.imageSmoothingEnabled = false;
  try { (ART[id] || ART.library)(g); } catch (e) { /* decoration only */ }
  g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 1; g.strokeRect(0.5, 0.5, S - 1, S - 1);
}
export const BUILDING_ART_IDS = Object.keys(ART);
