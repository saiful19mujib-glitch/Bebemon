import { POKEMON_SPECIES } from '../data/gameData';
import {
  AreaId,
  CoopBattleState,
  CoopPartyState,
  DuelInvite,
  OnlinePlayerPresence,
  PokemonInstance,
  PvpBattlePokemon,
  PvpBattleState,
  TradeListing,
  TradeSettlement,
} from '../types/game';

type PvpSocketEvent =
  | { type: 'connected'; uid: string; onlineCount: number }
  | { type: 'disconnected' }
  | { type: 'auth_error'; error: string }
  | { type: 'area_sync'; areaId: AreaId; players: OnlinePlayerPresence[]; onlineCount: number }
  | { type: 'player_moved'; player: OnlinePlayerPresence }
  | { type: 'global_sync'; players: OnlinePlayerPresence[]; onlineCount: number }
  | { type: 'incoming_invite'; invite: DuelInvite }
  | { type: 'invite_sent'; kind?: 'DUEL' | 'COOP'; inviteId: string; targetUid: string; targetName: string }
  | { type: 'invite_declined'; kind?: 'DUEL' | 'COOP'; byName: string }
  | { type: 'invite_expired'; inviteId: string }
  | { type: 'duel_error'; error: string }
  | { type: 'pvp_state'; state: PvpBattleState }
  | { type: 'coop_party_sync'; party: CoopPartyState | null; notice?: string }
  | { type: 'coop_state'; state: CoopBattleState }
  | { type: 'trade_sync'; listings: TradeListing[]; lockedPokemonUids?: string[] }
  | { type: 'trade_settled'; settlements: TradeSettlement[]; notice?: string }
  | { type: 'trade_notice'; message: string };

export function serializeTeamForPvp(team: PokemonInstance[]): PvpBattlePokemon[] {
  return team.slice(0, 6).map((poke) => {
    const sp = POKEMON_SPECIES[poke.speciesId];
    return {
      uid: poke.uid,
      speciesId: poke.speciesId,
      name: poke.nickname?.trim() || sp?.name || poke.speciesId,
      types: sp?.types || ['Normal'],
      level: poke.level,
      hp: poke.maxHp,
      maxHp: poke.maxHp,
      atk: poke.atk,
      def: poke.def,
      spd: poke.spd,
      spritePath: sp?.spritePath || '',
      moves: sp?.moves || [],
    };
  });
}

export function serializeTeamForCoop(team: PokemonInstance[]): PvpBattlePokemon[] {
  return team.slice(0, 6).map((poke) => {
    const sp = POKEMON_SPECIES[poke.speciesId];
    return {
      uid: poke.uid,
      speciesId: poke.speciesId,
      name: poke.nickname?.trim() || sp?.name || poke.speciesId,
      types: sp?.types || ['Normal'],
      level: poke.level,
      hp: poke.hp,
      maxHp: poke.maxHp,
      atk: poke.atk,
      def: poke.def,
      spd: poke.spd,
      spritePath: sp?.spritePath || '',
      moves: sp?.moves || [],
    };
  });
}

type Listener = (ev: PvpSocketEvent) => void;

class PvpSocketClient {
  private ws: WebSocket | null = null;
  private listeners = new Set<Listener>();
  private reconnectTimer: number | null = null;
  private shouldStayConnected = false;
  private latestAuthPayload: (() => Promise<Record<string, unknown> | null>) | null = null;

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(ev: PvpSocketEvent) {
    for (const l of this.listeners) {
      l(ev);
    }
  }

  connect(getAuthPayload: () => Promise<Record<string, unknown> | null>) {
    this.shouldStayConnected = true;
    this.latestAuthPayload = getAuthPayload;
    if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) {
      return;
    }
    this.openSocket();
  }

  disconnect() {
    this.shouldStayConnected = false;
    this.latestAuthPayload = null;
    if (this.reconnectTimer) {
      window.clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.ws) {
      try {
        this.ws.close();
      } catch {
        // ignore
      }
      this.ws = null;
    }
  }

  private openSocket() {
    if (!this.shouldStayConnected) return;
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const url = `${proto}//${window.location.host}/ws`;
    const ws = new WebSocket(url);
    this.ws = ws;

    ws.onopen = async () => {
      if (!this.latestAuthPayload) return;
      const payload = await this.latestAuthPayload();
      if (payload && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ type: 'auth', ...payload }));
      }
    };

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(String(event.data));
        switch (msg.type) {
          case 'auth:ok':
            this.emit({ type: 'connected', uid: msg.uid, onlineCount: msg.onlineCount || 1 });
            break;
          case 'auth:error':
            this.emit({ type: 'auth_error', error: msg.error || 'Gagal autentikasi.' });
            break;
          case 'presence:area_sync':
            this.emit({
              type: 'area_sync',
              areaId: msg.areaId,
              players: msg.players || [],
              onlineCount: msg.onlineCount || 1,
            });
            break;
          case 'presence:moved':
            if (msg.player) {
              this.emit({ type: 'player_moved', player: msg.player });
            }
            break;
          case 'presence:global_sync':
            this.emit({
              type: 'global_sync',
              players: msg.players || [],
              onlineCount: msg.onlineCount || 1,
            });
            break;
          case 'duel:incoming_invite':
            if (msg.invite) {
              this.emit({ type: 'incoming_invite', invite: msg.invite });
            }
            break;
          case 'duel:invite_sent':
            this.emit({
              type: 'invite_sent',
              kind: msg.kind,
              inviteId: msg.inviteId,
              targetUid: msg.targetUid,
              targetName: msg.targetName,
            });
            break;
          case 'duel:declined':
            this.emit({
              type: 'invite_declined',
              kind: msg.kind,
              byName: msg.byName || 'Lawan',
            });
            break;
          case 'duel:expired':
            this.emit({ type: 'invite_expired', inviteId: msg.inviteId });
            break;
          case 'duel:error':
            this.emit({ type: 'duel_error', error: msg.error || 'Gagal duel.' });
            break;
          case 'pvp:state':
            if (msg.state) {
              this.emit({ type: 'pvp_state', state: msg.state });
            }
            break;
          case 'coop:party_sync':
            this.emit({
              type: 'coop_party_sync',
              party: msg.party || null,
              notice: msg.notice,
            });
            break;
          case 'coop:state':
            if (msg.state) {
              this.emit({ type: 'coop_state', state: msg.state });
            }
            break;
          case 'trade:sync':
            this.emit({
              type: 'trade_sync',
              listings: Array.isArray(msg.listings) ? msg.listings : [],
              lockedPokemonUids: Array.isArray(msg.lockedPokemonUids)
                ? msg.lockedPokemonUids.map(String)
                : undefined,
            });
            break;
          case 'trade:settled':
            this.emit({
              type: 'trade_settled',
              settlements: Array.isArray(msg.settlements) ? msg.settlements : [],
              notice: typeof msg.notice === 'string' ? msg.notice : undefined,
            });
            break;
          case 'trade:notice':
            if (typeof msg.message === 'string' && msg.message) {
              this.emit({ type: 'trade_notice', message: msg.message });
            }
            break;
        }
      } catch {
        // ignore malformed message
      }
    };

    ws.onclose = () => {
      if (this.ws === ws) {
        this.ws = null;
      }
      this.emit({ type: 'disconnected' });
      if (this.shouldStayConnected) {
        if (this.reconnectTimer) window.clearTimeout(this.reconnectTimer);
        this.reconnectTimer = window.setTimeout(() => this.openSocket(), 2500);
      }
    };
  }

  send(payload: Record<string, unknown>) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(payload));
    }
  }
}

export const pvpSocket = new PvpSocketClient();
