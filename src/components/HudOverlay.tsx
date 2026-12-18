import React from 'react';
import {
  Backpack,
  BookOpen,
  Clock,
  Coins,
  FastForward,
  Map as MapIcon,
  Maximize2,
  Minimize2,
  Pause,
  ScrollText,
  SlidersHorizontal,
  Smartphone,
  Swords,
  Trophy,
  Tv,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { AREAS, DAYS_PER_SEASON } from '../data/gameData';
import { countClaimableQuests } from '../data/quests';
import {
  ActiveModal,
  CoopPartyState,
  GameStateData,
  SaveSlotSummary,
  SpeedMultiplier,
  TrainerCharacterId,
  TrainerProfile,
  ZoomLevel,
} from '../types/game';
import { SEASON_NAMES } from '../utils/saveManager';
import { getCachedTrainerHead } from '../utils/imageCache';

const TrainerHeadAvatar: React.FC<{ characterId: TrainerCharacterId }> = ({ characterId }) => {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);

  React.useEffect(() => {
    let animId = 0;
    const render = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const head = getCachedTrainerHead(characterId);
      if (head && head.width > 0 && head.height > 0) {
        canvas.width = 40;
        canvas.height = 40;
        ctx.clearRect(0, 0, 40, 40);
        const scale = Math.max(40 / head.width, 40 / head.height);
        const dw = head.width * scale;
        const dh = head.height * scale;
        const dx = (40 - dw) / 2;
        const dy = (40 - dh) / 2;
        ctx.drawImage(head, dx, dy, dw, dh);
      } else {
        animId = requestAnimationFrame(render);
      }
    };
    render();
    return () => cancelAnimationFrame(animId);
  }, [characterId]);

  return (
    <div className="w-10 h-10 rounded-lg bg-[#FFFDF8] border border-[#D9CCB4] flex items-center justify-center shrink-0 overflow-hidden">
      <canvas ref={canvasRef} className="w-9 h-9 object-contain" />
    </div>
  );
};

interface HudOverlayProps {
  gameState: GameStateData;
  slotSummaries: SaveSlotSummary[];
  zoomLevel: ZoomLevel;
  autoPlayStatus: string | null;
  proximityPrompt: { label: string; action: () => void } | null;
  toastMessage: string | null;
  onlineCount: number;
  trainerProfile: TrainerProfile | null;
  coopParty: CoopPartyState | null;
  currentUid: string | null;
  smartphoneMode: boolean;
  isFullscreen: boolean;
  onToggleSmartphoneMode: () => void;
  onToggleFullscreen: () => void;
  onLeaveCoopParty: () => void;
  onSetZoom: (zoom: ZoomLevel) => void;
  onToggleAutoPlay: () => void;
  onSetSpeed: (speed: SpeedMultiplier) => void;
  onOpenModal: (modal: ActiveModal) => void;
  onOpenEncyclopedia: () => void;
  hasClaimableTournamentPrize?: boolean;
  muted: boolean;
  masterVolume: number;
  onToggleMute: () => void;
  onSetMasterVolume: (level: number) => void;
}

const SPEED_OPTIONS: SpeedMultiplier[] = [0.5, 1, 2];
const ZOOM_OPTIONS: ZoomLevel[] = [0.5, 0.75, 1, 1.5];

export const HudOverlay: React.FC<HudOverlayProps> = ({
  gameState,
  slotSummaries,
  zoomLevel,
  autoPlayStatus,
  proximityPrompt,
  toastMessage,
  onlineCount,
  trainerProfile,
  coopParty,
  currentUid,
  smartphoneMode,
  isFullscreen,
  onToggleSmartphoneMode,
  onToggleFullscreen,
  onLeaveCoopParty,
  onSetZoom,
  onToggleAutoPlay,
  onSetSpeed,
  onOpenModal,
  onOpenEncyclopedia,
  hasClaimableTournamentPrize,
  muted,
  masterVolume,
  onToggleMute,
  onSetMasterVolume,
}) => {
  const [isVolumeOpen, setIsVolumeOpen] = React.useState(false);
  const volumePopoverRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    if (!isVolumeOpen) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (volumePopoverRef.current && !volumePopoverRef.current.contains(e.target as Node)) {
        setIsVolumeOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsVolumeOpen(false);
      }
    };
    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isVolumeOpen]);

  const coopPartner = coopParty?.members.find((m) => m.uid !== currentUid);
  const area = AREAS[gameState.areaId];
  const claimableQuestCount = countClaimableQuests(gameState.quests, gameState.totalDays);

  const hour = Math.floor(gameState.minuteOfDay / 60) % 24;
  const minute = Math.floor(gameState.minuteOfDay % 60);
  const clockStr = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
  const seasonName = SEASON_NAMES[gameState.seasonIndex % 4];
  const filledSlotsCount = slotSummaries.filter((s) => !s.empty).length;
  const activeSlotLabel = gameState.slotIndex ? `Slot ${gameState.slotIndex}` : 'Simpanan JSON';
  const volumePct = Math.round(masterVolume * 100);
  const effectiveBoost = (masterVolume * 1.75).toFixed(2);

  return (
    <div className="fixed inset-0 z-10 pointer-events-none flex flex-col justify-between p-3 sm:p-4">
      {/* BARIS ATAS HUD */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        {/* POJOK KIRI ATAS: Nama Player, Ringkasan Slot Save & Status Tim Co-op */}
        <div className="pointer-events-auto flex flex-col items-start gap-2">
          <div className="bg-[#F7F1E3]/95 border border-[#D9CCB4] rounded-xl shadow-md px-3.5 py-2.5 max-w-md sm:max-w-lg">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <TrainerHeadAvatar characterId={gameState.characterId || 'ash'} />
                <div className="min-w-0">
                  <div className="font-display text-sm font-bold text-[#4A3728] truncate">
                    {gameState.playerName}
                  </div>
                  <div className="text-xs text-[#7A6652] truncate">
                    Area {area.code} · {area.name}
                  </div>
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="text-xs font-semibold text-[#4A3728] tabular-nums">
                  {trainerProfile ? `${trainerProfile.pvpRating} Poin PvP` : activeSlotLabel}
                </div>
                <div className="text-[16.5px] leading-snug text-[#7A6652] tabular-nums">
                  {trainerProfile
                    ? `${trainerProfile.wins}M / ${trainerProfile.losses}K`
                    : `${filledSlotsCount}/3 slot terisi`}
                </div>
              </div>
            </div>
          </div>

          {/* Tombol Ikon Mode Smartphone di bawah HUD Nama */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleSmartphoneMode}
              title={smartphoneMode ? 'Kembali ke Mode Desktop' : 'Mode Smartphone (Teks 0.6×)'}
              aria-label={smartphoneMode ? 'Kembali ke Mode Desktop' : 'Mode Smartphone (Teks 0.6×)'}
              aria-pressed={smartphoneMode}
              className={`w-10 h-10 rounded-xl border shadow-md flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                smartphoneMode
                  ? 'bg-[#2F855A] border-[#276749] text-white'
                  : 'bg-[#F7F1E3]/95 border-[#D9CCB4] text-[#4A3728] hover:bg-[#EFE6D2]'
              }`}
            >
              <Smartphone className="w-4 h-4" />
            </button>
          </div>

          {coopPartner && (
            <div className="bg-[#F7F1E3]/95 border border-[#2F855A] rounded-xl shadow-md px-3 py-1.5 flex items-center gap-2.5 text-xs">
              <Users className="w-3.5 h-3.5 text-[#2F855A] shrink-0" />
              <span className="font-semibold text-[#4A3728]">
                Tim Battle Co-op · Rekan: {coopPartner.displayName}
              </span>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onLeaveCoopParty();
                }}
                className="px-2 py-0.5 rounded-md bg-[#EFE6D2] border border-[#D9CCB4] text-xs font-semibold text-[#D94E41] hover:bg-[#FEE2E2] cursor-pointer whitespace-nowrap"
              >
                Bubarkan
              </button>
            </div>
          )}
        </div>

        {/* POJOK KANAN ATAS: Musim/Hari/Jam/Koin + Menu Tas & PvP */}
        <div className="pointer-events-auto flex flex-col items-end gap-2">
          <div className="bg-[#F7F1E3]/95 border border-[#D9CCB4] rounded-xl shadow-md px-3.5 py-2 flex flex-wrap items-center gap-3 sm:gap-4 text-xs">
            <div className="flex items-center gap-1.5 text-[#4A3728] font-medium tabular-nums">
              <Clock className="w-3.5 h-3.5 text-[#7A6652]" />
              <span>
                Musim {seasonName} · Hari {gameState.day}/{DAYS_PER_SEASON} · {clockStr}
              </span>
            </div>
            <span className="text-[#D9CCB4]" aria-hidden="true">
              |
            </span>
            <div className="flex items-center gap-1.5 font-bold text-[#B45309] tabular-nums">
              <Coins className="w-3.5 h-3.5" />
              <span>{gameState.coins.toLocaleString('id-ID')} Koin</span>
            </div>
          </div>

          <div className="flex flex-col items-end gap-1.5">
            <div className="flex items-center justify-end gap-1.5 bg-[#F7F1E3]/95 border border-[#D9CCB4] rounded-xl shadow-md p-1.5">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onOpenModal({ type: 'BAG' });
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#4A3728] text-[#FFFBEB] text-xs font-semibold hover:bg-[#3A2B1F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Backpack className="w-3.5 h-3.5 text-[#FBBF24]" />
                <span>Tas</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onOpenModal({ type: 'Q_AND_T' });
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                  claimableQuestCount > 0 || hasClaimableTournamentPrize
                    ? 'bg-[#2F855A] text-white hover:bg-[#276749]'
                    : 'bg-[#D97706] text-white hover:bg-[#B45309]'
                }`}
              >
                <Trophy className="w-3.5 h-3.5 text-[#FBBF24]" />
                <span>
                  {claimableQuestCount > 0 || hasClaimableTournamentPrize
                    ? `Q and T (${claimableQuestCount > 0 ? claimableQuestCount : 'Klaim'})`
                    : 'Q and T'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onOpenModal({ type: 'LEADERBOARD' });
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2563EB] text-white text-xs font-semibold hover:bg-[#1D4ED8] transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
              >
                <Users className="w-3.5 h-3.5 text-white" />
                <span>Connect ({onlineCount})</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-1.5">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onOpenEncyclopedia();
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#F7F1E3]/95 border border-[#D9CCB4] shadow-md text-xs font-semibold text-[#4A3728] hover:bg-[#EFE6D2] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5 text-[#D94E41]" />
                <span>Ensiklopedia</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onOpenModal({ type: 'WORLD_MAP' });
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#F7F1E3]/95 border border-[#D9CCB4] shadow-md text-xs font-semibold text-[#4A3728] hover:bg-[#EFE6D2] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <MapIcon className="w-3.5 h-3.5 text-[#2F855A]" />
                <span>Peta</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* TOAST PEMBERITAHUAN SINGKAT */}
      {toastMessage && (
        <div className="self-center px-4 py-2 rounded-lg bg-[#4A3728] text-[#FFFBEB] text-xs font-semibold shadow-lg text-center max-w-[90vw]">
          {toastMessage}
        </div>
      )}

      {/* BARIS BAWAH HUD */}
      <div className="grid grid-cols-1 sm:grid-cols-3 items-end gap-3">
        {/* POJOK KIRI BAWAH: Tombol Fullscreen + Play Otomatis + Opsi Speed */}
        <div className="pointer-events-auto justify-self-start flex flex-col items-start gap-2">
          <button
            type="button"
            onClick={onToggleFullscreen}
            title={isFullscreen ? 'Keluar Layar Penuh' : 'Layar Penuh'}
            aria-label={isFullscreen ? 'Keluar Layar Penuh' : 'Layar Penuh'}
            aria-pressed={isFullscreen}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border shadow-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              isFullscreen
                ? 'bg-[#4A3728] border-[#3A2B1F] text-[#FFFBEB]'
                : 'bg-[#F7F1E3]/95 border-[#D9CCB4] text-[#4A3728] hover:bg-[#EFE6D2]'
            }`}
          >
            {isFullscreen ? (
              <Minimize2 className="w-4 h-4 shrink-0" />
            ) : (
              <Maximize2 className="w-4 h-4 shrink-0" />
            )}
            <span>{isFullscreen ? 'Keluar Layar Penuh' : 'Layar Penuh'}</span>
          </button>

          <div className="bg-[#F7F1E3]/95 border border-[#D9CCB4] rounded-xl shadow-md p-2 space-y-1.5">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onToggleAutoPlay();
              }}
            className={`w-full inline-flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              gameState.autoPlay
                ? 'bg-[#2F855A] border-[#276749] text-white'
                : 'bg-[#EFE6D2] border-[#D9CCB4] text-[#4A3728] hover:bg-[#E5D8BC]'
            }`}
          >
            <span className="inline-flex items-center gap-1.5">
              {gameState.autoPlay ? (
                <FastForward className="w-3.5 h-3.5" />
              ) : (
                <Pause className="w-3.5 h-3.5" />
              )}
              <span>{gameState.autoPlay ? 'Play Otomatis: Aktif' : 'Play Otomatis: Mati'}</span>
            </span>
          </button>

          {gameState.autoPlay && autoPlayStatus && (
            <div className="px-1 text-[16.5px] leading-snug font-medium text-[#2F855A] truncate max-w-[340px]">
              {autoPlayStatus}
            </div>
          )}

          {/* Opsi Speed di bawah Play Otomatis */}
          <div className="flex flex-wrap items-center gap-1 pt-0.5">
            <span className="text-[16.5px] leading-snug font-semibold text-[#7A6652] px-1">Speed</span>
            {SPEED_OPTIONS.map((spd) => {
              const active = gameState.speedMultiplier === spd;
              return (
                <button
                  key={spd}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onSetSpeed(spd);
                  }}
                  className={`px-2 py-1 rounded-md text-xs font-bold tabular-nums transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#D94E41] text-white shadow-sm'
                      : 'bg-[#EFE6D2] text-[#4A3728] hover:bg-[#E5D8BC]'
                  }`}
                >
                  {spd.toFixed(1)}x
                </button>
              );
            })}
          </div>
          </div>
        </div>

        {/* BAWAH TENGAH: Prompt Interaksi Kontekstual */}
        <div className="pointer-events-auto justify-self-center">
          {proximityPrompt && (
            <button
              type="button"
              onClick={proximityPrompt.action}
              className="px-4 py-2.5 rounded-xl bg-[#D94E41] text-white text-xs sm:text-sm font-semibold shadow-lg hover:bg-[#C03E32] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {proximityPrompt.label}
            </button>
          )}
        </div>

        {/* POJOK KANAN BAWAH: Kontrol Suara (Di Atas Iklan Pokémon) + Iklan Pokémon + Menu Zoom */}
        <div className="pointer-events-auto justify-self-end flex flex-col items-end gap-2">
          {/* Kontrol Suara + Popover Slider Volume */}
          <div ref={volumePopoverRef} className="relative flex flex-col items-end">
            {isVolumeOpen && (
              <div
                role="dialog"
                aria-label="Pengaturan Volume Suara"
                className="absolute bottom-full right-0 mb-2 w-72 max-w-[calc(100vw-2rem)] rounded-xl bg-[#F7F1E3]/98 border border-[#D9CCB4] shadow-xl p-3.5 space-y-3 z-20"
              >
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#D9CCB4]/80">
                  <div>
                    <div className="font-display text-xs font-bold text-[#4A3728]">
                      Pengaturan Suara
                    </div>
                    <div className="text-[11px] text-[#7A6652] tabular-nums">
                      Daya suara: {volumePct}% ({effectiveBoost}×)
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-bold text-[#D94E41] tabular-nums">
                      {volumePct}%
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setIsVolumeOpen(false);
                      }}
                      aria-label="Tutup pengatur volume"
                      className="p-1.5 rounded-lg bg-[#EFE6D2] border border-[#D9CCB4] text-[#4A3728] hover:bg-[#E5D8BC] cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={volumePct}
                    aria-label="Penggeser Volume Game"
                    onChange={(e) => onSetMasterVolume(Number(e.target.value) / 100)}
                    className="w-full h-2.5 rounded-lg appearance-none cursor-pointer bg-[#EFE6D2] accent-[#D94E41]"
                  />

                  <div className="flex items-center justify-between gap-1">
                    {[0, 25, 50, 75, 100].map((preset) => {
                      const isSel = volumePct === preset;
                      return (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => {
                            onSetMasterVolume(preset / 100);
                            if (!muted && preset > 0) soundEngine.playClick();
                          }}
                          className={`flex-1 py-1.5 rounded-lg text-xs font-bold tabular-nums transition-colors cursor-pointer ${
                            isSel
                              ? 'bg-[#4A3728] text-[#FFFBEB]'
                              : 'bg-[#EFE6D2] border border-[#D9CCB4] text-[#4A3728] hover:bg-[#E5D8BC]'
                          }`}
                        >
                          {preset}%
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      const willUnmute = muted;
                      onToggleMute();
                      if (willUnmute) soundEngine.playClick();
                    }}
                    className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      muted
                        ? 'bg-[#D94E41] text-white hover:bg-[#C03E32]'
                        : 'bg-[#EFE6D2] border border-[#D9CCB4] text-[#4A3728] hover:bg-[#E5D8BC]'
                    }`}
                  >
                    {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                    <span>{muted ? 'Aktifkan' : 'Bisukan'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => soundEngine.playPortalChime()}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#2F855A] text-white text-xs font-bold hover:bg-[#276749] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Uji Suara</span>
                  </button>
                </div>
              </div>
            )}

            <div className="inline-flex items-center rounded-xl bg-[#F7F1E3]/95 border border-[#D9CCB4] shadow-md overflow-hidden">
              <button
                type="button"
                onClick={() => {
                  const willUnmute = muted;
                  onToggleMute();
                  if (willUnmute) soundEngine.playClick();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-[#4A3728] hover:bg-[#EFE6D2] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                title={muted ? 'Aktifkan suara game' : 'Bisukan suara game'}
              >
                {muted ? (
                  <VolumeX className="w-4 h-4 text-[#D94E41]" />
                ) : (
                  <Volume2 className="w-4 h-4 text-[#2F855A]" />
                )}
                <span>{muted ? 'Suara Bisu' : 'Suara Aktif'}</span>
                <span className="text-[#7A6652] tabular-nums">· {volumePct}%</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setIsVolumeOpen((prev) => !prev);
                }}
                aria-expanded={isVolumeOpen}
                aria-label="Atur Volume Suara"
                title="Atur Volume Suara"
                className={`inline-flex items-center justify-center px-2.5 py-1.5 border-l border-[#D9CCB4] transition-colors cursor-pointer ${
                  isVolumeOpen
                    ? 'bg-[#4A3728] text-[#FFFBEB]'
                    : 'text-[#4A3728] hover:bg-[#EFE6D2]'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Menu Iklan Pokémon */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onOpenModal({ type: 'CODE_AD' });
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F7F1E3]/95 border border-[#D9CCB4] text-[#4A3728] hover:bg-[#EFE6D2] hover:border-[#D97706] shadow-md text-xs font-bold transition-all hover:scale-102 cursor-pointer whitespace-nowrap shrink-0"
            title="Buka Menu Iklan Pokémon"
          >
            <Tv className="w-4 h-4 text-[#D97706]" />
            <span>Iklan Pokémon</span>
          </button>

          {/* Menu Zoom */}
          <div className="bg-[#F7F1E3]/95 border border-[#D9CCB4] rounded-xl shadow-md p-1.5 flex flex-wrap items-center gap-1">
            <span className="text-[16.5px] leading-snug font-semibold text-[#7A6652] px-1.5">Zoom</span>
            {ZOOM_OPTIONS.map((z) => {
              const active = zoomLevel === z;
              return (
                <button
                  key={z}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onSetZoom(z);
                  }}
                  className={`px-2 py-1 rounded-md text-xs font-bold tabular-nums transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#D94E41] text-white shadow-sm'
                      : 'bg-[#EFE6D2] text-[#4A3728] hover:bg-[#E5D8BC]'
                  }`}
                >
                  {z.toFixed(2)}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
