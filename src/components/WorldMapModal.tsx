import React, { useEffect, useRef, useState } from 'react';
import {
  Building2,
  Compass,
  Map as MapIcon,
  MapPin,
  Navigation,
  Sparkles,
  X,
} from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { AREAS, BUILDINGS, POKEMON_SPECIES } from '../data/gameData';
import { AreaId, TrainerCharacterId } from '../types/game';
import { getCachedTrainerHead } from '../utils/imageCache';

interface WorldMapModalProps {
  currentAreaId: AreaId;
  characterId?: TrainerCharacterId;
  playerName: string;
  caughtSpeciesIds: string[];
  onClose: () => void;
}

interface MapNodeLayout {
  id: AreaId;
  shortCode: string;
  shortName: string;
  col: number;
  row: number;
  centerBetweenCols?: [number, number];
  biome: 'town' | 'metro' | 'rocket' | 'meadow' | 'forest' | 'volcano' | 'coast' | 'abyss';
}

interface MapRouteDef {
  from: AreaId;
  to: AreaId;
  targetXRatio?: number;
  targetYRatio?: number;
}

const BASE_UNIT_WIDTH = AREAS.area_0.width || 2400;
const BASE_UNIT_HEIGHT = AREAS.area_0.height || 1350;

// Setiap blok 1x1 memiliki rasio tepat 16:9 (128 x 72) dan Area 4D memiliki rasio 32:9 (256 x 72)
const TILE_UNIT_W = 128;
const TILE_UNIT_H = 72;
const GRID_GAP_X = 20;
const GRID_GAP_Y = 34;
const MAP_PAD_X = 36;
const MAP_PAD_TOP = 54;
const MAP_PAD_BOTTOM = 42;
const MAP_COLS = 8;
const MAP_ROWS = 4;

const MAP_VIEW_W = MAP_PAD_X * 2 + MAP_COLS * TILE_UNIT_W + (MAP_COLS - 1) * GRID_GAP_X;
const MAP_VIEW_H =
  MAP_PAD_TOP + MAP_ROWS * TILE_UNIT_H + (MAP_ROWS - 1) * GRID_GAP_Y + MAP_PAD_BOTTOM;

const MAP_NODES: MapNodeLayout[] = [
  { id: 'area_1b', shortCode: '1B', shortName: 'Metropolis', col: 3, row: 0, biome: 'metro' },
  { id: 'area_1c', shortCode: '1C', shortName: 'Kota & Bukit', col: 4, row: 0, biome: 'town' },
  { id: 'area_4c', shortCode: '4C', shortName: 'Markas Rocket', col: 0, row: 1, biome: 'rocket' },
  { id: 'area_4b', shortCode: '4B', shortName: 'Jalan Barat II', col: 1, row: 1, biome: 'town' },
  { id: 'area_4a', shortCode: '4A', shortName: 'Jalan Barat I', col: 2, row: 1, biome: 'town' },
  { id: 'area_1', shortCode: '1A', shortName: 'Kota Pasar', col: 3, row: 1, biome: 'town' },
  { id: 'area_0', shortCode: '0', shortName: 'Rumah & Kebun', col: 3, row: 2, biome: 'meadow' },
  { id: 'area_2a', shortCode: '2A', shortName: 'Hutan Lebat', col: 4, row: 2, biome: 'forest' },
  { id: 'area_2b', shortCode: '2B', shortName: 'Rimba Timur', col: 5, row: 2, biome: 'forest' },
  { id: 'area_2c', shortCode: '2C', shortName: 'Lereng Volkanik', col: 6, row: 2, biome: 'volcano' },
  { id: 'area_2d', shortCode: '2D', shortName: 'Dataran Magma', col: 7, row: 2, biome: 'volcano' },
  { id: 'area_3', shortCode: '3', shortName: 'Pantai Tropis', col: 3, row: 3, biome: 'coast' },
  { id: 'area_3b', shortCode: '3B', shortName: 'Palung Dimensi', col: 4, row: 3, biome: 'abyss' },
  {
    id: 'area_4d',
    shortCode: '4D',
    shortName: 'Kawasan Aspal Luas',
    col: 0,
    row: 2,
    centerBetweenCols: [0, 2],
    biome: 'town',
  },
];

interface NodeRect {
  x: number;
  y: number;
  w: number;
  h: number;
  cx: number;
  cy: number;
}

const getNodeRect = (node: MapNodeLayout): NodeRect => {
  const areaDef = AREAS[node.id];
  const scaleW = (areaDef?.width || BASE_UNIT_WIDTH) / BASE_UNIT_WIDTH;
  const scaleH = (areaDef?.height || BASE_UNIT_HEIGHT) / BASE_UNIT_HEIGHT;
  const w = TILE_UNIT_W * scaleW;
  const h = TILE_UNIT_H * scaleH;
  let x = MAP_PAD_X + node.col * (TILE_UNIT_W + GRID_GAP_X);
  if (node.centerBetweenCols) {
    const [startCol, endCol] = node.centerBetweenCols;
    const spanLeft = MAP_PAD_X + startCol * (TILE_UNIT_W + GRID_GAP_X);
    const spanRight = MAP_PAD_X + endCol * (TILE_UNIT_W + GRID_GAP_X) + TILE_UNIT_W;
    x = (spanLeft + spanRight - w) / 2;
  }
  const y = MAP_PAD_TOP + node.row * (TILE_UNIT_H + GRID_GAP_Y);
  return { x, y, w, h, cx: x + w / 2, cy: y + h / 2 };
};

const NODE_RECT_BY_ID: Record<AreaId, NodeRect> = MAP_NODES.reduce(
  (acc, node) => {
    acc[node.id] = getNodeRect(node);
    return acc;
  },
  {} as Record<AreaId, NodeRect>
);

const AREA_4D_WIDTH = AREAS.area_4d?.width || BASE_UNIT_WIDTH * 2;

const MAP_ROUTES: MapRouteDef[] = [
  { from: 'area_1b', to: 'area_1' },
  { from: 'area_1b', to: 'area_1c', targetYRatio: 0.25 },
  { from: 'area_4c', to: 'area_4b' },
  { from: 'area_4b', to: 'area_4a' },
  { from: 'area_4a', to: 'area_1' },
  { from: 'area_4c', to: 'area_4d', targetXRatio: 222 / AREA_4D_WIDTH },
  { from: 'area_4b', to: 'area_4d', targetXRatio: 2400 / AREA_4D_WIDTH },
  { from: 'area_4a', to: 'area_4d', targetXRatio: 4278 / AREA_4D_WIDTH },
  { from: 'area_1', to: 'area_0' },
  { from: 'area_0', to: 'area_2a' },
  { from: 'area_2a', to: 'area_2b' },
  { from: 'area_2b', to: 'area_2c' },
  { from: 'area_2c', to: 'area_2d' },
  { from: 'area_0', to: 'area_3' },
  { from: 'area_3', to: 'area_3b' },
];

const BIOME_COLORS: Record<
  MapNodeLayout['biome'],
  { bg: string; border: string; accent: string; label: string }
> = {
  meadow: {
    bg: 'bg-[#ECFDF5]',
    border: 'border-[#16A34A]',
    accent: 'text-[#166534]',
    label: 'Desa & Kebun',
  },
  town: {
    bg: 'bg-[#FFFBEB]',
    border: 'border-[#D97706]',
    accent: 'text-[#92400E]',
    label: 'Kota Pasar',
  },
  metro: {
    bg: 'bg-[#EFF6FF]',
    border: 'border-[#2563EB]',
    accent: 'text-[#1E40AF]',
    label: 'Kota Besar',
  },
  rocket: {
    bg: 'bg-[#FEF2F2]',
    border: 'border-[#DC2626]',
    accent: 'text-[#991B1B]',
    label: 'Markas Musuh',
  },
  forest: {
    bg: 'bg-[#F0FDF4]',
    border: 'border-[#15803D]',
    accent: 'text-[#14532D]',
    label: 'Hutan Rimba',
  },
  volcano: {
    bg: 'bg-[#FFF7ED]',
    border: 'border-[#EA580C]',
    accent: 'text-[#9A3412]',
    label: 'Volkanik',
  },
  coast: {
    bg: 'bg-[#ECFEFF]',
    border: 'border-[#0891B2]',
    accent: 'text-[#155E75]',
    label: 'Pesisir Pantai',
  },
  abyss: {
    bg: 'bg-[#EEF2FF]',
    border: 'border-[#4338CA]',
    accent: 'text-[#312E81]',
    label: 'Samudera Dalam',
  },
};

const MiniTrainerAvatar: React.FC<{ characterId: TrainerCharacterId }> = ({ characterId }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    let animId = 0;
    const render = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const head = getCachedTrainerHead(characterId);
      if (head && head.width > 0 && head.height > 0) {
        canvas.width = 24;
        canvas.height = 24;
        ctx.clearRect(0, 0, 24, 24);
        const scale = Math.max(24 / head.width, 24 / head.height);
        const dw = head.width * scale;
        const dh = head.height * scale;
        ctx.drawImage(head, (24 - dw) / 2, (24 - dh) / 2, dw, dh);
      } else {
        animId = requestAnimationFrame(render);
      }
    };
    render();
    return () => cancelAnimationFrame(animId);
  }, [characterId]);

  return (
    <canvas
      ref={canvasRef}
      width={24}
      height={24}
      className="w-4 h-4 rounded-full bg-[#FFFDF8] border border-[#D97706] shrink-0"
    />
  );
};

export const WorldMapModal: React.FC<WorldMapModalProps> = ({
  currentAreaId,
  characterId = 'ash',
  playerName,
  caughtSpeciesIds,
  onClose,
}) => {
  const [selectedAreaId, setSelectedAreaId] = useState<AreaId>(currentAreaId);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        soundEngine.playClick();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const selectedArea = AREAS[selectedAreaId];
  const selectedNode = MAP_NODES.find((n) => n.id === selectedAreaId) || MAP_NODES[0];
  const selectedBiome = BIOME_COLORS[selectedNode.biome];

  const areaBuildings = Object.values(BUILDINGS).filter((b) => b.areaId === selectedAreaId);
  const extraFacilities: Array<{ name: string; subtitle: string }> = [];
  if (selectedAreaId === 'area_0') {
    extraFacilities.push({
      name: 'Kebun 40 Petak (8×5)',
      subtitle: 'Lahan bercocok tanam berry',
    });
  }
  if (selectedAreaId === 'area_4c') {
    extraFacilities.push({
      name: 'Stadion Markas Tim Rocket',
      subtitle: 'Arena pertempuran strategis lv. 60–70',
    });
  }
  if (selectedAreaId === 'area_4d') {
    extraFacilities.push({
      name: 'Jaringan Jalan Aspal Luas',
      subtitle: 'Jalan aspal berpaving kiri-kanan, rumput liar & bebatuan kota',
    });
  }
  if (selectedAreaId === 'area_1c') {
    extraFacilities.push(
      {
        name: 'Distrik Kota Utara (Tileset 3)',
        subtitle: 'Jaringan jalan aspal & 9 bangunan perkotaan di separuh atas',
      },
      {
        name: 'Lembah Bukit Bebatuan & Hutan (Tileset 4)',
        subtitle: 'Jalan tanah perbukitan dengan banyak bukit batu & pepohonan lebat',
      }
    );
  }

  const caughtSet = new Set(caughtSpeciesIds);

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center bg-[#2B2118]/60 p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="world-map-title"
    >
      <div className="w-full max-w-7xl max-h-[92vh] flex flex-col bg-[#F7F1E3] border border-[#D9CCB4] rounded-2xl shadow-2xl overflow-hidden">
        {/* HEADER */}
        <div className="flex items-center justify-between gap-4 px-5 py-3.5 bg-[#EFE6D2] border-b border-[#D9CCB4] shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <MapIcon className="w-5 h-5 text-[#2F855A] shrink-0" />
            <div className="min-w-0">
              <h2
                id="world-map-title"
                className="font-display text-lg font-bold text-[#4A3728] truncate"
              >
                Peta Dunia Wilayah
              </h2>
              <p className="text-xs text-[#7A6652] truncate">
                14 Area Terhubung · Posisi {playerName}: Area {AREAS[currentAreaId].code} ({AREAS[currentAreaId].name})
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onClose();
            }}
            aria-label="Tutup Peta"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F7F1E3] border border-[#D9CCB4] text-xs font-semibold text-[#4A3728] hover:bg-[#E5D8BC] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
            <span className="hidden sm:inline">Tutup</span>
          </button>
        </div>

        {/* BODY: KIRI PETA 1 SCENE + KANAN DETAIL AREA */}
        <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden">
          {/* KANVAS PETA WILAYAH */}
          <div className="flex-1 min-w-0 flex flex-col bg-[#DBEAFE] border-b lg:border-b-0 lg:border-r border-[#D9CCB4] overflow-hidden">
            <div className="flex-1 overflow-auto p-3 sm:p-4 flex">
              <div
                style={{ aspectRatio: `${MAP_VIEW_W} / ${MAP_VIEW_H}` }}
                className="relative m-auto w-full min-w-[840px] max-w-[960px] rounded-xl border border-[#93C5FD] bg-gradient-to-b from-[#E0F2FE] via-[#DBEAFE] to-[#BFDBFE] shadow-inner overflow-hidden select-none"
              >
                {/* Lapisan Pulau & Garis Rute SVG */}
                <svg
                  viewBox={`0 0 ${MAP_VIEW_W} ${MAP_VIEW_H}`}
                  preserveAspectRatio="xMidYMid meet"
                  className="absolute inset-0 w-full h-full pointer-events-none"
                  aria-hidden="true"
                >
                  {/* Daratan Utama Utara–Tengah–Timur (1B, 1C, 1A, 0, 2A–2D, 3) */}
                  <path
                    d="M 488 36 L 750 36 Q 774 36, 774 60 L 774 194 Q 774 218, 750 218 L 648 218 Q 624 218, 624 233 Q 624 248, 648 248 L 1194 248 Q 1218 248, 1218 272 L 1218 332 Q 1218 356, 1194 356 L 648 356 Q 624 356, 624 378 L 624 436 Q 624 460, 600 460 L 488 460 Q 464 460, 464 436 L 464 60 Q 464 36, 488 36 Z"
                    fill="#D9ECC7"
                    stroke="#A3C585"
                    strokeWidth="2.5"
                  />
                  {/* Semenanjung & Koridor Jalan Barat (Area 4C, 4B, 4A) */}
                  <rect
                    x="18"
                    y="144"
                    width="454"
                    height="104"
                    rx="24"
                    fill="#E5D5C5"
                    stroke="#C2A892"
                    strokeWidth="2.5"
                  />
                  {/* Pulau Tenggara (Area 3B · Palung Dimensi) */}
                  <rect
                    x="618"
                    y="358"
                    width="154"
                    height="102"
                    rx="24"
                    fill="#C7D2FE"
                    stroke="#818CF8"
                    strokeWidth="2.5"
                  />
                  {/* Kawasan Luas Area 4D (2x lebar x 1x tinggi, rata tengah di bawah 4C–4B–4A) */}
                  <rect
                    x="102"
                    y="250"
                    width="292"
                    height="104"
                    rx="22"
                    fill="#D9ECC7"
                    stroke="#A3C585"
                    strokeWidth="2.5"
                  />

                  {/* Garis Rute Penghubung Antar Area */}
                  {MAP_ROUTES.map(({ from, to, targetXRatio, targetYRatio }) => {
                    const fromRect = NODE_RECT_BY_ID[from];
                    const toRect = NODE_RECT_BY_ID[to];
                    if (!fromRect || !toRect) return null;
                    const x1 = fromRect.cx;
                    const y1 = fromRect.cy;
                    const x2 =
                      targetXRatio !== undefined ? toRect.x + toRect.w * targetXRatio : toRect.cx;
                    const y2 =
                      targetYRatio !== undefined
                        ? toRect.y + toRect.h * targetYRatio
                        : targetXRatio !== undefined
                        ? toRect.y + 18
                        : toRect.cy;
                    const isConnectedToSelected = from === selectedAreaId || to === selectedAreaId;
                    return (
                      <line
                        key={`${from}-${to}`}
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke={isConnectedToSelected ? '#D97706' : '#78624C'}
                        strokeWidth={isConnectedToSelected ? 5 : 3.5}
                        strokeDasharray="9 6"
                        strokeLinecap="round"
                        opacity={isConnectedToSelected ? 0.95 : 0.65}
                      />
                    );
                  })}
                </svg>

                {/* Kompas Penunjuk Arah */}
                <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#F7F1E3]/90 border border-[#D9CCB4] text-xs font-semibold text-[#4A3728] pointer-events-none">
                  <Compass className="w-3.5 h-3.5 text-[#D97706]" />
                  <span>U ↑ · S ↓ · B ← · T →</span>
                </div>

                {/* Label Samudera Halus */}
                <div className="absolute bottom-3 right-4 text-xs font-medium text-[#1E3A8A]/70 pointer-events-none">
                  Samudera Selatan &amp; Kepulauan Nusantara Pokémon
                </div>

                {/* Simpul Area Interaktif (Skala 16:9 & 32:9 Presisi) */}
                {MAP_NODES.map((node) => {
                  const isCurrent = node.id === currentAreaId;
                  const isSelected = node.id === selectedAreaId;
                  const style = BIOME_COLORS[node.biome];
                  const areaData = AREAS[node.id];
                  const rect = NODE_RECT_BY_ID[node.id];

                  return (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setSelectedAreaId(node.id);
                      }}
                      style={{
                        left: `${(rect.x / MAP_VIEW_W) * 100}%`,
                        top: `${(rect.y / MAP_VIEW_H) * 100}%`,
                        width: `${(rect.w / MAP_VIEW_W) * 100}%`,
                        height: `${(rect.h / MAP_VIEW_H) * 100}%`,
                      }}
                      aria-label={`Pilih ${areaData.name}`}
                      aria-pressed={isSelected}
                      className={`absolute flex flex-col justify-center px-2 py-1 rounded-xl border-2 text-left transition-transform duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706] ${
                        style.bg
                      } ${
                        isSelected
                          ? 'border-[#D97706] ring-2 ring-[#F59E0B]/50 scale-105 shadow-lg z-20'
                          : `${style.border} hover:scale-105 shadow-md z-10`
                      }`}
                    >
                      {isCurrent && (
                        <div className="pointer-events-none absolute -top-5 left-1/2 -translate-x-1/2 z-30 inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-[#4A3728] text-[#FFFBEB] text-[10px] font-bold shadow whitespace-nowrap">
                          <MiniTrainerAvatar characterId={characterId} />
                          <span>Anda di Sini</span>
                        </div>
                      )}

                      <div className="flex items-center justify-between gap-1">
                        <span className={`text-[11px] font-bold leading-none tabular-nums ${style.accent}`}>
                          Area {node.shortCode}
                        </span>
                        {isCurrent && (
                          <MapPin className="w-3 h-3 text-[#D97706] shrink-0" />
                        )}
                      </div>
                      <div className="text-[10px] font-semibold text-[#4A3728] truncate leading-tight mt-0.5">
                        {node.shortName}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Legenda Peta Bawah */}
            <div className="px-4 py-2.5 bg-[#EFE6D2] border-t border-[#D9CCB4] flex flex-wrap items-center justify-between gap-3 text-xs text-[#5C4633]">
              <div className="flex flex-wrap items-center gap-4">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#D97706]" />
                  <span>Lokasi Pemain Saat Ini</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-5 border-t-2 border-dashed border-[#78624C] inline-block" />
                  <span>Jalur Portal Antar Area</span>
                </span>
              </div>
              <span className="text-[#7A6652]">
                Klik area mana saja untuk melihat rute &amp; Pokémon liar
              </span>
            </div>
          </div>

          {/* PANEL INFORMASI AREA TERPILIH */}
          <aside className="w-full lg:w-[340px] shrink-0 bg-[#FFFDF8] flex flex-col max-h-[38vh] lg:max-h-none overflow-y-auto p-4 space-y-4">
            {/* Header Info Wilayah */}
            <div className="pb-3 border-b border-[#E5D8BC]">
              <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#7A6652]">
                <span>{selectedBiome.label}</span>
                {selectedAreaId === currentAreaId && (
                  <span className="inline-flex items-center gap-1 font-bold text-[#2F855A]">
                    <MapPin className="w-3.5 h-3.5" />
                    Lokasi Anda
                  </span>
                )}
              </div>
              <h3 className="font-display text-base font-bold text-[#4A3728] mt-1">
                {selectedArea.name}
              </h3>
              <p className="text-xs text-[#6B5744] mt-1 leading-relaxed">
                {selectedArea.subtitle}
              </p>
            </div>

            {/* Rute Portal Terhubung */}
            <div>
              <h4 className="flex items-center gap-1.5 text-xs font-bold text-[#4A3728] mb-2">
                <Navigation className="w-3.5 h-3.5 text-[#2F855A]" />
                <span>Rute Portal Terhubung ({selectedArea.portals.length})</span>
              </h4>
              <div className="space-y-1.5">
                {selectedArea.portals.map((portal) => (
                  <button
                    key={portal.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setSelectedAreaId(portal.targetArea);
                    }}
                    className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#F7F1E3] border border-[#D9CCB4] hover:bg-[#EFE6D2] text-left transition-colors cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[#4A3728] truncate">
                        {portal.label}
                      </div>
                      <div className="text-[11px] text-[#7A6652]">
                        Arah Portal: {portal.directionHint}
                      </div>
                    </div>
                    <span className="text-[11px] font-semibold text-[#2F855A] whitespace-nowrap shrink-0">
                      Lihat
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Fasilitas & Bangunan */}
            {(areaBuildings.length > 0 || extraFacilities.length > 0) && (
              <div>
                <h4 className="flex items-center gap-1.5 text-xs font-bold text-[#4A3728] mb-2">
                  <Building2 className="w-3.5 h-3.5 text-[#D97706]" />
                  <span>Fasilitas Wilayah</span>
                </h4>
                <div className="space-y-1.5">
                  {areaBuildings.map((b) => (
                    <div
                      key={b.id}
                      className="px-3 py-2 rounded-lg bg-[#F7F1E3]/70 border border-[#E5D8BC]"
                    >
                      <div className="text-xs font-semibold text-[#4A3728]">{b.name}</div>
                      <div className="text-[11px] text-[#7A6652]">{b.subtitle}</div>
                    </div>
                  ))}
                  {extraFacilities.map((f) => (
                    <div
                      key={f.name}
                      className="px-3 py-2 rounded-lg bg-[#F7F1E3]/70 border border-[#E5D8BC]"
                    >
                      <div className="text-xs font-semibold text-[#4A3728]">{f.name}</div>
                      <div className="text-[11px] text-[#7A6652]">{f.subtitle}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Daftar Pokémon Liar di Area */}
            <div>
              <h4 className="flex items-center gap-1.5 text-xs font-bold text-[#4A3728] mb-2">
                <Sparkles className="w-3.5 h-3.5 text-[#D97706]" />
                <span>Pokémon di Area ({selectedArea.spawns.length})</span>
              </h4>
              {selectedArea.spawns.length === 0 ? (
                <p className="text-xs text-[#7A6652] px-3 py-2 rounded-lg bg-[#F7F1E3]/60 border border-[#E5D8BC]">
                  {selectedAreaId === 'area_1c'
                    ? 'Zona aman eksplorasi tanpa Pokémon liar.'
                    : 'Jalur jalan raya aman tanpa Pokémon liar.'}
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-1.5">
                  {selectedArea.spawns.map((spawn) => {
                    const species = POKEMON_SPECIES[spawn.speciesId];
                    if (!species) return null;
                    const isCaught = caughtSet.has(species.id);
                    return (
                      <div
                        key={spawn.spawnId}
                        className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-[#F7F1E3]/60 border border-[#E5D8BC]"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <img
                            src={species.spritePath}
                            alt={species.name}
                            referrerPolicy="no-referrer"
                            className="w-7 h-7 object-contain shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-[#4A3728] truncate">
                              {species.name}
                            </div>
                            <div className="text-[11px] text-[#7A6652] tabular-nums">
                              Lv. {spawn.level}
                              {spawn.uncatchable ? ' · Bos' : isCaught ? ' · Tertangkap' : ''}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};
