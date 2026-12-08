import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import {
  AD_DURATION_SEC,
  AD_REWARD_COINS,
  AREAS,
  BERRIES,
  GAME_MINUTES_PER_REAL_SEC,
  getGiftCodeRewardRangeLabel,
  MAX_HYPER_LEVEL,
  MAX_MEGA_FUSION_LEVEL,
  MAX_POKEMON_LEVEL,
  POKE_BALLS,
} from '../data/gameData';
import { BallId, BerryCategory, GameStateData } from '../types/game';
import { buildEncyclopediaCatalog, EncyclopediaTier } from '../utils/encyclopediaData';
import { SEASON_NAMES } from '../utils/saveManager';

interface BagEncyclopediaViewProps {
  gameState: GameStateData;
}

type EncyclopediaCategory = 'ALL' | 'POKEMON' | 'BALLS' | 'BERRIES' | 'FEATURES';
type BerryKindFilter = 'ALL' | BerryCategory;

const SEASON_LABEL_BY_ID: Record<'semi' | 'panas' | 'gugur' | 'salju', string> = {
  semi: SEASON_NAMES[0],
  panas: SEASON_NAMES[1],
  gugur: SEASON_NAMES[2],
  salju: SEASON_NAMES[3],
};

export const BagEncyclopediaView: React.FC<BagEncyclopediaViewProps> = ({ gameState }) => {
  const [category, setCategory] = useState<EncyclopediaCategory>('ALL');
  const [pokemonTierFilter, setPokemonTierFilter] = useState<EncyclopediaTier>('ALL');
  const [berryFilter, setBerryFilter] = useState<BerryKindFilter>('ALL');
  const [query, setQuery] = useState('');

  const { sections: rawPokemonSections, totalPokemonEntries } = useMemo(
    () => buildEncyclopediaCatalog(gameState.caughtSpeciesIds),
    [gameState.caughtSpeciesIds]
  );

  const forageByBerry = useMemo(() => {
    const map: Record<string, Array<{ areaLabel: string; respawnMinutes: number }>> = {};
    for (const area of Object.values(AREAS)) {
      for (const node of area.forageNodes) {
        if (!map[node.berryId]) map[node.berryId] = [];
        map[node.berryId].push({
          areaLabel: `Area ${area.code} (${area.name})`,
          respawnMinutes: node.respawnMinutes,
        });
      }
    }
    return map;
  }, []);

  const normalizedQuery = query.trim().toLowerCase();

  const filteredPokemonSections = useMemo(() => {
    if (category !== 'ALL' && category !== 'POKEMON') return [];
    const targetSections =
      pokemonTierFilter === 'ALL'
        ? rawPokemonSections
        : rawPokemonSections.filter((sec) => sec.id === pokemonTierFilter);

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
      .filter((sec) => !normalizedQuery || sec.items.length > 0 || sec.id === 'HYPER');
  }, [category, pokemonTierFilter, rawPokemonSections, normalizedQuery]);

  const filteredPokemonCount = useMemo(
    () => filteredPokemonSections.reduce((sum, sec) => sum + sec.items.length, 0),
    [filteredPokemonSections]
  );

  const filteredBalls = useMemo(() => {
    if (category !== 'ALL' && category !== 'BALLS') return [];
    const list = (Object.keys(POKE_BALLS) as BallId[]).map((id) => POKE_BALLS[id]);
    if (!normalizedQuery) return list;
    return list.filter((b) =>
      `${b.name} ${b.description} poke center mart area 1b tangkap bola ${b.multiplier}`
        .toLowerCase()
        .includes(normalizedQuery)
    );
  }, [category, normalizedQuery]);

  const filteredBerries = useMemo(() => {
    if (category !== 'ALL' && category !== 'BERRIES') return [];
    return BERRIES.filter((b) => {
      if (berryFilter !== 'ALL' && b.category !== berryFilter) return false;
      if (!normalizedQuery) return true;
      const seasonLabel = b.preferredSeason
        ? `musim ${SEASON_LABEL_BY_ID[b.preferredSeason]}`
        : b.category === 'spesial'
        ? 'berry max spesial semua musim 5 hari hyper cyanmax'
        : 'semua musim alam';
      const forageText = (forageByBerry[b.id] || []).map((f) => f.areaLabel).join(' ');
      const haystack = `${b.name} bibit ${b.description} ${seasonLabel} ${forageText} poke market area 1a poke center area 1b`.toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [category, berryFilter, normalizedQuery, forageByBerry]);

  const improveItems = useMemo(
    () => [
      {
        id: 'improve_mega',
        name: '1. Mega (Min. Lv. 75 · +5 Level)',
        cost: 'Gratis (+5 Level saat battle · Min. Lv. 75)',
        location: 'Khusus Mewtwo, Rayquaza, Groudon, & Kyogre',
        summary:
          'Mengubah Pokémon minimal Lv. 75 ke wujud Mega dengan level naik 1 tingkat (+5, maksimal Lv. 80 → Lv. 85) dan kekuatan tempur meningkat 1.5×.',
      },
      {
        id: 'improve_fusion',
        name: '2. Fusion (Min. Lv. 50 · +5 Level)',
        cost: 'Gratis (+5 Level di atas bahan · Semua bahan Min. Lv. 50)',
        location: 'Gabungkan 2–5 Pokémon dari Tim atau Penyimpanan',
        summary:
          'Semua bahan minimal Lv. 50 dan level hasil naik 1 tingkat (+5 di atas bahan tertinggi, maksimal Lv. 80 → Lv. 85). Resep: Pikamew, Pikamewth, Mewmeoth, Macevi, Starnix.',
      },
      {
        id: 'improve_hyper',
        name: '3. Hyper (Mega + Fusion)',
        cost: 'Biaya 1× Cyanmax Berry · Butuh Mega atau Fusion Aktif',
        location: 'Aktifkan setelah Mega atau Fusion selama pertarungan',
        summary:
          'Menggabungkan kekuatan Fusion dan Mega memakai 1× Cyanmax Berry! Meningkatkan level +5 di atas Mega/Fusion (maksimal Lv. 85 → Lv. 90) serta melipatgandakan daya tempur.',
      },
    ],
    []
  );

  const trainingPackages = useMemo(
    () => [
      {
        id: 'train_basic',
        name: 'Latihan Dasar',
        exp: 600,
        cost: 100,
        location: 'Poke Training Center · Area 3A',
        note: `Menambah +600 EXP instan untuk menaikkan level & statistik Pokémon tim (maksimal Lv. ${MAX_POKEMON_LEVEL}).`,
      },
      {
        id: 'train_mid',
        name: 'Latihan Menengah',
        exp: 2400,
        cost: 250,
        location: 'Poke Training Center · Area 3A',
        note: 'Efisiensi biaya lebih baik (150 Koin lebih hemat per batch) untuk persiapan area dataran tinggi.',
      },
      {
        id: 'train_hard',
        name: 'Latihan Intensif',
        exp: 7500,
        cost: 700,
        location: 'Poke Training Center · Area 3A',
        note: `Paket terbaik untuk mencapai Lv. 70–${MAX_POKEMON_LEVEL} menghadapi Bos Trio Sinnoh di Area 3B dan Markas Tim Rocket.`,
      },
    ],
    []
  );

  const economyServices = useMemo(
    () => [
      {
        id: 'svc_heal',
        name: 'Pemulihan Tim Gratis',
        spec: 'HP Tim Pulih 100% · Biaya 0 Koin',
        location: 'Rumah Player (Area 00) & Poke Center & Mart (Area 1B)',
      },
      {
        id: 'svc_worker',
        name: 'Pekerja Kebun Otomatis',
        spec: 'Menyiram & memanen 40 petak otomatis (hasil 2× ke Inventori Rumah)',
        location: 'Rumah Player · Tab Pekerja Kebun (Area 00)',
      },
      {
        id: 'svc_gift',
        name: 'Kode Rahasia Hadiah',
        spec: `${getGiftCodeRewardRangeLabel()} (1× klaim per kode per save)`,
        location: 'HUD Pojok Kanan Bawah (di atas Zoom) & Rumah Player',
      },
      {
        id: 'svc_ad',
        name: 'Tayangan Iklan Animasi Pokémon (30 Detik)',
        spec: `+${AD_REWARD_COINS.toLocaleString('id-ID')} Koin per ${AD_DURATION_SEC} detik tayangan`,
        location: 'HUD Pojok Kanan Bawah (di atas Zoom) & Rumah Player',
      },
    ],
    []
  );

  const filteredImprove = useMemo(() => {
    if (category !== 'ALL' && category !== 'FEATURES') return [];
    if (!normalizedQuery) return improveItems;
    return improveItems.filter((it) =>
      `${it.name} ${it.cost} ${it.location} ${it.summary}`.toLowerCase().includes(normalizedQuery)
    );
  }, [category, improveItems, normalizedQuery]);

  const filteredTraining = useMemo(() => {
    if (category !== 'ALL' && category !== 'FEATURES') return [];
    if (!normalizedQuery) return trainingPackages;
    return trainingPackages.filter((it) =>
      `${it.name} ${it.location} ${it.note} ${it.exp} ${it.cost} exp koin`
        .toLowerCase()
        .includes(normalizedQuery)
    );
  }, [category, trainingPackages, normalizedQuery]);

  const filteredServices = useMemo(() => {
    if (category !== 'ALL' && category !== 'FEATURES') return [];
    if (!normalizedQuery) return economyServices;
    return economyServices.filter((it) =>
      `${it.name} ${it.spec} ${it.location}`.toLowerCase().includes(normalizedQuery)
    );
  }, [category, economyServices, normalizedQuery]);

  const hasAnyResult =
    filteredPokemonCount > 0 ||
    filteredPokemonSections.some((sec) => sec.id === 'HYPER') ||
    filteredBalls.length > 0 ||
    filteredBerries.length > 0 ||
    filteredImprove.length > 0 ||
    filteredTraining.length > 0 ||
    filteredServices.length > 0;

  return (
    <div className="space-y-4">
      {/* Bilah Pencarian & Filter Kategori */}
      <div className="space-y-2.5 p-3 rounded-xl bg-[#EFE6D2]/85 border border-[#D9CCB4]">
        <div className="relative">
          <Search className="w-4 h-4 text-[#7A6652] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama Pokémon, tipe, jurus, item, atau area..."
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#FFFDF8] border border-[#D9CCB4] text-xs sm:text-sm text-[#4A3728] placeholder:text-[#7A6652]/75 focus:outline-none focus:ring-2 focus:ring-[#D94E41]/35"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#F7F1E3] border border-[#D9CCB4]">
            {[
              { id: 'ALL' as const, label: 'Semua' },
              { id: 'POKEMON' as const, label: `Pokémon (${totalPokemonEntries})` },
              { id: 'BALLS' as const, label: 'Poké Ball (3)' },
              { id: 'BERRIES' as const, label: `Berry (${BERRIES.length})` },
              { id: 'FEATURES' as const, label: 'Improve & Training' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setCategory(tab.id);
                }}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  category === tab.id
                    ? 'bg-[#D94E41] text-white shadow-sm'
                    : 'text-[#7A6652] hover:text-[#4A3728]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {(category === 'ALL' || category === 'POKEMON') && (
            <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#F7F1E3] border border-[#D9CCB4]">
              {[
                { id: 'ALL' as const, label: `Semua (${totalPokemonEntries})` },
                ...rawPokemonSections.map((sec) => ({
                  id: sec.id,
                  label: `${sec.shortLabel} (${sec.totalCount})`,
                })),
              ].map((tier) => (
                <button
                  key={tier.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setPokemonTierFilter(tier.id);
                  }}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    pokemonTierFilter === tier.id
                      ? 'bg-[#4A3728] text-[#FFFBEB] shadow-sm'
                      : 'text-[#7A6652] hover:text-[#4A3728]'
                  }`}
                >
                  {tier.label}
                </button>
              ))}
            </div>
          )}

          {(category === 'ALL' || category === 'BERRIES') && (
            <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#F7F1E3] border border-[#D9CCB4]">
              {[
                { id: 'ALL' as const, label: `Semua (${BERRIES.length})` },
                { id: 'alam' as const, label: 'Alam (5)' },
                { id: 'musiman' as const, label: 'Musiman (8)' },
                { id: 'spesial' as const, label: 'Berry Max (4)' },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setBerryFilter(f.id);
                  }}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    berryFilter === f.id
                      ? 'bg-[#2F855A] text-white shadow-sm'
                      : 'text-[#7A6652] hover:text-[#4A3728]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {!hasAnyResult && (
        <div className="p-6 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] text-center text-xs sm:text-sm text-[#7A6652]">
          Tidak ada data atau item yang cocok dengan pencarian "{query}".
        </div>
      )}

      {/* SEKSI 01: ENSIKLOPEDIA POKÉMON BERDASARKAN KATEGORI & LEVEL MAKSIMAL */}
      {filteredPokemonSections.length > 0 && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="font-display text-sm font-bold text-[#4A3728]">
              01. Ensiklopedia Pokémon ({filteredPokemonCount} Entri Aktif · 5 Kategori)
            </h3>
            <span className="text-xs text-[#7A6652] tabular-nums">
              Maks. Normal &amp; Kuat Lv.{MAX_POKEMON_LEVEL} · Mega &amp; Fusion Lv.{MAX_MEGA_FUSION_LEVEL} · Hyper Lv.{MAX_HYPER_LEVEL}
            </span>
          </div>

          <div className="space-y-4">
            {filteredPokemonSections.map((sec) => (
              <div key={sec.id} className="space-y-2">
                <div className="flex flex-wrap items-baseline justify-between gap-2 pb-1 border-b border-[#D9CCB4]">
                  <h4 className="font-display text-xs sm:text-sm font-bold text-[#4A3728]">
                    {sec.title}
                  </h4>
                  <span className="text-xs text-[#7A6652] tabular-nums">
                    {sec.note} · {sec.items.length} entri
                  </span>
                </div>

                {sec.id === 'HYPER' ? (
                  <div className="p-4 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] text-center space-y-1">
                    <div className="text-xs sm:text-sm font-bold text-[#4A3728]">
                      Daftar Pokémon Hyper Masih Kosong (Maks. Lv. {MAX_HYPER_LEVEL})
                    </div>
                    <p className="text-xs text-[#7A6652]">
                      Mode Hyper (puncak Lv. {MAX_HYPER_LEVEL}) diaktifkan saat pertarungan memakai 1× Cyanmax Berry setelah Mega atau Fusion (Lv. {MAX_MEGA_FUSION_LEVEL}) aktif.
                    </p>
                  </div>
                ) : sec.items.length === 0 ? (
                  <div className="p-4 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] text-center text-xs text-[#7A6652]">
                    Tidak ada Pokémon pada kategori ini yang cocok dengan pencarian.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {sec.items.map((entry) => (
                      <div
                        key={entry.id}
                        className="p-3.5 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] space-y-2.5 flex flex-col justify-between"
                      >
                        <div className="space-y-2">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <img
                                src={entry.spritePath}
                                alt={entry.title}
                                referrerPolicy="no-referrer"
                                className="w-10 h-10 object-contain shrink-0"
                              />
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

                          <p className="text-xs text-[#4A3728]/90">{entry.description}</p>
                        </div>

                        <div className="space-y-1.5 pt-2 border-t border-[#D9CCB4]/70 text-xs text-[#4A3728] tabular-nums">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-[#7A6652]">{entry.locationOrRule}</span>
                            <span className="font-bold text-[#D94E41]">
                              Total Lv.{entry.maxLevel}: {entry.totalStats}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2 text-[#7A6652]">
                            <span>
                              HP <strong className="text-[#2F855A]">{entry.hp}</strong> · ATK{' '}
                              <strong className="text-[#4A3728]">{entry.atk}</strong> · DEF{' '}
                              <strong className="text-[#4A3728]">{entry.def}</strong> · SPD{' '}
                              <strong className="text-[#4A3728]">{entry.spd}</strong>
                            </span>
                          </div>

                          <div className="pt-1 border-t border-[#D9CCB4]/50">
                            <span className="text-[#7A6652]">Jurus:</span>{' '}
                            {entry.moves.map((m) => `${m.name} (${m.type} Pw.${m.power})`).join(' · ')}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* SEKSI 02: POKE BALL & PELUANG TANGKAP */}
      {filteredBalls.length > 0 && (
        <section className="space-y-2.5">
           <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="font-display text-sm font-bold text-[#4A3728]">
              02. Poké Ball &amp; Spesifikasi Peluang Tangkap
            </h3>
            <span className="text-[16.5px] leading-snug text-[#7A6652] tabular-nums">
              Poké Ball (≤10%) · Ultra Ball (≤25%) · Master Ball (≤50%) = 100% Tangkap
            </span>
          </div>

          <div className="space-y-2.5">
            {filteredBalls.map((ball) => {
              const owned = gameState.bag.balls[ball.id] || 0;
              const thresholdPct = Math.round(ball.catchThreshold * 100);

              return (
                <div
                  key={ball.id}
                  className="p-3.5 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="w-4 h-4 rounded-full border-2 border-[#4A3728] shrink-0"
                        style={{ backgroundColor: ball.color }}
                      />
                      <span className="font-display text-sm font-bold text-[#4A3728]">
                        {ball.name}
                      </span>
                      <span className="text-xs text-[#7A6652] tabular-nums">
                        · Stok di Tas: {owned}×
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-[#B45309] tabular-nums">
                      Beli {ball.buyPrice.toLocaleString('id-ID')} Koin · Jual{' '}
                      {ball.sellPrice.toLocaleString('id-ID')} Koin
                    </div>
                  </div>

                  <p className="text-xs text-[#7A6652]">{ball.description}</p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 pt-1.5 border-t border-[#D9CCB4]/70 text-xs tabular-nums">
                    <div className="text-[#4A3728]">
                      <span className="text-[#7A6652]">Syarat 100% Tangkap:</span>{' '}
                      <span className="font-bold text-[#2F855A]">HP Musuh ≤ {thresholdPct}%</span>
                    </div>
                    <div className="text-[#4A3728]">
                      <span className="text-[#7A6652]">Lokasi:</span> Poke Center & Mart (Area 1B)
                    </div>
                    <div className="text-[#4A3728]">
                      <span className="text-[#7A6652]">Pengali Bola:</span>{' '}
                      <span className="font-bold text-[#D94E41]">{ball.multiplier.toFixed(1)}×</span>
                    </div>
                    <div className="text-[#4A3728]">
                      <span className="text-[#7A6652]">Aturan Tangkap:</span>{' '}
                      <span className="font-semibold text-[#2F855A]">100% saat HP ≤ {thresholdPct}%</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* SEKSI 03: 17 BIBIT & BERRY */}
      {filteredBerries.length > 0 && (
        <section className="space-y-2.5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="font-display text-sm font-bold text-[#4A3728]">
              03. Daftar {BERRIES.length} Bibit &amp; Buah Berry (Kebun, Penyembuh &amp; Hyper)
            </h3>
            <span className="text-[16.5px] leading-snug text-[#7A6652] tabular-nums">
              Panen kebun = 2× buah ke Rumah · Siram = 2.0× · Berry Max = 5 hari semua musim
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {filteredBerries.map((b) => {
              const seedSell = Math.max(1, Math.floor(b.seedPrice * 0.5));
              const isSpecial = b.category === 'spesial';
              const optimalGrowMins = isSpecial
                ? Math.round(b.growthMinutes / 2)
                : Math.round(b.growthMinutes / 3);
              const unwateredMatchMins = isSpecial
                ? b.growthMinutes
                : Math.round(b.growthMinutes / 1.5);
              const offSeasonWateredMins = b.preferredSeason
                ? Math.round(b.growthMinutes / 1.8)
                : optimalGrowMins;
              const optimalRealSecs = Math.round(optimalGrowMins / GAME_MINUTES_PER_REAL_SEC);
              const netProfitPerSeed = b.berrySellPrice * 2 - b.seedPrice;

              const ownedSeed = gameState.bag.seeds[b.id] || 0;
              const ownedBerryBag = gameState.bag.berries[b.id] || 0;
              const ownedBerryHome = gameState.homeInventory[b.id] || 0;

              const seasonLabel = b.preferredSeason
                ? `Musiman · Musim ${SEASON_LABEL_BY_ID[b.preferredSeason]}`
                : isSpecial
                  ? 'Berry Max · Semua Musim'
                  : 'Alam · Semua Musim';
              const forageSpots = forageByBerry[b.id] || [];

              return (
                <div
                  key={b.id}
                  className="p-3.5 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] space-y-2 flex flex-col justify-between"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-3.5 h-3.5 rounded-full shrink-0"
                          style={
                            b.dualColor
                              ? {
                                  background: `linear-gradient(135deg, ${b.color} 50%, ${b.dualColor} 50%)`,
                                  border: '1px solid #4A3728',
                                }
                              : { backgroundColor: b.color }
                          }
                        />
                        <span className="font-display text-sm font-bold text-[#4A3728] truncate">
                          {b.name}
                        </span>
                      </div>
                      <span
                        className={`text-xs font-bold tabular-nums shrink-0 ${
                          b.id === 'cyanmax'
                            ? 'text-[#0891B2]'
                            : b.summonOnly || b.healAmount <= 0
                            ? 'text-[#D94E41]'
                            : 'text-[#2F855A]'
                        }`}
                      >
                        {b.id === 'cyanmax'
                          ? 'Syarat Hyper'
                          : b.summonOnly || b.healAmount <= 0
                          ? 'Berry Max'
                          : `+${b.healAmount} HP`}
                      </span>
                    </div>

                    <div className="text-[16.5px] leading-snug text-[#7A6652] tabular-nums">
                      {seasonLabel} · Milik: {ownedSeed} Bibit / {ownedBerryBag + ownedBerryHome} Buah
                    </div>

                    <p className="text-xs text-[#4A3728]/90">{b.description}</p>
                  </div>

                  <div className="space-y-1 pt-2 border-t border-[#D9CCB4]/70 text-[16.5px] leading-snug text-[#4A3728] tabular-nums">
                    <div>
                      <span className="text-[#7A6652]">Bibit (Poke Market 1A):</span> Beli{' '}
                      <span className="font-semibold text-[#B45309]">{b.seedPrice}</span> · Jual{' '}
                      <span className="font-semibold">{seedSell}</span> Koin
                    </div>
                    <div>
                      <span className="text-[#7A6652]">Buah (Poke Center 1B):</span>{' '}
                      {b.berryBuyPrice > 0 && !b.summonOnly ? (
                        <>
                          Beli <span className="font-semibold text-[#B45309]">{b.berryBuyPrice}</span>{' '}
                          ·{' '}
                        </>
                      ) : (
                        <span className="text-[#7A6652]">Hanya dari Kebun · </span>
                      )}
                      Jual <span className="font-semibold text-[#2F855A]">{b.berrySellPrice}</span>{' '}
                      Koin
                      <span className="text-[#7A6652]">
                        {' '}
                        (Laba 2× panen: +{netProfitPerSeed} Koin/bibit)
                      </span>
                    </div>
                    <div>
                      <span className="text-[#7A6652]">Waktu Panen:</span>{' '}
                      {isSpecial ? (
                        <>
                          5 hari ({b.growthMinutes.toLocaleString('id-ID')} mnt) ·{' '}
                          <span className="font-semibold text-[#2F855A]">
                            Disiram 2,5 hari ({optimalGrowMins.toLocaleString('id-ID')} mnt)
                          </span>
                        </>
                      ) : (
                        <>
                          Dasar {b.growthMinutes} mnt · Tanpa siram {unwateredMatchMins} mnt ·{' '}
                          <span className="font-semibold text-[#2F855A]">
                            Tercepat {optimalGrowMins} mnt (~{optimalRealSecs} dtk 1×)
                          </span>
                          {b.preferredSeason && (
                            <span className="text-[#7A6652]">
                              {' '}
                              · Luar musim (disiram): {offSeasonWateredMins} mnt
                            </span>
                          )}
                        </>
                      )}
                    </div>
                    <div>
                      <span className="text-[#7A6652]">Semak Liar:</span>{' '}
                      {forageSpots.length > 0
                        ? forageSpots
                            .map((s) => `${s.areaLabel} (tumbuh ${s.respawnMinutes} mnt)`)
                            .join(' / ')
                        : isSpecial
                          ? 'Hanya dari menanam bibit di Kebun'
                          : 'Hanya dari Kebun & Toko'}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* SEKSI 04: BATTLE IMPROVE, TRAINING CENTER & LAYANAN */}
      {(filteredImprove.length > 0 || filteredTraining.length > 0 || filteredServices.length > 0) && (
        <section className="space-y-3">
          {filteredImprove.length > 0 && (
            <div className="space-y-2">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-display text-sm font-bold text-[#4A3728]">
                  04. Fitur Battle Improve (Maks. 1× per Battle)
                </h3>
                <span className="text-[16.5px] leading-snug text-[#7A6652]">
                  Tersedia di sebelah kanan menu Jurus saat bertarung
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {filteredImprove.map((imp) => (
                  <div
                    key={imp.id}
                    className="p-3 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] space-y-1"
                  >
                    <div className="font-display text-sm font-bold text-[#4A3728]">{imp.name}</div>
                    <div className="text-[16.5px] leading-snug font-semibold text-[#D97706]">{imp.cost}</div>
                    <p className="text-xs text-[#7A6652]">{imp.summary}</p>
                    <div className="text-[16.5px] leading-snug text-[#4A3728]/80 pt-1 border-t border-[#D9CCB4]/60">
                      {imp.location}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {filteredTraining.length > 0 && (
            <div className="space-y-2">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-display text-sm font-bold text-[#4A3728]">
                  05. Paket Latihan EXP (Poke Training Center · Area 3A)
                </h3>
                <span className="text-[16.5px] leading-snug text-[#7A6652]">
                  Meningkatkan EXP & Level secara instan
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {filteredTraining.map((pkg) => (
                  <div
                    key={pkg.id}
                    className="p-3 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] space-y-1 tabular-nums"
                  >
                    <div className="font-display text-sm font-bold text-[#4A3728]">{pkg.name}</div>
                    <div className="text-xs font-bold text-[#2F855A]">
                      +{pkg.exp.toLocaleString('id-ID')} EXP · Biaya{' '}
                      <span className="text-[#B45309]">{pkg.cost.toLocaleString('id-ID')} Koin</span>
                    </div>
                    <p className="text-xs text-[#7A6652]">{pkg.note}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {filteredServices.length > 0 && (
            <div className="space-y-2">
              <h3 className="font-display text-sm font-bold text-[#4A3728]">
                06. Fasilitas Gratis &amp; Sumber Koin Tambahan
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {filteredServices.map((svc) => (
                  <div
                    key={svc.id}
                    className="p-3 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] space-y-1 tabular-nums"
                  >
                    <div className="font-display text-sm font-bold text-[#4A3728]">{svc.name}</div>
                    <div className="text-xs font-semibold text-[#2F855A]">{svc.spec}</div>
                    <div className="text-[16.5px] leading-snug text-[#7A6652]">{svc.location}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
};
