// The end-of-game share card: a 1200x630 picture (the size link previews use) a player can download and post.
import { drawSeal } from './seals.js';
import { drawWonderArt } from './wonderart.js';

const W = 1200, H = 630;
export const GAME_URL = 'ageofconquest.collegetowns.org';

// one or two funny lines about how the game went, from what actually happened
export function verdict({ alive, rank, of, campuses, wonders, takeovers, lazyRiver, year, system, closedRivals, peakCampuses, resigned }) {
  const lines = [];
  if (resigned) lines.push(`Resigned in ${year} to ‘spend more time with family.’`);
  if (!alive) lines.push(`Closed its last campus in ${year}. The quad is now luxury lofts.`);
  if (alive && rank === 1) lines.push('Finished #1. Expect a strongly worded op-ed from everyone else.');
  if (lazyRiver) lines.push('Built a lazy river and never looked back.');
  if (takeovers >= 3) lines.push(`Swallowed ${takeovers} rival campuses. The accreditor is "monitoring the situation."`);
  else if (takeovers > 0) lines.push(`Took over ${takeovers === 1 ? 'a rival campus' : `${takeovers} rival campuses`} and changed the signs by Monday.`);
  if (alive && peakCampuses > campuses + 1) lines.push(`Closed ${peakCampuses - campuses} branch campuses, then called it "right-sizing."`);
  if (campuses >= 10) lines.push(`Sprawled across ${campuses} campuses. Every interstate exit has a satellite.`);
  if (wonders >= 3) lines.push(`Collected ${wonders} Wonders of Higher Ed. The trustees are thrilled.`);
  if (alive && rank > Math.ceil(of / 2) && !lines.length) lines.push('Survived the cliff. Barely. Nobody asks about the endowment.');
  if (!lines.length) lines.push(`Accredited through ${year}. Not bad for the ${system}.`);
  return lines.slice(0, 2);
}

function wrap(g, text, x, y, maxW, lh) {
  const words = text.split(' '); let line = '';
  for (const w of words) { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > maxW && line) { g.fillText(line, x, y); y += lh; line = w; } else line = t; }
  if (line) g.fillText(line, x, y);
  return y + lh;
}

export async function drawShareCard(canvas, d) {
  canvas.width = W; canvas.height = H;
  const g = canvas.getContext('2d');
  try { await document.fonts.load('40px Versa'); } catch (e) { /* fall back to Tahoma */ }
  // parchment background and navy frame, like the diploma
  g.fillStyle = '#efe6cf'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(120,95,50,${0.03 + (i % 5) * 0.008})`; g.fillRect((i * 97) % W, (i * 53) % H, 2, 2); }
  g.strokeStyle = '#14286e'; g.lineWidth = 14; g.strokeRect(7, 7, W - 14, H - 14);
  g.strokeStyle = '#c9a227'; g.lineWidth = 3; g.strokeRect(24, 24, W - 48, H - 48);
  // header band
  g.fillStyle = '#14286e'; g.fillRect(24, 24, W - 48, 74);
  g.fillStyle = '#fff'; g.font = '34px Versa, Tahoma, sans-serif'; g.textBaseline = 'middle';
  g.fillText('HIGHER ED: AGE OF CONQUEST II', 52, 62);
  g.fillStyle = '#f2c230'; g.font = 'bold 18px Tahoma, sans-serif'; g.textAlign = 'right'; g.fillText(!d.over ? `IN PROGRESS · ${d.year}` : d.resigned ? `RESIGNED · ${d.year}` : d.alive ? (d.won ? 'COMMENCEMENT' : `ACCREDITED THROUGH ${d.year}`) : 'CLOSED', W - 52, 62); g.textAlign = 'left';
  // seal
  const seal = document.createElement('canvas'); drawSeal(seal, d.civ, { size: 210, dpr: 1 });
  g.drawImage(seal, 60, 130, 210, 210);
  // system and home campus
  g.fillStyle = '#14286e'; g.font = '44px Versa, Tahoma, sans-serif'; g.textBaseline = 'alphabetic';
  let y = wrap(g, d.systemName.toUpperCase(), 300, 175, 840, 46);
  g.fillStyle = '#4b3d22'; g.font = 'italic 24px Georgia, serif'; g.fillText(`${d.home ? d.home + ' · ' : ''}${d.levelName} · ${d.startYear}–${d.year}`, 300, y + 2);
  // stats row
  const stats = [[d.alive ? `#${d.rank} of ${d.of}` : '—', 'Final rank'], [d.score, 'Score'], [d.campuses, d.campuses === 1 ? 'Campus' : 'Campuses'], [d.students.toLocaleString(), 'Students'], [`$${d.endowment.toFixed(1)}M`, 'Endowment']];
  stats.forEach(([v, k], i) => {
    const x = 300 + i * 172, yy = y + 30;
    g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(x, yy, 160, 84); g.strokeStyle = '#c9b48a'; g.lineWidth = 2; g.strokeRect(x, yy, 160, 84);
    g.fillStyle = '#14286e'; g.font = '30px Versa, Tahoma, sans-serif'; g.textAlign = 'center'; g.fillText(String(v), x + 80, yy + 44);
    g.fillStyle = '#6b6455'; g.font = '15px Tahoma, sans-serif'; g.fillText(k, x + 80, yy + 70); g.textAlign = 'left';
  });
  // the verdict
  g.fillStyle = '#23201b'; g.font = 'italic 30px Georgia, serif';
  let vy = 432; d.verdict.forEach(line => { vy = wrap(g, `“${line}”`, 60, vy, W - 120 - (d.wonders.length ? 0 : 0), 38); });
  // Wonders built
  if (d.wonders.length) {
    g.fillStyle = '#4b3d22'; g.font = 'bold 15px Tahoma, sans-serif'; g.fillText('WONDERS OF HIGHER ED', 60, 520);
    d.wonders.slice(0, 6).forEach((id, i) => { const c = document.createElement('canvas'); drawWonderArt(c, id); g.imageSmoothingEnabled = false; g.drawImage(c, 60 + i * 112, 530, 100, 56); g.strokeStyle = '#2b2b2b'; g.lineWidth = 2; g.strokeRect(60 + i * 112, 530, 100, 56); });
  }
  // footer
  g.fillStyle = '#14286e'; g.font = 'bold 20px Tahoma, sans-serif'; g.textAlign = 'right'; g.fillText(`Play free at ${GAME_URL}`, W - 52, 580);
  g.fillStyle = '#6b6455'; g.font = '15px Tahoma, sans-serif'; g.fillText('A College Towns project · beta', W - 52, 600); g.textAlign = 'left';
}
