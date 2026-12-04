import { GARDEN_ORIGIN, WORLD_HEIGHT, WORLD_WIDTH } from '../data/gameData';
import { AreaId, BuildingId } from '../types/game';
import { getCachedAsset, loadSpriteAsset } from './imageCache';

export const TILESET_PATH = '/assets/aistudio/tileset-1_8bb36b33.png';
export const TILESET_2_PATH = '/assets/aistudio/tileset-2_9d72099b.png';
export const TILESET_3_PATH = '/assets/aistudio/tileset-3_964fe895.png';

export type TilesetSpriteKey =
  | 'building_rumah_player'
  | 'building_poke_market'
  | 'building_poke_center'
  | 'building_training_center'
  | 'cabin_small'
  | 'stone_manor'
  | 'shop_plain'
  | 'pine_tree'
  | 'oak_tree'
  | 'orange_tree'
  | 'flower_bush'
  | 'yellow_bush'
  | 'hedge_u'
  | 'dark_rock'
  | 'gray_rock'
  | 'small_rock'
  | 'stairs'
  | 'gate'
  | 'fence_loop'
  | 'signpost'
  | 'pond'
  | 'water_rock'
  | 'bridge_vert'
  | 'cliff_mound'
  | 'cliff_cave'
  | 'cliff_crater'
  | 'cliff_ledge'
  | 'tile_grass'
  | 'tile_grass_flower'
  | 'tile_soil'
  | 'tile_sand_path'
  | 'tile_sand_oval'
  | 'tile_water'
  // Aset Kota Pasar dari tileset-2
  | 'city_mart'
  | 'city_brick_tan'
  | 'city_brick_brown'
  | 'city_twin_buildings'
  | 'city_bakery_cafe'
  | 'city_lamp'
  | 'city_bench_front'
  | 'city_hedge_2trees'
  | 'city_hedge_wide'
  | 'city_road_v'
  | 'city_road_v_zebra'
  | 'city_zebra_stripes'
  | 'city_road_h'
  | 'city_road_h_cap_r'
  | 'city_road_cross'
  // Aset Kota Megapolitan dari tileset-3
  | 'metro_road_v'
  | 'metro_road_v_zebra'
  | 'metro_zebra_stripes'
  | 'metro_road_h'
  | 'metro_road_h_cap_r'
  | 'metro_road_cross'
  | 'metro_skybridge_overpass'
  | 'metro_skybridge_top'
  | 'metro_skyscraper_blue'
  | 'metro_skyscraper_beige'
  | 'metro_tower_glass_mid'
  | 'metro_apt_complex'
  | 'metro_glass_mall'
  | 'metro_warehouse'
  | 'metro_bus_plaza'
  | 'metro_bus_shelter'
  | 'metro_subway_stairs'
  | 'metro_escalator'
  | 'metro_vending_pair'
  | 'metro_atm_kiosk'
  | 'metro_billboard'
  | 'metro_lamp_double'
  | 'metro_lamp_park'
  | 'metro_bench'
  | 'metro_trash_gray'
  | 'metro_bike_rack'
  | 'metro_hedge_trees';

export interface TilesetCollisionBox {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export interface ScenePropPlacement {
  id: string;
  sprite: TilesetSpriteKey;
  x: number;
  y: number;
  w: number;
  h: number;
  sortYOffset?: number;
  hasNightWindows?: boolean;
  /** Kotak kolisi opsional di ruang dunia (jika ada, pemain & AI akan mengitarinya) */
  collisionInset?: { left: number; top: number; right: number; bottom: number };
}

export interface AreaRoadSegment {
  x: number;
  y: number;
  w: number;
  h: number;
  style: 'dirt' | 'stone' | 'soil' | 'dock' | 'asphalt';
}

export interface AreaWaterRect {
  x: number;
  y: number;
  w: number;
  h: number;
  hasBridgeAtX?: number[];
  collision?: boolean;
}

export interface AreaSceneDefinition {
  baseStyle: 'meadow' | 'town' | 'highland' | 'coast' | 'sanctuary';
  roads: AreaRoadSegment[];
  waterRects: AreaWaterRect[];
  props: ScenePropPlacement[];
}

interface SpriteSliceDef {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
  opaque?: boolean;
  source?: 'tileset1' | 'tileset2' | 'tileset3';
}

const SLICE_DEFS: Record<TilesetSpriteKey, SpriteSliceDef> = {
  // 4 Bangunan Utama Game (100% dari tileset-1 yang diunggah)
  building_rumah_player: { sx: 0, sy: 320, sw: 96, sh: 104 },
  building_poke_market: { sx: 112, sy: 432, sw: 80, sh: 112 },
  building_poke_center: { sx: 192, sy: 64, sw: 112, sh: 112 },
  building_training_center: { sx: 208, sy: 256, sw: 160, sh: 136 },

  // Bangunan Desa / Kota Pendukung (tileset-1)
  cabin_small: { sx: 144, sy: 176, sw: 64, sh: 80 },
  stone_manor: { sx: 104, sy: 321, sw: 96, sh: 103 },
  shop_plain: { sx: 16, sy: 447, sw: 80, sh: 98 },

  // Pepohonan & Semak (tileset-1)
  pine_tree: { sx: 312, sy: 16, sw: 48, sh: 74 },
  oak_tree: { sx: 81, sy: 243, sw: 63, sh: 75 },
  orange_tree: { sx: 32, sy: 208, sw: 64, sh: 64 },
  flower_bush: { sx: 80, sy: 144, sw: 32, sh: 32 },
  yellow_bush: { sx: 288, sy: 33, sw: 16, sh: 31 },
  hedge_u: { sx: 80, sy: 176, sw: 64, sh: 48 },

  // Batu, Pagar, Tangga, Gerbang, Tebing & Air (tileset-1)
  dark_rock: { sx: 0, sy: 34, sw: 30, sh: 30 },
  gray_rock: { sx: 177, sy: 17, sw: 31, sh: 31 },
  small_rock: { sx: 193, sy: 48, sw: 17, sh: 16 },
  stairs: { sx: 208, sy: 27, sw: 48, sh: 37 },
  gate: { sx: 256, sy: 16, sw: 39, sh: 47 },
  fence_loop: { sx: 209, sy: 202, sw: 45, sh: 52 },
  signpost: { sx: 17, sy: 88, sw: 30, sh: 23 },
  pond: { sx: 32, sy: 144, sw: 48, sh: 60 },
  water_rock: { sx: 0, sy: 144, sw: 32, sh: 20 },
  bridge_vert: { sx: 0, sy: 164, sw: 32, sh: 28 },
  cliff_mound: { sx: 48, sy: 48, sw: 64, sh: 48 },
  cliff_cave: { sx: 96, sy: 100, sw: 48, sh: 44 },
  cliff_crater: { sx: 144, sy: 96, sw: 48, sh: 36 },
  cliff_ledge: { sx: 48, sy: 96, sw: 48, sh: 48 },

  // Ubin Permukaan Tanah & Air (tileset-1)
  tile_grass: { sx: 288, sy: 176, sw: 48, sh: 48, opaque: true },
  tile_grass_flower: { sx: 16, sy: 0, sw: 32, sh: 32 },
  tile_soil: { sx: 304, sy: 128, sw: 48, sh: 48, opaque: true },
  tile_sand_path: { sx: 120, sy: 152, sw: 16, sh: 16, opaque: true },
  tile_sand_oval: { sx: 150, sy: 130, sw: 48, sh: 48 },
  tile_water: { sx: 40, sy: 168, sw: 32, sh: 32, opaque: true },

  // Bangunan & Properti Kota Pasar (tileset-2)
  city_mart: { sx: 260, sy: 601, sw: 213, sh: 197, source: 'tileset2' },
  city_brick_tan: { sx: 498, sy: 601, sw: 174, sh: 249, source: 'tileset2' },
  city_brick_brown: { sx: 694, sy: 601, sw: 188, sh: 249, source: 'tileset2' },
  city_twin_buildings: { sx: 298, sy: 856, sw: 300, sh: 277, source: 'tileset2' },
  city_bakery_cafe: { sx: 647, sy: 918, sw: 224, sh: 182, source: 'tileset2' },
  city_lamp: { sx: 677, sy: 156, sw: 22, sh: 92, source: 'tileset2' },
  city_bench_front: { sx: 747, sy: 466, sw: 69, sh: 36, source: 'tileset2' },
  city_hedge_2trees: { sx: 495, sy: 1, sw: 186, sh: 115, source: 'tileset2' },
  city_hedge_wide: { sx: 301, sy: 1, sw: 195, sh: 99, source: 'tileset2' },
  city_road_v: { sx: 47, sy: 800, sw: 202, sh: 44, source: 'tileset2' },
  city_road_v_zebra: { sx: 47, sy: 942, sw: 202, sh: 58, source: 'tileset2' },
  city_zebra_stripes: { sx: 91, sy: 946, sw: 109, sh: 50, source: 'tileset2' },
  city_road_h: { sx: 530, sy: 123, sw: 52, sh: 202, source: 'tileset2' },
  city_road_h_cap_r: { sx: 575, sy: 123, sw: 24, sh: 202, source: 'tileset2' },
  city_road_cross: { sx: 0, sy: 95, sw: 295, sh: 256, source: 'tileset2' },

  // Bangunan, Jalan & Infrastruktur Megapolitan (tileset-3)
  metro_road_v: { sx: 48, sy: 760, sw: 201, sh: 80, source: 'tileset3' },
  metro_road_v_zebra: { sx: 48, sy: 900, sw: 201, sh: 105, source: 'tileset3' },
  metro_zebra_stripes: { sx: 91, sy: 948, sw: 109, sh: 48, source: 'tileset3' },
  metro_road_h: { sx: 500, sy: 123, sw: 44, sh: 190, source: 'tileset3' },
  metro_road_h_cap_r: { sx: 570, sy: 123, sw: 28, sh: 190, source: 'tileset3' },
  metro_road_cross: { sx: 0, sy: 72, sw: 295, sh: 284, source: 'tileset3' },
  metro_skybridge_overpass: { sx: 47, sy: 446, sw: 352, sh: 125, source: 'tileset3' },
  metro_skybridge_top: { sx: 249, sy: 35, sw: 430, sh: 85, source: 'tileset3' },
  metro_skyscraper_blue: { sx: 680, sy: 10, sw: 71, sh: 341, source: 'tileset3' },
  metro_skyscraper_beige: { sx: 752, sy: 19, sw: 144, sh: 334, source: 'tileset3' },
  metro_tower_glass_mid: { sx: 613, sy: 179, sw: 65, sh: 177, source: 'tileset3' },
  metro_apt_complex: { sx: 498, sy: 601, sw: 396, sh: 249, source: 'tileset3' },
  metro_glass_mall: { sx: 297, sy: 855, sw: 314, sh: 256, source: 'tileset3' },
  metro_warehouse: { sx: 659, sy: 880, sw: 228, sh: 256, source: 'tileset3' },
  metro_bus_plaza: { sx: 267, sy: 606, sw: 206, sh: 194, source: 'tileset3' },
  metro_bus_shelter: { sx: 495, sy: 345, sw: 103, sh: 101, source: 'tileset3' },
  metro_subway_stairs: { sx: 250, sy: 280, sw: 136, sh: 120, source: 'tileset3' },
  metro_escalator: { sx: 495, sy: 445, sw: 103, sh: 130, source: 'tileset3' },
  metro_vending_pair: { sx: 404, sy: 514, sw: 88, sh: 62, source: 'tileset3' },
  metro_atm_kiosk: { sx: 623, sy: 350, sw: 40, sh: 67, source: 'tileset3' },
  metro_billboard: { sx: 760, sy: 367, sw: 80, sh: 66, source: 'tileset3' },
  metro_lamp_double: { sx: 651, sy: 457, sw: 75, sh: 58, source: 'tileset3' },
  metro_lamp_park: { sx: 850, sy: 350, sw: 32, sh: 88, source: 'tileset3' },
  metro_bench: { sx: 749, sy: 475, sw: 48, sh: 33, source: 'tileset3' },
  metro_trash_gray: { sx: 816, sy: 474, sw: 25, sh: 39, source: 'tileset3' },
  metro_bike_rack: { sx: 700, sy: 541, sw: 97, sh: 34, source: 'tileset3' },
  metro_hedge_trees: { sx: 0, sy: 600, sw: 46, sh: 250, source: 'tileset3' },
};

const BUILDING_SPRITE_KEYS: Record<BuildingId, TilesetSpriteKey> = {
  rumah_player: 'building_rumah_player',
  poke_market: 'building_poke_market',
  poke_center_mart: 'building_poke_center',
  poke_training_center: 'building_training_center',
};

let tileset1Ready = false;
let tileset2Ready = false;
let tileset3Ready = false;
let cleanedFullCanvas: HTMLCanvasElement | null = null;
let rawFullCanvas: HTMLCanvasElement | null = null;
let rawTileset2Canvas: HTMLCanvasElement | null = null;
let rawTileset3Canvas: HTMLCanvasElement | null = null;
const spriteCache = new Map<TilesetSpriteKey, HTMLCanvasElement>();
const areaTerrainCache = new Map<string, HTMLCanvasElement>();

function isCheckerLavender(r: number, g: number, b: number): boolean {
  return Math.abs(r - 200) <= 4 && Math.abs(g - 191) <= 4 && Math.abs(b - 231) <= 4;
}

function isCheckerWhite(r: number, g: number, b: number): boolean {
  return r >= 252 && g >= 252 && b >= 252;
}

function createCleanTilesetCanvas(img: HTMLImageElement | HTMLCanvasElement): {
  raw: HTMLCanvasElement;
  clean: HTMLCanvasElement;
} {
  const w = img instanceof HTMLImageElement ? img.naturalWidth || img.width : img.width;
  const h = img instanceof HTMLImageElement ? img.naturalHeight || img.height : img.height;

  const raw = document.createElement('canvas');
  raw.width = w;
  raw.height = h;
  const rawCtx = raw.getContext('2d');
  if (rawCtx && w > 0 && h > 0) {
    rawCtx.drawImage(img, 0, 0);
  }

  const clean = document.createElement('canvas');
  clean.width = w;
  clean.height = h;
  const cleanCtx = clean.getContext('2d');
  if (!cleanCtx || w === 0 || h === 0) {
    return { raw, clean };
  }
  cleanCtx.drawImage(raw, 0, 0);

  const imgData = cleanCtx.getImageData(0, 0, w, h);
  const data = imgData.data;
  const visited = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;

  const trySeed = (px: number, py: number, allowWhite: boolean) => {
    if (px < 0 || px >= w || py < 0 || py >= h) return;
    const pos = py * w + px;
    if (visited[pos]) return;
    const idx = pos * 4;
    const r = data[idx];
    const g = data[idx + 1];
    const b = data[idx + 2];
    if (isCheckerLavender(r, g, b) || (allowWhite && isCheckerWhite(r, g, b))) {
      visited[pos] = 1;
      queue[tail++] = pos;
    }
  };

  // Seed dari seluruh piksel lavender (termasuk sela pagar & semak tertutup) + tepi luar
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const isBorder = x === 0 || y === 0 || x === w - 1 || y === h - 1;
      trySeed(x, y, isBorder);
    }
  }

  while (head < tail) {
    const pos = queue[head++];
    const idx = pos * 4;
    data[idx + 3] = 0;
    const x = pos % w;
    const y = (pos - x) / w;
    trySeed(x + 1, y, true);
    trySeed(x - 1, y, true);
    trySeed(x, y + 1, true);
    trySeed(x, y - 1, true);
  }

  cleanCtx.putImageData(imgData, 0, 0);
  return { raw, clean };
}

function createRawCanvas(img: HTMLImageElement | HTMLCanvasElement): HTMLCanvasElement {
  const w = img instanceof HTMLImageElement ? img.naturalWidth || img.width : img.width;
  const h = img instanceof HTMLImageElement ? img.naturalHeight || img.height : img.height;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx && w > 0 && h > 0) {
    ctx.drawImage(img, 0, 0);
  }
  return canvas;
}

function sliceSprite(
  source: HTMLCanvasElement,
  def: SpriteSliceDef,
  key: TilesetSpriteKey
): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = def.sw;
  c.height = def.sh;
  const ctx = c.getContext('2d');
  if (ctx && source.width > 0 && source.height > 0) {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(source, def.sx, def.sy, def.sw, def.sh, 0, 0, def.sw, def.sh);

    // Ubah teks papan toko "COCINA" menjadi "MARKET" agar sesuai Poke Market
    if (key === 'building_poke_market') {
      ctx.fillStyle = '#3D9659';
      ctx.fillRect(8, 63, 64, 9);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 8px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('MARKET', 40, 68);
    }

    // Bersihkan tepi plaza bata di kanan-bawah persimpangan & ubah garis marka kuning menjadi putih
    if (key === 'city_road_cross') {
      ctx.clearRect(249, 217, 46, 40);
      const imgData = ctx.getImageData(0, 0, c.width, c.height);
      const data = imgData.data;
      for (let i = 0; i < data.length; i += 4) {
        const a = data[i + 3];
        if (a < 20) continue;
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        if (r > 155 && g > 130 && b < 118 && r - b > 45) {
          data[i] = 238;
          data[i + 1] = 241;
          data[i + 2] = 246;
        }
      }
      ctx.putImageData(imgData, 0, 0);
    }
    // Bersihkan tepi luar persimpangan Area 1B (pohon kiri bawah & plaza bata kanan bawah) sambil mempertahankan lampu lalu lintas
    if (key === 'metro_road_cross') {
      ctx.clearRect(0, 241, 46, 44);
      ctx.clearRect(272, 241, 24, 44);
      ctx.clearRect(249, 255, 46, 30);
    }
  }
  return c;
}

export function ensureTilesetReady(): boolean {
  if (!tileset1Ready) {
    const img1 = getCachedAsset(TILESET_PATH, false);
    if (!img1) {
      void loadSpriteAsset(TILESET_PATH, false);
    } else {
      const w = img1 instanceof HTMLImageElement ? img1.naturalWidth || img1.width : img1.width;
      if (w > 0) {
        const { raw, clean } = createCleanTilesetCanvas(img1);
        rawFullCanvas = raw;
        cleanedFullCanvas = clean;
        (Object.keys(SLICE_DEFS) as TilesetSpriteKey[]).forEach((key) => {
          const def = SLICE_DEFS[key];
          if ((def.source || 'tileset1') === 'tileset1') {
            const src = def.opaque ? rawFullCanvas! : cleanedFullCanvas!;
            spriteCache.set(key, sliceSprite(src, def, key));
          }
        });
        tileset1Ready = true;
        areaTerrainCache.clear();
      }
    }
  }

  if (!tileset2Ready) {
    const img2 = getCachedAsset(TILESET_2_PATH, false);
    if (!img2) {
      void loadSpriteAsset(TILESET_2_PATH, false);
    } else {
      const w2 = img2 instanceof HTMLImageElement ? img2.naturalWidth || img2.width : img2.width;
      if (w2 > 0) {
        rawTileset2Canvas = createRawCanvas(img2);
        (Object.keys(SLICE_DEFS) as TilesetSpriteKey[]).forEach((key) => {
          const def = SLICE_DEFS[key];
          if (def.source === 'tileset2') {
            spriteCache.set(key, sliceSprite(rawTileset2Canvas!, def, key));
          }
        });
        tileset2Ready = true;
        areaTerrainCache.clear();
      }
    }
  }

  if (!tileset3Ready) {
    const img3 = getCachedAsset(TILESET_3_PATH, false);
    if (!img3) {
      void loadSpriteAsset(TILESET_3_PATH, false);
    } else {
      const w3 = img3 instanceof HTMLImageElement ? img3.naturalWidth || img3.width : img3.width;
      if (w3 > 0) {
        rawTileset3Canvas = createRawCanvas(img3);
        (Object.keys(SLICE_DEFS) as TilesetSpriteKey[]).forEach((key) => {
          const def = SLICE_DEFS[key];
          if (def.source === 'tileset3') {
            spriteCache.set(key, sliceSprite(rawTileset3Canvas!, def, key));
          }
        });
        tileset3Ready = true;
        areaTerrainCache.clear();
      }
    }
  }

  return tileset1Ready && tileset2Ready && tileset3Ready;
}

export function getTilesetSprite(key: TilesetSpriteKey): HTMLCanvasElement | null {
  ensureTilesetReady();
  return spriteCache.get(key) || null;
}

export function getTilesetBuildingCanvas(buildingId: BuildingId): HTMLCanvasElement | null {
  const key = BUILDING_SPRITE_KEYS[buildingId];
  return getTilesetSprite(key);
}

// Komposisi unik & proporsional untuk seluruh 7 area (2400 × 1350 px)
export const AREA_SCENE_LAYOUTS: Record<AreaId, AreaSceneDefinition> = {
  area_0: {
    baseStyle: 'meadow',
    roads: [
      // Sumbu vertikal utama: Menghubungkan Portal Area 1A di Utara (1193, 73) ke Portal Area 3A di Selatan (1193, 1279)
      { x: 1137, y: 40, w: 112, h: 1270, style: 'dirt' },
      // Cabang Timur Tengah: Menghubungkan sumbu utama ke pintu Rumah Player (1727, 508) & Kebun
      { x: 1137, y: 460, w: 643, h: 96, style: 'dirt' },
      // Cabang Timur Bawah: Menghubungkan sumbu utama ke Portal Area 2A di Timur (2323, 1108)
      { x: 1137, y: 1060, w: 1213, h: 96, style: 'dirt' },
    ],
    waterRects: [],
    props: [],
  },

  area_1: {
    baseStyle: 'town',
    roads: [
      // Jalan aspal utama Utara–Selatan: Menghubungkan Portal Area 1B (1193, 73) & Portal Area 00 (1193, 1279)
      { x: 1092, y: 36, w: 202, h: 1278, style: 'asphalt' },
      // Jalan aspal Pasar Timur–Barat: Tepat di depan Poke Market (doorY: 490) & deretan toko kota
      { x: 200, y: 490, w: 1998, h: 178, style: 'asphalt' },
    ],
    waterRects: [],
    props: [
      // === DERETAN GEDUNG KOTA SISI BARAT JALAN UTAMA (UTARA) ===
      {
        id: 'a1_b_twin_nw',
        sprite: 'city_twin_buildings',
        x: 245,
        y: 213,
        w: 300,
        h: 277,
        hasNightWindows: true,
        collisionInset: { left: 10, top: 72, right: 10, bottom: 8 },
      },
      {
        id: 'a1_b_brown_nw',
        sprite: 'city_brick_brown',
        x: 585,
        y: 241,
        w: 188,
        h: 249,
        hasNightWindows: true,
        collisionInset: { left: 8, top: 68, right: 18, bottom: 8 },
      },
      {
        id: 'a1_b_bakery_upper_nw',
        sprite: 'city_bakery_cafe',
        x: 585,
        y: 36,
        w: 224,
        h: 182,
        hasNightWindows: true,
        collisionInset: { left: 10, top: 56, right: 14, bottom: 8 },
      },
      {
        id: 'a1_hedge_nw',
        sprite: 'city_hedge_wide',
        x: 295,
        y: 92,
        w: 195,
        h: 99,
        collisionInset: { left: 8, top: 32, right: 8, bottom: 8 },
      },
      {
        id: 'a1_b_tan_ns_nw',
        sprite: 'city_brick_tan',
        x: 855,
        y: 68,
        w: 174,
        h: 249,
        hasNightWindows: true,
        collisionInset: { left: 8, top: 68, right: 8, bottom: 8 },
      },

      // === DERETAN GEDUNG PASAR SISI TIMUR (MENGAPIT POKE MARKET) ===
      {
        id: 'a1_b_mart_ne',
        sprite: 'city_mart',
        x: 1560,
        y: 293,
        w: 213,
        h: 197,
        hasNightWindows: true,
        collisionInset: { left: 8, top: 58, right: 8, bottom: 8 },
      },
      {
        id: 'a1_b_tan_ne',
        sprite: 'city_brick_tan',
        x: 1815,
        y: 241,
        w: 174,
        h: 249,
        hasNightWindows: true,
        collisionInset: { left: 8, top: 68, right: 8, bottom: 8 },
      },
      {
        id: 'a1_b_bakery_ne',
        sprite: 'city_bakery_cafe',
        x: 2025,
        y: 308,
        w: 224,
        h: 182,
        hasNightWindows: true,
        collisionInset: { left: 10, top: 56, right: 14, bottom: 8 },
      },
      {
        id: 'a1_hedge_ne_1',
        sprite: 'city_hedge_2trees',
        x: 1580,
        y: 118,
        w: 186,
        h: 115,
        collisionInset: { left: 10, top: 45, right: 10, bottom: 8 },
      },
      {
        id: 'a1_hedge_ne_2',
        sprite: 'city_hedge_2trees',
        x: 1810,
        y: 118,
        w: 186,
        h: 115,
        collisionInset: { left: 10, top: 45, right: 10, bottom: 8 },
      },

      // === DERETAN GEDUNG KOTA SISI BARAT (SELATAN JALAN PASAR & KIRI JALAN UTAMA) ===
      {
        id: 'a1_b_tan_sw',
        sprite: 'city_brick_tan',
        x: 245,
        y: 690,
        w: 174,
        h: 249,
        hasNightWindows: true,
        collisionInset: { left: 8, top: 68, right: 8, bottom: 8 },
      },
      {
        id: 'a1_b_mart_sw',
        sprite: 'city_mart',
        x: 500,
        y: 680,
        w: 213,
        h: 197,
        hasNightWindows: true,
        collisionInset: { left: 8, top: 58, right: 8, bottom: 8 },
      },
      {
        id: 'a1_b_bakery_ns_sw',
        sprite: 'city_bakery_cafe',
        x: 845,
        y: 742,
        w: 224,
        h: 182,
        hasNightWindows: true,
        collisionInset: { left: 10, top: 56, right: 14, bottom: 8 },
      },
      {
        id: 'a1_b_brown_ns_sw',
        sprite: 'city_brick_brown',
        x: 860,
        y: 970,
        w: 188,
        h: 249,
        hasNightWindows: true,
        collisionInset: { left: 8, top: 68, right: 18, bottom: 8 },
      },

      // === DERETAN GEDUNG KOTA SISI TIMUR (SELATAN JALAN PASAR & KANAN JALAN UTAMA) ===
      {
        id: 'a1_b_tan_ns_se',
        sprite: 'city_brick_tan',
        x: 1326,
        y: 702,
        w: 174,
        h: 249,
        hasNightWindows: true,
        collisionInset: { left: 8, top: 68, right: 8, bottom: 8 },
      },
      {
        id: 'a1_b_bakery_ns_se',
        sprite: 'city_bakery_cafe',
        x: 1326,
        y: 985,
        w: 224,
        h: 182,
        hasNightWindows: true,
        collisionInset: { left: 10, top: 56, right: 14, bottom: 8 },
      },
      {
        id: 'a1_b_twin_se',
        sprite: 'city_twin_buildings',
        x: 1630,
        y: 680,
        w: 280,
        h: 258,
        hasNightWindows: true,
        collisionInset: { left: 10, top: 68, right: 10, bottom: 8 },
      },
      {
        id: 'a1_b_mart_se',
        sprite: 'city_mart',
        x: 1965,
        y: 684,
        w: 213,
        h: 197,
        hasNightWindows: true,
        collisionInset: { left: 8, top: 58, right: 8, bottom: 8 },
      },

      // === LAMPU JALAN & BANGKU TROTOAR DARI TILESET-2 ===
      { id: 'a1_lamp_nw_0', sprite: 'city_lamp', x: 218, y: 436, w: 18, h: 76 },
      { id: 'a1_lamp_nw_1', sprite: 'city_lamp', x: 556, y: 436, w: 18, h: 76 },
      { id: 'a1_lamp_nw_2', sprite: 'city_lamp', x: 840, y: 436, w: 18, h: 76 },
      { id: 'a1_lamp_ne_1', sprite: 'city_lamp', x: 1528, y: 436, w: 18, h: 76 },
      { id: 'a1_lamp_ne_2', sprite: 'city_lamp', x: 1785, y: 436, w: 18, h: 76 },
      { id: 'a1_lamp_ne_3', sprite: 'city_lamp', x: 1998, y: 436, w: 18, h: 76 },
      { id: 'a1_lamp_ns_n1', sprite: 'city_lamp', x: 1104, y: 245, w: 18, h: 76 },
      { id: 'a1_lamp_ns_n2', sprite: 'city_lamp', x: 1264, y: 245, w: 18, h: 76 },
      { id: 'a1_lamp_ns_s1', sprite: 'city_lamp', x: 1104, y: 740, w: 18, h: 76 },
      { id: 'a1_lamp_ns_s2', sprite: 'city_lamp', x: 1264, y: 740, w: 18, h: 76 },
      { id: 'a1_lamp_ns_s3', sprite: 'city_lamp', x: 1104, y: 970, w: 18, h: 76 },
      { id: 'a1_lamp_ns_s4', sprite: 'city_lamp', x: 1264, y: 970, w: 18, h: 76 },
      { id: 'a1_bench_nw', sprite: 'city_bench_front', x: 782, y: 478, w: 54, h: 28 },
      { id: 'a1_bench_sw', sprite: 'city_bench_front', x: 428, y: 626, w: 54, h: 28 },
      { id: 'a1_bench_se', sprite: 'city_bench_front', x: 1922, y: 626, w: 54, h: 28 },
    ],
  },

  area_1b: {
    baseStyle: 'town',
    roads: [
      // 4 Jalan Aspal Vertikal Utama (hanya jalur tengah x=1092 menerus ke Portal Area 1A di 1193, 1279)
      { x: 100, y: 36, w: 202, h: 1209, style: 'asphalt' },
      { x: 690, y: 36, w: 202, h: 1209, style: 'asphalt' },
      { x: 1092, y: 36, w: 202, h: 1278, style: 'asphalt' },
      { x: 1745, y: 36, w: 202, h: 1209, style: 'asphalt' },
      // 3 Jalan Aspal Horizontal Utama terhubung penuh antara jalan vertikal Barat dan Timur (tanpa ujung buntu)
      { x: 100, y: 36, w: 1847, h: 190, style: 'asphalt' },
      { x: 100, y: 570, w: 1847, h: 190, style: 'asphalt' },
      { x: 100, y: 1055, w: 1847, h: 190, style: 'asphalt' },
    ],
    waterRects: [],
    props: [
      // === FASILITAS TROTOAR DI SEKITAR POKE CENTER & MART (BLOK 1,1) ===
      { id: 'a1b_atm_center', sprite: 'metro_atm_kiosk', x: 310, y: 452, w: 34, h: 58, collisionInset: { left: 4, top: 24, right: 4, bottom: 4 } },
      { id: 'a1b_vending_center', sprite: 'metro_vending_pair', x: 648, y: 500, w: 38, h: 48, collisionInset: { left: 4, top: 18, right: 4, bottom: 4 } },
      { id: 'a1b_bench_center', sprite: 'metro_bench', x: 355, y: 234, w: 48, h: 33 },
      { id: 'a1b_bike_center', sprite: 'metro_bike_rack', x: 562, y: 234, w: 80, h: 28 },

      // === DISTRIK MENARA KACA TENGAH-BARAT (BLOK 2,1: x=892..1092, y=226..570) ===
      {
        id: 'a1b_sky_blue_nw',
        sprite: 'metro_skyscraper_blue',
        x: 902,
        y: 230,
        w: 88,
        h: 334,
        hasNightWindows: true,
        collisionInset: { left: 8, top: 150, right: 8, bottom: 8 },
      },
      {
        id: 'a1b_tower_mid_nw',
        sprite: 'metro_tower_glass_mid',
        x: 998,
        y: 298,
        w: 86,
        h: 266,
        hasNightWindows: true,
        collisionInset: { left: 8, top: 100, right: 8, bottom: 8 },
      },

      // === KOMPLEKS APARTEMEN & STASIUN BAWAH TANAH (BLOK 3,1: x=1294..1745, y=226..570) ===
      {
        id: 'a1b_apt_central',
        sprite: 'metro_apt_complex',
        x: 1304,
        y: 232,
        w: 340,
        h: 214,
        hasNightWindows: true,
        collisionInset: { left: 10, top: 72, right: 10, bottom: 8 },
      },
      {
        id: 'a1b_escalator_central',
        sprite: 'metro_escalator',
        x: 1652,
        y: 242,
        w: 86,
        h: 108,
        collisionInset: { left: 8, top: 32, right: 8, bottom: 8 },
      },
      {
        id: 'a1b_subway_central',
        sprite: 'metro_subway_stairs',
        x: 1312,
        y: 468,
        w: 118,
        h: 96,
        sortYOffset: -96,
      },
      {
        id: 'a1b_billboard_central',
        sprite: 'metro_billboard',
        x: 1446,
        y: 492,
        w: 80,
        h: 66,
        collisionInset: { left: 8, top: 38, right: 8, bottom: 4 },
      },
      {
        id: 'a1b_vending_central',
        sprite: 'metro_vending_pair',
        x: 1544,
        y: 500,
        w: 84,
        h: 58,
        collisionInset: { left: 6, top: 24, right: 6, bottom: 4 },
      },
      {
        id: 'a1b_atm_central',
        sprite: 'metro_atm_kiosk',
        x: 1646,
        y: 494,
        w: 38,
        h: 64,
        collisionInset: { left: 4, top: 24, right: 4, bottom: 4 },
      },

      // === DISTRIK PENCAKAR LANGIT TIMUR LAUT (BLOK 4,1: x=1947..2400, y=226..570) ===
      {
        id: 'a1b_sky_beige_ne',
        sprite: 'metro_skyscraper_beige',
        x: 1960,
        y: 230,
        w: 144,
        h: 334,
        hasNightWindows: true,
        collisionInset: { left: 10, top: 150, right: 10, bottom: 8 },
      },
      {
        id: 'a1b_sky_blue_ne',
        sprite: 'metro_skyscraper_blue',
        x: 2116,
        y: 230,
        w: 84,
        h: 334,
        hasNightWindows: true,
        collisionInset: { left: 8, top: 150, right: 8, bottom: 8 },
      },
      {
        id: 'a1b_warehouse_ne',
        sprite: 'metro_warehouse',
        x: 2212,
        y: 326,
        w: 178,
        h: 238,
        hasNightWindows: true,
        collisionInset: { left: 10, top: 88, right: 10, bottom: 8 },
      },
      { id: 'a1b_vending_ne', sprite: 'metro_vending_pair', x: 2216, y: 248, w: 72, h: 52, collisionInset: { left: 4, top: 18, right: 4, bottom: 4 } },
      { id: 'a1b_atm_ne', sprite: 'metro_atm_kiosk', x: 2298, y: 242, w: 36, h: 58, collisionInset: { left: 4, top: 20, right: 4, bottom: 4 } },
      { id: 'a1b_bench_ne', sprite: 'metro_bench', x: 2342, y: 266, w: 46, h: 33 },

      // === DISTRIK MALL KACA & ALUN-ALUN TROTOAR BARAT DAYA (BLOK 1,2: x=302..690, y=760..1055) ===
      {
        id: 'a1b_mall_sw',
        sprite: 'metro_glass_mall',
        x: 314,
        y: 774,
        w: 300,
        h: 246,
        hasNightWindows: true,
        collisionInset: { left: 12, top: 82, right: 12, bottom: 10 },
      },
      { id: 'a1b_atm_sw', sprite: 'metro_atm_kiosk', x: 632, y: 782, w: 36, h: 58, collisionInset: { left: 4, top: 22, right: 4, bottom: 4 } },
      { id: 'a1b_vending_sw', sprite: 'metro_vending_pair', x: 624, y: 856, w: 60, h: 46, collisionInset: { left: 4, top: 18, right: 4, bottom: 4 } },
      { id: 'a1b_bench_sw', sprite: 'metro_bench', x: 628, y: 922, w: 48, h: 33 },
      { id: 'a1b_bike_sw', sprite: 'metro_bike_rack', x: 622, y: 978, w: 62, h: 26 },

      // === DERETAN POHON BOULEVARD & PROPORSI TROTOAR ===
      { id: 'a1b_trees_w1', sprite: 'metro_hedge_trees', x: 24, y: 240, w: 46, h: 250, collisionInset: { left: 6, top: 20, right: 6, bottom: 10 } },
      { id: 'a1b_trees_w2', sprite: 'metro_hedge_trees', x: 24, y: 780, w: 46, h: 250, collisionInset: { left: 6, top: 20, right: 6, bottom: 10 } },
      { id: 'a1b_trees_e1', sprite: 'metro_hedge_trees', x: 2348, y: 780, w: 44, h: 240, collisionInset: { left: 6, top: 20, right: 6, bottom: 10 } },

      // === LAMPU JALAN MEGAPOLITAN & BANGKU TAMAN PLAZA ===
      { id: 'a1b_lamp_d1', sprite: 'metro_lamp_double', x: 396, y: 714, w: 60, h: 48 },
      { id: 'a1b_lamp_d2', sprite: 'metro_lamp_double', x: 560, y: 714, w: 60, h: 48 },
      { id: 'a1b_lamp_d3', sprite: 'metro_lamp_double', x: 1360, y: 716, w: 60, h: 48 },
      { id: 'a1b_lamp_d4', sprite: 'metro_lamp_double', x: 960, y: 714, w: 60, h: 48 },
      { id: 'a1b_lamp_p1', sprite: 'metro_lamp_park', x: 1102, y: 245, w: 24, h: 68 },
      { id: 'a1b_lamp_p2', sprite: 'metro_lamp_park', x: 1260, y: 245, w: 24, h: 68 },
      { id: 'a1b_lamp_p3', sprite: 'metro_lamp_park', x: 1102, y: 780, w: 24, h: 68 },
      { id: 'a1b_lamp_p4', sprite: 'metro_lamp_park', x: 1260, y: 780, w: 24, h: 68 },
      { id: 'a1b_lamp_p5', sprite: 'metro_lamp_park', x: 1444, y: 868, w: 24, h: 68 },
      { id: 'a1b_lamp_p6', sprite: 'metro_lamp_park', x: 1966, y: 780, w: 24, h: 68 },
      { id: 'a1b_bench_plaza_c', sprite: 'metro_bench', x: 1352, y: 1016, w: 48, h: 33 },
      { id: 'a1b_trash_plaza_c', sprite: 'metro_trash_gray', x: 1300, y: 1006, w: 24, h: 36 },
      { id: 'a1b_bench_plaza_e', sprite: 'metro_bench', x: 1954, y: 1018, w: 48, h: 33 },
      { id: 'a1b_trash_plaza_e', sprite: 'metro_trash_gray', x: 1962, y: 960, w: 24, h: 36 },
    ],
  },

  area_2a: {
    baseStyle: 'highland',
    roads: [
      { x: 35, y: 420, w: 1529, h: 77, style: 'dirt' },
      { x: 605, y: 163, w: 71, h: 604, style: 'dirt' },
    ],
    waterRects: [],
    props: [],
  },

  area_2b: {
    baseStyle: 'highland',
    roads: [
      { x: 35, y: 420, w: 871, h: 77, style: 'dirt' },
      { x: 755, y: 189, w: 80, h: 578, style: 'dirt' },
    ],
    waterRects: [],
    props: [],
  },

  area_3: {
    baseStyle: 'coast',
    roads: [
      { x: 747, y: 36, w: 98, h: 533, style: 'stone' },
      { x: 453, y: 415, w: 1102, h: 81, style: 'stone' },
      { x: 760, y: 541, w: 80, h: 234, style: 'dock' },
    ],
    waterRects: [],
    props: [],
  },

  area_3b: {
    baseStyle: 'sanctuary',
    roads: [
      { x: 35, y: 415, w: 765, h: 77, style: 'stone' },
      { x: 613, y: 271, w: 365, h: 352, style: 'stone' },
    ],
    waterRects: [],
    props: [],
  },
};

export function getAreaSceneProps(areaId: AreaId): ScenePropPlacement[] {
  return AREA_SCENE_LAYOUTS[areaId]?.props || [];
}

export function getAreaWaterRects(areaId: AreaId): AreaWaterRect[] {
  return AREA_SCENE_LAYOUTS[areaId]?.waterRects || [];
}

export function getTilesetStaticCollisionRects(areaId: AreaId): TilesetCollisionBox[] {
  const layout = AREA_SCENE_LAYOUTS[areaId];
  if (!layout) return [];
  const rects: TilesetCollisionBox[] = [];

  for (const prop of layout.props) {
    if (!prop.collisionInset) continue;
    rects.push({
      left: prop.x + prop.collisionInset.left,
      top: prop.y + prop.collisionInset.top,
      right: prop.x + prop.w - prop.collisionInset.right,
      bottom: prop.y + prop.h - prop.collisionInset.bottom,
    });
  }

  return rects;
}

function renderArea1AsphaltRoads(ctx: CanvasRenderingContext2D): void {
  const roadV = getTilesetSprite('city_road_v');
  const roadVZebra = getTilesetSprite('city_road_v_zebra');
  const zebraStripes = getTilesetSprite('city_zebra_stripes');
  const roadH = getTilesetSprite('city_road_h');
  const roadHCapR = getTilesetSprite('city_road_h_cap_r');
  const roadCross = getTilesetSprite('city_road_cross');

  // 1. Jalan Aspal Vertikal Utama (x = 1092..1294, y = 36..1314)
  if (roadV) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(1092, 36, 202, 1278);
    ctx.clip();
    ctx.imageSmoothingEnabled = false;
    for (let ty = 36; ty < 1314; ty += roadV.height) {
      ctx.drawImage(roadV, 1092, ty, 202, roadV.height);
    }
    ctx.restore();
  } else {
    ctx.fillStyle = '#C6C6C6';
    ctx.fillRect(1092, 36, 202, 1278);
    ctx.fillStyle = '#565656';
    ctx.fillRect(1134, 36, 116, 1278);
  }

  // 2. Jalan Aspal Pasar Horizontal (x = 200..2198, y = 490..668) + Tutup Ujung Bundar
  const hY = 490;
  const hHeight = 178;
  const capW = 22;
  if (roadH) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(200, hY, 1998, hHeight);
    ctx.clip();
    ctx.imageSmoothingEnabled = false;
    for (let tx = 200; tx < 2198; tx += roadH.width) {
      ctx.drawImage(roadH, tx, hY, roadH.width, hHeight);
    }
    ctx.restore();

    if (roadHCapR) {
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      // Ujung kanan membulat
      ctx.drawImage(roadHCapR, 2198, hY, capW, hHeight);
      // Ujung kiri membulat (dicerminkan)
      ctx.translate(200, hY);
      ctx.scale(-1, 1);
      ctx.drawImage(roadHCapR, 0, 0, capW, hHeight);
      ctx.restore();
    }
  } else {
    ctx.fillStyle = '#C6C6C6';
    ctx.fillRect(200, hY, 1998, hHeight);
    ctx.fillStyle = '#565656';
    ctx.fillRect(200, 534, 1998, 92);
  }

  // 3. Persimpangan 4 Arah & Zebra Cross Tengah dari tileset-2
  if (roadCross) {
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(roadCross, 1045, 465, 295, 226);
    ctx.restore();
  } else {
    ctx.fillStyle = '#565656';
    ctx.fillRect(1092, 534, 202, 92);
    ctx.fillRect(1134, 465, 116, 226);
  }

  // 4. Zebra Cross Tambahan (Utara Portal, Selatan Portal, & Penyeberangan Jalan Pasar)
  if (roadVZebra) {
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(roadVZebra, 1092, 212, 202, 58);
    ctx.drawImage(roadVZebra, 1092, 1062, 202, 58);
    ctx.restore();
  }

  if (zebraStripes) {
    const horizontalZebrasX = [532, 1012, 1322, 1522];
    for (const zx of horizontalZebrasX) {
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.translate(zx + 22, 577);
      ctx.rotate(Math.PI / 2);
      ctx.drawImage(zebraStripes, -45, -22, 90, 44);
      ctx.restore();
    }
  }

  // 5. Marka Garis Tepi Putih & Marka Tengah Putih di Jalan Aspal
  ctx.save();
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.85)';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([]);

  // Garis tepi putih jalan Utara–Selatan (terputus di persimpangan & zebra cross)
  const drawVEdges = (yStart: number, yEnd: number) => {
    ctx.beginPath();
    ctx.moveTo(1138, yStart);
    ctx.lineTo(1138, yEnd);
    ctx.moveTo(1246, yStart);
    ctx.lineTo(1246, yEnd);
    ctx.stroke();
  };
  drawVEdges(45, 210);
  drawVEdges(272, 465);
  drawVEdges(694, 1060);
  drawVEdges(1122, 1306);

  // Garis tepi putih jalan Pasar Timur–Barat
  const drawHEdges = (xStart: number, xEnd: number) => {
    ctx.beginPath();
    ctx.moveTo(xStart, 535);
    ctx.lineTo(xEnd, 535);
    ctx.moveTo(xStart, 621);
    ctx.lineTo(xEnd, 621);
    ctx.stroke();
  };
  drawHEdges(216, 530);
  drawHEdges(578, 1010);
  drawHEdges(1368, 1520);
  drawHEdges(1568, 2180);

  // Garis tengah putus-putus putih di Jalan Pasar Timur–Barat
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.9)';
  ctx.lineWidth = 4;
  ctx.setLineDash([22, 16]);
  const drawHDashedCenter = (xStart: number, xEnd: number) => {
    ctx.beginPath();
    ctx.moveTo(xStart, 578);
    ctx.lineTo(xEnd, 578);
    ctx.stroke();
  };
  drawHDashedCenter(224, 520);
  drawHDashedCenter(586, 998);
  drawHDashedCenter(1376, 1510);
  drawHDashedCenter(1576, 2174);
  ctx.restore();
}

function renderArea1BAsphaltRoads(ctx: CanvasRenderingContext2D): void {
  const roadV = getTilesetSprite('metro_road_v');
  const roadVZebra = getTilesetSprite('metro_road_v_zebra');
  const zebraStripes = getTilesetSprite('metro_zebra_stripes');
  const roadH = getTilesetSprite('metro_road_h');
  const roadCross = getTilesetSprite('metro_road_cross');

  // 1. Empat Jalan Aspal Vertikal Utama (hanya jalur tengah x=1092 menerus ke Portal Area 1A di Selatan)
  const vSegments = [
    { x: 100, y1: 36, y2: 1245 },
    { x: 690, y1: 36, y2: 1245 },
    { x: 1092, y1: 36, y2: 1314 },
    { x: 1745, y1: 36, y2: 1245 },
  ];
  for (const seg of vSegments) {
    if (roadV) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(seg.x, seg.y1, 202, seg.y2 - seg.y1);
      ctx.clip();
      ctx.imageSmoothingEnabled = false;
      for (let ty = seg.y1; ty < seg.y2; ty += roadV.height) {
        ctx.drawImage(roadV, seg.x, ty, 202, roadV.height);
      }
      ctx.restore();
    } else {
      ctx.fillStyle = '#C4C4C4';
      ctx.fillRect(seg.x, seg.y1, 202, seg.y2 - seg.y1);
      ctx.fillStyle = '#4C4C4C';
      ctx.fillRect(seg.x + 48, seg.y1, 108, seg.y2 - seg.y1);
    }
  }

  // 2. Tiga Jalan Aspal Horizontal Utama terhubung bersih antara Barat (x=100) & Timur (x=1947)
  const hYs = [36, 570, 1055];
  const hXStart = 100;
  const hWidth = 1847;
  const hHeight = 190;
  for (const hy of hYs) {
    if (roadH) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(hXStart, hy, hWidth, hHeight);
      ctx.clip();
      ctx.imageSmoothingEnabled = false;
      for (let tx = hXStart; tx < hXStart + hWidth; tx += roadH.width) {
        ctx.drawImage(roadH, tx, hy, roadH.width, hHeight);
      }
      ctx.restore();
    } else {
      ctx.fillStyle = '#C4C4C4';
      ctx.fillRect(hXStart, hy, hWidth, hHeight);
      ctx.fillStyle = '#4C4C4C';
      ctx.fillRect(hXStart, hy + 51, hWidth, 98);
    }

    // Marka garis tengah kuning putus-putus di sepanjang jalan horizontal
    ctx.save();
    ctx.strokeStyle = '#C4A763';
    ctx.lineWidth = 4;
    ctx.setLineDash([28, 22]);
    ctx.beginPath();
    ctx.moveTo(hXStart + 52, hy + 103);
    ctx.lineTo(hXStart + hWidth - 52, hy + 103);
    ctx.stroke();
    ctx.restore();
  }

  const drawVerticalSegmentAt = (vx: number, yStart: number, yEnd: number) => {
    if (roadV) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(vx, yStart, 202, yEnd - yStart);
      ctx.clip();
      ctx.imageSmoothingEnabled = false;
      for (let ty = yStart; ty < yEnd; ty += roadV.height) {
        ctx.drawImage(roadV, vx, ty, 202, roadV.height);
      }
      ctx.restore();
    } else {
      ctx.fillStyle = '#C4C4C4';
      ctx.fillRect(vx, yStart, 202, yEnd - yStart);
      ctx.fillStyle = '#4C4C4C';
      ctx.fillRect(vx + 48, yStart, 108, yEnd - yStart);
    }
  };

  const drawHorizontalSegmentAt = (xStart: number, hy: number, width: number) => {
    if (roadH) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(xStart, hy, width, hHeight);
      ctx.clip();
      ctx.imageSmoothingEnabled = false;
      for (let tx = xStart; tx < xStart + width; tx += roadH.width) {
        ctx.drawImage(roadH, tx, hy, roadH.width, hHeight);
      }
      ctx.restore();
    } else {
      ctx.fillStyle = '#C4C4C4';
      ctx.fillRect(xStart, hy, width, hHeight);
      ctx.fillStyle = '#4C4C4C';
      ctx.fillRect(xStart, hy + 51, width, 98);
    }
    ctx.save();
    ctx.strokeStyle = '#C4A763';
    ctx.lineWidth = 4;
    ctx.setLineDash([28, 22]);
    ctx.beginPath();
    ctx.moveTo(xStart + 6, hy + 103);
    ctx.lineTo(xStart + width - 6, hy + 103);
    ctx.stroke();
    ctx.restore();
  };

  const drawClippedCross = (
    vx: number,
    hy: number,
    clipX: number,
    clipY: number,
    clipW: number,
    clipH: number
  ) => {
    if (roadCross) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(clipX, clipY, clipW, clipH);
      ctx.clip();
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(roadCross, vx - 47, hy - 51, 295, 284);
      ctx.restore();
    } else {
      ctx.save();
      ctx.beginPath();
      ctx.rect(clipX, clipY, clipW, clipH);
      ctx.clip();
      ctx.fillStyle = '#4C4C4C';
      ctx.fillRect(vx + 48, hy, 108, 190);
      ctx.fillRect(vx, hy + 51, 202, 98);
      ctx.restore();
    }
  };

  // 3A. Hanya 3 Persimpangan 4-Arah Penuh (Internal)
  const fullIntersections = [
    { vx: 690, hy: 570 },
    { vx: 1092, hy: 570 },
    { vx: 1092, hy: 1055 },
  ];
  for (const inter of fullIntersections) {
    drawClippedCross(inter.vx, inter.hy, inter.vx - 47, inter.hy - 51, 295, 284);
  }

  // 3B. Pertigaan T Tepi Peta (trotoar sisi luar tertutup rapat tanpa jalan keluar)
  // Pertigaan T Atas (tertutup Utara, terbuka ke Barat, Timur, Selatan)
  for (const vx of [690, 1092]) {
    const hy = 36;
    drawHorizontalSegmentAt(vx - 47, hy, 295);
    drawClippedCross(vx, hy, vx - 47, hy + 107, 295, 126);
    ctx.save();
    ctx.strokeStyle = '#C4A763';
    ctx.lineWidth = 4;
    ctx.setLineDash([24, 18]);
    ctx.beginPath();
    ctx.moveTo(vx + 50, hy + 103);
    ctx.lineTo(vx + 152, hy + 103);
    ctx.stroke();
    ctx.restore();
  }

  // Pertigaan T Bawah di (690, 1055) (tertutup Selatan, terbuka ke Utara, Barat, Timur)
  {
    const vx = 690;
    const hy = 1055;
    drawHorizontalSegmentAt(vx - 47, hy, 295);
    drawClippedCross(vx, hy, vx - 47, hy - 51, 295, 149);
    ctx.save();
    ctx.strokeStyle = '#C4A763';
    ctx.lineWidth = 4;
    ctx.setLineDash([24, 18]);
    ctx.beginPath();
    ctx.moveTo(vx + 50, hy + 103);
    ctx.lineTo(vx + 152, hy + 103);
    ctx.stroke();
    ctx.restore();
  }

  // Pertigaan T Kiri di (100, 570) (tertutup Barat, terbuka ke Utara, Selatan, Timur)
  {
    const vx = 100;
    const hy = 570;
    drawVerticalSegmentAt(vx, hy - 51, hy + 233);
    ctx.fillStyle = '#4C4C4C';
    ctx.fillRect(vx + 140, hy + 52, 62, 92);
    drawClippedCross(vx, hy, vx + 145, hy, 103, 190);
    ctx.save();
    ctx.strokeStyle = '#C4A763';
    ctx.lineWidth = 4;
    ctx.setLineDash([24, 18]);
    ctx.beginPath();
    ctx.moveTo(vx + 99, hy + 48);
    ctx.lineTo(vx + 99, hy + 148);
    ctx.stroke();
    ctx.restore();
  }

  // Pertigaan T Kanan di (1745, 570) (tertutup Timur, terbuka ke Utara, Selatan, Barat)
  {
    const vx = 1745;
    const hy = 570;
    drawVerticalSegmentAt(vx, hy - 51, hy + 233);
    ctx.fillStyle = '#4C4C4C';
    ctx.fillRect(vx, hy + 52, 62, 92);
    drawClippedCross(vx, hy, vx - 47, hy, 105, 190);
    ctx.save();
    ctx.strokeStyle = '#C4A763';
    ctx.lineWidth = 4;
    ctx.setLineDash([24, 18]);
    ctx.beginPath();
    ctx.moveTo(vx + 99, hy + 48);
    ctx.lineTo(vx + 99, hy + 148);
    ctx.stroke();
    ctx.restore();
  }

  // 3C. Empat Belokan Siku L Tertutup di Keempat Sudut Peta
  const renderLCorner = (vx: number, hy: number, corner: 'nw' | 'ne' | 'sw' | 'se') => {
    const isWest = corner === 'nw' || corner === 'sw';
    const isNorth = corner === 'nw' || corner === 'ne';

    // Dasar trotoar & garis tepi luar
    ctx.save();
    ctx.fillStyle = '#BFBFBD';
    ctx.fillRect(vx, hy, 202, 190);
    ctx.fillStyle = '#7A7A78';
    if (isWest) ctx.fillRect(vx, hy, 2, 190);
    else ctx.fillRect(vx + 200, hy, 2, 190);
    if (isNorth) ctx.fillRect(vx, hy, 202, 2);
    else ctx.fillRect(vx, hy + 188, 202, 2);

    // Lengkung badan aspal L + trotoar sisi luar
    const outerX = isWest ? vx + 52 : vx + 150;
    const outerY = isNorth ? hy + 52 : hy + 147;
    const openX = isWest ? vx + 202 : vx;
    const openY = isNorth ? hy + 190 : hy;

    ctx.fillStyle = '#4C4C4C';
    ctx.beginPath();
    ctx.moveTo(outerX, openY);
    ctx.lineTo(outerX, isNorth ? outerY + 18 : outerY - 18);
    ctx.quadraticCurveTo(outerX, outerY, isWest ? outerX + 18 : outerX - 18, outerY);
    ctx.lineTo(openX, outerY);
    ctx.lineTo(openX, openY);
    ctx.closePath();
    ctx.fill();

    // Pinggiran trotoar gelap melengkung pada sisi luar belokan
    ctx.strokeStyle = '#464646';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(isWest ? vx + 50 : vx + 152, openY);
    ctx.lineTo(isWest ? vx + 50 : vx + 152, isNorth ? hy + 70 : hy + 129);
    ctx.quadraticCurveTo(
      isWest ? vx + 50 : vx + 152,
      isNorth ? hy + 50 : hy + 149,
      isWest ? vx + 70 : vx + 132,
      isNorth ? hy + 50 : hy + 149
    );
    ctx.lineTo(openX, isNorth ? hy + 50 : hy + 149);
    ctx.stroke();

    // Garis marka tepi putih melengkung
    const whiteV = isWest ? vx + 57 : vx + 143;
    const whiteH = isNorth ? hy + 60 : hy + 144;
    ctx.strokeStyle = '#C7C7C5';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(whiteV, openY);
    ctx.lineTo(whiteV, isNorth ? whiteH + 14 : whiteH - 14);
    ctx.quadraticCurveTo(whiteV, whiteH, isWest ? whiteV + 14 : whiteV - 14, whiteH);
    ctx.lineTo(openX, whiteH);
    ctx.stroke();

    // Garis kuning putus-putus tengah mengikuti belokan siku L
    const midX = vx + 99;
    const midY = hy + 103;
    ctx.strokeStyle = '#C4A763';
    ctx.lineWidth = 4;
    ctx.setLineDash([20, 14]);
    ctx.beginPath();
    ctx.moveTo(midX, openY);
    ctx.lineTo(midX, isNorth ? midY + 18 : midY - 18);
    ctx.quadraticCurveTo(midX, midY, isWest ? midX + 18 : midX - 18, midY);
    ctx.lineTo(openX, midY);
    ctx.stroke();
    ctx.restore();

    // Sudut dalam melengkung asli dari metro_road_cross (strictly inside 202x190 corner bounds)
    const innerClipX = isWest ? vx + 145 : vx;
    const innerClipY = isNorth ? hy + 138 : hy;
    const innerClipW = isWest ? 57 : 58;
    const innerClipH = isNorth ? 52 : 62;
    drawClippedCross(vx, hy, innerClipX, innerClipY, innerClipW, innerClipH);
  };

  renderLCorner(100, 36, 'nw');
  renderLCorner(1745, 36, 'ne');
  renderLCorner(100, 1055, 'sw');
  renderLCorner(1745, 1055, 'se');

  // 4. Zebra Cross Tambahan Ber-Lampu Lalu Lintas pada Koridor Terhubung
  if (roadVZebra) {
    const vZebras = [
      { x: 1092, y: 422 },
      { x: 1092, y: 924 },
      { x: 1745, y: 422 },
      { x: 1745, y: 924 },
      { x: 100, y: 422 },
      { x: 690, y: 422 },
      { x: 690, y: 924 },
    ];
    for (const vz of vZebras) {
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(roadVZebra, vz.x, vz.y, 202, 105);
      ctx.restore();
    }
  }

  if (zebraStripes) {
    const hZebras = [
      { x: 472, y: 665 }, // Penyeberangan tepat di depan Poke Center & Mart
      { x: 965, y: 665 },
      { x: 1475, y: 665 },
      { x: 472, y: 1150 },
      { x: 1475, y: 1150 },
    ];
    for (const hz of hZebras) {
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.translate(hz.x, hz.y);
      ctx.rotate(Math.PI / 2);
      ctx.drawImage(zebraStripes, -44, -22, 88, 44);
      ctx.restore();
    }
  }
}

function buildAreaTerrainCanvas(areaId: AreaId, _seasonIndex: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = WORLD_WIDTH;
  canvas.height = WORLD_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  // 1. Warna hijau rumput polos yang bersih & seragam tanpa sambungan ubin terpotong
  ctx.fillStyle = '#5CA648';
  ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

  // 2. Render jaringan jalan sesuai gaya area
  const layout = AREA_SCENE_LAYOUTS[areaId];
  if (areaId === 'area_1') {
    renderArea1AsphaltRoads(ctx);
  } else if (areaId === 'area_1b') {
    renderArea1BAsphaltRoads(ctx);
  } else if (layout && layout.roads.length > 0) {
    const dirtTile = getTilesetSprite('tile_sand_path') || getTilesetSprite('tile_soil');
    for (const r of layout.roads) {
      // Warna dasar tanah hangat dari palet tileset
      ctx.fillStyle = r.style === 'soil' ? '#8A5832' : '#C49E6C';
      ctx.fillRect(r.x, r.y, r.w, r.h);

      // Tekstur ubin jalan tanah dari tileset-1 (berulang tanpa sambungan kasar)
      if (dirtTile) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(r.x, r.y, r.w, r.h);
        ctx.clip();
        ctx.imageSmoothingEnabled = false;
        const tileSize = r.style === 'soil' ? 48 : 32;
        for (let ty = r.y; ty < r.y + r.h; ty += tileSize) {
          for (let tx = r.x; tx < r.x + r.w; tx += tileSize) {
            ctx.drawImage(dirtTile, tx, ty, tileSize, tileSize);
          }
        }
        ctx.restore();
      }

      // Tepi jalan lembut organik agar menyatu dengan latar rumput hijau
      ctx.save();
      ctx.strokeStyle = r.style === 'soil' ? 'rgba(92, 53, 24, 0.35)' : 'rgba(120, 85, 48, 0.28)';
      ctx.lineWidth = 3;
      ctx.strokeRect(r.x + 1.5, r.y + 1.5, r.w - 3, r.h - 3);
      ctx.restore();
    }
  }

  // Bingkai alam halus di sekeliling tepi dunia
  ctx.save();
  ctx.strokeStyle = 'rgba(43, 33, 24, 0.45)';
  ctx.lineWidth = 18;
  ctx.strokeRect(9, 9, WORLD_WIDTH - 18, WORLD_HEIGHT - 18);
  ctx.restore();

  return canvas;
}

export function getAreaTerrainCanvas(areaId: AreaId, seasonIndex: number): HTMLCanvasElement | null {
  ensureTilesetReady();
  const cacheKey = `${areaId}:${seasonIndex}`;
  const cached = areaTerrainCache.get(cacheKey);
  if (cached) return cached;
  const baked = buildAreaTerrainCanvas(areaId, seasonIndex);
  areaTerrainCache.set(cacheKey, baked);
  return baked;
}

export function drawTilesetProp(
  ctx: CanvasRenderingContext2D,
  prop: ScenePropPlacement,
  nightGlow: boolean
): void {
  const sprite = getTilesetSprite(prop.sprite);
  if (!sprite) return;

  ctx.save();
  // Bayangan kontak lembut agar objek menyatu realistis dengan tanah/trotoar (kecuali plaza datar & jembatan layang)
  const skipBaseShadow = prop.sprite === 'metro_subway_stairs';
  if (!skipBaseShadow) {
    ctx.fillStyle = 'rgba(20, 28, 18, 0.24)';
    ctx.beginPath();
    ctx.ellipse(
      prop.x + prop.w * 0.5,
      prop.y + prop.h - 6,
      Math.max(8, prop.w * 0.42),
      Math.max(5, Math.min(24, prop.h * 0.09)),
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  // Render sprite tileset dengan piksel tajam
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(sprite, prop.x, prop.y, prop.w, prop.h);

  // Pendaran lampu jalan saat senja/malam (Area 1A & Area 1B)
  if (
    nightGlow &&
    (prop.sprite === 'city_lamp' || prop.sprite === 'metro_lamp_double' || prop.sprite === 'metro_lamp_park')
  ) {
    const gx = prop.x + prop.w * 0.5;
    const gy = prop.y + 12;
    const glow = ctx.createRadialGradient(gx, gy, 4, gx, gy, 68);
    glow.addColorStop(0, 'rgba(254, 240, 138, 0.68)');
    glow.addColorStop(1, 'rgba(253, 224, 71, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(gx, gy, 68, 0, Math.PI * 2);
    ctx.fill();
  }

  // Pendaran lampu jendela hangat pada bangunan saat senja/malam
  if (nightGlow && prop.hasNightWindows) {
    const gx = prop.x + prop.w * 0.5;
    const gy = prop.y + prop.h * 0.68;
    const glow = ctx.createRadialGradient(gx, gy, 8, gx, gy, prop.w * 0.55);
    glow.addColorStop(0, 'rgba(253, 224, 71, 0.28)');
    glow.addColorStop(1, 'rgba(253, 224, 71, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(gx, gy, prop.w * 0.55, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
