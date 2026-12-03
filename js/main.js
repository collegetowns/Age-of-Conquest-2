// Higher Ed: Age of Conquest II — game shell: input, panels, dialogs, turn flow and saving.
import { createWorld, TILE_INFO, PHYS_NAMES } from './world.js';
import { loadSprites } from './sprites.js';
import { createRenderer } from './render.js';
import { createGame, START_SPOTS, CIVS, PLAYABLE, UNITS, unitDef, LEVELS, LEVEL_ORDER, MEDIA_COLLEGES, eraOf, growthNeed, techById, END_YEAR, GOVS, RANK_POLICIES, sysLabel, systemName } from './game.js';
import { TECHS, BUILDINGS, WONDERS } from './rules.js';
import { openCampusScreen } from './campusview.js';
import { createAudio, TUNES, TRACKS } from './audio.js';
import { showTitle, readingLinks, FOOTER_HTML, diplomaHTML, paintDiplomaSeals, hallHTML, paintHallSeals, recordVictory, recordGameEnd } from './screens.js';
import { tileColor, textureTile } from './render.js';
import { drawSeal } from './seals.js';
import { drawWonderArt, drawEraArt, drawHistArt, hasHistArt } from './wonderart.js';
import { drawTechArt } from './techart.js';
import { drawBuildingArt } from './buildingart.js';
import { drawShareCard, verdict, GAME_URL } from './sharecard.js';
import { BASE } from './render.js';

const SAVE_KEY = 'aoc2-save-v1';
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const CONCEPTS = `<p class="homage"><b>An homage to Civilization II.</b> Higher Ed: Age of Conquest II is an homage and an ode to Sid Meier's <i>Civilization II</i> (MicroProse, 1996). It parodies that game's windows, menus, advisors and Wonders, with higher ed in place of empires. Where a rule works like Civ II, this page says so.</p><table>
  <tr><th>Students, Funding, Philanthropy, Prestige</th><td>Civ II's food, shields, trade and culture. Students grow campuses, Funding builds things, Philanthropy pay the bills, Prestige multiplies everything and wins rankings.</td></tr>
  <tr><th>Recruitment Territory</th><td>The hexes a campus draws from (Civ II's city radius). It works one extra hex per size. The Recruitment Office and Parking Structure enlarge it. Point at any campus on the map to see its territory outlined.</td></tr>
  <tr><th>City, Suburbs, Rural, No Man's Land</th><td>The development layer. It sprawls each era, as metros grew after the war, and the Enrollment Cliff thins it in the Northeast and Midwest.</td></tr>
  <tr><th>Campus types</th><td>Urban Campus (lots of students, no room for parking), College Town (room but capped at size 12, +Prestige), Suburban Campus (the balanced middle).</td></tr>
  <tr><th>Conquest</th><td>Attack like Civ II, or poach students until a campus is Distressed, then choose a Merger, a Teach-Out or letting it close. American higher ed has been consolidating this way since the 2010s.</td></tr>
  <tr><th>Ivy Plus</th><td>Elite independents that appear one per era: Midway University (1966), Leland Junior University (1982), Tobacco Road University (2000). Each opens big, well built and guarded by Tenured Faculty. Take one over for +6 Prestige, before the Ivy League does.</td></tr>
  <tr><th>Online Whale U</th><td>The white whale every system wants to land. In 2020 an independent online university, Lone Star Global University, opens near Houston at size 12 with no size cap. It never expands or attacks; take it over for +4 Prestige and its enrollment.</td></tr>
  <tr><th>Presidents' Council</th><td>Civ II's diplomacy. You meet a rival system when your personnel or campuses come near theirs. With each one you have No agreement, Competition, a No-Poach Agreement (4 turns) or a Consortium Agreement. You can only attack or poach a system you're in Competition with; doing it otherwise means declaring Competition first, and breaking an agreement costs reputation with every president. Each rival's <b>Peer Reputation</b> of you (like the peer assessment survey) runs from Hostile to Friendly. Rival presidents may offer agreements, start a trademark dispute (pay to settle, or face Competition) or declare Competition on you. Press <kbd>3</kbd> (World → Presidents' Council) to propose agreements, fund joint grants, arrange faculty exchanges or sue over a trademark. Rivals still compete with each other.</td></tr>
  <tr><th>Funding</th><td>What a campus produces to build things (Civ II's shields): from Recruitment Territory tiles, Funding sources on the map, and the endowment payout.</td></tr>
  <tr><th>Campus Security</th><td>Every campus defends itself, even with no personnel on it: Retention Power 2, plus 0.3 per size, plus a little for each capital project. Attackers fight your personnel first (+50% on campus), then Campus Security. Each failed attack wears Security down for the rest of the turn. Raiders that beat it cost the campus a size.</td></tr>
  <tr><th>Capital projects and Personnel</th><td>Campuses build capital projects and Wonders with their Funding (capital projects); when there's nothing worth building, a Capital Campaign sends the Funding to the endowment. People are hired, not built: each campus can hire one staffer a turn, paid from the endowment, and it starts work right away. Open a campus and use Hire personnel.</td></tr>
  <tr><th>Summer Melt</th><td>From 2014, admitted students who never show up in the fall. Every campus of size 5 or more loses a little growth each turn (more at bigger campuses). A Retention Specialist (from 1990) on a campus stops it there and halves what rival recruiters poach.</td></tr>
  <tr><th>Landscaping</th><td>Groundskeepers (<kbd>L</kbd>) turn a tile in your Recruitment Territory (not a City tile) into lawns, hedges and flower beds: 2 turns, or 3 on hills, forest and mountains. A landscaped tile gives +1 Students when a campus works it, and campuses prefer those tiles. You can landscape as much as you like, but only 2 landscaped tiles per campus add Students: flowers only help so much. The interstates (from 1956) handle fast travel.</td></tr>
  <tr><th>Consultant Advice</th><td>Like Civ II's Instant Advice: a short tip pops up when a choice looks risky (an undefended campus, long odds, no research, high tuition). Turn it off from the tip or the View menu.</td></tr>
  <tr><th>Battle</th><td>Odds are attack ÷ (attack + defense). Campuses give defenders +50%, standing guard +25%, hills +25%. Every fight leaves the whole garrison Shaken: −1 defense each for the rest of the turn, so attack in waves. Attackers: Transfer Recruiting Team (1960), Merger Task Force (1982), Private Equity Firm (2000).</td></tr>
  <tr><th>Raiders</th><td>Civ II's barbarians. <b>Diploma Mills</b> (from 1966) sell degrees with no classes and lure students away; <b>Coding Bootcamps</b> (from 2012) raid campuses near cities with promises of twelve-week tech jobs; in 2012 a <b>MOOC Wave</b> sweeps the whole map for two turns, skimming a few students everywhere; <b>Canadian Recruiters</b> cross the border with cheap tuition once international recruiting opens. All of them leave after a few turns. Keep defenders on your campuses.</td></tr>
  <tr><th>The articles</th><td>The game is a companion to Ryan M. Allen's "US Higher Ed is in the Age of Conquest" (College Towns, 2025) and "Welcome to Academe's Age of Cutthroat Competition" (The Chronicle of Higher Education, 2026). Links are on the title screen and in Game → About and credits.</td></tr>
  <tr><th>University systems</th><td>Thirteen playable types of college, each with two exclusive advancements and its own naming arc. Every game has 8: yours, the Ivy League, the Community Colleges and five drawn at random. Directionals (Become a "University", Regional Consolidation), Ivy League (Legacy Admissions, Early Decision), Community Colleges (Workforce Contracts, Dual Enrollment), Football Factory (Conference Realignment, Stadium Bubble), California Collective (Unified System, Transfer Articulation Agreement), Land-Grants (Flagship Designation, Extension Offices), Catholic Colleges (Jesuit Network, Sister School Merger), HBCUs (Title III Funding, Mega-Donor Wave), Protestant Colleges (Denominational Funding, Online Ministry Megacampus), Tech Institutes (Defense Lab Contracts, Startup Incubator), Online Systems (Super Bowl Ad, Pandemic Windfall), For-Profits (Lead Generation, The 90/10 Loophole) and Dark Academia (Ivy-Covered Aesthetic, Alumni Rescue Campaign). UC, Land-Grant and Tech share National Lab; UC and Land-Grant share Out-of-State Raiding. Catholic and Protestant colleges can Establish a Football Program (no more size cap) or Quietly Drop the Denomination. Dark Academia never grows past size 16 and never becomes a "University," but earns extra Prestige every turn. the Online Systems have no size cap from 2000. the For-Profits are hit by the 2016 Federal Crackdown.</td></tr>
  <tr><th>Starting eras</th><td>Start in 1946 for the full game, or in a later era for a shorter one. History plays out to your start year with the AI running your system, so you inherit a grown system, and the map is already known.</td></tr>
  <tr><th>Endowment</th><td>Your system's invested money. Each turn it earns a market return (bonds and savings until you learn the Endowment Model, then stocks; an Investment Office adds private equity for bigger swings). Real crashes and booms hit by era: 1973–74, the dot-com crash, 2008, the 2021 boom. A payout of 0–8% (Administration → Budget) turns part of it into Funding for your campuses. From 2018 rich private systems pay a federal endowment tax on their returns (1.4%), raised in 2026 to tiers of 1.4%, 4% and 8%; public systems never pay. Reach $250M for an Endowment Victory.</td></tr>
  <tr><th>Difficulty</th><td>Six levels on the faculty ladder, like Civ II's Chieftain to Deity: ${LEVEL_ORDER.map(id => LEVELS[id].name).join(', ')}. Easier levels make the AI build and research slower, hold off its attacks, give you a bigger start and happier students, and soften ranking and debt penalties.</td></tr>
  <tr><th>Fictional colleges</th><td>Some Independent Colleges are famous fakes from movies, TV and books: ${MEDIA_COLLEGES.map(m => m[0] + (m[1] ? ` (${m[1]})` : '')).join('; ')}.</td></tr>
  <tr><th>Governance</th><td>Founder-for-Life, Board of Trustees, Shared Governance (with a Faculty Senate that can veto) and, from 1982, Private Equity. Switching brings an Interim President.</td></tr>
  <tr><th>Unrest and Homecoming</th><td>Civ II's happiness. Campuses bigger than their "content" level protest and stop working. Financial Aid, Rec Centers, Cultural Centers and Prestige keep students content; generous aid at a happy campus brings Homecoming Week.</td></tr>
  <tr><th>Rankings</th><td>The American Bulletin & National Report Ranking (from 1984) and the Opportune British World University Rankings (from 2006). Report honestly, fudge the data, or boycott. The national ranking rewards endowment per student, so small, rich systems do well.</td></tr>
  <tr><th>Student Debt</th><td>Civ II's pollution. High tuition across the country fills the national debt meter; at 500 a Debt Crisis cuts tuition revenue for everyone.</td></tr>
  <tr><th>Sources</th><td>Each entry will cite the real history it parodies. (Coming soon.)</td></tr></table>`;
const money = v => (v < 0 ? '−' : '') + '$' + Math.abs(v).toFixed(1) + 'M';
const pct = v => (v >= 0 ? '+' : '−') + Math.abs(v * 100).toFixed(1) + '%';

async function start() {
  const [map, sprites] = await Promise.all([
    fetch('data/map.json').then(r => r.json()),
    loadSprites('data/sprites.json'),
    document.fonts.load('16px Versa').catch(() => {})
  ]);
  const world = createWorld(map);

  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); } catch (e) { saved = null; }
  if (saved && saved.v !== 1) saved = null;

  let game, R;
  const ui = { active: null, campus: null, tile: null, blink: false, queue: [], revealAll: false };

  const START_ERAS = [
    [1946, 'Postwar Boom', 'The full game. The GI Bill is sending millions of veterans to college.'],
    [1966, 'Access Era', 'Open admissions, coeducation and campus protests. About 37 turns.'],
    [1982, 'Loan Era', 'Federal loans, tuition hikes and the first rankings. About 29 turns.'],
    [2000, 'Arms Race Era', 'International students, the 2008 recession and Varsity Blues. About 20 turns.'],
    [2020, 'COVID Era', 'Zoom University, relief funds and generative AI. About 10 turns.'],
    [2026, 'The Cliff', 'Fewer high school graduates every year. A short game: about 7 turns.']
  ];
  // "Starting you in 1982, at the Loan Era…": what a later start skips, in plain words
  function quickIntro(year) {
    const here = START_ERAS.find(e => e[0] === year), before = START_ERAS.filter(e => e[0] < year).map(e => `the ${e[1].replace(/^The /, '')}`);
    const list = before.length > 1 ? `${before.slice(0, -1).join(', ')} and ${before[before.length - 1]}` : before[0];
    return `<p>Starting you in <b>${year}</b>, at the beginning of the <b>${esc(here ? here[1].replace(/^The /, '') : '')}</b>.</p>
      <p>The full game begins in 1946, after World War II. The game is playing out ${esc(list)} for you, so you take over a system with ${year - 1946} years of history behind it: campuses already built, rivals already grown.</p>`;
  }
  function boot(savedState, setup = {}, quiet) {
    world.computeDevelopment(savedState ? savedState.year : setup.startYear || 1946);
    game = createGame(world, { saved: savedState, level: setup.level, civ: setup.civ, startYear: setup.startYear });
    world.computeDevelopment(game.state.year);
    if (R) { R = null; }
    R = createRenderer({ canvas: $('map'), minimap: $('minimap'), world, sprites, game, ui });
    R.resize();
    ui.active = null; ui.campus = null; ui.tile = null; ui.hints = prefs.moveHints;
    const home = myCampuses()[0];
    R.centerOn(...home.hex);
    refreshStatus(); setStatus('');
    if (tut) tutEnd(false);
    if (quiet) { soundButtons(); return; } // loaded behind the title screen
    if (!savedState && ui.tutWanted) { ui.tutWanted = false; setTimeout(tutStart, 0); }
    audio.setEra(game.state.year, game.state.player); audio.playMusic('game'); soundButtons();
    if (!savedState) {
      const st = game.state, P = st.player, era = eraOf(st.year).name;
      const intro = st.year > 1946 ? `You run <b>${esc(home.name)}</b> and the rest of the system.` : (CIVS[P].intro || '').replace('{home}', esc(home.name));
      const later = st.year > 1946
        ? `<p>History has played out from 1946 to ${st.year}. You now have <b>${myCampuses().length} campus${myCampuses().length > 1 ? 'es' : ''}</b> and ${game.state.civs[P].techs.length} advancements. Look around the map before you move: rivals have grown too.</p>`
        : `<p>Start by moving your <b>Admissions Recruiter</b> out to explore, and use your <b>Founding Committee</b> to found a second campus a few hexes away. Campuses build capital projects with Funding; click your campus to <b>hire</b> more people (one a turn, paid from the endowment). Press <b>Enter</b> or <b>End turn</b> when you're done.</p>`;
      showEvents([eraEvent({ era, title: `${st.year}: ${era}`, text: `<p>You lead the <b>${esc(CIVS[P].name)}</b>. ${intro}</p>${later}<p>First, your Provost needs to know what to research.</p>` })], () => researchDialog(() => nextUnit()));
    } else nextUnit();
  }

  // ----- new game: civ, starting era and difficulty -----
  function newGameDialog(cancellable, preset = {}) {
    audio.playMusic('title');
    const pick = { civ: 'directional', startYear: preset.startYear || 1946, level: 'adjunct' };
    const civRows = SORTED_SYSTEMS().map(id => `<label class="radio level-row civ-row" style="--civ:${CIVS[id].color};--tex:url(${textureTile(id, CIVS[id].color, 10).toDataURL()})"><input type="radio" name="civ" value="${id}" ${id === pick.civ ? 'checked' : ''}> <b>${esc(systemName(id))}</b><div class="small">${esc(CIVS[id].pitch || '')}</div></label>`).join('');
    const eraRows = START_ERAS.map(([y, n, about]) => `<label class="radio level-row compact" title="${esc(about)}"><input type="radio" name="era" value="${y}" ${y === pick.startYear ? 'checked' : ''}> <b>${y} · ${esc(n)}</b> <span class="small muted">${esc(about.split('. ').pop())}</span></label>`).join('');
    const lvlRows = LEVEL_ORDER.map(id => { const l = LEVELS[id]; return `<label class="radio level-row compact" title="${esc(l.about)}"><input type="radio" name="lvl" value="${id}" ${id === pick.level ? 'checked' : ''}> <b>${esc(l.name)}</b> <span class="small muted">${esc(l.about.split('.')[0])}</span></label>`; }).join('');
    showEvents([{ title: 'New game: Higher Ed: Age of Conquest II', wide: true,
      text: `<div class="newgame"><div><h4>1. Your university system</h4><div class="level-list">${civRows}</div></div>
        <div><h4>2. Starting era</h4><div class="level-list">${eraRows}</div><h4>3. Difficulty</h4><div class="level-list">${lvlRows}</div></div></div>
        <p class="small muted">For one class period, use Quick Game on the title screen (2020, Adjunct, about 10 turns). Every game ends in ${END_YEAR}. Each game has 8 university systems: yours, the Ivy League, the Community Colleges and five rivals drawn at random.</p>`,
      onOpen: el => {
        el.querySelectorAll('input[name="civ"]').forEach(r => r.addEventListener('change', () => { pick.civ = r.value; }));
        el.querySelectorAll('input[name="era"]').forEach(r => r.addEventListener('change', () => { pick.startYear = +r.value; }));
        el.querySelectorAll('input[name="lvl"]').forEach(r => r.addEventListener('change', () => { pick.level = r.value; }));
      },
      buttons: [{ label: 'Start', act: () => startGame(pick) },
        ...(cancellable ? [{ label: 'Cancel' }] : [])] }]);
  }
  // university systems in alphabetical order by the name players see
  const SORTED_SYSTEMS = () => [...PLAYABLE].sort((a, b) => systemName(a).localeCompare(systemName(b)));
  function startGame(pick) {
    try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
    ui.tutWanted = !prefs.tutorialDone; // a player's first game gets the guided first turns
    if (pick.startYear > 1946) {
      // keep the title screen up (with a notice over it) while history plays out, so the old map never flashes by
      setTimeout(() => {
        layer.innerHTML = `<div class="dialog"><div class="wtitle">Writing the history books…</div><div class="dbody">${quickIntro(pick.startYear)}</div></div>`;
        setTimeout(() => { layer.innerHTML = ''; boot(null, pick); closeTitle(); }, 3200); // let the notice be read before history plays out
      }, 0);
    } else { closeTitle(); boot(null, pick); }
  }
  // Quick Game: pick a system (or be surprised) and start in 2020 at the easiest level: about 10 turns, one class period
  const QUICK = { startYear: 2000, level: 'adjunct' };
  function quickGameDialog() {
    const pick = { civ: 'directional', ...QUICK };
    const rows = SORTED_SYSTEMS().map(id => `<label class="radio level-row civ-row compact" style="--civ:${CIVS[id].color};--tex:url(${textureTile(id, CIVS[id].color, 10).toDataURL()})"><input type="radio" name="qciv" value="${id}" ${id === pick.civ ? 'checked' : ''}> <b>${esc(systemName(id))}</b> <span class="small muted">${esc((CIVS[id].pitch || '').split('.')[0])}</span></label>`).join('');
    showEvents([{ title: 'Quick Game', wide: true,
      text: `<p>Start in <b>2000</b>, the Arms Race Era, at the <b>${esc(LEVELS[QUICK.level].name)}</b> level. About <b>20 turns</b> to 2040. History has already played out, so you take over a grown system just as the lazy rivers, online programs and the COVID years arrive.</p><p>Pick your university system:</p><div class="level-list">${rows}</div>`,
      onOpen: el => el.querySelectorAll('input[name="qciv"]').forEach(r => r.addEventListener('change', () => { pick.civ = r.value; })),
      buttons: [{ label: 'Start', act: () => startGame(pick) },
        { label: 'Surprise me', act: () => startGame({ ...pick, civ: PLAYABLE[Math.floor(Math.random() * PLAYABLE.length)] }) },
        { label: 'Cancel' }] }]);
  }

  // ----- title screen and Hall of Fame -----
  function openTitle() {
    closeTitle();
    ui.queue.length = 0; const lay = document.getElementById('dialog-layer'); if (lay) lay.innerHTML = ''; // nothing from the old game pops up over the title screen
    const m = world.map;
    const starts = [['directional', m.places.playerStart], ['ivy', m.places.ivyStart], ['cc', m.places.ccStart1], ['cc', m.places.ccStart2], ['cc', m.places.ccStart3], ['ff', m.places.ffStart],
      ...Object.entries(START_SPOTS).map(([id, list]) => [id, list[0]])].map(([civ, p]) => ({ civ, u: p[0], v: p[1] }));
    let hasSave = false; try { hasSave = !!localStorage.getItem(SAVE_KEY) && !game.state.over; } catch (e) {}
    ui.title = showTitle({ host: $('app'), world, tileColor, hasSave, audio, prefs, starts, isBlocked: () => ui.queue.length > 0, onSoundChange: soundButtons,
      onChoose: v => {
        if (v === 'continue') { closeTitle(); audio.setEra(game.state.year); audio.playMusic('game'); refreshStatus(); R.resize(); nextUnit(); }
        else if (v === 'new') newGameDialog(true, { startYear: 1946 });
        else if (v === 'quick') quickGameDialog();
        else if (v === 'hall') hallDialog();
        else if (v === 'help') actions.help();
        else if (v === 'credits') actions.credits();
        else if (v === 'feedback') feedbackDialog();
      } });
    $('title-info').textContent = '';
    document.documentElement.classList.remove('booting');
  }
  // ----- beta feedback: like the Urbanism Tool Trophy Case suggestion box, it opens the player's Gmail or email app with the note filled in -----
  const FEEDBACK_TO = 'bW9jLmxpYW1nQHJla2NvbHBwYSs1NTVuZWxsYW1uYXly'; // the College Towns inbox, lightly encoded
  const decMail = x => { try { return atob(x).split('').reverse().join(''); } catch (e) { return ''; } };
  const APP_VERSION = 'beta 0.9';
  function feedbackDialog() {
    const st = game && game.state, P = st && st.player;
    const where = st && !ui.title ? `${st.year}, turn ${st.turn}, playing ${sysLabel(P)}` : 'title screen';
    const html = `<p>Higher Ed: Age of Conquest II is in <b>beta</b> and still in development. Bug reports, balance complaints, art notes and ideas all help. Nothing is sent until you press Send in your email.</p>
      <form id="fb-form" class="fb-form" autocomplete="on">
        <label>What kind of note?<select name="kind"><option>Bug</option><option>Idea</option><option>Balance (too easy / too hard)</option><option>Art or music</option><option>Wording or history</option><option>Other</option></select></label>
        <label>Your note<textarea name="note" rows="5" required placeholder="What happened, or what would make it better? For a bug, what were you doing just before?"></textarea></label>
        <div class="fb-row"><label>Name <span class="muted">(optional)</span><input name="who" type="text"></label><label>Email for a reply <span class="muted">(optional)</span><input name="email" type="email"></label></div>
        <input name="_gotcha" type="text" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px" aria-hidden="true">
        <p class="small muted">Sent along automatically: ${esc(APP_VERSION)} · ${esc(where)} · your browser.</p>
        <button class="btn" type="submit">Write the email</button>
      </form>
      <div id="fb-ok" class="ok" style="display:none"></div>`;
    showEvents([{ title: 'Send feedback (beta)', wide: true, sound: 'none', text: html, buttons: [{ label: 'Close' }], onOpen: el => {
      el.querySelector('#fb-form').addEventListener('submit', e => {
        e.preventDefault();
        const f = e.target, v = n => f.elements[n].value.trim(), msg = el.querySelector('#fb-ok');
        if (v('_gotcha') || !v('note')) return;
        const to = decMail(FEEDBACK_TO), subject = `Age of Conquest II feedback: ${v('kind')}`;
        const body = [`Kind: ${v('kind')}`, '', v('note'), '', `From: ${v('who') || '(anonymous)'}`, `Reply to: ${v('email') || '(not given)'}`, '', `Game: ${APP_VERSION} · ${where}`, `Browser: ${navigator.userAgent}`].join('\n');
        const gmail = 'https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(to) + '&su=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
        const mailto = 'mailto:' + encodeURIComponent(to) + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
        msg.innerHTML = `Almost done! Open your email, then press <b>Send</b>:<br><a class="btn" href="${gmail}" target="_blank" rel="noopener">Send with Gmail ↗</a> <a class="btn" href="${mailto}">Send with my email app</a>`;
        msg.style.display = 'block';
      });
    } }]);
  }
  function closeTitle() { if (ui.title) { ui.title.close(); ui.title = null; refreshStatus(); } }
  function hallDialog(back) { // back: return to the page that opened it (Commencement, a victory certificate)
    showEvents([{ title: 'Hall of Fame', wide: true, sound: 'none', text: hallHTML(), onOpen: el => paintHallSeals(el),
      buttons: [...(back ? [{ label: '‹ Back', act: back }] : []), { label: 'Close' }, { label: 'Reset…', act: () => dialog('Reset the Hall of Fame?', '<p>This erases every medal, seal and record saved in this browser.</p>', [{ label: 'Erase it', act: () => { try { localStorage.removeItem('aoc2-hall'); } catch (e) {} hallDialog(back); } }, { label: 'Keep it' }]) }] }]);
  }

  const myCampuses = () => game.state.campuses.filter(c => c.civ === game.state.player);
  const myUnits = () => game.state.units.filter(u => u.civ === game.state.player);

  // ----- status panel -----
  // ----- guided first turns: a small coach card that walks a new player through one full turn -----
  const TUT_STEPS = [
    { title: 'Welcome, President', text: st => `This is <b>${esc((myCampuses()[0] || {}).name || 'your campus')}</b>, the first campus of your ${esc(sysLabel(st.player))}. Each turn is two years. Grow enrollment, Funding and Prestige, and outlast your rivals until the game ends. This short guide walks you through one turn.`, manual: 'Show me' },
    { title: '1 · Pick research', text: () => 'Your Provost needs something to study. Advancements unlock new Capital Projects, personnel and Wonders.', done: st => !!st.civs[st.player].research, act: ['Choose research', () => actions.research()] },
    { title: '2 · Open your campus', text: () => 'Double-click your campus on the map (or press <b>C</b>) to open the campus screen. That\'s where you build and hire.', done: () => tutFlags.openedCampus, act: ['Open campus', () => openCampus(myCampuses()[0])] },
    { title: '3 · Build or hire', text: () => 'In the campus screen, click <b>Change capital project…</b> to choose what Funding builds, or <b>Hire personnel…</b> to hire a staffer from the endowment (they report next turn). Pick one, then close the campus (<b>Esc</b>).', done: st => tutFlags.picked || myCampuses().some(c => c.pendingHire), act: ['Open campus', () => openCampus(myCampuses()[0])] },
    { title: '4 · Move a staffer', text: () => 'Your personnel are the figures on the map. Click one (or press <b>N</b>), then click a nearby hex or use the arrow keys to move. Admissions Recruiters explore and poach students; a Founding Committee founds a new campus with <b>B</b>.', done: () => tutMoved(), act: ['Select a staffer', () => nextUnit()] },
    { title: '5 · End the turn', text: () => 'When you\'re done, press <b>Enter</b> or click <b>End turn</b> at the bottom right. Two years pass and your rivals move.', done: st => st.turn > tut.turn0 },
    { title: 'You\'ve got it', text: () => 'That\'s the whole loop: research, build and hire, move your personnel, end the turn. Your <b>Advisors</b> (keys <b>1–9</b>) each have a tip at the top, and Consultant Advice pops up when something needs you. Good luck!', manual: 'Finish' }
  ];
  let tut = null; const tutFlags = {};
  const tutFlag = k => { if (tut) { tutFlags[k] = true; tutTick(); } };
  const tutMoved = () => game.state.units.some(u => u.civ === game.state.player && tut.pos[u.id] && (tut.pos[u.id][0] !== u.hex[0] || tut.pos[u.id][1] !== u.hex[1]));
  function tutStart() {
    const st = game.state; Object.keys(tutFlags).forEach(k => delete tutFlags[k]);
    tut = { step: 0, turn0: st.turn, pos: Object.fromEntries(st.units.filter(u => u.civ === st.player).map(u => [u.id, [...u.hex]])) };
    tutTick();
  }
  function tutEnd(done = true) { tut = null; const c = $('coach'); if (c) c.hidden = true; if (done) { prefs.tutorialDone = true; savePrefs(); } }
  function tutTick() {
    const box = $('coach'); if (!tut || !box || !game) return;
    const st = game.state;
    while (tut.step < TUT_STEPS.length && TUT_STEPS[tut.step].done && TUT_STEPS[tut.step].done(st)) tut.step++;
    if (tut.step === 5 && st.turn === tut.turn0) tut.pos = tut.pos; // waiting on End turn
    const s = TUT_STEPS[Math.min(tut.step, TUT_STEPS.length - 1)];
    box.hidden = false;
    box.innerHTML = `<div class="coach-head"><span class="coach-step">${tut.step === 0 ? 'Guided first turn' : tut.step >= TUT_STEPS.length - 1 ? 'Done' : `Step ${tut.step} of ${TUT_STEPS.length - 2}`}</span><button class="coach-x" data-coach="skip" title="Skip the guide">Skip guide ✕</button></div>
      <h4>${s.title}</h4><p>${s.text(st)}</p>
      <div class="coach-btns">${s.act ? `<button class="btn small" data-coach="act">${s.act[0]}</button>` : ''}<button class="btn small" data-coach="next">${s.manual || 'Next ›'}</button></div>
      <div class="coach-dots">${TUT_STEPS.slice(1, -1).map((_, i) => `<i class="${i + 1 < tut.step ? 'done' : i + 1 === tut.step ? 'now' : ''}"></i>`).join('')}</div>`;
    box.querySelector('[data-coach="skip"]').onclick = () => tutEnd(true);
    const nx = box.querySelector('[data-coach="next"]'); if (nx) nx.onclick = () => { if (tut.step >= TUT_STEPS.length - 1) tutEnd(true); else { tut.step++; tutTick(); } };
    const ac = box.querySelector('[data-coach="act"]'); if (ac) ac.onclick = () => userAction(s.act[1]);
  }
  function refreshStatus() {
    setTimeout(tutTick, 0);
    const st = game.state, s = game.civSummary(st.player), home = myCampuses()[0];
    $('status-title').textContent = `${st.year} · Turn ${st.turn} · ${eraOf(st.year).name}`;
    $('title-info').textContent = ui.title ? '' : `${home ? home.name : ''} · ${CIVS[st.player].name}`; // nothing on the title screen: no game has been chosen yet
    $('st-students').textContent = s.enrollment.toLocaleString();
    $('st-grants').textContent = `${s.grants} / turn`;
    $('st-donations').title = s.endowment ? `Market this turn ${pct(s.endowment.market)}, your returns ${pct(s.endowment.rate)}, payout ${s.endowment.payoutPct}%${s.endowment.tax > 0 ? `, endowment tax ${(s.endowment.taxRate * 100).toFixed(1)}%` : ''}. Change the payout in Administration → Budget.` : '';
    $('st-donations').innerHTML = `${money(s.treasury)} <small style="color:${s.income >= 0 ? '#1d6b2a' : '#9b1c1c'}">${s.income >= 0 ? '+' : ''}${s.income.toFixed(2)}</small>`;
    $('st-prestige').innerHTML = `${s.prestige} <small style="color:${s.prestigeRate >= 0 ? '#1d6b2a' : '#9b1c1c'}">${s.prestigeRate >= 0 ? '+' : ''}${s.prestigeRate.toFixed(1)}</small>`;
    const civ = st.civs[st.player], t = civ.research === 'grants' ? game.grantInfo(st.player) : civ.research ? techById(civ.research) : null;
    $('st-research').innerHTML = t
      ? `<div class="bar-label"><span>Researching <b>${esc(t.name)}</b></span><span>${(n => n === 1 ? '1 turn' : n + ' turns')(Math.max(1, Math.ceil((t.cost - civ.rp) / Math.max(0.1, s.rp))))}</span></div><div class="bar"><i style="width:${Math.min(100, civ.rp / t.cost * 100)}%;background:#5b5fa8"></i></div>`
      : `<div class="bar-label"><span><b>No research chosen.</b></span><button class="btn tiny" data-act="research">Choose</button></div>`;
    $('st-research').querySelector('[data-act="research"]')?.addEventListener('click', e => { e.stopPropagation(); researchDialog(); });
    const g = GOVS[civ.gov];
    $('st-gov').innerHTML = `<span title="Difficulty level">${esc((LEVELS[st.level] || LEVELS.assistant).name)}</span><span>${civ.interim ? '<b class="warn">Interim President</b>' : esc(g.name)}</span>${st.year >= 1982 ? `<span class="debt" title="National student debt: ${Math.round(st.debt)} of 500. At 500 a Student Debt Crisis cuts tuition revenue for 4 turns. High tuition fills it faster.">Student debt <i class="debt-bar${st.debtCrisis ? ' crisis' : ''}"><i style="width:${Math.min(100, Math.round(st.debt / 5))}%"></i></i>${st.debtCrisis ? ` <b class="warn">CRISIS (${st.debtCrisis} turn${st.debtCrisis > 1 ? 's' : ''})</b>` : ''}</span>` : ''}`;
  }

  // ----- selection panel -----
  function renderSelection() {
    const box = $('sel-body'), title = $('sel-title');
    if (ui.active) {
      const u = ui.active, t = UNITS[u.type];
      title.textContent = t.name;
      const mv = u.moves / 3;
      const moves = Number.isInteger(mv) ? mv : mv.toFixed(1);
      const found = u.type === 'committee' ? game.canFound(u) : null;
      box.innerHTML = `
        <div class="unit-row"><canvas id="sel-sprite" width="32" height="32"></canvas><div>
          <div><b>Moves left:</b> ${moves} of ${t.moves} · <b>Recruitment Power</b> ${t.attack} · <b>Retention Power</b> ${t.defense}</div>
          <div class="muted">${u.task === 'landscape' ? `Landscaping (${u.taskLeft} turn${u.taskLeft === 1 ? '' : 's'} left)` : u.task === 'road' ? `Building a Feeder Road (${u.taskLeft} turns left)` : u.goal ? `<b>Go To:</b> about ${game.pathTurns(u, u.path || [])} turn(s) to go` : u.path ? 'Moving to a destination' : u.sentry ? 'Holding office hours' : esc(t.about)}</div>
        </div></div>
        <div class="orders">
          ${u.type === 'committee' ? `<button class="btn" data-ord="found" ${found.ok ? '' : `title="${esc(found.why)}"`}>Found campus <kbd>B</kbd></button>` : ''}
          ${u.type === 'groundskeepers' ? '<button class="btn" data-ord="landscape">Landscape <kbd>L</kbd></button>' : ''}
          ${u.type === 'recruiter' && game.adjacentRivals(u).length ? `<button class="btn" data-ord="poach">Poach students <kbd>P</kbd></button>` : ''}
          ${u.task ? '' : ui.gotoMode ? '<button class="btn on" data-ord="gotocancel">Cancel Go To <kbd>Esc</kbd></button>' : `<button class="btn" data-ord="goto">Go to <kbd>G</kbd></button>${u.goal ? '<button class="btn" data-ord="gotocancel">Stop Go To</button>' : ''}`}
          <button class="btn" data-ord="gotocampus">Go to campus… <kbd>H</kbd></button>
          <button class="btn" data-ord="skip">Skip <kbd>Space</kbd></button>
          <button class="btn" data-ord="sentry" title="Stay put on campus as a defender, skipped each turn until you activate it">Office hours <kbd>F</kbd></button>
          <button class="btn" data-ord="disband" title="This staffer leaves for good">Retire <kbd>Shift+D</kbd></button>
          <button class="btn" data-ord="next">Next staffer <kbd>N</kbd></button>
        </div>
        ${found && !found.ok ? `<div class="muted small">${esc(found.why)}</div>` : ''}
        ${u.type === 'recruiter' ? `<div class="muted small">${game.adjacentRivals(u).length ? `Next to ${esc(game.adjacentRivals(u)[0].name)}: poaching takes about ${game.poachAmount(u, game.adjacentRivals(u)[0])} of its students' growth.` : 'Move next to a rival campus to poach its students.'}</div>` : ''}
        ${(() => { const near = world.neighbors(...u.hex).filter(h => { const c = game.campusAt(...h); return (c && c.civ !== u.civ) || game.enemyUnitsAt(u.civ, ...h).length; }); if (!t.attack || !near.length) return ''; const h = near[0], c = game.campusAt(...h); return `<div class="small"><b>Attack:</b> move into ${c && c.civ !== u.civ ? esc(c.name) : 'the enemy unit'} · odds ${Math.round(game.attackOdds(u, h) * 100)}%${game.enemyUnitsAt(u.civ, ...h).some(d => d.shaken) ? ' · defenders Shaken' : ''}${c && c.civ !== u.civ && !game.enemyUnitsAt(u.civ, ...h).length ? ' · undefended: you take it over' : ''}</div>`; })()}
        ${['adjuncts', 'faculty'].includes(u.type) ? '<div class="muted small">Defenders holding Office Hours add to Campus Security. They matter most near a rival you\'re in Competition with.</div>' : ''}
        <div class="muted small ${ui.gotoMode ? '' : 'tip'}">${ui.gotoMode ? '<b>Go To:</b> click a destination anywhere on the map. The staffer walks there over the next turns.' : 'Click a hex or use the arrow keys to move. <b>G</b> sends a staffer far away over several turns. Shift + arrows scrolls the map.'}</div>`;
      const sc = $('sel-sprite').getContext('2d'); sc.imageSmoothingEnabled = false;
      sc.fillStyle = '#ece7d6'; sc.fillRect(0, 0, 32, 32); sc.drawImage(sprites.get(t.sprite, CIVS[u.civ].color), 0, 0, 32, 32);
      box.querySelectorAll('[data-ord]').forEach(b => b.addEventListener('click', () => order(b.dataset.ord)));
      return;
    }
    if (ui.campus) {
      const cp = ui.campus, y = game.campusYield(cp), need = growthNeed(cp.size);
      const mine = cp.civ === game.state.player;
      title.textContent = cp.name;
      if (!mine) {
        const drained = (cp.drained || {})[game.state.player] || 0, top = game.topDrainer(cp);
        box.innerHTML = `<div>${esc(CIVS[cp.civ].name)} · size ${cp.size} · ${game.campusType(cp)}</div>
          ${cp.distress ? `<div class="warn">Distressed (${cp.distress} turns left)</div>` : ''}
          <div class="small">Your recent poaching: <b>${drained}</b>${top && top !== game.state.player ? ` · ${esc(CIVS[top].name)} is draining it more` : ''}</div>
          <div class="small muted">Merger would cost about $${game.mergerCost(cp).toFixed(2)}M right now (cheaper in later eras). Drain it to size 1 with Admissions Recruiters to make it Distressed.</div>
          ${cp.distress && top === game.state.player ? '<div class="orders"><button class="btn" id="decide">Decide its fate</button></div>' : ''}`;
        $('decide')?.addEventListener('click', () => showEvents([distressEvent(cp)]));
        return;
      }
      const info = game.buildInfo(cp), left = Math.max(0, info.cost - cp.store);
      const turns = y.g > 0 ? Math.ceil(left / y.g) : '—';
      const surplus = y.s - cp.size * 2;
      box.innerHTML = `
        <div><b>${game.campusType(cp)}</b> · size ${cp.size} · ${(cp.size * 250).toLocaleString()} students</div>
        <div class="bar-label"><span>Growth</span><span>${surplus >= 0 ? '+' : ''}${surplus} / turn · ${Math.max(0, cp.growth)} of ${need}</span></div>
        <div class="bar"><i style="width:${Math.min(100, Math.max(0, cp.growth) / need * 100)}%;background:#4f8a3c"></i></div>
        <div class="yields"><span>Students <b>${y.s}</b></span><span>Funding <b>${y.g}</b></span><span>Philanthropy <b>${y.d}</b></span></div>
        ${info.kind === 'campaign' ? '<div class="small">Capital Campaign: Funding goes to the endowment.</div>' : `<div class="bar-label"><span>Building <b>${esc(info.name)}</b></span><span>${turns === 1 ? '1 turn' : turns + ' turns'}</span></div>
        <div class="bar"><i style="width:${Math.min(100, cp.store / info.cost * 100)}%;background:#14286e"></i></div>`}
        <div class="small muted">Campus Security ${game.campusSecurity(cp)} · ${cp.hired === game.state.turn ? 'hired someone this turn' : 'can hire one person this turn'}</div>
        <div class="orders"><button class="btn" id="open-cs">Open campus screen <kbd>Enter</kbd></button></div>
        <div class="muted small">Dotted hexes are its Recruitment Territory; bright ones are worked (Students·Funding·Philanthropy). Double-click a campus to open it.</div>`;
      $('open-cs').addEventListener('click', () => openCampus(cp));
      return;
    }
    title.textContent = 'Selection';
    box.innerHTML = '<div class="muted">Click one of your personnel or campuses.</div>';
  }

  // ----- tile inspector (hover) -----
  function describe(hex) {
    const box = $('tile-info');
    if (!hex) { box.hidden = true; return; }
    box.hidden = false;
    const [c, r] = hex, fog = game.state.fog;
    if (fog[r][c] === 0) { box.innerHTML = '<b>Uncharted Market</b><div class="muted">Never seen. Send an Admissions Recruiter.</div>'; return; }
    const d = world.devAt(c, r), p = world.phys(c, r);
    const info = d === 'W' ? TILE_INFO.water : TILE_INFO[d];
    const feature = d === 'W' ? (p === '~' ? 'Lake' : 'Ocean') : PHYS_NAMES[p];
    const y = game.tileYield(c, r), sp = game.specialAt(c, r);
    const cp = game.campusAt(c, r);
    { const hc = cp && fog[r][c] > 0 ? cp : null; if (hc !== ui.hoverCampus) { ui.hoverCampus = hc; R.draw(); } } // outline its Recruitment Territory while hovered
    const mine = cp && cp.civ === game.state.player ? (() => { const yy = game.campusYield(cp), econ = game.civEconomy(cp.civ), pc = econ.perCampus.find(p => p.cp === cp), net = yy.s - cp.size * 2 + (pc ? Math.round(pc.rev * econ.aidShare * 0.6) : 0) - game.summerMelt(cp), bi = game.buildInfo(cp), left = Math.max(0, (bi.cost || 0) - cp.store), turns = bi.cost ? Math.ceil(left / Math.max(1, yy.g)) : null, guards = game.unitsAt(c, r).filter(u => u.civ === cp.civ).length;
      return `<div class="small">${net >= 0 ? '+' : ''}${net} Students (after upkeep) · +${yy.g} Funding · +${yy.d} Philanthropy a turn<br>Building <b>${esc(bi.name)}</b>${turns != null ? ` (${turns} turn${turns === 1 ? '' : 's'})` : ''} · ${guards ? `${guards} defender${guards === 1 ? '' : 's'}` : '<b>no defenders</b>'}</div>`; })() : '';
    const roadTxt = (game.hasRoad(c, r) && !cp ? (game.interstateSet.has(c + ',' + r) && game.state.year >= 1956 ? ' · Interstate' : ' · Feeder Road') : '') + (game.isLandscaped(c, r) ? ' · Landscaped' : '');
    box.innerHTML = `
      ${cp ? `<b>${esc(cp.name)}</b>${game.longName(cp) ? ` <i>${esc(game.longName(cp))}</i>` : ''} <span class="muted">(${esc(CIVS[cp.civ].name)}, size ${cp.size})</span><br>${mine}${cp.civ !== game.state.player && fog[r][c] === 2 ? `<span class="small">${game.enemyUnitsAt(game.state.player, c, r).length ? `Defended by ${game.enemyUnitsAt(game.state.player, c, r).length} unit(s)` : '<b>Undefended</b>'}</span><br>` : ''}` : ''}
      ${(() => { const i = game.hutAt(c, r); if (i < 0) return ''; const h = game.state.huts[i]; return `<b>${esc(h[2] || 'Independent College')}</b> <span class="muted">(${h[2] ? 'Independent College, ' : ''}move a staffer here)</span>${h[3] ? `<div class="small muted">From ${esc(h[3])}</div>` : ''}<br>`; })()}
      <b>${info.name}</b>${feature && d !== 'W' ? ` · ${feature}` : ''}${roadTxt}
      <div class="yields"><span>Students <b>${y.s}</b></span><span>Funding <b>${y.g}</b></span><span>Philanthropy <b>${y.d}</b></span></div>
      ${sp ? `<div>${sp.t === 'G' ? 'Funding source' : 'Philanthropy'}: ${esc(sp.n)}</div>` : ''}
      <div class="muted small">${info.text}</div>`;
  }

  // ----- orders -----
  function order(kind) {
    const u = ui.active; if (!u) return;
    if (kind === 'found') {
      const res = game.found(u);
      if (!res.ok) { notice(res.why); return; }
      sfx('found');
      showEvents([{ sound: 'none', title: 'A new campus', text: `<p><b>${esc(res.campus.name)}</b> opens its doors (${game.campusType(res.campus)}).</p>` }]);
      ui.active = null; afterAction();
    } else if (kind === 'landscape' || kind === 'road') {
      if (u.type !== 'groundskeepers') { notice('Only Groundskeepers landscape.'); return; }
      const res = game.startLandscape(u); if (!res.ok) { notice(res.why); return; }
      setStatus(`Groundskeepers start landscaping (${u.taskLeft} turns). The tile will give +1 Students when a campus works it.`);
      ui.active = null; afterAction();
    } else if (kind === 'poach') {
      if (u.type !== 'recruiter') { notice('Only Admissions Recruiters poach students.'); return; }
      const t = game.adjacentRivals(u)[0];
      if (!t) { setStatus('Move next to a rival campus first.'); return; }
      const res = game.poach(u, t);
      if (!res.ok && res.needsWar) { askDeclare(res.needsWar, () => order('poach')); return; }
      if (!res.ok) { notice(res.why); return; }
      setStatus(`Your recruiters poach ${res.amt} students' worth of growth from ${t.name}${res.home ? `; ${res.home.name} gains ${Math.ceil(res.amt / 2)}` : ''}. Keep it up and it will become Distressed.`);
      ui.active = null;
      if (res.distressed) { delete t._new; showEvents([distressEvent(t)], () => afterAction()); return; }
      afterAction();
    } else if (kind === 'skip') { u.moves = 0; ui.active = null; afterAction(); }
    else if (kind === 'sentry') { u.sentry = true; ui.active = null; setStatus(`${UNITS[u.type].name} is holding office hours. Press A on its campus (or Activate in the campus screen) to wake it.`); afterAction(); }
    else if (kind === 'disband') {
      showEvents([{ title: 'Retire this staffer?', text: `<p>Retire your ${esc(UNITS[u.type].name)}? They leave for good: this can't be undone.</p>`, buttons: [{ label: 'Retire', act: () => { game.state.units = game.state.units.filter(x => x !== u); ui.active = null; setStatus(`${UNITS[u.type].name} retired.`); afterAction(); } }, { label: 'Keep' }] }]);
    }
    else if (kind === 'next') { u._skipOnce = true; nextUnit(u); }
    else if (kind === 'goto') { if (u.task) return; ui.gotoMode = true; ui.gotoPreview = null; canvas.classList.add('goto'); setStatus(`Go To: click where to send the ${UNITS[u.type].name}. Esc cancels; H picks one of your campuses.`); renderSelection(); R.draw(); }
    else if (kind === 'gotocancel') { if (ui.gotoMode) endGotoMode(); else { u.goal = null; u.path = null; setStatus('Go To cancelled.'); } renderSelection(); R.draw(); }
    else if (kind === 'gotocampus') {
      const list = myCampuses().sort((a, b) => world.distHex(a.hex, u.hex) - world.distHex(b.hex, u.hex));
      showEvents([{ title: 'Go to which campus?', text: `<div class="level-list">${list.map(c => { const tmp = { ...u }; const r = game.setGoto(tmp, c.hex); return `<button class="btn link-row" data-goto="${c.id}" ${r.ok || (c.hex[0] === u.hex[0] && c.hex[1] === u.hex[1]) ? '' : 'disabled'}><b>${esc(c.name)}</b>${game.longName(c) ? ` <span class="small muted">${esc(game.longName(c))}</span>` : ''} <span class="small muted">${c.hex[0] === u.hex[0] && c.hex[1] === u.hex[1] ? 'here now' : r.ok ? (r.turns === 1 ? 'this turn' : `${r.turns} turns`) : 'no route'}</span></button>`; }).join('')}</div>`,
        buttons: [{ label: 'Cancel' }],
        onOpen: el => el.querySelectorAll('[data-goto]').forEach(b => b.addEventListener('click', () => {
          const cp = game.state.campuses.find(c => c.id === +b.dataset.goto);
          ui.queue.shift(); layer.innerHTML = ''; popNext();
          if (cp) doGoto(cp.hex);
        })) }]);
    }
  }
  // small pixel-art icons inside dialogs: <canvas data-icon="sprite"> painted after the dialog opens
  const techArtHTML = (id, cls = 'tech-art') => `<canvas class="${cls}" data-tech-art="${id}" width="32" height="32"></canvas>`;
  // a Tech Institutes acronym's full name, in small grey type under it (MIT → Monongahela Institute of Technology)
  const longSub = cp => cp && game.longName(cp) ? `<span class="long-sub">${esc(game.longName(cp))}</span>` : '';
  const wonderArtHTML = id => `<canvas class="wonder-thumb" data-wonder-art="${id}"></canvas>`;
  const tileIconHTML = (color, sprite) => `<canvas class="tile-ico" data-tile-color="${color}" data-tile-sprite="${sprite || ''}" width="40" height="40"></canvas>`;
  const paintArt = el => { // every small picture inside a dialog: Advancements, Wonders, tiles, personnel
    el.querySelectorAll('canvas[data-tech-art]').forEach(c => drawTechArt(c, techById(c.dataset.techArt) || { id: c.dataset.techArt, year: game.state.year }));
    el.querySelectorAll('canvas[data-wonder-art]').forEach(c => drawWonderArt(c, c.dataset.wonderArt));
    el.querySelectorAll('canvas[data-bart]').forEach(c => drawBuildingArt(c, c.dataset.bart));
    el.querySelectorAll('canvas[data-tile-color]').forEach(c => {
      const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.beginPath();
      for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; g[i ? 'lineTo' : 'moveTo'](20 + 19 * Math.cos(a), 20 + 19 * Math.sin(a)); }
      g.closePath(); g.fillStyle = c.dataset.tileColor; g.fill(); g.strokeStyle = 'rgba(0,0,0,.4)'; g.stroke();
      if (c.dataset.tileSprite) try { const sp = sprites.get(c.dataset.tileSprite); g.drawImage(sp, 20 - sp.width, 20 - sp.height, sp.width * 2, sp.height * 2); } catch (e) { /* no sprite */ }
    });
    paintIcons(el);
  };
  const iconHTML = (sprite, color) => `<canvas class="dlg-ico" data-icon="${sprite}" data-color="${color || ''}" width="24" height="24"></canvas>`;
  const paintIcons = el => el.querySelectorAll('canvas[data-icon]').forEach(c => { const g = c.getContext('2d'); g.imageSmoothingEnabled = false; try { g.drawImage(sprites.get(c.dataset.icon, c.dataset.color || CIVS[game.state.player].color), 0, 0, 24, 24); } catch (e) {} });
  // ----- a line of advice at the top of each advisor's screen -----
  const safeTip = kind => { if (prefs.advice === false) return ''; try { return advisorTip(kind); } catch (e) { return ''; } };
  function advisorTip(kind) {
    const st = game.state, P = st.player, civ = st.civs[P], mine = myCampuses(), s = game.civSummary(P);
    const name = cp => `<b>${esc(cp.name)}</b>`;
    if (kind === 'research') {
      const avail = game.availableTechs(P); if (!avail.length) return 'Nothing new to study right now. Choose Grant Writing to turn research into grant money and Prestige until the next era opens new Advancements.';
      if (civ.budget.research === 0) return 'Your Research share is 0%, so only Funding and Libraries produce research. Even 10–20% in the budget speeds this up a lot.';
      const own = avail.find(t => t.civ === P); if (own) return `<b>${esc(own.name)}</b> is one only your system can learn. Exclusive Advancements are usually worth getting early.`;
      const unlock = avail.find(t => Object.values(BUILDINGS).some(b => b.tech === t.id) || Object.values(WONDERS).some(w => w.tech === t.id && !st.wonders[Object.keys(WONDERS).find(k => WONDERS[k] === w)]));
      const quick = [...avail].sort((a, b) => a.cost - b.cost)[0];
      return unlock ? `<b>${esc(unlock.name)}</b> unlocks something new to build. ${quick !== unlock ? `<b>${esc(quick.name)}</b> is the quickest.` : 'It is also the quickest.'}` : `<b>${esc(quick.name)}</b> is the quickest to finish.`;
    }
    if (kind === 'budget') {
      const b = civ.budget;
      if (civ.treasury < 0.5) return 'The endowment is nearly empty. Raise Tuition a little or lower the payout before you hire anyone.';
      const protest = mine.find(cp => game.moodOf(cp).protest); if (protest) return `Students are protesting at ${name(protest)}. More Financial Aid calms every campus at once.`;
      if (b.tuition >= 60) return 'Tuition this high fills the endowment, but it pushes the national debt meter up and can cost you Prestige in a Debt Crisis.';
      if (b.research < 10) return 'With almost no Research share, your faculty fall behind. 15–25% is a common balance.';
      return `Revenue looks steady (endowment ${'$' + civ.treasury.toFixed(1)}M). A 4–5% payout builds faster now; 3% lets the endowment grow for later.`;
    }
    if (kind === 'campuses') {
      const protest = mine.find(cp => game.moodOf(cp).protest); if (protest) return `${name(protest)} is in protest: no growth or building. Raise Financial Aid or build Student Services there.`;
      const bare = mine.find(cp => !game.unitsAt(...cp.hex).some(u => u.civ === P) && game.adjacentRivals && game.adjacentRivals(cp).length);
      if (bare) return `${name(bare)} has rivals nearby and no one on Office Hours. Hire an Adjunct or Retention Specialist there.`;
      const idle = mine.find(cp => game.buildInfo(cp).kind === 'campaign'); if (idle) return `${name(idle)} has nothing left to build, so its Funding goes to the endowment. That's fine, or hire personnel there.`;
      const small = [...mine].sort((a, b) => a.size - b.size)[0];
      return mine.length < 3 && st.year < 2000 ? 'More campuses mean more Students and Funding. Send a Founding Committee to found another a few hexes away.' : `${name(small)} is your smallest campus. Financial Aid and a Recruitment Office help it grow.`;
    }
    if (kind === 'diplomacy') {
      const foes = st.systems.filter(id => id !== P && game.relOf(id).met && game.relOf(id).status === 'competition');
      if (foes.length) { const strong = foes.sort((a, b) => game.strengthOf(b) - game.strengthOf(a))[0]; return `You're in Competition with ${foes.map(f => `<b>${esc(sysLabel(f))}</b>`).join(', ')}. A No-Poach Agreement with ${esc(sysLabel(strong))}, the strongest, would protect your campuses while you build.`; }
      const met = st.systems.filter(id => id !== P && game.relOf(id).met);
      if (!met.length) return 'You haven\'t met anyone yet. Send an Admissions Recruiter out to explore.';
      return 'No one is attacking you. Consortium Agreements lock that in; a small joint grant improves a rival\'s Peer Reputation of you before you ask for anything.';
    }
    if (kind === 'wonders') {
      const can = mine.length && Object.entries(WONDERS).find(([id, w]) => !st.wonders[id] && game.buildOptions(mine[0]).some(o => (o.id || o) === 'w:' + id));
      const own = Object.entries(WONDERS).find(([, w]) => w.civ === P);
      if (can) return `You can start <b>${esc(can[1].name)}</b> now. Build it at your biggest Funding campus so a rival doesn't finish first.`;
      if (own && !st.wonders[own[0]]) return `Your system's own Wonder is <b>${esc(own[1].name)}</b>. No rival can take it, so there's no rush, but its bonus starts when it's done.`;
      return 'Most Wonders need an Advancement first. Check the Provost\'s list for ones that unlock them.';
    }
    if (kind === 'rankings') {
      if (st.year < 1984) return 'No rankings yet. Prestige you earn now (Wonders, Great Books, a big library) counts when the first one appears in 1984.';
      return civ.rankPolicy === 'fudge' ? 'Fudging numbers raises your rank, but a scandal costs Prestige when it comes out.' : 'Prestige and selectivity drive your rank. Honest reporting never backfires.';
    }
    if (kind === 'report') {
      const r = game.fiscalReport(); const me = r.find(x => x.id === P); const top = r[0];
      return me && top && top.id !== P ? `<b>${esc(sysLabel(top.id))}</b> leads on score. Closing the gap is mostly campuses and students: found or take over another campus.` : 'You lead on score. Protect your campuses and keep the endowment growing.';
    }
    return '';
  }
  // ----- Civ-style news: a Wonder bulletin with a picture, and "what next?" when one of your projects finishes -----
  function wonderEvent(e) {
    const w = WONDERS[e.wonder], cp = game.state.campuses.find(c => c.id === e.campus), mine = e.civ === game.state.player;
    if (!w) return null;
    return { title: mine ? `Wonder of Higher Ed` : `Wonder of Higher Ed: ${w.name}`, wide: true, sound: mine ? 'fanfare' : 'fanfareSmall',
      text: `<div class="wonder-bulletin"><canvas class="wonder-art" data-wonder="${e.wonder}"></canvas>
        <h3>${esc(w.name)}</h3>
        <p>${mine ? `Your campus <b>${esc(cp ? cp.name : '')}</b> completes` : `<b>${esc(cp ? cp.name : 'A rival campus')}</b> (${esc(sysLabel(e.civ))}) completes`} <b>${esc(w.name)}</b>.</p>
        <p class="small">${esc(w.about)}</p></div>`,
      onOpen: el => { const c = el.querySelector('canvas[data-wonder]'); if (c) drawWonderArt(c, c.dataset.wonder); if (cp) { R.centerOn(...cp.hex); R.draw(); } },
      buttons: [{ label: mine ? 'Wondrous' : 'Good for them' }] };
  }
  function eraEvent(e) {
    return { ...e, wide: true, sound: 'era', text: `<div class="wonder-bulletin"><canvas class="wonder-art" data-era-art="${esc(e.era)}"></canvas><h3>${esc(e.era)}</h3></div>${e.text}`,
      onOpen: el => { const c = el.querySelector('canvas[data-era-art]'); if (c) drawEraArt(c, c.dataset.eraArt); } };
  }
  // Real-world dates for history bulletins (the game year shows when there isn't one exact date)
  const HIST_DATES = {
    sputnik: 'October 4, 1957 (Sputnik launches) · September 2, 1958 (National Defense Education Act)',
    civilrights: 'July 2, 1964', kentstate: 'May 4, 1970', titleix: 'June 23, 1972', bear7374: 'January 1973 – December 1974',
    prop13: 'June 6, 1978 (California Proposition 13)', tvrights: 'June 27, 1984', dotcom: 'March 2000 – October 2002',
    recession: 'December 2007 – June 2009', statecut2: '2008–2012', promise: '2014 (Tennessee Promise)', moocwave: '2012, "the year of the MOOC"',
    varsityblues: 'March 12, 2019', boom2021: 'July 2020 – June 2021', covid: 'March 2020', nil: 'July 1, 2021', sffa: 'June 29, 2023',
    encampments: 'April – May 2024', endowtax1: 'December 22, 2017 (Tax Cuts and Jobs Act)', endowtax2: 'July 4, 2025'
  };
  function histEvent(e) { // a history bulletin gets its own picture above the text
    const open = e.onOpen;
    const when = HIST_DATES[e.hist] || (e.histYear ? String(e.histYear) : '');
    return { ...e, text: `<canvas class="hist-art" data-hist-art="${esc(e.hist)}"></canvas>${when ? `<p class="hist-date">${esc(when)}</p>` : ''}${e.text}`,
      onOpen: el => { const c = el.querySelector('canvas[data-hist-art]'); if (c) drawHistArt(c, c.dataset.histArt); if (open) open(el); } };
  }
  function builtEvent(e) {
    const cp = game.state.campuses.find(c => c.id === e.campus);
    if (!cp || cp.civ !== game.state.player) return null;
    const done = e.kind === 'w' ? WONDERS[e.built] : BUILDINGS[e.built];
    const info = game.buildInfo(cp), y = game.campusYield(cp), turns = info.cost ? Math.max(1, Math.ceil((info.cost - cp.store) / Math.max(1, y.g))) : 0;
    return { title: `${cp.name}`, sound: 'chime',
      text: `<div class="breakthrough">${e.kind === 'w' ? `<canvas class="wonder-thumb" data-wonder-art="${e.built}"></canvas>` : `<canvas class="tech-art big" data-bart="${e.built}"></canvas>`}<div><p><b>${esc(cp.name)}</b> completes the <b>${esc(done ? done.name : 'project')}</b>.</p>
        <p>${info.kind === 'campaign' ? 'Nothing else is worth building here, so its Funding goes to the endowment (Capital Campaign).' : `Next it will build <b>${esc(info.name)}</b> (${turns} turn${turns === 1 ? '' : 's'}).`}</p></div></div>`,
      onOpen: el => { paintArt(el); R.centerOn(...cp.hex); ui.campus = cp; ui.active = null; renderSelection(); R.draw(); },
      buttons: [{ label: info.kind === 'campaign' ? 'OK' : `Build ${info.name}` }, { label: 'Choose another…', act: () => openCampus(cp, { pick: true }) }] };
  }
  // ----- diplomacy -----
  const DIPLO_SEAL = civ => `<canvas class="dip-seal" data-seal="${civ}" width="56" height="56"></canvas>`;
  const paintSeals = el => el.querySelectorAll('canvas[data-seal]').forEach(c => drawSeal(c, c.dataset.seal, { size: 56 }));
  function talkEvent(e) {
    const t = e.talk, base = { ...e, sound: t.kind === 'war' ? 'takeover' : 'event', text: `<div class="dip-talk">${DIPLO_SEAL(t.civ)}<div>${e.text}</div></div>`, onOpen: paintSeals };
    if (t.kind === 'meet' || t.kind === 'war') return { ...base, buttons: [{ label: 'OK' }, { label: 'Presidents\' Council…', act: () => setTimeout(() => userAction(() => diplomacyDialog(t.civ)), 0) }] };
    const labels = { ceasefire: ['Accept the No-Poach Agreement', 'Keep competing'], peace: ['Sign the Consortium Agreement', 'Not now'], tribute: [`Settle for $${(t.amount || 0).toFixed(2)}M`, 'See you in court'] }[t.kind];
    const reply = yes => { const msg = game.answer(t, yes); setStatus(msg); refreshStatus(); save(); };
    return { ...base, buttons: [{ label: labels[0], act: () => reply(true) }, { label: labels[1], act: () => reply(false) }] };
  }
  // Attacking or poaching a system you aren't competing with: declare first (Civ II's "Are you sure you want to declare war?").
  function askDeclare(civ, then) {
    const r = game.relOf(civ), name = sysLabel(civ);
    const treaty = r.status === 'peace' ? 'Consortium Agreement' : r.status === 'ceasefire' ? 'No-Poach Agreement' : null;
    showEvents([{ title: 'Declare Competition?', sound: 'chime', text: `<div class="dip-talk">${DIPLO_SEAL(civ)}<div>
      <p>You have ${treaty ? `a <b>${treaty}</b>` : 'no agreement'} with <b>${esc(name)}</b>. Attacking or poaching means declaring <b>Competition</b>: their recruiters and task forces can then come after you too.</p>
      ${treaty ? `<p class="warn">Breaking a ${treaty} costs reputation (${r.status === 'peace' ? 30 : 15} points), and every other president will trust you less.</p>` : ''}</div></div>`,
      onOpen: paintSeals,
      buttons: [{ label: 'Declare Competition', act: () => { const d = game.declare(civ); setStatus(`You are now in Competition with ${name}.${d.broke ? ' Your reputation suffers.' : ''}`); refreshStatus(); save(); setTimeout(then, 0); } }, { label: 'Cancel' }] }]);
  }
  function diplomacyDialog(only) { // only: one system's talks (when its president asks); none = every system (from the advisors)
    const st = game.state, P = st.player;
    const rows = st.systems.filter(id => id !== P && (!only || id === only)).map(id => ({ id, r: game.relOf(id), alive: st.campuses.some(c => c.civ === id) })).filter(x => x.alive);
    const met = rows.filter(x => x.r.met), unmet = rows.filter(x => !x.r.met);
    const LABEL = { ceasefire: 'Propose a No-Poach Agreement', peace: 'Propose a Consortium Agreement', gift: `Fund a joint grant ($${game.giftAmount().toFixed(2)}M)`, techswap: 'Faculty exchange', demand: 'Sue over a trademark', declare: 'Declare Competition' };
    const html = `<p class="small">Your reputation: <b>${game.repWord()}</b>${(st.reputation ?? 100) < 85 ? ' (breaking agreements hurts it; it recovers slowly)' : ''}. Rivals compete with each other no matter what you sign.</p>
      <div id="dip-msg" class="small"></div>
      ${met.length ? met.map(({ id, r }) => `<div class="dip-row">${DIPLO_SEAL(id)}<div class="dip-info"><b>${esc(sysLabel(id))}</b>
        <div class="small"><span class="dip-status ${r.status}">${game.STATUS[r.status]}</span>${r.status === 'ceasefire' ? ` (${r.ceaseLeft} turn${r.ceaseLeft === 1 ? '' : 's'} left)` : ''} · Peer Reputation: <b>${game.attitudeWord(r.attitude)}</b> · Strength ${Math.round(game.strengthOf(id))} vs your ${Math.round(game.strengthOf(P))}</div>
        <div class="dip-btns">${game.proposals(id).map(k => `<button class="btn small${k === 'declare' ? ' warnbtn' : ''}" data-dip="${id}:${k}">${LABEL[k]}</button>`).join('')}</div></div></div>`).join('')
        : '<p class="muted">You haven\'t met any rival systems yet. Explore with an Admissions Recruiter.</p>'}
      ${unmet.length ? `<p class="small muted">Not met yet: ${unmet.map(x => esc(sysLabel(x.id))).join(', ')}.</p>` : ''}
`;
    showEvents([{ title: only ? `Talks with ${sysLabel(only)}` : 'Presidents\' Council', tip: only ? '' : safeTip('diplomacy'), wide: true, text: html, buttons: only ? [{ label: 'Done' }, { label: 'All systems…', act: () => setTimeout(() => userAction(() => diplomacyDialog()), 0) }] : [{ label: 'Done' }], onOpen: el => {
      paintSeals(el);
      el.querySelectorAll('[data-dip]').forEach(b => b.addEventListener('click', () => {
        const [civ, kind] = b.dataset.dip.split(':');
        if (kind === 'declare') { ui.queue.shift(); layer.innerHTML = ''; userAction(() => askDeclare(civ, () => {})); return; }
        const res = game.propose(civ, kind);
        refreshStatus(); save();
        ui.queue.shift(); layer.innerHTML = ''; userAction(() => diplomacyDialog(only));
        const m = layer.querySelector('#dip-msg'); if (m) m.innerHTML = `<div class="${res.ok ? 'ok' : 'warn'}">${res.text}</div>`;
      }));
    } }]);
  }
  function endGotoMode() { ui.gotoMode = false; ui.gotoPreview = null; canvas.classList.remove('goto'); }
  function doGoto(hex) {
    const u = ui.active; endGotoMode(); if (!u || !hex) return;
    if (u.hex[0] === hex[0] && u.hex[1] === hex[1]) { setStatus('Already there.'); renderSelection(); R.draw(); return; }
    const res = game.setGoto(u, hex);
    if (!res.ok) { notice(res.why); renderSelection(); R.draw(); return; }
    const name = UNITS[u.type].name;
    const evs = game.advance(u);
    refreshStatus(); save();
    if (u.path) { const msg = `${name} is on its way: about ${res.turns} turn${res.turns > 1 ? 's' : ''}. It keeps going each turn (marked G on the map).`; ui.statusHold = { text: msg, until: Date.now() + 4000 }; setStatus(msg); if (u.moves <= 0) ui.active = null; }
    else setStatus(`${name} arrives.`);
    if (evs.length) showEvents(evs, () => afterAction()); else afterAction();
  }

  function moveActive(target) {
    target = [...target];
    const u = ui.active; if (!u) return;
    if (u.task) { notice(u.task === 'landscape' ? 'These Groundskeepers are busy landscaping.' : 'These Groundskeepers are busy building a road.'); return; }
    u.goal = null;
    const rival = game.campusAt(...target), foes = game.enemyUnitsAt(u.civ, ...target);
    if ((rival && rival.civ !== u.civ) || foes.length) {
      if (world.distHex(u.hex, target) <= 1.05) {
        const chk = game.canAttack(u, target);
        if (!chk.ok && chk.needsWar) { askDeclare(chk.needsWar, () => moveActive(target)); return; }
        if (!chk.ok) { notice(chk.why); return; }
        if (ui.busy) return;
        const pre = battleInfo(u, target);
        if (pre.odds < 0.35) advise('long-odds', `Those are long odds: <b>${Math.round(pre.odds * 100)}%</b>. Attack with several personnel in a row; every fight leaves the defenders Shaken, so later attackers do better.`);
        animateAttack(u, target, () => game.attack(u, target), res => attackDone(u, target, res, pre));
        return;
      }
      // not adjacent yet: walk to the nearest open hex beside the target
      const spot = world.neighbors(...target).filter(h => game.passable(u, ...h)).sort((a, b) => world.distHex(a, u.hex) - world.distHex(b, u.hex))[0];
      if (!spot) { setStatus('No open hex next to that target.'); return; }
      target = spot;
    }
    const here = game.campusAt(...u.hex);
    if (here && here.civ === u.civ && DEFENDER_TYPES.includes(u.type) && game.unitsAt(...u.hex).filter(x => x.civ === u.civ && DEFENDER_TYPES.includes(x.type)).length === 1)
      advise('left-undefended', `That was the last defender at ${esc(here.name)}. Only Campus Security (Retention Power ${game.campusSecurity(here)}) is left to hold it if a rival in Competition attacks.`, { label: `Open ${here.name}`, run: () => openCampus(here) });
    walkTo(u, target);
  }

  // Civ II-style attack: lunge toward the target, resolve the fight on impact, the loser blinks out, the winner bounces back.
  function animateAttack(u, target, resolve, done) {
    ui.busy = true;
    const foes = game.enemyUnitsAt(u.civ, ...target);
    const def = foes.slice().sort((a, b) => game.defenseOf(b) - game.defenseOf(a))[0];
    const defInfo = def && { id: def.id, type: def.type, civ: def.civ };
    const OUT = 450, BACK = 400, HOLD = 520;
    ui.anim = { id: u.id, type: u.type, civ: u.civ, from: [...u.hex], to: [...target], k: 0, shake: false };
    sfx('whoosh');
    const t0 = performance.now();
    let res = null, tHit = 0;
    const step = now => {
      if (!ui.anim) ui.anim = { id: u.id, type: u.type, civ: u.civ, from: [...u.hex], to: [...target], k: 0, shake: false }; // something cleared it: keep going
      const t = now - t0;
      if (!res) {
        ui.anim.k = Math.min(1, t / OUT) * 0.62;
        if (t >= OUT) {
          res = resolve(); tHit = now; ui.anim.shake = true;
          sfx('clash'); setTimeout(() => sfx(res.title === 'Hostile takeover' ? 'takeover' : res.won ? 'victory' : 'defeat'), 380);
          // the result label appears on impact
          combatFx(target, res.title === 'Hostile takeover' ? 'Taken over!' : res.title === 'Vetoed' ? 'Vetoed' : res.won ? 'Victory!' : 'Defeat', res.won ? '#7CFC8A' : '#ff6b5b');
          const alive = id => game.state.units.some(x => x.id === id);
          const ms = 900, until = performance.now() + ms;
          ui.ghosts = (ui.ghosts || []).filter(g => g.until > performance.now());
          if (defInfo && !alive(defInfo.id)) ui.ghosts.push({ type: defInfo.type, civ: defInfo.civ, hex: [...target], ms, until });
          if (!alive(u.id)) { // the attacker fell: it fades where it struck
            const [x0, y0] = R.toScreenHex(ui.anim.from), [x1, y1] = R.toScreenHex(target);
            ui.ghosts.push({ type: u.type, civ: u.civ, at: [x0 + (x1 - x0) * 0.62, y0 + (y1 - y0) * 0.62], ms, until });
            ui.anim = null;
          } else if (u.hex[0] === target[0] && u.hex[1] === target[1]) ui.anim = null; // it marched in and took the campus
        }
      } else if (ui.anim) {
        const tb = now - tHit;
        if (tb > HOLD) ui.anim.shake = false;
        ui.anim.flash = tb < HOLD ? Math.floor(tb / 90) % 2 : 0;
        ui.anim.k = 0.62 * Math.max(0, 1 - Math.max(0, tb - HOLD) / BACK);
        if (tb >= HOLD + BACK) ui.anim = null;
      }
      R.draw();
      // keep playing until the lunge, the bounce, the fade-outs and the result label have all finished; only then report
      const pt = performance.now();
      const busy = !res || ui.anim || (ui.ghosts || []).some(g => g.until > pt) || (ui.fx || []).some(f => f.until > Date.now() + 250);
      if (busy) requestAnimationFrame(step);
      else { ui.busy = false; done(res); }
    };
    requestAnimationFrame(step);
  }

  // what the player needs to read about a fight, captured before it happens
  function battleInfo(u, target) {
    const foes = game.enemyUnitsAt(u.civ, ...target), cp = game.campusAt(...target);
    const def = foes.slice().sort((a, b) => game.defenseOf(b) - game.defenseOf(a))[0];
    if (!def && cp) { const sec = game.campusSecurity(cp); return { att: UNITS[u.type].name, attack: unitDef(u.type).attack, def: 'Campus Security', defCiv: sysLabel(cp.civ), base: sec, defense: sec, mods: cp._secHits ? [`worn down ×${cp._secHits}`] : [], odds: game.attackOdds(u, target), campus: cp.name, security: true }; }
    if (!def) return { att: UNITS[u.type].name, attack: unitDef(u.type).attack, campus: cp && cp.name, undefended: true };
    const dd = unitDef(def.type), mods = [];
    if (cp && cp.civ === def.civ) mods.push('+50% on its campus');
    if (def.sentry) mods.push('+25% on guard');
    if (['h', 'm'].includes(world.phys(...def.hex))) mods.push('+25% hills');
    if (def.shaken) mods.push(`−${def.shaken} Shaken`);
    return { att: UNITS[u.type].name, attack: unitDef(u.type).attack, def: dd.name, defCiv: CIVS[def.civ] ? CIVS[def.civ].name : 'Raiders', base: dd.defense, defense: game.defenseOf(def), mods, odds: game.attackOdds(u, target), campus: cp && cp.civ !== u.civ ? cp.name : null, left: foes.length };
  }
  function battleReport(res, pre, after) {
    const won = res.won, left = after.left;
    const head = pre.undefended ? '' : `<table class="battle"><tr><th>Attacker</th><td><b>${esc(pre.att)}</b></td><td>Recruitment Power <b>${pre.attack}</b></td></tr>
      <tr><th>Defender</th><td><b>${esc(pre.def)}</b> <span class="small muted">(${esc(pre.defCiv)})</span></td><td>Retention Power <b>${pre.defense.toFixed(1)}</b> <span class="small muted">(base ${pre.base}${pre.mods.length ? ', ' + esc(pre.mods.join(', ')) : ''})</span></td></tr>
      <tr><th>Odds</th><td colspan="2"><b>${Math.round(pre.odds * 100)}%</b> to win</td></tr></table>`;
    const next = pre.undefended ? '' : pre.security ? (won ? '' : '<p>Campus Security is worn down for the rest of the turn: the next attacker gets better odds.</p>') : won
      ? (left > 0 ? `<p>${left} defender${left > 1 ? 's' : ''} still hold${left > 1 ? '' : 's'} ${pre.campus ? esc(pre.campus) : 'the hex'}, now <b>Shaken</b>. Attack again this turn while they're weakened.</p>` : pre.campus ? `<p><b>${esc(pre.campus)} is undefended.</b> Move any staffer in to take it over.</p>` : '')
      : `<p>The defenders are <b>Shaken</b> for the rest of the turn: the next attacker gets better odds.</p>`;
    return { sound: 'none', title: won ? '⚔ Victory!' : '✖ Defeat', text: `${head}<p>${esc(res.text)}</p>${next}<label class="radio small"><input type="checkbox" id="br-off"> Don't show battle reports (results still appear in the status bar)</label>`,
      onOpen: el => el.querySelector('#br-off')?.addEventListener('change', e => { prefs.battleReports = !e.target.checked; savePrefs(); }) };
  }

  function attackDone(u, target, res, pre) {
    {
      {
        refreshStatus(); save();
        // Only a change of hands (or a Senate veto) gets a popup; ordinary fights report in the status bar.
        const big = res.title === 'Hostile takeover' || res.title === 'Vetoed';
        ui.active = null;
        if (big) { R.draw(); showEvents([{ title: res.title, text: `<p>${esc(res.text)}</p>` }], () => afterAction()); return; }
        flashStatus(`${res.won ? '⚔ Victory' : '✖ Defeat'}: ${res.text}`, res.won);
        // hand control to the next attacker already beside the same target, so a wave is one key per fight
        const next = game.state.units.find(x => x.civ === u.civ && x !== u && x.moves > 0 && !x.task && unitDef(x.type).attack >= 1 && world.distHex(x.hex, target) <= 1.05);
        const goOn = () => {
          if (next && ((game.campusAt(...target)?.civ ?? u.civ) !== u.civ || game.enemyUnitsAt(u.civ, ...target).length)) { ui.active = next; next.sentry = false; save(); renderSelection(); R.draw(); return; }
          R.draw(); afterAction();
        };
        R.draw();
        if (prefs.battleReports && pre) showEvents([battleReport(res, pre, { left: game.enemyUnitsAt(u.civ, ...target).length })], goOn); else goOn();
      }
    }
  }

  function walkTo(u, target) {
    const path = game.findPath(u, target);
    if (!path) { setStatus("Can't get there. Personnel can't cross water, and rival campuses block the way."); return; }
    u.path = path; u.sentry = false;
    const evs = game.advance(u);
    refreshStatus(); R.draw();
    if (evs.length) showEvents(evs);
    if (u.moves <= 0 || !u.path) { if (u.moves <= 0) ui.active = null; }
    afterAction();
  }
  function moveDir(dir) {
    const u = ui.active; if (!u) return;
    const ns = world.neighbors(...u.hex);
    const [c, r] = u.hex, odd = r % 2;
    const target = { d: [c + 1, r], e: odd ? [c + 1, r - 1] : [c, r - 1], w: odd ? [c, r - 1] : [c - 1, r - 1], a: [c - 1, r], z: odd ? [c, r + 1] : [c - 1, r + 1], x: odd ? [c + 1, r + 1] : [c, r + 1], up: [c, r - 1], down: [c, r + 1] }[dir];
    if (target && ns.some(n => n[0] === target[0] && n[1] === target[1])) moveActive(target);
  }

  function afterAction() {
    save(); refreshStatus();
    if (!ui.active || ui.active.moves <= 0 || ui.active.task) nextUnit();
    else { renderSelection(); R.draw(); }
  }

  function nextUnit(skip) {
    const list = game.startTurnUnits().filter(u => u !== skip && !u._skipOnce);
    if (!list.length) game.state.units.forEach(u => { u._skipOnce = false; });
    ui.active = list[0] || null;
    if (ui.active) { ui.campus = null; focusOn(ui.active.hex); setStatus(`${UNITS[ui.active.type].name} awaiting orders.`); }
    else setStatus('All personnel have orders. Press Enter or End turn.');
    renderSelection(); R.draw();
  }

  // ----- end turn -----
  function endTurn() {
    if (ui.queue.length || ui.busy) return; // not while popups are up or the rivals' attacks are replaying
    { const c = game.state.civs[game.state.player];
      const P = game.state.player, idleGk = myUnits().find(u => u.type === 'groundskeepers' && !u.task && !u.path && !u.goal);
      const rivals = game.state.systems.filter(x => x !== P && game.relOf(x).status === 'competition');
      if (!c.research) advise('no-research', 'Your Provost has nothing to research, so research points are going to waste. If no Advancement appeals, choose <b>Grant Writing</b>: each round brings in grant money and Prestige.', { label: 'Choose research', run: () => actions.research() });
      else if (idleGk) advise('landscape-idle', 'Your Groundskeepers are standing around. Move them to a tile in your Recruitment Territory and press <kbd>L</kbd> to landscape it: +1 Students when a campus works it (2 tiles per campus count).', { label: 'Select them', run: () => { ui.active = idleGk; R.centerOn(...idleGk.hex); renderSelection(); R.draw(); } });
      else if (rivals.length) advise('council', `You're in Competition with <b>${esc(sysLabel(rivals[0]))}</b>. The <b>Presidents' Council</b> (<kbd>3</kbd>) can propose a No-Poach Agreement, fund a joint grant to raise their Peer Reputation of you, or arrange a faculty exchange.`, { label: 'Open the Presidents\' Council', run: () => diplomacyDialog() });
      else if (c.treasury < 0.3) advise('low-endowment', 'Your endowment is nearly gone. Lower the payout or Research share in the budget, or sell an capital project you don\'t need.', { label: 'Open the budget', run: () => actions.budget() }); }
    if (game.state.over) { endScreen(); return; }
    sfx('turn');
    const { notes, events } = game.endTurn();
    audio.setEra(game.state.year);
    // Ode to Joy only for a victory (Wonders get a fanfare in their bulletin instead)
    if (events.some(e => e.victory)) { ui.lastOde = game.state.year; audio.celebrate(); }
    ui.campus = null;
    refreshStatus(); save();
    const text = notes.filter(n => typeof n === 'string');
    { // a history event on the same turn as a new era goes inside the era bulletin (one picture, one popup)
      const eraEv = events.find(e => e.era);
      if (eraEv) for (let i = events.length - 1; i >= 0; i--) { const e = events[i]; if (e.history && e.text && e !== eraEv) { eraEv.text += `<h4 class="era-sub">${esc(e.title)}</h4>${e.hist && (HIST_DATES[e.hist] || e.histYear) ? `<p class="hist-date" style="text-align:left">${esc(HIST_DATES[e.hist] || String(e.histYear))}</p>` : ''}${e.text}`; events.splice(i, 1); } }
    }
    { // history bulletins: full popups only for events that touch your system (View menu: all / mine / off); the rest are one line
      const mode = prefs.bulletins || 'mine', P = game.state.player;
      for (let i = events.length - 1; i >= 0; i--) {
        const e = events[i]; if (!e.history) continue;
        const show = mode === 'all' || (mode === 'mine' && (!e.who || e.who.includes(P)));
        if (!show) { text.unshift(e.brief || e.title); events.splice(i, 1); }
      }
    }
    const techs = notes.filter(n => n.tech).map(n => techById(n.tech));
    if (text.length) setStatus(text.join(' '));
    const PC = CIVS[game.state.player].color;
    const NOTE_ICONS = [ // first match wins: [pattern, sprite, tinted with your color?]
      [/Wonder/, 'ivyplus'], [/protest/i, 'committee'], [/HR paperwork|trains|hires/, 'recruiter', 1], [/poached|Canadian|MOOC|Threat|barbarian/i, 'canadian'],
      [/grows to size|Master Plan opens|new campus/, 'city'], [/Enrollment falls|Distressed|closes/i, 'ruins'], [/completes|finished|switches to/, 'campus', 1],
      [/Homecoming/, 'donations'], [/Go To|route/, 'recruiter', 1], [/research|discover/i, 'faculty', 1], [/Funding|\$/, 'grants']];
    const noteIcon = n => { const m = NOTE_ICONS.find(([re]) => re.test(n)) || [0, 'campus', 1]; return iconHTML(m[1], m[2] ? PC : ''); };
    const report = text.length ? [{ title: `${game.state.year}: campus report`, onOpen: paintIcons,
      text: '<ul class="note-list">' + text.map(n => `<li>${noteIcon(n)}<span>${esc(n)}</span></li>`).join('') + '</ul>' }] : [];
    const found = techs.map(t => ({ title: 'Your Provost reports a breakthrough', onOpen: paintArt, text: `<div class="breakthrough">${techArtHTML(t.id, 'tech-art big')}<div><p>Your faculty have mastered <b>${esc(t.name)}</b>.</p><p>${esc(t.text)}</p></div></div>` }));
    const after = () => { if (!game.state.civs[game.state.player].research && game.availableTechs(game.state.player).length) researchDialog(() => nextUnit()); else nextUnit(); };
    const evs = events.map(e => e.distress ? distressEvent(game.state.campuses.find(c => c.id === e.distress)) : e.ranking ? rankingEvent(e) : e.victory ? victoryEvent(e) : e.talk ? talkEvent(e) : e.era ? eraEvent(e) : e.wonder ? wonderEvent(e) : e.built ? builtEvent(e) : e.hist && hasHistArt(e.hist) ? histEvent(e) : e.openCampus ? { ...e, buttons: [{ label: 'Open campus', act: () => { const c = game.state.campuses.find(x => x.id === e.openCampus); if (c && c.civ === game.state.player) openCampus(c); } }, { label: 'OK' }] } : e).filter(Boolean);
    const all = [...found, ...evs, ...report].map(e => ({ ...e, news: true })); // turn news: never jumps ahead, and waits while a campus is open
    const show = () => {
      if (game.state.over) { showEvents(all, () => endScreen()); if (!all.length) endScreen(); return; }
      if (all.length) showEvents(all, after); else after();
    };
    // replay the rivals' attacks on you first (up to four), then the reports
    const log = (game.state.battleLog || []).filter(f => game.state.fog[f.to[1]][f.to[0]] > 0);
    const fights = [...log.filter(f => !f.poached).slice(-4), ...log.filter(f => f.poached).slice(-3)]; // attacks on you, then rival recruiters poaching your students
    if (fights.length) playFights(fights, show); else show();
  }

  // Replay a rival's attack: lunge, clash, the loser blinks out, the winner pulls back. Labels are from your side.
  function playFights(list, done) {
    ui.busy = true;
    const next = i => {
      if (i >= list.length) { ui.busy = false; ui.anim = null; R.draw(); done(); return; }
      const f = list[i];
      if (!R.isOnScreen(...f.to)) R.centerOn(...f.to);
      const OUT = 360, HOLD = 420, BACK = 320, t0 = performance.now();
      const lost = f.attackerWon;
      ui.anim = { id: f.uid, type: f.type, civ: f.civ, from: f.from, to: f.to, k: 0, shake: false };
      sfx('whoosh');
      let hit = false;
      const step = now => {
        if (!ui.anim) { setTimeout(() => next(i + 1), 0); return; } // the replay was interrupted
        const t = now - t0;
        if (t < OUT) ui.anim.k = (t / OUT) * 0.62;
        else {
          if (!hit) {
            hit = true; ui.anim.shake = true; sfx('clash');
            setTimeout(() => sfx(lost ? 'defeat' : 'victory'), 300);
            combatFx(f.to, f.takeover ? 'Campus lost!' : f.poached ? `−${f.poached} students poached!` : f.raided ? 'Raided!' : lost ? 'Lost!' : 'Held!', lost ? '#ff6b5b' : '#7CFC8A');
            const ms = 800, until = performance.now() + ms;
            ui.ghosts = (ui.ghosts || []).filter(g => g.until > performance.now());
            if (lost && f.defType && !f.takeover) ui.ghosts.push({ type: f.defType, civ: f.defCiv, hex: f.to, ms, until });
            if (!lost) { const [x0, y0] = R.toScreenHex(f.from), [x1, y1] = R.toScreenHex(f.to); ui.ghosts.push({ type: f.type, civ: f.civ, at: [x0 + (x1 - x0) * 0.62, y0 + (y1 - y0) * 0.62], ms, until }); }
          }
          const tb = t - OUT;
          ui.anim.flash = tb < HOLD ? Math.floor(tb / 90) % 2 : 0;
          if (tb > HOLD) ui.anim.shake = false;
          ui.anim.k = !lost ? 0 : 0.62 * Math.max(0, 1 - Math.max(0, tb - HOLD) / BACK);
          if (!lost && tb > 0) ui.anim.type = null; // the attacker fell: only its ghost remains
        }
        R.draw();
        if (t < OUT + HOLD + BACK + 500) requestAnimationFrame(step); else { ui.anim = null; R.draw(); setTimeout(() => next(i + 1), 150); }
      };
      requestAnimationFrame(step);
    };
    next(0);
  }

  // ----- conquest choices -----
  function distressEvent(cp) {
    const civ = game.state.civs[game.state.player], m = game.mergerCost(cp), t = game.teachOutCost(cp);
    const act = choice => () => {
      const res = game.resolveDistress(cp, game.state.player, choice);
      if (!res.ok) { setStatus(res.why); showEvents([distressEvent(cp)]); return; }
      showEvents([{ title: choice === 'merge' ? 'Merger complete' : choice === 'teachout' ? 'Teach-Out complete' : 'A campus closes', text: `<p>${res.text}</p>` }]);
      game.updateFog(); refreshStatus(); save(); ui.campus = null; renderSelection(); R.draw();
    };
    return { title: `${cp.name} is Distressed`, wide: true, text: `
      <p>Your recruiters have drained <b>${esc(cp.name)}</b> (${esc(CIVS[cp.civ].name)}) down to almost nothing. You drained it most, so you decide what happens. You have <b>$${civ.treasury.toFixed(2)}M</b>.</p>
      <table>
        <tr><th>Merger</th><td>$${m.toFixed(2)}M</td><td>Take it over: its buildings, land and faculty. A few turns of integration at half Funding.</td></tr>
        <tr><th>Teach-Out</th><td>$${t.toFixed(2)}M</td><td>Its students transfer to your nearest campus; the buildings and debt are left behind.</td></tr>
        <tr><th>Let it die</th><td>Free</td><td>It closes. Students scatter to nearby campuses, yours most. −1 Prestige for the headlines.</td></tr>
        <tr><th>Wait</th><td>—</td><td>Decide later from its panel. If it stays Distressed for ${cp.distress} more turns, it closes anyway.</td></tr>
      </table>`,
      buttons: [{ label: `Merge ($${m.toFixed(2)}M)`, act: act('merge') }, { label: `Teach-Out ($${t.toFixed(2)}M)`, act: act('teachout') }, { label: 'Let it die', act: act('die') }, { label: 'Wait' }] };
  }
  function reportTable() {
    const rows = game.fiscalReport();
    return `<table><tr><th>System</th><th>Campuses</th><th>Students</th><th>Prestige</th><th>Endowment</th><th>Score</th></tr>${rows.map(r => `<tr${r.id === game.state.player ? ' class="me"' : ''}><td>${esc(r.name)}</td><td>${r.campuses}</td><td>${r.enrollment.toLocaleString()}</td><td>${r.prestige}</td><td>$${r.treasury.toFixed(1)}M</td><td><b>${r.score}</b></td></tr>`).join('')}</table>`;
  }
  function victoryEvent(e) {
    recordVictory(game.state, e.victory);
    const ev = { title: e.title, wide: true, sound: 'takeover', text: diplomaHTML({ state: game.state, report: game.fiscalReport(), kind: 'victory', victory: e.victory }) + `<div class="dip-note">${e.text}</div><p class="small muted">Play continues to ${END_YEAR}. Screenshot this certificate to share it.</p>`,
      onOpen: el => paintDiplomaSeals(el), buttons: [{ label: 'Keep playing' }, { label: 'Hall of Fame', act: () => hallDialog(() => showEvents([{ ...ev, asked: true }])) }] };
    return ev;
  }
  function endScreen() {
    audio.playMusic('end');
    const o = game.state.over; if (!o) return;
    const st = game.state, report = game.fiscalReport(), alive = st.campuses.some(c => c.civ === st.player), quit = !!o.resigned;
    if (!o.recorded) { recordGameEnd(st, report); o.recorded = true; } save(); // the Hall of Fame counts each game once
    ui.queue.length = 0; // the game is over: drop any popups still waiting (a finished building, turn news)
    showEvents([{ title: quit ? 'Resignation accepted' : alive ? (st.won.length ? 'Commencement' : 'Accredited through ' + st.year) : 'Your system has closed', wide: true, sound: quit ? 'event' : alive ? 'takeover' : 'bad',
      text: diplomaHTML({ state: st, report, kind: quit ? 'resigned' : alive ? 'end' : 'closed' }) + `<details class="dip-details"><summary>Final standings</summary>${reportTable()}</details><details class="dip-details"><summary>Read the articles behind the game</summary><div class="reading-list">${readingLinks()}</div></details><p class="small muted">Screenshot this to share it. Your result is saved in the Hall of Fame.</p>`,
      onOpen: el => paintDiplomaSeals(el),
      buttons: quit ? [{ label: 'Share card', act: () => shareCardDialog() }, { label: 'Back to the title screen', act: () => openTitle() }]
        : [{ label: 'Share card', act: () => shareCardDialog() }, { label: 'Hall of Fame', act: () => hallDialog(() => endScreen()) }, { label: 'New game', act: () => newGameDialog(true) }, { label: 'Title screen', act: () => openTitle() }, { label: 'Keep looking at the map' }] }]);

  }

  // ----- resign as president: end the game now and see where things stand -----
  function resignDialog() {
    const st = game.state; if (ui.title) return;
    if (st.over) { endScreen(); return; } // already over: show the final report again (it has the way back to the title screen)
    showEvents([{ title: 'Resign as president?', sound: 'none',
      text: `<p>The game ends now, in <b>${st.year}</b>, and you'll see where your <b>${esc(sysLabel(st.player))}</b> stands: rank, students, campuses, endowment and score. It counts in your Hall of Fame history.</p><p class="small muted">This can't be undone. To stop for now and come back later, just close the page: the game saves itself.</p>`,
      buttons: [{ label: 'Resign', act: () => { if (cs) closeCampus(); st.over = { title: 'Resignation accepted', text: '', resigned: true }; save(); endScreen(); } }, { label: 'Keep working' }] }]);
  }
  // ----- the end-of-game share card -----
  function shareCardData() {
    const st = game.state, P = st.player, report = game.fiscalReport().filter(r => r.id !== 'barb'), me = report.find(r => r.id === P) || { campuses: 0, enrollment: 0, prestige: 0, treasury: 0, score: 0 };
    const alive = st.campuses.some(c => c.civ === P), mine = new Set(st.campuses.filter(c => c.civ === P).map(c => c.id));
    const wonders = Object.keys(st.wonders).filter(w => mine.has(st.wonders[w]));
    const home = st.campuses.find(c => c.civ === P);
    const d = { over: !!st.over, resigned: !!(st.over && st.over.resigned), civ: P, systemName: sysLabel(P), home: home ? home.name : '', levelName: (LEVELS[st.level] || {}).name || '', startYear: st.startYear || 1946, year: st.year,
      alive, won: (st.won || []).length > 0, rank: report.findIndex(r => r.id === P) + 1, of: report.length, score: me.score, campuses: me.campuses, students: me.enrollment, endowment: me.treasury, wonders };
    d.verdict = verdict({ ...d, system: sysLabel(P), takeovers: (st.stats || {}).takeovers || 0, lazyRiver: wonders.includes('lazyriver'), peakCampuses: (st.stats || {}).peakCampuses || 0 });
    return d;
  }
  function shareCardDialog() {
    const d = shareCardData(), file = `age-of-conquest-${d.systemName.toLowerCase().replace(/[^a-z]+/g, '-')}-${d.year}.png`;
    showEvents([{ title: 'Share your result', wide: true, sound: 'none',
      text: `<p>Download this card and post it anywhere. The link at the bottom brings people to the game.</p><canvas class="share-card" id="share-card"></canvas>
        <div class="share-btns"><a class="btn" id="share-dl" download="${file}">Download image</a> <button class="btn" id="share-copy">Copy game link</button> <span class="small muted" id="share-msg"></span></div>`,
      onOpen: async el => {
        const c = el.querySelector('#share-card'); await drawShareCard(c, d);
        el.querySelector('#share-dl').href = c.toDataURL('image/png');
        el.querySelector('#share-copy').onclick = async () => { try { await navigator.clipboard.writeText('https://' + GAME_URL); el.querySelector('#share-msg').textContent = 'Link copied.'; } catch (e) { el.querySelector('#share-msg').textContent = 'https://' + GAME_URL; } };
      },
      buttons: d.resigned ? [{ label: 'Back to the title screen', act: () => openTitle() }] : [{ label: 'Back', act: () => endScreen() }, { label: 'Close' }] }]);
  }
  // ----- rankings -----
  const RANK_NAMES = { national: 'American Bulletin & National Report Ranking', global: 'Opportune British World University Rankings' };
  function rankTable(top) {
    if (!top.length) return '<p class="muted">No issue published yet.</p>';
    return `<table><tr><th>#</th><th>Campus</th><th>System</th><th>Score</th></tr>${top.map((r, i) => `<tr${r.civ === game.state.player ? ' class="me"' : ''}><td>${i + 1}</td><td>${esc(r.name)}${longSub(game.state.campuses.find(c => c.id === r.id))}</td><td>${esc(CIVS[r.civ].name)}</td><td>${r.score}</td></tr>`).join('')}</table>`;
  }
  function rankingEvent(e) {
    const mine = e.top.findIndex(r => r.civ === game.state.player);
    const intro = e.ranking === 'national'
      ? 'The new issue is out. The formula rewards spending per student, selectivity (being full), alumni giving and existing Prestige.'
      : 'The global league table is out. It rewards research, Funding, Tenured Faculty and international students. Top 10 campuses get a wave of international applicants (+3 growth).';
    const sc = e.scandals.map(id => `<p class="warn">Scandal! ${esc(CIVS[id].name)} was caught fudging its data: −8 Prestige and banned from the next issue.</p>`).join('');
    return { title: `${RANK_NAMES[e.ranking]}, ${game.state.year}`, wide: true, text: `<p>${intro}</p>${sc}${rankTable(e.top)}<p class="small">${mine >= 0 ? `Your best campus is <b>#${mine + 1}</b>: +${mine === 0 ? 6 : mine < 3 ? 4 : 2} Prestige.` : game.state.civs[game.state.player].rankPolicy === 'boycott' ? 'You are boycotting the rankings.' : 'None of your campuses made the top 10.'} Payouts: #1 +6, #2–3 +4, #4–10 +2 Prestige; dropping out costs 1.${e.ranking === 'national' ? ' Hold #1 for three issues running for a Rankings Victory.' : ''}</p>` };
  }
  function rankingsDialog() {
    const civ = game.state.civs[game.state.player], st = game.state;
    const html = `${st.year < 1984 ? '<p>The first American Bulletin & National Report Ranking appears in 1984. The Opportune British World University Rankings start in 2006.</p>' : ''}
      <h4>${RANK_NAMES.national}</h4>${rankTable(st.rankings.national)}
      ${st.year >= 2006 ? `<h4>${RANK_NAMES.global}</h4>${rankTable(st.rankings.global)}` : ''}
      <h4>Your rankings policy</h4>
      ${Object.entries(RANK_POLICIES).map(([k, p]) => `<label class="radio"><input type="radio" name="rankpol" value="${k}" ${civ.rankPolicy === k ? 'checked' : ''}> <b>${esc(p.name)}</b> <span class="small muted">${esc(p.about)}</span></label>`).join('')}`;
    showEvents([{ title: 'World: rankings', tip: safeTip('rankings'), text: html, wide: true, buttons: [{ label: 'Close' }], onOpen: el => {
      el.querySelectorAll('input[name="rankpol"]').forEach(r => r.addEventListener('change', () => { civ.rankPolicy = r.value; refreshStatus(); save(); }));
    } }]);
  }

  // ----- governance -----
  function governanceDialog() {
    const civ = game.state.civs[game.state.player];
    const rows = Object.entries(GOVS).map(([k, g]) => {
      const locked = g.year && game.state.year < g.year;
      return `<label class="radio${locked ? ' muted' : ''}"><input type="radio" name="gov" value="${k}" ${civ.gov === k ? 'checked' : ''} ${locked ? 'disabled' : ''}> <b>${esc(g.name)}</b> ${locked ? `<span class="small muted">(from ${g.year})</span>` : ''}<br><span class="small">${esc(g.about)}</span></label>`;
    }).join('');
    showEvents([{ title: 'Administration: governance', wide: true, text: `<p class="small muted">Changing governance means one turn under an <b>Interim President</b>: no research and half tuition.</p>${rows}`, buttons: [{ label: 'Close' }], onOpen: el => {
      el.querySelectorAll('input[name="gov"]').forEach(r => r.addEventListener('change', () => {
        const res = game.setGov(game.state.player, r.value);
        if (res.ok) { setStatus(`The board names an Interim President while you move to ${GOVS[r.value].name}.`); refreshStatus(); save(); }
        else if (res.why) notice(res.why);
      }));
    } }]);
  }

  // ----- research -----
  function researchDialog(done) {
    const civ = game.state.civs[game.state.player], s = game.civSummary(game.state.player);
    const avail = game.availableTechs(game.state.player);
    const known = civ.techs.map(techById);
    const eras = ['Postwar Boom', 'Access Era', 'Loan Era', 'Arms Race Era', 'COVID Era', 'The Cliff'];
    const upcoming = TECHS.filter(t => !civ.techs.includes(t.id) && !avail.includes(t) && (!t.civ || t.civ === game.state.player));
    const turnsFor = t => Math.max(1, Math.ceil(Math.max(0, t.cost - civ.rp) / Math.max(0.1, s.rp)));
    const html = `<p class="small muted">Research comes from the Research share of your budget, plus Funding and Libraries: <b>${s.rp.toFixed(1)}</b> points a turn. Pick what your faculty work on next.</p>
      <div class="tech-list">${avail.map(t => `<button class="tech ${civ.research === t.id ? 'on' : ''}" data-tech="${t.id}">${techArtHTML(t.id)}<b>${esc(t.name)}</b><span class="small">${t.cost} points · ${turnsFor(t)} turn${turnsFor(t) > 1 ? 's' : ''}${t.civ ? ` · ${esc(sysLabel(t.civ))} only` : ''}</span><span class="small muted">${esc(t.text)}</span></button>`).join('') || '<p>Nothing new to research until the next era. Grant Writing keeps your faculty busy.</p>'}
      <button class="tech grants ${civ.research === 'grants' ? 'on' : ''}" data-tech="grants">${techArtHTML('grants')}<b>Grant Writing</b><span class="small">${game.grantInfo(game.state.player).cost} points · repeats until you pick an Advancement</span><span class="small">No new Advancement. Your faculty write grant proposals instead: each round brings in +$${game.grantInfo(game.state.player).money}M and +${game.grantInfo(game.state.player).prestige} Prestige${civ.grants ? ` (${civ.grants} so far)` : ''}.</span></button></div>
      ${game.barredTechs(game.state.player).length ? `<p class="small muted" style="margin:10px 0 4px"><b>Not for the ${esc(CIVS[game.state.player].name)}</b></p><div class="tech-list">${game.barredTechs(game.state.player).map(t => `<div class="tech barred">${techArtHTML(t.id)}<b>${esc(t.name)}</b><span class="small muted">${esc(t.why)}</span></div>`).join('')}</div>` : ''}
      <details><summary>Known (${known.length}) and later advancements</summary>
      <p class="small"><b>Known:</b> ${known.map(t => esc(t.name)).join(', ') || 'none yet'}</p>
      <p class="small"><b>Later:</b> ${upcoming.map(t => `${esc(t.name)} <span class="muted">(${t.year > game.state.year ? eras[Math.min(5, ['1946', '1966', '1982', '2000', '2020', '2026'].indexOf(String(t.year)))] || t.year : 'needs ' + t.req.map(r => techById(r).name).join(' + ')})</span>`).join(', ')}</p></details>`;
    showEvents([{ title: 'Provost: choose research', tip: safeTip('research'), text: html, buttons: [{ label: 'Close' }], wide: true, onOpen: el => {
      paintArt(el);
      el.querySelectorAll('[data-tech]').forEach(b => b.addEventListener('click', () => { game.setResearch(game.state.player, b.dataset.tech); refreshStatus(); save(); el.querySelector('.dbtns .btn').click(); }));
    } }], done);
  }

  // ----- budget -----
  function budgetDialog() {
    const civ = game.state.civs[game.state.player];
    const b = { ...civ.budget };
    const html = `<p class="small muted">${esc(GOVS[civ.gov].name)} caps tuition at ${GOVS[civ.gov].tuitionMax}%. Split each turn's revenue (Philanthropy + enrollment) three ways. Tuition fills the endowment, Financial Aid speeds enrollment growth, Research pays for new techs.</p>
      ${['tuition', 'aid', 'research'].map(k => `<div class="slider-row"><label for="bud-${k}">${{ tuition: 'Tuition', aid: 'Financial Aid', research: 'Research' }[k]}</label><input type="range" id="bud-${k}" min="0" max="100" step="10" value="${b[k]}"><b id="bud-${k}-v">${b[k]}%</b></div>`).join('')}
      <h4 style="margin:10px 0 2px">Endowment payout (spending rule)</h4>
      <p class="small muted">Each turn, pay out a share of the endowment to your campuses as Funding (split by size). Pay out more to build faster now; less to let the endowment compound. Real universities pay out around 4–5% a year.</p>
      <div class="slider-row"><label for="bud-payout">Payout</label><input type="range" id="bud-payout" min="0" max="8" step="1" value="${b.payout ?? 4}"><b id="bud-payout-v">${b.payout ?? 4}%</b></div>
      <div id="bud-endow" class="small"></div>
      <div id="bud-proj" class="small"></div>`;
    showEvents([{ title: 'Administration: budget', tip: safeTip('budget'), text: html, buttons: [{ label: 'Done', act: () => { const bb = civ.budget; if (bb.tuition >= 60) advise('high-tuition', `Tuition at ${bb.tuition}% fills the endowment, but it pushes student debt up and costs Prestige when debt runs high. Financial Aid keeps students content and growing.`, { label: 'Adjust the budget', run: () => actions.budget() }); else if (bb.research === 0) advise('no-research-budget', 'With no Research share, your faculty discover nothing new. Even 10–20% keeps the advancements coming.', { label: 'Adjust the budget', run: () => actions.budget() }); } }], onOpen: el => {
      const keys = ['tuition', 'aid', 'research'];
      const proj = () => {
        civ.budget = { ...b };
        const s = game.civSummary(game.state.player);
        keys.forEach(k => { el.querySelector(`#bud-${k}`).value = b[k]; el.querySelector(`#bud-${k}-v`).textContent = b[k] + '%'; });
        const e = s.endowment;
        el.querySelector('#bud-payout').value = b.payout ?? 4; el.querySelector('#bud-payout-v').textContent = (b.payout ?? 4) + '%';
        const money = v => (v < 0 ? '−' : '') + '$' + Math.abs(v).toFixed(2) + 'M';
        el.querySelector('#bud-endow').innerHTML = `This turn: market <b>${pct(e.market)}</b>, your returns <b>${pct(e.rate)}</b> (${game.knows(game.state.player, 'endowment') ? 'invested in stocks' + (e.rate !== e.market ? ' with an Investment Office' : '') : 'mostly bonds and savings until the Endowment Model'}) = <b>${money(e.returns)}</b>${e.tax > 0 ? ` · endowment tax ${(e.taxRate * 100).toFixed(1)}% = −${money(e.tax)}` : ''} · payout −${money(e.payout)} → <b>+${Math.round(e.payoutGrants)} Funding</b> across your campuses.`;
        el.querySelector('#bud-proj').innerHTML = `Revenue <b>${s.rev}</b> a turn → endowment <b>${s.income >= 0 ? '+' : ''}${s.income.toFixed(2)}M</b> after upkeep ${money(s.upkeep)} and payroll ${money(s.payroll)} · research <b>${s.rp.toFixed(1)}</b> points.`;
        refreshStatus();
      };
      el.querySelector('#bud-payout').addEventListener('input', e => { b.payout = +e.target.value; proj(); });
      keys.forEach(k => el.querySelector(`#bud-${k}`).addEventListener('input', e => {
        const v = +e.target.value, others = keys.filter(x => x !== k);
        const cap = GOVS[civ.gov].tuitionMax;
        let rest = 100 - v; b[k] = v;
        if (k === 'tuition' && v > cap) { b.tuition = cap; rest = 100 - cap; }
        const tot = others.reduce((a, x) => a + b[x], 0) || 1;
        let first = Math.round(rest * b[others[0]] / tot / 10) * 10;
        if (tot === 1) first = Math.round(rest / 20) * 10;
        b[others[0]] = Math.max(0, Math.min(rest, first)); b[others[1]] = rest - b[others[0]];
        if (b.tuition > cap) { const x = b.tuition - cap; b.tuition = cap; b.research += x; }
        proj();
      }));
      proj();
    }, done: () => save() }]);
  }

  // ----- wonders -----
  function wondersDialog() {
    const rows = Object.entries(WONDERS).map(([id, w]) => {
      const cid = game.state.wonders[id], cp = cid && game.state.campuses.find(c => c.id === cid);
      return `<tr><th>${wonderArtHTML(id)}<div>${esc(w.name)}</div></th><td>${cp ? `<b>${esc(cp.name)}</b> (${esc(CIVS[cp.civ].name)})${longSub(cp)}` : '<span class="muted">Not built</span>'}</td><td class="small">${esc(w.about)}</td></tr>`;
    }).join('');
    showEvents([{ title: 'Wonders of Higher Ed', tip: safeTip('wonders'), wide: true, sound: 'none', onOpen: paintArt, buttons: [{ label: 'Close' }], text: `<table class="wonder-table">${rows}</table>` }]);
  }

  // ----- campus screen -----
  const csHost = $('campus-layer');
  let cs = null;
  function openCampus(cp, opts = {}) {
    if (!cp || cp.civ !== game.state.player) return;
    ui.campus = cp; tutFlag('openedCampus');
    cs = openCampusScreen({ host: csHost, cp, game, sprites, startPicking: opts.pick ? 'capital' : false,
      onChange: () => { refreshStatus(); save(); renderSelection(); R.draw(); },
      onClose: closeCampus,
      onPick: (c, key) => { tutFlag('picked'); productionAdvice(c, key); },
      onHire: (c, r) => { if (!r.ok) { notice(r.why); return; } setStatus(`${c.name} hires a ${UNITS[r.type].name} for $${r.cost.toFixed(2)}M. Waiting for HR paperwork to clear: they report for work next turn.`); hireAdvice(c, r.type); },
      onActivate: u => { closeCampus(); u.sentry = false; u._skipOnce = false; ui.active = u; ui.campus = null; setStatus(`${UNITS[u.type].name} awaiting orders.`); renderSelection(); R.draw(); },
      onSwitch: d => { const mine = myCampuses(); const i = mine.indexOf(cp); closeCampus(); openCampus(mine[(i + d + mine.length) % mine.length]); } });
  }
  function closeCampus() { csHost.innerHTML = ''; cs = null; renderSelection(); R.draw(); if (!layer.innerHTML) popNext(); } // news that waited while the campus was open comes now

  // ----- dialogs -----
  const layer = $('dialog-layer');
  // Move the camera only once any popups are closed, so the map doesn't jump behind a dialog.
  function focusOn(hex) {
    if (ui.queue.length || layer.innerHTML) { ui.pendingFocus = hex; return; }
    ui.pendingFocus = null; if (!R.isOnScreen(...hex)) R.centerOn(...hex);
  }
  function showEvents(list, done) {
    const asked = (ui.userAsked || (ui.clickedAt && performance.now() - ui.clickedAt < 250)) && !list.some(e => e.news); // opened by a click the player just made (turn news never counts)
    const items = list.map(e => ({ ...e, done: e.done || null, asked: !e.news && (e.asked || asked) }));
    if (done && items.length) items[items.length - 1].done = done;
    if (asked) {
      // something the player just asked for (a menu item or key) goes in front of any waiting popup;
      // the one it covers comes back when it closes
      ui.queue.unshift(...items); popNext(); return;
    }
    ui.queue.push(...items);
    if (!layer.innerHTML) popNext();
  }
  // Run a menu action or hotkey as a direct request from the player.
  function userAction(fn) { ui.userAsked = true; try { fn(); } finally { ui.userAsked = false; } }
  function popNext() {
    // keep the player in control: while a campus screen is open, news waits until it closes (things they asked for still show)
    if (cs && ui.queue.length && !ui.queue[0].asked) { const i = ui.queue.findIndex(q => q.asked); if (i < 0) { layer.innerHTML = ''; return; } ui.queue.unshift(...ui.queue.splice(i, 1)); }
    const e = ui.queue[0];
    if (!e) { layer.innerHTML = ''; if (ui.pendingFocus) { const h = ui.pendingFocus; ui.pendingFocus = null; if (!R.isOnScreen(...h)) { R.centerOn(...h); R.draw(); } } return; }
    if (!e._played) { e._played = true; const snd = soundFor(e); if (snd) sfx(snd); if (e.at && game) { if (!R.isOnScreen(...e.at)) R.centerOn(...e.at); combatFx(e.at, '!', '#ffd34d'); R.draw(); } } // show where it's happening
    layer.innerHTML = `<div class="dialog${e.wide ? ' wide' : ''}" role="dialog" aria-label="${esc(e.title)}"><div class="wtitle">${esc(e.title)}</div><div class="dbody">${e.tip ? `<div class="adv-tip"><canvas class="dlg-ico" data-icon="consultant" data-color="#14286e" width="24" height="24"></canvas><span><b>Consultant:</b> ${e.tip}</span></div>` : ''}${e.text}</div><div class="dbtns">${(e.buttons || [{ label: 'OK' }]).map((b, i) => `<button class="btn" data-i="${i}">${esc(b.label)}</button>`).join('')}</div></div>`;
    layer.querySelectorAll('[data-i]').forEach(btn => btn.addEventListener('click', () => {
      const b = (e.buttons || [{}])[+btn.dataset.i];
      ui.queue.shift(); layer.innerHTML = '';
      ui.clickedAt = performance.now(); setTimeout(() => { ui.clickedAt = 0; }, 60); // whatever this button opens is the player's own request
      if (b && b.act) userAction(b.act);
      if (e.done) e.done();
      popNext();
    }));
    if (e.tip) paintIcons(layer.querySelector('.adv-tip'));
    if (e.onOpen) e.onOpen(layer);
    layer.querySelector('[data-i]')?.focus();
  }
  const dialog = (title, text, buttons) => showEvents([{ title, text, buttons }]);

  // ----- player preferences (kept between games) -----
  const PREFS_KEY = 'aoc2-prefs';
  let prefs = { battleReports: true, moveHints: 'always', sfx: true, music: false, advice: true };
  try { Object.assign(prefs, JSON.parse(localStorage.getItem(PREFS_KEY) || '{}')); } catch (e) {}
  if (!['always', 'hover', 'compass', 'letters', 'off'].includes(prefs.moveHints) || prefs.hintsV !== 3) { prefs.moveHints = 'always'; prefs.hintsV = 3; } // new players see the six directions until they switch them off (K)
  const HINT_NAMES = { always: 'six directions always shown around your selected staffer', hover: 'point at your staffer to see its six directions', compass: 'a compass in the map corner', letters: 'small letters around the staffer', off: 'off' };
  function cycleHints() {
    const order = ['always', 'hover', 'compass', 'letters', 'off'];
    prefs.moveHints = order[(order.indexOf(prefs.moveHints) + 1) % order.length]; ui.hints = prefs.moveHints; savePrefs();
    setStatus(`Movement key hints: ${HINT_NAMES[prefs.moveHints]}. Press K to switch.`); R.draw();
  }
  // ----- Consultant Advice (Civ II's Instant Advice): short, dismissible tips when a choice looks risky -----
  const adviceSeen = {};
  function advise(id, html, action) { // action: { label, run } opens the screen the tip is about
    if (prefs.advice === false || ui.title || !game) return;
    const now = game.state.year;
    if (adviceSeen[id] !== undefined && now - adviceSeen[id] < 10) return; // the same tip at most once a decade
    adviceSeen[id] = now;
    const box = $('advice');
    box.innerHTML = `<div class="adv-head"><canvas width="24" height="24"></canvas><b>Consultant Advice</b></div><div class="adv-body">${html}</div>
      <div class="adv-btns">${action ? `<button class="btn small" data-adv="go">${esc(action.label)}</button>` : ''}<button class="btn small" data-adv="ok">Got it</button><button class="btn small" data-adv="off" title="Turn back on from the View menu">Turn off advice</button></div>`;
    const g = box.querySelector('canvas').getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(sprites.get('consultant', '#14286e'), 0, 0, 24, 24);
    box.hidden = false;
    box.querySelector('[data-adv="ok"]').addEventListener('click', () => { box.hidden = true; });
    box.querySelector('[data-adv="go"]')?.addEventListener('click', () => { box.hidden = true; userAction(action.run); });
    box.querySelector('[data-adv="off"]').addEventListener('click', () => { box.hidden = true; prefs.advice = false; savePrefs(); setStatus('Consultant Advice is off. Turn it back on from the View menu.'); });
  }
  const DEFENDER_TYPES = ['adjuncts', 'faculty', 'retention'];
  const ATTACK_TYPES = ['transfer', 'mtf', 'pe'];
  function hireAdvice(cp, id) {
    const atWarWith = game.state.systems.filter(c => c !== game.state.player && game.relOf(c).status === 'competition');
    if (ATTACK_TYPES.includes(id) && !atWarWith.length) advise('attack-peace', `You aren't in Competition with anyone. Attacking will mean declaring it first, and poaching with Admissions Recruiters is usually the cheaper way to grow at a rival's expense.`, { label: 'Open the Presidents\' Council', run: () => diplomacyDialog() });
    else if (id === 'committee' && cp.size <= 2) advise('committee-small', `The Founding Committee took one size from ${esc(cp.name)}, now size ${cp.size}. Smaller campuses grow back slowly.`);
    else if (id === 'groundskeepers') advise('landscape-hire', `Groundskeepers landscape: move them onto a tile in your Recruitment Territory (not the campus itself or a City tile) and press <kbd>L</kbd>. It takes 2–3 turns and gives +1 Students when a campus works that tile. Only 2 landscaped tiles per campus count, so it's a finishing touch.`);
    else if (DEFENDER_TYPES.includes(id) && !atWarWith.length && id !== 'retention') advise('defender-peace', `Campus Security already defends every campus. Extra defenders matter most near a rival you're in Competition with.`);
  }
  function productionAdvice(cp, key) {
    const [kind, id] = key.split(':');
    if (kind === 'w' && cp.size < 5) advise('wonder-small', `Wonders are expensive. ${esc(cp.name)} is only size ${cp.size}; your biggest campus would finish it much sooner, before a rival beats you to it.`, { label: 'Campus list', run: () => actions.campuses() });
  }
  function savePrefs() { try { localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)); } catch (e) {} }
  if (prefs.sfx === undefined) prefs.sfx = true;
  prefs.music = false; // every visit starts quiet; the player turns music on
  const audio = createAudio(prefs, savePrefs);
  // a quiet now-playing note in the lower-left corner for the first 10 seconds of each song
  audio.onTrack(tr => {
    let n = document.getElementById('now-playing');
    if (!n) { n = document.createElement('div'); n.id = 'now-playing'; n.setAttribute('role', 'status'); document.body.appendChild(n); }
    n.innerHTML = `<span class="np-note">♪</span> <b>${esc(tr.title)}</b>${tr.school ? ` · ${esc(tr.school)}` : ''}<div class="np-credit">${esc(tr.credit)}</div>`;
    n.classList.remove('np-hide'); n.classList.add('np-show');
    clearTimeout(n._t); n._t = setTimeout(() => { n.classList.remove('np-show'); n.classList.add('np-hide'); }, 10000);
  });
  const sfx = name => audio.sfx(name);
  setInterval(() => soundButtons(), 4000); // keep the music button's tooltip on the current tune
  function soundButtons() {
    $('btn-sfx')?.classList.toggle('off', !prefs.sfx);
    $('btn-music')?.classList.toggle('off', !prefs.music);
    if ($('btn-music')) $('btn-music').title = prefs.music ? `Music on${audio.nowPlaying() ? ': ' + audio.nowPlaying() : ''} (click to turn off)` : 'Music off (click to turn on)';
  }
  // pick a sound for each kind of popup
  function soundFor(e) {
    const t = (e.title || '') + ' ';
    if (e.sound) return e.sound;
    if (/declares Competition|No-Poach Agreement over/.test(t)) return 'ominous';
    if (/^A new era/.test(t)) return 'era';
    if (/breakthrough/i.test(t)) return 'tech';
    if (/joins you|bequest|Teach-Out Agreement|Ivy Plus|opens/.test(t)) return 'chime';
    if (/Victory|Taken over|Hostile takeover/.test(t)) return 'takeover';
    if (/Crisis|Recession|Crash|Bear|is gone|Scandal|Defeat|Vetoed/.test(t)) return 'bad';
    if (e.ranking) return 'tech';
    return null;
  }

  // ----- saving -----
  function save() {
    try { const s = { ...game.state }; s.campuses = s.campuses.map(({ _worked, _capNote, _sizeNote, _pickNext, color, ...rest }) => rest); s.units = s.units.map(({ _skipOnce, ...rest }) => rest); localStorage.setItem(SAVE_KEY, JSON.stringify(s)); } catch (e) { /* storage unavailable */ }
  }

  // ----- input -----
  const canvas = $('map'), minimap = $('minimap');
  let drag = null;
  canvas.addEventListener('pointerdown', e => { if (e.button !== 0) return; drag = { x: e.clientX, y: e.clientY, moved: false }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => {
    const rect = canvas.getBoundingClientRect();
    if (!drag && ui.active) {
      const h = R.screenToHex(e.clientX - rect.left, e.clientY - rect.top);
      const over = !!h && h[0] === ui.active.hex[0] && h[1] === ui.active.hex[1];
      if (over !== !!ui.hoverUnit) { ui.hoverUnit = over; R.draw(); }
    }
    if (ui.gotoMode && ui.active && !drag) {
      const h = R.screenToHex(e.clientX - rect.left, e.clientY - rect.top);
      const key = h ? h.join(',') : '';
      if (key !== ui._gotoKey) {
        ui._gotoKey = key;
        if (h) { const tmp = { ...ui.active, path: null, goal: null }; const r = game.setGoto(tmp, h); ui.gotoPreview = r.ok ? { path: tmp.path, turns: r.turns } : { hex: h }; }
        else ui.gotoPreview = null;
        R.draw();
      }
    }
    if (drag && e.buttons === 0) { drag = null; canvas.classList.remove('dragging'); } // the button was released somewhere else
    if (drag) {
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.moved && Math.abs(dx) + Math.abs(dy) > 4) { drag.moved = true; canvas.classList.add('dragging'); }
      if (drag.moved) { R.pan(-dx, -dy); drag.x = e.clientX; drag.y = e.clientY; }
    } else describe(R.screenToHex(e.clientX - rect.left, e.clientY - rect.top));
  });
  canvas.addEventListener('pointerleave', () => { $('tile-info').hidden = true; if (ui.hoverCampus) { ui.hoverCampus = null; R.draw(); } });
  canvas.addEventListener('pointerup', e => {
    const rect = canvas.getBoundingClientRect();
    const click = drag && !drag.moved && !ui.queue.length && e.button === 0;
    drag = null; canvas.classList.remove('dragging'); // always let go of the map first, whatever the click does
    try { if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId); } catch (err) {}
    if (click) { try { clickHex(R.screenToHex(e.clientX - rect.left, e.clientY - rect.top)); } catch (err) { console.error(err); setStatus('Something went wrong with that click: ' + err.message); } }
  });
  const letGo = () => { drag = null; canvas.classList.remove('dragging'); };
  canvas.addEventListener('pointercancel', letGo);
  canvas.addEventListener('lostpointercapture', letGo);
  window.addEventListener('blur', letGo);
  function clickHex(hex, forceMove) {
    if (!hex || ui.busy) return;
    if (ui.gotoMode) { doGoto(hex); return; }
    const [c, r] = hex;
    const mine = game.unitsAt(c, r).filter(u => u.civ === game.state.player);
    const cp = game.campusAt(c, r);
    if (ui.active && forceMove) { moveActive(hex); return; }
    if (cp && cp.civ === game.state.player) {
      // Civ II style: clicking your campus opens it, even with personnel inside (they're listed there).
      // A staffer standing next to it moves in instead.
      if (ui.active && world.distHex(ui.active.hex, hex) === 1 && ui.active.moves > 0) { moveActive(hex); return; }
      selectCampus(cp); openCampus(cp); return;
    }
    if (mine.length) { selectUnit(mine); return; }
    if (ui.active) { moveActive(hex); return; }
    if (cp) { selectCampus(cp); return; }
    ui.tile = hex; ui.campus = null; describe(hex); renderSelection(); R.draw();
  }
  canvas.addEventListener('dblclick', e => { const rect = canvas.getBoundingClientRect(); const h = R.screenToHex(e.clientX - rect.left, e.clientY - rect.top); const cp = h && game.campusAt(...h); if (cp && cp.civ === game.state.player) openCampus(cp); });
  canvas.addEventListener('contextmenu', e => { e.preventDefault(); const rect = canvas.getBoundingClientRect(); if (!ui.queue.length) clickHex(R.screenToHex(e.clientX - rect.left, e.clientY - rect.top), true); });
  // A: jump to the next staffer in the field that can still move (personnel holding office hours don't count)
  function goToActiveUnit() {
    const mine = game.state.units.filter(u => u.civ === game.state.player && u.moves > 0 && !u.sentry && !u.task && !u.goal);
    if (!mine.length) { showEvents([{ title: 'No active personnel', sound: 'none', text: '<p>None of your personnel in the field can move this turn. Personnel holding office hours on a campus don\'t count: wake them from the campus screen.</p><p>Press <b>Enter</b> to end the turn.</p>', buttons: [{ label: 'OK' }] }]); return; }
    const i = ui.active ? mine.indexOf(ui.active) : -1;
    const u = mine[(i + 1) % mine.length];
    ui.active = u; ui.campus = null; focusOn(u.hex); setStatus(`${UNITS[u.type].name} awaiting orders.`); renderSelection(); R.draw();
  }
  // A (Civ II's Activate Staffer): wake every staffer holding office hours on the selected campus and pick the first.
  function activateHere() {
    const hex = ui.campus ? ui.campus.hex : ui.active ? ui.active.hex : null;
    if (!hex) { setStatus('Select one of your campuses first, then press A to wake the personnel holding office hours there.'); return; }
    const list = game.unitsAt(...hex).filter(u => u.civ === game.state.player);
    if (!list.length) { setStatus('No personnel here.'); return; }
    list.forEach(u => { u.sentry = false; u._skipOnce = false; });
    const u = list.find(x => x.moves > 0) || list[0];
    ui.active = u; ui.campus = null; setStatus(`${list.length} staffer${list.length > 1 ? 's' : ''} activated. ${UNITS[u.type].name} awaiting orders.`); renderSelection(); R.draw();
  }
  function selectUnit(list) {
    const i = ui.active ? list.indexOf(ui.active) : -1;
    const u = list[(i + 1) % list.length];
    u.sentry = false; ui.active = u; ui.campus = null; ui.tile = null;
    renderSelection(); R.draw();
  }
  function selectCampus(cp) { ui.campus = cp; ui.active = null; ui.tile = null; game.campusYield(cp); renderSelection(); R.draw(); }

  canvas.addEventListener('wheel', e => { e.preventDefault(); const rect = canvas.getBoundingClientRect(); R.zoom(e.deltaY < 0 ? 1 : -1, [e.clientX - rect.left, e.clientY - rect.top]); }, { passive: false });
  minimap.addEventListener('click', e => { const rect = minimap.getBoundingClientRect(); R.minimapJump((e.clientX - rect.left) * minimap.width / rect.width, (e.clientY - rect.top) * minimap.height / rect.height); });
  window.addEventListener('keydown', e => {
    if (e.target.closest('input, textarea, select')) return;
    if (ui.busy) { e.preventDefault(); return; } // an attack animation is playing
    if (ui.title && !ui.queue.length) return; // the title screen handles its own keys
    if (ui.queue.length && layer.innerHTML) { if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); layer.querySelector('.dbtns [data-i]')?.click(); } return; }
    if (cs) { if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); closeCampus(); } return; }
    if (e.key === 'Enter' && ui.campus && ui.campus.civ === game.state.player && !ui.active) { e.preventDefault(); openCampus(ui.campus); return; }
    const k = e.key.toLowerCase();
    const arrow = { ArrowLeft: 'L', ArrowRight: 'R', ArrowUp: 'U', ArrowDown: 'D' }[e.key];
    const pad = { Numpad7: 'w', Numpad9: 'e', Numpad4: 'a', Numpad6: 'd', Numpad1: 'z', Numpad3: 'x', Numpad8: 'up', Numpad2: 'down' }[e.code]
      || { Home: 'w', PageUp: 'e', End: 'z', PageDown: 'x' }[e.key];
    if (pad && ui.active) { e.preventDefault(); moveDir(pad); }
    else if (arrow && ui.active && !e.shiftKey) {
      // arrow chords: Up+Left = up-left, Up+Right = up-right, Down+Left/Right likewise. Keys pressed within 90 ms count as one move.
      e.preventDefault(); if (e.repeat) return;
      ui.chord = ui.chord || new Set(); ui.chord.add(arrow);
      clearTimeout(ui.chordTimer);
      ui.chordTimer = setTimeout(() => {
        const k = ui.chord; ui.chord = null;
        const dir = k.has('U') ? (k.has('L') ? 'w' : k.has('R') ? 'e' : 'up') : k.has('D') ? (k.has('L') ? 'z' : k.has('R') ? 'x' : 'down') : k.has('L') ? 'a' : 'd';
        moveDir(dir);
      }, 90);
    }
    else if (e.key === 'ArrowLeft') R.pan(-80, 0);
    else if (e.key === 'ArrowRight') R.pan(80, 0);
    else if (e.key === 'ArrowUp') { e.preventDefault(); R.pan(0, -80); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); R.pan(0, 80); }
    else if (e.key === 'Enter') { e.preventDefault(); endTurn(); }
    else if (e.key === ' ') { e.preventDefault(); order('skip'); }
    else if (e.key === 'Tab') { e.preventDefault(); if (ui.active) order('next'); else nextUnit(); }
    else if (e.key === '?' || e.key === 'F1') { e.preventDefault(); userAction(actions.keys); }
    else if (/^[1-9]$/.test(e.key)) { const a = { 1: 'campuses', 2: 'report', 3: 'diplomacy', 5: 'budget', 6: 'research', 7: 'wonders', 8: 'rankings', 9: 'report' }[e.key]; if (a) userAction(actions[a]); }
    else if (e.key === 'D' && e.shiftKey) order('disband');
    else if (e.key === 'C' && e.shiftKey) userAction(actions.campuses);
    else if (e.key === 'G' && e.shiftKey) { R.view.grid = !R.view.grid; R.draw(); }
    else if ((k === 'a' && (e.shiftKey || !ui.active))) goToActiveUnit(); // A with nothing selected (or Shift+A): find a staffer in the field
    else if (['q', 'w', 'e', 'a', 'd', 'z', 'x'].includes(k)) moveDir(k === 'q' ? 'a' : k);
    else if (k === 'b') order('found');
    else if (k === 'p') order('poach');
    else if (k === 'l' || k === 'r') order('landscape');
    else if (k === 's' || k === 'f') order('sentry');
    else if (k === 'g') order('goto');
    else if (k === 'k') cycleHints();
    else if (k === 'h' && ui.active) order('gotocampus');
    else if (k === 'n') { if (ui.active) order('next'); else nextUnit(); }
    else if (k === 'c') { const h = ui.active ? ui.active.hex : myCampuses()[0].hex; R.centerOn(...h); }
    else if (e.key === '+' || e.key === '=') R.zoom(1);
    else if (e.key === '-' || e.key === '_') R.zoom(-1);
    else if (e.key === 'Escape' && ui.gotoMode) { endGotoMode(); setStatus('Go To cancelled.'); renderSelection(); R.draw(); }
    else if (e.key === 'Escape') { closeMenus(); ui.campus = null; renderSelection(); R.draw(); }
  });

  // ----- menus -----
  const menubar = $('menubar');
  const closeMenus = () => menubar.querySelectorAll('.menu.open').forEach(m => m.classList.remove('open'));
  // Menus drop open when the mouse moves over them (and switch as it slides along the bar); a click still works too
  let menuTimer = null;
  menubar.querySelectorAll('.menu > button').forEach(b => {
    const m = b.parentElement;
    b.addEventListener('click', e => { clearTimeout(menuTimer); if (!m.classList.contains('open')) { closeMenus(); m.classList.add('open'); } e.stopPropagation(); });
    m.addEventListener('mouseenter', () => { clearTimeout(menuTimer); if (m.classList.contains('open')) return; closeMenus(); m.classList.add('open'); });
    m.addEventListener('mouseleave', () => { clearTimeout(menuTimer); menuTimer = setTimeout(() => m.classList.remove('open'), 350); });
  });
  document.addEventListener('click', () => closeMenus());

  const actions = {
    diplomacy: () => diplomacyDialog(),
    keys: () => dialog('Keyboard shortcuts', `<table class="keys">
      <tr><th colspan="2">Personnel</th></tr>
      <tr><td><kbd>W</kbd> <kbd>E</kbd> <kbd>A</kbd>/<kbd>Q</kbd> <kbd>D</kbd> <kbd>Z</kbd> <kbd>X</kbd>, arrows, numpad</td><td>Move (six hex directions)</td></tr>
      <tr><td><kbd>G</kbd> · <kbd>H</kbd></td><td>Go to a hex · Go to one of your campuses</td></tr>
      <tr><td><kbd>N</kbd> or <kbd>Tab</kbd></td><td>Next staffer (this one waits its turn)</td></tr>
      <tr><td><kbd>Space</kbd></td><td>Done with this staffer for the turn</td></tr>
      <tr><td><kbd>F</kbd> or <kbd>S</kbd></td><td>Office hours: stay on campus and defend until activated</td></tr>
      <tr><td><kbd>A</kbd> (nothing selected) or <kbd>Shift</kbd>+<kbd>A</kbd></td><td>Go to a staffer in the field that can still move</td></tr>
      <tr><td><kbd>B</kbd> · <kbd>L</kbd> · <kbd>P</kbd></td><td>Found campus · Landscape (Groundskeepers) · Poach students</td></tr>
      <tr><td><kbd>Shift</kbd>+<kbd>D</kbd></td><td>Retire staffer</td></tr>
      <tr><th colspan="2">Advisors and reports</th></tr>
      <tr><td><kbd>1</kbd></td><td>Dean of Admissions (campus list)</td></tr>
      <tr><td><kbd>2</kbd> · <kbd>9</kbd></td><td>Fiscal Year Report</td></tr>
      <tr><td><kbd>3</kbd></td><td>Presidents' Council (agreements, joint grants, faculty exchanges)</td></tr>
      <tr><td><kbd>8</kbd></td><td>Rankings</td></tr>
      <tr><td><kbd>5</kbd></td><td>VP of Advancement (budget)</td></tr>
      <tr><td><kbd>6</kbd></td><td>Provost (research)</td></tr>
      <tr><td><kbd>7</kbd></td><td>Wonders of the world</td></tr>
      <tr><th colspan="2">Map and turn</th></tr>
      <tr><td><kbd>Enter</kbd></td><td>End turn (or open the selected campus)</td></tr>
      <tr><td><kbd>C</kbd> · <kbd>Shift</kbd>+<kbd>C</kbd></td><td>Center on the active staffer · Find a campus</td></tr>
      <tr><td><kbd>+</kbd> <kbd>−</kbd> · <kbd>Shift</kbd>+arrows</td><td>Zoom · Scroll</td></tr>
      <tr><td><kbd>Shift</kbd>+<kbd>G</kbd> · <kbd>K</kbd></td><td>Hex grid · Movement hints</td></tr>
      <tr><td><kbd>?</kbd></td><td>This list</td></tr></table>`),
    'zoom-in': () => R.zoom(1), 'zoom-out': () => R.zoom(-1),
    center: () => R.centerOn(...(ui.active ? ui.active.hex : myCampuses()[0].hex)),
    grid: () => { R.view.grid = !R.view.grid; R.draw(); },
    hints: () => cycleHints(),
    title: () => { save(); openTitle(); },
    hall: () => hallDialog(),
    sfx: () => { audio.setSfx(!prefs.sfx); soundButtons(); setStatus(`Sound effects ${prefs.sfx ? 'on' : 'off'}.`); },
    music: () => { audio.setMusic(!prefs.music); setTimeout(soundButtons, 300); setStatus(prefs.music ? `Music on${audio.nowPlaying() ? ': ' + audio.nowPlaying() : ''}. Public-domain tunes; see Game → About and credits.` : 'Music off.'); },
    bulletins: () => { const order = ['mine', 'all', 'off']; prefs.bulletins = order[(order.indexOf(prefs.bulletins || 'mine') + 1) % 3]; savePrefs();
      setStatus(`History bulletins: ${({ mine: 'only the ones that affect your system (others are one line in the turn report)', all: 'every historical event gets a full bulletin', off: 'off: history shows as one line in the turn report' })[prefs.bulletins]}.`); },
    advice: () => { prefs.advice = !prefs.advice; savePrefs(); if (!prefs.advice) $('advice').hidden = true; setStatus(`Consultant Advice ${prefs.advice ? 'on: tips appear when a choice looks risky' : 'off'}.`); },
    battlereports: () => { prefs.battleReports = !prefs.battleReports; savePrefs(); setStatus(`Battle reports ${prefs.battleReports ? 'on: a report pauses the game after every fight' : 'off: results show in the status bar only'}.`); },
    reveal: () => {
      ui.revealAll = !ui.revealAll;
      if (ui.revealAll) { ui.fogBackup = game.state.fog.map(r => r.slice()); game.state.fog.forEach(r => r.forEach((v, i) => { if (!v) r[i] = 1; })); game.updateFog(); }
      else if (ui.fogBackup) { game.state.fog = ui.fogBackup; game.updateFog(); }
      R.draw(); setStatus(ui.revealAll ? 'Preview: whole map revealed (dimmed). Choose it again to restore fog of war.' : 'Fog of war restored.');
    },
    new: () => dialog('New game', '<p>Start over in 1946? Your current game will be lost.</p>', [{ label: 'Start over', act: () => newGameDialog(true) }, { label: 'Cancel' }]),
    endturn: () => endTurn(),
    campuses: () => {
      const list = myCampuses();
      const rows = list.map(cp => { const y = game.campusYield(cp), m = game.moodOf(cp), info = game.buildInfo(cp), def = game.unitsAt(...cp.hex).filter(u => u.civ === cp.civ && ['adjuncts', 'faculty'].includes(u.type)).length;
        return `<tr><td><button class="link" data-open="${cp.id}">${esc(cp.name)}</button>${longSub(cp)}</td><td>${cp.size}</td><td>${y.s}·${y.g}·${y.d}</td><td>${m.protest ? '<b class="warn">Protest</b>' : m.homecoming ? 'Homecoming' : `${m.unhappy} unhappy`}</td><td>${def ? def + ' defender' + (def > 1 ? 's' : '') : '<b class="warn">None</b>'}</td><td>${esc(info.name)}</td></tr>`; }).join('');
      showEvents([{ title: 'Dean of Admissions: your campuses', tip: safeTip('campuses'), wide: true, text: `<table><tr><th>Campus</th><th>Size</th><th>S·G·D</th><th>Mood</th><th>Garrison</th><th>Building</th></tr>${rows}</table>`, buttons: [{ label: 'Close' }], onOpen: el => {
        el.querySelectorAll('[data-open]').forEach(b => b.addEventListener('click', () => { const cp = game.state.campuses.find(c => c.id === +b.dataset.open); el.querySelector('.dbtns .btn').click(); openCampus(cp); }));
      } }]);
    },
    research: () => researchDialog(), rankings: () => rankingsDialog(), governance: () => governanceDialog(),
    'pedia-concepts': () => dialog('Collegiopedia: how higher ed works here', CONCEPTS), report: () => showEvents([{ title: 'Fiscal Year Report', tip: safeTip('report'), text: reportTable() + `<p class="small muted">The game ends in ${END_YEAR}. Score = students ÷ 250 + Prestige + 2 × endowment ($M) + 5 per campus.</p>` }]), budget: () => budgetDialog(), wonders: () => wondersDialog(),
    'pedia-buildings': () => showEvents([{ title: 'Collegiopedia: capital projects', wide: true, sound: 'none', onOpen: paintArt, buttons: [{ label: 'Close' }], text: `<table>${Object.entries(BUILDINGS).map(([id, b]) => `<tr><th><canvas class="tech-art small" data-bart="${id}"></canvas> ${esc(b.name)}</th><td class="small">${b.cost} Funding · ${money(b.upkeep)}/turn. ${esc(b.about)}</td></tr>`).join('')}</table>` }]),
    'pedia-techs': () => showEvents([{ title: 'Collegiopedia: advancements', wide: true, sound: 'none', onOpen: paintArt, buttons: [{ label: 'Close' }], text: `<table>${TECHS.map(t => `<tr><th>${techArtHTML(t.id, 'tech-art small')} ${esc(t.name)}</th><td class="small">${t.year} · ${t.cost} points. ${esc(t.text)}</td></tr>`).join('')}</table>` }]),
    found: () => order('found'), road: () => order('landscape'), landscape: () => order('landscape'), goto: () => order('goto'), gotocampus: () => order('gotocampus'), nextunit: () => { if (ui.active) order('next'); else nextUnit(); }, officehours: () => order('sentry'), activate: () => goToActiveUnit(), disband: () => order('disband'),
    help: () => dialog('How to play', `<table>
      <tr><th>Select</th><td>Click a staffer to select it. Click your campus to open its campus screen, even with personnel inside; they are listed there with an Activate button. Personnel waiting for orders blink.</td></tr>
      <tr><th>Move</th><td>Click any hex to send the active staffer there (right-click to move onto your own campus), use the <kbd>arrow keys</kbd> (Shift + arrows scrolls the map), or the keys: <kbd>W</kbd>/<kbd>E</kbd> up-left/up-right, <kbd>A</kbd>/<kbd>D</kbd> left/right, <kbd>Z</kbd>/<kbd>X</kbd> down-left/down-right.</td></tr>
      <tr><th>Six directions</th><td>Hexes have six neighbors. With a staffer selected, lines light up to its six neighbors with their keys, red where an enemy is (<kbd>K</kbd> switches to showing them only when you point at the staffer, a corner compass, small letters, or off): <kbd>W</kbd> <kbd>E</kbd> up-left/up-right, <kbd>A</kbd> <kbd>D</kbd> left/right, <kbd>Z</kbd> <kbd>X</kbd> down-left/down-right. Arrow keys work too: press <kbd>↑</kbd>+<kbd>←</kbd> together for up-left, and so on; <kbd>↑</kbd> alone zigzags straight up. The number pad works like Civ II (7 9 4 6 1 3).</td></tr>
      <tr><th>Go To</th><td>Press <kbd>G</kbd> (or Orders → Go to), then click anywhere on the map. A yellow line shows the route and how many turns it takes. The staffer walks there by itself over the next turns, rerouting around anything in the way. <kbd>H</kbd> picks one of your campuses from a list. <kbd>Esc</kbd> cancels.</td></tr>
      <tr><th>Orders</th><td><kbd>B</kbd> found campus, <kbd>L</kbd> landscape (Groundskeepers), <kbd>Space</kbd> done for this turn, <kbd>F</kbd> office hours (stay and defend), <kbd>N</kbd> or <kbd>Tab</kbd> next staffer, <kbd>A</kbd> (with nothing selected) go to a staffer in the field that can still move. Press <kbd>?</kbd> for every key.</td></tr>
      <tr><th>Turn</th><td><kbd>Enter</kbd> ends the turn (two years pass).</td></tr>
      <tr><th>Map</th><td>Drag or arrow keys to scroll, wheel or <kbd>+</kbd>/<kbd>−</kbd> to zoom, <kbd>C</kbd> to center.</td></tr>
      <tr><th>Campuses</th><td>Each works its center plus one Recruitment Territory tile per size. Every size uses 2 Students a turn; the rest grows it. Funding builds. <b>Point at any campus</b> to see its Recruitment Territory outlined in its system's color; for your own campuses the tile box also shows Students, Funding and Philanthropy a turn, what it's building and its defenders. Double-click a campus (or select it and press Enter) for the campus screen.</td></tr>
      <tr><th>Conquest</th><td><b>Attack</b> like Civ: move a staffer into a rival staffer or campus. Odds are Recruitment Power ÷ (Recruitment Power + Retention Power); defenders on a campus get +50%. Beat the last defender, or walk into an undefended campus, and you take it over. Merger Task Forces (1982) and Private Equity Firms (2000) are the strong attackers; Tenured Faculty defend best. <b>Or poach</b>: move an Admissions Recruiter next to a rival campus and press <kbd>P</kbd>. Drain it to size 1 and it becomes Distressed; then choose a Merger, a Teach-Out, or let it die. Adjuncts stationed on a campus defend it.</td></tr>
      <tr><th>Research</th><td>Advisors → Provost picks what to research. Administration → Budget splits revenue between Tuition, Financial Aid and Research.</td></tr></table>`),
    feedback: () => feedbackDialog(),
    sharecard: () => shareCardDialog(),
    resign: () => resignDialog(),
    tutorial: () => { if (ui.title) return; prefs.tutorialDone = false; savePrefs(); tutStart(); },
    credits: () => dialog('About and credits', `
      <p><b>Higher Ed: Age of Conquest II</b> is a strategy game about American higher education from <a href="https://www.collegetowns.org" target="_blank" rel="noopener">College Towns</a>, made as an homage to Sid Meier's <i>Civilization II</i> (MicroProse, 1996).</p>
      <p><b>The articles behind the game</b></p><div class="reading-list ts-reading-inline">${readingLinks()}</div>
      <p>Title type: <b>Versa</b> by James Lewis, used under its license.</p>
      <p>Map built from US Census boundaries (us-atlas) and Natural Earth (world-atlas). All pixel art and names are original parody.</p>
      <p><b>Music</b> (♪ in the menu bar): pep-band arrangements made for this game, synthesized from public-domain melodies: ${Object.values(TRACKS).filter(t => !t.vintage).map(t => `<i>${esc(t.title)}</i>${t.school ? ` (${esc(t.school)})` : ''}, ${esc(t.credit)}`).join('; ')}. Melodies transcribed from public-domain sheet music (IMSLP; University of Wisconsin–Madison Libraries; the 1898 first edition of The Victors; Melrose band parts of the 1908 Victory March; the 1929 Ramblin' Wreck), abcnotation.com and folktunefinder.com.</p>
      <p><b>Old records</b> (in the public domain): ${Object.values(TRACKS).filter(t => t.vintage).map(t => `<i>${esc(t.title)}</i>, ${esc(t.credit)}`).join('; ')}, via the Internet Archive.</p>
      <p class="small">${FOOTER_HTML}</p>`),
    'pedia-tiles': () => showEvents([{ title: 'Collegiopedia: tile types', wide: true, sound: 'none', onOpen: paintArt, buttons: [{ label: 'Close' }], text: `<table>${[['C', BASE.C, 'city'], ['S', BASE.S, 'suburb'], ['R', BASE.R, 'rural'], ['N', BASE.Nscrub, 'scrub'], ['water', BASE.W, 'waves']].map(([k, col, sp]) => `<tr><th>${tileIconHTML(col, sp)} ${TILE_INFO[k].name}</th><td>${TILE_INFO[k].text}${TILE_INFO[k].role ? ` <span class="muted">(${TILE_INFO[k].role})</span>` : ''}</td></tr>`).join('')}
      <tr><th>${tileIconHTML(BASE.Nwoods, 'woods')} ${tileIconHTML(BASE.Ndesert, 'desert')} ${tileIconHTML(BASE.Nswamp, 'swamp')}</th><td>No Man's Land comes as north woods, desert, swamp, scrub and mountains. Mountains and hills slow movement.</td></tr>
      <tr><th>${tileIconHTML(BASE.S, 'grants')} ${tileIconHTML(BASE.S, 'donations')}</th><td>Funding sources (left) and Philanthropy sources (right): bonus tiles worth working.</td></tr></table>` }]),
    'pedia-units': () => showEvents([{ title: 'Collegiopedia: personnel', wide: true, sound: 'none', buttons: [{ label: 'Close' }], onOpen: paintIcons,
      text: `<table>${Object.values(UNITS).map(u => `<tr><th>${iconHTML(u.sprite)} ${esc(u.name)}</th><td>Hire for $${(u.cost * 0.015).toFixed(2)}M · Recruitment Power ${u.attack} · Retention Power ${u.defense} · ${u.moves} move${u.moves > 1 ? 's' : ''}${u.year ? ` · from ${u.year}` : ''}. ${esc(u.about)}</td></tr>`).join('')}</table>` }]),
    soon: btn => dialog('Coming soon', `<p>This arrives in Part ${btn.dataset.part} of the build.</p>`)
  };
  document.querySelectorAll('[data-act]').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); closeMenus(); const fn = actions[b.dataset.act]; if (fn) userAction(() => fn(b)); }));

  // A combat result stays in the status bar for a few seconds; later messages are added after it instead of replacing it.
  function setStatus(t) {
    const h = ui.statusHold;
    const full = h && h.until > Date.now() && t !== h.text ? `${h.text}   ·   ${t}` : t;
    $('statusbar').textContent = full; $('statusbar').title = full;
  }
  // Why something didn't happen: a notice at the top of the map for a few seconds (and in the status bar)
  function notice(t) {
    if (!t) return;
    let el = document.getElementById('notice');
    if (!el) { el = document.createElement('div'); el.id = 'notice'; el.setAttribute('role', 'status'); $('map-pane').appendChild(el); }
    el.textContent = t; el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
    clearTimeout(notice._t); notice._t = setTimeout(() => el.classList.remove('show'), 4500);
    flashStatus(t, false); sfx('click');
  }
  function flashStatus(t, good) {
    ui.statusHold = { text: t, until: Date.now() + 6000 };
    const el = $('statusbar'); el.textContent = t; el.title = t;
    el.classList.remove('flash-good', 'flash-bad'); void el.offsetWidth; el.classList.add(good ? 'flash-good' : 'flash-bad');
  }

  function combatFx(hex, text, color) {
    const now = Date.now();
    ui.fx = (ui.fx || []).filter(f => f.until > now);
    ui.fx.push({ hex: [...hex], text, color, ms: 1400, until: now + 1400 });
    const tick = () => { R.draw(); if (ui.fx.some(f => f.until > Date.now())) requestAnimationFrame(tick); else R.draw(); };
    requestAnimationFrame(tick);
  }

  setInterval(() => { if (ui.active && !ui.queue.length) { ui.blink = !ui.blink; R.draw(); } else if (ui.blink) { ui.blink = false; R.draw(); } }, 450);
  window.addEventListener('resize', () => R.resize());

  window.AOC2 = { get game() { return game; }, get ui() { return ui; }, order, moveActive, endTurn, get R() { return R; }, showEvents, wonderEvent, builtEvent, diplomacyDialog, advise, openCampus };
  if (saved) boot(saved, {}, true); else boot(null, {}, true);
  openTitle();
  // phones and narrow windows: a polite note, with a way to try anyway
  if (Math.min(window.innerWidth, screen.width || 9999) < 760 && !sessionStorage.getItem('aoc2-small-ok')) {
    const note = document.createElement('div'); note.id = 'small-screen';
    note.innerHTML = `<div class="ss-box"><img src="apple-touch-icon.png" alt="" width="90" height="90"><h2>Higher Ed: Age of Conquest II</h2>
      <p>This game is made for a laptop or desktop screen. Open this page on a computer to play: the map, the campus screens and the battle reports need the room.</p>
      <div class="reading-list">${readingLinks()}</div>
      <p><button class="btn" id="ss-try">Try it anyway</button></p>
      <p class="small">${FOOTER_HTML}</p></div>`;
    document.body.appendChild(note); document.documentElement.classList.add('small-note');
    note.querySelector('#ss-try').addEventListener('click', () => { try { sessionStorage.setItem('aoc2-small-ok', '1'); } catch (e) {} note.remove(); document.documentElement.classList.remove('small-note'); R.resize(); R.draw(); });
    const grown = () => { if (window.innerWidth >= 760 && (screen.width || 9999) >= 760 && note.isConnected) { note.remove(); document.documentElement.classList.remove('small-note'); window.removeEventListener('resize', grown); R.resize(); R.draw(); } };
    window.addEventListener('resize', grown); // a desktop window that started small and was made bigger
  }
}

start().catch(err => {
  document.getElementById('statusbar').textContent = 'Could not start the game: ' + err.message;
  console.error(err);
});
