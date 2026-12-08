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
export const MAX_POKEMON_LEVEL = 80;
export const MAX_WILD_POKEMON_LEVEL = 80;
export const MAX_MEGA_FUSION_LEVEL = 85;
export const MAX_HYPER_LEVEL = 90;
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
  const rounded = Math.round(lvl / 5) * 5;
  return Math.max(10, Math.min(MAX_POKEMON_LEVEL, rounded));
}

export function clampWildPokemonLevel(lvl: number): number {
  const rounded = Math.round(lvl / 5) * 5;
  return Math.max(30, Math.min(MAX_WILD_POKEMON_LEVEL, rounded));
}

export function nextExpForLevel(level: number): number {
  const l = Math.max(10, Math.min(MAX_POKEMON_LEVEL, level));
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
    subtitle: 'Pusat Latihan',
    areaId: 'area_3',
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
    subtitle: 'Pusat Latihan',
    areaId: 'area_2b',
    x: 1965,
    y: 416,
    width: 255,
    height: 210,
    doorX: 2092,
    doorY: 626,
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
      { spawnId: 'sp_0_mew', speciesId: 'mew', level: 30, patrolSpeed: 48, waypoints: [{ x: 300, y: 750 }, { x: 490, y: 750 }, { x: 490, y: 940 }, { x: 300, y: 940 }] },
      { spawnId: 'sp_0_tera', speciesId: 'terapagos', level: 30, patrolSpeed: 42, waypoints: [{ x: 840, y: 890 }, { x: 1050, y: 890 }, { x: 1050, y: 1060 }, { x: 840, y: 1060 }] },
      { spawnId: 'sp_0_eevee', speciesId: 'eevee', level: 30, patrolSpeed: 45, waypoints: [{ x: 500, y: 500 }, { x: 700, y: 500 }, { x: 700, y: 620 }, { x: 500, y: 620 }] },
      { spawnId: 'sp_0_jiggly', speciesId: 'jigglypuff', level: 30, patrolSpeed: 44, waypoints: [{ x: 1000, y: 500 }, { x: 1200, y: 500 }, { x: 1200, y: 620 }, { x: 1000, y: 620 }] },
      { spawnId: 'sp_0_ditto', speciesId: 'ditto', level: 30, patrolSpeed: 46, waypoints: [{ x: 1700, y: 500 }, { x: 1900, y: 500 }, { x: 1900, y: 620 }, { x: 1700, y: 620 }] },
      { spawnId: 'sp_0_psyduck', speciesId: 'psyduck', level: 30, patrolSpeed: 45, waypoints: [{ x: 300, y: 500 }, { x: 450, y: 500 }, { x: 450, y: 620 }, { x: 300, y: 620 }] },
      { spawnId: 'sp_0_umbreon', speciesId: 'umbreon', level: 30, patrolSpeed: 48, waypoints: [{ x: 1350, y: 880 }, { x: 1580, y: 880 }, { x: 1580, y: 1020 }, { x: 1350, y: 1020 }] },
      { spawnId: 'sp_0_mimikyu', speciesId: 'mimikyu', level: 30, patrolSpeed: 50, waypoints: [{ x: 1750, y: 800 }, { x: 1980, y: 800 }, { x: 1980, y: 940 }, { x: 1750, y: 940 }] },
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
    subtitle: 'Kota Asal Pelatih (Rekomendasi Lv. 30–40)',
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
      { spawnId: 'sp_1_celebi', speciesId: 'celebi', level: 30, patrolSpeed: 48, waypoints: [{ x: 500, y: 750 }, { x: 720, y: 750 }, { x: 720, y: 880 }, { x: 500, y: 880 }] },
      { spawnId: 'sp_1_victini', speciesId: 'victini', level: 40, patrolSpeed: 48, waypoints: [{ x: 1400, y: 750 }, { x: 1620, y: 750 }, { x: 1620, y: 880 }, { x: 1400, y: 880 }] },
      { spawnId: 'sp_1_manaphy', speciesId: 'manaphy', level: 40, patrolSpeed: 46, waypoints: [{ x: 600, y: 950 }, { x: 820, y: 950 }, { x: 820, y: 1080 }, { x: 600, y: 1080 }] },
      { spawnId: 'sp_1_venu', speciesId: 'venusaur', level: 40, patrolSpeed: 40, waypoints: [{ x: 1500, y: 950 }, { x: 1720, y: 950 }, { x: 1720, y: 1080 }, { x: 1500, y: 1080 }] },
      { spawnId: 'sp_1_chari', speciesId: 'charizard', level: 40, patrolSpeed: 52, waypoints: [{ x: 700, y: 350 }, { x: 920, y: 350 }, { x: 920, y: 460 }, { x: 700, y: 460 }] },
      { spawnId: 'sp_1_blast', speciesId: 'blastoise', level: 40, patrolSpeed: 44, waypoints: [{ x: 1350, y: 115 }, { x: 1580, y: 115 }, { x: 1580, y: 195 }, { x: 1350, y: 195 }] },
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
    subtitle: 'Jalur Pendakian (Rekomendasi Lv. 40)',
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
      { spawnId: 'sp_1b_garde', speciesId: 'gardevoir', level: 40, patrolSpeed: 48, waypoints: [{ x: 550, y: 700 }, { x: 800, y: 700 }, { x: 800, y: 850 }, { x: 550, y: 850 }] },
      { spawnId: 'sp_1b_gall', speciesId: 'gallade', level: 40, patrolSpeed: 50, waypoints: [{ x: 1450, y: 700 }, { x: 1700, y: 700 }, { x: 1700, y: 850 }, { x: 1450, y: 850 }] },
      { spawnId: 'sp_1b_silv', speciesId: 'silvally', level: 50, patrolSpeed: 46, waypoints: [{ x: 600, y: 900 }, { x: 850, y: 900 }, { x: 850, y: 1050 }, { x: 600, y: 1050 }] },
      { spawnId: 'sp_1b_steel', speciesId: 'steelix', level: 40, patrolSpeed: 38, waypoints: [{ x: 1400, y: 900 }, { x: 1650, y: 900 }, { x: 1650, y: 1050 }, { x: 1400, y: 1050 }] },
      { spawnId: 'sp_1b_star', speciesId: 'starmie', level: 40, patrolSpeed: 52, waypoints: [{ x: 950, y: 400 }, { x: 1200, y: 400 }, { x: 1200, y: 520 }, { x: 950, y: 520 }] },
    ],
    forageNodes: [
      { id: 'fn_1b_1', areaId: 'area_1b', x: 642, y: 516, berryId: 'rawst', respawnMinutes: 10 },
      { id: 'fn_1b_2', areaId: 'area_1b', x: 1700, y: 750, berryId: 'leppa', respawnMinutes: 12 },
    ],
  },
  area_1c: {
    id: 'area_1c',
    code: '1C',
    name: 'Area 1C · Kota & Perbukitan Batu',
    subtitle: 'Perkotaan Atas & Perbukitan Bebatuan Bawah (Zona Aman)',
    bgPath: '',
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT * 2,
    portals: [
      { id: 'p_1c_to_1b', x: 75, y: 665, radius: 48, targetArea: 'area_1b', targetX: 2210, targetY: 665, label: 'Area 1B · Jalur Perbukitan', directionHint: 'Barat' },
    ],
    signposts: [
      { id: 'sp_1c_1', x: 320, y: 540, title: 'Distrik Timur Area 1C', subtitle: 'Zona aman tanpa Pokémon liar · Kota Utara & Bukit Selatan' },
      { id: 'sp_1c_2', x: 1326, y: 1318, title: 'Gerbang Perbukitan Bebatuan', subtitle: 'Jalur selatan menuju lembah bukit batu & hutan lebat' },
    ],
    roadMarkings: [],
    spawns: [],
    forageNodes: [],
  },
  area_2a: {
    id: 'area_2a',
    code: '2A',
    name: 'Area 2A · Hutan Lebat',
    subtitle: 'Habitat Hijau (Rekomendasi Lv. 50)',
    bgPath: '',
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    portals: [
      { id: 'p_2a_to_0', x: 75, y: 678, radius: 48, targetArea: 'area_0', targetX: 2200, targetY: 1108, label: 'Area 0 · Rumah & Kebun', directionHint: 'Barat' },
      { id: 'p_2a_to_2b', x: 2320, y: 678, radius: 48, targetArea: 'area_2b', targetX: 190, targetY: 678, label: 'Area 2B · Rimba Timur', directionHint: 'Timur' },
    ],
    signposts: [],
    roadMarkings: [],
    spawns: [
      { spawnId: 'sp_2a_raikou', speciesId: 'raikou', level: 50, patrolSpeed: 52, waypoints: [{ x: 500, y: 650 }, { x: 750, y: 650 }, { x: 750, y: 800 }, { x: 500, y: 800 }] },
      { spawnId: 'sp_2a_entei', speciesId: 'entei', level: 50, patrolSpeed: 50, waypoints: [{ x: 1500, y: 650 }, { x: 1750, y: 650 }, { x: 1750, y: 800 }, { x: 1500, y: 800 }] },
      { spawnId: 'sp_2a_suicune', speciesId: 'suicune', level: 50, patrolSpeed: 48, waypoints: [{ x: 600, y: 880 }, { x: 850, y: 880 }, { x: 850, y: 1020 }, { x: 600, y: 1020 }] },
      { spawnId: 'sp_2a_latias', speciesId: 'latias', level: 50, patrolSpeed: 54, waypoints: [{ x: 1400, y: 880 }, { x: 1650, y: 880 }, { x: 1650, y: 1020 }, { x: 1400, y: 1020 }] },
      { spawnId: 'sp_2a_latios', speciesId: 'latios', level: 50, patrolSpeed: 54, waypoints: [{ x: 850, y: 380 }, { x: 1100, y: 380 }, { x: 1100, y: 500 }, { x: 850, y: 500 }] },
      { spawnId: 'sp_2a_zygarde', speciesId: 'zygarde', level: 50, patrolSpeed: 48, waypoints: [{ x: 1250, y: 380 }, { x: 1500, y: 380 }, { x: 1500, y: 500 }, { x: 1250, y: 500 }] },
    ],
    forageNodes: [
      { id: 'fn_2a_1', areaId: 'area_2a', x: 700, y: 400, berryId: 'sitrus', respawnMinutes: 10 },
      { id: 'fn_2a_2', areaId: 'area_2a', x: 1650, y: 850, berryId: 'rawst', respawnMinutes: 10 },
    ],
  },
  area_2b: {
    id: 'area_2b',
    code: '2B',
    name: 'Area 2B · Rimba Timur',
    subtitle: 'Rimba Timur (Rekomendasi Lv. 50–60)',
    bgPath: '',
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    portals: [
      { id: 'p_2b_to_2a', x: 75, y: 678, radius: 48, targetArea: 'area_2a', targetX: 2200, targetY: 678, label: 'Area 2A · Hutan Lebat', directionHint: 'Barat' },
      { id: 'p_2b_to_2c', x: 2320, y: 678, radius: 48, targetArea: 'area_2c', targetX: 190, targetY: 678, label: 'Area 2C · Lereng Volkanik', directionHint: 'Timur' },
    ],
    signposts: [
      { id: 'sp_2b_1', x: 1946, y: 620, title: 'Poke Training Center', subtitle: 'Pusat latihan intensif EXP Area 2B' },
    ],
    roadMarkings: [],
    spawns: [
      { spawnId: 'sp_2b_suic', speciesId: 'suicune', level: 50, patrolSpeed: 48, waypoints: [{ x: 600, y: 880 }, { x: 850, y: 880 }, { x: 850, y: 1020 }, { x: 600, y: 1020 }] },
      { spawnId: 'sp_2b_raik', speciesId: 'raikou', level: 50, patrolSpeed: 52, waypoints: [{ x: 500, y: 650 }, { x: 750, y: 650 }, { x: 750, y: 800 }, { x: 500, y: 800 }] },
      { spawnId: 'sp_2b_latias', speciesId: 'latias', level: 50, patrolSpeed: 54, waypoints: [{ x: 1400, y: 880 }, { x: 1650, y: 880 }, { x: 1650, y: 1020 }, { x: 1400, y: 1020 }] },
      { spawnId: 'sp_2b_latios', speciesId: 'latios', level: 50, patrolSpeed: 54, waypoints: [{ x: 850, y: 380 }, { x: 1100, y: 380 }, { x: 1100, y: 500 }, { x: 850, y: 500 }] },
      { spawnId: 'sp_2b_zygarde', speciesId: 'zygarde', level: 60, patrolSpeed: 48, waypoints: [{ x: 1250, y: 380 }, { x: 1500, y: 380 }, { x: 1500, y: 500 }, { x: 1250, y: 500 }] },
    ],
    forageNodes: [
      { id: 'fn_2b_1', areaId: 'area_2b', x: 700, y: 400, berryId: 'rawst', respawnMinutes: 10 },
      { id: 'fn_2b_2', areaId: 'area_2b', x: 1650, y: 850, berryId: 'leppa', respawnMinutes: 12 },
    ],
  },
  area_2c: {
    id: 'area_2c',
    code: '2C',
    name: 'Area 2C · Lereng Volkanik',
    subtitle: 'Kaki Gunung Api (Rekomendasi Lv. 50–60)',
    bgPath: '',
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    portals: [
      { id: 'p_2c_to_2b', x: 75, y: 678, radius: 48, targetArea: 'area_2b', targetX: 2200, targetY: 678, label: 'Area 2B · Rimba Timur', directionHint: 'Barat' },
      { id: 'p_2c_to_2d', x: 2320, y: 678, radius: 48, targetArea: 'area_2d', targetX: 190, targetY: 678, label: 'Area 2D · Dataran Tinggi Volkanik', directionHint: 'Timur' },
    ],
    signposts: [],
    roadMarkings: [],
    spawns: [
      { spawnId: 'sp_2c_entei', speciesId: 'entei', level: 50, patrolSpeed: 50, waypoints: [{ x: 500, y: 650 }, { x: 750, y: 650 }, { x: 750, y: 800 }, { x: 500, y: 800 }] },
      { spawnId: 'sp_2c_zap', speciesId: 'zapdos', level: 60, patrolSpeed: 52, waypoints: [{ x: 1500, y: 650 }, { x: 1750, y: 650 }, { x: 1750, y: 800 }, { x: 1500, y: 800 }] },
      { spawnId: 'sp_2c_molt', speciesId: 'moltres', level: 60, patrolSpeed: 50, waypoints: [{ x: 650, y: 880 }, { x: 900, y: 880 }, { x: 900, y: 1020 }, { x: 650, y: 1020 }] },
      { spawnId: 'sp_2c_zyg', speciesId: 'zygarde', level: 60, patrolSpeed: 48, waypoints: [{ x: 1400, y: 880 }, { x: 1650, y: 880 }, { x: 1650, y: 1020 }, { x: 1400, y: 1020 }] },
    ],
    forageNodes: [
      { id: 'fn_2c_1', areaId: 'area_2c', x: 800, y: 500, berryId: 'leppa', respawnMinutes: 12 },
      { id: 'fn_2c_2', areaId: 'area_2c', x: 1600, y: 800, berryId: 'sitrus', respawnMinutes: 12 },
    ],
  },
  area_2d: {
    id: 'area_2d',
    code: '2D',
    name: 'Area 2D · Dataran Tinggi Volkanik',
    subtitle: 'Kawasan Magma (Rekomendasi Lv. 60)',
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
      { spawnId: 'sp_2d_arti', speciesId: 'articuno', level: 60, patrolSpeed: 50, waypoints: [{ x: 500, y: 650 }, { x: 750, y: 650 }, { x: 750, y: 800 }, { x: 500, y: 800 }] },
      { spawnId: 'sp_2d_zap', speciesId: 'zapdos', level: 60, patrolSpeed: 52, waypoints: [{ x: 1500, y: 650 }, { x: 1750, y: 650 }, { x: 1750, y: 800 }, { x: 1500, y: 800 }] },
      { spawnId: 'sp_2d_molt', speciesId: 'moltres', level: 60, patrolSpeed: 50, waypoints: [{ x: 650, y: 880 }, { x: 900, y: 880 }, { x: 900, y: 1020 }, { x: 650, y: 1020 }] },
    ],
    forageNodes: [
      { id: 'fn_2d_1', areaId: 'area_2d', x: 800, y: 500, berryId: 'leppa', respawnMinutes: 12 },
      { id: 'fn_2d_2', areaId: 'area_2d', x: 1600, y: 800, berryId: 'es_abadi', respawnMinutes: 15 },
    ],
  },
  area_3: {
    id: 'area_3',
    code: '3',
    name: 'Area 3 · Pantai Tropis',
    subtitle: 'Pesisir Samudera (Rekomendasi Lv. 60–80)',
    bgPath: '',
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    portals: [
      { id: 'p_3_to_0', x: 1193, y: 73, radius: 48, targetArea: 'area_0', targetX: 1193, targetY: 1160, label: 'Area 0 · Rumah & Kebun', directionHint: 'Utara' },
      { id: 'p_3_to_3b', x: 2320, y: 672, radius: 48, targetArea: 'area_3b', targetX: 195, targetY: 672, label: 'Area 3B · Pesisir Palung Dimensi', directionHint: 'Timur' },
    ],
    signposts: [
      { id: 'sp_3_1', x: 670, y: 605, title: 'Poke Training Center', subtitle: 'Pusat latihan EXP Pantai Tropis' },
    ],
    roadMarkings: [],
    spawns: [
      { spawnId: 'sp_3_kyogre', speciesId: 'kyogre', level: 60, patrolSpeed: 46, waypoints: [{ x: 500, y: 650 }, { x: 750, y: 650 }, { x: 750, y: 800 }, { x: 500, y: 800 }] },
      { spawnId: 'sp_3_groudon', speciesId: 'groudon', level: 60, patrolSpeed: 44, waypoints: [{ x: 1500, y: 650 }, { x: 1750, y: 650 }, { x: 1750, y: 800 }, { x: 1500, y: 800 }] },
      { spawnId: 'sp_3_goli', speciesId: 'golisopod', level: 50, patrolSpeed: 46, waypoints: [{ x: 800, y: 400 }, { x: 1050, y: 400 }, { x: 1050, y: 520 }, { x: 800, y: 520 }] },
      { spawnId: 'sp_3_ray', speciesId: 'rayquaza', level: 70, patrolSpeed: 54, waypoints: [{ x: 1300, y: 400 }, { x: 1550, y: 400 }, { x: 1550, y: 520 }, { x: 1300, y: 520 }] },
      { spawnId: 'sp_3_lugia', speciesId: 'lugia', level: 80, patrolSpeed: 50, waypoints: [{ x: 600, y: 900 }, { x: 850, y: 900 }, { x: 850, y: 1050 }, { x: 600, y: 1050 }] },
      { spawnId: 'sp_3_hooh', speciesId: 'ho_oh', level: 80, patrolSpeed: 50, waypoints: [{ x: 1450, y: 900 }, { x: 1700, y: 900 }, { x: 1700, y: 1050 }, { x: 1450, y: 1050 }] },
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
    subtitle: 'Samudera Biru Tua & Lubang Dimensi (Rekomendasi Lv. 70)',
    bgPath: '',
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    portals: [
      { id: 'p_3b_to_3', x: 75, y: 672, radius: 48, targetArea: 'area_3', targetX: 2200, targetY: 672, label: 'Area 3 · Pantai Tropis', directionHint: 'Barat' },
    ],
    signposts: [],
    roadMarkings: [],
    spawns: [
      { spawnId: 'sp_3b_nihi', speciesId: 'nihilego', level: 50, patrolSpeed: 48, waypoints: [{ x: 520, y: 800 }, { x: 820, y: 800 }, { x: 820, y: 950 }, { x: 520, y: 950 }] },
      { spawnId: 'sp_3b_dialga', speciesId: 'dialga', level: 70, patrolSpeed: 45, waypoints: [{ x: 260, y: 320 }, { x: 460, y: 320 }, { x: 460, y: 480 }, { x: 260, y: 480 }] },
      { spawnId: 'sp_3b_palkia', speciesId: 'palkia', level: 70, patrolSpeed: 48, waypoints: [{ x: 260, y: 850 }, { x: 460, y: 850 }, { x: 460, y: 1000 }, { x: 260, y: 1000 }] },
      { spawnId: 'sp_3b_gira', speciesId: 'giratina', level: 70, patrolSpeed: 46, waypoints: [{ x: 860, y: 860 }, { x: 1060, y: 860 }, { x: 1060, y: 1020 }, { x: 860, y: 1020 }] },
      { spawnId: 'sp_3b_mirai', speciesId: 'miraidon', level: 60, patrolSpeed: 52, waypoints: [{ x: 1620, y: 560 }, { x: 1840, y: 560 }, { x: 1840, y: 760 }, { x: 1620, y: 760 }] },
    ],
    forageNodes: [
      { id: 'fn_3b_1', areaId: 'area_3b', x: 850, y: 550, berryId: 'kristal_salju', respawnMinutes: 15 },
      { id: 'fn_3b_2', areaId: 'area_3b', x: 1650, y: 750, berryId: 'es_abadi', respawnMinutes: 15 },
    ],
  },
  area_4a: {
    id: 'area_4a',
    code: '4A',
    name: 'Area 4A · Jalan Raya Barat I',
    subtitle: 'Jalur Jalan Aspal Lurus Berpaving (Zona Aman)',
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
    spawns: [],
    forageNodes: [],
  },
  area_4b: {
    id: 'area_4b',
    code: '4B',
    name: 'Area 4B · Jalan Raya Barat II',
    subtitle: 'Jalur Jalan Aspal Menuju Markas Tim Rocket (Zona Aman)',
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
    spawns: [],
    forageNodes: [],
  },
  area_4c: {
    id: 'area_4c',
    code: '4C',
    name: 'Area 4C · Markas Tim Rocket',
    subtitle: 'Stadion Besar Markas Tim Rocket (Rekomendasi Lv. 70–80)',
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
      { spawnId: 'sp_4c_arbok', speciesId: 'arbok', level: 40, patrolSpeed: 46, waypoints: [{ x: 600, y: 650 }, { x: 800, y: 650 }, { x: 800, y: 780 }, { x: 600, y: 780 }] },
      { spawnId: 'sp_4c_weez', speciesId: 'weezing', level: 40, patrolSpeed: 44, waypoints: [{ x: 1550, y: 650 }, { x: 1750, y: 650 }, { x: 1750, y: 780 }, { x: 1550, y: 780 }] },
      { spawnId: 'sp_4c_gene', speciesId: 'genesect', level: 50, patrolSpeed: 54, uncatchable: true, waypoints: [{ x: 700, y: 890 }, { x: 950, y: 890 }, { x: 950, y: 1010 }, { x: 700, y: 1010 }] },
      { spawnId: 'sp_4c_mewtwo', speciesId: 'mewtwo', level: 80, patrolSpeed: 52, uncatchable: true, waypoints: [{ x: 1400, y: 890 }, { x: 1650, y: 890 }, { x: 1650, y: 1010 }, { x: 1400, y: 1010 }] },
      { spawnId: 'sp_4c_snorlax', speciesId: 'snorlax', level: 40, patrolSpeed: 40, waypoints: [{ x: 300, y: 380 }, { x: 500, y: 380 }, { x: 500, y: 500 }, { x: 300, y: 500 }] },
      { spawnId: 'sp_4c_dragonite', speciesId: 'dragonite', level: 40, patrolSpeed: 50, waypoints: [{ x: 760, y: 380 }, { x: 980, y: 380 }, { x: 980, y: 500 }, { x: 760, y: 500 }] },
      { spawnId: 'sp_4c_lapras', speciesId: 'lapras', level: 40, patrolSpeed: 42, waypoints: [{ x: 1250, y: 400 }, { x: 1450, y: 400 }, { x: 1450, y: 520 }, { x: 1250, y: 520 }] },
      { spawnId: 'sp_4c_zoroark', speciesId: 'zoroark', level: 40, patrolSpeed: 52, waypoints: [{ x: 450, y: 190 }, { x: 670, y: 190 }, { x: 670, y: 310 }, { x: 450, y: 310 }] },
      { spawnId: 'sp_4c_blaziken', speciesId: 'blaziken', level: 40, patrolSpeed: 50, waypoints: [{ x: 1050, y: 190 }, { x: 1270, y: 190 }, { x: 1270, y: 310 }, { x: 1050, y: 310 }] },
      { spawnId: 'sp_4c_metagross', speciesId: 'metagross', level: 50, patrolSpeed: 46, waypoints: [{ x: 1620, y: 190 }, { x: 1860, y: 190 }, { x: 1860, y: 310 }, { x: 1620, y: 310 }] },
      { spawnId: 'sp_4c_greninja', speciesId: 'greninja', level: 50, patrolSpeed: 54, waypoints: [{ x: 300, y: 1080 }, { x: 520, y: 1080 }, { x: 520, y: 1200 }, { x: 300, y: 1200 }] },
      { spawnId: 'sp_4c_lucario', speciesId: 'lucario', level: 50, patrolSpeed: 52, waypoints: [{ x: 700, y: 1080 }, { x: 920, y: 1080 }, { x: 920, y: 1200 }, { x: 700, y: 1200 }] },
      { spawnId: 'sp_4c_gengar', speciesId: 'gengar', level: 50, patrolSpeed: 50, waypoints: [{ x: 1420, y: 1080 }, { x: 1640, y: 1080 }, { x: 1640, y: 1200 }, { x: 1420, y: 1200 }] },
      { spawnId: 'sp_4c_garchomp', speciesId: 'garchomp', level: 50, patrolSpeed: 52, waypoints: [{ x: 1800, y: 1080 }, { x: 2020, y: 1080 }, { x: 2020, y: 1200 }, { x: 1800, y: 1200 }] },
    ],
    forageNodes: [
      { id: 'fn_4c_1', areaId: 'area_4c', x: 650, y: 450, berryId: 'magenmax', respawnMinutes: 15 },
      { id: 'fn_4c_2', areaId: 'area_4c', x: 1750, y: 450, berryId: 'cyanmax', respawnMinutes: 15 },
    ],
  },
  area_4d: {
    id: 'area_4d',
    code: '4D',
    name: 'Area 4D · Kawasan Aspal Luas',
    subtitle: 'Kawasan Terbuka Beraspal, Rumput Liar & Bebatuan Kota (Zona Aman)',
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
    spawns: [],
    forageNodes: [],
  },
};

export const AREAS: Record<AreaId, AreaDef> & AreaDef[] = Object.assign(Object.values(areasRecord) as AreaDef[], areasRecord);

export const AREA_CONFIGS: Record<AreaId, { id: AreaId; name: string; recommendedLevel: number; bg: string }> = {
  area_0: { id: 'area_0', name: 'Area 0 · Rumah & Kebun', recommendedLevel: 30, bg: '#E2E8F0' },
  area_1: { id: 'area_1', name: 'Area 1 · Kota Pallet', recommendedLevel: 40, bg: '#E2E8F0' },
  area_1b: { id: 'area_1b', name: 'Area 1B · Jalur Perbukitan', recommendedLevel: 40, bg: '#E2E8F0' },
  area_1c: { id: 'area_1c', name: 'Area 1C · Kota & Perbukitan Batu', recommendedLevel: 40, bg: '#E2E8F0' },
  area_2a: { id: 'area_2a', name: 'Area 2A · Hutan Lebat', recommendedLevel: 50, bg: '#E2E8F0' },
  area_2b: { id: 'area_2b', name: 'Area 2B · Rimba Timur', recommendedLevel: 50, bg: '#E2E8F0' },
  area_2c: { id: 'area_2c', name: 'Area 2C · Lereng Volkanik', recommendedLevel: 60, bg: '#E2E8F0' },
  area_2d: { id: 'area_2d', name: 'Area 2D · Dataran Tinggi Volkanik', recommendedLevel: 60, bg: '#E2E8F0' },
  area_3: { id: 'area_3', name: 'Area 3 · Pantai Tropis', recommendedLevel: 70, bg: '#E2E8F0' },
  area_3b: { id: 'area_3b', name: 'Area 3B · Pesisir Palung Dimensi', recommendedLevel: 70, bg: '#E2E8F0' },
  area_4a: { id: 'area_4a', name: 'Area 4A · Jalan Raya Barat I', recommendedLevel: 40, bg: '#E2E8F0' },
  area_4b: { id: 'area_4b', name: 'Area 4B · Jalan Raya Barat II', recommendedLevel: 40, bg: '#E2E8F0' },
  area_4c: { id: 'area_4c', name: 'Area 4C · Markas Tim Rocket', recommendedLevel: 80, bg: '#E2E8F0' },
  area_4d: { id: 'area_4d', name: 'Area 4D · Kawasan Aspal Luas', recommendedLevel: 40, bg: '#E2E8F0' },
};

export const POKEMON_SPECIES: Record<string, PokemonSpecies> = {
  pikachu: {
    id: 'pikachu',
    dexNumber: 25,
    name: 'Pikachu',
    types: ['Listrik'],
    spritePath: '/assets/aistudio/pikachu_759ceafd.png',
    spriteSize: 64,
    baseHp: 131,
    baseAtk: 62,
    baseDef: 52,
    baseSpd: 105,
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
    baseHp: 135,
    baseAtk: 49,
    baseDef: 42,
    baseSpd: 102,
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
    baseHp: 182,
    baseAtk: 102,
    baseDef: 102,
    baseSpd: 98,
    catchRate: 0.35,
    baseExpYield: 140,
    coinReward: 150,
    habitatArea: 'area_1',
    recommendedLevel: 30,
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
    baseHp: 182,
    baseAtk: 102,
    baseDef: 102,
    baseSpd: 98,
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
    baseHp: 182,
    baseAtk: 102,
    baseDef: 102,
    baseSpd: 98,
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
    baseHp: 184,
    baseAtk: 112,
    baseDef: 108,
    baseSpd: 94,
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
    baseHp: 179,
    baseAtk: 117,
    baseDef: 93,
    baseSpd: 114,
    catchRate: 0.30,
    baseExpYield: 240,
    coinReward: 250,
    habitatArea: 'area_1',
    recommendedLevel: 40,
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
    baseHp: 185,
    baseAtk: 101,
    baseDef: 123,
    baseSpd: 93,
    catchRate: 0.30,
    baseExpYield: 210,
    coinReward: 220,
    habitatArea: 'area_1',
    recommendedLevel: 40,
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
    baseHp: 169,
    baseAtk: 127,
    baseDef: 104,
    baseSpd: 93,
    catchRate: 0.28,
    baseExpYield: 233,
    coinReward: 240,
    habitatArea: 'area_1b',
    recommendedLevel: 40,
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
    baseHp: 169,
    baseAtk: 127,
    baseDef: 104,
    baseSpd: 93,
    catchRate: 0.28,
    baseExpYield: 233,
    coinReward: 240,
    habitatArea: 'area_1b',
    recommendedLevel: 40,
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
    baseHp: 200,
    baseAtk: 110,
    baseDef: 110,
    baseSpd: 110,
    catchRate: 0.25,
    baseExpYield: 240,
    coinReward: 250,
    habitatArea: 'area_1b',
    recommendedLevel: 40,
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
    baseHp: 185,
    baseAtk: 98,
    baseDef: 167,
    baseSpd: 38,
    catchRate: 0.30,
    baseExpYield: 185,
    coinReward: 190,
    habitatArea: 'area_1b',
    recommendedLevel: 40,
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
    baseHp: 159,
    baseAtk: 107,
    baseDef: 97,
    baseSpd: 131,
    catchRate: 0.35,
    baseExpYield: 180,
    coinReward: 175,
    habitatArea: 'area_1b',
    recommendedLevel: 40,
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
    baseHp: 191,
    baseAtk: 120,
    baseDef: 98,
    baseSpd: 129,
    catchRate: 0.20,
    baseExpYield: 260,
    coinReward: 280,
    habitatArea: 'area_2a',
    recommendedLevel: 50,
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
    baseHp: 218,
    baseAtk: 121,
    baseDef: 89,
    baseSpd: 111,
    catchRate: 0.20,
    baseExpYield: 260,
    coinReward: 280,
    habitatArea: 'area_2a',
    recommendedLevel: 50,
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
    baseHp: 206,
    baseAtk: 100,
    baseDef: 133,
    baseSpd: 99,
    catchRate: 0.20,
    baseExpYield: 260,
    coinReward: 280,
    habitatArea: 'area_2a',
    recommendedLevel: 50,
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
    baseHp: 182,
    baseAtk: 118,
    baseDef: 126,
    baseSpd: 126,
    catchRate: 0.18,
    baseExpYield: 270,
    coinReward: 300,
    habitatArea: 'area_2a',
    recommendedLevel: 50,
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
    baseHp: 181,
    baseAtk: 137,
    baseDef: 108,
    baseSpd: 125,
    catchRate: 0.18,
    baseExpYield: 270,
    coinReward: 300,
    habitatArea: 'area_2a',
    recommendedLevel: 50,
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
    baseHp: 213,
    baseAtk: 108,
    baseDef: 123,
    baseSpd: 108,
    catchRate: 0.18,
    baseExpYield: 280,
    coinReward: 320,
    habitatArea: 'area_2a',
    recommendedLevel: 50,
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
    baseHp: 196,
    baseAtk: 109,
    baseDef: 133,
    baseSpd: 100,
    catchRate: 0.16,
    baseExpYield: 275,
    coinReward: 320,
    habitatArea: 'area_2d',
    recommendedLevel: 60,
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
    baseHp: 192,
    baseAtk: 132,
    baseDef: 100,
    baseSpd: 114,
    catchRate: 0.16,
    baseExpYield: 275,
    coinReward: 320,
    habitatArea: 'area_2d',
    recommendedLevel: 60,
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
    baseHp: 194,
    baseAtk: 138,
    baseDef: 101,
    baseSpd: 104,
    catchRate: 0.16,
    baseExpYield: 275,
    coinReward: 320,
    habitatArea: 'area_2d',
    recommendedLevel: 60,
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
    baseHp: 251,
    baseAtk: 105,
    baseDef: 110,
    baseSpd: 85,
    catchRate: 0.35,
    baseExpYield: 135,
    coinReward: 150,
    habitatArea: 'area_0',
    recommendedLevel: 30,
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
    baseHp: 206,
    baseAtk: 159,
    baseDef: 133,
    baseSpd: 104,
    catchRate: 0.14,
    baseExpYield: 320,
    coinReward: 380,
    habitatArea: 'area_3',
    recommendedLevel: 60,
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
    baseHp: 206,
    baseAtk: 159,
    baseDef: 133,
    baseSpd: 104,
    catchRate: 0.14,
    baseExpYield: 320,
    coinReward: 380,
    habitatArea: 'area_3',
    recommendedLevel: 60,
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
    baseHp: 181,
    baseAtk: 132,
    baseDef: 140,
    baseSpd: 49,
    catchRate: 0.25,
    baseExpYield: 240,
    coinReward: 260,
    habitatArea: 'area_3',
    recommendedLevel: 60,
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
    baseHp: 214,
    baseAtk: 177,
    baseDef: 106,
    baseSpd: 112,
    catchRate: 0.12,
    baseExpYield: 340,
    coinReward: 420,
    habitatArea: 'area_3',
    recommendedLevel: 70,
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
    baseHp: 213,
    baseAtk: 104,
    baseDef: 165,
    baseSpd: 128,
    catchRate: 0.12,
    baseExpYield: 330,
    coinReward: 400,
    habitatArea: 'area_3',
    recommendedLevel: 80,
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
    baseHp: 214,
    baseAtk: 147,
    baseDef: 143,
    baseSpd: 106,
    catchRate: 0.12,
    baseExpYield: 330,
    coinReward: 400,
    habitatArea: 'area_3',
    recommendedLevel: 80,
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
    baseHp: 206,
    baseAtk: 116,
    baseDef: 116,
    baseSpd: 116,
    catchRate: 0.35,
    baseExpYield: 140,
    coinReward: 150,
    habitatArea: 'area_0',
    recommendedLevel: 30,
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
    baseHp: 207,
    baseAtk: 117,
    baseDef: 96,
    baseSpd: 111,
    catchRate: 0.15,
    baseExpYield: 290,
    coinReward: 350,
    habitatArea: 'area_3b',
    recommendedLevel: 70,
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
    baseHp: 208,
    baseAtk: 167,
    baseDef: 129,
    baseSpd: 106,
    catchRate: 0.10,
    baseExpYield: 360,
    coinReward: 500,
    habitatArea: 'area_3b',
    recommendedLevel: 70,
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
    baseHp: 196,
    baseAtk: 167,
    baseDef: 129,
    baseSpd: 118,
    catchRate: 0.10,
    baseExpYield: 360,
    coinReward: 500,
    habitatArea: 'area_3b',
    recommendedLevel: 70,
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
    baseHp: 260,
    baseAtk: 113,
    baseDef: 136,
    baseSpd: 102,
    catchRate: 0.08,
    baseExpYield: 380,
    coinReward: 550,
    habitatArea: 'area_3b',
    recommendedLevel: 70,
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
    baseHp: 200,
    baseAtk: 135,
    baseDef: 118,
    baseSpd: 149,
    catchRate: 0.10,
    baseExpYield: 370,
    coinReward: 520,
    habitatArea: 'area_3b',
    recommendedLevel: 70,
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
    baseHp: 160,
    baseAtk: 102,
    baseDef: 87,
    baseSpd: 94,
    catchRate: 0.20,
    baseExpYield: 240,
    coinReward: 250,
    habitatArea: 'area_4c',
    recommendedLevel: 70,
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
    baseHp: 171,
    baseAtk: 110,
    baseDef: 118,
    baseSpd: 74,
    catchRate: 0.20,
    baseExpYield: 245,
    coinReward: 260,
    habitatArea: 'area_4c',
    recommendedLevel: 70,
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
    baseHp: 175,
    baseAtk: 144,
    baseDef: 114,
    baseSpd: 119,
    catchRate: 0.05,
    baseExpYield: 400,
    coinReward: 600,
    habitatArea: 'area_4c',
    recommendedLevel: 70,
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
    baseHp: 208,
    baseAtk: 159,
    baseDef: 100,
    baseSpd: 144,
    catchRate: 0.05,
    baseExpYield: 420,
    coinReward: 700,
    habitatArea: 'area_4c',
    recommendedLevel: 80,
    isBoss: true,
    uncatchable: true,
    moves: [
      { id: 'psikostrike', name: 'Psikostrike', type: 'Psikis', power: 108, accuracy: 92, description: 'Jurus pamungkas gelombang kejut fisik-psikis.' },
      { id: 'bola_bayangan', name: 'Bola Bayangan', type: 'Hantu', power: 82, accuracy: 95, description: 'Gumpalan bayangan gelap yang meledak.' },
    ],
    description: 'Hasil rekayasa genetika puncak Tim Rocket berdaya tempur mutlak.',
  },
  eevee: {
    id: 'eevee',
    dexNumber: 133,
    name: 'Eevee',
    types: ['Normal'],
    spritePath: '/assets/aistudio/evee_33ea993d.png',
    spriteSize: 64,
    baseHp: 156,
    baseAtk: 63,
    baseDef: 69,
    baseSpd: 66,
    catchRate: 0.45,
    baseExpYield: 92,
    coinReward: 70,
    habitatArea: 'area_0',
    recommendedLevel: 30,
    moves: [
      { id: 'gigitan_eevee', name: 'Gigitan Cepat', type: 'Normal', power: 55, accuracy: 100, description: 'Sabetan cepat khas Eevee.' },
      { id: 'ekor_besi_ev', name: 'Ekor Besi', type: 'Baja', power: 75, accuracy: 95, description: 'Hantaman ekor mengeras.' },
    ],
    description: 'Pokémon rubah kecil yang memiliki potensi genetik luar biasa.',
  },
  jigglypuff: {
    id: 'jigglypuff',
    dexNumber: 39,
    name: 'Jigglypuff',
    types: ['Normal'],
    spritePath: '/assets/aistudio/jigglypuff_2d8fa642.png',
    spriteSize: 64,
    baseHp: 217,
    baseAtk: 50,
    baseDef: 25,
    baseSpd: 22,
    catchRate: 0.50,
    baseExpYield: 85,
    coinReward: 60,
    habitatArea: 'area_0',
    recommendedLevel: 30,
    moves: [
      { id: 'nyanyian_tidur', name: 'Lagu Pengantar', type: 'Normal', power: 50, accuracy: 100, description: 'Melodi merdu yang menenangkan lawan.' },
      { id: 'tamparan_kuat', name: 'Tamparan Ganda', type: 'Normal', power: 65, accuracy: 98, description: 'Tamparan bolak-balik beruntun.' },
    ],
    description: 'Menyanyikan lagu lembut untuk menidurkan lawannya.',
  },
  ditto: {
    id: 'ditto',
    dexNumber: 132,
    name: 'Ditto',
    types: ['Normal'],
    spritePath: '/assets/aistudio/ditto_5f7be2f2.png',
    spriteSize: 64,
    baseHp: 149,
    baseAtk: 59,
    baseDef: 59,
    baseSpd: 59,
    catchRate: 0.35,
    baseExpYield: 100,
    coinReward: 90,
    habitatArea: 'area_0',
    recommendedLevel: 30,
    moves: [
      { id: 'transformasi', name: 'Salinan Transformed', type: 'Normal', power: 60, accuracy: 100, description: 'Meniru wujud dan kekuatan lawan.' },
      { id: 'benturan_kenyal', name: 'Tubrukan Kenyal', type: 'Normal', power: 70, accuracy: 100, description: 'Hantaman tubuh gel elastis.' },
    ],
    description: 'Mampu menyalin struktur sel lawan untuk mengubah wujud.',
  },
  umbreon: {
    id: 'umbreon',
    dexNumber: 197,
    name: 'Umbreon',
    types: ['Hantu'],
    spritePath: '/assets/aistudio/umbreon_8d7f18f7.png',
    spriteSize: 68,
    baseHp: 203,
    baseAtk: 76,
    baseDef: 142,
    baseSpd: 77,
    catchRate: 0.25,
    baseExpYield: 180,
    coinReward: 190,
    habitatArea: 'area_0',
    recommendedLevel: 30,
    moves: [
      { id: 'gigitan_gelap', name: 'Gigitan Gelap', type: 'Hantu', power: 80, accuracy: 100, description: 'Gigitan berbalut bayangan malam.' },
      { id: 'pulsa_batin', name: 'Pulsa Gelap', type: 'Hantu', power: 90, accuracy: 95, description: 'Gelombang energi malam tak tembus pandang.' },
    ],
    description: 'Cincin di tubuhnya bercahaya dalam gelap pekat.',
  },
  mimikyu: {
    id: 'mimikyu',
    dexNumber: 778,
    name: 'Mimikyu',
    types: ['Hantu', 'Normal'],
    spritePath: '/assets/aistudio/mimikyu_3f368b3f.png',
    spriteSize: 68,
    baseHp: 153,
    baseAtk: 92,
    baseDef: 107,
    baseSpd: 111,
    catchRate: 0.25,
    baseExpYield: 175,
    coinReward: 180,
    habitatArea: 'area_0',
    recommendedLevel: 30,
    moves: [
      { id: 'cakar_cakar', name: 'Cakar Bayangan', type: 'Hantu', power: 85, accuracy: 100, description: 'Sabetan cakar dari dalam kostum kain.' },
      { id: 'main_petak', name: 'Main Petak Umpet', type: 'Normal', power: 80, accuracy: 100, description: 'Serangan mengejutkan dari balik bayangan.' },
    ],
    description: 'Menyamar di balik kain lusuh agar dicintai orang.',
  },
  lapras: {
    id: 'lapras',
    dexNumber: 131,
    name: 'Lapras',
    types: ['Air', 'Es'],
    spritePath: '/assets/aistudio/lapras_ffd98849.png',
    spriteSize: 76,
    baseHp: 239,
    baseAtk: 97,
    baseDef: 100,
    baseSpd: 69,
    catchRate: 0.20,
    baseExpYield: 210,
    coinReward: 230,
    habitatArea: 'area_4c',
    recommendedLevel: 40,
    moves: [
      { id: 'sinar_es_l', name: 'Sinar Es Raksasa', type: 'Es', power: 90, accuracy: 98, description: 'Pancaran es dingin membeku.' },
      { id: 'selancar_samudra', name: 'Ombak Samudera', type: 'Air', power: 95, accuracy: 95, description: 'Terjangan gelombang air laut dalam.' },
    ],
    description: 'Sangat cerdas dan senang mengangkut orang di punggungnya.',
  },
  greninja: {
    id: 'greninja',
    dexNumber: 658,
    name: 'Greninja',
    types: ['Air'],
    spritePath: '/assets/aistudio/geninja_e88f4590.png',
    spriteSize: 72,
    baseHp: 171,
    baseAtk: 114,
    baseDef: 78,
    baseSpd: 138,
    catchRate: 0.18,
    baseExpYield: 240,
    coinReward: 280,
    habitatArea: 'area_4c',
    recommendedLevel: 50,
    moves: [
      { id: 'shuriken_air', name: 'Shuriken Air', type: 'Air', power: 88, accuracy: 100, description: 'Lemparan shuriken air berkecepatan tinggi.' },
      { id: 'tebasan_malam', name: 'Tebasan Bayangan Ninja', type: 'Hantu', power: 92, accuracy: 95, description: 'Sabetan pedang kilat dalam senyap.' },
    ],
    description: 'Bergerak lincah bagai bayangan dan melempar shuriken air.',
  },
  lucario: {
    id: 'lucario',
    dexNumber: 448,
    name: 'Lucario',
    types: ['Baja'],
    spritePath: '/assets/aistudio/lucario_8c5064f1.png',
    spriteSize: 72,
    baseHp: 173,
    baseAtk: 135,
    baseDef: 83,
    baseSpd: 107,
    catchRate: 0.18,
    baseExpYield: 240,
    coinReward: 280,
    habitatArea: 'area_4c',
    recommendedLevel: 50,
    moves: [
      { id: 'aura_sphere', name: 'Bola Aura', type: 'Psikis', power: 92, accuracy: 100, description: 'Pancaran bola energi aura fokus.' },
      { id: 'tinju_baja_l', name: 'Tinju Meteor Baja', type: 'Baja', power: 96, accuracy: 95, description: 'Pukulan telak bermuatan baja keras.' },
    ],
    description: 'Dapat merasakan aura perasaan makhluk lain dari kejauhan.',
  },
  gengar: {
    id: 'gengar',
    dexNumber: 94,
    name: 'Gengar',
    types: ['Hantu', 'Racun'],
    spritePath: '/assets/aistudio/gengar_b6549b80.png',
    spriteSize: 72,
    baseHp: 157,
    baseAtk: 126,
    baseDef: 75,
    baseSpd: 122,
    catchRate: 0.20,
    baseExpYield: 225,
    coinReward: 250,
    habitatArea: 'area_4c',
    recommendedLevel: 50,
    moves: [
      { id: 'bola_bayangan_geng', name: 'Bola Bayangan', type: 'Hantu', power: 90, accuracy: 100, description: 'Gumpalan bayangan menyeramkan.' },
      { id: 'sludge_bomb', name: 'Bom Lumpur Beracun', type: 'Racun', power: 88, accuracy: 95, description: 'Lontaran racun pekat berbau tajam.' },
    ],
    description: 'Bersembunyi dalam bayangan kamar untuk menakuti orang.',
  },
  garchomp: {
    id: 'garchomp',
    dexNumber: 445,
    name: 'Garchomp',
    types: ['Naga', 'Tanah'],
    spritePath: '/assets/aistudio/grachomp_c9122fe2.png',
    spriteSize: 76,
    baseHp: 210,
    baseAtk: 130,
    baseDef: 100,
    baseSpd: 113,
    catchRate: 0.15,
    baseExpYield: 270,
    coinReward: 320,
    habitatArea: 'area_4c',
    recommendedLevel: 50,
    moves: [
      { id: 'cakar_naga_garch', name: 'Cakar Naga Raksasa', type: 'Naga', power: 100, accuracy: 95, description: 'Sabetan cakar tajam berbalut energi naga.' },
      { id: 'gempa_bumi_g', name: 'Gempa Bumi Dahsyat', type: 'Tanah', power: 105, accuracy: 95, description: 'Guncangan gempa yang mengguncang seluruh arena.' },
    ],
    description: 'Terbang dengan kecepatan setara jet tempur.',
  },
  mega_mewtwo_x: {
    id: 'mega_mewtwo_x',
    dexNumber: 1501,
    name: 'Mega Mewtwo X',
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
    habitatArea: 'area_4c',
    recommendedLevel: 80,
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
    baseHp: 210,
    baseAtk: 207,
    baseDef: 107,
    baseSpd: 158,
    catchRate: 0.02,
    baseExpYield: 480,
    coinReward: 850,
    habitatArea: 'area_4c',
    recommendedLevel: 80,
    isBoss: true,
    uncatchable: true,
    moves: [
      { id: 'bola_aura_y', name: 'Bola Aura Y', type: 'Psikis', power: 102, accuracy: 100, description: 'Bola energi psikis super padat yang tak pernah meleset.' },
      { id: 'psikostrike_y', name: 'Psikostrike', type: 'Psikis', power: 118, accuracy: 92, description: 'Ledakan gelombang pikiran berintensitas tertinggi.' },
    ],
    description: 'Wujud Mega Evolusi spesial Mewtwo dengan kekuatan psikis melampaui batas.',
  },
  psyduck: {
    id: 'psyduck',
    dexNumber: 54,
    name: 'Psyduck',
    types: ['Air'],
    spritePath: '/assets/aistudio/psyduck_87110a75.png',
    spriteSize: 64,
    baseHp: 150,
    baseAtk: 75,
    baseDef: 59,
    baseSpd: 66,
    catchRate: 0.50,
    baseExpYield: 140,
    coinReward: 25,
    habitatArea: 'area_0',
    recommendedLevel: 30,
    moves: [
      { id: 'cakar_psy', name: 'Cakar Air', type: 'Air', power: 55, accuracy: 100, description: 'Cakaran bertenaga air.' },
      { id: 'gelombang_psikis_psy', name: 'Gelombang Bingung', type: 'Psikis', power: 65, accuracy: 95, description: 'Sakit kepala hebat yang memancarkan gelombang psikis.' },
    ],
    description: 'Selalu menderita sakit kepala yang memicu kekuatan psikis laten.',
  },
  snorlax: {
    id: 'snorlax',
    dexNumber: 143,
    name: 'Snorlax',
    types: ['Normal'],
    spritePath: '/assets/aistudio/snorlax_1afd32e5.png',
    spriteSize: 72,
    baseHp: 268,
    baseAtk: 110,
    baseDef: 97,
    baseSpd: 33,
    catchRate: 0.15,
    baseExpYield: 240,
    coinReward: 150,
    habitatArea: 'area_4c',
    recommendedLevel: 40,
    moves: [
      { id: 'body_slam_sn', name: 'Hantaman Tubuh', type: 'Normal', power: 90, accuracy: 100, description: 'Menimpa lawan dengan bobot raksasa.' },
      { id: 'gempa_sn', name: 'Gempa', type: 'Tanah', power: 100, accuracy: 95, description: 'Guncangan gempa bumi kuat.' },
    ],
    description: 'Tidur dan makan adalah rutinitas utamanya setiap hari.',
  },
  dragonite: {
    id: 'dragonite',
    dexNumber: 149,
    name: 'Dragonite',
    types: ['Naga', 'Terbang'],
    spritePath: '/assets/aistudio/dragonite_4bd7549c.png',
    spriteSize: 76,
    baseHp: 197,
    baseAtk: 147,
    baseDef: 114,
    baseSpd: 94,
    catchRate: 0.10,
    baseExpYield: 270,
    coinReward: 200,
    habitatArea: 'area_4c',
    recommendedLevel: 40,
    moves: [
      { id: 'cakar_naga_dg', name: 'Cakar Naga', type: 'Naga', power: 95, accuracy: 100, description: 'Sabetan cakar naga bertenaga.' },
      { id: 'mar_badai_dg', name: 'Badai Meteor', type: 'Naga', power: 110, accuracy: 90, description: 'Hantaman energi naga luar biasa.' },
    ],
    description: 'Naga laut baik hati yang mengelilingi lautan luas.',
  },
  zoroark: {
    id: 'zoroark',
    dexNumber: 571,
    name: 'Zoroark',
    types: ['Hantu'],
    spritePath: '/assets/aistudio/zoroark_b9dc530c.png',
    spriteSize: 72,
    baseHp: 160,
    baseAtk: 135,
    baseDef: 70,
    baseSpd: 122,
    catchRate: 0.20,
    baseExpYield: 230,
    coinReward: 140,
    habitatArea: 'area_4c',
    recommendedLevel: 40,
    moves: [
      { id: 'cakar_malam_zr', name: 'Cakar Malam', type: 'Hantu', power: 88, accuracy: 100, description: 'Sabetan ilusi bayangan gelap.' },
      { id: 'bola_bayangan_zr', name: 'Bola Bayangan', type: 'Hantu', power: 85, accuracy: 100, description: 'Gumpalan energi hantu pekat.' },
    ],
    description: 'Melindungi kumpulannya dengan menciptakan ilusi massal.',
  },
  blaziken: {
    id: 'blaziken',
    dexNumber: 257,
    name: 'Blaziken',
    types: ['Api', 'Normal'],
    spritePath: '/assets/aistudio/blaziken_56fc2d08.png',
    spriteSize: 72,
    baseHp: 185,
    baseAtk: 139,
    baseDef: 83,
    baseSpd: 95,
    catchRate: 0.15,
    baseExpYield: 240,
    coinReward: 160,
    habitatArea: 'area_4c',
    recommendedLevel: 40,
    moves: [
      { id: 'tendangan_api_bz', name: 'Tendangan Api Berkobar', type: 'Api', power: 95, accuracy: 100, description: 'Tendangan membara berkecepatan tinggi.' },
      { id: 'tinjuan_fokus_bz', name: 'Pukulan Fokus', type: 'Normal', power: 90, accuracy: 100, description: 'Pukulan telak penuh konsentrasi aura.' },
    ],
    description: 'Mengeluarkan api membara dari pergelangan kakinya saat bertarung.',
  },
  metagross: {
    id: 'metagross',
    dexNumber: 376,
    name: 'Metagross',
    types: ['Baja', 'Psikis'],
    spritePath: '/assets/aistudio/metagross_a871d327.png',
    spriteSize: 76,
    baseHp: 186,
    baseAtk: 150,
    baseDef: 132,
    baseSpd: 84,
    catchRate: 0.10,
    baseExpYield: 270,
    coinReward: 220,
    habitatArea: 'area_4c',
    recommendedLevel: 50,
    moves: [
      { id: 'tinju_meteor_mg', name: 'Tinju Meteor', type: 'Baja', power: 100, accuracy: 95, description: 'Pukulan sekuat hantaman meteor.' },
      { id: 'psikokinesis_mg', name: 'Psikokinesis', type: 'Psikis', power: 90, accuracy: 100, description: 'Gelombang kekuatan pikiran super.' },
    ],
    description: 'Memiliki empat otak yang bekerja bersama lebih cepat daripada superkomputer.',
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

export function computeFusionBaseStats(form: FusionFormDef): {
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

export function computeRealPokemonStats(speciesId: string, level: number) {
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
  const isFusion = Boolean(FUSION_FORMS[rawSpecies as FusionFormId]);
  const safeSpecies = POKEMON_SPECIES[rawSpecies] || isFusion ? rawSpecies : 'pikachu';
  const l = isFusion
    ? Math.max(MIN_POKEMON_LEVEL, Math.min(MAX_MEGA_FUSION_LEVEL, Math.round(rawLvl / 5) * 5))
    : clampPokemonLevel(rawLvl);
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
    { target: 'area_1c', portalId: 'p_1b_to_1c' },
  ],
  area_1c: [
    { target: 'area_1b', portalId: 'p_1c_to_1b' },
  ],
  area_2a: [
    { target: 'area_0', portalId: 'p_2a_to_0' },
    { target: 'area_2b', portalId: 'p_2a_to_2b' },
  ],
  area_2b: [
    { target: 'area_2a', portalId: 'p_2b_to_2a' },
    { target: 'area_2c', portalId: 'p_2b_to_2c' },
  ],
  area_2c: [
    { target: 'area_2b', portalId: 'p_2c_to_2b' },
    { target: 'area_2d', portalId: 'p_2c_to_2d' },
  ],
  area_2d: [
    { target: 'area_2c', portalId: 'p_2d_to_2c' },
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