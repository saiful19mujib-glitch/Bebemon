import { WORLD_HEIGHT, WORLD_WIDTH } from '../data/gameData';
import { AreaId, BuildingId } from '../types/game';
import { getCachedAsset, loadSpriteAsset } from './imageCache';

export const TILESET_PATH = '/assets/aistudio/tileset-1_8bb36b33.png';
export const TILESET_2_PATH = '/assets/aistudio/tileset-2_9d72099b.png';
export const TILESET_3_PATH = '/assets/aistudio/tileset-3_964fe895.png';
export const TILESET_4_PATH = '/assets/aistudio/tileset-4_4b3cb7f2.png';
export const TILESET_5_PATH = '/assets/aistudio/tileset-5_a54a7d87.png';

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
  | 'city_road_h_clean'
  | 'city_road_h_cap_clean'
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
  | 'metro_hedge_trees'
  // Aset Pantai, Pelabuhan & Laut dari tileset-5
  | 'beach_sand_tile'
  | 'beach_grass_tile'
  | 'beach_cliff_west'
  | 'beach_tidepool'
  | 'beach_resort_set_1'
  | 'beach_resort_set_2'
  | 'beach_crab_shells'
  | 'beach_reeds_patch'
  | 'beach_shore_curve'
  | 'ocean_deep_tile'
  | 'ocean_wave_strip'
  | 'ocean_surf_top_strip'
  | 'harbor_bay_basin'
  | 'harbor_pier_top'
  | 'harbor_pier_stairs'
  | 'harbor_pier_t'
  | 'harbor_boardwalk_crates'
  | 'harbor_boardwalk_clean'
  | 'harbor_crane'
  | 'harbor_containers'
  | 'harbor_warehouse_side'
  | 'harbor_bldg_brick'
  | 'harbor_bldg_glass'
  | 'harbor_bldg_garage_brick'
  | 'harbor_bldg_booth'
  | 'harbor_bldg_garage_blue'
  // Aset Hutan, Sungai, Jalan Tanah, Bukit & Batu dari tileset-4
  | 'f4_pine_narrow'
  | 'f4_pine_wide'
  | 'f4_pine_tall_dark'
  | 'f4_pine_hero'
  | 'f4_olive_slender'
  | 'f4_oak_compact'
  | 'f4_oak_lush'
  | 'f4_blossom_tree'
  | 'f4_oak_hero'
  | 'f4_tall_green_tree'
  | 'f4_broad_oak_tree'
  | 'f4_dark_oak_tree'
  | 'f4_forest_wall'
  | 'f4_log_horiz'
  | 'f4_log_moss'
  | 'f4_log_diag'
  | 'f4_stump'
  | 'f4_roots_1'
  | 'f4_roots_2'
  | 'f4_log_bridge'
  | 'f4_tall_grass'
  | 'f4_flower_meadow'
  | 'f4_flower_bush_lg'
  | 'f4_flowering_bush'
  | 'f4_bush_small_1'
  | 'f4_bush_small_2'
  | 'f4_bush_med_1'
  | 'f4_bush_med_2'
  | 'f4_conifer_sapling'
  | 'f4_fern_bush'
  | 'f4_cypress_shrub'
  | 'f4_big_cave_hill'
  | 'f4_mossy_cave_mid'
  | 'f4_cave_arch_wide'
  | 'f4_hill_stairs_top'
  | 'f4_hill_stairs_bot'
  | 'f4_rock_spire_1'
  | 'f4_rock_spire_2'
  | 'f4_rock_cluster_low'
  | 'f4_mossy_stone'
  | 'f4_rock_pyramid'
  | 'f4_boulder'
  | 'f4_dirt_cross_plain'
  | 'f4_dirt_cross_puddle'
  | 'f4_dirt_cross_leaves'
  | 'f4_dirt_cross_leaves_sm'
  | 'f4_lily_cluster'
  | 'f4_lily_pair'
  | 'f4_reeds_left'
  | 'f4_reeds_right'
  // Bangunan Kustom Area 4A
  | 'rocket_stadium_hq';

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
  source?: 'tileset1' | 'tileset2' | 'tileset3' | 'tileset4' | 'tileset5' | 'custom';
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
  city_road_h_clean: { sx: 300, sy: 123, sw: 112, sh: 187, source: 'tileset2' },
  city_road_h_cap_clean: { sx: 550, sy: 123, sw: 50, sh: 187, source: 'tileset2' },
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

  // Pantai, Pelabuhan & Laut (tileset-5)
  beach_sand_tile: { sx: 272, sy: 112, sw: 76, sh: 96, opaque: true, source: 'tileset5' },
  beach_grass_tile: { sx: 0, sy: 0, sw: 64, sh: 48, opaque: true, source: 'tileset5' },
  beach_cliff_west: { sx: 0, sy: 0, sw: 114, sh: 388, source: 'tileset5' },
  beach_tidepool: { sx: 118, sy: 245, sw: 138, sh: 140, source: 'tileset5' },
  beach_resort_set_1: { sx: 432, sy: 108, sw: 118, sh: 108, source: 'tileset5' },
  beach_resort_set_2: { sx: 256, sy: 215, sw: 196, sh: 120, source: 'tileset5' },
  beach_crab_shells: { sx: 455, sy: 235, sw: 80, sh: 72, source: 'tileset5' },
  beach_reeds_patch: { sx: 425, sy: 0, sw: 136, sh: 108, source: 'tileset5' },
  beach_shore_curve: { sx: 1, sy: 595, sw: 258, sh: 173, source: 'tileset5' },
  ocean_deep_tile: { sx: 692, sy: 560, sw: 72, sh: 180, opaque: true, source: 'tileset5' },
  ocean_wave_strip: { sx: 778, sy: 388, sw: 190, sh: 378, source: 'tileset5' },
  ocean_surf_top_strip: { sx: 690, sy: 388, sw: 86, sh: 158, source: 'tileset5' },
  harbor_bay_basin: { sx: 918, sy: 390, sw: 458, sh: 378, source: 'tileset5' },
  harbor_pier_top: { sx: 569, sy: 2, sw: 291, sh: 124, source: 'tileset5' },
  harbor_pier_stairs: { sx: 569, sy: 127, sw: 291, sh: 141, source: 'tileset5' },
  harbor_pier_t: { sx: 863, sy: 7, sw: 215, sh: 199, source: 'tileset5' },
  harbor_boardwalk_crates: { sx: 462, sy: 255, sw: 480, sh: 130, source: 'tileset5' },
  harbor_boardwalk_clean: { sx: 462, sy: 288, sw: 280, sh: 96, source: 'tileset5' },
  harbor_crane: { sx: 954, sy: 214, sw: 133, sh: 171, source: 'tileset5' },
  harbor_containers: { sx: 1101, sy: 8, sw: 275, sh: 173, source: 'tileset5' },
  harbor_warehouse_side: { sx: 1138, sy: 215, sw: 238, sh: 172, source: 'tileset5' },
  harbor_bldg_brick: { sx: 11, sy: 400, sw: 210, sh: 189, source: 'tileset5' },
  harbor_bldg_glass: { sx: 245, sy: 389, sw: 205, sh: 184, source: 'tileset5' },
  harbor_bldg_garage_brick: { sx: 468, sy: 398, sw: 208, sh: 189, source: 'tileset5' },
  harbor_bldg_booth: { sx: 344, sy: 622, sw: 109, sh: 146, source: 'tileset5' },
  harbor_bldg_garage_blue: { sx: 469, sy: 583, sw: 205, sh: 185, source: 'tileset5' },

  // Hutan, Sungai, Jalan Tanah, Bukit & Batu (tileset-4)
  f4_pine_narrow: { sx: 373, sy: 12, sw: 65, sh: 104, source: 'tileset4' },
  f4_pine_wide: { sx: 440, sy: 12, sw: 68, sh: 104, source: 'tileset4' },
  f4_pine_tall_dark: { sx: 560, sy: 29, sw: 100, sh: 127, source: 'tileset4' },
  f4_pine_hero: { sx: 652, sy: 702, sw: 98, sh: 150, source: 'tileset4' },
  f4_olive_slender: { sx: 374, sy: 119, sw: 58, sh: 99, source: 'tileset4' },
  f4_oak_compact: { sx: 436, sy: 125, sw: 69, sh: 80, source: 'tileset4' },
  f4_oak_lush: { sx: 506, sy: 125, sw: 70, sh: 80, source: 'tileset4' },
  f4_blossom_tree: { sx: 752, sy: 732, sw: 118, sh: 120, source: 'tileset4' },
  f4_oak_hero: { sx: 874, sy: 714, sw: 122, sh: 132, source: 'tileset4' },
  f4_tall_green_tree: { sx: 658, sy: 848, sw: 84, sh: 150, source: 'tileset4' },
  f4_broad_oak_tree: { sx: 774, sy: 850, sw: 104, sh: 148, source: 'tileset4' },
  f4_dark_oak_tree: { sx: 880, sy: 854, sw: 114, sh: 120, source: 'tileset4' },
  f4_forest_wall: { sx: 376, sy: 466, sw: 282, sh: 129, source: 'tileset4' },
  f4_log_horiz: { sx: 390, sy: 598, sw: 144, sh: 50, source: 'tileset4' },
  f4_log_moss: { sx: 540, sy: 590, sw: 124, sh: 58, source: 'tileset4' },
  f4_log_diag: { sx: 391, sy: 648, sw: 143, sh: 57, source: 'tileset4' },
  f4_stump: { sx: 540, sy: 645, sw: 70, sh: 57, source: 'tileset4' },
  f4_roots_1: { sx: 388, sy: 718, sw: 102, sh: 92, source: 'tileset4' },
  f4_roots_2: { sx: 494, sy: 712, sw: 98, sh: 98, source: 'tileset4' },
  f4_log_bridge: { sx: 50, sy: 265, sw: 100, sh: 51, source: 'tileset4' },
  f4_tall_grass: { sx: 488, sy: 229, sw: 154, sh: 129, source: 'tileset4' },
  f4_flower_meadow: { sx: 871, sy: 590, sw: 101, sh: 114, source: 'tileset4' },
  f4_flower_bush_lg: { sx: 590, sy: 415, sw: 68, sh: 52, source: 'tileset4' },
  f4_flowering_bush: { sx: 150, sy: 255, sw: 54, sh: 57, source: 'tileset4' },
  f4_bush_small_1: { sx: 382, sy: 234, sw: 34, sh: 26, source: 'tileset4' },
  f4_bush_small_2: { sx: 426, sy: 232, sw: 34, sh: 28, source: 'tileset4' },
  f4_bush_med_1: { sx: 378, sy: 262, sw: 43, sh: 53, source: 'tileset4' },
  f4_bush_med_2: { sx: 422, sy: 262, sw: 48, sh: 53, source: 'tileset4' },
  f4_conifer_sapling: { sx: 381, sy: 315, sw: 37, sh: 67, source: 'tileset4' },
  f4_fern_bush: { sx: 420, sy: 315, sw: 44, sh: 67, source: 'tileset4' },
  f4_cypress_shrub: { sx: 528, sy: 59, sw: 29, sh: 53, source: 'tileset4' },
  f4_big_cave_hill: { sx: 83, sy: 0, sw: 265, sh: 262, source: 'tileset4' },
  f4_mossy_cave_mid: { sx: 138, sy: 314, sw: 126, sh: 141, source: 'tileset4' },
  f4_cave_arch_wide: { sx: 1, sy: 668, sw: 190, sh: 104, source: 'tileset4' },
  f4_hill_stairs_top: { sx: 266, sy: 350, sw: 106, sh: 120, source: 'tileset4' },
  f4_hill_stairs_bot: { sx: 266, sy: 470, sw: 109, sh: 109, source: 'tileset4' },
  f4_rock_spire_1: { sx: 1, sy: 375, sw: 61, sh: 114, source: 'tileset4' },
  f4_rock_spire_2: { sx: 61, sy: 379, sw: 83, sh: 108, source: 'tileset4' },
  f4_rock_cluster_low: { sx: 1, sy: 496, sw: 93, sh: 82, source: 'tileset4' },
  f4_mossy_stone: { sx: 93, sy: 517, sw: 52, sh: 59, source: 'tileset4' },
  f4_rock_pyramid: { sx: 148, sy: 448, sw: 112, sh: 128, source: 'tileset4' },
  f4_boulder: { sx: 3, sy: 55, sw: 57, sh: 61, source: 'tileset4' },
  f4_dirt_cross_plain: { sx: 0, sy: 820, sw: 188, sh: 176, source: 'tileset4' },
  f4_dirt_cross_puddle: { sx: 197, sy: 820, sw: 187, sh: 176, source: 'tileset4' },
  f4_dirt_cross_leaves: { sx: 436, sy: 804, sw: 186, sh: 192, source: 'tileset4' },
  f4_dirt_cross_leaves_sm: { sx: 198, sy: 608, sw: 172, sh: 154, source: 'tileset4' },
  f4_lily_cluster: { sx: 722, sy: 106, sw: 52, sh: 60, source: 'tileset4' },
  f4_lily_pair: { sx: 882, sy: 112, sw: 58, sh: 68, source: 'tileset4' },
  f4_reeds_left: { sx: 726, sy: 222, sw: 36, sh: 48, source: 'tileset4' },
  f4_reeds_right: { sx: 936, sy: 232, sw: 36, sh: 46, source: 'tileset4' },
  rocket_stadium_hq: { sx: 0, sy: 0, sw: 620, sh: 410, source: 'custom' },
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
let tileset4Ready = false;
let tileset5Ready = false;
const spriteCache = new Map<TilesetSpriteKey, HTMLCanvasElement>();
const MAX_CACHED_AREA_TERRAINS = 3;
const areaTerrainCache = new Map<AreaId, HTMLCanvasElement>();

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
        (Object.keys(SLICE_DEFS) as TilesetSpriteKey[]).forEach((key) => {
          const def = SLICE_DEFS[key];
          if ((def.source || 'tileset1') === 'tileset1') {
            const src = def.opaque ? raw : clean;
            spriteCache.set(key, sliceSprite(src, def, key));
          }
        });
        raw.width = 0;
        raw.height = 0;
        clean.width = 0;
        clean.height = 0;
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
        const raw2 = createRawCanvas(img2);
        (Object.keys(SLICE_DEFS) as TilesetSpriteKey[]).forEach((key) => {
          const def = SLICE_DEFS[key];
          if (def.source === 'tileset2') {
            spriteCache.set(key, sliceSprite(raw2, def, key));
          }
        });
        raw2.width = 0;
        raw2.height = 0;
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
        const raw3 = createRawCanvas(img3);
        (Object.keys(SLICE_DEFS) as TilesetSpriteKey[]).forEach((key) => {
          const def = SLICE_DEFS[key];
          if (def.source === 'tileset3') {
            spriteCache.set(key, sliceSprite(raw3, def, key));
          }
        });
        raw3.width = 0;
        raw3.height = 0;
        tileset3Ready = true;
        areaTerrainCache.clear();
      }
    }
  }

  if (!tileset4Ready) {
    const img4 = getCachedAsset(TILESET_4_PATH, false);
    if (!img4) {
      void loadSpriteAsset(TILESET_4_PATH, false);
    } else {
      const w4 = img4 instanceof HTMLImageElement ? img4.naturalWidth || img4.width : img4.width;
      if (w4 > 0) {
        const raw4 = createRawCanvas(img4);
        (Object.keys(SLICE_DEFS) as TilesetSpriteKey[]).forEach((key) => {
          const def = SLICE_DEFS[key];
          if (def.source === 'tileset4') {
            spriteCache.set(key, sliceSprite(raw4, def, key));
          }
        });
        raw4.width = 0;
        raw4.height = 0;
        tileset4Ready = true;
        areaTerrainCache.clear();
      }
    }
  }

  if (!tileset5Ready) {
    const img5 = getCachedAsset(TILESET_5_PATH, false);
    if (!img5) {
      void loadSpriteAsset(TILESET_5_PATH, false);
    } else {
      const w5 = img5 instanceof HTMLImageElement ? img5.naturalWidth || img5.width : img5.width;
      if (w5 > 0) {
        const raw5 = createRawCanvas(img5);
        (Object.keys(SLICE_DEFS) as TilesetSpriteKey[]).forEach((key) => {
          const def = SLICE_DEFS[key];
          if (def.source === 'tileset5') {
            spriteCache.set(key, sliceSprite(raw5, def, key));
          }
        });
        raw5.width = 0;
        raw5.height = 0;
        tileset5Ready = true;
        areaTerrainCache.clear();
      }
    }
  }

  return tileset1Ready && tileset2Ready && tileset3Ready && tileset4Ready && tileset5Ready;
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
      // Cabang Timur Tengah: Menghubungkan sumbu utama melewati pintu Rumah Player (1727, 508), Kebun, & Halaman
      { x: 1137, y: 460, w: 980, h: 96, style: 'dirt' },
      // Jalur vertikal halaman timur: Menghubungkan pekarangan rumah/kebun ke jalan Portal Area 2A
      { x: 2021, y: 460, w: 96, h: 696, style: 'dirt' },
      // Cabang Timur Bawah: Menghubungkan sumbu utama ke Portal Area 2A di Timur (2323, 1108)
      { x: 1137, y: 1060, w: 1213, h: 96, style: 'dirt' },
    ],
    waterRects: [],
    props: [
      // === RUMAH DESA CAMPURAN (KABIN KAYU, RUMAH BATU 2 LANTAI, & PAVILIUN DARI TILESET-1) ===
      {
        id: 'a0_house_cabin_nw',
        sprite: 'cabin_small',
        x: 68,
        y: 115,
        w: 118,
        h: 148,
        hasNightWindows: true,
        collisionInset: { left: 10, top: 62, right: 10, bottom: 8 },
      },
      {
        id: 'a0_house_manor_nw',
        sprite: 'stone_manor',
        x: 590,
        y: 155,
        w: 172,
        h: 184,
        hasNightWindows: true,
        collisionInset: { left: 12, top: 74, right: 16, bottom: 8 },
      },
      {
        id: 'a0_house_pavilion_w',
        sprite: 'shop_plain',
        x: 505,
        y: 485,
        w: 152,
        h: 186,
        hasNightWindows: true,
        collisionInset: { left: 10, top: 72, right: 10, bottom: 8 },
      },
      {
        id: 'a0_house_cabin_mw',
        sprite: 'cabin_small',
        x: 735,
        y: 505,
        w: 118,
        h: 148,
        hasNightWindows: true,
        collisionInset: { left: 10, top: 62, right: 10, bottom: 8 },
      },
      {
        id: 'a0_house_cabin_sw',
        sprite: 'cabin_small',
        x: 105,
        y: 720,
        w: 118,
        h: 148,
        hasNightWindows: true,
        collisionInset: { left: 10, top: 62, right: 10, bottom: 8 },
      },
      {
        id: 'a0_house_manor_sw',
        sprite: 'stone_manor',
        x: 565,
        y: 1055,
        w: 172,
        h: 184,
        hasNightWindows: true,
        collisionInset: { left: 12, top: 74, right: 16, bottom: 8 },
      },
      {
        id: 'a0_house_manor_ne',
        sprite: 'stone_manor',
        x: 1335,
        y: 215,
        w: 172,
        h: 184,
        hasNightWindows: true,
        collisionInset: { left: 12, top: 74, right: 16, bottom: 8 },
      },
      {
        id: 'a0_house_cabin_ne',
        sprite: 'cabin_small',
        x: 2210,
        y: 410,
        w: 118,
        h: 148,
        hasNightWindows: true,
        collisionInset: { left: 10, top: 62, right: 10, bottom: 8 },
      },
      {
        id: 'a0_house_pavilion_se',
        sprite: 'shop_plain',
        x: 1310,
        y: 635,
        w: 152,
        h: 186,
        hasNightWindows: true,
        collisionInset: { left: 10, top: 72, right: 10, bottom: 8 },
      },
      {
        id: 'a0_house_cabin_se',
        sprite: 'cabin_small',
        x: 1785,
        y: 830,
        w: 118,
        h: 148,
        hasNightWindows: true,
        collisionInset: { left: 10, top: 62, right: 10, bottom: 8 },
      },
      {
        id: 'a0_house_manor_se',
        sprite: 'stone_manor',
        x: 2170,
        y: 740,
        w: 172,
        h: 184,
        hasNightWindows: true,
        collisionInset: { left: 12, top: 74, right: 16, bottom: 8 },
      },
      {
        id: 'a0_house_cabin_s',
        sprite: 'cabin_small',
        x: 1420,
        y: 1180,
        w: 118,
        h: 148,
        hasNightWindows: true,
        collisionInset: { left: 10, top: 62, right: 10, bottom: 8 },
      },

      // === PEPONONAN RIMBUN SEPANJANG TEPI HUTAN & KEBUN DESA (TILESET-1) ===
      // Hutan Utara (Barat Portal 1A)
      { id: 'a0_tree_n1', sprite: 'pine_tree', x: 195, y: 34, w: 94, h: 144, collisionInset: { left: 20, top: 82, right: 20, bottom: 8 } },
      { id: 'a0_tree_n2', sprite: 'oak_tree', x: 325, y: 38, w: 112, h: 132, collisionInset: { left: 24, top: 74, right: 24, bottom: 8 } },
      { id: 'a0_tree_n3', sprite: 'pine_tree', x: 465, y: 34, w: 94, h: 144, collisionInset: { left: 20, top: 82, right: 20, bottom: 8 } },
      { id: 'a0_tree_n4', sprite: 'orange_tree', x: 765, y: 42, w: 104, h: 110, collisionInset: { left: 22, top: 58, right: 22, bottom: 8 } },
      { id: 'a0_tree_n5', sprite: 'pine_tree', x: 910, y: 34, w: 94, h: 144, collisionInset: { left: 20, top: 82, right: 20, bottom: 8 } },
      { id: 'a0_tree_n6', sprite: 'oak_tree', x: 1005, y: 44, w: 104, h: 124, collisionInset: { left: 22, top: 68, right: 22, bottom: 8 } },

      // Hutan Utara (Timur Portal 1A)
      { id: 'a0_tree_ne1', sprite: 'oak_tree', x: 1315, y: 34, w: 110, h: 130, collisionInset: { left: 24, top: 72, right: 24, bottom: 8 } },
      { id: 'a0_tree_ne2', sprite: 'pine_tree', x: 1465, y: 32, w: 94, h: 144, collisionInset: { left: 20, top: 82, right: 20, bottom: 8 } },
      { id: 'a0_tree_ne3', sprite: 'orange_tree', x: 1615, y: 46, w: 104, h: 110, collisionInset: { left: 22, top: 58, right: 22, bottom: 8 } },
      { id: 'a0_tree_ne4', sprite: 'pine_tree', x: 1755, y: 32, w: 94, h: 144, collisionInset: { left: 20, top: 82, right: 20, bottom: 8 } },
      { id: 'a0_tree_ne5', sprite: 'oak_tree', x: 1870, y: 38, w: 112, h: 132, collisionInset: { left: 24, top: 74, right: 24, bottom: 8 } },
      { id: 'a0_tree_ne6', sprite: 'pine_tree', x: 2050, y: 28, w: 92, h: 132, collisionInset: { left: 20, top: 76, right: 20, bottom: 8 } },
      { id: 'a0_tree_ne7', sprite: 'pine_tree', x: 2255, y: 34, w: 94, h: 144, collisionInset: { left: 20, top: 82, right: 20, bottom: 8 } },

      // Pepohonan Tepi Barat & Tengah Barat
      { id: 'a0_tree_w1', sprite: 'oak_tree', x: 38, y: 310, w: 112, h: 132, collisionInset: { left: 24, top: 74, right: 24, bottom: 8 } },
      { id: 'a0_tree_w2', sprite: 'pine_tree', x: 46, y: 470, w: 94, h: 144, collisionInset: { left: 20, top: 82, right: 20, bottom: 8 } },
      { id: 'a0_tree_w3', sprite: 'orange_tree', x: 175, y: 495, w: 104, h: 110, collisionInset: { left: 22, top: 58, right: 22, bottom: 8 } },
      { id: 'a0_tree_w4', sprite: 'pine_tree', x: 325, y: 505, w: 94, h: 144, collisionInset: { left: 20, top: 82, right: 20, bottom: 8 } },
      { id: 'a0_tree_w5', sprite: 'oak_tree', x: 42, y: 905, w: 112, h: 132, collisionInset: { left: 24, top: 74, right: 24, bottom: 8 } },
      { id: 'a0_tree_w6', sprite: 'pine_tree', x: 54, y: 1075, w: 94, h: 144, collisionInset: { left: 20, top: 82, right: 20, bottom: 8 } },
      { id: 'a0_tree_w7', sprite: 'orange_tree', x: 545, y: 280, w: 96, h: 104, sortYOffset: -8, collisionInset: { left: 20, top: 56, right: 20, bottom: 8 } },
      { id: 'a0_tree_w8', sprite: 'oak_tree', x: 778, y: 205, w: 104, h: 124, collisionInset: { left: 22, top: 68, right: 22, bottom: 8 } },
      { id: 'a0_tree_w9', sprite: 'orange_tree', x: 885, y: 495, w: 104, h: 110, collisionInset: { left: 22, top: 58, right: 22, bottom: 8 } },
      { id: 'a0_tree_w10', sprite: 'pine_tree', x: 992, y: 455, w: 92, h: 140, collisionInset: { left: 20, top: 80, right: 20, bottom: 8 } },
      { id: 'a0_tree_w11', sprite: 'oak_tree', x: 890, y: 695, w: 108, h: 128, collisionInset: { left: 22, top: 72, right: 22, bottom: 8 } },
      { id: 'a0_tree_w12', sprite: 'orange_tree', x: 650, y: 370, w: 104, h: 110, collisionInset: { left: 22, top: 58, right: 22, bottom: 8 } },

      // Pepohonan Sekitar Rumah Player, Kebun & Halaman Timur
      { id: 'a0_tree_e1', sprite: 'orange_tree', x: 1865, y: 285, w: 104, h: 110, collisionInset: { left: 22, top: 58, right: 22, bottom: 8 } },
      { id: 'a0_tree_e2', sprite: 'oak_tree', x: 1898, y: 568, w: 104, h: 124, collisionInset: { left: 22, top: 68, right: 22, bottom: 8 } },
      { id: 'a0_tree_e3', sprite: 'orange_tree', x: 1902, y: 725, w: 104, h: 110, collisionInset: { left: 22, top: 58, right: 22, bottom: 8 } },
      { id: 'a0_tree_e4', sprite: 'oak_tree', x: 1585, y: 805, w: 110, h: 130, collisionInset: { left: 24, top: 72, right: 24, bottom: 8 } },
      { id: 'a0_tree_e5', sprite: 'pine_tree', x: 1490, y: 845, w: 92, h: 140, collisionInset: { left: 20, top: 80, right: 20, bottom: 8 } },
      { id: 'a0_tree_e6', sprite: 'orange_tree', x: 1685, y: 870, w: 104, h: 110, collisionInset: { left: 22, top: 58, right: 22, bottom: 8 } },
      { id: 'a0_tree_e7', sprite: 'oak_tree', x: 2268, y: 200, w: 108, h: 128, collisionInset: { left: 22, top: 72, right: 22, bottom: 8 } },
      { id: 'a0_tree_e8', sprite: 'pine_tree', x: 2272, y: 575, w: 94, h: 144, collisionInset: { left: 20, top: 82, right: 20, bottom: 8 } },
      { id: 'a0_tree_e9', sprite: 'orange_tree', x: 2145, y: 580, w: 100, h: 106, collisionInset: { left: 22, top: 56, right: 22, bottom: 8 } },

      // Pepohonan Tepi Selatan (Barat & Timur Portal 3A)
      { id: 'a0_tree_s1', sprite: 'oak_tree', x: 185, y: 1190, w: 108, h: 128, collisionInset: { left: 22, top: 72, right: 22, bottom: 8 } },
      { id: 'a0_tree_s2', sprite: 'pine_tree', x: 800, y: 1175, w: 94, h: 144, collisionInset: { left: 20, top: 82, right: 20, bottom: 8 } },
      { id: 'a0_tree_s3', sprite: 'orange_tree', x: 945, y: 1195, w: 104, h: 110, collisionInset: { left: 22, top: 58, right: 22, bottom: 8 } },
      { id: 'a0_tree_s4', sprite: 'pine_tree', x: 1300, y: 1200, w: 94, h: 144, collisionInset: { left: 20, top: 82, right: 20, bottom: 8 } },
      { id: 'a0_tree_s5', sprite: 'oak_tree', x: 1585, y: 1190, w: 110, h: 130, collisionInset: { left: 24, top: 72, right: 24, bottom: 8 } },
      { id: 'a0_tree_s6', sprite: 'orange_tree', x: 1875, y: 1195, w: 104, h: 110, collisionInset: { left: 22, top: 58, right: 22, bottom: 8 } },
      { id: 'a0_tree_s7', sprite: 'pine_tree', x: 2030, y: 1180, w: 94, h: 144, collisionInset: { left: 20, top: 82, right: 20, bottom: 8 } },
      { id: 'a0_tree_s8', sprite: 'oak_tree', x: 2175, y: 1190, w: 110, h: 130, collisionInset: { left: 24, top: 72, right: 24, bottom: 8 } },

      // === PAGAR TANAMAN (HEDGE) & SEMAK BUNGA / RUMPUT LIAR (TILESET-1) ===
      { id: 'a0_hedge_nw1', sprite: 'hedge_u', x: 520, y: 205, w: 72, h: 54, collisionInset: { left: 8, top: 18, right: 8, bottom: 6 } },
      { id: 'a0_hedge_ne1', sprite: 'hedge_u', x: 1510, y: 310, w: 74, h: 56, collisionInset: { left: 8, top: 18, right: 8, bottom: 6 } },
      { id: 'a0_hedge_se1', sprite: 'hedge_u', x: 1475, y: 740, w: 74, h: 56, collisionInset: { left: 8, top: 18, right: 8, bottom: 6 } },
      { id: 'a0_hedge_sw1', sprite: 'hedge_u', x: 750, y: 1135, w: 74, h: 56, collisionInset: { left: 8, top: 18, right: 8, bottom: 6 } },

      // Rumpun Semak Bunga & Semak Emas (dapat dilalui agar eksplorasi nyaman)
      { id: 'a0_bush_1', sprite: 'flower_bush', x: 192, y: 195, w: 42, h: 42 },
      { id: 'a0_bush_2', sprite: 'yellow_bush', x: 154, y: 270, w: 28, h: 48 },
      { id: 'a0_bush_3', sprite: 'flower_bush', x: 542, y: 345, w: 42, h: 42 },
      { id: 'a0_bush_4', sprite: 'flower_bush', x: 775, y: 345, w: 42, h: 42 },
      { id: 'a0_bush_5', sprite: 'yellow_bush', x: 840, y: 400, w: 28, h: 48 },
      { id: 'a0_bush_6', sprite: 'flower_bush', x: 448, y: 585, w: 42, h: 42 },
      { id: 'a0_bush_7', sprite: 'yellow_bush', x: 672, y: 615, w: 28, h: 48 },
      { id: 'a0_bush_8', sprite: 'flower_bush', x: 862, y: 608, w: 42, h: 42 },
      { id: 'a0_bush_9', sprite: 'flower_bush', x: 242, y: 815, w: 42, h: 42 },
      { id: 'a0_bush_10', sprite: 'yellow_bush', x: 295, y: 745, w: 28, h: 48 },
      { id: 'a0_bush_11', sprite: 'flower_bush', x: 732, y: 745, w: 42, h: 42 },
      { id: 'a0_bush_12', sprite: 'yellow_bush', x: 525, y: 995, w: 28, h: 48 },
      { id: 'a0_bush_13', sprite: 'flower_bush', x: 520, y: 1190, w: 42, h: 42 },
      { id: 'a0_bush_14', sprite: 'flower_bush', x: 1030, y: 1155, w: 42, h: 42 },
      { id: 'a0_bush_15', sprite: 'flower_bush', x: 1280, y: 375, w: 42, h: 42 },
      { id: 'a0_bush_16', sprite: 'yellow_bush', x: 1522, y: 245, w: 28, h: 48 },
      { id: 'a0_bush_17', sprite: 'flower_bush', x: 1850, y: 405, w: 42, h: 42 },
      { id: 'a0_bush_18', sprite: 'yellow_bush', x: 1968, y: 385, w: 28, h: 48 },
      { id: 'a0_bush_19', sprite: 'flower_bush', x: 2150, y: 515, w: 42, h: 42 },
      { id: 'a0_bush_20', sprite: 'yellow_bush', x: 2335, y: 500, w: 28, h: 48 },
      { id: 'a0_bush_21', sprite: 'flower_bush', x: 1268, y: 815, w: 42, h: 42 },
      { id: 'a0_bush_22', sprite: 'flower_bush', x: 1620, y: 965, w: 42, h: 42 },
      { id: 'a0_bush_23', sprite: 'yellow_bush', x: 1735, y: 935, w: 28, h: 48 },
      { id: 'a0_bush_24', sprite: 'flower_bush', x: 1922, y: 945, w: 42, h: 42 },
      { id: 'a0_bush_25', sprite: 'flower_bush', x: 2128, y: 880, w: 42, h: 42 },
      { id: 'a0_bush_26', sprite: 'yellow_bush', x: 2350, y: 870, w: 28, h: 48 },
      { id: 'a0_bush_27', sprite: 'flower_bush', x: 1365, y: 1245, w: 42, h: 42 },
      { id: 'a0_bush_28', sprite: 'yellow_bush', x: 1545, y: 1248, w: 28, h: 48 },
      { id: 'a0_bush_29', sprite: 'flower_bush', x: 1825, y: 1240, w: 42, h: 42 },
      { id: 'a0_bush_30', sprite: 'flower_bush', x: 1975, y: 1235, w: 42, h: 42 },
    ],
  },

  area_1: {
    baseStyle: 'town',
    roads: [
      // Jalan aspal utama Utara–Selatan: Menghubungkan Portal Area 1B (1193, 73) & Portal Area 00 (1193, 1279)
      { x: 1092, y: 36, w: 202, h: 1278, style: 'asphalt' },
      // Jalan aspal Pasar Timur–Barat: Menerus ke Portal Barat Area 4A (x=48) hingga bundaran Timur
      { x: 48, y: 515, w: 2132, h: 128, style: 'asphalt' },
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
      // Jalur Tanah Utama Barat-Timur menghubungkan Portal Area 00 (75, 678) <-> Jembatan Kayu <-> Portal Area 2B (2323, 678)
      { x: 48, y: 638, w: 2304, h: 82, style: 'dirt' },
      // Cabang Jalan Tanah Hutan Utara & Selatan (bebas jalur patroli Pokémon)
      { x: 526, y: 190, w: 74, h: 460, style: 'dirt' },
      { x: 526, y: 190, w: 724, h: 70, style: 'dirt' },
      { x: 1178, y: 190, w: 72, h: 460, style: 'dirt' },
      { x: 526, y: 342, w: 724, h: 66, style: 'dirt' },
      { x: 1498, y: 708, w: 74, h: 498, style: 'dirt' },
      { x: 526, y: 1140, w: 1046, h: 72, style: 'dirt' },
    ],
    waterRects: [
      // Sungai Berkelok Utara-Selatan (terputus aman tepat di 3 jembatan penyeberangan)
      { x: 1020, y: 0, w: 98, h: 336, collision: true },
      { x: 966, y: 408, w: 102, h: 222, collision: true },
      { x: 896, y: 726, w: 100, h: 408, collision: true },
      { x: 896, y: 1216, w: 100, h: 134, collision: true },
      // Kolam teratai hutan timur laut (di utara Entei & barat jalur timur)
      { x: 1855, y: 125, w: 225, h: 130, collision: true },
    ],
    props: [
      // === JEMBATAN KAYU SUNGAI AREA 2A (dapat dilalui) ===
      { id: 'a2a_bridge_main', sprite: 'f4_log_bridge', x: 924, y: 632, w: 118, h: 90, sortYOffset: -80 },
      { id: 'a2a_bridge_north', sprite: 'f4_log_bridge', x: 966, y: 338, w: 116, h: 70, sortYOffset: -70 },
      { id: 'a2a_bridge_south', sprite: 'f4_log_bridge', x: 892, y: 1140, w: 118, h: 74, sortYOffset: -74 },

      // === BUKIT GUA HUTAN BERLUMUT (TILESET-4) ===
      { id: 'a2a_cave_nw', sprite: 'f4_big_cave_hill', x: 34, y: 38, w: 230, h: 226, collisionInset: { left: 18, top: 82, right: 18, bottom: 16 } },
      { id: 'a2a_cave_ne', sprite: 'f4_cave_arch_wide', x: 2125, y: 58, w: 215, h: 122, collisionInset: { left: 16, top: 34, right: 16, bottom: 10 } },
      { id: 'a2a_cave_sw', sprite: 'f4_mossy_cave_mid', x: 56, y: 1120, w: 158, h: 175, collisionInset: { left: 16, top: 62, right: 16, bottom: 12 } },

      // === DINDING POHON RIMBUN & HUTAN LEBAT AREA 2A (TILESET-4) ===
      { id: 'a2a_wall_n1', sprite: 'f4_forest_wall', x: 280, y: 26, w: 235, h: 112, collisionInset: { left: 18, top: 62, right: 18, bottom: 10 } },
      { id: 'a2a_wall_n2', sprite: 'f4_forest_wall', x: 640, y: 26, w: 270, h: 122, collisionInset: { left: 18, top: 68, right: 18, bottom: 10 } },
      { id: 'a2a_wall_n3', sprite: 'f4_forest_wall', x: 1290, y: 30, w: 275, h: 124, collisionInset: { left: 18, top: 68, right: 18, bottom: 10 } },
      { id: 'a2a_wall_w1', sprite: 'f4_forest_wall', x: 26, y: 765, w: 255, h: 118, collisionInset: { left: 18, top: 64, right: 18, bottom: 10 } },
      { id: 'a2a_wall_s1', sprite: 'f4_forest_wall', x: 1640, y: 1175, w: 270, h: 122, collisionInset: { left: 18, top: 68, right: 18, bottom: 10 } },
      { id: 'a2a_wall_s2', sprite: 'f4_forest_wall', x: 2020, y: 1175, w: 270, h: 122, collisionInset: { left: 18, top: 68, right: 18, bottom: 10 } },

      // Pohon Tunggal Beragam (Pinus, Oak, Blossom, Hijau Tinggi)
      { id: 'a2a_tree_1', sprite: 'f4_pine_tall_dark', x: 68, y: 280, w: 112, h: 142, collisionInset: { left: 26, top: 84, right: 26, bottom: 10 } },
      { id: 'a2a_tree_2', sprite: 'f4_blossom_tree', x: 75, y: 445, w: 124, h: 126, collisionInset: { left: 26, top: 68, right: 26, bottom: 10 } },
      { id: 'a2a_tree_3', sprite: 'f4_oak_hero', x: 350, y: 165, w: 132, h: 142, collisionInset: { left: 28, top: 82, right: 28, bottom: 10 } },
      { id: 'a2a_tree_4', sprite: 'f4_pine_hero', x: 925, y: 34, w: 106, h: 158, collisionInset: { left: 24, top: 96, right: 24, bottom: 10 } },
      { id: 'a2a_tree_5', sprite: 'f4_tall_green_tree', x: 1135, y: 32, w: 92, h: 158, collisionInset: { left: 22, top: 96, right: 22, bottom: 10 } },
      { id: 'a2a_tree_6', sprite: 'f4_blossom_tree', x: 1585, y: 42, w: 124, h: 126, collisionInset: { left: 26, top: 68, right: 26, bottom: 10 } },
      { id: 'a2a_tree_7', sprite: 'f4_pine_wide', x: 1735, y: 36, w: 94, h: 142, collisionInset: { left: 22, top: 84, right: 22, bottom: 10 } },
      { id: 'a2a_tree_8', sprite: 'f4_broad_oak_tree', x: 2110, y: 205, w: 118, h: 162, collisionInset: { left: 26, top: 94, right: 26, bottom: 10 } },
      { id: 'a2a_tree_9', sprite: 'f4_pine_narrow', x: 2245, y: 235, w: 92, h: 145, collisionInset: { left: 22, top: 86, right: 22, bottom: 10 } },
      { id: 'a2a_tree_10', sprite: 'f4_dark_oak_tree', x: 1935, y: 315, w: 126, h: 132, collisionInset: { left: 26, top: 74, right: 26, bottom: 10 } },
      { id: 'a2a_tree_11', sprite: 'f4_blossom_tree', x: 2145, y: 395, w: 124, h: 126, collisionInset: { left: 26, top: 68, right: 26, bottom: 10 } },
      { id: 'a2a_tree_12', sprite: 'f4_pine_hero', x: 1320, y: 485, w: 102, h: 148, collisionInset: { left: 24, top: 88, right: 24, bottom: 10 } },
      { id: 'a2a_tree_13', sprite: 'f4_olive_slender', x: 1645, y: 480, w: 82, h: 138, collisionInset: { left: 20, top: 82, right: 20, bottom: 10 } },
      { id: 'a2a_tree_14', sprite: 'f4_oak_lush', x: 1955, y: 485, w: 108, h: 120, collisionInset: { left: 24, top: 68, right: 24, bottom: 10 } },
      { id: 'a2a_tree_15', sprite: 'f4_pine_tall_dark', x: 295, y: 740, w: 112, h: 142, collisionInset: { left: 26, top: 84, right: 26, bottom: 10 } },
      { id: 'a2a_tree_16', sprite: 'f4_broad_oak_tree', x: 230, y: 925, w: 118, h: 162, collisionInset: { left: 26, top: 94, right: 26, bottom: 10 } },
      { id: 'a2a_tree_17', sprite: 'f4_blossom_tree', x: 380, y: 1170, w: 124, h: 126, collisionInset: { left: 26, top: 68, right: 26, bottom: 10 } },
      { id: 'a2a_tree_18', sprite: 'f4_pine_hero', x: 645, y: 1200, w: 96, h: 135, collisionInset: { left: 22, top: 80, right: 22, bottom: 10 } },
      { id: 'a2a_tree_19', sprite: 'f4_oak_hero', x: 765, y: 1200, w: 118, h: 128, collisionInset: { left: 26, top: 72, right: 26, bottom: 10 } },
      { id: 'a2a_tree_20', sprite: 'f4_pine_wide', x: 1065, y: 1190, w: 94, h: 142, collisionInset: { left: 22, top: 84, right: 22, bottom: 10 } },
      { id: 'a2a_tree_21', sprite: 'f4_tall_green_tree', x: 1240, y: 1185, w: 92, h: 158, collisionInset: { left: 22, top: 96, right: 22, bottom: 10 } },
      { id: 'a2a_tree_22', sprite: 'f4_dark_oak_tree', x: 2180, y: 830, w: 126, h: 132, collisionInset: { left: 26, top: 74, right: 26, bottom: 10 } },
      { id: 'a2a_tree_23', sprite: 'f4_pine_tall_dark', x: 2230, y: 990, w: 112, h: 142, collisionInset: { left: 26, top: 84, right: 26, bottom: 10 } },

      // === BATANG KAYU TUMBANG, TUNGGUL POHON & BATU LUMUT ===
      { id: 'a2a_log_1', sprite: 'f4_log_moss', x: 615, y: 500, w: 118, h: 56, collisionInset: { left: 12, top: 20, right: 12, bottom: 8 } },
      { id: 'a2a_log_2', sprite: 'f4_log_horiz', x: 1595, y: 745, w: 132, h: 48, collisionInset: { left: 12, top: 18, right: 12, bottom: 8 } },
      { id: 'a2a_log_3', sprite: 'f4_log_diag', x: 315, y: 1040, w: 132, h: 54, collisionInset: { left: 14, top: 20, right: 14, bottom: 8 } },
      { id: 'a2a_stump_1', sprite: 'f4_stump', x: 184, y: 310, w: 64, h: 52, collisionInset: { left: 10, top: 22, right: 10, bottom: 6 } },
      { id: 'a2a_stump_2', sprite: 'f4_stump', x: 865, y: 510, w: 64, h: 52, collisionInset: { left: 10, top: 22, right: 10, bottom: 6 } },
      { id: 'a2a_stump_3', sprite: 'f4_stump', x: 1750, y: 748, w: 64, h: 52, collisionInset: { left: 10, top: 22, right: 10, bottom: 6 } },
      { id: 'a2a_stone_1', sprite: 'f4_mossy_stone', x: 920, y: 205, w: 56, h: 62, collisionInset: { left: 8, top: 24, right: 8, bottom: 6 } },
      { id: 'a2a_stone_2', sprite: 'f4_rock_cluster_low', x: 1795, y: 270, w: 92, h: 80, collisionInset: { left: 12, top: 32, right: 12, bottom: 8 } },

      // === SEMAK HUTAN, PAKIS & BUNGA LIAR (berjalan nyaman) ===
      { id: 'a2a_bush_1', sprite: 'f4_flowering_bush', x: 255, y: 565, w: 54, h: 56 },
      { id: 'a2a_bush_2', sprite: 'f4_fern_bush', x: 465, y: 560, w: 46, h: 66 },
      { id: 'a2a_bush_3', sprite: 'f4_flower_bush_lg', x: 640, y: 572, w: 68, h: 52 },
      { id: 'a2a_bush_4', sprite: 'f4_bush_med_1', x: 1105, y: 495, w: 46, h: 54 },
      { id: 'a2a_bush_5', sprite: 'f4_flowering_bush', x: 1275, y: 560, w: 54, h: 56 },
      { id: 'a2a_bush_6', sprite: 'f4_fern_bush', x: 1435, y: 555, w: 46, h: 66 },
      { id: 'a2a_bush_7', sprite: 'f4_flower_bush_lg', x: 1920, y: 575, w: 68, h: 52 },
      { id: 'a2a_bush_8', sprite: 'f4_bush_med_2', x: 2085, y: 565, w: 48, h: 54 },
      { id: 'a2a_bush_9', sprite: 'f4_flowering_bush', x: 425, y: 740, w: 54, h: 56 },
      { id: 'a2a_bush_10', sprite: 'f4_bush_small_1', x: 865, y: 748, w: 40, h: 32 },
      { id: 'a2a_bush_11', sprite: 'f4_fern_bush', x: 1055, y: 742, w: 46, h: 66 },
      { id: 'a2a_bush_12', sprite: 'f4_flower_bush_lg', x: 1850, y: 748, w: 68, h: 52 },
      { id: 'a2a_bush_13', sprite: 'f4_conifer_sapling', x: 2135, y: 745, w: 42, h: 70 },
      { id: 'a2a_bush_14', sprite: 'f4_flowering_bush', x: 860, y: 1015, w: 54, h: 56 },
      { id: 'a2a_bush_15', sprite: 'f4_fern_bush', x: 1410, y: 1065, w: 46, h: 66 },
      { id: 'a2a_bush_16', sprite: 'f4_flower_bush_lg', x: 1620, y: 1125, w: 68, h: 52 },
    ],
  },

  area_2b: {
    baseStyle: 'highland',
    roads: [
      // Jalur Tanah Utama Dataran Tinggi: Portal 2A (75, 678) -> Jembatan Sungai -> Belok Selatan -> Menuju Kaki Gunung Api Timur
      { x: 48, y: 640, w: 1475, h: 78, style: 'dirt' },
      { x: 740, y: 185, w: 74, h: 485, style: 'dirt' },
      { x: 740, y: 325, w: 505, h: 68, style: 'dirt' },
      { x: 1445, y: 640, w: 78, h: 495, style: 'dirt' },
      { x: 1030, y: 1065, w: 1120, h: 74, style: 'dirt' },
      { x: 2070, y: 490, w: 78, h: 649, style: 'dirt' },
    ],
    waterRects: [
      // Sungai Dataran Tinggi Utara-Selatan di Lembah Tengah (terputus aman tepat di 3 jembatan)
      { x: 1126, y: 0, w: 98, h: 320, collision: true },
      { x: 1114, y: 396, w: 98, h: 236, collision: true },
      { x: 1098, y: 726, w: 98, h: 336, collision: true },
      { x: 1092, y: 1144, w: 98, h: 206, collision: true },
    ],
    props: [
      // === JEMBATAN KAYU SUNGAI AREA 2B (dapat dilalui) ===
      { id: 'a2b_bridge_main', sprite: 'f4_log_bridge', x: 1090, y: 634, w: 116, h: 88, sortYOffset: -80 },
      { id: 'a2b_bridge_north', sprite: 'f4_log_bridge', x: 1116, y: 324, w: 114, h: 70, sortYOffset: -70 },
      { id: 'a2b_bridge_south', sprite: 'f4_log_bridge', x: 1102, y: 1065, w: 116, h: 74, sortYOffset: -74 },

      // === BUKIT BESAR, GUA & TANGGA TEBING DATARAN TINGGI (TILESET-4) ===
      { id: 'a2b_hill_nw', sprite: 'f4_big_cave_hill', x: 40, y: 38, w: 262, h: 256, collisionInset: { left: 18, top: 94, right: 18, bottom: 16 } },
      { id: 'a2b_stairs_n', sprite: 'f4_hill_stairs_top', x: 722, y: 48, w: 108, h: 126, collisionInset: { left: 10, top: 20, right: 10, bottom: 8 } },
      { id: 'a2b_hill_n_mid', sprite: 'f4_mossy_cave_mid', x: 865, y: 42, w: 152, h: 168, collisionInset: { left: 16, top: 64, right: 16, bottom: 12 } },
      { id: 'a2b_hill_sw', sprite: 'f4_big_cave_hill', x: 96, y: 935, w: 260, h: 255, collisionInset: { left: 18, top: 94, right: 18, bottom: 16 } },
      { id: 'a2b_cave_sc', sprite: 'f4_cave_arch_wide', x: 1245, y: 785, w: 192, h: 108, collisionInset: { left: 16, top: 34, right: 16, bottom: 10 } },
      { id: 'a2b_stairs_e', sprite: 'f4_hill_stairs_bot', x: 2054, y: 405, w: 110, h: 110, sortYOffset: -70 },
      { id: 'a2b_hill_se', sprite: 'f4_mossy_cave_mid', x: 2175, y: 735, w: 164, h: 182, collisionInset: { left: 16, top: 66, right: 16, bottom: 12 } },

      // === BEBATUAN LIAR PEGUNUNGAN & KAKI GUNUNG API (TILESET-4) ===
      { id: 'a2b_rock_v1', sprite: 'f4_rock_pyramid', x: 1758, y: 245, w: 124, h: 140, collisionInset: { left: 14, top: 56, right: 14, bottom: 10 } },
      { id: 'a2b_rock_v2', sprite: 'f4_rock_spire_1', x: 1815, y: 95, w: 82, h: 148, collisionInset: { left: 14, top: 68, right: 14, bottom: 10 } },
      { id: 'a2b_rock_v3', sprite: 'f4_rock_spire_2', x: 2245, y: 120, w: 106, h: 138, collisionInset: { left: 14, top: 58, right: 14, bottom: 10 } },
      { id: 'a2b_rock_v4', sprite: 'f4_rock_pyramid', x: 2230, y: 310, w: 124, h: 140, collisionInset: { left: 14, top: 56, right: 14, bottom: 10 } },
      { id: 'a2b_rock_v5', sprite: 'f4_rock_cluster_low', x: 1835, y: 410, w: 112, h: 98, collisionInset: { left: 12, top: 34, right: 12, bottom: 8 } },
      { id: 'a2b_rock_v6', sprite: 'f4_boulder', x: 1965, y: 412, w: 68, h: 72, collisionInset: { left: 10, top: 26, right: 10, bottom: 8 } },
      { id: 'a2b_rock_v7', sprite: 'f4_mossy_stone', x: 2178, y: 445, w: 64, h: 70, collisionInset: { left: 10, top: 24, right: 10, bottom: 8 } },
      { id: 'a2b_rock_w1', sprite: 'f4_rock_spire_2', x: 64, y: 345, w: 98, h: 128, collisionInset: { left: 14, top: 52, right: 14, bottom: 10 } },
      { id: 'a2b_rock_w2', sprite: 'f4_rock_cluster_low', x: 175, y: 415, w: 106, h: 92, collisionInset: { left: 12, top: 32, right: 12, bottom: 8 } },
      { id: 'a2b_rock_w3', sprite: 'f4_rock_spire_1', x: 395, y: 760, w: 78, h: 138, collisionInset: { left: 12, top: 64, right: 12, bottom: 10 } },
      { id: 'a2b_rock_w4', sprite: 'f4_boulder', x: 505, y: 815, w: 66, h: 70, collisionInset: { left: 10, top: 26, right: 10, bottom: 8 } },
      { id: 'a2b_rock_c1', sprite: 'f4_rock_pyramid', x: 1020, y: 205, w: 102, h: 118, collisionInset: { left: 12, top: 46, right: 12, bottom: 8 } },
      { id: 'a2b_rock_c2', sprite: 'f4_mossy_stone', x: 1025, y: 455, w: 62, h: 68, collisionInset: { left: 10, top: 24, right: 10, bottom: 8 } },
      { id: 'a2b_rock_s1', sprite: 'f4_rock_spire_2', x: 620, y: 1125, w: 98, h: 128, collisionInset: { left: 14, top: 52, right: 14, bottom: 10 } },
      { id: 'a2b_rock_s2', sprite: 'f4_rock_cluster_low', x: 750, y: 1180, w: 106, h: 92, collisionInset: { left: 12, top: 32, right: 12, bottom: 8 } },
      { id: 'a2b_rock_s3', sprite: 'f4_rock_pyramid', x: 1320, y: 1165, w: 114, h: 130, collisionInset: { left: 14, top: 52, right: 14, bottom: 10 } },
      { id: 'a2b_rock_se1', sprite: 'f4_rock_spire_1', x: 2210, y: 970, w: 80, h: 142, collisionInset: { left: 14, top: 64, right: 14, bottom: 10 } },
      { id: 'a2b_rock_se2', sprite: 'f4_boulder', x: 2195, y: 1150, w: 68, h: 72, collisionInset: { left: 10, top: 26, right: 10, bottom: 8 } },

      // === HUTAN PINUS & POHON PEGUNUNGAN AREA 2B (TILESET-4) ===
      { id: 'a2b_wall_n1', sprite: 'f4_forest_wall', x: 350, y: 28, w: 280, h: 126, collisionInset: { left: 18, top: 70, right: 18, bottom: 10 } },
      { id: 'a2b_wall_n2', sprite: 'f4_forest_wall', x: 1310, y: 30, w: 280, h: 126, collisionInset: { left: 18, top: 70, right: 18, bottom: 10 } },
      { id: 'a2b_wall_s1', sprite: 'f4_forest_wall', x: 1540, y: 1175, w: 270, h: 122, collisionInset: { left: 18, top: 68, right: 18, bottom: 10 } },
      { id: 'a2b_wall_s2', sprite: 'f4_forest_wall', x: 1840, y: 1175, w: 270, h: 122, collisionInset: { left: 18, top: 68, right: 18, bottom: 10 } },
      { id: 'a2b_tree_1', sprite: 'f4_pine_tall_dark', x: 64, y: 475, w: 108, h: 138, collisionInset: { left: 26, top: 82, right: 26, bottom: 10 } },
      { id: 'a2b_tree_2', sprite: 'f4_pine_hero', x: 365, y: 505, w: 96, h: 132, collisionInset: { left: 22, top: 78, right: 22, bottom: 10 } },
      { id: 'a2b_tree_3', sprite: 'f4_oak_hero', x: 540, y: 500, w: 118, h: 126, collisionInset: { left: 26, top: 70, right: 26, bottom: 10 } },
      { id: 'a2b_tree_4', sprite: 'f4_pine_wide', x: 1020, y: 50, w: 94, h: 140, collisionInset: { left: 22, top: 82, right: 22, bottom: 10 } },
      { id: 'a2b_tree_5', sprite: 'f4_tall_green_tree', x: 1625, y: 40, w: 92, h: 156, collisionInset: { left: 22, top: 96, right: 22, bottom: 10 } },
      { id: 'a2b_tree_6', sprite: 'f4_pine_narrow', x: 1255, y: 470, w: 88, h: 138, collisionInset: { left: 22, top: 82, right: 22, bottom: 10 } },
      { id: 'a2b_tree_7', sprite: 'f4_blossom_tree', x: 2225, y: 535, w: 124, h: 126, collisionInset: { left: 26, top: 68, right: 26, bottom: 10 } },
      { id: 'a2b_tree_8', sprite: 'f4_pine_tall_dark', x: 235, y: 745, w: 112, h: 142, collisionInset: { left: 26, top: 84, right: 26, bottom: 10 } },
      { id: 'a2b_tree_9', sprite: 'f4_broad_oak_tree', x: 435, y: 1055, w: 118, h: 162, collisionInset: { left: 26, top: 94, right: 26, bottom: 10 } },
      { id: 'a2b_tree_10', sprite: 'f4_dark_oak_tree', x: 1280, y: 920, w: 122, h: 128, collisionInset: { left: 26, top: 72, right: 26, bottom: 10 } },

      // === BATANG KAYU TUMBANG, TUNGGUL, & SEMAK DATARAN TINGGI ===
      { id: 'a2b_log_1', sprite: 'f4_log_moss', x: 865, y: 495, w: 118, h: 56, collisionInset: { left: 12, top: 20, right: 12, bottom: 8 } },
      { id: 'a2b_log_2', sprite: 'f4_log_diag', x: 1630, y: 545, w: 128, h: 54, collisionInset: { left: 14, top: 20, right: 14, bottom: 8 } },
      { id: 'a2b_stump_1', sprite: 'f4_stump', x: 965, y: 1175, w: 62, h: 50, collisionInset: { left: 10, top: 22, right: 10, bottom: 6 } },
      { id: 'a2b_bush_1', sprite: 'f4_fern_bush', x: 270, y: 575, w: 46, h: 66 },
      { id: 'a2b_bush_2', sprite: 'f4_flower_bush_lg', x: 645, y: 575, w: 68, h: 52 },
      { id: 'a2b_bush_3', sprite: 'f4_flowering_bush', x: 880, y: 575, w: 54, h: 56 },
      { id: 'a2b_bush_4', sprite: 'f4_fern_bush', x: 1030, y: 575, w: 46, h: 66 },
      { id: 'a2b_bush_5', sprite: 'f4_bush_med_1', x: 1255, y: 635, w: 44, h: 54 },
      { id: 'a2b_bush_6', sprite: 'f4_flower_bush_lg', x: 1555, y: 575, w: 68, h: 52 },
      { id: 'a2b_bush_7', sprite: 'f4_conifer_sapling', x: 1995, y: 535, w: 42, h: 70 },
      { id: 'a2b_bush_8', sprite: 'f4_flowering_bush', x: 1255, y: 1005, w: 54, h: 56 },
      { id: 'a2b_bush_9', sprite: 'f4_fern_bush', x: 1995, y: 1005, w: 46, h: 66 },
    ],
  },

  area_3: {
    baseStyle: 'coast',
    roads: [
      { x: 1092, y: 36, w: 202, h: 725, style: 'asphalt' },
      { x: 650, y: 583, w: 1714, h: 178, style: 'asphalt' },
    ],
    waterRects: [
      // Perairan Laut Dalam Barat Daya di luar garis pantai & dermaga
      { x: 0, y: 1035, w: 795, h: 315, collision: true },
      // Perairan Laut Dalam tepat di ujung Selatan Dermaga Barat
      { x: 795, y: 1255, w: 247, h: 95, collision: true },
      // Perairan Laut Dalam Tengah antara Dermaga Barat dan Teluk Pelabuhan Timur
      { x: 1042, y: 1018, w: 618, h: 332, collision: true },
      // Kolam Air Dalam Teluk Pelabuhan Timur (dikelilingi dermaga beton, tangga & dermaga kayu)
      { x: 1860, y: 965, w: 315, h: 255, collision: true },
      // Perairan Laut Dalam di bawah dermaga kayu Timur & tepi paling Timur
      { x: 1920, y: 1110, w: 480, h: 240, collision: true },
      { x: 1660, y: 1308, w: 740, h: 42, collision: true },
      { x: 2290, y: 965, w: 110, h: 385, collision: true },
    ],
    props: [
      // === TEBING BATU PESISIR BARAT ===
      {
        id: 'a3_cliff_nw',
        sprite: 'beach_cliff_west',
        x: 0,
        y: 36,
        w: 138,
        h: 468,
        sortYOffset: -220,
        collisionInset: { left: 0, top: 0, right: 20, bottom: 16 },
      },
      {
        id: 'a3_cliff_sw',
        sprite: 'beach_cliff_west',
        x: 0,
        y: 504,
        w: 138,
        h: 468,
        sortYOffset: -220,
        collisionInset: { left: 0, top: 0, right: 20, bottom: 16 },
      },
      // === PROPI PANTAI BARAT DAYA (tileset-5) ===
      {
        id: 'a3_tidepool',
        sprite: 'beach_tidepool',
        x: 185,
        y: 605,
        w: 170,
        h: 172,
        sortYOffset: -120,
        collisionInset: { left: 26, top: 36, right: 26, bottom: 28 },
      },
      {
        id: 'a3_resort_1',
        sprite: 'beach_resort_set_1',
        x: 475,
        y: 590,
        w: 136,
        h: 124,
        sortYOffset: -10,
        collisionInset: { left: 28, top: 32, right: 28, bottom: 26 },
      },
      {
        id: 'a3_resort_2',
        sprite: 'beach_resort_set_2',
        x: 415,
        y: 742,
        w: 196,
        h: 118,
        sortYOffset: -10,
        collisionInset: { left: 54, top: 36, right: 54, bottom: 44 },
      },
      {
        id: 'a3_crab_shells',
        sprite: 'beach_crab_shells',
        x: 315,
        y: 810,
        w: 84,
        h: 74,
        sortYOffset: -40,
      },
      // === KAWASAN PELABUHAN LOGISTIK TIMUR LAUT (tileset-5) ===
      {
        id: 'a3_containers_ne1',
        sprite: 'harbor_containers',
        x: 1360,
        y: 56,
        w: 275,
        h: 173,
        collisionInset: { left: 10, top: 45, right: 10, bottom: 8 },
      },
      {
        id: 'a3_warehouse_ne',
        sprite: 'harbor_warehouse_side',
        x: 1695,
        y: 52,
        w: 250,
        h: 180,
        hasNightWindows: true,
        collisionInset: { left: 10, top: 55, right: 10, bottom: 8 },
      },
      {
        id: 'a3_containers_ne2',
        sprite: 'harbor_containers',
        x: 2005,
        y: 56,
        w: 275,
        h: 173,
        collisionInset: { left: 10, top: 45, right: 10, bottom: 8 },
      },
      {
        id: 'a3_bldg_brick',
        sprite: 'harbor_bldg_brick',
        x: 1355,
        y: 368,
        w: 215,
        h: 188,
        hasNightWindows: true,
        collisionInset: { left: 10, top: 56, right: 10, bottom: 8 },
      },
      {
        id: 'a3_bldg_glass',
        sprite: 'harbor_bldg_glass',
        x: 1615,
        y: 372,
        w: 210,
        h: 184,
        hasNightWindows: true,
        collisionInset: { left: 10, top: 56, right: 10, bottom: 8 },
      },
      {
        id: 'a3_bldg_blue_garage',
        sprite: 'harbor_bldg_garage_blue',
        x: 1870,
        y: 370,
        w: 210,
        h: 186,
        hasNightWindows: true,
        collisionInset: { left: 10, top: 56, right: 10, bottom: 8 },
      },
      {
        id: 'a3_bldg_booth',
        sprite: 'harbor_bldg_booth',
        x: 2125,
        y: 410,
        w: 112,
        h: 146,
        hasNightWindows: true,
        collisionInset: { left: 8, top: 40, right: 8, bottom: 8 },
      },
      // === PELABUHAN KARGO & DEREK SELATAN JALAN ASPAL (tileset-5) ===
      {
        id: 'a3_crane_west',
        sprite: 'harbor_crane',
        x: 1345,
        y: 768,
        w: 134,
        h: 172,
        collisionInset: { left: 26, top: 96, right: 32, bottom: 10 },
      },
      {
        id: 'a3_bldg_brick_garage',
        sprite: 'harbor_bldg_garage_brick',
        x: 1545,
        y: 766,
        w: 206,
        h: 182,
        hasNightWindows: true,
        collisionInset: { left: 10, top: 56, right: 10, bottom: 8 },
      },
      {
        id: 'a3_containers_se',
        sprite: 'harbor_containers',
        x: 1820,
        y: 778,
        w: 255,
        h: 160,
        collisionInset: { left: 10, top: 42, right: 10, bottom: 8 },
      },
      {
        id: 'a3_crane_east',
        sprite: 'harbor_crane',
        x: 2145,
        y: 768,
        w: 134,
        h: 172,
        collisionInset: { left: 26, top: 96, right: 32, bottom: 10 },
      },
      // === LAMPU JALAN ASPAL AREA 3A (tileset-2) ===
      {
        id: 'a3_lamp_n_w',
        sprite: 'city_lamp',
        x: 1072,
        y: 220,
        w: 22,
        h: 92,
        collisionInset: { left: 4, top: 64, right: 4, bottom: 6 },
      },
      {
        id: 'a3_lamp_n_e',
        sprite: 'city_lamp',
        x: 1296,
        y: 220,
        w: 22,
        h: 92,
        collisionInset: { left: 4, top: 64, right: 4, bottom: 6 },
      },
      {
        id: 'a3_lamp_m_w',
        sprite: 'city_lamp',
        x: 1072,
        y: 445,
        w: 22,
        h: 92,
        collisionInset: { left: 4, top: 64, right: 4, bottom: 6 },
      },
      {
        id: 'a3_lamp_m_e',
        sprite: 'city_lamp',
        x: 1296,
        y: 445,
        w: 22,
        h: 92,
        collisionInset: { left: 4, top: 64, right: 4, bottom: 6 },
      },
      {
        id: 'a3_lamp_e_1',
        sprite: 'city_lamp',
        x: 1585,
        y: 500,
        w: 22,
        h: 92,
        collisionInset: { left: 4, top: 64, right: 4, bottom: 6 },
      },
      {
        id: 'a3_lamp_e_2',
        sprite: 'city_lamp',
        x: 1840,
        y: 500,
        w: 22,
        h: 92,
        collisionInset: { left: 4, top: 64, right: 4, bottom: 6 },
      },
      {
        id: 'a3_lamp_e_3',
        sprite: 'city_lamp',
        x: 2095,
        y: 500,
        w: 22,
        h: 92,
        collisionInset: { left: 4, top: 64, right: 4, bottom: 6 },
      },
    ],
  },

  area_3b: {
    baseStyle: 'coast',
    roads: [
      { x: 0, y: 598, w: 1116, h: 148, style: 'asphalt' },
    ],
    waterRects: [
      // Samudera Utara & Sekitar Jembatan Kayu (memberi celah aman untuk jembatan y = 622..722 dan Pulau Timur x = 1545..1920, y = 470..875)
      { x: 1170, y: 0, w: 1230, h: 468, collision: true },
      { x: 1152, y: 468, w: 393, h: 152, collision: true },
      // Samudera Selatan & Semenanjung Pasir Selatan (fg_3b_3 di 1193, 1021 tetap dapat dijangkau)
      { x: 1155, y: 724, w: 390, h: 205, collision: true },
      { x: 1255, y: 929, w: 290, h: 165, collision: true },
      { x: 1185, y: 1094, w: 360, h: 256, collision: true },
      // Laut Selatan & Samudera Biru Tua Timur di luar Pulau Kecil (memuat Palung Dimensi di x=2145, y=672)
      { x: 1545, y: 875, w: 855, h: 475, collision: true },
      { x: 1922, y: 468, w: 478, h: 407, collision: true },
    ],
    props: [
      // === TEBING BATU PESISIR BARAT (LANJUTAN AREA 3A · tileset-5) ===
      {
        id: 'a3b_cliff_nw',
        sprite: 'beach_cliff_west',
        x: 0,
        y: 36,
        w: 138,
        h: 468,
        sortYOffset: -220,
        collisionInset: { left: 0, top: 0, right: 20, bottom: 16 },
      },
      {
        id: 'a3b_cliff_sw',
        sprite: 'beach_cliff_west',
        x: 0,
        y: 815,
        w: 138,
        h: 468,
        sortYOffset: -220,
        collisionInset: { left: 0, top: 0, right: 20, bottom: 16 },
      },
      // === TAMAN SEMAK JALAN PESISIR (tileset-2) ===
      {
        id: 'a3b_hedge_nw1',
        sprite: 'city_hedge_wide',
        x: 175,
        y: 120,
        w: 200,
        h: 102,
        collisionInset: { left: 8, top: 32, right: 8, bottom: 8 },
      },
      {
        id: 'a3b_hedge_nw2',
        sprite: 'city_hedge_2trees',
        x: 420,
        y: 112,
        w: 192,
        h: 118,
        collisionInset: { left: 10, top: 45, right: 10, bottom: 8 },
      },
      {
        id: 'a3b_hedge_nw3',
        sprite: 'city_hedge_2trees',
        x: 660,
        y: 112,
        w: 192,
        h: 118,
        collisionInset: { left: 10, top: 45, right: 10, bottom: 8 },
      },
      {
        id: 'a3b_hedge_sw1',
        sprite: 'city_hedge_wide',
        x: 200,
        y: 1120,
        w: 200,
        h: 102,
        collisionInset: { left: 8, top: 32, right: 8, bottom: 8 },
      },
      {
        id: 'a3b_hedge_sw2',
        sprite: 'city_hedge_2trees',
        x: 450,
        y: 1110,
        w: 192,
        h: 118,
        collisionInset: { left: 10, top: 45, right: 10, bottom: 8 },
      },
      // === LAMPU JALAN & BANGKU TROTOAR JALAN ASPAL LURUS (tileset-2) ===
      { id: 'a3b_lamp_n1', sprite: 'city_lamp', x: 310, y: 528, w: 20, h: 82 },
      { id: 'a3b_lamp_n2', sprite: 'city_lamp', x: 560, y: 528, w: 20, h: 82 },
      { id: 'a3b_lamp_n3', sprite: 'city_lamp', x: 810, y: 528, w: 20, h: 82 },
      { id: 'a3b_lamp_n4', sprite: 'city_lamp', x: 1020, y: 528, w: 20, h: 82 },
      { id: 'a3b_lamp_s1', sprite: 'city_lamp', x: 310, y: 678, w: 20, h: 82 },
      { id: 'a3b_lamp_s2', sprite: 'city_lamp', x: 560, y: 678, w: 20, h: 82 },
      { id: 'a3b_lamp_s3', sprite: 'city_lamp', x: 810, y: 678, w: 20, h: 82 },
      { id: 'a3b_lamp_s4', sprite: 'city_lamp', x: 1020, y: 678, w: 20, h: 82 },
      { id: 'a3b_bench_n1', sprite: 'city_bench_front', x: 425, y: 590, w: 62, h: 32 },
      { id: 'a3b_bench_n2', sprite: 'city_bench_front', x: 685, y: 590, w: 62, h: 32 },
      { id: 'a3b_bench_n3', sprite: 'city_bench_front', x: 915, y: 590, w: 62, h: 32 },
      { id: 'a3b_bench_s2', sprite: 'city_bench_front', x: 685, y: 722, w: 62, h: 32 },
      { id: 'a3b_bench_s3', sprite: 'city_bench_front', x: 915, y: 722, w: 62, h: 32 },
      // === DEKORASI PANTAI, KOLAM PASANG, ALANG-ALANG & PULAU TIMUR (tileset-5) ===
      {
        id: 'a3b_tidepool_n',
        sprite: 'beach_tidepool',
        x: 765,
        y: 265,
        w: 165,
        h: 168,
        sortYOffset: -120,
        collisionInset: { left: 26, top: 36, right: 26, bottom: 28 },
      },
      {
        id: 'a3b_tidepool_s',
        sprite: 'beach_tidepool',
        x: 245,
        y: 840,
        w: 165,
        h: 168,
        sortYOffset: -120,
        collisionInset: { left: 26, top: 36, right: 26, bottom: 28 },
      },
      { id: 'a3b_reeds_nw', sprite: 'beach_reeds_patch', x: 940, y: 88, w: 140, h: 112, sortYOffset: -40 },
      { id: 'a3b_reeds_sw', sprite: 'beach_reeds_patch', x: 740, y: 1165, w: 140, h: 112, sortYOffset: -40 },
      { id: 'a3b_shells_s', sprite: 'beach_crab_shells', x: 935, y: 980, w: 88, h: 76, sortYOffset: -40 },
      { id: 'a3b_reeds_island', sprite: 'beach_reeds_patch', x: 1605, y: 478, w: 120, h: 96, sortYOffset: -40 },
      { id: 'a3b_shells_island', sprite: 'beach_crab_shells', x: 1740, y: 785, w: 84, h: 72, sortYOffset: -40 },
    ],
  },

  area_4a: {
    baseStyle: 'town',
    roads: [
      // Jalan penghubung dari Portal Timur Area 1A (2323, 579) menuju Lingkar Jalan Raya Stadion
      { x: 1832, y: 515, w: 530, h: 128, style: 'asphalt' },
      // Jalan Raya Aspal Lingkar Persegi mengelilingi alun-alun Stadion Besar Tim Rocket
      { x: 420, y: 150, w: 1560, h: 128, style: 'asphalt' },
      { x: 420, y: 1050, w: 1560, h: 128, style: 'asphalt' },
      { x: 420, y: 150, w: 148, h: 1028, style: 'asphalt' },
      { x: 1832, y: 150, w: 148, h: 1028, style: 'asphalt' },
    ],
    waterRects: [],
    props: [
      // === STADION BESAR MARKAS TIM ROCKET DI TENGAH AREA 4A (NON-INTERAKTIF, KOLISI PADAT) ===
      {
        id: 'a4a_rocket_stadium',
        sprite: 'rocket_stadium_hq',
        x: 890,
        y: 459,
        w: 620,
        h: 410,
        sortYOffset: -20,
        hasNightWindows: true,
        collisionInset: { left: 18, top: 42, right: 18, bottom: 14 },
      },
      // === LAMPU JALAN & BANGKU TROTOAR DI SEKITAR JALAN RAYA & ALUN-ALUN PAVING ===
      { id: 'a4a_lamp_e_n1', sprite: 'city_lamp', x: 2040, y: 438, w: 18, h: 76 },
      { id: 'a4a_lamp_e_n2', sprite: 'city_lamp', x: 2245, y: 438, w: 18, h: 76 },
      { id: 'a4a_lamp_e_s1', sprite: 'city_lamp', x: 2040, y: 636, w: 18, h: 76 },
      { id: 'a4a_lamp_e_s2', sprite: 'city_lamp', x: 2245, y: 636, w: 18, h: 76 },
      { id: 'a4a_lamp_n1', sprite: 'city_lamp', x: 640, y: 74, w: 18, h: 76 },
      { id: 'a4a_lamp_n2', sprite: 'city_lamp', x: 960, y: 74, w: 18, h: 76 },
      { id: 'a4a_lamp_n3', sprite: 'city_lamp', x: 1440, y: 74, w: 18, h: 76 },
      { id: 'a4a_lamp_n4', sprite: 'city_lamp', x: 1740, y: 74, w: 18, h: 76 },
      { id: 'a4a_lamp_s1', sprite: 'city_lamp', x: 640, y: 1170, w: 18, h: 76 },
      { id: 'a4a_lamp_s2', sprite: 'city_lamp', x: 960, y: 1170, w: 18, h: 76 },
      { id: 'a4a_lamp_s3', sprite: 'city_lamp', x: 1440, y: 1170, w: 18, h: 76 },
      { id: 'a4a_lamp_s4', sprite: 'city_lamp', x: 1740, y: 1170, w: 18, h: 76 },
      { id: 'a4a_lamp_w1', sprite: 'city_lamp', x: 398, y: 440, w: 18, h: 76 },
      { id: 'a4a_lamp_w2', sprite: 'city_lamp', x: 398, y: 800, w: 18, h: 76 },
      { id: 'a4a_lamp_e_loop1', sprite: 'city_lamp', x: 1984, y: 360, w: 18, h: 76 },
      { id: 'a4a_lamp_e_loop2', sprite: 'city_lamp', x: 1984, y: 840, w: 18, h: 76 },
      { id: 'a4a_bench_nw', sprite: 'city_bench_front', x: 815, y: 416, w: 54, h: 28 },
      { id: 'a4a_bench_ne', sprite: 'city_bench_front', x: 1530, y: 416, w: 54, h: 28 },
      { id: 'a4a_bench_sw', sprite: 'city_bench_front', x: 815, y: 892, w: 54, h: 28 },
      { id: 'a4a_bench_se', sprite: 'city_bench_front', x: 1530, y: 892, w: 54, h: 28 },
    ],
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

  for (const water of layout.waterRects) {
    if (!water.collision) continue;
    rects.push({
      left: water.x,
      top: water.y,
      right: water.x + water.w,
      bottom: water.y + water.h,
    });
  }

  // Kaki Gunung Api aktif di Timur Laut Area 2B
  if (areaId === 'area_2b') {
    rects.push({
      left: 1915,
      top: 135,
      right: 2255,
      bottom: 392,
    });
  }

  return rects;
}

function drawRealisticTurnaroundRoundabout(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  asphaltR: number,
  islandR: number,
  sidewalkColor = '#CBD5E1',
  curbColor = '#64748B',
  asphaltColor = '#374151',
  islandGreen = '#4D943D'
): void {
  ctx.save();
  // Trotoar luar bundaran
  ctx.fillStyle = sidewalkColor;
  ctx.beginPath();
  ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = curbColor;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Badan aspal bundaran
  ctx.fillStyle = asphaltColor;
  ctx.beginPath();
  ctx.arc(cx, cy, asphaltR, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = curbColor;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Marka lingkaran putih tipis di aspal bundaran
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.75)';
  ctx.lineWidth = 2;
  ctx.setLineDash([12, 10]);
  ctx.beginPath();
  ctx.arc(cx, cy, (asphaltR + islandR + 8) / 2, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Pulau taman bundaran tengah berpinggir paving
  ctx.fillStyle = sidewalkColor;
  ctx.beginPath();
  ctx.arc(cx, cy, islandR + 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = curbColor;
  ctx.lineWidth = 1.8;
  ctx.stroke();

  ctx.fillStyle = islandGreen;
  ctx.beginPath();
  ctx.arc(cx, cy, islandR, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCleanCrosswalkBars(
  ctx: CanvasRenderingContext2D,
  x: number,
  yTop: number,
  yBot: number,
  barCount = 6
): void {
  ctx.save();
  ctx.fillStyle = 'rgba(248, 250, 252, 0.9)';
  const totalH = yBot - yTop;
  const step = totalH / barCount;
  const barH = step * 0.55;
  for (let i = 0; i < barCount; i++) {
    const by = yTop + i * step + (step - barH) / 2;
    ctx.fillRect(x, by, 30, barH);
  }
  ctx.restore();
}

function renderArea1AsphaltRoads(ctx: CanvasRenderingContext2D): void {
  const roadV = getTilesetSprite('city_road_v');
  const roadVZebra = getTilesetSprite('city_road_v_zebra');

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
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(1092, 36, 202, 1278);
    ctx.fillStyle = '#374151';
    ctx.fillRect(1134, 36, 118, 1278);
  }

  // 2. Jalan Aspal Pasar Horizontal Realistis (128px: trotoar 18px + aspal 92px + trotoar 18px) menerus ke Portal Barat Area 4A + Bundaran Timur
  const hX = 48;
  const hXEnd = 2180;
  const hW = hXEnd - hX;
  const hY = 515;
  const hH = 128;
  const hCenterY = hY + hH / 2; // 579
  const sidewalkH = 18;
  const asphaltTop = hY + sidewalkH; // 533
  const asphaltH = hH - sidewalkH * 2; // 92

  // Bundaran di ujung Timur (x=2180)
  drawRealisticTurnaroundRoundabout(ctx, hXEnd, hCenterY, 76, 58, 18);

  // Badan trotoar paving horizontal atas & bawah
  ctx.save();
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(hX, hY, hW, hH);

  // Garis nat ubin trotoar paving
  ctx.strokeStyle = 'rgba(100, 116, 139, 0.25)';
  ctx.lineWidth = 1;
  for (let gx = hX; gx <= hXEnd; gx += 32) {
    ctx.beginPath();
    ctx.moveTo(gx, hY);
    ctx.lineTo(gx, asphaltTop);
    ctx.moveTo(gx, asphaltTop + asphaltH);
    ctx.lineTo(gx, hY + hH);
    ctx.stroke();
  }

  // Tepian luar trotoar
  ctx.strokeStyle = '#64748B';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(hX, hY);
  ctx.lineTo(hXEnd - 46, hY);
  ctx.moveTo(hX, hY + hH);
  ctx.lineTo(hXEnd - 46, hY + hH);
  ctx.stroke();

  // Badan aspal bersih
  ctx.fillStyle = '#374151';
  ctx.fillRect(hX, asphaltTop, hW, asphaltH);

  // Kanstin (curb) pinggir aspal
  ctx.strokeStyle = '#64748B';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(hX, asphaltTop);
  ctx.lineTo(hXEnd - 54, asphaltTop);
  ctx.moveTo(hX, asphaltTop + asphaltH);
  ctx.lineTo(hXEnd - 54, asphaltTop + asphaltH);
  ctx.stroke();
  ctx.restore();

  // Buka kembali akses aspal ke dalam bundaran kanan
  ctx.save();
  ctx.fillStyle = '#374151';
  ctx.beginPath();
  ctx.arc(hXEnd, hCenterY, 57, 0, Math.PI * 2);
  ctx.fill();
  // Gambar ulang pulau tengah & marka lingkaran bundaran di atas sambungan
  drawRealisticTurnaroundRoundabout(ctx, hXEnd, hCenterY, 76, 58, 18);
  // Bersihkan garis curb di mulut bundaran agar menyatu mulus ke jalur lurus
  ctx.fillStyle = '#374151';
  ctx.fillRect(hXEnd - 68, asphaltTop + 2, 36, asphaltH - 4);
  ctx.restore();

  // 3. Persimpangan 4-Arah Bersih & Melengkung Halus antara Jalan Vertikal & Horizontal
  ctx.save();
  // Bidang aspal persimpangan menyatu penuh tanpa garis terpotong
  ctx.fillStyle = '#374151';
  ctx.fillRect(1088, asphaltTop, 210, asphaltH);
  ctx.fillRect(1136, hY - 6, 114, hH + 12);

  // Sudut belokan melengkung rapi di keempat kuadran simpang
  const rCorner = 18;
  const drawFilletSidewalk = (ix: number, iy: number, dx: number, dy: number) => {
    ctx.fillStyle = '#CBD5E1';
    ctx.beginPath();
    ctx.moveTo(ix, iy);
    ctx.lineTo(ix + dx * rCorner, iy);
    ctx.arcTo(ix, iy, ix, iy + dy * rCorner, rCorner);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#64748B';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(ix + dx * rCorner, iy);
    ctx.quadraticCurveTo(ix, iy, ix, iy + dy * rCorner);
    ctx.stroke();
  };
  // Timpa trotoar sudut di pertemuan tepat (1136, 533), (1250, 533), (1136, 625), (1250, 625)
  ctx.fillStyle = '#374151';
  ctx.fillRect(1118, asphaltTop - 18, 20, 20);
  ctx.fillRect(1248, asphaltTop - 18, 20, 20);
  ctx.fillRect(1118, asphaltTop + asphaltH - 2, 20, 20);
  ctx.fillRect(1248, asphaltTop + asphaltH - 2, 20, 20);
  drawFilletSidewalk(1136, asphaltTop, -1, -1);
  drawFilletSidewalk(1250, asphaltTop, 1, -1);
  drawFilletSidewalk(1136, asphaltTop + asphaltH, -1, 1);
  drawFilletSidewalk(1250, asphaltTop + asphaltH, 1, 1);
  ctx.restore();

  // 4. Zebra Cross Vertikal & Penyeberangan Jalan Pasar Minimalis
  if (roadVZebra) {
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(roadVZebra, 1092, 212, 202, 58);
    ctx.drawImage(roadVZebra, 1092, 1062, 202, 58);
    ctx.restore();
  }

  for (const zx of [148, 520, 1030, 1326, 1520]) {
    drawCleanCrosswalkBars(ctx, zx, asphaltTop + 8, asphaltTop + asphaltH - 8, 6);
  }

  // 5. Marka Garis Tepi & Garis Tengah Minimalis Jalan Aspal
  ctx.save();
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.78)';
  ctx.lineWidth = 2;
  ctx.setLineDash([]);

  const drawVEdges = (yStart: number, yEnd: number) => {
    ctx.beginPath();
    ctx.moveTo(1140, yStart);
    ctx.lineTo(1140, yEnd);
    ctx.moveTo(1246, yStart);
    ctx.lineTo(1246, yEnd);
    ctx.stroke();
  };
  drawVEdges(45, 210);
  drawVEdges(272, 512);
  drawVEdges(646, 1060);
  drawVEdges(1122, 1306);

  const drawHEdges = (xStart: number, xEnd: number) => {
    ctx.beginPath();
    ctx.moveTo(xStart, asphaltTop + 6);
    ctx.lineTo(xEnd, asphaltTop + 6);
    ctx.moveTo(xStart, asphaltTop + asphaltH - 6);
    ctx.lineTo(xEnd, asphaltTop + asphaltH - 6);
    ctx.stroke();
  };
  drawHEdges(62, 138);
  drawHEdges(188, 512);
  drawHEdges(558, 1022);
  drawHEdges(1364, 1512);
  drawHEdges(1558, hXEnd - 68);

  // Garis tengah putus-putus putih bersih
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.85)';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([18, 14]);
  const drawHDashedCenter = (xStart: number, xEnd: number) => {
    ctx.beginPath();
    ctx.moveTo(xStart, hCenterY);
    ctx.lineTo(xEnd, hCenterY);
    ctx.stroke();
  };
  drawHDashedCenter(62, 136);
  drawHDashedCenter(192, 508);
  drawHDashedCenter(564, 1018);
  drawHDashedCenter(1370, 1508);
  drawHDashedCenter(1564, hXEnd - 74);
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

function renderArea3CoastalTerrainAndRoads(ctx: CanvasRenderingContext2D): void {
  const sandTile = getTilesetSprite('beach_sand_tile');
  const shoreCurve = getTilesetSprite('beach_shore_curve');
  const deepOceanTile = getTilesetSprite('ocean_deep_tile');
  const oceanSurfTop = getTilesetSprite('ocean_surf_top_strip');
  const harborBayBasin = getTilesetSprite('harbor_bay_basin');
  const boardwalkClean = getTilesetSprite('harbor_boardwalk_clean');
  const pierStairs = getTilesetSprite('harbor_pier_stairs');
  const pierT = getTilesetSprite('harbor_pier_t');

  // 1. Hamparan Pantai Berpasir Tropis (Barat Daya: x = 0..1095, y = 550..1040)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, 565);
  ctx.bezierCurveTo(280, 540, 520, 575, 680, 558);
  ctx.lineTo(1095, 558);
  ctx.lineTo(1095, 1035);
  ctx.lineTo(0, 1035);
  ctx.closePath();
  ctx.fillStyle = '#EDD59D';
  ctx.fill();
  if (sandTile) {
    ctx.clip();
    ctx.imageSmoothingEnabled = false;
    for (let sy = 540; sy < 1040; sy += sandTile.height) {
      for (let sx = 0; sx < 1100; sx += sandTile.width) {
        ctx.drawImage(sandTile, sx, sy, sandTile.width, sandTile.height);
      }
    }
  }
  ctx.restore();

  // 2. Plaza Beton Pelabuhan Logistik (Timur Laut & Apron Selatan)
  const paintConcretePad = (px: number, py: number, pw: number, ph: number) => {
    ctx.save();
    ctx.fillStyle = '#B8BDC4';
    ctx.fillRect(px, py, pw, ph);
    ctx.strokeStyle = 'rgba(90, 96, 108, 0.16)';
    ctx.lineWidth = 1.5;
    for (let gx = px + 96; gx < px + pw; gx += 96) {
      ctx.beginPath();
      ctx.moveTo(gx, py);
      ctx.lineTo(gx, py + ph);
      ctx.stroke();
    }
    for (let gy = py + 96; gy < py + ph; gy += 96) {
      ctx.beginPath();
      ctx.moveTo(px, gy);
      ctx.lineTo(px + pw, gy);
      ctx.stroke();
    }
    ctx.strokeStyle = '#7E8590';
    ctx.lineWidth = 4;
    ctx.strokeRect(px + 2, py + 2, pw - 4, ph - 4);
    ctx.restore();
  };
  // Zona Logistik Pelabuhan Timur Laut
  paintConcretePad(1315, 42, 1050, 540);
  // Apron Dermaga Pelabuhan Selatan
  paintConcretePad(1085, 761, 1280, 224);

  // 3. Perairan Laut Biru Polos di Sepanjang Selatan
  ctx.fillStyle = '#2563EB';
  ctx.fillRect(0, 980, WORLD_WIDTH, WORLD_HEIGHT - 980);

  // Tepi batu beton penahan ombak (Seawall Selatan)
  ctx.fillStyle = '#8C929C';
  ctx.fillRect(1085, 966, 585, 16);
  ctx.fillStyle = '#686F7A';
  ctx.fillRect(1085, 980, 585, 6);

  // 5. Teluk Pelabuhan Timur Lengkap (Dermaga, Tangga, Pelampung, Ban Karet dari tileset-5)
  if (harborBayBasin) {
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(harborBayBasin, 1660, 795, 673, 555);
    ctx.restore();
  }

  // 6. Jalan Papan Kayu Pantai <-> Dermaga Barat-Tengah (tileset-5)
  if (boardwalkClean) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(455, 890, 630, 96);
    ctx.clip();
    ctx.imageSmoothingEnabled = false;
    for (let bx = 455; bx < 1085; bx += 268) {
      ctx.drawImage(boardwalkClean, bx, 890, 276, 96);
    }
    ctx.restore();
    // Lis kayu pembatas transisi rapi ke apron dermaga pelabuhan
    ctx.save();
    ctx.fillStyle = '#654321';
    ctx.fillRect(1082, 890, 4, 96);
    ctx.restore();
  }

  if (pierStairs && pierT) {
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(pierStairs, 775, 922, 290, 140);
    ctx.drawImage(pierT, 812, 1052, 220, 196);
    ctx.restore();
  }

  // 7. Jaringan Jalan Aspal Realistis & Bundaran (Portal Area 00 Utara <-> Portal Area 3B Timur + Akses Training Center & Pelabuhan)
  const roadV = getTilesetSprite('city_road_v');
  const roadVZebra = getTilesetSprite('city_road_v_zebra');

  // 7a. Ruas Jalan Aspal Vertikal Utama (Portal Area 00 di Utara -> Simpang Tengah -> Pintu Masuk Pelabuhan Selatan pada y = 761)
  const vX = 1092;
  const vW = 202;
  const vYStart = 36;
  const vYEnd = 761;
  if (roadV) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(vX, vYStart, vW, vYEnd - vYStart);
    ctx.clip();
    ctx.imageSmoothingEnabled = false;
    for (let ty = vYStart; ty < vYEnd; ty += roadV.height) {
      ctx.drawImage(roadV, vX, ty, vW, roadV.height);
    }
    ctx.restore();
  } else {
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(vX, vYStart, vW, vYEnd - vYStart);
    ctx.fillStyle = '#374151';
    ctx.fillRect(vX + 42, vYStart, 118, vYEnd - vYStart);
  }

  // 7b. Ruas Jalan Aspal Horizontal Realistis (128px: trotoar 18px + aspal 92px + trotoar 18px)
  // Membentang rapi dari bundaran depan Poke Training Center (x=680) hingga Portal Area 3B Timur (x=2320)
  const hX = 680;
  const hXEnd = 2320;
  const hW = hXEnd - hX;
  const hY = 608;
  const hH = 128;
  const hCenterY = hY + hH / 2; // 672
  const sidewalkH = 18;
  const asphaltTop = hY + sidewalkH; // 626
  const asphaltH = hH - sidewalkH * 2; // 92

  // Bundaran turnaround depan Training Center (Barat) & ujung Portal 3B (Timur)
  drawRealisticTurnaroundRoundabout(ctx, hX, hCenterY, 74, 56, 17);
  drawRealisticTurnaroundRoundabout(ctx, hXEnd, hCenterY, 74, 56, 17);

  // Pelataran trotoar paving jalan horizontal
  ctx.save();
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(hX, hY, hW, hH);

  // Garis nat ubin trotoar
  ctx.strokeStyle = 'rgba(100, 116, 139, 0.25)';
  ctx.lineWidth = 1;
  for (let gx = hX; gx <= hXEnd; gx += 32) {
    ctx.beginPath();
    ctx.moveTo(gx, hY);
    ctx.lineTo(gx, asphaltTop);
    ctx.moveTo(gx, asphaltTop + asphaltH);
    ctx.lineTo(gx, hY + hH);
    ctx.stroke();
  }

  // Tepian luar trotoar
  ctx.strokeStyle = '#64748B';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(hX + 46, hY);
  ctx.lineTo(hXEnd - 46, hY);
  ctx.moveTo(hX + 46, hY + hH);
  ctx.lineTo(hXEnd - 46, hY + hH);
  ctx.stroke();

  // Jalur penghubung paving rapi dari trotoar atas ke pintu Poke Training Center (doorX: 860, doorY: 553)
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(820, 553, 80, hY - 553 + 2);
  ctx.strokeStyle = '#64748B';
  ctx.lineWidth = 2;
  ctx.strokeRect(820, 553, 80, hY - 553);

  // Badan aspal gelap bersih
  ctx.fillStyle = '#374151';
  ctx.fillRect(hX, asphaltTop, hW, asphaltH);

  // Kanstin pinggir aspal
  ctx.strokeStyle = '#64748B';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(hX + 52, asphaltTop);
  ctx.lineTo(hXEnd - 52, asphaltTop);
  ctx.moveTo(hX + 52, asphaltTop + asphaltH);
  ctx.lineTo(hXEnd - 52, asphaltTop + asphaltH);
  ctx.stroke();
  ctx.restore();

  // Buka akses aspal menyambung ke bundaran barat & timur
  ctx.save();
  ctx.fillStyle = '#374151';
  ctx.beginPath();
  ctx.arc(hX, hCenterY, 55, 0, Math.PI * 2);
  ctx.arc(hXEnd, hCenterY, 55, 0, Math.PI * 2);
  ctx.fill();
  drawRealisticTurnaroundRoundabout(ctx, hX, hCenterY, 74, 56, 17);
  drawRealisticTurnaroundRoundabout(ctx, hXEnd, hCenterY, 74, 56, 17);
  ctx.fillStyle = '#374151';
  ctx.fillRect(hX + 30, asphaltTop + 2, 36, asphaltH - 4);
  ctx.fillRect(hXEnd - 66, asphaltTop + 2, 36, asphaltH - 4);
  ctx.restore();

  // 7c. Persimpangan 4-Arah Simpang Tengah yang mulus tanpa patahan sambungan
  ctx.save();
  ctx.fillStyle = '#374151';
  ctx.fillRect(1088, asphaltTop, 210, asphaltH);
  ctx.fillRect(1136, hY - 6, 114, hH + 12);

  const rCorner = 18;
  const drawCornerSidewalk = (ix: number, iy: number, dx: number, dy: number) => {
    ctx.fillStyle = '#CBD5E1';
    ctx.beginPath();
    ctx.moveTo(ix, iy);
    ctx.lineTo(ix + dx * rCorner, iy);
    ctx.arcTo(ix, iy, ix, iy + dy * rCorner, rCorner);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#64748B';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(ix + dx * rCorner, iy);
    ctx.quadraticCurveTo(ix, iy, ix, iy + dy * rCorner);
    ctx.stroke();
  };
  ctx.fillStyle = '#374151';
  ctx.fillRect(1118, asphaltTop - 18, 20, 20);
  ctx.fillRect(1248, asphaltTop - 18, 20, 20);
  ctx.fillRect(1118, asphaltTop + asphaltH - 2, 20, 20);
  ctx.fillRect(1248, asphaltTop + asphaltH - 2, 20, 20);
  drawCornerSidewalk(1136, asphaltTop, -1, -1);
  drawCornerSidewalk(1250, asphaltTop, 1, -1);
  drawCornerSidewalk(1136, asphaltTop + asphaltH, -1, 1);
  drawCornerSidewalk(1250, asphaltTop + asphaltH, 1, 1);
  ctx.restore();

  // 7d. Zebra Cross Tambahan: Utara Portal 00, Gerbang Pelabuhan Selatan, & Jalur Horizontal
  if (roadVZebra) {
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(roadVZebra, 1092, 210, 202, 58);
    ctx.drawImage(roadVZebra, 1092, 738, 202, 23);
    ctx.restore();
  }

  for (const zx of [845, 2105]) {
    drawCleanCrosswalkBars(ctx, zx, asphaltTop + 8, asphaltTop + asphaltH - 8, 6);
  }

  // 7e. Marka Garis Tepi & Marka Tengah Minimalis
  ctx.save();
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.78)';
  ctx.lineWidth = 2;
  ctx.setLineDash([]);

  const drawVEdges = (yStart: number, yEnd: number) => {
    ctx.beginPath();
    ctx.moveTo(1140, yStart);
    ctx.lineTo(1140, yEnd);
    ctx.moveTo(1246, yStart);
    ctx.lineTo(1246, yEnd);
    ctx.stroke();
  };
  drawVEdges(45, 208);
  drawVEdges(270, 606);

  const drawHEdges = (xStart: number, xEnd: number) => {
    ctx.beginPath();
    ctx.moveTo(xStart, asphaltTop + 6);
    ctx.lineTo(xEnd, asphaltTop + 6);
    ctx.moveTo(xStart, asphaltTop + asphaltH - 6);
    ctx.lineTo(xEnd, asphaltTop + asphaltH - 6);
    ctx.stroke();
  };
  drawHEdges(hX + 64, 838);
  drawHEdges(884, 1072);
  drawHEdges(1314, 2096);
  drawHEdges(2142, hXEnd - 64);

  ctx.strokeStyle = 'rgba(248, 250, 252, 0.85)';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([18, 14]);
  const drawHDashedCenter = (xStart: number, xEnd: number) => {
    ctx.beginPath();
    ctx.moveTo(xStart, hCenterY);
    ctx.lineTo(xEnd, hCenterY);
    ctx.stroke();
  };
  drawHDashedCenter(hX + 70, 834);
  drawHDashedCenter(890, 1068);
  drawHDashedCenter(1320, 2092);
  drawHDashedCenter(2148, hXEnd - 70);
  ctx.restore();
}

function getArea3BShorelineX(y: number): number {
  if (y < 520) {
    return 1138 + Math.sin(y * 0.011) * 18;
  }
  if (y < 835) {
    return 1142;
  }
  if (y < 1125) {
    const t = Math.sin(((y - 835) / 290) * Math.PI);
    return 1146 + t * 96;
  }
  return 1152 + Math.sin(y * 0.014) * 14;
}

function renderArea3BOceanAbyssTerrain(ctx: CanvasRenderingContext2D): void {
  const sandTile = getTilesetSprite('beach_sand_tile');
  const grassTile = getTilesetSprite('beach_grass_tile');
  const roadHSprite = getTilesetSprite('city_road_h_clean');
  const roadHCapSprite = getTilesetSprite('city_road_h_cap_clean');
  const zebraStripes = getTilesetSprite('city_zebra_stripes');
  const boardwalkClean = getTilesetSprite('harbor_boardwalk_clean');

  // 1. PARUH KANAN (50% SEBELAH KANAN): LAUTAN -> SAMUDERA BIRU TUA -> LUBANG KE DUNIA LAINNYA
  const oceanGrad = ctx.createLinearGradient(1100, 0, WORLD_WIDTH, 0);
  oceanGrad.addColorStop(0, '#0EA5E9');
  oceanGrad.addColorStop(0.22, '#1D4ED8');
  oceanGrad.addColorStop(0.55, '#0F2A6B');
  oceanGrad.addColorStop(0.82, '#071338');
  oceanGrad.addColorStop(1, '#03081C');
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(1080, 0, WORLD_WIDTH - 1080, WORLD_HEIGHT);

  // Kontur palung samudera biru tua pekat di sekitar lubang dimensi (vx=2145, vy=672)
  const vx = 2145;
  const vy = 672;
  const abyssTint = ctx.createRadialGradient(vx, vy, 30, vx, vy, 460);
  abyssTint.addColorStop(0, '#02040F');
  abyssTint.addColorStop(0.32, '#070E2B');
  abyssTint.addColorStop(0.68, 'rgba(15, 31, 77, 0.72)');
  abyssTint.addColorStop(1, 'rgba(15, 31, 77, 0)');
  ctx.fillStyle = abyssTint;
  ctx.fillRect(1560, 120, 840, 1110);

  // Alur garis arus samudera dalam & riak batu dasar laut
  ctx.save();
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
  ctx.lineWidth = 3;
  for (let row = 90; row < WORLD_HEIGHT; row += 125) {
    ctx.beginPath();
    ctx.moveTo(1230, row);
    ctx.bezierCurveTo(1480, row - 28, 1730, row + 28, 1980, row - 10);
    ctx.stroke();
  }
  ctx.restore();

  // Lubang Samudera ke Dunia Lainnya (Pusaran Palung Gelap & Cincin Energi Dimensi)
  ctx.save();
  const outerHalo = ctx.createRadialGradient(vx, vy, 40, vx, vy, 230);
  outerHalo.addColorStop(0, 'rgba(139, 92, 246, 0.45)');
  outerHalo.addColorStop(0.45, 'rgba(56, 189, 248, 0.22)');
  outerHalo.addColorStop(1, 'rgba(3, 8, 28, 0)');
  ctx.fillStyle = outerHalo;
  ctx.beginPath();
  ctx.ellipse(vx, vy, 230, 175, 0, 0, Math.PI * 2);
  ctx.fill();

  // Gelang arus air samudera terhisap ke palung
  const trenchRings = [
    { rx: 188, ry: 140, color: '#0B1C4E' },
    { rx: 154, ry: 112, color: '#071133' },
    { rx: 120, ry: 86, color: '#04091E' },
    { rx: 86, ry: 60, color: '#01030A' },
  ];
  for (const ring of trenchRings) {
    ctx.fillStyle = ring.color;
    ctx.beginPath();
    ctx.ellipse(vx, vy, ring.rx, ring.ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.28)';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }
  ctx.restore();

  // 2. PARUH KIRI (50% SEBELAH KIRI): DARATAN LANJUTAN AREA 3A (TANAH TILESET-5)
  const traceWestCoast = () => {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    for (let y = 0; y <= WORLD_HEIGHT; y += 16) {
      ctx.lineTo(getArea3BShorelineX(y), y);
    }
    ctx.lineTo(0, WORLD_HEIGHT);
    ctx.closePath();
  };

  // Buih ombak & perairan dangkal pirus di tepi garis pantai barat
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(1060, 0);
  for (let y = 0; y <= WORLD_HEIGHT; y += 16) {
    ctx.lineTo(getArea3BShorelineX(y) + 56, y);
  }
  ctx.lineTo(1060, WORLD_HEIGHT);
  ctx.closePath();
  ctx.fillStyle = 'rgba(34, 211, 238, 0.42)';
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(1060, 0);
  for (let y = 0; y <= WORLD_HEIGHT; y += 16) {
    ctx.lineTo(getArea3BShorelineX(y) + 22, y);
  }
  ctx.lineTo(1060, WORLD_HEIGHT);
  ctx.closePath();
  ctx.fillStyle = 'rgba(224, 242, 254, 0.72)';
  ctx.fill();
  ctx.restore();

  // Hamparan tanah pasir pantai utama dari tileset-5
  ctx.save();
  traceWestCoast();
  ctx.fillStyle = '#EDD59D';
  ctx.fill();
  ctx.clip();
  ctx.imageSmoothingEnabled = false;
  if (sandTile) {
    for (let sy = 0; sy < WORLD_HEIGHT; sy += sandTile.height) {
      for (let sx = 0; sx < 1280; sx += sandTile.width) {
        ctx.drawImage(sandTile, sx, sy, sandTile.width, sandTile.height);
      }
    }
  }

  // Lapisan rumput pesisir dari tileset-5 di sabuk barat laut & barat daya (menghubungkan ke tebing barat Area 3A)
  if (grassTile) {
    const grassZones = [
      { x: 0, y: 0, w: 940, h: 255, r: 90 },
      { x: 0, y: 0, w: 380, h: 525, r: 75 },
      { x: 0, y: 825, w: 340, h: 525, r: 75 },
      { x: 0, y: 1095, w: 880, h: 255, r: 90 },
    ];
    for (const gz of grassZones) {
      ctx.save();
      ctx.beginPath();
      drawRoundRect(ctx, gz.x - 40, gz.y - 40, gz.w + 40, gz.h + 40, gz.r);
      ctx.clip();
      for (let gy = Math.max(0, gz.y); gy < gz.y + gz.h; gy += grassTile.height) {
        for (let gx = Math.max(0, gz.x); gx < gz.x + gz.w; gx += grassTile.width) {
          ctx.drawImage(grassTile, gx, gy, grassTile.width, grassTile.height);
        }
      }
      ctx.restore();
    }
  }
  ctx.restore();

  // Garis tepi bibir pantai basah barat
  ctx.save();
  ctx.beginPath();
  for (let y = 0; y <= WORLD_HEIGHT; y += 16) {
    const sx = getArea3BShorelineX(y);
    if (y === 0) ctx.moveTo(sx, y);
    else ctx.lineTo(sx, y);
  }
  ctx.strokeStyle = '#C8A96B';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.restore();

  // 3. PULAU KECIL BERPASIR DI TENGAH LAUT TIMUR (x = 1545..1920, y = 470..875)
  const islandCx = 1732;
  const islandCy = 672;
  const traceIsland = (padX = 0, padY = 0) => {
    ctx.beginPath();
    ctx.ellipse(islandCx, islandCy, 190 + padX, 204 + padY, 0, 0, Math.PI * 2);
  };
  ctx.save();
  traceIsland(46, 46);
  ctx.fillStyle = 'rgba(34, 211, 238, 0.38)';
  ctx.fill();
  traceIsland(18, 18);
  ctx.fillStyle = 'rgba(224, 242, 254, 0.72)';
  ctx.fill();
  traceIsland(0, 0);
  ctx.fillStyle = '#EDD59D';
  ctx.fill();
  ctx.strokeStyle = '#C8A96B';
  ctx.lineWidth = 5;
  ctx.stroke();
  if (sandTile) {
    ctx.save();
    traceIsland(-4, -4);
    ctx.clip();
    ctx.imageSmoothingEnabled = false;
    for (let sy = 460; sy < 890; sy += sandTile.height) {
      for (let sx = 1530; sx < 1940; sx += sandTile.width) {
        ctx.drawImage(sandTile, sx, sy, sandTile.width, sandTile.height);
      }
    }
    ctx.restore();
  }
  ctx.restore();

  // 4. JEMBATAN / DERMAGA KAYU DARI TILESET-5 MENGHUBUNGKAN DARATAN BARAT KE PULAU TIMUR
  // Dinding penahan ombak beton di ujung jalan daratan (x=1100..1154)
  ctx.save();
  ctx.fillStyle = '#94A3B8';
  ctx.fillRect(1106, 588, 38, 168);
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 3;
  ctx.strokeRect(1106, 588, 38, 168);
  ctx.restore();

  if (boardwalkClean) {
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
    ctx.fillRect(1118, 722, 460, 12);
    ctx.beginPath();
    ctx.rect(1112, 622, 472, 100);
    ctx.clip();
    ctx.imageSmoothingEnabled = false;
    for (let bx = 1112; bx < 1584; bx += 260) {
      ctx.drawImage(boardwalkClean, bx, 622, 268, 100);
    }
    ctx.restore();
  } else {
    ctx.fillStyle = '#9A7148';
    ctx.fillRect(1112, 624, 470, 96);
  }

  // Tangga/ambang kayu transisi mulus di pangkal daratan & ujung pulau timur
  ctx.save();
  ctx.fillStyle = '#78502B';
  ctx.fillRect(1108, 622, 10, 100);
  ctx.fillRect(1576, 622, 10, 100);
  ctx.restore();

  // 5. JALAN ASPAL LURUS DARI TILESET-2 BERUJUNG DERMAGA KAYU (y = 598..746, berpusat di y = 672)
  const roadY = 598;
  const roadHeight = 148;
  const roadEnd = 1072;
  if (roadHSprite && roadHCapSprite) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, roadY, roadEnd, roadHeight);
    ctx.clip();
    ctx.imageSmoothingEnabled = false;
    for (let rx = 0; rx < roadEnd; rx += 92) {
      ctx.drawImage(roadHSprite, rx, roadY, 96, roadHeight);
    }
    ctx.restore();

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(roadHCapSprite, roadEnd - 4, roadY, 44, roadHeight);
    ctx.restore();
  } else {
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(0, roadY, roadEnd + 36, roadHeight);
    ctx.fillStyle = '#374151';
    ctx.fillRect(0, roadY + 24, roadEnd + 14, roadHeight - 48);
  }

  // Zebra cross di pintu masuk barat & di depan dermaga timur (tileset-2)
  if (zebraStripes) {
    for (const zx of [195, 995]) {
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.translate(zx, 672);
      ctx.rotate(Math.PI / 2);
      ctx.drawImage(zebraStripes, -44, -20, 88, 40);
      ctx.restore();
    }
  }
}

function drawRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
}

function renderCleanDirtRoads(ctx: CanvasRenderingContext2D, roads: AreaRoadSegment[]): void {
  if (!roads || roads.length === 0) return;
  const defaultStyle = roads[0]?.style || 'dirt';
  const dirtTile = getTilesetSprite('tile_sand_path') || getTilesetSprite('tile_soil');

  const baseColor =
    defaultStyle === 'soil' ? '#8A5832' : defaultStyle === 'stone' ? '#9CA3AF' : '#C49E6C';
  const fringeColor =
    defaultStyle === 'soil'
      ? 'rgba(74, 42, 18, 0.40)'
      : defaultStyle === 'stone'
      ? 'rgba(55, 65, 81, 0.35)'
      : 'rgba(120, 85, 48, 0.30)';
  const innerEdgeColor =
    defaultStyle === 'soil'
      ? 'rgba(60, 32, 12, 0.22)'
      : defaultStyle === 'stone'
      ? 'rgba(31, 41, 55, 0.22)'
      : 'rgba(92, 53, 24, 0.20)';

  const cornerRadius = 16;

  const buildRoadNetworkPath = () => {
    ctx.beginPath();
    for (const r of roads) {
      drawRoundRect(ctx, r.x, r.y, r.w, r.h, cornerRadius);
    }
  };

  // 1. Lapisan luar: tepian tanah lembut (fringe) yang menyatu alami dengan rumput
  ctx.save();
  buildRoadNetworkPath();
  ctx.strokeStyle = fringeColor;
  ctx.lineWidth = 10;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.restore();

  // 2. Lapisan dasar: warna tanah penuh yang menyatukan seluruh persimpangan tanpa garis potongan
  ctx.save();
  buildRoadNetworkPath();
  ctx.fillStyle = baseColor;
  ctx.fill();
  ctx.restore();

  // 3. Tekstur tanah dari tileset secara merata di dalam seluruh jaringan jalan
  if (dirtTile) {
    ctx.save();
    buildRoadNetworkPath();
    ctx.clip();
    ctx.imageSmoothingEnabled = false;

    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const r of roads) {
      minX = Math.min(minX, r.x);
      minY = Math.min(minY, r.y);
      maxX = Math.max(maxX, r.x + r.w);
      maxY = Math.max(maxY, r.y + r.h);
    }
    const tileSize = defaultStyle === 'soil' ? 48 : 32;
    for (let ty = minY - 32; ty < maxY + 32; ty += tileSize) {
      for (let tx = minX - 32; tx < maxX + 32; tx += tileSize) {
        ctx.drawImage(dirtTile, tx, ty, tileSize, tileSize);
      }
    }
    ctx.restore();
  }

  // 4. Garis batas alami halus di keliling luar jalur jalan
  ctx.save();
  buildRoadNetworkPath();
  ctx.strokeStyle = innerEdgeColor;
  ctx.lineWidth = 2.5;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.restore();
}

function renderArea0MeadowTerrain(ctx: CanvasRenderingContext2D): void {
  const grassTile = getTilesetSprite('tile_grass');
  const flowerGrassTile = getTilesetSprite('tile_grass_flower');
  if (!grassTile && !flowerGrassTile) return;

  // 1. Hamparan rumput bertekstur dari tileset-1 pada padang hijau Desa Permulaan
  if (grassTile) {
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.globalAlpha = 0.34;
    const meadowZones = [
      { x: 30, y: 30, w: 1095, h: 1290 },
      { x: 1260, y: 30, w: 1110, h: 420 },
      { x: 1260, y: 565, w: 305, h: 485 },
      { x: 1915, y: 565, w: 100, h: 485 },
      { x: 1260, y: 740, w: 750, h: 310 },
      { x: 2125, y: 455, w: 245, h: 595 },
      { x: 1260, y: 1165, w: 1110, h: 155 },
    ];
    for (const z of meadowZones) {
      ctx.save();
      ctx.beginPath();
      drawRoundRect(ctx, z.x, z.y, z.w, z.h, 28);
      ctx.clip();
      for (let ty = z.y; ty < z.y + z.h; ty += 48) {
        for (let tx = z.x; tx < z.x + z.w; tx += 48) {
          ctx.drawImage(grassTile, tx, ty, 48, 48);
        }
      }
      ctx.restore();
    }
    ctx.restore();
  }

  // 2. Patch rumput berbunga liar & semanggi tersebar alami dari tileset-1
  if (flowerGrassTile) {
    const flowerPatches: Array<[number, number]> = [
      [130, 310], [260, 155], [405, 195], [510, 390], [670, 125], [840, 160], [1025, 190],
      [96, 560], [260, 610], [395, 585], [685, 645], [890, 580], [1020, 745],
      [145, 920], [285, 865], [440, 995], [635, 1005], [755, 895], [965, 1020],
      [135, 1185], [375, 1250], [510, 1150], [745, 1245], [925, 1170],
      [1330, 145], [1485, 165], [1695, 175], [1865, 170], [1985, 360], [2200, 150], [2280, 325],
      [1295, 600], [1495, 620], [1505, 965], [1660, 775], [1940, 860], [2185, 645], [2265, 945],
      [1345, 1210], [1685, 1235], [1935, 1225], [2245, 1230],
    ];
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.globalAlpha = 0.88;
    for (let i = 0; i < flowerPatches.length; i++) {
      const [px, py] = flowerPatches[i];
      ctx.drawImage(flowerGrassTile, px, py, 36, 36);
      if (i % 2 === 0) {
        ctx.drawImage(flowerGrassTile, px + 34, py + 12, 32, 32);
      }
      if (i % 3 === 0) {
        ctx.drawImage(flowerGrassTile, px - 24, py + 18, 30, 30);
      }
    }
    ctx.restore();
  }
}

function renderArea0VillageRoads(ctx: CanvasRenderingContext2D): void {
  renderArea0MeadowTerrain(ctx);
  const sidewalkColor = '#D6D3D1';
  const curbColor = '#78716C';
  const asphaltColor = '#475569';
  const jointColor = 'rgba(120, 113, 108, 0.24)';

  // Geometri jaringan jalan Desa Permulaan (Area 00)
  // 1. Sumbu vertikal utama: x=1137..1249 (w=112), y=40..1310
  // 2. Cabang Timur Tengah (Rumah Player): x=1137..2117 (w=980), y=460..556 (h=96)
  // 3. Jalur vertikal halaman timur: x=2021..2117 (w=96), y=460..1156 (h=696)
  // 4. Cabang Timur Bawah (Portal 2A): x=1137..2320 (w=1183), y=1060..1156 (h=96)
  const sw = 14; // Lebar trotoar paving di kedua sisi jalan

  const sidewalkSegments = [
    { x: 1137, y: 40, w: 112, h: 1270, r: 16 },
    { x: 1137, y: 460, w: 980, h: 96, r: 22 },
    { x: 2021, y: 460, w: 96, h: 696, r: 22 },
    { x: 1137, y: 1060, w: 1183, h: 96, r: 16 },
  ];

  const asphaltSegments = [
    { x: 1137 + sw, y: 40 + sw, w: 112 - sw * 2, h: 1270 - sw * 2, r: 10 },
    { x: 1137 + sw, y: 460 + sw, w: 980 - sw * 2, h: 96 - sw * 2, r: 14 },
    { x: 2021 + sw, y: 460 + sw, w: 96 - sw * 2, h: 696 - sw * 2, r: 14 },
    { x: 1137 + sw, y: 1060 + sw, w: 1183 - sw * 2, h: 96 - sw * 2, r: 10 },
  ];

  // Bundaran ujung timur (Portal 2A di 2320, 1108)
  drawRealisticTurnaroundRoundabout(
    ctx,
    2320,
    1108,
    62,
    46,
    14,
    sidewalkColor,
    curbColor,
    asphaltColor,
    '#4D943D'
  );

  // Lapisan trotoar paving menyatu
  ctx.save();
  ctx.beginPath();
  for (const s of sidewalkSegments) {
    drawRoundRect(ctx, s.x, s.y, s.w, s.h, s.r);
  }
  ctx.fillStyle = sidewalkColor;
  ctx.fill();
  ctx.strokeStyle = curbColor;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Tekstur nat ubin paving trotoar
  ctx.clip();
  ctx.strokeStyle = jointColor;
  ctx.lineWidth = 1;
  for (let gx = 1136; gx <= 2360; gx += 32) {
    ctx.beginPath();
    ctx.moveTo(gx, 40);
    ctx.lineTo(gx, 1310);
    ctx.stroke();
  }
  for (let gy = 40; gy <= 1310; gy += 32) {
    ctx.beginPath();
    ctx.moveTo(1136, gy);
    ctx.lineTo(2360, gy);
    ctx.stroke();
  }
  ctx.restore();

  // Lapisan badan aspal desa bersih menyatu
  ctx.save();
  ctx.beginPath();
  for (const a of asphaltSegments) {
    drawRoundRect(ctx, a.x, a.y, a.w, a.h, a.r);
  }
  ctx.fillStyle = asphaltColor;
  ctx.fill();
  ctx.strokeStyle = curbColor;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  // Lengkung sudut dalam (fillet) di simpang T utama & simpang timur agar belokan mulus
  ctx.save();
  const drawFillet = (ix: number, iy: number, dx: number, dy: number, r = 14) => {
    ctx.fillStyle = asphaltColor;
    ctx.fillRect(
      dx < 0 ? ix - r - 2 : ix - 2,
      dy < 0 ? iy - r - 2 : iy - 2,
      r + 4,
      r + 4
    );
    ctx.fillStyle = sidewalkColor;
    ctx.beginPath();
    ctx.moveTo(ix, iy);
    ctx.lineTo(ix + dx * r, iy);
    ctx.arcTo(ix, iy, ix, iy + dy * r, r);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = curbColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(ix + dx * r, iy);
    ctx.quadraticCurveTo(ix, iy, ix, iy + dy * r);
    ctx.stroke();
  };
  // Simpang T Tengah (1235, 474) & (1235, 542)
  drawFillet(1235, 474, 1, -1);
  drawFillet(1235, 542, 1, 1);
  // Simpang T Bawah (1235, 1074) & (1235, 1142)
  drawFillet(1235, 1074, 1, -1);
  drawFillet(1235, 1142, 1, 1);
  // Simpang T Halaman Timur (2035, 1074) & (2103, 1074)
  drawFillet(2035, 1074, -1, -1);
  drawFillet(2103, 1074, 1, -1);
  // Sudut dalam belokan L Rumah->Halaman Timur (2035, 542)
  drawFillet(2035, 542, -1, 1);
  ctx.restore();

  // Gambar ulang bundaran Portal 2A & buka mulut aspalnya agar menyatu mulus
  drawRealisticTurnaroundRoundabout(
    ctx,
    2320,
    1108,
    62,
    46,
    14,
    sidewalkColor,
    curbColor,
    asphaltColor,
    '#4D943D'
  );
  ctx.save();
  ctx.fillStyle = asphaltColor;
  ctx.fillRect(2260, 1075, 44, 66);
  ctx.restore();

  // Zebra cross minimalis di simpang desa & depan halaman rumah
  drawCleanCrosswalkBars(ctx, 1525, 480, 536, 5);
  drawCleanCrosswalkBars(ctx, 1875, 480, 536, 5);
  drawCleanCrosswalkBars(ctx, 1280, 1080, 1136, 5);

  // Marka garis tengah putih putus-putus minimalis
  ctx.save();
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.72)';
  ctx.lineWidth = 2;
  ctx.setLineDash([16, 13]);

  // Vertikal utama (x=1193)
  ctx.beginPath();
  ctx.moveTo(1193, 95);
  ctx.lineTo(1193, 466);
  ctx.moveTo(1193, 550);
  ctx.lineTo(1193, 1066);
  ctx.moveTo(1193, 1150);
  ctx.lineTo(1193, 1260);
  ctx.stroke();

  // Horizontal tengah (y=508)
  ctx.beginPath();
  ctx.moveTo(1245, 508);
  ctx.lineTo(1515, 508);
  ctx.moveTo(1565, 508);
  ctx.lineTo(1865, 508);
  ctx.moveTo(1915, 508);
  ctx.lineTo(2062, 508);
  ctx.stroke();

  // Vertikal timur (x=2069)
  ctx.beginPath();
  ctx.moveTo(2069, 520);
  ctx.lineTo(2069, 1066);
  ctx.stroke();

  // Horizontal bawah (y=1108)
  ctx.beginPath();
  ctx.moveTo(1320, 1108);
  ctx.lineTo(2028, 1108);
  ctx.moveTo(2110, 1108);
  ctx.lineTo(2265, 1108);
  ctx.stroke();
  ctx.restore();
}

function getArea2RiverCenterX(areaId: 'area_2a' | 'area_2b', y: number): number {
  if (areaId === 'area_2a') {
    const base =
      y < 560
        ? 1072 - (y / 560) * 62
        : y < 740
        ? 1010 - ((y - 560) / 180) * 64
        : 946;
    return base + Math.sin(y * 0.011) * 10;
  }
  const base = 1175 - (y / 1350) * 30;
  return base + Math.sin(y * 0.008) * 18;
}

function drawVolcanoPeakArea2B(ctx: CanvasRenderingContext2D): void {
  const cx = 2090;
  const baseY = 398;
  const topY = 82;

  ctx.save();
  // Lapisan abu vulkanik & batu basal datar di sekitar kaki gunung api
  const plateauGrad = ctx.createRadialGradient(cx, baseY - 120, 60, cx, baseY - 110, 320);
  plateauGrad.addColorStop(0, 'rgba(68, 56, 51, 0.92)');
  plateauGrad.addColorStop(0.65, 'rgba(87, 74, 64, 0.72)');
  plateauGrad.addColorStop(1, 'rgba(69, 115, 58, 0)');
  ctx.fillStyle = plateauGrad;
  ctx.beginPath();
  ctx.ellipse(cx, baseY - 110, 315, 225, 0, 0, Math.PI * 2);
  ctx.fill();

  // Bayangan lereng gunung api
  ctx.fillStyle = 'rgba(28, 22, 20, 0.36)';
  ctx.beginPath();
  ctx.ellipse(cx, baseY + 6, 226, 48, 0, 0, Math.PI * 2);
  ctx.fill();

  // Badan utama kerucut gunung api bertingkat
  const slopeGrad = ctx.createLinearGradient(cx, topY, cx, baseY);
  slopeGrad.addColorStop(0, '#5A463E');
  slopeGrad.addColorStop(0.45, '#4A3B36');
  slopeGrad.addColorStop(1, '#3B302C');
  ctx.fillStyle = slopeGrad;
  ctx.beginPath();
  ctx.moveTo(cx - 216, baseY);
  ctx.lineTo(cx - 178, baseY - 92);
  ctx.lineTo(cx - 134, baseY - 185);
  ctx.lineTo(cx - 88, topY + 34);
  ctx.lineTo(cx - 64, topY);
  ctx.lineTo(cx + 64, topY);
  ctx.lineTo(cx + 94, topY + 38);
  ctx.lineTo(cx + 145, baseY - 175);
  ctx.lineTo(cx + 188, baseY - 82);
  ctx.lineTo(cx + 216, baseY);
  ctx.quadraticCurveTo(cx, baseY + 34, cx - 216, baseY);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#29201D';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  // Garis punggungan & tebing batu berundak di lereng gunung
  ctx.strokeStyle = 'rgba(30, 22, 19, 0.65)';
  ctx.lineWidth = 3;
  const ridgePaths: Array<Array<[number, number]>> = [
    [[cx - 54, topY + 26], [cx - 88, topY + 115], [cx - 146, baseY - 65]],
    [[cx + 52, topY + 28], [cx + 96, topY + 125], [cx + 154, baseY - 58]],
    [[cx - 16, topY + 46], [cx - 34, baseY - 110], [cx - 58, baseY - 18]],
    [[cx + 24, topY + 48], [cx + 42, baseY - 102], [cx + 76, baseY - 14]],
  ];
  for (const pts of ridgePaths) {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.stroke();
  }

  // Highlight batu sisi cerah
  ctx.strokeStyle = 'rgba(148, 124, 110, 0.42)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(cx - 85, topY + 42);
  ctx.lineTo(cx - 130, baseY - 182);
  ctx.moveTo(cx - 172, baseY - 90);
  ctx.lineTo(cx - 208, baseY - 6);
  ctx.stroke();

  // Bibir Kawah Kaldera (Crater Rim)
  ctx.fillStyle = '#332724';
  ctx.beginPath();
  ctx.ellipse(cx, topY + 12, 68, 25, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#6D584F';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  // Kolam Magma / Lava Menyala di dalam kawah
  const lavaGrad = ctx.createRadialGradient(cx, topY + 14, 6, cx, topY + 14, 52);
  lavaGrad.addColorStop(0, '#FEF08A');
  lavaGrad.addColorStop(0.45, '#F97316');
  lavaGrad.addColorStop(0.85, '#DC2626');
  lavaGrad.addColorStop(1, '#7F1D1D');
  ctx.fillStyle = lavaGrad;
  ctx.beginPath();
  ctx.ellipse(cx, topY + 14, 52, 16, 0, 0, Math.PI * 2);
  ctx.fill();

  // Aliran lava bercabang menuruni celah tebing selatan gunung
  const drawLavaVein = (pts: Array<[number, number]>, width: number) => {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#991B1B';
    ctx.lineWidth = width + 4;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.stroke();

    ctx.strokeStyle = '#FB923C';
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.stroke();
    ctx.restore();
  };

  drawLavaVein(
    [[cx - 8, topY + 26], [cx - 18, topY + 78], [cx - 4, topY + 132], [cx - 22, topY + 195]],
    5.5
  );
  drawLavaVein(
    [[cx + 22, topY + 24], [cx + 38, topY + 72], [cx + 28, topY + 118], [cx + 46, topY + 168]],
    4
  );

  ctx.restore();
}

function renderArea2ForestRiverTerrain(
  ctx: CanvasRenderingContext2D,
  areaId: 'area_2a' | 'area_2b'
): void {
  const isHighland = areaId === 'area_2b';
  const tallGrass = getTilesetSprite('f4_tall_grass');
  const flowerMeadow = getTilesetSprite('f4_flower_meadow');
  const roots1 = getTilesetSprite('f4_roots_1');
  const roots2 = getTilesetSprite('f4_roots_2');
  const dirtCrossPlain = getTilesetSprite('f4_dirt_cross_plain');
  const dirtCrossPuddle = getTilesetSprite('f4_dirt_cross_puddle');
  const dirtCrossLeaves = getTilesetSprite('f4_dirt_cross_leaves');
  const lilyCluster = getTilesetSprite('f4_lily_cluster');
  const lilyPair = getTilesetSprite('f4_lily_pair');
  const reedsLeft = getTilesetSprite('f4_reeds_left');
  const reedsRight = getTilesetSprite('f4_reeds_right');

  // 1. Lantai Hutan & Padang Rumput Alami dari tileset-4
  ctx.fillStyle = isHighland ? '#46763A' : '#4C823E';
  ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

  if (tallGrass) {
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.globalAlpha = isHighland ? 0.28 : 0.34;
    const grassBays = isHighland
      ? [
          { x: 30, y: 120, w: 680, h: 480 },
          { x: 1240, y: 120, w: 500, h: 480 },
          { x: 350, y: 740, w: 720, h: 460 },
          { x: 1540, y: 630, w: 510, h: 400 },
        ]
      : [
          { x: 40, y: 160, w: 940, h: 440 },
          { x: 1270, y: 160, w: 540, h: 440 },
          { x: 240, y: 740, w: 630, h: 380 },
          { x: 1050, y: 740, w: 420, h: 390 },
          { x: 1620, y: 740, w: 680, h: 410 },
        ];
    for (const b of grassBays) {
      ctx.save();
      ctx.beginPath();
      drawRoundRect(ctx, b.x, b.y, b.w, b.h, 36);
      ctx.clip();
      for (let ty = b.y; ty < b.y + b.h; ty += 124) {
        for (let tx = b.x; tx < b.x + b.w; tx += 150) {
          ctx.drawImage(tallGrass, tx, ty, 154, 129);
        }
      }
      ctx.restore();
    }
    ctx.restore();
  }

  // Patch bunga liar & lantai akar/daun hutan (tileset-4)
  if (flowerMeadow) {
    const meadowSpots: Array<[number, number]> = isHighland
      ? [
          [320, 260], [560, 410], [880, 230], [1340, 280], [1560, 420],
          [420, 760], [720, 890], [920, 760], [1640, 780], [1890, 910],
          [210, 620], [1920, 640],
        ]
      : [
          [260, 290], [410, 470], [670, 260], [820, 430], [1340, 280], [1610, 420],
          [340, 790], [620, 910], [780, 770], [1140, 840], [1340, 990], [1740, 860], [2020, 960],
        ];
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.globalAlpha = 0.82;
    for (const [mx, my] of meadowSpots) {
      ctx.drawImage(flowerMeadow, mx, my, 96, 108);
    }
    ctx.restore();
  }

  if (roots1 && roots2) {
    const rootSpots: Array<[number, number, boolean]> = isHighland
      ? [
          [120, 320, true], [480, 180, false], [1380, 175, true],
          [1650, 340, false], [480, 960, true], [1310, 960, false],
        ]
      : [
          [165, 315, true], [460, 175, false], [785, 195, true],
          [1435, 195, false], [1745, 335, true], [435, 965, false],
          [1245, 765, true], [1835, 765, false], [2095, 1020, true],
        ];
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.globalAlpha = 0.72;
    for (const [rx, ry, alt] of rootSpots) {
      ctx.drawImage(alt ? roots1 : roots2, rx, ry, 92, 86);
    }
    ctx.restore();
  }

  // 2. Sungai Berkelok Utara–Selatan menggunakan palet & detail sungai tileset-4
  const traceRiver = () => {
    ctx.beginPath();
    for (let y = -10; y <= WORLD_HEIGHT + 10; y += 8) {
      const rx = getArea2RiverCenterX(areaId, y);
      if (y === -10) ctx.moveTo(rx, y);
      else ctx.lineTo(rx, y);
    }
  };

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  traceRiver();
  ctx.strokeStyle = '#3D6F34';
  ctx.lineWidth = 122;
  ctx.stroke();

  traceRiver();
  ctx.strokeStyle = '#6B573C';
  ctx.lineWidth = 104;
  ctx.stroke();

  traceRiver();
  ctx.strokeStyle = '#2C6B96';
  ctx.lineWidth = 88;
  ctx.stroke();

  traceRiver();
  ctx.strokeStyle = '#3B81B2';
  ctx.lineWidth = 78;
  ctx.stroke();

  // Garis arus air lembut di tengah sungai
  traceRiver();
  ctx.strokeStyle = 'rgba(147, 197, 253, 0.28)';
  ctx.lineWidth = 20;
  ctx.setLineDash([28, 22]);
  ctx.stroke();
  ctx.restore();

  // Kolam teratai timur laut khusus Area 2A
  if (!isHighland) {
    ctx.save();
    ctx.fillStyle = '#3D6F34';
    ctx.beginPath();
    ctx.ellipse(1968, 190, 126, 76, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6B573C';
    ctx.beginPath();
    ctx.ellipse(1968, 190, 114, 66, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3B81B2';
    ctx.beginPath();
    ctx.ellipse(1968, 190, 102, 56, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Dekorasi teratai & alang-alang sungai asli tileset-4
  const riverDecorYs = isHighland ? [120, 250, 480, 565, 825, 965, 1235] : [135, 275, 470, 560, 815, 975, 1275];
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  for (let i = 0; i < riverDecorYs.length; i++) {
    const ry = riverDecorYs[i];
    const rx = getArea2RiverCenterX(areaId, ry);
    if (lilyCluster && i % 2 === 0) {
      ctx.drawImage(lilyCluster, rx - 24, ry - 26, 46, 52);
    } else if (lilyPair) {
      ctx.drawImage(lilyPair, rx - 24, ry - 26, 48, 54);
    }
    if (reedsLeft && i % 2 === 0) {
      ctx.drawImage(reedsLeft, rx - 58, ry - 22, 32, 42);
    }
    if (reedsRight && i % 2 === 1) {
      ctx.drawImage(reedsRight, rx + 26, ry - 22, 32, 42);
    }
  }
  if (!isHighland) {
    if (lilyCluster) ctx.drawImage(lilyCluster, 1915, 165, 48, 54);
    if (lilyPair) ctx.drawImage(lilyPair, 1985, 162, 50, 58);
    if (reedsLeft) ctx.drawImage(reedsLeft, 1875, 175, 32, 44);
    if (reedsRight) ctx.drawImage(reedsRight, 2032, 172, 32, 44);
  }
  ctx.restore();

  // Pijakan batu datar di kedua tepi jembatan penyeberangan sungai
  const crossingYs = isHighland ? [359, 679, 1102] : [373, 677, 1177];
  ctx.save();
  for (const cy of crossingYs) {
    const cx = getArea2RiverCenterX(areaId, cy);
    for (const side of [-1, 1]) {
      const sx = cx + side * 56;
      for (const dy of [-18, 0, 18]) {
        ctx.fillStyle = '#57534E';
        ctx.beginPath();
        ctx.ellipse(sx + (dy === 0 ? side * 3 : 0), cy + dy, 11, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#A8A29E';
        ctx.beginPath();
        ctx.ellipse(sx + (dy === 0 ? side * 3 : 0) - 1, cy + dy - 1.5, 8.5, 5, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  ctx.restore();

  // 3. Jaringan Jalan Tanah Berpinggir Rumput dari palet & persimpangan tileset-4
  const layout = AREA_SCENE_LAYOUTS[areaId];
  const roads = layout?.roads || [];
  if (roads.length > 0) {
    const buildDirtPath = () => {
      ctx.beginPath();
      for (const r of roads) {
        drawRoundRect(ctx, r.x, r.y, r.w, r.h, 18);
      }
    };
    ctx.save();
    buildDirtPath();
    ctx.strokeStyle = '#3D6F34';
    ctx.lineWidth = 14;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();

    buildDirtPath();
    ctx.fillStyle = '#886E4D';
    ctx.fill();

    buildDirtPath();
    ctx.strokeStyle = '#5F4B32';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();

    // Tempel tekstur kerikil, daun gugur & genangan jalan tanah asli tileset-4
    ctx.save();
    buildDirtPath();
    ctx.clip();
    ctx.imageSmoothingEnabled = false;
    const roadCrossStamps: Array<{ x: number; y: number; kind: 'plain' | 'puddle' | 'leaves' }> = isHighland
      ? [
          { x: 240, y: 632, kind: 'leaves' },
          { x: 520, y: 632, kind: 'puddle' },
          { x: 710, y: 610, kind: 'plain' },
          { x: 960, y: 632, kind: 'leaves' },
          { x: 710, y: 300, kind: 'leaves' },
          { x: 1418, y: 632, kind: 'puddle' },
          { x: 1418, y: 880, kind: 'leaves' },
          { x: 1418, y: 1030, kind: 'plain' },
          { x: 1750, y: 1030, kind: 'leaves' },
          { x: 2042, y: 1030, kind: 'puddle' },
          { x: 2042, y: 740, kind: 'leaves' },
        ]
      : [
          { x: 220, y: 632, kind: 'leaves' },
          { x: 495, y: 610, kind: 'plain' },
          { x: 495, y: 318, kind: 'leaves' },
          { x: 800, y: 632, kind: 'puddle' },
          { x: 1148, y: 610, kind: 'leaves' },
          { x: 1148, y: 318, kind: 'puddle' },
          { x: 1468, y: 632, kind: 'plain' },
          { x: 1468, y: 920, kind: 'leaves' },
          { x: 1468, y: 1106, kind: 'puddle' },
          { x: 760, y: 1106, kind: 'leaves' },
          { x: 1920, y: 632, kind: 'leaves' },
        ];
    for (const st of roadCrossStamps) {
      const sprite =
        st.kind === 'puddle'
          ? dirtCrossPuddle
          : st.kind === 'leaves'
          ? dirtCrossLeaves
          : dirtCrossPlain;
      if (sprite) {
        ctx.drawImage(sprite, st.x, st.y, 134, 126);
      }
    }
    ctx.restore();
  }

  // 4. Gunung Api Aktif khusus di Timur Laut Area 2B
  if (isHighland) {
    drawVolcanoPeakArea2B(ctx);
  }
}

function buildAreaTerrainCanvas(areaId: AreaId): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = WORLD_WIDTH;
  canvas.height = WORLD_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  // 1. Warna hijau rumput polos yang bersih & seragam tanpa sambungan ubin terpotong
  ctx.fillStyle = '#5CA648';
  ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

  // 2. Render jaringan jalan & lanskap sesuai gaya area
  const layout = AREA_SCENE_LAYOUTS[areaId];
  if (areaId === 'area_0') {
    renderArea0VillageRoads(ctx);
  } else if (areaId === 'area_1') {
    renderArea1AsphaltRoads(ctx);
  } else if (areaId === 'area_1b') {
    renderArea1BAsphaltRoads(ctx);
  } else if (areaId === 'area_2a' || areaId === 'area_2b') {
    renderArea2ForestRiverTerrain(ctx, areaId);
  } else if (areaId === 'area_3') {
    renderArea3CoastalTerrainAndRoads(ctx);
  } else if (areaId === 'area_3b') {
    renderArea3BOceanAbyssTerrain(ctx);
  } else if (areaId === 'area_4a') {
    renderArea4ARocketBaseTerrain(ctx);
  } else if (layout && layout.roads.length > 0) {
    renderCleanDirtRoads(ctx, layout.roads);
  }

  // Bingkai alam halus di sekeliling tepi dunia
  ctx.save();
  ctx.strokeStyle = 'rgba(43, 33, 24, 0.45)';
  ctx.lineWidth = 18;
  ctx.strokeRect(9, 9, WORLD_WIDTH - 18, WORLD_HEIGHT - 18);
  ctx.restore();

  return canvas;
}

export function getAreaTerrainCanvas(areaId: AreaId): HTMLCanvasElement | null {
  ensureTilesetReady();
  const cached = areaTerrainCache.get(areaId);
  if (cached) {
    // Segarkan posisi LRU agar area paling baru tetap tersimpan
    areaTerrainCache.delete(areaId);
    areaTerrainCache.set(areaId, cached);
    return cached;
  }
  if (areaTerrainCache.size >= MAX_CACHED_AREA_TERRAINS) {
    const oldestKey = areaTerrainCache.keys().next().value as AreaId | undefined;
    if (oldestKey) {
      const oldestCanvas = areaTerrainCache.get(oldestKey);
      areaTerrainCache.delete(oldestKey);
      if (oldestCanvas) {
        oldestCanvas.width = 0;
        oldestCanvas.height = 0;
      }
    }
  }
  const baked = buildAreaTerrainCanvas(areaId);
  areaTerrainCache.set(areaId, baked);
  return baked;
}

function renderArea4ARocketBaseTerrain(ctx: CanvasRenderingContext2D): void {
  // 1. Hamparan Paving Luas Warna Abu-abu Muda & Abu-abu Solid (tanpa rumput/hutan)
  ctx.save();
  ctx.fillStyle = '#D1D5DB'; // Abu-abu muda dasar seluruh alun-alun
  ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

  // Pola petak paving abu-abu muda & abu-abu solid berselang rapi (ubin 64x64)
  const tile = 64;
  for (let ty = 0; ty < WORLD_HEIGHT; ty += tile) {
    for (let tx = 0; tx < WORLD_WIDTH; tx += tile) {
      const gx = tx / tile;
      const gy = ty / tile;
      if ((gx + gy) % 2 === 0) {
        ctx.fillStyle = '#E2E8F0'; // Paving abu muda terang
      } else {
        ctx.fillStyle = '#CBD5E1'; // Paving abu muda klasik
      }
      ctx.fillRect(tx, ty, tile, tile);

      // Aksentuasi blok paving abu-abu solid setiap pola 4x4 ubin agar bertekstur urban tegas
      if (gx % 4 === 1 && gy % 4 === 1) {
        ctx.fillStyle = '#94A3B8'; // Abu-abu solid medium
        ctx.fillRect(tx + 4, ty + 4, tile - 8, tile - 8);
      }
    }
  }

  // Garis nat ubin paving abu-abu solid
  ctx.strokeStyle = 'rgba(71, 85, 105, 0.24)';
  ctx.lineWidth = 1.5;
  for (let x = 0; x <= WORLD_WIDTH; x += tile) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, WORLD_HEIGHT);
    ctx.stroke();
  }
  for (let y = 0; y <= WORLD_HEIGHT; y += tile) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(WORLD_WIDTH, y);
    ctx.stroke();
  }

  // Bingkai trotoar tepi peta abu-abu solid (44px)
  ctx.fillStyle = '#94A3B8';
  ctx.fillRect(0, 0, WORLD_WIDTH, 40);
  ctx.fillRect(0, WORLD_HEIGHT - 40, WORLD_WIDTH, 40);
  ctx.fillRect(0, 0, 40, WORLD_HEIGHT);
  ctx.fillRect(WORLD_WIDTH - 40, 0, 40, WORLD_HEIGHT);

  // Pelataran Alun-alun Dalam di sekitar Stadion Besar (x=568..1832, y=278..1050) bernuansa abu-abu solid terstruktur
  ctx.fillStyle = '#B8C2CE';
  ctx.fillRect(568, 278, 1264, 772);
  for (let ty = 288; ty < 1040; ty += 48) {
    for (let tx = 580; tx < 1824; tx += 48) {
      const alt = (Math.floor(tx / 48) + Math.floor(ty / 48)) % 2 === 0;
      ctx.fillStyle = alt ? '#CBD5E1' : '#94A3B8';
      ctx.fillRect(tx + 1, ty + 1, 46, 46);
    }
  }

  // Pelataran khusus penopang Stadion Besar di pusat (cx=1200, cy=664)
  ctx.fillStyle = '#64748B';
  drawRoundRect(ctx, 845, 428, 710, 472, 28);
  ctx.fill();
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 4;
  drawRoundRect(ctx, 845, 428, 710, 472, 28);
  ctx.stroke();

  // Garis aksen merah & abu tua mengelilingi halaman stadion
  ctx.strokeStyle = 'rgba(220, 38, 38, 0.48)';
  ctx.lineWidth = 3;
  drawRoundRect(ctx, 860, 442, 680, 444, 22);
  ctx.stroke();
  ctx.restore();

  // 2. Jalan Raya Aspal (sama seperti Area 1A: trotoar 18px + aspal gelap + marka putih)
  // Terdiri dari Jalan Masuk Timur (x=1832..2362, y=515..643) & Lingkar Persegi mengelilingi Stadion
  const loopLeft = 420;
  const loopRight = 1832;
  const loopW = 148; // lebar jalan vertikal (trotoar 20 + aspal 108 + trotoar 20)
  const loopTop = 150;
  const loopBottom = 1050;
  const loopH = 128; // tinggi jalan horizontal (trotoar 18 + aspal 92 + trotoar 18)
  const eastStartX = loopRight;
  const eastEndX = 2362;
  const eastY = 515;
  const eastH = 128;
  const swH = 18;
  const swV = 20;

  ctx.save();
  // Lapisan trotoar beton abu-abu terang
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(loopLeft, loopTop, loopRight + loopW - loopLeft, loopH); // Utara
  ctx.fillRect(loopLeft, loopBottom, loopRight + loopW - loopLeft, loopH); // Selatan
  ctx.fillRect(loopLeft, loopTop, loopW, loopBottom + loopH - loopTop); // Barat
  ctx.fillRect(loopRight, loopTop, loopW, loopBottom + loopH - loopTop); // Timur
  ctx.fillRect(eastStartX, eastY, eastEndX - eastStartX, eastH); // Jalur masuk Timur

  // Kanstin pinggir trotoar
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(loopLeft, loopTop, loopRight + loopW - loopLeft, loopBottom + loopH - loopTop);
  ctx.strokeRect(loopLeft + loopW, loopTop + loopH, loopRight - (loopLeft + loopW), loopBottom - (loopTop + loopH));

  // Badan aspal bersih (#374151)
  ctx.fillStyle = '#374151';
  ctx.fillRect(loopLeft + swV, loopTop + swH, loopRight + loopW - loopLeft - swV * 2, loopH - swH * 2); // Aspal Utara
  ctx.fillRect(loopLeft + swV, loopBottom + swH, loopRight + loopW - loopLeft - swV * 2, loopH - swH * 2); // Aspal Selatan
  ctx.fillRect(loopLeft + swV, loopTop + swH, loopW - swV * 2, loopBottom + loopH - loopTop - swH * 2); // Aspal Barat
  ctx.fillRect(loopRight + swV, loopTop + swH, loopW - swV * 2, loopBottom + loopH - loopTop - swH * 2); // Aspal Timur
  ctx.fillRect(eastStartX + swV, eastY + swH, eastEndX - eastStartX - swV, eastH - swH * 2); // Aspal Jalur Timur

  // Garis tepi putih jalan aspal
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.78)';
  ctx.lineWidth = 2;
  ctx.setLineDash([]);
  // Garis luar lingkar aspal
  ctx.strokeRect(
    loopLeft + swV + 6,
    loopTop + swH + 6,
    loopRight + loopW - loopLeft - (swV + 6) * 2,
    loopBottom + loopH - loopTop - (swH + 6) * 2
  );
  // Garis dalam lingkar aspal
  ctx.strokeRect(
    loopLeft + loopW - swV - 6,
    loopTop + loopH - swH - 6,
    loopRight - loopLeft - loopW + (swV + 6) * 2,
    loopBottom - loopTop - loopH + (swH + 6) * 2
  );
  // Bersihkan garis tepi di mulut simpang Timur (x = loopRight + loopW - swV - 6, y = 539..619)
  ctx.fillStyle = '#374151';
  ctx.fillRect(loopRight + loopW - swV - 10, eastY + swH + 6, 16, eastH - swH * 2 - 12);
  // Garis tepi jalan masuk Timur
  ctx.beginPath();
  ctx.moveTo(loopRight + loopW - swV - 6, eastY + swH + 6);
  ctx.lineTo(eastEndX - 10, eastY + swH + 6);
  ctx.moveTo(loopRight + loopW - swV - 6, eastY + eastH - swH - 6);
  ctx.lineTo(eastEndX - 10, eastY + eastH - swH - 6);
  ctx.stroke();

  // Garis marka tengah putus-putus putih di jalan lingkar & jalan Timur
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.84)';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([18, 14]);
  const midN = loopTop + loopH / 2;
  const midS = loopBottom + loopH / 2;
  const midW = loopLeft + loopW / 2;
  const midE = loopRight + loopW / 2;
  const midEastY = eastY + eastH / 2;
  ctx.beginPath();
  ctx.moveTo(midW + 46, midN);
  ctx.lineTo(midE - 46, midN);
  ctx.moveTo(midW + 46, midS);
  ctx.lineTo(midE - 46, midS);
  ctx.moveTo(midW, midN + 46);
  ctx.lineTo(midW, midS - 46);
  ctx.moveTo(midE, midN + 46);
  ctx.lineTo(midE, midS - 46);
  ctx.moveTo(midE + 52, midEastY);
  ctx.lineTo(eastEndX - 16, midEastY);
  ctx.stroke();
  ctx.setLineDash([]);

  // Zebra Cross di gerbang Timur & akses penyeberangan Stadion Utara/Selatan
  drawCleanCrosswalkBars(ctx, 2245, eastY + swH + 8, eastY + eastH - swH - 8, 6);
  drawCleanCrosswalkBars(ctx, 2035, eastY + swH + 8, eastY + eastH - swH - 8, 6);
  drawCleanCrosswalkBars(ctx, 1200, loopTop + swH + 8, loopTop + loopH - swH - 8, 6);
  drawCleanCrosswalkBars(ctx, 1200, loopBottom + swH + 8, loopBottom + loopH - swH - 8, 6);
  ctx.restore();
}

function drawTeamRocketStadiumHQ(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  nightGlow: boolean
): void {
  const cx = x + w * 0.5;
  const cy = y + h * 0.5;

  ctx.save();
  // 1. Bayangan dasar gedung stadion raksasa
  ctx.fillStyle = 'rgba(15, 23, 42, 0.36)';
  drawRoundRect(ctx, x + 8, y + 18, w - 16, h - 8, 56);
  ctx.fill();

  // 2. Fondasi beton bertingkat bawah
  ctx.fillStyle = '#475569';
  drawRoundRect(ctx, x + 10, y + 26, w - 20, h - 28, 48);
  ctx.fill();
  ctx.strokeStyle = '#1E293B';
  ctx.lineWidth = 4;
  drawRoundRect(ctx, x + 10, y + 26, w - 20, h - 28, 48);
  ctx.stroke();

  // 3. Dinding baja utama Stadion (abu-abu arang + sabuk merah Tim Rocket)
  ctx.fillStyle = '#1E293B';
  drawRoundRect(ctx, x + 22, y + 16, w - 44, h - 40, 46);
  ctx.fill();
  ctx.strokeStyle = '#64748B';
  ctx.lineWidth = 3;
  drawRoundRect(ctx, x + 22, y + 16, w - 44, h - 40, 46);
  ctx.stroke();

  // Sabuk armor merah Tim Rocket di sekeliling dinding
  ctx.strokeStyle = '#DC2626';
  ctx.lineWidth = 8;
  drawRoundRect(ctx, x + 32, y + 26, w - 64, h - 60, 38);
  ctx.stroke();

  // 4. Struktur Atap Tribun Stadion & Kubah Arena Dalam
  const deckGrad = ctx.createLinearGradient(x, y, x, y + h);
  deckGrad.addColorStop(0, '#334155');
  deckGrad.addColorStop(0.5, '#1E293B');
  deckGrad.addColorStop(1, '#0F172A');
  ctx.fillStyle = deckGrad;
  drawRoundRect(ctx, x + 46, y + 38, w - 92, h - 84, 34);
  ctx.fill();
  ctx.strokeStyle = '#94A3B8';
  ctx.lineWidth = 2.5;
  drawRoundRect(ctx, x + 46, y + 38, w - 92, h - 84, 34);
  ctx.stroke();

  // Tribun bertingkat konsentris
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
  ctx.lineWidth = 2;
  drawRoundRect(ctx, x + 68, y + 54, w - 136, h - 116, 26);
  ctx.stroke();
  drawRoundRect(ctx, x + 90, y + 70, w - 180, h - 148, 22);
  ctx.stroke();

  // Inti Lapangan / Atap Kubah Kaca Gelap di tengah stadion
  ctx.fillStyle = '#0F172A';
  drawRoundRect(ctx, x + 114, y + 86, w - 228, h - 180, 18);
  ctx.fill();
  ctx.strokeStyle = '#EF4444';
  ctx.lineWidth = 3;
  drawRoundRect(ctx, x + 114, y + 86, w - 228, h - 180, 18);
  ctx.stroke();

  // Garis taktis arena di dalam kubah
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.16)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 124, cy - 4);
  ctx.lineTo(x + w - 124, cy - 4);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy - 4, 72, 0, Math.PI * 2);
  ctx.stroke();

  // 5. Lambang Raksasa "R" Tim Rocket di pusat Stadion
  if (nightGlow) {
    const rAura = ctx.createRadialGradient(cx, cy - 4, 12, cx, cy - 4, 115);
    rAura.addColorStop(0, 'rgba(239, 68, 68, 0.45)');
    rAura.addColorStop(1, 'rgba(239, 68, 68, 0)');
    ctx.fillStyle = rAura;
    ctx.beginPath();
    ctx.arc(cx, cy - 4, 115, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#1E293B';
  ctx.beginPath();
  ctx.arc(cx, cy - 4, 62, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#DC2626';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.font = '900 84px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#7F1D1D';
  ctx.strokeText('R', cx, cy);
  ctx.fillStyle = '#EF4444';
  ctx.fillText('R', cx, cy - 2);

  // 6. Gerbang Baja Tertutup (Selatan & Utara) + Papan "MARKAS TIM ROCKET"
  // Gerbang Selatan (visual landmark non-enterable)
  ctx.fillStyle = '#334155';
  drawRoundRect(ctx, cx - 84, y + h - 46, 168, 42, 8);
  ctx.fill();
  ctx.strokeStyle = '#DC2626';
  ctx.lineWidth = 3;
  ctx.stroke();
  // Pintu baja tertutup bergaris merah-hitam
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(cx - 56, y + h - 32, 112, 26);
  ctx.strokeStyle = '#EF4444';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx, y + h - 32);
  ctx.lineTo(cx, y + h - 6);
  ctx.stroke();

  // Papan nama utama Stadion
  ctx.fillStyle = '#111827';
  drawRoundRect(ctx, cx - 122, y + h - 66, 244, 24, 6);
  ctx.fill();
  ctx.strokeStyle = '#EF4444';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#F8FAFC';
  ctx.font = '800 12px monospace';
  ctx.fillText('STADION MARKAS TIM ROCKET', cx, y + h - 54);

  // 7. Empat Menara Lampu Sorot Sudut Stadion
  const towers = [
    { tx: x + 44, ty: y + 36 },
    { tx: x + w - 44, ty: y + 36 },
    { tx: x + 44, ty: y + h - 46 },
    { tx: x + w - 44, ty: y + h - 46 },
  ];
  for (const t of towers) {
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.arc(t.tx, t.ty, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = nightGlow ? '#FEF08A' : '#E2E8F0';
    ctx.beginPath();
    ctx.arc(t.tx, t.ty, 9, 0, Math.PI * 2);
    ctx.fill();

    if (nightGlow) {
      const tg = ctx.createRadialGradient(t.tx, t.ty, 4, t.tx, t.ty, 74);
      tg.addColorStop(0, 'rgba(254, 240, 138, 0.52)');
      tg.addColorStop(1, 'rgba(254, 240, 138, 0)');
      ctx.fillStyle = tg;
      ctx.beginPath();
      ctx.arc(t.tx, t.ty, 74, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

export function drawTilesetProp(
  ctx: CanvasRenderingContext2D,
  prop: ScenePropPlacement,
  nightGlow: boolean
): void {
  if (prop.sprite === 'rocket_stadium_hq') {
    drawTeamRocketStadiumHQ(ctx, prop.x, prop.y, prop.w, prop.h, nightGlow);
    return;
  }
  const sprite = getTilesetSprite(prop.sprite);
  if (!sprite) return;

  ctx.save();
  // Bayangan kontak lembut agar objek menyatu realistis dengan tanah/trotoar (kecuali objek dataran pantai/tebing)
  const skipBaseShadow =
    prop.sprite === 'metro_subway_stairs' ||
    prop.sprite === 'beach_cliff_west' ||
    prop.sprite === 'beach_tidepool' ||
    prop.sprite === 'beach_crab_shells' ||
    prop.sprite === 'beach_reeds_patch' ||
    prop.sprite === 'beach_resort_set_1' ||
    prop.sprite === 'beach_resort_set_2' ||
    prop.sprite === 'f4_log_bridge' ||
    prop.sprite === 'f4_hill_stairs_top' ||
    prop.sprite === 'f4_hill_stairs_bot' ||
    prop.sprite === 'f4_tall_grass' ||
    prop.sprite === 'f4_flower_meadow' ||
    prop.sprite === 'f4_roots_1' ||
    prop.sprite === 'f4_roots_2';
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
