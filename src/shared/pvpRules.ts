import {
  BERRY_MAP,
  FUSION_FORMS,
  FUSION_MIN_LEVEL,
  HYPER_FORMS,
  HYPER_MIN_LEVEL,
  MAX_HYPER_LEVEL,
  MAX_MEGA_FUSION_LEVEL,
  MEGA_MIN_LEVEL,
  POKEMON_LEVEL_STEP,
  canMegaEvolve,
  computeHyperFormStats,
  getMegaDisplayInfo,
} from '../data/gameData';
import {
  FusionFormId,
  HyperFormId,
  MoveDef,
  PokemonType,
  PvpBattleActionPayload,
  PvpBattlePokemon,
  RemoteSideImproveState,
} from '../types/game';

const SHARED_TYPE_CHART: Partial<Record<PokemonType, Partial<Record<PokemonType, number>>>> = {
  Api: { Rumput: 2, Es: 2, Serangga: 2, Baja: 2, Air: 0.5, Api: 0.5, Naga: 0.5 },
  Air: { Api: 2, Tanah: 2, Air: 0.5, Rumput: 0.5, Naga: 0.5 },
  Rumput: { Air: 2, Tanah: 2, Api: 0.5, Rumput: 0.5, Terbang: 0.5, Serangga: 0.5, Baja: 0.5, Naga: 0.5, Racun: 0.5 },
  Listrik: { Air: 2, Terbang: 2, Listrik: 0.5, Rumput: 0.5, Naga: 0.5, Tanah: 0.35 },
  Es: { Rumput: 2, Tanah: 2, Terbang: 2, Naga: 2, Api: 0.5, Air: 0.5, Es: 0.5, Baja: 0.5 },
  Psikis: { Psikis: 0.5, Baja: 0.5, Racun: 2 },
  Naga: { Naga: 2, Baja: 0.5 },
  Hantu: { Psikis: 2, Hantu: 2, Normal: 0.5 },
  Baja: { Es: 2, Api: 0.5, Air: 0.5, Listrik: 0.5, Baja: 0.5 },
  Terbang: { Rumput: 2, Serangga: 2, Listrik: 0.5, Baja: 0.5 },
  Tanah: { Api: 2, Listrik: 2, Baja: 2, Racun: 2, Rumput: 0.5, Serangga: 0.5, Terbang: 0.35 },
  Serangga: { Rumput: 2, Psikis: 2, Api: 0.5, Terbang: 0.5, Hantu: 0.5, Baja: 0.5, Racun: 0.5 },
  Racun: { Rumput: 2, Racun: 0.5, Tanah: 0.5, Hantu: 0.5, Baja: 0.35 },
  Normal: { Baja: 0.5, Hantu: 0.5 },
};

export function createDefaultRemoteImproveState(): RemoteSideImproveState {
  return {
    megaActive: false,
    fusionActive: false,
    hyperActive: false,
  };
}

export function resetImproveOnSwitch(improve: RemoteSideImproveState): RemoteSideImproveState {
  return {
    ...improve,
    megaActive: false,
    megaForm: undefined,
    fusionPokemon: undefined,
    hyperActive: false,
    hyperFormId: undefined,
    hyperPokemon: undefined,
    hyperIngredientNames: undefined,
  };
}

export function getEffectiveStagePokemon(
  team: PvpBattlePokemon[],
  activeIndex: number,
  improve?: RemoteSideImproveState
): {
  pokemon: PvpBattlePokemon | undefined;
  basePokemon: PvpBattlePokemon | undefined;
  mode: 'HYPER' | 'FUSION' | 'MEGA' | 'NORMAL';
} {
  const basePokemon = team[activeIndex] || team[0];
  if (improve?.hyperActive) {
    if (improve.hyperPokemon) {
      return {
        mode: 'HYPER',
        basePokemon,
        pokemon: improve.hyperPokemon,
      };
    }
    if (improve.fusionActive && improve.fusionPokemon) {
      return {
        mode: 'HYPER',
        basePokemon,
        pokemon: {
          ...improve.fusionPokemon,
          level: improve.fusionPokemon.level + POKEMON_LEVEL_STEP,
          name: `Hyper ${improve.fusionPokemon.name}`,
          atk: Math.round(improve.fusionPokemon.atk * 1.5),
          def: Math.round(improve.fusionPokemon.def * 1.5),
          spd: Math.round(improve.fusionPokemon.spd * 1.2),
          isMega: true,
          isFusion: true,
          isHyper: true,
        },
      };
    }
    if (improve.megaActive && basePokemon) {
      const megaInfo = getMegaDisplayInfo(
        basePokemon.speciesId,
        basePokemon.name,
        basePokemon.spritePath,
        improve.megaForm,
        basePokemon.types
      );
      return {
        mode: 'HYPER',
        basePokemon,
        pokemon: {
          ...basePokemon,
          level: basePokemon.level + POKEMON_LEVEL_STEP * 2,
          name: `Hyper ${megaInfo.name}`,
          types: megaInfo.types ?? basePokemon.types,
          spritePath: megaInfo.spritePath,
          atk: Math.round(basePokemon.atk * 2.0),
          def: Math.round(basePokemon.def * 2.0),
          spd: Math.round(basePokemon.spd * 1.25),
          isMega: true,
          isFusion: true,
          isHyper: true,
        },
      };
    }
  }
  if (improve?.fusionActive && improve.fusionPokemon) {
    return { pokemon: improve.fusionPokemon, basePokemon, mode: 'FUSION' };
  }
  if (improve?.megaActive && basePokemon) {
    const megaInfo = getMegaDisplayInfo(
      basePokemon.speciesId,
      basePokemon.name,
      basePokemon.spritePath,
      improve.megaForm,
      basePokemon.types
    );
    return {
      mode: 'MEGA',
      basePokemon,
      pokemon: {
        ...basePokemon,
        level: basePokemon.level + POKEMON_LEVEL_STEP,
        name: megaInfo.name,
        types: megaInfo.types ?? basePokemon.types,
        spritePath: megaInfo.spritePath,
        atk: Math.round(basePokemon.atk * 1.5),
        def: Math.round(basePokemon.def * 1.5),
        isMega: true,
      },
    };
  }
  return { pokemon: basePokemon, basePokemon, mode: 'NORMAL' };
}

export function sanitizeAndApplyRemoteImprove(
  team: PvpBattlePokemon[],
  activeIndex: number,
  improve: RemoteSideImproveState,
  action: Extract<PvpBattleActionPayload, { kind: 'IMPROVE' }>
):
  | {
      ok: true;
      nextImprove: RemoteSideImproveState;
      improveLabel: string;
    }
  | { ok: false; error: string } {
  const basePoke = team[activeIndex];
  if (!basePoke || basePoke.hp <= 0) {
    return { ok: false, error: 'Pokémon aktif sudah tumbang.' };
  }

  const { mode } = getEffectiveStagePokemon(team, activeIndex, improve);

  if (action.improveType === 'MEGA') {
    if (mode !== 'NORMAL' || improve.megaActive || improve.hyperActive) {
      return { ok: false, error: 'Mega Evolution hanya dapat diaktifkan pada kondisi normal.' };
    }
    if (!canMegaEvolve(basePoke.speciesId) || basePoke.level < MEGA_MIN_LEVEL) {
      return {
        ok: false,
        error: `Mega Evolution memerlukan Pokémon yang kompatibel minimal Lv.${MEGA_MIN_LEVEL}.`,
      };
    }
    let validForm: 'x' | 'y' | 'primal' | 'mega' = 'mega';
    if (basePoke.speciesId === 'mewtwo') {
      validForm = action.megaForm === 'x' ? 'x' : 'y';
    } else if (basePoke.speciesId === 'groudon' || basePoke.speciesId === 'kyogre') {
      validForm = 'primal';
    }
    const megaInfo = getMegaDisplayInfo(
      basePoke.speciesId,
      basePoke.name,
      basePoke.spritePath,
      validForm
    );
    return {
      ok: true,
      nextImprove: {
        ...improve,
        megaActive: true,
        megaForm: validForm,
      },
      improveLabel: `${megaInfo.name} (Lv.${basePoke.level + POKEMON_LEVEL_STEP} · 1.5× Kekuatan)`,
    };
  }

  if (action.improveType === 'FUSION') {
    if (improve.fusionActive || improve.hyperActive) {
      return { ok: false, error: 'Fusion sudah aktif pada pertarungan ini.' };
    }
    const formId = action.fusionFormId as FusionFormId | undefined;
    const form = formId ? FUSION_FORMS[formId] : undefined;
    if (!form) {
      return { ok: false, error: 'Resep Fusion tidak valid.' };
    }
    const raw = action.fusionPokemon;
    const clampedLevel = Math.max(
      FUSION_MIN_LEVEL + POKEMON_LEVEL_STEP,
      Math.min(
        MAX_MEGA_FUSION_LEVEL,
        Math.round(Number(raw?.level) || FUSION_MIN_LEVEL + POKEMON_LEVEL_STEP)
      )
    );
    const maxHp = Math.max(90, Math.min(2200, Math.round(Number(raw?.maxHp) || 320)));
    const atk = Math.max(30, Math.min(1200, Math.round(Number(raw?.atk) || 140)));
    const def = Math.max(30, Math.min(1200, Math.round(Number(raw?.def) || 130)));
    const spd = Math.max(30, Math.min(1200, Math.round(Number(raw?.spd) || 135)));

    const fusionPokemon: PvpBattlePokemon = {
      uid: `fusion_${form.id}_${Date.now()}`,
      speciesId: form.id,
      name: form.name,
      types: form.types,
      level: clampedLevel,
      hp: maxHp,
      maxHp,
      atk,
      def,
      spd,
      spritePath: form.spritePath,
      moves: form.moves,
      isFusion: true,
    };

    const names = Array.isArray(action.ingredientNames)
      ? action.ingredientNames
          .filter((n): n is string => typeof n === 'string' && n.trim().length > 0)
          .slice(0, 5)
          .map((n) => n.slice(0, 24))
      : [];

    return {
      ok: true,
      nextImprove: {
        ...improve,
        megaActive: false,
        megaForm: undefined,
        fusionActive: true,
        fusionFormId: form.id,
        fusionPokemon,
      },
      improveLabel:
        names.length >= 2
          ? `Fusion ${form.name} Lv.${clampedLevel} (${names.join(' + ')})`
          : `Fusion ${form.name} Lv.${clampedLevel}`,
    };
  }

  if (action.improveType === 'HYPER') {
    if (improve.hyperActive) {
      return { ok: false, error: 'Mode Hyper sudah aktif pada pertarungan ini.' };
    }

    // New Hyper Arceus / Shadow Arceus / Shine Arceus direct Hyper transformation
    if (action.hyperFormId) {
      const form = HYPER_FORMS[action.hyperFormId as HyperFormId];
      if (!form) {
        return { ok: false, error: 'Wujud Hyper Pokémon tidak valid.' };
      }
      const stats = computeHyperFormStats(form.id);
      const hyperPokemon: PvpBattlePokemon = {
        uid: `hyper_${form.id}_${Date.now()}`,
        speciesId: form.id,
        name: form.name,
        types: form.types,
        level: MAX_HYPER_LEVEL,
        hp: stats.maxHp,
        maxHp: stats.maxHp,
        atk: stats.atk,
        def: stats.def,
        spd: stats.spd,
        spritePath: form.spritePath,
        moves: form.moves,
        isHyper: true,
      };
      const names = Array.isArray(action.ingredientNames)
        ? action.ingredientNames
            .filter((n): n is string => typeof n === 'string' && n.trim().length > 0)
            .slice(0, 5)
            .map((n) => n.slice(0, 24))
        : [];
      return {
        ok: true,
        nextImprove: {
          ...improve,
          megaActive: false,
          megaForm: undefined,
          fusionActive: false,
          fusionFormId: undefined,
          fusionPokemon: undefined,
          hyperActive: true,
          hyperFormId: form.id,
          hyperPokemon,
          hyperIngredientNames: names,
        },
        improveLabel:
          names.length >= 2
            ? `Hyper ${form.name} Lv.${MAX_HYPER_LEVEL} (${names.join(' + ')})`
            : `Hyper ${form.name} Lv.${MAX_HYPER_LEVEL} (Min. Bahan Lv.${HYPER_MIN_LEVEL})`,
      };
    }

    const hasFusionStage = Boolean(improve.fusionActive && improve.fusionPokemon);
    const hasMegaStage = Boolean(improve.megaActive);
    if (!hasFusionStage && !hasMegaStage) {
      return {
        ok: false,
        error: 'Pilih resep Hyper Arceus atau aktifkan Mega/Fusion terlebih dahulu.',
      };
    }

    const stageLabel = hasFusionStage
      ? `Hyper ${improve.fusionPokemon!.name} Lv.${improve.fusionPokemon!.level + POKEMON_LEVEL_STEP}`
      : `Hyper ${getMegaDisplayInfo(basePoke.speciesId, basePoke.name, basePoke.spritePath, improve.megaForm).name} Lv.${basePoke.level + POKEMON_LEVEL_STEP * 2}`;

    return {
      ok: true,
      nextImprove: {
        ...improve,
        hyperActive: true,
      },
      improveLabel: `${stageLabel} (Mega + Fusion · Hyper Card)`,
    };
  }

  return { ok: false, error: 'Jenis Improve tidak dikenal.' };
}

export function applyRemoteBerryHeal(
  team: PvpBattlePokemon[],
  activeIndex: number,
  improve: RemoteSideImproveState,
  berryId: string
):
  | {
      ok: true;
      berryName: string;
      healAmount: number;
      targetName: string;
      newHp: number;
    }
  | { ok: false; error: string } {
  const berry = BERRY_MAP[berryId];
  if (!berry || berry.healAmount <= 0) {
    return { ok: false, error: 'Berry penyembuh tidak valid.' };
  }

  let mutableTarget: PvpBattlePokemon | undefined;
  let displayName = '';

  if (improve.hyperActive && improve.hyperPokemon) {
    mutableTarget = improve.hyperPokemon;
    displayName = improve.hyperPokemon.name;
  } else if (improve.fusionActive && improve.fusionPokemon) {
    mutableTarget = improve.fusionPokemon;
    displayName = improve.hyperActive
      ? `Hyper ${improve.fusionPokemon.name}`
      : improve.fusionPokemon.name;
  } else {
    mutableTarget = team[activeIndex];
    if (mutableTarget) {
      const baseDisplay = improve.megaActive
        ? getMegaDisplayInfo(
            mutableTarget.speciesId,
            mutableTarget.name,
            mutableTarget.spritePath,
            improve.megaForm
          ).name
        : mutableTarget.name;
      displayName = improve.hyperActive ? `Hyper ${baseDisplay}` : baseDisplay;
    }
  }

  if (!mutableTarget || mutableTarget.hp <= 0) {
    return { ok: false, error: 'Pokémon aktif sudah tumbang.' };
  }

  const before = mutableTarget.hp;
  mutableTarget.hp = Math.min(mutableTarget.maxHp, mutableTarget.hp + berry.healAmount);
  const actualHeal = mutableTarget.hp - before;

  return {
    ok: true,
    berryName: berry.name,
    healAmount: actualHeal,
    targetName: displayName,
    newHp: mutableTarget.hp,
  };
}

export function applyDamageToStageTarget(
  team: PvpBattlePokemon[],
  activeIndex: number,
  improve: RemoteSideImproveState,
  damage: number
): {
  targetRemainingHp: number;
  fainted: boolean;
  revertedFromMode?: 'FUSION';
  revertedToName?: string;
} {
  if (improve.hyperActive && improve.hyperPokemon) {
    improve.hyperPokemon.hp = Math.max(0, improve.hyperPokemon.hp - damage);
    const remHp = improve.hyperPokemon.hp;
    if (remHp <= 0) {
      improve.hyperPokemon = undefined;
      improve.hyperFormId = undefined;
      improve.hyperActive = false;
      improve.hyperIngredientNames = undefined;
      return {
        targetRemainingHp: 0,
        fainted: true,
        revertedFromMode: 'FUSION',
        revertedToName: team[activeIndex]?.name,
      };
    }
    return { targetRemainingHp: remHp, fainted: false };
  }

  if (improve.fusionActive && improve.fusionPokemon) {
    improve.fusionPokemon.hp = Math.max(0, improve.fusionPokemon.hp - damage);
    const remHp = improve.fusionPokemon.hp;
    if (remHp <= 0) {
      improve.fusionPokemon = undefined;
      improve.hyperActive = false;
      return {
        targetRemainingHp: 0,
        fainted: true,
        revertedFromMode: 'FUSION',
        revertedToName: team[activeIndex]?.name,
      };
    }
    return { targetRemainingHp: remHp, fainted: false };
  }

  const base = team[activeIndex];
  if (!base) {
    return { targetRemainingHp: 0, fainted: true };
  }
  base.hp = Math.max(0, base.hp - damage);
  return {
    targetRemainingHp: base.hp,
    fainted: base.hp <= 0,
  };
}

export function computePvpEffectiveness(
  moveType: PokemonType,
  defenderTypes: PokemonType[]
): { multiplier: number; label: string } {
  let mult = 1;
  const row = SHARED_TYPE_CHART[moveType];
  if (row) {
    for (const dt of defenderTypes) {
      if (row[dt] !== undefined) {
        mult *= row[dt]!;
      }
    }
  }
  if (mult >= 1.8) return { multiplier: mult, label: 'Sangat Efektif!' };
  if (mult <= 0.6) return { multiplier: mult, label: 'Kurang Efektif...' };
  return { multiplier: mult, label: '' };
}

export function computePvpDamage(
  attacker: PvpBattlePokemon,
  move: MoveDef,
  defender: PvpBattlePokemon
): { damage: number; effectivenessLabel: string } {
  const { multiplier, label } = computePvpEffectiveness(move.type, defender.types);
  const stab = attacker.types.includes(move.type) ? 1.2 : 1.0;
  const levelFactor = (2 * attacker.level) / 5 + 2;
  let raw =
    ((levelFactor * move.power * (attacker.atk / Math.max(10, defender.def))) / 50 + 2) *
    stab *
    multiplier;
  const defenderHyperForm = HYPER_FORMS[defender.speciesId as HyperFormId];
  if (defenderHyperForm) {
    raw *= defenderHyperForm.resistanceMultiplier;
  }
  const variance = 0.92 + Math.random() * 0.16;
  const damage = Math.max(2, Math.round(raw * variance));
  return { damage, effectivenessLabel: label };
}

export function computeEloDelta(
  winnerRating: number,
  loserRating: number
): { winnerGain: number; loserLoss: number } {
  const expectedWin = 1 / (1 + Math.pow(10, (loserRating - winnerRating) / 400));
  const k = 32;
  const winnerGain = Math.max(10, Math.min(50, Math.round(k * (1 - expectedWin))));
  const loserLoss = Math.max(8, Math.min(45, Math.round(k * (1 - expectedWin) * 0.85)));
  return { winnerGain, loserLoss };
}
