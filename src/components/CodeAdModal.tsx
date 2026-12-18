import React, { useEffect, useState } from 'react';
import {
  Coins,
  Tv,
  X,
  Clock,
  Sparkles,
  Check,
} from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import {
  AD_DURATION_SEC,
  AD_REWARD_COINS,
} from '../data/gameData';
import { GameStateData } from '../types/game';
import { PokemonAdStage } from './PokemonAdStage';

interface CodeAdModalProps {
  gameState: GameStateData;
  onClose: () => void;
  onCompleteSimulatedAd: () => void;
}

export const CodeAdModal: React.FC<CodeAdModalProps> = ({
  gameState,
  onClose,
  onCompleteSimulatedAd,
}) => {


  const [adState, setAdState] = useState<'IDLE' | 'WATCHING' | 'REWARDED'>('IDLE');
  const [secondsLeft, setSecondsLeft] = useState<number>(AD_DURATION_SEC);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    const t = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const AD_COOLDOWN_MS = 15 * 60 * 1000; // 15 menit
  const lastWatched = gameState.lastAdWatchedTimestamp || 0;
  const elapsed = nowMs - lastWatched;
  const remMs = Math.max(0, AD_COOLDOWN_MS - elapsed);
  const canWatch = remMs === 0;
  const remMin = Math.floor(remMs / 60000);
  const remSec = Math.floor((remMs % 60000) / 1000);

  // Timer 30 detik untuk iklan animasi Pokémon
  useEffect(() => {
    if (adState !== 'WATCHING') return;

    if (secondsLeft <= 0) {
      setAdState('REWARDED');
      onCompleteSimulatedAd();
      soundEngine.playHarvest();
      return;
    }

    const timer = setTimeout(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => clearTimeout(timer);
  }, [adState, secondsLeft, onCompleteSimulatedAd]);

  const handleStartAd = () => {
    if (!canWatch) return;
    soundEngine.playClick();
    setSecondsLeft(AD_DURATION_SEC);
    setAdState('WATCHING');
  };

  const handleCancelAd = () => {
    soundEngine.playClick();
    setAdState('IDLE');
    setSecondsLeft(AD_DURATION_SEC);
  };

  const progressPct = ((AD_DURATION_SEC - secondsLeft) / AD_DURATION_SEC) * 100;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#2B2118]/65 p-3 sm:p-4 backdrop-blur-xs select-none">
      <div className="w-full max-w-xl max-h-[92vh] flex flex-col bg-[#F7F1E3] border border-[#D9CCB4] rounded-2xl shadow-2xl overflow-hidden parchment-scroll">
        {/* Header Modal */}
        <div className="flex items-center justify-between gap-3 px-5 py-4 bg-[#EFE6D2] border-b border-[#D9CCB4]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] flex items-center justify-center shrink-0">
              <Tv className="w-5 h-5 text-[#D97706]" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-base sm:text-lg font-bold text-[#4A3728] truncate">
                Menu Iklan Pokémon
              </h2>
              <p className="text-xs text-[#7A6652] truncate">
                Tonton iklan simulasi Pokémon bergerak untuk mendapatkan koin gratis
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <div className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#FFFDF8] border border-[#D9CCB4] text-xs font-bold text-[#B45309] tabular-nums">
              <Coins className="w-4 h-4 text-[#D97706]" />
              <span>{gameState.coins.toLocaleString('id-ID')} Koin</span>
            </div>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onClose();
              }}
              className="p-1.5 rounded-lg bg-[#FFFDF8] border border-[#D9CCB4] text-[#7A6652] hover:text-[#4A3728] hover:bg-[#E5D8BC] cursor-pointer transition-colors"
              title="Tutup Modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Konten Modal */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4">


          {/* BAGIAN 2: IKLAN ANIMASI POKEMON 30 DETIK (DAPAT 1.000 KOIN) */}
          <div className="p-4 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] shadow-xs space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold text-[#4A3728]">
                <Tv className="w-4 h-4 text-[#D97706]" />
                <span>Iklan Animasi Pokémon (30 Detik)</span>
              </div>
              <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-[#2F855A]/10 text-[#2F855A] border border-[#2F855A]/25 tabular-nums">
                +{AD_REWARD_COINS.toLocaleString('id-ID')} Koin
              </span>
            </div>

            <p className="text-xs text-[#7A6652] leading-relaxed">
              Tonton animasi gerak Pokémon di miniatur padang rumput selama <strong>{AD_DURATION_SEC} detik</strong> (berganti acak tiap 5 detik) untuk menerima bonus{' '}
              <strong className="text-[#2F855A]">+{AD_REWARD_COINS.toLocaleString('id-ID')} Koin</strong>.
            </p>

            {adState === 'IDLE' && (
              <div className="space-y-3">
                <div className="p-3 rounded-lg bg-[#F7F1E3] border border-[#D9CCB4] flex items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2 text-xs text-[#4A3728]">
                    <Sparkles className="w-4 h-4 text-[#D97706] shrink-0" />
                    <span>6 Pokémon berbeda berpatroli bebas secara acak (5 detik / Pokémon)</span>
                  </div>
                  <span className="text-[11px] font-bold text-[#2F855A] shrink-0">
                    +{AD_REWARD_COINS} Koin
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleStartAd}
                  disabled={!canWatch}
                  className={`w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs sm:text-sm font-bold shadow-sm transition-colors ${
                    canWatch
                      ? 'bg-[#D97706] hover:bg-[#B45309] text-white cursor-pointer'
                      : 'bg-[#D9CCB4] text-[#7A6652] cursor-not-allowed'
                  }`}
                >
                  <Tv className="w-4 h-4" />
                  <span>
                    {canWatch
                      ? `Tonton Iklan Pokémon 30 Detik (+${AD_REWARD_COINS.toLocaleString('id-ID')} Koin)`
                      : `Tunggu ${remMin}m ${remSec}s Lagi (Coating 15 Menit)`}
                  </span>
                </button>
              </div>
            )}

            {adState === 'WATCHING' && (
              <div className="space-y-3">
                {/* Panggung Animasi Pokémon Gerak */}
                <PokemonAdStage secondsLeft={secondsLeft} totalDuration={AD_DURATION_SEC} />

                {/* Status Hitung Mundur & Progres */}
                <div className="p-3 rounded-xl bg-[#2B2118] text-[#FFFBEB] border border-[#4A3728] space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="inline-flex items-center gap-1.5 text-[#FCD34D]">
                      <Tv className="w-3.5 h-3.5" />
                      <span>Tayangan Animasi Berlangsung</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-white tabular-nums">
                      <Clock className="w-3.5 h-3.5 text-[#FCD34D]" />
                      <span>Sisa {secondsLeft} detik</span>
                    </span>
                  </div>

                  <div className="w-full h-2 rounded-full bg-[#4A3728] overflow-hidden">
                    <div
                      className="h-full bg-[#F59E0B] transition-all duration-300"
                      style={{ width: `${Math.min(100, progressPct)}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={handleCancelAd}
                    className="px-3.5 py-2 rounded-lg bg-[#EFE6D2] border border-[#D9CCB4] text-[#4A3728] text-xs font-semibold hover:bg-[#E5D8BC] cursor-pointer transition-colors"
                  >
                    Batal Nonton
                  </button>
                  <span className="text-xs text-[#7A6652] italic tabular-nums">
                    Hadiah +{AD_REWARD_COINS} Koin otomatis masuk saat detik ke-0
                  </span>
                </div>
              </div>
            )}

            {adState === 'REWARDED' && (
              <div className="p-4 rounded-xl bg-[#2F855A]/10 border border-[#2F855A]/30 text-center space-y-2.5">
                <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#2F855A]/20 text-[#2F855A]">
                  <Check className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-[#2F855A]">
                    Selamat! Iklan 30 Detik Selesai
                  </h4>
                  <p className="text-xs text-[#4A3728] mt-0.5">
                    Bonus <strong>+{AD_REWARD_COINS.toLocaleString('id-ID')} Koin</strong> telah ditambahkan ke saldo Anda.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setAdState('IDLE')}
                  className="px-4 py-2 rounded-lg bg-[#2F855A] hover:bg-[#276749] text-white text-xs font-bold cursor-pointer transition-colors"
                >
                  Tonton Iklan Lagi
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Footer info */}
        <div className="px-5 py-3 bg-[#EFE6D2] border-t border-[#D9CCB4] flex items-center justify-between text-xs text-[#7A6652]">
          <span>Menu cepat dari tombol di atas Zoom</span>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onClose();
            }}
            className="px-3 py-1 rounded-md bg-[#FFFDF8] border border-[#D9CCB4] text-[#4A3728] font-semibold hover:bg-[#E5D8BC] cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
