import { Area0Layout, BuildingPlacement } from '../types/game';
import {
  AREA_SCENE_LAYOUTS,
  getAreaSceneProps,
  ScenePropPlacement,
} from './tilesetRenderer';
import {
  BUILDINGS,
  AREA_0_HEIGHT,
  DEFAULT_AREA0_LAYOUT,
  GARDEN_ORIGIN,
  WORLD_WIDTH,
} from '../data/gameData';

interface LayoutRect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

const TREE_SPRITES = new Set(['pine_tree', 'oak_tree', 'orange_tree']);
const BUILDING_SPRITES = new Set(['cabin_small', 'stone_manor', 'shop_plain']);
const LAYOUT_GRID_SIZE = 1;
const LAYOUT_MARGIN = 24;

function getBuildingRect(building: BuildingPlacement): LayoutRect {
  return {
    left: building.x,
    top: building.y,
    right: building.x + building.width,
    bottom: building.y + building.height,
  };
}

function getPropRect(prop: ScenePropPlacement): LayoutRect {
  if (TREE_SPRITES.has(prop.sprite) && prop.collisionInset) {
    return {
      left: prop.x + prop.collisionInset.left,
      top: prop.y + prop.collisionInset.top,
      right: prop.x + prop.w - prop.collisionInset.right,
      bottom: prop.y + prop.h - prop.collisionInset.bottom,
    };
  }
  return {
    left: prop.x,
    top: prop.y,
    right: prop.x + prop.w,
    bottom: prop.y + prop.h,
  };
}

function overlaps(a: LayoutRect, b: LayoutRect): boolean {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}

function touches(a: LayoutRect, b: LayoutRect): boolean {
  const verticalOverlap = a.top < b.bottom && a.bottom > b.top;
  const horizontalOverlap = a.left < b.right && a.right > b.left;
  return (
    (a.right === b.left || b.right === a.left) && verticalOverlap ||
    (a.bottom === b.top || b.bottom === a.top) && horizontalOverlap
  );
}

function getLayoutObstacles(): LayoutRect[] {
  const buildings = Object.values(BUILDINGS)
    .filter((building) => building.areaId === 'area_0' && building.id !== 'rumah_player')
    .map(getBuildingRect);
  const props = getAreaSceneProps('area_0')
    .filter((prop) => TREE_SPRITES.has(prop.sprite) || BUILDING_SPRITES.has(prop.sprite))
    .map(getPropRect);
  const roads = AREA_SCENE_LAYOUTS.area_0.roads.map((road) => ({
    left: road.x,
    top: road.y,
    right: road.x + road.w,
    bottom: road.y + road.h,
  }));
  const water = AREA_SCENE_LAYOUTS.area_0.waterRects.map((pool) => ({
    left: pool.x,
    top: pool.y,
    right: pool.x + pool.w,
    bottom: pool.y + pool.h,
  }));
  return [...buildings, ...props, ...roads, ...water];
}

function isWithinArea(rect: LayoutRect): boolean {
  return (
    rect.left >= LAYOUT_MARGIN &&
    rect.top >= LAYOUT_MARGIN &&
    rect.right <= WORLD_WIDTH - LAYOUT_MARGIN &&
    rect.bottom <= AREA_0_HEIGHT - LAYOUT_MARGIN
  );
}

function isValidLayout(layout: Area0Layout, requireGardenTouch: boolean): boolean {
  const values = [layout.houseX, layout.houseY, layout.gardenX, layout.gardenY];
  if (values.some((value) => !Number.isInteger(value) || value % LAYOUT_GRID_SIZE !== 0)) {
    return false;
  }

  const house = BUILDINGS.rumah_player;
  const gardenWidth =
    GARDEN_ORIGIN.cols * GARDEN_ORIGIN.cellW +
    (GARDEN_ORIGIN.cols - 1) * GARDEN_ORIGIN.gap +
    20;
  const gardenHeight =
    GARDEN_ORIGIN.rows * GARDEN_ORIGIN.cellH +
    (GARDEN_ORIGIN.rows - 1) * GARDEN_ORIGIN.gap +
    20;
  const houseRect = {
    left: layout.houseX,
    top: layout.houseY,
    right: layout.houseX + house.width,
    bottom: layout.houseY + house.height,
  };
  const gardenRect = {
    left: layout.gardenX - 10,
    top: layout.gardenY - 10,
    right: layout.gardenX + gardenWidth - 10,
    bottom: layout.gardenY + gardenHeight - 10,
  };

  if (
    !isWithinArea(houseRect) ||
    !isWithinArea(gardenRect) ||
    overlaps(houseRect, gardenRect) ||
    (requireGardenTouch && !touches(houseRect, gardenRect))
  ) {
    return false;
  }

  const obstacles = getLayoutObstacles();
  return ![houseRect, gardenRect].some((item) => obstacles.some((obstacle) => overlaps(item, obstacle)));
}

export function isValidArea0Layout(layout: Area0Layout): boolean {
  return isValidLayout(layout, true);
}

export function getDefaultArea0Layout(): Area0Layout {
  return { ...DEFAULT_AREA0_LAYOUT };
}

export function normalizeArea0Layout(value: unknown): Area0Layout {
  if (!value || typeof value !== 'object') {
    throw new Error('Data tata letak Area 00 tidak valid.');
  }

  const raw = value as Partial<Area0Layout>;
  const layout = {
    houseX: Number(raw.houseX),
    houseY: Number(raw.houseY),
    gardenX: Number(raw.gardenX),
    gardenY: Number(raw.gardenY),
  };
  if (isValidArea0Layout(layout)) return layout;
  if (isValidLayout(layout, false)) {
    return getDefaultArea0Layout();
  }
  throw new Error('Tata letak Area 00 menabrak objek atau berada di luar area.');
}
