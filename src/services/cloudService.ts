import { User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  AREAS,
  FARM_CELL_GAP,
  FARM_CELL_SIZE,
  REMOVED_BERRY_IDS,
  RENTED_GARDEN_PLOT_COUNT,
  normalizeImproveCardBag,
  normalizePokemonInstance,
} from '../data/gameData';
import { syncQuestState } from '../data/quests';
import { OperationType, db, handleFirestoreError } from '../firebase';
import { CloudSaveSummary, GameStateData, GardenPlot, TrainerProfile } from '../types/game';
import {
  enforceDutyTeamExclusion,
  normalizeCharacterId,
  normalizeGardenPlots,
  normalizeSpeedMultiplier,
  removePokemonUidsFromGameState,
} from '../utils/saveManager';

function sanitizeCloudBerryStock(raw: Record<string, number> | undefined): Record<string, number> {
  const next: Record<string, number> = {};
  if (!raw) return next;
  for (const [id, qty] of Object.entries(raw)) {
    if (REMOVED_BERRY_IDS.has(id)) continue;
    const cleanQty = Math.max(0, Math.floor(Number(qty) || 0));
    if (cleanQty > 0) next[id] = cleanQty;
  }
  return next;
}

function normalizeLoadedGameState(parsed: GameStateData): GameStateData {
  const rentedPlots = Array.isArray(parsed.rentedGardenPlots) ? parsed.rentedGardenPlots : [];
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
  const gardenMigration = normalizeGardenPlots(
    parsed.gardenPlots,
    sanitizeCloudBerryStock(parsed.homeInventory)
  );
  const homeInventory = { ...gardenMigration.homeInventory };
  if (!area2eFarmBounds) {
    for (const plot of rentedPlots) {
      if (!plot?.berryId || REMOVED_BERRY_IDS.has(plot.berryId)) continue;
      homeInventory[plot.berryId] = (homeInventory[plot.berryId] || 0) + (plot.readyToHarvest ? 2 : 1);
    }
  }
  const plotCount = area2eFarmBounds
    ? area2eFarmBounds.cols * area2eFarmBounds.rows
    : RENTED_GARDEN_PLOT_COUNT;
  const normalizedRentedPlots: GardenPlot[] = Array.from({ length: plotCount }, (_, index) => {
    const existing = area2eFarmBounds ? rentedPlots[index] : undefined;
    return existing && (!existing.berryId || !REMOVED_BERRY_IDS.has(existing.berryId))
      ? { ...existing, index }
      : { index, berryId: null, progress: 0, watered: false, readyToHarvest: false };
  });

  return enforceDutyTeamExclusion({
    ...parsed,
    areaId: (parsed.areaId as string) === 'area_3' ? 'area_3a' : (parsed.areaId || 'area_0'),
    characterId: normalizeCharacterId(parsed.characterId),
    team: Array.isArray(parsed.team) ? parsed.team.map(normalizePokemonInstance) : [],
    storage: Array.isArray(parsed.storage) ? parsed.storage.map(normalizePokemonInstance) : [],
    guardPokemonUid: typeof parsed.guardPokemonUid === 'string' ? parsed.guardPokemonUid : null,
    guardFainted: Boolean(parsed.guardFainted),
    lastRaidAckAt: typeof parsed.lastRaidAckAt === 'number' ? parsed.lastRaidAckAt : 0,
    bag: {
      balls: {
        poke_ball: Math.max(0, Math.floor(Number(parsed.bag?.balls?.poke_ball) || 0)),
        ultra_ball: Math.max(0, Math.floor(Number(parsed.bag?.balls?.ultra_ball) || 0)),
        master_ball: Math.max(0, Math.floor(Number(parsed.bag?.balls?.master_ball) || 0)),
      },
      berries: sanitizeCloudBerryStock(parsed.bag?.berries),
      seeds: sanitizeCloudBerryStock(parsed.bag?.seeds),
      cards: normalizeImproveCardBag(parsed.bag?.cards),
    },
    homeInventory,
    gardenPlots: gardenMigration.plots,
    rentedGardenPlots: normalizedRentedPlots,
    rentedGardenExpiryDay: area2eFarmBounds && typeof parsed.rentedGardenExpiryDay === 'number' ? parsed.rentedGardenExpiryDay : 0,
    area2eFarmBounds,
    speedMultiplier: normalizeSpeedMultiplier(parsed.speedMultiplier),
    forageCooldowns: parsed.forageCooldowns ?? {},
    quests: syncQuestState(parsed.quests, parsed.totalDays || 1),
  });
}

function sanitizeTrainerName(raw: string): string {
  const clean = (raw || 'Pelatih').trim().replace(/\s+/g, ' ');
  return clean.slice(0, 30) || 'Pelatih';
}

function sanitizeGamePlayerName(raw: string): string {
  const clean = (raw || 'Trainer').replace(/[^a-zA-Z0-9 ]/g, '').trim();
  if (clean.length >= 3) return clean.slice(0, 9);
  return 'Trainer';
}

export async function ensureUserAccountDoc(user: User): Promise<void> {
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(ref);
    const displayName = (user.displayName || user.email?.split('@')[0] || 'Pelatih').slice(0, 60);
    if (!snap.exists()) {
      await setDoc(ref, {
        uid: user.uid,
        ...(user.email ? { email: user.email.slice(0, 200) } : {}),
        displayName,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        ...(user.email ? { email: user.email.slice(0, 200) } : {}),
        displayName,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function ensureTrainerProfile(
  user: User,
  activeSpeciesId = 'celebi',
  teamCount = 1,
  preferredName?: string
): Promise<TrainerProfile> {
  const path = `trainers/${user.uid}`;
  const ref = doc(db, 'trainers', user.uid);
  try {
    const snap = await getDoc(ref);
    const displayName = sanitizeTrainerName(
      preferredName || user.displayName || user.email?.split('@')[0] || 'Pelatih'
    );
    const safeSpecies = (activeSpeciesId || 'celebi').slice(0, 40);
    const safeTeamCount = Math.max(1, Math.min(6, Math.round(teamCount || 1)));

    if (!snap.exists()) {
      const payload = {
        uid: user.uid,
        displayName,
        ...(user.photoURL ? { photoUrl: user.photoURL.slice(0, 500) } : {}),
        pvpRating: 1000,
        wins: 0,
        losses: 0,
        activeSpeciesId: safeSpecies,
        teamCount: safeTeamCount,
        isPublic: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await setDoc(ref, payload);
      return {
        uid: user.uid,
        displayName,
        photoUrl: user.photoURL ? user.photoURL.slice(0, 500) : undefined,
        pvpRating: 1000,
        wins: 0,
        losses: 0,
        activeSpeciesId: safeSpecies,
        teamCount: safeTeamCount,
        isPublic: true,
      };
    }

    const data = snap.data();
    return {
      uid: String(data.uid || user.uid),
      displayName: String(data.displayName || displayName),
      photoUrl: typeof data.photoUrl === 'string' ? data.photoUrl : undefined,
      pvpRating: typeof data.pvpRating === 'number' ? data.pvpRating : 1000,
      wins: typeof data.wins === 'number' ? data.wins : 0,
      losses: typeof data.losses === 'number' ? data.losses : 0,
      activeSpeciesId: String(data.activeSpeciesId || safeSpecies),
      teamCount: typeof data.teamCount === 'number' ? data.teamCount : safeTeamCount,
      isPublic: Boolean(data.isPublic ?? true),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function syncTrainerSnapshot(
  user: User,
  displayName: string,
  activeSpeciesId: string,
  teamCount: number
): Promise<void> {
  const path = `trainers/${user.uid}`;
  const ref = doc(db, 'trainers', user.uid);
  try {
    await updateDoc(ref, {
      displayName: sanitizeTrainerName(displayName),
      ...(user.photoURL ? { photoUrl: user.photoURL.slice(0, 500) } : {}),
      activeSpeciesId: (activeSpeciesId || 'celebi').slice(0, 40),
      teamCount: Math.max(1, Math.min(6, Math.round(teamCount || 1))),
      isPublic: true,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function recordPvpResultToProfile(
  user: User,
  currentProfile: TrainerProfile,
  didWin: boolean,
  ratingDelta: number,
  displayName: string,
  activeSpeciesId: string,
  teamCount: number
): Promise<TrainerProfile> {
  const path = `trainers/${user.uid}`;
  const ref = doc(db, 'trainers', user.uid);
  const clampedDelta = Math.max(-60, Math.min(60, Math.round(ratingDelta)));
  const nextRating = Math.max(0, Math.min(5000, currentProfile.pvpRating + clampedDelta));
  const nextWins = currentProfile.wins + (didWin ? 1 : 0);
  const nextLosses = currentProfile.losses + (didWin ? 0 : 1);

  try {
    await updateDoc(ref, {
      displayName: sanitizeTrainerName(displayName),
      ...(user.photoURL ? { photoUrl: user.photoURL.slice(0, 500) } : {}),
      pvpRating: nextRating,
      wins: nextWins,
      losses: nextLosses,
      activeSpeciesId: (activeSpeciesId || 'celebi').slice(0, 40),
      teamCount: Math.max(1, Math.min(6, Math.round(teamCount || 1))),
      isPublic: true,
      updatedAt: serverTimestamp(),
    });
    return {
      ...currentProfile,
      displayName: sanitizeTrainerName(displayName),
      pvpRating: nextRating,
      wins: nextWins,
      losses: nextLosses,
      activeSpeciesId,
      teamCount,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchLeaderboard(maxCount = 25): Promise<TrainerProfile[]> {
  const path = 'trainers';
  try {
    const q = query(
      collection(db, 'trainers'),
      where('isPublic', '==', true),
      limit(60)
    );
    const snap = await getDocs(q);
    const list: TrainerProfile[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        uid: String(data.uid || d.id),
        displayName: String(data.displayName || 'Pelatih'),
        photoUrl: typeof data.photoUrl === 'string' ? data.photoUrl : undefined,
        pvpRating: typeof data.pvpRating === 'number' ? data.pvpRating : 1000,
        wins: typeof data.wins === 'number' ? data.wins : 0,
        losses: typeof data.losses === 'number' ? data.losses : 0,
        activeSpeciesId: String(data.activeSpeciesId || 'celebi'),
        teamCount: typeof data.teamCount === 'number' ? data.teamCount : 1,
        isPublic: true,
      };
    });
    return list.sort((a, b) => b.pvpRating - a.pvpRating).slice(0, maxCount);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function listCloudSaves(uid: string): Promise<CloudSaveSummary[]> {
  const path = `users/${uid}/saves`;
  try {
    const q = query(collection(db, 'users', uid, 'saves'), where('ownerUid', '==', uid));
    const snap = await getDocs(q);
    const bySlot = new Map<number, CloudSaveSummary>();
    for (const d of snap.docs) {
      const data = d.data();
      const idx = Number(data.slotIndex);
      if (idx >= 1 && idx <= 3) {
        bySlot.set(idx, {
          slotIndex: idx,
          empty: false,
          playerName: String(data.playerName || 'Trainer'),
          areaId: data.areaId,
          coins: Number(data.coins || 0),
          updatedAt:
            data.updatedAt && typeof data.updatedAt.toDate === 'function'
              ? data.updatedAt.toDate().toISOString()
              : undefined,
        });
      }
    }
    return [1, 2, 3].map((slotIndex) => bySlot.get(slotIndex) ?? { slotIndex, empty: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveGameToCloud(
  user: User,
  slotIndex: number,
  state: GameStateData
): Promise<void> {
  const safeSlot = Math.max(1, Math.min(3, Math.round(slotIndex || 1)));
  const saveId = `slot_${safeSlot}`;
  const path = `users/${user.uid}/saves/${saveId}`;
  await ensureUserAccountDoc(user);

  const safePlayerName = sanitizeGamePlayerName(state.playerName);
  const cleanState = JSON.parse(
    JSON.stringify({
      ...state,
      slotIndex: safeSlot,
      playerName: safePlayerName,
      autoPlay: false,
      savedAt: new Date().toISOString(),
    })
  ) as GameStateData;

  const ref = doc(db, 'users', user.uid, 'saves', saveId);
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        ownerUid: user.uid,
        slotIndex: safeSlot,
        playerName: safePlayerName,
        areaId: cleanState.areaId,
        coins: Math.min(999999999, Math.max(0, Math.round(cleanState.coins || 0))),
        gameState: cleanState,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        playerName: safePlayerName,
        areaId: cleanState.areaId,
        coins: Math.min(999999999, Math.max(0, Math.round(cleanState.coins || 0))),
        gameState: cleanState,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function loadGameFromCloud(
  uid: string,
  slotIndex: number
): Promise<GameStateData | null> {
  const safeSlot = Math.max(1, Math.min(3, Math.round(slotIndex || 1)));
  const saveId = `slot_${safeSlot}`;
  const path = `users/${uid}/saves/${saveId}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid, 'saves', saveId));
    if (!snap.exists()) return null;
    const data = snap.data();
    if (!data?.gameState) return null;
    return normalizeLoadedGameState(data.gameState as GameStateData);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function purgePokemonUidsFromCloudSaves(
  user: User,
  uids: Iterable<string>
): Promise<boolean> {
  const uidList = Array.from(uids).filter((u): u is string => typeof u === 'string' && u.length > 0);
  if (uidList.length === 0) return false;
  const uidSet = new Set(uidList);
  const path = `users/${user.uid}/saves`;
  let anyUpdated = false;
  try {
    const q = query(collection(db, 'users', user.uid, 'saves'), where('ownerUid', '==', user.uid));
    const snap = await getDocs(q);
    for (const d of snap.docs) {
      const data = d.data();
      const rawGs = data?.gameState as GameStateData | undefined;
      if (!rawGs || !Array.isArray(rawGs.team)) continue;
      const hasMatch =
        rawGs.team.some((p) => p && uidSet.has(p.uid)) ||
        (Array.isArray(rawGs.storage) && rawGs.storage.some((p) => p && uidSet.has(p.uid))) ||
        (typeof rawGs.workerPokemonUid === 'string' && uidSet.has(rawGs.workerPokemonUid)) ||
        (typeof rawGs.guardPokemonUid === 'string' && uidSet.has(rawGs.guardPokemonUid));
      if (!hasMatch) continue;

      const normalized = normalizeLoadedGameState(rawGs);
      const { state: cleaned, changed } = removePokemonUidsFromGameState(normalized, uidList);
      if (!changed) continue;

      const safeState = JSON.parse(
        JSON.stringify({
          ...cleaned,
          autoPlay: false,
          savedAt: new Date().toISOString(),
        })
      ) as GameStateData;

      await updateDoc(d.ref, {
        gameState: safeState,
        updatedAt: serverTimestamp(),
      });
      anyUpdated = true;
    }
    return anyUpdated;
  } catch (error) {
    console.warn('Gagal membersihkan Pokémon terjual di Cloud saves:', path, error);
    return anyUpdated;
  }
}
