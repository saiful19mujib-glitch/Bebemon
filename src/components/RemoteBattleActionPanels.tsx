import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Check } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import {
  BERRIES,
  BERRY_MAP,
  FUSION_FORM_LIST,
  FUSION_MIN_LEVEL,
  LETS_JOIN_MIN_LEVEL,
  LETS_JOIN_REQUIRED_BERRY,
  MEGA_MIN_LEVEL,
  POKEMON_SPECIES,
  canMegaEvolve,
  createFusionPokemonInstance,
  getLetsJoinCandidates,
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
  stageMode: 'LETS_JOIN' | 'FUSION' | 'MEGA' | 'NORMAL';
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
  const [improveView, setImproveView] = useState<'OVERVIEW' | 'MEGA_CHOICE' | 'FUSION' | 'LETS_JOIN'>(
    'OVERVIEW'
  );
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
  const letsJoinLevelOk = baseActivePokemon.level >= LETS_JOIN_MIN_LEVEL;
  const fusionEligibleCount = useMemo(
    () => ownedRoster.filter((item) => item.pokemon.level >= FUSION_MIN_LEVEL).length,
    [ownedRoster]
  );
  const letsJoinCandidates = useMemo(
    () => getLetsJoinCandidates(baseActivePokemon.speciesId),
    [baseActivePokemon.speciesId]
  );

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
    if (disabled || improve.megaActive || stageMode !== 'NORMAL' || !megaEligible || !megaLevelOk) {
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
      improve.letsJoinActive ||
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

  const handleSummonLetsJoin = (
    targetSpeciesId: string,
    turnCount: number,
    berryCost: number,
    reqBerryId: string
  ) => {
    const ownedSpecific = gameState.bag.berries[reqBerryId] || 0;
    if (
      disabled ||
      improve.letsJoinActive ||
      improve.fusionActive ||
      !letsJoinLevelOk ||
      ownedSpecific < berryCost
    ) {
      return;
    }
    soundEngine.playImproveCharge(1);
    setImproveView('OVERVIEW');
    onActivateImprove(
      {
        kind: 'IMPROVE',
        improveType: 'LETS_JOIN',
        summonSpeciesId: targetSpeciesId,
        turnCount,
      },
      { berryId: reqBerryId, count: berryCost }
    );
  };

  if (improveView === 'MEGA_CHOICE') {
    return (
      <div className="space-y-3 p-3 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4]">
        <div className="flex items-center justify-between gap-2">
          <h4 className="font-display text-sm font-bold text-[#4A3728]">
            Pilih Bentuk Mega Mewtwo (Lv.{baseActivePokemon.level})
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
                Kekuatan fisik &amp; ketangguhan (Lv.{baseActivePokemon.level}).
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
                Energi psikis tertinggi &amp; kecepatan (Lv.{baseActivePokemon.level}).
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

  if (improveView === 'LETS_JOIN') {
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
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#EFE6D2] text-xs font-semibold text-[#4A3728] hover:bg-[#E5D8BC] cursor-pointer whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali</span>
            </button>
            <span className="font-display text-sm font-bold text-[#4A3728]">
              Let&apos;s Join ! · Panggil Pokémon Lv. 50 ({baseName})
            </span>
          </div>
          <span className="text-xs text-[#7A6652]">Biaya 4/7/10× Max Berry spesifik</span>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 px-2.5 py-1.5 rounded-lg bg-[#EFE6D2]/65 border border-[#D9CCB4] text-xs text-[#4A3728] tabular-nums">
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

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 max-h-44 overflow-y-auto parchment-scroll pr-1">
          {letsJoinCandidates.map((candId) => {
            const candSp = POKEMON_SPECIES[candId];
            if (!candSp) return null;
            const reqBerryId = LETS_JOIN_REQUIRED_BERRY[candId] || 'cyanmax';
            const reqBerry = BERRY_MAP[reqBerryId];
            const ownedSpecific = gameState.bag.berries[reqBerryId] || 0;
            const can1 = !disabled && ownedSpecific >= 4;
            const can2 = !disabled && ownedSpecific >= 7;
            const can3 = !disabled && ownedSpecific >= 10;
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
                    className={`px-1 py-1 rounded text-[10px] font-semibold text-center whitespace-nowrap transition-colors ${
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
                    className={`px-1 py-1 rounded text-[10px] font-semibold text-center whitespace-nowrap transition-colors ${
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
                    className={`px-1 py-1 rounded text-[10px] font-semibold text-center whitespace-nowrap transition-colors ${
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
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
      <button
        type="button"
        disabled={
          disabled ||
          improve.megaActive ||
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
                : megaEligible && megaLevelOk
                ? 'bg-[#D97706]'
                : 'bg-[#7A6652]'
            }`}
          >
            {improve.megaActive
              ? 'Aktif 1.5×'
              : !megaEligible
              ? '4 Legenda'
              : !megaLevelOk
              ? `Min. Lv.${MEGA_MIN_LEVEL}`
              : baseActivePokemon.speciesId === 'mewtwo'
              ? 'Pilih X/Y'
              : 'Siap Mega'}
          </span>
        </div>
        <div className="text-xs text-[#7A6652] mt-1">
          {!megaEligible
            ? `Khusus Mewtwo, Rayquaza, Groudon, atau Kyogre (Min. Lv.${MEGA_MIN_LEVEL}).`
            : !megaLevelOk
            ? `${baseName} butuh minimal Lv.${MEGA_MIN_LEVEL} (saat ini Lv.${baseActivePokemon.level}).`
            : baseActivePokemon.speciesId === 'mewtwo'
            ? `Ubah Mewtwo (Lv.${baseActivePokemon.level}) ke Mega Mewtwo X atau Y (1.5× kekuatan)!`
            : `Ubah ${baseName} ke Mega/Primal (Lv.${baseActivePokemon.level}) dengan kekuatan 1.5×!`}
        </div>
      </button>

      <button
        type="button"
        disabled={disabled || improve.fusionActive || improve.letsJoinActive}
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
            {improve.fusionActive ? 'Aktif' : `Min. Lv.${FUSION_MIN_LEVEL}`}
          </span>
        </div>
        <div className="text-xs text-[#7A6652] mt-1">
          Gabung 2–5 Pokémon (min. Lv.{FUSION_MIN_LEVEL}) sementara laga: Pikamew, Pikamewth, Blachasaur, dll.
        </div>
      </button>

      <button
        type="button"
        disabled={
          disabled ||
          improve.letsJoinActive ||
          improve.fusionActive ||
          !letsJoinLevelOk
        }
        onClick={() => {
          soundEngine.playClick();
          setImproveView('LETS_JOIN');
        }}
        className="p-3 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] hover:border-[#2F855A] disabled:opacity-55 disabled:cursor-not-allowed text-left transition-colors cursor-pointer"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="font-display text-sm font-bold text-[#4A3728]">3. Let&apos;s Join !</span>
          <span
            className={`text-xs leading-tight font-bold px-2 py-0.5 rounded text-white whitespace-nowrap tabular-nums ${
              improve.letsJoinActive
                ? 'bg-[#2F855A]'
                : letsJoinLevelOk
                ? 'bg-[#D94E41]'
                : 'bg-[#7A6652]'
            }`}
          >
            {improve.letsJoinActive
              ? 'Aktif'
              : letsJoinLevelOk
              ? 'Panggil Lv.50'
              : `Min. Lv.${LETS_JOIN_MIN_LEVEL}`}
          </span>
        </div>
        <div className="text-xs text-[#7A6652] mt-1">
          {letsJoinLevelOk
            ? 'Panggil sekutu Lv. 50 (4/7/10× Max Berry spesifik) termasuk Double Pikachu & Double Meowth!'
            : `Butuh ${baseName} minimal Lv.${LETS_JOIN_MIN_LEVEL} (saat ini Lv.${baseActivePokemon.level}) + Max Berry.`}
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
