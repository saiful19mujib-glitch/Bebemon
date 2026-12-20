import {
  AREAS,
  CURRENT_SAVE_VERSION,
  FARM_CELL_GAP,
  FARM_CELL_SIZE,
  GARDEN_PLOT_COUNT,
  REMOVED_BERRY_IDS,
  RENTED_GARDEN_PLOT_COUNT,
  WORLD_HEIGHT,
  WORLD_WIDTH,
  createPokemonInstance,
  normalizeImproveCardBag,
  normalizePokemonInstance,
} from '../data/gameData';
import { syncQuestState } from '../data/quests';
import {
  AreaId,
  GameStateData,
  GardenPlot,
  SaveSlotSummary,
  SpeedMultiplier,
  TrainerCharacterId,
} from '../types/game';

const SLOT_KEY_PREFIX = 'dunia_pokemon_save_slot_';

export function normalizeCharacterId(val: unknown): TrainerCharacterId {
  if (val === 'ash' || val === 'misty' || val === 'brock') return val;
  return 'ash';
}

export function normalizeSpeedMultiplier(val: unknown): SpeedMultiplier {
  if (val === 0.5 || val === 1 || val === 2) return val;
  if (typeof val === 'number' && val > 2) return 2;
  return 1;
}

function sanitizeBerryStock(raw: Record<string, number> | undefined): Record<string, number> {
  const next: Record<string, number> = {};
  if (!raw) return next;
  for (const [id, qty] of Object.entries(raw)) {
    if (REMOVED_BERRY_IDS.has(id)) continue;
    const cleanQty = Math.max(0, Math.floor(Number(qty) || 0));
    if (cleanQty > 0) next[id] = cleanQty;
  }
  return next;
}

export function normalizeGardenPlots(
  plots: GardenPlot[] | undefined,
  homeInventory: Record<string, number>
): { plots: GardenPlot[]; homeInventory: Record<string, number> } {
  const list = Array.isArray(plots) ? plots : [];
  const nextHomeInventory = { ...homeInventory };
  for (const plot of list.slice(GARDEN_PLOT_COUNT)) {
    if (!plot?.berryId || REMOVED_BERRY_IDS.has(plot.berryId)) continue;
    nextHomeInventory[plot.berryId] =
      (nextHomeInventory[plot.berryId] || 0) + (plot.readyToHarvest ? 2 : 1);
  }
  const normalizedPlots = Array.from({ length: GARDEN_PLOT_COUNT }, (_, index) => {
    const existing = list[index];
    return existing && (!existing.berryId || !REMOVED_BERRY_IDS.has(existing.berryId))
      ? { ...existing, index }
      : { index, berryId: null, progress: 0, watered: false, readyToHarvest: false };
  });
  return { plots: normalizedPlots, homeInventory: nextHomeInventory };
}

function normalizeRentedGardenPlots(plots: GardenPlot[] | undefined, count = RENTED_GARDEN_PLOT_COUNT): GardenPlot[] {
  const list = Array.isArray(plots) ? plots : [];
  return Array.from({ length: count }, (_, index) => {
    const existing = list[index];
    return existing && (!existing.berryId || !REMOVED_BERRY_IDS.has(existing.berryId))
      ? { ...existing, index }
      : { index, berryId: null, progress: 0, watered: false, readyToHarvest: false };
  });
}

const REMOVED_SPECIES_IDS = new Set(['arbzeewing', 'blachasaur']);

export function enforceDutyTeamExclusion(state: GameStateData): GameStateData {
  let workerUid = typeof state.workerPokemonUid === 'string' ? state.workerPokemonUid : null;
  let guardUid = typeof state.guardPokemonUid === 'string' ? state.guardPokemonUid : null;
  if (workerUid && guardUid && workerUid === guardUid) {
    workerUid = null;
  }

  let nextTeam = [...state.team];
  let nextStorage = [...state.storage];

  const allExists = new Set([...nextTeam, ...nextStorage].map((p) => p.uid));
  if (workerUid && !allExists.has(workerUid)) workerUid = null;
  if (guardUid && !allExists.has(guardUid)) guardUid = null;

  const isDuty = (uid: string) => uid === workerUid || uid === guardUid;

  // Move any duty Pokémon out of active team into storage (ensure at least 1 idle Pokémon stays in team)
  for (const dutyUid of [guardUid, workerUid]) {
    if (!dutyUid) continue;
    const idx = nextTeam.findIndex((p) => p.uid === dutyUid);
    if (idx === -1) continue;

    if (nextTeam.length > 1) {
      const [removed] = nextTeam.splice(idx, 1);
      nextStorage.push(removed);
    } else {
      const idleStorageIdx = nextStorage.findIndex((p) => !isDuty(p.uid));
      if (idleStorageIdx !== -1) {
        const [replacement] = nextStorage.splice(idleStorageIdx, 1);
        const [removed] = nextTeam.splice(idx, 1);
        nextTeam.push(replacement);
        nextStorage.push(removed);
      } else {
        if (dutyUid === guardUid) guardUid = null;
        if (dutyUid === workerUid) workerUid = null;
      }
    }
  }

  const nextActiveUid = nextTeam.some((p) => p.uid === state.activePokemonUid)
    ? state.activePokemonUid
    : nextTeam[0]?.uid || state.activePokemonUid;

  return {
    ...state,
    activePokemonUid: nextActiveUid,
    team: nextTeam,
    storage: nextStorage,
    workerPokemonUid: workerUid,
    guardPokemonUid: guardUid,
    guardFainted: Boolean(guardUid ? state.guardFainted : false),
  };
}

export function removePokemonUidsFromGameState(
  state: GameStateData,
  uids: Iterable<string>
): { state: GameStateData; changed: boolean } {
  const uidSet = new Set(Array.from(uids).filter((u): u is string => typeof u === 'string' && u.length > 0));
  if (uidSet.size === 0) {
    return { state, changed: false };
  }

  const teamHas = state.team.some((p) => uidSet.has(p.uid));
  const storageHas = state.storage.some((p) => uidSet.has(p.uid));
  const workerHas = Boolean(state.workerPokemonUid && uidSet.has(state.workerPokemonUid));
  const guardHas = Boolean(state.guardPokemonUid && uidSet.has(state.guardPokemonUid));
  const activeHas = uidSet.has(state.activePokemonUid);

  if (!teamHas && !storageHas && !workerHas && !guardHas && !activeHas) {
    return { state, changed: false };
  }

  let nextTeam = state.team.filter((p) => !uidSet.has(p.uid));
  const nextStorage = state.storage.filter((p) => !uidSet.has(p.uid));
  let nextWorkerUid = workerHas ? null : state.workerPokemonUid;
  let nextGuardUid = guardHas ? null : state.guardPokemonUid;
  let nextGuardFainted = nextGuardUid ? state.guardFainted : false;

  if (nextTeam.length === 0) {
    if (nextStorage.length > 0) {
      const idleIdx = nextStorage.findIndex(
        (p) => p.uid !== nextWorkerUid && p.uid !== nextGuardUid
      );
      const pickIdx = idleIdx >= 0 ? idleIdx : 0;
      const [promoted] = nextStorage.splice(pickIdx, 1);
      if (promoted) {
        if (promoted.uid === nextWorkerUid) nextWorkerUid = null;
        if (promoted.uid === nextGuardUid) {
          nextGuardUid = null;
          nextGuardFainted = false;
        }
        nextTeam = [promoted];
      }
    }
    if (nextTeam.length === 0) {
      nextTeam = [createPokemonInstance('pikachu', 10)];
    }
  }

  const nextActiveUid = nextTeam.some((p) => p.uid === state.activePokemonUid)
    ? state.activePokemonUid
    : nextTeam[0].uid;

  return {
    state: enforceDutyTeamExclusion({
      ...state,
      team: nextTeam,
      storage: nextStorage,
      activePokemonUid: nextActiveUid,
      workerPokemonUid: nextWorkerUid,
      guardPokemonUid: nextGuardUid,
      guardFainted: nextGuardFainted,
    }),
    changed: true,
  };
}

export function purgePokemonUidsFromAllLocalSlots(uids: Iterable<string>): boolean {
  const uidList = Array.from(uids).filter((u): u is string => typeof u === 'string' && u.length > 0);
  if (uidList.length === 0) return false;
  let anyChanged = false;
  for (const slotIndex of [1, 2, 3]) {
    const loaded = loadGameFromSlot(slotIndex);
    if (!loaded) continue;
    const { state: cleaned, changed } = removePokemonUidsFromGameState(loaded, uidList);
    if (changed) {
      saveGameToSlot(slotIndex, cleaned);
      anyChanged = true;
    }
  }
  return anyChanged;
}

export function normalizeLoadedGameState(parsed: GameStateData): GameStateData {
  const prevVersion = parsed.version ?? 1;
  const needsWorldScaleMigration = prevVersion < CURRENT_SAVE_VERSION;
  const rawX = typeof parsed.playerX === 'number' ? parsed.playerX : 1030;
  const rawY = typeof parsed.playerY === 'number' ? parsed.playerY : 390;
  const scaledX = needsWorldScaleMigration ? rawX * 2 : rawX;
  const scaledY = needsWorldScaleMigration ? rawY * 2 : rawY;
  const oldAreaId = parsed.areaId as string;
  const migratedAreaId: AreaId = oldAreaId === 'area_3'
    ? 'area_3a'
    : oldAreaId === 'area_2e' && scaledX >= AREAS.area_2e.width
    ? 'area_2f'
    : (parsed.areaId || 'area_0');
  const migratedX = oldAreaId === 'area_2e' && migratedAreaId === 'area_2f'
    ? scaledX - AREAS.area_2e.width
    : scaledX;
  const areaDef = AREAS[migratedAreaId];
  const areaWidth = areaDef?.width ?? WORLD_WIDTH;
  const areaHeight = areaDef?.height ?? WORLD_HEIGHT;
  const rawFarmBounds = parsed.area2eFarmBounds;
  const area2eFarmBounds = rawFarmBounds &&
    Number.isFinite(rawFarmBounds.x) && Number.isFinite(rawFarmBounds.y) &&
    Number.isInteger(rawFarmBounds.cols) && Number.isInteger(rawFarmBounds.rows) &&
    rawFarmBounds.cols >= 5 && rawFarmBounds.rows >= 5 &&
    rawFarmBounds.x >= 0 && rawFarmBounds.y >= 0 &&
    rawFarmBounds.x + rawFarmBounds.cols * (FARM_CELL_SIZE + FARM_CELL_GAP) - FARM_CELL_GAP <= AREAS.area_2e.width &&
    rawFarmBounds.y + rawFarmBounds.rows * (FARM_CELL_SIZE + FARM_CELL_GAP) - FARM_CELL_GAP <= AREAS.area_2e.height
    ? rawFarmBounds
    : null;

  const cleanedTeam = (parsed.team || [])
    .filter((p) => p && !REMOVED_SPECIES_IDS.has(p.speciesId))
    .map(normalizePokemonInstance);
  const cleanedStorage = (parsed.storage || [])
    .filter((p) => p && !REMOVED_SPECIES_IDS.has(p.speciesId))
    .map(normalizePokemonInstance);
  const cleanedCaught = Array.isArray(parsed.caughtSpeciesIds)
    ? parsed.caughtSpeciesIds.filter((id) => !REMOVED_SPECIES_IDS.has(id))
    : [];
  const gardenMigration = normalizeGardenPlots(
    parsed.gardenPlots,
    sanitizeBerryStock(parsed.homeInventory)
  );
  const homeInventory = { ...gardenMigration.homeInventory };
  const legacyRentedPlots = Array.isArray(parsed.rentedGardenPlots) ? parsed.rentedGardenPlots : [];
  if (!area2eFarmBounds) {
    for (const plot of legacyRentedPlots) {
      if (!plot?.berryId || REMOVED_BERRY_IDS.has(plot.berryId)) continue;
      homeInventory[plot.berryId] = (homeInventory[plot.berryId] || 0) + (plot.readyToHarvest ? 2 : 1);
    }
  }
  const rentedGardenPlots = normalizeRentedGardenPlots(
    area2eFarmBounds ? parsed.rentedGardenPlots : [],
    area2eFarmBounds ? area2eFarmBounds.cols * area2eFarmBounds.rows : RENTED_GARDEN_PLOT_COUNT
  );

  return enforceDutyTeamExclusion({
    ...parsed,
    version: CURRENT_SAVE_VERSION,
    areaId: migratedAreaId,
    characterId: normalizeCharacterId(parsed.characterId),
    playerX: Math.max(30, Math.min(areaWidth - 30, migratedX)),
    playerY: Math.max(30, Math.min(areaHeight - 30, scaledY)),
    team: cleanedTeam,
    storage: cleanedStorage,
    workerPokemonUid: typeof parsed.workerPokemonUid === 'string' ? parsed.workerPokemonUid : null,
    guardPokemonUid: typeof parsed.guardPokemonUid === 'string' ? parsed.guardPokemonUid : null,
    guardFainted: Boolean(parsed.guardFainted),
    lastRaidAckAt: typeof parsed.lastRaidAckAt === 'number' ? parsed.lastRaidAckAt : 0,
    caughtSpeciesIds: cleanedCaught,
    bag: {
      balls: {
        poke_ball: Math.max(0, Math.floor(Number(parsed.bag?.balls?.poke_ball) || 0)),
        ultra_ball: Math.max(0, Math.floor(Number(parsed.bag?.balls?.ultra_ball) || 0)),
        master_ball: Math.max(0, Math.floor(Number(parsed.bag?.balls?.master_ball) || 0)),
      },
      berries: sanitizeBerryStock(parsed.bag?.berries),
      seeds: sanitizeBerryStock(parsed.bag?.seeds),
      cards: normalizeImproveCardBag(parsed.bag?.cards),
    },
    homeInventory,
    gardenPlots: gardenMigration.plots,
    rentedGardenPlots,
    rentedGardenExpiryDay: area2eFarmBounds && typeof parsed.rentedGardenExpiryDay === 'number' ? parsed.rentedGardenExpiryDay : 0,
    area2eFarmBounds,
    speedMultiplier: normalizeSpeedMultiplier(parsed.speedMultiplier),
    forageCooldowns: parsed.forageCooldowns ?? {},
    quests: syncQuestState(parsed.quests, parsed.totalDays || 1),
    tournamentProgress: parsed.tournamentProgress ?? null,
    claimedTournamentSessions: Array.isArray(parsed.claimedTournamentSessions)
      ? parsed.claimedTournamentSessions
      : [],
    lastAdWatchedTimestamp: typeof parsed.lastAdWatchedTimestamp === 'number' ? parsed.lastAdWatchedTimestamp : 0,
  });
}

export const AREA_LABELS: Record<AreaId, string> = {
  area_0: 'Area 00 · Desa Permulaan',
  area_1: 'Area 1A · Kota Pasar',
  area_1b: 'Area 1B · Kota Metropolitan',
  area_1c: 'Area 1C · Kota & Perbukitan Batu',
  area_1d: 'Area 1D · Distrik Pencakar Langit & Bukit',
  area_2a: 'Area 2A · Hutan Lebat',
  area_2b: 'Area 2B · Rimba Timur',
  area_2c: 'Area 2C · Lereng Volkanik',
  area_2d: 'Area 2D · Dataran Tinggi Volkanik',
  area_2e: 'Area 2E · Padang Rumput Luas',
  area_2f: 'Area 2F · Padang Rumput Timur',
  area_3a: 'Area 3A · Pantai & Pelabuhan',
  area_3b: 'Area 3B · Pesisir Palung Dimensi',
  area_3c: 'Area 3C · Pulau Menara Samudera',
  area_3d: 'Area 3D · Tanjung Bukit & Samudera',
  area_underwater: 'Dunia Bawah Laut',
  area_4a: 'Area 4A · Jalan Raya Barat I',
  area_4b: 'Area 4B · Jalan Raya Barat II',
  area_4c: 'Area 4C · Markas Tim Rocket',
  area_4d: 'Area 4D · Kawasan Aspal Luas',
};

export const SEASON_NAMES = ['Semi', 'Panas', 'Gugur', 'Salju'] as const;

export function validatePlayerName(raw: string): { valid: boolean; error: string | null } {
  const trimmed = raw.trim();
  if (raw.length === 0) {
    return { valid: false, error: 'Nama Player wajib diisi.' };
  }
  if (!/^[a-zA-Z0-9 ]+$/.test(raw)) {
    return { valid: false, error: 'Hanya boleh huruf, angka, dan spasi.' };
  }
  if (trimmed.length < 3 || raw.length < 3) {
    return { valid: false, error: 'Minimal 3 karakter.' };
  }
  if (raw.length > 9) {
    return { valid: false, error: 'Maksimal 9 karakter.' };
  }
  return { valid: true, error: null };
}

export function saveGameToSlot(slotIndex: number, state: GameStateData): GameStateData {
  const updated: GameStateData = {
    ...state,
    version: CURRENT_SAVE_VERSION,
    slotIndex,
    savedAt: new Date().toISOString(),
  };
  localStorage.setItem(`${SLOT_KEY_PREFIX}${slotIndex}`, JSON.stringify(updated));
  return updated;
}

export function loadGameFromSlot(slotIndex: number): GameStateData | null {
  try {
    const raw = localStorage.getItem(`${SLOT_KEY_PREFIX}${slotIndex}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as GameStateData;
    if (!parsed || !parsed.playerName || !Array.isArray(parsed.team)) return null;
    return normalizeLoadedGameState(parsed);
  } catch {
    return null;
  }
}

export function getAllSlotSummaries(): SaveSlotSummary[] {
  return [1, 2, 3].map((slotIndex) => {
    const data = loadGameFromSlot(slotIndex);
    if (!data) {
      return { slotIndex, empty: true };
    }
    return {
      slotIndex,
      empty: false,
      playerName: data.playerName,
      characterId: normalizeCharacterId(data.characterId),
      areaName: AREA_LABELS[data.areaId] ?? data.areaId,
      seasonName: SEASON_NAMES[data.seasonIndex % 4] ?? 'Semi',
      day: data.day,
      coins: data.coins,
      caughtCount: data.caughtSpeciesIds?.length ?? data.team.length,
      savedAt: data.savedAt,
    };
  });
}

export function exportSaveAsJsonFile(state: GameStateData): void {
  const safeName = state.playerName.trim().replace(/[^a-zA-Z0-9 _-]/g, '') || 'Trainer';
  const payload: GameStateData = {
    ...state,
    version: CURRENT_SAVE_VERSION,
    savedAt: new Date().toISOString(),
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${safeName}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function parseUploadedSaveFile(content: string): {
  ok: boolean;
  data?: GameStateData;
  error?: string;
} {
  try {
    const parsed = JSON.parse(content) as GameStateData;
    if (
      !parsed ||
      typeof parsed.playerName !== 'string' ||
      !Array.isArray(parsed.team) ||
      parsed.team.length === 0 ||
      !Array.isArray(parsed.gardenPlots) ||
      !parsed.areaId
    ) {
      return { ok: false, error: 'Struktur berkas .json tidak sesuai format Dunia Pokemon.' };
    }
    return {
      ok: true,
      data: normalizeLoadedGameState(parsed),
    };
  } catch {
    return { ok: false, error: 'Berkas .json rusak atau tidak valid.' };
  }
}
