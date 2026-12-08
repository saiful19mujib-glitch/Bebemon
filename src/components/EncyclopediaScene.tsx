import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, BookOpen, Download, FileText, Loader2, Search, X } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { REGULAR_POKEMON_LIST } from '../data/gameData';
import { GameStateData } from '../types/game';
import {
  buildEncyclopediaCatalog,
  EncyclopediaEntry,
  EncyclopediaTier,
  exportEncyclopediaSubMenuPdf,
  TIER_PDF_LABELS,
} from '../utils/encyclopediaData';

interface EncyclopediaSceneProps {
  gameState: GameStateData;
  onBackToWorld: () => void;
}

export const EncyclopediaScene: React.FC<EncyclopediaSceneProps> = ({
  gameState,
  onBackToWorld,
}) => {
  const [activeTier, setActiveTier] = useState<EncyclopediaTier>('ALL');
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

  const { sections, totalPokemonEntries } = useMemo(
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

  const filteredSections = useMemo(
    () =>
      sections.map((section) => ({
        ...section,
        items: filterEntries(section.items),
      })),
    [sections, normalizedQuery]
  );

  const visibleSections =
    activeTier === 'ALL'
      ? filteredSections
      : filteredSections.filter((sec) => sec.id === activeTier);

  const subMenuList: Array<{
    id: EncyclopediaTier;
    label: string;
    count: number;
  }> = [
    { id: 'ALL', label: 'Semua Kategori', count: totalPokemonEntries },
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
              <h1 className="font-display text-base sm:text-lg font-bold text-[#4A3728] truncate">
                Ensiklopedia Pokémon
              </h1>
              <p className="text-xs text-[#7A6652] truncate tabular-nums">
                Pelatih {gameState.playerName} · Tertangkap {gameState.caughtSpeciesIds.length}/
                {REGULAR_POKEMON_LIST.length} Spesies · {totalPokemonEntries} Total Entri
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
                placeholder="Cari nama, tipe, bahan fusion, atau jurus..."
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
              placeholder="Cari nama Pokémon, tipe, bahan fusion, atau jurus..."
              className="w-full pl-9 pr-8 py-1.5 rounded-lg bg-[#FFFDF8] border border-[#D9CCB4] text-xs text-[#4A3728] placeholder:text-[#7A6652]/75 focus:outline-none focus:ring-2 focus:ring-[#D94E41]/35"
            />
          </div>
        </div>

        {/* BADAN UTAMA 16:9 (SIDEBAR SUB-MENU + MENU DOWNLOAD PDF & KATALOG KANAN) */}
        <div className="flex-1 min-h-0 flex flex-col sm:flex-row overflow-hidden">
          {/* SIDEBAR KIRI: NAVIGASI SUB-MENU & UNDUH PDF PER SUB-MENU */}
          <aside className="w-full sm:w-[270px] lg:w-[295px] shrink-0 bg-[#EFE6D2]/65 border-b sm:border-b-0 sm:border-r border-[#D9CCB4] p-3.5 pb-14 flex flex-col justify-between gap-3 overflow-y-auto parchment-scroll">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-[#D9CCB4]">
                <h2 className="font-display text-xs font-bold text-[#4A3728]">
                  Sub-Menu &amp; Unduh PDF
                </h2>
                <span className="text-[11px] text-[#7A6652] tabular-nums">
                  {subMenuList.length} Kategori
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

            {/* RINGKASAN FORMAT PDF & STATUS UNDUHAN */}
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

          {/* KONTEN UTAMA KANAN: KATALOG ENSIKLOPEDIA */}
          <main className="flex-1 min-w-0 overflow-y-auto parchment-scroll p-4 lg:p-5 space-y-6">
            {visibleSections.map((section) => (
              <section key={section.id} className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-1.5 border-b border-[#D9CCB4]">
                  <div>
                    <h2 className="font-display text-base font-bold text-[#4A3728]">
                      {section.title}
                    </h2>
                    <p className="text-xs text-[#7A6652] tabular-nums">
                      {section.note} · {section.items.length} entri
                    </p>
                  </div>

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
                    Tidak ada Pokémon pada kategori ini yang cocok dengan pencarian &ldquo;{query}
                    &rdquo;.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                    {section.items.map((entry) => (
                      <article
                        key={entry.id}
                        className="p-3.5 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] space-y-2.5 flex flex-col justify-between shadow-xs"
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
                      </article>
                    ))}
                  </div>
                )}
              </section>
            ))}
          </main>
        </div>
      </div>
    </div>
  );
};
