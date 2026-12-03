// Game rules: civs, campuses, units, yields, growth, production, research, budget, movement and the turn cycle.
import { TECHS, BUILDINGS, WONDERS } from './rules.js';
import { runAI, PERSONALITY } from './ai.js';

export const ERAS = [
  { name: 'Postwar Boom', from: 1946 }, { name: 'Access Era', from: 1966 }, { name: 'Loan Era', from: 1982 },
  { name: 'Arms Race Era', from: 2000 }, { name: 'COVID Era', from: 2020 }, { name: 'The Cliff', from: 2026 }
];
export const eraOf = y => [...ERAS].reverse().find(e => y >= e.from);
export const techById = id => TECHS.find(t => t.id === id);

export const CIVS = {
  directional: { name: 'Directionals', color: '#8b1e3f',
    campusNames: ['Central', 'Western', 'Eastern', 'Northern', 'Southern'],
    pitch: 'Teachers colleges that grow into regional universities. Cheap, scrappy and everywhere.',
    intro: 'You run <b>{home}</b>, a small teachers college in Michigan. The GI Bill is coming.' },
  ivy: { name: 'Ivy League', color: '#1f5130',
    campusNames: ['Old Pemberton University', 'Thistlewaite University', 'New Haverford University', 'Ashcombe University', 'Wexley University', 'Greythorne University', 'Kingsbridge University', 'Aldermoor University', 'Hartwell University'], campusCap: 9,
    pitch: 'Old, rich, and single-digit admission rates. Wins on Prestige and endowment, not enrollment.',
    intro: 'You run <b>{home}</b>, three centuries old and very aware of it. Stay selective, stay rich, stay on top.' },
  cc: { name: 'Community Colleges', color: '#0f766e',
    campusNames: ['Tri-County', 'Gateway', 'Lakeland', 'Valley View', 'Prairie Ridge', 'Riverbend', 'Twin Oaks', 'Mid-State', 'Cedar Valley', 'Harbor', 'Heartland', 'Northshore', 'Three Rivers Valley', 'Pine Ridge', 'Westfield', 'Lakeshore', 'Bluestem', 'Crossroads'], namesThen: 'place',
    pitch: 'The backbone of access, everywhere. Three campuses to start, campuses in every county, huge enrollment and little Prestige.',
    intro: 'You run <b>{home}</b> and two sister junior colleges. Open doors, low tuition, everywhere at once.' },
  ff: { name: 'Football Factory', color: '#c2410c',
    campusNames: ['The Nittany Tide', 'The Crimson Buckeyes', 'The Boomer Horns', 'The Thundering Gators', 'The Golden Wolverines', 'The Mighty Hurricanes', 'The Fighting Bears', 'The Rolling Badgers'],
    pitch: 'Two state colleges in the Deep South that are really football teams. Philanthropy, aggression and game-day Prestige: +1 a turn for every campus of size 5+, +2 more for each Football Stadium.',
    intro: 'You run <b>{home}</b>, a sleepy state college with a very loud football coach, and its conference rival down the road. Game day is your reputation: every campus of size 5 or more adds +1 Prestige a turn, and every Football Stadium +2 more.' },
  uc: { name: 'California Collective', color: '#2563eb',
    campusNames: ['Barstow', 'Needles', 'Palm Springs', 'Lodi', 'Orange County', 'Bay Area', 'Southern California', 'Sierra Nevada', 'Temecula', 'Sonoma', 'Napa Valley', 'Solvang', 'Weed', 'Blythe', 'Truckee', 'Eureka', 'Coalinga', 'Yreka'], namesThen: 'beach', namePlaces: { 'Barstow': [34.9, -117.02], 'Needles': [34.85, -114.61], 'Palm Springs': [33.83, -116.55], 'Lodi': [38.13, -121.27], 'Orange County': [33.72, -117.83], 'Bay Area': [37.8, -122.27], 'Southern California': [34.07, -118.44], 'Sierra Nevada': [38.6, -120.4], 'Temecula': [33.49, -117.15], 'Sonoma': [38.29, -122.46], 'Napa Valley': [38.3, -122.29], 'Solvang': [34.6, -120.14], 'Weed': [41.42, -122.39], 'Blythe': [33.61, -114.6], 'Truckee': [39.33, -120.18], 'Eureka': [40.8, -124.16], 'Coalinga': [36.14, -120.36], 'Yreka': [41.73, -122.63] },
    pitch: 'California public higher ed. Grows fast with the Master Plan; the name changes as it goes.',
    intro: 'You run <b>{home}</b>, one of California\'s small state colleges, and a sister campus in the south. A Master Plan is coming.' },
  landgrant: { name: 'Land-Grant Flagships', color: '#a16207',
    campusNames: ['Prairie State', 'Sooner State', 'Hoosier State', 'Sunflower State', 'Cornhusker State', 'Show-Me State', 'Badger State', 'Gopher State', 'Peace Garden State', 'Hawkeye State', 'Buckeye State', 'Great Lakes State', 'Mount Rushmore State', 'Treasure State', 'Centennial State', 'Equality State', 'Lone Star State', 'Bluegrass State', 'Volunteer State', 'Natural State', 'Pelican State', 'Magnolia State', 'Yellowhammer State', 'Peach State', 'Sunshine State', 'Palmetto State', 'Tar Heel State', 'Old Dominion', 'Mountain State', 'Keystone State', 'Empire State', 'Garden State', 'First State', 'Old Line State', 'Constitution State', 'Ocean State', 'Bay State', 'Green Mountain State', 'Granite State', 'Pine Tree State', 'Gem State', 'Beaver State', 'Evergreen State', 'Silver State', 'Beehive State', 'Grand Canyon State', 'Land of Enchantment', 'Golden State', 'Aloha State', 'Last Frontier'], namePlaces: { 'Prairie State': [40.0, -89.2], 'Sooner State': [35.6, -97.5], 'Hoosier State': [39.9, -86.3], 'Sunflower State': [38.5, -98.4], 'Cornhusker State': [41.5, -99.8], 'Show-Me State': [38.4, -92.5], 'Badger State': [44.6, -89.9], 'Gopher State': [46.3, -94.3], 'Peace Garden State': [47.5, -100.5], 'Hawkeye State': [42.0, -93.5], 'Buckeye State': [40.3, -82.8], 'Great Lakes State': [43.6, -84.7], 'Mount Rushmore State': [44.4, -100.2], 'Treasure State': [47.0, -109.6], 'Centennial State': [39.0, -105.5], 'Equality State': [43.0, -107.5], 'Lone Star State': [31.0, -99.3], 'Bluegrass State': [37.5, -85.3], 'Volunteer State': [35.8, -86.3], 'Natural State': [34.9, -92.4], 'Pelican State': [31.0, -92.0], 'Magnolia State': [32.7, -89.7], 'Yellowhammer State': [32.8, -86.8], 'Peach State': [32.7, -83.4], 'Sunshine State': [28.6, -82.4], 'Palmetto State': [33.9, -80.9], 'Tar Heel State': [35.5, -79.4], 'Old Dominion': [37.5, -78.8], 'Mountain State': [38.6, -80.6], 'Keystone State': [40.9, -77.8], 'Empire State': [42.9, -75.5], 'Garden State': [40.2, -74.6], 'First State': [39.0, -75.5], 'Old Line State': [39.0, -76.8], 'Constitution State': [41.6, -72.7], 'Ocean State': [41.7, -71.5], 'Bay State': [42.3, -71.8], 'Green Mountain State': [44.0, -72.7], 'Granite State': [43.7, -71.6], 'Pine Tree State': [45.4, -69.2], 'Gem State': [44.4, -114.6], 'Beaver State': [43.9, -120.6], 'Evergreen State': [47.4, -120.5], 'Silver State': [39.3, -116.6], 'Beehive State': [39.3, -111.7], 'Grand Canyon State': [34.3, -111.7], 'Land of Enchantment': [34.4, -106.1], 'Golden State': [37.2, -119.5] },
    pitch: 'Agricultural and mechanical colleges on the Great Plains that become state flagships. Start with two campuses; each Science Building adds +2 Prestige a turn and each Tech Transfer Office +1.',
    intro: 'You run <b>{home}</b>, an agricultural and mechanical college on the Great Plains, and a second A&M campus to the south. Federal research is your reputation: every Science Building adds +2 Prestige a turn, every Tech Transfer Office +1.' },
  catholic: { name: 'Catholic Colleges', color: '#6d28d9',
    campusNames: ['Our Lady of the Prairie', 'St. Brendan', 'St. Expeditus', 'St. Isidore', 'The Catholic {S}', 'St. Cuthbert', 'St. Scholastica of the Lakes', 'Holy {S} of the Lakes'], namesThen: 'catholic',
    pitch: 'Small, steady and loyal. Capped at size 16 unless they start a football program.',
    intro: 'You run <b>{home}</b>, a small Catholic academy in Indiana. The nuns run a tight budget.' },
  hbcu: { name: 'HBCUs', color: '#be185d',
    campusNames: ['Jubilee', 'Excelsior', 'Freedom Hill', 'Tidewater', 'Piedmont', 'Magnolia', 'Uplift', 'Sea Islands', 'Delta', 'Lowcountry', 'Bayou', 'Morning Star', 'Mount Zion', 'Liberty Hill', 'Harmony', 'Hilltop'], namesThen: 'place',
    pitch: 'Historically Black colleges in the South. Underfunded early, strong Prestige and a late Mega-Donor wave.',
    intro: 'You run <b>{home}</b> in Atlanta, a normal and industrial institute that states fund far less than they should.' },
  protestant: { name: 'Protestant Colleges', color: '#78350f',
    campusNames: ['Cedar Hill', 'Grace Hill', 'Bethel Ridge', 'Shiloh Heights', 'Harvest Hill', 'Calvary Ridge', 'Mount Hope', 'Pleasant Grove'],
    pitch: 'Small Christian colleges on hopeful Texas hilltops. Capped at size 16 unless they start a football program.',
    intro: 'You run <b>{home}</b>, a small Bible college on a Texas hilltop.' },
  tech: { name: 'Tech Institutes', color: '#dc2626',
    campusNames: ['Three Rivers', 'Steel Valley', 'Ohio Valley', 'Iron Range', 'Rust Belt', 'Allegheny Plateau', 'Great Lakes', 'Coal Hollow', 'Monongahela', 'Cuyahoga', 'Kanawha', 'Wabash', 'Lackawanna', 'Susquehanna', 'Erie', 'Genesee'], namesThen: 'place', namePlaces: { 'Three Rivers': [40.44, -80.0], 'Steel Valley': [40.4, -79.9], 'Ohio Valley': [40.06, -80.72], 'Iron Range': [47.5, -92.5], 'Rust Belt': [41.5, -81.69], 'Allegheny Plateau': [41.0, -78.5], 'Great Lakes': [42.89, -78.88], 'Coal Hollow': [37.8, -81.5], 'Monongahela': [39.63, -79.95], 'Cuyahoga': [41.3, -81.6], 'Kanawha': [38.35, -81.63], 'Wabash': [40.42, -86.91], 'Lackawanna': [41.41, -75.66], 'Susquehanna': [40.27, -76.88], 'Erie': [42.13, -80.08], 'Genesee': [43.16, -77.61] },
    pitch: 'Engineering schools that start as polytechnics and end as three- and four-letter brands. Start with two campuses; each Science Building adds +2 Prestige a turn.',
    intro: 'You run <b>{home}</b>, a polytechnic in Pittsburgh where the steel mills still smoke, and a second campus in the hills to the south. Your labs are your reputation: every Science Building adds +2 Prestige a turn.' },
  online: { name: 'Online Mega U', label: 'Online Mega U', color: '#06b6d4',
    campusNames: ['Wasatch', 'Granite Ridge', 'Bonneville', 'Salt Flats', 'Red Rock', 'Juniper Flats', 'Sagebrush', 'Canyon View'],
    pitch: 'A sleepy regional college in Utah that becomes an online giant. From 2000 its campuses have no size cap.',
    intro: 'You run <b>{home}</b>, a sleepy little regional college in Utah. Nobody has heard of it. Yet.' },
  forprofit: { name: 'For-Profit U', label: 'For-Profit U', color: '#84cc16',
    campusNames: ['Apex', 'Summit', 'Pinnacle', 'Horizon', 'Ascend', 'Zenith', 'Elevate', 'Paramount'],
    pitch: 'Strip-mall campuses that grow fast on federal aid. Peaks in the Loan Era, then the crackdown.',
    intro: 'You run <b>{home}</b>, a secretarial and trade school above a Phoenix strip mall.' },
  darkacademia: { name: 'Dark Academia', color: '#1f2937',
    campusNames: ['Ravenscroft', 'Blackthorn', 'Wexmoor', 'Hollowell', 'Thornfield', 'Ashgrove', 'Greymantle', 'Crowhurst', 'Vesperhall', 'Owlbrook', 'Larkspire', 'Fenwold', 'Mournecliff', 'Nethercombe', 'Inkwell'], campusCap: 15,
    pitch: 'Moody liberal arts colleges in rural New England. Always capped at size 16, never a "University," and proud of it.',
    intro: 'You run <b>{home}</b>, a college of ivy, fog and very long seminars in rural Vermont.' },
  // Independent elite campuses that appear one per era. Nobody plays them; anyone can take them.
  ivyplus: { name: 'Ivy Plus', color: '#334155', campusNames: [] },
  megau: { name: 'Online Whale U', label: 'Online Whale U', color: '#0e7490', campusNames: [] }
};
export const PLAYABLE = ['directional', 'ivy', 'cc', 'ff', 'uc', 'landgrant', 'catholic', 'hbcu', 'protestant', 'tech', 'online', 'forprofit', 'darkacademia'];
// the name players see in menus (some systems are renamed as the game goes on)
export const sysLabel = id => CIVS[id] ? (CIVS[id].label || CIVS[id].name) : id;
// One stable name per system for the system picker, the Hall of Fame and the seals (era names like "UC System" still show in play)
const STABLE_NAMES = { uc: 'California Collective', landgrant: 'Land-Grants', online: 'Online Systems', forprofit: 'For-Profits' };
export const systemName = id => STABLE_NAMES[id] || sysLabel(id);
// every game uses 8 systems: yours, the Ivy League, the Community Colleges and five others
export const SYSTEMS_PER_GAME = 8;

// When each Ivy Plus campus appears (the start of its era). Unknown names default to the Access Era.
export const IVY_PLUS_YEAR = { 'Midway University': 1966, 'Leland Junior University': 1982, 'Tobacco Road University': 2000, 'Lone Star Global University': 2020 };
// independents that appear by era: elite Ivy Plus campuses, then (2020) an online giant
export const INDEPENDENT = ['ivyplus', 'megau'];
export const INDEPENDENT_OF = { 'Lone Star Global University': 'megau' };

// Name stages by civ: [year it starts, label, campus-name template]. {b} is the campus's base name.
const STAGES = {
  directional: [[1946, 'Normal College', '{b} Normal College'], [1966, 'Directional College', '{b} Directional College']],
  cc: [[1946, 'Junior College', '{b} Junior College'], [1966, 'Community College', '{b} Community College']],
  ff: [[1946, 'State College', '{b}']],
  ivy: [[1946, 'Ivy League', '{b}']],
  uc: [[1946, 'State College', '{b} State College'], [1960, 'Cal State', 'Cal State {b}'], [1970, 'UC', 'UC {b}']],
  landgrant: [[1946, 'A&M', '{b} A&M'], [1966, 'University', '{b} University']],
  catholic: [[1946, 'Academy', '{b} Academy'], [1956, 'College', '{b} College'], [1976, 'University', '{b} University']],
  hbcu: [[1946, 'Normal and Industrial Institute', '{b} Normal and Industrial Institute'], [1960, 'State College', '{b} State College'], [1980, 'State University', '{b} State University']],
  protestant: [[1946, 'Bible College', '{b} Bible College'], [1966, 'Christian College', '{b} Christian College'], [1982, 'University', '{b} University']],
  tech: [[1946, 'Polytechnic Institute', '{b} Polytechnic Institute'], [1966, 'Institute of Technology', '{b} Institute of Technology'], [1982, 'acronym', '{acr}']],
  online: [[1946, 'State College', '{b} State College'], [1982, 'College of Continuing Education', '{b} College of Continuing Education'], [2000, 'Online', '{b} Online']],
  forprofit: [[1946, 'Secretarial School', '{b} Secretarial School'], [1966, 'Career Institute', '{b} Career Institute'], [1982, 'University', '{b} University'], [2010, 'Global University', '{b} Global University']],
  darkacademia: [[1946, 'College', '{b} College']]
};
// The UC civ itself is renamed as it goes: California Collective → Kerr's Master Plan → UC System.
const CIV_NAMES = {
  uc: [[1946, 'California Collective'], [1960, "Kerr's Master Plan"], [1970, 'UC System']],
  online: [[1946, 'Sleepy Little Regional College'], [1982, 'College of Continuing Education'], [2000, 'Online Mega U']],
  forprofit: [[1946, 'Secretarial and Trade Schools'], [1966, 'Career Institutes'], [1982, 'For-Profit U'], [2010, 'Global University']]
};
export const renameSystems = year => Object.keys(CIV_NAMES).forEach(id => { CIVS[id].name = civNameIn(id, year); });
export function civNameIn(civId, year) {
  const st = CIV_NAMES[civId]; if (!st) return CIVS[civId].name;
  return [...st].reverse().find(s => year >= s[0])[1];
}
function stageRow(civId, year, techs) {
  if (civId === 'directional' && techs && techs.includes('becomeuniv')) return [1966, 'Directional University', '{b} Directional University'];
  const st = STAGES[civId] || [[1946, '', '{b}']];
  return [...st].reverse().find(s => year >= s[0]);
}
export function stageOf(civId, year, techs) { return stageRow(civId, year, techs)[1]; }

const STAGE_NOTES = {
  'directional:Directional College': 'Teachers colleges across the country are quietly dropping "Normal" from their names.',
  'cc:Community College': '"Junior" sounded too junior. The community college movement has arrived.',
  'uc:Cal State': 'The state colleges join a statewide system.',
  'uc:UC': 'The Master Plan puts your campuses in the research tier. Expect a lot of new acronyms.',
  'landgrant:University': 'Agricultural and mechanical colleges everywhere are renaming themselves state universities.',
  'catholic:College': 'The academies grow into colleges, with lay faculty for the first time.',
  'catholic:University': 'Every Catholic college with a graduate program is now a university.',
  'hbcu:State College': 'States begin funding your campuses as colleges, though still far below their white peers.',
  'hbcu:State University': 'University status arrives, decades after it should have.',
  "uc:civ:Kerr's Master Plan": "Clark Kerr's 1960 Master Plan sorts California's public colleges into three tiers.",
  'uc:civ:UC System': 'One brand, many campuses. Everyone else in the state is now "not UC."',
  'protestant:Christian College': 'The Bible colleges broaden into Christian liberal arts colleges.',
  'protestant:University': 'Graduate programs arrive, and so does "University."',
  'tech:Institute of Technology': 'Polytechnics everywhere become Institutes of Technology.',
  'tech:acronym': 'Nobody says the full name anymore. Your campuses are now known by their initials.',
  'online:College of Continuing Education': 'Night classes and correspondence courses for working adults. Nobody else wants them. Yet.',
  'online:Online': 'The internet arrives. Your campuses are going online.',
  'forprofit:University': 'Federal student loans flow, and the trade schools rename themselves universities.',
  'forprofit:Global University': 'Online enrollment goes national, so the name goes global.',
  'online:civ:Online Mega U': 'Super Bowl ads, 100,000 students and no size caps.',
  'forprofit:civ:For-Profit U': 'Wall Street discovers higher education.',
  'forprofit:civ:Global University': 'Same strip malls, bigger name.'
};

// Where each civ starts: [u, v, size]. Places in data/map.json are used where they exist.
export const START_SPOTS = {
  uc: [[13.4, 25.2, 2], [15.2, 29.2, 2]], // a northern and a southern flagship from the start
  landgrant: [[42.4, 21.5, 2], [40.2, 25.2, 2]], // the flagship plus an A&M on the plains
  catholic: [[54.3, 22.7, 2]],
  hbcu: [[59.3, 31.5, 2]],
  protestant: [[41.6, 36.7, 2]],
  tech: [[62.5, 20.6, 2], [63.0, 24.8, 2]], // an institute plus a polytechnic in the hills
  online: [[25.1, 21.2, 2]],
  forprofit: [[22.9, 31.6, 2]],
  darkacademia: [[69.9, 13.3, 2]]
};

// attack / defense work like Civ II: odds = attack ÷ (attack + defense), defenders on a campus get +50%.
export const UNITS = {
  committee: { name: 'Founding Committee', cost: 30, moves: 1, vision: 1, attack: 0, defense: 1, sprite: 'committee', costsSize: true,
    about: 'Founds a new campus. Takes one size from the campus that hires it.' },
  recruiter: { name: 'Admissions Recruiter', cost: 20, moves: 3, vision: 2, attack: 1, defense: 1, sprite: 'recruiter',
    about: 'Fast explorer. Can poach students (P) or make light raids.' },
  groundskeepers: { name: 'Groundskeepers', cost: 20, moves: 1, vision: 1, attack: 0, defense: 1, sprite: 'groundskeepers',
    about: 'Landscapes tiles in your Recruitment Territory: lawns, hedges and flower beds for curb appeal. A landscaped tile gives +1 Students when a campus works it.' },
  adjuncts: { name: 'Adjuncts', cost: 10, moves: 1, vision: 1, attack: 1, defense: 2, sprite: 'adjuncts',
    about: 'Cheap and everywhere. Garrison them on campuses to defend against takeovers and poaching.' },
  faculty: { name: 'Tenured Faculty', cost: 30, moves: 1, vision: 1, attack: 1, defense: 4, sprite: 'faculty',
    about: 'A strong defender. Nearly impossible to remove, and you can never fire them.' },
  retention: { name: 'Retention Specialist', cost: 25, moves: 1, vision: 1, attack: 0, defense: 3, year: 1990, sprite: 'retention',
    about: 'Defender who keeps students enrolled. On a campus, halves what rival recruiters poach and stops Summer Melt there.' },
  transfer: { name: 'Transfer Recruiting Team', cost: 40, moves: 1, vision: 1, attack: 3, defense: 1, year: 1960, sprite: 'transfer',
    about: 'Access Era attack unit. Lures a rival campus\'s students and staff away. Attack with several: each fight leaves the defenders Shaken.' },
  mtf: { name: 'Merger Task Force', cost: 55, moves: 1, vision: 1, attack: 4, defense: 2, year: 1982, sprite: 'mtf',
    about: 'Loan Era attack unit. Move it into a rival campus to fight its defenders and take it over.' },
  pe: { name: 'Private Equity Firm', cost: 80, moves: 2, vision: 1, attack: 6, defense: 2, year: 2000, sprite: 'pe',
    about: 'The strongest attacker. Fast, expensive, and it buys campuses out from under people.' }
};

export const BARB = { name: 'Barbarians', color: '#5f5e5a' };
export const BARB_UNITS = {
  // (the id stays 'vocational' so older saved games still load)
  vocational: { name: 'Diploma Mill', moves: 1, vision: 1, attack: 2, defense: 1, sprite: 'diplomamill', about: 'Degrees for a fee, no classes required. They lure students away, then vanish after a few turns.' },
  mooc: { name: 'MOOC', moves: 2, vision: 1, attack: 1, defense: 1, sprite: 'mooc', about: 'Massive open online courses: free, hyped, everywhere at once in 2012. Each one attacks the nearest campus: a win enrolls its students away (−1 size), a loss means its students drop out. The whole wave fizzles out in a few years.' },
  bootcamp: { name: 'Coding Bootcamp', moves: 2, vision: 1, attack: 3, defense: 1, sprite: 'bootcamp', about: 'Twelve weeks to a tech job, supposedly. From 2012 they raid campuses near cities, then fizzle out.' },
  canadian: { name: 'Canadian Recruiters', moves: 2, vision: 1, attack: 3, defense: 1, sprite: 'canadian', about: 'Cheap tuition from across the border. They leave after a few turns.' }
};
// possessive that handles names ending in s: "HBCUs'", "Ivy League's"
export const poss = n => /s$/.test(n) ? n + "'" : n + "'s";
export const unitDef = t => UNITS[t] || BARB_UNITS[t];
export const civColor = id => (CIVS[id] || BARB).color;
export const END_YEAR = 2040;
export const LANDSCAPE_CAP = 2;

// Governance (Civ II's governments). Switching means a turn under an Interim President.
export const GOVS = {
  founder: { name: 'Founder-for-Life', civ2: 'Despotism', tuitionMax: 60, research: 0.9, donations: 1, upkeep: 1, prestige: 0, senate: false,
    about: 'One visionary runs everything. Tuition capped at 60%, research a little slow.' },
  board: { name: 'Board of Trustees', civ2: 'Monarchy', tuitionMax: 70, research: 1, donations: 1.25, upkeep: 1, prestige: 0, senate: false,
    about: 'Wealthy trustees bring their friends. Philanthropy +25%, tuition up to 70%.' },
  shared: { name: 'Shared Governance', civ2: 'Republic', tuitionMax: 70, research: 1.3, donations: 1, upkeep: 1, prestige: 0.5, senate: true, content: 1,
    about: 'Faculty and administration decide together. Research +30%, happier students, +0.5 Prestige a turn. The Faculty Senate may veto takeovers, mergers and building sales.' },
  pe: { name: 'Private Equity', civ2: 'Communism', year: 1982, tuitionMax: 90, research: 0.8, donations: 1, upkeep: 0.5, prestige: -1, senate: false,
    about: 'Run it like a portfolio company. Upkeep halved, tuition up to 90%, but −1 Prestige a turn and slower research.' }
};
export const RANK_POLICIES = {
  honest: { name: 'Report honestly', about: 'Submit real data. Costs $0.02M a turn per campus for the data office.' },
  fudge: { name: 'Fudge the data', about: 'Your campuses score 20% higher. Each issue there is a 15% chance a scandal breaks: −8 Prestige and a ban from the next issue.' },
  boycott: { name: 'Boycott the rankings', about: 'Your campuses are left out: no payouts, no data office cost, and +0.5 Prestige a turn for taking a stand.' }
};
export const BASE_CAP = 8;
export const MIN_CAMPUS_GAP = 2.6;
export const growthNeed = size => 8 + size * 4;

// Difficulty, named after the faculty ladder (Civ II's Chieftain … Deity).
// aiCost: AI build and research cost multiplier. aggr: AI aggression multiplier. safeUntil: the AI won't attack you before this year.
export const LEVELS = {
  adjunct:   { name: 'Adjunct', civ2: 'Chieftain', aiCost: 1.6, aggr: 0.4, safeUntil: 1982, pack: false, size: 3, faculty: 1, cash: 1.0, content: 2, barb: 0.35, ivy: 0.5, warn: 3.2, soft: true,
    about: 'Easiest. For first-timers and classrooms. The AI builds slowly and leaves you alone until 1982.' },
  lecturer:  { name: 'Lecturer', civ2: 'Warlord', aiCost: 1.3, aggr: 0.7, safeUntil: 1966, pack: false, size: 3, faculty: 0, cash: 0.5, content: 1, barb: 0.6, ivy: 0.75, warn: 3.2, soft: true,
    about: 'Easy. A head start and a slower AI.' },
  assistant: { name: 'Assistant Professor', civ2: 'Prince', aiCost: 1.0, aggr: 1.0, safeUntil: 0, pack: true, size: 2, faculty: 0, cash: 0, content: 0, barb: 1, ivy: 1, warn: 2.1, soft: false,
    about: 'Normal. Everyone plays by the same rules.' },
  associate: { name: 'Associate Professor', civ2: 'King', aiCost: 0.85, aggr: 1.1, safeUntil: 0, pack: true, size: 2, faculty: 0, cash: 0, content: 0, barb: 1, ivy: 1, warn: 2.1, soft: false,
    about: 'Hard. The AI builds and researches faster than you.' },
  full:      { name: 'Full Professor', civ2: 'Emperor', aiCost: 0.7, aggr: 1.25, safeUntil: 0, pack: true, size: 2, faculty: 0, cash: 0, content: -1, barb: 1.3, ivy: 1, warn: 2.1, soft: false,
    about: 'Very hard. A fast, aggressive AI and restless students.' },
  endowed:   { name: 'Endowed Chair', civ2: 'Deity', aiCost: 0.6, aggr: 1.4, safeUntil: 0, pack: true, size: 2, faculty: 0, cash: 0, content: -1, barb: 1.6, ivy: 1, warn: 2.1, soft: false,
    about: 'Hardest. The AI pays 60% of what you do and gangs up early.' }
};
export const LEVEL_ORDER = ['adjunct', 'lecturer', 'assistant', 'associate', 'full', 'endowed'];

// Fictional colleges from movies, TV and books, placed as named Independent Colleges: [name, source, u, v].
export const MEDIA_COLLEGES = [
  ['Hudson University', 'Law & Order', 68.2, 19.3],
  ['Big State University', "Spike Lee's He Got Game (1998)", 38.6, 34.2],
  ['Faber College', 'Animal House (1978)', 13.9, 12.4],
  ['Greendale Community College', 'Community (2009–2015)', 33.4, 22.4],
  ['Adams College', 'Revenge of the Nerds (1984)', 24.4, 33.5],
  ['Pacific Tech', 'Real Genius (1985)', 15.9, 28.7],
  ['Miskatonic University', "H. P. Lovecraft's stories", 71.5, 14.5],
  ['Hillman College', 'A Different World (1987–1993)', 65.0, 25.6],
  ['Huxley College', 'the Marx Brothers\' Horse Feathers (1932)', 64.2, 21.3],
  ['Moo University', "Jane Smiley's novel Moo (1995)", 47.9, 21.4],
  ['Springfield University', 'The Simpsons', 50.3, 22.4],
  ['Blue Mountain State', 'Blue Mountain State (2010–2011)', 28.6, 16.4],
  ['Bob\'s College of Knowledge', 'an old schoolyard joke', 41.4, 25.2]
];

// ----- the endowment -----
// Market return per turn (two years) for a fully invested endowment, by the turn's starting year.
export const MARKET = [[1946, 0.06], [1972, -0.10], [1974, 0.08], [1986, 0.03], [1988, 0.08], [2000, -0.07], [2004, 0.08], [2008, -0.22], [2010, 0.08], [2020, 0.16], [2022, -0.05], [2024, 0.06]];
export const marketAt = y => [...MARKET].reverse().find(m => y >= m[0])[1];
// Private systems pay the federal endowment tax (2018 on); public ones never do.
export const PRIVATE_SYSTEMS = ['ivy', 'ivyplus', 'catholic'];
export const PUBLIC_SYSTEMS = ['landgrant', 'directional', 'uc', 'cc', 'hbcu', 'tech']; // the ones state budgets pay for
// Game dollars are about 1/100 of real ones; the real per-student thresholds ($500k, $750k, $2M) are scaled down and squeezed so the richest systems land in the top tier as Harvard does.
export const ENDOW_TAX = { start: 2018, raise: 2026, tiers: [[10000, 0.08], [7500, 0.04], [5000, 0.014]], minStudents2018: 500, minStudents2026: 3000 };

const HUT_NAMES = ['Bellwether College', 'Mount Hollis College', 'Saint Brendan Academy', 'Fenwick College', 'Cedar Crest Seminary', 'Linden Hall College', 'Harrowgate Institute', 'Willowmere College'];

export function createGame(world, opts = {}) {
  const map = world.map;
  const H = p => world.hexOf(...p);
  const state = {
    v: 1, year: 1946, turn: 1, nextId: 1, player: PLAYABLE.includes(opts.civ) ? opts.civ : 'directional', startYear: opts.startYear || 1946, level: LEVELS[opts.level] ? opts.level : 'adjunct',
    civs: {}, campuses: [], units: [], roads: [], landscaped: [], huts: [], fog: [], log: [], seenEvents: [], wonders: {}, ruins: [], flags: {}, over: null, won: [], stats: { battles: 0, battlesWon: 0, takeovers: 0, trained: {}, bestRank: null, peakEndowment: 0, peakCampuses: 0 }, debt: 0, debtCrisis: 0, rankings: { national: [], global: [] }
  };
  const newCiv = id => {
    const money = { ivy: 2.0, uc: 0.8, landgrant: 0.6 }, pres = { ivy: 8, catholic: 3, hbcu: 2, landgrant: 2 };
    state.civs[id] = { id, ai: id !== state.player, treasury: money[id] ?? 0.3, prestige: pres[id] ?? 1, named: 0,
      techs: [], research: null, rp: 0, budget: { tuition: 50, aid: 10, research: 40, payout: id === 'ivy' ? 3 : id === 'cc' ? 5 : 4 },
      gov: id === 'ivy' || id === 'ff' ? 'board' : 'founder', interim: 0, rankPolicy: id === 'ff' ? 'fudge' : 'honest', rankBan: 0, rankStreak: 0 };
  };
  // Which systems are in this game: yours, the Ivy League, the Community Colleges and others at random, 8 in all.
  // (Ivy Plus is created when its first campus appears, so it doesn't count as closed before then.)
  if (!opts.saved) {
    const P = state.player, chosen = [P, ...['ivy', 'cc'].filter(id => id !== P)];
    const pool = PLAYABLE.filter(id => !chosen.includes(id));
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    const rivals = Array.isArray(opts.rivals) ? opts.rivals.filter(id => PLAYABLE.includes(id) && !chosen.includes(id)) : pool;
    rivals.slice(0, SYSTEMS_PER_GAME - chosen.length).forEach(id => chosen.push(id));
    state.systems = chosen;
    chosen.forEach(newCiv);
  }
  const L = () => LEVELS[state.level] || LEVELS.assistant;
  renameSystems(opts.saved ? opts.saved.year : 1946);
  const isAI = civ => civ !== state.player && civ !== 'barb';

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
  // The long form behind a Tech Institutes acronym (MIT → Monongahela Institute of Technology); null when the name is already spelled out.
  function longName(cp) {
    if (!cp.base || cp.civ !== 'tech') return null;
    const long = `${cp.base} Institute of Technology`;
    return cp.name !== long && !cp.name.includes(cp.base) ? long : null;
  }
  function fullName(cp) {
    if (!cp.base) return cp.name;
    const c = state.civs[cp.civ];
    // Land-Grant: the first campus becomes The Flagship once designated
    if (cp.civ === 'landgrant' && c.techs.includes('flagship') && cp.id === c.capital) return `${cp.base} Flagship University`;
    const acr = cp.base.split(/[\s-]+/).map(w => w[0]).join('').toUpperCase() + 'IT';
    const row = stageRow(cp.civ, state.year, c.techs);
    if (cp.base.includes('{S}')) return cp.base.replace('{S}', row[1]); // The Catholic Academy → College → University
    return row[2].replace('{b}', cp.base).replace('{acr}', acr);
  }
  // When a campus changes hands: rename it in the new owner's style, or keep its name if the style is just the base.
  function rehome(cp, civId) {
    // Directional Us renames everything it takes by compass direction; everyone else keeps the old name, as real mergers mostly do.
    if (civId === 'directional') { cp.base = directionalBase(cp.hex); cp.name = fullName(cp); return; }
    cp.base = null;
  }
  // Campus names never repeat: after the list runs out, new names mix the words of the old ones
  // ("The Nittany Buckeyes", "Cedar Ridge"), then add a place word ("Ravenscroft Glen").
  // latitude/longitude → map u,v (fitted to the map's metros; within about a hex across the continent)
  const LL_U = [232.182541, 1.989135, -1.800442, -0.017826, 0.000458, 0.001026], LL_V = [31.205951, -1.22299, -1.812213, -0.000573, -0.00642, 0.002442];
  const llToUV = (lat, lon) => { const t = [1, lon, lat, lon * lat, lon * lon, lat * lat]; return [t.reduce((a, x, i) => a + x * LL_U[i], 0), t.reduce((a, x, i) => a + x * LL_V[i], 0)]; };
  // the unused name whose real place is nearest this hex (Bay Area in the north, Temecula in the south…)
  function nearestName(names, places, hex, used) {
    if (!places || !hex) return null;
    const [u, v] = world.uv(...hex); let best = null, bd = Infinity;
    names.forEach(n => { const p = places[n.replace(/ Beach$/, '')]; if (!p || used.has(n)) return; const [pu, pv] = llToUV(...p); const d = Math.hypot(pu - u, pv - v); if (d < bd) { bd = d; best = n; } });
    return best;
  }
  function nextCampusName(civ, hex) {
    const list = CIVS[civ].campusNames, c = state.civs[civ];
    const used = new Set(state.campuses.map(x => x.base).concat(state.usedNames || []));
    const take = n => { (state.usedNames = state.usedNames || []).push(n); return n; };
    const places = CIVS[civ].namePlaces;
    { const n = nearestName(list, places, hex, used); if (n) return take(n); }
    while (c.named < list.length) { const n = list[c.named++]; if (!used.has(n)) return take(n); }
    const then = CIVS[civ].namesThen;
    if (then === 'beach') { const n = nearestName(list.map(x => x + ' Beach'), places, hex, used); if (n) return take(n); }
    if (then === 'beach') for (const n0 of list) { const n = n0 + ' Beach'; if (!used.has(n)) return take(n); } // Barstow Beach, Needles Beach…
    if (then === 'catholic') { // mix the saints, the places and the titles: St. Brendan of the Prairie, Our Lady of the Lakes, The Catholic College of the Prairie
      const saints = ['Brendan', 'Expeditus', 'Isidore', 'Cuthbert', 'Scholastica'], places = ['the Prairie', 'the Lakes'];
      const mix = [...places.flatMap(p => [`Our Lady of ${p}`, `Holy {S} of ${p}`, `The Catholic {S} of ${p}`]), ...saints.flatMap(x => places.map(p => `St. ${x} of ${p}`))];
      for (const n of mix) if (!used.has(n)) return take(n);
    }
    const words = list.map(n => n.split(' '));
    if (then !== 'place') for (let i = 0; i < list.length; i++) for (let j = 0; j < list.length; j++) {
      if (i === j || words[i].length < 2 || words[j].length < 2) continue;
      const n = [...words[i].slice(0, -1), words[j][words[j].length - 1]].join(' ');
      if (!used.has(n) && !list.includes(n)) return take(n);
    }
    const PLACE = ['Glen', 'Heights', 'Park', 'Commons', 'Point', 'Crossing', 'Springs', 'Landing', 'Meadows', 'Bluff'];
    for (const p of PLACE) for (const n0 of list) { const n = `${n0} ${p}`; if (!used.has(n)) return take(n); }
    return take(`${list[0]} ${state.nextId}`);
  }
  const addCampus = (civ, hex, size = 1, fixedName) => {
    const c = state.civs[civ];
    let base = null;
    if (!fixedName) base = civ === 'directional' ? directionalBase(hex) : nextCampusName(civ, hex);
    const cp = { id: state.nextId++, civ, base, name: fixedName || '', hex, size, growth: 0, store: 0, build: 'u:recruiter', buildings: [], founded: state.year, drained: {}, distress: 0, integrate: 0 };
    cp.build = INDEPENDENT.includes(civ) ? 'u:adjuncts' : 'b:library';
    cp.name = fixedName || fullName(cp);
    state.campuses.push(cp);
    return cp;
  };
  const addUnit = (civ, type, hex) => {
    const u = { id: state.nextId++, civ, type, hex, moves: unitDef(type).moves * 3, path: null, task: null, taskLeft: 0, sentry: false };
    state.units.push(u);
    return u;
  };

  let home;
  if (opts.saved) {
    Object.assign(state, opts.saved);
    if (!LEVELS[state.level]) state.level = 'assistant'; // games saved before levels existed
    if (!state.diplo) { state.diplo = {}; Object.keys(state.civs).forEach(id => { if (id !== state.player && !['barb', ...INDEPENDENT].includes(id)) state.diplo[id] = { met: true, status: 'competition', since: state.year, attitude: 0, lastTalk: state.year, ceaseLeft: 0, demanded: 0 }; }); } // games saved before diplomacy
    state.systems = state.systems || Object.keys(state.civs).filter(id => !INDEPENDENT.includes(id)); // games saved before random rivals
    state.stats = state.stats || { battles: 0, battlesWon: 0, takeovers: 0, trained: {}, bestRank: null, peakEndowment: 0, peakCampuses: 0 };
    state.landscaped = state.landscaped || [];
    state.wonders = state.wonders || {}; state.ruins = state.ruins || []; state.flags = state.flags || {}; state.won = state.won || [];
    state.debt = state.debt || 0; state.debtCrisis = state.debtCrisis || 0; state.rankings = state.rankings || { national: [], global: [] };
    Object.values(state.civs).forEach(c => { c.gov = c.gov || 'founder'; c.interim = c.interim || 0; c.rankPolicy = c.rankPolicy || 'honest'; c.rankBan = c.rankBan || 0; c.rankStreak = c.rankStreak || 0; });
    Object.values(state.civs).forEach(c => { c.techs = c.techs || []; c.rp = c.rp || 0; c.budget = c.budget || { tuition: 50, aid: 10, research: 40 }; if (c.budget.payout === undefined) c.budget.payout = 4; if (c.research === undefined) c.research = null; });
    state.campuses.forEach(cp => { cp.buildings = cp.buildings || []; if (cp.build && !cp.build.includes(':')) cp.build = 'u:' + cp.build; });
  } else {
    const toLand = h => {
      if (!world.isWater(...h)) return h;
      let best = null, bd = Infinity;
      for (let r = h[1] - 3; r <= h[1] + 3; r++) for (let c = h[0] - 3; c <= h[0] + 3; c++)
        if (world.inside(c, r) && !world.isWater(c, r) && world.distHex(h, [c, r]) < bd) { bd = world.distHex(h, [c, r]); best = [c, r]; }
      return best;
    };
    const lv = L(), P = state.player;
    const toHex = uv => { const h = H(uv); return h ? toLand(h) : null; };
    // each civ's starting campuses
    const starts = {
      directional: [[...map.places.playerStart, 2]],
      ivy: [[...map.places.ivyStart, 4]],
      cc: [[...map.places.ccStart1, 1], [...map.places.ccStart2, 1], [...map.places.ccStart3, 1]],
      ff: [[...map.places.ffStart, 2], [51.8, 31.2, 2]], // two flagships in the same conference
      ...START_SPOTS
    };
    if (P !== 'ivy' && state.civs.ivy) { state.civs.ivy.treasury *= lv.ivy; state.civs.ivy.prestige *= lv.ivy; }
    state.systems.forEach(id => {
      starts[id].forEach(([u, v, size], i) => {
        const hex = toHex([u, v]); if (!hex) return;
        const cp = addCampus(id, hex, id === P && i === 0 ? Math.max(size, lv.size) : size);
        if (i === 0) state.civs[id].capital = cp.id;
        if (id === 'ivy') cp.buildings.push('library', 'alumnihall');
        else if (i === 0) cp.buildings.push('library');
        if (id !== P || i > 0) addUnit(id, id === 'ivy' || id === 'darkacademia' ? 'faculty' : 'adjuncts', cp.hex);
      });
    });
    home = state.campuses.find(c => c.civ === P);
    state.civs[P].treasury += lv.cash;
    for (let i = 0; i < lv.faculty; i++) addUnit(P, 'faculty', home.hex).sentry = true;
    addUnit(P, 'committee', home.hex);
    addUnit(P, 'recruiter', home.hex);
    addUnit(P, 'adjuncts', home.hex);
    state.huts = map.huts.map(H).filter(Boolean).map(toLand).filter(Boolean).map(h => [h[0], h[1]]);
    MEDIA_COLLEGES.forEach(([name, source, u, v]) => {
      const raw = H([u, v]); const h = raw && toLand(raw); if (!h) return;
      if (state.campuses.some(c => world.distHex(c.hex, h) < 2)) return;
      state.huts = state.huts.filter(x => x[2] || world.distHex(x, h) > 3);
      state.huts.push([h[0], h[1], name, source]);
    });
    state.fog = Array.from({ length: world.rows }, () => new Array(world.cols).fill(0));
    for (let r = 0; r < world.rows; r++) for (let c = 0; c < world.cols; c++)
      if (world.distHex(home.hex, [c, r]) <= 5.5) state.fog[r][c] = 1;
  }

  // ----- roads and interstates -----
  const roadSet = new Set(state.roads.map(([c, r]) => c + ',' + r));
  // Interstates are chains of hexes: each link joins two neighboring hexes, and movement and drawing both follow the links.
  const interstateSet = new Set(), interstateEdges = new Set(), interstateLinks = [];
  const edgeKey = (a, b) => a[0] + ',' + a[1] + '|' + b[0] + ',' + b[1];
  const isNeighbor = (a, b) => world.neighbors(...a).some(n => n[0] === b[0] && n[1] === b[1]);
  const link = (a, b) => { if (interstateEdges.has(edgeKey(a, b))) return; interstateEdges.add(edgeKey(a, b)); interstateEdges.add(edgeKey(b, a)); interstateLinks.push([a, b]); };
  Object.values(map.interstates).forEach(pts => {
    // 1. hexes under the highway's line, split into chains wherever it crosses water
    const chains = []; let chain = [];
    for (let i = 1; i < pts.length; i++) {
      const [u0, v0] = pts[i - 1], [u1, v1] = pts[i], n = Math.ceil(Math.hypot(u1 - u0, v1 - v0) * 3);
      for (let k = 0; k <= n; k++) {
        const h = world.hexOf(u0 + (u1 - u0) * k / n, v0 + (v1 - v0) * k / n);
        if (!h || world.isWater(...h)) { if (chain.length) chains.push(chain); chain = []; continue; }
        const last = chain[chain.length - 1];
        if (last && h[0] === last[0] && h[1] === last[1]) continue;
        if (last && !isNeighbor(last, h)) { // fill any gap by stepping hex to hex
          let cur = last, guard = 0;
          while (!isNeighbor(cur, h) && guard++ < 6) {
            const nx = world.neighbors(...cur).filter(q => !world.isWater(...q)).sort((a, b) => world.distHex(a, h) - world.distHex(b, h))[0];
            if (!nx) break; chain.push(nx); cur = nx;
          }
        }
        chain.push(h);
      }
    }
    if (chain.length) chains.push(chain);
    // 2. straighten: drop any hex whose two neighbors in the chain already touch (removes zigzag teeth)
    chains.forEach(c => {
      let changed = true;
      while (changed) {
        changed = false;
        for (let i = 1; i < c.length - 1; i++) if (isNeighbor(c[i - 1], c[i + 1])) { c.splice(i, 1); changed = true; break; }
      }
      c.forEach((h, i) => { interstateSet.add(h.join(',')); if (i) link(c[i - 1], h); });
    });
  });
  const interstatesOpen = () => state.year >= 1956;
  const hasRoad = (c, r) => roadSet.has(c + ',' + r) || (state.year >= 1956 && interstateSet.has(c + ',' + r)) || !!campusAt(c, r);
  // landscaped tiles (Groundskeepers): +1 Students when worked
  const landSet = new Set((state.landscaped || []).map(([c, r]) => c + ',' + r));
  const isLandscaped = (c, r) => landSet.has(c + ',' + r);
  const addLandscape = (c, r) => { const k = c + ',' + r; if (!landSet.has(k)) { landSet.add(k); state.landscaped.push([c, r]); } };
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
  // summed effects of a civ's techs that have an fx block (see rules.js)
  function fx(civ, key) {
    const c = state.civs[civ]; if (!c) return 0;
    let v = 0; c.techs.forEach(id => { const t = techById(id); if (t && t.fx && typeof t.fx[key] === 'number') v += t.fx[key]; });
    return v;
  }
  function fxMult(civ, key) {
    const c = state.civs[civ]; if (!c) return 1;
    let v = 1; c.techs.forEach(id => { const t = techById(id); if (t && t.fx && typeof t.fx[key] === 'number') v *= t.fx[key]; });
    return v;
  }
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
    if ((cp.civ === 'catholic' || cp.civ === 'protestant') && !knows(cp.civ, 'football')) cap = Math.min(cap, 16); // no football, no growth past 16
    if (cp.civ === 'darkacademia') cap = Math.min(cap, 16); // small on purpose, always
    if ((cp.civ === 'online' || cp.civ === 'megau') && state.year >= 2000) cap = 99; // a server farm instead of a size cap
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
    if (landSet.has(c + ',' + r)) y.s += 1; // curb appeal
    if (state.year < 1956 && (d === 'S' || d === 'C')) y.s += 1; // GI Bill boom
    if (state.flags.cliff && (d === 'S' || d === 'C')) { const [u, v] = world.uv(c, r); if (u >= 40 && v <= 21) y.s = Math.max(0, y.s - 1); } // the enrollment cliff hits the Northeast and Midwest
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
    { const pretty = cp._worked.filter(h => landSet.has(h[0] + ',' + h[1])).length; if (pretty > LANDSCAPE_CAP) t.s -= pretty - LANDSCAPE_CAP; } // flowers only help so much: 2 landscaped tiles per campus count
    effectsOf(cp).forEach(e => { t.s += e.s || 0; t.g += e.g || 0; t.d += e.d || 0; t.research += e.research || 0; t.prestige += e.prestige || 0; });
    const civ = cp.civ;
    if (knows(civ, 'bridges')) t.s += 1;
    if (knows(civ, 'coeducation')) t.s += 1;
    if (knows(civ, 'affirmative') && !state.flags.sffa) t.s += 1; // ends with the 2023 ruling
    if (knows(civ, 'adultlearners')) t.s += 2;
    if (knows(civ, 'ndea')) { t.research += 1; if (cp.buildings.includes('science')) t.s += 1; }
    if (knows(civ, 'promise')) t.s += 2;
    if (state.flags.nil && cp.buildings.includes('stadium')) t.g += 2;
    if (state.flags.tvrights && cp.buildings.includes('stadium')) t.d += 1;
    if (civ === 'protestant' && cp.buildings.includes('gradschool')) { t.d -= 2; t.prestige -= 1; } // mission drift: the denomination and its donors object // TV and NIL money (more upkeep is in the economy)
    if ((civ === 'online' || civ === 'megau') && state.year >= 2000) t.s += 4 + cp.size * 4; // online students need no dorms, dining halls or nearby towns, and come from everywhere
    if (civ === 'forprofit' && state.year >= 1982 && state.year < 2016) t.s += 3; // federal aid floods in until the crackdown
    t.s += fx(civ, 'sAll'); t.g += fx(civ, 'gAll'); t.d += fx(civ, 'dAll'); t.research += fx(civ, 'researchAll');
    if (cp.buildings.includes('stadium')) t.d += fx(civ, 'stadiumD');
    Object.entries(WONDERS).forEach(([id, w]) => { // Wonders that help every campus of their owner
      const e = w.effects; if (!(e.sAll || e.gAll || e.dAll || e.researchAll) || !ownsWonder(civ, id)) return;
      t.s += e.sAll || 0; t.g += e.gAll || 0; t.d += e.dAll || 0; t.research += e.researchAll || 0;
    });
    if (campusType(cp) === 'College Town') t.prestige += 0.5;
    if (state.flags.intl && (cp.buildings.includes('intlcenter') || world.neighbors(...cp.hex).some(h => world.isWater(...h) && world.phys(...h) === '.'))) t.s += 1;
    if (cp.integrate > 0) t.g = Math.floor(t.g / 2);
    const cut = state.flags.stateCut; // state disinvestment: public systems lose Funding for a while
    if (cut && PUBLIC_SYSTEMS.includes(civ) && state.year < cut.until) t.g = Math.max(0, Math.round(t.g * (1 - cut.pct)));
    if (state.flags.researchCut && state.year < state.flags.researchCut.until) t.research = Math.floor(t.research * state.flags.researchCut.keep);
    return t;
  }

  // ----- campus mood: unrest and Homecoming (Civ II's happiness) -----
  const CONTENT_FROM = { recwall: 2, culture: 1, stadium: 2, finaid: 1, luxapts: 1, 'w:lazyriver': 3, 'w:gothicquad': 1 };
  function moodOf(cp) {
    const c = state.civs[cp.civ], g = GOVS[c.gov] || GOVS.founder;
    let content = 4 + Math.floor(c.budget.aid / 10) + Math.floor(c.prestige / 40) + (g.content || 0);
    cp.buildings.forEach(b => { content += CONTENT_FROM[b] || 0; });
    if (state.year >= 1964 && state.year < 1976) content -= 1; // campus protest years
    if (state.year >= 2024 && state.year < 2028) content -= 1; // the 2024 encampments
    if ((cp.backlashUntil || 0) > state.year) content -= 2; // town-gown anger after Urban Renewal
    if ((cp.unrestUntil || 0) > state.year) content -= 3; // a strike or occupation at this campus
    if (state.debtCrisis > 0) content -= 1;
    if (cp.civ === state.player) content += L().content;
    const unhappy = Math.max(0, cp.size - content);
    const protest = unhappy >= 3;
    const homecoming = !protest && unhappy === 0 && cp.size >= 3 && c.budget.aid >= 20;
    return { content, unhappy, protest, homecoming };
  }

  // ----- production options -----
  const costOf = (civ, base) => Math.round(base * (knows(civ, 'genai') ? 0.85 : 1));
  // things a system will not build or hire, for its own (funny) reasons; shown greyed out in the campus picker
  const NOT_FOR = {
    online: { 'u:faculty': 'The Online Systems don\'t do tenure. Courses are taught by whoever is logged in.', 'b:quonset': 'No dorms. The students live wherever their Wi-Fi is.', 'b:tower': 'No dorms. The students live wherever their Wi-Fi is.', 'b:stadium': 'The team plays esports in a Discord server.', 'b:parking': 'Nobody drives here. Nobody comes here.', 'b:recwall': 'The rec center is a fitness app with a 7-day free trial.' },
    forprofit: { 'u:faculty': 'The For-Profits don\'t do tenure. Faculty are "learning facilitators" on one-term contracts.', 'b:stadium': 'Shareholders vetoed the football team.' },
    darkacademia: { 'b:gradschool': 'Dark Academia is for undergraduates: candlelit seminars, no MBAs.', 'b:online': 'Dark Academia refuses to teach anything over Zoom.', 'b:parking': 'Bicycles and long, brooding walks only.', 'b:stadium': 'Sports? There is a rowing club and a croquet lawn.', 'b:tower': 'Brutalism is beneath us.' },
    catholic: { 'b:gradschool': 'The Catholic Colleges keep to the undergraduate liberal arts.' },
    megau: { 'u:faculty': 'Online Whale U doesn\'t do tenure.' }
  };
  const notFor = (civ, key) => (NOT_FOR[civ] || {})[key] || null;
  // Advancements that make no sense for a system (shown greyed out in the Provost's list, like the campus screen's "Not for")
  const TECH_NOT_FOR = {
    darkacademia: { tvcontracts: 'Sports? There is a rowing club and a croquet lawn.' },
    online: { tvcontracts: 'The team plays esports in a Discord server.' },
    forprofit: { tvcontracts: 'Shareholders vetoed the football team.' },
    megau: { tvcontracts: 'The team plays esports in a Discord server.' }
  };
  const barredTechs = civ => TECHS.filter(t => (TECH_NOT_FOR[civ] || {})[t.id] && !state.civs[civ].techs.includes(t.id) && state.year >= t.year).map(t => ({ ...t, why: TECH_NOT_FOR[civ][t.id] }));
  function barredOptions(cp) { return Object.entries(NOT_FOR[cp.civ] || {}).map(([key, why]) => ({ key, why, name: key.startsWith('u:') ? UNITS[key.slice(2)].name : BUILDINGS[key.slice(2)].name, kind: key.startsWith('u:') ? 'unit' : 'building' })).filter(o => !(o.kind === 'building' && cp.buildings.includes(o.key.slice(2)))); }
  function buildOptions(cp) {
    const civ = cp.civ, out = [];
    if (INDEPENDENT.includes(civ)) Object.entries(UNITS).forEach(([id, u]) => { if ((u.year && state.year < u.year) || notFor(civ, 'u:' + id)) return; out.push({ key: 'u:' + id, kind: 'unit', name: u.name, cost: u.cost, about: `Recruitment Power ${u.attack} · Retention Power ${u.defense} · Moves ${u.moves}. ${u.about}` }); });
    Object.entries(BUILDINGS).forEach(([id, b]) => {
      if (cp.buildings.includes(id) || notFor(civ, 'b:' + id)) return;
      if (b.tech && !knows(civ, b.tech)) return;
      if (b.year && state.year < b.year) return;
      if (b.needs && !b.needs.every(n => cp.buildings.includes(n))) return;
      if (b.notUrban && campusType(cp) === 'Urban Campus') return;
      if (b.needsCity && !area(cp).some(h => world.devAt(...h) === 'C')) return;
      if (b.minSize && cp.size < b.minSize) return;
      out.push({ key: 'b:' + id, kind: 'building', name: b.name, cost: costOf(civ, b.cost), upkeep: b.upkeep, about: b.about });
    });
    Object.entries(WONDERS).forEach(([id, w]) => {
      if (state.wonders[id]) return;
      if (w.civ && w.civ !== civ) return; // another system's own Wonder
      if (w.tech && !knows(civ, w.tech)) return;
      if (w.year && state.year < w.year) return;
      out.push({ key: 'w:' + id, kind: 'wonder', name: w.name, cost: costOf(civ, w.cost), about: w.about });
    });
    out.push({ key: 'c:campaign', kind: 'campaign', name: 'Capital Campaign', cost: 0, about: 'Nothing worth building? Each turn this campus sends its Funding to the endowment ($0.01M per Funding).' });
    return out;
  }
  // The next capital project to build, for new and captured campuses and when one finishes.
  const firstProject = cp => { const o = buildOptions(cp).find(o => o.kind === 'building'); return o ? o.key : 'c:campaign'; };

  // ----- Personnel: units are hired with endowment money, one hire per campus per turn -----
  const hireCost = (civ, type) => +(UNITS[type].cost * 0.015 * (isAI(civ) ? L().aiCost : 1)).toFixed(2);
  function personnelOptions(cp) {
    return Object.entries(UNITS).filter(([id, u]) => !(u.year && state.year < u.year) && !notFor(cp.civ, 'u:' + id)).map(([id, u]) => ({ id, name: u.name, cost: hireCost(cp.civ, id), about: u.about, unit: u }));
  }
  function canHire(cp, type) {
    const u = UNITS[type], civ = state.civs[cp.civ];
    if (!u || (u.year && state.year < u.year)) return { ok: false, why: 'Not available yet.' };
    if (notFor(cp.civ, 'u:' + type)) return { ok: false, why: notFor(cp.civ, 'u:' + type) };
    if (cp.hired === state.turn) return { ok: false, why: `${cp.name} has already hired someone this turn.` };
    if (u.costsSize && cp.size <= 1) return { ok: false, why: `${cp.name} needs size 2 to send out a Founding Committee.` };
    const cost = hireCost(cp.civ, type);
    if (civ.treasury < cost) return { ok: false, why: `Costs $${cost.toFixed(2)}M; your endowment has $${civ.treasury.toFixed(2)}M.` };
    return { ok: true, cost };
  }
  function hire(cp, type) {
    const chk = canHire(cp, type); if (!chk.ok) return chk;
    const civ = state.civs[cp.civ];
    civ.treasury = +(civ.treasury - chk.cost).toFixed(2); cp.hired = state.turn; cp.hiredType = type;
    if (UNITS[type].costsSize) cp.size--;
    cp.pendingHire = type; // HR paperwork: they start next turn
    if (cp.civ === state.player) state.stats.trained[type] = (state.stats.trained[type] || 0) + 1;
    return { ok: true, pending: true, type, cost: chk.cost };
  }

  // ----- Campus Security: every campus defends itself, even with no units on it -----
  // Grows with size and improvements; each failed attack this turn wears it down (like Shaken).
  function campusSecurity(cp) {
    const blds = cp.buildings.filter(b => !b.startsWith('w:')).length;
    const base = 2 + cp.size * 0.3 + Math.min(2, blds * 0.25) + (INDEPENDENT.includes(cp.civ) ? 1 : 0);
    return +(base * Math.max(0.4, 1 - 0.2 * (cp._secHits || 0))).toFixed(1);
  }
  function buildInfo(cp) {
    if (cp.build.startsWith('b:') && cp.buildings.includes(cp.build.slice(2))) cp.build = firstProject(cp); // already built
    const [kind, id] = cp.build.split(':');
    const m = isAI(cp.civ) ? L().aiCost : 1;
    if (kind === 'c') return { kind: 'campaign', name: 'Capital Campaign', cost: 0 };
    if (kind === 'u') return { kind: 'unit', name: UNITS[id].name, cost: Math.round(UNITS[id].cost * m) };
    if (kind === 'b') return { kind: 'building', name: BUILDINGS[id].name, cost: Math.round(costOf(cp.civ, BUILDINGS[id].cost) * m) };
    return { kind: 'wonder', name: WONDERS[id].name, cost: Math.round(costOf(cp.civ, WONDERS[id].cost) * m) };
  }
  const buyPrice = cp => { const b = buildInfo(cp); if (b.kind === 'campaign') return 0; const left = Math.max(0, b.cost - cp.store); return +(left * (b.kind === 'wonder' ? 0.04 : 0.02)).toFixed(2); };
  function sellBuilding(cp, id) {
    const b = BUILDINGS[id]; if (!b) return 0;
    if (b.noSell) return { blocked: `The ${b.name} is on a 40-year lease with the developer. It can't be sold.` };
    const v = senateVote(cp.civ, `selling the ${b.name}`); if (!v.ok) return { blocked: v.why };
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
      cp.buildings.forEach(b => { if (!b.startsWith('w:')) upkeep += BUILDINGS[b].upkeep + (b === 'stadium' && state.flags.revshare ? 0.1 : 0); else { const e = WONDERS[b.slice(2)].effects; prestige += e.prestige || 0; dFlat += e.dFlat || 0; } });
      if (cp.buildings.includes('investment')) interest = 1;
      return { cp, y, rev: r };
    });
    if (knows(civ, 'greatbooks')) prestige += 1;
    if (knows(civ, 'affirmative') && !state.flags.sffa) prestige += 1;
    if (knows(civ, 'testoptional')) prestige += 2;
    if (knows(civ, 'hedgefund')) dFlat += 1;
    prestige += fx(civ, 'prestige'); dFlat += fx(civ, 'dFlat');
    if (civ === 'darkacademia') prestige += 0.5; // proudly never a "University"
    // Saturday TV: every Football Factory stadium is a national billboard
    if (civ === 'ff') cps.forEach(cp => { if (cp.size >= 5) prestige += 1; if (cp.buildings.includes('stadium')) prestige += 2; }); // game day: every big campus is on TV, and stadiums most of all
    // research missions: federal grants make the Land-Grants' and Tech Institutes' labs their reputation
    if (civ === 'landgrant' || civ === 'tech') cps.forEach(cp => { if (cp.buildings.includes('science')) prestige += 2; if (civ === 'landgrant' && cp.buildings.includes('techtransfer')) prestige += 1; });
    const units = state.units.filter(u => u.civ === civ).length;
    const g = GOVS[c.gov] || GOVS.founder;
    const payroll = Math.max(0, units - cps.length) * 0.05;
    upkeep *= g.upkeep;
    if (state.year >= 1983 && c.rankPolicy !== 'boycott') upkeep += cps.length * 0.02;
    if (c.rankPolicy === 'boycott' && state.year >= 1983) prestige += 0.5;
    prestige += g.prestige;
    const b = c.budget;
    let tuition = rev * b.tuition / 100 * 0.1 * (state.flags.loans ? 1.3 : 1) * (state.debtCrisis > 0 ? (civ === state.player && L().soft ? 0.85 : 0.7) : 1) * fxMult(civ, 'tuition');
    let rp = (rev * b.research / 100 * 1.5 + grants * 0.25 + research) * g.research / (isAI(civ) ? L().aiCost : 1);
    if (c.interim > 0) { rp = 0; tuition *= 0.5; }
    const govDonations = perCampus.reduce((a, p) => a + p.y.d * 0.1 * (g.donations - 1), 0);
    // the endowment: market returns (less any endowment tax), and the payout that funds campuses as Funding
    const end = endowmentOf(civ, !!interest);
    const income = tuition + dFlat + govDonations + end.returns - end.tax - end.payout - upkeep - payroll;
    const totalSize = cps.reduce((a, x) => a + x.size, 0) || 1;
    perCampus.forEach(p => { p.payoutG = Math.round(end.payoutGrants * p.cp.size / totalSize); });
    return { endowment: end, perCampus, rev, grants, rp, prestige, upkeep, payroll, tuition, income, aidShare: b.aid / 100,
      enrollment: cps.reduce((a, x) => a + x.size * 250, 0), campuses: cps.length, treasury: c.treasury, prestigeTotal: c.prestige };
  }
  // returns on the endowment this turn, the tax on them and the payout (spending rule)
  function endowmentOf(civ, office) {
    const c = state.civs[civ], cps = state.campuses.filter(x => x.civ === civ);
    const market = marketAt(state.year);
    // before the Endowment Model it sits in bonds and savings: small, steady returns
    let rate = knows(civ, 'endowment') ? market : 0.025 + market * 0.25;
    if (knows(civ, 'endowment') && office) rate *= 1.5; // the Investment Office goes into alternatives: bigger swings both ways
    const returns = c.treasury * rate;
    const taxRate = endowmentTaxRate(civ, cps);
    const tax = returns > 0 ? returns * taxRate : 0;
    const payoutPct = c.budget.payout ?? 4;
    const payout = c.treasury * payoutPct / 100;
    return { market, rate, returns, taxRate, tax, payoutPct, payout, payoutGrants: payout * 12 };
  }
  function endowmentTaxRate(civ, cps = state.campuses.filter(x => x.civ === civ)) {
    if (!PRIVATE_SYSTEMS.includes(civ) || state.year < ENDOW_TAX.start) return 0;
    const students = cps.reduce((a, x) => a + x.size * 250, 0); if (!students) return 0;
    const perStudent = state.civs[civ].treasury * 1e6 / students;
    if (state.year < ENDOW_TAX.raise) return students >= ENDOW_TAX.minStudents2018 && perStudent >= 5000 ? 0.014 : 0;
    if (students < ENDOW_TAX.minStudents2026) return 0;
    const tier = ENDOW_TAX.tiers.find(([min]) => perStudent >= min);
    return tier ? tier[1] : 0;
  }
  const civSummary = civ => { const e = civEconomy(civ); return { endowment: e.endowment, campuses: e.campuses, enrollment: e.enrollment, grants: e.grants, income: e.income, payroll: e.payroll, upkeep: e.upkeep, treasury: e.treasury, prestige: Math.floor(e.prestigeTotal), rp: e.rp, prestigeRate: e.prestige, rev: e.rev }; };

  // ----- research -----
  function availableTechs(civ) {
    const c = state.civs[civ];
    return TECHS.filter(t => !c.techs.includes(t.id) && state.year >= t.year && t.req.every(r => c.techs.includes(r)) && !(TECH_NOT_FOR[civ] || {})[t.id] && (!t.civ || t.civ === civ) && (!t.civs || t.civs.includes(civ)) && !(t.lockedBy && c.techs.includes(t.lockedBy)));
  }
  const LOCKERS = new Set(TECHS.map(t => t.lockedBy).filter(Boolean)); // Advancements that close off others: only ever chosen on purpose
  function setResearch(civ, id) { state.civs[civ].research = id; }
  // Grant Writing: research that never runs out (Civ II's Future Technology). Each round brings in a federal grant.
  const grantInfo = civ => { const n = state.civs[civ].grants || 0; return { id: 'grants', name: 'Grant Writing', cost: 30 + 5 * n, rounds: n, money: 1.5, prestige: 2 }; };
  function learn(civ, id, notes) {
    const c = state.civs[civ];
    if (c.techs.includes(id)) return;
    c.techs.push(id);
    const t = techById(id), f = (t && t.fx) || {};
    if (f.prestigeOnce) c.prestige += f.prestigeOnce;
    if (f.cashOnce) c.treasury += f.cashOnce;
    if (f.rename) renameAll();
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
  // Fast movement: along an interstate link, or between two road hexes when at least one of them is a feeder road or a campus
  // (so campuses and feeder roads connect to any neighboring road, and two interstate hexes only connect along the highway itself).
  function stepCost(from, to) {
    if (interstatesOpen() && interstateEdges.has(edgeKey(from, to))) return 1;
    if (hasRoad(...from) && hasRoad(...to)) {
      const local = h => roadSet.has(h[0] + ',' + h[1]) || !!campusAt(...h);
      if (local(from) || local(to)) return 1;
    }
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
    while (open.length && guard++ < 20000) {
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
  // Go To (Civ II's G): a long-range destination the unit keeps walking toward, turn after turn.
  // If the destination is a rival campus or unit, the unit heads for the nearest open hex beside it.
  function setGoto(u, goal) {
    let dest = goal;
    if (!passable(u, ...goal)) {
      dest = world.neighbors(...goal).filter(h => passable(u, ...h)).sort((a, b) => world.distHex(a, u.hex) - world.distHex(b, u.hex))[0];
      if (!dest) return { ok: false, why: 'No open hex next to that target.' };
    }
    if (dest[0] === u.hex[0] && dest[1] === u.hex[1]) return { ok: false, why: 'Already there.' };
    const path = findPath(u, dest);
    if (!path) return { ok: false, why: "Can't find a way there over land." };
    u.goal = dest; u.path = path; u.sentry = false;
    return { ok: true, turns: pathTurns(u, path) };
  }
  function pathTurns(u, path) {
    let cost = 0, prev = u.hex; path.forEach(h => { cost += stepCost(prev, h); prev = h; });
    const per = unitDef(u.type).moves * 3;
    return cost <= u.moves ? 1 : 1 + Math.ceil((cost - u.moves) / per); // 1 = arrives this turn
  }
  function advance(u) {
    const events = [];
    while (u.path && u.path.length && u.moves > 0) {
      let next = u.path[0];
      if (!passable(u, ...next)) {
        // blocked: reroute toward the Go To destination, or give up
        const again = u.goal && passable(u, ...u.goal) ? findPath(u, u.goal) : null;
        if (!again || !again.length) { u.path = null; u.goal = null; u._blocked = true; break; }
        u.path = again; next = u.path[0];
      }
      u.moves = Math.max(0, u.moves - stepCost(u.hex, next));
      u.hex = next; u.path.shift();
      const hi = hutAt(...next);
      if (hi >= 0 && state.civs[u.civ]) { events.push(resolveHut(u, hi)); u.path = null; }
      updateFog();
    }
    if (u.path && !u.path.length) u.path = null;
    if (!u.path && u.goal) { if (u.hex[0] === u.goal[0] && u.hex[1] === u.goal[1]) u._arrived = true; u.goal = null; }
    return events;
  }

  // ----- Independent Colleges ("huts") -----
  function resolveHut(u, hi) {
    const hex = state.huts[hi], res = resolveHutCore(u, hi);
    if (res && hex && hex[3]) res.text += ` <i>${hex[2]} comes from ${hex[3]}.</i>`;
    return res;
  }
  function resolveHutCore(u, hi) {
    const hex = state.huts[hi];
    state.huts.splice(hi, 1);
    const civ = state.civs[u.civ];
    const name = hex[2] || HUT_NAMES[(hex[0] * 7 + hex[1]) % HUT_NAMES.length];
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
      const t = availableTechs(u.civ).find(x => !LOCKERS.has(x.id)); // never a deliberate choice like Quietly Drop the Denomination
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
    if (close) return { ok: false, why: `Too close to ${close.name}. Campuses need room: move the Founding Committee at least ${Math.ceil(MIN_CAMPUS_GAP)} hexes away from any campus.` };
    const cap = CIVS[u.civ] && CIVS[u.civ].campusCap;
    if (cap && state.campuses.filter(c => c.civ === u.civ).length >= cap) return { ok: false, why: `The ${CIVS[u.civ].name} never grows past ${cap} campuses. Exclusivity is the point.` };
    return { ok: true };
  }
  function found(u) {
    const chk = canFound(u); if (!chk.ok) return chk;
    const cp = addCampus(u.civ, u.hex, ownsWonder(u.civ, 'masterplan') || fx(u.civ, 'foundSize') ? 2 : 1);
    state.units = state.units.filter(x => x !== u);
    updateFog();
    return { ok: true, campus: cp };
  }
  // The Master Plan wonder opens a brand-new campus (size 2, with Adjuncts) at the best free site nearby.
  function masterPlanCampus(src) {
    let best = null, bestScore = -1;
    const [c0, r0] = src.hex, R = Math.ceil(MIN_CAMPUS_GAP) + 4;
    for (let r = r0 - R; r <= r0 + R; r++) for (let c = c0 - R; c <= c0 + R; c++) {
      const h = [c, r]; if (!siteOk(h)) continue;
      const d = world.distHex(h, src.hex); if (d > R) continue;
      const score = [h, ...world.neighbors(c, r)].reduce((a, n) => { if (!world.inside(...n) || world.isWater(...n)) return a; const y = tileYield(...n); return a + y.s + y.g + y.d; }, 0) - d * 0.5;
      if (score > bestScore) { bestScore = score; best = h; }
    }
    if (!best) return null;
    const nc = addCampus(src.civ, best, 2); addUnit(src.civ, 'adjuncts', best); updateFog();
    return nc;
  }
  // Can this civ's Groundskeepers landscape here? Land, inside its own Recruitment Territory, not a campus, not done already.
  function landscapeWhy(civ, c, r) {
    if (!world.inside(c, r) || world.isWater(c, r)) return 'Groundskeepers can only landscape land.';
    if (world.devAt(c, r) === 'C') return 'City tiles are all pavement and high-rises: there is nothing to landscape.';
    if (campusAt(c, r)) return 'Campuses keep their own grounds. Landscape a tile in the Recruitment Territory around one.';
    if (landSet.has(c + ',' + r)) return 'This tile is already landscaped.';
    const near = state.campuses.filter(cp => cp.civ === civ && world.distHex(cp.hex, [c, r]) <= campusRadius(cp) + 0.05);
    if (!near.length) return 'Groundskeepers only landscape tiles in your own Recruitment Territory.';
    return null;
  }
  function startLandscape(u) {
    if (u.type !== 'groundskeepers') return { ok: false, why: 'Only Groundskeepers landscape.' };
    const why = landscapeWhy(u.civ, ...u.hex); if (why) return { ok: false, why };
    if (u.moves <= 0) return { ok: false, why: 'No moves left this turn.' };
    u.task = 'landscape'; u.taskLeft = moveCost(...u.hex) >= 6 ? 3 : 2; u.moves = 0; u.path = null; u.goal = null;
    return { ok: true };
  }
  function startRoad(u) {
    if (u.type !== 'groundskeepers') return { ok: false, why: 'Only Groundskeepers build roads.' };
    if (hasRoad(...u.hex)) return { ok: false, why: 'There is already a road here.' };
    if (u.moves <= 0) return { ok: false, why: 'No moves left this turn.' };
    u.task = 'road'; u.taskLeft = moveCost(...u.hex) >= 6 ? 3 : 2; u.moves = 0; u.path = null;
    return { ok: true };
  }

  // ----- poaching and conquest -----
  const siteOk = h => world.inside(...h) && !world.isWater(...h) && !campusAt(...h) && state.campuses.every(c => world.distHex(c.hex, h) >= MIN_CAMPUS_GAP);
  const hasRetention = cp => state.units.some(x => x.civ === cp.civ && x.type === 'retention' && x.hex[0] === cp.hex[0] && x.hex[1] === cp.hex[1]);
  const adjacentRivals = u => state.campuses.filter(c => c.civ !== u.civ && world.distHex(c.hex, u.hex) <= 1.05);
  const defenders = cp => Math.min(2, state.units.filter(x => x.civ === cp.civ && x.type === 'adjuncts' && x.hex[0] === cp.hex[0] && x.hex[1] === cp.hex[1]).length);
  function poachAmount(u, cp) {
    const att = state.civs[u.civ], def = state.civs[cp.civ];
    let amt = u.type === 'vocational' ? 3 : u.type === 'bootcamp' ? 4 : u.type === 'canadian' ? 4 : 5 + Math.floor((att ? att.prestige : 0) / 12);
    if (att) amt += fx(u.civ, 'poachPlus');
    amt -= Math.floor((def ? def.prestige : 0) / 20) + defenders(cp) * 3;
    amt -= Math.floor(cp.size / 6); // Campus Security and a settled student body
    if (hasRetention(cp)) amt = Math.floor(amt / 2);
    return Math.max(1, amt);
  }
  function poach(u, cp, notes) {
    if (u.moves <= 0) return { ok: false, why: 'No moves left this turn.' };
    if (world.distHex(cp.hex, u.hex) > 1.05) return { ok: false, why: 'Move next to a rival campus first.' };
    if (!atWar(u.civ, cp.civ)) return { ok: false, why: `You aren't in Competition with ${sysLabel(cp.civ)}.`, needsWar: cp.civ };
    const amt = poachAmount(u, cp);
    cp.growth -= amt;
    cp.drained[u.civ] = (cp.drained[u.civ] || 0) + amt;
    const home = state.campuses.filter(c => c.civ === u.civ).sort((a, b) => world.distHex(a.hex, u.hex) - world.distHex(b.hex, u.hex))[0];
    if (home) home.growth += Math.ceil(amt / 2);
    u.moves = 0;
    let distressedNow = false;
    if (cp.size <= 1 && cp.growth < 0 && !cp.distress && topDrainer(cp)) { cp.distress = 3; cp._new = true; distressedNow = true; }
    if (cp.civ === state.player && notes) notes.push(`${unitDef(u.type).name} (${u.civ === 'barb' ? 'barbarians' : CIVS[u.civ].name}) poached ${amt} students from ${cp.name}.`);
    if (cp.civ === state.player && u.civ !== state.player) { state.battleLog = state.battleLog || []; state.battleLog.push({ uid: u.id, type: u.type, civ: u.civ, from: [...u.hex], to: [...cp.hex], attackerWon: true, poached: amt }); }
    return { ok: true, amt, home, distressed: distressedNow, campus: cp };
  }
  const topDrainer = cp => Object.entries(cp.drained || {}).filter(([k]) => k !== 'barb' && state.civs[k] && k !== cp.civ).sort((a, b) => b[1] - a[1])[0]?.[0];
  const eraFactor = () => state.year < 1966 ? 3 : state.year < 1982 ? 2 : state.year < 2000 ? 1.5 : state.year < 2020 ? 1 : 0.6;
  const mergerCost = (cp, civ = state.player) => +((0.4 + cp.buildings.length * 0.15 + cp.size * 0.1) * eraFactor() * fxMult(civ, 'mergerMult')).toFixed(2);
  const teachOutCost = cp => +(0.2 * eraFactor() / 2).toFixed(2);
  function removeCampus(cp, ruin) {
    state.campuses = state.campuses.filter(c => c !== cp);
    Object.keys(state.wonders).forEach(w => { if (state.wonders[w] === cp.id) state.wonders[w] = -1; });
    state.units.filter(u => u.civ === cp.civ && u.hex[0] === cp.hex[0] && u.hex[1] === cp.hex[1]).forEach(u => {
      const other = state.campuses.find(c => c.civ === u.civ); if (other) u.hex = other.hex; else state.units = state.units.filter(x => x !== u);
    });
    if (ruin) state.ruins.push([...cp.hex]);
  }
  function resolveDistress(cp, civId, choice) {
    const civ = state.civs[civId], loser = CIVS[cp.civ].name, who = CIVS[civId].name;
    const nearest = state.campuses.filter(c => c.civ === civId).sort((a, b) => world.distHex(a.hex, cp.hex) - world.distHex(b.hex, cp.hex))[0];
    if (choice === 'merge') {
      const v = senateVote(civId, 'the merger'); if (!v.ok) return { ok: false, why: v.why };
      const cost = mergerCost(cp, civId);
      if (civ.treasury < cost) return { ok: false, why: `A merger costs ${'$' + cost.toFixed(2)}M to pay off its debts.` };
      civ.treasury = +(civ.treasury - cost).toFixed(2);
      const oldCiv = cp.civ;
      cp.civ = civId; cp.distress = 0; cp.drained = {}; cp.growth = 0; cp.integrate = 3; cp.build = firstProject(cp);
      state.units = state.units.filter(u => !(u.civ === oldCiv && u.hex[0] === cp.hex[0] && u.hex[1] === cp.hex[1]));
      rehome(cp, civId);
      return { ok: true, text: `<b>${who}</b> absorbs <b>${cp.name}</b> from ${loser}. Expect a few turns of integration: alumni protests, a mascot fight and half the usual Funding.` };
    }
    if (choice === 'teachout') {
      const cost = teachOutCost(cp);
      if (civ.treasury < cost) return { ok: false, why: 'Not enough in the endowment for the Teach-Out paperwork.' };
      civ.treasury = +(civ.treasury - cost).toFixed(2);
      if (nearest) nearest.growth += 15 + cp.size * 5;
      removeCampus(cp, true);
      return { ok: true, text: `<b>${cp.name}</b> closes under a Teach-Out Agreement. Its students transfer to <b>${nearest ? nearest.name : 'your campuses'}</b>. The empty campus is left as ruins.` };
    }
    // let it die
    civ.prestige = Math.max(0, civ.prestige - 1);
    state.campuses.filter(c => c !== cp && world.distHex(c.hex, cp.hex) <= 6).forEach(c => { c.growth += c.civ === civId ? 10 : 5; });
    removeCampus(cp, true);
    return { ok: true, text: `<b>${cp.name}</b> closes its doors. Its students scatter to nearby campuses, yours most of all. "College killer" headlines cost ${who} 1 Prestige.` };
  }
  function civAlive(id) { return state.campuses.some(c => c.civ === id); }

  // ----- combat (Civ II style) -----
  const enemyUnitsAt = (civ, c, r) => state.units.filter(u => u.civ !== civ && u.hex[0] === c && u.hex[1] === r);
  // Shaken: each fight a defender survives this turn costs it 1 defense (Civ II's hit points, simplified).
  function defenseOf(d) {
    const def = unitDef(d.type), cp = campusAt(...d.hex);
    let v = Math.max(0.5, def.defense - (d.shaken || 0));
    if (cp && cp.civ === d.civ) v *= 1.5;
    if (d.sentry) v *= 1.25;
    if (world.phys(...d.hex) === 'h' || world.phys(...d.hex) === 'm') v *= 1.25;
    return v;
  }
  function canAttack(u, target) {
    const def = unitDef(u.type);
    if (!def.attack) return { ok: false, why: `${def.name} can't attack.` };
    if (u.moves <= 0) return { ok: false, why: 'No moves left this turn.' };
    if (world.distHex(u.hex, target) > 1.05) return { ok: false, why: 'Move next to the target first.' };
    const cp = campusAt(...target), foes = enemyUnitsAt(u.civ, ...target);
    if (!foes.length && !(cp && cp.civ !== u.civ)) return { ok: false, why: 'Nothing to attack there.' };
    const other = cp && cp.civ !== u.civ ? cp.civ : foes[0].civ;
    if (!atWar(u.civ, other)) return { ok: false, why: `You aren't in Competition with ${sysLabel(other)}.`, needsWar: other };
    return { ok: true };
  }
  // Odds the attacker wins, for the UI.
  function attackOdds(u, target) {
    const foes = enemyUnitsAt(u.civ, ...target);
    if (!foes.length) { const cp = campusAt(...target); if (!cp) return 1; const a = unitDef(u.type).attack; return a / (a + campusSecurity(cp)); }
    const best = foes.slice().sort((a, b) => defenseOf(b) - defenseOf(a))[0];
    const a = unitDef(u.type).attack, d = defenseOf(best);
    return a / (a + d);
  }
  function attack(u, target, rand = Math.random) {
    const chk = canAttack(u, target); if (!chk.ok) return chk;
    const res = attackCore(u, target, rand);
    return res;
  }
  // Fights against the player during the end of turn are logged so the interface can replay them.
  function attackCore(u, target, rand) {
    const from = [...u.hex];
    const preCp = campusAt(...target), preOwner = preCp && preCp.civ;
    const preFoes = enemyUnitsAt(u.civ, ...target), preDef = preFoes.slice().sort((a, b) => defenseOf(b) - defenseOf(a))[0];
    const r = attackInner(u, target, rand);
    if (r && r.ok && u.civ !== state.player && (preOwner === state.player || (preDef && preDef.civ === state.player))) {
      state.battleLog = state.battleLog || [];
      state.battleLog.push({ uid: u.id, type: u.type, civ: u.civ, from, to: [...target], defType: preDef && preDef.type, defCiv: preDef && preDef.civ, defId: preDef && preDef.id, attackerWon: !!r.won, takeover: r.title === 'Hostile takeover', raided: r.title === 'Raided', campus: preCp ? preCp.name : null });
    }
    return r;
  }
  function attackInner(u, target, rand) {
    const cp = campusAt(...target), foes = enemyUnitsAt(u.civ, ...target);
    const att = unitDef(u.type), who = u.civ === 'barb' ? 'Barbarians' : CIVS[u.civ].name;
    u.moves = 0; u.path = null;
    if (foes.length) {
      const best = foes.slice().sort((a, b) => defenseOf(b) - defenseOf(a))[0];
      const p = att.attack / (att.attack + defenseOf(best));
      const won = rand() < p;
      if (u.civ === state.player) { state.stats.battles++; if (won) state.stats.battlesWon++; }
      const loser = won ? best : u;
      state.units = state.units.filter(x => x !== loser);
      // every fight rattles the whole garrison on that hex
      enemyUnitsAt(u.civ, ...target).forEach(d => { d.shaken = (d.shaken || 0) + 1; });
      const bName = unitDef(best.type).name, bWho = best.civ === 'barb' ? 'Barbarians' : CIVS[best.civ].name;
      const text = won
        ? `${u.civ === state.player ? 'Your odds were' : 'The attackers\' odds were'} ${Math.round(p * 100)}%. ${poss(who)} ${att.name} defeats ${poss(bWho)} ${bName}${cp ? ` at ${cp.name}` : ''}.${foes.length > 1 ? ` ${foes.length - 1} Shaken defender${foes.length > 2 ? 's' : ''} still hold${foes.length > 2 ? '' : 's'} the hex.` : cp ? ` ${cp.name} is now undefended.` : ''}`
        : `${u.civ === state.player ? 'Your odds were' : 'The attackers\' odds were'} ${Math.round(p * 100)}%. ${poss(bWho)} ${bName} holds${cp ? ` ${cp.name}` : ''}, but the garrison is now Shaken (−${best.shaken} defense this turn). ${poss(who)} ${att.name} is lost.`;
      updateFog();
      return { ok: true, won, text, title: won ? 'Victory' : 'Defeat' };
    }
    // an undefended rival campus: hostile takeover
    if (u.civ !== 'barb' && state.civs[u.civ] && !state.civs[u.civ].ai) { const v = senateVote(u.civ, 'a hostile takeover'); if (!v.ok) { u.moves = 0; return { ok: true, won: false, title: 'Vetoed', text: v.why }; } }
    { // Campus Security is the last line of defense
      const sec = campusSecurity(cp), p = att.attack / (att.attack + sec), won = rand() < p;
      if (u.civ === state.player) { state.stats.battles++; if (won) state.stats.battlesWon++; }
      if (!won) {
        state.units = state.units.filter(x => x !== u); cp._secHits = (cp._secHits || 0) + 1; updateFog();
        return { ok: true, won: false, title: 'Defeat', text: `${u.civ === state.player ? 'Your odds were' : 'The attackers\' odds were'} ${Math.round(p * 100)}%. ${poss(cp.name)} Campus Security (Retention Power ${sec}) turns back ${poss(who)} ${att.name}. Security is worn down for the rest of the turn.`, security: true };
      }
    }
    if (u.civ === 'barb') { cp.size = Math.max(1, cp.size - 1); return { ok: true, won: true, title: 'Raided', text: `${att.name} raids ${cp.name}: it loses 1 size.` }; }
    if (u.civ === state.player) state.stats.takeovers++;
    return { ok: true, won: true, ...capture(cp, u) };
  }
  function capture(cp, u) {
    const civId = u.civ, loserId = cp.civ, loser = state.civs[loserId], winner = state.civs[civId];
    const loserSize = state.campuses.filter(c => c.civ === loserId).reduce((a, c) => a + c.size, 0) || 1;
    const plunder = +Math.min(  // the endowment transfer: the campus's share of the loser's endowment
      loser.treasury, loser.treasury * cp.size / loserSize).toFixed(2);
    loser.treasury = +(loser.treasury - plunder).toFixed(2); winner.treasury = +(winner.treasury + plunder).toFixed(2);
    const oldName = cp.name;
    const shrank = cp.size > 1; if (shrank) cp.size -= 1;
    const lost = cp.buildings.filter(b => !b.startsWith('w:'));
    let destroyed = null;
    if (lost.length) { destroyed = lost[Math.floor((cp.id * 7 + state.turn) % lost.length)]; cp.buildings = cp.buildings.filter(b => b !== destroyed); }
    cp.civ = civId; cp.distress = 0; cp.drained = {}; cp.growth = 0; cp.integrate = 3; cp.store = 0; cp.build = firstProject(cp);
    rehome(cp, civId);
    const prize = loserId === 'ivyplus' ? 6 : loserId === 'megau' ? 4 : 0; winner.prestige += prize;
    u.hex = [...cp.hex]; updateFog();
    return { title: 'Hostile takeover', text: `${CIVS[civId].name} takes over ${oldName}${cp.name !== oldName ? ` (now ${cp.name})` : ''} from ${CIVS[loserId].name}. ${shrank ? 'It loses 1 size in the turmoil' : 'Its few remaining students stay on'}${destroyed ? ` and its ${BUILDINGS[destroyed].name} is shut down` : ''}. Endowment transfer: $${plunder.toFixed(2)}M moves from ${CIVS[loserId].name} to you.${prize ? ` Landing an Ivy Plus campus: +${prize} Prestige.` : ''}` };
  }

  // ----- raiders: Diploma Mills (from 1966), Coding Bootcamps (from 2012) and Canadian Recruiters -----
  function barbarians(notes) {
    state.units.filter(u => u.civ === 'barb').forEach(u => {
      u.ttl--;
      const target = state.campuses.slice().sort((a, b) => world.distHex(a.hex, u.hex) - world.distHex(b.hex, u.hex))[0];
      if (!target) return;
      if (world.distHex(target.hex, u.hex) > 1.05) {
        const spot = world.neighbors(...target.hex).filter(h => passable(u, ...h)).sort((a, b) => world.distHex(a, u.hex) - world.distHex(b, u.hex))[0];
        if (spot) { u.path = findPath(u, spot); advance(u); }
      }
      if (u.type === 'mooc') { // MOOCs attack (weakly): a win enrolls students away (−1 size), a loss means its students drop out
        if (world.distHex(target.hex, u.hex) <= 1.05 && u.moves > 0) {
          target.growth -= 2; // the hype alone costs a little growth
          const res = attack(u, target.hex);
          if (res.ok && target.civ === state.player && notes) notes.push(res.won ? `MOOC: ${res.text} Thousands enroll for free.` : `MOOC: ${res.text} Most of its students never finished the course.`);
        }
        return;
      }
      if (world.distHex(target.hex, u.hex) <= 1.05 && u.moves > 0) {
        const res = attack(u, target.hex);
        if (res.ok && target.civ === state.player && notes) notes.push(`${unitDef(u.type).name}: ${res.text}`);
      }
    });
    const gone = state.units.filter(u => u.civ === 'barb' && u.ttl <= 0);
    if (gone.length) state.units = state.units.filter(u => !gone.includes(u));
    const rnd = (state.turn * 9301 + 49297) % 233280 / 233280;
    if (state.year >= 1966 && rnd < Math.min(0.6, 0.2 + (state.year - 1966) / 150) * L().barb && state.units.filter(u => u.civ === 'barb').length < Math.max(1, Math.round(6 * L().barb))) {
      const cps = state.campuses; const cp = cps[(state.turn * 7) % cps.length];
      const spot = ringHexes(cp.hex, 4).filter(h => world.distHex(h, cp.hex) >= 3 && passable({ civ: 'barb' }, ...h) && !unitsAt(...h).length)[(state.turn * 13) % 20];
      // from 2012, about half the raiders near cities and suburbs are Coding Bootcamps
      const urban = ['C', 'S'].includes(world.devAt(...cp.hex));
      const type = state.year >= 2012 && (urban ? rnd < 0.45 : rnd < 0.15) ? 'bootcamp' : 'vocational';
      if (spot) { const u = addUnit('barb', type, spot); u.ttl = type === 'bootcamp' ? 4 : 5; if (cp.civ === state.player) notes.push(type === 'bootcamp' ? `A Coding Bootcamp has opened near ${cp.name}, promising six-figure jobs in twelve weeks. Station defenders there.` : `A Diploma Mill is selling degrees near ${cp.name}. Station Adjuncts there to resist poaching.`); }
    }
    if (state.flags.intl && rnd > 0.55) {
      const north = state.campuses.filter(c => ringHexes(c.hex, 6).some(h => world.country(...h) === 'C' && !world.isWater(...h)));
      const cp = north[(state.turn * 5) % Math.max(1, north.length)];
      const spot = cp && ringHexes(cp.hex, 6).filter(h => world.country(...h) === 'C' && passable({ civ: 'barb' }, ...h)).sort((a, b) => world.distHex(a, cp.hex) - world.distHex(b, cp.hex))[0];
      if (spot) { const u = addUnit('barb', 'canadian', spot); u.ttl = 5; if (cp.civ === state.player) notes.push(`Canadian Recruiters are crossing the border toward ${cp.name}.`); }
    }
  }

  // ----- governance -----
  function setGov(civId, gov) {
    const c = state.civs[civId], g = GOVS[gov];
    if (!g || c.gov === gov) return { ok: false };
    if (g.year && state.year < g.year) return { ok: false, why: `${g.name} isn't possible until ${g.year}.` };
    c.gov = gov; c.interim = 1;
    if (c.budget.tuition > g.tuitionMax) { const extra = c.budget.tuition - g.tuitionMax; c.budget.tuition = g.tuitionMax; c.budget.research += extra; }
    return { ok: true };
  }
  // The Faculty Senate (Shared Governance) votes on takeovers, mergers and selling buildings.
  function senateVote(civId, what) {
    const c = state.civs[civId], g = GOVS[c.gov];
    if (!g || !g.senate) return { ok: true };
    const pass = ((state.turn * 37 + what.length * 11 + c.prestige) % 100) < 55;
    return pass ? { ok: true, note: 'The Faculty Senate narrowly approves.' } : { ok: false, why: `The Faculty Senate votes no on ${what}. (Shared Governance: the Senate can block these. Try again next turn.)` };
  }

  // ----- rankings -----
  function rankScores(kind) {
    return state.campuses.filter(cp => state.civs[cp.civ].rankPolicy !== 'boycott' && !state.civs[cp.civ].rankBan).map(cp => {
      const c = state.civs[cp.civ], y = campusYield(cp);
      let score;
      if (kind === 'national') {
        const spend = cp.buildings.reduce((a, b) => a + (b.startsWith('w:') ? 0.15 : BUILDINGS[b].upkeep), 0);
        // endowment per student (game dollars): rich, small systems score high, as in the real rankings' financial-resources measures
        const sysStudents = state.campuses.filter(x => x.civ === cp.civ).reduce((t, x) => t + x.size * 250, 0) || 1;
        const perStudent = c.treasury * 1e6 / sysStudents;
        // prestige has diminishing returns, so a huge reputation can't drown out money per student
        score = Math.min(40, perStudent / 250) + spend / Math.max(1, cp.size) * 150 + (cp.size >= campusCap(cp) && cp.size >= 6 ? 6 : 0) + 20 * Math.log10(1 + c.prestige / 5) + cp.size * 0.4
          + (cp.buildings.includes('alumnihall') ? 3 : 0) + (cp.buildings.includes('investment') ? 4 : 0) + cp.buildings.filter(b => b.startsWith('w:')).length * 4 + (knows(cp.civ, 'testoptional') ? 3 : 0);
      } else {
        const fac = state.units.filter(u => u.civ === cp.civ && u.type === 'faculty' && u.hex[0] === cp.hex[0] && u.hex[1] === cp.hex[1]).length;
        score = y.g + y.research * 3 + fac * 3 + (cp.buildings.includes('intlcenter') ? 5 : 0) + (cp.buildings.includes('science') ? 3 : 0) + (cp.buildings.includes('techtransfer') ? 3 : 0) + c.prestige * 0.08 + cp.size * 0.5;
      }
      if (c.rankPolicy === 'fudge') score *= 1.2;
      return { id: cp.id, name: cp.name, civ: cp.civ, score: Math.round(score * 10) / 10 };
    }).sort((a, b) => b.score - a.score);
  }
  function publishRanking(kind, events) {
    const list = rankScores(kind), top = list.slice(0, 10);
    const prev = state.rankings[kind].map(r => r.id);
    const pay = i => i === 0 ? 6 : i < 3 ? 4 : 2;
    if (kind === 'national') { const mine = top.findIndex(r => r.civ === state.player); if (mine >= 0 && (state.stats.bestRank == null || mine + 1 < state.stats.bestRank)) state.stats.bestRank = mine + 1; }
    top.forEach((r, i) => { state.civs[r.civ].prestige += pay(i); if (kind === 'global') { const cp = state.campuses.find(c => c.id === r.id); if (cp) cp.growth += 3; } });
    prev.forEach(id => { if (!top.some(r => r.id === id)) { const cp = state.campuses.find(c => c.id === id); if (cp) state.civs[cp.civ].prestige = Math.max(0, state.civs[cp.civ].prestige - 1); } });
    state.rankings[kind] = top;
    Object.values(state.civs).forEach(c => { if (c.rankBan > 0) c.rankBan--; });
    // scandals for fudgers
    const scandals = [];
    Object.values(state.civs).forEach(c => {
      if (c.rankPolicy !== 'fudge') return;
      let h = (state.turn * 374761393 + c.id.charCodeAt(0) * 668265263) ^ 0x5bd1e995; h = Math.imul(h ^ (h >>> 13), 1274126177); const roll = ((h ^ (h >>> 16)) >>> 0) / 4294967296;
      if (roll < 0.15) { c.prestige = Math.max(0, c.prestige - (c.id === state.player && L().soft ? 4 : 8)); c.rankBan = 2; scandals.push(c.id); }
    });
    // rankings victory: the player's campus #1 in the national ranking three issues running
    if (kind === 'national') {
      const pc = state.civs[state.player];
      pc.rankStreak = top[0] && top[0].civ === state.player ? pc.rankStreak + 1 : 0;
    }
    events.push({ ranking: kind, top, scandals });
  }

  // ----- student debt -----
  function debtTick(events) {
    if (state.year < 1982) return;
    const tuitionTotal = Object.keys(state.civs).reduce((a, id) => { const c = state.civs[id]; return a + (c.dead ? 0 : c.budget.tuition); }, 0) / Object.keys(state.civs).length;
    const enrolled = state.campuses.reduce((a, c) => a + c.size, 0);
    state.debt += enrolled * tuitionTotal / 100 * 0.6;
    state.debt += state.campuses.filter(c => c.buildings.includes('gradschool')).length * 0.8; // Grad PLUS: graduate borrowing has no cap
    if (state.debtCrisis > 0) state.debtCrisis--;
    if (state.debt >= 500 && !state.debtCrisis) {
      state.debtCrisis = 4; state.debt = 250;
      const worst = Object.values(state.civs).filter(c => !c.dead).sort((a, b) => b.budget.tuition - a.budget.tuition)[0];
      if (worst) worst.prestige = Math.max(0, worst.prestige - (worst.id === state.player && L().soft ? 1 : 3));
      state.debtCrises = (state.debtCrises || 0) + 1;
      events.push({ title: 'Student Debt Crisis', history: true, who: state.debtCrises > 1 ? [] : undefined, brief: 'Another Student Debt Crisis: tuition brings in 30% less for 4 turns.', text: `<p>Student debt passes a breaking point. For the next 4 turns, <b>tuition brings in 30% less</b> everywhere and students are harder to keep happy. ${worst ? `<b>${CIVS[worst.id].name}</b>, with the highest tuition, takes the blame (−3 Prestige).` : ''}</p><p>Lower tuition in your budget slows the next crisis.</p>` });
    }
  }

  // ----- fog of war -----
  function updateFog() {
    const civ = state.player, fog = state.fog;
    for (let r = 0; r < world.rows; r++) for (let c = 0; c < world.cols; c++) if (fog[r][c] === 2) fog[r][c] = 1;
    const see = (hex, rad) => ringHexes(hex, rad).forEach(([c, r]) => { fog[r][c] = 2; });
    state.campuses.filter(c => c.civ === civ).forEach(cp => see(cp.hex, campusRadius(cp)));
    state.units.filter(u => u.civ === civ).forEach(u => see(u.hex, unitDef(u.type).vision));
  }


  // ----- diplomacy (Civ II style, between you and each rival system) -----
  // Status with each rival: unmet → neutral (no treaty) / competition (war) / ceasefire / peace.
  // AI-to-AI rivalry is unchanged: rivals compete with each other as before.
  const DIPLO_FREE = ['barb', 'ivyplus', 'megau']; // raiders and Ivy Plus independents have no diplomats
  const STATUS = { unmet: 'Not met', neutral: 'No agreement', competition: 'Competition', ceasefire: 'No-Poach Agreement', peace: 'Consortium Agreement' };
  function relOf(civ) {
    state.diplo = state.diplo || {};
    if (!state.diplo[civ]) {
      const pers = PERSONALITY[civ] || { aggression: 0.5 };
      state.diplo[civ] = { met: false, status: 'neutral', since: state.year, attitude: Math.round(20 - pers.aggression * 40), lastTalk: 0, ceaseLeft: 0, demanded: 0 };
    }
    return state.diplo[civ];
  }
  // May a unit of civ a attack or poach civ b?
  function atWar(a, b) {
    if (a === b) return false;
    if (DIPLO_FREE.includes(a) || DIPLO_FREE.includes(b)) return true;
    const P = state.player;
    if (a !== P && b !== P) return true;
    if (state.civs[P] && state.civs[P].ai) return true; // history being simulated before your start year
    return relOf(a === P ? b : a).status === 'competition';
  }
  const repWord = () => { const r = state.reputation ?? 100; return r >= 85 ? 'Spotless' : r >= 60 ? 'Good' : r >= 35 ? 'Shaky' : 'Untrustworthy'; };
  const attitudeWord = a => a >= 40 ? 'Friendly' : a >= 15 ? 'Cordial' : a > -15 ? 'Neutral' : a > -40 ? 'Wary' : 'Hostile';
  function strengthOf(civ) {
    return state.units.filter(u => u.civ === civ).reduce((a, u) => a + unitDef(u.type).attack + unitDef(u.type).defense * 0.5, 0) + state.campuses.filter(c => c.civ === civ).reduce((a, c) => a + 2 + c.size * 0.3, 0);
  }
  function setStatus(civ, status) { const r = relOf(civ); r.status = status; r.since = state.year; r.ceaseLeft = status === 'ceasefire' ? 4 : 0; }
  // You declare Competition. Breaking a treaty costs reputation, and every rival hears about it.
  function declare(civ) {
    const r = relOf(civ), broke = r.status === 'peace' ? 30 : r.status === 'ceasefire' ? 15 : 0;
    if (broke) {
      state.reputation = Math.max(0, (state.reputation ?? 100) - broke);
      Object.keys(state.diplo).forEach(k => { state.diplo[k].attitude -= k === civ ? 0 : Math.round(broke / 3); });
    }
    r.attitude -= 25 + broke; setStatus(civ, 'competition');
    return { broke };
  }
  function checkContact() {
    const P = state.player, mine = [...state.campuses.filter(c => c.civ === P).map(c => c.hex), ...state.units.filter(u => u.civ === P).map(u => u.hex)];
    const met = [];
    state.systems.forEach(id => {
      if (id === P || !civAlive(id)) return;
      const r = relOf(id); if (r.met) return;
      const theirs = [...state.campuses.filter(c => c.civ === id).map(c => c.hex), ...state.units.filter(u => u.civ === id).map(u => u.hex)];
      if (theirs.some(h => mine.some(m => world.distHex(h, m) <= 3)) || state.campuses.some(c => c.civ === id && state.fog[c.hex[1]][c.hex[0]] === 2)) { r.met = true; r.since = state.year; met.push(id); }
    });
    return met;
  }
  // Can the player make this proposal at all? (Used by the Diplomacy screen.)
  function proposals(civ) {
    const r = relOf(civ), out = [];
    if (r.status === 'competition') out.push('ceasefire');
    if (r.status === 'neutral' || r.status === 'ceasefire') out.push('peace');
    out.push('gift', 'techswap', 'demand');
    if (r.status !== 'competition') out.push('declare');
    return out;
  }
  const techsOnlyIn = (a, b) => state.civs[a].techs.filter(t => !state.civs[b].techs.includes(t) && !(techById(t).civ) && !(techById(t).civs));
  const giftAmount = () => +Math.min(1, Math.max(0.25, state.civs[state.player].treasury * 0.03)).toFixed(2);
  // The player proposes something; the rival answers. Returns { ok, text }.
  function propose(civ, kind) {
    const P = state.player, r = relOf(civ), me = state.civs[P], them = state.civs[civ], name = sysLabel(civ);
    const rep = state.reputation ?? 100, theirStr = strengthOf(civ), myStr = strengthOf(P);
    r.lastTalk = state.year;
    if (kind === 'declare') { const d = declare(civ); return { ok: true, text: `You declare Competition with ${name}.${d.broke ? ` Breaking the agreement costs you reputation: other presidents will remember.` : ''}` }; }
    if (kind === 'ceasefire') {
      const yes = r.attitude > -45 && (theirStr < myStr * 1.3 || state.year - r.since >= 8) && rep >= 20;
      if (yes) { setStatus(civ, 'ceasefire'); r.attitude += 5; return { ok: true, text: `${name} agrees to a No-Poach Agreement for 8 years (4 turns). Sign a Consortium Agreement before it runs out, or Competition resumes.` }; }
      return { ok: false, text: `${name} refuses. "We like our chances."` };
    }
    if (kind === 'peace') {
      const yes = r.attitude >= 10 && rep >= 40;
      if (yes) { setStatus(civ, 'peace'); r.attitude += 10; return { ok: true, text: `${name} signs a Consortium Agreement. Neither of you will poach or attack the other, unless someone breaks the agreement.` }; }
      return { ok: false, text: `${name} isn't ready for a Consortium Agreement${rep < 40 ? ': your reputation for breaking agreements precedes you' : ' yet. Try a joint grant or a faculty exchange first'}.` };
    }
    if (kind === 'gift') {
      const amt = giftAmount();
      if (me.treasury < amt) return { ok: false, text: 'You can\'t spare a joint grant right now.' };
      me.treasury = +(me.treasury - amt).toFixed(2); them.treasury = +(them.treasury + amt).toFixed(2);
      r.attitude += 12;
      return { ok: true, text: `You fund a $${amt.toFixed(2)}M joint grant with ${name}. Their president is pleased.` };
    }
    if (kind === 'techswap') {
      const give = techsOnlyIn(P, civ), get = techsOnlyIn(civ, P);
      if (!give.length || !get.length) return { ok: false, text: !get.length ? `${name} knows nothing you don't.` : `You have no research ${name} wants.` };
      if (r.attitude < -10) return { ok: false, text: `${name} won't do a faculty exchange with you.` };
      const g = get[0], t = give[0];
      learn(P, g, []); learn(civ, t, []); r.attitude += 5;
      return { ok: true, text: `Faculty exchange: you get <b>${techById(g).name}</b>; ${name} gets <b>${techById(t).name}</b>.` };
    }
    if (kind === 'demand') {
      const amt = +(Math.max(0.2, them.treasury * 0.15)).toFixed(2);
      if (myStr > theirStr * 1.5 && them.treasury >= amt) { them.treasury = +(them.treasury - amt).toFixed(2); me.treasury = +(me.treasury + amt).toFixed(2); r.attitude -= 20; return { ok: true, text: `${name} settles the trademark dispute for $${amt.toFixed(2)}M, and won't forget it.` }; }
      r.attitude -= 15;
      if (r.attitude < -30 && r.status !== 'competition') { setStatus(civ, 'competition'); return { ok: false, text: `"How dare you." ${name} declares Competition.` }; }
      return { ok: false, text: `${name} refuses to pay.` };
    }
    return { ok: false, text: '' };
  }
  // The rivals' side: drift, ceasefires running out, and at most one approach to you per turn.
  function aiDiplomacy(events) {
    const P = state.player; if (state.civs[P].ai) return;
    if (state.reputation === undefined) state.reputation = 100;
    if (state.reputation < 100) state.reputation = Math.min(100, state.reputation + 0.5); // slowly forgiven
    checkContact().forEach(id => events.push({ talk: { civ: id, kind: 'meet' }, title: `First contact: ${sysLabel(id)}`, text: `<p>Your people have met <b>${sysLabel(id)}</b>. Their president sends greetings.</p><p>"We have no quarrel with you. Yet." There is no treaty between you: neither side should attack the other without declaring Competition first.</p>` }));
    const lv = LEVELS[state.level] || LEVELS.assistant;
    let talked = events.some(e => e.talk);
    state.systems.forEach(id => {
      if (id === P || !civAlive(id)) return;
      const r = relOf(id); if (!r.met) return;
      const pers = PERSONALITY[id] || { aggression: 0.5 };
      const base = Math.round(20 - pers.aggression * 40);
      r.attitude += Math.sign(base - r.attitude) + (r.status === 'peace' ? 1 : 0);
      r.attitude = Math.max(-100, Math.min(100, r.attitude));
      if (r.status === 'ceasefire' && --r.ceaseLeft <= 0) { setStatus(id, 'competition'); events.push({ title: `No-Poach Agreement over: ${sysLabel(id)}`, text: `<p>The No-Poach Agreement with <b>${sysLabel(id)}</b> has run out without a Consortium Agreement. You are back in Competition.</p>` }); return; }
      if (talked || state.year - r.lastTalk < 8 || state.year < lv.safeUntil) return;
      const theirStr = strengthOf(id), myStr = strengthOf(P), years = state.year - r.since;
      const hungry = pers.aggression * lv.aggr;
      let talk = null;
      if (r.status === 'competition' && years >= 6 && (r.attitude > -30 || theirStr < myStr)) talk = { kind: 'ceasefire', text: `"This competition is costing us both. A No-Poach Agreement?"` };
      else if ((r.status === 'neutral' || r.status === 'ceasefire') && r.attitude >= 25 && (state.reputation ?? 100) >= 50) talk = { kind: 'peace', text: `"We'd like a Consortium Agreement: no poaching, no takeovers, between friends."` };
      else if (r.status === 'neutral' && state.year >= 1960 && hungry > 0.45 && theirStr > myStr * 1.2 && state.civs[P].treasury > 1 && state.year - r.demanded >= 16 && Math.random() < 0.5) {
        const amt = +(Math.max(0.3, state.civs[P].treasury * 0.15)).toFixed(2); r.demanded = state.year;
        talk = { kind: 'tribute', amount: amt, text: `"Your new logo looks an awful lot like ours. Pay us $${amt.toFixed(2)}M to settle the trademark dispute, or we take this to court, and our recruiters come for your campuses."` };
      }
      else if (r.status === 'neutral' && state.year >= 1960 && Math.random() < hungry * 0.3 * (r.attitude < 0 ? 2 : 0.6) + (lv.aggr >= 1.1 ? 0.15 : 0) && theirStr > myStr * 0.8) talk = { kind: 'war', text: `"Your students would be happier with us." ${sysLabel(id)} declares Competition!` };
      if (!talk) return;
      r.lastTalk = state.year; talked = true;
      if (talk.kind === 'war') { setStatus(id, 'competition'); r.attitude -= 10; events.push({ talk: { civ: id, kind: 'war' }, title: `${sysLabel(id)} declares Competition`, text: `<p>${talk.text}</p><p>Their recruiters and task forces may now poach and attack your campuses. Garrison your campuses.</p>` }); return; }
      events.push({ talk: { civ: id, kind: talk.kind, amount: talk.amount }, title: `A message from ${sysLabel(id)}`, text: `<p>The president of <b>${sysLabel(id)}</b> writes:</p><p><i>${talk.text}</i></p>` });
    });
  }
  // Your answer to a rival's approach.
  function answer(talk, yes) {
    const r = relOf(talk.civ), name = sysLabel(talk.civ), me = state.civs[state.player];
    if (talk.kind === 'ceasefire') { if (yes) { setStatus(talk.civ, 'ceasefire'); r.attitude += 5; return `No-Poach Agreement with ${name} for 8 years.`; } r.attitude -= 5; return `You keep competing with ${name}.`; }
    if (talk.kind === 'peace') { if (yes) { setStatus(talk.civ, 'peace'); r.attitude += 10; return `Consortium Agreement with ${name}.`; } r.attitude -= 10; return `You turn down ${poss(name)} offer.`; }
    if (talk.kind === 'tribute') {
      if (yes && me.treasury >= talk.amount) { me.treasury = +(me.treasury - talk.amount).toFixed(2); state.civs[talk.civ].treasury += talk.amount; r.attitude += 15; return `You pay ${name} $${talk.amount.toFixed(2)}M to settle the trademark dispute. They leave you alone, for now.`; }
      setStatus(talk.civ, 'competition'); r.attitude -= 15; return `You refuse. ${name} declares Competition!`;
    }
    return '';
  }

  // ----- turn cycle -----
  let distressed = [];
  // Summer Melt (from 2014): admitted students who never show up in the fall. Bigger campuses lose more;
  // a Retention Specialist on campus stops it.
  const summerMelt = cp => state.seenEvents.includes('summermelt') && cp.size >= 5 && cp.civ !== 'online' && !hasRetention(cp) ? Math.min(4, Math.floor(cp.size / 4)) : 0;
  function processCampus(cp, notes, econ) {
    const pc = econ.perCampus.find(p => p.cp === cp);
    const y = pc.y, mine = cp.civ === state.player;
    const cap = campusCap(cp);
    const mood = moodOf(cp);
    if (mood.protest && !(cp.civ === 'online' && state.year >= 2000)) { // online students can't protest on a quad they never see
      if (mine && !cp._protest) notes.push(`Students are protesting at ${cp.name}! No growth or building until they calm down. Raise Financial Aid or build a Rec Center or Cultural Centers.`);
      cp._protest = true;
      return;
    }
    if (cp._protest && mine) notes.push(`The protests at ${cp.name} are over.`);
    cp._protest = false;
    if (mood.homecoming) { cp.growth += 3; if (mine && !cp._homecoming) notes.push(`Homecoming Week at ${cp.name}! Happy students and generous Financial Aid: +3 growth a turn while it lasts.`); }
    cp._homecoming = mood.homecoming;
    cp.growth += y.s - cp.size * 2 + Math.round(pc.rev * econ.aidShare * 0.6);
    cp.growth -= summerMelt(cp);
    const need = growthNeed(cp.size);
    if (cp.growth >= need) {
      if (cp.size < cap) { cp.size++; cp.growth = 0; if (mine) notes.push(`${cp.name} grows to size ${cp.size}.`); }
      else {
        cp.growth = need;
        if (mine && cp._capNote !== cap) { cp._capNote = cap; notes.push(cap >= 16 ? `${cp.name} is full at size ${cap}. A Parking Structure would lift the cap.` : campusType(cp) === 'College Town' ? `${cp.name} is a College Town and can't grow past ${cap}.` : `${cp.name} is full at size ${cap}. It needs a Recruitment Office (and a Bursar's Office first).`); }
      }
    } else if (cp.growth < 0) {
      if (cp.size > 1) { cp.size--; cp.growth = growthNeed(cp.size) - 1; if (mine) notes.push(`Enrollment falls at ${cp.name}.`); }
      else {
        cp.growth = 0;
        if (!cp.distress && topDrainer(cp)) { cp.distress = 3; cp._new = true; }
      }
    }
    if (cp.integrate > 0) cp.integrate--;
    cp.store += y.g + (pc.payoutG || 0);
    if (cp.build.startsWith('u:') && !INDEPENDENT.includes(cp.civ)) cp.build = firstProject(cp); // units are hired now, not built (older saves)
    const [kind, id] = cp.build.split(':');
    if (kind === 'c') { state.civs[cp.civ].treasury = +(state.civs[cp.civ].treasury + cp.store * 0.01).toFixed(2); cp.store = 0; return; }
    const info = buildInfo(cp);
    if (kind === 'w' && state.wonders[id]) {
      const owner = state.campuses.find(c => c.id === state.wonders[id]);
      cp.build = firstProject(cp);
      if (mine) notes.push(`${owner ? owner.name : 'Someone'} finished ${info.name} first. ${cp.name} switches to ${buildInfo(cp).name}; its Funding carries over.`);
      return;
    }
    if (cp.store < info.cost) return;
    if (kind === 'u') {
      const ut = UNITS[id];
      if (ut.costsSize && cp.size <= 1) { if (mine && !cp._sizeNote) { cp._sizeNote = true; notes.push(`${cp.name} needs size 2 to send out a Founding Committee.`); } return; }
      cp.store -= info.cost; cp._sizeNote = false;
      if (ut.costsSize) cp.size--;
      const ivyFull = INDEPENDENT.includes(cp.civ) && state.units.filter(u => u.civ === cp.civ && u.hex[0] === cp.hex[0] && u.hex[1] === cp.hex[1]).length >= (cp.guardCap || 3);
      if (ivyFull) { /* Ivy Plus only replaces lost guards */ }
      else if (!state.civs[cp.civ].ai || state.units.filter(u => u.civ === cp.civ).length < state.campuses.filter(c => c.civ === cp.civ).length * 2 + 3) addUnit(cp.civ, id, cp.hex);
      if (mine) { notes.push(`${cp.name} trains ${ut.name}.`); state.stats.trained[id] = (state.stats.trained[id] || 0) + 1; }
    } else {
      cp.store -= info.cost;
      if (kind === 'b') { cp.buildings.push(id); const once = BUILDINGS[id].effects.prestigeOnce; if (once) state.civs[cp.civ].prestige += once; if (BUILDINGS[id].backlash) cp.backlashUntil = state.year + BUILDINGS[id].backlash; }
      else {
        cp.buildings.push('w:' + id); state.wonders[id] = cp.id;
        if (id === 'masterplan') { const nc = masterPlanCampus(cp); if (nc && mine) notes.push(`The Master Plan opens a new campus: ${nc.name}!`); }
      }
      if (mine) notes.push(kind === 'w' ? `${cp.name} completes a Wonder: ${info.name}!` : `${cp.name} completes the ${info.name}.`);
      const next = buildOptions(cp).find(o => o.kind === 'building');
      cp.build = next ? next.key : 'c:campaign';
      (state._news = state._news || []).push({ campus: cp.id, civ: cp.civ, kind, id, name: info.name });
    }
  }

  function endTurn() {
    state.battleLog = [];
    const notes = [], events = [];
    distressed = [];
    Object.keys(state.civs).forEach(id => { if (state.civs[id].ai && civAlive(id)) runAI(api, id, notes); });
    barbarians(notes);
    const prevEra = eraOf(state.year).name;
    const P0 = state.player, prevStage = stageOf(P0, state.year, state.civs[P0].techs), prevCivName = civNameIn(P0, state.year);
    Object.keys(state.civs).forEach(id => {
      const c = state.civs[id], econ = civEconomy(id);
      if (c.interim > 0) c.interim--;
      c.treasury = Math.max(0, +(c.treasury + econ.income).toFixed(2));
      c.prestige = Math.max(0, +(c.prestige + econ.prestige).toFixed(2));
      if (id === state.player) { state.stats.peakEndowment = Math.max(state.stats.peakEndowment, c.treasury); state.stats.peakCampuses = Math.max(state.stats.peakCampuses, state.campuses.filter(x => x.civ === id).length); }
      {
        c.rp += econ.rp;
        if (c.research) {
          if (c.research === 'grants') { // keeps going round after round until you pick an Advancement
            const gi = grantInfo(id);
            if (c.rp >= gi.cost) { c.rp -= gi.cost; c.grants = gi.rounds + 1; c.treasury += gi.money; c.prestige += gi.prestige; if (id === state.player) notes.push(`Grant Writing pays off: a federal grant brings in +$${gi.money}M and +${gi.prestige} Prestige.`); }
          } else {
          const t = techById(c.research);
          if (t && c.rp >= t.cost) { c.rp -= t.cost; learn(id, t.id, notes); c.research = null; }
          }
        }
      }
      state.campuses.filter(cp => cp.civ === id).forEach(cp => processCampus(cp, notes, econ));
    });
    state.campuses.forEach(cp => { Object.keys(cp.drained || {}).forEach(k => { cp.drained[k] = Math.floor(cp.drained[k] * 0.8); if (!cp.drained[k]) delete cp.drained[k]; }); });
    // Distressed campuses: the civ that drained it most decides. The player gets a choice; AI civs decide on their own.
    state.campuses.forEach(cp => { if (cp._new) { distressed.push(cp); delete cp._new; } });
    state.campuses.slice().forEach(cp => {
      if (!cp.distress) return;
      if (!distressed.includes(cp)) {
        if (cp.growth > 4 || cp.size > 1) { cp.distress = 0; if (cp.civ === state.player) notes.push(`${cp.name} has recovered and is no longer Distressed.`); return; }
        cp.distress--;
      }
      const top = topDrainer(cp);
      if (!top) { cp.distress = 0; return; }
      if (top === state.player && distressed.includes(cp)) { events.push({ distress: cp.id }); return; }
      if (top !== state.player) {
        const c = state.civs[top];
        const choice = c.treasury >= mergerCost(cp) ? 'merge' : c.treasury >= teachOutCost(cp) ? 'teachout' : 'die';
        const was = cp.civ;
        const res = resolveDistress(cp, top, choice);
        if (res.ok && (was === state.player || top === state.player || state.fog[cp.hex[1]][cp.hex[0]])) events.push({ title: was === state.player ? 'You lost a campus' : 'Consolidation', at: [...cp.hex], text: `${was === state.player ? `<p>No battle: rival Admissions Recruiters poached students from ${cp.name} turn after turn until it was Distressed, and ${CIVS[top].name} took it over.</p>` : ''}<p>${res.text}</p>` });
      } else if (cp.distress <= 0) {
        const res = resolveDistress(cp, top, 'die');
        events.push({ title: 'A campus closes', text: `<p>You never decided, so ${res.text}</p>` });
      }
      if (cp.civ === state.player && distressed.includes(cp)) events.push({ title: `${cp.name} is Distressed`, at: [...cp.hex], openCampus: cp.id, text: `<p>Rival recruiters have drained ${cp.name} down to almost nothing. Grow it back, station Adjuncts there, or buy capital projects, or it will be absorbed.</p>` });
    });
    Object.keys(state.civs).forEach(id => { const c = state.civs[id]; if (!c.dead && !civAlive(id)) { c.dead = true; state.units = state.units.filter(u => u.civ !== id); if (id !== state.player) events.push({ title: `${CIVS[id].name} is gone`, text: `<p>The last ${CIVS[id].name} campus has closed or been absorbed.</p>` }); } });
    state.units.forEach(u => {
      if (u.task === 'landscape') { u.taskLeft--; if (u.taskLeft <= 0) { addLandscape(...u.hex); u.task = null; if (u.civ === state.player) notes.push('Groundskeepers finish landscaping a tile: +1 Students when it is worked.'); } }
      if (u.task === 'road') { u.taskLeft--; if (u.taskLeft <= 0) { addRoad(...u.hex); u.task = null; if (u.civ === state.player) notes.push('Groundskeepers finish a Feeder Road.'); } }
    });
    state.year += 2; state.turn += 1;
    // new hires report for work once HR paperwork clears
    state.campuses.forEach(cp => {
      if (!cp.pendingHire) return;
      const type = cp.pendingHire; cp.pendingHire = null;
      if (!UNITS[type]) return;
      addUnit(cp.civ, type, [...cp.hex]);
      if (cp.civ === state.player) notes.push(`HR paperwork cleared: a new ${UNITS[type].name} reports for work at ${cp.name}.`);
    });
    world.computeDevelopment(state.year);
    state.units.forEach(u => { u.moves = u.task ? 0 : unitDef(u.type).moves * 3; u.shaken = 0; });
    state.campuses.forEach(c => { c._secHits = 0; });
    state.units.filter(u => u.civ === state.player && u.path).forEach(u => events.push(...advance(u)));
    state.units.filter(u => u.civ === state.player && (u._arrived || u._blocked)).forEach(u => {
      const near = state.campuses.slice().sort((a, b) => world.distHex(a.hex, u.hex) - world.distHex(b.hex, u.hex))[0];
      notes.push(`${unitDef(u.type).name} ${u._arrived ? 'reached its Go To destination' : 'found its route blocked and stopped'}${near ? ` near ${near.name}` : ''}.`);
      delete u._arrived; delete u._blocked;
    });
    renameAll();
    updateFog();
    state.campuses.filter(c => c.civ === state.player).forEach(cp => {
      const near = state.units.filter(u => u.civ !== state.player && !INDEPENDENT.includes(u.civ) && unitDef(u.type).attack >= 1 && !['committee', 'mooc'].includes(u.type) && world.distHex(u.hex, cp.hex) <= L().warn && state.fog[u.hex[1]][u.hex[0]] === 2);
      if (near.length) {
        const def = state.units.filter(u => u.civ === state.player && u.hex[0] === cp.hex[0] && u.hex[1] === cp.hex[1] && ['adjuncts', 'faculty'].includes(u.type)).length;
        const who = [...new Set(near.map(u => `${u.civ === 'barb' ? '' : CIVS[u.civ].name + ' '}${unitDef(u.type).name}`))].join(', ');
        notes.push(`Threat near ${cp.name}: ${who}. ${def ? `${def} defender${def > 1 ? 's' : ''} on campus.` : `Only Campus Security (${campusSecurity(cp)}) defends it. Hire Adjuncts or Tenured Faculty there.`}`);
      }
    });
    const era = eraOf(state.year).name;
    if (era !== prevEra) events.push({ era, title: `A new era: ${era}`, text: `<p>The year is ${state.year}. ${eraBlurb(era)}</p>` });
    spawnIvyPlus(events);
    renameSystems(state.year);
    const stage = stageOf(P0, state.year, state.civs[P0].techs), civNow = civNameIn(P0, state.year);
    if (stage !== prevStage) events.push({ title: 'Now known as…', text: `<p>Your campuses are now <b>${stage === 'UC' ? 'UC campuses' : stage === 'Cal State' ? 'Cal State campuses' : stage + 's'}</b>. ${STAGE_NOTES[P0 + ':' + stage] || ''}</p>` });
    if (civNow !== prevCivName) events.push({ title: 'A new name for the system', text: `<p>Your university system is now <b>${civNow}</b>. ${STAGE_NOTES[P0 + ':civ:' + civNow] || ''}</p>` });
    if (state.year >= 1956 && !state.seenEvents.includes('interstates')) {
      state.seenEvents.push('interstates');
      events.push({ title: 'The Interstates arrive', text: '<p>The 1956 Highway Act lays down the Interstate system. Personnel move fast along it, and the Parking Structure is now possible.</p><p>The GI Bill wave has also crested: suburbs and cities no longer give its bonus to Students.</p>' });
    }
    if (state.year >= 1972 && !state.seenEvents.includes('pell')) {
      state.seenEvents.push('pell');
      events.push({ title: 'Pell Grants', text: '<p>Federal grants for low-income students arrive. Campuses can now build a <b>Financial Aid Office</b>.</p>' });
    }
    if (state.year >= 1980 && !state.seenEvents.includes('bayhdole')) {
      state.seenEvents.push('bayhdole');
      events.push({ title: 'The Bayh-Dole Act', text: '<p>Universities can now own patents from federally funded research. If you know Federal Research Contracts, campuses can build a <b>Tech Transfer Office</b>.</p>' });
    }
    const once = (id, year, fn, who) => { if (state.year >= year && !state.seenEvents.includes(id)) { state.seenEvents.push(id); const e = fn(); if (e) { const w = who || WHO[id]; if (w) e.who = typeof w === 'function' ? w() : w; e.history = true; e.hist = id; e.histYear = year; events.push(e); } } };
    const alive = ids => ids.filter(id => state.civs[id] && civAlive(id));
    const WHO = { // events that only touch some systems (everyone else gets a one-line note)
      crackdown: ['forprofit'], varsityblues: ['ivy'],
      dotcom: () => Object.keys(state.civs).filter(id => state.civs[id].techs.includes('endowment')), boom2021: () => Object.keys(state.civs).filter(id => state.civs[id].techs.includes('endowment')),
      endowtax1: () => PRIVATE_SYSTEMS.filter(id => state.civs[id] && endowmentTaxRate(id) > 0), endowtax2: () => PRIVATE_SYSTEMS.filter(id => state.civs[id] && endowmentTaxRate(id) > 0),
      aicred: () => [...new Set(state.campuses.filter(c => c.buildings.includes('online') && c.size >= 10).map(c => c.civ))]
    };
    const publicHit = () => alive(PUBLIC_SYSTEMS);
    // ----- more history: each one also says in a line what it did, for players it doesn't touch -----
    once('sputnik', 1958, () => {
      Object.values(state.civs).forEach(c => { c.rp += 6; });
      return { title: 'Sputnik', brief: 'Sputnik: Washington pours money into science and starts federal student loans (the National Defense Education Act).',
        text: '<p>A Soviet satellite beeps overhead and Washington panics about science. The <b>National Defense Education Act</b> funds science, math and foreign languages and makes the first federal student loans.</p><p>Every system gets <b>+6 research</b> now, and the new Advancement <b>National Defense Education Act</b> is open to all.</p>' };
    });
    once('civilrights', 1964, () => {
      alive(['hbcu']).forEach(id => { state.civs[id].prestige += 3; state.campuses.filter(c => c.civ === id).forEach(c => { c.growth += 6; }); });
      return { title: 'The Civil Rights Act', brief: 'The Civil Rights Act bars discrimination at colleges that take federal money.',
        text: '<p>After a decade of court fights and the integration of Southern flagships, the <b>Civil Rights Act</b> bars discrimination in any program that takes federal money.</p><p>HBCUs gain <b>+3 Prestige</b> and a burst of growth at every campus, and Washington starts paying closer attention to them.</p>' };
    }, ['hbcu']);
    once('kentstate', 1970, () => {
      const hit = []; [...new Set(state.campuses.map(c => c.civ))].forEach(id => { const big = state.campuses.filter(c => c.civ === id).sort((a, b) => b.size - a.size)[0]; if (big && !INDEPENDENT.includes(id)) { big.unrestUntil = state.year + 2; if (id === state.player) hit.push(big.name); } });
      return { title: 'Kent State and the Student Strike', brief: 'Kent State: a national student strike closes hundreds of campuses.',
        text: `<p>National Guard troops kill four students at Kent State, and a national student strike follows. Every system's largest campus is <b>in turmoil for a turn</b> (−3 content students)${hit.length ? `, including <b>${hit.join(', ')}</b>` : ''}. Financial Aid and Student Services help it pass.</p>` };
    });
    once('titleix', 1972, () => {
      const late = alive(Object.keys(state.civs).filter(id => !INDEPENDENT.includes(id) && id !== 'barb')).filter(id => !state.civs[id].techs.includes('coeducation'));
      late.forEach(id => { state.civs[id].techs.push('coeducation'); state.civs[id].prestige = Math.max(0, state.civs[id].prestige - 2); });
      return { title: 'Title IX', brief: 'Title IX: no sex discrimination at schools that take federal money.',
        text: `<p><b>Title IX</b> bans sex discrimination at schools that take federal money, from admissions to athletics. ${late.length ? `Systems that hadn't admitted everyone yet are made to: <b>${late.map(sysLabel).join(', ')}</b> get Coeducation now, with −2 Prestige for being late.` : 'Every system already admits everyone.'}</p><p>By 1980 women are the majority of college students, and they still are.</p>` };
    }, () => alive(Object.keys(state.civs)).filter(id => !state.civs[id].techs.includes('coeducation')));
    once('prop13', 1978, () => {
      state.flags.stateCut = { until: 1986, pct: 0.2 };
      return { title: 'The Tax Revolt', brief: 'Proposition 13 and the tax revolt: public universities lose state money until 1986.',
        text: '<p>California voters pass <b>Proposition 13</b>, capping property taxes, and other states follow. State budgets tighten, and public universities start shifting costs onto tuition.</p><p>Public systems (Land-Grant, Directionals, California Collective, Community Colleges, HBCUs and Tech Institutes) lose <b>20% of their Funding</b> until 1986. Raising tuition in the budget makes up some of it.</p>' };
    }, publicHit);
    once('tvrights', 1984, () => (state.flags.tvrights = true, { title: 'NCAA v. Board of Regents', brief: 'The Supreme Court lets schools sell their own football TV rights.',
      text: '<p>The Supreme Court ends the NCAA\'s control of football on TV. Big programs sell their own games, and the money flows.</p><p>Football Stadiums now give <b>+1 Philanthropy</b> more.</p>' }), () => alive(['ff', ...new Set(state.campuses.filter(c => c.buildings.includes('stadium')).map(c => c.civ))]));
    once('statecut2', 2009, () => {
      state.flags.stateCut = { until: 2016, pct: 0.25 }; state.debt += 30;
      return { title: 'The Great Recession Cuts', brief: 'After the 2008 crash, states cut public universities hard until 2016.',
        text: '<p>After the crash, states slash higher education budgets, and public universities raise tuition to make up the gap. Students borrow more.</p><p>Public systems lose <b>25% of their Funding</b> until 2016, and the national student debt meter jumps.</p>' };
    }, publicHit);
    once('promise', 2014, () => ({ title: 'Free Community College', brief: 'Tennessee Promise makes community college tuition-free; other states copy it.',
      text: '<p><b>Tennessee Promise</b> makes community college tuition-free for new high school graduates, and other states copy it.</p><p>Community Colleges can now research <b>Free Community College</b> (+2 Students at every campus).</p>' }), ['cc']);
    once('nil', 2021, () => { state.flags.nil = true; return { title: 'NIL Money', brief: 'College athletes can now be paid for their name, image and likeness.',
      text: '<p>The Supreme Court and the states open the door: college athletes can be paid for their <b>name, image and likeness</b>. Booster collectives form overnight, and conferences chase TV money.</p><p>Football Stadiums give <b>+2 Funding</b>. In 2025, sharing revenue with athletes adds $0.10M a turn to every Stadium\'s upkeep.</p>' }; }, () => alive(['ff', ...new Set(state.campuses.filter(c => c.buildings.includes('stadium')).map(c => c.civ))]));
    once('sffa', 2023, () => { state.flags.sffa = true; return { title: 'The Affirmative Action Ruling', brief: 'The Supreme Court ends race-conscious admissions.',
      text: '<p>In <i>Students for Fair Admissions</i>, the Supreme Court rules that colleges can no longer consider race in admissions. The <b>Affirmative Action Office</b> no longer gives its Students or Prestige bonus.</p>' }; }, () => alive(Object.keys(state.civs)).filter(id => state.civs[id].techs.includes('affirmative')));
    once('encampments', 2024, () => ({ title: 'The Campus Encampments', brief: 'Protest encampments spread across campuses; several presidents resign.',
      text: '<p>Protest encampments spread across campuses, followed by arrests, congressional hearings and several presidents\' resignations. Every campus has <b>−1 content student</b> until 2028.</p>' }));
    once('revshare', 2025, () => { state.flags.revshare = true; return null; });
    once('researchcut', 2025, () => { state.flags.researchCut = { until: 2030, keep: 0.7 };
      return { title: 'The Research Funding Fight', brief: 'Washington caps the overhead it pays on research grants; research falls until 2030.',
        text: '<p>Washington moves to cap the overhead ("indirect costs") it pays universities on research grants at 15%, cancels many grants and freezes others. Courts block parts of it, but labs shrink anyway.</p><p>Every system\'s research is <b>cut by 30% until 2030</b>. Systems that live on research (Tech Institutes, Land-Grants) feel it most.</p>' }; }, () => alive(['tech', 'landgrant', ...Object.keys(state.civs).filter(id => state.campuses.some(c => c.civ === id && c.buildings.includes('science')))]));
    if (state.year >= 1984 && state.year % 4 === 0) publishRanking('national', events);
    if (state.year >= 2006 && state.year % 4 === 2) publishRanking('global', events);
    debtTick(events);
    once('forgiveness', 2024, () => { const before = Math.round(state.debt); state.debt = Math.round(state.debt * 0.5); const crisis = state.debtCrisis; if (crisis) state.debtCrisis = Math.floor(crisis / 2); return { title: 'Loan Forgiveness', text: `<p>Washington forgives a big slice of student debt. The national debt meter drops from ${before} to ${Math.round(state.debt)} of 500.${crisis ? (state.debtCrisis ? ` The Debt Crisis eases: ${state.debtCrisis} turn${state.debtCrisis > 1 ? 's' : ''} left instead of ${crisis}.` : ' The Debt Crisis ends now.') : ''}</p>` }; });
    once('aigov', 1982, () => ({ title: 'Private Equity discovers higher ed', text: '<p>A new governance model is available: <b>Private Equity</b>. Halve your upkeep, charge whatever you like, and watch your Prestige drain. Administration → Governance.</p>' }));
    once('loans', 1982, () => { state.flags.loans = true; return { title: 'Federal Student Loans', text: '<p>Washington guarantees student loans, and tuition can rise without anyone noticing yet. <b>Tuition revenue +30%</b> for everyone, for the rest of the game.</p>' }; });
    once('intl', 2000, () => { state.flags.intl = true; return { title: 'The international student boom', text: '<p>Full-pay students arrive from abroad. Coastal campuses and those with an International Student Center get <b>+1 Students</b>. Canadian Recruiters start working the border.</p>' }; });
    once('recession', 2008, () => { state.campuses.filter(c => c.civ === 'cc').forEach(c => { c.growth += 10; }); return { title: 'The 2008 Recession', text: '<p>Markets crash and states cut budgets. Invested endowments lose about <b>22%</b> this turn, and those with an Investment Office lose more. Laid-off workers flood Community Colleges.</p>' }; });
    once('bear7374', 1972, () => ({ title: 'The 1973–74 Bear Market', text: '<p>Oil shocks and inflation send stocks down. Endowments lose money this turn. Yours is mostly in bonds and savings unless you know the Endowment Model, so the hit is small.</p>' }));
    once('dotcom', 2000, () => ({ title: 'The Dot-Com Crash', text: '<p>Tech stocks collapse. Invested endowments lose money for two turns.</p>' }));
    once('summermelt', 2014, () => ({ title: 'Summer Melt', sound: 'chime', text: `<p>Researchers put a name to an old problem: <b>summer melt</b>, admitted students who say yes in the spring and never show up in the fall.</p><p>From now on, every campus of size 5 or more loses a little growth each turn to melt (more at bigger campuses). A <b>Retention Specialist</b> stationed on a campus stops it there.</p>` }));
    once('moocwave', 2012, () => {
      let n = 0;
      state.campuses.filter(c => !INDEPENDENT.includes(c.civ)).forEach((cp, i) => {
        if (n >= 24 || (i * 7 + state.turn) % 3 === 2) return;
        const spot = ringHexes(cp.hex, 3).filter(h => world.distHex(h, cp.hex) >= 2 && passable({ civ: 'barb' }, ...h) && !unitsAt(...h).length)[(i * 5) % 7];
        if (spot) { const u = addUnit('barb', 'mooc', spot); u.ttl = 3; n++; }
      });
      return { title: 'The Year of the MOOC', text: `<p>Massive open online courses launch everywhere at once, free to anyone, and the press declares the end of the campus. <b>${n} MOOCs</b> appear across the map. Each one goes after the nearest campus: if it gets past the defenders, the campus loses 1 size. Keep Adjuncts or Tenured Faculty on Office Hours.</p><p>Completion rates turn out to be tiny. In three turns the whole wave fizzles out.</p>` };
    });
    once('crackdown', 2016, () => {
      const fp = state.civs.forprofit; if (!fp || !civAlive('forprofit')) return null;
      const hard = fp.techs.includes('ninetyten');
      fp.treasury = +(fp.treasury * (hard ? 0.5 : 0.7)).toFixed(2); fp.prestige = Math.max(0, fp.prestige - (hard ? 8 : 5));
      state.campuses.filter(c => c.civ === 'forprofit').forEach(c => { c.growth -= 10; });
      return { title: 'The Federal Crackdown', text: `<p>After big for-profit chains collapse and regulators move on recruiting and debt, ${sysLabel('forprofit')} loses <b>${hard ? 50 : 30}%</b> of its endowment and ${hard ? 8 : 5} Prestige, and every one of its campuses loses students.${hard ? ' Leaning on the 90/10 Loophole made it worse.' : ''}</p>` };
    });
    once('boom2021', 2020, () => ({ title: 'The Endowment Boom', text: '<p>Markets surge after the pandemic shock and invested endowments post record gains this turn, especially those with an Investment Office in private equity and venture capital.</p>' }));
    once('endowtax1', ENDOW_TAX.start, () => {
      const hit = PRIVATE_SYSTEMS.filter(id => state.civs[id] && endowmentTaxRate(id) > 0).map(id => CIVS[id].name);
      return { title: 'The Endowment Tax', text: `<p>The 2017 tax law creates a <b>1.4% federal excise tax</b> on the investment income of rich private universities. Public systems never pay it.</p><p>${hit.length ? `Paying now: <b>${hit.join(', ')}</b>.` : 'No private system is rich enough to pay yet.'}${PRIVATE_SYSTEMS.includes(state.player) ? ' You are a private system, so watch your endowment per student.' : ' As a public system, you are exempt.'}</p>` };
    });
    once('endowtax2', ENDOW_TAX.raise, () => {
      const hit = PRIVATE_SYSTEMS.filter(id => state.civs[id] && endowmentTaxRate(id) > 0).map(id => `${CIVS[id].name} (${(endowmentTaxRate(id) * 100).toFixed(1)}%)`);
      return { title: 'The Endowment Tax Goes Up', text: `<p>A 2025 federal law replaces the flat 1.4% with tiers by endowment per student: <b>1.4%, 4% and 8%</b>. Systems with fewer than 3,000 tuition-paying students are now exempt, and public systems still pay nothing.</p><p>${hit.length ? `Paying now: <b>${hit.join(', ')}</b>.` : 'No private system pays at the moment.'}</p>` };
    });
    once('varsityblues', 2019, () => { if (state.civs.ivy) state.civs.ivy.prestige = Math.max(0, state.civs.ivy.prestige - 6); return { title: 'Varsity Blues', text: '<p>An admissions bribery scandal breaks. Rich parents faked athletic records to buy their kids in. The <b>Ivy League loses 6 Prestige</b>.</p>' }; });
    once('covid', 2020, () => { let hit = 0; state.campuses.forEach(c => { if (c.buildings.includes('branchabroad')) { c.buildings = c.buildings.filter(b => b !== 'branchabroad'); if (c.civ === state.player) notes.push(`COVID closes ${c.name}'s Branch Campus Abroad. The host country keeps the building.`); } }); state.campuses.forEach(c => { if (!c.buildings.includes('zoom') && !c.buildings.includes('online') && c.size > 3) { c.size--; hit++; } }); return { title: 'COVID-19', text: `<p>Campuses close overnight. Every campus above size 3 without an Online Division or Zoom Studio <b>loses 1 size</b> (${hit} campuses hit).</p>` }; });
    once('relief', 2022, () => { Object.values(state.civs).forEach(c => { c.treasury += 1; }); return { title: 'Federal Relief Funds', text: '<p>Washington sends emergency money: <b>+$1.0M</b> to everyone.</p>' }; });
    once('aicred', 2026, () => { let n = 0; state.campuses.filter(c => c.buildings.includes('online') && c.size >= 10).forEach(c => { state.civs[c.civ].prestige = Math.max(0, state.civs[c.civ].prestige - 3); n++; }); return { title: 'The AI Credibility Crisis', text: `<p>Employers start assuming online coursework was written by AI. Every big campus leaning on an Online Division costs its system <b>3 Prestige</b> (${n} hit). Physical campuses look better than ever.</p>` }; });
    once('cliff', 2026, () => { state.flags.cliff = true; return { title: 'The Enrollment Cliff', text: '<p>Fewer babies were born after 2008, and now there are fewer high school graduates. Suburbs and cities in the <b>Northeast and Midwest give 1 fewer Student</b> from now on. Mergers are cheaper than ever.</p>' }; });
    // victory and defeat (the player)
    const P = state.player, total = state.campuses.reduce((a, c) => a + c.size, 0), mineSize = state.campuses.filter(c => c.civ === P).reduce((a, c) => a + c.size, 0);
    const winOnce = (id, title, text) => { if (!state.won.includes(id)) { state.won.push(id); events.push({ title, text, victory: id }); } };
    if (!civAlive(P)) state.over = { title: 'Your system has closed', text: '<p>Your last campus is gone. Higher education moves on without you.</p>' };
    else {
      if (Object.keys(CIVS).every(id => id === P || !civAlive(id))) winOnce('conquest', 'Conquest Victory', '<p>Every rival campus has been absorbed or closed. You are the only higher education left in North America.</p>');
      if (state.year >= 1966 && mineSize > total / 2) winOnce('enrollment', 'Enrollment Victory', '<p>More than half of all students on the continent are now enrolled with you.</p>');
      if (state.civs[P].rankStreak >= 3) winOnce('rankings', 'Rankings Victory', '<p>One of your campuses has been #1 in the American Bulletin & National Report Ranking three issues in a row. Every admissions brochure in America now quotes you.</p>');
      if (state.civs[P].treasury >= 250) winOnce('endowment', 'Endowment Victory', '<p>Your endowment tops $250M. You are now a hedge fund with a university attached.</p>');
      if (state.year >= END_YEAR) state.over = { title: 'The Fiscal Year Report', text: '' , report: true };
    }
    aiDiplomacy(events);
    // Wonders are world news (a bulletin with a picture); your own finished projects ask what to build next, Civ-style
    (state._news || []).forEach(n => {
      if (n.kind === 'w') events.push({ wonder: n.id, campus: n.campus, civ: n.civ, title: `Wonder of Higher Ed: ${n.name}` });
      if (n.civ === state.player) events.push({ built: n.id, kind: n.kind, campus: n.campus, title: `${(state.campuses.find(c => c.id === n.campus) || {}).name || 'Campus'}: ${n.name} complete` });
    });
    state._news = [];
    return { notes, events };
  }

  function eraBlurb(era) {
    return {
      'Access Era': 'Pell Grants, Title IX and open admissions widen the student pool.',
      'Loan Era': 'Federal loans let tuition rise, and the American Bulletin & National Report Ranking starts the Prestige race.',
      'Arms Race Era': 'Growth slows. From here on, students are won by taking them from someone else.',
      'COVID Era': 'Campuses close overnight. Online is suddenly everywhere.',
      'The Cliff': 'The number of high school graduates starts to fall.'
    }[era] || '';
  }

  // ----- Ivy Plus: a new elite campus appears at the start of each era -----
  function spawnIvyPlus(events) {
    (map.ivyPlus || []).forEach(([name, u0, v0]) => {
      const key = 'ivyplus:' + name, year = IVY_PLUS_YEAR[name] ?? 1966;
      if (state.year < year || state.seenEvents.includes(key)) return;
      state.seenEvents.push(key);
      const site = world.hexOf(u0, v0); if (!site) return;
      // nearest land hex with no units and no campus too close (relax the gap if a rival already sits on the spot)
      const free = (h, gap) => world.inside(...h) && !world.isWater(...h) && !state.units.some(x => x.hex[0] === h[0] && x.hex[1] === h[1])
        && state.campuses.every(c => world.distHex(c.hex, h) >= gap);
      const near = [];
      for (let r = site[1] - 4; r <= site[1] + 4; r++) for (let c = site[0] - 4; c <= site[0] + 4; c++) if (world.inside(c, r) && world.distHex(site, [c, r]) <= 4) near.push([c, r]);
      near.sort((a, b) => world.distHex(a, site) - world.distHex(b, site));
      const hex = near.find(h => free(h, MIN_CAMPUS_GAP)) || near.find(h => free(h, 2));
      if (!hex) return;
      const ind = INDEPENDENT_OF[name] || 'ivyplus', mega = ind === 'megau';
      if (!state.civs[ind]) { newCiv(ind); Object.assign(state.civs[ind], { treasury: mega ? 3 : 1.5, prestige: mega ? 4 : 10, gov: 'board' }); }
      state.civs[ind].dead = false;
      const late = state.year >= 2000;
      const cp = addCampus(ind, hex, mega ? 12 : late ? 8 : 6, name);
      cp.buildings = mega ? ['bursar', 'recruitoffice', 'online', 'brandoffice', 'parking'].filter(b => BUILDINGS[b]) : ['library', 'alumnihall', 'science', 'bursar', 'recruitoffice', ...(late ? ['intlcenter'] : [])];
      cp.build = mega ? 'u:adjuncts' : 'u:faculty';
      const guards = mega ? 2 : late ? 3 : 2;
      cp.guardCap = guards;
      for (let i = 0; i < guards; i++) addUnit(ind, mega ? 'adjuncts' : 'faculty', [...hex]).sentry = true;
      if (mega) {
        if (state.fog[hex[1]][hex[0]] === 0) state.fog[hex[1]][hex[0]] = 1;
        events.push({ title: `${name} opens`, history: true, who: [], brief: `${name} opens: an independent online giant (Online Whale U) worth taking over.`, text: `<p>The white whale surfaces: <b>${name}</b>, an independent <b>online</b> university (an Online Whale U) with no size cap. It opens at size ${cp.size}, mostly adult learners who never set foot on its office-park campus, guarded by ${guards} Adjunct pools.</p><p>It never expands or attacks, but it pulls students from everywhere. Take it over for +4 Prestige and its enormous enrollment.</p>` });
        return;
      }
      if (state.fog[hex[1]][hex[0]] === 0) state.fog[hex[1]][hex[0]] = 1;
      events.push({ title: `${name} opens`, history: true, who: [], brief: `${name} opens: a new independent Ivy Plus campus.`, text: `<p>A new elite rival appears: <b>${name}</b>, an <b>Ivy Plus</b> campus. It starts at size ${cp.size} with a Library, Alumni Hall and Science Building, guarded by ${guards} Tenured Faculty.</p><p>It belongs to no one. Take it over and your university system gains <b>+6 Prestige</b>. The Ivy League will be trying too.</p>` });
    });
  }

  function fiscalReport() {
    return Object.keys(CIVS).filter(id => state.civs[id]).map(id => {
      const cps = state.campuses.filter(c => c.civ === id), c = state.civs[id];
      const enrollment = cps.reduce((a, x) => a + x.size * 250, 0);
      const score = Math.round(enrollment / 250 + c.prestige + c.treasury * 2 + cps.length * 5);
      return { id, name: CIVS[id].name, campuses: cps.length, enrollment, prestige: Math.floor(c.prestige), treasury: c.treasury, score };
    }).sort((a, b) => b.score - a.score);
  }

  const startTurnUnits = () => state.units.filter(u => u.civ === state.player && u.moves > 0 && !u.task && !u.sentry && !u.path);

  // ----- starting in a later era: let history play out, with the AI running your civ and nobody allowed to attack it -----
  function fastForward(year) {
    const P = state.player;
    state.civs[P].ai = true;
    while (state.year < year && !state.over) endTurn();
    state.civs[P].ai = false;
    state.over = null; state.won = [];
    // the Hall of Fame only counts what you do yourself, and a head start can't hand you a Rankings Victory
    state.stats = { battles: 0, battlesWon: 0, takeovers: 0, trained: {}, bestRank: null, peakEndowment: state.civs[P].treasury, peakCampuses: state.campuses.filter(c => c.civ === P).length };
    state.civs[P].rankStreak = 0;
    state.systems.forEach(id => { if (id !== P) { const r = relOf(id); r.met = true; r.status = 'neutral'; r.since = state.year; r.lastTalk = state.year; } });
    if (!state.campuses.some(c => c.civ === P)) { // should not happen, but never hand over an empty civ
      const spot = state.huts.length ? state.huts.shift() : null;
      if (spot) addCampus(P, [spot[0], spot[1]], 3);
    }
    state.units.filter(u => u.civ === P).forEach(u => { u.path = null; u.goal = null; u.sentry = false; u._goal = undefined; u.moves = unitDef(u.type).moves * 3; });
    // every campus you inherit gets at least one defender
    state.campuses.filter(c => c.civ === P && c.build.startsWith('u:')).forEach(cp => { cp.build = firstProject(cp); });
    // by a later era everyone knows the map: reveal it all as last-seen (rivals' units stay hidden until you see them)
    for (let r = 0; r < world.rows; r++) for (let c = 0; c < world.cols; c++) if (!state.fog[r][c]) state.fog[r][c] = 1;
    updateFog();
  }

  updateFog();
  const api = { barredOptions, hire, canHire, hireCost, personnelOptions, campusSecurity, firstProject, giftAmount, summerMelt, hasRetention, atWar, relOf, declare, propose, proposals, answer, checkContact, strengthOf, repWord, attitudeWord, STATUS,
    state, world, siteOk, ring: ringHexes, moodOf, setGov, senateVote, rankScores, adjacentRivals, attack, canAttack, attackOdds, enemyUnitsAt, defenseOf, poach, poachAmount, resolveDistress, mergerCost, teachOutCost, topDrainer, defenders, fiscalReport, tileYield, campusYield, workedTiles, area, campusType, campusCap, campusRadius, civSummary, civEconomy,
    campusAt, unitsAt, hutAt, specialAt, hasRoad, roadSet, interstateSet, interstateLinks, findPath, advance, setGoto, pathTurns, passable, canFound, found, longName, grantInfo, barredTechs, startRoad, startLandscape, landscapeWhy, isLandscaped, landSet,
    endTurn, startTurnUnits, updateFog, moveCost, buildOptions, buildInfo, buyPrice, sellBuilding, availableTechs, setResearch, knows, ownsWonder
  };
  if (!opts.saved && state.startYear > 1946) fastForward(state.startYear);
  return api;
}
