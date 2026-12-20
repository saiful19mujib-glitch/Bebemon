import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Backpack,
  Clock,
  Flag,
  Handshake,
  Shield,
  Sparkles,
  Swords,
  Trophy,
} from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import {
  getPokemonCategoryBySpeciesId,
  getPokemonDisplayScale,
  getPokemonCategoryColor,
  getPokemonCategoryLabel,
  getTypeBadgeColor,
} from '../data/gameData';
import {
  computePvpEffectiveness,
  createDefaultRemoteImproveState,
  getEffectiveStagePokemon,
} from '../shared/pvpRules';
import { TOURNAMENT_MAX_TURNS } from '../shared/tournamentRules';
import {
  GameStateData,
  ImproveCardId,
  PvpBattleActionPayload,
  PvpBattlePokemon,
  PvpBattleState,
  RemoteSideImproveState,
} from '../types/game';
import { FaintingVisualCue } from './FaintingVisualCue';
import { RemoteBerryBagPanel, RemoteImprovePanel } from './RemoteBattleActionPanels';

interface PvpArenaOverlayProps {
  battle: PvpBattleState;
  gameState: GameStateData;
  isSubmitting?: boolean;
  onSelectMove: (moveIndex: number) => void;
  onSelectSwitch: (targetIndex: number) => void;
  onUseBerry: (berryId: string) => void;
  onActivateImprove: (
    payload: Extract<PvpBattleActionPayload, { kind: 'IMPROVE' }>,
    costs?: { cardId?: ImproveCardId }
  ) => void;
  onForfeit: () => void;
  onCloseEnded: () => void;
}

const FAINT_HOLD_DURATION_MS = 5000;

type StageSideSnapshot = {
  pokemon: PvpBattlePokemon | null;
  mode: 'HYPER' | 'FUSION' | 'MEGA' | 'NORMAL';
  improve: RemoteSideImproveState;
  aliveCount: number;
};

export const PvpArenaOverlay: React.FC<PvpArenaOverlayProps> = ({
  battle,
  gameState,
  isSubmitting = false,
  onSelectMove,
  onSelectSwitch,
  onUseBerry,
  onActivateImprove,
  onForfeit,
  onCloseEnded,
}) => {
  const [subTab, setSubTab] = useState<'MOVES' | 'IMPROVE' | 'BAG' | 'SWITCH'>('MOVES');
  const [secondsLeft, setSecondsLeft] = useState<number>(25);
  const [faintProgress, setFaintProgress] = useState<number>(0);
  const [faintHold, setFaintHold] = useState<{
    startedAt: number;
    durationMs: number;
    selfSnapshot: StageSideSnapshot | null;
    oppSnapshot: StageSideSnapshot | null;
  } | null>(null);

  useEffect(() => {
    const updateTimer = () => {
      const rem = Math.max(0, Math.ceil((battle.turnDeadlineAt - Date.now()) / 1000));
      setSecondsLeft(rem);
    };
    updateTimer();
    const id = window.setInterval(updateTimer, 250);
    return () => window.clearInterval(id);
  }, [battle.turnDeadlineAt, battle.turnNumber]);

  const selfImprove = battle.self.improve || createDefaultRemoteImproveState();
  const oppImprove = battle.opponent.improve || createDefaultRemoteImproveState();

  const selfStage = getEffectiveStagePokemon(battle.self.team, battle.self.activeIndex, selfImprove);
  const oppStage = getEffectiveStagePokemon(
    battle.opponent.team,
    battle.opponent.activeIndex,
    oppImprove
  );

  const selfAliveCount = battle.self.team.filter((p) => p.hp > 0).length;
  const oppAliveCount = battle.opponent.team.filter((p) => p.hp > 0).length;

  const liveSelfSnapshot: StageSideSnapshot = {
    pokemon: selfStage.pokemon ?? null,
    mode: selfStage.mode,
    improve: selfImprove,
    aliveCount: selfAliveCount,
  };
  const liveOppSnapshot: StageSideSnapshot = {
    pokemon: oppStage.pokemon ?? null,
    mode: oppStage.mode,
    improve: oppImprove,
    aliveCount: oppAliveCount,
  };

  const prevStageRef = useRef<{
    roomId: string;
    self: StageSideSnapshot;
    opp: StageSideSnapshot;
  } | null>(null);
  const seenEventKeyRef = useRef<string>('');
  const endedSoundRoomRef = useRef<string>('');
  const faintHoldRef = useRef(faintHold);
  faintHoldRef.current = faintHold;
  const liveSnapshotsRef = useRef({
    roomId: battle.roomId,
    self: liveSelfSnapshot,
    opp: liveOppSnapshot,
  });
  liveSnapshotsRef.current = {
    roomId: battle.roomId,
    self: liveSelfSnapshot,
    opp: liveOppSnapshot,
  };

  const eventKey = `${battle.roomId}|t${battle.turnNumber}|p${battle.phase}|e${battle.events.length}|${battle.events
    .map((e) => `${e.kind}:${e.actorUid}:${e.targetUid || ''}:${e.fainted ? 1 : 0}:${e.switchedToName || ''}`)
    .join(',')}`;

  useEffect(() => {
    if (prevStageRef.current?.roomId !== battle.roomId) {
      prevStageRef.current = {
        roomId: battle.roomId,
        self: liveSelfSnapshot,
        opp: liveOppSnapshot,
      };
      seenEventKeyRef.current = eventKey;
      setFaintHold(null);
      setFaintProgress(0);
      return;
    }

    if (seenEventKeyRef.current !== eventKey) {
      seenEventKeyRef.current = eventKey;
      const selfFaintedEv = battle.events.some(
        (e) => e.kind === 'ATTACK' && e.fainted && e.targetUid === battle.self.uid
      );
      const oppFaintedEv = battle.events.some(
        (e) => e.kind === 'ATTACK' && e.fainted && e.targetUid === battle.opponent.uid
      );

      if (selfFaintedEv || oppFaintedEv) {
        const prevSelf = prevStageRef.current.self;
        const prevOpp = prevStageRef.current.opp;

        const frozenSelf: StageSideSnapshot | null = selfFaintedEv
          ? {
              ...(prevSelf.pokemon ? prevSelf : liveSelfSnapshot),
              pokemon: (prevSelf.pokemon || liveSelfSnapshot.pokemon)
                ? { ...(prevSelf.pokemon || liveSelfSnapshot.pokemon)!, hp: 0 }
                : null,
            }
          : null;

        const fallbackFaintedOpp =
          prevOpp.pokemon ||
          battle.opponent.team.find((p) => p.hp <= 0) ||
          liveOppSnapshot.pokemon;
        const frozenOpp: StageSideSnapshot | null = oppFaintedEv
          ? {
              ...(prevOpp.pokemon ? prevOpp : liveOppSnapshot),
              pokemon: fallbackFaintedOpp ? { ...fallbackFaintedOpp, hp: 0 } : null,
            }
          : null;

        soundEngine.playFaint();
        setFaintProgress(0);
        setFaintHold({
          startedAt: performance.now(),
          durationMs: FAINT_HOLD_DURATION_MS,
          selfSnapshot: frozenSelf,
          oppSnapshot: frozenOpp,
        });
        return;
      }

      if (!faintHoldRef.current) {
        prevStageRef.current = {
          roomId: battle.roomId,
          self: liveSelfSnapshot,
          opp: liveOppSnapshot,
        };
      }
    } else if (!faintHoldRef.current) {
      prevStageRef.current = {
        roomId: battle.roomId,
        self: liveSelfSnapshot,
        opp: liveOppSnapshot,
      };
    }
  }, [eventKey, battle.roomId, battle.self.uid, battle.opponent.uid, battle.events]);

  useEffect(() => {
    if (!faintHold) {
      setFaintProgress(0);
      return;
    }

    let rafId = 0;
    const tick = () => {
      const elapsed = performance.now() - faintHold.startedAt;
      const pct = Math.min(1, elapsed / Math.max(1, faintHold.durationMs));
      setFaintProgress(pct);
      if (elapsed >= faintHold.durationMs) {
        prevStageRef.current = {
          roomId: liveSnapshotsRef.current.roomId,
          self: liveSnapshotsRef.current.self,
          opp: liveSnapshotsRef.current.opp,
        };
        setFaintHold(null);
        setFaintProgress(0);
        return;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [faintHold]);

  const selfFainting = Boolean(faintHold?.selfSnapshot);
  const oppFainting = Boolean(faintHold?.oppSnapshot);
  const isFaintHolding = Boolean(faintHold);

  const displayedSelf = faintHold?.selfSnapshot ?? liveSelfSnapshot;
  const displayedOpp = faintHold?.oppSnapshot ?? liveOppSnapshot;

  const selfActive = displayedSelf.pokemon;
  const selfBase = selfStage.basePokemon || battle.self.team[battle.self.activeIndex] || battle.self.team[0];
  const oppActive = displayedOpp.pokemon;

  const selfHpPct = selfActive
    ? Math.max(0, Math.min(100, (selfActive.hp / Math.max(1, selfActive.maxHp)) * 100))
    : 0;
  const oppHpPct = oppActive
    ? Math.max(0, Math.min(100, (oppActive.hp / Math.max(1, oppActive.maxHp)) * 100))
    : 0;

  const mustSwitch = battle.self.submittedAction === 'NEED_SWITCH' && !isFaintHolding;
  const waitingOpp = battle.self.submittedAction === 'READY' && !isFaintHolding;
  const actionLocked = waitingOpp || isSubmitting || isFaintHolding;
  const rawEnded = battle.phase === 'ENDED';
  const isEnded = rawEnded && !isFaintHolding;
  const isTourney = Boolean(battle.isTournament);
  const isDraw = rawEnded && Boolean(battle.isDraw);
  const didWin = rawEnded && !isDraw && battle.winnerUid === battle.self.uid;
  const maxTurns = battle.maxTurns || TOURNAMENT_MAX_TURNS;

  useEffect(() => {
    if (isEnded && endedSoundRoomRef.current !== battle.roomId) {
      endedSoundRoomRef.current = battle.roomId;
      if (didWin) {
        soundEngine.playVictory();
      } else if (!isDraw) {
        soundEngine.playDefeat();
      }
    }
  }, [isEnded, battle.roomId, didWin, isDraw]);

  return (
    <div className="fixed inset-0 z-50 flex items-stretch justify-stretch bg-[#2B2118]/90 p-0">
      <div className="w-full h-[100dvh] max-w-none max-h-none bg-[#F7F1E3] border-0 rounded-none shadow-2xl overflow-hidden flex flex-col">
        {/* Header Arena PvP */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-[#EFE6D2] border-b border-[#D9CCB4] shrink-0">
          <div className="flex items-center gap-2">
            {isTourney ? (
              <Trophy className="w-4 h-4 text-[#D97706]" />
            ) : (
              <Swords className="w-4 h-4 text-[#D94E41]" />
            )}
            <span className="font-display text-xs sm:text-sm font-bold text-[#4A3728]">
              {isTourney
                ? `Turnamen 6v6 · Laga #${battle.tournamentMatchNumber || 1}/10 · Putaran ${Math.min(battle.turnNumber, maxTurns)}/${maxTurns}`
                : `Duel PvP Real-Time · Giliran #${battle.turnNumber}`}
            </span>
          </div>
          <div className="flex items-center gap-3">
            {!isEnded && !isTourney && (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4A3728] tabular-nums">
                <Clock className="w-3.5 h-3.5 text-[#D97706]" />
                <span>{secondsLeft} dtk</span>
              </span>
            )}
            {!isEnded && isTourney && (
              <span className="px-2.5 py-0.5 rounded-md bg-[#FFFDF8] border border-[#D9CCB4] text-xs font-bold text-[#7A6652] tabular-nums">
                Seri otomatis jika &gt; {maxTurns} putaran
              </span>
            )}
            {!isEnded && !isFaintHolding && (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => {
                  soundEngine.playClick();
                  onForfeit();
                }}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-[#FFFDF8] border border-[#D9CCB4] text-xs font-semibold text-[#D94E41] hover:bg-[#FEE2E2] disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Flag className="w-3.5 h-3.5" />
                <span>Menyerah</span>
              </button>
            )}
          </div>
        </div>

        {/* Panggung Pertarungan PvP */}
        <div className="relative min-h-0 flex-1 bg-gradient-to-b from-[#DCEAD2] via-[#E9E4C9] to-[#DDD0B3] px-4 py-3 sm:px-6 sm:py-4 flex flex-col justify-between gap-3 overflow-visible">
          {/* Baris Atas: Kartu Status Player (Kiri), Sprite Lawan (Kanan) */}
          <div className="flex items-start justify-between gap-3">
            {/* Kartu Status Kita */}
            <div className="w-72 sm:w-96 bg-[#F7F1E3]/95 border border-[#D9CCB4] rounded-xl p-2.5 shadow-sm">
              <div className="flex items-center justify-between gap-2 text-xs text-[#7A6652] mb-1 tabular-nums">
                <span className="font-semibold text-[#4A3728] truncate">{battle.self.displayName}</span>
                <span className="shrink-0">
                  {battle.self.pvpRating} Poin · Tim {selfAliveCount}/{battle.self.team.length}
                </span>
              </div>
              {selfActive && (
                <>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-xs sm:text-sm font-bold text-[#4A3728] truncate">
                      {selfActive.name}
                    </span>
                    {(() => {
                      const selfCatLabel =
                        displayedSelf.mode === 'HYPER'
                          ? 'Hyper'
                          : displayedSelf.mode === 'FUSION'
                          ? 'Fusion'
                          : displayedSelf.mode === 'MEGA'
                          ? 'Mega'
                          : getPokemonCategoryLabel(getPokemonCategoryBySpeciesId(selfActive.speciesId));
                      return (
                        <span className="text-xs font-bold text-[#4A3728] tabular-nums shrink-0">
                          Lv.{selfActive.level} ·{' '}
                          <span style={{ color: getPokemonCategoryColor(selfCatLabel) }}>
                            {selfCatLabel}
                          </span>
                        </span>
                      );
                    })()}
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 mt-1">
                    {selfActive.types.map((t) => (
                      <span
                        key={t}
                        className="px-1.5 py-0.5 rounded text-[13px] leading-tight font-bold text-white"
                        style={{ backgroundColor: getTypeBadgeColor(t) }}
                      >
                        {t}
                      </span>
                    ))}
                    <span className="ml-auto text-xs font-semibold text-[#4A3728] tabular-nums">
                      HP {selfActive.hp}/{selfActive.maxHp}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full bg-[#EFE6D2] rounded-full overflow-hidden border border-[#D9CCB4]">
                    <div
                      className={`h-full transition-all duration-300 ${
                        selfHpPct > 50 ? 'bg-[#2F855A]' : selfHpPct > 20 ? 'bg-[#D97706]' : 'bg-[#D94E41]'
                      }`}
                      style={{ width: `${selfHpPct}%` }}
                    />
                  </div>
                  {displayedSelf.mode !== 'NORMAL' && (
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {displayedSelf.mode === 'MEGA' && (
                        <span className="px-1.5 py-0.5 rounded bg-[#D97706] text-white text-[11px] font-bold">
                          MEGA · +5 LV · 1.5× KEKUATAN
                        </span>
                      )}
                      {displayedSelf.mode === 'FUSION' && (
                        <span className="px-1.5 py-0.5 rounded bg-[#7C3AED] text-white text-[11px] font-bold">
                          FUSION · +5 LV
                        </span>
                      )}
                      {displayedSelf.mode === 'HYPER' && (
                        <span className="px-1.5 py-0.5 rounded bg-[#0891B2] text-white text-[11px] font-bold">
                          {displayedSelf.pokemon?.speciesId &&
                          ['arceus', 'shadow_arceus', 'shine_arceus'].includes(displayedSelf.pokemon.speciesId)
                            ? 'HYPER · NORMAL · TAHAN 0.75×'
                            : 'HYPER · MEGA + FUSION'}
                        </span>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Sprite Lawan */}
            {oppActive && (
              <div className="relative w-28 h-24 sm:w-32 sm:h-28 flex items-center justify-center mr-2 sm:mr-8">
                <div
                  className={`flex flex-col items-center justify-center ${
                    oppFainting
                      ? 'animate-pokemon-faint-5s'
                      : oppActive.hp <= 0
                      ? 'opacity-35 grayscale translate-y-3 -rotate-12'
                      : ''
                  }`}
                >
                  <img
                    src={oppActive.spritePath}
                    alt={oppActive.name}
                    referrerPolicy="no-referrer"
                    className="w-24 h-24 sm:w-28 sm:h-28 object-contain drop-shadow-md"
                    style={{ transform: `scale(${getPokemonDisplayScale(oppActive.speciesId)})`, transformOrigin: 'center bottom' }}
                  />
                </div>
                {oppFainting && (
                  <FaintingVisualCue
                    progress={faintProgress}
                    remainingSeconds={5 * (1 - faintProgress)}
                  />
                )}
              </div>
            )}
          </div>

          {/* Baris Bawah: Sprite Kita (Kiri), Kartu Status Lawan (Kanan) */}
          <div className="flex items-end justify-between gap-3">
            {selfActive && (
              <div className="relative w-28 h-24 sm:w-32 sm:h-28 flex items-center justify-center ml-2 sm:ml-8">
                <div
                  className={`flex flex-col items-center justify-center ${
                    selfFainting
                      ? 'animate-pokemon-faint-5s'
                      : selfActive.hp <= 0
                      ? 'opacity-35 grayscale translate-y-3 -rotate-12'
                      : ''
                  }`}
                >
                  <img
                    src={selfActive.spritePath}
                    alt={selfActive.name}
                    referrerPolicy="no-referrer"
                    className="w-24 h-24 sm:w-28 sm:h-28 object-contain drop-shadow-md"
                    style={{ transform: `scale(${getPokemonDisplayScale(selfActive.speciesId)})`, transformOrigin: 'center bottom' }}
                  />
                </div>
                {selfFainting && (
                  <FaintingVisualCue
                    progress={faintProgress}
                    remainingSeconds={5 * (1 - faintProgress)}
                  />
                )}
              </div>
            )}

            {/* Kartu Status Lawan */}
            <div className="w-72 sm:w-96 bg-[#F7F1E3]/95 border border-[#D9CCB4] rounded-xl p-2.5 shadow-sm ml-auto">
              <div className="flex items-center justify-between gap-2 text-xs text-[#7A6652] mb-1 tabular-nums">
                <span className="font-semibold text-[#D94E41] truncate">{battle.opponent.displayName}</span>
                <span className="shrink-0">
                  {battle.opponent.pvpRating} Poin · Tim {oppAliveCount}/{battle.opponent.team.length}
                </span>
              </div>
              {oppActive && (
                <>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-xs sm:text-sm font-bold text-[#4A3728] truncate">
                      {oppActive.name}
                    </span>
                    {(() => {
                      const oppCatLabel =
                        displayedOpp.mode === 'HYPER'
                          ? 'Hyper'
                          : displayedOpp.mode === 'FUSION'
                          ? 'Fusion'
                          : displayedOpp.mode === 'MEGA'
                          ? 'Mega'
                          : getPokemonCategoryLabel(getPokemonCategoryBySpeciesId(oppActive.speciesId));
                      return (
                        <span className="text-xs font-bold text-[#4A3728] tabular-nums shrink-0">
                          Lv.{oppActive.level} ·{' '}
                          <span style={{ color: getPokemonCategoryColor(oppCatLabel) }}>
                            {oppCatLabel}
                          </span>
                        </span>
                      );
                    })()}
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 mt-1">
                    {oppActive.types.map((t) => (
                      <span
                        key={t}
                        className="px-1.5 py-0.5 rounded text-[13px] leading-tight font-bold text-white"
                        style={{ backgroundColor: getTypeBadgeColor(t) }}
                      >
                        {t}
                      </span>
                    ))}
                    <span className="ml-auto text-xs font-semibold text-[#4A3728] tabular-nums">
                      HP {oppActive.hp}/{oppActive.maxHp}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full bg-[#EFE6D2] rounded-full overflow-hidden border border-[#D9CCB4]">
                    <div
                      className={`h-full transition-all duration-300 ${
                        oppHpPct > 50 ? 'bg-[#2F855A]' : oppHpPct > 20 ? 'bg-[#D97706]' : 'bg-[#D94E41]'
                      }`}
                      style={{ width: `${oppHpPct}%` }}
                    />
                  </div>
                  {displayedOpp.mode !== 'NORMAL' && (
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {displayedOpp.mode === 'MEGA' && (
                        <span className="px-1.5 py-0.5 rounded bg-[#D97706] text-white text-[11px] font-bold">
                          MEGA · +5 LV · 1.5× KEKUATAN
                        </span>
                      )}
                      {displayedOpp.mode === 'FUSION' && (
                        <span className="px-1.5 py-0.5 rounded bg-[#7C3AED] text-white text-[11px] font-bold">
                          FUSION · +5 LV
                        </span>
                      )}
                      {displayedOpp.mode === 'HYPER' && (
                        <span className="px-1.5 py-0.5 rounded bg-[#0891B2] text-white text-[11px] font-bold">
                          {displayedOpp.pokemon?.speciesId &&
                          ['arceus', 'shadow_arceus', 'shine_arceus'].includes(displayedOpp.pokemon.speciesId)
                            ? 'HYPER · NORMAL · TAHAN 0.75×'
                            : 'HYPER · MEGA + FUSION'}
                        </span>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>

        {/* Log & Kontrol Aksi */}
        <div className="max-h-[42vh] overflow-y-auto parchment-scroll shrink-0 p-3 sm:p-4 bg-[#F7F1E3] border-t border-[#D9CCB4] space-y-3">
          <div className="px-3.5 py-2.5 rounded-xl bg-[#EFE6D2] border border-[#D9CCB4] text-xs sm:text-sm font-medium text-[#4A3728]">
            {battle.logMessage}
          </div>

          {isFaintHolding ? (
            <div className="p-4 rounded-xl bg-[#FFFDF8] border border-[#FCA5A5] flex items-center justify-between gap-3 text-sm font-semibold text-[#D94E41] tabular-nums">
              <span>HP = 0! Pokémon sedang pingsan... Menahan transisi arena</span>
              <span className="shrink-0 font-bold">
                {(5 * (1 - faintProgress)).toFixed(1)} dtk
              </span>
            </div>
          ) : isEnded ? (
            <div className="p-4 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                    didWin
                      ? 'bg-[#2F855A]/15 text-[#2F855A]'
                      : isDraw
                      ? 'bg-[#D97706]/15 text-[#D97706]'
                      : 'bg-[#D94E41]/15 text-[#D94E41]'
                  }`}
                >
                  {didWin ? (
                    <Trophy className="w-6 h-6" />
                  ) : isDraw ? (
                    <Handshake className="w-6 h-6" />
                  ) : (
                    <Shield className="w-6 h-6" />
                  )}
                </div>
                <div>
                  <div className="font-display text-base font-bold text-[#4A3728]">
                    {isTourney
                      ? didWin
                        ? 'Kemenangan Laga Turnamen!'
                        : isDraw
                        ? 'Laga Berakhir Seri (Draw)!'
                        : 'Kekalahan Laga Turnamen'
                      : didWin
                      ? 'Kemenangan Duel PvP!'
                      : 'Kekalahan Duel PvP'}
                  </div>
                  <div className="text-xs text-[#7A6652] tabular-nums mt-0.5">
                    {battle.endReason} ·{' '}
                    {isTourney ? 'Poin Turnamen: ' : 'Perubahan Peringkat: '}
                    <span
                      className={`font-bold ${
                        isTourney
                          ? didWin
                            ? 'text-[#2F855A]'
                            : isDraw
                            ? 'text-[#D97706]'
                            : 'text-[#D94E41]'
                          : (battle.ratingDeltaSelf || 0) >= 0
                          ? 'text-[#2F855A]'
                          : 'text-[#D94E41]'
                      }`}
                    >
                      {isTourney
                        ? `+${battle.tournamentPointsEarned ?? 0} Poin`
                        : `${(battle.ratingDeltaSelf || 0) >= 0 ? `+${battle.ratingDeltaSelf || 0}` : battle.ratingDeltaSelf} Poin`}
                    </span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onCloseEnded();
                }}
                className="px-5 py-2.5 rounded-xl bg-[#D94E41] text-white text-sm font-semibold hover:bg-[#C03E32] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {isTourney ? 'Kembali ke Turnamen' : 'Kembali ke Peta'}
              </button>
            </div>
          ) : waitingOpp ? (
            <div className="p-4 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] text-center text-sm font-semibold text-[#7A6652]">
              Aksi terkunci! Menunggu {battle.opponent.displayName} memilih langkahnya...
            </div>
          ) : mustSwitch ? (
            <div className="space-y-2">
              <div className="text-xs font-bold text-[#D94E41]">
                Pokémon aktif Anda tumbang! Pilih Pokémon pengganti dari tim:
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                {battle.self.team.map((p, idx) => {
                  const disabled = isSubmitting || p.hp <= 0;
                  return (
                    <button
                      key={p.uid}
                      type="button"
                      disabled={disabled}
                      onClick={() => {
                        soundEngine.playClick();
                        onSelectSwitch(idx);
                      }}
                      className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] hover:border-[#2F855A] disabled:opacity-45 disabled:cursor-not-allowed text-left transition-colors cursor-pointer"
                    >
                      <img
                        src={p.spritePath}
                        alt={p.name}
                        referrerPolicy="no-referrer"
                        className="w-10 h-10 object-contain shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-[#4A3728] truncate">
                          {p.name} · Lv.{p.level}
                        </div>
                        <div className="text-xs text-[#7A6652] tabular-nums">
                          HP {p.hp}/{p.maxHp}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="space-y-2.5">
              {/* 4 Tab Menu Aksi (Serang, Improve, Tas Item, Ganti - Tanpa Tangkap/Poké Ball) */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-1 bg-[#EFE6D2] rounded-xl border border-[#D9CCB4]">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setSubTab('MOVES');
                  }}
                  className={`py-2 px-3 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                    subTab === 'MOVES'
                      ? 'bg-[#F7F1E3] text-[#4A3728] shadow-sm border border-[#D9CCB4]'
                      : 'text-[#7A6652] hover:text-[#4A3728]'
                  }`}
                >
                  <Swords className="w-3.5 h-3.5 text-[#D94E41]" />
                  <span>4 Jurus</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setSubTab('IMPROVE');
                  }}
                  className={`py-2 px-3 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                    subTab === 'IMPROVE'
                      ? 'bg-[#F7F1E3] text-[#4A3728] shadow-sm border border-[#D9CCB4]'
                      : 'text-[#7A6652] hover:text-[#4A3728]'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#D97706]" />
                  <span>Improve</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setSubTab('BAG');
                  }}
                  className={`py-2 px-3 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                    subTab === 'BAG'
                      ? 'bg-[#F7F1E3] text-[#4A3728] shadow-sm border border-[#D9CCB4]'
                      : 'text-[#7A6652] hover:text-[#4A3728]'
                  }`}
                >
                  <Backpack className="w-3.5 h-3.5 text-[#7C3AED]" />
                  <span>Tas (Item)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setSubTab('SWITCH');
                  }}
                  className={`py-2 px-3 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                    subTab === 'SWITCH'
                      ? 'bg-[#F7F1E3] text-[#4A3728] shadow-sm border border-[#D9CCB4]'
                      : 'text-[#7A6652] hover:text-[#4A3728]'
                  }`}
                >
                  <ArrowLeftRight className="w-3.5 h-3.5 text-[#2F855A]" />
                  <span>Ganti ({selfAliveCount})</span>
                </button>
              </div>

              {subTab === 'MOVES' && selfActive ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {selfActive.moves.map((move, idx) => {
                    const eff = oppActive
                      ? computePvpEffectiveness(move.type, oppActive.types)
                      : { multiplier: 1, label: '' };
                    return (
                      <button
                        key={move.id}
                        type="button"
                        disabled={actionLocked}
                        onClick={() => {
                          soundEngine.playClick();
                          onSelectMove(idx);
                        }}
                        className="p-3 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] hover:border-[#D94E41] disabled:opacity-50 text-left transition-colors cursor-pointer space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-display text-sm font-bold text-[#4A3728] truncate">
                            {move.name}
                          </span>
                          <span
                            className="px-2 py-0.5 rounded text-xs font-bold text-white shrink-0"
                            style={{ backgroundColor: getTypeBadgeColor(move.type) }}
                          >
                            {move.type}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-xs text-[#7A6652] tabular-nums">
                          <span>Daya {move.power} · Akurasi {move.accuracy}%</span>
                          {eff.label && (
                            <span
                              className={`font-semibold ${
                                eff.multiplier >= 1.8 ? 'text-[#2F855A]' : 'text-[#D97706]'
                              }`}
                            >
                              {eff.label}
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : subTab === 'IMPROVE' && selfBase ? (
                <RemoteImprovePanel
                  baseActivePokemon={selfBase}
                  stageMode={selfStage.mode}
                  improve={selfImprove}
                  gameState={gameState}
                  disabled={actionLocked}
                  onActivateImprove={(payload, costs) => {
                    setSubTab('MOVES');
                    onActivateImprove(payload, costs);
                  }}
                />
              ) : subTab === 'BAG' && selfActive ? (
                <RemoteBerryBagPanel
                  stageActivePokemon={selfActive}
                  gameState={gameState}
                  disabled={actionLocked}
                  onUseBerry={(berryId) => {
                    setSubTab('MOVES');
                    onUseBerry(berryId);
                  }}
                />
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                  {battle.self.team.map((p, idx) => {
                    const isActive = idx === battle.self.activeIndex;
                    const disabled = actionLocked || isActive || p.hp <= 0;
                    return (
                      <button
                        key={p.uid}
                        type="button"
                        disabled={disabled}
                        onClick={() => {
                          soundEngine.playClick();
                          setSubTab('MOVES');
                          onSelectSwitch(idx);
                        }}
                        className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] hover:border-[#2F855A] disabled:opacity-45 disabled:cursor-not-allowed text-left transition-colors cursor-pointer"
                      >
                        <img
                          src={p.spritePath}
                          alt={p.name}
                          referrerPolicy="no-referrer"
                          className="w-10 h-10 object-contain shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-bold text-[#4A3728] truncate">
                            {p.name} · Lv.{p.level}
                          </div>
                          <div className="text-xs text-[#7A6652] tabular-nums">
                            {isActive ? 'Sedang Bertarung' : p.hp <= 0 ? 'Pingsan' : `HP ${p.hp}/${p.maxHp}`}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
