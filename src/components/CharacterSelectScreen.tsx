import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Volume2, VolumeX } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { TRAINER_CHARACTER_LIST, TRAINER_CHARACTERS } from '../data/gameData';
import { TrainerCharacterId } from '../types/game';
import { getCachedTrainerSprites, loadTrainerDirectionalSprites } from '../utils/imageCache';

interface CharacterSelectScreenProps {
  playerName: string;
  selectedSlot: number;
  selectedCharacter: TrainerCharacterId;
  muted: boolean;
  onToggleMute: () => void;
  onSelectCharacter: (characterId: TrainerCharacterId) => void;
  onBack: () => void;
  onProceedToStarter: () => void;
}

const CharacterPreviewPortrait: React.FC<{
  characterId: TrainerCharacterId;
  alt: string;
  fallbackSrc: string;
  active: boolean;
}> = ({ characterId, alt, fallbackSrc, active }) => {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const [hasCanvas, setHasCanvas] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const renderSprite = () => {
      const sprites = getCachedTrainerSprites(characterId);
      const down = sprites?.down;
      const canvas = canvasRef.current;
      if (!down || down.width <= 0 || down.height <= 0 || !canvas) return false;
      const targetH = 128;
      const targetW = Math.max(48, Math.round((down.width / down.height) * targetH));
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) return false;
      ctx.clearRect(0, 0, targetW, targetH);
      ctx.drawImage(down, 0, 0, targetW, targetH);
      setHasCanvas(true);
      return true;
    };

    if (!renderSprite()) {
      void loadTrainerDirectionalSprites(characterId).then(() => {
        if (!cancelled) {
          renderSprite();
        }
      });
    }
    return () => {
      cancelled = true;
    };
  }, [characterId]);

  return (
    <div className="w-full h-36 rounded-xl bg-[#EFE6D2]/55 border border-[#D9CCB4]/80 flex items-center justify-center overflow-hidden relative">
      <canvas
        ref={canvasRef}
        className={`h-32 w-auto object-contain transition-transform duration-200 ${
          active ? 'scale-105' : ''
        } ${hasCanvas ? 'block' : 'hidden'}`}
      />
      {!hasCanvas && (
        <img
          src={fallbackSrc}
          alt={alt}
          referrerPolicy="no-referrer"
          className={`h-32 w-auto object-contain transition-transform duration-200 ${
            active ? 'scale-105' : ''
          }`}
        />
      )}
    </div>
  );
};

export const CharacterSelectScreen: React.FC<CharacterSelectScreenProps> = ({
  playerName,
  selectedSlot,
  selectedCharacter,
  muted,
  onToggleMute,
  onSelectCharacter,
  onBack,
  onProceedToStarter,
}) => {
  const activeDef = TRAINER_CHARACTERS[selectedCharacter];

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

      {/* Kartu Pemilihan Karakter Pelatih */}
      <div className="flex items-center justify-center my-auto pointer-events-auto">
        <div className="w-full max-w-4xl max-h-[86vh] overflow-y-auto parchment-scroll bg-[#F7F1E3]/96 border border-[#D9CCB4] rounded-2xl shadow-xl p-5 sm:p-7 space-y-5">
          <div className="border-b border-[#D9CCB4] pb-3">
            <div className="text-xs text-[#7A6652] tabular-nums">
              Langkah 2 dari 4 · {playerName.trim()} · Slot {selectedSlot}
            </div>
            <h2 className="font-display text-2xl font-extrabold text-[#4A3728] mt-0.5">
              Pilih Karakter Pelatih
            </h2>
            <p className="text-xs text-[#7A6652] mt-0.5">
              Pilih 1 dari 3 karakter utama (Ash, Misty, atau Brock) untuk menjelajahi dunia.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {TRAINER_CHARACTER_LIST.map((char) => {
              const active = selectedCharacter === char.id;
              return (
                <button
                  key={char.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onSelectCharacter(char.id);
                  }}
                  className={`flex flex-col items-stretch p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#FFFDF8] border-[#D94E41] ring-1 ring-[#D94E41] shadow-sm'
                      : 'bg-[#EFE6D2]/60 border-[#D9CCB4] hover:bg-[#EFE6D2]'
                  }`}
                >
                  <CharacterPreviewPortrait
                    characterId={char.id}
                    alt={char.name}
                    fallbackSrc={char.frontPath}
                    active={active}
                  />
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <div>
                      <div className="font-display text-base font-extrabold text-[#4A3728] leading-tight">
                        {char.name}
                      </div>
                      <div className="text-xs font-medium text-[#7A6652] mt-0.5">
                        {char.role}
                      </div>
                    </div>
                    {active && (
                      <span className="w-6 h-6 rounded-full bg-[#D94E41] text-white flex items-center justify-center shrink-0">
                        <Check className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#4A3728]/85 mt-2 leading-relaxed">
                    {char.description}
                  </p>
                </button>
              );
            })}
          </div>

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
                onProceedToStarter();
              }}
              className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-6 rounded-xl bg-[#D94E41] text-white font-semibold text-sm shadow-sm hover:bg-[#C03E32] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Lanjut Pilih Pokémon ({activeDef.name})</span>
              <ArrowRight className="w-4 h-4" />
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
