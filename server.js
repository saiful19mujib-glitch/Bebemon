// server.ts
import express from "express";
import { getApp, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import fs from "fs";
import http from "http";
import path from "path";
import { WebSocket, WebSocketServer } from "ws";

// src/shared/coopCatalog.ts
var BALL_CATCH_INFO = {
  poke_ball: { name: "Pok\xE9 Ball", catchThreshold: 0.1 },
  ultra_ball: { name: "Ultra Ball", catchThreshold: 0.25 },
  master_ball: { name: "Master Ball", catchThreshold: 0.5 }
};
var AREA_WILD_POOL = {
  area_0: ["pikachu", "meowth", "arbok", "weezing", "starmie", "steelix"],
  area_1: ["celebi", "victini", "manaphy", "venusaur", "charizard", "blastoise"],
  area_1b: ["genesect", "silvally", "mew", "mewtwo"],
  area_2a: ["raikou", "entei", "suicune", "latias", "latios"],
  area_2b: ["articuno", "zapdos", "moltres"],
  area_3: ["kyogre", "groudon", "rayquaza", "lugia", "ho_oh"],
  area_3b: ["dialga", "palkia", "giratina"]
};
var WILD_SPECIES_TEMPLATES = {
  celebi: {
    id: "celebi",
    name: "Celebi",
    types: ["Psikis", "Rumput"],
    spritePath: "/assets/aistudio/celebi_31384fd4.png",
    baseHp: 100,
    baseAtk: 100,
    baseDef: 100,
    baseSpd: 100,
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
    baseHp: 100,
    baseAtk: 100,
    baseDef: 100,
    baseSpd: 100,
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
    baseHp: 100,
    baseAtk: 100,
    baseDef: 100,
    baseSpd: 100,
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
    baseHp: 100,
    baseAtk: 100,
    baseDef: 100,
    baseSpd: 100,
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
    baseHp: 71,
    baseAtk: 120,
    baseDef: 95,
    baseSpd: 99,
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
    baseHp: 95,
    baseAtk: 95,
    baseDef: 95,
    baseSpd: 95,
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
    baseHp: 90,
    baseAtk: 115,
    baseDef: 88,
    baseSpd: 115,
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
    baseHp: 115,
    baseAtk: 115,
    baseDef: 80,
    baseSpd: 100,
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
    baseHp: 100,
    baseAtk: 90,
    baseDef: 115,
    baseSpd: 85,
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
    baseHp: 80,
    baseAtk: 110,
    baseDef: 110,
    baseSpd: 110,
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
    baseHp: 80,
    baseAtk: 130,
    baseDef: 95,
    baseSpd: 110,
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
    baseHp: 90,
    baseAtk: 95,
    baseDef: 112,
    baseSpd: 85,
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
    baseHp: 90,
    baseAtk: 125,
    baseDef: 88,
    baseSpd: 100,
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
    baseHp: 90,
    baseAtk: 125,
    baseDef: 88,
    baseSpd: 90,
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
    baseHp: 106,
    baseAtk: 154,
    baseDef: 90,
    baseSpd: 130,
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
    baseHp: 100,
    baseAtk: 150,
    baseDef: 115,
    baseSpd: 90,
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
    baseHp: 100,
    baseAtk: 150,
    baseDef: 115,
    baseSpd: 90,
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
    baseHp: 105,
    baseAtk: 150,
    baseDef: 90,
    baseSpd: 95,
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
    baseHp: 106,
    baseAtk: 90,
    baseDef: 142,
    baseSpd: 110,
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
    baseHp: 106,
    baseAtk: 130,
    baseDef: 122,
    baseSpd: 90,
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
    baseHp: 100,
    baseAtk: 150,
    baseDef: 110,
    baseSpd: 90,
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
    baseHp: 90,
    baseAtk: 150,
    baseDef: 110,
    baseSpd: 100,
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
    baseHp: 150,
    baseAtk: 120,
    baseDef: 120,
    baseSpd: 90,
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
    baseHp: 35,
    baseAtk: 55,
    baseDef: 45,
    baseSpd: 90,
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
    baseHp: 40,
    baseAtk: 45,
    baseDef: 38,
    baseSpd: 90,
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
    baseHp: 80,
    baseAtk: 100,
    baseDef: 100,
    baseSpd: 80,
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
    baseHp: 78,
    baseAtk: 109,
    baseDef: 85,
    baseSpd: 100,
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
    baseHp: 79,
    baseAtk: 85,
    baseDef: 105,
    baseSpd: 78,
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
    baseHp: 75,
    baseAtk: 85,
    baseDef: 150,
    baseSpd: 30,
    baseExpYield: 135,
    coinReward: 2,
    moves: [
      { id: "ekor_besi_s", name: "Ekor Besi", type: "Baja", power: 86, accuracy: 90, description: "Hantaman ekor logam berat penuh tenaga." },
      { id: "guncangan_tanah", name: "Gempa Bumi", type: "Tanah", power: 92, accuracy: 95, description: "Guncangan keras yang meretakkan tanah sekitar." },
      { id: "taring_guntur_s", name: "Taring Petir", type: "Listrik", power: 70, accuracy: 95, description: "Gigitan rahang besi bermuatan listrik." },
      { id: "nafas_naga_s", name: "Nafas Naga", type: "Naga", power: 68, accuracy: 100, description: "Hembusan energi naga dari rahang baja." }
    ]
  },
  onix: {
    id: "onix",
    name: "Onix",
    types: ["Tanah", "Baja"],
    spritePath: "/assets/aistudio/steelix_cd82cb87.png",
    baseHp: 35,
    baseAtk: 45,
    baseDef: 160,
    baseSpd: 70,
    baseExpYield: 110,
    coinReward: 2,
    moves: [
      { id: "lemparan_batu", name: "Lemparan Batu", type: "Tanah", power: 65, accuracy: 95, description: "Hantaman batu keras ke arah musuh." },
      { id: "ekor_besi_o", name: "Ekor Besi", type: "Baja", power: 75, accuracy: 90, description: "Sabetan ekor batu kokoh." },
      { id: "gempa_o", name: "Gempa Bumi", type: "Tanah", power: 85, accuracy: 95, description: "Guncangan tanah dasyat." },
      { id: "pasir_isap", name: "Badai Pasir", type: "Tanah", power: 70, accuracy: 95, description: "Pusaran badai pasir yang menyulitkan." }
    ]
  },
  arbok: {
    id: "arbok",
    name: "Arbok",
    types: ["Racun"],
    spritePath: "/assets/aistudio/arbok_f1e38593.png",
    baseHp: 60,
    baseAtk: 95,
    baseDef: 79,
    baseSpd: 80,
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
    baseHp: 65,
    baseAtk: 90,
    baseDef: 120,
    baseSpd: 60,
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
    baseHp: 60,
    baseAtk: 100,
    baseDef: 85,
    baseSpd: 115,
    baseExpYield: 125,
    coinReward: 2,
    moves: [
      { id: "selancar_air", name: "Ombak Bintang", type: "Air", power: 82, accuracy: 96, description: "Terjangan gelombang air berkecepatan tinggi." },
      { id: "psikokinesis_s", name: "Psikokinesis", type: "Psikis", power: 86, accuracy: 95, description: "Pancaran energi psikis dari inti permata merah." },
      { id: "petir_kilau", name: "Sinar Petir", type: "Listrik", power: 80, accuracy: 95, description: "Sengatan listrik fokus menuju target." },
      { id: "sinar_es_s", name: "Sinar Es", type: "Es", power: 78, accuracy: 96, description: "Laser es berkecepatan kilat." }
    ]
  }
};
function clampCoopLevel(level) {
  const snapped = Math.round(level / 5) * 5;
  return Math.max(10, Math.min(80, snapped));
}
function pickRandomAreaWildSpecies(areaId, excludeSpeciesId) {
  const pool = AREA_WILD_POOL[areaId] || AREA_WILD_POOL.area_0;
  const filtered = pool.filter((id) => id !== excludeSpeciesId && WILD_SPECIES_TEMPLATES[id]);
  const candidates = filtered.length > 0 ? filtered : pool.filter((id) => WILD_SPECIES_TEMPLATES[id]);
  if (candidates.length === 0) return "celebi";
  return candidates[Math.floor(Math.random() * candidates.length)];
}
function buildCoopWildEnemy(speciesId, level, slotIndex) {
  const sp = WILD_SPECIES_TEMPLATES[speciesId] || WILD_SPECIES_TEMPLATES.celebi;
  const lv = clampCoopLevel(level);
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
    baseExpYield: sp.baseExpYield,
    coinReward: sp.coinReward,
    status: "ACTIVE"
  };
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
      submittedAction: mapAction(selfSide)
    },
    opponent: {
      uid: oppSide.uid,
      displayName: oppSide.displayName,
      pvpRating: oppSide.pvpRating,
      activeIndex: oppSide.activeIndex,
      team: oppSide.team,
      submittedAction: mapAction(oppSide)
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
      const active = side.team[side.activeIndex];
      if (active && active.hp > 0) {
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
        events.push({
          actorUid: side.uid,
          actorName: side.displayName,
          kind: "SWITCH",
          switchedToName: target.name
        });
      }
    }
  }
  const attackers = [];
  if (s0.pendingAction?.kind === "MOVE") {
    attackers.push({ side: s0, opp: s1, moveIndex: s0.pendingAction.moveIndex });
  }
  if (s1.pendingAction?.kind === "MOVE") {
    attackers.push({ side: s1, opp: s0, moveIndex: s1.pendingAction.moveIndex });
  }
  attackers.sort((a, b) => {
    const spdA = a.side.team[a.side.activeIndex]?.spd ?? 0;
    const spdB = b.side.team[b.side.activeIndex]?.spd ?? 0;
    if (spdB !== spdA) return spdB - spdA;
    return Math.random() - 0.5;
  });
  for (const act of attackers) {
    const atkPoke = act.side.team[act.side.activeIndex];
    const defPoke = act.opp.team[act.opp.activeIndex];
    if (!atkPoke || atkPoke.hp <= 0 || !defPoke || defPoke.hp <= 0) continue;
    const move = atkPoke.moves[act.moveIndex] || atkPoke.moves[0];
    const { damage, effectivenessLabel } = computePvpDamage(atkPoke, move, defPoke);
    defPoke.hp = Math.max(0, defPoke.hp - damage);
    events.push({
      actorUid: act.side.uid,
      actorName: act.side.displayName,
      kind: "ATTACK",
      moveName: move.name,
      damage,
      effectivenessLabel,
      targetUid: act.opp.uid,
      targetRemainingHp: defPoke.hp,
      fainted: defPoke.hp <= 0
    });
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
  const s0Fainted = s0.team[s0.activeIndex]?.hp <= 0;
  const s1Fainted = s1.team[s1.activeIndex]?.hp <= 0;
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
  room.logMessage = events.map(
    (ev) => ev.kind === "SWITCH" ? `${ev.actorName} menukar ke ${ev.switchedToName}.` : `${ev.actorName} memakai ${ev.moveName} (-${ev.damage} HP${ev.effectivenessLabel ? `, ${ev.effectivenessLabel}` : ""}).`
  ).join(" ") || `Giliran ${room.turnNumber} dimulai!`;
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
    caughtEnemies: m.caughtEnemies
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
      const active = m.team[m.activeIndex];
      if (active && active.hp > 0) {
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
        events.push({
          actorLabel: m.displayName,
          actorSide: "PLAYER",
          kind: "SWITCH",
          switchedToName: target.name
        });
      }
    }
  }
  const catchers = room.members.filter((m) => m.pendingAction?.kind === "CATCH").sort((a, b) => (b.team[b.activeIndex]?.spd ?? 0) - (a.team[a.activeIndex]?.spd ?? 0));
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
      const active = m.team[m.activeIndex];
      if (active && active.hp > 0) {
        combatants.push({
          kind: "PLAYER_ATK",
          member: m,
          moveIndex: m.pendingAction.moveIndex,
          targetEnemyIndex: m.pendingAction.targetEnemyIndex,
          spd: active.spd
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
      const atkPoke = act.member.team[act.member.activeIndex];
      if (!atkPoke || atkPoke.hp <= 0) continue;
      let target = room.enemies[act.targetEnemyIndex];
      if (!target || target.status !== "ACTIVE" || target.hp <= 0) {
        const fallback = room.enemies.find((e) => e.status === "ACTIVE" && e.hp > 0);
        if (!fallback) continue;
        target = fallback;
      }
      const move = atkPoke.moves[act.moveIndex] || atkPoke.moves[0];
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
        const active = m.team[m.activeIndex];
        return Boolean(active && active.hp > 0);
      });
      if (aliveMembers.length === 0) continue;
      const targetMember = aliveMembers[Math.floor(Math.random() * aliveMembers.length)];
      const defPoke = targetMember.team[targetMember.activeIndex];
      const move = enemy.moves[Math.floor(Math.random() * enemy.moves.length)] || enemy.moves[0];
      const { damage, effectivenessLabel } = computePvpDamage(
        toWildAsPvpPokemon(enemy),
        move,
        defPoke
      );
      defPoke.hp = Math.max(0, defPoke.hp - damage);
      events.push({
        actorLabel: `${enemy.name} #${enemy.slotIndex + 1}`,
        actorSide: "WILD",
        kind: "ATTACK",
        moveName: move.name,
        damage,
        effectivenessLabel,
        targetLabel: `${targetMember.displayName} (${defPoke.name})`,
        targetRemainingHp: defPoke.hp,
        fainted: defPoke.hp <= 0
      });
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
  const m0NeedSwitch = m0Alive && (m0.team[m0.activeIndex]?.hp ?? 0) <= 0;
  const m1NeedSwitch = m1Alive && (m1.team[m1.activeIndex]?.hp ?? 0) <= 0;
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
  room.logMessage = events.map((ev) => {
    if (ev.kind === "SWITCH") return `${ev.actorLabel} menukar ke ${ev.switchedToName}.`;
    if (ev.kind === "CATCH_SUCCESS")
      return `${ev.actorLabel} berhasil menangkap ${ev.targetLabel}!`;
    if (ev.kind === "CATCH_FAIL")
      return `${ev.actorLabel} melempar ${BALL_CATCH_INFO[ev.ballId || "poke_ball"]?.name} ke ${ev.targetLabel}, namun lolos!`;
    return `${ev.actorLabel} memakai ${ev.moveName} ke ${ev.targetLabel} (-${ev.damage} HP${ev.effectivenessLabel ? `, ${ev.effectivenessLabel}` : ""}).`;
  }).join(" ") || `Giliran ${room.turnNumber} dimulai!`;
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
        const level = Math.max(10, Math.min(80, Math.round(Number(msg.level) || 25)));
        const partnerSpeciesId = pickRandomAreaWildSpecies(areaId, primarySpeciesId);
        const enemy0 = buildCoopWildEnemy(primarySpeciesId, level, 0);
        const enemy1 = buildCoopWildEnemy(partnerSpeciesId, level, 1);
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
          const active = member.team[member.activeIndex];
          if (!active || active.hp <= 0) return;
          const moveIdx = Math.max(0, Math.min(active.moves.length - 1, Number(action.moveIndex) || 0));
          const targetIdx = action.targetEnemyIndex === 1 ? 1 : 0;
          member.pendingAction = { kind: "MOVE", moveIndex: moveIdx, targetEnemyIndex: targetIdx };
        } else if (action.kind === "CATCH") {
          const ballId = action.ballId;
          if (!ballId || !BALL_CATCH_INFO[ballId] || (member.balls[ballId] || 0) <= 0) return;
          const targetIdx = action.targetEnemyIndex === 1 ? 1 : 0;
          const targetEnemy = cRoom.enemies[targetIdx];
          if (!targetEnemy || targetEnemy.status !== "ACTIVE") return;
          member.pendingAction = { kind: "CATCH", ballId, targetEnemyIndex: targetIdx };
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
          pendingAction: null,
          needSwitchOnly: false
        };
        const sideB = {
          uid: player.uid,
          displayName: player.displayName,
          pvpRating: player.pvpRating,
          activeIndex: 0,
          team: player.team.map((p) => ({ ...p, hp: p.maxHp })),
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
          const active = side.team[side.activeIndex];
          if (!active || active.hp <= 0) return;
          const moveIdx = Math.max(0, Math.min(active.moves.length - 1, Number(action.moveIndex) || 0));
          side.pendingAction = { kind: "MOVE", moveIndex: moveIdx };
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
