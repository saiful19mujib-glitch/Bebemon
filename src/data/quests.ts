import {
  BallId,
  GameStateData,
  ImproveCardId,
  QuestDef,
  QuestMetric,
  QuestPeriod,
  QuestPeriodProgress,
  QuestState,
} from '../types/game';

export const QUEST_WEEKLY_DAYS = 7;
export const QUEST_SEASONAL_DAYS = 84; // 4 musim × 21 hari

export const QUEST_DEFS: QuestDef[] = [
  // 1. Quest Harian (Reset setiap 1 hari game)
  {
    id: 'daily_forage_5',
    period: 'daily',
    title: 'Foraging Berry',
    description: 'Petik Berry dari semak liar di peta sebanyak 5 pcs.',
    metric: 'forage_berry',
    target: 5,
    reward: {
      coins: 500,
      balls: { poke_ball: 3 },
    },
  },
  {
    id: 'daily_catch_1',
    period: 'daily',
    title: 'Menangkap Pokémon',
    description: 'Tangkap Pokémon liar (Solo atau Tim 2v2) sebanyak 1 pcs.',
    metric: 'catch_pokemon',
    target: 1,
    reward: {
      coins: 800,
      balls: { ultra_ball: 2 },
    },
  },
  {
    id: 'daily_farm_5',
    period: 'daily',
    title: 'Bertani di Kebun',
    description: 'Tanam, siram, atau panen tanaman kebun minimal 5 petak.',
    metric: 'farm_action',
    target: 5,
    reward: {
      coins: 600,
      seeds: { sitrus: 3 },
    },
  },
  {
    id: 'daily_battle_3',
    period: 'daily',
    title: 'Petarung Harian',
    description: 'Menangkan pertarungan (Liar, Tim 2v2, PvP, atau Turnamen) sebanyak 3×.',
    metric: 'battle_win',
    target: 3,
    reward: {
      coins: 1000,
      berries: { sitrus: 2 },
    },
  },

  // 2. Quest Pekanan (Reset setiap 7 hari game / 1 pekan)
  {
    id: 'weekly_forage_25',
    period: 'weekly',
    title: 'Penjelajah Semak Pekanan',
    description: 'Petik Berry dari semak liar sebanyak 25 pcs dalam 1 pekan.',
    metric: 'forage_berry',
    target: 25,
    reward: {
      coins: 3500,
      balls: { ultra_ball: 5 },
    },
  },
  {
    id: 'weekly_catch_5',
    period: 'weekly',
    title: 'Kolektor Pekanan',
    description: 'Tangkap Pokémon liar sebanyak 5 pcs dalam 1 pekan.',
    metric: 'catch_pokemon',
    target: 5,
    reward: {
      coins: 5000,
      balls: { master_ball: 1 },
    },
  },
  {
    id: 'weekly_farm_30',
    period: 'weekly',
    title: 'Pengelola Lahan Pekanan',
    description: 'Tanam, siram, atau panen tanaman kebun minimal 30 petak.',
    metric: 'farm_action',
    target: 30,
    reward: {
      coins: 4000,
      seeds: { es_abadi: 5 },
    },
  },
  {
    id: 'weekly_battle_12',
    period: 'weekly',
    title: 'Petarung Pekanan',
    description: 'Menangkan 12× pertarungan (Liar, Tim 2v2, PvP, atau Turnamen).',
    metric: 'battle_win',
    target: 12,
    reward: {
      coins: 6000,
      berries: { es_abadi: 3 },
    },
  },
  {
    id: 'weekly_improve_3',
    period: 'weekly',
    title: 'Kebangkitan Kekuatan',
    description: 'Aktifkan Mode Improve (Fusion, Mega, atau Hyper Card) sebanyak 3×.',
    metric: 'use_improve',
    target: 3,
    reward: {
      coins: 7500,
      cards: { fusion_card: 1 },
    },
  },

  // 3. Quest Musiman (Reset setiap 4 musim / 84 hari game)
  {
    id: 'seasonal_forage_80',
    period: 'seasonal',
    title: 'Master Penjelajah Musim',
    description: 'Petik Berry dari semak liar sebanyak 80 pcs dalam 1 siklus 4 musim.',
    metric: 'forage_berry',
    target: 80,
    reward: {
      coins: 12000,
      berries: { es_abadi: 5 },
    },
  },
  {
    id: 'seasonal_catch_18',
    period: 'seasonal',
    title: 'Master Penangkap Musim',
    description: 'Tangkap Pokémon sebanyak 18 pcs selama 1 siklus 4 musim.',
    metric: 'catch_pokemon',
    target: 18,
    reward: {
      coins: 15000,
      balls: { master_ball: 3 },
    },
  },
  {
    id: 'seasonal_farm_100',
    period: 'seasonal',
    title: 'Agronomis Kerajaan',
    description: 'Tanam, siram, atau panen tanaman kebun minimal 100 petak.',
    metric: 'farm_action',
    target: 100,
    reward: {
      coins: 14000,
      seeds: { es_abadi: 10 },
    },
  },
  {
    id: 'seasonal_battle_40',
    period: 'seasonal',
    title: 'Juara Medan Tempur',
    description: 'Menangkan 40× pertarungan selama 1 siklus 4 musim.',
    metric: 'battle_win',
    target: 40,
    reward: {
      coins: 20000,
      cards: { mega_card: 1 },
    },
  },
  {
    id: 'seasonal_train_10',
    period: 'seasonal',
    title: 'Pembina Tim Sejati',
    description: 'Selesaikan Latihan EXP di Rumah Player sebanyak 10×.',
    metric: 'train_exp',
    target: 10,
    reward: {
      coins: 12000,
      cards: { hyper_card: 1 },
    },
  },
];

const QUEST_ID_TO_PERIOD: Record<string, QuestPeriod> = QUEST_DEFS.reduce((acc, q) => {
  acc[q.id] = q.period;
  return acc;
}, {} as Record<string, QuestPeriod>);

export function getQuestPeriodKey(period: QuestPeriod, totalDays: number): number {
  const safeDays = Math.max(1, Math.floor(Number(totalDays) || 1));
  if (period === 'daily') return safeDays;
  if (period === 'weekly') return Math.floor((safeDays - 1) / QUEST_WEEKLY_DAYS) + 1;
  return Math.floor((safeDays - 1) / QUEST_SEASONAL_DAYS) + 1;
}

export function getQuestDaysUntilReset(period: QuestPeriod, totalDays: number): number {
  const safeDays = Math.max(1, Math.floor(Number(totalDays) || 1));
  if (period === 'daily') return 1;
  if (period === 'weekly') return QUEST_WEEKLY_DAYS - ((safeDays - 1) % QUEST_WEEKLY_DAYS);
  return QUEST_SEASONAL_DAYS - ((safeDays - 1) % QUEST_SEASONAL_DAYS);
}

function createPeriodProgress(periodKey: number): QuestPeriodProgress {
  return {
    periodKey,
    progress: {},
    claimedIds: [],
  };
}

export function createInitialQuestState(totalDays = 1): QuestState {
  return {
    daily: createPeriodProgress(getQuestPeriodKey('daily', totalDays)),
    weekly: createPeriodProgress(getQuestPeriodKey('weekly', totalDays)),
    seasonal: createPeriodProgress(getQuestPeriodKey('seasonal', totalDays)),
  };
}

function sanitizePeriodProgress(
  raw: QuestPeriodProgress | undefined,
  period: QuestPeriod,
  expectedKey: number
): QuestPeriodProgress {
  if (!raw || typeof raw.periodKey !== 'number' || raw.periodKey !== expectedKey) {
    return createPeriodProgress(expectedKey);
  }
  const cleanProgress: Partial<Record<QuestMetric, number>> = {};
  if (raw.progress && typeof raw.progress === 'object') {
    for (const [k, v] of Object.entries(raw.progress)) {
      const n = Math.max(0, Math.floor(Number(v) || 0));
      if (n > 0) {
        cleanProgress[k as QuestMetric] = n;
      }
    }
  }
  const claimedSet = new Set<string>();
  if (Array.isArray(raw.claimedIds)) {
    for (const id of raw.claimedIds) {
      if (typeof id === 'string' && QUEST_ID_TO_PERIOD[id] === period) {
        claimedSet.add(id);
      }
    }
  }
  return {
    periodKey: expectedKey,
    progress: cleanProgress,
    claimedIds: Array.from(claimedSet),
  };
}

export function syncQuestState(raw: QuestState | undefined | null, totalDays: number): QuestState {
  return {
    daily: sanitizePeriodProgress(raw?.daily, 'daily', getQuestPeriodKey('daily', totalDays)),
    weekly: sanitizePeriodProgress(raw?.weekly, 'weekly', getQuestPeriodKey('weekly', totalDays)),
    seasonal: sanitizePeriodProgress(raw?.seasonal, 'seasonal', getQuestPeriodKey('seasonal', totalDays)),
  };
}

export function incrementQuestProgress(
  raw: QuestState | undefined | null,
  totalDays: number,
  deltas: Partial<Record<QuestMetric, number>>
): QuestState {
  const synced = syncQuestState(raw, totalDays);
  const validEntries = Object.entries(deltas).filter(([, v]) => (Number(v) || 0) > 0) as Array<
    [QuestMetric, number]
  >;
  if (validEntries.length === 0) return synced;

  const applyToPeriod = (p: QuestPeriodProgress): QuestPeriodProgress => {
    const nextProg = { ...p.progress };
    for (const [metric, delta] of validEntries) {
      const add = Math.max(0, Math.floor(delta));
      if (add > 0) {
        nextProg[metric] = (nextProg[metric] || 0) + add;
      }
    }
    return { ...p, progress: nextProg };
  };

  return {
    daily: applyToPeriod(synced.daily),
    weekly: applyToPeriod(synced.weekly),
    seasonal: applyToPeriod(synced.seasonal),
  };
}

export function countClaimableQuests(
  raw: QuestState | undefined | null,
  totalDays: number,
  periodFilter?: QuestPeriod
): number {
  const synced = syncQuestState(raw, totalDays);
  let count = 0;
  for (const q of QUEST_DEFS) {
    if (periodFilter && q.period !== periodFilter) continue;
    const pState = synced[q.period];
    const current = pState.progress[q.metric] || 0;
    if (current >= q.target && !pState.claimedIds.includes(q.id)) {
      count += 1;
    }
  }
  return count;
}

export function claimQuestReward(
  state: GameStateData,
  questId: string
): { nextState: GameStateData; quest: QuestDef } | null {
  const quest = QUEST_DEFS.find((q) => q.id === questId);
  if (!quest) return null;

  const synced = syncQuestState(state.quests, state.totalDays);
  const periodState = synced[quest.period];
  const current = periodState.progress[quest.metric] || 0;
  if (current < quest.target || periodState.claimedIds.includes(quest.id)) {
    return null;
  }

  const nextQuests: QuestState = {
    ...synced,
    [quest.period]: {
      ...periodState,
      claimedIds: [...periodState.claimedIds, quest.id],
    },
  };

  const nextBalls: Record<BallId, number> = {
    poke_ball: state.bag.balls.poke_ball || 0,
    ultra_ball: state.bag.balls.ultra_ball || 0,
    master_ball: state.bag.balls.master_ball || 0,
  };
  if (quest.reward.balls) {
    for (const [ballId, qty] of Object.entries(quest.reward.balls)) {
      const add = Math.max(0, Math.floor(Number(qty) || 0));
      if (add > 0) {
        nextBalls[ballId as BallId] = (nextBalls[ballId as BallId] || 0) + add;
      }
    }
  }

  const nextBerries = { ...state.bag.berries };
  if (quest.reward.berries) {
    for (const [berryId, qty] of Object.entries(quest.reward.berries)) {
      const add = Math.max(0, Math.floor(Number(qty) || 0));
      if (add > 0) {
        nextBerries[berryId] = (nextBerries[berryId] || 0) + add;
      }
    }
  }

  const nextSeeds = { ...state.bag.seeds };
  if (quest.reward.seeds) {
    for (const [seedId, qty] of Object.entries(quest.reward.seeds)) {
      const add = Math.max(0, Math.floor(Number(qty) || 0));
      if (add > 0) {
        nextSeeds[seedId] = (nextSeeds[seedId] || 0) + add;
      }
    }
  }

  const nextCards: Record<ImproveCardId, number> = {
    fusion_card: state.bag.cards?.fusion_card || 0,
    mega_card: state.bag.cards?.mega_card || 0,
    hyper_card: state.bag.cards?.hyper_card || 0,
  };
  if (quest.reward.cards) {
    for (const [cardId, qty] of Object.entries(quest.reward.cards)) {
      const cardCount = Math.max(0, Math.floor(Number(qty) || 0));
      if (cardCount > 0) {
        nextCards[cardId as ImproveCardId] = (nextCards[cardId as ImproveCardId] || 0) + cardCount * 10;
      }
    }
  }

  const nextState: GameStateData = {
    ...state,
    coins: state.coins + quest.reward.coins,
    quests: nextQuests,
    bag: {
      ...state.bag,
      balls: nextBalls,
      berries: nextBerries,
      seeds: nextSeeds,
      cards: nextCards,
    },
  };

  return { nextState, quest };
}
