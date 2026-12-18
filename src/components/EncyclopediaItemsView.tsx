import React, { useState } from 'react';
import {
  Apple,
  Coins,
  Crosshair,
  Sparkles,
  SunSnow,
  Timer,
} from 'lucide-react';
import { BERRIES, formatBerryGrowthDuration, POKE_BALLS } from '../data/gameData';

interface EncyclopediaItemsViewProps {
  query: string;
}

type ItemSubTab = 'POKEBALL' | 'BERRY';

export const EncyclopediaItemsView: React.FC<EncyclopediaItemsViewProps> = ({ query }) => {
  const [subTab, setSubTab] = useState<ItemSubTab>('POKEBALL');
  const [berryFilter, setBerryFilter] = useState<'all' | 'alam' | 'musiman'>('all');

  const normalizedQuery = query.trim().toLowerCase();

  const ballsList = Object.values(POKE_BALLS).filter((ball) => {
    if (!normalizedQuery) return true;
    return (
      ball.name.toLowerCase().includes(normalizedQuery) ||
      ball.description.toLowerCase().includes(normalizedQuery) ||
      String(ball.buyPrice).includes(normalizedQuery)
    );
  });

  const berriesList = BERRIES.filter((berry) => {
    if (berryFilter === 'alam' && berry.category !== 'alam') return false;
    if (berryFilter === 'musiman' && berry.category !== 'musiman') return false;
    if (!normalizedQuery) return true;
    return (
      berry.name.toLowerCase().includes(normalizedQuery) ||
      berry.description.toLowerCase().includes(normalizedQuery) ||
      berry.category.toLowerCase().includes(normalizedQuery) ||
      (berry.preferredSeason && berry.preferredSeason.toLowerCase().includes(normalizedQuery))
    );
  });

  return (
    <div className="space-y-4">
      {/* Sub-Tab Selector: Poké Ball vs Berry */}
      <div className="p-3.5 rounded-xl bg-[#EFE6D2]/75 border border-[#D9CCB4] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 bg-[#E6DAC2] p-1 rounded-xl">
          <button
            type="button"
            onClick={() => setSubTab('POKEBALL')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
              subTab === 'POKEBALL'
                ? 'bg-[#4A3728] text-[#FFFBEB] shadow-xs'
                : 'text-[#5C4938] hover:bg-[#FFFDF8]/70'
            }`}
          >
            <Crosshair className="w-3.5 h-3.5 text-[#FBBF24]" />
            <span>Poké Ball ({ballsList.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab('BERRY')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
              subTab === 'BERRY'
                ? 'bg-[#4A3728] text-[#FFFBEB] shadow-xs'
                : 'text-[#5C4938] hover:bg-[#FFFDF8]/70'
            }`}
          >
            <Apple className="w-3.5 h-3.5 text-[#10B981]" />
            <span>Berry ({berriesList.length})</span>
          </button>
        </div>

        {subTab === 'BERRY' && (
          <div className="flex items-center gap-1.5 text-xs">
            <span className="font-bold text-[#7A6652]">Kategori:</span>
            {(['all', 'alam', 'musiman'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setBerryFilter(cat)}
                className={`px-2.5 py-1 rounded-md font-semibold capitalize cursor-pointer transition-colors ${
                  berryFilter === cat
                    ? 'bg-[#D94E41] text-white shadow-xs'
                    : 'bg-[#FFFDF8] border border-[#D9CCB4] text-[#4A3728] hover:bg-[#EFE6D2]'
                }`}
              >
                {cat === 'all' ? 'Semua' : cat}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Content Grid */}
      {subTab === 'POKEBALL' ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {ballsList.map((ball) => (
            <div
              key={ball.id}
              className="bg-[#FFFDF8] border border-[#D9CCB4] rounded-2xl p-4 shadow-sm flex flex-col justify-between gap-3 relative overflow-hidden group hover:border-[#D94E41]/50 transition-all"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-amber-500/10 to-transparent rounded-bl-full pointer-events-none" />

              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 shadow-inner border border-black/10"
                    style={{ backgroundColor: ball.color }}
                  >
                    <div
                      className="w-4 h-4 rounded-full border-2 border-white shadow-xs"
                      style={{ backgroundColor: ball.trimColor }}
                    />
                  </div>
                  <div>
                    <h3 className="font-display text-sm font-bold text-[#4A3728]">
                      {ball.name}
                    </h3>
                    <span className="text-[11px] font-semibold text-[#7A6652] uppercase tracking-wide">
                      Alat Tangkap Pokémon
                    </span>
                  </div>
                </div>

                <p className="text-xs text-[#6B5744] leading-relaxed">
                  {ball.description}
                </p>
              </div>

              <div className="pt-3 border-top border-[#E6DAC2]/80 space-y-2 text-xs tabular-nums">
                <div className="grid grid-cols-2 gap-2 bg-[#EFE6D2]/60 p-2.5 rounded-xl border border-[#D9CCB4]/60">
                  <div className="space-y-0.5">
                    <span className="text-[10px] text-[#7A6652] block font-semibold uppercase">
                      Harga Beli
                    </span>
                    <span className="font-bold text-[#B45309] flex items-center gap-1">
                      <Coins className="w-3.5 h-3.5" />
                      <span>{ball.buyPrice.toLocaleString('id-ID')} Koin</span>
                    </span>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[10px] text-[#7A6652] block font-semibold uppercase">
                      Harga Jual
                    </span>
                    <span className="font-bold text-[#2F855A] flex items-center gap-1">
                      <Coins className="w-3.5 h-3.5" />
                      <span>{ball.sellPrice.toLocaleString('id-ID')} Koin</span>
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-[#F7F1E3] border border-[#D9CCB4]">
                  <span className="text-[11px] text-[#7A6652] font-semibold flex items-center gap-1">
                    <Crosshair className="w-3 h-3 text-[#D94E41]" />
                    <span>Multiplier Tangkap:</span>
                  </span>
                  <span className="font-bold text-[#4A3728]">
                    {ball.multiplier >= 255 ? 'Dijamin Berhasil' : `${ball.multiplier}×`}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {berriesList.map((berry) => (
            <div
              key={berry.id}
              className="bg-[#FFFDF8] border border-[#D9CCB4] rounded-2xl p-4 shadow-sm flex flex-col justify-between gap-3 relative overflow-hidden group hover:border-[#10B981]/50 transition-all"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 shadow-sm border border-black/10 text-white font-bold"
                      style={{ backgroundColor: berry.color }}
                    >
                      <Apple className="w-5 h-5 drop-shadow-xs" />
                    </div>
                    <div>
                      <h3 className="font-display text-sm font-bold text-[#4A3728]">
                        {berry.name}
                      </h3>
                      <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md bg-[#EFE6D2] text-[#7A6652]">
                        {berry.category === 'musiman' ? 'Berry Musiman' : 'Berry Alam'}
                      </span>
                    </div>
                  </div>

                  {berry.preferredSeason && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#0284C7]/10 text-[#0284C7] text-[10px] font-bold uppercase">
                      <SunSnow className="w-3 h-3" />
                      <span>{berry.preferredSeason}</span>
                    </span>
                  )}
                </div>

                <p className="text-xs text-[#6B5744] leading-relaxed">
                  {berry.description}
                </p>
              </div>

              <div className="pt-3 border-t border-[#E6DAC2]/80 space-y-2 text-xs tabular-nums">
                <div className="grid grid-cols-2 gap-2 bg-[#EFE6D2]/60 p-2.5 rounded-xl border border-[#D9CCB4]/60">
                  <div className="space-y-0.5">
                    <span className="text-[10px] text-[#7A6652] block font-semibold uppercase">
                      Harga Beli Bibit
                    </span>
                    <span className="font-bold text-[#B45309] flex items-center gap-1">
                      <Coins className="w-3.5 h-3.5" />
                      <span>{berry.seedPrice.toLocaleString('id-ID')} Koin</span>
                    </span>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[10px] text-[#7A6652] block font-semibold uppercase">
                      Harga Jual Berry
                    </span>
                    <span className="font-bold text-[#2F855A] flex items-center gap-1">
                      <Coins className="w-3.5 h-3.5" />
                      <span>{berry.berrySellPrice.toLocaleString('id-ID')} Koin</span>
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-[#F7F1E3] border border-[#D9CCB4]">
                    <span className="text-[10px] text-[#7A6652] font-semibold flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-[#10B981]" />
                      <span>Pemulihan HP:</span>
                    </span>
                    <span className="font-bold text-[#10B981]">+{berry.healAmount} HP</span>
                  </div>

                  <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-[#F7F1E3] border border-[#D9CCB4]">
                    <span className="text-[10px] text-[#7A6652] font-semibold flex items-center gap-1">
                      <Timer className="w-3 h-3 text-[#D97706]" />
                      <span>Tumbuh Optimal:</span>
                    </span>
                    <span className="font-bold text-[#4A3728]">
                      {formatBerryGrowthDuration(Math.round(berry.growthMinutes / 3))}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
