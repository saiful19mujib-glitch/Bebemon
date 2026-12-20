import React, { useEffect, useState } from 'react';
import {
  Archive,
  ArrowRightLeft,
  BedDouble,
  BookOpen,
  Coins,
  Heart,
  Shield,
  Swords,
  Users,
  X,
} from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import {
  BERRIES,
  BERRY_MAP,
  BUILDINGS,
  FUSION_FORMS,
  IMPROVE_CARDS,
  IMPROVE_CARD_ORDER,
  MAX_MEGA_FUSION_LEVEL,
  MAX_POKEMON_LEVEL,
  POKEMON_LEVEL_STEP,
  POKE_BALLS,
  POKEMON_SPECIES,
  RENTED_FARM_BASE_CELLS,
  RENTED_FARM_BASE_PRICE,
  RENTED_FARM_EXTRA_CELL_PRICE,
  RENTED_FARM_SEASON_DAYS,
  TRAINING_PACKAGES,
  TYPE_CHART,
  getPokemonCategoryBySpeciesId,
  getPokemonCategoryColor,
  getPokemonCategoryLabel,
  getTypeBadgeColor,
} from '../data/gameData';
import {
  Area2EFarmBounds,
  BallId,
  BerryCategory,
  BuildingId,
  FusionFormId,
  GameStateData,
  ImproveCardId,
  MoveDef,
  PokemonCategory,
  PokemonType,
} from '../types/game';
import { SEASON_NAMES } from '../utils/saveManager';
import { ImproveCardArtwork } from './ImproveCardArtwork';

function renderBerrySwatchStyle(color: string, dualColor?: string): React.CSSProperties {
  if (dualColor) {
    return {
      background: `linear-gradient(135deg, ${color} 50%, ${dualColor} 50%)`,
      border: '1px solid #4A3728',
    };
  }
  return { backgroundColor: color };
}

function resolvePokemonSpeciesMeta(speciesId: string): {
  name: string;
  types: PokemonType[];
  spritePath: string;
  moves: MoveDef[];
  maxLevel: number;
  category: PokemonCategory | 'fusion';
  categoryLabel: 'Basic' | 'Median' | 'Strong' | 'Fusion';
} {
  const regular = POKEMON_SPECIES[speciesId];
  if (regular) {
    return {
      name: regular.name,
      types: regular.types,
      spritePath: regular.spritePath,
      moves: regular.moves,
      maxLevel: MAX_POKEMON_LEVEL,
      category: regular.category,
      categoryLabel: getPokemonCategoryLabel(regular.category) as 'Basic' | 'Median' | 'Strong',
    };
  }
  const fusion = FUSION_FORMS[speciesId as FusionFormId];
  if (fusion) {
    return {
      name: fusion.name,
      types: fusion.types,
      spritePath: fusion.spritePath,
      moves: fusion.moves,
      maxLevel: MAX_MEGA_FUSION_LEVEL,
      category: 'fusion',
      categoryLabel: 'Fusion',
    };
  }
  const fallback = POKEMON_SPECIES.pikachu;
  return {
    name: fallback.name,
    types: fallback.types,
    spritePath: fallback.spritePath,
    moves: fallback.moves,
    maxLevel: MAX_POKEMON_LEVEL,
    category: fallback.category,
    categoryLabel: getPokemonCategoryLabel(fallback.category) as 'Basic' | 'Median' | 'Strong',
  };
}

interface BuildingModalsProps {
  buildingId: BuildingId;
  initialPlotIndex?: number;
  selectedArea2EFarm?: Area2EFarmBounds | null;
  gameState: GameStateData;
  onClose: () => void;
  onHealAndSleep: (skipToMorning: boolean) => void;
  onMoveHomeItemToBag: (berryId: string, amount: number) => void;
  onSetWorkerPokemon: (uid: string | null) => void;
  onSetGuardPokemon: (uid: string | null) => void;
  onHealGuardPokemon: () => void;
  onBuySeed: (berryId: string, qty: number) => void;
  onSellSeed: (berryId: string, qty: number) => void;
  onHealTeamFree: () => void;
  onBuyBall: (ballId: BallId, qty: number) => void;
  onSellBall: (ballId: BallId, qty: number) => void;
  onBuyImproveCard: (cardId: ImproveCardId, qty: number) => void;
  onBuyBerry: (berryId: string, qty: number) => void;
  onSellBerry: (berryId: string, qty: number) => void;
  onTrainPokemonExp: (uid: string, expGain: number, costCoins: number) => void;
  onSetActivePokemon: (uid: string) => void;
  onSwapTeamStorage: (fromTeamUid: string | null, fromStorageUid: string | null) => void;
  onRentLand: (days: number, cost: number) => void;
  onPlantRentedSeed: (plotIndex: number, berryId: string) => void;
  onWaterRentedPlot: (plotIndex: number) => void;
  onHarvestRentedPlot: (plotIndex: number) => void;
  onWaterAllRentedPlots: () => void;
  onHarvestAllRentedPlots: () => void;
}

export const BuildingModals: React.FC<BuildingModalsProps> = ({
  buildingId,
  initialPlotIndex,
  selectedArea2EFarm,
  gameState,
  onClose,
  onHealAndSleep,
  onMoveHomeItemToBag,
  onSetWorkerPokemon,
  onSetGuardPokemon,
  onHealGuardPokemon,
  onBuySeed,
  onSellSeed,
  onHealTeamFree,
  onBuyBall,
  onSellBall,
  onBuyImproveCard,
  onBuyBerry,
  onSellBerry,
  onTrainPokemonExp,
  onSetActivePokemon,
  onSwapTeamStorage,
  onRentLand,
  onPlantRentedSeed,
  onWaterRentedPlot,
  onHarvestRentedPlot,
  onWaterAllRentedPlots,
  onHarvestAllRentedPlots,
}) => {
  const building = BUILDINGS[buildingId];
  const [rumahTab, setRumahTab] = useState<'REST' | 'INVENTORY' | 'WORKER'>('REST');
  const [centerTab, setCenterTab] = useState<'HEAL' | 'BALLS' | 'CARDS' | 'BERRIES'>('HEAL');
  const [trainingTab, setTrainingTab] = useState<'TRAINING' | 'TEAM' | 'MOVES'>('TRAINING');
  const [trainingTeamView, setTrainingTeamView] = useState<'ACTIVE' | 'STORAGE'>('ACTIVE');
  const [trainingCategoryFilter, setTrainingCategoryFilter] = useState<'ALL' | PokemonCategory>('ALL');
  const [marketFilter, setMarketFilter] = useState<'ALL' | BerryCategory>('ALL');
  const [selectedTrainUid, setSelectedTrainUid] = useState(
    gameState.activePokemonUid || gameState.team[0]?.uid || ''
  );
  const [selectedMovePokeUid, setSelectedMovePokeUid] = useState(
    gameState.activePokemonUid || gameState.team[0]?.uid || ''
  );
  const defaultRentedPlotIndex = (() => {
    if (initialPlotIndex !== undefined) return initialPlotIndex;
    const readyPlot = gameState.rentedGardenPlots.find((p) => p.readyToHarvest);
    if (readyPlot) return readyPlot.index;
    const emptyPlot = gameState.rentedGardenPlots.find((p) => !p.berryId);
    if (emptyPlot) return emptyPlot.index;
    return 0;
  })();

  const [selectedRentedPlotIndex, setSelectedRentedPlotIndex] = useState<number | null>(
    defaultRentedPlotIndex
  );

  useEffect(() => {
    if (buildingId === 'lahan_sewa_00' && initialPlotIndex !== undefined) {
      setSelectedRentedPlotIndex(initialPlotIndex);
    }
  }, [buildingId, initialPlotIndex]);

  const allOwnedPokemon = [...gameState.team, ...gameState.storage];

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#2B2118]/55 p-4">
      <div className="w-full max-w-4xl max-h-[88vh] flex flex-col bg-[#F7F1E3] border border-[#D9CCB4] rounded-2xl shadow-2xl overflow-hidden">
        {/* Header Bangunan */}
        <div className="flex items-center justify-between gap-4 px-5 py-4 bg-[#EFE6D2] border-b border-[#D9CCB4]">
          <div className="min-w-0">
            <h2 className="font-display text-lg font-bold text-[#4A3728] truncate">
              {building.name}
            </h2>
            <p className="text-xs text-[#7A6652] truncate">{building.subtitle}</p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#B45309] tabular-nums">
              <Coins className="w-4 h-4" />
              <span>{gameState.coins.toLocaleString('id-ID')} Koin</span>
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
        </div>

        {/* Isi Modal Sesuai Bangunan */}
        <div className="flex-1 overflow-y-auto parchment-scroll p-5 space-y-4">
          {buildingId === 'rumah_player' && (
            <>
              <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#EFE6D2] rounded-xl border border-[#D9CCB4]">
                {[
                  { id: 'REST' as const, label: 'Istirahat' },
                  { id: 'INVENTORY' as const, label: 'Inventori Rumah' },
                  { id: 'WORKER' as const, label: 'Tugas Pokémon (2)' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setRumahTab(t.id);
                    }}
                    className={`py-2 px-3 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                      rumahTab === t.id
                        ? 'bg-[#F7F1E3] text-[#4A3728] shadow-sm border border-[#D9CCB4]'
                        : 'text-[#7A6652] hover:text-[#4A3728]'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {rumahTab === 'REST' && (
                <div className="space-y-4">
                  <p className="text-sm text-[#4A3728]">
                    Beristirahat di Rumah Player akan memulihkan penuh HP seluruh tim Pokémon Anda. Pilih tidur hingga pagi untuk mempercepat hari dan pertumbuhan tanaman kebun.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => onHealAndSleep(false)}
                      className="inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#2F855A] text-white text-sm font-semibold hover:bg-[#276749] cursor-pointer"
                    >
                      <Heart className="w-4 h-4" />
                      <span>Pulihkan Tim Sekarang</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onHealAndSleep(true)}
                      className="inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#4A3728] text-[#FFFBEB] text-sm font-semibold hover:bg-[#3A2B1F] cursor-pointer"
                    >
                      <BedDouble className="w-4 h-4" />
                      <span>Tidur Hingga Pagi (07:00)</span>
                    </button>
                  </div>
                </div>
              )}

              {rumahTab === 'INVENTORY' && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-xs text-[#7A6652]">
                    <Archive className="w-4 h-4" />
                    <span>
                      Hasil panen 2× dari Kebun 25 Petak disimpan otomatis ke Inventori Rumah. Pindahkan ke Tas untuk dipakai di pertarungan atau dijual di Poke Center & Mart.
                    </span>
                  </div>
                  <div className="divide-y divide-[#D9CCB4] border border-[#D9CCB4] rounded-xl bg-[#FFFDF8]">
                    {BERRIES.filter((b) => (gameState.homeInventory[b.id] || 0) > 0).length === 0 ? (
                      <div className="p-6 text-center text-sm text-[#7A6652]">
                        Inventori Rumah masih kosong. Panen Berry di kebun Area 00 untuk mengisinya!
                      </div>
                    ) : (
                      BERRIES.filter((b) => (gameState.homeInventory[b.id] || 0) > 0).map((b) => {
                        const qty = gameState.homeInventory[b.id] || 0;
                        return (
                          <div
                            key={b.id}
                            className="flex items-center justify-between gap-3 px-4 py-3"
                          >
                            <div>
                              <div className="text-sm font-semibold text-[#4A3728]">
                                {b.name} ·{' '}
                                <span className="tabular-nums text-[#2F855A]">{qty} buah</span>
                              </div>
                              <div className="text-xs text-[#7A6652] tabular-nums">
                                {`Pulihkan ${b.healAmount} HP · Harga jual ${b.berrySellPrice} Koin`}
                              </div>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() => onMoveHomeItemToBag(b.id, 1)}
                                className="px-3 py-1.5 rounded-lg bg-[#EFE6D2] border border-[#D9CCB4] text-xs font-semibold text-[#4A3728] hover:bg-[#E5D8BC] cursor-pointer whitespace-nowrap"
                              >
                                Ambil 1
                              </button>
                              <button
                                type="button"
                                onClick={() => onMoveHomeItemToBag(b.id, qty)}
                                className="px-3 py-1.5 rounded-lg bg-[#2F855A] text-white text-xs font-semibold hover:bg-[#276749] cursor-pointer whitespace-nowrap"
                              >
                                Ambil Semua
                              </button>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              )}

              {rumahTab === 'WORKER' && (() => {
                const workerPoke = allOwnedPokemon.find((p) => p.uid === gameState.workerPokemonUid) || null;
                const guardPoke = allOwnedPokemon.find((p) => p.uid === gameState.guardPokemonUid) || null;
                const workerMeta = workerPoke ? resolvePokemonSpeciesMeta(workerPoke.speciesId) : null;
                const guardMeta = guardPoke ? resolvePokemonSpeciesMeta(guardPoke.speciesId) : null;

                return (
                  <div className="space-y-4">
                    <div className="rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
                      Pokémon yang sedang bertugas sebagai <strong>Pekerja Kebun</strong> atau <strong>Penjaga Rumah</strong> otomatis keluar dari Tas/Tim dan tidak dapat dibawa berpetualang sampai ditarik kembali.
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {/* Slot 1: Pekerja Kebun */}
                      <div className="rounded-xl border border-[#D9CCB4] bg-[#FFFDF8] p-3.5 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold uppercase tracking-wide text-[#2F855A]">
                            Tugas 1 · Pekerja Kebun
                          </span>
                          {workerPoke && (
                            <button
                              type="button"
                              onClick={() => onSetWorkerPokemon(null)}
                              className="px-2.5 py-1 rounded-md border border-[#D9CCB4] bg-[#EFE6D2] text-[11px] font-semibold text-[#4A3728] hover:bg-[#E5D8BC] cursor-pointer"
                            >
                              Tarik Tugas
                            </button>
                          )}
                        </div>
                        <p className="text-[11px] text-[#7A6652]">
                          Menyiram dan memanen 25 petak kebun Area 00 otomatis ke Inventori Rumah.
                        </p>
                        {workerPoke && workerMeta ? (
                          <div className="flex items-center gap-2.5 pt-1">
                            <img
                              src={workerMeta.spritePath}
                              alt={workerMeta.name}
                              referrerPolicy="no-referrer"
                              className="w-10 h-10 object-contain shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="text-sm font-bold text-[#4A3728] truncate">
                                {workerMeta.name} · Lv.{workerPoke.level}
                              </div>
                              <div className="text-[11px] text-[#2F855A] font-semibold">
                                Aktif merawat kebun (Di luar Tim)
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="text-xs text-[#7A6652] italic pt-1">
                            Belum ada Pekerja Kebun yang ditugaskan.
                          </div>
                        )}
                      </div>

                      {/* Slot 2: Penjaga Rumah */}
                      <div className="rounded-xl border border-[#D9CCB4] bg-[#FFFDF8] p-3.5 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wide text-[#D94E41]">
                            <Shield className="w-3.5 h-3.5" />
                            Tugas 2 · Penjaga Rumah
                          </span>
                          {guardPoke && (
                            <button
                              type="button"
                              onClick={() => onSetGuardPokemon(null)}
                              className="px-2.5 py-1 rounded-md border border-[#D9CCB4] bg-[#EFE6D2] text-[11px] font-semibold text-[#4A3728] hover:bg-[#E5D8BC] cursor-pointer"
                            >
                              Tarik Tugas
                            </button>
                          )}
                        </div>
                        <p className="text-[11px] text-[#7A6652]">
                          Melindungi lahan &amp; inventori dari penjarah lain + memberi bonus +1 hasil panen!
                        </p>
                        {guardPoke && guardMeta ? (
                          <div className="flex items-center justify-between gap-2 pt-1">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <img
                                src={guardMeta.spritePath}
                                alt={guardMeta.name}
                                referrerPolicy="no-referrer"
                                className={`w-10 h-10 object-contain shrink-0 ${
                                  gameState.guardFainted ? 'grayscale opacity-60' : ''
                                }`}
                              />
                              <div className="min-w-0">
                                <div className="text-sm font-bold text-[#4A3728] truncate">
                                  {guardMeta.name} · Lv.{guardPoke.level}
                                </div>
                                <div
                                  className={`text-[11px] font-semibold tabular-nums ${
                                    gameState.guardFainted ? 'text-red-600' : 'text-[#2F855A]'
                                  }`}
                                >
                                  {gameState.guardFainted
                                    ? 'Pingsan! Perlu dipulihkan'
                                    : `Siaga · HP ${guardPoke.hp}/${guardPoke.maxHp}`}
                                </div>
                              </div>
                            </div>
                            {(gameState.guardFainted || guardPoke.hp < guardPoke.maxHp) && (
                              <button
                                type="button"
                                onClick={onHealGuardPokemon}
                                className="px-2.5 py-1.5 rounded-lg bg-[#2F855A] text-white text-[11px] font-semibold hover:bg-[#276749] cursor-pointer shrink-0"
                              >
                                Pulihkan
                              </button>
                            )}
                          </div>
                        ) : (
                          <div className="text-xs text-[#7A6652] italic pt-1">
                            Rumah tidak dijaga — pemain lain dapat langsung menjarah!
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="text-xs font-bold text-[#4A3728]">
                        Daftar Pokémon Milik Anda ({allOwnedPokemon.length})
                      </div>
                      {allOwnedPokemon.map((poke) => {
                        const meta = resolvePokemonSpeciesMeta(poke.speciesId);
                        const isWorker = gameState.workerPokemonUid === poke.uid;
                        const isGuard = gameState.guardPokemonUid === poke.uid;
                        const inTeam = gameState.team.some((t) => t.uid === poke.uid);
                        const idleCount = allOwnedPokemon.filter(
                          (p) =>
                            p.uid !== poke.uid &&
                            p.uid !== gameState.workerPokemonUid &&
                            p.uid !== gameState.guardPokemonUid
                        ).length;
                        const wouldLeaveNoTeam = !isWorker && !isGuard && idleCount === 0;

                        return (
                          <div
                            key={poke.uid}
                            className={`w-full flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl border ${
                              isWorker
                                ? 'bg-[#FFFDF8] border-[#2F855A]'
                                : isGuard
                                  ? 'bg-[#FFFDF8] border-[#D94E41]'
                                  : 'bg-[#EFE6D2]/50 border-[#D9CCB4]'
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <img
                                src={meta.spritePath}
                                alt={meta.name}
                                referrerPolicy="no-referrer"
                                className="w-9 h-9 object-contain shrink-0"
                              />
                              <div className="min-w-0">
                                <div className="text-sm font-semibold text-[#4A3728] truncate">
                                  {meta.name} · Lv.{poke.level}
                                </div>
                                <div className="text-xs text-[#7A6652] tabular-nums">
                                  {isWorker
                                    ? 'Bertugas: Pekerja Kebun (Di luar Tim)'
                                    : isGuard
                                      ? gameState.guardFainted
                                        ? 'Bertugas: Penjaga Rumah (Pingsan)'
                                        : 'Bertugas: Penjaga Rumah (Di luar Tim)'
                                      : inTeam
                                        ? `Di Tim Aktif · HP ${poke.hp}/${poke.maxHp}`
                                        : `Di Kotak Penyimpanan · HP ${poke.hp}/${poke.maxHp}`}
                                </div>
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                              {isWorker ? (
                                <button
                                  type="button"
                                  onClick={() => onSetWorkerPokemon(null)}
                                  className="px-3 py-1.5 rounded-lg border border-[#2F855A] bg-[#2F855A] text-white text-xs font-semibold hover:bg-[#276749] cursor-pointer"
                                >
                                  Tarik Pekerja
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  disabled={isGuard || wouldLeaveNoTeam}
                                  onClick={() => onSetWorkerPokemon(poke.uid)}
                                  className="px-3 py-1.5 rounded-lg border border-[#D9CCB4] bg-[#FFFDF8] text-[#4A3728] text-xs font-semibold hover:bg-[#EFE6D2] disabled:opacity-40 cursor-pointer"
                                >
                                  Jadi Pekerja Kebun
                                </button>
                              )}

                              {isGuard ? (
                                <button
                                  type="button"
                                  onClick={() => onSetGuardPokemon(null)}
                                  className="px-3 py-1.5 rounded-lg border border-[#D94E41] bg-[#D94E41] text-white text-xs font-semibold hover:bg-[#B83D32] cursor-pointer"
                                >
                                  Tarik Penjaga
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  disabled={isWorker || wouldLeaveNoTeam}
                                  onClick={() => onSetGuardPokemon(poke.uid)}
                                  className="px-3 py-1.5 rounded-lg border border-[#D9CCB4] bg-[#FFFDF8] text-[#4A3728] text-xs font-semibold hover:bg-[#EFE6D2] disabled:opacity-40 cursor-pointer"
                                >
                                  Jadi Penjaga Rumah
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}


            </>
          )}

          {buildingId === 'poke_market' && (() => {
            const alamCount = BERRIES.filter((b) => b.category === 'alam').length;
            const musimanCount = BERRIES.filter((b) => b.category === 'musiman').length;
            return (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs text-[#7A6652]">
                  Beli dan jual {BERRIES.length} bibit Berry ({alamCount} Alam &amp; {musimanCount} Musiman).
                </p>
                <div className="flex flex-wrap gap-1 p-1 bg-[#EFE6D2] rounded-lg border border-[#D9CCB4]">
                  {[
                    { id: 'ALL' as const, label: `Semua (${BERRIES.length})` },
                    { id: 'alam' as const, label: `Alam (${alamCount})` },
                    { id: 'musiman' as const, label: `Musiman (${musimanCount})` },
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setMarketFilter(f.id);
                      }}
                      className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
                        marketFilter === f.id
                          ? 'bg-[#F7F1E3] text-[#4A3728] shadow-sm'
                          : 'text-[#7A6652]'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="divide-y divide-[#D9CCB4] border border-[#D9CCB4] rounded-xl bg-[#FFFDF8]">
                {BERRIES.filter((b) => marketFilter === 'ALL' || b.category === marketFilter).map(
                  (b) => {
                    const ownedSeed = gameState.bag.seeds[b.id] || 0;
                    const seasonText = b.preferredSeason
                      ? `Musim ${SEASON_NAMES[['semi', 'panas', 'gugur', 'salju'].indexOf(b.preferredSeason)]}`
                      : 'Semua Musim';
                    return (
                      <div
                        key={b.id}
                        className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className="w-3.5 h-3.5 rounded-full shrink-0"
                            style={renderBerrySwatchStyle(b.color, b.dualColor)}
                          />
                          <div className="min-w-0">
                            <div className="text-sm font-semibold text-[#4A3728]">
                              Bibit {b.name} ·{' '}
                              <span className="text-xs font-medium text-[#7A6652] tabular-nums">
                                Dimiliki: {ownedSeed}
                              </span>
                            </div>
                            <div className="text-xs text-[#7A6652] tabular-nums">
                              {seasonText} · Beli {b.seedPrice} Koin · Jual {Math.max(1, Math.floor(b.seedPrice * 0.5))} Koin
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            disabled={gameState.coins < b.seedPrice}
                            onClick={() => onBuySeed(b.id, 1)}
                            className="px-2.5 py-1.5 rounded-lg bg-[#2F855A] text-white text-xs font-semibold hover:bg-[#276749] disabled:opacity-40 cursor-pointer whitespace-nowrap"
                          >
                            Beli 1
                          </button>
                          <button
                            type="button"
                            disabled={gameState.coins < b.seedPrice * 5}
                            onClick={() => onBuySeed(b.id, 5)}
                            className="px-2.5 py-1.5 rounded-lg bg-[#2F855A] text-white text-xs font-semibold hover:bg-[#276749] disabled:opacity-40 cursor-pointer whitespace-nowrap"
                          >
                            Beli 5
                          </button>
                          <button
                            type="button"
                            disabled={ownedSeed < 1}
                            onClick={() => onSellSeed(b.id, 1)}
                            className="px-2.5 py-1.5 rounded-lg bg-[#EFE6D2] border border-[#D9CCB4] text-[#4A3728] text-xs font-semibold hover:bg-[#E5D8BC] disabled:opacity-40 cursor-pointer whitespace-nowrap"
                          >
                            Jual 1
                          </button>
                        </div>
                      </div>
                    );
                  }
                )}
              </div>
            </>
            );
          })()}

          {(buildingId === 'poke_center_mart' || buildingId === 'poke_center_mart_2d') && (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 bg-[#EFE6D2] rounded-xl border border-[#D9CCB4]">
                {[
                  { id: 'HEAL' as const, label: 'Pulihkan HP Gratis' },
                  { id: 'BALLS' as const, label: '3 Jenis Poké Ball' },
                  { id: 'CARDS' as const, label: 'Kartu Improve (3)' },
                  { id: 'BERRIES' as const, label: `${BERRIES.length} Berry` },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setCenterTab(t.id);
                    }}
                    className={`py-2 px-3 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
                      centerTab === t.id
                        ? 'bg-[#F7F1E3] text-[#4A3728] shadow-sm border border-[#D9CCB4]'
                        : 'text-[#7A6652]'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {centerTab === 'HEAL' && (
                <div className="space-y-4">
                  <p className="text-sm text-[#4A3728]">
                    Layanan pemulihan HP gratis bagi seluruh anggota tim Pokémon Anda sebelum menantang area berikutnya.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {gameState.team.map((p) => {
                      const sp = POKEMON_SPECIES[p.speciesId];
                      return (
                        <div
                          key={p.uid}
                          className="flex items-center gap-3 p-3 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4]"
                        >
                          <img
                            src={sp.spritePath}
                            alt={sp.name}
                            referrerPolicy="no-referrer"
                            className="w-10 h-10 object-contain shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="text-sm font-semibold text-[#4A3728] truncate">
                              {sp.name} · Lv.{p.level}
                            </div>
                            <div className="text-xs text-[#7A6652] tabular-nums">
                              HP {p.hp}/{p.maxHp}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    onClick={onHealTeamFree}
                    className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-[#D94E41] text-white text-sm font-semibold hover:bg-[#C03E32] cursor-pointer"
                  >
                    <Heart className="w-4 h-4" />
                    <span>Pulihkan Seluruh Tim (Gratis)</span>
                  </button>
                </div>
              )}

              {centerTab === 'BALLS' && (
                <div className="divide-y divide-[#D9CCB4] border border-[#D9CCB4] rounded-xl bg-[#FFFDF8]">
                  {(Object.keys(POKE_BALLS) as BallId[]).map((ballId) => {
                    const ball = POKE_BALLS[ballId];
                    const owned = gameState.bag.balls[ballId] || 0;
                    return (
                      <div
                        key={ballId}
                        className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5"
                      >
                        <div className="flex items-center gap-3">
                          <img
                            src={ball.spritePath}
                            alt={ball.name}
                            referrerPolicy="no-referrer"
                            className="w-7 h-7 object-contain shrink-0"
                          />
                          <div>
                            <div className="text-sm font-semibold text-[#4A3728]">
                              {ball.name} ·{' '}
                              <span className="text-xs font-medium text-[#7A6652] tabular-nums">
                                Stok: {owned}
                              </span>
                            </div>
                            <div className="text-xs text-[#7A6652]">
                              {ball.description}
                            </div>
                            <div className="text-xs font-medium text-[#B45309] tabular-nums mt-0.5">
                              Beli {ball.buyPrice} Koin · Jual {ball.sellPrice} Koin
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            disabled={gameState.coins < ball.buyPrice}
                            onClick={() => onBuyBall(ballId, 1)}
                            className="px-3 py-1.5 rounded-lg bg-[#2F855A] text-white text-xs font-semibold hover:bg-[#276749] disabled:opacity-40 cursor-pointer whitespace-nowrap"
                          >
                            Beli 1
                          </button>
                          <button
                            type="button"
                            disabled={gameState.coins < ball.buyPrice * 5}
                            onClick={() => onBuyBall(ballId, 5)}
                            className="px-3 py-1.5 rounded-lg bg-[#2F855A] text-white text-xs font-semibold hover:bg-[#276749] disabled:opacity-40 cursor-pointer whitespace-nowrap"
                          >
                            Beli 5
                          </button>
                          <button
                            type="button"
                            disabled={owned < 1}
                            onClick={() => onSellBall(ballId, 1)}
                            className="px-3 py-1.5 rounded-lg bg-[#EFE6D2] border border-[#D9CCB4] text-[#4A3728] text-xs font-semibold hover:bg-[#E5D8BC] disabled:opacity-40 cursor-pointer whitespace-nowrap"
                          >
                            Jual 1
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {centerTab === 'CARDS' && (
                <div className="space-y-3">
                  <div className="px-3.5 py-2.5 rounded-xl bg-[#EFE6D2]/75 border border-[#D9CCB4] text-xs text-[#4A3728]">
                    Setiap kartu berisi <strong>10× pemakaian</strong> untuk mengaktifkan Improve di pertarungan Solo, Co-op, dan PvP. Stok pemakaian dapat ditumpuk saat membeli lagi.
                  </div>
                  <div className="divide-y divide-[#D9CCB4] border border-[#D9CCB4] rounded-xl bg-[#FFFDF8]">
                    {IMPROVE_CARD_ORDER.map((cardId) => {
                      const card = IMPROVE_CARDS[cardId];
                      const remainingUses = gameState.bag.cards?.[cardId] || 0;
                      return (
                        <div
                          key={cardId}
                          className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5"
                        >
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            <ImproveCardArtwork cardId={cardId} className="w-10 h-13 shrink-0" />
                            <div className="min-w-0">
                              <div className="text-sm font-semibold text-[#4A3728]">
                                {card.name} ·{' '}
                                <span
                                  className={`text-xs font-bold tabular-nums ${
                                    remainingUses > 0 ? 'text-[#2F855A]' : 'text-[#D94E41]'
                                  }`}
                                >
                                  Sisa: {remainingUses}× pakai
                                </span>
                              </div>
                              <div className="text-xs text-[#7A6652] mt-0.5">
                                {card.description}
                              </div>
                              <div className="text-xs font-semibold text-[#B45309] tabular-nums mt-1">
                                Harga: {card.buyPrice.toLocaleString('id-ID')} Koin · +{card.usesPerCard}× pakai per kartu
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              disabled={gameState.coins < card.buyPrice}
                              onClick={() => onBuyImproveCard(cardId, 1)}
                              className="px-3.5 py-2 rounded-lg bg-[#2F855A] text-white text-xs font-semibold hover:bg-[#276749] disabled:opacity-40 cursor-pointer whitespace-nowrap tabular-nums"
                            >
                              Beli 1 (+{card.usesPerCard}×)
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {centerTab === 'BERRIES' && (
                <div className="divide-y divide-[#D9CCB4] border border-[#D9CCB4] rounded-xl bg-[#FFFDF8]">
                  {BERRIES.map((b) => {
                    const owned = gameState.bag.berries[b.id] || 0;
                    const canBuyFruit = b.berryBuyPrice > 0;
                    return (
                      <div
                        key={b.id}
                        className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className="w-3.5 h-3.5 rounded-full shrink-0"
                            style={renderBerrySwatchStyle(b.color, b.dualColor)}
                          />
                          <div className="min-w-0">
                            <div className="text-sm font-semibold text-[#4A3728]">
                              {b.name} ·{' '}
                              <span className="text-xs text-[#7A6652] tabular-nums">
                                Di Tas: {owned}
                              </span>
                            </div>
                            <div className="text-xs text-[#7A6652] tabular-nums">
                              {`Pulihkan ${b.healAmount} HP · Beli ${b.berryBuyPrice} Koin · Jual ${b.berrySellPrice} Koin`}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {canBuyFruit ? (
                            <button
                              type="button"
                              disabled={gameState.coins < b.berryBuyPrice}
                              onClick={() => onBuyBerry(b.id, 1)}
                              className="px-3 py-1.5 rounded-lg bg-[#2F855A] text-white text-xs font-semibold hover:bg-[#276749] disabled:opacity-40 cursor-pointer whitespace-nowrap"
                            >
                              Beli 1
                            </button>
                          ) : (
                            <span className="px-2.5 py-1.5 text-[16.5px] leading-snug font-medium text-[#7A6652] whitespace-nowrap">
                              Hanya Kebun
                            </span>
                          )}
                          <button
                            type="button"
                            disabled={owned < 1}
                            onClick={() => onSellBerry(b.id, 1)}
                            className="px-3 py-1.5 rounded-lg bg-[#EFE6D2] border border-[#D9CCB4] text-[#4A3728] text-xs font-semibold hover:bg-[#E5D8BC] disabled:opacity-40 cursor-pointer whitespace-nowrap"
                          >
                            Jual 1
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {(buildingId === 'poke_training_center' || buildingId === 'poke_training_center_2b') && (() => {
            const activeTrainPoke =
              gameState.team.find((p) => p.uid === selectedTrainUid) ??
              gameState.team.find((p) => p.uid === gameState.activePokemonUid) ??
              gameState.team[0];
            const trainMeta = activeTrainPoke
              ? resolvePokemonSpeciesMeta(activeTrainPoke.speciesId)
              : null;
            const isMaxLevel = Boolean(
              activeTrainPoke && trainMeta && activeTrainPoke.level >= trainMeta.maxLevel
            );
            const remainingExp = activeTrainPoke
              ? Math.max(0, activeTrainPoke.nextExp - activeTrainPoke.exp)
              : 0;

            const activeMovePoke =
              allOwnedPokemon.find((p) => p.uid === selectedMovePokeUid) ??
              activeTrainPoke ??
              allOwnedPokemon[0];
            const movePokeMeta = activeMovePoke
              ? resolvePokemonSpeciesMeta(activeMovePoke.speciesId)
              : null;

            const filteredTrainTeam =
              trainingCategoryFilter === 'ALL'
                ? gameState.team
                : gameState.team.filter(
                    (p) => getPokemonCategoryBySpeciesId(p.speciesId) === trainingCategoryFilter
                  );

            const filteredTrainStorage =
              trainingCategoryFilter === 'ALL'
                ? gameState.storage
                : gameState.storage.filter(
                    (p) => getPokemonCategoryBySpeciesId(p.speciesId) === trainingCategoryFilter
                  );

            const filteredMovesPokemon =
              trainingCategoryFilter === 'ALL'
                ? allOwnedPokemon
                : allOwnedPokemon.filter(
                    (p) => getPokemonCategoryBySpeciesId(p.speciesId) === trainingCategoryFilter
                  );

            const categoryPool =
              trainingTab === 'MOVES'
                ? allOwnedPokemon
                : trainingTab === 'TEAM' && trainingTeamView === 'STORAGE'
                  ? gameState.storage
                  : gameState.team;
            const trainingCatCounts: Record<PokemonCategory, number> = {
              basic: categoryPool.filter((p) => getPokemonCategoryBySpeciesId(p.speciesId) === 'basic').length,
              median: categoryPool.filter((p) => getPokemonCategoryBySpeciesId(p.speciesId) === 'median').length,
              strong: categoryPool.filter((p) => getPokemonCategoryBySpeciesId(p.speciesId) === 'strong').length,
            };

            return (
              <div className="space-y-4">
                <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#EFE6D2] rounded-xl border border-[#D9CCB4]">
                  {[
                    { id: 'TRAINING' as const, label: 'Training EXP', icon: Swords },
                    { id: 'TEAM' as const, label: `Tim & Kotak (${gameState.team.length}/6)`, icon: Users },
                    { id: 'MOVES' as const, label: 'Daftar Jurus', icon: BookOpen },
                  ].map((tab) => {
                    const Icon = tab.icon;
                    const active = trainingTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          setTrainingTab(tab.id);
                        }}
                        className={`inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                          active
                            ? 'bg-[#F7F1E3] text-[#4A3728] shadow-sm border border-[#D9CCB4]'
                            : 'text-[#7A6652] hover:text-[#4A3728]'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5 shrink-0" />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-bold text-[#7A6652] mr-1 whitespace-nowrap">
                    Kategori:
                  </span>
                  {(
                    [
                      { id: 'ALL' as const, label: `Semua (${categoryPool.length})` },
                      { id: 'basic' as const, label: `Basic (${trainingCatCounts.basic})` },
                      { id: 'median' as const, label: `Median (${trainingCatCounts.median})` },
                      { id: 'strong' as const, label: `Strong (${trainingCatCounts.strong})` },
                    ] as const
                  ).map((cat) => {
                    const active = trainingCategoryFilter === cat.id;
                    const color = cat.id === 'ALL' ? '#4A3728' : getPokemonCategoryColor(cat.id);
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          setTrainingCategoryFilter(cat.id);
                        }}
                        aria-pressed={active}
                        style={
                          active
                            ? { backgroundColor: color, borderColor: color, color: '#FFFFFF' }
                            : undefined
                        }
                        className={`px-2.5 py-1 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors tabular-nums ${
                          active
                            ? 'border shadow-xs'
                            : 'bg-[#FFFDF8] border border-[#D9CCB4] text-[#4A3728] hover:bg-[#EFE6D2]'
                        }`}
                      >
                        {cat.label}
                      </button>
                    );
                  })}
                </div>

                {trainingTab === 'TRAINING' && (
                  <div className="space-y-4">
                    <p className="text-xs text-[#7A6652]">
                      Pilih anggota tim Pokémon Anda dan gunakan Koin untuk meningkatkan EXP serta menaikkan level secara instan (kelipatan {POKEMON_LEVEL_STEP} level) sebelum menantang area berikutnya.
                    </p>

                    {filteredTrainTeam.length === 0 ? (
                      <div className="p-4 text-center text-xs text-[#7A6652] border border-[#D9CCB4] rounded-xl bg-[#FFFDF8]">
                        Tidak ada Pokémon kategori {getPokemonCategoryLabel(trainingCategoryFilter === 'ALL' ? 'basic' : trainingCategoryFilter)} di Tim Aktif.
                      </div>
                    ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {filteredTrainTeam.map((poke) => {
                        const meta = resolvePokemonSpeciesMeta(poke.speciesId);
                        const selected = activeTrainPoke?.uid === poke.uid;
                        const isLead = poke.uid === gameState.activePokemonUid;
                        const maxed = poke.level >= meta.maxLevel;
                        return (
                          <button
                            key={poke.uid}
                            type="button"
                            onClick={() => {
                              soundEngine.playClick();
                              setSelectedTrainUid(poke.uid);
                            }}
                            className={`flex items-center gap-3 p-3 rounded-xl border text-left cursor-pointer transition-colors ${
                              selected
                                ? 'bg-[#FFFDF8] border-[#D94E41] ring-1 ring-[#D94E41]'
                                : 'bg-[#EFE6D2]/60 border-[#D9CCB4] hover:bg-[#EFE6D2]'
                            }`}
                          >
                            <img
                              src={meta.spritePath}
                              alt={meta.name}
                              referrerPolicy="no-referrer"
                              className="w-11 h-11 object-contain shrink-0"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="text-sm font-semibold text-[#4A3728] truncate">
                                {meta.name} · <span className="tabular-nums">Lv.{poke.level}</span> ·{' '}
                                <span
                                  className="text-xs font-bold whitespace-nowrap"
                                  style={{ color: getPokemonCategoryColor(meta.categoryLabel) }}
                                >
                                  {meta.categoryLabel}
                                </span>
                                {isLead && (
                                  <span className="ml-1.5 text-xs font-semibold text-[#2F855A]">
                                    (Utama)
                                  </span>
                                )}
                              </div>
                              <div className="text-xs text-[#7A6652] tabular-nums">
                                {maxed
                                  ? `Maks. Lv.${meta.maxLevel}`
                                  : `EXP ${poke.exp.toLocaleString('id-ID')}/${poke.nextExp.toLocaleString('id-ID')}`}{' '}
                                · ATK {poke.atk} · HP {poke.maxHp}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                    )}

                    {activeTrainPoke && trainMeta && (
                      <div className="space-y-3 pt-1">
                        {isMaxLevel ? (
                          <div className="px-3.5 py-2.5 rounded-xl bg-[#EFE6D2] border border-[#D9CCB4] text-xs font-semibold text-[#2F855A]">
                            {trainMeta.name} sudah mencapai level maksimal (Lv. {trainMeta.maxLevel}).
                          </div>
                        ) : (
                          <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] text-xs text-[#4A3728] tabular-nums">
                            <span>
                              Target Latihan: <strong>{trainMeta.name}</strong> (Lv.{activeTrainPoke.level})
                            </span>
                            <span className="text-[#7A6652]">
                              Butuh <strong>{remainingExp.toLocaleString('id-ID')} EXP</strong> lagi menuju Lv.{activeTrainPoke.level + POKEMON_LEVEL_STEP}
                            </span>
                          </div>
                        )}

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          {TRAINING_PACKAGES.map((pkg) => (
                            <button
                              key={pkg.id}
                              type="button"
                              disabled={gameState.coins < pkg.cost || isMaxLevel}
                              onClick={() =>
                                onTrainPokemonExp(activeTrainPoke.uid, pkg.exp, pkg.cost)
                              }
                              className="p-3.5 rounded-xl bg-[#4A3728] text-[#FFFBEB] text-left hover:bg-[#3A2B1F] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer space-y-1.5 transition-colors"
                            >
                              <div className="flex items-center gap-1.5 text-xs font-bold">
                                <Swords className="w-3.5 h-3.5 text-[#FDE68A] shrink-0" />
                                <span>{pkg.name}</span>
                              </div>
                              <div className="text-base font-bold text-[#FDE68A] tabular-nums">
                                +{pkg.exp.toLocaleString('id-ID')} EXP
                              </div>
                              <div className="text-xs font-semibold text-[#FFFBEB] tabular-nums">
                                Biaya: {pkg.cost.toLocaleString('id-ID')} Koin
                              </div>
                              <p className="text-[11px] leading-snug text-[#E5D8BC]">
                                {pkg.note}
                              </p>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {trainingTab === 'TEAM' && (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs text-[#7A6652]">
                        Kelola Pokémon utama, simpan ke Kotak, atau masukkan Pokémon dari Kotak ke Tim untuk langsung dilatih EXP.
                      </p>
                      <div className="flex items-center gap-1 p-1 bg-[#EFE6D2] rounded-lg border border-[#D9CCB4]">
                        {[
                          { id: 'ACTIVE' as const, label: `Tim Aktif (${gameState.team.length}/6)` },
                          { id: 'STORAGE' as const, label: `Kotak (${gameState.storage.length})` },
                        ].map((sub) => (
                          <button
                            key={sub.id}
                            type="button"
                            onClick={() => {
                              soundEngine.playClick();
                              setTrainingTeamView(sub.id);
                            }}
                            className={`px-3 py-1 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                              trainingTeamView === sub.id
                                ? 'bg-[#F7F1E3] text-[#4A3728] shadow-sm'
                                : 'text-[#7A6652] hover:text-[#4A3728]'
                            }`}
                          >
                            {sub.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {trainingTeamView === 'ACTIVE' && (
                      <div className="space-y-2.5">
                        {filteredTrainTeam.length === 0 ? (
                          <div className="p-6 text-center text-sm text-[#7A6652] border border-[#D9CCB4] rounded-xl bg-[#FFFDF8]">
                            Tidak ada Pokémon kategori {getPokemonCategoryLabel(trainingCategoryFilter === 'ALL' ? 'basic' : trainingCategoryFilter)} di Tim Aktif.
                          </div>
                        ) : (
                        filteredTrainTeam.map((poke) => {
                          const meta = resolvePokemonSpeciesMeta(poke.speciesId);
                          const isLead = poke.uid === gameState.activePokemonUid;
                          const maxed = poke.level >= meta.maxLevel;
                          return (
                            <div
                              key={poke.uid}
                              className={`p-3.5 rounded-xl border bg-[#FFFDF8] ${
                                isLead ? 'border-[#D94E41]' : 'border-[#D9CCB4]'
                              }`}
                            >
                              <div className="flex flex-wrap items-center justify-between gap-3">
                                <div className="flex items-center gap-3 min-w-0">
                                  <img
                                    src={meta.spritePath}
                                    alt={meta.name}
                                    referrerPolicy="no-referrer"
                                    className="w-11 h-11 object-contain shrink-0"
                                  />
                                  <div className="min-w-0">
                                    <div className="text-sm font-bold text-[#4A3728]">
                                      {meta.name} ·{' '}
                                      <span className="text-[#D94E41] tabular-nums">
                                        Lv.{poke.level}
                                      </span>{' '}
                                      ·{' '}
                                      <span
                                        className="font-bold whitespace-nowrap"
                                        style={{ color: getPokemonCategoryColor(meta.categoryLabel) }}
                                      >
                                        {meta.categoryLabel}
                                      </span>
                                      {isLead && (
                                        <span className="ml-2 text-xs font-semibold text-[#2F855A]">
                                          (Utama)
                                        </span>
                                      )}
                                    </div>
                                    <div className="text-xs text-[#7A6652] tabular-nums">
                                      {meta.types.join(' / ')} · HP {poke.hp}/{poke.maxHp} · EXP{' '}
                                      {maxed
                                        ? 'Maks'
                                        : `${poke.exp.toLocaleString('id-ID')}/${poke.nextExp.toLocaleString('id-ID')}`}{' '}
                                      · ATK {poke.atk} · DEF {poke.def} · SPD {poke.spd}
                                    </div>
                                  </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                                  {!isLead && (
                                    <button
                                      type="button"
                                      onClick={() => onSetActivePokemon(poke.uid)}
                                      className="px-3 py-1.5 rounded-lg bg-[#2F855A] text-white text-xs font-semibold hover:bg-[#276749] cursor-pointer whitespace-nowrap shrink-0"
                                    >
                                      Jadikan Utama
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => {
                                      soundEngine.playClick();
                                      setSelectedTrainUid(poke.uid);
                                      setTrainingTab('TRAINING');
                                    }}
                                    className="px-3 py-1.5 rounded-lg bg-[#4A3728] text-[#FFFBEB] text-xs font-semibold hover:bg-[#3A2B1F] cursor-pointer whitespace-nowrap shrink-0"
                                  >
                                    Latih EXP
                                  </button>
                                  {gameState.team.length > 1 && (
                                    <button
                                      type="button"
                                      onClick={() => onSwapTeamStorage(poke.uid, null)}
                                      className="px-3 py-1.5 rounded-lg bg-[#EFE6D2] border border-[#D9CCB4] text-xs font-semibold text-[#4A3728] hover:bg-[#E5D8BC] cursor-pointer whitespace-nowrap shrink-0"
                                    >
                                      Simpan ke Kotak
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })
                        )}
                      </div>
                    )}

                    {trainingTeamView === 'STORAGE' && (
                      <div className="space-y-2.5">
                        {gameState.storage.length === 0 ? (
                          <div className="p-6 text-center text-sm text-[#7A6652] border border-[#D9CCB4] rounded-xl bg-[#FFFDF8]">
                            Kotak penyimpanan masih kosong. Pokémon yang Anda tangkap setelah tim penuh (6/6) akan tersimpan di sini.
                          </div>
                        ) : filteredTrainStorage.length === 0 ? (
                          <div className="p-6 text-center text-sm text-[#7A6652] border border-[#D9CCB4] rounded-xl bg-[#FFFDF8]">
                            Tidak ada Pokémon kategori {getPokemonCategoryLabel(trainingCategoryFilter === 'ALL' ? 'basic' : trainingCategoryFilter)} di Kotak Penyimpanan.
                          </div>
                        ) : (
                          filteredTrainStorage.map((poke) => {
                            const meta = resolvePokemonSpeciesMeta(poke.speciesId);
                            const maxed = poke.level >= meta.maxLevel;
                            const isWorker = poke.uid === gameState.workerPokemonUid;
                            const isGuard = poke.uid === gameState.guardPokemonUid;
                            const onDuty = isWorker || isGuard;
                            return (
                              <div
                                key={poke.uid}
                                className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4]"
                              >
                                <div className="flex items-center gap-3 min-w-0">
                                  <img
                                    src={meta.spritePath}
                                    alt={meta.name}
                                    referrerPolicy="no-referrer"
                                    className="w-11 h-11 object-contain shrink-0"
                                  />
                                  <div className="min-w-0">
                                    <div className="text-sm font-bold text-[#4A3728] truncate">
                                      {meta.name} ·{' '}
                                      <span className="tabular-nums text-[#D94E41]">Lv.{poke.level}</span> ·{' '}
                                      <span
                                        className="font-bold whitespace-nowrap"
                                        style={{ color: getPokemonCategoryColor(meta.categoryLabel) }}
                                      >
                                        {meta.categoryLabel}
                                      </span>
                                      {onDuty && (
                                        <span className="ml-2 text-xs font-semibold text-amber-700">
                                          ({isGuard ? 'Penjaga Rumah' : 'Pekerja Kebun'})
                                        </span>
                                      )}
                                    </div>
                                    <div className="text-xs text-[#7A6652] tabular-nums">
                                      {meta.types.join(' / ')} · HP {poke.hp}/{poke.maxHp} · EXP{' '}
                                      {maxed
                                        ? 'Maks'
                                        : `${poke.exp.toLocaleString('id-ID')}/${poke.nextExp.toLocaleString('id-ID')}`}{' '}
                                      · ATK {poke.atk}
                                    </div>
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  disabled={gameState.team.length >= 6 || onDuty}
                                  onClick={() => {
                                    onSwapTeamStorage(null, poke.uid);
                                    setSelectedTrainUid(poke.uid);
                                  }}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2F855A] text-white text-xs font-semibold hover:bg-[#276749] disabled:opacity-40 cursor-pointer whitespace-nowrap shrink-0"
                                >
                                  <ArrowRightLeft className="w-3.5 h-3.5 shrink-0" />
                                  <span>{onDuty ? 'Sedang Bertugas' : 'Masukkan ke Tim'}</span>
                                </button>
                              </div>
                            );
                          })
                        )}
                      </div>
                    )}
                  </div>
                )}

                {trainingTab === 'MOVES' && (
                  <div className="space-y-4">
                    <p className="text-xs text-[#7A6652]">
                      Periksa daftar jurus, power, akurasi, dan kecocokan tipe elemen setiap Pokémon milik Anda (jurus yang sama dengan tipe Pokémon mendapat bonus STAB ×1,25).
                    </p>

                    {filteredMovesPokemon.length === 0 ? (
                      <div className="p-4 text-center text-xs text-[#7A6652] border border-[#D9CCB4] rounded-xl bg-[#FFFDF8]">
                        Tidak ada Pokémon milik Anda pada kategori {getPokemonCategoryLabel(trainingCategoryFilter === 'ALL' ? 'basic' : trainingCategoryFilter)}.
                      </div>
                    ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {filteredMovesPokemon.map((poke) => {
                        const meta = resolvePokemonSpeciesMeta(poke.speciesId);
                        const inTeam = gameState.team.some((t) => t.uid === poke.uid);
                        const selected = activeMovePoke?.uid === poke.uid;
                        return (
                          <button
                            key={poke.uid}
                            type="button"
                            onClick={() => {
                              soundEngine.playClick();
                              setSelectedMovePokeUid(poke.uid);
                            }}
                            className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-left cursor-pointer transition-colors ${
                              selected
                                ? 'bg-[#FFFDF8] border-[#D94E41] ring-1 ring-[#D94E41]'
                                : 'bg-[#EFE6D2]/60 border-[#D9CCB4] hover:bg-[#EFE6D2]'
                            }`}
                          >
                            <img
                              src={meta.spritePath}
                              alt={meta.name}
                              referrerPolicy="no-referrer"
                              className="w-9 h-9 object-contain shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-[#4A3728] truncate">
                                {meta.name}
                              </div>
                              <div className="text-[11px] text-[#7A6652] tabular-nums truncate">
                                Lv.{poke.level} ·{' '}
                                <span
                                  className="font-bold"
                                  style={{ color: getPokemonCategoryColor(meta.categoryLabel) }}
                                >
                                  {meta.categoryLabel}
                                </span>{' '}
                                · {inTeam ? 'Tim' : 'Kotak'}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                    )}

                    {activeMovePoke && movePokeMeta && (
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-[#EFE6D2]/80 border border-[#D9CCB4]">
                          <div className="flex items-center gap-3 min-w-0">
                            <img
                              src={movePokeMeta.spritePath}
                              alt={movePokeMeta.name}
                              referrerPolicy="no-referrer"
                              className="w-12 h-12 object-contain shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="text-sm font-bold text-[#4A3728]">
                                {movePokeMeta.name} ·{' '}
                                <span className="tabular-nums text-[#D94E41]">
                                  Lv.{activeMovePoke.level}
                                </span>{' '}
                                ·{' '}
                                <span
                                  className="font-bold whitespace-nowrap"
                                  style={{ color: getPokemonCategoryColor(movePokeMeta.categoryLabel) }}
                                >
                                  {movePokeMeta.categoryLabel}
                                </span>
                              </div>
                              <div className="text-xs text-[#7A6652]">
                                Elemen: {movePokeMeta.types.join(' / ')} · {movePokeMeta.moves.length} Jurus Aktif
                              </div>
                            </div>
                          </div>
                          <div className="text-xs font-semibold text-[#4A3728] tabular-nums">
                            HP {activeMovePoke.hp}/{activeMovePoke.maxHp} · ATK {activeMovePoke.atk} · DEF{' '}
                            {activeMovePoke.def} · SPD {activeMovePoke.spd}
                          </div>
                        </div>

                        <div className="divide-y divide-[#D9CCB4] border border-[#D9CCB4] rounded-xl bg-[#FFFDF8]">
                          {movePokeMeta.moves.map((mv) => {
                            const hasStab = movePokeMeta.types.includes(mv.type);
                            const chartRow = TYPE_CHART[mv.type] || {};
                            const strongAgainst = (Object.entries(chartRow) as Array<[PokemonType, number]>)
                              .filter(([, mult]) => mult >= 2)
                              .map(([t]) => t);
                            const weakAgainst = (Object.entries(chartRow) as Array<[PokemonType, number]>)
                              .filter(([, mult]) => mult < 1)
                              .map(([t]) => t);

                            return (
                              <div key={mv.id} className="p-3.5 space-y-1.5">
                                <div className="flex flex-wrap items-baseline justify-between gap-2">
                                  <div className="flex items-center gap-2 text-sm font-bold text-[#4A3728]">
                                    <span
                                      className="w-2.5 h-2.5 rounded-full shrink-0"
                                      style={{ backgroundColor: getTypeBadgeColor(mv.type) }}
                                    />
                                    <span>{mv.name}</span>
                                    <span className="text-xs font-semibold text-[#7A6652]">
                                      · {mv.type}
                                      {hasStab ? ' · Bonus STAB ×1,25' : ''}
                                    </span>
                                  </div>
                                  <div className="text-xs font-bold text-[#4A3728] tabular-nums">
                                    Power {mv.power} · Akurasi {mv.accuracy}%
                                  </div>
                                </div>
                                <p className="text-xs text-[#7A6652]">{mv.description}</p>
                                {(strongAgainst.length > 0 || weakAgainst.length > 0) && (
                                  <div className="text-[11px] text-[#7A6652] pt-0.5">
                                    {strongAgainst.length > 0 && (
                                      <span className="text-[#2F855A] font-semibold">
                                        Kuat (2×) lawan {strongAgainst.join(', ')}
                                      </span>
                                    )}
                                    {strongAgainst.length > 0 && weakAgainst.length > 0 && ' · '}
                                    {weakAgainst.length > 0 && (
                                      <span>Kurang efektif lawan {weakAgainst.join(', ')}</span>
                                    )}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })()}

          {buildingId === 'lahan_sewa_00' && (() => {
            const farmBounds = selectedArea2EFarm ?? gameState.area2eFarmBounds ?? null;
            const farmCellCount = farmBounds ? farmBounds.cols * farmBounds.rows : 0;
            const farmRentCost = RENTED_FARM_BASE_PRICE + Math.max(0, farmCellCount - RENTED_FARM_BASE_CELLS) * RENTED_FARM_EXTRA_CELL_PRICE;
            const isRented = Boolean(farmBounds) && gameState.rentedGardenExpiryDay > gameState.totalDays;
            const remainingDays = Math.max(0, gameState.rentedGardenExpiryDay - gameState.totalDays);
            const availableSeeds = BERRIES.filter((b) => (gameState.bag.seeds[b.id] || 0) > 0);
            const plantedCount = gameState.rentedGardenPlots.filter((p) => Boolean(p.berryId)).length;
            const readyCount = gameState.rentedGardenPlots.filter((p) => p.readyToHarvest).length;
            const unwateredCount = gameState.rentedGardenPlots.filter(
              (p) => Boolean(p.berryId) && !p.readyToHarvest && !p.watered
            ).length;
            const showPlotsGrid = isRented || plantedCount > 0;
            const selectedPlot =
              selectedRentedPlotIndex !== null
                ? gameState.rentedGardenPlots[selectedRentedPlotIndex]
                : null;
            const selectedBerry = selectedPlot?.berryId ? BERRY_MAP[selectedPlot.berryId] : null;

            return (
              <div className="space-y-4">
                <div
                  className={`p-4 rounded-xl border flex flex-wrap items-center justify-between gap-3 ${
                    isRented
                      ? 'bg-[#ECFDF5] border-[#16A34A]/40 text-[#166534]'
                      : 'bg-[#FEF2F2] border-[#DC2626]/40 text-[#991B1B]'
                  }`}
                >
                  <div>
                    <div className="text-sm font-bold tabular-nums">
                      {isRented
                        ? `Lahan Sewaan Aktif · Sisa ${remainingDays} Hari (Berakhir Hari ke-${gameState.rentedGardenExpiryDay})`
                        : gameState.rentedGardenExpiryDay > 0
                          ? 'Masa Sewa Lahan Telah Habis'
                          : 'Lahan Belum Disewa'}
                    </div>
                    <div className="text-xs opacity-90 mt-0.5 tabular-nums">
                      {isRented
                        ? `Hari ke-${gameState.totalDays} · lahan ${farmBounds?.cols}×${farmBounds?.rows} petak di Area 2E · hasil panen 2×.`
                        : plantedCount > 0
                          ? `${plantedCount} tanaman tersimpan aman (pertumbuhan dijeda sampai sewa diperpanjang)${
                              readyCount > 0
                                ? ` · ${readyCount} petak siap panen tetap dapat dipanen sekarang.`
                                : '.'
                            }`
                          : farmBounds
                            ? `Lahan ${farmBounds.cols}×${farmBounds.rows} petak Area 2E menunggu disewa.`
                            : 'Tarik area rumput minimal 5×5 petak di Area 2E untuk memilih lahan sewa.'}
                    </div>
                  </div>
                  {(isRented || readyCount > 0) && (
                    <div className="flex items-center gap-2 shrink-0">
                      {isRented && (
                        <button
                          type="button"
                          disabled={unwateredCount === 0}
                          onClick={onWaterAllRentedPlots}
                          className="px-3 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-semibold hover:bg-[#1D4ED8] disabled:opacity-45 whitespace-nowrap cursor-pointer tabular-nums"
                        >
                          Siram Semua ({unwateredCount})
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={readyCount === 0}
                        onClick={onHarvestAllRentedPlots}
                        className="px-3 py-2 rounded-lg bg-[#2F855A] text-white text-xs font-semibold hover:bg-[#276749] disabled:opacity-45 whitespace-nowrap cursor-pointer tabular-nums"
                      >
                        Panen Siap ({readyCount})
                      </button>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-bold text-[#4A3728]">
                    {isRented ? 'Perpanjang sewa lahan Area 2E:' : 'Sewa lahan pertanian Area 2E:'}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {[{ id: 'one-season', name: 'Sewa 1 Musim (21 Hari)', days: RENTED_FARM_SEASON_DAYS, cost: farmRentCost, description: farmBounds ? `Lahan ${farmBounds.cols}×${farmBounds.rows} petak · tarif 1.000G untuk 25 petak + 40G per petak tambahan.` : 'Tarik area minimal 5×5 petak di Area 2E untuk memilih lahan sewa.' }].map((pkg) => {
                      const canAfford = gameState.coins >= pkg.cost;
                      return (
                        <button
                          key={pkg.id}
                          type="button"
                          disabled={!farmBounds || !canAfford}
                          onClick={() => onRentLand(pkg.days, pkg.cost)}
                          className="p-3.5 rounded-xl bg-[#4A3728] text-[#FFFBEB] text-left hover:bg-[#3A2B1F] disabled:opacity-45 cursor-pointer space-y-1 transition-colors"
                        >
                          <div className="text-sm font-bold text-[#FDE68A]">{pkg.name}</div>
                          <div className="text-xs font-bold text-white tabular-nums">
                            Biaya: {pkg.cost.toLocaleString('id-ID')} G
                          </div>
                          <div className="text-[11px] text-[#E5D8BC]">
                            {canAfford
                              ? pkg.description
                              : `Kurang ${(pkg.cost - gameState.coins).toLocaleString('id-ID')} G untuk paket ini.`}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {showPlotsGrid && (
                  <div className="space-y-3 pt-2 border-t border-[#D9CCB4]">
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-xs font-bold text-[#4A3728]">
                        {isRented
                          ? `${gameState.rentedGardenPlots.length} petak sewaan ${farmBounds?.cols}×${farmBounds?.rows} (klik untuk menanam / merawat)`
                          : `${gameState.rentedGardenPlots.length} petak tersimpan (mode lindung · hanya panen siap)`}
                      </div>
                      <div className="text-xs text-[#7A6652]">
                        Musim: {SEASON_NAMES[gameState.seasonIndex % 4]}
                      </div>
                    </div>

                    <div className="grid grid-cols-8 gap-1.5 max-h-72 overflow-y-auto parchment-scroll p-3 rounded-xl bg-[#EFE6D2]/60 border border-[#D9CCB4]">
                      {gameState.rentedGardenPlots.map((plot) => {
                        const berry = plot.berryId ? BERRY_MAP[plot.berryId] : null;
                        const isSelected = selectedRentedPlotIndex === plot.index;
                        return (
                          <button
                            key={plot.index}
                            type="button"
                            onClick={() => {
                              soundEngine.playClick();
                              setSelectedRentedPlotIndex(plot.index);
                            }}
                            className={`aspect-square rounded-lg border flex flex-col items-center justify-center p-1 text-[10px] transition-colors cursor-pointer relative ${
                              isSelected
                                ? 'ring-2 ring-[#D94E41] border-[#D94E41] bg-white shadow-sm'
                                : plot.readyToHarvest
                                  ? 'bg-[#2F855A] text-white border-[#276749]'
                                  : plot.berryId
                                    ? !isRented
                                      ? 'bg-[#E5D8BC] border-[#B8A587] text-[#5C4938]'
                                      : plot.watered
                                        ? 'bg-[#BAE6FD] border-[#38BDF8] text-[#0369A1]'
                                        : 'bg-[#FEF08A] border-[#EAB308] text-[#854D0E]'
                                    : 'bg-[#FFFDF8] border-[#D9CCB4] hover:bg-[#F5EEDC]'
                            }`}
                          >
                            <span className="absolute top-0.5 left-1 text-[8px] opacity-65 tabular-nums">
                              #{plot.index + 1}
                            </span>
                            {berry ? (
                              <div className="flex flex-col items-center justify-center mt-1">
                                <span
                                  className="w-3 h-3 rounded-full mb-0.5 shadow-xs"
                                  style={renderBerrySwatchStyle(berry.color, berry.dualColor)}
                                />
                                <span className="truncate max-w-[36px] font-bold tabular-nums">
                                  {plot.readyToHarvest
                                    ? 'Panen'
                                    : !isRented
                                      ? 'Jeda'
                                      : `${Math.floor(plot.progress)}%`}
                                </span>
                              </div>
                            ) : (
                              <span className="text-[9px] text-[#7A6652]/70 font-medium">
                                {isRented ? 'Kosong' : 'Terkunci'}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {selectedPlot && (
                      <div className="p-4 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <div className="text-sm font-bold text-[#4A3728] tabular-nums">
                              Petak Sewa #{selectedPlot.index + 1} · {selectedBerry ? selectedBerry.name : 'Tanah Kosong'}
                            </div>
                            <div className="text-xs text-[#7A6652] tabular-nums">
                              {!selectedBerry
                                ? isRented
                                  ? 'Pilih bibit di bawah untuk menanam.'
                                  : 'Perpanjang masa sewa di atas untuk menanam bibit baru.'
                                : selectedPlot.readyToHarvest
                                  ? 'Siap dipanen (2× hasil)! Hasil masuk ke Inventori Rumah.'
                                  : !isRented
                                    ? `Pertumbuhan dijeda pada ${Math.floor(selectedPlot.progress)}%. Perpanjang sewa untuk melanjutkan.`
                                    : `Pertumbuhan ${Math.floor(selectedPlot.progress)}% · ${selectedPlot.watered ? 'Sudah Disiram' : 'Perlu Disiram'}`}
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            {isRented && selectedBerry && !selectedPlot.readyToHarvest && !selectedPlot.watered && (
                              <button
                                type="button"
                                onClick={() => onWaterRentedPlot(selectedPlot.index)}
                                className="px-3 py-1.5 rounded-lg bg-[#2563EB] text-white text-xs font-semibold hover:bg-[#1D4ED8] whitespace-nowrap cursor-pointer"
                              >
                                Siram Petak
                              </button>
                            )}
                            {selectedPlot.readyToHarvest && (
                              <button
                                type="button"
                                onClick={() => onHarvestRentedPlot(selectedPlot.index)}
                                className="px-3 py-1.5 rounded-lg bg-[#2F855A] text-white text-xs font-semibold hover:bg-[#276749] whitespace-nowrap cursor-pointer"
                              >
                                Panen ke Rumah
                              </button>
                            )}
                          </div>
                        </div>

                        {isRented && !selectedBerry && (
                          <div className="space-y-2 pt-2 border-t border-[#D9CCB4]">
                            <div className="text-xs font-semibold text-[#4A3728]">
                              Pilih Bibit untuk Ditanam:
                            </div>
                            {availableSeeds.length === 0 ? (
                              <div className="text-xs text-[#7A6652]">
                                Anda tidak memiliki bibit di Tas. Beli bibit di Poke Market (Area 1A).
                              </div>
                            ) : (
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {availableSeeds.map((b) => {
                                  const qty = gameState.bag.seeds[b.id] || 0;
                                  return (
                                    <button
                                      key={b.id}
                                      type="button"
                                      onClick={() => onPlantRentedSeed(selectedPlot.index, b.id)}
                                      className="flex items-center justify-between gap-2 p-2 rounded-lg bg-[#F7F1E3] border border-[#D9CCB4] hover:bg-[#EFE6D2] text-left cursor-pointer"
                                    >
                                      <div className="flex items-center gap-2 min-w-0">
                                        <span
                                          className="w-3 h-3 rounded-full shrink-0"
                                          style={renderBerrySwatchStyle(b.color, b.dualColor)}
                                        />
                                        <span className="text-xs font-semibold text-[#4A3728] truncate tabular-nums">
                                          Bibit {b.name} (Stok {qty})
                                        </span>
                                      </div>
                                      <span className="text-xs font-bold text-[#2F855A] shrink-0">
                                        Tanam
                                      </span>
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })()}
        </div>
      </div>
    </div>
  );
};
