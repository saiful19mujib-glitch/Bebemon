import { User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { GARDEN_PLOT_COUNT, REMOVED_BERRY_IDS } from '../data/gameData';
import { OperationType, db, handleFirestoreError } from '../firebase';
import { Area0Estate, Area0GuardSnapshot, GardenPlot } from '../types/game';

function sanitizePlots(raw: unknown): GardenPlot[] {
  const list = Array.isArray(raw) ? raw : [];
  return Array.from({ length: GARDEN_PLOT_COUNT }, (_, index) => {
    const p = list[index] as Partial<GardenPlot> | undefined;
    const berryId =
      typeof p?.berryId === 'string' && !REMOVED_BERRY_IDS.has(p.berryId)
        ? p.berryId.slice(0, 40)
        : null;
    return {
      index,
      berryId,
      progress: berryId ? Math.max(0, Math.min(100, Math.round(Number(p?.progress) || 0))) : 0,
      watered: Boolean(berryId && p?.watered),
      readyToHarvest: Boolean(berryId && p?.readyToHarvest),
    };
  });
}

function sanitizeInventory(raw: unknown): Record<string, number> {
  const out: Record<string, number> = {};
  if (!raw || typeof raw !== 'object') return out;
  let count = 0;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (count >= 40) break;
    if (REMOVED_BERRY_IDS.has(k)) continue;
    const cleanQty = Math.max(0, Math.floor(Number(v) || 0));
    if (cleanQty > 0) {
      out[k.slice(0, 40)] = cleanQty;
      count += 1;
    }
  }
  return out;
}

function sanitizeGuard(raw: unknown): Area0GuardSnapshot | null {
  if (!raw || typeof raw !== 'object') return null;
  const g = raw as Partial<Area0GuardSnapshot>;
  if (typeof g.uid !== 'string' || typeof g.speciesId !== 'string') return null;
  const maxHp = Math.max(1, Math.min(50000, Math.round(Number(g.maxHp) || 100)));
  return {
    uid: g.uid.slice(0, 64),
    speciesId: g.speciesId.slice(0, 40),
    level: Math.max(1, Math.min(200, Math.round(Number(g.level) || 1))),
    hp: Math.max(0, Math.min(maxHp, Math.round(Number(g.hp) ?? maxHp))),
    maxHp,
    atk: Math.max(1, Math.min(20000, Math.round(Number(g.atk) || 10))),
    def: Math.max(1, Math.min(20000, Math.round(Number(g.def) || 10))),
    spd: Math.max(1, Math.min(20000, Math.round(Number(g.spd) || 10))),
  };
}

function parseEstateDoc(id: string, data: Record<string, unknown>): Area0Estate {
  const guardPokemon = sanitizeGuard(data.guardPokemon);
  const maxHp = guardPokemon?.maxHp ?? 0;
  const rawGuardHp =
    typeof data.guardHp === 'number' ? Math.max(0, Math.min(maxHp, Math.round(data.guardHp))) : maxHp;
  const guardFainted = Boolean(guardPokemon && (data.guardFainted || rawGuardHp <= 0));

  return {
    ownerUid: typeof data.ownerUid === 'string' ? data.ownerUid : id,
    ownerName: (typeof data.ownerName === 'string' && data.ownerName.trim()) || 'Trainer',
    houseX: Math.round(Number(data.houseX) || 1545),
    houseY: Math.round(Number(data.houseY) || 215),
    gardenX: Math.round(Number(data.gardenX) || 1723),
    gardenY: Math.round(Number(data.gardenY) || 180),
    gardenPlots: sanitizePlots(data.gardenPlots),
    homeInventory: sanitizeInventory(data.homeInventory),
    workerSpeciesId:
      typeof data.workerSpeciesId === 'string' && data.workerSpeciesId ? data.workerSpeciesId : null,
    guardPokemon,
    guardHp: guardPokemon ? (guardFainted ? 0 : rawGuardHp) : 0,
    guardFainted,
    lastRaidedBy: typeof data.lastRaidedBy === 'string' ? data.lastRaidedBy : null,
    lastRaidedAt: typeof data.lastRaidedAt === 'number' ? Math.max(0, Math.round(data.lastRaidedAt)) : 0,
    isPublic: true,
  };
}

export function subscribeToArea0Estates(
  onEstates: (estates: Area0Estate[]) => void,
  onError: (error: Error) => void
): () => void {
  const path = 'area0Estates';
  const q = query(collection(db, 'area0Estates'), where('isPublic', '==', true), limit(60));
  return onSnapshot(
    q,
    (snap) => {
      const estates = snap.docs.map((d) => parseEstateDoc(d.id, d.data()));
      onEstates(estates);
    },
    (error) => {
      onError(error instanceof Error ? error : new Error(String(error)));
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch {
        // Logged via handleFirestoreError
      }
    }
  );
}

export interface UpsertMyEstatePayload {
  ownerName: string;
  houseX: number;
  houseY: number;
  gardenX: number;
  gardenY: number;
  gardenPlots: GardenPlot[];
  homeInventory: Record<string, number>;
  workerSpeciesId: string | null;
  guardPokemon: Area0GuardSnapshot | null;
  guardHp: number;
  guardFainted: boolean;
}

export async function upsertMyArea0Estate(
  user: User,
  payload: UpsertMyEstatePayload
): Promise<void> {
  const path = `area0Estates/${user.uid}`;
  const ref = doc(db, 'area0Estates', user.uid);
  const cleanName = (payload.ownerName || 'Trainer').trim().slice(0, 30) || 'Trainer';
  const houseX = Math.max(24, Math.min(2208, Math.round(payload.houseX)));
  const houseY = Math.max(24, Math.min(2494, Math.round(payload.houseY)));
  const gardenX = Math.max(34, Math.min(2112, Math.round(payload.gardenX)));
  const gardenY = Math.max(34, Math.min(2412, Math.round(payload.gardenY)));
  const cleanPlots = sanitizePlots(payload.gardenPlots);
  const cleanInventory = sanitizeInventory(payload.homeInventory);
  const cleanWorker = payload.workerSpeciesId ? payload.workerSpeciesId.slice(0, 40) : null;
  const cleanGuard = sanitizeGuard(payload.guardPokemon);
  const cleanGuardFainted = Boolean(cleanGuard && (payload.guardFainted || payload.guardHp <= 0));
  const cleanGuardHp = cleanGuard
    ? cleanGuardFainted
      ? 0
      : Math.max(0, Math.min(cleanGuard.maxHp, Math.round(payload.guardHp)))
    : 0;

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        ownerUid: user.uid,
        ownerName: cleanName,
        houseX,
        houseY,
        gardenX,
        gardenY,
        gardenPlots: cleanPlots,
        homeInventory: cleanInventory,
        workerSpeciesId: cleanWorker,
        guardPokemon: cleanGuard,
        guardHp: cleanGuardHp,
        guardFainted: cleanGuardFainted,
        lastRaidedBy: null,
        lastRaidedAt: 0,
        isPublic: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        ownerName: cleanName,
        houseX,
        houseY,
        gardenX,
        gardenY,
        gardenPlots: cleanPlots,
        homeInventory: cleanInventory,
        workerSpeciesId: cleanWorker,
        guardPokemon: cleanGuard,
        guardHp: cleanGuardHp,
        guardFainted: cleanGuardFainted,
        isPublic: true,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function damageEstateGuard(
  targetOwnerUid: string,
  nextGuardHp: number,
  fainted: boolean
): Promise<void> {
  const path = `area0Estates/${targetOwnerUid}`;
  const ref = doc(db, 'area0Estates', targetOwnerUid);
  const cleanHp = Math.max(0, Math.round(nextGuardHp));
  const cleanFainted = Boolean(fainted || cleanHp <= 0);
  try {
    await updateDoc(ref, {
      guardHp: cleanFainted ? 0 : cleanHp,
      guardFainted: cleanFainted,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function lootEstateFarming(
  targetOwnerUid: string,
  raiderName: string,
  mode: 'GARDEN' | 'INVENTORY' | 'ALL'
): Promise<{ lootedBerries: Record<string, number>; lootedPlotCount: number }> {
  const path = `area0Estates/${targetOwnerUid}`;
  const ref = doc(db, 'area0Estates', targetOwnerUid);
  const cleanRaider = (raiderName || 'Penjarah').trim().slice(0, 30) || 'Penjarah';

  try {
    return await runTransaction(db, async (tx) => {
      const snap = await tx.get(ref);
      if (!snap.exists()) {
        throw new Error('Rumah dan lahan pemain ini tidak ditemukan.');
      }
      const estate = parseEstateDoc(snap.id, snap.data());
      if (estate.guardPokemon && !estate.guardFainted) {
        throw new Error('Penjaga rumah masih aktif! Kalahkan sampai pingsan terlebih dahulu.');
      }

      const lootedBerries: Record<string, number> = {};
      let lootedPlotCount = 0;

      const nextPlots = estate.gardenPlots.map((p) => {
        if ((mode === 'GARDEN' || mode === 'ALL') && p.berryId && p.readyToHarvest) {
          lootedPlotCount += 1;
          lootedBerries[p.berryId] = (lootedBerries[p.berryId] || 0) + 2;
          return {
            index: p.index,
            berryId: null,
            progress: 0,
            watered: false,
            readyToHarvest: false,
          };
        }
        return p;
      });

      let nextHomeInventory = { ...estate.homeInventory };
      if (mode === 'INVENTORY' || mode === 'ALL') {
        for (const [bId, qty] of Object.entries(estate.homeInventory)) {
          if (qty > 0) {
            lootedBerries[bId] = (lootedBerries[bId] || 0) + qty;
          }
        }
        nextHomeInventory = {};
      }

      const totalLooted = Object.values(lootedBerries).reduce((sum, n) => sum + n, 0);
      if (totalLooted <= 0) {
        return { lootedBerries: {}, lootedPlotCount: 0 };
      }

      const nextRaidedAt = Math.max(Date.now(), (estate.lastRaidedAt || 0) + 1);
      tx.update(ref, {
        gardenPlots: nextPlots,
        homeInventory: nextHomeInventory,
        lastRaidedBy: cleanRaider,
        lastRaidedAt: nextRaidedAt,
        updatedAt: serverTimestamp(),
      });

      return { lootedBerries, lootedPlotCount };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
