import React from 'react';
import { BookOpen } from 'lucide-react';
import { BERRY_MAP, HYPER_BERRY_ID, MAX_HYPER_LEVEL, MAX_MEGA_FUSION_LEVEL } from '../data/gameData';
import { EncyclopediaEntry, EncyclopediaSection, EncyclopediaTier } from '../utils/encyclopediaData';

export function filterEncyclopediaSections(
  sections: EncyclopediaSection[],
  activeTier: EncyclopediaTier,
  normalizedQuery: string
): EncyclopediaSection[] {
  const targetSections =
    activeTier === 'ALL'
      ? sections.filter((sec) => sec.id !== 'AREA_LEVEL')
      : sections.filter((sec) => sec.id === activeTier);

  return targetSections
    .map((sec) => ({
      ...sec,
      items: !normalizedQuery
        ? sec.items
        : sec.items.filter((item) => {
            const movesText = item.moves.map((m) => `${m.name} ${m.type}`).join(' ');
            const haystack = `${sec.title} ${item.title} ${item.subtitle} ${item.types.join(' ')} ${item.locationOrRule} ${item.description} ${movesText}`.toLowerCase();
            return haystack.includes(normalizedQuery);
          }),
    }))
    .filter((sec) => !normalizedQuery || sec.items.length > 0 || (activeTier === 'HYPER' && sec.id === 'HYPER'));
}

interface EncyclopediaSectionListProps {
  sections: EncyclopediaSection[];
  query: string;
  gridClassName?: string;
  renderSectionAction?: (section: EncyclopediaSection) => React.ReactNode;
}

export const EncyclopediaPokemonCard: React.FC<{ entry: EncyclopediaEntry }> = ({ entry }) => (
  <article className="p-3.5 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] space-y-2.5 flex flex-col justify-between shadow-xs">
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
            <h3 className="font-display text-sm font-bold text-[#4A3728] truncate">
              {entry.title}
            </h3>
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

      <p className="text-xs text-[#4A3728]/90 leading-relaxed">{entry.description}</p>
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
  </article>
);

export const EncyclopediaSectionList: React.FC<EncyclopediaSectionListProps> = ({
  sections,
  query,
  gridClassName = 'grid grid-cols-1 md:grid-cols-2 gap-2.5',
  renderSectionAction,
}) => {
  const hyperBerryName = BERRY_MAP[HYPER_BERRY_ID]?.name || 'Cyanmax Berry';

  return (
    <div className="space-y-5">
      {sections.map((section) => (
        <section key={section.id} className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-1 border-b border-[#D9CCB4]">
            <div>
              <h4 className="font-display text-sm font-bold text-[#4A3728]">{section.title}</h4>
              <p className="text-xs text-[#7A6652] tabular-nums">
                {section.note} · {section.items.length} entri
              </p>
            </div>
            {renderSectionAction?.(section)}
          </div>

          {section.id === 'HYPER' ? (
            <div className="p-5 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] text-center space-y-1.5">
              <div className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#EFE6D2] text-[#7A6652]">
                <BookOpen className="w-4 h-4" />
              </div>
              <div className="text-xs sm:text-sm font-bold text-[#4A3728]">
                Daftar Pokémon Hyper Masih Kosong (Maks. Lv. {MAX_HYPER_LEVEL})
              </div>
              <p className="text-xs text-[#7A6652]">
                Belum ada spesies Pokémon Hyper tetap. Mode Hyper (puncak Lv. {MAX_HYPER_LEVEL}) diaktifkan saat pertarungan memakai 1× {hyperBerryName} setelah Mega atau Fusion (Lv. {MAX_MEGA_FUSION_LEVEL}) aktif.
              </p>
            </div>
          ) : section.items.length === 0 ? (
            <div className="p-5 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] text-center text-xs text-[#7A6652]">
              Tidak ada Pokémon pada kategori ini yang cocok dengan pencarian &ldquo;{query}&rdquo;.
            </div>
          ) : (
            <div className={gridClassName}>
              {section.items.map((entry) => (
                <EncyclopediaPokemonCard key={entry.id} entry={entry} />
              ))}
            </div>
          )}
        </section>
      ))}
    </div>
  );
};
