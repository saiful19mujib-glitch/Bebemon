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
  HYPER_FORM_LIST,
  HYPER_FORMS,
  HYPER_MIN_LEVEL,
  MAX_HYPER_LEVEL,
  MAX_POKEMON_LEVEL,
  MEGA_ELIGIBLE_SPECIES_COUNT,
  MEGA_MIN_LEVEL,
  POKE_BALLS,
  POKEMON_LEVEL_STEP,
  POKEMON_SPECIES,
  canMegaEvolve,
  computeHyperFormStats,
  createFusionPokemonInstance,
  createHyperPokemonInstance,
  getMegaDisplayInfo,
  getPokemonCategoryBySpeciesId,
  getPokemonDisplayScale,
  getPokemonCategoryColor,
  getPokemonCategoryLabel,
  getTypeBadgeColor,
  matchFusionRecipes,
  matchHyperRecipes,
} from '../data/gameData';
import {
  ActiveBattleState,
  BallId,
  FusionFormId,
  GameStateData,
  HyperFormId,
  ImproveCardId,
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
import { getCatchProbability } from '../shared/coopCatalog';
import { FaintingVisualCue } from './FaintingVisualCue';

interface BattleOverlayProps {
  battle: ActiveBattleState;
  gameState: GameStateData;
  onUpdateBattle: (next: ActiveBattleState) => void;
  onApplyPlayerDamage: (newHp: number) => void;
  onConsumeBall: (ballId: BallId) => void;
  onUseBerryInBattle: (berryId: string) => number; // returns new player HP
  onConsumeBerryOnly: (berryId: string) => void;
  onConsumeImproveCard: (cardId: ImproveCardId) => void;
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
  onConsumeImproveCard,
  onSwitchActivePokemon,
  onFinishBattle,
}) => {
  const [subMenu, setSubMenu] = useState<'MOVES' | 'IMPROVE' | 'BAG' | 'SWITCH'>('MOVES');
  const [improveView, setImproveView] = useState<'OVERVIEW' | 'FUSION' | 'MEGA_CHOICE' | 'HYPER_CHOICE'>('OVERVIEW');
  const [selectedFusionUids, setSelectedFusionUids] = useState<string[]>([]);
  const [chosenFusionFormId, setChosenFusionFormId] = useState<FusionFormId | null>(null);
  const [selectedHyperUids, setSelectedHyperUids] = useState<string[]>([]);
  const [chosenHyperFormId, setChosenHyperFormId] = useState<HyperFormId | null>(null);
  const [animProgress, setAnimProgress] = useState(0); // 0..1 sepanjang fase aktif
  const wobblePlayedRef = useRef<number>(0);

  const playerPoke =
    gameState.team.find((p) => p.uid === gameState.activePokemonUid) || gameState.team[0];
  const rawPlayerSp = POKEMON_SPECIES[playerPoke.speciesId];
  const fusionPlayerSp = FUSION_FORMS[playerPoke.speciesId as FusionFormId];
  const playerSp =
    rawPlayerSp ||
    (fusionPlayerSp
      ? {
          ...POKEMON_SPECIES.pikachu,
          id: fusionPlayerSp.id,
          name: fusionPlayerSp.name,
          types: fusionPlayerSp.types,
          spritePath: fusionPlayerSp.spritePath,
          moves: fusionPlayerSp.moves,
          category: 'strong' as const,
        }
      : POKEMON_SPECIES.pikachu);
  const rawEnemySp = POKEMON_SPECIES[battle.enemy.speciesId];
  const fusionEnemySp = FUSION_FORMS[battle.enemy.speciesId as FusionFormId];
  const enemySp =
    rawEnemySp ||
    (fusionEnemySp
      ? {
          ...POKEMON_SPECIES.pikachu,
          id: fusionEnemySp.id,
          name: fusionEnemySp.name,
          types: fusionEnemySp.types,
          spritePath: fusionEnemySp.spritePath,
          moves: fusionEnemySp.moves,
          category: 'strong' as const,
          uncatchable: true,
          catchRate: 0,
          baseExpYield: 180,
          coinReward: 200,
        }
      : POKEMON_SPECIES.pikachu);
  const enemyUncatchable =
    Boolean(battle.isUncatchable) ||
    Boolean(enemySp?.uncatchable) ||
    (enemySp ? enemySp.catchRate <= 0 : false);

  const stageMode: 'HYPER' | 'FUSION' | 'MEGA' | 'NORMAL' =
    battle.improve.hyperActive
      ? 'HYPER'
      : battle.improve.fusionActive && battle.improve.fusionPokemon && battle.improve.fusionFormId
      ? 'FUSION'
      : battle.improve.megaActive
      ? 'MEGA'
      : 'NORMAL';

  const stagePlayerPoke: PokemonInstance =
    battle.improve.hyperActive
      ? battle.improve.hyperPokemon
        ? battle.improve.hyperPokemon
        : battle.improve.fusionActive && battle.improve.fusionPokemon
        ? {
            ...battle.improve.fusionPokemon,
            level: battle.improve.fusionPokemon.level + POKEMON_LEVEL_STEP,
          }
        : {
            ...playerPoke,
            level: playerPoke.level + POKEMON_LEVEL_STEP * 2,
          }
      : battle.improve.fusionActive && battle.improve.fusionPokemon
      ? battle.improve.fusionPokemon
      : battle.improve.megaActive
      ? {
          ...playerPoke,
          level: playerPoke.level + POKEMON_LEVEL_STEP,
        }
      : playerPoke;

  const megaDisplayInfo = getMegaDisplayInfo(
    playerPoke.speciesId,
    playerSp.name,
    playerSp.spritePath,
    battle.improve.megaForm,
    playerSp.types
  );

  const stagePlayerDisplay: {
    name: string;
    types: typeof playerSp.types;
    spritePath: string;
    moves: typeof playerSp.moves;
  } =
    battle.improve.hyperActive && battle.improve.hyperPokemon && battle.improve.hyperFormId
      ? {
          name: HYPER_FORMS[battle.improve.hyperFormId].name,
          types: HYPER_FORMS[battle.improve.hyperFormId].types,
          spritePath: HYPER_FORMS[battle.improve.hyperFormId].spritePath,
          moves: HYPER_FORMS[battle.improve.hyperFormId].moves,
        }
      : battle.improve.fusionActive && battle.improve.fusionFormId
      ? {
          name: battle.improve.hyperActive
            ? `Hyper ${FUSION_FORMS[battle.improve.fusionFormId].name}`
            : FUSION_FORMS[battle.improve.fusionFormId].name,
          types: FUSION_FORMS[battle.improve.fusionFormId].types,
          spritePath: FUSION_FORMS[battle.improve.fusionFormId].spritePath,
          moves: FUSION_FORMS[battle.improve.fusionFormId].moves,
        }
      : battle.improve.megaActive || battle.improve.hyperActive
      ? {
          name: battle.improve.hyperActive
            ? `Hyper ${megaDisplayInfo.name}`
            : megaDisplayInfo.name,
          types: megaDisplayInfo.types ?? playerSp.types,
          spritePath: megaDisplayInfo.spritePath,
          moves: playerSp.moves,
        }
      : {
          name: playerSp.name,
          types: playerSp.types,
          spritePath: playerSp.spritePath,
          moves: playerSp.moves,
        };

  const getBattleSizeTier = (speciesId: string): 'small' | 'medium' | 'large' => {
    const smallSpecies = new Set(['pikachu', 'manaphy', 'celebi', 'mew', 'eevee', 'victini', 'jirachi', 'shaymin', 'marshadow']);
    const largeSpecies = new Set(['giratina', 'eternatus']);
    if (smallSpecies.has(speciesId)) return 'small';
    if (largeSpecies.has(speciesId)) return 'large';
    const relativeSize = getPokemonDisplayScale(speciesId);
    return relativeSize <= 1 ? 'small' : relativeSize >= 2.5 ? 'large' : 'medium';
  };
  const tierScale = { small: 1, medium: 2, large: 3 } as const;
  const enemyDisplayScale = tierScale[getBattleSizeTier(battle.enemy.speciesId)];
  const playerDisplaySpeciesId = battle.improve.hyperFormId ?? battle.improve.fusionFormId ?? playerPoke.speciesId;
  const playerDisplayScale = tierScale[getBattleSizeTier(playerDisplaySpeciesId)];
  // A fixed small-tier canvas preserves the 1× / 2× / 3× visual relationship;
  // the scene centers are spaced widely enough that the largest sprites stay visible.
  const battleSpriteBasePx = typeof window === 'undefined'
    ? 76
    : Math.max(48, Math.min(84, window.innerHeight * 0.11, window.innerWidth * 0.22));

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

      // Suara progresif 5 detik untuk Improve Anim (Mega, Fusion, Hyper)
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
          } else if (b.pendingAction.improveType === 'HYPER') {
            soundEngine.playHyperBurst();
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
            } else {
              // Giliran lawan membalas!
              triggerEnemyAttack(nextEnemy, stagePlayerPokeRef.current, b);
            }
          } else {
            // Serangan lawan selesai
            if (
              b.improve.hyperActive &&
              b.improve.hyperPokemon &&
              b.improve.hyperFormId
            ) {
              const hyperSp = HYPER_FORMS[b.improve.hyperFormId];
              if (act.targetNextHp <= 0) {
                soundEngine.playFaint();
                onUpdateBattle({
                  ...b,
                  improve: {
                    ...b.improve,
                    hyperPokemon: { ...b.improve.hyperPokemon, hp: 0 },
                  },
                  phase: 'FAINT_ANIM',
                  phaseStartedAt: performance.now(),
                  phaseDurationMs: BATTLE_FAINT_DURATION_MS,
                  floatingDamage: null,
                  pendingAction: {
                    kind: 'FAINT',
                    faintTarget: 'player',
                    afterFaint: 'revert_fusion',
                    faintedName: hyperSp.name,
                  },
                  logMessage: `HP ${hyperSp.name} = 0! Wujud Hyper terurai...`,
                });
              } else {
                onUpdateBattle({
                  ...b,
                  improve: {
                    ...b.improve,
                    hyperPokemon: { ...b.improve.hyperPokemon, hp: act.targetNextHp },
                  },
                  phase: 'PLAYER_CHOICE',
                  phaseStartedAt: performance.now(),
                  phaseDurationMs: 0,
                  floatingDamage: null,
                  pendingAction: null,
                  logMessage: `Giliran ${hyperSp.name}! Pilih tindakan selanjutnya.`,
                });
              }
            } else if (
              b.improve.fusionActive &&
              b.improve.fusionPokemon &&
              b.improve.fusionFormId
            ) {
              const fusionSp = FUSION_FORMS[b.improve.fusionFormId];
              const displayFusionName = b.improve.hyperActive
                ? `Hyper ${fusionSp.name}`
                : fusionSp.name;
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
                    faintedName: displayFusionName,
                  },
                  logMessage: `HP ${displayFusionName} = 0! Wujud Fusion tumbang...`,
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
                  logMessage: `Giliran ${displayFusionName}! Pilih tindakan selanjutnya.`,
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
            const expGain = Math.max(
              10,
              Math.round((enemySp.baseExpYield * (1 + b.enemy.level * 0.22)) / 10) * 10
            );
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
          } else if (act.afterFaint === 'revert_fusion') {
            const wasHyperArceus = Boolean(b.improve.hyperPokemon);
            onUpdateBattle({
              ...b,
              improve: {
                ...b.improve,
                fusionPokemon: undefined,
                hyperActive: false,
                hyperFormId: undefined,
                hyperPokemon: undefined,
                hyperIngredientNames: undefined,
              },
              phase: 'PLAYER_CHOICE',
              phaseStartedAt: performance.now(),
              phaseDurationMs: 0,
              floatingDamage: null,
              pendingAction: null,
              logMessage: wasHyperArceus
                ? `Wujud Hyper ${act.faintedName} pingsan dan terurai! ${playerSpNameRef.current} kembali ke arena.`
                : `Wujud Fusion ${act.faintedName} pingsan dan terurai! ${playerSpNameRef.current} kembali ke arena.`,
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
                  hyperActive: false,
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
            const expGain = Math.max(
              10,
              Math.round((enemySp.baseExpYield * (0.85 + b.enemy.level * 0.2)) / 10) * 10
            );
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
              logMessage: `Luar biasa! ${enemySp.name} resmi bergabung di Lv.10 (+${expGain} EXP, +${coinGain} Koin).`,
            });
          } else {
            // Lolos dari bola -> lawan langsung menyerang!
            const failMsg = (b.pendingAction.chance ?? 0) > 0
              ? `Oh tidak! ${enemySp.name} melepaskan diri dari ${POKE_BALLS[b.pendingAction.ballId].name}! (${Math.round((b.pendingAction.chance ?? 0) * 100)}% Peluang)`
              : `HP ${enemySp.name} masih di atas batas tangkap! ${enemySp.name} menepis ${POKE_BALLS[b.pendingAction.ballId].name} (0% Peluang)!`;
            triggerEnemyAttack(b.enemy, stagePlayerPokeRef.current, {
              ...b,
              logMessage: failMsg,
            });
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
          if (b.improve.hyperActive && b.improve.hyperPokemon) {
            onConsumeBerryOnly(act.berryId);
            const updatedHyper = { ...b.improve.hyperPokemon, hp: act.targetNextHp };
            triggerEnemyAttack(b.enemy, updatedHyper, {
              ...b,
              improve: { ...b.improve, hyperPokemon: updatedHyper },
              logMessage: `${stagePlayerDisplay.name} memakan ${act.berryName}! Pemulihan +${act.healAmount} HP berhasil.`,
            });
          } else if (b.improve.fusionActive && b.improve.fusionPokemon) {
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
      logMessage: currentBattle.raidTarget
        ? `Penjaga ${enemySp.name} menggunakan ${move.name}! ${effectivenessLabel}`.trim()
        : `${enemySp.name} liar menggunakan ${move.name}! ${effectivenessLabel}`.trim(),
    });
  };

  const handlePlayerMove = (move: MoveDef) => {
    if (battle.phase !== 'PLAYER_CHOICE') return;
    const { damage, effectivenessLabel } = calculateMoveDamage(
      stagePlayerPoke,
      battle.enemy,
      move,
      battle.improve,
      'player'
    );
    const nextEnemyHp = Math.max(0, battle.enemy.hp - damage);
    soundEngine.playAttack(move.power);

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
        label: effectivenessLabel,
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
      },
      logMessage: `${stagePlayerDisplay.name} menggunakan ${move.name}! ${effectivenessLabel}`.trim(),
    });
  };

  const handleThrowBall = (ballId: BallId) => {
    if (battle.phase !== 'PLAYER_CHOICE') return;
    if (enemyUncatchable) return;
    if ((gameState.bag.balls[ballId] || 0) <= 0) return;

    onConsumeBall(ballId);
    soundEngine.playBallThrow();
    const attempt = calculateCatchAttempt(battle.enemy, ballId, enemyUncatchable);
    const chancePct = Math.round(attempt.chance * 100);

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
        chance: attempt.chance,
      },
      logMessage: attempt.guaranteedLowHp
        ? `HP ${enemySp.name} sangat kritis! Melempar ${POKE_BALLS[ballId].name} (100% Tangkap)...`
        : chancePct > 0
        ? `Melempar ${POKE_BALLS[ballId].name} ke arah ${enemySp.name} (${chancePct}% Peluang)...`
        : `Melempar ${POKE_BALLS[ballId].name} ke ${enemySp.name} (HP masih tinggi · 0% Peluang)...`,
    });
  };

  const handleUseBerry = (berryId: string) => {
    if (battle.phase !== 'PLAYER_CHOICE') return;
    if (stagePlayerPoke.hp >= stagePlayerPoke.maxHp) return;
    const berry = BERRY_MAP[berryId];
    if (!berry) return;

    soundEngine.playHeal();
    const currentHp =
      battle.improve.hyperActive && battle.improve.hyperPokemon
        ? battle.improve.hyperPokemon.hp
        : battle.improve.fusionActive && battle.improve.fusionPokemon
        ? battle.improve.fusionPokemon.hp
        : stagePlayerPoke.hp;
    const maxHp =
      battle.improve.hyperActive && battle.improve.hyperPokemon
        ? battle.improve.hyperPokemon.maxHp
        : battle.improve.fusionActive && battle.improve.fusionPokemon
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

  const selectedHyperPokemon = useMemo(
    () =>
      ownedRoster
        .filter((item) => selectedHyperUids.includes(item.pokemon.uid))
        .map((item) => item.pokemon),
    [ownedRoster, selectedHyperUids]
  );

  const matchedHyperMatches = useMemo(
    () => matchHyperRecipes(selectedHyperPokemon),
    [selectedHyperPokemon]
  );

  const activeHyperPreview = useMemo(() => {
    if (matchedHyperMatches.length === 0) return null;
    if (chosenHyperFormId) {
      const explicit = matchedHyperMatches.find((m) => m.form.id === chosenHyperFormId);
      if (explicit) return explicit;
    }
    return matchedHyperMatches[0];
  }, [matchedHyperMatches, chosenHyperFormId]);

  const hyperEligibleCount = useMemo(
    () => ownedRoster.filter((item) => item.pokemon.level >= HYPER_MIN_LEVEL).length,
    [ownedRoster]
  );

  const megaEligible = canMegaEvolve(playerPoke.speciesId);
  const megaLevelOk = playerPoke.level >= MEGA_MIN_LEVEL;
  const fusionEligibleCount = useMemo(
    () => ownedRoster.filter((item) => item.pokemon.level >= FUSION_MIN_LEVEL).length,
    [ownedRoster]
  );
  const megaCardUses = gameState.bag.cards?.mega_card || 0;
  const fusionCardUses = gameState.bag.cards?.fusion_card || 0;
  const hyperCardUses = gameState.bag.cards?.hyper_card || 0;
  const hyperBaseReady =
    battle.improve.megaActive ||
    Boolean(battle.improve.fusionActive && battle.improve.fusionPokemon && battle.improve.fusionFormId);
  const hyperCanOpenMenu = !battle.improve.hyperActive && hyperCardUses >= 1;
  const hyperCanActivateLegacy =
    !battle.improve.hyperActive &&
    hyperBaseReady &&
    hyperCardUses >= 1;

  const handleActivateMega = (form: 'x' | 'y' | 'primal' | 'mega' = 'mega') => {
    if (
      battle.phase !== 'PLAYER_CHOICE' ||
      battle.improve.megaActive ||
      battle.improve.hyperActive ||
      stageMode !== 'NORMAL' ||
      !megaEligible ||
      !megaLevelOk ||
      megaCardUses < 1
    ) {
      return;
    }
    onConsumeImproveCard('mega_card');
    const formName = getMegaDisplayInfo(
      playerPoke.speciesId,
      playerSp.name,
      playerSp.spritePath,
      form,
      playerSp.types
    ).name;
    const boostedLevel = playerPoke.level + POKEMON_LEVEL_STEP;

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
        completionLog: `${formName} bangkit di Lv.${boostedLevel} (+${POKEMON_LEVEL_STEP} Lv)! Seluruh kekuatan meningkat 1.5× lipat!`,
      },
      logMessage: `Mempersiapkan ${formName} (Lv.${playerPoke.level} → Lv.${boostedLevel})... (5 detik)`,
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
      battle.improve.hyperActive ||
      fusionCardUses < 1 ||
      !activeFusionPreview ||
      selectedFusionPokemon.length < 2 ||
      selectedFusionPokemon.length > 5 ||
      !selectedFusionPokemon.every((p) => p.level >= FUSION_MIN_LEVEL)
    ) {
      return;
    }
    onConsumeImproveCard('fusion_card');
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
        completionLog: `Fusion berhasil! ${ingredientNames.join(' + ')} menyatu menjadi ${activeFusionPreview.name} Lv.${fusedInstance.level}!`,
      },
      logMessage: `Menyatukan energi ${ingredientNames.length} Pokémon menjadi ${activeFusionPreview.name} Lv.${fusedInstance.level}... (5 detik)`,
    });
  };

  const handleToggleHyperUid = (uid: string) => {
    const entry = ownedRoster.find((item) => item.pokemon.uid === uid);
    if (!entry || entry.pokemon.level < HYPER_MIN_LEVEL) return;
    soundEngine.playClick();
    setSelectedHyperUids((prev) => {
      if (prev.includes(uid)) {
        return prev.filter((id) => id !== uid);
      }
      if (prev.length >= 3) return prev;
      return [...prev, uid];
    });
  };

  const handleQuickFillHyperRecipe = (requiredSpeciesIds: string[], formId: HyperFormId) => {
    soundEngine.playClick();
    const picked: string[] = [];
    for (const reqId of requiredSpeciesIds) {
      const match = ownedRoster.find(
        (item) =>
          item.pokemon.speciesId === reqId &&
          item.pokemon.level >= HYPER_MIN_LEVEL &&
          !picked.includes(item.pokemon.uid)
      );
      if (match) picked.push(match.pokemon.uid);
    }
    setSelectedHyperUids(picked);
    setChosenHyperFormId(formId);
  };

  const handleActivateHyperArceus = () => {
    if (
      battle.phase !== 'PLAYER_CHOICE' ||
      battle.improve.hyperActive ||
      hyperCardUses < 1 ||
      !activeHyperPreview ||
      selectedHyperPokemon.length < 2 ||
      selectedHyperPokemon.length > 3 ||
      !selectedHyperPokemon.every((p) => p.level >= HYPER_MIN_LEVEL)
    ) {
      return;
    }
    onConsumeImproveCard('hyper_card');
    const form = activeHyperPreview.form;
    const hyperInstance = createHyperPokemonInstance(form.id);
    const ingredientNames = selectedHyperPokemon.map(
      (p) => POKEMON_SPECIES[p.speciesId]?.name || p.speciesId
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
        improveType: 'HYPER',
        nextImproveState: {
          ...battle.improve,
          megaActive: false,
          megaForm: undefined,
          fusionActive: false,
          fusionFormId: undefined,
          fusionPokemon: undefined,
          hyperActive: true,
          hyperFormId: form.id,
          hyperPokemon: hyperInstance,
          hyperIngredientNames: ingredientNames,
        },
        completionLog: `HYPER AKTIF! ${ingredientNames.join(' + ')} membangkitkan ${form.name} Lv.${MAX_HYPER_LEVEL} (Normal · Tahan 0.75×)!`,
      },
      logMessage: `Membangkitkan ${form.name} Lv.${MAX_HYPER_LEVEL} dari ${ingredientNames.join(' + ')}... (5 detik)`,
    });
  };

  const handleActivateHyper = () => {
    if (battle.phase !== 'PLAYER_CHOICE' || !hyperCanActivateLegacy) {
      return;
    }
    onConsumeImproveCard('hyper_card');
    const nextHyperLevel = stagePlayerPoke.level + POKEMON_LEVEL_STEP;
    const hyperName = `Hyper ${stagePlayerDisplay.name}`;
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
        improveType: 'HYPER',
        nextImproveState: {
          ...battle.improve,
          hyperActive: true,
        },
        completionLog: `HYPER AKTIF! ${hyperName} (Lv.${nextHyperLevel}) menggabungkan kekuatan Fusion & Mega dengan Hyper Card!`,
      },
      logMessage: `Mengaktifkan Hyper (${stagePlayerDisplay.name} → ${hyperName} Lv.${nextHyperLevel}) dengan Hyper Card... (5 detik)`,
    });
  };

  // Hitung HP interpolasi halus selama fase DAMAGE_ANIM (3 detik)
  let displayedEnemyHp = battle.enemy.hp;
  let displayedPlayerHp = stagePlayerPoke.hp;
  let enemyShaking = false;
  let playerShaking = false;
  const enemyAttacking =
    battle.phase === 'DAMAGE_ANIM' &&
    battle.pendingAction?.kind === 'ATTACK' &&
    battle.pendingAction.attacker === 'enemy';
  const playerAttacking =
    battle.phase === 'DAMAGE_ANIM' &&
    battle.pendingAction?.kind === 'ATTACK' &&
    battle.pendingAction.attacker === 'player';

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
  const improveType = isImprovingAnim ? battle.pendingAction?.kind === 'IMPROVE' ? battle.pendingAction.improveType : null : null;
  const cinematicSpritePath = (() => {
    if (!isImprovingAnim || battle.pendingAction?.kind !== 'IMPROVE') return stagePlayerDisplay.spritePath;
    const next = battle.pendingAction.nextImproveState;
    if (improveType === 'HYPER' && next.hyperFormId) return HYPER_FORMS[next.hyperFormId].spritePath;
    if (next.fusionFormId) return FUSION_FORMS[next.fusionFormId].spritePath;
    if (improveType === 'MEGA' || next.megaActive) {
      return getMegaDisplayInfo(playerPoke.speciesId, playerSp.name, playerSp.spritePath, next.megaForm, playerSp.types).spritePath;
    }
    return stagePlayerDisplay.spritePath;
  })();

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
    <div className="fixed inset-0 z-40 flex items-stretch justify-stretch bg-[#2B2118]/90 p-0">
      <div className="w-full h-[100dvh] max-w-none max-h-none bg-[#F7F1E3] border-0 rounded-none shadow-2xl overflow-hidden flex flex-col">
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
        <div className="relative bg-gradient-to-b from-[#DCEAD2] via-[#E9E4C9] to-[#DDD0B3] px-4 py-2.5 sm:px-5 sm:py-3 min-h-[56vh] flex-1 flex flex-col justify-between overflow-visible">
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
            <div className={`absolute inset-0 z-30 overflow-hidden flex flex-col items-center justify-center p-4 text-center backdrop-blur-sm ${
              improveType === 'MEGA' ? 'cinematic-mega' : improveType === 'FUSION' ? 'cinematic-fusion' : 'cinematic-hyper'
            }`}>
              <div className="cinematic-rays" aria-hidden="true" />
              <div className="cinematic-orbit cinematic-orbit-one" aria-hidden="true" />
              <div className="cinematic-orbit cinematic-orbit-two" aria-hidden="true" />
              <div className="cinematic-sparkles" aria-hidden="true"><i>✦</i><i>✧</i><i>✦</i><i>✧</i><i>✦</i><i>✧</i></div>
              <div className="absolute top-3 inset-x-4 z-10 flex items-center justify-between text-xs font-bold text-[#FDE68A] tabular-nums">
                <span className="uppercase tracking-wider">
                  {improveType === 'MEGA'
                    ? '✨ Mega Evolution Transformasi ✨'
                    : improveType === 'FUSION'
                    ? '🔮 Konvergensi Energi Fusion 🔮'
                    : '⚡ Transformasi Hyper Pokémon ⚡'}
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
                        : 'bg-[#06B6D4]/50'
                    }`}
                  />
                  <div
                    className={`absolute -inset-4 rounded-full border-2 border-dashed animate-spin ${
                      improveType === 'MEGA'
                        ? 'border-[#FDE68A]'
                        : improveType === 'FUSION'
                        ? 'border-[#DDD6FE]'
                        : 'border-[#A5F3FC]'
                    }`}
                    style={{ animationDuration: '4s' }}
                  />
                  <img
                    src={animProgress < 0.38 ? stagePlayerDisplay.spritePath : cinematicSpritePath}
                    alt="Wujud Pokémon setelah evolusi"
                    referrerPolicy="no-referrer"
                    className={`relative z-10 w-24 h-24 sm:w-32 sm:h-32 object-contain drop-shadow-[0_0_25px_rgba(255,255,255,0.8)] ${
                      animProgress < 0.38 ? 'cinematic-charge' : animProgress < 0.76 ? 'cinematic-transform' : 'cinematic-reveal'
                    }`}
                    style={{ '--evolution-progress': animProgress } as React.CSSProperties}
                  />
                </div>
                <div className="space-y-1">
                  <div className="font-display text-base sm:text-lg font-bold text-white drop-shadow cinematic-title">
                    {improveType === 'MEGA'
                      ? `Membangkitkan Kekuatan Sejati ${playerSp.name}...`
                      : improveType === 'FUSION'
                      ? 'Menyatukan Jiwa & Raga Pokémon ke Wujud Tertinggi...'
                      : battle.pendingAction?.kind === 'IMPROVE' &&
                        battle.pendingAction.nextImproveState.hyperFormId
                      ? `Membangkitkan ${HYPER_FORMS[battle.pendingAction.nextImproveState.hyperFormId].name} dengan Hyper Card...`
                      : 'Menggabungkan Kekuatan Fusion & Mega dengan Hyper Card...'}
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
                        : 'bg-[#06B6D4]'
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
            <div className="w-48 sm:w-64 bg-[#F7F1E3]/95 border border-[#D9CCB4] rounded-xl p-2.5 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-xs sm:text-sm font-bold text-[#4A3728] truncate">
                  {stagePlayerDisplay.name}
                </span>
                <span className="text-xs font-bold text-[#2F855A] tabular-nums shrink-0">
                  Lv.{stagePlayerPoke.level}
                </span>
              </div>
              <div className="mt-1 flex items-center justify-between gap-2 text-[16.5px] leading-snug text-[#7A6652] tabular-nums">
                {(() => {
                  const playerStageCatLabel = battle.improve.hyperActive && battle.improve.hyperPokemon
                    ? 'Hyper'
                    : battle.improve.fusionActive
                    ? 'Fusion'
                    : battle.improve.megaActive
                    ? 'Mega'
                    : getPokemonCategoryLabel(getPokemonCategoryBySpeciesId(playerPoke.speciesId));
                  return (
                    <span className="truncate">
                      {stagePlayerDisplay.types.join(' / ')} ·{' '}
                      <span
                        className="font-bold"
                        style={{ color: getPokemonCategoryColor(playerStageCatLabel) }}
                      >
                        {playerStageCatLabel}
                      </span>
                    </span>
                  );
                })()}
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
                      MEGA · +5 LV · 1.5× KEKUATAN
                    </span>
                  )}
                  {stageMode === 'FUSION' && (
                    <span className="px-1.5 py-0.5 rounded bg-[#7C3AED] text-white text-[15px] leading-tight font-bold">
                      FUSION · +5 LV · {battle.improve.fusionIngredientNames?.length || 2} POKÉMON
                    </span>
                  )}
                  {stageMode === 'HYPER' && (
                    <span className="px-1.5 py-0.5 rounded bg-[#0891B2] text-white text-[15px] leading-tight font-bold">
                      {battle.improve.hyperPokemon
                        ? 'HYPER · NORMAL · TAHAN 0.75×'
                        : 'HYPER · MEGA + FUSION'}
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Sprite Lawan (Kanan Atas) */}
            <div className="absolute left-[72%] top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 w-28 h-28 sm:w-32 sm:h-32 flex items-center justify-center">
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
                      : enemyAttacking
                      ? 'animate-battle-lunge-enemy'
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
                      width: `${battleSpriteBasePx}px`,
                      height: `${battleSpriteBasePx}px`,
                      transform: `scale(${enemyDisplayScale})`,
                      transformOrigin: 'center center',
                    }}
                  />
                  {enemyShaking && (
                    <div className="absolute inset-0 rounded-full bg-[#DC2626]/45 pointer-events-none animate-hit-flash" />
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

                  <div className="relative">
                    <img
                      src={captureBall.spritePath}
                      alt={captureBall.name}
                      referrerPolicy="no-referrer"
                      className={`w-14 h-14 object-contain drop-shadow-xl transition-all ${
                        captureResultShown && battle.pendingAction?.kind === 'CAPTURE'
                          ? battle.pendingAction.caught
                            ? 'drop-shadow-[0_0_20px_rgba(252,211,77,1)] filter brightness-110 animate-capture-success'
                            : 'drop-shadow-[0_0_18px_rgba(239,68,68,0.95)] animate-capture-break'
                          : ''
                      }`}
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
            <div className="absolute left-[28%] top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 w-32 h-28 sm:w-36 sm:h-32 flex items-center justify-center">
              <div className="absolute bottom-0.5 w-20 h-4 rounded-full bg-[#4A3728]/20" />
              {hasAnyStageImprove && (
                <div
                  className={`absolute inset-1 rounded-full blur-md pointer-events-none ${
                    stageMode === 'HYPER'
                      ? 'bg-[#06B6D4]/40'
                      : stageMode === 'MEGA'
                      ? 'bg-[#D97706]/35'
                      : 'bg-[#7C3AED]/30'
                  }`}
                />
              )}
              <div
                className={`relative ${
                  isPlayerFainting
                    ? 'animate-pokemon-faint-5s'
                      : playerAttacking
                      ? 'animate-battle-lunge-player'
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
                    stageMode === 'FUSION' || stageMode === 'HYPER' ? 'rounded-xl' : ''
                  }`}
                  style={{
                    opacity: playerShaking && Math.floor(animProgress * 24) % 2 === 0 ? 0.65 : 1,
                    width: `${battleSpriteBasePx}px`,
                    height: `${battleSpriteBasePx}px`,
                    transform: `scale(${playerDisplayScale})`,
                    transformOrigin: 'center center',
                  }}
                />
                {playerShaking && (
                  <div className="absolute inset-0 rounded-full bg-[#DC2626]/45 pointer-events-none animate-hit-flash" />
                )}
              </div>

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
            <div className="w-48 sm:w-64 bg-[#F7F1E3]/95 border border-[#D9CCB4] rounded-xl p-2.5 shadow-sm ml-auto">
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-xs sm:text-sm font-bold text-[#4A3728] truncate">
                  {enemySp.name}
                </span>
                <span className="text-xs font-bold text-[#D94E41] tabular-nums shrink-0">
                  Lv.{battle.enemy.level}
                </span>
              </div>
              <div className="mt-1 flex items-center justify-between gap-2 text-[16.5px] leading-snug text-[#7A6652] tabular-nums">
                {(() => {
                  const enemyCatLabel = getPokemonCategoryLabel(enemySp.category);
                  return (
                    <span className="truncate">
                      {enemySp.types.join(' / ')} ·{' '}
                      <span
                        className="font-bold"
                        style={{ color: getPokemonCategoryColor(enemyCatLabel) }}
                      >
                        {enemyCatLabel}
                      </span>
                    </span>
                  );
                })()}
                <span className="shrink-0">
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
                  {battle.raidTarget
                    ? `Penjaga Rumah ${battle.raidTarget.ownerName} · Tidak Bisa Ditangkap`
                    : 'Markas Tim Rocket · Tidak Bisa Ditangkap'}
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
        <div className="max-h-[34vh] overflow-hidden shrink-0 p-2 sm:p-2.5 bg-[#F7F1E3] border-t border-[#D9CCB4] space-y-1.5">
          <div className="min-h-7 px-2 py-1 rounded-lg bg-[#EFE6D2] border border-[#D9CCB4] text-[11px] sm:text-xs font-medium text-[#4A3728] flex items-center justify-between gap-2">
            <span className="min-w-0 truncate">{battle.logMessage}</span>
            {battle.phase !== 'PLAYER_CHOICE' && (
              <span className="text-xs font-bold text-[#D97706] tabular-nums shrink-0">
                {Math.max(0, ((battle.phaseDurationMs * (1 - animProgress)) / 1000)).toFixed(1)}s
              </span>
            )}
          </div>

          {battle.phase === 'PLAYER_CHOICE' ? (
            <div className="space-y-1">
              {/* Bar 5 Sub-Menu Seragam: 4 Jurus | Improve | Tas | Ganti Pokémon | Kabur */}
              <div className="grid grid-cols-5 gap-0.5 sm:gap-1 p-0.5 bg-[#EFE6D2] rounded-lg border border-[#D9CCB4]">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setSubMenu('MOVES');
                  }}
                  className={`w-full inline-flex items-center justify-center gap-0.5 px-1 sm:px-2 py-1 rounded-md text-[9px] sm:text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors ${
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
                  className={`w-full inline-flex items-center justify-center gap-0.5 px-1 sm:px-2 py-1 rounded-md text-[9px] sm:text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors ${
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
                  className={`w-full inline-flex items-center justify-center gap-0.5 px-1 sm:px-2 py-1 rounded-md text-[9px] sm:text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors ${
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
                  className={`w-full inline-flex items-center justify-center gap-0.5 px-1 sm:px-2 py-1 rounded-md text-[9px] sm:text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors ${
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
                  className="col-span-1 w-full inline-flex items-center justify-center gap-0.5 px-1 sm:px-2 py-1 rounded-md text-[9px] sm:text-xs font-semibold text-[#7A6652] hover:bg-[#F7F1E3] hover:text-[#D94E41] cursor-pointer whitespace-nowrap transition-colors"
                >
                  <Footprints className="w-3.5 h-3.5 shrink-0" />
                  <span>Kabur</span>
                </button>
              </div>

              {subMenu === 'MOVES' && (
                <div className="grid grid-cols-2 gap-1.5">
                  {stagePlayerDisplay.moves.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => handlePlayerMove(m)}
                      className="min-w-0 p-1.5 sm:p-2 rounded-lg bg-[#FFFDF8] border border-[#D9CCB4] hover:border-[#D94E41] text-left transition-colors cursor-pointer"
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
                      battle.improve.hyperActive ||
                      stageMode !== 'NORMAL' ||
                      !megaEligible ||
                      !megaLevelOk ||
                      megaCardUses < 1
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
                        className={`text-[15px] leading-tight font-bold px-2 py-0.5 rounded text-white whitespace-nowrap tabular-nums ${
                          battle.improve.megaActive
                            ? 'bg-[#2F855A]'
                            : megaEligible && megaLevelOk && stageMode === 'NORMAL' && megaCardUses >= 1
                            ? 'bg-[#D97706]'
                            : 'bg-[#7A6652]'
                        }`}
                      >
                        {battle.improve.megaActive
                          ? `+${POKEMON_LEVEL_STEP} Lv · 1.5×`
                          : megaCardUses < 1
                          ? 'Butuh Mega Card'
                          : !megaEligible
                          ? `${MEGA_ELIGIBLE_SPECIES_COUNT} Spesies`
                          : !megaLevelOk
                          ? `Min. Lv.${MEGA_MIN_LEVEL}`
                          : playerPoke.speciesId === 'mewtwo'
                          ? `Pilih X/Y (${megaCardUses}×)`
                          : `Lv.${playerPoke.level + POKEMON_LEVEL_STEP} (${megaCardUses}×)`}
                      </span>
                    </div>
                    <div className="text-xs text-[#7A6652] mt-1 tabular-nums">
                      {megaCardUses < 1
                        ? 'Mega Card habis (0×). Beli di Poke Center & Mart (38.000 Koin · 10× pakai).'
                        : !megaEligible
                        ? `Khusus Mewtwo, Rayquaza, Groudon, Kyogre, Charizard, Blaziken, Metagross, Gallade, Gardevoir, Gengar, Starmie, Lucario, Scizor, Steelix, atau Alakazam (Sisa Mega Card: ${megaCardUses}×).`
                        : !megaLevelOk
                        ? `${playerSp.name} butuh minimal Lv.${MEGA_MIN_LEVEL} (saat ini Lv.${playerPoke.level}).`
                        : playerPoke.speciesId === 'mewtwo'
                        ? `Ubah Mewtwo ke Mega Mewtwo X atau Y (pakai 1× Mega Card, sisa ${megaCardUses}×)!`
                        : `Ubah ${playerSp.name} ke ${megaDisplayInfo.name} (Lv.${playerPoke.level} → Lv.${playerPoke.level + POKEMON_LEVEL_STEP}) · Sisa Mega Card: ${megaCardUses}×.`}
                    </div>
                  </button>

                  <button
                    type="button"
                    disabled={battle.improve.fusionActive || battle.improve.hyperActive || fusionCardUses < 1}
                    onClick={() => {
                      soundEngine.playClick();
                      setImproveView('FUSION');
                    }}
                    className="p-3 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] hover:border-[#7C3AED] disabled:opacity-55 text-left transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-sm font-bold text-[#4A3728]">2. Fusion</span>
                      <span
                        className={`text-[15px] leading-tight font-bold px-2 py-0.5 rounded text-white whitespace-nowrap tabular-nums ${
                          battle.improve.fusionActive
                            ? 'bg-[#2F855A]'
                            : fusionCardUses >= 1 && fusionEligibleCount >= 2
                            ? 'bg-[#7C3AED]'
                            : 'bg-[#7A6652]'
                        }`}
                      >
                        {battle.improve.fusionActive
                          ? `+${POKEMON_LEVEL_STEP} Lv Aktif`
                          : fusionCardUses < 1
                          ? 'Butuh Fusion Card'
                          : `Kartu: ${fusionCardUses}×`}
                      </span>
                    </div>
                    <div className="text-xs text-[#7A6652] mt-1 tabular-nums">
                      {fusionCardUses < 1
                        ? 'Fusion Card habis (0×). Beli di Poke Center & Mart (25.000 Koin · 10× pakai).'
                        : `Gabung 2–5 Pokémon (min. Lv.${FUSION_MIN_LEVEL}) pakai 1× Fusion Card (Sisa: ${fusionCardUses}×).`}
                    </div>
                  </button>

                  <button
                    type="button"
                    disabled={!hyperCanOpenMenu}
                    onClick={() => {
                      soundEngine.playClick();
                      setImproveView('HYPER_CHOICE');
                    }}
                    className="p-3 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] hover:border-[#0891B2] disabled:opacity-55 text-left transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-sm font-bold text-[#4A3728]">
                        3. Hyper
                      </span>
                      <span
                        className={`text-[15px] leading-tight font-bold px-2 py-0.5 rounded text-white whitespace-nowrap tabular-nums ${
                          battle.improve.hyperActive
                            ? 'bg-[#2F855A]'
                            : hyperCanOpenMenu
                            ? 'bg-[#0891B2]'
                            : 'bg-[#7A6652]'
                        }`}
                      >
                        {battle.improve.hyperActive
                          ? 'Hyper Aktif'
                          : hyperCardUses < 1
                          ? 'Butuh Hyper Card'
                          : `Kartu: ${hyperCardUses}×`}
                      </span>
                    </div>
                    <div className="text-xs text-[#7A6652] mt-1 tabular-nums">
                      {hyperCardUses < 1
                        ? 'Hyper Card habis (0×). Beli di Poke Center & Mart (50.000 Koin · 10× pakai).'
                        : `Arceus / Shadow / Shine (min. Lv.${HYPER_MIN_LEVEL}) atau upgrade Mega/Fusion (${hyperCardUses}×).`}
                    </div>
                  </button>
                </div>
              )}

              {subMenu === 'IMPROVE' && improveView === 'MEGA_CHOICE' && (
                <div className="space-y-3 p-3 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4]">
                  <div className="flex items-center justify-between">
                    <h4 className="font-display text-sm font-bold text-[#4A3728]">
                      Pilih Bentuk Mega Mewtwo (Lv.{playerPoke.level} → Lv.{playerPoke.level + POKEMON_LEVEL_STEP})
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
                      disabled={megaCardUses < 1}
                      onClick={() => handleActivateMega('x')}
                      className="p-4 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] hover:border-[#D97706] disabled:opacity-50 disabled:cursor-not-allowed text-left flex items-center gap-3 transition-colors cursor-pointer"
                    >
                      <img
                        src="/assets/aistudio/mega_mewtwo_x_1bbe2d29.png"
                        alt="Mega Mewtwo X"
                        className="w-16 h-16 object-contain shrink-0"
                      />
                      <div>
                        <div className="font-display text-sm font-bold text-[#4A3728]">Mega Mewtwo X</div>
                        <div className="text-xs text-[#7A6652] mt-0.5">Kekuatan fisik &amp; ketangguhan (Lv.{playerPoke.level + POKEMON_LEVEL_STEP}).</div>
                      </div>
                    </button>
                    <button
                      type="button"
                      disabled={megaCardUses < 1}
                      onClick={() => handleActivateMega('y')}
                      className="p-4 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] hover:border-[#D97706] disabled:opacity-50 disabled:cursor-not-allowed text-left flex items-center gap-3 transition-colors cursor-pointer"
                    >
                      <img
                        src="/assets/aistudio/mega_mewtwo_y_152e53b1.png"
                        alt="Mega Mewtwo Y"
                        className="w-16 h-16 object-contain shrink-0"
                      />
                      <div>
                        <div className="font-display text-sm font-bold text-[#4A3728]">Mega Mewtwo Y</div>
                        <div className="text-xs text-[#7A6652] mt-0.5">Energi psikis tertinggi &amp; kecepatan (Lv.{playerPoke.level + POKEMON_LEVEL_STEP}).</div>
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
                        fusionCardUses < 1 ||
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

              {subMenu === 'IMPROVE' && improveView === 'HYPER_CHOICE' && (
                <div className="space-y-2.5 p-3 rounded-xl bg-[#FFFDF8] border border-[#0891B2]/50">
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
                        Hyper Pokémon (Min. Lv.{HYPER_MIN_LEVEL} · 1× Hyper Card)
                      </span>
                    </div>
                    <span className="text-xs font-semibold text-[#0891B2] tabular-nums">
                      Terpilih: {selectedHyperUids.length}/3 · Siap Lv.{HYPER_MIN_LEVEL}+: {hyperEligibleCount}
                    </span>
                  </div>

                  {hyperBaseReady && (
                    <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-lg bg-[#ECFEFF] border border-[#67E8F9]">
                      <div className="text-xs text-[#155E75]">
                        <span className="font-bold">Upgrade Mega/Fusion Aktif:</span>{' '}
                        {stagePlayerDisplay.name} → Hyper (+{POKEMON_LEVEL_STEP} Lv)
                      </div>
                      <button
                        type="button"
                        disabled={!hyperCanActivateLegacy}
                        onClick={handleActivateHyper}
                        className="px-3 py-1.5 rounded-lg bg-[#0891B2] text-white text-xs font-bold hover:bg-[#0E7490] disabled:opacity-45 cursor-pointer whitespace-nowrap"
                      >
                        Upgrade Sekarang (1× Kartu)
                      </button>
                    </div>
                  )}

                  {/* 3 Wujud Hyper Arceus */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                    {HYPER_FORM_LIST.map((form) => {
                      const stats = computeHyperFormStats(form.id);
                      const isMatchedForm = activeHyperPreview?.form.id === form.id;
                      return (
                        <div
                          key={form.id}
                          className={`p-2.5 rounded-xl border transition-colors ${
                            isMatchedForm
                              ? 'bg-[#ECFEFF] border-[#0891B2]'
                              : 'bg-[#F7F1E3] border-[#D9CCB4]'
                          }`}
                        >
                          <div className="flex items-center gap-2 mb-2">
                            <img
                              src={form.spritePath}
                              alt={form.name}
                              referrerPolicy="no-referrer"
                              className="w-11 h-11 object-contain rounded-lg bg-[#FFFDF8] border border-[#D9CCB4] p-0.5 shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="font-display text-xs font-bold text-[#4A3728] truncate">
                                {form.name}
                              </div>
                              <div className="text-[11px] font-semibold text-[#0891B2] tabular-nums">
                                Lv.{MAX_HYPER_LEVEL} · Power {stats.total.toLocaleString('id-ID')}
                              </div>
                              <div className="text-[10px] text-[#7A6652]">
                                Normal · Tahan 0.75×
                              </div>
                            </div>
                          </div>
                          <div className="space-y-1">
                            {form.recipes.map((recipe, idx) => {
                              const hasAll = recipe.every((reqId) =>
                                ownedRoster.some(
                                  (item) =>
                                    item.pokemon.speciesId === reqId &&
                                    item.pokemon.level >= HYPER_MIN_LEVEL
                                )
                              );
                              const recipeLabel = recipe
                                .map((id) => POKEMON_SPECIES[id]?.name || id)
                                .join(' + ');
                              return (
                                <button
                                  key={`${form.id}_rec_${idx}`}
                                  type="button"
                                  disabled={!hasAll}
                                  onClick={() => handleQuickFillHyperRecipe(recipe, form.id)}
                                  className={`w-full px-2 py-1 rounded border text-[10px] font-semibold flex items-center justify-between gap-1 text-left transition-colors ${
                                    hasAll
                                      ? 'bg-[#FFFDF8] border-[#0891B2]/60 text-[#0E7490] hover:bg-[#CFFAFE] cursor-pointer'
                                      : 'bg-[#EFE6D2]/60 border-[#D9CCB4] text-[#7A6652] opacity-70 cursor-not-allowed'
                                  }`}
                                >
                                  <span className="truncate">{recipeLabel}</span>
                                  <span className="shrink-0">{hasAll ? 'Isi' : 'Kurang'}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Daftar Pokémon Tim + Simpanan untuk Hyper (Min. Lv.80) */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 max-h-36 overflow-y-auto parchment-scroll pr-1">
                    {ownedRoster.map(({ pokemon, source }) => {
                      const sp = POKEMON_SPECIES[pokemon.speciesId];
                      const selected = selectedHyperUids.includes(pokemon.uid);
                      const levelOk = pokemon.level >= HYPER_MIN_LEVEL;
                      return (
                        <button
                          key={pokemon.uid}
                          type="button"
                          disabled={!levelOk}
                          onClick={() => handleToggleHyperUid(pokemon.uid)}
                          className={`flex items-center justify-between gap-1.5 p-1.5 rounded-lg border text-left transition-colors ${
                            !levelOk
                              ? 'bg-[#EFE6D2]/40 border-[#D9CCB4] opacity-50 cursor-not-allowed'
                              : selected
                              ? 'bg-[#ECFEFF] border-[#0891B2] cursor-pointer'
                              : 'bg-[#F7F1E3]/70 border-[#D9CCB4] hover:border-[#0891B2]/60 cursor-pointer'
                          }`}
                        >
                          <div className="flex items-center gap-1.5 min-w-0">
                            <img
                              src={sp?.spritePath || ''}
                              alt={sp?.name || pokemon.speciesId}
                              referrerPolicy="no-referrer"
                              className="w-6 h-6 object-contain shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="text-xs font-semibold text-[#4A3728] truncate">
                                {sp?.name || pokemon.speciesId}
                              </div>
                              <div className="text-[11px] leading-tight text-[#7A6652] tabular-nums">
                                Lv.{pokemon.level} · {levelOk ? source : `Min. Lv.${HYPER_MIN_LEVEL}`}
                              </div>
                            </div>
                          </div>
                          {selected && <Check className="w-3.5 h-3.5 text-[#0891B2] shrink-0" />}
                        </button>
                      );
                    })}
                  </div>

                  {/* Preview & Tombol Aktifkan */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-[#D9CCB4]">
                    {activeHyperPreview ? (
                      <div className="flex items-center gap-2 min-w-0">
                        <img
                          src={activeHyperPreview.form.spritePath}
                          alt={activeHyperPreview.form.name}
                          referrerPolicy="no-referrer"
                          className="w-9 h-9 object-contain rounded-lg bg-[#F7F1E3] border border-[#0891B2] p-0.5 shrink-0"
                        />
                        <div className="min-w-0 text-xs">
                          <div className="font-bold text-[#4A3728] truncate">
                            Hasil: {activeHyperPreview.form.name} Lv.{MAX_HYPER_LEVEL} (Power{' '}
                            {computeHyperFormStats(activeHyperPreview.form.id).total.toLocaleString('id-ID')})
                          </div>
                          <div className="text-[11px] text-[#7A6652] truncate">
                            Normal · Tahan 0.75× · Bahan tetap aman di Tim/Simpanan
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="text-xs text-[#7A6652]">
                        Klik resep siap di atas atau pilih 2–3 Pokémon minimal Lv.{HYPER_MIN_LEVEL}.
                      </div>
                    )}

                    <button
                      type="button"
                      disabled={
                        hyperCardUses < 1 ||
                        !activeHyperPreview ||
                        selectedHyperPokemon.length < 2 ||
                        selectedHyperPokemon.length > 3 ||
                        !selectedHyperPokemon.every((p) => p.level >= HYPER_MIN_LEVEL)
                      }
                      onClick={handleActivateHyperArceus}
                      className="px-3.5 py-2 rounded-lg bg-[#0891B2] text-white text-xs font-bold hover:bg-[#0E7490] disabled:opacity-45 cursor-pointer whitespace-nowrap"
                    >
                      Aktifkan Hyper (1× Kartu)
                    </button>
                  </div>
                </div>
              )}

              {subMenu === 'BAG' && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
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
                      const enemyHpRatio = battle.enemy.hp / Math.max(1, battle.enemy.maxHp);
                      const chance = enemyUncatchable ? 0 : getCatchProbability(ballId, enemyHpRatio);
                      const chancePct = Math.round(chance * 100);

                      return (
                        <button
                          key={ballId}
                          type="button"
                          disabled={qty <= 0 || enemyUncatchable}
                          onClick={() => handleThrowBall(ballId)}
                          className="w-full flex items-center justify-between p-1.5 rounded-lg bg-[#FFFDF8] border border-[#D9CCB4] hover:border-[#D94E41] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer text-left transition-colors"
                        >
                          <div className="flex items-center gap-2">
                            <img
                              src={b.spritePath}
                              alt={b.name}
                              referrerPolicy="no-referrer"
                              className="w-6 h-6 object-contain shrink-0"
                            />
                            <div>
                              <div className="text-xs font-semibold text-[#4A3728]">{b.name}</div>
                              <div className="text-[10px] text-[#7A6652]">Stok: {qty}</div>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            {enemyUncatchable ? (
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-700">
                                Terkunci
                              </span>
                            ) : chancePct >= 100 ? (
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                                100% Tangkap
                              </span>
                            ) : chancePct >= 50 ? (
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">
                                50% Peluang
                              </span>
                            ) : chancePct > 0 ? (
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-800">
                                {chancePct}% Peluang
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-stone-100 text-stone-500">
                                0% (HP &gt; {ballId === 'poke_ball' ? '2,5%' : '7,5%'})
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Berry Penyembuh */}
                  <div className="sm:col-span-2 grid grid-cols-2 gap-1 content-start">
                    <div className="col-span-2 text-xs font-bold text-[#7A6652]">Gunakan Berry</div>
                    {BERRIES.filter(
                      (b) => b.healAmount > 0 && (gameState.bag.berries[b.id] || 0) > 0
                    ).length === 0 ? (
                      <div className="text-xs text-[#7A6652] p-2">
                        Tidak ada Berry penyembuh di Tas.
                      </div>
                    ) : (
                      BERRIES.filter(
                        (b) => b.healAmount > 0 && (gameState.bag.berries[b.id] || 0) > 0
                      ).map((b) => (
                        <button
                          key={b.id}
                          type="button"
                          disabled={stagePlayerPoke.hp >= stagePlayerPoke.maxHp}
                          onClick={() => handleUseBerry(b.id)}
                          className="w-full flex items-center justify-between gap-1 p-1.5 rounded-lg bg-[#FFFDF8] border border-[#D9CCB4] hover:border-[#2F855A] disabled:opacity-40 cursor-pointer text-left"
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
                    const isActive =
                      !battle.improve.fusionActive &&
                      !battle.improve.hyperPokemon &&
                      p.uid === playerPoke.uid;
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
                              fusionActive: false,
                              fusionFormId: undefined,
                              fusionPokemon: undefined,
                              fusionIngredientNames: undefined,
                              hyperActive: false,
                              hyperFormId: undefined,
                              hyperPokemon: undefined,
                              hyperIngredientNames: undefined,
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
