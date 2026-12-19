// server.ts
import express from "express";
import { getApp, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import fs from "fs";
import http from "http";
import path from "path";
import { WebSocket, WebSocketServer } from "ws";

// src/data/quests.ts
var QUEST_DEFS = [
  // 1. Quest Harian (Reset setiap 1 hari game)
  {
    id: "daily_forage_5",
    period: "daily",
    title: "Foraging Berry",
    description: "Petik Berry dari semak liar di peta sebanyak 5 pcs.",
    metric: "forage_berry",
    target: 5,
    reward: {
      coins: 500,
      balls: { poke_ball: 3 }
    }
  },
  {
    id: "daily_catch_1",
    period: "daily",
    title: "Menangkap Pok\xE9mon",
    description: "Tangkap Pok\xE9mon liar (Solo atau Tim 2v2) sebanyak 1 pcs.",
    metric: "catch_pokemon",
    target: 1,
    reward: {
      coins: 800,
      balls: { ultra_ball: 2 }
    }
  },
  {
    id: "daily_farm_5",
    period: "daily",
    title: "Bertani di Kebun",
    description: "Tanam, siram, atau panen tanaman kebun minimal 5 petak.",
    metric: "farm_action",
    target: 5,
    reward: {
      coins: 600,
      seeds: { sitrus: 3 }
    }
  },
  {
    id: "daily_battle_3",
    period: "daily",
    title: "Petarung Harian",
    description: "Menangkan pertarungan (Liar, Tim 2v2, PvP, atau Turnamen) sebanyak 3\xD7.",
    metric: "battle_win",
    target: 3,
    reward: {
      coins: 1e3,
      berries: { sitrus: 2 }
    }
  },
  // 2. Quest Pekanan (Reset setiap 7 hari game / 1 pekan)
  {
    id: "weekly_forage_25",
    period: "weekly",
    title: "Penjelajah Semak Pekanan",
    description: "Petik Berry dari semak liar sebanyak 25 pcs dalam 1 pekan.",
    metric: "forage_berry",
    target: 25,
    reward: {
      coins: 3500,
      balls: { ultra_ball: 5 }
    }
  },
  {
    id: "weekly_catch_5",
    period: "weekly",
    title: "Kolektor Pekanan",
    description: "Tangkap Pok\xE9mon liar sebanyak 5 pcs dalam 1 pekan.",
    metric: "catch_pokemon",
    target: 5,
    reward: {
      coins: 5e3,
      balls: { master_ball: 1 }
    }
  },
  {
    id: "weekly_farm_30",
    period: "weekly",
    title: "Pengelola Lahan Pekanan",
    description: "Tanam, siram, atau panen tanaman kebun minimal 30 petak.",
    metric: "farm_action",
    target: 30,
    reward: {
      coins: 4e3,
      seeds: { es_abadi: 5 }
    }
  },
  {
    id: "weekly_battle_12",
    period: "weekly",
    title: "Petarung Pekanan",
    description: "Menangkan 12\xD7 pertarungan (Liar, Tim 2v2, PvP, atau Turnamen).",
    metric: "battle_win",
    target: 12,
    reward: {
      coins: 6e3,
      berries: { es_abadi: 3 }
    }
  },
  {
    id: "weekly_improve_3",
    period: "weekly",
    title: "Kebangkitan Kekuatan",
    description: "Aktifkan Mode Improve (Fusion, Mega, atau Hyper Card) sebanyak 3\xD7.",
    metric: "use_improve",
    target: 3,
    reward: {
      coins: 7500,
      cards: { fusion_card: 1 }
    }
  },
  // 3. Quest Musiman (Reset setiap 4 musim / 84 hari game)
  {
    id: "seasonal_forage_80",
    period: "seasonal",
    title: "Master Penjelajah Musim",
    description: "Petik Berry dari semak liar sebanyak 80 pcs dalam 1 siklus 4 musim.",
    metric: "forage_berry",
    target: 80,
    reward: {
      coins: 12e3,
      berries: { es_abadi: 5 }
    }
  },
  {
    id: "seasonal_catch_18",
    period: "seasonal",
    title: "Master Penangkap Musim",
    description: "Tangkap Pok\xE9mon sebanyak 18 pcs selama 1 siklus 4 musim.",
    metric: "catch_pokemon",
    target: 18,
    reward: {
      coins: 15e3,
      balls: { master_ball: 3 }
    }
  },
  {
    id: "seasonal_farm_100",
    period: "seasonal",
    title: "Agronomis Kerajaan",
    description: "Tanam, siram, atau panen tanaman kebun minimal 100 petak.",
    metric: "farm_action",
    target: 100,
    reward: {
      coins: 14e3,
      seeds: { es_abadi: 10 }
    }
  },
  {
    id: "seasonal_battle_40",
    period: "seasonal",
    title: "Juara Medan Tempur",
    description: "Menangkan 40\xD7 pertarungan selama 1 siklus 4 musim.",
    metric: "battle_win",
    target: 40,
    reward: {
      coins: 2e4,
      cards: { mega_card: 1 }
    }
  },
  {
    id: "seasonal_train_10",
    period: "seasonal",
    title: "Pembina Tim Sejati",
    description: "Selesaikan Latihan EXP di Rumah Player sebanyak 10\xD7.",
    metric: "train_exp",
    target: 10,
    reward: {
      coins: 12e3,
      cards: { hyper_card: 1 }
    }
  }
];
var QUEST_ID_TO_PERIOD = QUEST_DEFS.reduce((acc, q) => {
  acc[q.id] = q.period;
  return acc;
}, {});

// src/data/gameData.ts
var WORLD_WIDTH = 2400;
var WORLD_HEIGHT = 1350;
var AREA_0_HEIGHT = WORLD_HEIGHT * 2;
var MAX_POKEMON_LEVEL = 80;
var MAX_MEGA_FUSION_LEVEL = 85;
var MAX_HYPER_LEVEL = 90;
var POKEMON_LEVEL_STEP = 5;
var MEGA_MIN_LEVEL = 75;
var FUSION_MIN_LEVEL = 50;
function clampPokemonLevel(lvl) {
  const rounded = Math.round(lvl / 5) * 5;
  return Math.max(10, Math.min(MAX_POKEMON_LEVEL, rounded));
}
var BERRIES = [
  {
    id: "oran",
    name: "Oran Berry",
    category: "musiman",
    preferredSeason: "semi",
    seedPrice: 20,
    berrySellPrice: 40,
    berryBuyPrice: 120,
    healAmount: 60,
    growthMinutes: 12960,
    // Optimal (3×): 3 hari
    description: "Berry segar musim semi untuk memulihkan 60 HP.",
    color: "#3B82F6"
  },
  {
    id: "sitrus",
    name: "Sitrus Berry",
    category: "musiman",
    preferredSeason: "semi",
    seedPrice: 30,
    berrySellPrice: 60,
    berryBuyPrice: 180,
    healAmount: 100,
    growthMinutes: 17280,
    // Optimal (3×): 4 hari
    description: "Berry subur musim semi untuk memulihkan 100 HP.",
    color: "#F59E0B"
  },
  {
    id: "rawst",
    name: "Rawst Berry",
    category: "musiman",
    preferredSeason: "panas",
    seedPrice: 25,
    berrySellPrice: 50,
    berryBuyPrice: 150,
    healAmount: 80,
    growthMinutes: 15120,
    // Optimal (3×): 3,5 hari
    description: "Berry penyejuk musim panas untuk memulihkan 80 HP.",
    color: "#10B981"
  },
  {
    id: "leppa",
    name: "Leppa Berry",
    category: "musiman",
    preferredSeason: "panas",
    seedPrice: 38,
    berrySellPrice: 75,
    berryBuyPrice: 220,
    healAmount: 120,
    growthMinutes: 19440,
    // Optimal (3×): 4,5 hari
    description: "Berry penyegar stamina musim panas untuk memulihkan 120 HP.",
    color: "#EF4444"
  },
  {
    id: "pomeg",
    name: "Berry Pomeg",
    category: "musiman",
    preferredSeason: "panas",
    seedPrice: 45,
    berrySellPrice: 90,
    berryBuyPrice: 260,
    healAmount: 140,
    growthMinutes: 23760,
    // Optimal (3×): 5,5 hari
    description: "Berry lezat musim panas untuk memulihkan 140 HP.",
    color: "#EC4899"
  },
  {
    id: "grepa",
    name: "Berry Grepa",
    category: "musiman",
    preferredSeason: "gugur",
    seedPrice: 43,
    berrySellPrice: 85,
    berryBuyPrice: 250,
    healAmount: 130,
    growthMinutes: 21600,
    // Optimal (3×): 5 hari
    description: "Berry ranum musim gugur untuk memulihkan 130 HP.",
    color: "#8B5CF6"
  },
  {
    id: "qualot",
    name: "Berry Qualot",
    category: "musiman",
    preferredSeason: "gugur",
    seedPrice: 50,
    berrySellPrice: 100,
    berryBuyPrice: 300,
    healAmount: 160,
    growthMinutes: 25920,
    // Optimal (3×): 6 hari
    description: "Berry istimewa musim gugur untuk memulihkan 160 HP.",
    color: "#6366F1"
  },
  {
    id: "es_abadi",
    name: "Berry Es Abadi",
    category: "musiman",
    preferredSeason: "salju",
    seedPrice: 80,
    berrySellPrice: 160,
    berryBuyPrice: 480,
    healAmount: 240,
    growthMinutes: 30240,
    // Optimal (3×): 7 hari
    description: "Berry langka dari dataran salju untuk memulihkan 240 HP.",
    color: "#0284C7"
  }
];
var BERRY_MAP = BERRIES.reduce((acc, b) => {
  acc[b.id] = b;
  return acc;
}, {});
var TRAINING_PACKAGES = [
  {
    id: "train_basic",
    name: "Latihan Dasar",
    exp: 500,
    cost: 3e3,
    note: `Menambah +500 EXP instan untuk menaikkan level & statistik Pok\xE9mon tim (maksimal Lv. ${MAX_POKEMON_LEVEL}, 6,00 Koin/EXP).`
  },
  {
    id: "train_mid",
    name: "Latihan Menengah",
    exp: 2e3,
    cost: 5700,
    note: "Paket +2.000 EXP dengan efisiensi biaya lebih tinggi dibanding 4\xD7 Latihan Dasar (2,85 Koin/EXP)."
  },
  {
    id: "train_hard",
    name: "Latihan Super",
    exp: 3e3,
    cost: 8100,
    note: `Paket terbaik +3.000 EXP (2,70 Koin/EXP) untuk cepat mencapai Lv. ${MAX_POKEMON_LEVEL} menghadapi lawan tangguh.`
  }
];
var BUILDINGS = {
  rumah_player: {
    id: "rumah_player",
    name: "Rumah Player",
    subtitle: "Tempat Istirahat",
    areaId: "area_0",
    x: 1545,
    y: 215,
    width: 168,
    height: 182,
    doorX: 1629,
    doorY: 397,
    spritePath: "/assets/aistudio/house_sprite.png"
  },
  poke_market: {
    id: "poke_market",
    name: "Poke Market",
    subtitle: "Toko Bola & Bibit",
    areaId: "area_1",
    x: 1326,
    y: 230,
    width: 300,
    height: 260,
    doorX: 1476,
    doorY: 490,
    spritePath: "/assets/aistudio/market_sprite.png"
  },
  poke_center_mart: {
    id: "poke_center_mart",
    name: "Poke Center Mart",
    subtitle: "Pusat Pemulihan",
    areaId: "area_1b",
    x: 1354,
    y: 294,
    width: 320,
    height: 270,
    doorX: 1514,
    doorY: 564,
    spritePath: "/assets/aistudio/centermart_sprite.png"
  },
  poke_center_mart_2d: {
    id: "poke_center_mart_2d",
    name: "Poke Center & Mart",
    subtitle: "Pos Pemulihan & Toko Volkanik",
    areaId: "area_2d",
    x: 1730,
    y: 788,
    width: 320,
    height: 270,
    doorX: 1890,
    doorY: 1058,
    spritePath: "/assets/aistudio/centermart_sprite.png"
  },
  poke_training_center: {
    id: "poke_training_center",
    name: "Poke Training Center",
    subtitle: "Pusat Latihan, Tim & Daftar Jurus",
    areaId: "area_3a",
    x: 560,
    y: 372,
    width: 255,
    height: 210,
    doorX: 688,
    doorY: 582,
    spritePath: "/assets/aistudio/training_sprite.png"
  },
  poke_training_center_2b: {
    id: "poke_training_center_2b",
    name: "Poke Training Center",
    subtitle: "Pusat Latihan, Tim & Daftar Jurus",
    areaId: "area_2b",
    x: 1965,
    y: 416,
    width: 255,
    height: 210,
    doorX: 2092,
    doorY: 626,
    spritePath: "/assets/aistudio/training_sprite.png"
  },
  lahan_sewa_00: {
    id: "lahan_sewa_00",
    name: "Lahan Pertanian Sewaan (5\xD78)",
    subtitle: "Sewa Lahan 40 Petak (Area 00)",
    areaId: "area_0",
    x: 982,
    y: 575,
    width: 104,
    height: 116,
    doorX: 1034,
    doorY: 691,
    spritePath: "/assets/aistudio/house_sprite.png"
  }
};
var DEFAULT_AREA0_LAYOUT = {
  houseX: BUILDINGS.rumah_player.x,
  houseY: BUILDINGS.rumah_player.y,
  gardenX: BUILDINGS.rumah_player.x + BUILDINGS.rumah_player.width + 10,
  gardenY: BUILDINGS.rumah_player.y - 35
};
var areasRecord = {
  area_0: {
    id: "area_0",
    code: "0",
    name: "Area 0 \xB7 Rumah & Kebun",
    subtitle: "Pusat Pertanian & Istirahat (Rekomendasi Lv. 30)",
    bgPath: "",
    width: WORLD_WIDTH,
    height: AREA_0_HEIGHT,
    portals: [
      { id: "p_0_to_1", x: 1193, y: 73, radius: 48, targetArea: "area_1", targetX: 1193, targetY: 1160, label: "Area 1 \xB7 Kota Pallet", directionHint: "Utara" },
      { id: "p_0_to_3a", x: 1193, y: 2620, radius: 48, targetArea: "area_3a", targetX: 1193, targetY: 190, label: "Area 3A \xB7 Pantai & Pelabuhan", directionHint: "Selatan" },
      { id: "p_0_to_2a", x: 2320, y: 1108, radius: 48, targetArea: "area_2a", targetX: 190, targetY: 678, label: "Area 2A \xB7 Hutan Lebat", directionHint: "Timur" }
    ],
    signposts: [
      { id: "sp_0_1", x: 1526, y: 405, title: "Rumah & Kebun Pelatih", subtitle: "Istirahat & rawat kebun 25 petak (5\xD75)" },
      { id: "sp_0_2", x: 632, y: 760, title: "Lahan Sewaan (5\xD78)", subtitle: "40 petak pertanian sewa di kiri jalan bawah Area 00" }
    ],
    roadMarkings: [],
    spawns: [
      { spawnId: "sp_0_pika", speciesId: "pikachu", level: 30, patrolSpeed: 45, waypoints: [{ x: 500, y: 550 }, { x: 700, y: 550 }, { x: 700, y: 680 }, { x: 500, y: 680 }] },
      { spawnId: "sp_0_celebi", speciesId: "celebi", level: 40, patrolSpeed: 48, waypoints: [{ x: 1550, y: 550 }, { x: 1800, y: 550 }, { x: 1800, y: 680 }, { x: 1550, y: 680 }] },
      { spawnId: "sp_0_latias", speciesId: "latias", level: 50, patrolSpeed: 52, waypoints: [{ x: 380, y: 920 }, { x: 580, y: 920 }, { x: 580, y: 1060 }, { x: 380, y: 1060 }] },
      { spawnId: "sp_0_latios", speciesId: "latios", level: 50, patrolSpeed: 52, waypoints: [{ x: 860, y: 1085 }, { x: 1080, y: 1085 }, { x: 1080, y: 1215 }, { x: 860, y: 1215 }] },
      { spawnId: "sp_0_greninja", speciesId: "greninja", level: 60, patrolSpeed: 54, waypoints: [{ x: 1400, y: 920 }, { x: 1650, y: 920 }, { x: 1650, y: 1060 }, { x: 1400, y: 1060 }] },
      { spawnId: "sp_0_hooh", speciesId: "ho_oh", level: 70, patrolSpeed: 50, waypoints: [{ x: 1e3, y: 250 }, { x: 1300, y: 250 }, { x: 1300, y: 400 }, { x: 1e3, y: 400 }] }
    ],
    forageNodes: [
      { id: "fn_0_1", areaId: "area_0", x: 2212, y: 315, berryId: "sitrus", respawnMinutes: 1440 },
      { id: "fn_0_2", areaId: "area_0", x: 1900, y: 600, berryId: "oran", respawnMinutes: 1440 }
    ]
  },
  area_1: {
    id: "area_1",
    code: "1",
    name: "Area 1 \xB7 Kota Pallet",
    subtitle: "Kota Asal Pelatih (Rekomendasi Lv. 30\u201370)",
    bgPath: "",
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    portals: [
      { id: "p_1_to_0", x: 1193, y: 1279, radius: 48, targetArea: "area_0", targetX: 1193, targetY: 190, label: "Area 0 \xB7 Rumah & Kebun", directionHint: "Selatan" },
      { id: "p_1_to_1b", x: 1193, y: 73, radius: 48, targetArea: "area_1b", targetX: 1193, targetY: 1160, label: "Area 1B \xB7 Jalur Perbukitan", directionHint: "Utara" },
      { id: "p_1_to_4a", x: 75, y: 579, radius: 48, targetArea: "area_4a", targetX: 2200, targetY: 579, label: "Area 4A \xB7 Jalan Raya Barat I", directionHint: "Barat" }
    ],
    signposts: [
      { id: "sp_1_1", x: 1308, y: 472, title: "Poke Market", subtitle: "Pusat belanja bola dan bibit tanaman" }
    ],
    roadMarkings: [],
    spawns: [
      { spawnId: "sp_1_ditto", speciesId: "ditto", level: 30, patrolSpeed: 44, waypoints: [{ x: 600, y: 350 }, { x: 820, y: 350 }, { x: 820, y: 460 }, { x: 600, y: 460 }] },
      { spawnId: "sp_1_jiggly", speciesId: "jigglypuff", level: 40, patrolSpeed: 42, waypoints: [{ x: 1e3, y: 350 }, { x: 1220, y: 350 }, { x: 1220, y: 460 }, { x: 1e3, y: 460 }] },
      { spawnId: "sp_1_venu", speciesId: "venusaur", level: 40, patrolSpeed: 40, waypoints: [{ x: 1500, y: 950 }, { x: 1720, y: 950 }, { x: 1720, y: 1080 }, { x: 1500, y: 1080 }] },
      { spawnId: "sp_1_chari", speciesId: "charizard", level: 60, patrolSpeed: 52, waypoints: [{ x: 700, y: 750 }, { x: 920, y: 750 }, { x: 920, y: 880 }, { x: 700, y: 880 }] }
    ],
    forageNodes: [
      { id: "fn_1_1", areaId: "area_1", x: 600, y: 350, berryId: "sitrus", respawnMinutes: 1440 },
      { id: "fn_1_2", areaId: "area_1", x: 1898, y: 205, berryId: "leppa", respawnMinutes: 1440 }
    ]
  },
  area_1b: {
    id: "area_1b",
    code: "1B",
    name: "Area 1B \xB7 Jalur Perbukitan",
    subtitle: "Jalur Pendakian (Rekomendasi Lv. 30\u201370)",
    bgPath: "",
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    portals: [
      { id: "p_1b_to_1", x: 1193, y: 1279, radius: 48, targetArea: "area_1", targetX: 1193, targetY: 190, label: "Area 1 \xB7 Kota Pallet", directionHint: "Selatan" },
      { id: "p_1b_to_1c", x: 2320, y: 665, radius: 48, targetArea: "area_1c", targetX: 190, targetY: 665, label: "Area 1C \xB7 Kota & Perbukitan", directionHint: "Timur" }
    ],
    signposts: [
      { id: "sp_1b_1", x: 1318, y: 538, title: "Poke Center & Mart", subtitle: "Layanan penyembuhan & penjualan hasil panen" }
    ],
    roadMarkings: [],
    spawns: [
      { spawnId: "sp_1b_snorlax", speciesId: "snorlax", level: 50, patrolSpeed: 40, waypoints: [{ x: 500, y: 400 }, { x: 720, y: 400 }, { x: 720, y: 520 }, { x: 500, y: 520 }] },
      { spawnId: "sp_1b_garde", speciesId: "gardevoir", level: 40, patrolSpeed: 48, waypoints: [{ x: 550, y: 700 }, { x: 800, y: 700 }, { x: 800, y: 850 }, { x: 550, y: 850 }] },
      { spawnId: "sp_1b_gall", speciesId: "gallade", level: 40, patrolSpeed: 50, waypoints: [{ x: 1450, y: 700 }, { x: 1700, y: 700 }, { x: 1700, y: 850 }, { x: 1450, y: 850 }] },
      { spawnId: "sp_1b_raikou", speciesId: "raikou", level: 60, patrolSpeed: 52, waypoints: [{ x: 900, y: 350 }, { x: 1120, y: 350 }, { x: 1120, y: 480 }, { x: 900, y: 480 }] },
      { spawnId: "sp_1b_miraidon", speciesId: "miraidon", level: 70, patrolSpeed: 54, waypoints: [{ x: 1e3, y: 750 }, { x: 1250, y: 750 }, { x: 1250, y: 900 }, { x: 1e3, y: 900 }] }
    ],
    forageNodes: [
      { id: "fn_1b_1", areaId: "area_1b", x: 642, y: 516, berryId: "rawst", respawnMinutes: 1440 },
      { id: "fn_1b_2", areaId: "area_1b", x: 1700, y: 750, berryId: "leppa", respawnMinutes: 1440 }
    ]
  },
  area_1c: {
    id: "area_1c",
    code: "1C",
    name: "Area 1C \xB7 Kota & Perbukitan Batu",
    subtitle: "Perkotaan Atas & Perbukitan Bebatuan Bawah (Habitat Mimikyu, Zoroark, Blaziken, Golisopod & Deoxys)",
    bgPath: "",
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT * 2,
    portals: [
      { id: "p_1c_to_1b", x: 75, y: 665, radius: 48, targetArea: "area_1b", targetX: 2210, targetY: 665, label: "Area 1B \xB7 Jalur Perbukitan", directionHint: "Barat" },
      { id: "p_1c_to_1d", x: 2320, y: 665, radius: 48, targetArea: "area_1d", targetX: 190, targetY: 665, label: "Area 1D \xB7 Distrik Pencakar Langit", directionHint: "Timur" }
    ],
    signposts: [
      { id: "sp_1c_1", x: 320, y: 540, title: "Distrik Timur Area 1C", subtitle: "Habitat Pok\xE9mon liar \xB7 Kota Utara & Bukit Selatan" },
      { id: "sp_1c_2", x: 1326, y: 1318, title: "Gerbang Perbukitan Bebatuan", subtitle: "Jalur selatan menuju lembah bukit batu & hutan lebat" }
    ],
    roadMarkings: [],
    spawns: [
      { spawnId: "sp_1c_mimikyu", speciesId: "mimikyu", level: 30, patrolSpeed: 48, waypoints: [{ x: 460, y: 200 }, { x: 860, y: 200 }, { x: 860, y: 280 }, { x: 460, y: 280 }] },
      { spawnId: "sp_1c_zoroark", speciesId: "zoroark", level: 40, patrolSpeed: 52, waypoints: [{ x: 1400, y: 200 }, { x: 1800, y: 200 }, { x: 1800, y: 280 }, { x: 1400, y: 280 }] },
      { spawnId: "sp_1c_blaziken", speciesId: "blaziken", level: 40, patrolSpeed: 50, waypoints: [{ x: 460, y: 1080 }, { x: 860, y: 1080 }, { x: 860, y: 1180 }, { x: 460, y: 1180 }] },
      { spawnId: "sp_1c_golisopod", speciesId: "golisopod", level: 40, patrolSpeed: 46, waypoints: [{ x: 420, y: 1595 }, { x: 920, y: 1595 }, { x: 920, y: 1655 }, { x: 420, y: 1655 }] },
      { spawnId: "sp_1c_deoxis", speciesId: "deoxis", level: 70, patrolSpeed: 54, waypoints: [{ x: 750, y: 1995 }, { x: 1650, y: 1995 }, { x: 1650, y: 2055 }, { x: 750, y: 2055 }] }
    ],
    forageNodes: []
  },
  area_1d: {
    id: "area_1d",
    code: "1D",
    name: "Area 1D \xB7 Distrik Pencakar Langit & Bukit",
    subtitle: "Perkotaan Pencakar Langit Tinggi & Perbukitan Bebatuan (Habitat Eevee, Terapagos, Nihilego, Silvally & Necrozma)",
    bgPath: "",
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT * 2,
    portals: [
      { id: "p_1d_to_1c", x: 75, y: 665, radius: 48, targetArea: "area_1c", targetX: 2200, targetY: 665, label: "Area 1C \xB7 Kota & Perbukitan Batu", directionHint: "Barat" }
    ],
    signposts: [
      { id: "sp_1d_1", x: 320, y: 540, title: "Distrik Pencakar Langit 1D", subtitle: "Gedung bertingkat tinggi & habitat Eevee, Terapagos, Nihilego" },
      { id: "sp_1d_2", x: 1326, y: 1318, title: "Gerbang Perbukitan Timur", subtitle: "Jalur selatan menuju perbukitan batu & hutan lebat" }
    ],
    roadMarkings: [],
    spawns: [
      { spawnId: "sp_1d_eevee", speciesId: "eevee", level: 30, patrolSpeed: 46, waypoints: [{ x: 460, y: 200 }, { x: 860, y: 200 }, { x: 860, y: 280 }, { x: 460, y: 280 }] },
      { spawnId: "sp_1d_terapagos", speciesId: "terapagos", level: 50, patrolSpeed: 46, waypoints: [{ x: 1400, y: 200 }, { x: 1800, y: 200 }, { x: 1800, y: 280 }, { x: 1400, y: 280 }] },
      { spawnId: "sp_1d_nihilego", speciesId: "nihilego", level: 50, patrolSpeed: 48, waypoints: [{ x: 460, y: 1095 }, { x: 860, y: 1095 }, { x: 860, y: 1185 }, { x: 460, y: 1185 }] },
      { spawnId: "sp_1d_silvally", speciesId: "silvally", level: 60, patrolSpeed: 50, waypoints: [{ x: 1420, y: 1595 }, { x: 1920, y: 1595 }, { x: 1920, y: 1655 }, { x: 1420, y: 1655 }] },
      { spawnId: "sp_1d_nekrozma", speciesId: "nekrozma", level: 70, patrolSpeed: 50, waypoints: [{ x: 750, y: 1995 }, { x: 1650, y: 1995 }, { x: 1650, y: 2055 }, { x: 750, y: 2055 }] }
    ],
    forageNodes: [
      { id: "fn_1d_1", areaId: "area_1d", x: 1560, y: 1125, berryId: "sitrus", respawnMinutes: 1440 },
      { id: "fn_1d_2", areaId: "area_1d", x: 640, y: 1615, berryId: "leppa", respawnMinutes: 1440 }
    ]
  },
  area_2a: {
    id: "area_2a",
    code: "2A",
    name: "Area 2A \xB7 Hutan Lebat",
    subtitle: "Habitat Hijau (Rekomendasi Lv. 30\u201370)",
    bgPath: "",
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    portals: [
      { id: "p_2a_to_0", x: 75, y: 678, radius: 48, targetArea: "area_0", targetX: 2200, targetY: 1108, label: "Area 0 \xB7 Rumah & Kebun", directionHint: "Barat" },
      { id: "p_2a_to_2b", x: 2320, y: 678, radius: 48, targetArea: "area_2b", targetX: 190, targetY: 678, label: "Area 2B \xB7 Rimba Timur", directionHint: "Timur" }
    ],
    signposts: [],
    roadMarkings: [],
    spawns: [
      { spawnId: "sp_2a_pinsir", speciesId: "pinsir", level: 30, patrolSpeed: 48, waypoints: [{ x: 1560, y: 400 }, { x: 1780, y: 400 }, { x: 1780, y: 500 }, { x: 1560, y: 500 }] },
      { spawnId: "sp_2a_dragonite", speciesId: "dragonite", level: 50, patrolSpeed: 50, waypoints: [{ x: 1050, y: 840 }, { x: 1350, y: 840 }, { x: 1350, y: 980 }, { x: 1050, y: 980 }] },
      { spawnId: "sp_2a_lilligant", speciesId: "lilligant", level: 40, patrolSpeed: 46, waypoints: [{ x: 800, y: 1e3 }, { x: 1050, y: 1e3 }, { x: 1050, y: 1120 }, { x: 800, y: 1120 }] },
      { spawnId: "sp_2a_diancie", speciesId: "diancie", level: 60, patrolSpeed: 46, waypoints: [{ x: 450, y: 840 }, { x: 700, y: 840 }, { x: 700, y: 980 }, { x: 450, y: 980 }] },
      { spawnId: "sp_2a_zarude", speciesId: "zarude", level: 70, patrolSpeed: 50, waypoints: [{ x: 1400, y: 1e3 }, { x: 1650, y: 1e3 }, { x: 1650, y: 1120 }, { x: 1400, y: 1120 }] },
      { spawnId: "sp_2a_chien_pao", speciesId: "chien_pao", level: 70, patrolSpeed: 54, waypoints: [{ x: 1860, y: 480 }, { x: 2080, y: 480 }, { x: 2080, y: 580 }, { x: 1860, y: 580 }] }
    ],
    forageNodes: [
      { id: "fn_2a_1", areaId: "area_2a", x: 700, y: 400, berryId: "sitrus", respawnMinutes: 1440 },
      { id: "fn_2a_2", areaId: "area_2a", x: 1650, y: 850, berryId: "rawst", respawnMinutes: 1440 }
    ]
  },
  area_2b: {
    id: "area_2b",
    code: "2B",
    name: "Area 2B \xB7 Rimba Timur",
    subtitle: "Rimba Timur (Rekomendasi Lv. 30\u201370)",
    bgPath: "",
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    portals: [
      { id: "p_2b_to_2a", x: 75, y: 678, radius: 48, targetArea: "area_2a", targetX: 2200, targetY: 678, label: "Area 2A \xB7 Hutan Lebat", directionHint: "Barat" },
      { id: "p_2b_to_2c", x: 2320, y: 678, radius: 48, targetArea: "area_2c", targetX: 190, targetY: 678, label: "Area 2C \xB7 Lereng Volkanik", directionHint: "Timur" }
    ],
    signposts: [
      { id: "sp_2b_1", x: 1946, y: 620, title: "Poke Training Center", subtitle: "Pusat latihan intensif EXP Area 2B" }
    ],
    roadMarkings: [],
    spawns: [
      { spawnId: "sp_2b_victini", speciesId: "victini", level: 30, patrolSpeed: 50, waypoints: [{ x: 520, y: 400 }, { x: 780, y: 400 }, { x: 780, y: 540 }, { x: 520, y: 540 }] },
      { spawnId: "sp_2b_scolipede", speciesId: "scolipede", level: 40, patrolSpeed: 50, waypoints: [{ x: 1560, y: 400 }, { x: 1780, y: 400 }, { x: 1780, y: 500 }, { x: 1560, y: 500 }] },
      { spawnId: "sp_2b_roserade", speciesId: "roserade", level: 40, patrolSpeed: 48, waypoints: [{ x: 800, y: 1e3 }, { x: 1050, y: 1e3 }, { x: 1050, y: 1120 }, { x: 800, y: 1120 }] },
      { spawnId: "sp_2b_wo_chien", speciesId: "wo_chien", level: 70, patrolSpeed: 50, waypoints: [{ x: 1400, y: 1e3 }, { x: 1650, y: 1e3 }, { x: 1650, y: 1120 }, { x: 1400, y: 1120 }] },
      { spawnId: "sp_2b_rayquaza", speciesId: "rayquaza", level: 70, patrolSpeed: 54, waypoints: [{ x: 950, y: 840 }, { x: 1250, y: 840 }, { x: 1250, y: 980 }, { x: 950, y: 980 }] }
    ],
    forageNodes: [
      { id: "fn_2b_1", areaId: "area_2b", x: 700, y: 400, berryId: "rawst", respawnMinutes: 1440 },
      { id: "fn_2b_2", areaId: "area_2b", x: 1650, y: 850, berryId: "leppa", respawnMinutes: 1440 }
    ]
  },
  area_2c: {
    id: "area_2c",
    code: "2C",
    name: "Area 2C \xB7 Lereng Volkanik",
    subtitle: "Kaki Gunung Api (Rekomendasi Lv. 30\u201370)",
    bgPath: "",
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    portals: [
      { id: "p_2c_to_2b", x: 75, y: 678, radius: 48, targetArea: "area_2b", targetX: 2200, targetY: 678, label: "Area 2B \xB7 Rimba Timur", directionHint: "Barat" },
      { id: "p_2c_to_2d", x: 2320, y: 678, radius: 48, targetArea: "area_2d", targetX: 190, targetY: 678, label: "Area 2D \xB7 Dataran Tinggi Volkanik", directionHint: "Timur" }
    ],
    signposts: [],
    roadMarkings: [],
    spawns: [
      { spawnId: "sp_2c_steelix", speciesId: "steelix", level: 30, patrolSpeed: 38, waypoints: [{ x: 600, y: 420 }, { x: 880, y: 420 }, { x: 880, y: 560 }, { x: 600, y: 560 }] },
      { spawnId: "sp_2c_melmetal", speciesId: "melmetal", level: 50, patrolSpeed: 44, waypoints: [{ x: 500, y: 720 }, { x: 780, y: 720 }, { x: 780, y: 860 }, { x: 500, y: 860 }] },
      { spawnId: "sp_2c_molt", speciesId: "moltres", level: 50, patrolSpeed: 50, waypoints: [{ x: 1350, y: 680 }, { x: 1650, y: 680 }, { x: 1650, y: 840 }, { x: 1350, y: 840 }] },
      { spawnId: "sp_2c_calyrex", speciesId: "calyrex", level: 50, patrolSpeed: 48, waypoints: [{ x: 800, y: 1e3 }, { x: 1050, y: 1e3 }, { x: 1050, y: 1120 }, { x: 800, y: 1120 }] },
      { spawnId: "sp_2c_reshiram", speciesId: "reshiram", level: 70, patrolSpeed: 52, waypoints: [{ x: 1800, y: 420 }, { x: 2100, y: 420 }, { x: 2100, y: 560 }, { x: 1800, y: 560 }] },
      { spawnId: "sp_2c_lugia", speciesId: "lugia", level: 70, patrolSpeed: 50, waypoints: [{ x: 1e3, y: 400 }, { x: 1250, y: 400 }, { x: 1250, y: 540 }, { x: 1e3, y: 540 }] }
    ],
    forageNodes: [
      { id: "fn_2c_1", areaId: "area_2c", x: 800, y: 500, berryId: "leppa", respawnMinutes: 1440 },
      { id: "fn_2c_2", areaId: "area_2c", x: 1600, y: 800, berryId: "sitrus", respawnMinutes: 1440 }
    ]
  },
  area_2d: {
    id: "area_2d",
    code: "2D",
    name: "Area 2D \xB7 Dataran Tinggi Volkanik",
    subtitle: "Kawasan Magma (Rekomendasi Lv. 30\u201370)",
    bgPath: "",
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    portals: [
      { id: "p_2d_to_2c", x: 75, y: 678, radius: 48, targetArea: "area_2c", targetX: 2200, targetY: 678, label: "Area 2C \xB7 Lereng Volkanik", directionHint: "Barat" }
    ],
    signposts: [
      { id: "sp_2d_1", x: 1708, y: 1038, title: "Poke Center & Mart", subtitle: "Pemulihan HP gratis & toko Pok\xE9 Ball Dataran Tinggi" }
    ],
    roadMarkings: [],
    spawns: [
      { spawnId: "sp_2d_lucario", speciesId: "lucario", level: 30, patrolSpeed: 52, waypoints: [{ x: 480, y: 400 }, { x: 740, y: 400 }, { x: 740, y: 540 }, { x: 480, y: 540 }] },
      { spawnId: "sp_2d_zap", speciesId: "zapdos", level: 50, patrolSpeed: 52, waypoints: [{ x: 1200, y: 400 }, { x: 1480, y: 400 }, { x: 1480, y: 540 }, { x: 1200, y: 540 }] },
      { spawnId: "sp_2d_zekrom", speciesId: "zekrom", level: 70, patrolSpeed: 52, waypoints: [{ x: 1650, y: 780 }, { x: 1950, y: 780 }, { x: 1950, y: 940 }, { x: 1650, y: 940 }] },
      { spawnId: "sp_2d_centiskorch", speciesId: "centiskorch", level: 40, patrolSpeed: 48, waypoints: [{ x: 1260, y: 640 }, { x: 1480, y: 640 }, { x: 1480, y: 740 }, { x: 1260, y: 740 }] },
      { spawnId: "sp_2d_ogerpon", speciesId: "ogerpon", level: 70, patrolSpeed: 50, waypoints: [{ x: 800, y: 1e3 }, { x: 1050, y: 1e3 }, { x: 1050, y: 1120 }, { x: 800, y: 1120 }] },
      { spawnId: "sp_2d_groudon", speciesId: "groudon", level: 70, patrolSpeed: 46, waypoints: [{ x: 650, y: 780 }, { x: 950, y: 780 }, { x: 950, y: 940 }, { x: 650, y: 940 }] }
    ],
    forageNodes: [
      { id: "fn_2d_1", areaId: "area_2d", x: 800, y: 500, berryId: "leppa", respawnMinutes: 1440 },
      { id: "fn_2d_2", areaId: "area_2d", x: 1600, y: 800, berryId: "es_abadi", respawnMinutes: 1440 }
    ]
  },
  area_3a: {
    id: "area_3a",
    code: "3A",
    name: "Area 3A \xB7 Pantai & Pelabuhan",
    subtitle: "Pesisir Samudera & Suaka Jirachi (Rekomendasi Lv. 30\u201370)",
    bgPath: "",
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    portals: [
      { id: "p_3a_to_0", x: 1193, y: 73, radius: 48, targetArea: "area_0", targetX: 1193, targetY: 2500, label: "Area 0 \xB7 Rumah & Kebun", directionHint: "Utara" },
      { id: "p_3a_to_3b", x: 2320, y: 672, radius: 48, targetArea: "area_3b", targetX: 195, targetY: 672, label: "Area 3B \xB7 Pesisir Palung Dimensi", directionHint: "Timur" },
      { id: "p_3a_to_3d", x: 75, y: 672, radius: 48, targetArea: "area_3d", targetX: 2210, targetY: 672, label: "Area 3D \xB7 Tanjung Bukit & Samudera", directionHint: "Barat" }
    ],
    signposts: [
      { id: "sp_3a_1", x: 670, y: 605, title: "Poke Training Center", subtitle: "Pusat latihan EXP Pantai Tropis" }
    ],
    roadMarkings: [],
    spawns: [
      { spawnId: "sp_3a_psyduck", speciesId: "psyduck", level: 30, patrolSpeed: 42, waypoints: [{ x: 1100, y: 380 }, { x: 1350, y: 380 }, { x: 1350, y: 520 }, { x: 1100, y: 520 }] },
      { spawnId: "sp_3a_starmie", speciesId: "starmie", level: 40, patrolSpeed: 52, waypoints: [{ x: 500, y: 760 }, { x: 760, y: 760 }, { x: 760, y: 920 }, { x: 500, y: 920 }] },
      { spawnId: "sp_3a_armaldo", speciesId: "armaldo", level: 40, patrolSpeed: 46, waypoints: [{ x: 1440, y: 280 }, { x: 1660, y: 280 }, { x: 1660, y: 380 }, { x: 1440, y: 380 }] },
      { spawnId: "sp_3a_jirachi", speciesId: "jirachi", level: 50, patrolSpeed: 48, waypoints: [{ x: 880, y: 760 }, { x: 1140, y: 760 }, { x: 1140, y: 880 }, { x: 880, y: 880 }] },
      { spawnId: "sp_3a_blastoise", speciesId: "blastoise", level: 40, patrolSpeed: 44, waypoints: [{ x: 800, y: 400 }, { x: 1050, y: 400 }, { x: 1050, y: 540 }, { x: 800, y: 540 }] },
      { spawnId: "sp_3a_dialga", speciesId: "dialga", level: 70, patrolSpeed: 46, waypoints: [{ x: 400, y: 400 }, { x: 650, y: 400 }, { x: 650, y: 540 }, { x: 400, y: 540 }] }
    ],
    forageNodes: [
      { id: "fn_3_1", areaId: "area_3a", x: 750, y: 600, berryId: "oran", respawnMinutes: 1440 },
      { id: "fn_3_2", areaId: "area_3a", x: 1700, y: 650, berryId: "es_abadi", respawnMinutes: 1440 }
    ]
  },
  area_3b: {
    id: "area_3b",
    code: "3B",
    name: "Area 3B \xB7 Pesisir Palung Dimensi",
    subtitle: "Samudera Biru Tua & Lubang Dimensi (Rekomendasi Lv. 30\u201370)",
    bgPath: "",
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    portals: [
      { id: "p_3b_to_3a", x: 75, y: 672, radius: 48, targetArea: "area_3a", targetX: 2200, targetY: 672, label: "Area 3A \xB7 Pantai & Pelabuhan", directionHint: "Barat" }
    ],
    signposts: [
      { id: "sp_3b_dock", x: 902, y: 1095, title: "Dermaga Selatan Area 3B", subtitle: "Pelayaran Kapal ke Pulau Area 3C \xB7 5.000 Koin sekali jalan" }
    ],
    roadMarkings: [],
    spawns: [
      { spawnId: "sp_3b_manaphy", speciesId: "manaphy", level: 30, patrolSpeed: 48, waypoints: [{ x: 260, y: 320 }, { x: 460, y: 320 }, { x: 460, y: 480 }, { x: 260, y: 480 }] },
      { spawnId: "sp_3b_palkia", speciesId: "palkia", level: 70, patrolSpeed: 48, waypoints: [{ x: 520, y: 840 }, { x: 820, y: 840 }, { x: 820, y: 1e3 }, { x: 520, y: 1e3 }] },
      { spawnId: "sp_3b_yveltal", speciesId: "yveltal", level: 70, patrolSpeed: 52, waypoints: [{ x: 1400, y: 800 }, { x: 1650, y: 800 }, { x: 1650, y: 940 }, { x: 1400, y: 940 }] }
    ],
    forageNodes: [
      { id: "fn_3b_1", areaId: "area_3b", x: 850, y: 550, berryId: "es_abadi", respawnMinutes: 1440 },
      { id: "fn_3b_2", areaId: "area_3b", x: 1650, y: 750, berryId: "es_abadi", respawnMinutes: 1440 }
    ]
  },
  area_3c: {
    id: "area_3c",
    code: "3C",
    name: "Area 3C \xB7 Pulau Menara Samudera",
    subtitle: "Pulau Terpisah Akses Kapal 5.000 Koin (Habitat Kleavor, Shaymin, Buzzwole, Zygarde, Solgaleo & Giratina)",
    bgPath: "",
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT * 2,
    portals: [],
    signposts: [
      { id: "sp_3c_dock", x: 356, y: 1264, title: "Dermaga Pulau Area 3C", subtitle: "Kapal penyeberangan kembali ke Area 3B \xB7 5.000 Koin" },
      { id: "sp_3c_tower", x: 1044, y: 1445, title: "Menara Tengah Pulau 3C", subtitle: "Landmark menara pencakar langit di pusat pulau terpencil" }
    ],
    roadMarkings: [],
    spawns: [
      { spawnId: "sp_3c_cleavor", speciesId: "cleavor", level: 40, patrolSpeed: 50, waypoints: [{ x: 540, y: 580 }, { x: 820, y: 580 }, { x: 820, y: 740 }, { x: 540, y: 740 }] },
      { spawnId: "sp_3c_shaymin", speciesId: "shaymin", level: 50, patrolSpeed: 48, waypoints: [{ x: 540, y: 1860 }, { x: 840, y: 1860 }, { x: 840, y: 2040 }, { x: 540, y: 2040 }] },
      { spawnId: "sp_3c_buzzwole", speciesId: "buzzwole", level: 50, patrolSpeed: 50, waypoints: [{ x: 1520, y: 580 }, { x: 1820, y: 580 }, { x: 1820, y: 740 }, { x: 1520, y: 740 }] },
      { spawnId: "sp_3c_zygarde", speciesId: "zygarde", level: 60, patrolSpeed: 48, waypoints: [{ x: 1040, y: 1860 }, { x: 1360, y: 1860 }, { x: 1360, y: 2040 }, { x: 1040, y: 2040 }] },
      { spawnId: "sp_3c_solgaleo", speciesId: "solgaleo", level: 70, patrolSpeed: 52, waypoints: [{ x: 1580, y: 1240 }, { x: 1880, y: 1240 }, { x: 1880, y: 1460 }, { x: 1580, y: 1460 }] },
      { spawnId: "sp_3c_giratina", speciesId: "giratina", level: 70, patrolSpeed: 48, waypoints: [{ x: 1520, y: 1860 }, { x: 1820, y: 1860 }, { x: 1820, y: 2040 }, { x: 1520, y: 2040 }] }
    ],
    forageNodes: [
      { id: "fn_3c_1", areaId: "area_3c", x: 470, y: 1120, berryId: "es_abadi", respawnMinutes: 1440 },
      { id: "fn_3c_2", areaId: "area_3c", x: 1930, y: 1560, berryId: "sitrus", respawnMinutes: 1440 }
    ]
  },
  area_3d: {
    id: "area_3d",
    code: "3D",
    name: "Area 3D \xB7 Tanjung Bukit & Samudera",
    subtitle: "1/4 Daratan Bukit & 3/4 Lautan Samudera \xB7 Habitat Kyogre (Lv. 70)",
    bgPath: "",
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT * 2,
    portals: [
      { id: "p_3d_to_3a", x: 2325, y: 672, radius: 48, targetArea: "area_3a", targetX: 185, targetY: 672, label: "Area 3A \xB7 Pantai & Pelabuhan", directionHint: "Timur" },
      { id: "p_3d_to_underwater", x: 1470, y: 1195, radius: 50, targetArea: "area_underwater", targetX: 255, targetY: 675, label: "Dunia Bawah Laut", directionHint: "Selatan" }
    ],
    signposts: [
      { id: "sp_3d_tunnel", x: 1615, y: 1155, title: "Terowongan Bawah Laut", subtitle: "Gerbang selam menuju scene Dunia Bawah Laut" },
      { id: "sp_3d_ocean", x: 420, y: 780, title: "Samudera Lepas Area 3D", subtitle: "Wilayah perairan luas tempat Primal Kyogre berpatroli" }
    ],
    roadMarkings: [],
    spawns: [
      { spawnId: "sp_3d_kyogre", speciesId: "kyogre", level: 70, patrolSpeed: 48, waypoints: [{ x: 420, y: 720 }, { x: 760, y: 720 }, { x: 760, y: 960 }, { x: 420, y: 960 }] }
    ],
    forageNodes: []
  },
  area_underwater: {
    id: "area_underwater",
    code: "BL",
    name: "Dunia Bawah Laut",
    subtitle: "Ekspedisi Dasar Samudera \xB7 Habitat Eternatus (Lv. 70)",
    bgPath: "",
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    portals: [
      { id: "p_underwater_to_3d", x: 128, y: 675, radius: 52, targetArea: "area_3d", targetX: 1605, targetY: 1215, label: "Area 3D \xB7 Tanjung Bukit & Samudera", directionHint: "Barat" }
    ],
    signposts: [
      { id: "sp_uw_exit", x: 230, y: 585, title: "Terowongan Kembali ke Permukaan", subtitle: "Naik kembali ke ujung tebing tanjung Area 3D" },
      { id: "sp_uw_sanctum", x: 1200, y: 625, title: "Reruntuhan Dasar Samudera", subtitle: "Alun-alun bawah laut tempat berpatrolinya Eternatus" }
    ],
    roadMarkings: [],
    spawns: [
      { spawnId: "sp_uw_eternatus", speciesId: "eternatus", level: 70, patrolSpeed: 52, waypoints: [{ x: 1090, y: 580 }, { x: 1310, y: 580 }, { x: 1310, y: 760 }, { x: 1090, y: 760 }] }
    ],
    forageNodes: []
  },
  area_4a: {
    id: "area_4a",
    code: "4A",
    name: "Area 4A \xB7 Jalan Raya Barat I",
    subtitle: "Jalur Jalan Aspal Lurus Berpaving (Rekomendasi Lv. 30\u201370)",
    bgPath: "",
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    portals: [
      { id: "p_4a_to_1", x: 2320, y: 579, radius: 48, targetArea: "area_1", targetX: 190, targetY: 579, label: "Area 1A \xB7 Kota Pasar", directionHint: "Timur" },
      { id: "p_4a_to_4b", x: 75, y: 579, radius: 48, targetArea: "area_4b", targetX: 2200, targetY: 579, label: "Area 4B \xB7 Jalan Raya Barat II", directionHint: "Barat" },
      { id: "p_4a_to_4d", x: 1200, y: 1279, radius: 48, targetArea: "area_4d", targetX: 4278, targetY: 205, label: "Area 4D \xB7 Kawasan Aspal Luas (Timur)", directionHint: "Selatan" }
    ],
    signposts: [],
    roadMarkings: [],
    spawns: [
      { spawnId: "sp_4a_gengar", speciesId: "gengar", level: 30, patrolSpeed: 50, waypoints: [{ x: 600, y: 340 }, { x: 880, y: 340 }, { x: 880, y: 470 }, { x: 600, y: 470 }] },
      { spawnId: "sp_4a_lapras", speciesId: "lapras", level: 40, patrolSpeed: 42, waypoints: [{ x: 1450, y: 800 }, { x: 1750, y: 800 }, { x: 1750, y: 940 }, { x: 1450, y: 940 }] },
      { spawnId: "sp_4a_lunala", speciesId: "lunala", level: 70, patrolSpeed: 50, waypoints: [{ x: 1e3, y: 340 }, { x: 1280, y: 340 }, { x: 1280, y: 470 }, { x: 1e3, y: 470 }] },
      { spawnId: "sp_4a_baxcalibur", speciesId: "baxcalibur", level: 70, patrolSpeed: 50, waypoints: [{ x: 1380, y: 160 }, { x: 1600, y: 160 }, { x: 1600, y: 260 }, { x: 1380, y: 260 }] },
      { spawnId: "sp_4a_xerneas", speciesId: "xerneas", level: 70, patrolSpeed: 50, waypoints: [{ x: 400, y: 700 }, { x: 650, y: 700 }, { x: 650, y: 840 }, { x: 400, y: 840 }] },
      { spawnId: "sp_4a_suicune", speciesId: "suicune", level: 60, patrolSpeed: 48, waypoints: [{ x: 1200, y: 700 }, { x: 1450, y: 700 }, { x: 1450, y: 840 }, { x: 1200, y: 840 }] }
    ],
    forageNodes: []
  },
  area_4b: {
    id: "area_4b",
    code: "4B",
    name: "Area 4B \xB7 Jalan Raya Barat II",
    subtitle: "Jalur Jalan Aspal Menuju Markas Tim Rocket (Rekomendasi Lv. 30\u201370)",
    bgPath: "",
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    portals: [
      { id: "p_4b_to_4a", x: 2320, y: 579, radius: 48, targetArea: "area_4a", targetX: 190, targetY: 579, label: "Area 4A \xB7 Jalan Raya Barat I", directionHint: "Timur" },
      { id: "p_4b_to_4c", x: 75, y: 579, radius: 48, targetArea: "area_4c", targetX: 2200, targetY: 579, label: "Area 4C \xB7 Markas Tim Rocket", directionHint: "Barat" },
      { id: "p_4b_to_4d", x: 1200, y: 1279, radius: 48, targetArea: "area_4d", targetX: 2400, targetY: 205, label: "Area 4D \xB7 Kawasan Aspal Luas (Tengah)", directionHint: "Selatan" }
    ],
    signposts: [],
    roadMarkings: [],
    spawns: [
      { spawnId: "sp_4b_articuno", speciesId: "articuno", level: 50, patrolSpeed: 50, waypoints: [{ x: 550, y: 350 }, { x: 850, y: 350 }, { x: 850, y: 490 }, { x: 550, y: 490 }] },
      { spawnId: "sp_4b_metagross", speciesId: "metagross", level: 50, patrolSpeed: 46, waypoints: [{ x: 1450, y: 800 }, { x: 1750, y: 800 }, { x: 1750, y: 950 }, { x: 1450, y: 950 }] },
      { spawnId: "sp_4b_kyurem", speciesId: "kyurem", level: 70, patrolSpeed: 48, waypoints: [{ x: 950, y: 500 }, { x: 1250, y: 500 }, { x: 1250, y: 640 }, { x: 950, y: 640 }] },
      { spawnId: "sp_4b_glastrier", speciesId: "glastrier", level: 50, patrolSpeed: 48, waypoints: [{ x: 1380, y: 160 }, { x: 1600, y: 160 }, { x: 1600, y: 260 }, { x: 1380, y: 260 }] },
      { spawnId: "sp_4b_mew", speciesId: "mew", level: 60, patrolSpeed: 48, waypoints: [{ x: 1125, y: 545 }, { x: 1350, y: 545 }, { x: 1350, y: 680 }, { x: 1125, y: 680 }] },
      { spawnId: "sp_4b_entei", speciesId: "entei", level: 60, patrolSpeed: 50, waypoints: [{ x: 400, y: 400 }, { x: 650, y: 400 }, { x: 650, y: 540 }, { x: 400, y: 540 }] },
      { spawnId: "sp_4b_alakazam", speciesId: "alakazam", level: 50, patrolSpeed: 50, waypoints: [{ x: 500, y: 820 }, { x: 760, y: 820 }, { x: 760, y: 960 }, { x: 500, y: 960 }] }
    ],
    forageNodes: []
  },
  area_4c: {
    id: "area_4c",
    code: "4C",
    name: "Area 4C \xB7 Markas Tim Rocket",
    subtitle: "Stadion Besar Markas Tim Rocket (Rekomendasi Lv. 30\u201370)",
    bgPath: "",
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    portals: [
      { id: "p_4c_to_4b", x: 2320, y: 579, radius: 48, targetArea: "area_4b", targetX: 190, targetY: 579, label: "Area 4B \xB7 Jalan Raya Barat II", directionHint: "Timur" },
      { id: "p_4c_to_4d", x: 1200, y: 1279, radius: 48, targetArea: "area_4d", targetX: 222, targetY: 205, label: "Area 4D \xB7 Kawasan Aspal Luas (Barat)", directionHint: "Selatan" }
    ],
    signposts: [],
    roadMarkings: [],
    spawns: [
      { spawnId: "sp_4c_mr_mime", speciesId: "mr_mime", level: 30, patrolSpeed: 46, waypoints: [{ x: 480, y: 200 }, { x: 700, y: 200 }, { x: 700, y: 300 }, { x: 480, y: 300 }] },
      { spawnId: "sp_4c_mr_rime", speciesId: "mr_rime", level: 40, patrolSpeed: 48, waypoints: [{ x: 1320, y: 200 }, { x: 1540, y: 200 }, { x: 1540, y: 300 }, { x: 1320, y: 300 }] },
      { spawnId: "sp_4c_scizor", speciesId: "scizor", level: 40, patrolSpeed: 52, waypoints: [{ x: 1020, y: 160 }, { x: 1240, y: 160 }, { x: 1240, y: 260 }, { x: 1020, y: 260 }] },
      { spawnId: "sp_4c_magearna", speciesId: "magearna", level: 60, patrolSpeed: 48, waypoints: [{ x: 1050, y: 890 }, { x: 1350, y: 890 }, { x: 1350, y: 1010 }, { x: 1050, y: 1010 }] },
      { spawnId: "sp_4c_cresselia", speciesId: "cresselia", level: 60, patrolSpeed: 48, waypoints: [{ x: 1650, y: 890 }, { x: 1950, y: 890 }, { x: 1950, y: 1010 }, { x: 1650, y: 1010 }] }
    ],
    forageNodes: [
      { id: "fn_4c_1", areaId: "area_4c", x: 650, y: 450, berryId: "es_abadi", respawnMinutes: 1440 },
      { id: "fn_4c_2", areaId: "area_4c", x: 1750, y: 450, berryId: "es_abadi", respawnMinutes: 1440 }
    ]
  },
  area_4d: {
    id: "area_4d",
    code: "4D",
    name: "Area 4D \xB7 Kawasan Aspal Luas",
    subtitle: "Kawasan Terbuka Beraspal, Rumput Liar & Bebatuan Kota (Rekomendasi Lv. 30\u201370)",
    bgPath: "",
    width: WORLD_WIDTH * 2,
    height: WORLD_HEIGHT,
    portals: [
      { id: "p_4d_to_4c", x: 222, y: 75, radius: 48, targetArea: "area_4c", targetX: 1200, targetY: 1175, label: "Area 4C \xB7 Markas Tim Rocket", directionHint: "Utara" },
      { id: "p_4d_to_4b", x: 2400, y: 75, radius: 48, targetArea: "area_4b", targetX: 1200, targetY: 1175, label: "Area 4B \xB7 Jalan Raya Barat II", directionHint: "Utara" },
      { id: "p_4d_to_4a", x: 4278, y: 75, radius: 48, targetArea: "area_4a", targetX: 1200, targetY: 1175, label: "Area 4A \xB7 Jalan Raya Barat I", directionHint: "Utara" }
    ],
    signposts: [],
    roadMarkings: [],
    spawns: [
      { spawnId: "sp_4d_meowth", speciesId: "meowth", level: 30, patrolSpeed: 46, waypoints: [{ x: 450, y: 350 }, { x: 700, y: 350 }, { x: 700, y: 480 }, { x: 450, y: 480 }] },
      { spawnId: "sp_4d_arbok", speciesId: "arbok", level: 40, patrolSpeed: 46, waypoints: [{ x: 2450, y: 350 }, { x: 2700, y: 350 }, { x: 2700, y: 480 }, { x: 2450, y: 480 }] },
      { spawnId: "sp_4d_weezing", speciesId: "weezing", level: 40, patrolSpeed: 44, waypoints: [{ x: 3150, y: 350 }, { x: 3400, y: 350 }, { x: 3400, y: 480 }, { x: 3150, y: 480 }] },
      { spawnId: "sp_4d_darkrai", speciesId: "darkrai", level: 50, patrolSpeed: 50, waypoints: [{ x: 3850, y: 350 }, { x: 4100, y: 350 }, { x: 4100, y: 480 }, { x: 3850, y: 480 }] },
      { spawnId: "sp_4d_garchomp", speciesId: "garchomp", level: 70, patrolSpeed: 52, waypoints: [{ x: 3850, y: 660 }, { x: 4150, y: 660 }, { x: 4150, y: 800 }, { x: 3850, y: 800 }] },
      { spawnId: "sp_4d_genesect", speciesId: "genesect", level: 60, patrolSpeed: 54, waypoints: [{ x: 1200, y: 960 }, { x: 1550, y: 960 }, { x: 1550, y: 1120 }, { x: 1200, y: 1120 }] },
      { spawnId: "sp_4d_mewtwo", speciesId: "mewtwo", level: 70, patrolSpeed: 52, waypoints: [{ x: 2950, y: 960 }, { x: 3300, y: 960 }, { x: 3300, y: 1120 }, { x: 2950, y: 1120 }] },
      { spawnId: "sp_4d_marshadow", speciesId: "marshadow", level: 70, patrolSpeed: 52, waypoints: [{ x: 1850, y: 660 }, { x: 2150, y: 660 }, { x: 2150, y: 800 }, { x: 1850, y: 800 }] }
    ],
    forageNodes: []
  }
};
var AREAS = Object.assign(Object.values(areasRecord), areasRecord);
var POKEMON_SPECIES = {
  pikachu: {
    id: "pikachu",
    dexNumber: 25,
    name: "Pikachu",
    category: "basic",
    types: ["Listrik"],
    spritePath: "/assets/aistudio/pikachu_759ceafd.png",
    spriteSize: 64,
    baseHp: 135,
    baseAtk: 64,
    baseDef: 52,
    baseSpd: 102,
    catchRate: 0.45,
    baseExpYield: 112,
    coinReward: 80,
    habitatArea: "area_0",
    recommendedLevel: 30,
    moves: [
      { id: "thunderbolt", name: "Thunderbolt", type: "Listrik", power: 90, accuracy: 100, description: "A strong electrical strike that may paralyze the target." },
      { id: "quick_attack", name: "Quick Attack", type: "Normal", power: 40, accuracy: 100, description: "Lashes out at the target with unrelenting speed." },
      { id: "iron_tail", name: "Iron Tail", type: "Baja", power: 100, accuracy: 75, description: "Swings a steel-hard tail to smash the foe." },
      { id: "thunder", name: "Thunder", type: "Listrik", power: 110, accuracy: 70, description: "A wicked thunderbolt is dropped on the target." }
    ],
    description: "Pok\xE9mon tikus listrik yang lincah dan populer."
  },
  meowth: {
    id: "meowth",
    dexNumber: 52,
    name: "Meowth",
    category: "basic",
    types: ["Normal"],
    spritePath: "/assets/aistudio/Mewth_893353ba.png",
    spriteSize: 64,
    baseHp: 140,
    baseAtk: 52,
    baseDef: 44,
    baseSpd: 100,
    catchRate: 0.5,
    baseExpYield: 98,
    coinReward: 120,
    habitatArea: "area_4d",
    recommendedLevel: 30,
    moves: [
      { id: "scratch", name: "Scratch", type: "Normal", power: 40, accuracy: 100, description: "Hard, sharp claws rake the target." },
      { id: "pay_day", name: "Pay Day", type: "Normal", power: 40, accuracy: 100, description: "Numerous coins are hurled at the foe." },
      { id: "bite", name: "Bite", type: "Normal", power: 60, accuracy: 100, description: "A vicious bite with sharp fangs." },
      { id: "fury_swipes", name: "Fury Swipes", type: "Normal", power: 18, accuracy: 80, description: "Rakes the target with sharp claws 2 to 5 times." }
    ],
    description: "Suka mengumpulkan koin berkilau di malam hari."
  },
  celebi: {
    id: "celebi",
    dexNumber: 251,
    name: "Celebi",
    category: "basic",
    types: ["Psikis", "Rumput"],
    spritePath: "/assets/aistudio/celebi_31384fd4.png",
    spriteSize: 64,
    baseHp: 185,
    baseAtk: 102,
    baseDef: 104,
    baseSpd: 102,
    catchRate: 0.35,
    baseExpYield: 140,
    coinReward: 150,
    habitatArea: "area_0",
    recommendedLevel: 40,
    moves: [
      { id: "psychic", name: "Psychic", type: "Psikis", power: 90, accuracy: 100, description: "The target is hit by a strong telekinetic force." },
      { id: "giga_drain", name: "Giga Drain", type: "Rumput", power: 75, accuracy: 100, description: "A nutrient-draining attack." },
      { id: "future_sight", name: "Future Sight", type: "Psikis", power: 120, accuracy: 100, description: "Captured energy is released two turns later." },
      { id: "leaf_storm", name: "Leaf Storm", type: "Rumput", power: 130, accuracy: 90, description: "Whip-like gusts of sharp leaves." }
    ],
    description: "Penjaga hutan yang mampu menjelajah lintasan waktu."
  },
  victini: {
    id: "victini",
    dexNumber: 494,
    name: "Victini",
    category: "basic",
    types: ["Psikis", "Api"],
    spritePath: "/assets/aistudio/victini_67cbd0d9.png",
    spriteSize: 64,
    baseHp: 182,
    baseAtk: 108,
    baseDef: 99,
    baseSpd: 104,
    catchRate: 0.35,
    baseExpYield: 145,
    coinReward: 160,
    habitatArea: "area_2b",
    recommendedLevel: 30,
    moves: [
      { id: "v_create", name: "V-create", type: "Api", power: 180, accuracy: 95, description: "Emitting fierce flames, the user hurls its body at the target." },
      { id: "psychic", name: "Psychic", type: "Psikis", power: 90, accuracy: 100, description: "Strong telekinetic blast." },
      { id: "fusion_flare", name: "Fusion Flare", type: "Api", power: 100, accuracy: 100, description: "Envelops the target in a massive pillar of fire." },
      { id: "searing_shot", name: "Searing Shot", type: "Api", power: 100, accuracy: 100, description: "Scorches the target with intense fire." }
    ],
    description: "Konon membawa kemenangan mutlak bagi pelatihnya."
  },
  manaphy: {
    id: "manaphy",
    dexNumber: 490,
    name: "Manaphy",
    category: "basic",
    types: ["Air"],
    spritePath: "/assets/aistudio/Manaphy_6329b525.png",
    spriteSize: 64,
    baseHp: 185,
    baseAtk: 102,
    baseDef: 104,
    baseSpd: 102,
    catchRate: 0.35,
    baseExpYield: 140,
    coinReward: 150,
    habitatArea: "area_3b",
    recommendedLevel: 30,
    moves: [
      { id: "surf", name: "Surf", type: "Air", power: 90, accuracy: 100, description: "It swamps the area around the user with a giant wave." },
      { id: "ice_beam", name: "Ice Beam", type: "Es", power: 90, accuracy: 100, description: "A frigid beam of energy freezes the foe." },
      { id: "heart_swap", name: "Heart Swap", type: "Psikis", power: 80, accuracy: 100, description: "Employs a mystic power to switch changes." },
      { id: "hydro_pump", name: "Hydro Pump", type: "Air", power: 110, accuracy: 80, description: "The target is blasted by water under high pressure." }
    ],
    description: "Pangeran samudra yang terlahir di dasar laut dingin."
  },
  venusaur: {
    id: "venusaur",
    dexNumber: 3,
    name: "Venusaur",
    category: "basic",
    types: ["Rumput", "Racun"],
    spritePath: "/assets/aistudio/venusaur_106d0040.png",
    spriteSize: 72,
    baseHp: 180,
    baseAtk: 112,
    baseDef: 106,
    baseSpd: 92,
    catchRate: 0.3,
    baseExpYield: 200,
    coinReward: 200,
    habitatArea: "area_1",
    recommendedLevel: 60,
    moves: [
      { id: "solar_beam", name: "Solar Beam", type: "Rumput", power: 120, accuracy: 100, description: "A two-turn attack absorbing light and releasing a beam." },
      { id: "sludge_bomb", name: "Sludge Bomb", type: "Racun", power: 90, accuracy: 100, description: "Unwholesome sludge is hurled at the target." },
      { id: "giga_drain", name: "Giga Drain", type: "Rumput", power: 75, accuracy: 100, description: "Drains energy while inflicting damage." },
      { id: "earthquake", name: "Earthquake", type: "Tanah", power: 100, accuracy: 100, description: "A violent tremor shakes the earth." }
    ],
    description: "Bunga besar di punggungnya menyerap energi matahari."
  },
  charizard: {
    id: "charizard",
    dexNumber: 6,
    name: "Charizard",
    category: "median",
    types: ["Api", "Terbang"],
    spritePath: "/assets/aistudio/charizard_b6d5b8ee.png",
    spriteSize: 72,
    baseHp: 178,
    baseAtk: 120,
    baseDef: 92,
    baseSpd: 112,
    catchRate: 0.3,
    baseExpYield: 240,
    coinReward: 250,
    habitatArea: "area_1",
    recommendedLevel: 70,
    moves: [
      { id: "flamethrower", name: "Flamethrower", type: "Api", power: 90, accuracy: 100, description: "A fierce blast of fire that scorches the foe." },
      { id: "dragon_claw", name: "Dragon Claw", type: "Naga", power: 80, accuracy: 100, description: "Slashes the target with sharp, huge claws." },
      { id: "air_slash", name: "Air Slash", type: "Terbang", power: 75, accuracy: 95, description: "Attacks with a blade of air that may cause flinching." },
      { id: "fire_blast", name: "Fire Blast", type: "Api", power: 110, accuracy: 85, description: "The target is engulfed in an intense blast of fire." }
    ],
    description: "Menyemburkan api yang sanggup melelehkan batu karang."
  },
  blastoise: {
    id: "blastoise",
    dexNumber: 9,
    name: "Blastoise",
    category: "basic",
    types: ["Air"],
    spritePath: "/assets/aistudio/blastoise_764045ff.png",
    spriteSize: 72,
    baseHp: 179,
    baseAtk: 100,
    baseDef: 118,
    baseSpd: 90,
    catchRate: 0.3,
    baseExpYield: 210,
    coinReward: 220,
    habitatArea: "area_3a",
    recommendedLevel: 60,
    moves: [
      { id: "hydro_pump", name: "Hydro Pump", type: "Air", power: 110, accuracy: 80, description: "High-pressure water blast." },
      { id: "surf", name: "Surf", type: "Air", power: 90, accuracy: 100, description: "Giant tidal wave." },
      { id: "ice_beam", name: "Ice Beam", type: "Es", power: 90, accuracy: 100, description: "Frigid beam of ice." },
      { id: "flash_cannon", name: "Flash Cannon", type: "Baja", power: 80, accuracy: 100, description: "Fires a concentrated burst of light energy." }
    ],
    description: "Meriam air di tempurungnya menembakkan peluru air bertekanan tinggi."
  },
  gardevoir: {
    id: "gardevoir",
    dexNumber: 282,
    name: "Gardevoir",
    category: "basic",
    types: ["Psikis", "Normal"],
    spritePath: "/assets/aistudio/gardevoir_a9540ba0.png",
    spriteSize: 68,
    baseHp: 168,
    baseAtk: 132,
    baseDef: 102,
    baseSpd: 90,
    catchRate: 0.28,
    baseExpYield: 233,
    coinReward: 240,
    habitatArea: "area_1b",
    recommendedLevel: 40,
    moves: [
      { id: "psychic", name: "Psychic", type: "Psikis", power: 90, accuracy: 100, description: "Strong telekinetic blast." },
      { id: "moonblast", name: "Moonblast", type: "Normal", power: 95, accuracy: 100, description: "Borrowing the power of the moon, attacks the target." },
      { id: "shadow_ball", name: "Shadow Ball", type: "Hantu", power: 80, accuracy: 100, description: "Hurls a blob of dark energy." },
      { id: "calm_mind", name: "Calm Mind", type: "Psikis", power: 70, accuracy: 100, description: "Raises focus and mental fortitude." }
    ],
    description: "Akan mempertaruhkan nyawanya demi melindungi pelatih yang dipercayainya."
  },
  gallade: {
    id: "gallade",
    dexNumber: 475,
    name: "Gallade",
    category: "basic",
    types: ["Psikis", "Baja"],
    spritePath: "/assets/aistudio/gallade_520dff2f.png",
    spriteSize: 68,
    baseHp: 168,
    baseAtk: 132,
    baseDef: 102,
    baseSpd: 90,
    catchRate: 0.28,
    baseExpYield: 233,
    coinReward: 240,
    habitatArea: "area_1b",
    recommendedLevel: 50,
    moves: [
      { id: "close_combat", name: "Close Combat", type: "Normal", power: 120, accuracy: 100, description: "The user fights the target up close without guarding." },
      { id: "psycho_cut", name: "Psycho Cut", type: "Psikis", power: 70, accuracy: 100, description: "Tear the target with blades of psychic energy." },
      { id: "leaf_blade", name: "Leaf Blade", type: "Rumput", power: 90, accuracy: 100, description: "Slashes the target with sharp leaves." },
      { id: "iron_head", name: "Iron Head", type: "Baja", power: 80, accuracy: 100, description: "Slams the target with a hard steel-like head." }
    ],
    description: "Ahli pedang yang mengayunkan siku bilahnya bagai pedang katana."
  },
  silvally: {
    id: "silvally",
    dexNumber: 773,
    name: "Silvally",
    category: "median",
    types: ["Normal", "Baja"],
    spritePath: "/assets/aistudio/silvally_750e0c1c.png",
    spriteSize: 72,
    baseHp: 195,
    baseAtk: 110,
    baseDef: 110,
    baseSpd: 110,
    catchRate: 0.25,
    baseExpYield: 240,
    coinReward: 250,
    habitatArea: "area_1d",
    recommendedLevel: 60,
    moves: [
      { id: "multi_attack", name: "Multi-Attack", type: "Normal", power: 120, accuracy: 100, description: "An attack with the power of RKS system." },
      { id: "iron_head", name: "Iron Head", type: "Baja", power: 80, accuracy: 100, description: "Steel-hard headbutt." },
      { id: "crunch", name: "Crunch", type: "Hantu", power: 80, accuracy: 100, description: "Sharp fangs crush the target." },
      { id: "x_scissor", name: "X-Scissor", type: "Serangga", power: 80, accuracy: 100, description: "Slashes the target with crossed scythes." }
    ],
    description: "Diciptakan untuk menandingi kekuatan Pok\xE9mon legendaris kuno."
  },
  steelix: {
    id: "steelix",
    dexNumber: 208,
    name: "Steelix",
    category: "basic",
    types: ["Baja", "Tanah"],
    spritePath: "/assets/aistudio/steelix_cd82cb87.png",
    spriteSize: 76,
    baseHp: 175,
    baseAtk: 96,
    baseDef: 168,
    baseSpd: 36,
    catchRate: 0.3,
    baseExpYield: 185,
    coinReward: 190,
    habitatArea: "area_2c",
    recommendedLevel: 30,
    moves: [
      { id: "iron_tail", name: "Iron Tail", type: "Baja", power: 100, accuracy: 75, description: "Steel-hard heavy tail swing." },
      { id: "earthquake", name: "Earthquake", type: "Tanah", power: 100, accuracy: 100, description: "Violent ground tremor." },
      { id: "rock_slide", name: "Rock Slide", type: "Tanah", power: 75, accuracy: 90, description: "Large boulders are hurled at the target." },
      { id: "crunch", name: "Crunch", type: "Hantu", power: 80, accuracy: 100, description: "Vicious jaw bite." }
    ],
    description: "Tubuhnya yang mengeras akibat tekanan bumi lebih keras dari intan."
  },
  starmie: {
    id: "starmie",
    dexNumber: 121,
    name: "Starmie",
    category: "basic",
    types: ["Air", "Psikis"],
    spritePath: "/assets/aistudio/starmie_4e9cebb6.png",
    spriteSize: 64,
    baseHp: 160,
    baseAtk: 110,
    baseDef: 96,
    baseSpd: 126,
    catchRate: 0.35,
    baseExpYield: 180,
    coinReward: 175,
    habitatArea: "area_3a",
    recommendedLevel: 40,
    moves: [
      { id: "surf", name: "Surf", type: "Air", power: 90, accuracy: 100, description: "Tidal wave assault." },
      { id: "psychic", name: "Psychic", type: "Psikis", power: 90, accuracy: 100, description: "Telekinetic energy pulse." },
      { id: "ice_beam", name: "Ice Beam", type: "Es", power: 90, accuracy: 100, description: "Freezing beam." },
      { id: "thunderbolt", name: "Thunderbolt", type: "Listrik", power: 90, accuracy: 100, description: "Electric shock." }
    ],
    description: "Inti di tengah tubuhnya bersinar dalam tujuh warna pelangi."
  },
  raikou: {
    id: "raikou",
    dexNumber: 243,
    name: "Raikou",
    category: "median",
    types: ["Listrik"],
    spritePath: "/assets/aistudio/raikou_3d7d4b16.png",
    spriteSize: 72,
    baseHp: 192,
    baseAtk: 124,
    baseDef: 98,
    baseSpd: 126,
    catchRate: 0.2,
    baseExpYield: 260,
    coinReward: 280,
    habitatArea: "area_1b",
    recommendedLevel: 60,
    moves: [
      { id: "thunderbolt", name: "Thunderbolt", type: "Listrik", power: 90, accuracy: 100, description: "Strong electrical strike." },
      { id: "thunder", name: "Thunder", type: "Listrik", power: 110, accuracy: 70, description: "Massive lightning bolt." },
      { id: "shadow_ball", name: "Shadow Ball", type: "Hantu", power: 80, accuracy: 100, description: "Dark energy orb." },
      { id: "volt_switch", name: "Volt Switch", type: "Listrik", power: 70, accuracy: 100, description: "Fast electric attack." }
    ],
    description: "Mewujudkan kecepatan kilat dan auman guntur yang mengguncang bumi."
  },
  entei: {
    id: "entei",
    dexNumber: 244,
    name: "Entei",
    category: "median",
    types: ["Api"],
    spritePath: "/assets/aistudio/entei_b5e6bdd7.png",
    spriteSize: 72,
    baseHp: 215,
    baseAtk: 124,
    baseDef: 90,
    baseSpd: 112,
    catchRate: 0.2,
    baseExpYield: 260,
    coinReward: 280,
    habitatArea: "area_4b",
    recommendedLevel: 70,
    moves: [
      { id: "flamethrower", name: "Flamethrower", type: "Api", power: 90, accuracy: 100, description: "Blazing fire stream." },
      { id: "sacred_fire", name: "Sacred Fire", type: "Api", power: 100, accuracy: 95, description: "Mystical fiery explosion." },
      { id: "solar_beam", name: "Solar Beam", type: "Rumput", power: 120, accuracy: 100, description: "Solar energy beam." },
      { id: "fire_blast", name: "Fire Blast", type: "Api", power: 110, accuracy: 85, description: "Intense raging fire." }
    ],
    description: "Konon terlahir dari letusan gunung berapi yang dahsyat."
  },
  suicune: {
    id: "suicune",
    dexNumber: 245,
    name: "Suicune",
    category: "median",
    types: ["Air"],
    spritePath: "/assets/aistudio/suicune_e72657f3.png",
    spriteSize: 72,
    baseHp: 202,
    baseAtk: 102,
    baseDef: 134,
    baseSpd: 98,
    catchRate: 0.2,
    baseExpYield: 260,
    coinReward: 280,
    habitatArea: "area_4a",
    recommendedLevel: 70,
    moves: [
      { id: "surf", name: "Surf", type: "Air", power: 90, accuracy: 100, description: "Massive wave." },
      { id: "hydro_pump", name: "Hydro Pump", type: "Air", power: 110, accuracy: 80, description: "High-pressure water." },
      { id: "ice_beam", name: "Ice Beam", type: "Es", power: 90, accuracy: 100, description: "Freezing ray." },
      { id: "aurora_beam", name: "Aurora Beam", type: "Es", power: 65, accuracy: 100, description: "Rainbow colored chilly ray." }
    ],
    description: "Dapat memurnikan air kotor seketika saat menjejakkan kakinya."
  },
  latias: {
    id: "latias",
    dexNumber: 380,
    name: "Latias",
    category: "median",
    types: ["Naga", "Psikis"],
    spritePath: "/assets/aistudio/latias_2c184ea3.png",
    spriteSize: 68,
    baseHp: 182,
    baseAtk: 120,
    baseDef: 126,
    baseSpd: 124,
    catchRate: 0.18,
    baseExpYield: 270,
    coinReward: 300,
    habitatArea: "area_0",
    recommendedLevel: 50,
    moves: [
      { id: "mist_ball", name: "Mist Ball", type: "Psikis", power: 70, accuracy: 100, description: "A flurry of downy fluffy mist." },
      { id: "dragon_pulse", name: "Dragon Pulse", type: "Naga", power: 85, accuracy: 100, description: "Shockwave of dragon energy." },
      { id: "psychic", name: "Psychic", type: "Psikis", power: 90, accuracy: 100, description: "Telekinetic blast." },
      { id: "ice_beam", name: "Ice Beam", type: "Es", power: 90, accuracy: 100, description: "Freezing beam." }
    ],
    description: "Sangat cerdas dan peka terhadap perasaan manusia."
  },
  latios: {
    id: "latios",
    dexNumber: 381,
    name: "Latios",
    category: "median",
    types: ["Naga", "Psikis"],
    spritePath: "/assets/aistudio/latios_36410fb3.png",
    spriteSize: 68,
    baseHp: 182,
    baseAtk: 138,
    baseDef: 108,
    baseSpd: 124,
    catchRate: 0.18,
    baseExpYield: 270,
    coinReward: 300,
    habitatArea: "area_0",
    recommendedLevel: 50,
    moves: [
      { id: "luster_purge", name: "Luster Purge", type: "Psikis", power: 70, accuracy: 100, description: "Flashes of brilliant light." },
      { id: "draco_meteor", name: "Draco Meteor", type: "Naga", power: 130, accuracy: 90, description: "Comets rain down on the target." },
      { id: "psychic", name: "Psychic", type: "Psikis", power: 90, accuracy: 100, description: "Telekinetic blast." },
      { id: "surf", name: "Surf", type: "Air", power: 90, accuracy: 100, description: "Tidal wave." }
    ],
    description: "Mampu melipat sayapnya dan terbang lebih cepat dari jet tempur."
  },
  zygarde: {
    id: "zygarde",
    dexNumber: 718,
    name: "Zygarde",
    category: "median",
    types: ["Tanah", "Naga"],
    spritePath: "/assets/aistudio/zygarde_1921a4fe.png",
    spriteSize: 72,
    baseHp: 208,
    baseAtk: 112,
    baseDef: 122,
    baseSpd: 108,
    catchRate: 0.18,
    baseExpYield: 280,
    coinReward: 320,
    habitatArea: "area_3c",
    recommendedLevel: 60,
    moves: [
      { id: "thousand_arrows", name: "Thousand Arrows", type: "Tanah", power: 90, accuracy: 100, description: "Earthshaking arrows strike all foes." },
      { id: "thousand_waves", name: "Thousand Waves", type: "Tanah", power: 90, accuracy: 100, description: "Geological waves trap the foe." },
      { id: "dragon_pulse", name: "Dragon Pulse", type: "Naga", power: 85, accuracy: 100, description: "Dragon energy wave." },
      { id: "earthquake", name: "Earthquake", type: "Tanah", power: 100, accuracy: 100, description: "Massive tremor." }
    ],
    description: "Menjaga keseimbangan ekosistem dan mengawasi kedamaian alam."
  },
  articuno: {
    id: "articuno",
    dexNumber: 144,
    name: "Articuno",
    category: "median",
    types: ["Es", "Terbang"],
    spritePath: "/assets/aistudio/articuno_d85d2a2d.png",
    spriteSize: 72,
    baseHp: 192,
    baseAtk: 108,
    baseDef: 132,
    baseSpd: 100,
    catchRate: 0.16,
    baseExpYield: 275,
    coinReward: 320,
    habitatArea: "area_4b",
    recommendedLevel: 30,
    moves: [
      { id: "ice_beam", name: "Ice Beam", type: "Es", power: 90, accuracy: 100, description: "Frigid freezing ray." },
      { id: "blizzard", name: "Blizzard", type: "Es", power: 110, accuracy: 70, description: "Unrelenting freezing snowstorm." },
      { id: "air_slash", name: "Air Slash", type: "Terbang", power: 75, accuracy: 95, description: "Sharp wind blades." },
      { id: "freeze_dry", name: "Freeze-Dry", type: "Es", power: 70, accuracy: 100, description: "Super effective frost." }
    ],
    description: "Burung legendaris yang mengepakkan sayap pembeku udara."
  },
  zapdos: {
    id: "zapdos",
    dexNumber: 145,
    name: "Zapdos",
    category: "median",
    types: ["Listrik", "Terbang"],
    spritePath: "/assets/aistudio/zapdos_6435d62a.png",
    spriteSize: 72,
    baseHp: 192,
    baseAtk: 132,
    baseDef: 100,
    baseSpd: 114,
    catchRate: 0.16,
    baseExpYield: 275,
    coinReward: 320,
    habitatArea: "area_2d",
    recommendedLevel: 40,
    moves: [
      { id: "thunderbolt", name: "Thunderbolt", type: "Listrik", power: 90, accuracy: 100, description: "Strong lightning shock." },
      { id: "thunder", name: "Thunder", type: "Listrik", power: 110, accuracy: 70, description: "Massive thunder strike." },
      { id: "drill_peck", name: "Drill Peck", type: "Terbang", power: 80, accuracy: 100, description: "Spinning beak thrust." },
      { id: "heat_wave", name: "Heat Wave", type: "Api", power: 95, accuracy: 90, description: "Exhales heated breath." }
    ],
    description: "Burung petir legendaris yang terbang di tengah badai petir."
  },
  moltres: {
    id: "moltres",
    dexNumber: 146,
    name: "Moltres",
    category: "median",
    types: ["Api", "Terbang"],
    spritePath: "/assets/aistudio/moltress_f4d46f40.png",
    spriteSize: 72,
    baseHp: 192,
    baseAtk: 134,
    baseDef: 102,
    baseSpd: 104,
    catchRate: 0.16,
    baseExpYield: 275,
    coinReward: 320,
    habitatArea: "area_2c",
    recommendedLevel: 50,
    moves: [
      { id: "flamethrower", name: "Flamethrower", type: "Api", power: 90, accuracy: 100, description: "Blazing stream of fire." },
      { id: "fire_blast", name: "Fire Blast", type: "Api", power: 110, accuracy: 85, description: "Intense fire explosion." },
      { id: "air_slash", name: "Air Slash", type: "Terbang", power: 75, accuracy: 95, description: "Sharp wind blade." },
      { id: "heat_wave", name: "Heat Wave", type: "Api", power: 95, accuracy: 90, description: "Scorching hot wind." }
    ],
    description: "Burung api legendaris yang membawa hawa musim semi hangat."
  },
  terapagos: {
    id: "terapagos",
    dexNumber: 1024,
    name: "Terapagos",
    category: "median",
    types: ["Normal", "Psikis"],
    spritePath: "/assets/aistudio/terapagos_bb3c2dc3.png",
    spriteSize: 72,
    baseHp: 198,
    baseAtk: 120,
    baseDef: 122,
    baseSpd: 94,
    catchRate: 0.15,
    baseExpYield: 270,
    coinReward: 300,
    habitatArea: "area_1d",
    recommendedLevel: 40,
    moves: [
      { id: "terastal_storm", name: "Terastal Storm", type: "Normal", power: 100, accuracy: 100, description: "Prismatic crystal storm." },
      { id: "ancient_power", name: "Ancient Power", type: "Psikis", power: 60, accuracy: 100, description: "Primitive primordial force." },
      { id: "earth_power", name: "Earth Power", type: "Tanah", power: 90, accuracy: 100, description: "Eruptive geothermal power." },
      { id: "psychic", name: "Psychic", type: "Psikis", power: 90, accuracy: 100, description: "Telekinetic blast." }
    ],
    description: "Kura-kura purba yang menyimpan kilau kristal Terastal abadi."
  },
  kyogre: {
    id: "kyogre",
    dexNumber: 382,
    name: "Kyogre",
    category: "strong",
    types: ["Air"],
    spritePath: "/assets/aistudio/Kyogre_e13953ab.png",
    spriteSize: 76,
    baseHp: 204,
    baseAtk: 159,
    baseDef: 133,
    baseSpd: 104,
    catchRate: 0.14,
    baseExpYield: 320,
    coinReward: 380,
    habitatArea: "area_3d",
    recommendedLevel: 70,
    moves: [
      { id: "origin_pulse", name: "Origin Pulse", type: "Air", power: 110, accuracy: 85, description: "Primal deep blue water beams." },
      { id: "surf", name: "Surf", type: "Air", power: 90, accuracy: 100, description: "Massive tidal wave." },
      { id: "ice_beam", name: "Ice Beam", type: "Es", power: 90, accuracy: 100, description: "Frigid freezing ray." },
      { id: "hydro_pump", name: "Hydro Pump", type: "Air", power: 110, accuracy: 80, description: "Massive water blast." }
    ],
    description: "Penguasa lautan yang mampu menaikkan permukaan samudra."
  },
  groudon: {
    id: "groudon",
    dexNumber: 383,
    name: "Groudon",
    category: "strong",
    types: ["Tanah", "Api"],
    spritePath: "/assets/aistudio/Groudon_89be5345.png",
    spriteSize: 76,
    baseHp: 204,
    baseAtk: 159,
    baseDef: 133,
    baseSpd: 104,
    catchRate: 0.14,
    baseExpYield: 320,
    coinReward: 380,
    habitatArea: "area_2d",
    recommendedLevel: 70,
    moves: [
      { id: "precipice_blades", name: "Precipice Blades", type: "Tanah", power: 120, accuracy: 85, description: "Gigantic stone blades from the abyss." },
      { id: "earthquake", name: "Earthquake", type: "Tanah", power: 100, accuracy: 100, description: "Violent ground tremor." },
      { id: "solar_beam", name: "Solar Beam", type: "Rumput", power: 120, accuracy: 100, description: "Blazing solar beam." },
      { id: "fire_blast", name: "Fire Blast", type: "Api", power: 110, accuracy: 85, description: "Intense magma fire." }
    ],
    description: "Penguasa daratan yang sanggup mengeringkan samudra dengan magma."
  },
  golisopod: {
    id: "golisopod",
    dexNumber: 768,
    name: "Golisopod",
    category: "basic",
    types: ["Serangga", "Air"],
    spritePath: "/assets/aistudio/golisopod_f4d7c839.png",
    spriteSize: 72,
    baseHp: 175,
    baseAtk: 135,
    baseDef: 132,
    baseSpd: 48,
    catchRate: 0.25,
    baseExpYield: 240,
    coinReward: 260,
    habitatArea: "area_1c",
    recommendedLevel: 60,
    moves: [
      { id: "first_impression", name: "First Impression", type: "Serangga", power: 90, accuracy: 100, description: "An attack starting with sudden swift impact." },
      { id: "liquidation", name: "Liquidation", type: "Air", power: 85, accuracy: 100, description: "Smashes target with water." },
      { id: "x_scissor", name: "X-Scissor", type: "Serangga", power: 80, accuracy: 100, description: "Crossed scythe slash." },
      { id: "shadow_claw", name: "Shadow Claw", type: "Hantu", power: 70, accuracy: 100, description: "Dark shadowy slash." }
    ],
    description: "Berzirah baja berat dan menyabetkan cakar berkecepatan tinggi."
  },
  rayquaza: {
    id: "rayquaza",
    dexNumber: 384,
    name: "Rayquaza",
    category: "strong",
    types: ["Naga", "Terbang"],
    spritePath: "/assets/aistudio/rayquaza_b40d6a2b.png",
    spriteSize: 78,
    baseHp: 210,
    baseAtk: 175,
    baseDef: 105,
    baseSpd: 112,
    catchRate: 0.12,
    baseExpYield: 340,
    coinReward: 420,
    habitatArea: "area_2b",
    recommendedLevel: 70,
    moves: [
      { id: "dragon_ascent", name: "Dragon Ascent", type: "Terbang", power: 120, accuracy: 100, description: "Soaring emerald plunge from the skies." },
      { id: "outrage", name: "Outrage", type: "Naga", power: 120, accuracy: 100, description: "Rampaging dragon fury." },
      { id: "extreme_speed", name: "Extreme Speed", type: "Normal", power: 80, accuracy: 100, description: "Extreme lightning-fast charge." },
      { id: "draco_meteor", name: "Draco Meteor", type: "Naga", power: 130, accuracy: 90, description: "Heavenly meteor shower." }
    ],
    description: "Terbang di lapisan ozon dan menengahi perseteruan Groudon dan Kyogre."
  },
  lugia: {
    id: "lugia",
    dexNumber: 249,
    name: "Lugia",
    category: "strong",
    types: ["Psikis", "Terbang"],
    spritePath: "/assets/aistudio/lugia_6977890c.png",
    spriteSize: 76,
    baseHp: 210,
    baseAtk: 104,
    baseDef: 164,
    baseSpd: 124,
    catchRate: 0.12,
    baseExpYield: 330,
    coinReward: 400,
    habitatArea: "area_2c",
    recommendedLevel: 70,
    moves: [
      { id: "aeroblast", name: "Aeroblast", type: "Terbang", power: 100, accuracy: 95, description: "A vortex of silver wind." },
      { id: "psychic", name: "Psychic", type: "Psikis", power: 90, accuracy: 100, description: "Telekinetic pressure wave." },
      { id: "hydro_pump", name: "Hydro Pump", type: "Air", power: 110, accuracy: 80, description: "High-pressure water." },
      { id: "ice_beam", name: "Ice Beam", type: "Es", power: 90, accuracy: 100, description: "Frigid freezing ray." }
    ],
    description: "Penjaga lautan yang berdiam di palung laut terdalam."
  },
  ho_oh: {
    id: "ho_oh",
    dexNumber: 250,
    name: "Ho-Oh",
    category: "strong",
    types: ["Api", "Terbang"],
    spritePath: "/assets/aistudio/ho-oh_e5742142.png",
    spriteSize: 76,
    baseHp: 210,
    baseAtk: 146,
    baseDef: 144,
    baseSpd: 104,
    catchRate: 0.12,
    baseExpYield: 330,
    coinReward: 400,
    habitatArea: "area_0",
    recommendedLevel: 70,
    moves: [
      { id: "sacred_fire", name: "Sacred Fire", type: "Api", power: 100, accuracy: 95, description: "Mystical rainbow fire." },
      { id: "brave_bird", name: "Brave Bird", type: "Terbang", power: 120, accuracy: 100, description: "Daring flying charge." },
      { id: "recover", name: "Recover", type: "Normal", power: 60, accuracy: 100, description: "Restores HP." },
      { id: "solar_beam", name: "Solar Beam", type: "Rumput", power: 120, accuracy: 100, description: "Solar energy beam." }
    ],
    description: "Membentangkan sayap pelangi dan konon membawa kebahagiaan abadi."
  },
  mew: {
    id: "mew",
    dexNumber: 151,
    name: "Mew",
    category: "median",
    types: ["Psikis"],
    spritePath: "/assets/aistudio/mew_2285a17c.png",
    spriteSize: 64,
    baseHp: 200,
    baseAtk: 118,
    baseDef: 118,
    baseSpd: 118,
    catchRate: 0.35,
    baseExpYield: 140,
    coinReward: 150,
    habitatArea: "area_4b",
    recommendedLevel: 60,
    moves: [
      { id: "psychic", name: "Psychic", type: "Psikis", power: 90, accuracy: 100, description: "Telekinetic blast." },
      { id: "aura_sphere", name: "Aura Sphere", type: "Psikis", power: 80, accuracy: 100, description: "Concentrated aura blast." },
      { id: "shadow_ball", name: "Shadow Ball", type: "Hantu", power: 80, accuracy: 100, description: "Dark energy orb." },
      { id: "ancient_power", name: "Ancient Power", type: "Psikis", power: 60, accuracy: 100, description: "Primitive force." }
    ],
    description: "Pok\xE9mon misterius yang menyimpan gen seluruh Pok\xE9mon."
  },
  nihilego: {
    id: "nihilego",
    dexNumber: 793,
    name: "Nihilego",
    category: "median",
    types: ["Racun", "Tanah"],
    spritePath: "/assets/aistudio/nihilego_0d294ba9.png",
    spriteSize: 70,
    baseHp: 209,
    baseAtk: 132,
    baseDef: 92,
    baseSpd: 108,
    catchRate: 0.15,
    baseExpYield: 290,
    coinReward: 350,
    habitatArea: "area_1d",
    recommendedLevel: 50,
    moves: [
      { id: "sludge_wave", name: "Sludge Wave", type: "Racun", power: 95, accuracy: 100, description: "Toxic sludge wave." },
      { id: "power_gem", name: "Power Gem", type: "Psikis", power: 80, accuracy: 100, description: "Gemstone flash." },
      { id: "acid_spray", name: "Acid Spray", type: "Racun", power: 40, accuracy: 100, description: "Corrosive acid spit." },
      { id: "psybeam", name: "Psybeam", type: "Psikis", power: 65, accuracy: 100, description: "Psychic beam." }
    ],
    description: "Ultra Beast mirip ubur-ubur kaca dari lubang cacing dimensi."
  },
  dialga: {
    id: "dialga",
    dexNumber: 483,
    name: "Dialga",
    category: "strong",
    types: ["Baja", "Naga"],
    spritePath: "/assets/aistudio/dialga_34d234ee.png",
    spriteSize: 78,
    baseHp: 206,
    baseAtk: 165,
    baseDef: 128,
    baseSpd: 106,
    catchRate: 0.1,
    baseExpYield: 360,
    coinReward: 500,
    habitatArea: "area_3a",
    recommendedLevel: 70,
    isBoss: true,
    moves: [
      { id: "roar_of_time", name: "Roar of Time", type: "Naga", power: 150, accuracy: 90, description: "Time-distorting cosmic roar." },
      { id: "flash_cannon", name: "Flash Cannon", type: "Baja", power: 80, accuracy: 100, description: "Metal light beam." },
      { id: "earth_power", name: "Earth Power", type: "Tanah", power: 90, accuracy: 100, description: "Geothermal eruption." },
      { id: "ancient_power", name: "Ancient Power", type: "Psikis", power: 60, accuracy: 100, description: "Primal force." }
    ],
    description: "Dewa pengendali aliran waktu di alam semesta."
  },
  palkia: {
    id: "palkia",
    dexNumber: 484,
    name: "Palkia",
    category: "strong",
    types: ["Air", "Naga"],
    spritePath: "/assets/aistudio/palkia_2c7827e8.png",
    spriteSize: 78,
    baseHp: 196,
    baseAtk: 165,
    baseDef: 128,
    baseSpd: 116,
    catchRate: 0.1,
    baseExpYield: 360,
    coinReward: 500,
    habitatArea: "area_3b",
    recommendedLevel: 70,
    isBoss: true,
    moves: [
      { id: "spacial_rend", name: "Spacial Rend", type: "Naga", power: 100, accuracy: 95, description: "Dimension-splitting slash." },
      { id: "hydro_pump", name: "Hydro Pump", type: "Air", power: 110, accuracy: 80, description: "High-pressure water blast." },
      { id: "earth_power", name: "Earth Power", type: "Tanah", power: 90, accuracy: 100, description: "Geothermal energy." },
      { id: "aura_sphere", name: "Aura Sphere", type: "Psikis", power: 80, accuracy: 100, description: "Aura blast." }
    ],
    description: "Dewa penguasa dimensi dan ruang tanpa batas."
  },
  giratina: {
    id: "giratina",
    dexNumber: 487,
    name: "Giratina",
    category: "strong",
    types: ["Hantu", "Naga"],
    spritePath: "/assets/aistudio/giratina_a43e1563.png",
    spriteSize: 80,
    baseHp: 254,
    baseAtk: 114,
    baseDef: 136,
    baseSpd: 102,
    catchRate: 0.08,
    baseExpYield: 380,
    coinReward: 550,
    habitatArea: "area_3c",
    recommendedLevel: 70,
    isBoss: true,
    moves: [
      { id: "shadow_force", name: "Shadow Force", type: "Hantu", power: 120, accuracy: 100, description: "Disappearing into shadow and striking." },
      { id: "dragon_pulse", name: "Dragon Pulse", type: "Naga", power: 85, accuracy: 100, description: "Dragon shockwave." },
      { id: "earth_power", name: "Earth Power", type: "Tanah", power: 90, accuracy: 100, description: "Earth tremor." },
      { id: "aura_sphere", name: "Aura Sphere", type: "Psikis", power: 80, accuracy: 100, description: "Aura sphere." }
    ],
    description: "Penguasa Dunia Terbalik yang mengawasi bayangan semesta."
  },
  miraidon: {
    id: "miraidon",
    dexNumber: 1008,
    name: "Miraidon",
    category: "strong",
    types: ["Listrik", "Naga"],
    spritePath: "/assets/aistudio/miraidon_8587d2dd.png",
    spriteSize: 76,
    baseHp: 200,
    baseAtk: 142,
    baseDef: 118,
    baseSpd: 146,
    catchRate: 0.1,
    baseExpYield: 370,
    coinReward: 520,
    habitatArea: "area_1b",
    recommendedLevel: 70,
    isBoss: true,
    moves: [
      { id: "electro_drift", name: "Electro Drift", type: "Listrik", power: 100, accuracy: 100, description: "Futuristic electric charge." },
      { id: "dragon_pulse", name: "Dragon Pulse", type: "Naga", power: 85, accuracy: 100, description: "Dragon shockwave." },
      { id: "flash_cannon", name: "Flash Cannon", type: "Baja", power: 80, accuracy: 100, description: "Metal flash." },
      { id: "hyper_beam", name: "Hyper Beam", type: "Normal", power: 150, accuracy: 90, description: "Ultimate destructive beam." }
    ],
    description: "Pok\xE9mon futuristik berenergi hadron berkecepatan kilat."
  },
  arbok: {
    id: "arbok",
    dexNumber: 24,
    name: "Arbok",
    category: "basic",
    types: ["Racun"],
    spritePath: "/assets/aistudio/arbok_f1e38593.png",
    spriteSize: 68,
    baseHp: 160,
    baseAtk: 102,
    baseDef: 84,
    baseSpd: 90,
    catchRate: 0.2,
    baseExpYield: 240,
    coinReward: 250,
    habitatArea: "area_4d",
    recommendedLevel: 40,
    moves: [
      { id: "poison_jab", name: "Poison Jab", type: "Racun", power: 80, accuracy: 100, description: "Venomous stabbing strike." },
      { id: "crunch", name: "Crunch", type: "Hantu", power: 80, accuracy: 100, description: "Vicious bite." },
      { id: "gunk_shot", name: "Gunk Shot", type: "Racun", power: 120, accuracy: 80, description: "Filthy toxic sludge shot." },
      { id: "earthquake", name: "Earthquake", type: "Tanah", power: 100, accuracy: 100, description: "Ground tremor." }
    ],
    description: "Penjaga garis pertahanan Markas Tim Rocket."
  },
  weezing: {
    id: "weezing",
    dexNumber: 110,
    name: "Weezing",
    category: "basic",
    types: ["Racun"],
    spritePath: "/assets/aistudio/weezing_2ea5a510.png",
    spriteSize: 68,
    baseHp: 165,
    baseAtk: 102,
    baseDef: 112,
    baseSpd: 70,
    catchRate: 0.2,
    baseExpYield: 245,
    coinReward: 260,
    habitatArea: "area_4d",
    recommendedLevel: 40,
    moves: [
      { id: "sludge_bomb", name: "Sludge Bomb", type: "Racun", power: 90, accuracy: 100, description: "Toxic sludge blast." },
      { id: "dark_pulse", name: "Dark Pulse", type: "Hantu", power: 80, accuracy: 100, description: "Horrific dark wave." },
      { id: "flamethrower", name: "Flamethrower", type: "Api", power: 90, accuracy: 100, description: "Hot fire stream." },
      { id: "thunderbolt", name: "Thunderbolt", type: "Listrik", power: 90, accuracy: 100, description: "Electric shock." }
    ],
    description: "Menyemburkan gas beracun pekat di dalam benteng Tim Rocket."
  },
  genesect: {
    id: "genesect",
    dexNumber: 649,
    name: "Genesect",
    category: "median",
    types: ["Serangga", "Baja"],
    spritePath: "/assets/aistudio/genesect_7ea39dd9.png",
    spriteSize: 74,
    baseHp: 175,
    baseAtk: 144,
    baseDef: 112,
    baseSpd: 118,
    catchRate: 0.1,
    baseExpYield: 400,
    coinReward: 600,
    habitatArea: "area_4d",
    recommendedLevel: 70,
    isBoss: true,
    moves: [
      { id: "techno_blast", name: "Techno Blast", type: "Baja", power: 120, accuracy: 100, description: "High-tech canon shot." },
      { id: "bug_buzz", name: "Bug Buzz", type: "Serangga", power: 90, accuracy: 100, description: "Vibrating insect sound wave." },
      { id: "flash_cannon", name: "Flash Cannon", type: "Baja", power: 80, accuracy: 100, description: "Steel light beam." },
      { id: "flamethrower", name: "Flamethrower", type: "Api", power: 90, accuracy: 100, description: "Built-in flamethrower." }
    ],
    description: "Pok\xE9mon purba yang dimodifikasi oleh Tim Rocket dengan meriam punggung canggih."
  },
  mewtwo: {
    id: "mewtwo",
    dexNumber: 150,
    name: "Mewtwo",
    category: "strong",
    types: ["Psikis"],
    spritePath: "/assets/aistudio/mewtwo_d99adeb9.png",
    spriteSize: 76,
    baseHp: 208,
    baseAtk: 160,
    baseDef: 102,
    baseSpd: 142,
    catchRate: 0.1,
    baseExpYield: 420,
    coinReward: 700,
    habitatArea: "area_4d",
    recommendedLevel: 70,
    isBoss: true,
    moves: [
      { id: "psystrike", name: "Psystrike", type: "Psikis", power: 100, accuracy: 100, description: "Mystic psychic shockwave." },
      { id: "shadow_ball", name: "Shadow Ball", type: "Hantu", power: 80, accuracy: 100, description: "Dark energy orb." },
      { id: "aura_sphere", name: "Aura Sphere", type: "Psikis", power: 80, accuracy: 100, description: "Focused aura blast." },
      { id: "ice_beam", name: "Ice Beam", type: "Es", power: 90, accuracy: 100, description: "Freezing ray." }
    ],
    description: "Hasil rekayasa genetika puncak Tim Rocket berdaya tempur mutlak."
  },
  eevee: {
    id: "eevee",
    dexNumber: 133,
    name: "Eevee",
    category: "basic",
    types: ["Normal"],
    spritePath: "/assets/aistudio/evee_33ea993d.png",
    spriteSize: 64,
    baseHp: 155,
    baseAtk: 63,
    baseDef: 68,
    baseSpd: 64,
    catchRate: 0.45,
    baseExpYield: 92,
    coinReward: 70,
    habitatArea: "area_1d",
    recommendedLevel: 30,
    moves: [
      { id: "swift", name: "Swift", type: "Normal", power: 60, accuracy: 100, description: "Star-shaped rays." },
      { id: "bite", name: "Bite", type: "Hantu", power: 60, accuracy: 100, description: "Sharp fangs." },
      { id: "quick_attack", name: "Quick Attack", type: "Normal", power: 40, accuracy: 100, description: "Fast rush." },
      { id: "shadow_ball", name: "Shadow Ball", type: "Hantu", power: 80, accuracy: 100, description: "Shadow orb." }
    ],
    description: "Pok\xE9mon rubah kecil yang memiliki potensi genetik luar biasa."
  },
  jigglypuff: {
    id: "jigglypuff",
    dexNumber: 39,
    name: "Jigglypuff",
    category: "basic",
    types: ["Normal"],
    spritePath: "/assets/aistudio/jigglypuff_2d8fa642.png",
    spriteSize: 64,
    baseHp: 215,
    baseAtk: 50,
    baseDef: 25,
    baseSpd: 22,
    catchRate: 0.5,
    baseExpYield: 85,
    coinReward: 60,
    habitatArea: "area_1",
    recommendedLevel: 40,
    moves: [
      { id: "sing", name: "Sing", type: "Normal", power: 50, accuracy: 100, description: "Lullaby soothing sound." },
      { id: "body_slam", name: "Body Slam", type: "Normal", power: 85, accuracy: 100, description: "Heavy weight hit." },
      { id: "hyper_voice", name: "Hyper Voice", type: "Normal", power: 90, accuracy: 100, description: "Loud shouting sound wave." },
      { id: "moonblast", name: "Moonblast", type: "Normal", power: 95, accuracy: 100, description: "Lunar power blast." }
    ],
    description: "Menyanyikan lagu lembut untuk menidurkan lawannya."
  },
  ditto: {
    id: "ditto",
    dexNumber: 132,
    name: "Ditto",
    category: "basic",
    types: ["Normal"],
    spritePath: "/assets/aistudio/ditto_5f7be2f2.png",
    spriteSize: 64,
    baseHp: 148,
    baseAtk: 58,
    baseDef: 58,
    baseSpd: 58,
    catchRate: 0.35,
    baseExpYield: 100,
    coinReward: 90,
    habitatArea: "area_1",
    recommendedLevel: 30,
    moves: [
      { id: "transform", name: "Transform", type: "Normal", power: 60, accuracy: 100, description: "Copies opponent." },
      { id: "struggle", name: "Struggle", type: "Normal", power: 50, accuracy: 100, description: "Desperate attack." },
      { id: "tackle", name: "Tackle", type: "Normal", power: 40, accuracy: 100, description: "Charging slam." },
      { id: "double_slap", name: "Double Slap", type: "Normal", power: 25, accuracy: 85, description: "Repeated slapping." }
    ],
    description: "Mampu menyalin struktur sel lawan untuk mengubah wujud."
  },
  mimikyu: {
    id: "mimikyu",
    dexNumber: 778,
    name: "Mimikyu",
    category: "basic",
    types: ["Hantu", "Normal"],
    spritePath: "/assets/aistudio/mimikyu_3f368b3f.png",
    spriteSize: 68,
    baseHp: 155,
    baseAtk: 105,
    baseDef: 100,
    baseSpd: 106,
    catchRate: 0.25,
    baseExpYield: 175,
    coinReward: 180,
    habitatArea: "area_1c",
    recommendedLevel: 30,
    moves: [
      { id: "shadow_claw", name: "Shadow Claw", type: "Hantu", power: 70, accuracy: 100, description: "Shadow slashing strike." },
      { id: "play_rough", name: "Play Rough", type: "Normal", power: 90, accuracy: 90, description: "Rough rough rough play." },
      { id: "shadow_ball", name: "Shadow Ball", type: "Hantu", power: 80, accuracy: 100, description: "Dark energy orb." },
      { id: "drain_punch", name: "Drain Punch", type: "Normal", power: 75, accuracy: 100, description: "Absorbing punch." }
    ],
    description: "Menyamar di balik kain lusuh agar dicintai orang."
  },
  lapras: {
    id: "lapras",
    dexNumber: 131,
    name: "Lapras",
    category: "basic",
    types: ["Air", "Es"],
    spritePath: "/assets/aistudio/lapras_ffd98849.png",
    spriteSize: 76,
    baseHp: 230,
    baseAtk: 98,
    baseDef: 100,
    baseSpd: 70,
    catchRate: 0.2,
    baseExpYield: 210,
    coinReward: 230,
    habitatArea: "area_4a",
    recommendedLevel: 40,
    moves: [
      { id: "surf", name: "Surf", type: "Air", power: 90, accuracy: 100, description: "Tidal wave." },
      { id: "ice_beam", name: "Ice Beam", type: "Es", power: 90, accuracy: 100, description: "Freezing ray." },
      { id: "thunderbolt", name: "Thunderbolt", type: "Listrik", power: 90, accuracy: 100, description: "Electric shock." },
      { id: "psychic", name: "Psychic", type: "Psikis", power: 90, accuracy: 100, description: "Telekinetic blast." }
    ],
    description: "Sangat cerdas dan senang mengangkut orang di punggungnya."
  },
  greninja: {
    id: "greninja",
    dexNumber: 658,
    name: "Greninja",
    category: "median",
    types: ["Air"],
    spritePath: "/assets/aistudio/geninja_e88f4590.png",
    spriteSize: 72,
    baseHp: 172,
    baseAtk: 118,
    baseDef: 78,
    baseSpd: 134,
    catchRate: 0.18,
    baseExpYield: 240,
    coinReward: 280,
    habitatArea: "area_0",
    recommendedLevel: 60,
    moves: [
      { id: "water_shuriken", name: "Water Shuriken", type: "Air", power: 75, accuracy: 100, description: "Water throwing stars." },
      { id: "night_slash", name: "Night Slash", type: "Hantu", power: 70, accuracy: 100, description: "Slashes in the dark." },
      { id: "ice_beam", name: "Ice Beam", type: "Es", power: 90, accuracy: 100, description: "Frigid ray." },
      { id: "extrasensory", name: "Extrasensory", type: "Psikis", power: 80, accuracy: 100, description: "Mysterious psychic power." }
    ],
    description: "Bergerak lincah bagai bayangan dan melempar shuriken air."
  },
  lucario: {
    id: "lucario",
    dexNumber: 448,
    name: "Lucario",
    category: "basic",
    types: ["Baja"],
    spritePath: "/assets/aistudio/lucario_8c5064f1.png",
    spriteSize: 72,
    baseHp: 170,
    baseAtk: 132,
    baseDef: 82,
    baseSpd: 104,
    catchRate: 0.18,
    baseExpYield: 240,
    coinReward: 280,
    habitatArea: "area_2d",
    recommendedLevel: 30,
    moves: [
      { id: "aura_sphere", name: "Aura Sphere", type: "Psikis", power: 80, accuracy: 100, description: "Focused aura blast." },
      { id: "flash_cannon", name: "Flash Cannon", type: "Baja", power: 80, accuracy: 100, description: "Steel light beam." },
      { id: "close_combat", name: "Close Combat", type: "Normal", power: 120, accuracy: 100, description: "Fierce melee combat." },
      { id: "dragon_pulse", name: "Dragon Pulse", type: "Naga", power: 85, accuracy: 100, description: "Dragon shockwave." }
    ],
    description: "Dapat merasakan aura perasaan makhluk lain dari kejauhan."
  },
  gengar: {
    id: "gengar",
    dexNumber: 94,
    name: "Gengar",
    category: "basic",
    types: ["Hantu", "Racun"],
    spritePath: "/assets/aistudio/gengar_b6549b80.png",
    spriteSize: 72,
    baseHp: 160,
    baseAtk: 136,
    baseDef: 76,
    baseSpd: 120,
    catchRate: 0.2,
    baseExpYield: 225,
    coinReward: 250,
    habitatArea: "area_4a",
    recommendedLevel: 30,
    moves: [
      { id: "shadow_ball", name: "Shadow Ball", type: "Hantu", power: 80, accuracy: 100, description: "Dark energy orb." },
      { id: "sludge_bomb", name: "Sludge Bomb", type: "Racun", power: 90, accuracy: 100, description: "Toxic sludge blast." },
      { id: "thunderbolt", name: "Thunderbolt", type: "Listrik", power: 90, accuracy: 100, description: "Electric shock." },
      { id: "psychic", name: "Psychic", type: "Psikis", power: 90, accuracy: 100, description: "Telekinetic blast." }
    ],
    description: "Bersembunyi dalam bayangan kamar untuk menakuti orang."
  },
  garchomp: {
    id: "garchomp",
    dexNumber: 445,
    name: "Garchomp",
    category: "strong",
    types: ["Naga", "Tanah"],
    spritePath: "/assets/aistudio/grachomp_c9122fe2.png",
    spriteSize: 76,
    baseHp: 208,
    baseAtk: 138,
    baseDef: 102,
    baseSpd: 114,
    catchRate: 0.15,
    baseExpYield: 270,
    coinReward: 320,
    habitatArea: "area_4d",
    recommendedLevel: 70,
    moves: [
      { id: "dragon_claw", name: "Dragon Claw", type: "Naga", power: 80, accuracy: 100, description: "Dragon slash." },
      { id: "earthquake", name: "Earthquake", type: "Tanah", power: 100, accuracy: 100, description: "Ground tremor." },
      { id: "stone_edge", name: "Stone Edge", type: "Tanah", power: 100, accuracy: 80, description: "Sharp stone stab." },
      { id: "outrage", name: "Outrage", type: "Naga", power: 120, accuracy: 100, description: "Rampaging dragon fury." }
    ],
    description: "Terbang dengan kecepatan setara jet tempur."
  },
  mega_mewtwo_x: {
    id: "mega_mewtwo_x",
    dexNumber: 1501,
    name: "Mega Mewtwo X",
    category: "strong",
    types: ["Psikis", "Baja"],
    spritePath: "/assets/aistudio/mega_mewtwo_x_1bbe2d29.png",
    spriteSize: 78,
    baseHp: 211,
    baseAtk: 207,
    baseDef: 115,
    baseSpd: 149,
    catchRate: 0.02,
    baseExpYield: 480,
    coinReward: 850,
    habitatArea: "area_4d",
    recommendedLevel: 70,
    isBoss: true,
    uncatchable: true,
    moves: [
      { id: "psystrike", name: "Psystrike", type: "Psikis", power: 100, accuracy: 100, description: "Mystic psychic shockwave." },
      { id: "close_combat", name: "Close Combat", type: "Normal", power: 120, accuracy: 100, description: "Fierce melee combat." },
      { id: "earthquake", name: "Earthquake", type: "Tanah", power: 100, accuracy: 100, description: "Ground tremor." },
      { id: "rock_slide", name: "Rock Slide", type: "Tanah", power: 75, accuracy: 90, description: "Boulder slide." }
    ],
    description: "Wujud Mega Evolusi fisik Mewtwo dengan pertahanan baja dan pukulan dahsyat."
  },
  mega_mewtwo_y: {
    id: "mega_mewtwo_y",
    dexNumber: 1502,
    name: "Mega Mewtwo Y",
    category: "strong",
    types: ["Psikis"],
    spritePath: "/assets/aistudio/mega_mewtwo_y_152e53b1.png",
    spriteSize: 78,
    baseHp: 210,
    baseAtk: 207,
    baseDef: 107,
    baseSpd: 158,
    catchRate: 0.02,
    baseExpYield: 480,
    coinReward: 850,
    habitatArea: "area_4d",
    recommendedLevel: 70,
    isBoss: true,
    uncatchable: true,
    moves: [
      { id: "psystrike", name: "Psystrike", type: "Psikis", power: 100, accuracy: 100, description: "Mystic psychic shockwave." },
      { id: "shadow_ball", name: "Shadow Ball", type: "Hantu", power: 80, accuracy: 100, description: "Dark energy orb." },
      { id: "aura_sphere", name: "Aura Sphere", type: "Psikis", power: 80, accuracy: 100, description: "Focused aura blast." },
      { id: "ice_beam", name: "Ice Beam", type: "Es", power: 90, accuracy: 100, description: "Freezing ray." }
    ],
    description: "Wujud Mega Evolusi spesial Mewtwo dengan kekuatan psikis melampaui batas."
  },
  psyduck: {
    id: "psyduck",
    dexNumber: 54,
    name: "Psyduck",
    category: "basic",
    types: ["Air"],
    spritePath: "/assets/aistudio/psyduck_87110a75.png",
    spriteSize: 64,
    baseHp: 150,
    baseAtk: 74,
    baseDef: 58,
    baseSpd: 64,
    catchRate: 0.5,
    baseExpYield: 140,
    coinReward: 25,
    habitatArea: "area_3a",
    recommendedLevel: 30,
    moves: [
      { id: "water_gun", name: "Water Gun", type: "Air", power: 40, accuracy: 100, description: "Water jet." },
      { id: "confusion", name: "Confusion", type: "Psikis", power: 50, accuracy: 100, description: "Weak psychic wave." },
      { id: "surf", name: "Surf", type: "Air", power: 90, accuracy: 100, description: "Tidal wave." },
      { id: "ice_beam", name: "Ice Beam", type: "Es", power: 90, accuracy: 100, description: "Freezing beam." }
    ],
    description: "Selalu menderita sakit kepala yang memicu kekuatan psikis laten."
  },
  snorlax: {
    id: "snorlax",
    dexNumber: 143,
    name: "Snorlax",
    category: "median",
    types: ["Normal"],
    spritePath: "/assets/aistudio/snorlax_1afd32e5.png",
    spriteSize: 72,
    baseHp: 260,
    baseAtk: 116,
    baseDef: 98,
    baseSpd: 36,
    catchRate: 0.15,
    baseExpYield: 240,
    coinReward: 150,
    habitatArea: "area_1b",
    recommendedLevel: 30,
    moves: [
      { id: "body_slam", name: "Body Slam", type: "Normal", power: 85, accuracy: 100, description: "Heavy weight hit." },
      { id: "earthquake", name: "Earthquake", type: "Tanah", power: 100, accuracy: 100, description: "Ground tremor." },
      { id: "hyper_beam", name: "Hyper Beam", type: "Normal", power: 150, accuracy: 90, description: "Ultimate destructive beam." },
      { id: "crunch", name: "Crunch", type: "Hantu", power: 80, accuracy: 100, description: "Vicious bite." }
    ],
    description: "Tidur dan makan adalah rutinitas utamanya setiap hari."
  },
  dragonite: {
    id: "dragonite",
    dexNumber: 149,
    name: "Dragonite",
    category: "median",
    types: ["Naga", "Terbang"],
    spritePath: "/assets/aistudio/dragonite_4bd7549c.png",
    spriteSize: 76,
    baseHp: 195,
    baseAtk: 147,
    baseDef: 114,
    baseSpd: 96,
    catchRate: 0.1,
    baseExpYield: 270,
    coinReward: 200,
    habitatArea: "area_2a",
    recommendedLevel: 40,
    moves: [
      { id: "dragon_claw", name: "Dragon Claw", type: "Naga", power: 80, accuracy: 100, description: "Dragon slash." },
      { id: "outrage", name: "Outrage", type: "Naga", power: 120, accuracy: 100, description: "Rampaging dragon fury." },
      { id: "hurricane", name: "Hurricane", type: "Terbang", power: 110, accuracy: 70, description: "Fierce hurricane wind." },
      { id: "surf", name: "Surf", type: "Air", power: 90, accuracy: 100, description: "Tidal wave." }
    ],
    description: "Naga laut baik hati yang mengelilingi lautan luas."
  },
  zoroark: {
    id: "zoroark",
    dexNumber: 571,
    name: "Zoroark",
    category: "basic",
    types: ["Hantu"],
    spritePath: "/assets/aistudio/zoroark_b9dc530c.png",
    spriteSize: 72,
    baseHp: 160,
    baseAtk: 132,
    baseDef: 70,
    baseSpd: 116,
    catchRate: 0.2,
    baseExpYield: 230,
    coinReward: 140,
    habitatArea: "area_1c",
    recommendedLevel: 40,
    moves: [
      { id: "night_daze", name: "Night Daze", type: "Hantu", power: 85, accuracy: 95, description: "Dark illusions shockwave." },
      { id: "shadow_ball", name: "Shadow Ball", type: "Hantu", power: 80, accuracy: 100, description: "Dark energy orb." },
      { id: "flamethrower", name: "Flamethrower", type: "Api", power: 90, accuracy: 100, description: "Blazing fire." },
      { id: "sludge_bomb", name: "Sludge Bomb", type: "Racun", power: 90, accuracy: 100, description: "Toxic sludge blast." }
    ],
    description: "Melindungi kumpulannya dengan menciptakan ilusi massal."
  },
  blaziken: {
    id: "blaziken",
    dexNumber: 257,
    name: "Blaziken",
    category: "basic",
    types: ["Api", "Normal"],
    spritePath: "/assets/aistudio/blaziken_56fc2d08.png",
    spriteSize: 72,
    baseHp: 180,
    baseAtk: 136,
    baseDef: 82,
    baseSpd: 94,
    catchRate: 0.15,
    baseExpYield: 240,
    coinReward: 160,
    habitatArea: "area_1c",
    recommendedLevel: 50,
    moves: [
      { id: "blaze_kick", name: "Blaze Kick", type: "Api", power: 85, accuracy: 90, description: "Fiery high kick." },
      { id: "close_combat", name: "Close Combat", type: "Normal", power: 120, accuracy: 100, description: "Fierce melee combat." },
      { id: "flamethrower", name: "Flamethrower", type: "Api", power: 90, accuracy: 100, description: "Blazing fire stream." },
      { id: "earthquake", name: "Earthquake", type: "Tanah", power: 100, accuracy: 100, description: "Ground tremor." }
    ],
    description: "Mengeluarkan api membara dari pergelangan kakinya saat bertarung."
  },
  metagross: {
    id: "metagross",
    dexNumber: 376,
    name: "Metagross",
    category: "median",
    types: ["Baja", "Psikis"],
    spritePath: "/assets/aistudio/metagross_a871d327.png",
    spriteSize: 76,
    baseHp: 182,
    baseAtk: 148,
    baseDef: 130,
    baseSpd: 84,
    catchRate: 0.1,
    baseExpYield: 270,
    coinReward: 220,
    habitatArea: "area_4b",
    recommendedLevel: 40,
    moves: [
      { id: "meteor_mash", name: "Meteor Mash", type: "Baja", power: 90, accuracy: 90, description: "Punch like a falling meteor." },
      { id: "psychic", name: "Psychic", type: "Psikis", power: 90, accuracy: 100, description: "Telekinetic energy blast." },
      { id: "earthquake", name: "Earthquake", type: "Tanah", power: 100, accuracy: 100, description: "Ground tremor." },
      { id: "flash_cannon", name: "Flash Cannon", type: "Baja", power: 80, accuracy: 100, description: "Steel light beam." }
    ],
    description: "Memiliki empat otak yang bekerja bersama lebih cepat daripada superkomputer."
  },
  darkrai: {
    id: "darkrai",
    dexNumber: 491,
    name: "Darkrai",
    category: "median",
    types: ["Hantu"],
    spritePath: "/assets/aistudio/darkrai_79bb2618.png",
    spriteSize: 72,
    baseHp: 172,
    baseAtk: 148,
    baseDef: 102,
    baseSpd: 136,
    catchRate: 0.12,
    baseExpYield: 290,
    coinReward: 350,
    habitatArea: "area_4d",
    recommendedLevel: 50,
    moves: [
      { id: "dark_void", name: "Dark Void", type: "Hantu", power: 80, accuracy: 90, description: "Opponents are dragged into a world of total darkness." },
      { id: "dark_pulse", name: "Dark Pulse", type: "Hantu", power: 80, accuracy: 100, description: "Horrific aura imbued with dark thoughts." },
      { id: "shadow_ball", name: "Shadow Ball", type: "Hantu", power: 80, accuracy: 100, description: "Hurls a shadowy blob at the target." },
      { id: "dream_eater", name: "Dream Eater", type: "Psikis", power: 100, accuracy: 100, description: "Eats the dreams of a sleeping target to restore HP." }
    ],
    description: "Pok\xE9mon mistis penguasa mimpi buruk yang bersemayam dalam kegelapan pekat."
  },
  yveltal: {
    id: "yveltal",
    dexNumber: 717,
    name: "Yveltal",
    category: "strong",
    types: ["Hantu", "Terbang"],
    spritePath: "/assets/aistudio/yveltal_d6b64715.png",
    spriteSize: 78,
    baseHp: 220,
    baseAtk: 148,
    baseDef: 112,
    baseSpd: 114,
    catchRate: 0.1,
    baseExpYield: 340,
    coinReward: 450,
    habitatArea: "area_3b",
    recommendedLevel: 70,
    isBoss: true,
    moves: [
      { id: "oblivion_wing", name: "Oblivion Wing", type: "Terbang", power: 100, accuracy: 100, description: "Absorbs the life energy of the target to heal itself." },
      { id: "dark_pulse", name: "Dark Pulse", type: "Hantu", power: 80, accuracy: 100, description: "Releases a horrible aura imbued with dark thoughts." },
      { id: "phantom_force", name: "Phantom Force", type: "Hantu", power: 90, accuracy: 100, description: "Vanishes somewhere, then strikes the target." },
      { id: "hurricane", name: "Hurricane", type: "Terbang", power: 110, accuracy: 70, description: "Engulfs the target in a fierce tempest of wind." }
    ],
    description: "Pok\xE9mon legendaris kehancuran yang menyerap energi kehidupan sekitarnya saat tidur abadi."
  },
  xerneas: {
    id: "xerneas",
    dexNumber: 716,
    name: "Xerneas",
    category: "strong",
    types: ["Normal", "Psikis"],
    spritePath: "/assets/aistudio/xerneas_d6c4158c.png",
    spriteSize: 78,
    baseHp: 220,
    baseAtk: 148,
    baseDef: 112,
    baseSpd: 114,
    catchRate: 0.12,
    baseExpYield: 340,
    coinReward: 450,
    habitatArea: "area_4a",
    recommendedLevel: 60,
    moves: [
      { id: "geomancy", name: "Geomancy", type: "Psikis", power: 100, accuracy: 100, description: "Absorbs energy and releases celestial power." },
      { id: "moonblast", name: "Moonblast", type: "Normal", power: 95, accuracy: 100, description: "Attacks with the radiant power of the moon." },
      { id: "horn_leech", name: "Horn Leech", type: "Rumput", power: 75, accuracy: 100, description: "Drains energy using iridescent antlers." },
      { id: "psychic", name: "Psychic", type: "Psikis", power: 90, accuracy: 100, description: "Strong telekinetic blast." }
    ],
    description: "Pok\xE9mon legendaris kehidupan abadi yang memancarkan kilau tujuh warna dari tanduknya."
  },
  cresselia: {
    id: "cresselia",
    dexNumber: 488,
    name: "Cresselia",
    category: "median",
    types: ["Psikis"],
    spritePath: "/assets/aistudio/cresselia_e2c3f093.png",
    spriteSize: 72,
    baseHp: 215,
    baseAtk: 95,
    baseDef: 134,
    baseSpd: 98,
    catchRate: 0.15,
    baseExpYield: 270,
    coinReward: 320,
    habitatArea: "area_4c",
    recommendedLevel: 70,
    moves: [
      { id: "lunar_blessing", name: "Lunar Blessing", type: "Psikis", power: 80, accuracy: 100, description: "Soothes wounds and purges ailments with moon power." },
      { id: "psychic", name: "Psychic", type: "Psikis", power: 90, accuracy: 100, description: "A strong telekinetic wave." },
      { id: "moonblast", name: "Moonblast", type: "Normal", power: 95, accuracy: 100, description: "Radiant lunar energy attack." },
      { id: "aurora_beam", name: "Aurora Beam", type: "Es", power: 65, accuracy: 100, description: "Rainbow colored chilly light beam." }
    ],
    description: "Pok\xE9mon perwujudan bulan sabit pembawa mimpi indah dan ketenangan batin."
  },
  kyurem: {
    id: "kyurem",
    dexNumber: 646,
    name: "Kyurem",
    category: "strong",
    types: ["Naga", "Es"],
    spritePath: "/assets/aistudio/kyurem_419015e5.png",
    spriteSize: 78,
    baseHp: 222,
    baseAtk: 146,
    baseDef: 105,
    baseSpd: 110,
    catchRate: 0.1,
    baseExpYield: 350,
    coinReward: 480,
    habitatArea: "area_4b",
    recommendedLevel: 70,
    isBoss: true,
    moves: [
      { id: "glaciate", name: "Glaciate", type: "Es", power: 95, accuracy: 95, description: "Attacks with cold air and freezes the surroundings." },
      { id: "dragon_pulse", name: "Dragon Pulse", type: "Naga", power: 85, accuracy: 100, description: "A huge shockwave generated by dragon power." },
      { id: "blizzard", name: "Blizzard", type: "Es", power: 110, accuracy: 70, description: "A howling snowstorm that freezes the target." },
      { id: "outrage", name: "Outrage", type: "Naga", power: 120, accuracy: 100, description: "Rampages and violently attacks the target." }
    ],
    description: "Naga es purba yang menghasilkan energi dingin ekstrem di dalam tubuhnya yang membeku."
  },
  zekrom: {
    id: "zekrom",
    dexNumber: 644,
    name: "Zekrom",
    category: "strong",
    types: ["Naga", "Listrik"],
    spritePath: "/assets/aistudio/zekrom_de9c3fa5.png",
    spriteSize: 78,
    baseHp: 205,
    baseAtk: 164,
    baseDef: 125,
    baseSpd: 106,
    catchRate: 0.1,
    baseExpYield: 350,
    coinReward: 480,
    habitatArea: "area_2d",
    recommendedLevel: 70,
    isBoss: true,
    moves: [
      { id: "bolt_strike", name: "Bolt Strike", type: "Listrik", power: 130, accuracy: 85, description: "Surrounds itself with high-voltage electricity and charges." },
      { id: "fusion_bolt", name: "Fusion Bolt", type: "Listrik", power: 100, accuracy: 100, description: "Brings down a giant lightning bolt." },
      { id: "dragon_claw", name: "Dragon Claw", type: "Naga", power: 80, accuracy: 100, description: "Slashes with sharp, huge claws." },
      { id: "outrage", name: "Outrage", type: "Naga", power: 120, accuracy: 100, description: "Rampaging dragon fury." }
    ],
    description: "Naga hitam legendaris cita-cita yang memutar generator petir di ekornya."
  },
  reshiram: {
    id: "reshiram",
    dexNumber: 643,
    name: "Reshiram",
    category: "strong",
    types: ["Naga", "Api"],
    spritePath: "/assets/aistudio/reshiram_a420e47a.png",
    spriteSize: 78,
    baseHp: 205,
    baseAtk: 164,
    baseDef: 125,
    baseSpd: 106,
    catchRate: 0.1,
    baseExpYield: 350,
    coinReward: 480,
    habitatArea: "area_2c",
    recommendedLevel: 70,
    isBoss: true,
    moves: [
      { id: "blue_flare", name: "Blue Flare", type: "Api", power: 130, accuracy: 85, description: "Engulfs the target in an intense burst of blue flame." },
      { id: "fusion_flare", name: "Fusion Flare", type: "Api", power: 100, accuracy: 100, description: "Brings down a giant ball of fire." },
      { id: "dragon_pulse", name: "Dragon Pulse", type: "Naga", power: 85, accuracy: 100, description: "Dragon shockwave." },
      { id: "fire_blast", name: "Fire Blast", type: "Api", power: 110, accuracy: 85, description: "Engulfs the target in intense raging fire." }
    ],
    description: "Naga putih legendaris kebenaran yang membakar atmosfer dengan turbin apinya."
  },
  nekrozma: {
    id: "nekrozma",
    dexNumber: 800,
    name: "Necrozma",
    category: "strong",
    types: ["Psikis", "Baja"],
    spritePath: "/assets/aistudio/nekrozma_30fe052d.png",
    spriteSize: 76,
    baseHp: 214,
    baseAtk: 156,
    baseDef: 123,
    baseSpd: 104,
    catchRate: 0.1,
    baseExpYield: 340,
    coinReward: 450,
    habitatArea: "area_1d",
    recommendedLevel: 70,
    isBoss: true,
    moves: [
      { id: "prismatic_laser", name: "Prismatic Laser", type: "Psikis", power: 160, accuracy: 100, description: "Shoots a multitude of powerful prismatic lasers." },
      { id: "photon_geyser", name: "Photon Geyser", type: "Psikis", power: 100, accuracy: 100, description: "Engulfs the target in a pillar of blinding light." },
      { id: "flash_cannon", name: "Flash Cannon", type: "Baja", power: 80, accuracy: 100, description: "Metal light beam." },
      { id: "night_slash", name: "Night Slash", type: "Hantu", power: 70, accuracy: 100, description: "Slashes with sharp dark crystalline claws." }
    ],
    description: "Organisme prisma kristal hitam purba yang selalu mendambakan cahaya abadi."
  },
  solgaleo: {
    id: "solgaleo",
    dexNumber: 791,
    name: "Solgaleo",
    category: "strong",
    types: ["Psikis", "Baja"],
    spritePath: "/assets/aistudio/solgaleo_c91563dd.png",
    spriteSize: 78,
    baseHp: 228,
    baseAtk: 148,
    baseDef: 112,
    baseSpd: 110,
    catchRate: 0.12,
    baseExpYield: 340,
    coinReward: 420,
    habitatArea: "area_3c",
    recommendedLevel: 70,
    moves: [
      { id: "sunsteel_strike", name: "Sunsteel Strike", type: "Baja", power: 100, accuracy: 100, description: "Attacks like a blazing meteor, ignoring target abilities." },
      { id: "zen_headbutt", name: "Zen Headbutt", type: "Psikis", power: 80, accuracy: 90, description: "Focuses willpower to its head and slams the foe." },
      { id: "flare_blitz", name: "Flare Blitz", type: "Api", power: 120, accuracy: 100, description: "Cloaks itself in fire and charges at the target." },
      { id: "earthquake", name: "Earthquake", type: "Tanah", power: 100, accuracy: 100, description: "Violent ground tremor." }
    ],
    description: "Dikenal sebagai pemangsa matahari, memancarkan energi cahaya seterang surya."
  },
  lunala: {
    id: "lunala",
    dexNumber: 792,
    name: "Lunala",
    category: "strong",
    types: ["Psikis", "Hantu"],
    spritePath: "/assets/aistudio/lunala_717cdd8c.png",
    spriteSize: 78,
    baseHp: 228,
    baseAtk: 148,
    baseDef: 112,
    baseSpd: 110,
    catchRate: 0.12,
    baseExpYield: 340,
    coinReward: 420,
    habitatArea: "area_4a",
    recommendedLevel: 50,
    moves: [
      { id: "moongeist_beam", name: "Moongeist Beam", type: "Hantu", power: 100, accuracy: 100, description: "Emits a sinister ray of light, ignoring target abilities." },
      { id: "psychic", name: "Psychic", type: "Psikis", power: 90, accuracy: 100, description: "Telekinetic blast." },
      { id: "shadow_ball", name: "Shadow Ball", type: "Hantu", power: 80, accuracy: 100, description: "Dark energy orb." },
      { id: "air_slash", name: "Air Slash", type: "Terbang", power: 75, accuracy: 95, description: "Sharp wind blades from night wings." }
    ],
    description: "Utusan bulan yang membentangkan sayapnya untuk menyerap cahaya malam."
  },
  eternatus: {
    id: "eternatus",
    dexNumber: 890,
    name: "Eternatus",
    category: "strong",
    types: ["Racun", "Naga"],
    spritePath: "/assets/aistudio/eternatus_d307b476.png",
    spriteSize: 82,
    baseHp: 240,
    baseAtk: 164,
    baseDef: 114,
    baseSpd: 140,
    catchRate: 0.08,
    baseExpYield: 400,
    coinReward: 600,
    habitatArea: "area_underwater",
    recommendedLevel: 70,
    isBoss: true,
    moves: [
      { id: "dynamax_cannon", name: "Dynamax Cannon", type: "Naga", power: 100, accuracy: 100, description: "Fires a tremendous core beam of cosmic dragon energy." },
      { id: "eternabeam", name: "Eternabeam", type: "Naga", power: 160, accuracy: 90, description: "The user unleashes its ultimate destructive power." },
      { id: "sludge_wave", name: "Sludge Wave", type: "Racun", power: 95, accuracy: 100, description: "Waves of toxic sludge engulf the battlefield." },
      { id: "flamethrower", name: "Flamethrower", type: "Api", power: 90, accuracy: 100, description: "Scorching cosmic flames." }
    ],
    description: "Naga alien raksasa misterius yang menjadi sumber fenomena Dynamax dan energi abadi."
  },
  jirachi: {
    id: "jirachi",
    dexNumber: 385,
    name: "Jirachi",
    category: "median",
    types: ["Baja", "Psikis"],
    spritePath: "/assets/aistudio/jirachi_f44127b4.png",
    spriteSize: 64,
    baseHp: 200,
    baseAtk: 118,
    baseDef: 118,
    baseSpd: 118,
    catchRate: 0.18,
    baseExpYield: 270,
    coinReward: 300,
    habitatArea: "area_3a",
    recommendedLevel: 50,
    moves: [
      { id: "doom_desire", name: "Doom Desire", type: "Baja", power: 140, accuracy: 100, description: "Gathers sunlight and attacks two turns later with light power." },
      { id: "psychic", name: "Psychic", type: "Psikis", power: 90, accuracy: 100, description: "A strong telekinetic wave." },
      { id: "flash_cannon", name: "Flash Cannon", type: "Baja", power: 80, accuracy: 100, description: "Steel light beam." },
      { id: "swift", name: "Swift", type: "Normal", power: 60, accuracy: 100, description: "Star-shaped rays that never miss." }
    ],
    description: "Hanya terbangun selama 7 hari setiap 1.000 tahun untuk mengabulkan segala permohonan tulus."
  },
  melmetal: {
    id: "melmetal",
    dexNumber: 809,
    name: "Melmetal",
    category: "median",
    types: ["Baja"],
    spritePath: "/assets/aistudio/melmetal_4c723df3.png",
    spriteSize: 78,
    baseHp: 235,
    baseAtk: 154,
    baseDef: 116,
    baseSpd: 46,
    catchRate: 0.12,
    baseExpYield: 300,
    coinReward: 350,
    habitatArea: "area_2c",
    recommendedLevel: 40,
    moves: [
      { id: "double_iron_bash", name: "Double Iron Bash", type: "Baja", power: 120, accuracy: 100, description: "Spins its heavy nuts to strike twice with immense momentum." },
      { id: "earthquake", name: "Earthquake", type: "Tanah", power: 100, accuracy: 100, description: "Massive ground shockwave." },
      { id: "thunder_punch", name: "Thunder Punch", type: "Listrik", power: 75, accuracy: 100, description: "Electrified heavy metal fist." },
      { id: "superpower", name: "Superpower", type: "Normal", power: 120, accuracy: 100, description: "Attacks with great power at the cost of lowered stats." }
    ],
    description: "Pok\xE9mon raksasa logam cair berkekuatan fisik dahsyat yang dipuja sejak zaman kuno."
  },
  deoxis: {
    id: "deoxis",
    dexNumber: 386,
    name: "Deoxys",
    category: "strong",
    types: ["Psikis"],
    spritePath: "/assets/aistudio/deoxis_9957c0b4.png",
    spriteSize: 74,
    baseHp: 164,
    baseAtk: 190,
    baseDef: 69,
    baseSpd: 182,
    catchRate: 0.1,
    baseExpYield: 350,
    coinReward: 500,
    habitatArea: "area_1c",
    recommendedLevel: 70,
    isBoss: true,
    moves: [
      { id: "psycho_boost", name: "Psycho Boost", type: "Psikis", power: 140, accuracy: 90, description: "Attacks with all its psychic power, then lowers its special attack." },
      { id: "psychic", name: "Psychic", type: "Psikis", power: 90, accuracy: 100, description: "Strong telekinetic blast." },
      { id: "hyper_beam", name: "Hyper Beam", type: "Normal", power: 150, accuracy: 90, description: "Ultimate destructive beam." },
      { id: "shadow_ball", name: "Shadow Ball", type: "Hantu", power: 80, accuracy: 100, description: "Dark energy orb." }
    ],
    description: "Berasal dari virus alien di luar angkasa yang mengalami mutasi akibat paparan sinar laser."
  },
  shaymin: {
    id: "shaymin",
    dexNumber: 492,
    name: "Shaymin",
    category: "median",
    types: ["Rumput"],
    spritePath: "/assets/aistudio/shaymin_192ecc77.png",
    spriteSize: 64,
    baseHp: 200,
    baseAtk: 118,
    baseDef: 118,
    baseSpd: 118,
    catchRate: 0.2,
    baseExpYield: 270,
    coinReward: 250,
    habitatArea: "area_3c",
    recommendedLevel: 40,
    moves: [
      { id: "seed_flare", name: "Seed Flare", type: "Rumput", power: 120, accuracy: 85, description: "Generates a shockwave from seeds to blast the foe." },
      { id: "energy_ball", name: "Energy Ball", type: "Rumput", power: 90, accuracy: 100, description: "Draws power from nature and fires it." },
      { id: "earth_power", name: "Earth Power", type: "Tanah", power: 90, accuracy: 100, description: "Geothermal eruption." },
      { id: "psychic", name: "Psychic", type: "Psikis", power: 90, accuracy: 100, description: "Telekinetic blast." }
    ],
    description: "Mampu menyerap racun di udara dan seketika mengubah tanah gersang menjadi padang bunga mekar."
  },
  magearna: {
    id: "magearna",
    dexNumber: 801,
    name: "Magearna",
    category: "median",
    types: ["Baja", "Psikis"],
    spritePath: "/assets/aistudio/magearna_43e99c61.png",
    spriteSize: 70,
    baseHp: 184,
    baseAtk: 144,
    baseDef: 134,
    baseSpd: 84,
    catchRate: 0.15,
    baseExpYield: 300,
    coinReward: 350,
    habitatArea: "area_4c",
    recommendedLevel: 70,
    moves: [
      { id: "fleur_cannon", name: "Fleur Cannon", type: "Psikis", power: 130, accuracy: 90, description: "Unleashes a beam of pure soul energy." },
      { id: "flash_cannon", name: "Flash Cannon", type: "Baja", power: 80, accuracy: 100, description: "Steel light beam." },
      { id: "aura_sphere", name: "Aura Sphere", type: "Psikis", power: 80, accuracy: 100, description: "Focused aura blast." },
      { id: "iron_head", name: "Iron Head", type: "Baja", power: 80, accuracy: 100, description: "Steel-hard headbutt." }
    ],
    description: "Pok\xE9mon buatan manusia 500 tahun lalu yang digerakkan oleh Soul-Heart di dadanya."
  },
  diancie: {
    id: "diancie",
    dexNumber: 719,
    name: "Diancie",
    category: "median",
    types: ["Tanah", "Normal"],
    spritePath: "/assets/aistudio/diancie_098efcbc.png",
    spriteSize: 68,
    baseHp: 155,
    baseAtk: 132,
    baseDef: 178,
    baseSpd: 72,
    catchRate: 0.18,
    baseExpYield: 300,
    coinReward: 350,
    habitatArea: "area_2a",
    recommendedLevel: 60,
    moves: [
      { id: "diamond_storm", name: "Diamond Storm", type: "Tanah", power: 100, accuracy: 95, description: "Whips up a storm of diamonds to damage the foe." },
      { id: "moonblast", name: "Moonblast", type: "Normal", power: 95, accuracy: 100, description: "Radiant lunar energy blast." },
      { id: "earth_power", name: "Earth Power", type: "Tanah", power: 90, accuracy: 100, description: "Geothermal energy." },
      { id: "ancient_power", name: "Ancient Power", type: "Psikis", power: 60, accuracy: 100, description: "Primordial gemstone energy." }
    ],
    description: "Mampu memadatkan karbon di udara secara instan untuk menciptakan berlian berkilau abadi."
  },
  mr_mime: {
    id: "mr_mime",
    dexNumber: 122,
    name: "Mr. Mime",
    category: "basic",
    types: ["Psikis", "Normal"],
    spritePath: "/assets/aistudio/mr_mime_9c46e520.png",
    spriteSize: 64,
    baseHp: 130,
    baseAtk: 100,
    baseDef: 105,
    baseSpd: 90,
    catchRate: 0.35,
    baseExpYield: 161,
    coinReward: 160,
    habitatArea: "area_4c",
    recommendedLevel: 30,
    moves: [
      { id: "psychic", name: "Psychic", type: "Psikis", power: 90, accuracy: 100, description: "Strong telekinetic wave." },
      { id: "dazzling_gleam", name: "Dazzling Gleam", type: "Normal", power: 80, accuracy: 100, description: "Emits a powerful flash of dazzling light." },
      { id: "shadow_ball", name: "Shadow Ball", type: "Hantu", power: 80, accuracy: 100, description: "Hurls a shadowy blob at the target." },
      { id: "thunderbolt", name: "Thunderbolt", type: "Listrik", power: 90, accuracy: 100, description: "Strong electrical strike." }
    ],
    description: "Ahli pantomim yang mampu memadatkan udara di sekitarnya menjadi dinding pelindung tak kasatmata."
  },
  mr_rime: {
    id: "mr_rime",
    dexNumber: 866,
    name: "Mr. Rime",
    category: "basic",
    types: ["Es", "Psikis"],
    spritePath: "/assets/aistudio/mr_rime_a13c9d32.png",
    spriteSize: 66,
    baseHp: 170,
    baseAtk: 110,
    baseDef: 90,
    baseSpd: 75,
    catchRate: 0.3,
    baseExpYield: 182,
    coinReward: 190,
    habitatArea: "area_4c",
    recommendedLevel: 40,
    moves: [
      { id: "freeze_dry", name: "Freeze-Dry", type: "Es", power: 85, accuracy: 100, description: "Rapidly cools the target with frigid tap-dance energy." },
      { id: "psychic", name: "Psychic", type: "Psikis", power: 90, accuracy: 100, description: "Strong telekinetic wave." },
      { id: "ice_beam", name: "Ice Beam", type: "Es", power: 90, accuracy: 100, description: "Frigid freezing beam." },
      { id: "shadow_ball", name: "Shadow Ball", type: "Hantu", power: 80, accuracy: 100, description: "Hurls a shadowy blob at the target." }
    ],
    description: "Penari tap jenaka yang memanipulasi tongkat esnya untuk melancarkan serangan psikis dingin."
  },
  scizor: {
    id: "scizor",
    dexNumber: 212,
    name: "Scizor",
    category: "basic",
    types: ["Serangga", "Baja"],
    spritePath: "/assets/aistudio/scissor_67765e30.png",
    spriteSize: 68,
    baseHp: 160,
    baseAtk: 130,
    baseDef: 115,
    baseSpd: 68,
    catchRate: 0.25,
    baseExpYield: 195,
    coinReward: 210,
    habitatArea: "area_4c",
    recommendedLevel: 50,
    moves: [
      { id: "bullet_punch", name: "Bullet Punch", type: "Baja", power: 75, accuracy: 100, description: "Strikes with steel-hard pincers as fast as a bullet." },
      { id: "x_scissor", name: "X-Scissor", type: "Serangga", power: 80, accuracy: 100, description: "Slashes the target with crossed steel pincers." },
      { id: "iron_head", name: "Iron Head", type: "Baja", power: 80, accuracy: 100, description: "Steel-hard headbutt." },
      { id: "aerial_ace", name: "Aerial Ace", type: "Terbang", power: 65, accuracy: 100, description: "Fast slicing strike from the air." }
    ],
    description: "Memiliki capit baja berpola mata predator yang menghancurkan objek keras dalam sekejap."
  },
  pinsir: {
    id: "pinsir",
    dexNumber: 127,
    name: "Pinsir",
    category: "basic",
    types: ["Serangga"],
    spritePath: "/assets/aistudio/pinsir_badba34a.png",
    spriteSize: 66,
    baseHp: 155,
    baseAtk: 128,
    baseDef: 100,
    baseSpd: 85,
    catchRate: 0.35,
    baseExpYield: 175,
    coinReward: 170,
    habitatArea: "area_2a",
    recommendedLevel: 30,
    moves: [
      { id: "x_scissor", name: "X-Scissor", type: "Serangga", power: 80, accuracy: 100, description: "Fierce pincer slash." },
      { id: "close_combat", name: "Close Combat", type: "Normal", power: 110, accuracy: 100, description: "All-out physical assault at close range." },
      { id: "earthquake", name: "Earthquake", type: "Tanah", power: 100, accuracy: 100, description: "Massive ground shockwave." },
      { id: "stone_edge", name: "Stone Edge", type: "Tanah", power: 95, accuracy: 85, description: "Stabs the target with sharpened stones." }
    ],
    description: "Menjepit lawan dengan sepasang tanduk raksasa berduri hingga remuk tak berdaya."
  },
  chien_pao: {
    id: "chien_pao",
    dexNumber: 1002,
    name: "Chien-Pao",
    category: "strong",
    types: ["Es", "Hantu"],
    spritePath: "/assets/aistudio/chien-pao_4b45094d.png",
    spriteSize: 72,
    baseHp: 190,
    baseAtk: 150,
    baseDef: 105,
    baseSpd: 145,
    catchRate: 0.12,
    baseExpYield: 320,
    coinReward: 480,
    habitatArea: "area_2a",
    recommendedLevel: 70,
    isBoss: true,
    moves: [
      { id: "icicle_crash", name: "Icicle Crash", type: "Es", power: 95, accuracy: 95, description: "Drops huge jagged icicles onto the target." },
      { id: "crunch", name: "Crunch", type: "Hantu", power: 85, accuracy: 100, description: "Crunches down with ice-sword fangs." },
      { id: "sacred_sword", name: "Sacred Sword", type: "Normal", power: 90, accuracy: 100, description: "Slashes cleanly with twin fang blades." },
      { id: "blizzard", name: "Blizzard", type: "Es", power: 110, accuracy: 80, description: "Howling snowstorm that freezes everything." }
    ],
    description: "Harta bencana berwujud macan salju yang membekukan amarah masa lalu ke dalam sepasang pedang taring es."
  },
  scolipede: {
    id: "scolipede",
    dexNumber: 545,
    name: "Scolipede",
    category: "basic",
    types: ["Serangga", "Racun"],
    spritePath: "/assets/aistudio/scolipede_1e804ecd.png",
    spriteSize: 70,
    baseHp: 150,
    baseAtk: 112,
    baseDef: 92,
    baseSpd: 115,
    catchRate: 0.32,
    baseExpYield: 205,
    coinReward: 190,
    habitatArea: "area_2b",
    recommendedLevel: 40,
    moves: [
      { id: "megahorn", name: "Megahorn", type: "Serangga", power: 115, accuracy: 85, description: "Rams the target furiously with massive horns." },
      { id: "poison_jab", name: "Poison Jab", type: "Racun", power: 80, accuracy: 100, description: "Stabs the target with toxic tentacles." },
      { id: "earthquake", name: "Earthquake", type: "Tanah", power: 100, accuracy: 100, description: "Massive ground shockwave." },
      { id: "x_scissor", name: "X-Scissor", type: "Serangga", power: 80, accuracy: 100, description: "Crossed scythe slash." }
    ],
    description: "Lipan raksasa agresif yang menerjang mangsa dengan kecepatan tinggi dan tanduk beracun mematikan."
  },
  buzzwole: {
    id: "buzzwole",
    dexNumber: 794,
    name: "Buzzwole",
    category: "median",
    types: ["Serangga", "Normal"],
    spritePath: "/assets/aistudio/buzzwole_b968d3f7.png",
    spriteSize: 72,
    baseHp: 198,
    baseAtk: 142,
    baseDef: 132,
    baseSpd: 79,
    catchRate: 0.18,
    baseExpYield: 285,
    coinReward: 340,
    habitatArea: "area_3c",
    recommendedLevel: 50,
    moves: [
      { id: "lunge", name: "Lunge", type: "Serangga", power: 85, accuracy: 100, description: "Lunges at the target with overwhelming muscle force." },
      { id: "superpower", name: "Superpower", type: "Normal", power: 120, accuracy: 100, description: "Unleashes colossal punching power." },
      { id: "leech_life", name: "Leech Life", type: "Serangga", power: 80, accuracy: 100, description: "Drains energy from the target with its proboscis." },
      { id: "earthquake", name: "Earthquake", type: "Tanah", power: 100, accuracy: 100, description: "Shakes the earth with a thunderous slam." }
    ],
    description: "Ultra Beast berotot baja yang gemar memamerkan kekuatan tubuhnya sebelum melepaskan pukulan penghancur."
  },
  cleavor: {
    id: "cleavor",
    dexNumber: 900,
    name: "Kleavor",
    category: "basic",
    types: ["Serangga", "Tanah"],
    spritePath: "/assets/aistudio/cleavor_58e2ac2b.png",
    spriteSize: 68,
    baseHp: 160,
    baseAtk: 135,
    baseDef: 98,
    baseSpd: 85,
    catchRate: 0.25,
    baseExpYield: 198,
    coinReward: 210,
    habitatArea: "area_3c",
    recommendedLevel: 40,
    moves: [
      { id: "stone_axe", name: "Stone Axe", type: "Tanah", power: 95, accuracy: 90, description: "Swings jagged stone axes with crushing force." },
      { id: "x_scissor", name: "X-Scissor", type: "Serangga", power: 80, accuracy: 100, description: "Crossed blade slash." },
      { id: "close_combat", name: "Close Combat", type: "Normal", power: 110, accuracy: 100, description: "Relentless close-quarters assault." },
      { id: "aerial_ace", name: "Aerial Ace", type: "Terbang", power: 65, accuracy: 100, description: "Swift unavoidable slash." }
    ],
    description: "Belalang purba berlengan kapak batu tajam yang mengukir tebing bebatuan dengan satu tebasan."
  },
  centiskorch: {
    id: "centiskorch",
    dexNumber: 851,
    name: "Centiskorch",
    category: "basic",
    types: ["Api", "Serangga"],
    spritePath: "/assets/aistudio/centsikorch_846b6286.png",
    spriteSize: 70,
    baseHp: 185,
    baseAtk: 120,
    baseDef: 90,
    baseSpd: 75,
    catchRate: 0.26,
    baseExpYield: 184,
    coinReward: 200,
    habitatArea: "area_2d",
    recommendedLevel: 50,
    moves: [
      { id: "fire_lash", name: "Fire Lash", type: "Api", power: 85, accuracy: 100, description: "Strikes the target with a burning whip-like body." },
      { id: "leech_life", name: "Leech Life", type: "Serangga", power: 80, accuracy: 100, description: "Absorbs energy through a fierce bite." },
      { id: "flare_blitz", name: "Flare Blitz", type: "Api", power: 115, accuracy: 95, description: "Cloaks itself in flame and charges." },
      { id: "crunch", name: "Crunch", type: "Hantu", power: 80, accuracy: 100, description: "Crushes with glowing fangs." }
    ],
    description: "Menghasilkan panas lebih dari 800 derajat Celsius di bagian perutnya untuk menyemburkan cambuk api."
  },
  armaldo: {
    id: "armaldo",
    dexNumber: 348,
    name: "Armaldo",
    category: "basic",
    types: ["Tanah", "Serangga"],
    spritePath: "/assets/aistudio/armaldo_0c06a92d.png",
    spriteSize: 68,
    baseHp: 165,
    baseAtk: 125,
    baseDef: 105,
    baseSpd: 55,
    catchRate: 0.28,
    baseExpYield: 178,
    coinReward: 190,
    habitatArea: "area_3a",
    recommendedLevel: 40,
    moves: [
      { id: "rock_blast", name: "Rock Blast", type: "Tanah", power: 85, accuracy: 95, description: "Hurls hardened boulders at the target." },
      { id: "x_scissor", name: "X-Scissor", type: "Serangga", power: 80, accuracy: 100, description: "Slashes with massive armored claws." },
      { id: "aqua_tail", name: "Aqua Tail", type: "Air", power: 90, accuracy: 90, description: "Swings its tail like a crashing ocean wave." },
      { id: "earthquake", name: "Earthquake", type: "Tanah", power: 100, accuracy: 100, description: "Massive ground shockwave." }
    ],
    description: "Pok\xE9mon fosil lapis baja yang dulunya hidup di lautan kuno dan berburu mangsa di pesisir."
  },
  baxcalibur: {
    id: "baxcalibur",
    dexNumber: 998,
    name: "Baxcalibur",
    category: "strong",
    types: ["Naga", "Es"],
    spritePath: "/assets/aistudio/baxcalibur_a84f278d.png",
    spriteSize: 72,
    baseHp: 215,
    baseAtk: 150,
    baseDef: 112,
    baseSpd: 96,
    catchRate: 0.16,
    baseExpYield: 300,
    coinReward: 380,
    habitatArea: "area_4a",
    recommendedLevel: 50,
    moves: [
      { id: "glaive_rush", name: "Glaive Rush", type: "Naga", power: 120, accuracy: 95, description: "Charges forward recklessly to cleave the foe with its dorsal blade." },
      { id: "icicle_crash", name: "Icicle Crash", type: "Es", power: 90, accuracy: 90, description: "Drops jagged icicles onto the target." },
      { id: "dragon_claw", name: "Dragon Claw", type: "Naga", power: 80, accuracy: 100, description: "Sharp dragon claws slash." },
      { id: "earthquake", name: "Earthquake", type: "Tanah", power: 100, accuracy: 100, description: "Massive ground shockwave." }
    ],
    description: "Menghamburkan hawa dingin dari bilah punggungnya lalu melesat menghantam lawan bak pedang raksasa."
  },
  glastrier: {
    id: "glastrier",
    dexNumber: 896,
    name: "Glastrier",
    category: "median",
    types: ["Es"],
    spritePath: "/assets/aistudio/glastrier_3205f726.png",
    spriteSize: 70,
    baseHp: 195,
    baseAtk: 145,
    baseDef: 132,
    baseSpd: 48,
    catchRate: 0.18,
    baseExpYield: 290,
    coinReward: 350,
    habitatArea: "area_4b",
    recommendedLevel: 50,
    moves: [
      { id: "icicle_crash", name: "Icicle Crash", type: "Es", power: 95, accuracy: 90, description: "Fierce hail of sharp ice spikes." },
      { id: "heavy_slam", name: "Heavy Slam", type: "Baja", power: 100, accuracy: 100, description: "Crushes the target beneath armored ice hooves." },
      { id: "high_horsepower", name: "High Horsepower", type: "Tanah", power: 95, accuracy: 95, description: "Fiercely attacks using its entire massive body." },
      { id: "megahorn", name: "Megahorn", type: "Serangga", power: 110, accuracy: 85, description: "Piercing charge with icy horn crest." }
    ],
    description: "Kuda perang bertopeng es super keras yang menghembuskan badai salju dari tapaknya."
  },
  lilligant: {
    id: "lilligant",
    dexNumber: 549,
    name: "Lilligant",
    category: "basic",
    types: ["Rumput"],
    spritePath: "/assets/aistudio/liligant_d4701f94.png",
    spriteSize: 68,
    baseHp: 160,
    baseAtk: 110,
    baseDef: 85,
    baseSpd: 112,
    catchRate: 0.3,
    baseExpYield: 180,
    coinReward: 200,
    habitatArea: "area_2a",
    recommendedLevel: 40,
    moves: [
      { id: "petal_dance", name: "Petal Dance", type: "Rumput", power: 95, accuracy: 100, description: "Graceful dance of whirling flower petals." },
      { id: "gigadrain", name: "Giga Drain", type: "Rumput", power: 75, accuracy: 100, description: "Absorbs half damage dealt to restore HP." },
      { id: "energy_ball", name: "Energy Ball", type: "Rumput", power: 90, accuracy: 100, description: "Hurls nature energy orb." },
      { id: "quiver_dance", name: "Quiver Dance", type: "Normal", power: 60, accuracy: 100, description: "Mystical dance boosting stats." }
    ],
    description: "Pok\xE9mon bunga anggun yang mengeluarkan aroma harum menenangkan."
  },
  roserade: {
    id: "roserade",
    dexNumber: 407,
    name: "Roserade",
    category: "basic",
    types: ["Rumput", "Racun"],
    spritePath: "/assets/aistudio/roserade_a98c33e6.png",
    spriteSize: 70,
    baseHp: 165,
    baseAtk: 125,
    baseDef: 88,
    baseSpd: 115,
    catchRate: 0.25,
    baseExpYield: 210,
    coinReward: 240,
    habitatArea: "area_2b",
    recommendedLevel: 50,
    moves: [
      { id: "sludge_bomb", name: "Sludge Bomb", type: "Racun", power: 90, accuracy: 100, description: "Toxic sludge bomb." },
      { id: "energy_ball", name: "Energy Ball", type: "Rumput", power: 90, accuracy: 100, description: "Natural energy blast." },
      { id: "petal_blizzard", name: "Petal Blizzard", type: "Rumput", power: 90, accuracy: 100, description: "Storm of sharp petals." },
      { id: "toxic_spike", name: "Toxic Whip", type: "Racun", power: 80, accuracy: 100, description: "Venomous thorn strike." }
    ],
    description: "Memegang buket bunga beracun di tangan kanan dan kirinya dengan lihai."
  },
  calyrex: {
    id: "calyrex",
    dexNumber: 898,
    name: "Calyrex",
    category: "median",
    types: ["Psikis", "Rumput"],
    spritePath: "/assets/aistudio/calirex_f03e2829.png",
    spriteSize: 72,
    baseHp: 195,
    baseAtk: 120,
    baseDef: 125,
    baseSpd: 95,
    catchRate: 0.15,
    baseExpYield: 280,
    coinReward: 350,
    habitatArea: "area_2c",
    recommendedLevel: 50,
    moves: [
      { id: "psychic", name: "Psychic", type: "Psikis", power: 90, accuracy: 100, description: "Telekinetic mental strike." },
      { id: "energy_ball", name: "Energy Ball", type: "Rumput", power: 90, accuracy: 100, description: "Royal botanical blast." },
      { id: "astral_barrage", name: "Astral Barrage", type: "Psikis", power: 100, accuracy: 100, description: "Spiritual psychic barrage." },
      { id: "giga_drain", name: "Giga Drain", type: "Rumput", power: 75, accuracy: 100, description: "Absorbing vitality." }
    ],
    description: "Raja agung masa lalu yang memerintah Tundra dengan kebijaksanaan spiritual."
  },
  zarude: {
    id: "zarude",
    dexNumber: 893,
    name: "Zarude",
    category: "strong",
    types: ["Rumput", "Hantu"],
    spritePath: "/assets/aistudio/zarude_bf9244b4.png",
    spriteSize: 74,
    baseHp: 205,
    baseAtk: 142,
    baseDef: 115,
    baseSpd: 110,
    catchRate: 0.12,
    baseExpYield: 310,
    coinReward: 400,
    habitatArea: "area_2a",
    recommendedLevel: 60,
    moves: [
      { id: "jungle_healing", name: "Jungle Healing", type: "Rumput", power: 90, accuracy: 100, description: "Heals using jungle energy vines." },
      { id: "power_whip", name: "Power Whip", type: "Rumput", power: 120, accuracy: 85, description: "Violently lashes target with thick vines." },
      { id: "dark_pulse", name: "Dark Pulse", type: "Hantu", power: 80, accuracy: 100, description: "Horrific dark aura." },
      { id: "close_combat", name: "Close Combat", type: "Normal", power: 100, accuracy: 100, description: "Fierce flurry of strikes." }
    ],
    description: "Pok\xE9mon kera ganas yang hidup berkelompok di hutan lebat tak tertembus."
  },
  wo_chien: {
    id: "wo_chien",
    dexNumber: 1001,
    name: "Wo-Chien",
    category: "strong",
    types: ["Rumput", "Hantu"],
    spritePath: "/assets/aistudio/wo-chien_c839a0ae.png",
    spriteSize: 76,
    baseHp: 215,
    baseAtk: 138,
    baseDef: 145,
    baseSpd: 82,
    catchRate: 0.1,
    baseExpYield: 320,
    coinReward: 420,
    habitatArea: "area_2b",
    recommendedLevel: 60,
    moves: [
      { id: "ruination", name: "Ruination", type: "Hantu", power: 100, accuracy: 90, description: "Brings ruinous disaster upon target." },
      { id: "leaf_storm", name: "Leaf Storm", type: "Rumput", power: 130, accuracy: 90, description: "Fierce storm of razor leaves." },
      { id: "shadow_ball", name: "Shadow Ball", type: "Hantu", power: 80, accuracy: 100, description: "Dark spectral orb." },
      { id: "gigadrain", name: "Giga Drain", type: "Rumput", power: 75, accuracy: 100, description: "Drains life energy." }
    ],
    description: "Keong kayu purba penjelmaan kebencian kuno yang merusak vegetasi sekitar."
  },
  ogerpon: {
    id: "ogerpon",
    dexNumber: 1017,
    name: "Ogerpon",
    category: "strong",
    types: ["Rumput"],
    spritePath: "/assets/aistudio/ogerpon_997271ed.png",
    spriteSize: 72,
    baseHp: 198,
    baseAtk: 146,
    baseDef: 112,
    baseSpd: 122,
    catchRate: 0.1,
    baseExpYield: 325,
    coinReward: 425,
    habitatArea: "area_2d",
    recommendedLevel: 60,
    moves: [
      { id: "ivy_cudgel", name: "Ivy Cudgel", type: "Rumput", power: 100, accuracy: 100, description: "Fierce wooden club cudgel strike." },
      { id: "horn_leech", name: "Horn Leech", type: "Rumput", power: 85, accuracy: 100, description: "Absorbs target vitality." },
      { id: "play_rough", name: "Play Rough", type: "Normal", power: 90, accuracy: 90, description: "Playful savage assault." },
      { id: "spiky_shield", name: "Spiky Shield", type: "Rumput", power: 75, accuracy: 100, description: "Spiked barrier counter." }
    ],
    description: "Topeng iblis bertuah yang lincah dengan kekuatan alam yang meluap."
  },
  alakazam: {
    id: "alakazam",
    dexNumber: 65,
    name: "Alakazam",
    category: "median",
    types: ["Psikis"],
    spritePath: "/assets/aistudio/alakazam_6a529a74.png",
    spriteSize: 68,
    baseHp: 158,
    baseAtk: 146,
    baseDef: 92,
    baseSpd: 142,
    catchRate: 0.22,
    baseExpYield: 265,
    coinReward: 290,
    habitatArea: "area_4b",
    recommendedLevel: 50,
    moves: [
      { id: "psychic", name: "Psychic", type: "Psikis", power: 90, accuracy: 100, description: "Strong telekinetic blast." },
      { id: "psyshock", name: "Psyshock", type: "Psikis", power: 80, accuracy: 100, description: "Materializes psychic waves to attack physically." },
      { id: "shadow_ball", name: "Shadow Ball", type: "Hantu", power: 80, accuracy: 100, description: "Hurls a shadowy blob at the target." },
      { id: "energy_ball", name: "Energy Ball", type: "Rumput", power: 90, accuracy: 100, description: "Draws power from nature and fires it." }
    ],
    description: "Pok\xE9mon psikis berotak super tajam yang mengendalikan dua sendok dengan kekuatan telekinesis."
  },
  marshadow: {
    id: "marshadow",
    dexNumber: 802,
    name: "Marshadow",
    category: "strong",
    types: ["Hantu", "Normal"],
    spritePath: "/assets/aistudio/marshadow_94c7310f.png",
    spriteSize: 64,
    baseHp: 185,
    baseAtk: 148,
    baseDef: 102,
    baseSpd: 138,
    catchRate: 0.14,
    baseExpYield: 295,
    coinReward: 360,
    habitatArea: "area_4d",
    recommendedLevel: 50,
    moves: [
      { id: "spectral_thief", name: "Spectral Thief", type: "Hantu", power: 95, accuracy: 100, description: "Strikes cleanly from within the target shadow." },
      { id: "close_combat", name: "Close Combat", type: "Normal", power: 110, accuracy: 100, description: "Unleashes rapid shadow martial strikes." },
      { id: "shadow_sneak", name: "Shadow Sneak", type: "Hantu", power: 75, accuracy: 100, description: "Extends shadow to strike swiftly." },
      { id: "ice_punch", name: "Ice Punch", type: "Es", power: 80, accuracy: 100, description: "Icy martial punch." }
    ],
    description: "Pok\xE9mon mistis penghuni bayangan yang mampu menyelinap dan meniru teknik tarung lawan."
  }
};
var POKEMON_LIST = Object.values(POKEMON_SPECIES);
var REGULAR_POKEMON_LIST = POKEMON_LIST.filter(
  (sp) => sp.id !== "mega_mewtwo_x" && sp.id !== "mega_mewtwo_y"
);
var FUSION_FORMS = {
  pikamew: {
    id: "pikamew",
    name: "Pikamew",
    types: ["Listrik", "Psikis"],
    spritePath: "/assets/aistudio/pikamew_f5f18366.png",
    requiredSpeciesIds: ["pikachu", "mew"],
    statMultiplier: 1.5,
    moves: [
      { id: "thunderbolt", name: "Thunderbolt", type: "Listrik", power: 90, accuracy: 100, description: "Strong electrical strike." },
      { id: "psychic", name: "Psychic", type: "Psikis", power: 90, accuracy: 100, description: "Telekinetic blast." },
      { id: "aura_sphere", name: "Aura Sphere", type: "Psikis", power: 80, accuracy: 100, description: "Focused aura blast." },
      { id: "thunder_wave", name: "Thunder Wave", type: "Listrik", power: 75, accuracy: 100, description: "Shockwave." }
    ],
    description: "Gabungan Pikachu dan Mew."
  },
  pikamewth: {
    id: "pikamewth",
    name: "Pikamewth",
    types: ["Listrik", "Normal"],
    spritePath: "/assets/aistudio/meothchu_088739a6.png",
    requiredSpeciesIds: ["pikachu", "meowth"],
    statMultiplier: 1.4,
    moves: [
      { id: "thunderbolt", name: "Thunderbolt", type: "Listrik", power: 90, accuracy: 100, description: "Strong electrical strike." },
      { id: "pay_day", name: "Pay Day", type: "Normal", power: 40, accuracy: 100, description: "Coin toss attack." },
      { id: "quick_attack", name: "Quick Attack", type: "Normal", power: 40, accuracy: 100, description: "Fast rush." },
      { id: "iron_tail", name: "Iron Tail", type: "Baja", power: 100, accuracy: 75, description: "Steel tail strike." }
    ],
    description: "Gabungan Pikachu dan Meowth."
  },
  mewmeoth: {
    id: "mewmeoth",
    name: "Mewmeoth",
    types: ["Psikis", "Normal"],
    spritePath: "/assets/aistudio/memeowth_dc21a341.png",
    requiredSpeciesIds: ["mew", "meowth"],
    statMultiplier: 1.45,
    moves: [
      { id: "psychic", name: "Psychic", type: "Psikis", power: 90, accuracy: 100, description: "Telekinetic blast." },
      { id: "pay_day", name: "Pay Day", type: "Normal", power: 40, accuracy: 100, description: "Coin toss attack." },
      { id: "shadow_ball", name: "Shadow Ball", type: "Hantu", power: 80, accuracy: 100, description: "Dark energy orb." },
      { id: "scratch", name: "Scratch", type: "Normal", power: 40, accuracy: 100, description: "Sharp claws rake." }
    ],
    description: "Gabungan Mew dan Meowth."
  },
  macevi: {
    id: "macevi",
    name: "Macevi",
    types: ["Psikis", "Api"],
    spritePath: "/assets/aistudio/macevi_e940c5d5.png",
    requiredSpeciesIds: ["mew", "charizard"],
    statMultiplier: 1.6,
    moves: [
      { id: "flamethrower", name: "Flamethrower", type: "Api", power: 90, accuracy: 100, description: "Blazing fire stream." },
      { id: "psychic", name: "Psychic", type: "Psikis", power: 90, accuracy: 100, description: "Telekinetic blast." },
      { id: "dragon_claw", name: "Dragon Claw", type: "Naga", power: 80, accuracy: 100, description: "Dragon slash." },
      { id: "fire_blast", name: "Fire Blast", type: "Api", power: 110, accuracy: 85, description: "Intense fire explosion." }
    ],
    description: "Fusion eksperimental Mew dan Charizard."
  },
  starnix: {
    id: "starnix",
    name: "Starnix",
    types: ["Air", "Baja"],
    spritePath: "/assets/aistudio/starnix_7f7a1a4d.png",
    requiredSpeciesIds: ["starmie", "steelix"],
    statMultiplier: 1.5,
    moves: [
      { id: "surf", name: "Surf", type: "Air", power: 90, accuracy: 100, description: "Tidal wave." },
      { id: "meteor_mash", name: "Meteor Mash", type: "Baja", power: 90, accuracy: 90, description: "Punch like meteor." },
      { id: "psychic", name: "Psychic", type: "Psikis", power: 90, accuracy: 100, description: "Telekinetic blast." },
      { id: "earthquake", name: "Earthquake", type: "Tanah", power: 100, accuracy: 100, description: "Ground tremor." }
    ],
    description: "Fusion Starmie dan Steelix."
  },
  marsmemew: {
    id: "marsmemew",
    name: "Marsmemew",
    types: ["Hantu", "Psikis"],
    spritePath: "/assets/aistudio/marsmemew_6c0eb2d1.png",
    requiredSpeciesIds: ["marshadow", "mew"],
    statMultiplier: 1.6,
    moves: [
      { id: "spectral_thief", name: "Spectral Thief", type: "Hantu", power: 95, accuracy: 100, description: "Strikes swiftly from the target shadow." },
      { id: "psychic", name: "Psychic", type: "Psikis", power: 90, accuracy: 100, description: "Strong telekinetic blast." },
      { id: "shadow_ball", name: "Shadow Ball", type: "Hantu", power: 85, accuracy: 100, description: "Dark spectral energy orb." },
      { id: "aura_sphere", name: "Aura Sphere", type: "Psikis", power: 85, accuracy: 100, description: "Focused aura blast." }
    ],
    description: "Fusion mistis legendaris Marshadow dan Mew dengan kekuatan bayangan serta psikis."
  },
  snorduck: {
    id: "snorduck",
    name: "Snorduck",
    types: ["Normal", "Air"],
    spritePath: "/assets/aistudio/snorduck_88cdbaa7.png",
    requiredSpeciesIds: ["snorlax", "psyduck"],
    statMultiplier: 1.5,
    moves: [
      { id: "body_slam", name: "Body Slam", type: "Normal", power: 90, accuracy: 100, description: "Massive full-body slam." },
      { id: "hydro_pump", name: "Hydro Pump", type: "Air", power: 110, accuracy: 85, description: "High-pressure water blast." },
      { id: "zen_headbutt", name: "Zen Headbutt", type: "Psikis", power: 85, accuracy: 95, description: "Psychic-charged headbutt." },
      { id: "heavy_slam", name: "Heavy Slam", type: "Baja", power: 95, accuracy: 95, description: "Crushing heavyweight impact." }
    ],
    description: "Gabungan Snorlax dan Psyduck dengan ketahanan raksasa dan semburan air psikis."
  },
  mr_mimirie: {
    id: "mr_mimirie",
    name: "Mr. Mimirie",
    types: ["Psikis", "Es"],
    spritePath: "/assets/aistudio/mr_mimirie_447a6371.png",
    requiredSpeciesIds: ["mr_mime", "mr_rime"],
    statMultiplier: 1.5,
    moves: [
      { id: "psychic", name: "Psychic", type: "Psikis", power: 90, accuracy: 100, description: "Strong telekinetic blast." },
      { id: "freeze_dry", name: "Freeze-Dry", type: "Es", power: 85, accuracy: 100, description: "Freezing wave that chills any foe." },
      { id: "dazzling_gleam", name: "Dazzling Gleam", type: "Psikis", power: 85, accuracy: 100, description: "Flash of dazzling psychic light." },
      { id: "blizzard", name: "Blizzard", type: "Es", power: 110, accuracy: 80, description: "Howling icy tempest." }
    ],
    description: "Fusion Mr. Mime dan Mr. Rime yang memadukan pantonim psikis dengan tongkat es."
  }
};
var FUSION_FORM_LIST = Object.values(FUSION_FORMS);
var HYPER_MIN_LEVEL = 80;
var HYPER_DAMAGE_RESISTANCE_MULT = 0.75;
var HYPER_FORMS = {
  arceus: {
    id: "arceus",
    name: "Arceus",
    types: ["Normal"],
    spritePath: "/assets/aistudio/arceus_a2d9f462.png",
    recipes: [
      ["pikachu", "starmie", "steelix"],
      ["ditto", "mew"],
      ["venusaur", "charizard", "blastoise"]
    ],
    powerMultiplierVsArceus: 1,
    resistanceMultiplier: HYPER_DAMAGE_RESISTANCE_MULT,
    accentColor: "#CA8A04",
    moves: [
      { id: "judgment", name: "Judgment", type: "Normal", power: 115, accuracy: 100, description: "Cahaya penghakiman absolut yang menghancurkan lawan." },
      { id: "hyper_beam", name: "Hyper Beam", type: "Normal", power: 120, accuracy: 90, description: "Sinar energi puncak berdaya hancur besar." },
      { id: "cosmic_ray", name: "Cosmic Ray", type: "Psikis", power: 95, accuracy: 100, description: "Gelombang kosmik penembus pertahanan." },
      { id: "earth_power", name: "Earth Power", type: "Tanah", power: 95, accuracy: 100, description: "Retakan energi bumi dahsyat di bawah lawan." }
    ],
    description: "Wujud Hyper pencipta bertipe Normal dengan daya tahan tinggi (damage masuk 0.75\xD7). Kekuatan +5% di atas Pok\xE9mon Mega/Fusion terkuat."
  },
  shadow_arceus: {
    id: "shadow_arceus",
    name: "Shadow Arceus",
    types: ["Normal"],
    spritePath: "/assets/aistudio/shadow_arceus_c3dd782f.png",
    recipes: [
      ["meowth", "weezing", "arbok"],
      ["ditto", "marshadow"],
      ["mew", "marshadow"],
      ["ditto", "darkrai"],
      ["mew", "darkrai"]
    ],
    powerMultiplierVsArceus: 1,
    resistanceMultiplier: HYPER_DAMAGE_RESISTANCE_MULT,
    accentColor: "#334155",
    moves: [
      { id: "shadow_judgment", name: "Shadow Judgment", type: "Normal", power: 115, accuracy: 100, description: "Hantaman siluet penghakiman pekat tanpa celah." },
      { id: "void_pulse", name: "Void Pulse", type: "Hantu", power: 100, accuracy: 100, description: "Gelombang kekosongan dari dimensi bayangan." },
      { id: "giga_impact", name: "Giga Impact", type: "Normal", power: 120, accuracy: 90, description: "Tubrukan bayangan berkecepatan tinggi." },
      { id: "night_eclipse", name: "Night Eclipse", type: "Hantu", power: 95, accuracy: 100, description: "Kegelapan gerhana yang menekan lawan." }
    ],
    description: "Wujud bayangan Hyper bertipe Normal dengan daya tahan tinggi (damage masuk 0.75\xD7). Kekuatan setara Arceus."
  },
  shine_arceus: {
    id: "shine_arceus",
    name: "Shine Arceus",
    types: ["Normal"],
    spritePath: "/assets/aistudio/shine_arceus_51b5baac.png",
    recipes: [
      ["kyogre", "groudon", "rayquaza"],
      ["reshiram", "zekrom", "kyurem"],
      ["xerneas", "yveltal", "zygarde"],
      ["solgaleo", "lunala", "nekrozma"]
    ],
    powerMultiplierVsArceus: 1.05,
    resistanceMultiplier: HYPER_DAMAGE_RESISTANCE_MULT,
    accentColor: "#0891B2",
    moves: [
      { id: "prismatic_judgment", name: "Prismatic Judgment", type: "Normal", power: 125, accuracy: 100, description: "Penghakiman cahaya pelangi terkuat di seluruh dunia." },
      { id: "radiant_beam", name: "Radiant Beam", type: "Normal", power: 115, accuracy: 100, description: "Pancaran spektrum murni yang tak terhindarkan." },
      { id: "stellar_flare", name: "Stellar Flare", type: "Api", power: 105, accuracy: 95, description: "Ledakan cahaya bintang yang membara." },
      { id: "astral_roar", name: "Astral Roar", type: "Naga", power: 105, accuracy: 95, description: "Auman energi astral dari luar dimensi." }
    ],
    description: "Wujud puncak Hyper bercahaya pelangi bertipe Normal dengan daya tahan tinggi (damage masuk 0.75\xD7). Kekuatan +5% di atas Arceus."
  }
};
var HYPER_FORM_LIST = Object.values(HYPER_FORMS);
var TRAINER_CHARACTERS = {
  ash: {
    id: "ash",
    name: "Ash",
    role: "Trainer Petualang",
    description: "Pelatih penuh semangat petualangan.",
    frontPath: "/assets/aistudio/Ash_4971df5f.png",
    sheetPath: "/assets/aistudio/Ash_3_cbe547e2.png",
    sheetLayout: "three_col",
    accentColor: "#EF4444"
  },
  misty: {
    id: "misty",
    name: "Misty",
    role: "Ahli Tipe Air",
    description: "Ahli Pok\xE9mon tipe air yang tangguh.",
    frontPath: "/assets/aistudio/misty_63279a50.webp",
    sheetPath: "/assets/aistudio/misty_3_81f0a75c.png",
    sheetLayout: "two_row",
    accentColor: "#3B82F6"
  },
  brock: {
    id: "brock",
    name: "Brock",
    role: "Pemimpin Gym",
    description: "Pemimpin gym berhati baja.",
    frontPath: "/assets/aistudio/Brock_dce863fb.png",
    sheetPath: "/assets/aistudio/Brock_3_43abed9a.png",
    sheetLayout: "three_col",
    accentColor: "#B45309"
  }
};
var TRAINER_CHARACTER_LIST = Object.values(TRAINER_CHARACTERS);
var MEGA_FORM_SPECS = [
  {
    id: "mega_mewtwo_x",
    name: "Mega Mewtwo X",
    baseSpeciesId: "mewtwo",
    overrideSpeciesId: "mega_mewtwo_x",
    spritePath: "/assets/aistudio/mega_mewtwo_x_1bbe2d29.png",
    description: "Wujud Mega Mewtwo X dengan kekuatan fisik dan daya serang jarak dekat ekstrem."
  },
  {
    id: "mega_mewtwo_y",
    name: "Mega Mewtwo Y",
    baseSpeciesId: "mewtwo",
    overrideSpeciesId: "mega_mewtwo_y",
    spritePath: "/assets/aistudio/mega_mewtwo_y_152e53b1.png",
    description: "Wujud Mega Mewtwo Y dengan energi psikis murni serta kecepatan tinggi."
  },
  {
    id: "mega_rayquaza",
    name: "Mega Rayquaza",
    baseSpeciesId: "rayquaza",
    spritePath: "/assets/aistudio/mega_rayquaza_2cf3cf60.png",
    description: "Evolusi Mega penguasa langit yang melipatgandakan seluruh kekuatan tempur 1.5\xD7."
  },
  {
    id: "primal_groudon",
    name: "Primal Groudon",
    baseSpeciesId: "groudon",
    spritePath: "/assets/aistudio/primal_groudan_6158dd74.png",
    description: "Kebangkitan purba Groudon dengan energi magma membara dan kekuatan 1.5\xD7."
  },
  {
    id: "primal_kyogre",
    name: "Primal Kyogre",
    baseSpeciesId: "kyogre",
    spritePath: "/assets/aistudio/primal_kyogre_9f1b6e66.png",
    description: "Kebangkitan purba Kyogre dengan kuasa samudera purba dan kekuatan 1.5\xD7."
  },
  {
    id: "mega_charizard_x",
    name: "Mega Charizard X",
    baseSpeciesId: "charizard",
    overrideTypes: ["Api", "Naga"],
    spritePath: "/assets/aistudio/mega_charizard_x_ecd80b58.png",
    description: "Wujud Mega Charizard X bermandi api biru membara yang berubah bertipe Api / Naga."
  },
  {
    id: "mega_blaziken",
    name: "Mega Blaziken",
    baseSpeciesId: "blaziken",
    spritePath: "/assets/aistudio/mega_blaziken_09c903ed.png",
    description: "Wujud Mega Blaziken dengan tendangan api berkecepatan tinggi dan kekuatan 1.5\xD7."
  },
  {
    id: "mega_metagross",
    name: "Mega Metagross",
    baseSpeciesId: "metagross",
    spritePath: "/assets/aistudio/mega_metagross_5032aaac.png",
    description: "Wujud Mega Metagross dengan empat cakar baja raksasa dan komputer otak super."
  },
  {
    id: "mega_gallade",
    name: "Mega Gallade",
    baseSpeciesId: "gallade",
    spritePath: "/assets/aistudio/meag_gallade_eafc9b71.png",
    description: "Wujud Mega Gallade berjubah ksatria dengan pedang energi ganda di kedua lengannya."
  },
  {
    id: "mega_gardevoir",
    name: "Mega Gardevoir",
    baseSpeciesId: "gardevoir",
    spritePath: "/assets/aistudio/mega_gardevoir_156bcce3.png",
    description: "Wujud Mega Gardevoir bergaun putih megah yang memancarkan gelombang psikis luar biasa."
  },
  {
    id: "mega_gengar",
    name: "Mega Gengar",
    baseSpeciesId: "gengar",
    spritePath: "/assets/aistudio/mega_gengar_3c331ba9.png",
    description: "Wujud Mega Gengar dengan mata ketiga pemantau dimensi bayangan dan serangan mematikan."
  },
  {
    id: "mega_starmie",
    name: "Mega Starmie",
    baseSpeciesId: "starmie",
    spritePath: "/assets/aistudio/mega_starmie_34389962.jpeg",
    description: "Wujud Mega Starmie dengan inti permata merah berpendar kuat dan kecepatan berputar tinggi."
  },
  {
    id: "mega_lucario",
    name: "Mega Lucario",
    baseSpeciesId: "lucario",
    spritePath: "/assets/aistudio/mega_lucario_a118c3da.png",
    description: "Wujud Mega Lucario yang memadatkan aura tempur penuh menjadi daya serang luar biasa."
  },
  {
    id: "mega_scizor",
    name: "Mega Scizor",
    baseSpeciesId: "scizor",
    spritePath: "/assets/aistudio/mega_scizor_2bad3c67.png",
    description: "Wujud Mega Scizor dengan capit baja bergerigi tajam dan zirah merah berkecepatan tinggi."
  },
  {
    id: "mega_steelix",
    name: "Mega Steelix",
    baseSpeciesId: "steelix",
    spritePath: "/assets/aistudio/mega_steelix_f96a5639.png",
    description: "Wujud Mega Steelix berlapiskan kristal prisma mengorbit dengan pertahanan baja kokoh."
  },
  {
    id: "mega_alakazam",
    name: "Mega Alakazam",
    baseSpeciesId: "alakazam",
    spritePath: "/assets/aistudio/mega_alakazam_0bbeca16.png",
    description: "Wujud Mega Alakazam yang bermeditasi melayang sambil mengendalikan lima sendok telekinetik sekaligus."
  }
];
var MEGA_BASE_SPECIES_SET = new Set(MEGA_FORM_SPECS.map((m) => m.baseSpeciesId));
var MEGA_ELIGIBLE_SPECIES_COUNT = MEGA_BASE_SPECIES_SET.size;
function canMegaEvolve(speciesId) {
  return MEGA_BASE_SPECIES_SET.has(speciesId);
}
function getMegaDisplayInfo(speciesId, baseName, baseSpritePath, megaForm, baseTypes) {
  if (speciesId === "mewtwo") {
    const id = megaForm === "x" ? "mega_mewtwo_x" : "mega_mewtwo_y";
    const def = MEGA_FORM_SPECS.find((m) => m.id === id);
    if (def) {
      const overrideSp = def.overrideSpeciesId ? POKEMON_SPECIES[def.overrideSpeciesId] : void 0;
      return {
        name: def.name,
        spritePath: def.spritePath,
        types: overrideSp?.types ?? baseTypes
      };
    }
  }
  const match = MEGA_FORM_SPECS.find((m) => m.baseSpeciesId === speciesId);
  if (match) {
    return {
      name: match.name,
      spritePath: match.spritePath,
      types: match.overrideTypes ?? baseTypes
    };
  }
  return { name: `Mega ${baseName}`, spritePath: baseSpritePath, types: baseTypes };
}
function computeFusionBaseStats(form) {
  const parents = form.requiredSpeciesIds.map((id) => POKEMON_SPECIES[id]).filter((sp) => Boolean(sp));
  const list = parents.length > 0 ? parents : [POKEMON_SPECIES["pikachu"]];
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
    baseSpd: Math.round(avgSpd * scale)
  };
}
function getStrongestMegaFusionTotal() {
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
function computeHyperFormStats(formId) {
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
function computeRealPokemonStats(speciesId, level) {
  const hyperForm = HYPER_FORMS[speciesId];
  if (hyperForm) {
    const h = computeHyperFormStats(hyperForm.id);
    return { maxHp: h.maxHp, atk: h.atk, def: h.def, spd: h.spd };
  }
  const fusionForm = FUSION_FORMS[speciesId];
  const sp = fusionForm ? computeFusionBaseStats(fusionForm) : POKEMON_SPECIES[speciesId] || POKEMON_SPECIES["pikachu"];
  const l = Math.max(10, Math.min(MAX_HYPER_LEVEL, level));
  const iv = 31;
  return {
    maxHp: Math.floor((2 * sp.baseHp + iv) * l / 100) + l + 10,
    atk: Math.floor((2 * sp.baseAtk + iv) * l / 100) + 5,
    def: Math.floor((2 * sp.baseDef + iv) * l / 100) + 5,
    spd: Math.floor((2 * sp.baseSpd + iv) * l / 100) + 5
  };
}

// src/shared/tradeRules.ts
var TRADE_ADMIN_FEES = {
  basic: 1e4,
  median: 25e3,
  strong: 5e4
};
function getTradeAdminFee(category) {
  return TRADE_ADMIN_FEES[category] ?? TRADE_ADMIN_FEES.basic;
}
function isFusionSpeciesId(speciesId) {
  return Boolean(FUSION_FORMS[speciesId]);
}
function getTradeCategoryForSpecies(speciesId) {
  if (!speciesId || isFusionSpeciesId(speciesId)) return null;
  const sp = POKEMON_SPECIES[speciesId];
  if (!sp) return null;
  return sp.category;
}

// src/shared/coopCatalog.ts
function getCatchProbability(ballId, hpRatio) {
  const ratio = Math.max(0, Math.min(1, hpRatio));
  const eps = 1e-4;
  switch (ballId) {
    case "poke_ball":
      if (ratio <= 0.025 + eps) return 0.5;
      return 0;
    case "ultra_ball":
      if (ratio <= 0.025 + eps) return 1;
      if (ratio <= 0.05 + eps) return 0.5;
      if (ratio <= 0.075 + eps) return 0.25;
      return 0;
    case "master_ball":
      if (ratio <= 0.05 + eps) return 1;
      if (ratio <= 0.075 + eps) return 0.5;
      return 0;
    default:
      return 0;
  }
}
var BALL_CATCH_INFO = {
  poke_ball: {
    name: "Pok\xE9 Ball",
    catchThreshold: 0.025,
    maxThreshold: 0.025,
    tiers: [
      { maxHpPct: 2.5, chancePct: 50, label: "HP \u2264 2,5% \u2192 50% Peluang" }
    ],
    summary: "HP \u2264 2,5% = 50% Peluang"
  },
  ultra_ball: {
    name: "Ultra Ball",
    catchThreshold: 0.075,
    maxThreshold: 0.075,
    tiers: [
      { maxHpPct: 2.5, chancePct: 100, label: "HP \u2264 2,5% \u2192 100% Tangkap" },
      { maxHpPct: 5, chancePct: 50, label: "HP \u2264 5,0% \u2192 50% Peluang" },
      { maxHpPct: 7.5, chancePct: 25, label: "HP \u2264 7,5% \u2192 25% Peluang" }
    ],
    summary: "HP \u2264 2,5% = 100%, \u2264 5% = 50%, \u2264 7,5% = 25%"
  },
  master_ball: {
    name: "Master Ball",
    catchThreshold: 0.075,
    maxThreshold: 0.075,
    tiers: [
      { maxHpPct: 5, chancePct: 100, label: "HP \u2264 5,0% \u2192 100% Tangkap" },
      { maxHpPct: 7.5, chancePct: 50, label: "HP \u2264 7,5% \u2192 50% Peluang" }
    ],
    summary: "HP \u2264 5% = 100%, \u2264 7,5% = 50%"
  }
};
var AREA_WILD_POOL = {
  area_0: ["pikachu", "celebi", "latias", "latios", "greninja", "ho_oh"],
  area_1: ["ditto", "jigglypuff", "venusaur", "charizard"],
  area_1b: ["snorlax", "gardevoir", "gallade", "raikou", "miraidon"],
  area_1c: ["mimikyu", "zoroark", "blaziken", "golisopod", "deoxis"],
  area_1d: ["eevee", "terapagos", "nihilego", "silvally", "nekrozma"],
  area_2a: ["pinsir", "dragonite", "lilligant", "diancie", "zarude", "chien_pao"],
  area_2b: ["victini", "scolipede", "roserade", "wo_chien", "rayquaza"],
  area_2c: ["steelix", "melmetal", "moltres", "calyrex", "reshiram", "lugia"],
  area_2d: ["lucario", "zapdos", "zekrom", "centiskorch", "ogerpon", "groudon"],
  area_3a: ["psyduck", "starmie", "armaldo", "blastoise", "dialga", "jirachi"],
  area_3b: ["manaphy", "palkia", "yveltal"],
  area_3c: ["cleavor", "shaymin", "buzzwole", "zygarde", "solgaleo", "giratina"],
  area_3d: ["kyogre"],
  area_underwater: ["eternatus"],
  area_4a: ["gengar", "lapras", "lunala", "baxcalibur", "xerneas", "suicune"],
  area_4b: ["articuno", "metagross", "kyurem", "glastrier", "mew", "entei", "alakazam"],
  area_4c: ["mr_mime", "mr_rime", "scizor", "magearna", "cresselia"],
  area_4d: ["meowth", "arbok", "weezing", "darkrai", "garchomp", "genesect", "mewtwo", "marshadow"]
};
var WILD_SPECIES_TEMPLATES = {
  celebi: {
    id: "celebi",
    name: "Celebi",
    types: ["Psikis", "Rumput"],
    spritePath: "/assets/aistudio/celebi_31384fd4.png",
    baseHp: 185,
    baseAtk: 102,
    baseDef: 104,
    baseSpd: 102,
    baseExpYield: 92,
    coinReward: 1,
    moves: [
      { id: "daun_sihir", name: "Daun Sihir", type: "Rumput", power: 55, accuracy: 100, description: "Serangan daun berkilau yang selalu akurat." },
      { id: "kebingungan", name: "Gelombang Psikis", type: "Psikis", power: 65, accuracy: 95, description: "Memancarkan energi pikiran yang tajam." },
      { id: "bom_benih", name: "Bom Benih", type: "Rumput", power: 75, accuracy: 95, description: "Melempar benih bertenaga tinggi ke lawan." },
      { id: "sinar_waktu", name: "Sinar Waktu", type: "Psikis", power: 92, accuracy: 90, description: "Jurus pamungkas penjaga arus waktu." }
    ]
  },
  victini: {
    id: "victini",
    name: "Victini",
    types: ["Psikis", "Api"],
    spritePath: "/assets/aistudio/victini_67cbd0d9.png",
    baseHp: 182,
    baseAtk: 108,
    baseDef: 99,
    baseSpd: 104,
    baseExpYield: 102,
    coinReward: 2,
    moves: [
      { id: "bara_kemenangan", name: "Bara Kemenangan", type: "Api", power: 58, accuracy: 100, description: "Percikan api cepat yang membakar lawan." },
      { id: "dorongan_psikis", name: "Dorongan Psikis", type: "Psikis", power: 66, accuracy: 95, description: "Gelombang telekinetik yang menghantam keras." },
      { id: "bom_api", name: "Bom Api V", type: "Api", power: 82, accuracy: 92, description: "Api berbentuk V yang meledak hebat." },
      { id: "cahaya_bintang", name: "Cahaya Bintang", type: "Normal", power: 72, accuracy: 100, description: "Serangan cahaya cepat penuh energi." }
    ]
  },
  mew: {
    id: "mew",
    name: "Origin Mew",
    types: ["Psikis"],
    spritePath: "/assets/aistudio/mew_2285a17c.png",
    baseHp: 200,
    baseAtk: 118,
    baseDef: 118,
    baseSpd: 118,
    baseExpYield: 108,
    coinReward: 2,
    moves: [
      { id: "tepuk_aura", name: "Tepuk Aura", type: "Normal", power: 55, accuracy: 100, description: "Serangan lincah dengan aura murni." },
      { id: "psikokinesis", name: "Psikokinesis", type: "Psikis", power: 78, accuracy: 95, description: "Kekuatan pikiran yang menghempaskan target." },
      { id: "pulsasi_kuno", name: "Pulsasi Kuno", type: "Naga", power: 72, accuracy: 95, description: "Gelombang kejut energi purba." },
      { id: "sinar_asal", name: "Sinar Asal", type: "Psikis", power: 92, accuracy: 90, description: "Ledakan cahaya awal penciptaan." }
    ]
  },
  manaphy: {
    id: "manaphy",
    name: "Manaphy",
    types: ["Air"],
    spritePath: "/assets/aistudio/Manaphy_6329b525.png",
    baseHp: 185,
    baseAtk: 102,
    baseDef: 104,
    baseSpd: 102,
    baseExpYield: 98,
    coinReward: 2,
    moves: [
      { id: "pulsasi_air", name: "Pulsasi Air", type: "Air", power: 60, accuracy: 100, description: "Cincin air bertekanan menuju target." },
      { id: "gelembung_sinar", name: "Gelembung Sinar", type: "Air", power: 68, accuracy: 95, description: "Rentetan gelembung biru berkilau." },
      { id: "ombak_hati", name: "Ombak Hati", type: "Air", power: 84, accuracy: 92, description: "Pasang surut samudra yang menyapu arena." },
      { id: "embun_beku", name: "Embun Beku", type: "Es", power: 70, accuracy: 95, description: "Hembusan kabut laut dingin." }
    ]
  },
  genesect: {
    id: "genesect",
    name: "Genesect",
    types: ["Serangga", "Baja"],
    spritePath: "/assets/aistudio/genesect_7ea39dd9.png",
    baseHp: 175,
    baseAtk: 144,
    baseDef: 112,
    baseSpd: 118,
    baseExpYield: 120,
    coinReward: 2,
    moves: [
      { id: "cakar_baja", name: "Cakar Baja", type: "Baja", power: 64, accuracy: 98, description: "Sabetan cakar logam presisi tinggi." },
      { id: "dengung_serangga", name: "Dengung Serangga", type: "Serangga", power: 78, accuracy: 95, description: "Gelombang sonik berfrekuensi tajam." },
      { id: "bom_tekno", name: "Ledakan Tekno", type: "Baja", power: 95, accuracy: 90, description: "Tembakan energi dari meriam punggung." },
      { id: "sinar_listrik", name: "Sinar Sinyal", type: "Listrik", power: 74, accuracy: 95, description: "Tembakan plasma bertegangan tinggi." }
    ]
  },
  silvally: {
    id: "silvally",
    name: "Silvally",
    types: ["Normal", "Baja"],
    spritePath: "/assets/aistudio/silvally_750e0c1c.png",
    baseHp: 195,
    baseAtk: 110,
    baseDef: 110,
    baseSpd: 110,
    baseExpYield: 128,
    coinReward: 3,
    moves: [
      { id: "terjang_ganda", name: "Terjang Ganda", type: "Normal", power: 68, accuracy: 98, description: "Serbuan kilat dua kali berturut-turut." },
      { id: "taring_logam", name: "Taring Logam", type: "Baja", power: 74, accuracy: 95, description: "Gigitan penuh kekuatan baja." },
      { id: "multi_serang", name: "Multi Serang", type: "Normal", power: 92, accuracy: 95, description: "Jurus khas penyesuaian sistem RKS." },
      { id: "sayatan_udara", name: "Sayatan Udara", type: "Terbang", power: 72, accuracy: 95, description: "Tebasan angin berkecepatan tinggi." }
    ]
  },
  raikou: {
    id: "raikou",
    name: "Raikou",
    types: ["Listrik"],
    spritePath: "/assets/aistudio/raikou_3d7d4b16.png",
    baseHp: 192,
    baseAtk: 124,
    baseDef: 98,
    baseSpd: 126,
    baseExpYield: 142,
    coinReward: 3,
    moves: [
      { id: "sengatan_kilat", name: "Sengatan Kilat", type: "Listrik", power: 65, accuracy: 100, description: "Kilatan petir instan yang menyetrum." },
      { id: "taring_guntur", name: "Taring Guntur", type: "Listrik", power: 78, accuracy: 95, description: "Gigitan bermuatan listrik tinggi." },
      { id: "petir_badai", name: "Petir Badai", type: "Listrik", power: 98, accuracy: 88, description: "Sambaran halilintar dari awan punggung." },
      { id: "lompatan_ekstrim", name: "Lompatan Ekstrim", type: "Normal", power: 76, accuracy: 100, description: "Tubrukan super cepat yang mendahului lawan." }
    ]
  },
  entei: {
    id: "entei",
    name: "Entei",
    types: ["Api"],
    spritePath: "/assets/aistudio/entei_b5e6bdd7.png",
    baseHp: 215,
    baseAtk: 124,
    baseDef: 90,
    baseSpd: 112,
    baseExpYield: 148,
    coinReward: 3,
    moves: [
      { id: "taring_api", name: "Taring Api", type: "Api", power: 68, accuracy: 96, description: "Gigitan panas membara." },
      { id: "erupsi_suci", name: "Api Suci", type: "Api", power: 94, accuracy: 92, description: "Semburan api mistis berkekuatan besar." },
      { id: "hentakan_batu", name: "Hentakan Tanah", type: "Tanah", power: 76, accuracy: 95, description: "Guncangan seismik di bawah kaki lawan." },
      { id: "kecepatan_dewa", name: "Kecepatan Dewa", type: "Normal", power: 80, accuracy: 100, description: "Serbuan sekejap mata." }
    ]
  },
  suicune: {
    id: "suicune",
    name: "Suicune",
    types: ["Air"],
    spritePath: "/assets/aistudio/suicune_e72657f3.png",
    baseHp: 202,
    baseAtk: 102,
    baseDef: 134,
    baseSpd: 98,
    baseExpYield: 148,
    coinReward: 3,
    moves: [
      { id: "pancaran_aurora", name: "Pancaran Aurora", type: "Es", power: 70, accuracy: 98, description: "Sinar pelangi dingin kutub utara." },
      { id: "meriam_air", name: "Meriam Air", type: "Air", power: 82, accuracy: 94, description: "Semprotan air deras bertekanan tinggi." },
      { id: "hidro_pompa", name: "Hidro Pompa", type: "Air", power: 100, accuracy: 86, description: "Arus raksasa yang menerjang lawan." },
      { id: "angin_utara", name: "Angin Utara", type: "Terbang", power: 72, accuracy: 96, description: "Hembusan angin dingin pegunungan." }
    ]
  },
  latias: {
    id: "latias",
    name: "Latias",
    types: ["Naga", "Psikis"],
    spritePath: "/assets/aistudio/latias_2c184ea3.png",
    baseHp: 182,
    baseAtk: 120,
    baseDef: 126,
    baseSpd: 124,
    baseExpYield: 156,
    coinReward: 4,
    moves: [
      { id: "nafas_naga", name: "Nafas Naga", type: "Naga", power: 68, accuracy: 100, description: "Hembusan energi naga murni." },
      { id: "bola_kabut", name: "Bola Kabut", type: "Psikis", power: 84, accuracy: 95, description: "Jurus khas gelombang kabut psikis." },
      { id: "pulsasi_naga", name: "Pulsasi Naga", type: "Naga", power: 92, accuracy: 92, description: "Gelombang kejut naga berintensitas tinggi." },
      { id: "sayap_udara", name: "Sayap Udara", type: "Terbang", power: 72, accuracy: 98, description: "Sambaran sayap secepat jet." }
    ]
  },
  latios: {
    id: "latios",
    name: "Latios",
    types: ["Naga", "Psikis"],
    spritePath: "/assets/aistudio/latios_36410fb3.png",
    baseHp: 182,
    baseAtk: 138,
    baseDef: 108,
    baseSpd: 124,
    baseExpYield: 158,
    coinReward: 4,
    moves: [
      { id: "cakar_naga", name: "Cakar Naga", type: "Naga", power: 76, accuracy: 98, description: "Sabetan cakar energi naga." },
      { id: "kilau_pembersih", name: "Kilau Pembersih", type: "Psikis", power: 86, accuracy: 95, description: "Jurus khas pancaran cahaya fokus." },
      { id: "meteor_naga", name: "Meteor Naga", type: "Naga", power: 104, accuracy: 88, description: "Hujan meteor energi naga dari langit." },
      { id: "sabetan_jet", name: "Sabetan Jet", type: "Terbang", power: 74, accuracy: 98, description: "Manuver udara berkecepatan supersonik." }
    ]
  },
  articuno: {
    id: "articuno",
    name: "Articuno",
    types: ["Es", "Terbang"],
    spritePath: "/assets/aistudio/articuno_d85d2a2d.png",
    baseHp: 192,
    baseAtk: 108,
    baseDef: 132,
    baseSpd: 100,
    baseExpYield: 170,
    coinReward: 4,
    moves: [
      { id: "serpihan_es", name: "Serpihan Es", type: "Es", power: 65, accuracy: 100, description: "Lemparan kristal es tajam." },
      { id: "sinar_es", name: "Sinar Es", type: "Es", power: 88, accuracy: 95, description: "Pancaran sinar pembeku." },
      { id: "badai_salju", name: "Badai Salju", type: "Es", power: 104, accuracy: 85, description: "Pusaran salju membekukan seluruh arena." },
      { id: "tebasan_angin", name: "Tebasan Angin", type: "Terbang", power: 78, accuracy: 95, description: "Kepakan sayap pengiris udara." }
    ]
  },
  zapdos: {
    id: "zapdos",
    name: "Zapdos",
    types: ["Listrik", "Terbang"],
    spritePath: "/assets/aistudio/zapdos_6435d62a.png",
    baseHp: 192,
    baseAtk: 132,
    baseDef: 100,
    baseSpd: 114,
    baseExpYield: 178,
    coinReward: 4,
    moves: [
      { id: "paruh_petir", name: "Paruh Petir", type: "Terbang", power: 74, accuracy: 98, description: "Tumbukan paruh dari ketinggian." },
      { id: "halilintar", name: "Halilintar", type: "Listrik", power: 88, accuracy: 95, description: "Sengatan listrik kuat dari sayap runcing." },
      { id: "badai_guntur", name: "Badai Guntur", type: "Listrik", power: 106, accuracy: 86, description: "Sambaran petir langit raksasa." },
      { id: "angin_kencang", name: "Angin Kencang", type: "Terbang", power: 92, accuracy: 90, description: "Pusaran angin topan bertegangan listrik." }
    ]
  },
  moltres: {
    id: "moltres",
    name: "Moltres",
    types: ["Api", "Terbang"],
    spritePath: "/assets/aistudio/moltress_f4d46f40.png",
    baseHp: 192,
    baseAtk: 134,
    baseDef: 102,
    baseSpd: 104,
    baseExpYield: 178,
    coinReward: 4,
    moves: [
      { id: "sayap_api", name: "Sayap Api", type: "Api", power: 76, accuracy: 96, description: "Kepakan sayap penuh nyala api." },
      { id: "serangan_langit", name: "Serangan Langit", type: "Terbang", power: 92, accuracy: 92, description: "Tunjaman berapi dari puncak tebing." },
      { id: "semburan_panas", name: "Semburan Panas", type: "Api", power: 104, accuracy: 88, description: "Gelombang hawa panas yang membakar." },
      { id: "kilau_matahari", name: "Cahaya Bara", type: "Api", power: 84, accuracy: 95, description: "Ledakan cahaya keemasan." }
    ]
  },
  mewtwo: {
    id: "mewtwo",
    name: "Mewtwo",
    types: ["Psikis"],
    spritePath: "/assets/aistudio/mewtwo_d99adeb9.png",
    baseHp: 208,
    baseAtk: 160,
    baseDef: 102,
    baseSpd: 142,
    baseExpYield: 198,
    coinReward: 5,
    moves: [
      { id: "bola_aura", name: "Bola Aura", type: "Psikis", power: 82, accuracy: 100, description: "Bola energi terkonsentrasi yang tak meleset." },
      { id: "psikotebas", name: "Psikotebas", type: "Psikis", power: 86, accuracy: 96, description: "Pisau energi pikiran berdaya hancur tinggi." },
      { id: "psikostrike", name: "Psikostrike", type: "Psikis", power: 108, accuracy: 92, description: "Jurus pamungkas gelombang kejut fisik-psikis." },
      { id: "bola_bayangan", name: "Bola Bayangan", type: "Hantu", power: 82, accuracy: 95, description: "Gumpalan bayangan gelap yang meledak." }
    ]
  },
  kyogre: {
    id: "kyogre",
    name: "Kyogre",
    types: ["Air"],
    spritePath: "/assets/aistudio/Kyogre_e13953ab.png",
    baseHp: 204,
    baseAtk: 159,
    baseDef: 133,
    baseSpd: 104,
    baseExpYield: 215,
    coinReward: 6,
    moves: [
      { id: "ombak_pasang", name: "Ombak Pasang", type: "Air", power: 84, accuracy: 96, description: "Gelombang laut besar menghantam pesisir." },
      { id: "denyut_asal", name: "Denyut Asal", type: "Air", power: 110, accuracy: 88, description: "Jurus khas pancaran biru laut dalam." },
      { id: "sinar_kutub", name: "Sinar Kutub", type: "Es", power: 88, accuracy: 94, description: "Laser dingin membekukan permukaan laut." },
      { id: "guntur_samudra", name: "Guntur Samudra", type: "Listrik", power: 92, accuracy: 88, description: "Petir badai laut di tengah hujan deras." }
    ]
  },
  groudon: {
    id: "groudon",
    name: "Groudon",
    types: ["Tanah", "Api"],
    spritePath: "/assets/aistudio/Groudon_89be5345.png",
    baseHp: 204,
    baseAtk: 159,
    baseDef: 133,
    baseSpd: 104,
    baseExpYield: 215,
    coinReward: 6,
    moves: [
      { id: "gempa_bumi", name: "Gempa Bumi", type: "Tanah", power: 92, accuracy: 96, description: "Guncangan hebat yang meretakkan tanah." },
      { id: "pedang_jurang", name: "Pedang Jurang", type: "Tanah", power: 112, accuracy: 88, description: "Jurus khas bilah batu raksasa dari bumi." },
      { id: "ledakan_magma", name: "Ledakan Magma", type: "Api", power: 95, accuracy: 90, description: "Semburan lahar panas dari lempeng bumi." },
      { id: "cakar_naga_g", name: "Hantaman Naga", type: "Naga", power: 84, accuracy: 95, description: "Ayunan ekor dan cakar raksasa." }
    ]
  },
  rayquaza: {
    id: "rayquaza",
    name: "Rayquaza",
    types: ["Naga", "Terbang"],
    spritePath: "/assets/aistudio/rayquaza_b40d6a2b.png",
    baseHp: 210,
    baseAtk: 175,
    baseDef: 105,
    baseSpd: 112,
    baseExpYield: 235,
    coinReward: 7,
    moves: [
      { id: "sayatan_udara_r", name: "Tebasan Stratosfer", type: "Terbang", power: 86, accuracy: 96, description: "Arus udara tajam dari lapisan ozon." },
      { id: "naik_naga", name: "Naik Naga", type: "Terbang", power: 114, accuracy: 92, description: "Jurus khas terjunan zamrud dari langit." },
      { id: "amarah_naga", name: "Amarah Naga", type: "Naga", power: 108, accuracy: 90, description: "Gelombang energi naga tak terbendung." },
      { id: "kecepatan_ozon", name: "Kecepatan Ozon", type: "Normal", power: 84, accuracy: 100, description: "Terjangan kilat tanpa celah." }
    ]
  },
  lugia: {
    id: "lugia",
    name: "Lugia",
    types: ["Psikis", "Terbang"],
    spritePath: "/assets/aistudio/lugia_6977890c.png",
    baseHp: 210,
    baseAtk: 104,
    baseDef: 164,
    baseSpd: 124,
    baseExpYield: 225,
    coinReward: 6,
    moves: [
      { id: "ledakan_aero", name: "Ledakan Aero", type: "Terbang", power: 106, accuracy: 92, description: "Jurus khas meriam pusaran angin perak." },
      { id: "gelombang_batin", name: "Gelombang Batin", type: "Psikis", power: 88, accuracy: 96, description: "Tekanan psikis penjaga lautan." },
      { id: "arus_dalam", name: "Arus Dalam", type: "Air", power: 88, accuracy: 94, description: "Pusaran air laut dalam yang dahsyat." },
      { id: "hembusan_naga", name: "Hembusan Naga", type: "Naga", power: 84, accuracy: 96, description: "Serangan nafas bertenaga tinggi." }
    ]
  },
  ho_oh: {
    id: "ho_oh",
    name: "Ho-Oh",
    types: ["Api", "Terbang"],
    spritePath: "/assets/aistudio/ho-oh_e5742142.png",
    baseHp: 210,
    baseAtk: 146,
    baseDef: 144,
    baseSpd: 104,
    baseExpYield: 225,
    coinReward: 6,
    moves: [
      { id: "api_sakral", name: "Api Sakral", type: "Api", power: 108, accuracy: 92, description: "Jurus khas api pelangi pembawa harapan." },
      { id: "burung_berani", name: "Terjangan Pelangi", type: "Terbang", power: 98, accuracy: 92, description: "Serbuan udara dengan sayap bercahaya." },
      { id: "sinar_fajar", name: "Sinar Fajar", type: "Rumput", power: 90, accuracy: 95, description: "Cahaya matahari pagi yang terkumpul." },
      { id: "bola_bayangan_h", name: "Bola Bintang", type: "Psikis", power: 84, accuracy: 96, description: "Pancaran energi langit kuno." }
    ]
  },
  dialga: {
    id: "dialga",
    name: "Dialga",
    types: ["Baja", "Naga"],
    spritePath: "/assets/aistudio/dialga_34d234ee.png",
    baseHp: 206,
    baseAtk: 165,
    baseDef: 128,
    baseSpd: 106,
    baseExpYield: 280,
    coinReward: 9,
    isBoss: true,
    moves: [
      { id: "auman_waktu", name: "Auman Waktu", type: "Naga", power: 120, accuracy: 90, description: "Jurus khas distorsi ruang-waktu yang mengguncang semesta." },
      { id: "meriam_kilat", name: "Meriam Kilat Baja", type: "Baja", power: 96, accuracy: 95, description: "Tembakan cahaya logam dari permata dada." },
      { id: "kekuatan_bumi", name: "Kekuatan Bumi", type: "Tanah", power: 88, accuracy: 96, description: "Ledakan energi tanah di bawah lawan." },
      { id: "cakar_waktu", name: "Cakar Berlian", type: "Baja", power: 86, accuracy: 98, description: "Tebasan baja sekeras intan." }
    ]
  },
  palkia: {
    id: "palkia",
    name: "Palkia",
    types: ["Air", "Naga"],
    spritePath: "/assets/aistudio/palkia_2c7827e8.png",
    baseHp: 196,
    baseAtk: 165,
    baseDef: 128,
    baseSpd: 116,
    baseExpYield: 280,
    coinReward: 9,
    isBoss: true,
    moves: [
      { id: "belah_ruang", name: "Belah Ruang", type: "Naga", power: 118, accuracy: 92, description: "Jurus khas sobekan dimensi yang membelah arena." },
      { id: "gelombang_kosmik", name: "Gelombang Kosmik", type: "Air", power: 98, accuracy: 92, description: "Arus air berenergi mutiara bintang." },
      { id: "kekuatan_kuno", name: "Aura Mutiara", type: "Psikis", power: 90, accuracy: 96, description: "Ledakan cahaya dari bahu mutiara." },
      { id: "serbuan_naga_p", name: "Serbuan Ruang", type: "Naga", power: 88, accuracy: 96, description: "Hantaman berkecepatan teleportasi." }
    ]
  },
  giratina: {
    id: "giratina",
    name: "Giratina",
    types: ["Hantu", "Naga"],
    spritePath: "/assets/aistudio/giratina_a43e1563.png",
    baseHp: 254,
    baseAtk: 114,
    baseDef: 136,
    baseSpd: 102,
    baseExpYield: 320,
    coinReward: 11,
    isBoss: true,
    moves: [
      { id: "kekuatan_bayangan", name: "Kekuatan Bayangan", type: "Hantu", power: 122, accuracy: 92, description: "Jurus khas serangan tak terhindarkan dari Dunia Terbalik." },
      { id: "denyut_terbalik", name: "Denyut Terbalik", type: "Naga", power: 104, accuracy: 94, description: "Gelombang energi naga gelap." },
      { id: "sayap_hantu", name: "Sayap Gelap", type: "Hantu", power: 92, accuracy: 96, description: "Tebasan sayap bayangan berduri." },
      { id: "cakar_dimensi", name: "Cakar Dimensi", type: "Naga", power: 90, accuracy: 96, description: "Sabetan cakar emas penghancur realitas." }
    ]
  },
  pikachu: {
    id: "pikachu",
    name: "Pikachu",
    types: ["Listrik"],
    spritePath: "/assets/aistudio/pikachu_759ceafd.png",
    baseHp: 135,
    baseAtk: 64,
    baseDef: 52,
    baseSpd: 102,
    baseExpYield: 78,
    coinReward: 1,
    moves: [
      { id: "sengatan_cepat", name: "Sengatan Kilat", type: "Listrik", power: 58, accuracy: 100, description: "Percikan listrik cepat dari pipi merahnya." },
      { id: "serangan_kilat_p", name: "Serangan Cepat", type: "Normal", power: 52, accuracy: 100, description: "Terjangan kilat yang selalu mendahului lawan." },
      { id: "ekor_besi", name: "Ekor Besi", type: "Baja", power: 72, accuracy: 92, description: "Hantaman ekor mengeras bagaikan logam baja." },
      { id: "petir_seratus", name: "Petir 100.000 Volt", type: "Listrik", power: 90, accuracy: 92, description: "Jurus andalan pelepasan listrik tegangan tinggi." }
    ]
  },
  meowth: {
    id: "meowth",
    name: "Meowth",
    types: ["Normal"],
    spritePath: "/assets/aistudio/Mewth_893353ba.png",
    baseHp: 140,
    baseAtk: 52,
    baseDef: 44,
    baseSpd: 100,
    baseExpYield: 76,
    coinReward: 1,
    moves: [
      { id: "cakaran_kilat", name: "Cakaran Cepat", type: "Normal", power: 54, accuracy: 100, description: "Sabetan cakar tajam berkecepatan tinggi." },
      { id: "hari_gajian", name: "Hari Gajian", type: "Normal", power: 68, accuracy: 98, description: "Lemparan koin emas khas Meowth ke arah lawan." },
      { id: "gigitan_gelap", name: "Gigitan Bayangan", type: "Hantu", power: 72, accuracy: 95, description: "Serangan tipuan diam-diam dari bayangan." },
      { id: "cakar_logam_m", name: "Cakar Baja", type: "Baja", power: 76, accuracy: 95, description: "Tebasan cakar logam mengilap." }
    ]
  },
  venusaur: {
    id: "venusaur",
    name: "Venusaur",
    types: ["Rumput", "Racun"],
    spritePath: "/assets/aistudio/venusaur_106d0040.png",
    baseHp: 180,
    baseAtk: 112,
    baseDef: 106,
    baseSpd: 92,
    baseExpYield: 145,
    coinReward: 3,
    moves: [
      { id: "daun_silet", name: "Daun Silet", type: "Rumput", power: 65, accuracy: 98, description: "Lemparan daun tajam berkecepatan tinggi." },
      { id: "bom_lumpur_v", name: "Bom Lumpur", type: "Racun", power: 86, accuracy: 95, description: "Tembakan lumpur beracun pekat ke arah target." },
      { id: "cambuk_akar", name: "Badai Kelopak", type: "Rumput", power: 92, accuracy: 92, description: "Pusaran kelopak bunga bertenaga alam." },
      { id: "gempa_tanah_v", name: "Hentakan Akar", type: "Tanah", power: 76, accuracy: 95, description: "Guncangan akar besar dari bawah tanah." }
    ]
  },
  charizard: {
    id: "charizard",
    name: "Charizard",
    types: ["Api", "Terbang"],
    spritePath: "/assets/aistudio/charizard_b6d5b8ee.png",
    baseHp: 178,
    baseAtk: 120,
    baseDef: 92,
    baseSpd: 112,
    baseExpYield: 148,
    coinReward: 3,
    moves: [
      { id: "semprotan_api", name: "Semburan Api", type: "Api", power: 88, accuracy: 95, description: "Lidah api panas yang menyelimuti lawan." },
      { id: "tebasan_sayap_c", name: "Tebasan Udara", type: "Terbang", power: 78, accuracy: 95, description: "Kepakan sayap yang mengiris udara dengan tajam." },
      { id: "cakar_naga_c", name: "Cakar Naga", type: "Naga", power: 82, accuracy: 98, description: "Sabetan cakar berenergi naga." },
      { id: "ledakan_api", name: "Ledakan Api", type: "Api", power: 104, accuracy: 88, description: "Api berbentuk bintang raksasa berdaya hancur tinggi." }
    ]
  },
  blastoise: {
    id: "blastoise",
    name: "Blastoise",
    types: ["Air"],
    spritePath: "/assets/aistudio/blastoise_764045ff.png",
    baseHp: 179,
    baseAtk: 100,
    baseDef: 118,
    baseSpd: 90,
    baseExpYield: 145,
    coinReward: 3,
    moves: [
      { id: "pulsasi_air_b", name: "Pulsasi Air", type: "Air", power: 68, accuracy: 100, description: "Cincin air bertekanan dari meriam cangkang." },
      { id: "meriam_hidro", name: "Hidro Pompa", type: "Air", power: 102, accuracy: 88, description: "Semprotan air raksasa dari kedua meriam punggung." },
      { id: "sinar_beku_b", name: "Sinar Es", type: "Es", power: 82, accuracy: 95, description: "Tembakan sinar dingin pembeku lawan." },
      { id: "meriam_kilat_b", name: "Meriam Kilat", type: "Baja", power: 80, accuracy: 96, description: "Pancaran energi logam mengilap." }
    ]
  },
  steelix: {
    id: "steelix",
    name: "Steelix",
    types: ["Baja", "Tanah"],
    spritePath: "/assets/aistudio/steelix_cd82cb87.png",
    baseHp: 175,
    baseAtk: 96,
    baseDef: 168,
    baseSpd: 36,
    baseExpYield: 135,
    coinReward: 2,
    moves: [
      { id: "ekor_besi_s", name: "Ekor Besi", type: "Baja", power: 86, accuracy: 90, description: "Hantaman ekor logam berat penuh tenaga." },
      { id: "guncangan_tanah", name: "Gempa Bumi", type: "Tanah", power: 92, accuracy: 95, description: "Guncangan keras yang meretakkan tanah sekitar." },
      { id: "taring_guntur_s", name: "Taring Petir", type: "Listrik", power: 70, accuracy: 95, description: "Gigitan rahang besi bermuatan listrik." },
      { id: "nafas_naga_s", name: "Nafas Naga", type: "Naga", power: 68, accuracy: 100, description: "Hembusan energi naga dari rahang baja." }
    ]
  },
  arbok: {
    id: "arbok",
    name: "Arbok",
    types: ["Racun"],
    spritePath: "/assets/aistudio/arbok_f1e38593.png",
    baseHp: 160,
    baseAtk: 102,
    baseDef: 84,
    baseSpd: 90,
    baseExpYield: 105,
    coinReward: 2,
    moves: [
      { id: "taring_racun", name: "Taring Racun", type: "Racun", power: 62, accuracy: 98, description: "Gigitan taring berbisa yang tajam." },
      { id: "tembakan_sampah", name: "Serbuan Racun", type: "Racun", power: 88, accuracy: 90, description: "Semburan cairan racun bertekanan tinggi." },
      { id: "gigitan_gelap_a", name: "Gigitan Gelap", type: "Hantu", power: 70, accuracy: 96, description: "Sergapan cepat dari bayangan." },
      { id: "gempa_lumpur", name: "Bom Lumpur Tanah", type: "Tanah", power: 68, accuracy: 95, description: "Lontaran tanah liat keras ke lawan." }
    ]
  },
  weezing: {
    id: "weezing",
    name: "Weezing",
    types: ["Racun"],
    spritePath: "/assets/aistudio/weezing_2ea5a510.png",
    baseHp: 165,
    baseAtk: 102,
    baseDef: 112,
    baseSpd: 70,
    baseExpYield: 108,
    coinReward: 2,
    moves: [
      { id: "asap_racun", name: "Kabut Asam", type: "Racun", power: 60, accuracy: 100, description: "Hembusan asap beracun yang menyelimuti target." },
      { id: "gelombang_lumpur", name: "Gelombang Lumpur", type: "Racun", power: 86, accuracy: 94, description: "Ledakan gelombang lumpur beracun ke sekitar." },
      { id: "semburan_api_w", name: "Semburan Bara", type: "Api", power: 78, accuracy: 94, description: "Ledakan gas panas membara ke arah lawan." },
      { id: "bola_bayangan_w", name: "Bola Bayangan", type: "Hantu", power: 74, accuracy: 96, description: "Gumpalan asap gelap penuh energi misterius." }
    ]
  },
  starmie: {
    id: "starmie",
    name: "Starmie",
    types: ["Air", "Psikis"],
    spritePath: "/assets/aistudio/starmie_4e9cebb6.png",
    baseHp: 160,
    baseAtk: 110,
    baseDef: 96,
    baseSpd: 126,
    baseExpYield: 125,
    coinReward: 2,
    moves: [
      { id: "selancar_air", name: "Ombak Bintang", type: "Air", power: 82, accuracy: 96, description: "Terjangan gelombang air berkecepatan tinggi." },
      { id: "psikokinesis_s", name: "Psikokinesis", type: "Psikis", power: 86, accuracy: 95, description: "Pancaran energi psikis dari inti permata merah." },
      { id: "petir_kilau", name: "Sinar Petir", type: "Listrik", power: 80, accuracy: 95, description: "Sengatan listrik fokus menuju target." },
      { id: "sinar_es_s", name: "Sinar Es", type: "Es", power: 78, accuracy: 96, description: "Laser es berkecepatan kilat." }
    ]
  },
  gardevoir: {
    id: "gardevoir",
    name: "Gardevoir",
    types: ["Psikis", "Normal"],
    spritePath: "/assets/aistudio/gardevoir_a9540ba0.png",
    baseHp: 168,
    baseAtk: 132,
    baseDef: 102,
    baseSpd: 90,
    baseExpYield: 233,
    coinReward: 3,
    moves: [
      { id: "psikokinesis_g", name: "Psikokinesis", type: "Psikis", power: 90, accuracy: 100, description: "Gelombang kekuatan pikiran dahsyat yang menghantam lawan." },
      { id: "kilau_bulan", name: "Kilau Bulan", type: "Normal", power: 85, accuracy: 100, description: "Pancaran cahaya magis yang mempesona." },
      { id: "bola_bayangan_g", name: "Bola Bayangan", type: "Hantu", power: 80, accuracy: 100, description: "Gumpalan kegelapan penuh energi misterius." },
      { id: "aura_penyembuh", name: "Denyut Psikis", type: "Psikis", power: 75, accuracy: 100, description: "Tembakan pulsa psikis berfrekuensi tinggi." }
    ]
  },
  gallade: {
    id: "gallade",
    name: "Gallade",
    types: ["Psikis", "Baja"],
    spritePath: "/assets/aistudio/gallade_520dff2f.png",
    baseHp: 168,
    baseAtk: 132,
    baseDef: 102,
    baseSpd: 90,
    baseExpYield: 233,
    coinReward: 3,
    moves: [
      { id: "tebasan_baja", name: "Bilah Pedang Baja", type: "Baja", power: 90, accuracy: 95, description: "Tebasan siku berkilat baja yang membelah pertahanan musuh." },
      { id: "pisau_psikis", name: "Pisau Psikis", type: "Psikis", power: 85, accuracy: 100, description: "Tebasan bilah energi pikiran yang menusuk telak." },
      { id: "tinju_kilat", name: "Pukulan Petir", type: "Listrik", power: 75, accuracy: 100, description: "Pukulan tinju bertegangan listrik tinggi." },
      { id: "tebasan_malam", name: "Tebasan Bayangan", type: "Hantu", power: 80, accuracy: 100, description: "Sabetan bilah bayangan tajam dalam kegelapan." }
    ]
  },
  zygarde: {
    id: "zygarde",
    name: "Zygarde",
    types: ["Tanah", "Naga"],
    spritePath: "/assets/aistudio/zygarde_1921a4fe.png",
    baseHp: 208,
    baseAtk: 112,
    baseDef: 122,
    baseSpd: 108,
    baseExpYield: 245,
    coinReward: 3,
    moves: [
      { id: "gelombang_tanah", name: "Gelombang Tanah Inti", type: "Tanah", power: 90, accuracy: 100, description: "Getaran gelombang tanah yang meretakkan pijakan musuh." },
      { id: "taring_naga", name: "Gigitan Taring Naga", type: "Naga", power: 85, accuracy: 95, description: "Gigitan taring berbalut aura naga hijau menyala." },
      { id: "seribu_gelombang", name: "Seribu Gelombang", type: "Tanah", power: 90, accuracy: 100, description: "Gelombang geologis sel bumi yang mengunci pergerakan musuh." },
      { id: "naga_purba", name: "Pulsasi Naga", type: "Naga", power: 85, accuracy: 100, description: "Semburan energi naga purba berkekuatan tinggi." }
    ]
  },
  terapagos: {
    id: "terapagos",
    name: "Terapagos",
    types: ["Normal", "Psikis"],
    spritePath: "/assets/aistudio/terapagos_bb3c2dc3.png",
    baseHp: 198,
    baseAtk: 120,
    baseDef: 122,
    baseSpd: 94,
    baseExpYield: 270,
    coinReward: 4,
    moves: [
      { id: "bintang_terastal", name: "Bintang Terastal", type: "Normal", power: 95, accuracy: 100, description: "Tembakan pancaran kristal prisma murni berkilau intan." },
      { id: "prisma_psikis", name: "Prisma Psikis", type: "Psikis", power: 85, accuracy: 100, description: "Cahaya pikiran yang dibiaskan oleh cangkang kristal permata." },
      { id: "perisai_kristal", name: "Hantaman Permata", type: "Tanah", power: 80, accuracy: 100, description: "Gumpalan batu permata padat yang menghantam target." },
      { id: "sinar_kuno", name: "Pancaran Kuno", type: "Normal", power: 80, accuracy: 100, description: "Sinar kosmik kuno dari era purba Terastal." }
    ]
  },
  golisopod: {
    id: "golisopod",
    name: "Golisopod",
    types: ["Serangga", "Air"],
    spritePath: "/assets/aistudio/golisopod_f4d7c839.png",
    baseHp: 175,
    baseAtk: 135,
    baseDef: 132,
    baseSpd: 48,
    baseExpYield: 239,
    coinReward: 3,
    moves: [
      { id: "cakar_pertama", name: "Sergapan Cakar Kilat", type: "Serangga", power: 90, accuracy: 100, description: "Serbuan cakar mendadak berdaya rusak tinggi." },
      { id: "air_terjun", name: "Meriam Air Terjun", type: "Air", power: 85, accuracy: 100, description: "Benturan semburan air pasang laut berkekuatan besar." },
      { id: "gunting_serangga", name: "Gunting Serangga", type: "Serangga", power: 80, accuracy: 100, description: "Jepitan cakar zirah ganda yang mengoyak pertahanan." },
      { id: "pukulan_baja_g", name: "Cakar Penghancur Baja", type: "Baja", power: 80, accuracy: 95, description: "Pukulan zirah cakar seberat jangkar kapal." }
    ]
  },
  nihilego: {
    id: "nihilego",
    name: "Nihilego",
    types: ["Racun", "Tanah"],
    spritePath: "/assets/aistudio/nihilego_0d294ba9.png",
    baseHp: 209,
    baseAtk: 132,
    baseDef: 92,
    baseSpd: 108,
    baseExpYield: 257,
    coinReward: 4,
    moves: [
      { id: "bisa_parasit", name: "Bisa Neurotoksin", type: "Racun", power: 90, accuracy: 100, description: "Semprotan racun parasit yang melumpuhkan syaraf musuh." },
      { id: "serpihan_kaca", name: "Ledakan Debu Batu", type: "Tanah", power: 85, accuracy: 95, description: "Hamburan serpihan kaca kristal dan batu tanah tajam." },
      { id: "bom_lumpur_asam", name: "Bom Lumpur Asam", type: "Racun", power: 85, accuracy: 100, description: "Gumpalan racun pekat berdaya larut tinggi." },
      { id: "kilau_hantu", name: "Sentuhan Hantu Parasit", type: "Hantu", power: 80, accuracy: 100, description: "Rambatan energi bayangan gaib dari tentakel kaca." }
    ]
  },
  miraidon: {
    id: "miraidon",
    name: "Miraidon",
    types: ["Listrik", "Naga"],
    spritePath: "/assets/aistudio/miraidon_8587d2dd.png",
    baseHp: 200,
    baseAtk: 142,
    baseDef: 118,
    baseSpd: 146,
    baseExpYield: 335,
    coinReward: 5,
    isBoss: true,
    moves: [
      { id: "plasma_hadron", name: "Mesin Plasma Hadron", type: "Listrik", power: 100, accuracy: 100, description: "Tembakan pancaran plasma listrik bermuatan hadron masa depan." },
      { id: "denyut_naga_f", name: "Denyut Naga Futuristik", type: "Naga", power: 90, accuracy: 100, description: "Gelombang sonik naga berfrekuensi tinggi." },
      { id: "sambaran_petir_m", name: "Petir Halilintar Super", type: "Listrik", power: 95, accuracy: 95, description: "Sambaran kilat halilintar berdaya jutaan volt." },
      { id: "ekor_naga_plasma", name: "Ekor Naga Plasma", type: "Naga", power: 85, accuracy: 100, description: "Sapuan ekor bersinar energi jet plasma ungu neon." }
    ]
  },
  mega_mewtwo_x: {
    id: "mega_mewtwo_x",
    name: "Mega Mewtwo X",
    types: ["Psikis", "Baja"],
    spritePath: "/assets/aistudio/mega_mewtwo_x_1bbe2d29.png",
    baseHp: 211,
    baseAtk: 207,
    baseDef: 115,
    baseSpd: 149,
    baseExpYield: 360,
    coinReward: 12,
    isBoss: true,
    uncatchable: true,
    moves: [
      { id: "psikotebas_x", name: "Psikotebas X", type: "Psikis", power: 112, accuracy: 96, description: "Bilah energi psikis jarak dekat berdaya hancur ekstrem." },
      { id: "tinju_baja_x", name: "Pukulan Baja Aura", type: "Baja", power: 104, accuracy: 95, description: "Hantaman tinju bermuatan baja dan aura tempur." },
      { id: "psikostrike_x", name: "Psikostrike", type: "Psikis", power: 116, accuracy: 92, description: "Gelombang kejut telekinetik yang menghancurkan pertahanan." },
      { id: "bola_bayangan_x", name: "Bola Bayangan", type: "Hantu", power: 90, accuracy: 95, description: "Proyektil kegelapan penuh energi psikis." }
    ]
  },
  mega_mewtwo_y: {
    id: "mega_mewtwo_y",
    name: "Mega Mewtwo Y",
    types: ["Psikis"],
    spritePath: "/assets/aistudio/mega_mewtwo_y_152e53b1.png",
    baseHp: 210,
    baseAtk: 207,
    baseDef: 107,
    baseSpd: 158,
    baseExpYield: 360,
    coinReward: 12,
    isBoss: true,
    uncatchable: true,
    moves: [
      { id: "bola_aura_y", name: "Bola Aura Y", type: "Psikis", power: 102, accuracy: 100, description: "Bola energi psikis super padat yang tak pernah meleset." },
      { id: "psikostrike_y", name: "Psikostrike", type: "Psikis", power: 118, accuracy: 92, description: "Ledakan gelombang pikiran berintensitas tertinggi." },
      { id: "kilau_kosmik_y", name: "Kilau Kosmik", type: "Psikis", power: 96, accuracy: 96, description: "Pancaran sinar psikis berkecepatan cahaya." },
      { id: "bola_bayangan_y", name: "Bola Bayangan", type: "Hantu", power: 92, accuracy: 96, description: "Gumpalan bayangan gelap yang meledak hebat." }
    ]
  },
  eevee: {
    id: "eevee",
    name: "Eevee",
    types: ["Normal"],
    spritePath: "/assets/aistudio/evee_33ea993d.png",
    baseHp: 155,
    baseAtk: 63,
    baseDef: 68,
    baseSpd: 64,
    baseExpYield: 92,
    coinReward: 1,
    moves: [
      { id: "gigitan_eevee", name: "Gigitan Cepat", type: "Normal", power: 55, accuracy: 100, description: "Sabetan cepat khas Eevee." },
      { id: "ekor_besi_ev", name: "Ekor Besi", type: "Baja", power: 75, accuracy: 95, description: "Hantaman ekor mengeras." }
    ]
  },
  jigglypuff: {
    id: "jigglypuff",
    name: "Jigglypuff",
    types: ["Normal"],
    spritePath: "/assets/aistudio/jigglypuff_2d8fa642.png",
    baseHp: 215,
    baseAtk: 50,
    baseDef: 25,
    baseSpd: 22,
    baseExpYield: 85,
    coinReward: 1,
    moves: [
      { id: "nyanyian_tidur", name: "Lagu Pengantar", type: "Normal", power: 50, accuracy: 100, description: "Melodi merdu yang menenangkan lawan." },
      { id: "tamparan_kuat", name: "Tamparan Ganda", type: "Normal", power: 65, accuracy: 98, description: "Tamparan bolak-balik beruntun." }
    ]
  },
  ditto: {
    id: "ditto",
    name: "Ditto",
    types: ["Normal"],
    spritePath: "/assets/aistudio/ditto_5f7be2f2.png",
    baseHp: 148,
    baseAtk: 58,
    baseDef: 58,
    baseSpd: 58,
    baseExpYield: 100,
    coinReward: 1,
    moves: [
      { id: "transformasi", name: "Salinan Transformed", type: "Normal", power: 60, accuracy: 100, description: "Meniru wujud dan kekuatan lawan." },
      { id: "benturan_kenyal", name: "Tubrukan Kenyal", type: "Normal", power: 70, accuracy: 100, description: "Hantaman tubuh gel elastis." }
    ]
  },
  darkrai: {
    id: "darkrai",
    name: "Darkrai",
    types: ["Hantu"],
    spritePath: "/assets/aistudio/darkrai_79bb2618.png",
    baseHp: 172,
    baseAtk: 148,
    baseDef: 102,
    baseSpd: 136,
    baseExpYield: 290,
    coinReward: 4,
    moves: [
      { id: "dark_void", name: "Dark Void", type: "Hantu", power: 80, accuracy: 90, description: "Opponents are dragged into a world of total darkness." },
      { id: "dark_pulse", name: "Dark Pulse", type: "Hantu", power: 80, accuracy: 100, description: "Horrific aura imbued with dark thoughts." },
      { id: "shadow_ball", name: "Shadow Ball", type: "Hantu", power: 80, accuracy: 100, description: "Hurls a shadowy blob at the target." },
      { id: "dream_eater", name: "Dream Eater", type: "Psikis", power: 100, accuracy: 100, description: "Eats the dreams of a sleeping target to restore HP." }
    ]
  },
  mimikyu: {
    id: "mimikyu",
    name: "Mimikyu",
    types: ["Hantu", "Normal"],
    spritePath: "/assets/aistudio/mimikyu_3f368b3f.png",
    baseHp: 155,
    baseAtk: 105,
    baseDef: 100,
    baseSpd: 106,
    baseExpYield: 175,
    coinReward: 2,
    moves: [
      { id: "cakar_cakar", name: "Cakar Bayangan", type: "Hantu", power: 85, accuracy: 100, description: "Sabetan cakar dari dalam kostum kain." },
      { id: "main_petak", name: "Main Petak Umpet", type: "Normal", power: 80, accuracy: 100, description: "Serangan mengejutkan dari balik bayangan." }
    ]
  },
  lapras: {
    id: "lapras",
    name: "Lapras",
    types: ["Air", "Es"],
    spritePath: "/assets/aistudio/lapras_ffd98849.png",
    baseHp: 230,
    baseAtk: 98,
    baseDef: 100,
    baseSpd: 70,
    baseExpYield: 210,
    coinReward: 3,
    moves: [
      { id: "sinar_es_l", name: "Sinar Es Raksasa", type: "Es", power: 90, accuracy: 98, description: "Pancaran es dingin membeku." },
      { id: "selancar_samudra", name: "Ombak Samudera", type: "Air", power: 95, accuracy: 95, description: "Terjangan gelombang air laut dalam." }
    ]
  },
  greninja: {
    id: "greninja",
    name: "Greninja",
    types: ["Air"],
    spritePath: "/assets/aistudio/geninja_e88f4590.png",
    baseHp: 172,
    baseAtk: 118,
    baseDef: 78,
    baseSpd: 134,
    baseExpYield: 240,
    coinReward: 3,
    moves: [
      { id: "shuriken_air", name: "Shuriken Air", type: "Air", power: 88, accuracy: 100, description: "Lemparan shuriken air berkecepatan tinggi." },
      { id: "tebasan_malam", name: "Tebasan Bayangan Ninja", type: "Hantu", power: 92, accuracy: 95, description: "Sabetan pedang kilat dalam senyap." }
    ]
  },
  lucario: {
    id: "lucario",
    name: "Lucario",
    types: ["Baja"],
    spritePath: "/assets/aistudio/lucario_8c5064f1.png",
    baseHp: 170,
    baseAtk: 132,
    baseDef: 82,
    baseSpd: 104,
    baseExpYield: 240,
    coinReward: 3,
    moves: [
      { id: "aura_sphere", name: "Bola Aura", type: "Psikis", power: 92, accuracy: 100, description: "Pancaran bola energi aura fokus." },
      { id: "tinju_baja_l", name: "Tinju Meteor Baja", type: "Baja", power: 96, accuracy: 95, description: "Pukulan telak bermuatan baja keras." }
    ]
  },
  gengar: {
    id: "gengar",
    name: "Gengar",
    types: ["Hantu", "Racun"],
    spritePath: "/assets/aistudio/gengar_b6549b80.png",
    baseHp: 160,
    baseAtk: 136,
    baseDef: 76,
    baseSpd: 120,
    baseExpYield: 225,
    coinReward: 3,
    moves: [
      { id: "bola_bayangan_geng", name: "Bola Bayangan", type: "Hantu", power: 90, accuracy: 100, description: "Gumpalan bayangan menyeramkan." },
      { id: "sludge_bomb", name: "Bom Lumpur Beracun", type: "Racun", power: 88, accuracy: 95, description: "Lontaran racun pekat berbau tajam." }
    ]
  },
  garchomp: {
    id: "garchomp",
    name: "Garchomp",
    types: ["Naga", "Tanah"],
    spritePath: "/assets/aistudio/grachomp_c9122fe2.png",
    baseHp: 208,
    baseAtk: 138,
    baseDef: 102,
    baseSpd: 114,
    baseExpYield: 270,
    coinReward: 4,
    moves: [
      { id: "cakar_naga_garch", name: "Cakar Naga Raksasa", type: "Naga", power: 100, accuracy: 95, description: "Sabetan cakar tajam berbalut energi naga." },
      { id: "gempa_bumi_g", name: "Gempa Bumi Dahsyat", type: "Tanah", power: 105, accuracy: 95, description: "Guncangan gempa yang mengguncang seluruh arena." }
    ]
  },
  psyduck: {
    id: "psyduck",
    name: "Psyduck",
    types: ["Air"],
    spritePath: "/assets/aistudio/psyduck_87110a75.png",
    baseHp: 150,
    baseAtk: 74,
    baseDef: 58,
    baseSpd: 64,
    baseExpYield: 140,
    coinReward: 1,
    moves: [
      { id: "cakar_psy", name: "Cakar Air", type: "Air", power: 55, accuracy: 100, description: "Cakaran bertenaga air." },
      { id: "gelombang_psikis_psy", name: "Gelombang Bingung", type: "Psikis", power: 65, accuracy: 95, description: "Sakit kepala hebat yang memancarkan gelombang psikis." }
    ]
  },
  snorlax: {
    id: "snorlax",
    name: "Snorlax",
    types: ["Normal"],
    spritePath: "/assets/aistudio/snorlax_1afd32e5.png",
    baseHp: 260,
    baseAtk: 116,
    baseDef: 98,
    baseSpd: 36,
    baseExpYield: 240,
    coinReward: 3,
    moves: [
      { id: "body_slam_sn", name: "Hantaman Tubuh", type: "Normal", power: 90, accuracy: 100, description: "Menimpa lawan dengan bobot raksasa." },
      { id: "gempa_sn", name: "Gempa", type: "Tanah", power: 100, accuracy: 95, description: "Guncangan gempa bumi kuat." }
    ]
  },
  dragonite: {
    id: "dragonite",
    name: "Dragonite",
    types: ["Naga", "Terbang"],
    spritePath: "/assets/aistudio/dragonite_4bd7549c.png",
    baseHp: 195,
    baseAtk: 147,
    baseDef: 114,
    baseSpd: 96,
    baseExpYield: 270,
    coinReward: 4,
    moves: [
      { id: "cakar_naga_dg", name: "Cakar Naga", type: "Naga", power: 95, accuracy: 100, description: "Sabetan cakar naga bertenaga." },
      { id: "mar_badai_dg", name: "Badai Meteor", type: "Naga", power: 110, accuracy: 90, description: "Hantaman energi naga luar biasa." }
    ]
  },
  zoroark: {
    id: "zoroark",
    name: "Zoroark",
    types: ["Hantu"],
    spritePath: "/assets/aistudio/zoroark_b9dc530c.png",
    baseHp: 160,
    baseAtk: 132,
    baseDef: 70,
    baseSpd: 116,
    baseExpYield: 230,
    coinReward: 3,
    moves: [
      { id: "cakar_malam_zr", name: "Cakar Malam", type: "Hantu", power: 88, accuracy: 100, description: "Sabetan ilusi bayangan gelap." },
      { id: "bola_bayangan_zr", name: "Bola Bayangan", type: "Hantu", power: 85, accuracy: 100, description: "Gumpalan energi hantu pekat." }
    ]
  },
  blaziken: {
    id: "blaziken",
    name: "Blaziken",
    types: ["Api", "Normal"],
    spritePath: "/assets/aistudio/blaziken_56fc2d08.png",
    baseHp: 180,
    baseAtk: 136,
    baseDef: 82,
    baseSpd: 94,
    baseExpYield: 240,
    coinReward: 3,
    moves: [
      { id: "tendangan_api_bz", name: "Tendangan Api Berkobar", type: "Api", power: 95, accuracy: 100, description: "Tendangan membara berkecepatan tinggi." },
      { id: "tinjuan_fokus_bz", name: "Pukulan Fokus", type: "Normal", power: 90, accuracy: 100, description: "Pukulan telak penuh konsentrasi aura." }
    ]
  },
  metagross: {
    id: "metagross",
    name: "Metagross",
    types: ["Baja", "Psikis"],
    spritePath: "/assets/aistudio/metagross_a871d327.png",
    baseHp: 182,
    baseAtk: 148,
    baseDef: 130,
    baseSpd: 84,
    baseExpYield: 270,
    coinReward: 4,
    moves: [
      { id: "tinju_meteor_mg", name: "Tinju Meteor", type: "Baja", power: 100, accuracy: 95, description: "Pukulan sekuat hantaman meteor." },
      { id: "psikokinesis_mg", name: "Psikokinesis", type: "Psikis", power: 90, accuracy: 100, description: "Gelombang kekuatan pikiran super." }
    ]
  },
  yveltal: {
    id: "yveltal",
    name: "Yveltal",
    types: ["Hantu", "Terbang"],
    spritePath: "/assets/aistudio/yveltal_d6b64715.png",
    baseHp: 220,
    baseAtk: 148,
    baseDef: 112,
    baseSpd: 114,
    baseExpYield: 340,
    coinReward: 7,
    isBoss: true,
    moves: [
      { id: "sayap_kehancuran_yv", name: "Sayap Kehancuran", type: "Terbang", power: 100, accuracy: 100, description: "Menyerap energi kehidupan target saat menghantam." },
      { id: "pulsasi_gelap_yv", name: "Pulsasi Gelap", type: "Hantu", power: 85, accuracy: 100, description: "Gelombang aura kegelapan pekat." },
      { id: "serbuan_hantu_yv", name: "Serbuan Bayangan", type: "Hantu", power: 90, accuracy: 100, description: "Menghilang sekejap lalu menerjang lawan." },
      { id: "badai_topan_yv", name: "Badai Topan", type: "Terbang", power: 105, accuracy: 82, description: "Pusaran angin badai yang menerbangkan lawan." }
    ]
  },
  xerneas: {
    id: "xerneas",
    name: "Xerneas",
    types: ["Normal", "Psikis"],
    spritePath: "/assets/aistudio/xerneas_d6c4158c.png",
    baseHp: 220,
    baseAtk: 148,
    baseDef: 112,
    baseSpd: 114,
    baseExpYield: 340,
    coinReward: 7,
    moves: [
      { id: "geomansi_xe", name: "Geomansi", type: "Psikis", power: 100, accuracy: 100, description: "Menyerap energi alam dan melepaskan cahaya suci." },
      { id: "kilau_bulan_xe", name: "Kilau Bulan", type: "Normal", power: 95, accuracy: 100, description: "Serangan cahaya bulan berdaya tinggi." },
      { id: "tanduk_kehidupan_xe", name: "Tanduk Kehidupan", type: "Rumput", power: 80, accuracy: 100, description: "Menyerap energi lewat tanduk bercahaya." },
      { id: "psikokinesis_xe", name: "Psikokinesis", type: "Psikis", power: 90, accuracy: 100, description: "Gelombang telekinetik kuat." }
    ]
  },
  cresselia: {
    id: "cresselia",
    name: "Cresselia",
    types: ["Psikis"],
    spritePath: "/assets/aistudio/cresselia_e2c3f093.png",
    baseHp: 215,
    baseAtk: 95,
    baseDef: 134,
    baseSpd: 98,
    baseExpYield: 270,
    coinReward: 4,
    moves: [
      { id: "berkah_sabit_cr", name: "Berkah Sabit", type: "Psikis", power: 80, accuracy: 100, description: "Pancaran energi bulan sabit yang menenangkan." },
      { id: "psikokinesis_cr", name: "Psikokinesis", type: "Psikis", power: 90, accuracy: 100, description: "Gelombang kekuatan pikiran." },
      { id: "kilau_bulan_cr", name: "Kilau Bulan", type: "Normal", power: 95, accuracy: 100, description: "Pancaran sinar rembulan penuh." },
      { id: "pancaran_aurora_cr", name: "Pancaran Aurora", type: "Es", power: 72, accuracy: 100, description: "Sinar pelangi dingin berkecepatan tinggi." }
    ]
  },
  kyurem: {
    id: "kyurem",
    name: "Kyurem",
    types: ["Naga", "Es"],
    spritePath: "/assets/aistudio/kyurem_419015e5.png",
    baseHp: 222,
    baseAtk: 146,
    baseDef: 105,
    baseSpd: 110,
    baseExpYield: 350,
    coinReward: 8,
    isBoss: true,
    moves: [
      { id: "beku_glasial_ky", name: "Beku Glasial", type: "Es", power: 95, accuracy: 95, description: "Membekukan arena dengan udara dingin purba." },
      { id: "pulsasi_naga_ky", name: "Pulsasi Naga", type: "Naga", power: 88, accuracy: 100, description: "Gelombang kejut energi naga." },
      { id: "badai_salju_ky", name: "Badai Salju", type: "Es", power: 108, accuracy: 82, description: "Badai es ganas dari naga beku." },
      { id: "amarah_naga_ky", name: "Amarah Naga", type: "Naga", power: 116, accuracy: 92, description: "Serangan naga brutal tak terbendung." }
    ]
  },
  zekrom: {
    id: "zekrom",
    name: "Zekrom",
    types: ["Naga", "Listrik"],
    spritePath: "/assets/aistudio/zekrom_de9c3fa5.png",
    baseHp: 205,
    baseAtk: 164,
    baseDef: 125,
    baseSpd: 106,
    baseExpYield: 350,
    coinReward: 8,
    isBoss: true,
    moves: [
      { id: "serbuan_petir_zk", name: "Serbuan Petir", type: "Listrik", power: 120, accuracy: 88, description: "Menyelimuti diri dengan listrik bertegangan ekstrem." },
      { id: "petir_fusi_zk", name: "Petir Fusi", type: "Listrik", power: 100, accuracy: 100, description: "Menjatuhkan sambaran halilintar raksasa." },
      { id: "cakar_naga_zk", name: "Cakar Naga", type: "Naga", power: 84, accuracy: 100, description: "Sabetan cakar tajam bermuatan naga." },
      { id: "amarah_naga_zk", name: "Amarah Naga", type: "Naga", power: 115, accuracy: 94, description: "Amukan energi naga cita-cita." }
    ]
  },
  reshiram: {
    id: "reshiram",
    name: "Reshiram",
    types: ["Naga", "Api"],
    spritePath: "/assets/aistudio/reshiram_a420e47a.png",
    baseHp: 205,
    baseAtk: 164,
    baseDef: 125,
    baseSpd: 106,
    baseExpYield: 350,
    coinReward: 8,
    isBoss: true,
    moves: [
      { id: "nyala_biru_rs", name: "Nyala Biru", type: "Api", power: 120, accuracy: 88, description: "Menyelimuti lawan dengan ledakan api biru membara." },
      { id: "api_fusi_rs", name: "Api Fusi", type: "Api", power: 100, accuracy: 100, description: "Menjatuhkan bola api raksasa." },
      { id: "pulsasi_naga_rs", name: "Pulsasi Naga", type: "Naga", power: 88, accuracy: 100, description: "Gelombang energi naga kebenaran." },
      { id: "ledakan_api_rs", name: "Ledakan Api", type: "Api", power: 110, accuracy: 88, description: "Ledakan kobaran api dahsyat." }
    ]
  },
  nekrozma: {
    id: "nekrozma",
    name: "Necrozma",
    types: ["Psikis", "Baja"],
    spritePath: "/assets/aistudio/nekrozma_30fe052d.png",
    baseHp: 214,
    baseAtk: 156,
    baseDef: 123,
    baseSpd: 104,
    baseExpYield: 340,
    coinReward: 7,
    isBoss: true,
    moves: [
      { id: "laser_prisma_nk", name: "Laser Prisma", type: "Psikis", power: 125, accuracy: 92, description: "Menembakkan rentetan laser prisma berkekuatan luar biasa." },
      { id: "geiser_foton_nk", name: "Geiser Foton", type: "Psikis", power: 100, accuracy: 100, description: "Pilar cahaya menyilaukan dari kristal hitam." },
      { id: "meriam_kilat_nk", name: "Meriam Kilat", type: "Baja", power: 85, accuracy: 100, description: "Tembakan cahaya logam tajam." },
      { id: "tebasan_malam_nk", name: "Tebasan Malam", type: "Hantu", power: 78, accuracy: 100, description: "Tebasan cakar kristal gelap." }
    ]
  },
  solgaleo: {
    id: "solgaleo",
    name: "Solgaleo",
    types: ["Psikis", "Baja"],
    spritePath: "/assets/aistudio/solgaleo_c91563dd.png",
    baseHp: 228,
    baseAtk: 148,
    baseDef: 112,
    baseSpd: 110,
    baseExpYield: 340,
    coinReward: 7,
    moves: [
      { id: "hantaman_surya_sg", name: "Hantaman Surya Baja", type: "Baja", power: 102, accuracy: 100, description: "Menerjang bagaikan meteor panas menyilaukan." },
      { id: "sundukan_zen_sg", name: "Sundukan Zen", type: "Psikis", power: 84, accuracy: 94, description: "Konsentrasi energi psikis penuh pada tandukan." },
      { id: "ledakan_suar_sg", name: "Ledakan Suar", type: "Api", power: 114, accuracy: 92, description: "Tubrukan berbalut api matahari." },
      { id: "gempa_bumi_sg", name: "Gempa Bumi", type: "Tanah", power: 100, accuracy: 100, description: "Guncangan kuat di sekitar arena." }
    ]
  },
  lunala: {
    id: "lunala",
    name: "Lunala",
    types: ["Psikis", "Hantu"],
    spritePath: "/assets/aistudio/lunala_717cdd8c.png",
    baseHp: 228,
    baseAtk: 148,
    baseDef: 112,
    baseSpd: 110,
    baseExpYield: 340,
    coinReward: 7,
    moves: [
      { id: "sinar_rembulan_ln", name: "Sinar Rembulan Gaib", type: "Hantu", power: 102, accuracy: 100, description: "Pancaran sinar malam mistis penembus pertahanan." },
      { id: "psikokinesis_ln", name: "Psikokinesis", type: "Psikis", power: 90, accuracy: 100, description: "Gelombang pikiran penuh cahaya bulan." },
      { id: "bola_bayangan_ln", name: "Bola Bayangan", type: "Hantu", power: 84, accuracy: 100, description: "Gumpalan bayangan malam pekat." },
      { id: "sayatan_udara_ln", name: "Sayatan Udara", type: "Terbang", power: 78, accuracy: 96, description: "Tebasan sayap angin malam." }
    ]
  },
  eternatus: {
    id: "eternatus",
    name: "Eternatus",
    types: ["Racun", "Naga"],
    spritePath: "/assets/aistudio/eternatus_d307b476.png",
    baseHp: 240,
    baseAtk: 164,
    baseDef: 114,
    baseSpd: 140,
    baseExpYield: 400,
    coinReward: 10,
    isBoss: true,
    moves: [
      { id: "meriam_dynamax_et", name: "Meriam Dynamax", type: "Naga", power: 104, accuracy: 100, description: "Tembakan inti energi naga kosmik." },
      { id: "sinar_abadi_et", name: "Sinar Abadi", type: "Naga", power: 128, accuracy: 90, description: "Pelepasan energi abadi berdaya hancur ekstrem." },
      { id: "gelombang_lumpur_et", name: "Gelombang Lumpur", type: "Racun", power: 95, accuracy: 100, description: "Gelombang racun pekat menyapu arena." },
      { id: "semprotan_api_et", name: "Semburan Api Kosmik", type: "Api", power: 90, accuracy: 100, description: "Kobaran api panas dari inti tubuhnya." }
    ]
  },
  jirachi: {
    id: "jirachi",
    name: "Jirachi",
    types: ["Baja", "Psikis"],
    spritePath: "/assets/aistudio/jirachi_f44127b4.png",
    baseHp: 200,
    baseAtk: 118,
    baseDef: 118,
    baseSpd: 118,
    baseExpYield: 270,
    coinReward: 4,
    moves: [
      { id: "keinginan_takdir_jr", name: "Keinginan Takdir", type: "Baja", power: 112, accuracy: 95, description: "Menghimpun cahaya bintang untuk serangan logam tajam." },
      { id: "psikokinesis_jr", name: "Psikokinesis", type: "Psikis", power: 90, accuracy: 100, description: "Gelombang telekinetik kuat." },
      { id: "meriam_kilat_jr", name: "Meriam Kilat", type: "Baja", power: 82, accuracy: 100, description: "Pancaran sinar logam berkilau." },
      { id: "cahaya_bintang_jr", name: "Bintang Kilat", type: "Normal", power: 68, accuracy: 100, description: "Tembakan bintang yang tak pernah meleset." }
    ]
  },
  melmetal: {
    id: "melmetal",
    name: "Melmetal",
    types: ["Baja"],
    spritePath: "/assets/aistudio/melmetal_4c723df3.png",
    baseHp: 235,
    baseAtk: 154,
    baseDef: 116,
    baseSpd: 46,
    baseExpYield: 300,
    coinReward: 6,
    moves: [
      { id: "hantaman_besi_ganda_mm", name: "Hantaman Besi Ganda", type: "Baja", power: 114, accuracy: 96, description: "Memutar mur logam raksasa untuk menghantam dua kali." },
      { id: "gempa_bumi_mm", name: "Gempa Bumi", type: "Tanah", power: 100, accuracy: 100, description: "Guncangan tanah dahsyat." },
      { id: "tinju_petir_mm", name: "Tinju Petir", type: "Listrik", power: 80, accuracy: 100, description: "Tinju baja bermuatan listrik." },
      { id: "kekuatan_super_mm", name: "Kekuatan Super", type: "Normal", power: 108, accuracy: 95, description: "Hantaman fisik penuh tenaga raksasa." }
    ]
  },
  deoxis: {
    id: "deoxis",
    name: "Deoxys",
    types: ["Psikis"],
    spritePath: "/assets/aistudio/deoxis_9957c0b4.png",
    baseHp: 164,
    baseAtk: 190,
    baseDef: 69,
    baseSpd: 182,
    baseExpYield: 350,
    coinReward: 7,
    isBoss: true,
    moves: [
      { id: "ledakan_psiko_dx", name: "Ledakan Psiko", type: "Psikis", power: 120, accuracy: 90, description: "Serangan psikis berdaya hancur maksimum dari luar angkasa." },
      { id: "psikokinesis_dx", name: "Psikokinesis", type: "Psikis", power: 92, accuracy: 100, description: "Gelombang telekinetik kuat." },
      { id: "sinar_hiper_dx", name: "Sinar Hiper", type: "Normal", power: 118, accuracy: 90, description: "Pancaran sinar penghancur." },
      { id: "bola_bayangan_dx", name: "Bola Bayangan", type: "Hantu", power: 84, accuracy: 100, description: "Gumpalan energi gelap." }
    ]
  },
  shaymin: {
    id: "shaymin",
    name: "Shaymin",
    types: ["Rumput"],
    spritePath: "/assets/aistudio/shaymin_192ecc77.png",
    baseHp: 200,
    baseAtk: 118,
    baseDef: 118,
    baseSpd: 118,
    baseExpYield: 270,
    coinReward: 4,
    moves: [
      { id: "suar_benih_sh", name: "Suar Benih", type: "Rumput", power: 110, accuracy: 88, description: "Gelombang kejut energi benih pemurni udara." },
      { id: "bola_energi_sh", name: "Bola Energi", type: "Rumput", power: 90, accuracy: 100, description: "Bola kekuatan alam." },
      { id: "tenaga_bumi_sh", name: "Tenaga Bumi", type: "Tanah", power: 90, accuracy: 100, description: "Letusan energi panas bumi." },
      { id: "psikokinesis_sh", name: "Psikokinesis", type: "Psikis", power: 90, accuracy: 100, description: "Gelombang telekinetik kuat." }
    ]
  },
  magearna: {
    id: "magearna",
    name: "Magearna",
    types: ["Baja", "Psikis"],
    spritePath: "/assets/aistudio/magearna_43e99c61.png",
    baseHp: 184,
    baseAtk: 144,
    baseDef: 134,
    baseSpd: 84,
    baseExpYield: 300,
    coinReward: 5,
    moves: [
      { id: "meriam_bunga_mg", name: "Meriam Bunga Jiwa", type: "Psikis", power: 115, accuracy: 92, description: "Menembakkan sinar energi murni dari Soul-Heart." },
      { id: "meriam_kilat_ma", name: "Meriam Kilat", type: "Baja", power: 85, accuracy: 100, description: "Pancaran sinar logam berkilau." },
      { id: "bola_aura_ma", name: "Bola Aura", type: "Psikis", power: 82, accuracy: 100, description: "Bola aura fokus yang akurat." },
      { id: "kepala_besi_ma", name: "Tandukan Besi", type: "Baja", power: 84, accuracy: 100, description: "Serudukan logam keras." }
    ]
  },
  diancie: {
    id: "diancie",
    name: "Diancie",
    types: ["Tanah", "Normal"],
    spritePath: "/assets/aistudio/diancie_098efcbc.png",
    baseHp: 155,
    baseAtk: 132,
    baseDef: 178,
    baseSpd: 72,
    baseExpYield: 300,
    coinReward: 5,
    moves: [
      { id: "badai_berlian_dn", name: "Badai Berlian", type: "Tanah", power: 100, accuracy: 96, description: "Menciptakan badai berlian berkilau yang menghantam lawan." },
      { id: "kilau_bulan_dn", name: "Kilau Bulan", type: "Normal", power: 95, accuracy: 100, description: "Pancaran energi bulan mempesona." },
      { id: "tenaga_bumi_dn", name: "Tenaga Bumi", type: "Tanah", power: 90, accuracy: 100, description: "Energi gempa panas bumi." },
      { id: "kekuatan_kuno_dn", name: "Kekuatan Kuno", type: "Psikis", power: 70, accuracy: 100, description: "Energi batu permata purba." }
    ]
  },
  mr_mime: {
    id: "mr_mime",
    name: "Mr. Mime",
    types: ["Psikis", "Normal"],
    spritePath: "/assets/aistudio/mr_mime_9c46e520.png",
    baseHp: 130,
    baseAtk: 100,
    baseDef: 105,
    baseSpd: 90,
    baseExpYield: 161,
    coinReward: 2,
    moves: [
      { id: "psikokinesis_mm", name: "Psikokinesis", type: "Psikis", power: 90, accuracy: 100, description: "Gelombang kekuatan pikiran yang kuat." },
      { id: "kilau_mempesona_mm", name: "Kilau Mempesona", type: "Normal", power: 80, accuracy: 100, description: "Kilatan cahaya menyilaukan ke arah lawan." },
      { id: "bola_bayangan_mm", name: "Bola Bayangan", type: "Hantu", power: 80, accuracy: 100, description: "Gumpalan bayangan gelap." },
      { id: "petir_kilat_mm", name: "Petir 100.000 Volt", type: "Listrik", power: 90, accuracy: 100, description: "Sengatan listrik bertegangan tinggi." }
    ]
  },
  mr_rime: {
    id: "mr_rime",
    name: "Mr. Rime",
    types: ["Es", "Psikis"],
    spritePath: "/assets/aistudio/mr_rime_a13c9d32.png",
    baseHp: 170,
    baseAtk: 110,
    baseDef: 90,
    baseSpd: 75,
    baseExpYield: 182,
    coinReward: 2,
    moves: [
      { id: "beku_kering_mr", name: "Beku Kering", type: "Es", power: 85, accuracy: 100, description: "Hawa dingin mendadak dari tarian tongkat es." },
      { id: "psikokinesis_mr", name: "Psikokinesis", type: "Psikis", power: 90, accuracy: 100, description: "Gelombang telekinetik kuat." },
      { id: "sinar_es_mr", name: "Sinar Es", type: "Es", power: 90, accuracy: 100, description: "Pancaran sinar es pembeku." },
      { id: "bola_bayangan_mr", name: "Bola Bayangan", type: "Hantu", power: 80, accuracy: 100, description: "Gumpalan bayangan gelap." }
    ]
  },
  scizor: {
    id: "scizor",
    name: "Scizor",
    types: ["Serangga", "Baja"],
    spritePath: "/assets/aistudio/scissor_67765e30.png",
    baseHp: 160,
    baseAtk: 130,
    baseDef: 115,
    baseSpd: 68,
    baseExpYield: 195,
    coinReward: 3,
    moves: [
      { id: "tinju_peluru_sc", name: "Tinju Peluru Baja", type: "Baja", power: 75, accuracy: 100, description: "Pukulan capit baja secepat peluru." },
      { id: "gunting_silang_sc", name: "Gunting Silang", type: "Serangga", power: 80, accuracy: 100, description: "Sabetan menyilang dengan kedua capit." },
      { id: "tandukan_besi_sc", name: "Tandukan Besi", type: "Baja", power: 80, accuracy: 100, description: "Hantaman kepala logam keras." },
      { id: "serbuan_udara_sc", name: "Sayatan Udara", type: "Terbang", power: 65, accuracy: 100, description: "Tebasan cepat tak terhindarkan." }
    ]
  },
  pinsir: {
    id: "pinsir",
    name: "Pinsir",
    types: ["Serangga"],
    spritePath: "/assets/aistudio/pinsir_badba34a.png",
    baseHp: 155,
    baseAtk: 128,
    baseDef: 100,
    baseSpd: 85,
    baseExpYield: 175,
    coinReward: 2,
    moves: [
      { id: "gunting_silang_pn", name: "Gunting Silang", type: "Serangga", power: 80, accuracy: 100, description: "Jepitan ganas tanduk berduri." },
      { id: "hantaman_dekat_pn", name: "Pertarungan Jarak Dekat", type: "Normal", power: 110, accuracy: 100, description: "Serangan fisik bertubi-tubi jarak dekat." },
      { id: "gempa_bumi_pn", name: "Gempa Bumi", type: "Tanah", power: 100, accuracy: 100, description: "Guncangan tanah dahsyat." },
      { id: "tebing_batu_pn", name: "Bilah Batu Tajam", type: "Tanah", power: 95, accuracy: 85, description: "Hantaman batu tajam ke arah lawan." }
    ]
  },
  chien_pao: {
    id: "chien_pao",
    name: "Chien-Pao",
    types: ["Es", "Hantu"],
    spritePath: "/assets/aistudio/chien-pao_4b45094d.png",
    baseHp: 190,
    baseAtk: 150,
    baseDef: 105,
    baseSpd: 145,
    baseExpYield: 320,
    coinReward: 7,
    isBoss: true,
    moves: [
      { id: "hantaman_es_cp", name: "Hantaman Es Runcing", type: "Es", power: 95, accuracy: 95, description: "Menjatuhkan tombak es raksasa ke atas lawan." },
      { id: "gigitan_gelap_cp", name: "Kunyah Taring Gelap", type: "Hantu", power: 85, accuracy: 100, description: "Gigitan taring pedang es bermuatan bayangan." },
      { id: "pedang_suci_cp", name: "Pedang Suci", type: "Normal", power: 90, accuracy: 100, description: "Tebasan tajam dengan bilah taring kembar." },
      { id: "badai_salju_cp", name: "Badai Salju", type: "Es", power: 110, accuracy: 80, description: "Badai salju ganas yang membekukan arena." }
    ]
  },
  scolipede: {
    id: "scolipede",
    name: "Scolipede",
    types: ["Serangga", "Racun"],
    spritePath: "/assets/aistudio/scolipede_1e804ecd.png",
    baseHp: 150,
    baseAtk: 112,
    baseDef: 92,
    baseSpd: 115,
    baseExpYield: 205,
    coinReward: 3,
    moves: [
      { id: "tanduk_mega_sl", name: "Tanduk Mega", type: "Serangga", power: 115, accuracy: 85, description: "Tubrukan brutal dengan tanduk besar berkecepatan tinggi." },
      { id: "tusukan_racun_sl", name: "Tusukan Racun", type: "Racun", power: 80, accuracy: 100, description: "Sengatan tentakel beracun." },
      { id: "gempa_bumi_sl", name: "Gempa Bumi", type: "Tanah", power: 100, accuracy: 100, description: "Guncangan tanah dahsyat." },
      { id: "gunting_silang_sl", name: "Gunting Silang", type: "Serangga", power: 80, accuracy: 100, description: "Tebasan menyilang cepat." }
    ]
  },
  buzzwole: {
    id: "buzzwole",
    name: "Buzzwole",
    types: ["Serangga", "Normal"],
    spritePath: "/assets/aistudio/buzzwole_b968d3f7.png",
    baseHp: 198,
    baseAtk: 142,
    baseDef: 132,
    baseSpd: 79,
    baseExpYield: 285,
    coinReward: 5,
    moves: [
      { id: "sergap_otot_bw", name: "Sergapan Otot", type: "Serangga", power: 85, accuracy: 100, description: "Menerjang lawan dengan tenaga penuh otot baja." },
      { id: "kekuatan_super_bw", name: "Kekuatan Super", type: "Normal", power: 120, accuracy: 100, description: "Pukulan penghancur bermuatan tenaga kolosal." },
      { id: "hisap_energi_bw", name: "Hisap Energi", type: "Serangga", power: 80, accuracy: 100, description: "Menyerap tenaga lawan melalui belalai tajam." },
      { id: "gempa_bumi_bw", name: "Gempa Bumi", type: "Tanah", power: 100, accuracy: 100, description: "Hantaman ke tanah yang mengguncang arena." }
    ]
  },
  cleavor: {
    id: "cleavor",
    name: "Kleavor",
    types: ["Serangga", "Tanah"],
    spritePath: "/assets/aistudio/cleavor_58e2ac2b.png",
    baseHp: 160,
    baseAtk: 135,
    baseDef: 98,
    baseSpd: 85,
    baseExpYield: 198,
    coinReward: 3,
    moves: [
      { id: "kapak_batu_kv", name: "Kapak Batu Purba", type: "Tanah", power: 95, accuracy: 90, description: "Tebasan kapak batu bergerigi berdaya hancur tinggi." },
      { id: "gunting_silang_kv", name: "Gunting Silang", type: "Serangga", power: 80, accuracy: 100, description: "Tebasan bilah menyilang." },
      { id: "hantaman_dekat_kv", name: "Pertarungan Jarak Dekat", type: "Normal", power: 110, accuracy: 100, description: "Serangan jarak dekat bertubi-tubi." },
      { id: "sayatan_udara_kv", name: "Sayatan Udara", type: "Terbang", power: 65, accuracy: 100, description: "Sabetan kilat tak terhindarkan." }
    ]
  },
  centiskorch: {
    id: "centiskorch",
    name: "Centiskorch",
    types: ["Api", "Serangga"],
    spritePath: "/assets/aistudio/centsikorch_846b6286.png",
    baseHp: 185,
    baseAtk: 120,
    baseDef: 90,
    baseSpd: 75,
    baseExpYield: 184,
    coinReward: 3,
    moves: [
      { id: "cambuk_api_ck", name: "Cambuk Api", type: "Api", power: 85, accuracy: 100, description: "Menghantam lawan dengan tubuh membara bagai cambuk api." },
      { id: "hisap_energi_ck", name: "Hisap Energi", type: "Serangga", power: 80, accuracy: 100, description: "Gigitan ganas yang menguras tenaga lawan." },
      { id: "terjang_bara_ck", name: "Terjang Bara Api", type: "Api", power: 115, accuracy: 95, description: "Menyelimuti tubuh dengan api menyala lalu menerjang." },
      { id: "gigitan_gelap_ck", name: "Kunyah Taring", type: "Hantu", power: 80, accuracy: 100, description: "Gigitan rahang panas yang meremukkan." }
    ]
  },
  armaldo: {
    id: "armaldo",
    name: "Armaldo",
    types: ["Tanah", "Serangga"],
    spritePath: "/assets/aistudio/armaldo_0c06a92d.png",
    baseHp: 165,
    baseAtk: 125,
    baseDef: 105,
    baseSpd: 55,
    baseExpYield: 178,
    coinReward: 3,
    moves: [
      { id: "ledakan_batu_ar", name: "Tembakan Batu Keras", type: "Tanah", power: 85, accuracy: 95, description: "Melontarkan bongkahan batu padat ke arah target." },
      { id: "gunting_silang_ar", name: "Gunting Silang", type: "Serangga", power: 80, accuracy: 100, description: "Sabetan cakar zirah raksasa." },
      { id: "ekor_ombak_ar", name: "Ekor Ombak", type: "Air", power: 90, accuracy: 90, description: "Ayunan ekor sekuat hempasan ombak samudra." },
      { id: "gempa_bumi_ar", name: "Gempa Bumi", type: "Tanah", power: 100, accuracy: 100, description: "Guncangan tanah dahsyat." }
    ]
  },
  baxcalibur: {
    id: "baxcalibur",
    name: "Baxcalibur",
    types: ["Naga", "Es"],
    spritePath: "/assets/aistudio/baxcalibur_a84f278d.png",
    baseHp: 215,
    baseAtk: 150,
    baseDef: 112,
    baseSpd: 96,
    baseExpYield: 300,
    coinReward: 6,
    moves: [
      { id: "serbuan_pedang_bx", name: "Serbuan Pedang Naga", type: "Naga", power: 120, accuracy: 95, description: "Melesat menerjang dan membelah lawan dengan bilah punggung." },
      { id: "hantaman_es_bx", name: "Hantaman Es Runcing", type: "Es", power: 90, accuracy: 90, description: "Menjatuhkan pecahan es tajam ke target." },
      { id: "cakar_naga_bx", name: "Cakar Naga", type: "Naga", power: 80, accuracy: 100, description: "Tebasan cakar naga kuat." },
      { id: "gempa_bumi_bx", name: "Gempa Bumi", type: "Tanah", power: 100, accuracy: 100, description: "Guncangan tanah dahsyat." }
    ]
  },
  glastrier: {
    id: "glastrier",
    name: "Glastrier",
    types: ["Es"],
    spritePath: "/assets/aistudio/glastrier_3205f726.png",
    baseHp: 195,
    baseAtk: 145,
    baseDef: 132,
    baseSpd: 48,
    baseExpYield: 290,
    coinReward: 5,
    moves: [
      { id: "hantaman_es_gl", name: "Hantaman Es Runcing", type: "Es", power: 95, accuracy: 90, description: "Hujan tombak es tajam berdaya rusak tinggi." },
      { id: "timpa_berat_gl", name: "Hantaman Bobot Es", type: "Baja", power: 100, accuracy: 100, description: "Menginjak lawan dengan tapak es seberat baja." },
      { id: "tenaga_kuda_gl", name: "Terjangan Kuda Perang", type: "Tanah", power: 95, accuracy: 95, description: "Serbuan penuh tenaga dengan seluruh bobot tubuh." },
      { id: "tanduk_mega_gl", name: "Tanduk Es Mega", type: "Serangga", power: 110, accuracy: 85, description: "Serudukan mahkota tanduk es raksasa." }
    ]
  },
  lilligant: {
    id: "lilligant",
    name: "Lilligant",
    types: ["Rumput"],
    spritePath: "/assets/aistudio/liligant_d4701f94.png",
    baseHp: 160,
    baseAtk: 110,
    baseDef: 85,
    baseSpd: 112,
    baseExpYield: 180,
    coinReward: 2,
    moves: [
      { id: "petal_dance", name: "Tari Kelopak", type: "Rumput", power: 95, accuracy: 100, description: "Tari kelopak bunga anggun berputar." },
      { id: "giga_drain", name: "Giga Drain", type: "Rumput", power: 75, accuracy: 100, description: "Menyerap energi vital lawan." },
      { id: "energy_ball", name: "Bola Energi", type: "Rumput", power: 90, accuracy: 100, description: "Bola energi alam murni." },
      { id: "quiver_dance", name: "Tari Quiver", type: "Normal", power: 60, accuracy: 100, description: "Tari mistis meningkatkan kemampuan." }
    ]
  },
  roserade: {
    id: "roserade",
    name: "Roserade",
    types: ["Rumput", "Racun"],
    spritePath: "/assets/aistudio/roserade_a98c33e6.png",
    baseHp: 165,
    baseAtk: 125,
    baseDef: 88,
    baseSpd: 115,
    baseExpYield: 210,
    coinReward: 3,
    moves: [
      { id: "sludge_bomb_r", name: "Bom Lumpur", type: "Racun", power: 90, accuracy: 100, description: "Lontaran lumpur beracun pekat." },
      { id: "energy_ball_r", name: "Bola Energi", type: "Rumput", power: 90, accuracy: 100, description: "Pancaran energi botani tajam." },
      { id: "petal_blizzard_r", name: "Badai Kelopak", type: "Rumput", power: 90, accuracy: 100, description: "Pusaran kelopak bunga tajam." },
      { id: "toxic_whip", name: "Pecut Racun", type: "Racun", power: 80, accuracy: 100, description: "Sabetan duri berbisa." }
    ]
  },
  calyrex: {
    id: "calyrex",
    name: "Calyrex",
    types: ["Psikis", "Rumput"],
    spritePath: "/assets/aistudio/calirex_f03e2829.png",
    baseHp: 195,
    baseAtk: 120,
    baseDef: 125,
    baseSpd: 95,
    baseExpYield: 280,
    coinReward: 5,
    moves: [
      { id: "psychic_c", name: "Psikokinesis", type: "Psikis", power: 90, accuracy: 100, description: "Gelombang telekinetik kerajaan." },
      { id: "energy_ball_c", name: "Bola Energi", type: "Rumput", power: 90, accuracy: 100, description: "Ledakan botani agung." },
      { id: "astral_barrage", name: "Rentetan Astral", type: "Psikis", power: 100, accuracy: 100, description: "Hantaman roh spiritual." },
      { id: "giga_drain_c", name: "Giga Drain", type: "Rumput", power: 75, accuracy: 100, description: "Penyerap kehidupan raja." }
    ]
  },
  zarude: {
    id: "zarude",
    name: "Zarude",
    types: ["Rumput", "Hantu"],
    spritePath: "/assets/aistudio/zarude_bf9244b4.png",
    baseHp: 205,
    baseAtk: 142,
    baseDef: 115,
    baseSpd: 110,
    baseExpYield: 310,
    coinReward: 6,
    moves: [
      { id: "jungle_healing", name: "Penyembuhan Hutan", type: "Rumput", power: 90, accuracy: 100, description: "Pemulihan energi sulur rimba." },
      { id: "power_whip_z", name: "Pecut Daya", type: "Rumput", power: 120, accuracy: 85, description: "Cambukan sulur tebal bertenaga." },
      { id: "dark_pulse_z", name: "Denyut Gelap", type: "Hantu", power: 80, accuracy: 100, description: "Aura kegelapan mengerikan." },
      { id: "close_combat_z", name: "Pertempuran Dekat", type: "Normal", power: 100, accuracy: 100, description: "Rentetan pukulan beringas." }
    ]
  },
  wo_chien: {
    id: "wo_chien",
    name: "Wo-Chien",
    types: ["Rumput", "Hantu"],
    spritePath: "/assets/aistudio/wo-chien_c839a0ae.png",
    baseHp: 215,
    baseAtk: 138,
    baseDef: 145,
    baseSpd: 82,
    baseExpYield: 320,
    coinReward: 6,
    moves: [
      { id: "ruination_w", name: "Kehancuran", type: "Hantu", power: 100, accuracy: 90, description: "Bencana ruin kuno." },
      { id: "leaf_storm_w", name: "Badai Daun", type: "Rumput", power: 130, accuracy: 90, description: "Topan daun penhancur." },
      { id: "shadow_ball_w", name: "Bola Bayangan", type: "Hantu", power: 80, accuracy: 100, description: "Proyektil spektral gelap." },
      { id: "giga_drain_w", name: "Giga Drain", type: "Rumput", power: 75, accuracy: 100, description: "Penghisap energi keong." }
    ]
  },
  ogerpon: {
    id: "ogerpon",
    name: "Ogerpon",
    types: ["Rumput"],
    spritePath: "/assets/aistudio/ogerpon_997271ed.png",
    baseHp: 198,
    baseAtk: 146,
    baseDef: 112,
    baseSpd: 122,
    baseExpYield: 325,
    coinReward: 6,
    moves: [
      { id: "ivy_cudgel", name: "Gada Kayu", type: "Rumput", power: 100, accuracy: 100, description: "Hantaman gada kayu bertuah." },
      { id: "horn_leech_o", name: "Hisap Tanduk", type: "Rumput", power: 85, accuracy: 100, description: "Serangan penyerap vitalitas." },
      { id: "play_rough_o", name: "Main Kasar", type: "Normal", power: 90, accuracy: 90, description: "Terjangan beringas lincah." },
      { id: "spiky_shield_o", name: "Perisai Duri", type: "Rumput", power: 75, accuracy: 100, description: "Pertahanan duri penangkis." }
    ]
  },
  alakazam: {
    id: "alakazam",
    name: "Alakazam",
    types: ["Psikis"],
    spritePath: "/assets/aistudio/alakazam_6a529a74.png",
    baseHp: 158,
    baseAtk: 146,
    baseDef: 92,
    baseSpd: 142,
    baseExpYield: 265,
    coinReward: 4,
    moves: [
      { id: "psychic_al", name: "Psychic", type: "Psikis", power: 90, accuracy: 100, description: "Gelombang telekinesis berdaya hancur tinggi." },
      { id: "psyshock_al", name: "Psyshock", type: "Psikis", power: 80, accuracy: 100, description: "Serangan gelombang psikis menembus pertahanan." },
      { id: "shadow_ball_al", name: "Shadow Ball", type: "Hantu", power: 80, accuracy: 100, description: "Bola energi bayangan gelap." },
      { id: "energy_ball_al", name: "Energy Ball", type: "Rumput", power: 90, accuracy: 100, description: "Bola energi alam berkekuatan besar." }
    ]
  },
  marshadow: {
    id: "marshadow",
    name: "Marshadow",
    types: ["Hantu", "Normal"],
    spritePath: "/assets/aistudio/marshadow_94c7310f.png",
    baseHp: 185,
    baseAtk: 148,
    baseDef: 102,
    baseSpd: 138,
    baseExpYield: 295,
    coinReward: 5,
    moves: [
      { id: "spectral_thief_ms", name: "Spectral Thief", type: "Hantu", power: 95, accuracy: 100, description: "Serangan bayangan cepat dari balik kegelapan." },
      { id: "close_combat_ms", name: "Close Combat", type: "Normal", power: 110, accuracy: 100, description: "Rentetan pukulan beladiri bayangan." },
      { id: "shadow_sneak_ms", name: "Shadow Sneak", type: "Hantu", power: 75, accuracy: 100, description: "Menyusup lewat bayangan untuk menyerang." },
      { id: "ice_punch_ms", name: "Ice Punch", type: "Es", power: 80, accuracy: 100, description: "Pukulan dingin berlapis es." }
    ]
  }
};
function normalizeLevelForCategory(speciesId, level) {
  const snapped = Math.max(30, Math.min(70, Math.round(level / 10) * 10));
  const category = POKEMON_SPECIES[speciesId]?.category;
  if (category === "basic") {
    return snapped <= 35 ? 30 : 40;
  }
  if (category === "median") {
    return snapped <= 55 ? 50 : 60;
  }
  if (category === "strong") {
    return 70;
  }
  return snapped;
}
function isValidLevelForCategory(speciesId, level) {
  const category = POKEMON_SPECIES[speciesId]?.category;
  if (category === "basic") return level === 30 || level === 40;
  if (category === "median") return level === 50 || level === 60;
  if (category === "strong") return level === 70;
  return level >= 30 && level <= 70;
}
function resolveCoopWildLevel(speciesId, preferredLevel, areaId) {
  const areaSpawn = areaId ? AREAS[areaId]?.spawns.find((s) => s.speciesId === speciesId) : void 0;
  const baseLevel = areaSpawn ? areaSpawn.level : preferredLevel;
  return normalizeLevelForCategory(speciesId, baseLevel);
}
function pickRandomAreaWildSpecies(areaId, excludeSpeciesId) {
  const pool = AREA_WILD_POOL[areaId] || AREA_WILD_POOL.area_0;
  const filtered = pool.filter((id) => id !== excludeSpeciesId && WILD_SPECIES_TEMPLATES[id]);
  const candidates = filtered.length > 0 ? filtered : pool.filter((id) => WILD_SPECIES_TEMPLATES[id]);
  if (candidates.length === 0) return "celebi";
  return candidates[Math.floor(Math.random() * candidates.length)];
}
function buildCoopWildEnemy(speciesId, level, slotIndex, areaId) {
  const sp = WILD_SPECIES_TEMPLATES[speciesId] || WILD_SPECIES_TEMPLATES.celebi;
  const canonical = POKEMON_SPECIES[sp.id];
  const isUncatchable = Boolean(sp.uncatchable ?? canonical?.uncatchable);
  const lv = slotIndex === 0 && isValidLevelForCategory(sp.id, level) ? level : resolveCoopWildLevel(sp.id, level, areaId);
  const stats = computeRealPokemonStats(sp.id, lv);
  return {
    slotIndex,
    speciesId: sp.id,
    name: canonical?.name || sp.name,
    types: canonical?.types || sp.types,
    level: lv,
    hp: stats.maxHp,
    maxHp: stats.maxHp,
    atk: stats.atk,
    def: stats.def,
    spd: stats.spd,
    spritePath: canonical?.spritePath || sp.spritePath,
    moves: canonical?.moves || sp.moves,
    isBoss: sp.isBoss ?? canonical?.isBoss,
    uncatchable: isUncatchable,
    baseExpYield: canonical?.baseExpYield || sp.baseExpYield,
    coinReward: canonical?.coinReward || sp.coinReward,
    status: "ACTIVE"
  };
}
var ALL_TOURNAMENT_SPECIES_IDS = Object.keys(WILD_SPECIES_TEMPLATES).filter(
  (id) => !WILD_SPECIES_TEMPLATES[id].uncatchable
);
function buildRandomTournamentAiTeam(count = 6) {
  const pool = [...ALL_TOURNAMENT_SPECIES_IDS];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = pool[i];
    pool[i] = pool[j];
    pool[j] = tmp;
  }
  const chosenIds = [];
  for (let i = 0; i < count; i++) {
    chosenIds.push(pool[i % pool.length]);
  }
  return chosenIds.map((speciesId, idx) => {
    const sp = WILD_SPECIES_TEMPLATES[speciesId] || WILD_SPECIES_TEMPLATES.celebi;
    const canonical = POKEMON_SPECIES[sp.id];
    const lv = 40 + Math.floor(Math.random() * 9) * 5;
    const stats = computeRealPokemonStats(sp.id, lv);
    return {
      uid: `ai_tourney_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
      speciesId: sp.id,
      name: canonical?.name || sp.name,
      types: canonical?.types || sp.types,
      level: lv,
      hp: stats.maxHp,
      maxHp: stats.maxHp,
      atk: stats.atk,
      def: stats.def,
      spd: stats.spd,
      spritePath: canonical?.spritePath || sp.spritePath,
      moves: canonical?.moves || sp.moves
    };
  });
}

// src/shared/pvpRules.ts
var SHARED_TYPE_CHART = {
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
  Normal: { Baja: 0.5, Hantu: 0.5 }
};
function createDefaultRemoteImproveState() {
  return {
    megaActive: false,
    fusionActive: false,
    hyperActive: false
  };
}
function resetImproveOnSwitch(improve) {
  return {
    ...improve,
    megaActive: false,
    megaForm: void 0,
    fusionPokemon: void 0,
    hyperActive: false,
    hyperFormId: void 0,
    hyperPokemon: void 0,
    hyperIngredientNames: void 0
  };
}
function getEffectiveStagePokemon(team, activeIndex, improve) {
  const basePokemon = team[activeIndex] || team[0];
  if (improve?.hyperActive) {
    if (improve.hyperPokemon) {
      return {
        mode: "HYPER",
        basePokemon,
        pokemon: improve.hyperPokemon
      };
    }
    if (improve.fusionActive && improve.fusionPokemon) {
      return {
        mode: "HYPER",
        basePokemon,
        pokemon: {
          ...improve.fusionPokemon,
          level: improve.fusionPokemon.level + POKEMON_LEVEL_STEP,
          name: `Hyper ${improve.fusionPokemon.name}`,
          atk: Math.round(improve.fusionPokemon.atk * 1.5),
          def: Math.round(improve.fusionPokemon.def * 1.5),
          spd: Math.round(improve.fusionPokemon.spd * 1.2),
          isMega: true,
          isFusion: true,
          isHyper: true
        }
      };
    }
    if (improve.megaActive && basePokemon) {
      const megaInfo = getMegaDisplayInfo(
        basePokemon.speciesId,
        basePokemon.name,
        basePokemon.spritePath,
        improve.megaForm,
        basePokemon.types
      );
      return {
        mode: "HYPER",
        basePokemon,
        pokemon: {
          ...basePokemon,
          level: basePokemon.level + POKEMON_LEVEL_STEP * 2,
          name: `Hyper ${megaInfo.name}`,
          types: megaInfo.types ?? basePokemon.types,
          spritePath: megaInfo.spritePath,
          atk: Math.round(basePokemon.atk * 2),
          def: Math.round(basePokemon.def * 2),
          spd: Math.round(basePokemon.spd * 1.25),
          isMega: true,
          isFusion: true,
          isHyper: true
        }
      };
    }
  }
  if (improve?.fusionActive && improve.fusionPokemon) {
    return { pokemon: improve.fusionPokemon, basePokemon, mode: "FUSION" };
  }
  if (improve?.megaActive && basePokemon) {
    const megaInfo = getMegaDisplayInfo(
      basePokemon.speciesId,
      basePokemon.name,
      basePokemon.spritePath,
      improve.megaForm,
      basePokemon.types
    );
    return {
      mode: "MEGA",
      basePokemon,
      pokemon: {
        ...basePokemon,
        level: basePokemon.level + POKEMON_LEVEL_STEP,
        name: megaInfo.name,
        types: megaInfo.types ?? basePokemon.types,
        spritePath: megaInfo.spritePath,
        atk: Math.round(basePokemon.atk * 1.5),
        def: Math.round(basePokemon.def * 1.5),
        isMega: true
      }
    };
  }
  return { pokemon: basePokemon, basePokemon, mode: "NORMAL" };
}
function sanitizeAndApplyRemoteImprove(team, activeIndex, improve, action) {
  const basePoke = team[activeIndex];
  if (!basePoke || basePoke.hp <= 0) {
    return { ok: false, error: "Pok\xE9mon aktif sudah tumbang." };
  }
  const { mode } = getEffectiveStagePokemon(team, activeIndex, improve);
  if (action.improveType === "MEGA") {
    if (mode !== "NORMAL" || improve.megaActive || improve.hyperActive) {
      return { ok: false, error: "Mega Evolution hanya dapat diaktifkan pada kondisi normal." };
    }
    if (!canMegaEvolve(basePoke.speciesId) || basePoke.level < MEGA_MIN_LEVEL) {
      return {
        ok: false,
        error: `Mega Evolution memerlukan Pok\xE9mon yang kompatibel minimal Lv.${MEGA_MIN_LEVEL}.`
      };
    }
    let validForm = "mega";
    if (basePoke.speciesId === "mewtwo") {
      validForm = action.megaForm === "x" ? "x" : "y";
    } else if (basePoke.speciesId === "groudon" || basePoke.speciesId === "kyogre") {
      validForm = "primal";
    }
    const megaInfo = getMegaDisplayInfo(
      basePoke.speciesId,
      basePoke.name,
      basePoke.spritePath,
      validForm
    );
    return {
      ok: true,
      nextImprove: {
        ...improve,
        megaActive: true,
        megaForm: validForm
      },
      improveLabel: `${megaInfo.name} (Lv.${basePoke.level + POKEMON_LEVEL_STEP} \xB7 1.5\xD7 Kekuatan)`
    };
  }
  if (action.improveType === "FUSION") {
    if (improve.fusionActive || improve.hyperActive) {
      return { ok: false, error: "Fusion sudah aktif pada pertarungan ini." };
    }
    const formId = action.fusionFormId;
    const form = formId ? FUSION_FORMS[formId] : void 0;
    if (!form) {
      return { ok: false, error: "Resep Fusion tidak valid." };
    }
    const raw = action.fusionPokemon;
    const clampedLevel = Math.max(
      FUSION_MIN_LEVEL + POKEMON_LEVEL_STEP,
      Math.min(
        MAX_MEGA_FUSION_LEVEL,
        Math.round(Number(raw?.level) || FUSION_MIN_LEVEL + POKEMON_LEVEL_STEP)
      )
    );
    const maxHp = Math.max(90, Math.min(2200, Math.round(Number(raw?.maxHp) || 320)));
    const atk = Math.max(30, Math.min(1200, Math.round(Number(raw?.atk) || 140)));
    const def = Math.max(30, Math.min(1200, Math.round(Number(raw?.def) || 130)));
    const spd = Math.max(30, Math.min(1200, Math.round(Number(raw?.spd) || 135)));
    const fusionPokemon = {
      uid: `fusion_${form.id}_${Date.now()}`,
      speciesId: form.id,
      name: form.name,
      types: form.types,
      level: clampedLevel,
      hp: maxHp,
      maxHp,
      atk,
      def,
      spd,
      spritePath: form.spritePath,
      moves: form.moves,
      isFusion: true
    };
    const names = Array.isArray(action.ingredientNames) ? action.ingredientNames.filter((n) => typeof n === "string" && n.trim().length > 0).slice(0, 5).map((n) => n.slice(0, 24)) : [];
    return {
      ok: true,
      nextImprove: {
        ...improve,
        megaActive: false,
        megaForm: void 0,
        fusionActive: true,
        fusionFormId: form.id,
        fusionPokemon
      },
      improveLabel: names.length >= 2 ? `Fusion ${form.name} Lv.${clampedLevel} (${names.join(" + ")})` : `Fusion ${form.name} Lv.${clampedLevel}`
    };
  }
  if (action.improveType === "HYPER") {
    if (improve.hyperActive) {
      return { ok: false, error: "Mode Hyper sudah aktif pada pertarungan ini." };
    }
    if (action.hyperFormId) {
      const form = HYPER_FORMS[action.hyperFormId];
      if (!form) {
        return { ok: false, error: "Wujud Hyper Pok\xE9mon tidak valid." };
      }
      const stats = computeHyperFormStats(form.id);
      const hyperPokemon = {
        uid: `hyper_${form.id}_${Date.now()}`,
        speciesId: form.id,
        name: form.name,
        types: form.types,
        level: MAX_HYPER_LEVEL,
        hp: stats.maxHp,
        maxHp: stats.maxHp,
        atk: stats.atk,
        def: stats.def,
        spd: stats.spd,
        spritePath: form.spritePath,
        moves: form.moves,
        isHyper: true
      };
      const names = Array.isArray(action.ingredientNames) ? action.ingredientNames.filter((n) => typeof n === "string" && n.trim().length > 0).slice(0, 5).map((n) => n.slice(0, 24)) : [];
      return {
        ok: true,
        nextImprove: {
          ...improve,
          megaActive: false,
          megaForm: void 0,
          fusionActive: false,
          fusionFormId: void 0,
          fusionPokemon: void 0,
          hyperActive: true,
          hyperFormId: form.id,
          hyperPokemon,
          hyperIngredientNames: names
        },
        improveLabel: names.length >= 2 ? `Hyper ${form.name} Lv.${MAX_HYPER_LEVEL} (${names.join(" + ")})` : `Hyper ${form.name} Lv.${MAX_HYPER_LEVEL} (Min. Bahan Lv.${HYPER_MIN_LEVEL})`
      };
    }
    const hasFusionStage = Boolean(improve.fusionActive && improve.fusionPokemon);
    const hasMegaStage = Boolean(improve.megaActive);
    if (!hasFusionStage && !hasMegaStage) {
      return {
        ok: false,
        error: "Pilih resep Hyper Arceus atau aktifkan Mega/Fusion terlebih dahulu."
      };
    }
    const stageLabel = hasFusionStage ? `Hyper ${improve.fusionPokemon.name} Lv.${improve.fusionPokemon.level + POKEMON_LEVEL_STEP}` : `Hyper ${getMegaDisplayInfo(basePoke.speciesId, basePoke.name, basePoke.spritePath, improve.megaForm).name} Lv.${basePoke.level + POKEMON_LEVEL_STEP * 2}`;
    return {
      ok: true,
      nextImprove: {
        ...improve,
        hyperActive: true
      },
      improveLabel: `${stageLabel} (Mega + Fusion \xB7 Hyper Card)`
    };
  }
  return { ok: false, error: "Jenis Improve tidak dikenal." };
}
function applyRemoteBerryHeal(team, activeIndex, improve, berryId) {
  const berry = BERRY_MAP[berryId];
  if (!berry || berry.healAmount <= 0) {
    return { ok: false, error: "Berry penyembuh tidak valid." };
  }
  let mutableTarget;
  let displayName = "";
  if (improve.hyperActive && improve.hyperPokemon) {
    mutableTarget = improve.hyperPokemon;
    displayName = improve.hyperPokemon.name;
  } else if (improve.fusionActive && improve.fusionPokemon) {
    mutableTarget = improve.fusionPokemon;
    displayName = improve.hyperActive ? `Hyper ${improve.fusionPokemon.name}` : improve.fusionPokemon.name;
  } else {
    mutableTarget = team[activeIndex];
    if (mutableTarget) {
      const baseDisplay = improve.megaActive ? getMegaDisplayInfo(
        mutableTarget.speciesId,
        mutableTarget.name,
        mutableTarget.spritePath,
        improve.megaForm
      ).name : mutableTarget.name;
      displayName = improve.hyperActive ? `Hyper ${baseDisplay}` : baseDisplay;
    }
  }
  if (!mutableTarget || mutableTarget.hp <= 0) {
    return { ok: false, error: "Pok\xE9mon aktif sudah tumbang." };
  }
  const before = mutableTarget.hp;
  mutableTarget.hp = Math.min(mutableTarget.maxHp, mutableTarget.hp + berry.healAmount);
  const actualHeal = mutableTarget.hp - before;
  return {
    ok: true,
    berryName: berry.name,
    healAmount: actualHeal,
    targetName: displayName,
    newHp: mutableTarget.hp
  };
}
function applyDamageToStageTarget(team, activeIndex, improve, damage) {
  if (improve.hyperActive && improve.hyperPokemon) {
    improve.hyperPokemon.hp = Math.max(0, improve.hyperPokemon.hp - damage);
    const remHp = improve.hyperPokemon.hp;
    if (remHp <= 0) {
      improve.hyperPokemon = void 0;
      improve.hyperFormId = void 0;
      improve.hyperActive = false;
      improve.hyperIngredientNames = void 0;
      return {
        targetRemainingHp: 0,
        fainted: true,
        revertedFromMode: "FUSION",
        revertedToName: team[activeIndex]?.name
      };
    }
    return { targetRemainingHp: remHp, fainted: false };
  }
  if (improve.fusionActive && improve.fusionPokemon) {
    improve.fusionPokemon.hp = Math.max(0, improve.fusionPokemon.hp - damage);
    const remHp = improve.fusionPokemon.hp;
    if (remHp <= 0) {
      improve.fusionPokemon = void 0;
      improve.hyperActive = false;
      return {
        targetRemainingHp: 0,
        fainted: true,
        revertedFromMode: "FUSION",
        revertedToName: team[activeIndex]?.name
      };
    }
    return { targetRemainingHp: remHp, fainted: false };
  }
  const base = team[activeIndex];
  if (!base) {
    return { targetRemainingHp: 0, fainted: true };
  }
  base.hp = Math.max(0, base.hp - damage);
  return {
    targetRemainingHp: base.hp,
    fainted: base.hp <= 0
  };
}
function computePvpEffectiveness(moveType, defenderTypes) {
  let mult = 1;
  const row = SHARED_TYPE_CHART[moveType];
  if (row) {
    for (const dt of defenderTypes) {
      if (row[dt] !== void 0) {
        mult *= row[dt];
      }
    }
  }
  if (mult >= 1.8) return { multiplier: mult, label: "Sangat Efektif!" };
  if (mult <= 0.6) return { multiplier: mult, label: "Kurang Efektif..." };
  return { multiplier: mult, label: "" };
}
function computePvpDamage(attacker, move, defender) {
  const { multiplier, label } = computePvpEffectiveness(move.type, defender.types);
  const stab = attacker.types.includes(move.type) ? 1.2 : 1;
  const levelFactor = 2 * attacker.level / 5 + 2;
  let raw = (levelFactor * move.power * (attacker.atk / Math.max(10, defender.def)) / 50 + 2) * stab * multiplier;
  const defenderHyperForm = HYPER_FORMS[defender.speciesId];
  if (defenderHyperForm) {
    raw *= defenderHyperForm.resistanceMultiplier;
  }
  const variance = 0.92 + Math.random() * 0.16;
  const damage = Math.max(2, Math.round(raw * variance));
  return { damage, effectivenessLabel: label };
}
function computeEloDelta(winnerRating, loserRating) {
  const expectedWin = 1 / (1 + Math.pow(10, (loserRating - winnerRating) / 400));
  const k = 32;
  const winnerGain = Math.max(10, Math.min(50, Math.round(k * (1 - expectedWin))));
  const loserLoss = Math.max(8, Math.min(45, Math.round(k * (1 - expectedWin) * 0.85)));
  return { winnerGain, loserLoss };
}

// src/shared/tournamentRules.ts
var TOURNAMENT_BOT_COUNT = 35;
var TOURNAMENT_MAX_MATCHES = 10;
var TOURNAMENT_MAX_TURNS = 15;
var TOURNAMENT_POINTS_WIN = 3;
var TOURNAMENT_POINTS_DRAW = 1;
var TOURNAMENT_POINTS_LOSS = 0;
var TOURNAMENT_ACTIVE_DURATION_MS = 22 * 60 * 60 * 1e3;
var TOURNAMENT_CYCLE_DURATION_MS = 24 * 60 * 60 * 1e3;
var BOT_TRAINER_NAMES = [
  "Ash Ketchum",
  "Misty Waterflower",
  "Brock Harrison",
  "Red",
  "Blue Oak",
  "Cynthia",
  "Steven Stone",
  "Lance",
  "Leon",
  "Green Leaf",
  "Silver",
  "Ethan Gold",
  "Lyra",
  "May",
  "Brendan",
  "Dawn",
  "Lucas",
  "Barry",
  "Hilda",
  "Hilbert",
  "Serena",
  "Calem",
  "Victor",
  "Gloria",
  "Profesor Oak",
  "Profesor Kukui",
  "Ketua Giovanni",
  "Wallace",
  "Diantha",
  "Alder",
  "Iris",
  "Hop",
  "Koga",
  "Sabrina",
  "Erika"
];
var BOT_LEAD_SPECIES = [
  "charizard",
  "pikachu",
  "blastoise",
  "venusaur",
  "raikou",
  "entei",
  "suicune",
  "latios",
  "latias",
  "articuno",
  "zapdos",
  "moltres",
  "mewtwo",
  "rayquaza",
  "kyogre",
  "groudon",
  "lugia",
  "ho_oh",
  "dialga",
  "palkia",
  "giratina",
  "genesect",
  "silvally",
  "starmie",
  "steelix",
  "celebi",
  "victini",
  "manaphy",
  "mew",
  "arbok",
  "weezing",
  "meowth",
  "gardevoir",
  "gallade",
  "zygarde",
  "terapagos",
  "golisopod",
  "nihilego",
  "miraidon",
  "eevee",
  "jigglypuff",
  "ditto",
  "darkrai",
  "mimikyu",
  "lapras",
  "greninja",
  "lucario",
  "gengar",
  "garchomp",
  "psyduck",
  "snorlax",
  "dragonite",
  "zoroark",
  "blaziken",
  "metagross",
  "yveltal",
  "xerneas",
  "cresselia",
  "kyurem",
  "zekrom",
  "reshiram",
  "nekrozma",
  "solgaleo",
  "lunala",
  "eternatus",
  "jirachi",
  "melmetal",
  "deoxis",
  "shaymin",
  "magearna",
  "diancie",
  "mr_mime",
  "mr_rime",
  "scizor",
  "pinsir",
  "chien_pao",
  "scolipede",
  "buzzwole",
  "cleavor",
  "centiskorch",
  "armaldo",
  "baxcalibur",
  "glastrier",
  "lilligant",
  "roserade",
  "calyrex",
  "zarude",
  "wo_chien",
  "ogerpon",
  "alakazam",
  "marshadow"
];
function getTournamentPrizeForRank(rank) {
  if (rank <= 0) return 0;
  if (rank === 1) return 1e5;
  if (rank === 2) return 85e3;
  if (rank === 3) return 7e4;
  if (rank === 4 || rank === 5) return 5e4;
  if (rank >= 15) return 0;
  return Math.max(0, 5e4 - (rank - 5) * 5e3);
}
function pad2(n) {
  return String(n).padStart(2, "0");
}
function formatHm(ts) {
  const d = new Date(ts);
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Jakarta",
    hour: "numeric",
    minute: "numeric",
    hour12: false
  });
  const parts = formatter.formatToParts(d);
  const map = {};
  for (const p of parts) {
    map[p.type] = p.value;
  }
  return `${pad2(Number(map.hour || 0))}.${pad2(Number(map.minute || 0))}`;
}
function formatSessionIdFromStart(startAt) {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    hour12: false
  });
  const parts = formatter.formatToParts(new Date(startAt));
  const map = {};
  for (const p of parts) {
    map[p.type] = p.value;
  }
  const y = map.year || "2026";
  const m = pad2(Number(map.month || 1));
  const day = pad2(Number(map.day || 1));
  const h = pad2(Number(map.hour || 0));
  return `${y}-${m}-${day}_${h}`;
}
function getWibParts(nowMs) {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
    hour12: false
  });
  const parts = formatter.formatToParts(new Date(nowMs));
  const map = {};
  for (const p of parts) {
    map[p.type] = p.value;
  }
  return {
    year: Number(map.year),
    month: Number(map.month) - 1,
    day: Number(map.day),
    hour: Number(map.hour) % 24,
    minute: Number(map.minute),
    second: Number(map.second)
  };
}
function getTournamentWindow(nowMs = Date.now()) {
  const wib = getWibParts(nowMs);
  const todayStartAt = Date.UTC(wib.year, wib.month, wib.day, -7, 0, 0, 0);
  const todayEndAt = todayStartAt + TOURNAMENT_ACTIVE_DURATION_MS;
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
    const yesterdayStartAt = todayStartAt - 24 * 60 * 60 * 1e3;
    const yesterdayEndAt = yesterdayStartAt + TOURNAMENT_ACTIVE_DURATION_MS;
    activeStartAt = yesterdayStartAt;
    activeEndAt = yesterdayEndAt;
    activeNextStartAt = todayStartAt;
    activeNextEndAt = todayEndAt;
  } else if (nowMs >= tomorrowStartAt) {
    activeStartAt = tomorrowStartAt;
    activeEndAt = tomorrowEndAt;
    activeNextStartAt = tomorrowStartAt + 24 * 60 * 60 * 1e3;
    activeNextEndAt = activeNextStartAt + TOURNAMENT_ACTIVE_DURATION_MS;
  }
  const isActive = nowMs >= activeStartAt && nowMs < activeEndAt;
  const sessionId = formatSessionIdFromStart(activeStartAt);
  return {
    sessionId,
    label: `${formatHm(activeStartAt)} \u2013 ${formatHm(activeEndAt)} WIB`,
    status: isActive ? "ACTIVE" : "BREAK",
    startAt: activeStartAt,
    endAt: activeEndAt,
    nextStartAt: activeNextStartAt,
    nextLabel: `${formatHm(activeNextStartAt)} \u2013 ${formatHm(activeNextEndAt)} WIB`
  };
}
function getWindowForSessionStart(startAt) {
  const endAt = startAt + TOURNAMENT_ACTIVE_DURATION_MS;
  const nextStartAt = startAt + TOURNAMENT_CYCLE_DURATION_MS;
  const nextEndAt = nextStartAt + TOURNAMENT_ACTIVE_DURATION_MS;
  return {
    sessionId: formatSessionIdFromStart(startAt),
    label: `${formatHm(startAt)} \u2013 ${formatHm(endAt)} WIB`,
    status: "BREAK",
    startAt,
    endAt,
    nextStartAt,
    nextLabel: `${formatHm(nextStartAt)} \u2013 ${formatHm(nextEndAt)} WIB`
  };
}
function hashSeed(input) {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
function createRng(seed) {
  let a = seed || 1;
  return () => {
    a |= 0;
    a = a + 1831565813 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function generateTournamentBots(sessionId, nowMs, windowEndAt, windowStartAt) {
  const rawProgress = nowMs >= windowEndAt ? 1 : Math.max(0, Math.min(1, (nowMs - windowStartAt) / TOURNAMENT_ACTIVE_DURATION_MS));
  const bots = [];
  for (let i = 0; i < TOURNAMENT_BOT_COUNT; i++) {
    const rng = createRng(hashSeed(`${sessionId}_bot_${i}`));
    const skillRoll = rng();
    const winProb = skillRoll > 0.78 ? 0.64 : skillRoll > 0.35 ? 0.44 : 0.25;
    const drawProb = 0.22;
    const finishThreshold = 0.45 + rng() * 0.48;
    const matchesPlayed = rawProgress >= 1 ? TOURNAMENT_MAX_MATCHES : Math.min(
      TOURNAMENT_MAX_MATCHES,
      Math.max(0, Math.floor(rawProgress / finishThreshold * TOURNAMENT_MAX_MATCHES))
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
      id: `ai_bot_${String(i + 1).padStart(2, "0")}`,
      displayName: name,
      isBot: true,
      matchesPlayed,
      wins,
      draws,
      losses,
      points: wins * TOURNAMENT_POINTS_WIN + draws * TOURNAMENT_POINTS_DRAW,
      activeSpeciesId: BOT_LEAD_SPECIES[speciesIdx] || "pikachu"
    });
  }
  return bots;
}
function rankTournamentParticipants(rawList) {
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
      prizeCoins: getTournamentPrizeForRank(rank)
    };
  });
}

// server.ts
function parseCliArgs() {
  const args = process.argv.slice(2);
  let port = Number(process.env.PORT) || 3e3;
  let host = process.env.HOST || "0.0.0.0";
  for (let i = 0; i < args.length; i++) {
    if ((args[i] === "--port" || args[i] === "-p") && args[i + 1]) {
      const p = Number(args[i + 1]);
      if (!isNaN(p) && p > 0) port = p;
      i++;
    } else if ((args[i] === "--host" || args[i] === "-h") && args[i + 1]) {
      host = args[i + 1];
      i++;
    }
  }
  return { port, host };
}
var { port: PORT, host: HOST } = parseCliArgs();
var TURN_TIMEOUT_MS = 25e3;
var INVITE_TIMEOUT_MS = 2e4;
function loadFirebaseProjectId() {
  try {
    const raw = fs.readFileSync(path.resolve(process.cwd(), "firebase-applet-config.json"), "utf8");
    const parsed = JSON.parse(raw);
    return parsed.projectId;
  } catch {
    return void 0;
  }
}
var projectId = loadFirebaseProjectId();
var adminApp = getApps().length > 0 ? getApp() : initializeApp(projectId ? { projectId } : void 0);
var adminAuth = getAuth(adminApp);
var players = /* @__PURE__ */ new Map();
var invites = /* @__PURE__ */ new Map();
var rooms = /* @__PURE__ */ new Map();
var parties = /* @__PURE__ */ new Map();
var coopRooms = /* @__PURE__ */ new Map();
function sanitizeBalls(rawBalls) {
  const b = rawBalls && typeof rawBalls === "object" ? rawBalls : {};
  return {
    poke_ball: Math.max(0, Math.min(999, Math.round(Number(b.poke_ball) || 0))),
    ultra_ball: Math.max(0, Math.min(999, Math.round(Number(b.ultra_ball) || 0))),
    master_ball: Math.max(0, Math.min(999, Math.round(Number(b.master_ball) || 0)))
  };
}
function sanitizeTeam(rawTeam, preserveCurrentHp = false) {
  if (!Array.isArray(rawTeam)) return [];
  const sanitized = [];
  for (const item of rawTeam.slice(0, 6)) {
    if (!item || typeof item !== "object") continue;
    const p = item;
    const maxHp = Math.max(30, Math.min(2500, Math.round(Number(p.maxHp) || 100)));
    const rawMoves = Array.isArray(p.moves) ? p.moves.slice(0, 4) : [];
    const moves = rawMoves.filter((m) => Boolean(m && typeof m.name === "string")).map((m) => ({
      id: String(m.id || "tackle"),
      name: String(m.name).slice(0, 32),
      type: m.type || "Normal",
      power: Math.max(20, Math.min(180, Math.round(Number(m.power) || 55))),
      accuracy: Math.max(50, Math.min(100, Math.round(Number(m.accuracy) || 95))),
      description: String(m.description || "").slice(0, 120)
    }));
    if (moves.length === 0) {
      moves.push({
        id: "serangan_dasar",
        name: "Serangan Kilat",
        type: "Normal",
        power: 55,
        accuracy: 100,
        description: "Serangan standar cepat."
      });
    }
    const hpVal = preserveCurrentHp ? Math.max(0, Math.min(maxHp, Math.round(p.hp !== void 0 ? Number(p.hp) : maxHp))) : maxHp;
    sanitized.push({
      uid: String(p.uid || `poke_${sanitized.length}`),
      speciesId: String(p.speciesId || "celebi").slice(0, 40),
      name: String(p.name || "Pok\xE9mon").slice(0, 30),
      types: Array.isArray(p.types) && p.types.length > 0 ? p.types.slice(0, 2) : ["Normal"],
      level: Math.max(5, Math.min(80, Math.round(Number(p.level) || 25))),
      hp: hpVal,
      maxHp,
      atk: Math.max(10, Math.min(900, Math.round(Number(p.atk) || 60))),
      def: Math.max(10, Math.min(900, Math.round(Number(p.def) || 60))),
      spd: Math.max(10, Math.min(900, Math.round(Number(p.spd) || 60))),
      spritePath: String(p.spritePath || ""),
      moves
    });
  }
  return sanitized;
}
function sendJson(ws, payload) {
  if (!ws || ws.readyState !== WebSocket.OPEN) return;
  ws.send(JSON.stringify(payload));
}
function toPresence(p) {
  return {
    uid: p.uid,
    displayName: p.displayName,
    characterId: p.characterId,
    photoUrl: p.photoUrl,
    areaId: p.areaId,
    x: p.x,
    y: p.y,
    facing: p.facing,
    pvpRating: p.pvpRating,
    wins: p.wins,
    losses: p.losses,
    activeSpeciesId: p.activeSpeciesId,
    teamCount: Math.max(1, p.team.length),
    status: p.status,
    partyId: p.partyId
  };
}
function broadcastAreaPresence(areaId) {
  const inArea = [];
  for (const p of players.values()) {
    if (p.areaId === areaId) {
      inArea.push(toPresence(p));
    }
  }
  for (const p of players.values()) {
    if (p.areaId === areaId) {
      sendJson(p.ws, {
        type: "presence:area_sync",
        areaId,
        players: inArea.filter((other) => other.uid !== p.uid),
        onlineCount: players.size
      });
    }
  }
}
function broadcastGlobalOnlineList() {
  const all = Array.from(players.values()).map(toPresence);
  for (const p of players.values()) {
    sendJson(p.ws, {
      type: "presence:global_sync",
      players: all.filter((other) => other.uid !== p.uid),
      onlineCount: players.size
    });
  }
}
function buildPvpStateFor(room, viewerUid) {
  const selfSide = room.sides[0].uid === viewerUid ? room.sides[0] : room.sides[1];
  const oppSide = room.sides[0].uid === viewerUid ? room.sides[1] : room.sides[0];
  const mapAction = (side) => {
    if (side.needSwitchOnly && !side.pendingAction) return "NEED_SWITCH";
    if (side.pendingAction) return "READY";
    return "NONE";
  };
  return {
    roomId: room.roomId,
    turnNumber: room.turnNumber,
    phase: room.phase === "ENDED" ? "ENDED" : "CHOOSING",
    turnDeadlineAt: room.turnDeadlineAt,
    self: {
      uid: selfSide.uid,
      displayName: selfSide.displayName,
      pvpRating: selfSide.pvpRating,
      activeIndex: selfSide.activeIndex,
      team: selfSide.team,
      submittedAction: mapAction(selfSide),
      improve: selfSide.improve
    },
    opponent: {
      uid: oppSide.uid,
      displayName: oppSide.displayName,
      pvpRating: oppSide.pvpRating,
      activeIndex: oppSide.activeIndex,
      team: oppSide.team,
      submittedAction: mapAction(oppSide),
      improve: oppSide.improve
    },
    events: room.events,
    logMessage: room.logMessage,
    winnerUid: room.winnerUid,
    ratingDeltaSelf: room.ratingDeltaByUid[viewerUid] ?? 0,
    endReason: room.endReason
  };
}
function emitRoomState(room) {
  for (const side of room.sides) {
    const p = players.get(side.uid);
    if (p) {
      sendJson(p.ws, {
        type: "pvp:state",
        state: buildPvpStateFor(room, side.uid)
      });
    }
  }
}
function finishPvpRoom(room, winnerUid, reason) {
  room.phase = "ENDED";
  room.winnerUid = winnerUid;
  room.endReason = reason;
  const winnerSide = room.sides.find((s) => s.uid === winnerUid) || room.sides[0];
  const loserSide = room.sides.find((s) => s.uid !== winnerUid) || room.sides[1];
  const { winnerGain, loserLoss } = computeEloDelta(winnerSide.pvpRating, loserSide.pvpRating);
  room.ratingDeltaByUid = {
    [winnerSide.uid]: winnerGain,
    [loserSide.uid]: -loserLoss
  };
  room.logMessage = `${winnerSide.displayName} memenangkan duel PvP! (${reason})`;
  for (const side of room.sides) {
    const p = players.get(side.uid);
    if (p) {
      p.status = "IDLE";
      p.roomId = null;
      if (side.uid === winnerSide.uid) {
        p.pvpRating = Math.min(5e3, p.pvpRating + winnerGain);
        p.wins += 1;
      } else {
        p.pvpRating = Math.max(0, p.pvpRating - loserLoss);
        p.losses += 1;
      }
      broadcastAreaPresence(p.areaId);
    }
  }
  emitRoomState(room);
  broadcastGlobalOnlineList();
  setTimeout(() => {
    rooms.delete(room.roomId);
  }, 15e3);
}
function formatPvpTurnEvent(ev) {
  if (ev.kind === "SWITCH") return `${ev.actorName} mengirim ${ev.switchedToName}.`;
  if (ev.kind === "IMPROVE") return `${ev.actorName} mengaktifkan ${ev.improveLabel}!`;
  if (ev.kind === "USE_BERRY") {
    return `${ev.actorName} memakai ${ev.berryName} pada ${ev.switchedToName} (+${ev.healAmount ?? 0} HP).`;
  }
  return `${ev.actorName} memakai ${ev.moveName} (-${ev.damage} HP${ev.effectivenessLabel ? `, ${ev.effectivenessLabel}` : ""}).`;
}
function resolvePvpTurn(room) {
  if (room.phase !== "CHOOSING") return;
  const [s0, s1] = room.sides;
  const events = [];
  if (s0.needSwitchOnly || s1.needSwitchOnly) {
    for (const side of room.sides) {
      if (side.needSwitchOnly) {
        let nextIdx = side.team.findIndex((p) => p.hp > 0);
        if (side.pendingAction?.kind === "SWITCH") {
          const candidate = side.team[side.pendingAction.targetIndex];
          if (candidate && candidate.hp > 0) {
            nextIdx = side.pendingAction.targetIndex;
          }
        }
        if (nextIdx >= 0) {
          side.activeIndex = nextIdx;
          side.improve = resetImproveOnSwitch(side.improve);
          events.push({
            actorUid: side.uid,
            actorName: side.displayName,
            kind: "SWITCH",
            switchedToName: side.team[nextIdx].name
          });
        }
      }
      side.pendingAction = null;
      side.needSwitchOnly = false;
    }
    room.events = events;
    room.turnNumber += 1;
    room.turnDeadlineAt = Date.now() + TURN_TIMEOUT_MS;
    room.logMessage = events.map((e) => `${e.actorName} mengirim ${e.switchedToName}!`).join(" ");
    emitRoomState(room);
    return;
  }
  for (const side of room.sides) {
    if (!side.pendingAction) {
      const stageActive = getEffectiveStagePokemon(side.team, side.activeIndex, side.improve).pokemon;
      if (stageActive && stageActive.hp > 0) {
        side.pendingAction = { kind: "MOVE", moveIndex: 0 };
      } else {
        const aliveIdx = side.team.findIndex((p) => p.hp > 0);
        if (aliveIdx >= 0) {
          side.pendingAction = { kind: "SWITCH", targetIndex: aliveIdx };
        }
      }
    }
  }
  for (const side of room.sides) {
    if (side.pendingAction?.kind === "SWITCH") {
      const target = side.team[side.pendingAction.targetIndex];
      if (target && target.hp > 0 && side.pendingAction.targetIndex !== side.activeIndex) {
        side.activeIndex = side.pendingAction.targetIndex;
        side.improve = resetImproveOnSwitch(side.improve);
        events.push({
          actorUid: side.uid,
          actorName: side.displayName,
          kind: "SWITCH",
          switchedToName: target.name
        });
      }
    }
  }
  for (const side of room.sides) {
    if (side.pendingAction?.kind === "IMPROVE") {
      const res = sanitizeAndApplyRemoteImprove(
        side.team,
        side.activeIndex,
        side.improve,
        side.pendingAction
      );
      if (res.ok) {
        side.improve = res.nextImprove;
        events.push({
          actorUid: side.uid,
          actorName: side.displayName,
          kind: "IMPROVE",
          improveLabel: res.improveLabel
        });
      }
    }
  }
  for (const side of room.sides) {
    if (side.pendingAction?.kind === "USE_BERRY") {
      const res = applyRemoteBerryHeal(
        side.team,
        side.activeIndex,
        side.improve,
        side.pendingAction.berryId
      );
      if (res.ok) {
        events.push({
          actorUid: side.uid,
          actorName: side.displayName,
          kind: "USE_BERRY",
          berryName: res.berryName,
          healAmount: res.healAmount,
          switchedToName: res.targetName
        });
      }
    }
  }
  const attackers = [];
  if (s0.pendingAction?.kind === "MOVE" && s0.pendingAction.moveIndex >= 0) {
    attackers.push({ side: s0, opp: s1, moveIndex: s0.pendingAction.moveIndex });
  }
  if (s1.pendingAction?.kind === "MOVE" && s1.pendingAction.moveIndex >= 0) {
    attackers.push({ side: s1, opp: s0, moveIndex: s1.pendingAction.moveIndex });
  }
  attackers.sort((a, b) => {
    const spdA = getEffectiveStagePokemon(a.side.team, a.side.activeIndex, a.side.improve).pokemon?.spd ?? 0;
    const spdB = getEffectiveStagePokemon(b.side.team, b.side.activeIndex, b.side.improve).pokemon?.spd ?? 0;
    if (spdB !== spdA) return spdB - spdA;
    return Math.random() - 0.5;
  });
  for (const act of attackers) {
    const atkPoke = getEffectiveStagePokemon(
      act.side.team,
      act.side.activeIndex,
      act.side.improve
    ).pokemon;
    if (!atkPoke || atkPoke.hp <= 0) continue;
    const move = atkPoke.moves[act.moveIndex] || atkPoke.moves[0];
    const defPoke = getEffectiveStagePokemon(
      act.opp.team,
      act.opp.activeIndex,
      act.opp.improve
    ).pokemon;
    if (!defPoke || defPoke.hp <= 0) continue;
    const { damage, effectivenessLabel } = computePvpDamage(atkPoke, move, defPoke);
    const dmgRes = applyDamageToStageTarget(
      act.opp.team,
      act.opp.activeIndex,
      act.opp.improve,
      damage
    );
    events.push({
      actorUid: act.side.uid,
      actorName: act.side.displayName,
      kind: "ATTACK",
      moveName: move.name,
      damage,
      effectivenessLabel,
      targetUid: act.opp.uid,
      targetRemainingHp: dmgRes.targetRemainingHp,
      fainted: dmgRes.fainted
    });
    if (dmgRes.revertedToName) {
      events.push({
        actorUid: act.opp.uid,
        actorName: act.opp.displayName,
        kind: "SWITCH",
        switchedToName: dmgRes.revertedToName
      });
    }
  }
  room.events = events;
  const s0Alive = s0.team.some((p) => p.hp > 0);
  const s1Alive = s1.team.some((p) => p.hp > 0);
  if (!s0Alive && !s1Alive) {
    const firstAttackerUid = events.find((e) => e.kind === "ATTACK")?.actorUid || s0.uid;
    finishPvpRoom(room, firstAttackerUid, "Seluruh Pok\xE9mon lawan tumbang!");
    return;
  }
  if (!s0Alive) {
    finishPvpRoom(room, s1.uid, "Seluruh Pok\xE9mon lawan tumbang!");
    return;
  }
  if (!s1Alive) {
    finishPvpRoom(room, s0.uid, "Seluruh Pok\xE9mon lawan tumbang!");
    return;
  }
  const s0Fainted = (getEffectiveStagePokemon(s0.team, s0.activeIndex, s0.improve).pokemon?.hp ?? 0) <= 0;
  const s1Fainted = (getEffectiveStagePokemon(s1.team, s1.activeIndex, s1.improve).pokemon?.hp ?? 0) <= 0;
  s0.pendingAction = null;
  s1.pendingAction = null;
  if (s0Fainted || s1Fainted) {
    s0.needSwitchOnly = s0Fainted;
    s1.needSwitchOnly = s1Fainted;
    if (!s0Fainted) s0.pendingAction = { kind: "MOVE", moveIndex: -1 };
    if (!s1Fainted) s1.pendingAction = { kind: "MOVE", moveIndex: -1 };
  } else {
    s0.needSwitchOnly = false;
    s1.needSwitchOnly = false;
  }
  room.turnNumber += 1;
  room.turnDeadlineAt = Date.now() + TURN_TIMEOUT_MS;
  const eventLog = events.map(formatPvpTurnEvent).join(" ");
  room.logMessage = eventLog.trim() || `Giliran ${room.turnNumber} dimulai!`;
  emitRoomState(room);
}
function buildPartyState(party) {
  return {
    partyId: party.partyId,
    leaderUid: party.leaderUid,
    members: party.memberUids.map((uid) => players.get(uid)).filter((p) => Boolean(p)).map((p) => ({
      uid: p.uid,
      displayName: p.displayName,
      activeSpeciesId: p.activeSpeciesId,
      teamCount: Math.max(1, p.team.length),
      areaId: p.areaId
    }))
  };
}
function emitPartySync(party) {
  const payload = buildPartyState(party);
  for (const uid of party.memberUids) {
    const p = players.get(uid);
    if (p) {
      sendJson(p.ws, { type: "coop:party_sync", party: payload });
    }
  }
}
function disbandParty(partyId, noticeMessage, actorUid) {
  const party = parties.get(partyId);
  if (!party) return;
  parties.delete(partyId);
  for (const uid of party.memberUids) {
    const p = players.get(uid);
    if (p) {
      if (p.partyId === partyId) p.partyId = null;
      sendJson(p.ws, {
        type: "coop:party_sync",
        party: null,
        notice: uid !== actorUid ? noticeMessage : void 0
      });
      broadcastAreaPresence(p.areaId);
    }
  }
  broadcastGlobalOnlineList();
}
function buildCoopStateFor(room, viewerUid) {
  const selfM = room.members[0].uid === viewerUid ? room.members[0] : room.members[1];
  const partnerM = room.members[0].uid === viewerUid ? room.members[1] : room.members[0];
  const mapMember = (m) => ({
    uid: m.uid,
    displayName: m.displayName,
    activeIndex: m.activeIndex,
    team: m.team,
    submittedAction: m.needSwitchOnly && !m.pendingAction ? "NEED_SWITCH" : m.pendingAction ? "READY" : "NONE",
    balls: m.balls,
    expGained: m.expGained,
    coinsGained: m.coinsGained,
    caughtEnemies: m.caughtEnemies,
    improve: m.improve
  });
  return {
    roomId: room.roomId,
    areaId: room.areaId,
    turnNumber: room.turnNumber,
    phase: room.phase,
    outcome: room.outcome,
    turnDeadlineAt: room.turnDeadlineAt,
    self: mapMember(selfM),
    partner: mapMember(partnerM),
    enemies: room.enemies,
    events: room.events,
    logMessage: room.logMessage,
    endReason: room.endReason,
    ballsConsumedByUid: room.ballsConsumedByUid
  };
}
function emitCoopRoomState(room) {
  for (const m of room.members) {
    const p = players.get(m.uid);
    if (p) {
      sendJson(p.ws, {
        type: "coop:state",
        state: buildCoopStateFor(room, m.uid)
      });
    }
  }
}
function finishCoopRoom(room, outcome, reason) {
  room.phase = "ENDED";
  room.outcome = outcome;
  room.endReason = reason;
  if (outcome === "VICTORY") {
    let totalExp = 0;
    let totalCoins = 0;
    for (const enemy of room.enemies) {
      if (enemy.status === "CAUGHT") {
        totalExp += Math.max(
          10,
          Math.round(enemy.baseExpYield * (0.85 + enemy.level * 0.2) / 10) * 10
        );
        totalCoins += Math.max(1, Math.round(enemy.coinReward * 0.6));
      } else {
        totalExp += Math.max(
          10,
          Math.round(enemy.baseExpYield * (1 + enemy.level * 0.22) / 10) * 10
        );
        totalCoins += Math.max(1, Math.round(enemy.coinReward * (1 + enemy.level * 0.08)));
      }
    }
    for (const m of room.members) {
      m.expGained = totalExp;
      m.coinsGained = totalCoins;
    }
    room.logMessage = `Tim Battle Menang! Kedua pemain memperoleh +${totalExp} EXP & +${totalCoins} Koin.`;
  } else if (outcome === "DEFEAT") {
    room.logMessage = `Seluruh tim kelelahan! Kembali aman ke Rumah Player...`;
  } else {
    room.logMessage = reason;
  }
  for (const m of room.members) {
    const p = players.get(m.uid);
    if (p) {
      p.status = "IDLE";
      p.coopRoomId = null;
      broadcastAreaPresence(p.areaId);
    }
  }
  emitCoopRoomState(room);
  broadcastGlobalOnlineList();
  setTimeout(() => {
    coopRooms.delete(room.roomId);
  }, 15e3);
}
function toWildAsPvpPokemon(e) {
  return {
    uid: `wild_${e.slotIndex}`,
    speciesId: e.speciesId,
    name: e.name,
    types: e.types,
    level: e.level,
    hp: e.hp,
    maxHp: e.maxHp,
    atk: e.atk,
    def: e.def,
    spd: e.spd,
    spritePath: e.spritePath,
    moves: e.moves
  };
}
function resolveCoopTurn(room) {
  if (room.phase !== "CHOOSING") return;
  const [m0, m1] = room.members;
  const events = [];
  if (m0.needSwitchOnly || m1.needSwitchOnly) {
    for (const m of room.members) {
      if (m.needSwitchOnly) {
        let nextIdx = m.team.findIndex((p) => p.hp > 0);
        if (m.pendingAction?.kind === "SWITCH") {
          const candidate = m.team[m.pendingAction.targetIndex];
          if (candidate && candidate.hp > 0) {
            nextIdx = m.pendingAction.targetIndex;
          }
        }
        if (nextIdx >= 0) {
          m.activeIndex = nextIdx;
          m.improve = resetImproveOnSwitch(m.improve);
          events.push({
            actorLabel: m.displayName,
            actorSide: "PLAYER",
            kind: "SWITCH",
            switchedToName: m.team[nextIdx].name
          });
        }
      }
      m.pendingAction = null;
      m.needSwitchOnly = false;
    }
    for (const m of room.members) {
      if (!m.team.some((p) => p.hp > 0)) {
        m.pendingAction = { kind: "MOVE", moveIndex: -1, targetEnemyIndex: 0 };
      }
    }
    room.events = events;
    room.turnNumber += 1;
    room.turnDeadlineAt = Date.now() + TURN_TIMEOUT_MS;
    room.logMessage = events.map((ev) => `${ev.actorLabel} mengirim ${ev.switchedToName}!`).join(" ");
    emitCoopRoomState(room);
    return;
  }
  const firstAliveEnemyIdx = room.enemies.find((e) => e.status === "ACTIVE")?.slotIndex ?? 0;
  for (const m of room.members) {
    if (!m.pendingAction) {
      const stageActive = getEffectiveStagePokemon(m.team, m.activeIndex, m.improve).pokemon;
      if (stageActive && stageActive.hp > 0) {
        m.pendingAction = { kind: "MOVE", moveIndex: 0, targetEnemyIndex: firstAliveEnemyIdx };
      } else {
        const aliveIdx = m.team.findIndex((p) => p.hp > 0);
        if (aliveIdx >= 0) {
          m.pendingAction = { kind: "SWITCH", targetIndex: aliveIdx };
        } else {
          m.pendingAction = { kind: "MOVE", moveIndex: -1, targetEnemyIndex: firstAliveEnemyIdx };
        }
      }
    }
  }
  const fleeingMember = room.members.find((m) => m.pendingAction?.kind === "FLEE");
  if (fleeingMember) {
    room.events = [
      {
        actorLabel: fleeingMember.displayName,
        actorSide: "PLAYER",
        kind: "FLEE"
      }
    ];
    finishCoopRoom(room, "FLED", `${fleeingMember.displayName} memilih mundur dari Tim Battle.`);
    return;
  }
  for (const m of room.members) {
    if (m.pendingAction?.kind === "SWITCH") {
      const target = m.team[m.pendingAction.targetIndex];
      if (target && target.hp > 0 && m.pendingAction.targetIndex !== m.activeIndex) {
        m.activeIndex = m.pendingAction.targetIndex;
        m.improve = resetImproveOnSwitch(m.improve);
        events.push({
          actorLabel: m.displayName,
          actorSide: "PLAYER",
          kind: "SWITCH",
          switchedToName: target.name
        });
      }
    }
  }
  for (const m of room.members) {
    if (m.pendingAction?.kind === "IMPROVE") {
      const res = sanitizeAndApplyRemoteImprove(
        m.team,
        m.activeIndex,
        m.improve,
        m.pendingAction
      );
      if (res.ok) {
        m.improve = res.nextImprove;
        events.push({
          actorLabel: m.displayName,
          actorSide: "PLAYER",
          kind: "IMPROVE",
          improveLabel: res.improveLabel
        });
      }
    }
  }
  for (const m of room.members) {
    if (m.pendingAction?.kind === "USE_BERRY") {
      const res = applyRemoteBerryHeal(
        m.team,
        m.activeIndex,
        m.improve,
        m.pendingAction.berryId
      );
      if (res.ok) {
        events.push({
          actorLabel: m.displayName,
          actorSide: "PLAYER",
          kind: "USE_BERRY",
          berryName: res.berryName,
          healAmount: res.healAmount,
          switchedToName: res.targetName
        });
      }
    }
  }
  const catchers = room.members.filter((m) => m.pendingAction?.kind === "CATCH").sort(
    (a, b) => (getEffectiveStagePokemon(b.team, b.activeIndex, b.improve).pokemon?.spd ?? 0) - (getEffectiveStagePokemon(a.team, a.activeIndex, a.improve).pokemon?.spd ?? 0)
  );
  for (const m of catchers) {
    if (m.pendingAction?.kind !== "CATCH") continue;
    const { ballId, targetEnemyIndex } = m.pendingAction;
    const targetEnemy = room.enemies[targetEnemyIndex];
    if (!targetEnemy || targetEnemy.status !== "ACTIVE" || targetEnemy.hp <= 0) {
      events.push({
        actorLabel: m.displayName,
        actorSide: "PLAYER",
        kind: "CATCH_FAIL",
        ballId,
        targetLabel: targetEnemy ? targetEnemy.name : "Pok\xE9mon liar"
      });
      continue;
    }
    if ((m.balls[ballId] || 0) <= 0) continue;
    m.balls[ballId] = Math.max(0, (m.balls[ballId] || 0) - 1);
    const prevConsumed = room.ballsConsumedByUid[m.uid]?.[ballId] || 0;
    room.ballsConsumedByUid[m.uid] = {
      ...room.ballsConsumedByUid[m.uid],
      [ballId]: prevConsumed + 1
    };
    if (targetEnemy.uncatchable || room.areaId === "area_4a") {
      events.push({
        actorLabel: m.displayName,
        actorSide: "PLAYER",
        kind: "CATCH_FAIL",
        ballId,
        targetLabel: `${targetEnemy.name} Lv.${targetEnemy.level}`
      });
      continue;
    }
    const hpRatio = targetEnemy.hp / Math.max(1, targetEnemy.maxHp);
    const chance = getCatchProbability(ballId, hpRatio);
    const roll = Math.random();
    if (chance > 0 && roll < chance) {
      targetEnemy.status = "CAUGHT";
      targetEnemy.hp = 0;
      targetEnemy.caughtByUid = m.uid;
      targetEnemy.caughtByName = m.displayName;
      m.caughtEnemies.push({
        speciesId: targetEnemy.speciesId,
        level: targetEnemy.level,
        areaId: room.areaId
      });
      events.push({
        actorLabel: m.displayName,
        actorSide: "PLAYER",
        kind: "CATCH_SUCCESS",
        ballId,
        targetLabel: `${targetEnemy.name} Lv.${targetEnemy.level}`
      });
    } else {
      events.push({
        actorLabel: m.displayName,
        actorSide: "PLAYER",
        kind: "CATCH_FAIL",
        ballId,
        targetLabel: `${targetEnemy.name} Lv.${targetEnemy.level}`
      });
    }
  }
  const combatants = [];
  for (const m of room.members) {
    if (m.pendingAction?.kind === "MOVE" && m.pendingAction.moveIndex >= 0) {
      const stageActive = getEffectiveStagePokemon(m.team, m.activeIndex, m.improve).pokemon;
      if (stageActive && stageActive.hp > 0) {
        combatants.push({
          kind: "PLAYER_ATK",
          member: m,
          moveIndex: m.pendingAction.moveIndex,
          targetEnemyIndex: m.pendingAction.targetEnemyIndex,
          spd: stageActive.spd
        });
      }
    }
  }
  for (const e of room.enemies) {
    if (e.status === "ACTIVE" && e.hp > 0) {
      combatants.push({ kind: "WILD_ATK", enemy: e, spd: e.spd });
    }
  }
  combatants.sort((a, b) => {
    if (b.spd !== a.spd) return b.spd - a.spd;
    return Math.random() - 0.5;
  });
  for (const act of combatants) {
    if (act.kind === "PLAYER_ATK") {
      const atkPoke = getEffectiveStagePokemon(
        act.member.team,
        act.member.activeIndex,
        act.member.improve
      ).pokemon;
      if (!atkPoke || atkPoke.hp <= 0) continue;
      const move = atkPoke.moves[act.moveIndex] || atkPoke.moves[0];
      let target = room.enemies[act.targetEnemyIndex];
      if (!target || target.status !== "ACTIVE" || target.hp <= 0) {
        const fallback = room.enemies.find((e) => e.status === "ACTIVE" && e.hp > 0);
        if (!fallback) continue;
        target = fallback;
      }
      const { damage, effectivenessLabel } = computePvpDamage(
        atkPoke,
        move,
        toWildAsPvpPokemon(target)
      );
      target.hp = Math.max(0, target.hp - damage);
      if (target.hp <= 0) {
        target.status = "FAINTED";
      }
      events.push({
        actorLabel: `${act.member.displayName} (${atkPoke.name})`,
        actorSide: "PLAYER",
        kind: "ATTACK",
        moveName: move.name,
        damage,
        effectivenessLabel,
        targetLabel: `${target.name} #${target.slotIndex + 1}`,
        targetRemainingHp: target.hp,
        fainted: target.hp <= 0
      });
    } else {
      const enemy = act.enemy;
      if (enemy.status !== "ACTIVE" || enemy.hp <= 0) continue;
      const aliveMembers = room.members.filter((m) => {
        const active = getEffectiveStagePokemon(m.team, m.activeIndex, m.improve).pokemon;
        return Boolean(active && active.hp > 0);
      });
      if (aliveMembers.length === 0) continue;
      const targetMember = aliveMembers[Math.floor(Math.random() * aliveMembers.length)];
      const defPoke = getEffectiveStagePokemon(
        targetMember.team,
        targetMember.activeIndex,
        targetMember.improve
      ).pokemon;
      if (!defPoke) continue;
      const move = enemy.moves[Math.floor(Math.random() * enemy.moves.length)] || enemy.moves[0];
      const { damage, effectivenessLabel } = computePvpDamage(
        toWildAsPvpPokemon(enemy),
        move,
        defPoke
      );
      const dmgRes = applyDamageToStageTarget(
        targetMember.team,
        targetMember.activeIndex,
        targetMember.improve,
        damage
      );
      events.push({
        actorLabel: `${enemy.name} #${enemy.slotIndex + 1}`,
        actorSide: "WILD",
        kind: "ATTACK",
        moveName: move.name,
        damage,
        effectivenessLabel,
        targetLabel: `${targetMember.displayName} (${defPoke.name})`,
        targetRemainingHp: dmgRes.targetRemainingHp,
        fainted: dmgRes.fainted
      });
      if (dmgRes.revertedToName) {
        events.push({
          actorLabel: targetMember.displayName,
          actorSide: "PLAYER",
          kind: "SWITCH",
          switchedToName: dmgRes.revertedToName
        });
      }
    }
  }
  room.events = events;
  const anyEnemyActive = room.enemies.some((e) => e.status === "ACTIVE" && e.hp > 0);
  if (!anyEnemyActive) {
    finishCoopRoom(room, "VICTORY", "Kedua Pok\xE9mon liar berhasil dikalahkan atau ditangkap!");
    return;
  }
  const m0Alive = m0.team.some((p) => p.hp > 0);
  const m1Alive = m1.team.some((p) => p.hp > 0);
  if (!m0Alive && !m1Alive) {
    finishCoopRoom(room, "DEFEAT", "Seluruh Pok\xE9mon tim pemain tumbang!");
    return;
  }
  const m0NeedSwitch = m0Alive && (getEffectiveStagePokemon(m0.team, m0.activeIndex, m0.improve).pokemon?.hp ?? 0) <= 0;
  const m1NeedSwitch = m1Alive && (getEffectiveStagePokemon(m1.team, m1.activeIndex, m1.improve).pokemon?.hp ?? 0) <= 0;
  m0.pendingAction = null;
  m1.pendingAction = null;
  if (m0NeedSwitch || m1NeedSwitch) {
    m0.needSwitchOnly = m0NeedSwitch;
    m1.needSwitchOnly = m1NeedSwitch;
    if (!m0NeedSwitch) m0.pendingAction = { kind: "MOVE", moveIndex: -1, targetEnemyIndex: 0 };
    if (!m1NeedSwitch) m1.pendingAction = { kind: "MOVE", moveIndex: -1, targetEnemyIndex: 0 };
  } else {
    m0.needSwitchOnly = false;
    m1.needSwitchOnly = false;
    if (!m0Alive) m0.pendingAction = { kind: "MOVE", moveIndex: -1, targetEnemyIndex: 0 };
    if (!m1Alive) m1.pendingAction = { kind: "MOVE", moveIndex: -1, targetEnemyIndex: 0 };
  }
  room.turnNumber += 1;
  room.turnDeadlineAt = Date.now() + TURN_TIMEOUT_MS;
  const eventLog = events.map((ev) => {
    if (ev.kind === "SWITCH") return `${ev.actorLabel} menukar ke ${ev.switchedToName}.`;
    if (ev.kind === "IMPROVE") return `${ev.actorLabel} mengaktifkan ${ev.improveLabel}!`;
    if (ev.kind === "USE_BERRY") {
      return `${ev.actorLabel} memakai ${ev.berryName} pada ${ev.switchedToName} (+${ev.healAmount ?? 0} HP).`;
    }
    if (ev.kind === "CATCH_SUCCESS")
      return `${ev.actorLabel} berhasil menangkap ${ev.targetLabel}!`;
    if (ev.kind === "CATCH_FAIL")
      return `${ev.actorLabel} melempar ${BALL_CATCH_INFO[ev.ballId || "poke_ball"]?.name} ke ${ev.targetLabel}, namun lolos!`;
    return `${ev.actorLabel} memakai ${ev.moveName} ke ${ev.targetLabel} (-${ev.damage} HP${ev.effectivenessLabel ? `, ${ev.effectivenessLabel}` : ""}).`;
  }).join(" ");
  room.logMessage = eventLog.trim() || `Giliran ${room.turnNumber} dimulai!`;
  emitCoopRoomState(room);
}
setInterval(() => {
  const now = Date.now();
  for (const [id, inv] of invites.entries()) {
    if (now >= inv.expiresAt) {
      invites.delete(id);
      const fromPlayer = players.get(inv.fromUid);
      sendJson(fromPlayer?.ws, {
        type: "duel:expired",
        inviteId: id
      });
    }
  }
  for (const room of rooms.values()) {
    if (room.phase === "CHOOSING" && now >= room.turnDeadlineAt) {
      resolvePvpTurn(room);
    }
  }
  for (const cRoom of coopRooms.values()) {
    if (cRoom.phase === "CHOOSING" && now >= cRoom.turnDeadlineAt) {
      resolveCoopTurn(cRoom);
    }
  }
}, 1e3);
async function startServer() {
  const app = express();
  app.use(express.json());
  app.get(["/health", "/healthz", "/api/health"], (_req, res) => {
    res.json({ ok: true, onlineCount: players.size });
  });
  const tournamentPlayersBySession = /* @__PURE__ */ new Map();
  const tournamentBattles = /* @__PURE__ */ new Map();
  function getOrCreateSessionPlayerMap(sessionId) {
    let map = tournamentPlayersBySession.get(sessionId);
    if (!map) {
      map = /* @__PURE__ */ new Map();
      tournamentPlayersBySession.set(sessionId, map);
      if (tournamentPlayersBySession.size > 12) {
        const oldestKey = tournamentPlayersBySession.keys().next().value;
        if (oldestKey && oldestKey !== sessionId) {
          tournamentPlayersBySession.delete(oldestKey);
        }
      }
    }
    return map;
  }
  function parseSessionStartFromId(sessionId) {
    const m = /^(\d{4})-(\d{2})-(\d{2})_(\d{2})$/.exec(sessionId);
    if (!m) return null;
    const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), Number(m[4]), 0, 0, 0);
    const ts = d.getTime();
    return Number.isFinite(ts) ? ts : null;
  }
  function hydrateClientProgress(participantId, displayName, activeSpeciesId, clientProgress) {
    if (!participantId || !clientProgress?.registered || !clientProgress.sessionId) return;
    const map = getOrCreateSessionPlayerMap(clientProgress.sessionId);
    const existing = map.get(participantId);
    const sanitizedMatches = Math.max(0, Math.min(TOURNAMENT_MAX_MATCHES, Number(clientProgress.matchesPlayed) || 0));
    const sanitizedWins = Math.max(0, Math.min(sanitizedMatches, Number(clientProgress.wins) || 0));
    const sanitizedDraws = Math.max(0, Math.min(sanitizedMatches - sanitizedWins, Number(clientProgress.draws) || 0));
    const sanitizedLosses = Math.max(0, sanitizedMatches - sanitizedWins - sanitizedDraws);
    const computedPoints = sanitizedWins * TOURNAMENT_POINTS_WIN + sanitizedDraws * TOURNAMENT_POINTS_DRAW;
    if (!existing || sanitizedMatches > existing.matchesPlayed) {
      map.set(participantId, {
        id: participantId,
        displayName: displayName || existing?.displayName || "Pelatih",
        isBot: false,
        matchesPlayed: sanitizedMatches,
        wins: sanitizedWins,
        draws: sanitizedDraws,
        losses: sanitizedLosses,
        points: computedPoints,
        activeSpeciesId: activeSpeciesId || existing?.activeSpeciesId || "celebi"
      });
    } else if (displayName && existing.displayName !== displayName) {
      existing.displayName = displayName;
      if (activeSpeciesId) existing.activeSpeciesId = activeSpeciesId;
    }
  }
  function computeRankedParticipantsForSession(sessionId, startAt, endAt, nowMs) {
    const bots = generateTournamentBots(sessionId, nowMs, endAt, startAt);
    const realPlayers = Array.from(tournamentPlayersBySession.get(sessionId)?.values() || []);
    const ranked = rankTournamentParticipants([...bots, ...realPlayers]);
    return { ranked, realPlayerCount: realPlayers.length };
  }
  function buildClaimableSession(participantId, nowMs, currentWindow, claimedSessions, clientProgress) {
    if (!participantId) return null;
    const claimedSet = new Set(claimedSessions);
    const checkSession = (sessionId, startAt, endAt, label) => {
      if (nowMs < endAt || claimedSet.has(sessionId)) return null;
      const { ranked } = computeRankedParticipantsForSession(sessionId, startAt, endAt, endAt + 1e3);
      const entry = ranked.find((p) => p.id === participantId);
      if (!entry) return null;
      return {
        sessionId,
        label,
        rank: entry.rank,
        prizeCoins: entry.prizeCoins,
        totalParticipants: ranked.length,
        points: entry.points,
        wins: entry.wins,
        draws: entry.draws,
        losses: entry.losses
      };
    };
    if (currentWindow.status === "BREAK") {
      const fromBreak = checkSession(
        currentWindow.sessionId,
        currentWindow.startAt,
        currentWindow.endAt,
        currentWindow.label
      );
      if (fromBreak) return fromBreak;
    }
    if (clientProgress?.registered && clientProgress.sessionId && clientProgress.sessionId !== currentWindow.sessionId) {
      const startAt = parseSessionStartFromId(clientProgress.sessionId);
      if (startAt !== null) {
        const w = getWindowForSessionStart(startAt);
        const found = checkSession(w.sessionId, w.startAt, w.endAt, w.label);
        if (found) return found;
      }
    }
    const prevWin = getWindowForSessionStart(currentWindow.startAt - TOURNAMENT_CYCLE_DURATION_MS);
    return checkSession(prevWin.sessionId, prevWin.startAt, prevWin.endAt, prevWin.label);
  }
  function buildTournamentSnapshot(params) {
    const nowMs = Date.now();
    const window = getTournamentWindow(nowMs);
    hydrateClientProgress(
      params.participantId,
      params.displayName,
      params.activeSpeciesId,
      params.clientProgress
    );
    const { ranked, realPlayerCount } = computeRankedParticipantsForSession(
      window.sessionId,
      window.startAt,
      window.endAt,
      nowMs
    );
    const myEntry = params.participantId ? ranked.find((p) => p.id === params.participantId) || null : null;
    const claimableSession = buildClaimableSession(
      params.participantId,
      nowMs,
      window,
      params.claimedSessions || [],
      params.clientProgress
    );
    return {
      serverNowMs: nowMs,
      window,
      participants: ranked,
      botCount: TOURNAMENT_BOT_COUNT,
      playerCount: realPlayerCount,
      myEntry,
      claimableSession
    };
  }
  function toPlayerProgress(entry, sessionId) {
    return {
      sessionId,
      registered: true,
      matchesPlayed: entry.matchesPlayed,
      wins: entry.wins,
      draws: entry.draws,
      losses: entry.losses,
      points: entry.points
    };
  }
  function toTournamentPvpState(room) {
    return {
      roomId: room.roomId,
      turnNumber: room.turnNumber,
      phase: room.phase,
      turnDeadlineAt: Date.now() + 36e5,
      self: {
        uid: room.participantId,
        displayName: room.displayName,
        pvpRating: room.playerTournamentPoints,
        activeIndex: room.playerActiveIndex,
        team: room.playerTeam,
        submittedAction: room.playerNeedSwitchOnly ? "NEED_SWITCH" : "NONE",
        improve: room.playerImprove
      },
      opponent: {
        uid: "tournament_ai_opponent",
        displayName: `${room.aiName} [AI]`,
        pvpRating: room.aiPoints,
        activeIndex: room.aiActiveIndex,
        team: room.aiTeam,
        submittedAction: "NONE",
        improve: createDefaultRemoteImproveState()
      },
      events: room.events,
      logMessage: room.logMessage,
      winnerUid: room.winnerUid,
      ratingDeltaSelf: room.pointsEarned,
      endReason: room.endReason,
      isTournament: true,
      tournamentSessionId: room.sessionId,
      tournamentMatchNumber: room.matchNumber,
      maxTurns: TOURNAMENT_MAX_TURNS,
      isDraw: room.isDraw,
      tournamentPointsEarned: room.pointsEarned
    };
  }
  function pickAiMoveIndex(aiPoke, playerPoke) {
    if (aiPoke.moves.length <= 1) return 0;
    const scored = aiPoke.moves.map((m, idx) => {
      const eff = computePvpEffectiveness(m.type, playerPoke.types).multiplier;
      const stab = aiPoke.types.includes(m.type) ? 1.2 : 1;
      return { idx, score: m.power * eff * stab * (0.85 + Math.random() * 0.35) };
    });
    scored.sort((a, b) => b.score - a.score);
    return scored[0]?.idx ?? 0;
  }
  function recordTournamentOutcome(room, outcome, reason) {
    room.phase = "ENDED";
    room.endReason = reason;
    room.isDraw = outcome === "DRAW";
    room.winnerUid = outcome === "WIN" ? room.participantId : outcome === "LOSS" ? "tournament_ai_opponent" : null;
    room.pointsEarned = outcome === "WIN" ? TOURNAMENT_POINTS_WIN : outcome === "DRAW" ? TOURNAMENT_POINTS_DRAW : TOURNAMENT_POINTS_LOSS;
    if (outcome === "WIN") {
      room.logMessage = `Menang Laga #${room.matchNumber}! Anda memperoleh +${TOURNAMENT_POINTS_WIN} Poin Turnamen.`;
    } else if (outcome === "DRAW") {
      room.logMessage = `Laga #${room.matchNumber} berakhir Seri setelah ${TOURNAMENT_MAX_TURNS} putaran! (+${TOURNAMENT_POINTS_DRAW} Poin)`;
    } else {
      room.logMessage = `Kalah pada Laga #${room.matchNumber}. (+${TOURNAMENT_POINTS_LOSS} Poin)`;
    }
    let updatedProgress;
    if (!room.outcomeRecorded) {
      room.outcomeRecorded = true;
      const map = getOrCreateSessionPlayerMap(room.sessionId);
      let entry = map.get(room.participantId);
      if (!entry) {
        entry = {
          id: room.participantId,
          displayName: room.displayName,
          isBot: false,
          matchesPlayed: 0,
          wins: 0,
          draws: 0,
          losses: 0,
          points: 0,
          activeSpeciesId: room.playerTeam[0]?.speciesId || "celebi"
        };
        map.set(room.participantId, entry);
      }
      if (entry.matchesPlayed < TOURNAMENT_MAX_MATCHES) {
        entry.matchesPlayed += 1;
        if (outcome === "WIN") entry.wins += 1;
        else if (outcome === "DRAW") entry.draws += 1;
        else entry.losses += 1;
        entry.points = entry.wins * TOURNAMENT_POINTS_WIN + entry.draws * TOURNAMENT_POINTS_DRAW;
      }
      room.playerTournamentPoints = entry.points;
      updatedProgress = toPlayerProgress(entry, room.sessionId);
    }
    setTimeout(() => {
      tournamentBattles.delete(room.roomId);
    }, 6e4);
    return updatedProgress;
  }
  app.post("/api/tournament/state", (req, res) => {
    const participantId = String(req.body?.participantId || "").slice(0, 80);
    const displayName = String(req.body?.displayName || "Pelatih").slice(0, 30);
    const activeSpeciesId = String(req.body?.activeSpeciesId || "celebi").slice(0, 40);
    const clientProgress = req.body?.clientProgress || null;
    const claimedSessions = Array.isArray(req.body?.claimedSessions) ? req.body.claimedSessions.map(String) : [];
    const snapshot = buildTournamentSnapshot({
      participantId,
      displayName,
      activeSpeciesId,
      clientProgress,
      claimedSessions
    });
    res.json(snapshot);
  });
  app.post("/api/tournament/register", (req, res) => {
    const participantId = String(req.body?.participantId || "").slice(0, 80);
    const displayName = String(req.body?.displayName || "Pelatih").trim().slice(0, 30) || "Pelatih";
    const activeSpeciesId = String(req.body?.activeSpeciesId || "celebi").slice(0, 40);
    const claimedSessions = Array.isArray(req.body?.claimedSessions) ? req.body.claimedSessions.map(String) : [];
    if (!participantId) {
      res.status(400).json({ error: "ID peserta tidak valid." });
      return;
    }
    const nowMs = Date.now();
    const window = getTournamentWindow(nowMs);
    if (window.status !== "ACTIVE") {
      res.status(400).json({ error: `Sesi sedang jeda. Sesi berikutnya dibuka pukul ${window.nextLabel}.` });
      return;
    }
    const map = getOrCreateSessionPlayerMap(window.sessionId);
    let entry = map.get(participantId);
    if (!entry) {
      entry = {
        id: participantId,
        displayName,
        isBot: false,
        matchesPlayed: 0,
        wins: 0,
        draws: 0,
        losses: 0,
        points: 0,
        activeSpeciesId
      };
      map.set(participantId, entry);
    }
    const progress = toPlayerProgress(entry, window.sessionId);
    const snapshot = buildTournamentSnapshot({
      participantId,
      displayName,
      activeSpeciesId,
      clientProgress: progress,
      claimedSessions
    });
    res.json({ snapshot, progress });
  });
  app.post("/api/tournament/match/start", (req, res) => {
    const participantId = String(req.body?.participantId || "").slice(0, 80);
    const displayName = String(req.body?.displayName || "Pelatih").trim().slice(0, 30) || "Pelatih";
    const activeSpeciesId = String(req.body?.activeSpeciesId || "celebi").slice(0, 40);
    const playerTeam = sanitizeTeam(req.body?.team, false).map((pokemon) => ({
      ...pokemon,
      level: clampPokemonLevel(pokemon.level)
    }));
    const clientProgress = req.body?.clientProgress || null;
    if (!participantId) {
      res.status(400).json({ error: "ID peserta tidak valid." });
      return;
    }
    if (playerTeam.length === 0) {
      res.status(400).json({ error: "Tim Pok\xE9mon Anda kosong." });
      return;
    }
    const nowMs = Date.now();
    const window = getTournamentWindow(nowMs);
    if (window.status !== "ACTIVE") {
      res.status(400).json({ error: "Sesi turnamen sudah berakhir. Silakan tunggu sesi berikutnya." });
      return;
    }
    hydrateClientProgress(participantId, displayName, activeSpeciesId, clientProgress);
    const map = getOrCreateSessionPlayerMap(window.sessionId);
    const entry = map.get(participantId);
    if (!entry) {
      res.status(400).json({ error: "Anda belum mendaftar di sesi turnamen ini." });
      return;
    }
    if (entry.matchesPlayed >= TOURNAMENT_MAX_MATCHES) {
      res.status(400).json({ error: `Seluruh ${TOURNAMENT_MAX_MATCHES} laga turnamen pada sesi ini sudah selesai.` });
      return;
    }
    const bots = generateTournamentBots(window.sessionId, nowMs, window.endAt, window.startAt);
    const opponentBot = bots[Math.floor(Math.random() * bots.length)];
    const aiTeam = buildRandomTournamentAiTeam(6);
    const roomId = `tourney_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const matchNumber = entry.matchesPlayed + 1;
    const room = {
      roomId,
      sessionId: window.sessionId,
      participantId,
      displayName: entry.displayName,
      matchNumber,
      playerTournamentPoints: entry.points,
      aiName: opponentBot?.displayName || "Pelatih AI",
      aiPoints: opponentBot?.points ?? 0,
      turnNumber: 1,
      phase: "CHOOSING",
      playerActiveIndex: 0,
      playerTeam,
      playerImprove: createDefaultRemoteImproveState(),
      playerNeedSwitchOnly: false,
      aiActiveIndex: 0,
      aiTeam,
      events: [],
      logMessage: `Laga Turnamen #${matchNumber}/10 dimulai! Melawan ${opponentBot?.displayName || "Bot AI"} (6v6 \xB7 Maks. ${TOURNAMENT_MAX_TURNS} Putaran).`,
      winnerUid: null,
      isDraw: false,
      pointsEarned: 0,
      outcomeRecorded: false
    };
    tournamentBattles.set(roomId, room);
    const snapshot = buildTournamentSnapshot({
      participantId,
      displayName: entry.displayName,
      activeSpeciesId,
      clientProgress: toPlayerProgress(entry, window.sessionId)
    });
    res.json({
      battleState: toTournamentPvpState(room),
      snapshot
    });
  });
  app.post("/api/tournament/match/action", (req, res) => {
    const roomId = String(req.body?.roomId || "");
    const participantId = String(req.body?.participantId || "");
    const action = req.body?.action;
    const room = tournamentBattles.get(roomId);
    if (!room || room.participantId !== participantId) {
      res.status(404).json({ error: "Ruang laga turnamen tidak ditemukan." });
      return;
    }
    if (room.phase !== "CHOOSING" || !action) {
      res.json({ battleState: toTournamentPvpState(room) });
      return;
    }
    const events = [];
    if (room.playerNeedSwitchOnly) {
      if (action.kind !== "SWITCH") {
        res.status(400).json({ error: "Pilih Pok\xE9mon pengganti terlebih dahulu." });
        return;
      }
      const idx = Number(action.targetIndex);
      const target = room.playerTeam[idx];
      if (!Number.isInteger(idx) || !target || target.hp <= 0) {
        res.status(400).json({ error: "Pok\xE9mon pengganti tidak valid." });
        return;
      }
      room.playerActiveIndex = idx;
      room.playerImprove = resetImproveOnSwitch(room.playerImprove);
      room.playerNeedSwitchOnly = false;
      events.push({
        actorUid: room.participantId,
        actorName: room.displayName,
        kind: "SWITCH",
        switchedToName: target.name
      });
      room.events = events;
      room.logMessage = `${room.displayName} mengirim ${target.name} ke arena!`;
      res.json({ battleState: toTournamentPvpState(room) });
      return;
    }
    let playerMoveIndex = null;
    if (action.kind === "SWITCH") {
      const idx = Number(action.targetIndex);
      const target = room.playerTeam[idx];
      if (!Number.isInteger(idx) || idx === room.playerActiveIndex || !target || target.hp <= 0) {
        res.status(400).json({ error: "Pilihan ganti Pok\xE9mon tidak valid." });
        return;
      }
      room.playerActiveIndex = idx;
      room.playerImprove = resetImproveOnSwitch(room.playerImprove);
      events.push({
        actorUid: room.participantId,
        actorName: room.displayName,
        kind: "SWITCH",
        switchedToName: target.name
      });
    } else if (action.kind === "IMPROVE") {
      const impRes = sanitizeAndApplyRemoteImprove(
        room.playerTeam,
        room.playerActiveIndex,
        room.playerImprove,
        action
      );
      if (!impRes.ok) {
        res.status(400).json({ error: impRes.error });
        return;
      }
      room.playerImprove = impRes.nextImprove;
      events.push({
        actorUid: room.participantId,
        actorName: room.displayName,
        kind: "IMPROVE",
        improveLabel: impRes.improveLabel
      });
    } else if (action.kind === "USE_BERRY") {
      const berryRes = applyRemoteBerryHeal(
        room.playerTeam,
        room.playerActiveIndex,
        room.playerImprove,
        action.berryId
      );
      if (!berryRes.ok) {
        res.status(400).json({ error: berryRes.error });
        return;
      }
      events.push({
        actorUid: room.participantId,
        actorName: room.displayName,
        kind: "USE_BERRY",
        berryName: berryRes.berryName,
        healAmount: berryRes.healAmount,
        switchedToName: berryRes.targetName
      });
    } else if (action.kind === "MOVE") {
      const pStage = getEffectiveStagePokemon(
        room.playerTeam,
        room.playerActiveIndex,
        room.playerImprove
      ).pokemon;
      if (!pStage || pStage.hp <= 0) {
        res.status(400).json({ error: "Pok\xE9mon aktif Anda sudah tumbang." });
        return;
      }
      playerMoveIndex = Math.max(0, Math.min(pStage.moves.length - 1, Number(action.moveIndex) || 0));
    } else {
      res.status(400).json({ error: "Aksi tidak valid." });
      return;
    }
    const aiActiveBefore = room.aiTeam[room.aiActiveIndex];
    const pStageNow = getEffectiveStagePokemon(
      room.playerTeam,
      room.playerActiveIndex,
      room.playerImprove
    ).pokemon;
    const aiMoveIndex = aiActiveBefore && aiActiveBefore.hp > 0 && pStageNow && pStageNow.hp > 0 ? pickAiMoveIndex(aiActiveBefore, pStageNow) : 0;
    const order = [];
    if (playerMoveIndex !== null && pStageNow && pStageNow.hp > 0) {
      order.push({ side: "PLAYER", spd: pStageNow.spd });
    }
    if (aiActiveBefore && aiActiveBefore.hp > 0) {
      order.push({ side: "AI", spd: aiActiveBefore.spd });
    }
    order.sort((a, b) => b.spd !== a.spd ? b.spd - a.spd : Math.random() - 0.5);
    for (const actor of order) {
      const pPoke = getEffectiveStagePokemon(
        room.playerTeam,
        room.playerActiveIndex,
        room.playerImprove
      ).pokemon;
      const aPoke = room.aiTeam[room.aiActiveIndex];
      if (!pPoke || pPoke.hp <= 0 || !aPoke || aPoke.hp <= 0) continue;
      if (actor.side === "PLAYER" && playerMoveIndex !== null) {
        const move = pPoke.moves[playerMoveIndex] || pPoke.moves[0];
        const { damage, effectivenessLabel } = computePvpDamage(pPoke, move, aPoke);
        aPoke.hp = Math.max(0, aPoke.hp - damage);
        events.push({
          actorUid: room.participantId,
          actorName: room.displayName,
          kind: "ATTACK",
          moveName: move.name,
          damage,
          effectivenessLabel,
          targetUid: "tournament_ai_opponent",
          targetRemainingHp: aPoke.hp,
          fainted: aPoke.hp <= 0
        });
      } else if (actor.side === "AI") {
        const move = aPoke.moves[aiMoveIndex] || aPoke.moves[0];
        const { damage, effectivenessLabel } = computePvpDamage(aPoke, move, pPoke);
        const dmgRes = applyDamageToStageTarget(
          room.playerTeam,
          room.playerActiveIndex,
          room.playerImprove,
          damage
        );
        events.push({
          actorUid: "tournament_ai_opponent",
          actorName: room.aiName,
          kind: "ATTACK",
          moveName: move.name,
          damage,
          effectivenessLabel,
          targetUid: room.participantId,
          targetRemainingHp: dmgRes.targetRemainingHp,
          fainted: dmgRes.fainted
        });
        if (dmgRes.revertedToName) {
          events.push({
            actorUid: room.participantId,
            actorName: room.displayName,
            kind: "SWITCH",
            switchedToName: dmgRes.revertedToName
          });
        }
      }
    }
    room.events = events;
    const playerAlive = room.playerTeam.some((p) => p.hp > 0);
    const aiAlive = room.aiTeam.some((p) => p.hp > 0);
    if (!aiAlive) {
      const progress = recordTournamentOutcome(room, "WIN", "Seluruh 6 Pok\xE9mon AI berhasil ditumbangkan!");
      res.json({ battleState: toTournamentPvpState(room), progress });
      return;
    }
    if (!playerAlive) {
      const progress = recordTournamentOutcome(room, "LOSS", "Seluruh Pok\xE9mon tim Anda tumbang!");
      res.json({ battleState: toTournamentPvpState(room), progress });
      return;
    }
    if ((room.aiTeam[room.aiActiveIndex]?.hp ?? 0) <= 0) {
      const nextAiIdx = room.aiTeam.findIndex((p) => p.hp > 0);
      if (nextAiIdx >= 0) {
        room.aiActiveIndex = nextAiIdx;
        events.push({
          actorUid: "tournament_ai_opponent",
          actorName: room.aiName,
          kind: "SWITCH",
          switchedToName: room.aiTeam[nextAiIdx].name
        });
      }
    }
    if (room.turnNumber >= TOURNAMENT_MAX_TURNS) {
      const progress = recordTournamentOutcome(
        room,
        "DRAW",
        `Batas ${TOURNAMENT_MAX_TURNS} putaran berakhir tanpa pemenang (Seri).`
      );
      res.json({ battleState: toTournamentPvpState(room), progress });
      return;
    }
    room.turnNumber += 1;
    room.playerNeedSwitchOnly = (getEffectiveStagePokemon(room.playerTeam, room.playerActiveIndex, room.playerImprove).pokemon?.hp ?? 0) <= 0;
    const eventLog = events.map(formatPvpTurnEvent).join(" ");
    room.logMessage = eventLog.trim() || `Putaran ${room.turnNumber}/${TOURNAMENT_MAX_TURNS} dimulai!`;
    res.json({ battleState: toTournamentPvpState(room) });
  });
  app.post("/api/tournament/match/forfeit", (req, res) => {
    const roomId = String(req.body?.roomId || "");
    const participantId = String(req.body?.participantId || "");
    const room = tournamentBattles.get(roomId);
    if (!room || room.participantId !== participantId) {
      res.status(404).json({ error: "Ruang laga turnamen tidak ditemukan." });
      return;
    }
    if (room.phase !== "CHOOSING") {
      res.json({ battleState: toTournamentPvpState(room) });
      return;
    }
    const progress = recordTournamentOutcome(room, "LOSS", `${room.displayName} memilih menyerah.`);
    res.json({ battleState: toTournamentPvpState(room), progress });
  });
  app.post("/api/tournament/claim", (req, res) => {
    const participantId = String(req.body?.participantId || "").slice(0, 80);
    const sessionId = String(req.body?.sessionId || "").slice(0, 40);
    const displayName = String(req.body?.displayName || "Pelatih").slice(0, 30);
    const activeSpeciesId = String(req.body?.activeSpeciesId || "celebi").slice(0, 40);
    const clientProgress = req.body?.clientProgress || null;
    if (!participantId || !sessionId) {
      res.status(400).json({ error: "Parameter klaim tidak lengkap." });
      return;
    }
    const nowMs = Date.now();
    const startAt = parseSessionStartFromId(sessionId);
    if (startAt === null) {
      res.status(400).json({ error: "ID sesi turnamen tidak valid." });
      return;
    }
    const w = getWindowForSessionStart(startAt);
    if (nowMs < w.endAt) {
      res.status(400).json({ error: "Sesi turnamen ini masih berlangsung dan belum dapat diklaim." });
      return;
    }
    hydrateClientProgress(participantId, displayName, activeSpeciesId, clientProgress);
    const { ranked } = computeRankedParticipantsForSession(w.sessionId, w.startAt, w.endAt, w.endAt + 1e3);
    const entry = ranked.find((p) => p.id === participantId);
    if (!entry) {
      res.status(404).json({ error: "Anda tidak terdaftar pada sesi turnamen tersebut." });
      return;
    }
    res.json({
      claimed: {
        sessionId: w.sessionId,
        label: w.label,
        rank: entry.rank,
        prizeCoins: entry.prizeCoins,
        totalParticipants: ranked.length,
        points: entry.points,
        wins: entry.wins,
        draws: entry.draws,
        losses: entry.losses
      }
    });
  });
  app.get("/api/tournament/history", (_req, res) => {
    const nowMs = Date.now();
    const currentWindow = getTournamentWindow(nowMs);
    const archives = [];
    for (let i = 1; i <= 6; i++) {
      const pastStartAt = currentWindow.startAt - i * TOURNAMENT_CYCLE_DURATION_MS;
      const w = getWindowForSessionStart(pastStartAt);
      if (nowMs >= w.endAt) {
        const { ranked } = computeRankedParticipantsForSession(w.sessionId, w.startAt, w.endAt, w.endAt + 1e3);
        archives.push({
          sessionId: w.sessionId,
          label: w.label,
          startAt: w.startAt,
          endAt: w.endAt,
          totalParticipants: ranked.length,
          topRankings: ranked.slice(0, 10)
        });
      }
    }
    res.json({ archives });
  });
  const TRADE_STORE_PATH = path.resolve(process.cwd(), ".trade-store.json");
  function loadTradeStore() {
    try {
      if (fs.existsSync(TRADE_STORE_PATH)) {
        const raw = fs.readFileSync(TRADE_STORE_PATH, "utf8");
        const parsed = JSON.parse(raw);
        const rawSold = parsed.soldUidsBySeller && typeof parsed.soldUidsBySeller === "object" ? parsed.soldUidsBySeller : {};
        const soldUidsBySeller = {};
        for (const [uid, list] of Object.entries(rawSold)) {
          if (typeof uid === "string" && Array.isArray(list)) {
            const clean = Array.from(
              new Set(list.filter((item) => typeof item === "string" && item.length > 0))
            );
            if (clean.length > 0) soldUidsBySeller[uid] = clean;
          }
        }
        return {
          listings: Array.isArray(parsed.listings) ? parsed.listings : [],
          settlements: Array.isArray(parsed.settlements) ? parsed.settlements : [],
          soldUidsBySeller
        };
      }
    } catch (err) {
      console.error("Failed to load trade store:", err);
    }
    return { listings: [], settlements: [], soldUidsBySeller: {} };
  }
  const tradeStore = loadTradeStore();
  function addSoldPokemonUid(sellerUid, pokemonUid) {
    if (!sellerUid || !pokemonUid) return;
    const list = tradeStore.soldUidsBySeller[sellerUid] || [];
    if (!list.includes(pokemonUid)) {
      list.push(pokemonUid);
      if (list.length > 500) {
        list.splice(0, list.length - 500);
      }
      tradeStore.soldUidsBySeller[sellerUid] = list;
    }
  }
  function removeSoldPokemonUid(ownerUid, pokemonUid) {
    if (!ownerUid || !pokemonUid) return;
    const list = tradeStore.soldUidsBySeller[ownerUid];
    if (!list || list.length === 0) return;
    const next = list.filter((u) => u !== pokemonUid);
    if (next.length > 0) {
      tradeStore.soldUidsBySeller[ownerUid] = next;
    } else {
      delete tradeStore.soldUidsBySeller[ownerUid];
    }
  }
  function getLockedPokemonUidsForUid(uid) {
    const set = /* @__PURE__ */ new Set();
    for (const l of tradeStore.listings) {
      if (l.sellerUid === uid && l.pokemon?.uid) {
        set.add(l.pokemon.uid);
      }
    }
    for (const soldUid of tradeStore.soldUidsBySeller[uid] || []) {
      if (soldUid) set.add(soldUid);
    }
    return Array.from(set);
  }
  function saveTradeStore() {
    try {
      fs.writeFileSync(TRADE_STORE_PATH, JSON.stringify(tradeStore), "utf8");
    } catch (err) {
      console.error("Failed to save trade store:", err);
    }
  }
  function sanitizeTradePokemon(raw) {
    if (!raw || typeof raw !== "object") return null;
    const p = raw;
    const speciesId = String(p.speciesId || "").trim().slice(0, 40);
    const category = getTradeCategoryForSpecies(speciesId);
    const species = POKEMON_SPECIES[speciesId];
    if (!category || !species) return null;
    const uid = String(p.uid || "").trim().slice(0, 80);
    if (!uid) return null;
    const level = Math.max(1, Math.min(80, Math.round(Number(p.level) || 10)));
    const maxHp = Math.max(20, Math.min(5e3, Math.round(Number(p.maxHp) || species.baseHp)));
    const hp = Math.max(0, Math.min(maxHp, Math.round(p.hp !== void 0 ? Number(p.hp) : maxHp)));
    const atk = Math.max(5, Math.min(3e3, Math.round(Number(p.atk) || species.baseAtk)));
    const def = Math.max(5, Math.min(3e3, Math.round(Number(p.def) || species.baseDef)));
    const spd = Math.max(5, Math.min(3e3, Math.round(Number(p.spd) || species.baseSpd)));
    const exp = Math.max(0, Math.round(Number(p.exp) || 0));
    const nextExp = Math.max(10, Math.round(Number(p.nextExp) || 100));
    const nickname = typeof p.nickname === "string" && p.nickname.trim() ? p.nickname.trim().slice(0, 30) : void 0;
    return {
      pokemon: {
        uid,
        speciesId,
        ...nickname ? { nickname } : {},
        level,
        hp,
        maxHp,
        atk,
        def,
        spd,
        exp,
        nextExp,
        ...typeof p.caughtAtDay === "number" ? { caughtAtDay: Math.max(1, Math.round(p.caughtAtDay)) } : {},
        ...typeof p.caughtArea === "string" ? { caughtArea: p.caughtArea } : {}
      },
      speciesName: species.name,
      category
    };
  }
  function getTradeSnapshotForUid(uid) {
    return {
      listings: tradeStore.listings,
      pendingSettlements: tradeStore.settlements.filter((s) => s.recipientUid === uid),
      lockedPokemonUids: getLockedPokemonUidsForUid(uid)
    };
  }
  function broadcastTradeUpdate(affectedUids = [], noticeByUid = {}) {
    const affectedSet = new Set(affectedUids);
    for (const p of players.values()) {
      sendJson(p.ws, {
        type: "trade:sync",
        listings: tradeStore.listings,
        lockedPokemonUids: getLockedPokemonUidsForUid(p.uid)
      });
      if (affectedSet.has(p.uid)) {
        const settlements = tradeStore.settlements.filter((s) => s.recipientUid === p.uid);
        sendJson(p.ws, {
          type: "trade:settled",
          settlements,
          notice: noticeByUid[p.uid]
        });
      }
    }
  }
  async function requireFirebaseAuth(req, res) {
    const authHeader = String(req.headers.authorization || "");
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
    if (!token) {
      res.status(401).json({ error: "Token login diperlukan untuk fitur Trade." });
      return null;
    }
    try {
      const decoded = await adminAuth.verifyIdToken(token);
      return {
        uid: decoded.uid,
        name: String(decoded.name || decoded.email?.split("@")[0] || "Pelatih").slice(0, 30)
      };
    } catch {
      res.status(401).json({ error: "Sesi login tidak valid. Silakan masuk ulang." });
      return null;
    }
  }
  app.get("/api/trade/state", async (req, res) => {
    const authed = await requireFirebaseAuth(req, res);
    if (!authed) return;
    res.json(getTradeSnapshotForUid(authed.uid));
  });
  app.post("/api/trade/listings", async (req, res) => {
    const authed = await requireFirebaseAuth(req, res);
    if (!authed) return;
    const sanitized = sanitizeTradePokemon(req.body?.pokemon);
    if (!sanitized) {
      res.status(400).json({
        error: "Pok\xE9mon tidak valid atau merupakan Pok\xE9mon Fusion yang tidak dapat diperjualbelikan."
      });
      return;
    }
    const myListingsCount = tradeStore.listings.filter((l) => l.sellerUid === authed.uid).length;
    if (myListingsCount >= 12) {
      res.status(400).json({ error: "Maksimal 12 Pok\xE9mon dapat dipajang di etalase secara bersamaan." });
      return;
    }
    if (tradeStore.listings.some((l) => l.pokemon.uid === sanitized.pokemon.uid && l.sellerUid === authed.uid)) {
      res.status(400).json({ error: "Pok\xE9mon ini sudah terpajang di etalase Trade." });
      return;
    }
    if ((tradeStore.soldUidsBySeller[authed.uid] || []).includes(sanitized.pokemon.uid)) {
      res.status(400).json({ error: "Pok\xE9mon ini sudah terjual sebelumnya dan tidak dapat dipajang ulang." });
      return;
    }
    const sellerName = String(req.body?.sellerName || authed.name || "Pelatih").trim().slice(0, 30) || "Pelatih";
    const adminFee = getTradeAdminFee(sanitized.category);
    const listing = {
      listingId: `trd_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      sellerUid: authed.uid,
      sellerName,
      pokemon: sanitized.pokemon,
      speciesName: sanitized.speciesName,
      category: sanitized.category,
      adminFee,
      createdAt: Date.now(),
      offers: []
    };
    tradeStore.listings.unshift(listing);
    saveTradeStore();
    broadcastTradeUpdate();
    res.json({ listing, snapshot: getTradeSnapshotForUid(authed.uid) });
  });
  app.delete("/api/trade/listings/:listingId", async (req, res) => {
    const authed = await requireFirebaseAuth(req, res);
    if (!authed) return;
    const listingId = String(req.params.listingId || "");
    const idx = tradeStore.listings.findIndex((l) => l.listingId === listingId);
    if (idx < 0) {
      res.status(404).json({ error: "Etalase Trade tidak ditemukan atau sudah selesai." });
      return;
    }
    const listing = tradeStore.listings[idx];
    if (listing.sellerUid !== authed.uid) {
      res.status(403).json({ error: "Anda tidak berhak membatalkan penjualan pemain lain." });
      return;
    }
    tradeStore.listings.splice(idx, 1);
    removeSoldPokemonUid(authed.uid, listing.pokemon.uid);
    const affectedUids = [authed.uid];
    const noticeByUid = {};
    const now = Date.now();
    tradeStore.settlements.push({
      settlementId: `stl_${now}_${Math.random().toString(36).slice(2, 8)}`,
      recipientUid: authed.uid,
      kind: "DELIVER_POKEMON",
      coinsDelta: 0,
      pokemon: listing.pokemon,
      message: `${listing.speciesName} Lv.${listing.pokemon.level} dikembalikan dari etalase Trade.`,
      createdAt: now
    });
    for (const offer of listing.offers) {
      affectedUids.push(offer.buyerUid);
      noticeByUid[offer.buyerUid] = `${listing.speciesName} ditarik penjual. ${offer.totalReserved.toLocaleString("id-ID")} Koin dikembalikan.`;
      tradeStore.settlements.push({
        settlementId: `stl_${now}_${Math.random().toString(36).slice(2, 8)}`,
        recipientUid: offer.buyerUid,
        kind: "REFUND_COINS",
        coinsDelta: offer.totalReserved,
        message: noticeByUid[offer.buyerUid],
        createdAt: now
      });
    }
    saveTradeStore();
    broadcastTradeUpdate(affectedUids, noticeByUid);
    res.json({ snapshot: getTradeSnapshotForUid(authed.uid) });
  });
  app.post("/api/trade/listings/:listingId/offers", async (req, res) => {
    const authed = await requireFirebaseAuth(req, res);
    if (!authed) return;
    const listingId = String(req.params.listingId || "");
    const listing = tradeStore.listings.find((l) => l.listingId === listingId);
    if (!listing) {
      res.status(404).json({ error: "Pok\xE9mon sudah terjual atau ditarik dari etalase." });
      return;
    }
    if (listing.sellerUid === authed.uid) {
      res.status(400).json({ error: "Anda tidak dapat menawar Pok\xE9mon Anda sendiri." });
      return;
    }
    const rawOffer = Number(req.body?.offerCoins);
    if (!Number.isFinite(rawOffer) || rawOffer < 0) {
      res.status(400).json({ error: "Harga penawaran minimal 0 Koin." });
      return;
    }
    const offerCoins = Math.min(1e9, Math.floor(rawOffer));
    const adminFee = listing.adminFee;
    const totalReserved = offerCoins + adminFee;
    const buyerName = String(req.body?.buyerName || authed.name || "Pelatih").trim().slice(0, 30) || "Pelatih";
    const now = Date.now();
    const existingOffer = listing.offers.find((o) => o.buyerUid === authed.uid);
    const prevReserved = existingOffer ? existingOffer.totalReserved : 0;
    const deltaReserved = totalReserved - prevReserved;
    let offer;
    if (existingOffer) {
      existingOffer.offerCoins = offerCoins;
      existingOffer.adminFee = adminFee;
      existingOffer.totalReserved = totalReserved;
      existingOffer.buyerName = buyerName;
      existingOffer.updatedAt = now;
      offer = existingOffer;
    } else {
      offer = {
        offerId: `off_${now}_${Math.random().toString(36).slice(2, 7)}`,
        listingId: listing.listingId,
        buyerUid: authed.uid,
        buyerName,
        offerCoins,
        adminFee,
        totalReserved,
        createdAt: now,
        updatedAt: now
      };
      listing.offers.push(offer);
    }
    saveTradeStore();
    broadcastTradeUpdate();
    const sellerOnline = players.get(listing.sellerUid);
    if (sellerOnline) {
      sendJson(sellerOnline.ws, {
        type: "trade:notice",
        message: `${buyerName} menawar ${listing.speciesName} Anda sebesar ${offerCoins.toLocaleString("id-ID")} Koin!`
      });
    }
    res.json({
      offer,
      deltaReserved,
      snapshot: getTradeSnapshotForUid(authed.uid)
    });
  });
  app.delete("/api/trade/listings/:listingId/offers/:offerId", async (req, res) => {
    const authed = await requireFirebaseAuth(req, res);
    if (!authed) return;
    const listingId = String(req.params.listingId || "");
    const offerId = String(req.params.offerId || "");
    const listing = tradeStore.listings.find((l) => l.listingId === listingId);
    if (!listing) {
      res.status(404).json({ error: "Listing Trade sudah tidak tersedia." });
      return;
    }
    const offerIdx = listing.offers.findIndex((o) => o.offerId === offerId);
    if (offerIdx < 0) {
      res.status(404).json({ error: "Penawaran tidak ditemukan." });
      return;
    }
    const offer = listing.offers[offerIdx];
    if (offer.buyerUid !== authed.uid) {
      res.status(403).json({ error: "Anda tidak dapat membatalkan penawaran pemain lain." });
      return;
    }
    listing.offers.splice(offerIdx, 1);
    const now = Date.now();
    tradeStore.settlements.push({
      settlementId: `stl_${now}_${Math.random().toString(36).slice(2, 8)}`,
      recipientUid: authed.uid,
      kind: "REFUND_COINS",
      coinsDelta: offer.totalReserved,
      message: `Penawaran ${listing.speciesName} dibatalkan. ${offer.totalReserved.toLocaleString("id-ID")} Koin dikembalikan.`,
      createdAt: now
    });
    saveTradeStore();
    broadcastTradeUpdate([authed.uid]);
    res.json({ snapshot: getTradeSnapshotForUid(authed.uid) });
  });
  app.post("/api/trade/listings/:listingId/offers/:offerId/respond", async (req, res) => {
    const authed = await requireFirebaseAuth(req, res);
    if (!authed) return;
    const listingId = String(req.params.listingId || "");
    const offerId = String(req.params.offerId || "");
    const action = String(req.body?.action || "").toUpperCase();
    if (action !== "ACCEPT" && action !== "REJECT") {
      res.status(400).json({ error: "Aksi tidak valid." });
      return;
    }
    const listingIdx = tradeStore.listings.findIndex((l) => l.listingId === listingId);
    if (listingIdx < 0) {
      res.status(404).json({ error: "Etalase Trade sudah selesai atau tidak ditemukan." });
      return;
    }
    const listing = tradeStore.listings[listingIdx];
    if (listing.sellerUid !== authed.uid) {
      res.status(403).json({ error: "Hanya penjual yang dapat menerima atau menolak tawaran." });
      return;
    }
    const offerIdx = listing.offers.findIndex((o) => o.offerId === offerId);
    if (offerIdx < 0) {
      res.status(404).json({ error: "Penawaran sudah ditarik oleh pembeli." });
      return;
    }
    const chosenOffer = listing.offers[offerIdx];
    const now = Date.now();
    const affectedUids = [];
    const noticeByUid = {};
    if (action === "REJECT") {
      listing.offers.splice(offerIdx, 1);
      affectedUids.push(chosenOffer.buyerUid);
      const rejectMsg = `Penawaran Anda untuk ${listing.speciesName} ditolak penjual. ${chosenOffer.totalReserved.toLocaleString("id-ID")} Koin dikembalikan.`;
      noticeByUid[chosenOffer.buyerUid] = rejectMsg;
      tradeStore.settlements.push({
        settlementId: `stl_${now}_${Math.random().toString(36).slice(2, 8)}`,
        recipientUid: chosenOffer.buyerUid,
        kind: "REFUND_COINS",
        coinsDelta: chosenOffer.totalReserved,
        message: rejectMsg,
        createdAt: now
      });
      saveTradeStore();
      broadcastTradeUpdate(affectedUids, noticeByUid);
      res.json({ snapshot: getTradeSnapshotForUid(authed.uid) });
      return;
    }
    tradeStore.listings.splice(listingIdx, 1);
    addSoldPokemonUid(listing.sellerUid, listing.pokemon.uid);
    removeSoldPokemonUid(chosenOffer.buyerUid, listing.pokemon.uid);
    affectedUids.push(listing.sellerUid, chosenOffer.buyerUid);
    const sellerMsg = `${listing.speciesName} terjual ke ${chosenOffer.buyerName}! Anda menerima +${chosenOffer.offerCoins.toLocaleString("id-ID")} Koin.`;
    noticeByUid[listing.sellerUid] = sellerMsg;
    tradeStore.settlements.push({
      settlementId: `stl_${now}_${Math.random().toString(36).slice(2, 8)}`,
      recipientUid: listing.sellerUid,
      kind: "PAYOUT_COINS",
      coinsDelta: chosenOffer.offerCoins,
      soldPokemonUid: listing.pokemon.uid,
      message: sellerMsg,
      createdAt: now
    });
    const buyerMsg = `Penawaran diterima! ${listing.speciesName} Lv.${listing.pokemon.level} berhasil dibeli (Biaya Admin ${listing.adminFee.toLocaleString("id-ID")} Koin).`;
    noticeByUid[chosenOffer.buyerUid] = buyerMsg;
    tradeStore.settlements.push({
      settlementId: `stl_${now}_${Math.random().toString(36).slice(2, 8)}`,
      recipientUid: chosenOffer.buyerUid,
      kind: "DELIVER_POKEMON",
      coinsDelta: 0,
      pokemon: listing.pokemon,
      message: buyerMsg,
      createdAt: now
    });
    for (const otherOffer of listing.offers) {
      if (otherOffer.offerId === chosenOffer.offerId) continue;
      affectedUids.push(otherOffer.buyerUid);
      const refundMsg = `${listing.speciesName} terjual ke penawar lain. ${otherOffer.totalReserved.toLocaleString("id-ID")} Koin dikembalikan.`;
      noticeByUid[otherOffer.buyerUid] = refundMsg;
      tradeStore.settlements.push({
        settlementId: `stl_${now}_${Math.random().toString(36).slice(2, 8)}`,
        recipientUid: otherOffer.buyerUid,
        kind: "REFUND_COINS",
        coinsDelta: otherOffer.totalReserved,
        message: refundMsg,
        createdAt: now
      });
    }
    saveTradeStore();
    broadcastTradeUpdate(affectedUids, noticeByUid);
    res.json({ snapshot: getTradeSnapshotForUid(authed.uid) });
  });
  app.post("/api/trade/settlements/ack", async (req, res) => {
    const authed = await requireFirebaseAuth(req, res);
    if (!authed) return;
    const ids = Array.isArray(req.body?.settlementIds) ? req.body.settlementIds.map(String) : [];
    if (ids.length > 0) {
      const idSet = new Set(ids);
      tradeStore.settlements = tradeStore.settlements.filter(
        (s) => !(s.recipientUid === authed.uid && idSet.has(s.settlementId))
      );
      saveTradeStore();
    }
    res.json(getTradeSnapshotForUid(authed.uid));
  });
  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: "/ws" });
  wss.on("connection", (ws) => {
    let authedUid = null;
    ws.on("message", async (raw) => {
      let msg;
      try {
        msg = JSON.parse(String(raw));
      } catch {
        return;
      }
      const type = String(msg.type || "");
      if (type === "auth") {
        const token = typeof msg.token === "string" ? msg.token : "";
        if (!token) {
          sendJson(ws, { type: "auth:error", error: "Token diperlukan." });
          return;
        }
        try {
          const decoded = await adminAuth.verifyIdToken(token);
          const uid = decoded.uid;
          authedUid = uid;
          const existing = players.get(uid);
          if (existing && existing.ws !== ws) {
            try {
              existing.ws.close(4e3, "Replaced by new session");
            } catch {
            }
          }
          const areaId = msg.areaId || existing?.areaId || "area_0";
          const team = sanitizeTeam(msg.team, false);
          const fallbackTeam = existing?.team || team;
          const coopTeam = sanitizeTeam(msg.coopTeam, true);
          const fallbackCoopTeam = existing?.coopTeam || (coopTeam.length > 0 ? coopTeam : fallbackTeam);
          const balls = msg.balls ? sanitizeBalls(msg.balls) : existing?.balls || { poke_ball: 0, ultra_ball: 0, master_ball: 0 };
          const activePartyId = existing?.partyId && parties.has(existing.partyId) ? existing.partyId : null;
          const activePvpRoomId = existing?.roomId && rooms.has(existing.roomId) ? existing.roomId : null;
          const activeCoopRoomId = existing?.coopRoomId && coopRooms.has(existing.coopRoomId) ? existing.coopRoomId : null;
          const player2 = {
            uid,
            ws,
            displayName: String(msg.displayName || decoded.name || "Pelatih").slice(0, 30),
            characterId: msg.characterId === "misty" || msg.characterId === "brock" ? msg.characterId : existing?.characterId || "ash",
            photoUrl: typeof msg.photoUrl === "string" ? msg.photoUrl.slice(0, 500) : existing?.photoUrl,
            areaId,
            x: Number(msg.x ?? existing?.x ?? 1030),
            y: Number(msg.y ?? existing?.y ?? 390),
            facing: msg.facing || existing?.facing || "down",
            pvpRating: Math.max(0, Math.min(5e3, Number(msg.pvpRating ?? existing?.pvpRating ?? 1e3))),
            wins: Math.max(0, Number(msg.wins ?? existing?.wins ?? 0)),
            losses: Math.max(0, Number(msg.losses ?? existing?.losses ?? 0)),
            activeSpeciesId: String(msg.activeSpeciesId || fallbackTeam[0]?.speciesId || "celebi").slice(0, 40),
            activeUid: String(msg.activeUid || existing?.activeUid || fallbackTeam[0]?.uid || "").slice(0, 80),
            team: team.length > 0 ? team : fallbackTeam,
            coopTeam: coopTeam.length > 0 ? coopTeam : fallbackCoopTeam,
            balls,
            status: activePvpRoomId ? "IN_BATTLE" : activeCoopRoomId ? "IN_COOP_BATTLE" : "IDLE",
            roomId: activePvpRoomId,
            partyId: activePartyId,
            coopRoomId: activeCoopRoomId
          };
          players.set(uid, player2);
          sendJson(ws, { type: "auth:ok", uid, onlineCount: players.size });
          sendJson(ws, {
            type: "trade:sync",
            listings: tradeStore.listings,
            lockedPokemonUids: getLockedPokemonUidsForUid(uid)
          });
          const pendingTradeSettlements = tradeStore.settlements.filter((s) => s.recipientUid === uid);
          if (pendingTradeSettlements.length > 0) {
            sendJson(ws, { type: "trade:settled", settlements: pendingTradeSettlements });
          }
          broadcastAreaPresence(player2.areaId);
          broadcastGlobalOnlineList();
          if (player2.partyId) {
            const party = parties.get(player2.partyId);
            if (party) {
              sendJson(ws, { type: "coop:party_sync", party: buildPartyState(party) });
            }
          }
          if (player2.roomId) {
            const room = rooms.get(player2.roomId);
            if (room) {
              sendJson(ws, { type: "pvp:state", state: buildPvpStateFor(room, uid) });
            }
          }
          if (player2.coopRoomId) {
            const cRoom = coopRooms.get(player2.coopRoomId);
            if (cRoom) {
              sendJson(ws, { type: "coop:state", state: buildCoopStateFor(cRoom, uid) });
            }
          }
        } catch {
          sendJson(ws, { type: "auth:error", error: "Sesi login tidak valid." });
        }
        return;
      }
      if (!authedUid) return;
      const player = players.get(authedUid);
      if (!player) return;
      if (type === "presence:move") {
        const prevArea = player.areaId;
        const nextArea = msg.areaId || player.areaId;
        player.areaId = nextArea;
        player.x = Math.max(0, Math.min(3600, Number(msg.x ?? player.x)));
        player.y = Math.max(0, Math.min(2010, Number(msg.y ?? player.y)));
        if (msg.facing === "down" || msg.facing === "up" || msg.facing === "left" || msg.facing === "right") {
          player.facing = msg.facing;
        }
        if (typeof msg.displayName === "string" && msg.displayName.trim()) {
          player.displayName = msg.displayName.trim().slice(0, 30);
        }
        if (msg.characterId === "ash" || msg.characterId === "misty" || msg.characterId === "brock") {
          player.characterId = msg.characterId;
        }
        if (typeof msg.activeSpeciesId === "string" && msg.activeSpeciesId) {
          player.activeSpeciesId = msg.activeSpeciesId.slice(0, 40);
        }
        if (prevArea !== nextArea) {
          broadcastAreaPresence(prevArea);
          broadcastAreaPresence(nextArea);
          broadcastGlobalOnlineList();
        } else {
          const presence = toPresence(player);
          for (const other of players.values()) {
            if (other.uid !== player.uid && other.areaId === player.areaId) {
              sendJson(other.ws, { type: "presence:moved", player: presence });
            }
          }
        }
        return;
      }
      if (type === "presence:sync_team") {
        const updatedTeam = sanitizeTeam(msg.team, false);
        if (updatedTeam.length > 0) {
          player.team = updatedTeam;
        }
        const updatedCoopTeam = sanitizeTeam(msg.coopTeam, true);
        if (updatedCoopTeam.length > 0) {
          player.coopTeam = updatedCoopTeam;
        }
        if (msg.balls) {
          player.balls = sanitizeBalls(msg.balls);
        }
        if (typeof msg.activeUid === "string" && msg.activeUid) {
          player.activeUid = msg.activeUid.slice(0, 80);
        }
        if (typeof msg.displayName === "string" && msg.displayName.trim()) {
          player.displayName = msg.displayName.trim().slice(0, 30);
        }
        if (msg.characterId === "ash" || msg.characterId === "misty" || msg.characterId === "brock") {
          player.characterId = msg.characterId;
        }
        if (typeof msg.activeSpeciesId === "string" && msg.activeSpeciesId) {
          player.activeSpeciesId = msg.activeSpeciesId.slice(0, 40);
        }
        if (typeof msg.pvpRating === "number") {
          player.pvpRating = Math.max(0, Math.min(5e3, Math.round(msg.pvpRating)));
        }
        if (player.partyId) {
          const party = parties.get(player.partyId);
          if (party) emitPartySync(party);
        }
        broadcastAreaPresence(player.areaId);
        broadcastGlobalOnlineList();
        return;
      }
      if (type === "duel:send_invite") {
        const targetUid = String(msg.targetUid || "");
        const target = players.get(targetUid);
        const myTeam = sanitizeTeam(msg.team, false);
        if (myTeam.length > 0) player.team = myTeam;
        if (!target || target.uid === player.uid) {
          sendJson(ws, { type: "duel:error", error: "Pemain tidak ditemukan atau sudah offline." });
          return;
        }
        if (player.status !== "IDLE") {
          sendJson(ws, { type: "duel:error", error: "Anda sedang berada dalam pertarungan lain." });
          return;
        }
        if (target.status !== "IDLE") {
          sendJson(ws, { type: "duel:error", error: `${target.displayName} sedang bertarung.` });
          return;
        }
        if (player.team.length === 0) {
          sendJson(ws, { type: "duel:error", error: "Tim Pok\xE9mon Anda kosong." });
          return;
        }
        const inviteId = `inv_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
        const invite = {
          inviteId,
          kind: "DUEL",
          fromUid: player.uid,
          toUid: target.uid,
          expiresAt: Date.now() + INVITE_TIMEOUT_MS
        };
        invites.set(inviteId, invite);
        sendJson(target.ws, {
          type: "duel:incoming_invite",
          invite: {
            inviteId,
            kind: "DUEL",
            fromUid: player.uid,
            fromName: player.displayName,
            fromRating: player.pvpRating,
            fromActiveSpeciesId: player.activeSpeciesId,
            fromTeamCount: player.team.length,
            expiresAt: invite.expiresAt
          }
        });
        sendJson(ws, {
          type: "duel:invite_sent",
          kind: "DUEL",
          inviteId,
          targetUid: target.uid,
          targetName: target.displayName
        });
        return;
      }
      if (type === "coop:send_invite") {
        const targetUid = String(msg.targetUid || "");
        const target = players.get(targetUid);
        const myCoopTeam = sanitizeTeam(msg.coopTeam, true);
        if (myCoopTeam.length > 0) player.coopTeam = myCoopTeam;
        if (msg.balls) player.balls = sanitizeBalls(msg.balls);
        if (typeof msg.activeUid === "string") player.activeUid = msg.activeUid.slice(0, 80);
        if (!target || target.uid === player.uid) {
          sendJson(ws, { type: "duel:error", error: "Pemain tidak ditemukan atau sudah offline." });
          return;
        }
        if (player.status !== "IDLE" || target.status !== "IDLE") {
          sendJson(ws, { type: "duel:error", error: "Salah satu pemain sedang berada dalam pertarungan." });
          return;
        }
        if (player.partyId || target.partyId) {
          sendJson(ws, { type: "duel:error", error: "Anda atau pemain tersebut sudah tergabung dalam Tim Co-op." });
          return;
        }
        const inviteId = `coop_inv_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
        const invite = {
          inviteId,
          kind: "COOP",
          fromUid: player.uid,
          toUid: target.uid,
          expiresAt: Date.now() + INVITE_TIMEOUT_MS
        };
        invites.set(inviteId, invite);
        sendJson(target.ws, {
          type: "duel:incoming_invite",
          invite: {
            inviteId,
            kind: "COOP",
            fromUid: player.uid,
            fromName: player.displayName,
            fromRating: player.pvpRating,
            fromActiveSpeciesId: player.activeSpeciesId,
            fromTeamCount: player.team.length,
            expiresAt: invite.expiresAt
          }
        });
        sendJson(ws, {
          type: "duel:invite_sent",
          kind: "COOP",
          inviteId,
          targetUid: target.uid,
          targetName: target.displayName
        });
        return;
      }
      if (type === "coop:respond_invite") {
        const inviteId = String(msg.inviteId || "");
        const accept = Boolean(msg.accept);
        const invite = invites.get(inviteId);
        if (!invite || invite.kind !== "COOP" || invite.toUid !== player.uid) {
          sendJson(ws, { type: "duel:error", error: "Undangan Tim Battle sudah kedaluwarsa." });
          return;
        }
        invites.delete(inviteId);
        const leader = players.get(invite.fromUid);
        if (!leader) {
          sendJson(ws, { type: "duel:error", error: "Pengundang sudah keluar." });
          return;
        }
        if (!accept) {
          sendJson(leader.ws, {
            type: "duel:declined",
            kind: "COOP",
            byName: player.displayName
          });
          return;
        }
        const myCoopTeam = sanitizeTeam(msg.coopTeam, true);
        if (myCoopTeam.length > 0) player.coopTeam = myCoopTeam;
        if (msg.balls) player.balls = sanitizeBalls(msg.balls);
        if (typeof msg.activeUid === "string") player.activeUid = msg.activeUid.slice(0, 80);
        if (leader.status !== "IDLE" || player.status !== "IDLE") {
          sendJson(ws, { type: "duel:error", error: "Salah satu pemain sedang bertarung." });
          return;
        }
        if (leader.partyId || player.partyId) {
          sendJson(ws, { type: "duel:error", error: "Salah satu pemain sudah berada dalam Tim Co-op lain." });
          return;
        }
        const partyId = `party_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
        const party = {
          partyId,
          leaderUid: leader.uid,
          memberUids: [leader.uid, player.uid]
        };
        parties.set(partyId, party);
        leader.partyId = partyId;
        player.partyId = partyId;
        emitPartySync(party);
        broadcastAreaPresence(leader.areaId);
        if (player.areaId !== leader.areaId) {
          broadcastAreaPresence(player.areaId);
        }
        broadcastGlobalOnlineList();
        return;
      }
      if (type === "coop:leave_party") {
        if (!player.partyId) return;
        disbandParty(
          player.partyId,
          `${player.displayName} membubarkan Tim Battle Co-op.`,
          player.uid
        );
        return;
      }
      if (type === "coop:start_encounter") {
        if (!player.partyId) return;
        const party = parties.get(player.partyId);
        if (!party) {
          player.partyId = null;
          return;
        }
        const partnerUid = party.memberUids.find((u) => u !== player.uid);
        const partner = partnerUid ? players.get(partnerUid) : void 0;
        if (!partner) {
          disbandParty(party.partyId, "Rekan Tim Co-op tidak terhubung.", player.uid);
          return;
        }
        if (player.status !== "IDLE" || partner.status !== "IDLE") {
          sendJson(ws, { type: "duel:error", error: "Salah satu anggota tim sedang bertarung." });
          return;
        }
        const triggerTeam = sanitizeTeam(msg.coopTeam, true);
        if (triggerTeam.length > 0) player.coopTeam = triggerTeam;
        if (msg.balls) player.balls = sanitizeBalls(msg.balls);
        if (typeof msg.activeUid === "string") player.activeUid = msg.activeUid.slice(0, 80);
        const buildMember = (cp) => {
          const teamCopy = (cp.coopTeam.length > 0 ? cp.coopTeam : cp.team).map((p) => ({ ...p }));
          if (teamCopy.length === 0 || !teamCopy.some((p) => p.hp > 0)) return null;
          let activeIdx = teamCopy.findIndex((p) => p.uid === cp.activeUid && p.hp > 0);
          if (activeIdx < 0) activeIdx = teamCopy.findIndex((p) => p.hp > 0);
          if (activeIdx < 0) return null;
          return {
            uid: cp.uid,
            displayName: cp.displayName,
            activeIndex: activeIdx,
            team: teamCopy,
            improve: createDefaultRemoteImproveState(),
            balls: { ...cp.balls },
            pendingAction: null,
            needSwitchOnly: false,
            expGained: 0,
            coinsGained: 0,
            caughtEnemies: []
          };
        };
        const m0 = buildMember(player);
        const m1 = buildMember(partner);
        if (!m0 || !m1) {
          sendJson(ws, {
            type: "duel:error",
            error: "Semua Pok\xE9mon Anda atau rekan kelelahan. Pulihkan HP terlebih dahulu!"
          });
          sendJson(partner.ws, {
            type: "duel:error",
            error: "Tim Battle batal: salah satu tim perlu pemulihan HP terlebih dahulu."
          });
          return;
        }
        const areaId = msg.areaId || player.areaId || "area_0";
        const primarySpeciesId = String(msg.speciesId || "celebi");
        const maxCoopLv = 80;
        const level = Math.max(30, Math.min(maxCoopLv, Math.round(Number(msg.level) || 30)));
        const partnerSpeciesId = pickRandomAreaWildSpecies(areaId, primarySpeciesId);
        const enemy0 = buildCoopWildEnemy(primarySpeciesId, level, 0, areaId);
        const enemy1 = buildCoopWildEnemy(partnerSpeciesId, level, 1, areaId);
        const roomId = `coop_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
        const cRoom = {
          roomId,
          partyId: party.partyId,
          areaId,
          turnNumber: 1,
          phase: "CHOOSING",
          turnDeadlineAt: Date.now() + TURN_TIMEOUT_MS,
          members: [m0, m1],
          enemies: [enemy0, enemy1],
          events: [],
          logMessage: `Tim Battle 2v2! ${enemy0.name} Lv.${enemy0.level} & ${enemy1.name} Lv.${enemy1.level} menghadang bersama!`,
          ballsConsumedByUid: {}
        };
        coopRooms.set(roomId, cRoom);
        player.status = "IN_COOP_BATTLE";
        player.coopRoomId = roomId;
        partner.status = "IN_COOP_BATTLE";
        partner.coopRoomId = roomId;
        broadcastAreaPresence(player.areaId);
        if (partner.areaId !== player.areaId) {
          broadcastAreaPresence(partner.areaId);
        }
        broadcastGlobalOnlineList();
        emitCoopRoomState(cRoom);
        return;
      }
      if (type === "coop:action") {
        const roomId = String(msg.roomId || "");
        const cRoom = coopRooms.get(roomId);
        if (!cRoom || cRoom.phase !== "CHOOSING") return;
        const member = cRoom.members.find((m) => m.uid === player.uid);
        if (!member) return;
        const action = msg.action;
        if (!action) return;
        if (member.needSwitchOnly) {
          if (action.kind !== "SWITCH") return;
          const idx = Number(action.targetIndex);
          if (!Number.isInteger(idx) || !member.team[idx] || member.team[idx].hp <= 0) return;
          member.pendingAction = { kind: "SWITCH", targetIndex: idx };
        } else if (action.kind === "FLEE") {
          member.pendingAction = { kind: "FLEE" };
        } else if (action.kind === "MOVE") {
          const stageActive = getEffectiveStagePokemon(
            member.team,
            member.activeIndex,
            member.improve
          ).pokemon;
          if (!stageActive || stageActive.hp <= 0) return;
          const moveIdx = Math.max(
            0,
            Math.min(stageActive.moves.length - 1, Number(action.moveIndex) || 0)
          );
          const targetIdx = action.targetEnemyIndex === 1 ? 1 : 0;
          member.pendingAction = { kind: "MOVE", moveIndex: moveIdx, targetEnemyIndex: targetIdx };
        } else if (action.kind === "CATCH") {
          const ballId = action.ballId;
          if (!ballId || !BALL_CATCH_INFO[ballId] || (member.balls[ballId] || 0) <= 0) return;
          const targetIdx = action.targetEnemyIndex === 1 ? 1 : 0;
          const targetEnemy = cRoom.enemies[targetIdx];
          if (!targetEnemy || targetEnemy.status !== "ACTIVE" || targetEnemy.uncatchable || cRoom.areaId === "area_4a") {
            return;
          }
          member.pendingAction = { kind: "CATCH", ballId, targetEnemyIndex: targetIdx };
        } else if (action.kind === "USE_BERRY") {
          const berryId = String(action.berryId || "");
          const berry = BERRY_MAP[berryId];
          const stageActive = getEffectiveStagePokemon(
            member.team,
            member.activeIndex,
            member.improve
          ).pokemon;
          if (!berry || berry.healAmount <= 0 || !stageActive || stageActive.hp <= 0) {
            return;
          }
          member.pendingAction = { kind: "USE_BERRY", berryId };
        } else if (action.kind === "IMPROVE") {
          const impAction = action;
          const check = sanitizeAndApplyRemoteImprove(
            member.team,
            member.activeIndex,
            member.improve,
            impAction
          );
          if (!check.ok) {
            sendJson(ws, { type: "duel:error", error: check.error });
            return;
          }
          member.pendingAction = impAction;
        } else if (action.kind === "SWITCH") {
          const idx = Number(action.targetIndex);
          if (!Number.isInteger(idx) || idx === member.activeIndex || !member.team[idx] || member.team[idx].hp <= 0) {
            return;
          }
          member.pendingAction = { kind: "SWITCH", targetIndex: idx };
        } else {
          return;
        }
        const bothReady = cRoom.members.every((m) => m.pendingAction !== null);
        if (bothReady) {
          resolveCoopTurn(cRoom);
        } else {
          emitCoopRoomState(cRoom);
        }
        return;
      }
      if (type === "duel:respond_invite") {
        const inviteId = String(msg.inviteId || "");
        const accept = Boolean(msg.accept);
        const invite = invites.get(inviteId);
        if (!invite || invite.kind !== "DUEL" || invite.toUid !== player.uid) {
          sendJson(ws, { type: "duel:error", error: "Undangan duel sudah kedaluwarsa." });
          return;
        }
        invites.delete(inviteId);
        const challenger = players.get(invite.fromUid);
        if (!challenger) {
          sendJson(ws, { type: "duel:error", error: "Penantang sudah keluar." });
          return;
        }
        if (!accept) {
          sendJson(challenger.ws, {
            type: "duel:declined",
            kind: "DUEL",
            byName: player.displayName
          });
          return;
        }
        const myTeam = sanitizeTeam(msg.team, false);
        if (myTeam.length > 0) player.team = myTeam;
        if (challenger.status !== "IDLE" || player.status !== "IDLE") {
          sendJson(ws, { type: "duel:error", error: "Salah satu pemain sedang dalam pertarungan." });
          return;
        }
        if (challenger.team.length === 0 || player.team.length === 0) {
          sendJson(ws, { type: "duel:error", error: "Tim Pok\xE9mon belum siap untuk duel." });
          return;
        }
        const roomId = `pvp_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
        const sideA = {
          uid: challenger.uid,
          displayName: challenger.displayName,
          pvpRating: challenger.pvpRating,
          activeIndex: 0,
          team: challenger.team.map((p) => ({ ...p, hp: p.maxHp })),
          improve: createDefaultRemoteImproveState(),
          pendingAction: null,
          needSwitchOnly: false
        };
        const sideB = {
          uid: player.uid,
          displayName: player.displayName,
          pvpRating: player.pvpRating,
          activeIndex: 0,
          team: player.team.map((p) => ({ ...p, hp: p.maxHp })),
          improve: createDefaultRemoteImproveState(),
          pendingAction: null,
          needSwitchOnly: false
        };
        const room = {
          roomId,
          turnNumber: 1,
          phase: "CHOOSING",
          turnDeadlineAt: Date.now() + TURN_TIMEOUT_MS,
          sides: [sideA, sideB],
          events: [],
          logMessage: `Duel tim penuh dimulai! ${sideA.displayName} vs ${sideB.displayName}.`,
          winnerUid: null,
          ratingDeltaByUid: {}
        };
        rooms.set(roomId, room);
        challenger.status = "IN_BATTLE";
        challenger.roomId = roomId;
        player.status = "IN_BATTLE";
        player.roomId = roomId;
        broadcastAreaPresence(challenger.areaId);
        if (player.areaId !== challenger.areaId) {
          broadcastAreaPresence(player.areaId);
        }
        broadcastGlobalOnlineList();
        emitRoomState(room);
        return;
      }
      if (type === "pvp:action") {
        const roomId = String(msg.roomId || "");
        const room = rooms.get(roomId);
        if (!room || room.phase !== "CHOOSING") return;
        const side = room.sides.find((s) => s.uid === player.uid);
        if (!side) return;
        const action = msg.action;
        if (!action) return;
        if (side.needSwitchOnly) {
          if (action.kind !== "SWITCH") return;
          const idx = Number(action.targetIndex);
          if (!Number.isInteger(idx) || !side.team[idx] || side.team[idx].hp <= 0) return;
          side.pendingAction = { kind: "SWITCH", targetIndex: idx };
        } else if (action.kind === "MOVE") {
          const stageActive = getEffectiveStagePokemon(
            side.team,
            side.activeIndex,
            side.improve
          ).pokemon;
          if (!stageActive || stageActive.hp <= 0) return;
          const moveIdx = Math.max(
            0,
            Math.min(stageActive.moves.length - 1, Number(action.moveIndex) || 0)
          );
          side.pendingAction = { kind: "MOVE", moveIndex: moveIdx };
        } else if (action.kind === "USE_BERRY") {
          const berryId = String(action.berryId || "");
          const berry = BERRY_MAP[berryId];
          const stageActive = getEffectiveStagePokemon(
            side.team,
            side.activeIndex,
            side.improve
          ).pokemon;
          if (!berry || berry.healAmount <= 0 || !stageActive || stageActive.hp <= 0) {
            return;
          }
          side.pendingAction = { kind: "USE_BERRY", berryId };
        } else if (action.kind === "IMPROVE") {
          const impAction = action;
          const check = sanitizeAndApplyRemoteImprove(
            side.team,
            side.activeIndex,
            side.improve,
            impAction
          );
          if (!check.ok) {
            sendJson(ws, { type: "duel:error", error: check.error });
            return;
          }
          side.pendingAction = impAction;
        } else if (action.kind === "SWITCH") {
          const idx = Number(action.targetIndex);
          if (!Number.isInteger(idx) || idx === side.activeIndex || !side.team[idx] || side.team[idx].hp <= 0) {
            return;
          }
          side.pendingAction = { kind: "SWITCH", targetIndex: idx };
        } else {
          return;
        }
        const bothReady = room.sides.every((s) => s.pendingAction !== null);
        if (bothReady) {
          resolvePvpTurn(room);
        } else {
          emitRoomState(room);
        }
        return;
      }
      if (type === "pvp:forfeit") {
        const roomId = String(msg.roomId || "");
        const room = rooms.get(roomId);
        if (!room || room.phase !== "CHOOSING") return;
        const opp = room.sides.find((s) => s.uid !== player.uid);
        if (opp) {
          finishPvpRoom(room, opp.uid, `${player.displayName} menyerah.`);
        }
      }
    });
    ws.on("close", () => {
      if (!authedUid) return;
      const current = players.get(authedUid);
      if (!current || current.ws !== ws) return;
      const area = current.areaId;
      const roomId = current.roomId;
      const partyId = current.partyId;
      const coopRoomId = current.coopRoomId;
      players.delete(authedUid);
      broadcastAreaPresence(area);
      broadcastGlobalOnlineList();
      if (roomId) {
        const room = rooms.get(roomId);
        if (room && room.phase === "CHOOSING") {
          setTimeout(() => {
            const reconnected = players.get(authedUid);
            const activeRoom = rooms.get(roomId);
            if (!reconnected && activeRoom && activeRoom.phase === "CHOOSING") {
              const opp = activeRoom.sides.find((s) => s.uid !== authedUid);
              if (opp) {
                finishPvpRoom(activeRoom, opp.uid, `${current.displayName} terputus dari koneksi.`);
              }
            }
          }, 8e3);
        }
      }
      if (coopRoomId) {
        const cRoom = coopRooms.get(coopRoomId);
        if (cRoom && cRoom.phase === "CHOOSING") {
          setTimeout(() => {
            const reconnected = players.get(authedUid);
            const activeCRoom = coopRooms.get(coopRoomId);
            if (!reconnected && activeCRoom && activeCRoom.phase === "CHOOSING") {
              finishCoopRoom(
                activeCRoom,
                "FLED",
                `${current.displayName} terputus dari koneksi. Tim Battle dibubarkan.`
              );
            }
          }, 8e3);
        }
      }
      if (partyId) {
        setTimeout(() => {
          const reconnected = players.get(authedUid);
          if (!reconnected && parties.has(partyId)) {
            disbandParty(partyId, `${current.displayName} keluar dari permainan.`, authedUid);
          }
        }, 8e3);
      }
    });
  });
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }
  server.listen(PORT, HOST, () => {
    console.log(`Dunia Pokemon server running at http://${HOST}:${PORT}`);
  });
}
void startServer();
