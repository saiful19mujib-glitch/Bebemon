import {
  AreaId,
  AreaDef,
  BallId,
  BerryDef,
  BuildingId,
  BuildingPlacement,
  FusionFormDef,
  FusionFormId,
  PortalDef,
  PokemonInstance,
  PokemonSpecies,
  PokemonType,
  TrainerCharacterDef,
  TrainerCharacterId,
  GameStateData,
} from '../types/game';

export const CURRENT_SAVE_VERSION = 1;
export const GARDEN_PLOT_COUNT = 40;
export const GARDEN_ORIGIN = { x: 1765, y: 180, cols: 8, rows: 5, cellW: 46, cellH: 46, gap: 6 };
export const WORLD_WIDTH = 2400;
export const WORLD_HEIGHT = 1350;
export const PLAYER_SPEED = 240;
export const PLAYER_SPRITE_HEIGHT = 64;

export const AD_REWARD_COINS = 5000;
export const INITIAL_AD_REWARD_COINS = 10000;
export const AD_DURATION_SEC = 30;
export const INITIAL_AD_DURATION_SEC = 30;
export const DAYS_PER_SEASON = 7;
export const GAME_MINUTES_PER_REAL_SEC = 10;

export const MIN_POKEMON_LEVEL = 10;
export const STARTER_LEVEL = 10;
export const MIN_WILD_POKEMON_LEVEL = 30;
export const MAX_POKEMON_LEVEL = 85;
export const MAX_WILD_POKEMON_LEVEL = 85;
export const POKEMON_LEVEL_STEP = 5;
export const MEGA_MIN_LEVEL = 75;
export const FUSION_MIN_LEVEL = 50;
export const HYPER_BERRY_ID = 'cyanmax';
export const HYPER_BERRY_COST = 1;

export type StarterSpeciesId = 'pikachu' | 'celebi' | 'manaphy' | 'victini' | 'meowth';

export const GIFT_CODES: Record<string, number> = {
  POKEMON2026: 5000,
  DUNIAKOSMOS: 3000,
};

export function getGiftCodeRewardRangeLabel(): string {
  return '3.000 – 10.000 Koin';
}

export function clampPokemonLevel(lvl: number): number {
  if (lvl <= 10) return 10;
  return Math.max(10, Math.min(MAX_POKEMON_LEVEL, Math.round(lvl / 5) * 5));
}

export function clampWildPokemonLevel(lvl: number): number {
  const rounded = Math.round(lvl / 5) * 5;
  return Math.max(30, Math.min(85, rounded));
}

export function nextExpForLevel(level: number): number {
  const l = Math.max(10, Math.min(85, level));
  return Math.round(60 * Math.pow(l / 10, 1.5));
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

export const BERRIES: BerryDef[] = [
  {
    id: 'sitrus',
    name: 'Sitrus Berry',
    category: 'alam',
    seedPrice: 20,
    berrySellPrice: 15,
    berryBuyPrice: 40,
    healAmount: 50,
    growthMinutes: 10,
    description: 'Berry umum yang memulihkan 50 HP Pokémon.',
    color: '#F59E0B',
  },
  {
    id: 'oran',
    name: 'Oran Berry',
    category: 'alam',
    seedPrice: 15,
    berrySellPrice: 10,
    berryBuyPrice: 30,
    healAmount: 30,
    growthMinutes: 6,
    description: 'Berry segar untuk memulihkan 30 HP.',
    color: '#3B82F6',
  },
  {
    id: 'rawst',
    name: 'Rawst Berry',
    category: 'alam',
    seedPrice: 18,
    berrySellPrice: 12,
    berryBuyPrice: 35,
    healAmount: 40,
    growthMinutes: 8,
    description: 'Berry penyejuk untuk memulihkan 40 HP.',
    color: '#10B981',
  },
  {
    id: 'cyanmax',
    name: 'Cyanmax Berry',
    category: 'spesial',
    seedPrice: 100,
    berrySellPrice: 80,
    berryBuyPrice: 250,
    healAmount: 0,
    growthMinutes: 15,
    description: 'Max Berry Sian eksklusif untuk aktivasi Hyper (Mega + Fusion).',
    color: '#06B6D4',
    dualColor: '#3B82F6',
    summonOnly: true,
  },
  {
    id: 'magenmax',
    name: 'Magenmax Berry',
    category: 'spesial',
    seedPrice: 100,
    berrySellPrice: 80,
    berryBuyPrice: 250,
    healAmount: 0,
    growthMinutes: 15,
    description: 'Max Berry Ungu untuk pemanggilan sekutu spesial.',
    color: '#8B5CF6',
    dualColor: '#EC4899',
    summonOnly: true,
  },
  {
    id: 'yellowmax',
    name: 'Yellowmax Berry',
    category: 'spesial',
    seedPrice: 100,
    berrySellPrice: 80,
    berryBuyPrice: 250,
    healAmount: 0,
    growthMinutes: 15,
    description: 'Max Berry Kuning untuk pemanggilan sekutu legendaris.',
    color: '#EAB308',
    dualColor: '#F97316',
    summonOnly: true,
  },
  {
    id: 'blawhitemax',
    name: 'Blawhitemax Berry',
    category: 'spesial',
    seedPrice: 100,
    berrySellPrice: 80,
    berryBuyPrice: 250,
    healAmount: 0,
    growthMinutes: 15,
    description: 'Max Berry Biru Putih untuk pemanggilan energi pamungkas.',
    color: '#38BDF8',
    dualColor: '#FFFFFF',
    summonOnly: true,
  },
  {
    id: 'es_abadi',
    name: 'Berry Es Abadi',
    category: 'musiman',
    preferredSeason: 'salju',
    seedPrice: 50,
    berrySellPrice: 40,
    berryBuyPrice: 120,
    healAmount: 120,
    growthMinutes: 20,
    description: 'Berry langka dari dataran es.',
    color: '#0284C7',
  },
  {
    id: 'kristal_salju',
    name: 'Berry Kristal Salju',
    category: 'musiman',
    preferredSeason: 'salju',
    seedPrice: 45,
    berrySellPrice: 35,
    berryBuyPrice: 100,
    healAmount: 100,
    growthMinutes: 18,
    description: 'Berry berkilau kristal salju.',
    color: '#38BDF8',
  },
  {
    id: 'leppa',
    name: 'Leppa Berry',
    category: 'alam',
    seedPrice: 25,
    berrySellPrice: 18,
    berryBuyPrice: 50,
    healAmount: 60,
    growthMinutes: 12,
    description: 'Berry penyegar stamina.',
    color: '#EF4444',
  },
];

export const BERRY_MAP: Record<string, BerryDef> = BERRIES.reduce((acc, b) => {
  acc[b.id] = b;
  return acc;
}, {} as Record<string, BerryDef>);

export const POKE_BALLS: Record<BallId, { id: BallId; name: string; buyPrice: number; sellPrice: number; multiplier: number; catchThreshold: number; color: string; trimColor: string; description: string }> = {
  poke_ball: { id: 'poke_ball', name: 'Poké Ball', buyPrice: 200, sellPrice: 100, multiplier: 1, catchThreshold: 0.25, color: '#EF4444', trimColor: '#FFFFFF', description: 'Bola standar untuk menangkap Pokémon.' },
  ultra_ball: { id: 'ultra_ball', name: 'Ultra Ball', buyPrice: 800, sellPrice: 400, multiplier: 2, catchThreshold: 0.45, color: '#2563EB', trimColor: '#EF4444', description: 'Bola lanjutan dengan peluang tangkap tinggi.' },
  master_ball: { id: 'master_ball', name: 'Master Ball', buyPrice: 5000, sellPrice: 2500, multiplier: 255, catchThreshold: 0.99, color: '#EAB308', trimColor: '#1F2937', description: 'Bola legendaris yang pasti berhasil menangkap Pokémon.' },
};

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
  poke_training_center: {
    id: 'poke_training_center',
    name: 'Poke Training Center',
    subtitle: 'Pusat Latihan',
    areaId: 'area_2a',
    x: 1200,
    y: 500,
    width: 170,
    height: 140,
    doorX: 1285,
    doorY: 640,
    spritePath: '/assets/aistudio/training_sprite.png',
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
    height: WORLD_HEIGHT,
    portals: [
      { id: 'p_0_to_1', x: 1193, y: 73, radius: 48, targetArea: 'area_1', targetX: 1193, targetY: 1160, label: 'Area 1 · Kota Pallet', directionHint: 'Utara' },
      { id: 'p_0_to_3', x: 1193, y: 1279, radius: 48, targetArea: 'area_3', targetX: 1193, targetY: 190, label: 'Area 3 · Pantai Tropis', directionHint: 'Selatan' },
      { id: 'p_0_to_2a', x: 2320, y: 1108, radius: 48, targetArea: 'area_2a', targetX: 190, targetY: 678, label: 'Area 2A · Hutan Lebat', directionHint: 'Timur' },
    ],
    signposts: [
      { id: 'sp_0_1', x: 1526, y: 405, title: 'Rumah & Kebun Pelatih', subtitle: 'Istirahat & rawat kebun 40 petak (8×5)' },
    ],
    roadMarkings: [],
    spawns: [
      { spawnId: 'sp_0_pika', speciesId: 'pikachu', level: 30, patrolSpeed: 45, waypoints: [{ x: 650, y: 700 }, { x: 850, y: 700 }, { x: 850, y: 820 }, { x: 650, y: 820 }] },
      { spawnId: 'sp_0_meow', speciesId: 'meowth', level: 30, patrolSpeed: 48, waypoints: [{ x: 1400, y: 650 }, { x: 1650, y: 650 }, { x: 1650, y: 780 }, { x: 1400, y: 780 }] },
    ],
    forageNodes: [
      { id: 'fn_0_1', areaId: 'area_0', x: 2212, y: 315, berryId: 'sitrus', respawnMinutes: 10 },
      { id: 'fn_0_2', areaId: 'area_0', x: 1900, y: 600, berryId: 'oran', respawnMinutes: 8 },
    ],
  },
  area_1: {
    id: 'area_1',
    code: '1',
    name: 'Area 1 · Kota Pallet',
    subtitle: 'Kota Asal Pelatih (Rekomendasi Lv. 35–45)',
    bgPath: '',
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    portals: [
      { id: 'p_1_to_0', x: 1193, y: 1279, radius: 48, targetArea: 'area_0', targetX: 1193, targetY: 190, label: 'Area 0 · Rumah & Kebun', directionHint: 'Selatan' },
      { id: 'p_1_to_1b', x: 1193, y: 73, radius: 48, targetArea: 'area_1b', targetX: 1193, targetY: 1160, label: 'Area 1B · Jalur Perbukitan', directionHint: 'Utara' },
      { id: 'p_1_to_4a', x: 75, y: 579, radius: 48, targetArea: 'area_4a', targetX: 2200, targetY: 579, label: 'Area 4A · Markas Tim Rocket', directionHint: 'Barat' },
    ],
    signposts: [
      { id: 'sp_1_1', x: 1308, y: 472, title: 'Poke Market', subtitle: 'Pusat belanja bola dan bibit tanaman' },
    ],
    roadMarkings: [],
    spawns: [
      { spawnId: 'sp_1_celebi', speciesId: 'celebi', level: 35, patrolSpeed: 48, waypoints: [{ x: 500, y: 750 }, { x: 720, y: 750 }, { x: 720, y: 880 }, { x: 500, y: 880 }] },
      { spawnId: 'sp_1_victini', speciesId: 'victini', level: 40, patrolSpeed: 48, waypoints: [{ x: 1400, y: 750 }, { x: 1620, y: 750 }, { x: 1620, y: 880 }, { x: 1400, y: 880 }] },
      { spawnId: 'sp_1_manaphy', speciesId: 'manaphy', level: 40, patrolSpeed: 46, waypoints: [{ x: 600, y: 950 }, { x: 820, y: 950 }, { x: 820, y: 1080 }, { x: 600, y: 1080 }] },
      { spawnId: 'sp_1_venu', speciesId: 'venusaur', level: 40, patrolSpeed: 40, waypoints: [{ x: 1500, y: 950 }, { x: 1720, y: 950 }, { x: 1720, y: 1080 }, { x: 1500, y: 1080 }] },
      { spawnId: 'sp_1_chari', speciesId: 'charizard', level: 45, patrolSpeed: 52, waypoints: [{ x: 700, y: 350 }, { x: 920, y: 350 }, { x: 920, y: 460 }, { x: 700, y: 460 }] },
      { spawnId: 'sp_1_blast', speciesId: 'blastoise', level: 45, patrolSpeed: 44, waypoints: [{ x: 1350, y: 115 }, { x: 1580, y: 115 }, { x: 1580, y: 195 }, { x: 1350, y: 195 }] },
    ],
    forageNodes: [
      { id: 'fn_1_1', areaId: 'area_1', x: 600, y: 350, berryId: 'sitrus', respawnMinutes: 10 },
      { id: 'fn_1_2', areaId: 'area_1', x: 1898, y: 205, berryId: 'leppa', respawnMinutes: 12 },
    ],
  },
  area_1b: {
    id: 'area_1b',
    code: '1B',
    name: 'Area 1B · Jalur Perbukitan',
    subtitle: 'Jalur Pendakian (Rekomendasi Lv. 45–50)',
    bgPath: '',
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    portals: [
      { id: 'p_1b_to_1', x: 1193, y: 1279, radius: 48, targetArea: 'area_1', targetX: 1193, targetY: 190, label: 'Area 1 · Kota Pallet', directionHint: 'Selatan' },
    ],
    signposts: [
      { id: 'sp_1b_1', x: 1318, y: 538, title: 'Poke Center & Mart', subtitle: 'Layanan penyembuhan & penjualan hasil panen' },
    ],
    roadMarkings: [],
    spawns: [
      { spawnId: 'sp_1b_garde', speciesId: 'gardevoir', level: 45, patrolSpeed: 48, waypoints: [{ x: 550, y: 700 }, { x: 800, y: 700 }, { x: 800, y: 850 }, { x: 550, y: 850 }] },
      { spawnId: 'sp_1b_gall', speciesId: 'gallade', level: 50, patrolSpeed: 50, waypoints: [{ x: 1450, y: 700 }, { x: 1700, y: 700 }, { x: 1700, y: 850 }, { x: 1450, y: 850 }] },
      { spawnId: 'sp_1b_silv', speciesId: 'silvally', level: 50, patrolSpeed: 46, waypoints: [{ x: 600, y: 900 }, { x: 850, y: 900 }, { x: 850, y: 1050 }, { x: 600, y: 1050 }] },
      { spawnId: 'sp_1b_steel', speciesId: 'steelix', level: 50, patrolSpeed: 38, waypoints: [{ x: 1400, y: 900 }, { x: 1650, y: 900 }, { x: 1650, y: 1050 }, { x: 1400, y: 1050 }] },
      { spawnId: 'sp_1b_star', speciesId: 'starmie', level: 50, patrolSpeed: 52, waypoints: [{ x: 950, y: 400 }, { x: 1200, y: 400 }, { x: 1200, y: 520 }, { x: 950, y: 520 }] },
    ],
    forageNodes: [
      { id: 'fn_1b_1', areaId: 'area_1b', x: 642, y: 516, berryId: 'rawst', respawnMinutes: 10 },
      { id: 'fn_1b_2', areaId: 'area_1b', x: 1700, y: 750, berryId: 'leppa', respawnMinutes: 12 },
    ],
  },
  area_2a: {
    id: 'area_2a',
    code: '2A',
    name: 'Area 2A · Hutan Lebat',
    subtitle: 'Habitat Hijau (Rekomendasi Lv. 55–60)',
    bgPath: '',
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    portals: [
      { id: 'p_2a_to_0', x: 75, y: 678, radius: 48, targetArea: 'area_0', targetX: 2200, targetY: 1108, label: 'Area 0 · Rumah & Kebun', directionHint: 'Barat' },
      { id: 'p_2a_to_2b', x: 2320, y: 678, radius: 48, targetArea: 'area_2b', targetX: 190, targetY: 678, label: 'Area 2B · Dataran Tinggi Volkanik', directionHint: 'Timur' },
    ],
    signposts: [
      { id: 'sp_2a_1', x: 1365, y: 650, title: 'Poke Training Center', subtitle: 'Latihan intensif EXP Pokémon' },
    ],
    roadMarkings: [],
    spawns: [
      { spawnId: 'sp_2a_raikou', speciesId: 'raikou', level: 55, patrolSpeed: 52, waypoints: [{ x: 500, y: 650 }, { x: 750, y: 650 }, { x: 750, y: 800 }, { x: 500, y: 800 }] },
      { spawnId: 'sp_2a_entei', speciesId: 'entei', level: 55, patrolSpeed: 50, waypoints: [{ x: 1500, y: 650 }, { x: 1750, y: 650 }, { x: 1750, y: 800 }, { x: 1500, y: 800 }] },
      { spawnId: 'sp_2a_suicune', speciesId: 'suicune', level: 55, patrolSpeed: 48, waypoints: [{ x: 600, y: 880 }, { x: 850, y: 880 }, { x: 850, y: 1020 }, { x: 600, y: 1020 }] },
      { spawnId: 'sp_2a_latias', speciesId: 'latias', level: 60, patrolSpeed: 54, waypoints: [{ x: 1400, y: 880 }, { x: 1650, y: 880 }, { x: 1650, y: 1020 }, { x: 1400, y: 1020 }] },
      { spawnId: 'sp_2a_latios', speciesId: 'latios', level: 60, patrolSpeed: 54, waypoints: [{ x: 850, y: 380 }, { x: 1100, y: 380 }, { x: 1100, y: 500 }, { x: 850, y: 500 }] },
      { spawnId: 'sp_2a_zygarde', speciesId: 'zygarde', level: 60, patrolSpeed: 48, waypoints: [{ x: 1250, y: 380 }, { x: 1500, y: 380 }, { x: 1500, y: 500 }, { x: 1250, y: 500 }] },
    ],
    forageNodes: [
      { id: 'fn_2a_1', areaId: 'area_2a', x: 700, y: 400, berryId: 'sitrus', respawnMinutes: 10 },
      { id: 'fn_2a_2', areaId: 'area_2a', x: 1650, y: 850, berryId: 'rawst', respawnMinutes: 10 },
    ],
  },
  area_2b: {
    id: 'area_2b',
    code: '2B',
    name: 'Area 2B · Dataran Tinggi Volkanik',
    subtitle: 'Kawasan Magma (Rekomendasi Lv. 65)',
    bgPath: '',
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    portals: [
      { id: 'p_2b_to_2a', x: 75, y: 678, radius: 48, targetArea: 'area_2a', targetX: 2200, targetY: 678, label: 'Area 2A · Hutan Lebat', directionHint: 'Barat' },
    ],
    signposts: [],
    roadMarkings: [],
    spawns: [
      { spawnId: 'sp_2b_arti', speciesId: 'articuno', level: 65, patrolSpeed: 50, waypoints: [{ x: 500, y: 650 }, { x: 750, y: 650 }, { x: 750, y: 800 }, { x: 500, y: 800 }] },
      { spawnId: 'sp_2b_zap', speciesId: 'zapdos', level: 65, patrolSpeed: 52, waypoints: [{ x: 1500, y: 650 }, { x: 1750, y: 650 }, { x: 1750, y: 800 }, { x: 1500, y: 800 }] },
      { spawnId: 'sp_2b_molt', speciesId: 'moltres', level: 65, patrolSpeed: 50, waypoints: [{ x: 650, y: 880 }, { x: 900, y: 880 }, { x: 900, y: 1020 }, { x: 650, y: 1020 }] },
      { spawnId: 'sp_2b_tera', speciesId: 'terapagos', level: 65, patrolSpeed: 42, waypoints: [{ x: 1400, y: 880 }, { x: 1650, y: 880 }, { x: 1650, y: 1020 }, { x: 1400, y: 1020 }] },
    ],
    forageNodes: [
      { id: 'fn_2b_1', areaId: 'area_2b', x: 800, y: 500, berryId: 'leppa', respawnMinutes: 12 },
      { id: 'fn_2b_2', areaId: 'area_2b', x: 1600, y: 800, berryId: 'es_abadi', respawnMinutes: 15 },
    ],
  },
  area_3: {
    id: 'area_3',
    code: '3',
    name: 'Area 3 · Pantai Tropis',
    subtitle: 'Pesisir Samudera (Rekomendasi Lv. 70–75)',
    bgPath: '',
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    portals: [
      { id: 'p_3_to_0', x: 1193, y: 73, radius: 48, targetArea: 'area_0', targetX: 1193, targetY: 1160, label: 'Area 0 · Rumah & Kebun', directionHint: 'Utara' },
      { id: 'p_3_to_3b', x: 2320, y: 672, radius: 48, targetArea: 'area_3b', targetX: 195, targetY: 672, label: 'Area 3B · Pesisir Palung Dimensi', directionHint: 'Timur' },
    ],
    signposts: [],
    roadMarkings: [],
    spawns: [
      { spawnId: 'sp_3_kyogre', speciesId: 'kyogre', level: 70, patrolSpeed: 46, waypoints: [{ x: 500, y: 650 }, { x: 750, y: 650 }, { x: 750, y: 800 }, { x: 500, y: 800 }] },
      { spawnId: 'sp_3_groudon', speciesId: 'groudon', level: 70, patrolSpeed: 44, waypoints: [{ x: 1500, y: 650 }, { x: 1750, y: 650 }, { x: 1750, y: 800 }, { x: 1500, y: 800 }] },
      { spawnId: 'sp_3_goli', speciesId: 'golisopod', level: 70, patrolSpeed: 46, waypoints: [{ x: 800, y: 400 }, { x: 1050, y: 400 }, { x: 1050, y: 520 }, { x: 800, y: 520 }] },
      { spawnId: 'sp_3_ray', speciesId: 'rayquaza', level: 75, patrolSpeed: 54, waypoints: [{ x: 1300, y: 400 }, { x: 1550, y: 400 }, { x: 1550, y: 520 }, { x: 1300, y: 520 }] },
      { spawnId: 'sp_3_lugia', speciesId: 'lugia', level: 75, patrolSpeed: 50, waypoints: [{ x: 600, y: 900 }, { x: 850, y: 900 }, { x: 850, y: 1050 }, { x: 600, y: 1050 }] },
      { spawnId: 'sp_3_hooh', speciesId: 'ho_oh', level: 75, patrolSpeed: 50, waypoints: [{ x: 1450, y: 900 }, { x: 1700, y: 900 }, { x: 1700, y: 1050 }, { x: 1450, y: 1050 }] },
    ],
    forageNodes: [
      { id: 'fn_3_1', areaId: 'area_3', x: 750, y: 600, berryId: 'oran', respawnMinutes: 8 },
      { id: 'fn_3_2', areaId: 'area_3', x: 1700, y: 650, berryId: 'cyanmax', respawnMinutes: 15 },
    ],
  },
  area_3b: {
    id: 'area_3b',
    code: '3B',
    name: 'Area 3B · Pesisir Palung Dimensi',
    subtitle: 'Samudera Biru Tua & Lubang Dimensi (Rekomendasi Lv. 75–80)',
    bgPath: '',
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    portals: [
      { id: 'p_3b_to_3', x: 75, y: 672, radius: 48, targetArea: 'area_3', targetX: 2200, targetY: 672, label: 'Area 3 · Pantai Tropis', directionHint: 'Barat' },
    ],
    signposts: [],
    roadMarkings: [],
    spawns: [
      { spawnId: 'sp_3b_mew', speciesId: 'mew', level: 75, patrolSpeed: 54, waypoints: [{ x: 520, y: 400 }, { x: 820, y: 400 }, { x: 820, y: 530 }, { x: 520, y: 530 }] },
      { spawnId: 'sp_3b_nihi', speciesId: 'nihilego', level: 75, patrolSpeed: 48, waypoints: [{ x: 520, y: 800 }, { x: 820, y: 800 }, { x: 820, y: 950 }, { x: 520, y: 950 }] },
      { spawnId: 'sp_3b_dialga', speciesId: 'dialga', level: 80, patrolSpeed: 45, waypoints: [{ x: 260, y: 320 }, { x: 460, y: 320 }, { x: 460, y: 480 }, { x: 260, y: 480 }] },
      { spawnId: 'sp_3b_palkia', speciesId: 'palkia', level: 80, patrolSpeed: 48, waypoints: [{ x: 260, y: 850 }, { x: 460, y: 850 }, { x: 460, y: 1000 }, { x: 260, y: 1000 }] },
      { spawnId: 'sp_3b_gira', speciesId: 'giratina', level: 80, patrolSpeed: 46, waypoints: [{ x: 860, y: 860 }, { x: 1060, y: 860 }, { x: 1060, y: 1020 }, { x: 860, y: 1020 }] },
      { spawnId: 'sp_3b_mirai', speciesId: 'miraidon', level: 80, patrolSpeed: 52, waypoints: [{ x: 1620, y: 560 }, { x: 1840, y: 560 }, { x: 1840, y: 760 }, { x: 1620, y: 760 }] },
    ],
    forageNodes: [
      { id: 'fn_3b_1', areaId: 'area_3b', x: 850, y: 550, berryId: 'kristal_salju', respawnMinutes: 15 },
      { id: 'fn_3b_2', areaId: 'area_3b', x: 1650, y: 750, berryId: 'es_abadi', respawnMinutes: 15 },
    ],
  },
  area_4a: {
    id: 'area_4a',
    code: '4A',
    name: 'Area 4A · Markas Tim Rocket',
    subtitle: 'Stadion Besar Markas Tim Rocket (Rekomendasi Lv. 80–85)',
    bgPath: '',
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    portals: [
      { id: 'p_4a_to_1', x: 2320, y: 579, radius: 48, targetArea: 'area_1', targetX: 190, targetY: 579, label: 'Area 1 · Kota Pallet', directionHint: 'Timur' },
    ],
    signposts: [],
    roadMarkings: [],
    spawns: [
      { spawnId: 'sp_4a_arbok', speciesId: 'arbok', level: 80, patrolSpeed: 46, waypoints: [{ x: 600, y: 650 }, { x: 800, y: 650 }, { x: 800, y: 780 }, { x: 600, y: 780 }] },
      { spawnId: 'sp_4a_weez', speciesId: 'weezing', level: 80, patrolSpeed: 44, waypoints: [{ x: 1500, y: 650 }, { x: 1700, y: 650 }, { x: 1700, y: 780 }, { x: 1500, y: 780 }] },
      { spawnId: 'sp_4a_gene', speciesId: 'genesect', level: 85, patrolSpeed: 54, uncatchable: true, waypoints: [{ x: 700, y: 880 }, { x: 950, y: 880 }, { x: 950, y: 1020 }, { x: 700, y: 1020 }] },
      { spawnId: 'sp_4a_mewtwo', speciesId: 'mewtwo', level: 85, patrolSpeed: 52, uncatchable: true, waypoints: [{ x: 1400, y: 880 }, { x: 1650, y: 880 }, { x: 1650, y: 1020 }, { x: 1400, y: 1020 }] },
      { spawnId: 'sp_4a_mmx', speciesId: 'mega_mewtwo_x', level: 85, patrolSpeed: 54, uncatchable: true, waypoints: [{ x: 850, y: 400 }, { x: 1080, y: 400 }, { x: 1080, y: 520 }, { x: 850, y: 520 }] },
      { spawnId: 'sp_4a_mmy', speciesId: 'mega_mewtwo_y', level: 85, patrolSpeed: 54, uncatchable: true, waypoints: [{ x: 1250, y: 400 }, { x: 1480, y: 400 }, { x: 1480, y: 520 }, { x: 1250, y: 520 }] },
      { spawnId: 'sp_4a_arbzee', speciesId: 'arbzeewing', level: 85, patrolSpeed: 50, uncatchable: true, waypoints: [{ x: 1050, y: 650 }, { x: 1300, y: 650 }, { x: 1300, y: 800 }, { x: 1050, y: 800 }] },
    ],
    forageNodes: [
      { id: 'fn_4a_1', areaId: 'area_4a', x: 650, y: 450, berryId: 'magenmax', respawnMinutes: 15 },
      { id: 'fn_4a_2', areaId: 'area_4a', x: 1750, y: 450, berryId: 'cyanmax', respawnMinutes: 15 },
    ],
  },
};

export const AREAS: Record<AreaId, AreaDef> & AreaDef[] = Object.assign(Object.values(areasRecord) as AreaDef[], areasRecord);

export const AREA_CONFIGS: Record<AreaId, { id: AreaId; name: string; recommendedLevel: number; bg: string }> = {
  area_0: { id: 'area_0', name: 'Area 0 · Rumah & Kebun', recommendedLevel: 30, bg: '#E2E8F0' },
  area_1: { id: 'area_1', name: 'Area 1 · Kota Pallet', recommendedLevel: 40, bg: '#E2E8F0' },
  area_1b: { id: 'area_1b', name: 'Area 1B · Jalur Perbukitan', recommendedLevel: 50, bg: '#E2E8F0' },
  area_2a: { id: 'area_2a', name: 'Area 2A · Hutan Lebat', recommendedLevel: 55, bg: '#E2E8F0' },
  area_2b: { id: 'area_2b', name: 'Area 2B · Dataran Tinggi Volkanik', recommendedLevel: 65, bg: '#E2E8F0' },
  area_3: { id: 'area_3', name: 'Area 3 · Pantai Tropis', recommendedLevel: 70, bg: '#E2E8F0' },
  area_3b: { id: 'area_3b', name: 'Area 3B · Pesisir Palung Dimensi', recommendedLevel: 80, bg: '#E2E8F0' },
  area_4a: { id: 'area_4a', name: 'Area 4A · Markas Tim Rocket', recommendedLevel: 85, bg: '#E2E8F0' },
};

export const POKEMON_SPECIES: Record<string, PokemonSpecies> = {
  pikachu: {
    id: 'pikachu',
    dexNumber: 25,
    name: 'Pikachu',
    types: ['Listrik'],
    spritePath: '/assets/aistudio/pikachu_759ceafd.png',
    spriteSize: 64,
    baseHp: 180,
    baseAtk: 95,
    baseDef: 75,
    baseSpd: 110,
    catchRate: 0.45,
    baseExpYield: 112,
    coinReward: 80,
    habitatArea: 'area_0',
    recommendedLevel: 30,
    moves: [
      { id: 'sengatan_cepat', name: 'Sengatan Kilat', type: 'Listrik', power: 58, accuracy: 100, description: 'Percikan listrik cepat dari pipi merahnya.' },
      { id: 'petir_seratus', name: 'Petir 100.000 Volt', type: 'Listrik', power: 90, accuracy: 92, description: 'Jurus andalan pelepasan listrik tegangan tinggi.' },
    ],
    description: 'Pokémon tikus listrik yang lincah dan populer.',
  },
  meowth: {
    id: 'meowth',
    dexNumber: 52,
    name: 'Meowth',
    types: ['Normal'],
    spritePath: '/assets/aistudio/Mewth_893353ba.png',
    spriteSize: 64,
    baseHp: 160,
    baseAtk: 85,
    baseDef: 70,
    baseSpd: 100,
    catchRate: 0.50,
    baseExpYield: 98,
    coinReward: 120,
    habitatArea: 'area_0',
    recommendedLevel: 30,
    moves: [
      { id: 'cakaran_kilat', name: 'Cakaran Cepat', type: 'Normal', power: 54, accuracy: 100, description: 'Sabetan cakar tajam berkecepatan tinggi.' },
      { id: 'hari_gajian', name: 'Hari Gajian', type: 'Normal', power: 68, accuracy: 98, description: 'Lemparan koin emas khas Meowth ke arah lawan.' },
    ],
    description: 'Suka mengumpulkan koin berkilau di malam hari.',
  },
  celebi: {
    id: 'celebi',
    dexNumber: 251,
    name: 'Celebi',
    types: ['Psikis', 'Rumput'],
    spritePath: '/assets/aistudio/celebi_31384fd4.png',
    spriteSize: 64,
    baseHp: 200,
    baseAtk: 100,
    baseDef: 100,
    baseSpd: 100,
    catchRate: 0.35,
    baseExpYield: 140,
    coinReward: 150,
    habitatArea: 'area_1',
    recommendedLevel: 35,
    moves: [
      { id: 'daun_sihir', name: 'Daun Sihir', type: 'Rumput', power: 55, accuracy: 100, description: 'Serangan daun berkilau yang selalu akurat.' },
      { id: 'sinar_waktu', name: 'Sinar Waktu', type: 'Psikis', power: 92, accuracy: 90, description: 'Jurus pamungkas penjaga arus waktu.' },
    ],
    description: 'Penjaga hutan yang mampu menjelajah lintasan waktu.',
  },
  victini: {
    id: 'victini',
    dexNumber: 494,
    name: 'Victini',
    types: ['Psikis', 'Api'],
    spritePath: '/assets/aistudio/victini_67cbd0d9.png',
    spriteSize: 64,
    baseHp: 200,
    baseAtk: 100,
    baseDef: 100,
    baseSpd: 100,
    catchRate: 0.35,
    baseExpYield: 145,
    coinReward: 160,
    habitatArea: 'area_1',
    recommendedLevel: 40,
    moves: [
      { id: 'bara_kemenangan', name: 'Bara Kemenangan', type: 'Api', power: 58, accuracy: 100, description: 'Percikan api cepat yang membakar lawan.' },
      { id: 'bom_api', name: 'Bom Api V', type: 'Api', power: 82, accuracy: 92, description: 'Api berbentuk V yang meledak hebat.' },
    ],
    description: 'Konon membawa kemenangan mutlak bagi pelatihnya.',
  },
  manaphy: {
    id: 'manaphy',
    dexNumber: 490,
    name: 'Manaphy',
    types: ['Air'],
    spritePath: '/assets/aistudio/Manaphy_6329b525.png',
    spriteSize: 64,
    baseHp: 200,
    baseAtk: 100,
    baseDef: 100,
    baseSpd: 100,
    catchRate: 0.35,
    baseExpYield: 140,
    coinReward: 150,
    habitatArea: 'area_1',
    recommendedLevel: 40,
    moves: [
      { id: 'pulsasi_air', name: 'Pulsasi Air', type: 'Air', power: 60, accuracy: 100, description: 'Cincin air bertekanan menuju target.' },
      { id: 'ombak_hati', name: 'Ombak Hati', type: 'Air', power: 84, accuracy: 92, description: 'Pasang surut samudra yang menyapu arena.' },
    ],
    description: 'Pangeran samudra yang terlahir di dasar laut dingin.',
  },
  venusaur: {
    id: 'venusaur',
    dexNumber: 3,
    name: 'Venusaur',
    types: ['Rumput', 'Racun'],
    spritePath: '/assets/aistudio/venusaur_106d0040.png',
    spriteSize: 72,
    baseHp: 220,
    baseAtk: 105,
    baseDef: 105,
    baseSpd: 85,
    catchRate: 0.30,
    baseExpYield: 200,
    coinReward: 200,
    habitatArea: 'area_1',
    recommendedLevel: 40,
    moves: [
      { id: 'daun_silet', name: 'Daun Silet', type: 'Rumput', power: 65, accuracy: 98, description: 'Lemparan daun tajam berkecepatan tinggi.' },
      { id: 'bom_lumpur_v', name: 'Bom Lumpur', type: 'Racun', power: 86, accuracy: 95, description: 'Tembakan lumpur beracun pekat ke arah target.' },
    ],
    description: 'Bunga besar di punggungnya menyerap energi matahari.',
  },
  charizard: {
    id: 'charizard',
    dexNumber: 6,
    name: 'Charizard',
    types: ['Api', 'Terbang'],
    spritePath: '/assets/aistudio/charizard_b6d5b8ee.png',
    spriteSize: 72,
    baseHp: 220,
    baseAtk: 120,
    baseDef: 95,
    baseSpd: 115,
    catchRate: 0.30,
    baseExpYield: 240,
    coinReward: 250,
    habitatArea: 'area_1',
    recommendedLevel: 45,
    moves: [
      { id: 'semprotan_api', name: 'Semburan Api', type: 'Api', power: 88, accuracy: 95, description: 'Lidah api panas yang menyelimuti lawan.' },
      { id: 'ledakan_api', name: 'Ledakan Api', type: 'Api', power: 104, accuracy: 88, description: 'Api berbentuk bintang raksasa berdaya hancur tinggi.' },
    ],
    description: 'Menyemburkan api yang sanggup melelehkan batu karang.',
  },
  blastoise: {
    id: 'blastoise',
    dexNumber: 9,
    name: 'Blastoise',
    types: ['Air'],
    spritePath: '/assets/aistudio/blastoise_764045ff.png',
    spriteSize: 72,
    baseHp: 220,
    baseAtk: 95,
    baseDef: 120,
    baseSpd: 85,
    catchRate: 0.30,
    baseExpYield: 210,
    coinReward: 220,
    habitatArea: 'area_1',
    recommendedLevel: 45,
    moves: [
      { id: 'pulsasi_air_b', name: 'Pulsasi Air', type: 'Air', power: 68, accuracy: 100, description: 'Cincin air bertekanan dari meriam cangkang.' },
      { id: 'meriam_hidro', name: 'Hidro Pompa', type: 'Air', power: 102, accuracy: 88, description: 'Semprotan air raksasa dari kedua meriam punggung.' },
    ],
    description: 'Meriam air di tempurungnya menembakkan peluru air bertekanan tinggi.',
  },
  gardevoir: {
    id: 'gardevoir',
    dexNumber: 282,
    name: 'Gardevoir',
    types: ['Psikis', 'Normal'],
    spritePath: '/assets/aistudio/gardevoir_a9540ba0.png',
    spriteSize: 68,
    baseHp: 210,
    baseAtk: 125,
    baseDef: 85,
    baseSpd: 95,
    catchRate: 0.28,
    baseExpYield: 233,
    coinReward: 240,
    habitatArea: 'area_1b',
    recommendedLevel: 45,
    moves: [
      { id: 'psikokinesis_g', name: 'Psikokinesis', type: 'Psikis', power: 90, accuracy: 100, description: 'Gelombang kekuatan pikiran dahsyat yang menghantam lawan.' },
      { id: 'kilau_bulan', name: 'Kilau Bulan', type: 'Normal', power: 85, accuracy: 100, description: 'Pancaran cahaya magis yang mempesona.' },
    ],
    description: 'Akan mempertaruhkan nyawanya demi melindungi pelatih yang dipercayainya.',
  },
  gallade: {
    id: 'gallade',
    dexNumber: 475,
    name: 'Gallade',
    types: ['Psikis', 'Baja'],
    spritePath: '/assets/aistudio/gallade_520dff2f.png',
    spriteSize: 68,
    baseHp: 210,
    baseAtk: 125,
    baseDef: 95,
    baseSpd: 95,
    catchRate: 0.28,
    baseExpYield: 233,
    coinReward: 240,
    habitatArea: 'area_1b',
    recommendedLevel: 50,
    moves: [
      { id: 'tebasan_baja', name: 'Bilah Pedang Baja', type: 'Baja', power: 90, accuracy: 95, description: 'Tebasan siku berkilat baja yang membelah pertahanan musuh.' },
      { id: 'pisau_psikis', name: 'Pisau Psikis', type: 'Psikis', power: 85, accuracy: 100, description: 'Tebasan bilah energi pikiran yang menusuk telak.' },
    ],
    description: 'Ahli pedang yang mengayunkan siku bilahnya bagai pedang katana.',
  },
  silvally: {
    id: 'silvally',
    dexNumber: 773,
    name: 'Silvally',
    types: ['Normal', 'Baja'],
    spritePath: '/assets/aistudio/silvally_750e0c1c.png',
    spriteSize: 72,
    baseHp: 220,
    baseAtk: 110,
    baseDef: 110,
    baseSpd: 110,
    catchRate: 0.25,
    baseExpYield: 240,
    coinReward: 250,
    habitatArea: 'area_1b',
    recommendedLevel: 50,
    moves: [
      { id: 'multi_serang', name: 'Multi Serang', type: 'Normal', power: 92, accuracy: 95, description: 'Jurus khas penyesuaian sistem RKS.' },
      { id: 'taring_logam', name: 'Taring Logam', type: 'Baja', power: 74, accuracy: 95, description: 'Gigitan penuh kekuatan baja.' },
    ],
    description: 'Diciptakan untuk menandingi kekuatan Pokémon legendaris kuno.',
  },
  steelix: {
    id: 'steelix',
    dexNumber: 208,
    name: 'Steelix',
    types: ['Baja', 'Tanah'],
    spritePath: '/assets/aistudio/steelix_cd82cb87.png',
    spriteSize: 76,
    baseHp: 215,
    baseAtk: 95,
    baseDef: 160,
    baseSpd: 45,
    catchRate: 0.30,
    baseExpYield: 185,
    coinReward: 190,
    habitatArea: 'area_1b',
    recommendedLevel: 50,
    moves: [
      { id: 'ekor_besi_s', name: 'Ekor Besi', type: 'Baja', power: 86, accuracy: 90, description: 'Hantaman ekor logam berat penuh tenaga.' },
      { id: 'guncangan_tanah', name: 'Gempa Bumi', type: 'Tanah', power: 92, accuracy: 95, description: 'Guncangan keras yang meretakkan tanah sekitar.' },
    ],
    description: 'Tubuhnya yang mengeras akibat tekanan bumi lebih keras dari intan.',
  },
  starmie: {
    id: 'starmie',
    dexNumber: 121,
    name: 'Starmie',
    types: ['Air', 'Psikis'],
    spritePath: '/assets/aistudio/starmie_4e9cebb6.png',
    spriteSize: 64,
    baseHp: 195,
    baseAtk: 105,
    baseDef: 95,
    baseSpd: 120,
    catchRate: 0.35,
    baseExpYield: 180,
    coinReward: 175,
    habitatArea: 'area_1b',
    recommendedLevel: 50,
    moves: [
      { id: 'selancar_air', name: 'Ombak Bintang', type: 'Air', power: 82, accuracy: 96, description: 'Terjangan gelombang air berkecepatan tinggi.' },
      { id: 'psikokinesis_s', name: 'Psikokinesis', type: 'Psikis', power: 86, accuracy: 95, description: 'Pancaran energi psikis dari inti permata merah.' },
    ],
    description: 'Inti di tengah tubuhnya bersinar dalam tujuh warna pelangi.',
  },
  raikou: {
    id: 'raikou',
    dexNumber: 243,
    name: 'Raikou',
    types: ['Listrik'],
    spritePath: '/assets/aistudio/raikou_3d7d4b16.png',
    spriteSize: 72,
    baseHp: 220,
    baseAtk: 125,
    baseDef: 90,
    baseSpd: 125,
    catchRate: 0.20,
    baseExpYield: 260,
    coinReward: 280,
    habitatArea: 'area_2a',
    recommendedLevel: 55,
    moves: [
      { id: 'taring_guntur', name: 'Taring Guntur', type: 'Listrik', power: 78, accuracy: 95, description: 'Gigitan bermuatan listrik tinggi.' },
      { id: 'petir_badai', name: 'Petir Badai', type: 'Listrik', power: 98, accuracy: 88, description: 'Sambaran halilintar dari awan punggung.' },
    ],
    description: 'Mewujudkan kecepatan kilat dan auman guntur yang mengguncang bumi.',
  },
  entei: {
    id: 'entei',
    dexNumber: 244,
    name: 'Entei',
    types: ['Api'],
    spritePath: '/assets/aistudio/entei_b5e6bdd7.png',
    spriteSize: 72,
    baseHp: 235,
    baseAtk: 125,
    baseDef: 90,
    baseSpd: 110,
    catchRate: 0.20,
    baseExpYield: 260,
    coinReward: 280,
    habitatArea: 'area_2a',
    recommendedLevel: 55,
    moves: [
      { id: 'taring_api', name: 'Taring Api', type: 'Api', power: 68, accuracy: 96, description: 'Gigitan panas membara.' },
      { id: 'erupsi_suci', name: 'Api Suci', type: 'Api', power: 94, accuracy: 92, description: 'Semburan api mistis berkekuatan besar.' },
    ],
    description: 'Konon terlahir dari letusan gunung berapi yang dahsyat.',
  },
  suicune: {
    id: 'suicune',
    dexNumber: 245,
    name: 'Suicune',
    types: ['Air'],
    spritePath: '/assets/aistudio/suicune_e72657f3.png',
    spriteSize: 72,
    baseHp: 230,
    baseAtk: 95,
    baseDef: 125,
    baseSpd: 100,
    catchRate: 0.20,
    baseExpYield: 260,
    coinReward: 280,
    habitatArea: 'area_2a',
    recommendedLevel: 55,
    moves: [
      { id: 'pancaran_aurora', name: 'Pancaran Aurora', type: 'Es', power: 70, accuracy: 98, description: 'Sinar pelangi dingin kutub utara.' },
      { id: 'hidro_pompa', name: 'Hidro Pompa', type: 'Air', power: 100, accuracy: 86, description: 'Arus raksasa yang menerjang lawan.' },
    ],
    description: 'Dapat memurnikan air kotor seketika saat menjejakkan kakinya.',
  },
  latias: {
    id: 'latias',
    dexNumber: 380,
    name: 'Latias',
    types: ['Naga', 'Psikis'],
    spritePath: '/assets/aistudio/latias_2c184ea3.png',
    spriteSize: 68,
    baseHp: 210,
    baseAtk: 115,
    baseDef: 120,
    baseSpd: 120,
    catchRate: 0.18,
    baseExpYield: 270,
    coinReward: 300,
    habitatArea: 'area_2a',
    recommendedLevel: 60,
    moves: [
      { id: 'bola_kabut', name: 'Bola Kabut', type: 'Psikis', power: 84, accuracy: 95, description: 'Jurus khas gelombang kabut psikis.' },
      { id: 'pulsasi_naga', name: 'Pulsasi Naga', type: 'Naga', power: 92, accuracy: 92, description: 'Gelombang kejut naga berintensitas tinggi.' },
    ],
    description: 'Sangat cerdas dan peka terhadap perasaan manusia.',
  },
  latios: {
    id: 'latios',
    dexNumber: 381,
    name: 'Latios',
    types: ['Naga', 'Psikis'],
    spritePath: '/assets/aistudio/latios_36410fb3.png',
    spriteSize: 68,
    baseHp: 210,
    baseAtk: 135,
    baseDef: 105,
    baseSpd: 120,
    catchRate: 0.18,
    baseExpYield: 270,
    coinReward: 300,
    habitatArea: 'area_2a',
    recommendedLevel: 60,
    moves: [
      { id: 'kilau_pembersih', name: 'Kilau Pembersih', type: 'Psikis', power: 86, accuracy: 95, description: 'Jurus khas pancaran cahaya fokus.' },
      { id: 'meteor_naga', name: 'Meteor Naga', type: 'Naga', power: 104, accuracy: 88, description: 'Hujan meteor energi naga dari langit.' },
    ],
    description: 'Mampu melipat sayapnya dan terbang lebih cepat dari jet tempur.',
  },
  zygarde: {
    id: 'zygarde',
    dexNumber: 718,
    name: 'Zygarde',
    types: ['Tanah', 'Naga'],
    spritePath: '/assets/aistudio/zygarde_1921a4fe.png',
    spriteSize: 72,
    baseHp: 220,
    baseAtk: 115,
    baseDef: 115,
    baseSpd: 120,
    catchRate: 0.18,
    baseExpYield: 280,
    coinReward: 320,
    habitatArea: 'area_2a',
    recommendedLevel: 60,
    moves: [
      { id: 'gelombang_tanah', name: 'Gelombang Tanah Inti', type: 'Tanah', power: 90, accuracy: 100, description: 'Getaran gelombang tanah yang meretakkan pijakan musuh.' },
      { id: 'seribu_gelombang', name: 'Seribu Gelombang', type: 'Tanah', power: 90, accuracy: 100, description: 'Gelombang geologis sel bumi yang mengunci pergerakan musuh.' },
    ],
    description: 'Menjaga keseimbangan ekosistem dan mengawasi kedamaian alam.',
  },
  articuno: {
    id: 'articuno',
    dexNumber: 144,
    name: 'Articuno',
    types: ['Es', 'Terbang'],
    spritePath: '/assets/aistudio/articuno_d85d2a2d.png',
    spriteSize: 72,
    baseHp: 220,
    baseAtk: 105,
    baseDef: 125,
    baseSpd: 95,
    catchRate: 0.16,
    baseExpYield: 275,
    coinReward: 320,
    habitatArea: 'area_2b',
    recommendedLevel: 65,
    moves: [
      { id: 'sinar_es', name: 'Sinar Es', type: 'Es', power: 88, accuracy: 95, description: 'Pancaran sinar pembeku.' },
      { id: 'badai_salju', name: 'Badai Salju', type: 'Es', power: 104, accuracy: 85, description: 'Pusaran salju membekukan seluruh arena.' },
    ],
    description: 'Burung legendaris yang mengepakkan sayap pembeku udara.',
  },
  zapdos: {
    id: 'zapdos',
    dexNumber: 145,
    name: 'Zapdos',
    types: ['Listrik', 'Terbang'],
    spritePath: '/assets/aistudio/zapdos_6435d62a.png',
    spriteSize: 72,
    baseHp: 220,
    baseAtk: 130,
    baseDef: 100,
    baseSpd: 110,
    catchRate: 0.16,
    baseExpYield: 275,
    coinReward: 320,
    habitatArea: 'area_2b',
    recommendedLevel: 65,
    moves: [
      { id: 'halilintar', name: 'Halilintar', type: 'Listrik', power: 88, accuracy: 95, description: 'Sengatan listrik kuat dari sayap runcing.' },
      { id: 'badai_guntur', name: 'Badai Guntur', type: 'Listrik', power: 106, accuracy: 86, description: 'Sambaran petir langit raksasa.' },
    ],
    description: 'Burung petir legendaris yang terbang di tengah badai petir.',
  },
  moltres: {
    id: 'moltres',
    dexNumber: 146,
    name: 'Moltres',
    types: ['Api', 'Terbang'],
    spritePath: '/assets/aistudio/moltress_f4d46f40.png',
    spriteSize: 72,
    baseHp: 220,
    baseAtk: 130,
    baseDef: 100,
    baseSpd: 100,
    catchRate: 0.16,
    baseExpYield: 275,
    coinReward: 320,
    habitatArea: 'area_2b',
    recommendedLevel: 65,
    moves: [
      { id: 'sayap_api', name: 'Sayap Api', type: 'Api', power: 76, accuracy: 96, description: 'Kepakan sayap penuh nyala api.' },
      { id: 'semburan_panas', name: 'Semburan Panas', type: 'Api', power: 104, accuracy: 88, description: 'Gelombang hawa panas yang membakar.' },
    ],
    description: 'Burung api legendaris yang membawa hawa musim semi hangat.',
  },
  terapagos: {
    id: 'terapagos',
    dexNumber: 1024,
    name: 'Terapagos',
    types: ['Normal', 'Psikis'],
    spritePath: '/assets/aistudio/terapagos_bb3c2dc3.png',
    spriteSize: 72,
    baseHp: 235,
    baseAtk: 110,
    baseDef: 125,
    baseSpd: 95,
    catchRate: 0.15,
    baseExpYield: 290,
    coinReward: 340,
    habitatArea: 'area_2b',
    recommendedLevel: 65,
    moves: [
      { id: 'bintang_terastal', name: 'Bintang Terastal', type: 'Normal', power: 95, accuracy: 100, description: 'Tembakan pancaran kristal prisma murni berkilau intan.' },
      { id: 'prisma_psikis', name: 'Prisma Psikis', type: 'Psikis', power: 85, accuracy: 100, description: 'Cahaya pikiran yang dibiaskan oleh cangkang kristal permata.' },
    ],
    description: 'Kura-kura purba yang menyimpan kilau kristal Terastal abadi.',
  },
  kyogre: {
    id: 'kyogre',
    dexNumber: 382,
    name: 'Kyogre',
    types: ['Air'],
    spritePath: '/assets/aistudio/Kyogre_e13953ab.png',
    spriteSize: 76,
    baseHp: 240,
    baseAtk: 150,
    baseDef: 120,
    baseSpd: 100,
    catchRate: 0.14,
    baseExpYield: 320,
    coinReward: 380,
    habitatArea: 'area_3',
    recommendedLevel: 70,
    moves: [
      { id: 'ombak_pasang', name: 'Ombak Pasang', type: 'Air', power: 84, accuracy: 96, description: 'Gelombang laut besar menghantam pesisir.' },
      { id: 'denyut_asal', name: 'Denyut Asal', type: 'Air', power: 110, accuracy: 88, description: 'Jurus khas pancaran biru laut dalam.' },
    ],
    description: 'Penguasa lautan yang mampu menaikkan permukaan samudra.',
  },
  groudon: {
    id: 'groudon',
    dexNumber: 383,
    name: 'Groudon',
    types: ['Tanah', 'Api'],
    spritePath: '/assets/aistudio/Groudon_89be5345.png',
    spriteSize: 76,
    baseHp: 240,
    baseAtk: 155,
    baseDef: 130,
    baseSpd: 95,
    catchRate: 0.14,
    baseExpYield: 320,
    coinReward: 380,
    habitatArea: 'area_3',
    recommendedLevel: 70,
    moves: [
      { id: 'gempa_bumi', name: 'Gempa Bumi', type: 'Tanah', power: 92, accuracy: 96, description: 'Guncangan hebat yang meretakkan tanah.' },
      { id: 'pedang_jurang', name: 'Pedang Jurang', type: 'Tanah', power: 112, accuracy: 88, description: 'Jurus khas bilah batu raksasa dari bumi.' },
    ],
    description: 'Penguasa daratan yang sanggup mengeringkan samudra dengan magma.',
  },
  golisopod: {
    id: 'golisopod',
    dexNumber: 768,
    name: 'Golisopod',
    types: ['Serangga', 'Air'],
    spritePath: '/assets/aistudio/golisopod_f4d7c839.png',
    spriteSize: 72,
    baseHp: 215,
    baseAtk: 130,
    baseDef: 145,
    baseSpd: 65,
    catchRate: 0.25,
    baseExpYield: 240,
    coinReward: 260,
    habitatArea: 'area_3',
    recommendedLevel: 70,
    moves: [
      { id: 'cakar_pertama', name: 'Sergapan Cakar Kilat', type: 'Serangga', power: 90, accuracy: 100, description: 'Serbuan cakar mendadak berdaya rusak tinggi.' },
      { id: 'air_terjun', name: 'Meriam Air Terjun', type: 'Air', power: 85, accuracy: 100, description: 'Benturan semburan air pasang laut berkekuatan besar.' },
    ],
    description: 'Berzirah baja berat dan menyabetkan cakar berkecepatan tinggi.',
  },
  rayquaza: {
    id: 'rayquaza',
    dexNumber: 384,
    name: 'Rayquaza',
    types: ['Naga', 'Terbang'],
    spritePath: '/assets/aistudio/rayquaza_b40d6a2b.png',
    spriteSize: 78,
    baseHp: 245,
    baseAtk: 155,
    baseDef: 105,
    baseSpd: 115,
    catchRate: 0.12,
    baseExpYield: 340,
    coinReward: 420,
    habitatArea: 'area_3',
    recommendedLevel: 75,
    moves: [
      { id: 'naik_naga', name: 'Naik Naga', type: 'Terbang', power: 114, accuracy: 92, description: 'Jurus khas terjunan zamrud dari langit.' },
      { id: 'amarah_naga', name: 'Amarah Naga', type: 'Naga', power: 108, accuracy: 90, description: 'Gelombang energi naga tak terbendung.' },
    ],
    description: 'Terbang di lapisan ozon dan menengahi perseteruan Groudon dan Kyogre.',
  },
  lugia: {
    id: 'lugia',
    dexNumber: 249,
    name: 'Lugia',
    types: ['Psikis', 'Terbang'],
    spritePath: '/assets/aistudio/lugia_6977890c.png',
    spriteSize: 76,
    baseHp: 245,
    baseAtk: 105,
    baseDef: 145,
    baseSpd: 120,
    catchRate: 0.12,
    baseExpYield: 330,
    coinReward: 400,
    habitatArea: 'area_3',
    recommendedLevel: 75,
    moves: [
      { id: 'ledakan_aero', name: 'Ledakan Aero', type: 'Terbang', power: 106, accuracy: 92, description: 'Jurus khas meriam pusaran angin perak.' },
      { id: 'gelombang_batin', name: 'Gelombang Batin', type: 'Psikis', power: 88, accuracy: 96, description: 'Tekanan psikis penjaga lautan.' },
    ],
    description: 'Penjaga lautan yang berdiam di palung laut terdalam.',
  },
  ho_oh: {
    id: 'ho_oh',
    dexNumber: 250,
    name: 'Ho-Oh',
    types: ['Api', 'Terbang'],
    spritePath: '/assets/aistudio/ho-oh_e5742142.png',
    spriteSize: 76,
    baseHp: 245,
    baseAtk: 135,
    baseDef: 135,
    baseSpd: 100,
    catchRate: 0.12,
    baseExpYield: 330,
    coinReward: 400,
    habitatArea: 'area_3',
    recommendedLevel: 75,
    moves: [
      { id: 'api_sakral', name: 'Api Sakral', type: 'Api', power: 108, accuracy: 92, description: 'Jurus khas api pelangi pembawa harapan.' },
      { id: 'burung_berani', name: 'Terjangan Pelangi', type: 'Terbang', power: 98, accuracy: 92, description: 'Serbuan udara dengan sayap bercahaya.' },
    ],
    description: 'Membentangkan sayap pelangi dan konon membawa kebahagiaan abadi.',
  },
  mew: {
    id: 'mew',
    dexNumber: 151,
    name: 'Mew',
    types: ['Psikis'],
    spritePath: '/assets/aistudio/mew_2285a17c.png',
    spriteSize: 64,
    baseHp: 240,
    baseAtk: 120,
    baseDef: 120,
    baseSpd: 120,
    catchRate: 0.15,
    baseExpYield: 300,
    coinReward: 350,
    habitatArea: 'area_3b',
    recommendedLevel: 75,
    moves: [
      { id: 'psikokinesis', name: 'Psikokinesis', type: 'Psikis', power: 78, accuracy: 95, description: 'Kekuatan pikiran yang menghempaskan target.' },
      { id: 'sinar_asal', name: 'Sinar Asal', type: 'Psikis', power: 92, accuracy: 90, description: 'Ledakan cahaya awal penciptaan.' },
    ],
    description: 'Pokémon misterius yang menyimpan gen seluruh Pokémon.',
  },
  nihilego: {
    id: 'nihilego',
    dexNumber: 793,
    name: 'Nihilego',
    types: ['Racun', 'Tanah'],
    spritePath: '/assets/aistudio/nihilego_0d294ba9.png',
    spriteSize: 70,
    baseHp: 245,
    baseAtk: 135,
    baseDef: 95,
    baseSpd: 115,
    catchRate: 0.15,
    baseExpYield: 290,
    coinReward: 350,
    habitatArea: 'area_3b',
    recommendedLevel: 75,
    moves: [
      { id: 'bisa_parasit', name: 'Bisa Neurotoksin', type: 'Racun', power: 90, accuracy: 100, description: 'Semprotan racun parasit yang melumpuhkan syaraf musuh.' },
      { id: 'bom_lumpur_asam', name: 'Bom Lumpur Asam', type: 'Racun', power: 85, accuracy: 100, description: 'Gumpalan racun pekat berdaya larut tinggi.' },
    ],
    description: 'Ultra Beast mirip ubur-ubur kaca dari lubang cacing dimensi.',
  },
  dialga: {
    id: 'dialga',
    dexNumber: 483,
    name: 'Dialga',
    types: ['Baja', 'Naga'],
    spritePath: '/assets/aistudio/dialga_34d234ee.png',
    spriteSize: 78,
    baseHp: 260,
    baseAtk: 155,
    baseDef: 125,
    baseSpd: 100,
    catchRate: 0.10,
    baseExpYield: 360,
    coinReward: 500,
    habitatArea: 'area_3b',
    recommendedLevel: 80,
    isBoss: true,
    moves: [
      { id: 'auman_waktu', name: 'Auman Waktu', type: 'Naga', power: 120, accuracy: 90, description: 'Jurus khas distorsi ruang-waktu yang mengguncang semesta.' },
      { id: 'meriam_kilat', name: 'Meriam Kilat Baja', type: 'Baja', power: 96, accuracy: 95, description: 'Tembakan cahaya logam dari permata dada.' },
    ],
    description: 'Dewa pengendali aliran waktu di alam semesta.',
  },
  palkia: {
    id: 'palkia',
    dexNumber: 484,
    name: 'Palkia',
    types: ['Air', 'Naga'],
    spritePath: '/assets/aistudio/palkia_2c7827e8.png',
    spriteSize: 78,
    baseHp: 250,
    baseAtk: 155,
    baseDef: 125,
    baseSpd: 110,
    catchRate: 0.10,
    baseExpYield: 360,
    coinReward: 500,
    habitatArea: 'area_3b',
    recommendedLevel: 80,
    isBoss: true,
    moves: [
      { id: 'belah_ruang', name: 'Belah Ruang', type: 'Naga', power: 118, accuracy: 92, description: 'Jurus khas sobekan dimensi yang membelah arena.' },
      { id: 'gelombang_kosmik', name: 'Gelombang Kosmik', type: 'Air', power: 98, accuracy: 92, description: 'Arus air berenergi mutiara bintang.' },
    ],
    description: 'Dewa penguasa dimensi dan ruang tanpa batas.',
  },
  giratina: {
    id: 'giratina',
    dexNumber: 487,
    name: 'Giratina',
    types: ['Hantu', 'Naga'],
    spritePath: '/assets/aistudio/giratina_a43e1563.png',
    spriteSize: 80,
    baseHp: 280,
    baseAtk: 135,
    baseDef: 135,
    baseSpd: 100,
    catchRate: 0.08,
    baseExpYield: 380,
    coinReward: 550,
    habitatArea: 'area_3b',
    recommendedLevel: 80,
    isBoss: true,
    moves: [
      { id: 'kekuatan_bayangan', name: 'Kekuatan Bayangan', type: 'Hantu', power: 122, accuracy: 92, description: 'Jurus khas serangan tak terhindarkan dari Dunia Terbalik.' },
      { id: 'denyut_terbalik', name: 'Denyut Terbalik', type: 'Naga', power: 104, accuracy: 94, description: 'Gelombang energi naga gelap.' },
    ],
    description: 'Penguasa Dunia Terbalik yang mengawasi bayangan semesta.',
  },
  miraidon: {
    id: 'miraidon',
    dexNumber: 1008,
    name: 'Miraidon',
    types: ['Listrik', 'Naga'],
    spritePath: '/assets/aistudio/miraidon_8587d2dd.png',
    spriteSize: 76,
    baseHp: 255,
    baseAtk: 145,
    baseDef: 115,
    baseSpd: 140,
    catchRate: 0.10,
    baseExpYield: 370,
    coinReward: 520,
    habitatArea: 'area_3b',
    recommendedLevel: 80,
    isBoss: true,
    moves: [
      { id: 'plasma_hadron', name: 'Mesin Plasma Hadron', type: 'Listrik', power: 100, accuracy: 100, description: 'Tembakan pancaran plasma listrik bermuatan hadron masa depan.' },
      { id: 'denyut_naga_f', name: 'Denyut Naga Futuristik', type: 'Naga', power: 90, accuracy: 100, description: 'Gelombang sonik naga berfrekuensi tinggi.' },
    ],
    description: 'Pokémon futuristik berenergi hadron berkecepatan kilat.',
  },
  arbok: {
    id: 'arbok',
    dexNumber: 24,
    name: 'Arbok',
    types: ['Racun'],
    spritePath: '/assets/aistudio/arbok_f1e38593.png',
    spriteSize: 68,
    baseHp: 230,
    baseAtk: 120,
    baseDef: 105,
    baseSpd: 100,
    catchRate: 0.20,
    baseExpYield: 240,
    coinReward: 250,
    habitatArea: 'area_4a',
    recommendedLevel: 80,
    isBoss: true,
    moves: [
      { id: 'taring_racun', name: 'Taring Racun', type: 'Racun', power: 62, accuracy: 98, description: 'Gigitan taring berbisa yang tajam.' },
      { id: 'tembakan_sampah', name: 'Serbuan Racun', type: 'Racun', power: 88, accuracy: 90, description: 'Semburan cairan racun bertekanan tinggi.' },
    ],
    description: 'Penjaga garis pertahanan Markas Tim Rocket.',
  },
  weezing: {
    id: 'weezing',
    dexNumber: 110,
    name: 'Weezing',
    types: ['Racun'],
    spritePath: '/assets/aistudio/weezing_2ea5a510.png',
    spriteSize: 68,
    baseHp: 235,
    baseAtk: 115,
    baseDef: 135,
    baseSpd: 85,
    catchRate: 0.20,
    baseExpYield: 245,
    coinReward: 260,
    habitatArea: 'area_4a',
    recommendedLevel: 80,
    isBoss: true,
    moves: [
      { id: 'asap_racun', name: 'Kabut Asam', type: 'Racun', power: 60, accuracy: 100, description: 'Hembusan asap beracun yang menyelimuti target.' },
      { id: 'gelombang_lumpur', name: 'Gelombang Lumpur', type: 'Racun', power: 86, accuracy: 94, description: 'Ledakan gelombang lumpur beracun ke sekitar.' },
    ],
    description: 'Menyemburkan gas beracun pekat di dalam benteng Tim Rocket.',
  },
  genesect: {
    id: 'genesect',
    dexNumber: 649,
    name: 'Genesect',
    types: ['Serangga', 'Baja'],
    spritePath: '/assets/aistudio/genesect_7ea39dd9.png',
    spriteSize: 74,
    baseHp: 260,
    baseAtk: 160,
    baseDef: 125,
    baseSpd: 135,
    catchRate: 0.05,
    baseExpYield: 400,
    coinReward: 600,
    habitatArea: 'area_4a',
    recommendedLevel: 85,
    isBoss: true,
    uncatchable: true,
    moves: [
      { id: 'dengung_serangga', name: 'Dengung Serangga', type: 'Serangga', power: 78, accuracy: 95, description: 'Gelombang sonik berfrekuensi tajam.' },
      { id: 'bom_tekno', name: 'Ledakan Tekno', type: 'Baja', power: 95, accuracy: 90, description: 'Tembakan energi dari meriam punggung.' },
    ],
    description: 'Pokémon purba yang dimodifikasi oleh Tim Rocket dengan meriam punggung canggih.',
  },
  mewtwo: {
    id: 'mewtwo',
    dexNumber: 150,
    name: 'Mewtwo',
    types: ['Psikis'],
    spritePath: '/assets/aistudio/mewtwo_d99adeb9.png',
    spriteSize: 76,
    baseHp: 275,
    baseAtk: 170,
    baseDef: 120,
    baseSpd: 145,
    catchRate: 0.05,
    baseExpYield: 420,
    coinReward: 700,
    habitatArea: 'area_4a',
    recommendedLevel: 85,
    isBoss: true,
    uncatchable: true,
    moves: [
      { id: 'psikostrike', name: 'Psikostrike', type: 'Psikis', power: 108, accuracy: 92, description: 'Jurus pamungkas gelombang kejut fisik-psikis.' },
      { id: 'bola_bayangan', name: 'Bola Bayangan', type: 'Hantu', power: 82, accuracy: 95, description: 'Gumpalan bayangan gelap yang meledak.' },
    ],
    description: 'Hasil rekayasa genetika puncak Tim Rocket berdaya tempur mutlak.',
  },
  mega_mewtwo_x: {
    id: 'mega_mewtwo_x',
    dexNumber: 1501,
    name: 'Mega Mewtwo X',
    types: ['Psikis', 'Baja'],
    spritePath: '/assets/aistudio/mega_mewtwo_x_1bbe2d29.png',
    spriteSize: 78,
    baseHp: 285,
    baseAtk: 190,
    baseDef: 130,
    baseSpd: 145,
    catchRate: 0.02,
    baseExpYield: 480,
    coinReward: 850,
    habitatArea: 'area_4a',
    recommendedLevel: 85,
    isBoss: true,
    uncatchable: true,
    moves: [
      { id: 'psikotebas_x', name: 'Psikotebas X', type: 'Psikis', power: 112, accuracy: 96, description: 'Bilah energi psikis jarak dekat berdaya hancur ekstrem.' },
      { id: 'psikostrike_x', name: 'Psikostrike', type: 'Psikis', power: 116, accuracy: 92, description: 'Gelombang kejut telekinetik yang menghancurkan pertahanan.' },
    ],
    description: 'Wujud Mega Evolusi fisik Mewtwo dengan pertahanan baja dan pukulan dahsyat.',
  },
  mega_mewtwo_y: {
    id: 'mega_mewtwo_y',
    dexNumber: 1502,
    name: 'Mega Mewtwo Y',
    types: ['Psikis'],
    spritePath: '/assets/aistudio/mega_mewtwo_y_152e53b1.png',
    spriteSize: 78,
    baseHp: 275,
    baseAtk: 195,
    baseDef: 105,
    baseSpd: 155,
    catchRate: 0.02,
    baseExpYield: 480,
    coinReward: 850,
    habitatArea: 'area_4a',
    recommendedLevel: 85,
    isBoss: true,
    uncatchable: true,
    moves: [
      { id: 'bola_aura_y', name: 'Bola Aura Y', type: 'Psikis', power: 102, accuracy: 100, description: 'Bola energi psikis super padat yang tak pernah meleset.' },
      { id: 'psikostrike_y', name: 'Psikostrike', type: 'Psikis', power: 118, accuracy: 92, description: 'Ledakan gelombang pikiran berintensitas tertinggi.' },
    ],
    description: 'Wujud Mega Evolusi spesial Mewtwo dengan kekuatan psikis melampaui batas.',
  },
  arbzeewing: {
    id: 'arbzeewing',
    dexNumber: 9001,
    name: 'Arbzeewing',
    types: ['Racun', 'Terbang'],
    spritePath: '/assets/aistudio/arbzeewing_3a29ccea.png',
    spriteSize: 80,
    baseHp: 280,
    baseAtk: 165,
    baseDef: 150,
    baseSpd: 125,
    catchRate: 0.02,
    baseExpYield: 460,
    coinReward: 800,
    habitatArea: 'area_4a',
    recommendedLevel: 85,
    isBoss: true,
    uncatchable: true,
    moves: [
      { id: 'fus_taring_gas', name: 'Taring Gas Beracun', type: 'Racun', power: 88, accuracy: 96, description: 'Gigitan taring kobra berbalut gas asam.' },
      { id: 'fus_nova_arbzeewing', name: 'Nova Arbzeewing', type: 'Racun', power: 114, accuracy: 92, description: 'Ledakan gas racun pamungkas Arbzeewing.' },
    ],
    description: 'Fusion pamungkas Arbok dan Weezing yang disempurnakan teknologi Tim Rocket.',
  },
};

export const POKEMON_LIST = Object.values(POKEMON_SPECIES);

export const FUSION_FORMS: Record<FusionFormId, FusionFormDef> = {
  pikamew: {
    id: 'pikamew',
    name: 'Pikamew',
    types: ['Listrik', 'Psikis'],
    spritePath: '/assets/aistudio/pikamew_f5f18366.png',
    requiredSpeciesIds: ['pikachu', 'mew'],
    statMultiplier: 1.5,
    moves: [
      { id: 'psy_bolt', name: 'Psy Bolt', type: 'Psikis', power: 85, accuracy: 100, description: 'Sambaran listrik psikis.' },
      { id: 'thunder_wave', name: 'Thunder Wave', type: 'Listrik', power: 75, accuracy: 100, description: 'Gelombang kejut.' },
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
      { id: 'spark_scratch', name: 'Spark Scratch', type: 'Listrik', power: 80, accuracy: 100, description: 'Cakaran berlistrik.' },
      { id: 'quick_pay', name: 'Quick Pay', type: 'Normal', power: 65, accuracy: 100, description: 'Serangan koin cepat.' },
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
      { id: 'mind_scratch', name: 'Mind Scratch', type: 'Psikis', power: 85, accuracy: 100, description: 'Cakaran psikis tajam.' },
      { id: 'aura_coin', name: 'Aura Coin', type: 'Normal', power: 75, accuracy: 100, description: 'Koin aura energi.' },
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
      { id: 'psy_flame', name: 'Psy Flame', type: 'Psikis', power: 95, accuracy: 100, description: 'Api psikis.' },
    ],
    description: 'Fusion eksperimental Mew dan Charizard.',
  },
  arbzeewing: {
    id: 'arbzeewing',
    name: 'Arbzeewing',
    types: ['Racun', 'Serangga'],
    spritePath: '/assets/aistudio/arbzeewing_3a29ccea.png',
    requiredSpeciesIds: ['arbok', 'genesect'],
    statMultiplier: 1.6,
    moves: [
      { id: 'toxic_beam', name: 'Toxic Beam', type: 'Racun', power: 100, accuracy: 100, description: 'Sinar beracun.' },
    ],
    description: 'Fusion Arbok dan Genesect.',
  },
  starnix: {
    id: 'starnix',
    name: 'Starnix',
    types: ['Air', 'Baja'],
    spritePath: '/assets/aistudio/starnix_7f7a1a4d.png',
    requiredSpeciesIds: ['starmie', 'steelix'],
    statMultiplier: 1.5,
    moves: [
      { id: 'hydro_iron', name: 'Hydro Iron', type: 'Baja', power: 90, accuracy: 100, description: 'Semburan air berlapis baja.' },
    ],
    description: 'Fusion Starmie dan Steelix.',
  },
  blachasaur: {
    id: 'blachasaur',
    name: 'Blachasaur',
    types: ['Rumput', 'Api'],
    spritePath: '/assets/aistudio/blachasaur_8b266f52.png',
    requiredSpeciesIds: ['venusaur', 'charizard'],
    statMultiplier: 1.5,
    moves: [
      { id: 'solar_flare', name: 'Solar Flare', type: 'Rumput', power: 100, accuracy: 100, description: 'Suar surya.' },
    ],
    description: 'Fusion Venusaur dan Charizard.',
  },
};

export const FUSION_FORM_LIST = Object.values(FUSION_FORMS);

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

export function canMegaEvolve(speciesId: string): boolean {
  return ['mewtwo', 'rayquaza', 'groudon', 'kyogre', 'charizard'].includes(speciesId);
}

export function computeRealPokemonStats(speciesId: string, level: number) {
  const sp = POKEMON_SPECIES[speciesId] || POKEMON_SPECIES['pikachu'];
  const l = Math.max(10, Math.min(85, level));
  const iv = 31;
  return {
    maxHp: Math.floor(((2 * sp.baseHp + iv) * l) / 100) + l + 10,
    atk: Math.floor(((2 * sp.baseAtk + iv) * l) / 100) + 5,
    def: Math.floor(((2 * sp.baseDef + iv) * l) / 100) + 5,
    spd: Math.floor(((2 * sp.baseSpd + iv) * l) / 100) + 5,
  };
}

export function createPokemonInstance(
  speciesId: string,
  level = 10,
  caughtArea?: AreaId,
  caughtAtDay?: number,
  allowOverCap?: boolean
): PokemonInstance {
  const safeSpecies = POKEMON_SPECIES[speciesId] ? speciesId : 'pikachu';
  const sp = POKEMON_SPECIES[safeSpecies] || POKEMON_SPECIES['pikachu'];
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
  const targetLevel = clampWildPokemonLevel(maxIngLevel + POKEMON_LEVEL_STEP);
  const mult = (1 + (targetLevel - 30) * 0.045) * form.statMultiplier;
  const baseSp = POKEMON_SPECIES[form.requiredSpeciesIds[0]] || POKEMON_SPECIES['pikachu'];
  const maxHp = Math.round(baseSp.baseHp * mult);
  return {
    uid: `fusion_${Math.random().toString(36).substring(2, 9)}`,
    speciesId: form.id,
    level: targetLevel,
    exp: 0,
    nextExp: nextExpForLevel(targetLevel),
    hp: maxHp,
    maxHp,
    atk: Math.round(baseSp.baseAtk * mult),
    def: Math.round(baseSp.baseDef * mult),
    spd: Math.round(baseSp.baseSpd * mult),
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
  const l = clampPokemonLevel(rawLvl);
  const rawSpecies = typeof p.speciesId === 'string' ? p.speciesId : 'pikachu';
  const safeSpecies = POKEMON_SPECIES[rawSpecies] || FUSION_FORMS[rawSpecies as FusionFormId] ? rawSpecies : 'pikachu';
  const stats = computeRealPokemonStats(safeSpecies, l);
  return {
    uid: p.uid || `poke_${Math.random().toString(36).substring(2, 9)}`,
    speciesId: safeSpecies,
    level: l,
    exp: p.exp || 0,
    nextExp: p.nextExp || nextExpForLevel(l),
    hp: typeof p.hp === 'number' ? Math.min(p.hp, stats.maxHp) : stats.maxHp,
    maxHp: stats.maxHp,
    atk: stats.atk,
    def: stats.def,
    spd: stats.spd,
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
    bag: {
      balls: { poke_ball: 10, ultra_ball: 5, master_ball: 1 },
      berries: { sitrus: 5, oran: 5, cyanmax: 2, magenmax: 1 },
      seeds: { sitrus: 3, oran: 3 },
    },
    homeInventory: {},
    gardenPlots: Array.from({ length: GARDEN_PLOT_COUNT }, (_, index) => ({
      index,
      berryId: null,
      progress: 0,
      watered: false,
      readyToHarvest: false,
    })),
    forageCooldowns: {},
    redeemedCodes: [],
    caughtSpeciesIds: [starterId],
    areaId: 'area_0',
    playerX: BUILDINGS.rumah_player.doorX,
    playerY: BUILDINGS.rumah_player.doorY + 44,
    savedAt: new Date().toISOString(),
  };
}

export function consumeMaxBerries(bagBerries: Record<string, number>, berryId: string, count: number): Record<string, number> {
  const next = { ...bagBerries };
  if ((next[berryId] || 0) >= count) {
    next[berryId] -= count;
  }
  return next;
}

const AREA_CONNECTIONS: Record<AreaId, Array<{ target: AreaId; portalId: string }>> = {
  area_0: [
    { target: 'area_1', portalId: 'p_0_to_1' },
    { target: 'area_3', portalId: 'p_0_to_3' },
    { target: 'area_2a', portalId: 'p_0_to_2a' },
  ],
  area_1: [
    { target: 'area_0', portalId: 'p_1_to_0' },
    { target: 'area_1b', portalId: 'p_1_to_1b' },
    { target: 'area_4a', portalId: 'p_1_to_4a' },
  ],
  area_1b: [
    { target: 'area_1', portalId: 'p_1b_to_1' },
  ],
  area_2a: [
    { target: 'area_0', portalId: 'p_2a_to_0' },
    { target: 'area_2b', portalId: 'p_2a_to_2b' },
  ],
  area_2b: [
    { target: 'area_2a', portalId: 'p_2b_to_2a' },
  ],
  area_3: [
    { target: 'area_0', portalId: 'p_3_to_0' },
    { target: 'area_3b', portalId: 'p_3_to_3b' },
  ],
  area_3b: [
    { target: 'area_3', portalId: 'p_3b_to_3' },
  ],
  area_4a: [
    { target: 'area_1', portalId: 'p_4a_to_1' },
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