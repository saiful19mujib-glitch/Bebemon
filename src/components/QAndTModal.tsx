import React, { useMemo, useState, useEffect } from 'react';
import {
  Award,
  CheckCircle2,
  Cherry,
  Clock,
  Coins,
  Gift,
  RefreshCw,
  ScrollText,
  Sparkles,
  Sprout,
  Swords,
  Target,
  Trophy,
  X,
  Zap,
} from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { BERRY_MAP, DAYS_PER_SEASON, IMPROVE_CARDS, POKE_BALLS, POKEMON_SPECIES } from '../data/gameData';
import {
  QUEST_DEFS,
  QUEST_SEASONAL_DAYS,
  QUEST_WEEKLY_DAYS,
  countClaimableQuests,
  getQuestDaysUntilReset,
  getQuestPeriodKey,
  syncQuestState,
} from '../data/quests';
import { fetchTournamentHistory } from '../services/tournamentService';
import {
  TOURNAMENT_ENTRY_FEE,
  TOURNAMENT_MAX_MATCHES,
  TOURNAMENT_MAX_TURNS,
  TOURNAMENT_PRIZE_TIERS,
} from '../shared/tournamentRules';
import {
  BallId,
  GameStateData,
  ImproveCardId,
  QuestDef,
  QuestMetric,
  QuestPeriod,
  TournamentHistoryArchive,
  TournamentSessionSnapshot,
} from '../types/game';
import { SEASON_NAMES } from '../utils/saveManager';

interface QAndTModalProps {
  gameState: GameStateData;
  initialTab?: 'QUEST' | 'TOURNAMENT';
  tournamentParticipantId: string;
  tournamentSnapshot: TournamentSessionSnapshot | null;
  tournamentLoading: boolean;
  tournamentBusy: boolean;
  tournamentError: string | null;
  hasClaimableTournamentPrize?: boolean;
  onClaimQuest: (questId: string) => void;
  onRefreshTournament: () => void;
  onRegisterTournament: () => void;
  onStartTournamentMatch: () => void;
  onClaimTournamentPrize: (sessionId: string) => void;
  onClose: () => void;
}

const QUEST_TABS: Array<{ id: QuestPeriod; label: string }> = [
  { id: 'daily', label: 'Quest Harian' },
  { id: 'weekly', label: 'Quest Pekanan' },
  { id: 'seasonal', label: 'Quest Musiman' },
];

function renderMetricIcon(metric: QuestMetric) {
  switch (metric) {
    case 'forage_berry':
      return <Cherry className="w-4 h-4 text-[#D94E41]" />;
    case 'catch_pokemon':
      return <Target className="w-4 h-4 text-[#2563EB]" />;
    case 'farm_action':
      return <Sprout className="w-4 h-4 text-[#2F855A]" />;
    case 'battle_win':
      return <Swords className="w-4 h-4 text-[#B45309]" />;
    case 'train_exp':
      return <Sparkles className="w-4 h-4 text-[#7C3AED]" />;
    case 'use_improve':
      return <Zap className="w-4 h-4 text-[#0891B2]" />;
  }
}

function formatQuestRewardParts(quest: QuestDef): string[] {
  const parts: string[] = [];
  if (quest.reward.coins > 0) {
    parts.push(`${quest.reward.coins.toLocaleString('id-ID')} Koin`);
  }
  if (quest.reward.balls) {
    for (const [ballId, qty] of Object.entries(quest.reward.balls)) {
      if (!qty || qty <= 0) continue;
      const name = POKE_BALLS[ballId as BallId]?.name || ballId;
      parts.push(`${qty}× ${name}`);
    }
  }
  if (quest.reward.berries) {
    for (const [berryId, qty] of Object.entries(quest.reward.berries)) {
      if (!qty || qty <= 0) continue;
      const name = BERRY_MAP[berryId]?.name || berryId;
      parts.push(`${qty}× ${name}`);
    }
  }
  if (quest.reward.seeds) {
    for (const [seedId, qty] of Object.entries(quest.reward.seeds)) {
      if (!qty || qty <= 0) continue;
      const name = BERRY_MAP[seedId]?.name || seedId;
      parts.push(`${qty}× Bibit ${name}`);
    }
  }
  if (quest.reward.cards) {
    for (const [cardId, qty] of Object.entries(quest.reward.cards)) {
      if (!qty || qty <= 0) continue;
      const name = IMPROVE_CARDS[cardId as ImproveCardId]?.name || cardId;
      parts.push(`${qty}× ${name} (${qty * 10}× pakai)`);
    }
  }
  return parts;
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

export const QAndTModal: React.FC<QAndTModalProps> = ({
  gameState,
  initialTab = 'QUEST',
  tournamentSnapshot,
  tournamentLoading,
  tournamentBusy,
  tournamentError,
  hasClaimableTournamentPrize,
  onClaimQuest,
  onRefreshTournament,
  onRegisterTournament,
  onStartTournamentMatch,
  onClaimTournamentPrize,
  onClose,
}) => {
  const [mainTab, setMainTab] = useState<'QUEST' | 'TOURNAMENT'>(initialTab);
  const [questPeriodTab, setQuestPeriodTab] = useState<QuestPeriod>('daily');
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

  const questState = useMemo(
    () => syncQuestState(gameState.quests, gameState.totalDays),
    [gameState.quests, gameState.totalDays]
  );
  const totalClaimableQuestsCount = countClaimableQuests(questState, gameState.totalDays);
  const seasonName = SEASON_NAMES[gameState.seasonIndex % 4] ?? 'Semi';
  const periodKey = getQuestPeriodKey(questPeriodTab, gameState.totalDays);
  const daysUntilReset = getQuestDaysUntilReset(questPeriodTab, gameState.totalDays);

  const activeQuests = useMemo(
    () => QUEST_DEFS.filter((q) => q.period === questPeriodTab),
    [questPeriodTab]
  );

  const periodSummary = useMemo(() => {
    if (questPeriodTab === 'daily') {
      return `Hari ke-${periodKey} · Musim ${seasonName} (${gameState.day}/${DAYS_PER_SEASON}) · Reset setiap 1 hari game`;
    }
    if (questPeriodTab === 'weekly') {
      return `Pekan ke-${periodKey} · Reset dalam ${daysUntilReset} hari game (siklus ${QUEST_WEEKLY_DAYS} hari)`;
    }
    return `Siklus 4 Musim ke-${periodKey} · Reset dalam ${daysUntilReset} hari game (siklus ${QUEST_SEASONAL_DAYS} hari)`;
  }, [questPeriodTab, daysUntilReset, gameState.day, periodKey, seasonName]);

  const activeProgressState = questState[questPeriodTab];
  const completedInTab = activeQuests.filter(
    (q) => (activeProgressState.progress[q.metric] || 0) >= q.target
  ).length;

  const syncedNow = nowTickMs + clockOffsetMs;
  const tWin = tournamentSnapshot?.window;
  const countdownTarget = tWin
    ? tWin.status === 'ACTIVE'
      ? tWin.endAt - syncedNow
      : tWin.nextStartAt - syncedNow
    : 0;
  const myEntry = tournamentSnapshot?.myEntry ?? null;
  const claimable = tournamentSnapshot?.claimableSession ?? null;
  const playerCoins = gameState.coins;
  const playerTeamCount = gameState.team.length;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4">
      <div className="w-full max-w-5xl max-h-[92vh] bg-[#F7F1E3] border-2 border-[#D9CCB4] rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Header Modal Utama */}
        <div className="bg-[#EFE6D2] border-b border-[#D9CCB4] px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#4A3728] text-[#FBBF24] flex items-center justify-center shrink-0 shadow-sm">
              <ScrollText className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-base sm:text-lg font-extrabold text-[#4A3728] truncate">
                Menu Q and T (Quest &amp; Turnamen)
              </h2>
              <p className="text-xs text-[#7A6652] truncate">
                Selesaikan Quest harian/pekanan/musiman &amp; ikuti Turnamen PvP 6v6 berhadiah Koin
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onRefreshTournament();
              }}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] text-xs font-semibold text-[#4A3728] hover:bg-[#E5D8BC] cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${tournamentLoading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Segarkan</span>
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onClose();
              }}
              className="w-9 h-9 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] text-[#4A3728] hover:bg-[#E5D8BC] flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Top-Level Tabs: 1. Quest vs 2. Turnamen */}
        <div className="bg-[#E6DAC2] p-2 border-b border-[#D9CCB4] flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setMainTab('QUEST');
            }}
            className={`flex-1 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold transition-colors cursor-pointer flex items-center justify-center gap-2 ${
              mainTab === 'QUEST'
                ? 'bg-[#4A3728] text-[#FFFBEB] shadow-sm'
                : 'bg-[#F7F1E3]/80 text-[#5C4938] hover:bg-[#FFFDF8]'
            }`}
          >
            <ScrollText className="w-4 h-4 text-[#FBBF24]" />
            <span>Quest Petualangan</span>
            {totalClaimableQuestsCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-md text-[10px] bg-[#2F855A] text-white font-extrabold">
                {totalClaimableQuestsCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setMainTab('TOURNAMENT');
            }}
            className={`flex-1 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold transition-colors cursor-pointer flex items-center justify-center gap-2 ${
              mainTab === 'TOURNAMENT'
                ? 'bg-[#D97706] text-white shadow-sm'
                : 'bg-[#F7F1E3]/80 text-[#5C4938] hover:bg-[#FFFDF8]'
            }`}
          >
            <Trophy className="w-4 h-4 text-white" />
            <span>Turnamen PvP 6v6</span>
            {hasClaimableTournamentPrize && (
              <span className="px-1.5 py-0.5 rounded-md text-[10px] bg-[#2F855A] text-white font-extrabold">
                Klaim!
              </span>
            )}
          </button>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5">
          {mainTab === 'QUEST' ? (
            <div className="space-y-4">
              {/* Sub-tabs for Quest */}
              <div className="flex flex-wrap sm:flex-nowrap items-center gap-1.5 bg-[#EFE6D2] p-1.5 rounded-xl border border-[#D9CCB4]">
                {QUEST_TABS.map((tab) => {
                  const isSelected = questPeriodTab === tab.id;
                  const claimCount = countClaimableQuests(questState, gameState.totalDays, tab.id);
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setQuestPeriodTab(tab.id);
                      }}
                      className={`flex-1 px-3 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer tabular-nums flex items-center justify-center gap-1.5 ${
                        isSelected
                          ? 'bg-[#4A3728] text-[#FFFBEB] shadow-xs'
                          : 'text-[#5C4938] hover:bg-[#FFFDF8]/70'
                      }`}
                    >
                      <span>{tab.label}</span>
                      {claimCount > 0 && (
                        <span className="px-1.5 py-0.5 rounded-md text-[10px] font-extrabold bg-[#2F855A] text-white">
                          {claimCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between text-xs text-[#5C4938] px-1 tabular-nums">
                <span>{periodSummary}</span>
                <span className="font-bold text-[#4A3728]">
                  Selesai: {completedInTab}/{activeQuests.length}
                </span>
              </div>

              <div className="space-y-3">
                {activeQuests.map((quest) => {
                  const rawProgress = activeProgressState.progress[quest.metric] || 0;
                  const clampedProgress = Math.min(quest.target, rawProgress);
                  const pct = Math.min(100, Math.round((clampedProgress / quest.target) * 100));
                  const isCompleted = rawProgress >= quest.target;
                  const isClaimed = activeProgressState.claimedIds.includes(quest.id);
                  const isClaimable = isCompleted && !isClaimed;
                  const rewardParts = formatQuestRewardParts(quest);

                  return (
                    <div
                      key={quest.id}
                      className={`rounded-xl border p-3.5 sm:p-4 transition-colors ${
                        isClaimable
                          ? 'bg-[#ECFDF5] border-[#2F855A]'
                          : isClaimed
                          ? 'bg-[#EFE6D2]/55 border-[#D9CCB4] opacity-85'
                          : 'bg-[#FFFDF8] border-[#D9CCB4]'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div className="flex items-start gap-2.5 min-w-0">
                          <div className="w-8 h-8 rounded-lg bg-[#EFE6D2] border border-[#D9CCB4] flex items-center justify-center shrink-0 mt-0.5">
                            {renderMetricIcon(quest.metric)}
                          </div>
                          <div className="min-w-0">
                            <h3 className="text-sm font-bold text-[#4A3728] leading-snug">
                              {quest.title}
                            </h3>
                            <p className="text-xs text-[#6B5744] mt-0.5 leading-relaxed">
                              {quest.description}
                            </p>
                          </div>
                        </div>

                        <div className="shrink-0 flex sm:justify-end">
                          {isClaimed ? (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EFE6D2] border border-[#D9CCB4] text-[#5C4938] text-xs font-semibold">
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#2F855A]" />
                              <span>Sudah Diklaim</span>
                            </span>
                          ) : isClaimable ? (
                            <button
                              type="button"
                              onClick={() => onClaimQuest(quest.id)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#2F855A] hover:bg-[#276749] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
                            >
                              <Gift className="w-3.5 h-3.5" />
                              <span>Klaim Hadiah</span>
                            </button>
                          ) : (
                            <span className="inline-flex items-center px-3 py-1.5 rounded-lg bg-[#EFE6D2]/70 border border-[#D9CCB4] text-[#7A6652] text-xs font-semibold">
                              Dalam Progres
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="mt-3 flex items-center gap-2.5">
                        <div className="flex-1 h-2 rounded-full bg-[#E6DAC2] overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              isCompleted ? 'bg-[#2F855A]' : 'bg-[#D97706]'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span
                          className={`text-xs font-bold tabular-nums shrink-0 ${
                            isCompleted ? 'text-[#2F855A]' : 'text-[#4A3728]'
                          }`}
                        >
                          {clampedProgress} / {quest.target}
                        </span>
                      </div>

                      <div className="mt-2.5 pt-2 border-t border-[#E6DAC2]/80 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-[#5C4938] tabular-nums">
                        <span className="inline-flex items-center gap-1 font-bold text-[#B45309]">
                          <Coins className="w-3.5 h-3.5" />
                          <span>Hadiah:</span>
                        </span>
                        <span className="font-semibold text-[#4A3728]">
                          {rewardParts.join(' · ')}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {/* KOLOM KIRI: Status & Aksi Turnamen */}
              <div className="lg:col-span-5 space-y-3">
                {claimable && (
                  <div className="p-3.5 rounded-xl bg-[#FFFBEB] border-2 border-[#D97706] flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-0.5 min-w-0">
                      <div className="font-display text-sm font-bold text-[#92400E]">
                        Hasil Sesi {claimable.label}: Peringkat #{claimable.rank}
                      </div>
                      <div className="text-xs text-[#7A6652] tabular-nums">
                        Hadiah: <strong className="text-[#2F855A]">{claimable.prizeCoins.toLocaleString('id-ID')} Koin</strong>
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
                      Klaim Hadiah
                    </button>
                  </div>
                )}

                {tournamentError && (
                  <div className="px-3.5 py-2.5 rounded-xl bg-[#FEE2E2] border border-[#D94E41] text-xs font-semibold text-[#991B1B]">
                    {tournamentError}
                  </div>
                )}

                <div className="p-4 rounded-2xl bg-[#FFFDF8] border border-[#D9CCB4] shadow-sm space-y-3">
                  <div className="flex items-center justify-between text-xs text-[#7A6652] tabular-nums pb-2 border-b border-[#D9CCB4]/70">
                    <span className="font-bold text-[#4A3728] flex items-center gap-1">
                      <Coins className="w-4 h-4 text-[#D97706]" />
                      <span>Koin: {playerCoins.toLocaleString('id-ID')}</span>
                    </span>
                    <span>Tim: <strong>{Math.min(6, playerTeamCount)}/6 Pokémon</strong></span>
                  </div>

                  {myEntry ? (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                      <div className="p-2 rounded-xl bg-[#EFE6D2]/60 border border-[#D9CCB4]">
                        <div className="text-[10px] text-[#7A6652]">Peringkat</div>
                        <div className="font-display text-base font-extrabold text-[#D94E41] tabular-nums">
                          #{myEntry.rank}
                        </div>
                      </div>
                      <div className="p-2 rounded-xl bg-[#EFE6D2]/60 border border-[#D9CCB4]">
                        <div className="text-[10px] text-[#7A6652]">Poin</div>
                        <div className="font-display text-base font-extrabold text-[#4A3728] tabular-nums">
                          {myEntry.points}
                        </div>
                      </div>
                      <div className="p-2 rounded-xl bg-[#EFE6D2]/60 border border-[#D9CCB4]">
                        <div className="text-[10px] text-[#7A6652]">Laga</div>
                        <div className="font-display text-base font-extrabold text-[#4A3728] tabular-nums">
                          {myEntry.matchesPlayed}/{TOURNAMENT_MAX_MATCHES}
                        </div>
                      </div>
                      <div className="p-2 rounded-xl bg-[#EFE6D2]/60 border border-[#D9CCB4]">
                        <div className="text-[10px] text-[#7A6652]">Hadiah</div>
                        <div className="font-display text-xs font-extrabold text-[#B45309] tabular-nums leading-6">
                          {myEntry.prizeCoins.toLocaleString('id-ID')}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-[#7A6652] leading-relaxed">
                      Daftar turnamen harian (1 hari sekali dengan jeda 2 jam) dengan biaya{' '}
                      <strong className="text-[#4A3728]">{TOURNAMENT_ENTRY_FEE.toLocaleString('id-ID')} Koin</strong>.
                    </p>
                  )}

                  {tWin && (
                    <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#EFE6D2]/70 border border-[#D9CCB4] text-xs font-bold tabular-nums">
                      <span className="flex items-center gap-1.5 text-[#7A6652]">
                        <Clock className="w-4 h-4 text-[#D97706]" />
                        <span>{tWin.status === 'ACTIVE' ? 'Sesi Aktif:' : 'Sesi Jeda:'}</span>
                      </span>
                      <span className="text-[#4A3728]">{formatCountdown(countdownTarget)}</span>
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
                        className="w-full py-3 px-4 rounded-xl bg-[#D97706] text-white text-sm font-bold hover:bg-[#B45309] disabled:opacity-45 cursor-pointer shadow-sm"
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
                        disabled={tournamentBusy || !tWin || tWin.status !== 'ACTIVE' || playerTeamCount === 0}
                        onClick={() => {
                          soundEngine.playClick();
                          onStartTournamentMatch();
                        }}
                        className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#D94E41] text-white text-sm font-bold hover:bg-[#C03E32] disabled:opacity-45 cursor-pointer shadow-sm"
                      >
                        <Swords className="w-4 h-4" />
                        <span>Tanding Laga #{myEntry.matchesPlayed + 1} (6v6 vs AI)</span>
                      </button>
                    ) : (
                      <div className="w-full py-2.5 px-4 rounded-xl bg-[#EFE6D2] border border-[#D9CCB4] text-center text-xs font-bold text-[#2F855A]">
                        10/10 Laga Selesai! Tunggu Akhir Sesi
                      </div>
                    )}
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#EFE6D2]/75 border border-[#D9CCB4] space-y-2">
                  <div className="text-xs font-bold text-[#4A3728] flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-[#D97706]" />
                    <span>Hadiah Peringkat (#1–#14)</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 max-h-36 overflow-y-auto">
                    {TOURNAMENT_PRIZE_TIERS.map((tier) => (
                      <div key={tier.rankLabel} className="px-2 py-1 rounded bg-[#FFFDF8] border border-[#D9CCB4] text-center text-[11px]">
                        <div className="text-[#7A6652] truncate">{tier.rankLabel}</div>
                        <div className="font-extrabold text-[#B45309] tabular-nums">
                          {tier.coins > 0 ? `${(tier.coins / 1000).toLocaleString('id-ID')}k` : '0'}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* KOLOM KANAN: Klasemen */}
              <div className="lg:col-span-7 bg-[#FFFDF8] border border-[#D9CCB4] rounded-2xl shadow-sm overflow-hidden flex flex-col">
                <div className="px-4 py-3 bg-[#EFE6D2]/60 border-b border-[#D9CCB4] flex items-center justify-between">
                  <span className="font-display text-xs font-bold text-[#4A3728]">
                    Klasemen Peserta ({tournamentSnapshot?.participants.length ?? 0})
                  </span>
                  <span className="text-[11px] text-[#7A6652]">35 Bot AI + Pemain</span>
                </div>

                <div className="flex-1 overflow-y-auto max-h-[500px] p-3 space-y-1.5">
                  {(tournamentSnapshot?.participants ?? []).map((p) => {
                    const isMe = p.id === tournamentSnapshot?.myEntry?.id;
                    const leadSp = POKEMON_SPECIES[p.activeSpeciesId];
                    return (
                      <div
                        key={p.id}
                        className={`flex items-center justify-between gap-2 p-2.5 rounded-xl border text-xs tabular-nums ${
                          isMe
                            ? 'bg-[#FFFBEB] border-[#D97706] font-bold'
                            : 'bg-[#F7F1E3]/50 border-[#D9CCB4]'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className={`w-7 text-center font-bold ${p.rank <= 3 ? 'text-[#D97706]' : 'text-[#7A6652]'}`}>
                            #{p.rank}
                          </span>
                          {leadSp && (
                            <img src={leadSp.spritePath} alt={leadSp.name} className="w-7 h-7 object-contain shrink-0" />
                          )}
                          <div className="min-w-0">
                            <div className="text-[#4A3728] truncate">{p.displayName}</div>
                            <div className="text-[10px] text-[#7A6652]">
                              {p.wins}M · {p.draws}S · {p.losses}K
                            </div>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <div className="font-bold text-[#4A3728]">{p.points} Poin</div>
                          <div className="text-[10px] text-[#B45309]">{p.prizeCoins.toLocaleString('id-ID')} Koin</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
