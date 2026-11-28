// Rules data: techs, campus improvements and Wonders. Edit numbers here to rebalance.
// Research cost is in research points; building cost is in Grants; upkeep is $M per turn.

export const TECHS = [
  // Postwar Boom
  { id: 'gibill', name: 'GI Bill Processing', year: 1946, cost: 8, req: [], text: 'Process the flood of veterans. Unlocks Quonset Hut Dorms.' },
  { id: 'fedresearch', name: 'Federal Research Contracts', year: 1946, cost: 12, req: [], text: 'Washington pays for research. Unlocks the Science Building.' },
  { id: 'alumni', name: 'Alumni Association', year: 1946, cost: 10, req: [], text: 'Organize your graduates into a giving machine. Unlocks Alumni Hall.' },
  { id: 'greatbooks', name: 'Great Books Core', year: 1946, cost: 12, req: [], text: 'A shared canon. +1 Prestige every turn.' },
  { id: 'bridges', name: 'Bridge Programs', year: 1946, cost: 10, req: [], text: 'Summer bridge programs for incoming students (and, yes, actual bridges). +1 Students at every campus.' },
  { id: 'masterplan', name: 'The Master Plan', year: 1950, cost: 18, req: ['fedresearch'], text: 'A statewide plan for public higher ed. Unlocks the Master Plan Wonder.' },
  // Access Era
  { id: 'openadmissions', name: 'Open Admissions', year: 1966, cost: 20, req: ['greatbooks'], text: 'Anyone with a diploma gets in. Unlocks the Brutalist Concrete Tower.' },
  { id: 'coeducation', name: 'Coeducation', year: 1966, cost: 22, req: [], text: 'Admit everyone. +1 Students at every campus.' },
  { id: 'affirmative', name: 'Affirmative Action Office', year: 1966, cost: 24, req: ['openadmissions'], text: 'A wider student pool. +1 Students at every campus and +1 Prestige every turn.' },
  { id: 'newdepts', name: 'New Departments', year: 1966, cost: 22, req: ['greatbooks'], text: 'Ethnic Studies, Women\'s Studies, a Business School. Unlocks Cultural Centers.' },
  { id: 'becomeuniv', name: 'Become a "University"', year: 1966, cost: 20, req: [], civ: 'directional', text: 'Directional Us only. Rename every campus a University. +4 Prestige.' },
  // Loan Era
  { id: 'enrollmgmt', name: 'Enrollment Management', year: 1982, cost: 36, req: ['openadmissions'], text: 'Algorithmic financial aid squeezes out more tuition. Unlocks the Climbing Wall Rec Center and the Lazy River.' },
  { id: 'adjunctification', name: 'Adjunctification', year: 1982, cost: 30, req: [], text: 'Cheap teaching. Unlocks the Adjunct Pool. (A trap: it slowly drains Prestige.)' },
  { id: 'tvcontracts', name: 'TV Contracts', year: 1982, cost: 34, req: [], text: 'Games become Donations. Unlocks the Football Stadium.' },
  { id: 'branding', name: 'Branding Office', year: 1982, cost: 30, req: [], text: 'A new logo every five years. Unlocks the Branding Office and the Starchitect Library.' },
  // Maturity Era
  { id: 'intlagents', name: 'International Recruitment Agents', year: 2000, cost: 50, req: [], text: 'Full-pay students from abroad. Unlocks the International Student Center.' },
  { id: 'opm', name: 'Online Program Managers', year: 2000, cost: 50, req: [], text: 'Outsourced online degrees; split the revenue. Unlocks the Online Division.' },
  { id: 'moocs', name: 'MOOCs', year: 2000, cost: 55, req: [], text: 'Massive open online courses. Hyped for two turns: +3 Prestige, then nothing. (A trap.)' },
  { id: 'endowment', name: 'The Endowment Model', year: 2000, cost: 60, req: ['alumni'], text: 'Donations earn investment returns. Unlocks the Investment Office and the $50 Billion Endowment.' },
  { id: 'testoptional', name: 'Test-Optional', year: 2000, cost: 45, req: [], text: 'More applicants, a lower acceptance rate. +2 Prestige every turn.' },
  // COVID Era
  { id: 'hyflex', name: 'HyFlex', year: 2020, cost: 70, req: ['opm'], text: 'Teach in person and online at once, badly. Unlocks the Zoom Studio.' },
  { id: 'genai', name: 'Generative AI', year: 2020, cost: 80, req: [], text: 'Cuts teaching costs: buildings cost 15% fewer Grants. (The credibility crisis arrives later.)' },
  // The Cliff
  { id: 'adultlearners', name: 'Adult Learners and Microcredentials', year: 2026, cost: 90, req: [], text: 'A new student source: 35-year-olds. +2 Students at every campus.' },
  { id: 'progprior', name: 'Program Prioritization', year: 2026, cost: 85, req: [], text: 'Cut departments for cash: selling a building returns twice as much.' },
  { id: 'hedgefund', name: 'Hedge Fund with a University Attached', year: 2026, cost: 140, req: ['endowment'], text: 'The final tech. +$1.0M every turn.' }
];

// effects: s/g/d = yields at that campus; prestige = per turn; cap/radius = growth tiers; research = per turn
export const BUILDINGS = {
  library: { name: 'Library', cost: 30, upkeep: 0.02, effects: { research: 1, prestige: 0.5 }, about: '+1 research and a little Prestige.' },
  bursar: { name: "Bursar's Office", cost: 30, upkeep: 0.02, effects: { d: 1 }, about: 'Someone has to bill them. +1 Donations. Required for the Recruitment Office.' },
  recruitoffice: { name: 'Recruitment Office', cost: 60, upkeep: 0.05, needs: ['bursar'], effects: { cap: 16, radius: 3 }, about: 'Size cap 16, and the Recruitment Area grows one ring. (Civ II\'s Aqueduct.)' },
  parking: { name: 'Parking Structure', cost: 90, upkeep: 0.08, needs: ['recruitoffice'], year: 1956, notUrban: true, effects: { cap: 99, radius: 4, prestigeOnce: -1 }, about: 'No size cap, and commuters come from much farther away. Ugly: −1 Prestige. (Civ II\'s Sewer.)' },
  quonset: { name: 'Quonset Hut Dorms', cost: 20, upkeep: 0.01, tech: 'gibill', effects: { s: 2 }, about: 'Cheap, fast housing for veterans. +2 Students.' },
  science: { name: 'Science Building', cost: 50, upkeep: 0.04, tech: 'fedresearch', effects: { g: 2, research: 2 }, about: '+2 Grants and +2 research.' },
  alumnihall: { name: 'Alumni Hall', cost: 40, upkeep: 0.02, tech: 'alumni', effects: { d: 2 }, about: '+2 Donations.' },
  tower: { name: 'Brutalist Concrete Tower', cost: 50, upkeep: 0.03, tech: 'openadmissions', effects: { s: 3, prestigeOnce: -2 }, about: 'Cheap space for lots of students. +3 Students, but −2 Prestige. Nobody likes it.' },
  finaid: { name: 'Financial Aid Office', cost: 40, upkeep: 0.04, year: 1972, effects: { s: 2 }, about: 'Pell Grants arrive in 1972. +2 Students.' },
  culture: { name: 'Cultural Centers', cost: 40, upkeep: 0.03, tech: 'newdepts', effects: { s: 1, prestige: 1 }, about: '+1 Students and +1 Prestige every turn.' },
  techtransfer: { name: 'Tech Transfer Office', cost: 60, upkeep: 0.03, tech: 'fedresearch', year: 1980, effects: { d: 3, research: 1 }, about: 'The Bayh-Dole Act (1980) turns patents into money. +3 Donations.' },
  recwall: { name: 'Climbing Wall Rec Center', cost: 60, upkeep: 0.05, tech: 'enrollmgmt', effects: { s: 3 }, about: 'Amenities win students. +3 Students.' },
  adjunctpool: { name: 'Adjunct Pool', cost: 30, upkeep: 0, tech: 'adjunctification', effects: { g: 2, prestige: -0.5 }, about: 'Nearly free teaching. +2 Grants, but Prestige slowly drains.' },
  stadium: { name: 'Football Stadium', cost: 80, upkeep: 0.1, tech: 'tvcontracts', effects: { d: 3, prestige: 0.5 }, about: 'Big Donations; bigger upkeep. +3 Donations.' },
  brandoffice: { name: 'Branding Office', cost: 40, upkeep: 0.05, tech: 'branding', effects: { prestige: 1 }, about: '+1 Prestige every turn.' },
  intlcenter: { name: 'International Student Center', cost: 70, upkeep: 0.04, tech: 'intlagents', effects: { s: 2, d: 2 }, about: 'Full-pay students from abroad. +2 Students and +2 Donations.' },
  online: { name: 'Online Division', cost: 70, upkeep: 0.05, tech: 'opm', effects: { s: 4 }, about: 'Students from anywhere. +4 Students.' },
  investment: { name: 'Investment Office', cost: 80, upkeep: 0.05, tech: 'endowment', effects: { interest: 0.03 }, about: 'Your treasury earns 3% a turn (once per civ).' },
  zoom: { name: 'Zoom Studio', cost: 60, upkeep: 0.03, tech: 'hyflex', effects: { s: 2 }, about: '+2 Students.' }
};

export const WONDERS = {
  masterplan: { name: 'The Master Plan', cost: 120, tech: 'masterplan', effects: { foundSize: 2 }, about: 'New campuses you found start at size 2.' },
  gothicquad: { name: 'The Gothic Quad', cost: 160, tech: 'greatbooks', effects: { prestige: 3 }, about: 'Prestige from looking 300 years old. +3 Prestige every turn.' },
  commonapp: { name: 'The Common App', cost: 180, tech: 'openadmissions', year: 1975, effects: { sAll: 2 }, about: 'Everyone applies everywhere. +2 Students at every one of your campuses.' },
  lazyriver: { name: 'The Lazy River', cost: 200, tech: 'enrollmgmt', effects: { s: 6 }, about: 'Huge Student draw, no academic value. +6 Students here.' },
  starchitect: { name: 'The Starchitect Library', cost: 220, tech: 'branding', effects: { prestige: 5 }, about: 'Enormous Prestige; nobody can find the books. +5 Prestige every turn.' },
  bigendowment: { name: 'The $50 Billion Endowment', cost: 300, tech: 'endowment', effects: { dFlat: 2 }, about: '+$2.0M every turn.' }
};
