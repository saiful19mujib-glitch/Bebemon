import React from 'react';

interface FaintingVisualCueProps {
  progress: number;
  remainingSeconds?: number;
  compact?: boolean;
}

export const FaintingVisualCue: React.FC<FaintingVisualCueProps> = ({
  progress,
  remainingSeconds,
  compact = false,
}) => {
  const clampedPct = Math.max(0, Math.min(100, progress * 100));
  const rem =
    remainingSeconds !== undefined
      ? Math.max(0, remainingSeconds)
      : Math.max(0, (1 - Math.max(0, Math.min(1, progress))) * 5);

  return (
    <div className="absolute inset-0 pointer-events-none z-20 flex flex-col items-center justify-between">
      {/* Kilatan merah awal (0 - 0.9 detik) */}
      <div className="absolute inset-0 rounded-full bg-[#DC2626]/50 animate-faint-red-flash" />

      {/* Bintang pusing berputar di atas kepala Pokémon */}
      <div className="relative -mt-1.5 w-14 h-5 flex items-center justify-center">
        <div className="relative w-11 h-5 animate-dizzy-orbit">
          <span className="absolute left-0 top-0 text-xs font-black text-[#F59E0B] drop-shadow-[0_1px_1px_rgba(0,0,0,0.9)]">
            ✦
          </span>
          <span className="absolute right-0 top-0.5 text-xs font-black text-[#FDE68A] drop-shadow-[0_1px_1px_rgba(0,0,0,0.9)]">
            ✦
          </span>
          <span className="absolute left-1/2 -translate-x-1/2 bottom-0 text-[10px] font-black text-[#FCA5A5] drop-shadow-[0_1px_1px_rgba(0,0,0,0.9)]">
            ✦
          </span>
        </div>
      </div>

      {/* Label status eksplisit + bar hitung mundur 5 detik */}
      <div className="mb-0.5 flex flex-col items-center gap-0.5">
        <div
          className={`rounded-md bg-[#1B140E]/92 border border-[#FCA5A5] text-white font-bold shadow-md tabular-nums whitespace-nowrap ${
            compact ? 'px-1.5 py-0.5 text-[10px] leading-tight' : 'px-2 py-0.5 text-[11px] leading-tight'
          }`}
        >
          HP = 0 · PINGSAN · {rem.toFixed(1)}s
        </div>
        <div
          className={`h-1 bg-[#4A3728] rounded-sm overflow-hidden border border-[#FCA5A5]/60 ${
            compact ? 'w-16' : 'w-24'
          }`}
        >
          <div
            className="h-full bg-[#D94E41] transition-[width] duration-75"
            style={{ width: `${clampedPct}%` }}
          />
        </div>
      </div>
    </div>
  );
};
