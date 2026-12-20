import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Anchor,
  Building2,
  Cherry,
  Compass,
  Crosshair,
  Dumbbell,
  Flame,
  Home,
  Info,
  Layers,
  Map as MapIcon,
  MapPin,
  Maximize2,
  Minus,
  Navigation,
  Plus,
  Shield,
  Ship,
  Sparkles,
  Sprout,
  Store,
  Trees,
  Waves,
  X,
} from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import {
  AREAS,
  BERRY_MAP,
  BUILDINGS,
  POKEMON_SPECIES,
  SHIP_DOCKS,
  WORLD_HEIGHT,
  WORLD_WIDTH,
  getPokemonCategoryColor,
  getPokemonCategoryLabel,
} from '../data/gameData';
import { AreaId, BuildingId, PokemonCategory, TrainerCharacterId, WildSpawnDef } from '../types/game';
import { getCachedTrainerHead } from '../utils/imageCache';
import { ensureTilesetReady, getAreaSatelliteThumbnail } from '../utils/tilesetRenderer';

interface WorldMapModalProps {
  currentAreaId: AreaId;
  playerX?: number;
  playerY?: number;
  characterId?: TrainerCharacterId;
  playerName: string;
  caughtSpeciesIds: string[];
  forageCooldowns?: Record<string, number>;
  onClose: () => void;
}

interface AreaPlacement {
  id: AreaId;
  shortCode: string;
  shortName: string;
  worldX: number;
  worldY: number;
  width: number;
  height: number;
  biome: 'town' | 'metro' | 'rocket' | 'meadow' | 'forest' | 'volcano' | 'coast' | 'abyss' | 'underwater';
  isInset?: boolean;
}

interface HighlightedSpot {
  kind: 'spawn' | 'berry' | 'portal' | 'signpost' | 'building' | 'dock';
  id: string;
}

const PX_PER_METER = 16; // 2400 px = 150 m, 1350 px = 84 m
const STAGE_UNIT_SCALE = 0.1; // 10 world px = 1 stage px
const THUMB_BAKE_SCALE = 0.12;
const WORLD_MARGIN_PX = 960;

// Posisi dunia 1:1 berdasarkan penyelarasan koordinat portal asli antar area
const RAW_PLACEMENTS: Array<{
  id: AreaId;
  shortCode: string;
  shortName: string;
  worldX: number;
  worldY: number;
  biome: AreaPlacement['biome'];
  isInset?: boolean;
}> = [
  // Koridor Utara
  { id: 'area_1b', shortCode: '1B', shortName: 'Metropolis', worldX: 0, worldY: -2700, biome: 'metro' },
  { id: 'area_1c', shortCode: '1C', shortName: 'Kota & Bukit', worldX: 2400, worldY: -2700, biome: 'town' },
  { id: 'area_1d', shortCode: '1D', shortName: 'Menara & Bukit', worldX: 4800, worldY: -2700, biome: 'metro' },

  // Koridor Barat & Kota Pasar
  { id: 'area_4c', shortCode: '4C', shortName: 'Markas Rocket', worldX: -7200, worldY: -1350, biome: 'rocket' },
  { id: 'area_4b', shortCode: '4B', shortName: 'Jalan Barat II', worldX: -4800, worldY: -1350, biome: 'town' },
  { id: 'area_4a', shortCode: '4A', shortName: 'Jalan Barat I', worldX: -2400, worldY: -1350, biome: 'town' },
  { id: 'area_1', shortCode: '1A', shortName: 'Kota Pasar', worldX: 0, worldY: -1350, biome: 'town' },

  // Pusat & Timur (2A..2D sejajar lurus dengan portal timur Area 00 di y=1108 -> 430+678)
  { id: 'area_4d', shortCode: '4D', shortName: 'Kawasan Aspal Luas', worldX: -4800, worldY: 0, biome: 'town' },
  { id: 'area_0', shortCode: '0', shortName: 'Rumah & Kebun', worldX: 0, worldY: 0, biome: 'meadow' },
  { id: 'area_2a', shortCode: '2A', shortName: 'Hutan Lebat', worldX: 2400, worldY: 0, biome: 'forest' },
  { id: 'area_2b', shortCode: '2B', shortName: 'Rimba Timur', worldX: 4800, worldY: 0, biome: 'forest' },
  { id: 'area_2c', shortCode: '2C', shortName: 'Lereng Volkanik', worldX: 7200, worldY: 0, biome: 'volcano' },
  { id: 'area_2d', shortCode: '2D', shortName: 'Dataran Magma', worldX: 9600, worldY: 0, biome: 'volcano' },
  { id: 'area_2e', shortCode: '2E', shortName: 'Padang Rumput Luas', worldX: 2400, worldY: 1350, biome: 'meadow' },
  { id: 'area_2f', shortCode: '2F', shortName: 'Padang Rumput Timur', worldX: 7200, worldY: 1350, biome: 'meadow' },

  // Selatan, Pulau Samudera & Potongan Melintang Bawah Laut
  {
    id: 'area_underwater',
    shortCode: 'BL',
    shortName: 'Bawah Laut',
    worldX: -4800,
    worldY: 3180,
    biome: 'underwater',
    isInset: true,
  },
  { id: 'area_3d', shortCode: '3D', shortName: 'Tanjung & Laut', worldX: -2400, worldY: 2700, biome: 'coast' },
  { id: 'area_3a', shortCode: '3A', shortName: 'Pantai Tropis', worldX: 0, worldY: 2700, biome: 'coast' },
  { id: 'area_3b', shortCode: '3B', shortName: 'Palung Dimensi', worldX: 2400, worldY: 2700, biome: 'abyss' },
  { id: 'area_3c', shortCode: '3C', shortName: 'Pulau Menara', worldX: 5280, worldY: 2700, biome: 'coast' },
];

const AREA_PLACEMENTS: AreaPlacement[] = RAW_PLACEMENTS.map((p) => {
  const def = AREAS[p.id];
  return {
    ...p,
    width: def?.width || WORLD_WIDTH,
    height: def?.height || WORLD_HEIGHT,
  };
});

const PLACEMENT_BY_ID: Record<AreaId, AreaPlacement> = AREA_PLACEMENTS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<AreaId, AreaPlacement>
);

const WORLD_MIN_X = Math.min(...AREA_PLACEMENTS.map((a) => a.worldX)) - WORLD_MARGIN_PX;
const WORLD_MIN_Y = Math.min(...AREA_PLACEMENTS.map((a) => a.worldY)) - WORLD_MARGIN_PX;
const WORLD_MAX_X = Math.max(...AREA_PLACEMENTS.map((a) => a.worldX + a.width)) + WORLD_MARGIN_PX;
const WORLD_MAX_Y = Math.max(...AREA_PLACEMENTS.map((a) => a.worldY + a.height)) + WORLD_MARGIN_PX;
const STAGE_W = (WORLD_MAX_X - WORLD_MIN_X) * STAGE_UNIT_SCALE;
const STAGE_H = (WORLD_MAX_Y - WORLD_MIN_Y) * STAGE_UNIT_SCALE;

function worldToStageX(wx: number): number {
  return (wx - WORLD_MIN_X) * STAGE_UNIT_SCALE;
}

function worldToStageY(wy: number): number {
  return (wy - WORLD_MIN_Y) * STAGE_UNIT_SCALE;
}

function formatAreaMeters(w: number, h: number): string {
  return `${Math.round(w / PX_PER_METER)} × ${Math.round(h / PX_PER_METER)} m`;
}

function formatAreaScaleLabel(w: number, h: number): string {
  const rw = Math.round((w / WORLD_WIDTH) * 10) / 10;
  const rh = Math.round((h / WORLD_HEIGHT) * 10) / 10;
  if (rw === 1 && rh === 1) return 'Skala 1×';
  if (rw > 1 && rh === 1) return `Skala ${rw}× lebar`;
  if (rw === 1 && rh > 1) return `Skala ${rh}× tinggi`;
  return `Skala ${rw}×${rh}`;
}

function formatAreaSqMeters(w: number, h: number): string {
  const m2 = (w / PX_PER_METER) * (h / PX_PER_METER);
  return `${Math.round(m2).toLocaleString('id-ID')} m²`;
}

function getDirectionArrow(hint: string): string {
  const lower = hint.toLowerCase();
  if (lower.includes('utara')) return '↑';
  if (lower.includes('selatan')) return '↓';
  if (lower.includes('timur')) return '→';
  if (lower.includes('barat')) return '←';
  return '•';
}

function getSpawnCentroid(spawn: WildSpawnDef): { x: number; y: number } {
  if (!spawn.waypoints || spawn.waypoints.length === 0) {
    return { x: WORLD_WIDTH / 2, y: WORLD_HEIGHT / 2 };
  }
  const sum = spawn.waypoints.reduce(
    (acc, wp) => ({ x: acc.x + wp.x, y: acc.y + wp.y }),
    { x: 0, y: 0 }
  );
  return {
    x: sum.x / spawn.waypoints.length,
    y: sum.y / spawn.waypoints.length,
  };
}

function getExtraFacilitiesForArea(areaId: AreaId): Array<{ name: string; subtitle: string }> {
  switch (areaId) {
    case 'area_0':
      return [
        { name: 'Kebun 25 Petak (5×5)', subtitle: 'Lahan bercocok tanam berry pribadi' },
        { name: 'Lahan Pertanian Sewaan (5×8)', subtitle: '40 petak sewaan di kiri jalan utama' },
      ];
    case 'area_1':
      return [
        { name: 'Persimpangan Kota Pasar', subtitle: 'Jalur utama menuju Barat (4A), Utara (1B) & Selatan (0)' },
      ];
    case 'area_1b':
      return [
        { name: 'Pusat Layanan & Jalur Perbukitan', subtitle: 'Penghubung Kota Pasar (1A) menuju Kota & Bukit (1C)' },
      ];
    case 'area_1c':
      return [
        { name: 'Distrik Kota Utara', subtitle: 'Jaringan jalan aspal & 9 bangunan perkotaan' },
        { name: 'Lembah Bukit & Hutan Selatan', subtitle: 'Jalan tanah perbukitan dengan bebatuan & pepohonan' },
      ];
    case 'area_1d':
      return [
        { name: 'Distrik Pencakar Langit Utara', subtitle: '23 gedung tinggi di kawasan metropolitan' },
        { name: 'Lembah Bukit & Hutan Selatan', subtitle: 'Jalur tanah perbukitan di separuh bawah wilayah' },
      ];
    case 'area_2a':
      return [{ name: 'Jalur Hutan & Sungai Barat', subtitle: 'Area awal hutan timur dari kebun Area 00' }];
    case 'area_2b':
      return [{ name: 'Pos Rimba & Aliran Sungai', subtitle: 'Titik istirahat dan pelatihan di tengah rimba timur' }];
    case 'area_2c':
      return [{ name: 'Jalur Lereng Volkanik', subtitle: 'Transisi rimba menuju dataran magma berbatu' }];
    case 'area_2d':
      return [{ name: 'Dataran Tinggi Magma', subtitle: 'Pos Poke Center & Mart di ujung timur wilayah volkanik' }];
    case 'area_2e':
      return [{ name: 'Padang Rumput Luas', subtitle: 'Bagian barat hamparan hijau luas' }];
    case 'area_2f':
      return [{ name: 'Padang Rumput Timur', subtitle: 'Bagian timur hamparan hijau, terhubung langsung ke Area 2E' }];
    case 'area_3a':
      return [{ name: 'Pesisir Pantai & Pelabuhan Awal', subtitle: 'Akses menuju Tanjung (3D) dan Palung Dimensi (3B)' }];
    case 'area_3b':
      return [
        {
          name: 'Dermaga Selatan & Kapal Penumpang',
          subtitle: 'Pelayaran ke Pulau Area 3C · 5.000 Koin sekali jalan',
        },
      ];
    case 'area_3c':
      return [
        { name: 'Dermaga Barat Pulau', subtitle: 'Akses pulang ke Area 3B · 5.000 Koin sekali jalan' },
        { name: 'Gedung Pencakar Langit Pulau', subtitle: 'Menara ikonik di tengah pulau samudera' },
      ];
    case 'area_3d':
      return [
        { name: 'Tanjung Bukit & Hamparan Laut', subtitle: '1/4 daratan perbukitan · 3/4 samudera lepas' },
        { name: 'Gerbang Terowongan Bawah Laut', subtitle: 'Akses langsung menuju Dunia Bawah Laut (BL)' },
      ];
    case 'area_underwater':
      return [
        { name: 'Ekspedisi Dasar Samudera', subtitle: 'Terumbu karang, reruntuhan kuno & kristal laut' },
        { name: 'Terowongan Kembali ke Area 3D', subtitle: 'Pintu kaca bertekanan di sisi barat' },
      ];
    case 'area_4a':
      return [{ name: 'Koridor Jalan Raya Barat I', subtitle: 'Menghubungkan Kota Pasar (1A), 4B, dan Kawasan 4D' }];
    case 'area_4b':
      return [{ name: 'Koridor Jalan Raya Barat II', subtitle: 'Jalur aspal menuju Markas Rocket (4C) & Kawasan 4D' }];
    case 'area_4c':
      return [{ name: 'Stadion Markas Tim Rocket', subtitle: 'Arena pertempuran strategis Lv. 30–70' }];
    case 'area_4d':
      return [{ name: 'Jaringan Jalan Aspal Luas', subtitle: 'Area terbuka 2× lebih lebar dari wilayah standar' }];
    default:
      return [];
  }
}

const BIOME_CONFIG: Record<
  AreaPlacement['biome'],
  { label: string; tint: string; borderColor: string; icon: React.FC<{ className?: string }> }
> = {
  meadow: { label: 'Desa & Kebun', tint: '#3F7D3E', borderColor: '#34D399', icon: Trees },
  town: { label: 'Kota Pasar', tint: '#7A6852', borderColor: '#FBBF24', icon: Building2 },
  metro: { label: 'Metropolis', tint: '#475569', borderColor: '#60A5FA', icon: Building2 },
  rocket: { label: 'Markas Musuh', tint: '#5A3636', borderColor: '#F87171', icon: Shield },
  forest: { label: 'Hutan Rimba', tint: '#2D5A34', borderColor: '#4ADE80', icon: Trees },
  volcano: { label: 'Volkanik', tint: '#6B3F26', borderColor: '#FB923C', icon: Flame },
  coast: { label: 'Pesisir Pantai', tint: '#1E6A85', borderColor: '#38BDF8', icon: Waves },
  abyss: { label: 'Samudera Dalam', tint: '#1E2D6B', borderColor: '#818CF8', icon: Waves },
  underwater: { label: 'Dunia Bawah Laut', tint: '#0A3B56', borderColor: '#2DD4BF', icon: Waves },
};

const BUILDING_ICON_STYLE: Record<
  BuildingId,
  { icon: React.FC<{ className?: string }>; bg: string; shortLabel: string }
> = {
  rumah_player: { icon: Home, bg: '#B45309', shortLabel: 'Rumah' },
  poke_market: { icon: Store, bg: '#0369A1', shortLabel: 'Poke Market' },
  poke_center_mart: { icon: Building2, bg: '#DC2626', shortLabel: 'Center Mart' },
  poke_center_mart_2d: { icon: Building2, bg: '#DC2626', shortLabel: 'Center Mart' },
  poke_training_center: { icon: Dumbbell, bg: '#15803D', shortLabel: 'Training' },
  poke_training_center_2b: { icon: Dumbbell, bg: '#15803D', shortLabel: 'Training' },
  lahan_sewa_00: { icon: Sprout, bg: '#65A30D', shortLabel: 'Lahan Sewa' },
};

const NICE_SCALE_METERS = [10, 20, 25, 50, 100, 200, 400, 500, 1000];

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
        canvas.width = 28;
        canvas.height = 28;
        ctx.clearRect(0, 0, 28, 28);
        const scale = Math.max(28 / head.width, 28 / head.height);
        const dw = head.width * scale;
        const dh = head.height * scale;
        ctx.drawImage(head, (28 - dw) / 2, (28 - dh) / 2, dw, dh);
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
      width={28}
      height={28}
      className="w-5 h-5 rounded-full bg-[#FFFDF8] shrink-0"
    />
  );
};

interface AreaSatelliteTileProps {
  areaId: AreaId;
  left: number;
  top: number;
  width: number;
  height: number;
  bakeVersion: number;
  fallbackColor: string;
}

const AreaSatelliteTile: React.FC<AreaSatelliteTileProps> = React.memo(
  ({ areaId, left, top, width, height, bakeVersion, fallbackColor }) => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);

    useEffect(() => {
      if (bakeVersion < 0) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      try {
        const { canvas: thumb } = getAreaSatelliteThumbnail(areaId, THUMB_BAKE_SCALE);
        if (canvas.width !== thumb.width || canvas.height !== thumb.height) {
          canvas.width = thumb.width;
          canvas.height = thumb.height;
        }
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(thumb, 0, 0);
      } catch {
        // Biarkan warna fallback bioma tampil jika thumbnail gagal dibuat
      }
    }, [areaId, bakeVersion]);

    return (
      <canvas
        ref={canvasRef}
        style={{
          left,
          top,
          width,
          height,
          backgroundColor: fallbackColor,
        }}
        className="absolute block pointer-events-none"
      />
    );
  }
);

AreaSatelliteTile.displayName = 'AreaSatelliteTile';

export const WorldMapModal: React.FC<WorldMapModalProps> = ({
  currentAreaId,
  playerX,
  playerY,
  characterId = 'ash',
  playerName,
  caughtSpeciesIds,
  forageCooldowns = {},
  onClose,
}) => {
  const [selectedAreaId, setSelectedAreaId] = useState<AreaId>(currentAreaId);
  const [showDetailPins, setShowDetailPins] = useState(false);
  const [showPokemonLayer, setShowPokemonLayer] = useState(true);
  const [showBerryLayer, setShowBerryLayer] = useState(true);
  const [showNavLayer, setShowNavLayer] = useState(true);
  const [mapCategoryFilter, setMapCategoryFilter] = useState<'ALL' | PokemonCategory>('ALL');
  const [highlightedSpot, setHighlightedSpot] = useState<HighlightedSpot | null>(null);
  const [hoveredAreaId, setHoveredAreaId] = useState<AreaId | null>(null);
  const [bakeVersions, setBakeVersions] = useState<Partial<Record<AreaId, number>>>({});
  const [bakedCount, setBakedCount] = useState(0);

  // Viewport zoom & pan state
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [viewportSize, setViewportSize] = useState({ w: 920, h: 580 });
  const [view, setView] = useState({ zoom: 0.42, x: 0, y: 0 });
  const [isAnimatingView, setIsAnimatingView] = useState(false);
  const animTimerRef = useRef<number>(0);
  const viewRef = useRef(view);
  viewRef.current = view;

  const [isDragging, setIsDragging] = useState(false);
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const dragStateRef = useRef<{
    pointerId: number;
    captured: boolean;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    moved: boolean;
    pinchStartDist: number;
    pinchStartZoom: number;
    pinchMidX: number;
    pinchMidY: number;
  } | null>(null);
  const suppressClickRef = useRef(false);
  const didAutoFitRef = useRef(false);

  const fitZoom = useMemo(() => {
    const zx = (viewportSize.w - 36) / STAGE_W;
    const zy = (viewportSize.h - 36) / STAGE_H;
    return Math.max(0.15, Math.min(zx, zy));
  }, [viewportSize.w, viewportSize.h]);

  const minZoom = fitZoom * 0.85;
  const maxZoom = Math.max(4.5, fitZoom * 11);

  const startViewAnimation = useCallback(() => {
    window.clearTimeout(animTimerRef.current);
    setIsAnimatingView(true);
    animTimerRef.current = window.setTimeout(() => {
      setIsAnimatingView(false);
    }, 320);
  }, []);

  useEffect(() => {
    return () => window.clearTimeout(animTimerRef.current);
  }, []);

  const clampView = useCallback(
    (nextZoom: number, nextX: number, nextY: number) => {
      const z = Math.max(minZoom, Math.min(maxZoom, nextZoom));
      const mapW = STAGE_W * z;
      const mapH = STAGE_H * z;
      const marginX = Math.max(160, viewportSize.w * 0.35);
      const marginY = Math.max(140, viewportSize.h * 0.35);
      const x = Math.min(marginX, Math.max(viewportSize.w - mapW - marginX, nextX));
      const y = Math.min(marginY, Math.max(viewportSize.h - mapH - marginY, nextY));
      return { zoom: z, x, y };
    },
    [minZoom, maxZoom, viewportSize.w, viewportSize.h]
  );

  const fitAll = useCallback(
    (animate = true) => {
      if (animate) startViewAnimation();
      const z = fitZoom;
      const x = (viewportSize.w - STAGE_W * z) / 2;
      const y = (viewportSize.h - STAGE_H * z) / 2;
      setView({ zoom: z, x, y });
      setShowDetailPins(false);
      setHighlightedSpot(null);
    },
    [fitZoom, startViewAnimation, viewportSize.w, viewportSize.h]
  );

  const focusWorldPoint = useCallback(
    (wx: number, wy: number, targetZoom?: number, animate = true) => {
      if (animate) startViewAnimation();
      const z = Math.max(
        minZoom,
        Math.min(maxZoom, targetZoom ?? Math.max(viewRef.current.zoom, fitZoom * 5.2))
      );
      const sx = worldToStageX(wx);
      const sy = worldToStageY(wy);
      setView(clampView(z, viewportSize.w / 2 - sx * z, viewportSize.h / 2 - sy * z));
    },
    [clampView, fitZoom, maxZoom, minZoom, startViewAnimation, viewportSize.w, viewportSize.h]
  );

  const focusArea = useCallback(
    (areaId: AreaId, keepZoomIfHigher = false) => {
      const pl = PLACEMENT_BY_ID[areaId];
      if (!pl) return;
      const zx = (viewportSize.w * 0.78) / (pl.width * STAGE_UNIT_SCALE);
      const zy = (viewportSize.h * 0.78) / (pl.height * STAGE_UNIT_SCALE);
      const areaFit = Math.max(fitZoom * 2.4, Math.min(zx, zy, maxZoom));
      const targetZoom = keepZoomIfHigher ? Math.max(viewRef.current.zoom, areaFit) : areaFit;
      focusWorldPoint(pl.worldX + pl.width / 2, pl.worldY + pl.height / 2, targetZoom, true);
    },
    [fitZoom, focusWorldPoint, maxZoom, viewportSize.w, viewportSize.h]
  );

  const selectAndInspectArea = useCallback(
    (areaId: AreaId) => {
      setSelectedAreaId(areaId);
      setMapCategoryFilter('ALL');
      setHighlightedSpot(null);
      setShowDetailPins(true);
      focusArea(areaId, false);
    },
    [focusArea]
  );

  const handleInspectSpot = useCallback(
    (spot: HighlightedSpot, localX: number, localY: number) => {
      const pl = PLACEMENT_BY_ID[selectedAreaId];
      if (!pl) return;
      soundEngine.playClick();
      setShowDetailPins(true);
      setHighlightedSpot(spot);
      if (spot.kind === 'spawn') setShowPokemonLayer(true);
      if (spot.kind === 'berry') setShowBerryLayer(true);
      if (spot.kind === 'portal' || spot.kind === 'signpost') setShowNavLayer(true);
      const zx = (viewportSize.w * 0.78) / (pl.width * STAGE_UNIT_SCALE);
      const zy = (viewportSize.h * 0.78) / (pl.height * STAGE_UNIT_SCALE);
      const minDetailZoom = Math.max(fitZoom * 4.5, Math.min(zx, zy, maxZoom));
      focusWorldPoint(pl.worldX + localX, pl.worldY + localY, Math.max(viewRef.current.zoom, minDetailZoom), true);
    },
    [fitZoom, focusWorldPoint, maxZoom, selectedAreaId, viewportSize.w, viewportSize.h]
  );

  // Pantau ukuran viewport modal
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 40 && rect.height > 40) {
        setViewportSize({ w: rect.width, h: rect.height });
      }
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Auto-fit sekali saat viewport siap
  useEffect(() => {
    if (didAutoFitRef.current) return;
    if (viewportSize.w > 100 && viewportSize.h > 100) {
      didAutoFitRef.current = true;
      fitAll(false);
    }
  }, [fitAll, viewportSize.w, viewportSize.h]);

  // Tutup dengan Escape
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

  // Bake thumbnail satelit secara bertahap (1 area per frame) dengan proteksi error
  useEffect(() => {
    let cancelled = false;
    let pollTimer = 0;
    let rafId = 0;

    const orderedIds: AreaId[] = [
      currentAreaId,
      ...AREA_PLACEMENTS.map((a) => a.id).filter((id) => id !== currentAreaId),
    ];

    const bakeQueue = (versionTag: number) => {
      let idx = 0;
      const step = () => {
        if (cancelled) return;
        const areaId = orderedIds[idx++];
        if (!areaId) {
          setBakedCount(orderedIds.length);
          return;
        }
        try {
          getAreaSatelliteThumbnail(areaId, THUMB_BAKE_SCALE);
          setBakeVersions((prev) => ({ ...prev, [areaId]: versionTag }));
        } catch {
          // Lewati area yang gagal sementara agar antrean area lain tidak terhenti
        }
        setBakedCount((prev) => Math.max(prev, idx));
        rafId = requestAnimationFrame(step);
      };
      rafId = requestAnimationFrame(step);
    };

    const initialReady = ensureTilesetReady();
    bakeQueue(initialReady ? 2 : 1);

    if (!initialReady) {
      const waitReady = () => {
        if (cancelled) return;
        if (ensureTilesetReady()) {
          bakeQueue(2);
          return;
        }
        pollTimer = window.setTimeout(waitReady, 260);
      };
      pollTimer = window.setTimeout(waitReady, 260);
    }

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      window.clearTimeout(pollTimer);
    };
  }, [currentAreaId]);

  // Zoom dengan mouse wheel terpusat pada kursor
  const handleWheel = useCallback(
    (e: React.WheelEvent<HTMLDivElement>) => {
      e.preventDefault();
      window.clearTimeout(animTimerRef.current);
      setIsAnimatingView(false);
      const el = viewportRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const prev = viewRef.current;
      const factor = e.deltaY < 0 ? 1.18 : 1 / 1.18;
      const nextZoom = Math.max(minZoom, Math.min(maxZoom, prev.zoom * factor));
      const worldStageX = (mx - prev.x) / prev.zoom;
      const worldStageY = (my - prev.y) / prev.zoom;
      setView(clampView(nextZoom, mx - worldStageX * nextZoom, my - worldStageY * nextZoom));
      if (nextZoom >= fitZoom * 1.9) {
        setShowDetailPins(true);
      }
    },
    [clampView, fitZoom, maxZoom, minZoom]
  );

  // Drag pan & touch pinch zoom (capture pointer hanya saat benar-benar menyeret > 6 px)
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    window.clearTimeout(animTimerRef.current);
    setIsAnimatingView(false);
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    const pts = Array.from(pointersRef.current.values());
    if (pts.length === 1) {
      suppressClickRef.current = false;
      dragStateRef.current = {
        pointerId: e.pointerId,
        captured: false,
        startX: e.clientX,
        startY: e.clientY,
        originX: viewRef.current.x,
        originY: viewRef.current.y,
        moved: false,
        pinchStartDist: 0,
        pinchStartZoom: viewRef.current.zoom,
        pinchMidX: 0,
        pinchMidY: 0,
      };
    } else if (pts.length === 2) {
      const rect = viewportRef.current?.getBoundingClientRect();
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const midX = (pts[0].x + pts[1].x) / 2 - (rect?.left ?? 0);
      const midY = (pts[0].y + pts[1].y) / 2 - (rect?.top ?? 0);
      dragStateRef.current = {
        pointerId: e.pointerId,
        captured: true,
        startX: midX,
        startY: midY,
        originX: viewRef.current.x,
        originY: viewRef.current.y,
        moved: true,
        pinchStartDist: Math.max(1, dist),
        pinchStartZoom: viewRef.current.zoom,
        pinchMidX: (midX - viewRef.current.x) / viewRef.current.zoom,
        pinchMidY: (midY - viewRef.current.y) / viewRef.current.zoom,
      };
      suppressClickRef.current = true;
      setIsDragging(true);
      try {
        viewportRef.current?.setPointerCapture(e.pointerId);
      } catch {
        // Abaikan jika browser menolak capture
      }
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointersRef.current.has(e.pointerId)) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const drag = dragStateRef.current;
    if (!drag) return;

    const pts = Array.from(pointersRef.current.values());
    if (pts.length === 2 && drag.pinchStartDist > 0) {
      const rect = viewportRef.current?.getBoundingClientRect();
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const midX = (pts[0].x + pts[1].x) / 2 - (rect?.left ?? 0);
      const midY = (pts[0].y + pts[1].y) / 2 - (rect?.top ?? 0);
      const nextZoom = Math.max(
        minZoom,
        Math.min(maxZoom, drag.pinchStartZoom * (dist / drag.pinchStartDist))
      );
      setView(clampView(nextZoom, midX - drag.pinchMidX * nextZoom, midY - drag.pinchMidY * nextZoom));
      if (nextZoom >= fitZoom * 1.9) {
        setShowDetailPins(true);
      }
      return;
    }

    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (!drag.moved && Math.hypot(dx, dy) > 6) {
      drag.moved = true;
      suppressClickRef.current = true;
      setIsDragging(true);
      if (!drag.captured) {
        drag.captured = true;
        try {
          viewportRef.current?.setPointerCapture(drag.pointerId);
        } catch {
          // Abaikan jika browser menolak capture
        }
      }
    }
    if (drag.moved) {
      setView(clampView(viewRef.current.zoom, drag.originX + dx, drag.originY + dy));
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size === 0) {
      dragStateRef.current = null;
      setIsDragging(false);
    }
  };

  const zoomStep = (multiplier: number) => {
    soundEngine.playClick();
    startViewAnimation();
    const prev = viewRef.current;
    const cx = viewportSize.w / 2;
    const cy = viewportSize.h / 2;
    const stageX = (cx - prev.x) / prev.zoom;
    const stageY = (cy - prev.y) / prev.zoom;
    const nextZoom = Math.max(minZoom, Math.min(maxZoom, prev.zoom * multiplier));
    setView(clampView(nextZoom, cx - stageX * nextZoom, cy - stageY * nextZoom));
    if (nextZoom >= fitZoom * 1.9) {
      setShowDetailPins(true);
    }
  };

  // Hitung koordinat tepat pemain di peta dunia
  const currentPlacement = PLACEMENT_BY_ID[currentAreaId];
  const exactPlayerLocalX =
    typeof playerX === 'number' && Number.isFinite(playerX)
      ? Math.max(0, Math.min(currentPlacement.width, playerX))
      : currentPlacement.width / 2;
  const exactPlayerLocalY =
    typeof playerY === 'number' && Number.isFinite(playerY)
      ? Math.max(0, Math.min(currentPlacement.height, playerY))
      : currentPlacement.height / 2;
  const playerWorldX = currentPlacement.worldX + exactPlayerLocalX;
  const playerWorldY = currentPlacement.worldY + exactPlayerLocalY;

  const handleFocusPlayer = () => {
    soundEngine.playClick();
    setSelectedAreaId(currentAreaId);
    setMapCategoryFilter('ALL');
    setHighlightedSpot(null);
    setShowDetailPins(true);
    focusArea(currentAreaId, false);
  };

  // Skala jarak dinamis dalam satuan meter
  const scaleBar = useMemo(() => {
    const pxPerMeterOnScreen = STAGE_UNIT_SCALE * view.zoom * PX_PER_METER;
    let chosenMeters = NICE_SCALE_METERS[0];
    for (const m of NICE_SCALE_METERS) {
      const w = m * pxPerMeterOnScreen;
      chosenMeters = m;
      if (w >= 72 && w <= 168) break;
      if (w > 168) break;
    }
    const barWidthPx = Math.max(48, Math.min(180, chosenMeters * pxPerMeterOnScreen));
    return { meters: chosenMeters, widthPx: barWidthPx };
  }, [view.zoom]);

  // Skala konstan di layar agar ukuran pin selalu tajam & proporsional di semua level zoom
  const exactPinScale = Math.max(0.22, Math.min(2.4, 1 / Math.max(0.2, view.zoom)));
  const overviewPinScale = showDetailPins ? exactPinScale : Math.max(0.55, Math.min(1.8, exactPinScale * 0.72));
  const showBuildingLabels = showDetailPins || view.zoom >= fitZoom * 2.1;
  const showAreaNamesOnMap = view.zoom >= fitZoom * 1.45;

  // Rute pelayaran kapal & terowongan bawah laut berdasarkan koordinat dunia asli
  const shipDock3B = SHIP_DOCKS.area_3b!;
  const shipDock3C = SHIP_DOCKS.area_3c!;
  const p3B = PLACEMENT_BY_ID.area_3b;
  const p3C = PLACEMENT_BY_ID.area_3c;
  const shipLine = {
    x1: worldToStageX(p3B.worldX + shipDock3B.boardX),
    y1: worldToStageY(p3B.worldY + shipDock3B.boardY),
    x2: worldToStageX(p3C.worldX + shipDock3C.boardX),
    y2: worldToStageY(p3C.worldY + shipDock3C.boardY),
  };

  const p3D = PLACEMENT_BY_ID.area_3d;
  const pBL = PLACEMENT_BY_ID.area_underwater;
  const tunnelLine = {
    x1: worldToStageX(p3D.worldX + 1470),
    y1: worldToStageY(p3D.worldY + 1195),
    x2: worldToStageX(pBL.worldX + 128),
    y2: worldToStageY(pBL.worldY + 675),
  };

  // Jalan 4C/4B/4A masuk ke 4D yang kini menempel pada Area 0.
  const p4D = PLACEMENT_BY_ID.area_4d;
  const area4Connectors = [
    {
      key: '4c-4d',
      points: [
        `${worldToStageX(PLACEMENT_BY_ID.area_4c.worldX + 1200)},${worldToStageY(PLACEMENT_BY_ID.area_4c.worldY + 1279)}`,
        `${worldToStageX(PLACEMENT_BY_ID.area_4c.worldX + PLACEMENT_BY_ID.area_4c.width)},${worldToStageY(PLACEMENT_BY_ID.area_4c.worldY + PLACEMENT_BY_ID.area_4c.height)}`,
        `${worldToStageX(p4D.worldX + 222)},${worldToStageY(p4D.worldY + 75)}`,
      ].join(' '),
      active: selectedAreaId === 'area_4c' || selectedAreaId === 'area_4d',
    },
    {
      key: '4b-4d',
      points: [
        `${worldToStageX(PLACEMENT_BY_ID.area_4b.worldX + 1200)},${worldToStageY(PLACEMENT_BY_ID.area_4b.worldY + 1279)}`,
        `${worldToStageX(p4D.worldX + 2400)},${worldToStageY(p4D.worldY + 75)}`,
      ].join(' '),
      active: selectedAreaId === 'area_4b' || selectedAreaId === 'area_4d',
    },
    {
      key: '4a-4d',
      points: [
        `${worldToStageX(PLACEMENT_BY_ID.area_4a.worldX + 1200)},${worldToStageY(PLACEMENT_BY_ID.area_4a.worldY + 1279)}`,
        `${worldToStageX(p4D.worldX + 4278)},${worldToStageY(p4D.worldY + 75)}`,
      ].join(' '),
      active: selectedAreaId === 'area_4a' || selectedAreaId === 'area_4d',
    },
  ];

  const selectedArea = AREAS[selectedAreaId];
  const selectedPlacement = PLACEMENT_BY_ID[selectedAreaId] || AREA_PLACEMENTS[0];
  const selectedBiome = BIOME_CONFIG[selectedPlacement.biome];
  const selectedShipDock = SHIP_DOCKS[selectedAreaId];

  const areaBuildings = useMemo(
    () => Object.values(BUILDINGS).filter((b) => b.areaId === selectedAreaId && b.id !== 'lahan_sewa_00'),
    [selectedAreaId]
  );
  const extraFacilities = useMemo(() => getExtraFacilitiesForArea(selectedAreaId), [selectedAreaId]);

  const caughtSet = useMemo(() => new Set(caughtSpeciesIds), [caughtSpeciesIds]);
  const visibleSelectedSpawns = useMemo(
    () =>
      selectedArea.spawns.filter((spawn) => {
        const sp = POKEMON_SPECIES[spawn.speciesId];
        if (!sp) return false;
        return mapCategoryFilter === 'ALL' || sp.category === mapCategoryFilter;
      }),
    [selectedArea.spawns, mapCategoryFilter]
  );

  const zoomPercent = Math.round((view.zoom / fitZoom) * 100);

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center bg-[#18120B]/80 backdrop-blur-xs p-2 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="world-map-title"
    >
      <div className="w-full max-w-[1440px] h-[94vh] flex flex-col bg-[#FDFBF7] border border-[#D9CCB4] rounded-2xl shadow-2xl overflow-hidden">
        {/* HEADER */}
        <header className="flex items-center justify-between gap-4 px-5 py-3.5 bg-[#F3EFE6] border-b border-[#D9CCB4] shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#1E3A5F] text-white flex items-center justify-center shrink-0">
              <MapIcon className="w-4.5 h-4.5" />
            </div>
            <div className="min-w-0">
              <h2
                id="world-map-title"
                className="font-display text-base sm:text-lg font-bold text-[#3D2E22] truncate"
              >
                Peta Satelit Dunia Pokémon
              </h2>
              <p className="text-xs text-[#6E5B49] truncate tabular-nums">
                {AREA_PLACEMENTS.length} Wilayah · Skala 1:1 (
                {Math.round((WORLD_MAX_X - WORLD_MIN_X - WORLD_MARGIN_PX * 2) / PX_PER_METER)} ×{' '}
                {Math.round((WORLD_MAX_Y - WORLD_MIN_Y - WORLD_MARGIN_PX * 2) / PX_PER_METER)} m) ·{' '}
                {playerName} di Area {AREAS[currentAreaId].code}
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
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] text-xs font-semibold text-[#3D2E22] hover:bg-[#EFE6D2] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <X className="w-4 h-4" />
            <span>Tutup</span>
          </button>
        </header>

        {/* BODY */}
        <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden">
          {/* VIEWPORT PETA SATELIT */}
          <div className="flex-1 min-w-0 flex flex-col bg-[#08263D] border-b lg:border-b-0 lg:border-r border-[#D9CCB4] overflow-hidden relative">
            <div
              ref={viewportRef}
              onWheel={handleWheel}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className={`flex-1 relative overflow-hidden touch-none select-none ${
                isDragging ? 'cursor-grabbing' : 'cursor-grab'
              }`}
              style={{
                background:
                  'radial-gradient(circle at 52% 45%, #0F4C75 0%, #0B3554 52%, #062135 100%)',
              }}
            >
              {/* Kisi koordinat samudera */}
              <div
                className="absolute inset-0 pointer-events-none opacity-[0.09]"
                style={{
                  backgroundImage:
                    'linear-gradient(to right, #BAE6FD 1px, transparent 1px), linear-gradient(to bottom, #BAE6FD 1px, transparent 1px)',
                  backgroundSize: '48px 48px',
                }}
              />

              {/* STAGE DUNIA 1:1 */}
              <div
                style={{
                  width: STAGE_W,
                  height: STAGE_H,
                  transformOrigin: '0 0',
                  transform: `translate3d(${view.x}px, ${view.y}px, 0) scale(${view.zoom})`,
                }}
                className={`absolute top-0 left-0 will-change-transform ${
                  isAnimatingView ? 'transition-transform duration-300 ease-out' : ''
                }`}
              >
                {/* Efek perairan dangkal & bingkai laut dalam */}
                <svg
                  width={STAGE_W}
                  height={STAGE_H}
                  viewBox={`0 0 ${STAGE_W} ${STAGE_H}`}
                  className="absolute inset-0 pointer-events-none"
                  aria-hidden="true"
                >
                  <defs>
                    <filter id="coastGlow" x="-8%" y="-8%" width="116%" height="116%">
                      <feGaussianBlur stdDeviation="20" />
                    </filter>
                  </defs>
                  <g filter="url(#coastGlow)" opacity="0.55">
                    {AREA_PLACEMENTS.filter((a) => !a.isInset).map((a) => (
                      <rect
                        key={`glow-${a.id}`}
                        x={worldToStageX(a.worldX) - 10}
                        y={worldToStageY(a.worldY) - 10}
                        width={a.width * STAGE_UNIT_SCALE + 20}
                        height={a.height * STAGE_UNIT_SCALE + 20}
                        rx={14}
                        fill="#38BDF8"
                      />
                    ))}
                  </g>
                  <rect
                    x={worldToStageX(pBL.worldX) - 14}
                    y={worldToStageY(pBL.worldY) - 14}
                    width={pBL.width * STAGE_UNIT_SCALE + 28}
                    height={pBL.height * STAGE_UNIT_SCALE + 28}
                    rx={12}
                    fill="#041E30"
                    stroke="#2DD4BF"
                    strokeWidth={2.5}
                    strokeDasharray="10 7"
                  />
                </svg>

                {/* Lapisan Gambar Satelit Asli Tiap Area (Rapat 1:1) */}
                {AREA_PLACEMENTS.map((area) => (
                  <AreaSatelliteTile
                    key={area.id}
                    areaId={area.id}
                    left={worldToStageX(area.worldX)}
                    top={worldToStageY(area.worldY)}
                    width={area.width * STAGE_UNIT_SCALE}
                    height={area.height * STAGE_UNIT_SCALE}
                    bakeVersion={bakeVersions[area.id] ?? -1}
                    fallbackColor={BIOME_CONFIG[area.biome].tint}
                  />
                ))}

                {/* Jalur Penghubung & Poligon Patroli Pokémon Area Terpilih */}
                <svg
                  width={STAGE_W}
                  height={STAGE_H}
                  viewBox={`0 0 ${STAGE_W} ${STAGE_H}`}
                  className="absolute inset-0 pointer-events-none"
                  aria-hidden="true"
                >
                  {area4Connectors.map((c) => (
                    <g key={c.key}>
                      <polyline
                        points={c.points}
                        fill="none"
                        stroke="#0F172A"
                        strokeWidth={6}
                        opacity={0.45}
                        strokeLinejoin="round"
                      />
                      <polyline
                        points={c.points}
                        fill="none"
                        stroke={c.active ? '#FBBF24' : '#FDE68A'}
                        strokeWidth={c.active ? 3.5 : 2.5}
                        strokeDasharray="7 5"
                        strokeLinejoin="round"
                      />
                    </g>
                  ))}

                  <line
                    x1={shipLine.x1}
                    y1={shipLine.y1}
                    x2={shipLine.x2}
                    y2={shipLine.y2}
                    stroke="#082F49"
                    strokeWidth={8}
                    opacity={0.55}
                  />
                  <line
                    x1={shipLine.x1}
                    y1={shipLine.y1}
                    x2={shipLine.x2}
                    y2={shipLine.y2}
                    stroke="#7DD3FC"
                    strokeWidth={4}
                    strokeDasharray="10 8"
                  />

                  <line
                    x1={tunnelLine.x1}
                    y1={tunnelLine.y1}
                    x2={tunnelLine.x2}
                    y2={tunnelLine.y2}
                    stroke="#042F2E"
                    strokeWidth={7}
                    opacity={0.55}
                  />
                  <line
                    x1={tunnelLine.x1}
                    y1={tunnelLine.y1}
                    x2={tunnelLine.x2}
                    y2={tunnelLine.y2}
                    stroke="#2DD4BF"
                    strokeWidth={3.5}
                    strokeDasharray="8 6"
                  />

                  {/* Garis jalur patroli Pokémon di area terpilih */}
                  {showDetailPins &&
                    showPokemonLayer &&
                    visibleSelectedSpawns.map((spawn) => {
                      if (!spawn.waypoints || spawn.waypoints.length < 2) return null;
                      const isHl =
                        highlightedSpot?.kind === 'spawn' && highlightedSpot.id === spawn.spawnId;
                      const pts = spawn.waypoints
                        .map(
                          (wp) =>
                            `${worldToStageX(selectedPlacement.worldX + wp.x)},${worldToStageY(
                              selectedPlacement.worldY + wp.y
                            )}`
                        )
                        .join(' ');
                      return (
                        <polygon
                          key={`patrol-${spawn.spawnId}`}
                          points={pts}
                          fill={isHl ? 'rgba(251, 191, 36, 0.22)' : 'rgba(255, 255, 255, 0.08)'}
                          stroke={isHl ? '#FBBF24' : 'rgba(255, 255, 255, 0.5)'}
                          strokeWidth={isHl ? 1.6 : 0.8}
                          strokeDasharray="3 2"
                        />
                      );
                    })}
                </svg>

                {/* Wilayah Klik & Sorotan Batas Halus */}
                {AREA_PLACEMENTS.map((area) => {
                  const isSelected = area.id === selectedAreaId;
                  const isHovered = area.id === hoveredAreaId;
                  const isCurrent = area.id === currentAreaId;
                  const biomeCfg = BIOME_CONFIG[area.biome];
                  const left = worldToStageX(area.worldX);
                  const top = worldToStageY(area.worldY);
                  const width = area.width * STAGE_UNIT_SCALE;
                  const height = area.height * STAGE_UNIT_SCALE;

                  return (
                    <button
                      key={`hit-${area.id}`}
                      type="button"
                      onPointerEnter={() => setHoveredAreaId(area.id)}
                      onPointerLeave={() =>
                        setHoveredAreaId((prev) => (prev === area.id ? null : prev))
                      }
                      onClick={(e) => {
                        e.stopPropagation();
                        if (suppressClickRef.current) return;
                        soundEngine.playClick();
                        selectAndInspectArea(area.id);
                      }}
                      aria-label={`Pilih ${AREAS[area.id].name} (${formatAreaMeters(area.width, area.height)})`}
                      aria-pressed={isSelected}
                      style={{
                        left,
                        top,
                        width,
                        height,
                        borderColor: isSelected
                          ? '#F59E0B'
                          : isHovered
                            ? biomeCfg.borderColor
                            : isCurrent
                              ? 'rgba(251, 191, 36, 0.7)'
                              : 'rgba(255, 255, 255, 0.24)',
                        boxShadow: isSelected
                          ? `inset 0 0 0 ${Math.max(1.2, 2.5 * exactPinScale)}px rgba(245,158,11,0.95), 0 0 24px rgba(245,158,11,0.32)`
                          : isHovered
                            ? `inset 0 0 0 ${Math.max(1, 1.8 * exactPinScale)}px rgba(255,255,255,0.55)`
                            : 'none',
                      }}
                      className={`absolute border bg-transparent transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400 ${
                        isSelected ? 'z-15' : isHovered ? 'z-12' : 'z-10'
                      }`}
                    >
                      <span
                        style={{
                          transform: `scale(${overviewPinScale})`,
                          transformOrigin: 'top left',
                        }}
                        className={`absolute top-1.5 left-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-950/78 text-white text-[11px] font-bold leading-none whitespace-nowrap pointer-events-none tabular-nums ${
                          isSelected ? 'ring-1 ring-amber-400 text-amber-200' : ''
                        }`}
                      >
                        <span>Area {area.shortCode}</span>
                        {showAreaNamesOnMap && (
                          <span className="font-medium text-slate-200">· {area.shortName}</span>
                        )}
                      </span>
                    </button>
                  );
                })}

                {/* Label Keterangan Inset Dunia Bawah Laut */}
                <div
                  style={{
                    left: worldToStageX(pBL.worldX + pBL.width / 2),
                    top: worldToStageY(pBL.worldY - 220),
                    transform: `translate(-50%, -100%) scale(${overviewPinScale})`,
                  }}
                  className="absolute z-20 px-2 py-0.5 rounded bg-[#041E30]/90 border border-teal-400/50 text-teal-200 text-[11px] font-semibold whitespace-nowrap pointer-events-none"
                >
                  Potongan Dasar Samudera · Terowongan dari Area 3D
                </div>

                {/* Penanda Portal & Arah Keluar (Area Terpilih) */}
                {showDetailPins &&
                  showNavLayer &&
                  selectedArea.portals.map((portal) => {
                    const isHl =
                      highlightedSpot?.kind === 'portal' && highlightedSpot.id === portal.id;
                    const arrow = getDirectionArrow(portal.directionHint);
                    const targetCode = AREAS[portal.targetArea]?.code || portal.targetArea;
                    return (
                      <button
                        key={`portal-${portal.id}`}
                        type="button"
                        title={`Menuju ${portal.label} (${portal.directionHint})`}
                        aria-label={`Pindah ke ${portal.label}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (suppressClickRef.current) return;
                          soundEngine.playClick();
                          selectAndInspectArea(portal.targetArea);
                        }}
                        style={{
                          left: worldToStageX(selectedPlacement.worldX + portal.x),
                          top: worldToStageY(selectedPlacement.worldY + portal.y),
                          transform: `translate(-50%, -50%) scale(${exactPinScale})`,
                        }}
                        className={`absolute z-32 inline-flex items-center gap-1 px-2 py-1 rounded-md border text-[11px] font-bold shadow-lg whitespace-nowrap cursor-pointer transition-transform hover:scale-110 ${
                          isHl
                            ? 'bg-amber-400 text-slate-950 border-white ring-2 ring-amber-300'
                            : 'bg-[#1E3A5F]/95 text-white border-sky-300'
                        }`}
                      >
                        <span>{arrow}</span>
                        <span>Area {targetCode}</span>
                      </button>
                    );
                  })}

                {/* Penanda Papan Petunjuk Arah (Area Terpilih) */}
                {showDetailPins &&
                  showNavLayer &&
                  selectedArea.signposts.map((sp) => {
                    const isHl =
                      highlightedSpot?.kind === 'signpost' && highlightedSpot.id === sp.id;
                    return (
                      <button
                        key={`sign-${sp.id}`}
                        type="button"
                        title={`${sp.title} — ${sp.subtitle}`}
                        aria-label={`Papan petunjuk: ${sp.title}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (suppressClickRef.current) return;
                          soundEngine.playClick();
                          setHighlightedSpot({ kind: 'signpost', id: sp.id });
                        }}
                        style={{
                          left: worldToStageX(selectedPlacement.worldX + sp.x),
                          top: worldToStageY(selectedPlacement.worldY + sp.y),
                          transform: `translate(-50%, -50%) scale(${exactPinScale})`,
                        }}
                        className={`absolute z-28 inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#4A3728]/92 border text-[#FDFBF7] text-[10px] font-semibold shadow-md whitespace-nowrap cursor-pointer transition-transform hover:scale-110 ${
                          isHl ? 'border-amber-300 ring-2 ring-amber-400' : 'border-[#D9CCB4]'
                        }`}
                      >
                        <Info className="w-3 h-3 text-amber-300 shrink-0" />
                        <span>{sp.title}</span>
                      </button>
                    );
                  })}

                {/* Penanda Semak Berry Liar (Area Terpilih) */}
                {showDetailPins &&
                  showBerryLayer &&
                  selectedArea.forageNodes.map((node) => {
                    const berry = BERRY_MAP[node.berryId];
                    const isPicked = (forageCooldowns[node.id] || 0) > 0;
                    const isHl =
                      highlightedSpot?.kind === 'berry' && highlightedSpot.id === node.id;
                    return (
                      <button
                        key={`berry-${node.id}`}
                        type="button"
                        title={`${berry?.name || 'Berry'} · ${isPicked ? 'Sedang tumbuh' : 'Siap dipetik'}`}
                        aria-label={`Semak ${berry?.name || 'Berry'}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (suppressClickRef.current) return;
                          soundEngine.playClick();
                          setHighlightedSpot({ kind: 'berry', id: node.id });
                        }}
                        style={{
                          left: worldToStageX(selectedPlacement.worldX + node.x),
                          top: worldToStageY(selectedPlacement.worldY + node.y),
                          transform: `translate(-50%, -50%) scale(${exactPinScale})`,
                        }}
                        className={`absolute z-29 inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full border shadow-md whitespace-nowrap cursor-pointer transition-transform hover:scale-110 ${
                          isHl
                            ? 'bg-slate-950 text-amber-200 border-amber-300 ring-2 ring-amber-400'
                            : isPicked
                              ? 'bg-slate-900/80 text-slate-300 border-slate-400/70'
                              : 'bg-slate-950/88 text-white border-emerald-400'
                        }`}
                      >
                        <span
                          className="w-4 h-4 rounded-full flex items-center justify-center shrink-0"
                          style={{ backgroundColor: berry?.color || '#10B981' }}
                        >
                          <Cherry className="w-2.5 h-2.5 text-white" />
                        </span>
                        <span className="text-[10px] font-semibold">
                          {berry?.name || 'Berry'}
                        </span>
                      </button>
                    );
                  })}

                {/* Penanda Titik Lokasi Pokémon Liar & Level (Area Terpilih) */}
                {showDetailPins &&
                  showPokemonLayer &&
                  visibleSelectedSpawns.map((spawn) => {
                    const species = POKEMON_SPECIES[spawn.speciesId];
                    if (!species) return null;
                    const center = getSpawnCentroid(spawn);
                    const isHl =
                      highlightedSpot?.kind === 'spawn' && highlightedSpot.id === spawn.spawnId;
                    const isCaught = caughtSet.has(species.id);
                    return (
                      <button
                        key={`spawn-${spawn.spawnId}`}
                        type="button"
                        title={`${species.name} Lv. ${spawn.level}${isCaught ? ' (Dimiliki)' : ''}`}
                        aria-label={`${species.name} Level ${spawn.level}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (suppressClickRef.current) return;
                          soundEngine.playClick();
                          setHighlightedSpot({ kind: 'spawn', id: spawn.spawnId });
                        }}
                        style={{
                          left: worldToStageX(selectedPlacement.worldX + center.x),
                          top: worldToStageY(selectedPlacement.worldY + center.y),
                          transform: `translate(-50%, -50%) scale(${exactPinScale})`,
                        }}
                        className={`absolute z-31 flex flex-col items-center group cursor-pointer transition-transform hover:scale-115 ${
                          isHl ? 'z-38' : ''
                        }`}
                      >
                        <span
                          className={`w-8 h-8 rounded-full flex items-center justify-center bg-[#FFFDF8]/95 border-2 shadow-lg overflow-hidden ${
                            isHl
                              ? 'border-amber-400 ring-3 ring-amber-400/50 scale-115'
                              : isCaught
                                ? 'border-emerald-500'
                                : 'border-slate-800'
                          }`}
                        >
                          <img
                            src={species.spritePath}
                            alt={species.name}
                            referrerPolicy="no-referrer"
                            className="w-7 h-7 object-contain"
                          />
                        </span>
                        <span className="mt-0.5 px-1.5 py-[1px] rounded bg-slate-950/88 text-white text-[10px] font-semibold leading-tight whitespace-nowrap tabular-nums shadow">
                          {species.name} · Lv.{spawn.level}
                        </span>
                      </button>
                    );
                  })}

                {/* Penanda Bangunan Utama pada Koordinat Asli */}
                {Object.values(BUILDINGS).filter((b) => b.id !== 'lahan_sewa_00').map((b) => {
                  const style = BUILDING_ICON_STYLE[b.id];
                  const Icon = style.icon;
                  const pl = PLACEMENT_BY_ID[b.areaId];
                  if (!pl) return null;
                  const cx = worldToStageX(pl.worldX + b.x + b.width / 2);
                  const cy = worldToStageY(pl.worldY + b.y + b.height / 2);
                  const isInSelected = b.areaId === selectedAreaId;
                  const isHl =
                    highlightedSpot?.kind === 'building' && highlightedSpot.id === b.id;

                  return (
                    <button
                      key={`bldg-${b.id}`}
                      type="button"
                      title={`${b.name} (${AREAS[b.areaId].code})`}
                      aria-label={`${b.name} di ${AREAS[b.areaId].name}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (suppressClickRef.current) return;
                        soundEngine.playClick();
                        if (isInSelected && showDetailPins) {
                          setHighlightedSpot({ kind: 'building', id: b.id });
                        } else {
                          selectAndInspectArea(b.areaId);
                        }
                      }}
                      style={{
                        left: cx,
                        top: cy,
                        transform: `translate(-50%, -50%) scale(${isInSelected && showDetailPins ? exactPinScale : overviewPinScale})`,
                      }}
                      className="absolute z-34 flex items-center gap-1 group cursor-pointer focus-visible:outline-2 focus-visible:outline-white rounded-full"
                    >
                      <span
                        style={{ backgroundColor: style.bg }}
                        className={`w-6 h-6 rounded-full border-2 border-white text-white flex items-center justify-center shadow-md transition-transform group-hover:scale-115 ${
                          isHl ? 'ring-3 ring-amber-400 scale-115' : ''
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                      </span>
                      {(showBuildingLabels || isInSelected) && (
                        <span className="px-1.5 py-0.5 rounded bg-slate-950/88 text-white text-[10px] font-semibold whitespace-nowrap shadow-sm pointer-events-none">
                          {isInSelected && showDetailPins ? b.name : style.shortLabel}
                        </span>
                      )}
                    </button>
                  );
                })}

                {/* Penanda Dermaga Kapal */}
                {Object.values(SHIP_DOCKS).map((dock) => {
                  if (!dock) return null;
                  const pl = PLACEMENT_BY_ID[dock.fromArea];
                  if (!pl) return null;
                  const cx = worldToStageX(pl.worldX + dock.boardX);
                  const cy = worldToStageY(pl.worldY + dock.boardY);
                  const isInSelected = dock.fromArea === selectedAreaId;
                  const isHl =
                    highlightedSpot?.kind === 'dock' && highlightedSpot.id === dock.id;

                  return (
                    <button
                      key={`dock-${dock.id}`}
                      type="button"
                      title={`${dock.routeTitle} (${dock.fareCoins.toLocaleString('id-ID')} Koin)`}
                      aria-label={`Dermaga Kapal ${AREAS[dock.fromArea].name}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (suppressClickRef.current) return;
                        soundEngine.playClick();
                        if (isInSelected && showDetailPins) {
                          setHighlightedSpot({ kind: 'dock', id: dock.id });
                        } else {
                          selectAndInspectArea(dock.fromArea);
                        }
                      }}
                      style={{
                        left: cx,
                        top: cy,
                        transform: `translate(-50%, -50%) scale(${isInSelected && showDetailPins ? exactPinScale : overviewPinScale})`,
                      }}
                      className="absolute z-34 flex items-center gap-1 group cursor-pointer"
                    >
                      <span
                        className={`w-6 h-6 rounded-full bg-[#0284C7] border-2 border-white text-white flex items-center justify-center shadow-md transition-transform group-hover:scale-115 ${
                          isHl ? 'ring-3 ring-amber-400 scale-115' : ''
                        }`}
                      >
                        <Anchor className="w-3.5 h-3.5" />
                      </span>
                      {(showBuildingLabels || isInSelected) && (
                        <span className="px-1.5 py-0.5 rounded bg-sky-950/92 text-sky-100 text-[10px] font-semibold whitespace-nowrap shadow-sm pointer-events-none">
                          Dermaga {AREAS[dock.fromArea].code}
                        </span>
                      )}
                    </button>
                  );
                })}

                {/* Penanda Posisi Tepat Pemain */}
                <div
                  style={{
                    left: worldToStageX(playerWorldX),
                    top: worldToStageY(playerWorldY),
                    transform: `translate(-50%, -100%) scale(${showDetailPins ? exactPinScale : overviewPinScale * 1.08})`,
                    transformOrigin: '50% 100%',
                  }}
                  className="absolute z-40 pointer-events-none flex flex-col items-center"
                >
                  <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-slate-950/95 border-2 border-amber-400 text-amber-200 shadow-xl whitespace-nowrap">
                    <MiniTrainerAvatar characterId={characterId} />
                    <span className="text-[11px] font-bold leading-none">{playerName}</span>
                  </div>
                  <div className="w-0 h-0 border-l-[6px] border-r-[6px] border-t-[8px] border-l-transparent border-r-transparent border-t-amber-400 -mt-[1px]" />
                  <div className="w-2.5 h-2.5 rounded-full bg-amber-400 border-2 border-slate-950 shadow-md -mt-1" />
                </div>
              </div>

              {/* Kompas & Info Progres Render Satelit (Kiri Atas) */}
              <div className="absolute top-3 left-3 flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-950/82 backdrop-blur-sm border border-white/15 text-xs text-white pointer-events-none">
                  <Compass className="w-4 h-4 text-amber-400 shrink-0" />
                  <span className="font-semibold whitespace-nowrap">U · Satelit 1:1</span>
                  {bakedCount < AREA_PLACEMENTS.length && (
                    <span className="text-slate-300 tabular-nums whitespace-nowrap">
                      · Memuat {bakedCount}/{AREA_PLACEMENTS.length}
                    </span>
                  )}
                </div>

                {/* Toggle Lapisan Detail saat area di-zoom */}
                {showDetailPins && (
                  <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-950/82 backdrop-blur-sm border border-white/15 text-[11px] text-white shadow-lg">
                    <Layers className="w-3.5 h-3.5 text-slate-300 mx-1 shrink-0" />
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setShowPokemonLayer((v) => !v);
                      }}
                      className={`px-2 py-1 rounded-lg font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                        showPokemonLayer
                          ? 'bg-amber-500/90 text-slate-950'
                          : 'text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      Pokémon
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setShowBerryLayer((v) => !v);
                      }}
                      className={`px-2 py-1 rounded-lg font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                        showBerryLayer
                          ? 'bg-emerald-500/90 text-slate-950'
                          : 'text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      Berry
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setShowNavLayer((v) => !v);
                      }}
                      className={`px-2 py-1 rounded-lg font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                        showNavLayer
                          ? 'bg-sky-400/90 text-slate-950'
                          : 'text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      Portal &amp; Papan
                    </button>
                  </div>
                )}
              </div>

              {/* Kontrol Zoom & Pan (Kanan Atas) */}
              <div className="absolute top-3 right-3 flex items-center gap-1 p-1 rounded-xl bg-slate-950/82 backdrop-blur-sm border border-white/15 text-white shadow-lg">
                <button
                  type="button"
                  onClick={() => zoomStep(1.3)}
                  aria-label="Perbesar Peta"
                  title="Perbesar"
                  className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-white/15 transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
                <span className="px-1.5 text-[11px] font-semibold tabular-nums text-slate-200 min-w-[44px] text-center">
                  {zoomPercent}%
                </span>
                <button
                  type="button"
                  onClick={() => zoomStep(1 / 1.3)}
                  aria-label="Perkecil Peta"
                  title="Perkecil"
                  className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-white/15 transition-colors cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <div className="w-px h-5 bg-white/15 mx-0.5" />
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    fitAll(true);
                  }}
                  title="Tampilkan Seluruh Dunia"
                  className="h-8 px-2.5 rounded-lg inline-flex items-center gap-1 text-[11px] font-semibold hover:bg-white/15 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span>Semua</span>
                </button>
                <button
                  type="button"
                  onClick={handleFocusPlayer}
                  title="Fokus ke Posisi Pemain"
                  className="h-8 px-2.5 rounded-lg inline-flex items-center gap-1 text-[11px] font-semibold bg-amber-500/90 text-slate-950 hover:bg-amber-400 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Crosshair className="w-3.5 h-3.5" />
                  <span>Pemain</span>
                </button>
              </div>

              {/* Garis Skala Jarak Dinamis (Kiri Bawah) */}
              <div className="absolute bottom-3 left-3 px-3 py-2 rounded-xl bg-slate-950/82 backdrop-blur-sm border border-white/15 text-white pointer-events-none">
                <div className="flex items-center justify-between gap-2 text-[10px] font-semibold text-slate-200 tabular-nums mb-1 leading-none">
                  <span>0</span>
                  <span>{Math.round(scaleBar.meters / 2)} m</span>
                  <span>{scaleBar.meters} m</span>
                </div>
                <div
                  style={{ width: scaleBar.widthPx }}
                  className="h-2 border border-white flex overflow-hidden rounded-[2px]"
                >
                  <div className="w-1/2 h-full bg-white" />
                  <div className="w-1/2 h-full bg-slate-900" />
                </div>
              </div>
            </div>

            {/* Legenda Bawah */}
            <div className="px-5 py-2.5 bg-[#0D2132] border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-[11px] text-slate-200 shrink-0">
              <div className="flex flex-wrap items-center gap-4">
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                  <MapPin className="w-3.5 h-3.5 text-amber-400" />
                  <span>Pemain</span>
                </span>
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                  <Home className="w-3.5 h-3.5 text-amber-300" />
                  <span>Bangunan</span>
                </span>
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                  <Anchor className="w-3.5 h-3.5 text-sky-300" />
                  <span>Dermaga</span>
                </span>
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                  <Cherry className="w-3.5 h-3.5 text-emerald-300" />
                  <span>Semak Berry</span>
                </span>
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                  <Info className="w-3.5 h-3.5 text-amber-200" />
                  <span>Papan Petunjuk</span>
                </span>
              </div>
              <span className="text-slate-400 whitespace-nowrap">
                Klik area mana saja untuk zoom &amp; lihat seluruh detailnya
              </span>
            </div>
          </div>

          {/* PANEL DETAIL WILAYAH KANAN */}
          <aside className="w-full lg:w-[388px] shrink-0 bg-[#FFFDF8] flex flex-col max-h-[42vh] lg:max-h-none overflow-y-auto p-5 space-y-5">
            {/* Header Detail */}
            <div className="pb-4 border-b border-[#E5D8BC]">
              <div className="text-xs text-[#7A6652] flex flex-wrap items-center gap-1.5">
                <span className="font-semibold text-[#5A4634]">{selectedBiome.label}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {formatAreaMeters(selectedPlacement.width, selectedPlacement.height)}
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {formatAreaScaleLabel(selectedPlacement.width, selectedPlacement.height)}
                </span>
              </div>
              <div className="flex items-start justify-between gap-2 mt-1">
                <h3 className="font-display text-lg font-bold text-[#3D2E22]">
                  {selectedArea.name}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setShowDetailPins(true);
                    focusArea(selectedAreaId, false);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-[#EFE6D2] hover:bg-[#E4D6B8] text-[#3D2E22] text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Zoom Area
                </button>
              </div>
              <p className="text-xs text-[#6B5744] mt-1 leading-relaxed">
                {selectedArea.subtitle}
              </p>
              <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-[#6E5B49] tabular-nums">
                <span>Luas: {formatAreaSqMeters(selectedPlacement.width, selectedPlacement.height)}</span>
                <span>·</span>
                <span>
                  {selectedPlacement.width.toLocaleString('id-ID')} ×{' '}
                  {selectedPlacement.height.toLocaleString('id-ID')} px
                </span>
                {selectedAreaId === currentAreaId && (
                  <>
                    <span>·</span>
                    <span className="font-semibold text-emerald-700">
                      Posisi: {Math.round(exactPlayerLocalX / PX_PER_METER)} m,{' '}
                      {Math.round(exactPlayerLocalY / PX_PER_METER)} m
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* Rute Portal Terhubung */}
            <div>
              <h4 className="flex items-center gap-2 text-xs font-bold text-[#3D2E22] mb-2.5">
                <Navigation className="w-3.5 h-3.5 text-[#2F855A]" />
                <span>Rute Portal Terhubung ({selectedArea.portals.length})</span>
              </h4>
              <div className="space-y-1.5">
                {selectedArea.portals.length === 0 && !selectedShipDock && (
                  <p className="text-xs text-[#7A6652] px-3.5 py-2.5 rounded-xl bg-[#F7F1E3]/60 border border-[#E5D8BC]">
                    Tidak ada portal darat di wilayah ini.
                  </p>
                )}
                {selectedArea.portals.map((portal) => (
                  <div
                    key={portal.id}
                    className="flex items-stretch gap-1.5"
                  >
                    <button
                      type="button"
                      onClick={() => handleInspectSpot({ kind: 'portal', id: portal.id }, portal.x, portal.y)}
                      className="flex-1 min-w-0 px-3.5 py-2 rounded-xl bg-[#F7F1E3] border border-[#DFD3BC] hover:bg-[#EFE6D2] text-left transition-colors cursor-pointer"
                    >
                      <div className="text-xs font-semibold text-[#3D2E22] truncate">
                        {getDirectionArrow(portal.directionHint)} {portal.label}
                      </div>
                      <div className="text-[11px] text-[#7A6652] tabular-nums">
                        Arah {portal.directionHint} · ({Math.round(portal.x / PX_PER_METER)} m,{' '}
                        {Math.round(portal.y / PX_PER_METER)} m)
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        selectAndInspectArea(portal.targetArea);
                      }}
                      className="px-2.5 rounded-xl bg-[#2F855A] hover:bg-[#276749] text-white text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Buka &rarr;
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Rute Pelayaran Kapal */}
            {selectedShipDock && (
              <div>
                <h4 className="flex items-center gap-2 text-xs font-bold text-[#3D2E22] mb-2.5">
                  <Ship className="w-3.5 h-3.5 text-[#0284C7]" />
                  <span>Pelayaran Kapal Penumpang</span>
                </h4>
                <div className="flex items-stretch gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      handleInspectSpot(
                        { kind: 'dock', id: selectedShipDock.id },
                        selectedShipDock.boardX,
                        selectedShipDock.boardY
                      )
                    }
                    className="flex-1 min-w-0 px-3.5 py-2 rounded-xl bg-sky-50 border border-sky-200 hover:bg-sky-100/80 text-left transition-colors cursor-pointer"
                  >
                    <div className="text-xs font-semibold text-[#0C4A6E] truncate">
                      {selectedShipDock.label}
                    </div>
                    <div className="text-[11px] text-[#0369A1] tabular-nums">
                      Tarif {selectedShipDock.fareCoins.toLocaleString('id-ID')} Koin sekali jalan
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      selectAndInspectArea(selectedShipDock.toArea);
                    }}
                    className="px-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Buka &rarr;
                  </button>
                </div>
              </div>
            )}

            {/* Fasilitas & Bangunan Utama */}
            {(areaBuildings.length > 0 || extraFacilities.length > 0) && (
              <div>
                <h4 className="flex items-center gap-2 text-xs font-bold text-[#3D2E22] mb-2.5">
                  <Building2 className="w-3.5 h-3.5 text-[#B45309]" />
                  <span>Fasilitas &amp; Bangunan Utama</span>
                </h4>
                <div className="divide-y divide-[#EDE3CE] rounded-xl border border-[#E5D8BC] bg-[#F7F1E3]/55 overflow-hidden">
                  {areaBuildings.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() =>
                        handleInspectSpot(
                          { kind: 'building', id: b.id },
                          b.x + b.width / 2,
                          b.y + b.height / 2
                        )
                      }
                      className="w-full px-3.5 py-2.5 text-left hover:bg-[#EFE6D2]/80 transition-colors cursor-pointer flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[#3D2E22] truncate">{b.name}</div>
                        <div className="text-[11px] text-[#7A6652] tabular-nums">
                          {b.subtitle} · ({Math.round(b.doorX / PX_PER_METER)} m,{' '}
                          {Math.round(b.doorY / PX_PER_METER)} m)
                        </div>
                      </div>
                      <span className="text-[11px] font-semibold text-[#B45309] whitespace-nowrap shrink-0">
                        Sorot
                      </span>
                    </button>
                  ))}
                  {extraFacilities.map((f) => (
                    <div key={f.name} className="px-3.5 py-2.5">
                      <div className="text-xs font-semibold text-[#3D2E22]">{f.name}</div>
                      <div className="text-[11px] text-[#7A6652]">{f.subtitle}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Papan Petunjuk Arah */}
            {selectedArea.signposts.length > 0 && (
              <div>
                <h4 className="flex items-center gap-2 text-xs font-bold text-[#3D2E22] mb-2.5">
                  <Info className="w-3.5 h-3.5 text-[#7A6652]" />
                  <span>Papan Petunjuk ({selectedArea.signposts.length})</span>
                </h4>
                <div className="divide-y divide-[#EDE3CE] rounded-xl border border-[#E5D8BC] bg-[#F7F1E3]/45 overflow-hidden">
                  {selectedArea.signposts.map((sp) => (
                    <button
                      key={sp.id}
                      type="button"
                      onClick={() => handleInspectSpot({ kind: 'signpost', id: sp.id }, sp.x, sp.y)}
                      className="w-full px-3.5 py-2 text-left hover:bg-[#EFE6D2]/80 transition-colors cursor-pointer flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[#3D2E22] truncate">
                          {sp.title}
                        </div>
                        <div className="text-[11px] text-[#7A6652] truncate">{sp.subtitle}</div>
                      </div>
                      <span className="text-[11px] font-semibold text-[#6B5744] tabular-nums whitespace-nowrap shrink-0">
                        {Math.round(sp.x / PX_PER_METER)}m, {Math.round(sp.y / PX_PER_METER)}m
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Semak Berry Liar */}
            <div>
              <h4 className="flex items-center gap-2 text-xs font-bold text-[#3D2E22] mb-2">
                <Cherry className="w-3.5 h-3.5 text-emerald-700" />
                <span>Semak Berry Liar ({selectedArea.forageNodes.length})</span>
              </h4>
              {selectedArea.forageNodes.length === 0 ? (
                <p className="text-xs text-[#7A6652] px-3.5 py-2.5 rounded-xl bg-[#F7F1E3]/60 border border-[#E5D8BC]">
                  Tidak ada semak Berry liar di wilayah ini.
                </p>
              ) : (
                <div className="divide-y divide-[#EDE3CE] rounded-xl border border-[#E5D8BC] bg-[#F7F1E3]/45 overflow-hidden">
                  {selectedArea.forageNodes.map((node) => {
                    const berry = BERRY_MAP[node.berryId];
                    const isPicked = (forageCooldowns[node.id] || 0) > 0;
                    const isHl =
                      highlightedSpot?.kind === 'berry' && highlightedSpot.id === node.id;
                    return (
                      <button
                        key={node.id}
                        type="button"
                        onClick={() =>
                          handleInspectSpot({ kind: 'berry', id: node.id }, node.x, node.y)
                        }
                        className={`w-full px-3.5 py-2 text-left transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                          isHl ? 'bg-amber-100/80' : 'hover:bg-[#EFE6D2]/80'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className="w-6 h-6 rounded-full flex items-center justify-center shrink-0"
                            style={{ backgroundColor: berry?.color || '#10B981' }}
                          >
                            <Cherry className="w-3.5 h-3.5 text-white" />
                          </span>
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-[#3D2E22] truncate">
                              {berry?.name || node.berryId}
                            </div>
                            <div className="text-[11px] text-[#7A6652] tabular-nums">
                              Titik ({Math.round(node.x / PX_PER_METER)} m,{' '}
                              {Math.round(node.y / PX_PER_METER)} m)
                            </div>
                          </div>
                        </div>
                        <span
                          className={`text-[11px] font-semibold whitespace-nowrap shrink-0 ${
                            isPicked ? 'text-[#8C6D46]' : 'text-emerald-700'
                          }`}
                        >
                          {isPicked ? 'Tumbuh' : 'Siap'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Daftar Pokémon Liar di Area */}
            <div>
              <h4 className="flex items-center gap-2 text-xs font-bold text-[#3D2E22] mb-2">
                <Sparkles className="w-3.5 h-3.5 text-[#B45309]" />
                <span>Pokémon di Wilayah Ini ({selectedArea.spawns.length})</span>
              </h4>
              {selectedArea.spawns.length === 0 ? (
                <p className="text-xs text-[#7A6652] px-3.5 py-2.5 rounded-xl bg-[#F7F1E3]/60 border border-[#E5D8BC]">
                  {selectedAreaId === 'area_3d'
                    ? 'Belum ada Pokémon liar di wilayah ini.'
                    : selectedAreaId === 'area_1c'
                      ? 'Zona aman eksplorasi damai tanpa Pokémon liar.'
                      : 'Jalur aman tanpa Pokémon liar.'}
                </p>
              ) : (
                <>
                  <div className="flex items-center gap-1 p-1 rounded-lg bg-[#EFE8D8] mb-2.5">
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
                          className={`flex-1 px-2 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap tabular-nums cursor-pointer ${
                            active
                              ? 'bg-[#3D2E22] text-[#FFFDF8] shadow-xs'
                              : 'text-[#5A4634] hover:text-[#3D2E22]'
                          }`}
                        >
                          {opt.label} ({count})
                        </button>
                      );
                    })}
                  </div>
                  {visibleSelectedSpawns.length === 0 ? (
                    <p className="text-xs text-[#7A6652] px-3.5 py-2.5 rounded-xl bg-[#F7F1E3]/60 border border-[#E5D8BC]">
                      {`Tidak ada Pokémon kategori ${mapCategoryFilter === 'ALL' ? '' : getPokemonCategoryLabel(mapCategoryFilter)} di area ini.`}
                    </p>
                  ) : (
                    <div className="divide-y divide-[#EDE3CE] rounded-xl border border-[#E5D8BC] bg-[#F7F1E3]/45 overflow-hidden">
                      {visibleSelectedSpawns.map((spawn) => {
                        const species = POKEMON_SPECIES[spawn.speciesId];
                        if (!species) return null;
                        const isCaught = caughtSet.has(species.id);
                        const catLabel = getPokemonCategoryLabel(species.category);
                        const center = getSpawnCentroid(spawn);
                        const isHl =
                          highlightedSpot?.kind === 'spawn' &&
                          highlightedSpot.id === spawn.spawnId;
                        return (
                          <button
                            key={spawn.spawnId}
                            type="button"
                            onClick={() =>
                              handleInspectSpot(
                                { kind: 'spawn', id: spawn.spawnId },
                                center.x,
                                center.y
                              )
                            }
                            className={`w-full flex items-center justify-between gap-2 px-3 py-2 text-left transition-colors cursor-pointer ${
                              isHl ? 'bg-amber-100/80' : 'hover:bg-[#EFE6D2]/80'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <img
                                src={species.spritePath}
                                alt={species.name}
                                referrerPolicy="no-referrer"
                                className="w-8 h-8 object-contain shrink-0"
                              />
                              <div className="min-w-0">
                                <div className="text-xs font-semibold text-[#3D2E22] truncate">
                                  {species.name}
                                </div>
                                <div className="text-[11px] text-[#7A6652] tabular-nums">
                                  Lv. {spawn.level} ·{' '}
                                  <span
                                    className="font-semibold"
                                    style={{ color: getPokemonCategoryColor(catLabel) }}
                                  >
                                    {catLabel}
                                  </span>
                                  {spawn.uncatchable ? ' · Spesial' : ''}
                                </div>
                              </div>
                            </div>
                            <span
                              className={`text-[11px] font-semibold whitespace-nowrap ${
                                isCaught ? 'text-emerald-700' : 'text-[#8C6D46]'
                              }`}
                            >
                              {isCaught ? 'Dimiliki' : 'Sorot'}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};
