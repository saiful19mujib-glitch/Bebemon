import React from 'react';
import { User } from 'firebase/auth';
import {
  FolderOpen,
  LogIn,
  LogOut,
  Play,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { TrainerProfile } from '../types/game';

interface TitleScreenProps {
  muted: boolean;
  authUser: User | null;
  authLoading: boolean;
  trainerProfile: TrainerProfile | null;
  onToggleMute: () => void;
  onSelectNewGame: () => void;
  onSelectLoadGame: () => void;
  onGoogleLogin: () => void;
  onGoogleLogout: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  muted,
  authUser,
  authLoading,
  trainerProfile,
  onToggleMute,
  onSelectNewGame,
  onSelectLoadGame,
  onGoogleLogin,
  onGoogleLogout,
}) => {
  return (
    <div className="relative w-full h-full flex flex-col justify-between p-3 sm:p-6 pointer-events-none">
      {/* Kontrol Suara Melayang di Pojok Kanan Atas */}
      <div className="absolute top-3 right-3 sm:top-5 sm:right-6 pointer-events-auto z-20">
        <button
          type="button"
          onClick={() => onToggleMute()}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-lg bg-[#F7F1E3]/95 border border-[#D9CCB4] text-[#4A3728] text-xs sm:text-sm font-medium shadow-sm hover:bg-[#EFE6D2] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {muted ? (
            <VolumeX className="w-4 h-4 text-[#D94E41]" />
          ) : (
            <Volume2 className="w-4 h-4 text-[#2F855A]" />
          )}
          <span>{muted ? 'Suara Bisu' : 'Suara Aktif'}</span>
        </button>
      </div>

      {/* Kartu Menu Awal Bebemon: Posisi pas (turun 10% dari sebelumnya) */}
      <div className="flex items-start justify-center mt-2.5 sm:mt-4 -translate-y-3 sm:-translate-y-6 mb-auto pointer-events-auto transition-transform">
        <div className="w-full max-w-3xl max-h-[82vh] overflow-y-auto parchment-scroll bg-[#F7F1E3]/96 border border-[#D9CCB4] rounded-2xl shadow-xl p-5 sm:p-7">
          {/* Lockup 3 Poké Ball Bertumpuk 3D + Nama Game & Subtitle */}
          <div className="flex flex-col items-center text-center mb-5">
            <div className="flex items-end justify-center -space-x-3.5 sm:-space-x-4 mb-3 transition-transform duration-200 hover:scale-105 select-none" aria-label="Koleksi 3 Poké Ball: Poké Ball, Master Ball, Ultra Ball">
              {/* Poké Ball (Kiri) */}
              <img
                src="/assets/aistudio/pokeball_91d6e21f.png"
                alt="Poké Ball"
                referrerPolicy="no-referrer"
                className="w-12 h-12 sm:w-14 sm:h-14 object-contain -rotate-6 z-10 drop-shadow-md shrink-0 pointer-events-none"
              />
              {/* Master Ball (Tengah Utama - sedikit lebih besar dan di atas) */}
              <img
                src="/assets/aistudio/masterball_1c700155.png"
                alt="Master Ball"
                referrerPolicy="no-referrer"
                className="w-14 h-14 sm:w-16 sm:h-16 object-contain z-30 drop-shadow-xl -translate-y-1 shrink-0 pointer-events-none"
              />
              {/* Ultra Ball (Kanan) */}
              <img
                src="/assets/aistudio/ultraball_97aef294.png"
                alt="Ultra Ball"
                referrerPolicy="no-referrer"
                className="w-12 h-12 sm:w-14 sm:h-14 object-contain rotate-6 z-20 drop-shadow-md shrink-0 pointer-events-none"
              />
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#4A3728]">
              Bebemon
            </h1>
            <p className="mt-1.5 text-sm sm:text-base font-medium text-[#7A6652] max-w-md">
              Bertani bersama Pokemon !
            </p>
          </div>

          {/* Akun Online Google & Cloud Save */}
          <div className="mb-5 p-3 rounded-xl bg-[#EFE6D2]/85 border border-[#D9CCB4]">
            {authLoading ? (
              <div className="text-xs text-[#7A6652] text-center py-1">
                Memeriksa sesi Akun Google...
              </div>
            ) : !authUser ? (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#4A3728]">
                    Akun Online · Simpanan Cloud &amp; Duel PvP
                  </div>
                  <div className="text-[16.5px] leading-snug text-[#7A6652]">
                    Masuk dengan Google untuk menyimpan ke Cloud dan bertarung real-time dengan pemain lain.
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onGoogleLogin();
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-semibold hover:bg-[#1D4ED8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Masuk dengan Google</span>
                </button>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#4A3728] truncate">
                    {trainerProfile?.displayName || authUser.displayName || 'Pelatih Google'}
                  </div>
                  <div className="text-[16.5px] leading-snug text-[#2F855A] font-medium tabular-nums truncate">
                    Online · {trainerProfile?.pvpRating ?? 1000} Poin PvP · {trainerProfile?.wins ?? 0}M / {trainerProfile?.losses ?? 0}K
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onGoogleLogout();
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FFFDF8] border border-[#D9CCB4] text-xs font-semibold text-[#D94E41] hover:bg-[#FEE2E2] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Keluar</span>
                </button>
              </div>
            )}
          </div>

          {/* Pilihan Aksi Utama: New Game vs Load Game */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onSelectNewGame();
              }}
              className="inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-[#D94E41] text-white font-semibold text-sm shadow-sm hover:bg-[#C03E32] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>New Game</span>
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onSelectLoadGame();
              }}
              className="inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-[#2F855A] text-white font-semibold text-sm shadow-sm hover:bg-[#276749] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FolderOpen className="w-4 h-4" />
              <span>Load Game</span>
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
