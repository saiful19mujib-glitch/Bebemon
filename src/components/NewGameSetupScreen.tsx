import React from 'react';
import { ArrowLeft, ArrowRight, Volume2, VolumeX } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { SaveSlotSummary } from '../types/game';
import { validatePlayerName } from '../utils/saveManager';

interface NewGameSetupScreenProps {
  slots: SaveSlotSummary[];
  muted: boolean;
  playerName: string;
  selectedSlot: number;
  onChangePlayerName: (name: string) => void;
  onChangeSelectedSlot: (slotIndex: number) => void;
  onToggleMute: () => void;
  onBack: () => void;
  onProceedToStarter: () => void;
}

export const NewGameSetupScreen: React.FC<NewGameSetupScreenProps> = ({
  slots,
  muted,
  playerName,
  selectedSlot,
  onChangePlayerName,
  onChangeSelectedSlot,
  onToggleMute,
  onBack,
  onProceedToStarter,
}) => {
  const validation = validatePlayerName(playerName);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validation.valid) return;
    soundEngine.playClick();
    onProceedToStarter();
  };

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

      {/* Kartu Pengaturan Petualangan Baru */}
      <div className="flex items-center justify-center my-auto pointer-events-auto">
        <div className="w-full max-w-3xl max-h-[86vh] overflow-y-auto parchment-scroll bg-[#F7F1E3]/96 border border-[#D9CCB4] rounded-2xl shadow-xl p-5 sm:p-7 space-y-5">
          <div className="border-b border-[#D9CCB4] pb-3">
            <div className="text-xs text-[#7A6652]">Langkah 1 dari 4 · New Game</div>
            <h2 className="font-display text-2xl font-extrabold text-[#4A3728] mt-0.5">
              Nama Pelatih &amp; Slot Simpanan
            </h2>
            <p className="text-xs text-[#7A6652] mt-0.5">
              Ketik nama pelatih dan tentukan slot simpanan awal sebelum memilih karakter.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="player-name" className="text-sm font-semibold text-[#4A3728]">
                  Nama Player
                </label>
                <span className="text-xs text-[#7A6652] tabular-nums">
                  {playerName.length}/9 karakter
                </span>
              </div>
              <input
                id="player-name"
                type="text"
                maxLength={9}
                autoFocus
                value={playerName}
                onChange={(e) => onChangePlayerName(e.target.value)}
                placeholder="Contoh: Adi S"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#FFFDF8] border border-[#D9CCB4] text-[#4A3728] placeholder-[#7A6652]/60 text-sm focus:outline-none focus:ring-2 focus:ring-[#D94E41]/40 focus:border-[#D94E41]"
              />
              <div className="mt-1.5 flex items-center justify-between gap-2 text-xs">
                {playerName.length === 0 ? (
                  <span className="text-[#7A6652]">
                    3–9 karakter (huruf, angka, spasi). Dipakai untuk nama berkas simpanan.
                  </span>
                ) : validation.valid ? (
                  <span className="text-[#2F855A] font-medium">
                    Siap dipakai · Nama berkas: {playerName.trim()}.json
                  </span>
                ) : (
                  <span className="text-[#D94E41] font-medium">{validation.error}</span>
                )}
              </div>
            </div>

            <div>
              <span className="block text-sm font-semibold text-[#4A3728] mb-1.5">
                Pilih Slot Simpanan Awal
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {slots.map((s) => (
                  <button
                    key={s.slotIndex}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      onChangeSelectedSlot(s.slotIndex);
                    }}
                    className={`p-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                      selectedSlot === s.slotIndex
                        ? 'bg-[#FFFDF8] border-[#D94E41] ring-1 ring-[#D94E41]'
                        : 'bg-[#EFE6D2]/60 border-[#D9CCB4] hover:bg-[#EFE6D2]'
                    }`}
                  >
                    <div className="text-xs font-semibold text-[#4A3728] tabular-nums">
                      Slot {s.slotIndex}
                    </div>
                    <div className="text-xs text-[#7A6652] truncate mt-0.5">
                      {s.empty ? 'Kosong' : `${s.playerName} (Timpa)`}
                    </div>
                  </button>
                ))}
              </div>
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
                type="submit"
                disabled={!validation.valid}
                className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-6 rounded-xl bg-[#D94E41] text-white font-semibold text-sm shadow-sm hover:bg-[#C03E32] disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Lanjut Pilih Karakter</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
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
