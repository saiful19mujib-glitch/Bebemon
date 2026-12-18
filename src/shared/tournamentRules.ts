import {
  TournamentParticipant,
  TournamentWindowInfo,
} from '../types/game';

export const TOURNAMENT_BOT_COUNT = 35;
export const TOURNAMENT_MAX_MATCHES = 10;
export const TOURNAMENT_MAX_TURNS = 15;
export const TOURNAMENT_ENTRY_FEE = 10000;
export const TOURNAMENT_POINTS_WIN = 3;
export const TOURNAMENT_POINTS_DRAW = 1;
export const TOURNAMENT_POINTS_LOSS = 0;

const TOURNAMENT_ACTIVE_DURATION_MS = 22 * 60 * 60 * 1000; // 22 jam aktif
export const TOURNAMENT_CYCLE_DURATION_MS = 24 * 60 * 60 * 1000; // 24 jam (1 hari) dengan jeda 2 jam

const BOT_TRAINER_NAMES = [
  'Ash Ketchum',
  'Misty Waterflower',
  'Brock Harrison',
  'Red',
  'Blue Oak',
  'Cynthia',
  'Steven Stone',
  'Lance',
  'Leon',
  'Green Leaf',
  'Silver',
  'Ethan Gold',
  'Lyra',
  'May',
  'Brendan',
  'Dawn',
  'Lucas',
  'Barry',
  'Hilda',
  'Hilbert',
  'Serena',
  'Calem',
  'Victor',
  'Gloria',
  'Profesor Oak',
  'Profesor Kukui',
  'Ketua Giovanni',
  'Wallace',
  'Diantha',
  'Alder',
  'Iris',
  'Hop',
  'Koga',
  'Sabrina',
  'Erika',
];

const BOT_LEAD_SPECIES = [
  'charizard',
  'pikachu',
  'blastoise',
  'venusaur',
  'raikou',
  'entei',
  'suicune',
  'latios',
  'latias',
  'articuno',
  'zapdos',
  'moltres',
  'mewtwo',
  'rayquaza',
  'kyogre',
  'groudon',
  'lugia',
  'ho_oh',
  'dialga',
  'palkia',
  'giratina',
  'genesect',
  'silvally',
  'starmie',
  'steelix',
  'celebi',
  'victini',
  'manaphy',
  'mew',
  'arbok',
  'weezing',
  'meowth',
  'gardevoir',
  'gallade',
  'zygarde',
  'terapagos',
  'golisopod',
  'nihilego',
  'miraidon',
  'eevee',
  'jigglypuff',
  'ditto',
  'darkrai',
  'mimikyu',
  'lapras',
  'greninja',
  'lucario',
  'gengar',
  'garchomp',
  'psyduck',
  'snorlax',
  'dragonite',
  'zoroark',
  'blaziken',
  'metagross',
  'yveltal',
  'xerneas',
  'cresselia',
  'kyurem',
  'zekrom',
  'reshiram',
  'nekrozma',
  'solgaleo',
  'lunala',
  'eternatus',
  'jirachi',
  'melmetal',
  'deoxis',
  'shaymin',
  'magearna',
  'diancie',
  'mr_mime',
  'mr_rime',
  'scizor',
  'pinsir',
  'chien_pao',
  'scolipede',
  'buzzwole',
  'cleavor',
  'centiskorch',
  'armaldo',
  'baxcalibur',
  'glastrier',
  'lilligant',
  'roserade',
  'calyrex',
  'zarude',
  'wo_chien',
  'ogerpon',
  'alakazam',
  'marshadow',
];

export const TOURNAMENT_PRIZE_TIERS: Array<{ rankLabel: string; coins: number }> = [
  { rankLabel: 'Juara 1', coins: 100000 },
  { rankLabel: 'Juara 2', coins: 85000 },
  { rankLabel: 'Juara 3', coins: 70000 },
  { rankLabel: 'Peringkat 4–5', coins: 50000 },
  { rankLabel: 'Peringkat 6', coins: 45000 },
  { rankLabel: 'Peringkat 7', coins: 40000 },
  { rankLabel: 'Peringkat 8', coins: 35000 },
  { rankLabel: 'Peringkat 9', coins: 30000 },
  { rankLabel: 'Peringkat 10', coins: 25000 },
  { rankLabel: 'Peringkat 11', coins: 20000 },
  { rankLabel: 'Peringkat 12', coins: 15000 },
  { rankLabel: 'Peringkat 13', coins: 10000 },
  { rankLabel: 'Peringkat 14', coins: 5000 },
  { rankLabel: 'Peringkat 15+', coins: 0 },
];

function getTournamentPrizeForRank(rank: number): number {
  if (rank <= 0) return 0;
  if (rank === 1) return 100000;
  if (rank === 2) return 85000;
  if (rank === 3) return 70000;
  if (rank === 4 || rank === 5) return 50000;
  if (rank >= 15) return 0;
  return Math.max(0, 50000 - (rank - 5) * 5000);
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function formatHm(ts: number): string {
  const d = new Date(ts);
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Jakarta',
    hour: 'numeric',
    minute: 'numeric',
    hour12: false,
  });
  const parts = formatter.formatToParts(d);
  const map: Record<string, string> = {};
  for (const p of parts) {
    map[p.type] = p.value;
  }
  return `${pad2(Number(map.hour || 0))}.${pad2(Number(map.minute || 0))}`;
}

function formatSessionIdFromStart(startAt: number): string {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    hour12: false,
  });
  const parts = formatter.formatToParts(new Date(startAt));
  const map: Record<string, string> = {};
  for (const p of parts) {
    map[p.type] = p.value;
  }
  const y = map.year || '2026';
  const m = pad2(Number(map.month || 1));
  const day = pad2(Number(map.day || 1));
  const h = pad2(Number(map.hour || 0));
  return `${y}-${m}-${day}_${h}`;
}

function getWibParts(nowMs: number) {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
    hour12: false,
  });
  const parts = formatter.formatToParts(new Date(nowMs));
  const map: Record<string, string> = {};
  for (const p of parts) {
    map[p.type] = p.value;
  }
  return {
    year: Number(map.year),
    month: Number(map.month) - 1,
    day: Number(map.day),
    hour: Number(map.hour) % 24,
    minute: Number(map.minute),
    second: Number(map.second),
  };
}

export function getTournamentWindow(nowMs = Date.now()): TournamentWindowInfo {
  const wib = getWibParts(nowMs);
  const todayStartAt = Date.UTC(wib.year, wib.month, wib.day, -7, 0, 0, 0); // 00:00 WIB
  const todayEndAt = todayStartAt + TOURNAMENT_ACTIVE_DURATION_MS; // 22:00 WIB
  const tomorrowStartAt = todayStartAt + TOURNAMENT_CYCLE_DURATION_MS;
  const tomorrowEndAt = tomorrowStartAt + TOURNAMENT_ACTIVE_DURATION_MS;

  let activeStartAt = todayStartAt;
  let activeEndAt = todayEndAt;
  let activeNextStartAt = tomorrowStartAt;
  let activeNextEndAt = tomorrowEndAt;

  if (nowMs >= todayEndAt && nowMs < tomorrowStartAt) {
    activeStartAt = todayStartAt;
    activeEndAt = todayEndAt;
    activeNextStartAt = tomorrowStartAt;
    activeNextEndAt = tomorrowEndAt;
  } else if (nowMs < todayStartAt) {
    const yesterdayStartAt = todayStartAt - 24 * 60 * 60 * 1000;
    const yesterdayEndAt = yesterdayStartAt + TOURNAMENT_ACTIVE_DURATION_MS;
    activeStartAt = yesterdayStartAt;
    activeEndAt = yesterdayEndAt;
    activeNextStartAt = todayStartAt;
    activeNextEndAt = todayEndAt;
  } else if (nowMs >= tomorrowStartAt) {
    activeStartAt = tomorrowStartAt;
    activeEndAt = tomorrowEndAt;
    activeNextStartAt = tomorrowStartAt + 24 * 60 * 60 * 1000;
    activeNextEndAt = activeNextStartAt + TOURNAMENT_ACTIVE_DURATION_MS;
  }

  const isActive = nowMs >= activeStartAt && nowMs < activeEndAt;
  const sessionId = formatSessionIdFromStart(activeStartAt);

  return {
    sessionId,
    label: `${formatHm(activeStartAt)} – ${formatHm(activeEndAt)} WIB`,
    status: isActive ? 'ACTIVE' : 'BREAK',
    startAt: activeStartAt,
    endAt: activeEndAt,
    nextStartAt: activeNextStartAt,
    nextLabel: `${formatHm(activeNextStartAt)} – ${formatHm(activeNextEndAt)} WIB`,
  };
}

export function getWindowForSessionStart(startAt: number): TournamentWindowInfo {
  const endAt = startAt + TOURNAMENT_ACTIVE_DURATION_MS;
  const nextStartAt = startAt + TOURNAMENT_CYCLE_DURATION_MS;
  const nextEndAt = nextStartAt + TOURNAMENT_ACTIVE_DURATION_MS;
  return {
    sessionId: formatSessionIdFromStart(startAt),
    label: `${formatHm(startAt)} – ${formatHm(endAt)} WIB`,
    status: 'BREAK',
    startAt,
    endAt,
    nextStartAt,
    nextLabel: `${formatHm(nextStartAt)} – ${formatHm(nextEndAt)} WIB`,
  };
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function createRng(seed: number): () => number {
  let a = seed || 1;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateTournamentBots(
  sessionId: string,
  nowMs: number,
  windowEndAt: number,
  windowStartAt: number
): Omit<TournamentParticipant, 'rank' | 'prizeCoins'>[] {
  const rawProgress =
    nowMs >= windowEndAt
      ? 1
      : Math.max(0, Math.min(1, (nowMs - windowStartAt) / TOURNAMENT_ACTIVE_DURATION_MS));

  const bots: Omit<TournamentParticipant, 'rank' | 'prizeCoins'>[] = [];
  for (let i = 0; i < TOURNAMENT_BOT_COUNT; i++) {
    const rng = createRng(hashSeed(`${sessionId}_bot_${i}`));
    const skillRoll = rng();
    const winProb = skillRoll > 0.78 ? 0.64 : skillRoll > 0.35 ? 0.44 : 0.25;
    const drawProb = 0.22;

    const finishThreshold = 0.45 + rng() * 0.48;
    const matchesPlayed =
      rawProgress >= 1
        ? TOURNAMENT_MAX_MATCHES
        : Math.min(
            TOURNAMENT_MAX_MATCHES,
            Math.max(0, Math.floor((rawProgress / finishThreshold) * TOURNAMENT_MAX_MATCHES))
          );

    let wins = 0;
    let draws = 0;
    let losses = 0;
    for (let m = 0; m < TOURNAMENT_MAX_MATCHES; m++) {
      const r = rng();
      if (m < matchesPlayed) {
        if (r < winProb) wins++;
        else if (r < winProb + drawProb) draws++;
        else losses++;
      }
    }

    const name = BOT_TRAINER_NAMES[i] || `Pelatih ${i + 1}`;
    const speciesIdx = Math.floor(rng() * BOT_LEAD_SPECIES.length);

    bots.push({
      id: `ai_bot_${String(i + 1).padStart(2, '0')}`,
      displayName: name,
      isBot: true,
      matchesPlayed,
      wins,
      draws,
      losses,
      points: wins * TOURNAMENT_POINTS_WIN + draws * TOURNAMENT_POINTS_DRAW,
      activeSpeciesId: BOT_LEAD_SPECIES[speciesIdx] || 'pikachu',
    });
  }

  return bots;
}

export function rankTournamentParticipants(
  rawList: Omit<TournamentParticipant, 'rank' | 'prizeCoins'>[]
): TournamentParticipant[] {
  const sorted = [...rawList].sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.wins !== a.wins) return b.wins - a.wins;
    if (b.draws !== a.draws) return b.draws - a.draws;
    if (b.matchesPlayed !== a.matchesPlayed) return b.matchesPlayed - a.matchesPlayed;
    if (a.isBot !== b.isBot) return a.isBot ? 1 : -1;
    return a.displayName.localeCompare(b.displayName);
  });

  return sorted.map((entry, idx) => {
    const rank = idx + 1;
    return {
      ...entry,
      rank,
      prizeCoins: getTournamentPrizeForRank(rank),
    };
  });
}
