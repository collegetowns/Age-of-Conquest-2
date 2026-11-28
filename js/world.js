// World model: hex geometry, physical terrain, and the development layer
// (City, Suburbs, Rural, No Man's Land) computed from metro sizes for a given year.

export const SQ = Math.sqrt(3) / 2;

export const TILE_INFO = {
  C: { name: 'City', role: "Civ II's mountains", text: 'Huge pool of Students, but land is expensive, competition is fierce and movement is slow (traffic). A campus here is an Urban Campus.' },
  S: { name: 'Suburbs', role: "Civ II's grassland", text: 'The best all-around tile: steady Student growth, easy commuting and room to grow.' },
  R: { name: 'Rural', role: "Civ II's plains", text: 'Few Students and cheap land. Land-Grants get a bonus here. A campus here, away from any metro, is a College Town.' },
  N: { name: "No Man's Land", role: "Civ II's desert and tundra", text: 'Almost nothing for now. Some of it becomes Suburbs as the Sun Belt grows.' },
  water: { name: 'Water', role: '', text: 'Coasts become gateways for International Students in the Arms Race Era.' }
};

export const PHYS_NAMES = { m: 'Mountains', h: 'Hills', f: 'North woods', d: 'Desert', s: 'Swamp', g: '', '~': 'Lake', '.': 'Ocean' };

export function createWorld(map) {
  const { cols, rows } = map;
  const uv = (c, r) => [c + (r % 2 ? 0.5 : 0), r * SQ];
  const inside = (c, r) => c >= 0 && r >= 0 && c < cols && r < rows;
  const neighbors = (c, r) => (r % 2
    ? [[c + 1, r], [c + 1, r - 1], [c, r - 1], [c - 1, r], [c, r + 1], [c + 1, r + 1]]
    : [[c + 1, r], [c, r - 1], [c - 1, r - 1], [c - 1, r], [c - 1, r + 1], [c, r + 1]]).filter(([a, b]) => inside(a, b));
  const hexOf = (u, v) => {
    const r0 = Math.round(v / SQ);
    let best = null, bd = Infinity;
    for (let r = r0 - 1; r <= r0 + 1; r++) {
      const c0 = Math.round(u - (r % 2 ? 0.5 : 0));
      for (let c = c0 - 1; c <= c0 + 1; c++) {
        if (!inside(c, r)) continue;
        const [cu, cv] = uv(c, r), d = (cu - u) ** 2 + (cv - v) ** 2;
        if (d < bd) { bd = d; best = [c, r]; }
      }
    }
    return best;
  };
  const distHex = (a, b) => { const [au, av] = uv(...a), [bu, bv] = uv(...b); return Math.hypot(au - bu, av - bv); };

  const phys = (c, r) => map.phys[r][c];
  const country = (c, r) => map.country[r][c];
  const isWater = (c, r) => { const p = phys(c, r); return p === '.' || p === '~'; };

  // Metro size at a given year: eases from the 1946 size to today's.
  const sizeAt = (m, year) => {
    const t = Math.max(0, Math.min(1, (year - 1946) / 80));
    return m[3] + (m[4] - m[3]) * Math.pow(t, 0.85);
  };

  let dev = [];
  function computeDevelopment(year) {
    const ms = map.metros.map(m => [m[1], m[2], sizeAt(m, year)]);
    dev = [];
    for (let r = 0; r < rows; r++) {
      const row = [];
      for (let c = 0; c < cols; c++) {
        if (isWater(c, r)) { row.push('W'); continue; }
        const [u, v] = uv(c, r);
        let best = Infinity, city = false;
        for (const [mu, mv, s] of ms) {
          const d = Math.hypot(u - mu, v - mv);
          if (s >= 1.5 && d <= 0.38 * s) city = true;
          if (s >= 2.6 && d <= 0.5 * s) city = true;
          best = Math.min(best, d / s);
        }
        const p = phys(c, r);
        if (city) row.push('C');
        else if (best <= 0.78) row.push('S');
        else if (p === 'd' || p === 's' || p === 'f' || (p === 'm' && best > 1.6)) row.push('N');
        else row.push('R');
      }
      dev.push(row);
    }
  }
  const devAt = (c, r) => dev[r][c];

  // Edges between hexes of different countries (land on both sides) become border lines.
  const borderEdges = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    if (isWater(c, r)) continue;
    const k = country(c, r);
    const ns = r % 2
      ? [[c + 1, r, 0], [c + 1, r - 1, 5], [c, r - 1, 4], [c - 1, r, 3], [c, r + 1, 2], [c + 1, r + 1, 1]]
      : [[c + 1, r, 0], [c, r - 1, 5], [c - 1, r - 1, 4], [c - 1, r, 3], [c - 1, r + 1, 2], [c, r + 1, 1]];
    ns.forEach(([a, b, dir]) => {
      if (!inside(a, b) || isWater(a, b)) return;
      const k2 = country(a, b);
      if (k2 !== k && (k === 'U' || k2 === 'U') && (r < b || (r === b && c < a))) borderEdges.push([c, r, dir]);
    });
  }

  return { cols, rows, uv, inside, neighbors, hexOf, distHex, phys, country, isWater, computeDevelopment, devAt, borderEdges, map };
}
