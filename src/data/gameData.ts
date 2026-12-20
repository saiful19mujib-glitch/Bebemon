import {
  AreaId,
  Area0Layout,
  AreaDef,
  BallId,
  BerryDef,
  BuildingId,
  BuildingPlacement,
  FusionFormDef,
  FusionFormId,
  HyperFormDef,
  HyperFormId,
  ImproveCardId,
  PortalDef,
  PokemonCategory,
  PokemonInstance,
  PokemonSpecies,
  PokemonType,
  ShipDockDef,
  TrainerCharacterDef,
  TrainerCharacterId,
  GameStateData,
} from '../types/game';
import { createInitialQuestState } from './quests';

export const CURRENT_SAVE_VERSION = 1;
export const GARDEN_PLOT_COUNT = 25;
export const RENTED_GARDEN_PLOT_COUNT = 40;
export const RENTED_FARM_SEASON_DAYS = 21;
export const RENTED_FARM_BASE_CELLS = 25;
export const RENTED_FARM_BASE_PRICE = 1000;
export const RENTED_FARM_EXTRA_CELL_PRICE = 40;
export const FARM_CELL_SIZE = 46;
export const FARM_CELL_GAP = 6;
export const GARDEN_ORIGIN = { x: 1723, y: 180, cols: 5, rows: 5, cellW: 46, cellH: 46, gap: 6 };
export const WORLD_WIDTH = 2400;
export const WORLD_HEIGHT = 1350;
export const AREA_0_HEIGHT = WORLD_HEIGHT * 2;
export const PLAYER_SPEED = 240;
export const PLAYER_SPRITE_HEIGHT = 64;

export const AD_REWARD_COINS = 5000;
export const INITIAL_AD_REWARD_COINS = 10000;
export const AD_DURATION_SEC = 30;
export const INITIAL_AD_DURATION_SEC = 30;
export const DAYS_PER_SEASON = 21;
export const GAME_MINUTES_PER_REAL_SEC = 10;

export const MIN_POKEMON_LEVEL = 10;
export const STARTER_LEVEL = 10;
export const MAX_POKEMON_LEVEL = 80;
const MAX_WILD_POKEMON_LEVEL = 70;
export const MAX_MEGA_FUSION_LEVEL = 85;
export const MAX_HYPER_LEVEL = 90;
export const POKEMON_LEVEL_STEP = 5;
export const MEGA_MIN_LEVEL = 75;
export const FUSION_MIN_LEVEL = 50;

export const REMOVED_BERRY_IDS = new Set(['cyanmax', 'magenmax', 'yellowmax', 'blawhitemax']);

export type StarterSpeciesId = 'pikachu' | 'celebi' | 'manaphy' | 'victini' | 'meowth';



export function clampPokemonLevel(lvl: number): number {
  const rounded = Math.round(lvl / 5) * 5;
  return Math.max(10, Math.min(MAX_POKEMON_LEVEL, rounded));
}

function clampWildPokemonLevel(lvl: number): number {
  const rounded = Math.round(lvl / 5) * 5;
  return Math.max(30, Math.min(MAX_WILD_POKEMON_LEVEL, rounded));
}

const EXP_TABLE_BY_LEVEL: Record<number, number> = {
  10: 1000,
  15: 1250,
  20: 1570,
  25: 1970,
  30: 2440,
  35: 2990,
  40: 3600,
  45: 4300,
  50: 5060,
  55: 5900,
  60: 6810,
  65: 7800,
  70: 8860,
  75: 9990,
  80: 11200,
  85: 12480,
  90: 13830,
};

export function nextExpForLevel(level: number): number {
  const snapped = Math.max(10, Math.min(MAX_HYPER_LEVEL, Math.round(level / 5) * 5));
  if (EXP_TABLE_BY_LEVEL[snapped] !== undefined) {
    return EXP_TABLE_BY_LEVEL[snapped];
  }
  const raw =
    (5740 / 3900) * snapped * snapped +
    (50 - 25 * (5740 / 3900)) * snapped +
    (1000 - 100 * (5740 / 3900) - 10 * (50 - 25 * (5740 / 3900)));
  return Math.round(raw / 10) * 10;
}

export const TYPE_CHART: Record<PokemonType, Partial<Record<PokemonType, number>>> = {
  Api: { Rumput: 2, Es: 2, Air: 0.5, Api: 0.5, Baja: 2, Serangga: 2 },
  Air: { Api: 2, Tanah: 2, Air: 0.5, Rumput: 0.5, Naga: 0.5 },
  Rumput: { Air: 2, Tanah: 2, Api: 0.5, Rumput: 0.5, Racun: 0.5, Terbang: 0.5, Baja: 0.5, Serangga: 0.5 },
  Listrik: { Air: 2, Terbang: 2, Listrik: 0.5, Rumput: 0.5 },
  Psikis: { Racun: 2, Psikis: 0.5, Baja: 0.5 },
  Es: { Rumput: 2, Tanah: 2, Terbang: 2, Naga: 2, Api: 0.5, Air: 0.5, Es: 0.5, Baja: 0.5 },
  Naga: { Naga: 2, Baja: 0.5 },
  Baja: { Es: 2, Api: 0.5, Air: 0.5, Listrik: 0.5, Baja: 0.5 },
  Hantu: { Psikis: 2, Hantu: 2, Normal: 0 },
  Terbang: { Rumput: 2, Serangga: 2, Listrik: 0.5, Baja: 0.5 },
  Tanah: { Api: 2, Listrik: 2, Racun: 2, Baja: 2, Rumput: 0.5, Serangga: 0.5, Terbang: 0 },
  Serangga: { Rumput: 2, Psikis: 2, Api: 0.5, Terbang: 0.5, Hantu: 0.5, Baja: 0.5, Racun: 0.5 },
  Racun: { Rumput: 2, Racun: 0.5, Tanah: 0.5, Hantu: 0.5, Baja: 0 },
  Normal: { Baja: 0.5, Hantu: 0 },
};

export function getTypeBadgeColor(type: PokemonType): string {
  switch (type) {
    case 'Api': return '#DC2626';
    case 'Air': return '#2563EB';
    case 'Rumput': return '#16A34A';
    case 'Listrik': return '#CA8A04';
    case 'Psikis': return '#9333EA';
    case 'Naga': return '#4F46E5';
    case 'Baja': return '#4B5563';
    case 'Hantu': return '#581C87';
    case 'Es': return '#0891B2';
    case 'Serangga': return '#65A30D';
    case 'Racun': return '#7C2D12';
    case 'Tanah': return '#B45309';
    case 'Terbang': return '#0284C7';
    case 'Normal':
    default:
      return '#6B7280';
  }
}

export function formatBerryGrowthDuration(gameMinutes: number): string {
  const days = gameMinutes / 1440;
  if (days >= 1) {
    const roundedHalf = Math.round(days * 2) / 2;
    const displayVal = Math.abs(days - roundedHalf) < 0.05 ? roundedHalf : days;
    return `${displayVal.toLocaleString('id-ID', { maximumFractionDigits: 1 })} hari`;
  }
  const hours = Math.max(1, Math.round(gameMinutes / 60));
  return `${hours} jam`;
}

export const BERRIES: BerryDef[] = [
  {
    id: 'oran',
    name: 'Oran Berry',
    category: 'musiman',
    preferredSeason: 'semi',
    seedPrice: 20,
    berrySellPrice: 40,
    berryBuyPrice: 120,
    healAmount: 60,
    growthMinutes: 12960, // Optimal (3×): 3 hari
    description: 'Berry segar musim semi untuk memulihkan 60 HP.',
    color: '#3B82F6',
  },
  {
    id: 'sitrus',
    name: 'Sitrus Berry',
    category: 'musiman',
    preferredSeason: 'semi',
    seedPrice: 30,
    berrySellPrice: 60,
    berryBuyPrice: 180,
    healAmount: 100,
    growthMinutes: 17280, // Optimal (3×): 4 hari
    description: 'Berry subur musim semi untuk memulihkan 100 HP.',
    color: '#F59E0B',
  },
  {
    id: 'rawst',
    name: 'Rawst Berry',
    category: 'musiman',
    preferredSeason: 'panas',
    seedPrice: 25,
    berrySellPrice: 50,
    berryBuyPrice: 150,
    healAmount: 80,
    growthMinutes: 15120, // Optimal (3×): 3,5 hari
    description: 'Berry penyejuk musim panas untuk memulihkan 80 HP.',
    color: '#10B981',
  },
  {
    id: 'leppa',
    name: 'Leppa Berry',
    category: 'musiman',
    preferredSeason: 'panas',
    seedPrice: 38,
    berrySellPrice: 75,
    berryBuyPrice: 220,
    healAmount: 120,
    growthMinutes: 19440, // Optimal (3×): 4,5 hari
    description: 'Berry penyegar stamina musim panas untuk memulihkan 120 HP.',
    color: '#EF4444',
  },
  {
    id: 'pomeg',
    name: 'Berry Pomeg',
    category: 'musiman',
    preferredSeason: 'panas',
    seedPrice: 45,
    berrySellPrice: 90,
    berryBuyPrice: 260,
    healAmount: 140,
    growthMinutes: 23760, // Optimal (3×): 5,5 hari
    description: 'Berry lezat musim panas untuk memulihkan 140 HP.',
    color: '#EC4899',
  },
  {
    id: 'grepa',
    name: 'Berry Grepa',
    category: 'musiman',
    preferredSeason: 'gugur',
    seedPrice: 43,
    berrySellPrice: 85,
    berryBuyPrice: 250,
    healAmount: 130,
    growthMinutes: 21600, // Optimal (3×): 5 hari
    description: 'Berry ranum musim gugur untuk memulihkan 130 HP.',
    color: '#8B5CF6',
  },
  {
    id: 'qualot',
    name: 'Berry Qualot',
    category: 'musiman',
    preferredSeason: 'gugur',
    seedPrice: 50,
    berrySellPrice: 100,
    berryBuyPrice: 300,
    healAmount: 160,
    growthMinutes: 25920, // Optimal (3×): 6 hari
    description: 'Berry istimewa musim gugur untuk memulihkan 160 HP.',
    color: '#6366F1',
  },
  {
    id: 'es_abadi',
    name: 'Berry Es Abadi',
    category: 'musiman',
    preferredSeason: 'salju',
    seedPrice: 80,
    berrySellPrice: 160,
    berryBuyPrice: 480,
    healAmount: 240,
    growthMinutes: 30240, // Optimal (3×): 7 hari
    description: 'Berry langka dari dataran salju untuk memulihkan 240 HP.',
    color: '#0284C7',
  },
];

export const BERRY_MAP: Record<string, BerryDef> = BERRIES.reduce((acc, b) => {
  acc[b.id] = b;
  return acc;
}, {} as Record<string, BerryDef>);

export const POKE_BALLS: Record<
  BallId,
  {
    id: BallId;
    name: string;
    buyPrice: number;
    sellPrice: number;
    multiplier: number;
    catchThreshold: number;
    color: string;
    trimColor: string;
    spritePath: string;
    description: string;
  }
> = {
  poke_ball: {
    id: 'poke_ball',
    name: 'Poké Ball',
    buyPrice: 400,
    sellPrice: 200,
    multiplier: 1,
    catchThreshold: 0.25,
    color: '#EF4444',
    trimColor: '#FFFFFF',
    spritePath: '/assets/aistudio/pokeball_91d6e21f.png',
    description: 'Bola standar untuk menangkap Pokémon.',
  },
  ultra_ball: {
    id: 'ultra_ball',
    name: 'Ultra Ball',
    buyPrice: 1600,
    sellPrice: 800,
    multiplier: 2,
    catchThreshold: 0.45,
    color: '#2563EB',
    trimColor: '#EF4444',
    spritePath: '/assets/aistudio/ultraball_97aef294.png',
    description: 'Bola lanjutan dengan peluang tangkap tinggi.',
  },
  master_ball: {
    id: 'master_ball',
    name: 'Master Ball',
    buyPrice: 10000,
    sellPrice: 5000,
    multiplier: 255,
    catchThreshold: 0.99,
    color: '#EAB308',
    trimColor: '#1F2937',
    spritePath: '/assets/aistudio/masterball_1c700155.png',
    description: 'Bola legendaris yang pasti berhasil menangkap Pokémon.',
  },
};

export const IMPROVE_CARD_USES_PER_CARD = 10;

export const IMPROVE_CARD_ORDER: ImproveCardId[] = ['fusion_card', 'mega_card', 'hyper_card'];

export interface ImproveCardDef {
  id: ImproveCardId;
  name: string;
  buyPrice: number;
  usesPerCard: number;
  accentColor: string;
  secondaryColor: string;
  badgeText: string;
  targetLabel: string;
  description: string;
}

export const IMPROVE_CARDS: Record<ImproveCardId, ImproveCardDef> = {
  fusion_card: {
    id: 'fusion_card',
    name: 'Fusion Card',
    buyPrice: 25000,
    usesPerCard: IMPROVE_CARD_USES_PER_CARD,
    accentColor: '#7C3AED',
    secondaryColor: '#DDD6FE',
    badgeText: 'FUSION',
    targetLabel: 'Aktivasi Fusion',
    description:
      'Kartu penyatu energi untuk menggabungkan 2–5 Pokémon menjadi wujud Fusion selama pertarungan Solo, Co-op, & PvP (10× pakai per kartu).',
  },
  mega_card: {
    id: 'mega_card',
    name: 'Mega Card',
    buyPrice: 38000,
    usesPerCard: IMPROVE_CARD_USES_PER_CARD,
    accentColor: '#D97706',
    secondaryColor: '#FDE68A',
    badgeText: 'MEGA',
    targetLabel: 'Aktivasi Mega / Primal',
    description:
      'Kartu resonansi evolusi untuk membangkitkan Mega Evolution atau Primal Reversion di Solo, Co-op, & PvP (10× pakai per kartu).',
  },
  hyper_card: {
    id: 'hyper_card',
    name: 'Hyper Card',
    buyPrice: 50000,
    usesPerCard: IMPROVE_CARD_USES_PER_CARD,
    accentColor: '#0891B2',
    secondaryColor: '#A5F3FC',
    badgeText: 'HYPER',
    targetLabel: 'Aktivasi Mode Hyper',
    description:
      'Kartu energi puncak untuk mengaktifkan mode Hyper di atas Mega atau Fusion (10× pakai per kartu).',
  },
};

export function normalizeImproveCardBag(
  raw?: Partial<Record<ImproveCardId, number>> | null
): Record<ImproveCardId, number> {
  return {
    fusion_card: Math.max(0, Math.floor(Number(raw?.fusion_card) || 0)),
    mega_card: Math.max(0, Math.floor(Number(raw?.mega_card) || 0)),
    hyper_card: Math.max(0, Math.floor(Number(raw?.hyper_card) || 0)),
  };
}

export const TRAINING_PACKAGES: Array<{
  id: string;
  name: string;
  exp: number;
  cost: number;
  note: string;
}> = [
  {
    id: 'train_basic',
    name: 'Latihan Dasar',
    exp: 500,
    cost: 3000,
    note: `Menambah +500 EXP instan untuk menaikkan level & statistik Pokémon tim (maksimal Lv. ${MAX_POKEMON_LEVEL}, 6,00 Koin/EXP).`,
  },
  {
    id: 'train_mid',
    name: 'Latihan Menengah',
    exp: 2000,
    cost: 5700,
    note: 'Paket +2.000 EXP dengan efisiensi biaya lebih tinggi dibanding 4× Latihan Dasar (2,85 Koin/EXP).',
  },
  {
    id: 'train_hard',
    name: 'Latihan Super',
    exp: 3000,
    cost: 8100,
    note: `Paket terbaik +3.000 EXP (2,70 Koin/EXP) untuk cepat mencapai Lv. ${MAX_POKEMON_LEVEL} menghadapi lawan tangguh.`,
  },
];

export const BUILDINGS: Record<BuildingId, BuildingPlacement> = {
  rumah_player: {
    id: 'rumah_player',
    name: 'Rumah Player',
    subtitle: 'Tempat Istirahat',
    areaId: 'area_0',
    x: 1545,
    y: 215,
    width: 168,
    height: 182,
    doorX: 1629,
    doorY: 397,
    spritePath: '/assets/aistudio/house_sprite.png',
  },
  poke_market: {
    id: 'poke_market',
    name: 'Poke Market',
    subtitle: 'Toko Bola & Bibit',
    areaId: 'area_1',
    x: 1326,
    y: 230,
    width: 300,
    height: 260,
    doorX: 1476,
    doorY: 490,
    spritePath: '/assets/aistudio/market_sprite.png',
  },
  poke_center_mart: {
    id: 'poke_center_mart',
    name: 'Poke Center Mart',
    subtitle: 'Pusat Pemulihan',
    areaId: 'area_1b',
    x: 1354,
    y: 294,
    width: 320,
    height: 270,
    doorX: 1514,
    doorY: 564,
    spritePath: '/assets/aistudio/centermart_sprite.png',
  },
  poke_center_mart_2d: {
    id: 'poke_center_mart_2d',
    name: 'Poke Center & Mart',
    subtitle: 'Pos Pemulihan & Toko Volkanik',
    areaId: 'area_2d',
    x: 1730,
    y: 788,
    width: 320,
    height: 270,
    doorX: 1890,
    doorY: 1058,
    spritePath: '/assets/aistudio/centermart_sprite.png',
  },
  poke_training_center: {
    id: 'poke_training_center',
    name: 'Poke Training Center',
    subtitle: 'Pusat Latihan, Tim & Daftar Jurus',
    areaId: 'area_3a',
    x: 560,
    y: 372,
    width: 255,
    height: 210,
    doorX: 688,
    doorY: 582,
    spritePath: '/assets/aistudio/training_sprite.png',
  },
  poke_training_center_2b: {
    id: 'poke_training_center_2b',
    name: 'Poke Training Center',
    subtitle: 'Pusat Latihan, Tim & Daftar Jurus',
    areaId: 'area_2b',
    x: 1965,
    y: 416,
    width: 255,
    height: 210,
    doorX: 2092,
    doorY: 626,
    spritePath: '/assets/aistudio/training_sprite.png',
  },
  lahan_sewa_00: {
    id: 'lahan_sewa_00',
    name: 'Lahan Pertanian Sewaan (5×8)',
    subtitle: 'Sewa Lahan 40 Petak (Area 00)',
    areaId: 'area_0',
    x: 982,
    y: 575,
    width: 104,
    height: 116,
    doorX: 1034,
    doorY: 691,
    spritePath: '/assets/aistudio/house_sprite.png',
  },
};

export const DEFAULT_AREA0_LAYOUT: Area0Layout = {
  houseX: BUILDINGS.rumah_player.x,
  houseY: BUILDINGS.rumah_player.y,
  gardenX: BUILDINGS.rumah_player.x + BUILDINGS.rumah_player.width + 10,
  gardenY: BUILDINGS.rumah_player.y - 35,
};

export function applyArea0Layout(layout: Area0Layout): void {
  const house = BUILDINGS.rumah_player;
  house.x = layout.houseX;
  house.y = layout.houseY;
  house.doorX = layout.houseX + house.width / 2;
  house.doorY = layout.houseY + house.height;
  GARDEN_ORIGIN.x = layout.gardenX;
  GARDEN_ORIGIN.y = layout.gardenY;
}

export const SHIP_FARE_COINS = 5000;

export const SHIP_DOCKS: Partial<Record<AreaId, ShipDockDef>> = {
  area_3b: {
    id: 'ship_3b_to_3c',
    fromArea: 'area_3b',
    toArea: 'area_3c',
    targetX: 262,
    targetY: 1340,
    boardX: 974,
    boardY: 1196,
    boardRadius: 72,
    shipX: 1026,
    shipY: 1138,
    shipW: 236,
    shipH: 124,
    facing: 'east',
    fareCoins: SHIP_FARE_COINS,
    label: 'Area 3C · Pulau Menara Samudera',
    promptLabel: 'Naik Kapal ke Area 3C · 5.000 Koin',
    routeTitle: 'Dermaga Selatan Area 3B ⇄ Pulau Area 3C',
  },
  area_3c: {
    id: 'ship_3c_to_3b',
    fromArea: 'area_3c',
    toArea: 'area_3b',
    targetX: 968,
    targetY: 1170,
    boardX: 225,
    boardY: 1320,
    boardRadius: 72,
    shipX: 42,
    shipY: 1150,
    shipW: 220,
    shipH: 122,
    facing: 'west',
    fareCoins: SHIP_FARE_COINS,
    label: 'Area 3B · Pesisir Palung Dimensi',
    promptLabel: 'Naik Kapal ke Area 3B · 5.000 Koin',
    routeTitle: 'Dermaga Pulau Area 3C ⇄ Dermaga Area 3B',
  },
};

const areasRecord: Record<AreaId, AreaDef> = {
  area_0: {
    id: 'area_0',
    code: '0',
    name: 'Area 0 · Rumah & Kebun',
    subtitle: 'Pusat Pertanian & Istirahat (Rekomendasi Lv. 30)',
    bgPath: '',
    width: WORLD_WIDTH,
    height: AREA_0_HEIGHT,
    portals: [
      { id: 'p_0_to_1', x: 1193, y: 73, radius: 48, targetArea: 'area_1', targetX: 1193, targetY: 1160, label: 'Area 1 · Kota Pallet', directionHint: 'Utara' },
      { id: 'p_0_to_3a', x: 1193, y: 2620, radius: 48, targetArea: 'area_3a', targetX: 1193, targetY: 190, label: 'Area 3A · Pantai & Pelabuhan', directionHint: 'Selatan' },
      { id: 'p_0_to_2a', x: 2320, y: 1108, radius: 48, targetArea: 'area_2a', targetX: 190, targetY: 678, label: 'Area 2A · Hutan Lebat', directionHint: 'Timur' },
      { id: 'p_0_to_2e', x: 2320, y: 1900, radius: 48, targetArea: 'area_2e', targetX: 60, targetY: 675, label: 'Area 2E · Padang Rumput Luas', directionHint: 'Timur' },
    ],
    signposts: [
      { id: 'sp_0_1', x: 1526, y: 405, title: 'Rumah & Kebun Pelatih', subtitle: 'Istirahat & rawat kebun 25 petak (5×5)' },
    ],
    roadMarkings: [],
    spawns: [
      { spawnId: 'sp_0_pika', speciesId: 'pikachu', level: 30, patrolSpeed: 45, waypoints: [{ x: 500, y: 550 }, { x: 700, y: 550 }, { x: 700, y: 680 }, { x: 500, y: 680 }] },
      { spawnId: 'sp_0_celebi', speciesId: 'celebi', level: 40, patrolSpeed: 48, waypoints: [{ x: 1550, y: 550 }, { x: 1800, y: 550 }, { x: 1800, y: 680 }, { x: 1550, y: 680 }] },
      { spawnId: 'sp_0_latias', speciesId: 'latias', level: 50, patrolSpeed: 52, waypoints: [{ x: 380, y: 920 }, { x: 580, y: 920 }, { x: 580, y: 1060 }, { x: 380, y: 1060 }] },
      { spawnId: 'sp_0_latios', speciesId: 'latios', level: 50, patrolSpeed: 52, waypoints: [{ x: 860, y: 1085 }, { x: 1080, y: 1085 }, { x: 1080, y: 1215 }, { x: 860, y: 1215 }] },
      { spawnId: 'sp_0_greninja', speciesId: 'greninja', level: 60, patrolSpeed: 54, waypoints: [{ x: 1400, y: 920 }, { x: 1650, y: 920 }, { x: 1650, y: 1060 }, { x: 1400, y: 1060 }] },
      { spawnId: 'sp_0_hooh', speciesId: 'ho_oh', level: 70, patrolSpeed: 50, waypoints: [{ x: 1000, y: 250 }, { x: 1300, y: 250 }, { x: 1300, y: 400 }, { x: 1000, y: 400 }] },
    ],
    forageNodes: [
      { id: 'fn_0_1', areaId: 'area_0', x: 2212, y: 315, berryId: 'sitrus', respawnMinutes: 1440 },
      { id: 'fn_0_2', areaId: 'area_0', x: 1900, y: 600, berryId: 'oran', respawnMinutes: 1440 },
    ],
  },
  area_1: {
    id: 'area_1',
    code: '1',
    name: 'Area 1 · Kota Pallet',
    subtitle: 'Kota Asal Pelatih (Rekomendasi Lv. 30–70)',
    bgPath: '',
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    portals: [
      { id: 'p_1_to_0', x: 1193, y: 1279, radius: 48, targetArea: 'area_0', targetX: 1193, targetY: 190, label: 'Area 0 · Rumah & Kebun', directionHint: 'Selatan' },
      { id: 'p_1_to_1b', x: 1193, y: 73, radius: 48, targetArea: 'area_1b', targetX: 1193, targetY: 1160, label: 'Area 1B · Jalur Perbukitan', directionHint: 'Utara' },
      { id: 'p_1_to_4a', x: 75, y: 579, radius: 48, targetArea: 'area_4a', targetX: 2200, targetY: 579, label: 'Area 4A · Jalan Raya Barat I', directionHint: 'Barat' },
    ],
    signposts: [
      { id: 'sp_1_1', x: 1308, y: 472, title: 'Poke Market', subtitle: 'Pusat belanja bola dan bibit tanaman' },
    ],
    roadMarkings: [],
    spawns: [
      { spawnId: 'sp_1_ditto', speciesId: 'ditto', level: 30, patrolSpeed: 44, waypoints: [{ x: 600, y: 350 }, { x: 820, y: 350 }, { x: 820, y: 460 }, { x: 600, y: 460 }] },
      { spawnId: 'sp_1_jiggly', speciesId: 'jigglypuff', level: 40, patrolSpeed: 42, waypoints: [{ x: 1000, y: 350 }, { x: 1220, y: 350 }, { x: 1220, y: 460 }, { x: 1000, y: 460 }] },
      { spawnId: 'sp_1_venu', speciesId: 'venusaur', level: 40, patrolSpeed: 40, waypoints: [{ x: 1500, y: 950 }, { x: 1720, y: 950 }, { x: 1720, y: 1080 }, { x: 1500, y: 1080 }] },
      { spawnId: 'sp_1_chari', speciesId: 'charizard', level: 60, patrolSpeed: 52, waypoints: [{ x: 700, y: 750 }, { x: 920, y: 750 }, { x: 920, y: 880 }, { x: 700, y: 880 }] },
    ],
    forageNodes: [
      { id: 'fn_1_1', areaId: 'area_1', x: 600, y: 350, berryId: 'sitrus', respawnMinutes: 1440 },
      { id: 'fn_1_2', areaId: 'area_1', x: 1898, y: 205, berryId: 'leppa', respawnMinutes: 1440 },
    ],
  },
  area_1b: {
    id: 'area_1b',
    code: '1B',
    name: 'Area 1B · Jalur Perbukitan',
    subtitle: 'Jalur Pendakian (Rekomendasi Lv. 30–70)',
    bgPath: '',
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    portals: [
      { id: 'p_1b_to_1', x: 1193, y: 1279, radius: 48, targetArea: 'area_1', targetX: 1193, targetY: 190, label: 'Area 1 · Kota Pallet', directionHint: 'Selatan' },
      { id: 'p_1b_to_1c', x: 2320, y: 665, radius: 48, targetArea: 'area_1c', targetX: 190, targetY: 665, label: 'Area 1C · Kota & Perbukitan', directionHint: 'Timur' },
    ],
    signposts: [
      { id: 'sp_1b_1', x: 1318, y: 538, title: 'Poke Center & Mart', subtitle: 'Layanan penyembuhan & penjualan hasil panen' },
    ],
    roadMarkings: [],
    spawns: [
      { spawnId: 'sp_1b_snorlax', speciesId: 'snorlax', level: 50, patrolSpeed: 40, waypoints: [{ x: 500, y: 400 }, { x: 720, y: 400 }, { x: 720, y: 520 }, { x: 500, y: 520 }] },
      { spawnId: 'sp_1b_garde', speciesId: 'gardevoir', level: 40, patrolSpeed: 48, waypoints: [{ x: 550, y: 700 }, { x: 800, y: 700 }, { x: 800, y: 850 }, { x: 550, y: 850 }] },
      { spawnId: 'sp_1b_gall', speciesId: 'gallade', level: 40, patrolSpeed: 50, waypoints: [{ x: 1450, y: 700 }, { x: 1700, y: 700 }, { x: 1700, y: 850 }, { x: 1450, y: 850 }] },
      { spawnId: 'sp_1b_raikou', speciesId: 'raikou', level: 60, patrolSpeed: 52, waypoints: [{ x: 900, y: 350 }, { x: 1120, y: 350 }, { x: 1120, y: 480 }, { x: 900, y: 480 }] },
      { spawnId: 'sp_1b_miraidon', speciesId: 'miraidon', level: 70, patrolSpeed: 54, waypoints: [{ x: 1000, y: 750 }, { x: 1250, y: 750 }, { x: 1250, y: 900 }, { x: 1000, y: 900 }] },
    ],
    forageNodes: [
      { id: 'fn_1b_1', areaId: 'area_1b', x: 642, y: 516, berryId: 'rawst', respawnMinutes: 1440 },
      { id: 'fn_1b_2', areaId: 'area_1b', x: 1700, y: 750, berryId: 'leppa', respawnMinutes: 1440 },
    ],
  },
  area_1c: {
    id: 'area_1c',
    code: '1C',
    name: 'Area 1C · Kota & Perbukitan Batu',
    subtitle: 'Perkotaan Atas & Perbukitan Bebatuan Bawah (Habitat Mimikyu, Zoroark, Blaziken, Golisopod & Deoxys)',
    bgPath: '',
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT * 2,
    portals: [
      { id: 'p_1c_to_1b', x: 75, y: 665, radius: 48, targetArea: 'area_1b', targetX: 2210, targetY: 665, label: 'Area 1B · Jalur Perbukitan', directionHint: 'Barat' },
      { id: 'p_1c_to_1d', x: 2320, y: 665, radius: 48, targetArea: 'area_1d', targetX: 190, targetY: 665, label: 'Area 1D · Distrik Pencakar Langit', directionHint: 'Timur' },
    ],
    signposts: [
      { id: 'sp_1c_1', x: 320, y: 540, title: 'Distrik Timur Area 1C', subtitle: 'Habitat Pokémon liar · Kota Utara & Bukit Selatan' },
      { id: 'sp_1c_2', x: 1326, y: 1318, title: 'Gerbang Perbukitan Bebatuan', subtitle: 'Jalur selatan menuju lembah bukit batu & hutan lebat' },
    ],
    roadMarkings: [],
    spawns: [
      { spawnId: 'sp_1c_mimikyu', speciesId: 'mimikyu', level: 30, patrolSpeed: 48, waypoints: [{ x: 460, y: 200 }, { x: 860, y: 200 }, { x: 860, y: 280 }, { x: 460, y: 280 }] },
      { spawnId: 'sp_1c_zoroark', speciesId: 'zoroark', level: 40, patrolSpeed: 52, waypoints: [{ x: 1400, y: 200 }, { x: 1800, y: 200 }, { x: 1800, y: 280 }, { x: 1400, y: 280 }] },
      { spawnId: 'sp_1c_blaziken', speciesId: 'blaziken', level: 40, patrolSpeed: 50, waypoints: [{ x: 460, y: 1080 }, { x: 860, y: 1080 }, { x: 860, y: 1180 }, { x: 460, y: 1180 }] },
      { spawnId: 'sp_1c_golisopod', speciesId: 'golisopod', level: 40, patrolSpeed: 46, waypoints: [{ x: 420, y: 1595 }, { x: 920, y: 1595 }, { x: 920, y: 1655 }, { x: 420, y: 1655 }] },
      { spawnId: 'sp_1c_deoxis', speciesId: 'deoxis', level: 70, patrolSpeed: 54, waypoints: [{ x: 750, y: 1995 }, { x: 1650, y: 1995 }, { x: 1650, y: 2055 }, { x: 750, y: 2055 }] },
    ],
    forageNodes: [],
  },
  area_1d: {
    id: 'area_1d',
    code: '1D',
    name: 'Area 1D · Distrik Pencakar Langit & Bukit',
    subtitle: 'Perkotaan Pencakar Langit Tinggi & Perbukitan Bebatuan (Habitat Eevee, Terapagos, Nihilego, Silvally & Necrozma)',
    bgPath: '',
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT * 2,
    portals: [
      { id: 'p_1d_to_1c', x: 75, y: 665, radius: 48, targetArea: 'area_1c', targetX: 2200, targetY: 665, label: 'Area 1C · Kota & Perbukitan Batu', directionHint: 'Barat' },
    ],
    signposts: [
      { id: 'sp_1d_1', x: 320, y: 540, title: 'Distrik Pencakar Langit 1D', subtitle: 'Gedung bertingkat tinggi & habitat Eevee, Terapagos, Nihilego' },
      { id: 'sp_1d_2', x: 1326, y: 1318, title: 'Gerbang Perbukitan Timur', subtitle: 'Jalur selatan menuju perbukitan batu & hutan lebat' },
    ],
    roadMarkings: [],
    spawns: [
      { spawnId: 'sp_1d_eevee', speciesId: 'eevee', level: 30, patrolSpeed: 46, waypoints: [{ x: 460, y: 200 }, { x: 860, y: 200 }, { x: 860, y: 280 }, { x: 460, y: 280 }] },
      { spawnId: 'sp_1d_terapagos', speciesId: 'terapagos', level: 50, patrolSpeed: 46, waypoints: [{ x: 1400, y: 200 }, { x: 1800, y: 200 }, { x: 1800, y: 280 }, { x: 1400, y: 280 }] },
      { spawnId: 'sp_1d_nihilego', speciesId: 'nihilego', level: 50, patrolSpeed: 48, waypoints: [{ x: 460, y: 1095 }, { x: 860, y: 1095 }, { x: 860, y: 1185 }, { x: 460, y: 1185 }] },
      { spawnId: 'sp_1d_silvally', speciesId: 'silvally', level: 60, patrolSpeed: 50, waypoints: [{ x: 1420, y: 1595 }, { x: 1920, y: 1595 }, { x: 1920, y: 1655 }, { x: 1420, y: 1655 }] },
      { spawnId: 'sp_1d_nekrozma', speciesId: 'nekrozma', level: 70, patrolSpeed: 50, waypoints: [{ x: 750, y: 1995 }, { x: 1650, y: 1995 }, { x: 1650, y: 2055 }, { x: 750, y: 2055 }] },
    ],
    forageNodes: [
      { id: 'fn_1d_1', areaId: 'area_1d', x: 1560, y: 1125, berryId: 'sitrus', respawnMinutes: 1440 },
      { id: 'fn_1d_2', areaId: 'area_1d', x: 640, y: 1615, berryId: 'leppa', respawnMinutes: 1440 },
    ],
  },
  area_2a: {
    id: 'area_2a',
    code: '2A',
    name: 'Area 2A · Hutan Lebat',
    subtitle: 'Habitat Hijau (Rekomendasi Lv. 30–70)',
    bgPath: '',
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    portals: [
      { id: 'p_2a_to_0', x: 75, y: 678, radius: 48, targetArea: 'area_0', targetX: 2200, targetY: 1108, label: 'Area 0 · Rumah & Kebun', directionHint: 'Barat' },
      { id: 'p_2a_to_2e', x: 1200, y: 1290, radius: 48, targetArea: 'area_2e', targetX: 1200, targetY: 60, label: 'Area 2E · Padang Rumput Luas', directionHint: 'Selatan' },
      { id: 'p_2a_to_2b', x: 2320, y: 678, radius: 48, targetArea: 'area_2b', targetX: 190, targetY: 678, label: 'Area 2B · Rimba Timur', directionHint: 'Timur' },
    ],
    signposts: [],
    roadMarkings: [],
    spawns: [
      { spawnId: 'sp_2a_pinsir', speciesId: 'pinsir', level: 30, patrolSpeed: 48, waypoints: [{ x: 1560, y: 400 }, { x: 1780, y: 400 }, { x: 1780, y: 500 }, { x: 1560, y: 500 }] },
      { spawnId: 'sp_2a_dragonite', speciesId: 'dragonite', level: 50, patrolSpeed: 50, waypoints: [{ x: 1050, y: 840 }, { x: 1350, y: 840 }, { x: 1350, y: 980 }, { x: 1050, y: 980 }] },
      { spawnId: 'sp_2a_lilligant', speciesId: 'lilligant', level: 40, patrolSpeed: 46, waypoints: [{ x: 800, y: 1000 }, { x: 1050, y: 1000 }, { x: 1050, y: 1120 }, { x: 800, y: 1120 }] },
      { spawnId: 'sp_2a_diancie', speciesId: 'diancie', level: 60, patrolSpeed: 46, waypoints: [{ x: 450, y: 840 }, { x: 700, y: 840 }, { x: 700, y: 980 }, { x: 450, y: 980 }] },
      { spawnId: 'sp_2a_zarude', speciesId: 'zarude', level: 70, patrolSpeed: 50, waypoints: [{ x: 1400, y: 1000 }, { x: 1650, y: 1000 }, { x: 1650, y: 1120 }, { x: 1400, y: 1120 }] },
      { spawnId: 'sp_2a_chien_pao', speciesId: 'chien_pao', level: 70, patrolSpeed: 54, waypoints: [{ x: 1860, y: 480 }, { x: 2080, y: 480 }, { x: 2080, y: 580 }, { x: 1860, y: 580 }] },
    ],
    forageNodes: [
      { id: 'fn_2a_1', areaId: 'area_2a', x: 700, y: 400, berryId: 'sitrus', respawnMinutes: 1440 },
      { id: 'fn_2a_2', areaId: 'area_2a', x: 1650, y: 850, berryId: 'rawst', respawnMinutes: 1440 },
    ],
  },
  area_2b: {
    id: 'area_2b',
    code: '2B',
    name: 'Area 2B · Rimba Timur',
    subtitle: 'Rimba Timur (Rekomendasi Lv. 30–70)',
    bgPath: '',
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    portals: [
      { id: 'p_2b_to_2a', x: 75, y: 678, radius: 48, targetArea: 'area_2a', targetX: 2200, targetY: 678, label: 'Area 2A · Hutan Lebat', directionHint: 'Barat' },
      { id: 'p_2b_to_2e', x: 1200, y: 1290, radius: 48, targetArea: 'area_2e', targetX: 3600, targetY: 60, label: 'Area 2E · Padang Rumput Luas', directionHint: 'Selatan' },
      { id: 'p_2b_to_2c', x: 2320, y: 678, radius: 48, targetArea: 'area_2c', targetX: 190, targetY: 678, label: 'Area 2C · Lereng Volkanik', directionHint: 'Timur' },
    ],
    signposts: [
      { id: 'sp_2b_1', x: 1946, y: 620, title: 'Poke Training Center', subtitle: 'Pusat latihan intensif EXP Area 2B' },
    ],
    roadMarkings: [],
    spawns: [
      { spawnId: 'sp_2b_victini', speciesId: 'victini', level: 30, patrolSpeed: 50, waypoints: [{ x: 520, y: 400 }, { x: 780, y: 400 }, { x: 780, y: 540 }, { x: 520, y: 540 }] },
      { spawnId: 'sp_2b_scolipede', speciesId: 'scolipede', level: 40, patrolSpeed: 50, waypoints: [{ x: 1560, y: 400 }, { x: 1780, y: 400 }, { x: 1780, y: 500 }, { x: 1560, y: 500 }] },
      { spawnId: 'sp_2b_roserade', speciesId: 'roserade', level: 40, patrolSpeed: 48, waypoints: [{ x: 800, y: 1000 }, { x: 1050, y: 1000 }, { x: 1050, y: 1120 }, { x: 800, y: 1120 }] },
      { spawnId: 'sp_2b_wo_chien', speciesId: 'wo_chien', level: 70, patrolSpeed: 50, waypoints: [{ x: 1400, y: 1000 }, { x: 1650, y: 1000 }, { x: 1650, y: 1120 }, { x: 1400, y: 1120 }] },
      { spawnId: 'sp_2b_rayquaza', speciesId: 'rayquaza', level: 70, patrolSpeed: 54, waypoints: [{ x: 950, y: 840 }, { x: 1250, y: 840 }, { x: 1250, y: 980 }, { x: 950, y: 980 }] },
    ],
    forageNodes: [
      { id: 'fn_2b_1', areaId: 'area_2b', x: 700, y: 400, berryId: 'rawst', respawnMinutes: 1440 },
      { id: 'fn_2b_2', areaId: 'area_2b', x: 1650, y: 850, berryId: 'leppa', respawnMinutes: 1440 },
    ],
  },
  area_2c: {
    id: 'area_2c',
    code: '2C',
    name: 'Area 2C · Lereng Volkanik',
    subtitle: 'Kaki Gunung Api (Rekomendasi Lv. 30–70)',
    bgPath: '',
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    portals: [
      { id: 'p_2c_to_2b', x: 75, y: 678, radius: 48, targetArea: 'area_2b', targetX: 2200, targetY: 678, label: 'Area 2B · Rimba Timur', directionHint: 'Barat' },
      { id: 'p_2c_to_2f', x: 1200, y: 1290, radius: 48, targetArea: 'area_2f', targetX: 1200, targetY: 60, label: 'Area 2F · Padang Rumput Timur', directionHint: 'Selatan' },
      { id: 'p_2c_to_2d', x: 2320, y: 678, radius: 48, targetArea: 'area_2d', targetX: 190, targetY: 678, label: 'Area 2D · Dataran Tinggi Volkanik', directionHint: 'Timur' },
    ],
    signposts: [],
    roadMarkings: [],
    spawns: [
      { spawnId: 'sp_2c_steelix', speciesId: 'steelix', level: 30, patrolSpeed: 38, waypoints: [{ x: 600, y: 420 }, { x: 880, y: 420 }, { x: 880, y: 560 }, { x: 600, y: 560 }] },
      { spawnId: 'sp_2c_melmetal', speciesId: 'melmetal', level: 50, patrolSpeed: 44, waypoints: [{ x: 500, y: 720 }, { x: 780, y: 720 }, { x: 780, y: 860 }, { x: 500, y: 860 }] },
      { spawnId: 'sp_2c_molt', speciesId: 'moltres', level: 50, patrolSpeed: 50, waypoints: [{ x: 1350, y: 680 }, { x: 1650, y: 680 }, { x: 1650, y: 840 }, { x: 1350, y: 840 }] },
      { spawnId: 'sp_2c_calyrex', speciesId: 'calyrex', level: 50, patrolSpeed: 48, waypoints: [{ x: 800, y: 1000 }, { x: 1050, y: 1000 }, { x: 1050, y: 1120 }, { x: 800, y: 1120 }] },
      { spawnId: 'sp_2c_reshiram', speciesId: 'reshiram', level: 70, patrolSpeed: 52, waypoints: [{ x: 1800, y: 420 }, { x: 2100, y: 420 }, { x: 2100, y: 560 }, { x: 1800, y: 560 }] },
      { spawnId: 'sp_2c_lugia', speciesId: 'lugia', level: 70, patrolSpeed: 50, waypoints: [{ x: 1000, y: 400 }, { x: 1250, y: 400 }, { x: 1250, y: 540 }, { x: 1000, y: 540 }] },
    ],
    forageNodes: [
      { id: 'fn_2c_1', areaId: 'area_2c', x: 800, y: 500, berryId: 'leppa', respawnMinutes: 1440 },
      { id: 'fn_2c_2', areaId: 'area_2c', x: 1600, y: 800, berryId: 'sitrus', respawnMinutes: 1440 },
    ],
  },
  area_2d: {
    id: 'area_2d',
    code: '2D',
    name: 'Area 2D · Dataran Tinggi Volkanik',
    subtitle: 'Kawasan Magma (Rekomendasi Lv. 30–70)',
    bgPath: '',
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    portals: [
      { id: 'p_2d_to_2c', x: 75, y: 678, radius: 48, targetArea: 'area_2c', targetX: 2200, targetY: 678, label: 'Area 2C · Lereng Volkanik', directionHint: 'Barat' },
    ],
    signposts: [
      { id: 'sp_2d_1', x: 1708, y: 1038, title: 'Poke Center & Mart', subtitle: 'Pemulihan HP gratis & toko Poké Ball Dataran Tinggi' },
    ],
    roadMarkings: [],
    spawns: [
      { spawnId: 'sp_2d_lucario', speciesId: 'lucario', level: 30, patrolSpeed: 52, waypoints: [{ x: 480, y: 400 }, { x: 740, y: 400 }, { x: 740, y: 540 }, { x: 480, y: 540 }] },
      { spawnId: 'sp_2d_zap', speciesId: 'zapdos', level: 50, patrolSpeed: 52, waypoints: [{ x: 1200, y: 400 }, { x: 1480, y: 400 }, { x: 1480, y: 540 }, { x: 1200, y: 540 }] },
      { spawnId: 'sp_2d_zekrom', speciesId: 'zekrom', level: 70, patrolSpeed: 52, waypoints: [{ x: 1650, y: 780 }, { x: 1950, y: 780 }, { x: 1950, y: 940 }, { x: 1650, y: 940 }] },
      { spawnId: 'sp_2d_centiskorch', speciesId: 'centiskorch', level: 40, patrolSpeed: 48, waypoints: [{ x: 1260, y: 640 }, { x: 1480, y: 640 }, { x: 1480, y: 740 }, { x: 1260, y: 740 }] },
      { spawnId: 'sp_2d_ogerpon', speciesId: 'ogerpon', level: 70, patrolSpeed: 50, waypoints: [{ x: 800, y: 1000 }, { x: 1050, y: 1000 }, { x: 1050, y: 1120 }, { x: 800, y: 1120 }] },
      { spawnId: 'sp_2d_groudon', speciesId: 'groudon', level: 70, patrolSpeed: 46, waypoints: [{ x: 650, y: 780 }, { x: 950, y: 780 }, { x: 950, y: 940 }, { x: 650, y: 940 }] },
    ],
    forageNodes: [
      { id: 'fn_2d_1', areaId: 'area_2d', x: 800, y: 500, berryId: 'leppa', respawnMinutes: 1440 },
      { id: 'fn_2d_2', areaId: 'area_2d', x: 1600, y: 800, berryId: 'es_abadi', respawnMinutes: 1440 },
    ],
  },
  area_2e: {
    id: 'area_2e',
    code: '2E',
    name: 'Area 2E · Padang Rumput Luas',
    subtitle: 'Hamparan padang rumput luas di antara Area 2A–2C dan Area 3B (Rekomendasi Lv. 30–70)',
    bgPath: '',
    width: WORLD_WIDTH * 2,
    height: WORLD_HEIGHT,
    portals: [
      { id: 'p_2e_to_0', x: 60, y: 675, radius: 48, targetArea: 'area_0', targetX: 2320, targetY: 1900, label: 'Area 0 · Rumah & Kebun', directionHint: 'Barat' },
      { id: 'p_2e_to_2a', x: 1200, y: 60, radius: 48, targetArea: 'area_2a', targetX: 1200, targetY: 1290, label: 'Area 2A · Hutan Lebat', directionHint: 'Utara' },
      { id: 'p_2e_to_2b', x: 3600, y: 60, radius: 48, targetArea: 'area_2b', targetX: 1200, targetY: 1290, label: 'Area 2B · Rimba Timur', directionHint: 'Utara' },
      { id: 'p_2e_to_2f', x: 4740, y: 675, radius: 48, targetArea: 'area_2f', targetX: 60, targetY: 675, label: 'Area 2F · Padang Timur', directionHint: 'Timur' },
      { id: 'p_2e_to_3b', x: 2400, y: 1290, radius: 48, targetArea: 'area_3b', targetX: 1200, targetY: 60, label: 'Area 3B · Pesisir Palung Dimensi', directionHint: 'Selatan' },
    ],
    signposts: [
      { id: 'sp_2e_meadow', x: 2400, y: 620, title: 'Padang Rumput 2E', subtitle: 'Jalan-jalan ke timur untuk menjelajahi padang yang terbentang luas' },
    ],
    roadMarkings: [],
    spawns: [
      { spawnId: 'sp_2e_pikachu', speciesId: 'pikachu', level: 30, patrolSpeed: 48, waypoints: [{ x: 680, y: 400 }, { x: 980, y: 400 }, { x: 980, y: 530 }, { x: 680, y: 530 }] },
      { spawnId: 'sp_2e_eevee', speciesId: 'eevee', level: 35, patrolSpeed: 46, waypoints: [{ x: 1850, y: 820 }, { x: 2150, y: 820 }, { x: 2150, y: 940 }, { x: 1850, y: 940 }] },
      { spawnId: 'sp_2e_lilligant', speciesId: 'lilligant', level: 40, patrolSpeed: 46, waypoints: [{ x: 2850, y: 350 }, { x: 3150, y: 350 }, { x: 3150, y: 470 }, { x: 2850, y: 470 }] },
      { spawnId: 'sp_2e_dragonite', speciesId: 'dragonite', level: 50, patrolSpeed: 50, waypoints: [{ x: 3900, y: 850 }, { x: 4250, y: 850 }, { x: 4250, y: 980 }, { x: 3900, y: 980 }] },
    ],
    forageNodes: [
      { id: 'fn_2e_1', areaId: 'area_2e', x: 1350, y: 320, berryId: 'sitrus', respawnMinutes: 1440 },
      { id: 'fn_2e_2', areaId: 'area_2e', x: 2450, y: 990, berryId: 'oran', respawnMinutes: 1440 },
      { id: 'fn_2e_3', areaId: 'area_2e', x: 4150, y: 300, berryId: 'rawst', respawnMinutes: 1440 },
    ],
  },
  area_2f: {
    id: 'area_2f',
    code: '2F',
    name: 'Area 2F · Padang Rumput Timur',
    subtitle: 'Hamparan padang rumput di sisi timur Area 2E (Rekomendasi Lv. 60–70)',
    bgPath: '',
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    portals: [
      { id: 'p_2f_to_2e', x: 60, y: 675, radius: 48, targetArea: 'area_2e', targetX: 4740, targetY: 675, label: 'Area 2E · Padang Rumput Luas', directionHint: 'Barat' },
      { id: 'p_2f_to_2c', x: 1200, y: 60, radius: 48, targetArea: 'area_2c', targetX: 1200, targetY: 1290, label: 'Area 2C · Lereng Volkanik', directionHint: 'Utara' },
      { id: 'p_2f_to_3b', x: 1200, y: 1290, radius: 48, targetArea: 'area_3b', targetX: 1200, targetY: 60, label: 'Area 3B · Pesisir Palung Dimensi', directionHint: 'Selatan' },
    ],
    signposts: [
      { id: 'sp_2f_meadow', x: 1200, y: 620, title: 'Padang Rumput 2F', subtitle: 'Bagian timur padang rumput luas' },
    ],
    roadMarkings: [],
    spawns: [
      { spawnId: 'sp_2f_celebi', speciesId: 'celebi', level: 60, patrolSpeed: 50, waypoints: [{ x: 200, y: 380 }, { x: 500, y: 380 }, { x: 500, y: 500 }, { x: 200, y: 500 }] },
      { spawnId: 'sp_2f_rayquaza', speciesId: 'rayquaza', level: 70, patrolSpeed: 54, waypoints: [{ x: 1400, y: 820 }, { x: 1900, y: 820 }, { x: 1900, y: 950 }, { x: 1400, y: 950 }] },
    ],
    forageNodes: [
      { id: 'fn_2f_1', areaId: 'area_2f', x: 1050, y: 1030, berryId: 'leppa', respawnMinutes: 1440 },
    ],
  },
  area_3a: {
    id: 'area_3a',
    code: '3A',
    name: 'Area 3A · Pantai & Pelabuhan',
    subtitle: 'Pesisir Samudera & Suaka Jirachi (Rekomendasi Lv. 30–70)',
    bgPath: '',
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    portals: [
      { id: 'p_3a_to_0', x: 1193, y: 73, radius: 48, targetArea: 'area_0', targetX: 1193, targetY: 2500, label: 'Area 0 · Rumah & Kebun', directionHint: 'Utara' },
      { id: 'p_3a_to_3b', x: 2320, y: 672, radius: 48, targetArea: 'area_3b', targetX: 195, targetY: 672, label: 'Area 3B · Pesisir Palung Dimensi', directionHint: 'Timur' },
      { id: 'p_3a_to_3d', x: 75, y: 672, radius: 48, targetArea: 'area_3d', targetX: 2210, targetY: 672, label: 'Area 3D · Tanjung Bukit & Samudera', directionHint: 'Barat' },
    ],
    signposts: [
      { id: 'sp_3a_1', x: 670, y: 605, title: 'Poke Training Center', subtitle: 'Pusat latihan EXP Pantai Tropis' },
    ],
    roadMarkings: [],
    spawns: [
      { spawnId: 'sp_3a_psyduck', speciesId: 'psyduck', level: 30, patrolSpeed: 42, waypoints: [{ x: 1100, y: 380 }, { x: 1350, y: 380 }, { x: 1350, y: 520 }, { x: 1100, y: 520 }] },
      { spawnId: 'sp_3a_starmie', speciesId: 'starmie', level: 40, patrolSpeed: 52, waypoints: [{ x: 500, y: 760 }, { x: 760, y: 760 }, { x: 760, y: 920 }, { x: 500, y: 920 }] },
      { spawnId: 'sp_3a_armaldo', speciesId: 'armaldo', level: 40, patrolSpeed: 46, waypoints: [{ x: 1440, y: 280 }, { x: 1660, y: 280 }, { x: 1660, y: 380 }, { x: 1440, y: 380 }] },
      { spawnId: 'sp_3a_jirachi', speciesId: 'jirachi', level: 50, patrolSpeed: 48, waypoints: [{ x: 880, y: 760 }, { x: 1140, y: 760 }, { x: 1140, y: 880 }, { x: 880, y: 880 }] },
      { spawnId: 'sp_3a_blastoise', speciesId: 'blastoise', level: 40, patrolSpeed: 44, waypoints: [{ x: 800, y: 400 }, { x: 1050, y: 400 }, { x: 1050, y: 540 }, { x: 800, y: 540 }] },
      { spawnId: 'sp_3a_dialga', speciesId: 'dialga', level: 70, patrolSpeed: 46, waypoints: [{ x: 400, y: 400 }, { x: 650, y: 400 }, { x: 650, y: 540 }, { x: 400, y: 540 }] },
    ],
    forageNodes: [
      { id: 'fn_3_1', areaId: 'area_3a', x: 750, y: 600, berryId: 'oran', respawnMinutes: 1440 },
      { id: 'fn_3_2', areaId: 'area_3a', x: 1700, y: 650, berryId: 'es_abadi', respawnMinutes: 1440 },
    ],
  },
  area_3b: {
    id: 'area_3b',
    code: '3B',
    name: 'Area 3B · Pesisir Palung Dimensi',
    subtitle: 'Samudera Biru Tua & Lubang Dimensi (Rekomendasi Lv. 30–70)',
    bgPath: '',
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    portals: [
      { id: 'p_3b_to_3a', x: 75, y: 672, radius: 48, targetArea: 'area_3a', targetX: 2200, targetY: 672, label: 'Area 3A · Pantai & Pelabuhan', directionHint: 'Barat' },
      { id: 'p_3b_to_2f', x: 1200, y: 60, radius: 48, targetArea: 'area_2f', targetX: 1200, targetY: 1290, label: 'Area 2F · Padang Rumput Timur', directionHint: 'Utara' },
    ],
    signposts: [
      { id: 'sp_3b_dock', x: 902, y: 1095, title: 'Dermaga Selatan Area 3B', subtitle: 'Pelayaran Kapal ke Pulau Area 3C · 5.000 Koin sekali jalan' },
    ],
    roadMarkings: [],
    spawns: [
      { spawnId: 'sp_3b_manaphy', speciesId: 'manaphy', level: 30, patrolSpeed: 48, waypoints: [{ x: 260, y: 320 }, { x: 460, y: 320 }, { x: 460, y: 480 }, { x: 260, y: 480 }] },
      { spawnId: 'sp_3b_palkia', speciesId: 'palkia', level: 70, patrolSpeed: 48, waypoints: [{ x: 520, y: 840 }, { x: 820, y: 840 }, { x: 820, y: 1000 }, { x: 520, y: 1000 }] },
      { spawnId: 'sp_3b_yveltal', speciesId: 'yveltal', level: 70, patrolSpeed: 52, waypoints: [{ x: 1400, y: 800 }, { x: 1650, y: 800 }, { x: 1650, y: 940 }, { x: 1400, y: 940 }] },
    ],
    forageNodes: [
      { id: 'fn_3b_1', areaId: 'area_3b', x: 850, y: 550, berryId: 'es_abadi', respawnMinutes: 1440 },
      { id: 'fn_3b_2', areaId: 'area_3b', x: 1650, y: 750, berryId: 'es_abadi', respawnMinutes: 1440 },
    ],
  },
  area_3c: {
    id: 'area_3c',
    code: '3C',
    name: 'Area 3C · Pulau Menara Samudera',
    subtitle: 'Pulau Terpisah Akses Kapal 5.000 Koin (Habitat Kleavor, Shaymin, Buzzwole, Zygarde, Solgaleo & Giratina)',
    bgPath: '',
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT * 2,
    portals: [],
    signposts: [
      { id: 'sp_3c_dock', x: 356, y: 1264, title: 'Dermaga Pulau Area 3C', subtitle: 'Kapal penyeberangan kembali ke Area 3B · 5.000 Koin' },
      { id: 'sp_3c_tower', x: 1044, y: 1445, title: 'Menara Tengah Pulau 3C', subtitle: 'Landmark menara pencakar langit di pusat pulau terpencil' },
    ],
    roadMarkings: [],
    spawns: [
      { spawnId: 'sp_3c_cleavor', speciesId: 'cleavor', level: 40, patrolSpeed: 50, waypoints: [{ x: 540, y: 580 }, { x: 820, y: 580 }, { x: 820, y: 740 }, { x: 540, y: 740 }] },
      { spawnId: 'sp_3c_shaymin', speciesId: 'shaymin', level: 50, patrolSpeed: 48, waypoints: [{ x: 540, y: 1860 }, { x: 840, y: 1860 }, { x: 840, y: 2040 }, { x: 540, y: 2040 }] },
      { spawnId: 'sp_3c_buzzwole', speciesId: 'buzzwole', level: 50, patrolSpeed: 50, waypoints: [{ x: 1520, y: 580 }, { x: 1820, y: 580 }, { x: 1820, y: 740 }, { x: 1520, y: 740 }] },
      { spawnId: 'sp_3c_zygarde', speciesId: 'zygarde', level: 60, patrolSpeed: 48, waypoints: [{ x: 1040, y: 1860 }, { x: 1360, y: 1860 }, { x: 1360, y: 2040 }, { x: 1040, y: 2040 }] },
      { spawnId: 'sp_3c_solgaleo', speciesId: 'solgaleo', level: 70, patrolSpeed: 52, waypoints: [{ x: 1580, y: 1240 }, { x: 1880, y: 1240 }, { x: 1880, y: 1460 }, { x: 1580, y: 1460 }] },
      { spawnId: 'sp_3c_giratina', speciesId: 'giratina', level: 70, patrolSpeed: 48, waypoints: [{ x: 1520, y: 1860 }, { x: 1820, y: 1860 }, { x: 1820, y: 2040 }, { x: 1520, y: 2040 }] },
    ],
    forageNodes: [
      { id: 'fn_3c_1', areaId: 'area_3c', x: 470, y: 1120, berryId: 'es_abadi', respawnMinutes: 1440 },
      { id: 'fn_3c_2', areaId: 'area_3c', x: 1930, y: 1560, berryId: 'sitrus', respawnMinutes: 1440 },
    ],
  },
  area_3d: {
    id: 'area_3d',
    code: '3D',
    name: 'Area 3D · Tanjung Bukit & Samudera',
    subtitle: '1/4 Daratan Bukit & 3/4 Lautan Samudera · Habitat Kyogre (Lv. 70)',
    bgPath: '',
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT * 2,
    portals: [
      { id: 'p_3d_to_3a', x: 2325, y: 672, radius: 48, targetArea: 'area_3a', targetX: 185, targetY: 672, label: 'Area 3A · Pantai & Pelabuhan', directionHint: 'Timur' },
      { id: 'p_3d_to_underwater', x: 1470, y: 1195, radius: 50, targetArea: 'area_underwater', targetX: 255, targetY: 675, label: 'Dunia Bawah Laut', directionHint: 'Selatan' },
    ],
    signposts: [
      { id: 'sp_3d_tunnel', x: 1615, y: 1155, title: 'Terowongan Bawah Laut', subtitle: 'Gerbang selam menuju scene Dunia Bawah Laut' },
      { id: 'sp_3d_ocean', x: 420, y: 780, title: 'Samudera Lepas Area 3D', subtitle: 'Wilayah perairan luas tempat Primal Kyogre berpatroli' },
    ],
    roadMarkings: [],
    spawns: [
      { spawnId: 'sp_3d_kyogre', speciesId: 'kyogre', level: 70, patrolSpeed: 48, waypoints: [{ x: 420, y: 720 }, { x: 760, y: 720 }, { x: 760, y: 960 }, { x: 420, y: 960 }] },
    ],
    forageNodes: [],
  },
  area_underwater: {
    id: 'area_underwater',
    code: 'BL',
    name: 'Dunia Bawah Laut',
    subtitle: 'Ekspedisi Dasar Samudera · Habitat Eternatus (Lv. 70)',
    bgPath: '',
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    portals: [
      { id: 'p_underwater_to_3d', x: 128, y: 675, radius: 52, targetArea: 'area_3d', targetX: 1605, targetY: 1215, label: 'Area 3D · Tanjung Bukit & Samudera', directionHint: 'Barat' },
    ],
    signposts: [
      { id: 'sp_uw_exit', x: 230, y: 585, title: 'Terowongan Kembali ke Permukaan', subtitle: 'Naik kembali ke ujung tebing tanjung Area 3D' },
      { id: 'sp_uw_sanctum', x: 1200, y: 625, title: 'Reruntuhan Dasar Samudera', subtitle: 'Alun-alun bawah laut tempat berpatrolinya Eternatus' },
    ],
    roadMarkings: [],
    spawns: [
      { spawnId: 'sp_uw_eternatus', speciesId: 'eternatus', level: 70, patrolSpeed: 52, waypoints: [{ x: 1090, y: 580 }, { x: 1310, y: 580 }, { x: 1310, y: 760 }, { x: 1090, y: 760 }] },
    ],
    forageNodes: [],
  },
  area_4a: {
    id: 'area_4a',
    code: '4A',
    name: 'Area 4A · Jalan Raya Barat I',
    subtitle: 'Jalur Jalan Aspal Lurus Berpaving (Rekomendasi Lv. 30–70)',
    bgPath: '',
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    portals: [
      { id: 'p_4a_to_1', x: 2320, y: 579, radius: 48, targetArea: 'area_1', targetX: 190, targetY: 579, label: 'Area 1A · Kota Pasar', directionHint: 'Timur' },
      { id: 'p_4a_to_4b', x: 75, y: 579, radius: 48, targetArea: 'area_4b', targetX: 2200, targetY: 579, label: 'Area 4B · Jalan Raya Barat II', directionHint: 'Barat' },
      { id: 'p_4a_to_4d', x: 1200, y: 1279, radius: 48, targetArea: 'area_4d', targetX: 4278, targetY: 205, label: 'Area 4D · Kawasan Aspal Luas (Timur)', directionHint: 'Selatan' },
    ],
    signposts: [],
    roadMarkings: [],
    spawns: [
      { spawnId: 'sp_4a_gengar', speciesId: 'gengar', level: 30, patrolSpeed: 50, waypoints: [{ x: 600, y: 340 }, { x: 880, y: 340 }, { x: 880, y: 470 }, { x: 600, y: 470 }] },
      { spawnId: 'sp_4a_lapras', speciesId: 'lapras', level: 40, patrolSpeed: 42, waypoints: [{ x: 1450, y: 800 }, { x: 1750, y: 800 }, { x: 1750, y: 940 }, { x: 1450, y: 940 }] },
      { spawnId: 'sp_4a_lunala', speciesId: 'lunala', level: 70, patrolSpeed: 50, waypoints: [{ x: 1000, y: 340 }, { x: 1280, y: 340 }, { x: 1280, y: 470 }, { x: 1000, y: 470 }] },
      { spawnId: 'sp_4a_baxcalibur', speciesId: 'baxcalibur', level: 70, patrolSpeed: 50, waypoints: [{ x: 1380, y: 160 }, { x: 1600, y: 160 }, { x: 1600, y: 260 }, { x: 1380, y: 260 }] },
      { spawnId: 'sp_4a_xerneas', speciesId: 'xerneas', level: 70, patrolSpeed: 50, waypoints: [{ x: 400, y: 700 }, { x: 650, y: 700 }, { x: 650, y: 840 }, { x: 400, y: 840 }] },
      { spawnId: 'sp_4a_suicune', speciesId: 'suicune', level: 60, patrolSpeed: 48, waypoints: [{ x: 1200, y: 700 }, { x: 1450, y: 700 }, { x: 1450, y: 840 }, { x: 1200, y: 840 }] },
    ],
    forageNodes: [],
  },
  area_4b: {
    id: 'area_4b',
    code: '4B',
    name: 'Area 4B · Jalan Raya Barat II',
    subtitle: 'Jalur Jalan Aspal Menuju Markas Tim Rocket (Rekomendasi Lv. 30–70)',
    bgPath: '',
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    portals: [
      { id: 'p_4b_to_4a', x: 2320, y: 579, radius: 48, targetArea: 'area_4a', targetX: 190, targetY: 579, label: 'Area 4A · Jalan Raya Barat I', directionHint: 'Timur' },
      { id: 'p_4b_to_4c', x: 75, y: 579, radius: 48, targetArea: 'area_4c', targetX: 2200, targetY: 579, label: 'Area 4C · Markas Tim Rocket', directionHint: 'Barat' },
      { id: 'p_4b_to_4d', x: 1200, y: 1279, radius: 48, targetArea: 'area_4d', targetX: 2400, targetY: 205, label: 'Area 4D · Kawasan Aspal Luas (Tengah)', directionHint: 'Selatan' },
    ],
    signposts: [],
    roadMarkings: [],
    spawns: [
      { spawnId: 'sp_4b_articuno', speciesId: 'articuno', level: 50, patrolSpeed: 50, waypoints: [{ x: 550, y: 350 }, { x: 850, y: 350 }, { x: 850, y: 490 }, { x: 550, y: 490 }] },
      { spawnId: 'sp_4b_metagross', speciesId: 'metagross', level: 50, patrolSpeed: 46, waypoints: [{ x: 1450, y: 800 }, { x: 1750, y: 800 }, { x: 1750, y: 950 }, { x: 1450, y: 950 }] },
      { spawnId: 'sp_4b_kyurem', speciesId: 'kyurem', level: 70, patrolSpeed: 48, waypoints: [{ x: 950, y: 500 }, { x: 1250, y: 500 }, { x: 1250, y: 640 }, { x: 950, y: 640 }] },
      { spawnId: 'sp_4b_glastrier', speciesId: 'glastrier', level: 50, patrolSpeed: 48, waypoints: [{ x: 1380, y: 160 }, { x: 1600, y: 160 }, { x: 1600, y: 260 }, { x: 1380, y: 260 }] },
      { spawnId: 'sp_4b_mew', speciesId: 'mew', level: 60, patrolSpeed: 48, waypoints: [{ x: 1125, y: 545 }, { x: 1350, y: 545 }, { x: 1350, y: 680 }, { x: 1125, y: 680 }] },
      { spawnId: 'sp_4b_entei', speciesId: 'entei', level: 60, patrolSpeed: 50, waypoints: [{ x: 400, y: 400 }, { x: 650, y: 400 }, { x: 650, y: 540 }, { x: 400, y: 540 }] },
      { spawnId: 'sp_4b_alakazam', speciesId: 'alakazam', level: 50, patrolSpeed: 50, waypoints: [{ x: 500, y: 820 }, { x: 760, y: 820 }, { x: 760, y: 960 }, { x: 500, y: 960 }] },
    ],
    forageNodes: [],
  },
  area_4c: {
    id: 'area_4c',
    code: '4C',
    name: 'Area 4C · Markas Tim Rocket',
    subtitle: 'Stadion Besar Markas Tim Rocket (Rekomendasi Lv. 30–70)',
    bgPath: '',
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    portals: [
      { id: 'p_4c_to_4b', x: 2320, y: 579, radius: 48, targetArea: 'area_4b', targetX: 190, targetY: 579, label: 'Area 4B · Jalan Raya Barat II', directionHint: 'Timur' },
      { id: 'p_4c_to_4d', x: 1200, y: 1279, radius: 48, targetArea: 'area_4d', targetX: 222, targetY: 205, label: 'Area 4D · Kawasan Aspal Luas (Barat)', directionHint: 'Selatan' },
    ],
    signposts: [],
    roadMarkings: [],
    spawns: [
      { spawnId: 'sp_4c_mr_mime', speciesId: 'mr_mime', level: 30, patrolSpeed: 46, waypoints: [{ x: 480, y: 200 }, { x: 700, y: 200 }, { x: 700, y: 300 }, { x: 480, y: 300 }] },
      { spawnId: 'sp_4c_mr_rime', speciesId: 'mr_rime', level: 40, patrolSpeed: 48, waypoints: [{ x: 1320, y: 200 }, { x: 1540, y: 200 }, { x: 1540, y: 300 }, { x: 1320, y: 300 }] },
      { spawnId: 'sp_4c_scizor', speciesId: 'scizor', level: 40, patrolSpeed: 52, waypoints: [{ x: 1020, y: 160 }, { x: 1240, y: 160 }, { x: 1240, y: 260 }, { x: 1020, y: 260 }] },
      { spawnId: 'sp_4c_magearna', speciesId: 'magearna', level: 60, patrolSpeed: 48, waypoints: [{ x: 1050, y: 890 }, { x: 1350, y: 890 }, { x: 1350, y: 1010 }, { x: 1050, y: 1010 }] },
      { spawnId: 'sp_4c_cresselia', speciesId: 'cresselia', level: 60, patrolSpeed: 48, waypoints: [{ x: 1650, y: 890 }, { x: 1950, y: 890 }, { x: 1950, y: 1010 }, { x: 1650, y: 1010 }] },
    ],
    forageNodes: [
      { id: 'fn_4c_1', areaId: 'area_4c', x: 650, y: 450, berryId: 'es_abadi', respawnMinutes: 1440 },
      { id: 'fn_4c_2', areaId: 'area_4c', x: 1750, y: 450, berryId: 'es_abadi', respawnMinutes: 1440 },
    ],
  },
  area_4d: {
    id: 'area_4d',
    code: '4D',
    name: 'Area 4D · Kawasan Aspal Luas',
    subtitle: 'Kawasan Terbuka Beraspal, Rumput Liar & Bebatuan Kota (Rekomendasi Lv. 30–70)',
    bgPath: '',
    width: WORLD_WIDTH * 2,
    height: WORLD_HEIGHT,
    portals: [
      { id: 'p_4d_to_4c', x: 222, y: 75, radius: 48, targetArea: 'area_4c', targetX: 1200, targetY: 1175, label: 'Area 4C · Markas Tim Rocket', directionHint: 'Utara' },
      { id: 'p_4d_to_4b', x: 2400, y: 75, radius: 48, targetArea: 'area_4b', targetX: 1200, targetY: 1175, label: 'Area 4B · Jalan Raya Barat II', directionHint: 'Utara' },
      { id: 'p_4d_to_4a', x: 4278, y: 75, radius: 48, targetArea: 'area_4a', targetX: 1200, targetY: 1175, label: 'Area 4A · Jalan Raya Barat I', directionHint: 'Utara' },
    ],
    signposts: [],
    roadMarkings: [],
    spawns: [
      { spawnId: 'sp_4d_meowth', speciesId: 'meowth', level: 30, patrolSpeed: 46, waypoints: [{ x: 450, y: 350 }, { x: 700, y: 350 }, { x: 700, y: 480 }, { x: 450, y: 480 }] },
      { spawnId: 'sp_4d_arbok', speciesId: 'arbok', level: 40, patrolSpeed: 46, waypoints: [{ x: 2450, y: 350 }, { x: 2700, y: 350 }, { x: 2700, y: 480 }, { x: 2450, y: 480 }] },
      { spawnId: 'sp_4d_weezing', speciesId: 'weezing', level: 40, patrolSpeed: 44, waypoints: [{ x: 3150, y: 350 }, { x: 3400, y: 350 }, { x: 3400, y: 480 }, { x: 3150, y: 480 }] },
      { spawnId: 'sp_4d_darkrai', speciesId: 'darkrai', level: 50, patrolSpeed: 50, waypoints: [{ x: 3850, y: 350 }, { x: 4100, y: 350 }, { x: 4100, y: 480 }, { x: 3850, y: 480 }] },
      { spawnId: 'sp_4d_garchomp', speciesId: 'garchomp', level: 70, patrolSpeed: 52, waypoints: [{ x: 3850, y: 660 }, { x: 4150, y: 660 }, { x: 4150, y: 800 }, { x: 3850, y: 800 }] },
      { spawnId: 'sp_4d_genesect', speciesId: 'genesect', level: 60, patrolSpeed: 54, waypoints: [{ x: 1200, y: 960 }, { x: 1550, y: 960 }, { x: 1550, y: 1120 }, { x: 1200, y: 1120 }] },
      { spawnId: 'sp_4d_mewtwo', speciesId: 'mewtwo', level: 70, patrolSpeed: 52, waypoints: [{ x: 2950, y: 960 }, { x: 3300, y: 960 }, { x: 3300, y: 1120 }, { x: 2950, y: 1120 }] },
      { spawnId: 'sp_4d_marshadow', speciesId: 'marshadow', level: 70, patrolSpeed: 52, waypoints: [{ x: 1850, y: 660 }, { x: 2150, y: 660 }, { x: 2150, y: 800 }, { x: 1850, y: 800 }] },
    ],
    forageNodes: [],
  },
};

export const AREAS: Record<AreaId, AreaDef> & AreaDef[] = Object.assign(Object.values(areasRecord) as AreaDef[], areasRecord);

export const POKEMON_SPECIES: Record<string, PokemonSpecies> = {
  pikachu: {
    id: 'pikachu',
    dexNumber: 25,
    name: 'Pikachu',
    category: 'basic',
    types: ['Listrik'],
    spritePath: '/assets/aistudio/pikachu_759ceafd.png',
    spriteSize: 64,
    baseHp: 135,
    baseAtk: 64,
    baseDef: 52,
    baseSpd: 102,
    catchRate: 0.45,
    baseExpYield: 112,
    coinReward: 80,
    habitatArea: 'area_0',
    recommendedLevel: 30,
    moves: [
      { id: 'thunderbolt', name: 'Thunderbolt', type: 'Listrik', power: 90, accuracy: 100, description: 'A strong electrical strike that may paralyze the target.' },
      { id: 'quick_attack', name: 'Quick Attack', type: 'Normal', power: 40, accuracy: 100, description: 'Lashes out at the target with unrelenting speed.' },
      { id: 'iron_tail', name: 'Iron Tail', type: 'Baja', power: 100, accuracy: 75, description: 'Swings a steel-hard tail to smash the foe.' },
      { id: 'thunder', name: 'Thunder', type: 'Listrik', power: 110, accuracy: 70, description: 'A wicked thunderbolt is dropped on the target.' },
    ],
    description: 'Pokémon tikus listrik yang lincah dan populer.',
  },
  meowth: {
    id: 'meowth',
    dexNumber: 52,
    name: 'Meowth',
    category: 'basic',
    types: ['Normal'],
    spritePath: '/assets/aistudio/Mewth_893353ba.png',
    spriteSize: 64,
    baseHp: 140,
    baseAtk: 52,
    baseDef: 44,
    baseSpd: 100,
    catchRate: 0.50,
    baseExpYield: 98,
    coinReward: 120,
    habitatArea: 'area_4d',
    recommendedLevel: 30,
    moves: [
      { id: 'scratch', name: 'Scratch', type: 'Normal', power: 40, accuracy: 100, description: 'Hard, sharp claws rake the target.' },
      { id: 'pay_day', name: 'Pay Day', type: 'Normal', power: 40, accuracy: 100, description: 'Numerous coins are hurled at the foe.' },
      { id: 'bite', name: 'Bite', type: 'Normal', power: 60, accuracy: 100, description: 'A vicious bite with sharp fangs.' },
      { id: 'fury_swipes', name: 'Fury Swipes', type: 'Normal', power: 18, accuracy: 80, description: 'Rakes the target with sharp claws 2 to 5 times.' },
    ],
    description: 'Suka mengumpulkan koin berkilau di malam hari.',
  },
  celebi: {
    id: 'celebi',
    dexNumber: 251,
    name: 'Celebi',
    category: 'basic',
    types: ['Psikis', 'Rumput'],
    spritePath: '/assets/aistudio/celebi_31384fd4.png',
    spriteSize: 64,
    baseHp: 185,
    baseAtk: 102,
    baseDef: 104,
    baseSpd: 102,
    catchRate: 0.35,
    baseExpYield: 140,
    coinReward: 150,
    habitatArea: 'area_0',
    recommendedLevel: 40,
    moves: [
      { id: 'psychic', name: 'Psychic', type: 'Psikis', power: 90, accuracy: 100, description: 'The target is hit by a strong telekinetic force.' },
      { id: 'giga_drain', name: 'Giga Drain', type: 'Rumput', power: 75, accuracy: 100, description: 'A nutrient-draining attack.' },
      { id: 'future_sight', name: 'Future Sight', type: 'Psikis', power: 120, accuracy: 100, description: 'Captured energy is released two turns later.' },
      { id: 'leaf_storm', name: 'Leaf Storm', type: 'Rumput', power: 130, accuracy: 90, description: 'Whip-like gusts of sharp leaves.' },
    ],
    description: 'Penjaga hutan yang mampu menjelajah lintasan waktu.',
  },
  victini: {
    id: 'victini',
    dexNumber: 494,
    name: 'Victini',
    category: 'basic',
    types: ['Psikis', 'Api'],
    spritePath: '/assets/aistudio/victini_67cbd0d9.png',
    spriteSize: 64,
    baseHp: 182,
    baseAtk: 108,
    baseDef: 99,
    baseSpd: 104,
    catchRate: 0.35,
    baseExpYield: 145,
    coinReward: 160,
    habitatArea: 'area_2b',
    recommendedLevel: 30,
    moves: [
      { id: 'v_create', name: 'V-create', type: 'Api', power: 180, accuracy: 95, description: 'Emitting fierce flames, the user hurls its body at the target.' },
      { id: 'psychic', name: 'Psychic', type: 'Psikis', power: 90, accuracy: 100, description: 'Strong telekinetic blast.' },
      { id: 'fusion_flare', name: 'Fusion Flare', type: 'Api', power: 100, accuracy: 100, description: 'Envelops the target in a massive pillar of fire.' },
      { id: 'searing_shot', name: 'Searing Shot', type: 'Api', power: 100, accuracy: 100, description: 'Scorches the target with intense fire.' },
    ],
    description: 'Konon membawa kemenangan mutlak bagi pelatihnya.',
  },
  manaphy: {
    id: 'manaphy',
    dexNumber: 490,
    name: 'Manaphy',
    category: 'basic',
    types: ['Air'],
    spritePath: '/assets/aistudio/Manaphy_6329b525.png',
    spriteSize: 64,
    baseHp: 185,
    baseAtk: 102,
    baseDef: 104,
    baseSpd: 102,
    catchRate: 0.35,
    baseExpYield: 140,
    coinReward: 150,
    habitatArea: 'area_3b',
    recommendedLevel: 30,
    moves: [
      { id: 'surf', name: 'Surf', type: 'Air', power: 90, accuracy: 100, description: 'It swamps the area around the user with a giant wave.' },
      { id: 'ice_beam', name: 'Ice Beam', type: 'Es', power: 90, accuracy: 100, description: 'A frigid beam of energy freezes the foe.' },
      { id: 'heart_swap', name: 'Heart Swap', type: 'Psikis', power: 80, accuracy: 100, description: 'Employs a mystic power to switch changes.' },
      { id: 'hydro_pump', name: 'Hydro Pump', type: 'Air', power: 110, accuracy: 80, description: 'The target is blasted by water under high pressure.' },
    ],
    description: 'Pangeran samudra yang terlahir di dasar laut dingin.',
  },
  venusaur: {
    id: 'venusaur',
    dexNumber: 3,
    name: 'Venusaur',
    category: 'basic',
    types: ['Rumput', 'Racun'],
    spritePath: '/assets/aistudio/venusaur_106d0040.png',
    spriteSize: 72,
    baseHp: 180,
    baseAtk: 112,
    baseDef: 106,
    baseSpd: 92,
    catchRate: 0.30,
    baseExpYield: 200,
    coinReward: 200,
    habitatArea: 'area_1',
    recommendedLevel: 60,
    moves: [
      { id: 'solar_beam', name: 'Solar Beam', type: 'Rumput', power: 120, accuracy: 100, description: 'A two-turn attack absorbing light and releasing a beam.' },
      { id: 'sludge_bomb', name: 'Sludge Bomb', type: 'Racun', power: 90, accuracy: 100, description: 'Unwholesome sludge is hurled at the target.' },
      { id: 'giga_drain', name: 'Giga Drain', type: 'Rumput', power: 75, accuracy: 100, description: 'Drains energy while inflicting damage.' },
      { id: 'earthquake', name: 'Earthquake', type: 'Tanah', power: 100, accuracy: 100, description: 'A violent tremor shakes the earth.' },
    ],
    description: 'Bunga besar di punggungnya menyerap energi matahari.',
  },
  charizard: {
    id: 'charizard',
    dexNumber: 6,
    name: 'Charizard',
    category: 'median',
    types: ['Api', 'Terbang'],
    spritePath: '/assets/aistudio/charizard_b6d5b8ee.png',
    spriteSize: 72,
    baseHp: 178,
    baseAtk: 120,
    baseDef: 92,
    baseSpd: 112,
    catchRate: 0.30,
    baseExpYield: 240,
    coinReward: 250,
    habitatArea: 'area_1',
    recommendedLevel: 70,
    moves: [
      { id: 'flamethrower', name: 'Flamethrower', type: 'Api', power: 90, accuracy: 100, description: 'A fierce blast of fire that scorches the foe.' },
      { id: 'dragon_claw', name: 'Dragon Claw', type: 'Naga', power: 80, accuracy: 100, description: 'Slashes the target with sharp, huge claws.' },
      { id: 'air_slash', name: 'Air Slash', type: 'Terbang', power: 75, accuracy: 95, description: 'Attacks with a blade of air that may cause flinching.' },
      { id: 'fire_blast', name: 'Fire Blast', type: 'Api', power: 110, accuracy: 85, description: 'The target is engulfed in an intense blast of fire.' },
    ],
    description: 'Menyemburkan api yang sanggup melelehkan batu karang.',
  },
  blastoise: {
    id: 'blastoise',
    dexNumber: 9,
    name: 'Blastoise',
    category: 'basic',
    types: ['Air'],
    spritePath: '/assets/aistudio/blastoise_764045ff.png',
    spriteSize: 72,
    baseHp: 179,
    baseAtk: 100,
    baseDef: 118,
    baseSpd: 90,
    catchRate: 0.30,
    baseExpYield: 210,
    coinReward: 220,
    habitatArea: 'area_3a',
    recommendedLevel: 60,
    moves: [
      { id: 'hydro_pump', name: 'Hydro Pump', type: 'Air', power: 110, accuracy: 80, description: 'High-pressure water blast.' },
      { id: 'surf', name: 'Surf', type: 'Air', power: 90, accuracy: 100, description: 'Giant tidal wave.' },
      { id: 'ice_beam', name: 'Ice Beam', type: 'Es', power: 90, accuracy: 100, description: 'Frigid beam of ice.' },
      { id: 'flash_cannon', name: 'Flash Cannon', type: 'Baja', power: 80, accuracy: 100, description: 'Fires a concentrated burst of light energy.' },
    ],
    description: 'Meriam air di tempurungnya menembakkan peluru air bertekanan tinggi.',
  },
  gardevoir: {
    id: 'gardevoir',
    dexNumber: 282,
    name: 'Gardevoir',
    category: 'basic',
    types: ['Psikis', 'Normal'],
    spritePath: '/assets/aistudio/gardevoir_a9540ba0.png',
    spriteSize: 68,
    baseHp: 168,
    baseAtk: 132,
    baseDef: 102,
    baseSpd: 90,
    catchRate: 0.28,
    baseExpYield: 233,
    coinReward: 240,
    habitatArea: 'area_1b',
    recommendedLevel: 40,
    moves: [
      { id: 'psychic', name: 'Psychic', type: 'Psikis', power: 90, accuracy: 100, description: 'Strong telekinetic blast.' },
      { id: 'moonblast', name: 'Moonblast', type: 'Normal', power: 95, accuracy: 100, description: 'Borrowing the power of the moon, attacks the target.' },
      { id: 'shadow_ball', name: 'Shadow Ball', type: 'Hantu', power: 80, accuracy: 100, description: 'Hurls a blob of dark energy.' },
      { id: 'calm_mind', name: 'Calm Mind', type: 'Psikis', power: 70, accuracy: 100, description: 'Raises focus and mental fortitude.' },
    ],
    description: 'Akan mempertaruhkan nyawanya demi melindungi pelatih yang dipercayainya.',
  },
  gallade: {
    id: 'gallade',
    dexNumber: 475,
    name: 'Gallade',
    category: 'basic',
    types: ['Psikis', 'Baja'],
    spritePath: '/assets/aistudio/gallade_520dff2f.png',
    spriteSize: 68,
    baseHp: 168,
    baseAtk: 132,
    baseDef: 102,
    baseSpd: 90,
    catchRate: 0.28,
    baseExpYield: 233,
    coinReward: 240,
    habitatArea: 'area_1b',
    recommendedLevel: 50,
    moves: [
      { id: 'close_combat', name: 'Close Combat', type: 'Normal', power: 120, accuracy: 100, description: 'The user fights the target up close without guarding.' },
      { id: 'psycho_cut', name: 'Psycho Cut', type: 'Psikis', power: 70, accuracy: 100, description: 'Tear the target with blades of psychic energy.' },
      { id: 'leaf_blade', name: 'Leaf Blade', type: 'Rumput', power: 90, accuracy: 100, description: 'Slashes the target with sharp leaves.' },
      { id: 'iron_head', name: 'Iron Head', type: 'Baja', power: 80, accuracy: 100, description: 'Slams the target with a hard steel-like head.' },
    ],
    description: 'Ahli pedang yang mengayunkan siku bilahnya bagai pedang katana.',
  },
  silvally: {
    id: 'silvally',
    dexNumber: 773,
    name: 'Silvally',
    category: 'median',
    types: ['Normal', 'Baja'],
    spritePath: '/assets/aistudio/silvally_750e0c1c.png',
    spriteSize: 72,
    baseHp: 195,
    baseAtk: 110,
    baseDef: 110,
    baseSpd: 110,
    catchRate: 0.25,
    baseExpYield: 240,
    coinReward: 250,
    habitatArea: 'area_1d',
    recommendedLevel: 60,
    moves: [
      { id: 'multi_attack', name: 'Multi-Attack', type: 'Normal', power: 120, accuracy: 100, description: 'An attack with the power of RKS system.' },
      { id: 'iron_head', name: 'Iron Head', type: 'Baja', power: 80, accuracy: 100, description: 'Steel-hard headbutt.' },
      { id: 'crunch', name: 'Crunch', type: 'Hantu', power: 80, accuracy: 100, description: 'Sharp fangs crush the target.' },
      { id: 'x_scissor', name: 'X-Scissor', type: 'Serangga', power: 80, accuracy: 100, description: 'Slashes the target with crossed scythes.' },
    ],
    description: 'Diciptakan untuk menandingi kekuatan Pokémon legendaris kuno.',
  },
  steelix: {
    id: 'steelix',
    dexNumber: 208,
    name: 'Steelix',
    category: 'basic',
    types: ['Baja', 'Tanah'],
    spritePath: '/assets/aistudio/steelix_cd82cb87.png',
    spriteSize: 76,
    baseHp: 175,
    baseAtk: 96,
    baseDef: 168,
    baseSpd: 36,
    catchRate: 0.30,
    baseExpYield: 185,
    coinReward: 190,
    habitatArea: 'area_2c',
    recommendedLevel: 30,
    moves: [
      { id: 'iron_tail', name: 'Iron Tail', type: 'Baja', power: 100, accuracy: 75, description: 'Steel-hard heavy tail swing.' },
      { id: 'earthquake', name: 'Earthquake', type: 'Tanah', power: 100, accuracy: 100, description: 'Violent ground tremor.' },
      { id: 'rock_slide', name: 'Rock Slide', type: 'Tanah', power: 75, accuracy: 90, description: 'Large boulders are hurled at the target.' },
      { id: 'crunch', name: 'Crunch', type: 'Hantu', power: 80, accuracy: 100, description: 'Vicious jaw bite.' },
    ],
    description: 'Tubuhnya yang mengeras akibat tekanan bumi lebih keras dari intan.',
  },
  starmie: {
    id: 'starmie',
    dexNumber: 121,
    name: 'Starmie',
    category: 'basic',
    types: ['Air', 'Psikis'],
    spritePath: '/assets/aistudio/starmie_4e9cebb6.png',
    spriteSize: 64,
    baseHp: 160,
    baseAtk: 110,
    baseDef: 96,
    baseSpd: 126,
    catchRate: 0.35,
    baseExpYield: 180,
    coinReward: 175,
    habitatArea: 'area_3a',
    recommendedLevel: 40,
    moves: [
      { id: 'surf', name: 'Surf', type: 'Air', power: 90, accuracy: 100, description: 'Tidal wave assault.' },
      { id: 'psychic', name: 'Psychic', type: 'Psikis', power: 90, accuracy: 100, description: 'Telekinetic energy pulse.' },
      { id: 'ice_beam', name: 'Ice Beam', type: 'Es', power: 90, accuracy: 100, description: 'Freezing beam.' },
      { id: 'thunderbolt', name: 'Thunderbolt', type: 'Listrik', power: 90, accuracy: 100, description: 'Electric shock.' },
    ],
    description: 'Inti di tengah tubuhnya bersinar dalam tujuh warna pelangi.',
  },
  raikou: {
    id: 'raikou',
    dexNumber: 243,
    name: 'Raikou',
    category: 'median',
    types: ['Listrik'],
    spritePath: '/assets/aistudio/raikou_3d7d4b16.png',
    spriteSize: 72,
    baseHp: 192,
    baseAtk: 124,
    baseDef: 98,
    baseSpd: 126,
    catchRate: 0.20,
    baseExpYield: 260,
    coinReward: 280,
    habitatArea: 'area_1b',
    recommendedLevel: 60,
    moves: [
      { id: 'thunderbolt', name: 'Thunderbolt', type: 'Listrik', power: 90, accuracy: 100, description: 'Strong electrical strike.' },
      { id: 'thunder', name: 'Thunder', type: 'Listrik', power: 110, accuracy: 70, description: 'Massive lightning bolt.' },
      { id: 'shadow_ball', name: 'Shadow Ball', type: 'Hantu', power: 80, accuracy: 100, description: 'Dark energy orb.' },
      { id: 'volt_switch', name: 'Volt Switch', type: 'Listrik', power: 70, accuracy: 100, description: 'Fast electric attack.' },
    ],
    description: 'Mewujudkan kecepatan kilat dan auman guntur yang mengguncang bumi.',
  },
  entei: {
    id: 'entei',
    dexNumber: 244,
    name: 'Entei',
    category: 'median',
    types: ['Api'],
    spritePath: '/assets/aistudio/entei_b5e6bdd7.png',
    spriteSize: 72,
    baseHp: 215,
    baseAtk: 124,
    baseDef: 90,
    baseSpd: 112,
    catchRate: 0.20,
    baseExpYield: 260,
    coinReward: 280,
    habitatArea: 'area_4b',
    recommendedLevel: 70,
    moves: [
      { id: 'flamethrower', name: 'Flamethrower', type: 'Api', power: 90, accuracy: 100, description: 'Blazing fire stream.' },
      { id: 'sacred_fire', name: 'Sacred Fire', type: 'Api', power: 100, accuracy: 95, description: 'Mystical fiery explosion.' },
      { id: 'solar_beam', name: 'Solar Beam', type: 'Rumput', power: 120, accuracy: 100, description: 'Solar energy beam.' },
      { id: 'fire_blast', name: 'Fire Blast', type: 'Api', power: 110, accuracy: 85, description: 'Intense raging fire.' },
    ],
    description: 'Konon terlahir dari letusan gunung berapi yang dahsyat.',
  },
  suicune: {
    id: 'suicune',
    dexNumber: 245,
    name: 'Suicune',
    category: 'median',
    types: ['Air'],
    spritePath: '/assets/aistudio/suicune_e72657f3.png',
    spriteSize: 72,
    baseHp: 202,
    baseAtk: 102,
    baseDef: 134,
    baseSpd: 98,
    catchRate: 0.20,
    baseExpYield: 260,
    coinReward: 280,
    habitatArea: 'area_4a',
    recommendedLevel: 70,
    moves: [
      { id: 'surf', name: 'Surf', type: 'Air', power: 90, accuracy: 100, description: 'Massive wave.' },
      { id: 'hydro_pump', name: 'Hydro Pump', type: 'Air', power: 110, accuracy: 80, description: 'High-pressure water.' },
      { id: 'ice_beam', name: 'Ice Beam', type: 'Es', power: 90, accuracy: 100, description: 'Freezing ray.' },
      { id: 'aurora_beam', name: 'Aurora Beam', type: 'Es', power: 65, accuracy: 100, description: 'Rainbow colored chilly ray.' },
    ],
    description: 'Dapat memurnikan air kotor seketika saat menjejakkan kakinya.',
  },
  latias: {
    id: 'latias',
    dexNumber: 380,
    name: 'Latias',
    category: 'median',
    types: ['Naga', 'Psikis'],
    spritePath: '/assets/aistudio/latias_2c184ea3.png',
    spriteSize: 68,
    baseHp: 182,
    baseAtk: 120,
    baseDef: 126,
    baseSpd: 124,
    catchRate: 0.18,
    baseExpYield: 270,
    coinReward: 300,
    habitatArea: 'area_0',
    recommendedLevel: 50,
    moves: [
      { id: 'mist_ball', name: 'Mist Ball', type: 'Psikis', power: 70, accuracy: 100, description: 'A flurry of downy fluffy mist.' },
      { id: 'dragon_pulse', name: 'Dragon Pulse', type: 'Naga', power: 85, accuracy: 100, description: 'Shockwave of dragon energy.' },
      { id: 'psychic', name: 'Psychic', type: 'Psikis', power: 90, accuracy: 100, description: 'Telekinetic blast.' },
      { id: 'ice_beam', name: 'Ice Beam', type: 'Es', power: 90, accuracy: 100, description: 'Freezing beam.' },
    ],
    description: 'Sangat cerdas dan peka terhadap perasaan manusia.',
  },
  latios: {
    id: 'latios',
    dexNumber: 381,
    name: 'Latios',
    category: 'median',
    types: ['Naga', 'Psikis'],
    spritePath: '/assets/aistudio/latios_36410fb3.png',
    spriteSize: 68,
    baseHp: 182,
    baseAtk: 138,
    baseDef: 108,
    baseSpd: 124,
    catchRate: 0.18,
    baseExpYield: 270,
    coinReward: 300,
    habitatArea: 'area_0',
    recommendedLevel: 50,
    moves: [
      { id: 'luster_purge', name: 'Luster Purge', type: 'Psikis', power: 70, accuracy: 100, description: 'Flashes of brilliant light.' },
      { id: 'draco_meteor', name: 'Draco Meteor', type: 'Naga', power: 130, accuracy: 90, description: 'Comets rain down on the target.' },
      { id: 'psychic', name: 'Psychic', type: 'Psikis', power: 90, accuracy: 100, description: 'Telekinetic blast.' },
      { id: 'surf', name: 'Surf', type: 'Air', power: 90, accuracy: 100, description: 'Tidal wave.' },
    ],
    description: 'Mampu melipat sayapnya dan terbang lebih cepat dari jet tempur.',
  },
  zygarde: {
    id: 'zygarde',
    dexNumber: 718,
    name: 'Zygarde',
    category: 'median',
    types: ['Tanah', 'Naga'],
    spritePath: '/assets/aistudio/zygarde_1921a4fe.png',
    spriteSize: 72,
    baseHp: 208,
    baseAtk: 112,
    baseDef: 122,
    baseSpd: 108,
    catchRate: 0.18,
    baseExpYield: 280,
    coinReward: 320,
    habitatArea: 'area_3c',
    recommendedLevel: 60,
    moves: [
      { id: 'thousand_arrows', name: 'Thousand Arrows', type: 'Tanah', power: 90, accuracy: 100, description: 'Earthshaking arrows strike all foes.' },
      { id: 'thousand_waves', name: 'Thousand Waves', type: 'Tanah', power: 90, accuracy: 100, description: 'Geological waves trap the foe.' },
      { id: 'dragon_pulse', name: 'Dragon Pulse', type: 'Naga', power: 85, accuracy: 100, description: 'Dragon energy wave.' },
      { id: 'earthquake', name: 'Earthquake', type: 'Tanah', power: 100, accuracy: 100, description: 'Massive tremor.' },
    ],
    description: 'Menjaga keseimbangan ekosistem dan mengawasi kedamaian alam.',
  },
  articuno: {
    id: 'articuno',
    dexNumber: 144,
    name: 'Articuno',
    category: 'median',
    types: ['Es', 'Terbang'],
    spritePath: '/assets/aistudio/articuno_d85d2a2d.png',
    spriteSize: 72,
    baseHp: 192,
    baseAtk: 108,
    baseDef: 132,
    baseSpd: 100,
    catchRate: 0.16,
    baseExpYield: 275,
    coinReward: 320,
    habitatArea: 'area_4b',
    recommendedLevel: 30,
    moves: [
      { id: 'ice_beam', name: 'Ice Beam', type: 'Es', power: 90, accuracy: 100, description: 'Frigid freezing ray.' },
      { id: 'blizzard', name: 'Blizzard', type: 'Es', power: 110, accuracy: 70, description: 'Unrelenting freezing snowstorm.' },
      { id: 'air_slash', name: 'Air Slash', type: 'Terbang', power: 75, accuracy: 95, description: 'Sharp wind blades.' },
      { id: 'freeze_dry', name: 'Freeze-Dry', type: 'Es', power: 70, accuracy: 100, description: 'Super effective frost.' },
    ],
    description: 'Burung legendaris yang mengepakkan sayap pembeku udara.',
  },
  zapdos: {
    id: 'zapdos',
    dexNumber: 145,
    name: 'Zapdos',
    category: 'median',
    types: ['Listrik', 'Terbang'],
    spritePath: '/assets/aistudio/zapdos_6435d62a.png',
    spriteSize: 72,
    baseHp: 192,
    baseAtk: 132,
    baseDef: 100,
    baseSpd: 114,
    catchRate: 0.16,
    baseExpYield: 275,
    coinReward: 320,
    habitatArea: 'area_2d',
    recommendedLevel: 40,
    moves: [
      { id: 'thunderbolt', name: 'Thunderbolt', type: 'Listrik', power: 90, accuracy: 100, description: 'Strong lightning shock.' },
      { id: 'thunder', name: 'Thunder', type: 'Listrik', power: 110, accuracy: 70, description: 'Massive thunder strike.' },
      { id: 'drill_peck', name: 'Drill Peck', type: 'Terbang', power: 80, accuracy: 100, description: 'Spinning beak thrust.' },
      { id: 'heat_wave', name: 'Heat Wave', type: 'Api', power: 95, accuracy: 90, description: 'Exhales heated breath.' },
    ],
    description: 'Burung petir legendaris yang terbang di tengah badai petir.',
  },
  moltres: {
    id: 'moltres',
    dexNumber: 146,
    name: 'Moltres',
    category: 'median',
    types: ['Api', 'Terbang'],
    spritePath: '/assets/aistudio/moltress_f4d46f40.png',
    spriteSize: 72,
    baseHp: 192,
    baseAtk: 134,
    baseDef: 102,
    baseSpd: 104,
    catchRate: 0.16,
    baseExpYield: 275,
    coinReward: 320,
    habitatArea: 'area_2c',
    recommendedLevel: 50,
    moves: [
      { id: 'flamethrower', name: 'Flamethrower', type: 'Api', power: 90, accuracy: 100, description: 'Blazing stream of fire.' },
      { id: 'fire_blast', name: 'Fire Blast', type: 'Api', power: 110, accuracy: 85, description: 'Intense fire explosion.' },
      { id: 'air_slash', name: 'Air Slash', type: 'Terbang', power: 75, accuracy: 95, description: 'Sharp wind blade.' },
      { id: 'heat_wave', name: 'Heat Wave', type: 'Api', power: 95, accuracy: 90, description: 'Scorching hot wind.' },
    ],
    description: 'Burung api legendaris yang membawa hawa musim semi hangat.',
  },
  terapagos: {
    id: 'terapagos',
    dexNumber: 1024,
    name: 'Terapagos',
    category: 'median',
    types: ['Normal', 'Psikis'],
    spritePath: '/assets/aistudio/terapagos_bb3c2dc3.png',
    spriteSize: 72,
    baseHp: 198,
    baseAtk: 120,
    baseDef: 122,
    baseSpd: 94,
    catchRate: 0.15,
    baseExpYield: 270,
    coinReward: 300,
    habitatArea: 'area_1d',
    recommendedLevel: 40,
    moves: [
      { id: 'terastal_storm', name: 'Terastal Storm', type: 'Normal', power: 100, accuracy: 100, description: 'Prismatic crystal storm.' },
      { id: 'ancient_power', name: 'Ancient Power', type: 'Psikis', power: 60, accuracy: 100, description: 'Primitive primordial force.' },
      { id: 'earth_power', name: 'Earth Power', type: 'Tanah', power: 90, accuracy: 100, description: 'Eruptive geothermal power.' },
      { id: 'psychic', name: 'Psychic', type: 'Psikis', power: 90, accuracy: 100, description: 'Telekinetic blast.' },
    ],
    description: 'Kura-kura purba yang menyimpan kilau kristal Terastal abadi.',
  },
  kyogre: {
    id: 'kyogre',
    dexNumber: 382,
    name: 'Kyogre',
    category: 'strong',
    types: ['Air'],
    spritePath: '/assets/aistudio/Kyogre_e13953ab.png',
    spriteSize: 76,
    baseHp: 204,
    baseAtk: 159,
    baseDef: 133,
    baseSpd: 104,
    catchRate: 0.14,
    baseExpYield: 320,
    coinReward: 380,
    habitatArea: 'area_3d',
    recommendedLevel: 70,
    moves: [
      { id: 'origin_pulse', name: 'Origin Pulse', type: 'Air', power: 110, accuracy: 85, description: 'Primal deep blue water beams.' },
      { id: 'surf', name: 'Surf', type: 'Air', power: 90, accuracy: 100, description: 'Massive tidal wave.' },
      { id: 'ice_beam', name: 'Ice Beam', type: 'Es', power: 90, accuracy: 100, description: 'Frigid freezing ray.' },
      { id: 'hydro_pump', name: 'Hydro Pump', type: 'Air', power: 110, accuracy: 80, description: 'Massive water blast.' },
    ],
    description: 'Penguasa lautan yang mampu menaikkan permukaan samudra.',
  },
  groudon: {
    id: 'groudon',
    dexNumber: 383,
    name: 'Groudon',
    category: 'strong',
    types: ['Tanah', 'Api'],
    spritePath: '/assets/aistudio/Groudon_89be5345.png',
    spriteSize: 76,
    baseHp: 204,
    baseAtk: 159,
    baseDef: 133,
    baseSpd: 104,
    catchRate: 0.14,
    baseExpYield: 320,
    coinReward: 380,
    habitatArea: 'area_2d',
    recommendedLevel: 70,
    moves: [
      { id: 'precipice_blades', name: 'Precipice Blades', type: 'Tanah', power: 120, accuracy: 85, description: 'Gigantic stone blades from the abyss.' },
      { id: 'earthquake', name: 'Earthquake', type: 'Tanah', power: 100, accuracy: 100, description: 'Violent ground tremor.' },
      { id: 'solar_beam', name: 'Solar Beam', type: 'Rumput', power: 120, accuracy: 100, description: 'Blazing solar beam.' },
      { id: 'fire_blast', name: 'Fire Blast', type: 'Api', power: 110, accuracy: 85, description: 'Intense magma fire.' },
    ],
    description: 'Penguasa daratan yang sanggup mengeringkan samudra dengan magma.',
  },
  golisopod: {
    id: 'golisopod',
    dexNumber: 768,
    name: 'Golisopod',
    category: 'basic',
    types: ['Serangga', 'Air'],
    spritePath: '/assets/aistudio/golisopod_f4d7c839.png',
    spriteSize: 72,
    baseHp: 175,
    baseAtk: 135,
    baseDef: 132,
    baseSpd: 48,
    catchRate: 0.25,
    baseExpYield: 240,
    coinReward: 260,
    habitatArea: 'area_1c',
    recommendedLevel: 60,
    moves: [
      { id: 'first_impression', name: 'First Impression', type: 'Serangga', power: 90, accuracy: 100, description: 'An attack starting with sudden swift impact.' },
      { id: 'liquidation', name: 'Liquidation', type: 'Air', power: 85, accuracy: 100, description: 'Smashes target with water.' },
      { id: 'x_scissor', name: 'X-Scissor', type: 'Serangga', power: 80, accuracy: 100, description: 'Crossed scythe slash.' },
      { id: 'shadow_claw', name: 'Shadow Claw', type: 'Hantu', power: 70, accuracy: 100, description: 'Dark shadowy slash.' },
    ],
    description: 'Berzirah baja berat dan menyabetkan cakar berkecepatan tinggi.',
  },
  rayquaza: {
    id: 'rayquaza',
    dexNumber: 384,
    name: 'Rayquaza',
    category: 'strong',
    types: ['Naga', 'Terbang'],
    spritePath: '/assets/aistudio/rayquaza_b40d6a2b.png',
    spriteSize: 78,
    baseHp: 210,
    baseAtk: 175,
    baseDef: 105,
    baseSpd: 112,
    catchRate: 0.12,
    baseExpYield: 340,
    coinReward: 420,
    habitatArea: 'area_2b',
    recommendedLevel: 70,
    moves: [
      { id: 'dragon_ascent', name: 'Dragon Ascent', type: 'Terbang', power: 120, accuracy: 100, description: 'Soaring emerald plunge from the skies.' },
      { id: 'outrage', name: 'Outrage', type: 'Naga', power: 120, accuracy: 100, description: 'Rampaging dragon fury.' },
      { id: 'extreme_speed', name: 'Extreme Speed', type: 'Normal', power: 80, accuracy: 100, description: 'Extreme lightning-fast charge.' },
      { id: 'draco_meteor', name: 'Draco Meteor', type: 'Naga', power: 130, accuracy: 90, description: 'Heavenly meteor shower.' },
    ],
    description: 'Terbang di lapisan ozon dan menengahi perseteruan Groudon dan Kyogre.',
  },
  lugia: {
    id: 'lugia',
    dexNumber: 249,
    name: 'Lugia',
    category: 'strong',
    types: ['Psikis', 'Terbang'],
    spritePath: '/assets/aistudio/lugia_6977890c.png',
    spriteSize: 76,
    baseHp: 210,
    baseAtk: 104,
    baseDef: 164,
    baseSpd: 124,
    catchRate: 0.12,
    baseExpYield: 330,
    coinReward: 400,
    habitatArea: 'area_2c',
    recommendedLevel: 70,
    moves: [
      { id: 'aeroblast', name: 'Aeroblast', type: 'Terbang', power: 100, accuracy: 95, description: 'A vortex of silver wind.' },
      { id: 'psychic', name: 'Psychic', type: 'Psikis', power: 90, accuracy: 100, description: 'Telekinetic pressure wave.' },
      { id: 'hydro_pump', name: 'Hydro Pump', type: 'Air', power: 110, accuracy: 80, description: 'High-pressure water.' },
      { id: 'ice_beam', name: 'Ice Beam', type: 'Es', power: 90, accuracy: 100, description: 'Frigid freezing ray.' },
    ],
    description: 'Penjaga lautan yang berdiam di palung laut terdalam.',
  },
  ho_oh: {
    id: 'ho_oh',
    dexNumber: 250,
    name: 'Ho-Oh',
    category: 'strong',
    types: ['Api', 'Terbang'],
    spritePath: '/assets/aistudio/ho-oh_e5742142.png',
    spriteSize: 76,
    baseHp: 210,
    baseAtk: 146,
    baseDef: 144,
    baseSpd: 104,
    catchRate: 0.12,
    baseExpYield: 330,
    coinReward: 400,
    habitatArea: 'area_0',
    recommendedLevel: 70,
    moves: [
      { id: 'sacred_fire', name: 'Sacred Fire', type: 'Api', power: 100, accuracy: 95, description: 'Mystical rainbow fire.' },
      { id: 'brave_bird', name: 'Brave Bird', type: 'Terbang', power: 120, accuracy: 100, description: 'Daring flying charge.' },
      { id: 'recover', name: 'Recover', type: 'Normal', power: 60, accuracy: 100, description: 'Restores HP.' },
      { id: 'solar_beam', name: 'Solar Beam', type: 'Rumput', power: 120, accuracy: 100, description: 'Solar energy beam.' },
    ],
    description: 'Membentangkan sayap pelangi dan konon membawa kebahagiaan abadi.',
  },
  mew: {
    id: 'mew',
    dexNumber: 151,
    name: 'Mew',
    category: 'median',
    types: ['Psikis'],
    spritePath: '/assets/aistudio/mew_2285a17c.png',
    spriteSize: 64,
    baseHp: 200,
    baseAtk: 118,
    baseDef: 118,
    baseSpd: 118,
    catchRate: 0.35,
    baseExpYield: 140,
    coinReward: 150,
    habitatArea: 'area_4b',
    recommendedLevel: 60,
    moves: [
      { id: 'psychic', name: 'Psychic', type: 'Psikis', power: 90, accuracy: 100, description: 'Telekinetic blast.' },
      { id: 'aura_sphere', name: 'Aura Sphere', type: 'Psikis', power: 80, accuracy: 100, description: 'Concentrated aura blast.' },
      { id: 'shadow_ball', name: 'Shadow Ball', type: 'Hantu', power: 80, accuracy: 100, description: 'Dark energy orb.' },
      { id: 'ancient_power', name: 'Ancient Power', type: 'Psikis', power: 60, accuracy: 100, description: 'Primitive force.' },
    ],
    description: 'Pokémon misterius yang menyimpan gen seluruh Pokémon.',
  },
  nihilego: {
    id: 'nihilego',
    dexNumber: 793,
    name: 'Nihilego',
    category: 'median',
    types: ['Racun', 'Tanah'],
    spritePath: '/assets/aistudio/nihilego_0d294ba9.png',
    spriteSize: 70,
    baseHp: 209,
    baseAtk: 132,
    baseDef: 92,
    baseSpd: 108,
    catchRate: 0.15,
    baseExpYield: 290,
    coinReward: 350,
    habitatArea: 'area_1d',
    recommendedLevel: 50,
    moves: [
      { id: 'sludge_wave', name: 'Sludge Wave', type: 'Racun', power: 95, accuracy: 100, description: 'Toxic sludge wave.' },
      { id: 'power_gem', name: 'Power Gem', type: 'Psikis', power: 80, accuracy: 100, description: 'Gemstone flash.' },
      { id: 'acid_spray', name: 'Acid Spray', type: 'Racun', power: 40, accuracy: 100, description: 'Corrosive acid spit.' },
      { id: 'psybeam', name: 'Psybeam', type: 'Psikis', power: 65, accuracy: 100, description: 'Psychic beam.' },
    ],
    description: 'Ultra Beast mirip ubur-ubur kaca dari lubang cacing dimensi.',
  },
  dialga: {
    id: 'dialga',
    dexNumber: 483,
    name: 'Dialga',
    category: 'strong',
    types: ['Baja', 'Naga'],
    spritePath: '/assets/aistudio/dialga_34d234ee.png',
    spriteSize: 78,
    baseHp: 206,
    baseAtk: 165,
    baseDef: 128,
    baseSpd: 106,
    catchRate: 0.10,
    baseExpYield: 360,
    coinReward: 500,
    habitatArea: 'area_3a',
    recommendedLevel: 70,
    isBoss: true,
    moves: [
      { id: 'roar_of_time', name: 'Roar of Time', type: 'Naga', power: 150, accuracy: 90, description: 'Time-distorting cosmic roar.' },
      { id: 'flash_cannon', name: 'Flash Cannon', type: 'Baja', power: 80, accuracy: 100, description: 'Metal light beam.' },
      { id: 'earth_power', name: 'Earth Power', type: 'Tanah', power: 90, accuracy: 100, description: 'Geothermal eruption.' },
      { id: 'ancient_power', name: 'Ancient Power', type: 'Psikis', power: 60, accuracy: 100, description: 'Primal force.' },
    ],
    description: 'Dewa pengendali aliran waktu di alam semesta.',
  },
  palkia: {
    id: 'palkia',
    dexNumber: 484,
    name: 'Palkia',
    category: 'strong',
    types: ['Air', 'Naga'],
    spritePath: '/assets/aistudio/palkia_2c7827e8.png',
    spriteSize: 78,
    baseHp: 196,
    baseAtk: 165,
    baseDef: 128,
    baseSpd: 116,
    catchRate: 0.10,
    baseExpYield: 360,
    coinReward: 500,
    habitatArea: 'area_3b',
    recommendedLevel: 70,
    isBoss: true,
    moves: [
      { id: 'spacial_rend', name: 'Spacial Rend', type: 'Naga', power: 100, accuracy: 95, description: 'Dimension-splitting slash.' },
      { id: 'hydro_pump', name: 'Hydro Pump', type: 'Air', power: 110, accuracy: 80, description: 'High-pressure water blast.' },
      { id: 'earth_power', name: 'Earth Power', type: 'Tanah', power: 90, accuracy: 100, description: 'Geothermal energy.' },
      { id: 'aura_sphere', name: 'Aura Sphere', type: 'Psikis', power: 80, accuracy: 100, description: 'Aura blast.' },
    ],
    description: 'Dewa penguasa dimensi dan ruang tanpa batas.',
  },
  giratina: {
    id: 'giratina',
    dexNumber: 487,
    name: 'Giratina',
    category: 'strong',
    types: ['Hantu', 'Naga'],
    spritePath: '/assets/aistudio/giratina_a43e1563.png',
    spriteSize: 80,
    baseHp: 254,
    baseAtk: 114,
    baseDef: 136,
    baseSpd: 102,
    catchRate: 0.08,
    baseExpYield: 380,
    coinReward: 550,
    habitatArea: 'area_3c',
    recommendedLevel: 70,
    isBoss: true,
    moves: [
      { id: 'shadow_force', name: 'Shadow Force', type: 'Hantu', power: 120, accuracy: 100, description: 'Disappearing into shadow and striking.' },
      { id: 'dragon_pulse', name: 'Dragon Pulse', type: 'Naga', power: 85, accuracy: 100, description: 'Dragon shockwave.' },
      { id: 'earth_power', name: 'Earth Power', type: 'Tanah', power: 90, accuracy: 100, description: 'Earth tremor.' },
      { id: 'aura_sphere', name: 'Aura Sphere', type: 'Psikis', power: 80, accuracy: 100, description: 'Aura sphere.' },
    ],
    description: 'Penguasa Dunia Terbalik yang mengawasi bayangan semesta.',
  },
  miraidon: {
    id: 'miraidon',
    dexNumber: 1008,
    name: 'Miraidon',
    category: 'strong',
    types: ['Listrik', 'Naga'],
    spritePath: '/assets/aistudio/miraidon_8587d2dd.png',
    spriteSize: 76,
    baseHp: 200,
    baseAtk: 142,
    baseDef: 118,
    baseSpd: 146,
    catchRate: 0.10,
    baseExpYield: 370,
    coinReward: 520,
    habitatArea: 'area_1b',
    recommendedLevel: 70,
    isBoss: true,
    moves: [
      { id: 'electro_drift', name: 'Electro Drift', type: 'Listrik', power: 100, accuracy: 100, description: 'Futuristic electric charge.' },
      { id: 'dragon_pulse', name: 'Dragon Pulse', type: 'Naga', power: 85, accuracy: 100, description: 'Dragon shockwave.' },
      { id: 'flash_cannon', name: 'Flash Cannon', type: 'Baja', power: 80, accuracy: 100, description: 'Metal flash.' },
      { id: 'hyper_beam', name: 'Hyper Beam', type: 'Normal', power: 150, accuracy: 90, description: 'Ultimate destructive beam.' },
    ],
    description: 'Pokémon futuristik berenergi hadron berkecepatan kilat.',
  },
  arbok: {
    id: 'arbok',
    dexNumber: 24,
    name: 'Arbok',
    category: 'basic',
    types: ['Racun'],
    spritePath: '/assets/aistudio/arbok_f1e38593.png',
    spriteSize: 68,
    baseHp: 160,
    baseAtk: 102,
    baseDef: 84,
    baseSpd: 90,
    catchRate: 0.20,
    baseExpYield: 240,
    coinReward: 250,
    habitatArea: 'area_4d',
    recommendedLevel: 40,
    moves: [
      { id: 'poison_jab', name: 'Poison Jab', type: 'Racun', power: 80, accuracy: 100, description: 'Venomous stabbing strike.' },
      { id: 'crunch', name: 'Crunch', type: 'Hantu', power: 80, accuracy: 100, description: 'Vicious bite.' },
      { id: 'gunk_shot', name: 'Gunk Shot', type: 'Racun', power: 120, accuracy: 80, description: 'Filthy toxic sludge shot.' },
      { id: 'earthquake', name: 'Earthquake', type: 'Tanah', power: 100, accuracy: 100, description: 'Ground tremor.' },
    ],
    description: 'Penjaga garis pertahanan Markas Tim Rocket.',
  },
  weezing: {
    id: 'weezing',
    dexNumber: 110,
    name: 'Weezing',
    category: 'basic',
    types: ['Racun'],
    spritePath: '/assets/aistudio/weezing_2ea5a510.png',
    spriteSize: 68,
    baseHp: 165,
    baseAtk: 102,
    baseDef: 112,
    baseSpd: 70,
    catchRate: 0.20,
    baseExpYield: 245,
    coinReward: 260,
    habitatArea: 'area_4d',
    recommendedLevel: 40,
    moves: [
      { id: 'sludge_bomb', name: 'Sludge Bomb', type: 'Racun', power: 90, accuracy: 100, description: 'Toxic sludge blast.' },
      { id: 'dark_pulse', name: 'Dark Pulse', type: 'Hantu', power: 80, accuracy: 100, description: 'Horrific dark wave.' },
      { id: 'flamethrower', name: 'Flamethrower', type: 'Api', power: 90, accuracy: 100, description: 'Hot fire stream.' },
      { id: 'thunderbolt', name: 'Thunderbolt', type: 'Listrik', power: 90, accuracy: 100, description: 'Electric shock.' },
    ],
    description: 'Menyemburkan gas beracun pekat di dalam benteng Tim Rocket.',
  },
  genesect: {
    id: 'genesect',
    dexNumber: 649,
    name: 'Genesect',
    category: 'median',
    types: ['Serangga', 'Baja'],
    spritePath: '/assets/aistudio/genesect_7ea39dd9.png',
    spriteSize: 74,
    baseHp: 175,
    baseAtk: 144,
    baseDef: 112,
    baseSpd: 118,
    catchRate: 0.10,
    baseExpYield: 400,
    coinReward: 600,
    habitatArea: 'area_4d',
    recommendedLevel: 70,
    isBoss: true,
    moves: [
      { id: 'techno_blast', name: 'Techno Blast', type: 'Baja', power: 120, accuracy: 100, description: 'High-tech canon shot.' },
      { id: 'bug_buzz', name: 'Bug Buzz', type: 'Serangga', power: 90, accuracy: 100, description: 'Vibrating insect sound wave.' },
      { id: 'flash_cannon', name: 'Flash Cannon', type: 'Baja', power: 80, accuracy: 100, description: 'Steel light beam.' },
      { id: 'flamethrower', name: 'Flamethrower', type: 'Api', power: 90, accuracy: 100, description: 'Built-in flamethrower.' },
    ],
    description: 'Pokémon purba yang dimodifikasi oleh Tim Rocket dengan meriam punggung canggih.',
  },
  mewtwo: {
    id: 'mewtwo',
    dexNumber: 150,
    name: 'Mewtwo',
    category: 'strong',
    types: ['Psikis'],
    spritePath: '/assets/aistudio/mewtwo_d99adeb9.png',
    spriteSize: 76,
    baseHp: 208,
    baseAtk: 160,
    baseDef: 102,
    baseSpd: 142,
    catchRate: 0.10,
    baseExpYield: 420,
    coinReward: 700,
    habitatArea: 'area_4d',
    recommendedLevel: 70,
    isBoss: true,
    moves: [
      { id: 'psystrike', name: 'Psystrike', type: 'Psikis', power: 100, accuracy: 100, description: 'Mystic psychic shockwave.' },
      { id: 'shadow_ball', name: 'Shadow Ball', type: 'Hantu', power: 80, accuracy: 100, description: 'Dark energy orb.' },
      { id: 'aura_sphere', name: 'Aura Sphere', type: 'Psikis', power: 80, accuracy: 100, description: 'Focused aura blast.' },
      { id: 'ice_beam', name: 'Ice Beam', type: 'Es', power: 90, accuracy: 100, description: 'Freezing ray.' },
    ],
    description: 'Hasil rekayasa genetika puncak Tim Rocket berdaya tempur mutlak.',
  },
  eevee: {
    id: 'eevee',
    dexNumber: 133,
    name: 'Eevee',
    category: 'basic',
    types: ['Normal'],
    spritePath: '/assets/aistudio/evee_33ea993d.png',
    spriteSize: 64,
    baseHp: 155,
    baseAtk: 63,
    baseDef: 68,
    baseSpd: 64,
    catchRate: 0.45,
    baseExpYield: 92,
    coinReward: 70,
    habitatArea: 'area_1d',
    recommendedLevel: 30,
    moves: [
      { id: 'swift', name: 'Swift', type: 'Normal', power: 60, accuracy: 100, description: 'Star-shaped rays.' },
      { id: 'bite', name: 'Bite', type: 'Hantu', power: 60, accuracy: 100, description: 'Sharp fangs.' },
      { id: 'quick_attack', name: 'Quick Attack', type: 'Normal', power: 40, accuracy: 100, description: 'Fast rush.' },
      { id: 'shadow_ball', name: 'Shadow Ball', type: 'Hantu', power: 80, accuracy: 100, description: 'Shadow orb.' },
    ],
    description: 'Pokémon rubah kecil yang memiliki potensi genetik luar biasa.',
  },
  jigglypuff: {
    id: 'jigglypuff',
    dexNumber: 39,
    name: 'Jigglypuff',
    category: 'basic',
    types: ['Normal'],
    spritePath: '/assets/aistudio/jigglypuff_2d8fa642.png',
    spriteSize: 64,
    baseHp: 215,
    baseAtk: 50,
    baseDef: 25,
    baseSpd: 22,
    catchRate: 0.50,
    baseExpYield: 85,
    coinReward: 60,
    habitatArea: 'area_1',
    recommendedLevel: 40,
    moves: [
      { id: 'sing', name: 'Sing', type: 'Normal', power: 50, accuracy: 100, description: 'Lullaby soothing sound.' },
      { id: 'body_slam', name: 'Body Slam', type: 'Normal', power: 85, accuracy: 100, description: 'Heavy weight hit.' },
      { id: 'hyper_voice', name: 'Hyper Voice', type: 'Normal', power: 90, accuracy: 100, description: 'Loud shouting sound wave.' },
      { id: 'moonblast', name: 'Moonblast', type: 'Normal', power: 95, accuracy: 100, description: 'Lunar power blast.' },
    ],
    description: 'Menyanyikan lagu lembut untuk menidurkan lawannya.',
  },
  ditto: {
    id: 'ditto',
    dexNumber: 132,
    name: 'Ditto',
    category: 'basic',
    types: ['Normal'],
    spritePath: '/assets/aistudio/ditto_5f7be2f2.png',
    spriteSize: 64,
    baseHp: 148,
    baseAtk: 58,
    baseDef: 58,
    baseSpd: 58,
    catchRate: 0.35,
    baseExpYield: 100,
    coinReward: 90,
    habitatArea: 'area_1',
    recommendedLevel: 30,
    moves: [
      { id: 'transform', name: 'Transform', type: 'Normal', power: 60, accuracy: 100, description: 'Copies opponent.' },
      { id: 'struggle', name: 'Struggle', type: 'Normal', power: 50, accuracy: 100, description: 'Desperate attack.' },
      { id: 'tackle', name: 'Tackle', type: 'Normal', power: 40, accuracy: 100, description: 'Charging slam.' },
      { id: 'double_slap', name: 'Double Slap', type: 'Normal', power: 25, accuracy: 85, description: 'Repeated slapping.' },
    ],
    description: 'Mampu menyalin struktur sel lawan untuk mengubah wujud.',
  },
  mimikyu: {
    id: 'mimikyu',
    dexNumber: 778,
    name: 'Mimikyu',
    category: 'basic',
    types: ['Hantu', 'Normal'],
    spritePath: '/assets/aistudio/mimikyu_3f368b3f.png',
    spriteSize: 68,
    baseHp: 155,
    baseAtk: 105,
    baseDef: 100,
    baseSpd: 106,
    catchRate: 0.25,
    baseExpYield: 175,
    coinReward: 180,
    habitatArea: 'area_1c',
    recommendedLevel: 30,
    moves: [
      { id: 'shadow_claw', name: 'Shadow Claw', type: 'Hantu', power: 70, accuracy: 100, description: 'Shadow slashing strike.' },
      { id: 'play_rough', name: 'Play Rough', type: 'Normal', power: 90, accuracy: 90, description: 'Rough rough rough play.' },
      { id: 'shadow_ball', name: 'Shadow Ball', type: 'Hantu', power: 80, accuracy: 100, description: 'Dark energy orb.' },
      { id: 'drain_punch', name: 'Drain Punch', type: 'Normal', power: 75, accuracy: 100, description: 'Absorbing punch.' },
    ],
    description: 'Menyamar di balik kain lusuh agar dicintai orang.',
  },
  lapras: {
    id: 'lapras',
    dexNumber: 131,
    name: 'Lapras',
    category: 'basic',
    types: ['Air', 'Es'],
    spritePath: '/assets/aistudio/lapras_ffd98849.png',
    spriteSize: 76,
    baseHp: 230,
    baseAtk: 98,
    baseDef: 100,
    baseSpd: 70,
    catchRate: 0.20,
    baseExpYield: 210,
    coinReward: 230,
    habitatArea: 'area_4a',
    recommendedLevel: 40,
    moves: [
      { id: 'surf', name: 'Surf', type: 'Air', power: 90, accuracy: 100, description: 'Tidal wave.' },
      { id: 'ice_beam', name: 'Ice Beam', type: 'Es', power: 90, accuracy: 100, description: 'Freezing ray.' },
      { id: 'thunderbolt', name: 'Thunderbolt', type: 'Listrik', power: 90, accuracy: 100, description: 'Electric shock.' },
      { id: 'psychic', name: 'Psychic', type: 'Psikis', power: 90, accuracy: 100, description: 'Telekinetic blast.' },
    ],
    description: 'Sangat cerdas dan senang mengangkut orang di punggungnya.',
  },
  greninja: {
    id: 'greninja',
    dexNumber: 658,
    name: 'Greninja',
    category: 'median',
    types: ['Air'],
    spritePath: '/assets/aistudio/geninja_e88f4590.png',
    spriteSize: 72,
    baseHp: 172,
    baseAtk: 118,
    baseDef: 78,
    baseSpd: 134,
    catchRate: 0.18,
    baseExpYield: 240,
    coinReward: 280,
    habitatArea: 'area_0',
    recommendedLevel: 60,
    moves: [
      { id: 'water_shuriken', name: 'Water Shuriken', type: 'Air', power: 75, accuracy: 100, description: 'Water throwing stars.' },
      { id: 'night_slash', name: 'Night Slash', type: 'Hantu', power: 70, accuracy: 100, description: 'Slashes in the dark.' },
      { id: 'ice_beam', name: 'Ice Beam', type: 'Es', power: 90, accuracy: 100, description: 'Frigid ray.' },
      { id: 'extrasensory', name: 'Extrasensory', type: 'Psikis', power: 80, accuracy: 100, description: 'Mysterious psychic power.' },
    ],
    description: 'Bergerak lincah bagai bayangan dan melempar shuriken air.',
  },
  lucario: {
    id: 'lucario',
    dexNumber: 448,
    name: 'Lucario',
    category: 'basic',
    types: ['Baja'],
    spritePath: '/assets/aistudio/lucario_8c5064f1.png',
    spriteSize: 72,
    baseHp: 170,
    baseAtk: 132,
    baseDef: 82,
    baseSpd: 104,
    catchRate: 0.18,
    baseExpYield: 240,
    coinReward: 280,
    habitatArea: 'area_2d',
    recommendedLevel: 30,
    moves: [
      { id: 'aura_sphere', name: 'Aura Sphere', type: 'Psikis', power: 80, accuracy: 100, description: 'Focused aura blast.' },
      { id: 'flash_cannon', name: 'Flash Cannon', type: 'Baja', power: 80, accuracy: 100, description: 'Steel light beam.' },
      { id: 'close_combat', name: 'Close Combat', type: 'Normal', power: 120, accuracy: 100, description: 'Fierce melee combat.' },
      { id: 'dragon_pulse', name: 'Dragon Pulse', type: 'Naga', power: 85, accuracy: 100, description: 'Dragon shockwave.' },
    ],
    description: 'Dapat merasakan aura perasaan makhluk lain dari kejauhan.',
  },
  gengar: {
    id: 'gengar',
    dexNumber: 94,
    name: 'Gengar',
    category: 'basic',
    types: ['Hantu', 'Racun'],
    spritePath: '/assets/aistudio/gengar_b6549b80.png',
    spriteSize: 72,
    baseHp: 160,
    baseAtk: 136,
    baseDef: 76,
    baseSpd: 120,
    catchRate: 0.20,
    baseExpYield: 225,
    coinReward: 250,
    habitatArea: 'area_4a',
    recommendedLevel: 30,
    moves: [
      { id: 'shadow_ball', name: 'Shadow Ball', type: 'Hantu', power: 80, accuracy: 100, description: 'Dark energy orb.' },
      { id: 'sludge_bomb', name: 'Sludge Bomb', type: 'Racun', power: 90, accuracy: 100, description: 'Toxic sludge blast.' },
      { id: 'thunderbolt', name: 'Thunderbolt', type: 'Listrik', power: 90, accuracy: 100, description: 'Electric shock.' },
      { id: 'psychic', name: 'Psychic', type: 'Psikis', power: 90, accuracy: 100, description: 'Telekinetic blast.' },
    ],
    description: 'Bersembunyi dalam bayangan kamar untuk menakuti orang.',
  },
  garchomp: {
    id: 'garchomp',
    dexNumber: 445,
    name: 'Garchomp',
    category: 'strong',
    types: ['Naga', 'Tanah'],
    spritePath: '/assets/aistudio/grachomp_c9122fe2.png',
    spriteSize: 76,
    baseHp: 208,
    baseAtk: 138,
    baseDef: 102,
    baseSpd: 114,
    catchRate: 0.15,
    baseExpYield: 270,
    coinReward: 320,
    habitatArea: 'area_4d',
    recommendedLevel: 70,
    moves: [
      { id: 'dragon_claw', name: 'Dragon Claw', type: 'Naga', power: 80, accuracy: 100, description: 'Dragon slash.' },
      { id: 'earthquake', name: 'Earthquake', type: 'Tanah', power: 100, accuracy: 100, description: 'Ground tremor.' },
      { id: 'stone_edge', name: 'Stone Edge', type: 'Tanah', power: 100, accuracy: 80, description: 'Sharp stone stab.' },
      { id: 'outrage', name: 'Outrage', type: 'Naga', power: 120, accuracy: 100, description: 'Rampaging dragon fury.' },
    ],
    description: 'Terbang dengan kecepatan setara jet tempur.',
  },
  mega_mewtwo_x: {
    id: 'mega_mewtwo_x',
    dexNumber: 1501,
    name: 'Mega Mewtwo X',
    category: 'strong',
    types: ['Psikis', 'Baja'],
    spritePath: '/assets/aistudio/mega_mewtwo_x_1bbe2d29.png',
    spriteSize: 78,
    baseHp: 211,
    baseAtk: 207,
    baseDef: 115,
    baseSpd: 149,
    catchRate: 0.02,
    baseExpYield: 480,
    coinReward: 850,
    habitatArea: 'area_4d',
    recommendedLevel: 70,
    isBoss: true,
    uncatchable: true,
    moves: [
      { id: 'psystrike', name: 'Psystrike', type: 'Psikis', power: 100, accuracy: 100, description: 'Mystic psychic shockwave.' },
      { id: 'close_combat', name: 'Close Combat', type: 'Normal', power: 120, accuracy: 100, description: 'Fierce melee combat.' },
      { id: 'earthquake', name: 'Earthquake', type: 'Tanah', power: 100, accuracy: 100, description: 'Ground tremor.' },
      { id: 'rock_slide', name: 'Rock Slide', type: 'Tanah', power: 75, accuracy: 90, description: 'Boulder slide.' },
    ],
    description: 'Wujud Mega Evolusi fisik Mewtwo dengan pertahanan baja dan pukulan dahsyat.',
  },
  mega_mewtwo_y: {
    id: 'mega_mewtwo_y',
    dexNumber: 1502,
    name: 'Mega Mewtwo Y',
    category: 'strong',
    types: ['Psikis'],
    spritePath: '/assets/aistudio/mega_mewtwo_y_152e53b1.png',
    spriteSize: 78,
    baseHp: 210,
    baseAtk: 207,
    baseDef: 107,
    baseSpd: 158,
    catchRate: 0.02,
    baseExpYield: 480,
    coinReward: 850,
    habitatArea: 'area_4d',
    recommendedLevel: 70,
    isBoss: true,
    uncatchable: true,
    moves: [
      { id: 'psystrike', name: 'Psystrike', type: 'Psikis', power: 100, accuracy: 100, description: 'Mystic psychic shockwave.' },
      { id: 'shadow_ball', name: 'Shadow Ball', type: 'Hantu', power: 80, accuracy: 100, description: 'Dark energy orb.' },
      { id: 'aura_sphere', name: 'Aura Sphere', type: 'Psikis', power: 80, accuracy: 100, description: 'Focused aura blast.' },
      { id: 'ice_beam', name: 'Ice Beam', type: 'Es', power: 90, accuracy: 100, description: 'Freezing ray.' },
    ],
    description: 'Wujud Mega Evolusi spesial Mewtwo dengan kekuatan psikis melampaui batas.',
  },
  psyduck: {
    id: 'psyduck',
    dexNumber: 54,
    name: 'Psyduck',
    category: 'basic',
    types: ['Air'],
    spritePath: '/assets/aistudio/psyduck_87110a75.png',
    spriteSize: 64,
    baseHp: 150,
    baseAtk: 74,
    baseDef: 58,
    baseSpd: 64,
    catchRate: 0.50,
    baseExpYield: 140,
    coinReward: 25,
    habitatArea: 'area_3a',
    recommendedLevel: 30,
    moves: [
      { id: 'water_gun', name: 'Water Gun', type: 'Air', power: 40, accuracy: 100, description: 'Water jet.' },
      { id: 'confusion', name: 'Confusion', type: 'Psikis', power: 50, accuracy: 100, description: 'Weak psychic wave.' },
      { id: 'surf', name: 'Surf', type: 'Air', power: 90, accuracy: 100, description: 'Tidal wave.' },
      { id: 'ice_beam', name: 'Ice Beam', type: 'Es', power: 90, accuracy: 100, description: 'Freezing beam.' },
    ],
    description: 'Selalu menderita sakit kepala yang memicu kekuatan psikis laten.',
  },
  snorlax: {
    id: 'snorlax',
    dexNumber: 143,
    name: 'Snorlax',
    category: 'median',
    types: ['Normal'],
    spritePath: '/assets/aistudio/snorlax_1afd32e5.png',
    spriteSize: 72,
    baseHp: 260,
    baseAtk: 116,
    baseDef: 98,
    baseSpd: 36,
    catchRate: 0.15,
    baseExpYield: 240,
    coinReward: 150,
    habitatArea: 'area_1b',
    recommendedLevel: 30,
    moves: [
      { id: 'body_slam', name: 'Body Slam', type: 'Normal', power: 85, accuracy: 100, description: 'Heavy weight hit.' },
      { id: 'earthquake', name: 'Earthquake', type: 'Tanah', power: 100, accuracy: 100, description: 'Ground tremor.' },
      { id: 'hyper_beam', name: 'Hyper Beam', type: 'Normal', power: 150, accuracy: 90, description: 'Ultimate destructive beam.' },
      { id: 'crunch', name: 'Crunch', type: 'Hantu', power: 80, accuracy: 100, description: 'Vicious bite.' },
    ],
    description: 'Tidur dan makan adalah rutinitas utamanya setiap hari.',
  },
  dragonite: {
    id: 'dragonite',
    dexNumber: 149,
    name: 'Dragonite',
    category: 'median',
    types: ['Naga', 'Terbang'],
    spritePath: '/assets/aistudio/dragonite_4bd7549c.png',
    spriteSize: 76,
    baseHp: 195,
    baseAtk: 147,
    baseDef: 114,
    baseSpd: 96,
    catchRate: 0.10,
    baseExpYield: 270,
    coinReward: 200,
    habitatArea: 'area_2a',
    recommendedLevel: 40,
    moves: [
      { id: 'dragon_claw', name: 'Dragon Claw', type: 'Naga', power: 80, accuracy: 100, description: 'Dragon slash.' },
      { id: 'outrage', name: 'Outrage', type: 'Naga', power: 120, accuracy: 100, description: 'Rampaging dragon fury.' },
      { id: 'hurricane', name: 'Hurricane', type: 'Terbang', power: 110, accuracy: 70, description: 'Fierce hurricane wind.' },
      { id: 'surf', name: 'Surf', type: 'Air', power: 90, accuracy: 100, description: 'Tidal wave.' },
    ],
    description: 'Naga laut baik hati yang mengelilingi lautan luas.',
  },
  zoroark: {
    id: 'zoroark',
    dexNumber: 571,
    name: 'Zoroark',
    category: 'basic',
    types: ['Hantu'],
    spritePath: '/assets/aistudio/zoroark_b9dc530c.png',
    spriteSize: 72,
    baseHp: 160,
    baseAtk: 132,
    baseDef: 70,
    baseSpd: 116,
    catchRate: 0.20,
    baseExpYield: 230,
    coinReward: 140,
    habitatArea: 'area_1c',
    recommendedLevel: 40,
    moves: [
      { id: 'night_daze', name: 'Night Daze', type: 'Hantu', power: 85, accuracy: 95, description: 'Dark illusions shockwave.' },
      { id: 'shadow_ball', name: 'Shadow Ball', type: 'Hantu', power: 80, accuracy: 100, description: 'Dark energy orb.' },
      { id: 'flamethrower', name: 'Flamethrower', type: 'Api', power: 90, accuracy: 100, description: 'Blazing fire.' },
      { id: 'sludge_bomb', name: 'Sludge Bomb', type: 'Racun', power: 90, accuracy: 100, description: 'Toxic sludge blast.' },
    ],
    description: 'Melindungi kumpulannya dengan menciptakan ilusi massal.',
  },
  blaziken: {
    id: 'blaziken',
    dexNumber: 257,
    name: 'Blaziken',
    category: 'basic',
    types: ['Api', 'Normal'],
    spritePath: '/assets/aistudio/blaziken_56fc2d08.png',
    spriteSize: 72,
    baseHp: 180,
    baseAtk: 136,
    baseDef: 82,
    baseSpd: 94,
    catchRate: 0.15,
    baseExpYield: 240,
    coinReward: 160,
    habitatArea: 'area_1c',
    recommendedLevel: 50,
    moves: [
      { id: 'blaze_kick', name: 'Blaze Kick', type: 'Api', power: 85, accuracy: 90, description: 'Fiery high kick.' },
      { id: 'close_combat', name: 'Close Combat', type: 'Normal', power: 120, accuracy: 100, description: 'Fierce melee combat.' },
      { id: 'flamethrower', name: 'Flamethrower', type: 'Api', power: 90, accuracy: 100, description: 'Blazing fire stream.' },
      { id: 'earthquake', name: 'Earthquake', type: 'Tanah', power: 100, accuracy: 100, description: 'Ground tremor.' },
    ],
    description: 'Mengeluarkan api membara dari pergelangan kakinya saat bertarung.',
  },
  metagross: {
    id: 'metagross',
    dexNumber: 376,
    name: 'Metagross',
    category: 'median',
    types: ['Baja', 'Psikis'],
    spritePath: '/assets/aistudio/metagross_a871d327.png',
    spriteSize: 76,
    baseHp: 182,
    baseAtk: 148,
    baseDef: 130,
    baseSpd: 84,
    catchRate: 0.10,
    baseExpYield: 270,
    coinReward: 220,
    habitatArea: 'area_4b',
    recommendedLevel: 40,
    moves: [
      { id: 'meteor_mash', name: 'Meteor Mash', type: 'Baja', power: 90, accuracy: 90, description: 'Punch like a falling meteor.' },
      { id: 'psychic', name: 'Psychic', type: 'Psikis', power: 90, accuracy: 100, description: 'Telekinetic energy blast.' },
      { id: 'earthquake', name: 'Earthquake', type: 'Tanah', power: 100, accuracy: 100, description: 'Ground tremor.' },
      { id: 'flash_cannon', name: 'Flash Cannon', type: 'Baja', power: 80, accuracy: 100, description: 'Steel light beam.' },
    ],
    description: 'Memiliki empat otak yang bekerja bersama lebih cepat daripada superkomputer.',
  },
  darkrai: {
    id: 'darkrai',
    dexNumber: 491,
    name: 'Darkrai',
    category: 'median',
    types: ['Hantu'],
    spritePath: '/assets/aistudio/darkrai_79bb2618.png',
    spriteSize: 72,
    baseHp: 172,
    baseAtk: 148,
    baseDef: 102,
    baseSpd: 136,
    catchRate: 0.12,
    baseExpYield: 290,
    coinReward: 350,
    habitatArea: 'area_4d',
    recommendedLevel: 50,
    moves: [
      { id: 'dark_void', name: 'Dark Void', type: 'Hantu', power: 80, accuracy: 90, description: 'Opponents are dragged into a world of total darkness.' },
      { id: 'dark_pulse', name: 'Dark Pulse', type: 'Hantu', power: 80, accuracy: 100, description: 'Horrific aura imbued with dark thoughts.' },
      { id: 'shadow_ball', name: 'Shadow Ball', type: 'Hantu', power: 80, accuracy: 100, description: 'Hurls a shadowy blob at the target.' },
      { id: 'dream_eater', name: 'Dream Eater', type: 'Psikis', power: 100, accuracy: 100, description: 'Eats the dreams of a sleeping target to restore HP.' },
    ],
    description: 'Pokémon mistis penguasa mimpi buruk yang bersemayam dalam kegelapan pekat.',
  },
  yveltal: {
    id: 'yveltal',
    dexNumber: 717,
    name: 'Yveltal',
    category: 'strong',
    types: ['Hantu', 'Terbang'],
    spritePath: '/assets/aistudio/yveltal_d6b64715.png',
    spriteSize: 78,
    baseHp: 220,
    baseAtk: 148,
    baseDef: 112,
    baseSpd: 114,
    catchRate: 0.10,
    baseExpYield: 340,
    coinReward: 450,
    habitatArea: 'area_3b',
    recommendedLevel: 70,
    isBoss: true,
    moves: [
      { id: 'oblivion_wing', name: 'Oblivion Wing', type: 'Terbang', power: 100, accuracy: 100, description: 'Absorbs the life energy of the target to heal itself.' },
      { id: 'dark_pulse', name: 'Dark Pulse', type: 'Hantu', power: 80, accuracy: 100, description: 'Releases a horrible aura imbued with dark thoughts.' },
      { id: 'phantom_force', name: 'Phantom Force', type: 'Hantu', power: 90, accuracy: 100, description: 'Vanishes somewhere, then strikes the target.' },
      { id: 'hurricane', name: 'Hurricane', type: 'Terbang', power: 110, accuracy: 70, description: 'Engulfs the target in a fierce tempest of wind.' },
    ],
    description: 'Pokémon legendaris kehancuran yang menyerap energi kehidupan sekitarnya saat tidur abadi.',
  },
  xerneas: {
    id: 'xerneas',
    dexNumber: 716,
    name: 'Xerneas',
    category: 'strong',
    types: ['Normal', 'Psikis'],
    spritePath: '/assets/aistudio/xerneas_d6c4158c.png',
    spriteSize: 78,
    baseHp: 220,
    baseAtk: 148,
    baseDef: 112,
    baseSpd: 114,
    catchRate: 0.12,
    baseExpYield: 340,
    coinReward: 450,
    habitatArea: 'area_4a',
    recommendedLevel: 60,
    moves: [
      { id: 'geomancy', name: 'Geomancy', type: 'Psikis', power: 100, accuracy: 100, description: 'Absorbs energy and releases celestial power.' },
      { id: 'moonblast', name: 'Moonblast', type: 'Normal', power: 95, accuracy: 100, description: 'Attacks with the radiant power of the moon.' },
      { id: 'horn_leech', name: 'Horn Leech', type: 'Rumput', power: 75, accuracy: 100, description: 'Drains energy using iridescent antlers.' },
      { id: 'psychic', name: 'Psychic', type: 'Psikis', power: 90, accuracy: 100, description: 'Strong telekinetic blast.' },
    ],
    description: 'Pokémon legendaris kehidupan abadi yang memancarkan kilau tujuh warna dari tanduknya.',
  },
  cresselia: {
    id: 'cresselia',
    dexNumber: 488,
    name: 'Cresselia',
    category: 'median',
    types: ['Psikis'],
    spritePath: '/assets/aistudio/cresselia_e2c3f093.png',
    spriteSize: 72,
    baseHp: 215,
    baseAtk: 95,
    baseDef: 134,
    baseSpd: 98,
    catchRate: 0.15,
    baseExpYield: 270,
    coinReward: 320,
    habitatArea: 'area_4c',
    recommendedLevel: 70,
    moves: [
      { id: 'lunar_blessing', name: 'Lunar Blessing', type: 'Psikis', power: 80, accuracy: 100, description: 'Soothes wounds and purges ailments with moon power.' },
      { id: 'psychic', name: 'Psychic', type: 'Psikis', power: 90, accuracy: 100, description: 'A strong telekinetic wave.' },
      { id: 'moonblast', name: 'Moonblast', type: 'Normal', power: 95, accuracy: 100, description: 'Radiant lunar energy attack.' },
      { id: 'aurora_beam', name: 'Aurora Beam', type: 'Es', power: 65, accuracy: 100, description: 'Rainbow colored chilly light beam.' },
    ],
    description: 'Pokémon perwujudan bulan sabit pembawa mimpi indah dan ketenangan batin.',
  },
  kyurem: {
    id: 'kyurem',
    dexNumber: 646,
    name: 'Kyurem',
    category: 'strong',
    types: ['Naga', 'Es'],
    spritePath: '/assets/aistudio/kyurem_419015e5.png',
    spriteSize: 78,
    baseHp: 222,
    baseAtk: 146,
    baseDef: 105,
    baseSpd: 110,
    catchRate: 0.10,
    baseExpYield: 350,
    coinReward: 480,
    habitatArea: 'area_4b',
    recommendedLevel: 70,
    isBoss: true,
    moves: [
      { id: 'glaciate', name: 'Glaciate', type: 'Es', power: 95, accuracy: 95, description: 'Attacks with cold air and freezes the surroundings.' },
      { id: 'dragon_pulse', name: 'Dragon Pulse', type: 'Naga', power: 85, accuracy: 100, description: 'A huge shockwave generated by dragon power.' },
      { id: 'blizzard', name: 'Blizzard', type: 'Es', power: 110, accuracy: 70, description: 'A howling snowstorm that freezes the target.' },
      { id: 'outrage', name: 'Outrage', type: 'Naga', power: 120, accuracy: 100, description: 'Rampages and violently attacks the target.' },
    ],
    description: 'Naga es purba yang menghasilkan energi dingin ekstrem di dalam tubuhnya yang membeku.',
  },
  zekrom: {
    id: 'zekrom',
    dexNumber: 644,
    name: 'Zekrom',
    category: 'strong',
    types: ['Naga', 'Listrik'],
    spritePath: '/assets/aistudio/zekrom_de9c3fa5.png',
    spriteSize: 78,
    baseHp: 205,
    baseAtk: 164,
    baseDef: 125,
    baseSpd: 106,
    catchRate: 0.10,
    baseExpYield: 350,
    coinReward: 480,
    habitatArea: 'area_2d',
    recommendedLevel: 70,
    isBoss: true,
    moves: [
      { id: 'bolt_strike', name: 'Bolt Strike', type: 'Listrik', power: 130, accuracy: 85, description: 'Surrounds itself with high-voltage electricity and charges.' },
      { id: 'fusion_bolt', name: 'Fusion Bolt', type: 'Listrik', power: 100, accuracy: 100, description: 'Brings down a giant lightning bolt.' },
      { id: 'dragon_claw', name: 'Dragon Claw', type: 'Naga', power: 80, accuracy: 100, description: 'Slashes with sharp, huge claws.' },
      { id: 'outrage', name: 'Outrage', type: 'Naga', power: 120, accuracy: 100, description: 'Rampaging dragon fury.' },
    ],
    description: 'Naga hitam legendaris cita-cita yang memutar generator petir di ekornya.',
  },
  reshiram: {
    id: 'reshiram',
    dexNumber: 643,
    name: 'Reshiram',
    category: 'strong',
    types: ['Naga', 'Api'],
    spritePath: '/assets/aistudio/reshiram_a420e47a.png',
    spriteSize: 78,
    baseHp: 205,
    baseAtk: 164,
    baseDef: 125,
    baseSpd: 106,
    catchRate: 0.10,
    baseExpYield: 350,
    coinReward: 480,
    habitatArea: 'area_2c',
    recommendedLevel: 70,
    isBoss: true,
    moves: [
      { id: 'blue_flare', name: 'Blue Flare', type: 'Api', power: 130, accuracy: 85, description: 'Engulfs the target in an intense burst of blue flame.' },
      { id: 'fusion_flare', name: 'Fusion Flare', type: 'Api', power: 100, accuracy: 100, description: 'Brings down a giant ball of fire.' },
      { id: 'dragon_pulse', name: 'Dragon Pulse', type: 'Naga', power: 85, accuracy: 100, description: 'Dragon shockwave.' },
      { id: 'fire_blast', name: 'Fire Blast', type: 'Api', power: 110, accuracy: 85, description: 'Engulfs the target in intense raging fire.' },
    ],
    description: 'Naga putih legendaris kebenaran yang membakar atmosfer dengan turbin apinya.',
  },
  nekrozma: {
    id: 'nekrozma',
    dexNumber: 800,
    name: 'Necrozma',
    category: 'strong',
    types: ['Psikis', 'Baja'],
    spritePath: '/assets/aistudio/nekrozma_30fe052d.png',
    spriteSize: 76,
    baseHp: 214,
    baseAtk: 156,
    baseDef: 123,
    baseSpd: 104,
    catchRate: 0.10,
    baseExpYield: 340,
    coinReward: 450,
    habitatArea: 'area_1d',
    recommendedLevel: 70,
    isBoss: true,
    moves: [
      { id: 'prismatic_laser', name: 'Prismatic Laser', type: 'Psikis', power: 160, accuracy: 100, description: 'Shoots a multitude of powerful prismatic lasers.' },
      { id: 'photon_geyser', name: 'Photon Geyser', type: 'Psikis', power: 100, accuracy: 100, description: 'Engulfs the target in a pillar of blinding light.' },
      { id: 'flash_cannon', name: 'Flash Cannon', type: 'Baja', power: 80, accuracy: 100, description: 'Metal light beam.' },
      { id: 'night_slash', name: 'Night Slash', type: 'Hantu', power: 70, accuracy: 100, description: 'Slashes with sharp dark crystalline claws.' },
    ],
    description: 'Organisme prisma kristal hitam purba yang selalu mendambakan cahaya abadi.',
  },
  solgaleo: {
    id: 'solgaleo',
    dexNumber: 791,
    name: 'Solgaleo',
    category: 'strong',
    types: ['Psikis', 'Baja'],
    spritePath: '/assets/aistudio/solgaleo_c91563dd.png',
    spriteSize: 78,
    baseHp: 228,
    baseAtk: 148,
    baseDef: 112,
    baseSpd: 110,
    catchRate: 0.12,
    baseExpYield: 340,
    coinReward: 420,
    habitatArea: 'area_3c',
    recommendedLevel: 70,
    moves: [
      { id: 'sunsteel_strike', name: 'Sunsteel Strike', type: 'Baja', power: 100, accuracy: 100, description: 'Attacks like a blazing meteor, ignoring target abilities.' },
      { id: 'zen_headbutt', name: 'Zen Headbutt', type: 'Psikis', power: 80, accuracy: 90, description: 'Focuses willpower to its head and slams the foe.' },
      { id: 'flare_blitz', name: 'Flare Blitz', type: 'Api', power: 120, accuracy: 100, description: 'Cloaks itself in fire and charges at the target.' },
      { id: 'earthquake', name: 'Earthquake', type: 'Tanah', power: 100, accuracy: 100, description: 'Violent ground tremor.' },
    ],
    description: 'Dikenal sebagai pemangsa matahari, memancarkan energi cahaya seterang surya.',
  },
  lunala: {
    id: 'lunala',
    dexNumber: 792,
    name: 'Lunala',
    category: 'strong',
    types: ['Psikis', 'Hantu'],
    spritePath: '/assets/aistudio/lunala_717cdd8c.png',
    spriteSize: 78,
    baseHp: 228,
    baseAtk: 148,
    baseDef: 112,
    baseSpd: 110,
    catchRate: 0.12,
    baseExpYield: 340,
    coinReward: 420,
    habitatArea: 'area_4a',
    recommendedLevel: 50,
    moves: [
      { id: 'moongeist_beam', name: 'Moongeist Beam', type: 'Hantu', power: 100, accuracy: 100, description: 'Emits a sinister ray of light, ignoring target abilities.' },
      { id: 'psychic', name: 'Psychic', type: 'Psikis', power: 90, accuracy: 100, description: 'Telekinetic blast.' },
      { id: 'shadow_ball', name: 'Shadow Ball', type: 'Hantu', power: 80, accuracy: 100, description: 'Dark energy orb.' },
      { id: 'air_slash', name: 'Air Slash', type: 'Terbang', power: 75, accuracy: 95, description: 'Sharp wind blades from night wings.' },
    ],
    description: 'Utusan bulan yang membentangkan sayapnya untuk menyerap cahaya malam.',
  },
  eternatus: {
    id: 'eternatus',
    dexNumber: 890,
    name: 'Eternatus',
    category: 'strong',
    types: ['Racun', 'Naga'],
    spritePath: '/assets/aistudio/eternatus_d307b476.png',
    spriteSize: 82,
    baseHp: 240,
    baseAtk: 164,
    baseDef: 114,
    baseSpd: 140,
    catchRate: 0.08,
    baseExpYield: 400,
    coinReward: 600,
    habitatArea: 'area_underwater',
    recommendedLevel: 70,
    isBoss: true,
    moves: [
      { id: 'dynamax_cannon', name: 'Dynamax Cannon', type: 'Naga', power: 100, accuracy: 100, description: 'Fires a tremendous core beam of cosmic dragon energy.' },
      { id: 'eternabeam', name: 'Eternabeam', type: 'Naga', power: 160, accuracy: 90, description: 'The user unleashes its ultimate destructive power.' },
      { id: 'sludge_wave', name: 'Sludge Wave', type: 'Racun', power: 95, accuracy: 100, description: 'Waves of toxic sludge engulf the battlefield.' },
      { id: 'flamethrower', name: 'Flamethrower', type: 'Api', power: 90, accuracy: 100, description: 'Scorching cosmic flames.' },
    ],
    description: 'Naga alien raksasa misterius yang menjadi sumber fenomena Dynamax dan energi abadi.',
  },
  jirachi: {
    id: 'jirachi',
    dexNumber: 385,
    name: 'Jirachi',
    category: 'median',
    types: ['Baja', 'Psikis'],
    spritePath: '/assets/aistudio/jirachi_f44127b4.png',
    spriteSize: 64,
    baseHp: 200,
    baseAtk: 118,
    baseDef: 118,
    baseSpd: 118,
    catchRate: 0.18,
    baseExpYield: 270,
    coinReward: 300,
    habitatArea: 'area_3a',
    recommendedLevel: 50,
    moves: [
      { id: 'doom_desire', name: 'Doom Desire', type: 'Baja', power: 140, accuracy: 100, description: 'Gathers sunlight and attacks two turns later with light power.' },
      { id: 'psychic', name: 'Psychic', type: 'Psikis', power: 90, accuracy: 100, description: 'A strong telekinetic wave.' },
      { id: 'flash_cannon', name: 'Flash Cannon', type: 'Baja', power: 80, accuracy: 100, description: 'Steel light beam.' },
      { id: 'swift', name: 'Swift', type: 'Normal', power: 60, accuracy: 100, description: 'Star-shaped rays that never miss.' },
    ],
    description: 'Hanya terbangun selama 7 hari setiap 1.000 tahun untuk mengabulkan segala permohonan tulus.',
  },
  melmetal: {
    id: 'melmetal',
    dexNumber: 809,
    name: 'Melmetal',
    category: 'median',
    types: ['Baja'],
    spritePath: '/assets/aistudio/melmetal_4c723df3.png',
    spriteSize: 78,
    baseHp: 235,
    baseAtk: 154,
    baseDef: 116,
    baseSpd: 46,
    catchRate: 0.12,
    baseExpYield: 300,
    coinReward: 350,
    habitatArea: 'area_2c',
    recommendedLevel: 40,
    moves: [
      { id: 'double_iron_bash', name: 'Double Iron Bash', type: 'Baja', power: 120, accuracy: 100, description: 'Spins its heavy nuts to strike twice with immense momentum.' },
      { id: 'earthquake', name: 'Earthquake', type: 'Tanah', power: 100, accuracy: 100, description: 'Massive ground shockwave.' },
      { id: 'thunder_punch', name: 'Thunder Punch', type: 'Listrik', power: 75, accuracy: 100, description: 'Electrified heavy metal fist.' },
      { id: 'superpower', name: 'Superpower', type: 'Normal', power: 120, accuracy: 100, description: 'Attacks with great power at the cost of lowered stats.' },
    ],
    description: 'Pokémon raksasa logam cair berkekuatan fisik dahsyat yang dipuja sejak zaman kuno.',
  },
  deoxis: {
    id: 'deoxis',
    dexNumber: 386,
    name: 'Deoxys',
    category: 'strong',
    types: ['Psikis'],
    spritePath: '/assets/aistudio/deoxis_9957c0b4.png',
    spriteSize: 74,
    baseHp: 164,
    baseAtk: 190,
    baseDef: 69,
    baseSpd: 182,
    catchRate: 0.10,
    baseExpYield: 350,
    coinReward: 500,
    habitatArea: 'area_1c',
    recommendedLevel: 70,
    isBoss: true,
    moves: [
      { id: 'psycho_boost', name: 'Psycho Boost', type: 'Psikis', power: 140, accuracy: 90, description: 'Attacks with all its psychic power, then lowers its special attack.' },
      { id: 'psychic', name: 'Psychic', type: 'Psikis', power: 90, accuracy: 100, description: 'Strong telekinetic blast.' },
      { id: 'hyper_beam', name: 'Hyper Beam', type: 'Normal', power: 150, accuracy: 90, description: 'Ultimate destructive beam.' },
      { id: 'shadow_ball', name: 'Shadow Ball', type: 'Hantu', power: 80, accuracy: 100, description: 'Dark energy orb.' },
    ],
    description: 'Berasal dari virus alien di luar angkasa yang mengalami mutasi akibat paparan sinar laser.',
  },
  shaymin: {
    id: 'shaymin',
    dexNumber: 492,
    name: 'Shaymin',
    category: 'median',
    types: ['Rumput'],
    spritePath: '/assets/aistudio/shaymin_192ecc77.png',
    spriteSize: 64,
    baseHp: 200,
    baseAtk: 118,
    baseDef: 118,
    baseSpd: 118,
    catchRate: 0.20,
    baseExpYield: 270,
    coinReward: 250,
    habitatArea: 'area_3c',
    recommendedLevel: 40,
    moves: [
      { id: 'seed_flare', name: 'Seed Flare', type: 'Rumput', power: 120, accuracy: 85, description: 'Generates a shockwave from seeds to blast the foe.' },
      { id: 'energy_ball', name: 'Energy Ball', type: 'Rumput', power: 90, accuracy: 100, description: 'Draws power from nature and fires it.' },
      { id: 'earth_power', name: 'Earth Power', type: 'Tanah', power: 90, accuracy: 100, description: 'Geothermal eruption.' },
      { id: 'psychic', name: 'Psychic', type: 'Psikis', power: 90, accuracy: 100, description: 'Telekinetic blast.' },
    ],
    description: 'Mampu menyerap racun di udara dan seketika mengubah tanah gersang menjadi padang bunga mekar.',
  },
  magearna: {
    id: 'magearna',
    dexNumber: 801,
    name: 'Magearna',
    category: 'median',
    types: ['Baja', 'Psikis'],
    spritePath: '/assets/aistudio/magearna_43e99c61.png',
    spriteSize: 70,
    baseHp: 184,
    baseAtk: 144,
    baseDef: 134,
    baseSpd: 84,
    catchRate: 0.15,
    baseExpYield: 300,
    coinReward: 350,
    habitatArea: 'area_4c',
    recommendedLevel: 70,
    moves: [
      { id: 'fleur_cannon', name: 'Fleur Cannon', type: 'Psikis', power: 130, accuracy: 90, description: 'Unleashes a beam of pure soul energy.' },
      { id: 'flash_cannon', name: 'Flash Cannon', type: 'Baja', power: 80, accuracy: 100, description: 'Steel light beam.' },
      { id: 'aura_sphere', name: 'Aura Sphere', type: 'Psikis', power: 80, accuracy: 100, description: 'Focused aura blast.' },
      { id: 'iron_head', name: 'Iron Head', type: 'Baja', power: 80, accuracy: 100, description: 'Steel-hard headbutt.' },
    ],
    description: 'Pokémon buatan manusia 500 tahun lalu yang digerakkan oleh Soul-Heart di dadanya.',
  },
  diancie: {
    id: 'diancie',
    dexNumber: 719,
    name: 'Diancie',
    category: 'median',
    types: ['Tanah', 'Normal'],
    spritePath: '/assets/aistudio/diancie_098efcbc.png',
    spriteSize: 68,
    baseHp: 155,
    baseAtk: 132,
    baseDef: 178,
    baseSpd: 72,
    catchRate: 0.18,
    baseExpYield: 300,
    coinReward: 350,
    habitatArea: 'area_2a',
    recommendedLevel: 60,
    moves: [
      { id: 'diamond_storm', name: 'Diamond Storm', type: 'Tanah', power: 100, accuracy: 95, description: 'Whips up a storm of diamonds to damage the foe.' },
      { id: 'moonblast', name: 'Moonblast', type: 'Normal', power: 95, accuracy: 100, description: 'Radiant lunar energy blast.' },
      { id: 'earth_power', name: 'Earth Power', type: 'Tanah', power: 90, accuracy: 100, description: 'Geothermal energy.' },
      { id: 'ancient_power', name: 'Ancient Power', type: 'Psikis', power: 60, accuracy: 100, description: 'Primordial gemstone energy.' },
    ],
    description: 'Mampu memadatkan karbon di udara secara instan untuk menciptakan berlian berkilau abadi.',
  },
  mr_mime: {
    id: 'mr_mime',
    dexNumber: 122,
    name: 'Mr. Mime',
    category: 'basic',
    types: ['Psikis', 'Normal'],
    spritePath: '/assets/aistudio/mr_mime_9c46e520.png',
    spriteSize: 64,
    baseHp: 130,
    baseAtk: 100,
    baseDef: 105,
    baseSpd: 90,
    catchRate: 0.35,
    baseExpYield: 161,
    coinReward: 160,
    habitatArea: 'area_4c',
    recommendedLevel: 30,
    moves: [
      { id: 'psychic', name: 'Psychic', type: 'Psikis', power: 90, accuracy: 100, description: 'Strong telekinetic wave.' },
      { id: 'dazzling_gleam', name: 'Dazzling Gleam', type: 'Normal', power: 80, accuracy: 100, description: 'Emits a powerful flash of dazzling light.' },
      { id: 'shadow_ball', name: 'Shadow Ball', type: 'Hantu', power: 80, accuracy: 100, description: 'Hurls a shadowy blob at the target.' },
      { id: 'thunderbolt', name: 'Thunderbolt', type: 'Listrik', power: 90, accuracy: 100, description: 'Strong electrical strike.' },
    ],
    description: 'Ahli pantomim yang mampu memadatkan udara di sekitarnya menjadi dinding pelindung tak kasatmata.',
  },
  mr_rime: {
    id: 'mr_rime',
    dexNumber: 866,
    name: 'Mr. Rime',
    category: 'basic',
    types: ['Es', 'Psikis'],
    spritePath: '/assets/aistudio/mr_rime_a13c9d32.png',
    spriteSize: 66,
    baseHp: 170,
    baseAtk: 110,
    baseDef: 90,
    baseSpd: 75,
    catchRate: 0.30,
    baseExpYield: 182,
    coinReward: 190,
    habitatArea: 'area_4c',
    recommendedLevel: 40,
    moves: [
      { id: 'freeze_dry', name: 'Freeze-Dry', type: 'Es', power: 85, accuracy: 100, description: 'Rapidly cools the target with frigid tap-dance energy.' },
      { id: 'psychic', name: 'Psychic', type: 'Psikis', power: 90, accuracy: 100, description: 'Strong telekinetic wave.' },
      { id: 'ice_beam', name: 'Ice Beam', type: 'Es', power: 90, accuracy: 100, description: 'Frigid freezing beam.' },
      { id: 'shadow_ball', name: 'Shadow Ball', type: 'Hantu', power: 80, accuracy: 100, description: 'Hurls a shadowy blob at the target.' },
    ],
    description: 'Penari tap jenaka yang memanipulasi tongkat esnya untuk melancarkan serangan psikis dingin.',
  },
  scizor: {
    id: 'scizor',
    dexNumber: 212,
    name: 'Scizor',
    category: 'basic',
    types: ['Serangga', 'Baja'],
    spritePath: '/assets/aistudio/scissor_67765e30.png',
    spriteSize: 68,
    baseHp: 160,
    baseAtk: 130,
    baseDef: 115,
    baseSpd: 68,
    catchRate: 0.25,
    baseExpYield: 195,
    coinReward: 210,
    habitatArea: 'area_4c',
    recommendedLevel: 50,
    moves: [
      { id: 'bullet_punch', name: 'Bullet Punch', type: 'Baja', power: 75, accuracy: 100, description: 'Strikes with steel-hard pincers as fast as a bullet.' },
      { id: 'x_scissor', name: 'X-Scissor', type: 'Serangga', power: 80, accuracy: 100, description: 'Slashes the target with crossed steel pincers.' },
      { id: 'iron_head', name: 'Iron Head', type: 'Baja', power: 80, accuracy: 100, description: 'Steel-hard headbutt.' },
      { id: 'aerial_ace', name: 'Aerial Ace', type: 'Terbang', power: 65, accuracy: 100, description: 'Fast slicing strike from the air.' },
    ],
    description: 'Memiliki capit baja berpola mata predator yang menghancurkan objek keras dalam sekejap.',
  },
  pinsir: {
    id: 'pinsir',
    dexNumber: 127,
    name: 'Pinsir',
    category: 'basic',
    types: ['Serangga'],
    spritePath: '/assets/aistudio/pinsir_badba34a.png',
    spriteSize: 66,
    baseHp: 155,
    baseAtk: 128,
    baseDef: 100,
    baseSpd: 85,
    catchRate: 0.35,
    baseExpYield: 175,
    coinReward: 170,
    habitatArea: 'area_2a',
    recommendedLevel: 30,
    moves: [
      { id: 'x_scissor', name: 'X-Scissor', type: 'Serangga', power: 80, accuracy: 100, description: 'Fierce pincer slash.' },
      { id: 'close_combat', name: 'Close Combat', type: 'Normal', power: 110, accuracy: 100, description: 'All-out physical assault at close range.' },
      { id: 'earthquake', name: 'Earthquake', type: 'Tanah', power: 100, accuracy: 100, description: 'Massive ground shockwave.' },
      { id: 'stone_edge', name: 'Stone Edge', type: 'Tanah', power: 95, accuracy: 85, description: 'Stabs the target with sharpened stones.' },
    ],
    description: 'Menjepit lawan dengan sepasang tanduk raksasa berduri hingga remuk tak berdaya.',
  },
  chien_pao: {
    id: 'chien_pao',
    dexNumber: 1002,
    name: 'Chien-Pao',
    category: 'strong',
    types: ['Es', 'Hantu'],
    spritePath: '/assets/aistudio/chien-pao_4b45094d.png',
    spriteSize: 72,
    baseHp: 190,
    baseAtk: 150,
    baseDef: 105,
    baseSpd: 145,
    catchRate: 0.12,
    baseExpYield: 320,
    coinReward: 480,
    habitatArea: 'area_2a',
    recommendedLevel: 70,
    isBoss: true,
    moves: [
      { id: 'icicle_crash', name: 'Icicle Crash', type: 'Es', power: 95, accuracy: 95, description: 'Drops huge jagged icicles onto the target.' },
      { id: 'crunch', name: 'Crunch', type: 'Hantu', power: 85, accuracy: 100, description: 'Crunches down with ice-sword fangs.' },
      { id: 'sacred_sword', name: 'Sacred Sword', type: 'Normal', power: 90, accuracy: 100, description: 'Slashes cleanly with twin fang blades.' },
      { id: 'blizzard', name: 'Blizzard', type: 'Es', power: 110, accuracy: 80, description: 'Howling snowstorm that freezes everything.' },
    ],
    description: 'Harta bencana berwujud macan salju yang membekukan amarah masa lalu ke dalam sepasang pedang taring es.',
  },
  scolipede: {
    id: 'scolipede',
    dexNumber: 545,
    name: 'Scolipede',
    category: 'basic',
    types: ['Serangga', 'Racun'],
    spritePath: '/assets/aistudio/scolipede_1e804ecd.png',
    spriteSize: 70,
    baseHp: 150,
    baseAtk: 112,
    baseDef: 92,
    baseSpd: 115,
    catchRate: 0.32,
    baseExpYield: 205,
    coinReward: 190,
    habitatArea: 'area_2b',
    recommendedLevel: 40,
    moves: [
      { id: 'megahorn', name: 'Megahorn', type: 'Serangga', power: 115, accuracy: 85, description: 'Rams the target furiously with massive horns.' },
      { id: 'poison_jab', name: 'Poison Jab', type: 'Racun', power: 80, accuracy: 100, description: 'Stabs the target with toxic tentacles.' },
      { id: 'earthquake', name: 'Earthquake', type: 'Tanah', power: 100, accuracy: 100, description: 'Massive ground shockwave.' },
      { id: 'x_scissor', name: 'X-Scissor', type: 'Serangga', power: 80, accuracy: 100, description: 'Crossed scythe slash.' },
    ],
    description: 'Lipan raksasa agresif yang menerjang mangsa dengan kecepatan tinggi dan tanduk beracun mematikan.',
  },
  buzzwole: {
    id: 'buzzwole',
    dexNumber: 794,
    name: 'Buzzwole',
    category: 'median',
    types: ['Serangga', 'Normal'],
    spritePath: '/assets/aistudio/buzzwole_b968d3f7.png',
    spriteSize: 72,
    baseHp: 198,
    baseAtk: 142,
    baseDef: 132,
    baseSpd: 79,
    catchRate: 0.18,
    baseExpYield: 285,
    coinReward: 340,
    habitatArea: 'area_3c',
    recommendedLevel: 50,
    moves: [
      { id: 'lunge', name: 'Lunge', type: 'Serangga', power: 85, accuracy: 100, description: 'Lunges at the target with overwhelming muscle force.' },
      { id: 'superpower', name: 'Superpower', type: 'Normal', power: 120, accuracy: 100, description: 'Unleashes colossal punching power.' },
      { id: 'leech_life', name: 'Leech Life', type: 'Serangga', power: 80, accuracy: 100, description: 'Drains energy from the target with its proboscis.' },
      { id: 'earthquake', name: 'Earthquake', type: 'Tanah', power: 100, accuracy: 100, description: 'Shakes the earth with a thunderous slam.' },
    ],
    description: 'Ultra Beast berotot baja yang gemar memamerkan kekuatan tubuhnya sebelum melepaskan pukulan penghancur.',
  },
  cleavor: {
    id: 'cleavor',
    dexNumber: 900,
    name: 'Kleavor',
    category: 'basic',
    types: ['Serangga', 'Tanah'],
    spritePath: '/assets/aistudio/cleavor_58e2ac2b.png',
    spriteSize: 68,
    baseHp: 160,
    baseAtk: 135,
    baseDef: 98,
    baseSpd: 85,
    catchRate: 0.25,
    baseExpYield: 198,
    coinReward: 210,
    habitatArea: 'area_3c',
    recommendedLevel: 40,
    moves: [
      { id: 'stone_axe', name: 'Stone Axe', type: 'Tanah', power: 95, accuracy: 90, description: 'Swings jagged stone axes with crushing force.' },
      { id: 'x_scissor', name: 'X-Scissor', type: 'Serangga', power: 80, accuracy: 100, description: 'Crossed blade slash.' },
      { id: 'close_combat', name: 'Close Combat', type: 'Normal', power: 110, accuracy: 100, description: 'Relentless close-quarters assault.' },
      { id: 'aerial_ace', name: 'Aerial Ace', type: 'Terbang', power: 65, accuracy: 100, description: 'Swift unavoidable slash.' },
    ],
    description: 'Belalang purba berlengan kapak batu tajam yang mengukir tebing bebatuan dengan satu tebasan.',
  },
  centiskorch: {
    id: 'centiskorch',
    dexNumber: 851,
    name: 'Centiskorch',
    category: 'basic',
    types: ['Api', 'Serangga'],
    spritePath: '/assets/aistudio/centsikorch_846b6286.png',
    spriteSize: 70,
    baseHp: 185,
    baseAtk: 120,
    baseDef: 90,
    baseSpd: 75,
    catchRate: 0.26,
    baseExpYield: 184,
    coinReward: 200,
    habitatArea: 'area_2d',
    recommendedLevel: 50,
    moves: [
      { id: 'fire_lash', name: 'Fire Lash', type: 'Api', power: 85, accuracy: 100, description: 'Strikes the target with a burning whip-like body.' },
      { id: 'leech_life', name: 'Leech Life', type: 'Serangga', power: 80, accuracy: 100, description: 'Absorbs energy through a fierce bite.' },
      { id: 'flare_blitz', name: 'Flare Blitz', type: 'Api', power: 115, accuracy: 95, description: 'Cloaks itself in flame and charges.' },
      { id: 'crunch', name: 'Crunch', type: 'Hantu', power: 80, accuracy: 100, description: 'Crushes with glowing fangs.' },
    ],
    description: 'Menghasilkan panas lebih dari 800 derajat Celsius di bagian perutnya untuk menyemburkan cambuk api.',
  },
  armaldo: {
    id: 'armaldo',
    dexNumber: 348,
    name: 'Armaldo',
    category: 'basic',
    types: ['Tanah', 'Serangga'],
    spritePath: '/assets/aistudio/armaldo_0c06a92d.png',
    spriteSize: 68,
    baseHp: 165,
    baseAtk: 125,
    baseDef: 105,
    baseSpd: 55,
    catchRate: 0.28,
    baseExpYield: 178,
    coinReward: 190,
    habitatArea: 'area_3a',
    recommendedLevel: 40,
    moves: [
      { id: 'rock_blast', name: 'Rock Blast', type: 'Tanah', power: 85, accuracy: 95, description: 'Hurls hardened boulders at the target.' },
      { id: 'x_scissor', name: 'X-Scissor', type: 'Serangga', power: 80, accuracy: 100, description: 'Slashes with massive armored claws.' },
      { id: 'aqua_tail', name: 'Aqua Tail', type: 'Air', power: 90, accuracy: 90, description: 'Swings its tail like a crashing ocean wave.' },
      { id: 'earthquake', name: 'Earthquake', type: 'Tanah', power: 100, accuracy: 100, description: 'Massive ground shockwave.' },
    ],
    description: 'Pokémon fosil lapis baja yang dulunya hidup di lautan kuno dan berburu mangsa di pesisir.',
  },
  baxcalibur: {
    id: 'baxcalibur',
    dexNumber: 998,
    name: 'Baxcalibur',
    category: 'strong',
    types: ['Naga', 'Es'],
    spritePath: '/assets/aistudio/baxcalibur_a84f278d.png',
    spriteSize: 72,
    baseHp: 215,
    baseAtk: 150,
    baseDef: 112,
    baseSpd: 96,
    catchRate: 0.16,
    baseExpYield: 300,
    coinReward: 380,
    habitatArea: 'area_4a',
    recommendedLevel: 50,
    moves: [
      { id: 'glaive_rush', name: 'Glaive Rush', type: 'Naga', power: 120, accuracy: 95, description: 'Charges forward recklessly to cleave the foe with its dorsal blade.' },
      { id: 'icicle_crash', name: 'Icicle Crash', type: 'Es', power: 90, accuracy: 90, description: 'Drops jagged icicles onto the target.' },
      { id: 'dragon_claw', name: 'Dragon Claw', type: 'Naga', power: 80, accuracy: 100, description: 'Sharp dragon claws slash.' },
      { id: 'earthquake', name: 'Earthquake', type: 'Tanah', power: 100, accuracy: 100, description: 'Massive ground shockwave.' },
    ],
    description: 'Menghamburkan hawa dingin dari bilah punggungnya lalu melesat menghantam lawan bak pedang raksasa.',
  },
  glastrier: {
    id: 'glastrier',
    dexNumber: 896,
    name: 'Glastrier',
    category: 'median',
    types: ['Es'],
    spritePath: '/assets/aistudio/glastrier_3205f726.png',
    spriteSize: 70,
    baseHp: 195,
    baseAtk: 145,
    baseDef: 132,
    baseSpd: 48,
    catchRate: 0.18,
    baseExpYield: 290,
    coinReward: 350,
    habitatArea: 'area_4b',
    recommendedLevel: 50,
    moves: [
      { id: 'icicle_crash', name: 'Icicle Crash', type: 'Es', power: 95, accuracy: 90, description: 'Fierce hail of sharp ice spikes.' },
      { id: 'heavy_slam', name: 'Heavy Slam', type: 'Baja', power: 100, accuracy: 100, description: 'Crushes the target beneath armored ice hooves.' },
      { id: 'high_horsepower', name: 'High Horsepower', type: 'Tanah', power: 95, accuracy: 95, description: 'Fiercely attacks using its entire massive body.' },
      { id: 'megahorn', name: 'Megahorn', type: 'Serangga', power: 110, accuracy: 85, description: 'Piercing charge with icy horn crest.' },
    ],
    description: 'Kuda perang bertopeng es super keras yang menghembuskan badai salju dari tapaknya.',
  },
  lilligant: {
    id: 'lilligant',
    dexNumber: 549,
    name: 'Lilligant',
    category: 'basic',
    types: ['Rumput'],
    spritePath: '/assets/aistudio/liligant_d4701f94.png',
    spriteSize: 68,
    baseHp: 160,
    baseAtk: 110,
    baseDef: 85,
    baseSpd: 112,
    catchRate: 0.30,
    baseExpYield: 180,
    coinReward: 200,
    habitatArea: 'area_2a',
    recommendedLevel: 40,
    moves: [
      { id: 'petal_dance', name: 'Petal Dance', type: 'Rumput', power: 95, accuracy: 100, description: 'Graceful dance of whirling flower petals.' },
      { id: 'gigadrain', name: 'Giga Drain', type: 'Rumput', power: 75, accuracy: 100, description: 'Absorbs half damage dealt to restore HP.' },
      { id: 'energy_ball', name: 'Energy Ball', type: 'Rumput', power: 90, accuracy: 100, description: 'Hurls nature energy orb.' },
      { id: 'quiver_dance', name: 'Quiver Dance', type: 'Normal', power: 60, accuracy: 100, description: 'Mystical dance boosting stats.' },
    ],
    description: 'Pokémon bunga anggun yang mengeluarkan aroma harum menenangkan.',
  },
  roserade: {
    id: 'roserade',
    dexNumber: 407,
    name: 'Roserade',
    category: 'basic',
    types: ['Rumput', 'Racun'],
    spritePath: '/assets/aistudio/roserade_a98c33e6.png',
    spriteSize: 70,
    baseHp: 165,
    baseAtk: 125,
    baseDef: 88,
    baseSpd: 115,
    catchRate: 0.25,
    baseExpYield: 210,
    coinReward: 240,
    habitatArea: 'area_2b',
    recommendedLevel: 50,
    moves: [
      { id: 'sludge_bomb', name: 'Sludge Bomb', type: 'Racun', power: 90, accuracy: 100, description: 'Toxic sludge bomb.' },
      { id: 'energy_ball', name: 'Energy Ball', type: 'Rumput', power: 90, accuracy: 100, description: 'Natural energy blast.' },
      { id: 'petal_blizzard', name: 'Petal Blizzard', type: 'Rumput', power: 90, accuracy: 100, description: 'Storm of sharp petals.' },
      { id: 'toxic_spike', name: 'Toxic Whip', type: 'Racun', power: 80, accuracy: 100, description: 'Venomous thorn strike.' },
    ],
    description: 'Memegang buket bunga beracun di tangan kanan dan kirinya dengan lihai.',
  },
  calyrex: {
    id: 'calyrex',
    dexNumber: 898,
    name: 'Calyrex',
    category: 'median',
    types: ['Psikis', 'Rumput'],
    spritePath: '/assets/aistudio/calirex_f03e2829.png',
    spriteSize: 72,
    baseHp: 195,
    baseAtk: 120,
    baseDef: 125,
    baseSpd: 95,
    catchRate: 0.15,
    baseExpYield: 280,
    coinReward: 350,
    habitatArea: 'area_2c',
    recommendedLevel: 50,
    moves: [
      { id: 'psychic', name: 'Psychic', type: 'Psikis', power: 90, accuracy: 100, description: 'Telekinetic mental strike.' },
      { id: 'energy_ball', name: 'Energy Ball', type: 'Rumput', power: 90, accuracy: 100, description: 'Royal botanical blast.' },
      { id: 'astral_barrage', name: 'Astral Barrage', type: 'Psikis', power: 100, accuracy: 100, description: 'Spiritual psychic barrage.' },
      { id: 'giga_drain', name: 'Giga Drain', type: 'Rumput', power: 75, accuracy: 100, description: 'Absorbing vitality.' },
    ],
    description: 'Raja agung masa lalu yang memerintah Tundra dengan kebijaksanaan spiritual.',
  },
  zarude: {
    id: 'zarude',
    dexNumber: 893,
    name: 'Zarude',
    category: 'strong',
    types: ['Rumput', 'Hantu'],
    spritePath: '/assets/aistudio/zarude_bf9244b4.png',
    spriteSize: 74,
    baseHp: 205,
    baseAtk: 142,
    baseDef: 115,
    baseSpd: 110,
    catchRate: 0.12,
    baseExpYield: 310,
    coinReward: 400,
    habitatArea: 'area_2a',
    recommendedLevel: 60,
    moves: [
      { id: 'jungle_healing', name: 'Jungle Healing', type: 'Rumput', power: 90, accuracy: 100, description: 'Heals using jungle energy vines.' },
      { id: 'power_whip', name: 'Power Whip', type: 'Rumput', power: 120, accuracy: 85, description: 'Violently lashes target with thick vines.' },
      { id: 'dark_pulse', name: 'Dark Pulse', type: 'Hantu', power: 80, accuracy: 100, description: 'Horrific dark aura.' },
      { id: 'close_combat', name: 'Close Combat', type: 'Normal', power: 100, accuracy: 100, description: 'Fierce flurry of strikes.' },
    ],
    description: 'Pokémon kera ganas yang hidup berkelompok di hutan lebat tak tertembus.',
  },
  wo_chien: {
    id: 'wo_chien',
    dexNumber: 1001,
    name: 'Wo-Chien',
    category: 'strong',
    types: ['Rumput', 'Hantu'],
    spritePath: '/assets/aistudio/wo-chien_c839a0ae.png',
    spriteSize: 76,
    baseHp: 215,
    baseAtk: 138,
    baseDef: 145,
    baseSpd: 82,
    catchRate: 0.10,
    baseExpYield: 320,
    coinReward: 420,
    habitatArea: 'area_2b',
    recommendedLevel: 60,
    moves: [
      { id: 'ruination', name: 'Ruination', type: 'Hantu', power: 100, accuracy: 90, description: 'Brings ruinous disaster upon target.' },
      { id: 'leaf_storm', name: 'Leaf Storm', type: 'Rumput', power: 130, accuracy: 90, description: 'Fierce storm of razor leaves.' },
      { id: 'shadow_ball', name: 'Shadow Ball', type: 'Hantu', power: 80, accuracy: 100, description: 'Dark spectral orb.' },
      { id: 'gigadrain', name: 'Giga Drain', type: 'Rumput', power: 75, accuracy: 100, description: 'Drains life energy.' },
    ],
    description: 'Keong kayu purba penjelmaan kebencian kuno yang merusak vegetasi sekitar.',
  },
  ogerpon: {
    id: 'ogerpon',
    dexNumber: 1017,
    name: 'Ogerpon',
    category: 'strong',
    types: ['Rumput'],
    spritePath: '/assets/aistudio/ogerpon_997271ed.png',
    spriteSize: 72,
    baseHp: 198,
    baseAtk: 146,
    baseDef: 112,
    baseSpd: 122,
    catchRate: 0.10,
    baseExpYield: 325,
    coinReward: 425,
    habitatArea: 'area_2d',
    recommendedLevel: 60,
    moves: [
      { id: 'ivy_cudgel', name: 'Ivy Cudgel', type: 'Rumput', power: 100, accuracy: 100, description: 'Fierce wooden club cudgel strike.' },
      { id: 'horn_leech', name: 'Horn Leech', type: 'Rumput', power: 85, accuracy: 100, description: 'Absorbs target vitality.' },
      { id: 'play_rough', name: 'Play Rough', type: 'Normal', power: 90, accuracy: 90, description: 'Playful savage assault.' },
      { id: 'spiky_shield', name: 'Spiky Shield', type: 'Rumput', power: 75, accuracy: 100, description: 'Spiked barrier counter.' },
    ],
    description: 'Topeng iblis bertuah yang lincah dengan kekuatan alam yang meluap.',
  },
  alakazam: {
    id: 'alakazam',
    dexNumber: 65,
    name: 'Alakazam',
    category: 'median',
    types: ['Psikis'],
    spritePath: '/assets/aistudio/alakazam_6a529a74.png',
    spriteSize: 68,
    baseHp: 158,
    baseAtk: 146,
    baseDef: 92,
    baseSpd: 142,
    catchRate: 0.22,
    baseExpYield: 265,
    coinReward: 290,
    habitatArea: 'area_4b',
    recommendedLevel: 50,
    moves: [
      { id: 'psychic', name: 'Psychic', type: 'Psikis', power: 90, accuracy: 100, description: 'Strong telekinetic blast.' },
      { id: 'psyshock', name: 'Psyshock', type: 'Psikis', power: 80, accuracy: 100, description: 'Materializes psychic waves to attack physically.' },
      { id: 'shadow_ball', name: 'Shadow Ball', type: 'Hantu', power: 80, accuracy: 100, description: 'Hurls a shadowy blob at the target.' },
      { id: 'energy_ball', name: 'Energy Ball', type: 'Rumput', power: 90, accuracy: 100, description: 'Draws power from nature and fires it.' },
    ],
    description: 'Pokémon psikis berotak super tajam yang mengendalikan dua sendok dengan kekuatan telekinesis.',
  },
  marshadow: {
    id: 'marshadow',
    dexNumber: 802,
    name: 'Marshadow',
    category: 'strong',
    types: ['Hantu', 'Normal'],
    spritePath: '/assets/aistudio/marshadow_94c7310f.png',
    spriteSize: 64,
    baseHp: 185,
    baseAtk: 148,
    baseDef: 102,
    baseSpd: 138,
    catchRate: 0.14,
    baseExpYield: 295,
    coinReward: 360,
    habitatArea: 'area_4d',
    recommendedLevel: 50,
    moves: [
      { id: 'spectral_thief', name: 'Spectral Thief', type: 'Hantu', power: 95, accuracy: 100, description: 'Strikes cleanly from within the target shadow.' },
      { id: 'close_combat', name: 'Close Combat', type: 'Normal', power: 110, accuracy: 100, description: 'Unleashes rapid shadow martial strikes.' },
      { id: 'shadow_sneak', name: 'Shadow Sneak', type: 'Hantu', power: 75, accuracy: 100, description: 'Extends shadow to strike swiftly.' },
      { id: 'ice_punch', name: 'Ice Punch', type: 'Es', power: 80, accuracy: 100, description: 'Icy martial punch.' },
    ],
    description: 'Pokémon mistis penghuni bayangan yang mampu menyelinap dan meniru teknik tarung lawan.',
  },
};

export const POKEMON_LIST = Object.values(POKEMON_SPECIES);
export const REGULAR_POKEMON_LIST = POKEMON_LIST.filter(
  (sp) => sp.id !== 'mega_mewtwo_x' && sp.id !== 'mega_mewtwo_y'
);

export const FUSION_FORMS: Record<FusionFormId, FusionFormDef> = {
  pikamew: {
    id: 'pikamew',
    name: 'Pikamew',
    types: ['Listrik', 'Psikis'],
    spritePath: '/assets/aistudio/pikamew_f5f18366.png',
    requiredSpeciesIds: ['pikachu', 'mew'],
    statMultiplier: 1.5,
    moves: [
      { id: 'thunderbolt', name: 'Thunderbolt', type: 'Listrik', power: 90, accuracy: 100, description: 'Strong electrical strike.' },
      { id: 'psychic', name: 'Psychic', type: 'Psikis', power: 90, accuracy: 100, description: 'Telekinetic blast.' },
      { id: 'aura_sphere', name: 'Aura Sphere', type: 'Psikis', power: 80, accuracy: 100, description: 'Focused aura blast.' },
      { id: 'thunder_wave', name: 'Thunder Wave', type: 'Listrik', power: 75, accuracy: 100, description: 'Shockwave.' },
    ],
    description: 'Gabungan Pikachu dan Mew.',
  },
  pikamewth: {
    id: 'pikamewth',
    name: 'Pikamewth',
    types: ['Listrik', 'Normal'],
    spritePath: '/assets/aistudio/meothchu_088739a6.png',
    requiredSpeciesIds: ['pikachu', 'meowth'],
    statMultiplier: 1.4,
    moves: [
      { id: 'thunderbolt', name: 'Thunderbolt', type: 'Listrik', power: 90, accuracy: 100, description: 'Strong electrical strike.' },
      { id: 'pay_day', name: 'Pay Day', type: 'Normal', power: 40, accuracy: 100, description: 'Coin toss attack.' },
      { id: 'quick_attack', name: 'Quick Attack', type: 'Normal', power: 40, accuracy: 100, description: 'Fast rush.' },
      { id: 'iron_tail', name: 'Iron Tail', type: 'Baja', power: 100, accuracy: 75, description: 'Steel tail strike.' },
    ],
    description: 'Gabungan Pikachu dan Meowth.',
  },
  mewmeoth: {
    id: 'mewmeoth',
    name: 'Mewmeoth',
    types: ['Psikis', 'Normal'],
    spritePath: '/assets/aistudio/memeowth_dc21a341.png',
    requiredSpeciesIds: ['mew', 'meowth'],
    statMultiplier: 1.45,
    moves: [
      { id: 'psychic', name: 'Psychic', type: 'Psikis', power: 90, accuracy: 100, description: 'Telekinetic blast.' },
      { id: 'pay_day', name: 'Pay Day', type: 'Normal', power: 40, accuracy: 100, description: 'Coin toss attack.' },
      { id: 'shadow_ball', name: 'Shadow Ball', type: 'Hantu', power: 80, accuracy: 100, description: 'Dark energy orb.' },
      { id: 'scratch', name: 'Scratch', type: 'Normal', power: 40, accuracy: 100, description: 'Sharp claws rake.' },
    ],
    description: 'Gabungan Mew dan Meowth.',
  },
  macevi: {
    id: 'macevi',
    name: 'Macevi',
    types: ['Psikis', 'Api'],
    spritePath: '/assets/aistudio/macevi_e940c5d5.png',
    requiredSpeciesIds: ['mew', 'charizard'],
    statMultiplier: 1.6,
    moves: [
      { id: 'flamethrower', name: 'Flamethrower', type: 'Api', power: 90, accuracy: 100, description: 'Blazing fire stream.' },
      { id: 'psychic', name: 'Psychic', type: 'Psikis', power: 90, accuracy: 100, description: 'Telekinetic blast.' },
      { id: 'dragon_claw', name: 'Dragon Claw', type: 'Naga', power: 80, accuracy: 100, description: 'Dragon slash.' },
      { id: 'fire_blast', name: 'Fire Blast', type: 'Api', power: 110, accuracy: 85, description: 'Intense fire explosion.' },
    ],
    description: 'Fusion eksperimental Mew dan Charizard.',
  },
  starnix: {
    id: 'starnix',
    name: 'Starnix',
    types: ['Air', 'Baja'],
    spritePath: '/assets/aistudio/starnix_7f7a1a4d.png',
    requiredSpeciesIds: ['starmie', 'steelix'],
    statMultiplier: 1.5,
    moves: [
      { id: 'surf', name: 'Surf', type: 'Air', power: 90, accuracy: 100, description: 'Tidal wave.' },
      { id: 'meteor_mash', name: 'Meteor Mash', type: 'Baja', power: 90, accuracy: 90, description: 'Punch like meteor.' },
      { id: 'psychic', name: 'Psychic', type: 'Psikis', power: 90, accuracy: 100, description: 'Telekinetic blast.' },
      { id: 'earthquake', name: 'Earthquake', type: 'Tanah', power: 100, accuracy: 100, description: 'Ground tremor.' },
    ],
    description: 'Fusion Starmie dan Steelix.',
  },
  marsmemew: {
    id: 'marsmemew',
    name: 'Marsmemew',
    types: ['Hantu', 'Psikis'],
    spritePath: '/assets/aistudio/marsmemew_6c0eb2d1.png',
    requiredSpeciesIds: ['marshadow', 'mew'],
    statMultiplier: 1.6,
    moves: [
      { id: 'spectral_thief', name: 'Spectral Thief', type: 'Hantu', power: 95, accuracy: 100, description: 'Strikes swiftly from the target shadow.' },
      { id: 'psychic', name: 'Psychic', type: 'Psikis', power: 90, accuracy: 100, description: 'Strong telekinetic blast.' },
      { id: 'shadow_ball', name: 'Shadow Ball', type: 'Hantu', power: 85, accuracy: 100, description: 'Dark spectral energy orb.' },
      { id: 'aura_sphere', name: 'Aura Sphere', type: 'Psikis', power: 85, accuracy: 100, description: 'Focused aura blast.' },
    ],
    description: 'Fusion mistis legendaris Marshadow dan Mew dengan kekuatan bayangan serta psikis.',
  },
  snorduck: {
    id: 'snorduck',
    name: 'Snorduck',
    types: ['Normal', 'Air'],
    spritePath: '/assets/aistudio/snorduck_88cdbaa7.png',
    requiredSpeciesIds: ['snorlax', 'psyduck'],
    statMultiplier: 1.5,
    moves: [
      { id: 'body_slam', name: 'Body Slam', type: 'Normal', power: 90, accuracy: 100, description: 'Massive full-body slam.' },
      { id: 'hydro_pump', name: 'Hydro Pump', type: 'Air', power: 110, accuracy: 85, description: 'High-pressure water blast.' },
      { id: 'zen_headbutt', name: 'Zen Headbutt', type: 'Psikis', power: 85, accuracy: 95, description: 'Psychic-charged headbutt.' },
      { id: 'heavy_slam', name: 'Heavy Slam', type: 'Baja', power: 95, accuracy: 95, description: 'Crushing heavyweight impact.' },
    ],
    description: 'Gabungan Snorlax dan Psyduck dengan ketahanan raksasa dan semburan air psikis.',
  },
  mr_mimirie: {
    id: 'mr_mimirie',
    name: 'Mr. Mimirie',
    types: ['Psikis', 'Es'],
    spritePath: '/assets/aistudio/mr_mimirie_447a6371.png',
    requiredSpeciesIds: ['mr_mime', 'mr_rime'],
    statMultiplier: 1.5,
    moves: [
      { id: 'psychic', name: 'Psychic', type: 'Psikis', power: 90, accuracy: 100, description: 'Strong telekinetic blast.' },
      { id: 'freeze_dry', name: 'Freeze-Dry', type: 'Es', power: 85, accuracy: 100, description: 'Freezing wave that chills any foe.' },
      { id: 'dazzling_gleam', name: 'Dazzling Gleam', type: 'Psikis', power: 85, accuracy: 100, description: 'Flash of dazzling psychic light.' },
      { id: 'blizzard', name: 'Blizzard', type: 'Es', power: 110, accuracy: 80, description: 'Howling icy tempest.' },
    ],
    description: 'Fusion Mr. Mime dan Mr. Rime yang memadukan pantonim psikis dengan tongkat es.',
  },
};

export const FUSION_FORM_LIST = Object.values(FUSION_FORMS);

export const HYPER_MIN_LEVEL = 80;
export const HYPER_DAMAGE_RESISTANCE_MULT = 0.75;

export const HYPER_FORMS: Record<HyperFormId, HyperFormDef> = {
  arceus: {
    id: 'arceus',
    name: 'Arceus',
    types: ['Normal'],
    spritePath: '/assets/aistudio/arceus_a2d9f462.png',
    recipes: [
      ['pikachu', 'starmie', 'steelix'],
      ['ditto', 'mew'],
      ['venusaur', 'charizard', 'blastoise'],
    ],
    powerMultiplierVsArceus: 1.0,
    resistanceMultiplier: HYPER_DAMAGE_RESISTANCE_MULT,
    accentColor: '#CA8A04',
    moves: [
      { id: 'judgment', name: 'Judgment', type: 'Normal', power: 115, accuracy: 100, description: 'Cahaya penghakiman absolut yang menghancurkan lawan.' },
      { id: 'hyper_beam', name: 'Hyper Beam', type: 'Normal', power: 120, accuracy: 90, description: 'Sinar energi puncak berdaya hancur besar.' },
      { id: 'cosmic_ray', name: 'Cosmic Ray', type: 'Psikis', power: 95, accuracy: 100, description: 'Gelombang kosmik penembus pertahanan.' },
      { id: 'earth_power', name: 'Earth Power', type: 'Tanah', power: 95, accuracy: 100, description: 'Retakan energi bumi dahsyat di bawah lawan.' },
    ],
    description:
      'Wujud Hyper pencipta bertipe Normal dengan daya tahan tinggi (damage masuk 0.75×). Kekuatan +5% di atas Pokémon Mega/Fusion terkuat.',
  },
  shadow_arceus: {
    id: 'shadow_arceus',
    name: 'Shadow Arceus',
    types: ['Normal'],
    spritePath: '/assets/aistudio/shadow_arceus_c3dd782f.png',
    recipes: [
      ['meowth', 'weezing', 'arbok'],
      ['ditto', 'marshadow'],
      ['mew', 'marshadow'],
      ['ditto', 'darkrai'],
      ['mew', 'darkrai'],
    ],
    powerMultiplierVsArceus: 1.0,
    resistanceMultiplier: HYPER_DAMAGE_RESISTANCE_MULT,
    accentColor: '#334155',
    moves: [
      { id: 'shadow_judgment', name: 'Shadow Judgment', type: 'Normal', power: 115, accuracy: 100, description: 'Hantaman siluet penghakiman pekat tanpa celah.' },
      { id: 'void_pulse', name: 'Void Pulse', type: 'Hantu', power: 100, accuracy: 100, description: 'Gelombang kekosongan dari dimensi bayangan.' },
      { id: 'giga_impact', name: 'Giga Impact', type: 'Normal', power: 120, accuracy: 90, description: 'Tubrukan bayangan berkecepatan tinggi.' },
      { id: 'night_eclipse', name: 'Night Eclipse', type: 'Hantu', power: 95, accuracy: 100, description: 'Kegelapan gerhana yang menekan lawan.' },
    ],
    description:
      'Wujud bayangan Hyper bertipe Normal dengan daya tahan tinggi (damage masuk 0.75×). Kekuatan setara Arceus.',
  },
  shine_arceus: {
    id: 'shine_arceus',
    name: 'Shine Arceus',
    types: ['Normal'],
    spritePath: '/assets/aistudio/shine_arceus_51b5baac.png',
    recipes: [
      ['kyogre', 'groudon', 'rayquaza'],
      ['reshiram', 'zekrom', 'kyurem'],
      ['xerneas', 'yveltal', 'zygarde'],
      ['solgaleo', 'lunala', 'nekrozma'],
    ],
    powerMultiplierVsArceus: 1.05,
    resistanceMultiplier: HYPER_DAMAGE_RESISTANCE_MULT,
    accentColor: '#0891B2',
    moves: [
      { id: 'prismatic_judgment', name: 'Prismatic Judgment', type: 'Normal', power: 125, accuracy: 100, description: 'Penghakiman cahaya pelangi terkuat di seluruh dunia.' },
      { id: 'radiant_beam', name: 'Radiant Beam', type: 'Normal', power: 115, accuracy: 100, description: 'Pancaran spektrum murni yang tak terhindarkan.' },
      { id: 'stellar_flare', name: 'Stellar Flare', type: 'Api', power: 105, accuracy: 95, description: 'Ledakan cahaya bintang yang membara.' },
      { id: 'astral_roar', name: 'Astral Roar', type: 'Naga', power: 105, accuracy: 95, description: 'Auman energi astral dari luar dimensi.' },
    ],
    description:
      'Wujud puncak Hyper bercahaya pelangi bertipe Normal dengan daya tahan tinggi (damage masuk 0.75×). Kekuatan +5% di atas Arceus.',
  },
};

export const HYPER_FORM_LIST = Object.values(HYPER_FORMS);

export const TRAINER_CHARACTERS: Record<TrainerCharacterId, TrainerCharacterDef> = {
  ash: {
    id: 'ash',
    name: 'Ash',
    role: 'Trainer Petualang',
    description: 'Pelatih penuh semangat petualangan.',
    frontPath: '/assets/aistudio/Ash_4971df5f.png',
    sheetPath: '/assets/aistudio/Ash_3_cbe547e2.png',
    sheetLayout: 'three_col',
    accentColor: '#EF4444',
  },
  misty: {
    id: 'misty',
    name: 'Misty',
    role: 'Ahli Tipe Air',
    description: 'Ahli Pokémon tipe air yang tangguh.',
    frontPath: '/assets/aistudio/misty_63279a50.webp',
    sheetPath: '/assets/aistudio/misty_3_81f0a75c.png',
    sheetLayout: 'two_row',
    accentColor: '#3B82F6',
  },
  brock: {
    id: 'brock',
    name: 'Brock',
    role: 'Pemimpin Gym',
    description: 'Pemimpin gym berhati baja.',
    frontPath: '/assets/aistudio/Brock_dce863fb.png',
    sheetPath: '/assets/aistudio/Brock_3_43abed9a.png',
    sheetLayout: 'three_col',
    accentColor: '#B45309',
  },
};

export const TRAINER_CHARACTER_LIST = Object.values(TRAINER_CHARACTERS);
export const STARTER_SPECIES_IDS: StarterSpeciesId[] = ['pikachu', 'celebi', 'manaphy', 'victini', 'meowth'];

export interface MegaFormDef {
  id: string;
  name: string;
  baseSpeciesId: string;
  overrideSpeciesId?: string;
  overrideTypes?: PokemonType[];
  spritePath: string;
  description: string;
}

export const MEGA_FORM_SPECS: MegaFormDef[] = [
  {
    id: 'mega_mewtwo_x',
    name: 'Mega Mewtwo X',
    baseSpeciesId: 'mewtwo',
    overrideSpeciesId: 'mega_mewtwo_x',
    spritePath: '/assets/aistudio/mega_mewtwo_x_1bbe2d29.png',
    description:
      'Wujud Mega Mewtwo X dengan kekuatan fisik dan daya serang jarak dekat ekstrem.',
  },
  {
    id: 'mega_mewtwo_y',
    name: 'Mega Mewtwo Y',
    baseSpeciesId: 'mewtwo',
    overrideSpeciesId: 'mega_mewtwo_y',
    spritePath: '/assets/aistudio/mega_mewtwo_y_152e53b1.png',
    description:
      'Wujud Mega Mewtwo Y dengan energi psikis murni serta kecepatan tinggi.',
  },
  {
    id: 'mega_rayquaza',
    name: 'Mega Rayquaza',
    baseSpeciesId: 'rayquaza',
    spritePath: '/assets/aistudio/mega_rayquaza_2cf3cf60.png',
    description:
      'Evolusi Mega penguasa langit yang melipatgandakan seluruh kekuatan tempur 1.5×.',
  },
  {
    id: 'primal_groudon',
    name: 'Primal Groudon',
    baseSpeciesId: 'groudon',
    spritePath: '/assets/aistudio/primal_groudan_6158dd74.png',
    description:
      'Kebangkitan purba Groudon dengan energi magma membara dan kekuatan 1.5×.',
  },
  {
    id: 'primal_kyogre',
    name: 'Primal Kyogre',
    baseSpeciesId: 'kyogre',
    spritePath: '/assets/aistudio/primal_kyogre_9f1b6e66.png',
    description:
      'Kebangkitan purba Kyogre dengan kuasa samudera purba dan kekuatan 1.5×.',
  },
  {
    id: 'mega_charizard_x',
    name: 'Mega Charizard X',
    baseSpeciesId: 'charizard',
    overrideTypes: ['Api', 'Naga'],
    spritePath: '/assets/aistudio/mega_charizard_x_ecd80b58.png',
    description:
      'Wujud Mega Charizard X bermandi api biru membara yang berubah bertipe Api / Naga.',
  },
  {
    id: 'mega_blaziken',
    name: 'Mega Blaziken',
    baseSpeciesId: 'blaziken',
    spritePath: '/assets/aistudio/mega_blaziken_09c903ed.png',
    description:
      'Wujud Mega Blaziken dengan tendangan api berkecepatan tinggi dan kekuatan 1.5×.',
  },
  {
    id: 'mega_metagross',
    name: 'Mega Metagross',
    baseSpeciesId: 'metagross',
    spritePath: '/assets/aistudio/mega_metagross_5032aaac.png',
    description:
      'Wujud Mega Metagross dengan empat cakar baja raksasa dan komputer otak super.',
  },
  {
    id: 'mega_gallade',
    name: 'Mega Gallade',
    baseSpeciesId: 'gallade',
    spritePath: '/assets/aistudio/meag_gallade_eafc9b71.png',
    description:
      'Wujud Mega Gallade berjubah ksatria dengan pedang energi ganda di kedua lengannya.',
  },
  {
    id: 'mega_gardevoir',
    name: 'Mega Gardevoir',
    baseSpeciesId: 'gardevoir',
    spritePath: '/assets/aistudio/mega_gardevoir_156bcce3.png',
    description:
      'Wujud Mega Gardevoir bergaun putih megah yang memancarkan gelombang psikis luar biasa.',
  },
  {
    id: 'mega_gengar',
    name: 'Mega Gengar',
    baseSpeciesId: 'gengar',
    spritePath: '/assets/aistudio/mega_gengar_3c331ba9.png',
    description:
      'Wujud Mega Gengar dengan mata ketiga pemantau dimensi bayangan dan serangan mematikan.',
  },
  {
    id: 'mega_starmie',
    name: 'Mega Starmie',
    baseSpeciesId: 'starmie',
    spritePath: '/assets/aistudio/mega_starmie_34389962.jpeg',
    description:
      'Wujud Mega Starmie dengan inti permata merah berpendar kuat dan kecepatan berputar tinggi.',
  },
  {
    id: 'mega_lucario',
    name: 'Mega Lucario',
    baseSpeciesId: 'lucario',
    spritePath: '/assets/aistudio/mega_lucario_a118c3da.png',
    description:
      'Wujud Mega Lucario yang memadatkan aura tempur penuh menjadi daya serang luar biasa.',
  },
  {
    id: 'mega_scizor',
    name: 'Mega Scizor',
    baseSpeciesId: 'scizor',
    spritePath: '/assets/aistudio/mega_scizor_2bad3c67.png',
    description:
      'Wujud Mega Scizor dengan capit baja bergerigi tajam dan zirah merah berkecepatan tinggi.',
  },
  {
    id: 'mega_steelix',
    name: 'Mega Steelix',
    baseSpeciesId: 'steelix',
    spritePath: '/assets/aistudio/mega_steelix_f96a5639.png',
    description:
      'Wujud Mega Steelix berlapiskan kristal prisma mengorbit dengan pertahanan baja kokoh.',
  },
  {
    id: 'mega_alakazam',
    name: 'Mega Alakazam',
    baseSpeciesId: 'alakazam',
    spritePath: '/assets/aistudio/mega_alakazam_0bbeca16.png',
    description:
      'Wujud Mega Alakazam yang bermeditasi melayang sambil mengendalikan lima sendok telekinetik sekaligus.',
  },
];

const MEGA_BASE_SPECIES_SET = new Set(MEGA_FORM_SPECS.map((m) => m.baseSpeciesId));
export const MEGA_ELIGIBLE_SPECIES_COUNT = MEGA_BASE_SPECIES_SET.size;

export function canMegaEvolve(speciesId: string): boolean {
  return MEGA_BASE_SPECIES_SET.has(speciesId);
}

export function getMegaDisplayInfo(
  speciesId: string,
  baseName: string,
  baseSpritePath: string,
  megaForm?: 'x' | 'y' | 'primal' | 'mega',
  baseTypes?: PokemonType[]
): { name: string; spritePath: string; types?: PokemonType[] } {
  if (speciesId === 'mewtwo') {
    const id = megaForm === 'x' ? 'mega_mewtwo_x' : 'mega_mewtwo_y';
    const def = MEGA_FORM_SPECS.find((m) => m.id === id);
    if (def) {
      const overrideSp = def.overrideSpeciesId ? POKEMON_SPECIES[def.overrideSpeciesId] : undefined;
      return {
        name: def.name,
        spritePath: def.spritePath,
        types: overrideSp?.types ?? baseTypes,
      };
    }
  }
  const match = MEGA_FORM_SPECS.find((m) => m.baseSpeciesId === speciesId);
  if (match) {
    return {
      name: match.name,
      spritePath: match.spritePath,
      types: match.overrideTypes ?? baseTypes,
    };
  }
  return { name: `Mega ${baseName}`, spritePath: baseSpritePath, types: baseTypes };
}

function computeFusionBaseStats(form: FusionFormDef): {
  baseHp: number;
  baseAtk: number;
  baseDef: number;
  baseSpd: number;
} {
  const parents = form.requiredSpeciesIds
    .map((id) => POKEMON_SPECIES[id])
    .filter((sp): sp is PokemonSpecies => Boolean(sp));
  const list = parents.length > 0 ? parents : [POKEMON_SPECIES['pikachu']];
  const count = list.length;
  const avgHpRaw = list.reduce((sum, sp) => sum + Math.max(20, sp.baseHp - 90), 0) / count;
  const avgAtk = list.reduce((sum, sp) => sum + sp.baseAtk, 0) / count;
  const avgDef = list.reduce((sum, sp) => sum + sp.baseDef, 0) / count;
  const avgSpd = list.reduce((sum, sp) => sum + sp.baseSpd, 0) / count;
  const avgSum = Math.max(1, avgHpRaw + avgAtk + avgDef + avgSpd);
  const target4Budget = 665 + Math.round((form.statMultiplier - 1.4) * 160);
  const scale = target4Budget / avgSum;
  return {
    baseHp: Math.round(avgHpRaw * scale) + 90,
    baseAtk: Math.round(avgAtk * scale),
    baseDef: Math.round(avgDef * scale),
    baseSpd: Math.round(avgSpd * scale),
  };
}

export function getStrongestMegaFusionTotal(): number {
  let maxTotal = 0;
  for (const m of MEGA_FORM_SPECS) {
    const s = computeRealPokemonStats(m.baseSpeciesId, MAX_MEGA_FUSION_LEVEL);
    const total = s.maxHp + Math.round(s.atk * 1.5) + Math.round(s.def * 1.5) + s.spd;
    if (total > maxTotal) maxTotal = total;
  }
  for (const f of FUSION_FORM_LIST) {
    const s = computeRealPokemonStats(f.id, MAX_MEGA_FUSION_LEVEL);
    const total = s.maxHp + s.atk + s.def + s.spd;
    if (total > maxTotal) maxTotal = total;
  }
  return maxTotal;
}

export function computeHyperFormStats(formId: HyperFormId): {
  maxHp: number;
  atk: number;
  def: number;
  spd: number;
  total: number;
} {
  const form = HYPER_FORMS[formId];
  const strongestMegaFusion = getStrongestMegaFusionTotal();
  const arceusTotal = Math.round(strongestMegaFusion * 1.05);
  const targetTotal = Math.round(arceusTotal * form.powerMultiplierVsArceus);

  const maxHp = Math.round(targetTotal * 0.3247);
  const atk = Math.round(targetTotal * 0.2333);
  const def = Math.round(targetTotal * 0.221);
  const spd = Math.max(100, targetTotal - maxHp - atk - def);
  return { maxHp, atk, def, spd, total: maxHp + atk + def + spd };
}

export function createHyperPokemonInstance(formId: HyperFormId): PokemonInstance {
  const stats = computeHyperFormStats(formId);
  return {
    uid: `hyper_${formId}_${Math.random().toString(36).substring(2, 9)}`,
    speciesId: formId,
    level: MAX_HYPER_LEVEL,
    exp: 0,
    nextExp: nextExpForLevel(MAX_HYPER_LEVEL),
    hp: stats.maxHp,
    maxHp: stats.maxHp,
    atk: stats.atk,
    def: stats.def,
    spd: stats.spd,
  };
}

export function findMatchingHyperRecipe(
  form: HyperFormDef,
  pokemonList: PokemonInstance[]
): string[] | null {
  if (pokemonList.length < 2 || pokemonList.length > 3) return null;
  if (!pokemonList.every((p) => p.level >= HYPER_MIN_LEVEL)) return null;
  const selectedIds = pokemonList.map((p) => p.speciesId);
  for (const recipe of form.recipes) {
    if (recipe.length !== selectedIds.length) continue;
    const pool = [...selectedIds];
    let matches = true;
    for (const reqId of recipe) {
      const idx = pool.indexOf(reqId);
      if (idx === -1) {
        matches = false;
        break;
      }
      pool.splice(idx, 1);
    }
    if (matches) return recipe;
  }
  return null;
}

export function matchHyperRecipes(
  pokemonList: PokemonInstance[]
): Array<{ form: HyperFormDef; recipe: string[] }> {
  const results: Array<{ form: HyperFormDef; recipe: string[] }> = [];
  for (const form of HYPER_FORM_LIST) {
    const matched = findMatchingHyperRecipe(form, pokemonList);
    if (matched) {
      results.push({ form, recipe: matched });
    }
  }
  return results;
}

export function computeRealPokemonStats(speciesId: string, level: number) {
  const hyperForm = HYPER_FORMS[speciesId as HyperFormId];
  if (hyperForm) {
    const h = computeHyperFormStats(hyperForm.id);
    return { maxHp: h.maxHp, atk: h.atk, def: h.def, spd: h.spd };
  }
  const fusionForm = FUSION_FORMS[speciesId as FusionFormId];
  const sp = fusionForm
    ? computeFusionBaseStats(fusionForm)
    : POKEMON_SPECIES[speciesId] || POKEMON_SPECIES['pikachu'];
  const l = Math.max(10, Math.min(MAX_HYPER_LEVEL, level));
  const iv = 31;
  return {
    maxHp: Math.floor(((2 * sp.baseHp + iv) * l) / 100) + l + 10,
    atk: Math.floor(((2 * sp.baseAtk + iv) * l) / 100) + 5,
    def: Math.floor(((2 * sp.baseDef + iv) * l) / 100) + 5,
    spd: Math.floor(((2 * sp.baseSpd + iv) * l) / 100) + 5,
  };
}

export const BASIC_MAX_STAT_LIMIT = 1000;
export const MEDIAN_MAX_STAT_LIMIT = 1100;

export type PokemonCategoryDisplayLabel = 'Basic' | 'Median' | 'Strong' | 'Mega' | 'Fusion' | 'Hyper';

export function getPokemonCategoryFromTotal(totalStats: number): PokemonCategory {
  if (totalStats >= MEDIAN_MAX_STAT_LIMIT) return 'strong';
  if (totalStats >= BASIC_MAX_STAT_LIMIT) return 'median';
  return 'basic';
}

export function getPokemonCategoryBySpeciesId(speciesId: string): PokemonCategory | 'fusion' | 'hyper' {
  if (HYPER_FORMS[speciesId as HyperFormId]) return 'hyper';
  if (FUSION_FORMS[speciesId as FusionFormId]) return 'fusion';
  const sp = POKEMON_SPECIES[speciesId];
  if (sp) return sp.category;
  const maxStats = computeRealPokemonStats(speciesId, MAX_POKEMON_LEVEL);
  return getPokemonCategoryFromTotal(maxStats.maxHp + maxStats.atk + maxStats.def + maxStats.spd);
}

export function getPokemonCategoryLabel(category: PokemonCategory | 'mega' | 'fusion' | 'hyper'): PokemonCategoryDisplayLabel {
  switch (category) {
    case 'basic':
      return 'Basic';
    case 'median':
      return 'Median';
    case 'strong':
      return 'Strong';
    case 'mega':
      return 'Mega';
    case 'fusion':
      return 'Fusion';
    case 'hyper':
      return 'Hyper';
  }
}

export function getPokemonCategoryColor(label: PokemonCategoryDisplayLabel | PokemonCategory | 'mega' | 'fusion' | 'hyper'): string {
  switch (label) {
    case 'Basic':
    case 'basic':
      return '#2F855A';
    case 'Median':
    case 'median':
      return '#B45309';
    case 'Strong':
    case 'strong':
      return '#D94E41';
    case 'Mega':
    case 'mega':
      return '#7C3AED';
    case 'Fusion':
    case 'fusion':
      return '#0284C7';
    case 'Hyper':
    case 'hyper':
      return '#0891B2';
  }
}

/**
 * Ukuran visual relatif Pokémon: Pikachu adalah patokan 1.0×.
 * spriteSize dipakai sebagai indeks skala bertahap 0.5× (64 px = 1.0×,
 * setiap +2 px menaikkan satu tingkat); skala dijaga pada rentang 0.5×–5.0×.
 */
export function getPokemonDisplayScale(speciesId: string): number {
  const species = POKEMON_SPECIES[speciesId];
  if (!species) {
    if (FUSION_FORMS[speciesId as FusionFormId]) return 3;
    if (HYPER_FORMS[speciesId as HyperFormId]) return 5;
    return 1;
  }
  if (speciesId === 'pikachu') return 1;
  if (['eevee', 'mew', 'celebi', 'victini', 'manaphy', 'jirachi', 'shaymin', 'marshadow'].includes(speciesId)) return 0.5;
  const tiers = Math.round((species.spriteSize - POKEMON_SPECIES.pikachu.spriteSize) / 2);
  return Math.max(0.5, Math.min(5, Math.round((1 + tiers * 0.5) * 2) / 2));
}

export function createPokemonInstance(
  speciesId: string,
  level = 10,
  caughtArea?: AreaId,
  caughtAtDay?: number,
  allowOverCap?: boolean
): PokemonInstance {
  const safeSpecies = POKEMON_SPECIES[speciesId] ? speciesId : 'pikachu';
  const l = allowOverCap ? level : (level < 30 ? 10 : clampWildPokemonLevel(level));
  const stats = computeRealPokemonStats(safeSpecies, l);
  return {
    uid: `poke_${Math.random().toString(36).substring(2, 9)}`,
    speciesId: safeSpecies,
    level: l,
    exp: 0,
    nextExp: nextExpForLevel(l),
    hp: stats.maxHp,
    maxHp: stats.maxHp,
    atk: stats.atk,
    def: stats.def,
    spd: stats.spd,
    caughtArea,
    caughtAtDay,
  };
}

export function createFusionPokemonInstance(form: FusionFormDef, ingredients: PokemonInstance[]): PokemonInstance {
  const maxIngLevel = ingredients.reduce((max, p) => Math.max(max, p.level), 30);
  const rawTarget = Math.round((maxIngLevel + POKEMON_LEVEL_STEP) / POKEMON_LEVEL_STEP) * POKEMON_LEVEL_STEP;
  const targetLevel = Math.max(
    FUSION_MIN_LEVEL + POKEMON_LEVEL_STEP,
    Math.min(MAX_MEGA_FUSION_LEVEL, rawTarget)
  );
  const stats = computeRealPokemonStats(form.id, targetLevel);
  return {
    uid: `fusion_${Math.random().toString(36).substring(2, 9)}`,
    speciesId: form.id,
    level: targetLevel,
    exp: 0,
    nextExp: nextExpForLevel(targetLevel),
    hp: stats.maxHp,
    maxHp: stats.maxHp,
    atk: stats.atk,
    def: stats.def,
    spd: stats.spd,
  };
}

export function matchFusionRecipes(pokemonList: PokemonInstance[]): FusionFormDef[] {
  const speciesIds = pokemonList.map((p) => p.speciesId);
  return FUSION_FORM_LIST.filter((form) =>
    form.requiredSpeciesIds.every((req) => speciesIds.includes(req))
  );
}

export function normalizePokemonInstance(p: any): PokemonInstance {
  const rawLvl = typeof p.level === 'number' && !isNaN(p.level) ? p.level : 10;
  const rawSpecies = typeof p.speciesId === 'string' ? p.speciesId : 'pikachu';
  const migratedSpecies = rawSpecies === 'umbreon' ? 'darkrai' : rawSpecies;
  const isFusion = Boolean(FUSION_FORMS[migratedSpecies as FusionFormId]);
  const safeSpecies = POKEMON_SPECIES[migratedSpecies] || isFusion ? migratedSpecies : 'pikachu';
  const l = isFusion
    ? Math.max(MIN_POKEMON_LEVEL, Math.min(MAX_MEGA_FUSION_LEVEL, Math.round(rawLvl / 5) * 5))
    : clampPokemonLevel(rawLvl);
  const stats = computeRealPokemonStats(safeSpecies, l);
  const targetNextExp = nextExpForLevel(l);
  const safeExp =
    typeof p.exp === 'number' && !isNaN(p.exp)
      ? Math.max(0, Math.min(Math.round(p.exp / 10) * 10, Math.max(0, targetNextExp - 10)))
      : 0;
  return {
    uid: p.uid || `poke_${Math.random().toString(36).substring(2, 9)}`,
    speciesId: safeSpecies,
    ...(typeof p.nickname === 'string' && p.nickname ? { nickname: p.nickname } : {}),
    level: l,
    exp: safeExp,
    nextExp: targetNextExp,
    hp: typeof p.hp === 'number' ? Math.min(p.hp, stats.maxHp) : stats.maxHp,
    maxHp: stats.maxHp,
    atk: stats.atk,
    def: stats.def,
    spd: stats.spd,
    ...(typeof p.caughtAtDay === 'number' ? { caughtAtDay: p.caughtAtDay } : {}),
    ...(typeof p.caughtArea === 'string' ? { caughtArea: p.caughtArea } : {}),
  };
}

export function createInitialGameState(
  playerName = 'Ash',
  slotIndex: number | null = null,
  starterSpeciesId: StarterSpeciesId = 'pikachu',
  initialCoins = 5000,
  characterId: TrainerCharacterId = 'ash'
): GameStateData {
  const starterId: StarterSpeciesId = (['pikachu', 'celebi', 'manaphy', 'victini', 'meowth'].includes(starterSpeciesId) ? starterSpeciesId : 'pikachu');
  const starter = createPokemonInstance(starterId, STARTER_LEVEL, 'area_0', undefined, true);
  const trainerId: TrainerCharacterId = (['ash', 'misty', 'brock'].includes(characterId) ? characterId : 'ash');

  return {
    version: CURRENT_SAVE_VERSION,
    slotIndex,
    playerName,
    characterId: trainerId,
    area0LayoutConfigured: true,
    coins: initialCoins,
    day: 1,
    totalDays: 1,
    seasonIndex: 0,
    minuteOfDay: 480,
    autoPlay: false,
    speedMultiplier: 1,
    activePokemonUid: starter.uid,
    team: [starter],
    storage: [],
    workerPokemonUid: null,
    guardPokemonUid: null,
    guardFainted: false,
    bag: {
      balls: { poke_ball: 10, ultra_ball: 5, master_ball: 1 },
      berries: { sitrus: 5, oran: 5 },
      seeds: { sitrus: 3, oran: 3 },
      cards: { fusion_card: 0, mega_card: 0, hyper_card: 0 },
    },
    homeInventory: {},
    gardenPlots: Array.from({ length: GARDEN_PLOT_COUNT }, (_, index) => ({
      index,
      berryId: null,
      progress: 0,
      watered: false,
      readyToHarvest: false,
    })),
    rentedGardenPlots: Array.from({ length: RENTED_GARDEN_PLOT_COUNT }, (_, index) => ({
      index,
      berryId: null,
      progress: 0,
      watered: false,
      readyToHarvest: false,
    })),
    rentedGardenExpiryDay: 0,
    area2eFarmBounds: null,
    forageCooldowns: {},
    redeemedCodes: [],
    caughtSpeciesIds: [starterId],
    quests: createInitialQuestState(1),
    lastAdWatchedTimestamp: 0,
    areaId: 'area_0',
    playerX: BUILDINGS.rumah_player.doorX,
    playerY: BUILDINGS.rumah_player.doorY + 44,
    savedAt: new Date().toISOString(),
  };
}

const AREA_CONNECTIONS: Record<AreaId, Array<{ target: AreaId; portalId: string }>> = {
  area_0: [
    { target: 'area_1', portalId: 'p_0_to_1' },
    { target: 'area_3a', portalId: 'p_0_to_3a' },
    { target: 'area_2a', portalId: 'p_0_to_2a' },
    { target: 'area_2e', portalId: 'p_0_to_2e' },
  ],
  area_1: [
    { target: 'area_0', portalId: 'p_1_to_0' },
    { target: 'area_1b', portalId: 'p_1_to_1b' },
    { target: 'area_4a', portalId: 'p_1_to_4a' },
  ],
  area_1b: [
    { target: 'area_1', portalId: 'p_1b_to_1' },
    { target: 'area_1c', portalId: 'p_1b_to_1c' },
  ],
  area_1c: [
    { target: 'area_1b', portalId: 'p_1c_to_1b' },
    { target: 'area_1d', portalId: 'p_1c_to_1d' },
  ],
  area_1d: [
    { target: 'area_1c', portalId: 'p_1d_to_1c' },
  ],
  area_2a: [
    { target: 'area_0', portalId: 'p_2a_to_0' },
    { target: 'area_2b', portalId: 'p_2a_to_2b' },
    { target: 'area_2e', portalId: 'p_2a_to_2e' },
  ],
  area_2b: [
    { target: 'area_2a', portalId: 'p_2b_to_2a' },
    { target: 'area_2c', portalId: 'p_2b_to_2c' },
    { target: 'area_2e', portalId: 'p_2b_to_2e' },
  ],
  area_2c: [
    { target: 'area_2b', portalId: 'p_2c_to_2b' },
    { target: 'area_2d', portalId: 'p_2c_to_2d' },
    { target: 'area_2f', portalId: 'p_2c_to_2f' },
  ],
  area_2d: [
    { target: 'area_2c', portalId: 'p_2d_to_2c' },
  ],
  area_2e: [
    { target: 'area_0', portalId: 'p_2e_to_0' },
    { target: 'area_2a', portalId: 'p_2e_to_2a' },
    { target: 'area_2b', portalId: 'p_2e_to_2b' },
    { target: 'area_2f', portalId: 'p_2e_to_2f' },
    { target: 'area_3b', portalId: 'p_2e_to_3b' },
  ],
  area_2f: [
    { target: 'area_2e', portalId: 'p_2f_to_2e' },
    { target: 'area_2c', portalId: 'p_2f_to_2c' },
    { target: 'area_3b', portalId: 'p_2f_to_3b' },
  ],
  area_3a: [
    { target: 'area_0', portalId: 'p_3a_to_0' },
    { target: 'area_3b', portalId: 'p_3a_to_3b' },
    { target: 'area_3d', portalId: 'p_3a_to_3d' },
  ],
  area_3b: [
    { target: 'area_3a', portalId: 'p_3b_to_3a' },
    { target: 'area_2f', portalId: 'p_3b_to_2f' },
  ],
  area_3c: [],
  area_3d: [
    { target: 'area_3a', portalId: 'p_3d_to_3a' },
    { target: 'area_underwater', portalId: 'p_3d_to_underwater' },
  ],
  area_underwater: [
    { target: 'area_3d', portalId: 'p_underwater_to_3d' },
  ],
  area_4a: [
    { target: 'area_1', portalId: 'p_4a_to_1' },
    { target: 'area_4b', portalId: 'p_4a_to_4b' },
    { target: 'area_4d', portalId: 'p_4a_to_4d' },
  ],
  area_4b: [
    { target: 'area_4a', portalId: 'p_4b_to_4a' },
    { target: 'area_4c', portalId: 'p_4b_to_4c' },
    { target: 'area_4d', portalId: 'p_4b_to_4d' },
  ],
  area_4c: [
    { target: 'area_4b', portalId: 'p_4c_to_4b' },
    { target: 'area_4d', portalId: 'p_4c_to_4d' },
  ],
  area_4d: [
    { target: 'area_4c', portalId: 'p_4d_to_4c' },
    { target: 'area_4b', portalId: 'p_4d_to_4b' },
    { target: 'area_4a', portalId: 'p_4d_to_4a' },
  ],
};

export function findNextPortalTowards(currentArea: AreaId, targetArea: AreaId): PortalDef | null {
  if (currentArea === targetArea) return null;
  const queue: Array<{ area: AreaId; firstPortalId: string }> = [];
  const visited = new Set<AreaId>([currentArea]);

  for (const conn of AREA_CONNECTIONS[currentArea] || []) {
    if (conn.target === targetArea) {
      return (AREAS[currentArea]?.portals || []).find((p) => p.id === conn.portalId) || null;
    }
    visited.add(conn.target);
    queue.push({ area: conn.target, firstPortalId: conn.portalId });
  }

  while (queue.length > 0) {
    const item = queue.shift()!;
    for (const conn of AREA_CONNECTIONS[item.area] || []) {
      if (conn.target === targetArea) {
        return (AREAS[currentArea]?.portals || []).find((p) => p.id === item.firstPortalId) || null;
      }
      if (!visited.has(conn.target)) {
        visited.add(conn.target);
        queue.push({ area: conn.target, firstPortalId: item.firstPortalId });
      }
    }
  }

  return (AREAS[currentArea]?.portals || [])[0] || null;
}

export function getAreaHopDistance(fromArea: AreaId, toArea: AreaId): number {
  if (fromArea === toArea) return 0;
  const queue: Array<{ area: AreaId; distance: number }> = [{ area: fromArea, distance: 0 }];
  const visited = new Set<AreaId>([fromArea]);

  while (queue.length > 0) {
    const current = queue.shift()!;
    for (const conn of AREA_CONNECTIONS[current.area] || []) {
      if (conn.target === toArea) return current.distance + 1;
      if (!visited.has(conn.target)) {
        visited.add(conn.target);
        queue.push({ area: conn.target, distance: current.distance + 1 });
      }
    }
  }
  return 1;
}