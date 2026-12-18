import React, { useState } from 'react';
import { BookOpen, X, Shield, Zap, Heart, MapPin, Swords } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import {
  MAX_HYPER_LEVEL,
  MAX_MEGA_FUSION_LEVEL,
  getPokemonCategoryColor,
  getTypeBadgeColor,
} from '../data/gameData';
import { PokemonType } from '../types/game';
import {
  EncyclopediaEntry,
  EncyclopediaSection,
  EncyclopediaSortOption,
  EncyclopediaTier,
  filterAndSortEncyclopediaSections,
} from '../utils/encyclopediaData';

export function filterEncyclopediaSections(
  sections: EncyclopediaSection[],
  activeTier: EncyclopediaTier,
  normalizedQuery: string,
  typeFilter: 'ALL' | PokemonType = 'ALL',
  sortBy: EncyclopediaSortOption = 'DEFAULT'
): EncyclopediaSection[] {
  return filterAndSortEncyclopediaSections(
    sections,
    activeTier,
    normalizedQuery,
    typeFilter,
    sortBy
  );
}

const PokemonTypeTextList: React.FC<{
  types: PokemonType[];
  className?: string;
}> = ({ types, className = 'text-[11px] font-bold' }) => (
  <span className={`inline-flex flex-wrap items-center gap-x-1.5 gap-y-0.5 ${className}`}>
    {types.map((t, idx) => (
      <React.Fragment key={t}>
        <span className="inline-flex items-center gap-1 whitespace-nowrap">
          <span
            aria-hidden="true"
            className="w-2 h-2 rounded-xs shrink-0"
            style={{ backgroundColor: getTypeBadgeColor(t) }}
          />
          <span style={{ color: getTypeBadgeColor(t) }}>{t}</span>
        </span>
        {idx < types.length - 1 && (
          <span aria-hidden="true" className="text-[#7A6652]/65 font-normal">
            /
          </span>
        )}
      </React.Fragment>
    ))}
  </span>
);


interface EncyclopediaSectionListProps {
  sections: EncyclopediaSection[];
  query: string;
  gridClassName?: string;
  renderSectionAction?: (section: EncyclopediaSection) => React.ReactNode;
}

export const PokemonDetailModal: React.FC<{
  entry: EncyclopediaEntry;
  onClose: () => void;
}> = ({ entry, onClose }) => {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B2118]/70 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-2xl max-h-[90vh] flex flex-col bg-[#FFFDF8] border border-[#D9CCB4] rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header Modal */}
        <div className="flex items-center justify-between px-6 py-4 bg-[#EFE6D2] border-b border-[#D9CCB4]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 rounded-xl bg-white border border-[#D9CCB4] flex items-center justify-center shrink-0 overflow-hidden shadow-xs">
              <img
                src={entry.spritePath}
                alt={entry.title}
                referrerPolicy="no-referrer"
                className="w-10 h-10 object-contain"
              />
            </div>
            <div className="min-w-0 space-y-0.5">
              <h3 className="font-display text-base font-bold text-[#4A3728] truncate">
                {entry.title}
              </h3>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#7A6652]">
                <PokemonTypeTextList types={entry.types} className="text-xs font-bold" />
                <span aria-hidden="true">·</span>
                <span
                  className="font-bold whitespace-nowrap"
                  style={{ color: getPokemonCategoryColor(entry.categoryLabel) }}
                >
                  Kategori {entry.categoryLabel}
                </span>
                <span aria-hidden="true">·</span>
                <span className="truncate">{entry.subtitle}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <span
              className={`text-xs font-bold px-2.5 py-1 rounded-lg ${
                entry.statusActive
                  ? 'bg-[#ECFDF5] text-[#2F855A] border border-[#2F855A]/30'
                  : 'bg-[#F3EFE6] text-[#7A6652] border border-[#D9CCB4]'
              }`}
            >
              {entry.statusLabel}
            </span>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onClose();
              }}
              aria-label="Tutup"
              className="p-2 rounded-lg bg-white border border-[#D9CCB4] text-[#4A3728] hover:bg-[#E5D8BC] cursor-pointer shadow-xs"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Isi Rinci Modal */}
        <div className="flex-1 overflow-y-auto parchment-scroll p-6 space-y-5 text-xs text-[#4A3728]">
          {/* Deskripsi Lore */}
          <div className="p-4 rounded-xl bg-[#EFE6D2]/60 border border-[#D9CCB4] italic text-[#4A3728]/90 leading-relaxed">
            &ldquo;{entry.description}&rdquo;
          </div>

          {/* Statistik Dasar (Lv Max) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#4A3728]">Statistik Dasar (Maks Lv.{entry.maxLevel}):</span>
              <span className="font-bold text-[#D94E41] tabular-nums">Total: {entry.totalStats}</span>
            </div>
            <div className="grid grid-cols-4 gap-2.5 p-3 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] text-center tabular-nums shadow-xs">
              <div className="p-2 rounded-lg bg-[#EFE6D2]/50">
                <div className="flex items-center justify-center gap-1 text-[10px] text-[#7A6652] mb-1">
                  <Heart className="w-3 h-3 text-[#2F855A]" />
                  <span>HP</span>
                </div>
                <div className="font-bold text-sm text-[#2F855A]">{entry.hp}</div>
              </div>
              <div className="p-2 rounded-lg bg-[#EFE6D2]/50">
                <div className="flex items-center justify-center gap-1 text-[10px] text-[#7A6652] mb-1">
                  <Swords className="w-3 h-3 text-[#D94E41]" />
                  <span>ATK</span>
                </div>
                <div className="font-bold text-sm text-[#4A3728]">{entry.atk}</div>
              </div>
              <div className="p-2 rounded-lg bg-[#EFE6D2]/50">
                <div className="flex items-center justify-center gap-1 text-[10px] text-[#7A6652] mb-1">
                  <Shield className="w-3 h-3 text-[#2563EB]" />
                  <span>DEF</span>
                </div>
                <div className="font-bold text-sm text-[#4A3728]">{entry.def}</div>
              </div>
              <div className="p-2 rounded-lg bg-[#EFE6D2]/50">
                <div className="flex items-center justify-center gap-1 text-[10px] text-[#7A6652] mb-1">
                  <Zap className="w-3 h-3 text-[#D97706]" />
                  <span>SPD</span>
                </div>
                <div className="font-bold text-sm text-[#4A3728]">{entry.spd}</div>
              </div>
            </div>
          </div>

          {/* Jurus / Moveset */}
          <div className="space-y-2">
            <div className="font-bold text-[#4A3728]">Daftar Jurus Spesialis:</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {entry.moves.map((m, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] space-y-1 shadow-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[#4A3728] truncate">{m.name}</span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold shrink-0">
                      <span
                        aria-hidden="true"
                        className="w-2 h-2 rounded-xs shrink-0"
                        style={{ backgroundColor: getTypeBadgeColor(m.type) }}
                      />
                      <span style={{ color: getTypeBadgeColor(m.type) }}>{m.type}</span>
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-[#7A6652] tabular-nums">
                    <span>Daya Serang: <strong className="text-[#4A3728]">{m.power}</strong></span>
                    <span>Akurasi: <strong className="text-[#4A3728]">{m.accuracy}%</strong></span>
                  </div>
                  <p className="text-[11px] text-[#7A6652]">{m.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Lokasi / Aturan */}
          <div className="p-3.5 rounded-xl bg-[#EFE6D2]/60 border border-[#D9CCB4] flex items-start gap-2.5">
            <MapPin className="w-4 h-4 text-[#D94E41] shrink-0 mt-0.5" />
            <div>
              <div className="font-bold text-[#4A3728]">Habitat / Aturan Perolehan:</div>
              <div className="text-xs text-[#7A6652] mt-0.5">{entry.locationOrRule}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const EncyclopediaPokemonCard: React.FC<{
  entry: EncyclopediaEntry;
  onClick: () => void;
}> = ({ entry, onClick }) => (
  <article
    onClick={() => {
      soundEngine.playClick();
      onClick();
    }}
    className="p-3.5 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] hover:border-[#D94E41]/60 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between gap-3 text-xs leading-relaxed text-[#4A3728] group relative"
  >
    <div className="space-y-2.5">
      {/* Top: Sprite & Status */}
      <div className="flex items-start justify-between gap-2">
        <div className="w-12 h-12 rounded-xl bg-[#EFE6D2]/60 border border-[#D9CCB4]/70 flex items-center justify-center shrink-0 overflow-hidden shadow-xs group-hover:scale-105 transition-transform">
          <img
            src={entry.spritePath}
            alt={entry.title}
            referrerPolicy="no-referrer"
            className="w-10 h-10 object-contain"
          />
        </div>
        <span
          className={`text-[10px] font-bold px-2 py-0.5 rounded-md truncate max-w-[90px] ${
            entry.statusActive
              ? 'bg-[#ECFDF5] text-[#2F855A] border border-[#2F855A]/30'
              : 'bg-[#F3EFE6] text-[#7A6652] border border-[#D9CCB4]'
          }`}
          title={entry.statusLabel}
        >
          {entry.statusLabel}
        </span>
      </div>

      {/* Name, Types & Dex/Level */}
      <div className="min-w-0 space-y-1">
        <h3
          className="font-display text-xs font-bold text-[#4A3728] truncate group-hover:text-[#D94E41] transition-colors"
          title={entry.title}
        >
          {entry.title}
        </h3>
        <div className="min-w-0 flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
          <PokemonTypeTextList types={entry.types} className="text-[11px] font-bold" />
          <span aria-hidden="true" className="text-[11px] text-[#7A6652]/65">
            ·
          </span>
          <span
            className="text-[11px] font-bold whitespace-nowrap"
            style={{ color: getPokemonCategoryColor(entry.categoryLabel) }}
          >
            {entry.categoryLabel}
          </span>
        </div>
        <div
          className="text-[10.5px] text-[#7A6652] truncate tabular-nums"
          title={entry.subtitle}
        >
          {entry.subtitle}
        </div>
      </div>
    </div>

    {/* Bottom: Mini Stats & Action hint */}
    <div className="space-y-2 pt-2 border-t border-[#D9CCB4]/60 tabular-nums">
      <div className="grid grid-cols-4 gap-1 py-1 px-2 rounded-lg bg-[#EFE6D2]/50 text-center">
        <div>
          <div className="text-[9px] text-[#7A6652]">HP</div>
          <div className="font-bold text-[11px] text-[#2F855A]">{entry.hp}</div>
        </div>
        <div>
          <div className="text-[9px] text-[#7A6652]">ATK</div>
          <div className="font-bold text-[11px] text-[#4A3728]">{entry.atk}</div>
        </div>
        <div>
          <div className="text-[9px] text-[#7A6652]">DEF</div>
          <div className="font-bold text-[11px] text-[#4A3728]">{entry.def}</div>
        </div>
        <div>
          <div className="text-[9px] text-[#7A6652]">SPD</div>
          <div className="font-bold text-[11px] text-[#4A3728]">{entry.spd}</div>
        </div>
      </div>

      <div className="flex items-center justify-between text-[11px]">
        <span className="font-bold text-[#D94E41]">Total: {entry.totalStats}</span>
        <span className="text-[10px] text-[#7A6652] group-hover:text-[#D94E41] font-semibold">
          Detail →
        </span>
      </div>
    </div>
  </article>
);

export const EncyclopediaSectionList: React.FC<EncyclopediaSectionListProps> = ({
  sections,
  query,
  gridClassName = 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5',
  renderSectionAction,
}) => {
  const [selectedEntry, setSelectedEntry] = useState<EncyclopediaEntry | null>(null);

  return (
    <div className="space-y-6">
      {sections.map((section) => (
        <section key={section.id} className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-1.5 border-b border-[#D9CCB4]">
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
                Belum ada spesies Pokémon Hyper tetap. Mode Hyper (puncak Lv. {MAX_HYPER_LEVEL}) diaktifkan saat pertarungan memakai 1× pakai Hyper Card setelah Mega atau Fusion (Lv. {MAX_MEGA_FUSION_LEVEL}) aktif.
              </p>
            </div>
          ) : section.items.length === 0 ? (
            <div className="p-5 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] text-center text-xs text-[#7A6652]">
              Tidak ada Pokémon pada kategori ini yang cocok dengan pencarian &ldquo;{query}&rdquo;.
            </div>
          ) : (
            <div className={gridClassName}>
              {section.items.map((entry) => (
                <EncyclopediaPokemonCard
                  key={entry.id}
                  entry={entry}
                  onClick={() => setSelectedEntry(entry)}
                />
              ))}
            </div>
          )}
        </section>
      ))}

      {selectedEntry && (
        <PokemonDetailModal
          entry={selectedEntry}
          onClose={() => setSelectedEntry(null)}
        />
      )}
    </div>
  );
};
