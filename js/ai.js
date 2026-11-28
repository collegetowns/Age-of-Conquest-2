// Rival civ AI: research, what each campus builds, where Founding Committees go, and recruiter raids.
// Personalities: Ivy League stays small and builds Prestige; Community Colleges go wide; Football Factory goes for Donations.

const PERSONALITY = {
  ivy: { maxCampuses: 4, foundAt: 4, recruiters: 1, priority: ['library', 'alumnihall', 'science', 'bursar', 'recruitoffice', 'culture', 'brandoffice', 'w:gothicquad', 'w:starchitect', 'investment', 'w:bigendowment', 'intlcenter', 'parking'], research: ['greatbooks', 'alumni', 'fedresearch', 'endowment', 'branding', 'testoptional'] },
  cc: { maxCampuses: 9, foundAt: 2, recruiters: 1, priority: ['bursar', 'quonset', 'finaid', 'recruitoffice', 'tower', 'library', 'online', 'w:commonapp', 'parking', 'zoom'], research: ['gibill', 'bridges', 'openadmissions', 'coeducation', 'opm', 'adultlearners'] },
  ff: { maxCampuses: 5, foundAt: 3, recruiters: 2, priority: ['bursar', 'stadium', 'alumnihall', 'recruitoffice', 'quonset', 'recwall', 'w:lazyriver', 'parking', 'library', 'brandoffice'], research: ['alumni', 'gibill', 'tvcontracts', 'enrollmgmt', 'branding'] }
};

export function runAI(api, civId, notes) {
  const { state, world } = api;
  const civ = state.civs[civId], pers = PERSONALITY[civId];
  if (!pers) return;
  const mine = state.campuses.filter(c => c.civ === civId);
  if (!mine.length) return;
  const units = state.units.filter(u => u.civ === civId);

  // research: favorite techs first, else the cheapest available
  if (!civ.research) {
    const av = api.availableTechs(civId);
    const fav = pers.research.map(id => av.find(t => t.id === id)).find(Boolean);
    const pick = fav || av.sort((a, b) => a.cost - b.cost)[0];
    if (pick) civ.research = pick.id;
  }

  // production
  const committees = units.filter(u => u.type === 'committee').length;
  const recruiters = units.filter(u => u.type === 'recruiter').length;
  const eraCap = Math.min(pers.maxCampuses, 2 + Math.floor((state.year - 1946) / 8));
  mine.forEach(cp => {
    const [kind] = cp.build.split(':');
    if (kind !== 'u' && cp.store > 0) return; // keep building what was started
    const opts = api.buildOptions(cp);
    let choice = null;
    if (mine.length + committees < eraCap && cp.size >= pers.foundAt && !mine.some(c => c !== cp && c.build === 'u:committee')) choice = 'u:committee';
    if (!choice && cp.size >= 6 && !cp.buildings.includes('recruitoffice')) choice = opts.find(o => o.key === 'b:bursar' || o.key === 'b:recruitoffice')?.key;
    if (!choice) for (const p of pers.priority) { const key = p.startsWith('w:') ? p : 'b:' + p; if (opts.some(o => o.key === key)) { choice = key; break; } }
    const wonder = opts.find(o => o.kind === 'wonder');
    if (!choice && wonder && cp.size >= 5 && !mine.some(c => c !== cp && c.build.startsWith('w:'))) choice = wonder.key;
    if (choice && !choice.startsWith('w:') && wonder && cp.size >= 7 && cp === mine.slice().sort((a, b) => b.size - a.size)[0] && !mine.some(c => c.build.startsWith('w:'))) choice = wonder.key;
    if (!choice && recruiters < pers.recruiters && state.year >= 1952) choice = 'u:recruiter';
    if (!choice) choice = 'u:adjuncts';
    cp.build = choice;
  });

  // spend: AI administrators rush-buy improvements and Wonders when the treasury is flush
  mine.slice().sort((a, b) => b.size - a.size).forEach(cp => {
    if (!cp.build.startsWith('b:')) return; // never rush-buy units or Wonders
    const price = api.buyPrice(cp);
    if (price > 0 && civ.treasury - price > 1.0 + state.campuses.filter(c => c.civ === civId).length * 0.3) { civ.treasury = +(civ.treasury - price).toFixed(2); cp.store = api.buildInfo(cp).cost; }
  });

  // units
  units.forEach(u => {
    if (u.type === 'committee') {
      if (!u.target || !api.siteOk(u.target)) u.target = bestSite(api, civId, u.hex);
      if (!u.target) return;
      if (u.hex[0] === u.target[0] && u.hex[1] === u.target[1]) { const r = api.found(u); if (r.ok) u.target = null; return; }
      u.path = api.findPath(u, u.target);
      api.advance(u);
      if (u.hex[0] === u.target[0] && u.hex[1] === u.target[1]) api.found(u);
    } else if (u.type === 'recruiter') {
      const rivals = state.campuses.filter(c => c.civ !== civId).sort((a, b) => world.distHex(a.hex, u.hex) - world.distHex(b.hex, u.hex));
      const target = rivals.find(c => world.distHex(c.hex, u.hex) < 14);
      if (!target) return;
      const adj = api.adjacentRivals(u);
      if (adj.length) { api.poach(u, adj[0], notes); return; }
      const spot = world.neighbors(...target.hex).filter(h => api.passable(u, ...h)).sort((a, b) => world.distHex(a, u.hex) - world.distHex(b, u.hex))[0];
      if (spot) { u.path = api.findPath(u, spot); api.advance(u); const a2 = api.adjacentRivals(u); if (a2.length && u.moves > 0) api.poach(u, a2[0], notes); }
    } else if (u.type === 'adjuncts') {
      // adjuncts stay home to defend against poaching
      const home = mine.sort((a, b) => world.distHex(a.hex, u.hex) - world.distHex(b.hex, u.hex))[0];
      if (home && (home.hex[0] !== u.hex[0] || home.hex[1] !== u.hex[1])) { u.path = api.findPath(u, home.hex); api.advance(u); }
    }
  });
}

function bestSite(api, civId, from) {
  const { world, state } = api;
  let best = null, bs = -Infinity;
  for (let r = from[1] - 8; r <= from[1] + 8; r++) for (let c = from[0] - 8; c <= from[0] + 8; c++) {
    if (!world.inside(c, r) || !api.siteOk([c, r])) continue;
    const d = world.distHex(from, [c, r]); if (d > 8) continue;
    let score = 0;
    api.ring([c, r], 2).forEach(h => { const y = api.tileYield(...h); score += y.s * 2 + y.g + y.d; });
    if (state.units.some(u => u.civ !== civId && u.target && u.target[0] === c && u.target[1] === r)) continue;
    score -= d * 1.5;
    if (world.country(c, r) !== 'U') score -= 20;
    if (score > bs) { bs = score; best = [c, r]; }
  }
  return best;
}
