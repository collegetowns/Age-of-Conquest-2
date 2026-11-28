// Game rules: civs, campuses, units, yields, growth, production, movement and the turn cycle.

export const ERAS = [
  { name: 'Postwar Boom', from: 1946 }, { name: 'Access Era', from: 1966 }, { name: 'Loan Era', from: 1982 },
  { name: 'Maturity Era', from: 2000 }, { name: 'COVID Era', from: 2020 }, { name: 'The Cliff', from: 2026 }
];
export const eraOf = y => [...ERAS].reverse().find(e => y >= e.from);

export const CIVS = {
  directional: { name: 'Directional Us', color: '#8b1e3f', stage: 'Normal College',
    campusNames: ['Central', 'Western', 'Eastern', 'Northern', 'Southern', 'Northwestern', 'Southeastern', 'Northeastern', 'Southwestern', 'North Central', 'South Central', 'Upper Peninsula'] },
  ivy: { name: 'Ivy League', color: '#1f5130', stage: 'Ivy League',
    campusNames: ['Old Pemberton University', 'Thistlewaite University', 'New Haverford University', 'Ashcombe University', 'Wexley University', 'Greythorne University'] },
  cc: { name: 'Community Colleges', color: '#0f766e', stage: 'Junior College',
    campusNames: ['Tri-County', 'Gateway', 'Lakeland', 'Valley View', 'Prairie Ridge', 'Riverbend', 'Twin Oaks', 'Mid-State'] },
  ff: { name: 'Football Factory', color: '#c2410c', stage: 'State College',
    campusNames: ['The Fighting Tide', 'The Crimson Buckeyes', 'The Sooner Ducks', 'The Thundering Gators', 'The Golden Wolverines', 'The Mighty Hurricanes'] }
};

export function campusName(civId, i) {
  const c = CIVS[civId], base = c.campusNames[i % c.campusNames.length];
  if (civId === 'directional') return `${base} ${c.stage}`;
  if (civId === 'cc') return `${base} ${c.stage}`;
  return base;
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

export const SIZE_CAP = 8;          // until the Recruitment Office (Part 3)
export const MIN_CAMPUS_GAP = 2.6;  // hexes between campuses
export const growthNeed = size => 8 + size * 4;

const HUT_NAMES = ['Bellwether College', 'Mount Hollis College', 'Saint Brendan Academy', 'Fenwick College', 'Cedar Crest Seminary', 'Linden Hall College', 'Harrowgate Institute', 'Willowmere College'];

export function createGame(world, opts = {}) {
  const map = world.map;
  const H = p => world.hexOf(...p);
  const state = {
    v: 1, year: 1946, turn: 1, nextId: 1, player: 'directional',
    civs: {}, campuses: [], units: [], roads: [], huts: [], fog: [], log: [], seenEvents: []
  };
  Object.keys(CIVS).forEach(id => { state.civs[id] = { id, ai: id !== state.player, treasury: id === 'ivy' ? 2.0 : 0.3, prestige: id === 'ivy' ? 8 : 1, named: 0 }; });

  // Directional Us campuses are named for their compass direction from the first campus.
  function directionalName(hex) {
    const first = state.campuses.find(c => c.civ === 'directional');
    if (!first) return 'Central Normal College';
    const [u0, v0] = world.uv(...first.hex), [u1, v1] = world.uv(...hex);
    const ang = Math.atan2(-(v1 - v0), u1 - u0) * 180 / Math.PI;
    const dirs = ['Eastern', 'Northeastern', 'Northern', 'Northwestern', 'Western', 'Southwestern', 'Southern', 'Southeastern'];
    const base = dirs[Math.round(((ang + 360) % 360) / 45) % 8];
    const used = state.campuses.filter(c => c.civ === 'directional').map(c => c.name);
    for (const pre of ['', 'Upper ', 'Lower ', 'Greater ', 'Far ', 'New ']) { const n = `${pre}${base} ${CIVS.directional.stage}`; if (!used.includes(n)) return n; }
    return `${base} ${CIVS.directional.stage} at ${state.year}`;
  }
  const addCampus = (civ, hex, size = 1, name) => {
    const c = state.civs[civ];
    const cp = { id: state.nextId++, civ, name: name || (civ === 'directional' ? directionalName(hex) : campusName(civ, c.named++)), hex, size, growth: 0, store: 0, build: civ === state.player ? 'recruiter' : 'adjuncts', founded: state.year };
    state.campuses.push(cp);
    return cp;
  };
  const addUnit = (civ, type, hex) => {
    const u = { id: state.nextId++, civ, type, hex, moves: UNITS[type].moves * 3, path: null, task: null, taskLeft: 0, sentry: false };
    state.units.push(u);
    return u;
  };

  if (opts.saved) Object.assign(state, opts.saved);
  else {
    const home = addCampus('directional', H(map.places.playerStart), 2);
    addCampus('ivy', H(map.places.ivyStart), 4);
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
    // The region around your first campus starts as Last Year's Data: you know the neighborhood, roughly.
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
  const hasInterstate = (c, r) => state.year >= 1956 && interstateSet.has(c + ',' + r);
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
  const area = cp => {
    const out = [];
    for (let r = cp.hex[1] - 3; r <= cp.hex[1] + 3; r++) for (let c = cp.hex[0] - 3; c <= cp.hex[0] + 3; c++) {
      if (!world.inside(c, r)) continue;
      if (world.distHex(cp.hex, [c, r]) <= 2.05) out.push([c, r]);
    }
    return out;
  };
  // Each campus works its center plus one tile per size, best first; tiles already taken by a nearer campus are skipped.
  function workedTiles(cp) {
    const taken = new Set();
    state.campuses.forEach(o => { if (o !== cp && o._worked) o._worked.forEach(([c, r]) => taken.add(c + ',' + r)); });
    const cand = area(cp).filter(([c, r]) => !(c === cp.hex[0] && r === cp.hex[1]) && !taken.has(c + ',' + r) && !(campusAt(c, r)))
      .map(h => ({ h, y: tileYield(...h) }))
      .sort((a, b) => (b.y.s * 3 + b.y.g * 2 + b.y.d * 2) - (a.y.s * 3 + a.y.g * 2 + a.y.d * 2));
    return [cp.hex, ...cand.slice(0, cp.size).map(x => x.h)];
  }
  function campusYield(cp) {
    cp._worked = workedTiles(cp);
    const t = { s: 0, g: 0, d: 0 };
    cp._worked.forEach((h, i) => { const y = tileYield(...h); t.s += y.s; t.g += y.g; t.d += y.d; if (i === 0) { t.s += 1; t.g += 1; } });
    return t;
  }
  function campusType(cp) {
    const d = world.devAt(...cp.hex);
    if (d === 'C') return 'Urban Campus';
    const near = area(cp).some(h => ['C', 'S'].includes(world.devAt(...h)));
    if (!near) return 'College Town';
    return 'Suburban Campus';
  }

  // ----- civ totals -----
  function civSummary(civ) {
    const cps = state.campuses.filter(c => c.civ === civ);
    const y = { s: 0, g: 0, d: 0 };
    cps.forEach(cp => { const t = campusYield(cp); y.s += t.s; y.g += t.g; y.d += t.d; });
    const enrollment = cps.reduce((a, c) => a + c.size * 250, 0);
    const units = state.units.filter(u => u.civ === civ).length;
    const payroll = Math.max(0, units - cps.length) * 0.05;
    const income = y.d * 0.1 + cps.reduce((a, c) => a + c.size, 0) * 0.05 - payroll;
    return { campuses: cps.length, enrollment, grants: y.g, income, payroll, treasury: state.civs[civ].treasury, prestige: state.civs[civ].prestige };
  }

  // ----- movement -----
  function moveCost(c, r) { // in thirds
    const d = world.devAt(c, r), p = world.phys(c, r);
    let cost = 1;
    if (d === 'C') cost = 2;
    if (p === 'h' || p === 'f' || p === 'd' || p === 's') cost = Math.max(cost, 2);
    if (p === 'm') cost = 3;
    return cost * 3;
  }
  function stepCost(from, to) {
    if (hasRoad(...from) && hasRoad(...to)) return hasInterstate(...from) && hasInterstate(...to) ? 1 : 1;
    return moveCost(...to);
  }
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
  // Moves a unit along its path as far as its moves allow. Returns events (like huts) for the UI.
  function advance(u) {
    const events = [];
    while (u.path && u.path.length && u.moves > 0) {
      const next = u.path[0];
      if (!passable(u, ...next)) { u.path = null; break; }
      const cost = stepCost(u.hex, next);
      u.moves = Math.max(0, u.moves - cost);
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
    if (roll < 0.5 && nearest) {
      nearest.growth += 12;
      return { title: 'Teach-Out Agreement', text: `${name} is closing and sends its students to <b>${nearest.name}</b>. Big boost to its growth.` };
    }
    if (roll < 0.75) {
      civ.treasury += 0.5;
      return { title: 'A bequest', text: `${name}'s dwindling alumni fund is left to you: <b>+$0.5M</b> in Donations.` };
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
    const cp = addCampus(u.civ, u.hex, 1);
    state.units = state.units.filter(x => x !== u);
    updateFog();
    return { ok: true, campus: cp };
  }
  function startRoad(u) {
    if (u.type !== 'groundskeepers') return { ok: false, why: 'Only Groundskeepers build roads.' };
    if (hasRoad(...u.hex)) return { ok: false, why: 'There is already a road here.' };
    u.task = 'road'; u.taskLeft = moveCost(...u.hex) >= 6 ? 3 : 2; u.moves = 0; u.path = null;
    return { ok: true };
  }

  // ----- fog of war -----
  function updateFog() {
    const civ = state.player, fog = state.fog;
    for (let r = 0; r < world.rows; r++) for (let c = 0; c < world.cols; c++) if (fog[r][c] === 2) fog[r][c] = 1;
    const see = (hex, rad) => {
      for (let r = hex[1] - rad - 1; r <= hex[1] + rad + 1; r++) for (let c = hex[0] - rad - 1; c <= hex[0] + rad + 1; c++)
        if (world.inside(c, r) && world.distHex(hex, [c, r]) <= rad + 0.05) fog[r][c] = 2;
    };
    state.campuses.filter(c => c.civ === civ).forEach(cp => see(cp.hex, 2));
    state.units.filter(u => u.civ === civ).forEach(u => see(u.hex, UNITS[u.type].vision));
  }

  // ----- turn cycle -----
  function processCampus(cp, notes) {
    const y = campusYield(cp);
    const civ = state.civs[cp.civ];
    // growth
    cp.growth += y.s - cp.size * 2;
    const need = growthNeed(cp.size);
    if (cp.growth >= need) {
      if (cp.size < SIZE_CAP) { cp.size++; cp.growth = 0; if (cp.civ === state.player) notes.push(`${cp.name} grows to size ${cp.size}.`); }
      else { cp.growth = need; if (cp.civ === state.player && !cp._capNote) { cp._capNote = true; notes.push(`${cp.name} is full at size ${SIZE_CAP}. It needs a Recruitment Office (coming in Part 3).`); } }
    } else if (cp.growth < 0) {
      if (cp.size > 1) { cp.size--; cp.growth = growthNeed(cp.size) - 1; if (cp.civ === state.player) notes.push(`Enrollment falls at ${cp.name}.`); }
      else cp.growth = 0;
    }
    // production
    cp.store += y.g;
    const ut = UNITS[cp.build];
    if (ut && cp.store >= ut.cost) {
      if (ut.costsSize && cp.size <= 1) { if (cp.civ === state.player && !cp._sizeNote) { cp._sizeNote = true; notes.push(`${cp.name} needs size 2 to send out a Founding Committee.`); } }
      else {
        cp.store -= ut.cost; cp._sizeNote = false;
        if (ut.costsSize) cp.size--;
        if (!civ.ai || state.units.filter(u => u.civ === cp.civ).length < 2) addUnit(cp.civ, cp.build, cp.hex);
        if (cp.civ === state.player) notes.push(`${cp.name} trains ${ut.name}.`);
      }
    }
  }

  function endTurn() {
    const notes = [], events = [];
    const prevEra = eraOf(state.year).name;
    // civ income
    Object.keys(state.civs).forEach(id => { const s = civSummary(id); state.civs[id].treasury = Math.max(0, +(state.civs[id].treasury + s.income).toFixed(2)); });
    state.campuses.forEach(cp => processCampus(cp, notes));
    // units: road work, then reset moves and continue paths
    state.units.forEach(u => {
      if (u.task === 'road') { u.taskLeft--; if (u.taskLeft <= 0) { addRoad(...u.hex); u.task = null; if (u.civ === state.player) notes.push('Groundskeepers finish a Feeder Road.'); } }
    });
    state.year += 2; state.turn += 1;
    world.computeDevelopment(state.year);
    state.units.forEach(u => { u.moves = u.task ? 0 : UNITS[u.type].moves * 3; });
    state.units.filter(u => u.civ === state.player && u.path).forEach(u => events.push(...advance(u)));
    updateFog();
    // era and milestone events
    const era = eraOf(state.year).name;
    if (era !== prevEra) events.push({ title: `A new era: ${era}`, text: `The year is ${state.year}. ${eraBlurb(era)}` });
    if (state.year >= 1956 && !state.seenEvents.includes('interstates')) {
      state.seenEvents.push('interstates');
      events.push({ title: 'The Interstates arrive', text: 'The 1956 Highway Act lays down the Interstate system. Units move fast along it, and commuters can now reach campuses from much farther away.' });
    }
    if (state.year >= 1956 && !state.seenEvents.includes('giend')) {
      state.seenEvents.push('giend');
      events.push({ title: 'The GI Bill wave crests', text: 'The flood of returning veterans has worked through the system. Suburbs and cities no longer give the GI Bill bonus to Students.' });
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

  function startTurnUnits() { return state.units.filter(u => u.civ === state.player && u.moves > 0 && !u.task && !u.sentry && !u.path); }

  updateFog();
  return {
    state, world, tileYield, campusYield, workedTiles, area, campusType, civSummary, campusAt, unitsAt, hutAt, specialAt,
    hasRoad, roadSet, interstateSet, findPath, advance, passable, canFound, found, startRoad, endTurn, startTurnUnits, updateFog, moveCost
  };
}
