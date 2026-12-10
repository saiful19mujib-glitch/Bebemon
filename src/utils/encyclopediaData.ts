import { jsPDF } from 'jspdf';
import {
  AREAS,
  BERRY_MAP,
  FUSION_FORM_LIST,
  FUSION_MIN_LEVEL,
  HYPER_BERRY_ID,
  MAX_HYPER_LEVEL,
  MAX_MEGA_FUSION_LEVEL,
  MAX_POKEMON_LEVEL,
  MEGA_MIN_LEVEL,
  POKEMON_SPECIES,
  REGULAR_POKEMON_LIST,
  computeRealPokemonStats,
} from '../data/gameData';
import { AreaDef, MoveDef, PokemonSpecies, PokemonType } from '../types/game';

export type EncyclopediaTier = 'ALL' | 'NORMAL' | 'STRONG' | 'MEGA' | 'FUSION' | 'HYPER' | 'AREA_LEVEL';
type EncyclopediaSubMenuId = Exclude<EncyclopediaTier, 'ALL'>;

export interface EncyclopediaEntry {
  id: string;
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
  id: EncyclopediaSubMenuId;
  shortLabel: string;
  title: string;
  note: string;
  fileSlug: string;
  items: EncyclopediaEntry[];
  totalCount: number;
}

const NORMAL_STRONG_MAX_LEVEL = MAX_POKEMON_LEVEL; // 80
const MEGA_FUSION_MAX_LEVEL = MAX_MEGA_FUSION_LEVEL; // 85
const HYPER_MAX_LEVEL = MAX_HYPER_LEVEL; // 90
const STRONG_LV80_STAT_THRESHOLD = 1030;
const HYPER_POKEMON_ENTRIES: EncyclopediaEntry[] = [];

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
    const maxStats = computeRealPokemonStats(sp.id, NORMAL_STRONG_MAX_LEVEL);
    const totalStats = maxStats.maxHp + maxStats.atk + maxStats.def + maxStats.spd;
    const caught = caughtSet.has(sp.id);
    return {
      id: sp.id,
      title: `#${String(sp.dexNumber).padStart(2, '0')} ${sp.name}`,
      subtitle: `Maks. Lv.${NORMAL_STRONG_MAX_LEVEL} · Lv. Alam ${sp.recommendedLevel} · Tangkap ${Math.round(sp.catchRate * 100)}%`,
      maxLevel: NORMAL_STRONG_MAX_LEVEL,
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

  const normalList = regularEntries
    .filter((entry) => entry.totalStats < STRONG_LV80_STAT_THRESHOLD)
    .sort((a, b) => a.totalStats - b.totalStats || a.title.localeCompare(b.title));

  const strongList = regularEntries
    .filter((entry) => entry.totalStats >= STRONG_LV80_STAT_THRESHOLD)
    .sort((a, b) => a.totalStats - b.totalStats || a.title.localeCompare(b.title));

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

  const megaList: EncyclopediaEntry[] = megaDefs
    .map((def) => {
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
        title: def.name,
        subtitle: `Maks. Lv.${MEGA_FUSION_MAX_LEVEL} · Mega dari ${parentSp.name} (Min. Lv.${MEGA_MIN_LEVEL})`,
        maxLevel: MEGA_FUSION_MAX_LEVEL,
        types: overrideSp ? overrideSp.types : parentSp.types,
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

  const fusionList: EncyclopediaEntry[] = FUSION_FORM_LIST.map((form) => {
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

  const sections: EncyclopediaSection[] = [
    {
      id: 'NORMAL',
      shortLabel: '1. Normal',
      title: '1. Pokémon Normal',
      note: `Maks. Lv.${NORMAL_STRONG_MAX_LEVEL} · Total Stat < ${STRONG_LV80_STAT_THRESHOLD.toLocaleString('id-ID')}`,
      fileSlug: 'normal',
      items: normalList,
      totalCount: normalList.length,
    },
    {
      id: 'STRONG',
      shortLabel: '2. Kuat',
      title: '2. Pokémon Kuat',
      note: `Maks. Lv.${NORMAL_STRONG_MAX_LEVEL} · Total Stat ≥ ${STRONG_LV80_STAT_THRESHOLD.toLocaleString('id-ID')}`,
      fileSlug: 'kuat',
      items: strongList,
      totalCount: strongList.length,
    },
    {
      id: 'MEGA',
      shortLabel: '3. Mega',
      title: '3. Pokémon Mega',
      note: `Maks. Lv.${MEGA_FUSION_MAX_LEVEL} · Wujud Mega & Primal (Min. Lv.${MEGA_MIN_LEVEL})`,
      fileSlug: 'mega',
      items: megaList,
      totalCount: megaList.length,
    },
    {
      id: 'FUSION',
      shortLabel: '4. Fusion',
      title: '4. Pokémon Fusion',
      note: `Maks. Lv.${MEGA_FUSION_MAX_LEVEL} · Gabungan Spesies (Min. Lv.${FUSION_MIN_LEVEL})`,
      fileSlug: 'fusion',
      items: fusionList,
      totalCount: fusionList.length,
    },
    {
      id: 'HYPER',
      shortLabel: '5. Hyper',
      title: '5. Pokémon Hyper',
      note: `Maks. Lv.${HYPER_MAX_LEVEL} · Daftar masih dikosongkan`,
      fileSlug: 'hyper',
      items: HYPER_POKEMON_ENTRIES,
      totalCount: HYPER_POKEMON_ENTRIES.length,
    },
    {
      id: 'AREA_LEVEL',
      shortLabel: 'Level di area',
      title: 'Peta Level di Area',
      note: 'Tampilan daftar 55 Pokémon liar berdasarkan level area (tidak menggandakan total unik)',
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

  // Hitung unik 65 spesies (55 Reguler [Normal+Kuat] + 5 Mega + 5 Fusion + Hyper), tanpa menggandakan AREA_LEVEL
  const totalPokemonEntries =
    normalList.length +
    strongList.length +
    megaList.length +
    fusionList.length +
    HYPER_POKEMON_ENTRIES.length;
  const totalSpeciesCategories = 5;
  const areaLevelSection = sections.find((sec) => sec.id === 'AREA_LEVEL');
  const areaLevelCount = areaLevelSection ? areaLevelSection.items.length : 0;

  return { sections, totalPokemonEntries, totalSpeciesCategories, areaLevelCount };
}

export const TIER_PDF_LABELS: Record<EncyclopediaTier, { title: string; fileSlug: string }> = {
  ALL: { title: 'Semua Kategori (Lengkap)', fileSlug: 'semua' },
  NORMAL: { title: '1. Pokémon Normal', fileSlug: 'normal' },
  STRONG: { title: '2. Pokémon Kuat', fileSlug: 'kuat' },
  MEGA: { title: '3. Pokémon Mega', fileSlug: 'mega' },
  FUSION: { title: '4. Pokémon Fusion', fileSlug: 'fusion' },
  HYPER: { title: '5. Pokémon Hyper', fileSlug: 'hyper' },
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

export async function exportEncyclopediaSubMenuPdf(params: {
  tier: EncyclopediaTier;
  playerName: string;
  caughtSpeciesIds: string[];
}): Promise<string> {
  const { tier, playerName, caughtSpeciesIds } = params;
  const { sections, totalPokemonEntries } = buildEncyclopediaCatalog(caughtSpeciesIds);
  const targetSections =
    tier === 'ALL'
      ? sections.filter((section) => section.id !== 'AREA_LEVEL')
      : sections.filter((section) => section.id === tier);
  const meta = TIER_PDF_LABELS[tier];
  const hyperBerryName = BERRY_MAP[HYPER_BERRY_ID]?.name || 'Cyanmax Berry';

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
  doc.setFontSize(9);
  const dateStr = new Date().toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
  const countSummary =
    tier === 'ALL'
      ? `${totalPokemonEntries} Spesies Unik`
      : `${targetSections.reduce((sum, s) => sum + s.items.length, 0)} Entri`;
  doc.text(
    sanitizePdfText(
      `Pelatih: ${playerName} | Koleksi: ${caughtSpeciesIds.length}/${REGULAR_POKEMON_LIST.length} Spesies | ${countSummary} | ${dateStr}`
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
          ? `Belum ada spesies Pokemon Hyper terdaftar. Mode Hyper (Maks. Lv.${HYPER_MAX_LEVEL}) aktif via 1x ${hyperBerryName} setelah Mega/Fusion (Lv.${MEGA_FUSION_MAX_LEVEL}).`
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

      // Tipe & Subjudul
      cy += 4.5;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(122, 102, 82);
      doc.text(
        sanitizePdfText(`${entry.types.join(' / ')} | ${entry.subtitle}`),
        textLeft,
        cy
      );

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
