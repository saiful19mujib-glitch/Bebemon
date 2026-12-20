import React, { useEffect, useRef } from 'react';
import { soundEngine } from '../audio/soundEngine';
import {
  AREAS,
  BERRIES,
  BERRY_MAP,
  BUILDINGS,
  FARM_CELL_GAP,
  FARM_CELL_SIZE,
  FUSION_FORMS,
  FUSION_FORM_LIST,
  HYPER_FORM_LIST,
  GAME_MINUTES_PER_REAL_SEC,
  GARDEN_ORIGIN,
  GARDEN_PLOT_COUNT,
  PLAYER_SPEED,
  PLAYER_SPRITE_HEIGHT,
  POKEMON_SPECIES,
  SHIP_DOCKS,
  WORLD_HEIGHT,
  WORLD_WIDTH,
  findNextPortalTowards,
  getAreaHopDistance,
  getPokemonDisplayScale,
} from '../data/gameData';
import {
  Area0Estate,
  Area0Layout,
  Area2EFarmBounds,
  ActiveModal,
  AreaId,
  BuildingId,
  BuildingPlacement,
  ForageNodeDef,
  FusionFormId,
  GameStateData,
  GardenPlot,
  OnlinePlayerPresence,
  PortalDef,
  ShipDockDef,
  TrainerCharacterId,
  WildSpawnDef,
  ZoomLevel,
} from '../types/game';
import { clampArea0Layout, isValidArea0Layout } from '../utils/area0Layout';
import {
  getCachedAsset,
  getCachedTrainerRigs,
  getCachedTrainerSprites,
  loadSpriteAsset,
  preloadWorldMaps,
} from '../utils/imageCache';
import {
  NavPoint,
  PatrolRuntime,
  WILD_MONSTER_HIT_RADIUS,
  clamp,
  computeAiSteering,
  findAreaGridPath,
  findNearestSafeWorldPoint,
  getCircleObstacles,
  getEstateCollisionRects,
  getStaticCollisionRects,
  isWildWanderPointSafe,
  pickRandomWildTarget,
  resolvePlayerCollisions,
  resolvePlayerSlidingMove,
} from '../utils/worldNavigation';
import {
  AREA_SCENE_LAYOUTS,
  drawTilesetProp,
  getAreaSceneProps,
  getAreaTerrainCanvas,
  getTilesetBuildingCanvas,
} from '../utils/tilesetRenderer';

export type AutoPlayAction =
  | { type: 'PLANT'; plotIndex: number }
  | { type: 'WATER'; plotIndex: number }
  | { type: 'HARVEST'; plotIndex: number }
  | { type: 'BUY_SEEDS' }
  | { type: 'SELL_BERRIES' };

// Batas maksimal jarak interaksi pemain ke obyek = ~2 langkah (<= 54 px dunia)
const MAX_INTERACTION_DIST_DOOR = 54;
const MAX_INTERACTION_DIST_PLOT = 52;
const MAX_INTERACTION_DIST_FORAGE = 52;
const AREA2E_FARM_CELL = FARM_CELL_SIZE;
const AREA2E_FARM_GAP = FARM_CELL_GAP;
const AREA2E_FARM_PITCH = AREA2E_FARM_CELL + AREA2E_FARM_GAP;
const AREA2E_FARM_MIN_SIDE = 5;
const DEFAULT_AREA2E_FARM_BOUNDS: Area2EFarmBounds = {
  x: 1872,
  y: 988,
  cols: AREA2E_FARM_MIN_SIDE,
  rows: AREA2E_FARM_MIN_SIDE,
};

type Area2EFarmDragCandidate = {
  pointerId: number;
  startX: number;
  startY: number;
  clientX: number;
  clientY: number;
};

type Area2EFarmDrag = {
  pointerId: number;
  startCol: number;
  startRow: number;
  endCol: number;
  endRow: number;
};

function getArea2EFarmBoundsFromDrag(drag: Area2EFarmDrag): Area2EFarmBounds | null {
  const minCol = Math.min(drag.startCol, drag.endCol);
  const maxCol = Math.max(drag.startCol, drag.endCol);
  const minRow = Math.min(drag.startRow, drag.endRow);
  const maxRow = Math.max(drag.startRow, drag.endRow);
  const cols = maxCol - minCol + 1;
  const rows = maxRow - minRow + 1;
  if (cols < AREA2E_FARM_MIN_SIDE || rows < AREA2E_FARM_MIN_SIDE) return null;

  const x = minCol * AREA2E_FARM_PITCH;
  const y = minRow * AREA2E_FARM_PITCH;
  const roads = AREA_SCENE_LAYOUTS.area_2e.roads;
  for (let row = minRow; row <= maxRow; row++) {
    for (let col = minCol; col <= maxCol; col++) {
      const cellX = col * AREA2E_FARM_PITCH;
      const cellY = row * AREA2E_FARM_PITCH;
      if (
        cellX < 0 || cellY < 0 ||
        cellX + AREA2E_FARM_CELL > AREAS.area_2e.width ||
        cellY + AREA2E_FARM_CELL > AREAS.area_2e.height ||
        roads.some((road) =>
          cellX < road.x + road.w && cellX + AREA2E_FARM_CELL > road.x &&
          cellY < road.y + road.h && cellY + AREA2E_FARM_CELL > road.y
        ) ||
        AREAS.area_2e.portals.some((portal) => {
          const nearestX = clamp(portal.x, cellX, cellX + AREA2E_FARM_CELL);
          const nearestY = clamp(portal.y, cellY, cellY + AREA2E_FARM_CELL);
          return Math.hypot(portal.x - nearestX, portal.y - nearestY) < portal.radius + 10;
        })
      ) return null;
    }
  }
  return { x, y, cols, rows };
}

function getArea2EFarmPlotRect(index: number, bounds: Area2EFarmBounds) {
  const col = index % bounds.cols;
  const row = Math.floor(index / bounds.cols);
  return {
    x: bounds.x + col * AREA2E_FARM_PITCH,
    y: bounds.y + row * AREA2E_FARM_PITCH,
    w: AREA2E_FARM_CELL,
    h: AREA2E_FARM_CELL,
  };
}

function getArea2EFarmPlotIndexAt(x: number, y: number, bounds: Area2EFarmBounds): number | null {
  const col = Math.floor((x - bounds.x) / AREA2E_FARM_PITCH);
  const row = Math.floor((y - bounds.y) / AREA2E_FARM_PITCH);
  if (col < 0 || col >= bounds.cols || row < 0 || row >= bounds.rows) return null;
  const rect = getArea2EFarmPlotRect(row * bounds.cols + col, bounds);
  return x <= rect.x + rect.w && y <= rect.y + rect.h ? row * bounds.cols + col : null;
}

interface WorldCanvasProps {
  mode: 'TITLE' | 'EXPLORING' | 'PAUSED' | 'LAYOUT';
  gameState: GameStateData;
  zoomLevel?: ZoomLevel;
  layoutEditing?: boolean;
  area0Layout?: Area0Layout;
  onArea0LayoutPreview?: (layout: Area0Layout) => void;
  onArea0LayoutDrop?: (layout: Area0Layout) => void;
  onArea0LayoutBlocked?: (blocked: boolean) => void;
  onSyncPlayerPos: (areaId: AreaId, x: number, y: number) => void;
  onAdvanceTime: (minutesDelta: number, autoHarvestPlots?: number[], autoWaterPlots?: number[]) => void;
  onEnterPortal: (portal: PortalDef) => void;
  onOpenBuilding: (buildingId: BuildingId, initialPlotIndex?: number) => void;
  onSelectArea2EFarm: (bounds: Area2EFarmBounds) => void;
  onArea2EFarmSelectionError?: () => void;
  onOpenShipTravel: (dock: ShipDockDef) => void;
  onOpenGardenPlot: (plotIndex: number) => void;
  onForageBerry: (nodeId: string, berryId: string) => void;
  onAutoPlayAction: (action: AutoPlayAction) => void;
  onAutoPlayStatusChange: (status: string | null) => void;
  onTriggerWildEncounter: (spawn: WildSpawnDef) => void;
  onProximityChange: (
    prompt: { label: string; action: () => void } | null
  ) => void;
  activeModal: ActiveModal;
  onlinePlayers?: OnlinePlayerPresence[];
  onClickOnlinePlayer?: (player: OnlinePlayerPresence) => void;
  area0Estates?: Area0Estate[];
  currentUid?: string | null;
  onVisitEstate?: (ownerUid: string) => void;
  onSyncPlayerMove?: (
    areaId: AreaId,
    x: number,
    y: number,
    facing: 'down' | 'up' | 'left' | 'right'
  ) => void;
}

interface WeatherParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vRot: number;
  alpha: number;
}

export const WorldCanvas: React.FC<WorldCanvasProps> = ({
  mode,
  gameState,
  zoomLevel = 1,
  layoutEditing = false,
  area0Layout,
  onArea0LayoutPreview,
  onArea0LayoutDrop,
  onArea0LayoutBlocked,
  onSyncPlayerPos,
  onAdvanceTime,
  onEnterPortal,
  onOpenBuilding,
  onSelectArea2EFarm,
  onArea2EFarmSelectionError,
  onOpenShipTravel,
  onOpenGardenPlot,
  onForageBerry,
  onAutoPlayAction,
  onAutoPlayStatusChange,
  onTriggerWildEncounter,
  onProximityChange,
  activeModal,
  onlinePlayers = [],
  onClickOnlinePlayer,
  area0Estates = [],
  currentUid = null,
  onVisitEstate,
  onSyncPlayerMove,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef(gameState);
  stateRef.current = gameState;

  const modeRef = useRef(mode);
  modeRef.current = mode;

  const zoomRef = useRef<number>(zoomLevel);
  zoomRef.current = zoomLevel;

  const modalRef = useRef(activeModal);
  modalRef.current = activeModal;

  const onlinePlayersRef = useRef<OnlinePlayerPresence[]>(onlinePlayers);
  onlinePlayersRef.current = onlinePlayers;
  const area0EstatesRef = useRef<Area0Estate[]>(area0Estates);
  area0EstatesRef.current = area0Estates;
  const currentUidRef = useRef<string | null>(currentUid);
  currentUidRef.current = currentUid;
  const area0LayoutRef = useRef(area0Layout);
  area0LayoutRef.current = area0Layout;
  const layoutDragRef = useRef<{
    kind: 'house' | 'garden';
    pointerId: number;
    offsetX: number;
    offsetY: number;
    startLayout: Area0Layout;
    currentLayout: Area0Layout;
  } | null>(null);
  const layoutBlockedRef = useRef(false);
  const area2eFarmDragRef = useRef<Area2EFarmDrag | null>(null);
  const area2eFarmDragCandidateRef = useRef<Area2EFarmDragCandidate | null>(null);

  const callbacksRef = useRef({
    onSyncPlayerPos,
    onAdvanceTime,
    onEnterPortal,
    onOpenBuilding,
    onSelectArea2EFarm,
    onArea2EFarmSelectionError,
    onOpenShipTravel,
    onOpenGardenPlot,
    onForageBerry,
    onAutoPlayAction,
    onAutoPlayStatusChange,
    onTriggerWildEncounter,
    onProximityChange,
    onClickOnlinePlayer,
    onVisitEstate,
    onSyncPlayerMove,
    onArea0LayoutPreview,
    onArea0LayoutDrop,
    onArea0LayoutBlocked,
  });
  callbacksRef.current = {
    onSyncPlayerPos,
    onAdvanceTime,
    onEnterPortal,
    onOpenBuilding,
    onSelectArea2EFarm,
    onArea2EFarmSelectionError,
    onOpenShipTravel,
    onOpenGardenPlot,
    onForageBerry,
    onAutoPlayAction,
    onAutoPlayStatusChange,
    onTriggerWildEncounter,
    onProximityChange,
    onClickOnlinePlayer,
    onVisitEstate,
    onSyncPlayerMove,
    onArea0LayoutPreview,
    onArea0LayoutDrop,
    onArea0LayoutBlocked,
  };

  // Mutable simulation refs so 60fps loop never triggers React re-renders
  const simRef = useRef({
    areaId: gameState.areaId,
    px: gameState.playerX,
    py: gameState.playerY,
    facing: 'down' as 'down' | 'up' | 'left' | 'right',
    walkTimer: 0,
    isMoving: false,
    camX: 0,
    camY: 0,
    targetX: null as number | null,
    targetY: null as number | null,
    pendingBuilding: null as BuildingId | null,
    pendingVisitEstate: null as string | null,
    pendingShip: null as ShipDockDef | null,
    pendingPlot: null as number | null,
    pendingRentedPlot: null as number | null,
    pendingForage: null as { nodeId: string; berryId: string } | null,
    ripple: null as { x: number; y: number; startedAt: number } | null,
    keys: new Set<string>(),
    patrols: new Map<string, PatrolRuntime>(),
    workerPos: {
      x: GARDEN_ORIGIN.x + 20,
      y: GARDEN_ORIGIN.y + GARDEN_ORIGIN.rows * (GARDEN_ORIGIN.cellH + GARDEN_ORIGIN.gap) + 12,
      targetPlot: 0,
      cooldown: 0,
    },
    particles: [] as WeatherParticle[],
    encounterCooldownUntil: 0,
    portalCooldownUntil: 0,
    portalFlashAlpha: 0,
    lastTimeSyncAt: performance.now(),
    lastPosSyncAt: performance.now(),
    lastSyncedPos: null as { areaId: AreaId; x: number; y: number } | null,
    wasMoving: false,
    lastPromptKey: '',
    lastAutoStatus: null as string | null,
    aiActionCooldownUntil: 0,
    manualOverrideUntil: 0,
    accumGameMinutes: 0,
    prevSteer: null as { x: number; y: number } | null,
    aiStuckAnchor: null as { x: number; y: number; areaId: AreaId; at: number } | null,
    aiStuckCount: 0,
    aiPath: [] as NavPoint[],
    aiPathArea: null as AreaId | null,
    aiPathGoalKey: '',
    aiPathUpdatedAt: 0,
    aiWildPassThroughUntil: 0,
    clickPath: [] as NavPoint[],
    clickPathGoalKey: '',
    clickStuckAnchor: null as { x: number; y: number; at: number } | null,
    renderScale: 1,
    camAreaId: gameState.areaId,
    particleAreaId: gameState.areaId,
    renderQueue: [] as Array<{ sortY: number; draw: () => void }>,
    onlineStates: new Map<
      string,
      {
        x: number;
        y: number;
        facing: 'down' | 'up' | 'left' | 'right';
        walkTimer: number;
        movingUntil: number;
      }
    >(),
  });

  // Sinkronkan posisi saat area atau posisi berubah dari luar (mis. Load Game / Portal / Defeat reset)
  useEffect(() => {
    const sim = simRef.current;
    const isSelfSync =
      sim.lastSyncedPos !== null &&
      sim.lastSyncedPos.areaId === gameState.areaId &&
      Math.hypot(gameState.playerX - sim.lastSyncedPos.x, gameState.playerY - sim.lastSyncedPos.y) < 1;

    if (isSelfSync) {
      return;
    }

    if (
      sim.areaId !== gameState.areaId ||
      Math.hypot(sim.px - gameState.playerX, sim.py - gameState.playerY) > 160
    ) {
      sim.areaId = gameState.areaId;
      sim.px = gameState.playerX;
      sim.py = gameState.playerY;
      sim.camAreaId = gameState.areaId;
      sim.targetX = null;
      sim.targetY = null;
      sim.pendingBuilding = null;
      sim.pendingVisitEstate = null;
      sim.pendingShip = null;
      sim.pendingPlot = null;
      sim.pendingRentedPlot = null;
      sim.pendingForage = null;
      sim.prevSteer = null;
      sim.aiStuckAnchor = null;
      sim.aiStuckCount = 0;
      sim.aiPath = [];
      sim.aiPathArea = null;
      sim.aiPathGoalKey = '';
      sim.aiPathUpdatedAt = 0;
      sim.aiWildPassThroughUntil = 0;
      sim.clickPath = [];
      sim.clickPathGoalKey = '';
      sim.clickStuckAnchor = null;
      sim.portalFlashAlpha = 0;
    }
  }, [gameState.areaId, gameState.playerX, gameState.playerY]);

  // Preload semua background area, bangunan, sprite Pokémon, dan pose 4 arah 3 karakter pelatih
  useEffect(() => {
    preloadWorldMaps();
    Object.values(POKEMON_SPECIES).forEach((sp) => {
      void loadSpriteAsset(sp.spritePath, true);
    });
    FUSION_FORM_LIST.forEach((f) => {
      void loadSpriteAsset(f.spritePath, true);
    });
    HYPER_FORM_LIST.forEach((h) => {
      void loadSpriteAsset(h.spritePath, true);
    });
  }, []);

  // Inisialisasi partikel cuaca (220 slot agar Musim Salju tampil lebat)
  useEffect(() => {
    const sim = simRef.current;
    if (sim.particles.length === 0) {
      sim.particles = Array.from({ length: 220 }, () => ({
        x: Math.random() * WORLD_WIDTH,
        y: Math.random() * WORLD_HEIGHT,
        vx: -18 + Math.random() * 36,
        vy: 24 + Math.random() * 44,
        size: 3 + Math.random() * 5,
        rot: Math.random() * Math.PI * 2,
        vRot: -1.5 + Math.random() * 3,
        alpha: 0.4 + Math.random() * 0.45,
      }));
    }
  }, []);

  // Input Keyboard dihapus sesuai permintaan
  useEffect(() => {
    const handleBlur = () => {
      simRef.current.keys.clear();
    };
    window.addEventListener('blur', handleBlur);
    return () => {
      window.removeEventListener('blur', handleBlur);
    };
  }, []);

  // Main 60fps requestAnimationFrame Loop
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();

    const ensureAreaPatrols = (areaId: AreaId, now: number) => {
      const sim = simRef.current;
      const area = AREAS[areaId];
      const staticRects = getStaticCollisionRects(areaId);
      for (const sp of area.spawns) {
        if (!sim.patrols.has(sp.spawnId)) {
          const fallbackStart = sp.waypoints[0] || { x: area.width * 0.5, y: area.height * 0.5 };
          const safeStart = isWildWanderPointSafe(
            fallbackStart.x,
            fallbackStart.y,
            areaId,
            staticRects,
            sp.speciesId
          )
            ? fallbackStart
            : pickRandomWildTarget(areaId, fallbackStart.x, fallbackStart.y, staticRects, sp.waypoints, sp.speciesId);
          const firstTarget = pickRandomWildTarget(
            areaId,
            safeStart.x,
            safeStart.y,
            staticRects,
            sp.waypoints,
            sp.speciesId
          );
          sim.patrols.set(sp.spawnId, {
            spawn: sp,
            x: safeStart.x,
            y: safeStart.y,
            targetX: firstTarget.x,
            targetY: firstTarget.y,
            pauseUntil: now + Math.random() * 900,
            speedFactor: 0.72 + Math.random() * 0.70,
            wanderPhase: Math.random() * Math.PI * 2,
            wanderFreq: 1.5 + Math.random() * 1.5,
          });
        }
      }
    };

    const step = (now: number) => {
      const rawDt = (now - lastTs) / 1000;
      lastTs = now;
      const dt = Math.min(Math.max(rawDt, 0), 0.05);

      const canvas = canvasRef.current;
      const sim = simRef.current;
      const gs = stateRef.current;
      const currentMode = modeRef.current;

      if (canvas) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const rect = canvas.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          const targetW = Math.round(rect.width * dpr);
          const targetH = Math.round(rect.height * dpr);
          if (canvas.width !== targetW || canvas.height !== targetH) {
            canvas.width = targetW;
            canvas.height = targetH;
          }

          const viewW = rect.width;
          const viewH = rect.height;
          const activeAreaId: AreaId =
            currentMode === 'TITLE' || currentMode === 'LAYOUT' ? 'area_0' : sim.areaId;
          const area = AREAS[activeAreaId];
          const areaW = area?.width ?? WORLD_WIDTH;
          const areaH = area?.height ?? WORLD_HEIGHT;
          ensureAreaPatrols(activeAreaId, now);

          if (sim.particleAreaId !== activeAreaId) {
            sim.particleAreaId = activeAreaId;
            for (const p of sim.particles) {
              p.x = Math.random() * areaW;
              p.y = Math.random() * areaH;
            }
          }

          // Update partikel cuaca (selalu hidup untuk atmosfer; kepadatan penuh saat Musim Salju)
          const seasonIdx = gs.seasonIndex % 4;
          const activeParticleCount =
            seasonIdx === 3 ? sim.particles.length : Math.min(110, sim.particles.length);
          for (let i = 0; i < activeParticleCount; i++) {
            const p = sim.particles[i];
            const snowSway = seasonIdx === 3 ? Math.sin(now * 0.002 + i * 0.7) * 16 : 0;
            const windX = (seasonIdx === 3 ? -14 + snowSway : seasonIdx === 2 ? 22 : 10);
            const speedY = seasonIdx === 1 ? 14 : seasonIdx === 3 ? 38 : 28;
            p.x += (p.vx + windX) * dt;
            p.y += (p.vy * 0.45 + speedY) * dt;
            p.rot += p.vRot * dt;
            if (p.y > areaH + 20) {
              p.y = -15;
              p.x = Math.random() * areaW;
            }
            if (p.x > areaW + 20) p.x = -15;
            if (p.x < -20) p.x = areaW + 15;
          }

          // Update gerak acak & dinamis monster liar di area aktif
          const patrolSpeedMult = currentMode === 'EXPLORING' ? (gs.speedMultiplier || 1) : 1;
          const wanderStaticRects = getStaticCollisionRects(activeAreaId);
          for (const sp of area.spawns) {
            const patrol = sim.patrols.get(sp.spawnId);
            if (!patrol) continue;

            if (now < patrol.pauseUntil) {
              continue;
            }

            const dx = patrol.targetX - patrol.x;
            const dy = patrol.targetY - patrol.y;
            const dist = Math.hypot(dx, dy);

            if (dist < 14) {
              const nextTarget = pickRandomWildTarget(
                activeAreaId,
                patrol.x,
                patrol.y,
                wanderStaticRects,
                sp.waypoints,
                sp.speciesId
              );
              patrol.targetX = nextTarget.x;
              patrol.targetY = nextTarget.y;
              patrol.speedFactor = 0.65 + Math.random() * 0.80;
              patrol.wanderFreq = 1.5 + Math.random() * 1.6;
              const rawPauseMs = 450 + Math.random() * 1400;
              patrol.pauseUntil = now + rawPauseMs / Math.max(0.5, patrolSpeedMult);
              continue;
            }

            patrol.wanderPhase += dt * patrol.wanderFreq * Math.min(patrolSpeedMult, 2);
            const dirX = dx / dist;
            const dirY = dy / dist;
            const perpX = -dirY;
            const perpY = dirX;
            const lateralWeight = Math.min(0.42, dist / 240) * Math.sin(patrol.wanderPhase) * 0.45;
            const steerX = dirX + perpX * lateralWeight;
            const steerY = dirY + perpY * lateralWeight;
            const steerLen = Math.hypot(steerX, steerY) || 1;

            const baseSpeed = Math.max(38, sp.patrolSpeed);
            const stepDist = baseSpeed * patrol.speedFactor * patrolSpeedMult * dt;
            const nextX = patrol.x + (steerX / steerLen) * Math.min(stepDist, dist);
            const nextY = patrol.y + (steerY / steerLen) * Math.min(stepDist, dist);

            if (isWildWanderPointSafe(nextX, nextY, activeAreaId, wanderStaticRects, sp.speciesId)) {
              patrol.x = nextX;
              patrol.y = nextY;
            } else {
              const bounceTarget = pickRandomWildTarget(
                activeAreaId,
                patrol.x,
                patrol.y,
                wanderStaticRects,
                sp.waypoints,
                sp.speciesId
              );
              patrol.targetX = bounceTarget.x;
              patrol.targetY = bounceTarget.y;
              patrol.speedFactor = 0.70 + Math.random() * 0.75;
              patrol.pauseUntil =
                now + (220 + Math.random() * 480) / Math.max(0.5, patrolSpeedMult);
            }
          }

          // Update simulasi hanya saat EXPLORING dan tidak ada modal terbuka
          if (currentMode === 'EXPLORING') {
            // Kecepatan waktu sesuai pilihan 1.0x, 2.0x, 4.0x, 8.0x (berlaku untuk waktu, kebun, pekerja, forage, & Play Otomatis)
            const speedMult = gs.speedMultiplier || 1;
            const minsDelta = GAME_MINUTES_PER_REAL_SEC * speedMult * dt;
            sim.accumGameMinutes += minsDelta;

            // Pekerja Kebun otomatis di area_0 (atau berjalan di latar belakang)
            const autoHarvestPlots: number[] = [];
            const autoWaterPlots: number[] = [];
            if (gs.workerPokemonUid) {
              const plots = gs.gardenPlots;
              const targetPlotObj = plots[sim.workerPos.targetPlot] ?? plots[0];
              const plotCenter = getGardenPlotCenter(targetPlotObj.index);
              const wdx = plotCenter.x - sim.workerPos.x;
              const wdy = plotCenter.y - sim.workerPos.y;
              const wdist = Math.hypot(wdx, wdy);
              if (wdist > 8) {
                const wStep = 95 * speedMult * dt;
                sim.workerPos.x += (wdx / wdist) * Math.min(wStep, wdist);
                sim.workerPos.y += (wdy / wdist) * Math.min(wStep, wdist);
              } else {
                sim.workerPos.cooldown -= dt * speedMult;
                if (sim.workerPos.cooldown <= 0) {
                  if (targetPlotObj.readyToHarvest) {
                    autoHarvestPlots.push(targetPlotObj.index);
                    soundEngine.playHarvest();
                  } else if (targetPlotObj.berryId && !targetPlotObj.watered) {
                    autoWaterPlots.push(targetPlotObj.index);
                  }
                  // Cari petak berikutnya yang butuh perhatian
                  const nextActionable = plots.find(
                    (pl) => pl.index !== targetPlotObj.index && (pl.readyToHarvest || (pl.berryId && !pl.watered))
                  );
                  sim.workerPos.targetPlot = nextActionable
                    ? nextActionable.index
                    : (targetPlotObj.index + 1) % GARDEN_PLOT_COUNT;
                  sim.workerPos.cooldown = 0.75;
                }
              }
            }

            // Sinkronisasi waktu & hasil pekerja kebun ~4x per detik
            if (
              now - sim.lastTimeSyncAt >= 250 ||
              autoHarvestPlots.length > 0 ||
              autoWaterPlots.length > 0
            ) {
              if (sim.accumGameMinutes > 0 || autoHarvestPlots.length > 0 || autoWaterPlots.length > 0) {
                callbacksRef.current.onAdvanceTime(
                  sim.accumGameMinutes,
                  autoHarvestPlots.length > 0 ? autoHarvestPlots : undefined,
                  autoWaterPlots.length > 0 ? autoWaterPlots : undefined
                );
                sim.accumGameMinutes = 0;
              }
              sim.lastTimeSyncAt = now;
            }

            if (!modalRef.current) {
              // Status Play Otomatis & memori navigasi reset bila dimatikan
              if (!gs.autoPlay) {
                if (sim.lastAutoStatus !== null) {
                  sim.lastAutoStatus = null;
                  callbacksRef.current.onAutoPlayStatusChange(null);
                }
                sim.aiStuckAnchor = null;
                sim.aiStuckCount = 0;
                sim.aiPath = [];
                sim.aiPathArea = null;
                sim.aiPathGoalKey = '';
                sim.aiPathUpdatedAt = 0;
                sim.aiWildPassThroughUntil = 0;
                sim.prevSteer = null;
              }

              const otherEstates =
                activeAreaId === 'area_0'
                  ? area0EstatesRef.current.filter((est) => est.ownerUid !== currentUidRef.current)
                  : [];
              const staticRects =
                otherEstates.length > 0
                  ? [...getStaticCollisionRects(activeAreaId), ...getEstateCollisionRects(otherEstates)]
                  : getStaticCollisionRects(activeAreaId);
              const dynamicExtraRects =
                activeAreaId === 'area_0' && otherEstates.length > 0
                  ? getEstateCollisionRects(otherEstates)
                  : undefined;
              const autoPlayActive = gs.autoPlay && now > sim.manualOverrideUntil;

              // Gerakan Player (Manual WASD / Click-to-Walk / Play Otomatis)
              let vx = 0;
              let vy = 0;
              let activeAutoPlan: AutoPlayPlan | null = null;
              let activeAutoNavX = 0;
              let activeAutoNavY = 0;
              let activeAutoCrossingPortal = false;
              let activeAutoArrivalThreshold = 0;
              let passThroughWild = false;
              let activeTargetForageId: string | undefined = sim.pendingForage?.nodeId;
              let activeClickArriveDist = 10;

              const manualKeyActive =
                sim.keys.has('w') ||
                sim.keys.has('a') ||
                sim.keys.has('s') ||
                sim.keys.has('d') ||
                sim.keys.has('arrowup') ||
                sim.keys.has('arrowdown') ||
                sim.keys.has('arrowleft') ||
                sim.keys.has('arrowright');

              if (manualKeyActive) {
                sim.clickStuckAnchor = null;
                sim.clickPath = [];
                sim.clickPathGoalKey = '';
                if (sim.keys.has('w') || sim.keys.has('arrowup')) vy -= 1;
                if (sim.keys.has('s') || sim.keys.has('arrowdown')) vy += 1;
                if (sim.keys.has('a') || sim.keys.has('arrowleft')) vx -= 1;
                if (sim.keys.has('d') || sim.keys.has('arrowright')) vx += 1;
                const len = Math.hypot(vx, vy);
                const manualSpeed = PLAYER_SPEED * Math.min(speedMult, 4);
                vx = (vx / len) * manualSpeed;
                vy = (vy / len) * manualSpeed;
              } else if (sim.targetX !== null && sim.targetY !== null) {
                const dx = sim.targetX - sim.px;
                const dy = sim.targetY - sim.py;
                const dist = Math.hypot(dx, dy);
                activeClickArriveDist =
                  sim.pendingBuilding || sim.pendingVisitEstate
                    ? MAX_INTERACTION_DIST_DOOR - 2
                    : sim.pendingShip
                      ? 38
                      : sim.pendingForage
                        ? 40
                        : sim.pendingRentedPlot !== null
                          ? 34
                          : sim.pendingPlot !== null
                            ? 26
                            : 10;

                if (dist <= activeClickArriveDist) {
                  sim.targetX = null;
                  sim.targetY = null;
                  sim.clickPath = [];
                  sim.clickPathGoalKey = '';
                  sim.clickStuckAnchor = null;
                  if (sim.pendingBuilding) {
                    const bId = sim.pendingBuilding;
                    sim.pendingBuilding = null;
                    soundEngine.playClick();
                    callbacksRef.current.onOpenBuilding(bId);
                  } else if (sim.pendingVisitEstate) {
                    const ownerUid = sim.pendingVisitEstate;
                    sim.pendingVisitEstate = null;
                    soundEngine.playClick();
                    callbacksRef.current.onVisitEstate?.(ownerUid);
                  } else if (sim.pendingShip) {
                    const dock = sim.pendingShip;
                    sim.pendingShip = null;
                    soundEngine.playClick();
                    callbacksRef.current.onOpenShipTravel(dock);
                  } else if (sim.pendingPlot !== null) {
                    const pIdx = sim.pendingPlot;
                    sim.pendingPlot = null;
                    soundEngine.playClick();
                    callbacksRef.current.onOpenGardenPlot(pIdx);
                  } else if (sim.pendingRentedPlot !== null) {
                    const rpIdx = sim.pendingRentedPlot;
                    sim.pendingRentedPlot = null;
                    soundEngine.playClick();
                    callbacksRef.current.onOpenBuilding('lahan_sewa_00', rpIdx);
                  } else if (sim.pendingForage) {
                    const fg = sim.pendingForage;
                    sim.pendingForage = null;
                    if ((gs.forageCooldowns[fg.nodeId] || 0) <= 0) {
                      callbacksRef.current.onForageBerry(fg.nodeId, fg.berryId);
                    }
                  }
                } else {
                  const clickGoalKey = `${activeAreaId}:${Math.round(sim.targetX)}:${Math.round(sim.targetY)}:${activeTargetForageId || ''}`;
                  if (sim.clickPathGoalKey !== clickGoalKey || sim.clickPath.length === 0) {
                    sim.clickPath = findAreaGridPath(
                      activeAreaId,
                      sim.px,
                      sim.py,
                      sim.targetX,
                      sim.targetY,
                      activeTargetForageId,
                      dynamicExtraRects
                    );
                    sim.clickPathGoalKey = clickGoalKey;
                  }

                  // Deteksi apabila click-to-walk tertahan lama di penghalang
                  if (!sim.clickStuckAnchor) {
                    sim.clickStuckAnchor = { x: sim.px, y: sim.py, at: now };
                  } else if (now - sim.clickStuckAnchor.at >= 620) {
                    const progress = Math.hypot(sim.px - sim.clickStuckAnchor.x, sim.py - sim.clickStuckAnchor.y);
                    if (progress < 5) {
                      sim.targetX = null;
                      sim.targetY = null;
                      sim.pendingBuilding = null;
                      sim.pendingVisitEstate = null;
                      sim.pendingShip = null;
                      sim.pendingPlot = null;
                      sim.pendingRentedPlot = null;
                      sim.pendingForage = null;
                      sim.clickPath = [];
                      sim.clickPathGoalKey = '';
                      sim.clickStuckAnchor = null;
                    } else {
                      sim.clickStuckAnchor = { x: sim.px, y: sim.py, at: now };
                    }
                  }

                  if (sim.targetX !== null && sim.targetY !== null) {
                    while (sim.clickPath.length > 1) {
                      const wp0 = sim.clickPath[0];
                      const dist0 = Math.hypot(wp0.x - sim.px, wp0.y - sim.py);
                      if (dist0 <= 26) {
                        sim.clickPath.shift();
                        continue;
                      }
                      const wp1 = sim.clickPath[1];
                      const segDx = wp1.x - wp0.x;
                      const segDy = wp1.y - wp0.y;
                      const segLen = Math.hypot(segDx, segDy);
                      if (segLen > 0.001) {
                        const toPx = sim.px - wp0.x;
                        const toPy = sim.py - wp0.y;
                        const proj = (toPx * segDx + toPy * segDy) / segLen;
                        const perpDist = Math.abs(toPx * segDy - toPy * segDx) / segLen;
                        if (proj > 0 && perpDist <= 32) {
                          sim.clickPath.shift();
                          continue;
                        }
                      }
                      break;
                    }
                    const wp = sim.clickPath[0] ?? { x: sim.targetX, y: sim.targetY };
                    const wdx = wp.x - sim.px;
                    const wdy = wp.y - sim.py;
                    const wdist = Math.hypot(wdx, wdy) || 1;
                    const clickSpeed = PLAYER_SPEED * Math.min(speedMult, 4);
                    vx = (wdx / wdist) * clickSpeed;
                    vy = (wdy / wdist) * clickSpeed;
                  }
                }
              } else if (autoPlayActive) {
                // AI PLAY OTOMATIS: Grid A* per area + smooth sliding + pass-through Pokemon liar saat terhalang
                const plan = planAutoPlayStep(gs, activeAreaId, sim.px, sim.py);
                if (plan.status !== sim.lastAutoStatus) {
                  sim.lastAutoStatus = plan.status;
                  callbacksRef.current.onAutoPlayStatusChange(plan.status);
                }

                let navX = plan.destX;
                let navY = plan.destY;
                let crossingPortal = false;

                if (plan.destArea !== activeAreaId) {
                  const nextPortal = findNextPortalTowards(activeAreaId, plan.destArea);
                  if (nextPortal) {
                    navX = nextPortal.x;
                    navY = nextPortal.y;
                    crossingPortal = true;
                  }
                }

                const distToNav = Math.hypot(navX - sim.px, navY - sim.py);
                const arrivalThreshold = crossingPortal ? 12 : plan.arrivalRadius;

                activeAutoPlan = plan;
                activeAutoNavX = navX;
                activeAutoNavY = navY;
                activeAutoCrossingPortal = crossingPortal;
                activeAutoArrivalThreshold = arrivalThreshold;
                activeTargetForageId = plan.targetForageId;

                if (!crossingPortal && distToNav <= arrivalThreshold) {
                  sim.aiPath = [];
                  sim.aiPathGoalKey = '';
                  sim.aiStuckAnchor = null;
                  sim.aiStuckCount = 0;
                  sim.prevSteer = null;
                  if (plan.onArrive && now > sim.aiActionCooldownUntil) {
                    sim.aiActionCooldownUntil = now + Math.max(110, 420 / speedMult);
                    plan.onArrive(callbacksRef.current);
                  }
                } else if (distToNav > 2) {
                  passThroughWild =
                    now <= sim.aiWildPassThroughUntil ||
                    now <= sim.encounterCooldownUntil ||
                    crossingPortal ||
                    distToNav < 95;

                  const goalKey = `${activeAreaId}:${Math.round(navX)}:${Math.round(navY)}:${plan.targetForageId || ''}:${crossingPortal ? 'P' : 'G'}`;
                  if (
                    sim.aiPathArea !== activeAreaId ||
                    sim.aiPathGoalKey !== goalKey ||
                    sim.aiPath.length === 0 ||
                    now - sim.aiPathUpdatedAt >= 550
                  ) {
                    sim.aiPath = findAreaGridPath(
                      activeAreaId,
                      sim.px,
                      sim.py,
                      navX,
                      navY,
                      plan.targetForageId,
                      dynamicExtraRects
                    );
                    sim.aiPathArea = activeAreaId;
                    sim.aiPathGoalKey = goalKey;
                    sim.aiPathUpdatedAt = now;
                  }

                  // Cek progres gerak: jika tertahan oleh rintangan/Pokemon liar, aktifkan pass-through & hitung ulang jalur
                  const checkInterval = Math.max(160, 280 / Math.min(speedMult, 3));
                  if (!sim.aiStuckAnchor || sim.aiStuckAnchor.areaId !== activeAreaId) {
                    sim.aiStuckAnchor = { x: sim.px, y: sim.py, areaId: activeAreaId, at: now };
                  } else if (now - sim.aiStuckAnchor.at >= checkInterval) {
                    const moved = Math.hypot(sim.px - sim.aiStuckAnchor.x, sim.py - sim.aiStuckAnchor.y);
                    if (moved < 6) {
                      sim.aiStuckCount += 1;
                      if (sim.aiPath.length > 1) {
                        sim.aiPath.shift();
                      }
                      sim.aiWildPassThroughUntil = Math.max(sim.aiWildPassThroughUntil, now + 1600);
                      passThroughWild = true;
                      sim.aiPathUpdatedAt = 0;
                      sim.prevSteer = null;

                      if (sim.aiStuckCount >= 2) {
                        const safePt = findNearestSafeWorldPoint(
                          activeAreaId,
                          sim.px,
                          sim.py,
                          plan.targetForageId,
                          dynamicExtraRects
                        );
                        sim.px = safePt.x;
                        sim.py = safePt.y;
                        sim.aiPath = findAreaGridPath(
                          activeAreaId,
                          sim.px,
                          sim.py,
                          navX,
                          navY,
                          plan.targetForageId,
                          dynamicExtraRects
                        );
                        sim.aiPathArea = activeAreaId;
                        sim.aiPathGoalKey = goalKey;
                        sim.aiPathUpdatedAt = now;
                        sim.prevSteer = null;
                        sim.aiStuckCount = 0;
                      }
                    } else {
                      sim.aiStuckCount = 0;
                    }
                    sim.aiStuckAnchor = { x: sim.px, y: sim.py, areaId: activeAreaId, at: now };
                  }

                  while (sim.aiPath.length > 1) {
                    const wp0 = sim.aiPath[0];
                    const dist0 = Math.hypot(wp0.x - sim.px, wp0.y - sim.py);
                    if (dist0 <= 26) {
                      sim.aiPath.shift();
                      continue;
                    }
                    const wp1 = sim.aiPath[1];
                    const segDx = wp1.x - wp0.x;
                    const segDy = wp1.y - wp0.y;
                    const segLen = Math.hypot(segDx, segDy);
                    if (segLen > 0.001) {
                      const toPx = sim.px - wp0.x;
                      const toPy = sim.py - wp0.y;
                      const proj = (toPx * segDx + toPy * segDy) / segLen;
                      const perpDist = Math.abs(toPx * segDy - toPy * segDx) / segLen;
                      if (proj > 0 && perpDist <= 32) {
                        sim.aiPath.shift();
                        continue;
                      }
                    }
                    break;
                  }
                  const nextWp = sim.aiPath[0] ?? { x: navX, y: navY };

                  const steeringCircles = getCircleObstacles(
                    activeAreaId,
                    gs,
                    sim.patrols,
                    sim.workerPos,
                    !passThroughWild,
                    { skipWorker: true, ignoreForageId: plan.targetForageId }
                  );

                  const steer = computeAiSteering(
                    sim.px,
                    sim.py,
                    nextWp.x,
                    nextWp.y,
                    area.spawns,
                    sim.patrols,
                    staticRects,
                    steeringCircles,
                    {
                      avoidWildWeight: passThroughWild ? 0 : distToNav < 95 ? 0.25 : 1.0,
                      targetForageId: plan.targetForageId,
                      prevSteer: sim.prevSteer,
                      ignoreEdgePenalty: crossingPortal || distToNav < 90,
                      areaWidth: areaW,
                      areaHeight: areaH,
                    }
                  );
                  sim.prevSteer = { x: steer.nx, y: steer.ny };
                  const aiSpeed = PLAYER_SPEED * speedMult;
                  vx = steer.nx * aiSpeed;
                  vy = steer.ny * aiSpeed;
                }
              }

              const includeWildSolid = autoPlayActive
                ? !passThroughWild
                : gs.autoPlay || now <= sim.encounterCooldownUntil;
              let activeCircles = getCircleObstacles(
                activeAreaId,
                gs,
                sim.patrols,
                sim.workerPos,
                includeWildSolid,
                {
                  skipWorker: autoPlayActive,
                  ignoreForageId: activeTargetForageId,
                }
              );

              sim.isMoving = Math.abs(vx) > 1 || Math.abs(vy) > 1;
              if (sim.isMoving) {
                sim.walkTimer += dt * 10 * Math.min(speedMult, 3);
                soundEngine.playFootstep();

                if (Math.abs(vx) > Math.abs(vy)) {
                  sim.facing = vx < 0 ? 'left' : 'right';
                } else {
                  sim.facing = vy < 0 ? 'up' : 'down';
                }

                // Sub-stepping aman (maks ~10px per langkah) dengan geser licin & cek kedatangan tiap substep
                const totalDx = vx * dt;
                const totalDy = vy * dt;
                const totalMove = Math.hypot(totalDx, totalDy);
                const subSteps = Math.max(1, Math.ceil(totalMove / 10));
                const stepDx = totalDx / subSteps;
                const stepDy = totalDy / subSteps;

                for (let s = 0; s < subSteps; s++) {
                  let resolved = resolvePlayerSlidingMove(
                    sim.px,
                    sim.py,
                    stepDx,
                    stepDy,
                    staticRects,
                    activeCircles,
                    areaW,
                    areaH
                  );

                  // Jika Pokemon liar menjepit Player di jalur sempit saat Auto-Play, otomatis tembus
                  if (autoPlayActive && resolved.wildBlocked) {
                    sim.aiWildPassThroughUntil = Math.max(sim.aiWildPassThroughUntil, now + 900);
                    activeCircles = getCircleObstacles(
                      activeAreaId,
                      gs,
                      sim.patrols,
                      sim.workerPos,
                      false,
                      { skipWorker: true, ignoreForageId: activeTargetForageId }
                    );
                    resolved = resolvePlayerSlidingMove(
                      sim.px,
                      sim.py,
                      stepDx,
                      stepDy,
                      staticRects,
                      activeCircles,
                      areaW,
                      areaH
                    );
                  }

                  sim.px = resolved.x;
                  sim.py = resolved.y;

                  // Cek portal di setiap substep agar tidak terlewat di speed 8.0x
                  if (now > sim.portalCooldownUntil) {
                    let enteredPortal = false;
                    for (const portal of area.portals) {
                      if (Math.hypot(sim.px - portal.x, sim.py - portal.y) <= portal.radius) {
                        sim.portalCooldownUntil = now + 900;
                        sim.encounterCooldownUntil = now + 900;
                        sim.areaId = portal.targetArea;
                        sim.px = portal.targetX;
                        sim.py = portal.targetY;
                        sim.lastSyncedPos = { areaId: portal.targetArea, x: portal.targetX, y: portal.targetY };
                        sim.targetX = null;
                        sim.targetY = null;
                        sim.pendingBuilding = null;
                        sim.pendingShip = null;
                        sim.pendingPlot = null;
                        sim.pendingRentedPlot = null;
                        sim.pendingForage = null;
                        sim.prevSteer = null;
                        sim.aiStuckAnchor = null;
                        sim.aiStuckCount = 0;
                        sim.aiPath = [];
                        sim.aiPathArea = null;
                        sim.aiPathGoalKey = '';
                        sim.aiPathUpdatedAt = 0;
                        sim.aiWildPassThroughUntil = 0;
                        sim.clickPath = [];
                        sim.clickPathGoalKey = '';
                        sim.clickStuckAnchor = null;
                        sim.portalFlashAlpha = 0;
                        sim.camAreaId = portal.targetArea;
                        soundEngine.playPortalChime();
                        callbacksRef.current.onEnterPortal(portal);
                        enteredPortal = true;
                        break;
                      }
                    }
                    if (enteredPortal) break;
                  }

                  // Cek kedatangan target Auto-Play di tiap substep agar tidak overshoot di speed 4.0x - 8.0x
                  if (
                    autoPlayActive &&
                    activeAutoPlan &&
                    !activeAutoCrossingPortal &&
                    Math.hypot(activeAutoNavX - sim.px, activeAutoNavY - sim.py) <= activeAutoArrivalThreshold
                  ) {
                    sim.aiPath = [];
                    sim.aiPathGoalKey = '';
                    sim.aiStuckAnchor = null;
                    sim.aiStuckCount = 0;
                    sim.prevSteer = null;
                    if (activeAutoPlan.onArrive && now > sim.aiActionCooldownUntil) {
                      sim.aiActionCooldownUntil = now + Math.max(110, 420 / speedMult);
                      activeAutoPlan.onArrive(callbacksRef.current);
                    }
                    break;
                  }

                  // Cek kedatangan click-to-walk di tiap substep
                  if (
                    !manualKeyActive &&
                    sim.targetX !== null &&
                    sim.targetY !== null &&
                    Math.hypot(sim.targetX - sim.px, sim.targetY - sim.py) <= activeClickArriveDist
                  ) {
                    sim.targetX = null;
                    sim.targetY = null;
                    sim.clickPath = [];
                    sim.clickPathGoalKey = '';
                    sim.clickStuckAnchor = null;
                    if (sim.pendingBuilding) {
                      const bId = sim.pendingBuilding;
                      sim.pendingBuilding = null;
                      soundEngine.playClick();
                      callbacksRef.current.onOpenBuilding(bId);
                    } else if (sim.pendingVisitEstate) {
                      const ownerUid = sim.pendingVisitEstate;
                      sim.pendingVisitEstate = null;
                      soundEngine.playClick();
                      callbacksRef.current.onVisitEstate?.(ownerUid);
                    } else if (sim.pendingShip) {
                      const dock = sim.pendingShip;
                      sim.pendingShip = null;
                      soundEngine.playClick();
                      callbacksRef.current.onOpenShipTravel(dock);
                    } else if (sim.pendingPlot !== null) {
                      const pIdx = sim.pendingPlot;
                      sim.pendingPlot = null;
                      soundEngine.playClick();
                      callbacksRef.current.onOpenGardenPlot(pIdx);
                    } else if (sim.pendingRentedPlot !== null) {
                      const rpIdx = sim.pendingRentedPlot;
                      sim.pendingRentedPlot = null;
                      soundEngine.playClick();
                      callbacksRef.current.onOpenBuilding('lahan_sewa_00', rpIdx);
                    } else if (sim.pendingForage) {
                      const fg = sim.pendingForage;
                      sim.pendingForage = null;
                      if ((gs.forageCooldowns[fg.nodeId] || 0) <= 0) {
                        callbacksRef.current.onForageBerry(fg.nodeId, fg.berryId);
                      }
                    }
                    break;
                  }
                }
              } else {
                // Tetap pastikan posisi Player bebas overlap saat rintangan bergerak mendekat
                const settledCircles = autoPlayActive
                  ? getCircleObstacles(activeAreaId, gs, sim.patrols, sim.workerPos, false, {
                      skipWorker: true,
                      ignoreForageId: activeTargetForageId,
                    })
                  : activeCircles;
                const settled = resolvePlayerCollisions(
                  sim.px,
                  sim.py,
                  staticRects,
                  settledCircles,
                  areaW,
                  areaH
                );
                sim.px = settled.x;
                sim.py = settled.y;
              }

              // Cek Portal 2 Arah saat diam atau tepat berada di radius portal
              if (now > sim.portalCooldownUntil && sim.areaId === activeAreaId) {
                for (const portal of area.portals) {
                  if (Math.hypot(sim.px - portal.x, sim.py - portal.y) <= portal.radius) {
                    sim.portalCooldownUntil = now + 900;
                    sim.encounterCooldownUntil = now + 900;
                    sim.areaId = portal.targetArea;
                    sim.px = portal.targetX;
                    sim.py = portal.targetY;
                    sim.lastSyncedPos = { areaId: portal.targetArea, x: portal.targetX, y: portal.targetY };
                    sim.targetX = null;
                    sim.targetY = null;
                    sim.pendingBuilding = null;
                    sim.pendingShip = null;
                    sim.pendingPlot = null;
                    sim.pendingRentedPlot = null;
                    sim.pendingForage = null;
                    sim.prevSteer = null;
                    sim.aiStuckAnchor = null;
                    sim.aiStuckCount = 0;
                    sim.aiPath = [];
                    sim.aiPathArea = null;
                    sim.aiPathGoalKey = '';
                    sim.aiPathUpdatedAt = 0;
                    sim.aiWildPassThroughUntil = 0;
                    sim.clickPath = [];
                    sim.clickPathGoalKey = '';
                    sim.clickStuckAnchor = null;
                    sim.portalFlashAlpha = 0;
                    sim.camAreaId = portal.targetArea;
                    soundEngine.playPortalChime();
                    callbacksRef.current.onEnterPortal(portal);
                    break;
                  }
                }
              }

              // Cek Tabrakan dengan Monster Liar -> Masuk Battle! (Dihindari saat Play Otomatis aktif)
              if (!gs.autoPlay && now > sim.encounterCooldownUntil && sim.areaId === activeAreaId) {
                for (const sp of area.spawns) {
                  const patrol = sim.patrols.get(sp.spawnId);
                  if (!patrol) continue;
                  if (Math.hypot(sim.px - patrol.x, sim.py - patrol.y) <= WILD_MONSTER_HIT_RADIUS) {
                    sim.encounterCooldownUntil = now + 3200;
                    sim.keys.clear();
                    sim.targetX = null;
                    sim.targetY = null;
                    sim.pendingForage = null;
                    sim.clickStuckAnchor = null;
                    soundEngine.playBattleStart();
                    callbacksRef.current.onTriggerWildEncounter(sp);
                    break;
                  }
                }
              }

              // Sinkronisasi posisi ke state parent secara berkala (lebih responsif untuk minimap saat berjalan)
              const syncInterval = sim.isMoving ? 150 : 400;
              const justStopped = sim.wasMoving && !sim.isMoving;
              if (justStopped || now - sim.lastPosSyncAt > syncInterval) {
                sim.lastSyncedPos = { areaId: sim.areaId, x: sim.px, y: sim.py };
                callbacksRef.current.onSyncPlayerPos(sim.areaId, sim.px, sim.py);
                callbacksRef.current.onSyncPlayerMove?.(
                  sim.areaId,
                  Math.round(sim.px),
                  Math.round(sim.py),
                  sim.facing
                );
                sim.lastPosSyncAt = now;
              }
              sim.wasMoving = sim.isMoving;

              // Update prompt kedekatan interaktif (bangunan, kebun, atau semak foraging)
              let promptKey = '';
              let promptObj: { label: string; action: () => void } | null = null;
              for (const b of Object.values(BUILDINGS)) {
                if (b.id !== 'lahan_sewa_00' && b.areaId === activeAreaId && Math.hypot(sim.px - b.doorX, sim.py - b.doorY) <= MAX_INTERACTION_DIST_DOOR) {
                  promptKey = `b_${b.id}`;
                  promptObj = {
                    label: `Masuk ${b.name} (Tekan E / Spasi)`,
                    action: () => {
                      soundEngine.playClick();
                      callbacksRef.current.onOpenBuilding(b.id);
                    },
                  };
                  break;
                }
              }
              if (!promptObj && activeAreaId === 'area_0') {
                const house = BUILDINGS.rumah_player;
                const gTotalW =
                  GARDEN_ORIGIN.cols * GARDEN_ORIGIN.cellW +
                  (GARDEN_ORIGIN.cols - 1) * GARDEN_ORIGIN.gap;
                const gTotalH =
                  GARDEN_ORIGIN.rows * GARDEN_ORIGIN.cellH +
                  (GARDEN_ORIGIN.rows - 1) * GARDEN_ORIGIN.gap;

                for (const est of otherEstates) {
                  const doorX = est.houseX + house.width / 2;
                  const doorY = est.houseY + house.height;
                  const dDoor = Math.hypot(sim.px - doorX, sim.py - doorY);
                  const nearGX = clamp(sim.px, est.gardenX, est.gardenX + gTotalW);
                  const nearGY = clamp(sim.py, est.gardenY, est.gardenY + gTotalH);
                  const dGarden = Math.hypot(sim.px - nearGX, sim.py - nearGY);
                  if (dDoor <= MAX_INTERACTION_DIST_DOOR || dGarden <= MAX_INTERACTION_DIST_PLOT) {
                    const guarded = Boolean(est.guardPokemon && !est.guardFainted);
                    promptKey = `visit_${est.ownerUid}_${guarded ? 1 : 0}`;
                    promptObj = {
                      label: guarded
                        ? `Kunjungi / Lawan Penjaga ${est.ownerName} (E / Klik)`
                        : `Kunjungi / Jarah Lahan ${est.ownerName} (E / Klik)`,
                      action: () => {
                        soundEngine.playClick();
                        callbacksRef.current.onVisitEstate?.(est.ownerUid);
                      },
                    };
                    break;
                  }
                }
              }
              if (!promptObj && activeAreaId === 'area_0') {
                const nearPlot = findNearestGardenPlot(sim.px, sim.py, MAX_INTERACTION_DIST_PLOT);
                if (nearPlot !== null) {
                  const plot = gs.gardenPlots[nearPlot];
                  const berryName = plot?.berryId ? BERRY_MAP[plot.berryId]?.name : 'Kosong';
                  promptKey = `plot_${nearPlot}_${plot?.readyToHarvest ? 1 : 0}`;
                  promptObj = {
                    label: plot?.readyToHarvest
                      ? `Panen ${berryName} Petak #${nearPlot + 1} (E / Klik)`
                      : `Kelola Petak Kebun #${nearPlot + 1} · ${berryName} (E / Klik)`,
                    action: () => {
                      soundEngine.playClick();
                      callbacksRef.current.onOpenGardenPlot(nearPlot);
                    },
                  };
                }
              }
              if (!promptObj) {
                const shipDock = SHIP_DOCKS[activeAreaId];
                if (
                  shipDock &&
                  Math.hypot(sim.px - shipDock.boardX, sim.py - shipDock.boardY) <= shipDock.boardRadius
                ) {
                  promptKey = `ship_${shipDock.id}`;
                  promptObj = {
                    label: shipDock.promptLabel,
                    action: () => {
                      soundEngine.playClick();
                      callbacksRef.current.onOpenShipTravel(shipDock);
                    },
                  };
                }
              }
              if (!promptObj) {
                const nearNode = findNearestReadyForageNode(
                  area.forageNodes,
                  gs.forageCooldowns,
                  sim.px,
                  sim.py,
                  MAX_INTERACTION_DIST_FORAGE
                );
                if (nearNode) {
                  const berryName = BERRY_MAP[nearNode.berryId]?.name || 'Berry';
                  promptKey = `fg_${nearNode.id}`;
                  promptObj = {
                    label: `Petik ${berryName} Liar (E / Klik)`,
                    action: () => {
                      callbacksRef.current.onForageBerry(nearNode.id, nearNode.berryId);
                    },
                  };
                }
              }
              if (promptKey !== sim.lastPromptKey) {
                sim.lastPromptKey = promptKey;
                callbacksRef.current.onProximityChange(promptObj);
              }
            } else {
              sim.keys.clear();
            }
          } else if (currentMode === 'PAUSED' || currentMode === 'LAYOUT') {
            sim.keys.clear();
            sim.encounterCooldownUntil = now + 2600;
          }

          // Hitung skala zoom & posisi kamera (tampilan sebelumnya = 0.75, default bermain = 1.00)
          const targetScale =
            currentMode === 'LAYOUT'
              ? Math.min(viewW / areaW, viewH / areaH)
              : currentMode === 'TITLE'
                ? 1
                : (zoomRef.current || 1) / 0.75;
          if (currentMode === 'LAYOUT') {
            sim.renderScale = targetScale;
          } else {
            sim.renderScale += (targetScale - sim.renderScale) * Math.min(1, dt * 10);
          }
          const activeScale = currentMode === 'TITLE' ? 1 : sim.renderScale;
          const worldViewW = viewW / activeScale;
          const worldViewH = viewH / activeScale;

          if (currentMode === 'LAYOUT') {
            sim.camX = 0;
            sim.camY = 0;
          } else if (currentMode === 'TITLE') {
            const t = now * 0.00018;
            const maxCamX = Math.max(0, areaW - worldViewW);
            const maxCamY = Math.max(0, areaH - worldViewH);
            sim.camX = (Math.sin(t) * 0.5 + 0.5) * maxCamX;
            sim.camY = (Math.cos(t * 0.85) * 0.5 + 0.5) * maxCamY;
          } else {
            const maxCamX = Math.max(0, areaW - worldViewW);
            const maxCamY = Math.max(0, areaH - worldViewH);
            const desiredX = clamp(sim.px - worldViewW / 2, 0, maxCamX);
            const desiredY = clamp(sim.py - worldViewH / 2, 0, maxCamY);
            if (sim.camAreaId !== sim.areaId) {
              sim.camX = desiredX;
              sim.camY = desiredY;
              sim.camAreaId = sim.areaId;
            } else {
              sim.camX = clamp(sim.camX + (desiredX - sim.camX) * Math.min(1, dt * 10), 0, maxCamX);
              sim.camY = clamp(sim.camY + (desiredY - sim.camY) * Math.min(1, dt * 10), 0, maxCamY);
            }
          }

          if (sim.portalFlashAlpha > 0) {
            sim.portalFlashAlpha = Math.max(0, sim.portalFlashAlpha - dt * 1.8);
          }

          // =================================================================
          // RENDER KANVAS 2D
          // =================================================================
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.save();
            ctx.scale(dpr, dpr);
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';
            ctx.clearRect(0, 0, viewW, viewH);

            ctx.fillStyle = activeAreaId === 'area_underwater' ? '#04152E' : '#2B2118';
            ctx.fillRect(0, 0, viewW, viewH);

            // Jika viewport dunia lebih lebar/tinggi dari area aktif, posisikan tengah
            const offsetX = worldViewW > areaW ? (worldViewW - areaW) / 2 : -sim.camX;
            const offsetY = worldViewH > areaH ? (worldViewH - areaH) / 2 : -sim.camY;

            ctx.save();
            ctx.scale(activeScale, activeScale);
            ctx.translate(offsetX, offsetY);

            // Batas viewport terlihat dalam koordinat dunia (+ padding untuk bayangan, label & atap)
            const viewMinX = Math.max(0, Math.floor(sim.camX - 180));
            const viewMaxX = Math.min(areaW, Math.ceil(sim.camX + worldViewW + 180));
            const viewMinY = Math.max(0, Math.floor(sim.camY - 180));
            const viewMaxY = Math.min(areaH, Math.ceil(sim.camY + worldViewH + 180));

            const blitX = Math.max(0, Math.floor(sim.camX));
            const blitY = Math.max(0, Math.floor(sim.camY));
            const blitW = Math.max(0, Math.min(areaW, Math.ceil(sim.camX + worldViewW)) - blitX);
            const blitH = Math.max(0, Math.min(areaH, Math.ceil(sim.camY + worldViewH)) - blitY);

            // 1. Latar Belakang Medan Tileset Per Area (Cached Offscreen & Viewport-Clipped)
            const terrainCanvas = getAreaTerrainCanvas(activeAreaId);
            if (blitW > 0 && blitH > 0) {
              if (terrainCanvas) {
                ctx.drawImage(terrainCanvas, blitX, blitY, blitW, blitH, blitX, blitY, blitW, blitH);
              } else {
                ctx.fillStyle = '#5CA648';
                ctx.fillRect(blitX, blitY, blitW, blitH);
              }
            }

            // 1b. Detail Alam, Riak Air Hidup, & Atmosfer Khusus Tiap Scene Area
            drawAreaSceneDetails(ctx, activeAreaId, now, gs.minuteOfDay);

            // 1c. Lapisan Embun & Lapisan Salju Tipis Permukaan saat Musim Dingin (Salju)
            if (seasonIdx === 3 && activeAreaId !== 'area_underwater' && blitW > 0 && blitH > 0) {
              drawWinterGroundFrost(
                ctx,
                blitX,
                blitY,
                blitW,
                blitH,
                viewMinX,
                viewMinY,
                viewMaxX,
                viewMaxY,
                now
              );
            }

            // 2. Marka Aspal & Penunjuk Jalan di Permukaan
            drawRoadMarkings(ctx, area.roadMarkings);

            if (activeAreaId === 'area_2e') {
              const farmBounds = gs.area2eFarmBounds || DEFAULT_AREA2E_FARM_BOUNDS;
              const farmW = farmBounds.cols * AREA2E_FARM_CELL + (farmBounds.cols - 1) * AREA2E_FARM_GAP + 20;
              const farmH = farmBounds.rows * AREA2E_FARM_CELL + (farmBounds.rows - 1) * AREA2E_FARM_GAP + 20;
              if (farmBounds.x - 10 + farmW >= viewMinX && farmBounds.x - 10 <= viewMaxX && farmBounds.y - 10 + farmH >= viewMinY && farmBounds.y - 10 <= viewMaxY) {
                if (gs.area2eFarmBounds) {
                  drawRentedGardenPlots(
                    ctx,
                    gs.rentedGardenPlots,
                    gs.rentedGardenExpiryDay > gs.totalDays,
                    now,
                    gs.seasonIndex,
                    farmBounds
                  );
                } else {
                  drawRentedGardenPlots(
                    ctx,
                    Array.from({ length: farmBounds.cols * farmBounds.rows }, (_, index) => ({
                      index,
                      berryId: null,
                      progress: 0,
                      watered: false,
                      readyToHarvest: false,
                    })),
                    false,
                    now,
                    gs.seasonIndex,
                    farmBounds
                  );
                  drawEstateBanner(
                    ctx,
                    farmBounds.x + (farmBounds.cols * AREA2E_FARM_CELL + (farmBounds.cols - 1) * AREA2E_FARM_GAP) / 2,
                    farmBounds.y - 10,
                    'KLIK UNTUK SEWA LAHAN 5×5',
                    false
                  );
                }
              }
            }
            const farmDrag = area2eFarmDragRef.current;
            if (activeAreaId === 'area_2e' && farmDrag) {
              const preview = getArea2EFarmBoundsFromDrag(farmDrag);
              if (preview) {
                ctx.save();
                ctx.fillStyle = 'rgba(47, 133, 90, 0.22)';
                ctx.strokeStyle = '#2F855A';
                ctx.lineWidth = 3;
                const previewW = preview.cols * AREA2E_FARM_CELL + (preview.cols - 1) * AREA2E_FARM_GAP;
                const previewH = preview.rows * AREA2E_FARM_CELL + (preview.rows - 1) * AREA2E_FARM_GAP;
                ctx.fillRect(preview.x - 8, preview.y - 8, previewW + 16, previewH + 16);
                ctx.strokeRect(preview.x - 8, preview.y - 8, previewW + 16, previewH + 16);
                ctx.restore();
              }
            }

            // 3. Kebun 25 Petak (5×5) milik Player + Kebun Pemain Lain di Area 00
            const otherArea0Estates =
              activeAreaId === 'area_0'
                ? area0EstatesRef.current.filter((est) => est.ownerUid !== currentUidRef.current)
                : [];
            const gardenTotalW =
              GARDEN_ORIGIN.cols * GARDEN_ORIGIN.cellW +
              (GARDEN_ORIGIN.cols - 1) * GARDEN_ORIGIN.gap +
              20;
            const gardenTotalH =
              GARDEN_ORIGIN.rows * GARDEN_ORIGIN.cellH +
              (GARDEN_ORIGIN.rows - 1) * GARDEN_ORIGIN.gap +
              20;
            if (
              activeAreaId === 'area_0' &&
              GARDEN_ORIGIN.x - 10 + gardenTotalW >= viewMinX &&
              GARDEN_ORIGIN.x - 10 <= viewMaxX &&
              GARDEN_ORIGIN.y - 40 + gardenTotalH + 30 >= viewMinY &&
              GARDEN_ORIGIN.y - 40 <= viewMaxY
            ) {
              drawGardenPlots(
                ctx,
                gs.gardenPlots,
                now,
                gs.seasonIndex,
                GARDEN_ORIGIN.x,
                GARDEN_ORIGIN.y,
                `Lahan ${gs.playerName || 'Trainer'}`,
                true
              );
            }
            if (activeAreaId === 'area_0') {
              for (const est of otherArea0Estates) {
                if (
                  est.gardenX - 10 + gardenTotalW >= viewMinX &&
                  est.gardenX - 10 <= viewMaxX &&
                  est.gardenY - 40 + gardenTotalH + 30 >= viewMinY &&
                  est.gardenY - 40 <= viewMaxY
                ) {
                  drawGardenPlots(
                    ctx,
                    est.gardenPlots,
                    now,
                    gs.seasonIndex,
                    est.gardenX,
                    est.gardenY,
                    `Lahan ${est.ownerName}`,
                    false
                  );
                }
              }
            }

            // 4. Portal 2 Arah
            drawPortals(ctx, area.portals, now);



            // 6. Click-to-Walk Garis Pandu & Ripple
            if (currentMode === 'EXPLORING') {
              if (sim.ripple) {
                const age = Math.max(0, Math.min(1, (now - sim.ripple.startedAt) / 650));
                if (age < 1 && now >= sim.ripple.startedAt) {
                  ctx.save();
                  ctx.strokeStyle = `rgba(255, 244, 214, ${1 - age})`;
                  ctx.lineWidth = 2.5;
                  ctx.beginPath();
                  ctx.arc(sim.ripple.x, sim.ripple.y, Math.max(0.1, 8 + age * 26), 0, Math.PI * 2);
                  ctx.stroke();
                  ctx.restore();
                } else if (age >= 1) {
                  sim.ripple = null;
                }
              }

              if (sim.targetX !== null && sim.targetY !== null) {
                ctx.save();
                ctx.strokeStyle = 'rgba(255, 247, 224, 0.85)';
                ctx.lineWidth = 2.5;
                ctx.setLineDash([7, 6]);
                ctx.beginPath();
                ctx.moveTo(sim.px, sim.py + 8);
                ctx.lineTo(sim.targetX, sim.targetY);
                ctx.stroke();

                ctx.setLineDash([]);
                ctx.fillStyle = '#F59E0B';
                ctx.beginPath();
                ctx.arc(sim.targetX, sim.targetY, 5, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
              }
            }

            // 7. Entitas Y-Sorted (Bangunan, Semak Berry Liar, Pokémon Liar, Pekerja Kebun, Player)
            const renderQueue = sim.renderQueue;
            renderQueue.length = 0;

            for (const b of Object.values(BUILDINGS)) {
              if (
                b.id !== 'lahan_sewa_00' &&
                b.areaId === activeAreaId &&
                b.x + b.width >= viewMinX &&
                b.x <= viewMaxX &&
                b.y + b.height >= viewMinY &&
                b.y - 60 <= viewMaxY
              ) {
                const bannerLabel =
                  b.id === 'rumah_player' ? `Rumah ${gs.playerName || 'Trainer'}` : undefined;
                renderQueue.push({
                  sortY: b.y + b.height - 12,
                  draw: () =>
                    drawBuilding(ctx, b, isEveningOrNight(gs.minuteOfDay), bannerLabel, true),
                });
              }
            }

            // Rumah, Penjaga Rumah, & Pekerja Kebun milik pemain lain di Area 00
            if (activeAreaId === 'area_0') {
              const houseTemplate = BUILDINGS.rumah_player;
              for (const est of otherArea0Estates) {
                const estHouse: BuildingPlacement = {
                  ...houseTemplate,
                  x: est.houseX,
                  y: est.houseY,
                  doorX: est.houseX + houseTemplate.width / 2,
                  doorY: est.houseY + houseTemplate.height,
                };
                if (
                  estHouse.x + estHouse.width >= viewMinX &&
                  estHouse.x <= viewMaxX &&
                  estHouse.y + estHouse.height >= viewMinY &&
                  estHouse.y - 60 <= viewMaxY
                ) {
                  renderQueue.push({
                    sortY: estHouse.y + estHouse.height - 12,
                    draw: () =>
                      drawBuilding(
                        ctx,
                        estHouse,
                        isEveningOrNight(gs.minuteOfDay),
                        `Rumah ${est.ownerName}`,
                        false
                      ),
                  });
                }

                if (est.guardPokemon) {
                  const gx = estHouse.doorX - 58;
                  const gy = estHouse.doorY - 8;
                  if (gx >= viewMinX && gx <= viewMaxX && gy >= viewMinY && gy <= viewMaxY) {
                    const gSnap = est.guardPokemon;
                    const fainted = est.guardFainted;
                    renderQueue.push({
                      sortY: gy + 10,
                      draw: () =>
                        drawGuardPokemon(ctx, gSnap.speciesId, gSnap.level, gx, gy, fainted, now),
                    });
                  }
                }

                if (est.workerSpeciesId) {
                  const wx = est.gardenX + 60 + Math.sin(now * 0.001 + est.gardenX) * 44;
                  const wy = est.gardenY + 120 + Math.cos(now * 0.0012 + est.gardenY) * 44;
                  if (wx >= viewMinX && wx <= viewMaxX && wy >= viewMinY && wy <= viewMaxY) {
                    const wSpeciesId = est.workerSpeciesId;
                    renderQueue.push({
                      sortY: wy + 10,
                      draw: () => drawWorkerPokemon(ctx, wSpeciesId, wx, wy, now),
                    });
                  }
                }
              }
            }

            // Properti Alam, Tebing, Pohon, Kolam & Bangunan Pendukung dari Tileset (Y-Sorted)
            const eveningNight = isEveningOrNight(gs.minuteOfDay);
            for (const prop of getAreaSceneProps(activeAreaId)) {
              if (
                prop.x + prop.w >= viewMinX &&
                prop.x <= viewMaxX &&
                prop.y + prop.h >= viewMinY &&
                prop.y <= viewMaxY
              ) {
                renderQueue.push({
                  sortY: prop.y + prop.h - 10 + (prop.sortYOffset ?? 0),
                  draw: () => drawTilesetProp(ctx, prop, eveningNight),
                });
              }
            }

            // Semak Berry Liar (Foraging) di semua area
            for (const fn of area.forageNodes) {
              if (fn.x < viewMinX || fn.x > viewMaxX || fn.y < viewMinY || fn.y > viewMaxY) {
                continue;
              }
              const remCooldown = gs.forageCooldowns[fn.id] || 0;
              renderQueue.push({
                sortY: fn.y + 8,
                draw: () => drawForageBush(ctx, fn, remCooldown, now, seasonIdx),
              });
            }

            // Pekerja Kebun & Penjaga Rumah Player sendiri di Area 00
            if (
              activeAreaId === 'area_0' &&
              gs.workerPokemonUid &&
              sim.workerPos.x >= viewMinX &&
              sim.workerPos.x <= viewMaxX &&
              sim.workerPos.y >= viewMinY &&
              sim.workerPos.y <= viewMaxY
            ) {
              const workerPoke =
                gs.team.find((p) => p.uid === gs.workerPokemonUid) ||
                gs.storage.find((p) => p.uid === gs.workerPokemonUid);
              if (workerPoke) {
                renderQueue.push({
                  sortY: sim.workerPos.y + 10,
                  draw: () => drawWorkerPokemon(ctx, workerPoke.speciesId, sim.workerPos.x, sim.workerPos.y, now),
                });
              }
            }

            if (activeAreaId === 'area_0' && gs.guardPokemonUid) {
              const guardPoke =
                gs.storage.find((p) => p.uid === gs.guardPokemonUid) ||
                gs.team.find((p) => p.uid === gs.guardPokemonUid);
              if (guardPoke) {
                const gx = BUILDINGS.rumah_player.doorX - 58;
                const gy = BUILDINGS.rumah_player.doorY - 8;
                if (gx >= viewMinX && gx <= viewMaxX && gy >= viewMinY && gy <= viewMaxY) {
                  renderQueue.push({
                    sortY: gy + 10,
                    draw: () =>
                      drawGuardPokemon(
                        ctx,
                        guardPoke.speciesId,
                        guardPoke.level,
                        gx,
                        gy,
                        Boolean(gs.guardFainted),
                        now
                      ),
                  });
                }
              }
            }

            // Monster Liar berkelana acak (disembunyikan, hanya tampil teks MONSTER !)
            for (const sp of area.spawns) {
              const patrol = sim.patrols.get(sp.spawnId);
              if (!patrol) continue;
              if (
                patrol.x < viewMinX ||
                patrol.x > viewMaxX ||
                patrol.y < viewMinY ||
                patrol.y > viewMaxY
              ) {
                continue;
              }
              renderQueue.push({
                sortY: patrol.y + 8,
                draw: () => drawWildPokemon(ctx, patrol, now),
              });
            }

            // Pemain Online lain di area aktif (interpolasi posisi & animasi langkah 4 arah)
            if (currentMode !== 'TITLE' && currentMode !== 'LAYOUT') {
              const activeOnlineUids = new Set<string>();
              for (const op of onlinePlayersRef.current) {
                if (op.areaId !== activeAreaId) continue;
                activeOnlineUids.add(op.uid);
                let st = sim.onlineStates.get(op.uid);
                if (!st) {
                  st = {
                    x: op.x,
                    y: op.y,
                    facing: op.facing || 'down',
                    walkTimer: 0,
                    movingUntil: 0,
                  };
                  sim.onlineStates.set(op.uid, st);
                } else {
                  const dist = Math.hypot(op.x - st.x, op.y - st.y);
                  if (dist > 140) {
                    st.x = op.x;
                    st.y = op.y;
                  } else if (dist > 0.8) {
                    const blend = Math.min(1, dt * 14);
                    st.x += (op.x - st.x) * blend;
                    st.y += (op.y - st.y) * blend;
                    st.movingUntil = now + 200;
                  }
                  st.facing = op.facing || st.facing;
                }
                const onlineMoving = now < st.movingUntil;
                if (onlineMoving) {
                  st.walkTimer += dt * 10;
                }
                const snapX = st.x;
                const snapY = st.y;
                if (snapX < viewMinX || snapX > viewMaxX || snapY < viewMinY || snapY > viewMaxY) {
                  continue;
                }
                const snapFacing = st.facing;
                const snapWalk = st.walkTimer;
                renderQueue.push({
                  sortY: snapY,
                  draw: () =>
                    drawOnlineTrainer(
                      ctx,
                      op,
                      snapX,
                      snapY,
                      snapFacing,
                      onlineMoving,
                      snapWalk,
                      now
                    ),
                });
              }
              for (const uid of sim.onlineStates.keys()) {
                if (!activeOnlineUids.has(uid)) {
                  sim.onlineStates.delete(uid);
                }
              }
            }

            // Karakter Player (Ash / Misty / Brock 4 arah dengan tinggi sama)
            if (currentMode !== 'TITLE' && currentMode !== 'LAYOUT') {
              renderQueue.push({
                sortY: sim.py,
                draw: () =>
                  drawTrainerCharacter(
                    ctx,
                    sim.px,
                    sim.py,
                    sim.facing,
                    sim.isMoving,
                    sim.walkTimer,
                    gs.playerName,
                    gs.characterId || 'ash'
                  ),
              });
            }

            renderQueue.sort((a, b) => a.sortY - b.sortY);
            for (const item of renderQueue) item.draw();

            // 8. Partikel Cuaca Musiman atau Partikel Bawah Laut
            if (activeAreaId === 'area_underwater') {
              drawUnderwaterParticles(ctx, sim.particles, now);
            } else {
              drawSeasonParticles(ctx, sim.particles, seasonIdx);
              if (seasonIdx === 3 && blitW > 0 && blitH > 0) {
                drawWinterAtmosphereOverlay(ctx, blitX, blitY, blitW, blitH);
              }
            }

            // 9. Pencahayaan Pagi / Senja / Malam atau Pencahayaan Kedalaman Laut
            if (activeAreaId === 'area_underwater') {
              drawUnderwaterDepthOverlay(ctx, areaW, areaH);
            } else {
              drawDayNightOverlay(ctx, gs.minuteOfDay, areaW, areaH);
            }

            ctx.restore();

            // Flash perpindahan portal
            if (sim.portalFlashAlpha > 0) {
              ctx.fillStyle = `rgba(247, 241, 227, ${sim.portalFlashAlpha})`;
              ctx.fillRect(0, 0, viewW, viewH);
            }

            ctx.restore();
          }
        }
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const getPointerWorldPosition = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const viewW = rect.width;
    const viewH = rect.height;
    const sim = simRef.current;
    const currentMode = modeRef.current;
    const areaId = currentMode === 'TITLE' || currentMode === 'LAYOUT' ? 'area_0' : sim.areaId;
    const area = AREAS[areaId];
    const areaW = area?.width ?? WORLD_WIDTH;
    const areaH = area?.height ?? WORLD_HEIGHT;
    const activeScale = sim.renderScale || 1;
    const worldViewW = viewW / activeScale;
    const worldViewH = viewH / activeScale;
    const offsetX = worldViewW > areaW ? (worldViewW - areaW) / 2 : -sim.camX;
    const offsetY = worldViewH > areaH ? (worldViewH - areaH) / 2 : -sim.camY;
    return {
      areaId,
      areaW,
      areaH,
      worldX: clamp((e.clientX - rect.left) / activeScale - offsetX, 0, areaW),
      worldY: clamp((e.clientY - rect.top) / activeScale - offsetY, 0, areaH),
    };
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (modeRef.current === 'LAYOUT' && layoutEditing && area0LayoutRef.current) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      const point = getPointerWorldPosition(e);
      if (!point || point.areaId !== 'area_0') return;

      const layout = area0LayoutRef.current;
      const house = BUILDINGS.rumah_player;
      const gardenWidth =
        GARDEN_ORIGIN.cols * GARDEN_ORIGIN.cellW +
        (GARDEN_ORIGIN.cols - 1) * GARDEN_ORIGIN.gap +
        20;
      const gardenHeight =
        GARDEN_ORIGIN.rows * GARDEN_ORIGIN.cellH +
        (GARDEN_ORIGIN.rows - 1) * GARDEN_ORIGIN.gap +
        20;
      let kind: 'house' | 'garden' | null = null;
      let originX = 0;
      let originY = 0;

      if (
        point.worldX >= layout.houseX &&
        point.worldX <= layout.houseX + house.width &&
        point.worldY >= layout.houseY &&
        point.worldY <= layout.houseY + house.height
      ) {
        kind = 'house';
        originX = layout.houseX;
        originY = layout.houseY;
      } else if (
        point.worldX >= layout.gardenX - 10 &&
        point.worldX <= layout.gardenX + gardenWidth - 10 &&
        point.worldY >= layout.gardenY - 10 &&
        point.worldY <= layout.gardenY + gardenHeight - 10
      ) {
        kind = 'garden';
        originX = layout.gardenX;
        originY = layout.gardenY;
      }

      if (kind) {
        e.preventDefault();
        const initialCopy = { ...layout };
        layoutDragRef.current = {
          kind,
          pointerId: e.pointerId,
          offsetX: point.worldX - originX,
          offsetY: point.worldY - originY,
          startLayout: initialCopy,
          currentLayout: initialCopy,
        };
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // ignore pointer capture errors
        }
      }
      return;
    }

    if (
      modeRef.current === 'EXPLORING' &&
      !modalRef.current &&
      simRef.current.areaId === 'area_2e' &&
      !(e.pointerType === 'mouse' && e.button !== 0)
    ) {
      const point = getPointerWorldPosition(e);
      const state = stateRef.current;
      if (point?.areaId === 'area_2e') {
        const bounds = state.area2eFarmBounds;
        if (bounds) {
          const plotIndex = getArea2EFarmPlotIndexAt(point.worldX, point.worldY, bounds);
          if (plotIndex !== null) {
            soundEngine.playClick();
            callbacksRef.current.onOpenBuilding('lahan_sewa_00', plotIndex);
            e.preventDefault();
            return;
          }
        } else if (getArea2EFarmPlotIndexAt(point.worldX, point.worldY, DEFAULT_AREA2E_FARM_BOUNDS) !== null) {
          soundEngine.playClick();
          callbacksRef.current.onSelectArea2EFarm(DEFAULT_AREA2E_FARM_BOUNDS);
          e.preventDefault();
          return;
        }
        const canSelect = !bounds || state.rentedGardenExpiryDay <= state.totalDays;
        if (canSelect) {
          area2eFarmDragCandidateRef.current = {
            pointerId: e.pointerId,
            startX: point.worldX,
            startY: point.worldY,
            clientX: e.clientX,
            clientY: e.clientY,
          };
          try {
            e.currentTarget.setPointerCapture(e.pointerId);
          } catch {
            // Ignore pointer capture errors; ordinary click behavior remains available.
          }
        }
      }
    }

    if (modeRef.current !== 'EXPLORING' || modalRef.current) return;
    const point = getPointerWorldPosition(e);
    if (!point) return;
    const sim = simRef.current;
    const { areaId, areaW, areaH, worldX, worldY } = point;
    const area = AREAS[areaId];

    // Cek klik langsung pada pemain online lain di area aktif untuk duel PvP (hitbox 1.5x)
    for (const op of onlinePlayersRef.current) {
      if (op.areaId !== sim.areaId) continue;
      const st = sim.onlineStates.get(op.uid);
      const px = st ? st.x : op.x;
      const py = st ? st.y : op.y;
      if (Math.abs(worldX - px) <= 30 && worldY >= py - 68 && worldY <= py + 30) {
        soundEngine.playClick();
        callbacksRef.current.onClickOnlinePlayer?.(op);
        return;
      }
    }

    // Cek klik langsung pada Terowongan Bawah Laut (Area 3D <-> Dunia Bawah Laut)
    if (
      (sim.areaId === 'area_3d' &&
        worldX >= 1360 &&
        worldX <= 1580 &&
        worldY >= 1025 &&
        worldY <= 1215) ||
      (sim.areaId === 'area_underwater' &&
        worldX >= 20 &&
        worldX <= 205 &&
        worldY >= 580 &&
        worldY <= 770)
    ) {
      const targetPortal = AREAS[sim.areaId].portals.find(
        (p) => p.targetArea === 'area_underwater' || p.targetArea === 'area_3d'
      );
      if (targetPortal) {
        sim.targetX = targetPortal.x;
        sim.targetY = targetPortal.y;
        sim.pendingBuilding = null;
        sim.pendingShip = null;
        sim.pendingPlot = null;
        sim.pendingRentedPlot = null;
        sim.pendingForage = null;
        sim.clickPath = [];
        sim.clickPathGoalKey = '';
        sim.clickStuckAnchor = null;
        sim.manualOverrideUntil = performance.now() + 1800;
        sim.ripple = { x: targetPortal.x, y: targetPortal.y, startedAt: performance.now() };
        return;
      }
    }

    // Cek klik langsung pada rumah atau kebun pemain lain di Area 00
    if (sim.areaId === 'area_0') {
      const otherEstates = area0EstatesRef.current.filter(
        (est) => est.ownerUid !== currentUidRef.current
      );
      const houseTemplate = BUILDINGS.rumah_player;
      const gTotalW =
        GARDEN_ORIGIN.cols * GARDEN_ORIGIN.cellW + (GARDEN_ORIGIN.cols - 1) * GARDEN_ORIGIN.gap;
      const gTotalH =
        GARDEN_ORIGIN.rows * GARDEN_ORIGIN.cellH + (GARDEN_ORIGIN.rows - 1) * GARDEN_ORIGIN.gap;

      for (const est of otherEstates) {
        const doorX = est.houseX + houseTemplate.width / 2;
        const doorY = est.houseY + houseTemplate.height;
        const clickedHouse =
          worldX >= est.houseX &&
          worldX <= est.houseX + houseTemplate.width &&
          worldY >= est.houseY - 34 &&
          worldY <= est.houseY + houseTemplate.height + 36;
        const clickedGarden =
          worldX >= est.gardenX - 10 &&
          worldX <= est.gardenX + gTotalW + 10 &&
          worldY >= est.gardenY - 34 &&
          worldY <= est.gardenY + gTotalH + 10;

        if (clickedHouse || clickedGarden) {
          const targetX = clickedHouse ? doorX : est.gardenX + gTotalW / 2;
          const targetY = clickedHouse ? doorY : est.gardenY + gTotalH + 22;
          const dDoor = Math.hypot(sim.px - doorX, sim.py - doorY);
          const nearGX = clamp(sim.px, est.gardenX, est.gardenX + gTotalW);
          const nearGY = clamp(sim.py, est.gardenY, est.gardenY + gTotalH);
          const dGarden = Math.hypot(sim.px - nearGX, sim.py - nearGY);
          if (dDoor <= MAX_INTERACTION_DIST_DOOR || dGarden <= MAX_INTERACTION_DIST_PLOT) {
            soundEngine.playClick();
            callbacksRef.current.onVisitEstate?.(est.ownerUid);
            return;
          }
          sim.targetX = targetX;
          sim.targetY = targetY;
          sim.pendingVisitEstate = est.ownerUid;
          sim.pendingBuilding = null;
          sim.pendingShip = null;
          sim.pendingPlot = null;
          sim.pendingRentedPlot = null;
          sim.pendingForage = null;
          sim.clickPath = [];
          sim.clickPathGoalKey = '';
          sim.clickStuckAnchor = null;
          sim.manualOverrideUntil = performance.now() + 1800;
          sim.ripple = { x: targetX, y: targetY, startedAt: performance.now() };
          return;
        }
      }
    }

    // Cek klik langsung pada bangunan di area aktif
    for (const b of Object.values(BUILDINGS)) {
      if (
        b.id !== 'lahan_sewa_00' &&
        b.areaId === sim.areaId &&
        worldX >= b.x &&
        worldX <= b.x + b.width &&
        worldY >= b.y &&
        worldY <= b.y + b.height + 36
      ) {
        if (Math.hypot(sim.px - b.doorX, sim.py - b.doorY) <= MAX_INTERACTION_DIST_DOOR) {
          soundEngine.playClick();
          callbacksRef.current.onOpenBuilding(b.id);
          return;
        }
        sim.targetX = b.doorX;
        sim.targetY = b.doorY;
        sim.pendingBuilding = b.id;
        sim.pendingVisitEstate = null;
        sim.pendingShip = null;
        sim.pendingPlot = null;
        sim.pendingRentedPlot = null;
        sim.pendingForage = null;
        sim.clickPath = [];
        sim.clickPathGoalKey = '';
        sim.clickStuckAnchor = null;
        sim.manualOverrideUntil = performance.now() + 1800;
        sim.ripple = { x: b.doorX, y: b.doorY, startedAt: performance.now() };
        return;
      }
    }

    // Cek klik langsung pada kapal penumpang / dermaga di Area 3B & 3C
    const shipDock = SHIP_DOCKS[sim.areaId];
    if (shipDock) {
      const clickedShip =
        worldX >= shipDock.shipX - 10 &&
        worldX <= shipDock.shipX + shipDock.shipW + 10 &&
        worldY >= shipDock.shipY - 12 &&
        worldY <= shipDock.shipY + shipDock.shipH + 12;
      const clickedPier = Math.hypot(worldX - shipDock.boardX, worldY - shipDock.boardY) <= 44;
      if (clickedShip || clickedPier) {
        if (Math.hypot(sim.px - shipDock.boardX, sim.py - shipDock.boardY) <= shipDock.boardRadius) {
          soundEngine.playClick();
          callbacksRef.current.onOpenShipTravel(shipDock);
          return;
        }
        sim.targetX = shipDock.boardX;
        sim.targetY = shipDock.boardY;
        sim.pendingShip = shipDock;
        sim.pendingBuilding = null;
        sim.pendingPlot = null;
        sim.pendingRentedPlot = null;
        sim.pendingForage = null;
        sim.clickPath = [];
        sim.clickPathGoalKey = '';
        sim.clickStuckAnchor = null;
        sim.manualOverrideUntil = performance.now() + 1800;
        sim.ripple = { x: shipDock.boardX, y: shipDock.boardY, startedAt: performance.now() };
        return;
      }
    }

    // Cek klik langsung pada Terowongan Bawah Laut (Area 3D <-> Dunia Bawah Laut)
    if (
      (sim.areaId === 'area_3d' &&
        worldX >= 1360 &&
        worldX <= 1580 &&
        worldY >= 1025 &&
        worldY <= 1215) ||
      (sim.areaId === 'area_underwater' &&
        worldX >= 20 &&
        worldX <= 205 &&
        worldY >= 580 &&
        worldY <= 770)
    ) {
      const targetPortal = AREAS[sim.areaId].portals.find(
        (p) => p.targetArea === 'area_underwater' || p.targetArea === 'area_3d'
      );
      if (targetPortal) {
        sim.targetX = targetPortal.x;
        sim.targetY = targetPortal.y;
        sim.pendingBuilding = null;
        sim.pendingShip = null;
        sim.pendingPlot = null;
        sim.pendingRentedPlot = null;
        sim.pendingForage = null;
        sim.clickPath = [];
        sim.clickPathGoalKey = '';
        sim.clickStuckAnchor = null;
        sim.manualOverrideUntil = performance.now() + 1800;
        sim.ripple = { x: targetPortal.x, y: targetPortal.y, startedAt: performance.now() };
        return;
      }
    }

    // Cek klik langsung pada petak kebun & lahan sewa 5×8 di area_0
    if (sim.areaId === 'area_0') {
      const clickedPlot = hitTestGardenPlot(worldX, worldY);
      if (clickedPlot !== null) {
        const center = getGardenPlotCenter(clickedPlot);
        if (Math.hypot(sim.px - center.x, sim.py - center.y) <= MAX_INTERACTION_DIST_PLOT) {
          soundEngine.playClick();
          callbacksRef.current.onOpenGardenPlot(clickedPlot);
          return;
        }
        sim.targetX = center.x;
        sim.targetY = center.y;
        sim.pendingPlot = clickedPlot;
        sim.pendingRentedPlot = null;
        sim.pendingBuilding = null;
        sim.pendingShip = null;
        sim.pendingForage = null;
        sim.clickPath = [];
        sim.clickPathGoalKey = '';
        sim.clickStuckAnchor = null;
        sim.manualOverrideUntil = performance.now() + 1800;
        sim.ripple = { x: center.x, y: center.y, startedAt: performance.now() };
        return;
      }


    }

    // Cek klik langsung pada semak Berry liar di area aktif
    const activeArea = AREAS[sim.areaId];
    const clickedNode = hitTestForageNode(
      activeArea.forageNodes,
      stateRef.current.forageCooldowns,
      worldX,
      worldY
    );
    if (clickedNode) {
      if (Math.hypot(sim.px - clickedNode.x, sim.py - clickedNode.y) <= MAX_INTERACTION_DIST_FORAGE) {
        callbacksRef.current.onForageBerry(clickedNode.id, clickedNode.berryId);
        return;
      }
      sim.targetX = clickedNode.x;
      sim.targetY = clickedNode.y;
      sim.pendingForage = { nodeId: clickedNode.id, berryId: clickedNode.berryId };
      sim.pendingBuilding = null;
      sim.pendingShip = null;
      sim.pendingPlot = null;
      sim.pendingRentedPlot = null;
      sim.clickPath = [];
      sim.clickPathGoalKey = '';
      sim.clickStuckAnchor = null;
      sim.manualOverrideUntil = performance.now() + 1800;
      sim.ripple = { x: clickedNode.x, y: clickedNode.y, startedAt: performance.now() };
      return;
    }

    // Click-to-walk biasa (proyeksikan titik tujuan agar di luar obyek padat)
    const otherClickEstates =
      sim.areaId === 'area_0'
        ? area0EstatesRef.current.filter((est) => est.ownerUid !== currentUidRef.current)
        : [];
    const staticRects =
      otherClickEstates.length > 0
        ? [...getStaticCollisionRects(sim.areaId), ...getEstateCollisionRects(otherClickEstates)]
        : getStaticCollisionRects(sim.areaId);
    const safeCircles = getCircleObstacles(
      sim.areaId,
      stateRef.current,
      sim.patrols,
      sim.workerPos,
      false
    );
    const safeTarget = resolvePlayerCollisions(
      worldX,
      worldY,
      staticRects,
      safeCircles,
      areaW,
      areaH
    );

    sim.pendingBuilding = null;
    sim.pendingVisitEstate = null;
    sim.pendingShip = null;
    sim.pendingPlot = null;
    sim.pendingRentedPlot = null;
    sim.pendingForage = null;
    sim.clickPath = [];
    sim.clickPathGoalKey = '';
    sim.clickStuckAnchor = null;
    sim.manualOverrideUntil = performance.now() + 1800;
    sim.targetX = safeTarget.x;
    sim.targetY = safeTarget.y;
    sim.ripple = { x: safeTarget.x, y: safeTarget.y, startedAt: performance.now() };
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const candidate = area2eFarmDragCandidateRef.current;
    if (candidate && candidate.pointerId === e.pointerId && !area2eFarmDragRef.current) {
      if (Math.hypot(e.clientX - candidate.clientX, e.clientY - candidate.clientY) >= 8) {
        const state = stateRef.current;
        if (!state.area2eFarmBounds || state.rentedGardenExpiryDay <= state.totalDays) {
          const startCol = Math.floor(candidate.startX / AREA2E_FARM_PITCH);
          const startRow = Math.floor(candidate.startY / AREA2E_FARM_PITCH);
          area2eFarmDragRef.current = {
            pointerId: candidate.pointerId,
            startCol,
            endCol: startCol,
            startRow,
            endRow: startRow,
          };
          const sim = simRef.current;
          sim.targetX = null;
          sim.targetY = null;
          sim.pendingBuilding = null;
          sim.pendingVisitEstate = null;
          sim.pendingShip = null;
          sim.pendingPlot = null;
          sim.pendingRentedPlot = null;
          sim.pendingForage = null;
          sim.clickPath = [];
          sim.clickPathGoalKey = '';
          sim.clickStuckAnchor = null;
        }
      }
    }
    const farmDrag = area2eFarmDragRef.current;
    if (farmDrag && farmDrag.pointerId === e.pointerId) {
      const point = getPointerWorldPosition(e);
      if (point?.areaId === 'area_2e') {
        farmDrag.endCol = Math.floor(point.worldX / AREA2E_FARM_PITCH);
        farmDrag.endRow = Math.floor(point.worldY / AREA2E_FARM_PITCH);
        e.preventDefault();
      }
      return;
    }
    const drag = layoutDragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;

    const point = getPointerWorldPosition(e);
    if (!point) return;
    const rawLayout: Area0Layout =
      drag.kind === 'house'
        ? {
            ...drag.startLayout,
            houseX: Math.round(point.worldX - drag.offsetX),
            houseY: Math.round(point.worldY - drag.offsetY),
          }
        : {
            ...drag.startLayout,
            gardenX: Math.round(point.worldX - drag.offsetX),
            gardenY: Math.round(point.worldY - drag.offsetY),
          };

    const otherEstates = area0EstatesRef.current.filter(
      (est) => est.ownerUid !== currentUidRef.current
    );
    const nextLayout = clampArea0Layout(rawLayout, drag.kind, otherEstates);
    drag.currentLayout = nextLayout;
    area0LayoutRef.current = nextLayout;
    callbacksRef.current.onArea0LayoutPreview?.(nextLayout);

    const blocked = !isValidArea0Layout(nextLayout, otherEstates);
    if (blocked !== layoutBlockedRef.current) {
      layoutBlockedRef.current = blocked;
      callbacksRef.current.onArea0LayoutBlocked?.(blocked);
    }
  };

  const finalizeLayoutDrag = (pointerId?: number, canvasEl?: HTMLCanvasElement | null) => {
    const drag = layoutDragRef.current;
    if (!drag) return;
    if (pointerId !== undefined && drag.pointerId !== pointerId) return;
    layoutDragRef.current = null;

    if (canvasEl && pointerId !== undefined) {
      try {
        if (canvasEl.hasPointerCapture(pointerId)) {
          canvasEl.releasePointerCapture(pointerId);
        }
      } catch {
        // ignore
      }
    }

    const otherEstates = area0EstatesRef.current.filter(
      (est) => est.ownerUid !== currentUidRef.current
    );
    const finalLayout = clampArea0Layout(drag.currentLayout, drag.kind, otherEstates);
    area0LayoutRef.current = finalLayout;
    callbacksRef.current.onArea0LayoutPreview?.(finalLayout);
    const blocked = !isValidArea0Layout(finalLayout, otherEstates);
    layoutBlockedRef.current = blocked;
    callbacksRef.current.onArea0LayoutBlocked?.(blocked);
    callbacksRef.current.onArea0LayoutDrop?.(finalLayout);
  };

  const finalizeArea2EFarmDrag = (pointerId?: number, canvasEl?: HTMLCanvasElement | null, cancel = false) => {
    const candidate = area2eFarmDragCandidateRef.current;
    if (candidate && (pointerId === undefined || candidate.pointerId === pointerId)) {
      area2eFarmDragCandidateRef.current = null;
    }
    const drag = area2eFarmDragRef.current;
    if (!drag || (pointerId !== undefined && drag.pointerId !== pointerId)) return;
    area2eFarmDragRef.current = null;
    if (canvasEl && pointerId !== undefined) {
      try {
        if (canvasEl.hasPointerCapture(pointerId)) canvasEl.releasePointerCapture(pointerId);
      } catch {
        // Ignore pointer capture errors.
      }
    }
    if (cancel) return;
    const bounds = getArea2EFarmBoundsFromDrag(drag);
    if (bounds) callbacksRef.current.onSelectArea2EFarm(bounds);
    else callbacksRef.current.onArea2EFarmSelectionError?.();
  };

  useEffect(() => {
    const onGlobalPointerUp = (ev: PointerEvent) => {
      if (area2eFarmDragRef.current) {
        finalizeArea2EFarmDrag(ev.pointerId, canvasRef.current);
      }
      if (layoutDragRef.current) finalizeLayoutDrag(ev.pointerId, canvasRef.current);
    };
    const onWindowBlur = () => {
      if (area2eFarmDragRef.current) finalizeArea2EFarmDrag(undefined, canvasRef.current, true);
      if (layoutDragRef.current) finalizeLayoutDrag(undefined, canvasRef.current);
    };
    window.addEventListener('pointerup', onGlobalPointerUp);
    window.addEventListener('blur', onWindowBlur);
    return () => {
      window.removeEventListener('pointerup', onGlobalPointerUp);
      window.removeEventListener('blur', onWindowBlur);
    };
  }, []);

  const releaseLayoutPointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    finalizeArea2EFarmDrag(e.pointerId, e.currentTarget);
    finalizeLayoutDrag(e.pointerId, e.currentTarget);
  };

  const cancelLayoutPointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    finalizeArea2EFarmDrag(e.pointerId, e.currentTarget, true);
    finalizeLayoutDrag(e.pointerId, e.currentTarget);
  };

  return (
    <canvas
      ref={canvasRef}
      onPointerDown={handleCanvasPointerDown}
      onPointerMove={handleCanvasPointerMove}
      onPointerUp={releaseLayoutPointer}
      onPointerCancel={cancelLayoutPointer}
      className={`block w-full h-full ${layoutEditing ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'} touch-none select-none bg-transparent outline-none border-none shadow-none`}
    />
  );
};

// =============================================================================
// HELPER GEOMETRI, KEBUN & RENDER KANVAS
// =============================================================================

function getGardenPlotRect(index: number) {
  const col = index % GARDEN_ORIGIN.cols;
  const row = Math.floor(index / GARDEN_ORIGIN.cols);
  const x = GARDEN_ORIGIN.x + col * (GARDEN_ORIGIN.cellW + GARDEN_ORIGIN.gap);
  const y = GARDEN_ORIGIN.y + row * (GARDEN_ORIGIN.cellH + GARDEN_ORIGIN.gap);
  return { x, y, w: GARDEN_ORIGIN.cellW, h: GARDEN_ORIGIN.cellH };
}

function getGardenPlotCenter(index: number) {
  const r = getGardenPlotRect(index);
  return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
}

function hitTestGardenPlot(wx: number, wy: number): number | null {
  for (let i = 0; i < GARDEN_PLOT_COUNT; i++) {
    const r = getGardenPlotRect(i);
    if (wx >= r.x && wx <= r.x + r.w && wy >= r.y && wy <= r.y + r.h) {
      return i;
    }
  }
  return null;
}

function findNearestGardenPlot(px: number, py: number, maxDist: number): number | null {
  let best: number | null = null;
  let bestD = maxDist;
  for (let i = 0; i < GARDEN_PLOT_COUNT; i++) {
    const c = getGardenPlotCenter(i);
    const d = Math.hypot(px - c.x, py - c.y);
    if (d <= bestD) {
      bestD = d;
      best = i;
    }
  }
  return best;
}

function findNearestReadyForageNode(
  nodes: ForageNodeDef[],
  cooldowns: Record<string, number>,
  px: number,
  py: number,
  maxDist: number
): ForageNodeDef | null {
  let best: ForageNodeDef | null = null;
  let bestD = maxDist;
  for (const n of nodes) {
    if ((cooldowns[n.id] || 0) > 0) continue;
    const d = Math.hypot(px - n.x, py - n.y);
    if (d <= bestD) {
      bestD = d;
      best = n;
    }
  }
  return best;
}

function hitTestForageNode(
  nodes: ForageNodeDef[],
  cooldowns: Record<string, number>,
  wx: number,
  wy: number
): ForageNodeDef | null {
  for (const n of nodes) {
    if ((cooldowns[n.id] || 0) > 0) continue;
    if (Math.hypot(wx - n.x, wy - n.y) <= 28) {
      return n;
    }
  }
  return null;
}

function getSellableBerryCount(gs: GameStateData): number {
  let count = 0;
  for (const [id, v] of Object.entries(gs.homeInventory)) {
    const qty = v || 0;
    if (qty <= 0) continue;
    const b = BERRY_MAP[id];
    if (!b) continue;
    count += qty;
  }
  // Sisakan maksimal 3 Berry pemulih (oran/sitrus) di Tas untuk pertarungan
  let healReserveLeft = 3;
  for (const [id, qty] of Object.entries(gs.bag.berries)) {
    if (!qty || qty <= 0) continue;
    const b = BERRY_MAP[id];
    if (!b) continue;
    if ((id === 'oran' || id === 'sitrus') && healReserveLeft > 0) {
      const keep = Math.min(qty, healReserveLeft);
      healReserveLeft -= keep;
      count += qty - keep;
    } else {
      count += qty;
    }
  }
  return count;
}

interface AutoPlayPlan {
  status: string;
  destArea: AreaId;
  destX: number;
  destY: number;
  arrivalRadius: number;
  targetForageId?: string;
  onArrive?: (cbs: {
    onForageBerry: (nodeId: string, berryId: string) => void;
    onAutoPlayAction: (action: AutoPlayAction) => void;
  }) => void;
}

const MIN_SEED_PRICE = Math.min(...BERRIES.map((b) => b.seedPrice));

function hasActiveFarmWorker(gs: GameStateData): boolean {
  if (!gs.workerPokemonUid) return false;
  return (
    gs.team.some((p) => p.uid === gs.workerPokemonUid) ||
    gs.storage.some((p) => p.uid === gs.workerPokemonUid)
  );
}

function planAutoPlayStep(
  gs: GameStateData,
  activeAreaId: AreaId,
  px: number,
  py: number
): AutoPlayPlan {
  // Pulau Area 3C terpisah oleh samudera dan hanya diakses lewat kapal berbayar manual
  if (activeAreaId === 'area_3c') {
    return {
      status: 'Di Pulau Area 3C · Gunakan kapal untuk kembali',
      destArea: 'area_3c',
      destX: px,
      destY: py,
      arrivalRadius: 40,
    };
  }

  const hasWorker = hasActiveFarmWorker(gs);
  const readyPlot = gs.gardenPlots.find((p) => p.readyToHarvest && p.berryId);
  const unwateredPlot = gs.gardenPlots.find((p) => p.berryId && !p.readyToHarvest && !p.watered);
  const emptyPlot = gs.gardenPlots.find((p) => !p.berryId);
  const totalSeeds = Object.values(gs.bag.seeds).reduce((sum, n) => sum + (n || 0), 0);
  const sellableCount = getSellableBerryCount(gs);

  // 1. Jika TIDAK ada Pokémon pekerja, Player menangani Panen -> Siram secara klasik
  if (!hasWorker) {
    if (readyPlot) {
      const center = getGardenPlotCenter(readyPlot.index);
      const berryName = BERRY_MAP[readyPlot.berryId!]?.name || 'Berry';
      return {
        status: `Panen ${berryName} · Petak #${readyPlot.index + 1}`,
        destArea: 'area_0',
        destX: center.x,
        destY: center.y,
        arrivalRadius: 30,
        onArrive: (cbs) => cbs.onAutoPlayAction({ type: 'HARVEST', plotIndex: readyPlot.index }),
      };
    }

    if (unwateredPlot) {
      const center = getGardenPlotCenter(unwateredPlot.index);
      return {
        status: `Siram tanaman · Petak #${unwateredPlot.index + 1}`,
        destArea: 'area_0',
        destX: center.x,
        destY: center.y,
        arrivalRadius: 30,
        onArrive: (cbs) => cbs.onAutoPlayAction({ type: 'WATER', plotIndex: unwateredPlot.index }),
      };
    }
  }

  // 2. Tanam tanah kosong bila punya bibit (berlaku baik saat ada pekerja maupun klasik)
  if (emptyPlot && totalSeeds > 0) {
    const center = getGardenPlotCenter(emptyPlot.index);
    return {
      status: hasWorker
        ? `Tanam bibit · Petak #${emptyPlot.index + 1} (Pekerja aktif)`
        : `Tanam bibit · Petak #${emptyPlot.index + 1}`,
      destArea: 'area_0',
      destX: center.x,
      destY: center.y,
      arrivalRadius: 30,
      onArrive: (cbs) => cbs.onAutoPlayAction({ type: 'PLANT', plotIndex: emptyPlot.index }),
    };
  }

  // 3. Beli bibit di Poke Market (Area 1A)
  if (hasWorker) {
    // Mode Pekerja Aktif: beli bibit hanya saat ada petak kosong dan belum punya bibit
    if (emptyPlot && totalSeeds === 0) {
      if (gs.coins >= MIN_SEED_PRICE) {
        const market = BUILDINGS.poke_market;
        return {
          status: 'Beli bibit untuk petak kosong (Pekerja aktif)',
          destArea: 'area_1',
          destX: market.doorX,
          destY: market.doorY,
          arrivalRadius: 58,
          onArrive: (cbs) => cbs.onAutoPlayAction({ type: 'BUY_SEEDS' }),
        };
      }
      if (sellableCount > 0) {
        const mart = BUILDINGS.poke_center_mart;
        return {
          status: `Jual ${sellableCount} Berry untuk beli bibit`,
          destArea: 'area_1b',
          destX: mart.doorX,
          destY: mart.doorY,
          arrivalRadius: 58,
          onArrive: (cbs) => cbs.onAutoPlayAction({ type: 'SELL_BERRIES' }),
        };
      }
    }
  } else if ((emptyPlot || totalSeeds < 6) && totalSeeds < GARDEN_PLOT_COUNT && gs.coins >= MIN_SEED_PRICE) {
    const market = BUILDINGS.poke_market;
    return {
      status: 'Ke Poke Market beli bibit musiman',
      destArea: 'area_1',
      destX: market.doorX,
      destY: market.doorY,
      arrivalRadius: 58,
      onArrive: (cbs) => cbs.onAutoPlayAction({ type: 'BUY_SEEDS' }),
    };
  }

  // 4. Jual hasil panen & foraging di Poke Center & Mart (Area 1B) agar modal beli bibit lancar
  if (sellableCount >= 6) {
    const mart = BUILDINGS.poke_center_mart;
    return {
      status: `Ke Poke Mart jual ${sellableCount} Berry`,
      destArea: 'area_1b',
      destX: mart.doorX,
      destY: mart.doorY,
      arrivalRadius: 58,
      onArrive: (cbs) => cbs.onAutoPlayAction({ type: 'SELL_BERRIES' }),
    };
  }

  // 5. Foraging Berry liar di seluruh area daratan yang terhubung portal
  let bestNode: ForageNodeDef | null = null;
  let bestScore = Infinity;
  for (const areaObj of Object.values(AREAS)) {
    if (areaObj.id === 'area_3c') continue;
    const hopDist = getAreaHopDistance(activeAreaId, areaObj.id);
    if (!Number.isFinite(hopDist)) continue;
    for (const node of areaObj.forageNodes) {
      if ((gs.forageCooldowns[node.id] || 0) > 0) continue;
      const localDist =
        areaObj.id === activeAreaId ? Math.hypot(node.x - px, node.y - py) : Math.hypot(node.x - 1800, node.y - 1005) * 0.2;
      const score = hopDist * 4000 + localDist;
      if (score < bestScore) {
        bestScore = score;
        bestNode = node;
      }
    }
  }

  if (bestNode) {
    const targetNode = bestNode;
    const berryName = BERRY_MAP[targetNode.berryId]?.name || 'Berry';
    return {
      status: hasWorker
        ? `Mode Foraging · ${berryName} (Area ${AREAS[targetNode.areaId].code})`
        : `Foraging ${berryName} · Area ${AREAS[targetNode.areaId].code}`,
      destArea: targetNode.areaId,
      destX: targetNode.x,
      destY: targetNode.y,
      arrivalRadius: 40,
      targetForageId: targetNode.id,
      onArrive: (cbs) => cbs.onForageBerry(targetNode.id, targetNode.berryId),
    };
  }

  // 6. Jika tidak ada semak siap petik, jual sisa Berry >= 2 atau tunggu di Area 00
  if (sellableCount >= 2) {
    const mart = BUILDINGS.poke_center_mart;
    return {
      status: `Jual sisa ${sellableCount} Berry di Poke Mart`,
      destArea: 'area_1b',
      destX: mart.doorX,
      destY: mart.doorY,
      arrivalRadius: 58,
      onArrive: (cbs) => cbs.onAutoPlayAction({ type: 'SELL_BERRIES' }),
    };
  }

  return {
    status: hasWorker
      ? 'Mode Foraging · Menunggu semak Berry bertumbuh'
      : 'Menunggu kebun & semak Berry bertumbuh',
    destArea: 'area_0',
    destX: 2350,
    destY: 940,
    arrivalRadius: 40,
  };
}

function isEveningOrNight(minuteOfDay: number): boolean {
  return minuteOfDay >= 1050 || minuteOfDay < 360; // >= 17:30 atau < 06:00
}

function getDirectionArrowInfo(directionHint: string): { angle: number; symbol: string } {
  const hint = directionHint.toLowerCase();
  if (hint.includes('utara')) return { angle: -Math.PI / 2, symbol: '↑' };
  if (hint.includes('selatan')) return { angle: Math.PI / 2, symbol: '↓' };
  if (hint.includes('timur')) return { angle: 0, symbol: '→' };
  return { angle: Math.PI, symbol: '←' };
}

function drawRoadMarkings(
  _ctx: CanvasRenderingContext2D,
  _markings: AreaId extends never ? never : typeof AREAS['area_0']['roadMarkings']
) {
  // Jalur permukaan jalan telah dirender bersih & rapi oleh modul tilesetRenderer
  // tanpa plakat label atau ornamen panah yang menutupi bentuk jalan
}

function drawAreaSceneDetails(
  ctx: CanvasRenderingContext2D,
  areaId: AreaId,
  now: number,
  minuteOfDay: number
) {
  ctx.save();
  const nightMode = isEveningOrNight(minuteOfDay);
  const areaHeight = AREAS[areaId]?.height ?? WORLD_HEIGHT;

  // 1. Detail Khusus Area 00: Kunang-kunang Malam & Lentera Desa
  if (areaId === 'area_0') {
    const lanterns = [
      { x: 1538, y: 468 },
      { x: 1995, y: 468 },
      { x: 1110, y: 790 },
      { x: 1560, y: 790 },
      { x: 1110, y: 1570 },
      { x: 1245, y: 2100 },
      { x: 1110, y: 2510 },
    ];
    drawWarmLanterns(ctx, lanterns, nightMode, now);

    // Kunang-kunang saat malam/senja di Desa Permulaan
    if (nightMode) {
      for (let f = 0; f < 16; f++) {
        const fx = 200 + ((f * 187) % (WORLD_WIDTH - 400)) + Math.sin(now * 0.0018 + f) * 28;
        const fy = 150 + ((f * 211) % (areaHeight - 300)) + Math.cos(now * 0.0022 + f * 1.4) * 22;
        const pulse = 0.35 + 0.65 * Math.abs(Math.sin(now * 0.004 + f * 2));
        ctx.fillStyle = `rgba(253, 224, 71, ${pulse})`;
        ctx.beginPath();
        ctx.arc(fx, fy, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // 2. Area 1A & 1B memakai lampu jalan tileset-2 & tileset-3 dengan pendar malam otomatis
  // 2B. Detail Khusus Area 2A–2D: Kilau Arus Sungai & Kawah Gunung Api Aktif Area 2C & 2D
  if (areaId === 'area_2a' || areaId === 'area_2b' || areaId === 'area_2c' || areaId === 'area_2d') {
    const isForestRiver = areaId === 'area_2a' || areaId === 'area_2b';
    // Kilau arus air mengalir Utara -> Selatan di sepanjang sungai berkelok
    const riverWavePts = isForestRiver
      ? [110, 240, 460, 560, 795, 930, 1060, 1270]
      : [100, 220, 455, 565, 795, 935, 1215, 1295];
    for (let i = 0; i < riverWavePts.length; i++) {
      const baseY = riverWavePts[i];
      const drift = ((now * 0.025 + i * 37) % 44) - 22;
      const wy = baseY + drift;
      const rx = isForestRiver
        ? (wy < 560 ? 1072 - (wy / 560) * 62 : wy < 740 ? 1010 - ((wy - 560) / 180) * 64 : 946) +
          Math.sin(wy * 0.011) * 10
        : 1175 - (wy / 1350) * 30 + Math.sin(wy * 0.008) * 18;
      const alpha = 0.24 + 0.24 * Math.sin(now * 0.004 + i * 1.3);
      ctx.strokeStyle = `rgba(224, 242, 254, ${alpha.toFixed(2)})`;
      ctx.lineWidth = 2.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(rx - 14 + (i % 2 === 0 ? -6 : 6), wy);
      ctx.quadraticCurveTo(rx, wy + 5, rx + 14 + (i % 2 === 0 ? -6 : 6), wy);
      ctx.stroke();
    }

    if (areaId === 'area_2c' || areaId === 'area_2d') {
      // Pendar kawah gunung api aktif, asap vulkanik & percikan bara di Timur Laut
      const vx = 2090;
      const vy = 96;
      const pulse = 0.72 + 0.28 * Math.sin(now * 0.0045);
      const glowRadius = (nightMode ? 128 : 88) * pulse;
      const magmaGlow = ctx.createRadialGradient(vx, vy, 8, vx, vy, glowRadius);
      magmaGlow.addColorStop(0, `rgba(254, 240, 138, ${nightMode ? 0.62 : 0.4})`);
      magmaGlow.addColorStop(0.45, `rgba(249, 115, 22, ${nightMode ? 0.36 : 0.22})`);
      magmaGlow.addColorStop(1, 'rgba(239, 68, 68, 0)');
      ctx.fillStyle = magmaGlow;
      ctx.beginPath();
      ctx.arc(vx, vy, glowRadius, 0, Math.PI * 2);
      ctx.fill();

      // Kepulan asap vulkanik yang naik perlahan
      for (let s = 0; s < 6; s++) {
        const life = ((now * 0.00028 + s / 6) % 1);
        const sx = vx + Math.sin(life * 5 + s * 1.7) * (10 + life * 18);
        const sy = vy - 10 - life * 78;
        const r = 12 + life * 22;
        const alpha = (1 - life) * 0.34;
        ctx.fillStyle = `rgba(87, 83, 78, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Percikan bara api hangat naik dari kaldera
      for (let e = 0; e < 10; e++) {
        const life = ((now * 0.00065 + e * 0.13) % 1);
        const ex = vx + Math.cos(e * 2.1 + life * 4) * (18 + life * 24);
        const ey = vy - 6 - life * 64;
        const alpha = (1 - life) * 0.85;
        ctx.fillStyle = e % 2 === 0 ? `rgba(253, 224, 71, ${alpha.toFixed(2)})` : `rgba(251, 146, 60, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(ex, ey, 2.2 + (1 - life) * 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // 3. Detail Khusus Area 3A (Pantai & Pelabuhan): Lentera Pelabuhan
  if (areaId === 'area_3a') {
    drawWarmLanterns(
      ctx,
      [
        { x: 805, y: 928 },
        { x: 1035, y: 928 },
        { x: 1105, y: 842 },
        { x: 1285, y: 842 },
        { x: 1690, y: 912 },
        { x: 2170, y: 912 },
      ],
      nightMode,
      now
    );
  }

  // 4. Detail Khusus Area 3B (Pesisir Palung Dimensi): Kilau Samudera Timur & Lubang Dimensi Biru Tua Ungu-Sian
  if (areaId === 'area_3b') {
    // Riak ombak & kilau arus laut di paruh kanan
    const oceanSparkles = [
      { x: 1275, y: 210 },
      { x: 1410, y: 375 },
      { x: 1295, y: 525 },
      { x: 1320, y: 830 },
      { x: 1465, y: 1025 },
      { x: 1325, y: 1210 },
      { x: 1715, y: 245 },
      { x: 1745, y: 1095 },
      { x: 1965, y: 335 },
      { x: 1990, y: 1010 },
    ];
    for (let i = 0; i < oceanSparkles.length; i++) {
      const sp = oceanSparkles[i];
      const waveOffset = Math.sin(now * 0.0024 + i * 1.1) * 14;
      const alpha = 0.22 + 0.22 * Math.sin(now * 0.0036 + i * 1.6);
      ctx.strokeStyle = `rgba(186, 230, 253, ${alpha.toFixed(2)})`;
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sp.x + waveOffset - 18, sp.y);
      ctx.quadraticCurveTo(sp.x + waveOffset, sp.y - 5, sp.x + waveOffset + 18, sp.y);
      ctx.stroke();
    }

    // Pusaran Lubang ke Dunia Lainnya di Samudera Biru Tua (vx=2145, vy=672)
    const vx = 2145;
    const vy = 672;
    const pulse = 0.85 + 0.15 * Math.sin(now * 0.0035);

    const riftAura = ctx.createRadialGradient(vx, vy, 16, vx, vy, (nightMode ? 245 : 210) * pulse);
    riftAura.addColorStop(0, 'rgba(192, 132, 252, 0.45)');
    riftAura.addColorStop(0.42, 'rgba(56, 189, 248, 0.24)');
    riftAura.addColorStop(1, 'rgba(3, 8, 28, 0)');
    ctx.fillStyle = riftAura;
    ctx.beginPath();
    ctx.ellipse(vx, vy, 235 * pulse, 178 * pulse, 0, 0, Math.PI * 2);
    ctx.fill();

    // Lengan pusaran arus air samudera berputar menuju inti lubang
    ctx.save();
    ctx.translate(vx, vy);
    ctx.scale(1.32, 0.94);
    for (let arm = 0; arm < 4; arm++) {
      const baseAngle = now * 0.00085 + (arm * Math.PI) / 2;
      ctx.strokeStyle = arm % 2 === 0 ? 'rgba(56, 189, 248, 0.48)' : 'rgba(168, 85, 247, 0.46)';
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let step = 0; step <= 18; step++) {
        const t = step / 18;
        const ang = baseAngle + t * Math.PI * 1.45;
        const rad = 148 * (1 - t * 0.72);
        const sx = Math.cos(ang) * rad;
        const sy = Math.sin(ang) * rad;
        if (step === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
    }

    // Cincin retakan energi dimensi berputar berlawanan arah
    ctx.save();
    ctx.rotate(now * 0.00055);
    ctx.strokeStyle = 'rgba(192, 132, 252, 0.62)';
    ctx.lineWidth = 2.8;
    ctx.setLineDash([20, 12]);
    ctx.beginPath();
    ctx.arc(0, 0, 122, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.rotate(-now * 0.0009);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.72)';
    ctx.lineWidth = 2.4;
    ctx.setLineDash([12, 10]);
    ctx.beginPath();
    ctx.arc(0, 0, 86, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    ctx.restore();

    // Partikel energi ungu-sian terhisap masuk ke dalam palung dimensi
    for (let d = 0; d < 18; d++) {
      const life = (now * 0.00038 + d / 18) % 1;
      const ang = d * 1.9 + life * 4.2 + now * 0.0004;
      const rad = (1 - life) * 185 + 16;
      const dx = vx + Math.cos(ang) * rad;
      const dy = vy + Math.sin(ang) * rad * 0.72;
      const alpha = Math.sin(life * Math.PI) * 0.88;
      ctx.fillStyle =
        d % 3 === 0
          ? `rgba(224, 242, 254, ${alpha.toFixed(2)})`
          : d % 2 === 0
          ? `rgba(192, 132, 252, ${alpha.toFixed(2)})`
          : `rgba(56, 189, 248, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(dx, dy, 2.2 + (1 - life) * 2.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Riak laut di sekitar kapal dermaga selatan Area 3B & lingkaran pendar boarding
    const ship3B = SHIP_DOCKS.area_3b;
    if (ship3B) {
      const dockPulse = 0.55 + 0.45 * Math.sin(now * 0.0045);
      ctx.strokeStyle = `rgba(250, 204, 21, ${(0.55 + dockPulse * 0.35).toFixed(2)})`;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(ship3B.boardX, ship3B.boardY, 24 + dockPulse * 4, 13 + dockPulse * 2, 0, 0, Math.PI * 2);
      ctx.stroke();

      for (let w = 0; w < 3; w++) {
        const wy = ship3B.shipY + ship3B.shipH - 6 + w * 9;
        const wxShift = Math.sin(now * 0.003 + w * 1.4) * 8;
        ctx.strokeStyle = `rgba(186, 230, 253, ${(0.34 - w * 0.08).toFixed(2)})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(ship3B.shipX + 20 + wxShift, wy);
        ctx.lineTo(ship3B.shipX + ship3B.shipW - 22 + wxShift, wy);
        ctx.stroke();
      }
    }
  }

  // 4B. Detail Khusus Area 3C (Pulau Menara Samudera): Kilau Ombak Mengelilingi Pulau & Dermaga Barat
  if (areaId === 'area_3c') {
    const islandWaves = [
      { x: 135, y: 260 },
      { x: 165, y: 690 },
      { x: 145, y: 1710 },
      { x: 175, y: 2290 },
      { x: 2220, y: 310 },
      { x: 2255, y: 880 },
      { x: 2210, y: 1490 },
      { x: 2245, y: 2150 },
      { x: 640, y: 112 },
      { x: 1200, y: 98 },
      { x: 1760, y: 118 },
      { x: 660, y: 2585 },
      { x: 1210, y: 2595 },
      { x: 1790, y: 2575 },
    ];
    for (let i = 0; i < islandWaves.length; i++) {
      const sp = islandWaves[i];
      const waveOffset = Math.sin(now * 0.0022 + i * 1.15) * 16;
      const alpha = 0.24 + 0.24 * Math.sin(now * 0.0034 + i * 1.5);
      ctx.strokeStyle = `rgba(186, 230, 253, ${alpha.toFixed(2)})`;
      ctx.lineWidth = 2.8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sp.x + waveOffset - 22, sp.y);
      ctx.quadraticCurveTo(sp.x + waveOffset, sp.y - 6, sp.x + waveOffset + 22, sp.y);
      ctx.stroke();
    }

    const ship3C = SHIP_DOCKS.area_3c;
    if (ship3C) {
      const dockPulse = 0.55 + 0.45 * Math.sin(now * 0.0045);
      ctx.strokeStyle = `rgba(250, 204, 21, ${(0.55 + dockPulse * 0.35).toFixed(2)})`;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(ship3C.boardX, ship3C.boardY, 24 + dockPulse * 4, 13 + dockPulse * 2, 0, 0, Math.PI * 2);
      ctx.stroke();

      for (let w = 0; w < 3; w++) {
        const wy = ship3C.shipY + ship3C.shipH - 6 + w * 9;
        const wxShift = Math.sin(now * 0.003 + w * 1.4) * 8;
        ctx.strokeStyle = `rgba(186, 230, 253, ${(0.34 - w * 0.08).toFixed(2)})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(ship3C.shipX + 18 + wxShift, wy);
        ctx.lineTo(ship3C.shipX + ship3C.shipW - 18 + wxShift, wy);
        ctx.stroke();
      }
    }
  }

  // 4C. Detail Khusus Area 3D (Tanjung Bukit & Samudera): Ombak Laut Lepas 3/4 Area & Pendar Terowongan Bawah Laut
  if (areaId === 'area_3d') {
    const seaWaves = [
      { x: 240, y: 220 },
      { x: 760, y: 310 },
      { x: 420, y: 740 },
      { x: 890, y: 890 },
      { x: 310, y: 1240 },
      { x: 820, y: 1480 },
      { x: 460, y: 1840 },
      { x: 1290, y: 1710 },
      { x: 1960, y: 1580 },
      { x: 960, y: 2180 },
      { x: 1820, y: 2260 },
      { x: 2140, y: 1920 },
    ];
    for (let i = 0; i < seaWaves.length; i++) {
      const sw = seaWaves[i];
      const waveOffset = Math.sin(now * 0.002 + i * 1.1) * 18;
      const alpha = 0.22 + 0.22 * Math.sin(now * 0.0032 + i * 1.4);
      ctx.strokeStyle = `rgba(186, 230, 253, ${alpha.toFixed(2)})`;
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sw.x + waveOffset - 24, sw.y);
      ctx.quadraticCurveTo(sw.x + waveOffset, sw.y - 7, sw.x + waveOffset + 24, sw.y);
      ctx.stroke();
    }

    // Lingkaran penanda masuk Terowongan Bawah Laut di ujung tanjung
    const tunPulse = 0.55 + 0.45 * Math.sin(now * 0.004);
    ctx.strokeStyle = `rgba(34, 211, 238, ${(0.45 + tunPulse * 0.35).toFixed(2)})`;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.ellipse(1470, 1195, 34 + tunPulse * 6, 18 + tunPulse * 3, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // 4D. Detail Khusus Scene Terpisah Dunia Bawah Laut: Berkas Cahaya Permukaan, Kaustik & Gelembung Naik
  if (areaId === 'area_underwater') {
    // Berkas cahaya matahari menembus permukaan air dari atas
    for (let r = 0; r < 6; r++) {
      const baseX = 220 + r * 390 + Math.sin(now * 0.0005 + r) * 32;
      const rayGrad = ctx.createLinearGradient(baseX, 0, baseX + 160, 1080);
      rayGrad.addColorStop(0, 'rgba(125, 211, 252, 0.16)');
      rayGrad.addColorStop(0.6, 'rgba(56, 189, 248, 0.06)');
      rayGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = rayGrad;
      ctx.beginPath();
      ctx.moveTo(baseX - 45, 0);
      ctx.lineTo(baseX + 75, 0);
      ctx.lineTo(baseX + 260, 1120);
      ctx.lineTo(baseX + 60, 1120);
      ctx.closePath();
      ctx.fill();
    }

    // Denyut aura biru-pirus di pusat plaza reruntuhan kuno
    const sanctumPulse = 0.8 + 0.2 * Math.sin(now * 0.0025);
    const sanctumAura = ctx.createRadialGradient(1200, 675, 16, 1200, 675, 210 * sanctumPulse);
    sanctumAura.addColorStop(0, 'rgba(45, 212, 191, 0.22)');
    sanctumAura.addColorStop(0.55, 'rgba(56, 189, 248, 0.11)');
    sanctumAura.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = sanctumAura;
    ctx.beginPath();
    ctx.arc(1200, 675, 210 * sanctumPulse, 0, Math.PI * 2);
    ctx.fill();

    // Gelembung udara naik di beberapa titik terumbu & terowongan kembali
    for (let b = 0; b < 24; b++) {
      const life = (now * 0.00022 + b / 24) % 1;
      const anchorX = 140 + ((b * 173) % (WORLD_WIDTH - 260));
      const baseY = 260 + ((b * 197) % (WORLD_HEIGHT - 320));
      const bx = anchorX + Math.sin(life * 7 + b * 1.3) * 14;
      const by = baseY - life * 165;
      const alpha = Math.sin(life * Math.PI) * 0.62;
      const radius = 2.6 + (b % 3) * 1.4;
      ctx.strokeStyle = `rgba(186, 230, 253, ${alpha.toFixed(2)})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(bx, by, radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = `rgba(224, 242, 254, ${(alpha * 0.35).toFixed(2)})`;
      ctx.fill();
    }
  }

  // 5. Detail Khusus Area 4C (Markas Tim Rocket): Denyut Emblem Merah Stadion & Sorot Lampu Menara
  if (areaId === 'area_4c') {
    const cx = 1200;
    const cy = 660;
    const pulse = 0.85 + 0.15 * Math.sin(now * 0.0028);
    const aura = ctx.createRadialGradient(cx, cy, 24, cx, cy, (nightMode ? 240 : 165) * pulse);
    aura.addColorStop(0, nightMode ? 'rgba(239, 68, 68, 0.24)' : 'rgba(239, 68, 68, 0.12)');
    aura.addColorStop(1, 'rgba(239, 68, 68, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(cx, cy, (nightMode ? 240 : 165) * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Sorotan lampu halus dari 4 menara stadion ke tengah arena
    const towerCorners = [
      { tx: 934, ty: 495 },
      { tx: 1466, ty: 495 },
      { tx: 934, ty: 823 },
      { tx: 1466, ty: 823 },
    ];
    ctx.save();
    for (let i = 0; i < towerCorners.length; i++) {
      const tc = towerCorners[i];
      const sway = Math.sin(now * 0.0012 + i * 1.57) * 42;
      const targetX = cx + sway;
      const targetY = cy + Math.cos(now * 0.001 + i) * 24;
      const grad = ctx.createLinearGradient(tc.tx, tc.ty, targetX, targetY);
      grad.addColorStop(0, nightMode ? 'rgba(254, 240, 138, 0.22)' : 'rgba(248, 250, 252, 0.10)');
      grad.addColorStop(1, 'rgba(254, 240, 138, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(tc.tx, tc.ty);
      ctx.lineTo(targetX - 42, targetY - 26);
      ctx.lineTo(targetX + 42, targetY + 26);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  ctx.restore();
}

function drawWarmLanterns(
  ctx: CanvasRenderingContext2D,
  lamps: Array<{ x: number; y: number }>,
  nightMode: boolean,
  now: number
) {
  for (let i = 0; i < lamps.length; i++) {
    const l = lamps[i];
    // Tiang lentera
    ctx.fillStyle = '#4A3728';
    ctx.fillRect(l.x - 4, l.y - 38, 8, 38);
    ctx.fillStyle = nightMode ? '#FEF08A' : '#FDE68A';
    ctx.beginPath();
    ctx.arc(l.x, l.y - 42, 7, 0, Math.PI * 2);
    ctx.fill();

    if (nightMode) {
      const flicker = Math.max(6, 58 + Math.sin(now * 0.006 + i) * 7);
      const glow = ctx.createRadialGradient(l.x, l.y - 42, 5, l.x, l.y - 42, flicker);
      glow.addColorStop(0, 'rgba(253, 224, 71, 0.52)');
      glow.addColorStop(1, 'rgba(253, 224, 71, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(l.x, l.y - 42, flicker, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawEstateBanner(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  topY: number,
  label: string,
  isSelf: boolean
) {
  ctx.save();
  ctx.font = '700 13px "Plus Jakarta Sans", "DM Sans", sans-serif';
  const textW = ctx.measureText(label).width;
  const padX = 10;
  const bw = textW + padX * 2;
  const bh = 22;
  const bx = centerX - bw / 2;
  const by = topY - bh - 6;

  ctx.fillStyle = isSelf ? 'rgba(47, 133, 90, 0.92)' : 'rgba(74, 55, 40, 0.92)';
  roundRect(ctx, bx, by, bw, bh, 6);
  ctx.fill();

  ctx.strokeStyle = isSelf ? '#FDE68A' : '#D9CCB4';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  ctx.fillStyle = '#FFFDF8';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, centerX, by + bh / 2 + 0.5);
  ctx.restore();
}

function drawGardenPlots(
  ctx: CanvasRenderingContext2D,
  plots: GardenPlot[],
  now: number,
  seasonIndex: number,
  originX = GARDEN_ORIGIN.x,
  originY = GARDEN_ORIGIN.y,
  label?: string,
  isSelf = true
) {
  const totalW =
    GARDEN_ORIGIN.cols * GARDEN_ORIGIN.cellW + (GARDEN_ORIGIN.cols - 1) * GARDEN_ORIGIN.gap + 20;
  const totalH =
    GARDEN_ORIGIN.rows * GARDEN_ORIGIN.cellH + (GARDEN_ORIGIN.rows - 1) * GARDEN_ORIGIN.gap + 20;

  ctx.save();
  // Pagar kayu area kebun 25 petak (5×5) bingkai 4 sisi sama rata
  ctx.fillStyle = isSelf ? 'rgba(92, 64, 40, 0.92)' : 'rgba(110, 72, 38, 0.92)';
  roundRect(ctx, originX - 10, originY - 10, totalW, totalH, 9);
  ctx.fill();

  ctx.fillStyle = isSelf ? '#E8D8B9' : '#EFE2C8';
  roundRect(ctx, originX - 7, originY - 7, totalW - 6, totalH - 6, 7);
  ctx.fill();

  for (let i = 0; i < GARDEN_PLOT_COUNT; i++) {
    const plot = plots[i];
    const col = i % GARDEN_ORIGIN.cols;
    const row = Math.floor(i / GARDEN_ORIGIN.cols);
    const r = {
      x: originX + col * (GARDEN_ORIGIN.cellW + GARDEN_ORIGIN.gap),
      y: originY + row * (GARDEN_ORIGIN.cellH + GARDEN_ORIGIN.gap),
      w: GARDEN_ORIGIN.cellW,
      h: GARDEN_ORIGIN.cellH,
    };

    // Tanah kering vs disiram
    ctx.fillStyle = plot?.watered ? '#6B4423' : '#9C6B3F';
    roundRect(ctx, r.x, r.y, r.w, r.h, 4);
    ctx.fill();

    ctx.strokeStyle = plot?.readyToHarvest ? '#2F855A' : '#5B3A1E';
    ctx.lineWidth = plot?.readyToHarvest ? 1.8 : 1;
    ctx.stroke();

    // Garis alur tanah proporsional ukuran 0.5×
    ctx.strokeStyle = 'rgba(42, 24, 10, 0.28)';
    ctx.lineWidth = 0.9;
    for (let g = 8; g < r.h - 4; g += 7) {
      ctx.beginPath();
      ctx.moveTo(r.x + 4, r.y + g);
      ctx.lineTo(r.x + r.w - 4, r.y + g);
      ctx.stroke();
    }

    if (plot?.berryId) {
      const berry = BERRY_MAP[plot.berryId];
      const cx = r.x + r.w / 2;
      const cy = r.y + r.h / 2 - 2.5;

      if (plot.readyToHarvest) {
        const bounce = Math.sin(now * 0.005 + i) * 1.2;
        ctx.fillStyle = '#2F855A';
        ctx.beginPath();
        ctx.arc(cx, cy + bounce, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#38A169';
        ctx.beginPath();
        ctx.arc(cx - 3, cy - 1.5 + bounce, 4.2, 0, Math.PI * 2);
        ctx.arc(cx + 3, cy - 1.2 + bounce, 4.2, 0, Math.PI * 2);
        ctx.fill();

        // 3 Buah Berry berkilau
        [
          { dx: -2.8, dy: 0.8, useDual: false },
          { dx: 2.8, dy: 1.1, useDual: true },
          { dx: 0, dy: -2.8, useDual: false },
        ].forEach((bOff) => {
          ctx.fillStyle =
            bOff.useDual && berry?.dualColor ? berry.dualColor : berry?.color || '#D94E41';
          ctx.beginPath();
          ctx.arc(cx + bOff.dx, cy + bOff.dy + bounce, 2.1, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.5)';
          ctx.beginPath();
          ctx.arc(cx + bOff.dx - 0.6, cy + bOff.dy + bounce - 0.6, 0.65, 0, Math.PI * 2);
          ctx.fill();
        });


      } else if (plot.progress >= 45) {
        ctx.fillStyle = '#38A169';
        ctx.beginPath();
        ctx.arc(cx, cy + 0.5, 6, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = '#68D391';
        ctx.beginPath();
        ctx.ellipse(cx - 3, cy + 0.5, 3.2, 2.0, -0.4, 0, Math.PI * 2);
        ctx.ellipse(cx + 3, cy + 0.5, 3.2, 2.0, 0.4, 0, Math.PI * 2);
        ctx.fill();
      }

      // Indikator butuh air
      if (!plot.watered && !plot.readyToHarvest) {
        ctx.fillStyle = '#60A5FA';
        ctx.beginPath();
        ctx.arc(r.x + r.w - 5, r.y + 5, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Petak kosong bersih tanpa keterangan angka
    }

    // Nuansa musim salju di tepi petak kebun
    if (seasonIndex === 3) {
      ctx.fillStyle = 'rgba(240, 249, 255, 0.5)';
      roundRect(ctx, r.x, r.y, r.w, 4, 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(224, 242, 254, 0.28)';
      roundRect(ctx, r.x, r.y, 3, r.h, 2);
      ctx.fill();
    }
  }
  ctx.restore();
  if (label) {
    drawEstateBanner(ctx, originX - 10 + totalW / 2, originY - 10, label, isSelf);
  }
}

function drawRentedGardenPlots(
  ctx: CanvasRenderingContext2D,
  plots: GardenPlot[],
  isRented: boolean,
  now: number,
  seasonIndex: number,
  bounds: Area2EFarmBounds
) {
  ctx.save();

  for (let i = 0; i < plots.length; i++) {
    const plot = plots[i];
    const r = getArea2EFarmPlotRect(i, bounds);

    ctx.fillStyle = !isRented
      ? '#8A6748'
      : plot?.watered
        ? '#6B4423'
        : '#9C6B3F';
    roundRect(ctx, r.x, r.y, r.w, r.h, 4);
    ctx.fill();

    ctx.strokeStyle = !isRented
      ? '#5B4028'
      : plot?.readyToHarvest
        ? '#2F855A'
        : '#5B3A1E';
    ctx.lineWidth = plot?.readyToHarvest && isRented ? 1.8 : 1;
    ctx.stroke();

    ctx.strokeStyle = 'rgba(42, 24, 10, 0.28)';
    ctx.lineWidth = 0.9;
    for (let g = 8; g < r.h - 4; g += 7) {
      ctx.beginPath();
      ctx.moveTo(r.x + 4, r.y + g);
      ctx.lineTo(r.x + r.w - 4, r.y + g);
      ctx.stroke();
    }

    if (plot?.berryId) {
      const berry = BERRY_MAP[plot.berryId];
      const cx = r.x + r.w / 2;
      const cy = r.y + r.h / 2 - 2.5;
      ctx.save();
      if (!isRented && !plot.readyToHarvest) {
        ctx.globalAlpha = 0.72;
      }

      if (plot.readyToHarvest) {
        const bounce = Math.sin(now * 0.005 + i) * 1.2;
        ctx.fillStyle = '#2F855A';
        ctx.beginPath();
        ctx.arc(cx, cy + bounce, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#38A169';
        ctx.beginPath();
        ctx.arc(cx - 3, cy - 1.5 + bounce, 4.2, 0, Math.PI * 2);
        ctx.arc(cx + 3, cy - 1.2 + bounce, 4.2, 0, Math.PI * 2);
        ctx.fill();

        [
          { dx: -2.8, dy: 0.8, useDual: false },
          { dx: 2.8, dy: 1.1, useDual: true },
          { dx: 0, dy: -2.8, useDual: false },
        ].forEach((bOff) => {
          ctx.fillStyle =
            bOff.useDual && berry?.dualColor ? berry.dualColor : berry?.color || '#D94E41';
          ctx.beginPath();
          ctx.arc(cx + bOff.dx, cy + bOff.dy + bounce, 2.1, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.5)';
          ctx.beginPath();
          ctx.arc(cx + bOff.dx - 0.6, cy + bOff.dy + bounce - 0.6, 0.65, 0, Math.PI * 2);
          ctx.fill();
        });
      } else if (plot.progress >= 45) {
        ctx.fillStyle = '#38A169';
        ctx.beginPath();
        ctx.arc(cx, cy + 0.5, 6, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = '#68D391';
        ctx.beginPath();
        ctx.ellipse(cx - 3, cy + 0.5, 3.2, 2.0, -0.4, 0, Math.PI * 2);
        ctx.ellipse(cx + 3, cy + 0.5, 3.2, 2.0, 0.4, 0, Math.PI * 2);
        ctx.fill();
      }

      if (isRented && !plot.watered && !plot.readyToHarvest) {
        ctx.fillStyle = '#60A5FA';
        ctx.beginPath();
        ctx.arc(r.x + r.w - 5, r.y + 5, 2.8, 0, Math.PI * 2);
        ctx.fill();
      } else if (!isRented && !plot.readyToHarvest) {
        ctx.fillStyle = '#F59E0B';
        ctx.beginPath();
        ctx.arc(r.x + r.w - 5, r.y + 5, 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    } else if (!isRented) {
      // Lapisan tipis terkunci pada petak kosong sebelum disewa
      ctx.fillStyle = 'rgba(43, 33, 24, 0.18)';
      roundRect(ctx, r.x + 1, r.y + 1, r.w - 2, r.h - 2, 3);
      ctx.fill();
    }

    if (seasonIndex === 3) {
      ctx.fillStyle = 'rgba(240, 249, 255, 0.5)';
      roundRect(ctx, r.x, r.y, r.w, 4, 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(224, 242, 254, 0.28)';
      roundRect(ctx, r.x, r.y, 3, r.h, 2);
      ctx.fill();
    }
  }

  ctx.restore();
}
function drawForageBush(
  ctx: CanvasRenderingContext2D,
  node: ForageNodeDef,
  remCooldown: number,
  now: number,
  seasonIndex: number
) {
  const ready = remCooldown <= 0;
  const berry = BERRY_MAP[node.berryId];
  const berryColor = berry?.color || '#D94E41';
  const leafDark = seasonIndex === 3 ? '#3B7A6C' : seasonIndex === 2 ? '#9A5B25' : '#276749';
  const leafMid = seasonIndex === 3 ? '#5AA392' : seasonIndex === 2 ? '#C0712B' : '#2F855A';
  const leafBright = seasonIndex === 3 ? '#7EC4B4' : seasonIndex === 2 ? '#D98A3A' : '#48BB78';

  ctx.save();
  // Bayangan semak
  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.beginPath();
  ctx.ellipse(node.x, node.y + 12, ready ? 21 : 15, ready ? 8 : 6, 0, 0, Math.PI * 2);
  ctx.fill();

  const scale = ready ? 1 : 0.72;
  const bob = ready ? Math.sin(now * 0.0045 + node.x * 0.03) * 1.6 : 0;

  ctx.translate(node.x, node.y + bob);
  ctx.scale(scale, scale);

  // Rumpun semak hijau/musiman
  ctx.fillStyle = leafDark;
  ctx.beginPath();
  ctx.arc(0, 0, 17, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = leafMid;
  ctx.beginPath();
  ctx.arc(-9, -3, 11, 0, Math.PI * 2);
  ctx.arc(9, -2, 11, 0, Math.PI * 2);
  ctx.arc(0, -8, 12, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = leafBright;
  ctx.beginPath();
  ctx.arc(-4, -9, 6.5, 0, Math.PI * 2);
  ctx.arc(5, -7, 6, 0, Math.PI * 2);
  ctx.fill();

  if (seasonIndex === 3) {
    // Aksen salju tipis menempel di pucuk semak
    ctx.fillStyle = 'rgba(248, 250, 252, 0.85)';
    ctx.beginPath();
    ctx.ellipse(-3, -13, 6.5, 2.8, -0.18, 0, Math.PI * 2);
    ctx.ellipse(6, -10.5, 5.2, 2.4, 0.2, 0, Math.PI * 2);
    ctx.fill();
  }

  if (ready) {
    // 3 Buah Berry liar matang
    const offsets = [
      { dx: -7, dy: 1 },
      { dx: 7, dy: 2 },
      { dx: 0, dy: -7 },
    ];
    for (const off of offsets) {
      ctx.fillStyle = berryColor;
      ctx.beginPath();
      ctx.arc(off.dx, off.dy, 4.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.beginPath();
      ctx.arc(off.dx - 1.4, off.dy - 1.4, 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }



  ctx.restore();
}

function drawPortals(ctx: CanvasRenderingContext2D, portals: PortalDef[], now: number) {
  for (const p of portals) {
    const pulse = Math.sin(now * 0.004) * 7;
    const portalRadius = Math.max(8, p.radius + pulse);
    const bounce = Math.sin(now * 0.006) * 5;
    const { angle } = getDirectionArrowInfo(p.directionHint);

    ctx.save();
    // Pendaran cahaya portal (skala area 2×)
    const grad = ctx.createRadialGradient(p.x, p.y, 6, p.x, p.y, portalRadius);
    grad.addColorStop(0, 'rgba(255, 250, 220, 0.92)');
    grad.addColorStop(0.55, 'rgba(56, 189, 248, 0.52)');
    grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(p.x, p.y, portalRadius, 0, Math.PI * 2);
    ctx.fill();

    // Cincin portal tipis
    ctx.strokeStyle = 'rgba(253, 230, 138, 0.85)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(p.x, p.y, Math.max(1, p.radius * 0.74), 0, Math.PI * 2);
    ctx.stroke();

    // Anak panah besar berdenyut ke arah area tujuan
    ctx.save();
    ctx.translate(p.x + Math.cos(angle) * bounce, p.y + Math.sin(angle) * bounce);
    ctx.rotate(angle);
    ctx.scale(1.45, 1.45);
    ctx.fillStyle = '#FACC15';
    ctx.strokeStyle = '#4A3728';
    ctx.lineWidth = 2.4;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(20, 0);
    ctx.lineTo(1, -15);
    ctx.lineTo(1, -6.5);
    ctx.lineTo(-18, -6.5);
    ctx.lineTo(-18, 6.5);
    ctx.lineTo(1, 6.5);
    ctx.lineTo(1, 15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }
}

function drawBuilding(
  ctx: CanvasRenderingContext2D,
  b: BuildingPlacement,
  nightGlow: boolean,
  bannerLabel?: string,
  isSelf = true
) {
  ctx.save();
  // Bayangan kontak bangunan proporsional
  ctx.fillStyle = 'rgba(20, 28, 18, 0.28)';
  ctx.beginPath();
  ctx.ellipse(b.x + b.width / 2, b.y + b.height - 10, b.width * 0.46, 26, 0, 0, Math.PI * 2);
  ctx.fill();

  const img = getTilesetBuildingCanvas(b.id);
  if (img) {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img, b.x, b.y, b.width, b.height);
  } else {
    ctx.fillStyle = '#D97706';
    roundRect(ctx, b.x, b.y, b.width, b.height, 24);
    ctx.fill();
  }

  // Lampu pintu hangat saat senja/malam
  if (nightGlow) {
    const glow = ctx.createRadialGradient(b.doorX, b.doorY - 22, 8, b.doorX, b.doorY - 22, 96);
    glow.addColorStop(0, 'rgba(253, 224, 71, 0.45)');
    glow.addColorStop(1, 'rgba(253, 224, 71, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(b.doorX, b.doorY - 22, 96, 0, Math.PI * 2);
    ctx.fill();
  }

  // Keset pintu
  ctx.fillStyle = isSelf ? 'rgba(217, 78, 65, 0.88)' : 'rgba(180, 83, 9, 0.88)';
  roundRect(ctx, b.doorX - 30, b.doorY - 6, 60, 16, 6);
  ctx.fill();
  ctx.restore();

  if (bannerLabel) {
    drawEstateBanner(ctx, b.x + b.width / 2, b.y, bannerLabel, isSelf);
  }
}

function drawWildPokemon(
  ctx: CanvasRenderingContext2D,
  patrol: PatrolRuntime,
  now: number
) {
  const bob = Math.sin(now * 0.006 + patrol.wanderPhase) * 3.5;
  const textY = patrol.y + bob;

  ctx.save();
  ctx.font = '800 17px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.miterLimit = 2;

  // Teks polos "MONSTER !" ber-outline tebal tanpa kotak latar maupun info nama/level
  ctx.strokeStyle = '#2B1D12';
  ctx.lineWidth = 5;
  ctx.strokeText('MONSTER !', patrol.x, textY);

  ctx.fillStyle = '#FEF08A';
  ctx.fillText('MONSTER !', patrol.x, textY);
  ctx.restore();
}

function resolveWorldPokemonSprite(speciesId: string): { spritePath: string; spriteSize: number } {
  const regular = POKEMON_SPECIES[speciesId];
  if (regular) {
    return { spritePath: regular.spritePath, spriteSize: regular.spriteSize * getPokemonDisplayScale(speciesId) };
  }
  const fusion = FUSION_FORMS[speciesId as FusionFormId];
  if (fusion) {
    return { spritePath: fusion.spritePath, spriteSize: 72 * getPokemonDisplayScale(speciesId) };
  }
  return {
    spritePath: POKEMON_SPECIES.pikachu.spritePath,
    spriteSize: POKEMON_SPECIES.pikachu.spriteSize,
  };
}

function drawWorkerPokemon(
  ctx: CanvasRenderingContext2D,
  speciesId: string,
  x: number,
  y: number,
  now: number
) {
  const { spritePath, spriteSize: size } = resolveWorldPokemonSprite(speciesId);
  const bob = Math.sin(now * 0.008) * 3;
  ctx.save();
  ctx.fillStyle = 'rgba(47, 133, 90, 0.25)';
  ctx.beginPath();
  ctx.ellipse(x, y + 8, Math.max(22, size * 0.32), Math.max(9, size * 0.12), 0, 0, Math.PI * 2);
  ctx.fill();

  const img = getCachedAsset(spritePath, true);
  if (img) {
    ctx.drawImage(img, x - size / 2, y + 12 - size + bob, size, size);
  }
  ctx.font = '700 13px "DM Sans", sans-serif';
  ctx.textAlign = 'center';
  const lbl = `Pekerja Kebun`;
  const lw = ctx.measureText(lbl).width + 16;
  ctx.fillStyle = 'rgba(47, 133, 90, 0.92)';
  roundRect(ctx, x - lw / 2, y + 16, lw, 22, 6);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(lbl, x, y + 16 + 15);
  ctx.restore();
}

function drawGuardPokemon(
  ctx: CanvasRenderingContext2D,
  speciesId: string,
  level: number,
  x: number,
  y: number,
  fainted: boolean,
  now: number
) {
  const { spritePath, spriteSize: size } = resolveWorldPokemonSprite(speciesId);
  const bob = fainted ? 0 : Math.sin(now * 0.006 + x * 0.02) * 2.5;
  ctx.save();
  ctx.fillStyle = fainted ? 'rgba(100, 116, 139, 0.28)' : 'rgba(217, 78, 65, 0.28)';
  ctx.beginPath();
  ctx.ellipse(x, y + 8, Math.max(22, size * 0.32), Math.max(9, size * 0.12), 0, 0, Math.PI * 2);
  ctx.fill();

  const img = getCachedAsset(spritePath, true);
  if (img) {
    if (fainted) {
      ctx.globalAlpha = 0.45;
      ctx.filter = 'grayscale(100%)';
    }
    ctx.drawImage(img, x - size / 2, y + 12 - size + bob, size, size);
    ctx.filter = 'none';
    ctx.globalAlpha = 1;
  }
  ctx.font = '700 12px "DM Sans", sans-serif';
  ctx.textAlign = 'center';
  const lbl = fainted ? `Penjaga Lv.${level} (Pingsan)` : `Penjaga Lv.${level}`;
  const lw = ctx.measureText(lbl).width + 14;
  ctx.fillStyle = fainted ? 'rgba(100, 116, 139, 0.92)' : 'rgba(217, 78, 65, 0.94)';
  roundRect(ctx, x - lw / 2, y + 16, lw, 22, 6);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(lbl, x, y + 16 + 15);
  ctx.restore();
}

function drawRiggedTrainerPose(
  ctx: CanvasRenderingContext2D,
  characterId: TrainerCharacterId,
  facing: 'down' | 'up' | 'left' | 'right',
  isMoving: boolean,
  walkTimer: number,
  targetWidth: number,
  targetHeight: number
) {
  const sprites = getCachedTrainerSprites(characterId);
  const frame = sprites ? sprites[facing] : null;
  const rigs = getCachedTrainerRigs(characterId);
  const rig = rigs ? rigs[facing] : null;

  if (!isMoving || !rig) {
    if (frame && frame.width > 0 && frame.height > 0) {
      ctx.drawImage(frame, -targetWidth / 2, -targetHeight, targetWidth, targetHeight);
    } else {
      ctx.fillStyle = '#2563EB';
      roundRect(ctx, -15, -51, 30, 33, 6);
      ctx.fill();
      ctx.fillStyle = '#FDE68A';
      roundRect(ctx, -12, -72, 24, 22, 7);
      ctx.fill();
      ctx.fillStyle = '#DC2626';
      roundRect(ctx, -13, -81, 26, 13, 6);
      ctx.fill();
    }
    return;
  }

  const sx = targetWidth / rig.fullW;
  const sy = targetHeight / rig.fullH;
  const stride = Math.sin(walkTimer);

  ctx.save();
  ctx.translate(-targetWidth / 2, -targetHeight);

  if (rig.kind === 'front_back') {
    const liftL = Math.max(0, stride);
    const liftR = Math.max(0, -stride);
    const hipY = rig.hipY * sy;
    const armTopY = rig.armTopY * sy;

    const drawLeg = (
      legCanvas: HTMLCanvasElement,
      offsetX: number,
      lift: number,
      rot: number
    ) => {
      const lw = legCanvas.width * sx;
      const lh = legCanvas.height * sy;
      const px = offsetX + lw * 0.5;
      ctx.save();
      ctx.translate(px, hipY - lift * 5.2);
      ctx.rotate(rot);
      ctx.scale(1 + lift * 0.05, 1 - lift * 0.14);
      ctx.drawImage(legCanvas, -lw * 0.5, 0, lw, lh);
      ctx.restore();
    };

    if (liftL >= liftR) {
      drawLeg(rig.rightLeg, rig.midX * sx, liftR, -stride * 0.075);
      drawLeg(rig.leftLeg, 0, liftL, stride * 0.075);
    } else {
      drawLeg(rig.leftLeg, 0, liftL, stride * 0.075);
      drawLeg(rig.rightLeg, rig.midX * sx, liftR, -stride * 0.075);
    }

    // Torso, Kepala & Ransel
    ctx.drawImage(
      rig.torso,
      0,
      0,
      rig.torso.width * sx,
      rig.torso.height * sy
    );

    // Ayunan Lengan Kiri & Kanan (berlawanan dengan langkah kaki)
    const lArmW = rig.leftArm.width * sx;
    const lArmH = rig.leftArm.height * sy;
    ctx.save();
    ctx.translate(lArmW * 0.65, armTopY + 2 * sy);
    ctx.rotate(stride * 0.28);
    ctx.scale(1, 1 - liftL * 0.05);
    ctx.drawImage(rig.leftArm, -lArmW * 0.65, -2 * sy, lArmW, lArmH);
    ctx.restore();

    const rArmW = rig.rightArm.width * sx;
    const rArmH = rig.rightArm.height * sy;
    const rPivotX = rig.armRMinX * sx + rArmW * 0.35;
    ctx.save();
    ctx.translate(rPivotX, armTopY + 2 * sy);
    ctx.rotate(-stride * 0.28);
    ctx.scale(1, 1 - liftR * 0.05);
    ctx.drawImage(rig.rightArm, -rArmW * 0.35, -2 * sy, rArmW, rArmH);
    ctx.restore();
  } else {
    const dir = facing === 'right' ? 1 : -1;
    const hipX = rig.hipX * sx;
    const hipY = rig.hipY * sy;
    const shoulderX = rig.shoulderX * sx;
    const shoulderY = rig.shoulderY * sy;

    const nearLegAngle = stride * 0.36;
    const farLegAngle = -stride * 0.36;
    const nearArmAngle = -stride * 0.32;
    const farArmAngle = stride * 0.28;

    const armW = rig.nearArm.width * sx;
    const armH = rig.nearArm.height * sy;
    const armOffsetX = rig.armMinX * sx - shoulderX;
    const armOffsetY = rig.armTopY * sy - shoulderY;

    const legW = rig.nearLeg.width * sx;
    const legH = rig.nearLeg.height * sy;

    // Sedikit condong ke depan sesuai arah lari
    ctx.translate(targetWidth * 0.5, targetHeight * 0.5);
    ctx.rotate(dir * 0.045);
    ctx.translate(-targetWidth * 0.5, -targetHeight * 0.5);

    // 1. Lengan belakang (far arm)
    ctx.save();
    ctx.translate(shoulderX, shoulderY);
    ctx.rotate(farArmAngle);
    ctx.drawImage(rig.farArm, armOffsetX, armOffsetY, armW, armH);
    ctx.restore();

    // 2. Kaki belakang (far leg)
    ctx.save();
    ctx.translate(hipX, hipY - Math.max(0, -stride * dir) * 2.4);
    ctx.rotate(farLegAngle);
    ctx.drawImage(rig.farLeg, -hipX, 0, legW, legH);
    ctx.restore();

    // 3. Kaki depan (near leg)
    ctx.save();
    ctx.translate(hipX, hipY - Math.max(0, stride * dir) * 2.4);
    ctx.rotate(nearLegAngle);
    ctx.drawImage(rig.nearLeg, -hipX, 0, legW, legH);
    ctx.restore();

    // 4. Torso, Kepala & Ransel
    ctx.drawImage(
      rig.torso,
      0,
      0,
      rig.torso.width * sx,
      rig.torso.height * sy
    );

    // 5. Lengan depan (near arm)
    ctx.save();
    ctx.translate(shoulderX, shoulderY);
    ctx.rotate(nearArmAngle);
    ctx.drawImage(rig.nearArm, armOffsetX, armOffsetY, armW, armH);
    ctx.restore();
  }

  ctx.restore();
}

function drawTrainerCharacter(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  facing: 'down' | 'up' | 'left' | 'right',
  isMoving: boolean,
  walkTimer: number,
  playerName: string,
  characterId: TrainerCharacterId
) {
  const sprites = getCachedTrainerSprites(characterId);
  const frame = sprites ? sprites[facing] : null;
  const targetHeight = PLAYER_SPRITE_HEIGHT;
  const aspect = frame && frame.height > 0 ? frame.width / frame.height : 0.38;
  const targetWidth = Math.max(28, Math.round(targetHeight * aspect));

  const footY = y + 22;
  const bob = isMoving ? Math.abs(Math.sin(walkTimer)) * 4.5 : 0;
  const swayX = isMoving && (facing === 'up' || facing === 'down') ? Math.sin(walkTimer) * 1.6 : 0;
  const shadowScale = 1 - bob * 0.035;

  ctx.save();

  // Jejak debu langkah kaki saat berjalan
  if (isMoving) {
    const dustPulse = (Math.sin(walkTimer * 2) + 1) * 0.5;
    const backDx = facing === 'left' ? 13 : facing === 'right' ? -13 : 0;
    const backDy = facing === 'up' ? 7 : facing === 'down' ? -5 : 2;
    ctx.fillStyle = `rgba(247, 241, 227, ${0.28 + dustPulse * 0.24})`;
    ctx.beginPath();
    ctx.arc(x + backDx, footY - 1 + backDy, Math.max(0.5, 3.0 + dustPulse * 2.0), 0, Math.PI * 2);
    ctx.arc(
      x + backDx * 1.55 + Math.cos(walkTimer) * 3.2,
      footY - 2 + backDy * 1.35,
      Math.max(0.5, 2.2 + (1 - dustPulse) * 1.6),
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  // Bayangan lembut di bawah kaki
  ctx.fillStyle = 'rgba(0, 0, 0, 0.30)';
  ctx.beginPath();
  ctx.ellipse(
    x + swayX * 0.4,
    footY,
    Math.max(1, Math.max(15, targetWidth * 0.48) * shadowScale),
    Math.max(1, 7 * shadowScale),
    0,
    0,
    Math.PI * 2
  );
  ctx.fill();

  // Sprite Pelatih dengan tinggi seragam & animasi langkah 4 arah
  ctx.save();
  ctx.translate(x + swayX, footY - bob);
  drawRiggedTrainerPose(ctx, characterId, facing, isMoving, walkTimer, targetWidth, targetHeight);
  ctx.restore();

  // Tag Nama Player di atas kepala
  const labelX = Math.round(x + swayX * 0.5);
  const labelY = Math.round(footY - bob - targetHeight - 33);
  ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  const nw = ctx.measureText(playerName).width + 22;
  ctx.fillStyle = 'rgba(247, 241, 227, 0.94)';
  roundRect(ctx, labelX - nw / 2, labelY, nw, 27, 7);
  ctx.fill();
  ctx.strokeStyle = '#4A3728';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = '#4A3728';
  ctx.fillText(playerName, labelX, labelY + 19);

  ctx.restore();
}

function drawOnlineTrainer(
  ctx: CanvasRenderingContext2D,
  player: OnlinePlayerPresence,
  x: number,
  y: number,
  facing: 'down' | 'up' | 'left' | 'right',
  isMoving: boolean,
  walkTimer: number,
  now: number
) {
  const charId: TrainerCharacterId = player.characterId || 'ash';
  const sprites = getCachedTrainerSprites(charId);
  const frame = sprites ? sprites[facing] : null;
  const targetHeight = PLAYER_SPRITE_HEIGHT;
  const aspect = frame && frame.height > 0 ? frame.width / frame.height : 0.38;
  const targetWidth = Math.max(28, Math.round(targetHeight * aspect));
  const footY = y + 22;
  const bob = isMoving ? Math.abs(Math.sin(walkTimer)) * 4.5 : 0;
  const swayX = isMoving && (facing === 'up' || facing === 'down') ? Math.sin(walkTimer) * 1.6 : 0;

  ctx.save();

  // Cincin penanda pemain lain (skala 1.5x)
  const pulse = (Math.sin(now * 0.005) + 1) * 0.5;
  ctx.strokeStyle = player.status === 'IN_BATTLE' ? '#D97706' : '#0284C7';
  ctx.lineWidth = 2.2;
  ctx.globalAlpha = 0.55 + pulse * 0.25;
  ctx.beginPath();
  ctx.ellipse(x, footY, 22, 9.5, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;

  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
  ctx.beginPath();
  ctx.ellipse(x + swayX * 0.4, footY, Math.max(15, targetWidth * 0.48), 7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(x + swayX, footY - bob);
  drawRiggedTrainerPose(ctx, charId, facing, isMoving, walkTimer, targetWidth, targetHeight);
  ctx.restore();

  const tag =
    player.status === 'IN_BATTLE'
      ? `${player.displayName} · Duel`
      : `${player.displayName} · ${player.pvpRating}`;
  const labelY = Math.round(footY - bob - targetHeight - 34);
  ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  const nw = ctx.measureText(tag).width + 22;
  ctx.fillStyle = player.status === 'IN_BATTLE' ? 'rgba(254, 243, 199, 0.95)' : 'rgba(224, 242, 254, 0.95)';
  roundRect(ctx, x - nw / 2, labelY, nw, 27, 7);
  ctx.fill();
  ctx.strokeStyle = player.status === 'IN_BATTLE' ? '#B45309' : '#0369A1';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = '#1E293B';
  ctx.fillText(tag, x, labelY + 19);

  ctx.restore();
}

function drawWinterGroundFrost(
  ctx: CanvasRenderingContext2D,
  blitX: number,
  blitY: number,
  blitW: number,
  blitH: number,
  viewMinX: number,
  viewMinY: number,
  viewMaxX: number,
  viewMaxY: number,
  now: number
) {
  ctx.save();
  // Sapuan dingin halus di seluruh permukaan daratan
  ctx.fillStyle = 'rgba(224, 242, 254, 0.16)';
  ctx.fillRect(blitX, blitY, blitW, blitH);

  // Hamparan salju tipis & kilau kristal es di grid dunia sekitar viewport
  const step = 160;
  const startCol = Math.max(0, Math.floor(viewMinX / step));
  const endCol = Math.ceil(viewMaxX / step);
  const startRow = Math.max(0, Math.floor(viewMinY / step));
  const endRow = Math.ceil(viewMaxY / step);

  for (let row = startRow; row <= endRow; row++) {
    for (let col = startCol; col <= endCol; col++) {
      const seed = ((col * 73856093) ^ (row * 19349663)) >>> 0;
      const ox = col * step + (seed % 110) + 20;
      const oy = row * step + ((seed >> 7) % 110) + 20;
      const rx = 20 + (seed % 28);
      const ry = 10 + ((seed >> 4) % 12);

      ctx.fillStyle = 'rgba(248, 250, 252, 0.18)';
      ctx.beginPath();
      ctx.ellipse(ox, oy, rx, ry, ((seed % 7) - 3) * 0.08, 0, Math.PI * 2);
      ctx.fill();

      if (seed % 3 === 0) {
        const twinkle = 0.25 + 0.55 * Math.abs(Math.sin(now * 0.0025 + seed));
        ctx.fillStyle = `rgba(255, 255, 255, ${twinkle.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(ox + 6, oy - 3, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  ctx.restore();
}

function drawWinterAtmosphereOverlay(
  ctx: CanvasRenderingContext2D,
  blitX: number,
  blitY: number,
  blitW: number,
  blitH: number
) {
  ctx.save();
  const mist = ctx.createLinearGradient(0, blitY, 0, blitY + blitH);
  mist.addColorStop(0, 'rgba(224, 242, 254, 0.16)');
  mist.addColorStop(0.45, 'rgba(186, 230, 253, 0.05)');
  mist.addColorStop(1, 'rgba(224, 242, 254, 0.12)');
  ctx.fillStyle = mist;
  ctx.fillRect(blitX, blitY, blitW, blitH);
  ctx.restore();
}

function drawSeasonParticles(
  ctx: CanvasRenderingContext2D,
  particles: WeatherParticle[],
  seasonIndex: number
) {
  ctx.save();
  const limit = seasonIndex === 3 ? particles.length : Math.min(110, particles.length);
  for (let i = 0; i < limit; i++) {
    const p = particles[i];
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.globalAlpha = p.alpha;
    const ps = Math.max(0.5, p.size);
    if (seasonIndex === 0) {
      // Semi: kelopak sakura merah muda
      ctx.fillStyle = '#F9A8D4';
      ctx.beginPath();
      ctx.ellipse(0, 0, ps * 0.9, ps * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (seasonIndex === 1) {
      // Panas: kilau hangat matahari
      ctx.fillStyle = '#FDE047';
      ctx.beginPath();
      ctx.arc(0, 0, ps * 0.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (seasonIndex === 2) {
      // Gugur: daun oranye-cokelat
      ctx.fillStyle = '#EA580C';
      ctx.beginPath();
      ctx.ellipse(0, 0, ps, ps * 0.55, 0.3, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Salju: kombinasi kristal es 6-cabang & butiran salju lembut berpendar
      if (i % 3 === 0) {
        const arm = ps * 0.95;
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1.25;
        ctx.lineCap = 'round';
        ctx.beginPath();
        for (let k = 0; k < 3; k++) {
          const angle = (k * Math.PI) / 3;
          const dx = Math.cos(angle) * arm;
          const dy = Math.sin(angle) * arm;
          ctx.moveTo(-dx, -dy);
          ctx.lineTo(dx, dy);
        }
        ctx.stroke();
        ctx.fillStyle = '#E0F2FE';
        ctx.beginPath();
        ctx.arc(0, 0, 1.4, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = 'rgba(224, 242, 254, 0.55)';
        ctx.beginPath();
        ctx.arc(0, 0, ps * 0.95, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(0, 0, ps * 0.62, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }
  ctx.restore();
}

function drawDayNightOverlay(
  ctx: CanvasRenderingContext2D,
  minuteOfDay: number,
  areaWidth = WORLD_WIDTH,
  areaHeight = WORLD_HEIGHT
) {
  // 0..1440 menit
  // 05:00-07:30 (300..450): pagi keemasan
  // 07:30-16:30 (450..990): siang cerah
  // 16:30-19:30 (990..1170): senja hangat oranye-ungu
  // 19:30-05:00 (1170..1440 & 0..300): malam biru tua cozy
  let color = 'rgba(0,0,0,0)';
  if (minuteOfDay >= 300 && minuteOfDay < 450) {
    const t = 1 - (minuteOfDay - 300) / 150;
    color = `rgba(251, 191, 36, ${0.14 * t})`;
  } else if (minuteOfDay >= 990 && minuteOfDay < 1170) {
    const t = (minuteOfDay - 990) / 180;
    color = `rgba(194, 65, 12, ${0.24 * Math.sin(t * Math.PI)})`;
  } else if (minuteOfDay >= 1170 || minuteOfDay < 300) {
    let factor = 1;
    if (minuteOfDay >= 1170 && minuteOfDay < 1260) {
      factor = (minuteOfDay - 1170) / 90;
    } else if (minuteOfDay >= 210 && minuteOfDay < 300) {
      factor = 1 - (minuteOfDay - 210) / 90;
    }
    color = `rgba(15, 23, 42, ${0.38 * factor})`;
  }

  if (color !== 'rgba(0,0,0,0)') {
    ctx.save();
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, areaWidth, areaHeight);
    ctx.restore();
  }
}

function drawUnderwaterParticles(
  ctx: CanvasRenderingContext2D,
  particles: WeatherParticle[],
  now: number
) {
  ctx.save();
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    const shimmer = 0.45 + 0.55 * Math.abs(Math.sin(now * 0.002 + i));
    ctx.globalAlpha = Math.min(0.85, p.alpha * shimmer);
    const radius = Math.max(1.4, p.size * 0.48);
    if (i % 3 === 0) {
      ctx.strokeStyle = '#BAE6FD';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(p.x, p.y, radius + 1.2, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.fillStyle = i % 2 === 0 ? '#5EEAD4' : '#7DD3FC';
      ctx.beginPath();
      ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawUnderwaterDepthOverlay(
  ctx: CanvasRenderingContext2D,
  areaWidth = WORLD_WIDTH,
  areaHeight = WORLD_HEIGHT
) {
  ctx.save();
  const depthTint = ctx.createLinearGradient(0, 0, 0, areaHeight);
  depthTint.addColorStop(0, 'rgba(14, 116, 144, 0.06)');
  depthTint.addColorStop(1, 'rgba(3, 15, 38, 0.24)');
  ctx.fillStyle = depthTint;
  ctx.fillRect(0, 0, areaWidth, areaHeight);
  ctx.restore();
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
