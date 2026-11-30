import { LEVELS, unitDef, GOVS, CIVS } from './game.js';
import { WONDERS } from './rules.js';
// Rival civ AI: research, what each campus builds, where Founding Committees go, and recruiter raids.
// Personalities: Ivy League stays small and builds Prestige; Community Colleges go wide; Football Factory goes for Philanthropy.

const DEFENDERS = ['adjuncts', 'faculty'];
const ATTACKERS = ['mtf', 'pe', 'transfer', 'recruiter', 'adjuncts'];
export const PERSONALITY = {
  ivy: { aggression: 0.5, attackUnit: 'pe', maxCampuses: 4, foundAt: 4, recruiters: 1, priority: ['library', 'alumnihall', 'science', 'bursar', 'recruitoffice', 'culture', 'brandoffice', 'w:gothicquad', 'w:starchitect', 'investment', 'w:bigendowment', 'intlcenter', 'parking'], research: ['legacy', 'greatbooks', 'alumni', 'earlydecision', 'fedresearch', 'endowment', 'branding', 'testoptional'] },
  cc: { aggression: 0.6, attackUnit: 'mtf', maxCampuses: 9, foundAt: 2, recruiters: 1, priority: ['bursar', 'quonset', 'finaid', 'recruitoffice', 'tower', 'library', 'online', 'w:commonapp', 'parking', 'zoom'], research: ['gibill', 'bridges', 'workforce', 'openadmissions', 'coeducation', 'dualenroll', 'opm', 'adultlearners'] },
  ff: { aggression: 1, attackUnit: 'mtf', maxCampuses: 5, foundAt: 3, recruiters: 2, priority: ['bursar', 'stadium', 'alumnihall', 'recruitoffice', 'quonset', 'recwall', 'w:lazyriver', 'parking', 'library', 'brandoffice'], research: ['alumni', 'gibill', 'tvcontracts', 'realignment', 'enrollmgmt', 'stadiumbubble', 'branding'] },
  directional: { aggression: 0.6, attackUnit: 'mtf', maxCampuses: 6, foundAt: 3, recruiters: 1, priority: ['bursar', 'quonset', 'library', 'recruitoffice', 'finaid', 'tower', 'science', 'parking', 'brandoffice', 'online'], research: ['gibill', 'bridges', 'becomeuniv', 'coeducation', 'openadmissions', 'branding', 'regional', 'opm'] },
  uc: { aggression: 0.4, attackUnit: 'mtf', maxCampuses: 7, foundAt: 3, recruiters: 1, priority: ['library', 'science', 'bursar', 'recruitoffice', 'w:masterplan', 'techtransfer', 'parking', 'culture', 'intlcenter', 'brandoffice'], research: ['unified', 'fedresearch', 'masterplan', 'nationallab', 'transferguarantee', 'coeducation', 'outofstate', 'intlagents'] },
  landgrant: { aggression: 0.5, attackUnit: 'mtf', maxCampuses: 6, foundAt: 3, recruiters: 1, priority: ['bursar', 'science', 'library', 'recruitoffice', 'stadium', 'techtransfer', 'parking', 'alumnihall', 'intlcenter'], research: ['extension', 'fedresearch', 'gibill', 'nationallab', 'flagship', 'tvcontracts', 'outofstate', 'intlagents'] },
  catholic: { aggression: 0.3, attackUnit: 'mtf', maxCampuses: 6, foundAt: 3, recruiters: 1, priority: ['library', 'bursar', 'alumnihall', 'culture', 'recruitoffice', 'w:gothicquad', 'finaid', 'brandoffice', 'parking'], research: ['jesuit', 'greatbooks', 'alumni', 'sistermerger', 'coeducation', 'football', 'branding', 'testoptional'] },
  protestant: { aggression: 0.3, attackUnit: 'mtf', maxCampuses: 6, foundAt: 3, recruiters: 1, priority: ['library', 'bursar', 'alumnihall', 'finaid', 'recruitoffice', 'culture', 'online', 'stadium', 'parking'], research: ['denomfunding', 'greatbooks', 'alumni', 'coeducation', 'football', 'onlineministry', 'opm'] },
  tech: { aggression: 0.5, attackUnit: 'mtf', maxCampuses: 5, foundAt: 3, recruiters: 1, priority: ['science', 'library', 'bursar', 'techtransfer', 'recruitoffice', 'intlcenter', 'parking', 'brandoffice'], research: ['fedresearch', 'defenselab', 'nationallab', 'branding', 'incubator', 'intlagents', 'genai'] },
  online: { aggression: 0.4, attackUnit: 'mtf', maxCampuses: 5, foundAt: 3, recruiters: 2, priority: ['bursar', 'online', 'brandoffice', 'recruitoffice', 'finaid', 'zoom', 'parking', 'library'], research: ['bridges', 'opm', 'branding', 'superbowl', 'hyflex', 'windfall', 'adultlearners'] },
  forprofit: { aggression: 0.8, attackUnit: 'mtf', maxCampuses: 8, foundAt: 2, recruiters: 3, priority: ['bursar', 'brandoffice', 'finaid', 'online', 'recruitoffice', 'tower', 'parking'], research: ['leadgen', 'enrollmgmt', 'ninetyten', 'branding', 'opm', 'adultlearners'] },
  darkacademia: { aggression: 0.2, attackUnit: 'mtf', maxCampuses: 3, foundAt: 4, recruiters: 1, priority: ['library', 'alumnihall', 'culture', 'w:gothicquad', 'bursar', 'brandoffice', 'investment', 'w:starchitect'], research: ['ivycovered', 'greatbooks', 'alumni', 'newdepts', 'endowment', 'testoptional', 'alumnirescue'] },
  // Ivy Plus never expands or attacks: it researches, keeps its Faculty and builds toward the top of the rankings
  ivyplus: { aggression: 0, attackUnit: 'mtf', maxCampuses: 1, foundAt: 99, recruiters: 0, priority: ['science', 'culture', 'brandoffice', 'techtransfer', 'intlcenter', 'w:starchitect', 'investment', 'w:gothicquad', 'parking', 'recwall'], research: ['fedresearch', 'greatbooks', 'alumni', 'branding', 'endowment', 'testoptional', 'intlagents', 'newdepts'] },
  megau: { aggression: 0, attackUnit: 'mtf', maxCampuses: 1, foundAt: 99, recruiters: 0, priority: ['online', 'brandoffice', 'finaid', 'zoom', 'bursar', 'recruitoffice', 'parking'], research: ['opm', 'branding', 'hyflex', 'adultlearners'] },
  hbcu: { aggression: 0.3, attackUnit: 'mtf', maxCampuses: 6, foundAt: 3, recruiters: 1, priority: ['library', 'bursar', 'culture', 'alumnihall', 'finaid', 'recruitoffice', 'stadium', 'brandoffice', 'parking'], research: ['gibill', 'title3', 'newdepts', 'alumni', 'coeducation', 'affirmative', 'branding', 'megadonor'] }
};

// Each system leans on its own kind of personnel, so the game has a mix (how many it hires stays the same):
// attack: which attacker it favors from that year on; guard: who it posts when a campus is threatened.
export const STYLE = {
  ivy:          { attack: [[1982, 'mtf'], [2000, 'pe']], guard: 'faculty' },
  cc:           { attack: [[1966, 'transfer']], guard: 'adjuncts', melt: 1 },
  ff:           { attack: [[1966, 'recruiter'], [1982, 'mtf']], guard: 'adjuncts' },
  directional:  { attack: [[1966, 'transfer'], [1982, 'mtf']], guard: 'adjuncts', melt: 1 },
  uc:           { attack: [[1966, 'transfer']], guard: 'faculty' },
  landgrant:    { attack: [[1966, 'recruiter'], [1982, 'mtf']], guard: 'faculty' },
  catholic:     { attack: [[1966, 'transfer'], [1982, 'mtf']], guard: 'faculty' },
  protestant:   { attack: [[1966, 'transfer'], [1982, 'mtf']], guard: 'adjuncts' },
  tech:         { attack: [[1966, 'recruiter'], [1982, 'mtf'], [2000, 'pe']], guard: 'faculty' },
  online:       { attack: [[1982, 'mtf'], [2000, 'pe']], guard: 'adjuncts' },
  forprofit:    { attack: [[1966, 'transfer'], [1982, 'mtf'], [2000, 'pe']], guard: 'adjuncts' },
  darkacademia: { attack: [[1982, 'mtf']], guard: 'faculty' },
  hbcu:         { attack: [[1966, 'transfer'], [1982, 'mtf']], guard: 'adjuncts', melt: 1 }
};
const styleUnit = (civId, year) => { const st = STYLE[civId]; let u = null; if (st) st.attack.forEach(([y, t]) => { if (year >= y) u = t; }); return u; };

// Rival systems change governance on a rough historical schedule (the player always chooses for themselves).
export const GOV_PLAN = {
  ivy: [[1966, 'shared']],
  darkacademia: [[1956, 'board'], [1972, 'shared']],
  ivyplus: [[1946, 'shared']],
  uc: [[1960, 'shared']],
  landgrant: [[1956, 'board'], [1970, 'shared']],
  tech: [[1962, 'shared']],
  catholic: [[1967, 'board']], // lay boards of trustees after the 1967 Land O'Lakes statement
  protestant: [[1970, 'board']],
  hbcu: [[1960, 'board'], [1986, 'shared']],
  cc: [[1970, 'board']],
  directional: [[1966, 'board'], [2016, 'pe']],
  online: [[1990, 'board'], [2008, 'pe']],
  megau: [[2010, 'pe']],
  forprofit: [[1982, 'pe']],
  ff: [[2012, 'pe']]
};
const planGov = (civId, year) => { let g = null; (GOV_PLAN[civId] || []).forEach(([y, v]) => { if (year >= y) g = v; }); return g; };

export function runAI(api, civId, notes) {
  const { state, world } = api;
  const civ = state.civs[civId], base = PERSONALITY[civId];
  if (!base) return;
  const lv = LEVELS[state.level] || LEVELS.assistant;
  const pers = { ...base, aggression: base.aggression * lv.aggr, lv: { ...lv, safeUntil: Math.max(lv.safeUntil, state.startYear || 1946) } };
  const mine = state.campuses.filter(c => c.civ === civId);
  if (!mine.length) return;
  const units = state.units.filter(u => u.civ === civId);

  // governance on schedule
  const g = planGov(civId, state.year);
  if (g && civ.gov !== g && !civ.interim && api.setGov(civId, g).ok && notes) notes.push(`${CIVS[civId] ? CIVS[civId].name : civId} moves to ${GOVS[g].name}.`);

  // research: favorite techs first, else the cheapest available
  if (!civ.research) {
    const av = api.availableTechs(civId);
    const fav = pers.research.map(id => av.find(t => t.id === id)).find(Boolean);
    const pick = fav || av.sort((a, b) => a.cost - b.cost)[0];
    if (pick) civ.research = pick.id; else civ.research = 'grants';
  }

  // budget: answer protests with Financial Aid, otherwise drift back toward tuition
  const protesting = mine.some(cp => api.moodOf(cp).protest);
  const b = civ.budget;
  if (protesting && b.aid < 40) { b.aid += 10; if (b.tuition >= 20) b.tuition -= 10; else b.research -= 10; }
  else if (!protesting && b.aid > 20 && mine.every(cp => api.moodOf(cp).unhappy === 0)) { b.aid -= 10; b.tuition += 10; }

  // production
  const committees = units.filter(u => u.type === 'committee').length;
  const recruiters = units.filter(u => u.type === 'recruiter').length;
  let gks = units.filter(u => u.type === 'groundskeepers').length;
  const eraCap = Math.min(pers.maxCampuses, 2 + Math.floor((state.year - 1946) / 8));
  const garrison = cp => state.units.filter(u => u.civ === civId && DEFENDERS.includes(u.type) && u.hex[0] === cp.hex[0] && u.hex[1] === cp.hex[1]).length;
  const favored = styleUnit(civId, state.year);
  // recruiters count toward the attack force only for systems that raid with them; transfer systems use real Transfer Teams (a smaller force before 1982)
  const raidsWithRecruiters = !favored || favored === 'recruiter' || state.year >= 1982;
  const attackers = units.reduce((n, u) => n + (u.type === 'pe' ? 1.5 : ['mtf', 'transfer'].includes(u.type) || (raidsWithRecruiters && u.type === 'recruiter' && state.year >= 1960) ? 1 : 0), 0); // a Private Equity Firm hits harder, so it counts as 1.5
  let comm = committees, recs = recruiters, atks = attackers;
  // when each shared Wonder first became buildable, for this rival and for the player
  const seen = state.wonderSeen || (state.wonderSeen = {});
  const canBuild = (id, who) => { const w = WONDERS[id]; return !state.wonders[id] && !w.civ && (!w.tech || api.knows(who, w.tech)) && (!w.year || state.year >= w.year); };
  Object.keys(WONDERS).forEach(id => [civId, state.player].forEach(who => { const k = who + ':' + id; if (seen[k] == null && canBuild(id, who)) seen[k] = state.turn; }));
  const wonderReady = id => { if (WONDERS[id].civ) return true; const me = seen[civId + ':' + id], pl = seen[state.player + ':' + id];
    return me != null && ((pl != null && state.turn - pl >= 2) || state.turn - me >= 6); };
  // tiles worth landscaping: worked tiles first, then anything else in the territory
  let _spots = null;
  const landscapeSpots = () => _spots || (_spots = (() => {
    const out = [], seen = new Set();
    mine.forEach(cp => [...(cp._worked || []).slice(1), ...api.area(cp)].forEach(h => { const k = h.join(','); if (!seen.has(k)) { seen.add(k); if (!api.landscapeWhy(civId, ...h) && state.landscaped.filter(x => world.distHex(cp.hex, x) <= api.campusRadius(cp) + 0.05).length < 2 && !state.units.some(o => o !== null && o.task === 'landscape' && o.hex[0] === h[0] && o.hex[1] === h[1])) out.push(h); } }));
    return out;
  })());
  const threatened = cp => state.units.some(u => u.civ !== civId && api.atWar(u.civ, civId) && unitDef(u.type).attack >= 2 && world.distHex(u.hex, cp.hex) <= 4);
  mine.forEach(cp => {
    // Personnel: at most one hire per campus per turn, paid from the endowment (keeping a small reserve)
    if (!['ivyplus', 'megau'].includes(civId)) {
      const avail = t => api.personnelOptions(cp).some(o => o.id === t);
      const atk = [favored, pers.attackUnit, 'mtf', 'transfer'].filter(Boolean).find(avail);
      const wantAttackers = Math.ceil(mine.length * pers.aggression * (state.year >= 1982 ? 1 : raidsWithRecruiters ? 0.5 : 0.25));
      let want = null, reserve = 0.3;
      if (!garrison(cp) && threatened(cp)) { want = (STYLE[civId] || {}).guard === 'faculty' && avail('faculty') ? 'faculty' : 'adjuncts'; reserve = 0; }
      else if (mine.length + comm < eraCap && cp.size >= pers.foundAt) want = 'committee';
      else if (atk && state.year >= 1966 && atks < wantAttackers && cp.size >= 5) want = atk;
      else if (api.summerMelt(cp) >= ((STYLE[civId] || {}).melt || 2) && avail('retention') && !units.some(u => u.type === 'retention' && u.hex[0] === cp.hex[0] && u.hex[1] === cp.hex[1])) want = 'retention';
      else if (recs < pers.recruiters && state.year >= 1952) want = 'recruiter';
      else if (gks < 1 && state.year >= 1950 && cp.size >= 3 && landscapeSpots().length) want = 'groundskeepers';
      if (want && civ.treasury - api.hireCost(civId, want) >= reserve) {
        const r = api.hire(cp, want);
        if (r.ok) { if (want === 'committee') comm++; if (want === 'recruiter') recs++; if (want === 'groundskeepers') gks++; if (want === atk) atks += want === 'pe' ? 1.5 : 1; }
      }
    }
    // Capital projects
    const [kind] = cp.build.split(':');
    const opts = api.buildOptions(cp);
    // its own Wonder comes first: the biggest campus able to build it switches to it as soon as it's available (keeping its progress)
    const own = opts.find(o => o.kind === 'wonder' && WONDERS[o.key.slice(2)] && WONDERS[o.key.slice(2)].civ === civId);
    if (own && cp.build !== own.key && !mine.some(c => c.build === own.key) && !cp.build.startsWith('w:') && cp === mine.filter(c => api.buildOptions(c).some(o => o.key === own.key)).sort((a, b) => b.size - a.size)[0]) { cp.build = own.key; return; }
    if ((kind === 'b' || kind === 'w') && cp.store > 0 && opts.some(o => o.key === cp.build)) return; // keep building what was started
    if (['ivyplus', 'megau'].includes(civId) && !garrison(cp)) { cp.build = 'u:adjuncts'; return; }
    let choice = null;
    if (!choice && cp.size >= 6 && !cp.buildings.includes('recruitoffice')) choice = opts.find(o => o.key === 'b:bursar' || o.key === 'b:recruitoffice')?.key;
    if (!choice) for (const p of pers.priority) { const key = p.startsWith('w:') ? p : 'b:' + p; if (opts.some(o => o.key === key) && (!p.startsWith('w:') || wonderReady(p.slice(2)))) { choice = key; break; } }
    // shared Wonders: rivals give the player a head start (2 turns after the player can build it, or 6 after the rival could)
    const wonder = opts.find(o => o.kind === 'wonder' && wonderReady(o.key.slice(2)));
    if (!choice && wonder && cp.size >= 5 && !mine.some(c => c !== cp && c.build.startsWith('w:'))) choice = wonder.key;
    if (choice && !choice.startsWith('w:') && wonder && cp.size >= 7 && cp === mine.slice().sort((a, b) => b.size - a.size)[0] && !mine.some(c => c.build.startsWith('w:'))) choice = wonder.key;
    if (!choice) choice = (opts.find(o => o.kind === 'building') || opts.find(o => o.kind === 'campaign')).key;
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
    } else if (u.type === 'groundskeepers') {
      if (u.task) return;
      if (landscapeSpots().some(h => h[0] === u.hex[0] && h[1] === u.hex[1])) { api.startLandscape(u); return; }
      const t = (u.target && landscapeSpots().some(h => h[0] === u.target[0] && h[1] === u.target[1])) ? u.target : landscapeSpots().filter(h => !state.units.some(o => o !== u && o.target && o.target[0] === h[0] && o.target[1] === h[1])).sort((a, b) => world.distHex(a, u.hex) - world.distHex(b, u.hex))[0];
      if (!t) return;
      u.target = t; u.path = api.findPath(u, t); api.advance(u);
      if (u.hex[0] === t[0] && u.hex[1] === t[1] && u.moves > 0) api.startLandscape(u);
    } else if (DEFENDERS.includes(u.type) && !u._raider) {
      // defenders garrison the nearest campus that needs one
      const here = mine.find(c => c.hex[0] === u.hex[0] && c.hex[1] === u.hex[1]);
      if (here && garrison(here) <= 1) { u.sentry = true; u._goal = here.id; return; }
      const need = mine.filter(c => garrison(c) === 0).sort((a, b) => world.distHex(a.hex, u.hex) - world.distHex(b.hex, u.hex))[0];
      const goal = need || mine.slice().sort((a, b) => world.distHex(a.hex, u.hex) - world.distHex(b.hex, u.hex))[0];
      if (goal) { u._goal = goal.id; if (goal.hex[0] !== u.hex[0] || goal.hex[1] !== u.hex[1]) { u.path = api.findPath(u, goal.hex); api.advance(u); } else u.sentry = true; }
      if (here && garrison(here) > 1 && state.year >= 1960) u._raider = true;
    } else if (ATTACKERS.includes(u.type)) {
      attackOrMove(api, civId, u, pers, notes);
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

// Attack an adjacent target if the odds are good, otherwise head for the weakest rival campus nearby.
function attackOrMove(api, civId, u, pers, notes) {
  const { state, world } = api;
  if (state.year < 1960) {
    if (u.type === 'recruiter') { const adj = api.adjacentRivals(u).filter(c => api.atWar(civId, c.civ) && !(c.civ === state.player && state.year < pers.lv.safeUntil)); if (adj.length) { api.poach(u, adj[0], notes); return; } }
  }
  const tryAdjacent = () => {
    for (const h of world.neighbors(...u.hex)) {
      const cp = api.campusAt(...h), foes = api.enemyUnitsAt(civId, ...h);
      if (!foes.length && !(cp && cp.civ !== civId)) continue;
      if (foes.length && foes.every(f => f.civ === 'barb') && !cp) { if (api.attackOdds(u, h) > 0.4) { api.attack(u, h); return true; } continue; }
      if (state.year < 1960) continue;
      if (!api.atWar(civId, cp && cp.civ !== civId ? cp.civ : foes[0].civ)) continue; // no treaty-breaking: the AI declares Competition first
      const hitsPlayer = (cp && cp.civ === state.player) || foes.some(f => f.civ === state.player);
      if (hitsPlayer && state.year < pers.lv.safeUntil) continue; // easy levels: leave the player alone early
      const odds = api.attackOdds(u, h);
      // gang up: with 3+ attackers beside the target, wearing it down (Shaken) is worth a worse first fight
      const pack = state.units.filter(x => x.civ === civId && x.moves > 0 && ['mtf', 'pe', 'transfer'].includes(x.type) && world.distHex(x.hex, h) <= 1.05).length;
      if (odds >= 0.6 - pers.aggression * 0.15 || (pack >= 3 && odds >= 0.25 && (pers.lv.pack || !hitsPlayer))) {
        const wasPlayer = cp && cp.civ === state.player;
        const res = api.attack(u, h);
        if (res.ok && wasPlayer) notes.push(`${res.title}: ${res.text.replace(/<[^>]+>/g, '')}`);
        else if (res.ok && foes.some(f => f.civ === state.player)) notes.push(res.text.replace(/<[^>]+>/g, ''));
        return true;
      }
    }
    return false;
  };
  if (u.moves > 0 && tryAdjacent()) return;
  if (u.type === 'recruiter') { const adj = api.adjacentRivals(u).filter(c => api.atWar(civId, c.civ) && !(c.civ === state.player && state.year < pers.lv.safeUntil)); if (adj.length && u.moves > 0) { api.poach(u, adj[0], notes); return; } }
  // pick a target: rival campuses within reach, weakest defense first (the Ivies covet Ivy Plus campuses)
  const score = t => t.def * 3 + world.distHex(t.c.hex, u.hex) - (civId === 'ivy' && t.c.civ === 'ivyplus' ? 10 : 0);
  const targets = state.campuses.filter(c => c.civ !== civId && api.atWar(civId, c.civ) && world.distHex(c.hex, u.hex) < 14 && !(c.civ === state.player && state.year < pers.lv.safeUntil))
    .map(c => ({ c, def: api.enemyUnitsAt(civId, ...c.hex).reduce((a, d) => a + api.defenseOf(d), 0) }))
    .sort((a, b) => score(a) - score(b));
  const t = targets[0];
  if (!t) return;
  const spot = world.neighbors(...t.c.hex).filter(h => api.passable(u, ...h)).sort((a, b) => world.distHex(a, u.hex) - world.distHex(b, u.hex))[0];
  if (spot) { u.path = api.findPath(u, spot); api.advance(u); if (u.moves > 0) tryAdjacent(); }
}
