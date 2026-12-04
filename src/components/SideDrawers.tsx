import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import {
  ArrowRightLeft,
  Check,
  CircleDot,
  Cloud,
  Download,
  Droplets,
  Home,
  LogIn,
  LogOut,
  Save,
  Sprout,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import {
  AREAS,
  BERRIES,
  BERRY_MAP,
  POKE_BALLS,
  POKEMON_LIST,
  POKEMON_SPECIES,
} from '../data/gameData';
import {
  ActiveModal,
  BallId,
  CloudSaveSummary,
  GameStateData,
  SaveSlotSummary,
  TasTab,
  TrainerProfile,
} from '../types/game';
import { AREA_LABELS, SEASON_NAMES } from '../utils/saveManager';
import { BagEncyclopediaView } from './BagEncyclopediaView';

interface SideDrawersProps {
  modal: Exclude<
    ActiveModal,
    null | { type: 'BUILDING'; buildingId: string } | { type: 'LEADERBOARD' } | { type: 'CODE_AD' }
  >;
  gameState: GameStateData;
  slotSummaries: SaveSlotSummary[];
  authUser: User | null;
  trainerProfile: TrainerProfile | null;
  cloudSaves: CloudSaveSummary[];
  cloudBusy: boolean;
  muted: boolean;
  masterVolume: number;
  onToggleMute: () => void;
  onSetMasterVolume: (level: number) => void;
  onGoogleLogin: () => void;
  onGoogleLogout: () => void;
  onSaveToCloud: (slotIndex: number) => void;
  onLoadFromCloud: (slotIndex: number) => void;
  onClose: () => void;
  onPlantSeed: (plotIndex: number, berryId: string) => void;
  onWaterPlot: (plotIndex: number) => void;
  onHarvestPlot: (plotIndex: number) => void;
  onWaterAllPlots: () => void;
  onHarvestAllPlots: () => void;
  onSetActivePokemon: (uid: string) => void;
  onSwapTeamStorage: (fromTeamUid: string | null, fromStorageUid: string | null) => void;
  onUseBerryOnPokemon: (berryId: string, pokemonUid: string) => void;
  onSaveToSlot: (slotIndex: number) => void;
  onDownloadJson: () => void;
  onExitToTitle: () => void;
}

export const SideDrawers: React.FC<SideDrawersProps> = ({
  modal,
  gameState,
  slotSummaries,
  authUser,
  trainerProfile,
  cloudSaves,
  cloudBusy,
  muted,
  masterVolume,
  onToggleMute,
  onSetMasterVolume,
  onGoogleLogin,
  onGoogleLogout,
  onSaveToCloud,
  onLoadFromCloud,
  onClose,
  onPlantSeed,
  onWaterPlot,
  onHarvestPlot,
  onWaterAllPlots,
  onHarvestAllPlots,
  onSetActivePokemon,
  onSwapTeamStorage,
  onUseBerryOnPokemon,
  onSaveToSlot,
  onDownloadJson,
  onExitToTitle,
}) => {
  const [tasTab, setTasTab] = useState<TasTab>(
    modal.type === 'BAG' && modal.initialTab ? modal.initialTab : 'TIM'
  );
  const [teamTab, setTeamTab] = useState<'TEAM' | 'STORAGE' | 'DEX'>('TEAM');
  const [berryTab, setBerryTab] = useState<'INVENTORY' | 'ENCYCLOPEDIA'>('INVENTORY');
  const [selectedBerryForHeal, setSelectedBerryForHeal] = useState<string | null>(null);

  useEffect(() => {
    if (modal.type === 'BAG') {
      if (modal.initialTab) {
        setTasTab(modal.initialTab);
      }
      setSelectedBerryForHeal(null);
    }
  }, [modal]);

  const TAS_TAB_TITLES: Record<TasTab, string> = {
    TIM: `Tim, Penyimpanan & Pokédex (${POKEMON_LIST.length} Spesies)`,
    BERRY: berryTab === 'ENCYCLOPEDIA' ? 'Berry & Ensiklopedia Item' : 'Berry & Bibit Kebun',
    POKEBALL: 'Koleksi Poké Ball',
    SIMPAN: 'Simpan & Kelola Permainan',
    SUARA: 'Pengaturan Suara & Musik',
  };

  const title =
    modal.type === 'GARDEN_PLOT'
      ? `Kebun 32 Petak · Petak #${modal.plotIndex + 1}`
      : `Tas · ${TAS_TAB_TITLES[tasTab]}`;

  const isWideModal =
    modal.type === 'BAG' && tasTab === 'BERRY' && berryTab === 'ENCYCLOPEDIA';

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#2B2118]/55 p-4">
      <div
        className={`w-full ${
          isWideModal ? 'max-w-5xl' : 'max-w-4xl'
        } max-h-[88vh] flex flex-col bg-[#F7F1E3] border border-[#D9CCB4] rounded-2xl shadow-2xl overflow-hidden`}
      >
        <div className="flex items-center justify-between gap-4 px-5 py-3.5 bg-[#EFE6D2] border-b border-[#D9CCB4]">
          <h2 className="font-display text-lg font-bold text-[#4A3728] truncate">{title}</h2>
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

        {modal.type === 'BAG' && (
          <div className="px-5 pt-3 pb-2.5 bg-[#EFE6D2]/60 border-b border-[#D9CCB4]">
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5 min-w-0">
              {(
                [
                  { id: 'TIM' as const, label: `Tim (${gameState.team.length}/6)`, icon: Users },
                  { id: 'BERRY' as const, label: 'Berry', icon: Sprout },
                  { id: 'POKEBALL' as const, label: 'Pokeball', icon: CircleDot },
                  { id: 'SIMPAN' as const, label: 'Simpan', icon: Save },
                  { id: 'SUARA' as const, label: 'Suara', icon: muted ? VolumeX : Volume2 },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = tasTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setTasTab(tab.id);
                    }}
                    className={`inline-flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#4A3728] text-[#FFFBEB] shadow-sm'
                        : 'bg-[#FFFDF8] border border-[#D9CCB4] text-[#4A3728] hover:bg-[#EFE6D2]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto parchment-scroll p-5 space-y-4">
          {/* MODAL PETAK KEBUN */}
          {modal.type === 'GARDEN_PLOT' && (() => {
            const plot = gameState.gardenPlots[modal.plotIndex];
            const berry = plot.berryId ? BERRY_MAP[plot.berryId] : null;
            const availableSeeds = BERRIES.filter((b) => (gameState.bag.seeds[b.id] || 0) > 0);
            const currentSeason = (['semi', 'panas', 'gugur', 'salju'] as const)[
              gameState.seasonIndex % 4
            ];

            return (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-[#EFE6D2] border border-[#D9CCB4] flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-bold text-[#4A3728]">
                      {berry ? berry.name : 'Petak Tanah Kosong'}
                    </div>
                    <div className="text-xs text-[#7A6652] tabular-nums mt-0.5">
                      {!berry
                        ? 'Pilih bibit di bawah untuk mulai menanam (hasil panen 2× masuk Inventori Rumah tanpa EXP).'
                        : plot.readyToHarvest
                        ? 'Siap Dipanen! Hasil 2× akan disimpan ke Inventori Rumah.'
                        : `Pertumbuhan ${Math.floor(plot.progress)}% · ${
                            plot.watered ? 'Sudah Disiram' : 'Perlu Disiram (2× lebih cepat)'
                          }`}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {berry && !plot.readyToHarvest && !plot.watered && (
                      <button
                        type="button"
                        onClick={() => onWaterPlot(plot.index)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-semibold hover:bg-[#1D4ED8] cursor-pointer whitespace-nowrap"
                      >
                        <Droplets className="w-3.5 h-3.5" />
                        <span>Siram Petak</span>
                      </button>
                    )}
                    {plot.readyToHarvest && (
                      <button
                        type="button"
                        onClick={() => onHarvestPlot(plot.index)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#2F855A] text-white text-xs font-semibold hover:bg-[#276749] cursor-pointer whitespace-nowrap"
                      >
                        <Sprout className="w-3.5 h-3.5" />
                        <span>Panen 2× ke Rumah</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Tombol Aksi Massal Kebun */}
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={onWaterAllPlots}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#EFE6D2] border border-[#D9CCB4] text-xs font-semibold text-[#4A3728] hover:bg-[#E5D8BC] cursor-pointer"
                  >
                    <Droplets className="w-3.5 h-3.5 text-[#2563EB]" />
                    <span>Siram Semua Petak Aktif</span>
                  </button>
                  <button
                    type="button"
                    onClick={onHarvestAllPlots}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#EFE6D2] border border-[#D9CCB4] text-xs font-semibold text-[#4A3728] hover:bg-[#E5D8BC] cursor-pointer"
                  >
                    <Sprout className="w-3.5 h-3.5 text-[#2F855A]" />
                    <span>Panen Semua yang Siap</span>
                  </button>
                </div>

                {/* Pilih Bibit Jika Kosong */}
                {!berry && (
                  <div className="space-y-2">
                    <div className="text-xs font-semibold text-[#4A3728]">
                      Tanam Bibit (Musim Sekarang: {SEASON_NAMES[gameState.seasonIndex % 4]})
                    </div>
                    {availableSeeds.length === 0 ? (
                      <div className="p-4 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] text-xs text-[#7A6652]">
                        Anda tidak memiliki bibit di Tas. Kunjungi Poke Market di Area 1A untuk membeli bibit Berry.
                      </div>
                    ) : (
                      <div className="divide-y divide-[#D9CCB4] border border-[#D9CCB4] rounded-xl bg-[#FFFDF8]">
                        {availableSeeds.map((b) => {
                          const qty = gameState.bag.seeds[b.id] || 0;
                          const isIdeal =
                            !b.preferredSeason || b.preferredSeason === currentSeason;
                          return (
                            <div
                              key={b.id}
                              className="flex items-center justify-between gap-3 px-4 py-2.5"
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <span
                                  className="w-3 h-3 rounded-full shrink-0"
                                  style={
                                    b.dualColor
                                      ? {
                                          background: `linear-gradient(135deg, ${b.color} 50%, ${b.dualColor} 50%)`,
                                          border: '1px solid #4A3728',
                                        }
                                      : { backgroundColor: b.color }
                                  }
                                />
                                <div className="min-w-0">
                                  <div className="text-sm font-semibold text-[#4A3728] truncate">
                                    Bibit {b.name} ·{' '}
                                    <span className="tabular-nums text-[#7A6652]">
                                      Stok {qty}
                                    </span>
                                  </div>
                                  <div className="text-xs text-[#7A6652]">
                                    {b.category === 'spesial'
                                      ? 'Semua musim · Waktu tumbuh 5 hari'
                                      : isIdeal
                                        ? 'Cocok dengan musim ini'
                                        : `Lebih cepat di Musim ${
                                            SEASON_NAMES[
                                              ['semi', 'panas', 'gugur', 'salju'].indexOf(
                                                b.preferredSeason!
                                              )
                                            ]
                                          }`}
                                  </div>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => onPlantSeed(plot.index, b.id)}
                                className="px-3 py-1.5 rounded-lg bg-[#2F855A] text-white text-xs font-semibold hover:bg-[#276749] cursor-pointer whitespace-nowrap"
                              >
                                Tanam
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })()}

          {/* TAB TIM, PENYIMPANAN & POKEDEX */}
          {modal.type === 'BAG' && tasTab === 'TIM' && (
            <>
              <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#EFE6D2] rounded-xl border border-[#D9CCB4]">
                {[
                  { id: 'TEAM' as const, label: `Tim Aktif (${gameState.team.length}/6)` },
                  { id: 'STORAGE' as const, label: `Kotak (${gameState.storage.length})` },
                  {
                    id: 'DEX' as const,
                    label: `Pokédex (${gameState.caughtSpeciesIds.length}/${POKEMON_LIST.length})`,
                  },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setTeamTab(t.id);
                    }}
                    className={`py-2 px-3 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
                      teamTab === t.id
                        ? 'bg-[#F7F1E3] text-[#4A3728] shadow-sm border border-[#D9CCB4]'
                        : 'text-[#7A6652]'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {teamTab === 'TEAM' && (
                <div className="space-y-2.5">
                  {gameState.team.map((poke) => {
                    const sp = POKEMON_SPECIES[poke.speciesId];
                    const isLead = poke.uid === gameState.activePokemonUid;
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
                              src={sp.spritePath}
                              alt={sp.name}
                              referrerPolicy="no-referrer"
                              className="w-12 h-12 object-contain shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="text-sm font-bold text-[#4A3728]">
                                {sp.name} ·{' '}
                                <span className="text-[#D94E41] tabular-nums">
                                  Lv.{poke.level}
                                </span>
                                {isLead && (
                                  <span className="ml-2 text-xs font-semibold text-[#2F855A]">
                                    (Utama)
                                  </span>
                                )}
                              </div>
                              <div className="text-xs text-[#7A6652] tabular-nums">
                                Tipe: {sp.types.join(' / ')} · HP {poke.hp}/{poke.maxHp} · ATK{' '}
                                {poke.atk} · DEF {poke.def} · SPD {poke.spd}
                              </div>
                              <div className="text-[16.5px] leading-snug text-[#7A6652] mt-1">
                                Jurus: {sp.moves.map((m) => m.name).join(' · ')}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            {!isLead && (
                              <button
                                type="button"
                                onClick={() => onSetActivePokemon(poke.uid)}
                                className="px-3 py-1.5 rounded-lg bg-[#2F855A] text-white text-xs font-semibold hover:bg-[#276749] cursor-pointer whitespace-nowrap"
                              >
                                Jadikan Utama
                              </button>
                            )}
                            {gameState.team.length > 1 && (
                              <button
                                type="button"
                                onClick={() => onSwapTeamStorage(poke.uid, null)}
                                className="px-3 py-1.5 rounded-lg bg-[#EFE6D2] border border-[#D9CCB4] text-xs font-semibold text-[#4A3728] hover:bg-[#E5D8BC] cursor-pointer whitespace-nowrap"
                              >
                                Simpan ke Kotak
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {teamTab === 'STORAGE' && (
                <div className="space-y-2.5">
                  {gameState.storage.length === 0 ? (
                    <div className="p-6 text-center text-sm text-[#7A6652] border border-[#D9CCB4] rounded-xl bg-[#FFFDF8]">
                      Kotak penyimpanan kosong. Pokémon ke-7 dan seterusnya yang Anda tangkap akan tersimpan di sini.
                    </div>
                  ) : (
                    gameState.storage.map((poke) => {
                      const sp = POKEMON_SPECIES[poke.speciesId];
                      return (
                        <div
                          key={poke.uid}
                          className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4]"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <img
                              src={sp.spritePath}
                              alt={sp.name}
                              referrerPolicy="no-referrer"
                              className="w-11 h-11 object-contain shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="text-sm font-semibold text-[#4A3728] truncate">
                                {sp.name} · Lv.{poke.level}
                              </div>
                              <div className="text-xs text-[#7A6652] tabular-nums">
                                HP {poke.hp}/{poke.maxHp} · {sp.types.join(' / ')}
                              </div>
                            </div>
                          </div>
                          <button
                            type="button"
                            disabled={gameState.team.length >= 6}
                            onClick={() => onSwapTeamStorage(null, poke.uid)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2F855A] text-white text-xs font-semibold hover:bg-[#276749] disabled:opacity-40 cursor-pointer whitespace-nowrap"
                          >
                            <ArrowRightLeft className="w-3.5 h-3.5" />
                            <span>Masukkan ke Tim</span>
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              )}

              {teamTab === 'DEX' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {POKEMON_LIST.map((sp) => {
                    const caught = gameState.caughtSpeciesIds.includes(sp.id);
                    return (
                      <div
                        key={sp.id}
                        className={`flex items-center gap-3 p-3 rounded-xl border ${
                          caught
                            ? 'bg-[#FFFDF8] border-[#D9CCB4]'
                            : 'bg-[#EFE6D2]/50 border-[#D9CCB4]/70 opacity-75'
                        }`}
                      >
                        <img
                          src={sp.spritePath}
                          alt={sp.name}
                          referrerPolicy="no-referrer"
                          className={`w-11 h-11 object-contain shrink-0 ${
                            caught ? '' : 'grayscale opacity-50'
                          }`}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#4A3728]">
                            <span className="truncate">
                              #{String(sp.dexNumber).padStart(2, '0')} {sp.name}
                            </span>
                            <span className={caught ? 'text-[#2F855A]' : 'text-[#7A6652]'}>
                              {caught ? 'Tertangkap' : `Area ${AREAS[sp.habitatArea].code}`}
                            </span>
                          </div>
                          <div className="text-[16.5px] leading-snug text-[#7A6652]">
                            {sp.types.join(' / ')} · Rekomendasi Lv.{sp.recommendedLevel}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {/* TAB BERRY & BIBIT */}
          {modal.type === 'BAG' && tasTab === 'BERRY' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#EFE6D2] rounded-xl border border-[#D9CCB4]">
                {[
                  { id: 'INVENTORY' as const, label: 'Stok Berry & Bibit Saya' },
                  { id: 'ENCYCLOPEDIA' as const, label: 'Ensiklopedia Item (Lengkap)' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setBerryTab(t.id);
                    }}
                    className={`py-2 px-3 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      berryTab === t.id
                        ? 'bg-[#F7F1E3] text-[#4A3728] shadow-sm border border-[#D9CCB4]'
                        : 'text-[#7A6652] hover:text-[#4A3728]'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {berryTab === 'ENCYCLOPEDIA' ? (
                <BagEncyclopediaView gameState={gameState} />
              ) : (
                <>

              <div>
                <h3 className="text-xs font-bold text-[#7A6652] mb-2">
                  Berry Penyembuh HP (Klik untuk berikan ke tim)
                </h3>
                <div className="divide-y divide-[#D9CCB4] border border-[#D9CCB4] rounded-xl bg-[#FFFDF8]">
                  {BERRIES.filter(
                    (b) => !b.summonOnly && b.healAmount > 0 && (gameState.bag.berries[b.id] || 0) > 0
                  ).length === 0 ? (
                    <div className="p-4 text-xs text-[#7A6652] text-center">
                      Belum ada Berry penyembuh di Tas. Ambil dari Inventori Rumah atau beli di Poke Center & Mart.
                    </div>
                  ) : (
                    BERRIES.filter(
                      (b) =>
                        !b.summonOnly && b.healAmount > 0 && (gameState.bag.berries[b.id] || 0) > 0
                    ).map((b) => (
                      <div key={b.id} className="p-3 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <div className="text-sm font-semibold text-[#4A3728]">
                            {b.name} ·{' '}
                            <span className="tabular-nums text-[#2F855A]">
                              {gameState.bag.berries[b.id]}×
                            </span>{' '}
                            <span className="text-xs font-normal text-[#7A6652]">
                              (+{b.healAmount} HP)
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              soundEngine.playClick();
                              setSelectedBerryForHeal(
                                selectedBerryForHeal === b.id ? null : b.id
                              );
                            }}
                            className="px-3 py-1 rounded-lg bg-[#2F855A] text-white text-xs font-semibold hover:bg-[#276749] cursor-pointer"
                          >
                            {selectedBerryForHeal === b.id ? 'Batal' : 'Gunakan'}
                          </button>
                        </div>

                        {selectedBerryForHeal === b.id && (
                          <div className="flex flex-wrap gap-2 pt-1">
                            {gameState.team.map((poke) => {
                              const sp = POKEMON_SPECIES[poke.speciesId];
                              const full = poke.hp >= poke.maxHp;
                              return (
                                <button
                                  key={poke.uid}
                                  type="button"
                                  disabled={full}
                                  onClick={() => {
                                    onUseBerryOnPokemon(b.id, poke.uid);
                                    setSelectedBerryForHeal(null);
                                  }}
                                  className="px-2.5 py-1.5 rounded-lg bg-[#EFE6D2] border border-[#D9CCB4] text-xs font-medium text-[#4A3728] hover:bg-[#E5D8BC] disabled:opacity-45 cursor-pointer tabular-nums"
                                >
                                  {sp.name} ({poke.hp}/{poke.maxHp})
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold text-[#7A6652] mb-2">
                  Berry Max (Syarat 1× Let&apos;s Join ! per Battle)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {BERRIES.filter((b) => b.category === 'spesial').map((b) => {
                    const qty = gameState.bag.berries[b.id] || 0;
                    return (
                      <div
                        key={b.id}
                        className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4]"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="w-3.5 h-3.5 rounded-full shrink-0"
                            style={
                              b.dualColor
                                ? {
                                    background: `linear-gradient(135deg, ${b.color} 50%, ${b.dualColor} 50%)`,
                                    border: '1px solid #4A3728',
                                  }
                                : { backgroundColor: b.color }
                            }
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-[#4A3728] truncate">
                              {b.name}
                            </div>
                            <div className="text-[16.5px] leading-snug text-[#7A6652] truncate">
                              Jual {b.berrySellPrice} Koin · Let&apos;s Join !
                            </div>
                          </div>
                        </div>
                        <span className="text-sm font-bold text-[#4A3728] tabular-nums shrink-0">
                          {qty}×
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold text-[#7A6652] mb-2">Bibit Kebun di Tas</h3>
                <div className="flex flex-wrap gap-2">
                  {BERRIES.filter((b) => (gameState.bag.seeds[b.id] || 0) > 0).length === 0 ? (
                    <span className="text-xs text-[#7A6652]">Tidak ada bibit di Tas.</span>
                  ) : (
                    BERRIES.filter((b) => (gameState.bag.seeds[b.id] || 0) > 0).map((b) => (
                      <div
                        key={b.id}
                        className="px-3 py-1.5 rounded-lg bg-[#FFFDF8] border border-[#D9CCB4] text-xs font-medium text-[#4A3728] tabular-nums"
                      >
                        Bibit {b.name}: {gameState.bag.seeds[b.id]}×
                      </div>
                    ))
                  )}
                </div>
              </div>
                </>
              )}
            </div>
          )}

          {/* TAB POKEBALL */}
          {modal.type === 'BAG' && tasTab === 'POKEBALL' && (
            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-[#EFE6D2]/75 border border-[#D9CCB4] text-xs text-[#4A3728]">
                Lempar Poké Ball saat pertarungan liar atau Tim Battle Co-op untuk menangkap Pokémon. Beli stok tambahan di Poke Center &amp; Mart (Area 1B).
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {(Object.keys(POKE_BALLS) as BallId[]).map((ballId) => {
                  const b = POKE_BALLS[ballId];
                  const qty = gameState.bag.balls[ballId] || 0;
                  const thresholdLabel =
                    ballId === 'master_ball'
                      ? '100% pasti berhasil di segala HP'
                      : ballId === 'ultra_ball'
                        ? 'Pasti tangkap bila HP liar ≤ 50%'
                        : 'Pasti tangkap bila HP liar ≤ 10%';
                  return (
                    <div
                      key={ballId}
                      className="p-4 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] flex flex-col justify-between gap-2.5"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-display text-sm font-bold text-[#4A3728]">
                            {b.name}
                          </span>
                          <span className="text-base font-bold text-[#D94E41] tabular-nums">
                            {qty}×
                          </span>
                        </div>
                        <div className="text-xs font-semibold text-[#2F855A]">
                          {thresholdLabel}
                        </div>
                        <p className="text-xs text-[#7A6652] leading-relaxed">
                          {b.description}
                        </p>
                      </div>
                      <div className="pt-2 border-t border-[#D9CCB4] text-xs text-[#7A6652] tabular-nums">
                        Beli {b.buyPrice.toLocaleString('id-ID')} Koin · Jual {b.sellPrice.toLocaleString('id-ID')} Koin
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB SIMPAN & EKSPOR .JSON */}
          {modal.type === 'BAG' && tasTab === 'SIMPAN' && (
            <div className="space-y-4">
              {/* Akun Google & Simpanan Cloud */}
              <div className="p-3.5 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] space-y-3">
                {!authUser ? (
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="text-xs font-bold text-[#1E3A8A]">
                        Akun Google &amp; Simpanan Cloud
                      </div>
                      <div className="text-[16.5px] leading-snug text-[#475569]">
                        Masuk dengan Google untuk mencadangkan progres ke Cloud dan mengaktifkan duel PvP online.
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        onGoogleLogin();
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-semibold hover:bg-[#1D4ED8] cursor-pointer whitespace-nowrap"
                    >
                      <LogIn className="w-3.5 h-3.5" />
                      <span>Masuk dengan Google</span>
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#1E3A8A] truncate">
                          {trainerProfile?.displayName || authUser.displayName || 'Pelatih Google'}
                        </div>
                        <div className="text-[16.5px] leading-snug text-[#475569] tabular-nums">
                          Rating PvP: {trainerProfile?.pvpRating ?? 1000} Poin · {trainerProfile?.wins ?? 0}M / {trainerProfile?.losses ?? 0}K
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          onGoogleLogout();
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#BFDBFE] text-xs font-semibold text-[#D94E41] hover:bg-[#FEE2E2] cursor-pointer whitespace-nowrap"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Keluar</span>
                      </button>
                    </div>

                    <div className="space-y-2">
                      {cloudSaves.map((cs) => (
                        <div
                          key={`save-cloud-${cs.slotIndex}`}
                          className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-lg bg-white border border-[#BFDBFE]"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-[#1E3A8A] truncate">
                              Cloud Slot {cs.slotIndex} · {cs.empty ? 'Kosong' : cs.playerName}
                            </div>
                            {!cs.empty && (
                              <div className="text-[16.5px] leading-snug text-[#475569] tabular-nums truncate">
                                {(cs.areaId && AREA_LABELS[cs.areaId]) || 'Area'} ·{' '}
                                {(cs.coins ?? 0).toLocaleString('id-ID')} Koin
                              </div>
                            )}
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            {!cs.empty && (
                              <button
                                type="button"
                                disabled={cloudBusy}
                                onClick={() => onLoadFromCloud(cs.slotIndex)}
                                className="px-2.5 py-1.5 rounded-lg bg-[#EFE6D2] border border-[#D9CCB4] text-[#4A3728] text-xs font-semibold hover:bg-[#E5D8BC] disabled:opacity-45 cursor-pointer whitespace-nowrap"
                              >
                                Muat
                              </button>
                            )}
                            <button
                              type="button"
                              disabled={cloudBusy}
                              onClick={() => onSaveToCloud(cs.slotIndex)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#2563EB] text-white text-xs font-semibold hover:bg-[#1D4ED8] disabled:opacity-45 cursor-pointer whitespace-nowrap"
                            >
                              <Cloud className="w-3.5 h-3.5" />
                              <span>{cloudBusy ? 'Menyimpan...' : `Simpan Cloud ${cs.slotIndex}`}</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>

              <div className="space-y-2">
                <div className="text-xs font-bold text-[#7A6652]">
                  Simpan ke Slot Browser (3 Slot localStorage)
                </div>
                {slotSummaries.map((slot) => (
                  <div
                    key={slot.slotIndex}
                    className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4]"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[#4A3728]">
                        Slot {slot.slotIndex} ·{' '}
                        {slot.empty ? 'Kosong' : slot.playerName}
                      </div>
                      {!slot.empty && (
                        <div className="text-xs text-[#7A6652] tabular-nums truncate">
                          {slot.areaName} · Musim {slot.seasonName} Hari {slot.day} ·{' '}
                          {slot.coins?.toLocaleString('id-ID')} Koin
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => onSaveToSlot(slot.slotIndex)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#2F855A] text-white text-xs font-semibold hover:bg-[#276749] cursor-pointer whitespace-nowrap"
                    >
                      {gameState.slotIndex === slot.slotIndex ? (
                        <Check className="w-3.5 h-3.5" />
                      ) : (
                        <Save className="w-3.5 h-3.5" />
                      )}
                      <span>Simpan Slot {slot.slotIndex}</span>
                    </button>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-[#D9CCB4] flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={onDownloadJson}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#4A3728] text-[#FFFBEB] text-xs font-semibold hover:bg-[#3A2B1F] cursor-pointer whitespace-nowrap"
                >
                  <Download className="w-4 h-4" />
                  <span>Unduh Berkas {gameState.playerName}.json</span>
                </button>

                <button
                  type="button"
                  onClick={onExitToTitle}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#EFE6D2] border border-[#D9CCB4] text-[#D94E41] text-xs font-semibold hover:bg-[#E5D8BC] cursor-pointer whitespace-nowrap"
                >
                  <Home className="w-4 h-4" />
                  <span>Kembali ke Layar Awal</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB SUARA (PALING KANAN) */}
          {modal.type === 'BAG' && tasTab === 'SUARA' && (() => {
            const pct = Math.round(masterVolume * 100);
            const effectiveBoost = (masterVolume * 1.75).toFixed(2);
            return (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <div className="font-display text-sm font-bold text-[#4A3728]">
                      Status Suara Game
                    </div>
                    <div className="text-xs text-[#7A6652]">
                      {muted
                        ? 'Semua musik latar dan efek suara sedang dibisukan.'
                        : 'Musik latar (maks 85% dari SFX) dan efek suara sedang aktif.'}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onToggleMute}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      muted
                        ? 'bg-[#D94E41] text-white hover:bg-[#C03E32]'
                        : 'bg-[#2F855A] text-white hover:bg-[#276749]'
                    }`}
                  >
                    {muted ? (
                      <VolumeX className="w-4 h-4" />
                    ) : (
                      <Volume2 className="w-4 h-4" />
                    )}
                    <span>{muted ? 'Suara Bisu' : 'Suara Aktif'}</span>
                  </button>
                </div>

                <div className="p-4 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="font-display text-sm font-bold text-[#4A3728]">
                        Penggeser Volume Maksimal (1.75×)
                      </div>
                      <div className="text-xs text-[#7A6652] tabular-nums">
                        Daya suara saat ini: {pct}% ({effectiveBoost}× volume awal)
                      </div>
                    </div>
                    <span className="text-lg font-bold text-[#D94E41] tabular-nums">
                      {pct}%
                    </span>
                  </div>

                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={pct}
                    aria-label="Penggeser Volume Game"
                    onChange={(e) => onSetMasterVolume(Number(e.target.value) / 100)}
                    className="w-full h-2.5 rounded-lg appearance-none cursor-pointer bg-[#EFE6D2] accent-[#D94E41]"
                  />

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {[0, 25, 50, 75, 100].map((preset) => {
                        const isSel = pct === preset;
                        return (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => {
                              onSetMasterVolume(preset / 100);
                              if (!muted && preset > 0) soundEngine.playClick();
                            }}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold tabular-nums transition-colors cursor-pointer ${
                              isSel
                                ? 'bg-[#4A3728] text-[#FFFBEB]'
                                : 'bg-[#EFE6D2] border border-[#D9CCB4] text-[#4A3728] hover:bg-[#E5D8BC]'
                            }`}
                          >
                            {preset}%
                          </button>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={() => soundEngine.playPortalChime()}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#2F855A] text-white text-xs font-semibold hover:bg-[#276749] cursor-pointer whitespace-nowrap"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Uji Suara</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      </div>
    </div>
  );
};
