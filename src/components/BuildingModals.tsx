import React, { useState } from 'react';
import {
  Archive,
  BedDouble,
  Coins,
  Heart,
  Swords,
  X,
} from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import {
  BERRIES,
  BUILDINGS,
  MAX_POKEMON_LEVEL,
  POKE_BALLS,
  POKEMON_SPECIES,
} from '../data/gameData';
import { BallId, BerryCategory, BuildingId, GameStateData } from '../types/game';
import { SEASON_NAMES } from '../utils/saveManager';

function renderBerrySwatchStyle(color: string, dualColor?: string): React.CSSProperties {
  if (dualColor) {
    return {
      background: `linear-gradient(135deg, ${color} 50%, ${dualColor} 50%)`,
      border: '1px solid #4A3728',
    };
  }
  return { backgroundColor: color };
}

interface BuildingModalsProps {
  buildingId: BuildingId;
  gameState: GameStateData;
  onClose: () => void;
  onHealAndSleep: (skipToMorning: boolean) => void;
  onMoveHomeItemToBag: (berryId: string, amount: number) => void;
  onSetWorkerPokemon: (uid: string | null) => void;
  onBuySeed: (berryId: string, qty: number) => void;
  onSellSeed: (berryId: string, qty: number) => void;
  onHealTeamFree: () => void;
  onBuyBall: (ballId: BallId, qty: number) => void;
  onSellBall: (ballId: BallId, qty: number) => void;
  onBuyBerry: (berryId: string, qty: number) => void;
  onSellBerry: (berryId: string, qty: number) => void;
  onTrainPokemonExp: (uid: string, expGain: number, costCoins: number) => void;
}

export const BuildingModals: React.FC<BuildingModalsProps> = ({
  buildingId,
  gameState,
  onClose,
  onHealAndSleep,
  onMoveHomeItemToBag,
  onSetWorkerPokemon,
  onBuySeed,
  onSellSeed,
  onHealTeamFree,
  onBuyBall,
  onSellBall,
  onBuyBerry,
  onSellBerry,
  onTrainPokemonExp,
}) => {
  const building = BUILDINGS[buildingId];
  const [rumahTab, setRumahTab] = useState<'REST' | 'INVENTORY' | 'WORKER'>('REST');
  const [centerTab, setCenterTab] = useState<'HEAL' | 'BALLS' | 'BERRIES'>('HEAL');
  const [marketFilter, setMarketFilter] = useState<'ALL' | BerryCategory>('ALL');
  const [selectedTrainUid, setSelectedTrainUid] = useState(
    gameState.activePokemonUid || gameState.team[0]?.uid
  );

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
                  { id: 'WORKER' as const, label: 'Pekerja Kebun' },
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
                      Hasil panen 2× dari Kebun 40 Petak disimpan otomatis ke Inventori Rumah. Pindahkan ke Tas untuk dipakai di pertarungan atau dijual di Poke Center & Mart.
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
                                {b.summonOnly || b.healAmount <= 0
                                  ? `Syarat Let's Join ! · Harga jual ${b.berrySellPrice} Koin`
                                  : `Pulihkan ${b.healAmount} HP · Harga jual ${b.berrySellPrice} Koin`}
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

              {rumahTab === 'WORKER' && (
                <div className="space-y-3">
                  <p className="text-xs text-[#7A6652]">
                    Pilih satu Pokémon untuk bekerja otomatis menyiram dan memanen 40 petak kebun di Area 00 (hasil panen 2× langsung masuk ke Inventori Rumah).
                  </p>
                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() => onSetWorkerPokemon(null)}
                      className={`w-full flex items-center justify-between p-3 rounded-xl border text-left cursor-pointer ${
                        gameState.workerPokemonUid === null
                          ? 'bg-[#FFFDF8] border-[#D94E41]'
                          : 'bg-[#EFE6D2]/60 border-[#D9CCB4]'
                      }`}
                    >
                      <span className="text-sm font-semibold text-[#4A3728]">
                        Tidak Ada Pekerja Kebun
                      </span>
                      <span className="text-xs text-[#7A6652]">
                        {gameState.workerPokemonUid === null ? 'Aktif' : 'Pilih'}
                      </span>
                    </button>

                    {allOwnedPokemon.map((poke) => {
                      const sp = POKEMON_SPECIES[poke.speciesId];
                      const isWorker = gameState.workerPokemonUid === poke.uid;
                      return (
                        <button
                          key={poke.uid}
                          type="button"
                          onClick={() => onSetWorkerPokemon(poke.uid)}
                          className={`w-full flex items-center justify-between gap-3 p-3 rounded-xl border text-left cursor-pointer ${
                            isWorker
                              ? 'bg-[#FFFDF8] border-[#2F855A]'
                              : 'bg-[#EFE6D2]/50 border-[#D9CCB4] hover:bg-[#EFE6D2]'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <img
                              src={sp.spritePath}
                              alt={sp.name}
                              referrerPolicy="no-referrer"
                              className="w-9 h-9 object-contain shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="text-sm font-semibold text-[#4A3728] truncate">
                                {sp.name} · Lv.{poke.level}
                              </div>
                              <div className="text-xs text-[#7A6652]">
                                {isWorker ? 'Sedang merawat Kebun 40 Petak' : 'Siap membantu di kebun'}
                              </div>
                            </div>
                          </div>
                          <span
                            className={`text-xs font-semibold whitespace-nowrap ${
                              isWorker ? 'text-[#2F855A]' : 'text-[#7A6652]'
                            }`}
                          >
                            {isWorker ? 'Bertugas' : 'Tugaskan'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}


            </>
          )}

          {buildingId === 'poke_market' && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs text-[#7A6652]">
                  Beli dan jual {BERRIES.length} bibit Berry (5 Alam, 8 Musiman, &amp; 4 Berry Max). Bibit Berry Max tumbuh 5 hari di semua musim.
                </p>
                <div className="flex flex-wrap gap-1 p-1 bg-[#EFE6D2] rounded-lg border border-[#D9CCB4]">
                  {[
                    { id: 'ALL' as const, label: `Semua (${BERRIES.length})` },
                    { id: 'alam' as const, label: 'Alam (5)' },
                    { id: 'musiman' as const, label: 'Musiman (8)' },
                    { id: 'spesial' as const, label: 'Berry Max (4)' },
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
                      : b.category === 'spesial'
                        ? 'Semua Musim · Tumbuh 5 Hari'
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
          )}

          {(buildingId === 'poke_center_mart' || buildingId === 'poke_center_mart_2d') && (
            <>
              <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#EFE6D2] rounded-xl border border-[#D9CCB4]">
                {[
                  { id: 'HEAL' as const, label: 'Pulihkan HP Gratis' },
                  { id: 'BALLS' as const, label: '3 Jenis Poké Ball' },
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
                          <span
                            className="w-5 h-5 rounded-full border-2 border-[#4A3728] shrink-0"
                            style={{ backgroundColor: ball.color }}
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

              {centerTab === 'BERRIES' && (
                <div className="divide-y divide-[#D9CCB4] border border-[#D9CCB4] rounded-xl bg-[#FFFDF8]">
                  {BERRIES.map((b) => {
                    const owned = gameState.bag.berries[b.id] || 0;
                    const canBuyFruit = b.berryBuyPrice > 0 && !b.summonOnly;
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
                              {canBuyFruit
                                ? `Pulihkan ${b.healAmount} HP · Beli ${b.berryBuyPrice} Koin · Jual ${b.berrySellPrice} Koin`
                                : `Syarat Let's Join ! · Hanya dari Kebun · Jual ${b.berrySellPrice} Koin`}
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
            const selectedTrainPoke = gameState.team.find((p) => p.uid === selectedTrainUid);
            const isMaxLevel = (selectedTrainPoke?.level ?? 0) >= MAX_POKEMON_LEVEL;
            return (
              <div className="space-y-4">
                <p className="text-xs text-[#7A6652]">
                  Pilih anggota tim Pokémon Anda dan gunakan Koin untuk meningkatkan EXP serta menaikkan level (maksimal Lv. {MAX_POKEMON_LEVEL}) sebelum menghadapi Trio Sinnoh di Area 3B.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {gameState.team.map((poke) => {
                    const sp = POKEMON_SPECIES[poke.speciesId];
                    const selected = poke.uid === selectedTrainUid;
                    const maxed = poke.level >= MAX_POKEMON_LEVEL;
                    return (
                      <button
                        key={poke.uid}
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          setSelectedTrainUid(poke.uid);
                        }}
                        className={`flex items-center gap-3 p-3 rounded-xl border text-left cursor-pointer ${
                          selected
                            ? 'bg-[#FFFDF8] border-[#D94E41] ring-1 ring-[#D94E41]'
                            : 'bg-[#EFE6D2]/60 border-[#D9CCB4] hover:bg-[#EFE6D2]'
                        }`}
                      >
                        <img
                          src={sp.spritePath}
                          alt={sp.name}
                          referrerPolicy="no-referrer"
                          className="w-11 h-11 object-contain shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-semibold text-[#4A3728] truncate">
                            {sp.name} · Lv.{poke.level}
                          </div>
                          <div className="text-xs text-[#7A6652] tabular-nums">
                            {maxed ? `Maks. Lv.${MAX_POKEMON_LEVEL}` : `EXP ${poke.exp}/${poke.nextExp}`} · ATK {poke.atk} · HP {poke.maxHp}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {selectedTrainUid && (
                  <div className="space-y-2 pt-2">
                    {isMaxLevel && (
                      <div className="px-3 py-2 rounded-lg bg-[#EFE6D2] border border-[#D9CCB4] text-xs font-semibold text-[#2F855A]">
                        Pokémon terpilih sudah mencapai level maksimal (Lv. {MAX_POKEMON_LEVEL}).
                      </div>
                    )}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {[
                        { label: 'Latihan Dasar', exp: 600, cost: 100 },
                        { label: 'Latihan Menengah', exp: 2400, cost: 250 },
                        { label: 'Latihan Intensif', exp: 7500, cost: 700 },
                      ].map((pkg) => (
                        <button
                          key={pkg.label}
                          type="button"
                          disabled={gameState.coins < pkg.cost || isMaxLevel}
                          onClick={() => onTrainPokemonExp(selectedTrainUid, pkg.exp, pkg.cost)}
                          className="p-3.5 rounded-xl bg-[#4A3728] text-[#FFFBEB] text-left hover:bg-[#3A2B1F] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer space-y-1"
                        >
                          <div className="flex items-center gap-1.5 text-xs font-bold">
                            <Swords className="w-3.5 h-3.5 text-[#FDE68A]" />
                            <span>{pkg.label}</span>
                          </div>
                          <div className="text-sm font-bold text-[#FDE68A] tabular-nums">
                            +{pkg.exp.toLocaleString('id-ID')} EXP
                          </div>
                          <div className="text-xs text-[#E5D8BC] tabular-nums">
                            Biaya: {pkg.cost.toLocaleString('id-ID')} Koin
                          </div>
                        </button>
                      ))}
                    </div>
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
