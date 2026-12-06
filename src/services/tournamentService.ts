import {
  PlayerTournamentSessionProgress,
  PvpBattleActionPayload,
  PvpBattlePokemon,
  PvpBattleState,
  TournamentClaimableSession,
  TournamentSessionSnapshot,
} from '../types/game';

const GUEST_ID_KEY = 'dunia_pokemon_tournament_participant_id';

export function getOrCreateTournamentParticipantId(authUid: string | null): string {
  if (authUid) return authUid;
  try {
    const existing = localStorage.getItem(GUEST_ID_KEY);
    if (existing && existing.length >= 6) return existing;
    const created = `guest_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
    localStorage.setItem(GUEST_ID_KEY, created);
    return created;
  } catch {
    return `guest_${Math.random().toString(36).slice(2, 10)}`;
  }
}

async function postJson<T>(url: string, body: Record<string, unknown>): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(typeof data?.error === 'string' ? data.error : 'Gagal menghubungi server turnamen.');
  }
  return data as T;
}

export async function fetchTournamentSnapshot(params: {
  participantId: string;
  displayName: string;
  activeSpeciesId: string;
  clientProgress?: PlayerTournamentSessionProgress | null;
  claimedSessions?: string[];
}): Promise<TournamentSessionSnapshot> {
  return postJson<TournamentSessionSnapshot>('/api/tournament/state', params);
}

export async function registerForTournament(params: {
  participantId: string;
  displayName: string;
  activeSpeciesId: string;
  claimedSessions?: string[];
}): Promise<{
  snapshot: TournamentSessionSnapshot;
  progress: PlayerTournamentSessionProgress;
}> {
  return postJson('/api/tournament/register', params);
}

export async function startTournamentMatch(params: {
  participantId: string;
  displayName: string;
  activeSpeciesId: string;
  team: PvpBattlePokemon[];
  clientProgress?: PlayerTournamentSessionProgress | null;
}): Promise<{
  battleState: PvpBattleState;
  snapshot: TournamentSessionSnapshot;
}> {
  return postJson('/api/tournament/match/start', params);
}

export async function sendTournamentAction(params: {
  roomId: string;
  participantId: string;
  action: PvpBattleActionPayload;
}): Promise<{
  battleState: PvpBattleState;
  progress?: PlayerTournamentSessionProgress;
}> {
  return postJson('/api/tournament/match/action', params);
}

export async function forfeitTournamentMatch(params: {
  roomId: string;
  participantId: string;
}): Promise<{
  battleState: PvpBattleState;
  progress?: PlayerTournamentSessionProgress;
}> {
  return postJson('/api/tournament/match/forfeit', params);
}

export async function claimTournamentPrize(params: {
  participantId: string;
  sessionId: string;
  clientProgress?: PlayerTournamentSessionProgress | null;
  displayName: string;
  activeSpeciesId: string;
}): Promise<{
  claimed: TournamentClaimableSession;
}> {
  return postJson('/api/tournament/claim', params);
}

export async function fetchTournamentHistory(): Promise<{
  archives: Array<{
    sessionId: string;
    label: string;
    startAt: number;
    endAt: number;
    totalParticipants: number;
    topRankings: import('../types/game').TournamentParticipant[];
  }>;
}> {
  const res = await fetch('/api/tournament/history');
  const data = await res.json().catch(() => ({ archives: [] }));
  return data as { archives: any[] };
}
