export interface TeamInfo {
  name: string;
  code: string;
  colors: [string, string, string];
  playable?: boolean;
}

export interface GroupInfo {
  id: string;
  featured?: boolean;
  teams: TeamInfo[];
}

export type TournamentStage = 'group' | 'knockout';

export interface GroupFixture {
  matchday: number;
  stage: TournamentStage;
  roundCode: string;
  roundLabel: string;
  opponent: TeamInfo;
  venue: string;
  city: string;
  targetScore: number;
  startLevel: number;
  stakes: string;
  otherMatch?: {
    home: string;
    away: string;
    hg: number;
    ag: number;
  };
  bracketNote?: string;
}

export interface StandingRow {
  name: string;
  code: string;
  p: number;
  w: number;
  d: number;
  l: number;
  gf: number;
  ga: number;
  pts: number;
}

export interface MatchRecord {
  matchday: number;
  stage: TournamentStage;
  roundCode: string;
  roundLabel: string;
  opponent: TeamInfo;
  espGoals: number;
  oppGoals: number;
  score: number;
  targetScore: number;
  lines: number;
  tetrises: number;
  maxCombo: number;
}

export interface TournamentState {
  currentMatchIndex: number;
  matchHistory: MatchRecord[];
  standings: Record<string, StandingRow>;
}

export interface SavedRecords {
  bestTournamentScore: number;
  tournamentsWon: number;
  bestMatchScores: Record<number, number>;
  bestInfiniteScore: number;
  bestInfiniteLines: number;
  bestInfiniteLevel: number;
}

export const STADIUM_HERO_IMAGE = '/src/assets/images/stadium_night_hero_1798206528579.jpg';
export const TROPHY_CELEBRATION_IMAGE = '/src/assets/images/trophy_pitch_celebration_1798206529467.jpg';

export const SPAIN_TEAM: TeamInfo = {
  name: 'Spain',
  code: 'ESP',
  colors: ['#C60B1E', '#FFC400', '#C60B1E'],
  playable: true,
};

export const WC26_GROUPS: GroupInfo[] = [
  {
    id: 'H',
    featured: true,
    teams: [
      SPAIN_TEAM,
      { name: 'Cape Verde', code: 'CPV', colors: ['#003893', '#FFFFFF', '#CF2027'] },
      { name: 'Saudi Arabia', code: 'KSA', colors: ['#006C35', '#FFFFFF', '#006C35'] },
      { name: 'Uruguay', code: 'URU', colors: ['#5CBFEB', '#FFFFFF', '#FCD116'] },
    ],
  },
  {
    id: 'A',
    teams: [
      { name: 'Mexico', code: 'MEX', colors: ['#006847', '#FFFFFF', '#CE1126'] },
      { name: 'South Africa', code: 'RSA', colors: ['#007A4D', '#FFB612', '#DE3831'] },
      { name: 'South Korea', code: 'KOR', colors: ['#FFFFFF', '#CD2E3A', '#0047A0'] },
      { name: 'UEFA Play-Off D', code: 'UPD', colors: ['#003399', '#FFCC00', '#003399'] },
    ],
  },
  {
    id: 'B',
    teams: [
      { name: 'Canada', code: 'CAN', colors: ['#FF0000', '#FFFFFF', '#FF0000'] },
      { name: 'Qatar', code: 'QAT', colors: ['#8A1538', '#FFFFFF', '#8A1538'] },
      { name: 'Switzerland', code: 'SUI', colors: ['#D52B1E', '#FFFFFF', '#D52B1E'] },
      { name: 'UEFA Play-Off A', code: 'UPA', colors: ['#003399', '#FFCC00', '#003399'] },
    ],
  },
  {
    id: 'C',
    teams: [
      { name: 'Brazil', code: 'BRA', colors: ['#009C3B', '#FFDF00', '#002776'] },
      { name: 'Morocco', code: 'MAR', colors: ['#C1272D', '#006233', '#C1272D'] },
      { name: 'Haiti', code: 'HAI', colors: ['#00209F', '#D21034', '#FFFFFF'] },
      { name: 'Scotland', code: 'SCO', colors: ['#005EB8', '#FFFFFF', '#005EB8'] },
    ],
  },
  {
    id: 'D',
    teams: [
      { name: 'United States', code: 'USA', colors: ['#B22234', '#FFFFFF', '#3C3B6E'] },
      { name: 'Paraguay', code: 'PAR', colors: ['#D52B1E', '#FFFFFF', '#0038A8'] },
      { name: 'Australia', code: 'AUS', colors: ['#00843D', '#FFCD00', '#012169'] },
      { name: 'UEFA Play-Off C', code: 'UPC', colors: ['#003399', '#FFCC00', '#003399'] },
    ],
  },
  {
    id: 'E',
    teams: [
      { name: 'Germany', code: 'GER', colors: ['#111827', '#DD0000', '#FFCE00'] },
      { name: 'Curacao', code: 'CUW', colors: ['#002B7F', '#F9E814', '#FFFFFF'] },
      { name: 'Ivory Coast', code: 'CIV', colors: ['#F77F00', '#FFFFFF', '#009E60'] },
      { name: 'Ecuador', code: 'ECU', colors: ['#FFD100', '#0033A0', '#EF3340'] },
    ],
  },
  {
    id: 'F',
    teams: [
      { name: 'Netherlands', code: 'NED', colors: ['#FF4F00', '#FFFFFF', '#21468B'] },
      { name: 'Japan', code: 'JPN', colors: ['#FFFFFF', '#BC002D', '#00247D'] },
      { name: 'Tunisia', code: 'TUN', colors: ['#E70013', '#FFFFFF', '#E70013'] },
      { name: 'UEFA Play-Off B', code: 'UPB', colors: ['#003399', '#FFCC00', '#003399'] },
    ],
  },
  {
    id: 'G',
    teams: [
      { name: 'Belgium', code: 'BEL', colors: ['#111827', '#FDDA24', '#EF3340'] },
      { name: 'Egypt', code: 'EGY', colors: ['#CE1126', '#FFFFFF', '#111827'] },
      { name: 'Iran', code: 'IRN', colors: ['#239F40', '#FFFFFF', '#DA0000'] },
      { name: 'New Zealand', code: 'NZL', colors: ['#111827', '#FFFFFF', '#00247D'] },
    ],
  },
  {
    id: 'I',
    teams: [
      { name: 'France', code: 'FRA', colors: ['#002395', '#FFFFFF', '#ED2939'] },
      { name: 'Senegal', code: 'SEN', colors: ['#00853F', '#FDEF42', '#E31B23'] },
      { name: 'Norway', code: 'NOR', colors: ['#BA0C2F', '#FFFFFF', '#00205B'] },
      { name: 'Inter-Confed PO 2', code: 'IC2', colors: ['#1E3A5F', '#EAB308', '#10B981'] },
    ],
  },
  {
    id: 'J',
    teams: [
      { name: 'Argentina', code: 'ARG', colors: ['#74ACDF', '#FFFFFF', '#F6B40E'] },
      { name: 'Algeria', code: 'ALG', colors: ['#006233', '#FFFFFF', '#D21034'] },
      { name: 'Austria', code: 'AUT', colors: ['#ED2939', '#FFFFFF', '#ED2939'] },
      { name: 'Jordan', code: 'JOR', colors: ['#111827', '#FFFFFF', '#007A3D'] },
    ],
  },
  {
    id: 'K',
    teams: [
      { name: 'Portugal', code: 'POR', colors: ['#006600', '#FF0000', '#FFCC00'] },
      { name: 'Uzbekistan', code: 'UZB', colors: ['#1EB53A', '#FFFFFF', '#0099B5'] },
      { name: 'Colombia', code: 'COL', colors: ['#FCD116', '#003893', '#CE1126'] },
      { name: 'Inter-Confed PO 1', code: 'IC1', colors: ['#1E3A5F', '#EAB308', '#10B981'] },
    ],
  },
  {
    id: 'L',
    teams: [
      { name: 'England', code: 'ENG', colors: ['#FFFFFF', '#CF142B', '#FFFFFF'] },
      { name: 'Croatia', code: 'CRO', colors: ['#FF0000', '#FFFFFF', '#171796'] },
      { name: 'Ghana', code: 'GHA', colors: ['#CE1126', '#FCD116', '#006B3F'] },
      { name: 'Panama', code: 'PAN', colors: ['#FFFFFF', '#D21034', '#005293'] },
    ],
  },
];

function findTeam(name: string): TeamInfo {
  for (const g of WC26_GROUPS) {
    const found = g.teams.find((t) => t.name === name);
    if (found) return found;
  }
  return SPAIN_TEAM;
}

export const GROUP_STAGE_COUNT = 3;

export const SPAIN_MATCHES: GroupFixture[] = [
  // Group H — 3 Matches
  {
    matchday: 1,
    stage: 'group',
    roundCode: 'MD1',
    roundLabel: 'MATCHDAY 1',
    opponent: findTeam('Cape Verde'),
    venue: 'Atlanta Stadium',
    city: 'Atlanta, USA',
    targetScore: 2000,
    startLevel: 1,
    stakes: 'Group H Opener',
    otherMatch: { home: 'Uruguay', away: 'Saudi Arabia', hg: 2, ag: 1 },
  },
  {
    matchday: 2,
    stage: 'group',
    roundCode: 'MD2',
    roundLabel: 'MATCHDAY 2',
    opponent: findTeam('Saudi Arabia'),
    venue: 'Miami Gardens Stadium',
    city: 'Miami, USA',
    targetScore: 4500,
    startLevel: 2,
    stakes: 'Qualification Push',
    otherMatch: { home: 'Uruguay', away: 'Cape Verde', hg: 2, ag: 0 },
  },
  {
    matchday: 3,
    stage: 'group',
    roundCode: 'MD3',
    roundLabel: 'MATCHDAY 3',
    opponent: findTeam('Uruguay'),
    venue: 'Guadalajara Stadium',
    city: 'Guadalajara, Mexico',
    targetScore: 7500,
    startLevel: 3,
    stakes: 'Group Winner Decider',
    otherMatch: { home: 'Saudi Arabia', away: 'Cape Verde', hg: 1, ag: 1 },
  },

  // Knockout Play-Off Stage — 5 Matches (Round of 32 to World Final)
  {
    matchday: 4,
    stage: 'knockout',
    roundCode: 'R32',
    roundLabel: 'ROUND OF 32',
    opponent: findTeam('Austria'),
    venue: 'Los Angeles Stadium',
    city: 'Los Angeles, USA',
    targetScore: 10000,
    startLevel: 4,
    stakes: 'Knockout Opener · 1H vs 2J',
    bracketNote: 'OTHER R32: PORTUGAL 2 - 1 MOROCCO',
  },
  {
    matchday: 5,
    stage: 'knockout',
    roundCode: 'R16',
    roundLabel: 'ROUND OF 16',
    opponent: findTeam('Portugal'),
    venue: 'Dallas Stadium',
    city: 'Dallas, USA',
    targetScore: 13500,
    startLevel: 5,
    stakes: 'Iberian Derby Knockout',
    bracketNote: 'OTHER R16: BRAZIL 3 - 1 NETHERLANDS',
  },
  {
    matchday: 6,
    stage: 'knockout',
    roundCode: 'QF',
    roundLabel: 'QUARTER-FINAL',
    opponent: findTeam('Brazil'),
    venue: 'Boston Stadium',
    city: 'Boston, USA',
    targetScore: 17500,
    startLevel: 6,
    stakes: 'Quarter-Final Clash of Giants',
    bracketNote: 'OTHER QF: FRANCE 2 - 0 GERMANY',
  },
  {
    matchday: 7,
    stage: 'knockout',
    roundCode: 'SF',
    roundLabel: 'SEMI-FINAL',
    opponent: findTeam('France'),
    venue: 'Atlanta Stadium',
    city: 'Atlanta, USA',
    targetScore: 22000,
    startLevel: 7,
    stakes: 'Semi-Final · Ticket to the Final',
    bracketNote: 'OTHER SEMI: ARGENTINA 2 - 1 ENGLAND',
  },
  {
    matchday: 8,
    stage: 'knockout',
    roundCode: 'FINAL',
    roundLabel: 'WORLD FINAL',
    opponent: findTeam('Argentina'),
    venue: 'New York / NJ Stadium',
    city: 'East Rutherford, USA',
    targetScore: 28000,
    startLevel: 8,
    stakes: '2026 Tetris World Championship Final',
    bracketNote: 'WINNER LIFTS THE GOLDEN TROPHY',
  },
];

export const KNOCKOUT_MATCHES = SPAIN_MATCHES.filter((m) => m.stage === 'knockout');

export function createFreshTournament(): TournamentState {
  return {
    currentMatchIndex: 0,
    matchHistory: [],
    standings: {
      Spain: { name: 'Spain', code: 'ESP', p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0 },
      'Cape Verde': { name: 'Cape Verde', code: 'CPV', p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0 },
      'Saudi Arabia': { name: 'Saudi Arabia', code: 'KSA', p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0 },
      Uruguay: { name: 'Uruguay', code: 'URU', p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0 },
    },
  };
}

export function applyMatchResultToStandings(
  standings: Record<string, StandingRow>,
  homeName: string,
  awayName: string,
  hg: number,
  ag: number
): Record<string, StandingRow> {
  const next: Record<string, StandingRow> = {};
  for (const [k, v] of Object.entries(standings)) {
    next[k] = { ...v };
  }
  const h = next[homeName];
  const a = next[awayName];
  if (!h || !a) return next;

  h.p += 1;
  a.p += 1;
  h.gf += hg;
  h.ga += ag;
  a.gf += ag;
  a.ga += hg;

  if (hg > ag) {
    h.w += 1;
    h.pts += 3;
    a.l += 1;
  } else if (ag > hg) {
    a.w += 1;
    a.pts += 3;
    h.l += 1;
  } else {
    h.d += 1;
    a.d += 1;
    h.pts += 1;
    a.pts += 1;
  }
  return next;
}

export function sortStandings(standings: Record<string, StandingRow>): StandingRow[] {
  return Object.values(standings).sort((a, b) => {
    if (b.pts !== a.pts) return b.pts - a.pts;
    const gdA = a.gf - a.ga;
    const gdB = b.gf - b.ga;
    if (gdB !== gdA) return gdB - gdA;
    if (b.gf !== a.gf) return b.gf - a.gf;
    return a.name.localeCompare(b.name);
  });
}

const STORAGE_KEY = 'twc2026_records_v1';

export function loadSavedRecords(): SavedRecords {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        bestTournamentScore: 0,
        tournamentsWon: 0,
        bestMatchScores: {},
        bestInfiniteScore: 0,
        bestInfiniteLines: 0,
        bestInfiniteLevel: 0,
      };
    }
    const parsed = JSON.parse(raw) as Partial<SavedRecords>;
    return {
      bestTournamentScore: typeof parsed.bestTournamentScore === 'number' ? parsed.bestTournamentScore : 0,
      tournamentsWon: typeof parsed.tournamentsWon === 'number' ? parsed.tournamentsWon : 0,
      bestMatchScores: parsed.bestMatchScores && typeof parsed.bestMatchScores === 'object' ? parsed.bestMatchScores : {},
      bestInfiniteScore: typeof parsed.bestInfiniteScore === 'number' ? parsed.bestInfiniteScore : 0,
      bestInfiniteLines: typeof parsed.bestInfiniteLines === 'number' ? parsed.bestInfiniteLines : 0,
      bestInfiniteLevel: typeof parsed.bestInfiniteLevel === 'number' ? parsed.bestInfiniteLevel : 0,
    };
  } catch {
    return {
      bestTournamentScore: 0,
      tournamentsWon: 0,
      bestMatchScores: {},
      bestInfiniteScore: 0,
      bestInfiniteLines: 0,
      bestInfiniteLevel: 0,
    };
  }
}

export function saveInfiniteRun(
  score: number,
  lines: number,
  level: number
): { records: SavedRecords; isNewRecord: boolean } {
  const current = loadSavedRecords();
  const isNewRecord = score > 0 && score > current.bestInfiniteScore;
  if (score > current.bestInfiniteScore) current.bestInfiniteScore = score;
  if (lines > current.bestInfiniteLines) current.bestInfiniteLines = lines;
  if (level > current.bestInfiniteLevel) current.bestInfiniteLevel = level;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
  } catch {
    // Ignore storage quota errors
  }
  return { records: current, isNewRecord };
}

export function saveMatchBest(matchday: number, score: number): SavedRecords {
  const current = loadSavedRecords();
  const prev = current.bestMatchScores[matchday] ?? 0;
  if (score > prev) {
    current.bestMatchScores[matchday] = score;
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
  } catch {
    // Ignore storage quota errors
  }
  return current;
}

export function saveTournamentCompletion(totalScore: number): { records: SavedRecords; isNewRecord: boolean } {
  const current = loadSavedRecords();
  const isNewRecord = totalScore > current.bestTournamentScore;
  if (isNewRecord) {
    current.bestTournamentScore = totalScore;
  }
  current.tournamentsWon += 1;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
  } catch {
    // Ignore storage quota errors
  }
  return { records: current, isNewRecord };
}
