import { FUSION_FORMS, POKEMON_SPECIES } from '../data/gameData';
import { PokemonCategory, PokemonInstance } from '../types/game';

export const TRADE_ADMIN_FEES: Record<PokemonCategory, number> = {
  basic: 10000,
  median: 25000,
  strong: 50000,
};

export const TRADE_CATEGORY_LABELS: Record<PokemonCategory, string> = {
  basic: 'Basic',
  median: 'Median',
  strong: 'Strong',
};

export function getTradeAdminFee(category: PokemonCategory): number {
  return TRADE_ADMIN_FEES[category] ?? TRADE_ADMIN_FEES.basic;
}

export function isFusionSpeciesId(speciesId: string): boolean {
  return Boolean((FUSION_FORMS as Record<string, unknown>)[speciesId]);
}

export function getTradeCategoryForSpecies(speciesId: string): PokemonCategory | null {
  if (!speciesId || isFusionSpeciesId(speciesId)) return null;
  const sp = POKEMON_SPECIES[speciesId];
  if (!sp) return null;
  return sp.category;
}

export function isPokemonTradeEligible(
  pokemon: PokemonInstance | null | undefined
): boolean {
  if (!pokemon) return false;
  return getTradeCategoryForSpecies(pokemon.speciesId) !== null;
}
