import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Award,
  Clock,
  Coins,
  RefreshCw,
  Swords,
  Trophy,
} from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { POKEMON_SPECIES } from '../data/gameData';
import { fetchTournamentHistory } from '../services/tournamentService';
import {
  TOURNAMENT_ENTRY_FEE,
  TOURNAMENT_MAX_MATCHES,
  TOURNAMENT_MAX_TURNS,
  TOURNAMENT_PRIZE_TIERS,
} from '../shared/tournamentRules';
import {
  TournamentHistoryArchive,
  TournamentSessionSnapshot,
} from '../types/game';

interface TournamentSceneProps {
  tournamentParticipantId: string;
  playerCoins: number;
  playerTeamCount: number;
  tournamentSnapshot: TournamentSessionSnapshot | null;
  tournamentLoading: boolean;
  tournamentBusy: boolean;
  tournamentError: string | null;
  onRefreshTournament: () => void;
  onRegisterTournament: () => void;
  onStartTournamentMatch: () => void;
  onClaimTournamentPrize: (sessionId: string) => void;
  onBackToWorld: () => void;
}

function formatCountdown(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  if (h > 0) return `${pad(h)}:${pad(m)}:${pad(s)}`;
  return `${pad(m)}:${pad(s)}`;
}

export const TournamentScene: React.FC<TournamentSceneProps> = ({
  tournamentParticipantId,
  playerCoins,
  playerTeamCount,
  tournamentSnapshot,
  tournamentLoading,
  tournamentBusy,
  tournamentError,
  onRefreshTournament,
  onRegisterTournament,
  onStartTournamentMatch,
  onClaimTournamentPrize,
  onBackToWorld,
}) => {
  const [rightTab, setRightTab] = useState<'STANDINGS' | 'HISTORY'>('STANDINGS');
  const [nowTickMs, setNowTickMs] = useState<number>(() => Date.now());
  const [clockOffsetMs, setClockOffsetMs] = useState<number>(0);
  const [historyArchives, setHistoryArchives] = useState<TournamentHistoryArchive[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const loadHistory = async () => {
    setHistoryLoading(true);
    try {
      const res = await fetchTournamentHistory();
      setHistoryArchives(res.archives || []);
    } catch {
      setHistoryArchives([]);
    } finally {
      setHistoryLoading(false);
    }
  };

  useEffect(() => {
    onRefreshTournament();
  }, []);

  useEffect(() => {
    if (rightTab === 'HISTORY') {
      void loadHistory();
    }
  }, [rightTab]);

  useEffect(() => {
    if (tournamentSnapshot?.serverNowMs) {
      setClockOffsetMs(tournamentSnapshot.serverNowMs - Date.now());
    }
  }, [tournamentSnapshot?.serverNowMs]);

  useEffect(() => {
    const id = window.setInterval(() => {
      setNowTickMs(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const syncedNow = nowTickMs + clockOffsetMs;
  const tWin = tournamentSnapshot?.window;
  const countdownTarget = tWin
    ? tWin.status === 'ACTIVE'
      ? tWin.endAt - syncedNow
      : tWin.nextStartAt - syncedNow
    : 0;
  const myEntry = tournamentSnapshot?.myEntry ?? null;
  const claimable = tournamentSnapshot?.claimableSession ?? null;

  return (
    <div className="pointer-events-auto w-screen h-screen overflow-hidden bg-[#F7F1E3] flex flex-col text-[#4A3728]">
      {/* Header Atas Terkunci */}
      <header className="shrink-0 bg-[#EFE6D2] border-b border-[#D9CCB4] px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-[#D97706] text-white flex items-center justify-center shrink-0 shadow-sm">
            <Trophy className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-base sm:text-lg font-extrabold text-[#4A3728] truncate">
                Turnamen PvP 6v6 {tWin ? `· Sesi ${tWin.label}` : ''}
              </h1>
              {tWin && (
                <span
                  className={`px-2 py-0.5 rounded-md text-[11px] font-bold uppercase tracking-wide shrink-0 ${
                    tWin.status === 'ACTIVE'
                      ? 'bg-[#2F855A] text-white'
                      : 'bg-[#D97706] text-white'
                  }`}
                >
                  {tWin.status === 'ACTIVE' ? 'Sedang Aktif' : 'Jeda & Klaim'}
                </span>
              )}
            </div>
            <p className="text-xs text-[#7A6652] truncate">
              35 Bot AI + Pemain · 10 Laga 6v6 · Maks. {TOURNAMENT_MAX_TURNS} Putaran (Seri) · Menang 3 / Seri 1 / Kalah 0
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          {tWin && (
            <div className="px-3 py-1.5 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] flex items-center gap-2 tabular-nums">
              <Clock className="w-4 h-4 text-[#D97706] shrink-0" />
              <div className="leading-tight">
                <div className="text-[10px] font-semibold text-[#7A6652]">
                  {tWin.status === 'ACTIVE' ? 'Berakhir dalam' : `Sesi ${tWin.nextLabel} mulai`}
                </div>
                <div className="font-display text-xs sm:text-sm font-extrabold text-[#4A3728]">
                  {formatCountdown(countdownTarget)}
                </div>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              if (rightTab === 'HISTORY') {
                void loadHistory();
              }
              onRefreshTournament();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] text-xs font-semibold text-[#4A3728] hover:bg-[#E5D8BC] cursor-pointer whitespace-nowrap"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${
                tournamentLoading || historyLoading ? 'animate-spin' : ''
              }`}
            />
            <span className="hidden sm:inline">Segarkan</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onBackToWorld();
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#4A3728] text-[#FFFBEB] text-xs font-bold hover:bg-[#3A2B1F] transition-colors cursor-pointer whitespace-nowrap shadow-sm"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Dunia</span>
          </button>
        </div>
      </header>

      {/* Konten Utama 2-Kolom Bebas Scroll Halaman */}
      <main className="flex-1 min-h-0 p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 overflow-hidden">
        {/* KOLOM KIRI: Info Sesi, Klaim Hadiah, Aksi Pemain, & Tabel Hadiah */}
        <section className="lg:col-span-5 flex flex-col gap-3 min-h-0 overflow-y-auto lg:overflow-hidden parchment-scroll">
          {/* Banner Klaim Hadiah Sesi Selesai */}
          {claimable && (
            <div className="shrink-0 p-3.5 rounded-xl bg-[#FFFBEB] border-2 border-[#D97706] flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-0.5 min-w-0">
                <div className="font-display text-sm font-bold text-[#92400E]">
                  Hasil Sesi {claimable.label}: Peringkat #{claimable.rank} dari{' '}
                  {claimable.totalParticipants} Peserta!
                </div>
                <div className="text-xs text-[#7A6652] tabular-nums">
                  Skor: {claimable.points} Poin ({claimable.wins}M / {claimable.draws}S /{' '}
                  {claimable.losses}K) · Hadiah:{' '}
                  <strong className="text-[#2F855A]">
                    {claimable.prizeCoins.toLocaleString('id-ID')} Koin
                  </strong>
                </div>
              </div>
              <button
                type="button"
                disabled={tournamentBusy}
                onClick={() => {
                  soundEngine.playClick();
                  onClaimTournamentPrize(claimable.sessionId);
                }}
                className="px-4 py-2 rounded-xl bg-[#2F855A] text-white text-xs font-bold hover:bg-[#276749] disabled:opacity-50 cursor-pointer whitespace-nowrap"
              >
                {claimable.prizeCoins > 0
                  ? `Klaim +${claimable.prizeCoins.toLocaleString('id-ID')} Koin`
                  : 'Konfirmasi Selesai'}
              </button>
            </div>
          )}

          {tournamentError && (
            <div className="shrink-0 px-3.5 py-2.5 rounded-xl bg-[#FEE2E2] border border-[#D94E41] text-xs font-semibold text-[#991B1B]">
              {tournamentError}
            </div>
          )}

          {/* Kartu Status & Tombol Aksi Utama Pemain */}
          <div className="shrink-0 p-4 rounded-2xl bg-[#FFFDF8] border border-[#D9CCB4] shadow-sm space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#D9CCB4]/70 text-xs text-[#7A6652] tabular-nums">
              <span className="inline-flex items-center gap-1.5 font-bold text-[#4A3728]">
                <Coins className="w-4 h-4 text-[#D97706]" />
                Koin Anda: {playerCoins.toLocaleString('id-ID')}
              </span>
              <span>
                Tim Aktif:{' '}
                <strong className="text-[#4A3728]">
                  {Math.min(6, playerTeamCount)}/6 Pokémon
                </strong>
              </span>
            </div>

            {myEntry ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                <div className="p-2 rounded-xl bg-[#EFE6D2]/60 border border-[#D9CCB4]">
                  <div className="text-[11px] text-[#7A6652]">Peringkat</div>
                  <div className="font-display text-base font-extrabold text-[#D94E41] tabular-nums">
                    #{myEntry.rank}
                  </div>
                </div>
                <div className="p-2 rounded-xl bg-[#EFE6D2]/60 border border-[#D9CCB4]">
                  <div className="text-[11px] text-[#7A6652]">Skor Poin</div>
                  <div className="font-display text-base font-extrabold text-[#4A3728] tabular-nums">
                    {myEntry.points}
                  </div>
                </div>
                <div className="p-2 rounded-xl bg-[#EFE6D2]/60 border border-[#D9CCB4]">
                  <div className="text-[11px] text-[#7A6652]">Progres Laga</div>
                  <div className="font-display text-base font-extrabold text-[#4A3728] tabular-nums">
                    {myEntry.matchesPlayed}/{TOURNAMENT_MAX_MATCHES}
                  </div>
                </div>
                <div className="p-2 rounded-xl bg-[#EFE6D2]/60 border border-[#D9CCB4]">
                  <div className="text-[11px] text-[#7A6652]">Proyeksi Hadiah</div>
                  <div className="font-display text-sm font-extrabold text-[#B45309] tabular-nums leading-6">
                    {myEntry.prizeCoins.toLocaleString('id-ID')}
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-xs text-[#7A6652] leading-relaxed">
                Daftar sesi turnamen dengan biaya{' '}
                <strong className="text-[#4A3728] tabular-nums">
                  {TOURNAMENT_ENTRY_FEE.toLocaleString('id-ID')} Koin
                </strong>{' '}
                untuk bertanding dalam 10 laga 6v6 melawan AI acak Lv.40–80 dan memperebutkan total hadiah peringkat teratas.
              </p>
            )}

            {myEntry && (
              <div className="text-xs text-[#7A6652] tabular-nums flex items-center justify-between">
                <span>
                  Catatan: <strong className="text-[#2F855A]">{myEntry.wins} Menang</strong> ·{' '}
                  <strong className="text-[#D97706]">{myEntry.draws} Seri</strong> ·{' '}
                  <strong className="text-[#D94E41]">{myEntry.losses} Kalah</strong>
                </span>
              </div>
            )}

            <div>
              {!myEntry ? (
                <button
                  type="button"
                  disabled={
                    tournamentBusy ||
                    !tWin ||
                    tWin.status !== 'ACTIVE' ||
                    playerCoins < TOURNAMENT_ENTRY_FEE ||
                    playerTeamCount === 0
                  }
                  onClick={() => {
                    soundEngine.playClick();
                    onRegisterTournament();
                  }}
                  className="w-full py-3 px-4 rounded-xl bg-[#D97706] text-white text-sm font-bold hover:bg-[#B45309] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap shadow-sm"
                >
                  {playerCoins < TOURNAMENT_ENTRY_FEE
                    ? 'Koin Kurang (Butuh 10.000 Koin)'
                    : tWin?.status !== 'ACTIVE'
                    ? 'Menunggu Sesi Aktif'
                    : 'Daftar Turnamen (10.000 Koin)'}
                </button>
              ) : myEntry.matchesPlayed < TOURNAMENT_MAX_MATCHES ? (
                <button
                  type="button"
                  disabled={
                    tournamentBusy ||
                    !tWin ||
                    tWin.status !== 'ACTIVE' ||
                    playerTeamCount === 0
                  }
                  onClick={() => {
                    soundEngine.playClick();
                    onStartTournamentMatch();
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#D94E41] text-white text-sm font-bold hover:bg-[#C03E32] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap shadow-sm"
                >
                  <Swords className="w-4 h-4" />
                  <span>Tanding Laga #{myEntry.matchesPlayed + 1} (6v6 vs AI)</span>
                </button>
              ) : (
                <div className="w-full py-2.5 px-4 rounded-xl bg-[#EFE6D2] border border-[#D9CCB4] text-center text-xs font-bold text-[#2F855A]">
                  10/10 Laga Selesai! Tunggu Akhir Sesi untuk Klaim Hadiah
                </div>
              )}
            </div>
          </div>

          {/* Info Siklus & Tabel Hadiah Peringkat #1-#14 Langsung Terlihat */}
          <div className="flex-1 min-h-0 p-3.5 rounded-2xl bg-[#EFE6D2]/75 border border-[#D9CCB4] flex flex-col justify-between gap-2.5">
            <div className="flex items-center justify-between text-xs font-bold text-[#4A3728]">
              <span className="inline-flex items-center gap-1.5">
                <Award className="w-4 h-4 text-[#D97706]" />
                Daftar Hadiah Peringkat (#1–#14)
              </span>
              <span className="text-[11px] font-medium text-[#7A6652]">
                Siklus tiap 2 jam (15.00–16.45, dst.)
              </span>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-4 xl:grid-cols-5 gap-1.5 overflow-y-auto parchment-scroll pr-0.5">
              {TOURNAMENT_PRIZE_TIERS.map((tier) => (
                <div
                  key={tier.rankLabel}
                  className="px-2 py-1.5 rounded-lg bg-[#FFFDF8] border border-[#D9CCB4] text-center"
                >
                  <div className="text-[11px] font-bold text-[#7A6652] truncate">
                    {tier.rankLabel}
                  </div>
                  <div className="text-xs font-extrabold text-[#B45309] tabular-nums">
                    {tier.coins > 0 ? `${(tier.coins / 1000).toLocaleString('id-ID')}k` : '0'}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* KOLOM KANAN: Klasemen Peserta Lengkap & Riwayat Top 10 (Scroll Internal Daftar Saja) */}
        <section className="lg:col-span-7 flex flex-col min-h-0 bg-[#FFFDF8] border border-[#D9CCB4] rounded-2xl shadow-sm overflow-hidden">
          <div className="shrink-0 px-4 py-3 bg-[#EFE6D2]/60 border-b border-[#D9CCB4] flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1 p-1 bg-[#EFE6D2] rounded-lg border border-[#D9CCB4]">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setRightTab('STANDINGS');
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer whitespace-nowrap ${
                  rightTab === 'STANDINGS'
                    ? 'bg-[#FFFDF8] text-[#4A3728] shadow-sm'
                    : 'text-[#7A6652]'
                }`}
              >
                <Award className="w-3.5 h-3.5 text-[#D97706]" />
                <span>
                  Klasemen Peserta ({tournamentSnapshot?.participants.length ?? 0})
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setRightTab('HISTORY');
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer whitespace-nowrap ${
                  rightTab === 'HISTORY'
                    ? 'bg-[#FFFDF8] text-[#4A3728] shadow-sm'
                    : 'text-[#7A6652]'
                }`}
              >
                <Trophy className="w-3.5 h-3.5 text-[#D97706]" />
                <span>Riwayat &amp; Top 10</span>
              </button>
            </div>

            {rightTab === 'STANDINGS' && (
              <span className="text-xs font-semibold text-[#7A6652] tabular-nums">
                {tournamentSnapshot?.botCount ?? 35} Bot AI +{' '}
                {tournamentSnapshot?.playerCount ?? 0} Pemain
              </span>
            )}
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto p-3.5 space-y-2 parchment-scroll">
            {rightTab === 'STANDINGS' ? (
              tournamentLoading && !tournamentSnapshot ? (
                <div className="text-sm text-[#7A6652] text-center py-10">
                  Memuat klasemen turnamen...
                </div>
              ) : (
                (tournamentSnapshot?.participants || []).map((p) => {
                  const sp = POKEMON_SPECIES[p.activeSpeciesId];
                  const isSelf = !p.isBot && p.id === tournamentParticipantId;
                  return (
                    <div
                      key={p.id}
                      className={`flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border ${
                        isSelf
                          ? 'bg-[#FFFBEB] border-[#D94E41] shadow-sm'
                          : 'bg-[#F7F1E3]/45 border-[#D9CCB4]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`w-8 text-center font-display text-xs sm:text-sm font-extrabold tabular-nums shrink-0 ${
                            p.rank === 1
                              ? 'text-[#D97706]'
                              : p.rank === 2
                              ? 'text-[#64748B]'
                              : p.rank === 3
                              ? 'text-[#B45309]'
                              : 'text-[#7A6652]'
                          }`}
                        >
                          #{p.rank}
                        </span>
                        {sp && (
                          <img
                            src={sp.spritePath}
                            alt={sp.name}
                            className="w-8 h-8 object-contain shrink-0"
                          />
                        )}
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs sm:text-sm font-bold text-[#4A3728] truncate">
                              {p.displayName}
                            </span>
                            <span
                              className={`px-1.5 py-0.5 rounded text-[10px] font-bold shrink-0 ${
                                isSelf
                                  ? 'bg-[#D94E41] text-white'
                                  : p.isBot
                                  ? 'bg-[#EFE6D2] text-[#7A6652] border border-[#D9CCB4]'
                                  : 'bg-[#2F855A] text-white'
                              }`}
                            >
                              {isSelf ? 'Anda' : p.isBot ? 'AI' : 'Pemain'}
                            </span>
                          </div>
                          <div className="text-[11px] text-[#7A6652] tabular-nums">
                            Laga {p.matchesPlayed}/{TOURNAMENT_MAX_MATCHES} · {p.wins}M ·{' '}
                            {p.draws}S · {p.losses}K
                          </div>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <div className="font-display text-xs sm:text-sm font-extrabold text-[#4A3728] tabular-nums">
                          {p.points} Poin
                        </div>
                        <div className="text-[11px] font-semibold text-[#B45309] tabular-nums">
                          {p.prizeCoins > 0
                            ? `Hadiah ${p.prizeCoins.toLocaleString('id-ID')}`
                            : 'Hadiah 0'}
                        </div>
                      </div>
                    </div>
                  );
                })
              )
            ) : historyLoading && historyArchives.length === 0 ? (
              <div className="text-sm text-[#7A6652] text-center py-10">
                Memuat arsip riwayat turnamen...
              </div>
            ) : historyArchives.length === 0 ? (
              <div className="text-sm text-[#7A6652] text-center py-10">
                Belum ada sesi turnamen sebelumnya yang selesai. Arsip akan muncul otomatis setelah sesi pertama berakhir.
              </div>
            ) : (
              <div className="space-y-3">
                {historyArchives.map((archive) => (
                  <div
                    key={archive.sessionId}
                    className="p-3.5 rounded-xl bg-[#F7F1E3]/55 border border-[#D9CCB4] space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2 border-b border-[#D9CCB4]/70 pb-2">
                      <div>
                        <div className="font-display text-sm font-bold text-[#4A3728]">
                          Sesi Turnamen · {archive.label}
                        </div>
                        <div className="text-xs text-[#7A6652] tabular-nums mt-0.5">
                          Total Peserta: {archive.totalParticipants} Pelatih
                        </div>
                      </div>
                      <span className="px-2.5 py-1 rounded-lg bg-[#EFE6D2] border border-[#D9CCB4] text-xs font-bold text-[#4A3728] shrink-0">
                        Selesai
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      <div className="text-xs font-bold text-[#7A6652]">
                        10 Peringkat Teratas (Top 10):
                      </div>
                      {archive.topRankings.map((p) => {
                        const sp = POKEMON_SPECIES[p.activeSpeciesId];
                        return (
                          <div
                            key={p.id}
                            className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#FFFDF8] border border-[#D9CCB4]/80"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span
                                className={`w-6 text-center font-display text-xs font-extrabold tabular-nums shrink-0 ${
                                  p.rank === 1
                                    ? 'text-[#D97706]'
                                    : p.rank === 2
                                    ? 'text-[#64748B]'
                                    : p.rank === 3
                                    ? 'text-[#B45309]'
                                    : 'text-[#7A6652]'
                                }`}
                              >
                                #{p.rank}
                              </span>
                              {sp && (
                                <img
                                  src={sp.spritePath}
                                  alt={sp.name}
                                  className="w-7 h-7 object-contain shrink-0"
                                />
                              )}
                              <div className="min-w-0">
                                <div className="text-xs font-bold text-[#4A3728] truncate">
                                  {p.displayName}
                                </div>
                                <div className="text-[11px] text-[#7A6652] tabular-nums">
                                  {p.wins}M · {p.draws}S · {p.losses}K
                                </div>
                              </div>
                            </div>
                            <div className="text-right shrink-0">
                              <div className="text-xs font-extrabold text-[#4A3728] tabular-nums">
                                {p.points} Poin
                              </div>
                              <div className="text-[10px] font-bold text-[#B45309] tabular-nums">
                                {p.prizeCoins > 0
                                  ? `Hadiah ${p.prizeCoins.toLocaleString('id-ID')}`
                                  : 'Hadiah 0'}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
};
