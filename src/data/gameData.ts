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
export const GARDEN_PLOT_COUNT = 6;
export const GARDEN_ORIGIN = { x: 320, y: 320, cols: 3, rows: 2, cellW: 96, cellH: 96, gap: 16 };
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

export const MIN_POKEMON_LEVEL = 30;
export const MAX_POKEMON_LEVEL = 80;
export const MAX_WILD_POKEMON_LEVEL = 80;
export const POKEMON_LEVEL_STEP = 5;
export const MEGA_MIN_LEVEL = 75;
export const FUSION_MIN_LEVEL = 50;
export const HYPER_BERRY_ID = 'cyanmax';
export const HYPER_BERRY_COST = 1;

export type StarterSpeciesId = 'pikachu' | 'bulbasaur' | 'squirtle' | 'celebi';

export const GIFT_CODES: Record<string, number> = {
  POKEMON2026: 5000,
  DUNIAKOSMOS: 3000,
};

export function getGiftCodeRewardRangeLabel(): string {
  return '3.000 – 10.000 Koin';
}

export function clampPokemonLevel(lvl: number): number {
  return Math.max(MIN_POKEMON_LEVEL, Math.min(MAX_POKEMON_LEVEL, Math.round(lvl / 5) * 5));
}

export function clampWildPokemonLevel(lvl: number): number {
  const rounded = Math.round(lvl / 5) * 5;
  return Math.max(30, Math.min(80, rounded));
}

export function nextExpForLevel(level: number): number {
  const l = Math.max(30, Math.min(80, level));
  return Math.round(100 * Math.pow(l / 30, 1.65));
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
    x: 400,
    y: 400,
    width: 140,
    height: 120,
    doorX: 470,
    doorY: 520,
    spritePath: '/assets/aistudio/house_sprite.png',
  },
  poke_market: {
    id: 'poke_market',
    name: 'Poke Market',
    subtitle: 'Toko Bola & Bibit',
    areaId: 'area_1',
    x: 800,
    y: 500,
    width: 150,
    height: 130,
    doorX: 875,
    doorY: 630,
    spritePath: '/assets/aistudio/market_sprite.png',
  },
  poke_center_mart: {
    id: 'poke_center_mart',
    name: 'Poke Center Mart',
    subtitle: 'Pusat Pemulihan',
    areaId: 'area_1b',
    x: 1000,
    y: 500,
    width: 160,
    height: 135,
    doorX: 1080,
    doorY: 635,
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
    subtitle: 'Pusat Pertanian & Istirahat',
    bgPath: '',
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    portals: [],
    signposts: [],
    roadMarkings: [],
    spawns: [],
    forageNodes: [],
  },
  area_1: {
    id: 'area_1',
    code: '1',
    name: 'Area 1 · Kota Pallet',
    subtitle: 'Kota Asal Pelatih',
    bgPath: '',
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    portals: [],
    signposts: [],
    roadMarkings: [],
    spawns: [],
    forageNodes: [],
  },
  area_1b: {
    id: 'area_1b',
    code: '1B',
    name: 'Area 1B · Jalur Perbukitan',
    subtitle: 'Jalur Pendakian',
    bgPath: '',
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    portals: [],
    signposts: [],
    roadMarkings: [],
    spawns: [],
    forageNodes: [],
  },
  area_2a: {
    id: 'area_2a',
    code: '2A',
    name: 'Area 2A · Hutan Lebat',
    subtitle: 'Habitat Hijau',
    bgPath: '',
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    portals: [],
    signposts: [],
    roadMarkings: [],
    spawns: [],
    forageNodes: [],
  },
  area_2b: {
    id: 'area_2b',
    code: '2B',
    name: 'Area 2B · Dataran Tinggi Volkanik',
    subtitle: 'Kawasan Magma',
    bgPath: '',
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    portals: [],
    signposts: [],
    roadMarkings: [],
    spawns: [],
    forageNodes: [],
  },
  area_3: {
    id: 'area_3',
    code: '3',
    name: 'Area 3 · Pantai Tropis',
    subtitle: 'Pesisir Samudera',
    bgPath: '',
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    portals: [],
    signposts: [],
    roadMarkings: [],
    spawns: [],
    forageNodes: [],
  },
  area_3b: {
    id: 'area_3b',
    code: '3B',
    name: 'Area 3B · Pesisir Palung Dimensi',
    subtitle: 'Samudera Biru Tua & Lubang Dimensi',
    bgPath: '',
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    portals: [],
    signposts: [],
    roadMarkings: [],
    spawns: [],
    forageNodes: [],
  },
  area_4a: {
    id: 'area_4a',
    code: '4A',
    name: 'Area 4A · Markas Tim Rocket',
    subtitle: 'Stadion Besar Markas Tim Rocket',
    bgPath: '',
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    portals: [],
    signposts: [],
    roadMarkings: [],
    spawns: [],
    forageNodes: [],
  },
};

export const AREAS: Record<AreaId, AreaDef> & AreaDef[] = Object.assign(Object.values(areasRecord) as AreaDef[], areasRecord);

export const AREA_CONFIGS = Object.values(areasRecord).reduce((acc, a) => {
  acc[a.id] = { id: a.id, name: a.name, recommendedLevel: 30, bg: '#E2E8F0' };
  return acc;
}, {} as Record<string, { id: string; name: string; recommendedLevel: number; bg: string }>);

export const POKEMON_SPECIES: Record<string, PokemonSpecies> = {
  pikachu: {
    id: 'pikachu',
    dexNumber: 25,
    name: 'Pikachu',
    types: ['Listrik'],
    spritePath: '/assets/aistudio/pikachu_a13b0c36.png',
    spriteSize: 64,
    baseHp: 180,
    baseAtk: 95,
    baseDef: 75,
    baseSpd: 110,
    catchRate: 0.45,
    baseExpYield: 112,
    coinReward: 80,
    habitatArea: 'area_1',
    recommendedLevel: 30,
    moves: [
      { id: 'thunderbolt', name: 'Thunderbolt', type: 'Listrik', power: 90, accuracy: 100, description: 'Serangan petir kuat.' },
      { id: 'quick_attack', name: 'Quick Attack', type: 'Normal', power: 40, accuracy: 100, description: 'Serangan kilat.' },
    ],
    description: 'Pokémon tikus listrik yang lincah dan populer.',
  },
  meowth: {
    id: 'meowth',
    dexNumber: 52,
    name: 'Meowth',
    types: ['Normal'],
    spritePath: '/assets/aistudio/meowth_f274a10e.png',
    spriteSize: 64,
    baseHp: 160,
    baseAtk: 85,
    baseDef: 70,
    baseSpd: 100,
    catchRate: 0.50,
    baseExpYield: 98,
    coinReward: 120,
    habitatArea: 'area_1b',
    recommendedLevel: 40,
    moves: [
      { id: 'scratch', name: 'Scratch', type: 'Normal', power: 40, accuracy: 100, description: 'Cakaran kuku tajam.' },
      { id: 'pay_day', name: 'Pay Day', type: 'Normal', power: 60, accuracy: 100, description: 'Menembakkan koin emas.' },
    ],
    description: 'Suka mengumpulkan koin berkilau di malam hari.',
  },
  mew: {
    id: 'mew',
    dexNumber: 151,
    name: 'Mew',
    types: ['Psikis'],
    spritePath: '/assets/aistudio/mew_361669e4.png',
    spriteSize: 64,
    baseHp: 220,
    baseAtk: 110,
    baseDef: 110,
    baseSpd: 110,
    catchRate: 0.20,
    baseExpYield: 250,
    coinReward: 300,
    habitatArea: 'area_3',
    recommendedLevel: 55,
    moves: [
      { id: 'psychic', name: 'Psychic', type: 'Psikis', power: 90, accuracy: 100, description: 'Ledakan energi psikis.' },
      { id: 'aura_sphere', name: 'Aura Sphere', type: 'Normal', power: 80, accuracy: 100, description: 'Bola aura fokus.' },
    ],
    description: 'Pokémon misterius yang menyimpan gen seluruh Pokémon.',
  },
  mewtwo: {
    id: 'mewtwo',
    dexNumber: 150,
    name: 'Mewtwo',
    types: ['Psikis'],
    spritePath: '/assets/aistudio/mewtwo_9d282ee0.png',
    spriteSize: 72,
    baseHp: 260,
    baseAtk: 150,
    baseDef: 115,
    baseSpd: 140,
    catchRate: 0.10,
    baseExpYield: 340,
    coinReward: 500,
    habitatArea: 'area_3b',
    recommendedLevel: 70,
    moves: [
      { id: 'psystrike', name: 'Psystrike', type: 'Psikis', power: 100, accuracy: 100, description: 'Gelombang psikis pemusnah.' },
      { id: 'shadow_ball', name: 'Shadow Ball', type: 'Hantu', power: 80, accuracy: 100, description: 'Bola bayangan pekat.' },
    ],
    description: 'Diciptakan melalui rekayasa genetika yang ambisius.',
  },
  arbok: {
    id: 'arbok',
    dexNumber: 24,
    name: 'Arbok',
    types: ['Racun'],
    spritePath: '/assets/aistudio/arbok_b96497f1.png',
    spriteSize: 68,
    baseHp: 190,
    baseAtk: 105,
    baseDef: 90,
    baseSpd: 85,
    catchRate: 0.35,
    baseExpYield: 145,
    coinReward: 150,
    habitatArea: 'area_4a',
    recommendedLevel: 80,
    isBoss: true,
    moves: [
      { id: 'poison_jab', name: 'Poison Jab', type: 'Racun', power: 80, accuracy: 100, description: 'Suntikan racun mematikan.' },
      { id: 'bite', name: 'Bite', type: 'Normal', power: 60, accuracy: 100, description: 'Gigitan taring tajam.' },
    ],
    description: 'Penjaga elit Markas Tim Rocket.',
  },
  weezing: {
    id: 'weezing',
    dexNumber: 110,
    name: 'Weezing',
    types: ['Racun'],
    spritePath: '/assets/aistudio/weezing_d41b5592.png',
    spriteSize: 68,
    baseHp: 200,
    baseAtk: 100,
    baseDef: 120,
    baseSpd: 70,
    catchRate: 0.35,
    baseExpYield: 150,
    coinReward: 160,
    habitatArea: 'area_4a',
    recommendedLevel: 80,
    isBoss: true,
    moves: [
      { id: 'sludge_bomb', name: 'Sludge Bomb', type: 'Racun', power: 90, accuracy: 100, description: 'Bom lumpur beracun.' },
      { id: 'smokescreen', name: 'Smokescreen', type: 'Normal', power: 0, accuracy: 100, description: 'Asap tebal penghadang.' },
    ],
    description: 'Memancarkan gas beracun dari tubuh kembarnya.',
  },
  genesect: {
    id: 'genesect',
    dexNumber: 649,
    name: 'Genesect',
    types: ['Serangga', 'Baja'],
    spritePath: '/assets/aistudio/genesect_e807217e.png',
    spriteSize: 72,
    baseHp: 240,
    baseAtk: 140,
    baseDef: 115,
    baseSpd: 125,
    catchRate: 0.15,
    baseExpYield: 300,
    coinReward: 450,
    habitatArea: 'area_4a',
    recommendedLevel: 80,
    isBoss: true,
    moves: [
      { id: 'techno_blast', name: 'Techno Blast', type: 'Baja', power: 120, accuracy: 100, description: 'Meriam teknologi tinggi.' },
      { id: 'bug_buzz', name: 'Bug Buzz', type: 'Serangga', power: 90, accuracy: 100, description: 'Dengungan sonik serangga.' },
    ],
    description: 'Pokémon purba yang dimodifikasi Tim Rocket.',
  },
  charizard: {
    id: 'charizard',
    dexNumber: 6,
    name: 'Charizard',
    types: ['Api', 'Terbang'],
    spritePath: '/assets/aistudio/charizard_813db1b2.png',
    spriteSize: 72,
    baseHp: 220,
    baseAtk: 120,
    baseDef: 95,
    baseSpd: 115,
    catchRate: 0.30,
    baseExpYield: 240,
    coinReward: 250,
    habitatArea: 'area_2b',
    recommendedLevel: 50,
    moves: [
      { id: 'flamethrower', name: 'Flamethrower', type: 'Api', power: 95, accuracy: 100, description: 'Semburan api membara.' },
      { id: 'air_slash', name: 'Air Slash', type: 'Terbang', power: 75, accuracy: 100, description: 'Sayatan angin tajam.' },
    ],
    description: 'Menyemburkan api yang sanggup melelehkan batu karang.',
  },
  bulbasaur: {
    id: 'bulbasaur',
    dexNumber: 1,
    name: 'Bulbasaur',
    types: ['Rumput', 'Racun'],
    spritePath: '/assets/aistudio/bulbasaur_70093fb1.png',
    spriteSize: 64,
    baseHp: 185,
    baseAtk: 88,
    baseDef: 88,
    baseSpd: 80,
    catchRate: 0.45,
    baseExpYield: 110,
    coinReward: 90,
    habitatArea: 'area_2a',
    recommendedLevel: 45,
    moves: [
      { id: 'vine_whip', name: 'Vine Whip', type: 'Rumput', power: 45, accuracy: 100, description: 'Cambuk tanaman.' },
      { id: 'razor_leaf', name: 'Razor Leaf', type: 'Rumput', power: 55, accuracy: 100, description: 'Daun tajam menyayat.' },
    ],
    description: 'Suka tidur siang di bawah sinar matahari.',
  },
  squirtle: {
    id: 'squirtle',
    dexNumber: 7,
    name: 'Squirtle',
    types: ['Air'],
    spritePath: '/assets/aistudio/squirtle_0fb09e7c.png',
    spriteSize: 64,
    baseHp: 190,
    baseAtk: 86,
    baseDef: 95,
    baseSpd: 78,
    catchRate: 0.45,
    baseExpYield: 112,
    coinReward: 90,
    habitatArea: 'area_3',
    recommendedLevel: 55,
    moves: [
      { id: 'water_gun', name: 'Water Gun', type: 'Air', power: 40, accuracy: 100, description: 'Tembakan air.' },
      { id: 'hydro_pump', name: 'Hydro Pump', type: 'Air', power: 110, accuracy: 100, description: 'Semburan air raksasa.' },
    ],
    description: 'Cangkangnya melindungi tubuh sekaligus memperkecil hambatan air.',
  },
};

export const POKEMON_LIST = Object.values(POKEMON_SPECIES);

export const FUSION_FORMS: Record<FusionFormId, FusionFormDef> = {
  pikamew: {
    id: 'pikamew',
    name: 'Pikamew',
    types: ['Listrik', 'Psikis'],
    spritePath: '/assets/aistudio/pikamew_97ef25cb.png',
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
    spritePath: '/assets/aistudio/pikamewth_f7d1bc9e.png',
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
    spritePath: '/assets/aistudio/mewmeoth_2d89b3f1.png',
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
    spritePath: '/assets/aistudio/mew_361669e4.png',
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
    spritePath: '/assets/aistudio/arbok_b96497f1.png',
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
    types: ['Listrik', 'Air'],
    spritePath: '/assets/aistudio/squirtle_0fb09e7c.png',
    requiredSpeciesIds: ['pikachu', 'squirtle'],
    statMultiplier: 1.4,
    moves: [
      { id: 'thunder_surf', name: 'Thunder Surf', type: 'Listrik', power: 85, accuracy: 100, description: 'Ombak petir.' },
    ],
    description: 'Fusion Pikachu dan Squirtle.',
  },
  blachasaur: {
    id: 'blachasaur',
    name: 'Blachasaur',
    types: ['Rumput', 'Api'],
    spritePath: '/assets/aistudio/bulbasaur_70093fb1.png',
    requiredSpeciesIds: ['bulbasaur', 'charizard'],
    statMultiplier: 1.5,
    moves: [
      { id: 'solar_flare', name: 'Solar Flare', type: 'Rumput', power: 100, accuracy: 100, description: 'Suar surya.' },
    ],
    description: 'Fusion Bulbasaur dan Charizard.',
  },
};

export const FUSION_FORM_LIST = Object.values(FUSION_FORMS);

export const TRAINER_CHARACTERS: Record<TrainerCharacterId, TrainerCharacterDef> = {
  ash: {
    id: 'ash',
    name: 'Ash',
    role: 'Trainer Petualang',
    description: 'Pelatih penuh semangat petualangan.',
    frontPath: '/assets/aistudio/ash_sprite_7b7489ab.png',
    sheetPath: '/assets/aistudio/ash_sprite_7b7489ab.png',
    sheetLayout: 'three_col',
    accentColor: '#EF4444',
  },
  misty: {
    id: 'misty',
    name: 'Misty',
    role: 'Ahli Tipe Air',
    description: 'Ahli Pokémon tipe air yang tangguh.',
    frontPath: '/assets/aistudio/misty_sprite_0b73dfbb.png',
    sheetPath: '/assets/aistudio/misty_sprite_0b73dfbb.png',
    sheetLayout: 'three_col',
    accentColor: '#3B82F6',
  },
  brock: {
    id: 'brock',
    name: 'Brock',
    role: 'Pemimpin Gym',
    description: 'Pemimpin gym berhati baja.',
    frontPath: '/assets/aistudio/brock_sprite_1a982f6e.png',
    sheetPath: '/assets/aistudio/brock_sprite_1a982f6e.png',
    sheetLayout: 'three_col',
    accentColor: '#B45309',
  },
};

export const TRAINER_CHARACTER_LIST = Object.values(TRAINER_CHARACTERS);
export const STARTER_SPECIES_IDS: StarterSpeciesId[] = ['pikachu', 'bulbasaur', 'squirtle', 'celebi'];

export function canMegaEvolve(speciesId: string): boolean {
  return ['mewtwo', 'rayquaza', 'groudon', 'kyogre', 'charizard'].includes(speciesId);
}

export function computeRealPokemonStats(speciesId: string, level: number) {
  const sp = POKEMON_SPECIES[speciesId] || POKEMON_SPECIES['pikachu'];
  const l = Math.max(30, Math.min(80, level));
  const mult = 1 + (l - 30) * 0.04;
  return {
    maxHp: Math.round(sp.baseHp * mult),
    atk: Math.round(sp.baseAtk * mult),
    def: Math.round(sp.baseDef * mult),
    spd: Math.round(sp.baseSpd * mult),
  };
}

export function createPokemonInstance(
  speciesId: string,
  level = 30,
  caughtArea?: AreaId,
  caughtAtDay?: number,
  allowOverCap?: boolean
): PokemonInstance {
  const sp = POKEMON_SPECIES[speciesId] || POKEMON_SPECIES['pikachu'];
  const l = allowOverCap ? level : clampWildPokemonLevel(level);
  const stats = computeRealPokemonStats(speciesId, l);
  return {
    uid: `poke_${Math.random().toString(36).substring(2, 9)}`,
    speciesId,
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
  const l = clampPokemonLevel(p.level || 30);
  const stats = computeRealPokemonStats(p.speciesId || 'pikachu', l);
  return {
    uid: p.uid || `poke_${Math.random().toString(36).substring(2, 9)}`,
    speciesId: p.speciesId || 'pikachu',
    level: l,
    exp: p.exp || 0,
    nextExp: p.nextExp || nextExpForLevel(l),
    hp: typeof p.hp === 'number' ? p.hp : stats.maxHp,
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
  const starter = createPokemonInstance(starterSpeciesId, 30);
  const trainerId: TrainerCharacterId = (['ash', 'misty', 'brock'].includes(characterId) ? characterId : 'ash');
  const starterId: StarterSpeciesId = (['pikachu', 'bulbasaur', 'squirtle', 'celebi'].includes(starterSpeciesId) ? starterSpeciesId : 'pikachu');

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
    playerX: 600,
    playerY: 600,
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

export function findNextPortalTowards(_currentArea: AreaId, _targetArea: AreaId): PortalDef | null {
  return null;
}

export function getAreaHopDistance(_fromArea: AreaId, _toArea: AreaId): number {
  return 1;
}