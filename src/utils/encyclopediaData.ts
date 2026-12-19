import { jsPDF } from 'jspdf';
import {
  AREAS,
  BASIC_MAX_STAT_LIMIT,
  FUSION_FORM_LIST,
  FUSION_MIN_LEVEL,
  HYPER_FORM_LIST,
  HYPER_MIN_LEVEL,
  MAX_HYPER_LEVEL,
  MAX_MEGA_FUSION_LEVEL,
  MAX_POKEMON_LEVEL,
  MEDIAN_MAX_STAT_LIMIT,
  MEGA_FORM_SPECS,
  MEGA_MIN_LEVEL,
  POKEMON_SPECIES,
  REGULAR_POKEMON_LIST,
  computeHyperFormStats,
  computeRealPokemonStats,
  getPokemonCategoryColor,
  getPokemonCategoryLabel,
  getTypeBadgeColor,
} from '../data/gameData';
import { AreaDef, MoveDef, PokemonSpecies, PokemonType } from '../types/game';

export type EncyclopediaTier =
  | 'ALL'
  | 'BASIC'
  | 'MEDIAN'
  | 'STRONG'
  | 'MEGA'
  | 'FUSION'
  | 'HYPER'
  | 'AREA_LEVEL';
export type EncyclopediaSortOption =
  | 'DEFAULT'
  | 'TYPE_ASC'
  | 'STAT_DESC'
  | 'STAT_ASC'
  | 'NAME_ASC'
  | 'DEX_ASC'
  | 'STATUS_CAUGHT';

export const POKEMON_TYPE_LIST: PokemonType[] = [
  'Api',
  'Air',
  'Rumput',
  'Listrik',
  'Psikis',
  'Es',
  'Naga',
  'Baja',
  'Hantu',
  'Terbang',
  'Tanah',
  'Serangga',
  'Racun',
  'Normal',
];

export const ENCYCLOPEDIA_SORT_OPTIONS: Array<{
  id: EncyclopediaSortOption;
  label: string;
}> = [
  { id: 'DEFAULT', label: 'Kategori Asal (Default)' },
  { id: 'TYPE_ASC', label: 'Jenis / Tipe Pokémon (A–Z)' },
  { id: 'STAT_DESC', label: 'Total Stat Tertinggi' },
  { id: 'STAT_ASC', label: 'Total Stat Terendah' },
  { id: 'NAME_ASC', label: 'Nama Spesies (A–Z)' },
  { id: 'DEX_ASC', label: 'Nomor Pokédex' },
  { id: 'STATUS_CAUGHT', label: 'Status (Tertangkap Dulu)' },
];

export interface EncyclopediaEntry {
  id: string;
  dexNumber: number;
  tierRank: number;
  categoryLabel: 'Basic' | 'Median' | 'Strong' | 'Mega' | 'Fusion' | 'Hyper';
  title: string;
  subtitle: string;
  maxLevel: number;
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

export interface EncyclopediaSection {
  id: EncyclopediaTier;
  shortLabel: string;
  title: string;
  note: string;
  fileSlug: string;
  items: EncyclopediaEntry[];
  totalCount: number;
}

const REGULAR_MAX_LEVEL = MAX_POKEMON_LEVEL; // 80
const MEGA_FUSION_MAX_LEVEL = MAX_MEGA_FUSION_LEVEL; // 85
const HYPER_MAX_LEVEL = MAX_HYPER_LEVEL; // 90

const spriteDataUrlCache = new Map<string, string | null>();

export function buildEncyclopediaCatalog(caughtSpeciesIds: string[]): {
  sections: EncyclopediaSection[];
  totalPokemonEntries: number;
  totalSpeciesCategories: number;
  areaLevelCount: number;
} {
  const caughtSet = new Set(caughtSpeciesIds);

  const toRegularEntry = (sp: PokemonSpecies): EncyclopediaEntry => {
    const area = AREAS[sp.habitatArea];
    const maxStats = computeRealPokemonStats(sp.id, REGULAR_MAX_LEVEL);
    const totalStats = maxStats.maxHp + maxStats.atk + maxStats.def + maxStats.spd;
    const caught = caughtSet.has(sp.id);
    const categoryLabel = getPokemonCategoryLabel(sp.category);
    const tierRank = sp.category === 'strong' ? 3 : sp.category === 'median' ? 2 : 1;
    return {
      id: sp.id,
      dexNumber: sp.dexNumber,
      tierRank,
      categoryLabel,
      title: sp.name,
      subtitle: `No. ${String(sp.dexNumber).padStart(3, '0')} · Maks. Lv.${REGULAR_MAX_LEVEL} · Lv. Alam ${sp.recommendedLevel}`,
      maxLevel: REGULAR_MAX_LEVEL,
      types: sp.types,
      spritePath: sp.spritePath,
      description: sp.description,
      hp: maxStats.maxHp,
      atk: maxStats.atk,
      def: maxStats.def,
      spd: maxStats.spd,
      totalStats,
      locationOrRule: area ? `Habitat: Area ${area.code} (${area.name})` : 'Habitat Alam',
      statusLabel: caught ? 'Tertangkap' : 'Belum Tertangkap',
      statusActive: caught,
      moves: sp.moves,
    };
  };

  const regularEntries = REGULAR_POKEMON_LIST.map(toRegularEntry);

  const basicList = regularEntries
    .filter((entry) => entry.categoryLabel === 'Basic')
    .sort((a, b) => a.totalStats - b.totalStats || a.title.localeCompare(b.title));

  const medianList = regularEntries
    .filter((entry) => entry.categoryLabel === 'Median')
    .sort((a, b) => a.totalStats - b.totalStats || a.title.localeCompare(b.title));

  const strongList = regularEntries
    .filter((entry) => entry.categoryLabel === 'Strong')
    .sort((a, b) => a.totalStats - b.totalStats || a.title.localeCompare(b.title));

  const megaList: EncyclopediaEntry[] = MEGA_FORM_SPECS
    .map((def, idx) => {
      const parentSp = POKEMON_SPECIES[def.baseSpeciesId];
      const overrideSp = def.overrideSpeciesId ? POKEMON_SPECIES[def.overrideSpeciesId] : undefined;
      const parentArea = AREAS[parentSp.habitatArea];
      const maxStats = computeRealPokemonStats(def.baseSpeciesId, MEGA_FUSION_MAX_LEVEL);
      const megaBoost = 1.5;
      const hp = maxStats.maxHp;
      const atk = Math.round(maxStats.atk * megaBoost);
      const defStat = Math.round(maxStats.def * megaBoost);
      const spd = maxStats.spd;
      const parentCaught = caughtSet.has(def.baseSpeciesId);

      return {
        id: def.id,
        dexNumber: 1000 + idx + 1,
        tierRank: 4,
        categoryLabel: 'Mega' as const,
        title: def.name,
        subtitle: `Maks. Lv.${MEGA_FUSION_MAX_LEVEL} · Mega dari ${parentSp.name} (Min. Lv.${MEGA_MIN_LEVEL})`,
        maxLevel: MEGA_FUSION_MAX_LEVEL,
        types: def.overrideTypes ?? (overrideSp ? overrideSp.types : parentSp.types),
        spritePath: def.spritePath,
        description: overrideSp ? overrideSp.description : def.description,
        hp,
        atk,
        def: defStat,
        spd,
        totalStats: hp + atk + defStat + spd,
        locationOrRule: `Syarat: ${parentSp.name} (${parentArea ? `Area ${parentArea.code}` : 'Alam'}) min. Lv.${MEGA_MIN_LEVEL} (+5 Lv & 1.5× ATK/DEF)`,
        statusLabel: parentCaught ? 'Induk Dimiliki' : 'Induk Belum Dimiliki',
        statusActive: parentCaught,
        moves: overrideSp ? overrideSp.moves : parentSp.moves,
      };
    })
    .sort((a, b) => a.totalStats - b.totalStats);

  const fusionList: EncyclopediaEntry[] = FUSION_FORM_LIST.map((form, idx) => {
    const ingredientNames = form.requiredSpeciesIds.map(
      (id) => POKEMON_SPECIES[id]?.name || id
    );
    const allOwned = form.requiredSpeciesIds.every((id) => caughtSet.has(id));
    const maxStats = computeRealPokemonStats(form.id, MEGA_FUSION_MAX_LEVEL);
    const hp = maxStats.maxHp;
    const atk = maxStats.atk;
    const defStat = maxStats.def;
    const spd = maxStats.spd;

    return {
      id: `fusion_${form.id}`,
      dexNumber: 2000 + idx + 1,
      tierRank: 5,
      categoryLabel: 'Fusion' as const,
      title: form.name,
      subtitle: `Maks. Lv.${MEGA_FUSION_MAX_LEVEL} · Pengali ${form.statMultiplier.toFixed(2)}× (Bahan Min. Lv.${FUSION_MIN_LEVEL})`,
      maxLevel: MEGA_FUSION_MAX_LEVEL,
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
  }).sort((a, b) => a.totalStats - b.totalStats);

  const hyperList: EncyclopediaEntry[] = HYPER_FORM_LIST.map((form, idx) => {
    const stats = computeHyperFormStats(form.id);
    const hasCompleteRecipe = form.recipes.some((recipe) =>
      recipe.every((id) => caughtSet.has(id))
    );
    const recipeText = form.recipes
      .map((recipe) => recipe.map((id) => POKEMON_SPECIES[id]?.name || id).join(' + '))
      .join(' | ');
    return {
      id: `hyper_${form.id}`,
      dexNumber: 3000 + idx + 1,
      tierRank: 6,
      categoryLabel: 'Hyper' as const,
      title: form.name,
      subtitle: `Maks. Lv.${HYPER_MAX_LEVEL} · Tahan ${form.resistanceMultiplier}× (Bahan Min. Lv.${HYPER_MIN_LEVEL})`,
      maxLevel: HYPER_MAX_LEVEL,
      types: form.types,
      spritePath: form.spritePath,
      description: form.description,
      hp: stats.maxHp,
      atk: stats.atk,
      def: stats.def,
      spd: stats.spd,
      totalStats: stats.total,
      locationOrRule: `Resep (1× Hyper Card, Min. Lv.${HYPER_MIN_LEVEL}): ${recipeText}`,
      statusLabel: hasCompleteRecipe ? 'Bahan Lengkap' : 'Bahan Belum Lengkap',
      statusActive: hasCompleteRecipe,
      moves: form.moves,
    };
  });

  const sections: EncyclopediaSection[] = [
    {
      id: 'BASIC',
      shortLabel: '1. Basic',
      title: '1. Pokémon Basic',
      note: `Maks. Lv.${REGULAR_MAX_LEVEL} · Total Stat < ${BASIC_MAX_STAT_LIMIT.toLocaleString('id-ID')}`,
      fileSlug: 'basic',
      items: basicList,
      totalCount: basicList.length,
    },
    {
      id: 'MEDIAN',
      shortLabel: '2. Median',
      title: '2. Pokémon Median',
      note: `Maks. Lv.${REGULAR_MAX_LEVEL} · Total Stat ${BASIC_MAX_STAT_LIMIT.toLocaleString('id-ID')}–${(MEDIAN_MAX_STAT_LIMIT - 1).toLocaleString('id-ID')}`,
      fileSlug: 'median',
      items: medianList,
      totalCount: medianList.length,
    },
    {
      id: 'STRONG',
      shortLabel: '3. Strong',
      title: '3. Pokémon Strong',
      note: `Maks. Lv.${REGULAR_MAX_LEVEL} · Total Stat ≥ ${MEDIAN_MAX_STAT_LIMIT.toLocaleString('id-ID')}`,
      fileSlug: 'strong',
      items: strongList,
      totalCount: strongList.length,
    },
    {
      id: 'MEGA',
      shortLabel: '4. Mega',
      title: '4. Pokémon Mega',
      note: `Maks. Lv.${MEGA_FUSION_MAX_LEVEL} · Wujud Mega & Primal (Min. Lv.${MEGA_MIN_LEVEL})`,
      fileSlug: 'mega',
      items: megaList,
      totalCount: megaList.length,
    },
    {
      id: 'FUSION',
      shortLabel: '5. Fusion',
      title: '5. Pokémon Fusion',
      note: `Maks. Lv.${MEGA_FUSION_MAX_LEVEL} · Gabungan Spesies (Min. Lv.${FUSION_MIN_LEVEL})`,
      fileSlug: 'fusion',
      items: fusionList,
      totalCount: fusionList.length,
    },
    {
      id: 'HYPER',
      shortLabel: '6. Hyper',
      title: '6. Pokémon Hyper',
      note: `Maks. Lv.${HYPER_MAX_LEVEL} · Arceus, Shadow Arceus & Shine Arceus (Bahan Min. Lv.${HYPER_MIN_LEVEL})`,
      fileSlug: 'hyper',
      items: hyperList,
      totalCount: hyperList.length,
    },
    {
      id: 'AREA_LEVEL',
      shortLabel: 'Level di area',
      title: 'Peta Level di Area',
      note: `Tampilan daftar ${REGULAR_POKEMON_LIST.length} Pokémon liar berdasarkan level area (tidak menggandakan total unik)`,
      fileSlug: 'level-di-area',
      items: (() => {
        const uniqueAreas: AreaDef[] = [];
        const seenAreaIds = new Set<string>();
        for (const area of Object.values(AREAS)) {
          if (area && typeof area === 'object' && 'id' in area && !seenAreaIds.has(area.id)) {
            seenAreaIds.add(area.id);
            uniqueAreas.push(area);
          }
        }
        const speciesMap = new Map<string, { area: AreaDef; spawn: { speciesId: string; level: number } }>();
        for (const area of uniqueAreas) {
          for (const spawn of area.spawns) {
            const existing = speciesMap.get(spawn.speciesId);
            if (!existing || existing.spawn.level < spawn.level) {
              speciesMap.set(spawn.speciesId, { area, spawn });
            }
          }
        }
        const areaLevelEntries: EncyclopediaEntry[] = [];
        for (const data of speciesMap.values()) {
          const sp = POKEMON_SPECIES[data.spawn.speciesId];
          if (!sp) continue;
          const { area, spawn } = data;
          const stats = computeRealPokemonStats(sp.id, spawn.level);
          const totalStats = stats.maxHp + stats.atk + stats.def + stats.spd;
          const caught = caughtSet.has(sp.id);
          areaLevelEntries.push({
            id: `area_lvl_${area.id}_${sp.id}_${spawn.level}`,
            dexNumber: sp.dexNumber,
            tierRank: 7,
            categoryLabel: getPokemonCategoryLabel(sp.category),
            title: `#${String(sp.dexNumber).padStart(2, '0')} ${sp.name}`,
            subtitle: `Area ${area.code} (${area.name}) · Lv.${spawn.level}`,
            maxLevel: spawn.level,
            types: sp.types,
            spritePath: sp.spritePath,
            description: sp.description,
            hp: stats.maxHp,
            atk: stats.atk,
            def: stats.def,
            spd: stats.spd,
            totalStats,
            locationOrRule: `Area ${area.code} (${area.name}) · Level ${spawn.level}`,
            statusLabel: caught ? 'Tertangkap' : 'Belum Tertangkap',
            statusActive: caught,
            moves: sp.moves,
          });
        }
        return areaLevelEntries.sort((a, b) => a.maxLevel - b.maxLevel || a.title.localeCompare(b.title));
      })(),
      totalCount: REGULAR_POKEMON_LIST.length,
    },
  ];

  // Hitung unik seluruh spesies (Reguler [Basic+Median+Strong] + Mega + Fusion + Hyper), tanpa menggandakan AREA_LEVEL
  const totalPokemonEntries =
    basicList.length +
    medianList.length +
    strongList.length +
    megaList.length +
    fusionList.length +
    hyperList.length;
  const totalSpeciesCategories = 6;
  const areaLevelSection = sections.find((sec) => sec.id === 'AREA_LEVEL');
  const areaLevelCount = areaLevelSection ? areaLevelSection.items.length : 0;

  return { sections, totalPokemonEntries, totalSpeciesCategories, areaLevelCount };
}

function matchesEncyclopediaQuery(
  sectionTitle: string,
  item: EncyclopediaEntry,
  normalizedQuery: string
): boolean {
  if (!normalizedQuery) return true;
  const movesText = item.moves.map((m) => `${m.name} ${m.type}`).join(' ');
  const haystack = `${sectionTitle} kategori ${item.categoryLabel} ${item.title} ${item.subtitle} ${item.types.join(' ')} ${item.locationOrRule} ${item.description} ${movesText}`.toLowerCase();
  return haystack.includes(normalizedQuery);
}

export function sortEncyclopediaEntries(
  items: EncyclopediaEntry[],
  sortBy: EncyclopediaSortOption
): EncyclopediaEntry[] {
  if (sortBy === 'DEFAULT') return items;
  return [...items].sort((a, b) => {
    switch (sortBy) {
      case 'TYPE_ASC': {
        const typeA = a.types[0] || '';
        const typeB = b.types[0] || '';
        const cmp1 = typeA.localeCompare(typeB, 'id');
        if (cmp1 !== 0) return cmp1;
        const secA = a.types[1] || '';
        const secB = b.types[1] || '';
        const cmp2 = secA.localeCompare(secB, 'id');
        if (cmp2 !== 0) return cmp2;
        return b.totalStats - a.totalStats || a.title.localeCompare(b.title, 'id');
      }
      case 'STAT_DESC':
        return b.totalStats - a.totalStats || a.title.localeCompare(b.title, 'id');
      case 'STAT_ASC':
        return a.totalStats - b.totalStats || a.title.localeCompare(b.title, 'id');
      case 'NAME_ASC':
        return a.title.localeCompare(b.title, 'id');
      case 'DEX_ASC':
        return a.dexNumber - b.dexNumber || a.title.localeCompare(b.title, 'id');
      case 'STATUS_CAUGHT':
        if (a.statusActive !== b.statusActive) return a.statusActive ? -1 : 1;
        return b.totalStats - a.totalStats || a.title.localeCompare(b.title, 'id');
      default:
        return 0;
    }
  });
}

export function countEntriesByPokemonType(
  sections: EncyclopediaSection[],
  activeTier: EncyclopediaTier,
  normalizedQuery: string
): Record<PokemonType, number> {
  const counts = POKEMON_TYPE_LIST.reduce((acc, t) => {
    acc[t] = 0;
    return acc;
  }, {} as Record<PokemonType, number>);

  const targetSections =
    activeTier === 'ALL'
      ? sections.filter((sec) => sec.id !== 'AREA_LEVEL')
      : sections.filter((sec) => sec.id === activeTier);

  const seen = new Set<string>();
  for (const sec of targetSections) {
    for (const item of sec.items) {
      if (seen.has(item.id)) continue;
      if (!matchesEncyclopediaQuery(sec.title, item, normalizedQuery)) continue;
      seen.add(item.id);
      for (const t of item.types) {
        if (counts[t] !== undefined) {
          counts[t] += 1;
        }
      }
    }
  }
  return counts;
}

export function filterAndSortEncyclopediaSections(
  sections: EncyclopediaSection[],
  activeTier: EncyclopediaTier,
  normalizedQuery: string,
  typeFilter: 'ALL' | PokemonType = 'ALL',
  sortBy: EncyclopediaSortOption = 'DEFAULT'
): EncyclopediaSection[] {
  const targetSections =
    activeTier === 'ALL'
      ? sections.filter((sec) => sec.id !== 'AREA_LEVEL')
      : sections.filter((sec) => sec.id === activeTier);

  const filteredSections = targetSections
    .map((sec) => {
      const items = sec.items.filter((item) => {
        if (typeFilter !== 'ALL' && !item.types.includes(typeFilter)) return false;
        return matchesEncyclopediaQuery(sec.title, item, normalizedQuery);
      });
      return {
        ...sec,
        items: sortEncyclopediaEntries(items, sortBy),
      };
    })
    .filter(
      (sec) =>
        sec.items.length > 0 ||
        (activeTier === 'HYPER' && sec.id === 'HYPER' && !normalizedQuery && typeFilter === 'ALL') ||
        (activeTier === 'ALL' && !normalizedQuery && typeFilter === 'ALL' && sec.id === 'HYPER')
    );

  // Pada sub-menu Semua Spesies Unik, ketika urutan non-default dipilih, gabungkan seluruh spesies unik menjadi satu daftar terurut
  if (activeTier === 'ALL' && sortBy !== 'DEFAULT') {
    const mergedMap = new Map<string, EncyclopediaEntry>();
    for (const sec of filteredSections) {
      for (const item of sec.items) {
        if (!mergedMap.has(item.id)) {
          mergedMap.set(item.id, item);
        }
      }
    }
    const sortedAll = sortEncyclopediaEntries(Array.from(mergedMap.values()), sortBy);
    if (sortedAll.length === 0) return [];
    const sortLabel =
      ENCYCLOPEDIA_SORT_OPTIONS.find((opt) => opt.id === sortBy)?.label || 'Terurut';
    const typeNote = typeFilter === 'ALL' ? 'Semua Tipe' : `Tipe ${typeFilter}`;
    return [
      {
        id: 'ALL',
        shortLabel: 'Semua Spesies',
        title: `Semua Spesies Unik · ${sortLabel}`,
        note: `${typeNote} · Gabungan lintas kategori`,
        fileSlug: 'semua',
        items: sortedAll,
        totalCount: sortedAll.length,
      },
    ];
  }

  return filteredSections;
}

export const TIER_PDF_LABELS: Record<EncyclopediaTier, { title: string; fileSlug: string }> = {
  ALL: { title: 'Semua Kategori (Lengkap)', fileSlug: 'semua' },
  BASIC: { title: '1. Pokémon Basic', fileSlug: 'basic' },
  MEDIAN: { title: '2. Pokémon Median', fileSlug: 'median' },
  STRONG: { title: '3. Pokémon Strong', fileSlug: 'strong' },
  MEGA: { title: '4. Pokémon Mega', fileSlug: 'mega' },
  FUSION: { title: '5. Pokémon Fusion', fileSlug: 'fusion' },
  HYPER: { title: '6. Pokémon Hyper', fileSlug: 'hyper' },
  AREA_LEVEL: { title: 'Level di area', fileSlug: 'level-di-area' },
};

async function loadSpriteAsPngDataUrl(spritePath: string): Promise<string | null> {
  if (!spritePath) return null;
  if (spriteDataUrlCache.has(spritePath)) {
    return spriteDataUrlCache.get(spritePath) ?? null;
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const size = 96;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          spriteDataUrlCache.set(spritePath, null);
          resolve(null);
          return;
        }
        ctx.fillStyle = '#EFE6D2';
        ctx.fillRect(0, 0, size, size);
        const pad = 6;
        const scale = Math.min((size - pad * 2) / img.width, (size - pad * 2) / img.height);
        const dw = img.width * scale;
        const dh = img.height * scale;
        ctx.drawImage(img, (size - dw) / 2, (size - dh) / 2, dw, dh);
        const dataUrl = canvas.toDataURL('image/png');
        spriteDataUrlCache.set(spritePath, dataUrl);
        resolve(dataUrl);
      } catch {
        spriteDataUrlCache.set(spritePath, null);
        resolve(null);
      }
    };
    img.onerror = () => {
      spriteDataUrlCache.set(spritePath, null);
      resolve(null);
    };
    img.src = spritePath;
  });
}

function sanitizePdfText(input: string): string {
  // Normalisasi karakter Unicode khusus agar aman dengan font standar Helvetica jsPDF
  return input
    .replace(/×/g, 'x')
    .replace(/≥/g, '>=')
    .replace(/≤/g, '<=')
    .replace(/·/g, '|')
    .replace(/—/g, '-');
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return [74, 55, 40];
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return [Number.isNaN(r) ? 74 : r, Number.isNaN(g) ? 55 : g, Number.isNaN(b) ? 40 : b];
}

export async function exportEncyclopediaSubMenuPdf(params: {
  tier: EncyclopediaTier;
  playerName: string;
  caughtSpeciesIds: string[];
  typeFilter?: 'ALL' | PokemonType;
  sortBy?: EncyclopediaSortOption;
  query?: string;
}): Promise<string> {
  const {
    tier,
    playerName,
    caughtSpeciesIds,
    typeFilter = 'ALL',
    sortBy = 'DEFAULT',
    query = '',
  } = params;
  const { sections } = buildEncyclopediaCatalog(caughtSpeciesIds);
  const targetSections = filterAndSortEncyclopediaSections(
    sections,
    tier,
    query.trim().toLowerCase(),
    typeFilter,
    sortBy
  );
  const meta = TIER_PDF_LABELS[tier];
  const sortMeta = ENCYCLOPEDIA_SORT_OPTIONS.find((opt) => opt.id === sortBy);

  // Preload seluruh gambar sprite untuk kategori yang akan diekspor
  const uniquePaths = Array.from(
    new Set(targetSections.flatMap((sec) => sec.items.map((item) => item.spritePath)))
  );
  const spriteMap = new Map<string, string | null>();
  await Promise.all(
    uniquePaths.map(async (path) => {
      spriteMap.set(path, await loadSpriteAsPngDataUrl(path));
    })
  );

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = 210;
  const pageHeight = 297;
  const margin = 12;
  const contentWidth = pageWidth - margin * 2; // 186mm
  const bottomLimit = pageHeight - 16;

  // Header Banner Halaman Pertama
  doc.setFillColor(74, 55, 40);
  doc.roundedRect(margin, margin, contentWidth, 22, 3, 3, 'F');
  doc.setTextColor(255, 251, 235);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(sanitizePdfText(`Ensiklopedia Pokemon - ${meta.title}`), margin + 5, margin + 9);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  const dateStr = new Date().toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
  const totalExported = targetSections.reduce((sum, s) => sum + s.items.length, 0);
  const filterPart = typeFilter === 'ALL' ? '' : ` | Tipe: ${typeFilter}`;
  const sortPart = sortBy === 'DEFAULT' || !sortMeta ? '' : ` | Urut: ${sortMeta.label}`;
  doc.text(
    sanitizePdfText(
      `Pelatih: ${playerName} | Koleksi: ${caughtSpeciesIds.length}/${REGULAR_POKEMON_LIST.length} | ${totalExported} Entri${filterPart}${sortPart} | ${dateStr}`
    ),
    margin + 5,
    margin + 16.5
  );

  let y = margin + 28;

  const ensureSpace = (neededHeight: number) => {
    if (y + neededHeight > bottomLimit) {
      doc.addPage();
      y = margin;
    }
  };

  for (const section of targetSections) {
    ensureSpace(16);

    // Header Seksi Kategori
    doc.setFillColor(239, 230, 210);
    doc.setDrawColor(217, 204, 180);
    doc.roundedRect(margin, y, contentWidth, 10, 2, 2, 'FD');
    doc.setTextColor(74, 55, 40);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text(sanitizePdfText(section.title), margin + 3.5, y + 6.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(122, 102, 82);
    const noteText = sanitizePdfText(`${section.note} | ${section.items.length} entri`);
    const noteWidth = doc.getTextWidth(noteText);
    doc.text(noteText, margin + contentWidth - 3.5 - noteWidth, y + 6.5);
    y += 13;

    if (section.items.length === 0) {
      ensureSpace(18);
      doc.setFillColor(255, 253, 248);
      doc.setDrawColor(217, 204, 180);
      doc.roundedRect(margin, y, contentWidth, 14, 2, 2, 'FD');
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(9);
      doc.setTextColor(122, 102, 82);
      const emptyNote =
        section.id === 'HYPER'
          ? `Belum ada spesies Pokemon Hyper terdaftar. Mode Hyper (Maks. Lv.${HYPER_MAX_LEVEL}) aktif via 1x pakai Hyper Card setelah Mega/Fusion (Lv.${MEGA_FUSION_MAX_LEVEL}).`
          : 'Belum ada spesies Pokemon pada kategori ini saat ini (0 entri).';
      doc.text(sanitizePdfText(emptyNote), margin + 4, y + 8.5);
      y += 18;
      continue;
    }

    for (const entry of section.items) {
      const textLeft = margin + 29;
      const textMaxW = contentWidth - 33;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.2);
      const descLines = doc.splitTextToSize(sanitizePdfText(entry.description), textMaxW);

      const movesSummary = sanitizePdfText(
        `Jurus: ${entry.moves.map((m) => `${m.name} (${m.type}, Pw.${m.power})`).join(' | ')}`
      );
      const moveLines = doc.splitTextToSize(movesSummary, textMaxW);

      const habitatText = sanitizePdfText(entry.locationOrRule);
      const habitatLines = doc.splitTextToSize(habitatText, textMaxW - 30);

      const cardHeight = Math.max(
        34,
        14 + descLines.length * 3.8 + 7 + habitatLines.length * 3.8 + moveLines.length * 3.8 + 4
      );

      ensureSpace(cardHeight + 3);

      // Bingkai Kartu Entri
      doc.setFillColor(255, 253, 248);
      doc.setDrawColor(217, 204, 180);
      doc.roundedRect(margin, y, contentWidth, cardHeight, 2.5, 2.5, 'FD');

      // Kotak Sprite Gambar
      const imgBoxX = margin + 3.5;
      const imgBoxY = y + 3.5;
      const imgBoxSize = 22;
      doc.setFillColor(239, 230, 210);
      doc.setDrawColor(217, 204, 180);
      doc.roundedRect(imgBoxX, imgBoxY, imgBoxSize, imgBoxSize, 2, 2, 'FD');

      const spriteUrl = spriteMap.get(entry.spritePath);
      if (spriteUrl) {
        doc.addImage(spriteUrl, 'PNG', imgBoxX + 1.5, imgBoxY + 1.5, imgBoxSize - 3, imgBoxSize - 3);
      } else {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.setTextColor(74, 55, 40);
        doc.text(sanitizePdfText(entry.title.slice(0, 3)), imgBoxX + 6, imgBoxY + 13);
      }

      // Judul & Status Kepemilikan
      let cy = y + 6.5;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10.5);
      doc.setTextColor(74, 55, 40);
      doc.text(sanitizePdfText(entry.title), textLeft, cy);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.2);
      if (entry.statusActive) {
        doc.setTextColor(47, 133, 90);
      } else {
        doc.setTextColor(122, 102, 82);
      }
      const statusText = sanitizePdfText(entry.statusLabel);
      doc.text(statusText, margin + contentWidth - 4 - doc.getTextWidth(statusText), cy);

      // Tipe (berwarna jelas) & Subjudul
      cy += 4.5;
      let typeCursorX = textLeft;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      entry.types.forEach((t, tIdx) => {
        const [r, g, b] = hexToRgb(getTypeBadgeColor(t));
        doc.setTextColor(r, g, b);
        const typeLabel = sanitizePdfText(t);
        doc.text(typeLabel, typeCursorX, cy);
        typeCursorX += doc.getTextWidth(typeLabel);
        if (tIdx < entry.types.length - 1) {
          doc.setTextColor(122, 102, 82);
          doc.text(' / ', typeCursorX, cy);
          typeCursorX += doc.getTextWidth(' / ');
        }
      });
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(122, 102, 82);
      const sepPrefix = ' | ';
      doc.text(sepPrefix, typeCursorX, cy);
      typeCursorX += doc.getTextWidth(sepPrefix);
      const [cr, cg, cb] = hexToRgb(getPokemonCategoryColor(entry.categoryLabel));
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(cr, cg, cb);
      const catText = sanitizePdfText(`Kategori ${entry.categoryLabel}`);
      doc.text(catText, typeCursorX, cy);
      typeCursorX += doc.getTextWidth(catText);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(122, 102, 82);
      doc.text(sanitizePdfText(` | ${entry.subtitle}`), typeCursorX, cy);

      // Deskripsi
      cy += 4.2;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.2);
      doc.setTextColor(74, 55, 40);
      doc.text(descLines, textLeft, cy);
      cy += descLines.length * 3.8 + 1.2;

      // Strip Status Dasar
      doc.setFillColor(247, 241, 227);
      doc.roundedRect(textLeft, cy, textMaxW, 5.5, 1, 1, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.8);
      doc.setTextColor(47, 133, 90);
      doc.text(`HP ${entry.hp}`, textLeft + 2.5, cy + 3.8);
      doc.setTextColor(74, 55, 40);
      doc.text(`ATK ${entry.atk}`, textLeft + 26, cy + 3.8);
      doc.text(`DEF ${entry.def}`, textLeft + 52, cy + 3.8);
      doc.text(`SPD ${entry.spd}`, textLeft + 78, cy + 3.8);
      doc.setTextColor(217, 78, 65);
      const totalLabel = `Total Lv.${entry.maxLevel}: ${entry.totalStats}`;
      doc.text(totalLabel, textLeft + textMaxW - 2.5 - doc.getTextWidth(totalLabel), cy + 3.8);
      cy += 8;

      // Habitat / Aturan
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.8);
      doc.setTextColor(122, 102, 82);
      doc.text(habitatLines, textLeft, cy);
      cy += habitatLines.length * 3.8;

      // Daftar Jurus
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.8);
      doc.setTextColor(74, 55, 40);
      doc.text(moveLines, textLeft, cy);

      y += cardHeight + 3;
    }

    y += 3;
  }

  // Penomoran Halaman Footer di Seluruh Halaman
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i += 1) {
    doc.setPage(i);
    doc.setDrawColor(217, 204, 180);
    doc.line(margin, pageHeight - 11, margin + contentWidth, pageHeight - 11);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(122, 102, 82);
    doc.text(
      sanitizePdfText(`Ensiklopedia Pokemon - ${meta.title}`),
      margin,
      pageHeight - 6.5
    );
    const pageLabel = `Halaman ${i} / ${pageCount}`;
    doc.text(pageLabel, margin + contentWidth - doc.getTextWidth(pageLabel), pageHeight - 6.5);
  }

  const filename = `ensiklopedia-pokemon-${meta.fileSlug}.pdf`;
  doc.save(filename);
  return filename;
}
