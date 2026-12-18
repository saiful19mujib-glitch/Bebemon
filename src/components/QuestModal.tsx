import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Cherry,
  Coins,
  Gift,
  ScrollText,
  Sparkles,
  Sprout,
  Swords,
  Target,
  X,
  Zap,
} from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { BERRY_MAP, DAYS_PER_SEASON, IMPROVE_CARDS, POKE_BALLS } from '../data/gameData';
import {
  QUEST_DEFS,
  QUEST_SEASONAL_DAYS,
  QUEST_WEEKLY_DAYS,
  countClaimableQuests,
  getQuestDaysUntilReset,
  getQuestPeriodKey,
  syncQuestState,
} from '../data/quests';
import { BallId, GameStateData, ImproveCardId, QuestDef, QuestMetric, QuestPeriod } from '../types/game';
import { SEASON_NAMES } from '../utils/saveManager';

interface QuestModalProps {
  gameState: GameStateData;
  onClaimQuest: (questId: string) => void;
  onClose: () => void;
}

const TAB_CONFIG: Array<{ id: QuestPeriod; label: string; shortLabel: string }> = [
  { id: 'daily', label: '1. Quest Harian', shortLabel: 'Harian' },
  { id: 'weekly', label: '2. Quest Pekanan', shortLabel: 'Pekanan' },
  { id: 'seasonal', label: '3. Quest Musiman', shortLabel: 'Musiman' },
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

export function formatQuestRewardParts(quest: QuestDef): string[] {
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

export const QuestModal: React.FC<QuestModalProps> = ({ gameState, onClaimQuest, onClose }) => {
  const questState = useMemo(
    () => syncQuestState(gameState.quests, gameState.totalDays),
    [gameState.quests, gameState.totalDays]
  );

  const initialTab = useMemo<QuestPeriod>(() => {
    if (countClaimableQuests(questState, gameState.totalDays, 'daily') > 0) return 'daily';
    if (countClaimableQuests(questState, gameState.totalDays, 'weekly') > 0) return 'weekly';
    if (countClaimableQuests(questState, gameState.totalDays, 'seasonal') > 0) return 'seasonal';
    return 'daily';
  }, [questState, gameState.totalDays]);

  const [activeTab, setActiveTab] = useState<QuestPeriod>(initialTab);

  const activeQuests = useMemo(
    () => QUEST_DEFS.filter((q) => q.period === activeTab),
    [activeTab]
  );

  const totalClaimable = countClaimableQuests(questState, gameState.totalDays);
  const seasonName = SEASON_NAMES[gameState.seasonIndex % 4] ?? 'Semi';
  const periodKey = getQuestPeriodKey(activeTab, gameState.totalDays);
  const daysUntilReset = getQuestDaysUntilReset(activeTab, gameState.totalDays);

  const periodSummary = useMemo(() => {
    if (activeTab === 'daily') {
      return `Hari ke-${periodKey} · Musim ${seasonName} (${gameState.day}/${DAYS_PER_SEASON}) · Reset setiap 1 hari game`;
    }
    if (activeTab === 'weekly') {
      return `Pekan ke-${periodKey} · Reset dalam ${daysUntilReset} hari game (siklus ${QUEST_WEEKLY_DAYS} hari)`;
    }
    return `Siklus 4 Musim ke-${periodKey} · Reset dalam ${daysUntilReset} hari game (siklus ${QUEST_SEASONAL_DAYS} hari)`;
  }, [activeTab, daysUntilReset, gameState.day, periodKey, seasonName]);

  const activeProgressState = questState[activeTab];
  const completedInTab = activeQuests.filter(
    (q) => (activeProgressState.progress[q.metric] || 0) >= q.target
  ).length;

  return (
    <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="w-full max-w-2xl max-h-[88vh] bg-[#F7F1E3] border-2 border-[#D9CCB4] rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-[#EFE6D2] border-b border-[#D9CCB4] px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#4A3728] text-[#FBBF24] flex items-center justify-center shrink-0">
              <ScrollText className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-bold text-[#4A3728] leading-tight truncate">
                Daftar Quest Petualangan
              </h2>
              <p className="text-xs text-[#7A6652] truncate tabular-nums">
                {totalClaimable > 0
                  ? `${totalClaimable} hadiah siap diklaim sekarang`
                  : 'Selesaikan misi untuk memperoleh Koin & item bonus'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onClose();
            }}
            aria-label="Tutup menu Quest"
            className="w-8 h-8 rounded-lg bg-[#FFFDF8] border border-[#D9CCB4] text-[#4A3728] hover:bg-[#EFE6D2] flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 3 Tabs: 1. Quest Harian, 2. Quest Pekanan, 3. Quest Musiman */}
        <div className="px-4 sm:px-5 pt-3 pb-2 bg-[#EFE6D2]/60 border-b border-[#D9CCB4] flex flex-col gap-2.5">
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-1.5 bg-[#E6DAC2] p-1 rounded-xl">
            {TAB_CONFIG.map((tab) => {
              const isSelected = activeTab === tab.id;
              const claimCount = countClaimableQuests(questState, gameState.totalDays, tab.id);
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setActiveTab(tab.id);
                  }}
                  className={`flex-1 px-3 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums flex items-center justify-center gap-1.5 ${
                    isSelected
                      ? 'bg-[#4A3728] text-[#FFFBEB] shadow-xs'
                      : 'text-[#5C4938] hover:bg-[#FFFDF8]/70'
                  }`}
                >
                  <span>{tab.label}</span>
                  {claimCount > 0 && (
                    <span
                      className={`px-1.5 py-0.5 rounded-md text-[10px] font-extrabold ${
                        isSelected ? 'bg-[#2F855A] text-white' : 'bg-[#2F855A] text-white'
                      }`}
                    >
                      {claimCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#5C4938] px-1 tabular-nums">
            <span>{periodSummary}</span>
            <span className="font-bold text-[#4A3728]">
              Selesai: {completedInTab}/{activeQuests.length}
            </span>
          </div>
        </div>

        {/* Quest List */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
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
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EFE6D2] border border-[#D9CCB4] text-[#5C4938] text-xs font-semibold whitespace-nowrap shrink-0">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#2F855A]" />
                        <span>Sudah Diklaim</span>
                      </span>
                    ) : isClaimable ? (
                      <button
                        type="button"
                        onClick={() => onClaimQuest(quest.id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#2F855A] hover:bg-[#276749] text-white text-xs font-bold shadow-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Gift className="w-3.5 h-3.5" />
                        <span>Klaim Hadiah</span>
                      </button>
                    ) : (
                      <span className="inline-flex items-center px-3 py-1.5 rounded-lg bg-[#EFE6D2]/70 border border-[#D9CCB4] text-[#7A6652] text-xs font-semibold whitespace-nowrap shrink-0">
                        Dalam Progres
                      </span>
                    )}
                  </div>
                </div>

                {/* Progress Bar */}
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

                {/* Reward Line */}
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
    </div>
  );
};
