// Game rules: civs, campuses, units, yields, growth, production, research, budget, movement and the turn cycle.
import { TECHS, BUILDINGS, WONDERS } from './rules.js';

export const ERAS = [
  { name: 'Postwar Boom', from: 1946 }, { name: 'Access Era', from: 1966 }, { name: 'Loan Era', from: 1982 },
  { name: 'Maturity Era', from: 2000 }, { name: 'COVID Era', from: 2020 }, { name: 'The Cliff', from: 2026 }
];
export const eraOf = y => [...ERAS].reverse().find(e => y >= e.from);
export const techById = id => TECHS.find(t => t.id === id);

export const CIVS = {
  directional: { name: 'Directional Us', color: '#8b1e3f',
    campusNames: ['Central', 'Western', 'Eastern', 'Northern', 'Southern'] },
  ivy: { name: 'Ivy League', color: '#1f5130',
    campusNames: ['Old Pemberton University', 'Thistlewaite University', 'New Haverford University', 'Ashcombe University', 'Wexley University', 'Greythorne University'] },
  cc: { name: 'Community Colleges', color: '#0f766e',
    campusNames: ['Tri-County', 'Gateway', 'Lakeland', 'Valley View', 'Prairie Ridge', 'Riverbend', 'Twin Oaks', 'Mid-State'] },
  ff: { name: 'Football Factory', color: '#c2410c',
    campusNames: ['The Fighting Tide', 'The Crimson Buckeyes', 'The Sooner Ducks', 'The Thundering Gators', 'The Golden Wolverines', 'The Mighty Hurricanes'] }
};

// Name stages by civ: [year it starts, stage word]. Directional's last stage needs the "Become a University" tech.
const STAGES = {
  directional: [[1946, 'Normal College'], [1966, 'Directional College']],
  cc: [[1946, 'Junior College'], [1966, 'Community College']],
  ff: [[1946, 'State College'], [1966, 'State University']],
  ivy: [[1946, 'Ivy League']]
};
export function stageOf(civId, year, techs) {
  if (civId === 'directional' && techs && techs.includes('becomeuniv')) return 'Directional University';
  const st = STAGES[civId] || [[1946, '']];
  return [...st].reverse().find(s => year >= s[0])[1];
}

export const UNITS = {
  committee: { name: 'Founding Committee', cost: 30, moves: 1, vision: 1, sprite: 'committee', costsSize: true,
    about: 'Founds a new campus. Takes one size from the campus that trains it.' },
  recruiter: { name: 'Admissions Recruiter', cost: 20, moves: 3, vision: 2, sprite: 'recruiter',
    about: 'Explores the Uncharted Market. Fast and sees far.' },
  groundskeepers: { name: 'Groundskeepers', cost: 20, moves: 1, vision: 1, sprite: 'groundskeepers',
    about: 'Builds Feeder Roads, which triple movement along them.' },
  adjuncts: { name: 'Adjuncts', cost: 10, moves: 1, vision: 1, sprite: 'adjuncts',
    about: 'Cheap and everywhere. Their real job arrives with conquest in Part 4.' }
};

export const BASE_CAP = 8;
export const MIN_CAMPUS_GAP = 2.6;
export const growthNeed = size => 8 + size * 4;

const HUT_NAMES = ['Bellwether College', 'Mount Hollis College', 'Saint Brendan Academy', 'Fenwick College', 'Cedar Crest Seminary', 'Linden Hall College', 'Harrowgate Institute', 'Willowmere College'];

export function createGame(world, opts = {}) {
  const map = world.map;
  const H = p => world.hexOf(...p);
  const state = {
    v: 1, year: 1946, turn: 1, nextId: 1, player: 'directional',
    civs: {}, campuses: [], units: [], roads: [], huts: [], fog: [], log: [], seenEvents: [], wonders: {}
  };
  Object.keys(CIVS).forEach(id => {
    state.civs[id] = { id, ai: id !== state.player, treasury: id === 'ivy' ? 2.0 : 0.3, prestige: id === 'ivy' ? 8 : 1, named: 0,
      techs: [], research: null, rp: 0, budget: { tuition: 50, aid: 10, research: 40 } };
  });

  // Directional Us campuses are named for their compass direction from the first campus.
  function directionalBase(hex) {
    const first = state.campuses.find(c => c.civ === 'directional');
    if (!first) return 'Central';
    const [u0, v0] = world.uv(...first.hex), [u1, v1] = world.uv(...hex);
    const ang = Math.atan2(-(v1 - v0), u1 - u0) * 180 / Math.PI;
    const dirs = ['Eastern', 'Northeastern', 'Northern', 'Northwestern', 'Western', 'Southwestern', 'Southern', 'Southeastern'];
    const base = dirs[Math.round(((ang + 360) % 360) / 45) % 8];
    const used = state.campuses.filter(c => c.civ === 'directional').map(c => c.base);
    for (const pre of ['', 'Upper ', 'Lower ', 'Greater ', 'Far ', 'New ']) if (!used.includes(pre + base)) return pre + base;
    return base + ' ' + state.year;
  }
  function fullName(cp) {
    if (!cp.base) return cp.name;
    const stage = stageOf(cp.civ, state.year, state.civs[cp.civ].techs);
    return cp.civ === 'directional' || cp.civ === 'cc' ? `${cp.base} ${stage}` : cp.base;
  }
  const addCampus = (civ, hex, size = 1, fixedName) => {
    const c = state.civs[civ];
    let base = null;
    if (!fixedName) base = civ === 'directional' ? directionalBase(hex) : CIVS[civ].campusNames[c.named++ % CIVS[civ].campusNames.length];
    const cp = { id: state.nextId++, civ, base, name: fixedName || '', hex, size, growth: 0, store: 0, build: 'u:recruiter', buildings: [], founded: state.year };
    if (civ !== state.player) cp.build = 'u:adjuncts';
    cp.name = fixedName || fullName(cp);
    state.campuses.push(cp);
    return cp;
  };
  const addUnit = (civ, type, hex) => {
    const u = { id: state.nextId++, civ, type, hex, moves: UNITS[type].moves * 3, path: null, task: null, taskLeft: 0, sentry: false };
    state.units.push(u);
    return u;
  };

  let home;
  if (opts.saved) {
    Object.assign(state, opts.saved);
    state.wonders = state.wonders || {};
    Object.values(state.civs).forEach(c => { c.techs = c.techs || []; c.rp = c.rp || 0; c.budget = c.budget || { tuition: 50, aid: 10, research: 40 }; if (c.research === undefined) c.research = null; });
    state.campuses.forEach(cp => { cp.buildings = cp.buildings || []; if (cp.build && !cp.build.includes(':')) cp.build = 'u:' + cp.build; });
  } else {
    home = addCampus('directional', H(map.places.playerStart), 2);
    home.buildings.push('library');
    const ivy = addCampus('ivy', H(map.places.ivyStart), 4); ivy.buildings.push('library', 'alumnihall');
    addCampus('cc', H(map.places.ccStart1), 1); addCampus('cc', H(map.places.ccStart2), 1); addCampus('cc', H(map.places.ccStart3), 1);
    addCampus('ff', H(map.places.ffStart), 2);
    addUnit('directional', 'committee', home.hex);
    addUnit('directional', 'recruiter', home.hex);
    const toLand = h => {
      if (!world.isWater(...h)) return h;
      let best = null, bd = Infinity;
      for (let r = h[1] - 3; r <= h[1] + 3; r++) for (let c = h[0] - 3; c <= h[0] + 3; c++)
        if (world.inside(c, r) && !world.isWater(c, r) && world.distHex(h, [c, r]) < bd) { bd = world.distHex(h, [c, r]); best = [c, r]; }
      return best;
    };
    state.huts = map.huts.map(H).filter(Boolean).map(toLand).filter(Boolean).map(h => [h[0], h[1]]);
    state.fog = Array.from({ length: world.rows }, () => new Array(world.cols).fill(0));
    for (let r = 0; r < world.rows; r++) for (let c = 0; c < world.cols; c++)
      if (world.distHex(home.hex, [c, r]) <= 5.5) state.fog[r][c] = 1;
  }

  // ----- roads and interstates -----
  const roadSet = new Set(state.roads.map(([c, r]) => c + ',' + r));
  const interstateSet = new Set();
  Object.values(map.interstates).forEach(pts => {
    for (let i = 1; i < pts.length; i++) {
      const [u0, v0] = pts[i - 1], [u1, v1] = pts[i], n = Math.ceil(Math.hypot(u1 - u0, v1 - v0) * 3);
      for (let k = 0; k <= n; k++) { const h = world.hexOf(u0 + (u1 - u0) * k / n, v0 + (v1 - v0) * k / n); if (h && !world.isWater(...h)) interstateSet.add(h.join(',')); }
    }
  });
  const hasRoad = (c, r) => roadSet.has(c + ',' + r) || (state.year >= 1956 && interstateSet.has(c + ',' + r)) || !!campusAt(c, r);
  const addRoad = (c, r) => { const k = c + ',' + r; if (!roadSet.has(k)) { roadSet.add(k); state.roads.push([c, r]); } };

  // ----- lookups -----
  const campusAt = (c, r) => state.campuses.find(cp => cp.hex[0] === c && cp.hex[1] === r);
  const unitsAt = (c, r) => state.units.filter(u => u.hex[0] === c && u.hex[1] === r);
  const hutAt = (c, r) => state.huts.findIndex(h => h[0] === c && h[1] === r);
  const specialAt = (() => {
    const m = new Map();
    map.specials.forEach(([t, n, u, v]) => { const h = world.hexOf(u, v); if (h) m.set(h.join(','), { t, n }); });
    return (c, r) => m.get(c + ',' + r);
  })();
  const knows = (civ, tech) => state.civs[civ].techs.includes(tech);
  const ownsWonder = (civ, id) => { const cid = state.wonders[id]; return cid && state.campuses.some(c => c.id === cid && c.civ === civ); };

  // ----- campus properties -----
  function ringHexes(hex, rad) {
    const out = [];
    for (let r = hex[1] - rad - 1; r <= hex[1] + rad + 1; r++) for (let c = hex[0] - rad - 1; c <= hex[0] + rad + 1; c++)
      if (world.inside(c, r) && world.distHex(hex, [c, r]) <= rad + 0.05) out.push([c, r]);
    return out;
  }
  function campusType(cp) {
    const d = world.devAt(...cp.hex);
    if (d === 'C') return 'Urban Campus';
    const near = ringHexes(cp.hex, 2).some(h => ['C', 'S'].includes(world.devAt(...h)));
    return near ? 'Suburban Campus' : 'College Town';
  }
  const effectsOf = cp => cp.buildings.map(b => b.startsWith('w:') ? WONDERS[b.slice(2)].effects : BUILDINGS[b].effects);
  function campusCap(cp) {
    let cap = BASE_CAP;
    effectsOf(cp).forEach(e => { if (e.cap) cap = Math.max(cap, e.cap); });
    if (campusType(cp) === 'College Town') cap = Math.min(cap, 12);
    return cap;
  }
  function campusRadius(cp) {
    let r = 2;
    effectsOf(cp).forEach(e => { if (e.radius) r = Math.max(r, e.radius); });
    return r;
  }
  const area = cp => ringHexes(cp.hex, campusRadius(cp));

  // ----- yields -----
  function tileYield(c, r) {
    const d = world.devAt(c, r), p = world.phys(c, r);
    let y;
    if (d === 'W') y = { s: 1, g: 0, d: 0 };
    else if (d === 'C') y = { s: 3, g: 1, d: 1 };
    else if (d === 'S') y = { s: 2, g: 1, d: 0 };
    else if (d === 'R') y = { s: 1, g: 1, d: 0 };
    else y = { s: 0, g: p === 'f' || p === 'm' ? 1 : 0, d: 0 };
    if (p === 'h' && d !== 'C') y.g += 1;
    const sp = specialAt(c, r);
    if (sp) { if (sp.t === 'G') y.g += 2; else y.d += 2; }
    if (state.year < 1956 && (d === 'S' || d === 'C')) y.s += 1; // GI Bill boom
    return y;
  }
  function workedTiles(cp) {
    const taken = new Set();
    state.campuses.forEach(o => { if (o !== cp && o._worked) o._worked.forEach(([c, r]) => taken.add(c + ',' + r)); });
    const cand = area(cp).filter(([c, r]) => !(c === cp.hex[0] && r === cp.hex[1]) && !taken.has(c + ',' + r) && !campusAt(c, r))
      .map(h => ({ h, y: tileYield(...h) }))
      .sort((a, b) => (b.y.s * 3 + b.y.g * 2 + b.y.d * 2) - (a.y.s * 3 + a.y.g * 2 + a.y.d * 2));
    return [cp.hex, ...cand.slice(0, cp.size).map(x => x.h)];
  }
  function campusYield(cp) {
    cp._worked = workedTiles(cp);
    const t = { s: 0, g: 0, d: 0, research: 0, prestige: 0 };
    cp._worked.forEach((h, i) => { const y = tileYield(...h); t.s += y.s; t.g += y.g; t.d += y.d; if (i === 0) { t.s += 1; t.g += 1; } });
    effectsOf(cp).forEach(e => { t.s += e.s || 0; t.g += e.g || 0; t.d += e.d || 0; t.research += e.research || 0; t.prestige += e.prestige || 0; });
    const civ = cp.civ;
    if (knows(civ, 'bridges')) t.s += 1;
    if (knows(civ, 'coeducation')) t.s += 1;
    if (knows(civ, 'affirmative')) t.s += 1;
    if (knows(civ, 'adultlearners')) t.s += 2;
    if (ownsWonder(civ, 'commonapp')) t.s += 2;
    if (campusType(cp) === 'College Town') t.prestige += 0.5;
    return t;
  }

  // ----- production options -----
  const costOf = (civ, base) => Math.round(base * (knows(civ, 'genai') ? 0.85 : 1));
  function buildOptions(cp) {
    const civ = cp.civ, out = [];
    Object.entries(UNITS).forEach(([id, u]) => out.push({ key: 'u:' + id, kind: 'unit', name: u.name, cost: u.cost, about: u.about }));
    Object.entries(BUILDINGS).forEach(([id, b]) => {
      if (cp.buildings.includes(id)) return;
      if (b.tech && !knows(civ, b.tech)) return;
      if (b.year && state.year < b.year) return;
      if (b.needs && !b.needs.every(n => cp.buildings.includes(n))) return;
      if (b.notUrban && campusType(cp) === 'Urban Campus') return;
      out.push({ key: 'b:' + id, kind: 'building', name: b.name, cost: costOf(civ, b.cost), upkeep: b.upkeep, about: b.about });
    });
    Object.entries(WONDERS).forEach(([id, w]) => {
      if (state.wonders[id]) return;
      if (w.tech && !knows(civ, w.tech)) return;
      if (w.year && state.year < w.year) return;
      out.push({ key: 'w:' + id, kind: 'wonder', name: w.name, cost: costOf(civ, w.cost), about: w.about });
    });
    return out;
  }
  function buildInfo(cp) {
    const [kind, id] = cp.build.split(':');
    if (kind === 'u') return { kind: 'unit', name: UNITS[id].name, cost: UNITS[id].cost };
    if (kind === 'b') return { kind: 'building', name: BUILDINGS[id].name, cost: costOf(cp.civ, BUILDINGS[id].cost) };
    return { kind: 'wonder', name: WONDERS[id].name, cost: costOf(cp.civ, WONDERS[id].cost) };
  }
  const buyPrice = cp => { const b = buildInfo(cp), left = Math.max(0, b.cost - cp.store); return +(left * (b.kind === 'wonder' ? 0.04 : 0.02)).toFixed(2); };
  function sellBuilding(cp, id) {
    const b = BUILDINGS[id]; if (!b) return 0;
    const value = +(b.cost * 0.02 * (knows(cp.civ, 'progprior') ? 2 : 1)).toFixed(2);
    cp.buildings = cp.buildings.filter(x => x !== id);
    state.civs[cp.civ].treasury += value;
    return value;
  }

  // ----- civ economy -----
  function civEconomy(civ) {
    const c = state.civs[civ], cps = state.campuses.filter(x => x.civ === civ);
    let rev = 0, grants = 0, research = 0, prestige = 0, upkeep = 0, dFlat = 0, interest = 0;
    const perCampus = cps.map(cp => {
      const y = campusYield(cp);
      const r = y.d + cp.size;
      rev += r; grants += y.g; research += y.research; prestige += y.prestige;
      cp.buildings.forEach(b => { if (!b.startsWith('w:')) upkeep += BUILDINGS[b].upkeep; else { const e = WONDERS[b.slice(2)].effects; prestige += e.prestige || 0; dFlat += e.dFlat || 0; } });
      if (cp.buildings.includes('investment')) interest = 0.03;
      return { cp, y, rev: r };
    });
    if (knows(civ, 'greatbooks')) prestige += 1;
    if (knows(civ, 'affirmative')) prestige += 1;
    if (knows(civ, 'testoptional')) prestige += 2;
    if (knows(civ, 'hedgefund')) dFlat += 1;
    const units = state.units.filter(u => u.civ === civ).length;
    const payroll = Math.max(0, units - cps.length) * 0.05;
    const b = c.budget;
    const tuition = rev * b.tuition / 100 * 0.1;
    const rp = rev * b.research / 100 * 1.5 + grants * 0.25 + research;
    const income = tuition + dFlat + c.treasury * interest - upkeep - payroll;
    return { perCampus, rev, grants, rp, prestige, upkeep, payroll, tuition, income, aidShare: b.aid / 100,
      enrollment: cps.reduce((a, x) => a + x.size * 250, 0), campuses: cps.length, treasury: c.treasury, prestigeTotal: c.prestige };
  }
  const civSummary = civ => { const e = civEconomy(civ); return { campuses: e.campuses, enrollment: e.enrollment, grants: e.grants, income: e.income, payroll: e.payroll, upkeep: e.upkeep, treasury: e.treasury, prestige: Math.floor(e.prestigeTotal), rp: e.rp, prestigeRate: e.prestige, rev: e.rev }; };

  // ----- research -----
  function availableTechs(civ) {
    const c = state.civs[civ];
    return TECHS.filter(t => !c.techs.includes(t.id) && state.year >= t.year && t.req.every(r => c.techs.includes(r)) && (!t.civ || t.civ === civ));
  }
  function setResearch(civ, id) { state.civs[civ].research = id; }
  function learn(civ, id, notes) {
    const c = state.civs[civ];
    if (c.techs.includes(id)) return;
    c.techs.push(id);
    if (id === 'becomeuniv') { c.prestige += 4; renameAll(); }
    if (id === 'moocs') c.prestige += 3;
    if (civ === state.player) notes.push({ tech: id });
  }
  function renameAll() { state.campuses.forEach(cp => { if (cp.base) cp.name = fullName(cp); }); }

  // ----- movement -----
  function moveCost(c, r) {
    const d = world.devAt(c, r), p = world.phys(c, r);
    let cost = 1;
    if (d === 'C') cost = 2;
    if (p === 'h' || p === 'f' || p === 'd' || p === 's') cost = Math.max(cost, 2);
    if (p === 'm') cost = 3;
    return cost * 3;
  }
  function stepCost(from, to) { return hasRoad(...from) && hasRoad(...to) ? 1 : moveCost(...to); }
  function passable(u, c, r) {
    if (!world.inside(c, r) || world.isWater(c, r)) return false;
    const cp = campusAt(c, r);
    if (cp && cp.civ !== u.civ) return false;
    if (state.units.some(o => o.civ !== u.civ && o.hex[0] === c && o.hex[1] === r)) return false;
    return true;
  }
  function findPath(u, goal) {
    if (!passable(u, ...goal)) return null;
    const key = h => h[0] + ',' + h[1];
    const open = [{ h: u.hex, g: 0, f: 0 }], came = new Map(), gs = new Map([[key(u.hex), 0]]);
    let guard = 0;
    while (open.length && guard++ < 6000) {
      open.sort((a, b) => a.f - b.f);
      const cur = open.shift();
      if (cur.h[0] === goal[0] && cur.h[1] === goal[1]) {
        const path = [cur.h]; let k = key(cur.h);
        while (came.has(k)) { const p = came.get(k); path.unshift(p); k = key(p); }
        path.shift(); return path;
      }
      for (const n of world.neighbors(...cur.h)) {
        if (!passable(u, ...n)) continue;
        const g = cur.g + stepCost(cur.h, n), k = key(n);
        if (g < (gs.get(k) ?? Infinity)) { gs.set(k, g); came.set(k, cur.h); open.push({ h: n, g, f: g + world.distHex(n, goal) * 3 }); }
      }
    }
    return null;
  }
  function advance(u) {
    const events = [];
    while (u.path && u.path.length && u.moves > 0) {
      const next = u.path[0];
      if (!passable(u, ...next)) { u.path = null; break; }
      u.moves = Math.max(0, u.moves - stepCost(u.hex, next));
      u.hex = next; u.path.shift();
      const hi = hutAt(...next);
      if (hi >= 0) { events.push(resolveHut(u, hi)); u.path = null; }
      updateFog();
    }
    if (u.path && !u.path.length) u.path = null;
    return events;
  }

  // ----- Independent Colleges ("huts") -----
  function resolveHut(u, hi) {
    const hex = state.huts[hi];
    state.huts.splice(hi, 1);
    const civ = state.civs[u.civ];
    const name = HUT_NAMES[(hex[0] * 7 + hex[1]) % HUT_NAMES.length];
    const roll = ((hex[0] * 31 + hex[1] * 17 + state.turn * 13) % 100) / 100;
    const nearest = state.campuses.filter(c => c.civ === u.civ).sort((a, b) => world.distHex(a.hex, hex) - world.distHex(b.hex, hex))[0];
    const farEnough = state.campuses.every(c => world.distHex(c.hex, hex) >= MIN_CAMPUS_GAP);
    if (roll < 0.25 && farEnough) {
      const cp = addCampus(u.civ, hex, 1, name);
      updateFog();
      return { title: name + ' joins you', text: `The struggling little college votes to merge into your system. It becomes <b>${cp.name}</b>, a new campus.` };
    }
    if (roll < 0.45 && nearest) {
      nearest.growth += 12;
      return { title: 'Teach-Out Agreement', text: `${name} is closing and sends its students to <b>${nearest.name}</b>. Big boost to its growth.` };
    }
    if (roll < 0.62) {
      civ.treasury += 0.5;
      return { title: 'A bequest', text: `${name}'s dwindling alumni fund is left to you: <b>+$0.5M</b>.` };
    }
    if (roll < 0.8) {
      const t = availableTechs(u.civ)[0];
      if (t) { learn(u.civ, t.id, []); return { title: 'Library sale', text: `${name} sells off its library, and your faculty learn something. You gain <b>${t.name}</b>.` }; }
    }
    if (roll < 0.9) {
      civ.prestige += 2;
      return { title: 'Faculty defect', text: `Two well-known professors from ${name} join your faculty. <b>+2 Prestige.</b>` };
    }
    civ.treasury = Math.max(0, civ.treasury - 0.2);
    return { title: 'Bad luck', text: `${name} turns out to be mostly unpaid bills. Your auditors spend <b>$0.2M</b> sorting it out.` };
  }

  // ----- orders -----
  function canFound(u) {
    if (u.type !== 'committee') return { ok: false, why: 'Only a Founding Committee can found a campus.' };
    if (world.isWater(...u.hex)) return { ok: false, why: 'Not on water.' };
    const close = state.campuses.find(c => world.distHex(c.hex, u.hex) < MIN_CAMPUS_GAP);
    if (close) return { ok: false, why: `Too close to ${close.name}. Campuses need some room.` };
    return { ok: true };
  }
  function found(u) {
    const chk = canFound(u); if (!chk.ok) return chk;
    const cp = addCampus(u.civ, u.hex, ownsWonder(u.civ, 'masterplan') ? 2 : 1);
    state.units = state.units.filter(x => x !== u);
    updateFog();
    return { ok: true, campus: cp };
  }
  function startRoad(u) {
    if (u.type !== 'groundskeepers') return { ok: false, why: 'Only Groundskeepers build roads.' };
    if (hasRoad(...u.hex)) return { ok: false, why: 'There is already a road here.' };
    if (u.moves <= 0) return { ok: false, why: 'No moves left this turn.' };
    u.task = 'road'; u.taskLeft = moveCost(...u.hex) >= 6 ? 3 : 2; u.moves = 0; u.path = null;
    return { ok: true };
  }

  // ----- fog of war -----
  function updateFog() {
    const civ = state.player, fog = state.fog;
    for (let r = 0; r < world.rows; r++) for (let c = 0; c < world.cols; c++) if (fog[r][c] === 2) fog[r][c] = 1;
    const see = (hex, rad) => ringHexes(hex, rad).forEach(([c, r]) => { fog[r][c] = 2; });
    state.campuses.filter(c => c.civ === civ).forEach(cp => see(cp.hex, campusRadius(cp)));
    state.units.filter(u => u.civ === civ).forEach(u => see(u.hex, UNITS[u.type].vision));
  }

  // ----- turn cycle -----
  function processCampus(cp, notes, econ) {
    const pc = econ.perCampus.find(p => p.cp === cp);
    const y = pc.y, mine = cp.civ === state.player;
    const cap = campusCap(cp);
    cp.growth += y.s - cp.size * 2 + Math.round(pc.rev * econ.aidShare * 0.6);
    const need = growthNeed(cp.size);
    if (cp.growth >= need) {
      if (cp.size < cap) { cp.size++; cp.growth = 0; if (mine) notes.push(`${cp.name} grows to size ${cp.size}.`); }
      else {
        cp.growth = need;
        if (mine && cp._capNote !== cap) { cp._capNote = cap; notes.push(cap >= 16 ? `${cp.name} is full at size ${cap}. A Parking Structure would lift the cap.` : campusType(cp) === 'College Town' ? `${cp.name} is a College Town and can't grow past ${cap}.` : `${cp.name} is full at size ${cap}. It needs a Recruitment Office (and a Bursar's Office first).`); }
      }
    } else if (cp.growth < 0) {
      if (cp.size > 1) { cp.size--; cp.growth = growthNeed(cp.size) - 1; if (mine) notes.push(`Enrollment falls at ${cp.name}.`); }
      else cp.growth = 0;
    }
    cp.store += y.g;
    const [kind, id] = cp.build.split(':');
    const info = buildInfo(cp);
    if (kind === 'w' && state.wonders[id]) {
      const owner = state.campuses.find(c => c.id === state.wonders[id]);
      if (mine) notes.push(`${owner ? owner.name : 'Someone'} finished ${info.name} first. ${cp.name} switches to Adjuncts; its Grants carry over.`);
      cp.build = 'u:adjuncts'; return;
    }
    if (cp.store < info.cost) return;
    if (kind === 'u') {
      const ut = UNITS[id];
      if (ut.costsSize && cp.size <= 1) { if (mine && !cp._sizeNote) { cp._sizeNote = true; notes.push(`${cp.name} needs size 2 to send out a Founding Committee.`); } return; }
      cp.store -= info.cost; cp._sizeNote = false;
      if (ut.costsSize) cp.size--;
      if (!state.civs[cp.civ].ai || state.units.filter(u => u.civ === cp.civ).length < 2) addUnit(cp.civ, id, cp.hex);
      if (mine) notes.push(`${cp.name} trains ${ut.name}.`);
    } else {
      cp.store -= info.cost;
      if (kind === 'b') { cp.buildings.push(id); const once = BUILDINGS[id].effects.prestigeOnce; if (once) state.civs[cp.civ].prestige += once; }
      else { cp.buildings.push('w:' + id); state.wonders[id] = cp.id; }
      if (mine) notes.push(kind === 'w' ? `${cp.name} completes a Wonder: ${info.name}!` : `${cp.name} completes the ${info.name}.`);
      const next = buildOptions(cp).find(o => o.kind === 'building');
      cp.build = next ? next.key : 'u:adjuncts';
    }
  }

  function endTurn() {
    const notes = [], events = [];
    const prevEra = eraOf(state.year).name;
    const prevStage = stageOf('directional', state.year, state.civs.directional.techs);
    Object.keys(state.civs).forEach(id => {
      const c = state.civs[id], econ = civEconomy(id);
      c.treasury = Math.max(0, +(c.treasury + econ.income).toFixed(2));
      c.prestige = Math.max(0, +(c.prestige + econ.prestige).toFixed(2));
      if (!c.ai) {
        c.rp += econ.rp;
        if (c.research) {
          const t = techById(c.research);
          if (c.rp >= t.cost) { c.rp -= t.cost; learn(id, t.id, notes); c.research = null; }
        }
      }
      state.campuses.filter(cp => cp.civ === id).forEach(cp => processCampus(cp, notes, econ));
    });
    state.units.forEach(u => {
      if (u.task === 'road') { u.taskLeft--; if (u.taskLeft <= 0) { addRoad(...u.hex); u.task = null; if (u.civ === state.player) notes.push('Groundskeepers finish a Feeder Road.'); } }
    });
    state.year += 2; state.turn += 1;
    world.computeDevelopment(state.year);
    state.units.forEach(u => { u.moves = u.task ? 0 : UNITS[u.type].moves * 3; });
    state.units.filter(u => u.civ === state.player && u.path).forEach(u => events.push(...advance(u)));
    renameAll();
    updateFog();
    const era = eraOf(state.year).name;
    if (era !== prevEra) events.push({ title: `A new era: ${era}`, text: `<p>The year is ${state.year}. ${eraBlurb(era)}</p>` });
    const stage = stageOf('directional', state.year, state.civs.directional.techs);
    if (stage !== prevStage && state.player === 'directional') events.push({ title: 'Now known as…', text: `<p>Your campuses are now <b>${stage}s</b>. Teachers colleges across the country are quietly dropping "Normal" from their names.</p>` });
    if (state.year >= 1956 && !state.seenEvents.includes('interstates')) {
      state.seenEvents.push('interstates');
      events.push({ title: 'The Interstates arrive', text: '<p>The 1956 Highway Act lays down the Interstate system. Units move fast along it, and the Parking Structure is now possible.</p><p>The GI Bill wave has also crested: suburbs and cities no longer give its bonus to Students.</p>' });
    }
    if (state.year >= 1972 && !state.seenEvents.includes('pell')) {
      state.seenEvents.push('pell');
      events.push({ title: 'Pell Grants', text: '<p>Federal grants for low-income students arrive. Campuses can now build a <b>Financial Aid Office</b>.</p>' });
    }
    if (state.year >= 1980 && !state.seenEvents.includes('bayhdole')) {
      state.seenEvents.push('bayhdole');
      events.push({ title: 'The Bayh-Dole Act', text: '<p>Universities can now own patents from federally funded research. If you know Federal Research Contracts, campuses can build a <b>Tech Transfer Office</b>.</p>' });
    }
    return { notes, events };
  }

  function eraBlurb(era) {
    return {
      'Access Era': 'Pell Grants, Title IX and open admissions widen the student pool.',
      'Loan Era': 'Federal loans let tuition rise, and the American Bulletin & National Report Ranking starts the Prestige race.',
      'Maturity Era': 'Growth slows. From here on, students are won by taking them from someone else.',
      'COVID Era': 'Campuses close overnight. Online is suddenly everywhere.',
      'The Cliff': 'The number of high school graduates starts to fall.'
    }[era] || '';
  }

  const startTurnUnits = () => state.units.filter(u => u.civ === state.player && u.moves > 0 && !u.task && !u.sentry && !u.path);

  updateFog();
  return {
    state, world, tileYield, campusYield, workedTiles, area, campusType, campusCap, campusRadius, civSummary, civEconomy,
    campusAt, unitsAt, hutAt, specialAt, hasRoad, roadSet, interstateSet, findPath, advance, passable, canFound, found, startRoad,
    endTurn, startTurnUnits, updateFog, moveCost, buildOptions, buildInfo, buyPrice, sellBuilding, availableTechs, setResearch, knows, ownsWonder
  };
}
