import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpDown,
  BookOpen,
  Download,
  FileText,
  Loader2,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { getTypeBadgeColor, REGULAR_POKEMON_LIST } from '../data/gameData';
import { GameStateData, PokemonType } from '../types/game';
import {
  EncyclopediaSectionList,
  filterEncyclopediaSections,
} from './EncyclopediaPokemonCatalog';
import { EncyclopediaItemsView } from './EncyclopediaItemsView';
import {
  buildEncyclopediaCatalog,
  countEntriesByPokemonType,
  ENCYCLOPEDIA_SORT_OPTIONS,
  EncyclopediaSortOption,
  EncyclopediaTier,
  exportEncyclopediaSubMenuPdf,
  POKEMON_TYPE_LIST,
  TIER_PDF_LABELS,
} from '../utils/encyclopediaData';

interface EncyclopediaSceneProps {
  gameState: GameStateData;
  onBackToWorld: () => void;
}

type EncyclopediaMainTab = 'ENCYCLOPEDIA_1' | 'ENCYCLOPEDIA_2';

export const EncyclopediaScene: React.FC<EncyclopediaSceneProps> = ({
  gameState,
  onBackToWorld,
}) => {
  const [mainTab, setMainTab] = useState<EncyclopediaMainTab>('ENCYCLOPEDIA_1');
  const [activeTier, setActiveTier] = useState<EncyclopediaTier>('ALL');
  const [selectedType, setSelectedType] = useState<'ALL' | PokemonType>('ALL');
  const [sortBy, setSortBy] = useState<EncyclopediaSortOption>('DEFAULT');
  const [query, setQuery] = useState('');
  const [exportingTier, setExportingTier] = useState<EncyclopediaTier | null>(null);
  const [exportFeedback, setExportFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        soundEngine.playClick();
        onBackToWorld();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onBackToWorld]);

  useEffect(() => {
    if (!exportFeedback) return;
    const timer = window.setTimeout(() => setExportFeedback(null), 4500);
    return () => window.clearTimeout(timer);
  }, [exportFeedback]);

  const { sections, totalPokemonEntries, totalSpeciesCategories } = useMemo(
    () => buildEncyclopediaCatalog(gameState.caughtSpeciesIds),
    [gameState.caughtSpeciesIds]
  );

  const normalizedQuery = query.trim().toLowerCase();

  const typeCounts = useMemo(
    () => countEntriesByPokemonType(sections, activeTier, normalizedQuery),
    [sections, activeTier, normalizedQuery]
  );

  const visibleSections = useMemo(
    () =>
      filterEncyclopediaSections(
        sections,
        activeTier,
        normalizedQuery,
        selectedType,
        sortBy
      ),
    [sections, activeTier, normalizedQuery, selectedType, sortBy]
  );

  const totalVisibleEntries = useMemo(
    () => visibleSections.reduce((sum, sec) => sum + sec.items.length, 0),
    [visibleSections]
  );

  const subMenuList: Array<{
    id: EncyclopediaTier;
    label: string;
    count: number;
  }> = [
    { id: 'ALL', label: 'Semua Spesies Unik', count: totalPokemonEntries },
    ...sections.map((sec) => ({
      id: sec.id,
      label: sec.shortLabel,
      count: sec.totalCount,
    })),
  ];

  const handleDownloadPdf = async (tier: EncyclopediaTier) => {
    if (exportingTier) return;
    soundEngine.playClick();
    setExportingTier(tier);
    setExportFeedback(null);
    try {
      const filename = await exportEncyclopediaSubMenuPdf({
        tier,
        playerName: gameState.playerName,
        caughtSpeciesIds: gameState.caughtSpeciesIds,
        typeFilter: selectedType,
        sortBy,
        query,
      });
      setExportFeedback({
        type: 'success',
        message: `PDF berhasil diunduh: ${filename}`,
      });
    } catch {
      setExportFeedback({
        type: 'error',
        message: 'Gagal membuat dokumen PDF. Silakan coba lagi.',
      });
    } finally {
      setExportingTier(null);
    }
  };

  const activePdfMeta = TIER_PDF_LABELS[activeTier];
  const hasActiveFilters = selectedType !== 'ALL' || sortBy !== 'DEFAULT' || normalizedQuery.length > 0;

  return (
    <div className="pointer-events-auto w-screen h-screen bg-[#2B2118] flex items-center justify-center overflow-hidden text-[#4A3728]">
      {/* Panggung Layar Penuh Berasio 16:9 */}
      <div className="w-full max-w-[177.78vh] aspect-[16/9] max-h-screen bg-[#F7F1E3] flex flex-col overflow-hidden shadow-2xl border border-[#D9CCB4]/40">
        {/* HEADER ATAS 1 BARIS */}
        <header className="shrink-0 bg-[#EFE6D2] border-b border-[#D9CCB4] px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#D94E41] text-white flex items-center justify-center shrink-0 shadow-sm">
              <BookOpen className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="font-display text-base sm:text-lg font-bold text-[#4A3728] truncate">
                  Ensiklopedia Dunia
                </h1>
                <div className="flex items-center gap-1 bg-[#E6DAC2] p-0.5 rounded-lg border border-[#D9CCB4]">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setMainTab('ENCYCLOPEDIA_1');
                    }}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      mainTab === 'ENCYCLOPEDIA_1'
                        ? 'bg-[#4A3728] text-[#FFFBEB] shadow-xs'
                        : 'text-[#5C4938] hover:bg-[#FFFDF8]/70'
                    }`}
                  >
                    Ensiklopedia 1 (Pokémon)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setMainTab('ENCYCLOPEDIA_2');
                    }}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      mainTab === 'ENCYCLOPEDIA_2'
                        ? 'bg-[#4A3728] text-[#FFFBEB] shadow-xs'
                        : 'text-[#5C4938] hover:bg-[#FFFDF8]/70'
                    }`}
                  >
                    Ensiklopedia 2 (Item)
                  </button>
                </div>
              </div>
              <p className="text-xs text-[#7A6652] truncate tabular-nums">
                {mainTab === 'ENCYCLOPEDIA_1'
                  ? `Pelatih ${gameState.playerName} · Tertangkap ${gameState.caughtSpeciesIds.length}/${REGULAR_POKEMON_LIST.length} Spesies · ${totalPokemonEntries} Spesies Unik`
                  : 'Katalog Lengkap Poké Ball & Berry · Harga, Efek, & Spesifikasi Lengkap'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <div className="relative hidden md:block w-64 lg:w-80">
              <Search className="w-4 h-4 text-[#7A6652] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  mainTab === 'ENCYCLOPEDIA_1'
                    ? 'Cari nama, tipe, bahan fusion, atau jurus...'
                    : 'Cari Poké Ball atau Berry...'
                }
                className="w-full pl-9 pr-8 py-2 rounded-lg bg-[#FFFDF8] border border-[#D9CCB4] text-xs text-[#4A3728] placeholder:text-[#7A6652]/75 focus:outline-none focus:ring-2 focus:ring-[#D94E41]/35"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Hapus pencarian"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#7A6652] hover:text-[#4A3728] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {mainTab === 'ENCYCLOPEDIA_1' && (
              <button
                type="button"
                onClick={() => void handleDownloadPdf(activeTier)}
                disabled={exportingTier !== null}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#2F855A] text-white text-xs font-bold hover:bg-[#276749] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
              >
                {exportingTier === activeTier ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Download className="w-3.5 h-3.5" />
                )}
                <span>
                  {exportingTier === activeTier
                    ? 'Membuat PDF...'
                    : `Unduh PDF (${activeTier === 'ALL' ? 'Semua' : activePdfMeta.fileSlug.toUpperCase()})`}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onBackToWorld();
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#4A3728] text-[#FFFBEB] text-xs font-semibold hover:bg-[#3A2B1F] transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali</span>
            </button>
          </div>
        </header>

        {/* PENCARIAN LAYAR KECIL */}
        <div className="md:hidden shrink-0 px-4 py-2 bg-[#EFE6D2]/60 border-b border-[#D9CCB4]">
          <div className="relative">
            <Search className="w-4 h-4 text-[#7A6652] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari dalam ensiklopedia..."
              className="w-full pl-9 pr-8 py-1.5 rounded-lg bg-[#FFFDF8] border border-[#D9CCB4] text-xs text-[#4A3728] placeholder:text-[#7A6652]/75 focus:outline-none focus:ring-2 focus:ring-[#D94E41]/35"
            />
          </div>
        </div>

        {/* BADAN UTAMA 16:9 */}
        {mainTab === 'ENCYCLOPEDIA_1' ? (
          <div className="flex-1 min-h-0 flex flex-col sm:flex-row overflow-hidden">
            <aside className="w-full sm:w-[270px] lg:w-[295px] shrink-0 bg-[#EFE6D2]/65 border-b sm:border-b-0 sm:border-r border-[#D9CCB4] p-3.5 pb-14 flex flex-col justify-between gap-3 overflow-y-auto parchment-scroll">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-[#D9CCB4]">
                  <h2 className="font-display text-xs font-bold text-[#4A3728]">
                    Sub-Menu &amp; Unduh PDF
                  </h2>
                  <span className="text-[11px] text-[#7A6652] tabular-nums">
                    {totalSpeciesCategories} Kategori + Peta Level
                  </span>
                </div>

                <div className="space-y-1.5">
                  {subMenuList.map((sub) => {
                    const active = activeTier === sub.id;
                    const isExportingThis = exportingTier === sub.id;
                    return (
                      <div key={sub.id} className="flex items-stretch gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playClick();
                            setActiveTier(sub.id);
                          }}
                          aria-pressed={active}
                          className={`flex-1 min-w-0 flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#D94E41] text-white shadow-sm'
                              : 'bg-[#FFFDF8] border border-[#D9CCB4] text-[#4A3728] hover:bg-[#EFE6D2]'
                          }`}
                        >
                          <span className="truncate">{sub.label}</span>
                          <span
                            className={`text-[11px] tabular-nums shrink-0 ${
                              active ? 'text-[#FFFBEB]' : 'text-[#7A6652]'
                            }`}
                          >
                            {sub.count}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => void handleDownloadPdf(sub.id)}
                          disabled={exportingTier !== null}
                          title={`Unduh PDF ${sub.label}`}
                          aria-label={`Unduh PDF ${sub.label}`}
                          className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg bg-[#FFFDF8] border border-[#D9CCB4] text-[11px] font-bold text-[#2F855A] hover:bg-[#ECFDF5] hover:border-[#2F855A]/50 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          {isExportingThis ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Download className="w-3.5 h-3.5" />
                          )}
                          <span>PDF</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-[#D9CCB4]">
                {exportFeedback && (
                  <div
                    role="status"
                    className={`px-3 py-2 rounded-lg border text-xs font-semibold ${
                      exportFeedback.type === 'success'
                        ? 'bg-[#ECFDF5] border-[#16A34A]/40 text-[#166534]'
                        : 'bg-[#FEF2F2] border-[#DC2626]/40 text-[#991B1B]'
                    }`}
                  >
                    {exportFeedback.message}
                  </div>
                )}

                <div className="p-3 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#4A3728]">
                    <FileText className="w-3.5 h-3.5 text-[#2F855A] shrink-0" />
                    <span>Katalog PDF Bergambar</span>
                  </div>
                  <p className="text-[11px] text-[#7A6652] leading-relaxed">
                    Klik tombol PDF di tiap sub-menu untuk mengunduh katalog berisi gambar, tipe,
                    status dasar, jurus, serta habitat Pokémon.
                  </p>
                </div>
              </div>
            </aside>

            <main className="flex-1 min-w-0 overflow-y-auto parchment-scroll p-4 lg:p-5 space-y-4">
              {/* BAR FILTER TIPE POKÉMON & MENU URUTAN */}
              <div className="p-3.5 rounded-xl bg-[#EFE6D2]/75 border border-[#D9CCB4] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs text-[#4A3728] font-semibold tabular-nums">
                    <span>
                      {subMenuList.find((s) => s.id === activeTier)?.label || 'Semua Spesies Unik'}
                    </span>
                    <span aria-hidden="true" className="mx-1.5 text-[#7A6652]">
                      ·
                    </span>
                    <span className="text-[#7A6652]">
                      Menampilkan {totalVisibleEntries} spesies
                      {selectedType !== 'ALL' ? ` · Tipe ${selectedType}` : ''}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4A3728]">
                      <ArrowUpDown className="w-3.5 h-3.5 text-[#7A6652] shrink-0" />
                      <span className="whitespace-nowrap">Urutkan:</span>
                      <select
                        value={sortBy}
                        onChange={(e) => {
                          soundEngine.playClick();
                          setSortBy(e.target.value as EncyclopediaSortOption);
                        }}
                        aria-label="Urutkan daftar spesies"
                        className="px-2.5 py-1.5 rounded-lg bg-[#FFFDF8] border border-[#D9CCB4] text-xs font-bold text-[#4A3728] focus:outline-none focus:ring-2 focus:ring-[#D94E41]/35 cursor-pointer"
                      >
                        {ENCYCLOPEDIA_SORT_OPTIONS.map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </label>

                    {hasActiveFilters && (
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          setSelectedType('ALL');
                          setSortBy('DEFAULT');
                          setQuery('');
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FFFDF8] border border-[#D9CCB4] text-xs font-semibold text-[#D94E41] hover:bg-[#FEF2F2] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Reset</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[#D9CCB4]/70">
                  <span className="text-[11px] font-bold text-[#7A6652] mr-1 whitespace-nowrap">
                    Jenis Tipe:
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setSelectedType('ALL');
                    }}
                    aria-pressed={selectedType === 'ALL'}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      selectedType === 'ALL'
                        ? 'bg-[#4A3728] text-[#FFFBEB] shadow-xs'
                        : 'bg-[#FFFDF8] border border-[#D9CCB4] text-[#4A3728] hover:bg-[#EFE6D2]'
                    }`}
                  >
                    Semua Tipe
                  </button>
                  {POKEMON_TYPE_LIST.map((t) => {
                    const count = typeCounts[t] || 0;
                    const active = selectedType === t;
                    const color = getTypeBadgeColor(t);
                    return (
                      <button
                        key={t}
                        type="button"
                        disabled={count === 0 && !active}
                        onClick={() => {
                          soundEngine.playClick();
                          setSelectedType(active ? 'ALL' : t);
                        }}
                        aria-pressed={active}
                        style={
                          active
                            ? { backgroundColor: color, borderColor: color, color: '#FFFFFF' }
                            : undefined
                        }
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 transition-colors tabular-nums ${
                          active
                            ? 'border shadow-xs cursor-pointer'
                            : count === 0
                              ? 'bg-[#FFFDF8]/60 border border-[#D9CCB4]/60 text-[#7A6652]/45 cursor-not-allowed'
                              : 'bg-[#FFFDF8] border border-[#D9CCB4] text-[#4A3728] hover:bg-[#EFE6D2] cursor-pointer'
                        }`}
                      >
                        {!active && (
                          <span
                            aria-hidden="true"
                            className="w-2 h-2 rounded-xs shrink-0"
                            style={{ backgroundColor: color }}
                          />
                        )}
                        <span>{t}</span>
                        <span className={`text-[10px] ${active ? 'text-white/90' : 'text-[#7A6652]'}`}>
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {visibleSections.length === 0 ? (
                <div className="p-6 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] text-center space-y-2 text-xs text-[#7A6652]">
                  <div>
                    Tidak ada Pokémon yang cocok
                    {selectedType !== 'ALL' ? ` untuk tipe ${selectedType}` : ''}
                    {query ? ` dengan kata kunci "${query}"` : ''}.
                  </div>
                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setSelectedType('ALL');
                        setSortBy('DEFAULT');
                        setQuery('');
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#4A3728] text-[#FFFBEB] text-xs font-semibold hover:bg-[#3A2B1F] cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Tampilkan Semua Spesies</span>
                    </button>
                  )}
                </div>
              ) : (
                <EncyclopediaSectionList
                  sections={visibleSections}
                  query={query}
                  gridClassName="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5"
                  renderSectionAction={(section) => (
                    <button
                      type="button"
                      onClick={() => void handleDownloadPdf(section.id)}
                      disabled={exportingTier !== null}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FFFDF8] border border-[#D9CCB4] text-xs font-bold text-[#2F855A] hover:bg-[#ECFDF5] hover:border-[#2F855A]/50 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {exportingTier === section.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Download className="w-3.5 h-3.5" />
                      )}
                      <span>Unduh PDF {section.shortLabel}</span>
                    </button>
                  )}
                />
              )}
            </main>
          </div>
        ) : (
          <div className="flex-1 min-h-0 overflow-y-auto parchment-scroll p-4 lg:p-6">
            <EncyclopediaItemsView query={query} />
          </div>
        )}
      </div>
    </div>
  );
};
