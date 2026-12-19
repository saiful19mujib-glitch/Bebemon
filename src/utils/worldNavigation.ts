import {
  AREAS,
  BUILDINGS,
  GARDEN_ORIGIN,
  RENTED_GARDEN_ORIGIN,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from '../data/gameData';
import {
  Area0Estate,
  AreaId,
  BuildingPlacement,
  GameStateData,
  WildSpawnDef,
} from '../types/game';
import { getTilesetStaticCollisionRects } from './tilesetRenderer';

const PLAYER_RADIUS = 12;
const NAV_CELL_SIZE = 30;
export const WILD_MONSTER_HIT_RADIUS = 34;
const WILD_MONSTER_BODY_RADIUS = 30;

export interface RectBox {
  left: number;
  top: number;
  right: number;
  bottom: number;
  isWater?: boolean;
}

interface CircleObstacle {
  x: number;
  y: number;
  radius: number;
  kind: 'forage' | 'worker' | 'wild';
  id?: string;
}

export interface PatrolRuntime {
  spawn: WildSpawnDef;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  pauseUntil: number;
  speedFactor: number;
  wanderPhase: number;
  wanderFreq: number;
}

export interface NavPoint {
  x: number;
  y: number;
}

interface AreaNavGrid {
  areaId: AreaId;
  width: number;
  height: number;
  cols: number;
  rows: number;
  staticRects: RectBox[];
  forageCircles: CircleObstacle[];
  /** Bitmask sel terblokir statis (bangunan + papan + batas tepi) */
  staticBlocked: Uint8Array;
  /** Pemetaan indeks sel -> id semak forage jika sel tersebut hanya diblokir oleh semak */
  forageCellMap: Map<number, string[]>;
}

const navGridCache = new Map<AreaId, AreaNavGrid>();
const staticCollisionRectsCache = new Map<AreaId, RectBox[]>();

export function invalidateNavigationCache(areaId: AreaId): void {
  navGridCache.delete(areaId);
  staticCollisionRectsCache.delete(areaId);
}

export function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function getBuildingCollisionRect(b: BuildingPlacement): RectBox {
  return {
    left: b.x + 20,
    top: b.y + Math.round(b.height * 0.42),
    right: b.x + b.width - 20,
    bottom: b.y + b.height - 12,
  };
}

function getSignpostCollisionRect(s: { x: number; y: number }): RectBox {
  return {
    left: s.x - 10,
    top: s.y + 4,
    right: s.x + 10,
    bottom: s.y + 22,
  };
}

export function getStaticCollisionRects(areaId: AreaId): RectBox[] {
  const cached = staticCollisionRectsCache.get(areaId);
  if (cached) return cached;

  const rects: RectBox[] = [];
  for (const b of Object.values(BUILDINGS)) {
    if (b.areaId === areaId) {
      rects.push(getBuildingCollisionRect(b));
    }
  }
  const area = AREAS[areaId];
  for (const s of area.signposts) {
    rects.push(getSignpostCollisionRect(s));
  }
  for (const tRect of getTilesetStaticCollisionRects(areaId)) {
    rects.push(tRect);
  }
  staticCollisionRectsCache.set(areaId, rects);
  return rects;
}

export function getEstateCollisionRects(otherEstates: Area0Estate[]): RectBox[] {
  const house = BUILDINGS.rumah_player;
  return otherEstates.map((est) => ({
    left: est.houseX + 20,
    top: est.houseY + Math.round(house.height * 0.42),
    right: est.houseX + house.width - 20,
    bottom: est.houseY + house.height - 12,
  }));
}

export function getCircleObstacles(
  areaId: AreaId,
  gs: GameStateData,
  patrols: Map<string, PatrolRuntime>,
  workerPos: { x: number; y: number },
  includeWildBody: boolean,
  options?: {
    skipWorker?: boolean;
    ignoreForageId?: string;
  }
): CircleObstacle[] {
  const circles: CircleObstacle[] = [];
  const area = AREAS[areaId];

  for (const fn of area.forageNodes) {
    if (options?.ignoreForageId && fn.id === options.ignoreForageId) continue;
    circles.push({
      x: fn.x,
      y: fn.y + 2,
      radius: 14,
      kind: 'forage',
      id: fn.id,
    });
  }

  if (!options?.skipWorker && areaId === 'area_0' && gs.workerPokemonUid) {
    circles.push({
      x: workerPos.x,
      y: workerPos.y,
      radius: 18,
      kind: 'worker',
    });
  }

  if (includeWildBody) {
    for (const sp of area.spawns) {
      const patrol = patrols.get(sp.spawnId);
      if (!patrol) continue;
      circles.push({
        x: patrol.x,
        y: patrol.y,
        radius: WILD_MONSTER_BODY_RADIUS,
        kind: 'wild',
        id: sp.spawnId,
      });
    }
  }

  return circles;
}

export function isWildWanderPointSafe(
  x: number,
  y: number,
  areaId: AreaId,
  rects: RectBox[],
  speciesId?: string
): boolean {
  const isKyogre = speciesId === 'kyogre';
  const area = AREAS[areaId];
  const areaW = area?.width ?? WORLD_WIDTH;
  const areaH = area?.height ?? WORLD_HEIGHT;
  const margin = 76;
  if (x < margin || x > areaW - margin || y < margin || y > areaH - margin) {
    return false;
  }

  // Jika Kyogre di Area 3D, batasi agar tetap di perairan samudera luas (tidak keluar ke daratan)
  if (isKyogre && areaId === 'area_3d') {
    const inWestOcean = x <= 1160;
    const inSouthOcean = y >= 1350;
    const inSouthBay = x >= 1740 && y >= 1160;
    if (!inWestOcean && !inSouthOcean && !inSouthBay) {
      return false;
    }
  }

  for (const r of rects) {
    if (isKyogre && r.isWater) {
      continue;
    }
    if (pointInsideInflatedBox(x, y, r, 26)) {
      return false;
    }
  }

  if (area) {
    for (const portal of area.portals) {
      if (Math.hypot(x - portal.x, y - portal.y) < 96) {
        return false;
      }
    }
  }

  if (areaId === 'area_0') {
    const gardenW = GARDEN_ORIGIN.cols * GARDEN_ORIGIN.cellW + (GARDEN_ORIGIN.cols - 1) * GARDEN_ORIGIN.gap;
    const gardenH = GARDEN_ORIGIN.rows * GARDEN_ORIGIN.cellH + (GARDEN_ORIGIN.rows - 1) * GARDEN_ORIGIN.gap;
    if (
      x >= GARDEN_ORIGIN.x - 45 &&
      x <= GARDEN_ORIGIN.x + gardenW + 45 &&
      y >= GARDEN_ORIGIN.y - 45 &&
      y <= GARDEN_ORIGIN.y + gardenH + 45
    ) {
      return false;
    }

    const rentedW =
      RENTED_GARDEN_ORIGIN.cols * RENTED_GARDEN_ORIGIN.cellW +
      (RENTED_GARDEN_ORIGIN.cols - 1) * RENTED_GARDEN_ORIGIN.gap;
    const rentedH =
      RENTED_GARDEN_ORIGIN.rows * RENTED_GARDEN_ORIGIN.cellH +
      (RENTED_GARDEN_ORIGIN.rows - 1) * RENTED_GARDEN_ORIGIN.gap;
    if (
      x >= RENTED_GARDEN_ORIGIN.x - 45 &&
      x <= RENTED_GARDEN_ORIGIN.x + rentedW + 45 &&
      y >= RENTED_GARDEN_ORIGIN.y - 45 &&
      y <= RENTED_GARDEN_ORIGIN.y + rentedH + 45
    ) {
      return false;
    }
  }

  return true;
}

export function pickRandomWildTarget(
  areaId: AreaId,
  currentX: number,
  currentY: number,
  rects: RectBox[],
  fallbackWaypoints?: Array<{ x: number; y: number }>,
  speciesId?: string
): NavPoint {
  const isKyogre = speciesId === 'kyogre';
  const area = AREAS[areaId];
  const areaW = area?.width ?? WORLD_WIDTH;
  const areaH = area?.height ?? WORLD_HEIGHT;
  const margin = 84;

  // Prioritaskan tujuan acak bebas di area yang berjarak dinamis (180..780 px)
  for (let attempt = 0; attempt < 22; attempt++) {
    const useFreeArea = attempt < 16;
    let cx: number;
    let cy: number;
    if (isKyogre && areaId === 'area_3d') {
      if (useFreeArea) {
        // Samudera Barat Area 3D (x: 100..1060, y: 100..2600)
        cx = margin + Math.random() * (1080 - margin);
        cy = margin + Math.random() * (areaH - margin * 2);
      } else {
        const ang = Math.random() * Math.PI * 2;
        const dist = 160 + Math.random() * 340;
        cx = clamp(currentX + Math.cos(ang) * dist, margin, 1100);
        cy = clamp(currentY + Math.sin(ang) * dist, margin, areaH - margin);
      }
    } else if (useFreeArea) {
      cx = margin + Math.random() * Math.max(100, areaW - margin * 2);
      cy = margin + Math.random() * Math.max(100, areaH - margin * 2);
    } else {
      const ang = Math.random() * Math.PI * 2;
      const dist = 160 + Math.random() * 340;
      cx = clamp(currentX + Math.cos(ang) * dist, margin, areaW - margin);
      cy = clamp(currentY + Math.sin(ang) * dist, margin, areaH - margin);
    }
    const distFromCur = Math.hypot(cx - currentX, cy - currentY);
    if (distFromCur < 120 && attempt < 14) continue;
    if (isWildWanderPointSafe(cx, cy, areaId, rects, speciesId)) {
      return { x: Math.round(cx), y: Math.round(cy) };
    }
  }

  if (fallbackWaypoints && fallbackWaypoints.length > 0) {
    const pick = fallbackWaypoints[Math.floor(Math.random() * fallbackWaypoints.length)];
    return { x: pick.x, y: pick.y };
  }
  return { x: Math.round(areaW * 0.5), y: Math.round(areaH * 0.5) };
}

function pointInsideInflatedBox(x: number, y: number, r: RectBox, pad: number): boolean {
  return x >= r.left - pad && x <= r.right + pad && y >= r.top - pad && y <= r.bottom + pad;
}

function circleIntersectsRect(cx: number, cy: number, radius: number, r: RectBox): boolean {
  const nearestX = clamp(cx, r.left, r.right);
  const nearestY = clamp(cy, r.top, r.bottom);
  return Math.hypot(cx - nearestX, cy - nearestY) < radius;
}

function segmentIntersectsBox(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  box: RectBox
): boolean {
  let t0 = 0;
  let t1 = 1;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const checks: Array<[number, number]> = [
    [-dx, x1 - box.left],
    [dx, box.right - x1],
    [-dy, y1 - box.top],
    [dy, box.bottom - y1],
  ];

  for (const [p, q] of checks) {
    if (Math.abs(p) < 1e-6) {
      if (q < 0) return false;
    } else {
      const r = q / p;
      if (p < 0) {
        if (r > t1) return false;
        if (r > t0) t0 = r;
      } else {
        if (r < t0) return false;
        if (r < t1) t1 = r;
      }
    }
  }
  return t0 <= t1;
}

function segmentIntersectsCircle(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  cx: number,
  cy: number,
  radius: number
): boolean {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq < 1e-6) {
    return Math.hypot(cx - x1, cy - y1) < radius;
  }
  const t = clamp(((cx - x1) * dx + (cy - y1) * dy) / lenSq, 0, 1);
  const projX = x1 + t * dx;
  const projY = y1 + t * dy;
  return Math.hypot(cx - projX, cy - projY) < radius;
}

export function resolvePlayerCollisions(
  px: number,
  py: number,
  rects: RectBox[],
  circles: CircleObstacle[],
  areaWidth = WORLD_WIDTH,
  areaHeight = WORLD_HEIGHT
): { x: number; y: number; wildBlocked: boolean } {
  let x = clamp(px, 24, areaWidth - 24);
  let y = clamp(py, 28, areaHeight - 24);
  let wildBlocked = false;

  // 3 iterasi relaksasi: dorongan lingkaran dulu lalu rintangan statis agar tembok selalu menang
  for (let pass = 0; pass < 3; pass++) {
    for (const c of circles) {
      const dx = x - c.x;
      const dy = y - c.y;
      const dist = Math.hypot(dx, dy);
      const minDist = c.radius + PLAYER_RADIUS;
      if (dist < minDist) {
        let nx = 1;
        let ny = 0;
        if (dist > 0.001) {
          nx = dx / dist;
          ny = dy / dist;
        }
        const push = minDist - dist;
        const candX = x + nx * push;
        const candY = y + ny * push;

        // Jika dorongan dari Pokémon liar menekan Player ke kotak bangunan/papan, tandai terhambat & biarkan lewat
        if (
          c.kind === 'wild' &&
          rects.some((r) => circleIntersectsRect(candX, candY, PLAYER_RADIUS, r))
        ) {
          wildBlocked = true;
          continue;
        }

        if (c.kind === 'wild') {
          wildBlocked = true;
        }
        x = candX;
        y = candY;
      }
    }

    for (const r of rects) {
      const cx = clamp(x, r.left, r.right);
      const cy = clamp(y, r.top, r.bottom);
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.hypot(dx, dy);

      if (dist === 0) {
        const dl = x - r.left;
        const dr = r.right - x;
        const dt = y - r.top;
        const db = r.bottom - y;
        const minEdge = Math.min(dl, dr, dt, db);
        if (minEdge === dl) x = r.left - PLAYER_RADIUS;
        else if (minEdge === dr) x = r.right + PLAYER_RADIUS;
        else if (minEdge === dt) y = r.top - PLAYER_RADIUS;
        else y = r.bottom + PLAYER_RADIUS;
      } else if (dist < PLAYER_RADIUS) {
        const push = PLAYER_RADIUS - dist;
        x += (dx / dist) * push;
        y += (dy / dist) * push;
      }
    }

    x = clamp(x, 24, areaWidth - 24);
    y = clamp(y, 28, areaHeight - 24);
  }

  return { x, y, wildBlocked };
}

/**
 * Resolusi pergerakan geser dinding (Wall-Sliding).
 * Menguji perpindahan langsung, sumbu X-lalu-Y, dan sumbu Y-lalu-X untuk memilih
 * kandidat posisi yang memaksimalkan gerak maju tanpa tersangkut di sudut atau tepi dinding.
 */
export function resolvePlayerSlidingMove(
  curX: number,
  curY: number,
  dx: number,
  dy: number,
  rects: RectBox[],
  circles: CircleObstacle[],
  areaWidth = WORLD_WIDTH,
  areaHeight = WORLD_HEIGHT
): { x: number; y: number; wildBlocked: boolean } {
  const targetDist = Math.hypot(dx, dy);
  if (targetDist < 0.001) {
    return { x: curX, y: curY, wildBlocked: false };
  }

  // 1. Gerak langsung (diagonal/lurus utuh)
  const full = resolvePlayerCollisions(curX + dx, curY + dy, rects, circles, areaWidth, areaHeight);
  const fullDist = Math.hypot(full.x - curX, full.y - curY);

  // Jika jalur langsung bebas hambatan (mencapai >= 95% target), gunakan langsung
  if (fullDist >= targetDist * 0.95) {
    return full;
  }

  // 2. Evaluasi Sumbu X dahulu, lalu Y dari posisi baru X (wall sliding horizontal)
  const stepX = resolvePlayerCollisions(curX + dx, curY, rects, circles, areaWidth, areaHeight);
  const stepXY = resolvePlayerCollisions(stepX.x, stepX.y + dy, rects, circles, areaWidth, areaHeight);

  // 3. Evaluasi Sumbu Y dahulu, lalu X dari posisi baru Y (wall sliding vertikal)
  const stepY = resolvePlayerCollisions(curX, curY + dy, rects, circles, areaWidth, areaHeight);
  const stepYX = resolvePlayerCollisions(stepY.x + dx, stepY.y, rects, circles, areaWidth, areaHeight);

  // Skor tiap kandidat berdasarkan proyeksi maju searah dengan vektor tujuan yang diinginkan
  const dirNormX = dx / targetDist;
  const dirNormY = dy / targetDist;

  const scoreCandidate = (candX: number, candY: number): number => {
    const cdx = candX - curX;
    const cdy = candY - curY;
    return cdx * dirNormX + cdy * dirNormY;
  };

  const scoreFull = scoreCandidate(full.x, full.y);
  const scoreXY = scoreCandidate(stepXY.x, stepXY.y);
  const scoreYX = scoreCandidate(stepYX.x, stepYX.y);

  let best = full;
  let bestScore = scoreFull;

  if (scoreXY > bestScore + 0.05) {
    best = stepXY;
    bestScore = scoreXY;
  }
  if (scoreYX > bestScore + 0.05) {
    best = stepYX;
    bestScore = scoreYX;
  }

  const anyWildBlocked = full.wildBlocked || stepXY.wildBlocked || stepYX.wildBlocked;
  return { x: best.x, y: best.y, wildBlocked: anyWildBlocked };
}

function getOrBuildAreaNavGrid(areaId: AreaId): AreaNavGrid {
  const cached = navGridCache.get(areaId);
  if (cached) return cached;

  const staticRects = getStaticCollisionRects(areaId);
  const area = AREAS[areaId];
  const width = area?.width ?? WORLD_WIDTH;
  const height = area?.height ?? WORLD_HEIGHT;
  const cols = Math.ceil(width / NAV_CELL_SIZE);
  const rows = Math.ceil(height / NAV_CELL_SIZE);
  const forageCircles: CircleObstacle[] = area.forageNodes.map((fn) => ({
    x: fn.x,
    y: fn.y + 2,
    radius: 14,
    kind: 'forage',
    id: fn.id,
  }));

  const staticBlocked = new Uint8Array(cols * rows);
  const forageCellMap = new Map<number, string[]>();

  // 1. Tandai batas tepi peta (hanya baris & kolom pinggir)
  for (let r = 0; r < rows; r++) {
    const cy = r * NAV_CELL_SIZE + NAV_CELL_SIZE / 2;
    if (cy < 22 || cy > height - 20) {
      const rowOffset = r * cols;
      for (let c = 0; c < cols; c++) {
        staticBlocked[rowOffset + c] = 1;
      }
    }
  }
  for (let c = 0; c < cols; c++) {
    const cx = c * NAV_CELL_SIZE + NAV_CELL_SIZE / 2;
    if (cx < 20 || cx > width - 20) {
      for (let r = 0; r < rows; r++) {
        staticBlocked[r * cols + c] = 1;
      }
    }
  }

  // 2. Tandai hanya sel yang tumpang tindih dengan kotak kolisi statis
  const rectPad = PLAYER_RADIUS + 4;
  for (const rect of staticRects) {
    const cMin = Math.max(0, Math.floor((rect.left - rectPad) / NAV_CELL_SIZE) - 1);
    const cMax = Math.min(cols - 1, Math.ceil((rect.right + rectPad) / NAV_CELL_SIZE) + 1);
    const rMin = Math.max(0, Math.floor((rect.top - rectPad) / NAV_CELL_SIZE) - 1);
    const rMax = Math.min(rows - 1, Math.ceil((rect.bottom + rectPad) / NAV_CELL_SIZE) + 1);
    for (let r = rMin; r <= rMax; r++) {
      const cy = r * NAV_CELL_SIZE + NAV_CELL_SIZE / 2;
      for (let c = cMin; c <= cMax; c++) {
        const idx = r * cols + c;
        if (staticBlocked[idx] === 1) continue;
        const cx = c * NAV_CELL_SIZE + NAV_CELL_SIZE / 2;
        if (circleIntersectsRect(cx, cy, rectPad, rect)) {
          staticBlocked[idx] = 1;
        }
      }
    }
  }

  // 3. Tandai sel semak forage hanya dalam radius lokalnya
  for (const fc of forageCircles) {
    if (!fc.id) continue;
    const fPad = fc.radius + PLAYER_RADIUS + 2;
    const fPadSq = fPad * fPad;
    const cMin = Math.max(0, Math.floor((fc.x - fPad) / NAV_CELL_SIZE) - 1);
    const cMax = Math.min(cols - 1, Math.ceil((fc.x + fPad) / NAV_CELL_SIZE) + 1);
    const rMin = Math.max(0, Math.floor((fc.y - fPad) / NAV_CELL_SIZE) - 1);
    const rMax = Math.min(rows - 1, Math.ceil((fc.y + fPad) / NAV_CELL_SIZE) + 1);
    for (let r = rMin; r <= rMax; r++) {
      const cy = r * NAV_CELL_SIZE + NAV_CELL_SIZE / 2;
      const dy = cy - fc.y;
      for (let c = cMin; c <= cMax; c++) {
        const idx = r * cols + c;
        if (staticBlocked[idx] === 1) continue;
        const cx = c * NAV_CELL_SIZE + NAV_CELL_SIZE / 2;
        const dx = cx - fc.x;
        if (dx * dx + dy * dy < fPadSq) {
          const list = forageCellMap.get(idx);
          if (list) {
            list.push(fc.id);
          } else {
            forageCellMap.set(idx, [fc.id]);
          }
        }
      }
    }
  }

  const grid: AreaNavGrid = {
    areaId,
    width,
    height,
    cols,
    rows,
    staticRects,
    forageCircles,
    staticBlocked,
    forageCellMap,
  };
  navGridCache.set(areaId, grid);
  return grid;
}

function isCellWalkable(
  grid: AreaNavGrid,
  c: number,
  r: number,
  targetForageId?: string,
  extraRects?: RectBox[]
): boolean {
  if (c < 0 || c >= grid.cols || r < 0 || r >= grid.rows) return false;
  const idx = r * grid.cols + c;
  if (grid.staticBlocked[idx] === 1) return false;

  if (extraRects && extraRects.length > 0) {
    const cx = c * NAV_CELL_SIZE + NAV_CELL_SIZE / 2;
    const cy = r * NAV_CELL_SIZE + NAV_CELL_SIZE / 2;
    const rectPad = PLAYER_RADIUS + 3;
    for (const er of extraRects) {
      if (circleIntersectsRect(cx, cy, rectPad, er)) {
        return false;
      }
    }
  }

  const fIds = grid.forageCellMap.get(idx);
  if (!fIds || fIds.length === 0) return true;
  if (!targetForageId) return false;
  return fIds.every((id) => id === targetForageId);
}

function findNearestWalkableCell(
  grid: AreaNavGrid,
  startC: number,
  startR: number,
  targetForageId?: string,
  extraRects?: RectBox[]
): { c: number; r: number } {
  const sc = clamp(startC, 0, grid.cols - 1);
  const sr = clamp(startR, 0, grid.rows - 1);
  if (isCellWalkable(grid, sc, sr, targetForageId, extraRects)) {
    return { c: sc, r: sr };
  }

  let bestC = sc;
  let bestR = sr;
  let bestDistSq = Infinity;

  for (let rad = 1; rad <= 6; rad++) {
    for (let dr = -rad; dr <= rad; dr++) {
      for (let dc = -rad; dc <= rad; dc++) {
        if (Math.abs(dr) !== rad && Math.abs(dc) !== rad) continue;
        const nc = sc + dc;
        const nr = sr + dr;
        if (!isCellWalkable(grid, nc, nr, targetForageId, extraRects)) continue;
        const dSq = dc * dc + dr * dr;
        if (dSq < bestDistSq) {
          bestDistSq = dSq;
          bestC = nc;
          bestR = nr;
        }
      }
    }
    if (bestDistSq < Infinity) break;
  }

  return { c: bestC, r: bestR };
}

function isLineOfSightClear(
  grid: AreaNavGrid,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  targetForageId?: string,
  extraRects?: RectBox[]
): boolean {
  const pad = PLAYER_RADIUS + 3;
  const allRects = extraRects && extraRects.length > 0 ? [...grid.staticRects, ...extraRects] : grid.staticRects;
  for (const r of allRects) {
    const inf: RectBox = {
      left: r.left - pad,
      top: r.top - pad,
      right: r.right + pad,
      bottom: r.bottom + pad,
    };
    if (segmentIntersectsBox(x1, y1, x2, y2, inf)) {
      return false;
    }
  }
  for (const fc of grid.forageCircles) {
    if (targetForageId && fc.id === targetForageId) continue;
    if (segmentIntersectsCircle(x1, y1, x2, y2, fc.x, fc.y, fc.radius + PLAYER_RADIUS + 1)) {
      return false;
    }
  }
  return true;
}

export function findNearestSafeWorldPoint(
  areaId: AreaId,
  px: number,
  py: number,
  targetForageId?: string,
  extraRects?: RectBox[]
): NavPoint {
  const grid = getOrBuildAreaNavGrid(areaId);
  const c = Math.floor(clamp(px, 0, grid.width - 1) / NAV_CELL_SIZE);
  const r = Math.floor(clamp(py, 0, grid.height - 1) / NAV_CELL_SIZE);
  const safeCell = findNearestWalkableCell(grid, c, r, targetForageId, extraRects);
  return {
    x: clamp(safeCell.c * NAV_CELL_SIZE + NAV_CELL_SIZE / 2, 26, grid.width - 26),
    y: clamp(safeCell.r * NAV_CELL_SIZE + NAV_CELL_SIZE / 2, 30, grid.height - 26),
  };
}

export function findAreaGridPath(
  areaId: AreaId,
  startX: number,
  startY: number,
  goalX: number,
  goalY: number,
  targetForageId?: string,
  extraRects?: RectBox[]
): NavPoint[] {
  const grid = getOrBuildAreaNavGrid(areaId);

  // Jalur cepat jika garis pandang langsung sudah bebas 100%
  if (isLineOfSightClear(grid, startX, startY, goalX, goalY, targetForageId, extraRects)) {
    return [{ x: goalX, y: goalY }];
  }

  const rawStartC = Math.floor(clamp(startX, 0, grid.width - 1) / NAV_CELL_SIZE);
  const rawStartR = Math.floor(clamp(startY, 0, grid.height - 1) / NAV_CELL_SIZE);
  const rawGoalC = Math.floor(clamp(goalX, 0, grid.width - 1) / NAV_CELL_SIZE);
  const rawGoalR = Math.floor(clamp(goalY, 0, grid.height - 1) / NAV_CELL_SIZE);

  const startCell = findNearestWalkableCell(grid, rawStartC, rawStartR, targetForageId, extraRects);
  const goalCell = findNearestWalkableCell(grid, rawGoalC, rawGoalR, targetForageId, extraRects);

  const startIdx = startCell.r * grid.cols + startCell.c;
  const goalIdx = goalCell.r * grid.cols + goalCell.c;

  if (startIdx === goalIdx) {
    return [{ x: goalX, y: goalY }];
  }

  const totalCells = grid.cols * grid.rows;
  const gScore = new Float32Array(totalCells);
  gScore.fill(Infinity);
  const fScore = new Float32Array(totalCells);
  fScore.fill(Infinity);
  const cameFrom = new Int32Array(totalCells);
  cameFrom.fill(-1);
  const closed = new Uint8Array(totalCells);
  const inOpen = new Uint8Array(totalCells);

  const openList: number[] = [startIdx];
  inOpen[startIdx] = 1;
  gScore[startIdx] = 0;
  fScore[startIdx] = Math.hypot(goalCell.c - startCell.c, goalCell.r - startCell.r);

  const dirs = [
    [1, 0, 1],
    [-1, 0, 1],
    [0, 1, 1],
    [0, -1, 1],
    [1, 1, Math.SQRT2],
    [1, -1, Math.SQRT2],
    [-1, 1, Math.SQRT2],
    [-1, -1, Math.SQRT2],
  ] as const;

  let foundGoal = false;

  while (openList.length > 0) {
    let bestOpenPos = 0;
    let bestF = fScore[openList[0]];
    for (let i = 1; i < openList.length; i++) {
      const f = fScore[openList[i]];
      if (f < bestF) {
        bestF = f;
        bestOpenPos = i;
      }
    }

    const current = openList[bestOpenPos];
    openList[bestOpenPos] = openList[openList.length - 1];
    openList.pop();
    inOpen[current] = 0;

    if (current === goalIdx) {
      foundGoal = true;
      break;
    }

    closed[current] = 1;
    const cc = current % grid.cols;
    const cr = Math.floor(current / grid.cols);

    for (const [dc, dr, stepCost] of dirs) {
      const nc = cc + dc;
      const nr = cr + dr;
      if (!isCellWalkable(grid, nc, nr, targetForageId, extraRects)) continue;

      // Cegah memotong sudut bangunan/papan saat bergerak diagonal
      if (dc !== 0 && dr !== 0) {
        if (
          !isCellWalkable(grid, cc + dc, cr, targetForageId, extraRects) ||
          !isCellWalkable(grid, cc, cr + dr, targetForageId, extraRects)
        ) {
          continue;
        }
      }

      const nIdx = nr * grid.cols + nc;
      if (closed[nIdx] === 1) continue;

      const tentativeG = gScore[current] + stepCost;
      if (tentativeG < gScore[nIdx]) {
        cameFrom[nIdx] = current;
        gScore[nIdx] = tentativeG;
        fScore[nIdx] = tentativeG + Math.hypot(goalCell.c - nc, goalCell.r - nr);
        if (inOpen[nIdx] === 0) {
          openList.push(nIdx);
          inOpen[nIdx] = 1;
        }
      }
    }
  }

  if (!foundGoal) {
    return [{ x: goalX, y: goalY }];
  }

  const rawPoints: NavPoint[] = [];
  let trace = goalIdx;
  while (trace !== -1 && trace !== startIdx) {
    const tc = trace % grid.cols;
    const tr = Math.floor(trace / grid.cols);
    rawPoints.push({
      x: tc * NAV_CELL_SIZE + NAV_CELL_SIZE / 2,
      y: tr * NAV_CELL_SIZE + NAV_CELL_SIZE / 2,
    });
    trace = cameFrom[trace];
  }
  rawPoints.reverse();

  // Ganti titik paling akhir dengan koordinat tujuan aktual bila tidak terhalang tembok
  if (rawPoints.length > 0) {
    rawPoints[rawPoints.length - 1] = { x: goalX, y: goalY };
  } else {
    rawPoints.push({ x: goalX, y: goalY });
  }

  // String-pulling: sederhanakan waypoint menjadi segmen garis lurus bebas halangan
  const smoothed: NavPoint[] = [];
  let anchorX = startX;
  let anchorY = startY;
  let i = 0;

  while (i < rawPoints.length) {
    let furthest = i;
    for (let j = rawPoints.length - 1; j > i; j--) {
      if (isLineOfSightClear(grid, anchorX, anchorY, rawPoints[j].x, rawPoints[j].y, targetForageId, extraRects)) {
        furthest = j;
        break;
      }
    }
    const chosen = rawPoints[furthest];
    smoothed.push(chosen);
    anchorX = chosen.x;
    anchorY = chosen.y;
    i = furthest + 1;
  }

  return smoothed.length > 0 ? smoothed : [{ x: goalX, y: goalY }];
}

export function computeAiSteering(
  px: number,
  py: number,
  destX: number,
  destY: number,
  spawns: WildSpawnDef[],
  patrols: Map<string, PatrolRuntime>,
  rects: RectBox[],
  circles: CircleObstacle[],
  options: {
    avoidWildWeight: number;
    targetForageId?: string;
    prevSteer: { x: number; y: number } | null;
    ignoreEdgePenalty?: boolean;
    areaWidth?: number;
    areaHeight?: number;
  }
): { nx: number; ny: number } {
  const areaWidth = options.areaWidth ?? WORLD_WIDTH;
  const areaHeight = options.areaHeight ?? WORLD_HEIGHT;
  const dx = destX - px;
  const dy = destY - py;
  const dist = Math.hypot(dx, dy) || 1;
  const targetNx = dx / dist;
  const targetNy = dy / dist;

  // Deteksi sisi putaran kemudi sebelumnya (-1: kiri, +1: kanan)
  let prevTurnSide = 0;
  if (options.prevSteer) {
    const cross = targetNx * options.prevSteer.y - targetNy * options.prevSteer.x;
    if (cross > 0.08) prevTurnSide = 1;
    else if (cross < -0.08) prevTurnSide = -1;
  }

  // Atur urutan sudut uji: utamakan sisi belok yang sudah dimulai untuk mencegah osilasi kiri-kanan
  const baseMagnitudes = [0, 0.3, 0.6, 0.95, 1.35, 1.8, 2.2];
  const angles: number[] = [0];
  for (let m = 1; m < baseMagnitudes.length; m++) {
    const mag = baseMagnitudes[m];
    if (prevTurnSide === -1) {
      angles.push(-mag, mag);
    } else {
      angles.push(mag, -mag);
    }
  }

  const probeDistances = [18, 38, 64];
  let bestScore = -Infinity;
  let bestNx = targetNx;
  let bestNy = targetNy;

  for (const ang of angles) {
    const cosA = Math.cos(ang);
    const sinA = Math.sin(ang);
    const ux = targetNx * cosA - targetNy * sinA;
    const uy = targetNx * sinA + targetNy * cosA;

    // Bobot keselarasan dengan arah target utama
    let score = (ux * targetNx + uy * targetNy) * 2.8;

    // Histeresis kemudi: bobot kuat mempertahankan inersia putaran agar tidak bergoyang bolak-balik (anti-loop)
    if (options.prevSteer) {
      const dotPrev = ux * options.prevSteer.x + uy * options.prevSteer.y;
      score += dotPrev * 2.4;

      if (prevTurnSide !== 0 && ang !== 0) {
        const thisSide = ang > 0 ? 1 : -1;
        if (thisSide === prevTurnSide) {
          score += 2.2; // Bonus konsistensi sisi belok
        } else {
          score -= 2.2; // Penalti membalik arah belok saat rintangan masih di depan
        }
      }
    }

    for (let i = 0; i < probeDistances.length; i++) {
      const d = probeDistances[i];
      if (d > dist + 12 && i > 0) continue;
      const sx = px + ux * d;
      const sy = py + uy * d;
      const nearFactor = i === 0 ? 1.6 : i === 1 ? 1.1 : 0.7;

      if (!options.ignoreEdgePenalty && (sx < 26 || sx > areaWidth - 26 || sy < 30 || sy > areaHeight - 26)) {
        score -= 14 * nearFactor;
      }

      for (const r of rects) {
        if (pointInsideInflatedBox(sx, sy, r, PLAYER_RADIUS + 4)) {
          score -= 14 * nearFactor;
        }
      }

      for (const c of circles) {
        if (c.kind === 'wild' || c.kind === 'worker') continue;
        if (c.kind === 'forage' && c.id === options.targetForageId) continue;
        const cdist = Math.hypot(sx - c.x, sy - c.y);
        const minC = c.radius + PLAYER_RADIUS + 4;
        if (cdist < minC) {
          score -= 9 * nearFactor;
        }
      }

      if (options.avoidWildWeight > 0) {
        const bodyDist = WILD_MONSTER_BODY_RADIUS + PLAYER_RADIUS + 6;
        const safeRadius = 96;
        for (const sp of spawns) {
          const patrol = patrols.get(sp.spawnId);
          if (!patrol) continue;
          const pdist = Math.hypot(sx - patrol.x, sy - patrol.y);
          if (pdist < bodyDist) {
            score -= 9.5 * nearFactor;
          } else if (pdist < safeRadius) {
            score -= ((safeRadius - pdist) / safeRadius) * 4.5 * options.avoidWildWeight * nearFactor;
          }
        }
      }
    }

    if (score > bestScore) {
      bestScore = score;
      bestNx = ux;
      bestNy = uy;
    }
  }

  // Smoothing arah output untuk menghaluskan transisi sudut belok
  if (options.prevSteer) {
    const blendX = options.prevSteer.x * 0.25 + bestNx * 0.75;
    const blendY = options.prevSteer.y * 0.25 + bestNy * 0.75;
    const bLen = Math.hypot(blendX, blendY) || 1;
    return { nx: blendX / bLen, ny: blendY / bLen };
  }

  return { nx: bestNx, ny: bestNy };
}
