import React from 'react';
import { ArrowLeft, Check, LoaderCircle, MapPin } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { Area0Layout } from '../types/game';

interface Area0LayoutScreenProps {
  layout: Area0Layout;
  loading: boolean;
  saving: boolean;
  valid: boolean;
  blocked: boolean;
  error: string | null;
  canGoBack: boolean;
  isExistingSave: boolean;
  isRearrange?: boolean;
  rearrangeCost?: number;
  onBack: () => void;
  onContinue: () => void;
}

export const Area0LayoutScreen: React.FC<Area0LayoutScreenProps> = ({
  layout,
  loading,
  saving,
  valid,
  blocked,
  error,
  canGoBack,
  isExistingSave,
  isRearrange = false,
  rearrangeCost = 25000,
  onBack,
  onContinue,
}) => (
  <div className="w-full h-full pointer-events-none">
    <section className="absolute left-3 top-3 sm:left-5 sm:top-5 max-w-sm rounded-2xl border border-[#D9CCB4] bg-[#F7F1E3]/95 p-4 shadow-lg pointer-events-none">
      <div className="flex items-center gap-2 font-display text-base font-extrabold text-[#4A3728]">
        <MapPin className="h-5 w-5 text-[#D94E41]" />
        Tata Letak Bersama · Area 00
      </div>
      <div className="mt-1 text-[11px] font-semibold text-[#7A6652]">
        {isRearrange
          ? `Penataan Ulang Rumah & Kebun · Biaya ${rearrangeCost.toLocaleString('id-ID')} Koin`
          : isExistingSave
            ? 'Penataan ulang wajib saat pemuatan pertama'
            : 'Langkah 4 dari 5 · Atur tata letak awal'}
      </div>
      <p className="mt-2 text-xs leading-relaxed text-[#7A6652]">
        {isRearrange
          ? `Seret rumah dan kebun 5×5 ke lokasi baru yang Anda inginkan. Biaya ${rearrangeCost.toLocaleString('id-ID')} Koin hanya dipotong saat Anda menekan tombol Simpan & Bayar.`
          : isExistingSave
            ? 'Atur ulang posisi rumah dan kebun 5×5 secara bebas di dalam Area 00 sebelum melanjutkan.'
            : 'Seret rumah dan kebun 5×5 secara terpisah dan bebas di dalam batas Area 00.'}{' '}
        Keduanya tidak boleh saling tumpang tindih. Perubahan terlihat oleh semua pemain.
      </p>
      <div className="mt-2 text-[11px] text-[#7A6652]">
        {error
          ? 'Menunggu sinkronisasi server (perubahan tetap tersimpan lokal).'
          : loading
            ? 'Mengonfirmasi tata letak bersama dari server…'
            : saving
              ? 'Menyinkronkan perubahan…'
              : blocked
                ? 'Posisi terhalang—seret ke lokasi lain.'
                : !valid
                  ? 'Tata letak tidak valid.'
                  : 'Tata letak siap digunakan.'}
      </div>
      {error && (
        <div role="alert" className="mt-2 rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-800">
          {error}
        </div>
      )}
      <div className="mt-2 text-[11px] text-[#7A6652]">
        Rumah: ({Math.round(layout.houseX)}, {Math.round(layout.houseY)}) · Kebun: (
        {Math.round(layout.gardenX)}, {Math.round(layout.gardenY)})
      </div>
    </section>

    <div className={`absolute bottom-3 left-3 right-3 flex gap-2 sm:bottom-5 sm:left-5 sm:right-5 pointer-events-auto ${canGoBack ? 'justify-between' : 'justify-end'}`}>
      {canGoBack && (
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onBack();
          }}
          className="inline-flex items-center gap-2 rounded-xl border border-[#D9CCB4] bg-[#F7F1E3]/95 px-4 py-3 text-sm font-semibold text-[#4A3728] shadow-md hover:bg-[#EFE6D2]"
        >
          <ArrowLeft className="h-4 w-4" />
          {isRearrange ? 'Batal (0 Koin)' : 'Kembali'}
        </button>
      )}
      <button
        type="button"
        disabled={loading || saving || !valid}
        onClick={() => {
          soundEngine.playClick();
          onContinue();
        }}
        className="inline-flex items-center gap-2 rounded-xl bg-[#D94E41] px-5 py-3 text-sm font-bold text-white shadow-md hover:bg-[#C03E32] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {saving ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
        {isRearrange ? `Simpan & Bayar ${rearrangeCost.toLocaleString('id-ID')} Koin` : 'Lanjut'}
      </button>
    </div>
  </div>
);
