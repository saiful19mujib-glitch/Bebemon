import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { GameStateData } from '../types/game';
import { buildEncyclopediaCatalog, EncyclopediaTier } from '../utils/encyclopediaData';
import {
  EncyclopediaSectionList,
  filterEncyclopediaSections,
} from './EncyclopediaPokemonCatalog';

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

  const visibleSections = useMemo(
    () => filterEncyclopediaSections(rawSections, activeTier, normalizedQuery),
    [rawSections, activeTier, normalizedQuery]
  );

  return (
    <div className="space-y-4">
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
            ...rawSections.map((sec) => ({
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

      {visibleSections.length === 0 ? (
        <div className="p-5 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] text-center text-xs text-[#7A6652]">
          Tidak ada Pokémon yang cocok dengan pencarian &ldquo;{query}&rdquo;.
        </div>
      ) : (
        <EncyclopediaSectionList sections={visibleSections} query={query} />
      )}
    </div>
  );
};
