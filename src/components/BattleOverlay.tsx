import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Backpack,
  Check,
  Footprints,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Swords,
} from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import {
  BERRIES,
  BERRY_MAP,
  FUSION_FORM_LIST,
  FUSION_FORMS,
  FUSION_MIN_LEVEL,
  LETS_JOIN_MIN_LEVEL,
  LETS_JOIN_REQUIRED_BERRY,
  MAX_POKEMON_LEVEL,
  MEGA_MIN_LEVEL,
  POKE_BALLS,
  POKEMON_SPECIES,
  canMegaEvolve,
  createFusionPokemonInstance,
  createPokemonInstance,
  getLetsJoinCandidates,
  getTypeBadgeColor,
  matchFusionRecipes,
} from '../data/gameData';
import {
  ActiveBattleState,
  BallId,
  FusionFormId,
  GameStateData,
  MoveDef,
  PokemonInstance,
} from '../types/game';
import {
  BATTLE_CAPTURE_DURATION_MS,
  BATTLE_DAMAGE_DURATION_MS,
  BATTLE_END_DURATION_MS,
  BATTLE_FAINT_DURATION_MS,
  BATTLE_IMPROVE_DURATION_MS,
  BATTLE_ITEM_DURATION_MS,
  LOW_HP_GUARANTEED_THRESHOLD,
  calculateCatchAttempt,
  calculateMoveDamage,
} from '../utils/battleLogic';
import { FaintingVisualCue } from './FaintingVisualCue';

interface BattleOverlayProps {
  battle: ActiveBattleState;
  gameState: GameStateData;
  onUpdateBattle: (next: ActiveBattleState) => void;
  onApplyPlayerDamage: (newHp: number) => void;
  onConsumeBall: (ballId: BallId) => void;
  onUseBerryInBattle: (berryId: string) => number; // returns new player HP
  onConsumeBerryOnly: (berryId: string) => void;
  onConsumeMaxBerries: (berryId: string, count: number) => void;
  onSwitchActivePokemon: (uid: string) => void;
  onFinishBattle: (result: {
    outcome: 'WIN' | 'LOSE' | 'CAUGHT' | 'FLED';
    expGained: number;
    coinsGained: number;
    caughtEnemy?: ActiveBattleState['enemy'];
  }) => void;
}

export const BattleOverlay: React.FC<BattleOverlayProps> = ({
  battle,
  gameState,
  onUpdateBattle,
  onApplyPlayerDamage,
  onConsumeBall,
  onUseBerryInBattle,
  onConsumeBerryOnly,
  onConsumeMaxBerries,
  onSwitchActivePokemon,
  onFinishBattle,
}) => {
  const [subMenu, setSubMenu] = useState<'MOVES' | 'IMPROVE' | 'BAG' | 'SWITCH'>('MOVES');
  const [improveView, setImproveView] = useState<'OVERVIEW' | 'FUSION' | 'LETS_JOIN' | 'MEGA_CHOICE'>('OVERVIEW');
  const [selectedFusionUids, setSelectedFusionUids] = useState<string[]>([]);
  const [chosenFusionFormId, setChosenFusionFormId] = useState<FusionFormId | null>(null);
  const [animProgress, setAnimProgress] = useState(0); // 0..1 sepanjang fase aktif
  const wobblePlayedRef = useRef<number>(0);

  const playerPoke =
    gameState.team.find((p) => p.uid === gameState.activePokemonUid) || gameState.team[0];
  const playerSp = POKEMON_SPECIES[playerPoke.speciesId];
  const enemySp = POKEMON_SPECIES[battle.enemy.speciesId];
  const enemyUncatchable =
    Boolean(battle.isUncatchable) ||
    Boolean(enemySp?.uncatchable) ||
    (enemySp ? enemySp.catchRate <= 0 : false);

  const stageMode: 'LETS_JOIN' | 'FUSION' | 'MEGA' | 'NORMAL' =
    battle.improve.letsJoinActive && battle.improve.summonedAlly
      ? 'LETS_JOIN'
      : battle.improve.fusionActive && battle.improve.fusionPokemon && battle.improve.fusionFormId
      ? 'FUSION'
      : battle.improve.megaActive
      ? 'MEGA'
      : 'NORMAL';

  const stagePlayerPoke: PokemonInstance =
    stageMode === 'LETS_JOIN' && battle.improve.summonedAlly
      ? battle.improve.summonedAlly
      : stageMode === 'FUSION' && battle.improve.fusionPokemon
      ? battle.improve.fusionPokemon
      : playerPoke;

  const stagePlayerDisplay: {
    name: string;
    types: typeof playerSp.types;
    spritePath: string;
    moves: typeof playerSp.moves;
    isDuo?: boolean;
  } =
    stageMode === 'LETS_JOIN' && battle.improve.summonedAlly
      ? {
          name: POKEMON_SPECIES[battle.improve.summonedAlly.speciesId].name,
          types: POKEMON_SPECIES[battle.improve.summonedAlly.speciesId].types,
          spritePath: POKEMON_SPECIES[battle.improve.summonedAlly.speciesId].spritePath,
          moves: POKEMON_SPECIES[battle.improve.summonedAlly.speciesId].moves,
          isDuo: Boolean(POKEMON_SPECIES[battle.improve.summonedAlly.speciesId].isDuoSummon),
        }
      : stageMode === 'FUSION' && battle.improve.fusionFormId
      ? {
          name: FUSION_FORMS[battle.improve.fusionFormId].name,
          types: FUSION_FORMS[battle.improve.fusionFormId].types,
          spritePath: FUSION_FORMS[battle.improve.fusionFormId].spritePath,
          moves: FUSION_FORMS[battle.improve.fusionFormId].moves,
          isDuo: false,
        }
      : battle.improve.megaActive
      ? {
          name:
            playerPoke.speciesId === 'mewtwo'
              ? battle.improve.megaForm === 'x'
                ? 'Mega Mewtwo X'
                : 'Mega Mewtwo Y'
              : playerPoke.speciesId === 'groudon'
              ? 'Primal Groudon'
              : playerPoke.speciesId === 'kyogre'
              ? 'Primal Kyogre'
              : playerPoke.speciesId === 'rayquaza'
              ? 'Mega Rayquaza'
              : `Mega ${playerSp.name}`,
          types: playerSp.types,
          spritePath:
            playerPoke.speciesId === 'mewtwo'
              ? battle.improve.megaForm === 'x'
                ? '/assets/aistudio/mega_mewtwo_x_1bbe2d29.png'
                : '/assets/aistudio/mega_mewtwo_y_152e53b1.png'
              : playerPoke.speciesId === 'groudon'
              ? '/assets/aistudio/primal_groudan_6158dd74.png'
              : playerPoke.speciesId === 'kyogre'
              ? '/assets/aistudio/primal_kyogre_9f1b6e66.png'
              : playerPoke.speciesId === 'rayquaza'
              ? '/assets/aistudio/mega_rayquaza_2cf3cf60.png'
              : playerSp.spritePath,
          moves: playerSp.moves,
          isDuo: false,
        }
      : {
          name: playerSp.name,
          types: playerSp.types,
          spritePath: playerSp.spritePath,
          moves: playerSp.moves,
          isDuo: false,
        };

  const battleRef = useRef(battle);
  battleRef.current = battle;
  const playerPokeRef = useRef(playerPoke);
  playerPokeRef.current = playerPoke;
  const teamRef = useRef(gameState.team);
  teamRef.current = gameState.team;
  const playerSpNameRef = useRef(playerSp.name);
  playerSpNameRef.current = playerSp.name;
  const stagePlayerPokeRef = useRef(stagePlayerPoke);
  stagePlayerPokeRef.current = stagePlayerPoke;
  const stagePlayerNameRef = useRef(stagePlayerDisplay.name);
  stagePlayerNameRef.current = stagePlayerDisplay.name;

  // Timer animasi nyata terkunci (3 detik kena damage, 5 detik Poké Ball, 4 detik menang/kalah)
  useEffect(() => {
    if (battle.phase === 'PLAYER_CHOICE') {
      setAnimProgress(0);
      wobblePlayedRef.current = 0;
      return;
    }

    let rafId = 0;
    const tick = () => {
      const b = battleRef.current;
      const elapsed = performance.now() - b.phaseStartedAt;
      const pct = Math.min(1, elapsed / Math.max(1, b.phaseDurationMs));
      setAnimProgress(pct);

      // Suara goyangan bola 3x selama fase tangkap 5 detik
      if (b.phase === 'CAPTURE_ANIM' && b.pendingAction?.kind === 'CAPTURE') {
        if (elapsed >= 1300 && wobblePlayedRef.current < 1) {
          wobblePlayedRef.current = 1;
          soundEngine.playBallWobble();
        } else if (elapsed >= 2200 && wobblePlayedRef.current < 2) {
          wobblePlayedRef.current = 2;
          soundEngine.playBallWobble();
        } else if (elapsed >= 3100 && wobblePlayedRef.current < 3) {
          wobblePlayedRef.current = 3;
          soundEngine.playBallWobble();
        } else if (elapsed >= 3900 && wobblePlayedRef.current < 4) {
          wobblePlayedRef.current = 4;
          if (b.pendingAction.caught) {
            soundEngine.playBallCatch();
          } else {
            soundEngine.playBallEscape();
          }
        }
      }

      // Suara progresif 5 detik untuk Improve Anim (Mega, Fusion, Let's Join)
      if (b.phase === 'IMPROVE_ANIM' && b.pendingAction?.kind === 'IMPROVE') {
        if (elapsed >= 0 && wobblePlayedRef.current < 1) {
          wobblePlayedRef.current = 1;
          soundEngine.playImproveCharge(1);
        } else if (elapsed >= 1200 && wobblePlayedRef.current < 2) {
          wobblePlayedRef.current = 2;
          soundEngine.playImproveCharge(2);
        } else if (elapsed >= 2500 && wobblePlayedRef.current < 3) {
          wobblePlayedRef.current = 3;
          soundEngine.playImproveCharge(3);
        } else if (elapsed >= 3800 && wobblePlayedRef.current < 4) {
          wobblePlayedRef.current = 4;
          if (b.pendingAction.improveType === 'MEGA') {
            soundEngine.playMegaTransform();
          } else if (b.pendingAction.improveType === 'FUSION') {
            soundEngine.playFusionConverge();
          } else if (b.pendingAction.improveType === 'LETS_JOIN') {
            soundEngine.playLetsJoinPortal();
          }
        }
      }

      if (elapsed >= b.phaseDurationMs) {
        // Selesaikan fase terkunci!
        if (b.phase === 'DAMAGE_ANIM' && b.pendingAction?.kind === 'ATTACK') {
          const act = b.pendingAction;
          if (act.attacker === 'player') {
            const nextEnemy = { ...b.enemy, hp: act.targetNextHp };
            if (act.nextTurnAfterAnim === 'end_win') {
              // HP lawan = 0 -> jalankan animasi pingsan 5 detik sebelum layar menang
              soundEngine.playFaint();
              onUpdateBattle({
                ...b,
                enemy: nextEnemy,
                phase: 'FAINT_ANIM',
                phaseStartedAt: performance.now(),
                phaseDurationMs: BATTLE_FAINT_DURATION_MS,
                floatingDamage: null,
                pendingAction: {
                  kind: 'FAINT',
                  faintTarget: 'enemy',
                  afterFaint: 'win',
                  faintedName: enemySp.name,
                },
                logMessage: `HP ${enemySp.name} = 0! ${enemySp.name} pingsan...`,
              });
            } else if ((act.remainingStrikes || 0) > 0) {
              // Pukulan ke-2 otomatis untuk unit Duo (Double Pikachu / Double Meowth)
              const { damage: dmg2, effectivenessLabel: effLabel2 } = calculateMoveDamage(
                stagePlayerPokeRef.current,
                nextEnemy,
                act.move,
                b.improve,
                'player'
              );
              const nextEnemyHp2 = Math.max(0, nextEnemy.hp - dmg2);
              soundEngine.playAttack(act.move.power);
              onUpdateBattle({
                ...b,
                enemy: nextEnemy,
                phase: 'DAMAGE_ANIM',
                phaseStartedAt: performance.now(),
                phaseDurationMs: BATTLE_DAMAGE_DURATION_MS,
                turnOwner: 'player',
                floatingDamage: {
                  id: Date.now() + 1,
                  target: 'enemy',
                  amount: dmg2,
                  label: effLabel2 ? `Serangan 2 · ${effLabel2}` : 'Serangan 2!',
                },
                pendingAction: {
                  kind: 'ATTACK',
                  attacker: 'player',
                  move: act.move,
                  damage: dmg2,
                  effectivenessLabel: effLabel2,
                  targetPrevHp: nextEnemy.hp,
                  targetNextHp: nextEnemyHp2,
                  nextTurnAfterAnim: nextEnemyHp2 <= 0 ? 'end_win' : 'enemy_counter',
                  remainingStrikes: (act.remainingStrikes || 1) - 1,
                  strikeIndex: (act.strikeIndex || 1) + 1,
                },
                logMessage: `${stagePlayerNameRef.current} serangan ke-2 dengan ${act.move.name}! ${effLabel2}`.trim(),
              });
            } else {
              // Giliran lawan membalas!
              triggerEnemyAttack(nextEnemy, stagePlayerPokeRef.current, b);
            }
          } else {
            // Serangan lawan selesai
            if (b.improve.letsJoinActive && b.improve.summonedAlly) {
              const allySp = POKEMON_SPECIES[b.improve.summonedAlly.speciesId];
              const remainingTurns = (b.improve.letsJoinTurnsRemaining || 1) - 1;
              if (act.targetNextHp <= 0) {
                soundEngine.playFaint();
                onUpdateBattle({
                  ...b,
                  improve: {
                    ...b.improve,
                    summonedAlly: { ...b.improve.summonedAlly, hp: 0 },
                  },
                  phase: 'FAINT_ANIM',
                  phaseStartedAt: performance.now(),
                  phaseDurationMs: BATTLE_FAINT_DURATION_MS,
                  floatingDamage: null,
                  pendingAction: {
                    kind: 'FAINT',
                    faintTarget: 'player',
                    afterFaint: 'revert_lets_join',
                    faintedName: `${allySp.name} Lv.50`,
                  },
                  logMessage: `HP ${allySp.name} Lv.50 = 0! ${allySp.name} pingsan...`,
                });
              } else if (remainingTurns <= 0) {
                onUpdateBattle({
                  ...b,
                  improve: {
                    ...b.improve,
                    letsJoinActive: false,
                    summonedAlly: undefined,
                    letsJoinTurnsRemaining: undefined,
                  },
                  phase: 'PLAYER_CHOICE',
                  phaseStartedAt: performance.now(),
                  phaseDurationMs: 0,
                  floatingDamage: null,
                  pendingAction: null,
                  logMessage: `${allySp.name} Lv.50 menyelesaikan masa tugas Let's Join dan kembali ke portal! ${playerSpNameRef.current} kembali ke arena.`,
                });
              } else {
                onUpdateBattle({
                  ...b,
                  improve: {
                    ...b.improve,
                    summonedAlly: { ...b.improve.summonedAlly, hp: act.targetNextHp },
                    letsJoinTurnsRemaining: remainingTurns,
                  },
                  phase: 'PLAYER_CHOICE',
                  phaseStartedAt: performance.now(),
                  phaseDurationMs: 0,
                  floatingDamage: null,
                  pendingAction: null,
                  logMessage: `Giliran ${allySp.name} Lv.50! Sisa durasi: ${remainingTurns} turn.`,
                });
              }
            } else if (
              b.improve.fusionActive &&
              b.improve.fusionPokemon &&
              b.improve.fusionFormId
            ) {
              const fusionSp = FUSION_FORMS[b.improve.fusionFormId];
              if (act.targetNextHp <= 0) {
                soundEngine.playFaint();
                onUpdateBattle({
                  ...b,
                  improve: {
                    ...b.improve,
                    fusionPokemon: { ...b.improve.fusionPokemon, hp: 0 },
                  },
                  phase: 'FAINT_ANIM',
                  phaseStartedAt: performance.now(),
                  phaseDurationMs: BATTLE_FAINT_DURATION_MS,
                  floatingDamage: null,
                  pendingAction: {
                    kind: 'FAINT',
                    faintTarget: 'player',
                    afterFaint: 'revert_fusion',
                    faintedName: fusionSp.name,
                  },
                  logMessage: `HP ${fusionSp.name} = 0! Wujud Fusion tumbang...`,
                });
              } else {
                onUpdateBattle({
                  ...b,
                  improve: {
                    ...b.improve,
                    fusionPokemon: { ...b.improve.fusionPokemon, hp: act.targetNextHp },
                  },
                  phase: 'PLAYER_CHOICE',
                  phaseStartedAt: performance.now(),
                  phaseDurationMs: 0,
                  floatingDamage: null,
                  pendingAction: null,
                  logMessage: `Giliran ${fusionSp.name}! Pilih tindakan selanjutnya.`,
                });
              }
            } else {
              onApplyPlayerDamage(act.targetNextHp);
              if (act.nextTurnAfterAnim === 'end_lose') {
                soundEngine.playFaint();
                onUpdateBattle({
                  ...b,
                  phase: 'FAINT_ANIM',
                  phaseStartedAt: performance.now(),
                  phaseDurationMs: BATTLE_FAINT_DURATION_MS,
                  floatingDamage: null,
                  pendingAction: {
                    kind: 'FAINT',
                    faintTarget: 'player',
                    afterFaint: 'switch_or_lose',
                    faintedName: stagePlayerNameRef.current,
                  },
                  logMessage: `HP ${stagePlayerNameRef.current} = 0! ${stagePlayerNameRef.current} pingsan...`,
                });
              } else {
                onUpdateBattle({
                  ...b,
                  phase: 'PLAYER_CHOICE',
                  phaseStartedAt: performance.now(),
                  phaseDurationMs: 0,
                  floatingDamage: null,
                  pendingAction: null,
                  logMessage: `Giliran ${stagePlayerNameRef.current}! Pilih tindakan selanjutnya.`,
                });
              }
            }
          }
        } else if (b.phase === 'FAINT_ANIM' && b.pendingAction?.kind === 'FAINT') {
          const act = b.pendingAction;
          if (act.afterFaint === 'win') {
            const expGain = Math.round(enemySp.baseExpYield * (1 + b.enemy.level * 0.22));
            const coinGain = Math.max(1, Math.round(enemySp.coinReward * (1 + b.enemy.level * 0.08)));
            soundEngine.playVictory();
            onUpdateBattle({
              ...b,
              phase: 'BATTLE_END',
              phaseStartedAt: performance.now(),
              phaseDurationMs: BATTLE_END_DURATION_MS,
              floatingDamage: null,
              pendingAction: {
                kind: 'RESULT',
                outcome: 'WIN',
                expGained: expGain,
                coinsGained: coinGain,
                leveledUp:
                  playerPokeRef.current.level < MAX_POKEMON_LEVEL &&
                  playerPokeRef.current.exp + expGain >= playerPokeRef.current.nextExp,
              },
              logMessage: `Menang! ${enemySp.name} dikalahkan (+${expGain} EXP, +${coinGain} Koin).`,
            });
          } else if (act.afterFaint === 'revert_lets_join') {
            onUpdateBattle({
              ...b,
              improve: {
                ...b.improve,
                letsJoinActive: false,
                summonedAlly: undefined,
                letsJoinTurnsRemaining: undefined,
              },
              phase: 'PLAYER_CHOICE',
              phaseStartedAt: performance.now(),
              phaseDurationMs: 0,
              floatingDamage: null,
              pendingAction: null,
              logMessage: `${act.faintedName} pingsan dan kembali ke portal! ${playerSpNameRef.current} kembali ke arena.`,
            });
          } else if (act.afterFaint === 'revert_fusion') {
            onUpdateBattle({
              ...b,
              improve: {
                ...b.improve,
                fusionPokemon: undefined,
              },
              phase: 'PLAYER_CHOICE',
              phaseStartedAt: performance.now(),
              phaseDurationMs: 0,
              floatingDamage: null,
              pendingAction: null,
              logMessage: `Wujud Fusion ${act.faintedName} pingsan dan terurai! ${playerSpNameRef.current} kembali ke arena.`,
            });
          } else {
            const aliveOther = teamRef.current.find(
              (p) => p.uid !== playerPokeRef.current.uid && p.hp > 0
            );
            if (aliveOther) {
              onSwitchActivePokemon(aliveOther.uid);
              onUpdateBattle({
                ...b,
                improve: {
                  ...b.improve,
                  megaActive: false,
                },
                phase: 'PLAYER_CHOICE',
                phaseStartedAt: performance.now(),
                phaseDurationMs: 0,
                floatingDamage: null,
                pendingAction: null,
                logMessage: `${act.faintedName} tumbang! ${POKEMON_SPECIES[aliveOther.speciesId].name} maju menggantikan.`,
              });
            } else {
              soundEngine.playDefeat();
              onUpdateBattle({
                ...b,
                phase: 'BATTLE_END',
                phaseStartedAt: performance.now(),
                phaseDurationMs: BATTLE_END_DURATION_MS,
                floatingDamage: null,
                pendingAction: {
                  kind: 'RESULT',
                  outcome: 'LOSE',
                  expGained: 0,
                  coinsGained: 0,
                  leveledUp: false,
                },
                logMessage: `Seluruh tim kelelahan! Kembali aman ke Rumah Player...`,
              });
            }
          }
        } else if (b.phase === 'CAPTURE_ANIM' && b.pendingAction?.kind === 'CAPTURE') {
          if (b.pendingAction.caught) {
            const expGain = Math.round(enemySp.baseExpYield * (0.85 + b.enemy.level * 0.2));
            const coinGain = Math.max(1, Math.round(enemySp.coinReward * 0.6));
            soundEngine.playVictory();
            onUpdateBattle({
              ...b,
              phase: 'BATTLE_END',
              phaseStartedAt: performance.now(),
              phaseDurationMs: BATTLE_END_DURATION_MS,
              pendingAction: {
                kind: 'RESULT',
                outcome: 'CAUGHT',
                expGained: expGain,
                coinsGained: coinGain,
                leveledUp:
                  playerPokeRef.current.level < MAX_POKEMON_LEVEL &&
                  playerPokeRef.current.exp + expGain >= playerPokeRef.current.nextExp,
              },
              logMessage: `Luar biasa! ${enemySp.name} resmi bergabung (+${expGain} EXP, +${coinGain} Koin).`,
            });
          } else {
            // Lolos dari bola -> lawan langsung menyerang!
            triggerEnemyAttack(b.enemy, stagePlayerPokeRef.current, b);
          }
        } else if (b.phase === 'IMPROVE_ANIM' && b.pendingAction?.kind === 'IMPROVE') {
          const act = b.pendingAction;
          onUpdateBattle({
            ...b,
            improve: act.nextImproveState,
            phase: 'PLAYER_CHOICE',
            phaseStartedAt: performance.now(),
            phaseDurationMs: 0,
            floatingDamage: null,
            pendingAction: null,
            logMessage: act.completionLog,
          });
        } else if (b.phase === 'ITEM_ANIM' && b.pendingAction?.kind === 'USE_BERRY') {
          const act = b.pendingAction;
          if (stageMode === 'LETS_JOIN' && b.improve.summonedAlly) {
            onConsumeBerryOnly(act.berryId);
            const updatedAlly = { ...b.improve.summonedAlly, hp: act.targetNextHp };
            triggerEnemyAttack(b.enemy, updatedAlly, {
              ...b,
              improve: { ...b.improve, summonedAlly: updatedAlly },
              logMessage: `${stagePlayerDisplay.name} memakan ${act.berryName}! Pemulihan +${act.healAmount} HP berhasil.`,
            });
          } else if (stageMode === 'FUSION' && b.improve.fusionPokemon) {
            onConsumeBerryOnly(act.berryId);
            const updatedFusion = { ...b.improve.fusionPokemon, hp: act.targetNextHp };
            triggerEnemyAttack(b.enemy, updatedFusion, {
              ...b,
              improve: { ...b.improve, fusionPokemon: updatedFusion },
              logMessage: `${stagePlayerDisplay.name} memakan ${act.berryName}! Pemulihan +${act.healAmount} HP berhasil.`,
            });
          } else {
            const finalHp = onUseBerryInBattle(act.berryId);
            const updatedPlayer = { ...playerPokeRef.current, hp: finalHp };
            triggerEnemyAttack(b.enemy, updatedPlayer, {
              ...b,
              logMessage: `${stagePlayerDisplay.name} memakan ${act.berryName}! Pemulihan +${act.healAmount} HP berhasil.`,
            });
          }
        } else if (b.phase === 'BATTLE_END' && b.pendingAction?.kind === 'RESULT') {
          const res = b.pendingAction;
          onFinishBattle({
            outcome: res.outcome,
            expGained: res.expGained,
            coinsGained: res.coinsGained,
            caughtEnemy: res.outcome === 'CAUGHT' ? b.enemy : undefined,
          });
        }
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [battle.phase, battle.phaseStartedAt]);

  const triggerEnemyAttack = (
    currentEnemy: ActiveBattleState['enemy'],
    currentPlayer: PokemonInstance,
    currentBattle: ActiveBattleState
  ) => {
    const move = enemySp.moves[Math.floor(Math.random() * enemySp.moves.length)];
    const { damage, effectivenessLabel } = calculateMoveDamage(
      currentEnemy,
      currentPlayer,
      move,
      currentBattle.improve,
      'enemy'
    );
    const nextHp = Math.max(0, currentPlayer.hp - damage);
    soundEngine.playAttack(move.power);

    onUpdateBattle({
      ...currentBattle,
      enemy: currentEnemy,
      phase: 'DAMAGE_ANIM',
      phaseStartedAt: performance.now(),
      phaseDurationMs: BATTLE_DAMAGE_DURATION_MS,
      turnOwner: 'enemy',
      floatingDamage: {
        id: Date.now(),
        target: 'player',
        amount: damage,
        label: effectivenessLabel,
      },
      pendingAction: {
        kind: 'ATTACK',
        attacker: 'enemy',
        move,
        damage,
        effectivenessLabel,
        targetPrevHp: currentPlayer.hp,
        targetNextHp: nextHp,
        nextTurnAfterAnim: nextHp <= 0 ? 'end_lose' : 'player_choice',
      },
      logMessage: `${enemySp.name} liar menggunakan ${move.name}! ${effectivenessLabel}`.trim(),
    });
  };

  const handlePlayerMove = (move: MoveDef) => {
    if (battle.phase !== 'PLAYER_CHOICE') return;
    const isDuo = Boolean(stagePlayerDisplay.isDuo);
    const { damage, effectivenessLabel } = calculateMoveDamage(
      stagePlayerPoke,
      battle.enemy,
      move,
      battle.improve,
      'player'
    );
    const nextEnemyHp = Math.max(0, battle.enemy.hp - damage);
    soundEngine.playAttack(move.power);

    const floatLabel = isDuo
      ? effectivenessLabel
        ? `Serangan 1 · ${effectivenessLabel}`
        : 'Serangan 1!'
      : effectivenessLabel;

    onUpdateBattle({
      ...battle,
      phase: 'DAMAGE_ANIM',
      phaseStartedAt: performance.now(),
      phaseDurationMs: BATTLE_DAMAGE_DURATION_MS,
      turnOwner: 'player',
      floatingDamage: {
        id: Date.now(),
        target: 'enemy',
        amount: damage,
        label: floatLabel,
      },
      pendingAction: {
        kind: 'ATTACK',
        attacker: 'player',
        move,
        damage,
        effectivenessLabel,
        targetPrevHp: battle.enemy.hp,
        targetNextHp: nextEnemyHp,
        nextTurnAfterAnim: nextEnemyHp <= 0 ? 'end_win' : 'enemy_counter',
        remainingStrikes: isDuo ? 1 : 0,
        strikeIndex: 1,
      },
      logMessage: isDuo
        ? `${stagePlayerDisplay.name} (Serangan 1/2) menggunakan ${move.name}! ${effectivenessLabel}`.trim()
        : `${stagePlayerDisplay.name} menggunakan ${move.name}! ${effectivenessLabel}`.trim(),
    });
  };

  const handleThrowBall = (ballId: BallId) => {
    if (battle.phase !== 'PLAYER_CHOICE') return;
    if (enemyUncatchable) return;
    if ((gameState.bag.balls[ballId] || 0) <= 0) return;

    onConsumeBall(ballId);
    soundEngine.playBallThrow();
    const attempt = calculateCatchAttempt(battle.enemy, ballId, enemyUncatchable);

    onUpdateBattle({
      ...battle,
      phase: 'CAPTURE_ANIM',
      phaseStartedAt: performance.now(),
      phaseDurationMs: BATTLE_CAPTURE_DURATION_MS,
      floatingDamage: null,
      pendingAction: {
        kind: 'CAPTURE',
        ballId,
        caught: attempt.caught,
        guaranteedLowHp: attempt.guaranteedLowHp,
      },
      logMessage: attempt.guaranteedLowHp
        ? `HP ${enemySp.name} sangat rendah! Melempar ${POKE_BALLS[ballId].name} (100% Tangkap)...`
        : `Melempar ${POKE_BALLS[ballId].name} ke arah ${enemySp.name}...`,
    });
  };

  const handleUseBerry = (berryId: string) => {
    if (battle.phase !== 'PLAYER_CHOICE') return;
    if (stagePlayerPoke.hp >= stagePlayerPoke.maxHp) return;
    const berry = BERRY_MAP[berryId];
    if (!berry) return;

    soundEngine.playHeal();
    const currentHp =
      stageMode === 'LETS_JOIN' && battle.improve.summonedAlly
        ? battle.improve.summonedAlly.hp
        : stageMode === 'FUSION' && battle.improve.fusionPokemon
        ? battle.improve.fusionPokemon.hp
        : stagePlayerPoke.hp;
    const maxHp =
      stageMode === 'LETS_JOIN' && battle.improve.summonedAlly
        ? battle.improve.summonedAlly.maxHp
        : stageMode === 'FUSION' && battle.improve.fusionPokemon
        ? battle.improve.fusionPokemon.maxHp
        : stagePlayerPoke.maxHp;
    const newHp = Math.min(maxHp, currentHp + berry.healAmount);

    onUpdateBattle({
      ...battle,
      phase: 'ITEM_ANIM',
      phaseStartedAt: performance.now(),
      phaseDurationMs: BATTLE_ITEM_DURATION_MS,
      pendingAction: {
        kind: 'USE_BERRY',
        berryId,
        berryName: berry.name,
        healAmount: berry.healAmount,
        targetPrevHp: currentHp,
        targetNextHp: newHp,
      },
      logMessage: `${stagePlayerDisplay.name} menggunakan ${berry.name} (+${berry.healAmount} HP)... (4 detik)`,
    });
  };

  // Gabungan Tim & Penyimpanan untuk Fusion (2-5 Pokémon)
  const ownedRoster = useMemo(
    () => [
      ...gameState.team.map((p) => ({ pokemon: p, source: 'Tim' as const })),
      ...gameState.storage.map((p) => ({ pokemon: p, source: 'Simpanan' as const })),
    ],
    [gameState.team, gameState.storage]
  );

  const selectedFusionPokemon = useMemo(
    () =>
      ownedRoster
        .filter((item) => selectedFusionUids.includes(item.pokemon.uid))
        .map((item) => item.pokemon),
    [ownedRoster, selectedFusionUids]
  );

  const matchedFusionForms = useMemo(
    () => matchFusionRecipes(selectedFusionPokemon),
    [selectedFusionPokemon]
  );

  const activeFusionPreview = useMemo(() => {
    if (matchedFusionForms.length === 0) return null;
    if (chosenFusionFormId) {
      const explicit = matchedFusionForms.find((f) => f.id === chosenFusionFormId);
      if (explicit) return explicit;
    }
    return matchedFusionForms[0];
  }, [matchedFusionForms, chosenFusionFormId]);

  const megaEligible = canMegaEvolve(playerPoke.speciesId);
  const megaLevelOk = playerPoke.level >= MEGA_MIN_LEVEL;
  const letsJoinLevelOk = playerPoke.level >= LETS_JOIN_MIN_LEVEL;
  const fusionEligibleCount = useMemo(
    () => ownedRoster.filter((item) => item.pokemon.level >= FUSION_MIN_LEVEL).length,
    [ownedRoster]
  );
  const letsJoinCandidates = useMemo(
    () => getLetsJoinCandidates(playerPoke.speciesId),
    [playerPoke.speciesId]
  );

  const handleActivateMega = (form: 'x' | 'y' | 'primal' | 'mega' = 'mega') => {
    if (
      battle.phase !== 'PLAYER_CHOICE' ||
      battle.improve.megaActive ||
      stageMode !== 'NORMAL' ||
      !megaEligible ||
      !megaLevelOk
    ) {
      return;
    }
    const formName =
      form === 'x'
        ? 'Mega Mewtwo X'
        : form === 'y'
        ? 'Mega Mewtwo Y'
        : form === 'primal'
        ? `Primal ${playerSp.name}`
        : `Mega ${playerSp.name}`;

    soundEngine.playImproveCharge(1);
    setImproveView('OVERVIEW');
    setSubMenu('MOVES');
    onUpdateBattle({
      ...battle,
      phase: 'IMPROVE_ANIM',
      phaseStartedAt: performance.now(),
      phaseDurationMs: BATTLE_IMPROVE_DURATION_MS,
      pendingAction: {
        kind: 'IMPROVE',
        improveType: 'MEGA',
        nextImproveState: {
          ...battle.improve,
          megaActive: true,
          megaForm: form,
        },
        completionLog: `${formName} bangkit di Lv.${playerPoke.level}! Seluruh kekuatan meningkat 1.5× lipat!`,
      },
      logMessage: `Mempersiapkan ${formName} (${playerSp.name} Lv.${playerPoke.level})... (5 detik)`,
    });
  };

  const handleToggleFusionUid = (uid: string) => {
    const entry = ownedRoster.find((item) => item.pokemon.uid === uid);
    if (!entry || entry.pokemon.level < FUSION_MIN_LEVEL) return;
    soundEngine.playClick();
    setSelectedFusionUids((prev) => {
      if (prev.includes(uid)) {
        return prev.filter((id) => id !== uid);
      }
      if (prev.length >= 5) return prev;
      return [...prev, uid];
    });
  };

  const handleQuickFillRecipe = (requiredSpeciesIds: string[], formId: FusionFormId) => {
    soundEngine.playClick();
    const picked: string[] = [];
    for (const reqId of requiredSpeciesIds) {
      const match = ownedRoster.find(
        (item) =>
          item.pokemon.speciesId === reqId &&
          item.pokemon.level >= FUSION_MIN_LEVEL &&
          !picked.includes(item.pokemon.uid)
      );
      if (match) picked.push(match.pokemon.uid);
    }
    setSelectedFusionUids(picked);
    setChosenFusionFormId(formId);
  };

  const handleActivateFusion = () => {
    if (
      battle.phase !== 'PLAYER_CHOICE' ||
      battle.improve.fusionActive ||
      battle.improve.letsJoinActive ||
      !activeFusionPreview ||
      selectedFusionPokemon.length < 2 ||
      selectedFusionPokemon.length > 5 ||
      !selectedFusionPokemon.every((p) => p.level >= FUSION_MIN_LEVEL)
    ) {
      return;
    }
    const fusedInstance = createFusionPokemonInstance(activeFusionPreview, selectedFusionPokemon);
    const ingredientNames = selectedFusionPokemon.map(
      (p) => POKEMON_SPECIES[p.speciesId].name
    );
    soundEngine.playImproveCharge(1);
    setImproveView('OVERVIEW');
    setSubMenu('MOVES');
    onUpdateBattle({
      ...battle,
      phase: 'IMPROVE_ANIM',
      phaseStartedAt: performance.now(),
      phaseDurationMs: BATTLE_IMPROVE_DURATION_MS,
      pendingAction: {
        kind: 'IMPROVE',
        improveType: 'FUSION',
        nextImproveState: {
          ...battle.improve,
          megaActive: false,
          fusionActive: true,
          fusionFormId: activeFusionPreview.id,
          fusionPokemon: fusedInstance,
          fusionIngredientNames: ingredientNames,
        },
        completionLog: `Fusion berhasil! ${ingredientNames.join(' + ')} menyatu menjadi ${activeFusionPreview.name} (sementara battle)!`,
      },
      logMessage: `Menyatukan energi ${ingredientNames.length} Pokémon menjadi ${activeFusionPreview.name}... (5 detik)`,
    });
  };

  const handleSummonLetsJoin = (
    targetSpeciesId: string,
    turnCount: number,
    berryCost: number,
    reqBerryId: string
  ) => {
    const ownedSpecific = gameState.bag.berries[reqBerryId] || 0;
    if (
      battle.phase !== 'PLAYER_CHOICE' ||
      battle.improve.letsJoinActive ||
      battle.improve.fusionActive ||
      ownedSpecific < berryCost
    ) {
      return;
    }
    onConsumeMaxBerries(reqBerryId, berryCost);
    const ally = createPokemonInstance(targetSpeciesId, 50);
    const allySp = POKEMON_SPECIES[targetSpeciesId];
    const reqBerryName = BERRY_MAP[reqBerryId]?.name || reqBerryId;
    soundEngine.playImproveCharge(1);
    setImproveView('OVERVIEW');
    setSubMenu('MOVES');
    onUpdateBattle({
      ...battle,
      phase: 'IMPROVE_ANIM',
      phaseStartedAt: performance.now(),
      phaseDurationMs: BATTLE_IMPROVE_DURATION_MS,
      pendingAction: {
        kind: 'IMPROVE',
        improveType: 'LETS_JOIN',
        nextImproveState: {
          ...battle.improve,
          megaActive: false,
          letsJoinActive: true,
          summonedAlly: ally,
          summonedFromName: playerSp.name,
          letsJoinTurnsRemaining: turnCount,
        },
        completionLog: `Let's Join ! ${playerSp.name} menggunakan ${berryCost}× ${reqBerryName} dan memanggil ${allySp.name} Lv.50 bertarung selama ${turnCount} turn!`,
      },
      logMessage: `Membuka portal ${reqBerryName} untuk memanggil ${allySp.name} Lv.50 (${turnCount} turn)... (5 detik)`,
    });
  };

  // Hitung HP interpolasi halus selama fase DAMAGE_ANIM (3 detik)
  let displayedEnemyHp = battle.enemy.hp;
  let displayedPlayerHp = stagePlayerPoke.hp;
  let enemyShaking = false;
  let playerShaking = false;

  if (battle.phase === 'DAMAGE_ANIM' && battle.pendingAction?.kind === 'ATTACK') {
    const act = battle.pendingAction;
    const drainT = Math.min(1, animProgress / 0.85);
    const interp = Math.round(
      act.targetPrevHp + (act.targetNextHp - act.targetPrevHp) * drainT
    );
    if (act.attacker === 'player') {
      displayedEnemyHp = interp;
      enemyShaking = animProgress < 0.72;
    } else {
      displayedPlayerHp = interp;
      playerShaking = animProgress < 0.72;
    }
  }

  const enemyHpPct = Math.max(0, Math.min(100, (displayedEnemyHp / battle.enemy.maxHp) * 100));
  const playerHpPct = Math.max(
    0,
    Math.min(100, (displayedPlayerHp / Math.max(1, stagePlayerPoke.maxHp)) * 100)
  );
  const lowHpGuaranteed =
    !enemyUncatchable && battle.enemy.hp / battle.enemy.maxHp <= LOW_HP_GUARANTEED_THRESHOLD;

  const isCapturing = battle.phase === 'CAPTURE_ANIM' && battle.pendingAction?.kind === 'CAPTURE';
  const captureResultShown = isCapturing && animProgress >= 0.78;
  const captureBall =
    isCapturing && battle.pendingAction?.kind === 'CAPTURE'
      ? POKE_BALLS[battle.pendingAction.ballId]
      : null;

  const isImprovingAnim = battle.phase === 'IMPROVE_ANIM' && battle.pendingAction?.kind === 'IMPROVE';
  const improveType = isImprovingAnim ? (battle.pendingAction as any).improveType : null;

  const isEnemyFainting =
    battle.phase === 'FAINT_ANIM' &&
    battle.pendingAction?.kind === 'FAINT' &&
    battle.pendingAction.faintTarget === 'enemy';
  const isPlayerFainting =
    battle.phase === 'FAINT_ANIM' &&
    battle.pendingAction?.kind === 'FAINT' &&
    battle.pendingAction.faintTarget === 'player';

  if (isEnemyFainting) {
    displayedEnemyHp = 0;
  }
  if (isPlayerFainting) {
    displayedPlayerHp = 0;
  }

  const enemyStillDown =
    !isEnemyFainting && battle.phase === 'BATTLE_END' && battle.enemy.hp <= 0;
  const playerStillDown =
    !isPlayerFainting && battle.phase === 'BATTLE_END' && stagePlayerPoke.hp <= 0;

  const hasAnyStageImprove = stageMode !== 'NORMAL';

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#2B2118]/75 p-2 sm:p-4">
      <div className="w-full max-w-5xl max-h-[95vh] bg-[#F7F1E3] border-2 border-[#D9CCB4] rounded-2xl shadow-2xl overflow-y-auto parchment-scroll flex flex-col">
        {/* Header Arena Battle */}
        <div className="flex items-center justify-between px-4 py-2 bg-[#EFE6D2] border-b border-[#D9CCB4] shrink-0">
          <div className="flex items-center gap-2">
            <Swords className="w-4 h-4 text-[#D94E41]" />
            <span className="font-display text-xs sm:text-sm font-bold text-[#4A3728]">
              Pertarungan Liar · Kecepatan Terkunci 1×
            </span>
          </div>
          <span className="text-xs font-semibold text-[#7A6652] tabular-nums">
            {battle.phase === 'DAMAGE_ANIM'
              ? 'Animasi Serangan (3 dtk)'
              : battle.phase === 'FAINT_ANIM'
              ? 'Pokémon Pingsan (5 dtk)'
              : battle.phase === 'CAPTURE_ANIM'
              ? 'Animasi Tangkap (5 dtk)'
              : battle.phase === 'IMPROVE_ANIM'
              ? 'Animasi Improve (5 dtk)'
              : battle.phase === 'ITEM_ANIM'
              ? 'Animasi Penggunaan Item (4 dtk)'
              : battle.phase === 'BATTLE_END'
              ? 'Menyelesaikan Hasil (4 dtk)'
              : 'Giliran Anda'}
          </span>
        </div>

        {/* Panggung Pertarungan */}
        <div className="relative bg-gradient-to-b from-[#DCEAD2] via-[#E9E4C9] to-[#DDD0B3] px-4 py-2.5 sm:px-5 sm:py-3 min-h-[172px] sm:min-h-[192px] flex flex-col justify-between overflow-hidden shrink-0">
          {/* Overlay Cinematic Item Anim 4 Detik */}
          {battle.phase === 'ITEM_ANIM' && battle.pendingAction?.kind === 'USE_BERRY' && (
            <div className="absolute inset-0 z-30 bg-[#1B140E]/88 backdrop-blur-[2px] flex flex-col items-center justify-center p-4 text-center">
              <div className="absolute top-3 inset-x-4 flex items-center justify-between text-xs font-bold text-[#6EE7B7] tabular-nums">
                <span className="uppercase tracking-wider">
                  🌿 Penggunaan Item Pemulihan 🌿
                </span>
                <span>{(4 * (1 - animProgress)).toFixed(1)}s</span>
              </div>
              <div className="relative my-auto flex flex-col items-center justify-center space-y-3">
                <div className="relative w-24 h-24 sm:w-32 sm:h-32 flex items-center justify-center">
                  <div className="absolute inset-0 rounded-full bg-[#2F855A]/50 animate-ping opacity-75" />
                  <div
                    className="absolute -inset-3 rounded-full border-2 border-dashed border-[#6EE7B7] animate-spin"
                    style={{ animationDuration: '3s' }}
                  />
                  <div className="w-16 h-16 rounded-full bg-[#2F855A] flex items-center justify-center shadow-lg border-2 border-[#FFFDF8]">
                    <span className="text-2xl font-black text-white">🌿</span>
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="font-display text-base sm:text-lg font-bold text-white drop-shadow">
                    Memberikan {battle.pendingAction.berryName} ke {stagePlayerDisplay.name}...
                  </div>
                  <div className="text-xs text-[#E5D8BC]">
                    Pemulihan +{battle.pendingAction.healAmount} HP sedang diproses (4 detik)
                  </div>
                </div>
                <div className="w-48 sm:w-64 h-2 bg-[#4A3728] rounded-full overflow-hidden border border-[#D9CCB4]">
                  <div
                    className="h-full bg-[#2F855A] transition-all duration-100"
                    style={{ width: `${animProgress * 100}%` }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Overlay Cinematic Improve Anim 5 Detik */}
          {isImprovingAnim && (
            <div className="absolute inset-0 z-30 bg-[#1B140E]/88 backdrop-blur-[2px] flex flex-col items-center justify-center p-4 text-center">
              <div className="absolute top-3 inset-x-4 flex items-center justify-between text-xs font-bold text-[#FDE68A] tabular-nums">
                <span className="uppercase tracking-wider">
                  {improveType === 'MEGA'
                    ? '✨ Mega Evolution Transformasi ✨'
                    : improveType === 'FUSION'
                    ? '🔮 Konvergensi Energi Fusion 🔮'
                    : '🌀 Portal Pemanggilan Let’s Join ! 🌀'}
                </span>
                <span>{(5 * (1 - animProgress)).toFixed(1)}s</span>
              </div>
              <div className="relative my-auto flex flex-col items-center justify-center space-y-3">
                <div className="relative w-28 h-28 sm:w-36 sm:h-36 flex items-center justify-center">
                  <div
                    className={`absolute inset-0 rounded-full animate-ping opacity-75 ${
                      improveType === 'MEGA'
                        ? 'bg-[#D97706]/50'
                        : improveType === 'FUSION'
                        ? 'bg-[#7C3AED]/50'
                        : 'bg-[#2F855A]/50'
                    }`}
                  />
                  <div
                    className={`absolute -inset-4 rounded-full border-2 border-dashed animate-spin ${
                      improveType === 'MEGA'
                        ? 'border-[#FDE68A]'
                        : improveType === 'FUSION'
                        ? 'border-[#DDD6FE]'
                        : 'border-[#6EE7B7]'
                    }`}
                    style={{ animationDuration: '4s' }}
                  />
                  <img
                    src={stagePlayerDisplay.spritePath}
                    alt="Improving"
                    referrerPolicy="no-referrer"
                    className="w-24 h-24 sm:w-32 sm:h-32 object-contain drop-shadow-[0_0_25px_rgba(255,255,255,0.8)] scale-110 transition-transform duration-500"
                    style={{
                      transform: `scale(${1 + Math.sin(animProgress * Math.PI * 4) * 0.14})`,
                    }}
                  />
                </div>
                <div className="space-y-1">
                  <div className="font-display text-base sm:text-lg font-bold text-white drop-shadow">
                    {improveType === 'MEGA'
                      ? `Membangkitkan Kekuatan Sejati ${playerSp.name}...`
                      : improveType === 'FUSION'
                      ? 'Menyatukan Jiwa & Raga Pokémon ke Wujud Tertinggi...'
                      : 'Membuka Gerbang Dimensi Sekutu Lv. 50...'}
                  </div>
                  <div className="text-xs text-[#E5D8BC]">
                    Transformasi 5 detik sedang berlangsung · Harap tunggu sebentar
                  </div>
                </div>
                <div className="w-48 sm:w-64 h-2 bg-[#4A3728] rounded-full overflow-hidden border border-[#D9CCB4]">
                  <div
                    className={`h-full transition-all duration-100 ${
                      improveType === 'MEGA'
                        ? 'bg-[#D97706]'
                        : improveType === 'FUSION'
                        ? 'bg-[#7C3AED]'
                        : 'bg-[#2F855A]'
                    }`}
                    style={{ width: `${animProgress * 100}%` }}
                  />
                </div>
              </div>
            </div>
          )}
          {/* Baris Atas: Kartu Status Player (Kiri Atas), Sprite Lawan (Kanan Atas) */}
          <div className="flex items-start justify-between gap-3">
            {/* Kartu Status Player Pokémon (Kiri Atas) */}
            <div className="w-72 sm:w-96 bg-[#F7F1E3]/95 border border-[#D9CCB4] rounded-xl p-2.5 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-xs sm:text-sm font-bold text-[#4A3728] truncate">
                  {stagePlayerDisplay.name}
                </span>
                <span className="text-xs font-bold text-[#2F855A] tabular-nums shrink-0">
                  Lv.{stagePlayerPoke.level}
                </span>
              </div>
              <div className="mt-1 flex items-center justify-between text-[16.5px] leading-snug text-[#7A6652] tabular-nums">
                <span className="truncate">{stagePlayerDisplay.types.join(' / ')}</span>
                <span className="shrink-0">
                  HP {displayedPlayerHp}/{stagePlayerPoke.maxHp}
                </span>
              </div>
              <div className="mt-1 h-2 w-full bg-[#EFE6D2] rounded-full overflow-hidden border border-[#D9CCB4]">
                <div
                  className={`h-full ${
                    playerHpPct > 50
                      ? 'bg-[#2F855A]'
                      : playerHpPct > 20
                      ? 'bg-[#D97706]'
                      : 'bg-[#D94E41]'
                  }`}
                  style={{ width: `${playerHpPct}%` }}
                />
              </div>
              {hasAnyStageImprove && (
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {stageMode === 'MEGA' && (
                    <span className="px-1.5 py-0.5 rounded bg-[#D97706] text-white text-[15px] leading-tight font-bold">
                      MEGA · 1.5× KEKUATAN
                    </span>
                  )}
                  {stageMode === 'FUSION' && (
                    <span className="px-1.5 py-0.5 rounded bg-[#7C3AED] text-white text-[15px] leading-tight font-bold">
                      FUSION · {battle.improve.fusionIngredientNames?.length || 2} POKÉMON
                    </span>
                  )}
                  {stageMode === 'LETS_JOIN' && (
                    <span className="px-1.5 py-0.5 rounded bg-[#2F855A] text-white text-[15px] leading-tight font-bold">
                      LET&apos;S JOIN! · LV.50 · SISA {battle.improve.letsJoinTurnsRemaining ?? 1} TURN
                      {stagePlayerDisplay.isDuo ? ' · 2× SERANGAN' : ''}
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Sprite Lawan (Kanan Atas) */}
            <div className="relative w-28 h-24 sm:w-32 sm:h-28 flex items-center justify-center ml-auto">
              <div className="absolute bottom-1 w-24 h-4 rounded-full bg-[#4A3728]/20" />

              {/* Tampilkan sprite lawan kecuali saat sedang masuk ke Poké Ball */}
              {(!isCapturing ||
                animProgress < 0.22 ||
                (captureResultShown &&
                  battle.pendingAction?.kind === 'CAPTURE' &&
                  !battle.pendingAction.caught)) && (
                <div
                  className={`relative ${
                    isEnemyFainting
                      ? 'animate-pokemon-faint-5s'
                      : enemyShaking
                      ? 'animate-battle-shake'
                      : enemyStillDown
                      ? 'opacity-35 grayscale translate-y-4 -rotate-12'
                      : ''
                  }`}
                >
                  <img
                    src={enemySp.spritePath}
                    alt={enemySp.name}
                    referrerPolicy="no-referrer"
                    className="w-24 h-24 sm:w-28 sm:h-28 object-contain drop-shadow-md transition-opacity duration-200"
                    style={{
                      opacity: enemyShaking && Math.floor(animProgress * 24) % 2 === 0 ? 0.65 : 1,
                    }}
                  />
                  {enemyShaking && (
                    <div className="absolute inset-0 rounded-full bg-[#DC2626]/35 pointer-events-none" />
                  )}
                </div>
              )}

              {isEnemyFainting && (
                <FaintingVisualCue
                  progress={animProgress}
                  remainingSeconds={5 * (1 - animProgress)}
                />
              )}

              {/* Animasi Poké Ball 5 Detik (Meluncur dari kiri bawah ke kanan atas) */}
              {isCapturing && captureBall && (
                <div
                  className={`relative z-10 flex flex-col items-center ${
                    animProgress >= 0.24 && animProgress < 0.78 ? 'animate-ball-wobble' : ''
                  }`}
                  style={{
                    transform:
                      animProgress < 0.24
                        ? `translate(${-180 * (1 - animProgress / 0.24)}px, ${
                            75 * (1 - animProgress / 0.24) -
                            Math.sin((animProgress / 0.24) * Math.PI) * 75
                          }px) scale(${0.65 + (animProgress / 0.24) * 0.45})`
                        : undefined,
                  }}
                >
                  {/* Kilatan Cahaya Keemasan (Sukses) atau Kepulan Asap Merah (Gagal) */}
                  {captureResultShown && battle.pendingAction?.kind === 'CAPTURE' && (
                    <div className="absolute -inset-6 rounded-full pointer-events-none flex items-center justify-center">
                      {battle.pendingAction.caught ? (
                        <div className="absolute inset-0 rounded-full bg-[#FCD34D]/40 animate-ping" />
                      ) : (
                        <div className="absolute inset-0 rounded-full bg-[#EF4444]/40 animate-pulse" />
                      )}
                    </div>
                  )}

                  <div
                    className={`w-11 h-11 rounded-full border-3 border-[#4A3728] relative overflow-hidden shadow-lg ${
                      captureResultShown && battle.pendingAction?.kind === 'CAPTURE'
                        ? battle.pendingAction.caught
                          ? 'ring-4 ring-[#FCD34D] drop-shadow-[0_0_12px_rgba(252,211,77,0.9)]'
                          : 'ring-4 ring-[#EF4444] drop-shadow-[0_0_12px_rgba(239,68,68,0.9)]'
                        : ''
                    }`}
                    style={{ backgroundColor: '#FFFFFF' }}
                  >
                    <div
                      className="w-full h-1/2 border-b-3 border-[#4A3728]"
                      style={{ backgroundColor: captureBall.color }}
                    />
                    <div
                      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full border-2 border-[#4A3728]"
                      style={{ backgroundColor: captureBall.trimColor }}
                    />
                  </div>
                  {captureResultShown && (
                    <div
                      className={`mt-2 px-3 py-1 rounded-lg text-xs font-bold text-white whitespace-nowrap shadow-lg animate-bounce ${
                        battle.pendingAction?.kind === 'CAPTURE' && battle.pendingAction.caught
                          ? 'bg-[#2F855A] border border-[#A7F3D0]'
                          : 'bg-[#D94E41] border border-[#FCA5A5]'
                      }`}
                    >
                      {battle.pendingAction?.kind === 'CAPTURE' && battle.pendingAction.caught
                        ? '✨ BERHASIL DITANGKAP! ✨'
                        : '💥 POKÉMON LOLOS! 💥'}
                    </div>
                  )}
                </div>
              )}

              {/* Floating Damage Lawan */}
              {battle.floatingDamage?.target === 'enemy' && (
                <div
                  key={battle.floatingDamage.id}
                  className="absolute top-0 left-1/2 -translate-x-1/2 animate-float-damage pointer-events-none text-center z-20"
                >
                  <div className="font-display text-xl sm:text-2xl font-extrabold text-[#DC2626] drop-shadow-[0_2px_2px_rgba(255,255,255,0.95)] tabular-nums">
                    -{battle.floatingDamage.amount}
                  </div>
                  {battle.floatingDamage.label && (
                    <div className="text-[16.5px] leading-snug font-bold text-[#4A3728] bg-[#F7F1E3]/90 px-2 py-0.5 rounded whitespace-nowrap">
                      {battle.floatingDamage.label}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Baris Bawah: Sprite Player (Kiri Bawah), Kartu Status Lawan (Kanan Bawah) */}
          <div className="flex items-end justify-between gap-3 mt-1.5">
            {/* Sprite Player Pokémon (Kiri Bawah) */}
            <div className="relative w-32 h-22 sm:w-36 sm:h-24 flex items-center justify-center">
              <div
                className={`absolute bottom-0.5 h-4 rounded-full bg-[#4A3728]/20 ${
                  stagePlayerDisplay.isDuo ? 'w-28' : 'w-20'
                }`}
              />
              {hasAnyStageImprove && (
                <div
                  className={`absolute inset-1 rounded-full blur-md pointer-events-none ${
                    stageMode === 'MEGA'
                      ? 'bg-[#D97706]/35'
                      : stageMode === 'FUSION'
                      ? 'bg-[#7C3AED]/30'
                      : 'bg-[#2F855A]/30'
                  }`}
                />
              )}
              {stagePlayerDisplay.isDuo ? (
                <div
                  className={`relative flex items-end justify-center ${
                    isPlayerFainting
                      ? 'animate-pokemon-faint-5s'
                      : playerShaking
                      ? 'animate-battle-shake'
                      : playerStillDown
                      ? 'opacity-35 grayscale translate-y-4 -rotate-12'
                      : ''
                  }`}
                >
                  <img
                    src={stagePlayerDisplay.spritePath}
                    alt={`${stagePlayerDisplay.name} 1`}
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 sm:w-20 sm:h-20 object-contain drop-shadow-md -mr-2"
                    style={{
                      opacity: playerShaking && Math.floor(animProgress * 24) % 2 === 0 ? 0.65 : 1,
                    }}
                  />
                  <img
                    src={stagePlayerDisplay.spritePath}
                    alt={`${stagePlayerDisplay.name} 2`}
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 sm:w-20 sm:h-20 object-contain drop-shadow-md -ml-1 translate-y-0.5"
                    style={{
                      opacity: playerShaking && Math.floor(animProgress * 24) % 2 === 0 ? 0.65 : 1,
                    }}
                  />
                  {playerShaking && (
                    <div className="absolute inset-0 rounded-full bg-[#DC2626]/35 pointer-events-none" />
                  )}
                </div>
              ) : (
                <div
                  className={`relative ${
                    isPlayerFainting
                      ? 'animate-pokemon-faint-5s'
                      : playerShaking
                      ? 'animate-battle-shake'
                      : playerStillDown
                      ? 'opacity-35 grayscale translate-y-4 -rotate-12'
                      : ''
                  }`}
                >
                  <img
                    src={stagePlayerDisplay.spritePath}
                    alt={stagePlayerDisplay.name}
                    referrerPolicy="no-referrer"
                    className={`w-20 h-20 sm:w-24 sm:h-24 object-contain drop-shadow-md ${
                      stageMode === 'FUSION' ? 'rounded-xl' : ''
                    }`}
                    style={{
                      opacity: playerShaking && Math.floor(animProgress * 24) % 2 === 0 ? 0.65 : 1,
                    }}
                  />
                  {playerShaking && (
                    <div className="absolute inset-0 rounded-full bg-[#DC2626]/35 pointer-events-none" />
                  )}
                </div>
              )}

              {isPlayerFainting && (
                <FaintingVisualCue
                  progress={animProgress}
                  remainingSeconds={5 * (1 - animProgress)}
                />
              )}

              {battle.floatingDamage?.target === 'player' && (
                <div
                  key={battle.floatingDamage.id}
                  className="absolute top-0 left-1/2 -translate-x-1/2 animate-float-damage pointer-events-none text-center z-20"
                >
                  <div className="font-display text-xl sm:text-2xl font-extrabold text-[#DC2626] drop-shadow-[0_2px_2px_rgba(255,255,255,0.95)] tabular-nums">
                    -{battle.floatingDamage.amount}
                  </div>
                  {battle.floatingDamage.label && (
                    <div className="text-[16.5px] leading-snug font-bold text-[#4A3728] bg-[#F7F1E3]/90 px-2 py-0.5 rounded whitespace-nowrap">
                      {battle.floatingDamage.label}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Kartu Status Lawan (Kanan Bawah) */}
            <div className="w-72 sm:w-96 bg-[#F7F1E3]/95 border border-[#D9CCB4] rounded-xl p-2.5 shadow-sm ml-auto">
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-xs sm:text-sm font-bold text-[#4A3728] truncate">
                  {enemySp.isBoss ? 'BOS · ' : ''}
                  {enemySp.name}
                </span>
                <span className="text-xs font-bold text-[#D94E41] tabular-nums shrink-0">
                  Lv.{battle.enemy.level}
                </span>
              </div>
              <div className="mt-1 flex items-center justify-between text-[16.5px] leading-snug text-[#7A6652] tabular-nums">
                <span>{enemySp.types.join(' / ')}</span>
                <span>
                  HP {displayedEnemyHp}/{battle.enemy.maxHp}
                </span>
              </div>
              <div className="mt-1 h-2 w-full bg-[#EFE6D2] rounded-full overflow-hidden border border-[#D9CCB4]">
                <div
                  className={`h-full ${
                    enemyHpPct > 50
                      ? 'bg-[#2F855A]'
                      : enemyHpPct > 20
                      ? 'bg-[#D97706]'
                      : 'bg-[#D94E41]'
                  }`}
                  style={{ width: `${enemyHpPct}%` }}
                />
              </div>
              {enemyUncatchable ? (
                <div className="mt-1 text-[14px] leading-tight font-bold text-[#DC2626]">
                  Markas Tim Rocket · Tidak Bisa Ditangkap
                </div>
              ) : (
                lowHpGuaranteed && (
                  <div className="mt-1 text-[15px] leading-tight font-bold text-[#2F855A]">
                    HP Kritis · Peluang Tangkap 100%!
                  </div>
                )
              )}
            </div>
          </div>
        </div>

        {/* Panel Log & Aksi Pertarungan */}
        <div className="p-3 sm:p-4 bg-[#F7F1E3] border-t border-[#D9CCB4] space-y-2.5">
          <div className="px-3 py-2 rounded-xl bg-[#EFE6D2] border border-[#D9CCB4] text-xs sm:text-sm font-medium text-[#4A3728] flex items-center justify-between gap-3">
            <span>{battle.logMessage}</span>
            {battle.phase !== 'PLAYER_CHOICE' && (
              <span className="text-xs font-bold text-[#D97706] tabular-nums shrink-0">
                {Math.max(0, ((battle.phaseDurationMs * (1 - animProgress)) / 1000)).toFixed(1)}s
              </span>
            )}
          </div>

          {battle.phase === 'PLAYER_CHOICE' ? (
            <div className="space-y-2.5">
              {/* Bar 5 Sub-Menu Seragam: 4 Jurus | Improve | Tas | Ganti Pokémon | Kabur */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 p-1 bg-[#EFE6D2] rounded-xl border border-[#D9CCB4]">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setSubMenu('MOVES');
                  }}
                  className={`w-full inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors ${
                    subMenu === 'MOVES'
                      ? 'bg-[#F7F1E3] text-[#4A3728] shadow-sm'
                      : 'text-[#7A6652] hover:text-[#4A3728]'
                  }`}
                >
                  <Swords className="w-3.5 h-3.5 shrink-0" />
                  <span>4 Jurus</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setImproveView('OVERVIEW');
                    setSubMenu('IMPROVE');
                  }}
                  className={`w-full inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors ${
                    subMenu === 'IMPROVE'
                      ? 'bg-[#F7F1E3] text-[#4A3728] shadow-sm'
                      : 'text-[#7A6652] hover:text-[#4A3728]'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#D97706] shrink-0" />
                  <span>Improve</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setSubMenu('BAG');
                  }}
                  className={`w-full inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors ${
                    subMenu === 'BAG'
                      ? 'bg-[#F7F1E3] text-[#4A3728] shadow-sm'
                      : 'text-[#7A6652] hover:text-[#4A3728]'
                  }`}
                >
                  <Backpack className="w-3.5 h-3.5 shrink-0" />
                  <span>Tas (Bola & Berry)</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setSubMenu('SWITCH');
                  }}
                  className={`w-full inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors ${
                    subMenu === 'SWITCH'
                      ? 'bg-[#F7F1E3] text-[#4A3728] shadow-sm'
                      : 'text-[#7A6652] hover:text-[#4A3728]'
                  }`}
                >
                  <RefreshCw className="w-3.5 h-3.5 shrink-0" />
                  <span>Ganti Pokémon</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onFinishBattle({ outcome: 'FLED', expGained: 0, coinsGained: 0 });
                  }}
                  className="col-span-2 sm:col-span-1 w-full inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-semibold text-[#7A6652] hover:bg-[#F7F1E3] hover:text-[#D94E41] cursor-pointer whitespace-nowrap transition-colors"
                >
                  <Footprints className="w-3.5 h-3.5 shrink-0" />
                  <span>Kabur</span>
                </button>
              </div>

              {subMenu === 'MOVES' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {stagePlayerDisplay.moves.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => handlePlayerMove(m)}
                      className="p-2.5 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] hover:border-[#D94E41] text-left transition-colors cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-sm font-bold text-[#4A3728]">
                          {m.name}
                        </span>
                        <span
                          className="text-[16.5px] leading-snug font-bold px-2 py-0.5 rounded text-white whitespace-nowrap"
                          style={{ backgroundColor: getTypeBadgeColor(m.type) }}
                        >
                          {m.type} · PWR {m.power}
                        </span>
                      </div>
                      <div className="text-xs text-[#7A6652] mt-0.5 truncate">{m.description}</div>
                    </button>
                  ))}
                </div>
              )}

              {subMenu === 'IMPROVE' && improveView === 'OVERVIEW' && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <button
                    type="button"
                    disabled={
                      battle.improve.megaActive ||
                      stageMode !== 'NORMAL' ||
                      !megaEligible ||
                      !megaLevelOk
                    }
                    onClick={() => {
                      soundEngine.playClick();
                      if (playerPoke.speciesId === 'mewtwo') {
                        setImproveView('MEGA_CHOICE');
                      } else if (playerPoke.speciesId === 'groudon' || playerPoke.speciesId === 'kyogre') {
                        handleActivateMega('primal');
                      } else {
                        handleActivateMega('mega');
                      }
                    }}
                    className="p-3 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] hover:border-[#D97706] disabled:opacity-55 text-left transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-sm font-bold text-[#4A3728]">1. Mega</span>
                      <span
                        className={`text-[15px] leading-tight font-bold px-2 py-0.5 rounded text-white whitespace-nowrap ${
                          battle.improve.megaActive
                            ? 'bg-[#2F855A]'
                            : megaEligible && megaLevelOk && stageMode === 'NORMAL'
                            ? 'bg-[#D97706]'
                            : 'bg-[#7A6652]'
                        }`}
                      >
                        {battle.improve.megaActive
                          ? 'Aktif 1.5×'
                          : !megaEligible
                          ? '4 Legenda'
                          : !megaLevelOk
                          ? `Min. Lv.${MEGA_MIN_LEVEL}`
                          : playerPoke.speciesId === 'mewtwo'
                          ? 'Pilih X/Y'
                          : 'Siap Mega'}
                      </span>
                    </div>
                    <div className="text-xs text-[#7A6652] mt-1">
                      {!megaEligible
                        ? `Khusus Mewtwo, Rayquaza, Groudon, atau Kyogre (Min. Lv.${MEGA_MIN_LEVEL}).`
                        : !megaLevelOk
                        ? `${playerSp.name} butuh minimal Lv.${MEGA_MIN_LEVEL} (saat ini Lv.${playerPoke.level}).`
                        : playerPoke.speciesId === 'mewtwo'
                        ? `Ubah Mewtwo (Lv.${playerPoke.level}) ke Mega Mewtwo X atau Y (1.5× kekuatan)!`
                        : `Ubah ${playerSp.name} ke Mega/Primal (Lv.${playerPoke.level}) dengan kekuatan 1.5×!`}
                    </div>
                  </button>

                  <button
                    type="button"
                    disabled={battle.improve.fusionActive || battle.improve.letsJoinActive}
                    onClick={() => {
                      soundEngine.playClick();
                      setImproveView('FUSION');
                    }}
                    className="p-3 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] hover:border-[#7C3AED] disabled:opacity-55 text-left transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-sm font-bold text-[#4A3728]">2. Fusion</span>
                      <span
                        className={`text-[15px] leading-tight font-bold px-2 py-0.5 rounded text-white whitespace-nowrap ${
                          battle.improve.fusionActive
                            ? 'bg-[#2F855A]'
                            : fusionEligibleCount >= 2
                            ? 'bg-[#7C3AED]'
                            : 'bg-[#7A6652]'
                        }`}
                      >
                        {battle.improve.fusionActive ? 'Aktif' : `Min. Lv.${FUSION_MIN_LEVEL}`}
                      </span>
                    </div>
                    <div className="text-xs text-[#7A6652] mt-1">
                      Gabung 2–5 Pokémon (semua min. Lv.{FUSION_MIN_LEVEL}) sementara battle: Pikamew, Pikamewth, Mewmeoth.
                    </div>
                  </button>

                  <button
                    type="button"
                    disabled={
                      battle.improve.letsJoinActive ||
                      battle.improve.fusionActive ||
                      !letsJoinLevelOk
                    }
                    onClick={() => {
                      soundEngine.playClick();
                      setImproveView('LETS_JOIN');
                    }}
                    className="p-3 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] hover:border-[#2F855A] disabled:opacity-55 text-left transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-sm font-bold text-[#4A3728]">
                        3. Let&apos;s Join !
                      </span>
                      <span
                        className={`text-[15px] leading-tight font-bold px-2 py-0.5 rounded text-white whitespace-nowrap ${
                          battle.improve.letsJoinActive
                            ? 'bg-[#2F855A]'
                            : letsJoinLevelOk
                            ? 'bg-[#D94E41]'
                            : 'bg-[#7A6652]'
                        }`}
                      >
                        {battle.improve.letsJoinActive
                          ? 'Aktif'
                          : letsJoinLevelOk
                          ? 'Panggil Lv.50'
                          : `Min. Lv.${LETS_JOIN_MIN_LEVEL}`}
                      </span>
                    </div>
                    <div className="text-xs text-[#7A6652] mt-1">
                      {letsJoinLevelOk
                        ? 'Panggil sekutu Lv. 50 (4/7/10× Max Berry spesifik) termasuk Double Pikachu & Double Meowth!'
                        : `Butuh ${playerSp.name} minimal Lv.${LETS_JOIN_MIN_LEVEL} (saat ini Lv.${playerPoke.level}) + Max Berry spesifik.`}
                    </div>
                  </button>
                </div>
              )}

              {subMenu === 'IMPROVE' && improveView === 'MEGA_CHOICE' && (
                <div className="space-y-3 p-3 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4]">
                  <div className="flex items-center justify-between">
                    <h4 className="font-display text-sm font-bold text-[#4A3728]">
                      Pilih Bentuk Mega Mewtwo (Lv.{playerPoke.level})
                    </h4>
                    <button
                      type="button"
                      onClick={() => setImproveView('OVERVIEW')}
                      className="px-3 py-1 rounded-lg bg-[#EFE6D2] text-xs font-medium text-[#4A3728] hover:bg-[#D9CCB4] cursor-pointer"
                    >
                      Kembali
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => handleActivateMega('x')}
                      className="p-4 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] hover:border-[#D97706] text-left flex items-center gap-3 transition-colors cursor-pointer"
                    >
                      <img
                        src="/assets/aistudio/mega_mewtwo_x_1bbe2d29.png"
                        alt="Mega Mewtwo X"
                        className="w-16 h-16 object-contain shrink-0"
                      />
                      <div>
                        <div className="font-display text-sm font-bold text-[#4A3728]">Mega Mewtwo X</div>
                        <div className="text-xs text-[#7A6652] mt-0.5">Kekuatan fisik &amp; ketangguhan (Lv.{playerPoke.level}).</div>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleActivateMega('y')}
                      className="p-4 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] hover:border-[#D97706] text-left flex items-center gap-3 transition-colors cursor-pointer"
                    >
                      <img
                        src="/assets/aistudio/mega_mewtwo_y_152e53b1.png"
                        alt="Mega Mewtwo Y"
                        className="w-16 h-16 object-contain shrink-0"
                      />
                      <div>
                        <div className="font-display text-sm font-bold text-[#4A3728]">Mega Mewtwo Y</div>
                        <div className="text-xs text-[#7A6652] mt-0.5">Energi psikis tertinggi &amp; kecepatan (Lv.{playerPoke.level}).</div>
                      </div>
                    </button>
                  </div>
                </div>
              )}

              {subMenu === 'IMPROVE' && improveView === 'FUSION' && (
                <div className="space-y-2.5 p-3 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          setImproveView('OVERVIEW');
                        }}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#EFE6D2] text-xs font-semibold text-[#4A3728] hover:bg-[#E5D8BC] cursor-pointer"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>Kembali</span>
                      </button>
                      <span className="font-display text-sm font-bold text-[#4A3728]">
                        Fusion (2–5 Pokémon · Semua Min. Lv.{FUSION_MIN_LEVEL})
                      </span>
                    </div>
                    <span className="text-xs font-semibold text-[#7C3AED] tabular-nums">
                      Terpilih: {selectedFusionUids.length}/5 (Min. 2)
                    </span>
                  </div>

                  {/* 3 Resep Spesial Fusion */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                    {FUSION_FORM_LIST.map((form) => {
                      const hasAllIngredients = form.requiredSpeciesIds.every((reqId) =>
                        ownedRoster.some(
                          (item) =>
                            item.pokemon.speciesId === reqId &&
                            item.pokemon.level >= FUSION_MIN_LEVEL
                        )
                      );
                      const isMatched = activeFusionPreview?.id === form.id;
                      return (
                        <button
                          key={form.id}
                          type="button"
                          disabled={!hasAllIngredients}
                          onClick={() => handleQuickFillRecipe(form.requiredSpeciesIds, form.id)}
                          className={`p-2 rounded-lg border text-left transition-colors cursor-pointer disabled:opacity-45 ${
                            isMatched
                              ? 'bg-[#F3E8FF] border-[#7C3AED]'
                              : 'bg-[#F7F1E3] border-[#D9CCB4] hover:border-[#7C3AED]'
                          }`}
                        >
                          <div className="flex items-center gap-1.5">
                            <img
                              src={form.spritePath}
                              alt={form.name}
                              referrerPolicy="no-referrer"
                              className="w-7 h-7 rounded object-cover shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-[#4A3728] truncate">
                                {form.name}
                              </div>
                              <div className="text-[15px] leading-tight text-[#7A6652] truncate">
                                {form.requiredSpeciesIds
                                  .map((id) => POKEMON_SPECIES[id].name)
                                  .join(' + ')}
                              </div>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Daftar Pokémon Tim + Simpanan */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 max-h-40 overflow-y-auto parchment-scroll pr-1">
                    {ownedRoster.map(({ pokemon, source }) => {
                      const sp = POKEMON_SPECIES[pokemon.speciesId];
                      const selected = selectedFusionUids.includes(pokemon.uid);
                      const levelOk = pokemon.level >= FUSION_MIN_LEVEL;
                      return (
                        <button
                          key={pokemon.uid}
                          type="button"
                          disabled={!levelOk}
                          onClick={() => handleToggleFusionUid(pokemon.uid)}
                          className={`flex items-center justify-between gap-1.5 p-1.5 rounded-lg border text-left transition-colors ${
                            !levelOk
                              ? 'bg-[#EFE6D2]/40 border-[#D9CCB4] opacity-50 cursor-not-allowed'
                              : selected
                              ? 'bg-[#F3E8FF] border-[#7C3AED] cursor-pointer'
                              : 'bg-[#F7F1E3]/70 border-[#D9CCB4] hover:border-[#7C3AED]/60 cursor-pointer'
                          }`}
                        >
                          <div className="flex items-center gap-1.5 min-w-0">
                            <img
                              src={sp.spritePath}
                              alt={sp.name}
                              referrerPolicy="no-referrer"
                              className="w-6 h-6 object-contain shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="text-[16.5px] leading-snug font-semibold text-[#4A3728] truncate">
                                {sp.name}
                              </div>
                              <div className="text-[15px] leading-tight text-[#7A6652] tabular-nums">
                                Lv.{pokemon.level} · {levelOk ? source : `Min. Lv.${FUSION_MIN_LEVEL}`}
                              </div>
                            </div>
                          </div>
                          {selected && <Check className="w-3.5 h-3.5 text-[#7C3AED] shrink-0" />}
                        </button>
                      );
                    })}
                  </div>

                  {/* Preview & Tombol Gabung */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-[#D9CCB4]">
                    {activeFusionPreview ? (
                      <div className="flex items-center gap-2 min-w-0">
                        <img
                          src={activeFusionPreview.spritePath}
                          alt={activeFusionPreview.name}
                          referrerPolicy="no-referrer"
                          className="w-8 h-8 rounded-lg object-cover shrink-0"
                        />
                        <div className="min-w-0 text-xs">
                          <div className="font-bold text-[#4A3728] truncate">
                            Hasil: {activeFusionPreview.name} ({activeFusionPreview.types.join(' / ')})
                          </div>
                          <div className="text-[16.5px] leading-snug text-[#7A6652] truncate">
                            {matchedFusionForms.length > 1 ? (
                              <span>Pilih hasil lain di resep atas · Sementara battle</span>
                            ) : (
                              <span>Gabungan sementara selama battle berlangsung</span>
                            )}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="text-xs text-[#7A6652]">
                        Pilih 2–5 Pokémon minimal Lv.{FUSION_MIN_LEVEL} sesuai resep (klik kartu resep di atas atau pilih manual).
                      </div>
                    )}

                    <button
                      type="button"
                      disabled={
                        !activeFusionPreview ||
                        selectedFusionPokemon.length < 2 ||
                        selectedFusionPokemon.length > 5 ||
                        !selectedFusionPokemon.every((p) => p.level >= FUSION_MIN_LEVEL)
                      }
                      onClick={handleActivateFusion}
                      className="px-3.5 py-2 rounded-lg bg-[#7C3AED] text-white text-xs font-bold hover:bg-[#6D28D9] disabled:opacity-45 cursor-pointer whitespace-nowrap"
                    >
                      Gabungkan Sekarang
                    </button>
                  </div>
                </div>
              )}

              {subMenu === 'IMPROVE' && improveView === 'LETS_JOIN' && (
                <div className="space-y-2.5 p-3 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          setImproveView('OVERVIEW');
                        }}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#EFE6D2] text-xs font-semibold text-[#4A3728] hover:bg-[#E5D8BC] cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>Kembali</span>
                      </button>
                      <span className="font-display text-sm font-bold text-[#4A3728]">
                        Let&apos;s Join ! · Panggil Pokémon Lv. 50 ({playerSp.name})
                      </span>
                    </div>
                    <span className="text-[16.5px] leading-snug text-[#7A6652]">
                      Biaya 4/7/10× Berry Max spesifik per Pokémon
                    </span>
                  </div>

                  {/* Ringkasan Stok 4 Berry Max di Tas */}
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 px-2.5 py-1.5 rounded-lg bg-[#EFE6D2]/65 border border-[#D9CCB4] text-[16.5px] leading-snug text-[#4A3728] tabular-nums">
                    {BERRIES.filter((b) => b.category === 'spesial').map((b) => (
                      <span key={b.id} className="inline-flex items-center gap-1.5">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={
                            b.dualColor
                              ? {
                                  background: `linear-gradient(135deg, ${b.color} 50%, ${b.dualColor} 50%)`,
                                  border: '1px solid #4A3728',
                                }
                              : { backgroundColor: b.color }
                          }
                        />
                        <span>
                          {b.name}: <strong>{gameState.bag.berries[b.id] || 0}×</strong>
                        </span>
                      </span>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 max-h-48 overflow-y-auto parchment-scroll">
                    {letsJoinCandidates.map((candId) => {
                      const candSp = POKEMON_SPECIES[candId];
                      const reqBerryId = LETS_JOIN_REQUIRED_BERRY[candId] || 'cyanmax';
                      const reqBerry = BERRY_MAP[reqBerryId];
                      const ownedSpecific = gameState.bag.berries[reqBerryId] || 0;
                      const can1 = ownedSpecific >= 4;
                      const can2 = ownedSpecific >= 7;
                      const can3 = ownedSpecific >= 10;
                      return (
                        <div
                          key={candId}
                          className="flex flex-col gap-2 p-2.5 rounded-xl border bg-[#F7F1E3] border-[#D9CCB4]"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            {candSp.isDuoSummon ? (
                              <div className="flex items-center -space-x-3 shrink-0">
                                <img
                                  src={candSp.spritePath}
                                  alt={`${candSp.name} 1`}
                                  referrerPolicy="no-referrer"
                                  className="w-8 h-8 object-contain"
                                />
                                <img
                                  src={candSp.spritePath}
                                  alt={`${candSp.name} 2`}
                                  referrerPolicy="no-referrer"
                                  className="w-8 h-8 object-contain"
                                />
                              </div>
                            ) : (
                              <img
                                src={candSp.spritePath}
                                alt={candSp.name}
                                referrerPolicy="no-referrer"
                                className="w-10 h-10 object-contain shrink-0"
                              />
                            )}
                            <div className="min-w-0">
                              <div className="font-display text-xs font-bold text-[#4A3728] truncate">
                                {candSp.name} · Lv. 50
                              </div>
                              <div className="flex items-center gap-1 text-[11px] text-[#7A6652] tabular-nums">
                                <span
                                  className="w-2 h-2 rounded-full shrink-0"
                                  style={
                                    reqBerry?.dualColor
                                      ? {
                                          background: `linear-gradient(135deg, ${reqBerry.color} 50%, ${reqBerry.dualColor} 50%)`,
                                          border: '1px solid #4A3728',
                                        }
                                      : { backgroundColor: reqBerry?.color || '#06B6D4' }
                                  }
                                />
                                <span className="truncate">
                                  {reqBerry?.name}: {ownedSpecific}×
                                </span>
                              </div>
                              {candSp.isDuoSummon && (
                                <div className="text-[10px] font-semibold text-[#D94E41]">
                                  2× Serangan / Giliran
                                </div>
                              )}
                            </div>
                          </div>
                          <div className="grid grid-cols-3 gap-1 pt-1 border-t border-[#D9CCB4]/60">
                            <button
                              type="button"
                              disabled={!can1}
                              onClick={() => handleSummonLetsJoin(candId, 1, 4, reqBerryId)}
                              className={`px-1 py-1 rounded text-[10px] font-semibold text-center transition-colors ${
                                can1
                                  ? 'bg-[#2F855A] text-white hover:bg-[#276749] cursor-pointer'
                                  : 'bg-[#EFE6D2] text-[#A08C75] cursor-not-allowed'
                              }`}
                            >
                              1 Turn (4)
                            </button>
                            <button
                              type="button"
                              disabled={!can2}
                              onClick={() => handleSummonLetsJoin(candId, 2, 7, reqBerryId)}
                              className={`px-1 py-1 rounded text-[10px] font-semibold text-center transition-colors ${
                                can2
                                  ? 'bg-[#2F855A] text-white hover:bg-[#276749] cursor-pointer'
                                  : 'bg-[#EFE6D2] text-[#A08C75] cursor-not-allowed'
                              }`}
                            >
                              2 Turn (7)
                            </button>
                            <button
                              type="button"
                              disabled={!can3}
                              onClick={() => handleSummonLetsJoin(candId, 3, 10, reqBerryId)}
                              className={`px-1 py-1 rounded text-[10px] font-semibold text-center transition-colors ${
                                can3
                                  ? 'bg-[#2F855A] text-white hover:bg-[#276749] cursor-pointer'
                                  : 'bg-[#EFE6D2] text-[#A08C75] cursor-not-allowed'
                              }`}
                            >
                              3 Turn (10)
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {subMenu === 'BAG' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* 3 Poké Ball */}
                  <div className="space-y-1.5">
                    <div className="text-xs font-bold text-[#7A6652]">Lempar Poké Ball</div>
                    {enemyUncatchable && (
                      <div className="p-2.5 rounded-xl bg-[#FEE2E2] border border-[#FCA5A5] text-xs font-semibold text-[#991B1B]">
                        Pokémon penjaga Markas Tim Rocket tidak dapat ditangkap. Kalahkan untuk meraih EXP &amp; Koin!
                      </div>
                    )}
                    {(Object.keys(POKE_BALLS) as BallId[]).map((ballId) => {
                      const b = POKE_BALLS[ballId];
                      const qty = gameState.bag.balls[ballId] || 0;
                      return (
                        <button
                          key={ballId}
                          type="button"
                          disabled={qty <= 0 || enemyUncatchable}
                          onClick={() => handleThrowBall(ballId)}
                          className="w-full flex items-center justify-between p-2.5 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] hover:border-[#D94E41] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer text-left"
                        >
                          <div className="flex items-center gap-2">
                            <span
                              className="w-4 h-4 rounded-full border border-[#4A3728]"
                              style={{ backgroundColor: b.color }}
                            />
                            <span className="text-xs font-semibold text-[#4A3728]">{b.name}</span>
                          </div>
                          <span className="text-xs font-bold text-[#D94E41] tabular-nums">
                            {enemyUncatchable ? 'Terkunci' : `Stok: ${qty}`}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Berry Penyembuh */}
                  <div className="space-y-1.5 max-h-56 overflow-y-auto parchment-scroll">
                    <div className="text-xs font-bold text-[#7A6652]">Gunakan Berry</div>
                    {BERRIES.filter(
                      (b) => !b.summonOnly && b.healAmount > 0 && (gameState.bag.berries[b.id] || 0) > 0
                    ).length === 0 ? (
                      <div className="text-xs text-[#7A6652] p-2">
                        Tidak ada Berry penyembuh di Tas.
                      </div>
                    ) : (
                      BERRIES.filter(
                        (b) =>
                          !b.summonOnly && b.healAmount > 0 && (gameState.bag.berries[b.id] || 0) > 0
                      ).map((b) => (
                        <button
                          key={b.id}
                          type="button"
                          disabled={stagePlayerPoke.hp >= stagePlayerPoke.maxHp}
                          onClick={() => handleUseBerry(b.id)}
                          className="w-full flex items-center justify-between p-2.5 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] hover:border-[#2F855A] disabled:opacity-40 cursor-pointer text-left"
                        >
                          <span className="text-xs font-semibold text-[#4A3728]">
                            {b.name} (+{b.healAmount} HP)
                          </span>
                          <span className="text-xs font-bold text-[#2F855A] tabular-nums">
                            {gameState.bag.berries[b.id]}×
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}

              {subMenu === 'SWITCH' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto parchment-scroll">
                  {gameState.team.map((p) => {
                    const sp = POKEMON_SPECIES[p.speciesId];
                    const isActive = stageMode !== 'LETS_JOIN' && stageMode !== 'FUSION' && p.uid === playerPoke.uid;
                    return (
                      <button
                        key={p.uid}
                        type="button"
                        disabled={isActive || p.hp <= 0}
                        onClick={() => {
                          soundEngine.playClick();
                          onSwitchActivePokemon(p.uid);
                          onUpdateBattle({
                            ...battle,
                            improve: {
                              ...battle.improve,
                              megaActive: false,
                              fusionPokemon: undefined,
                              summonedAlly: undefined,
                            },
                            logMessage: `${sp.name} maju menggantikan di arena!`,
                          });
                          setSubMenu('MOVES');
                        }}
                        className="flex items-center justify-between p-2.5 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] hover:border-[#2F855A] disabled:opacity-50 cursor-pointer text-left"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <img
                            src={sp.spritePath}
                            alt={sp.name}
                            referrerPolicy="no-referrer"
                            className="w-8 h-8 object-contain"
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-[#4A3728] truncate">
                              {sp.name} · Lv.{p.level}
                            </div>
                            <div className="text-[16.5px] leading-snug text-[#7A6652] tabular-nums">
                              HP {p.hp}/{p.maxHp}
                            </div>
                          </div>
                        </div>
                        <span className="text-[16.5px] leading-snug font-semibold text-[#2F855A]">
                          {isActive ? 'Aktif' : 'Pilih'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2 text-xs text-[#7A6652]">
              <ShieldAlert className="w-4 h-4 text-[#D97706]" />
              <span>
                Input terkunci selama animasi berlangsung agar urutan pertarungan berjalan sinkron.
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
