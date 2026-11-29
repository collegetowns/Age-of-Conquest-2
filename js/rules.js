// Rules data: advancements, campus capital projects and Wonders. Edit numbers here to rebalance.
// Research cost is in research points; building cost is in Funding; upkeep is $M per turn.

export const TECHS = [
  // Postwar Boom
  { id: 'gibill', name: 'GI Bill Processing', year: 1946, cost: 8, req: [], text: 'Process the flood of veterans. Unlocks Quonset Hut Dorms.' },
  { id: 'fedresearch', name: 'Federal Research Contracts', year: 1946, cost: 12, req: [], text: 'Washington pays for research. Unlocks the Science Building.' },
  { id: 'alumni', name: 'Alumni Association', year: 1946, cost: 10, req: [], text: 'Organize your graduates into a giving machine. Unlocks Alumni Hall.' },
  { id: 'greatbooks', name: 'Great Books Core', year: 1946, cost: 12, req: [], text: 'A shared canon. +1 Prestige every turn.' },
  { id: 'bridges', name: 'Bridge Programs', year: 1946, cost: 10, req: [], text: 'Summer bridge programs for incoming students (and, yes, actual bridges). +1 Students at every campus.' },
  { id: 'masterplan', name: 'System Alignment', year: 1950, cost: 18, req: ['fedresearch'], text: 'A statewide plan for public higher ed. Unlocks the Master Plan Wonder (California Collective only).' },
  { id: 'ndea', name: 'National Defense Education Act', year: 1958, cost: 16, req: ['fedresearch'], text: 'After Sputnik, Washington pays for science, math and languages, and lends to students for the first time. +1 research at every campus, and +1 Students at every campus with a Science Building.' },
  { id: 'urbanrenewal', name: 'Urban Renewal (Section 112)', year: 1959, cost: 18, req: [], text: 'Federal urban renewal money lets universities clear nearby neighborhoods and expand. Unlocks Urban Renewal Expansion for campuses next to a city.' },
  // Access Era
  { id: 'researchpark', name: 'Research Parks', year: 1966, cost: 26, req: ['fedresearch'], text: '"Eds and meds": universities team up with industry next door. Unlocks the Research Triangle Wonder and, from 2010, the Innovation District.' },
  { id: 'openadmissions', name: 'Open Admissions', year: 1966, cost: 20, req: ['greatbooks'], text: 'Anyone with a diploma gets in. Unlocks the Brutalist Concrete Tower.' },
  { id: 'coeducation', name: 'Coeducation', year: 1966, cost: 22, req: [], text: 'Admit everyone. +1 Students at every campus.' },
  { id: 'affirmative', name: 'Affirmative Action Office', year: 1966, cost: 24, req: ['openadmissions'], text: 'A wider student pool. +1 Students at every campus and +1 Prestige every turn.' },
  { id: 'newdepts', name: 'New Departments', year: 1966, cost: 22, req: ['greatbooks'], text: 'Ethnic Studies, Women\'s Studies, a Business School. Unlocks Cultural Centers.' },
  { id: 'becomeuniv', name: 'Become a "University"', year: 1966, cost: 20, req: [], civ: 'directional', fx: { prestigeOnce: 4, rename: true }, text: 'Directionals only. Rename every campus a University. +4 Prestige.' },
  // Loan Era
  { id: 'enrollmgmt', name: 'Enrollment Management', year: 1982, cost: 36, req: ['openadmissions'], text: 'Algorithmic financial aid squeezes out more tuition. Unlocks the Climbing Wall Rec Center and the Lazy River.' },
  { id: 'adjunctification', name: 'Adjunctification', year: 1982, cost: 30, req: [], text: 'Cheap teaching. Unlocks the Adjunct Pool. (A trap: it slowly drains Prestige.)' },
  { id: 'tvcontracts', name: 'TV Contracts', year: 1982, cost: 34, req: [], text: 'Games bring in boosters and Philanthropy. Unlocks the Football Stadium.' },
  { id: 'branding', name: 'Branding Office', year: 1982, cost: 30, req: [], text: 'A new logo every five years. Unlocks the Branding Office and the Starchitect Library.' },
  // Arms Race Era
  { id: 'global', name: 'Global Campuses', year: 2005, cost: 55, req: ['intlagents'], text: 'Branch campuses in the Gulf and East Asia, paid for by the host country. Unlocks the Branch Campus Abroad.' },
  { id: 'intlagents', name: 'International Recruitment Agents', year: 2000, cost: 50, req: [], text: 'Full-pay students from abroad. Unlocks the International Student Center.' },
  { id: 'opm', name: 'Online Program Managers', year: 2000, cost: 50, req: [], text: 'Outsourced online degrees; split the revenue. Unlocks the Online Division.' },
  { id: 'moocs', name: 'MOOCs', year: 2000, cost: 55, req: [], text: 'Massive open online courses. Hyped for two turns: +3 Prestige, then nothing. (A trap.)' },
  { id: 'endowment', name: 'The Endowment Model', year: 1982, cost: 40, req: ['alumni'], text: 'Invest the endowment like Yale in the mid-1980s: stocks and alternatives instead of bonds. Full market returns, good years and bad. Unlocks the Investment Office and the $50 Billion Endowment.' },
  { id: 'testoptional', name: 'Test-Optional', year: 2000, cost: 45, req: [], text: 'More applicants, a lower acceptance rate. +2 Prestige every turn.' },
  // COVID Era
  { id: 'hyflex', name: 'HyFlex', year: 2020, cost: 70, req: ['opm'], text: 'Teach in person and online at once, badly. Unlocks the Zoom Studio.' },
  { id: 'genai', name: 'Generative AI', year: 2020, cost: 80, req: [], text: 'Cuts teaching costs: buildings cost 15% less Funding. (The credibility crisis arrives later.)' },
  // The Cliff
  { id: 'promise', name: 'Free Community College', year: 2014, cost: 45, req: [], civ: 'cc', text: 'Community Colleges only. Tennessee Promise and its copies: tuition-free community college. +2 Students at every campus.' },
  { id: 'adultlearners', name: 'Adult Learners and Microcredentials', year: 2026, cost: 90, req: [], text: 'A new student source: 35-year-olds. +2 Students at every campus.' },
  { id: 'progprior', name: 'Program Prioritization', year: 2026, cost: 85, req: [], text: 'Cut departments for cash: selling a building returns twice as much.' },
  { id: 'hedgefund', name: 'Hedge Fund with a University Attached', year: 2026, cost: 140, req: ['endowment'], text: 'The final tech. +$1.0M every turn.' },
  // ----- civ exclusives (2 per civ) and shared techs. fx: sAll/gAll/dAll/researchAll per campus; prestige and dFlat per turn;
  // prestigeOnce/cashOnce when learned; foundSize; poachPlus; mergerMult; tuition (multiplier); stadiumD; noCap; rename; lockedBy.
  { id: 'regional', name: 'Regional Consolidation', year: 2000, cost: 45, req: [], civ: 'directional', fx: { mergerMult: 0.5, sAll: 1 }, text: 'Directionals only. Fold the small campuses into one system. Mergers cost half, +1 Students at every campus.' },
  { id: 'legacy', name: 'Legacy Admissions', year: 1946, cost: 14, req: [], civ: 'ivy', fx: { prestige: 0.5, dAll: 1 }, text: 'Ivy League only. Alumni children get a thumb on the scale. +1 Philanthropy at every campus and +0.5 Prestige every turn.' },
  { id: 'earlydecision', name: 'Early Decision', year: 1966, cost: 24, req: ['legacy'], civ: 'ivy', fx: { sAll: 1, tuition: 1.15 }, text: 'Ivy League only. Lock in full-pay students early. +1 Students at every campus and 15% more tuition.' },
  { id: 'workforce', name: 'Workforce Contracts', year: 1966, cost: 20, req: [], civ: 'cc', fx: { gAll: 1, dAll: 1 }, text: 'Community Colleges only. Local employers pay for training. +1 Funding and +1 Philanthropy at every campus.' },
  { id: 'dualenroll', name: 'Dual Enrollment', year: 1982, cost: 30, req: [], civ: 'cc', fx: { sAll: 2 }, text: 'Community Colleges only. High schoolers take your classes. +2 Students at every campus.' },
  { id: 'realignment', name: 'Conference Realignment', year: 1982, cost: 34, req: ['tvcontracts'], civ: 'ff', fx: { dFlat: 0.5, prestigeOnce: 2 }, text: 'Football Factory only. Join a richer conference two time zones away. +$0.5M every turn and +2 Prestige.' },
  { id: 'stadiumbubble', name: 'Stadium Bubble', year: 2000, cost: 45, req: ['tvcontracts'], civ: 'ff', fx: { stadiumD: 3 }, text: 'Football Factory only. Luxury suites everywhere. Each Football Stadium gives +3 more Philanthropy.' },
  { id: 'unified', name: 'Unified System', year: 1950, cost: 16, req: [], civ: 'uc', fx: { foundSize: 2, sAll: 1 }, text: 'California Collective only. One system, many campuses. New campuses start at size 2, and +1 Students at every campus.' },
  { id: 'transferguarantee', name: 'Transfer Articulation Agreement', year: 1966, cost: 24, req: ['unified'], civ: 'uc', fx: { sAll: 2 }, text: 'California Collective only. Community college students are promised a seat. +2 Students at every campus.' },
  { id: 'flagship', name: 'Flagship Designation', year: 1966, cost: 24, req: [], civ: 'landgrant', fx: { prestige: 2, rename: true }, text: 'Land-Grant only. Your first campus becomes The Flagship. +2 Prestige every turn.' },
  { id: 'extension', name: 'Extension Offices', year: 1946, cost: 12, req: [], civ: 'landgrant', fx: { sAll: 1, gAll: 1 }, text: 'Land-Grant only. A county agent in every county. +1 Students and +1 Funding at every campus.' },
  { id: 'jesuit', name: 'Jesuit Network', year: 1946, cost: 14, req: [], civ: 'catholic', lockedBy: 'dropdenom', fx: { prestige: 0.5, researchAll: 1 }, text: 'Catholic only. A network of sister schools trading faculty. +1 research at every campus and +0.5 Prestige every turn.' },
  { id: 'sistermerger', name: 'Sister School Merger', year: 1966, cost: 22, req: [], civ: 'catholic', lockedBy: 'dropdenom', fx: { mergerMult: 0.4 }, text: 'Catholic only. The women\'s college down the road joins you. Mergers cost 60% less.' },
  { id: 'nationallab', name: 'National Lab', year: 1950, cost: 20, req: ['fedresearch'], civs: ['uc', 'landgrant', 'tech'], fx: { researchAll: 2, prestige: 1 }, text: 'California Collective, Land-Grant and Tech Institutes only. Run a federal weapons or energy lab. +2 research at every campus and +1 Prestige every turn.' },
  { id: 'outofstate', name: 'Out-of-State Raiding', year: 2000, cost: 40, req: [], civs: ['uc', 'landgrant'], fx: { poachPlus: 3, tuition: 1.1 }, text: 'California Collective and Land-Grant only. Recruit full-pay students from other states. Poaching takes +3 more Students, and 10% more tuition.' },
  { id: 'football', name: 'Establish Football Program', year: 1966, cost: 28, req: [], civs: ['catholic', 'protestant'], fx: { noCap: true, dAll: 1 }, text: 'Catholic and Protestant only. Lifts the size-16 cap and adds +1 Philanthropy at every campus.' },
  { id: 'dropdenom', name: 'Quietly Drop the Denomination', year: 1982, cost: 30, req: [], civs: ['catholic', 'protestant'], fx: { prestigeOnce: 3, sAll: 1 }, text: 'Catholic and Protestant only. Become just a "private university." +3 Prestige and +1 Students at every campus, but no more religious techs.' },
  { id: 'denomfunding', name: 'Denominational Funding', year: 1946, cost: 12, req: [], civ: 'protestant', lockedBy: 'dropdenom', fx: { dFlat: 0.3, prestige: 0.5 }, text: 'Protestant only. The church sends a check every year. +$0.3M every turn and a little Prestige.' },
  { id: 'onlineministry', name: 'Online Ministry Megacampus', year: 2000, cost: 40, req: [], civ: 'protestant', lockedBy: 'dropdenom', fx: { sAll: 3 }, text: 'Protestant only. Faith-based online degrees for working adults. +3 Students at every campus.' },
  { id: 'defenselab', name: 'Defense Lab Contracts', year: 1950, cost: 18, req: [], civ: 'tech', fx: { gAll: 2, researchAll: 1 }, text: 'Tech Institutes only. The Pentagon funds your labs. +2 Funding and +1 research at every campus.' },
  { id: 'incubator', name: 'Startup Incubator', year: 2000, cost: 45, req: [], civ: 'tech', fx: { dAll: 2, prestige: 1 }, text: 'Tech Institutes only. Alumni founders give back. +2 Philanthropy at every campus and +1 Prestige every turn.' },
  { id: 'superbowl', name: 'Super Bowl Ad', year: 2000, cost: 40, req: [], civ: 'online', fx: { sAll: 2, prestigeOnce: 3 }, text: 'Online Mega U only. Thirty seconds of national airtime. +2 Students at every campus and +3 Prestige.' },
  { id: 'windfall', name: 'Pandemic Windfall', year: 2020, cost: 45, req: [], civ: 'online', fx: { sAll: 3, cashOnce: 3 }, text: 'Online Mega U only. Everyone is online now, and you were first. +3 Students at every campus and +$3.0M.' },
  { id: 'leadgen', name: 'Lead Generation', year: 1966, cost: 22, req: [], civ: 'forprofit', fx: { poachPlus: 3, sAll: 1 }, text: 'For-Profit U only. Call centers and paid web leads. Poaching takes +3 more Students, and +1 Students at every campus.' },
  { id: 'ninetyten', name: 'The 90/10 Loophole', year: 1982, cost: 30, req: [], civ: 'forprofit', fx: { tuition: 1.3 }, text: 'For-Profit U only. Count veterans\' benefits as private money: 30% more tuition. (The 2016 crackdown hits harder.)' },
  { id: 'ivycovered', name: 'Ivy-Covered Aesthetic', year: 1946, cost: 12, req: [], civ: 'darkacademia', fx: { prestige: 1 }, text: 'Dark Academia only. Fog, stone and tweed. +1 Prestige every turn.' },
  { id: 'alumnirescue', name: 'Alumni Rescue Campaign', year: 2020, cost: 40, req: [], civ: 'darkacademia', fx: { cashOnce: 3, prestigeOnce: 2 }, text: 'Dark Academia only. The board votes to close; the alumni raise the money to stop it. +$3.0M and +2 Prestige.' },
  { id: 'title3', name: 'Title III Funding', year: 1966, cost: 20, req: [], civ: 'hbcu', fx: { gAll: 1, dFlat: 0.3 }, text: 'HBCUs only. Federal funds for historically Black colleges (Higher Education Act, 1965). +1 Funding at every campus and +$0.3M every turn.' },
  { id: 'megadonor', name: 'Mega-Donor Wave', year: 2020, cost: 50, req: [], civ: 'hbcu', fx: { cashOnce: 3, prestigeOnce: 3, dAll: 1 }, text: 'HBCUs only. Billionaire gifts arrive in 2020. +$3.0M and +3 Prestige at once, and +1 Philanthropy at every campus.' }
];

// effects: s/g/d = yields at that campus; prestige = per turn; cap/radius = growth tiers; research = per turn
export const BUILDINGS = {
  library: { name: 'Library', cost: 22, upkeep: 0.02, effects: { research: 1, prestige: 0.5 }, about: '+1 research and a little Prestige.' },
  bursar: { name: "Bursar's Office", cost: 22, upkeep: 0.02, effects: { d: 1 }, about: 'Someone has to bill them. +1 Philanthropy. Required for the Recruitment Office.' },
  recruitoffice: { name: 'Recruitment Office', cost: 45, upkeep: 0.05, needs: ['bursar'], effects: { cap: 16, radius: 3 }, about: 'Size cap 16, and the Recruitment Territory grows one ring. (Civ II\'s Aqueduct.)' },
  parking: { name: 'Parking Structure', cost: 68, upkeep: 0.08, needs: ['recruitoffice'], year: 1956, notUrban: true, effects: { cap: 99, radius: 4, prestigeOnce: -1 }, about: 'No size cap, and commuters come from much farther away. Ugly: −1 Prestige. (Civ II\'s Sewer.)' },
  quonset: { name: 'Quonset Hut Dorms', cost: 15, upkeep: 0.01, tech: 'gibill', effects: { s: 2 }, about: 'Cheap, fast housing for veterans. +2 Students.' },
  science: { name: 'Science Building', cost: 38, upkeep: 0.04, tech: 'fedresearch', effects: { g: 2, research: 2 }, about: '+2 Funding and +2 research.' },
  alumnihall: { name: 'Alumni Hall', cost: 30, upkeep: 0.02, tech: 'alumni', effects: { d: 2 }, about: '+2 Philanthropy.' },
  tower: { name: 'Brutalist Concrete Tower', cost: 38, upkeep: 0.03, tech: 'openadmissions', effects: { s: 3, prestigeOnce: -2 }, about: 'Cheap space for lots of students. +3 Students, but −2 Prestige. Nobody likes it.' },
  finaid: { name: 'Financial Aid Office', cost: 30, upkeep: 0.04, year: 1972, effects: { s: 2 }, about: 'Pell Grants arrive in 1972. +2 Students.' },
  culture: { name: 'Cultural Centers', cost: 30, upkeep: 0.03, tech: 'newdepts', effects: { s: 1, prestige: 1 }, about: '+1 Students and +1 Prestige every turn.' },
  techtransfer: { name: 'Tech Transfer Office', cost: 45, upkeep: 0.03, tech: 'fedresearch', year: 1980, effects: { d: 3, research: 1 }, about: 'The Bayh-Dole Act (1980) turns patents into money. +3 Philanthropy.' },
  recwall: { name: 'Climbing Wall Rec Center', cost: 45, upkeep: 0.05, tech: 'enrollmgmt', effects: { s: 3 }, about: 'Amenities win students. +3 Students.' },
  adjunctpool: { name: 'Adjunct Pool', cost: 22, upkeep: 0, tech: 'adjunctification', effects: { g: 2, prestige: -0.5 }, about: 'Nearly free teaching. +2 Funding, but Prestige slowly drains.' },
  stadium: { name: 'Football Stadium', cost: 60, upkeep: 0.1, tech: 'tvcontracts', effects: { d: 3, prestige: 0.5 }, about: 'Big gifts from boosters; bigger upkeep. +3 Philanthropy.' },
  brandoffice: { name: 'Branding Office', cost: 30, upkeep: 0.05, tech: 'branding', effects: { prestige: 1 }, about: '+1 Prestige every turn.' },
  intlcenter: { name: 'International Student Center', cost: 52, upkeep: 0.04, tech: 'intlagents', effects: { s: 2, d: 2 }, about: 'Full-pay students from abroad. +2 Students and +2 Philanthropy.' },
  online: { name: 'Online Division', cost: 52, upkeep: 0.05, tech: 'opm', effects: { s: 4 }, about: 'Students from anywhere. +4 Students.' },
  investment: { name: 'Investment Office', cost: 60, upkeep: 0.05, tech: 'endowment', effects: { interest: 1 }, about: 'Private equity, hedge funds and venture capital: your endowment\'s market gains and losses are 50% bigger (once per system).' },
  gradschool: { name: 'Graduate School', cost: 95, upkeep: 0.04, year: 2006, minSize: 8, effects: { g: 5, research: 2, prestige: 1 }, about: 'Master\'s degrees, law and business schools, paid for with uncapped Grad PLUS loans (2006). +5 Funding, +2 research and +1 Prestige every turn, but each one pushes the national student debt meter up faster. Campuses of size 8 and up. (Not for Dark Academia or Catholic Colleges; Protestant Colleges lose 2 Philanthropy and 1 Prestige a turn to mission drift.)' },
  clearance: { name: 'Urban Renewal Expansion', cost: 55, upkeep: 0.02, tech: 'urbanrenewal', needsCity: true, effects: { s: 3, g: 2, prestigeOnce: -2 }, backlash: 6, about: 'Clear the neighborhood next door and build. +3 Students and +2 Funding, but −2 Prestige and town-gown anger: −2 content students here for 6 years. Campuses next to a city only.' },
  innovation: { name: 'Innovation District', cost: 80, upkeep: 0.04, tech: 'researchpark', year: 2010, needsCity: true, effects: { g: 4, d: 1, research: 1 }, about: 'Lab space, startups and coffee shops on the edge of campus. +4 Funding, +1 Philanthropy and +1 research. Campuses next to a city only.' },
  luxapts: { name: 'Purpose-Built Student Accommodation (PBSA)', cost: 10, upkeep: 0.12, year: 2000, noSell: true, effects: { s: 3 }, about: 'Private developers build it next to campus, so it costs almost nothing up front. +3 Students and happier students, but a $0.12M lease payment every turn, forever. It can\'t be sold.' },
  branchabroad: { name: 'Branch Campus Abroad', cost: 90, upkeep: 0.04, tech: 'global', effects: { d: 3, prestige: 1 }, about: 'A campus in Doha or Shanghai with your name on it. +3 Philanthropy and +1 Prestige every turn. World events can close it.' },
  zoom: { name: 'Zoom Studio', cost: 45, upkeep: 0.03, tech: 'hyflex', effects: { s: 2 }, about: '+2 Students.' }
};

export const WONDERS = {
  masterplan: { name: 'The Master Plan', civ: 'uc', cost: 65, tech: 'masterplan', effects: { foundSize: 2 }, about: 'California Collective only. Opens a brand-new campus nearby right away (size 2, with Adjuncts), and new campuses you found start at size 2.' },
  gothicquad: { name: 'The Gothic Quad', cost: 120, tech: 'greatbooks', effects: { prestige: 3 }, about: 'Prestige from looking 300 years old. +3 Prestige every turn.' },
  commonapp: { name: 'The Common App', cost: 135, tech: 'openadmissions', year: 1975, effects: { sAll: 2 }, about: 'Everyone applies everywhere. +2 Students at every one of your campuses.' },
  lazyriver: { name: 'The Lazy River', cost: 150, tech: 'enrollmgmt', effects: { s: 6 }, about: 'Huge Student draw, no academic value. +6 Students here.' },
  starchitect: { name: 'The Starchitect Library', cost: 165, tech: 'branding', effects: { prestige: 5 }, about: 'Enormous Prestige; nobody can find the books. +5 Prestige every turn.' },
  bigendowment: { name: 'The $50 Billion Endowment', cost: 225, tech: 'endowment', effects: { dFlat: 2 }, about: '+$2.0M every turn.' },
  researchtriangle: { name: 'The Research Triangle', cost: 150, tech: 'researchpark', effects: { researchAll: 1, gAll: 1 }, about: 'Three universities, one research park, a thousand labs. +1 research and +1 Funding at every one of your campuses.' },
  // one Wonder that only each university system can build
  regionalhub: { name: 'The Regional Comprehensive Center', civ: 'directional', cost: 110, year: 1966, effects: { sAll: 1, gAll: 1 }, about: 'Directionals only. Every campus becomes "the university" for its corner of the state. +1 Students and +1 Funding at every campus.' },
  legacygate: { name: 'The Legacy Gate', civ: 'ivy', cost: 120, effects: { prestige: 3, dFlat: 0.5 }, about: 'Ivy League only. Wrought iron, class years and a waiting list. +3 Prestige and +$0.5M every turn.' },
  transferpipeline: { name: 'The Transfer Guarantee', civ: 'cc', cost: 100, year: 1966, effects: { sAll: 2 }, about: 'Community Colleges only. Guaranteed transfer to the flagship. +2 Students at every campus.' },
  megastadium: { name: 'The 100,000-Seat Stadium', civ: 'ff', cost: 130, year: 1960, effects: { prestige: 2, dFlat: 0.8, s: 4 }, about: 'Football Factory only. Saturday TV money and a sea of season tickets. +2 Prestige and +$0.8M every turn, +4 Students here.' },
  extension: { name: 'The Extension Network', civ: 'landgrant', cost: 80, year: 1950, effects: { gAll: 2 }, about: 'Land-Grant Flagships only. An office in every county. +2 Funding at every campus.' },
  grotto: { name: 'The Grotto', civ: 'catholic', cost: 100, effects: { prestige: 1, sAll: 1 }, about: 'Catholic Colleges only. Candles, quiet and campus tours that always stop here. +1 Prestige every turn and +1 Students at every campus.' },
  homecomingyard: { name: 'Homecoming on the Yard', civ: 'hbcu', cost: 110, year: 1960, effects: { dAll: 2, prestige: 1 }, about: 'HBCUs only. The biggest homecoming in the country: bands, step shows, alumni from everywhere. +2 Philanthropy at every campus and +1 Prestige every turn.' },
  prayertower: { name: 'The Prayer Tower', civ: 'protestant', cost: 110, year: 1966, effects: { prestige: 1.5, dFlat: 0.5 }, about: 'Protestant Colleges only. A gleaming tower the faithful drive in to see. +1.5 Prestige and +$0.5M every turn.' },
  accelerator: { name: 'The Particle Accelerator', civ: 'tech', cost: 95, year: 1960, effects: { researchAll: 2, prestige: 1 }, about: 'Tech Institutes only. A ring of magnets under the cornfields. +2 research at every campus and +1 Prestige every turn.' },
  serverfarm: { name: 'The Server Farm', civ: 'online', cost: 130, year: 2000, effects: { sAll: 3 }, about: 'Online Mega U only. Racks of blinking lights instead of dorms. +3 Students at every campus.' },
  callcenter: { name: 'The 24-Hour Call Center', civ: 'forprofit', cost: 100, year: 1982, effects: { sAll: 2 }, about: 'For-Profit U only. Admissions reps on the phone around the clock. +2 Students at every campus.' },
  secretsociety: { name: 'The Secret Society Tomb', civ: 'darkacademia', cost: 110, effects: { prestige: 2.5 }, about: 'Dark Academia only. Windowless, ivy-covered and never explained. +2.5 Prestige every turn.' }
};
