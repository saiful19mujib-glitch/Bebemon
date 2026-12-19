import React, { useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import { AlertTriangle, Archive, Shield, ShieldOff, Sprout, Swords, X } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { BERRY_MAP, FUSION_FORMS, POKEMON_SPECIES } from '../data/gameData';
import { Area0Estate, FusionFormId } from '../types/game';

interface VisitEstateModalProps {
  estate: Area0Estate;
  authUser: User | null;
  onClose: () => void;
  onFightGuard: (estate: Area0Estate) => void;
  onLootEstate: (estate: Area0Estate, mode: 'GARDEN' | 'INVENTORY' | 'ALL') => Promise<void>;
}

function resolveGuardMeta(speciesId: string): { name: string; spritePath: string } {
  const regular = POKEMON_SPECIES[speciesId];
  if (regular) {
    return { name: regular.name, spritePath: regular.spritePath };
  }
  const fusion = FUSION_FORMS[speciesId as FusionFormId];
  if (fusion) {
    return { name: fusion.name, spritePath: fusion.spritePath };
  }
  return { name: 'Penjaga', spritePath: POKEMON_SPECIES.pikachu.spritePath };
}

export const VisitEstateModal: React.FC<VisitEstateModalProps> = ({
  estate,
  authUser,
  onClose,
  onFightGuard,
  onLootEstate,
}) => {
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const hasGuard = Boolean(estate.guardPokemon);
  const guardActive = Boolean(estate.guardPokemon && !estate.guardFainted);
  const guardMeta = estate.guardPokemon
    ? resolveGuardMeta(estate.guardPokemon.speciesId)
    : null;

  const { readyPlots, growingCount, gardenBreakdown } = useMemo(() => {
    const ready = estate.gardenPlots.filter((p) => p.readyToHarvest && p.berryId);
    const growing = estate.gardenPlots.filter((p) => p.berryId && !p.readyToHarvest).length;
    const map: Record<string, number> = {};
    for (const p of ready) {
      if (!p.berryId) continue;
      map[p.berryId] = (map[p.berryId] || 0) + 2;
    }
    return { readyPlots: ready, growingCount: growing, gardenBreakdown: map };
  }, [estate.gardenPlots]);

  const inventoryEntries = useMemo(
    () =>
      Object.entries(estate.homeInventory)
        .filter(([, qty]) => qty > 0)
        .sort((a, b) => b[1] - a[1]),
    [estate.homeInventory]
  );

  const totalGardenBerries = Object.values(gardenBreakdown).reduce((s, n) => s + n, 0);
  const totalInvBerries = inventoryEntries.reduce((s, [, n]) => s + n, 0);
  const canLoot = Boolean(authUser) && !guardActive;

  const triggerLoot = async (mode: 'GARDEN' | 'INVENTORY' | 'ALL') => {
    if (!canLoot || busy) return;
    soundEngine.playClick();
    setBusy(true);
    setErrorMsg(null);
    try {
      await onLootEstate(estate, mode);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal menjarah lahan pemain ini.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#2B2118]/55 p-4">
      <div className="w-full max-w-2xl max-h-[88vh] flex flex-col bg-[#F7F1E3] border border-[#D9CCB4] rounded-2xl shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between gap-4 px-5 py-4 bg-[#EFE6D2] border-b border-[#D9CCB4]">
          <div className="min-w-0">
            <h2 className="font-display text-lg font-bold text-[#4A3728] truncate">
              Rumah &amp; Lahan {estate.ownerName}
            </h2>
            <p className="text-xs text-[#7A6652] truncate">
              Inspeksi atau jarah hasil pertanian di Area 00
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onClose();
            }}
            aria-label="Tutup"
            className="p-2 rounded-lg bg-[#F7F1E3] border border-[#D9CCB4] text-[#4A3728] hover:bg-[#E5D8BC] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto parchment-scroll p-5 space-y-4">
          {!authUser && (
            <div className="flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>
                Masuk dengan Akun Google terlebih dahulu untuk melawan penjaga atau menjarah lahan pemain lain.
              </span>
            </div>
          )}

          {errorMsg && (
            <div className="rounded-xl border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs text-red-800">
              {errorMsg}
            </div>
          )}

          {/* Status Penjaga Rumah */}
          <div className="rounded-xl border border-[#D9CCB4] bg-[#FFFDF8] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#4A3728]">
                {guardActive ? (
                  <Shield className="w-4 h-4 text-[#D94E41]" />
                ) : (
                  <ShieldOff className="w-4 h-4 text-[#2F855A]" />
                )}
                <span>Status Penjaga Rumah</span>
              </div>
              <span
                className={`text-xs font-bold ${
                  guardActive ? 'text-[#D94E41]' : 'text-[#2F855A]'
                }`}
              >
                {guardActive
                  ? 'Aktif Melindungi'
                  : hasGuard
                    ? 'Pingsan (Terbuka Dijarah)'
                    : 'Tidak Dijaga'}
              </span>
            </div>

            {estate.guardPokemon && guardMeta ? (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={guardMeta.spritePath}
                    alt={guardMeta.name}
                    referrerPolicy="no-referrer"
                    className={`w-12 h-12 object-contain shrink-0 ${
                      estate.guardFainted ? 'grayscale opacity-60' : ''
                    }`}
                  />
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[#4A3728]">
                      {guardMeta.name} ·{' '}
                      <span className="text-[#D94E41] tabular-nums">
                        Lv.{estate.guardPokemon.level}
                      </span>
                    </div>
                    <div className="text-xs text-[#7A6652] tabular-nums">
                      HP {estate.guardFainted ? 0 : estate.guardHp}/{estate.guardPokemon.maxHp} · ATK{' '}
                      {estate.guardPokemon.atk} · DEF {estate.guardPokemon.def}
                    </div>
                  </div>
                </div>

                {guardActive && (
                  <button
                    type="button"
                    disabled={!authUser}
                    onClick={() => {
                      soundEngine.playBattleStart();
                      onFightGuard(estate);
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#D94E41] text-white text-xs font-bold hover:bg-[#B83D32] disabled:opacity-40 cursor-pointer"
                  >
                    <Swords className="w-4 h-4" />
                    <span>Lawan Penjaga Rumah</span>
                  </button>
                )}
              </div>
            ) : (
              <p className="text-xs text-[#7A6652]">
                Pemilik rumah belum menugaskan Pokémon Penjaga. Kamu bisa langsung menjarah hasil panen dan inventori rumah.
              </p>
            )}

            {guardActive && (
              <p className="text-[11px] font-medium text-[#D94E41]">
                Kalahkan Penjaga Rumah sampai pingsan untuk membuka akses penjarahan lahan &amp; inventori rumah!
              </p>
            )}
          </div>

          {/* Hasil Panen di Lahan 5x5 */}
          <div className="rounded-xl border border-[#D9CCB4] bg-[#FFFDF8] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#2F855A]">
                <Sprout className="w-4 h-4" />
                <span>Lahan 5×5 ({readyPlots.length} Petak Siap Panen · {growingCount} Tumbuh)</span>
              </div>
              <button
                type="button"
                disabled={!canLoot || busy || totalGardenBerries === 0}
                onClick={() => void triggerLoot('GARDEN')}
                className="px-3 py-1.5 rounded-lg bg-[#D94E41] text-white text-xs font-semibold hover:bg-[#B83D32] disabled:opacity-40 cursor-pointer"
              >
                Jarah Lahan ({totalGardenBerries})
              </button>
            </div>

            {totalGardenBerries === 0 ? (
              <p className="text-xs text-[#7A6652]">
                Belum ada tanaman siap panen di lahan {estate.ownerName}.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {Object.entries(gardenBreakdown).map(([berryId, qty]) => {
                  const berry = BERRY_MAP[berryId];
                  return (
                    <span
                      key={berryId}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#EFE6D2] border border-[#D9CCB4] text-xs font-semibold text-[#4A3728] tabular-nums"
                    >
                      <span>{berry?.name || berryId}</span>
                      <span className="text-[#2F855A]">×{qty}</span>
                    </span>
                  );
                })}
              </div>
            )}
          </div>

          {/* Inventori Rumah */}
          <div className="rounded-xl border border-[#D9CCB4] bg-[#FFFDF8] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#B45309]">
                <Archive className="w-4 h-4" />
                <span>Inventori Rumah ({totalInvBerries} Berry)</span>
              </div>
              <button
                type="button"
                disabled={!canLoot || busy || totalInvBerries === 0}
                onClick={() => void triggerLoot('INVENTORY')}
                className="px-3 py-1.5 rounded-lg bg-[#B45309] text-white text-xs font-semibold hover:bg-[#92400E] disabled:opacity-40 cursor-pointer"
              >
                Jarah Inventori ({totalInvBerries})
              </button>
            </div>

            {inventoryEntries.length === 0 ? (
              <p className="text-xs text-[#7A6652]">
                Inventori rumah {estate.ownerName} kosong.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {inventoryEntries.map(([berryId, qty]) => {
                  const berry = BERRY_MAP[berryId];
                  return (
                    <span
                      key={berryId}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#EFE6D2] border border-[#D9CCB4] text-xs font-semibold text-[#4A3728] tabular-nums"
                    >
                      <span>{berry?.name || berryId}</span>
                      <span className="text-[#B45309]">×{qty}</span>
                    </span>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="px-5 py-3.5 bg-[#EFE6D2] border-t border-[#D9CCB4] flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onClose();
            }}
            className="px-4 py-2 rounded-xl border border-[#D9CCB4] bg-[#F7F1E3] text-xs font-semibold text-[#4A3728] hover:bg-[#E5D8BC] cursor-pointer"
          >
            Tutup
          </button>
          <button
            type="button"
            disabled={!canLoot || busy || totalGardenBerries + totalInvBerries === 0}
            onClick={() => void triggerLoot('ALL')}
            className="px-4 py-2 rounded-xl bg-[#D94E41] text-white text-xs font-bold hover:bg-[#B83D32] disabled:opacity-40 cursor-pointer"
          >
            {busy
              ? 'Menjarah…'
              : `Jarah Semua (${totalGardenBerries + totalInvBerries} Berry)`}
          </button>
        </div>
      </div>
    </div>
  );
};
