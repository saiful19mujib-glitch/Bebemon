import { MoveDef, PokemonType, PvpBattlePokemon } from '../types/game';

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
