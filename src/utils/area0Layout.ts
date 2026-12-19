import { Area0Estate, Area0Layout, BuildingPlacement } from '../types/game';
import {
  AREAS,
  AREA_0_HEIGHT,
  BUILDINGS,
  DEFAULT_AREA0_LAYOUT,
  GARDEN_ORIGIN,
  RENTED_GARDEN_ORIGIN,
  WORLD_WIDTH,
} from '../data/gameData';
import {
  AREA_SCENE_LAYOUTS,
  getAreaSceneProps,
  ScenePropPlacement,
} from './tilesetRenderer';

interface LayoutRect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

const TREE_SPRITES = new Set(['pine_tree', 'oak_tree', 'orange_tree']);
const BUILDING_SPRITES = new Set(['cabin_small', 'stone_manor', 'shop_plain', 'hedge_u']);
const LAYOUT_GRID_SIZE = 1;
const LAYOUT_MARGIN = 24;
const ESTATE_GAP = 14;

function getBuildingRect(building: BuildingPlacement): LayoutRect {
  return {
    left: building.x,
    top: building.y,
    right: building.x + building.width,
    bottom: building.y + building.height,
  };
}

function getPropRect(prop: ScenePropPlacement): LayoutRect {
  if (prop.collisionInset) {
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

function getGardenBounds() {
  const gardenWidth =
    GARDEN_ORIGIN.cols * GARDEN_ORIGIN.cellW +
    (GARDEN_ORIGIN.cols - 1) * GARDEN_ORIGIN.gap +
    20;
  const gardenHeight =
    GARDEN_ORIGIN.rows * GARDEN_ORIGIN.cellH +
    (GARDEN_ORIGIN.rows - 1) * GARDEN_ORIGIN.gap +
    20;
  return { gardenWidth, gardenHeight };
}

function makeHouseRect(x: number, y: number): LayoutRect {
  const house = BUILDINGS.rumah_player;
  return {
    left: x,
    top: y,
    right: x + house.width,
    bottom: y + house.height,
  };
}

function makeGardenRect(x: number, y: number): LayoutRect {
  const { gardenWidth, gardenHeight } = getGardenBounds();
  return {
    left: x - 10,
    top: y - 10,
    right: x + gardenWidth - 10,
    bottom: y + gardenHeight - 10,
  };
}

function padRect(r: LayoutRect, pad: number): LayoutRect {
  return {
    left: r.left - pad,
    top: r.top - pad,
    right: r.right + pad,
    bottom: r.bottom + pad,
  };
}

export function getLayoutObstacles(otherEstates: Area0Estate[] = []): LayoutRect[] {
  const buildings = Object.values(BUILDINGS)
    .filter((building) => building.areaId === 'area_0' && building.id !== 'rumah_player')
    .map(getBuildingRect);

  const rentedW =
    RENTED_GARDEN_ORIGIN.cols * RENTED_GARDEN_ORIGIN.cellW +
    (RENTED_GARDEN_ORIGIN.cols - 1) * RENTED_GARDEN_ORIGIN.gap +
    20;
  const rentedH =
    RENTED_GARDEN_ORIGIN.rows * RENTED_GARDEN_ORIGIN.cellH +
    (RENTED_GARDEN_ORIGIN.rows - 1) * RENTED_GARDEN_ORIGIN.gap +
    20;
  const rentedRect: LayoutRect = {
    left: RENTED_GARDEN_ORIGIN.x - 10,
    top: RENTED_GARDEN_ORIGIN.y - 10,
    right: RENTED_GARDEN_ORIGIN.x + rentedW - 10,
    bottom: RENTED_GARDEN_ORIGIN.y + rentedH - 10,
  };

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
  const portals = (AREAS.area_0?.portals || []).map((p) => ({
    left: p.x - 56,
    top: p.y - 56,
    right: p.x + 56,
    bottom: p.y + 56,
  }));

  const otherEstateRects: LayoutRect[] = [];
  for (const est of otherEstates) {
    otherEstateRects.push(padRect(makeHouseRect(est.houseX, est.houseY), ESTATE_GAP));
    otherEstateRects.push(padRect(makeGardenRect(est.gardenX, est.gardenY), ESTATE_GAP));
  }

  return [...buildings, rentedRect, ...props, ...roads, ...water, ...portals, ...otherEstateRects];
}

function isWithinArea(rect: LayoutRect): boolean {
  return (
    rect.left >= LAYOUT_MARGIN &&
    rect.top >= LAYOUT_MARGIN &&
    rect.right <= WORLD_WIDTH - LAYOUT_MARGIN &&
    rect.bottom <= AREA_0_HEIGHT - LAYOUT_MARGIN
  );
}

function clampNum(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(value)));
}

export function clampArea0Layout(
  layout: Area0Layout,
  movedKind: 'house' | 'garden' = 'house',
  otherEstates: Area0Estate[] = []
): Area0Layout {
  const house = BUILDINGS.rumah_player;
  const { gardenWidth, gardenHeight } = getGardenBounds();

  const minHouseX = LAYOUT_MARGIN;
  const maxHouseX = WORLD_WIDTH - LAYOUT_MARGIN - house.width;
  const minHouseY = LAYOUT_MARGIN;
  const maxHouseY = AREA_0_HEIGHT - LAYOUT_MARGIN - house.height;

  const minGardenX = LAYOUT_MARGIN + 10;
  const maxGardenX = WORLD_WIDTH - LAYOUT_MARGIN - gardenWidth + 10;
  const minGardenY = LAYOUT_MARGIN + 10;
  const maxGardenY = AREA_0_HEIGHT - LAYOUT_MARGIN - gardenHeight + 10;

  let houseX = clampNum(layout.houseX, minHouseX, maxHouseX);
  let houseY = clampNum(layout.houseY, minHouseY, maxHouseY);
  let gardenX = clampNum(layout.gardenX, minGardenX, maxGardenX);
  let gardenY = clampNum(layout.gardenY, minGardenY, maxGardenY);

  const hRect = makeHouseRect(houseX, houseY);
  const gRect = makeGardenRect(gardenX, gardenY);

  if (overlaps(hRect, gRect)) {
    if (movedKind === 'house') {
      const candidates = [
        { x: gRect.left - house.width, y: houseY },
        { x: gRect.right, y: houseY },
        { x: houseX, y: gRect.top - house.height },
        { x: houseX, y: gRect.bottom },
      ].filter((c) => isWithinArea(makeHouseRect(c.x, c.y)));

      if (candidates.length > 0) {
        candidates.sort(
          (a, b) =>
            Math.hypot(a.x - houseX, a.y - houseY) - Math.hypot(b.x - houseX, b.y - houseY)
        );
        houseX = candidates[0].x;
        houseY = candidates[0].y;
      }
    } else {
      const candidates = [
        { x: hRect.left - gardenWidth + 10, y: gardenY },
        { x: hRect.right + 10, y: gardenY },
        { x: gardenX, y: hRect.top - gardenHeight + 10 },
        { x: gardenX, y: hRect.bottom + 10 },
      ].filter((c) => isWithinArea(makeGardenRect(c.x, c.y)));

      if (candidates.length > 0) {
        candidates.sort(
          (a, b) =>
            Math.hypot(a.x - gardenX, a.y - gardenY) - Math.hypot(b.x - gardenX, b.y - gardenY)
        );
        gardenX = candidates[0].x;
        gardenY = candidates[0].y;
      }
    }
  }

  const candidate: Area0Layout = { houseX, houseY, gardenX, gardenY };
  if (isValidArea0Layout(candidate, otherEstates)) {
    return candidate;
  }
  return candidate;
}

export function isValidArea0Layout(
  layout: Area0Layout,
  otherEstates: Area0Estate[] = []
): boolean {
  const values = [layout.houseX, layout.houseY, layout.gardenX, layout.gardenY];
  if (
    values.some(
      (value) =>
        typeof value !== 'number' ||
        !Number.isFinite(value) ||
        !Number.isInteger(value) ||
        value % LAYOUT_GRID_SIZE !== 0
    )
  ) {
    return false;
  }

  const houseRect = makeHouseRect(layout.houseX, layout.houseY);
  const gardenRect = makeGardenRect(layout.gardenX, layout.gardenY);

  if (
    !isWithinArea(houseRect) ||
    !isWithinArea(gardenRect) ||
    overlaps(houseRect, gardenRect)
  ) {
    return false;
  }

  const obstacles = getLayoutObstacles(otherEstates);
  for (const obs of obstacles) {
    if (overlaps(houseRect, obs) || overlaps(gardenRect, obs)) {
      return false;
    }
  }

  return true;
}

export function findFreeArea0Layout(
  otherEstates: Area0Estate[] = [],
  preferred?: Area0Layout
): Area0Layout {
  if (preferred && isValidArea0Layout(preferred, otherEstates)) {
    return preferred;
  }
  if (isValidArea0Layout(DEFAULT_AREA0_LAYOUT, otherEstates)) {
    return { ...DEFAULT_AREA0_LAYOUT };
  }

  const house = BUILDINGS.rumah_player;
  const maxX = WORLD_WIDTH - LAYOUT_MARGIN - house.width - 280;
  const maxY = AREA_0_HEIGHT - LAYOUT_MARGIN - 280;

  // Prefer lower meadow (y >= 1340) and upper open clearings
  for (let y = 1360; y <= maxY; y += 80) {
    for (let x = 60; x <= maxX; x += 90) {
      const sideBySide: Area0Layout = {
        houseX: x,
        houseY: y,
        gardenX: x + house.width + 18,
        gardenY: Math.max(LAYOUT_MARGIN + 10, y - 24),
      };
      if (isValidArea0Layout(sideBySide, otherEstates)) {
        return sideBySide;
      }
    }
  }

  for (let y = 140; y <= 1360; y += 80) {
    for (let x = 60; x <= maxX; x += 90) {
      const sideBySide: Area0Layout = {
        houseX: x,
        houseY: y,
        gardenX: x + house.width + 18,
        gardenY: Math.max(LAYOUT_MARGIN + 10, y - 24),
      };
      if (isValidArea0Layout(sideBySide, otherEstates)) {
        return sideBySide;
      }
    }
  }

  return { ...DEFAULT_AREA0_LAYOUT };
}

export function getDefaultArea0Layout(): Area0Layout {
  return { ...DEFAULT_AREA0_LAYOUT };
}

export function normalizeArea0Layout(
  value: unknown,
  otherEstates: Area0Estate[] = []
): Area0Layout {
  if (!value || typeof value !== 'object') {
    throw new Error('Data tata letak Area 00 tidak valid.');
  }

  const raw = value as Partial<Area0Layout>;
  const layout = {
    houseX: Math.round(Number(raw.houseX)),
    houseY: Math.round(Number(raw.houseY)),
    gardenX: Math.round(Number(raw.gardenX)),
    gardenY: Math.round(Number(raw.gardenY)),
  };
  if (isValidArea0Layout(layout, otherEstates)) return layout;
  if (
    Number.isFinite(layout.houseX) &&
    Number.isFinite(layout.houseY) &&
    Number.isFinite(layout.gardenX) &&
    Number.isFinite(layout.gardenY)
  ) {
    return clampArea0Layout(layout, 'garden', otherEstates);
  }
  throw new Error('Tata letak Area 00 menabrak objek atau berada di luar area.');
}
