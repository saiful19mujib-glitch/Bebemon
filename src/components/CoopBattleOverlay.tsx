import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Backpack,
  Clock,
  Crosshair,
  Footprints,
  Shield,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import {
  POKE_BALLS,
  POKEMON_SPECIES,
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
import { getCatchProbability } from '../shared/coopCatalog';
import {
  BallId,
  CoopBattleActionPayload,
  CoopBattleState,
  CoopWildEnemyState,
  GameStateData,
  ImproveCardId,
  PvpBattlePokemon,
  RemoteSideImproveState,
} from '../types/game';
import { AREA_LABELS } from '../utils/saveManager';
import { FaintingVisualCue } from './FaintingVisualCue';
import { RemoteBerryBagPanel, RemoteImprovePanel } from './RemoteBattleActionPanels';

interface CoopBattleOverlayProps {
  battle: CoopBattleState;
  gameState: GameStateData;
  onSelectMove: (moveIndex: number, targetEnemyIndex: 0 | 1) => void;
  onThrowBall: (ballId: BallId, targetEnemyIndex: 0 | 1) => void;
  onUseBerry: (berryId: string) => void;
  onActivateImprove: (
    payload: Extract<CoopBattleActionPayload, { kind: 'IMPROVE' }>,
    costs?: { cardId?: ImproveCardId }
  ) => void;
  onSelectSwitch: (targetIndex: number) => void;
  onFlee: () => void;
  onCloseEnded: () => void;
}

const BALL_ORDER: BallId[] = ['poke_ball', 'ultra_ball', 'master_ball'];

const COOP_FAINT_HOLD_DURATION_MS = 5000;

type CoopMemberSnapshot = {
  pokemon: PvpBattlePokemon | null;
  mode: 'HYPER' | 'FUSION' | 'MEGA' | 'NORMAL';
  improve: RemoteSideImproveState;
};

export const CoopBattleOverlay: React.FC<CoopBattleOverlayProps> = ({
  battle,
  gameState,
  onSelectMove,
  onThrowBall,
  onUseBerry,
  onActivateImprove,
  onSelectSwitch,
  onFlee,
  onCloseEnded,
}) => {
  const [subTab, setSubTab] = useState<'MOVES' | 'IMPROVE' | 'BALLS' | 'BAG' | 'SWITCH'>('MOVES');
  const [targetIdx, setTargetIdx] = useState<0 | 1>(0);
  const [secondsLeft, setSecondsLeft] = useState<number>(25);
  const [faintProgress, setFaintProgress] = useState<number>(0);
  const [faintHold, setFaintHold] = useState<{
    startedAt: number;
    durationMs: number;
    faintedEnemies: [boolean, boolean];
    enemySnapshots: [CoopWildEnemyState | null, CoopWildEnemyState | null];
    selfSnapshot: CoopMemberSnapshot | null;
    partnerSnapshot: CoopMemberSnapshot | null;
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

  // Pastikan target otomatis pindah ke musuh yang masih aktif
  useEffect(() => {
    const cur = battle.enemies[targetIdx];
    if (!cur || cur.status !== 'ACTIVE') {
      const alive = battle.enemies.find((e) => e.status === 'ACTIVE');
      if (alive) setTargetIdx(alive.slotIndex);
    }
  }, [battle.enemies, targetIdx]);

  const selfImprove = battle.self.improve || createDefaultRemoteImproveState();
  const partnerImprove = battle.partner.improve || createDefaultRemoteImproveState();

  const selfStage = getEffectiveStagePokemon(battle.self.team, battle.self.activeIndex, selfImprove);
  const partnerStage = getEffectiveStagePokemon(
    battle.partner.team,
    battle.partner.activeIndex,
    partnerImprove
  );

  const liveSelfSnap: CoopMemberSnapshot = {
    pokemon: selfStage.pokemon ?? null,
    mode: selfStage.mode,
    improve: selfImprove,
  };
  const livePartnerSnap: CoopMemberSnapshot = {
    pokemon: partnerStage.pokemon ?? null,
    mode: partnerStage.mode,
    improve: partnerImprove,
  };

  const prevStageRef = useRef<{
    roomId: string;
    enemies: [CoopWildEnemyState, CoopWildEnemyState];
    self: CoopMemberSnapshot;
    partner: CoopMemberSnapshot;
  } | null>(null);
  const seenEventKeyRef = useRef<string>('');
  const faintHoldRef = useRef(faintHold);
  faintHoldRef.current = faintHold;
  const liveRef = useRef({
    roomId: battle.roomId,
    enemies: battle.enemies,
    self: liveSelfSnap,
    partner: livePartnerSnap,
  });
  liveRef.current = {
    roomId: battle.roomId,
    enemies: battle.enemies,
    self: liveSelfSnap,
    partner: livePartnerSnap,
  };

  const eventKey = `${battle.roomId}|t${battle.turnNumber}|p${battle.phase}|e${battle.events.length}|${battle.enemies
    .map((e) => `${e.slotIndex}:${e.status}:${e.hp}`)
    .join(',')}|${battle.events
    .map((e) => `${e.kind}:${e.actorSide}:${e.targetLabel || ''}:${e.fainted ? 1 : 0}`)
    .join(',')}`;

  useEffect(() => {
    if (prevStageRef.current?.roomId !== battle.roomId) {
      prevStageRef.current = {
        roomId: battle.roomId,
        enemies: battle.enemies,
        self: liveSelfSnap,
        partner: livePartnerSnap,
      };
      seenEventKeyRef.current = eventKey;
      setFaintHold(null);
      setFaintProgress(0);
      return;
    }

    if (seenEventKeyRef.current !== eventKey) {
      seenEventKeyRef.current = eventKey;
      const prev = prevStageRef.current;

      const enemy0Fainted =
        battle.enemies[0].status === 'FAINTED' &&
        (prev.enemies[0].status === 'ACTIVE' ||
          battle.events.some(
            (e) =>
              e.kind === 'ATTACK' &&
              e.fainted &&
              e.targetLabel?.includes('#1') &&
              e.actorSide !== 'WILD'
          ));
      const enemy1Fainted =
        battle.enemies[1].status === 'FAINTED' &&
        (prev.enemies[1].status === 'ACTIVE' ||
          battle.events.some(
            (e) =>
              e.kind === 'ATTACK' &&
              e.fainted &&
              e.targetLabel?.includes('#2') &&
              e.actorSide !== 'WILD'
          ));

      const selfFainted = battle.events.some(
        (e) =>
          e.actorSide === 'WILD' &&
          e.kind === 'ATTACK' &&
          e.fainted &&
          e.targetLabel?.startsWith(`${battle.self.displayName} (`)
      );
      const partnerFainted = battle.events.some(
        (e) =>
          e.actorSide === 'WILD' &&
          e.kind === 'ATTACK' &&
          e.fainted &&
          e.targetLabel?.startsWith(`${battle.partner.displayName} (`)
      );

      if (enemy0Fainted || enemy1Fainted || selfFainted || partnerFainted) {
        soundEngine.playFaint();
        setFaintProgress(0);
        setFaintHold({
          startedAt: performance.now(),
          durationMs: COOP_FAINT_HOLD_DURATION_MS,
          faintedEnemies: [enemy0Fainted, enemy1Fainted],
          enemySnapshots: [
            enemy0Fainted ? { ...battle.enemies[0], hp: 0, status: 'FAINTED' } : null,
            enemy1Fainted ? { ...battle.enemies[1], hp: 0, status: 'FAINTED' } : null,
          ],
          selfSnapshot: selfFainted
            ? {
                ...(prev.self.pokemon ? prev.self : liveSelfSnap),
                pokemon: (prev.self.pokemon || liveSelfSnap.pokemon)
                  ? { ...(prev.self.pokemon || liveSelfSnap.pokemon)!, hp: 0 }
                  : null,
              }
            : null,
          partnerSnapshot: partnerFainted
            ? {
                ...(prev.partner.pokemon ? prev.partner : livePartnerSnap),
                pokemon: (prev.partner.pokemon || livePartnerSnap.pokemon)
                  ? { ...(prev.partner.pokemon || livePartnerSnap.pokemon)!, hp: 0 }
                  : null,
              }
            : null,
        });
        return;
      }

      if (!faintHoldRef.current) {
        prevStageRef.current = {
          roomId: battle.roomId,
          enemies: battle.enemies,
          self: liveSelfSnap,
          partner: livePartnerSnap,
        };
      }
    } else if (!faintHoldRef.current) {
      prevStageRef.current = {
        roomId: battle.roomId,
        enemies: battle.enemies,
        self: liveSelfSnap,
        partner: livePartnerSnap,
      };
    }
  }, [eventKey, battle.roomId, battle.enemies, battle.events, battle.self.displayName, battle.partner.displayName]);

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
          roomId: liveRef.current.roomId,
          enemies: liveRef.current.enemies,
          self: liveRef.current.self,
          partner: liveRef.current.partner,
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

  const isFaintHolding = Boolean(faintHold);
  const displayedSelf = faintHold?.selfSnapshot ?? liveSelfSnap;
  const displayedPartner = faintHold?.partnerSnapshot ?? livePartnerSnap;
  const displayedEnemies: [CoopWildEnemyState, CoopWildEnemyState] = [
    faintHold?.enemySnapshots[0] ?? battle.enemies[0],
    faintHold?.enemySnapshots[1] ?? battle.enemies[1],
  ];

  const selfActive = displayedSelf.pokemon;
  const selfBase = selfStage.basePokemon || battle.self.team[battle.self.activeIndex] || battle.self.team[0];
  const partnerActive = displayedPartner.pokemon;
  const selectedEnemy = displayedEnemies[targetIdx] || displayedEnemies[0];

  const selfAliveCount = battle.self.team.filter((p) => p.hp > 0).length;
  const partnerAliveCount = battle.partner.team.filter((p) => p.hp > 0).length;

  const mustSwitch = battle.self.submittedAction === 'NEED_SWITCH' && !isFaintHolding;
  const waitingPartner = battle.self.submittedAction === 'READY' && !isFaintHolding;
  const allSelfFainted = selfAliveCount === 0 && !isFaintHolding;
  const isEnded = battle.phase === 'ENDED' && !isFaintHolding;
  const didWin = isEnded && battle.outcome === 'VICTORY';
  const didFlee = isEnded && battle.outcome === 'FLED';

  return (
    <div className="fixed inset-0 z-50 flex items-stretch justify-stretch bg-[#2B2118]/90 p-0">
      <div className="w-full h-[100dvh] max-w-none max-h-none bg-[#F7F1E3] border-0 rounded-none shadow-2xl overflow-hidden flex flex-col">
        {/* Header Arena Tim Battle */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-[#EFE6D2] border-b border-[#D9CCB4] shrink-0">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-[#2F855A]" />
            <span className="font-display text-xs sm:text-sm font-bold text-[#4A3728]">
              Tim Battle 2v2 · {AREA_LABELS[battle.areaId] || battle.areaId} · Giliran #{battle.turnNumber}
            </span>
          </div>
          <div className="flex items-center gap-3">
            {!isEnded && (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4A3728] tabular-nums">
                <Clock className="w-3.5 h-3.5 text-[#D97706]" />
                <span>{secondsLeft} dtk</span>
              </span>
            )}
            {!isEnded && !waitingPartner && !isFaintHolding && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onFlee();
                }}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-[#FFFDF8] border border-[#D9CCB4] text-xs font-semibold text-[#7A6652] hover:text-[#D94E41] hover:border-[#D94E41] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Footprints className="w-3.5 h-3.5" />
                <span>Kabur</span>
              </button>
            )}
          </div>
        </div>

        {/* Panggung Pertarungan 2v2 */}
        <div className="relative min-h-0 flex-1 bg-gradient-to-b from-[#DCEAD2] via-[#E9E4C9] to-[#DDD0B3] px-3 py-3 sm:px-5 sm:py-4 space-y-3 overflow-y-auto">
          {/* Baris Atas: 2 Pokémon Liar (Dapat diklik untuk memilih target) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {displayedEnemies.map((enemy) => {
              const hpPct = Math.max(0, Math.min(100, (enemy.hp / Math.max(1, enemy.maxHp)) * 100));
              const isSelected = targetIdx === enemy.slotIndex && enemy.status === 'ACTIVE';
              const isActive = enemy.status === 'ACTIVE';
              const enemyFainting = Boolean(faintHold?.faintedEnemies[enemy.slotIndex]);

              return (
                <button
                  key={enemy.slotIndex}
                  type="button"
                  disabled={!isActive || isEnded || isFaintHolding}
                  onClick={() => {
                    if (!isActive || isFaintHolding) return;
                    soundEngine.playClick();
                    setTargetIdx(enemy.slotIndex);
                  }}
                  className={`flex items-center justify-between gap-3 p-2.5 rounded-xl bg-[#F7F1E3]/95 text-left transition-all ${
                    isSelected
                      ? 'border-2 border-[#D94E41] shadow-md ring-2 ring-[#D94E41]/20'
                      : 'border border-[#D9CCB4] hover:border-[#7A6652]'
                  } ${!isActive ? 'opacity-85 cursor-default' : 'cursor-pointer'}`}
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#7A6652]">
                      <span className="font-bold text-[#D94E41] tabular-nums">
                        Lawan #{enemy.slotIndex + 1}
                        {isSelected ? ' · Target Aktif' : ''}
                      </span>
                      {(() => {
                        const enemyCatLabel = getPokemonCategoryLabel(
                          getPokemonCategoryBySpeciesId(enemy.speciesId)
                        );
                        return (
                          <span className="font-bold text-[#4A3728] tabular-nums shrink-0">
                            Lv.{enemy.level} ·{' '}
                            <span style={{ color: getPokemonCategoryColor(enemyCatLabel) }}>
                              {enemyCatLabel}
                            </span>
                          </span>
                        );
                      })()}
                    </div>
                    <div className="font-display text-sm font-bold text-[#4A3728] truncate">
                      {enemy.name}
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {enemy.types.map((t) => (
                        <span
                          key={t}
                          className="px-1.5 py-0.5 rounded text-[13px] leading-tight font-bold text-white"
                          style={{ backgroundColor: getTypeBadgeColor(t) }}
                        >
                          {t}
                        </span>
                      ))}
                      <span className="ml-auto text-xs font-semibold text-[#4A3728] tabular-nums">
                        {enemy.status === 'CAUGHT'
                          ? `Tertangkap (${enemy.caughtByName})`
                          : enemyFainting
                          ? `HP 0/${enemy.maxHp}`
                          : enemy.status === 'FAINTED'
                          ? 'Pingsan (HP 0)'
                          : `HP ${enemy.hp}/${enemy.maxHp}`}
                      </span>
                    </div>
                    <div className="h-2 w-full bg-[#EFE6D2] rounded-full overflow-hidden border border-[#D9CCB4]">
                      <div
                        className={`h-full transition-all duration-300 ${
                          hpPct > 50 ? 'bg-[#2F855A]' : hpPct > 20 ? 'bg-[#D97706]' : 'bg-[#D94E41]'
                        }`}
                        style={{ width: `${hpPct}%` }}
                      />
                    </div>
                  </div>
                  <div className="relative w-16 h-16 sm:w-20 sm:h-20 shrink-0 flex items-center justify-center">
                    <img
                      src={enemy.spritePath}
                      alt={enemy.name}
                      referrerPolicy="no-referrer"
                      className={`w-16 h-16 sm:w-20 sm:h-20 object-contain drop-shadow ${
                        enemyFainting
                          ? 'animate-pokemon-faint-5s'
                          : !isActive
                          ? 'opacity-35 grayscale'
                          : ''
                      }`}
                      style={{ transform: `scale(${getPokemonDisplayScale(enemy.speciesId)})`, transformOrigin: 'center bottom' }}
                    />
                    {enemyFainting && (
                      <FaintingVisualCue
                        progress={faintProgress}
                        remainingSeconds={5 * (1 - faintProgress)}
                        compact
                      />
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Baris Bawah: 2 Pokémon Tim Pemain (Anda & Rekan) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              {
                role: 'Anda',
                member: battle.self,
                active: selfActive,
                stageMode: displayedSelf.mode,
                improve: displayedSelf.improve,
                aliveCount: selfAliveCount,
                isSelf: true,
                isFainting: Boolean(faintHold?.selfSnapshot),
              },
              {
                role: 'Rekan',
                member: battle.partner,
                active: partnerActive,
                stageMode: displayedPartner.mode,
                improve: displayedPartner.improve,
                aliveCount: partnerAliveCount,
                isSelf: false,
                isFainting: Boolean(faintHold?.partnerSnapshot),
              },
            ].map(({ role, member, active, stageMode, aliveCount, isSelf, isFainting }) => {
              const hpPct = active
                ? Math.max(0, Math.min(100, (active.hp / Math.max(1, active.maxHp)) * 100))
                : 0;
              const statusText =
                member.submittedAction === 'READY'
                  ? 'Siap'
                  : member.submittedAction === 'NEED_SWITCH'
                  ? 'Perlu Ganti'
                  : 'Memilih Aksi';

              return (
                <div
                  key={member.uid}
                  className={`flex items-center gap-3 p-2.5 rounded-xl bg-[#F7F1E3]/95 border shadow-sm ${
                    isSelf ? 'border-[#2F855A]' : 'border-[#D9CCB4]'
                  }`}
                >
                  {active && (
                    <div className="relative w-16 h-16 sm:w-20 sm:h-20 shrink-0 flex items-center justify-center">
                      <img
                        src={active.spritePath}
                        alt={active.name}
                        referrerPolicy="no-referrer"
                        className={`w-16 h-16 sm:w-20 sm:h-20 object-contain drop-shadow ${
                          isFainting
                            ? 'animate-pokemon-faint-5s'
                            : active.hp <= 0
                            ? 'opacity-35 grayscale'
                            : ''
                        }`}
                        style={{ transform: `scale(${getPokemonDisplayScale(active.speciesId)})`, transformOrigin: 'center bottom' }}
                      />
                      {isFainting && (
                        <FaintingVisualCue
                          progress={faintProgress}
                          remainingSeconds={5 * (1 - faintProgress)}
                          compact
                        />
                      )}
                    </div>
                  )}
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className={`font-bold truncate ${isSelf ? 'text-[#2F855A]' : 'text-[#4A3728]'}`}>
                        {role}: {member.displayName}
                      </span>
                      <span className="text-[#7A6652] font-semibold tabular-nums shrink-0">
                        Tim {aliveCount}/{member.team.length} · {statusText}
                      </span>
                    </div>
                    {active && (
                      <>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-display text-sm font-bold text-[#4A3728] truncate">
                            {active.name}
                          </span>
                          {(() => {
                            const activeCatLabel =
                              stageMode === 'HYPER'
                                ? 'Hyper'
                                : stageMode === 'FUSION'
                                ? 'Fusion'
                                : stageMode === 'MEGA'
                                ? 'Mega'
                                : getPokemonCategoryLabel(getPokemonCategoryBySpeciesId(active.speciesId));
                            return (
                              <span className="text-xs font-bold text-[#4A3728] tabular-nums shrink-0">
                                Lv.{active.level} ·{' '}
                                <span style={{ color: getPokemonCategoryColor(activeCatLabel) }}>
                                  {activeCatLabel}
                                </span>
                              </span>
                            );
                          })()}
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          {active.types.map((t) => (
                            <span
                              key={t}
                              className="px-1.5 py-0.5 rounded text-[13px] leading-tight font-bold text-white"
                              style={{ backgroundColor: getTypeBadgeColor(t) }}
                            >
                              {t}
                            </span>
                          ))}
                          <span className="ml-auto text-xs font-semibold text-[#4A3728] tabular-nums">
                            HP {active.hp}/{active.maxHp}
                          </span>
                        </div>
                        <div className="h-2 w-full bg-[#EFE6D2] rounded-full overflow-hidden border border-[#D9CCB4]">
                          <div
                            className={`h-full transition-all duration-300 ${
                              hpPct > 50 ? 'bg-[#2F855A]' : hpPct > 20 ? 'bg-[#D97706]' : 'bg-[#D94E41]'
                            }`}
                            style={{ width: `${hpPct}%` }}
                          />
                        </div>
                        {stageMode !== 'NORMAL' && (
                          <div className="pt-0.5 flex flex-wrap gap-1">
                            {stageMode === 'MEGA' && (
                              <span className="px-1.5 py-0.5 rounded bg-[#D97706] text-white text-[10px] font-bold">
                                MEGA +5 LV · 1.5×
                              </span>
                            )}
                            {stageMode === 'FUSION' && (
                              <span className="px-1.5 py-0.5 rounded bg-[#7C3AED] text-white text-[10px] font-bold">
                                FUSION +5 LV
                              </span>
                            )}
                            {stageMode === 'HYPER' && (
                              <span className="px-1.5 py-0.5 rounded bg-[#0891B2] text-white text-[10px] font-bold">
                                {member.improve?.hyperPokemon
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
              );
            })}
          </div>
        </div>

        {/* Panel Log & Aksi */}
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
                      : didFlee
                      ? 'bg-[#D97706]/15 text-[#D97706]'
                      : 'bg-[#D94E41]/15 text-[#D94E41]'
                  }`}
                >
                  {didWin ? <Trophy className="w-6 h-6" /> : <Shield className="w-6 h-6" />}
                </div>
                <div className="space-y-0.5">
                  <div className="font-display text-base font-bold text-[#4A3728]">
                    {didWin
                      ? 'Kemenangan Tim Battle!'
                      : didFlee
                      ? 'Keluar dari Tim Battle'
                      : 'Tim Kelelahan'}
                  </div>
                  <div className="text-xs text-[#7A6652] tabular-nums">
                    {battle.endReason}
                    {didWin && (
                      <>
                        {' · '}Hadiah Anda: +{battle.self.expGained} EXP &amp; +{battle.self.coinsGained} Koin
                      </>
                    )}
                  </div>
                  {battle.self.caughtEnemies.length > 0 && (
                    <div className="text-xs font-semibold text-[#2F855A]">
                      Berhasil menangkap:{' '}
                      {battle.self.caughtEnemies
                        .map((c) => `${POKEMON_SPECIES[c.speciesId]?.name || c.speciesId} (Lv.10)`)
                        .join(', ')}
                    </div>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onCloseEnded();
                }}
                className="px-5 py-2.5 rounded-xl bg-[#2F855A] text-white text-sm font-semibold hover:bg-[#276749] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Kembali ke Peta
              </button>
            </div>
          ) : waitingPartner || allSelfFainted ? (
            <div className="p-4 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] text-center text-sm font-semibold text-[#7A6652]">
              {allSelfFainted
                ? `Seluruh Pokémon Anda pingsan. Menunggu ${battle.partner.displayName} menyelesaikan ronde...`
                : `Aksi terkunci! Menunggu ${battle.partner.displayName} memilih langkahnya...`}
            </div>
          ) : mustSwitch ? (
            <div className="space-y-2">
              <div className="text-xs font-bold text-[#D94E41]">
                Pokémon aktif Anda tumbang! Pilih Pokémon pengganti dari tim:
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                {battle.self.team.map((p, idx) => {
                  const disabled = p.hp <= 0;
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
              {/* Pemilih Target Musuh + 5 Tab Aksi */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#7A6652]">
                    <Crosshair className="w-3.5 h-3.5 text-[#D94E41]" />
                    <span>Target:</span>
                  </span>
                  {battle.enemies.map((e) => {
                    const active = e.status === 'ACTIVE';
                    const selected = targetIdx === e.slotIndex && active;
                    return (
                      <button
                        key={e.slotIndex}
                        type="button"
                        disabled={!active}
                        onClick={() => {
                          soundEngine.playClick();
                          setTargetIdx(e.slotIndex);
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                          selected
                            ? 'bg-[#D94E41] border-[#D94E41] text-white'
                            : 'bg-[#FFFDF8] border-[#D9CCB4] text-[#4A3728] hover:border-[#D94E41]'
                        }`}
                      >
                        #{e.slotIndex + 1} {e.name}
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-1 p-1 bg-[#EFE6D2] rounded-xl border border-[#D9CCB4]">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setSubTab('MOVES');
                    }}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${
                      subTab === 'MOVES'
                        ? 'bg-[#FFFDF8] text-[#4A3728] shadow-sm'
                        : 'text-[#7A6652] hover:text-[#4A3728]'
                    }`}
                  >
                    4 Jurus
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setSubTab('IMPROVE');
                    }}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${
                      subTab === 'IMPROVE'
                        ? 'bg-[#FFFDF8] text-[#4A3728] shadow-sm'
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
                      setSubTab('BALLS');
                    }}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${
                      subTab === 'BALLS'
                        ? 'bg-[#FFFDF8] text-[#4A3728] shadow-sm'
                        : 'text-[#7A6652] hover:text-[#4A3728]'
                    }`}
                  >
                    Tas Bola
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setSubTab('BAG');
                    }}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${
                      subTab === 'BAG'
                        ? 'bg-[#FFFDF8] text-[#4A3728] shadow-sm'
                        : 'text-[#7A6652] hover:text-[#4A3728]'
                    }`}
                  >
                    <Backpack className="w-3.5 h-3.5 text-[#7C3AED]" />
                    <span>Item</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setSubTab('SWITCH');
                    }}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${
                      subTab === 'SWITCH'
                        ? 'bg-[#FFFDF8] text-[#4A3728] shadow-sm'
                        : 'text-[#7A6652] hover:text-[#4A3728]'
                    }`}
                  >
                    <ArrowLeftRight className="w-3.5 h-3.5 text-[#2F855A]" />
                    <span>Ganti</span>
                  </button>
                </div>
              </div>

              {subTab === 'MOVES' && selfActive ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {selfActive.moves.map((move, idx) => {
                    const eff = selectedEnemy
                      ? computePvpEffectiveness(move.type, selectedEnemy.types)
                      : { multiplier: 1, label: '' };
                    return (
                      <button
                        key={move.id}
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          onSelectMove(idx, targetIdx);
                        }}
                        className="p-3 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] hover:border-[#D94E41] text-left transition-colors cursor-pointer space-y-1"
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
                  onActivateImprove={(payload, costs) => {
                    setSubTab('MOVES');
                    onActivateImprove(payload, costs);
                  }}
                />
              ) : subTab === 'BAG' && selfActive ? (
                <RemoteBerryBagPanel
                  stageActivePokemon={selfActive}
                  gameState={gameState}
                  onUseBerry={(berryId) => {
                    setSubTab('MOVES');
                    onUseBerry(berryId);
                  }}
                />
              ) : subTab === 'BALLS' ? (
                <div className="space-y-2">
                  {Boolean(selectedEnemy?.uncatchable) && (
                    <div className="p-2.5 rounded-xl bg-[#FEE2E2] border border-[#FCA5A5] text-xs font-semibold text-[#991B1B]">
                      Pokémon spesial ini tidak dapat ditangkap!
                    </div>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {BALL_ORDER.map((ballId) => {
                      const ball = POKE_BALLS[ballId];
                      const count = battle.self.balls[ballId] || 0;
                      const targetActive = selectedEnemy && selectedEnemy.status === 'ACTIVE';
                      const targetUncatchable = Boolean(selectedEnemy?.uncatchable);
                      const hpRatio = targetActive
                        ? selectedEnemy.hp / Math.max(1, selectedEnemy.maxHp)
                        : 1;
                      const chance = targetActive && !targetUncatchable ? getCatchProbability(ballId, hpRatio) : 0;
                      const chancePct = Math.round(chance * 100);

                      return (
                        <button
                          key={ballId}
                          type="button"
                          disabled={count <= 0 || !targetActive || targetUncatchable}
                          onClick={() => {
                            soundEngine.playBallThrow();
                            onThrowBall(ballId, targetIdx);
                          }}
                          className="p-3 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] hover:border-[#2F855A] disabled:opacity-45 disabled:cursor-not-allowed text-left transition-colors cursor-pointer space-y-1.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <img
                                src={ball.spritePath}
                                alt={ball.name}
                                referrerPolicy="no-referrer"
                                className="w-5 h-5 object-contain shrink-0"
                              />
                              <span className="font-display text-sm font-bold text-[#4A3728] truncate">
                                {ball.name}
                              </span>
                            </div>
                            <span className="text-xs font-bold text-[#4A3728] tabular-nums shrink-0">
                              ×{count}
                            </span>
                          </div>
                          <div className="text-[11px] text-[#7A6652] tabular-nums">
                            {targetUncatchable
                              ? 'Tidak dapat ditangkap'
                              : ballId === 'poke_ball'
                                ? 'HP ≤ 2,5% → 50% Peluang'
                                : ballId === 'ultra_ball'
                                  ? 'HP ≤ 2,5%: 100% · ≤ 5%: 50% · ≤ 7,5%: 25%'
                                  : 'HP ≤ 5%: 100% · ≤ 7,5%: 50%'}
                          </div>
                          <div
                            className={`text-xs font-semibold flex items-center gap-1 ${
                              targetUncatchable
                                ? 'text-[#991B1B]'
                                : chancePct >= 100
                                  ? 'text-[#2F855A]'
                                  : chancePct >= 50
                                    ? 'text-[#B45309]'
                                    : chancePct > 0
                                      ? 'text-[#2563EB]'
                                      : 'text-stone-500'
                            }`}
                          >
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>
                              {targetUncatchable
                                ? 'Terkunci'
                                : chancePct >= 100
                                  ? '100% Tangkap!'
                                  : chancePct > 0
                                    ? `${chancePct}% Peluang Tangkap`
                                    : `0% Peluang (HP > ${ballId === 'poke_ball' ? '2,5%' : '7,5%'})`}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                  {battle.self.team.map((p, idx) => {
                    const isActive = idx === battle.self.activeIndex;
                    const disabled = isActive || p.hp <= 0;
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
                            {isActive
                              ? 'Sedang Bertarung'
                              : p.hp <= 0
                              ? 'Pingsan'
                              : `HP ${p.hp}/${p.maxHp}`}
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
