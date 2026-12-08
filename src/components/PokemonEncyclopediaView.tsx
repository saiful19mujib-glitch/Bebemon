import React, { useMemo, useState } from 'react';
import { BookOpen, Search } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { GameStateData } from '../types/game';
import {
  buildEncyclopediaCatalog,
  EncyclopediaEntry,
  EncyclopediaTier,
} from '../utils/encyclopediaData';

interface PokemonEncyclopediaViewProps {
  gameState: GameStateData;
}

export const PokemonEncyclopediaView: React.FC<PokemonEncyclopediaViewProps> = ({
  gameState,
}) => {
  const [activeTier, setActiveTier] = useState<EncyclopediaTier>('ALL');
  const [query, setQuery] = useState('');

  const { sections: rawSections, totalPokemonEntries } = useMemo(
    () => buildEncyclopediaCatalog(gameState.caughtSpeciesIds),
    [gameState.caughtSpeciesIds]
  );

  const normalizedQuery = query.trim().toLowerCase();

  const filterEntries = (entries: EncyclopediaEntry[]) => {
    if (!normalizedQuery) return entries;
    return entries.filter((item) => {
      const movesText = item.moves.map((m) => `${m.name} ${m.type}`).join(' ');
      const haystack = `${item.title} ${item.subtitle} ${item.types.join(' ')} ${item.locationOrRule} ${item.description} ${movesText}`.toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  };

  const sections = rawSections.map((sec) => ({
    ...sec,
    items: filterEntries(sec.items),
  }));

  const visibleSections =
    activeTier === 'ALL'
      ? sections
      : sections.filter((sec) => sec.id === activeTier);

  return (
    <div className="space-y-4">
      {/* Pencarian & Filter 5 Kategori Pokémon */}
      <div className="space-y-2.5 p-3 rounded-xl bg-[#EFE6D2]/85 border border-[#D9CCB4]">
        <div className="relative">
          <Search className="w-4 h-4 text-[#7A6652] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama Pokémon, tipe, bahan fusion, habitat, atau jurus..."
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#FFFDF8] border border-[#D9CCB4] text-xs sm:text-sm text-[#4A3728] placeholder:text-[#7A6652]/75 focus:outline-none focus:ring-2 focus:ring-[#D94E41]/35"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'ALL' as const, label: `Semua (${totalPokemonEntries})` },
            ...sections.map((sec) => ({
              id: sec.id,
              label: `${sec.shortLabel} (${sec.totalCount})`,
            })),
          ].map((tab) => {
            const active = activeTier === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setActiveTier(tab.id);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold tabular-nums transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#D94E41] text-white shadow-sm'
                    : 'bg-[#FFFDF8] border border-[#D9CCB4] text-[#4A3728] hover:bg-[#EFE6D2]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Daftar Seksi Berdasarkan Kategori */}
      <div className="space-y-5">
        {visibleSections.map((section) => (
          <section key={section.id} className="space-y-2.5">
            <div className="flex flex-wrap items-baseline justify-between gap-2 pb-1 border-b border-[#D9CCB4]">
              <h3 className="font-display text-sm font-bold text-[#4A3728]">
                {section.title}
              </h3>
              <span className="text-xs text-[#7A6652] tabular-nums">
                {section.note} · {section.items.length} entri
              </span>
            </div>

            {section.id === 'HYPER' ? (
              <div className="p-6 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] text-center space-y-1.5">
                <div className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#EFE6D2] text-[#7A6652]">
                  <BookOpen className="w-4 h-4" />
                </div>
                <div className="text-sm font-bold text-[#4A3728]">
                  Daftar Pokémon Hyper Masih Kosong (Maks. Lv. 90)
                </div>
                <p className="text-xs text-[#7A6652]">
                  Belum ada spesies Pokémon Hyper yang didaftarkan. Mode Hyper mencapai puncak Lv. 90 dengan mengaktifkan 1× Cyanmax Berry saat bertarung setelah wujud Mega atau Fusion (Lv. 85) aktif.
                </p>
              </div>
            ) : section.items.length === 0 ? (
              <div className="p-5 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] text-center text-xs text-[#7A6652]">
                Tidak ada Pokémon pada kategori ini yang cocok dengan pencarian &ldquo;{query}&rdquo;.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {section.items.map((entry) => (
                  <div
                    key={entry.id}
                    className="p-3.5 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] space-y-2.5 flex flex-col justify-between"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-12 h-12 rounded-lg bg-[#EFE6D2]/60 border border-[#D9CCB4]/70 flex items-center justify-center shrink-0 overflow-hidden">
                            <img
                              src={entry.spritePath}
                              alt={entry.title}
                              referrerPolicy="no-referrer"
                              className="w-10 h-10 object-contain"
                            />
                          </div>
                          <div className="min-w-0">
                            <div className="font-display text-sm font-bold text-[#4A3728] truncate">
                              {entry.title}
                            </div>
                            <div className="text-xs text-[#7A6652]">
                              {entry.types.join(' / ')} · {entry.subtitle}
                            </div>
                          </div>
                        </div>
                        <span
                          className={`text-xs font-bold shrink-0 ${
                            entry.statusActive ? 'text-[#2F855A]' : 'text-[#7A6652]'
                          }`}
                        >
                          {entry.statusLabel}
                        </span>
                      </div>

                      <p className="text-xs text-[#4A3728]/90 leading-relaxed">
                        {entry.description}
                      </p>
                    </div>

                    <div className="space-y-2 pt-2 border-t border-[#D9CCB4]/70 text-xs text-[#4A3728] tabular-nums">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[#7A6652]">{entry.locationOrRule}</span>
                        <span className="font-bold text-[#D94E41]">
                          Total Lv.{entry.maxLevel}: {entry.totalStats}
                        </span>
                      </div>

                      <div className="grid grid-cols-4 gap-1.5 py-1.5 px-2 rounded-lg bg-[#EFE6D2]/50 text-center">
                        <div>
                          <div className="text-[11px] text-[#7A6652]">HP</div>
                          <div className="font-bold text-[#2F855A]">{entry.hp}</div>
                        </div>
                        <div>
                          <div className="text-[11px] text-[#7A6652]">ATK</div>
                          <div className="font-bold text-[#4A3728]">{entry.atk}</div>
                        </div>
                        <div>
                          <div className="text-[11px] text-[#7A6652]">DEF</div>
                          <div className="font-bold text-[#4A3728]">{entry.def}</div>
                        </div>
                        <div>
                          <div className="text-[11px] text-[#7A6652]">SPD</div>
                          <div className="font-bold text-[#4A3728]">{entry.spd}</div>
                        </div>
                      </div>

                      <div className="text-xs text-[#4A3728]/90">
                        <span className="text-[#7A6652]">Jurus:</span>{' '}
                        {entry.moves.map((m) => `${m.name} (${m.type} Pw.${m.power})`).join(' · ')}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        ))}
      </div>
    </div>
  );
};
