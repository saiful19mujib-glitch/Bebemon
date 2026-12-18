import React, { useEffect, useRef, useState } from 'react';
import {
  Building2,
  Compass,
  Flame,
  Map as MapIcon,
  MapPin,
  Navigation,
  Shield,
  Ship,
  Sparkles,
  Trees,
  Waves,
  X,
} from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import {
  AREAS,
  BUILDINGS,
  POKEMON_SPECIES,
  SHIP_DOCKS,
  WORLD_HEIGHT,
  WORLD_WIDTH,
  getPokemonCategoryColor,
  getPokemonCategoryLabel,
} from '../data/gameData';
import { AreaId, PokemonCategory, TrainerCharacterId } from '../types/game';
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
  biome: 'town' | 'metro' | 'rocket' | 'meadow' | 'forest' | 'volcano' | 'coast' | 'abyss' | 'underwater';
}

interface MapRouteDef {
  from: AreaId;
  to: AreaId;
  fromYRatio?: number;
  targetXRatio?: number;
  targetYRatio?: number;
  isShip?: boolean;
}

const BASE_UNIT_WIDTH = WORLD_WIDTH;
const BASE_UNIT_HEIGHT = WORLD_HEIGHT;

const TILE_UNIT_W = 128;
const TILE_UNIT_H = 72;
const GRID_GAP_X = 20;
const GRID_GAP_Y = 34;
const MAP_PAD_X = 36;
const MAP_PAD_TOP = 54;
const MAP_PAD_BOTTOM = 88;
const MAP_COLS = 8;
const MAP_ROWS = 4.4;

const MAP_VIEW_W = MAP_PAD_X * 2 + MAP_COLS * TILE_UNIT_W + (MAP_COLS - 1) * GRID_GAP_X;
const MAP_VIEW_H =
  MAP_PAD_TOP + MAP_ROWS * TILE_UNIT_H + (MAP_ROWS - 1) * GRID_GAP_Y + MAP_PAD_BOTTOM;

const MAP_NODES: MapNodeLayout[] = [
  { id: 'area_1b', shortCode: '1B', shortName: 'Metropolis', col: 3, row: 0, biome: 'metro' },
  { id: 'area_1c', shortCode: '1C', shortName: 'Kota & Bukit', col: 4, row: 0, biome: 'town' },
  { id: 'area_1d', shortCode: '1D', shortName: 'Menara & Bukit', col: 5, row: 0, biome: 'metro' },
  { id: 'area_4c', shortCode: '4C', shortName: 'Markas Rocket', col: 0, row: 1, biome: 'rocket' },
  { id: 'area_4b', shortCode: '4B', shortName: 'Jalan Barat II', col: 1, row: 1, biome: 'town' },
  { id: 'area_4a', shortCode: '4A', shortName: 'Jalan Barat I', col: 2, row: 1, biome: 'town' },
  { id: 'area_1', shortCode: '1A', shortName: 'Kota Pasar', col: 3, row: 1, biome: 'town' },
  { id: 'area_0', shortCode: '0', shortName: 'Rumah & Kebun', col: 3, row: 2, biome: 'meadow' },
  { id: 'area_2a', shortCode: '2A', shortName: 'Hutan Lebat', col: 4, row: 2, biome: 'forest' },
  { id: 'area_2b', shortCode: '2B', shortName: 'Rimba Timur', col: 5, row: 2, biome: 'forest' },
  { id: 'area_2c', shortCode: '2C', shortName: 'Lereng Volkanik', col: 6, row: 2, biome: 'volcano' },
  { id: 'area_2d', shortCode: '2D', shortName: 'Dataran Magma', col: 7, row: 2, biome: 'volcano' },
  { id: 'area_underwater', shortCode: 'BL', shortName: 'Bawah Laut', col: 1, row: 3.4, biome: 'underwater' },
  { id: 'area_3d', shortCode: '3D', shortName: 'Tanjung & Laut', col: 2, row: 3.4, biome: 'coast' },
  { id: 'area_3a', shortCode: '3A', shortName: 'Pantai Tropis', col: 3, row: 3.4, biome: 'coast' },
  { id: 'area_3b', shortCode: '3B', shortName: 'Palung Dimensi', col: 4, row: 3.4, biome: 'abyss' },
  { id: 'area_3c', shortCode: '3C', shortName: 'Pulau Menara', col: 5, row: 3.4, biome: 'coast' },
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
  { from: 'area_1c', to: 'area_1d', fromYRatio: 0.25, targetYRatio: 0.25 },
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
  { from: 'area_0', to: 'area_3a' },
  { from: 'area_3a', to: 'area_3d', targetYRatio: 0.25 },
  { from: 'area_3d', to: 'area_underwater', fromYRatio: 0.42 },
  { from: 'area_3a', to: 'area_3b' },
  { from: 'area_3b', to: 'area_3c', targetYRatio: 0.35, isShip: true },
];

const BIOME_CONFIG: Record<
  MapNodeLayout['biome'],
  { bg: string; border: string; accent: string; label: string; icon: React.FC<{ className?: string }> }
> = {
  meadow: {
    bg: 'bg-emerald-50/95',
    border: 'border-emerald-500',
    accent: 'text-emerald-700',
    label: 'Desa & Kebun',
    icon: Trees,
  },
  town: {
    bg: 'bg-amber-50/95',
    border: 'border-amber-500',
    accent: 'text-amber-800',
    label: 'Kota Pasar',
    icon: Building2,
  },
  metro: {
    bg: 'bg-sky-50/95',
    border: 'border-blue-600',
    accent: 'text-blue-900',
    label: 'Metropolis',
    icon: Building2,
  },
  rocket: {
    bg: 'bg-rose-50/95',
    border: 'border-rose-600',
    accent: 'text-rose-950',
    label: 'Markas Musuh',
    icon: Shield,
  },
  forest: {
    bg: 'bg-green-50/95',
    border: 'border-green-600',
    accent: 'text-green-900',
    label: 'Hutan Rimba',
    icon: Trees,
  },
  volcano: {
    bg: 'bg-orange-50/95',
    border: 'border-orange-600',
    accent: 'text-orange-950',
    label: 'Volkanik',
    icon: Flame,
  },
  coast: {
    bg: 'bg-cyan-50/95',
    border: 'border-cyan-600',
    accent: 'text-cyan-900',
    label: 'Pesisir Pantai',
    icon: Waves,
  },
  abyss: {
    bg: 'bg-indigo-50/95',
    border: 'border-indigo-600',
    accent: 'text-indigo-950',
    label: 'Samudera Dalam',
    icon: Waves,
  },
  underwater: {
    bg: 'bg-teal-50/95',
    border: 'border-teal-600',
    accent: 'text-teal-900',
    label: 'Dunia Bawah Laut',
    icon: Waves,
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
      className="w-4 h-4 rounded-full bg-[#FFFDF8] border border-[#D97706] shrink-0 shadow-sm"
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
  const [mapCategoryFilter, setMapCategoryFilter] = useState<'ALL' | PokemonCategory>('ALL');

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
  const selectedBiome = BIOME_CONFIG[selectedNode.biome];

  const areaBuildings = Object.values(BUILDINGS).filter((b) => b.areaId === selectedAreaId);
  const extraFacilities: Array<{ name: string; subtitle: string }> = [];
  if (selectedAreaId === 'area_0') {
    extraFacilities.push(
      {
        name: 'Kebun 25 Petak (5×5)',
        subtitle: 'Lahan bercocok tanam berry',
      },
      {
        name: 'Lahan Pertanian Sewaan (5×8)',
        subtitle: '40 petak sewaan di kiri jalan utama, atas rumah selatan',
      }
    );
  }
  if (selectedAreaId === 'area_4c') {
    extraFacilities.push({
      name: 'Stadion Markas Tim Rocket',
      subtitle: 'Arena pertempuran strategis Lv. 30–70',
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
  if (selectedAreaId === 'area_1d') {
    extraFacilities.push(
      {
        name: 'Distrik Pencakar Langit Utara (Tileset 3)',
        subtitle: 'Jalan aspal metropolitan padat dengan 23 gedung pencakar langit tinggi',
      },
      {
        name: 'Lembah Bukit Bebatuan & Hutan (Tileset 4)',
        subtitle: 'Jalur tanah perbukitan dengan bukit batu & pepohonan lebat',
      }
    );
  }
  if (selectedAreaId === 'area_3b') {
    extraFacilities.push({
      name: 'Dermaga Selatan & Kapal Penumpang',
      subtitle: 'Pelayaran ke Pulau Area 3C dengan tarif 5.000 Koin sekali jalan',
    });
  }
  if (selectedAreaId === 'area_3c') {
    extraFacilities.push(
      {
        name: 'Dermaga Barat Pulau',
        subtitle: 'Akses kapal pulang ke Area 3B dengan tarif 5.000 Koin',
      },
      {
        name: 'Gedung Pencakar Langit Pusat Pulau',
        subtitle: '1 gedung tinggi ikonik di tengah pulau tropis samudera',
      }
    );
  }
  if (selectedAreaId === 'area_3d') {
    extraFacilities.push(
      {
        name: 'Tanjung Bukit 1/4 Daratan',
        subtitle: 'Perbukitan batu terusan dari tepi barat Area 3A',
      },
      {
        name: 'Hamparan Lautan Lepas (3/4 Wilayah)',
        subtitle: 'Samudera luas membentang ke sisi barat dan selatan',
      },
      {
        name: 'Gerbang Terowongan Bawah Laut',
        subtitle: 'Akses langsung di ujung daratan menuju Dunia Bawah Laut',
      }
    );
  }
  if (selectedAreaId === 'area_underwater') {
    extraFacilities.push(
      {
        name: 'Ekspedisi Dasar Samudera',
        subtitle: 'Terumbu karang, reruntuhan kuno & kristal bioluminesen',
      },
      {
        name: 'Terowongan Kembali ke Area 3D',
        subtitle: 'Pintu kaca bertekanan di sisi barat untuk kembali ke daratan',
      }
    );
  }

  const selectedShipDock = SHIP_DOCKS[selectedAreaId];

  const caughtSet = new Set(caughtSpeciesIds);

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center bg-[#1E150C]/75 backdrop-blur-xs p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="world-map-title"
    >
      <div className="w-full max-w-7xl max-h-[94vh] flex flex-col bg-[#FDFBF7] border border-[#D9CCB4] rounded-2xl shadow-2xl overflow-hidden">
        {/* HEADER */}
        <div className="flex items-center justify-between gap-4 px-6 py-4 bg-[#F3EFE6] border-b border-[#D9CCB4] shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#2F855A] text-white flex items-center justify-center shrink-0 shadow-sm">
              <MapIcon className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2
                id="world-map-title"
                className="font-display text-lg font-bold text-[#4A3728] truncate"
              >
                Peta Geografis Dunia Pokémon
              </h2>
              <p className="text-xs text-[#7A6652] truncate">
                {MAP_NODES.length} Wilayah Terhubung · Posisi {playerName}: Area {AREAS[currentAreaId].code} ({AREAS[currentAreaId].name})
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
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] text-xs font-semibold text-[#4A3728] hover:bg-[#EFE6D2] transition-colors cursor-pointer shrink-0 shadow-xs"
          >
            <X className="w-4 h-4" />
            <span>Tutup Peta</span>
          </button>
        </div>

        {/* BODY */}
        <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden">
          {/* KANVAS PETA REALISTIS */}
          <div className="flex-1 min-w-0 flex flex-col bg-[#0F172A] border-b lg:border-b-0 lg:border-r border-[#D9CCB4] overflow-hidden relative">
            <div className="flex-1 overflow-auto p-4 sm:p-6 flex items-center justify-center">
              <div
                style={{ aspectRatio: `${MAP_VIEW_W} / ${MAP_VIEW_H}` }}
                className="relative w-full min-w-[840px] max-w-[1024px] rounded-2xl border-2 border-[#38BDF8]/40 bg-gradient-to-br from-[#0EA5E9] via-[#0284C7] to-[#1E3A8A] shadow-2xl overflow-hidden select-none ring-1 ring-white/10"
              >
                {/* Topographic water texture overlay & Grid */}
                <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none" />

                {/* SVG Landscape Topography & Islands */}
                <svg
                  viewBox={`0 0 ${MAP_VIEW_W} ${MAP_VIEW_H}`}
                  preserveAspectRatio="xMidYMid meet"
                  className="absolute inset-0 w-full h-full pointer-events-none"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id="landGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#86EFAC" />
                      <stop offset="50%" stopColor="#4ADE80" />
                      <stop offset="100%" stopColor="#22C55E" />
                    </linearGradient>
                    <linearGradient id="volcanoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#FDBA74" />
                      <stop offset="100%" stopColor="#FB923C" />
                    </linearGradient>
                    <linearGradient id="rocketGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#FCA5A5" />
                      <stop offset="100%" stopColor="#EF4444" />
                    </linearGradient>
                    <linearGradient id="abyssGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#818CF8" />
                      <stop offset="100%" stopColor="#6366F1" />
                    </linearGradient>
                    <linearGradient id="island3CGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#FDE68A" />
                      <stop offset="30%" stopColor="#86EFAC" />
                      <stop offset="100%" stopColor="#22C55E" />
                    </linearGradient>
                    <filter id="mapShadow" x="-10%" y="-10%" width="120%" height="120%">
                      <feDropShadow dx="0" dy="4" stdDeviation="6" floodColor="#000000" floodOpacity="0.35" />
                    </filter>
                  </defs>

                  {/* Kontur Daratan Utama Utara–Tengah–Timur */}
                  <path
                    d="M 478 26 Q 580 20, 720 26 T 912 46 Q 934 68, 934 120 T 920 204 Q 890 228, 790 228 H 614 Q 610 240, 614 256 H 1204 Q 1228 256, 1228 290 T 1214 366 Q 1180 376, 658 376 H 614 Q 610 390, 614 416 H 610 Q 610 468, 580 470 H 478 Q 454 470, 454 446 V 50 Q 454 26, 478 26 Z"
                    fill="url(#landGrad)"
                    stroke="#15803D"
                    strokeWidth="3"
                    filter="url(#mapShadow)"
                  />

                  {/* Semenanjung & Koridor Jalan Barat (Area 4C, 4B, 4A) */}
                  <path
                    d="M 12 134 Q 12 120, 32 120 H 464 Q 488 120, 488 144 V 238 Q 488 262, 464 262 H 32 Q 12 262, 12 248 Z"
                    fill="url(#rocketGrad)"
                    stroke="#B91C1C"
                    strokeWidth="3"
                    filter="url(#mapShadow)"
                  />

                  {/* Pulau Tenggara (Area 3B · Palung Dimensi) */}
                  <rect
                    x="608"
                    y="348"
                    width="150"
                    height="122"
                    rx="32"
                    fill="url(#abyssGrad)"
                    stroke="#4338CA"
                    strokeWidth="3"
                    filter="url(#mapShadow)"
                  />

                  {/* Pulau Terpisah Samudera (Area 3C · Pulau Menara) */}
                  <rect
                    x="764"
                    y="352"
                    width="152"
                    height="176"
                    rx="34"
                    fill="url(#island3CGrad)"
                    stroke="#F59E0B"
                    strokeWidth="3"
                    filter="url(#mapShadow)"
                  />

                  {/* Area 3D: 1/4 Tanjung Bukit (Kanan Atas) & 3/4 Lautan Lepas */}
                  <rect
                    x="322"
                    y="358"
                    width="148"
                    height="170"
                    rx="28"
                    fill="#0369A1"
                    stroke="#38BDF8"
                    strokeWidth="2.5"
                    filter="url(#mapShadow)"
                  />
                  <path
                    d="M 396 360 H 458 Q 468 360, 468 374 V 440 Q 430 446, 396 446 Q 388 400, 396 360 Z"
                    fill="url(#landGrad)"
                    stroke="#15803D"
                    strokeWidth="2"
                  />

                  {/* Scene Terpisah Dunia Bawah Laut */}
                  <rect
                    x="170"
                    y="358"
                    width="148"
                    height="100"
                    rx="26"
                    fill="#082F49"
                    stroke="#2DD4BF"
                    strokeWidth="2.5"
                    strokeDasharray="6 4"
                    filter="url(#mapShadow)"
                  />

                  {/* Area 3D: 1/4 Tanjung Bukit (Kanan Atas) & 3/4 Lautan Lepas */}
                  <rect
                    x="322"
                    y="358"
                    width="148"
                    height="170"
                    rx="28"
                    fill="#0369A1"
                    stroke="#38BDF8"
                    strokeWidth="2.5"
                    filter="url(#mapShadow)"
                  />
                  <path
                    d="M 396 360 H 458 Q 468 360, 468 374 V 440 Q 430 446, 396 446 Q 388 400, 396 360 Z"
                    fill="url(#landGrad)"
                    stroke="#15803D"
                    strokeWidth="2"
                  />

                  {/* Scene Terpisah Dunia Bawah Laut */}
                  <rect
                    x="170"
                    y="358"
                    width="148"
                    height="100"
                    rx="26"
                    fill="#082F49"
                    stroke="#2DD4BF"
                    strokeWidth="2.5"
                    strokeDasharray="6 4"
                    filter="url(#mapShadow)"
                  />

                  {/* Kawasan Luas Area 4D */}
                  <rect
                    x="92"
                    y="240"
                    width="312"
                    height="124"
                    rx="28"
                    fill="url(#landGrad)"
                    stroke="#15803D"
                    strokeWidth="3"
                    filter="url(#mapShadow)"
                  />

                  {/* Jalur Rute Antar Wilayah */}
                  {MAP_ROUTES.map(({ from, to, fromYRatio, targetXRatio, targetYRatio, isShip }) => {
                    const fromRect = NODE_RECT_BY_ID[from];
                    const toRect = NODE_RECT_BY_ID[to];
                    if (!fromRect || !toRect) return null;
                    const x1 = fromRect.cx;
                    const y1 = fromYRatio !== undefined ? fromRect.y + fromRect.h * fromYRatio : fromRect.cy;
                    const x2 =
                      targetXRatio !== undefined ? toRect.x + toRect.w * targetXRatio : toRect.cx;
                    const y2 =
                      targetYRatio !== undefined
                        ? toRect.y + toRect.h * targetYRatio
                        : targetXRatio !== undefined
                        ? toRect.y + 18
                        : toRect.cy;
                    const isConnectedToSelected = from === selectedAreaId || to === selectedAreaId;
                    const strokeColor = isShip
                      ? isConnectedToSelected
                        ? '#38BDF8'
                        : '#7DD3FC'
                      : isConnectedToSelected
                        ? '#F59E0B'
                        : '#E2E8F0';
                    return (
                      <g key={`${from}-${to}`}>
                        <line
                          x1={x1}
                          y1={y1}
                          x2={x2}
                          y2={y2}
                          stroke="#1E293B"
                          strokeWidth={isConnectedToSelected ? 6 : 4}
                          strokeLinecap="round"
                          opacity={0.45}
                        />
                        <line
                          x1={x1}
                          y1={y1}
                          x2={x2}
                          y2={y2}
                          stroke={strokeColor}
                          strokeWidth={isConnectedToSelected ? 4 : 2.5}
                          strokeDasharray={isShip ? '5 5' : '8 6'}
                          strokeLinecap="round"
                          opacity={isConnectedToSelected ? 1 : 0.85}
                        />
                      </g>
                    );
                  })}
                </svg>

                {/* Kompas Geografis Estetis */}
                <div className="absolute top-3 left-3 flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/80 backdrop-blur-md border border-white/20 text-xs font-bold text-white shadow-lg pointer-events-none">
                  <Compass className="w-4 h-4 text-amber-400 animate-spin-slow" />
                  <span>KARTOGRAFI DUNIA</span>
                </div>

                {/* Keterangan Samudera */}
                <div className="absolute bottom-3 right-4 px-3 py-1 rounded-lg bg-slate-900/60 backdrop-blur-sm border border-white/10 text-[11px] font-medium text-sky-200 pointer-events-none">
                  Samudera Nusantara &amp; Jalur Dimensi Waktu
                </div>

                {/* Simpul Wilayah Interaktif */}
                {MAP_NODES.map((node) => {
                  const isCurrent = node.id === currentAreaId;
                  const isSelected = node.id === selectedAreaId;
                  const biomeCfg = BIOME_CONFIG[node.biome];
                  const IconComp = biomeCfg.icon;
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
                      className={`absolute flex flex-col justify-between p-2 rounded-xl border-2 text-left transition-all duration-200 cursor-pointer shadow-lg group backdrop-blur-xs ${
                        biomeCfg.bg
                      } ${
                        isSelected
                          ? 'border-amber-500 ring-4 ring-amber-400/40 scale-105 z-30 shadow-2xl'
                          : `${biomeCfg.border} hover:scale-105 hover:border-amber-400 z-10`
                      }`}
                    >
                      {isCurrent && (
                        <div className="absolute -top-6 left-1/2 -translate-x-1/2 z-40 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-slate-900 border border-amber-400 text-amber-300 text-[11px] font-bold shadow-xl whitespace-nowrap animate-bounce">
                          <MiniTrainerAvatar characterId={characterId} />
                          <span>Posisi Anda</span>
                        </div>
                      )}

                      <div className="flex items-center justify-between gap-1">
                        <span className={`text-[11px] font-extrabold leading-none tabular-nums ${biomeCfg.accent}`}>
                          Area {node.shortCode}
                        </span>
                        <div className={`p-1 rounded-md bg-white/80 shadow-xs ${biomeCfg.accent}`}>
                          <IconComp className="w-3 h-3" />
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-1 mt-auto">
                        <span className="text-[10px] sm:text-xs font-bold text-slate-900 truncate leading-tight group-hover:text-amber-700 transition-colors">
                          {node.shortName}
                        </span>
                        {isCurrent && (
                          <MapPin className="w-3.5 h-3.5 text-amber-600 shrink-0 fill-amber-500 animate-pulse" />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Legenda Bawah */}
            <div className="px-6 py-3 bg-slate-900 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-300">
              <div className="flex flex-wrap items-center gap-5">
                <span className="inline-flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-amber-400 fill-amber-400" />
                  <span className="font-semibold">Posisi Pelatih Saat Ini</span>
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="w-6 border-t-2 border-dashed border-amber-400 inline-block" />
                  <span className="font-semibold">Jalur Rute Portal</span>
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="w-6 border-t-2 border-dashed border-sky-400 inline-block" />
                  <span className="font-semibold">Pelayaran Kapal (5.000 Koin)</span>
                </span>
              </div>
              <span className="text-slate-400 italic">
                Klik kartu wilayah di peta untuk memeriksa habitat Pokémon liar &amp; fasilitas
              </span>
            </div>
          </div>

          {/* PANEL DETAIL WILAYAH KANAN */}
          <aside className="w-full lg:w-[380px] shrink-0 bg-[#FFFDF8] flex flex-col max-h-[42vh] lg:max-h-none overflow-y-auto p-5 space-y-4 shadow-xl">
            {/* Header Detail */}
            <div className="pb-3.5 border-b border-[#E5D8BC]">
              <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#7A6652]">
                <span className="uppercase tracking-wider">{selectedBiome.label}</span>
                {selectedAreaId === currentAreaId && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[11px]">
                    <MapPin className="w-3.5 h-3.5" />
                    Lokasi Anda
                  </span>
                )}
              </div>
              <h3 className="font-display text-lg font-bold text-[#4A3728] mt-1.5">
                {selectedArea.name}
              </h3>
              <p className="text-xs text-[#6B5744] mt-1 leading-relaxed">
                {selectedArea.subtitle}
              </p>
            </div>

            {/* Rute Portal Terhubung */}
            <div>
              <h4 className="flex items-center gap-2 text-xs font-bold text-[#4A3728] mb-2.5">
                <Navigation className="w-4 h-4 text-[#2F855A]" />
                <span>Rute Portal Terhubung ({selectedArea.portals.length})</span>
              </h4>
              <div className="space-y-2">
                {selectedArea.portals.length === 0 && !selectedShipDock && (
                  <p className="text-xs text-[#7A6652] px-3.5 py-2.5 rounded-xl bg-[#F7F1E3]/60 border border-[#E5D8BC]">
                    Tidak ada portal darat di wilayah ini.
                  </p>
                )}
                {selectedArea.portals.map((portal) => (
                  <button
                    key={portal.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setSelectedAreaId(portal.targetArea);
                    }}
                    className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-[#F7F1E3] border border-[#D9CCB4] hover:bg-[#EFE6D2] hover:border-[#D97706]/50 text-left transition-all cursor-pointer shadow-xs group"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#4A3728] group-hover:text-amber-800 transition-colors truncate">
                        {portal.label}
                      </div>
                      <div className="text-[11px] text-[#7A6652]">
                        Arah: {portal.directionHint}
                      </div>
                    </div>
                    <span className="text-xs font-bold text-[#2F855A] whitespace-nowrap shrink-0 px-2 py-1 rounded-lg bg-white/80 border border-[#D9CCB4]">
                      Buka Peta &rarr;
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Rute Pelayaran Kapal */}
            {selectedShipDock && (
              <div>
                <h4 className="flex items-center gap-2 text-xs font-bold text-[#4A3728] mb-2.5">
                  <Ship className="w-4 h-4 text-[#0284C7]" />
                  <span>Pelayaran Kapal Penumpang</span>
                </h4>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setSelectedAreaId(selectedShipDock.toArea);
                  }}
                  className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-sky-50 border border-sky-200 hover:bg-sky-100/80 text-left transition-all cursor-pointer shadow-xs group"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#0C4A6E] truncate">
                      {selectedShipDock.label}
                    </div>
                    <div className="text-[11px] text-[#0369A1] tabular-nums">
                      Tarif: {selectedShipDock.fareCoins.toLocaleString('id-ID')} Koin sekali jalan
                    </div>
                  </div>
                  <span className="text-xs font-bold text-[#0284C7] whitespace-nowrap shrink-0 px-2 py-1 rounded-lg bg-white border border-sky-200">
                    Buka Peta &rarr;
                  </span>
                </button>
              </div>
            )}

            {/* Fasilitas & Bangunan */}
            {(areaBuildings.length > 0 || extraFacilities.length > 0) && (
              <div>
                <h4 className="flex items-center gap-2 text-xs font-bold text-[#4A3728] mb-2.5">
                  <Building2 className="w-4 h-4 text-[#D97706]" />
                  <span>Fasilitas &amp; Bangunan Utama</span>
                </h4>
                <div className="space-y-2">
                  {areaBuildings.map((b) => (
                    <div
                      key={b.id}
                      className="px-3.5 py-2.5 rounded-xl bg-[#F7F1E3]/80 border border-[#E5D8BC]"
                    >
                      <div className="text-xs font-bold text-[#4A3728]">{b.name}</div>
                      <div className="text-[11px] text-[#7A6652]">{b.subtitle}</div>
                    </div>
                  ))}
                  {extraFacilities.map((f) => (
                    <div
                      key={f.name}
                      className="px-3.5 py-2.5 rounded-xl bg-[#F7F1E3]/80 border border-[#E5D8BC]"
                    >
                      <div className="text-xs font-bold text-[#4A3728]">{f.name}</div>
                      <div className="text-[11px] text-[#7A6652]">{f.subtitle}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Daftar Pokémon Liar di Area */}
            <div>
              <h4 className="flex items-center gap-2 text-xs font-bold text-[#4A3728] mb-2">
                <Sparkles className="w-4 h-4 text-[#D97706]" />
                <span>Pokémon di Wilayah Ini ({selectedArea.spawns.length})</span>
              </h4>
              {selectedArea.spawns.length === 0 ? (
                <p className="text-xs text-[#7A6652] px-3.5 py-2.5 rounded-xl bg-[#F7F1E3]/60 border border-[#E5D8BC]">
                  {selectedAreaId === 'area_3d'
                    ? 'Belum ada Pokémon liar di wilayah ini.'
                    : selectedAreaId === 'area_1c'
                      ? 'Zona aman eksplorasi damai tanpa Pokémon liar.'
                      : 'Jalur jalan raya aman tanpa Pokémon liar.'}
                </p>
              ) : (
                <>
                  <div className="flex flex-wrap gap-1.5 mb-2.5">
                    {(
                      [
                        { id: 'ALL', label: 'Semua' },
                        { id: 'basic', label: 'Basic' },
                        { id: 'median', label: 'Median' },
                        { id: 'strong', label: 'Strong' },
                      ] as const
                    ).map((opt) => {
                      const count =
                        opt.id === 'ALL'
                          ? selectedArea.spawns.length
                          : selectedArea.spawns.filter(
                              (s) => POKEMON_SPECIES[s.speciesId]?.category === opt.id
                            ).length;
                      const active = mapCategoryFilter === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            soundEngine.playClick();
                            setMapCategoryFilter(opt.id);
                          }}
                          className={`px-2 py-1 rounded-lg border text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 tabular-nums cursor-pointer ${
                            active
                              ? 'bg-[#D94E41] border-[#D94E41] text-white'
                              : 'bg-[#F7F1E3] border-[#D9CCB4] text-[#4A3728] hover:bg-[#EFE6D2]'
                          }`}
                        >
                          {opt.label} ({count})
                        </button>
                      );
                    })}
                  </div>
                  {(() => {
                    const visibleSpawns = selectedArea.spawns.filter((spawn) => {
                      const sp = POKEMON_SPECIES[spawn.speciesId];
                      if (!sp) return false;
                      return mapCategoryFilter === 'ALL' || sp.category === mapCategoryFilter;
                    });
                    if (visibleSpawns.length === 0) {
                      return (
                        <p className="text-xs text-[#7A6652] px-3.5 py-2.5 rounded-xl bg-[#F7F1E3]/60 border border-[#E5D8BC]">
                          {mapCategoryFilter === 'ALL'
                            ? 'Tidak ada Pokémon liar di area ini.'
                            : `Tidak ada Pokémon kategori ${getPokemonCategoryLabel(mapCategoryFilter)} di area ini.`}
                        </p>
                      );
                    }
                    return (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
                        {visibleSpawns.map((spawn) => {
                          const species = POKEMON_SPECIES[spawn.speciesId];
                          if (!species) return null;
                          const isCaught = caughtSet.has(species.id);
                          const catLabel = getPokemonCategoryLabel(species.category);
                          return (
                            <div
                              key={spawn.spawnId}
                              className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#F7F1E3]/60 border border-[#E5D8BC]"
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <img
                                  src={species.spritePath}
                                  alt={species.name}
                                  referrerPolicy="no-referrer"
                                  className="w-8 h-8 object-contain shrink-0"
                                />
                                <div className="min-w-0">
                                  <div className="text-xs font-bold text-[#4A3728] truncate">
                                    {species.name}
                                  </div>
                                  <div className="text-[11px] text-[#7A6652] tabular-nums">
                                    Lv. {spawn.level} ·{' '}
                                    <span
                                      className="font-bold"
                                      style={{ color: getPokemonCategoryColor(catLabel) }}
                                    >
                                      {catLabel}
                                    </span>
                                    {isCaught ? ' · Tertangkap' : (spawn.uncatchable ? ' · Spesial' : '')}
                                  </div>
                                </div>
                              </div>
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                                  isCaught
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : 'bg-amber-100 text-amber-800'
                                }`}
                              >
                                {isCaught ? 'Dimiliki' : 'Lihat'}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    );
                  })()}
                </>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};
