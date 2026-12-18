import React, { useEffect } from 'react';
import { Anchor, ArrowRight, Coins, Compass, Ship, X } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { AREAS } from '../data/gameData';
import { AreaId } from '../types/game';

interface ShipTravelModalProps {
  fromArea: AreaId;
  toArea: AreaId;
  fareCoins: number;
  routeTitle: string;
  playerCoins: number;
  onConfirm: () => void;
  onClose: () => void;
}

export const ShipTravelModal: React.FC<ShipTravelModalProps> = ({
  fromArea,
  toArea,
  fareCoins,
  routeTitle,
  playerCoins,
  onConfirm,
  onClose,
}) => {
  const origin = AREAS[fromArea];
  const destination = AREAS[toArea];
  const canAfford = playerCoins >= fareCoins;
  const remainingCoins = playerCoins - fareCoins;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        soundEngine.playClick();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#1E150C]/70 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ship-travel-title"
    >
      <div className="w-full max-w-lg bg-[#FDFBF7] border border-[#D9CCB4] rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-4 bg-[#F3EFE6] border-b border-[#D9CCB4]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#0284C7] text-white flex items-center justify-center shrink-0 shadow-xs">
              <Ship className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2
                id="ship-travel-title"
                className="font-display text-base font-bold text-[#4A3728] truncate"
              >
                {routeTitle}
              </h2>
              <p className="text-xs text-[#7A6652] truncate">
                Dermaga Kapal Penumpang Nusantara · Tarif sekali jalan
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onClose();
            }}
            aria-label="Tutup dialog kapal"
            className="w-9 h-9 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] text-[#4A3728] hover:bg-[#EFE6D2] flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Ilustrasi Kapal & Rute */}
        <div className="p-5 space-y-4">
          <div className="relative rounded-xl border border-[#7DD3FC]/60 bg-gradient-to-b from-[#0EA5E9] via-[#0284C7] to-[#1E3A8A] p-4 overflow-hidden text-white shadow-inner">
            <div className="flex items-center justify-between gap-2 text-xs font-bold relative z-10">
              <div className="px-2.5 py-1.5 rounded-lg bg-slate-900/55 border border-white/20 backdrop-blur-xs">
                <div className="text-[10px] text-sky-200 uppercase tracking-wide">Asal</div>
                <div className="truncate max-w-[155px]">{origin.name}</div>
              </div>
              <div className="flex items-center gap-1.5 text-amber-300 shrink-0">
                <Compass className="w-4 h-4" />
                <ArrowRight className="w-4 h-4" />
              </div>
              <div className="px-2.5 py-1.5 rounded-lg bg-slate-900/55 border border-white/20 backdrop-blur-xs text-right">
                <div className="text-[10px] text-amber-200 uppercase tracking-wide">Tujuan</div>
                <div className="truncate max-w-[155px]">{destination.name}</div>
              </div>
            </div>

            {/* Ilustrasi Kapal Feri */}
            <div className="mt-3 flex justify-center">
              <svg
                viewBox="0 0 260 110"
                className="w-56 h-24 drop-shadow-md"
                aria-hidden="true"
              >
                {/* Gelombang laut */}
                <path
                  d="M12 86 Q 36 78, 60 86 T 108 86 T 156 86 T 204 86 T 248 86"
                  fill="none"
                  stroke="#BAE6FD"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
                <path
                  d="M28 96 Q 52 90, 76 96 T 124 96 T 172 96 T 220 96"
                  fill="none"
                  stroke="#7DD3FC"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  opacity="0.75"
                />
                {/* Cerobong asap */}
                <rect x="108" y="18" width="22" height="16" rx="4" fill="#DC2626" />
                <rect x="108" y="14" width="22" height="5" rx="2" fill="#1E293B" />
                <circle cx="116" cy="8" r="4" fill="#E2E8F0" opacity="0.7" />
                <circle cx="126" cy="5" r="3" fill="#E2E8F0" opacity="0.55" />
                {/* Anjungan & Kabin */}
                <rect x="78" y="34" width="88" height="22" rx="6" fill="#F8FAFC" stroke="#1E293B" strokeWidth="2.5" />
                <rect x="88" y="40" width="14" height="9" rx="2" fill="#38BDF8" />
                <rect x="108" y="40" width="14" height="9" rx="2" fill="#38BDF8" />
                <rect x="128" y="40" width="14" height="9" rx="2" fill="#38BDF8" />
                <rect x="148" y="40" width="11" height="9" rx="2" fill="#FACC15" />
                {/* Dek utama */}
                <rect x="52" y="53" width="142" height="11" rx="4" fill="#D97706" stroke="#1E293B" strokeWidth="2" />
                {/* Lambung kapal */}
                <path
                  d="M36 62 L218 62 L198 84 L54 84 Z"
                  fill="#0F172A"
                  stroke="#0284C7"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                />
                <path d="M44 68 L210 68" stroke="#FACC15" strokeWidth="3" strokeLinecap="round" />
                {/* Jendela lambung */}
                <circle cx="78" cy="75" r="3.5" fill="#FDE047" />
                <circle cx="102" cy="75" r="3.5" fill="#FDE047" />
                <circle cx="126" cy="75" r="3.5" fill="#FDE047" />
                <circle cx="150" cy="75" r="3.5" fill="#FDE047" />
                <circle cx="174" cy="75" r="3.5" fill="#FDE047" />
              </svg>
            </div>
          </div>

          {/* Rincian Tarif & Saldo */}
          <div className="rounded-xl bg-[#F7F1E3] border border-[#E5D8BC] p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-semibold text-[#6B5744]">
              <span className="inline-flex items-center gap-1.5">
                <Anchor className="w-4 h-4 text-[#0284C7]" />
                Tarif Tiket Kapal (Pulang / Pergi)
              </span>
              <span className="text-sm font-extrabold text-[#B45309] tabular-nums">
                {fareCoins.toLocaleString('id-ID')} Koin
              </span>
            </div>

            <div className="flex items-center justify-between text-xs font-semibold text-[#6B5744]">
              <span className="inline-flex items-center gap-1.5">
                <Coins className="w-4 h-4 text-[#D97706]" />
                Saldo Koin Anda Saat Ini
              </span>
              <span
                className={`text-sm font-extrabold tabular-nums ${
                  canAfford ? 'text-[#2F855A]' : 'text-[#DC2626]'
                }`}
              >
                {playerCoins.toLocaleString('id-ID')} Koin
              </span>
            </div>

            <div className="pt-2 border-t border-[#E5D8BC] flex items-center justify-between text-xs">
              <span className="text-[#7A6652]">
                {canAfford ? 'Sisa saldo setelah berlayar' : 'Kekurangan koin tiket'}
              </span>
              <span
                className={`font-bold tabular-nums ${
                  canAfford ? 'text-[#4A3728]' : 'text-[#DC2626]'
                }`}
              >
                {canAfford
                  ? `${remainingCoins.toLocaleString('id-ID')} Koin`
                  : `-${Math.abs(remainingCoins).toLocaleString('id-ID')} Koin`}
              </span>
            </div>
          </div>

          {!canAfford && (
            <p className="text-xs font-semibold text-[#B91C1C] bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2.5">
              Koin Anda belum mencukupi untuk membayar tiket kapal sebesar{' '}
              {fareCoins.toLocaleString('id-ID')} Koin. Kumpulkan koin lebih dulu dari panen atau bertarung.
            </p>
          )}

          {/* Tombol Aksi */}
          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onClose();
              }}
              className="px-4 py-2.5 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] text-xs font-bold text-[#4A3728] hover:bg-[#EFE6D2] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Batal
            </button>
            <button
              type="button"
              disabled={!canAfford}
              onClick={() => {
                if (!canAfford) return;
                soundEngine.playClick();
                onConfirm();
              }}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0 shadow-sm ${
                canAfford
                  ? 'bg-[#0284C7] hover:bg-[#0369A1] text-white cursor-pointer'
                  : 'bg-[#CBD5E1] text-[#64748B] cursor-not-allowed'
              }`}
            >
              <Ship className="w-4 h-4" />
              <span>Naik Kapal &amp; Bayar {fareCoins.toLocaleString('id-ID')} Koin</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
