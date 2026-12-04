import React, { useRef, useState } from 'react';
import { User } from 'firebase/auth';
import {
  ArrowLeft,
  Cloud,
  FolderOpen,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import {
  CloudSaveSummary,
  GameStateData,
  SaveSlotSummary,
} from '../types/game';
import { AREA_LABELS, parseUploadedSaveFile } from '../utils/saveManager';

interface LoadGameSelectScreenProps {
  slots: SaveSlotSummary[];
  muted: boolean;
  authUser: User | null;
  cloudSaves: CloudSaveSummary[];
  cloudBusy: boolean;
  onToggleMute: () => void;
  onBack: () => void;
  onLoadSlot: (slotIndex: number) => void;
  onLoadCloudSlot: (slotIndex: number) => void;
  onLoadUploadedSave: (data: GameStateData) => void;
}

export const LoadGameSelectScreen: React.FC<LoadGameSelectScreenProps> = ({
  slots,
  muted,
  authUser,
  cloudSaves,
  cloudBusy,
  onToggleMute,
  onBack,
  onLoadSlot,
  onLoadCloudSlot,
  onLoadUploadedSave,
}) => {
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '');
      const parsed = parseUploadedSaveFile(text);
      if (!parsed.ok || !parsed.data) {
        setUploadError(parsed.error || 'Gagal membaca berkas simpanan.');
        return;
      }
      setUploadError(null);
      soundEngine.playClick();
      onLoadUploadedSave(parsed.data);
    };
    reader.readAsText(file);
    e.target.value = '';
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

      {/* Kartu Pilih Slot Simpanan */}
      <div className="flex items-center justify-center my-auto pointer-events-auto">
        <div className="w-full max-w-3xl max-h-[86vh] overflow-y-auto parchment-scroll bg-[#F7F1E3]/96 border border-[#D9CCB4] rounded-2xl shadow-xl p-5 sm:p-7 space-y-4">
          <div className="flex items-start justify-between gap-3 border-b border-[#D9CCB4] pb-3">
            <div>
              <div className="text-xs text-[#7A6652]">Load Game</div>
              <h2 className="font-display text-2xl font-extrabold text-[#4A3728] mt-0.5">
                Pilih Slot Simpanan
              </h2>
              <p className="text-xs text-[#7A6652] mt-0.5">
                Muat petualangan dari Cloud Akun Google, slot browser lokal, atau berkas .json.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onBack();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EFE6D2] border border-[#D9CCB4] text-xs font-semibold text-[#4A3728] hover:bg-[#E5D8BC] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali</span>
            </button>
          </div>

          <div className="space-y-2.5">
            {authUser && (
              <div className="space-y-2 pb-3 border-b border-[#D9CCB4]">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#2563EB]">
                  <Cloud className="w-3.5 h-3.5" />
                  <span>Simpanan Cloud (Akun Google)</span>
                </div>
                {cloudSaves.map((cs) => (
                  <div
                    key={`cloud-${cs.slotIndex}`}
                    className="flex flex-wrap items-center justify-between gap-3 p-2.5 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE]"
                  >
                    {cs.empty ? (
                      <div className="text-xs text-[#475569]">
                        Cloud Slot {cs.slotIndex} · Kosong
                      </div>
                    ) : (
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[#1E3A8A] truncate">
                          Cloud Slot {cs.slotIndex} · {cs.playerName}
                        </div>
                        <div className="text-[16.5px] leading-snug text-[#475569] tabular-nums truncate mt-0.5">
                          {(cs.areaId && AREA_LABELS[cs.areaId]) || 'Area'} ·{' '}
                          {(cs.coins ?? 0).toLocaleString('id-ID')} Koin
                        </div>
                      </div>
                    )}
                    <button
                      type="button"
                      disabled={cs.empty || cloudBusy}
                      onClick={() => {
                        soundEngine.playClick();
                        onLoadCloudSlot(cs.slotIndex);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2563EB] text-white text-xs font-semibold hover:bg-[#1D4ED8] disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Cloud className="w-3.5 h-3.5" />
                      <span>Muat Cloud</span>
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="text-xs font-bold text-[#7A6652]">
              Simpanan Browser Lokal
            </div>
            {slots.map((slot) => (
              <div
                key={slot.slotIndex}
                className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-[#EFE6D2]/70 border border-[#D9CCB4]"
              >
                {slot.empty ? (
                  <div className="text-sm text-[#7A6652]">
                    Slot {slot.slotIndex} · Kosong
                  </div>
                ) : (
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#4A3728] truncate">
                      Slot {slot.slotIndex} · {slot.playerName}
                    </div>
                    <div className="text-xs text-[#7A6652] tabular-nums truncate mt-0.5">
                      {slot.areaName} · Musim {slot.seasonName} Hari {slot.day} ·{' '}
                      {slot.coins?.toLocaleString('id-ID')} Koin
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  disabled={slot.empty}
                  onClick={() => {
                    soundEngine.playClick();
                    onLoadSlot(slot.slotIndex);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#2F855A] text-white text-xs font-semibold hover:bg-[#276749] disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <FolderOpen className="w-3.5 h-3.5" />
                  <span>Muat</span>
                </button>
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-[#D9CCB4]">
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                fileInputRef.current?.click();
              }}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#EFE6D2] border border-[#D9CCB4] text-[#4A3728] text-sm font-semibold hover:bg-[#E5D8BC] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>Unggah Berkas Simpanan (.json)</span>
            </button>
            {uploadError && (
              <p className="mt-2 text-xs text-[#D94E41] font-medium text-center">
                {uploadError}
              </p>
            )}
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
