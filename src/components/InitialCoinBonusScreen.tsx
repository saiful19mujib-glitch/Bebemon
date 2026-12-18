import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Coins,
  Play,
  Tv,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import {
  INITIAL_AD_DURATION_SEC,
  INITIAL_AD_REWARD_COINS,
  POKEMON_SPECIES,
  StarterSpeciesId,
} from '../data/gameData';

interface InitialCoinBonusScreenProps {
  playerName: string;
  selectedSlot: number;
  selectedStarter: StarterSpeciesId;
  muted: boolean;
  onToggleMute: () => void;
  onBack: () => void;
  onStartGame: (bonusCoins: number) => void;
}

const AD_MESSAGES = [
  'Selamat datang di Dunia Pokemon! Jelajahi 7 area terhubung dari Desa Permulaan hingga Kuil Legenda.',
  'Tanam dan siram 40 petak kebun Berry (8×5) di Area 00 untuk panen ganda otomatis saat musim berganti.',
  'Gunakan Mega Card, Fusion Card, dan Hyper Card dari Poke Center & Mart untuk membangkitkan kekuatan puncak tim di pertarungan!',
  'Tantang pelatih lain secara real-time di peta dan raih peringkat tertinggi di Arena PvP!',
];

export const InitialCoinBonusScreen: React.FC<InitialCoinBonusScreenProps> = ({
  playerName,
  selectedSlot,
  selectedStarter,
  muted,
  onToggleMute,
  onBack,
  onStartGame,
}) => {
  const [adStatus, setAdStatus] = useState<'IDLE' | 'WATCHING' | 'COMPLETED'>('IDLE');
  const [secondsLeft, setSecondsLeft] = useState<number>(INITIAL_AD_DURATION_SEC);
  const [progressPct, setProgressPct] = useState<number>(0);
  const adStartedAtRef = useRef<number>(0);

  const starterSpecies = POKEMON_SPECIES[selectedStarter];

  useEffect(() => {
    if (adStatus !== 'WATCHING') return;

    const durationMs = INITIAL_AD_DURATION_SEC * 1000;
    adStartedAtRef.current = Date.now();
    setSecondsLeft(INITIAL_AD_DURATION_SEC);
    setProgressPct(0);

    const timerId = window.setInterval(() => {
      const elapsed = Date.now() - adStartedAtRef.current;
      const clamped = Math.min(durationMs, Math.max(0, elapsed));
      const remSec = Math.max(0, Math.ceil((durationMs - clamped) / 1000));
      setSecondsLeft(remSec);
      setProgressPct((clamped / durationMs) * 100);

      if (clamped >= durationMs) {
        window.clearInterval(timerId);
        soundEngine.playLevelUp();
        setAdStatus('COMPLETED');
      }
    }, 100);

    return () => window.clearInterval(timerId);
  }, [adStatus]);

  const activeMessageIdx =
    Math.min(
      AD_MESSAGES.length - 1,
      Math.floor((progressPct / 100) * AD_MESSAGES.length)
    );

  return (
    <div className="w-full h-full flex flex-col justify-between p-4 sm:p-8 pointer-events-none">
      {/* Bar Atas: Kontrol Suara */}
      <div className="flex items-center justify-end pointer-events-auto">
        <button
          type="button"
          onClick={() => onToggleMute()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#F7F1E3]/95 border border-[#D9CCB4] text-[#4A3728] text-sm font-medium shadow-sm hover:bg-[#EFE6D2] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {muted ? (
            <VolumeX className="w-4 h-4 text-[#D94E41]" />
          ) : (
            <Volume2 className="w-4 h-4 text-[#2F855A]" />
          )}
          <span>{muted ? 'Suara Bisu' : 'Suara Aktif'}</span>
        </button>
      </div>

      {/* Kartu Pilihan Lanjut atau Dapatkan Koin Awal */}
      <div className="flex items-center justify-center my-auto pointer-events-auto">
        <div className="w-full max-w-3xl max-h-[86vh] overflow-y-auto parchment-scroll bg-[#F7F1E3]/96 border border-[#D9CCB4] rounded-2xl shadow-xl p-5 sm:p-7 space-y-5">
          {/* Header & Ringkasan Profil Awal */}
          <div className="flex items-center justify-between gap-3 border-b border-[#D9CCB4] pb-3.5">
            <div className="min-w-0">
              <div className="text-xs text-[#7A6652] tabular-nums">
                Langkah 4 dari 4 · {playerName.trim()} · Slot {selectedSlot}
              </div>
              <h2 className="font-display text-2xl font-extrabold text-[#4A3728] mt-0.5">
                {adStatus === 'WATCHING'
                  ? 'Tayangan Iklan Sponsor'
                  : adStatus === 'COMPLETED'
                  ? 'Koin Awal Siap Diklaim!'
                  : 'Siap Memulai Petualangan'}
              </h2>
            </div>

            <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-[#EFE6D2]/80 border border-[#D9CCB4] shrink-0">
              <img
                src={starterSpecies.spritePath}
                alt={starterSpecies.name}
                referrerPolicy="no-referrer"
                className="w-9 h-9 object-contain"
              />
              <div className="text-xs">
                <div className="font-bold text-[#4A3728] leading-tight">
                  {starterSpecies.name}
                </div>
                <div className="text-[16.5px] leading-snug text-[#7A6652] tabular-nums">
                  Lv.10
                </div>
              </div>
            </div>
          </div>

          {adStatus === 'IDLE' && (
            <>
              {/* Informasi Koin Awal & Bonus Iklan */}
              <div className="rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] p-4 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-semibold text-[#4A3728]">
                    Koin Awal Standar
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#4A3728] tabular-nums">
                    <Coins className="w-4 h-4 text-[#D97706]" />
                    <span>1.000 Koin</span>
                  </span>
                </div>
                <div className="border-t border-[#D9CCB4]/70 pt-3 flex items-start justify-between gap-3">
                  <div className="space-y-0.5">
                    <div className="text-sm font-bold text-[#2F855A]">
                      Bonus Dapatkan Koin Awal
                    </div>
                    <p className="text-xs text-[#7A6652] leading-relaxed">
                      Tonton tayangan iklan selama {INITIAL_AD_DURATION_SEC} detik untuk mendapatkan tambahan{' '}
                      <span className="font-bold text-[#B45309]">
                        +{INITIAL_AD_REWARD_COINS.toLocaleString('id-ID')} Koin
                      </span>{' '}
                      (total awal 2.000 Koin).
                    </p>
                  </div>
                </div>
              </div>

              {/* Tombol Pilihan Aksi */}
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setAdStatus('WATCHING');
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-[#D97706] text-white font-semibold text-sm text-center shadow-sm hover:bg-[#B45309] transition-colors cursor-pointer"
                >
                  <Tv className="w-4 h-4" />
                  <span>
                    Dapatkan Koin Awal (+{INITIAL_AD_REWARD_COINS.toLocaleString('id-ID')} Koin · Iklan{' '}
                    {INITIAL_AD_DURATION_SEC} Detik)
                  </span>
                </button>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      onBack();
                    }}
                    className="inline-flex items-center justify-center gap-1.5 py-3 px-4 rounded-xl bg-[#EFE6D2] border border-[#D9CCB4] text-[#4A3728] text-sm font-semibold hover:bg-[#E5D8BC] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Kembali</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      onStartGame(0);
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-6 rounded-xl bg-[#D94E41] text-white font-semibold text-sm shadow-sm hover:bg-[#C03E32] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>Lanjut (1.000 Koin)</span>
                  </button>
                </div>
              </div>
            </>
          )}

          {adStatus === 'WATCHING' && (
            <div className="space-y-4">
              {/* Layar Simulasi Iklan 30 Detik */}
              <div className="rounded-xl bg-[#2B2118] text-[#FFFBEB] p-5 border border-[#4A3728] space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FCD34D]">
                    <Tv className="w-4 h-4" />
                    <span>Tayangan Info Dunia Pokemon</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-sm font-bold text-white tabular-nums">
                    <Clock className="w-4 h-4 text-[#FCD34D]" />
                    <span>Sisa {secondsLeft} detik</span>
                  </span>
                </div>

                <div className="min-h-[84px] flex items-center justify-center text-center px-3 py-4 rounded-lg bg-[#3A2B1F] border border-[#5C4633]">
                  <p className="text-sm text-[#F7F1E3] leading-relaxed max-w-md">
                    {AD_MESSAGES[activeMessageIdx]}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <div className="w-full h-2.5 rounded-full bg-[#4A3728] overflow-hidden">
                    <div
                      className="h-full bg-[#F59E0B] transition-[width] duration-100"
                      style={{ width: `${Math.min(100, progressPct)}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[16.5px] leading-snug text-[#D9CCB4] tabular-nums">
                    <span>Hadiah: +{INITIAL_AD_REWARD_COINS.toLocaleString('id-ID')} Koin Awal</span>
                    <span>{Math.round(progressPct)}%</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setAdStatus('IDLE');
                    setSecondsLeft(INITIAL_AD_DURATION_SEC);
                    setProgressPct(0);
                  }}
                  className="py-3 px-4 rounded-xl bg-[#EFE6D2] border border-[#D9CCB4] text-[#4A3728] text-sm font-semibold hover:bg-[#E5D8BC] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  disabled
                  className="flex-1 py-3 px-6 rounded-xl bg-[#D9CCB4] text-[#7A6652] text-sm font-semibold cursor-not-allowed tabular-nums whitespace-nowrap shrink-0"
                >
                  Menunggu Iklan Selesai ({secondsLeft} dtk)...
                </button>
              </div>
            </div>
          )}

          {adStatus === 'COMPLETED' && (
            <div className="space-y-4">
              <div className="rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] p-4 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#2F855A] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <div className="text-sm font-bold text-[#14532D]">
                    Iklan 30 Detik Selesai · +1.000 Koin Diterima!
                  </div>
                  <p className="text-xs text-[#166534] tabular-nums">
                    Saldo awal Anda kini <strong>2.000 Koin</strong> (1.000 Koin standar + 1.000 Koin hadiah iklan).
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onStartGame(INITIAL_AD_REWARD_COINS);
                }}
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-[#2F855A] text-white font-semibold text-sm shadow-sm hover:bg-[#276749] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Mulai Petualangan (2.000 Koin)</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Baris Petunjuk Kontrol Ringkas */}
      <div className="flex justify-center">
        <div className="px-4 py-2 rounded-lg bg-[#F7F1E3]/90 border border-[#D9CCB4] text-xs text-[#4A3728] font-medium text-center max-w-[92vw]">
          Klik Peta untuk Berjalan · Sentuh Pokémon Liar untuk Bertarung
        </div>
      </div>
    </div>
  );
};
