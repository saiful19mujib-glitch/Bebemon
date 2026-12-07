import React, { useMemo, useState } from 'react';
import { BookOpen, Search } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import {
  AREAS,
  FUSION_FORM_LIST,
  FUSION_MIN_LEVEL,
  MEGA_MIN_LEVEL,
  POKEMON_LIST,
  POKEMON_SPECIES,
} from '../data/gameData';
import { GameStateData, MoveDef, PokemonSpecies, PokemonType } from '../types/game';

interface PokemonEncyclopediaViewProps {
  gameState: GameStateData;
}

type EncyclopediaTier = 'ALL' | 'NORMAL' | 'STRONG' | 'MEGA' | 'FUSION' | 'HYPER';

interface EncyclopediaEntry {
  id: string;
  title: string;
  subtitle: string;
  types: PokemonType[];
  spritePath: string;
  description: string;
  hp: number;
  atk: number;
  def: number;
  spd: number;
  totalStats: number;
  locationOrRule: string;
  statusLabel: string;
  statusActive: boolean;
  moves: MoveDef[];
}

const SPECIAL_SPECIES_IDS = new Set(['mega_mewtwo_x', 'mega_mewtwo_y', 'arbzeewing']);
const STRONG_STAT_THRESHOLD = 560;

function getSpeciesTotalStats(sp: PokemonSpecies): number {
  return sp.baseHp + sp.baseAtk + sp.baseDef + sp.baseSpd;
}

const HYPER_POKEMON_ENTRIES: EncyclopediaEntry[] = [];

export const PokemonEncyclopediaView: React.FC<PokemonEncyclopediaViewProps> = ({
  gameState,
}) => {
  const [activeTier, setActiveTier] = useState<EncyclopediaTier>('ALL');
  const [query, setQuery] = useState('');

  const { normalList, strongList, megaList, fusionList, hyperList } = useMemo(() => {
    const caughtSet = new Set(gameState.caughtSpeciesIds);

    const regularSpecies = POKEMON_LIST.filter((sp) => !SPECIAL_SPECIES_IDS.has(sp.id));

    const toRegularEntry = (sp: PokemonSpecies): EncyclopediaEntry => {
      const area = AREAS[sp.habitatArea];
      const totalStats = getSpeciesTotalStats(sp);
      const caught = caughtSet.has(sp.id);
      return {
        id: sp.id,
        title: `#${String(sp.dexNumber).padStart(2, '0')} ${sp.name}`,
        subtitle: `Lv. Alam ${sp.recommendedLevel} · Peluang Tangkap ${Math.round(sp.catchRate * 100)}%`,
        types: sp.types,
        spritePath: sp.spritePath,
        description: sp.description,
        hp: sp.baseHp,
        atk: sp.baseAtk,
        def: sp.baseDef,
        spd: sp.baseSpd,
        totalStats,
        locationOrRule: area ? `Habitat: Area ${area.code} (${area.name})` : 'Habitat Alam',
        statusLabel: caught ? 'Tertangkap' : 'Belum Tertangkap',
        statusActive: caught,
        moves: sp.moves,
      };
    };

    const normal = regularSpecies
      .filter((sp) => getSpeciesTotalStats(sp) < STRONG_STAT_THRESHOLD)
      .sort((a, b) => getSpeciesTotalStats(a) - getSpeciesTotalStats(b))
      .map(toRegularEntry);

    const strong = regularSpecies
      .filter((sp) => getSpeciesTotalStats(sp) >= STRONG_STAT_THRESHOLD)
      .sort((a, b) => getSpeciesTotalStats(a) - getSpeciesTotalStats(b))
      .map(toRegularEntry);

    const megaDefs: Array<{
      id: string;
      name: string;
      baseSpeciesId: string;
      overrideSpeciesId?: string;
      spritePath: string;
      description: string;
    }> = [
      {
        id: 'mega_mewtwo_x',
        name: 'Mega Mewtwo X',
        baseSpeciesId: 'mewtwo',
        overrideSpeciesId: 'mega_mewtwo_x',
        spritePath: '/assets/aistudio/mega_mewtwo_x_1bbe2d29.png',
        description:
          'Wujud Mega Mewtwo X dengan kekuatan fisik dan daya serang jarak dekat ekstrem.',
      },
      {
        id: 'mega_mewtwo_y',
        name: 'Mega Mewtwo Y',
        baseSpeciesId: 'mewtwo',
        overrideSpeciesId: 'mega_mewtwo_y',
        spritePath: '/assets/aistudio/mega_mewtwo_y_152e53b1.png',
        description:
          'Wujud Mega Mewtwo Y dengan energi psikis murni serta kecepatan tinggi.',
      },
      {
        id: 'mega_rayquaza',
        name: 'Mega Rayquaza',
        baseSpeciesId: 'rayquaza',
        spritePath: '/assets/aistudio/mega_rayquaza_2cf3cf60.png',
        description:
          'Evolusi Mega penguasa langit yang melipatgandakan seluruh kekuatan tempur 1.5×.',
      },
      {
        id: 'primal_groudon',
        name: 'Primal Groudon',
        baseSpeciesId: 'groudon',
        spritePath: '/assets/aistudio/primal_groudan_6158dd74.png',
        description:
          'Kebangkitan purba Groudon dengan energi magma membara dan kekuatan 1.5×.',
      },
      {
        id: 'primal_kyogre',
        name: 'Primal Kyogre',
        baseSpeciesId: 'kyogre',
        spritePath: '/assets/aistudio/primal_kyogre_9f1b6e66.png',
        description:
          'Kebangkitan purba Kyogre dengan kuasa samudera purba dan kekuatan 1.5×.',
      },
    ];

    const mega: EncyclopediaEntry[] = megaDefs.map((def) => {
      const parentSp = POKEMON_SPECIES[def.baseSpeciesId];
      const overrideSp = def.overrideSpeciesId ? POKEMON_SPECIES[def.overrideSpeciesId] : undefined;
      const hp = overrideSp ? overrideSp.baseHp : Math.round(parentSp.baseHp * 1.5);
      const atk = overrideSp ? overrideSp.baseAtk : Math.round(parentSp.baseAtk * 1.5);
      const defStat = overrideSp ? overrideSp.baseDef : Math.round(parentSp.baseDef * 1.5);
      const spd = overrideSp ? overrideSp.baseSpd : Math.round(parentSp.baseSpd * 1.5);
      const parentCaught = caughtSet.has(def.baseSpeciesId);

      return {
        id: def.id,
        title: def.name,
        subtitle: `Wujud Mega dari ${parentSp.name} · Min. Lv.${MEGA_MIN_LEVEL} (+5 Lv di Battle)`,
        types: overrideSp ? overrideSp.types : parentSp.types,
        spritePath: def.spritePath,
        description: overrideSp ? overrideSp.description : def.description,
        hp,
        atk,
        def: defStat,
        spd,
        totalStats: hp + atk + defStat + spd,
        locationOrRule: `Syarat: ${parentSp.name} minimal Lv.${MEGA_MIN_LEVEL}`,
        statusLabel: parentCaught ? 'Induk Dimiliki' : 'Induk Belum Dimiliki',
        statusActive: parentCaught,
        moves: overrideSp ? overrideSp.moves : parentSp.moves,
      };
    });

    const fusion: EncyclopediaEntry[] = FUSION_FORM_LIST.map((form) => {
      const baseSp = POKEMON_SPECIES[form.requiredSpeciesIds[0]] || POKEMON_SPECIES.pikachu;
      const ingredientNames = form.requiredSpeciesIds.map(
        (id) => POKEMON_SPECIES[id]?.name || id
      );
      const allOwned = form.requiredSpeciesIds.every((id) => caughtSet.has(id));
      const hp = Math.round(baseSp.baseHp * form.statMultiplier);
      const atk = Math.round(baseSp.baseAtk * form.statMultiplier);
      const defStat = Math.round(baseSp.baseDef * form.statMultiplier);
      const spd = Math.round(baseSp.baseSpd * form.statMultiplier);

      return {
        id: `fusion_${form.id}`,
        title: form.name,
        subtitle: `Pengali Fusion ${form.statMultiplier.toFixed(2)}× · Min. Lv.${FUSION_MIN_LEVEL} (+5 Lv)`,
        types: form.types,
        spritePath: form.spritePath,
        description: form.description,
        hp,
        atk,
        def: defStat,
        spd,
        totalStats: hp + atk + defStat + spd,
        locationOrRule: `Bahan: ${ingredientNames.join(' + ')}`,
        statusLabel: allOwned ? 'Bahan Lengkap' : 'Bahan Belum Lengkap',
        statusActive: allOwned,
        moves: form.moves,
      };
    });

    return {
      normalList: normal,
      strongList: strong,
      megaList: mega,
      fusionList: fusion,
      hyperList: HYPER_POKEMON_ENTRIES,
    };
  }, [gameState.caughtSpeciesIds]);

  const normalizedQuery = query.trim().toLowerCase();

  const filterEntries = (entries: EncyclopediaEntry[]) => {
    if (!normalizedQuery) return entries;
    return entries.filter((item) => {
      const movesText = item.moves.map((m) => `${m.name} ${m.type}`).join(' ');
      const haystack = `${item.title} ${item.subtitle} ${item.types.join(' ')} ${item.locationOrRule} ${item.description} ${movesText}`.toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  };

  const sections = [
    {
      id: 'NORMAL' as const,
      title: '1. Pokémon Normal',
      note: 'Total Stat Dasar < 560',
      items: filterEntries(normalList),
      totalCount: normalList.length,
    },
    {
      id: 'STRONG' as const,
      title: '2. Pokémon Kuat',
      note: 'Total Stat Dasar ≥ 560',
      items: filterEntries(strongList),
      totalCount: strongList.length,
    },
    {
      id: 'MEGA' as const,
      title: '3. Pokémon Mega',
      note: `Wujud Mega & Primal (Min. Lv.${MEGA_MIN_LEVEL})`,
      items: filterEntries(megaList),
      totalCount: megaList.length,
    },
    {
      id: 'FUSION' as const,
      title: '4. Pokémon Fusion',
      note: `Gabungan Spesies (Min. Lv.${FUSION_MIN_LEVEL})`,
      items: filterEntries(fusionList),
      totalCount: fusionList.length,
    },
    {
      id: 'HYPER' as const,
      title: '5. Pokémon Hyper',
      note: 'Daftar masih dikosongkan',
      items: filterEntries(hyperList),
      totalCount: hyperList.length,
    },
  ];

  const visibleSections =
    activeTier === 'ALL'
      ? sections
      : sections.filter((sec) => sec.id === activeTier);

  const totalPokemonEntries =
    normalList.length + strongList.length + megaList.length + fusionList.length + hyperList.length;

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
            { id: 'NORMAL' as const, label: `1. Normal (${normalList.length})` },
            { id: 'STRONG' as const, label: `2. Kuat (${strongList.length})` },
            { id: 'MEGA' as const, label: `3. Mega (${megaList.length})` },
            { id: 'FUSION' as const, label: `4. Fusion (${fusionList.length})` },
            { id: 'HYPER' as const, label: `5. Hyper (${hyperList.length})` },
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
                  Daftar Pokémon Hyper Masih Kosong
                </div>
                <p className="text-xs text-[#7A6652]">
                  Belum ada spesies Pokémon Hyper yang didaftarkan pada ensiklopedia saat ini.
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
                          Total Stat {entry.totalStats}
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
