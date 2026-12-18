import React from 'react';
import { ArrowLeft, Play, Volume2, VolumeX } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import {
  POKEMON_SPECIES,
  STARTER_LEVEL,
  STARTER_SPECIES_IDS,
  StarterSpeciesId,
  TRAINER_CHARACTERS,
  computeRealPokemonStats,
  getPokemonCategoryColor,
  getPokemonCategoryLabel,
} from '../data/gameData';
import { TrainerCharacterId } from '../types/game';

interface StarterSelectScreenProps {
  playerName: string;
  selectedSlot: number;
  selectedCharacter: TrainerCharacterId;
  selectedStarter: StarterSpeciesId;
  muted: boolean;
  onToggleMute: () => void;
  onSelectStarter: (speciesId: StarterSpeciesId) => void;
  onBack: () => void;
  onConfirmStart: () => void;
}

export const StarterSelectScreen: React.FC<StarterSelectScreenProps> = ({
  playerName,
  selectedSlot,
  selectedCharacter,
  selectedStarter,
  muted,
  onToggleMute,
  onSelectStarter,
  onBack,
  onConfirmStart,
}) => {
  const activeStarterSpecies = POKEMON_SPECIES[selectedStarter] || POKEMON_SPECIES.pikachu;
  const activeStarterStats = computeRealPokemonStats(activeStarterSpecies.id, STARTER_LEVEL);

  return (
    <div className="w-full h-full flex flex-col justify-between p-4 sm:p-8 pointer-events-none">
      {/* Bar Atas: Kontrol Suara */}
      <div className="flex items-center justify-end pointer-events-auto">
        <button
          type="button"
          onClick={() => onToggleMute()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#F7F1E3]/95 border border-[#D9CCB4] text-[#4A3728] text-sm font-medium shadow-sm hover:bg-[#EFE6D2] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {muted ? (
            <VolumeX className="w-4 h-4 text-[#D94E41]" />
          ) : (
            <Volume2 className="w-4 h-4 text-[#2F855A]" />
          )}
          <span>{muted ? 'Suara Bisu' : 'Suara Aktif'}</span>
        </button>
      </div>

      {/* Kartu Pemilihan Pokémon Awal */}
      <div className="flex items-center justify-center my-auto pointer-events-auto">
        <div className="w-full max-w-4xl max-h-[86vh] overflow-y-auto parchment-scroll bg-[#F7F1E3]/96 border border-[#D9CCB4] rounded-2xl shadow-xl p-5 sm:p-7 space-y-4">
          {/* Header Menu Pilih Pokemon Awal */}
          <div className="border-b border-[#D9CCB4] pb-3">
            <div className="text-xs text-[#7A6652] tabular-nums">
              Langkah 3 dari 5 · {playerName.trim()} ({TRAINER_CHARACTERS[selectedCharacter].name}) · Slot {selectedSlot} · Lv.{STARTER_LEVEL}
            </div>
            <h2 className="font-display text-2xl font-extrabold text-[#4A3728] mt-0.5">
              Pilih Pokémon Awal
            </h2>
            <p className="text-xs text-[#7A6652] mt-0.5">
              Tentukan 1 dari 5 Pokémon yang akan menemanimu memulai petualangan.
            </p>
          </div>

          {/* Daftar Pilihan 5 Pokemon */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {STARTER_SPECIES_IDS.map((speciesId) => {
              const species = POKEMON_SPECIES[speciesId];
              const active = selectedStarter === speciesId;
              return (
                <button
                  key={speciesId}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onSelectStarter(speciesId);
                  }}
                  className={`flex flex-col items-center p-2.5 rounded-xl border text-center transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#FFFDF8] border-[#D94E41] ring-1 ring-[#D94E41] shadow-sm'
                      : 'bg-[#EFE6D2]/60 border-[#D9CCB4] hover:bg-[#EFE6D2]'
                  }`}
                >
                  <div className="w-12 h-12 rounded-lg bg-[#FFFDF8] border border-[#D9CCB4]/70 flex items-center justify-center overflow-hidden mb-1.5">
                    <img
                      src={species.spritePath}
                      alt={species.name}
                      referrerPolicy="no-referrer"
                      className="w-10 h-10 object-contain"
                    />
                  </div>
                  <div className="text-xs font-bold text-[#4A3728] leading-tight">
                    {species.name}
                  </div>
                  <div className="text-[16.5px] leading-snug text-[#7A6652] mt-0.5">
                    {species.types.join(' / ')} ·{' '}
                    <span
                      className="font-bold"
                      style={{ color: getPokemonCategoryColor(species.category) }}
                    >
                      {getPokemonCategoryLabel(species.category)}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Panel Detail Pokemon Terpilih */}
          <div className="rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] p-4 space-y-3">
            <div className="flex items-center gap-3.5">
              <div className="w-16 h-16 rounded-xl bg-[#EFE6D2]/70 border border-[#D9CCB4] flex items-center justify-center shrink-0 overflow-hidden">
                <img
                  src={activeStarterSpecies.spritePath}
                  alt={activeStarterSpecies.name}
                  referrerPolicy="no-referrer"
                  className="w-14 h-14 object-contain"
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-display text-lg font-bold text-[#4A3728] truncate">
                    {activeStarterSpecies.name}
                  </h3>
                  <span className="text-xs font-bold text-[#D94E41] tabular-nums shrink-0">
                    Lv.{STARTER_LEVEL}
                  </span>
                </div>
                <div className="text-xs font-medium text-[#7A6652] mt-0.5">
                  Tipe: {activeStarterSpecies.types.join(' · ')} ·{' '}
                  <span
                    className="font-bold"
                    style={{ color: getPokemonCategoryColor(activeStarterSpecies.category) }}
                  >
                    Kategori {getPokemonCategoryLabel(activeStarterSpecies.category)}
                  </span>
                </div>
                <p className="text-xs text-[#4A3728]/90 mt-1.5 leading-relaxed">
                  {activeStarterSpecies.description}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2 pt-2.5 border-t border-[#D9CCB4]/70 text-center">
              <div>
                <div className="text-[16.5px] leading-snug text-[#7A6652] font-medium">HP</div>
                <div className="text-sm font-bold text-[#2F855A] tabular-nums">
                  {activeStarterStats.maxHp}
                </div>
              </div>
              <div>
                <div className="text-[16.5px] leading-snug text-[#7A6652] font-medium">ATK</div>
                <div className="text-sm font-bold text-[#4A3728] tabular-nums">
                  {activeStarterStats.atk}
                </div>
              </div>
              <div>
                <div className="text-[16.5px] leading-snug text-[#7A6652] font-medium">DEF</div>
                <div className="text-sm font-bold text-[#4A3728] tabular-nums">
                  {activeStarterStats.def}
                </div>
              </div>
              <div>
                <div className="text-[16.5px] leading-snug text-[#7A6652] font-medium">SPD</div>
                <div className="text-sm font-bold text-[#4A3728] tabular-nums">
                  {activeStarterStats.spd}
                </div>
              </div>
            </div>
          </div>

          {/* Aksi Kembali & Lanjut */}
          <div className="flex items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onBack();
              }}
              className="inline-flex items-center justify-center gap-1.5 py-3 px-4 rounded-xl bg-[#EFE6D2] border border-[#D9CCB4] text-[#4A3728] text-sm font-semibold hover:bg-[#E5D8BC] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali</span>
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onConfirmStart();
              }}
              className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-6 rounded-xl bg-[#D94E41] text-white font-semibold text-sm shadow-sm hover:bg-[#C03E32] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Lanjut</span>
            </button>
          </div>
        </div>
      </div>

      {/* Baris Petunjuk Kontrol Ringkas */}
      <div className="flex justify-center">
        <div className="px-4 py-2 rounded-lg bg-[#F7F1E3]/90 border border-[#D9CCB4] text-xs text-[#4A3728] font-medium text-center max-w-[92vw]">
          Klik Peta untuk Berjalan · Sentuh Pokémon Liar untuk Bertarung
        </div>
      </div>
    </div>
  );
};
