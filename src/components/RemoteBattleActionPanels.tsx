import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Check } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import {
  BERRIES,
  FUSION_FORM_LIST,
  FUSION_MIN_LEVEL,
  HYPER_FORM_LIST,
  HYPER_MIN_LEVEL,
  MAX_HYPER_LEVEL,
  MEGA_ELIGIBLE_SPECIES_COUNT,
  MEGA_MIN_LEVEL,
  POKEMON_LEVEL_STEP,
  POKEMON_SPECIES,
  canMegaEvolve,
  computeHyperFormStats,
  createFusionPokemonInstance,
  matchFusionRecipes,
  matchHyperRecipes,
} from '../data/gameData';
import {
  FusionFormId,
  GameStateData,
  HyperFormId,
  ImproveCardId,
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
    costs?: { cardId?: ImproveCardId }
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
  const [improveView, setImproveView] = useState<'OVERVIEW' | 'MEGA_CHOICE' | 'FUSION' | 'HYPER_CHOICE'>('OVERVIEW');
  const [selectedFusionUids, setSelectedFusionUids] = useState<string[]>([]);
  const [chosenFusionFormId, setChosenFusionFormId] = useState<FusionFormId | null>(null);
  const [selectedHyperUids, setSelectedHyperUids] = useState<string[]>([]);
  const [chosenHyperFormId, setChosenHyperFormId] = useState<HyperFormId | null>(null);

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

  const megaEligible = canMegaEvolve(baseActivePokemon.speciesId);
  const megaLevelOk = baseActivePokemon.level >= MEGA_MIN_LEVEL;
  const fusionEligibleCount = useMemo(
    () => ownedRoster.filter((item) => item.pokemon.level >= FUSION_MIN_LEVEL).length,
    [ownedRoster]
  );
  const megaCardUses = gameState.bag.cards?.mega_card || 0;
  const fusionCardUses = gameState.bag.cards?.fusion_card || 0;
  const hyperCardUses = gameState.bag.cards?.hyper_card || 0;
  const hyperBaseReady =
    Boolean(improve.megaActive) || Boolean(improve.fusionActive && improve.fusionPokemon);
  const hyperCanOpenMenu = !disabled && !improve.hyperActive && hyperCardUses >= 1;
  const hyperCanActivateLegacy =
    !disabled &&
    !improve.hyperActive &&
    hyperBaseReady &&
    hyperCardUses >= 1;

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
      !megaLevelOk ||
      megaCardUses < 1
    ) {
      return;
    }
    soundEngine.playImproveCharge(1);
    setImproveView('OVERVIEW');
    onActivateImprove(
      {
        kind: 'IMPROVE',
        improveType: 'MEGA',
        megaForm: form,
      },
      { cardId: 'mega_card' }
    );
  };

  const handleActivateFusion = () => {
    if (
      disabled ||
      improve.fusionActive ||
      improve.hyperActive ||
      fusionCardUses < 1 ||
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
    onActivateImprove(
      {
        kind: 'IMPROVE',
        improveType: 'FUSION',
        fusionFormId: activeFusionPreview.id,
        fusionPokemon,
        ingredientNames,
      },
      { cardId: 'fusion_card' }
    );
  };

  const handleToggleHyperUid = (uid: string) => {
    const entry = ownedRoster.find((item) => item.pokemon.uid === uid);
    if (!entry || entry.pokemon.level < HYPER_MIN_LEVEL) return;
    soundEngine.playClick();
    setSelectedHyperUids((prev) => {
      if (prev.includes(uid)) return prev.filter((id) => id !== uid);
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
      disabled ||
      improve.hyperActive ||
      hyperCardUses < 1 ||
      !activeHyperPreview ||
      selectedHyperPokemon.length < 2 ||
      selectedHyperPokemon.length > 3 ||
      !selectedHyperPokemon.every((p) => p.level >= HYPER_MIN_LEVEL)
    ) {
      return;
    }
    const ingredientNames = selectedHyperPokemon.map(
      (p) => POKEMON_SPECIES[p.speciesId]?.name || p.speciesId
    );
    soundEngine.playHyperBurst();
    setImproveView('OVERVIEW');
    onActivateImprove(
      {
        kind: 'IMPROVE',
        improveType: 'HYPER',
        hyperFormId: activeHyperPreview.form.id,
        ingredientNames,
      },
      { cardId: 'hyper_card' }
    );
  };

  const handleActivateHyper = () => {
    if (!hyperCanActivateLegacy) return;
    soundEngine.playHyperBurst();
    setImproveView('OVERVIEW');
    onActivateImprove(
      {
        kind: 'IMPROVE',
        improveType: 'HYPER',
      },
      { cardId: 'hyper_card' }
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
              fusionCardUses < 1 ||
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

  if (improveView === 'HYPER_CHOICE') {
    return (
      <div className="space-y-2.5 p-3 rounded-xl bg-[#FFFDF8] border border-[#0891B2]/50">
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
              Hyper Pokémon (Min. Lv.{HYPER_MIN_LEVEL} · 1× Hyper Card)
            </span>
          </div>
          <span className="text-xs font-semibold text-[#0891B2] tabular-nums">
            Terpilih: {selectedHyperUids.length}/3 · Siap: {hyperEligibleCount}
          </span>
        </div>

        {hyperBaseReady && (
          <div className="flex flex-wrap items-center justify-between gap-2 p-2 rounded-lg bg-[#ECFEFF] border border-[#67E8F9]">
            <span className="text-xs text-[#155E75] font-semibold">
              Upgrade Mega/Fusion aktif (+{POKEMON_LEVEL_STEP} Lv)
            </span>
            <button
              type="button"
              disabled={!hyperCanActivateLegacy}
              onClick={handleActivateHyper}
              className="px-3 py-1 rounded-lg bg-[#0891B2] text-white text-xs font-bold hover:bg-[#0E7490] disabled:opacity-45 cursor-pointer whitespace-nowrap"
            >
              Upgrade (1× Kartu)
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
          {HYPER_FORM_LIST.map((form) => {
            const stats = computeHyperFormStats(form.id);
            const isMatchedForm = activeHyperPreview?.form.id === form.id;
            return (
              <div
                key={form.id}
                className={`p-2 rounded-xl border ${
                  isMatchedForm ? 'bg-[#ECFEFF] border-[#0891B2]' : 'bg-[#F7F1E3] border-[#D9CCB4]'
                }`}
              >
                <div className="flex items-center gap-2 mb-1.5">
                  <img
                    src={form.spritePath}
                    alt={form.name}
                    referrerPolicy="no-referrer"
                    className="w-10 h-10 object-contain rounded-lg bg-[#FFFDF8] border border-[#D9CCB4] p-0.5 shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="font-display text-xs font-bold text-[#4A3728] truncate">
                      {form.name}
                    </div>
                    <div className="text-[11px] font-semibold text-[#0891B2] tabular-nums">
                      Lv.{MAX_HYPER_LEVEL} · {stats.total.toLocaleString('id-ID')}
                    </div>
                    <div className="text-[10px] text-[#7A6652]">Normal · Tahan 0.75×</div>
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
                    return (
                      <button
                        key={`${form.id}_r_${idx}`}
                        type="button"
                        disabled={!hasAll}
                        onClick={() => handleQuickFillHyperRecipe(recipe, form.id)}
                        className={`w-full px-2 py-1 rounded border text-[10px] font-semibold flex items-center justify-between gap-1 text-left ${
                          hasAll
                            ? 'bg-[#FFFDF8] border-[#0891B2]/60 text-[#0E7490] hover:bg-[#CFFAFE] cursor-pointer'
                            : 'bg-[#EFE6D2]/60 border-[#D9CCB4] text-[#7A6652] opacity-70 cursor-not-allowed'
                        }`}
                      >
                        <span className="truncate">
                          {recipe.map((id) => POKEMON_SPECIES[id]?.name || id).join(' + ')}
                        </span>
                        <span className="shrink-0">{hasAll ? 'Isi' : 'Kurang'}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 max-h-32 overflow-y-auto parchment-scroll pr-1">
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
                className={`flex items-center justify-between gap-1.5 p-1.5 rounded-lg border text-left ${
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

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-[#D9CCB4]">
          {activeHyperPreview ? (
            <div className="flex items-center gap-2 min-w-0">
              <img
                src={activeHyperPreview.form.spritePath}
                alt={activeHyperPreview.form.name}
                referrerPolicy="no-referrer"
                className="w-8 h-8 object-contain rounded-lg bg-[#F7F1E3] border border-[#0891B2] p-0.5 shrink-0"
              />
              <div className="min-w-0 text-xs">
                <div className="font-bold text-[#4A3728] truncate">
                  Hasil: {activeHyperPreview.form.name} Lv.{MAX_HYPER_LEVEL}
                </div>
                <div className="text-[11px] text-[#7A6652] truncate">
                  Normal · Tahan 0.75× · Bahan tetap aman
                </div>
              </div>
            </div>
          ) : (
            <div className="text-xs text-[#7A6652]">
              Klik resep siap atau pilih 2–3 Pokémon minimal Lv.{HYPER_MIN_LEVEL}.
            </div>
          )}
          <button
            type="button"
            disabled={
              disabled ||
              hyperCardUses < 1 ||
              !activeHyperPreview ||
              selectedHyperPokemon.length < 2 ||
              selectedHyperPokemon.length > 3 ||
              !selectedHyperPokemon.every((p) => p.level >= HYPER_MIN_LEVEL)
            }
            onClick={handleActivateHyperArceus}
            className="px-3.5 py-2 rounded-lg bg-[#0891B2] text-white text-xs font-bold hover:bg-[#0E7490] disabled:opacity-45 cursor-pointer whitespace-nowrap"
          >
            Aktifkan Hyper
          </button>
        </div>
      </div>
    );
  }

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
          !megaLevelOk ||
          megaCardUses < 1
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
                : megaEligible && megaLevelOk && stageMode === 'NORMAL' && megaCardUses >= 1
                ? 'bg-[#D97706]'
                : 'bg-[#7A6652]'
            }`}
          >
            {improve.megaActive
              ? `+${POKEMON_LEVEL_STEP} Lv · 1.5×`
              : megaCardUses < 1
              ? 'Butuh Mega Card'
              : !megaEligible
              ? `${MEGA_ELIGIBLE_SPECIES_COUNT} Spesies`
              : !megaLevelOk
              ? `Min. Lv.${MEGA_MIN_LEVEL}`
              : baseActivePokemon.speciesId === 'mewtwo'
              ? `Pilih X/Y (${megaCardUses}×)`
              : `Lv.${baseActivePokemon.level + POKEMON_LEVEL_STEP} (${megaCardUses}×)`}
          </span>
        </div>
        <div className="text-xs text-[#7A6652] mt-1 tabular-nums">
          {megaCardUses < 1
            ? 'Mega Card habis (0×). Beli di Poke Center & Mart (38.000 Koin · 10× pakai).'
            : !megaEligible
            ? `Khusus Mewtwo, Rayquaza, Groudon, Kyogre, Charizard, Blaziken, Metagross, Gallade, Gardevoir, Gengar, Starmie, Lucario, Scizor, Steelix, atau Alakazam (Sisa Mega Card: ${megaCardUses}×).`
            : !megaLevelOk
            ? `${baseName} butuh minimal Lv.${MEGA_MIN_LEVEL} (saat ini Lv.${baseActivePokemon.level}).`
            : `Naik ke Lv.${baseActivePokemon.level + POKEMON_LEVEL_STEP} (1.5×) pakai 1× Mega Card (Sisa: ${megaCardUses}×)!`}
        </div>
      </button>

      <button
        type="button"
        disabled={disabled || improve.fusionActive || improve.hyperActive || fusionCardUses < 1}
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
                : fusionCardUses >= 1 && fusionEligibleCount >= 2
                ? 'bg-[#7C3AED]'
                : 'bg-[#7A6652]'
            }`}
          >
            {improve.fusionActive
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
        className="p-3 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] hover:border-[#06B6D4] disabled:opacity-55 disabled:cursor-not-allowed text-left transition-colors cursor-pointer"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="font-display text-sm font-bold text-[#4A3728]">3. Hyper</span>
          <span
            className={`text-xs leading-tight font-bold px-2 py-0.5 rounded text-white whitespace-nowrap tabular-nums ${
              improve.hyperActive
                ? 'bg-[#0891B2]'
                : hyperCanOpenMenu
                ? 'bg-[#06B6D4]'
                : 'bg-[#7A6652]'
            }`}
          >
            {improve.hyperActive
              ? 'Hyper Aktif'
              : hyperCardUses < 1
              ? 'Butuh Hyper Card'
              : `Kartu: ${hyperCardUses}×`}
          </span>
        </div>
        <div className="text-xs text-[#7A6652] mt-1 tabular-nums">
          {improve.hyperActive
            ? 'Kekuatan Hyper sedang aktif!'
            : hyperCardUses < 1
            ? 'Hyper Card habis (0×). Beli di Poke Center & Mart (50.000 Koin · 10× pakai).'
            : `Arceus / Shadow / Shine (min. Lv.${HYPER_MIN_LEVEL}) atau upgrade Mega/Fusion (${hyperCardUses}×).`}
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
    (b) => b.healAmount > 0 && (gameState.bag.berries[b.id] || 0) > 0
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
