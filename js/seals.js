// Original seals drawn on canvas: the game's title seal and one per university system.
// No real institution's seal is copied; emblems are simple generic symbols.
import { CIVS, sysLabel, systemName } from './game.js';

const ROMAN_1946 = 'MCMXLVI';

// text around a circle; top runs clockwise over the top, bottom reads left-to-right under the bottom
function ringText(ctx, text, cx, cy, r, { top = true, size = 14, color = '#000', spread = 1 } = {}) {
  ctx.save();
  ctx.font = `bold ${size}px Versa, Georgia, serif`; ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const chars = [...text], widths = chars.map(c => ctx.measureText(c).width + size * 0.12 * spread);
  const total = widths.reduce((a, b) => a + b, 0), arc = total / r;
  let a = top ? -Math.PI / 2 - arc / 2 : Math.PI / 2 + arc / 2;
  chars.forEach((c, i) => {
    const w = widths[i], mid = top ? a + w / 2 / r : a - w / 2 / r;
    ctx.save(); ctx.translate(cx + Math.cos(mid) * r, cy + Math.sin(mid) * r);
    ctx.rotate(top ? mid + Math.PI / 2 : mid - Math.PI / 2);
    ctx.fillText(c, 0, 0); ctx.restore();
    a = top ? a + w / r : a - w / r;
  });
  ctx.restore();
}
function beads(ctx, cx, cy, r, n, size, color) {
  ctx.fillStyle = color;
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, size, 0, Math.PI * 2); ctx.fill(); }
}
function star(ctx, x, y, r, color) {
  ctx.fillStyle = color; ctx.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  ctx.closePath(); ctx.fill();
}

// ----- emblems (drawn in a unit box centered on 0,0 with radius ~1) -----
const EMBLEMS = {
  // an open book with a torch and laurel: the title seal
  title(ctx, ink, light) {
    laurel(ctx, ink);
    torch(ctx, ink, light, 0, -0.18, 0.62);
    book(ctx, ink, light, 0, 0.42, 0.62);
  },
  directional(ctx, ink, light) { // compass rose
    ctx.fillStyle = ink;
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4, long = i % 2 === 0 ? 0.95 : 0.55, w = i % 2 === 0 ? 0.16 : 0.12;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * long, Math.sin(a) * long);
      ctx.lineTo(Math.cos(a + Math.PI / 2) * w, Math.sin(a + Math.PI / 2) * w); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = light; ctx.beginPath(); ctx.moveTo(Math.cos(a) * long, Math.sin(a) * long);
      ctx.lineTo(Math.cos(a - Math.PI / 2) * w, Math.sin(a - Math.PI / 2) * w); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill(); ctx.fillStyle = ink;
    }
    ctx.beginPath(); ctx.arc(0, 0, 0.12, 0, Math.PI * 2); ctx.fill();
  },
  ivy(ctx, ink, light) { // a three-lobed ivy leaf on a stem
    ctx.strokeStyle = ink; ctx.lineWidth = 0.07; ctx.beginPath(); ctx.moveTo(0, 0.95); ctx.quadraticCurveTo(0.1, 0.5, 0, 0.15); ctx.stroke();
    ctx.fillStyle = ink;
    const lobe = (a, s) => { ctx.save(); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(0, 0.1); ctx.bezierCurveTo(-0.38 * s, -0.05, -0.32 * s, -0.62 * s, 0, -0.8 * s); ctx.bezierCurveTo(0.32 * s, -0.62 * s, 0.38 * s, -0.05, 0, 0.1); ctx.fill(); ctx.restore(); };
    lobe(0, 1); lobe(-1.05, 0.8); lobe(1.05, 0.8);
    ctx.strokeStyle = light; ctx.lineWidth = 0.04; [0, -1.05, 1.05].forEach(a => { ctx.save(); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(0, 0.05); ctx.lineTo(0, -0.55); ctx.stroke(); ctx.restore(); });
  },
  protestant(ctx, ink, light) { // a plain cross on a hilltop
    ctx.fillStyle = ink; ctx.beginPath(); ctx.moveTo(-0.95, 0.85); ctx.quadraticCurveTo(0, 0.25, 0.95, 0.85); ctx.closePath(); ctx.fill();
    ctx.fillRect(-0.08, -0.85, 0.16, 1.25); ctx.fillRect(-0.42, -0.5, 0.84, 0.15);
  },
  tech(ctx, ink, light) { // a gear
    ctx.fillStyle = ink; ctx.beginPath();
    for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12, r = i % 3 === 2 ? 0.7 : 0.92; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = light; ctx.beginPath(); ctx.arc(0, 0, 0.3, 0, Math.PI * 2); ctx.fill();
  },
  online(ctx, ink, light) { // a laptop sending out signal arcs
    ctx.fillStyle = ink; ctx.fillRect(-0.55, 0.05, 1.1, 0.62); ctx.fillStyle = light; ctx.fillRect(-0.45, 0.13, 0.9, 0.46);
    ctx.fillStyle = ink; ctx.beginPath(); ctx.moveTo(-0.75, 0.72); ctx.lineTo(0.75, 0.72); ctx.lineTo(0.85, 0.85); ctx.lineTo(-0.85, 0.85); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = 0.1; ctx.lineCap = 'round';
    [0.25, 0.5, 0.75].forEach(r => { ctx.beginPath(); ctx.arc(0, -0.15, r, -Math.PI * 0.78, -Math.PI * 0.22); ctx.stroke(); });
    ctx.beginPath(); ctx.arc(0, -0.15, 0.07, 0, Math.PI * 2); ctx.fill();
  },
  forprofit(ctx, ink, light) { // a dollar sign over a strip-mall roofline
    ctx.fillStyle = ink; ctx.fillRect(-0.9, 0.55, 1.8, 0.3); for (let i = -3; i <= 3; i++) ctx.fillRect(i * 0.25 - 0.05, 0.4, 0.1, 0.15);
    ctx.font = 'bold 1.25px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('$', 0, -0.2);
  },
  darkacademia(ctx, ink, light) { // a gothic arched window under a crescent moon
    ctx.fillStyle = ink; ctx.beginPath(); ctx.moveTo(-0.45, 0.9); ctx.lineTo(-0.45, -0.1); ctx.quadraticCurveTo(-0.45, -0.55, 0, -0.75); ctx.quadraticCurveTo(0.45, -0.55, 0.45, -0.1); ctx.lineTo(0.45, 0.9); ctx.closePath(); ctx.fill();
    ctx.fillStyle = light; ctx.fillRect(-0.3, -0.05, 0.24, 0.8); ctx.fillRect(0.06, -0.05, 0.24, 0.8);
    ctx.beginPath(); ctx.arc(0, -0.32, 0.13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = ink; ctx.beginPath(); ctx.arc(0.72, -0.62, 0.2, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = light; ctx.beginPath(); ctx.arc(0.8, -0.68, 0.17, 0, Math.PI * 2); ctx.fill();
  },
  cc(ctx, ink, light) { book(ctx, ink, light, 0, 0.1, 0.9); }, // open door to learning: a plain open book
  ff(ctx, ink, light) { // a football
    ctx.save(); ctx.rotate(-0.6); ctx.fillStyle = ink; ctx.beginPath(); ctx.ellipse(0, 0, 0.9, 0.52, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = light; ctx.lineWidth = 0.06; ctx.beginPath(); ctx.moveTo(-0.42, 0); ctx.lineTo(0.42, 0); ctx.stroke();
    for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * 0.12, -0.1); ctx.lineTo(i * 0.12, 0.1); ctx.stroke(); }
    ctx.beginPath(); ctx.ellipse(-0.62, 0, 0.06, 0.3, 0, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.ellipse(0.62, 0, 0.06, 0.3, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  },
  uc(ctx, ink, light) { // a rising sun over the sea
    ctx.fillStyle = ink; ctx.beginPath(); ctx.arc(0, 0.25, 0.48, Math.PI, 0); ctx.fill();
    for (let i = 0; i < 9; i++) { const a = Math.PI + (i + 0.5) / 9 * Math.PI; ctx.save(); ctx.translate(0, 0.25); ctx.rotate(a); ctx.fillRect(0.58, -0.05, 0.36, 0.1); ctx.restore(); }
    ctx.fillStyle = ink; [0.42, 0.6, 0.78].forEach((y, i) => { ctx.fillRect(-0.8 + i * 0.12, y, 1.6 - i * 0.24, 0.08); });
  },
  landgrant(ctx, ink, light) { // a sheaf of wheat
    ctx.strokeStyle = ink; ctx.lineWidth = 0.06;
    [-0.35, -0.17, 0, 0.17, 0.35].forEach(a => { ctx.save(); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(0, 0.95); ctx.lineTo(0, -0.35); ctx.stroke();
      ctx.fillStyle = ink; for (let k = 0; k < 4; k++) { const y = -0.4 - k * 0.14; ctx.beginPath(); ctx.ellipse(-0.07, y, 0.06, 0.11, -0.5, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.ellipse(0.07, y, 0.06, 0.11, 0.5, 0, Math.PI * 2); ctx.fill(); } ctx.restore(); });
    ctx.fillStyle = light; ctx.fillRect(-0.4, 0.3, 0.8, 0.14); ctx.strokeStyle = ink; ctx.lineWidth = 0.04; ctx.strokeRect(-0.4, 0.3, 0.8, 0.14);
  },
  catholic(ctx, ink, light) { // a chapel bell tower
    ctx.fillStyle = ink;
    ctx.fillRect(-0.32, -0.15, 0.64, 1.05);
    ctx.beginPath(); ctx.moveTo(-0.42, -0.15); ctx.lineTo(0, -0.85); ctx.lineTo(0.42, -0.15); ctx.closePath(); ctx.fill();
    ctx.fillStyle = light; ctx.beginPath(); ctx.arc(0, 0.12, 0.14, Math.PI, 0); ctx.lineTo(0.14, 0.32); ctx.lineTo(-0.14, 0.32); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0.7, 0.13, Math.PI, 0); ctx.lineTo(0.13, 0.9); ctx.lineTo(-0.13, 0.9); ctx.closePath(); ctx.fill();
    ctx.fillStyle = ink; ctx.beginPath(); ctx.arc(0, 0.24, 0.07, 0, Math.PI * 2); ctx.fill();
  },
  hbcu(ctx, ink, light) { torch(ctx, ink, light, 0, 0, 1); }, // the torch of learning
  ivyplus(ctx, ink, light) { // an iron gate between two brick piers
    ctx.fillStyle = ink;
    ctx.fillRect(-0.82, -0.35, 0.26, 1.15); ctx.fillRect(0.56, -0.35, 0.26, 1.15); // piers
    ctx.fillRect(-0.88, -0.45, 0.38, 0.12); ctx.fillRect(0.5, -0.45, 0.38, 0.12); // caps
    ctx.beginPath(); ctx.arc(-0.69, -0.52, 0.08, 0, Math.PI * 2); ctx.arc(0.69, -0.52, 0.08, 0, Math.PI * 2); ctx.fill(); // finials
    ctx.strokeStyle = ink; ctx.lineWidth = 0.05;
    for (let x = -0.46; x <= 0.47; x += 0.115) { const top = -0.15 - 0.42 * Math.cos(x / 0.56 * Math.PI / 2); ctx.beginPath(); ctx.moveTo(x, 0.8); ctx.lineTo(x, top); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - 0.035, top); ctx.lineTo(x, top - 0.08); ctx.lineTo(x + 0.035, top); ctx.fill(); }
    ctx.lineWidth = 0.06; ctx.beginPath(); ctx.moveTo(-0.56, 0.05); ctx.lineTo(0.56, 0.05); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-0.56, 0.62); ctx.lineTo(0.56, 0.62); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-0.56, -0.12); ctx.quadraticCurveTo(0, -0.7, 0.56, -0.12); ctx.stroke(); // arch
    ctx.fillStyle = light; ctx.beginPath(); ctx.arc(0, 0.34, 0.1, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 0.04; ctx.stroke(); // crest
  },
  megau(ctx, ink, light) { // the white whale: everyone wants to land it
    ctx.save(); ctx.scale(1.3, 1.3); ctx.translate(-0.05, -0.12); ctx.fillStyle = ink;
    ctx.beginPath(); ctx.ellipse(-0.08, 0.28, 0.62, 0.34, 0, 0, Math.PI * 2); ctx.fill(); // body
    ctx.beginPath(); ctx.moveTo(0.45, 0.2); ctx.quadraticCurveTo(0.72, 0.1, 0.78, -0.18); ctx.lineTo(0.95, -0.34); ctx.lineTo(0.8, -0.05); ctx.lineTo(0.98, 0.02); ctx.lineTo(0.74, 0.08); ctx.quadraticCurveTo(0.68, 0.32, 0.45, 0.42); ctx.closePath(); ctx.fill(); // tail
    ctx.fillStyle = light; ctx.beginPath(); ctx.ellipse(-0.1, 0.42, 0.48, 0.14, 0, 0, Math.PI); ctx.fill(); // white belly
    ctx.beginPath(); ctx.arc(-0.42, 0.18, 0.06, 0, Math.PI * 2); ctx.fill(); // eye
    ctx.strokeStyle = ink; ctx.lineWidth = 0.07; ctx.lineCap = 'round'; // the spout, shaped like a wi-fi signal
    [0.16, 0.3, 0.44].forEach(r => { ctx.beginPath(); ctx.arc(-0.2, -0.02, r, -Math.PI * 0.75, -Math.PI * 0.25); ctx.stroke(); });
    ctx.beginPath(); ctx.moveTo(-0.2, -0.04); ctx.lineTo(-0.2, -0.14); ctx.stroke();
    ctx.restore();
  }
};
function book(ctx, ink, light, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = ink;
  ctx.beginPath(); ctx.moveTo(0, -0.3); ctx.quadraticCurveTo(-0.45, -0.5, -0.95, -0.35); ctx.lineTo(-0.95, 0.4); ctx.quadraticCurveTo(-0.45, 0.25, 0, 0.45); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(0, -0.3); ctx.quadraticCurveTo(0.45, -0.5, 0.95, -0.35); ctx.lineTo(0.95, 0.4); ctx.quadraticCurveTo(0.45, 0.25, 0, 0.45); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = light; ctx.lineWidth = 0.05;
  for (let i = 0; i < 4; i++) { const yy = -0.2 + i * 0.15; ctx.beginPath(); ctx.moveTo(-0.8, yy); ctx.quadraticCurveTo(-0.4, yy - 0.1, -0.12, yy + 0.05); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0.8, yy); ctx.quadraticCurveTo(0.4, yy - 0.1, 0.12, yy + 0.05); ctx.stroke(); }
  ctx.restore();
}
function torch(ctx, ink, light, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = ink;
  ctx.beginPath(); ctx.moveTo(-0.12, 0.95); ctx.lineTo(0.12, 0.95); ctx.lineTo(0.2, 0.05); ctx.lineTo(-0.2, 0.05); ctx.closePath(); ctx.fill();
  ctx.fillRect(-0.32, -0.05, 0.64, 0.14);
  ctx.beginPath(); ctx.moveTo(0, -0.95); ctx.bezierCurveTo(0.45, -0.5, 0.35, -0.1, 0.18, -0.07); ctx.lineTo(-0.18, -0.07); ctx.bezierCurveTo(-0.35, -0.1, -0.45, -0.5, 0, -0.95); ctx.fill();
  ctx.fillStyle = light; ctx.beginPath(); ctx.moveTo(0, -0.6); ctx.bezierCurveTo(0.2, -0.35, 0.15, -0.15, 0, -0.12); ctx.bezierCurveTo(-0.15, -0.15, -0.2, -0.35, 0, -0.6); ctx.fill();
  ctx.restore();
}
function laurel(ctx, ink) {
  ctx.strokeStyle = ink; ctx.fillStyle = ink; ctx.lineWidth = 0.035;
  [-1, 1].forEach(side => {
    ctx.beginPath(); ctx.arc(0, 0.05, 0.9, side < 0 ? Math.PI * 0.6 : Math.PI * 0.4, side < 0 ? Math.PI * 1.25 : -Math.PI * 0.25, side > 0); ctx.stroke();
    for (let i = 0; i < 7; i++) {
      const a = side < 0 ? Math.PI * 0.62 + i * 0.09 * Math.PI : Math.PI * 0.38 - i * 0.09 * Math.PI;
      const x = Math.cos(a) * 0.9, y = 0.05 + Math.sin(a) * 0.9;
      ctx.save(); ctx.translate(x, y); ctx.rotate(a + (side < 0 ? -0.6 : 0.6)); ctx.beginPath(); ctx.ellipse(0, 0, 0.06, 0.15, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
  });
}

// palette helpers
function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  if (f < 0) { r *= 1 + f; g *= 1 + f; b *= 1 + f; } else { r += (255 - r) * f; g += (255 - g) * f; b += (255 - b) * f; }
  return `rgb(${Math.round(r)},${Math.round(g)},${Math.round(b)})`;
}

// Draw a seal into a canvas. kind: 'title' or a system id. opts.dim draws it greyed (not yet earned).
export function drawSeal(canvas, kind, opts = {}) {
  const size = opts.size || canvas.width, dpr = opts.dpr || 1;
  canvas.width = size * dpr; canvas.height = size * dpr;
  canvas.style.width = size + 'px'; canvas.style.height = size + 'px';
  const ctx = canvas.getContext('2d'); ctx.scale(dpr, dpr);
  const cx = size / 2, cy = size / 2, R = size / 2 - 2;
  let base, ink, light, rim, topText, bottomText;
  if (kind === 'title') {
    base = '#d9c7a0'; ink = '#6b5638'; light = '#efe4c9'; rim = '#8a7350';
    topText = 'HIGHER ED · AGE OF CONQUEST II'; bottomText = 'PECUNIA ET PRESTIGIUM · ' + ROMAN_1946;
  } else {
    const c = (CIVS[kind] && CIVS[kind].color) || '#555';
    base = shade(c, 0.78); ink = shade(c, -0.25); light = shade(c, 0.9); rim = c;
    topText = (opts.name || (CIVS[kind] && systemName(kind)) || '').toUpperCase(); bottomText = opts.motto || 'SIGILLUM · ' + ROMAN_1946;
  }
  if (opts.dim) { base = '#cfcfcf'; ink = '#9a9a9a'; light = '#e6e6e6'; rim = '#a8a8a8'; }
  // embossed disc
  const g = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.35, R * 0.1, cx, cy, R);
  g.addColorStop(0, light); g.addColorStop(1, base);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = rim; ctx.lineWidth = Math.max(2, R * 0.05); ctx.stroke();
  beads(ctx, cx, cy, R * 0.92, Math.round(R * 0.55), Math.max(1, R * 0.018), rim);
  ctx.lineWidth = Math.max(1, R * 0.02); ctx.beginPath(); ctx.arc(cx, cy, R * 0.68, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, R * 0.64, 0, Math.PI * 2); ctx.stroke();
  // ring text
  const ts = Math.max(7, R * (kind === 'title' ? 0.11 : 0.105));
  const fit = (t, maxArc) => { let s = ts; ctx.font = `bold ${s}px Versa, Georgia, serif`; while (s > 6 && ctx.measureText(t).width * 1.15 > maxArc) { s -= 0.5; ctx.font = `bold ${s}px Versa, Georgia, serif`; } return s; };
  const rText = R * 0.8;
  ringText(ctx, topText, cx, cy, rText, { top: true, size: fit(topText, rText * Math.PI * 0.95), color: ink });
  ringText(ctx, bottomText, cx, cy, rText, { top: false, size: fit(bottomText, rText * Math.PI * 0.8), color: ink });
  star(ctx, cx - rText, cy, R * 0.05, ink); star(ctx, cx + rText, cy, R * 0.05, ink);
  // emblem
  ctx.save(); ctx.translate(cx, cy); ctx.scale(R * 0.54, R * 0.54);
  (EMBLEMS[kind] || EMBLEMS.ivyplus)(ctx, ink, light);
  ctx.restore();
  return canvas;
}
