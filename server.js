// server.ts
import express from "express";
import { getApp, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import fs from "fs";
import http from "http";
import path from "path";
import { WebSocket, WebSocketServer } from "ws";

// src/data/gameData.ts
var WORLD_WIDTH = 2400;
var WORLD_HEIGHT = 1350;
var MAX_MEGA_FUSION_LEVEL = 85;
var POKEMON_LEVEL_STEP = 5;
var MEGA_MIN_LEVEL = 75;
var FUSION_MIN_LEVEL = 50;
var BERRIES = [
  {
    id: "sitrus",
    name: "Sitrus Berry",
    category: "alam",
    seedPrice: 20,
    berrySellPrice: 15,
    berryBuyPrice: 40,
    healAmount: 50,
    growthMinutes: 10,
    description: "Berry umum yang memulihkan 50 HP Pok\xE9mon.",
    color: "#F59E0B"
  },
  {
    id: "oran",
    name: "Oran Berry",
    category: "alam",
    seedPrice: 15,
    berrySellPrice: 10,
    berryBuyPrice: 30,
    healAmount: 30,
    growthMinutes: 6,
    description: "Berry segar untuk memulihkan 30 HP.",
    color: "#3B82F6"
  },
  {
    id: "rawst",
    name: "Rawst Berry",
    category: "alam",
    seedPrice: 18,
    berrySellPrice: 12,
    berryBuyPrice: 35,
    healAmount: 40,
    growthMinutes: 8,
    description: "Berry penyejuk untuk memulihkan 40 HP.",
    color: "#10B981"
  },
  {
    id: "cyanmax",
    name: "Cyanmax Berry",
    category: "spesial",
    seedPrice: 100,
    berrySellPrice: 80,
    berryBuyPrice: 250,
    healAmount: 0,
    growthMinutes: 15,
    description: "Max Berry Sian eksklusif untuk aktivasi Hyper (Mega + Fusion).",
    color: "#06B6D4",
    dualColor: "#3B82F6",
    summonOnly: true
  },
  {
    id: "magenmax",
    name: "Magenmax Berry",
    category: "spesial",
    seedPrice: 100,
    berrySellPrice: 80,
    berryBuyPrice: 250,
    healAmount: 0,
    growthMinutes: 15,
    description: "Max Berry Ungu untuk pemanggilan sekutu spesial.",
    color: "#8B5CF6",
    dualColor: "#EC4899",
    summonOnly: true
  },
  {
    id: "yellowmax",
    name: "Yellowmax Berry",
    category: "spesial",
    seedPrice: 100,
    berrySellPrice: 80,
    berryBuyPrice: 250,
    healAmount: 0,
    growthMinutes: 15,
    description: "Max Berry Kuning untuk pemanggilan sekutu legendaris.",
    color: "#EAB308",
    dualColor: "#F97316",
    summonOnly: true
  },
  {
    id: "blawhitemax",
    name: "Blawhitemax Berry",
    category: "spesial",
    seedPrice: 100,
    berrySellPrice: 80,
    berryBuyPrice: 250,
    healAmount: 0,
    growthMinutes: 15,
    description: "Max Berry Biru Putih untuk pemanggilan energi pamungkas.",
    color: "#38BDF8",
    dualColor: "#FFFFFF",
    summonOnly: true
  },
  {
    id: "es_abadi",
    name: "Berry Es Abadi",
    category: "musiman",
    preferredSeason: "salju",
    seedPrice: 50,
    berrySellPrice: 40,
    berryBuyPrice: 120,
    healAmount: 120,
    growthMinutes: 20,
    description: "Berry langka dari dataran es.",
    color: "#0284C7"
  },
  {
    id: "kristal_salju",
    name: "Berry Kristal Salju",
    category: "musiman",
    preferredSeason: "salju",
    seedPrice: 45,
    berrySellPrice: 35,
    berryBuyPrice: 100,
    healAmount: 100,
    growthMinutes: 18,
    description: "Berry berkilau kristal salju.",
    color: "#38BDF8"
  },
  {
    id: "leppa",
    name: "Leppa Berry",
    category: "alam",
    seedPrice: 25,
    berrySellPrice: 18,
    berryBuyPrice: 50,
    healAmount: 60,
    growthMinutes: 12,
    description: "Berry penyegar stamina.",
    color: "#EF4444"
  }
];
var BERRY_MAP = BERRIES.reduce((acc, b) => {
  acc[b.id] = b;
  return acc;
}, {});
var areasRecord = {
  area_0: {
    id: "area_0",
    code: "0",
    name: "Area 0 \xB7 Rumah & Kebun",
    subtitle: "Pusat Pertanian & Istirahat (Rekomendasi Lv. 30)",
    bgPath: "",
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    portals: [
      { id: "p_0_to_1", x: 1193, y: 73, radius: 48, targetArea: "area_1", targetX: 1193, targetY: 1160, label: "Area 1 \xB7 Kota Pallet", directionHint: "Utara" },
      { id: "p_0_to_3", x: 1193, y: 1279, radius: 48, targetArea: "area_3", targetX: 1193, targetY: 190, label: "Area 3 \xB7 Pantai Tropis", directionHint: "Selatan" },
      { id: "p_0_to_2a", x: 2320, y: 1108, radius: 48, targetArea: "area_2a", targetX: 190, targetY: 678, label: "Area 2A \xB7 Hutan Lebat", directionHint: "Timur" }
    ],
    signposts: [
      { id: "sp_0_1", x: 1526, y: 405, title: "Rumah & Kebun Pelatih", subtitle: "Istirahat & rawat kebun 40 petak (8\xD75)" }
    ],
    roadMarkings: [],
    spawns: [
      { spawnId: "sp_0_pika", speciesId: "pikachu", level: 30, patrolSpeed: 45, waypoints: [{ x: 650, y: 700 }, { x: 850, y: 700 }, { x: 850, y: 820 }, { x: 650, y: 820 }] },
      { spawnId: "sp_0_meow", speciesId: "meowth", level: 30, patrolSpeed: 48, waypoints: [{ x: 1400, y: 650 }, { x: 1650, y: 650 }, { x: 1650, y: 780 }, { x: 1400, y: 780 }] },
      { spawnId: "sp_0_mew", speciesId: "mew", level: 30, patrolSpeed: 48, waypoints: [{ x: 300, y: 750 }, { x: 490, y: 750 }, { x: 490, y: 940 }, { x: 300, y: 940 }] },
      { spawnId: "sp_0_tera", speciesId: "terapagos", level: 30, patrolSpeed: 42, waypoints: [{ x: 840, y: 890 }, { x: 1050, y: 890 }, { x: 1050, y: 1060 }, { x: 840, y: 1060 }] },
      { spawnId: "sp_0_eevee", speciesId: "eevee", level: 30, patrolSpeed: 45, waypoints: [{ x: 500, y: 500 }, { x: 700, y: 500 }, { x: 700, y: 620 }, { x: 500, y: 620 }] },
      { spawnId: "sp_0_jiggly", speciesId: "jigglypuff", level: 30, patrolSpeed: 44, waypoints: [{ x: 1e3, y: 500 }, { x: 1200, y: 500 }, { x: 1200, y: 620 }, { x: 1e3, y: 620 }] },
      { spawnId: "sp_0_ditto", speciesId: "ditto", level: 30, patrolSpeed: 46, waypoints: [{ x: 1700, y: 500 }, { x: 1900, y: 500 }, { x: 1900, y: 620 }, { x: 1700, y: 620 }] },
      { spawnId: "sp_0_psyduck", speciesId: "psyduck", level: 30, patrolSpeed: 45, waypoints: [{ x: 300, y: 500 }, { x: 450, y: 500 }, { x: 450, y: 620 }, { x: 300, y: 620 }] },
      { spawnId: "sp_0_umbreon", speciesId: "umbreon", level: 30, patrolSpeed: 48, waypoints: [{ x: 1350, y: 880 }, { x: 1580, y: 880 }, { x: 1580, y: 1020 }, { x: 1350, y: 1020 }] },
      { spawnId: "sp_0_mimikyu", speciesId: "mimikyu", level: 30, patrolSpeed: 50, waypoints: [{ x: 1750, y: 800 }, { x: 1980, y: 800 }, { x: 1980, y: 940 }, { x: 1750, y: 940 }] }
    ],
    forageNodes: [
      { id: "fn_0_1", areaId: "area_0", x: 2212, y: 315, berryId: "sitrus", respawnMinutes: 10 },
      { id: "fn_0_2", areaId: "area_0", x: 1900, y: 600, berryId: "oran", respawnMinutes: 8 }
    ]
  },
  area_1: {
    id: "area_1",
    code: "1",
    name: "Area 1 \xB7 Kota Pallet",
    subtitle: "Kota Asal Pelatih (Rekomendasi Lv. 30\u201340)",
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
      { spawnId: "sp_1_celebi", speciesId: "celebi", level: 30, patrolSpeed: 48, waypoints: [{ x: 500, y: 750 }, { x: 720, y: 750 }, { x: 720, y: 880 }, { x: 500, y: 880 }] },
      { spawnId: "sp_1_victini", speciesId: "victini", level: 40, patrolSpeed: 48, waypoints: [{ x: 1400, y: 750 }, { x: 1620, y: 750 }, { x: 1620, y: 880 }, { x: 1400, y: 880 }] },
      { spawnId: "sp_1_manaphy", speciesId: "manaphy", level: 40, patrolSpeed: 46, waypoints: [{ x: 600, y: 950 }, { x: 820, y: 950 }, { x: 820, y: 1080 }, { x: 600, y: 1080 }] },
      { spawnId: "sp_1_venu", speciesId: "venusaur", level: 40, patrolSpeed: 40, waypoints: [{ x: 1500, y: 950 }, { x: 1720, y: 950 }, { x: 1720, y: 1080 }, { x: 1500, y: 1080 }] },
      { spawnId: "sp_1_chari", speciesId: "charizard", level: 40, patrolSpeed: 52, waypoints: [{ x: 700, y: 350 }, { x: 920, y: 350 }, { x: 920, y: 460 }, { x: 700, y: 460 }] },
      { spawnId: "sp_1_blast", speciesId: "blastoise", level: 40, patrolSpeed: 44, waypoints: [{ x: 1350, y: 115 }, { x: 1580, y: 115 }, { x: 1580, y: 195 }, { x: 1350, y: 195 }] }
    ],
    forageNodes: [
      { id: "fn_1_1", areaId: "area_1", x: 600, y: 350, berryId: "sitrus", respawnMinutes: 10 },
      { id: "fn_1_2", areaId: "area_1", x: 1898, y: 205, berryId: "leppa", respawnMinutes: 12 }
    ]
  },
  area_1b: {
    id: "area_1b",
    code: "1B",
    name: "Area 1B \xB7 Jalur Perbukitan",
    subtitle: "Jalur Pendakian (Rekomendasi Lv. 40)",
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
      { spawnId: "sp_1b_garde", speciesId: "gardevoir", level: 40, patrolSpeed: 48, waypoints: [{ x: 550, y: 700 }, { x: 800, y: 700 }, { x: 800, y: 850 }, { x: 550, y: 850 }] },
      { spawnId: "sp_1b_gall", speciesId: "gallade", level: 40, patrolSpeed: 50, waypoints: [{ x: 1450, y: 700 }, { x: 1700, y: 700 }, { x: 1700, y: 850 }, { x: 1450, y: 850 }] },
      { spawnId: "sp_1b_silv", speciesId: "silvally", level: 50, patrolSpeed: 46, waypoints: [{ x: 600, y: 900 }, { x: 850, y: 900 }, { x: 850, y: 1050 }, { x: 600, y: 1050 }] },
      { spawnId: "sp_1b_steel", speciesId: "steelix", level: 40, patrolSpeed: 38, waypoints: [{ x: 1400, y: 900 }, { x: 1650, y: 900 }, { x: 1650, y: 1050 }, { x: 1400, y: 1050 }] },
      { spawnId: "sp_1b_star", speciesId: "starmie", level: 40, patrolSpeed: 52, waypoints: [{ x: 950, y: 400 }, { x: 1200, y: 400 }, { x: 1200, y: 520 }, { x: 950, y: 520 }] }
    ],
    forageNodes: [
      { id: "fn_1b_1", areaId: "area_1b", x: 642, y: 516, berryId: "rawst", respawnMinutes: 10 },
      { id: "fn_1b_2", areaId: "area_1b", x: 1700, y: 750, berryId: "leppa", respawnMinutes: 12 }
    ]
  },
  area_1c: {
    id: "area_1c",
    code: "1C",
    name: "Area 1C \xB7 Kota & Perbukitan Batu",
    subtitle: "Perkotaan Atas & Perbukitan Bebatuan Bawah (Zona Aman)",
    bgPath: "",
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT * 2,
    portals: [
      { id: "p_1c_to_1b", x: 75, y: 665, radius: 48, targetArea: "area_1b", targetX: 2210, targetY: 665, label: "Area 1B \xB7 Jalur Perbukitan", directionHint: "Barat" }
    ],
    signposts: [
      { id: "sp_1c_1", x: 320, y: 540, title: "Distrik Timur Area 1C", subtitle: "Zona aman tanpa Pok\xE9mon liar \xB7 Kota Utara & Bukit Selatan" },
      { id: "sp_1c_2", x: 1326, y: 1318, title: "Gerbang Perbukitan Bebatuan", subtitle: "Jalur selatan menuju lembah bukit batu & hutan lebat" }
    ],
    roadMarkings: [],
    spawns: [],
    forageNodes: []
  },
  area_2a: {
    id: "area_2a",
    code: "2A",
    name: "Area 2A \xB7 Hutan Lebat",
    subtitle: "Habitat Hijau (Rekomendasi Lv. 50)",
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
      { spawnId: "sp_2a_raikou", speciesId: "raikou", level: 50, patrolSpeed: 52, waypoints: [{ x: 500, y: 650 }, { x: 750, y: 650 }, { x: 750, y: 800 }, { x: 500, y: 800 }] },
      { spawnId: "sp_2a_entei", speciesId: "entei", level: 50, patrolSpeed: 50, waypoints: [{ x: 1500, y: 650 }, { x: 1750, y: 650 }, { x: 1750, y: 800 }, { x: 1500, y: 800 }] },
      { spawnId: "sp_2a_suicune", speciesId: "suicune", level: 50, patrolSpeed: 48, waypoints: [{ x: 600, y: 880 }, { x: 850, y: 880 }, { x: 850, y: 1020 }, { x: 600, y: 1020 }] },
      { spawnId: "sp_2a_latias", speciesId: "latias", level: 50, patrolSpeed: 54, waypoints: [{ x: 1400, y: 880 }, { x: 1650, y: 880 }, { x: 1650, y: 1020 }, { x: 1400, y: 1020 }] },
      { spawnId: "sp_2a_latios", speciesId: "latios", level: 50, patrolSpeed: 54, waypoints: [{ x: 850, y: 380 }, { x: 1100, y: 380 }, { x: 1100, y: 500 }, { x: 850, y: 500 }] },
      { spawnId: "sp_2a_zygarde", speciesId: "zygarde", level: 50, patrolSpeed: 48, waypoints: [{ x: 1250, y: 380 }, { x: 1500, y: 380 }, { x: 1500, y: 500 }, { x: 1250, y: 500 }] }
    ],
    forageNodes: [
      { id: "fn_2a_1", areaId: "area_2a", x: 700, y: 400, berryId: "sitrus", respawnMinutes: 10 },
      { id: "fn_2a_2", areaId: "area_2a", x: 1650, y: 850, berryId: "rawst", respawnMinutes: 10 }
    ]
  },
  area_2b: {
    id: "area_2b",
    code: "2B",
    name: "Area 2B \xB7 Rimba Timur",
    subtitle: "Rimba Timur (Rekomendasi Lv. 50\u201360)",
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
      { spawnId: "sp_2b_suic", speciesId: "suicune", level: 50, patrolSpeed: 48, waypoints: [{ x: 600, y: 880 }, { x: 850, y: 880 }, { x: 850, y: 1020 }, { x: 600, y: 1020 }] },
      { spawnId: "sp_2b_raik", speciesId: "raikou", level: 50, patrolSpeed: 52, waypoints: [{ x: 500, y: 650 }, { x: 750, y: 650 }, { x: 750, y: 800 }, { x: 500, y: 800 }] },
      { spawnId: "sp_2b_latias", speciesId: "latias", level: 50, patrolSpeed: 54, waypoints: [{ x: 1400, y: 880 }, { x: 1650, y: 880 }, { x: 1650, y: 1020 }, { x: 1400, y: 1020 }] },
      { spawnId: "sp_2b_latios", speciesId: "latios", level: 50, patrolSpeed: 54, waypoints: [{ x: 850, y: 380 }, { x: 1100, y: 380 }, { x: 1100, y: 500 }, { x: 850, y: 500 }] },
      { spawnId: "sp_2b_zygarde", speciesId: "zygarde", level: 60, patrolSpeed: 48, waypoints: [{ x: 1250, y: 380 }, { x: 1500, y: 380 }, { x: 1500, y: 500 }, { x: 1250, y: 500 }] }
    ],
    forageNodes: [
      { id: "fn_2b_1", areaId: "area_2b", x: 700, y: 400, berryId: "rawst", respawnMinutes: 10 },
      { id: "fn_2b_2", areaId: "area_2b", x: 1650, y: 850, berryId: "leppa", respawnMinutes: 12 }
    ]
  },
  area_2c: {
    id: "area_2c",
    code: "2C",
    name: "Area 2C \xB7 Lereng Volkanik",
    subtitle: "Kaki Gunung Api (Rekomendasi Lv. 50\u201360)",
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
      { spawnId: "sp_2c_entei", speciesId: "entei", level: 50, patrolSpeed: 50, waypoints: [{ x: 500, y: 650 }, { x: 750, y: 650 }, { x: 750, y: 800 }, { x: 500, y: 800 }] },
      { spawnId: "sp_2c_zap", speciesId: "zapdos", level: 60, patrolSpeed: 52, waypoints: [{ x: 1500, y: 650 }, { x: 1750, y: 650 }, { x: 1750, y: 800 }, { x: 1500, y: 800 }] },
      { spawnId: "sp_2c_molt", speciesId: "moltres", level: 60, patrolSpeed: 50, waypoints: [{ x: 650, y: 880 }, { x: 900, y: 880 }, { x: 900, y: 1020 }, { x: 650, y: 1020 }] },
      { spawnId: "sp_2c_zyg", speciesId: "zygarde", level: 60, patrolSpeed: 48, waypoints: [{ x: 1400, y: 880 }, { x: 1650, y: 880 }, { x: 1650, y: 1020 }, { x: 1400, y: 1020 }] }
    ],
    forageNodes: [
      { id: "fn_2c_1", areaId: "area_2c", x: 800, y: 500, berryId: "leppa", respawnMinutes: 12 },
      { id: "fn_2c_2", areaId: "area_2c", x: 1600, y: 800, berryId: "sitrus", respawnMinutes: 12 }
    ]
  },
  area_2d: {
    id: "area_2d",
    code: "2D",
    name: "Area 2D \xB7 Dataran Tinggi Volkanik",
    subtitle: "Kawasan Magma (Rekomendasi Lv. 60)",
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
      { spawnId: "sp_2d_arti", speciesId: "articuno", level: 60, patrolSpeed: 50, waypoints: [{ x: 500, y: 650 }, { x: 750, y: 650 }, { x: 750, y: 800 }, { x: 500, y: 800 }] },
      { spawnId: "sp_2d_zap", speciesId: "zapdos", level: 60, patrolSpeed: 52, waypoints: [{ x: 1500, y: 650 }, { x: 1750, y: 650 }, { x: 1750, y: 800 }, { x: 1500, y: 800 }] },
      { spawnId: "sp_2d_molt", speciesId: "moltres", level: 60, patrolSpeed: 50, waypoints: [{ x: 650, y: 880 }, { x: 900, y: 880 }, { x: 900, y: 1020 }, { x: 650, y: 1020 }] }
    ],
    forageNodes: [
      { id: "fn_2d_1", areaId: "area_2d", x: 800, y: 500, berryId: "leppa", respawnMinutes: 12 },
      { id: "fn_2d_2", areaId: "area_2d", x: 1600, y: 800, berryId: "es_abadi", respawnMinutes: 15 }
    ]
  },
  area_3: {
    id: "area_3",
    code: "3",
    name: "Area 3 \xB7 Pantai Tropis",
    subtitle: "Pesisir Samudera (Rekomendasi Lv. 60\u201380)",
    bgPath: "",
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    portals: [
      { id: "p_3_to_0", x: 1193, y: 73, radius: 48, targetArea: "area_0", targetX: 1193, targetY: 1160, label: "Area 0 \xB7 Rumah & Kebun", directionHint: "Utara" },
      { id: "p_3_to_3b", x: 2320, y: 672, radius: 48, targetArea: "area_3b", targetX: 195, targetY: 672, label: "Area 3B \xB7 Pesisir Palung Dimensi", directionHint: "Timur" }
    ],
    signposts: [
      { id: "sp_3_1", x: 670, y: 605, title: "Poke Training Center", subtitle: "Pusat latihan EXP Pantai Tropis" }
    ],
    roadMarkings: [],
    spawns: [
      { spawnId: "sp_3_kyogre", speciesId: "kyogre", level: 60, patrolSpeed: 46, waypoints: [{ x: 500, y: 650 }, { x: 750, y: 650 }, { x: 750, y: 800 }, { x: 500, y: 800 }] },
      { spawnId: "sp_3_groudon", speciesId: "groudon", level: 60, patrolSpeed: 44, waypoints: [{ x: 1500, y: 650 }, { x: 1750, y: 650 }, { x: 1750, y: 800 }, { x: 1500, y: 800 }] },
      { spawnId: "sp_3_goli", speciesId: "golisopod", level: 50, patrolSpeed: 46, waypoints: [{ x: 800, y: 400 }, { x: 1050, y: 400 }, { x: 1050, y: 520 }, { x: 800, y: 520 }] },
      { spawnId: "sp_3_ray", speciesId: "rayquaza", level: 70, patrolSpeed: 54, waypoints: [{ x: 1300, y: 400 }, { x: 1550, y: 400 }, { x: 1550, y: 520 }, { x: 1300, y: 520 }] },
      { spawnId: "sp_3_lugia", speciesId: "lugia", level: 80, patrolSpeed: 50, waypoints: [{ x: 600, y: 900 }, { x: 850, y: 900 }, { x: 850, y: 1050 }, { x: 600, y: 1050 }] },
      { spawnId: "sp_3_hooh", speciesId: "ho_oh", level: 80, patrolSpeed: 50, waypoints: [{ x: 1450, y: 900 }, { x: 1700, y: 900 }, { x: 1700, y: 1050 }, { x: 1450, y: 1050 }] }
    ],
    forageNodes: [
      { id: "fn_3_1", areaId: "area_3", x: 750, y: 600, berryId: "oran", respawnMinutes: 8 },
      { id: "fn_3_2", areaId: "area_3", x: 1700, y: 650, berryId: "cyanmax", respawnMinutes: 15 }
    ]
  },
  area_3b: {
    id: "area_3b",
    code: "3B",
    name: "Area 3B \xB7 Pesisir Palung Dimensi",
    subtitle: "Samudera Biru Tua & Lubang Dimensi (Rekomendasi Lv. 70)",
    bgPath: "",
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    portals: [
      { id: "p_3b_to_3", x: 75, y: 672, radius: 48, targetArea: "area_3", targetX: 2200, targetY: 672, label: "Area 3 \xB7 Pantai Tropis", directionHint: "Barat" }
    ],
    signposts: [],
    roadMarkings: [],
    spawns: [
      { spawnId: "sp_3b_nihi", speciesId: "nihilego", level: 50, patrolSpeed: 48, waypoints: [{ x: 520, y: 800 }, { x: 820, y: 800 }, { x: 820, y: 950 }, { x: 520, y: 950 }] },
      { spawnId: "sp_3b_dialga", speciesId: "dialga", level: 70, patrolSpeed: 45, waypoints: [{ x: 260, y: 320 }, { x: 460, y: 320 }, { x: 460, y: 480 }, { x: 260, y: 480 }] },
      { spawnId: "sp_3b_palkia", speciesId: "palkia", level: 70, patrolSpeed: 48, waypoints: [{ x: 260, y: 850 }, { x: 460, y: 850 }, { x: 460, y: 1e3 }, { x: 260, y: 1e3 }] },
      { spawnId: "sp_3b_gira", speciesId: "giratina", level: 70, patrolSpeed: 46, waypoints: [{ x: 860, y: 860 }, { x: 1060, y: 860 }, { x: 1060, y: 1020 }, { x: 860, y: 1020 }] },
      { spawnId: "sp_3b_mirai", speciesId: "miraidon", level: 60, patrolSpeed: 52, waypoints: [{ x: 1620, y: 560 }, { x: 1840, y: 560 }, { x: 1840, y: 760 }, { x: 1620, y: 760 }] }
    ],
    forageNodes: [
      { id: "fn_3b_1", areaId: "area_3b", x: 850, y: 550, berryId: "kristal_salju", respawnMinutes: 15 },
      { id: "fn_3b_2", areaId: "area_3b", x: 1650, y: 750, berryId: "es_abadi", respawnMinutes: 15 }
    ]
  },
  area_4a: {
    id: "area_4a",
    code: "4A",
    name: "Area 4A \xB7 Jalan Raya Barat I",
    subtitle: "Jalur Jalan Aspal Lurus Berpaving (Zona Aman)",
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
    spawns: [],
    forageNodes: []
  },
  area_4b: {
    id: "area_4b",
    code: "4B",
    name: "Area 4B \xB7 Jalan Raya Barat II",
    subtitle: "Jalur Jalan Aspal Menuju Markas Tim Rocket (Zona Aman)",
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
    spawns: [],
    forageNodes: []
  },
  area_4c: {
    id: "area_4c",
    code: "4C",
    name: "Area 4C \xB7 Markas Tim Rocket",
    subtitle: "Stadion Besar Markas Tim Rocket (Rekomendasi Lv. 70\u201380)",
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
      { spawnId: "sp_4c_arbok", speciesId: "arbok", level: 40, patrolSpeed: 46, waypoints: [{ x: 600, y: 650 }, { x: 800, y: 650 }, { x: 800, y: 780 }, { x: 600, y: 780 }] },
      { spawnId: "sp_4c_weez", speciesId: "weezing", level: 40, patrolSpeed: 44, waypoints: [{ x: 1550, y: 650 }, { x: 1750, y: 650 }, { x: 1750, y: 780 }, { x: 1550, y: 780 }] },
      { spawnId: "sp_4c_gene", speciesId: "genesect", level: 50, patrolSpeed: 54, uncatchable: true, waypoints: [{ x: 700, y: 890 }, { x: 950, y: 890 }, { x: 950, y: 1010 }, { x: 700, y: 1010 }] },
      { spawnId: "sp_4c_mewtwo", speciesId: "mewtwo", level: 80, patrolSpeed: 52, uncatchable: true, waypoints: [{ x: 1400, y: 890 }, { x: 1650, y: 890 }, { x: 1650, y: 1010 }, { x: 1400, y: 1010 }] },
      { spawnId: "sp_4c_snorlax", speciesId: "snorlax", level: 40, patrolSpeed: 40, waypoints: [{ x: 300, y: 380 }, { x: 500, y: 380 }, { x: 500, y: 500 }, { x: 300, y: 500 }] },
      { spawnId: "sp_4c_dragonite", speciesId: "dragonite", level: 40, patrolSpeed: 50, waypoints: [{ x: 760, y: 380 }, { x: 980, y: 380 }, { x: 980, y: 500 }, { x: 760, y: 500 }] },
      { spawnId: "sp_4c_lapras", speciesId: "lapras", level: 40, patrolSpeed: 42, waypoints: [{ x: 1250, y: 400 }, { x: 1450, y: 400 }, { x: 1450, y: 520 }, { x: 1250, y: 520 }] },
      { spawnId: "sp_4c_zoroark", speciesId: "zoroark", level: 40, patrolSpeed: 52, waypoints: [{ x: 450, y: 190 }, { x: 670, y: 190 }, { x: 670, y: 310 }, { x: 450, y: 310 }] },
      { spawnId: "sp_4c_blaziken", speciesId: "blaziken", level: 40, patrolSpeed: 50, waypoints: [{ x: 1050, y: 190 }, { x: 1270, y: 190 }, { x: 1270, y: 310 }, { x: 1050, y: 310 }] },
      { spawnId: "sp_4c_metagross", speciesId: "metagross", level: 50, patrolSpeed: 46, waypoints: [{ x: 1620, y: 190 }, { x: 1860, y: 190 }, { x: 1860, y: 310 }, { x: 1620, y: 310 }] },
      { spawnId: "sp_4c_greninja", speciesId: "greninja", level: 50, patrolSpeed: 54, waypoints: [{ x: 300, y: 1080 }, { x: 520, y: 1080 }, { x: 520, y: 1200 }, { x: 300, y: 1200 }] },
      { spawnId: "sp_4c_lucario", speciesId: "lucario", level: 50, patrolSpeed: 52, waypoints: [{ x: 700, y: 1080 }, { x: 920, y: 1080 }, { x: 920, y: 1200 }, { x: 700, y: 1200 }] },
      { spawnId: "sp_4c_gengar", speciesId: "gengar", level: 50, patrolSpeed: 50, waypoints: [{ x: 1420, y: 1080 }, { x: 1640, y: 1080 }, { x: 1640, y: 1200 }, { x: 1420, y: 1200 }] },
      { spawnId: "sp_4c_garchomp", speciesId: "garchomp", level: 50, patrolSpeed: 52, waypoints: [{ x: 1800, y: 1080 }, { x: 2020, y: 1080 }, { x: 2020, y: 1200 }, { x: 1800, y: 1200 }] }
    ],
    forageNodes: [
      { id: "fn_4c_1", areaId: "area_4c", x: 650, y: 450, berryId: "magenmax", respawnMinutes: 15 },
      { id: "fn_4c_2", areaId: "area_4c", x: 1750, y: 450, berryId: "cyanmax", respawnMinutes: 15 }
    ]
  },
  area_4d: {
    id: "area_4d",
    code: "4D",
    name: "Area 4D \xB7 Kawasan Aspal Luas",
    subtitle: "Kawasan Terbuka Beraspal, Rumput Liar & Bebatuan Kota (Zona Aman)",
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
    spawns: [],
    forageNodes: []
  }
};
var AREAS = Object.assign(Object.values(areasRecord), areasRecord);
var POKEMON_SPECIES = {
  pikachu: {
    id: "pikachu",
    dexNumber: 25,
    name: "Pikachu",
    types: ["Listrik"],
    spritePath: "/assets/aistudio/pikachu_759ceafd.png",
    spriteSize: 64,
    baseHp: 131,
    baseAtk: 62,
    baseDef: 52,
    baseSpd: 105,
    catchRate: 0.45,
    baseExpYield: 112,
    coinReward: 80,
    habitatArea: "area_0",
    recommendedLevel: 30,
    moves: [
      { id: "sengatan_cepat", name: "Sengatan Kilat", type: "Listrik", power: 58, accuracy: 100, description: "Percikan listrik cepat dari pipi merahnya." },
      { id: "petir_seratus", name: "Petir 100.000 Volt", type: "Listrik", power: 90, accuracy: 92, description: "Jurus andalan pelepasan listrik tegangan tinggi." }
    ],
    description: "Pok\xE9mon tikus listrik yang lincah dan populer."
  },
  meowth: {
    id: "meowth",
    dexNumber: 52,
    name: "Meowth",
    types: ["Normal"],
    spritePath: "/assets/aistudio/Mewth_893353ba.png",
    spriteSize: 64,
    baseHp: 135,
    baseAtk: 49,
    baseDef: 42,
    baseSpd: 102,
    catchRate: 0.5,
    baseExpYield: 98,
    coinReward: 120,
    habitatArea: "area_0",
    recommendedLevel: 30,
    moves: [
      { id: "cakaran_kilat", name: "Cakaran Cepat", type: "Normal", power: 54, accuracy: 100, description: "Sabetan cakar tajam berkecepatan tinggi." },
      { id: "hari_gajian", name: "Hari Gajian", type: "Normal", power: 68, accuracy: 98, description: "Lemparan koin emas khas Meowth ke arah lawan." }
    ],
    description: "Suka mengumpulkan koin berkilau di malam hari."
  },
  celebi: {
    id: "celebi",
    dexNumber: 251,
    name: "Celebi",
    types: ["Psikis", "Rumput"],
    spritePath: "/assets/aistudio/celebi_31384fd4.png",
    spriteSize: 64,
    baseHp: 182,
    baseAtk: 102,
    baseDef: 102,
    baseSpd: 98,
    catchRate: 0.35,
    baseExpYield: 140,
    coinReward: 150,
    habitatArea: "area_1",
    recommendedLevel: 30,
    moves: [
      { id: "daun_sihir", name: "Daun Sihir", type: "Rumput", power: 55, accuracy: 100, description: "Serangan daun berkilau yang selalu akurat." },
      { id: "sinar_waktu", name: "Sinar Waktu", type: "Psikis", power: 92, accuracy: 90, description: "Jurus pamungkas penjaga arus waktu." }
    ],
    description: "Penjaga hutan yang mampu menjelajah lintasan waktu."
  },
  victini: {
    id: "victini",
    dexNumber: 494,
    name: "Victini",
    types: ["Psikis", "Api"],
    spritePath: "/assets/aistudio/victini_67cbd0d9.png",
    spriteSize: 64,
    baseHp: 182,
    baseAtk: 102,
    baseDef: 102,
    baseSpd: 98,
    catchRate: 0.35,
    baseExpYield: 145,
    coinReward: 160,
    habitatArea: "area_1",
    recommendedLevel: 40,
    moves: [
      { id: "bara_kemenangan", name: "Bara Kemenangan", type: "Api", power: 58, accuracy: 100, description: "Percikan api cepat yang membakar lawan." },
      { id: "bom_api", name: "Bom Api V", type: "Api", power: 82, accuracy: 92, description: "Api berbentuk V yang meledak hebat." }
    ],
    description: "Konon membawa kemenangan mutlak bagi pelatihnya."
  },
  manaphy: {
    id: "manaphy",
    dexNumber: 490,
    name: "Manaphy",
    types: ["Air"],
    spritePath: "/assets/aistudio/Manaphy_6329b525.png",
    spriteSize: 64,
    baseHp: 182,
    baseAtk: 102,
    baseDef: 102,
    baseSpd: 98,
    catchRate: 0.35,
    baseExpYield: 140,
    coinReward: 150,
    habitatArea: "area_1",
    recommendedLevel: 40,
    moves: [
      { id: "pulsasi_air", name: "Pulsasi Air", type: "Air", power: 60, accuracy: 100, description: "Cincin air bertekanan menuju target." },
      { id: "ombak_hati", name: "Ombak Hati", type: "Air", power: 84, accuracy: 92, description: "Pasang surut samudra yang menyapu arena." }
    ],
    description: "Pangeran samudra yang terlahir di dasar laut dingin."
  },
  venusaur: {
    id: "venusaur",
    dexNumber: 3,
    name: "Venusaur",
    types: ["Rumput", "Racun"],
    spritePath: "/assets/aistudio/venusaur_106d0040.png",
    spriteSize: 72,
    baseHp: 184,
    baseAtk: 112,
    baseDef: 108,
    baseSpd: 94,
    catchRate: 0.3,
    baseExpYield: 200,
    coinReward: 200,
    habitatArea: "area_1",
    recommendedLevel: 40,
    moves: [
      { id: "daun_silet", name: "Daun Silet", type: "Rumput", power: 65, accuracy: 98, description: "Lemparan daun tajam berkecepatan tinggi." },
      { id: "bom_lumpur_v", name: "Bom Lumpur", type: "Racun", power: 86, accuracy: 95, description: "Tembakan lumpur beracun pekat ke arah target." }
    ],
    description: "Bunga besar di punggungnya menyerap energi matahari."
  },
  charizard: {
    id: "charizard",
    dexNumber: 6,
    name: "Charizard",
    types: ["Api", "Terbang"],
    spritePath: "/assets/aistudio/charizard_b6d5b8ee.png",
    spriteSize: 72,
    baseHp: 179,
    baseAtk: 117,
    baseDef: 93,
    baseSpd: 114,
    catchRate: 0.3,
    baseExpYield: 240,
    coinReward: 250,
    habitatArea: "area_1",
    recommendedLevel: 40,
    moves: [
      { id: "semprotan_api", name: "Semburan Api", type: "Api", power: 88, accuracy: 95, description: "Lidah api panas yang menyelimuti lawan." },
      { id: "ledakan_api", name: "Ledakan Api", type: "Api", power: 104, accuracy: 88, description: "Api berbentuk bintang raksasa berdaya hancur tinggi." }
    ],
    description: "Menyemburkan api yang sanggup melelehkan batu karang."
  },
  blastoise: {
    id: "blastoise",
    dexNumber: 9,
    name: "Blastoise",
    types: ["Air"],
    spritePath: "/assets/aistudio/blastoise_764045ff.png",
    spriteSize: 72,
    baseHp: 185,
    baseAtk: 101,
    baseDef: 123,
    baseSpd: 93,
    catchRate: 0.3,
    baseExpYield: 210,
    coinReward: 220,
    habitatArea: "area_1",
    recommendedLevel: 40,
    moves: [
      { id: "pulsasi_air_b", name: "Pulsasi Air", type: "Air", power: 68, accuracy: 100, description: "Cincin air bertekanan dari meriam cangkang." },
      { id: "meriam_hidro", name: "Hidro Pompa", type: "Air", power: 102, accuracy: 88, description: "Semprotan air raksasa dari kedua meriam punggung." }
    ],
    description: "Meriam air di tempurungnya menembakkan peluru air bertekanan tinggi."
  },
  gardevoir: {
    id: "gardevoir",
    dexNumber: 282,
    name: "Gardevoir",
    types: ["Psikis", "Normal"],
    spritePath: "/assets/aistudio/gardevoir_a9540ba0.png",
    spriteSize: 68,
    baseHp: 169,
    baseAtk: 127,
    baseDef: 104,
    baseSpd: 93,
    catchRate: 0.28,
    baseExpYield: 233,
    coinReward: 240,
    habitatArea: "area_1b",
    recommendedLevel: 40,
    moves: [
      { id: "psikokinesis_g", name: "Psikokinesis", type: "Psikis", power: 90, accuracy: 100, description: "Gelombang kekuatan pikiran dahsyat yang menghantam lawan." },
      { id: "kilau_bulan", name: "Kilau Bulan", type: "Normal", power: 85, accuracy: 100, description: "Pancaran cahaya magis yang mempesona." }
    ],
    description: "Akan mempertaruhkan nyawanya demi melindungi pelatih yang dipercayainya."
  },
  gallade: {
    id: "gallade",
    dexNumber: 475,
    name: "Gallade",
    types: ["Psikis", "Baja"],
    spritePath: "/assets/aistudio/gallade_520dff2f.png",
    spriteSize: 68,
    baseHp: 169,
    baseAtk: 127,
    baseDef: 104,
    baseSpd: 93,
    catchRate: 0.28,
    baseExpYield: 233,
    coinReward: 240,
    habitatArea: "area_1b",
    recommendedLevel: 40,
    moves: [
      { id: "tebasan_baja", name: "Bilah Pedang Baja", type: "Baja", power: 90, accuracy: 95, description: "Tebasan siku berkilat baja yang membelah pertahanan musuh." },
      { id: "pisau_psikis", name: "Pisau Psikis", type: "Psikis", power: 85, accuracy: 100, description: "Tebasan bilah energi pikiran yang menusuk telak." }
    ],
    description: "Ahli pedang yang mengayunkan siku bilahnya bagai pedang katana."
  },
  silvally: {
    id: "silvally",
    dexNumber: 773,
    name: "Silvally",
    types: ["Normal", "Baja"],
    spritePath: "/assets/aistudio/silvally_750e0c1c.png",
    spriteSize: 72,
    baseHp: 200,
    baseAtk: 110,
    baseDef: 110,
    baseSpd: 110,
    catchRate: 0.25,
    baseExpYield: 240,
    coinReward: 250,
    habitatArea: "area_1b",
    recommendedLevel: 40,
    moves: [
      { id: "multi_serang", name: "Multi Serang", type: "Normal", power: 92, accuracy: 95, description: "Jurus khas penyesuaian sistem RKS." },
      { id: "taring_logam", name: "Taring Logam", type: "Baja", power: 74, accuracy: 95, description: "Gigitan penuh kekuatan baja." }
    ],
    description: "Diciptakan untuk menandingi kekuatan Pok\xE9mon legendaris kuno."
  },
  steelix: {
    id: "steelix",
    dexNumber: 208,
    name: "Steelix",
    types: ["Baja", "Tanah"],
    spritePath: "/assets/aistudio/steelix_cd82cb87.png",
    spriteSize: 76,
    baseHp: 185,
    baseAtk: 98,
    baseDef: 167,
    baseSpd: 38,
    catchRate: 0.3,
    baseExpYield: 185,
    coinReward: 190,
    habitatArea: "area_1b",
    recommendedLevel: 40,
    moves: [
      { id: "ekor_besi_s", name: "Ekor Besi", type: "Baja", power: 86, accuracy: 90, description: "Hantaman ekor logam berat penuh tenaga." },
      { id: "guncangan_tanah", name: "Gempa Bumi", type: "Tanah", power: 92, accuracy: 95, description: "Guncangan keras yang meretakkan tanah sekitar." }
    ],
    description: "Tubuhnya yang mengeras akibat tekanan bumi lebih keras dari intan."
  },
  starmie: {
    id: "starmie",
    dexNumber: 121,
    name: "Starmie",
    types: ["Air", "Psikis"],
    spritePath: "/assets/aistudio/starmie_4e9cebb6.png",
    spriteSize: 64,
    baseHp: 159,
    baseAtk: 107,
    baseDef: 97,
    baseSpd: 131,
    catchRate: 0.35,
    baseExpYield: 180,
    coinReward: 175,
    habitatArea: "area_1b",
    recommendedLevel: 40,
    moves: [
      { id: "selancar_air", name: "Ombak Bintang", type: "Air", power: 82, accuracy: 96, description: "Terjangan gelombang air berkecepatan tinggi." },
      { id: "psikokinesis_s", name: "Psikokinesis", type: "Psikis", power: 86, accuracy: 95, description: "Pancaran energi psikis dari inti permata merah." }
    ],
    description: "Inti di tengah tubuhnya bersinar dalam tujuh warna pelangi."
  },
  raikou: {
    id: "raikou",
    dexNumber: 243,
    name: "Raikou",
    types: ["Listrik"],
    spritePath: "/assets/aistudio/raikou_3d7d4b16.png",
    spriteSize: 72,
    baseHp: 191,
    baseAtk: 120,
    baseDef: 98,
    baseSpd: 129,
    catchRate: 0.2,
    baseExpYield: 260,
    coinReward: 280,
    habitatArea: "area_2a",
    recommendedLevel: 50,
    moves: [
      { id: "taring_guntur", name: "Taring Guntur", type: "Listrik", power: 78, accuracy: 95, description: "Gigitan bermuatan listrik tinggi." },
      { id: "petir_badai", name: "Petir Badai", type: "Listrik", power: 98, accuracy: 88, description: "Sambaran halilintar dari awan punggung." }
    ],
    description: "Mewujudkan kecepatan kilat dan auman guntur yang mengguncang bumi."
  },
  entei: {
    id: "entei",
    dexNumber: 244,
    name: "Entei",
    types: ["Api"],
    spritePath: "/assets/aistudio/entei_b5e6bdd7.png",
    spriteSize: 72,
    baseHp: 218,
    baseAtk: 121,
    baseDef: 89,
    baseSpd: 111,
    catchRate: 0.2,
    baseExpYield: 260,
    coinReward: 280,
    habitatArea: "area_2a",
    recommendedLevel: 50,
    moves: [
      { id: "taring_api", name: "Taring Api", type: "Api", power: 68, accuracy: 96, description: "Gigitan panas membara." },
      { id: "erupsi_suci", name: "Api Suci", type: "Api", power: 94, accuracy: 92, description: "Semburan api mistis berkekuatan besar." }
    ],
    description: "Konon terlahir dari letusan gunung berapi yang dahsyat."
  },
  suicune: {
    id: "suicune",
    dexNumber: 245,
    name: "Suicune",
    types: ["Air"],
    spritePath: "/assets/aistudio/suicune_e72657f3.png",
    spriteSize: 72,
    baseHp: 206,
    baseAtk: 100,
    baseDef: 133,
    baseSpd: 99,
    catchRate: 0.2,
    baseExpYield: 260,
    coinReward: 280,
    habitatArea: "area_2a",
    recommendedLevel: 50,
    moves: [
      { id: "pancaran_aurora", name: "Pancaran Aurora", type: "Es", power: 70, accuracy: 98, description: "Sinar pelangi dingin kutub utara." },
      { id: "hidro_pompa", name: "Hidro Pompa", type: "Air", power: 100, accuracy: 86, description: "Arus raksasa yang menerjang lawan." }
    ],
    description: "Dapat memurnikan air kotor seketika saat menjejakkan kakinya."
  },
  latias: {
    id: "latias",
    dexNumber: 380,
    name: "Latias",
    types: ["Naga", "Psikis"],
    spritePath: "/assets/aistudio/latias_2c184ea3.png",
    spriteSize: 68,
    baseHp: 182,
    baseAtk: 118,
    baseDef: 126,
    baseSpd: 126,
    catchRate: 0.18,
    baseExpYield: 270,
    coinReward: 300,
    habitatArea: "area_2a",
    recommendedLevel: 50,
    moves: [
      { id: "bola_kabut", name: "Bola Kabut", type: "Psikis", power: 84, accuracy: 95, description: "Jurus khas gelombang kabut psikis." },
      { id: "pulsasi_naga", name: "Pulsasi Naga", type: "Naga", power: 92, accuracy: 92, description: "Gelombang kejut naga berintensitas tinggi." }
    ],
    description: "Sangat cerdas dan peka terhadap perasaan manusia."
  },
  latios: {
    id: "latios",
    dexNumber: 381,
    name: "Latios",
    types: ["Naga", "Psikis"],
    spritePath: "/assets/aistudio/latios_36410fb3.png",
    spriteSize: 68,
    baseHp: 181,
    baseAtk: 137,
    baseDef: 108,
    baseSpd: 125,
    catchRate: 0.18,
    baseExpYield: 270,
    coinReward: 300,
    habitatArea: "area_2a",
    recommendedLevel: 50,
    moves: [
      { id: "kilau_pembersih", name: "Kilau Pembersih", type: "Psikis", power: 86, accuracy: 95, description: "Jurus khas pancaran cahaya fokus." },
      { id: "meteor_naga", name: "Meteor Naga", type: "Naga", power: 104, accuracy: 88, description: "Hujan meteor energi naga dari langit." }
    ],
    description: "Mampu melipat sayapnya dan terbang lebih cepat dari jet tempur."
  },
  zygarde: {
    id: "zygarde",
    dexNumber: 718,
    name: "Zygarde",
    types: ["Tanah", "Naga"],
    spritePath: "/assets/aistudio/zygarde_1921a4fe.png",
    spriteSize: 72,
    baseHp: 213,
    baseAtk: 108,
    baseDef: 123,
    baseSpd: 108,
    catchRate: 0.18,
    baseExpYield: 280,
    coinReward: 320,
    habitatArea: "area_2a",
    recommendedLevel: 50,
    moves: [
      { id: "gelombang_tanah", name: "Gelombang Tanah Inti", type: "Tanah", power: 90, accuracy: 100, description: "Getaran gelombang tanah yang meretakkan pijakan musuh." },
      { id: "seribu_gelombang", name: "Seribu Gelombang", type: "Tanah", power: 90, accuracy: 100, description: "Gelombang geologis sel bumi yang mengunci pergerakan musuh." }
    ],
    description: "Menjaga keseimbangan ekosistem dan mengawasi kedamaian alam."
  },
  articuno: {
    id: "articuno",
    dexNumber: 144,
    name: "Articuno",
    types: ["Es", "Terbang"],
    spritePath: "/assets/aistudio/articuno_d85d2a2d.png",
    spriteSize: 72,
    baseHp: 196,
    baseAtk: 109,
    baseDef: 133,
    baseSpd: 100,
    catchRate: 0.16,
    baseExpYield: 275,
    coinReward: 320,
    habitatArea: "area_2d",
    recommendedLevel: 60,
    moves: [
      { id: "sinar_es", name: "Sinar Es", type: "Es", power: 88, accuracy: 95, description: "Pancaran sinar pembeku." },
      { id: "badai_salju", name: "Badai Salju", type: "Es", power: 104, accuracy: 85, description: "Pusaran salju membekukan seluruh arena." }
    ],
    description: "Burung legendaris yang mengepakkan sayap pembeku udara."
  },
  zapdos: {
    id: "zapdos",
    dexNumber: 145,
    name: "Zapdos",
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
    recommendedLevel: 60,
    moves: [
      { id: "halilintar", name: "Halilintar", type: "Listrik", power: 88, accuracy: 95, description: "Sengatan listrik kuat dari sayap runcing." },
      { id: "badai_guntur", name: "Badai Guntur", type: "Listrik", power: 106, accuracy: 86, description: "Sambaran petir langit raksasa." }
    ],
    description: "Burung petir legendaris yang terbang di tengah badai petir."
  },
  moltres: {
    id: "moltres",
    dexNumber: 146,
    name: "Moltres",
    types: ["Api", "Terbang"],
    spritePath: "/assets/aistudio/moltress_f4d46f40.png",
    spriteSize: 72,
    baseHp: 194,
    baseAtk: 138,
    baseDef: 101,
    baseSpd: 104,
    catchRate: 0.16,
    baseExpYield: 275,
    coinReward: 320,
    habitatArea: "area_2d",
    recommendedLevel: 60,
    moves: [
      { id: "sayap_api", name: "Sayap Api", type: "Api", power: 76, accuracy: 96, description: "Kepakan sayap penuh nyala api." },
      { id: "semburan_panas", name: "Semburan Panas", type: "Api", power: 104, accuracy: 88, description: "Gelombang hawa panas yang membakar." }
    ],
    description: "Burung api legendaris yang membawa hawa musim semi hangat."
  },
  terapagos: {
    id: "terapagos",
    dexNumber: 1024,
    name: "Terapagos",
    types: ["Normal", "Psikis"],
    spritePath: "/assets/aistudio/terapagos_bb3c2dc3.png",
    spriteSize: 72,
    baseHp: 251,
    baseAtk: 105,
    baseDef: 110,
    baseSpd: 85,
    catchRate: 0.35,
    baseExpYield: 135,
    coinReward: 150,
    habitatArea: "area_0",
    recommendedLevel: 30,
    moves: [
      { id: "bintang_terastal", name: "Bintang Terastal", type: "Normal", power: 95, accuracy: 100, description: "Tembakan pancaran kristal prisma murni berkilau intan." },
      { id: "prisma_psikis", name: "Prisma Psikis", type: "Psikis", power: 85, accuracy: 100, description: "Cahaya pikiran yang dibiaskan oleh cangkang kristal permata." }
    ],
    description: "Kura-kura purba yang menyimpan kilau kristal Terastal abadi."
  },
  kyogre: {
    id: "kyogre",
    dexNumber: 382,
    name: "Kyogre",
    types: ["Air"],
    spritePath: "/assets/aistudio/Kyogre_e13953ab.png",
    spriteSize: 76,
    baseHp: 206,
    baseAtk: 159,
    baseDef: 133,
    baseSpd: 104,
    catchRate: 0.14,
    baseExpYield: 320,
    coinReward: 380,
    habitatArea: "area_3",
    recommendedLevel: 60,
    moves: [
      { id: "ombak_pasang", name: "Ombak Pasang", type: "Air", power: 84, accuracy: 96, description: "Gelombang laut besar menghantam pesisir." },
      { id: "denyut_asal", name: "Denyut Asal", type: "Air", power: 110, accuracy: 88, description: "Jurus khas pancaran biru laut dalam." }
    ],
    description: "Penguasa lautan yang mampu menaikkan permukaan samudra."
  },
  groudon: {
    id: "groudon",
    dexNumber: 383,
    name: "Groudon",
    types: ["Tanah", "Api"],
    spritePath: "/assets/aistudio/Groudon_89be5345.png",
    spriteSize: 76,
    baseHp: 206,
    baseAtk: 159,
    baseDef: 133,
    baseSpd: 104,
    catchRate: 0.14,
    baseExpYield: 320,
    coinReward: 380,
    habitatArea: "area_3",
    recommendedLevel: 60,
    moves: [
      { id: "gempa_bumi", name: "Gempa Bumi", type: "Tanah", power: 92, accuracy: 96, description: "Guncangan hebat yang meretakkan tanah." },
      { id: "pedang_jurang", name: "Pedang Jurang", type: "Tanah", power: 112, accuracy: 88, description: "Jurus khas bilah batu raksasa dari bumi." }
    ],
    description: "Penguasa daratan yang sanggup mengeringkan samudra dengan magma."
  },
  golisopod: {
    id: "golisopod",
    dexNumber: 768,
    name: "Golisopod",
    types: ["Serangga", "Air"],
    spritePath: "/assets/aistudio/golisopod_f4d7c839.png",
    spriteSize: 72,
    baseHp: 181,
    baseAtk: 132,
    baseDef: 140,
    baseSpd: 49,
    catchRate: 0.25,
    baseExpYield: 240,
    coinReward: 260,
    habitatArea: "area_3",
    recommendedLevel: 60,
    moves: [
      { id: "cakar_pertama", name: "Sergapan Cakar Kilat", type: "Serangga", power: 90, accuracy: 100, description: "Serbuan cakar mendadak berdaya rusak tinggi." },
      { id: "air_terjun", name: "Meriam Air Terjun", type: "Air", power: 85, accuracy: 100, description: "Benturan semburan air pasang laut berkekuatan besar." }
    ],
    description: "Berzirah baja berat dan menyabetkan cakar berkecepatan tinggi."
  },
  rayquaza: {
    id: "rayquaza",
    dexNumber: 384,
    name: "Rayquaza",
    types: ["Naga", "Terbang"],
    spritePath: "/assets/aistudio/rayquaza_b40d6a2b.png",
    spriteSize: 78,
    baseHp: 214,
    baseAtk: 177,
    baseDef: 106,
    baseSpd: 112,
    catchRate: 0.12,
    baseExpYield: 340,
    coinReward: 420,
    habitatArea: "area_3",
    recommendedLevel: 70,
    moves: [
      { id: "naik_naga", name: "Naik Naga", type: "Terbang", power: 114, accuracy: 92, description: "Jurus khas terjunan zamrud dari langit." },
      { id: "amarah_naga", name: "Amarah Naga", type: "Naga", power: 108, accuracy: 90, description: "Gelombang energi naga tak terbendung." }
    ],
    description: "Terbang di lapisan ozon dan menengahi perseteruan Groudon dan Kyogre."
  },
  lugia: {
    id: "lugia",
    dexNumber: 249,
    name: "Lugia",
    types: ["Psikis", "Terbang"],
    spritePath: "/assets/aistudio/lugia_6977890c.png",
    spriteSize: 76,
    baseHp: 213,
    baseAtk: 104,
    baseDef: 165,
    baseSpd: 128,
    catchRate: 0.12,
    baseExpYield: 330,
    coinReward: 400,
    habitatArea: "area_3",
    recommendedLevel: 80,
    moves: [
      { id: "ledakan_aero", name: "Ledakan Aero", type: "Terbang", power: 106, accuracy: 92, description: "Jurus khas meriam pusaran angin perak." },
      { id: "gelombang_batin", name: "Gelombang Batin", type: "Psikis", power: 88, accuracy: 96, description: "Tekanan psikis penjaga lautan." }
    ],
    description: "Penjaga lautan yang berdiam di palung laut terdalam."
  },
  ho_oh: {
    id: "ho_oh",
    dexNumber: 250,
    name: "Ho-Oh",
    types: ["Api", "Terbang"],
    spritePath: "/assets/aistudio/ho-oh_e5742142.png",
    spriteSize: 76,
    baseHp: 214,
    baseAtk: 147,
    baseDef: 143,
    baseSpd: 106,
    catchRate: 0.12,
    baseExpYield: 330,
    coinReward: 400,
    habitatArea: "area_3",
    recommendedLevel: 80,
    moves: [
      { id: "api_sakral", name: "Api Sakral", type: "Api", power: 108, accuracy: 92, description: "Jurus khas api pelangi pembawa harapan." },
      { id: "burung_berani", name: "Terjangan Pelangi", type: "Terbang", power: 98, accuracy: 92, description: "Serbuan udara dengan sayap bercahaya." }
    ],
    description: "Membentangkan sayap pelangi dan konon membawa kebahagiaan abadi."
  },
  mew: {
    id: "mew",
    dexNumber: 151,
    name: "Mew",
    types: ["Psikis"],
    spritePath: "/assets/aistudio/mew_2285a17c.png",
    spriteSize: 64,
    baseHp: 206,
    baseAtk: 116,
    baseDef: 116,
    baseSpd: 116,
    catchRate: 0.35,
    baseExpYield: 140,
    coinReward: 150,
    habitatArea: "area_0",
    recommendedLevel: 30,
    moves: [
      { id: "psikokinesis", name: "Psikokinesis", type: "Psikis", power: 78, accuracy: 95, description: "Kekuatan pikiran yang menghempaskan target." },
      { id: "sinar_asal", name: "Sinar Asal", type: "Psikis", power: 92, accuracy: 90, description: "Ledakan cahaya awal penciptaan." }
    ],
    description: "Pok\xE9mon misterius yang menyimpan gen seluruh Pok\xE9mon."
  },
  nihilego: {
    id: "nihilego",
    dexNumber: 793,
    name: "Nihilego",
    types: ["Racun", "Tanah"],
    spritePath: "/assets/aistudio/nihilego_0d294ba9.png",
    spriteSize: 70,
    baseHp: 207,
    baseAtk: 117,
    baseDef: 96,
    baseSpd: 111,
    catchRate: 0.15,
    baseExpYield: 290,
    coinReward: 350,
    habitatArea: "area_3b",
    recommendedLevel: 70,
    moves: [
      { id: "bisa_parasit", name: "Bisa Neurotoksin", type: "Racun", power: 90, accuracy: 100, description: "Semprotan racun parasit yang melumpuhkan syaraf musuh." },
      { id: "bom_lumpur_asam", name: "Bom Lumpur Asam", type: "Racun", power: 85, accuracy: 100, description: "Gumpalan racun pekat berdaya larut tinggi." }
    ],
    description: "Ultra Beast mirip ubur-ubur kaca dari lubang cacing dimensi."
  },
  dialga: {
    id: "dialga",
    dexNumber: 483,
    name: "Dialga",
    types: ["Baja", "Naga"],
    spritePath: "/assets/aistudio/dialga_34d234ee.png",
    spriteSize: 78,
    baseHp: 208,
    baseAtk: 167,
    baseDef: 129,
    baseSpd: 106,
    catchRate: 0.1,
    baseExpYield: 360,
    coinReward: 500,
    habitatArea: "area_3b",
    recommendedLevel: 70,
    isBoss: true,
    moves: [
      { id: "auman_waktu", name: "Auman Waktu", type: "Naga", power: 120, accuracy: 90, description: "Jurus khas distorsi ruang-waktu yang mengguncang semesta." },
      { id: "meriam_kilat", name: "Meriam Kilat Baja", type: "Baja", power: 96, accuracy: 95, description: "Tembakan cahaya logam dari permata dada." }
    ],
    description: "Dewa pengendali aliran waktu di alam semesta."
  },
  palkia: {
    id: "palkia",
    dexNumber: 484,
    name: "Palkia",
    types: ["Air", "Naga"],
    spritePath: "/assets/aistudio/palkia_2c7827e8.png",
    spriteSize: 78,
    baseHp: 196,
    baseAtk: 167,
    baseDef: 129,
    baseSpd: 118,
    catchRate: 0.1,
    baseExpYield: 360,
    coinReward: 500,
    habitatArea: "area_3b",
    recommendedLevel: 70,
    isBoss: true,
    moves: [
      { id: "belah_ruang", name: "Belah Ruang", type: "Naga", power: 118, accuracy: 92, description: "Jurus khas sobekan dimensi yang membelah arena." },
      { id: "gelombang_kosmik", name: "Gelombang Kosmik", type: "Air", power: 98, accuracy: 92, description: "Arus air berenergi mutiara bintang." }
    ],
    description: "Dewa penguasa dimensi dan ruang tanpa batas."
  },
  giratina: {
    id: "giratina",
    dexNumber: 487,
    name: "Giratina",
    types: ["Hantu", "Naga"],
    spritePath: "/assets/aistudio/giratina_a43e1563.png",
    spriteSize: 80,
    baseHp: 260,
    baseAtk: 113,
    baseDef: 136,
    baseSpd: 102,
    catchRate: 0.08,
    baseExpYield: 380,
    coinReward: 550,
    habitatArea: "area_3b",
    recommendedLevel: 70,
    isBoss: true,
    moves: [
      { id: "kekuatan_bayangan", name: "Kekuatan Bayangan", type: "Hantu", power: 122, accuracy: 92, description: "Jurus khas serangan tak terhindarkan dari Dunia Terbalik." },
      { id: "denyut_terbalik", name: "Denyut Terbalik", type: "Naga", power: 104, accuracy: 94, description: "Gelombang energi naga gelap." }
    ],
    description: "Penguasa Dunia Terbalik yang mengawasi bayangan semesta."
  },
  miraidon: {
    id: "miraidon",
    dexNumber: 1008,
    name: "Miraidon",
    types: ["Listrik", "Naga"],
    spritePath: "/assets/aistudio/miraidon_8587d2dd.png",
    spriteSize: 76,
    baseHp: 200,
    baseAtk: 135,
    baseDef: 118,
    baseSpd: 149,
    catchRate: 0.1,
    baseExpYield: 370,
    coinReward: 520,
    habitatArea: "area_3b",
    recommendedLevel: 70,
    isBoss: true,
    moves: [
      { id: "plasma_hadron", name: "Mesin Plasma Hadron", type: "Listrik", power: 100, accuracy: 100, description: "Tembakan pancaran plasma listrik bermuatan hadron masa depan." },
      { id: "denyut_naga_f", name: "Denyut Naga Futuristik", type: "Naga", power: 90, accuracy: 100, description: "Gelombang sonik naga berfrekuensi tinggi." }
    ],
    description: "Pok\xE9mon futuristik berenergi hadron berkecepatan kilat."
  },
  arbok: {
    id: "arbok",
    dexNumber: 24,
    name: "Arbok",
    types: ["Racun"],
    spritePath: "/assets/aistudio/arbok_f1e38593.png",
    spriteSize: 68,
    baseHp: 160,
    baseAtk: 102,
    baseDef: 87,
    baseSpd: 94,
    catchRate: 0.2,
    baseExpYield: 240,
    coinReward: 250,
    habitatArea: "area_4c",
    recommendedLevel: 70,
    isBoss: true,
    moves: [
      { id: "taring_racun", name: "Taring Racun", type: "Racun", power: 62, accuracy: 98, description: "Gigitan taring berbisa yang tajam." },
      { id: "tembakan_sampah", name: "Serbuan Racun", type: "Racun", power: 88, accuracy: 90, description: "Semburan cairan racun bertekanan tinggi." }
    ],
    description: "Penjaga garis pertahanan Markas Tim Rocket."
  },
  weezing: {
    id: "weezing",
    dexNumber: 110,
    name: "Weezing",
    types: ["Racun"],
    spritePath: "/assets/aistudio/weezing_2ea5a510.png",
    spriteSize: 68,
    baseHp: 171,
    baseAtk: 110,
    baseDef: 118,
    baseSpd: 74,
    catchRate: 0.2,
    baseExpYield: 245,
    coinReward: 260,
    habitatArea: "area_4c",
    recommendedLevel: 70,
    isBoss: true,
    moves: [
      { id: "asap_racun", name: "Kabut Asam", type: "Racun", power: 60, accuracy: 100, description: "Hembusan asap beracun yang menyelimuti target." },
      { id: "gelombang_lumpur", name: "Gelombang Lumpur", type: "Racun", power: 86, accuracy: 94, description: "Ledakan gelombang lumpur beracun ke sekitar." }
    ],
    description: "Menyemburkan gas beracun pekat di dalam benteng Tim Rocket."
  },
  genesect: {
    id: "genesect",
    dexNumber: 649,
    name: "Genesect",
    types: ["Serangga", "Baja"],
    spritePath: "/assets/aistudio/genesect_7ea39dd9.png",
    spriteSize: 74,
    baseHp: 175,
    baseAtk: 144,
    baseDef: 114,
    baseSpd: 119,
    catchRate: 0.05,
    baseExpYield: 400,
    coinReward: 600,
    habitatArea: "area_4c",
    recommendedLevel: 70,
    isBoss: true,
    uncatchable: true,
    moves: [
      { id: "dengung_serangga", name: "Dengung Serangga", type: "Serangga", power: 78, accuracy: 95, description: "Gelombang sonik berfrekuensi tajam." },
      { id: "bom_tekno", name: "Ledakan Tekno", type: "Baja", power: 95, accuracy: 90, description: "Tembakan energi dari meriam punggung." }
    ],
    description: "Pok\xE9mon purba yang dimodifikasi oleh Tim Rocket dengan meriam punggung canggih."
  },
  mewtwo: {
    id: "mewtwo",
    dexNumber: 150,
    name: "Mewtwo",
    types: ["Psikis"],
    spritePath: "/assets/aistudio/mewtwo_d99adeb9.png",
    spriteSize: 76,
    baseHp: 208,
    baseAtk: 159,
    baseDef: 100,
    baseSpd: 144,
    catchRate: 0.05,
    baseExpYield: 420,
    coinReward: 700,
    habitatArea: "area_4c",
    recommendedLevel: 80,
    isBoss: true,
    uncatchable: true,
    moves: [
      { id: "psikostrike", name: "Psikostrike", type: "Psikis", power: 108, accuracy: 92, description: "Jurus pamungkas gelombang kejut fisik-psikis." },
      { id: "bola_bayangan", name: "Bola Bayangan", type: "Hantu", power: 82, accuracy: 95, description: "Gumpalan bayangan gelap yang meledak." }
    ],
    description: "Hasil rekayasa genetika puncak Tim Rocket berdaya tempur mutlak."
  },
  eevee: {
    id: "eevee",
    dexNumber: 133,
    name: "Eevee",
    types: ["Normal"],
    spritePath: "/assets/aistudio/evee_33ea993d.png",
    spriteSize: 64,
    baseHp: 156,
    baseAtk: 63,
    baseDef: 69,
    baseSpd: 66,
    catchRate: 0.45,
    baseExpYield: 92,
    coinReward: 70,
    habitatArea: "area_0",
    recommendedLevel: 30,
    moves: [
      { id: "gigitan_eevee", name: "Gigitan Cepat", type: "Normal", power: 55, accuracy: 100, description: "Sabetan cepat khas Eevee." },
      { id: "ekor_besi_ev", name: "Ekor Besi", type: "Baja", power: 75, accuracy: 95, description: "Hantaman ekor mengeras." }
    ],
    description: "Pok\xE9mon rubah kecil yang memiliki potensi genetik luar biasa."
  },
  jigglypuff: {
    id: "jigglypuff",
    dexNumber: 39,
    name: "Jigglypuff",
    types: ["Normal"],
    spritePath: "/assets/aistudio/jigglypuff_2d8fa642.png",
    spriteSize: 64,
    baseHp: 217,
    baseAtk: 50,
    baseDef: 25,
    baseSpd: 22,
    catchRate: 0.5,
    baseExpYield: 85,
    coinReward: 60,
    habitatArea: "area_0",
    recommendedLevel: 30,
    moves: [
      { id: "nyanyian_tidur", name: "Lagu Pengantar", type: "Normal", power: 50, accuracy: 100, description: "Melodi merdu yang menenangkan lawan." },
      { id: "tamparan_kuat", name: "Tamparan Ganda", type: "Normal", power: 65, accuracy: 98, description: "Tamparan bolak-balik beruntun." }
    ],
    description: "Menyanyikan lagu lembut untuk menidurkan lawannya."
  },
  ditto: {
    id: "ditto",
    dexNumber: 132,
    name: "Ditto",
    types: ["Normal"],
    spritePath: "/assets/aistudio/ditto_5f7be2f2.png",
    spriteSize: 64,
    baseHp: 149,
    baseAtk: 59,
    baseDef: 59,
    baseSpd: 59,
    catchRate: 0.35,
    baseExpYield: 100,
    coinReward: 90,
    habitatArea: "area_0",
    recommendedLevel: 30,
    moves: [
      { id: "transformasi", name: "Salinan Transformed", type: "Normal", power: 60, accuracy: 100, description: "Meniru wujud dan kekuatan lawan." },
      { id: "benturan_kenyal", name: "Tubrukan Kenyal", type: "Normal", power: 70, accuracy: 100, description: "Hantaman tubuh gel elastis." }
    ],
    description: "Mampu menyalin struktur sel lawan untuk mengubah wujud."
  },
  umbreon: {
    id: "umbreon",
    dexNumber: 197,
    name: "Umbreon",
    types: ["Hantu"],
    spritePath: "/assets/aistudio/umbreon_8d7f18f7.png",
    spriteSize: 68,
    baseHp: 203,
    baseAtk: 76,
    baseDef: 142,
    baseSpd: 77,
    catchRate: 0.25,
    baseExpYield: 180,
    coinReward: 190,
    habitatArea: "area_0",
    recommendedLevel: 30,
    moves: [
      { id: "gigitan_gelap", name: "Gigitan Gelap", type: "Hantu", power: 80, accuracy: 100, description: "Gigitan berbalut bayangan malam." },
      { id: "pulsa_batin", name: "Pulsa Gelap", type: "Hantu", power: 90, accuracy: 95, description: "Gelombang energi malam tak tembus pandang." }
    ],
    description: "Cincin di tubuhnya bercahaya dalam gelap pekat."
  },
  mimikyu: {
    id: "mimikyu",
    dexNumber: 778,
    name: "Mimikyu",
    types: ["Hantu", "Normal"],
    spritePath: "/assets/aistudio/mimikyu_3f368b3f.png",
    spriteSize: 68,
    baseHp: 153,
    baseAtk: 92,
    baseDef: 107,
    baseSpd: 111,
    catchRate: 0.25,
    baseExpYield: 175,
    coinReward: 180,
    habitatArea: "area_0",
    recommendedLevel: 30,
    moves: [
      { id: "cakar_cakar", name: "Cakar Bayangan", type: "Hantu", power: 85, accuracy: 100, description: "Sabetan cakar dari dalam kostum kain." },
      { id: "main_petak", name: "Main Petak Umpet", type: "Normal", power: 80, accuracy: 100, description: "Serangan mengejutkan dari balik bayangan." }
    ],
    description: "Menyamar di balik kain lusuh agar dicintai orang."
  },
  lapras: {
    id: "lapras",
    dexNumber: 131,
    name: "Lapras",
    types: ["Air", "Es"],
    spritePath: "/assets/aistudio/lapras_ffd98849.png",
    spriteSize: 76,
    baseHp: 239,
    baseAtk: 97,
    baseDef: 100,
    baseSpd: 69,
    catchRate: 0.2,
    baseExpYield: 210,
    coinReward: 230,
    habitatArea: "area_4c",
    recommendedLevel: 40,
    moves: [
      { id: "sinar_es_l", name: "Sinar Es Raksasa", type: "Es", power: 90, accuracy: 98, description: "Pancaran es dingin membeku." },
      { id: "selancar_samudra", name: "Ombak Samudera", type: "Air", power: 95, accuracy: 95, description: "Terjangan gelombang air laut dalam." }
    ],
    description: "Sangat cerdas dan senang mengangkut orang di punggungnya."
  },
  greninja: {
    id: "greninja",
    dexNumber: 658,
    name: "Greninja",
    types: ["Air"],
    spritePath: "/assets/aistudio/geninja_e88f4590.png",
    spriteSize: 72,
    baseHp: 171,
    baseAtk: 114,
    baseDef: 78,
    baseSpd: 138,
    catchRate: 0.18,
    baseExpYield: 240,
    coinReward: 280,
    habitatArea: "area_4c",
    recommendedLevel: 50,
    moves: [
      { id: "shuriken_air", name: "Shuriken Air", type: "Air", power: 88, accuracy: 100, description: "Lemparan shuriken air berkecepatan tinggi." },
      { id: "tebasan_malam", name: "Tebasan Bayangan Ninja", type: "Hantu", power: 92, accuracy: 95, description: "Sabetan pedang kilat dalam senyap." }
    ],
    description: "Bergerak lincah bagai bayangan dan melempar shuriken air."
  },
  lucario: {
    id: "lucario",
    dexNumber: 448,
    name: "Lucario",
    types: ["Baja"],
    spritePath: "/assets/aistudio/lucario_8c5064f1.png",
    spriteSize: 72,
    baseHp: 173,
    baseAtk: 135,
    baseDef: 83,
    baseSpd: 107,
    catchRate: 0.18,
    baseExpYield: 240,
    coinReward: 280,
    habitatArea: "area_4c",
    recommendedLevel: 50,
    moves: [
      { id: "aura_sphere", name: "Bola Aura", type: "Psikis", power: 92, accuracy: 100, description: "Pancaran bola energi aura fokus." },
      { id: "tinju_baja_l", name: "Tinju Meteor Baja", type: "Baja", power: 96, accuracy: 95, description: "Pukulan telak bermuatan baja keras." }
    ],
    description: "Dapat merasakan aura perasaan makhluk lain dari kejauhan."
  },
  gengar: {
    id: "gengar",
    dexNumber: 94,
    name: "Gengar",
    types: ["Hantu", "Racun"],
    spritePath: "/assets/aistudio/gengar_b6549b80.png",
    spriteSize: 72,
    baseHp: 157,
    baseAtk: 126,
    baseDef: 75,
    baseSpd: 122,
    catchRate: 0.2,
    baseExpYield: 225,
    coinReward: 250,
    habitatArea: "area_4c",
    recommendedLevel: 50,
    moves: [
      { id: "bola_bayangan_geng", name: "Bola Bayangan", type: "Hantu", power: 90, accuracy: 100, description: "Gumpalan bayangan menyeramkan." },
      { id: "sludge_bomb", name: "Bom Lumpur Beracun", type: "Racun", power: 88, accuracy: 95, description: "Lontaran racun pekat berbau tajam." }
    ],
    description: "Bersembunyi dalam bayangan kamar untuk menakuti orang."
  },
  garchomp: {
    id: "garchomp",
    dexNumber: 445,
    name: "Garchomp",
    types: ["Naga", "Tanah"],
    spritePath: "/assets/aistudio/grachomp_c9122fe2.png",
    spriteSize: 76,
    baseHp: 210,
    baseAtk: 130,
    baseDef: 100,
    baseSpd: 113,
    catchRate: 0.15,
    baseExpYield: 270,
    coinReward: 320,
    habitatArea: "area_4c",
    recommendedLevel: 50,
    moves: [
      { id: "cakar_naga_garch", name: "Cakar Naga Raksasa", type: "Naga", power: 100, accuracy: 95, description: "Sabetan cakar tajam berbalut energi naga." },
      { id: "gempa_bumi_g", name: "Gempa Bumi Dahsyat", type: "Tanah", power: 105, accuracy: 95, description: "Guncangan gempa yang mengguncang seluruh arena." }
    ],
    description: "Terbang dengan kecepatan setara jet tempur."
  },
  mega_mewtwo_x: {
    id: "mega_mewtwo_x",
    dexNumber: 1501,
    name: "Mega Mewtwo X",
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
    habitatArea: "area_4c",
    recommendedLevel: 80,
    isBoss: true,
    uncatchable: true,
    moves: [
      { id: "psikotebas_x", name: "Psikotebas X", type: "Psikis", power: 112, accuracy: 96, description: "Bilah energi psikis jarak dekat berdaya hancur ekstrem." },
      { id: "psikostrike_x", name: "Psikostrike", type: "Psikis", power: 116, accuracy: 92, description: "Gelombang kejut telekinetik yang menghancurkan pertahanan." }
    ],
    description: "Wujud Mega Evolusi fisik Mewtwo dengan pertahanan baja dan pukulan dahsyat."
  },
  mega_mewtwo_y: {
    id: "mega_mewtwo_y",
    dexNumber: 1502,
    name: "Mega Mewtwo Y",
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
    habitatArea: "area_4c",
    recommendedLevel: 80,
    isBoss: true,
    uncatchable: true,
    moves: [
      { id: "bola_aura_y", name: "Bola Aura Y", type: "Psikis", power: 102, accuracy: 100, description: "Bola energi psikis super padat yang tak pernah meleset." },
      { id: "psikostrike_y", name: "Psikostrike", type: "Psikis", power: 118, accuracy: 92, description: "Ledakan gelombang pikiran berintensitas tertinggi." }
    ],
    description: "Wujud Mega Evolusi spesial Mewtwo dengan kekuatan psikis melampaui batas."
  },
  psyduck: {
    id: "psyduck",
    dexNumber: 54,
    name: "Psyduck",
    types: ["Air"],
    spritePath: "/assets/aistudio/psyduck_87110a75.png",
    spriteSize: 64,
    baseHp: 150,
    baseAtk: 75,
    baseDef: 59,
    baseSpd: 66,
    catchRate: 0.5,
    baseExpYield: 140,
    coinReward: 25,
    habitatArea: "area_0",
    recommendedLevel: 30,
    moves: [
      { id: "cakar_psy", name: "Cakar Air", type: "Air", power: 55, accuracy: 100, description: "Cakaran bertenaga air." },
      { id: "gelombang_psikis_psy", name: "Gelombang Bingung", type: "Psikis", power: 65, accuracy: 95, description: "Sakit kepala hebat yang memancarkan gelombang psikis." }
    ],
    description: "Selalu menderita sakit kepala yang memicu kekuatan psikis laten."
  },
  snorlax: {
    id: "snorlax",
    dexNumber: 143,
    name: "Snorlax",
    types: ["Normal"],
    spritePath: "/assets/aistudio/snorlax_1afd32e5.png",
    spriteSize: 72,
    baseHp: 268,
    baseAtk: 110,
    baseDef: 97,
    baseSpd: 33,
    catchRate: 0.15,
    baseExpYield: 240,
    coinReward: 150,
    habitatArea: "area_4c",
    recommendedLevel: 40,
    moves: [
      { id: "body_slam_sn", name: "Hantaman Tubuh", type: "Normal", power: 90, accuracy: 100, description: "Menimpa lawan dengan bobot raksasa." },
      { id: "gempa_sn", name: "Gempa", type: "Tanah", power: 100, accuracy: 95, description: "Guncangan gempa bumi kuat." }
    ],
    description: "Tidur dan makan adalah rutinitas utamanya setiap hari."
  },
  dragonite: {
    id: "dragonite",
    dexNumber: 149,
    name: "Dragonite",
    types: ["Naga", "Terbang"],
    spritePath: "/assets/aistudio/dragonite_4bd7549c.png",
    spriteSize: 76,
    baseHp: 197,
    baseAtk: 147,
    baseDef: 114,
    baseSpd: 94,
    catchRate: 0.1,
    baseExpYield: 270,
    coinReward: 200,
    habitatArea: "area_4c",
    recommendedLevel: 40,
    moves: [
      { id: "cakar_naga_dg", name: "Cakar Naga", type: "Naga", power: 95, accuracy: 100, description: "Sabetan cakar naga bertenaga." },
      { id: "mar_badai_dg", name: "Badai Meteor", type: "Naga", power: 110, accuracy: 90, description: "Hantaman energi naga luar biasa." }
    ],
    description: "Naga laut baik hati yang mengelilingi lautan luas."
  },
  zoroark: {
    id: "zoroark",
    dexNumber: 571,
    name: "Zoroark",
    types: ["Hantu"],
    spritePath: "/assets/aistudio/zoroark_b9dc530c.png",
    spriteSize: 72,
    baseHp: 160,
    baseAtk: 135,
    baseDef: 70,
    baseSpd: 122,
    catchRate: 0.2,
    baseExpYield: 230,
    coinReward: 140,
    habitatArea: "area_4c",
    recommendedLevel: 40,
    moves: [
      { id: "cakar_malam_zr", name: "Cakar Malam", type: "Hantu", power: 88, accuracy: 100, description: "Sabetan ilusi bayangan gelap." },
      { id: "bola_bayangan_zr", name: "Bola Bayangan", type: "Hantu", power: 85, accuracy: 100, description: "Gumpalan energi hantu pekat." }
    ],
    description: "Melindungi kumpulannya dengan menciptakan ilusi massal."
  },
  blaziken: {
    id: "blaziken",
    dexNumber: 257,
    name: "Blaziken",
    types: ["Api", "Normal"],
    spritePath: "/assets/aistudio/blaziken_56fc2d08.png",
    spriteSize: 72,
    baseHp: 185,
    baseAtk: 139,
    baseDef: 83,
    baseSpd: 95,
    catchRate: 0.15,
    baseExpYield: 240,
    coinReward: 160,
    habitatArea: "area_4c",
    recommendedLevel: 40,
    moves: [
      { id: "tendangan_api_bz", name: "Tendangan Api Berkobar", type: "Api", power: 95, accuracy: 100, description: "Tendangan membara berkecepatan tinggi." },
      { id: "tinjuan_fokus_bz", name: "Pukulan Fokus", type: "Normal", power: 90, accuracy: 100, description: "Pukulan telak penuh konsentrasi aura." }
    ],
    description: "Mengeluarkan api membara dari pergelangan kakinya saat bertarung."
  },
  metagross: {
    id: "metagross",
    dexNumber: 376,
    name: "Metagross",
    types: ["Baja", "Psikis"],
    spritePath: "/assets/aistudio/metagross_a871d327.png",
    spriteSize: 76,
    baseHp: 186,
    baseAtk: 150,
    baseDef: 132,
    baseSpd: 84,
    catchRate: 0.1,
    baseExpYield: 270,
    coinReward: 220,
    habitatArea: "area_4c",
    recommendedLevel: 50,
    moves: [
      { id: "tinju_meteor_mg", name: "Tinju Meteor", type: "Baja", power: 100, accuracy: 95, description: "Pukulan sekuat hantaman meteor." },
      { id: "psikokinesis_mg", name: "Psikokinesis", type: "Psikis", power: 90, accuracy: 100, description: "Gelombang kekuatan pikiran super." }
    ],
    description: "Memiliki empat otak yang bekerja bersama lebih cepat daripada superkomputer."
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
      { id: "psy_bolt", name: "Psy Bolt", type: "Psikis", power: 85, accuracy: 100, description: "Sambaran listrik psikis." },
      { id: "thunder_wave", name: "Thunder Wave", type: "Listrik", power: 75, accuracy: 100, description: "Gelombang kejut." }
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
      { id: "spark_scratch", name: "Spark Scratch", type: "Listrik", power: 80, accuracy: 100, description: "Cakaran berlistrik." },
      { id: "quick_pay", name: "Quick Pay", type: "Normal", power: 65, accuracy: 100, description: "Serangan koin cepat." }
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
      { id: "mind_scratch", name: "Mind Scratch", type: "Psikis", power: 85, accuracy: 100, description: "Cakaran psikis tajam." },
      { id: "aura_coin", name: "Aura Coin", type: "Normal", power: 75, accuracy: 100, description: "Koin aura energi." }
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
      { id: "psy_flame", name: "Psy Flame", type: "Psikis", power: 95, accuracy: 100, description: "Api psikis." }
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
      { id: "hydro_iron", name: "Hydro Iron", type: "Baja", power: 90, accuracy: 100, description: "Semburan air berlapis baja." }
    ],
    description: "Fusion Starmie dan Steelix."
  }
};
var FUSION_FORM_LIST = Object.values(FUSION_FORMS);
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
function canMegaEvolve(speciesId) {
  return ["mewtwo", "rayquaza", "groudon", "kyogre", "charizard"].includes(speciesId);
}

// src/shared/coopCatalog.ts
var BALL_CATCH_INFO = {
  poke_ball: { name: "Pok\xE9 Ball", catchThreshold: 0.1 },
  ultra_ball: { name: "Ultra Ball", catchThreshold: 0.25 },
  master_ball: { name: "Master Ball", catchThreshold: 0.5 }
};
var AREA_WILD_POOL = {
  area_0: ["pikachu", "meowth", "mew", "terapagos", "arbok", "weezing", "starmie", "steelix", "eevee", "jigglypuff", "ditto", "psyduck", "umbreon", "mimikyu"],
  area_1: ["celebi", "victini", "manaphy", "venusaur", "charizard", "blastoise"],
  area_1b: ["genesect", "silvally", "mewtwo", "gardevoir", "gallade"],
  area_1c: [],
  area_2a: ["raikou", "entei", "suicune", "latias", "latios", "zygarde"],
  area_2b: ["suicune", "raikou", "latias", "latios", "zygarde"],
  area_2c: ["entei", "zapdos", "moltres", "zygarde"],
  area_2d: ["articuno", "zapdos", "moltres"],
  area_3: ["kyogre", "groudon", "rayquaza", "lugia", "ho_oh", "golisopod"],
  area_3b: ["dialga", "palkia", "giratina", "nihilego", "miraidon"],
  area_4a: [],
  area_4b: [],
  area_4c: ["arbok", "weezing", "meowth", "genesect", "mewtwo", "lapras", "greninja", "lucario", "gengar", "garchomp", "snorlax", "dragonite", "zoroark", "blaziken", "metagross"],
  area_4d: []
};
var WILD_SPECIES_TEMPLATES = {
  celebi: {
    id: "celebi",
    name: "Celebi",
    types: ["Psikis", "Rumput"],
    spritePath: "/assets/aistudio/celebi_31384fd4.png",
    baseHp: 182,
    baseAtk: 102,
    baseDef: 102,
    baseSpd: 98,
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
    baseAtk: 102,
    baseDef: 102,
    baseSpd: 98,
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
    baseHp: 206,
    baseAtk: 116,
    baseDef: 116,
    baseSpd: 116,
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
    baseHp: 182,
    baseAtk: 102,
    baseDef: 102,
    baseSpd: 98,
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
    baseDef: 114,
    baseSpd: 119,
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
    baseHp: 200,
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
    baseHp: 191,
    baseAtk: 120,
    baseDef: 98,
    baseSpd: 129,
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
    baseHp: 218,
    baseAtk: 121,
    baseDef: 89,
    baseSpd: 111,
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
    baseHp: 206,
    baseAtk: 100,
    baseDef: 133,
    baseSpd: 99,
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
    baseAtk: 118,
    baseDef: 126,
    baseSpd: 126,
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
    baseHp: 181,
    baseAtk: 137,
    baseDef: 108,
    baseSpd: 125,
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
    baseHp: 196,
    baseAtk: 109,
    baseDef: 133,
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
    baseHp: 194,
    baseAtk: 138,
    baseDef: 101,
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
    baseAtk: 159,
    baseDef: 100,
    baseSpd: 144,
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
    baseHp: 206,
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
    baseHp: 206,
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
    baseHp: 214,
    baseAtk: 177,
    baseDef: 106,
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
    baseHp: 213,
    baseAtk: 104,
    baseDef: 165,
    baseSpd: 128,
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
    baseHp: 214,
    baseAtk: 147,
    baseDef: 143,
    baseSpd: 106,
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
    baseHp: 208,
    baseAtk: 167,
    baseDef: 129,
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
    baseAtk: 167,
    baseDef: 129,
    baseSpd: 118,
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
    baseHp: 260,
    baseAtk: 113,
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
    baseHp: 131,
    baseAtk: 62,
    baseDef: 52,
    baseSpd: 105,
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
    baseHp: 135,
    baseAtk: 49,
    baseDef: 42,
    baseSpd: 102,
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
    baseHp: 184,
    baseAtk: 112,
    baseDef: 108,
    baseSpd: 94,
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
    baseHp: 179,
    baseAtk: 117,
    baseDef: 93,
    baseSpd: 114,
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
    baseHp: 185,
    baseAtk: 101,
    baseDef: 123,
    baseSpd: 93,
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
    baseHp: 185,
    baseAtk: 98,
    baseDef: 167,
    baseSpd: 38,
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
    baseDef: 87,
    baseSpd: 94,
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
    baseHp: 171,
    baseAtk: 110,
    baseDef: 118,
    baseSpd: 74,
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
    baseHp: 159,
    baseAtk: 107,
    baseDef: 97,
    baseSpd: 131,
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
    baseHp: 169,
    baseAtk: 127,
    baseDef: 104,
    baseSpd: 93,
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
    baseHp: 169,
    baseAtk: 127,
    baseDef: 104,
    baseSpd: 93,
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
    baseHp: 213,
    baseAtk: 108,
    baseDef: 123,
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
    baseHp: 251,
    baseAtk: 105,
    baseDef: 110,
    baseSpd: 85,
    baseExpYield: 260,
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
    baseHp: 181,
    baseAtk: 132,
    baseDef: 140,
    baseSpd: 49,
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
    baseHp: 207,
    baseAtk: 117,
    baseDef: 96,
    baseSpd: 111,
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
    baseAtk: 135,
    baseDef: 118,
    baseSpd: 149,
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
    baseHp: 156,
    baseAtk: 63,
    baseDef: 69,
    baseSpd: 66,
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
    baseHp: 217,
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
    baseHp: 149,
    baseAtk: 59,
    baseDef: 59,
    baseSpd: 59,
    baseExpYield: 100,
    coinReward: 1,
    moves: [
      { id: "transformasi", name: "Salinan Transformed", type: "Normal", power: 60, accuracy: 100, description: "Meniru wujud dan kekuatan lawan." },
      { id: "benturan_kenyal", name: "Tubrukan Kenyal", type: "Normal", power: 70, accuracy: 100, description: "Hantaman tubuh gel elastis." }
    ]
  },
  umbreon: {
    id: "umbreon",
    name: "Umbreon",
    types: ["Hantu"],
    spritePath: "/assets/aistudio/umbreon_8d7f18f7.png",
    baseHp: 203,
    baseAtk: 76,
    baseDef: 142,
    baseSpd: 77,
    baseExpYield: 180,
    coinReward: 2,
    moves: [
      { id: "gigitan_gelap", name: "Gigitan Gelap", type: "Hantu", power: 80, accuracy: 100, description: "Gigitan berbalut bayangan malam." },
      { id: "pulsa_batin", name: "Pulsa Gelap", type: "Hantu", power: 90, accuracy: 95, description: "Gelombang energi malam tak tembus pandang." }
    ]
  },
  mimikyu: {
    id: "mimikyu",
    name: "Mimikyu",
    types: ["Hantu", "Normal"],
    spritePath: "/assets/aistudio/mimikyu_3f368b3f.png",
    baseHp: 153,
    baseAtk: 92,
    baseDef: 107,
    baseSpd: 111,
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
    baseHp: 239,
    baseAtk: 97,
    baseDef: 100,
    baseSpd: 69,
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
    baseHp: 171,
    baseAtk: 114,
    baseDef: 78,
    baseSpd: 138,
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
    baseHp: 173,
    baseAtk: 135,
    baseDef: 83,
    baseSpd: 107,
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
    baseHp: 157,
    baseAtk: 126,
    baseDef: 75,
    baseSpd: 122,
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
    baseHp: 210,
    baseAtk: 130,
    baseDef: 100,
    baseSpd: 113,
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
    baseAtk: 75,
    baseDef: 59,
    baseSpd: 66,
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
    baseHp: 268,
    baseAtk: 110,
    baseDef: 97,
    baseSpd: 33,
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
    baseHp: 197,
    baseAtk: 147,
    baseDef: 114,
    baseSpd: 94,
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
    baseAtk: 135,
    baseDef: 70,
    baseSpd: 122,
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
    baseHp: 185,
    baseAtk: 139,
    baseDef: 83,
    baseSpd: 95,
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
    baseHp: 186,
    baseAtk: 150,
    baseDef: 132,
    baseSpd: 84,
    baseExpYield: 270,
    coinReward: 4,
    moves: [
      { id: "tinju_meteor_mg", name: "Tinju Meteor", type: "Baja", power: 100, accuracy: 95, description: "Pukulan sekuat hantaman meteor." },
      { id: "psikokinesis_mg", name: "Psikokinesis", type: "Psikis", power: 90, accuracy: 100, description: "Gelombang kekuatan pikiran super." }
    ]
  }
};
function clampCoopLevel(level, speciesId) {
  const snapped = Math.round(level / 10) * 10;
  const maxAllowed = speciesId === "mewtwo" || speciesId === "ho_oh" || speciesId === "lugia" ? 80 : 70;
  return Math.max(30, Math.min(maxAllowed, snapped));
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
  const isArea4c = areaId === "area_4c";
  const isUncatchable = Boolean(sp.uncatchable) || isArea4c;
  const lv = clampCoopLevel(level, sp.id);
  const iv = 31;
  const maxHp = Math.floor((2 * sp.baseHp + iv) * lv / 100) + lv + 10;
  const atk = Math.floor((2 * sp.baseAtk + iv) * lv / 100) + 5;
  const def = Math.floor((2 * sp.baseDef + iv) * lv / 100) + 5;
  const spd = Math.floor((2 * sp.baseSpd + iv) * lv / 100) + 5;
  return {
    slotIndex,
    speciesId: sp.id,
    name: sp.name,
    types: sp.types,
    level: lv,
    hp: maxHp,
    maxHp,
    atk,
    def,
    spd,
    spritePath: sp.spritePath,
    moves: sp.moves,
    isBoss: sp.isBoss,
    uncatchable: isUncatchable,
    baseExpYield: sp.baseExpYield,
    coinReward: sp.coinReward,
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
  const iv = 31;
  return chosenIds.map((speciesId, idx) => {
    const sp = WILD_SPECIES_TEMPLATES[speciesId] || WILD_SPECIES_TEMPLATES.celebi;
    const lv = 40 + Math.floor(Math.random() * 41);
    const maxHp = Math.floor((2 * sp.baseHp + iv) * lv / 100) + lv + 10;
    const atk = Math.floor((2 * sp.baseAtk + iv) * lv / 100) + 5;
    const def = Math.floor((2 * sp.baseDef + iv) * lv / 100) + 5;
    const spd = Math.floor((2 * sp.baseSpd + iv) * lv / 100) + 5;
    return {
      uid: `ai_tourney_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
      speciesId: sp.id,
      name: sp.name,
      types: sp.types,
      level: lv,
      hp: maxHp,
      maxHp,
      atk,
      def,
      spd,
      spritePath: sp.spritePath,
      moves: sp.moves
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
    hyperActive: false
  };
}
function getMegaDisplayInfo(speciesId, baseName, baseSpritePath, megaForm) {
  if (speciesId === "mewtwo") {
    return megaForm === "x" ? { name: "Mega Mewtwo X", spritePath: "/assets/aistudio/mega_mewtwo_x_1bbe2d29.png" } : { name: "Mega Mewtwo Y", spritePath: "/assets/aistudio/mega_mewtwo_y_152e53b1.png" };
  }
  if (speciesId === "groudon") {
    return { name: "Primal Groudon", spritePath: "/assets/aistudio/primal_groudan_6158dd74.png" };
  }
  if (speciesId === "kyogre") {
    return { name: "Primal Kyogre", spritePath: "/assets/aistudio/primal_kyogre_9f1b6e66.png" };
  }
  if (speciesId === "rayquaza") {
    return { name: "Mega Rayquaza", spritePath: "/assets/aistudio/mega_rayquaza_2cf3cf60.png" };
  }
  return { name: `Mega ${baseName}`, spritePath: baseSpritePath };
}
function getEffectiveStagePokemon(team, activeIndex, improve) {
  const basePokemon = team[activeIndex] || team[0];
  if (improve?.hyperActive) {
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
        improve.megaForm
      );
      return {
        mode: "HYPER",
        basePokemon,
        pokemon: {
          ...basePokemon,
          level: basePokemon.level + POKEMON_LEVEL_STEP * 2,
          name: `Hyper ${megaInfo.name}`,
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
      improve.megaForm
    );
    return {
      mode: "MEGA",
      basePokemon,
      pokemon: {
        ...basePokemon,
        level: basePokemon.level + POKEMON_LEVEL_STEP,
        name: megaInfo.name,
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
    const hasFusionStage = Boolean(improve.fusionActive && improve.fusionPokemon);
    const hasMegaStage = Boolean(improve.megaActive);
    if (!hasFusionStage && !hasMegaStage) {
      return {
        ok: false,
        error: "Aktifkan Mega atau Fusion terlebih dahulu sebelum menggunakan Hyper dengan Cyanmax Berry."
      };
    }
    const stageLabel = hasFusionStage ? `Hyper ${improve.fusionPokemon.name} Lv.${improve.fusionPokemon.level + POKEMON_LEVEL_STEP}` : `Hyper ${getMegaDisplayInfo(basePoke.speciesId, basePoke.name, basePoke.spritePath, improve.megaForm).name} Lv.${basePoke.level + POKEMON_LEVEL_STEP * 2}`;
    return {
      ok: true,
      nextImprove: {
        ...improve,
        hyperActive: true
      },
      improveLabel: `${stageLabel} (Mega + Fusion \xB7 Cyanmax)`
    };
  }
  return { ok: false, error: "Jenis Improve tidak dikenal." };
}
function applyRemoteBerryHeal(team, activeIndex, improve, berryId) {
  const berry = BERRY_MAP[berryId];
  if (!berry || berry.summonOnly || berry.healAmount <= 0) {
    return { ok: false, error: "Berry penyembuh tidak valid." };
  }
  let mutableTarget;
  let displayName = "";
  if (improve.fusionActive && improve.fusionPokemon) {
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
  const raw = (levelFactor * move.power * (attacker.atk / Math.max(10, defender.def)) / 50 + 2) * stab * multiplier;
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
var TOURNAMENT_ACTIVE_DURATION_MS = 105 * 60 * 1e3;
var TOURNAMENT_CYCLE_DURATION_MS = 120 * 60 * 1e3;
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
  "umbreon",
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
  "metagross"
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
  let startHour = wib.hour;
  if (startHour % 2 === 0) {
    startHour -= 1;
  }
  const startAt = Date.UTC(wib.year, wib.month, wib.day, startHour - 7, 0, 0, 0);
  const endAt = startAt + TOURNAMENT_ACTIVE_DURATION_MS;
  const nextStartAt = startAt + TOURNAMENT_CYCLE_DURATION_MS;
  const nextEndAt = nextStartAt + TOURNAMENT_ACTIVE_DURATION_MS;
  const isActive = nowMs >= startAt && nowMs < endAt;
  const sessionId = formatSessionIdFromStart(startAt);
  return {
    sessionId,
    label: `${formatHm(startAt)} \u2013 ${formatHm(endAt)} WIB`,
    status: isActive ? "ACTIVE" : "BREAK",
    startAt,
    endAt,
    nextStartAt,
    nextLabel: `${formatHm(nextStartAt)} \u2013 ${formatHm(nextEndAt)} WIB`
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
var PORT = Number(process.env.PORT) || 3e3;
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
        totalExp += Math.round(enemy.baseExpYield * (0.85 + enemy.level * 0.2));
        totalCoins += Math.max(1, Math.round(enemy.coinReward * 0.6));
      } else {
        totalExp += Math.round(enemy.baseExpYield * (1 + enemy.level * 0.22));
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
    const threshold = BALL_CATCH_INFO[ballId]?.catchThreshold ?? 0.1;
    if (hpRatio <= threshold) {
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
  app.get("/api/health", (_req, res) => {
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
    const playerTeam = sanitizeTeam(req.body?.team, false);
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
          if (!berry || berry.summonOnly || berry.healAmount <= 0 || !stageActive || stageActive.hp <= 0) {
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
          if (!berry || berry.summonOnly || berry.healAmount <= 0 || !stageActive || stageActive.hp <= 0) {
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
  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Dunia Pokemon server running at http://0.0.0.0:${PORT}`);
  });
}
void startServer();
