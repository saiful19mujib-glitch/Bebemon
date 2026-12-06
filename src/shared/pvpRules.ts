import {
  BERRY_MAP,
  FUSION_FORMS,
  FUSION_MIN_LEVEL,
  LETS_JOIN_MIN_LEVEL,
  MEGA_MIN_LEVEL,
  POKEMON_SPECIES,
  canMegaEvolve,
  createPokemonInstance,
  getLetsJoinCandidates,
} from '../data/gameData';
import {
  FusionFormId,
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
    letsJoinActive: false,
  };
}

export function resetImproveOnSwitch(improve: RemoteSideImproveState): RemoteSideImproveState {
  return {
    ...improve,
    megaActive: false,
    megaForm: undefined,
    fusionPokemon: undefined,
    letsJoinActive: false,
    summonedAlly: undefined,
    letsJoinTurnsRemaining: undefined,
  };
}

export function getMegaDisplayInfo(
  speciesId: string,
  baseName: string,
  baseSpritePath: string,
  megaForm?: 'x' | 'y' | 'primal' | 'mega'
): { name: string; spritePath: string } {
  if (speciesId === 'mewtwo') {
    return megaForm === 'x'
      ? { name: 'Mega Mewtwo X', spritePath: '/assets/aistudio/mega_mewtwo_x_1bbe2d29.png' }
      : { name: 'Mega Mewtwo Y', spritePath: '/assets/aistudio/mega_mewtwo_y_152e53b1.png' };
  }
  if (speciesId === 'groudon') {
    return { name: 'Primal Groudon', spritePath: '/assets/aistudio/primal_groudan_6158dd74.png' };
  }
  if (speciesId === 'kyogre') {
    return { name: 'Primal Kyogre', spritePath: '/assets/aistudio/primal_kyogre_9f1b6e66.png' };
  }
  if (speciesId === 'rayquaza') {
    return { name: 'Mega Rayquaza', spritePath: '/assets/aistudio/mega_rayquaza_2cf3cf60.png' };
  }
  return { name: `Mega ${baseName}`, spritePath: baseSpritePath };
}

export function getEffectiveStagePokemon(
  team: PvpBattlePokemon[],
  activeIndex: number,
  improve?: RemoteSideImproveState
): {
  pokemon: PvpBattlePokemon | undefined;
  basePokemon: PvpBattlePokemon | undefined;
  mode: 'LETS_JOIN' | 'FUSION' | 'MEGA' | 'NORMAL';
} {
  const basePokemon = team[activeIndex] || team[0];
  if (improve?.letsJoinActive && improve.summonedAlly) {
    return { pokemon: improve.summonedAlly, basePokemon, mode: 'LETS_JOIN' };
  }
  if (improve?.fusionActive && improve.fusionPokemon) {
    return { pokemon: improve.fusionPokemon, basePokemon, mode: 'FUSION' };
  }
  if (improve?.megaActive && basePokemon) {
    const megaInfo = getMegaDisplayInfo(
      basePokemon.speciesId,
      basePokemon.name,
      basePokemon.spritePath,
      improve.megaForm
    );
    return {
      mode: 'MEGA',
      basePokemon,
      pokemon: {
        ...basePokemon,
        name: megaInfo.name,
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
      summonedLetsJoin: boolean;
    }
  | { ok: false; error: string } {
  const basePoke = team[activeIndex];
  if (!basePoke || basePoke.hp <= 0) {
    return { ok: false, error: 'Pokémon aktif sudah tumbang.' };
  }

  const { mode } = getEffectiveStagePokemon(team, activeIndex, improve);

  if (action.improveType === 'MEGA') {
    if (mode !== 'NORMAL' || improve.megaActive) {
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
      improveLabel: `${megaInfo.name} (+1.5× Kekuatan)`,
      summonedLetsJoin: false,
    };
  }

  if (action.improveType === 'FUSION') {
    if (improve.fusionActive || improve.letsJoinActive) {
      return { ok: false, error: 'Fusion sudah pernah digunakan atau sekutu sedang aktif.' };
    }
    const formId = action.fusionFormId as FusionFormId | undefined;
    const form = formId ? FUSION_FORMS[formId] : undefined;
    if (!form) {
      return { ok: false, error: 'Resep Fusion tidak valid.' };
    }
    const raw = action.fusionPokemon;
    const clampedLevel = Math.max(
      FUSION_MIN_LEVEL,
      Math.min(80, Math.round(Number(raw?.level) || FUSION_MIN_LEVEL))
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
          ? `Fusion ${form.name} (${names.join(' + ')})`
          : `Fusion ${form.name}`,
      summonedLetsJoin: false,
    };
  }

  if (action.improveType === 'LETS_JOIN') {
    if (improve.letsJoinActive || improve.fusionActive) {
      return { ok: false, error: "Let's Join hanya dapat dipanggil saat belum ada sekutu atau Fusion." };
    }
    if (basePoke.level < LETS_JOIN_MIN_LEVEL) {
      return {
        ok: false,
        error: `Let's Join membutuhkan Pokémon aktif minimal Lv.${LETS_JOIN_MIN_LEVEL}.`,
      };
    }
    const summonSpeciesId = String(action.summonSpeciesId || '');
    const candidates = getLetsJoinCandidates(basePoke.speciesId);
    const allySp = POKEMON_SPECIES[summonSpeciesId];
    if (!allySp || !candidates.includes(summonSpeciesId)) {
      return { ok: false, error: "Pilihan sekutu Let's Join tidak valid." };
    }
    const turnCount = Math.max(1, Math.min(3, Math.round(Number(action.turnCount) || 1)));
    const allyInst = createPokemonInstance(summonSpeciesId, 50);
    const summonedAlly: PvpBattlePokemon = {
      uid: allyInst.uid,
      speciesId: allySp.id,
      name: allySp.name,
      types: allySp.types,
      level: allyInst.level,
      hp: allyInst.hp,
      maxHp: allyInst.maxHp,
      atk: allyInst.atk,
      def: allyInst.def,
      spd: allyInst.spd,
      spritePath: allySp.spritePath,
      moves: allySp.moves,
      isDuoSummon: Boolean(allySp.isDuoSummon),
    };

    return {
      ok: true,
      nextImprove: {
        ...improve,
        megaActive: false,
        megaForm: undefined,
        letsJoinActive: true,
        summonedAlly,
        summonedFromName: basePoke.name,
        letsJoinTurnsRemaining: turnCount,
      },
      improveLabel: `Let's Join! ${allySp.name} Lv.50 (${turnCount} turn)`,
      summonedLetsJoin: true,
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
  if (!berry || berry.summonOnly || berry.healAmount <= 0) {
    return { ok: false, error: 'Berry penyembuh tidak valid.' };
  }

  let mutableTarget: PvpBattlePokemon | undefined;
  let displayName = '';

  if (improve.letsJoinActive && improve.summonedAlly) {
    mutableTarget = improve.summonedAlly;
    displayName = improve.summonedAlly.name;
  } else if (improve.fusionActive && improve.fusionPokemon) {
    mutableTarget = improve.fusionPokemon;
    displayName = improve.fusionPokemon.name;
  } else {
    mutableTarget = team[activeIndex];
    if (mutableTarget) {
      displayName = improve.megaActive
        ? getMegaDisplayInfo(
            mutableTarget.speciesId,
            mutableTarget.name,
            mutableTarget.spritePath,
            improve.megaForm
          ).name
        : mutableTarget.name;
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
  revertedFromMode?: 'FUSION' | 'LETS_JOIN';
  revertedToName?: string;
} {
  if (improve.letsJoinActive && improve.summonedAlly) {
    improve.summonedAlly.hp = Math.max(0, improve.summonedAlly.hp - damage);
    const remHp = improve.summonedAlly.hp;
    if (remHp <= 0) {
      improve.letsJoinActive = false;
      improve.summonedAlly = undefined;
      improve.letsJoinTurnsRemaining = undefined;
      return {
        targetRemainingHp: 0,
        fainted: true,
        revertedFromMode: 'LETS_JOIN',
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

export function tickLetsJoinAfterTurn(
  improve: RemoteSideImproveState,
  summonedThisTurn: boolean
): string | null {
  if (summonedThisTurn || !improve.letsJoinActive || !improve.summonedAlly) {
    return null;
  }
  const rem = (improve.letsJoinTurnsRemaining ?? 1) - 1;
  if (rem <= 0) {
    const allyName = improve.summonedAlly.name;
    improve.letsJoinActive = false;
    improve.summonedAlly = undefined;
    improve.letsJoinTurnsRemaining = undefined;
    return `${allyName} selesai bertugas!`;
  }
  improve.letsJoinTurnsRemaining = rem;
  return null;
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
  const raw =
    ((levelFactor * move.power * (attacker.atk / Math.max(10, defender.def))) / 50 + 2) *
    stab *
    multiplier;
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
