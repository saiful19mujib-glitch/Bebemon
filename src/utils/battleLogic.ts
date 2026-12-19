import {
  FUSION_FORMS,
  HYPER_DAMAGE_RESISTANCE_MULT,
  HYPER_FORMS,
  MAX_HYPER_LEVEL,
  MAX_MEGA_FUSION_LEVEL,
  MAX_POKEMON_LEVEL,
  MIN_POKEMON_LEVEL,
  POKEMON_LEVEL_STEP,
  POKEMON_SPECIES,
  POKE_BALLS,
  TYPE_CHART,
  clampPokemonLevel,
  computeRealPokemonStats,
  getMegaDisplayInfo,
  nextExpForLevel,
} from '../data/gameData';
import {
  BallId,
  BattleImproveState,
  FusionFormId,
  HyperFormId,
  MoveDef,
  PokemonInstance,
  PokemonType,
} from '../types/game';
import { getCatchProbability } from '../shared/coopCatalog';

export const BATTLE_DAMAGE_DURATION_MS = 3000;
export const BATTLE_FAINT_DURATION_MS = 5000;
export const BATTLE_CAPTURE_DURATION_MS = 5000;
export const BATTLE_IMPROVE_DURATION_MS = 5000;
export const BATTLE_ITEM_DURATION_MS = 4000;
export const BATTLE_END_DURATION_MS = 4000;
export const LOW_HP_GUARANTEED_THRESHOLD = 0.15; // <= 15% HP = 100% pasti tertangkap

function getSpeciesTypes(speciesId: string): PokemonType[] {
  const hyper = HYPER_FORMS[speciesId as HyperFormId];
  if (hyper) {
    return hyper.types;
  }
  if (POKEMON_SPECIES[speciesId]) {
    return POKEMON_SPECIES[speciesId].types;
  }
  const fusion = FUSION_FORMS[speciesId as FusionFormId];
  if (fusion) {
    return fusion.types;
  }
  return ['Normal'];
}

function getEffectiveTypes(
  speciesId: string,
  improve: BattleImproveState | undefined,
  isPlayerSide: boolean
): PokemonType[] {
  if (isPlayerSide && improve?.hyperActive && improve.hyperPokemon && improve.hyperFormId) {
    return HYPER_FORMS[improve.hyperFormId]?.types ?? ['Normal'];
  }
  const baseTypes = getSpeciesTypes(speciesId);
  if (isPlayerSide && (improve?.megaActive || improve?.hyperActive) && !improve?.fusionPokemon) {
    return getMegaDisplayInfo(speciesId, speciesId, '', improve.megaForm, baseTypes).types ?? baseTypes;
  }
  return baseTypes;
}

function getEffectivenessMultiplier(move: MoveDef, defenderTypes: PokemonType[]): {
  multiplier: number;
  label: string;
} {
  let mult = 1;
  for (const defType of defenderTypes) {
    const chartRow = TYPE_CHART[move.type];
    if (chartRow && chartRow[defType] !== undefined) {
      mult *= chartRow[defType]!;
    }
  }
  let label = '';
  if (mult >= 1.5) label = 'Sangat Efektif!';
  else if (mult <= 0.7) label = 'Kurang Efektif...';
  return { multiplier: mult, label };
}

export function calculateMoveDamage(
  attacker: PokemonInstance,
  defender: PokemonInstance,
  move: MoveDef,
  improve?: BattleImproveState,
  attackerRole: 'player' | 'enemy' = 'player'
): { damage: number; effectivenessLabel: string } {
  const attackerTypes = getEffectiveTypes(attacker.speciesId, improve, attackerRole === 'player');
  const defenderTypes = getEffectiveTypes(defender.speciesId, improve, attackerRole === 'enemy');
  const stab = attackerTypes.includes(move.type) ? 1.25 : 1.0;

  let atkMult = 1;
  let defMult = 1;
  const isHyperArceusActive = Boolean(improve?.hyperActive && improve.hyperPokemon);
  if (improve?.hyperActive && !isHyperArceusActive) {
    const hyperBoost = improve.fusionPokemon ? 1.5 : 2.0;
    if (attackerRole === 'player') {
      atkMult *= hyperBoost;
    } else {
      defMult *= hyperBoost;
    }
  } else if (!isHyperArceusActive) {
    const megaBoostApplies = Boolean(improve?.megaActive) && !improve?.fusionPokemon;
    if (megaBoostApplies) {
      if (attackerRole === 'player') {
        atkMult *= 1.5;
      } else {
        defMult *= 1.5;
      }
    }
  }

  const { multiplier, label } = getEffectivenessMultiplier(move, defenderTypes);

  const effectiveAtk = attacker.atk * atkMult;
  const effectiveDef = defender.def * defMult;
  const levelFactor = (2 * attacker.level) / 5 + 2;
  let raw =
    ((levelFactor * move.power * (effectiveAtk / Math.max(10, effectiveDef))) / 50 + 2) *
    stab *
    multiplier;

  // High resistance for Hyper Arceus forms when defending
  const defenderHyperForm = HYPER_FORMS[defender.speciesId as HyperFormId];
  if (
    attackerRole === 'enemy' &&
    (defenderHyperForm || (isHyperArceusActive && improve?.hyperFormId && HYPER_FORMS[improve.hyperFormId]))
  ) {
    raw *= defenderHyperForm?.resistanceMultiplier ?? HYPER_DAMAGE_RESISTANCE_MULT;
  }

  const variance = 0.92 + Math.random() * 0.16;
  const damage = Math.max(2, Math.round(raw * variance));
  return { damage, effectivenessLabel: label };
}

export function calculateCatchAttempt(
  enemy: PokemonInstance,
  ballId: BallId,
  isUncatchable = false
): { caught: boolean; guaranteedLowHp: boolean; chance: number } {
  const sp = POKEMON_SPECIES[enemy.speciesId];
  if (isUncatchable || sp?.uncatchable || (sp && sp.catchRate <= 0)) {
    return {
      caught: false,
      guaranteedLowHp: false,
      chance: 0,
    };
  }

  const hpRatio = enemy.hp / Math.max(1, enemy.maxHp);
  const chance = getCatchProbability(ballId, hpRatio);
  const roll = Math.random();
  const caught = chance > 0 && roll < chance;

  return {
    caught,
    guaranteedLowHp: chance >= 1.0,
    chance,
  };
}

export function grantPokemonExp(
  pokemon: PokemonInstance,
  gainedExp: number
): { updated: PokemonInstance; leveledUp: boolean; levelsGained: number } {
  const isHyper = Boolean(HYPER_FORMS[pokemon.speciesId as HyperFormId]);
  const isFusion = Boolean(FUSION_FORMS[pokemon.speciesId as FusionFormId]);
  const maxLevel = isHyper ? MAX_HYPER_LEVEL : isFusion ? MAX_MEGA_FUSION_LEVEL : MAX_POKEMON_LEVEL;
  let level = isHyper || isFusion
    ? Math.max(MIN_POKEMON_LEVEL, Math.min(maxLevel, Math.round(pokemon.level / 5) * 5))
    : clampPokemonLevel(pokemon.level);
  if (level >= maxLevel) {
    return {
      updated: {
        ...pokemon,
        level: maxLevel,
        exp: 0,
        nextExp: nextExpForLevel(maxLevel),
      },
      leveledUp: false,
      levelsGained: 0,
    };
  }

  let exp = Math.max(0, Math.round((pokemon.exp + gainedExp) / 10) * 10);
  let nextExp = nextExpForLevel(level);
  let maxHp = pokemon.maxHp;
  let hp = pokemon.hp;
  let atk = pokemon.atk;
  let def = pokemon.def;
  let spd = pokemon.spd;
  let levelsGained = 0;

  while (exp >= nextExp && level < maxLevel) {
    exp -= nextExp;
    const prevLevel = level;
    const rawNext = level + POKEMON_LEVEL_STEP;
    level = isFusion
      ? Math.max(MIN_POKEMON_LEVEL, Math.min(maxLevel, Math.round(rawNext / 5) * 5))
      : clampPokemonLevel(rawNext);
    levelsGained += Math.max(0, level - prevLevel);
    nextExp = nextExpForLevel(level);

    const prevMaxHp = maxHp;
    const stats = computeRealPokemonStats(pokemon.speciesId, level);
    maxHp = stats.maxHp;
    atk = stats.atk;
    def = stats.def;
    spd = stats.spd;
    hp = Math.min(maxHp, hp + Math.max(1, maxHp - prevMaxHp));
  }

  if (level >= maxLevel) {
    exp = 0;
  }

  return {
    updated: {
      ...pokemon,
      level,
      exp,
      nextExp,
      maxHp,
      hp,
      atk,
      def,
      spd,
    },
    leveledUp: levelsGained > 0,
    levelsGained,
  };
}
