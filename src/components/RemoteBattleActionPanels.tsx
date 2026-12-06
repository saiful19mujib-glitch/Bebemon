import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Check } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import {
  BERRIES,
  BERRY_MAP,
  FUSION_FORM_LIST,
  FUSION_MIN_LEVEL,
  HYPER_BERRY_COST,
  HYPER_BERRY_ID,
  MEGA_MIN_LEVEL,
  POKEMON_LEVEL_STEP,
  POKEMON_SPECIES,
  canMegaEvolve,
  createFusionPokemonInstance,
  matchFusionRecipes,
} from '../data/gameData';
import {
  FusionFormId,
  GameStateData,
  PvpBattleActionPayload,
  PvpBattlePokemon,
  RemoteSideImproveState,
} from '../types/game';

interface RemoteImprovePanelProps {
  baseActivePokemon: PvpBattlePokemon;
  stageMode: 'HYPER' | 'FUSION' | 'MEGA' | 'NORMAL';
  improve: RemoteSideImproveState;
  gameState: GameStateData;
  disabled?: boolean;
  onActivateImprove: (
    payload: Extract<PvpBattleActionPayload, { kind: 'IMPROVE' }>,
    berryCost?: { berryId: string; count: number }
  ) => void;
}

export const RemoteImprovePanel: React.FC<RemoteImprovePanelProps> = ({
  baseActivePokemon,
  stageMode,
  improve,
  gameState,
  disabled = false,
  onActivateImprove,
}) => {
  const [improveView, setImproveView] = useState<'OVERVIEW' | 'MEGA_CHOICE' | 'FUSION'>('OVERVIEW');
  const [selectedFusionUids, setSelectedFusionUids] = useState<string[]>([]);
  const [chosenFusionFormId, setChosenFusionFormId] = useState<FusionFormId | null>(null);

  useEffect(() => {
    setImproveView('OVERVIEW');
  }, [baseActivePokemon.uid, stageMode]);

  const baseSp = POKEMON_SPECIES[baseActivePokemon.speciesId];
  const baseName = baseSp?.name || baseActivePokemon.name;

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

  const megaEligible = canMegaEvolve(baseActivePokemon.speciesId);
  const megaLevelOk = baseActivePokemon.level >= MEGA_MIN_LEVEL;
  const fusionEligibleCount = useMemo(
    () => ownedRoster.filter((item) => item.pokemon.level >= FUSION_MIN_LEVEL).length,
    [ownedRoster]
  );
  const cyanmaxCount = gameState.bag.berries[HYPER_BERRY_ID] || 0;
  const hyperBaseReady =
    Boolean(improve.megaActive) || Boolean(improve.fusionActive && improve.fusionPokemon);
  const hyperCanActivate =
    !disabled && !improve.hyperActive && hyperBaseReady && cyanmaxCount >= HYPER_BERRY_COST;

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

  const handleActivateMega = (form: 'x' | 'y' | 'primal' | 'mega') => {
    if (
      disabled ||
      improve.megaActive ||
      improve.hyperActive ||
      stageMode !== 'NORMAL' ||
      !megaEligible ||
      !megaLevelOk
    ) {
      return;
    }
    soundEngine.playImproveCharge(1);
    setImproveView('OVERVIEW');
    onActivateImprove({
      kind: 'IMPROVE',
      improveType: 'MEGA',
      megaForm: form,
    });
  };

  const handleActivateFusion = () => {
    if (
      disabled ||
      improve.fusionActive ||
      improve.hyperActive ||
      !activeFusionPreview ||
      selectedFusionPokemon.length < 2 ||
      selectedFusionPokemon.length > 5 ||
      !selectedFusionPokemon.every((p) => p.level >= FUSION_MIN_LEVEL)
    ) {
      return;
    }
    const fused = createFusionPokemonInstance(activeFusionPreview, selectedFusionPokemon);
    const ingredientNames = selectedFusionPokemon.map(
      (p) => POKEMON_SPECIES[p.speciesId]?.name || p.speciesId
    );
    const fusionPokemon: PvpBattlePokemon = {
      uid: fused.uid,
      speciesId: activeFusionPreview.id,
      name: activeFusionPreview.name,
      types: activeFusionPreview.types,
      level: fused.level,
      hp: fused.maxHp,
      maxHp: fused.maxHp,
      atk: fused.atk,
      def: fused.def,
      spd: fused.spd,
      spritePath: activeFusionPreview.spritePath,
      moves: activeFusionPreview.moves,
      isFusion: true,
    };

    soundEngine.playImproveCharge(1);
    setImproveView('OVERVIEW');
    onActivateImprove({
      kind: 'IMPROVE',
      improveType: 'FUSION',
      fusionFormId: activeFusionPreview.id,
      fusionPokemon,
      ingredientNames,
    });
  };

  const handleActivateHyper = () => {
    if (!hyperCanActivate) return;
    soundEngine.playHyperBurst();
    setImproveView('OVERVIEW');
    onActivateImprove(
      {
        kind: 'IMPROVE',
        improveType: 'HYPER',
      },
      { berryId: HYPER_BERRY_ID, count: HYPER_BERRY_COST }
    );
  };

  if (improveView === 'MEGA_CHOICE') {
    return (
      <div className="space-y-3 p-3 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4]">
        <div className="flex items-center justify-between gap-2">
          <h4 className="font-display text-sm font-bold text-[#4A3728]">
            Pilih Bentuk Mega Mewtwo (Lv.{baseActivePokemon.level} → Lv.{baseActivePokemon.level + POKEMON_LEVEL_STEP})
          </h4>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setImproveView('OVERVIEW');
            }}
            className="px-3 py-1 rounded-lg bg-[#EFE6D2] text-xs font-medium text-[#4A3728] hover:bg-[#D9CCB4] cursor-pointer whitespace-nowrap"
          >
            Kembali
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            disabled={disabled}
            onClick={() => handleActivateMega('x')}
            className="p-3.5 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] hover:border-[#D97706] disabled:opacity-45 text-left flex items-center gap-3 transition-colors cursor-pointer"
          >
            <img
              src="/assets/aistudio/mega_mewtwo_x_1bbe2d29.png"
              alt="Mega Mewtwo X"
              referrerPolicy="no-referrer"
              className="w-14 h-14 object-contain shrink-0"
            />
            <div>
              <div className="font-display text-sm font-bold text-[#4A3728]">Mega Mewtwo X</div>
              <div className="text-xs text-[#7A6652] mt-0.5 tabular-nums">
                Kekuatan fisik &amp; ketangguhan (Lv.{baseActivePokemon.level + POKEMON_LEVEL_STEP}).
              </div>
            </div>
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={() => handleActivateMega('y')}
            className="p-3.5 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] hover:border-[#D97706] disabled:opacity-45 text-left flex items-center gap-3 transition-colors cursor-pointer"
          >
            <img
              src="/assets/aistudio/mega_mewtwo_y_152e53b1.png"
              alt="Mega Mewtwo Y"
              referrerPolicy="no-referrer"
              className="w-14 h-14 object-contain shrink-0"
            />
            <div>
              <div className="font-display text-sm font-bold text-[#4A3728]">Mega Mewtwo Y</div>
              <div className="text-xs text-[#7A6652] mt-0.5 tabular-nums">
                Energi psikis tertinggi &amp; kecepatan (Lv.{baseActivePokemon.level + POKEMON_LEVEL_STEP}).
              </div>
            </div>
          </button>
        </div>
      </div>
    );
  }

  if (improveView === 'FUSION') {
    return (
      <div className="space-y-2.5 p-3 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setImproveView('OVERVIEW');
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#EFE6D2] text-xs font-semibold text-[#4A3728] hover:bg-[#E5D8BC] cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali</span>
            </button>
            <span className="font-display text-sm font-bold text-[#4A3728]">
              Fusion (2–5 Pokémon · Min. Lv.{FUSION_MIN_LEVEL})
            </span>
          </div>
          <span className="text-xs font-semibold text-[#7C3AED] tabular-nums">
            Terpilih: {selectedFusionUids.length}/5 (Min. 2)
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
          {FUSION_FORM_LIST.map((form) => {
            const hasAllIngredients = form.requiredSpeciesIds.every((reqId) =>
              ownedRoster.some(
                (item) =>
                  item.pokemon.speciesId === reqId && item.pokemon.level >= FUSION_MIN_LEVEL
              )
            );
            const isMatched = activeFusionPreview?.id === form.id;
            return (
              <button
                key={form.id}
                type="button"
                disabled={!hasAllIngredients}
                onClick={() => handleQuickFillRecipe(form.requiredSpeciesIds, form.id)}
                className={`p-2 rounded-lg border text-left transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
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
                    <div className="text-xs font-bold text-[#4A3728] truncate">{form.name}</div>
                    <div className="text-[11px] leading-tight text-[#7A6652] truncate">
                      {form.requiredSpeciesIds
                        .map((id) => POKEMON_SPECIES[id]?.name || id)
                        .join(' + ')}
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 max-h-36 overflow-y-auto parchment-scroll pr-1">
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
                      Lv.{pokemon.level} · {levelOk ? source : `Min. Lv.${FUSION_MIN_LEVEL}`}
                    </div>
                  </div>
                </div>
                {selected && <Check className="w-3.5 h-3.5 text-[#7C3AED] shrink-0" />}
              </button>
            );
          })}
        </div>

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
                <div className="text-[11px] text-[#7A6652] truncate">
                  {matchedFusionForms.length > 1
                    ? 'Pilih hasil lain di resep atas · Sementara laga ini'
                    : 'Gabungan sementara selama laga berlangsung'}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-xs text-[#7A6652]">
              Pilih 2–5 Pokémon minimal Lv.{FUSION_MIN_LEVEL} sesuai resep di atas.
            </div>
          )}

          <button
            type="button"
            disabled={
              disabled ||
              !activeFusionPreview ||
              selectedFusionPokemon.length < 2 ||
              selectedFusionPokemon.length > 5 ||
              !selectedFusionPokemon.every((p) => p.level >= FUSION_MIN_LEVEL)
            }
            onClick={handleActivateFusion}
            className="px-3.5 py-2 rounded-lg bg-[#7C3AED] text-white text-xs font-bold hover:bg-[#6D28D9] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
          >
            Gabungkan Sekarang
          </button>
        </div>
      </div>
    );
  }

  const cyanmaxBerry = BERRY_MAP[HYPER_BERRY_ID];
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
      <button
        type="button"
        disabled={
          disabled ||
          improve.megaActive ||
          improve.hyperActive ||
          stageMode !== 'NORMAL' ||
          !megaEligible ||
          !megaLevelOk
        }
        onClick={() => {
          soundEngine.playClick();
          if (baseActivePokemon.speciesId === 'mewtwo') {
            setImproveView('MEGA_CHOICE');
          } else {
            const form =
              baseActivePokemon.speciesId === 'groudon' || baseActivePokemon.speciesId === 'kyogre'
                ? 'primal'
                : 'mega';
            handleActivateMega(form);
          }
        }}
        className="p-3 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] hover:border-[#D97706] disabled:opacity-55 disabled:cursor-not-allowed text-left transition-colors cursor-pointer"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="font-display text-sm font-bold text-[#4A3728]">1. Mega Evolution</span>
          <span
            className={`text-xs leading-tight font-bold px-2 py-0.5 rounded text-white whitespace-nowrap tabular-nums ${
              improve.megaActive
                ? 'bg-[#2F855A]'
                : megaEligible && megaLevelOk && stageMode === 'NORMAL'
                ? 'bg-[#D97706]'
                : 'bg-[#7A6652]'
            }`}
          >
            {improve.megaActive
              ? `+${POKEMON_LEVEL_STEP} Lv · 1.5×`
              : !megaEligible
              ? '4 Legenda'
              : !megaLevelOk
              ? `Min. Lv.${MEGA_MIN_LEVEL}`
              : baseActivePokemon.speciesId === 'mewtwo'
              ? 'Pilih X/Y'
              : `Lv.${baseActivePokemon.level + POKEMON_LEVEL_STEP}`}
          </span>
        </div>
        <div className="text-xs text-[#7A6652] mt-1">
          {!megaEligible
            ? `Khusus Mewtwo, Rayquaza, Groudon, atau Kyogre (Min. Lv.${MEGA_MIN_LEVEL}).`
            : !megaLevelOk
            ? `${baseName} butuh minimal Lv.${MEGA_MIN_LEVEL} (saat ini Lv.${baseActivePokemon.level}).`
            : `Naik 1 tingkat ke Lv.${baseActivePokemon.level + POKEMON_LEVEL_STEP} dengan kekuatan 1.5×!`}
        </div>
      </button>

      <button
        type="button"
        disabled={disabled || improve.fusionActive || improve.hyperActive}
        onClick={() => {
          soundEngine.playClick();
          setImproveView('FUSION');
        }}
        className="p-3 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] hover:border-[#7C3AED] disabled:opacity-55 disabled:cursor-not-allowed text-left transition-colors cursor-pointer"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="font-display text-sm font-bold text-[#4A3728]">2. Fusion</span>
          <span
            className={`text-xs leading-tight font-bold px-2 py-0.5 rounded text-white whitespace-nowrap tabular-nums ${
              improve.fusionActive
                ? 'bg-[#2F855A]'
                : fusionEligibleCount >= 2
                ? 'bg-[#7C3AED]'
                : 'bg-[#7A6652]'
            }`}
          >
            {improve.fusionActive ? `+${POKEMON_LEVEL_STEP} Lv Aktif` : `Min. Lv.${FUSION_MIN_LEVEL}`}
          </span>
        </div>
        <div className="text-xs text-[#7A6652] mt-1">
          Gabung 2–5 Pokémon (min. Lv.{FUSION_MIN_LEVEL}) ke level +5 di atas bahan (mis. Lv.80 → Lv.85).
        </div>
      </button>

      <button
        type="button"
        disabled={!hyperCanActivate}
        onClick={handleActivateHyper}
        className="p-3 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] hover:border-[#06B6D4] disabled:opacity-55 disabled:cursor-not-allowed text-left transition-colors cursor-pointer"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="font-display text-sm font-bold text-[#4A3728]">3. Hyper</span>
          <span
            className={`text-xs leading-tight font-bold px-2 py-0.5 rounded text-white whitespace-nowrap tabular-nums ${
              improve.hyperActive
                ? 'bg-[#0891B2]'
                : hyperCanActivate
                ? 'bg-[#06B6D4]'
                : 'bg-[#7A6652]'
            }`}
          >
            {improve.hyperActive
              ? 'Hyper Aktif'
              : `${cyanmaxBerry?.name || 'Cyanmax'}: ${cyanmaxCount}×`}
          </span>
        </div>
        <div className="text-xs text-[#7A6652] mt-1">
          {improve.hyperActive
            ? 'Kekuatan gabungan Fusion & Mega sedang menyala!'
            : !hyperBaseReady
            ? `Aktifkan Mega atau Fusion dulu, lalu gabungkan dengan ${HYPER_BERRY_COST}× Cyanmax Berry.`
            : cyanmaxCount < HYPER_BERRY_COST
            ? `Butuh ${HYPER_BERRY_COST}× Cyanmax Berry di Tas (stok ${cyanmaxCount}×).`
            : `Gabungkan kekuatan Fusion + Mega memakai ${HYPER_BERRY_COST}× Cyanmax Berry (+5 Lv & bonus daya)!`}
        </div>
      </button>
    </div>
  );
};

interface RemoteBerryBagPanelProps {
  stageActivePokemon: PvpBattlePokemon;
  gameState: GameStateData;
  disabled?: boolean;
  onUseBerry: (berryId: string) => void;
}

export const RemoteBerryBagPanel: React.FC<RemoteBerryBagPanelProps> = ({
  stageActivePokemon,
  gameState,
  disabled = false,
  onUseBerry,
}) => {
  const healableBerries = BERRIES.filter(
    (b) => !b.summonOnly && b.healAmount > 0 && (gameState.bag.berries[b.id] || 0) > 0
  );
  const hpFull = stageActivePokemon.hp >= stageActivePokemon.maxHp;

  return (
    <div className="space-y-2 p-3 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold text-[#4A3728]">
          Tas Item · Gunakan Berry Penyembuh (1 Giliran)
        </span>
        <span className="text-xs font-semibold text-[#7A6652] tabular-nums">
          HP {stageActivePokemon.name}: {stageActivePokemon.hp}/{stageActivePokemon.maxHp}
        </span>
      </div>

      {hpFull && (
        <div className="text-xs text-[#D97706] font-medium">
          HP {stageActivePokemon.name} sudah penuh dan tidak perlu dipulihkan.
        </div>
      )}

      {healableBerries.length === 0 ? (
        <div className="text-xs text-[#7A6652] py-2">
          Tidak ada Berry penyembuh tersedia di Tas.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 max-h-48 overflow-y-auto parchment-scroll pr-1">
          {healableBerries.map((b) => (
            <button
              key={b.id}
              type="button"
              disabled={disabled || hpFull}
              onClick={() => {
                soundEngine.playHeal();
                onUseBerry(b.id);
              }}
              className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#F7F1E3] border border-[#D9CCB4] hover:border-[#2F855A] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer text-left transition-colors"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="w-3 h-3 rounded-full shrink-0 border border-[#4A3728]/30"
                  style={{ backgroundColor: b.color }}
                />
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#4A3728] truncate">{b.name}</div>
                  <div className="text-[11px] text-[#2F855A] font-semibold tabular-nums">
                    +{b.healAmount} HP
                  </div>
                </div>
              </div>
              <span className="text-xs font-bold text-[#4A3728] tabular-nums shrink-0">
                {gameState.bag.berries[b.id]}×
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
