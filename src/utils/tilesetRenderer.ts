import {
  AREAS,
  BUILDINGS,
  GARDEN_ORIGIN,
  RENTED_GARDEN_ORIGIN,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from '../data/gameData';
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
  // Bangunan Kustom Area 4A, Kapal Area 3B <-> 3C, & Terowongan/Dunia Bawah Laut
  | 'rocket_stadium_hq'
  | 'ferry_ship_east'
  | 'ferry_ship_west'
  | 'underwater_tunnel_gate'
  | 'underwater_tunnel_exit'
  | 'underwater_coral_reef'
  | 'underwater_kelp_cluster'
  | 'underwater_ancient_pillar'
  | 'underwater_biolum_crystal';

export interface TilesetCollisionBox {
  left: number;
  top: number;
  right: number;
  bottom: number;
  isWater?: boolean;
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
  ferry_ship_east: { sx: 0, sy: 0, sw: 236, sh: 124, source: 'custom' },
  ferry_ship_west: { sx: 0, sy: 0, sw: 220, sh: 122, source: 'custom' },
  underwater_tunnel_gate: { sx: 0, sy: 0, sw: 210, sh: 165, source: 'custom' },
  underwater_tunnel_exit: { sx: 0, sy: 0, sw: 176, sh: 178, source: 'custom' },
  underwater_coral_reef: { sx: 0, sy: 0, sw: 132, sh: 108, source: 'custom' },
  underwater_kelp_cluster: { sx: 0, sy: 0, sw: 88, sh: 138, source: 'custom' },
  underwater_ancient_pillar: { sx: 0, sy: 0, sw: 104, sh: 158, source: 'custom' },
  underwater_biolum_crystal: { sx: 0, sy: 0, sw: 86, sh: 98, source: 'custom' },
};

const BUILDING_SPRITE_KEYS: Record<BuildingId, TilesetSpriteKey> = {
  rumah_player: 'building_rumah_player',
  poke_market: 'building_poke_market',
  poke_center_mart: 'building_poke_center',
  poke_center_mart_2d: 'building_poke_center',
  poke_training_center: 'building_training_center',
  poke_training_center_2b: 'building_training_center',
  lahan_sewa_00: 'cabin_small',
};

let tileset1Ready = false;
let tileset2Ready = false;
let tileset3Ready = false;
let tileset4Ready = false;
let tileset5Ready = false;
const spriteCache = new Map<TilesetSpriteKey, HTMLCanvasElement>();
const MAX_CACHED_AREA_TERRAINS = 6;
const areaTerrainCache = new Map<AreaId, HTMLCanvasElement>();
const areaSatelliteThumbCache = new Map<AreaId, HTMLCanvasElement>();
const areaSatelliteThumbSignatures = new Map<AreaId, string>();

function clearAreaSatelliteThumbCache(): void {
  areaSatelliteThumbCache.forEach((canvas) => {
    canvas.width = 0;
    canvas.height = 0;
  });
  areaSatelliteThumbCache.clear();
  areaSatelliteThumbSignatures.clear();
}
const tilesetStaticCollisionCache = new Map<AreaId, TilesetCollisionBox[]>();
let area4DPavingTileCanvas: HTMLCanvasElement | null = null;
let area4DTallGrassTileCanvas: HTMLCanvasElement | null = null;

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
        clearAreaSatelliteThumbCache();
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
        clearAreaSatelliteThumbCache();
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
        clearAreaSatelliteThumbCache();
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
        clearAreaSatelliteThumbCache();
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
        clearAreaSatelliteThumbCache();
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

function buildArea4DProps(): ScenePropPlacement[] {
  const props: ScenePropPlacement[] = [];
  const clearBoxes = [
    { x1: 84, y1: 284, x2: 4416, y2: 560 }, // North Horizontal Road
    { x1: 84, y1: 864, x2: 4416, y2: 1140 }, // South Horizontal Road
    { x1: 84, y1: 0, x2: 360, y2: 1350 }, // West Vertical Road (trimmed left)
    { x1: 2262, y1: 0, x2: 2538, y2: 1350 }, // Center Vertical Road
    { x1: 4140, y1: 0, x2: 4416, y2: 1350 }, // East Vertical Road
  ];

  const isInClearZone = (x: number, y: number, w: number, h: number): boolean => {
    for (const b of clearBoxes) {
      if (x + w > b.x1 && x < b.x2 && y + h > b.y1 && y < b.y2) return true;
    }
    return false;
  };

  let seed = 40492026;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  const placedBoxes: Array<{ x: number; y: number; w: number; h: number }> = [];
  const overlapsPlaced = (x: number, y: number, w: number, h: number, pad: number): boolean => {
    for (const p of placedBoxes) {
      if (x + w + pad > p.x && x - pad < p.x + p.w && y + h + pad > p.y && y - pad < p.y + p.h) {
        return true;
      }
    }
    return false;
  };

  // 1. Bebatuan Kota Dekoratif di Area 4D (100% bebas kolisi / walkable agar tidak pernah menghambat player)
  const walkableRockTemplates: Array<{ sprite: TilesetSpriteKey; w: number; h: number }> = [
    { sprite: 'f4_rock_cluster_low', w: 94, h: 82 },
    { sprite: 'f4_boulder', w: 64, h: 66 },
    { sprite: 'f4_mossy_stone', w: 56, h: 62 },
    { sprite: 'gray_rock', w: 46, h: 46 },
    { sprite: 'dark_rock', w: 44, h: 44 },
    { sprite: 'small_rock', w: 28, h: 26 },
  ];

  const rockSpots: Array<[number, number]> = [
    // Zona tengah antara jalan horizontal utara & selatan
    [760, 710], [1340, 720], [1920, 700],
    [2920, 710], [3440, 720], [3880, 700],
    // Zona atas utara (antara portal)
    [940, 175], [1680, 175], [3020, 175], [3720, 175],
    // Zona bawah selatan
    [1040, 1210], [1820, 1210], [3040, 1210], [3740, 1210],
    // Tepi luar timur
    [4580, 320], [4580, 720], [4580, 1080],
  ];

  let rockId = 1;
  for (let i = 0; i < rockSpots.length; i++) {
    const [cx, cy] = rockSpots[i];
    const tpl = walkableRockTemplates[i % walkableRockTemplates.length];
    const rx = Math.round(cx + (rand() - 0.5) * 40 - tpl.w / 2);
    const ry = Math.round(cy + (rand() - 0.5) * 32 - tpl.h / 2);
    if (rx < 48 || rx + tpl.w > 4752 || ry < 48 || ry + tpl.h > 1302) continue;
    if (isInClearZone(rx, ry, tpl.w, tpl.h) || overlapsPlaced(rx, ry, tpl.w, tpl.h, 48)) continue;
    placedBoxes.push({ x: rx, y: ry, w: tpl.w, h: tpl.h });
    props.push({
      id: `a4d_rock_walk_${rockId++}`,
      sprite: tpl.sprite,
      x: rx,
      y: ry,
      w: tpl.w,
      h: tpl.h,
      sortYOffset: -8,
    });
  }

  // 2. Rumput Liar & Semak Padang Rumput (100% bebas kolisi / walkable)
  const grassTemplates: Array<{ sprite: TilesetSpriteKey; w: number; h: number }> = [
    { sprite: 'f4_fern_bush', w: 46, h: 66 },
    { sprite: 'f4_flower_bush_lg', w: 68, h: 52 },
    { sprite: 'f4_flowering_bush', w: 54, h: 56 },
    { sprite: 'f4_bush_med_1', w: 44, h: 52 },
    { sprite: 'f4_bush_med_2', w: 48, h: 52 },
    { sprite: 'f4_bush_small_1', w: 38, h: 30 },
    { sprite: 'f4_bush_small_2', w: 38, h: 30 },
    { sprite: 'flower_bush', w: 38, h: 38 },
  ];

  let grassId = 1;
  for (let gx = 410; gx < 4690; gx += 265) {
    for (let gy = 90; gy < 1260; gy += 220) {
      if (rand() < 0.48) continue;
      const tpl = grassTemplates[Math.floor(rand() * grassTemplates.length)];
      const px = Math.round(gx + (rand() - 0.5) * 76);
      const py = Math.round(gy + (rand() - 0.5) * 60);
      if (px < 48 || px + tpl.w > 4752 || py < 48 || py + tpl.h > 1302) continue;
      if (isInClearZone(px, py, tpl.w, tpl.h) || overlapsPlaced(px, py, tpl.w, tpl.h, 30)) continue;
      placedBoxes.push({ x: px, y: py, w: tpl.w, h: tpl.h });
      props.push({
        id: `a4d_grass_${grassId++}`,
        sprite: tpl.sprite,
        x: px,
        y: py,
        w: tpl.w,
        h: tpl.h,
        sortYOffset: -6,
      });
    }
  }

  return props;
}

function buildArea1CProps(): ScenePropPlacement[] {
  const props: ScenePropPlacement[] = [];

  // 1. TEPAT 9 BANGUNAN PERKOTAAN TILESET-3 (SEPARO DARI 18 BANGUNAN AREA 1B) DI SEPARUH ATAS (y: 0..1350)
  props.push(
    // Blok Luar Barat Laut (di atas jalan portal y=570)
    {
      id: 'a1c_sky_blue_nw_outer',
      sprite: 'metro_skyscraper_blue',
      x: 210,
      y: 150,
      w: 88,
      h: 334,
      hasNightWindows: true,
      collisionInset: { left: 8, top: 150, right: 8, bottom: 8 },
    },
    // Blok Dalam Barat Laut (x: 622..1099, y: 330..570)
    {
      id: 'a1c_apt_nw',
      sprite: 'metro_apt_complex',
      x: 646,
      y: 342,
      w: 300,
      h: 214,
      hasNightWindows: true,
      collisionInset: { left: 10, top: 72, right: 10, bottom: 8 },
    },
    {
      id: 'a1c_tower_nw',
      sprite: 'metro_tower_glass_mid',
      x: 974,
      y: 334,
      w: 94,
      h: 224,
      hasNightWindows: true,
      collisionInset: { left: 8, top: 88, right: 8, bottom: 8 },
    },
    // Blok Dalam Timur Laut (x: 1301..1778, y: 330..570)
    {
      id: 'a1c_tower_ne',
      sprite: 'metro_tower_glass_mid',
      x: 1330,
      y: 334,
      w: 94,
      h: 224,
      hasNightWindows: true,
      collisionInset: { left: 8, top: 88, right: 8, bottom: 8 },
    },
    {
      id: 'a1c_apt_ne',
      sprite: 'metro_apt_complex',
      x: 1450,
      y: 342,
      w: 298,
      h: 214,
      hasNightWindows: true,
      collisionInset: { left: 10, top: 72, right: 10, bottom: 8 },
    },
    // Blok Luar Timur Laut (x: 1980..2360)
    {
      id: 'a1c_sky_blue_e_outer',
      sprite: 'metro_skyscraper_blue',
      x: 2028,
      y: 150,
      w: 88,
      h: 334,
      hasNightWindows: true,
      collisionInset: { left: 8, top: 150, right: 8, bottom: 8 },
    },
    {
      id: 'a1c_sky_beige_e_outer',
      sprite: 'metro_skyscraper_beige',
      x: 2146,
      y: 150,
      w: 140,
      h: 334,
      hasNightWindows: true,
      collisionInset: { left: 10, top: 150, right: 10, bottom: 8 },
    },
    // Blok Dalam Barat Daya (x: 622..1099, y: 760..1040)
    {
      id: 'a1c_mall_sw',
      sprite: 'metro_glass_mall',
      x: 660,
      y: 782,
      w: 300,
      h: 240,
      hasNightWindows: true,
      collisionInset: { left: 12, top: 82, right: 12, bottom: 10 },
    },
    // Blok Dalam Tenggara (x: 1301..1778, y: 760..1040)
    {
      id: 'a1c_warehouse_se',
      sprite: 'metro_warehouse',
      x: 1362,
      y: 784,
      w: 210,
      h: 232,
      hasNightWindows: true,
      collisionInset: { left: 10, top: 88, right: 10, bottom: 8 },
    },
    // Fasilitas trotoar & taman kota separuh atas (bukan bangunan gedung)
    { id: 'a1c_subway_se', sprite: 'metro_subway_stairs', x: 1618, y: 774, w: 118, h: 96, sortYOffset: -96 },
    { id: 'a1c_bus_shelter_se', sprite: 'metro_bus_shelter', x: 1618, y: 904, w: 96, h: 94, collisionInset: { left: 8, top: 36, right: 8, bottom: 6 } },
    { id: 'a1c_atm_sw', sprite: 'metro_atm_kiosk', x: 988, y: 784, w: 36, h: 58, collisionInset: { left: 4, top: 22, right: 4, bottom: 4 } },
    { id: 'a1c_vending_sw', sprite: 'metro_vending_pair', x: 984, y: 860, w: 62, h: 48, collisionInset: { left: 4, top: 18, right: 4, bottom: 4 } },
    { id: 'a1c_bench_sw', sprite: 'metro_bench', x: 988, y: 928, w: 48, h: 33 },
    { id: 'a1c_bike_sw', sprite: 'metro_bike_rack', x: 982, y: 980, w: 68, h: 26 },
    { id: 'a1c_lamp_d1', sprite: 'metro_lamp_double', x: 350, y: 520, w: 60, h: 48 },
    { id: 'a1c_lamp_d2', sprite: 'metro_lamp_double', x: 760, y: 520, w: 60, h: 48 },
    { id: 'a1c_lamp_d3', sprite: 'metro_lamp_double', x: 1520, y: 520, w: 60, h: 48 },
    { id: 'a1c_lamp_d4', sprite: 'metro_lamp_double', x: 760, y: 714, w: 60, h: 48 },
    { id: 'a1c_lamp_d5', sprite: 'metro_lamp_double', x: 1520, y: 714, w: 60, h: 48 },
    { id: 'a1c_lamp_p1', sprite: 'metro_lamp_park', x: 1072, y: 1244, w: 24, h: 68 },
    { id: 'a1c_lamp_p2', sprite: 'metro_lamp_park', x: 1304, y: 1244, w: 24, h: 68 },
    { id: 'a1c_bench_trans_w', sprite: 'metro_bench', x: 970, y: 1272, w: 48, h: 33 },
    { id: 'a1c_bench_trans_e', sprite: 'metro_bench', x: 1380, y: 1272, w: 48, h: 33 },
  );

  // Zona jalan & portal bebas hambatan (seluruh area 2400 x 2700)
  const clearBoxes = [
    // Jalan Aspal Atas
    { x1: 396, y1: 118, x2: 2004, y2: 352 }, // Horizontal Utara kota
    { x1: 20, y1: 546, x2: 2384, y2: 784 }, // Horizontal Tengah kota, portal Barat & portal Timur (Area 1D)
    { x1: 396, y1: 1016, x2: 2004, y2: 1254 }, // Horizontal Selatan kota
    { x1: 396, y1: 118, x2: 646, y2: 1254 }, // Vertikal Barat kota
    { x1: 1075, y1: 118, x2: 1325, y2: 1395 }, // Vertikal Tengah kota -> transisi bukit
    { x1: 1754, y1: 118, x2: 2004, y2: 1254 }, // Vertikal Timur kota
    // Koridor papan petunjuk & bangunan kota
    { x1: 270, y1: 490, x2: 380, y2: 565 },
    { x1: 1295, y1: 1270, x2: 1375, y2: 1355 },
    // Jalan Tanah Perbukitan Bawah
    { x1: 1110, y1: 1345, x2: 1290, y2: 2515 }, // Tulang punggung vertikal perbukitan
    { x1: 210, y1: 1550, x2: 2190, y2: 1700 }, // Jalan bukit atas
    { x1: 210, y1: 1950, x2: 2190, y2: 2100 }, // Jalan lembah tengah
    { x1: 210, y1: 2370, x2: 2190, y2: 2520 }, // Jalan lingkar selatan
    { x1: 210, y1: 1550, x2: 362, y2: 2520 }, // Jalan lingkar barat
    { x1: 2038, y1: 1550, x2: 2190, y2: 2520 }, // Jalan lingkar timur
  ];

  const isInClearZone = (x: number, y: number, w: number, h: number): boolean => {
    for (const b of clearBoxes) {
      if (x + w > b.x1 && x < b.x2 && y + h > b.y1 && y < b.y2) return true;
    }
    return false;
  };

  const placedBoxes: Array<{ x: number; y: number; w: number; h: number }> = [];
  for (const existing of props) {
    placedBoxes.push({ x: existing.x, y: existing.y, w: existing.w, h: existing.h });
  }

  const overlapsPlaced = (x: number, y: number, w: number, h: number, pad: number): boolean => {
    for (const p of placedBoxes) {
      if (x + w + pad > p.x && x - pad < p.x + p.w && y + h + pad > p.y && y - pad < p.y + p.h) {
        return true;
      }
    }
    return false;
  };

  const tryPlace = (placement: ScenePropPlacement, pad = 12): boolean => {
    if (placement.x < 16 || placement.x + placement.w > 2384 || placement.y < 16 || placement.y + placement.h > 2684) {
      return false;
    }
    if (isInClearZone(placement.x, placement.y, placement.w, placement.h)) return false;
    if (overlapsPlaced(placement.x, placement.y, placement.w, placement.h, pad)) return false;
    placedBoxes.push({ x: placement.x, y: placement.y, w: placement.w, h: placement.h });
    props.push(placement);
    return true;
  };

  // 2. BANYAK BUKIT BEBATUAN DARI TILESET-4 DI SEPARUH BAWAH (y: 1270..2680)
  const hillSpecs: Array<{ sprite: TilesetSpriteKey; x: number; y: number; w: number; h: number; inset: NonNullable<ScenePropPlacement['collisionInset']> }> = [
    // Kaki bukit perbatasan utara (kiri & kanan koridor transisi)
    { sprite: 'f4_big_cave_hill', x: 520, y: 1280, w: 265, h: 250, inset: { left: 26, top: 82, right: 26, bottom: 14 } },
    { sprite: 'f4_mossy_cave_mid', x: 830, y: 1320, w: 148, h: 162, inset: { left: 16, top: 48, right: 16, bottom: 10 } },
    { sprite: 'f4_rock_pyramid', x: 1425, y: 1335, w: 134, h: 150, inset: { left: 16, top: 46, right: 16, bottom: 10 } },
    { sprite: 'f4_big_cave_hill', x: 1630, y: 1280, w: 265, h: 250, inset: { left: 26, top: 82, right: 26, bottom: 14 } },
    { sprite: 'f4_cave_arch_wide', x: 210, y: 1345, w: 205, h: 122, inset: { left: 18, top: 36, right: 18, bottom: 10 } },
    { sprite: 'f4_cave_arch_wide', x: 1995, y: 1345, w: 205, h: 122, inset: { left: 18, top: 36, right: 18, bottom: 10 } },

    // Kuadran Bukit Barat Atas (x: 380..1085, y: 1715..1935)
    { sprite: 'f4_big_cave_hill', x: 470, y: 1710, w: 258, h: 236, inset: { left: 24, top: 76, right: 24, bottom: 14 } },
    { sprite: 'f4_hill_stairs_top', x: 760, y: 1720, w: 118, h: 126, inset: { left: 12, top: 36, right: 12, bottom: 10 } },
    { sprite: 'f4_rock_spire_2', x: 920, y: 1735, w: 104, h: 130, inset: { left: 14, top: 44, right: 14, bottom: 10 } },

    // Kuadran Bukit Timur Atas (x: 1310..2015, y: 1715..1935)
    { sprite: 'f4_rock_pyramid', x: 1390, y: 1725, w: 134, h: 148, inset: { left: 14, top: 46, right: 14, bottom: 10 } },
    { sprite: 'f4_big_cave_hill', x: 1580, y: 1710, w: 258, h: 236, inset: { left: 24, top: 76, right: 24, bottom: 14 } },
    { sprite: 'f4_mossy_cave_mid', x: 1868, y: 1730, w: 134, h: 152, inset: { left: 14, top: 48, right: 14, bottom: 10 } },

    // Kuadran Bukit Barat Bawah (x: 380..1085, y: 2115..2355)
    { sprite: 'f4_mossy_cave_mid', x: 430, y: 2130, w: 146, h: 164, inset: { left: 16, top: 48, right: 16, bottom: 10 } },
    { sprite: 'f4_big_cave_hill', x: 640, y: 2115, w: 265, h: 246, inset: { left: 24, top: 78, right: 24, bottom: 14 } },
    { sprite: 'f4_hill_stairs_bot', x: 938, y: 2145, w: 120, h: 124, inset: { left: 12, top: 36, right: 12, bottom: 10 } },

    // Kuadran Bukit Timur Bawah (x: 1310..2015, y: 2115..2355)
    { sprite: 'f4_cave_arch_wide', x: 1365, y: 2135, w: 214, h: 128, inset: { left: 18, top: 38, right: 18, bottom: 10 } },
    { sprite: 'f4_rock_pyramid', x: 1620, y: 2125, w: 140, h: 154, inset: { left: 16, top: 46, right: 16, bottom: 10 } },
    { sprite: 'f4_big_cave_hill', x: 1785, y: 2115, w: 245, h: 238, inset: { left: 24, top: 76, right: 24, bottom: 14 } },

    // Lereng & Tebing Pinggiran Luar Barat / Timur (tileset 4)
    { sprite: 'f4_rock_pyramid', x: 46, y: 1700, w: 126, h: 142, inset: { left: 14, top: 44, right: 14, bottom: 10 } },
    { sprite: 'f4_mossy_cave_mid', x: 38, y: 2120, w: 136, h: 152, inset: { left: 14, top: 46, right: 14, bottom: 10 } },
    { sprite: 'f4_mossy_cave_mid', x: 2224, y: 1700, w: 136, h: 152, inset: { left: 14, top: 46, right: 14, bottom: 10 } },
    { sprite: 'f4_rock_pyramid', x: 2226, y: 2120, w: 128, h: 144, inset: { left: 14, top: 44, right: 14, bottom: 10 } },

    // Pegunungan Selatan (y: 2526..2675)
    { sprite: 'f4_big_cave_hill', x: 250, y: 2525, w: 248, h: 155, inset: { left: 22, top: 52, right: 22, bottom: 10 } },
    { sprite: 'f4_rock_pyramid', x: 540, y: 2530, w: 128, h: 142, inset: { left: 14, top: 42, right: 14, bottom: 10 } },
    { sprite: 'f4_cave_arch_wide', x: 710, y: 2535, w: 200, h: 124, inset: { left: 18, top: 36, right: 18, bottom: 10 } },
    { sprite: 'f4_mossy_cave_mid', x: 960, y: 2528, w: 142, h: 148, inset: { left: 14, top: 44, right: 14, bottom: 10 } },
    { sprite: 'f4_mossy_cave_mid', x: 1298, y: 2528, w: 142, h: 148, inset: { left: 14, top: 44, right: 14, bottom: 10 } },
    { sprite: 'f4_cave_arch_wide', x: 1488, y: 2535, w: 200, h: 124, inset: { left: 18, top: 36, right: 18, bottom: 10 } },
    { sprite: 'f4_rock_pyramid', x: 1730, y: 2530, w: 128, h: 142, inset: { left: 14, top: 42, right: 14, bottom: 10 } },
    { sprite: 'f4_big_cave_hill', x: 1900, y: 2525, w: 248, h: 155, inset: { left: 22, top: 52, right: 22, bottom: 10 } },
  ];

  hillSpecs.forEach((hSpec, idx) => {
    tryPlace(
      {
        id: `a1c_hill_${idx + 1}`,
        sprite: hSpec.sprite,
        x: hSpec.x,
        y: hSpec.y,
        w: hSpec.w,
        h: hSpec.h,
        collisionInset: hSpec.inset,
      },
      10
    );
  });

  // 3. BANYAK PEPOHONAN LEBAT DI KOTA DAN PERBUKITAN (TILESET-4)
  let seed = 1031904;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  const treeTemplates: Array<{ sprite: TilesetSpriteKey; w: number; h: number; inset: NonNullable<ScenePropPlacement['collisionInset']> }> = [
    { sprite: 'f4_pine_tall_dark', w: 96, h: 126, inset: { left: 26, top: 74, right: 26, bottom: 10 } },
    { sprite: 'f4_pine_hero', w: 94, h: 140, inset: { left: 26, top: 86, right: 26, bottom: 10 } },
    { sprite: 'f4_pine_wide', w: 74, h: 112, inset: { left: 18, top: 68, right: 18, bottom: 10 } },
    { sprite: 'f4_pine_narrow', w: 68, h: 108, inset: { left: 16, top: 64, right: 16, bottom: 10 } },
    { sprite: 'f4_oak_hero', w: 116, h: 126, inset: { left: 32, top: 72, right: 32, bottom: 12 } },
    { sprite: 'f4_broad_oak_tree', w: 102, h: 138, inset: { left: 26, top: 82, right: 26, bottom: 12 } },
    { sprite: 'f4_dark_oak_tree', w: 108, h: 116, inset: { left: 28, top: 66, right: 28, bottom: 10 } },
    { sprite: 'f4_tall_green_tree', w: 82, h: 140, inset: { left: 20, top: 86, right: 20, bottom: 10 } },
    { sprite: 'f4_blossom_tree', w: 108, h: 114, inset: { left: 28, top: 66, right: 28, bottom: 10 } },
    { sprite: 'f4_olive_slender', w: 62, h: 102, inset: { left: 14, top: 60, right: 14, bottom: 8 } },
  ];

  // Dinding hutan lebat di sisi luar atas kota & lembah selatan
  const forestWallSpots: Array<[number, number]> = [
    [45, 24], [340, 24], [660, 14], [970, 14], [1340, 14], [1660, 14], [2020, 24],
    [35, 1185], [165, 1390], [2180, 1185], [2200, 1460],
  ];
  forestWallSpots.forEach(([fx, fy], idx) => {
    tryPlace(
      {
        id: `a1c_forest_wall_${idx + 1}`,
        sprite: 'f4_forest_wall',
        x: fx,
        y: fy,
        w: 240,
        h: 112,
        collisionInset: { left: 16, top: 44, right: 16, bottom: 10 },
      },
      12
    );
  });

  // Sebar pohon secara padat teratur di seluruh ruang kosong kota & perbukitan
  let treeId = 1;
  for (let ty = 32; ty < 2590; ty += 126) {
    for (let tx = 36; tx < 2285; tx += 122) {
      const isSouthHills = ty >= 1220;
      const densityThreshold = isSouthHills ? 0.16 : 0.42;
      if (rand() < densityThreshold) continue;
      const tpl = treeTemplates[Math.floor(rand() * treeTemplates.length)];
      const px = Math.round(tx + (rand() - 0.5) * 32);
      const py = Math.round(ty + (rand() - 0.5) * 26);
      tryPlace(
        {
          id: `a1c_tree_${treeId++}`,
          sprite: tpl.sprite,
          x: px,
          y: py,
          w: tpl.w,
          h: tpl.h,
          collisionInset: tpl.inset,
        },
        12
      );
    }
  }

  // 4. BEBATUAN PELENGKAP, SPIRAL BATU & SEMAK ALAMI (TILESET-4)
  const accentTemplates: Array<{ sprite: TilesetSpriteKey; w: number; h: number; inset?: ScenePropPlacement['collisionInset'] }> = [
    { sprite: 'f4_rock_spire_1', w: 62, h: 110, inset: { left: 10, top: 56, right: 10, bottom: 8 } },
    { sprite: 'f4_rock_cluster_low', w: 92, h: 80, inset: { left: 12, top: 34, right: 12, bottom: 8 } },
    { sprite: 'f4_boulder', w: 58, h: 62, inset: { left: 8, top: 24, right: 8, bottom: 6 } },
    { sprite: 'f4_mossy_stone', w: 54, h: 60, inset: { left: 8, top: 24, right: 8, bottom: 6 } },
    { sprite: 'f4_stump', w: 64, h: 52, inset: { left: 10, top: 20, right: 10, bottom: 6 } },
    { sprite: 'f4_fern_bush', w: 46, h: 64 },
    { sprite: 'f4_flower_bush_lg', w: 68, h: 52 },
  ];

  let accentId = 1;
  for (let ay = 1310; ay < 2610; ay += 165) {
    for (let ax = 60; ax < 2290; ax += 185) {
      if (rand() < 0.35) continue;
      const tpl = accentTemplates[Math.floor(rand() * accentTemplates.length)];
      const px = Math.round(ax + (rand() - 0.5) * 44);
      const py = Math.round(ay + (rand() - 0.5) * 34);
      tryPlace(
        {
          id: `a1c_rock_shrub_${accentId++}`,
          sprite: tpl.sprite,
          x: px,
          y: py,
          w: tpl.w,
          h: tpl.h,
          collisionInset: tpl.inset,
          sortYOffset: tpl.inset ? 0 : -6,
        },
        10
      );
    }
  }

  return props;
}

function buildArea1DProps(): ScenePropPlacement[] {
  const props: ScenePropPlacement[] = [];

  // 1. 22 GEDUNG BERTINGKAT & PENCAKAR LANGIT TINGGI DI SEPARUH ATAS (y: 0..1350)
  props.push(
    // === BLOK LUAR BARAT LAUT (3 Menara Tinggi di atas jalan portal Barat y=570) ===
    {
      id: 'a1d_sky_blue_nw_outer_1',
      sprite: 'metro_skyscraper_blue',
      x: 48,
      y: 80,
      w: 98,
      h: 425,
      hasNightWindows: true,
      collisionInset: { left: 10, top: 225, right: 10, bottom: 8 },
    },
    {
      id: 'a1d_sky_beige_nw_outer_2',
      sprite: 'metro_skyscraper_beige',
      x: 158,
      y: 52,
      w: 150,
      h: 455,
      hasNightWindows: true,
      collisionInset: { left: 12, top: 245, right: 12, bottom: 8 },
    },
    {
      id: 'a1d_tower_nw_outer_3',
      sprite: 'metro_tower_glass_mid',
      x: 316,
      y: 170,
      w: 92,
      h: 325,
      hasNightWindows: true,
      collisionInset: { left: 8, top: 155, right: 8, bottom: 8 },
    },

    // === BLOK DALAM BARAT LAUT (x: 622..1099, 3 Gedung Bertingkat) ===
    {
      id: 'a1d_sky_blue_nw_in',
      sprite: 'metro_skyscraper_blue',
      x: 636,
      y: 196,
      w: 98,
      h: 362,
      hasNightWindows: true,
      collisionInset: { left: 10, top: 175, right: 10, bottom: 8 },
    },
    {
      id: 'a1d_tower_nw_in',
      sprite: 'metro_tower_glass_mid',
      x: 744,
      y: 238,
      w: 94,
      h: 320,
      hasNightWindows: true,
      collisionInset: { left: 8, top: 145, right: 8, bottom: 8 },
    },
    {
      id: 'a1d_apt_nw_in',
      sprite: 'metro_apt_complex',
      x: 848,
      y: 304,
      w: 242,
      h: 254,
      hasNightWindows: true,
      collisionInset: { left: 10, top: 105, right: 10, bottom: 8 },
    },

    // === BLOK DALAM TIMUR LAUT (x: 1301..1778, 3 Menara Tinggi) ===
    {
      id: 'a1d_tower_ne_in_1',
      sprite: 'metro_tower_glass_mid',
      x: 1316,
      y: 238,
      w: 94,
      h: 320,
      hasNightWindows: true,
      collisionInset: { left: 8, top: 145, right: 8, bottom: 8 },
    },
    {
      id: 'a1d_sky_beige_ne_in',
      sprite: 'metro_skyscraper_beige',
      x: 1420,
      y: 184,
      w: 152,
      h: 374,
      hasNightWindows: true,
      collisionInset: { left: 12, top: 185, right: 12, bottom: 8 },
    },
    {
      id: 'a1d_sky_blue_ne_in_2',
      sprite: 'metro_skyscraper_blue',
      x: 1584,
      y: 196,
      w: 98,
      h: 362,
      hasNightWindows: true,
      collisionInset: { left: 10, top: 175, right: 10, bottom: 8 },
    },
    {
      id: 'a1d_tower_ne_in_3',
      sprite: 'metro_tower_glass_mid',
      x: 1690,
      y: 258,
      w: 80,
      h: 300,
      hasNightWindows: true,
      collisionInset: { left: 8, top: 135, right: 8, bottom: 8 },
    },

    // === BLOK LUAR TIMUR LAUT (x: 1995..2365, 3 Pencakar Langit Menjulang) ===
    {
      id: 'a1d_sky_blue_ne_outer_1',
      sprite: 'metro_skyscraper_blue',
      x: 2002,
      y: 78,
      w: 98,
      h: 430,
      hasNightWindows: true,
      collisionInset: { left: 10, top: 230, right: 10, bottom: 8 },
    },
    {
      id: 'a1d_sky_beige_ne_outer_2',
      sprite: 'metro_skyscraper_beige',
      x: 2112,
      y: 52,
      w: 152,
      h: 456,
      hasNightWindows: true,
      collisionInset: { left: 12, top: 248, right: 12, bottom: 8 },
    },
    {
      id: 'a1d_tower_ne_outer_3',
      sprite: 'metro_tower_glass_mid',
      x: 2274,
      y: 166,
      w: 94,
      h: 342,
      hasNightWindows: true,
      collisionInset: { left: 8, top: 165, right: 8, bottom: 8 },
    },

    // === BLOK LUAR BARAT DAYA KOTA ATAS (x: 48..406, y: 780..1240, 3 Menara) ===
    {
      id: 'a1d_sky_beige_sw_outer_1',
      sprite: 'metro_skyscraper_beige',
      x: 48,
      y: 782,
      w: 146,
      h: 435,
      hasNightWindows: true,
      collisionInset: { left: 12, top: 225, right: 12, bottom: 8 },
    },
    {
      id: 'a1d_sky_blue_sw_outer_2',
      sprite: 'metro_skyscraper_blue',
      x: 204,
      y: 794,
      w: 98,
      h: 422,
      hasNightWindows: true,
      collisionInset: { left: 10, top: 215, right: 10, bottom: 8 },
    },
    {
      id: 'a1d_tower_sw_outer_3',
      sprite: 'metro_tower_glass_mid',
      x: 312,
      y: 866,
      w: 94,
      h: 342,
      hasNightWindows: true,
      collisionInset: { left: 8, top: 165, right: 8, bottom: 8 },
    },

    // === BLOK DALAM BARAT DAYA (x: 622..1099, 2 Gedung Tinggi & Mall Kaca) ===
    {
      id: 'a1d_mall_sw_in',
      sprite: 'metro_glass_mall',
      x: 640,
      y: 774,
      w: 288,
      h: 254,
      hasNightWindows: true,
      collisionInset: { left: 12, top: 96, right: 12, bottom: 10 },
    },
    {
      id: 'a1d_sky_blue_sw_in',
      sprite: 'metro_skyscraper_blue',
      x: 938,
      y: 666,
      w: 98,
      h: 362,
      hasNightWindows: true,
      collisionInset: { left: 10, top: 175, right: 10, bottom: 8 },
    },

    // === BLOK DALAM TENGGARA (x: 1301..1778, 2 Gedung & Stasiun Metro) ===
    {
      id: 'a1d_sky_beige_se_in',
      sprite: 'metro_skyscraper_beige',
      x: 1318,
      y: 656,
      w: 150,
      h: 372,
      hasNightWindows: true,
      collisionInset: { left: 12, top: 185, right: 12, bottom: 8 },
    },
    {
      id: 'a1d_warehouse_se_in',
      sprite: 'metro_warehouse',
      x: 1478,
      y: 780,
      w: 196,
      h: 248,
      hasNightWindows: true,
      collisionInset: { left: 10, top: 96, right: 10, bottom: 8 },
    },

    // === BLOK LUAR TENGGARA KOTA ATAS (x: 1995..2365, y: 780..1240, 2 Pencakar Langit + Menara Kaca) ===
    {
      id: 'a1d_tower_se_outer_1',
      sprite: 'metro_tower_glass_mid',
      x: 2002,
      y: 866,
      w: 94,
      h: 342,
      hasNightWindows: true,
      collisionInset: { left: 8, top: 165, right: 8, bottom: 8 },
    },
    {
      id: 'a1d_sky_beige_se_outer_2',
      sprite: 'metro_skyscraper_beige',
      x: 2106,
      y: 782,
      w: 148,
      h: 435,
      hasNightWindows: true,
      collisionInset: { left: 12, top: 225, right: 12, bottom: 8 },
    },
    {
      id: 'a1d_sky_blue_se_outer_3',
      sprite: 'metro_skyscraper_blue',
      x: 2264,
      y: 794,
      w: 98,
      h: 422,
      hasNightWindows: true,
      collisionInset: { left: 10, top: 215, right: 10, bottom: 8 },
    },

    // Fasilitas trotoar & taman kota separuh atas (bukan bangunan gedung)
    { id: 'a1d_subway_se', sprite: 'metro_subway_stairs', x: 1682, y: 778, w: 92, h: 86, sortYOffset: -86 },
    { id: 'a1d_bus_shelter_se', sprite: 'metro_bus_shelter', x: 1682, y: 896, w: 88, h: 90, collisionInset: { left: 8, top: 36, right: 8, bottom: 6 } },
    { id: 'a1d_atm_sw', sprite: 'metro_atm_kiosk', x: 1048, y: 784, w: 36, h: 58, collisionInset: { left: 4, top: 22, right: 4, bottom: 4 } },
    { id: 'a1d_vending_sw', sprite: 'metro_vending_pair', x: 1044, y: 860, w: 52, h: 48, collisionInset: { left: 4, top: 18, right: 4, bottom: 4 } },
    { id: 'a1d_bench_sw', sprite: 'metro_bench', x: 1048, y: 928, w: 46, h: 33 },
    { id: 'a1d_bike_sw', sprite: 'metro_bike_rack', x: 1042, y: 980, w: 54, h: 26 },
    { id: 'a1d_lamp_d1', sprite: 'metro_lamp_double', x: 350, y: 520, w: 60, h: 48 },
    { id: 'a1d_lamp_d2', sprite: 'metro_lamp_double', x: 760, y: 520, w: 60, h: 48 },
    { id: 'a1d_lamp_d3', sprite: 'metro_lamp_double', x: 1520, y: 520, w: 60, h: 48 },
    { id: 'a1d_lamp_d4', sprite: 'metro_lamp_double', x: 760, y: 714, w: 60, h: 48 },
    { id: 'a1d_lamp_d5', sprite: 'metro_lamp_double', x: 1520, y: 714, w: 60, h: 48 },
    { id: 'a1d_lamp_p1', sprite: 'metro_lamp_park', x: 1072, y: 1244, w: 24, h: 68 },
    { id: 'a1d_lamp_p2', sprite: 'metro_lamp_park', x: 1304, y: 1244, w: 24, h: 68 },
    { id: 'a1d_bench_trans_w', sprite: 'metro_bench', x: 970, y: 1272, w: 48, h: 33 },
    { id: 'a1d_bench_trans_e', sprite: 'metro_bench', x: 1380, y: 1272, w: 48, h: 33 },
  );

  // Zona jalan & portal bebas hambatan (seluruh area 2400 x 2700)
  const clearBoxes = [
    // Jalan Aspal Atas
    { x1: 396, y1: 118, x2: 2004, y2: 352 }, // Horizontal Utara kota
    { x1: 20, y1: 546, x2: 2004, y2: 784 }, // Horizontal Tengah kota & portal Barat (Area 1C)
    { x1: 396, y1: 1016, x2: 2004, y2: 1254 }, // Horizontal Selatan kota
    { x1: 396, y1: 118, x2: 646, y2: 1254 }, // Vertikal Barat kota
    { x1: 1075, y1: 118, x2: 1325, y2: 1395 }, // Vertikal Tengah kota -> transisi bukit
    { x1: 1754, y1: 118, x2: 2004, y2: 1254 }, // Vertikal Timur kota
    // Koridor papan petunjuk kota & transisi
    { x1: 250, y1: 490, x2: 380, y2: 565 },
    { x1: 1295, y1: 1270, x2: 1375, y2: 1355 },
    // Jalan Tanah Perbukitan Bawah
    { x1: 1110, y1: 1345, x2: 1290, y2: 2515 },
    { x1: 210, y1: 1550, x2: 2190, y2: 1700 },
    { x1: 210, y1: 1950, x2: 2190, y2: 2100 },
    { x1: 210, y1: 2370, x2: 2190, y2: 2520 },
    { x1: 210, y1: 1550, x2: 362, y2: 2520 },
    { x1: 2038, y1: 1550, x2: 2190, y2: 2520 },
  ];

  const isInClearZone = (x: number, y: number, w: number, h: number): boolean => {
    for (const b of clearBoxes) {
      if (x + w > b.x1 && x < b.x2 && y + h > b.y1 && y < b.y2) return true;
    }
    return false;
  };

  const placedBoxes: Array<{ x: number; y: number; w: number; h: number }> = [];
  for (const existing of props) {
    placedBoxes.push({ x: existing.x, y: existing.y, w: existing.w, h: existing.h });
  }

  const overlapsPlaced = (x: number, y: number, w: number, h: number, pad: number): boolean => {
    for (const p of placedBoxes) {
      if (x + w + pad > p.x && x - pad < p.x + p.w && y + h + pad > p.y && y - pad < p.y + p.h) {
        return true;
      }
    }
    return false;
  };

  const tryPlace = (placement: ScenePropPlacement, pad = 12): boolean => {
    if (placement.x < 16 || placement.x + placement.w > 2384 || placement.y < 16 || placement.y + placement.h > 2684) {
      return false;
    }
    if (isInClearZone(placement.x, placement.y, placement.w, placement.h)) return false;
    if (overlapsPlaced(placement.x, placement.y, placement.w, placement.h, pad)) return false;
    placedBoxes.push({ x: placement.x, y: placement.y, w: placement.w, h: placement.h });
    props.push(placement);
    return true;
  };

  // 2. BUKIT BEBATUAN TILESET-4 DI SEPARUH BAWAH (y: 1270..2680)
  const hillSpecs: Array<{ sprite: TilesetSpriteKey; x: number; y: number; w: number; h: number; inset: NonNullable<ScenePropPlacement['collisionInset']> }> = [
    { sprite: 'f4_big_cave_hill', x: 520, y: 1280, w: 265, h: 250, inset: { left: 26, top: 82, right: 26, bottom: 14 } },
    { sprite: 'f4_mossy_cave_mid', x: 830, y: 1320, w: 148, h: 162, inset: { left: 16, top: 48, right: 16, bottom: 10 } },
    { sprite: 'f4_rock_pyramid', x: 1425, y: 1335, w: 134, h: 150, inset: { left: 16, top: 46, right: 16, bottom: 10 } },
    { sprite: 'f4_big_cave_hill', x: 1630, y: 1280, w: 265, h: 250, inset: { left: 26, top: 82, right: 26, bottom: 14 } },
    { sprite: 'f4_cave_arch_wide', x: 210, y: 1345, w: 205, h: 122, inset: { left: 18, top: 36, right: 18, bottom: 10 } },
    { sprite: 'f4_cave_arch_wide', x: 1995, y: 1345, w: 205, h: 122, inset: { left: 18, top: 36, right: 18, bottom: 10 } },

    { sprite: 'f4_big_cave_hill', x: 470, y: 1710, w: 258, h: 236, inset: { left: 24, top: 76, right: 24, bottom: 14 } },
    { sprite: 'f4_hill_stairs_top', x: 760, y: 1720, w: 118, h: 126, inset: { left: 12, top: 36, right: 12, bottom: 10 } },
    { sprite: 'f4_rock_spire_2', x: 920, y: 1735, w: 104, h: 130, inset: { left: 14, top: 44, right: 14, bottom: 10 } },

    { sprite: 'f4_rock_pyramid', x: 1390, y: 1725, w: 134, h: 148, inset: { left: 14, top: 46, right: 14, bottom: 10 } },
    { sprite: 'f4_big_cave_hill', x: 1580, y: 1710, w: 258, h: 236, inset: { left: 24, top: 76, right: 24, bottom: 14 } },
    { sprite: 'f4_mossy_cave_mid', x: 1868, y: 1730, w: 134, h: 152, inset: { left: 14, top: 48, right: 14, bottom: 10 } },

    { sprite: 'f4_mossy_cave_mid', x: 430, y: 2130, w: 146, h: 164, inset: { left: 16, top: 48, right: 16, bottom: 10 } },
    { sprite: 'f4_big_cave_hill', x: 640, y: 2115, w: 265, h: 246, inset: { left: 24, top: 78, right: 24, bottom: 14 } },
    { sprite: 'f4_hill_stairs_bot', x: 938, y: 2145, w: 120, h: 124, inset: { left: 12, top: 36, right: 12, bottom: 10 } },

    { sprite: 'f4_cave_arch_wide', x: 1365, y: 2135, w: 214, h: 128, inset: { left: 18, top: 38, right: 18, bottom: 10 } },
    { sprite: 'f4_rock_pyramid', x: 1620, y: 2125, w: 140, h: 154, inset: { left: 16, top: 46, right: 16, bottom: 10 } },
    { sprite: 'f4_big_cave_hill', x: 1785, y: 2115, w: 245, h: 238, inset: { left: 24, top: 76, right: 24, bottom: 14 } },

    { sprite: 'f4_rock_pyramid', x: 46, y: 1700, w: 126, h: 142, inset: { left: 14, top: 44, right: 14, bottom: 10 } },
    { sprite: 'f4_mossy_cave_mid', x: 38, y: 2120, w: 136, h: 152, inset: { left: 14, top: 46, right: 14, bottom: 10 } },
    { sprite: 'f4_mossy_cave_mid', x: 2224, y: 1700, w: 136, h: 152, inset: { left: 14, top: 46, right: 14, bottom: 10 } },
    { sprite: 'f4_rock_pyramid', x: 2226, y: 2120, w: 128, h: 144, inset: { left: 14, top: 44, right: 14, bottom: 10 } },

    { sprite: 'f4_big_cave_hill', x: 250, y: 2525, w: 248, h: 155, inset: { left: 22, top: 52, right: 22, bottom: 10 } },
    { sprite: 'f4_rock_pyramid', x: 540, y: 2530, w: 128, h: 142, inset: { left: 14, top: 42, right: 14, bottom: 10 } },
    { sprite: 'f4_cave_arch_wide', x: 710, y: 2535, w: 200, h: 124, inset: { left: 18, top: 36, right: 18, bottom: 10 } },
    { sprite: 'f4_mossy_cave_mid', x: 960, y: 2528, w: 142, h: 148, inset: { left: 14, top: 44, right: 14, bottom: 10 } },
    { sprite: 'f4_mossy_cave_mid', x: 1298, y: 2528, w: 142, h: 148, inset: { left: 14, top: 44, right: 14, bottom: 10 } },
    { sprite: 'f4_cave_arch_wide', x: 1488, y: 2535, w: 200, h: 124, inset: { left: 18, top: 36, right: 18, bottom: 10 } },
    { sprite: 'f4_rock_pyramid', x: 1730, y: 2530, w: 128, h: 142, inset: { left: 14, top: 42, right: 14, bottom: 10 } },
    { sprite: 'f4_big_cave_hill', x: 1900, y: 2525, w: 248, h: 155, inset: { left: 22, top: 52, right: 22, bottom: 10 } },
  ];

  hillSpecs.forEach((hSpec, idx) => {
    tryPlace(
      {
        id: `a1d_hill_${idx + 1}`,
        sprite: hSpec.sprite,
        x: hSpec.x,
        y: hSpec.y,
        w: hSpec.w,
        h: hSpec.h,
        collisionInset: hSpec.inset,
      },
      10
    );
  });

  // 3. PEPOHONAN LEBAT DI KOTA & PERBUKITAN (TILESET-4)
  let seed = 2048101;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  const treeTemplates: Array<{ sprite: TilesetSpriteKey; w: number; h: number; inset: NonNullable<ScenePropPlacement['collisionInset']> }> = [
    { sprite: 'f4_pine_tall_dark', w: 96, h: 126, inset: { left: 26, top: 74, right: 26, bottom: 10 } },
    { sprite: 'f4_pine_hero', w: 94, h: 140, inset: { left: 26, top: 86, right: 26, bottom: 10 } },
    { sprite: 'f4_pine_wide', w: 74, h: 112, inset: { left: 18, top: 68, right: 18, bottom: 10 } },
    { sprite: 'f4_pine_narrow', w: 68, h: 108, inset: { left: 16, top: 64, right: 16, bottom: 10 } },
    { sprite: 'f4_oak_hero', w: 116, h: 126, inset: { left: 32, top: 72, right: 32, bottom: 12 } },
    { sprite: 'f4_broad_oak_tree', w: 102, h: 138, inset: { left: 26, top: 82, right: 26, bottom: 12 } },
    { sprite: 'f4_dark_oak_tree', w: 108, h: 116, inset: { left: 28, top: 66, right: 28, bottom: 10 } },
    { sprite: 'f4_tall_green_tree', w: 82, h: 140, inset: { left: 20, top: 86, right: 20, bottom: 10 } },
    { sprite: 'f4_blossom_tree', w: 108, h: 114, inset: { left: 28, top: 66, right: 28, bottom: 10 } },
    { sprite: 'f4_olive_slender', w: 62, h: 102, inset: { left: 14, top: 60, right: 14, bottom: 8 } },
  ];

  const forestWallSpots: Array<[number, number]> = [
    [660, 14], [970, 14], [1340, 14], [1660, 14],
    [165, 1390], [2200, 1460],
  ];
  forestWallSpots.forEach(([fx, fy], idx) => {
    tryPlace(
      {
        id: `a1d_forest_wall_${idx + 1}`,
        sprite: 'f4_forest_wall',
        x: fx,
        y: fy,
        w: 240,
        h: 112,
        collisionInset: { left: 16, top: 44, right: 16, bottom: 10 },
      },
      12
    );
  });

  let treeId = 1;
  for (let ty = 32; ty < 2590; ty += 126) {
    for (let tx = 36; tx < 2285; tx += 122) {
      const isSouthHills = ty >= 1220;
      const densityThreshold = isSouthHills ? 0.16 : 0.48;
      if (rand() < densityThreshold) continue;
      const tpl = treeTemplates[Math.floor(rand() * treeTemplates.length)];
      const px = Math.round(tx + (rand() - 0.5) * 32);
      const py = Math.round(ty + (rand() - 0.5) * 26);
      tryPlace(
        {
          id: `a1d_tree_${treeId++}`,
          sprite: tpl.sprite,
          x: px,
          y: py,
          w: tpl.w,
          h: tpl.h,
          collisionInset: tpl.inset,
        },
        12
      );
    }
  }

  // 4. BEBATUAN PELENGKAP & SEMAK ALAMI (TILESET-4)
  const accentTemplates: Array<{ sprite: TilesetSpriteKey; w: number; h: number; inset?: ScenePropPlacement['collisionInset'] }> = [
    { sprite: 'f4_rock_spire_1', w: 62, h: 110, inset: { left: 10, top: 56, right: 10, bottom: 8 } },
    { sprite: 'f4_rock_cluster_low', w: 92, h: 80, inset: { left: 12, top: 34, right: 12, bottom: 8 } },
    { sprite: 'f4_boulder', w: 58, h: 62, inset: { left: 8, top: 24, right: 8, bottom: 6 } },
    { sprite: 'f4_mossy_stone', w: 54, h: 60, inset: { left: 8, top: 24, right: 8, bottom: 6 } },
    { sprite: 'f4_stump', w: 64, h: 52, inset: { left: 10, top: 20, right: 10, bottom: 6 } },
    { sprite: 'f4_fern_bush', w: 46, h: 64 },
    { sprite: 'f4_flower_bush_lg', w: 68, h: 52 },
  ];

  let accentId = 1;
  for (let ay = 1310; ay < 2610; ay += 165) {
    for (let ax = 60; ax < 2290; ax += 185) {
      if (rand() < 0.35) continue;
      const tpl = accentTemplates[Math.floor(rand() * accentTemplates.length)];
      const px = Math.round(ax + (rand() - 0.5) * 44);
      const py = Math.round(ay + (rand() - 0.5) * 34);
      tryPlace(
        {
          id: `a1d_rock_shrub_${accentId++}`,
          sprite: tpl.sprite,
          x: px,
          y: py,
          w: tpl.w,
          h: tpl.h,
          collisionInset: tpl.inset,
          sortYOffset: tpl.inset ? 0 : -6,
        },
        10
      );
    }
  }

  return props;
}

// Komposisi unik & proporsional untuk seluruh area
export const AREA_SCENE_LAYOUTS: Record<AreaId, AreaSceneDefinition> = {
  area_0: {
    baseStyle: 'meadow',
    roads: [
      // Sumbu vertikal utama menghubungkan Portal Area 1 di utara ke Area 3A di selatan
      { x: 1137, y: 40, w: 112, h: 2620, style: 'dirt' },
      // Cabang Timur Tengah menghubungkan sumbu utama melewati kompleks rumah dan kebun bersama
      { x: 1137, y: 460, w: 980, h: 96, style: 'dirt' },
      // Jalur batu depan pintu Rumah Player (door: 1629, 397)
      { x: 1595, y: 394, w: 68, h: 72, style: 'stone' },
      // Jalur batu depan pintu Lahan Pertanian Sewaan (door: 1034, 691)
      { x: 1004, y: 691, w: 140, h: 52, style: 'stone' },
      // Jalur vertikal halaman timur: Menghubungkan pekarangan rumah/kebun ke jalan Portal Area 2A
      { x: 2021, y: 460, w: 96, h: 696, style: 'dirt' },
      // Cabang Timur Bawah: Menghubungkan sumbu utama ke Portal Area 2A di Timur (2320, 1108)
      { x: 1137, y: 1060, w: 1213, h: 96, style: 'dirt' },
      // Cabang Timur Selatan: Menghubungkan sumbu utama ke Portal Area 2E di Timur (2320, 1900)
      { x: 1137, y: 1852, w: 1213, h: 96, style: 'dirt' },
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
        x: 2235,
        y: 420,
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

      // Hutan Utara di sisi timur Portal 1A, di atas kompleks rumah dan kebun bersama
      { id: 'a0_tree_ne1', sprite: 'oak_tree', x: 1315, y: 24, w: 110, h: 130, collisionInset: { left: 24, top: 72, right: 24, bottom: 8 } },
      { id: 'a0_tree_ne2', sprite: 'pine_tree', x: 1465, y: 20, w: 94, h: 144, collisionInset: { left: 20, top: 82, right: 20, bottom: 8 } },
      { id: 'a0_tree_ne3', sprite: 'orange_tree', x: 1615, y: 34, w: 104, h: 110, collisionInset: { left: 22, top: 58, right: 22, bottom: 8 } },
      { id: 'a0_tree_ne4', sprite: 'pine_tree', x: 1760, y: 12, w: 94, h: 144, collisionInset: { left: 20, top: 82, right: 20, bottom: 8 } },
      { id: 'a0_tree_ne5', sprite: 'oak_tree', x: 1905, y: 18, w: 112, h: 132, collisionInset: { left: 24, top: 74, right: 24, bottom: 8 } },
      { id: 'a0_tree_ne6', sprite: 'pine_tree', x: 2055, y: 16, w: 92, h: 132, collisionInset: { left: 20, top: 76, right: 20, bottom: 8 } },
      { id: 'a0_tree_ne7', sprite: 'pine_tree', x: 2245, y: 26, w: 94, h: 144, collisionInset: { left: 20, top: 82, right: 20, bottom: 8 } },

      // Pepohonan Tepi Barat & Tengah Barat
      { id: 'a0_tree_w1', sprite: 'oak_tree', x: 38, y: 310, w: 112, h: 132, collisionInset: { left: 24, top: 74, right: 24, bottom: 8 } },
      { id: 'a0_tree_w2', sprite: 'pine_tree', x: 46, y: 470, w: 94, h: 144, collisionInset: { left: 20, top: 82, right: 20, bottom: 8 } },
      { id: 'a0_tree_w3', sprite: 'orange_tree', x: 175, y: 495, w: 104, h: 110, collisionInset: { left: 22, top: 58, right: 22, bottom: 8 } },
      { id: 'a0_tree_w4', sprite: 'pine_tree', x: 325, y: 505, w: 94, h: 144, collisionInset: { left: 20, top: 82, right: 20, bottom: 8 } },
      { id: 'a0_tree_w5', sprite: 'oak_tree', x: 42, y: 905, w: 112, h: 132, collisionInset: { left: 24, top: 74, right: 24, bottom: 8 } },
      { id: 'a0_tree_w6', sprite: 'pine_tree', x: 54, y: 1075, w: 94, h: 144, collisionInset: { left: 20, top: 82, right: 20, bottom: 8 } },
      { id: 'a0_tree_w7', sprite: 'orange_tree', x: 545, y: 280, w: 96, h: 104, sortYOffset: -8, collisionInset: { left: 20, top: 56, right: 20, bottom: 8 } },
      { id: 'a0_tree_w8', sprite: 'oak_tree', x: 778, y: 205, w: 104, h: 124, collisionInset: { left: 22, top: 68, right: 22, bottom: 8 } },
      { id: 'a0_tree_w9', sprite: 'orange_tree', x: 882, y: 455, w: 104, h: 110, collisionInset: { left: 22, top: 58, right: 22, bottom: 8 } },
      { id: 'a0_tree_w10', sprite: 'pine_tree', x: 992, y: 405, w: 92, h: 140, collisionInset: { left: 20, top: 80, right: 20, bottom: 8 } },
      { id: 'a0_tree_w11', sprite: 'oak_tree', x: 470, y: 745, w: 108, h: 128, collisionInset: { left: 22, top: 72, right: 22, bottom: 8 } },
      { id: 'a0_tree_w12', sprite: 'orange_tree', x: 650, y: 370, w: 104, h: 110, collisionInset: { left: 22, top: 58, right: 22, bottom: 8 } },

      // Pepohonan di sekitar Rumah Player, kebun bersama, dan halaman timur
      { id: 'a0_tree_e1', sprite: 'orange_tree', x: 2208, y: 165, w: 104, h: 110, collisionInset: { left: 22, top: 58, right: 22, bottom: 8 } },
      { id: 'a0_tree_e2', sprite: 'oak_tree', x: 1898, y: 568, w: 104, h: 124, collisionInset: { left: 22, top: 68, right: 22, bottom: 8 } },
      { id: 'a0_tree_e3', sprite: 'orange_tree', x: 1902, y: 725, w: 104, h: 110, collisionInset: { left: 22, top: 58, right: 22, bottom: 8 } },
      { id: 'a0_tree_e4', sprite: 'oak_tree', x: 1585, y: 805, w: 110, h: 130, collisionInset: { left: 24, top: 72, right: 24, bottom: 8 } },
      { id: 'a0_tree_e5', sprite: 'pine_tree', x: 1490, y: 845, w: 92, h: 140, collisionInset: { left: 20, top: 80, right: 20, bottom: 8 } },
      { id: 'a0_tree_e6', sprite: 'orange_tree', x: 1685, y: 870, w: 104, h: 110, collisionInset: { left: 22, top: 58, right: 22, bottom: 8 } },
      { id: 'a0_tree_e7', sprite: 'oak_tree', x: 2275, y: 265, w: 108, h: 128, collisionInset: { left: 22, top: 72, right: 22, bottom: 8 } },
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
      { id: 'a0_hedge_ne1', sprite: 'hedge_u', x: 1335, y: 148, w: 74, h: 56, collisionInset: { left: 8, top: 18, right: 8, bottom: 6 } },
      { id: 'a0_hedge_ne2', sprite: 'hedge_u', x: 1585, y: 148, w: 74, h: 56, collisionInset: { left: 8, top: 18, right: 8, bottom: 6 } },
      { id: 'a0_hedge_ne3', sprite: 'hedge_u', x: 1265, y: 382, w: 74, h: 56, collisionInset: { left: 8, top: 18, right: 8, bottom: 6 } },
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
      { id: 'a0_bush_11', sprite: 'flower_bush', x: 590, y: 885, w: 42, h: 42 },
      { id: 'a0_bush_12', sprite: 'yellow_bush', x: 525, y: 995, w: 28, h: 48 },
      { id: 'a0_bush_13', sprite: 'flower_bush', x: 520, y: 1190, w: 42, h: 42 },
      { id: 'a0_bush_14', sprite: 'flower_bush', x: 1030, y: 1155, w: 42, h: 42 },
      { id: 'a0_bush_15', sprite: 'flower_bush', x: 1272, y: 315, w: 42, h: 42 },
      { id: 'a0_bush_16', sprite: 'yellow_bush', x: 1516, y: 245, w: 28, h: 48 },
      { id: 'a0_bush_17', sprite: 'flower_bush', x: 1716, y: 245, w: 42, h: 42 },
      { id: 'a0_bush_18', sprite: 'yellow_bush', x: 2194, y: 205, w: 28, h: 48 },
      { id: 'a0_bush_19', sprite: 'flower_bush', x: 2150, y: 568, w: 42, h: 42 },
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
      // === DERETAN GEDUNG KOTA SISI BARAT JALAN UTAMA (UTARA) - 2X LIPAT ===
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
        id: 'a1_b_tan_ns_nw',
        sprite: 'city_brick_tan',
        x: 855,
        y: 68,
        w: 174,
        h: 249,
        hasNightWindows: true,
        collisionInset: { left: 8, top: 68, right: 8, bottom: 8 },
      },
      // Tambahan 2x gedung di Area 1A Sisi Barat Utara
      {
        id: 'a1_b_shop_extra_nw1',
        sprite: 'shop_plain',
        x: 100,
        y: 210,
        w: 140,
        h: 170,
        hasNightWindows: true,
        collisionInset: { left: 10, top: 60, right: 10, bottom: 8 },
      },
      {
        id: 'a1_b_manor_extra_nw2',
        sprite: 'stone_manor',
        x: 850,
        y: 330,
        w: 170,
        h: 175,
        hasNightWindows: true,
        collisionInset: { left: 12, top: 70, right: 16, bottom: 8 },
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

      // === DERETAN GEDUNG PASAR SISI TIMUR (MENGAPIT POKE MARKET 2× DI KANAN PEREMPATAN) - 2X LIPAT ===
      {
        id: 'a1_b_mart_ne',
        sprite: 'city_mart',
        x: 1666,
        y: 293,
        w: 213,
        h: 197,
        hasNightWindows: true,
        collisionInset: { left: 8, top: 58, right: 8, bottom: 8 },
      },
      {
        id: 'a1_b_tan_ne',
        sprite: 'city_brick_tan',
        x: 1915,
        y: 241,
        w: 174,
        h: 249,
        hasNightWindows: true,
        collisionInset: { left: 8, top: 68, right: 8, bottom: 8 },
      },
      {
        id: 'a1_b_bakery_ne',
        sprite: 'city_bakery_cafe',
        x: 2125,
        y: 308,
        w: 224,
        h: 182,
        hasNightWindows: true,
        collisionInset: { left: 10, top: 56, right: 14, bottom: 8 },
      },
      // Tambahan gedung sisi Timur Utara (jauh dari Poke Market agar tidak bertumpuk)
      {
        id: 'a1_b_brown_extra_ne2',
        sprite: 'city_brick_brown',
        x: 2130,
        y: 80,
        w: 188,
        h: 249,
        hasNightWindows: true,
        collisionInset: { left: 8, top: 68, right: 18, bottom: 8 },
      },
      {
        id: 'a1_hedge_ne_1',
        sprite: 'city_hedge_2trees',
        x: 1680,
        y: 118,
        w: 186,
        h: 115,
        collisionInset: { left: 10, top: 45, right: 10, bottom: 8 },
      },
      {
        id: 'a1_hedge_ne_2',
        sprite: 'city_hedge_2trees',
        x: 1910,
        y: 118,
        w: 186,
        h: 115,
        collisionInset: { left: 10, top: 45, right: 10, bottom: 8 },
      },

      // === DERETAN GEDUNG KOTA SISI BARAT (SELATAN JALAN PASAR & KIRI JALAN UTAMA) - 2X LIPAT ===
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
      // Tambahan 2x gedung di Area 1A Sisi Barat Selatan
      {
        id: 'a1_b_brown_extra_sw1',
        sprite: 'city_brick_brown',
        x: 100,
        y: 880,
        w: 188,
        h: 249,
        hasNightWindows: true,
        collisionInset: { left: 8, top: 68, right: 18, bottom: 8 },
      },
      {
        id: 'a1_b_shop_extra_sw2',
        sprite: 'shop_plain',
        x: 480,
        y: 930,
        w: 140,
        h: 170,
        hasNightWindows: true,
        collisionInset: { left: 10, top: 60, right: 10, bottom: 8 },
      },

      // === DERETAN GEDUNG KOTA SISI TIMUR (SELATAN JALAN PASAR & KANAN JALAN UTAMA) - 2X LIPAT ===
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
      // Tambahan 2x gedung di Area 1A Sisi Timur Selatan
      {
        id: 'a1_b_mart_extra_se1',
        sprite: 'city_mart',
        x: 2160,
        y: 900,
        w: 213,
        h: 197,
        hasNightWindows: true,
        collisionInset: { left: 8, top: 58, right: 8, bottom: 8 },
      },
      {
        id: 'a1_b_tan_extra_se2',
        sprite: 'city_brick_tan',
        x: 1750,
        y: 980,
        w: 174,
        h: 249,
        hasNightWindows: true,
        collisionInset: { left: 8, top: 68, right: 8, bottom: 8 },
      },

      // === LAMPU JALAN & BANGKU TROTOAR DARI TILESET-2 ===
      { id: 'a1_lamp_nw_0', sprite: 'city_lamp', x: 218, y: 436, w: 18, h: 76 },
      { id: 'a1_lamp_nw_1', sprite: 'city_lamp', x: 556, y: 436, w: 18, h: 76 },
      { id: 'a1_lamp_nw_2', sprite: 'city_lamp', x: 840, y: 436, w: 18, h: 76 },
      { id: 'a1_lamp_ne_1', sprite: 'city_lamp', x: 1638, y: 436, w: 18, h: 76 },
      { id: 'a1_lamp_ne_2', sprite: 'city_lamp', x: 1888, y: 436, w: 18, h: 76 },
      { id: 'a1_lamp_ne_3', sprite: 'city_lamp', x: 2098, y: 436, w: 18, h: 76 },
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
      // 3 Jalan Aspal Horizontal Utama terhubung penuh antara jalan vertikal Barat dan Timur (ruas tengah berlanjut ke Portal Timur Area 1C)
      { x: 100, y: 36, w: 1847, h: 190, style: 'asphalt' },
      { x: 100, y: 570, w: 2260, h: 190, style: 'asphalt' },
      { x: 100, y: 1055, w: 1847, h: 190, style: 'asphalt' },
    ],
    waterRects: [],
    props: [
      // === KOMPLEKS APARTEMEN & GEDUNG MENJULANG TINGGI (4X LIPAT DI BLOK NW) ===
      {
        id: 'a1b_apt_central',
        sprite: 'metro_apt_complex',
        x: 326,
        y: 242,
        w: 340,
        h: 214,
        hasNightWindows: true,
        collisionInset: { left: 10, top: 72, right: 10, bottom: 8 },
      },
      { id: 'a1b_bench_center', sprite: 'metro_bench', x: 355, y: 504, w: 48, h: 33 },
      { id: 'a1b_bike_center', sprite: 'metro_bike_rack', x: 422, y: 506, w: 80, h: 28 },
      { id: 'a1b_atm_center', sprite: 'metro_atm_kiosk', x: 522, y: 486, w: 34, h: 58, collisionInset: { left: 4, top: 24, right: 4, bottom: 4 } },
      { id: 'a1b_vending_center', sprite: 'metro_vending_pair', x: 570, y: 494, w: 38, h: 48, collisionInset: { left: 4, top: 18, right: 4, bottom: 4 } },

      // === DISTRIK MENARA KACA & PENCAKAR LANGIT TENGAH-BARAT (4X LIPAT DI BLOK MW) ===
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

      // === PLAZA POKE CENTER & MART 2× DI KANAN PEREMPATAN & GEDUNG PENCATKAR LANGIT (4X LIPAT DI BLOK NE) ===
      {
        id: 'a1b_escalator_central',
        sprite: 'metro_escalator',
        x: 1678,
        y: 236,
        w: 62,
        h: 86,
        collisionInset: { left: 8, top: 32, right: 8, bottom: 8 },
      },
      {
        id: 'a1b_billboard_central',
        sprite: 'metro_billboard',
        x: 1680,
        y: 392,
        w: 60,
        h: 56,
        collisionInset: { left: 8, top: 32, right: 8, bottom: 4 },
      },
      {
        id: 'a1b_vending_central',
        sprite: 'metro_vending_pair',
        x: 1680,
        y: 492,
        w: 58,
        h: 52,
        collisionInset: { left: 6, top: 22, right: 6, bottom: 4 },
      },
      {
        id: 'a1b_atm_plaza',
        sprite: 'metro_atm_kiosk',
        x: 1306,
        y: 446,
        w: 36,
        h: 60,
        collisionInset: { left: 4, top: 24, right: 4, bottom: 4 },
      },
      {
        id: 'a1b_subway_central',
        sprite: 'metro_subway_stairs',
        x: 1304,
        y: 780,
        w: 118,
        h: 96,
        sortYOffset: -96,
      },

      // === DISTRIK PENCAKAR LANGIT TIMUR LAUT (4X LIPAT DI BLOK NE UJUNG) ===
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

      // === DISTRIK MALL KACA & ALUN-ALUN TROTOAR BARAT DAYA (4X LIPAT DI BLOK SW) ===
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

  area_1c: {
    baseStyle: 'town',
    roads: [
      // Bagian Atas (Perkotaan Aspal Tileset-3)
      { x: 420, y: 140, w: 1560, h: 190, style: 'asphalt' },
      { x: 36, y: 570, w: 2328, h: 190, style: 'asphalt' },
      { x: 420, y: 1040, w: 1560, h: 190, style: 'asphalt' },
      { x: 420, y: 140, w: 202, h: 1090, style: 'asphalt' },
      { x: 1099, y: 140, w: 202, h: 1235, style: 'asphalt' },
      { x: 1778, y: 140, w: 202, h: 1090, style: 'asphalt' },
      // Bagian Bawah (Jalur Tanah Perbukitan Bebatuan Tileset-4)
      { x: 1145, y: 1365, w: 110, h: 1120, style: 'dirt' },
      { x: 240, y: 1580, w: 1920, h: 90, style: 'dirt' },
      { x: 240, y: 1980, w: 1920, h: 90, style: 'dirt' },
      { x: 240, y: 2400, w: 1920, h: 90, style: 'dirt' },
      { x: 240, y: 1580, w: 92, h: 910, style: 'dirt' },
      { x: 2068, y: 1580, w: 92, h: 910, style: 'dirt' },
    ],
    waterRects: [],
    props: buildArea1CProps(),
  },

  area_1d: {
    baseStyle: 'town',
    roads: [
      // Bagian Atas (Perkotaan Pencakar Langit Aspal Tileset-3)
      { x: 420, y: 140, w: 1560, h: 190, style: 'asphalt' },
      { x: 36, y: 570, w: 1944, h: 190, style: 'asphalt' },
      { x: 420, y: 1040, w: 1560, h: 190, style: 'asphalt' },
      { x: 420, y: 140, w: 202, h: 1090, style: 'asphalt' },
      { x: 1099, y: 140, w: 202, h: 1235, style: 'asphalt' },
      { x: 1778, y: 140, w: 202, h: 1090, style: 'asphalt' },
      // Bagian Bawah (Jalur Tanah Perbukitan Bebatuan Tileset-4)
      { x: 1145, y: 1365, w: 110, h: 1120, style: 'dirt' },
      { x: 240, y: 1580, w: 1920, h: 90, style: 'dirt' },
      { x: 240, y: 1980, w: 1920, h: 90, style: 'dirt' },
      { x: 240, y: 2400, w: 1920, h: 90, style: 'dirt' },
      { x: 240, y: 1580, w: 92, h: 910, style: 'dirt' },
      { x: 2068, y: 1580, w: 92, h: 910, style: 'dirt' },
    ],
    waterRects: [],
    props: buildArea1DProps(),
  },

  area_2a: {
    baseStyle: 'highland',
    roads: [
      // Jalur Tanah Utama Barat-Timur menghubungkan Portal Area 00 (75, 678) <-> Jembatan Kayu <-> Portal Area 2B (2320, 678)
      { x: 48, y: 638, w: 2304, h: 82, style: 'dirt' },
      // Cabang Jalan Tanah Hutan Utara & Selatan (bebas jalur patroli Pokémon)
      { x: 526, y: 190, w: 74, h: 460, style: 'dirt' },
      { x: 526, y: 190, w: 724, h: 70, style: 'dirt' },
      { x: 1178, y: 190, w: 72, h: 460, style: 'dirt' },
      { x: 526, y: 342, w: 724, h: 66, style: 'dirt' },
      { x: 1498, y: 708, w: 74, h: 498, style: 'dirt' },
      { x: 526, y: 1140, w: 1046, h: 72, style: 'dirt' },
      // Cabang selatan menuju Portal Area 2E (1200, 1290)
      { x: 1158, y: 1140, w: 84, h: 210, style: 'dirt' },
    ],
    waterRects: [
      // Sungai Berkelok Utara-Selatan (terputus aman tepat di 4 jembatan penyeberangan)
      { x: 1020, y: 0, w: 98, h: 184, collision: true },
      { x: 1012, y: 266, w: 98, h: 70, collision: true },
      { x: 966, y: 408, w: 102, h: 222, collision: true },
      { x: 896, y: 726, w: 100, h: 408, collision: true },
      { x: 896, y: 1216, w: 100, h: 134, collision: true },
      // Kolam teratai hutan timur laut (di utara Entei & barat jalur timur)
      { x: 1855, y: 125, w: 225, h: 130, collision: true },
    ],
    props: [
      // === JEMBATAN KAYU SUNGAI AREA 2A (dapat dilalui) ===
      { id: 'a2a_bridge_main', sprite: 'f4_log_bridge', x: 924, y: 632, w: 118, h: 90, sortYOffset: -80 },
      { id: 'a2a_bridge_north_top', sprite: 'f4_log_bridge', x: 1000, y: 186, w: 118, h: 78, sortYOffset: -78 },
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
      { id: 'a2a_tree_14', sprite: 'f4_oak_lush', x: 2240, y: 420, w: 108, h: 120, collisionInset: { left: 24, top: 68, right: 24, bottom: 10 } },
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
      { id: 'a2a_stone_1', sprite: 'f4_mossy_stone', x: 900, y: 274, w: 56, h: 62, collisionInset: { left: 8, top: 24, right: 8, bottom: 6 } },
      { id: 'a2a_stone_2', sprite: 'f4_rock_cluster_low', x: 1795, y: 270, w: 92, h: 80, collisionInset: { left: 12, top: 32, right: 12, bottom: 8 } },

      // === SEMAK HUTAN, PAKIS & BUNGA LIAR (berjalan nyaman) ===
      { id: 'a2a_bush_1', sprite: 'f4_flowering_bush', x: 255, y: 565, w: 54, h: 56 },
      { id: 'a2a_bush_2', sprite: 'f4_fern_bush', x: 465, y: 560, w: 46, h: 66 },
      { id: 'a2a_bush_3', sprite: 'f4_flower_bush_lg', x: 640, y: 572, w: 68, h: 52 },
      { id: 'a2a_bush_4', sprite: 'f4_bush_med_1', x: 1105, y: 495, w: 46, h: 54 },
      { id: 'a2a_bush_5', sprite: 'f4_flowering_bush', x: 1275, y: 560, w: 54, h: 56 },
      { id: 'a2a_bush_6', sprite: 'f4_fern_bush', x: 1435, y: 555, w: 46, h: 66 },
      { id: 'a2a_bush_7', sprite: 'f4_flower_bush_lg', x: 2235, y: 600, w: 68, h: 52 },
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

  // Area 2B (baru): Layout dan ubin hutan/sungai identik dengan Area 2A
  area_2b: {
    baseStyle: 'highland',
    roads: [
      { x: 48, y: 638, w: 2304, h: 82, style: 'dirt' },
      { x: 526, y: 190, w: 74, h: 460, style: 'dirt' },
      { x: 526, y: 190, w: 724, h: 70, style: 'dirt' },
      { x: 1178, y: 190, w: 72, h: 460, style: 'dirt' },
      { x: 526, y: 342, w: 724, h: 66, style: 'dirt' },
      { x: 1498, y: 708, w: 74, h: 498, style: 'dirt' },
      { x: 526, y: 1140, w: 1046, h: 72, style: 'dirt' },
      // Cabang selatan menuju Portal Area 2E (1200, 1290)
      { x: 1158, y: 1140, w: 84, h: 210, style: 'dirt' },
      { x: 2012, y: 610, w: 160, h: 35, style: 'dirt' },
    ],
    waterRects: [
      { x: 1020, y: 0, w: 98, h: 184, collision: true },
      { x: 1012, y: 266, w: 98, h: 70, collision: true },
      { x: 966, y: 408, w: 102, h: 222, collision: true },
      { x: 896, y: 726, w: 100, h: 408, collision: true },
      { x: 896, y: 1216, w: 100, h: 134, collision: true },
      { x: 1855, y: 125, w: 225, h: 130, collision: true },
    ],
    props: [
      { id: 'a2b_f_bridge_main', sprite: 'f4_log_bridge', x: 924, y: 632, w: 118, h: 90, sortYOffset: -80 },
      { id: 'a2b_f_bridge_north_top', sprite: 'f4_log_bridge', x: 1000, y: 186, w: 118, h: 78, sortYOffset: -78 },
      { id: 'a2b_f_bridge_north', sprite: 'f4_log_bridge', x: 966, y: 338, w: 116, h: 70, sortYOffset: -70 },
      { id: 'a2b_f_bridge_south', sprite: 'f4_log_bridge', x: 892, y: 1140, w: 118, h: 74, sortYOffset: -74 },
      { id: 'a2b_f_cave_nw', sprite: 'f4_big_cave_hill', x: 34, y: 38, w: 230, h: 226, collisionInset: { left: 18, top: 82, right: 18, bottom: 16 } },
      { id: 'a2b_f_cave_ne', sprite: 'f4_cave_arch_wide', x: 2125, y: 58, w: 215, h: 122, collisionInset: { left: 16, top: 34, right: 16, bottom: 10 } },
      { id: 'a2b_f_cave_sw', sprite: 'f4_mossy_cave_mid', x: 56, y: 1120, w: 158, h: 175, collisionInset: { left: 16, top: 62, right: 16, bottom: 12 } },
      { id: 'a2b_f_wall_n1', sprite: 'f4_forest_wall', x: 280, y: 26, w: 235, h: 112, collisionInset: { left: 18, top: 62, right: 18, bottom: 10 } },
      { id: 'a2b_f_wall_n2', sprite: 'f4_forest_wall', x: 640, y: 26, w: 270, h: 122, collisionInset: { left: 18, top: 68, right: 18, bottom: 10 } },
      { id: 'a2b_f_wall_n3', sprite: 'f4_forest_wall', x: 1290, y: 30, w: 275, h: 124, collisionInset: { left: 18, top: 68, right: 18, bottom: 10 } },
      { id: 'a2b_f_wall_w1', sprite: 'f4_forest_wall', x: 26, y: 765, w: 255, h: 118, collisionInset: { left: 18, top: 64, right: 18, bottom: 10 } },
      { id: 'a2b_f_wall_s1', sprite: 'f4_forest_wall', x: 1640, y: 1175, w: 270, h: 122, collisionInset: { left: 18, top: 68, right: 18, bottom: 10 } },
      { id: 'a2b_f_wall_s2', sprite: 'f4_forest_wall', x: 2020, y: 1175, w: 270, h: 122, collisionInset: { left: 18, top: 68, right: 18, bottom: 10 } },
      { id: 'a2b_f_tree_1', sprite: 'f4_pine_tall_dark', x: 68, y: 280, w: 112, h: 142, collisionInset: { left: 26, top: 84, right: 26, bottom: 10 } },
      { id: 'a2b_f_tree_2', sprite: 'f4_blossom_tree', x: 75, y: 445, w: 124, h: 126, collisionInset: { left: 26, top: 68, right: 26, bottom: 10 } },
      { id: 'a2b_f_tree_3', sprite: 'f4_oak_hero', x: 350, y: 165, w: 132, h: 142, collisionInset: { left: 28, top: 82, right: 28, bottom: 10 } },
      { id: 'a2b_f_tree_4', sprite: 'f4_pine_hero', x: 925, y: 34, w: 106, h: 158, collisionInset: { left: 24, top: 96, right: 24, bottom: 10 } },
      { id: 'a2b_f_tree_5', sprite: 'f4_tall_green_tree', x: 1135, y: 32, w: 92, h: 158, collisionInset: { left: 22, top: 96, right: 22, bottom: 10 } },
      { id: 'a2b_f_tree_6', sprite: 'f4_blossom_tree', x: 1585, y: 42, w: 124, h: 126, collisionInset: { left: 26, top: 68, right: 26, bottom: 10 } },
      { id: 'a2b_f_tree_7', sprite: 'f4_pine_wide', x: 1735, y: 36, w: 94, h: 142, collisionInset: { left: 22, top: 84, right: 22, bottom: 10 } },
      { id: 'a2b_f_tree_8', sprite: 'f4_broad_oak_tree', x: 2110, y: 205, w: 118, h: 162, collisionInset: { left: 26, top: 94, right: 26, bottom: 10 } },
      { id: 'a2b_f_tree_9', sprite: 'f4_pine_narrow', x: 2245, y: 235, w: 92, h: 145, collisionInset: { left: 22, top: 86, right: 22, bottom: 10 } },
      { id: 'a2b_f_tree_10', sprite: 'f4_dark_oak_tree', x: 1935, y: 265, w: 126, h: 132, collisionInset: { left: 26, top: 74, right: 26, bottom: 10 } },
      { id: 'a2b_f_tree_12', sprite: 'f4_pine_hero', x: 1320, y: 485, w: 102, h: 148, collisionInset: { left: 24, top: 88, right: 24, bottom: 10 } },
      { id: 'a2b_f_tree_13', sprite: 'f4_olive_slender', x: 1645, y: 480, w: 82, h: 138, collisionInset: { left: 20, top: 82, right: 20, bottom: 10 } },
      { id: 'a2b_f_tree_14', sprite: 'f4_oak_lush', x: 2245, y: 420, w: 108, h: 120, collisionInset: { left: 24, top: 68, right: 24, bottom: 10 } },
      { id: 'a2b_f_tree_15', sprite: 'f4_pine_tall_dark', x: 295, y: 740, w: 112, h: 142, collisionInset: { left: 26, top: 84, right: 26, bottom: 10 } },
      { id: 'a2b_f_tree_16', sprite: 'f4_broad_oak_tree', x: 230, y: 925, w: 118, h: 162, collisionInset: { left: 26, top: 94, right: 26, bottom: 10 } },
      { id: 'a2b_f_tree_17', sprite: 'f4_blossom_tree', x: 380, y: 1170, w: 124, h: 126, collisionInset: { left: 26, top: 68, right: 26, bottom: 10 } },
      { id: 'a2b_f_tree_18', sprite: 'f4_pine_hero', x: 645, y: 1200, w: 96, h: 135, collisionInset: { left: 22, top: 80, right: 22, bottom: 10 } },
      { id: 'a2b_f_tree_19', sprite: 'f4_oak_hero', x: 765, y: 1200, w: 118, h: 128, collisionInset: { left: 26, top: 72, right: 26, bottom: 10 } },
      { id: 'a2b_f_tree_20', sprite: 'f4_pine_wide', x: 1065, y: 1190, w: 94, h: 142, collisionInset: { left: 22, top: 84, right: 22, bottom: 10 } },
      { id: 'a2b_f_tree_21', sprite: 'f4_tall_green_tree', x: 1240, y: 1185, w: 92, h: 158, collisionInset: { left: 22, top: 96, right: 22, bottom: 10 } },
      { id: 'a2b_f_tree_22', sprite: 'f4_dark_oak_tree', x: 2180, y: 830, w: 126, h: 132, collisionInset: { left: 26, top: 74, right: 26, bottom: 10 } },
      { id: 'a2b_f_tree_23', sprite: 'f4_pine_tall_dark', x: 2230, y: 990, w: 112, h: 142, collisionInset: { left: 26, top: 84, right: 26, bottom: 10 } },
      // --- Penambahan 5x lipat pohon rimbun Area 2B ---
      { id: 'a2b_f_tree_extra_1', sprite: 'f4_pine_tall_dark', x: 195, y: 190, w: 112, h: 142, collisionInset: { left: 26, top: 84, right: 26, bottom: 10 } },
      { id: 'a2b_f_tree_extra_2', sprite: 'f4_oak_hero', x: 310, y: 220, w: 132, h: 142, collisionInset: { left: 28, top: 82, right: 28, bottom: 10 } },
      { id: 'a2b_f_tree_extra_3', sprite: 'f4_blossom_tree', x: 404, y: 200, w: 124, h: 126, collisionInset: { left: 26, top: 68, right: 26, bottom: 10 } },
      { id: 'a2b_f_tree_extra_4', sprite: 'f4_dark_oak_tree', x: 630, y: 210, w: 126, h: 132, collisionInset: { left: 26, top: 74, right: 26, bottom: 10 } },
      { id: 'a2b_f_tree_extra_5', sprite: 'f4_pine_wide', x: 800, y: 192, w: 94, h: 142, collisionInset: { left: 22, top: 84, right: 22, bottom: 10 } },
      { id: 'a2b_f_tree_extra_6', sprite: 'f4_broad_oak_tree', x: 1255, y: 274, w: 118, h: 162, collisionInset: { left: 26, top: 94, right: 26, bottom: 10 } },
      { id: 'a2b_f_tree_extra_7', sprite: 'f4_tall_green_tree', x: 1250, y: 210, w: 92, h: 158, collisionInset: { left: 22, top: 96, right: 22, bottom: 10 } },
      { id: 'a2b_f_tree_extra_8', sprite: 'f4_pine_hero', x: 1420, y: 190, w: 106, h: 158, collisionInset: { left: 24, top: 96, right: 24, bottom: 10 } },
      { id: 'a2b_f_tree_extra_9', sprite: 'f4_blossom_tree', x: 1680, y: 215, w: 124, h: 126, collisionInset: { left: 26, top: 68, right: 26, bottom: 10 } },
      { id: 'a2b_f_tree_extra_10', sprite: 'f4_oak_hero', x: 1850, y: 200, w: 132, h: 142, collisionInset: { left: 28, top: 82, right: 28, bottom: 10 } },
      { id: 'a2b_f_tree_extra_11', sprite: 'f4_pine_tall_dark', x: 195, y: 480, w: 112, h: 142, collisionInset: { left: 26, top: 84, right: 26, bottom: 10 } },
      { id: 'a2b_f_tree_extra_12', sprite: 'f4_dark_oak_tree', x: 380, y: 510, w: 126, h: 132, collisionInset: { left: 26, top: 74, right: 26, bottom: 10 } },
      { id: 'a2b_f_tree_extra_13', sprite: 'f4_broad_oak_tree', x: 620, y: 460, w: 118, h: 162, collisionInset: { left: 26, top: 94, right: 26, bottom: 10 } },
      { id: 'a2b_f_tree_extra_14', sprite: 'f4_pine_wide', x: 800, y: 480, w: 94, h: 142, collisionInset: { left: 22, top: 84, right: 22, bottom: 10 } },
      { id: 'a2b_f_tree_extra_15', sprite: 'f4_tall_green_tree', x: 1280, y: 490, w: 92, h: 158, collisionInset: { left: 22, top: 96, right: 22, bottom: 10 } },
      { id: 'a2b_f_tree_extra_16', sprite: 'f4_blossom_tree', x: 1450, y: 465, w: 124, h: 126, collisionInset: { left: 26, top: 68, right: 26, bottom: 10 } },
      { id: 'a2b_f_tree_extra_17', sprite: 'f4_oak_hero', x: 1750, y: 480, w: 132, h: 142, collisionInset: { left: 28, top: 82, right: 28, bottom: 10 } },
      { id: 'a2b_f_tree_extra_19', sprite: 'f4_pine_tall_dark', x: 180, y: 820, w: 112, h: 142, collisionInset: { left: 26, top: 84, right: 26, bottom: 10 } },
      { id: 'a2b_f_tree_extra_20', sprite: 'f4_broad_oak_tree', x: 390, y: 800, w: 118, h: 162, collisionInset: { left: 26, top: 94, right: 26, bottom: 10 } },
      { id: 'a2b_f_tree_extra_21', sprite: 'f4_dark_oak_tree', x: 620, y: 840, w: 126, h: 132, collisionInset: { left: 26, top: 74, right: 26, bottom: 10 } },
      { id: 'a2b_f_tree_extra_22', sprite: 'f4_blossom_tree', x: 790, y: 810, w: 124, h: 126, collisionInset: { left: 26, top: 68, right: 26, bottom: 10 } },
      { id: 'a2b_f_tree_extra_23', sprite: 'f4_pine_wide', x: 1270, y: 840, w: 94, h: 142, collisionInset: { left: 22, top: 84, right: 22, bottom: 10 } },
      { id: 'a2b_f_tree_extra_24', sprite: 'f4_oak_hero', x: 1345, y: 815, w: 132, h: 142, collisionInset: { left: 28, top: 82, right: 28, bottom: 10 } },
      { id: 'a2b_f_tree_extra_25', sprite: 'f4_tall_green_tree', x: 1780, y: 830, w: 92, h: 158, collisionInset: { left: 22, top: 96, right: 22, bottom: 10 } },
      { id: 'a2b_f_tree_extra_26', sprite: 'f4_pine_hero', x: 1980, y: 800, w: 106, h: 158, collisionInset: { left: 24, top: 96, right: 24, bottom: 10 } },
      { id: 'a2b_f_tree_extra_27', sprite: 'f4_dark_oak_tree', x: 180, y: 1050, w: 126, h: 132, collisionInset: { left: 26, top: 74, right: 26, bottom: 10 } },
      { id: 'a2b_f_tree_extra_28', sprite: 'f4_pine_tall_dark', x: 560, y: 985, w: 112, h: 142, collisionInset: { left: 26, top: 84, right: 26, bottom: 10 } },
      { id: 'a2b_f_tree_extra_29', sprite: 'f4_blossom_tree', x: 740, y: 995, w: 124, h: 126, collisionInset: { left: 26, top: 68, right: 26, bottom: 10 } },
      { id: 'a2b_f_tree_extra_30', sprite: 'f4_broad_oak_tree', x: 1300, y: 975, w: 118, h: 162, collisionInset: { left: 26, top: 94, right: 26, bottom: 10 } },
      { id: 'a2b_f_tree_extra_31', sprite: 'f4_oak_hero', x: 1630, y: 1020, w: 132, h: 142, collisionInset: { left: 28, top: 82, right: 28, bottom: 10 } },
      { id: 'a2b_f_tree_extra_32', sprite: 'f4_pine_hero', x: 1980, y: 1050, w: 106, h: 158, collisionInset: { left: 24, top: 96, right: 24, bottom: 10 } },
      { id: 'a2b_f_log_1', sprite: 'f4_log_moss', x: 615, y: 500, w: 118, h: 56, collisionInset: { left: 12, top: 20, right: 12, bottom: 8 } },
      { id: 'a2b_f_log_2', sprite: 'f4_log_horiz', x: 1595, y: 745, w: 132, h: 48, collisionInset: { left: 12, top: 18, right: 12, bottom: 8 } },
      { id: 'a2b_f_log_3', sprite: 'f4_log_diag', x: 315, y: 1040, w: 132, h: 54, collisionInset: { left: 14, top: 20, right: 14, bottom: 8 } },
      { id: 'a2b_f_stump_1', sprite: 'f4_stump', x: 184, y: 310, w: 64, h: 52, collisionInset: { left: 10, top: 22, right: 10, bottom: 6 } },
      { id: 'a2b_f_stump_2', sprite: 'f4_stump', x: 865, y: 510, w: 64, h: 52, collisionInset: { left: 10, top: 22, right: 10, bottom: 6 } },
      { id: 'a2b_f_stump_3', sprite: 'f4_stump', x: 1750, y: 748, w: 64, h: 52, collisionInset: { left: 10, top: 22, right: 10, bottom: 6 } },
      { id: 'a2b_f_stone_1', sprite: 'f4_mossy_stone', x: 900, y: 274, w: 56, h: 62, collisionInset: { left: 8, top: 24, right: 8, bottom: 6 } },
      { id: 'a2b_f_stone_2', sprite: 'f4_rock_cluster_low', x: 1795, y: 270, w: 92, h: 80, collisionInset: { left: 12, top: 32, right: 12, bottom: 8 } },
      { id: 'a2b_f_bush_1', sprite: 'f4_flowering_bush', x: 255, y: 565, w: 54, h: 56 },
      { id: 'a2b_f_bush_2', sprite: 'f4_fern_bush', x: 465, y: 560, w: 46, h: 66 },
      { id: 'a2b_f_bush_3', sprite: 'f4_flower_bush_lg', x: 640, y: 572, w: 68, h: 52 },
      { id: 'a2b_f_bush_4', sprite: 'f4_bush_med_1', x: 1105, y: 495, w: 46, h: 54 },
      { id: 'a2b_f_bush_5', sprite: 'f4_flowering_bush', x: 1275, y: 560, w: 54, h: 56 },
      { id: 'a2b_f_bush_6', sprite: 'f4_fern_bush', x: 1435, y: 555, w: 46, h: 66 },
      { id: 'a2b_f_bush_7', sprite: 'f4_flower_bush_lg', x: 2235, y: 600, w: 68, h: 52 },
      { id: 'a2b_f_bush_8', sprite: 'f4_bush_med_2', x: 1885, y: 580, w: 48, h: 54 },
      { id: 'a2b_f_bush_9', sprite: 'f4_flowering_bush', x: 425, y: 740, w: 54, h: 56 },
      { id: 'a2b_f_bush_10', sprite: 'f4_bush_small_1', x: 865, y: 748, w: 40, h: 32 },
      { id: 'a2b_f_bush_11', sprite: 'f4_fern_bush', x: 1055, y: 742, w: 46, h: 66 },
      { id: 'a2b_f_bush_12', sprite: 'f4_flower_bush_lg', x: 1850, y: 748, w: 68, h: 52 },
      { id: 'a2b_f_bush_13', sprite: 'f4_conifer_sapling', x: 2135, y: 745, w: 42, h: 70 },
      { id: 'a2b_f_bush_14', sprite: 'f4_flowering_bush', x: 860, y: 1015, w: 54, h: 56 },
      { id: 'a2b_f_bush_15', sprite: 'f4_fern_bush', x: 1410, y: 1065, w: 46, h: 66 },
      { id: 'a2b_f_bush_16', sprite: 'f4_flower_bush_lg', x: 1620, y: 1125, w: 68, h: 52 },
    ],
  },

  // Area 2C (baru): Layout & ubin Dataran Tinggi Volkanik (sama dengan Area 2D) dengan jalan lurus menuju Portal Timur (2320, 678)
  area_2c: {
    baseStyle: 'highland',
    roads: [
      { x: 48, y: 640, w: 2304, h: 78, style: 'dirt' },
      { x: 740, y: 185, w: 74, h: 485, style: 'dirt' },
      { x: 740, y: 325, w: 505, h: 68, style: 'dirt' },
      { x: 1445, y: 640, w: 78, h: 495, style: 'dirt' },
      { x: 1030, y: 1065, w: 1120, h: 74, style: 'dirt' },
      // Cabang selatan di tepi timur sungai menuju Portal Area 2E (1200, 1290)
      { x: 1192, y: 1065, w: 84, h: 285, style: 'dirt' },
      { x: 2070, y: 490, w: 78, h: 649, style: 'dirt' },
    ],
    waterRects: [
      { x: 1126, y: 0, w: 98, h: 320, collision: true },
      { x: 1114, y: 396, w: 98, h: 236, collision: true },
      { x: 1098, y: 726, w: 98, h: 336, collision: true },
      { x: 1092, y: 1144, w: 90, h: 206, collision: true },
    ],
    props: [
      { id: 'a2c_bridge_main', sprite: 'f4_log_bridge', x: 1090, y: 634, w: 116, h: 88, sortYOffset: -80 },
      { id: 'a2c_bridge_north', sprite: 'f4_log_bridge', x: 1116, y: 324, w: 114, h: 70, sortYOffset: -70 },
      { id: 'a2c_bridge_south', sprite: 'f4_log_bridge', x: 1102, y: 1065, w: 116, h: 74, sortYOffset: -74 },
      { id: 'a2c_hill_nw', sprite: 'f4_big_cave_hill', x: 40, y: 38, w: 262, h: 256, collisionInset: { left: 18, top: 94, right: 18, bottom: 16 } },
      { id: 'a2c_stairs_n', sprite: 'f4_hill_stairs_top', x: 722, y: 48, w: 108, h: 126, collisionInset: { left: 10, top: 20, right: 10, bottom: 8 } },
      { id: 'a2c_hill_n_mid', sprite: 'f4_mossy_cave_mid', x: 865, y: 42, w: 152, h: 168, collisionInset: { left: 16, top: 64, right: 16, bottom: 12 } },
      { id: 'a2c_hill_sw', sprite: 'f4_big_cave_hill', x: 96, y: 935, w: 260, h: 255, collisionInset: { left: 18, top: 94, right: 18, bottom: 16 } },
      { id: 'a2c_cave_sc', sprite: 'f4_cave_arch_wide', x: 1245, y: 785, w: 192, h: 108, collisionInset: { left: 16, top: 34, right: 16, bottom: 10 } },
      { id: 'a2c_stairs_e', sprite: 'f4_hill_stairs_bot', x: 2054, y: 405, w: 110, h: 110, sortYOffset: -70 },
      { id: 'a2c_hill_se', sprite: 'f4_mossy_cave_mid', x: 2175, y: 735, w: 164, h: 182, collisionInset: { left: 16, top: 66, right: 16, bottom: 12 } },
      { id: 'a2c_rock_v1', sprite: 'f4_rock_pyramid', x: 1758, y: 245, w: 124, h: 140, collisionInset: { left: 14, top: 56, right: 14, bottom: 10 } },
      { id: 'a2c_rock_v2', sprite: 'f4_rock_spire_1', x: 1815, y: 95, w: 82, h: 148, collisionInset: { left: 14, top: 68, right: 14, bottom: 10 } },
      { id: 'a2c_rock_v3', sprite: 'f4_rock_spire_2', x: 2245, y: 120, w: 106, h: 138, collisionInset: { left: 14, top: 58, right: 14, bottom: 10 } },
      { id: 'a2c_rock_v4', sprite: 'f4_rock_pyramid', x: 2230, y: 310, w: 124, h: 140, collisionInset: { left: 14, top: 56, right: 14, bottom: 10 } },
      { id: 'a2c_rock_v5', sprite: 'f4_rock_cluster_low', x: 1835, y: 410, w: 112, h: 98, collisionInset: { left: 12, top: 34, right: 12, bottom: 8 } },
      { id: 'a2c_rock_v6', sprite: 'f4_boulder', x: 1965, y: 412, w: 68, h: 72, collisionInset: { left: 10, top: 26, right: 10, bottom: 8 } },
      { id: 'a2c_rock_v7', sprite: 'f4_mossy_stone', x: 2178, y: 445, w: 64, h: 70, collisionInset: { left: 10, top: 24, right: 10, bottom: 8 } },
      { id: 'a2c_rock_w1', sprite: 'f4_rock_spire_2', x: 64, y: 345, w: 98, h: 128, collisionInset: { left: 14, top: 52, right: 14, bottom: 10 } },
      { id: 'a2c_rock_w2', sprite: 'f4_rock_cluster_low', x: 175, y: 415, w: 106, h: 92, collisionInset: { left: 12, top: 32, right: 12, bottom: 8 } },
      { id: 'a2c_rock_w3', sprite: 'f4_rock_spire_1', x: 395, y: 760, w: 78, h: 138, collisionInset: { left: 12, top: 64, right: 12, bottom: 10 } },
      { id: 'a2c_rock_w4', sprite: 'f4_boulder', x: 505, y: 815, w: 66, h: 70, collisionInset: { left: 10, top: 26, right: 10, bottom: 8 } },
      { id: 'a2c_rock_c1', sprite: 'f4_rock_pyramid', x: 1020, y: 205, w: 102, h: 118, collisionInset: { left: 12, top: 46, right: 12, bottom: 8 } },
      { id: 'a2c_rock_c2', sprite: 'f4_mossy_stone', x: 1025, y: 455, w: 62, h: 68, collisionInset: { left: 10, top: 24, right: 10, bottom: 8 } },
      { id: 'a2c_rock_s1', sprite: 'f4_rock_spire_2', x: 620, y: 1125, w: 98, h: 128, collisionInset: { left: 14, top: 52, right: 14, bottom: 10 } },
      { id: 'a2c_rock_s2', sprite: 'f4_rock_cluster_low', x: 750, y: 1180, w: 106, h: 92, collisionInset: { left: 12, top: 32, right: 12, bottom: 8 } },
      { id: 'a2c_rock_s3', sprite: 'f4_rock_pyramid', x: 1320, y: 1165, w: 114, h: 130, collisionInset: { left: 14, top: 52, right: 14, bottom: 10 } },
      { id: 'a2c_rock_se1', sprite: 'f4_rock_spire_1', x: 2210, y: 970, w: 80, h: 142, collisionInset: { left: 14, top: 64, right: 14, bottom: 10 } },
      { id: 'a2c_rock_se2', sprite: 'f4_boulder', x: 2195, y: 1150, w: 68, h: 72, collisionInset: { left: 10, top: 26, right: 10, bottom: 8 } },
      { id: 'a2c_wall_n1', sprite: 'f4_forest_wall', x: 350, y: 28, w: 280, h: 126, collisionInset: { left: 18, top: 70, right: 18, bottom: 10 } },
      { id: 'a2c_wall_n2', sprite: 'f4_forest_wall', x: 1310, y: 30, w: 280, h: 126, collisionInset: { left: 18, top: 70, right: 18, bottom: 10 } },
      { id: 'a2c_wall_s1', sprite: 'f4_forest_wall', x: 1540, y: 1175, w: 270, h: 122, collisionInset: { left: 18, top: 68, right: 18, bottom: 10 } },
      { id: 'a2c_wall_s2', sprite: 'f4_forest_wall', x: 1840, y: 1175, w: 270, h: 122, collisionInset: { left: 18, top: 68, right: 18, bottom: 10 } },
      { id: 'a2c_tree_1', sprite: 'f4_pine_tall_dark', x: 64, y: 475, w: 108, h: 138, collisionInset: { left: 26, top: 82, right: 26, bottom: 10 } },
      { id: 'a2c_tree_2', sprite: 'f4_pine_hero', x: 365, y: 505, w: 96, h: 132, collisionInset: { left: 22, top: 78, right: 22, bottom: 10 } },
      { id: 'a2c_tree_3', sprite: 'f4_oak_hero', x: 540, y: 500, w: 118, h: 126, collisionInset: { left: 26, top: 70, right: 26, bottom: 10 } },
      { id: 'a2c_tree_4', sprite: 'f4_pine_wide', x: 1020, y: 50, w: 94, h: 140, collisionInset: { left: 22, top: 82, right: 22, bottom: 10 } },
      { id: 'a2c_tree_5', sprite: 'f4_tall_green_tree', x: 1625, y: 40, w: 92, h: 156, collisionInset: { left: 22, top: 96, right: 22, bottom: 10 } },
      { id: 'a2c_tree_6', sprite: 'f4_pine_narrow', x: 1255, y: 470, w: 88, h: 138, collisionInset: { left: 22, top: 82, right: 22, bottom: 10 } },
      // Digeser sedikit ke utara agar jalan tanah menuju Portal Timur Area 2D (2320, 678) bebas hambatan
      { id: 'a2c_tree_7', sprite: 'f4_blossom_tree', x: 2225, y: 488, w: 124, h: 126, collisionInset: { left: 26, top: 68, right: 26, bottom: 10 } },
      { id: 'a2c_tree_8', sprite: 'f4_pine_tall_dark', x: 235, y: 745, w: 112, h: 142, collisionInset: { left: 26, top: 84, right: 26, bottom: 10 } },
      { id: 'a2c_tree_9', sprite: 'f4_broad_oak_tree', x: 435, y: 1055, w: 118, h: 162, collisionInset: { left: 26, top: 94, right: 26, bottom: 10 } },
      { id: 'a2c_tree_10', sprite: 'f4_dark_oak_tree', x: 1280, y: 920, w: 122, h: 128, collisionInset: { left: 26, top: 72, right: 26, bottom: 10 } },
      // --- Penambahan 5x lipat pohon rimbun Area 2C ---
      { id: 'a2c_tree_extra_1', sprite: 'f4_pine_tall_dark', x: 180, y: 190, w: 112, h: 142, collisionInset: { left: 26, top: 84, right: 26, bottom: 10 } },
      { id: 'a2c_tree_extra_2', sprite: 'f4_oak_hero', x: 320, y: 210, w: 132, h: 142, collisionInset: { left: 28, top: 82, right: 28, bottom: 10 } },
      { id: 'a2c_tree_extra_3', sprite: 'f4_blossom_tree', x: 450, y: 190, w: 124, h: 126, collisionInset: { left: 26, top: 68, right: 26, bottom: 10 } },
      { id: 'a2c_tree_extra_4', sprite: 'f4_dark_oak_tree', x: 610, y: 200, w: 126, h: 132, collisionInset: { left: 26, top: 74, right: 26, bottom: 10 } },
      { id: 'a2c_tree_extra_5', sprite: 'f4_pine_wide', x: 825, y: 178, w: 94, h: 142, collisionInset: { left: 22, top: 84, right: 22, bottom: 10 } },
      { id: 'a2c_tree_extra_6', sprite: 'f4_broad_oak_tree', x: 965, y: 162, w: 118, h: 162, collisionInset: { left: 26, top: 94, right: 26, bottom: 10 } },
      { id: 'a2c_tree_extra_7', sprite: 'f4_tall_green_tree', x: 1270, y: 200, w: 92, h: 158, collisionInset: { left: 22, top: 96, right: 22, bottom: 10 } },
      { id: 'a2c_tree_extra_8', sprite: 'f4_pine_hero', x: 1450, y: 190, w: 106, h: 158, collisionInset: { left: 24, top: 96, right: 24, bottom: 10 } },
      { id: 'a2c_tree_extra_9', sprite: 'f4_blossom_tree', x: 1660, y: 210, w: 124, h: 126, collisionInset: { left: 26, top: 68, right: 26, bottom: 10 } },
      { id: 'a2c_tree_extra_10', sprite: 'f4_oak_hero', x: 1880, y: 190, w: 132, h: 142, collisionInset: { left: 28, top: 82, right: 28, bottom: 10 } },
      { id: 'a2c_tree_extra_11', sprite: 'f4_pine_tall_dark', x: 190, y: 490, w: 112, h: 142, collisionInset: { left: 26, top: 84, right: 26, bottom: 10 } },
      { id: 'a2c_tree_extra_12', sprite: 'f4_dark_oak_tree', x: 370, y: 500, w: 126, h: 132, collisionInset: { left: 26, top: 74, right: 26, bottom: 10 } },
      { id: 'a2c_tree_extra_13', sprite: 'f4_broad_oak_tree', x: 630, y: 450, w: 118, h: 162, collisionInset: { left: 26, top: 94, right: 26, bottom: 10 } },
      { id: 'a2c_tree_extra_14', sprite: 'f4_pine_wide', x: 810, y: 470, w: 94, h: 142, collisionInset: { left: 22, top: 84, right: 22, bottom: 10 } },
      { id: 'a2c_tree_extra_15', sprite: 'f4_tall_green_tree', x: 1290, y: 480, w: 92, h: 158, collisionInset: { left: 22, top: 96, right: 22, bottom: 10 } },
      { id: 'a2c_tree_extra_16', sprite: 'f4_blossom_tree', x: 1470, y: 460, w: 124, h: 126, collisionInset: { left: 26, top: 68, right: 26, bottom: 10 } },
      { id: 'a2c_tree_extra_17', sprite: 'f4_oak_hero', x: 1730, y: 470, w: 132, h: 142, collisionInset: { left: 28, top: 82, right: 28, bottom: 10 } },
      { id: 'a2c_tree_extra_18', sprite: 'f4_pine_hero', x: 1960, y: 480, w: 106, h: 158, collisionInset: { left: 24, top: 96, right: 24, bottom: 10 } },
      { id: 'a2c_tree_extra_19', sprite: 'f4_pine_tall_dark', x: 170, y: 830, w: 112, h: 142, collisionInset: { left: 26, top: 84, right: 26, bottom: 10 } },
      { id: 'a2c_tree_extra_20', sprite: 'f4_broad_oak_tree', x: 380, y: 810, w: 118, h: 162, collisionInset: { left: 26, top: 94, right: 26, bottom: 10 } },
      { id: 'a2c_tree_extra_21', sprite: 'f4_dark_oak_tree', x: 610, y: 830, w: 126, h: 132, collisionInset: { left: 26, top: 74, right: 26, bottom: 10 } },
      { id: 'a2c_tree_extra_22', sprite: 'f4_blossom_tree', x: 800, y: 800, w: 124, h: 126, collisionInset: { left: 26, top: 68, right: 26, bottom: 10 } },
      { id: 'a2c_tree_extra_23', sprite: 'f4_pine_wide', x: 1260, y: 830, w: 94, h: 142, collisionInset: { left: 22, top: 84, right: 22, bottom: 10 } },
      { id: 'a2c_tree_extra_24', sprite: 'f4_oak_hero', x: 1555, y: 810, w: 132, h: 142, collisionInset: { left: 28, top: 82, right: 28, bottom: 10 } },
      { id: 'a2c_tree_extra_25', sprite: 'f4_tall_green_tree', x: 1760, y: 820, w: 92, h: 158, collisionInset: { left: 22, top: 96, right: 22, bottom: 10 } },
      { id: 'a2c_tree_extra_26', sprite: 'f4_pine_hero', x: 1960, y: 790, w: 106, h: 158, collisionInset: { left: 24, top: 96, right: 24, bottom: 10 } },
      { id: 'a2c_tree_extra_27', sprite: 'f4_dark_oak_tree', x: 170, y: 1060, w: 126, h: 132, collisionInset: { left: 26, top: 74, right: 26, bottom: 10 } },
      { id: 'a2c_tree_extra_28', sprite: 'f4_pine_tall_dark', x: 590, y: 1050, w: 112, h: 142, collisionInset: { left: 26, top: 84, right: 26, bottom: 10 } },
      { id: 'a2c_tree_extra_29', sprite: 'f4_blossom_tree', x: 770, y: 1030, w: 124, h: 126, collisionInset: { left: 26, top: 68, right: 26, bottom: 10 } },
      { id: 'a2c_tree_extra_30', sprite: 'f4_broad_oak_tree', x: 1295, y: 892, w: 118, h: 162, collisionInset: { left: 26, top: 94, right: 26, bottom: 10 } },
      { id: 'a2c_tree_extra_31', sprite: 'f4_oak_hero', x: 1545, y: 910, w: 132, h: 142, collisionInset: { left: 28, top: 82, right: 28, bottom: 10 } },
      { id: 'a2c_tree_extra_32', sprite: 'f4_pine_hero', x: 1960, y: 1040, w: 106, h: 158, collisionInset: { left: 24, top: 96, right: 24, bottom: 10 } },
      { id: 'a2c_log_1', sprite: 'f4_log_moss', x: 865, y: 495, w: 118, h: 56, collisionInset: { left: 12, top: 20, right: 12, bottom: 8 } },
      { id: 'a2c_log_2', sprite: 'f4_log_diag', x: 1630, y: 545, w: 128, h: 54, collisionInset: { left: 14, top: 20, right: 14, bottom: 8 } },
      { id: 'a2c_stump_1', sprite: 'f4_stump', x: 965, y: 1175, w: 62, h: 50, collisionInset: { left: 10, top: 22, right: 10, bottom: 6 } },
      { id: 'a2c_bush_1', sprite: 'f4_fern_bush', x: 270, y: 575, w: 46, h: 66 },
      { id: 'a2c_bush_2', sprite: 'f4_flower_bush_lg', x: 645, y: 575, w: 68, h: 52 },
      { id: 'a2c_bush_3', sprite: 'f4_flowering_bush', x: 880, y: 575, w: 54, h: 56 },
      { id: 'a2c_bush_4', sprite: 'f4_fern_bush', x: 1030, y: 575, w: 46, h: 66 },
      { id: 'a2c_bush_5', sprite: 'f4_bush_med_1', x: 1255, y: 635, w: 44, h: 54 },
      { id: 'a2c_bush_6', sprite: 'f4_flower_bush_lg', x: 1555, y: 575, w: 68, h: 52 },
      { id: 'a2c_bush_7', sprite: 'f4_conifer_sapling', x: 1995, y: 535, w: 42, h: 70 },
      { id: 'a2c_bush_8', sprite: 'f4_flowering_bush', x: 1255, y: 1005, w: 54, h: 56 },
      { id: 'a2c_bush_9', sprite: 'f4_fern_bush', x: 1995, y: 1005, w: 46, h: 66 },
    ],
  },

  // Area 2D (eks Area 2B): Dataran Tinggi Volkanik
  area_2d: {
    baseStyle: 'highland',
    roads: [
      // Jalur Tanah Utama Dataran Tinggi: Portal 2C (75, 678) -> Jembatan Sungai -> Belok Selatan -> Menuju Kaki Gunung Api Timur
      { x: 48, y: 640, w: 1475, h: 78, style: 'dirt' },
      { x: 740, y: 185, w: 74, h: 485, style: 'dirt' },
      { x: 740, y: 325, w: 505, h: 68, style: 'dirt' },
      { x: 1445, y: 640, w: 78, h: 495, style: 'dirt' },
      { x: 1030, y: 1065, w: 1120, h: 74, style: 'dirt' },
      { x: 2070, y: 490, w: 78, h: 649, style: 'dirt' },
      { x: 1810, y: 1035, w: 160, h: 35, style: 'dirt' },
    ],
    waterRects: [
      // Sungai Dataran Tinggi Utara-Selatan di Lembah Tengah (terputus aman tepat di 3 jembatan)
      { x: 1126, y: 0, w: 98, h: 320, collision: true },
      { x: 1114, y: 396, w: 98, h: 236, collision: true },
      { x: 1098, y: 726, w: 98, h: 336, collision: true },
      { x: 1092, y: 1144, w: 98, h: 206, collision: true },
    ],
    props: [
      // === JEMBATAN KAYU SUNGAI AREA 2D (dapat dilalui) ===
      { id: 'a2d_bridge_main', sprite: 'f4_log_bridge', x: 1090, y: 634, w: 116, h: 88, sortYOffset: -80 },
      { id: 'a2d_bridge_north', sprite: 'f4_log_bridge', x: 1116, y: 324, w: 114, h: 70, sortYOffset: -70 },
      { id: 'a2d_bridge_south', sprite: 'f4_log_bridge', x: 1102, y: 1065, w: 116, h: 74, sortYOffset: -74 },

      // === BUKIT BESAR, GUA & TANGGA TEBING DATARAN TINGGI (TILESET-4) ===
      { id: 'a2d_hill_nw', sprite: 'f4_big_cave_hill', x: 40, y: 38, w: 262, h: 256, collisionInset: { left: 18, top: 94, right: 18, bottom: 16 } },
      { id: 'a2d_stairs_n', sprite: 'f4_hill_stairs_top', x: 722, y: 48, w: 108, h: 126, collisionInset: { left: 10, top: 20, right: 10, bottom: 8 } },
      { id: 'a2d_hill_n_mid', sprite: 'f4_mossy_cave_mid', x: 865, y: 42, w: 152, h: 168, collisionInset: { left: 16, top: 64, right: 16, bottom: 12 } },
      { id: 'a2d_hill_sw', sprite: 'f4_big_cave_hill', x: 96, y: 935, w: 260, h: 255, collisionInset: { left: 18, top: 94, right: 18, bottom: 16 } },
      { id: 'a2d_cave_sc', sprite: 'f4_cave_arch_wide', x: 1245, y: 785, w: 192, h: 108, collisionInset: { left: 16, top: 34, right: 16, bottom: 10 } },
      { id: 'a2d_stairs_e', sprite: 'f4_hill_stairs_bot', x: 2054, y: 405, w: 110, h: 110, sortYOffset: -70 },
      { id: 'a2d_hill_se', sprite: 'f4_mossy_cave_mid', x: 2175, y: 735, w: 164, h: 182, collisionInset: { left: 16, top: 66, right: 16, bottom: 12 } },

      // === BEBATUAN LIAR PEGUNUNGAN & KAKI GUNUNG API (TILESET-4) ===
      { id: 'a2d_rock_v1', sprite: 'f4_rock_pyramid', x: 1758, y: 245, w: 124, h: 140, collisionInset: { left: 14, top: 56, right: 14, bottom: 10 } },
      { id: 'a2d_rock_v2', sprite: 'f4_rock_spire_1', x: 1815, y: 95, w: 82, h: 148, collisionInset: { left: 14, top: 68, right: 14, bottom: 10 } },
      { id: 'a2d_rock_v3', sprite: 'f4_rock_spire_2', x: 2245, y: 120, w: 106, h: 138, collisionInset: { left: 14, top: 58, right: 14, bottom: 10 } },
      { id: 'a2d_rock_v4', sprite: 'f4_rock_pyramid', x: 2230, y: 310, w: 124, h: 140, collisionInset: { left: 14, top: 56, right: 14, bottom: 10 } },
      { id: 'a2d_rock_v5', sprite: 'f4_rock_cluster_low', x: 1835, y: 410, w: 112, h: 98, collisionInset: { left: 12, top: 34, right: 12, bottom: 8 } },
      { id: 'a2d_rock_v6', sprite: 'f4_boulder', x: 1965, y: 412, w: 68, h: 72, collisionInset: { left: 10, top: 26, right: 10, bottom: 8 } },
      { id: 'a2d_rock_v7', sprite: 'f4_mossy_stone', x: 2178, y: 445, w: 64, h: 70, collisionInset: { left: 10, top: 24, right: 10, bottom: 8 } },
      { id: 'a2d_rock_w1', sprite: 'f4_rock_spire_2', x: 64, y: 345, w: 98, h: 128, collisionInset: { left: 14, top: 52, right: 14, bottom: 10 } },
      { id: 'a2d_rock_w2', sprite: 'f4_rock_cluster_low', x: 175, y: 415, w: 106, h: 92, collisionInset: { left: 12, top: 32, right: 12, bottom: 8 } },
      { id: 'a2d_rock_w3', sprite: 'f4_rock_spire_1', x: 395, y: 760, w: 78, h: 138, collisionInset: { left: 12, top: 64, right: 12, bottom: 10 } },
      { id: 'a2d_rock_w4', sprite: 'f4_boulder', x: 505, y: 815, w: 66, h: 70, collisionInset: { left: 10, top: 26, right: 10, bottom: 8 } },
      { id: 'a2d_rock_c1', sprite: 'f4_rock_pyramid', x: 1020, y: 205, w: 102, h: 118, collisionInset: { left: 12, top: 46, right: 12, bottom: 8 } },
      { id: 'a2d_rock_c2', sprite: 'f4_mossy_stone', x: 1025, y: 455, w: 62, h: 68, collisionInset: { left: 10, top: 24, right: 10, bottom: 8 } },
      { id: 'a2d_rock_s1', sprite: 'f4_rock_spire_2', x: 620, y: 1125, w: 98, h: 128, collisionInset: { left: 14, top: 52, right: 14, bottom: 10 } },
      { id: 'a2d_rock_s2', sprite: 'f4_rock_cluster_low', x: 750, y: 1180, w: 106, h: 92, collisionInset: { left: 12, top: 32, right: 12, bottom: 8 } },
      { id: 'a2d_rock_s3', sprite: 'f4_rock_pyramid', x: 1320, y: 1165, w: 114, h: 130, collisionInset: { left: 14, top: 52, right: 14, bottom: 10 } },
      { id: 'a2d_rock_se1', sprite: 'f4_rock_spire_1', x: 2210, y: 970, w: 80, h: 142, collisionInset: { left: 14, top: 64, right: 14, bottom: 10 } },
      { id: 'a2d_rock_se2', sprite: 'f4_boulder', x: 2195, y: 1150, w: 68, h: 72, collisionInset: { left: 10, top: 26, right: 10, bottom: 8 } },

      // === HUTAN PINUS & POHON PEGUNUNGAN AREA 2D (TILESET-4) ===
      { id: 'a2d_wall_n1', sprite: 'f4_forest_wall', x: 350, y: 28, w: 280, h: 126, collisionInset: { left: 18, top: 70, right: 18, bottom: 10 } },
      { id: 'a2d_wall_n2', sprite: 'f4_forest_wall', x: 1310, y: 30, w: 280, h: 126, collisionInset: { left: 18, top: 70, right: 18, bottom: 10 } },
      { id: 'a2d_wall_s1', sprite: 'f4_forest_wall', x: 1540, y: 1175, w: 270, h: 122, collisionInset: { left: 18, top: 68, right: 18, bottom: 10 } },
      { id: 'a2d_wall_s2', sprite: 'f4_forest_wall', x: 1840, y: 1175, w: 270, h: 122, collisionInset: { left: 18, top: 68, right: 18, bottom: 10 } },
      { id: 'a2d_tree_1', sprite: 'f4_pine_tall_dark', x: 64, y: 475, w: 108, h: 138, collisionInset: { left: 26, top: 82, right: 26, bottom: 10 } },
      { id: 'a2d_tree_2', sprite: 'f4_pine_hero', x: 365, y: 505, w: 96, h: 132, collisionInset: { left: 22, top: 78, right: 22, bottom: 10 } },
      { id: 'a2d_tree_3', sprite: 'f4_oak_hero', x: 540, y: 500, w: 118, h: 126, collisionInset: { left: 26, top: 70, right: 26, bottom: 10 } },
      { id: 'a2d_tree_4', sprite: 'f4_pine_wide', x: 1020, y: 50, w: 94, h: 140, collisionInset: { left: 22, top: 82, right: 22, bottom: 10 } },
      { id: 'a2d_tree_5', sprite: 'f4_tall_green_tree', x: 1625, y: 40, w: 92, h: 156, collisionInset: { left: 22, top: 96, right: 22, bottom: 10 } },
      { id: 'a2d_tree_6', sprite: 'f4_pine_narrow', x: 1255, y: 470, w: 88, h: 138, collisionInset: { left: 22, top: 82, right: 22, bottom: 10 } },
      { id: 'a2d_tree_7', sprite: 'f4_blossom_tree', x: 2225, y: 535, w: 124, h: 126, collisionInset: { left: 26, top: 68, right: 26, bottom: 10 } },
      { id: 'a2d_tree_8', sprite: 'f4_pine_tall_dark', x: 235, y: 745, w: 112, h: 142, collisionInset: { left: 26, top: 84, right: 26, bottom: 10 } },
      { id: 'a2d_tree_9', sprite: 'f4_broad_oak_tree', x: 435, y: 1055, w: 118, h: 162, collisionInset: { left: 26, top: 94, right: 26, bottom: 10 } },
      { id: 'a2d_tree_10', sprite: 'f4_dark_oak_tree', x: 1280, y: 920, w: 122, h: 128, collisionInset: { left: 26, top: 72, right: 26, bottom: 10 } },

      // === BATANG KAYU TUMBANG, TUNGGUL, & SEMAK DATARAN TINGGI ===
      { id: 'a2d_log_1', sprite: 'f4_log_moss', x: 865, y: 495, w: 118, h: 56, collisionInset: { left: 12, top: 20, right: 12, bottom: 8 } },
      { id: 'a2d_log_2', sprite: 'f4_log_diag', x: 1630, y: 545, w: 128, h: 54, collisionInset: { left: 14, top: 20, right: 14, bottom: 8 } },
      { id: 'a2d_stump_1', sprite: 'f4_stump', x: 965, y: 1175, w: 62, h: 50, collisionInset: { left: 10, top: 22, right: 10, bottom: 6 } },
      { id: 'a2d_bush_1', sprite: 'f4_fern_bush', x: 270, y: 575, w: 46, h: 66 },
      { id: 'a2d_bush_2', sprite: 'f4_flower_bush_lg', x: 645, y: 575, w: 68, h: 52 },
      { id: 'a2d_bush_3', sprite: 'f4_flowering_bush', x: 880, y: 575, w: 54, h: 56 },
      { id: 'a2d_bush_4', sprite: 'f4_fern_bush', x: 1030, y: 575, w: 46, h: 66 },
      { id: 'a2d_bush_5', sprite: 'f4_bush_med_1', x: 1255, y: 635, w: 44, h: 54 },
      { id: 'a2d_bush_6', sprite: 'f4_flower_bush_lg', x: 1555, y: 575, w: 68, h: 52 },
      { id: 'a2d_bush_7', sprite: 'f4_conifer_sapling', x: 1995, y: 535, w: 42, h: 70 },
      { id: 'a2d_bush_8', sprite: 'f4_flowering_bush', x: 1255, y: 1005, w: 54, h: 56 },
      { id: 'a2d_bush_9', sprite: 'f4_fern_bush', x: 2012, y: 725, w: 46, h: 66 },
    ],
  },

  area_3a: {
    baseStyle: 'coast',
    roads: [
      { x: 1092, y: 36, w: 202, h: 725, style: 'asphalt' },
      { x: 650, y: 583, w: 1714, h: 178, style: 'asphalt' },
      // Jalur batu-pasir penghubung Barat menuju Portal Area 3D (75, 672)
      { x: 36, y: 618, w: 660, h: 108, style: 'stone' },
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
      // === TEBING BATU PESISIR BARAT (TERBUKA KE AREA 3D DI y = 522..786) ===
      {
        id: 'a3_cliff_nw',
        sprite: 'beach_cliff_west',
        x: 0,
        y: 36,
        w: 138,
        h: 486,
        sortYOffset: -220,
        collisionInset: { left: 0, top: 0, right: 20, bottom: 16 },
      },
      {
        id: 'a3_cliff_sw',
        sprite: 'beach_cliff_west',
        x: 0,
        y: 786,
        w: 138,
        h: 248,
        sortYOffset: -220,
        collisionInset: { left: 0, top: 0, right: 20, bottom: 16 },
      },
      // === PROPI PANTAI BARAT DAYA (tileset-5) ===
      {
        id: 'a3_resort_1',
        sprite: 'beach_resort_set_1',
        x: 235,
        y: 448,
        w: 136,
        h: 124,
        sortYOffset: -10,
        collisionInset: { left: 28, top: 32, right: 28, bottom: 26 },
      },
      {
        id: 'a3_resort_2',
        sprite: 'beach_resort_set_2',
        x: 235,
        y: 780,
        w: 196,
        h: 118,
        sortYOffset: -10,
        collisionInset: { left: 54, top: 36, right: 54, bottom: 44 },
      },
      {
        id: 'a3_crab_shells',
        sprite: 'beach_crab_shells',
        x: 315,
        y: 890,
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
      { x: 0, y: 598, w: 1142, h: 148, style: 'asphalt' },
      // Apron simpang tanggul utara ke jalan utama & jembatan timur
      { x: 1142, y: 598, w: 114, h: 24, style: 'asphalt' },
      // Tanggul & jalan pesisir Utara menuju Portal Area 2E (1200, 60)
      { x: 1144, y: 20, w: 112, h: 610, style: 'asphalt' },
      // Jembatan papan kayu menuju Pulau Timur
      { x: 1112, y: 622, w: 472, h: 100, style: 'stone' },
      // Jalur papan kayu menuju Dermaga Kapal Area 3C (board: 974, 1196)
      { x: 922, y: 746, w: 90, h: 509, style: 'stone' },
    ],
    waterRects: [
      // Samudera Utara & Sekitar Tanggul Utara (menyisakan daratan tanggul aman x = 1100..1292 untuk Portal 2E di 1200, 60)
      { x: 1292, y: 0, w: 1108, h: 620, collision: true },
      // Samudera Selatan & Semenanjung Pasir Selatan
      { x: 1155, y: 724, w: 390, h: 205, collision: true },
      { x: 1255, y: 929, w: 290, h: 165, collision: true },
      { x: 1185, y: 1094, w: 360, h: 256, collision: true },
      // Teluk Dermaga Selatan Area 3B (mengapit dermaga kayu x = 922..1012, y = 1075..1255 & kapal di x = 1026..1262)
      { x: 856, y: 1205, w: 66, h: 145, collision: true },
      { x: 856, y: 1255, w: 330, h: 95, collision: true },
      { x: 1012, y: 1142, w: 173, h: 208, collision: true },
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
      { id: 'a3b_lamp_n1', sprite: 'city_lamp', x: 310, y: 442, w: 20, h: 82 },
      { id: 'a3b_lamp_n2', sprite: 'city_lamp', x: 560, y: 442, w: 20, h: 82 },
      { id: 'a3b_lamp_n3', sprite: 'city_lamp', x: 810, y: 442, w: 20, h: 82 },
      { id: 'a3b_lamp_n4', sprite: 'city_lamp', x: 1020, y: 442, w: 20, h: 82 },
      { id: 'a3b_lamp_s1', sprite: 'city_lamp', x: 310, y: 772, w: 20, h: 82 },
      { id: 'a3b_lamp_s2', sprite: 'city_lamp', x: 560, y: 772, w: 20, h: 82 },
      { id: 'a3b_lamp_s3', sprite: 'city_lamp', x: 810, y: 772, w: 20, h: 82 },
      { id: 'a3b_lamp_s4', sprite: 'city_lamp', x: 1020, y: 772, w: 20, h: 82 },
      { id: 'a3b_lamp_dock_w', sprite: 'city_lamp', x: 904, y: 1025, w: 20, h: 82 },
      { id: 'a3b_lamp_dock_e', sprite: 'city_lamp', x: 1012, y: 1025, w: 20, h: 82 },
      { id: 'a3b_lamp_causeway_w1', sprite: 'city_lamp', x: 1122, y: 190, w: 20, h: 82 },
      { id: 'a3b_lamp_causeway_e1', sprite: 'city_lamp', x: 1258, y: 190, w: 20, h: 82 },
      { id: 'a3b_lamp_causeway_w2', sprite: 'city_lamp', x: 1122, y: 420, w: 20, h: 82 },
      { id: 'a3b_lamp_causeway_e2', sprite: 'city_lamp', x: 1258, y: 420, w: 20, h: 82 },
      { id: 'a3b_bench_n1', sprite: 'city_bench_front', x: 425, y: 590, w: 62, h: 32 },
      { id: 'a3b_bench_n2', sprite: 'city_bench_front', x: 685, y: 590, w: 62, h: 32 },
      { id: 'a3b_bench_n3', sprite: 'city_bench_front', x: 915, y: 590, w: 62, h: 32 },
      { id: 'a3b_bench_s2', sprite: 'city_bench_front', x: 685, y: 722, w: 62, h: 32 },
      { id: 'a3b_bench_s3', sprite: 'city_bench_front', x: 838, y: 722, w: 62, h: 32 },
      // === DEKORASI PANTAI, ALANG-ALANG & PULAU TIMUR (tileset-5) ===
      { id: 'a3b_reeds_nw', sprite: 'beach_reeds_patch', x: 940, y: 88, w: 140, h: 112, sortYOffset: -40 },
      { id: 'a3b_reeds_sw', sprite: 'beach_reeds_patch', x: 685, y: 1155, w: 140, h: 112, sortYOffset: -40 },
      { id: 'a3b_shells_s', sprite: 'beach_crab_shells', x: 825, y: 1015, w: 88, h: 76, sortYOffset: -40 },
      { id: 'a3b_reeds_island', sprite: 'beach_reeds_patch', x: 1605, y: 478, w: 120, h: 96, sortYOffset: -40 },
      { id: 'a3b_shells_island', sprite: 'beach_crab_shells', x: 1740, y: 785, w: 84, h: 72, sortYOffset: -40 },
      // === KAPAL PENYEBERANGAN MENUJU PULAU AREA 3C ===
      {
        id: 'a3b_ferry_ship',
        sprite: 'ferry_ship_east',
        x: 1026,
        y: 1138,
        w: 236,
        h: 124,
        hasNightWindows: true,
        collisionInset: { left: 10, top: 18, right: 10, bottom: 10 },
      },
    ],
  },

  area_3c: {
    baseStyle: 'coast',
    roads: [
      { x: 196, y: 1304, w: 789, h: 92, style: 'dirt' },
      { x: 1420, y: 1304, w: 540, h: 92, style: 'dirt' },
      { x: 1154, y: 490, w: 92, h: 650, style: 'dirt' },
      { x: 1154, y: 1560, w: 92, h: 650, style: 'dirt' },
      { x: 510, y: 780, w: 1380, h: 78, style: 'dirt' },
      { x: 510, y: 1700, w: 1380, h: 78, style: 'dirt' },
    ],
    waterRects: [
      // Samudera Mengelilingi Pulau Area 3C (2400 x 2700)
      { x: 0, y: 0, w: 2400, h: 255, collision: true },
      { x: 0, y: 2445, w: 2400, h: 255, collision: true },
      // Samudera Barat (terbuka di dermaga x = 186..270, y = 1280..1405)
      { x: 0, y: 255, w: 270, h: 1025, collision: true },
      { x: 0, y: 1280, w: 186, h: 125, collision: true },
      { x: 0, y: 1405, w: 270, h: 1040, collision: true },
      // Samudera Timur
      { x: 2130, y: 255, w: 270, h: 2190, collision: true },
      // Sudut pantai membulat pulau
      { x: 270, y: 255, w: 100, h: 100, collision: true },
      { x: 2030, y: 255, w: 100, h: 100, collision: true },
      { x: 270, y: 2345, w: 100, h: 100, collision: true },
      { x: 2030, y: 2345, w: 100, h: 100, collision: true },
    ],
    props: [
      // === 1 GEDUNG TINGGI PENCAKAR LANGIT DI PUSAT PULAU AREA 3C ===
      {
        id: 'a3c_central_skyscraper',
        sprite: 'metro_skyscraper_beige',
        x: 1095,
        y: 890,
        w: 210,
        h: 520,
        hasNightWindows: true,
        collisionInset: { left: 16, top: 280, right: 16, bottom: 10 },
      },
      // === LAMPU & BANGKU ALUN-ALUN PUSAT PULAU ===
      { id: 'a3c_plaza_lamp_nw', sprite: 'metro_lamp_double', x: 1002, y: 1152, w: 60, h: 48 },
      { id: 'a3c_plaza_lamp_ne', sprite: 'metro_lamp_double', x: 1338, y: 1152, w: 60, h: 48 },
      { id: 'a3c_plaza_lamp_sw', sprite: 'metro_lamp_double', x: 1002, y: 1485, w: 60, h: 48 },
      { id: 'a3c_plaza_lamp_se', sprite: 'metro_lamp_double', x: 1338, y: 1485, w: 60, h: 48 },
      { id: 'a3c_plaza_bench_w', sprite: 'metro_bench', x: 1008, y: 1228, w: 46, h: 33 },
      { id: 'a3c_plaza_bench_e', sprite: 'metro_bench', x: 1346, y: 1228, w: 46, h: 33 },
      // === KAPAL KEMBALI KE AREA 3B DI DERMAGA BARAT ===
      {
        id: 'a3c_ferry_ship',
        sprite: 'ferry_ship_west',
        x: 42,
        y: 1150,
        w: 220,
        h: 122,
        hasNightWindows: true,
        collisionInset: { left: 8, top: 18, right: 8, bottom: 10 },
      },
      { id: 'a3c_dock_lamp_n', sprite: 'city_lamp', x: 325, y: 1224, w: 20, h: 82 },
      { id: 'a3c_dock_lamp_s', sprite: 'city_lamp', x: 325, y: 1388, w: 20, h: 82 },
      // === HUTAN TROPIS, BUKIT BATU & PESISIR PULAU (tileset-4 & tileset-5) ===
      { id: 'a3c_cave_nw', sprite: 'f4_big_cave_hill', x: 380, y: 315, w: 220, h: 215, collisionInset: { left: 18, top: 76, right: 18, bottom: 14 } },
      { id: 'a3c_cave_ne', sprite: 'f4_cave_arch_wide', x: 1795, y: 320, w: 215, h: 122, collisionInset: { left: 16, top: 34, right: 16, bottom: 10 } },
      { id: 'a3c_cave_sw', sprite: 'f4_mossy_cave_mid', x: 390, y: 2180, w: 168, h: 182, collisionInset: { left: 16, top: 64, right: 16, bottom: 12 } },
      { id: 'a3c_rock_pyr_se', sprite: 'f4_rock_pyramid', x: 1845, y: 2185, w: 132, h: 148, collisionInset: { left: 16, top: 58, right: 16, bottom: 12 } },
      // Pohon tepi utara
      { id: 'a3c_wall_n1', sprite: 'f4_forest_wall', x: 640, y: 295, w: 270, h: 122, collisionInset: { left: 18, top: 68, right: 18, bottom: 10 } },
      { id: 'a3c_tree_n2', sprite: 'f4_pine_hero', x: 960, y: 295, w: 108, h: 156, collisionInset: { left: 24, top: 94, right: 24, bottom: 10 } },
      { id: 'a3c_tree_n3', sprite: 'f4_blossom_tree', x: 1335, y: 305, w: 126, h: 128, collisionInset: { left: 26, top: 68, right: 26, bottom: 10 } },
      { id: 'a3c_wall_n4', sprite: 'f4_forest_wall', x: 1495, y: 295, w: 270, h: 122, collisionInset: { left: 18, top: 68, right: 18, bottom: 10 } },
      // Pohon & batu tepi barat
      { id: 'a3c_tree_w1', sprite: 'f4_oak_hero', x: 330, y: 615, w: 128, h: 138, collisionInset: { left: 28, top: 80, right: 28, bottom: 10 } },
      { id: 'a3c_tree_w2', sprite: 'f4_pine_tall_dark', x: 335, y: 855, w: 112, h: 142, collisionInset: { left: 26, top: 84, right: 26, bottom: 10 } },
      { id: 'a3c_tree_w3', sprite: 'f4_blossom_tree', x: 335, y: 1525, w: 124, h: 126, collisionInset: { left: 26, top: 68, right: 26, bottom: 10 } },
      { id: 'a3c_tree_w4', sprite: 'f4_broad_oak_tree', x: 330, y: 1845, w: 118, h: 162, collisionInset: { left: 26, top: 94, right: 26, bottom: 10 } },
      // Pohon & batu tepi timur
      { id: 'a3c_tree_e1', sprite: 'f4_pine_tall_dark', x: 1945, y: 605, w: 112, h: 142, collisionInset: { left: 26, top: 84, right: 26, bottom: 10 } },
      { id: 'a3c_tree_e2', sprite: 'f4_blossom_tree', x: 1935, y: 860, w: 124, h: 126, collisionInset: { left: 26, top: 68, right: 26, bottom: 10 } },
      { id: 'a3c_tree_e3', sprite: 'f4_oak_hero', x: 1935, y: 1060, w: 128, h: 138, collisionInset: { left: 28, top: 80, right: 28, bottom: 10 } },
      { id: 'a3c_tree_e4', sprite: 'f4_tall_green_tree', x: 1955, y: 1715, w: 94, h: 158, collisionInset: { left: 22, top: 96, right: 22, bottom: 10 } },
      { id: 'a3c_tree_e5', sprite: 'f4_dark_oak_tree', x: 1935, y: 1940, w: 126, h: 132, collisionInset: { left: 26, top: 74, right: 26, bottom: 10 } },
      // Pohon & batu tepi selatan
      { id: 'a3c_wall_s1', sprite: 'f4_forest_wall', x: 640, y: 2235, w: 270, h: 122, collisionInset: { left: 18, top: 68, right: 18, bottom: 10 } },
      { id: 'a3c_tree_s2', sprite: 'f4_pine_hero', x: 960, y: 2210, w: 108, h: 156, collisionInset: { left: 24, top: 94, right: 24, bottom: 10 } },
      { id: 'a3c_tree_s3', sprite: 'f4_oak_lush', x: 1345, y: 2235, w: 112, h: 124, collisionInset: { left: 24, top: 68, right: 24, bottom: 10 } },
      { id: 'a3c_wall_s4', sprite: 'f4_forest_wall', x: 1515, y: 2235, w: 270, h: 122, collisionInset: { left: 18, top: 68, right: 18, bottom: 10 } },
      // Gugus pohon & batu pembatas kuadran dalam (terpisah aman dari semua patroli & jalur jalan)
      { id: 'a3c_mid_tree_nw', sprite: 'f4_pine_wide', x: 680, y: 920, w: 94, h: 142, collisionInset: { left: 22, top: 84, right: 22, bottom: 10 } },
      { id: 'a3c_mid_rock_nw', sprite: 'f4_rock_cluster_low', x: 805, y: 970, w: 96, h: 84, collisionInset: { left: 10, top: 32, right: 10, bottom: 8 } },
      { id: 'a3c_mid_tree_ne', sprite: 'f4_blossom_tree', x: 1620, y: 925, w: 124, h: 126, collisionInset: { left: 26, top: 68, right: 26, bottom: 10 } },
      { id: 'a3c_mid_rock_ne', sprite: 'f4_mossy_stone', x: 1510, y: 985, w: 62, h: 68, collisionInset: { left: 8, top: 24, right: 8, bottom: 6 } },
      { id: 'a3c_mid_tree_sw', sprite: 'f4_oak_lush', x: 675, y: 1500, w: 112, h: 124, collisionInset: { left: 24, top: 68, right: 24, bottom: 10 } },
      { id: 'a3c_mid_rock_sw', sprite: 'f4_boulder', x: 825, y: 1545, w: 64, h: 66, collisionInset: { left: 8, top: 24, right: 8, bottom: 6 } },
      { id: 'a3c_mid_tree_se', sprite: 'f4_pine_tall_dark', x: 1625, y: 1490, w: 112, h: 142, collisionInset: { left: 26, top: 84, right: 26, bottom: 10 } },
      // Dekorasi pantai & kolam pasang surut (tanpa kolisi)
      { id: 'a3c_shells_nw', sprite: 'beach_crab_shells', x: 310, y: 460, w: 88, h: 74, sortYOffset: -40 },
      { id: 'a3c_reeds_sw', sprite: 'beach_reeds_patch', x: 315, y: 2050, w: 130, h: 104, sortYOffset: -40 },
      { id: 'a3c_shells_se', sprite: 'beach_crab_shells', x: 1965, y: 2110, w: 88, h: 74, sortYOffset: -40 },
      { id: 'a3c_reeds_ne', sprite: 'beach_reeds_patch', x: 1955, y: 465, w: 130, h: 104, sortYOffset: -40 },
      { id: 'a3c_tidepool_e', sprite: 'beach_tidepool', x: 1968, y: 1440, w: 115, h: 86, sortYOffset: -40 },
    ],
  },

  area_3d: {
    baseStyle: 'coast',
    roads: [
      { x: 1420, y: 626, w: 940, h: 92, style: 'dirt' },
      { x: 1420, y: 626, w: 100, h: 590, style: 'dirt' },
    ],
    waterRects: [
      // 3/4 Lautan Lepas: Samudera Barat penuh (x: 0..1180, y: 0..2700)
      { x: 0, y: 0, w: 1180, h: 2700, collision: true },
      // 3/4 Lautan Lepas: Samudera Selatan penuh (x: 1180..2400, y: 1340..2700)
      { x: 1180, y: 1340, w: 1220, h: 1360, collision: true },
      // Teluk Selatan di sisi timur tanjung (membentuk ujung semenanjung tempat terowongan)
      { x: 1740, y: 1160, w: 660, h: 180, collision: true },
    ],
    props: [
      // === GERBANG TEROWONGAN BAWAH LAUT DI UJUNG DARATAN TANJUNG ===
      {
        id: 'a3d_underwater_tunnel',
        sprite: 'underwater_tunnel_gate',
        x: 1365,
        y: 1030,
        w: 210,
        h: 165,
        sortYOffset: -18,
        collisionInset: { left: 14, top: 18, right: 14, bottom: 56 },
      },
      // === TEBING BUKIT TERUSAN AREA 3A (KUADRAN KANAN ATAS 1/4 DARATAN) ===
      { id: 'a3d_cliff_e_top', sprite: 'beach_cliff_west', x: 2262, y: 36, w: 138, h: 486, sortYOffset: -220, collisionInset: { left: 20, top: 0, right: 0, bottom: 16 } },
      { id: 'a3d_cliff_e_bot', sprite: 'beach_cliff_west', x: 2262, y: 786, w: 138, h: 310, sortYOffset: -220, collisionInset: { left: 20, top: 0, right: 0, bottom: 16 } },
      { id: 'a3d_hill_nw', sprite: 'f4_big_cave_hill', x: 1235, y: 70, w: 255, h: 245, collisionInset: { left: 24, top: 82, right: 24, bottom: 14 } },
      { id: 'a3d_hill_mid_n', sprite: 'f4_cave_arch_wide', x: 1630, y: 78, w: 215, h: 124, collisionInset: { left: 16, top: 36, right: 16, bottom: 10 } },
      { id: 'a3d_hill_ne', sprite: 'f4_big_cave_hill', x: 1965, y: 70, w: 255, h: 245, collisionInset: { left: 24, top: 82, right: 24, bottom: 14 } },
      { id: 'a3d_mossy_hill_w', sprite: 'f4_mossy_cave_mid', x: 1225, y: 390, w: 156, h: 170, collisionInset: { left: 16, top: 52, right: 16, bottom: 12 } },
      { id: 'a3d_stairs_n', sprite: 'f4_hill_stairs_top', x: 1585, y: 315, w: 112, h: 124, collisionInset: { left: 12, top: 38, right: 12, bottom: 10 } },
      { id: 'a3d_rock_pyr_1', sprite: 'f4_rock_pyramid', x: 1805, y: 365, w: 134, h: 152, collisionInset: { left: 16, top: 54, right: 16, bottom: 12 } },
      { id: 'a3d_stairs_s', sprite: 'f4_hill_stairs_bot', x: 1414, y: 810, w: 112, h: 114, sortYOffset: -80 },
      { id: 'a3d_hill_se', sprite: 'f4_mossy_cave_mid', x: 1910, y: 825, w: 156, h: 170, collisionInset: { left: 16, top: 52, right: 16, bottom: 12 } },
      { id: 'a3d_rock_pyr_sw', sprite: 'f4_rock_pyramid', x: 1225, y: 840, w: 130, h: 148, collisionInset: { left: 16, top: 54, right: 16, bottom: 12 } },
      // Pepohonan & batu pesisir bukit (tileset-4)
      { id: 'a3d_tree_1', sprite: 'f4_pine_hero', x: 1515, y: 74, w: 100, h: 148, collisionInset: { left: 22, top: 88, right: 22, bottom: 10 } },
      { id: 'a3d_tree_2', sprite: 'f4_oak_hero', x: 1855, y: 95, w: 118, h: 132, collisionInset: { left: 26, top: 76, right: 26, bottom: 10 } },
      { id: 'a3d_tree_3', sprite: 'f4_blossom_tree', x: 1435, y: 405, w: 118, h: 124, collisionInset: { left: 24, top: 68, right: 24, bottom: 10 } },
      { id: 'a3d_tree_4', sprite: 'f4_tall_green_tree', x: 1705, y: 405, w: 92, h: 150, collisionInset: { left: 20, top: 90, right: 20, bottom: 10 } },
      { id: 'a3d_tree_5', sprite: 'f4_pine_tall_dark', x: 2050, y: 390, w: 108, h: 138, collisionInset: { left: 24, top: 80, right: 24, bottom: 10 } },
      { id: 'a3d_tree_6', sprite: 'f4_oak_lush', x: 1670, y: 830, w: 112, h: 124, collisionInset: { left: 24, top: 68, right: 24, bottom: 10 } },
      { id: 'a3d_tree_7', sprite: 'f4_pine_wide', x: 2110, y: 835, w: 90, h: 132, collisionInset: { left: 20, top: 76, right: 20, bottom: 10 } },
      { id: 'a3d_rock_1', sprite: 'f4_rock_cluster_low', x: 1225, y: 615, w: 94, h: 82, collisionInset: { left: 10, top: 32, right: 10, bottom: 8 } },
      { id: 'a3d_rock_2', sprite: 'f4_boulder', x: 1248, y: 1125, w: 66, h: 68, collisionInset: { left: 8, top: 24, right: 8, bottom: 6 } },
      { id: 'a3d_rock_3', sprite: 'f4_mossy_stone', x: 1795, y: 1020, w: 62, h: 66, collisionInset: { left: 8, top: 24, right: 8, bottom: 6 } },
      // Dekorasi pesisir & batu karang samudera lepas (di zona air tidak bertabrakan)
      { id: 'a3d_reeds_w', sprite: 'beach_reeds_patch', x: 1210, y: 740, w: 112, h: 92, sortYOffset: -40 },
      { id: 'a3d_shells_tip', sprite: 'beach_crab_shells', x: 1630, y: 1235, w: 82, h: 70, sortYOffset: -40 },
      { id: 'a3d_tidepool_e', sprite: 'beach_tidepool', x: 2070, y: 1030, w: 112, h: 82, sortYOffset: -40 },
      { id: 'a3d_sea_rock_1', sprite: 'f4_rock_spire_1', x: 520, y: 460, w: 72, h: 126 },
      { id: 'a3d_sea_rock_2', sprite: 'f4_rock_cluster_low', x: 640, y: 1580, w: 106, h: 90 },
      { id: 'a3d_sea_rock_3', sprite: 'f4_rock_spire_2', x: 1620, y: 2040, w: 96, h: 122 },
      { id: 'a3d_sea_rock_4', sprite: 'f4_rock_cluster_low', x: 340, y: 2210, w: 98, h: 84 },
    ],
  },

  area_underwater: {
    baseStyle: 'sanctuary',
    roads: [
      { x: 95, y: 616, w: 2120, h: 118, style: 'stone' },
      { x: 1135, y: 195, w: 130, h: 960, style: 'stone' },
      { x: 360, y: 295, w: 1680, h: 94, style: 'stone' },
      { x: 360, y: 960, w: 1680, h: 94, style: 'stone' },
    ],
    waterRects: [],
    props: [
      // === PINTU KACA TEROWONGAN KEMBALI KE AREA 3D (SISI BARAT) ===
      {
        id: 'uw_tunnel_exit',
        sprite: 'underwater_tunnel_exit',
        x: 24,
        y: 586,
        w: 176,
        h: 178,
        sortYOffset: -20,
        collisionInset: { left: 0, top: 22, right: 104, bottom: 22 },
      },
      // === RERUNTUHAN PILAR KUNO ALUN-ALUN DASAR LAUT (TENGAH) ===
      { id: 'uw_pillar_nw', sprite: 'underwater_ancient_pillar', x: 930, y: 390, w: 104, h: 158, collisionInset: { left: 16, top: 96, right: 16, bottom: 10 } },
      { id: 'uw_pillar_ne', sprite: 'underwater_ancient_pillar', x: 1366, y: 390, w: 104, h: 158, collisionInset: { left: 16, top: 96, right: 16, bottom: 10 } },
      { id: 'uw_pillar_sw', sprite: 'underwater_ancient_pillar', x: 930, y: 785, w: 104, h: 158, collisionInset: { left: 16, top: 96, right: 16, bottom: 10 } },
      { id: 'uw_pillar_se', sprite: 'underwater_ancient_pillar', x: 1366, y: 785, w: 104, h: 158, collisionInset: { left: 16, top: 96, right: 16, bottom: 10 } },
      { id: 'uw_pillar_east_1', sprite: 'underwater_ancient_pillar', x: 1945, y: 420, w: 104, h: 158, collisionInset: { left: 16, top: 96, right: 16, bottom: 10 } },
      { id: 'uw_pillar_east_2', sprite: 'underwater_ancient_pillar', x: 1945, y: 765, w: 104, h: 158, collisionInset: { left: 16, top: 96, right: 16, bottom: 10 } },
      // === KRISTAL BIOLUMINESEN CAHAYA BAWAH LAUT ===
      { id: 'uw_crystal_1', sprite: 'underwater_biolum_crystal', x: 540, y: 470, w: 86, h: 98, collisionInset: { left: 12, top: 44, right: 12, bottom: 8 } },
      { id: 'uw_crystal_2', sprite: 'underwater_biolum_crystal', x: 540, y: 800, w: 86, h: 98, collisionInset: { left: 12, top: 44, right: 12, bottom: 8 } },
      { id: 'uw_crystal_3', sprite: 'underwater_biolum_crystal', x: 1030, y: 185, w: 86, h: 98, collisionInset: { left: 12, top: 44, right: 12, bottom: 8 } },
      { id: 'uw_crystal_4', sprite: 'underwater_biolum_crystal', x: 1280, y: 1055, w: 86, h: 98, collisionInset: { left: 12, top: 44, right: 12, bottom: 8 } },
      { id: 'uw_crystal_5', sprite: 'underwater_biolum_crystal', x: 2225, y: 626, w: 94, h: 106, collisionInset: { left: 14, top: 48, right: 14, bottom: 8 } },
      // === TERUMBU KARANG WARNA-WARNI ===
      { id: 'uw_coral_1', sprite: 'underwater_coral_reef', x: 260, y: 185, w: 132, h: 108, collisionInset: { left: 14, top: 46, right: 14, bottom: 8 } },
      { id: 'uw_coral_2', sprite: 'underwater_coral_reef', x: 280, y: 1020, w: 132, h: 108, collisionInset: { left: 14, top: 46, right: 14, bottom: 8 } },
      { id: 'uw_coral_3', sprite: 'underwater_coral_reef', x: 740, y: 195, w: 132, h: 108, collisionInset: { left: 14, top: 46, right: 14, bottom: 8 } },
      { id: 'uw_coral_4', sprite: 'underwater_coral_reef', x: 740, y: 1030, w: 132, h: 108, collisionInset: { left: 14, top: 46, right: 14, bottom: 8 } },
      { id: 'uw_coral_5', sprite: 'underwater_coral_reef', x: 1560, y: 175, w: 132, h: 108, collisionInset: { left: 14, top: 46, right: 14, bottom: 8 } },
      { id: 'uw_coral_6', sprite: 'underwater_coral_reef', x: 1560, y: 1020, w: 132, h: 108, collisionInset: { left: 14, top: 46, right: 14, bottom: 8 } },
      { id: 'uw_coral_7', sprite: 'underwater_coral_reef', x: 2110, y: 210, w: 132, h: 108, collisionInset: { left: 14, top: 46, right: 14, bottom: 8 } },
      { id: 'uw_coral_8', sprite: 'underwater_coral_reef', x: 2110, y: 1015, w: 132, h: 108, collisionInset: { left: 14, top: 46, right: 14, bottom: 8 } },
      // === RUMPUT LAUT (KELP) & BATU DASAR SAMUDERA ===
      { id: 'uw_kelp_1', sprite: 'underwater_kelp_cluster', x: 135, y: 315, w: 88, h: 138, collisionInset: { left: 14, top: 82, right: 14, bottom: 8 } },
      { id: 'uw_kelp_2', sprite: 'underwater_kelp_cluster', x: 135, y: 890, w: 88, h: 138, collisionInset: { left: 14, top: 82, right: 14, bottom: 8 } },
      { id: 'uw_kelp_3', sprite: 'underwater_kelp_cluster', x: 640, y: 345, w: 88, h: 138, collisionInset: { left: 14, top: 82, right: 14, bottom: 8 } },
      { id: 'uw_kelp_4', sprite: 'underwater_kelp_cluster', x: 640, y: 810, w: 88, h: 138, collisionInset: { left: 14, top: 82, right: 14, bottom: 8 } },
      { id: 'uw_kelp_5', sprite: 'underwater_kelp_cluster', x: 1735, y: 335, w: 88, h: 138, collisionInset: { left: 14, top: 82, right: 14, bottom: 8 } },
      { id: 'uw_kelp_6', sprite: 'underwater_kelp_cluster', x: 1735, y: 810, w: 88, h: 138, collisionInset: { left: 14, top: 82, right: 14, bottom: 8 } },
      { id: 'uw_kelp_7', sprite: 'underwater_kelp_cluster', x: 2255, y: 405, w: 88, h: 138, collisionInset: { left: 14, top: 82, right: 14, bottom: 8 } },
      { id: 'uw_kelp_8', sprite: 'underwater_kelp_cluster', x: 2255, y: 825, w: 88, h: 138, collisionInset: { left: 14, top: 82, right: 14, bottom: 8 } },
      { id: 'uw_rock_1', sprite: 'f4_rock_cluster_low', x: 425, y: 205, w: 94, h: 82, collisionInset: { left: 10, top: 32, right: 10, bottom: 8 } },
      { id: 'uw_rock_2', sprite: 'f4_boulder', x: 435, y: 1035, w: 64, h: 66, collisionInset: { left: 8, top: 24, right: 8, bottom: 6 } },
      { id: 'uw_rock_3', sprite: 'f4_rock_cluster_low', x: 1810, y: 180, w: 94, h: 82, collisionInset: { left: 10, top: 32, right: 10, bottom: 8 } },
      { id: 'uw_rock_4', sprite: 'f4_boulder', x: 1825, y: 1060, w: 64, h: 66, collisionInset: { left: 8, top: 24, right: 8, bottom: 6 } },
    ],
  },

  area_4a: {
    baseStyle: 'town',
    roads: [
      { x: 48, y: 497, w: 2304, h: 164, style: 'asphalt' },
      { x: 1118, y: 497, w: 164, h: 817, style: 'asphalt' },
    ],
    waterRects: [],
    props: [
      { id: 'a4a_lamp_n1', sprite: 'city_lamp', x: 220, y: 420, w: 18, h: 76 },
      { id: 'a4a_lamp_n2', sprite: 'city_lamp', x: 610, y: 420, w: 18, h: 76 },
      { id: 'a4a_lamp_n3', sprite: 'city_lamp', x: 1000, y: 420, w: 18, h: 76 },
      { id: 'a4a_lamp_n4', sprite: 'city_lamp', x: 1390, y: 420, w: 18, h: 76 },
      { id: 'a4a_lamp_n5', sprite: 'city_lamp', x: 1780, y: 420, w: 18, h: 76 },
      { id: 'a4a_lamp_n6', sprite: 'city_lamp', x: 2170, y: 420, w: 18, h: 76 },
      { id: 'a4a_lamp_s1', sprite: 'city_lamp', x: 220, y: 658, w: 18, h: 76 },
      { id: 'a4a_lamp_s2', sprite: 'city_lamp', x: 610, y: 658, w: 18, h: 76 },
      { id: 'a4a_lamp_s3', sprite: 'city_lamp', x: 1000, y: 658, w: 18, h: 76 },
      { id: 'a4a_lamp_s4', sprite: 'city_lamp', x: 1390, y: 658, w: 18, h: 76 },
      { id: 'a4a_lamp_s5', sprite: 'city_lamp', x: 1780, y: 658, w: 18, h: 76 },
      { id: 'a4a_lamp_s6', sprite: 'city_lamp', x: 2170, y: 658, w: 18, h: 76 },
      { id: 'a4a_lamp_s_w1', sprite: 'city_lamp', x: 1094, y: 850, w: 18, h: 76 },
      { id: 'a4a_lamp_s_e1', sprite: 'city_lamp', x: 1288, y: 850, w: 18, h: 76 },
      { id: 'a4a_lamp_s_w2', sprite: 'city_lamp', x: 1094, y: 1100, w: 18, h: 76 },
      { id: 'a4a_lamp_s_e2', sprite: 'city_lamp', x: 1288, y: 1100, w: 18, h: 76 },
      { id: 'a4a_hedge_n1', sprite: 'city_hedge_wide', x: 325, y: 392, w: 195, h: 99, collisionInset: { left: 8, top: 32, right: 8, bottom: 8 } },
      { id: 'a4a_hedge_n2', sprite: 'city_hedge_wide', x: 715, y: 392, w: 195, h: 99, collisionInset: { left: 8, top: 32, right: 8, bottom: 8 } },
      { id: 'a4a_hedge_n3', sprite: 'city_hedge_wide', x: 1105, y: 392, w: 195, h: 99, collisionInset: { left: 8, top: 32, right: 8, bottom: 8 } },
      { id: 'a4a_hedge_n4', sprite: 'city_hedge_wide', x: 1495, y: 392, w: 195, h: 99, collisionInset: { left: 8, top: 32, right: 8, bottom: 8 } },
      { id: 'a4a_hedge_n5', sprite: 'city_hedge_wide', x: 1885, y: 392, w: 195, h: 99, collisionInset: { left: 8, top: 32, right: 8, bottom: 8 } },
      { id: 'a4a_hedge_s1', sprite: 'city_hedge_wide', x: 325, y: 666, w: 195, h: 99, collisionInset: { left: 8, top: 32, right: 8, bottom: 8 } },
      { id: 'a4a_hedge_s2', sprite: 'city_hedge_wide', x: 715, y: 666, w: 195, h: 99, collisionInset: { left: 8, top: 32, right: 8, bottom: 8 } },
      { id: 'a4a_hedge_s4', sprite: 'city_hedge_wide', x: 1495, y: 666, w: 195, h: 99, collisionInset: { left: 8, top: 32, right: 8, bottom: 8 } },
      { id: 'a4a_hedge_s5', sprite: 'city_hedge_wide', x: 1885, y: 666, w: 195, h: 99, collisionInset: { left: 8, top: 32, right: 8, bottom: 8 } },
    ],
  },

  area_4b: {
    baseStyle: 'town',
    roads: [
      { x: 48, y: 497, w: 2304, h: 164, style: 'asphalt' },
      { x: 1118, y: 497, w: 164, h: 817, style: 'asphalt' },
    ],
    waterRects: [],
    props: [
      { id: 'a4b_lamp_n1', sprite: 'city_lamp', x: 220, y: 420, w: 18, h: 76 },
      { id: 'a4b_lamp_n2', sprite: 'city_lamp', x: 610, y: 420, w: 18, h: 76 },
      { id: 'a4b_lamp_n3', sprite: 'city_lamp', x: 1000, y: 420, w: 18, h: 76 },
      { id: 'a4b_lamp_n4', sprite: 'city_lamp', x: 1390, y: 420, w: 18, h: 76 },
      { id: 'a4b_lamp_n5', sprite: 'city_lamp', x: 1780, y: 420, w: 18, h: 76 },
      { id: 'a4b_lamp_n6', sprite: 'city_lamp', x: 2170, y: 420, w: 18, h: 76 },
      { id: 'a4b_lamp_s1', sprite: 'city_lamp', x: 220, y: 658, w: 18, h: 76 },
      { id: 'a4b_lamp_s2', sprite: 'city_lamp', x: 610, y: 658, w: 18, h: 76 },
      { id: 'a4b_lamp_s3', sprite: 'city_lamp', x: 1000, y: 658, w: 18, h: 76 },
      { id: 'a4b_lamp_s4', sprite: 'city_lamp', x: 1390, y: 658, w: 18, h: 76 },
      { id: 'a4b_lamp_s5', sprite: 'city_lamp', x: 1780, y: 658, w: 18, h: 76 },
      { id: 'a4b_lamp_s6', sprite: 'city_lamp', x: 2170, y: 658, w: 18, h: 76 },
      { id: 'a4b_lamp_s_w1', sprite: 'city_lamp', x: 1094, y: 850, w: 18, h: 76 },
      { id: 'a4b_lamp_s_e1', sprite: 'city_lamp', x: 1288, y: 850, w: 18, h: 76 },
      { id: 'a4b_lamp_s_w2', sprite: 'city_lamp', x: 1094, y: 1100, w: 18, h: 76 },
      { id: 'a4b_lamp_s_e2', sprite: 'city_lamp', x: 1288, y: 1100, w: 18, h: 76 },
      { id: 'a4b_hedge_n1', sprite: 'city_hedge_2trees', x: 330, y: 378, w: 186, h: 115, collisionInset: { left: 8, top: 38, right: 8, bottom: 8 } },
      { id: 'a4b_hedge_n2', sprite: 'city_hedge_2trees', x: 720, y: 378, w: 186, h: 115, collisionInset: { left: 8, top: 38, right: 8, bottom: 8 } },
      { id: 'a4b_hedge_n3', sprite: 'city_hedge_2trees', x: 1110, y: 378, w: 186, h: 115, collisionInset: { left: 8, top: 38, right: 8, bottom: 8 } },
      { id: 'a4b_hedge_n4', sprite: 'city_hedge_2trees', x: 1500, y: 378, w: 186, h: 115, collisionInset: { left: 8, top: 38, right: 8, bottom: 8 } },
      { id: 'a4b_hedge_n5', sprite: 'city_hedge_2trees', x: 1890, y: 378, w: 186, h: 115, collisionInset: { left: 8, top: 38, right: 8, bottom: 8 } },
      { id: 'a4b_hedge_s1', sprite: 'city_hedge_2trees', x: 330, y: 666, w: 186, h: 115, collisionInset: { left: 8, top: 38, right: 8, bottom: 8 } },
      { id: 'a4b_hedge_s2', sprite: 'city_hedge_2trees', x: 720, y: 666, w: 186, h: 115, collisionInset: { left: 8, top: 38, right: 8, bottom: 8 } },
      { id: 'a4b_hedge_s4', sprite: 'city_hedge_2trees', x: 1500, y: 666, w: 186, h: 115, collisionInset: { left: 8, top: 38, right: 8, bottom: 8 } },
      { id: 'a4b_hedge_s5', sprite: 'city_hedge_2trees', x: 1890, y: 666, w: 186, h: 115, collisionInset: { left: 8, top: 38, right: 8, bottom: 8 } },
    ],
  },

  area_4c: {
    baseStyle: 'town',
    roads: [
      // Jalan penghubung dari Portal Timur Area 4B (2320, 579) menuju Lingkar Jalan Raya Stadion
      { x: 1832, y: 515, w: 530, h: 128, style: 'asphalt' },
      // Jalan Raya Aspal Lingkar Persegi mengelilingi alun-alun Stadion Besar Tim Rocket
      { x: 420, y: 150, w: 1560, h: 128, style: 'asphalt' },
      { x: 420, y: 1050, w: 1560, h: 128, style: 'asphalt' },
      { x: 420, y: 150, w: 148, h: 1028, style: 'asphalt' },
      { x: 1832, y: 150, w: 148, h: 1028, style: 'asphalt' },
      // Jalan penghubung Selatan menuju Portal Area 4D (1200, 1279)
      { x: 1126, y: 1050, w: 148, h: 264, style: 'asphalt' },
    ],
    waterRects: [],
    props: [
      // === STADION BESAR MARKAS TIM ROCKET DI TENGAH AREA 4C (NON-INTERAKTIF, KOLISI DASAR PRESISI) ===
      {
        id: 'a4c_rocket_stadium',
        sprite: 'rocket_stadium_hq',
        x: 890,
        y: 459,
        w: 620,
        h: 410,
        sortYOffset: -16,
        hasNightWindows: true,
        collisionInset: { left: 24, top: 68, right: 24, bottom: 16 },
      },
      // === LAMPU JALAN & BANGKU TROTOAR DI SEKITAR JALAN RAYA & ALUN-ALUN PAVING ===
      { id: 'a4c_lamp_e_n1', sprite: 'city_lamp', x: 2040, y: 438, w: 18, h: 76, collisionInset: { left: 4, top: 64, right: 4, bottom: 4 } },
      { id: 'a4c_lamp_e_n2', sprite: 'city_lamp', x: 2245, y: 438, w: 18, h: 76, collisionInset: { left: 4, top: 64, right: 4, bottom: 4 } },
      { id: 'a4c_lamp_e_s1', sprite: 'city_lamp', x: 2040, y: 636, w: 18, h: 76, collisionInset: { left: 4, top: 64, right: 4, bottom: 4 } },
      { id: 'a4c_lamp_e_s2', sprite: 'city_lamp', x: 2245, y: 636, w: 18, h: 76, collisionInset: { left: 4, top: 64, right: 4, bottom: 4 } },
      { id: 'a4c_lamp_n1', sprite: 'city_lamp', x: 640, y: 74, w: 18, h: 76, collisionInset: { left: 4, top: 64, right: 4, bottom: 4 } },
      { id: 'a4c_lamp_n2', sprite: 'city_lamp', x: 960, y: 74, w: 18, h: 76, collisionInset: { left: 4, top: 64, right: 4, bottom: 4 } },
      { id: 'a4c_lamp_n3', sprite: 'city_lamp', x: 1440, y: 74, w: 18, h: 76, collisionInset: { left: 4, top: 64, right: 4, bottom: 4 } },
      { id: 'a4c_lamp_n4', sprite: 'city_lamp', x: 1740, y: 74, w: 18, h: 76, collisionInset: { left: 4, top: 64, right: 4, bottom: 4 } },
      { id: 'a4c_lamp_s1', sprite: 'city_lamp', x: 640, y: 1170, w: 18, h: 76, collisionInset: { left: 4, top: 64, right: 4, bottom: 4 } },
      { id: 'a4c_lamp_s2', sprite: 'city_lamp', x: 960, y: 1170, w: 18, h: 76, collisionInset: { left: 4, top: 64, right: 4, bottom: 4 } },
      { id: 'a4c_lamp_s3', sprite: 'city_lamp', x: 1440, y: 1170, w: 18, h: 76, collisionInset: { left: 4, top: 64, right: 4, bottom: 4 } },
      { id: 'a4c_lamp_s4', sprite: 'city_lamp', x: 1740, y: 1170, w: 18, h: 76, collisionInset: { left: 4, top: 64, right: 4, bottom: 4 } },
      { id: 'a4c_lamp_s_w1', sprite: 'city_lamp', x: 1102, y: 1190, w: 18, h: 76, collisionInset: { left: 4, top: 64, right: 4, bottom: 4 } },
      { id: 'a4c_lamp_s_e1', sprite: 'city_lamp', x: 1280, y: 1190, w: 18, h: 76, collisionInset: { left: 4, top: 64, right: 4, bottom: 4 } },
      { id: 'a4c_lamp_w1', sprite: 'city_lamp', x: 398, y: 440, w: 18, h: 76, collisionInset: { left: 4, top: 64, right: 4, bottom: 4 } },
      { id: 'a4c_lamp_w2', sprite: 'city_lamp', x: 398, y: 800, w: 18, h: 76, collisionInset: { left: 4, top: 64, right: 4, bottom: 4 } },
      { id: 'a4c_lamp_e_loop1', sprite: 'city_lamp', x: 1984, y: 360, w: 18, h: 76, collisionInset: { left: 4, top: 64, right: 4, bottom: 4 } },
      { id: 'a4c_lamp_e_loop2', sprite: 'city_lamp', x: 1984, y: 840, w: 18, h: 76, collisionInset: { left: 4, top: 64, right: 4, bottom: 4 } },
      { id: 'a4c_bench_nw', sprite: 'city_bench_front', x: 815, y: 416, w: 54, h: 28, collisionInset: { left: 6, top: 14, right: 6, bottom: 4 } },
      { id: 'a4c_bench_ne', sprite: 'city_bench_front', x: 1530, y: 416, w: 54, h: 28, collisionInset: { left: 6, top: 14, right: 6, bottom: 4 } },
      { id: 'a4c_bench_sw', sprite: 'city_bench_front', x: 815, y: 892, w: 54, h: 28, collisionInset: { left: 6, top: 14, right: 6, bottom: 4 } },
      { id: 'a4c_bench_se', sprite: 'city_bench_front', x: 1530, y: 892, w: 54, h: 28, collisionInset: { left: 6, top: 14, right: 6, bottom: 4 } },
    ],
  },

  area_2e: {
    baseStyle: 'meadow',
    roads: [
      // Poros utama padang rumput membentang Barat (Portal Area 0) ke Timur.
      { x: 0, y: 620, w: 7200, h: 92, style: 'dirt' },
      // Tiga cabang utara lurus sejajar persis sumbu Portal Area 2A, 2B, & 2C
      { x: 1156, y: 20, w: 88, h: 650, style: 'dirt' },
      { x: 3556, y: 20, w: 88, h: 1310, style: 'dirt' },
      { x: 5956, y: 20, w: 88, h: 650, style: 'dirt' },
    ],
    waterRects: [],
    props: [
      // === GUGUS POHON & BATU ALAMI PADANG RUMPUT LUAS 2E (7200 x 1350) ===
      // Zona Barat (x: 200..1100)
      { id: 'a2e_tree_w1', sprite: 'f4_broad_oak_tree', x: 260, y: 110, w: 118, h: 162, collisionInset: { left: 26, top: 94, right: 26, bottom: 10 } },
      { id: 'a2e_tree_w2', sprite: 'f4_pine_hero', x: 420, y: 140, w: 106, h: 158, collisionInset: { left: 24, top: 96, right: 24, bottom: 10 } },
      { id: 'a2e_tree_w3', sprite: 'f4_blossom_tree', x: 520, y: 920, w: 124, h: 126, collisionInset: { left: 26, top: 68, right: 26, bottom: 10 } },
      { id: 'a2e_tree_w4', sprite: 'f4_oak_hero', x: 860, y: 980, w: 132, h: 142, collisionInset: { left: 28, top: 82, right: 28, bottom: 10 } },
      { id: 'a2e_rock_w1', sprite: 'f4_rock_cluster_low', x: 340, y: 840, w: 92, h: 80, collisionInset: { left: 12, top: 32, right: 12, bottom: 8 } },
      { id: 'a2e_bush_w1', sprite: 'f4_flowering_bush', x: 760, y: 310, w: 54, h: 56 },
      { id: 'a2e_bush_w2', sprite: 'f4_fern_bush', x: 1030, y: 420, w: 46, h: 66 },
      { id: 'a2e_bush_w3', sprite: 'f4_flower_bush_lg', x: 260, y: 490, w: 68, h: 52 },
      // Zona Barat-Tengah (x: 1350..2400)
      { id: 'a2e_tree_1', sprite: 'f4_pine_wide', x: 1520, y: 112, w: 94, h: 142, collisionInset: { left: 22, top: 84, right: 22, bottom: 10 } },
      { id: 'a2e_tree_wm1', sprite: 'f4_oak_lush', x: 1680, y: 170, w: 112, h: 124, collisionInset: { left: 24, top: 68, right: 24, bottom: 10 } },
      { id: 'a2e_tree_wm2', sprite: 'f4_pine_tall_dark', x: 1480, y: 960, w: 112, h: 142, collisionInset: { left: 26, top: 84, right: 26, bottom: 10 } },
      { id: 'a2e_tree_wm3', sprite: 'f4_dark_oak_tree', x: 2240, y: 185, w: 126, h: 132, collisionInset: { left: 26, top: 74, right: 26, bottom: 10 } },
      { id: 'a2e_log_wm1', sprite: 'f4_log_moss', x: 1920, y: 420, w: 118, h: 56, collisionInset: { left: 12, top: 20, right: 12, bottom: 8 } },
      { id: 'a2e_rock_wm1', sprite: 'f4_mossy_stone', x: 1350, y: 800, w: 56, h: 62, collisionInset: { left: 8, top: 24, right: 8, bottom: 6 } },
      { id: 'a2e_bush_wm1', sprite: 'f4_bush_med_1', x: 2140, y: 930, w: 44, h: 54 },
      { id: 'a2e_bush_wm2', sprite: 'f4_flowering_bush', x: 1580, y: 510, w: 54, h: 56 },
      { id: 'a2e_bush_wm3', sprite: 'f4_fern_bush', x: 1760, y: 760, w: 46, h: 66 },
      // Zona Tengah (x: 2450..4650)
      { id: 'a2e_tree_3', sprite: 'f4_blossom_tree', x: 2500, y: 135, w: 124, h: 126, collisionInset: { left: 26, top: 68, right: 26, bottom: 10 } },
      { id: 'a2e_tree_c1', sprite: 'f4_broad_oak_tree', x: 2680, y: 970, w: 118, h: 162, collisionInset: { left: 26, top: 94, right: 26, bottom: 10 } },
      { id: 'a2e_tree_c2', sprite: 'f4_tall_green_tree', x: 3320, y: 160, w: 92, h: 158, collisionInset: { left: 22, top: 96, right: 22, bottom: 10 } },
      { id: 'a2e_tree_4', sprite: 'f4_oak_hero', x: 3750, y: 105, w: 132, h: 142, collisionInset: { left: 28, top: 82, right: 28, bottom: 10 } },
      { id: 'a2e_tree_c3', sprite: 'f4_pine_hero', x: 3820, y: 1060, w: 106, h: 158, collisionInset: { left: 24, top: 96, right: 24, bottom: 10 } },
      { id: 'a2e_tree_c4', sprite: 'f4_pine_tall_dark', x: 3250, y: 1040, w: 112, h: 142, collisionInset: { left: 26, top: 84, right: 26, bottom: 10 } },
      { id: 'a2e_tree_c5', sprite: 'f4_blossom_tree', x: 4320, y: 240, w: 124, h: 126, collisionInset: { left: 26, top: 68, right: 26, bottom: 10 } },
      { id: 'a2e_log_c1', sprite: 'f4_log_horiz', x: 2940, y: 785, w: 132, h: 48, collisionInset: { left: 12, top: 18, right: 12, bottom: 8 } },
      { id: 'a2e_rock_c1', sprite: 'f4_boulder', x: 3440, y: 490, w: 66, h: 70, collisionInset: { left: 10, top: 26, right: 10, bottom: 8 } },
      { id: 'a2e_rock_c2', sprite: 'f4_rock_cluster_low', x: 3720, y: 790, w: 92, h: 80, collisionInset: { left: 12, top: 32, right: 12, bottom: 8 } },
      { id: 'a2e_bush_3', sprite: 'f4_fern_bush', x: 3100, y: 390, w: 46, h: 66 },
      { id: 'a2e_bush_4', sprite: 'f4_flower_bush_lg', x: 4480, y: 955, w: 68, h: 52 },
      { id: 'a2e_bush_c1', sprite: 'f4_flowering_bush', x: 3450, y: 770, w: 54, h: 56 },
      { id: 'a2e_bush_c2', sprite: 'f4_flower_bush_lg', x: 4050, y: 490, w: 68, h: 52 },
      // Zona Timur (x: 4750..7050)
      { id: 'a2e_tree_5', sprite: 'f4_tall_green_tree', x: 5050, y: 120, w: 92, h: 158, collisionInset: { left: 22, top: 96, right: 22, bottom: 10 } },
      { id: 'a2e_tree_e1', sprite: 'f4_dark_oak_tree', x: 4820, y: 980, w: 126, h: 132, collisionInset: { left: 26, top: 74, right: 26, bottom: 10 } },
      { id: 'a2e_tree_e2', sprite: 'f4_oak_lush', x: 5420, y: 185, w: 112, h: 124, collisionInset: { left: 24, top: 68, right: 24, bottom: 10 } },
      { id: 'a2e_tree_e3', sprite: 'f4_pine_wide', x: 5620, y: 995, w: 94, h: 142, collisionInset: { left: 22, top: 84, right: 22, bottom: 10 } },
      { id: 'a2e_tree_e4', sprite: 'f4_blossom_tree', x: 6180, y: 205, w: 124, h: 126, collisionInset: { left: 26, top: 68, right: 26, bottom: 10 } },
      { id: 'a2e_tree_6', sprite: 'f4_pine_hero', x: 6500, y: 112, w: 106, h: 158, collisionInset: { left: 24, top: 96, right: 24, bottom: 10 } },
      { id: 'a2e_tree_e5', sprite: 'f4_broad_oak_tree', x: 6840, y: 250, w: 118, h: 162, collisionInset: { left: 26, top: 94, right: 26, bottom: 10 } },
      { id: 'a2e_tree_e6', sprite: 'f4_oak_hero', x: 6880, y: 990, w: 132, h: 142, collisionInset: { left: 28, top: 82, right: 28, bottom: 10 } },
      { id: 'a2e_log_e1', sprite: 'f4_log_diag', x: 5220, y: 815, w: 132, h: 54, collisionInset: { left: 14, top: 20, right: 14, bottom: 8 } },
      { id: 'a2e_rock_e1', sprite: 'f4_rock_cluster_low', x: 5760, y: 460, w: 92, h: 80, collisionInset: { left: 12, top: 32, right: 12, bottom: 8 } },
      { id: 'a2e_rock_e2', sprite: 'f4_mossy_stone', x: 6360, y: 495, w: 56, h: 62, collisionInset: { left: 8, top: 24, right: 8, bottom: 6 } },
      { id: 'a2e_bush_5', sprite: 'f4_flowering_bush', x: 5500, y: 355, w: 54, h: 56 },
      { id: 'a2e_bush_6', sprite: 'f4_fern_bush', x: 6900, y: 920, w: 46, h: 66 },
      { id: 'a2e_bush_e1', sprite: 'f4_flower_bush_lg', x: 4720, y: 500, w: 68, h: 52 },
      { id: 'a2e_bush_e2', sprite: 'f4_flowering_bush', x: 6160, y: 760, w: 54, h: 56 },
    ],
  },
  area_4d: {
    baseStyle: 'meadow',
    roads: [
      // Lingkar & Persimpangan Jalan Aspal + Paving Kanan-Kiri (4800 x 1350 · 2× × 1× Area 00)
      { x: 140, y: 340, w: 4220, h: 164, style: 'asphalt' },
      { x: 140, y: 920, w: 4220, h: 164, style: 'asphalt' },
      { x: 140, y: 48, w: 164, h: 1254, style: 'asphalt' },
      { x: 2318, y: 48, w: 164, h: 1254, style: 'asphalt' },
      { x: 4196, y: 48, w: 164, h: 1254, style: 'asphalt' },
    ],
    waterRects: [],
    props: buildArea4DProps(),
  },
};

export function getAreaSceneProps(areaId: AreaId): ScenePropPlacement[] {
  return AREA_SCENE_LAYOUTS[areaId]?.props || [];
}

export function getTilesetStaticCollisionRects(areaId: AreaId): TilesetCollisionBox[] {
  const cached = tilesetStaticCollisionCache.get(areaId);
  if (cached) return cached;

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
      isWater: true,
    });
  }

  // Kaki Gunung Api aktif di Timur Laut Area 2C & Area 2D
  if (areaId === 'area_2c' || areaId === 'area_2d') {
    rects.push({
      left: 1915,
      top: 135,
      right: 2255,
      bottom: 392,
    });
  }

  tilesetStaticCollisionCache.set(areaId, rects);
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

function renderArea3DTerrain(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  const sandTile = getTilesetSprite('beach_sand_tile');
  const grassTile = getTilesetSprite('beach_grass_tile');

  // 1. Samudera Lepas Luas (3/4 Area: seluruh sisi barat dan seluruh separuh selatan)
  const oceanGrad = ctx.createLinearGradient(0, 0, w * 0.65, h);
  oceanGrad.addColorStop(0, '#073A75');
  oceanGrad.addColorStop(0.5, '#03579E');
  oceanGrad.addColorStop(1, '#042A5B');
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, w, h);

  // Garis arus ombak laut lepas memanjang dari utara ke selatan
  ctx.save();
  ctx.strokeStyle = 'rgba(186, 230, 253, 0.2)';
  ctx.lineWidth = 3;
  for (let row = 110; row < h; row += 165) {
    ctx.beginPath();
    ctx.moveTo(40, row);
    ctx.bezierCurveTo(560, row - 22, 1340, row + 24, w - 40, row - 8);
    ctx.stroke();
  }
  ctx.restore();

  // 2. Kontur 1/4 Daratan Tanjung Bukit di Kuadran Kanan Atas (x: 1180..2400, y: 0..1340)
  const traceHeadland = (pad = 0) => {
    ctx.beginPath();
    ctx.moveTo(1182 - pad, 0);
    ctx.lineTo(w, 0);
    ctx.lineTo(w, 1158 + pad);
    ctx.bezierCurveTo(2120, 1162 + pad, 1890, 1142 + pad, 1742 + pad * 0.7, 1165 + pad);
    ctx.bezierCurveTo(1735 + pad * 0.6, 1265 + pad, 1665 + pad * 0.5, 1342 + pad, 1525, 1345 + pad);
    ctx.bezierCurveTo(1355, 1348 + pad, 1215 - pad * 0.5, 1315 + pad, 1188 - pad, 1185);
    ctx.bezierCurveTo(1176 - pad, 910, 1186 - pad, 440, 1182 - pad, 0);
    ctx.closePath();
  };

  // Perairan dangkal & buih ombak di sekeliling garis pantai tanjung
  ctx.save();
  traceHeadland(62);
  ctx.fillStyle = 'rgba(34, 211, 238, 0.36)';
  ctx.fill();
  traceHeadland(24);
  ctx.fillStyle = 'rgba(224, 242, 254, 0.68)';
  ctx.fill();

  // Hamparan pasir pantai pesisir tanjung
  traceHeadland(0);
  ctx.fillStyle = '#EDD59D';
  ctx.fill();
  ctx.clip();
  ctx.imageSmoothingEnabled = false;
  if (sandTile) {
    for (let sy = 0; sy < 1360; sy += sandTile.height) {
      for (let sx = 1170; sx < w; sx += sandTile.width) {
        ctx.drawImage(sandTile, sx, sy, sandTile.width, sandTile.height);
      }
    }
  }

  // Dataran tinggi bukit hijau terusan Area 3A di bagian dalam tanjung
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(1245, 0);
  ctx.lineTo(w, 0);
  ctx.lineTo(w, 1085);
  ctx.bezierCurveTo(2050, 1088, 1820, 1068, 1690, 1098);
  ctx.bezierCurveTo(1650, 1180, 1595, 1235, 1470, 1238);
  ctx.bezierCurveTo(1320, 1240, 1248, 1170, 1245, 1040);
  ctx.closePath();
  ctx.fillStyle = '#5CA648';
  ctx.fill();
  ctx.clip();
  if (grassTile) {
    for (let gy = 0; gy < 1260; gy += grassTile.height) {
      for (let gx = 1240; gx < w; gx += grassTile.width) {
        ctx.drawImage(grassTile, gx, gy, grassTile.width, grassTile.height);
      }
    }
  }
  ctx.restore();
  ctx.restore();

  // Garis tepi bibir tebing-pasir tanjung
  ctx.save();
  traceHeadland(0);
  ctx.strokeStyle = '#C8A96B';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.restore();

  // 3. Jalur Jalan Bukit & Tanjung Menuju Terowongan Bawah Laut
  renderCleanDirtRoads(ctx, [
    { x: 1420, y: 626, w: 980, h: 92, style: 'dirt' },
    { x: 1420, y: 626, w: 100, h: 590, style: 'dirt' },
  ]);

  // Transisi mulus tanah-pasir-batu di pintu timur menuju jalur pesisir Area 3A
  ctx.save();
  const eastApronGrad = ctx.createLinearGradient(2275, 0, 2400, 0);
  eastApronGrad.addColorStop(0, 'rgba(184, 155, 114, 0)');
  eastApronGrad.addColorStop(0.55, 'rgba(184, 155, 114, 0.65)');
  eastApronGrad.addColorStop(1, 'rgba(217, 190, 143, 0.92)');
  ctx.fillStyle = eastApronGrad;
  ctx.fillRect(2275, 620, 125, 104);
  ctx.strokeStyle = 'rgba(120, 92, 56, 0.32)';
  ctx.lineWidth = 2;
  for (let px = 2310; px <= 2386; px += 26) {
    ctx.fillStyle = 'rgba(148, 163, 184, 0.45)';
    ctx.beginPath();
    ctx.ellipse(px, 650, 9, 6, 0, 0, Math.PI * 2);
    ctx.ellipse(px + 8, 694, 10, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Pelataran batu plaza depan Terowongan Bawah Laut di ujung selatan tanjung
  ctx.save();
  ctx.fillStyle = '#94A3B8';
  ctx.beginPath();
  drawRoundRect(ctx, 1340, 1110, 325, 165, 22);
  ctx.fill();
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = '#CBD5E1';
  ctx.beginPath();
  drawRoundRect(ctx, 1354, 1124, 297, 137, 16);
  ctx.fill();
  ctx.restore();
}

function renderUnderwaterWorldTerrain(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  // 1. Dasar Samudera Dalam (Gradasi biru abyssal -> pirus laut dalam)
  const seaFloorGrad = ctx.createLinearGradient(0, 0, 0, h);
  seaFloorGrad.addColorStop(0, '#0C3D6E');
  seaFloorGrad.addColorStop(0.38, '#08294F');
  seaFloorGrad.addColorStop(1, '#051A36');
  ctx.fillStyle = seaFloorGrad;
  ctx.fillRect(0, 0, w, h);

  // 2. Hamparan Gumuk Pasir Dasar Laut & Palung Bawah Air
  ctx.save();
  ctx.fillStyle = 'rgba(20, 83, 125, 0.42)';
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    const yBase = 160 + i * 210;
    ctx.moveTo(0, yBase);
    ctx.bezierCurveTo(600, yBase - 42, 1650, yBase + 46, w, yBase - 18);
    ctx.lineTo(w, yBase + 90);
    ctx.bezierCurveTo(1650, yBase + 132, 600, yBase + 44, 0, yBase + 86);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // 3. Jalur Pasir Pucat Dasar Laut & Plaza Reruntuhan Kuno di Tengah
  const drawSeaPath = (x: number, y: number, pw: number, ph: number, r = 34) => {
    ctx.save();
    ctx.fillStyle = '#18496E';
    ctx.beginPath();
    drawRoundRect(ctx, x, y, pw, ph, r);
    ctx.fill();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#225E86';
    ctx.beginPath();
    drawRoundRect(ctx, x + 10, y + 10, Math.max(12, pw - 20), Math.max(12, ph - 20), Math.max(8, r - 6));
    ctx.fill();
    ctx.restore();
  };

  drawSeaPath(95, 616, 2120, 118, 42);
  drawSeaPath(1135, 195, 130, 960, 38);
  drawSeaPath(360, 295, 1680, 94, 34);
  drawSeaPath(360, 960, 1680, 94, 34);

  // Ubin batu kuno penuntun di jalur utama dari portal terowongan menuju plaza tengah
  ctx.save();
  for (let sx = 185; sx <= 940; sx += 76) {
    ctx.fillStyle = 'rgba(186, 230, 253, 0.18)';
    ctx.beginPath();
    drawRoundRect(ctx, sx, 646, 38, 58, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(45, 212, 191, 0.24)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  for (let sx = 1458; sx <= 2110; sx += 76) {
    ctx.fillStyle = 'rgba(186, 230, 253, 0.16)';
    ctx.beginPath();
    drawRoundRect(ctx, sx, 646, 38, 58, 10);
    ctx.fill();
  }
  ctx.restore();

  // Plaza Reruntuhan Bawah Laut (Pusat x: 960..1440, y: 455..895)
  ctx.save();
  ctx.fillStyle = '#133C5C';
  ctx.beginPath();
  drawRoundRect(ctx, 975, 455, 450, 440, 44);
  ctx.fill();
  ctx.strokeStyle = 'rgba(45, 212, 191, 0.35)';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Lingkaran ukiran batu kuno di dasar laut
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.32)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(1200, 675, 152, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(45, 212, 191, 0.44)';
  ctx.lineWidth = 2;
  ctx.setLineDash([14, 10]);
  ctx.beginPath();
  ctx.arc(1200, 675, 108, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // 4. Pola riak kaustik statis lembut di lantai samudera
  ctx.save();
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.12)';
  ctx.lineWidth = 2;
  let seed = 88421;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < 42; i++) {
    const cx = 80 + rand() * (w - 160);
    const cy = 80 + rand() * (h - 160);
    const rx = 28 + rand() * 44;
    const ry = 12 + rand() * 20;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, rand() * Math.PI, 0, Math.PI * 2);
    ctx.stroke();
  }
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

  // Pelataran paving masuk dari pintu Poke Market (doorX: 1476, doorY: 490) ke trotoar horizontal (y: 515)
  ctx.save();
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(1434, 486, 84, hY - 486 + 2);
  ctx.strokeStyle = '#64748B';
  ctx.lineWidth = 2;
  ctx.strokeRect(1434, 486, 84, hY - 486);
  ctx.restore();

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

  for (const zx of [148, 520, 1030, 1326, 1476]) {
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
  drawHEdges(1364, 1468);
  drawHEdges(1514, hXEnd - 68);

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
  drawHDashedCenter(1370, 1464);
  drawHDashedCenter(1520, hXEnd - 74);
  ctx.restore();

  // 6. Apron transisi mulus aspal kota -> jalan desa batu-paving di Portal Selatan (Area 0)
  ctx.save();
  const sGrad = ctx.createLinearGradient(0, 1246, 0, 1316);
  sGrad.addColorStop(0, 'rgba(71, 85, 105, 0)');
  sGrad.addColorStop(1, 'rgba(168, 162, 158, 0.58)');
  ctx.fillStyle = sGrad;
  ctx.fillRect(1134, 1246, 118, 70);
  const sSideGrad = ctx.createLinearGradient(0, 1246, 0, 1316);
  sSideGrad.addColorStop(0, 'rgba(203, 213, 225, 0)');
  sSideGrad.addColorStop(1, 'rgba(214, 211, 209, 0.72)');
  ctx.fillStyle = sSideGrad;
  ctx.fillRect(1092, 1246, 42, 70);
  ctx.fillRect(1252, 1246, 42, 70);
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

  // 2. Tiga Jalan Aspal Horizontal Utama (ruas tengah y=570 berlanjut ke Timur menuju Portal Area 1C)
  const hYs = [36, 570, 1055];
  const hXStart = 100;
  const hWidth = 1847;
  const hHeight = 190;
  for (const hy of hYs) {
    const segW = hy === 570 ? 2260 : hWidth;
    if (roadH) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(hXStart, hy, segW, hHeight);
      ctx.clip();
      ctx.imageSmoothingEnabled = false;
      for (let tx = hXStart; tx < hXStart + segW; tx += roadH.width) {
        ctx.drawImage(roadH, tx, hy, roadH.width, hHeight);
      }
      ctx.restore();
    } else {
      ctx.fillStyle = '#C4C4C4';
      ctx.fillRect(hXStart, hy, segW, hHeight);
      ctx.fillStyle = '#4C4C4C';
      ctx.fillRect(hXStart, hy + 51, segW, 98);
    }

    // Marka garis tengah kuning putus-putus di sepanjang jalan horizontal
    ctx.save();
    ctx.strokeStyle = '#C4A763';
    ctx.lineWidth = 4;
    ctx.setLineDash([28, 22]);
    ctx.beginPath();
    ctx.moveTo(hXStart + 52, hy + 103);
    ctx.lineTo(hXStart + segW - (hy === 570 ? 20 : 52), hy + 103);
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

  // 3A. Persimpangan 4-Arah Penuh (termasuk (1745, 570) yang menghubungkan Portal Area 1C di Timur)
  const fullIntersections = [
    { vx: 690, hy: 570 },
    { vx: 1092, hy: 570 },
    { vx: 1745, hy: 570 },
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
      { x: 472, y: 665 },
      { x: 965, y: 665 },
      { x: 1514, y: 665 }, // Penyeberangan tepat di depan Poke Center & Mart
      { x: 2040, y: 665 }, // Penyeberangan menuju Portal Timur Area 1C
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

function renderArea1CTerrain(ctx: CanvasRenderingContext2D, w: number, h: number, hasEastPortalRoad = true): void {
  const splitY = 1350;
  const tallGrass = getTilesetSprite('f4_tall_grass');
  const flowerMeadow = getTilesetSprite('f4_flower_meadow');
  const dirtCrossPlain = getTilesetSprite('f4_dirt_cross_plain');
  const dirtCrossLeaves = getTilesetSprite('f4_dirt_cross_leaves');
  const roadV = getTilesetSprite('metro_road_v');
  const roadVZebra = getTilesetSprite('metro_road_v_zebra');
  const zebraStripes = getTilesetSprite('metro_zebra_stripes');
  const roadH = getTilesetSprite('metro_road_h');
  const roadCross = getTilesetSprite('metro_road_cross');

  // 1. Latar rumput dua zona (Kota Hijau Terang di Atas -> Perbukitan Hijau Pegunungan di Bawah)
  ctx.save();
  const baseGrad = ctx.createLinearGradient(0, splitY - 120, 0, splitY + 140);
  baseGrad.addColorStop(0, '#5CA648');
  baseGrad.addColorStop(1, '#4C8F3F');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, w, h);

  // Nuansa padang berbatu di separuh bawah (y: 1350..2700)
  const rockPatches = [
    { x: 560, y: 1830, rx: 280, ry: 120 },
    { x: 1740, y: 1830, rx: 280, ry: 120 },
    { x: 700, y: 2240, rx: 320, ry: 130 },
    { x: 1720, y: 2240, rx: 320, ry: 130 },
    { x: 1200, y: 2595, rx: 920, ry: 95 },
  ];
  for (const p of rockPatches) {
    const rg = ctx.createRadialGradient(p.x, p.y, 20, p.x, p.y, p.rx);
    rg.addColorStop(0, 'rgba(116, 108, 92, 0.34)');
    rg.addColorStop(1, 'rgba(76, 143, 63, 0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, p.rx, p.ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  if (tallGrass || flowerMeadow) {
    ctx.imageSmoothingEnabled = false;
    ctx.globalAlpha = 0.55;
    let seed = 183749;
    const nextRand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    for (let py = splitY + 60; py < h - 80; py += 210) {
      for (let px = 110; px < w - 120; px += 240) {
        if (nextRand() < 0.35) continue;
        const dx = Math.round(px + (nextRand() - 0.5) * 65);
        const dy = Math.round(py + (nextRand() - 0.5) * 55);
        if (flowerMeadow && nextRand() < 0.45) {
          ctx.drawImage(flowerMeadow, dx, dy, 92, 104);
        } else if (tallGrass) {
          ctx.drawImage(tallGrass, dx, dy, 128, 108);
        }
      }
    }
  }
  ctx.restore();

  // 2. Jaringan Jalan Tanah Perbukitan Separuh Bawah (y: 1350..2700)
  const lowerDirtRoads: AreaRoadSegment[] = [
    { x: 1145, y: 1355, w: 110, h: 1130, style: 'dirt' },
    { x: 240, y: 1580, w: 1920, h: 90, style: 'dirt' },
    { x: 240, y: 1980, w: 1920, h: 90, style: 'dirt' },
    { x: 240, y: 2400, w: 1920, h: 90, style: 'dirt' },
    { x: 240, y: 1580, w: 92, h: 910, style: 'dirt' },
    { x: 2068, y: 1580, w: 92, h: 910, style: 'dirt' },
  ];
  renderCleanDirtRoads(ctx, lowerDirtRoads);

  if (dirtCrossPlain || dirtCrossLeaves) {
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.globalAlpha = 0.72;
    const crossNodes = [
      { x: 1134, y: 1562, leaves: false },
      { x: 1134, y: 1962, leaves: true },
      { x: 1134, y: 2382, leaves: false },
      { x: 220, y: 1562, leaves: true },
      { x: 220, y: 1962, leaves: false },
      { x: 220, y: 2382, leaves: true },
      { x: 2048, y: 1562, leaves: true },
      { x: 2048, y: 1962, leaves: false },
      { x: 2048, y: 2382, leaves: true },
    ];
    for (const c of crossNodes) {
      const sp = c.leaves ? dirtCrossLeaves || dirtCrossPlain : dirtCrossPlain || dirtCrossLeaves;
      if (sp) ctx.drawImage(sp, c.x, c.y, 132, 124);
    }
    ctx.restore();
  }

  // 3. Jaringan Jalan Aspal Perkotaan Tileset-3 di Separuh Atas (y: 0..1380)
  const vSegments = [
    { x: 420, y1: 140, y2: 1230 },
    { x: 1099, y1: 140, y2: 1365 },
    { x: 1778, y1: 140, y2: 1230 },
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

  // Marka garis tepi & garis tengah putus-putus putih pada jalan vertikal utara-selatan
  ctx.save();
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.78)';
  ctx.lineWidth = 2;
  ctx.setLineDash([]);
  for (const seg of vSegments) {
    ctx.beginPath();
    ctx.moveTo(seg.x + 48, seg.y1 + 12);
    ctx.lineTo(seg.x + 48, seg.y2 - 12);
    ctx.moveTo(seg.x + 154, seg.y1 + 12);
    ctx.lineTo(seg.x + 154, seg.y2 - 12);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.85)';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([18, 14]);
  for (const seg of vSegments) {
    ctx.beginPath();
    ctx.moveTo(seg.x + 101, seg.y1 + 12);
    ctx.lineTo(seg.x + 101, seg.y2 - 12);
    ctx.stroke();
  }
  ctx.restore();

  const hRows = [
    { xStart: 420, hy: 140, width: 1560 },
    { xStart: 36, hy: 570, width: hasEastPortalRoad ? 2328 : 1944 }, // Tersambung ke Portal Barat (& Portal Timur jika aktif)
    { xStart: 420, hy: 1040, width: 1560 },
  ];
  for (const hr of hRows) {
    if (roadH) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(hr.xStart, hr.hy, hr.width, 190);
      ctx.clip();
      ctx.imageSmoothingEnabled = false;
      for (let tx = hr.xStart; tx < hr.xStart + hr.width; tx += roadH.width) {
        ctx.drawImage(roadH, tx, hr.hy, roadH.width, 190);
      }
      ctx.restore();
    } else {
      ctx.fillStyle = '#C4C4C4';
      ctx.fillRect(hr.xStart, hr.hy, hr.width, 190);
      ctx.fillStyle = '#4C4C4C';
      ctx.fillRect(hr.xStart, hr.hy + 51, hr.width, 98);
    }

    ctx.save();
    ctx.strokeStyle = '#C4A763';
    ctx.lineWidth = 4;
    ctx.setLineDash([28, 22]);
    ctx.beginPath();
    const endPad = hr.hy === 570 && hasEastPortalRoad ? 18 : 52;
    ctx.moveTo(hr.xStart + (hr.hy === 570 ? 18 : 52), hr.hy + 103);
    ctx.lineTo(hr.xStart + hr.width - endPad, hr.hy + 103);
    ctx.stroke();
    ctx.restore();
  }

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

  // Persimpangan penuh 4-arah
  const fourWayCrosses = [
    { vx: 420, hy: 570 },
    { vx: 1099, hy: 570 },
    { vx: 1099, hy: 1040 },
  ];
  if (hasEastPortalRoad) {
    fourWayCrosses.push({ vx: 1778, hy: 570 });
  }
  for (const inter of fourWayCrosses) {
    drawClippedCross(inter.vx, inter.hy, inter.vx - 47, inter.hy - 51, 295, 284);
  }

  // Pertigaan T Atas Tengah (1099, 140)
  {
    const vx = 1099;
    const hy = 140;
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

  // Pertigaan T Kanan Tengah (1778, 570) hanya bila tidak menerus ke Portal Timur
  if (!hasEastPortalRoad) {
    const vx = 1778;
    const hy = 570;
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

  // Empat Sudut Siku L Tertutup untuk Kotak Jalan Kota
  const drawCityLCorner = (vx: number, hy: number, corner: 'nw' | 'ne' | 'sw' | 'se') => {
    const isWest = corner === 'nw' || corner === 'sw';
    const isNorth = corner === 'nw' || corner === 'ne';
    ctx.save();
    ctx.fillStyle = '#BFBFBD';
    ctx.fillRect(vx, hy, 202, 190);
    ctx.fillStyle = '#7A7A78';
    if (isWest) ctx.fillRect(vx, hy, 2, 190);
    else ctx.fillRect(vx + 200, hy, 2, 190);
    if (isNorth) ctx.fillRect(vx, hy, 202, 2);
    else ctx.fillRect(vx, hy + 188, 202, 2);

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

    const innerClipX = isWest ? vx + 145 : vx;
    const innerClipY = isNorth ? hy + 138 : hy;
    drawClippedCross(vx, hy, innerClipX, innerClipY, isWest ? 57 : 58, isNorth ? 52 : 62);
  };

  drawCityLCorner(420, 140, 'nw');
  drawCityLCorner(1778, 140, 'ne');
  drawCityLCorner(420, 1040, 'sw');
  drawCityLCorner(1778, 1040, 'se');

  // Zebra Cross kota & transisi aspal-ke-jalan-tanah perbukitan (y: 1335..1385)
  if (roadVZebra) {
    for (const vz of [
      { x: 1099, y: 400 },
      { x: 1099, y: 885 },
      { x: 1099, y: 1248 },
    ]) {
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(roadVZebra, vz.x, vz.y, 202, 105);
      ctx.restore();
    }
  }
  if (zebraStripes) {
    const hZebras = [
      { x: 255, y: 665 },
      { x: 850, y: 665 },
      { x: 1525, y: 665 },
      { x: 850, y: 1135 },
      { x: 1525, y: 1135 },
    ];
    if (hasEastPortalRoad) {
      hZebras.push({ x: 2145, y: 665 });
    }
    for (const hz of hZebras) {
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.translate(hz.x, hz.y);
      ctx.rotate(Math.PI / 2);
      ctx.drawImage(zebraStripes, -44, -22, 88, 44);
      ctx.restore();
    }
  }

  // Apron transisi batu & tanah menghubungkan ujung aspal (1099..1301) ke jalur tanah perbukitan (1145..1255)
  ctx.save();
  const transGrad = ctx.createLinearGradient(0, 1340, 0, 1405);
  transGrad.addColorStop(0, '#4C4C4C');
  transGrad.addColorStop(0.45, '#8B857B');
  transGrad.addColorStop(1, 'rgba(196, 158, 108, 0)');
  ctx.fillStyle = transGrad;
  ctx.beginPath();
  ctx.moveTo(1147, 1340);
  ctx.lineTo(1253, 1340);
  ctx.lineTo(1255, 1405);
  ctx.lineTo(1145, 1405);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function renderArea3CoastalTerrainAndRoads(ctx: CanvasRenderingContext2D): void {
  const sandTile = getTilesetSprite('beach_sand_tile');
  const harborBayBasin = getTilesetSprite('harbor_bay_basin');
  const boardwalkClean = getTilesetSprite('harbor_boardwalk_clean');
  const pierStairs = getTilesetSprite('harbor_pier_stairs');
  const pierT = getTilesetSprite('harbor_pier_t');

  // 1. Hamparan Pantai Berpasir Tropis (Barat Daya: x = 0..1095, y = 520..1040)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, 520);
  ctx.bezierCurveTo(260, 515, 520, 560, 680, 558);
  ctx.lineTo(1095, 558);
  ctx.lineTo(1095, 1035);
  ctx.lineTo(0, 1035);
  ctx.closePath();
  ctx.fillStyle = '#EDD59D';
  ctx.fill();
  if (sandTile) {
    ctx.clip();
    ctx.imageSmoothingEnabled = false;
    for (let sy = 512; sy < 1040; sy += sandTile.height) {
      for (let sx = 0; sx < 1100; sx += sandTile.width) {
        ctx.drawImage(sandTile, sx, sy, sandTile.width, sandTile.height);
      }
    }
  }
  ctx.restore();

  // 1b. Jalur Batu-Pasir Celah Tebing Barat (x: 0..680) menuju Area 3D
  ctx.save();
  ctx.fillStyle = '#B89B72';
  ctx.beginPath();
  drawRoundRect(ctx, -10, 616, 695, 112, 18);
  ctx.fill();
  ctx.fillStyle = '#D9BE8F';
  ctx.fillRect(0, 628, 675, 88);
  // Transisi batu-paving halus menuju bundaran aspal barat (x: 590..680)
  const westJoinGrad = ctx.createLinearGradient(580, 0, 680, 0);
  westJoinGrad.addColorStop(0, 'rgba(217, 190, 143, 0)');
  westJoinGrad.addColorStop(1, 'rgba(148, 163, 184, 0.78)');
  ctx.fillStyle = westJoinGrad;
  ctx.fillRect(580, 626, 100, 92);
  ctx.fillStyle = 'rgba(120, 113, 108, 0.42)';
  for (let cx = 560; cx <= 645; cx += 24) {
    ctx.beginPath();
    ctx.ellipse(cx, 646, 9, 6, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 10, 696, 9, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(120, 92, 56, 0.45)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 626);
  ctx.lineTo(640, 626);
  ctx.moveTo(0, 718);
  ctx.lineTo(640, 718);
  ctx.stroke();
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

  // Jalur penghubung paving rapi dari trotoar atas ke pintu Poke Training Center Area 3 (doorX: 688, doorY: 582)
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(648, 582, 80, hY - 582 + 2);
  ctx.strokeStyle = '#64748B';
  ctx.lineWidth = 2;
  ctx.strokeRect(648, 582, 80, hY - 582);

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

  // 7f. Apron transisi halus ke jalan desa Area 0 di gerbang utara
  ctx.save();
  const northGrad = ctx.createLinearGradient(0, 36, 0, 102);
  northGrad.addColorStop(0, 'rgba(168, 162, 158, 0.62)');
  northGrad.addColorStop(1, 'rgba(71, 85, 105, 0)');
  ctx.fillStyle = northGrad;
  ctx.fillRect(1134, 36, 118, 66);
  ctx.restore();
}

function getArea3BShorelineX(y: number): number {
  // Tanjung/tanggul utara yang menampung poros jalan ke Area 2E (x: 1200, y: 0..560)
  if (y < 548) {
    return 1284 + Math.sin(y * 0.011) * 6;
  }
  if (y < 618) {
    const k = (y - 548) / 70;
    const smooth = k * k * (3 - 2 * k);
    return 1286 - smooth * 144;
  }
  if (y < 835) {
    return 1142;
  }
  if (y < 1125) {
    const t = Math.sin(((y - 835) / 290) * Math.PI);
    return 1146 + t * 96;
  }
  if (y < 1200) {
    const k = (y - 1125) / 75;
    return 1152 - k * 294;
  }
  return 858 + Math.sin(y * 0.022) * 10;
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

  // Tanggul beton (seawall) di sisi timur tanjung utara menuju jembatan timur
  ctx.save();
  ctx.fillStyle = '#94A3B8';
  ctx.beginPath();
  ctx.moveTo(1270, 0);
  for (let y = 0; y <= 618; y += 16) {
    ctx.lineTo(getArea3BShorelineX(y) + 4, y);
  }
  ctx.lineTo(1142, 622);
  ctx.lineTo(1126, 622);
  for (let y = 618; y >= 0; y -= 16) {
    ctx.lineTo(getArea3BShorelineX(y) - 14, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 2.5;
  ctx.stroke();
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

  // 5b. Cabang Aspal Utara menuju Portal Area 2E (x = 1144..1256, y = 0..622)
  ctx.save();
  const nRoadX = 1144;
  const nRoadW = 112;
  const nSw = 16;
  // Trotoar paving
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(nRoadX, 0, nRoadW, 624);
  // Sambungan sudut ke jalan utama horizontal & pangkal jembatan
  ctx.fillRect(1070, 594, 186, 30);
  ctx.strokeStyle = 'rgba(100, 116, 139, 0.25)';
  ctx.lineWidth = 1;
  for (let gy = 0; gy <= 616; gy += 32) {
    ctx.beginPath();
    ctx.moveTo(nRoadX, gy);
    ctx.lineTo(nRoadX + nSw, gy);
    ctx.moveTo(nRoadX + nRoadW - nSw, gy);
    ctx.lineTo(nRoadX + nRoadW, gy);
    ctx.stroke();
  }
  ctx.strokeStyle = '#64748B';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(nRoadX, 0);
  ctx.lineTo(nRoadX, 596);
  ctx.moveTo(nRoadX + nRoadW, 0);
  ctx.lineTo(nRoadX + nRoadW, 622);
  ctx.stroke();

  // Badan aspal utara
  ctx.fillStyle = '#374151';
  ctx.fillRect(nRoadX + nSw, 0, nRoadW - nSw * 2, 622);
  // Apron transisi aspal menuju jembatan boardwalk timur
  ctx.fillRect(1076, 608, 164, 16);
  ctx.strokeStyle = '#64748B';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(nRoadX + nSw, 0);
  ctx.lineTo(nRoadX + nSw, 608);
  ctx.moveTo(nRoadX + nRoadW - nSw, 0);
  ctx.lineTo(nRoadX + nRoadW - nSw, 622);
  ctx.stroke();

  // Marka tengah putih putus-putus
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.85)';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([18, 14]);
  ctx.beginPath();
  ctx.moveTo(1200, 92);
  ctx.lineTo(1200, 604);
  ctx.stroke();
  ctx.setLineDash([]);

  // Transisi mulus aspal pesisir -> jalan tanah padang rumput Area 2E di gerbang utara
  const nTransGrad = ctx.createLinearGradient(0, 0, 0, 96);
  nTransGrad.addColorStop(0, 'rgba(196, 158, 108, 0.9)');
  nTransGrad.addColorStop(0.55, 'rgba(156, 163, 175, 0.55)');
  nTransGrad.addColorStop(1, 'rgba(55, 65, 81, 0)');
  ctx.fillStyle = nTransGrad;
  ctx.fillRect(nRoadX + 4, 0, nRoadW - 8, 96);
  ctx.fillStyle = 'rgba(120, 113, 108, 0.45)';
  for (let py = 18; py <= 72; py += 26) {
    ctx.beginPath();
    ctx.ellipse(1176, py, 9, 6, 0, 0, Math.PI * 2);
    ctx.ellipse(1224, py + 10, 9, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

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

  // 6. JALUR PAPAN KAYU & DERMAGA SELATAN MENUJU KAPAL AREA 3C (x = 922..1012, y = 746..1255)
  ctx.save();
  // Jalan setapak papan dari jalan aspal selatan menuju dermaga selatan
  if (boardwalkClean) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
    ctx.fillRect(928, 746, 78, 344);
    for (let by = 746; by < 1085; by += 88) {
      ctx.save();
      ctx.translate(967, by + 44);
      ctx.rotate(Math.PI / 2);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(boardwalkClean, -48, -36, 96, 72);
      ctx.restore();
    }
  } else {
    ctx.fillStyle = '#A07449';
    ctx.fillRect(932, 746, 70, 340);
  }

  // Dinding penahan ombak beton di pangkal dermaga selatan
  ctx.fillStyle = '#94A3B8';
  ctx.fillRect(904, 1072, 126, 22);
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 3;
  ctx.strokeRect(904, 1072, 126, 22);

  // Dek dermaga selatan di atas air teluk (x = 922..1012, y = 1090..1255)
  ctx.fillStyle = 'rgba(15, 23, 42, 0.34)';
  ctx.fillRect(926, 1094, 92, 168);
  if (boardwalkClean) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(922, 1090, 90, 165);
    ctx.clip();
    for (let by = 1090; by < 1255; by += 84) {
      ctx.save();
      ctx.translate(967, by + 42);
      ctx.rotate(Math.PI / 2);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(boardwalkClean, -46, -45, 92, 90);
      ctx.restore();
    }
    ctx.restore();
  } else {
    ctx.fillStyle = '#9A7148';
    ctx.fillRect(922, 1090, 90, 165);
  }
  ctx.strokeStyle = '#5C3D24';
  ctx.lineWidth = 3;
  ctx.strokeRect(922, 1090, 90, 165);

  // Tiang pancang kayu & tambatan kapal di tepi dermaga selatan
  const pilings = [
    { px: 922, py: 1125 },
    { px: 922, py: 1190 },
    { px: 922, py: 1248 },
    { px: 1012, py: 1125 },
    { px: 1012, py: 1190 },
    { px: 1012, py: 1248 },
  ];
  for (const p of pilings) {
    ctx.fillStyle = '#451A03';
    ctx.beginPath();
    ctx.arc(p.px, p.py, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();
}

function renderArea3CIslandTerrain(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  const sandTile = getTilesetSprite('beach_sand_tile');
  const grassTile = getTilesetSprite('beach_grass_tile');
  const tallGrass = getTilesetSprite('f4_tall_grass');
  const flowerMeadow = getTilesetSprite('f4_flower_meadow');
  const boardwalkClean = getTilesetSprite('harbor_boardwalk_clean');

  // 1. Samudera biru yang mengelilingi seluruh pulau (2400 x 2700)
  const oceanGrad = ctx.createRadialGradient(w * 0.5, h * 0.5, 420, w * 0.5, h * 0.5, 1650);
  oceanGrad.addColorStop(0, '#0EA5E9');
  oceanGrad.addColorStop(0.65, '#0284C7');
  oceanGrad.addColorStop(1, '#073B75');
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, w, h);

  // Garis arus ombak laut lembut di sekeliling samudera
  ctx.save();
  ctx.strokeStyle = 'rgba(186, 230, 253, 0.22)';
  ctx.lineWidth = 3;
  for (let row = 90; row < h; row += 160) {
    ctx.beginPath();
    ctx.moveTo(40, row);
    ctx.bezierCurveTo(640, row - 18, 1760, row + 18, w - 40, row - 6);
    ctx.stroke();
  }
  ctx.restore();

  // 2. Kontur pulau tropis utama (x: 270..2130, y: 255..2445)
  const traceIslandCoast = (inset = 0) => {
    const ix = 270 + inset;
    const iy = 255 + inset;
    const iw = 1860 - inset * 2;
    const ih = 2190 - inset * 2;
    ctx.beginPath();
    drawRoundRect(ctx, ix, iy, iw, ih, Math.max(40, 150 - inset));
  };

  // Perairan dangkal pirus & buih ombak pantai
  ctx.save();
  traceIslandCoast(-54);
  ctx.fillStyle = 'rgba(34, 211, 238, 0.44)';
  ctx.fill();
  traceIslandCoast(-22);
  ctx.fillStyle = 'rgba(224, 242, 254, 0.76)';
  ctx.fill();

  // Hamparan pasir pantai (tileset-5)
  traceIslandCoast(0);
  ctx.fillStyle = '#EDD59D';
  ctx.fill();
  ctx.clip();
  ctx.imageSmoothingEnabled = false;
  if (sandTile) {
    for (let sy = 250; sy < 2460; sy += sandTile.height) {
      for (let sx = 260; sx < 2145; sx += sandTile.width) {
        ctx.drawImage(sandTile, sx, sy, sandTile.width, sandTile.height);
      }
    }
  }

  // Hamparan padang rumput hijau tropis di bagian dalam pulau
  ctx.save();
  ctx.beginPath();
  drawRoundRect(ctx, 375, 365, 1650, 1970, 125);
  ctx.fillStyle = '#5CA648';
  ctx.fill();
  ctx.clip();
  if (grassTile) {
    for (let gy = 360; gy < 2345; gy += grassTile.height) {
      for (let gx = 370; gx < 2035; gx += grassTile.width) {
        ctx.drawImage(grassTile, gx, gy, grassTile.width, grassTile.height);
      }
    }
  }
  if (tallGrass || flowerMeadow) {
    ctx.globalAlpha = 0.56;
    let seed = 948271;
    const nextRand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    for (let py = 440; py < 2260; py += 220) {
      for (let px = 450; px < 1940; px += 240) {
        if (px > 920 && px < 1480 && py > 1060 && py < 1620) continue;
        if (nextRand() < 0.34) continue;
        const dx = Math.round(px + (nextRand() - 0.5) * 60);
        const dy = Math.round(py + (nextRand() - 0.5) * 50);
        if (flowerMeadow && nextRand() < 0.45) {
          ctx.drawImage(flowerMeadow, dx, dy, 92, 104);
        } else if (tallGrass) {
          ctx.drawImage(tallGrass, dx, dy, 128, 108);
        }
      }
    }
  }
  ctx.restore();
  ctx.restore();

  // Garis pantai berpasir basah di tepi pulau
  ctx.save();
  traceIslandCoast(0);
  ctx.strokeStyle = '#C8A96B';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.restore();

  // 3. Jaringan jalan tanah menghubungkan dermaga, alun-alun pusat & 4 kuadran pulau
  const islandDirtRoads: AreaRoadSegment[] = [
    { x: 318, y: 1304, w: 667, h: 92, style: 'dirt' },
    { x: 1420, y: 1304, w: 540, h: 92, style: 'dirt' },
    { x: 1154, y: 490, w: 92, h: 650, style: 'dirt' },
    { x: 1154, y: 1560, w: 92, h: 650, style: 'dirt' },
    { x: 510, y: 780, w: 1380, h: 78, style: 'dirt' },
    { x: 510, y: 1700, w: 1380, h: 78, style: 'dirt' },
  ];
  renderCleanDirtRoads(ctx, islandDirtRoads);

  // Ambang pasir & batu halus penghubung ujung jalan tanah barat dengan dermaga kayu
  ctx.save();
  const dockJoinGrad = ctx.createLinearGradient(320, 0, 396, 0);
  dockJoinGrad.addColorStop(0, 'rgba(148, 163, 184, 0.72)');
  dockJoinGrad.addColorStop(1, 'rgba(196, 158, 108, 0)');
  ctx.fillStyle = dockJoinGrad;
  ctx.fillRect(320, 1302, 76, 96);
  ctx.restore();

  // 4. Alun-Alun Batu Pusat Pulau untuk 1 Gedung Tinggi (x = 980..1420, y = 1140..1560)
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
  ctx.beginPath();
  drawRoundRect(ctx, 976, 1144, 448, 428, 28);
  ctx.fill();

  ctx.fillStyle = '#CBD5E1';
  ctx.beginPath();
  drawRoundRect(ctx, 980, 1140, 440, 420, 26);
  ctx.fill();
  ctx.strokeStyle = '#64748B';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = '#94A3B8';
  ctx.beginPath();
  drawRoundRect(ctx, 998, 1158, 404, 384, 20);
  ctx.fill();

  ctx.strokeStyle = 'rgba(248, 250, 252, 0.35)';
  ctx.lineWidth = 2;
  for (let gx = 1040; gx < 1400; gx += 64) {
    ctx.beginPath();
    ctx.moveTo(gx, 1164);
    ctx.lineTo(gx, 1536);
    ctx.stroke();
  }
  for (let gy = 1200; gy < 1540; gy += 64) {
    ctx.beginPath();
    ctx.moveTo(1004, gy);
    ctx.lineTo(1396, gy);
    ctx.stroke();
  }
  ctx.restore();

  // 5. Dermaga Kayu Barat Pulau Area 3C tempat Kapal bersandar (x = 186..330, y = 1280..1405)
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.34)';
  ctx.fillRect(190, 1286, 146, 128);
  if (boardwalkClean) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(186, 1280, 144, 125);
    ctx.clip();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(boardwalkClean, 184, 1280, 148, 125);
    ctx.restore();
  } else {
    ctx.fillStyle = '#9A7148';
    ctx.fillRect(186, 1280, 144, 125);
  }
  ctx.strokeStyle = '#5C3D24';
  ctx.lineWidth = 3;
  ctx.strokeRect(186, 1280, 144, 125);

  // Dinding batu penahan pantai di pangkal dermaga barat
  ctx.fillStyle = '#94A3B8';
  ctx.fillRect(320, 1266, 22, 152);
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 3;
  ctx.strokeRect(320, 1266, 22, 152);

  const westPilings = [
    { px: 192, py: 1284 },
    { px: 255, py: 1284 },
    { px: 192, py: 1402 },
    { px: 255, py: 1402 },
  ];
  for (const p of westPilings) {
    ctx.fillStyle = '#451A03';
    ctx.beginPath();
    ctx.arc(p.px, p.py, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();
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
      { x: 30, y: 30, w: 1095, h: 2640 },
      { x: 1260, y: 30, w: 1110, h: 420 },
      { x: 1260, y: 565, w: 305, h: 485 },
      { x: 1915, y: 565, w: 100, h: 485 },
      { x: 1260, y: 740, w: 750, h: 310 },
      { x: 2125, y: 455, w: 245, h: 595 },
      { x: 1260, y: 1165, w: 1110, h: 155 },
      { x: 1260, y: 1325, w: 1110, h: 1335 },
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
      [1330, 145], [1415, 168], [1560, 165], [2205, 125], [2225, 360], [2200, 150], [2280, 325],
      [1295, 600], [1495, 620], [1505, 965], [1660, 775], [1940, 860], [2185, 645], [2265, 945],
      [1345, 1210], [1685, 1235], [1935, 1225], [2245, 1230],
      [220, 1480], [520, 1615], [930, 1435], [1450, 1490], [1775, 1640], [2150, 1530],
      [360, 1900], [750, 2085], [1510, 1940], [1935, 2150], [480, 2420], [1260, 2485], [2070, 2390],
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

  // 1. Sumbu vertikal utama: x=1137..1249 (w=112), y=40..2660
  // 2. Cabang Timur Tengah (Rumah Player): x=1137..2117 (w=980), y=460..556 (h=96)
  // 3. Jalur vertikal halaman timur: x=2021..2117 (w=96), y=460..1156 (h=696)
  // 4. Cabang Timur Bawah (Portal 2A): x=1137..2320 (w=1183), y=1060..1156 (h=96)
  // 5. Cabang Timur Selatan (Portal 2E): x=1137..2320 (w=1183), y=1852..1948 (h=96)
  const sw = 14; // Lebar trotoar paving di kedua sisi jalan

  const sidewalkSegments = [
    { x: 1137, y: 40, w: 112, h: 2620, r: 16 },
    { x: 1137, y: 460, w: 980, h: 96, r: 22 },
    // Halaman paving kompleks Rumah Coklat, Rumah Player, dan kebun bersama
    { x: 1335, y: 394, w: 850, h: 84, r: 18 },
    // Jalur paving ke pintu Rumah Player (doorX: 1629, doorY: 397)
    { x: 1595, y: 394, w: 68, h: 72, r: 10 },
    // Jalur paving ke pintu Lahan Sewaan 00 (doorX: 1034, doorY: 691)
    { x: 1004, y: 691, w: 140, h: 52, r: 10 },
    { x: 2021, y: 460, w: 96, h: 696, r: 22 },
    { x: 1137, y: 1060, w: 1183, h: 96, r: 16 },
    { x: 1137, y: 1852, w: 1183, h: 96, r: 16 },
  ];

  const asphaltSegments = [
    { x: 1137 + sw, y: 40 + sw, w: 112 - sw * 2, h: 2620 - sw * 2, r: 10 },
    { x: 1137 + sw, y: 460 + sw, w: 980 - sw * 2, h: 96 - sw * 2, r: 14 },
    { x: 2021 + sw, y: 460 + sw, w: 96 - sw * 2, h: 696 - sw * 2, r: 14 },
    { x: 1137 + sw, y: 1060 + sw, w: 1183 - sw * 2, h: 96 - sw * 2, r: 10 },
    { x: 1137 + sw, y: 1852 + sw, w: 1183 - sw * 2, h: 96 - sw * 2, r: 10 },
  ];

  // Bundaran ujung timur (Portal 2A di 2320, 1108 & Portal 2E di 2320, 1900)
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
  drawRealisticTurnaroundRoundabout(
    ctx,
    2320,
    1900,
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
  for (let gx = 1000; gx <= 2360; gx += 32) {
    ctx.beginPath();
    ctx.moveTo(gx, 40);
    ctx.lineTo(gx, 2660);
    ctx.stroke();
  }
  for (let gy = 40; gy <= 2660; gy += 32) {
    ctx.beginPath();
    ctx.moveTo(1000, gy);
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
  // Simpang T Portal 2E (1235, 1866) & (1235, 1934)
  drawFillet(1235, 1866, 1, -1);
  drawFillet(1235, 1934, 1, 1);
  // Simpang T Halaman Timur (2035, 1074) & (2103, 1074)
  drawFillet(2035, 1074, -1, -1);
  drawFillet(2103, 1074, 1, -1);
  // Sudut dalam belokan L Rumah->Halaman Timur (2035, 542)
  drawFillet(2035, 542, -1, 1);
  ctx.restore();

  // Gambar ulang bundaran Portal 2A & Portal 2E lalu buka mulut aspalnya agar menyatu mulus
  for (const ry of [1108, 1900]) {
    drawRealisticTurnaroundRoundabout(
      ctx,
      2320,
      ry,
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
    ctx.fillRect(2260, ry - 33, 44, 66);
    // Transisi batu-paving -> tanah hutan/padang rumput di gerbang timur
    const eGrad = ctx.createLinearGradient(2320, 0, 2400, 0);
    eGrad.addColorStop(0, 'rgba(136, 110, 77, 0)');
    eGrad.addColorStop(0.55, 'rgba(156, 134, 96, 0.58)');
    eGrad.addColorStop(1, 'rgba(196, 158, 108, 0.88)');
    ctx.fillStyle = eGrad;
    ctx.fillRect(2320, ry - 44, 80, 88);
    ctx.fillStyle = 'rgba(120, 113, 108, 0.45)';
    for (let px = 2342; px <= 2386; px += 22) {
      ctx.beginPath();
      ctx.ellipse(px, ry - 18, 8, 5.5, 0, 0, Math.PI * 2);
      ctx.ellipse(px + 6, ry + 18, 8, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Transisi lembut ke aspal kota (Utara Area 1 & Selatan Area 3A)
  ctx.save();
  const nCityGrad = ctx.createLinearGradient(0, 40, 0, 102);
  nCityGrad.addColorStop(0, 'rgba(55, 65, 81, 0.55)');
  nCityGrad.addColorStop(1, 'rgba(71, 85, 105, 0)');
  ctx.fillStyle = nCityGrad;
  ctx.fillRect(1151, 40, 84, 62);
  const sCityGrad = ctx.createLinearGradient(0, 2598, 0, 2660);
  sCityGrad.addColorStop(0, 'rgba(71, 85, 105, 0)');
  sCityGrad.addColorStop(1, 'rgba(55, 65, 81, 0.55)');
  ctx.fillStyle = sCityGrad;
  ctx.fillRect(1151, 2598, 84, 62);
  ctx.restore();

  // Zebra cross minimalis di simpang desa dan depan kompleks Rumah Player / kebun bersama
  drawCleanCrosswalkBars(ctx, 1629, 480, 536, 5);
  drawCleanCrosswalkBars(ctx, 1955, 480, 536, 5);
  drawCleanCrosswalkBars(ctx, 1280, 1080, 1136, 5);
  drawCleanCrosswalkBars(ctx, 1280, 1872, 1928, 5);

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
  ctx.lineTo(1193, 1858);
  ctx.moveTo(1193, 1942);
  ctx.lineTo(1193, 2580);
  ctx.stroke();

  // Horizontal tengah (y=508)
  ctx.beginPath();
  ctx.moveTo(1245, 508);
  ctx.lineTo(1618, 508);
  ctx.moveTo(1670, 508);
  ctx.lineTo(1944, 508);
  ctx.moveTo(1996, 508);
  ctx.lineTo(2062, 508);
  ctx.stroke();

  // Vertikal timur (x=2069)
  ctx.beginPath();
  ctx.moveTo(2069, 520);
  ctx.lineTo(2069, 1066);
  ctx.stroke();

  // Horizontal bawah (y=1108) & cabang Portal 2E (y=1900)
  ctx.beginPath();
  ctx.moveTo(1320, 1108);
  ctx.lineTo(2028, 1108);
  ctx.moveTo(2110, 1108);
  ctx.lineTo(2265, 1108);
  ctx.moveTo(1320, 1900);
  ctx.lineTo(2265, 1900);
  ctx.stroke();
  ctx.restore();
}

function getArea2RiverCenterX(areaId: 'area_2a' | 'area_2b' | 'area_2c' | 'area_2d', y: number): number {
  if (areaId === 'area_2a' || areaId === 'area_2b') {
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
  areaId: 'area_2a' | 'area_2b' | 'area_2c' | 'area_2d'
): void {
  const isHighland = areaId === 'area_2c' || areaId === 'area_2d';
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
  const riverScale = areaId === 'area_2c' ? 14 : 0;
  traceRiver();
  ctx.strokeStyle = '#3D6F34';
  ctx.lineWidth = 122 - riverScale;
  ctx.stroke();

  traceRiver();
  ctx.strokeStyle = '#6B573C';
  ctx.lineWidth = 104 - riverScale;
  ctx.stroke();

  traceRiver();
  ctx.strokeStyle = '#2C6B96';
  ctx.lineWidth = 88 - riverScale;
  ctx.stroke();

  traceRiver();
  ctx.strokeStyle = '#3B81B2';
  ctx.lineWidth = 78 - riverScale;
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
  const crossingYs = isHighland ? [359, 679, 1102] : [225, 373, 677, 1177];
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
          { x: 520, y: 632, kind: 'plain' },
          { x: 710, y: 610, kind: 'plain' },
          { x: 960, y: 632, kind: 'leaves' },
          { x: 710, y: 300, kind: 'leaves' },
          { x: 1418, y: 632, kind: 'plain' },
          ...(areaId === 'area_2c' ? [{ x: 1920, y: 632, kind: 'leaves' as const }] : []),
          { x: 1418, y: 880, kind: 'leaves' },
          { x: 1418, y: 1030, kind: 'plain' },
          { x: 1750, y: 1030, kind: 'leaves' },
          { x: 2042, y: 1030, kind: 'plain' },
          { x: 2042, y: 740, kind: 'leaves' },
        ]
      : [
          { x: 220, y: 632, kind: 'leaves' },
          { x: 495, y: 610, kind: 'plain' },
          { x: 495, y: 318, kind: 'leaves' },
          { x: 800, y: 632, kind: 'plain' },
          { x: 1148, y: 610, kind: 'leaves' },
          { x: 1148, y: 318, kind: 'plain' },
          { x: 1468, y: 632, kind: 'plain' },
          { x: 1468, y: 920, kind: 'leaves' },
          { x: 1468, y: 1106, kind: 'plain' },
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

  // 4. Gunung Api Aktif khusus di Timur Laut Area 2C & Area 2D
  if (isHighland) {
    drawVolcanoPeakArea2B(ctx);
  }
}

function renderArea2EMeadowTerrain(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  const grassTile = getTilesetSprite('tile_grass');
  const tallGrass = getTilesetSprite('f4_tall_grass');
  const flowerMeadow = getTilesetSprite('f4_flower_meadow');
  const dirtCrossPlain = getTilesetSprite('f4_dirt_cross_plain');
  const dirtCrossLeaves = getTilesetSprite('f4_dirt_cross_leaves');

  // 1. Lantai padang rumput cerah (7200 x 1350)
  ctx.fillStyle = '#579E44';
  ctx.fillRect(0, 0, w, h);

  if (grassTile) {
    ctx.save();
    const gp = ctx.createPattern(grassTile, 'repeat');
    if (gp) {
      ctx.globalAlpha = 0.28;
      ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = gp;
      ctx.fillRect(0, 0, w, h);
    }
    ctx.restore();
  }

  if (tallGrass) {
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.globalAlpha = 0.26;
    const bays = [
      { x: 160, y: 120, w: 920, h: 440 },
      { x: 1320, y: 110, w: 2140, h: 450 },
      { x: 3720, y: 110, w: 2140, h: 450 },
      { x: 6120, y: 120, w: 920, h: 440 },
      { x: 180, y: 760, w: 3260, h: 460 },
      { x: 3760, y: 760, w: 3260, h: 460 },
    ];
    for (const b of bays) {
      ctx.save();
      ctx.beginPath();
      drawRoundRect(ctx, b.x, b.y, b.w, b.h, 36);
      ctx.clip();
      for (let ty = b.y; ty < b.y + b.h; ty += 128) {
        for (let tx = b.x; tx < b.x + b.w; tx += 156) {
          ctx.drawImage(tallGrass, tx, ty, 158, 132);
        }
      }
      ctx.restore();
    }
    ctx.restore();
  }

  if (flowerMeadow) {
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.globalAlpha = 0.78;
    let seed = 41297;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    for (let px = 220; px < w - 180; px += 380) {
      for (const pyBase of [260, 440, 860, 1080]) {
        if (Math.abs(px - 1200) < 120 || Math.abs(px - 3600) < 120 || Math.abs(px - 6000) < 120) {
          continue;
        }
        if (rand() < 0.32) continue;
        ctx.drawImage(
          flowerMeadow,
          Math.round(px + (rand() - 0.5) * 90),
          Math.round(pyBase + (rand() - 0.5) * 55),
          94,
          104
        );
      }
    }
    ctx.restore();
  }

  // 2. Jaringan jalan tanah utama menghubungkan Area 0, 2A, 2B, 2C, & 3B
  const layout = AREA_SCENE_LAYOUTS.area_2e;
  const roads = layout?.roads || [];
  renderCleanDirtRoads(ctx, roads);

  // Stempel tekstur persimpangan tanah tileset-4 di ketiga cabang portal
  if (dirtCrossPlain || dirtCrossLeaves) {
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    const stamps: Array<[number, number, boolean]> = [
      [1133, 603, false],
      [3533, 603, true],
      [5933, 603, false],
      [620, 608, true],
      [2340, 608, false],
      [4740, 608, true],
      [6560, 608, false],
    ];
    for (const [sx, sy, leaves] of stamps) {
      const sp = leaves ? dirtCrossLeaves || dirtCrossPlain : dirtCrossPlain || dirtCrossLeaves;
      if (sp) ctx.drawImage(sp, sx, sy, 134, 126);
    }
    ctx.restore();
  }

  // 3. Transisi bioma mulus di batas portal Area 0 (barat), 2A/2B/2C (utara), dan 3B (selatan)
  ctx.save();
  // Barat -> Area 0 (batu-paving desa)
  const wGrad = ctx.createLinearGradient(0, 0, 110, 0);
  wGrad.addColorStop(0, 'rgba(148, 163, 184, 0.85)');
  wGrad.addColorStop(1, 'rgba(196, 158, 108, 0)');
  ctx.fillStyle = wGrad;
  ctx.fillRect(0, 620, 110, 92);

  // Utara -> Hutan Lebat 2A / 2B / 2C (tanah hutan gelap)
  for (const nx of [1156, 3556, 5956]) {
    const nGrad = ctx.createLinearGradient(0, 20, 0, 120);
    nGrad.addColorStop(0, 'rgba(110, 88, 56, 0.72)');
    nGrad.addColorStop(1, 'rgba(196, 158, 108, 0)');
    ctx.fillStyle = nGrad;
    ctx.fillRect(nx, 20, 88, 100);
  }

  // Selatan -> Pesisir Aspal Area 3B (batu-aspal pantai)
  const sGrad = ctx.createLinearGradient(0, 1230, 0, 1330);
  sGrad.addColorStop(0, 'rgba(196, 158, 108, 0)');
  sGrad.addColorStop(1, 'rgba(120, 113, 108, 0.86)');
  ctx.fillStyle = sGrad;
  ctx.fillRect(3556, 1230, 88, 100);
  ctx.fillStyle = 'rgba(148, 163, 184, 0.55)';
  for (let py = 1255; py <= 1310; py += 26) {
    ctx.beginPath();
    ctx.ellipse(3580, py, 9, 6, 0, 0, Math.PI * 2);
    ctx.ellipse(3620, py + 8, 9, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function buildAreaTerrainCanvas(areaId: AreaId, omitBorder = false): HTMLCanvasElement {
  const areaDef = AREAS[areaId];
  const w = areaDef?.width ?? WORLD_WIDTH;
  const h = areaDef?.height ?? WORLD_HEIGHT;

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  // 1. Warna dasar rumput polos (kecuali scene bawah laut murni)
  if (areaId !== 'area_underwater') {
    ctx.fillStyle = '#5CA648';
    ctx.fillRect(0, 0, w, h);
  }

  // 2. Render jaringan jalan & lanskap sesuai gaya area
  const layout = AREA_SCENE_LAYOUTS[areaId];
  if (areaId === 'area_0') {
    renderArea0VillageRoads(ctx);
  } else if (areaId === 'area_1') {
    renderArea1AsphaltRoads(ctx);
  } else if (areaId === 'area_1b') {
    renderArea1BAsphaltRoads(ctx);
  } else if (areaId === 'area_1c') {
    renderArea1CTerrain(ctx, w, h, true);
  } else if (areaId === 'area_1d') {
    renderArea1CTerrain(ctx, w, h, false);
  } else if (areaId === 'area_2a' || areaId === 'area_2b' || areaId === 'area_2c' || areaId === 'area_2d') {
    renderArea2ForestRiverTerrain(ctx, areaId);
  } else if (areaId === 'area_2e') {
    renderArea2EMeadowTerrain(ctx, w, h);
  } else if (areaId === 'area_3a') {
    renderArea3CoastalTerrainAndRoads(ctx);
  } else if (areaId === 'area_3b') {
    renderArea3BOceanAbyssTerrain(ctx);
  } else if (areaId === 'area_3c') {
    renderArea3CIslandTerrain(ctx, w, h);
  } else if (areaId === 'area_3d') {
    renderArea3DTerrain(ctx, w, h);
  } else if (areaId === 'area_underwater') {
    renderUnderwaterWorldTerrain(ctx, w, h);
  } else if (areaId === 'area_4a' || areaId === 'area_4b') {
    renderArea4CorridorAsphaltRoad(ctx);
  } else if (areaId === 'area_4c') {
    renderArea4CRocketBaseTerrain(ctx);
  } else if (areaId === 'area_4d') {
    renderArea4DAsphaltGrid(ctx, w, h);
  } else if (layout && layout.roads.length > 0) {
    renderCleanDirtRoads(ctx, layout.roads);
  }

  // Bingkai alam halus di sekeliling tepi dunia
  if (!omitBorder) {
    ctx.save();
    ctx.strokeStyle = areaId === 'area_underwater' ? 'rgba(4, 18, 42, 0.72)' : 'rgba(43, 33, 24, 0.45)';
    ctx.lineWidth = 18;
    ctx.strokeRect(9, 9, w - 18, h - 18);
    ctx.restore();
  }

  return canvas;
}

export function getAreaSatelliteThumbnail(
  areaId: AreaId,
  scale = 0.12
): { canvas: HTMLCanvasElement; ready: boolean } {
  const ready = ensureTilesetReady();
  const house = BUILDINGS.rumah_player;
  const sig =
    areaId === 'area_0'
      ? `${ready ? 1 : 0}:${scale}:${house.x},${house.y}:${GARDEN_ORIGIN.x},${GARDEN_ORIGIN.y}`
      : `${ready ? 1 : 0}:${scale}`;

  const cached = areaSatelliteThumbCache.get(areaId);
  if (cached && areaSatelliteThumbSignatures.get(areaId) === sig) {
    return { canvas: cached, ready };
  }

  const areaDef = AREAS[areaId];
  const w = areaDef?.width ?? WORLD_WIDTH;
  const h = areaDef?.height ?? WORLD_HEIGHT;

  // Buat kanvas sementara resolusi penuh tanpa menyentuh cache gameplay
  const temp = buildAreaTerrainCanvas(areaId, true);
  const tctx = temp.getContext('2d');
  if (tctx) {
    // Gambar petak kebun pribadi & sewaan di Area 00 agar tampak nyata dari udara
    if (areaId === 'area_0') {
      const drawFarmPatch = (
        ox: number,
        oy: number,
        cols: number,
        rows: number,
        cellW: number,
        cellH: number,
        gap: number,
        borderColor: string,
        soilColor: string
      ) => {
        const totalW = cols * cellW + (cols - 1) * gap;
        const totalH = rows * cellH + (rows - 1) * gap;
        tctx.save();
        tctx.fillStyle = borderColor;
        tctx.fillRect(ox - 10, oy - 10, totalW + 20, totalH + 20);
        tctx.fillStyle = soilColor;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            tctx.fillRect(ox + c * (cellW + gap), oy + r * (cellH + gap), cellW, cellH);
          }
        }
        tctx.restore();
      };
      drawFarmPatch(
        GARDEN_ORIGIN.x,
        GARDEN_ORIGIN.y,
        GARDEN_ORIGIN.cols,
        GARDEN_ORIGIN.rows,
        GARDEN_ORIGIN.cellW,
        GARDEN_ORIGIN.cellH,
        GARDEN_ORIGIN.gap,
        '#7C5A37',
        '#9A6B41'
      );
      drawFarmPatch(
        RENTED_GARDEN_ORIGIN.x,
        RENTED_GARDEN_ORIGIN.y,
        RENTED_GARDEN_ORIGIN.cols,
        RENTED_GARDEN_ORIGIN.rows,
        RENTED_GARDEN_ORIGIN.cellW,
        RENTED_GARDEN_ORIGIN.cellH,
        RENTED_GARDEN_ORIGIN.gap,
        '#6E5032',
        '#8A5E36'
      );
    }

    // Gambar seluruh objek/prop dan bangunan utama terurut kedalaman Y
    type DrawItem = { sortY: number; draw: () => void };
    const items: DrawItem[] = [];

    const props = getAreaSceneProps(areaId);
    for (let i = 0; i < props.length; i++) {
      const prop = props[i];
      items.push({
        sortY: prop.y + prop.h + (prop.sortYOffset ?? 0),
        draw: () => drawTilesetProp(tctx, prop, false),
      });
    }

    const buildings = Object.values(BUILDINGS).filter((b) => b.areaId === areaId);
    for (let i = 0; i < buildings.length; i++) {
      const b = buildings[i];
      items.push({
        sortY: b.y + b.height,
        draw: () => {
          const sprite = getTilesetBuildingCanvas(b.id);
          if (sprite) {
            tctx.drawImage(sprite, b.x, b.y, b.width, b.height);
          }
        },
      });
    }

    items.sort((a, b) => a.sortY - b.sortY);
    for (let i = 0; i < items.length; i++) {
      items[i].draw();
    }
  }

  const thumb = cached ?? document.createElement('canvas');
  thumb.width = Math.max(1, Math.round(w * scale));
  thumb.height = Math.max(1, Math.round(h * scale));
  const outCtx = thumb.getContext('2d');
  if (outCtx) {
    outCtx.clearRect(0, 0, thumb.width, thumb.height);
    outCtx.imageSmoothingEnabled = true;
    outCtx.imageSmoothingQuality = 'high';
    outCtx.drawImage(temp, 0, 0, thumb.width, thumb.height);
  }

  // Segera bebaskan kanvas sementara resolusi penuh
  temp.width = 0;
  temp.height = 0;

  areaSatelliteThumbCache.set(areaId, thumb);
  areaSatelliteThumbSignatures.set(areaId, sig);
  return { canvas: thumb, ready };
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

function renderArea4CorridorAsphaltRoad(ctx: CanvasRenderingContext2D): void {
  const roadX = 48;
  const roadW = 2304;
  const roadY = 497;
  const roadH = 164;
  const sw = 36;
  const asphaltY = roadY + sw; // 533
  const asphaltH = roadH - sw * 2; // 92
  const centerY = asphaltY + asphaltH / 2; // 579

  // Cabang T-junction ke Selatan menuju Portal Area 4D (1200, 1279)
  const vRoadX = 1118;
  const vRoadW = 164;
  const vRoadY = roadY; // 497
  const vRoadBottom = 1314;
  const vRoadH = vRoadBottom - vRoadY; // 817
  const vAsphaltX = vRoadX + sw; // 1154
  const vAsphaltW = vRoadW - sw * 2; // 92
  const vCenterX = vAsphaltX + vAsphaltW / 2; // 1200

  const roadRects = [
    { x: roadX, y: roadY, w: roadW, h: roadH },
    { x: vRoadX, y: vRoadY, w: vRoadW, h: vRoadH },
  ];

  ctx.save();
  // 1. Kanstin luar trotoar paving menyatu di persimpangan
  ctx.fillStyle = '#64748B';
  for (const r of roadRects) {
    ctx.fillRect(r.x - 3, r.y - 3, r.w + 6, r.h + 6);
  }

  // 2. Paving trotoar di kanan-kiri jalan aspal (horizontal & cabang selatan) dengan pola ubin 32x32
  ctx.save();
  ctx.beginPath();
  for (const r of roadRects) {
    ctx.rect(r.x, r.y, r.w, r.h);
  }
  ctx.clip();

  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(roadX, roadY, roadW, vRoadBottom - roadY);

  const tileSize = 32;
  ctx.fillStyle = '#E2E8F0';
  for (let gy = roadY; gy < vRoadBottom; gy += tileSize) {
    for (let gx = roadX; gx < roadX + roadW; gx += tileSize) {
      const ix = Math.floor((gx - roadX) / tileSize);
      const iy = Math.floor((gy - roadY) / tileSize);
      if ((ix + iy) % 2 === 0) {
        ctx.fillRect(gx + 1, gy + 1, tileSize - 2, tileSize - 2);
      }
    }
  }

  ctx.strokeStyle = 'rgba(100, 116, 139, 0.30)';
  ctx.lineWidth = 1;
  for (let gx = roadX; gx <= roadX + roadW; gx += tileSize) {
    ctx.beginPath();
    ctx.moveTo(gx, roadY);
    ctx.lineTo(gx, vRoadBottom);
    ctx.stroke();
  }
  for (let gy = roadY; gy <= vRoadBottom; gy += tileSize) {
    ctx.beginPath();
    ctx.moveTo(roadX, gy);
    ctx.lineTo(roadX + roadW, gy);
    ctx.stroke();
  }
  ctx.restore();

  // 3. Kanstin dalam tepian aspal
  ctx.fillStyle = '#64748B';
  for (const r of roadRects) {
    ctx.fillRect(r.x + sw - 3, r.y + sw - 3, r.w - (sw - 3) * 2, r.h - (sw - 3) * 2);
  }

  // 4. Badan jalan aspal bersih menyatu di persimpangan T
  ctx.fillStyle = '#374151';
  for (const r of roadRects) {
    ctx.fillRect(r.x + sw, r.y + sw, r.w - sw * 2, r.h - sw * 2);
  }
  // Pastikan sambungan mulut persimpangan selatan terbuka mulus tanpa sisa kanstin
  ctx.fillRect(vAsphaltX, asphaltY + asphaltH - 6, vAsphaltW, 12);

  // 5. Garis tepi putih jalan raya (putus bersih di simpang T selatan)
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.78)';
  ctx.lineWidth = 2;
  ctx.setLineDash([]);
  ctx.beginPath();
  // Tepi atas jalan horizontal
  ctx.moveTo(roadX + 8, asphaltY + 6);
  ctx.lineTo(roadX + roadW - 8, asphaltY + 6);
  // Tepi bawah jalan horizontal kiri & kanan simpang
  ctx.moveTo(roadX + 8, asphaltY + asphaltH - 6);
  ctx.lineTo(vAsphaltX + 6, asphaltY + asphaltH - 6);
  ctx.moveTo(vAsphaltX + vAsphaltW - 6, asphaltY + asphaltH - 6);
  ctx.lineTo(roadX + roadW - 8, asphaltY + asphaltH - 6);
  // Tepi kiri & kanan cabang selatan menuju portal 4D
  ctx.moveTo(vAsphaltX + 6, asphaltY + asphaltH - 6);
  ctx.lineTo(vAsphaltX + 6, vRoadBottom - 10);
  ctx.moveTo(vAsphaltX + vAsphaltW - 6, asphaltY + asphaltH - 6);
  ctx.lineTo(vAsphaltX + vAsphaltW - 6, vRoadBottom - 10);
  ctx.stroke();

  // 6. Garis marka tengah putus-putus putih
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.85)';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([18, 14]);
  ctx.beginPath();
  ctx.moveTo(roadX + 20, centerY);
  ctx.lineTo(vAsphaltX - 10, centerY);
  ctx.moveTo(vAsphaltX + vAsphaltW + 10, centerY);
  ctx.lineTo(roadX + roadW - 20, centerY);
  ctx.moveTo(vCenterX, asphaltY + asphaltH + 12);
  ctx.lineTo(vCenterX, vRoadBottom - 18);
  ctx.stroke();
  ctx.setLineDash([]);

  // 7. Zebra cross dekat portal Barat, Timur & Selatan
  drawCleanCrosswalkBars(ctx, 180, asphaltY + 8, asphaltY + asphaltH - 8, 6);
  drawCleanCrosswalkBars(ctx, 2190, asphaltY + 8, asphaltY + asphaltH - 8, 6);
  ctx.fillStyle = 'rgba(248, 250, 252, 0.9)';
  const sBarCount = 6;
  const sStep = (vAsphaltW - 14) / sBarCount;
  const sBarW = sStep * 0.55;
  for (let i = 0; i < sBarCount; i++) {
    const bx = vAsphaltX + 7 + i * sStep + (sStep - sBarW) / 2;
    ctx.fillRect(bx, 1170 - 15, sBarW, 30);
  }
  ctx.restore();
}

function renderArea4CRocketBaseTerrain(ctx: CanvasRenderingContext2D): void {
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
  // Terdiri dari Jalan Masuk Timur (x=1832..2362, y=515..643), Lingkar Persegi Stadion & Jalur Selatan ke Area 4D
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
  const southX = 1126; // center 1200 menuju Portal Area 4D
  const southW = 148;
  const southStartY = loopBottom;
  const southEndY = 1314;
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
  ctx.fillRect(southX, southStartY, southW, southEndY - southStartY); // Jalur keluar Selatan

  // Kanstin pinggir trotoar
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(loopLeft, loopTop, loopRight + loopW - loopLeft, loopBottom + loopH - loopTop);
  ctx.strokeRect(loopLeft + loopW, loopTop + loopH, loopRight - (loopLeft + loopW), loopBottom - (loopTop + loopH));
  ctx.beginPath();
  ctx.moveTo(southX, loopBottom + loopH);
  ctx.lineTo(southX, southEndY);
  ctx.moveTo(southX + southW, loopBottom + loopH);
  ctx.lineTo(southX + southW, southEndY);
  ctx.stroke();

  // Badan aspal bersih (#374151)
  ctx.fillStyle = '#374151';
  ctx.fillRect(loopLeft + swV, loopTop + swH, loopRight + loopW - loopLeft - swV * 2, loopH - swH * 2); // Aspal Utara
  ctx.fillRect(loopLeft + swV, loopBottom + swH, loopRight + loopW - loopLeft - swV * 2, loopH - swH * 2); // Aspal Selatan
  ctx.fillRect(loopLeft + swV, loopTop + swH, loopW - swV * 2, loopBottom + loopH - loopTop - swH * 2); // Aspal Barat
  ctx.fillRect(loopRight + swV, loopTop + swH, loopW - swV * 2, loopBottom + loopH - loopTop - swH * 2); // Aspal Timur
  ctx.fillRect(eastStartX + swV, eastY + swH, eastEndX - eastStartX - swV, eastH - swH * 2); // Aspal Jalur Timur
  ctx.fillRect(southX + swV, southStartY + swH, southW - swV * 2, southEndY - southStartY - swH); // Aspal Jalur Selatan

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
  // Bersihkan garis tepi di mulut simpang Timur (x = loopRight + loopW - swV - 6, y = 539..619) & simpang Selatan (x = 1152..1248)
  ctx.fillStyle = '#374151';
  ctx.fillRect(loopRight + loopW - swV - 10, eastY + swH + 6, 16, eastH - swH * 2 - 12);
  ctx.fillRect(southX + swV + 6, loopBottom + loopH - swH - 10, southW - (swV + 6) * 2, 16);
  // Garis tepi jalan masuk Timur & jalan keluar Selatan
  ctx.beginPath();
  ctx.moveTo(loopRight + loopW - swV - 6, eastY + swH + 6);
  ctx.lineTo(eastEndX - 10, eastY + swH + 6);
  ctx.moveTo(loopRight + loopW - swV - 6, eastY + eastH - swH - 6);
  ctx.lineTo(eastEndX - 10, eastY + eastH - swH - 6);
  ctx.moveTo(southX + swV + 6, loopBottom + loopH - swH - 6);
  ctx.lineTo(southX + swV + 6, southEndY - 10);
  ctx.moveTo(southX + southW - swV - 6, loopBottom + loopH - swH - 6);
  ctx.lineTo(southX + southW - swV - 6, southEndY - 10);
  ctx.stroke();

  // Garis marka tengah putus-putus putih di jalan lingkar, jalur Timur & jalur Selatan
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.84)';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([18, 14]);
  const midN = loopTop + loopH / 2;
  const midS = loopBottom + loopH / 2;
  const midW = loopLeft + loopW / 2;
  const midE = loopRight + loopW / 2;
  const midEastY = eastY + eastH / 2;
  const midSouthX = southX + southW / 2;
  ctx.beginPath();
  ctx.moveTo(midW + 46, midN);
  ctx.lineTo(midE - 46, midN);
  ctx.moveTo(midW + 46, midS);
  ctx.lineTo(midSouthX - 48, midS);
  ctx.moveTo(midSouthX + 48, midS);
  ctx.lineTo(midE - 46, midS);
  ctx.moveTo(midW, midN + 46);
  ctx.lineTo(midW, midS - 46);
  ctx.moveTo(midE, midN + 46);
  ctx.lineTo(midE, midS - 46);
  ctx.moveTo(midE + 52, midEastY);
  ctx.lineTo(eastEndX - 16, midEastY);
  ctx.moveTo(midSouthX, midS + 46);
  ctx.lineTo(midSouthX, southEndY - 16);
  ctx.stroke();
  ctx.setLineDash([]);

  // Zebra Cross di gerbang Timur, gerbang Selatan & akses penyeberangan Stadion Utara
  drawCleanCrosswalkBars(ctx, 2245, eastY + swH + 8, eastY + eastH - swH - 8, 6);
  drawCleanCrosswalkBars(ctx, 2035, eastY + swH + 8, eastY + eastH - swH - 8, 6);
  drawCleanCrosswalkBars(ctx, 1200, loopTop + swH + 8, loopTop + loopH - swH - 8, 6);
  ctx.fillStyle = 'rgba(248, 250, 252, 0.9)';
  const southAsphaltW = southW - swV * 2;
  const southBarCount = 6;
  const southStep = (southAsphaltW - 14) / southBarCount;
  const southBarW = southStep * 0.55;
  for (let i = 0; i < southBarCount; i++) {
    const bx = southX + swV + 7 + i * southStep + (southStep - southBarW) / 2;
    ctx.fillRect(bx, 1205 - 15, southBarW, 30);
  }
  ctx.restore();
}

function getArea4DTallGrassTile(tallGrass: HTMLCanvasElement): HTMLCanvasElement {
  if (area4DTallGrassTileCanvas) return area4DTallGrassTileCanvas;
  const tile = document.createElement('canvas');
  tile.width = 150;
  tile.height = 124;
  const tctx = tile.getContext('2d');
  if (tctx) {
    tctx.imageSmoothingEnabled = false;
    tctx.drawImage(tallGrass, 0, 0, 150, 124);
  }
  area4DTallGrassTileCanvas = tile;
  return tile;
}

function getArea4DPavingTile(): HTMLCanvasElement {
  if (area4DPavingTileCanvas) return area4DPavingTileCanvas;
  const tileSize = 32;
  const tile = document.createElement('canvas');
  tile.width = tileSize * 2;
  tile.height = tileSize * 2;
  const tctx = tile.getContext('2d');
  if (tctx) {
    tctx.fillStyle = '#CBD5E1';
    tctx.fillRect(0, 0, tile.width, tile.height);
    tctx.fillStyle = '#E2E8F0';
    tctx.fillRect(1, 1, tileSize - 2, tileSize - 2);
    tctx.fillRect(tileSize + 1, tileSize + 1, tileSize - 2, tileSize - 2);
    tctx.strokeStyle = 'rgba(100, 116, 139, 0.28)';
    tctx.lineWidth = 1;
    tctx.beginPath();
    tctx.moveTo(0.5, 0);
    tctx.lineTo(0.5, tile.height);
    tctx.moveTo(tileSize + 0.5, 0);
    tctx.lineTo(tileSize + 0.5, tile.height);
    tctx.moveTo(0, 0.5);
    tctx.lineTo(tile.width, 0.5);
    tctx.moveTo(0, tileSize + 0.5);
    tctx.lineTo(tile.width, tileSize + 0.5);
    tctx.stroke();
  }
  area4DPavingTileCanvas = tile;
  return tile;
}

function renderArea4DAsphaltGrid(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  const tallGrass = getTilesetSprite('f4_tall_grass');
  const flowerMeadow = getTilesetSprite('f4_flower_meadow');
  const grassFlowerTile = getTilesetSprite('tile_grass_flower');

  // 1. Hamparan rumput liar alami dari tileset-4 & tileset-1 dengan CanvasPattern cepat
  ctx.save();
  ctx.fillStyle = '#539940';
  ctx.fillRect(0, 0, w, h);

  if (tallGrass) {
    const grassTile = getArea4DTallGrassTile(tallGrass);
    const grassPattern = ctx.createPattern(grassTile, 'repeat');
    if (grassPattern) {
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.globalAlpha = 0.34;
      ctx.fillStyle = grassPattern;
      const meadowBays = [
        // 2 Kuadran tengah di antara ruas aspal
        { x: 340, y: 540, w: 1940, h: 344 },
        { x: 2520, y: 540, w: 1640, h: 344 },
        // Jalur padang rumput atas (antara 3 portal utara)
        { x: 340, y: 40, w: 1940, h: 270 },
        { x: 2520, y: 40, w: 1640, h: 270 },
        // Jalur padang rumput bawah (antara ruas selatan dan batas bawah)
        { x: 340, y: 1120, w: 1940, h: 190 },
        { x: 2520, y: 1120, w: 1640, h: 190 },
        // Tepi luar Timur & pinggiran Barat ramping
        { x: w - 400, y: 40, w: 360, h: h - 80 },
        { x: 36, y: 40, w: 80, h: h - 80 },
      ];
      for (const bay of meadowBays) {
        ctx.beginPath();
        drawRoundRect(ctx, bay.x, bay.y, bay.w, bay.h, 28);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  if (flowerMeadow || grassFlowerTile) {
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.globalAlpha = 0.78;
    let seed = 918273;
    const nextRand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    for (let px = 360; px < w - 120; px += 320) {
      for (let py = 100; py < h - 100; py += 280) {
        if (nextRand() < 0.35) continue;
        const mx = Math.round(px + (nextRand() - 0.5) * 90);
        const my = Math.round(py + (nextRand() - 0.5) * 70);
        if (flowerMeadow && nextRand() < 0.55) {
          ctx.drawImage(flowerMeadow, mx, my, 96, 108);
        } else if (grassFlowerTile) {
          ctx.drawImage(grassFlowerTile, mx, my, 36, 36);
        }
      }
    }
    ctx.restore();
  }
  ctx.restore();

  // 2. Jaringan Jalan Aspal Lurus + Paving Kanan-Kiri (4800 x 1350)
  const roadW = 164; // paving 36px + aspal 92px + paving 36px
  const sw = 36;
  const asphaltW = roadW - sw * 2; // 92

  const xWest = 140; // center 222 (terhubung ke Portal Area 4C, sisi kiri dirampingkan)
  const xMid = 2318; // center 2400 (terhubung ke Portal Area 4B)
  const xEast = 4196; // center 4278 (terhubung ke Portal Area 4A)
  const yNorth = 340; // center 422
  const ySouth = 920; // center 1002
  const yPortalStart = 48;
  const yBottomLimit = h - 48; // 1302 mentok batas bawah

  const roadRects = [
    { x: xWest, y: yNorth, w: xEast + roadW - xWest, h: roadW }, // Horizontal Utara
    { x: xWest, y: ySouth, w: xEast + roadW - xWest, h: roadW }, // Horizontal Selatan
    { x: xWest, y: yPortalStart, w: roadW, h: yBottomLimit - yPortalStart }, // Barat Vertikal
    { x: xMid, y: yPortalStart, w: roadW, h: yBottomLimit - yPortalStart }, // Tengah Vertikal
    { x: xEast, y: yPortalStart, w: roadW, h: yBottomLimit - yPortalStart }, // Timur Vertikal
  ];

  ctx.save();
  // 2a. Bahu tanah-rumput lembut di luar trotoar paving agar menyatu alami
  ctx.fillStyle = 'rgba(64, 98, 48, 0.30)';
  for (const r of roadRects) {
    ctx.fillRect(r.x - 10, r.y - 10, r.w + 20, r.h + 20);
  }

  // 2b. Kanstin luar trotoar paving
  ctx.fillStyle = '#64748B';
  for (const r of roadRects) {
    ctx.fillRect(r.x - 3, r.y - 3, r.w + 6, r.h + 6);
  }

  // 2b. Lapisan Paving Kanan-Kiri via CanvasPattern
  const pavingPattern = ctx.createPattern(getArea4DPavingTile(), 'repeat');
  ctx.fillStyle = pavingPattern || '#CBD5E1';
  for (const r of roadRects) {
    ctx.fillRect(r.x, r.y, r.w, r.h);
  }

  // 2c. Kanstin dalam tepian aspal (#64748B)
  ctx.fillStyle = '#64748B';
  for (const r of roadRects) {
    ctx.fillRect(r.x + sw - 3, r.y + sw - 3, r.w - (sw - 3) * 2, r.h - (sw - 3) * 2);
  }

  // 2d. Badan Jalan Aspal Bersih (#374151)
  ctx.fillStyle = '#374151';
  for (const r of roadRects) {
    ctx.fillRect(r.x + sw, r.y + sw, r.w - sw * 2, r.h - sw * 2);
  }

  // 2e. Garis marka putih tepi jalan
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.78)';
  ctx.lineWidth = 2;
  ctx.setLineDash([]);
  const hEdgeSpans = [
    [xWest + roadW - sw, xMid + sw],
    [xMid + roadW - sw, xEast + sw],
  ];
  for (const hy of [yNorth, ySouth]) {
    const aTop = hy + sw + 6;
    const aBot = hy + roadW - sw - 6;
    for (const [sx1, sx2] of hEdgeSpans) {
      ctx.beginPath();
      ctx.moveTo(sx1, aTop);
      ctx.lineTo(sx2, aTop);
      ctx.moveTo(sx1, aBot);
      ctx.lineTo(sx2, aBot);
      ctx.stroke();
    }
  }

  const vEdgeSpans = [
    [yNorth + roadW - sw, ySouth + sw],
    [ySouth + roadW - sw, yBottomLimit - sw],
  ];
  for (const vx of [xWest, xMid, xEast]) {
    const aLeft = vx + sw + 6;
    const aRight = vx + roadW - sw - 6;
    for (const [sy1, sy2] of vEdgeSpans) {
      ctx.beginPath();
      ctx.moveTo(aLeft, sy1);
      ctx.lineTo(aLeft, sy2);
      ctx.moveTo(aRight, sy1);
      ctx.lineTo(aRight, sy2);
      ctx.stroke();
    }
  }
  // Garis tepi terluar Barat & Timur menerus hingga batas bawah
  ctx.beginPath();
  ctx.moveTo(xWest + sw + 6, yPortalStart + sw + 6);
  ctx.lineTo(xWest + sw + 6, yBottomLimit - sw - 6);
  ctx.moveTo(xEast + roadW - sw - 6, yPortalStart + sw + 6);
  ctx.lineTo(xEast + roadW - sw - 6, yBottomLimit - sw - 6);
  ctx.stroke();

  // Garis tepi segmen 3 pintu masuk Utara (yPortalStart .. yNorth + sw)
  for (const vx of [xWest, xMid, xEast]) {
    ctx.beginPath();
    ctx.moveTo(vx + sw + 6, yPortalStart + sw + 6);
    ctx.lineTo(vx + sw + 6, yNorth + sw);
    ctx.moveTo(vx + roadW - sw - 6, yPortalStart + sw + 6);
    ctx.lineTo(vx + roadW - sw - 6, yNorth + sw);
    ctx.moveTo(vx + sw + 6, yPortalStart + sw + 6);
    ctx.lineTo(vx + roadW - sw - 6, yPortalStart + sw + 6);
    ctx.stroke();
  }

  // Garis tepi penutup ujung 3 jalan aspal di batas Selatan
  for (const vx of [xWest, xMid, xEast]) {
    ctx.beginPath();
    ctx.moveTo(vx + sw + 6, yBottomLimit - sw - 6);
    ctx.lineTo(vx + roadW - sw - 6, yBottomLimit - sw - 6);
    ctx.stroke();
  }

  // 2f. Garis marka tengah putus-putus putih
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.85)';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([20, 16]);
  for (const hy of [yNorth, ySouth]) {
    const cy = hy + roadW / 2;
    for (const [sx1, sx2] of hEdgeSpans) {
      ctx.beginPath();
      ctx.moveTo(sx1 + 12, cy);
      ctx.lineTo(sx2 - 12, cy);
      ctx.stroke();
    }
  }
  for (const vx of [xWest, xMid, xEast]) {
    const cx = vx + roadW / 2;
    for (const [sy1, sy2] of vEdgeSpans) {
      ctx.beginPath();
      ctx.moveTo(cx, sy1 + 12);
      ctx.lineTo(cx, sy2 - 12);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(cx, yPortalStart + sw + 18);
    ctx.lineTo(cx, yNorth + sw - 8);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  // 2g. Zebra cross di 3 gerbang portal Utara, persimpangan Tengah, dan 3 ujung Selatan
  const drawVertRoadCrosswalk = (xStart: number, yCenter: number) => {
    ctx.fillStyle = 'rgba(248, 250, 252, 0.9)';
    const barCount = 6;
    const step = (asphaltW - 14) / barCount;
    const barW = step * 0.55;
    for (let i = 0; i < barCount; i++) {
      const bx = xStart + 7 + i * step + (step - barW) / 2;
      ctx.fillRect(bx, yCenter - 15, barW, 30);
    }
  };
  drawVertRoadCrosswalk(xWest + sw, 240);
  drawVertRoadCrosswalk(xMid + sw, 240);
  drawVertRoadCrosswalk(xEast + sw, 240);
  drawCleanCrosswalkBars(ctx, xMid - 42, yNorth + sw + 8, yNorth + roadW - sw - 8, 6);
  drawCleanCrosswalkBars(ctx, xMid + roadW + 12, yNorth + sw + 8, yNorth + roadW - sw - 8, 6);
  drawVertRoadCrosswalk(xWest + sw, yBottomLimit - 50);
  drawVertRoadCrosswalk(xMid + sw, yBottomLimit - 50);
  drawVertRoadCrosswalk(xEast + sw, yBottomLimit - 50);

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

function drawFerryShip(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  nightGlow: boolean,
  facingRight: boolean
): void {
  ctx.save();
  const cx = x + w * 0.5;
  const cy = y + h * 0.5;
  ctx.translate(cx, cy);
  if (!facingRight) {
    ctx.scale(-1, 1);
  }

  const hw = w * 0.5;
  const hh = h * 0.5;

  // 1. Bayangan lambung & buih ombak di permukaan air
  ctx.fillStyle = 'rgba(7, 25, 62, 0.42)';
  ctx.beginPath();
  ctx.ellipse(0, 12, hw * 0.94, hh * 0.78, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(224, 242, 254, 0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-hw * 0.78, 8);
  ctx.quadraticCurveTo(0, hh * 0.96, hw * 0.98, 2);
  ctx.stroke();

  // 2. Lambung utama kapal (biru tua maritim + aksen garis emas)
  const traceHull = (inset = 0) => {
    const lx = -hw + 12 + inset;
    const rx = hw - 6 - inset;
    const ty = -hh + 20 + inset;
    const by = hh - 10 - inset;
    const bowTipX = rx;
    const shoulderX = rx - 58;
    ctx.beginPath();
    ctx.moveTo(lx + 18, ty);
    ctx.lineTo(shoulderX, ty);
    ctx.quadraticCurveTo(bowTipX, (ty + by) * 0.5 - 12, bowTipX, (ty + by) * 0.5);
    ctx.quadraticCurveTo(bowTipX, (ty + by) * 0.5 + 12, shoulderX, by);
    ctx.lineTo(lx + 18, by);
    ctx.quadraticCurveTo(lx, by, lx, by - 16);
    ctx.lineTo(lx, ty + 16);
    ctx.quadraticCurveTo(lx, ty, lx + 18, ty);
    ctx.closePath();
  };

  traceHull(0);
  const hullGrad = ctx.createLinearGradient(0, -hh, 0, hh);
  hullGrad.addColorStop(0, '#1E40AF');
  hullGrad.addColorStop(0.55, '#1E3A8A');
  hullGrad.addColorStop(1, '#0F172A');
  ctx.fillStyle = hullGrad;
  ctx.fill();
  ctx.strokeStyle = '#F59E0B';
  ctx.lineWidth = 3;
  ctx.stroke();

  // 3. Dek papan kayu jati bagian dalam
  traceHull(9);
  ctx.fillStyle = '#C28B53';
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = 'rgba(92, 53, 24, 0.28)';
  ctx.lineWidth = 1.5;
  for (let py = -hh + 18; py < hh - 10; py += 9) {
    ctx.beginPath();
    ctx.moveTo(-hw + 10, py);
    ctx.lineTo(hw - 10, py);
    ctx.stroke();
  }
  ctx.restore();

  // Rel pengaman putih sekeliling dek
  traceHull(9);
  ctx.strokeStyle = '#F8FAFC';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // 4. Kabin penumpang & anjungan kapal bertingkat
  const cabX = -hw * 0.52;
  const cabY = -hh * 0.42;
  const cabW = w * 0.48;
  const cabH = h * 0.54;

  // Bayangan kabin
  ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
  ctx.beginPath();
  drawRoundRect(ctx, cabX + 4, cabY + 6, cabW, cabH, 14);
  ctx.fill();

  // Badan kabin putih bersih
  ctx.fillStyle = '#F8FAFC';
  ctx.beginPath();
  drawRoundRect(ctx, cabX, cabY, cabW, cabH, 14);
  ctx.fill();
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Atap anjungan biru laut
  ctx.fillStyle = '#0284C7';
  ctx.beginPath();
  drawRoundRect(ctx, cabX + 10, cabY + 8, cabW - 20, cabH - 18, 10);
  ctx.fill();
  ctx.strokeStyle = '#E0F2FE';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Jendela kaca anjungan kapten (menyala hangat saat malam)
  ctx.fillStyle = nightGlow ? '#FDE047' : '#38BDF8';
  ctx.beginPath();
  drawRoundRect(ctx, cabX + cabW - 30, cabY + 14, 16, cabH - 30, 5);
  ctx.fill();

  // Jendela bundar (porthole) sisi lambung
  for (let i = 0; i < 4; i++) {
    const px = cabX + 14 + i * 24;
    const py = cabY + cabH + 10;
    ctx.fillStyle = nightGlow ? '#FEF08A' : '#7DD3FC';
    ctx.beginPath();
    ctx.arc(px, py, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }

  // 5. Cerobong asap kapal merah-hitam-emas & sekoci penyelamat oranye
  for (const sy of [-12, 10]) {
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.ellipse(cabX + 24, sy, 11, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = '#1E293B';
    ctx.beginPath();
    ctx.ellipse(cabX + 24, sy, 6, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Sekoci oranye di atap kanan-kiri kabin
  for (const ly of [cabY - 6, cabY + cabH - 3]) {
    ctx.fillStyle = '#F97316';
    ctx.beginPath();
    ctx.ellipse(cabX + cabW * 0.56, ly, 16, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#7C2D12';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  // 6. Tiang bendera haluan & lampu navigasi emas
  const mastX = hw - 36;
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(mastX, 0);
  ctx.lineTo(mastX, -32);
  ctx.stroke();

  ctx.fillStyle = '#EF4444';
  ctx.beginPath();
  ctx.moveTo(mastX, -32);
  ctx.lineTo(mastX + 22, -25);
  ctx.lineTo(mastX, -18);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = nightGlow ? '#FEF08A' : '#FBBF24';
  ctx.beginPath();
  ctx.arc(hw - 16, 0, 5, 0, Math.PI * 2);
  ctx.fill();

  if (nightGlow) {
    const lanternGlow = ctx.createRadialGradient(hw - 16, 0, 3, hw - 16, 0, 56);
    lanternGlow.addColorStop(0, 'rgba(254, 240, 138, 0.52)');
    lanternGlow.addColorStop(1, 'rgba(254, 240, 138, 0)');
    ctx.fillStyle = lanternGlow;
    ctx.beginPath();
    ctx.arc(hw - 16, 0, 56, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawUnderwaterTunnelGate(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  nightGlow: boolean
): void {
  ctx.save();
  // Bayangan landasan terowongan di tebing tanjung
  ctx.fillStyle = 'rgba(15, 23, 42, 0.36)';
  ctx.beginPath();
  ctx.ellipse(x + w * 0.5, y + h - 8, w * 0.48, 20, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tembok batu penahan gerbang selam
  ctx.fillStyle = '#475569';
  ctx.beginPath();
  drawRoundRect(ctx, x + 16, y + 32, w - 32, h - 42, 24);
  ctx.fill();
  ctx.strokeStyle = '#1E293B';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  // Kubah kaca bertekanan di atas mulut terowongan
  const domeGrad = ctx.createLinearGradient(x, y + 8, x, y + 76);
  domeGrad.addColorStop(0, '#38BDF8');
  domeGrad.addColorStop(1, '#0369A1');
  ctx.fillStyle = domeGrad;
  ctx.beginPath();
  ctx.ellipse(x + w * 0.5, y + 48, w * 0.36, 36, 0, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#BAE6FD';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Bingkai lengkung baja & paku keling
  ctx.fillStyle = '#334155';
  ctx.beginPath();
  drawRoundRect(ctx, x + 28, y + 48, w - 56, h - 54, 18);
  ctx.fill();
  ctx.strokeStyle = '#94A3B8';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Lubang terowongan air biru bercahaya + tangga turun ke dasar laut
  const portalGrad = ctx.createLinearGradient(x, y + 58, x, y + h - 10);
  portalGrad.addColorStop(0, '#0C4A6E');
  portalGrad.addColorStop(0.55, '#0284C7');
  portalGrad.addColorStop(1, '#22D3EE');
  ctx.fillStyle = portalGrad;
  ctx.beginPath();
  drawRoundRect(ctx, x + 46, y + 62, w - 92, h - 68, 14);
  ctx.fill();

  // Anak tangga turun berwarna sian-putih
  for (let step = 0; step < 5; step++) {
    const sy = y + 78 + step * 15;
    const sw = (w - 110) + step * 5;
    ctx.fillStyle = step % 2 === 0 ? 'rgba(224, 242, 254, 0.72)' : 'rgba(125, 211, 252, 0.52)';
    ctx.fillRect(x + w * 0.5 - sw * 0.5, sy, sw, 6);
  }

  // Lampu navigasi sian-amber di kanan kiri gerbang
  for (const lx of [x + 32, x + w - 32]) {
    ctx.fillStyle = nightGlow ? '#FEF08A' : '#38BDF8';
    ctx.beginPath();
    ctx.arc(lx, y + 78, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 2;
    ctx.stroke();

    const glow = ctx.createRadialGradient(lx, y + 78, 2, lx, y + 78, nightGlow ? 42 : 26);
    glow.addColorStop(0, nightGlow ? 'rgba(253, 224, 71, 0.5)' : 'rgba(56, 189, 248, 0.45)');
    glow.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(lx, y + 78, nightGlow ? 42 : 26, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawUnderwaterTunnelExit(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
): void {
  ctx.save();
  // Landasan batu dasar laut & pendaran hangat
  ctx.fillStyle = 'rgba(2, 12, 28, 0.45)';
  ctx.beginPath();
  ctx.ellipse(x + w * 0.5, y + h - 8, w * 0.48, 18, 0, 0, Math.PI * 2);
  ctx.fill();

  // Kubah kaca observasi bawah laut (menghadap ke timur)
  const shellGrad = ctx.createLinearGradient(x, y, x + w, y + h);
  shellGrad.addColorStop(0, '#1E3A8A');
  shellGrad.addColorStop(0.5, '#0284C7');
  shellGrad.addColorStop(1, '#0F172A');
  ctx.fillStyle = shellGrad;
  ctx.beginPath();
  drawRoundRect(ctx, x + 8, y + 18, w - 34, h - 28, 32);
  ctx.fill();
  ctx.strokeStyle = '#7DD3FC';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  // Jendela kaca bundar di kubah
  ctx.fillStyle = '#38BDF8';
  ctx.beginPath();
  ctx.arc(x + 56, y + 58, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#E0F2FE';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Lorong pintu keluar bercahaya emas hangat naik ke permukaan
  const exitGlow = ctx.createRadialGradient(x + w - 48, y + h * 0.54, 6, x + w - 48, y + h * 0.54, 72);
  exitGlow.addColorStop(0, 'rgba(253, 224, 71, 0.62)');
  exitGlow.addColorStop(0.5, 'rgba(56, 189, 248, 0.25)');
  exitGlow.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = exitGlow;
  ctx.beginPath();
  ctx.arc(x + w - 48, y + h * 0.54, 72, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#FDE68A';
  ctx.beginPath();
  drawRoundRect(ctx, x + w - 84, y + 54, 54, h - 72, 14);
  ctx.fill();
  ctx.strokeStyle = '#F59E0B';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Anak tangga naik
  for (let s = 0; s < 5; s++) {
    ctx.fillStyle = 'rgba(180, 83, 9, 0.45)';
    ctx.fillRect(x + w - 76, y + 66 + s * 17, 38, 6);
  }
  ctx.restore();
}

function drawUnderwaterCoralReef(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
): void {
  ctx.save();
  ctx.fillStyle = 'rgba(2, 12, 28, 0.36)';
  ctx.beginPath();
  ctx.ellipse(x + w * 0.5, y + h - 8, w * 0.44, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  // Batu dasar karang
  ctx.fillStyle = '#1E3A5F';
  ctx.beginPath();
  ctx.ellipse(x + w * 0.5, y + h - 20, w * 0.42, 18, 0, 0, Math.PI * 2);
  ctx.fill();

  // Karang cabang merah muda
  ctx.strokeStyle = '#FB7185';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + w * 0.34, y + h - 22);
  ctx.lineTo(x + w * 0.34, y + h * 0.32);
  ctx.moveTo(x + w * 0.34, y + h * 0.52);
  ctx.lineTo(x + w * 0.18, y + h * 0.36);
  ctx.moveTo(x + w * 0.34, y + h * 0.46);
  ctx.lineTo(x + w * 0.48, y + h * 0.28);
  ctx.stroke();

  // Karang kipas ungu-violet
  ctx.strokeStyle = '#C084FC';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.66, y + h - 22);
  ctx.lineTo(x + w * 0.66, y + h * 0.28);
  ctx.moveTo(x + w * 0.66, y + h * 0.5);
  ctx.lineTo(x + w * 0.82, y + h * 0.34);
  ctx.moveTo(x + w * 0.66, y + h * 0.42);
  ctx.lineTo(x + w * 0.54, y + h * 0.22);
  ctx.stroke();

  // Karang bulat pirus bercahaya
  ctx.fillStyle = '#2DD4BF';
  ctx.beginPath();
  ctx.arc(x + w * 0.52, y + h - 26, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#99F6E4';
  ctx.beginPath();
  ctx.arc(x + w * 0.50, y + h - 30, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawUnderwaterKelpCluster(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
): void {
  ctx.save();
  ctx.fillStyle = 'rgba(2, 12, 28, 0.32)';
  ctx.beginPath();
  ctx.ellipse(x + w * 0.5, y + h - 8, w * 0.36, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  const stalks = [
    { ox: 0.3, top: 0.18, color: '#0D9488' },
    { ox: 0.5, top: 0.08, color: '#14B8A6' },
    { ox: 0.7, top: 0.24, color: '#2DD4BF' },
  ];
  for (const s of stalks) {
    ctx.strokeStyle = s.color;
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    const sx = x + w * s.ox;
    ctx.moveTo(sx, y + h - 12);
    ctx.bezierCurveTo(sx - 12, y + h * 0.68, sx + 14, y + h * 0.42, sx - 4, y + h * s.top);
    ctx.stroke();

    ctx.fillStyle = '#A7F3D0';
    ctx.beginPath();
    ctx.arc(sx - 4, y + h * s.top, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#1E3A5F';
  ctx.beginPath();
  ctx.ellipse(x + w * 0.5, y + h - 12, w * 0.3, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawUnderwaterAncientPillar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
): void {
  ctx.save();
  ctx.fillStyle = 'rgba(2, 12, 28, 0.4)';
  ctx.beginPath();
  ctx.ellipse(x + w * 0.5, y + h - 8, w * 0.42, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  // Alas batu pilar
  ctx.fillStyle = '#334155';
  ctx.beginPath();
  drawRoundRect(ctx, x + 14, y + h - 34, w - 28, 26, 6);
  ctx.fill();

  // Batang pilar kuno
  ctx.fillStyle = '#64748B';
  ctx.fillRect(x + 24, y + 26, w - 48, h - 56);
  ctx.strokeStyle = '#1E293B';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(x + 24, y + 26, w - 48, h - 56);

  // Alur & ukiran rune bioluminesen biru muda
  ctx.strokeStyle = '#38BDF8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.5, y + 48);
  ctx.lineTo(x + w * 0.5, y + h - 46);
  ctx.stroke();

  // Kapita atas pilar
  ctx.fillStyle = '#475569';
  ctx.beginPath();
  drawRoundRect(ctx, x + 14, y + 12, w - 28, 22, 6);
  ctx.fill();

  // Lumut laut hijau-pirus di atas pilar
  ctx.fillStyle = '#14B8A6';
  ctx.beginPath();
  ctx.ellipse(x + w * 0.45, y + 14, w * 0.25, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawUnderwaterBiolumCrystal(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
): void {
  ctx.save();
  const cx = x + w * 0.5;
  const cy = y + h * 0.56;
  const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, w * 0.72);
  glow.addColorStop(0, 'rgba(56, 189, 248, 0.46)');
  glow.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, w * 0.72, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#1E3A5F';
  ctx.beginPath();
  ctx.ellipse(cx, y + h - 14, w * 0.36, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  const shards = [
    { dx: -16, dy: 8, sw: 16, sh: 42, tilt: -0.24, c: '#0EA5E9' },
    { dx: 16, dy: 10, sw: 16, sh: 38, tilt: 0.26, c: '#2DD4BF' },
    { dx: 0, dy: 0, sw: 22, sh: 62, tilt: 0, c: '#38BDF8' },
  ];
  for (const sh of shards) {
    ctx.save();
    ctx.translate(cx + sh.dx, y + h - 16 + sh.dy);
    ctx.rotate(sh.tilt);
    ctx.fillStyle = sh.c;
    ctx.beginPath();
    ctx.moveTo(0, -sh.sh);
    ctx.lineTo(sh.sw * 0.5, -sh.sh * 0.3);
    ctx.lineTo(sh.sw * 0.4, 0);
    ctx.lineTo(-sh.sw * 0.4, 0);
    ctx.lineTo(-sh.sw * 0.5, -sh.sh * 0.3);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#E0F2FE';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();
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
  if (prop.sprite === 'ferry_ship_east' || prop.sprite === 'ferry_ship_west') {
    drawFerryShip(ctx, prop.x, prop.y, prop.w, prop.h, nightGlow, prop.sprite === 'ferry_ship_east');
    return;
  }
  if (prop.sprite === 'underwater_tunnel_gate') {
    drawUnderwaterTunnelGate(ctx, prop.x, prop.y, prop.w, prop.h, nightGlow);
    return;
  }
  if (prop.sprite === 'underwater_tunnel_exit') {
    drawUnderwaterTunnelExit(ctx, prop.x, prop.y, prop.w, prop.h);
    return;
  }
  if (prop.sprite === 'underwater_coral_reef') {
    drawUnderwaterCoralReef(ctx, prop.x, prop.y, prop.w, prop.h);
    return;
  }
  if (prop.sprite === 'underwater_kelp_cluster') {
    drawUnderwaterKelpCluster(ctx, prop.x, prop.y, prop.w, prop.h);
    return;
  }
  if (prop.sprite === 'underwater_ancient_pillar') {
    drawUnderwaterAncientPillar(ctx, prop.x, prop.y, prop.w, prop.h);
    return;
  }
  if (prop.sprite === 'underwater_biolum_crystal') {
    drawUnderwaterBiolumCrystal(ctx, prop.x, prop.y, prop.w, prop.h);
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
