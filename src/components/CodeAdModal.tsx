import React, { useEffect, useState } from 'react';
import {
  Coins,
  Gift,
  Tv,
  X,
  CheckCircle2,
  AlertCircle,
  Clock,
  Sparkles,
  Eye,
  EyeOff,
} from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import {
  AD_DURATION_SEC,
  AD_REWARD_COINS,
  getGiftCodeRewardRangeLabel,
} from '../data/gameData';
import { GameStateData } from '../types/game';
import { PokemonAdStage } from './PokemonAdStage';

interface CodeAdModalProps {
  gameState: GameStateData;
  onClose: () => void;
  onRedeemGiftCode: (code: string) => { ok: boolean; message: string };
  onCompleteSimulatedAd: () => void;
}

export const CodeAdModal: React.FC<CodeAdModalProps> = ({
  gameState,
  onClose,
  onRedeemGiftCode,
  onCompleteSimulatedAd,
}) => {
  const [giftInput, setGiftInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [giftStatus, setGiftStatus] = useState<{ ok: boolean; msg: string } | null>(null);

  const [adState, setAdState] = useState<'IDLE' | 'WATCHING' | 'REWARDED'>('IDLE');
  const [secondsLeft, setSecondsLeft] = useState<number>(AD_DURATION_SEC);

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
              <Gift className="w-5 h-5 text-[#D94E41]" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-base sm:text-lg font-bold text-[#4A3728] truncate">
                Menu Kode &amp; Iklan
              </h2>
              <p className="text-xs text-[#7A6652] truncate">
                Klaim koin gratis lewat kode hadiah atau tonton iklan Pokémon bergerak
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
          {/* BAGIAN 1: KODE HADIAH RAHASIA */}
          <div className="p-4 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] shadow-xs space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold text-[#4A3728]">
                <Gift className="w-4 h-4 text-[#D94E41]" />
                <span>Tukar Kode Hadiah</span>
              </div>
              <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-[#D94E41]/10 text-[#D94E41] border border-[#D94E41]/20 tabular-nums">
                {getGiftCodeRewardRangeLabel()}
              </span>
            </div>

            <p className="text-xs text-[#7A6652] leading-relaxed">
              Masukkan kode rahasia resmi untuk mendapatkan{' '}
              <strong className="text-[#D94E41]">{getGiftCodeRewardRangeLabel()}</strong> (1× klaim per kode per save).
            </p>

            <div className="flex gap-2">
              <div className="relative flex-1">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={giftInput}
                  onChange={(e) => setGiftInput(e.target.value.trim())}
                  placeholder="Ketik kode rahasia..."
                  className="w-full pl-3 pr-10 py-2 rounded-lg bg-[#F7F1E3] border border-[#D9CCB4] text-sm text-[#4A3728] placeholder-[#A08C75] focus:outline-none focus:ring-2 focus:ring-[#D94E41]/40"
                />
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setShowPassword((prev) => !prev);
                  }}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#7A6652] hover:text-[#4A3728] p-1 cursor-pointer transition-colors"
                  title={showPassword ? 'Sembunyikan kode' : 'Lihat kode'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  const res = onRedeemGiftCode(giftInput.trim());
                  setGiftStatus({ ok: res.ok, msg: res.message });
                }}
                className="px-4 py-2 rounded-lg bg-[#D94E41] text-white text-xs font-semibold hover:bg-[#C03E32] cursor-pointer whitespace-nowrap transition-colors"
              >
                Klaim Kode
              </button>
            </div>

            {giftStatus && (
              <div
                className={`flex items-center gap-2 p-2.5 rounded-lg text-xs font-semibold ${
                  giftStatus.ok
                    ? 'bg-[#2F855A]/10 text-[#2F855A] border border-[#2F855A]/25'
                    : 'bg-[#D94E41]/10 text-[#D94E41] border border-[#D94E41]/25'
                }`}
              >
                {giftStatus.ok ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0" />
                )}
                <span>{giftStatus.msg}</span>
              </div>
            )}
          </div>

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
                  className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white text-xs sm:text-sm font-bold shadow-sm transition-colors cursor-pointer"
                >
                  <Tv className="w-4 h-4" />
                  <span>Tonton Iklan Pokémon 30 Detik (+{AD_REWARD_COINS.toLocaleString('id-ID')} Koin)</span>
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
                  <CheckCircle2 className="w-6 h-6" />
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
