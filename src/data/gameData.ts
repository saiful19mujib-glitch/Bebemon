import {
  AreaDef,
  AreaId,
  BallDef,
  BallId,
  BerryDef,
  BuildingId,
  BuildingPlacement,
  FusionFormDef,
  FusionFormId,
  GameStateData,
  GardenPlot,
  PokemonInstance,
  PokemonSpecies,
  PokemonType,
  PortalDef,
  TrainerCharacterDef,
  TrainerCharacterId,
} from '../types/game';

export const CURRENT_SAVE_VERSION = 2;
export const WORLD_WIDTH = 2400;
export const WORLD_HEIGHT = 1350;
export const PLAYER_SPEED = 245; // px/s
export const DAYS_PER_SEASON = 14;
export const GAME_MINUTES_PER_REAL_SEC = 3; // 3 menit game / detik nyata
export const GIFT_CODE = '999000';
export const GIFT_CODE_COINS = 999000;
export const GIFT_CODES: Record<string, number> = {
  '999000': 999000,
  bbm111: 111000,
};
const giftCoinValues = Object.values(GIFT_CODES);
export const GIFT_CODE_MIN_COINS = Math.min(...giftCoinValues);
export const GIFT_CODE_MAX_COINS = Math.max(...giftCoinValues);

export function getGiftCodeRewardRangeLabel(): string {
  if (GIFT_CODE_MIN_COINS === GIFT_CODE_MAX_COINS) {
    return `+${GIFT_CODE_MAX_COINS.toLocaleString('id-ID')} Koin`;
  }
  return `+${GIFT_CODE_MIN_COINS.toLocaleString('id-ID')} – ${GIFT_CODE_MAX_COINS.toLocaleString('id-ID')} Koin`;
}
export const AD_REWARD_COINS = 1000;
export const AD_DURATION_SEC = 30;
export const INITIAL_AD_REWARD_COINS = 1000;
export const INITIAL_AD_DURATION_SEC = 30;

export const PLAYER_SPRITE_HEIGHT = 81;

export const TRAINER_CHARACTERS: Record<TrainerCharacterId, TrainerCharacterDef> = {
  ash: {
    id: 'ash',
    name: 'Ash',
    role: 'Pelatih Petualang',
    description: 'Pelatih penuh semangat dari Pallet Town dengan topi merah ikonik dan ransel hijau.',
    frontPath: '/assets/aistudio/Ash_4971df5f.png',
    sheetPath: '/assets/aistudio/Ash_3_cbe547e2.png',
    sheetLayout: 'three_col',
    accentColor: '#D94E41',
  },
  misty: {
    id: 'misty',
    name: 'Misty',
    role: 'Pelatih Tipe Air',
    description: 'Pelatih tangkas dari Cerulean City yang gesit menjelajahi kebun dan danau.',
    frontPath: '/assets/aistudio/misty_63279a50.webp',
    sheetPath: '/assets/aistudio/misty_3_81f0a75c.png',
    sheetLayout: 'two_row',
    accentColor: '#0284C7',
  },
  brock: {
    id: 'brock',
    name: 'Brock',
    role: 'Perawat & Pemandu',
    description: 'Pelatih berpengalaman dari Pewter City yang telaten merawat tim dan kebun Berry.',
    frontPath: '/assets/aistudio/Brock_dce863fb.png',
    sheetPath: '/assets/aistudio/Brock_3_43abed9a.png',
    sheetLayout: 'three_col',
    accentColor: '#B45309',
  },
};

export const TRAINER_CHARACTER_LIST: TrainerCharacterDef[] = [
  TRAINER_CHARACTERS.ash,
  TRAINER_CHARACTERS.misty,
  TRAINER_CHARACTERS.brock,
];

export const POKEMON_LEVEL_STEP = 5;
export const MIN_POKEMON_LEVEL = 10;
export const MAX_POKEMON_LEVEL = 80;
export const MAX_WILD_POKEMON_LEVEL = 85;
export const MEGA_MIN_LEVEL = 75;
export const FUSION_MIN_LEVEL = 50;
export const LETS_JOIN_MIN_LEVEL = 35;

export const POKEMON_SPECIES: Record<string, PokemonSpecies> = {
  celebi: {
    id: 'celebi',
    dexNumber: 1,
    name: 'Celebi',
    types: ['Psikis', 'Rumput'],
    spritePath: '/assets/aistudio/celebi_31384fd4.png',
    spriteSize: 74,
    baseHp: 100,
    baseAtk: 100,
    baseDef: 100,
    baseSpd: 100,
    catchRate: 0.45,
    baseExpYield: 92,
    coinReward: 1,
    habitatArea: 'area_1',
    recommendedLevel: 25,
    description: 'Penjaga hutan abadi yang menjaga kesuburan taman hijau di Kota Pasar.',
    moves: [
      { id: 'daun_sihir', name: 'Daun Sihir', type: 'Rumput', power: 55, accuracy: 100, description: 'Serangan daun berkilau yang selalu akurat.' },
      { id: 'kebingungan', name: 'Gelombang Psikis', type: 'Psikis', power: 65, accuracy: 95, description: 'Memancarkan energi pikiran yang tajam.' },
      { id: 'bom_benih', name: 'Bom Benih', type: 'Rumput', power: 75, accuracy: 95, description: 'Melempar benih bertenaga tinggi ke lawan.' },
      { id: 'sinar_waktu', name: 'Sinar Waktu', type: 'Psikis', power: 92, accuracy: 90, description: 'Jurus pamungkas penjaga arus waktu.' },
    ],
  },
  victini: {
    id: 'victini',
    dexNumber: 2,
    name: 'Victini',
    types: ['Psikis', 'Api'],
    spritePath: '/assets/aistudio/victini_67cbd0d9.png',
    spriteSize: 54,
    baseHp: 100,
    baseAtk: 100,
    baseDef: 100,
    baseSpd: 100,
    catchRate: 0.42,
    baseExpYield: 102,
    coinReward: 2,
    habitatArea: 'area_1',
    recommendedLevel: 30,
    description: 'Pokémon pembawa kemenangan dengan nyala api penuh semangat.',
    moves: [
      { id: 'bara_kemenangan', name: 'Bara Kemenangan', type: 'Api', power: 58, accuracy: 100, description: 'Percikan api cepat yang membakar lawan.' },
      { id: 'dorongan_psikis', name: 'Dorongan Psikis', type: 'Psikis', power: 66, accuracy: 95, description: 'Gelombang telekinetik yang menghantam keras.' },
      { id: 'bom_api', name: 'Bom Api V', type: 'Api', power: 82, accuracy: 92, description: 'Api berbentuk V yang meledak hebat.' },
      { id: 'cahaya_bintang', name: 'Cahaya Bintang', type: 'Normal', power: 72, accuracy: 100, description: 'Serangan cahaya cepat penuh energi.' },
    ],
  },
  mew: {
    id: 'mew',
    dexNumber: 3,
    name: 'Origin Mew',
    types: ['Psikis'],
    spritePath: '/assets/aistudio/mew_2285a17c.png',
    spriteSize: 54,
    baseHp: 100,
    baseAtk: 100,
    baseDef: 100,
    baseSpd: 100,
    catchRate: 0.4,
    baseExpYield: 108,
    coinReward: 2,
    habitatArea: 'area_1b',
    recommendedLevel: 35,
    description: 'Leluhur misterius yang menyimpan gen seluruh Pokémon.',
    moves: [
      { id: 'tepuk_aura', name: 'Tepuk Aura', type: 'Normal', power: 55, accuracy: 100, description: 'Serangan lincah dengan aura murni.' },
      { id: 'psikokinesis', name: 'Psikokinesis', type: 'Psikis', power: 78, accuracy: 95, description: 'Kekuatan pikiran yang menghempaskan target.' },
      { id: 'pulsasi_kuno', name: 'Pulsasi Kuno', type: 'Naga', power: 72, accuracy: 95, description: 'Gelombang kejut energi purba.' },
      { id: 'sinar_asal', name: 'Sinar Asal', type: 'Psikis', power: 92, accuracy: 90, description: 'Ledakan cahaya awal penciptaan.' },
    ],
  },
  manaphy: {
    id: 'manaphy',
    dexNumber: 4,
    name: 'Manaphy',
    types: ['Air'],
    spritePath: '/assets/aistudio/Manaphy_6329b525.png',
    spriteSize: 54,
    baseHp: 100,
    baseAtk: 100,
    baseDef: 100,
    baseSpd: 100,
    catchRate: 0.44,
    baseExpYield: 98,
    coinReward: 2,
    habitatArea: 'area_1',
    recommendedLevel: 30,
    description: 'Pangeran lautan yang ramah terhadap para pelatih pemula.',
    moves: [
      { id: 'pulsasi_air', name: 'Pulsasi Air', type: 'Air', power: 60, accuracy: 100, description: 'Cincin air bertekanan menuju target.' },
      { id: 'gelembung_sinar', name: 'Gelembung Sinar', type: 'Air', power: 68, accuracy: 95, description: 'Rentetan gelembung biru berkilau.' },
      { id: 'ombak_hati', name: 'Ombak Hati', type: 'Air', power: 84, accuracy: 92, description: 'Pasang surut samudra yang menyapu arena.' },
      { id: 'embun_beku', name: 'Embun Beku', type: 'Es', power: 70, accuracy: 95, description: 'Hembusan kabut laut dingin.' },
    ],
  },
  genesect: {
    id: 'genesect',
    dexNumber: 5,
    name: 'Genesect',
    types: ['Serangga', 'Baja'],
    spritePath: '/assets/aistudio/genesect_7ea39dd9.png',
    spriteSize: 165,
    baseHp: 71,
    baseAtk: 120,
    baseDef: 95,
    baseSpd: 99,
    catchRate: 0.34,
    baseExpYield: 120,
    coinReward: 2,
    habitatArea: 'area_1b',
    recommendedLevel: 40,
    description: 'Pemburu purba yang ditingkatkan dengan meriam teknologi tinggi.',
    moves: [
      { id: 'cakar_baja', name: 'Cakar Baja', type: 'Baja', power: 64, accuracy: 98, description: 'Sabetan cakar logam presisi tinggi.' },
      { id: 'dengung_serangga', name: 'Dengung Serangga', type: 'Serangga', power: 78, accuracy: 95, description: 'Gelombang sonik berfrekuensi tajam.' },
      { id: 'bom_tekno', name: 'Ledakan Tekno', type: 'Baja', power: 95, accuracy: 90, description: 'Tembakan energi dari meriam punggung.' },
      { id: 'sinar_listrik', name: 'Sinar Sinyal', type: 'Listrik', power: 74, accuracy: 95, description: 'Tembakan plasma bertegangan tinggi.' },
    ],
  },
  silvally: {
    id: 'silvally',
    dexNumber: 6,
    name: 'Silvally',
    types: ['Normal', 'Baja'],
    spritePath: '/assets/aistudio/silvally_750e0c1c.png',
    spriteSize: 219,
    baseHp: 95,
    baseAtk: 95,
    baseDef: 95,
    baseSpd: 95,
    catchRate: 0.34,
    baseExpYield: 128,
    coinReward: 3,
    habitatArea: 'area_1b',
    recommendedLevel: 40,
    description: 'Penjaga sintetis yang setia setelah melepaskan topeng pembatasnya.',
    moves: [
      { id: 'terjang_ganda', name: 'Terjang Ganda', type: 'Normal', power: 68, accuracy: 98, description: 'Serbuan kilat dua kali berturut-turut.' },
      { id: 'taring_logam', name: 'Taring Logam', type: 'Baja', power: 74, accuracy: 95, description: 'Gigitan penuh kekuatan baja.' },
      { id: 'multi_serang', name: 'Multi Serang', type: 'Normal', power: 92, accuracy: 95, description: 'Jurus khas penyesuaian sistem RKS.' },
      { id: 'sayatan_udara', name: 'Sayatan Udara', type: 'Terbang', power: 72, accuracy: 95, description: 'Tebasan angin berkecepatan tinggi.' },
    ],
  },
  raikou: {
    id: 'raikou',
    dexNumber: 7,
    name: 'Raikou',
    types: ['Listrik'],
    spritePath: '/assets/aistudio/raikou_3d7d4b16.png',
    spriteSize: 206,
    baseHp: 90,
    baseAtk: 115,
    baseDef: 88,
    baseSpd: 115,
    catchRate: 0.28,
    baseExpYield: 142,
    coinReward: 3,
    habitatArea: 'area_2a',
    recommendedLevel: 45,
    description: 'Binatang legenda petir yang berlari secepat kilat di ngarai.',
    moves: [
      { id: 'sengatan_kilat', name: 'Sengatan Kilat', type: 'Listrik', power: 65, accuracy: 100, description: 'Kilatan petir instan yang menyetrum.' },
      { id: 'taring_guntur', name: 'Taring Guntur', type: 'Listrik', power: 78, accuracy: 95, description: 'Gigitan bermuatan listrik tinggi.' },
      { id: 'petir_badai', name: 'Petir Badai', type: 'Listrik', power: 98, accuracy: 88, description: 'Sambaran halilintar dari awan punggung.' },
      { id: 'lompatan_ekstrim', name: 'Lompatan Ekstrim', type: 'Normal', power: 76, accuracy: 100, description: 'Tubrukan super cepat yang mendahului lawan.' },
    ],
  },
  entei: {
    id: 'entei',
    dexNumber: 8,
    name: 'Entei',
    types: ['Api'],
    spritePath: '/assets/aistudio/entei_b5e6bdd7.png',
    spriteSize: 217,
    baseHp: 115,
    baseAtk: 115,
    baseDef: 80,
    baseSpd: 100,
    catchRate: 0.28,
    baseExpYield: 148,
    coinReward: 3,
    habitatArea: 'area_2a',
    recommendedLevel: 50,
    description: 'Penguasa gunung berapi yang aumannya mengguncang tebing.',
    moves: [
      { id: 'taring_api', name: 'Taring Api', type: 'Api', power: 68, accuracy: 96, description: 'Gigitan panas membara.' },
      { id: 'erupsi_suci', name: 'Api Suci', type: 'Api', power: 94, accuracy: 92, description: 'Semburan api mistis berkekuatan besar.' },
      { id: 'hentakan_batu', name: 'Hentakan Tanah', type: 'Tanah', power: 76, accuracy: 95, description: 'Guncangan seismik di bawah kaki lawan.' },
      { id: 'kecepatan_dewa', name: 'Kecepatan Dewa', type: 'Normal', power: 80, accuracy: 100, description: 'Serbuan sekejap mata.' },
    ],
  },
  suicune: {
    id: 'suicune',
    dexNumber: 9,
    name: 'Suicune',
    types: ['Air'],
    spritePath: '/assets/aistudio/suicune_e72657f3.png',
    spriteSize: 216,
    baseHp: 100,
    baseAtk: 90,
    baseDef: 115,
    baseSpd: 85,
    catchRate: 0.28,
    baseExpYield: 148,
    coinReward: 3,
    habitatArea: 'area_2a',
    recommendedLevel: 50,
    description: 'Penjaga mata air jernih yang melangkah anggun di atas air.',
    moves: [
      { id: 'pancaran_aurora', name: 'Pancaran Aurora', type: 'Es', power: 70, accuracy: 98, description: 'Sinar pelangi dingin kutub utara.' },
      { id: 'meriam_air', name: 'Meriam Air', type: 'Air', power: 82, accuracy: 94, description: 'Semprotan air deras bertekanan tinggi.' },
      { id: 'hidro_pompa', name: 'Hidro Pompa', type: 'Air', power: 100, accuracy: 86, description: 'Arus raksasa yang menerjang lawan.' },
      { id: 'angin_utara', name: 'Angin Utara', type: 'Terbang', power: 72, accuracy: 96, description: 'Hembusan angin dingin pegunungan.' },
    ],
  },
  latias: {
    id: 'latias',
    dexNumber: 10,
    name: 'Latias',
    types: ['Naga', 'Psikis'],
    spritePath: '/assets/aistudio/latias_2c184ea3.png',
    spriteSize: 155,
    baseHp: 80,
    baseAtk: 110,
    baseDef: 110,
    baseSpd: 110,
    catchRate: 0.28,
    baseExpYield: 156,
    coinReward: 4,
    habitatArea: 'area_2a',
    recommendedLevel: 55,
    description: 'Pokémon eon berhati lembut yang melayang cepat melintasi lembah.',
    moves: [
      { id: 'nafas_naga', name: 'Nafas Naga', type: 'Naga', power: 68, accuracy: 100, description: 'Hembusan energi naga murni.' },
      { id: 'bola_kabut', name: 'Bola Kabut', type: 'Psikis', power: 84, accuracy: 95, description: 'Jurus khas gelombang kabut psikis.' },
      { id: 'pulsasi_naga', name: 'Pulsasi Naga', type: 'Naga', power: 92, accuracy: 92, description: 'Gelombang kejut naga berintensitas tinggi.' },
      { id: 'sayap_udara', name: 'Sayap Udara', type: 'Terbang', power: 72, accuracy: 98, description: 'Sambaran sayap secepat jet.' },
    ],
  },
  latios: {
    id: 'latios',
    dexNumber: 11,
    name: 'Latios',
    types: ['Naga', 'Psikis'],
    spritePath: '/assets/aistudio/latios_36410fb3.png',
    spriteSize: 216,
    baseHp: 80,
    baseAtk: 130,
    baseDef: 95,
    baseSpd: 110,
    catchRate: 0.28,
    baseExpYield: 158,
    coinReward: 4,
    habitatArea: 'area_2a',
    recommendedLevel: 55,
    description: 'Pokémon eon biru yang mampu terbang melampaui kecepatan suara.',
    moves: [
      { id: 'cakar_naga', name: 'Cakar Naga', type: 'Naga', power: 76, accuracy: 98, description: 'Sabetan cakar energi naga.' },
      { id: 'kilau_pembersih', name: 'Kilau Pembersih', type: 'Psikis', power: 86, accuracy: 95, description: 'Jurus khas pancaran cahaya fokus.' },
      { id: 'meteor_naga', name: 'Meteor Naga', type: 'Naga', power: 104, accuracy: 88, description: 'Hujan meteor energi naga dari langit.' },
      { id: 'sabetan_jet', name: 'Sabetan Jet', type: 'Terbang', power: 74, accuracy: 98, description: 'Manuver udara berkecepatan supersonik.' },
    ],
  },
  articuno: {
    id: 'articuno',
    dexNumber: 12,
    name: 'Articuno',
    types: ['Es', 'Terbang'],
    spritePath: '/assets/aistudio/articuno_d85d2a2d.png',
    spriteSize: 186,
    baseHp: 90,
    baseAtk: 95,
    baseDef: 112,
    baseSpd: 85,
    catchRate: 0.25,
    baseExpYield: 170,
    coinReward: 4,
    habitatArea: 'area_2b',
    recommendedLevel: 60,
    description: 'Burung legenda es yang menciptakan salju saat mengepakkan sayap.',
    moves: [
      { id: 'serpihan_es', name: 'Serpihan Es', type: 'Es', power: 65, accuracy: 100, description: 'Lemparan kristal es tajam.' },
      { id: 'sinar_es', name: 'Sinar Es', type: 'Es', power: 88, accuracy: 95, description: 'Pancaran sinar pembeku.' },
      { id: 'badai_salju', name: 'Badai Salju', type: 'Es', power: 104, accuracy: 85, description: 'Pusaran salju membekukan seluruh arena.' },
      { id: 'tebasan_angin', name: 'Tebasan Angin', type: 'Terbang', power: 78, accuracy: 95, description: 'Kepakan sayap pengiris udara.' },
    ],
  },
  zapdos: {
    id: 'zapdos',
    dexNumber: 13,
    name: 'Zapdos',
    types: ['Listrik', 'Terbang'],
    spritePath: '/assets/aistudio/zapdos_6435d62a.png',
    spriteSize: 176,
    baseHp: 90,
    baseAtk: 125,
    baseDef: 88,
    baseSpd: 100,
    catchRate: 0.25,
    baseExpYield: 178,
    coinReward: 4,
    habitatArea: 'area_2b',
    recommendedLevel: 60,
    description: 'Burung legenda petir yang bersemayam di puncak awan badai.',
    moves: [
      { id: 'paruh_petir', name: 'Paruh Petir', type: 'Terbang', power: 74, accuracy: 98, description: 'Tumbukan paruh dari ketinggian.' },
      { id: 'halilintar', name: 'Halilintar', type: 'Listrik', power: 88, accuracy: 95, description: 'Sengatan listrik kuat dari sayap runcing.' },
      { id: 'badai_guntur', name: 'Badai Guntur', type: 'Listrik', power: 106, accuracy: 86, description: 'Sambaran petir langit raksasa.' },
      { id: 'angin_kencang', name: 'Angin Kencang', type: 'Terbang', power: 92, accuracy: 90, description: 'Pusaran angin topan bertegangan listrik.' },
    ],
  },
  moltres: {
    id: 'moltres',
    dexNumber: 14,
    name: 'Moltres',
    types: ['Api', 'Terbang'],
    spritePath: '/assets/aistudio/moltress_f4d46f40.png',
    spriteSize: 216,
    baseHp: 90,
    baseAtk: 125,
    baseDef: 88,
    baseSpd: 90,
    catchRate: 0.25,
    baseExpYield: 178,
    coinReward: 4,
    habitatArea: 'area_2b',
    recommendedLevel: 60,
    description: 'Burung legenda api yang sayapnya menyala bagaikan matahari fajar.',
    moves: [
      { id: 'sayap_api', name: 'Sayap Api', type: 'Api', power: 76, accuracy: 96, description: 'Kepakan sayap penuh nyala api.' },
      { id: 'serangan_langit', name: 'Serangan Langit', type: 'Terbang', power: 92, accuracy: 92, description: 'Tunjaman berapi dari puncak tebing.' },
      { id: 'semburan_panas', name: 'Semburan Panas', type: 'Api', power: 104, accuracy: 88, description: 'Gelombang hawa panas yang membakar.' },
      { id: 'kilau_matahari', name: 'Cahaya Bara', type: 'Api', power: 84, accuracy: 95, description: 'Ledakan cahaya keemasan.' },
    ],
  },
  mewtwo: {
    id: 'mewtwo',
    dexNumber: 15,
    name: 'Mewtwo',
    types: ['Psikis'],
    spritePath: '/assets/aistudio/mewtwo_d99adeb9.png',
    spriteSize: 216,
    baseHp: 106,
    baseAtk: 154,
    baseDef: 90,
    baseSpd: 130,
    catchRate: 0.2,
    baseExpYield: 198,
    coinReward: 5,
    habitatArea: 'area_1b',
    recommendedLevel: 80,
    description: 'Pokémon psikis terkuat hasil rekayasa dengan kekuatan pikiran luar biasa.',
    moves: [
      { id: 'bola_aura', name: 'Bola Aura', type: 'Psikis', power: 82, accuracy: 100, description: 'Bola energi terkonsentrasi yang tak meleset.' },
      { id: 'psikotebas', name: 'Psikotebas', type: 'Psikis', power: 86, accuracy: 96, description: 'Pisau energi pikiran berdaya hancur tinggi.' },
      { id: 'psikostrike', name: 'Psikostrike', type: 'Psikis', power: 108, accuracy: 92, description: 'Jurus pamungkas gelombang kejut fisik-psikis.' },
      { id: 'bola_bayangan', name: 'Bola Bayangan', type: 'Hantu', power: 82, accuracy: 95, description: 'Gumpalan bayangan gelap yang meledak.' },
    ],
  },
  kyogre: {
    id: 'kyogre',
    dexNumber: 16,
    name: 'Kyogre',
    types: ['Air'],
    spritePath: '/assets/aistudio/Kyogre_e13953ab.png',
    spriteSize: 243,
    baseHp: 100,
    baseAtk: 150,
    baseDef: 115,
    baseSpd: 90,
    catchRate: 0.18,
    baseExpYield: 215,
    coinReward: 6,
    habitatArea: 'area_3',
    recommendedLevel: 70,
    description: 'Penguasa samudra purba yang mengendalikan pasang surut pelabuhan.',
    moves: [
      { id: 'ombak_pasang', name: 'Ombak Pasang', type: 'Air', power: 84, accuracy: 96, description: 'Gelombang laut besar menghantam pesisir.' },
      { id: 'denyut_asal', name: 'Denyut Asal', type: 'Air', power: 110, accuracy: 88, description: 'Jurus khas pancaran biru laut dalam.' },
      { id: 'sinar_kutub', name: 'Sinar Kutub', type: 'Es', power: 88, accuracy: 94, description: 'Laser dingin membekukan permukaan laut.' },
      { id: 'guntur_samudra', name: 'Guntur Samudra', type: 'Listrik', power: 92, accuracy: 88, description: 'Petir badai laut di tengah hujan deras.' },
    ],
  },
  groudon: {
    id: 'groudon',
    dexNumber: 17,
    name: 'Groudon',
    types: ['Tanah', 'Api'],
    spritePath: '/assets/aistudio/Groudon_89be5345.png',
    spriteSize: 232,
    baseHp: 100,
    baseAtk: 150,
    baseDef: 115,
    baseSpd: 90,
    catchRate: 0.18,
    baseExpYield: 215,
    coinReward: 6,
    habitatArea: 'area_3',
    recommendedLevel: 70,
    description: 'Penguasa daratan yang memperluas benua dengan tenaga magma.',
    moves: [
      { id: 'gempa_bumi', name: 'Gempa Bumi', type: 'Tanah', power: 92, accuracy: 96, description: 'Guncangan hebat yang meretakkan tanah.' },
      { id: 'pedang_jurang', name: 'Pedang Jurang', type: 'Tanah', power: 112, accuracy: 88, description: 'Jurus khas bilah batu raksasa dari bumi.' },
      { id: 'ledakan_magma', name: 'Ledakan Magma', type: 'Api', power: 95, accuracy: 90, description: 'Semburan lahar panas dari lempeng bumi.' },
      { id: 'cakar_naga_g', name: 'Hantaman Naga', type: 'Naga', power: 84, accuracy: 95, description: 'Ayunan ekor dan cakar raksasa.' },
    ],
  },
  rayquaza: {
    id: 'rayquaza',
    dexNumber: 18,
    name: 'Rayquaza',
    types: ['Naga', 'Terbang'],
    spritePath: '/assets/aistudio/rayquaza_b40d6a2b.png',
    spriteSize: 270,
    baseHp: 105,
    baseAtk: 150,
    baseDef: 90,
    baseSpd: 95,
    catchRate: 0.16,
    baseExpYield: 235,
    coinReward: 7,
    habitatArea: 'area_3',
    recommendedLevel: 75,
    description: 'Naga penjaga lapisan ozon yang mendamaikan daratan dan samudra.',
    moves: [
      { id: 'sayatan_udara_r', name: 'Tebasan Stratosfer', type: 'Terbang', power: 86, accuracy: 96, description: 'Arus udara tajam dari lapisan ozon.' },
      { id: 'naik_naga', name: 'Naik Naga', type: 'Terbang', power: 114, accuracy: 92, description: 'Jurus khas terjunan zamrud dari langit.' },
      { id: 'amarah_naga', name: 'Amarah Naga', type: 'Naga', power: 108, accuracy: 90, description: 'Gelombang energi naga tak terbendung.' },
      { id: 'kecepatan_ozon', name: 'Kecepatan Ozon', type: 'Normal', power: 84, accuracy: 100, description: 'Terjangan kilat tanpa celah.' },
    ],
  },
  lugia: {
    id: 'lugia',
    dexNumber: 19,
    name: 'Lugia',
    types: ['Psikis', 'Terbang'],
    spritePath: '/assets/aistudio/lugia_6977890c.png',
    spriteSize: 251,
    baseHp: 106,
    baseAtk: 90,
    baseDef: 142,
    baseSpd: 110,
    catchRate: 0.18,
    baseExpYield: 225,
    coinReward: 6,
    habitatArea: 'area_3',
    recommendedLevel: 75,
    description: 'Penjaga kedalaman samudra yang kepakan sayapnya memicu badai.',
    moves: [
      { id: 'ledakan_aero', name: 'Ledakan Aero', type: 'Terbang', power: 106, accuracy: 92, description: 'Jurus khas meriam pusaran angin perak.' },
      { id: 'gelombang_batin', name: 'Gelombang Batin', type: 'Psikis', power: 88, accuracy: 96, description: 'Tekanan psikis penjaga lautan.' },
      { id: 'arus_dalam', name: 'Arus Dalam', type: 'Air', power: 88, accuracy: 94, description: 'Pusaran air laut dalam yang dahsyat.' },
      { id: 'hembusan_naga', name: 'Hembusan Naga', type: 'Naga', power: 84, accuracy: 96, description: 'Serangan nafas bertenaga tinggi.' },
    ],
  },
  ho_oh: {
    id: 'ho_oh',
    dexNumber: 20,
    name: 'Ho-Oh',
    types: ['Api', 'Terbang'],
    spritePath: '/assets/aistudio/ho-oh_e5742142.png',
    spriteSize: 235,
    baseHp: 106,
    baseAtk: 130,
    baseDef: 122,
    baseSpd: 90,
    catchRate: 0.18,
    baseExpYield: 225,
    coinReward: 6,
    habitatArea: 'area_3',
    recommendedLevel: 75,
    description: 'Burung pelangi suci yang meninggalkan jejak cahaya keemasan di langit.',
    moves: [
      { id: 'api_sakral', name: 'Api Sakral', type: 'Api', power: 108, accuracy: 92, description: 'Jurus khas api pelangi pembawa harapan.' },
      { id: 'burung_berani', name: 'Terjangan Pelangi', type: 'Terbang', power: 98, accuracy: 92, description: 'Serbuan udara dengan sayap bercahaya.' },
      { id: 'sinar_fajar', name: 'Sinar Fajar', type: 'Rumput', power: 90, accuracy: 95, description: 'Cahaya matahari pagi yang terkumpul.' },
      { id: 'bola_bayangan_h', name: 'Bola Bintang', type: 'Psikis', power: 84, accuracy: 96, description: 'Pancaran energi langit kuno.' },
    ],
  },
  dialga: {
    id: 'dialga',
    dexNumber: 21,
    name: 'Dialga',
    types: ['Baja', 'Naga'],
    spritePath: '/assets/aistudio/dialga_34d234ee.png',
    spriteSize: 253,
    baseHp: 100,
    baseAtk: 150,
    baseDef: 110,
    baseSpd: 90,
    catchRate: 0.14,
    baseExpYield: 280,
    coinReward: 9,
    habitatArea: 'area_3b',
    recommendedLevel: 80,
    isBoss: true,
    description: 'Dewa Penguasa Waktu dari Trio Sinnoh. Detak jantungnya menggerakkan arus masa.',
    moves: [
      { id: 'auman_waktu', name: 'Auman Waktu', type: 'Naga', power: 120, accuracy: 90, description: 'Jurus khas distorsi ruang-waktu yang mengguncang semesta.' },
      { id: 'meriam_kilat', name: 'Meriam Kilat Baja', type: 'Baja', power: 96, accuracy: 95, description: 'Tembakan cahaya logam dari permata dada.' },
      { id: 'kekuatan_bumi', name: 'Kekuatan Bumi', type: 'Tanah', power: 88, accuracy: 96, description: 'Ledakan energi tanah di bawah lawan.' },
      { id: 'cakar_waktu', name: 'Cakar Berlian', type: 'Baja', power: 86, accuracy: 98, description: 'Tebasan baja sekeras intan.' },
    ],
  },
  palkia: {
    id: 'palkia',
    dexNumber: 22,
    name: 'Palkia',
    types: ['Air', 'Naga'],
    spritePath: '/assets/aistudio/palkia_2c7827e8.png',
    spriteSize: 240,
    baseHp: 90,
    baseAtk: 150,
    baseDef: 110,
    baseSpd: 100,
    catchRate: 0.14,
    baseExpYield: 280,
    coinReward: 9,
    habitatArea: 'area_3b',
    recommendedLevel: 80,
    isBoss: true,
    description: 'Dewa Penguasa Ruang dari Trio Sinnoh yang mampu melipat dimensi.',
    moves: [
      { id: 'belah_ruang', name: 'Belah Ruang', type: 'Naga', power: 118, accuracy: 92, description: 'Jurus khas sobekan dimensi yang membelah arena.' },
      { id: 'gelombang_kosmik', name: 'Gelombang Kosmik', type: 'Air', power: 98, accuracy: 92, description: 'Arus air berenergi mutiara bintang.' },
      { id: 'kekuatan_kuno', name: 'Aura Mutiara', type: 'Psikis', power: 90, accuracy: 96, description: 'Ledakan cahaya dari bahu mutiara.' },
      { id: 'serbuan_naga_p', name: 'Serbuan Ruang', type: 'Naga', power: 88, accuracy: 96, description: 'Hantaman berkecepatan teleportasi.' },
    ],
  },
  giratina: {
    id: 'giratina',
    dexNumber: 23,
    name: 'Giratina',
    types: ['Hantu', 'Naga'],
    spritePath: '/assets/aistudio/giratina_a43e1563.png',
    spriteSize: 243,
    baseHp: 150,
    baseAtk: 120,
    baseDef: 120,
    baseSpd: 90,
    catchRate: 0.12,
    baseExpYield: 320,
    coinReward: 11,
    habitatArea: 'area_3b',
    recommendedLevel: 80,
    isBoss: true,
    description: 'Penguasa Dunia Terbalik dari Trio Sinnoh, bos terkuat di Area 3B.',
    moves: [
      { id: 'kekuatan_bayangan', name: 'Kekuatan Bayangan', type: 'Hantu', power: 122, accuracy: 92, description: 'Jurus khas serangan tak terhindarkan dari Dunia Terbalik.' },
      { id: 'denyut_terbalik', name: 'Denyut Terbalik', type: 'Naga', power: 104, accuracy: 94, description: 'Gelombang energi naga gelap.' },
      { id: 'sayap_hantu', name: 'Sayap Gelap', type: 'Hantu', power: 92, accuracy: 96, description: 'Tebasan sayap bayangan berduri.' },
      { id: 'cakar_dimensi', name: 'Cakar Dimensi', type: 'Naga', power: 90, accuracy: 96, description: 'Sabetan cakar emas penghancur realitas.' },
    ],
  },
  pikachu: {
    id: 'pikachu',
    dexNumber: 24,
    name: 'Pikachu',
    types: ['Listrik'],
    spritePath: '/assets/aistudio/pikachu_759ceafd.png',
    spriteSize: 54,
    baseHp: 35,
    baseAtk: 55,
    baseDef: 45,
    baseSpd: 90,
    catchRate: 0.52,
    baseExpYield: 78,
    coinReward: 1,
    habitatArea: 'area_0',
    recommendedLevel: 25,
    description: 'Tikus listrik ceria yang lincah di padang rumput Desa Permulaan. Bahan utama Fusion & Let\'s Join!',
    moves: [
      { id: 'sengatan_cepat', name: 'Sengatan Kilat', type: 'Listrik', power: 58, accuracy: 100, description: 'Percikan listrik cepat dari pipi merahnya.' },
      { id: 'serangan_kilat_p', name: 'Serangan Cepat', type: 'Normal', power: 52, accuracy: 100, description: 'Terjangan kilat yang selalu mendahului lawan.' },
      { id: 'ekor_besi', name: 'Ekor Besi', type: 'Baja', power: 72, accuracy: 92, description: 'Hantaman ekor mengeras bagaikan logam baja.' },
      { id: 'petir_seratus', name: 'Petir 100.000 Volt', type: 'Listrik', power: 90, accuracy: 92, description: 'Jurus andalan pelepasan listrik tegangan tinggi.' },
    ],
  },
  meowth: {
    id: 'meowth',
    dexNumber: 25,
    name: 'Meowth',
    types: ['Normal'],
    spritePath: '/assets/aistudio/Mewth_893353ba.png',
    spriteSize: 54,
    baseHp: 40,
    baseAtk: 45,
    baseDef: 38,
    baseSpd: 90,
    catchRate: 0.54,
    baseExpYield: 76,
    coinReward: 1,
    habitatArea: 'area_0',
    recommendedLevel: 25,
    description: 'Kucing pemburu koin berkilau di Desa Permulaan. Bisa melakukan Fusion maupun memanggil sekutu Lv.50!',
    moves: [
      { id: 'cakaran_kilat', name: 'Cakaran Cepat', type: 'Normal', power: 54, accuracy: 100, description: 'Sabetan cakar tajam berkecepatan tinggi.' },
      { id: 'hari_gajian', name: 'Hari Gajian', type: 'Normal', power: 68, accuracy: 98, description: 'Lemparan koin emas khas Meowth ke arah lawan.' },
      { id: 'gigitan_gelap', name: 'Gigitan Bayangan', type: 'Hantu', power: 72, accuracy: 95, description: 'Serangan tipuan diam-diam dari bayangan.' },
      { id: 'cakar_logam_m', name: 'Cakar Baja', type: 'Baja', power: 76, accuracy: 95, description: 'Tebasan cakar logam mengilap.' },
    ],
  },
  double_pikachu: {
    id: 'double_pikachu',
    dexNumber: 201,
    name: 'Double Pikachu (2×)',
    types: ['Listrik'],
    spritePath: '/assets/aistudio/pikachu_759ceafd.png',
    spriteSize: 54,
    baseHp: 58,
    baseAtk: 60,
    baseDef: 48,
    baseSpd: 95,
    catchRate: 0,
    baseExpYield: 120,
    coinReward: 0,
    habitatArea: 'area_0',
    recommendedLevel: 50,
    summonOnly: true,
    isDuoSummon: true,
    description: 'Dua Pikachu kembar lincah yang terpanggil bersamaan via Let\'s Join (Lv. 50) dan menyerang 2× per giliran.',
    moves: [
      { id: 'sengatan_cepat', name: 'Sengatan Kilat', type: 'Listrik', power: 58, accuracy: 100, description: 'Percikan listrik cepat dari kedua Pikachu.' },
      { id: 'serangan_kilat_p', name: 'Serangan Cepat', type: 'Normal', power: 52, accuracy: 100, description: 'Terjangan kilat beruntun.' },
      { id: 'ekor_besi', name: 'Ekor Besi', type: 'Baja', power: 72, accuracy: 92, description: 'Hantaman ekor ganda sekuat logam baja.' },
      { id: 'petir_seratus', name: 'Petir 100.000 Volt', type: 'Listrik', power: 90, accuracy: 92, description: 'Pelepasan listrik tegangan tinggi beruntun.' },
    ],
  },
  double_meowth: {
    id: 'double_meowth',
    dexNumber: 202,
    name: 'Double Meowth (2×)',
    types: ['Normal'],
    spritePath: '/assets/aistudio/Mewth_893353ba.png',
    spriteSize: 54,
    baseHp: 62,
    baseAtk: 56,
    baseDef: 46,
    baseSpd: 95,
    catchRate: 0,
    baseExpYield: 120,
    coinReward: 0,
    habitatArea: 'area_0',
    recommendedLevel: 50,
    summonOnly: true,
    isDuoSummon: true,
    description: 'Dua Meowth pemburu koin yang terpanggil bersamaan via Let\'s Join (Lv. 50) dan menyerang 2× per giliran.',
    moves: [
      { id: 'cakaran_kilat', name: 'Cakaran Cepat', type: 'Normal', power: 54, accuracy: 100, description: 'Sabetan cakar tajam ganda.' },
      { id: 'hari_gajian', name: 'Hari Gajian', type: 'Normal', power: 68, accuracy: 98, description: 'Lemparan koin emas bertubi-tubi.' },
      { id: 'gigitan_gelap', name: 'Gigitan Bayangan', type: 'Hantu', power: 72, accuracy: 95, description: 'Serangan bayangan ganda.' },
      { id: 'cakar_logam_m', name: 'Cakar Baja', type: 'Baja', power: 76, accuracy: 95, description: 'Tebasan cakar logam kembar.' },
    ],
  },
  venusaur: {
    id: 'venusaur',
    dexNumber: 26,
    name: 'Venusaur',
    types: ['Rumput', 'Racun'],
    spritePath: '/assets/aistudio/venusaur_106d0040.png',
    spriteSize: 216,
    baseHp: 80,
    baseAtk: 100,
    baseDef: 100,
    baseSpd: 80,
    catchRate: 0.35,
    baseExpYield: 145,
    coinReward: 3,
    habitatArea: 'area_1',
    recommendedLevel: 35,
    description: 'Pokémon benih raksasa di taman tenggara Kota Pasar yang melepaskan aroma bunga dan serbuk racun.',
    moves: [
      { id: 'daun_silet', name: 'Daun Silet', type: 'Rumput', power: 65, accuracy: 98, description: 'Lemparan daun tajam berkecepatan tinggi.' },
      { id: 'bom_lumpur_v', name: 'Bom Lumpur', type: 'Racun', power: 86, accuracy: 95, description: 'Tembakan lumpur beracun pekat ke arah target.' },
      { id: 'cambuk_akar', name: 'Badai Kelopak', type: 'Rumput', power: 92, accuracy: 92, description: 'Pusaran kelopak bunga bertenaga alam.' },
      { id: 'gempa_tanah_v', name: 'Hentakan Akar', type: 'Tanah', power: 76, accuracy: 95, description: 'Guncangan akar besar dari bawah tanah.' },
    ],
  },
  charizard: {
    id: 'charizard',
    dexNumber: 27,
    name: 'Charizard',
    types: ['Api', 'Terbang'],
    spritePath: '/assets/aistudio/charizard_b6d5b8ee.png',
    spriteSize: 186,
    baseHp: 78,
    baseAtk: 109,
    baseDef: 85,
    baseSpd: 100,
    catchRate: 0.35,
    baseExpYield: 148,
    coinReward: 3,
    habitatArea: 'area_1',
    recommendedLevel: 35,
    description: 'Naga api bersayap tangguh di taman barat daya Kota Pasar yang semburan apinya mampu melelehkan batu.',
    moves: [
      { id: 'semprotan_api', name: 'Semburan Api', type: 'Api', power: 88, accuracy: 95, description: 'Lidah api panas yang menyelimuti lawan.' },
      { id: 'tebasan_sayap_c', name: 'Tebasan Udara', type: 'Terbang', power: 78, accuracy: 95, description: 'Kepakan sayap yang mengiris udara dengan tajam.' },
      { id: 'cakar_naga_c', name: 'Cakar Naga', type: 'Naga', power: 82, accuracy: 98, description: 'Sabetan cakar berenergi naga.' },
      { id: 'ledakan_api', name: 'Ledakan Api', type: 'Api', power: 104, accuracy: 88, description: 'Api berbentuk bintang raksasa berdaya hancur tinggi.' },
    ],
  },
  blastoise: {
    id: 'blastoise',
    dexNumber: 28,
    name: 'Blastoise',
    types: ['Air'],
    spritePath: '/assets/aistudio/blastoise_764045ff.png',
    spriteSize: 176,
    baseHp: 79,
    baseAtk: 85,
    baseDef: 105,
    baseSpd: 78,
    catchRate: 0.35,
    baseExpYield: 145,
    coinReward: 3,
    habitatArea: 'area_1',
    recommendedLevel: 35,
    description: 'Kura-kura lapis baja di taman timur laut Kota Pasar dengan meriam air ganda bertekanan tinggi di cangkangnya.',
    moves: [
      { id: 'pulsasi_air_b', name: 'Pulsasi Air', type: 'Air', power: 68, accuracy: 100, description: 'Cincin air bertekanan dari meriam cangkang.' },
      { id: 'meriam_hidro', name: 'Hidro Pompa', type: 'Air', power: 102, accuracy: 88, description: 'Semprotan air raksasa dari kedua meriam punggung.' },
      { id: 'sinar_beku_b', name: 'Sinar Es', type: 'Es', power: 82, accuracy: 95, description: 'Tembakan sinar dingin pembeku lawan.' },
      { id: 'meriam_kilat_b', name: 'Meriam Kilat', type: 'Baja', power: 80, accuracy: 96, description: 'Pancaran energi logam mengilap.' },
    ],
  },
  steelix: {
    id: 'steelix',
    dexNumber: 29,
    name: 'Steelix',
    types: ['Baja', 'Tanah'],
    spritePath: '/assets/aistudio/steelix_cd82cb87.png',
    spriteSize: 270,
    baseHp: 75,
    baseAtk: 85,
    baseDef: 150,
    baseSpd: 30,
    catchRate: 0.38,
    baseExpYield: 135,
    coinReward: 2,
    habitatArea: 'area_0',
    recommendedLevel: 30,
    description: 'Ular besi raksasa di timur laut Desa Permulaan yang tubuh logamnya lebih keras daripada berlian.',
    moves: [
      { id: 'ekor_besi_s', name: 'Ekor Besi', type: 'Baja', power: 86, accuracy: 90, description: 'Hantaman ekor logam berat penuh tenaga.' },
      { id: 'guncangan_tanah', name: 'Gempa Bumi', type: 'Tanah', power: 92, accuracy: 95, description: 'Guncangan keras yang meretakkan tanah sekitar.' },
      { id: 'taring_guntur_s', name: 'Taring Petir', type: 'Listrik', power: 70, accuracy: 95, description: 'Gigitan rahang besi bermuatan listrik.' },
      { id: 'nafas_naga_s', name: 'Nafas Naga', type: 'Naga', power: 68, accuracy: 100, description: 'Hembusan energi naga dari rahang baja.' },
    ],
  },
  arbok: {
    id: 'arbok',
    dexNumber: 30,
    name: 'Arbok',
    types: ['Racun'],
    spritePath: '/assets/aistudio/arbok_f1e38593.png',
    spriteSize: 189,
    baseHp: 60,
    baseAtk: 95,
    baseDef: 79,
    baseSpd: 80,
    catchRate: 0.48,
    baseExpYield: 105,
    coinReward: 2,
    habitatArea: 'area_0',
    recommendedLevel: 25,
    description: 'Ular kobra gesit di barat laut Desa Permulaan yang melumpuhkan mangsa dengan corak tudung menakutkan.',
    moves: [
      { id: 'taring_racun', name: 'Taring Racun', type: 'Racun', power: 62, accuracy: 98, description: 'Gigitan taring berbisa yang tajam.' },
      { id: 'tembakan_sampah', name: 'Serbuan Racun', type: 'Racun', power: 88, accuracy: 90, description: 'Semburan cairan racun bertekanan tinggi.' },
      { id: 'gigitan_gelap_a', name: 'Gigitan Gelap', type: 'Hantu', power: 70, accuracy: 96, description: 'Sergapan cepat dari bayangan.' },
      { id: 'gempa_lumpur', name: 'Bom Lumpur Tanah', type: 'Tanah', power: 68, accuracy: 95, description: 'Lontaran tanah liat keras ke lawan.' },
    ],
  },
  weezing: {
    id: 'weezing',
    dexNumber: 31,
    name: 'Weezing',
    types: ['Racun'],
    spritePath: '/assets/aistudio/weezing_2ea5a510.png',
    spriteSize: 135,
    baseHp: 65,
    baseAtk: 90,
    baseDef: 120,
    baseSpd: 60,
    catchRate: 0.46,
    baseExpYield: 108,
    coinReward: 2,
    habitatArea: 'area_0',
    recommendedLevel: 25,
    description: 'Pokémon gas kembar di utara Desa Permulaan yang melayang sambil menyebarkan kabut racun pekat.',
    moves: [
      { id: 'asap_racun', name: 'Kabut Asam', type: 'Racun', power: 60, accuracy: 100, description: 'Hembusan asap beracun yang menyelimuti target.' },
      { id: 'gelombang_lumpur', name: 'Gelombang Lumpur', type: 'Racun', power: 86, accuracy: 94, description: 'Ledakan gelombang lumpur beracun ke sekitar.' },
      { id: 'semburan_api_w', name: 'Semburan Bara', type: 'Api', power: 78, accuracy: 94, description: 'Ledakan gas panas membara ke arah lawan.' },
      { id: 'bola_bayangan_w', name: 'Bola Bayangan', type: 'Hantu', power: 74, accuracy: 96, description: 'Gumpalan asap gelap penuh energi misterius.' },
    ],
  },
  starmie: {
    id: 'starmie',
    dexNumber: 32,
    name: 'Starmie',
    types: ['Air', 'Psikis'],
    spritePath: '/assets/aistudio/starmie_4e9cebb6.png',
    spriteSize: 125,
    baseHp: 60,
    baseAtk: 100,
    baseDef: 85,
    baseSpd: 115,
    catchRate: 0.42,
    baseExpYield: 125,
    coinReward: 2,
    habitatArea: 'area_0',
    recommendedLevel: 30,
    description: 'Bintang misterius di barat daya Desa Permulaan yang inti permata merahnya memancarkan gelombang kosmik.',
    moves: [
      { id: 'selancar_air', name: 'Ombak Bintang', type: 'Air', power: 82, accuracy: 96, description: 'Terjangan gelombang air berkecepatan tinggi.' },
      { id: 'psikokinesis_s', name: 'Psikokinesis', type: 'Psikis', power: 86, accuracy: 95, description: 'Pancaran energi psikis dari inti permata merah.' },
      { id: 'petir_kilau', name: 'Sinar Petir', type: 'Listrik', power: 80, accuracy: 95, description: 'Sengatan listrik fokus menuju target.' },
      { id: 'sinar_es_s', name: 'Sinar Es', type: 'Es', power: 78, accuracy: 96, description: 'Laser es berkecepatan kilat.' },
    ],
  },
  gardevoir: {
    id: 'gardevoir',
    dexNumber: 33,
    name: 'Gardevoir',
    types: ['Psikis', 'Normal'],
    spritePath: '/assets/aistudio/gardevoir_a9540ba0.png',
    spriteSize: 125,
    baseHp: 68,
    baseAtk: 125,
    baseDef: 85,
    baseSpd: 80,
    catchRate: 0.35,
    baseExpYield: 233,
    coinReward: 3,
    habitatArea: 'area_1b',
    recommendedLevel: 45,
    description: 'Pokémon pelindung yang anggun di Kota Metropolitan, sanggup memanipulasi dimensi psikis demi menjaga pelatihnya.',
    moves: [
      { id: 'psikokinesis_g', name: 'Psikokinesis', type: 'Psikis', power: 90, accuracy: 100, description: 'Gelombang kekuatan pikiran dahsyat yang menghantam lawan.' },
      { id: 'kilau_bulan', name: 'Kilau Bulan', type: 'Normal', power: 85, accuracy: 100, description: 'Pancaran cahaya magis yang mempesona.' },
      { id: 'bola_bayangan_g', name: 'Bola Bayangan', type: 'Hantu', power: 80, accuracy: 100, description: 'Gumpalan kegelapan penuh energi misterius.' },
      { id: 'aura_penyembuh', name: 'Denyut Psikis', type: 'Psikis', power: 75, accuracy: 100, description: 'Tembakan pulsa psikis berfrekuensi tinggi.' },
    ],
  },
  gallade: {
    id: 'gallade',
    dexNumber: 34,
    name: 'Gallade',
    types: ['Psikis', 'Baja'],
    spritePath: '/assets/aistudio/gallade_520dff2f.png',
    spriteSize: 125,
    baseHp: 68,
    baseAtk: 125,
    baseDef: 95,
    baseSpd: 80,
    catchRate: 0.35,
    baseExpYield: 233,
    coinReward: 3,
    habitatArea: 'area_1b',
    recommendedLevel: 45,
    description: 'Pendekar pedang bersikap kesatria di Kota Metropolitan, bilah sikunya tajam bagai pedang baja yang menebas secepat kilat.',
    moves: [
      { id: 'tebasan_baja', name: 'Bilah Pedang Baja', type: 'Baja', power: 90, accuracy: 95, description: 'Tebasan siku berkilat baja yang membelah pertahanan musuh.' },
      { id: 'pisau_psikis', name: 'Pisau Psikis', type: 'Psikis', power: 85, accuracy: 100, description: 'Tebasan bilah energi pikiran yang menusuk telak.' },
      { id: 'tinju_kilat', name: 'Pukulan Petir', type: 'Listrik', power: 75, accuracy: 100, description: 'Pukulan tinju bertegangan listrik tinggi.' },
      { id: 'tebasan_malam', name: 'Tebasan Bayangan', type: 'Hantu', power: 80, accuracy: 100, description: 'Sabetan bilah bayangan tajam dalam kegelapan.' },
    ],
  },
  zygarde: {
    id: 'zygarde',
    dexNumber: 35,
    name: 'Zygarde 10%',
    types: ['Tanah', 'Naga'],
    spritePath: '/assets/aistudio/zygarde_1921a4fe.png',
    spriteSize: 115,
    baseHp: 75,
    baseAtk: 105,
    baseDef: 85,
    baseSpd: 115,
    catchRate: 0.25,
    baseExpYield: 245,
    coinReward: 3,
    habitatArea: 'area_2a',
    recommendedLevel: 55,
    description: 'Wujud anjing penjaga ekosistem di Lembah Air Terjun. Taring dan cakarnya memancarkan energi inti sel penjaga alam.',
    moves: [
      { id: 'gelombang_tanah', name: 'Gelombang Tanah Inti', type: 'Tanah', power: 90, accuracy: 100, description: 'Getaran gelombang tanah yang meretakkan pijakan musuh.' },
      { id: 'taring_naga', name: 'Gigitan Taring Naga', type: 'Naga', power: 85, accuracy: 95, description: 'Gigitan taring berbalut aura naga hijau menyala.' },
      { id: 'seribu_gelombang', name: 'Seribu Gelombang', type: 'Tanah', power: 90, accuracy: 100, description: 'Gelombang geologis sel bumi yang mengunci pergerakan musuh.' },
      { id: 'naga_purba', name: 'Pulsasi Naga', type: 'Naga', power: 85, accuracy: 100, description: 'Semburan energi naga purba berkekuatan tinggi.' },
    ],
  },
  terapagos: {
    id: 'terapagos',
    dexNumber: 36,
    name: 'Terapagos',
    types: ['Normal', 'Psikis'],
    spritePath: '/assets/aistudio/terapagos_bb3c2dc3.png',
    spriteSize: 115,
    baseHp: 95,
    baseAtk: 95,
    baseDef: 110,
    baseSpd: 85,
    catchRate: 0.22,
    baseExpYield: 260,
    coinReward: 4,
    habitatArea: 'area_2b',
    recommendedLevel: 60,
    description: 'Kura-kura purba legendaris di Desa Dataran Tinggi. Tempurungnya berkilau bagai kristal Terastal bercahaya prisma.',
    moves: [
      { id: 'bintang_terastal', name: 'Bintang Terastal', type: 'Normal', power: 95, accuracy: 100, description: 'Tembakan pancaran kristal prisma murni berkilau intan.' },
      { id: 'prisma_psikis', name: 'Prisma Psikis', type: 'Psikis', power: 85, accuracy: 100, description: 'Cahaya pikiran yang dibiaskan oleh cangkang kristal permata.' },
      { id: 'perisai_kristal', name: 'Hantaman Permata', type: 'Tanah', power: 80, accuracy: 100, description: 'Gumpalan batu permata padat yang menghantam target.' },
      { id: 'sinar_kuno', name: 'Pancaran Kuno', type: 'Normal', power: 80, accuracy: 100, description: 'Sinar kosmik kuno dari era purba Terastal.' },
    ],
  },
  golisopod: {
    id: 'golisopod',
    dexNumber: 37,
    name: 'Golisopod',
    types: ['Serangga', 'Air'],
    spritePath: '/assets/aistudio/golisopod_f4d7c839.png',
    spriteSize: 130,
    baseHp: 75,
    baseAtk: 125,
    baseDef: 140,
    baseSpd: 55,
    catchRate: 0.30,
    baseExpYield: 239,
    coinReward: 3,
    habitatArea: 'area_3',
    recommendedLevel: 70,
    description: 'Predator bertubuh zirah kokoh di Pantai & Pelabuhan Area 3A. Cakar tajamnya mampu merobek baja dan menahan terjangan ombak badai.',
    moves: [
      { id: 'cakar_pertama', name: 'Sergapan Cakar Kilat', type: 'Serangga', power: 90, accuracy: 100, description: 'Serbuan cakar mendadak berdaya rusak tinggi.' },
      { id: 'air_terjun', name: 'Meriam Air Terjun', type: 'Air', power: 85, accuracy: 100, description: 'Benturan semburan air pasang laut berkekuatan besar.' },
      { id: 'gunting_serangga', name: 'Gunting Serangga', type: 'Serangga', power: 80, accuracy: 100, description: 'Jepitan cakar zirah ganda yang mengoyak pertahanan.' },
      { id: 'pukulan_baja_g', name: 'Cakar Penghancur Baja', type: 'Baja', power: 80, accuracy: 95, description: 'Pukulan zirah cakar seberat jangkar kapal.' },
    ],
  },
  nihilego: {
    id: 'nihilego',
    dexNumber: 38,
    name: 'Nihilego',
    types: ['Racun', 'Tanah'],
    spritePath: '/assets/aistudio/nihilego_0d294ba9.png',
    spriteSize: 125,
    baseHp: 109,
    baseAtk: 127,
    baseDef: 85,
    baseSpd: 103,
    catchRate: 0.20,
    baseExpYield: 257,
    coinReward: 4,
    habitatArea: 'area_3b',
    recommendedLevel: 78,
    description: 'Ultra Beast ubur-ubur kaca parasit dari dimensi lain di Benteng Dimensi Sinnoh. Tubuhnya mengalirkan racun neurotoksin berbahaya.',
    moves: [
      { id: 'bisa_parasit', name: 'Bisa Neurotoksin', type: 'Racun', power: 90, accuracy: 100, description: 'Semprotan racun parasit yang melumpuhkan syaraf musuh.' },
      { id: 'serpihan_kaca', name: 'Ledakan Debu Batu', type: 'Tanah', power: 85, accuracy: 95, description: 'Hamburan serpihan kaca kristal dan batu tanah tajam.' },
      { id: 'bom_lumpur_asam', name: 'Bom Lumpur Asam', type: 'Racun', power: 85, accuracy: 100, description: 'Gumpalan racun pekat berdaya larut tinggi.' },
      { id: 'kilau_hantu', name: 'Sentuhan Hantu Parasit', type: 'Hantu', power: 80, accuracy: 100, description: 'Rambatan energi bayangan gaib dari tentakel kaca.' },
    ],
  },
  miraidon: {
    id: 'miraidon',
    dexNumber: 39,
    name: 'Miraidon',
    types: ['Listrik', 'Naga'],
    spritePath: '/assets/aistudio/miraidon_8587d2dd.png',
    spriteSize: 135,
    baseHp: 100,
    baseAtk: 135,
    baseDef: 105,
    baseSpd: 135,
    catchRate: 0.15,
    baseExpYield: 335,
    coinReward: 5,
    habitatArea: 'area_3b',
    recommendedLevel: 80,
    isBoss: true,
    description: 'Naga masa depan berkekuatan jet plasma di Benteng Dimensi Sinnoh. Menghasilkan badai listrik hadron berdaya jelajah tinggi.',
    moves: [
      { id: 'plasma_hadron', name: 'Mesin Plasma Hadron', type: 'Listrik', power: 100, accuracy: 100, description: 'Tembakan pancaran plasma listrik bermuatan hadron masa depan.' },
      { id: 'denyut_naga_f', name: 'Denyut Naga Futuristik', type: 'Naga', power: 90, accuracy: 100, description: 'Gelombang sonik naga berfrekuensi tinggi.' },
      { id: 'sambaran_petir_m', name: 'Petir Halilintar Super', type: 'Listrik', power: 95, accuracy: 95, description: 'Sambaran kilat halilintar berdaya jutaan volt.' },
      { id: 'ekor_naga_plasma', name: 'Ekor Naga Plasma', type: 'Naga', power: 85, accuracy: 100, description: 'Sapuan ekor bersinar energi jet plasma ungu neon.' },
    ],
  },
  mega_mewtwo_x: {
    id: 'mega_mewtwo_x',
    dexNumber: 203,
    name: 'Mega Mewtwo X',
    types: ['Psikis', 'Baja'],
    spritePath: '/assets/aistudio/mega_mewtwo_x_1bbe2d29.png',
    spriteSize: 136,
    baseHp: 106,
    baseAtk: 190,
    baseDef: 100,
    baseSpd: 130,
    catchRate: 0,
    baseExpYield: 360,
    coinReward: 12,
    habitatArea: 'area_4a',
    recommendedLevel: 85,
    isBoss: true,
    summonOnly: true,
    uncatchable: true,
    description: 'Wujud Mega Mewtwo X berdaya fisik luar biasa yang menjaga Stadion Markas Tim Rocket. Tidak dapat ditangkap.',
    moves: [
      { id: 'psikotebas_x', name: 'Psikotebas X', type: 'Psikis', power: 112, accuracy: 96, description: 'Bilah energi psikis jarak dekat berdaya hancur ekstrem.' },
      { id: 'tinju_baja_x', name: 'Pukulan Baja Aura', type: 'Baja', power: 104, accuracy: 95, description: 'Hantaman tinju bermuatan baja dan aura tempur.' },
      { id: 'psikostrike_x', name: 'Psikostrike', type: 'Psikis', power: 116, accuracy: 92, description: 'Gelombang kejut telekinetik yang menghancurkan pertahanan.' },
      { id: 'bola_bayangan_x', name: 'Bola Bayangan', type: 'Hantu', power: 90, accuracy: 95, description: 'Proyektil kegelapan penuh energi psikis.' },
    ],
  },
  mega_mewtwo_y: {
    id: 'mega_mewtwo_y',
    dexNumber: 204,
    name: 'Mega Mewtwo Y',
    types: ['Psikis'],
    spritePath: '/assets/aistudio/mega_mewtwo_y_152e53b1.png',
    spriteSize: 136,
    baseHp: 106,
    baseAtk: 194,
    baseDef: 75,
    baseSpd: 140,
    catchRate: 0,
    baseExpYield: 360,
    coinReward: 12,
    habitatArea: 'area_4a',
    recommendedLevel: 85,
    isBoss: true,
    summonOnly: true,
    uncatchable: true,
    description: 'Wujud Mega Mewtwo Y dengan kekuatan psikis murni tertinggi yang menjaga Stadion Markas Tim Rocket. Tidak dapat ditangkap.',
    moves: [
      { id: 'bola_aura_y', name: 'Bola Aura Y', type: 'Psikis', power: 102, accuracy: 100, description: 'Bola energi psikis super padat yang tak pernah meleset.' },
      { id: 'psikostrike_y', name: 'Psikostrike', type: 'Psikis', power: 118, accuracy: 92, description: 'Ledakan gelombang pikiran berintensitas tertinggi.' },
      { id: 'kilau_kosmik_y', name: 'Kilau Kosmik', type: 'Psikis', power: 96, accuracy: 96, description: 'Pancaran sinar psikis berkecepatan cahaya.' },
      { id: 'bola_bayangan_y', name: 'Bola Bayangan', type: 'Hantu', power: 92, accuracy: 96, description: 'Gumpalan bayangan gelap yang meledak hebat.' },
    ],
  },
  arbzeewing: {
    id: 'arbzeewing',
    dexNumber: 205,
    name: 'Arbzeewing',
    types: ['Racun', 'Terbang'],
    spritePath: '/assets/aistudio/arbzeewing_3a29ccea.png',
    spriteSize: 132,
    baseHp: 94,
    baseAtk: 134,
    baseDef: 128,
    baseSpd: 104,
    catchRate: 0,
    baseExpYield: 315,
    coinReward: 10,
    habitatArea: 'area_4a',
    recommendedLevel: 85,
    isBoss: true,
    summonOnly: true,
    uncatchable: true,
    description: 'Eksperimen fusion Tim Rocket dari Arbok dan Weezing yang menjaga halaman Stadion Besar. Tidak dapat ditangkap.',
    moves: [
      { id: 'fus_taring_gas', name: 'Taring Gas Beracun', type: 'Racun', power: 88, accuracy: 96, description: 'Gigitan taring kobra berbalut gas asam.' },
      { id: 'fus_kabut_kobra', name: 'Kabut Tudung Kobra', type: 'Racun', power: 92, accuracy: 94, description: 'Semburan asap pekat penurun pertahanan.' },
      { id: 'fus_baja_udara', name: 'Sayap Asam', type: 'Terbang', power: 84, accuracy: 95, description: 'Sabetan angin beracun.' },
      { id: 'fus_nova_arbzeewing', name: 'Nova Arbzeewing', type: 'Racun', power: 114, accuracy: 92, description: 'Ledakan gas racun pamungkas Arbzeewing.' },
    ],
  },
};

export const POKEMON_LIST = Object.values(POKEMON_SPECIES)
  .filter((sp) => !sp.summonOnly)
  .sort((a, b) => a.dexNumber - b.dexNumber);

const MEGA_ELIGIBLE_SPECIES = ['mewtwo', 'rayquaza', 'groudon', 'kyogre'] as const;

export function canMegaEvolve(speciesId: string): boolean {
  return (MEGA_ELIGIBLE_SPECIES as readonly string[]).includes(speciesId);
}

export const FUSION_FORMS: Record<FusionFormId, FusionFormDef> = {
  arbzeewing: {
    id: 'arbzeewing',
    name: 'Arbzeewing',
    types: ['Racun', 'Terbang'],
    spritePath: '/assets/aistudio/arbzeewing_3a29ccea.png',
    requiredSpeciesIds: ['arbok', 'weezing'],
    statMultiplier: 1.4,
    description: 'Fusion Arbok dan Weezing yang memadukan taring racun kobra dan gas beracun mematikan.',
    moves: [
      { id: 'fus_taring_gas', name: 'Taring Gas Beracun', type: 'Racun', power: 84, accuracy: 96, description: 'Gigitan taring kobra berbalut gas asam.' },
      { id: 'fus_kabut_kobra', name: 'Kabut Tudung Kobra', type: 'Racun', power: 88, accuracy: 94, description: 'Semburan asap pekat penurun pertahanan.' },
      { id: 'fus_baja_udara', name: 'Sayap Asam', type: 'Terbang', power: 80, accuracy: 95, description: 'Sabetan angin beracun.' },
      { id: 'fus_nova_arbzeewing', name: 'Nova Arbzeewing', type: 'Racun', power: 110, accuracy: 92, description: 'Ledakan gas racun pamungkas Arbzeewing.' },
    ],
  },
  starnix: {
    id: 'starnix',
    name: 'Starnix',
    types: ['Air', 'Racun'],
    spritePath: '/assets/aistudio/starnix_7f7a1a4d.png',
    requiredSpeciesIds: ['starmie', 'arbok'],
    statMultiplier: 1.45,
    description: 'Fusion Starmie dan Arbok yang memadukan permata kosmik air dan bisa kobra mematikan.',
    moves: [
      { id: 'fus_bintang_batu', name: 'Bintang Permata Batu', type: 'Tanah', power: 86, accuracy: 95, description: 'Hantaman batu permata berenergi kosmik.' },
      { id: 'fus_hidro_batu', name: 'Meriam Hidro Batu', type: 'Air', power: 92, accuracy: 92, description: 'Semprotan air bertekanan dari rongga batu.' },
      { id: 'fus_guncangan_kosmik', name: 'Gempa Kosmik', type: 'Tanah', power: 90, accuracy: 94, description: 'Guncangan seismik berpadu gelombang psikis.' },
      { id: 'fus_pulsasi_starnix', name: 'Pulsasi Starnix', type: 'Air', power: 112, accuracy: 90, description: 'Gelombang air permata pamungkas Starnix.' },
    ],
  },
  blachasaur: {
    id: 'blachasaur',
    name: 'Blachasaur',
    types: ['Api', 'Air', 'Rumput'],
    spritePath: '/assets/aistudio/blachasaur_8b266f52.png',
    requiredSpeciesIds: ['charizard', 'blastoise', 'venusaur'],
    statMultiplier: 1.65,
    description: 'Fusion Ultimate tiga starter legendaris (Charizard + Blastoise + Venusaur) bersenjata lengkap.',
    moves: [
      { id: 'fus_tri_elemen', name: 'Tri Semburan Elemen', type: 'Api', power: 100, accuracy: 95, description: 'Kombinasi api, air, dan daun tajam sekaligus.' },
      { id: 'fus_meriam_naga', name: 'Meriam Naga Kelopak', type: 'Air', power: 105, accuracy: 92, description: 'Tembakan air bertekanan tinggi dari meriam punggung.' },
      { id: 'fus_badai_bunga_api', name: 'Badai Magma Bunga', type: 'Rumput', power: 108, accuracy: 90, description: 'Pusaran kelopak daun bernyala magma.' },
      { id: 'fus_ultimate_blachasaur', name: 'Ultimate Blachasaur', type: 'Api', power: 130, accuracy: 88, description: 'Jurus pamungkas maha dahsyat dari tiga raja elemen.' },
    ],
  },
  pikamew: {
    id: 'pikamew',
    name: 'Pikamew',
    types: ['Listrik', 'Psikis'],
    spritePath: '/assets/aistudio/pikamew_f5f18366.png',
    requiredSpeciesIds: ['pikachu', 'mew'],
    statMultiplier: 1.45,
    description: 'Gabungan energi listrik Pikachu dan aura leluhur Origin Mew.',
    moves: [
      { id: 'fus_volt_psikis', name: 'Volt Psikis', type: 'Listrik', power: 88, accuracy: 98, description: 'Ledakan petir terarah oleh energi telekinetik.' },
      { id: 'fus_sinar_ekor', name: 'Sinar Ekor Asal', type: 'Psikis', power: 96, accuracy: 94, description: 'Gelombang psikis bercahaya kuning keemasan.' },
      { id: 'fus_baja_kilat', name: 'Ekor Kosmik', type: 'Baja', power: 82, accuracy: 96, description: 'Sabetan ekor logam berlapis aura bintang.' },
      { id: 'fus_nova_pikamew', name: 'Nova Pikamew', type: 'Listrik', power: 112, accuracy: 92, description: 'Jurus pamungkas perpaduan petir & psikis murni.' },
    ],
  },
  pikamewth: {
    id: 'pikamewth',
    name: 'Pikamewth',
    types: ['Listrik', 'Normal'],
    spritePath: '/assets/aistudio/meothchu_088739a6.png',
    requiredSpeciesIds: ['pikachu', 'meowth'],
    statMultiplier: 1.4,
    description: 'Kombinasi kelincahan Pikachu dan jurus koin emas Meowth.',
    moves: [
      { id: 'fus_koin_petir', name: 'Koin Halilintar', type: 'Listrik', power: 86, accuracy: 98, description: 'Hujan koin bermuatan listrik tegangan tinggi.' },
      { id: 'fus_cakar_volt', name: 'Cakar Volt', type: 'Normal', power: 84, accuracy: 98, description: 'Serbuan cakar ganda secepat kilat.' },
      { id: 'fus_baja_emas', name: 'Tebasan Emas', type: 'Baja', power: 82, accuracy: 95, description: 'Gabungan Ekor Besi dan cakar tajam.' },
      { id: 'fus_badai_gajian', name: 'Badai Hari Gajian', type: 'Listrik', power: 108, accuracy: 92, description: 'Ledakan petir koin emas khas Pikamewth.' },
    ],
  },
  mewmeoth: {
    id: 'mewmeoth',
    name: 'Mewmeoth',
    types: ['Psikis', 'Normal'],
    spritePath: '/assets/aistudio/memeowth_dc21a341.png',
    requiredSpeciesIds: ['meowth', 'mew'],
    statMultiplier: 1.45,
    description: 'Perpaduan misterius antara Meowth dan kecerdasan kosmik Origin Mew.',
    moves: [
      { id: 'fus_cakar_asal', name: 'Cakar Asal', type: 'Psikis', power: 88, accuracy: 98, description: 'Cakaran energi psikis yang menembus pertahanan.' },
      { id: 'fus_koin_bintang', name: 'Koin Bintang', type: 'Normal', power: 86, accuracy: 98, description: 'Proyektil koin berkilau berenergi kosmik.' },
      { id: 'fus_bayangan_psikis', name: 'Bayangan Psikis', type: 'Hantu', power: 88, accuracy: 95, description: 'Serangan bayangan penuh kekuatan pikiran.' },
      { id: 'fus_pulsasi_mewmeoth', name: 'Pulsasi Mewmeoth', type: 'Psikis', power: 112, accuracy: 92, description: 'Gelombang kejut pamungkas Mewmeoth.' },
    ],
  },
  macevi: {
    id: 'macevi',
    name: 'Macevi',
    types: ['Psikis', 'Api'],
    spritePath: '/assets/aistudio/macevi_e940c5d5.png',
    requiredSpeciesIds: ['celebi', 'victini', 'manaphy'],
    statMultiplier: 1.6,
    description:
      'Fusion Tiga Mythical (Celebi + Victini + Manaphy) yang memadukan energi hutan waktu, api kemenangan, dan permata samudra.',
    moves: [
      { id: 'fus_sinar_rimba', name: 'Sinar Rimba Abadi', type: 'Rumput', power: 95, accuracy: 98, description: 'Gelombang cahaya daun suci penembus pertahanan.' },
      { id: 'fus_api_kemenangan', name: 'Api Kemenangan V', type: 'Api', power: 105, accuracy: 95, description: 'Ledakan bara V emas penuh semangat Victini.' },
      { id: 'fus_ombak_permata', name: 'Ombak Permata Laut', type: 'Air', power: 98, accuracy: 96, description: 'Pasang surut samudra berkilau dari inti Manaphy.' },
      { id: 'fus_trinitas_macevi', name: 'Trinitas Macevi', type: 'Psikis', power: 125, accuracy: 92, description: 'Jurus pamungkas harmoni tiga penjaga elemen.' },
    ],
  },
};

export const FUSION_FORM_LIST: FusionFormDef[] = Object.values(FUSION_FORMS);

export function matchFusionRecipes(selectedPokemon: PokemonInstance[]): FusionFormDef[] {
  if (selectedPokemon.length < 2 || selectedPokemon.length > 5) return [];
  const selectedSpecies = new Set(selectedPokemon.map((p) => p.speciesId));
  return FUSION_FORM_LIST.filter((form) =>
    form.requiredSpeciesIds.every((reqId) => selectedSpecies.has(reqId))
  ).sort((a, b) => b.requiredSpeciesIds.length - a.requiredSpeciesIds.length);
}

export function createFusionPokemonInstance(
  form: FusionFormDef,
  ingredients: PokemonInstance[]
): PokemonInstance {
  const count = Math.max(2, ingredients.length);
  const maxLv = Math.max(...ingredients.map((p) => p.level));
  const sumHp = ingredients.reduce((s, p) => s + p.maxHp, 0);
  const sumAtk = ingredients.reduce((s, p) => s + p.atk, 0);
  const sumDef = ingredients.reduce((s, p) => s + p.def, 0);
  const sumSpd = ingredients.reduce((s, p) => s + p.spd, 0);

  // Formula: 2 pokemon = (0.5 * sum) * 1.25; 3 pokemon = (0.33 * sum) * 1.25; N pokemon = (1/N * sum) * 1.25 * statMultiplier
  const baseCoef = count === 2 ? 0.5 : count === 3 ? 0.33 : (1 / count);
  const mult = baseCoef * 1.25 * (form.statMultiplier || 1.3);

  const maxHp = Math.max(90, Math.round(sumHp * mult));
  return {
    uid: `fusion_${form.id}_${Date.now()}`,
    speciesId: form.id,
    level: clampPokemonLevel(maxLv),
    hp: maxHp,
    maxHp,
    atk: Math.round(sumAtk * mult),
    def: Math.round(sumDef * mult),
    spd: Math.round(sumSpd * mult),
    exp: 0,
    nextExp: 100,
  };
}

const DEFAULT_LETS_JOIN_ROSTER = [
  'lugia',
  'ho_oh',
  'rayquaza',
  'kyogre',
  'groudon',
  'dialga',
  'palkia',
  'giratina',
  'mewtwo',
  'double_pikachu',
  'double_meowth',
];

export const LETS_JOIN_REQUIRED_BERRY: Record<string, string> = {
  kyogre: 'cyanmax',
  dialga: 'cyanmax',
  mewtwo: 'cyanmax',
  ho_oh: 'magenmax',
  palkia: 'magenmax',
  groudon: 'magenmax',
  rayquaza: 'yellowmax',
  double_pikachu: 'yellowmax',
  double_meowth: 'yellowmax',
  lugia: 'blawhitemax',
  giratina: 'blawhitemax',
};

export function consumeMaxBerries(
  bagBerries: Record<string, number>,
  berryId: string,
  count: number
): Record<string, number> {
  return {
    ...bagBerries,
    [berryId]: Math.max(0, (bagBerries[berryId] || 0) - count),
  };
}

export function getLetsJoinCandidates(speciesId: string): string[] {
  return DEFAULT_LETS_JOIN_ROSTER.filter((id) => id !== speciesId);
}

export const BERRIES: BerryDef[] = [
  // 8 Berry Resmi Pokémon (Distribusi: Semi=2, Panas=3, Gugur=2, Salju/Dingin=1)
  {
    id: 'cheri',
    name: 'Cheri Berry',
    category: 'musiman',
    preferredSeason: 'semi',
    seedPrice: 12,
    berryBuyPrice: 24,
    berrySellPrice: 12,
    growthMinutes: 90,
    healAmount: 45,
    color: '#DC2626',
    description: 'Berry merah cerah musim Semi yang memulihkan 45 HP.',
  },
  {
    id: 'chesto',
    name: 'Chesto Berry',
    category: 'musiman',
    preferredSeason: 'semi',
    seedPrice: 15,
    berryBuyPrice: 30,
    berrySellPrice: 15,
    growthMinutes: 100,
    healAmount: 60,
    color: '#2563EB',
    description: 'Berry biru segar musim Semi yang memulihkan 60 HP.',
  },
  {
    id: 'pecha',
    name: 'Pecha Berry',
    category: 'musiman',
    preferredSeason: 'panas',
    seedPrice: 15,
    berryBuyPrice: 30,
    berrySellPrice: 15,
    growthMinutes: 110,
    healAmount: 80,
    color: '#EC4899',
    description: 'Berry merah muda manis musim Panas yang memulihkan 80 HP.',
  },
  {
    id: 'rawst',
    name: 'Rawst Berry',
    category: 'musiman',
    preferredSeason: 'panas',
    seedPrice: 18,
    berryBuyPrice: 36,
    berrySellPrice: 18,
    growthMinutes: 120,
    healAmount: 110,
    color: '#10B981',
    description: 'Berry hijau berenergi musim Panas yang memulihkan 110 HP.',
  },
  {
    id: 'aspear',
    name: 'Aspear Berry',
    category: 'musiman',
    preferredSeason: 'panas',
    seedPrice: 20,
    berryBuyPrice: 40,
    berrySellPrice: 20,
    growthMinutes: 130,
    healAmount: 140,
    color: '#F59E0B',
    description: 'Berry pir emas musim Panas yang memulihkan 140 HP.',
  },
  {
    id: 'oran',
    name: 'Oran Berry',
    category: 'musiman',
    preferredSeason: 'gugur',
    seedPrice: 22,
    berryBuyPrice: 44,
    berrySellPrice: 22,
    growthMinutes: 140,
    healAmount: 175,
    color: '#06B6D4',
    description: 'Berry biru tua musim Gugur yang memulihkan 175 HP.',
  },
  {
    id: 'sitrus',
    name: 'Sitrus Berry',
    category: 'musiman',
    preferredSeason: 'gugur',
    seedPrice: 25,
    berryBuyPrice: 50,
    berrySellPrice: 25,
    growthMinutes: 155,
    healAmount: 220,
    color: '#EAB308',
    description: 'Berry jeruk premium musim Gugur yang memulihkan 220 HP.',
  },
  {
    id: 'leppa',
    name: 'Leppa Berry',
    category: 'musiman',
    preferredSeason: 'salju',
    seedPrice: 30,
    berryBuyPrice: 60,
    berrySellPrice: 30,
    growthMinutes: 180,
    healAmount: 300,
    color: '#EA580C',
    description: 'Berry hangat penengah cuaca musim Salju (Dingin) yang memulihkan 300 HP.',
  },
  // 4 Berry Max Spesial (Syarat Let's Join ! · Semua Musim · Tumbuh 5 Hari)
  {
    id: 'cyanmax',
    name: 'Cyanmax Berry',
    category: 'spesial',
    seedPrice: 75,
    berryBuyPrice: 0,
    berrySellPrice: 90,
    growthMinutes: 7200,
    healAmount: 0,
    summonOnly: true,
    color: '#06B6D4',
    description:
      "Berry Max berkilau biru sian (tumbuh 5 hari, semua musim). Syarat Let's Join ! (4/7/10×) untuk memanggil Mewtwo, Kyogre, atau Dialga Lv. 50.",
  },
  {
    id: 'magenmax',
    name: 'Magenmax Berry',
    category: 'spesial',
    seedPrice: 75,
    berryBuyPrice: 0,
    berrySellPrice: 90,
    growthMinutes: 7200,
    healAmount: 0,
    summonOnly: true,
    color: '#D946EF',
    description:
      "Berry Max energi magenta (tumbuh 5 hari, semua musim). Syarat Let's Join ! (4/7/10×) untuk memanggil Groudon, Ho-Oh, atau Palkia Lv. 50.",
  },
  {
    id: 'yellowmax',
    name: 'Yellowmax Berry',
    category: 'spesial',
    seedPrice: 75,
    berryBuyPrice: 0,
    berrySellPrice: 90,
    growthMinutes: 7200,
    healAmount: 0,
    summonOnly: true,
    color: '#EAB308',
    description:
      "Berry Max cahaya kuning emas (tumbuh 5 hari, semua musim). Syarat Let's Join ! (4/7/10×) untuk memanggil Rayquaza, Double Pikachu, atau Double Meowth Lv. 50.",
  },
  {
    id: 'blawhitemax',
    name: 'Blawhitemax Berry',
    category: 'spesial',
    seedPrice: 75,
    berryBuyPrice: 0,
    berrySellPrice: 90,
    growthMinutes: 7200,
    healAmount: 0,
    summonOnly: true,
    color: '#1E293B',
    dualColor: '#F8FAFC',
    description:
      "Berry Max kontras hitam-putih (tumbuh 5 hari, semua musim). Syarat Let's Join ! (4/7/10×) untuk memanggil Lugia atau Giratina Lv. 50.",
  },
];

export const BERRY_MAP: Record<string, BerryDef> = Object.fromEntries(
  BERRIES.map((b) => [b.id, b])
);

export const POKE_BALLS: Record<BallId, BallDef> = {
  poke_ball: {
    id: 'poke_ball',
    name: 'Poké Ball',
    buyPrice: 100,
    sellPrice: 50,
    multiplier: 1.0,
    catchThreshold: 0.10,
    color: '#DC2626',
    trimColor: '#FFFFFF',
    description: 'Bola standar. 100% pasti tangkap saat HP musuh 10% ke bawah.',
  },
  ultra_ball: {
    id: 'ultra_ball',
    name: 'Ultra Ball',
    buyPrice: 500,
    sellPrice: 250,
    multiplier: 2.2,
    catchThreshold: 0.25,
    color: '#2563EB',
    trimColor: '#FACC15',
    description: 'Bola canggih. 100% pasti tangkap saat HP musuh 25% ke bawah.',
  },
  master_ball: {
    id: 'master_ball',
    name: 'Master Ball',
    buyPrice: 2500,
    sellPrice: 1250,
    multiplier: 5.0,
    catchThreshold: 0.50,
    color: '#7C3AED',
    trimColor: '#38BDF8',
    description: 'Bola pamungkas legendaris. 100% pasti tangkap saat HP musuh 50% ke bawah.',
  },
};

export const BUILDINGS: Record<BuildingId, BuildingPlacement> = {
  rumah_player: {
    id: 'rumah_player',
    name: 'Rumah Player',
    subtitle: 'Istirahat, Inventori Rumah, Pekerja Kebun & Hadiah',
    areaId: 'area_0',
    x: 1592, y: 246, width: 240, height: 262, doorX: 1727, doorY: 508,
    spritePath: '/assets/aistudio/tileset-1_8bb36b33.png',
  },
  poke_market: {
    id: 'poke_market',
    name: 'Poke Market',
    subtitle: 'Jual & Beli Bibit Berry Alam & Musiman',
    areaId: 'area_1',
    x: 1312, y: 208, width: 200, height: 282, doorX: 1407, doorY: 490,
    spritePath: '/assets/aistudio/tileset-1_8bb36b33.png',
  },
  poke_center_mart: {
    id: 'poke_center_mart',
    name: 'Poke Center & Mart',
    subtitle: 'Pulihkan HP Gratis, Beli Poké Ball & Berry',
    areaId: 'area_1b',
    x: 347, y: 269, width: 299, height: 301, doorX: 496, doorY: 570,
    spritePath: '/assets/aistudio/tileset-1_8bb36b33.png',
  },
  poke_training_center: {
    id: 'poke_training_center',
    name: 'Poke Training Center',
    subtitle: 'Latihan EXP Instan Menggunakan Koin',
    areaId: 'area_3',
    x: 660, y: 211, width: 400, height: 343, doorX: 860, doorY: 553,
    spritePath: '/assets/aistudio/tileset-1_8bb36b33.png',
  },
};

export const GARDEN_PLOT_COUNT = 32;

export const GARDEN_ORIGIN = {
  x: 1592,
  y: 578,
  cols: 8,
  rows: 4,
  cellW: 33,
  cellH: 30,
  gap: 4,
};

export const AREAS: Record<AreaId, AreaDef> = {
  area_0: {
    id: 'area_0',
    code: '00',
    name: 'Desa Permulaan',
    subtitle: 'Rumah Player & Kebun 32 Petak',
    bgPath: '/assets/aistudio/tileset-1_8bb36b33.png',
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    portals: [
      {
        id: 'p_0_to_1',
        x: 1193, y: 73, radius: 51, targetArea: 'area_1', targetX: 1193, targetY: 1175,
        label: 'Menuju Area 1A',
        directionHint: 'Utara',
      },
      {
        id: 'p_0_to_2a',
        x: 2323, y: 1108, radius: 51, targetArea: 'area_2a', targetX: 160, targetY: 678,
        label: 'Menuju Area 2A',
        directionHint: 'Timur',
      },
      {
        id: 'p_0_to_3',
        x: 1193, y: 1279, radius: 51, targetArea: 'area_3', targetX: 1193, targetY: 159,
        label: 'Menuju Area 3A',
        directionHint: 'Selatan',
      },
    ],
    signposts: [
      {
        id: 's_0_rumah',
        x: 1480,
        y: 470,
        title: 'Rumah & Kebun',
        subtitle: '32 Petak Berry di Selatan Rumah',
      },
      {
        id: 's_0_utara',
        x: 1300,
        y: 168,
        title: 'Area 1A · Kota Pasar',
        subtitle: 'Jalur Utara',
      },
      {
        id: 's_0_timur',
        x: 2153,
        y: 1028,
        title: 'Area 2A · Lembah',
        subtitle: 'Jalur Timur',
      },
      {
        id: 's_0_selatan',
        x: 1293,
        y: 1196,
        title: 'Area 3A · Pantai & Pelabuhan',
        subtitle: 'Jalur Selatan',
      },
    ],
    roadMarkings: [],
    spawns: [
      {
        spawnId: 'wild_0_pikachu',
        speciesId: 'pikachu',
        level: 25,
        patrolSpeed: 66,
        waypoints: [
          { x: 373, y: 725 },
          { x: 693, y: 725 },
          { x: 693, y: 967 },
          { x: 373, y: 967 },
        ],
      },
      {
        spawnId: 'wild_0_meowth',
        speciesId: 'meowth',
        level: 25,
        patrolSpeed: 64,
        waypoints: [
          { x: 813, y: 873 },
          { x: 1080, y: 873 },
          { x: 1080, y: 1108 },
          { x: 813, y: 1108 },
        ],
      },
      {
        spawnId: 'wild_0_arbok',
        speciesId: 'arbok',
        level: 25,
        patrolSpeed: 66,
        waypoints: [
          { x: 227, y: 228 },
          { x: 467, y: 228 },
          { x: 467, y: 443 },
          { x: 227, y: 443 },
        ],
      },
      {
        spawnId: 'wild_0_weezing',
        speciesId: 'weezing',
        level: 25,
        patrolSpeed: 60,
        waypoints: [
          { x: 893, y: 215 },
          { x: 1093, y: 215 },
          { x: 1093, y: 403 },
          { x: 893, y: 403 },
        ],
      },
      {
        spawnId: 'wild_0_starmie',
        speciesId: 'starmie',
        level: 30,
        patrolSpeed: 74,
        waypoints: [
          { x: 240, y: 1034 },
          { x: 507, y: 1034 },
          { x: 507, y: 1222 },
          { x: 240, y: 1222 },
        ],
      },
      {
        spawnId: 'wild_0_steelix',
        speciesId: 'steelix',
        level: 30,
        patrolSpeed: 58,
        waypoints: [
          { x: 2000, y: 175 },
          { x: 2213, y: 175 },
          { x: 2213, y: 309 },
          { x: 2000, y: 309 },
        ],
      },
    ],
    forageNodes: [
      { id: 'fg_0_1', areaId: 'area_0', x: 1013, y: 631, berryId: 'oran', respawnMinutes: 140 },
      { id: 'fg_0_2', areaId: 'area_0', x: 1360, y: 994, berryId: 'pecha', respawnMinutes: 160 },
      { id: 'fg_0_3', areaId: 'area_0', x: 2113, y: 423, berryId: 'cheri', respawnMinutes: 150 },
      { id: 'fg_0_4', areaId: 'area_0', x: 1760, y: 1182, berryId: 'sakura_berry', respawnMinutes: 180 },
    ],
  },
  area_1: {
    id: 'area_1',
    code: '1A',
    name: 'Kota Pasar',
    subtitle: 'Poke Market & Taman Kota',
    bgPath: '/assets/aistudio/tileset-1_8bb36b33.png',
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    portals: [
      {
        id: 'p_1_to_1b',
        x: 1193, y: 73, radius: 51, targetArea: 'area_1b', targetX: 1193, targetY: 1175,
        label: 'Menuju Area 1B',
        directionHint: 'Utara',
      },
      {
        id: 'p_1_to_0',
        x: 1193, y: 1279, radius: 51, targetArea: 'area_0', targetX: 1193, targetY: 159,
        label: 'Kembali ke Area 00',
        directionHint: 'Selatan',
      },
      {
        id: 'p_1_to_4a',
        x: 75, y: 579, radius: 51, targetArea: 'area_4a', targetX: 2235, targetY: 579,
        label: 'Menuju Area 4A (Markas Tim Rocket)',
        directionHint: 'Barat',
      },
    ],
    signposts: [
      {
        id: 's_1_market',
        x: 1280,
        y: 531,
        title: 'Poke Market',
        subtitle: 'Jual & Beli Bibit Berry',
      },
      {
        id: 's_1_utara',
        x: 1073,
        y: 168,
        title: 'Area 1B · Kota Metro',
        subtitle: 'Poke Center & Mart',
      },
      {
        id: 's_1_selatan',
        x: 1293,
        y: 1202,
        title: 'Area 00 · Desa Permulaan',
        subtitle: 'Rumah & Kebun',
      },
      {
        id: 's_1_barat',
        x: 190,
        y: 472,
        title: 'Area 4A · Markas Tim Rocket',
        subtitle: 'Jalan Raya Barat',
      },
    ],
    roadMarkings: [
      { x1: 1193, y1: 450, x2: 1193, y2: 118, label: 'AREA 1B' },
      { x1: 1193, y1: 715, x2: 1193, y2: 1225, label: 'AREA 00' },
      { x1: 420, y1: 579, x2: 118, y2: 579, label: 'AREA 4A' },
    ],
    spawns: [
      {
        spawnId: 'wild_1_celebi',
        speciesId: 'celebi',
        level: 25,
        patrolSpeed: 62,
        waypoints: [
          { x: 85, y: 135 },
          { x: 175, y: 135 },
          { x: 175, y: 365 },
          { x: 85, y: 365 },
        ],
      },
      {
        spawnId: 'wild_1_victini',
        speciesId: 'victini',
        level: 30,
        patrolSpeed: 74,
        waypoints: [
          { x: 920, y: 363 },
          { x: 1100, y: 363 },
          { x: 1100, y: 537 },
          { x: 920, y: 537 },
        ],
      },
      {
        spawnId: 'wild_1_manaphy',
        speciesId: 'manaphy',
        level: 30,
        patrolSpeed: 68,
        waypoints: [
          { x: 467, y: 927 },
          { x: 747, y: 927 },
          { x: 747, y: 1115 },
          { x: 467, y: 1115 },
        ],
      },
      {
        spawnId: 'wild_1_blastoise',
        speciesId: 'blastoise',
        level: 35,
        patrolSpeed: 66,
        waypoints: [
          { x: 2110, y: 130 },
          { x: 2270, y: 130 },
          { x: 2270, y: 195 },
          { x: 2110, y: 195 },
        ],
      },
      {
        spawnId: 'wild_1_charizard',
        speciesId: 'charizard',
        level: 35,
        patrolSpeed: 78,
        waypoints: [
          { x: 145, y: 1050 },
          { x: 330, y: 1050 },
          { x: 330, y: 1200 },
          { x: 145, y: 1200 },
        ],
      },
      {
        spawnId: 'wild_1_venusaur',
        speciesId: 'venusaur',
        level: 35,
        patrolSpeed: 64,
        waypoints: [
          { x: 1935, y: 1060 },
          { x: 2235, y: 1060 },
          { x: 2235, y: 1205 },
          { x: 1935, y: 1205 },
        ],
      },
    ],
    forageNodes: [
      { id: 'fg_1_1', areaId: 'area_1', x: 867, y: 685, berryId: 'oran', respawnMinutes: 150 },
      { id: 'fg_1_2', areaId: 'area_1', x: 1573, y: 692, berryId: 'sitrus', respawnMinutes: 170 },
      { id: 'fg_1_3', areaId: 'area_1', x: 1747, y: 1128, berryId: 'embun_mint', respawnMinutes: 185 },
    ],
  },
  area_1b: {
    id: 'area_1b',
    code: '1B',
    name: 'Kota Metropolitan',
    subtitle: 'Poke Center & Mart Terpadu',
    bgPath: '/assets/aistudio/tileset-1_8bb36b33.png',
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    portals: [
      {
        id: 'p_1b_to_1',
        x: 1193, y: 1279, radius: 51, targetArea: 'area_1', targetX: 1193, targetY: 159,
        label: 'Kembali ke Area 1A',
        directionHint: 'Selatan',
      },
    ],
    signposts: [
      {
        id: 's_1b_center',
        x: 326,
        y: 554,
        title: 'Poke Center & Mart',
        subtitle: 'Pulih Gratis · Poké Ball & Berry',
      },
      {
        id: 's_1b_selatan',
        x: 1055,
        y: 1256,
        title: 'Area 1A · Kota Pasar',
        subtitle: 'Arah Selatan',
      },
    ],
    roadMarkings: [
      { x1: 1193, y1: 1055, x2: 1193, y2: 1235, label: 'KE AREA 1A' },
      { x1: 350, y1: 665, x2: 640, y2: 665, label: 'POKE CENTER' },
    ],
    spawns: [
      {
        spawnId: 'wild_1b_genesect',
        speciesId: 'genesect',
        level: 40,
        patrolSpeed: 84,
        waypoints: [
          { x: 942, y: 855 },
          { x: 1008, y: 855 },
          { x: 1008, y: 940 },
          { x: 942, y: 940 },
        ],
      },
      {
        spawnId: 'wild_1b_mew',
        speciesId: 'mew',
        level: 35,
        patrolSpeed: 78,
        waypoints: [
          { x: 1358, y: 830 },
          { x: 1410, y: 830 },
          { x: 1410, y: 960 },
          { x: 1358, y: 960 },
        ],
      },
      {
        spawnId: 'wild_1b_silvally',
        speciesId: 'silvally',
        level: 40,
        patrolSpeed: 88,
        waypoints: [
          { x: 1585, y: 874 },
          { x: 1625, y: 874 },
          { x: 1625, y: 920 },
          { x: 1585, y: 920 },
        ],
      },
      {
        spawnId: 'wild_1b_mewtwo',
        speciesId: 'mewtwo',
        level: 80,
        patrolSpeed: 105,
        waypoints: [
          { x: 2105, y: 874 },
          { x: 2230, y: 874 },
          { x: 2230, y: 902 },
          { x: 2105, y: 902 },
        ],
      },
      {
        spawnId: 'wild_1b_gardevoir',
        speciesId: 'gardevoir',
        level: 45,
        patrolSpeed: 82,
        waypoints: [
          { x: 620, y: 840 },
          { x: 780, y: 840 },
          { x: 780, y: 980 },
          { x: 620, y: 980 },
        ],
      },
      {
        spawnId: 'wild_1b_gallade',
        speciesId: 'gallade',
        level: 45,
        patrolSpeed: 86,
        waypoints: [
          { x: 1750, y: 840 },
          { x: 1920, y: 840 },
          { x: 1920, y: 960 },
          { x: 1750, y: 960 },
        ],
      },
    ],
    forageNodes: [
      { id: 'fg_1b_1', areaId: 'area_1b', x: 560, y: 1285, berryId: 'leppa', respawnMinutes: 175 },
      { id: 'fg_1b_2', areaId: 'area_1b', x: 1380, y: 1285, berryId: 'surya_mangga', respawnMinutes: 190 },
      { id: 'fg_1b_3', areaId: 'area_1b', x: 1990, y: 1285, berryId: 'pecha', respawnMinutes: 160 },
    ],
  },
  area_2a: {
    id: 'area_2a',
    code: '2A',
    name: 'Lembah Air Terjun',
    subtitle: 'Hutan Rimbun, Jalan Tanah & Sungai Berkelok',
    bgPath: '/assets/aistudio/tileset-4_4b3cb7f2.png',
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    portals: [
      {
        id: 'p_2a_to_0',
        x: 75, y: 678, radius: 51, targetArea: 'area_0', targetX: 2200, targetY: 1108,
        label: 'Kembali ke Area 00',
        directionHint: 'Barat',
      },
      {
        id: 'p_2a_to_2b',
        x: 2323, y: 678, radius: 51, targetArea: 'area_2b', targetX: 160, targetY: 678,
        label: 'Menuju Area 2B',
        directionHint: 'Timur',
      },
    ],
    signposts: [
      {
        id: 's_2a_barat',
        x: 220,
        y: 598,
        title: 'Area 00 · Desa Permulaan',
        subtitle: 'Jalur Barat',
      },
      {
        id: 's_2a_timur',
        x: 2160,
        y: 598,
        title: 'Area 2B · Dataran Tinggi',
        subtitle: 'Jalur Timur',
      },
    ],
    roadMarkings: [
      { x1: 447, y1: 678, x2: 127, y2: 678, label: 'AREA 00' },
      { x1: 1813, y1: 678, x2: 2267, y2: 678, label: 'AREA 2B' },
    ],
    spawns: [
      {
        spawnId: 'wild_2a_raikou',
        speciesId: 'raikou',
        level: 45,
        patrolSpeed: 96,
        waypoints: [
          { x: 613, y: 269 },
          { x: 933, y: 269 },
          { x: 933, y: 484 },
          { x: 613, y: 484 },
        ],
      },
      {
        spawnId: 'wild_2a_entei',
        speciesId: 'entei',
        level: 50,
        patrolSpeed: 90,
        waypoints: [
          { x: 1280, y: 309 },
          { x: 1760, y: 309 },
          { x: 1760, y: 524 },
          { x: 1280, y: 524 },
        ],
      },
      {
        spawnId: 'wild_2a_suicune',
        speciesId: 'suicune',
        level: 50,
        patrolSpeed: 92,
        waypoints: [
          { x: 1653, y: 873 },
          { x: 2107, y: 873 },
          { x: 2107, y: 1101 },
          { x: 1653, y: 1101 },
        ],
      },
      {
        spawnId: 'wild_2a_latias',
        speciesId: 'latias',
        level: 55,
        patrolSpeed: 102,
        waypoints: [
          { x: 427, y: 699 },
          { x: 853, y: 699 },
          { x: 853, y: 994 },
          { x: 427, y: 994 },
        ],
      },
      {
        spawnId: 'wild_2a_latios',
        speciesId: 'latios',
        level: 55,
        patrolSpeed: 106,
        waypoints: [
          { x: 1040, y: 699 },
          { x: 1440, y: 699 },
          { x: 1440, y: 1128 },
          { x: 1040, y: 1128 },
        ],
      },
      {
        spawnId: 'wild_2a_zygarde',
        speciesId: 'zygarde',
        level: 55,
        patrolSpeed: 98,
        waypoints: [
          { x: 250, y: 350 },
          { x: 480, y: 350 },
          { x: 480, y: 550 },
          { x: 250, y: 550 },
        ],
      },
    ],
    forageNodes: [
      { id: 'fg_2a_1', areaId: 'area_2a', x: 1093, y: 571, berryId: 'sitrus', respawnMinutes: 165 },
      { id: 'fg_2a_2', areaId: 'area_2a', x: 1840, y: 611, berryId: 'bara_tropis', respawnMinutes: 195 },
      { id: 'fg_2a_3', areaId: 'area_2a', x: 747, y: 598, berryId: 'cheri', respawnMinutes: 155 },
    ],
  },
  area_2b: {
    id: 'area_2b',
    code: '2B',
    name: 'Desa Dataran Tinggi',
    subtitle: 'Hutan Bukit, Gunung Api, Sungai & Bebatuan Liar',
    bgPath: '/assets/aistudio/tileset-4_4b3cb7f2.png',
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    portals: [
      {
        id: 'p_2b_to_2a',
        x: 75, y: 678, radius: 51, targetArea: 'area_2a', targetX: 2200, targetY: 678,
        label: 'Kembali ke Area 2A',
        directionHint: 'Barat',
      },
    ],
    signposts: [
      {
        id: 's_2b_barat',
        x: 207,
        y: 598,
        title: 'Area 2A · Lembah',
        subtitle: 'Arah Barat',
      },
    ],
    roadMarkings: [
      { x1: 500, y1: 678, x2: 127, y2: 678, label: 'AREA 2A' },
    ],
    spawns: [
      {
        spawnId: 'wild_2b_articuno',
        speciesId: 'articuno',
        level: 60,
        patrolSpeed: 92,
        waypoints: [
          { x: 333, y: 228 },
          { x: 680, y: 228 },
          { x: 680, y: 484 },
          { x: 333, y: 484 },
        ],
      },
      {
        spawnId: 'wild_2b_zapdos',
        speciesId: 'zapdos',
        level: 60,
        patrolSpeed: 98,
        waypoints: [
          { x: 1280, y: 242 },
          { x: 1720, y: 242 },
          { x: 1720, y: 510 },
          { x: 1280, y: 510 },
        ],
      },
      {
        spawnId: 'wild_2b_moltres',
        speciesId: 'moltres',
        level: 60,
        patrolSpeed: 96,
        waypoints: [
          { x: 1573, y: 658 },
          { x: 2027, y: 658 },
          { x: 2027, y: 954 },
          { x: 1573, y: 954 },
        ],
      },
      {
        spawnId: 'wild_2b_terapagos',
        speciesId: 'terapagos',
        level: 60,
        patrolSpeed: 80,
        waypoints: [
          { x: 600, y: 720 },
          { x: 1000, y: 720 },
          { x: 1000, y: 980 },
          { x: 600, y: 980 },
        ],
      },
    ],
    forageNodes: [
      { id: 'fg_2b_1', areaId: 'area_2b', x: 787, y: 611, berryId: 'maple_ara', respawnMinutes: 190 },
      { id: 'fg_2b_2', areaId: 'area_2b', x: 1373, y: 618, berryId: 'kastanya_madu', respawnMinutes: 200 },
      { id: 'fg_2b_3', areaId: 'area_2b', x: 1040, y: 1162, berryId: 'leppa', respawnMinutes: 175 },
    ],
  },
  area_3: {
    id: 'area_3',
    code: '3A',
    name: 'Pantai & Pelabuhan',
    subtitle: 'Poke Training Center, Pantai Tropis, Pelabuhan & Laut',
    bgPath: '/assets/aistudio/tileset-5_a54a7d87.png',
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    portals: [
      {
        id: 'p_3_to_0',
        x: 1193, y: 73, radius: 51, targetArea: 'area_0', targetX: 1193, targetY: 1175,
        label: 'Kembali ke Area 00',
        directionHint: 'Utara',
      },
      {
        id: 'p_3_to_3b',
        x: 2320, y: 672, radius: 55, targetArea: 'area_3b', targetX: 220, targetY: 672,
        label: 'Menuju Area 3B (Bos Trio Sinnoh)',
        directionHint: 'Timur',
      },
    ],
    signposts: [
      {
        id: 's_3_training',
        x: 615,
        y: 535,
        title: 'Poke Training Center',
        subtitle: 'Latih EXP Pokémon dengan Koin',
      },
      {
        id: 's_3_utara',
        x: 1325,
        y: 158,
        title: 'Area 00 · Desa Permulaan',
        subtitle: 'Jalan Aspal Utara',
      },
      {
        id: 's_3_pelabuhan',
        x: 1325,
        y: 805,
        title: 'Pelabuhan & Pantai 3A',
        subtitle: 'Dermaga Laut Selatan & Resor Barat Daya',
      },
      {
        id: 's_3_timur',
        x: 2185,
        y: 538,
        title: 'Area 3B · Benteng Sinnoh',
        subtitle: 'Jalan Aspal Timur · Bos Trio Sinnoh Lv.80',
      },
    ],
    roadMarkings: [
      { x1: 1193, y1: 525, x2: 1193, y2: 122, label: 'AREA 00' },
      { x1: 1335, y1: 672, x2: 2275, y2: 672, label: 'AREA 3B' },
    ],
    spawns: [
      {
        spawnId: 'wild_3_kyogre',
        speciesId: 'kyogre',
        level: 70,
        patrolSpeed: 88,
        waypoints: [
          { x: 690, y: 995 },
          { x: 965, y: 995 },
          { x: 965, y: 1125 },
          { x: 690, y: 1125 },
        ],
      },
      {
        spawnId: 'wild_3_groudon',
        speciesId: 'groudon',
        level: 70,
        patrolSpeed: 84,
        waypoints: [
          { x: 245, y: 175 },
          { x: 545, y: 175 },
          { x: 545, y: 475 },
          { x: 245, y: 475 },
        ],
      },
      {
        spawnId: 'wild_3_rayquaza',
        speciesId: 'rayquaza',
        level: 75,
        patrolSpeed: 102,
        waypoints: [
          { x: 1390, y: 270 },
          { x: 2240, y: 270 },
          { x: 2240, y: 330 },
          { x: 1390, y: 330 },
        ],
      },
      {
        spawnId: 'wild_3_lugia',
        speciesId: 'lugia',
        level: 75,
        patrolSpeed: 96,
        waypoints: [
          { x: 1615, y: 985 },
          { x: 2145, y: 985 },
          { x: 2145, y: 1145 },
          { x: 1615, y: 1145 },
        ],
      },
      {
        spawnId: 'wild_3_hooh',
        speciesId: 'ho_oh',
        level: 75,
        patrolSpeed: 96,
        waypoints: [
          { x: 685, y: 745 },
          { x: 995, y: 745 },
          { x: 995, y: 880 },
          { x: 685, y: 880 },
        ],
      },
      {
        spawnId: 'wild_3_golisopod',
        speciesId: 'golisopod',
        level: 70,
        patrolSpeed: 75,
        waypoints: [
          { x: 245, y: 760 },
          { x: 560, y: 760 },
          { x: 560, y: 880 },
          { x: 245, y: 880 },
        ],
      },
    ],
    forageNodes: [
      { id: 'fg_3_1', areaId: 'area_3', x: 1015, y: 165, berryId: 'surya_mangga', respawnMinutes: 185 },
      { id: 'fg_3_2', areaId: 'area_3', x: 1495, y: 915, berryId: 'kristal_salju', respawnMinutes: 205 },
      { id: 'fg_3_3', areaId: 'area_3', x: 625, y: 840, berryId: 'sitrus', respawnMinutes: 165 },
    ],
  },
  area_3b: {
    id: 'area_3b',
    code: '3B',
    name: 'Pesisir Palung Dimensi',
    subtitle: 'Lanjutan Pantai 3A · Dermaga Timur & Lubang Samudera Dimensi',
    bgPath: '/assets/aistudio/tileset-5_a54a7d87.png',
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    portals: [
      {
        id: 'p_3b_to_3',
        x: 72, y: 672, radius: 55, targetArea: 'area_3', targetX: 2160, targetY: 672,
        label: 'Kembali ke Area 3A',
        directionHint: 'Barat',
      },
    ],
    signposts: [
      {
        id: 's_3b_barat',
        x: 220,
        y: 550,
        title: 'Area 3A · Pantai & Pelabuhan',
        subtitle: 'Jalan Aspal ke Barat',
      },
      {
        id: 's_3b_arena',
        x: 1085,
        y: 535,
        title: 'Dermaga & Palung Dimensi',
        subtitle: 'Pulau Timur · Trio Sinnoh (Dialga · Palkia · Giratina)',
      },
    ],
    roadMarkings: [
      { x1: 72, y1: 672, x2: 1110, y2: 672, label: 'AREA 3A' },
    ],
    spawns: [
      {
        spawnId: 'wild_3b_dialga',
        speciesId: 'dialga',
        level: 80,
        patrolSpeed: 88,
        waypoints: [
          { x: 613, y: 497 },
          { x: 1013, y: 497 },
          { x: 1013, y: 873 },
          { x: 613, y: 873 },
        ],
      },
      {
        spawnId: 'wild_3b_palkia',
        speciesId: 'palkia',
        level: 80,
        patrolSpeed: 88,
        waypoints: [
          { x: 1360, y: 497 },
          { x: 1760, y: 497 },
          { x: 1760, y: 873 },
          { x: 1360, y: 873 },
        ],
      },
      {
        spawnId: 'wild_3b_giratina',
        speciesId: 'giratina',
        level: 80,
        patrolSpeed: 94,
        waypoints: [
          { x: 960, y: 443 },
          { x: 1413, y: 443 },
          { x: 1413, y: 725 },
          { x: 960, y: 725 },
        ],
      },
      {
        spawnId: 'wild_3b_nihilego',
        speciesId: 'nihilego',
        level: 78,
        patrolSpeed: 90,
        waypoints: [
          { x: 300, y: 350 },
          { x: 550, y: 350 },
          { x: 550, y: 650 },
          { x: 300, y: 650 },
        ],
      },
      {
        spawnId: 'wild_3b_miraidon',
        speciesId: 'miraidon',
        level: 80,
        patrolSpeed: 108,
        waypoints: [
          { x: 1800, y: 350 },
          { x: 2150, y: 350 },
          { x: 2150, y: 650 },
          { x: 1800, y: 650 },
        ],
      },
    ],
    forageNodes: [
      { id: 'fg_3b_1', areaId: 'area_3b', x: 467, y: 705, berryId: 'es_abadi', respawnMinutes: 215 },
      { id: 'fg_3b_2', areaId: 'area_3b', x: 1880, y: 692, berryId: 'kristal_salju', respawnMinutes: 205 },
      { id: 'fg_3b_3', areaId: 'area_3b', x: 1193, y: 1021, berryId: 'leppa', respawnMinutes: 180 },
    ],
  },
  area_4a: {
    id: 'area_4a',
    code: '4A',
    name: 'Markas Tim Rocket',
    subtitle: 'Jalan Raya, Paving Abu-abu & Stadion Besar Tim Rocket',
    bgPath: '/assets/aistudio/tileset-2_9d72099b.png',
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    portals: [
      {
        id: 'p_4a_to_1',
        x: 2323, y: 579, radius: 51, targetArea: 'area_1', targetX: 165, targetY: 579,
        label: 'Kembali ke Area 1A',
        directionHint: 'Timur',
      },
    ],
    signposts: [
      {
        id: 's_4a_timur',
        x: 2195,
        y: 472,
        title: 'Area 1A · Kota Pasar',
        subtitle: 'Jalan Raya Timur',
      },
      {
        id: 's_4a_stadium',
        x: 1200,
        y: 892,
        title: 'Stadion Markas Tim Rocket',
        subtitle: 'Zona Terlarang · Penjaga Lv. 80–85 (Tidak Bisa Ditangkap)',
      },
    ],
    roadMarkings: [
      { x1: 1960, y1: 579, x2: 2278, y2: 579, label: 'AREA 1A' },
      { x1: 680, y1: 214, x2: 1720, y2: 214, label: 'LINGKAR ROCKET' },
      { x1: 680, y1: 1114, x2: 1720, y2: 1114, label: 'STADION R' },
    ],
    spawns: [
      {
        spawnId: 'wild_4a_arbok',
        speciesId: 'arbok',
        level: 80,
        patrolSpeed: 88,
        uncatchable: true,
        waypoints: [
          { x: 130, y: 240 },
          { x: 340, y: 240 },
          { x: 340, y: 540 },
          { x: 130, y: 540 },
        ],
      },
      {
        spawnId: 'wild_4a_weezing',
        speciesId: 'weezing',
        level: 80,
        patrolSpeed: 84,
        uncatchable: true,
        waypoints: [
          { x: 130, y: 740 },
          { x: 340, y: 740 },
          { x: 340, y: 1080 },
          { x: 130, y: 1080 },
        ],
      },
      {
        spawnId: 'wild_4a_meowth',
        speciesId: 'meowth',
        level: 80,
        patrolSpeed: 96,
        uncatchable: true,
        waypoints: [
          { x: 720, y: 1215 },
          { x: 1080, y: 1215 },
          { x: 1080, y: 1295 },
          { x: 720, y: 1295 },
        ],
      },
      {
        spawnId: 'wild_4a_genesect',
        speciesId: 'genesect',
        level: 80,
        patrolSpeed: 98,
        uncatchable: true,
        waypoints: [
          { x: 740, y: 318 },
          { x: 1120, y: 318 },
          { x: 1120, y: 422 },
          { x: 740, y: 422 },
        ],
      },
      {
        spawnId: 'wild_4a_mewtwo',
        speciesId: 'mewtwo',
        level: 80,
        patrolSpeed: 104,
        uncatchable: true,
        waypoints: [
          { x: 1280, y: 318 },
          { x: 1660, y: 318 },
          { x: 1660, y: 422 },
          { x: 1280, y: 422 },
        ],
      },
      {
        spawnId: 'wild_4a_mega_mewtwo_x',
        speciesId: 'mega_mewtwo_x',
        level: 85,
        patrolSpeed: 106,
        uncatchable: true,
        waypoints: [
          { x: 615, y: 470 },
          { x: 835, y: 470 },
          { x: 835, y: 860 },
          { x: 615, y: 860 },
        ],
      },
      {
        spawnId: 'wild_4a_mega_mewtwo_y',
        speciesId: 'mega_mewtwo_y',
        level: 85,
        patrolSpeed: 108,
        uncatchable: true,
        waypoints: [
          { x: 1565, y: 470 },
          { x: 1785, y: 470 },
          { x: 1785, y: 860 },
          { x: 1565, y: 860 },
        ],
      },
      {
        spawnId: 'wild_4a_arbzeewing',
        speciesId: 'arbzeewing',
        level: 85,
        patrolSpeed: 96,
        uncatchable: true,
        waypoints: [
          { x: 1320, y: 905 },
          { x: 1680, y: 905 },
          { x: 1680, y: 1015 },
          { x: 1320, y: 1015 },
        ],
      },
    ],
    forageNodes: [],
  },
};

export function findNextPortalTowards(fromArea: AreaId, targetArea: AreaId): PortalDef | null {
  if (fromArea === targetArea) return null;
  const visited = new Set<AreaId>([fromArea]);
  const queue: Array<{ area: AreaId; firstPortal: PortalDef | null }> = [
    { area: fromArea, firstPortal: null },
  ];

  while (queue.length > 0) {
    const cur = queue.shift()!;
    const areaDef = AREAS[cur.area];
    for (const portal of areaDef.portals) {
      if (portal.targetArea === targetArea) {
        return cur.firstPortal ?? portal;
      }
      if (!visited.has(portal.targetArea)) {
        visited.add(portal.targetArea);
        queue.push({
          area: portal.targetArea,
          firstPortal: cur.firstPortal ?? portal,
        });
      }
    }
  }
  return null;
}

export function getAreaHopDistance(fromArea: AreaId, targetArea: AreaId): number {
  if (fromArea === targetArea) return 0;
  const visited = new Set<AreaId>([fromArea]);
  const queue: Array<{ area: AreaId; dist: number }> = [{ area: fromArea, dist: 0 }];
  while (queue.length > 0) {
    const cur = queue.shift()!;
    for (const p of AREAS[cur.area].portals) {
      if (p.targetArea === targetArea) return cur.dist + 1;
      if (!visited.has(p.targetArea)) {
        visited.add(p.targetArea);
        queue.push({ area: p.targetArea, dist: cur.dist + 1 });
      }
    }
  }
  return 99;
}

export function clampPokemonLevel(level: number): number {
  const snapped = Math.round(level / POKEMON_LEVEL_STEP) * POKEMON_LEVEL_STEP;
  return Math.max(MIN_POKEMON_LEVEL, Math.min(MAX_POKEMON_LEVEL, snapped));
}

export function clampWildPokemonLevel(level: number): number {
  const snapped = Math.round(level / POKEMON_LEVEL_STEP) * POKEMON_LEVEL_STEP;
  return Math.max(MIN_POKEMON_LEVEL, Math.min(MAX_WILD_POKEMON_LEVEL, snapped));
}

export function nextExpForLevel(level: number): number {
  const lv = clampPokemonLevel(level);
  return Math.round(72 * Math.pow(lv, 1.35));
}

export function computeRealPokemonStats(
  speciesId: string,
  level: number,
  allowOverCap = false
): { maxHp: number; atk: number; def: number; spd: number } {
  const sp = POKEMON_SPECIES[speciesId];
  const lv = allowOverCap ? clampWildPokemonLevel(level) : clampPokemonLevel(level);
  const iv = 31;
  return {
    maxHp: Math.floor(((2 * sp.baseHp + iv) * lv) / 100) + lv + 10,
    atk: Math.floor(((2 * sp.baseAtk + iv) * lv) / 100) + 5,
    def: Math.floor(((2 * sp.baseDef + iv) * lv) / 100) + 5,
    spd: Math.floor(((2 * sp.baseSpd + iv) * lv) / 100) + 5,
  };
}

export function normalizePokemonInstance(poke: PokemonInstance): PokemonInstance {
  if (!POKEMON_SPECIES[poke.speciesId]) return poke;
  const level = clampPokemonLevel(poke.level || MIN_POKEMON_LEVEL);
  const stats = computeRealPokemonStats(poke.speciesId, level);
  const nextExp = nextExpForLevel(level);
  const prevMax = Math.max(1, poke.maxHp || stats.maxHp);
  const hp =
    poke.hp <= 0
      ? 0
      : poke.hp >= prevMax
      ? stats.maxHp
      : Math.max(1, Math.min(stats.maxHp, Math.round((poke.hp / prevMax) * stats.maxHp)));

  return {
    ...poke,
    level,
    hp,
    maxHp: stats.maxHp,
    atk: stats.atk,
    def: stats.def,
    spd: stats.spd,
    exp: level >= MAX_POKEMON_LEVEL ? 0 : Math.min(nextExp - 1, Math.max(0, poke.exp || 0)),
    nextExp,
  };
}

export function createPokemonInstance(
  speciesId: string,
  level: number,
  caughtArea?: AreaId,
  caughtAtDay?: number,
  allowOverCap = false
): PokemonInstance {
  const clampedLevel = allowOverCap ? clampWildPokemonLevel(level) : clampPokemonLevel(level);
  const stats = computeRealPokemonStats(speciesId, clampedLevel, allowOverCap);
  const nextExp = nextExpForLevel(Math.min(MAX_POKEMON_LEVEL, clampedLevel));

  return {
    uid: `${speciesId}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    speciesId,
    level: clampedLevel,
    hp: stats.maxHp,
    maxHp: stats.maxHp,
    atk: stats.atk,
    def: stats.def,
    spd: stats.spd,
    exp: 0,
    nextExp,
    caughtArea,
    caughtAtDay,
  };
}

export const STARTER_SPECIES_IDS = [
  'celebi',
  'victini',
  'manaphy',
  'pikachu',
  'meowth',
] as const;

export type StarterSpeciesId = (typeof STARTER_SPECIES_IDS)[number];

export function createInitialGameState(
  playerName: string,
  slotIndex: number | null = 1,
  starterSpeciesId: StarterSpeciesId = 'celebi',
  bonusCoins = 0,
  characterId: TrainerCharacterId = 'ash'
): GameStateData {
  const starter = createPokemonInstance(starterSpeciesId, MIN_POKEMON_LEVEL, 'area_0', 1);
  const plots: GardenPlot[] = Array.from({ length: GARDEN_PLOT_COUNT }, (_, index) => ({
    index,
    berryId: null,
    progress: 0,
    watered: false,
    readyToHarvest: false,
  }));

  const seeds: Record<string, number> = {};
  const berries: Record<string, number> = {};
  const homeInventory: Record<string, number> = {};
  for (const b of BERRIES) {
    seeds[b.id] = b.id === 'oran' ? 4 : b.id === 'sitrus' ? 2 : 0;
    berries[b.id] = b.id === 'oran' ? 3 : 0;
    homeInventory[b.id] = 0;
  }

  return {
    version: CURRENT_SAVE_VERSION,
    slotIndex,
    playerName: playerName.trim(),
    characterId,
    areaId: 'area_0',
    playerX: 2060,
    playerY: 780,
    coins: 1000 + Math.max(0, Math.round(bonusCoins)),
    seasonIndex: 0, // Semi
    day: 1,
    totalDays: 1,
    minuteOfDay: 480, // 08:00 pagi
    autoPlay: false,
    speedMultiplier: 1,
    activePokemonUid: starter.uid,
    team: [starter],
    storage: [],
    workerPokemonUid: null,
    gardenPlots: plots,
    forageCooldowns: {},
    bag: {
      balls: {
        poke_ball: 8,
        ultra_ball: 2,
        master_ball: 1,
      },
      berries,
      seeds,
    },
    homeInventory,
    redeemedCodes: [],
    caughtSpeciesIds: [starterSpeciesId],
    tournamentProgress: null,
    claimedTournamentSessions: [],
    savedAt: new Date().toISOString(),
  };
}

export const TYPE_CHART: Partial<Record<PokemonType, Partial<Record<PokemonType, number>>>> = {
  Api: { Rumput: 2, Es: 2, Serangga: 2, Baja: 2, Air: 0.5, Api: 0.5, Naga: 0.5 },
  Air: { Api: 2, Tanah: 2, Air: 0.5, Rumput: 0.5, Naga: 0.5 },
  Rumput: { Air: 2, Tanah: 2, Api: 0.5, Rumput: 0.5, Terbang: 0.5, Serangga: 0.5, Baja: 0.5, Naga: 0.5, Racun: 0.5 },
  Listrik: { Air: 2, Terbang: 2, Listrik: 0.5, Rumput: 0.5, Naga: 0.5, Tanah: 0.35 },
  Es: { Rumput: 2, Tanah: 2, Terbang: 2, Naga: 2, Api: 0.5, Air: 0.5, Es: 0.5, Baja: 0.5 },
  Psikis: { Psikis: 0.5, Baja: 0.5, Racun: 2 },
  Naga: { Naga: 2, Baja: 0.5 },
  Hantu: { Psikis: 2, Hantu: 2, Normal: 0.5 },
  Baja: { Es: 2, Api: 0.5, Air: 0.5, Listrik: 0.5, Baja: 0.5 },
  Terbang: { Rumput: 2, Serangga: 2, Listrik: 0.5, Baja: 0.5 },
  Tanah: { Api: 2, Listrik: 2, Baja: 2, Racun: 2, Rumput: 0.5, Serangga: 0.5, Terbang: 0.35 },
  Serangga: { Rumput: 2, Psikis: 2, Api: 0.5, Terbang: 0.5, Hantu: 0.5, Baja: 0.5, Racun: 0.5 },
  Racun: { Rumput: 2, Racun: 0.5, Tanah: 0.5, Hantu: 0.5, Baja: 0.35 },
  Normal: { Baja: 0.5, Hantu: 0.5 },
};

export function getTypeBadgeColor(type: PokemonType): string {
  switch (type) {
    case 'Api':
      return '#DC2626';
    case 'Air':
      return '#2563EB';
    case 'Rumput':
      return '#16A34A';
    case 'Listrik':
      return '#CA8A04';
    case 'Es':
      return '#0284C7';
    case 'Psikis':
      return '#DB2777';
    case 'Naga':
      return '#4F46E5';
    case 'Hantu':
      return '#6D28D9';
    case 'Baja':
      return '#475569';
    case 'Terbang':
      return '#0EA5E9';
    case 'Tanah':
      return '#B45309';
    case 'Serangga':
      return '#65A30D';
    case 'Racun':
      return '#9333EA';
    default:
      return '#78716C';
  }
}
