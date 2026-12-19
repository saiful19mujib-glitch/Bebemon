import express from 'express';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { WebSocket, WebSocketServer } from 'ws';
import {
  BERRY_MAP,
  clampPokemonLevel,
  POKEMON_SPECIES,
} from './src/data/gameData';
import {
  getTradeAdminFee,
  getTradeCategoryForSpecies,
} from './src/shared/tradeRules';
import {
  BALL_CATCH_INFO,
  buildCoopWildEnemy,
  buildRandomTournamentAiTeam,
  getCatchProbability,
  pickRandomAreaWildSpecies,
} from './src/shared/coopCatalog';
import {
  applyDamageToStageTarget,
  applyRemoteBerryHeal,
  computeEloDelta,
  computePvpDamage,
  computePvpEffectiveness,
  createDefaultRemoteImproveState,
  getEffectiveStagePokemon,
  resetImproveOnSwitch,
  sanitizeAndApplyRemoteImprove,
} from './src/shared/pvpRules';
import {
  TOURNAMENT_BOT_COUNT,
  TOURNAMENT_CYCLE_DURATION_MS,
  TOURNAMENT_MAX_MATCHES,
  TOURNAMENT_MAX_TURNS,
  TOURNAMENT_POINTS_DRAW,
  TOURNAMENT_POINTS_LOSS,
  TOURNAMENT_POINTS_WIN,
  generateTournamentBots,
  getTournamentWindow,
  getWindowForSessionStart,
  rankTournamentParticipants,
} from './src/shared/tournamentRules';
import {
  AreaId,
  BallId,
  CoopBattleActionPayload,
  CoopBattleMemberState,
  CoopBattleState,
  CoopPartyState,
  CoopTurnEvent,
  CoopWildEnemyState,
  MoveDef,
  OnlinePlayerPresence,
  PlayerTournamentSessionProgress,
  PokemonInstance,
  PvpBattleActionPayload,
  PvpBattlePokemon,
  PvpBattleState,
  PvpTurnEvent,
  RemoteSideImproveState,
  TournamentClaimableSession,
  TournamentParticipant,
  TournamentSessionSnapshot,
  TradeListing,
  TradeOffer,
  TradeSettlement,
  TrainerCharacterId,
} from './src/types/game';

function parseCliArgs() {
  const args = process.argv.slice(2);
  let port = Number(process.env.PORT) || 3000;
  let host = process.env.HOST || '0.0.0.0';
  for (let i = 0; i < args.length; i++) {
    if ((args[i] === '--port' || args[i] === '-p') && args[i + 1]) {
      const p = Number(args[i + 1]);
      if (!isNaN(p) && p > 0) port = p;
      i++;
    } else if ((args[i] === '--host' || args[i] === '-h') && args[i + 1]) {
      host = args[i + 1];
      i++;
    }
  }
  return { port, host };
}

const { port: PORT, host: HOST } = parseCliArgs();
const TURN_TIMEOUT_MS = 25000;
const INVITE_TIMEOUT_MS = 20000;

interface FirebaseConfigShape {
  projectId?: string;
}

function loadFirebaseProjectId(): string | undefined {
  try {
    const raw = fs.readFileSync(path.resolve(process.cwd(), 'firebase-applet-config.json'), 'utf8');
    const parsed = JSON.parse(raw) as FirebaseConfigShape;
    return parsed.projectId;
  } catch {
    return undefined;
  }
}

const projectId = loadFirebaseProjectId();
const adminApp =
  getApps().length > 0
    ? getApp()
    : initializeApp(projectId ? { projectId } : undefined);
const adminAuth = getAuth(adminApp);

interface ConnectedPlayer {
  uid: string;
  ws: WebSocket;
  displayName: string;
  characterId: TrainerCharacterId;
  photoUrl?: string;
  areaId: AreaId;
  x: number;
  y: number;
  facing: 'down' | 'up' | 'left' | 'right';
  pvpRating: number;
  wins: number;
  losses: number;
  activeSpeciesId: string;
  activeUid: string;
  team: PvpBattlePokemon[];
  coopTeam: PvpBattlePokemon[];
  balls: Record<BallId, number>;
  status: 'IDLE' | 'IN_BATTLE' | 'IN_COOP_BATTLE';
  roomId: string | null;
  partyId: string | null;
  coopRoomId: string | null;
}

interface PendingInvite {
  inviteId: string;
  kind: 'DUEL' | 'COOP';
  fromUid: string;
  toUid: string;
  expiresAt: number;
}

interface CoopParty {
  partyId: string;
  leaderUid: string;
  memberUids: [string, string];
}

type CoopPendingAction = null | CoopBattleActionPayload;

interface CoopRoomMember {
  uid: string;
  displayName: string;
  activeIndex: number;
  team: PvpBattlePokemon[];
  improve: RemoteSideImproveState;
  balls: Record<BallId, number>;
  pendingAction: CoopPendingAction;
  needSwitchOnly: boolean;
  expGained: number;
  coinsGained: number;
  caughtEnemies: Array<{ speciesId: string; level: number; areaId: AreaId }>;
}

interface CoopRoom {
  roomId: string;
  partyId: string;
  areaId: AreaId;
  turnNumber: number;
  phase: 'CHOOSING' | 'ENDED';
  outcome?: 'VICTORY' | 'DEFEAT' | 'FLED';
  turnDeadlineAt: number;
  members: [CoopRoomMember, CoopRoomMember];
  enemies: [CoopWildEnemyState, CoopWildEnemyState];
  events: CoopTurnEvent[];
  logMessage: string;
  endReason?: string;
  ballsConsumedByUid: Record<string, Partial<Record<BallId, number>>>;
}

type PvpPendingAction = null | PvpBattleActionPayload;

interface PvpRoomSide {
  uid: string;
  displayName: string;
  pvpRating: number;
  activeIndex: number;
  team: PvpBattlePokemon[];
  improve: RemoteSideImproveState;
  pendingAction: PvpPendingAction;
  needSwitchOnly: boolean;
}

interface PvpRoom {
  roomId: string;
  turnNumber: number;
  phase: 'CHOOSING' | 'ENDED';
  turnDeadlineAt: number;
  sides: [PvpRoomSide, PvpRoomSide];
  events: PvpTurnEvent[];
  logMessage: string;
  winnerUid: string | null;
  ratingDeltaByUid: Record<string, number>;
  endReason?: string;
}

const players = new Map<string, ConnectedPlayer>();
const invites = new Map<string, PendingInvite>();
const rooms = new Map<string, PvpRoom>();
const parties = new Map<string, CoopParty>();
const coopRooms = new Map<string, CoopRoom>();

function sanitizeBalls(rawBalls: unknown): Record<BallId, number> {
  const b = (rawBalls && typeof rawBalls === 'object' ? rawBalls : {}) as Partial<Record<BallId, unknown>>;
  return {
    poke_ball: Math.max(0, Math.min(999, Math.round(Number(b.poke_ball) || 0))),
    ultra_ball: Math.max(0, Math.min(999, Math.round(Number(b.ultra_ball) || 0))),
    master_ball: Math.max(0, Math.min(999, Math.round(Number(b.master_ball) || 0))),
  };
}

function sanitizeTeam(rawTeam: unknown, preserveCurrentHp = false): PvpBattlePokemon[] {
  if (!Array.isArray(rawTeam)) return [];
  const sanitized: PvpBattlePokemon[] = [];
  for (const item of rawTeam.slice(0, 6)) {
    if (!item || typeof item !== 'object') continue;
    const p = item as Partial<PvpBattlePokemon>;
    const maxHp = Math.max(30, Math.min(2500, Math.round(Number(p.maxHp) || 100)));
    const rawMoves = Array.isArray(p.moves) ? p.moves.slice(0, 4) : [];
    const moves: MoveDef[] = rawMoves
      .filter((m): m is MoveDef => Boolean(m && typeof m.name === 'string'))
      .map((m) => ({
        id: String(m.id || 'tackle'),
        name: String(m.name).slice(0, 32),
        type: m.type || 'Normal',
        power: Math.max(20, Math.min(180, Math.round(Number(m.power) || 55))),
        accuracy: Math.max(50, Math.min(100, Math.round(Number(m.accuracy) || 95))),
        description: String(m.description || '').slice(0, 120),
      }));
    if (moves.length === 0) {
      moves.push({
        id: 'serangan_dasar',
        name: 'Serangan Kilat',
        type: 'Normal',
        power: 55,
        accuracy: 100,
        description: 'Serangan standar cepat.',
      });
    }
    const hpVal = preserveCurrentHp
      ? Math.max(0, Math.min(maxHp, Math.round(p.hp !== undefined ? Number(p.hp) : maxHp)))
      : maxHp;
    sanitized.push({
      uid: String(p.uid || `poke_${sanitized.length}`),
      speciesId: String(p.speciesId || 'celebi').slice(0, 40),
      name: String(p.name || 'Pokémon').slice(0, 30),
      types: Array.isArray(p.types) && p.types.length > 0 ? p.types.slice(0, 2) : ['Normal'],
      level: Math.max(5, Math.min(80, Math.round(Number(p.level) || 25))),
      hp: hpVal,
      maxHp,
      atk: Math.max(10, Math.min(900, Math.round(Number(p.atk) || 60))),
      def: Math.max(10, Math.min(900, Math.round(Number(p.def) || 60))),
      spd: Math.max(10, Math.min(900, Math.round(Number(p.spd) || 60))),
      spritePath: String(p.spritePath || ''),
      moves,
    });
  }
  return sanitized;
}

function sendJson(ws: WebSocket | undefined, payload: unknown) {
  if (!ws || ws.readyState !== WebSocket.OPEN) return;
  ws.send(JSON.stringify(payload));
}

function toPresence(p: ConnectedPlayer): OnlinePlayerPresence {
  return {
    uid: p.uid,
    displayName: p.displayName,
    characterId: p.characterId,
    photoUrl: p.photoUrl,
    areaId: p.areaId,
    x: p.x,
    y: p.y,
    facing: p.facing,
    pvpRating: p.pvpRating,
    wins: p.wins,
    losses: p.losses,
    activeSpeciesId: p.activeSpeciesId,
    teamCount: Math.max(1, p.team.length),
    status: p.status,
    partyId: p.partyId,
  };
}

function broadcastAreaPresence(areaId: AreaId) {
  const inArea: OnlinePlayerPresence[] = [];
  for (const p of players.values()) {
    if (p.areaId === areaId) {
      inArea.push(toPresence(p));
    }
  }
  for (const p of players.values()) {
    if (p.areaId === areaId) {
      sendJson(p.ws, {
        type: 'presence:area_sync',
        areaId,
        players: inArea.filter((other) => other.uid !== p.uid),
        onlineCount: players.size,
      });
    }
  }
}

function broadcastGlobalOnlineList() {
  const all = Array.from(players.values()).map(toPresence);
  for (const p of players.values()) {
    sendJson(p.ws, {
      type: 'presence:global_sync',
      players: all.filter((other) => other.uid !== p.uid),
      onlineCount: players.size,
    });
  }
}

function buildPvpStateFor(room: PvpRoom, viewerUid: string): PvpBattleState {
  const selfSide = room.sides[0].uid === viewerUid ? room.sides[0] : room.sides[1];
  const oppSide = room.sides[0].uid === viewerUid ? room.sides[1] : room.sides[0];

  const mapAction = (side: PvpRoomSide): 'NONE' | 'READY' | 'NEED_SWITCH' => {
    if (side.needSwitchOnly && !side.pendingAction) return 'NEED_SWITCH';
    if (side.pendingAction) return 'READY';
    return 'NONE';
  };

  return {
    roomId: room.roomId,
    turnNumber: room.turnNumber,
    phase: room.phase === 'ENDED' ? 'ENDED' : 'CHOOSING',
    turnDeadlineAt: room.turnDeadlineAt,
    self: {
      uid: selfSide.uid,
      displayName: selfSide.displayName,
      pvpRating: selfSide.pvpRating,
      activeIndex: selfSide.activeIndex,
      team: selfSide.team,
      submittedAction: mapAction(selfSide),
      improve: selfSide.improve,
    },
    opponent: {
      uid: oppSide.uid,
      displayName: oppSide.displayName,
      pvpRating: oppSide.pvpRating,
      activeIndex: oppSide.activeIndex,
      team: oppSide.team,
      submittedAction: mapAction(oppSide),
      improve: oppSide.improve,
    },
    events: room.events,
    logMessage: room.logMessage,
    winnerUid: room.winnerUid,
    ratingDeltaSelf: room.ratingDeltaByUid[viewerUid] ?? 0,
    endReason: room.endReason,
  };
}

function emitRoomState(room: PvpRoom) {
  for (const side of room.sides) {
    const p = players.get(side.uid);
    if (p) {
      sendJson(p.ws, {
        type: 'pvp:state',
        state: buildPvpStateFor(room, side.uid),
      });
    }
  }
}

function finishPvpRoom(room: PvpRoom, winnerUid: string, reason: string) {
  room.phase = 'ENDED';
  room.winnerUid = winnerUid;
  room.endReason = reason;

  const winnerSide = room.sides.find((s) => s.uid === winnerUid) || room.sides[0];
  const loserSide = room.sides.find((s) => s.uid !== winnerUid) || room.sides[1];
  const { winnerGain, loserLoss } = computeEloDelta(winnerSide.pvpRating, loserSide.pvpRating);

  room.ratingDeltaByUid = {
    [winnerSide.uid]: winnerGain,
    [loserSide.uid]: -loserLoss,
  };
  room.logMessage = `${winnerSide.displayName} memenangkan duel PvP! (${reason})`;

  for (const side of room.sides) {
    const p = players.get(side.uid);
    if (p) {
      p.status = 'IDLE';
      p.roomId = null;
      if (side.uid === winnerSide.uid) {
        p.pvpRating = Math.min(5000, p.pvpRating + winnerGain);
        p.wins += 1;
      } else {
        p.pvpRating = Math.max(0, p.pvpRating - loserLoss);
        p.losses += 1;
      }
      broadcastAreaPresence(p.areaId);
    }
  }

  emitRoomState(room);
  broadcastGlobalOnlineList();
  setTimeout(() => {
    rooms.delete(room.roomId);
  }, 15000);
}

function formatPvpTurnEvent(ev: PvpTurnEvent): string {
  if (ev.kind === 'SWITCH') return `${ev.actorName} mengirim ${ev.switchedToName}.`;
  if (ev.kind === 'IMPROVE') return `${ev.actorName} mengaktifkan ${ev.improveLabel}!`;
  if (ev.kind === 'USE_BERRY') {
    return `${ev.actorName} memakai ${ev.berryName} pada ${ev.switchedToName} (+${ev.healAmount ?? 0} HP).`;
  }
  return `${ev.actorName} memakai ${ev.moveName} (-${ev.damage} HP${ev.effectivenessLabel ? `, ${ev.effectivenessLabel}` : ''}).`;
}

function resolvePvpTurn(room: PvpRoom) {
  if (room.phase !== 'CHOOSING') return;
  const [s0, s1] = room.sides;
  const events: PvpTurnEvent[] = [];

  // Handle forced-switch-only turn if one side had fainted
  if (s0.needSwitchOnly || s1.needSwitchOnly) {
    for (const side of room.sides) {
      if (side.needSwitchOnly) {
        let nextIdx = side.team.findIndex((p) => p.hp > 0);
        if (side.pendingAction?.kind === 'SWITCH') {
          const candidate = side.team[side.pendingAction.targetIndex];
          if (candidate && candidate.hp > 0) {
            nextIdx = side.pendingAction.targetIndex;
          }
        }
        if (nextIdx >= 0) {
          side.activeIndex = nextIdx;
          side.improve = resetImproveOnSwitch(side.improve);
          events.push({
            actorUid: side.uid,
            actorName: side.displayName,
            kind: 'SWITCH',
            switchedToName: side.team[nextIdx].name,
          });
        }
      }
      side.pendingAction = null;
      side.needSwitchOnly = false;
    }

    room.events = events;
    room.turnNumber += 1;
    room.turnDeadlineAt = Date.now() + TURN_TIMEOUT_MS;
    room.logMessage = events
      .map((e) => `${e.actorName} mengirim ${e.switchedToName}!`)
      .join(' ');
    emitRoomState(room);
    return;
  }

  // Fill defaults for any side that timed out
  for (const side of room.sides) {
    if (!side.pendingAction) {
      const stageActive = getEffectiveStagePokemon(side.team, side.activeIndex, side.improve).pokemon;
      if (stageActive && stageActive.hp > 0) {
        side.pendingAction = { kind: 'MOVE', moveIndex: 0 };
      } else {
        const aliveIdx = side.team.findIndex((p) => p.hp > 0);
        if (aliveIdx >= 0) {
          side.pendingAction = { kind: 'SWITCH', targetIndex: aliveIdx };
        }
      }
    }
  }

  // 1. Resolve voluntary switches first
  for (const side of room.sides) {
    if (side.pendingAction?.kind === 'SWITCH') {
      const target = side.team[side.pendingAction.targetIndex];
      if (target && target.hp > 0 && side.pendingAction.targetIndex !== side.activeIndex) {
        side.activeIndex = side.pendingAction.targetIndex;
        side.improve = resetImproveOnSwitch(side.improve);
        events.push({
          actorUid: side.uid,
          actorName: side.displayName,
          kind: 'SWITCH',
          switchedToName: target.name,
        });
      }
    }
  }

  // 2. Resolve Improve actions (Mega, Fusion, Hyper)
  for (const side of room.sides) {
    if (side.pendingAction?.kind === 'IMPROVE') {
      const res = sanitizeAndApplyRemoteImprove(
        side.team,
        side.activeIndex,
        side.improve,
        side.pendingAction
      );
      if (res.ok) {
        side.improve = res.nextImprove;
        events.push({
          actorUid: side.uid,
          actorName: side.displayName,
          kind: 'IMPROVE',
          improveLabel: res.improveLabel,
        });
      }
    }
  }

  // 3. Resolve Berry healing actions
  for (const side of room.sides) {
    if (side.pendingAction?.kind === 'USE_BERRY') {
      const res = applyRemoteBerryHeal(
        side.team,
        side.activeIndex,
        side.improve,
        side.pendingAction.berryId
      );
      if (res.ok) {
        events.push({
          actorUid: side.uid,
          actorName: side.displayName,
          kind: 'USE_BERRY',
          berryName: res.berryName,
          healAmount: res.healAmount,
          switchedToName: res.targetName,
        });
      }
    }
  }

  // 4. Determine move order by speed of effective stage Pokemon
  const attackers: Array<{ side: PvpRoomSide; opp: PvpRoomSide; moveIndex: number }> = [];
  if (s0.pendingAction?.kind === 'MOVE' && s0.pendingAction.moveIndex >= 0) {
    attackers.push({ side: s0, opp: s1, moveIndex: s0.pendingAction.moveIndex });
  }
  if (s1.pendingAction?.kind === 'MOVE' && s1.pendingAction.moveIndex >= 0) {
    attackers.push({ side: s1, opp: s0, moveIndex: s1.pendingAction.moveIndex });
  }

  attackers.sort((a, b) => {
    const spdA =
      getEffectiveStagePokemon(a.side.team, a.side.activeIndex, a.side.improve).pokemon?.spd ?? 0;
    const spdB =
      getEffectiveStagePokemon(b.side.team, b.side.activeIndex, b.side.improve).pokemon?.spd ?? 0;
    if (spdB !== spdA) return spdB - spdA;
    return Math.random() - 0.5;
  });

  for (const act of attackers) {
    const atkPoke = getEffectiveStagePokemon(
      act.side.team,
      act.side.activeIndex,
      act.side.improve
    ).pokemon;
    if (!atkPoke || atkPoke.hp <= 0) continue;

    const move = atkPoke.moves[act.moveIndex] || atkPoke.moves[0];
    const defPoke = getEffectiveStagePokemon(
      act.opp.team,
      act.opp.activeIndex,
      act.opp.improve
    ).pokemon;
    if (!defPoke || defPoke.hp <= 0) continue;

    const { damage, effectivenessLabel } = computePvpDamage(atkPoke, move, defPoke);
    const dmgRes = applyDamageToStageTarget(
      act.opp.team,
      act.opp.activeIndex,
      act.opp.improve,
      damage
    );

    events.push({
      actorUid: act.side.uid,
      actorName: act.side.displayName,
      kind: 'ATTACK',
      moveName: move.name,
      damage,
      effectivenessLabel,
      targetUid: act.opp.uid,
      targetRemainingHp: dmgRes.targetRemainingHp,
      fainted: dmgRes.fainted,
    });

    if (dmgRes.revertedToName) {
      events.push({
        actorUid: act.opp.uid,
        actorName: act.opp.displayName,
        kind: 'SWITCH',
        switchedToName: dmgRes.revertedToName,
      });
    }
  }

  room.events = events;

  // Check defeat
  const s0Alive = s0.team.some((p) => p.hp > 0);
  const s1Alive = s1.team.some((p) => p.hp > 0);

  if (!s0Alive && !s1Alive) {
    const firstAttackerUid = events.find((e) => e.kind === 'ATTACK')?.actorUid || s0.uid;
    finishPvpRoom(room, firstAttackerUid, 'Seluruh Pokémon lawan tumbang!');
    return;
  }
  if (!s0Alive) {
    finishPvpRoom(room, s1.uid, 'Seluruh Pokémon lawan tumbang!');
    return;
  }
  if (!s1Alive) {
    finishPvpRoom(room, s0.uid, 'Seluruh Pokémon lawan tumbang!');
    return;
  }

  // Check if either active fainted and needs switch
  const s0Fainted = (getEffectiveStagePokemon(s0.team, s0.activeIndex, s0.improve).pokemon?.hp ?? 0) <= 0;
  const s1Fainted = (getEffectiveStagePokemon(s1.team, s1.activeIndex, s1.improve).pokemon?.hp ?? 0) <= 0;

  s0.pendingAction = null;
  s1.pendingAction = null;

  if (s0Fainted || s1Fainted) {
    s0.needSwitchOnly = s0Fainted;
    s1.needSwitchOnly = s1Fainted;
    if (!s0Fainted) s0.pendingAction = { kind: 'MOVE', moveIndex: -1 };
    if (!s1Fainted) s1.pendingAction = { kind: 'MOVE', moveIndex: -1 };
  } else {
    s0.needSwitchOnly = false;
    s1.needSwitchOnly = false;
  }

  room.turnNumber += 1;
  room.turnDeadlineAt = Date.now() + TURN_TIMEOUT_MS;
  const eventLog = events.map(formatPvpTurnEvent).join(' ');
  room.logMessage = eventLog.trim() || `Giliran ${room.turnNumber} dimulai!`;

  emitRoomState(room);
}

// =========================================================================
// CO-OP TIM BATTLE HELPERS & ENGINE
// =========================================================================

function buildPartyState(party: CoopParty): CoopPartyState {
  return {
    partyId: party.partyId,
    leaderUid: party.leaderUid,
    members: party.memberUids
      .map((uid) => players.get(uid))
      .filter((p): p is ConnectedPlayer => Boolean(p))
      .map((p) => ({
        uid: p.uid,
        displayName: p.displayName,
        activeSpeciesId: p.activeSpeciesId,
        teamCount: Math.max(1, p.team.length),
        areaId: p.areaId,
      })),
  };
}

function emitPartySync(party: CoopParty) {
  const payload = buildPartyState(party);
  for (const uid of party.memberUids) {
    const p = players.get(uid);
    if (p) {
      sendJson(p.ws, { type: 'coop:party_sync', party: payload });
    }
  }
}

function disbandParty(partyId: string, noticeMessage?: string, actorUid?: string) {
  const party = parties.get(partyId);
  if (!party) return;
  parties.delete(partyId);
  for (const uid of party.memberUids) {
    const p = players.get(uid);
    if (p) {
      if (p.partyId === partyId) p.partyId = null;
      sendJson(p.ws, {
        type: 'coop:party_sync',
        party: null,
        notice: uid !== actorUid ? noticeMessage : undefined,
      });
      broadcastAreaPresence(p.areaId);
    }
  }
  broadcastGlobalOnlineList();
}

function buildCoopStateFor(room: CoopRoom, viewerUid: string): CoopBattleState {
  const selfM = room.members[0].uid === viewerUid ? room.members[0] : room.members[1];
  const partnerM = room.members[0].uid === viewerUid ? room.members[1] : room.members[0];

  const mapMember = (m: CoopRoomMember): CoopBattleMemberState => ({
    uid: m.uid,
    displayName: m.displayName,
    activeIndex: m.activeIndex,
    team: m.team,
    submittedAction: m.needSwitchOnly && !m.pendingAction ? 'NEED_SWITCH' : m.pendingAction ? 'READY' : 'NONE',
    balls: m.balls,
    expGained: m.expGained,
    coinsGained: m.coinsGained,
    caughtEnemies: m.caughtEnemies,
    improve: m.improve,
  });

  return {
    roomId: room.roomId,
    areaId: room.areaId,
    turnNumber: room.turnNumber,
    phase: room.phase,
    outcome: room.outcome,
    turnDeadlineAt: room.turnDeadlineAt,
    self: mapMember(selfM),
    partner: mapMember(partnerM),
    enemies: room.enemies,
    events: room.events,
    logMessage: room.logMessage,
    endReason: room.endReason,
    ballsConsumedByUid: room.ballsConsumedByUid,
  };
}

function emitCoopRoomState(room: CoopRoom) {
  for (const m of room.members) {
    const p = players.get(m.uid);
    if (p) {
      sendJson(p.ws, {
        type: 'coop:state',
        state: buildCoopStateFor(room, m.uid),
      });
    }
  }
}

function finishCoopRoom(
  room: CoopRoom,
  outcome: 'VICTORY' | 'DEFEAT' | 'FLED',
  reason: string
) {
  room.phase = 'ENDED';
  room.outcome = outcome;
  room.endReason = reason;

  if (outcome === 'VICTORY') {
    let totalExp = 0;
    let totalCoins = 0;
    for (const enemy of room.enemies) {
      if (enemy.status === 'CAUGHT') {
        totalExp += Math.max(
          10,
          Math.round((enemy.baseExpYield * (0.85 + enemy.level * 0.2)) / 10) * 10
        );
        totalCoins += Math.max(1, Math.round(enemy.coinReward * 0.6));
      } else {
        totalExp += Math.max(
          10,
          Math.round((enemy.baseExpYield * (1 + enemy.level * 0.22)) / 10) * 10
        );
        totalCoins += Math.max(1, Math.round(enemy.coinReward * (1 + enemy.level * 0.08)));
      }
    }
    for (const m of room.members) {
      m.expGained = totalExp;
      m.coinsGained = totalCoins;
    }
    room.logMessage = `Tim Battle Menang! Kedua pemain memperoleh +${totalExp} EXP & +${totalCoins} Koin.`;
  } else if (outcome === 'DEFEAT') {
    room.logMessage = `Seluruh tim kelelahan! Kembali aman ke Rumah Player...`;
  } else {
    room.logMessage = reason;
  }

  for (const m of room.members) {
    const p = players.get(m.uid);
    if (p) {
      p.status = 'IDLE';
      p.coopRoomId = null;
      broadcastAreaPresence(p.areaId);
    }
  }

  emitCoopRoomState(room);
  broadcastGlobalOnlineList();
  setTimeout(() => {
    coopRooms.delete(room.roomId);
  }, 15000);
}

function toWildAsPvpPokemon(e: CoopWildEnemyState): PvpBattlePokemon {
  return {
    uid: `wild_${e.slotIndex}`,
    speciesId: e.speciesId,
    name: e.name,
    types: e.types,
    level: e.level,
    hp: e.hp,
    maxHp: e.maxHp,
    atk: e.atk,
    def: e.def,
    spd: e.spd,
    spritePath: e.spritePath,
    moves: e.moves,
  };
}

function resolveCoopTurn(room: CoopRoom) {
  if (room.phase !== 'CHOOSING') return;
  const [m0, m1] = room.members;
  const events: CoopTurnEvent[] = [];

  // 1. Tangani fase wajib ganti Pokémon tumbang terlebih dahulu
  if (m0.needSwitchOnly || m1.needSwitchOnly) {
    for (const m of room.members) {
      if (m.needSwitchOnly) {
        let nextIdx = m.team.findIndex((p) => p.hp > 0);
        if (m.pendingAction?.kind === 'SWITCH') {
          const candidate = m.team[m.pendingAction.targetIndex];
          if (candidate && candidate.hp > 0) {
            nextIdx = m.pendingAction.targetIndex;
          }
        }
        if (nextIdx >= 0) {
          m.activeIndex = nextIdx;
          m.improve = resetImproveOnSwitch(m.improve);
          events.push({
            actorLabel: m.displayName,
            actorSide: 'PLAYER',
            kind: 'SWITCH',
            switchedToName: m.team[nextIdx].name,
          });
        }
      }
      m.pendingAction = null;
      m.needSwitchOnly = false;
    }

    // Jika ada pemain yang seluruh timnya sudah pingsan, tandai siap otomatis agar rekan bisa lanjut
    for (const m of room.members) {
      if (!m.team.some((p) => p.hp > 0)) {
        m.pendingAction = { kind: 'MOVE', moveIndex: -1, targetEnemyIndex: 0 };
      }
    }

    room.events = events;
    room.turnNumber += 1;
    room.turnDeadlineAt = Date.now() + TURN_TIMEOUT_MS;
    room.logMessage = events
      .map((ev) => `${ev.actorLabel} mengirim ${ev.switchedToName}!`)
      .join(' ');
    emitCoopRoomState(room);
    return;
  }

  // 2. Isi aksi default jika ada yang timeout
  const firstAliveEnemyIdx = (room.enemies.find((e) => e.status === 'ACTIVE')?.slotIndex ?? 0) as 0 | 1;
  for (const m of room.members) {
    if (!m.pendingAction) {
      const stageActive = getEffectiveStagePokemon(m.team, m.activeIndex, m.improve).pokemon;
      if (stageActive && stageActive.hp > 0) {
        m.pendingAction = { kind: 'MOVE', moveIndex: 0, targetEnemyIndex: firstAliveEnemyIdx };
      } else {
        const aliveIdx = m.team.findIndex((p) => p.hp > 0);
        if (aliveIdx >= 0) {
          m.pendingAction = { kind: 'SWITCH', targetIndex: aliveIdx };
        } else {
          m.pendingAction = { kind: 'MOVE', moveIndex: -1, targetEnemyIndex: firstAliveEnemyIdx };
        }
      }
    }
  }

  // 3. Cek aksi Kabur
  const fleeingMember = room.members.find((m) => m.pendingAction?.kind === 'FLEE');
  if (fleeingMember) {
    room.events = [
      {
        actorLabel: fleeingMember.displayName,
        actorSide: 'PLAYER',
        kind: 'FLEE',
      },
    ];
    finishCoopRoom(room, 'FLED', `${fleeingMember.displayName} memilih mundur dari Tim Battle.`);
    return;
  }

  // 4. Eksekusi ganti Pokémon sukarela
  for (const m of room.members) {
    if (m.pendingAction?.kind === 'SWITCH') {
      const target = m.team[m.pendingAction.targetIndex];
      if (target && target.hp > 0 && m.pendingAction.targetIndex !== m.activeIndex) {
        m.activeIndex = m.pendingAction.targetIndex;
        m.improve = resetImproveOnSwitch(m.improve);
        events.push({
          actorLabel: m.displayName,
          actorSide: 'PLAYER',
          kind: 'SWITCH',
          switchedToName: target.name,
        });
      }
    }
  }

  // 4b. Eksekusi Improve (Mega, Fusion, Hyper)
  for (const m of room.members) {
    if (m.pendingAction?.kind === 'IMPROVE') {
      const res = sanitizeAndApplyRemoteImprove(
        m.team,
        m.activeIndex,
        m.improve,
        m.pendingAction
      );
      if (res.ok) {
        m.improve = res.nextImprove;
        events.push({
          actorLabel: m.displayName,
          actorSide: 'PLAYER',
          kind: 'IMPROVE',
          improveLabel: res.improveLabel,
        });
      }
    }
  }

  // 4c. Eksekusi Berry penyembuh
  for (const m of room.members) {
    if (m.pendingAction?.kind === 'USE_BERRY') {
      const res = applyRemoteBerryHeal(
        m.team,
        m.activeIndex,
        m.improve,
        m.pendingAction.berryId
      );
      if (res.ok) {
        events.push({
          actorLabel: m.displayName,
          actorSide: 'PLAYER',
          kind: 'USE_BERRY',
          berryName: res.berryName,
          healAmount: res.healAmount,
          switchedToName: res.targetName,
        });
      }
    }
  }

  // 5. Eksekusi pelemparan Poké Ball (diurutkan berdasarkan SPD Pokémon aktif)
  const catchers = room.members
    .filter((m) => m.pendingAction?.kind === 'CATCH')
    .sort(
      (a, b) =>
        (getEffectiveStagePokemon(b.team, b.activeIndex, b.improve).pokemon?.spd ?? 0) -
        (getEffectiveStagePokemon(a.team, a.activeIndex, a.improve).pokemon?.spd ?? 0)
    );

  for (const m of catchers) {
    if (m.pendingAction?.kind !== 'CATCH') continue;
    const { ballId, targetEnemyIndex } = m.pendingAction;
    const targetEnemy = room.enemies[targetEnemyIndex];
    if (!targetEnemy || targetEnemy.status !== 'ACTIVE' || targetEnemy.hp <= 0) {
      events.push({
        actorLabel: m.displayName,
        actorSide: 'PLAYER',
        kind: 'CATCH_FAIL',
        ballId,
        targetLabel: targetEnemy ? targetEnemy.name : 'Pokémon liar',
      });
      continue;
    }
    if ((m.balls[ballId] || 0) <= 0) continue;
    m.balls[ballId] = Math.max(0, (m.balls[ballId] || 0) - 1);
    const prevConsumed = room.ballsConsumedByUid[m.uid]?.[ballId] || 0;
    room.ballsConsumedByUid[m.uid] = {
      ...room.ballsConsumedByUid[m.uid],
      [ballId]: prevConsumed + 1,
    };

    if (targetEnemy.uncatchable || room.areaId === 'area_4a') {
      events.push({
        actorLabel: m.displayName,
        actorSide: 'PLAYER',
        kind: 'CATCH_FAIL',
        ballId,
        targetLabel: `${targetEnemy.name} Lv.${targetEnemy.level}`,
      });
      continue;
    }

    const hpRatio = targetEnemy.hp / Math.max(1, targetEnemy.maxHp);
    const chance = getCatchProbability(ballId, hpRatio);
    const roll = Math.random();
    if (chance > 0 && roll < chance) {
      targetEnemy.status = 'CAUGHT';
      targetEnemy.hp = 0;
      targetEnemy.caughtByUid = m.uid;
      targetEnemy.caughtByName = m.displayName;
      m.caughtEnemies.push({
        speciesId: targetEnemy.speciesId,
        level: targetEnemy.level,
        areaId: room.areaId,
      });
      events.push({
        actorLabel: m.displayName,
        actorSide: 'PLAYER',
        kind: 'CATCH_SUCCESS',
        ballId,
        targetLabel: `${targetEnemy.name} Lv.${targetEnemy.level}`,
      });
    } else {
      events.push({
        actorLabel: m.displayName,
        actorSide: 'PLAYER',
        kind: 'CATCH_FAIL',
        ballId,
        targetLabel: `${targetEnemy.name} Lv.${targetEnemy.level}`,
      });
    }
  }

  // 6. Kumpulkan aksi serangan pemain + serangan balasan Pokémon liar yang masih aktif, urutkan berdasarkan Speed
  type CombatantAct =
    | {
        kind: 'PLAYER_ATK';
        member: CoopRoomMember;
        moveIndex: number;
        targetEnemyIndex: 0 | 1;
        spd: number;
      }
    | {
        kind: 'WILD_ATK';
        enemy: CoopWildEnemyState;
        spd: number;
      };

  const combatants: CombatantAct[] = [];
  for (const m of room.members) {
    if (m.pendingAction?.kind === 'MOVE' && m.pendingAction.moveIndex >= 0) {
      const stageActive = getEffectiveStagePokemon(m.team, m.activeIndex, m.improve).pokemon;
      if (stageActive && stageActive.hp > 0) {
        combatants.push({
          kind: 'PLAYER_ATK',
          member: m,
          moveIndex: m.pendingAction.moveIndex,
          targetEnemyIndex: m.pendingAction.targetEnemyIndex,
          spd: stageActive.spd,
        });
      }
    }
  }

  for (const e of room.enemies) {
    if (e.status === 'ACTIVE' && e.hp > 0) {
      combatants.push({ kind: 'WILD_ATK', enemy: e, spd: e.spd });
    }
  }

  combatants.sort((a, b) => {
    if (b.spd !== a.spd) return b.spd - a.spd;
    return Math.random() - 0.5;
  });

  for (const act of combatants) {
    if (act.kind === 'PLAYER_ATK') {
      const atkPoke = getEffectiveStagePokemon(
        act.member.team,
        act.member.activeIndex,
        act.member.improve
      ).pokemon;
      if (!atkPoke || atkPoke.hp <= 0) continue;

      const move = atkPoke.moves[act.moveIndex] || atkPoke.moves[0];
      let target = room.enemies[act.targetEnemyIndex];
      if (!target || target.status !== 'ACTIVE' || target.hp <= 0) {
        const fallback = room.enemies.find((e) => e.status === 'ACTIVE' && e.hp > 0);
        if (!fallback) continue;
        target = fallback;
      }

      const { damage, effectivenessLabel } = computePvpDamage(
        atkPoke,
        move,
        toWildAsPvpPokemon(target)
      );
      target.hp = Math.max(0, target.hp - damage);
      if (target.hp <= 0) {
        target.status = 'FAINTED';
      }

      events.push({
        actorLabel: `${act.member.displayName} (${atkPoke.name})`,
        actorSide: 'PLAYER',
        kind: 'ATTACK',
        moveName: move.name,
        damage,
        effectivenessLabel,
        targetLabel: `${target.name} #${target.slotIndex + 1}`,
        targetRemainingHp: target.hp,
        fainted: target.hp <= 0,
      });
    } else {
      const enemy = act.enemy;
      if (enemy.status !== 'ACTIVE' || enemy.hp <= 0) continue;

      const aliveMembers = room.members.filter((m) => {
        const active = getEffectiveStagePokemon(m.team, m.activeIndex, m.improve).pokemon;
        return Boolean(active && active.hp > 0);
      });
      if (aliveMembers.length === 0) continue;

      const targetMember = aliveMembers[Math.floor(Math.random() * aliveMembers.length)];
      const defPoke = getEffectiveStagePokemon(
        targetMember.team,
        targetMember.activeIndex,
        targetMember.improve
      ).pokemon;
      if (!defPoke) continue;
      const move = enemy.moves[Math.floor(Math.random() * enemy.moves.length)] || enemy.moves[0];

      const { damage, effectivenessLabel } = computePvpDamage(
        toWildAsPvpPokemon(enemy),
        move,
        defPoke
      );
      const dmgRes = applyDamageToStageTarget(
        targetMember.team,
        targetMember.activeIndex,
        targetMember.improve,
        damage
      );

      events.push({
        actorLabel: `${enemy.name} #${enemy.slotIndex + 1}`,
        actorSide: 'WILD',
        kind: 'ATTACK',
        moveName: move.name,
        damage,
        effectivenessLabel,
        targetLabel: `${targetMember.displayName} (${defPoke.name})`,
        targetRemainingHp: dmgRes.targetRemainingHp,
        fainted: dmgRes.fainted,
      });

      if (dmgRes.revertedToName) {
        events.push({
          actorLabel: targetMember.displayName,
          actorSide: 'PLAYER',
          kind: 'SWITCH',
          switchedToName: dmgRes.revertedToName,
        });
      }
    }
  }

  room.events = events;

  // 7. Cek kemenangan atau kekalahan
  const anyEnemyActive = room.enemies.some((e) => e.status === 'ACTIVE' && e.hp > 0);
  if (!anyEnemyActive) {
    finishCoopRoom(room, 'VICTORY', 'Kedua Pokémon liar berhasil dikalahkan atau ditangkap!');
    return;
  }

  const m0Alive = m0.team.some((p) => p.hp > 0);
  const m1Alive = m1.team.some((p) => p.hp > 0);
  if (!m0Alive && !m1Alive) {
    finishCoopRoom(room, 'DEFEAT', 'Seluruh Pokémon tim pemain tumbang!');
    return;
  }

  // Cek apakah ada anggota yang Pokémon aktifnya tumbang dan harus memilih pengganti
  const m0NeedSwitch =
    m0Alive && (getEffectiveStagePokemon(m0.team, m0.activeIndex, m0.improve).pokemon?.hp ?? 0) <= 0;
  const m1NeedSwitch =
    m1Alive && (getEffectiveStagePokemon(m1.team, m1.activeIndex, m1.improve).pokemon?.hp ?? 0) <= 0;

  m0.pendingAction = null;
  m1.pendingAction = null;

  if (m0NeedSwitch || m1NeedSwitch) {
    m0.needSwitchOnly = m0NeedSwitch;
    m1.needSwitchOnly = m1NeedSwitch;
    if (!m0NeedSwitch) m0.pendingAction = { kind: 'MOVE', moveIndex: -1, targetEnemyIndex: 0 };
    if (!m1NeedSwitch) m1.pendingAction = { kind: 'MOVE', moveIndex: -1, targetEnemyIndex: 0 };
  } else {
    m0.needSwitchOnly = false;
    m1.needSwitchOnly = false;
    if (!m0Alive) m0.pendingAction = { kind: 'MOVE', moveIndex: -1, targetEnemyIndex: 0 };
    if (!m1Alive) m1.pendingAction = { kind: 'MOVE', moveIndex: -1, targetEnemyIndex: 0 };
  }

  room.turnNumber += 1;
  room.turnDeadlineAt = Date.now() + TURN_TIMEOUT_MS;
  const eventLog = events
    .map((ev) => {
      if (ev.kind === 'SWITCH') return `${ev.actorLabel} menukar ke ${ev.switchedToName}.`;
      if (ev.kind === 'IMPROVE') return `${ev.actorLabel} mengaktifkan ${ev.improveLabel}!`;
      if (ev.kind === 'USE_BERRY') {
        return `${ev.actorLabel} memakai ${ev.berryName} pada ${ev.switchedToName} (+${ev.healAmount ?? 0} HP).`;
      }
      if (ev.kind === 'CATCH_SUCCESS')
        return `${ev.actorLabel} berhasil menangkap ${ev.targetLabel}!`;
      if (ev.kind === 'CATCH_FAIL')
        return `${ev.actorLabel} melempar ${BALL_CATCH_INFO[ev.ballId || 'poke_ball']?.name} ke ${ev.targetLabel}, namun lolos!`;
      return `${ev.actorLabel} memakai ${ev.moveName} ke ${ev.targetLabel} (-${ev.damage} HP${ev.effectivenessLabel ? `, ${ev.effectivenessLabel}` : ''}).`;
    })
    .join(' ');
  room.logMessage = eventLog.trim() || `Giliran ${room.turnNumber} dimulai!`;

  emitCoopRoomState(room);
}

// Periodic timer for turn deadlines & expired invites
setInterval(() => {
  const now = Date.now();
  for (const [id, inv] of invites.entries()) {
    if (now >= inv.expiresAt) {
      invites.delete(id);
      const fromPlayer = players.get(inv.fromUid);
      sendJson(fromPlayer?.ws, {
        type: 'duel:expired',
        inviteId: id,
      });
    }
  }
  for (const room of rooms.values()) {
    if (room.phase === 'CHOOSING' && now >= room.turnDeadlineAt) {
      resolvePvpTurn(room);
    }
  }
  for (const cRoom of coopRooms.values()) {
    if (cRoom.phase === 'CHOOSING' && now >= cRoom.turnDeadlineAt) {
      resolveCoopTurn(cRoom);
    }
  }
}, 1000);

async function startServer() {
  const app = express();
  app.use(express.json());

  app.get(['/health', '/healthz', '/api/health'], (_req, res) => {
    res.json({ ok: true, onlineCount: players.size });
  });

  // =========================================================================
  // TURNAMEN PVP 6v6 VS AI ENGINE & REST ENDPOINTS
  // =========================================================================
  type TournamentStoredPlayer = Omit<TournamentParticipant, 'rank' | 'prizeCoins'>;

  interface TournamentBattleRoom {
    roomId: string;
    sessionId: string;
    participantId: string;
    displayName: string;
    matchNumber: number;
    playerTournamentPoints: number;
    aiName: string;
    aiPoints: number;
    turnNumber: number;
    phase: 'CHOOSING' | 'ENDED';
    playerActiveIndex: number;
    playerTeam: PvpBattlePokemon[];
    playerImprove: RemoteSideImproveState;
    playerNeedSwitchOnly: boolean;
    aiActiveIndex: number;
    aiTeam: PvpBattlePokemon[];
    events: PvpTurnEvent[];
    logMessage: string;
    winnerUid: string | null;
    isDraw: boolean;
    pointsEarned: number;
    endReason?: string;
    outcomeRecorded: boolean;
  }

  const tournamentPlayersBySession = new Map<string, Map<string, TournamentStoredPlayer>>();
  const tournamentBattles = new Map<string, TournamentBattleRoom>();

  function getOrCreateSessionPlayerMap(sessionId: string): Map<string, TournamentStoredPlayer> {
    let map = tournamentPlayersBySession.get(sessionId);
    if (!map) {
      map = new Map<string, TournamentStoredPlayer>();
      tournamentPlayersBySession.set(sessionId, map);
      if (tournamentPlayersBySession.size > 12) {
        const oldestKey = tournamentPlayersBySession.keys().next().value;
        if (oldestKey && oldestKey !== sessionId) {
          tournamentPlayersBySession.delete(oldestKey);
        }
      }
    }
    return map;
  }

  function parseSessionStartFromId(sessionId: string): number | null {
    const m = /^(\d{4})-(\d{2})-(\d{2})_(\d{2})$/.exec(sessionId);
    if (!m) return null;
    const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), Number(m[4]), 0, 0, 0);
    const ts = d.getTime();
    return Number.isFinite(ts) ? ts : null;
  }

  function hydrateClientProgress(
    participantId: string,
    displayName: string,
    activeSpeciesId: string,
    clientProgress?: PlayerTournamentSessionProgress | null
  ) {
    if (!participantId || !clientProgress?.registered || !clientProgress.sessionId) return;
    const map = getOrCreateSessionPlayerMap(clientProgress.sessionId);
    const existing = map.get(participantId);
    const sanitizedMatches = Math.max(0, Math.min(TOURNAMENT_MAX_MATCHES, Number(clientProgress.matchesPlayed) || 0));
    const sanitizedWins = Math.max(0, Math.min(sanitizedMatches, Number(clientProgress.wins) || 0));
    const sanitizedDraws = Math.max(0, Math.min(sanitizedMatches - sanitizedWins, Number(clientProgress.draws) || 0));
    const sanitizedLosses = Math.max(0, sanitizedMatches - sanitizedWins - sanitizedDraws);
    const computedPoints = sanitizedWins * TOURNAMENT_POINTS_WIN + sanitizedDraws * TOURNAMENT_POINTS_DRAW;

    if (!existing || sanitizedMatches > existing.matchesPlayed) {
      map.set(participantId, {
        id: participantId,
        displayName: displayName || existing?.displayName || 'Pelatih',
        isBot: false,
        matchesPlayed: sanitizedMatches,
        wins: sanitizedWins,
        draws: sanitizedDraws,
        losses: sanitizedLosses,
        points: computedPoints,
        activeSpeciesId: activeSpeciesId || existing?.activeSpeciesId || 'celebi',
      });
    } else if (displayName && existing.displayName !== displayName) {
      existing.displayName = displayName;
      if (activeSpeciesId) existing.activeSpeciesId = activeSpeciesId;
    }
  }

  function computeRankedParticipantsForSession(
    sessionId: string,
    startAt: number,
    endAt: number,
    nowMs: number
  ): { ranked: TournamentParticipant[]; realPlayerCount: number } {
    const bots = generateTournamentBots(sessionId, nowMs, endAt, startAt);
    const realPlayers = Array.from(tournamentPlayersBySession.get(sessionId)?.values() || []);
    const ranked = rankTournamentParticipants([...bots, ...realPlayers]);
    return { ranked, realPlayerCount: realPlayers.length };
  }

  function buildClaimableSession(
    participantId: string,
    nowMs: number,
    currentWindow: ReturnType<typeof getTournamentWindow>,
    claimedSessions: string[],
    clientProgress?: PlayerTournamentSessionProgress | null
  ): TournamentClaimableSession | null {
    if (!participantId) return null;
    const claimedSet = new Set(claimedSessions);

    const checkSession = (sessionId: string, startAt: number, endAt: number, label: string): TournamentClaimableSession | null => {
      if (nowMs < endAt || claimedSet.has(sessionId)) return null;
      const { ranked } = computeRankedParticipantsForSession(sessionId, startAt, endAt, endAt + 1000);
      const entry = ranked.find((p) => p.id === participantId);
      if (!entry) return null;
      return {
        sessionId,
        label,
        rank: entry.rank,
        prizeCoins: entry.prizeCoins,
        totalParticipants: ranked.length,
        points: entry.points,
        wins: entry.wins,
        draws: entry.draws,
        losses: entry.losses,
      };
    };

    if (currentWindow.status === 'BREAK') {
      const fromBreak = checkSession(
        currentWindow.sessionId,
        currentWindow.startAt,
        currentWindow.endAt,
        currentWindow.label
      );
      if (fromBreak) return fromBreak;
    }

    if (clientProgress?.registered && clientProgress.sessionId && clientProgress.sessionId !== currentWindow.sessionId) {
      const startAt = parseSessionStartFromId(clientProgress.sessionId);
      if (startAt !== null) {
        const w = getWindowForSessionStart(startAt);
        const found = checkSession(w.sessionId, w.startAt, w.endAt, w.label);
        if (found) return found;
      }
    }

    const prevWin = getWindowForSessionStart(currentWindow.startAt - TOURNAMENT_CYCLE_DURATION_MS);
    return checkSession(prevWin.sessionId, prevWin.startAt, prevWin.endAt, prevWin.label);
  }

  function buildTournamentSnapshot(params: {
    participantId: string;
    displayName: string;
    activeSpeciesId: string;
    clientProgress?: PlayerTournamentSessionProgress | null;
    claimedSessions?: string[];
  }): TournamentSessionSnapshot {
    const nowMs = Date.now();
    const window = getTournamentWindow(nowMs);
    hydrateClientProgress(
      params.participantId,
      params.displayName,
      params.activeSpeciesId,
      params.clientProgress
    );

    const { ranked, realPlayerCount } = computeRankedParticipantsForSession(
      window.sessionId,
      window.startAt,
      window.endAt,
      nowMs
    );
    const myEntry = params.participantId
      ? ranked.find((p) => p.id === params.participantId) || null
      : null;

    const claimableSession = buildClaimableSession(
      params.participantId,
      nowMs,
      window,
      params.claimedSessions || [],
      params.clientProgress
    );

    return {
      serverNowMs: nowMs,
      window,
      participants: ranked,
      botCount: TOURNAMENT_BOT_COUNT,
      playerCount: realPlayerCount,
      myEntry,
      claimableSession,
    };
  }

  function toPlayerProgress(entry: TournamentStoredPlayer, sessionId: string): PlayerTournamentSessionProgress {
    return {
      sessionId,
      registered: true,
      matchesPlayed: entry.matchesPlayed,
      wins: entry.wins,
      draws: entry.draws,
      losses: entry.losses,
      points: entry.points,
    };
  }

  function toTournamentPvpState(room: TournamentBattleRoom): PvpBattleState {
    return {
      roomId: room.roomId,
      turnNumber: room.turnNumber,
      phase: room.phase,
      turnDeadlineAt: Date.now() + 3600_000,
      self: {
        uid: room.participantId,
        displayName: room.displayName,
        pvpRating: room.playerTournamentPoints,
        activeIndex: room.playerActiveIndex,
        team: room.playerTeam,
        submittedAction: room.playerNeedSwitchOnly ? 'NEED_SWITCH' : 'NONE',
        improve: room.playerImprove,
      },
      opponent: {
        uid: 'tournament_ai_opponent',
        displayName: `${room.aiName} [AI]`,
        pvpRating: room.aiPoints,
        activeIndex: room.aiActiveIndex,
        team: room.aiTeam,
        submittedAction: 'NONE',
        improve: createDefaultRemoteImproveState(),
      },
      events: room.events,
      logMessage: room.logMessage,
      winnerUid: room.winnerUid,
      ratingDeltaSelf: room.pointsEarned,
      endReason: room.endReason,
      isTournament: true,
      tournamentSessionId: room.sessionId,
      tournamentMatchNumber: room.matchNumber,
      maxTurns: TOURNAMENT_MAX_TURNS,
      isDraw: room.isDraw,
      tournamentPointsEarned: room.pointsEarned,
    };
  }

  function pickAiMoveIndex(aiPoke: PvpBattlePokemon, playerPoke: PvpBattlePokemon): number {
    if (aiPoke.moves.length <= 1) return 0;
    const scored = aiPoke.moves.map((m, idx) => {
      const eff = computePvpEffectiveness(m.type, playerPoke.types).multiplier;
      const stab = aiPoke.types.includes(m.type) ? 1.2 : 1.0;
      return { idx, score: m.power * eff * stab * (0.85 + Math.random() * 0.35) };
    });
    scored.sort((a, b) => b.score - a.score);
    return scored[0]?.idx ?? 0;
  }

  function recordTournamentOutcome(
    room: TournamentBattleRoom,
    outcome: 'WIN' | 'DRAW' | 'LOSS',
    reason: string
  ): PlayerTournamentSessionProgress | undefined {
    room.phase = 'ENDED';
    room.endReason = reason;
    room.isDraw = outcome === 'DRAW';
    room.winnerUid = outcome === 'WIN' ? room.participantId : outcome === 'LOSS' ? 'tournament_ai_opponent' : null;
    room.pointsEarned =
      outcome === 'WIN'
        ? TOURNAMENT_POINTS_WIN
        : outcome === 'DRAW'
        ? TOURNAMENT_POINTS_DRAW
        : TOURNAMENT_POINTS_LOSS;

    if (outcome === 'WIN') {
      room.logMessage = `Menang Laga #${room.matchNumber}! Anda memperoleh +${TOURNAMENT_POINTS_WIN} Poin Turnamen.`;
    } else if (outcome === 'DRAW') {
      room.logMessage = `Laga #${room.matchNumber} berakhir Seri setelah ${TOURNAMENT_MAX_TURNS} putaran! (+${TOURNAMENT_POINTS_DRAW} Poin)`;
    } else {
      room.logMessage = `Kalah pada Laga #${room.matchNumber}. (+${TOURNAMENT_POINTS_LOSS} Poin)`;
    }

    let updatedProgress: PlayerTournamentSessionProgress | undefined;
    if (!room.outcomeRecorded) {
      room.outcomeRecorded = true;
      const map = getOrCreateSessionPlayerMap(room.sessionId);
      let entry = map.get(room.participantId);
      if (!entry) {
        entry = {
          id: room.participantId,
          displayName: room.displayName,
          isBot: false,
          matchesPlayed: 0,
          wins: 0,
          draws: 0,
          losses: 0,
          points: 0,
          activeSpeciesId: room.playerTeam[0]?.speciesId || 'celebi',
        };
        map.set(room.participantId, entry);
      }
      if (entry.matchesPlayed < TOURNAMENT_MAX_MATCHES) {
        entry.matchesPlayed += 1;
        if (outcome === 'WIN') entry.wins += 1;
        else if (outcome === 'DRAW') entry.draws += 1;
        else entry.losses += 1;
        entry.points = entry.wins * TOURNAMENT_POINTS_WIN + entry.draws * TOURNAMENT_POINTS_DRAW;
      }
      room.playerTournamentPoints = entry.points;
      updatedProgress = toPlayerProgress(entry, room.sessionId);
    }

    setTimeout(() => {
      tournamentBattles.delete(room.roomId);
    }, 60000);

    return updatedProgress;
  }

  app.post('/api/tournament/state', (req, res) => {
    const participantId = String(req.body?.participantId || '').slice(0, 80);
    const displayName = String(req.body?.displayName || 'Pelatih').slice(0, 30);
    const activeSpeciesId = String(req.body?.activeSpeciesId || 'celebi').slice(0, 40);
    const clientProgress = (req.body?.clientProgress || null) as PlayerTournamentSessionProgress | null;
    const claimedSessions = Array.isArray(req.body?.claimedSessions)
      ? req.body.claimedSessions.map(String)
      : [];

    const snapshot = buildTournamentSnapshot({
      participantId,
      displayName,
      activeSpeciesId,
      clientProgress,
      claimedSessions,
    });
    res.json(snapshot);
  });

  app.post('/api/tournament/register', (req, res) => {
    const participantId = String(req.body?.participantId || '').slice(0, 80);
    const displayName = String(req.body?.displayName || 'Pelatih').trim().slice(0, 30) || 'Pelatih';
    const activeSpeciesId = String(req.body?.activeSpeciesId || 'celebi').slice(0, 40);
    const claimedSessions = Array.isArray(req.body?.claimedSessions)
      ? req.body.claimedSessions.map(String)
      : [];

    if (!participantId) {
      res.status(400).json({ error: 'ID peserta tidak valid.' });
      return;
    }

    const nowMs = Date.now();
    const window = getTournamentWindow(nowMs);
    if (window.status !== 'ACTIVE') {
      res.status(400).json({ error: `Sesi sedang jeda. Sesi berikutnya dibuka pukul ${window.nextLabel}.` });
      return;
    }

    const map = getOrCreateSessionPlayerMap(window.sessionId);
    let entry = map.get(participantId);
    if (!entry) {
      entry = {
        id: participantId,
        displayName,
        isBot: false,
        matchesPlayed: 0,
        wins: 0,
        draws: 0,
        losses: 0,
        points: 0,
        activeSpeciesId,
      };
      map.set(participantId, entry);
    }

    const progress = toPlayerProgress(entry, window.sessionId);
    const snapshot = buildTournamentSnapshot({
      participantId,
      displayName,
      activeSpeciesId,
      clientProgress: progress,
      claimedSessions,
    });
    res.json({ snapshot, progress });
  });

  app.post('/api/tournament/match/start', (req, res) => {
    const participantId = String(req.body?.participantId || '').slice(0, 80);
    const displayName = String(req.body?.displayName || 'Pelatih').trim().slice(0, 30) || 'Pelatih';
    const activeSpeciesId = String(req.body?.activeSpeciesId || 'celebi').slice(0, 40);
    const playerTeam = sanitizeTeam(req.body?.team, false).map((pokemon) => ({
      ...pokemon,
      level: clampPokemonLevel(pokemon.level),
    }));
    const clientProgress = (req.body?.clientProgress || null) as PlayerTournamentSessionProgress | null;

    if (!participantId) {
      res.status(400).json({ error: 'ID peserta tidak valid.' });
      return;
    }
    if (playerTeam.length === 0) {
      res.status(400).json({ error: 'Tim Pokémon Anda kosong.' });
      return;
    }

    const nowMs = Date.now();
    const window = getTournamentWindow(nowMs);
    if (window.status !== 'ACTIVE') {
      res.status(400).json({ error: 'Sesi turnamen sudah berakhir. Silakan tunggu sesi berikutnya.' });
      return;
    }

    hydrateClientProgress(participantId, displayName, activeSpeciesId, clientProgress);
    const map = getOrCreateSessionPlayerMap(window.sessionId);
    const entry = map.get(participantId);
    if (!entry) {
      res.status(400).json({ error: 'Anda belum mendaftar di sesi turnamen ini.' });
      return;
    }
    if (entry.matchesPlayed >= TOURNAMENT_MAX_MATCHES) {
      res.status(400).json({ error: `Seluruh ${TOURNAMENT_MAX_MATCHES} laga turnamen pada sesi ini sudah selesai.` });
      return;
    }

    const bots = generateTournamentBots(window.sessionId, nowMs, window.endAt, window.startAt);
    const opponentBot = bots[Math.floor(Math.random() * bots.length)];
    const aiTeam = buildRandomTournamentAiTeam(6);

    const roomId = `tourney_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const matchNumber = entry.matchesPlayed + 1;

    const room: TournamentBattleRoom = {
      roomId,
      sessionId: window.sessionId,
      participantId,
      displayName: entry.displayName,
      matchNumber,
      playerTournamentPoints: entry.points,
      aiName: opponentBot?.displayName || 'Pelatih AI',
      aiPoints: opponentBot?.points ?? 0,
      turnNumber: 1,
      phase: 'CHOOSING',
      playerActiveIndex: 0,
      playerTeam,
      playerImprove: createDefaultRemoteImproveState(),
      playerNeedSwitchOnly: false,
      aiActiveIndex: 0,
      aiTeam,
      events: [],
      logMessage: `Laga Turnamen #${matchNumber}/10 dimulai! Melawan ${opponentBot?.displayName || 'Bot AI'} (6v6 · Maks. ${TOURNAMENT_MAX_TURNS} Putaran).`,
      winnerUid: null,
      isDraw: false,
      pointsEarned: 0,
      outcomeRecorded: false,
    };

    tournamentBattles.set(roomId, room);
    const snapshot = buildTournamentSnapshot({
      participantId,
      displayName: entry.displayName,
      activeSpeciesId,
      clientProgress: toPlayerProgress(entry, window.sessionId),
    });

    res.json({
      battleState: toTournamentPvpState(room),
      snapshot,
    });
  });

  app.post('/api/tournament/match/action', (req, res) => {
    const roomId = String(req.body?.roomId || '');
    const participantId = String(req.body?.participantId || '');
    const action = req.body?.action as PvpBattleActionPayload | undefined;

    const room = tournamentBattles.get(roomId);
    if (!room || room.participantId !== participantId) {
      res.status(404).json({ error: 'Ruang laga turnamen tidak ditemukan.' });
      return;
    }
    if (room.phase !== 'CHOOSING' || !action) {
      res.json({ battleState: toTournamentPvpState(room) });
      return;
    }

    const events: PvpTurnEvent[] = [];

    // 1. Jika pemain harus mengirim pengganti akibat Pokémon aktif tumbang (tidak menghabiskan jatah putaran)
    if (room.playerNeedSwitchOnly) {
      if (action.kind !== 'SWITCH') {
        res.status(400).json({ error: 'Pilih Pokémon pengganti terlebih dahulu.' });
        return;
      }
      const idx = Number(action.targetIndex);
      const target = room.playerTeam[idx];
      if (!Number.isInteger(idx) || !target || target.hp <= 0) {
        res.status(400).json({ error: 'Pokémon pengganti tidak valid.' });
        return;
      }
      room.playerActiveIndex = idx;
      room.playerImprove = resetImproveOnSwitch(room.playerImprove);
      room.playerNeedSwitchOnly = false;
      events.push({
        actorUid: room.participantId,
        actorName: room.displayName,
        kind: 'SWITCH',
        switchedToName: target.name,
      });
      room.events = events;
      room.logMessage = `${room.displayName} mengirim ${target.name} ke arena!`;
      res.json({ battleState: toTournamentPvpState(room) });
      return;
    }

    // 2. Aksi normal pada putaran tempur 1..15
    let playerMoveIndex: number | null = null;

    if (action.kind === 'SWITCH') {
      const idx = Number(action.targetIndex);
      const target = room.playerTeam[idx];
      if (!Number.isInteger(idx) || idx === room.playerActiveIndex || !target || target.hp <= 0) {
        res.status(400).json({ error: 'Pilihan ganti Pokémon tidak valid.' });
        return;
      }
      room.playerActiveIndex = idx;
      room.playerImprove = resetImproveOnSwitch(room.playerImprove);
      events.push({
        actorUid: room.participantId,
        actorName: room.displayName,
        kind: 'SWITCH',
        switchedToName: target.name,
      });
    } else if (action.kind === 'IMPROVE') {
      const impRes = sanitizeAndApplyRemoteImprove(
        room.playerTeam,
        room.playerActiveIndex,
        room.playerImprove,
        action
      );
      if (!impRes.ok) {
        res.status(400).json({ error: impRes.error });
        return;
      }
      room.playerImprove = impRes.nextImprove;
      events.push({
        actorUid: room.participantId,
        actorName: room.displayName,
        kind: 'IMPROVE',
        improveLabel: impRes.improveLabel,
      });
    } else if (action.kind === 'USE_BERRY') {
      const berryRes = applyRemoteBerryHeal(
        room.playerTeam,
        room.playerActiveIndex,
        room.playerImprove,
        action.berryId
      );
      if (!berryRes.ok) {
        res.status(400).json({ error: berryRes.error });
        return;
      }
      events.push({
        actorUid: room.participantId,
        actorName: room.displayName,
        kind: 'USE_BERRY',
        berryName: berryRes.berryName,
        healAmount: berryRes.healAmount,
        switchedToName: berryRes.targetName,
      });
    } else if (action.kind === 'MOVE') {
      const pStage = getEffectiveStagePokemon(
        room.playerTeam,
        room.playerActiveIndex,
        room.playerImprove
      ).pokemon;
      if (!pStage || pStage.hp <= 0) {
        res.status(400).json({ error: 'Pokémon aktif Anda sudah tumbang.' });
        return;
      }
      playerMoveIndex = Math.max(0, Math.min(pStage.moves.length - 1, Number(action.moveIndex) || 0));
    } else {
      res.status(400).json({ error: 'Aksi tidak valid.' });
      return;
    }

    const aiActiveBefore = room.aiTeam[room.aiActiveIndex];
    const pStageNow = getEffectiveStagePokemon(
      room.playerTeam,
      room.playerActiveIndex,
      room.playerImprove
    ).pokemon;
    const aiMoveIndex =
      aiActiveBefore && aiActiveBefore.hp > 0 && pStageNow && pStageNow.hp > 0
        ? pickAiMoveIndex(aiActiveBefore, pStageNow)
        : 0;

    type AttackerTurn = { side: 'PLAYER' | 'AI'; spd: number };
    const order: AttackerTurn[] = [];
    if (playerMoveIndex !== null && pStageNow && pStageNow.hp > 0) {
      order.push({ side: 'PLAYER', spd: pStageNow.spd });
    }
    if (aiActiveBefore && aiActiveBefore.hp > 0) {
      order.push({ side: 'AI', spd: aiActiveBefore.spd });
    }
    order.sort((a, b) => (b.spd !== a.spd ? b.spd - a.spd : Math.random() - 0.5));

    for (const actor of order) {
      const pPoke = getEffectiveStagePokemon(
        room.playerTeam,
        room.playerActiveIndex,
        room.playerImprove
      ).pokemon;
      const aPoke = room.aiTeam[room.aiActiveIndex];
      if (!pPoke || pPoke.hp <= 0 || !aPoke || aPoke.hp <= 0) continue;

      if (actor.side === 'PLAYER' && playerMoveIndex !== null) {
        const move = pPoke.moves[playerMoveIndex] || pPoke.moves[0];
        const { damage, effectivenessLabel } = computePvpDamage(pPoke, move, aPoke);
        aPoke.hp = Math.max(0, aPoke.hp - damage);
        events.push({
          actorUid: room.participantId,
          actorName: room.displayName,
          kind: 'ATTACK',
          moveName: move.name,
          damage,
          effectivenessLabel,
          targetUid: 'tournament_ai_opponent',
          targetRemainingHp: aPoke.hp,
          fainted: aPoke.hp <= 0,
        });
      } else if (actor.side === 'AI') {
        const move = aPoke.moves[aiMoveIndex] || aPoke.moves[0];
        const { damage, effectivenessLabel } = computePvpDamage(aPoke, move, pPoke);
        const dmgRes = applyDamageToStageTarget(
          room.playerTeam,
          room.playerActiveIndex,
          room.playerImprove,
          damage
        );
        events.push({
          actorUid: 'tournament_ai_opponent',
          actorName: room.aiName,
          kind: 'ATTACK',
          moveName: move.name,
          damage,
          effectivenessLabel,
          targetUid: room.participantId,
          targetRemainingHp: dmgRes.targetRemainingHp,
          fainted: dmgRes.fainted,
        });
        if (dmgRes.revertedToName) {
          events.push({
            actorUid: room.participantId,
            actorName: room.displayName,
            kind: 'SWITCH',
            switchedToName: dmgRes.revertedToName,
          });
        }
      }
    }

    room.events = events;

    const playerAlive = room.playerTeam.some((p) => p.hp > 0);
    const aiAlive = room.aiTeam.some((p) => p.hp > 0);

    if (!aiAlive) {
      const progress = recordTournamentOutcome(room, 'WIN', 'Seluruh 6 Pokémon AI berhasil ditumbangkan!');
      res.json({ battleState: toTournamentPvpState(room), progress });
      return;
    }

    if (!playerAlive) {
      const progress = recordTournamentOutcome(room, 'LOSS', 'Seluruh Pokémon tim Anda tumbang!');
      res.json({ battleState: toTournamentPvpState(room), progress });
      return;
    }

    // Jika Pokémon aktif AI tumbang tapi masih ada cadangan, AI langsung mengirim pengganti
    if ((room.aiTeam[room.aiActiveIndex]?.hp ?? 0) <= 0) {
      const nextAiIdx = room.aiTeam.findIndex((p) => p.hp > 0);
      if (nextAiIdx >= 0) {
        room.aiActiveIndex = nextAiIdx;
        events.push({
          actorUid: 'tournament_ai_opponent',
          actorName: room.aiName,
          kind: 'SWITCH',
          switchedToName: room.aiTeam[nextAiIdx].name,
        });
      }
    }

    // Cek aturan batas 15 putaran -> DRAW jika kedua tim masih bertahan setelah putaran 15 selesai
    if (room.turnNumber >= TOURNAMENT_MAX_TURNS) {
      const progress = recordTournamentOutcome(
        room,
        'DRAW',
        `Batas ${TOURNAMENT_MAX_TURNS} putaran berakhir tanpa pemenang (Seri).`
      );
      res.json({ battleState: toTournamentPvpState(room), progress });
      return;
    }

    room.turnNumber += 1;
    room.playerNeedSwitchOnly =
      (getEffectiveStagePokemon(room.playerTeam, room.playerActiveIndex, room.playerImprove).pokemon
        ?.hp ?? 0) <= 0;
    const eventLog = events.map(formatPvpTurnEvent).join(' ');
    room.logMessage =
      eventLog.trim() || `Putaran ${room.turnNumber}/${TOURNAMENT_MAX_TURNS} dimulai!`;

    res.json({ battleState: toTournamentPvpState(room) });
  });

  app.post('/api/tournament/match/forfeit', (req, res) => {
    const roomId = String(req.body?.roomId || '');
    const participantId = String(req.body?.participantId || '');
    const room = tournamentBattles.get(roomId);
    if (!room || room.participantId !== participantId) {
      res.status(404).json({ error: 'Ruang laga turnamen tidak ditemukan.' });
      return;
    }
    if (room.phase !== 'CHOOSING') {
      res.json({ battleState: toTournamentPvpState(room) });
      return;
    }
    const progress = recordTournamentOutcome(room, 'LOSS', `${room.displayName} memilih menyerah.`);
    res.json({ battleState: toTournamentPvpState(room), progress });
  });

  app.post('/api/tournament/claim', (req, res) => {
    const participantId = String(req.body?.participantId || '').slice(0, 80);
    const sessionId = String(req.body?.sessionId || '').slice(0, 40);
    const displayName = String(req.body?.displayName || 'Pelatih').slice(0, 30);
    const activeSpeciesId = String(req.body?.activeSpeciesId || 'celebi').slice(0, 40);
    const clientProgress = (req.body?.clientProgress || null) as PlayerTournamentSessionProgress | null;

    if (!participantId || !sessionId) {
      res.status(400).json({ error: 'Parameter klaim tidak lengkap.' });
      return;
    }

    const nowMs = Date.now();
    const startAt = parseSessionStartFromId(sessionId);
    if (startAt === null) {
      res.status(400).json({ error: 'ID sesi turnamen tidak valid.' });
      return;
    }

    const w = getWindowForSessionStart(startAt);
    if (nowMs < w.endAt) {
      res.status(400).json({ error: 'Sesi turnamen ini masih berlangsung dan belum dapat diklaim.' });
      return;
    }

    hydrateClientProgress(participantId, displayName, activeSpeciesId, clientProgress);
    const { ranked } = computeRankedParticipantsForSession(w.sessionId, w.startAt, w.endAt, w.endAt + 1000);
    const entry = ranked.find((p) => p.id === participantId);
    if (!entry) {
      res.status(404).json({ error: 'Anda tidak terdaftar pada sesi turnamen tersebut.' });
      return;
    }

    res.json({
      claimed: {
        sessionId: w.sessionId,
        label: w.label,
        rank: entry.rank,
        prizeCoins: entry.prizeCoins,
        totalParticipants: ranked.length,
        points: entry.points,
        wins: entry.wins,
        draws: entry.draws,
        losses: entry.losses,
      },
    });
  });

  app.get('/api/tournament/history', (_req, res) => {
    const nowMs = Date.now();
    const currentWindow = getTournamentWindow(nowMs);
    const archives: Array<{
      sessionId: string;
      label: string;
      startAt: number;
      endAt: number;
      totalParticipants: number;
      topRankings: TournamentParticipant[];
    }> = [];

    for (let i = 1; i <= 6; i++) {
      const pastStartAt = currentWindow.startAt - i * TOURNAMENT_CYCLE_DURATION_MS;
      const w = getWindowForSessionStart(pastStartAt);
      if (nowMs >= w.endAt) {
        const { ranked } = computeRankedParticipantsForSession(w.sessionId, w.startAt, w.endAt, w.endAt + 1000);
        archives.push({
          sessionId: w.sessionId,
          label: w.label,
          startAt: w.startAt,
          endAt: w.endAt,
          totalParticipants: ranked.length,
          topRankings: ranked.slice(0, 10),
        });
      }
    }

    res.json({ archives });
  });

  // =========================================================================
  // PASAR TRADE POKÉMON ANTAR PEMAIN (ESCROW & SETTLEMENT ENGINE)
  // =========================================================================
  const TRADE_STORE_PATH = path.resolve(process.cwd(), '.trade-store.json');

  interface TradeStoreData {
    listings: TradeListing[];
    settlements: TradeSettlement[];
    soldUidsBySeller: Record<string, string[]>;
  }

  function loadTradeStore(): TradeStoreData {
    try {
      if (fs.existsSync(TRADE_STORE_PATH)) {
        const raw = fs.readFileSync(TRADE_STORE_PATH, 'utf8');
        const parsed = JSON.parse(raw) as Partial<TradeStoreData>;
        const rawSold =
          parsed.soldUidsBySeller && typeof parsed.soldUidsBySeller === 'object'
            ? parsed.soldUidsBySeller
            : {};
        const soldUidsBySeller: Record<string, string[]> = {};
        for (const [uid, list] of Object.entries(rawSold)) {
          if (typeof uid === 'string' && Array.isArray(list)) {
            const clean = Array.from(
              new Set(list.filter((item): item is string => typeof item === 'string' && item.length > 0))
            );
            if (clean.length > 0) soldUidsBySeller[uid] = clean;
          }
        }
        return {
          listings: Array.isArray(parsed.listings) ? parsed.listings : [],
          settlements: Array.isArray(parsed.settlements) ? parsed.settlements : [],
          soldUidsBySeller,
        };
      }
    } catch (err) {
      console.error('Failed to load trade store:', err);
    }
    return { listings: [], settlements: [], soldUidsBySeller: {} };
  }

  const tradeStore: TradeStoreData = loadTradeStore();

  function addSoldPokemonUid(sellerUid: string, pokemonUid: string) {
    if (!sellerUid || !pokemonUid) return;
    const list = tradeStore.soldUidsBySeller[sellerUid] || [];
    if (!list.includes(pokemonUid)) {
      list.push(pokemonUid);
      if (list.length > 500) {
        list.splice(0, list.length - 500);
      }
      tradeStore.soldUidsBySeller[sellerUid] = list;
    }
  }

  function removeSoldPokemonUid(ownerUid: string, pokemonUid: string) {
    if (!ownerUid || !pokemonUid) return;
    const list = tradeStore.soldUidsBySeller[ownerUid];
    if (!list || list.length === 0) return;
    const next = list.filter((u) => u !== pokemonUid);
    if (next.length > 0) {
      tradeStore.soldUidsBySeller[ownerUid] = next;
    } else {
      delete tradeStore.soldUidsBySeller[ownerUid];
    }
  }

  function getLockedPokemonUidsForUid(uid: string): string[] {
    const set = new Set<string>();
    for (const l of tradeStore.listings) {
      if (l.sellerUid === uid && l.pokemon?.uid) {
        set.add(l.pokemon.uid);
      }
    }
    for (const soldUid of tradeStore.soldUidsBySeller[uid] || []) {
      if (soldUid) set.add(soldUid);
    }
    return Array.from(set);
  }

  function saveTradeStore() {
    try {
      fs.writeFileSync(TRADE_STORE_PATH, JSON.stringify(tradeStore), 'utf8');
    } catch (err) {
      console.error('Failed to save trade store:', err);
    }
  }

  function sanitizeTradePokemon(raw: unknown): {
    pokemon: PokemonInstance;
    speciesName: string;
    category: 'basic' | 'median' | 'strong';
  } | null {
    if (!raw || typeof raw !== 'object') return null;
    const p = raw as Partial<PokemonInstance>;
    const speciesId = String(p.speciesId || '').trim().slice(0, 40);
    const category = getTradeCategoryForSpecies(speciesId);
    const species = POKEMON_SPECIES[speciesId];
    if (!category || !species) return null;

    const uid = String(p.uid || '').trim().slice(0, 80);
    if (!uid) return null;

    const level = Math.max(1, Math.min(80, Math.round(Number(p.level) || 10)));
    const maxHp = Math.max(20, Math.min(5000, Math.round(Number(p.maxHp) || species.baseHp)));
    const hp = Math.max(0, Math.min(maxHp, Math.round(p.hp !== undefined ? Number(p.hp) : maxHp)));
    const atk = Math.max(5, Math.min(3000, Math.round(Number(p.atk) || species.baseAtk)));
    const def = Math.max(5, Math.min(3000, Math.round(Number(p.def) || species.baseDef)));
    const spd = Math.max(5, Math.min(3000, Math.round(Number(p.spd) || species.baseSpd)));
    const exp = Math.max(0, Math.round(Number(p.exp) || 0));
    const nextExp = Math.max(10, Math.round(Number(p.nextExp) || 100));
    const nickname = typeof p.nickname === 'string' && p.nickname.trim() ? p.nickname.trim().slice(0, 30) : undefined;

    return {
      pokemon: {
        uid,
        speciesId,
        ...(nickname ? { nickname } : {}),
        level,
        hp,
        maxHp,
        atk,
        def,
        spd,
        exp,
        nextExp,
        ...(typeof p.caughtAtDay === 'number' ? { caughtAtDay: Math.max(1, Math.round(p.caughtAtDay)) } : {}),
        ...(typeof p.caughtArea === 'string' ? { caughtArea: p.caughtArea as AreaId } : {}),
      },
      speciesName: species.name,
      category,
    };
  }

  function getTradeSnapshotForUid(uid: string) {
    return {
      listings: tradeStore.listings,
      pendingSettlements: tradeStore.settlements.filter((s) => s.recipientUid === uid),
      lockedPokemonUids: getLockedPokemonUidsForUid(uid),
    };
  }

  function broadcastTradeUpdate(affectedUids: string[] = [], noticeByUid: Record<string, string> = {}) {
    const affectedSet = new Set(affectedUids);
    for (const p of players.values()) {
      sendJson(p.ws, {
        type: 'trade:sync',
        listings: tradeStore.listings,
        lockedPokemonUids: getLockedPokemonUidsForUid(p.uid),
      });
      if (affectedSet.has(p.uid)) {
        const settlements = tradeStore.settlements.filter((s) => s.recipientUid === p.uid);
        sendJson(p.ws, {
          type: 'trade:settled',
          settlements,
          notice: noticeByUid[p.uid],
        });
      }
    }
  }

  async function requireFirebaseAuth(req: express.Request, res: express.Response): Promise<{ uid: string; name: string } | null> {
    const authHeader = String(req.headers.authorization || '');
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    if (!token) {
      res.status(401).json({ error: 'Token login diperlukan untuk fitur Trade.' });
      return null;
    }
    try {
      const decoded = await adminAuth.verifyIdToken(token);
      return {
        uid: decoded.uid,
        name: String(decoded.name || decoded.email?.split('@')[0] || 'Pelatih').slice(0, 30),
      };
    } catch {
      res.status(401).json({ error: 'Sesi login tidak valid. Silakan masuk ulang.' });
      return null;
    }
  }

  app.get('/api/trade/state', async (req, res) => {
    const authed = await requireFirebaseAuth(req, res);
    if (!authed) return;
    res.json(getTradeSnapshotForUid(authed.uid));
  });

  app.post('/api/trade/listings', async (req, res) => {
    const authed = await requireFirebaseAuth(req, res);
    if (!authed) return;

    const sanitized = sanitizeTradePokemon(req.body?.pokemon);
    if (!sanitized) {
      res.status(400).json({
        error: 'Pokémon tidak valid atau merupakan Pokémon Fusion yang tidak dapat diperjualbelikan.',
      });
      return;
    }

    const myListingsCount = tradeStore.listings.filter((l) => l.sellerUid === authed.uid).length;
    if (myListingsCount >= 12) {
      res.status(400).json({ error: 'Maksimal 12 Pokémon dapat dipajang di etalase secara bersamaan.' });
      return;
    }

    if (tradeStore.listings.some((l) => l.pokemon.uid === sanitized.pokemon.uid && l.sellerUid === authed.uid)) {
      res.status(400).json({ error: 'Pokémon ini sudah terpajang di etalase Trade.' });
      return;
    }

    if ((tradeStore.soldUidsBySeller[authed.uid] || []).includes(sanitized.pokemon.uid)) {
      res.status(400).json({ error: 'Pokémon ini sudah terjual sebelumnya dan tidak dapat dipajang ulang.' });
      return;
    }

    const sellerName =
      String(req.body?.sellerName || authed.name || 'Pelatih').trim().slice(0, 30) || 'Pelatih';
    const adminFee = getTradeAdminFee(sanitized.category);

    const listing: TradeListing = {
      listingId: `trd_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      sellerUid: authed.uid,
      sellerName,
      pokemon: sanitized.pokemon,
      speciesName: sanitized.speciesName,
      category: sanitized.category,
      adminFee,
      createdAt: Date.now(),
      offers: [],
    };

    tradeStore.listings.unshift(listing);
    saveTradeStore();
    broadcastTradeUpdate();
    res.json({ listing, snapshot: getTradeSnapshotForUid(authed.uid) });
  });

  app.delete('/api/trade/listings/:listingId', async (req, res) => {
    const authed = await requireFirebaseAuth(req, res);
    if (!authed) return;

    const listingId = String(req.params.listingId || '');
    const idx = tradeStore.listings.findIndex((l) => l.listingId === listingId);
    if (idx < 0) {
      res.status(404).json({ error: 'Etalase Trade tidak ditemukan atau sudah selesai.' });
      return;
    }

    const listing = tradeStore.listings[idx];
    if (listing.sellerUid !== authed.uid) {
      res.status(403).json({ error: 'Anda tidak berhak membatalkan penjualan pemain lain.' });
      return;
    }

    tradeStore.listings.splice(idx, 1);
    removeSoldPokemonUid(authed.uid, listing.pokemon.uid);

    const affectedUids = [authed.uid];
    const noticeByUid: Record<string, string> = {};
    const now = Date.now();

    tradeStore.settlements.push({
      settlementId: `stl_${now}_${Math.random().toString(36).slice(2, 8)}`,
      recipientUid: authed.uid,
      kind: 'DELIVER_POKEMON',
      coinsDelta: 0,
      pokemon: listing.pokemon,
      message: `${listing.speciesName} Lv.${listing.pokemon.level} dikembalikan dari etalase Trade.`,
      createdAt: now,
    });

    for (const offer of listing.offers) {
      affectedUids.push(offer.buyerUid);
      noticeByUid[offer.buyerUid] = `${listing.speciesName} ditarik penjual. ${offer.totalReserved.toLocaleString('id-ID')} Koin dikembalikan.`;
      tradeStore.settlements.push({
        settlementId: `stl_${now}_${Math.random().toString(36).slice(2, 8)}`,
        recipientUid: offer.buyerUid,
        kind: 'REFUND_COINS',
        coinsDelta: offer.totalReserved,
        message: noticeByUid[offer.buyerUid],
        createdAt: now,
      });
    }

    saveTradeStore();
    broadcastTradeUpdate(affectedUids, noticeByUid);
    res.json({ snapshot: getTradeSnapshotForUid(authed.uid) });
  });

  app.post('/api/trade/listings/:listingId/offers', async (req, res) => {
    const authed = await requireFirebaseAuth(req, res);
    if (!authed) return;

    const listingId = String(req.params.listingId || '');
    const listing = tradeStore.listings.find((l) => l.listingId === listingId);
    if (!listing) {
      res.status(404).json({ error: 'Pokémon sudah terjual atau ditarik dari etalase.' });
      return;
    }
    if (listing.sellerUid === authed.uid) {
      res.status(400).json({ error: 'Anda tidak dapat menawar Pokémon Anda sendiri.' });
      return;
    }

    const rawOffer = Number(req.body?.offerCoins);
    if (!Number.isFinite(rawOffer) || rawOffer < 0) {
      res.status(400).json({ error: 'Harga penawaran minimal 0 Koin.' });
      return;
    }

    const offerCoins = Math.min(1_000_000_000, Math.floor(rawOffer));
    const adminFee = listing.adminFee;
    const totalReserved = offerCoins + adminFee;
    const buyerName =
      String(req.body?.buyerName || authed.name || 'Pelatih').trim().slice(0, 30) || 'Pelatih';
    const now = Date.now();

    const existingOffer = listing.offers.find((o) => o.buyerUid === authed.uid);
    const prevReserved = existingOffer ? existingOffer.totalReserved : 0;
    const deltaReserved = totalReserved - prevReserved;

    let offer: TradeOffer;
    if (existingOffer) {
      existingOffer.offerCoins = offerCoins;
      existingOffer.adminFee = adminFee;
      existingOffer.totalReserved = totalReserved;
      existingOffer.buyerName = buyerName;
      existingOffer.updatedAt = now;
      offer = existingOffer;
    } else {
      offer = {
        offerId: `off_${now}_${Math.random().toString(36).slice(2, 7)}`,
        listingId: listing.listingId,
        buyerUid: authed.uid,
        buyerName,
        offerCoins,
        adminFee,
        totalReserved,
        createdAt: now,
        updatedAt: now,
      };
      listing.offers.push(offer);
    }

    saveTradeStore();
    broadcastTradeUpdate();

    const sellerOnline = players.get(listing.sellerUid);
    if (sellerOnline) {
      sendJson(sellerOnline.ws, {
        type: 'trade:notice',
        message: `${buyerName} menawar ${listing.speciesName} Anda sebesar ${offerCoins.toLocaleString('id-ID')} Koin!`,
      });
    }

    res.json({
      offer,
      deltaReserved,
      snapshot: getTradeSnapshotForUid(authed.uid),
    });
  });

  app.delete('/api/trade/listings/:listingId/offers/:offerId', async (req, res) => {
    const authed = await requireFirebaseAuth(req, res);
    if (!authed) return;

    const listingId = String(req.params.listingId || '');
    const offerId = String(req.params.offerId || '');
    const listing = tradeStore.listings.find((l) => l.listingId === listingId);
    if (!listing) {
      res.status(404).json({ error: 'Listing Trade sudah tidak tersedia.' });
      return;
    }

    const offerIdx = listing.offers.findIndex((o) => o.offerId === offerId);
    if (offerIdx < 0) {
      res.status(404).json({ error: 'Penawaran tidak ditemukan.' });
      return;
    }

    const offer = listing.offers[offerIdx];
    if (offer.buyerUid !== authed.uid) {
      res.status(403).json({ error: 'Anda tidak dapat membatalkan penawaran pemain lain.' });
      return;
    }

    listing.offers.splice(offerIdx, 1);
    const now = Date.now();
    tradeStore.settlements.push({
      settlementId: `stl_${now}_${Math.random().toString(36).slice(2, 8)}`,
      recipientUid: authed.uid,
      kind: 'REFUND_COINS',
      coinsDelta: offer.totalReserved,
      message: `Penawaran ${listing.speciesName} dibatalkan. ${offer.totalReserved.toLocaleString('id-ID')} Koin dikembalikan.`,
      createdAt: now,
    });

    saveTradeStore();
    broadcastTradeUpdate([authed.uid]);
    res.json({ snapshot: getTradeSnapshotForUid(authed.uid) });
  });

  app.post('/api/trade/listings/:listingId/offers/:offerId/respond', async (req, res) => {
    const authed = await requireFirebaseAuth(req, res);
    if (!authed) return;

    const listingId = String(req.params.listingId || '');
    const offerId = String(req.params.offerId || '');
    const action = String(req.body?.action || '').toUpperCase();
    if (action !== 'ACCEPT' && action !== 'REJECT') {
      res.status(400).json({ error: 'Aksi tidak valid.' });
      return;
    }

    const listingIdx = tradeStore.listings.findIndex((l) => l.listingId === listingId);
    if (listingIdx < 0) {
      res.status(404).json({ error: 'Etalase Trade sudah selesai atau tidak ditemukan.' });
      return;
    }

    const listing = tradeStore.listings[listingIdx];
    if (listing.sellerUid !== authed.uid) {
      res.status(403).json({ error: 'Hanya penjual yang dapat menerima atau menolak tawaran.' });
      return;
    }

    const offerIdx = listing.offers.findIndex((o) => o.offerId === offerId);
    if (offerIdx < 0) {
      res.status(404).json({ error: 'Penawaran sudah ditarik oleh pembeli.' });
      return;
    }

    const chosenOffer = listing.offers[offerIdx];
    const now = Date.now();
    const affectedUids: string[] = [];
    const noticeByUid: Record<string, string> = {};

    if (action === 'REJECT') {
      listing.offers.splice(offerIdx, 1);
      affectedUids.push(chosenOffer.buyerUid);
      const rejectMsg = `Penawaran Anda untuk ${listing.speciesName} ditolak penjual. ${chosenOffer.totalReserved.toLocaleString('id-ID')} Koin dikembalikan.`;
      noticeByUid[chosenOffer.buyerUid] = rejectMsg;
      tradeStore.settlements.push({
        settlementId: `stl_${now}_${Math.random().toString(36).slice(2, 8)}`,
        recipientUid: chosenOffer.buyerUid,
        kind: 'REFUND_COINS',
        coinsDelta: chosenOffer.totalReserved,
        message: rejectMsg,
        createdAt: now,
      });

      saveTradeStore();
      broadcastTradeUpdate(affectedUids, noticeByUid);
      res.json({ snapshot: getTradeSnapshotForUid(authed.uid) });
      return;
    }

    // ACCEPT: Selesaikan transaksi secara atomik & kunci UID terjual dari pemilik sebelumnya
    tradeStore.listings.splice(listingIdx, 1);
    addSoldPokemonUid(listing.sellerUid, listing.pokemon.uid);
    removeSoldPokemonUid(chosenOffer.buyerUid, listing.pokemon.uid);
    affectedUids.push(listing.sellerUid, chosenOffer.buyerUid);

    const sellerMsg = `${listing.speciesName} terjual ke ${chosenOffer.buyerName}! Anda menerima +${chosenOffer.offerCoins.toLocaleString('id-ID')} Koin.`;
    noticeByUid[listing.sellerUid] = sellerMsg;
    tradeStore.settlements.push({
      settlementId: `stl_${now}_${Math.random().toString(36).slice(2, 8)}`,
      recipientUid: listing.sellerUid,
      kind: 'PAYOUT_COINS',
      coinsDelta: chosenOffer.offerCoins,
      soldPokemonUid: listing.pokemon.uid,
      message: sellerMsg,
      createdAt: now,
    });

    const buyerMsg = `Penawaran diterima! ${listing.speciesName} Lv.${listing.pokemon.level} berhasil dibeli (Biaya Admin ${listing.adminFee.toLocaleString('id-ID')} Koin).`;
    noticeByUid[chosenOffer.buyerUid] = buyerMsg;
    tradeStore.settlements.push({
      settlementId: `stl_${now}_${Math.random().toString(36).slice(2, 8)}`,
      recipientUid: chosenOffer.buyerUid,
      kind: 'DELIVER_POKEMON',
      coinsDelta: 0,
      pokemon: listing.pokemon,
      message: buyerMsg,
      createdAt: now,
    });

    for (const otherOffer of listing.offers) {
      if (otherOffer.offerId === chosenOffer.offerId) continue;
      affectedUids.push(otherOffer.buyerUid);
      const refundMsg = `${listing.speciesName} terjual ke penawar lain. ${otherOffer.totalReserved.toLocaleString('id-ID')} Koin dikembalikan.`;
      noticeByUid[otherOffer.buyerUid] = refundMsg;
      tradeStore.settlements.push({
        settlementId: `stl_${now}_${Math.random().toString(36).slice(2, 8)}`,
        recipientUid: otherOffer.buyerUid,
        kind: 'REFUND_COINS',
        coinsDelta: otherOffer.totalReserved,
        message: refundMsg,
        createdAt: now,
      });
    }

    saveTradeStore();
    broadcastTradeUpdate(affectedUids, noticeByUid);
    res.json({ snapshot: getTradeSnapshotForUid(authed.uid) });
  });

  app.post('/api/trade/settlements/ack', async (req, res) => {
    const authed = await requireFirebaseAuth(req, res);
    if (!authed) return;

    const ids = Array.isArray(req.body?.settlementIds)
      ? req.body.settlementIds.map(String)
      : [];
    if (ids.length > 0) {
      const idSet = new Set(ids);
      tradeStore.settlements = tradeStore.settlements.filter(
        (s) => !(s.recipientUid === authed.uid && idSet.has(s.settlementId))
      );
      saveTradeStore();
    }

    res.json(getTradeSnapshotForUid(authed.uid));
  });

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws) => {
    let authedUid: string | null = null;

    ws.on('message', async (raw) => {
      let msg: Record<string, unknown>;
      try {
        msg = JSON.parse(String(raw));
      } catch {
        return;
      }

      const type = String(msg.type || '');

      if (type === 'auth') {
        const token = typeof msg.token === 'string' ? msg.token : '';
        if (!token) {
          sendJson(ws, { type: 'auth:error', error: 'Token diperlukan.' });
          return;
        }
        try {
          const decoded = await adminAuth.verifyIdToken(token);
          const uid = decoded.uid;
          authedUid = uid;

          const existing = players.get(uid);
          if (existing && existing.ws !== ws) {
            try {
              existing.ws.close(4000, 'Replaced by new session');
            } catch {
              // ignore
            }
          }

          const areaId = (msg.areaId as AreaId) || existing?.areaId || 'area_0';
          const team = sanitizeTeam(msg.team, false);
          const fallbackTeam = existing?.team || team;
          const coopTeam = sanitizeTeam(msg.coopTeam, true);
          const fallbackCoopTeam = existing?.coopTeam || (coopTeam.length > 0 ? coopTeam : fallbackTeam);
          const balls = msg.balls ? sanitizeBalls(msg.balls) : existing?.balls || { poke_ball: 0, ultra_ball: 0, master_ball: 0 };

          const activePartyId = existing?.partyId && parties.has(existing.partyId) ? existing.partyId : null;
          const activePvpRoomId = existing?.roomId && rooms.has(existing.roomId) ? existing.roomId : null;
          const activeCoopRoomId = existing?.coopRoomId && coopRooms.has(existing.coopRoomId) ? existing.coopRoomId : null;

          const player: ConnectedPlayer = {
            uid,
            ws,
            displayName: String(msg.displayName || decoded.name || 'Pelatih').slice(0, 30),
            characterId:
              msg.characterId === 'misty' || msg.characterId === 'brock'
                ? msg.characterId
                : existing?.characterId || 'ash',
            photoUrl: typeof msg.photoUrl === 'string' ? msg.photoUrl.slice(0, 500) : existing?.photoUrl,
            areaId,
            x: Number(msg.x ?? existing?.x ?? 1030),
            y: Number(msg.y ?? existing?.y ?? 390),
            facing: (msg.facing as ConnectedPlayer['facing']) || existing?.facing || 'down',
            pvpRating: Math.max(0, Math.min(5000, Number(msg.pvpRating ?? existing?.pvpRating ?? 1000))),
            wins: Math.max(0, Number(msg.wins ?? existing?.wins ?? 0)),
            losses: Math.max(0, Number(msg.losses ?? existing?.losses ?? 0)),
            activeSpeciesId: String(msg.activeSpeciesId || fallbackTeam[0]?.speciesId || 'celebi').slice(0, 40),
            activeUid: String(msg.activeUid || existing?.activeUid || fallbackTeam[0]?.uid || '').slice(0, 80),
            team: team.length > 0 ? team : fallbackTeam,
            coopTeam: coopTeam.length > 0 ? coopTeam : fallbackCoopTeam,
            balls,
            status: activePvpRoomId ? 'IN_BATTLE' : activeCoopRoomId ? 'IN_COOP_BATTLE' : 'IDLE',
            roomId: activePvpRoomId,
            partyId: activePartyId,
            coopRoomId: activeCoopRoomId,
          };

          players.set(uid, player);
          sendJson(ws, { type: 'auth:ok', uid, onlineCount: players.size });
          sendJson(ws, {
            type: 'trade:sync',
            listings: tradeStore.listings,
            lockedPokemonUids: getLockedPokemonUidsForUid(uid),
          });
          const pendingTradeSettlements = tradeStore.settlements.filter((s) => s.recipientUid === uid);
          if (pendingTradeSettlements.length > 0) {
            sendJson(ws, { type: 'trade:settled', settlements: pendingTradeSettlements });
          }
          broadcastAreaPresence(player.areaId);
          broadcastGlobalOnlineList();

          if (player.partyId) {
            const party = parties.get(player.partyId);
            if (party) {
              sendJson(ws, { type: 'coop:party_sync', party: buildPartyState(party) });
            }
          }
          if (player.roomId) {
            const room = rooms.get(player.roomId);
            if (room) {
              sendJson(ws, { type: 'pvp:state', state: buildPvpStateFor(room, uid) });
            }
          }
          if (player.coopRoomId) {
            const cRoom = coopRooms.get(player.coopRoomId);
            if (cRoom) {
              sendJson(ws, { type: 'coop:state', state: buildCoopStateFor(cRoom, uid) });
            }
          }
        } catch {
          sendJson(ws, { type: 'auth:error', error: 'Sesi login tidak valid.' });
        }
        return;
      }

      if (!authedUid) return;
      const player = players.get(authedUid);
      if (!player) return;

      if (type === 'presence:move') {
        const prevArea = player.areaId;
        const nextArea = (msg.areaId as AreaId) || player.areaId;
        player.areaId = nextArea;
        player.x = Math.max(0, Math.min(3600, Number(msg.x ?? player.x)));
        player.y = Math.max(0, Math.min(2010, Number(msg.y ?? player.y)));
        if (msg.facing === 'down' || msg.facing === 'up' || msg.facing === 'left' || msg.facing === 'right') {
          player.facing = msg.facing;
        }
        if (typeof msg.displayName === 'string' && msg.displayName.trim()) {
          player.displayName = msg.displayName.trim().slice(0, 30);
        }
        if (msg.characterId === 'ash' || msg.characterId === 'misty' || msg.characterId === 'brock') {
          player.characterId = msg.characterId;
        }
        if (typeof msg.activeSpeciesId === 'string' && msg.activeSpeciesId) {
          player.activeSpeciesId = msg.activeSpeciesId.slice(0, 40);
        }

        if (prevArea !== nextArea) {
          broadcastAreaPresence(prevArea);
          broadcastAreaPresence(nextArea);
          broadcastGlobalOnlineList();
        } else {
          const presence = toPresence(player);
          for (const other of players.values()) {
            if (other.uid !== player.uid && other.areaId === player.areaId) {
              sendJson(other.ws, { type: 'presence:moved', player: presence });
            }
          }
        }
        return;
      }

      if (type === 'presence:sync_team') {
        const updatedTeam = sanitizeTeam(msg.team, false);
        if (updatedTeam.length > 0) {
          player.team = updatedTeam;
        }
        const updatedCoopTeam = sanitizeTeam(msg.coopTeam, true);
        if (updatedCoopTeam.length > 0) {
          player.coopTeam = updatedCoopTeam;
        }
        if (msg.balls) {
          player.balls = sanitizeBalls(msg.balls);
        }
        if (typeof msg.activeUid === 'string' && msg.activeUid) {
          player.activeUid = msg.activeUid.slice(0, 80);
        }
        if (typeof msg.displayName === 'string' && msg.displayName.trim()) {
          player.displayName = msg.displayName.trim().slice(0, 30);
        }
        if (msg.characterId === 'ash' || msg.characterId === 'misty' || msg.characterId === 'brock') {
          player.characterId = msg.characterId;
        }
        if (typeof msg.activeSpeciesId === 'string' && msg.activeSpeciesId) {
          player.activeSpeciesId = msg.activeSpeciesId.slice(0, 40);
        }
        if (typeof msg.pvpRating === 'number') {
          player.pvpRating = Math.max(0, Math.min(5000, Math.round(msg.pvpRating)));
        }
        if (player.partyId) {
          const party = parties.get(player.partyId);
          if (party) emitPartySync(party);
        }
        broadcastAreaPresence(player.areaId);
        broadcastGlobalOnlineList();
        return;
      }

      if (type === 'duel:send_invite') {
        const targetUid = String(msg.targetUid || '');
        const target = players.get(targetUid);
        const myTeam = sanitizeTeam(msg.team, false);
        if (myTeam.length > 0) player.team = myTeam;

        if (!target || target.uid === player.uid) {
          sendJson(ws, { type: 'duel:error', error: 'Pemain tidak ditemukan atau sudah offline.' });
          return;
        }
        if (player.status !== 'IDLE') {
          sendJson(ws, { type: 'duel:error', error: 'Anda sedang berada dalam pertarungan lain.' });
          return;
        }
        if (target.status !== 'IDLE') {
          sendJson(ws, { type: 'duel:error', error: `${target.displayName} sedang bertarung.` });
          return;
        }
        if (player.team.length === 0) {
          sendJson(ws, { type: 'duel:error', error: 'Tim Pokémon Anda kosong.' });
          return;
        }

        const inviteId = `inv_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
        const invite: PendingInvite = {
          inviteId,
          kind: 'DUEL',
          fromUid: player.uid,
          toUid: target.uid,
          expiresAt: Date.now() + INVITE_TIMEOUT_MS,
        };
        invites.set(inviteId, invite);

        sendJson(target.ws, {
          type: 'duel:incoming_invite',
          invite: {
            inviteId,
            kind: 'DUEL',
            fromUid: player.uid,
            fromName: player.displayName,
            fromRating: player.pvpRating,
            fromActiveSpeciesId: player.activeSpeciesId,
            fromTeamCount: player.team.length,
            expiresAt: invite.expiresAt,
          },
        });
        sendJson(ws, {
          type: 'duel:invite_sent',
          kind: 'DUEL',
          inviteId,
          targetUid: target.uid,
          targetName: target.displayName,
        });
        return;
      }

      if (type === 'coop:send_invite') {
        const targetUid = String(msg.targetUid || '');
        const target = players.get(targetUid);
        const myCoopTeam = sanitizeTeam(msg.coopTeam, true);
        if (myCoopTeam.length > 0) player.coopTeam = myCoopTeam;
        if (msg.balls) player.balls = sanitizeBalls(msg.balls);
        if (typeof msg.activeUid === 'string') player.activeUid = msg.activeUid.slice(0, 80);

        if (!target || target.uid === player.uid) {
          sendJson(ws, { type: 'duel:error', error: 'Pemain tidak ditemukan atau sudah offline.' });
          return;
        }
        if (player.status !== 'IDLE' || target.status !== 'IDLE') {
          sendJson(ws, { type: 'duel:error', error: 'Salah satu pemain sedang berada dalam pertarungan.' });
          return;
        }
        if (player.partyId || target.partyId) {
          sendJson(ws, { type: 'duel:error', error: 'Anda atau pemain tersebut sudah tergabung dalam Tim Co-op.' });
          return;
        }

        const inviteId = `coop_inv_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
        const invite: PendingInvite = {
          inviteId,
          kind: 'COOP',
          fromUid: player.uid,
          toUid: target.uid,
          expiresAt: Date.now() + INVITE_TIMEOUT_MS,
        };
        invites.set(inviteId, invite);

        sendJson(target.ws, {
          type: 'duel:incoming_invite',
          invite: {
            inviteId,
            kind: 'COOP',
            fromUid: player.uid,
            fromName: player.displayName,
            fromRating: player.pvpRating,
            fromActiveSpeciesId: player.activeSpeciesId,
            fromTeamCount: player.team.length,
            expiresAt: invite.expiresAt,
          },
        });
        sendJson(ws, {
          type: 'duel:invite_sent',
          kind: 'COOP',
          inviteId,
          targetUid: target.uid,
          targetName: target.displayName,
        });
        return;
      }

      if (type === 'coop:respond_invite') {
        const inviteId = String(msg.inviteId || '');
        const accept = Boolean(msg.accept);
        const invite = invites.get(inviteId);
        if (!invite || invite.kind !== 'COOP' || invite.toUid !== player.uid) {
          sendJson(ws, { type: 'duel:error', error: 'Undangan Tim Battle sudah kedaluwarsa.' });
          return;
        }
        invites.delete(inviteId);

        const leader = players.get(invite.fromUid);
        if (!leader) {
          sendJson(ws, { type: 'duel:error', error: 'Pengundang sudah keluar.' });
          return;
        }

        if (!accept) {
          sendJson(leader.ws, {
            type: 'duel:declined',
            kind: 'COOP',
            byName: player.displayName,
          });
          return;
        }

        const myCoopTeam = sanitizeTeam(msg.coopTeam, true);
        if (myCoopTeam.length > 0) player.coopTeam = myCoopTeam;
        if (msg.balls) player.balls = sanitizeBalls(msg.balls);
        if (typeof msg.activeUid === 'string') player.activeUid = msg.activeUid.slice(0, 80);

        if (leader.status !== 'IDLE' || player.status !== 'IDLE') {
          sendJson(ws, { type: 'duel:error', error: 'Salah satu pemain sedang bertarung.' });
          return;
        }
        if (leader.partyId || player.partyId) {
          sendJson(ws, { type: 'duel:error', error: 'Salah satu pemain sudah berada dalam Tim Co-op lain.' });
          return;
        }

        const partyId = `party_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
        const party: CoopParty = {
          partyId,
          leaderUid: leader.uid,
          memberUids: [leader.uid, player.uid],
        };
        parties.set(partyId, party);
        leader.partyId = partyId;
        player.partyId = partyId;

        emitPartySync(party);
        broadcastAreaPresence(leader.areaId);
        if (player.areaId !== leader.areaId) {
          broadcastAreaPresence(player.areaId);
        }
        broadcastGlobalOnlineList();
        return;
      }

      if (type === 'coop:leave_party') {
        if (!player.partyId) return;
        disbandParty(
          player.partyId,
          `${player.displayName} membubarkan Tim Battle Co-op.`,
          player.uid
        );
        return;
      }

      if (type === 'coop:start_encounter') {
        if (!player.partyId) return;
        const party = parties.get(player.partyId);
        if (!party) {
          player.partyId = null;
          return;
        }
        const partnerUid = party.memberUids.find((u) => u !== player.uid);
        const partner = partnerUid ? players.get(partnerUid) : undefined;
        if (!partner) {
          disbandParty(party.partyId, 'Rekan Tim Co-op tidak terhubung.', player.uid);
          return;
        }
        if (player.status !== 'IDLE' || partner.status !== 'IDLE') {
          sendJson(ws, { type: 'duel:error', error: 'Salah satu anggota tim sedang bertarung.' });
          return;
        }

        const triggerTeam = sanitizeTeam(msg.coopTeam, true);
        if (triggerTeam.length > 0) player.coopTeam = triggerTeam;
        if (msg.balls) player.balls = sanitizeBalls(msg.balls);
        if (typeof msg.activeUid === 'string') player.activeUid = msg.activeUid.slice(0, 80);

        const buildMember = (cp: ConnectedPlayer): CoopRoomMember | null => {
          const teamCopy = (cp.coopTeam.length > 0 ? cp.coopTeam : cp.team).map((p) => ({ ...p }));
          if (teamCopy.length === 0 || !teamCopy.some((p) => p.hp > 0)) return null;
          let activeIdx = teamCopy.findIndex((p) => p.uid === cp.activeUid && p.hp > 0);
          if (activeIdx < 0) activeIdx = teamCopy.findIndex((p) => p.hp > 0);
          if (activeIdx < 0) return null;
          return {
            uid: cp.uid,
            displayName: cp.displayName,
            activeIndex: activeIdx,
            team: teamCopy,
            improve: createDefaultRemoteImproveState(),
            balls: { ...cp.balls },
            pendingAction: null,
            needSwitchOnly: false,
            expGained: 0,
            coinsGained: 0,
            caughtEnemies: [],
          };
        };

        const m0 = buildMember(player);
        const m1 = buildMember(partner);
        if (!m0 || !m1) {
          sendJson(ws, {
            type: 'duel:error',
            error: 'Semua Pokémon Anda atau rekan kelelahan. Pulihkan HP terlebih dahulu!',
          });
          sendJson(partner.ws, {
            type: 'duel:error',
            error: 'Tim Battle batal: salah satu tim perlu pemulihan HP terlebih dahulu.',
          });
          return;
        }

        const areaId = (msg.areaId as AreaId) || player.areaId || 'area_0';
        const primarySpeciesId = String(msg.speciesId || 'celebi');
        const maxCoopLv = 80;
        const level = Math.max(30, Math.min(maxCoopLv, Math.round(Number(msg.level) || 30)));
        const partnerSpeciesId = pickRandomAreaWildSpecies(areaId, primarySpeciesId);

        const enemy0 = buildCoopWildEnemy(primarySpeciesId, level, 0, areaId);
        const enemy1 = buildCoopWildEnemy(partnerSpeciesId, level, 1, areaId);

        const roomId = `coop_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
        const cRoom: CoopRoom = {
          roomId,
          partyId: party.partyId,
          areaId,
          turnNumber: 1,
          phase: 'CHOOSING',
          turnDeadlineAt: Date.now() + TURN_TIMEOUT_MS,
          members: [m0, m1],
          enemies: [enemy0, enemy1],
          events: [],
          logMessage: `Tim Battle 2v2! ${enemy0.name} Lv.${enemy0.level} & ${enemy1.name} Lv.${enemy1.level} menghadang bersama!`,
          ballsConsumedByUid: {},
        };

        coopRooms.set(roomId, cRoom);
        player.status = 'IN_COOP_BATTLE';
        player.coopRoomId = roomId;
        partner.status = 'IN_COOP_BATTLE';
        partner.coopRoomId = roomId;

        broadcastAreaPresence(player.areaId);
        if (partner.areaId !== player.areaId) {
          broadcastAreaPresence(partner.areaId);
        }
        broadcastGlobalOnlineList();
        emitCoopRoomState(cRoom);
        return;
      }

      if (type === 'coop:action') {
        const roomId = String(msg.roomId || '');
        const cRoom = coopRooms.get(roomId);
        if (!cRoom || cRoom.phase !== 'CHOOSING') return;

        const member = cRoom.members.find((m) => m.uid === player.uid);
        if (!member) return;

        const action = msg.action as Partial<CoopBattleActionPayload> | undefined;
        if (!action) return;

        if (member.needSwitchOnly) {
          if (action.kind !== 'SWITCH') return;
          const idx = Number(action.targetIndex);
          if (!Number.isInteger(idx) || !member.team[idx] || member.team[idx].hp <= 0) return;
          member.pendingAction = { kind: 'SWITCH', targetIndex: idx };
        } else if (action.kind === 'FLEE') {
          member.pendingAction = { kind: 'FLEE' };
        } else if (action.kind === 'MOVE') {
          const stageActive = getEffectiveStagePokemon(
            member.team,
            member.activeIndex,
            member.improve
          ).pokemon;
          if (!stageActive || stageActive.hp <= 0) return;
          const moveIdx = Math.max(
            0,
            Math.min(stageActive.moves.length - 1, Number(action.moveIndex) || 0)
          );
          const targetIdx = (action.targetEnemyIndex === 1 ? 1 : 0) as 0 | 1;
          member.pendingAction = { kind: 'MOVE', moveIndex: moveIdx, targetEnemyIndex: targetIdx };
        } else if (action.kind === 'CATCH') {
          const ballId = action.ballId;
          if (!ballId || !BALL_CATCH_INFO[ballId] || (member.balls[ballId] || 0) <= 0) return;
          const targetIdx = (action.targetEnemyIndex === 1 ? 1 : 0) as 0 | 1;
          const targetEnemy = cRoom.enemies[targetIdx];
          if (!targetEnemy || targetEnemy.status !== 'ACTIVE' || targetEnemy.uncatchable || cRoom.areaId === 'area_4a') {
            return;
          }
          member.pendingAction = { kind: 'CATCH', ballId, targetEnemyIndex: targetIdx };
        } else if (action.kind === 'USE_BERRY') {
          const berryId = String(action.berryId || '');
          const berry = BERRY_MAP[berryId];
          const stageActive = getEffectiveStagePokemon(
            member.team,
            member.activeIndex,
            member.improve
          ).pokemon;
          if (!berry || berry.healAmount <= 0 || !stageActive || stageActive.hp <= 0) {
            return;
          }
          member.pendingAction = { kind: 'USE_BERRY', berryId };
        } else if (action.kind === 'IMPROVE') {
          const impAction = action as Extract<CoopBattleActionPayload, { kind: 'IMPROVE' }>;
          const check = sanitizeAndApplyRemoteImprove(
            member.team,
            member.activeIndex,
            member.improve,
            impAction
          );
          if (!check.ok) {
            sendJson(ws, { type: 'duel:error', error: check.error });
            return;
          }
          member.pendingAction = impAction;
        } else if (action.kind === 'SWITCH') {
          const idx = Number(action.targetIndex);
          if (
            !Number.isInteger(idx) ||
            idx === member.activeIndex ||
            !member.team[idx] ||
            member.team[idx].hp <= 0
          ) {
            return;
          }
          member.pendingAction = { kind: 'SWITCH', targetIndex: idx };
        } else {
          return;
        }

        const bothReady = cRoom.members.every((m) => m.pendingAction !== null);
        if (bothReady) {
          resolveCoopTurn(cRoom);
        } else {
          emitCoopRoomState(cRoom);
        }
        return;
      }

      if (type === 'duel:respond_invite') {
        const inviteId = String(msg.inviteId || '');
        const accept = Boolean(msg.accept);
        const invite = invites.get(inviteId);
        if (!invite || invite.kind !== 'DUEL' || invite.toUid !== player.uid) {
          sendJson(ws, { type: 'duel:error', error: 'Undangan duel sudah kedaluwarsa.' });
          return;
        }
        invites.delete(inviteId);

        const challenger = players.get(invite.fromUid);
        if (!challenger) {
          sendJson(ws, { type: 'duel:error', error: 'Penantang sudah keluar.' });
          return;
        }

        if (!accept) {
          sendJson(challenger.ws, {
            type: 'duel:declined',
            kind: 'DUEL',
            byName: player.displayName,
          });
          return;
        }

        const myTeam = sanitizeTeam(msg.team, false);
        if (myTeam.length > 0) player.team = myTeam;

        if (challenger.status !== 'IDLE' || player.status !== 'IDLE') {
          sendJson(ws, { type: 'duel:error', error: 'Salah satu pemain sedang dalam pertarungan.' });
          return;
        }
        if (challenger.team.length === 0 || player.team.length === 0) {
          sendJson(ws, { type: 'duel:error', error: 'Tim Pokémon belum siap untuk duel.' });
          return;
        }

        const roomId = `pvp_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
        const sideA: PvpRoomSide = {
          uid: challenger.uid,
          displayName: challenger.displayName,
          pvpRating: challenger.pvpRating,
          activeIndex: 0,
          team: challenger.team.map((p) => ({ ...p, hp: p.maxHp })),
          improve: createDefaultRemoteImproveState(),
          pendingAction: null,
          needSwitchOnly: false,
        };
        const sideB: PvpRoomSide = {
          uid: player.uid,
          displayName: player.displayName,
          pvpRating: player.pvpRating,
          activeIndex: 0,
          team: player.team.map((p) => ({ ...p, hp: p.maxHp })),
          improve: createDefaultRemoteImproveState(),
          pendingAction: null,
          needSwitchOnly: false,
        };

        const room: PvpRoom = {
          roomId,
          turnNumber: 1,
          phase: 'CHOOSING',
          turnDeadlineAt: Date.now() + TURN_TIMEOUT_MS,
          sides: [sideA, sideB],
          events: [],
          logMessage: `Duel tim penuh dimulai! ${sideA.displayName} vs ${sideB.displayName}.`,
          winnerUid: null,
          ratingDeltaByUid: {},
        };

        rooms.set(roomId, room);
        challenger.status = 'IN_BATTLE';
        challenger.roomId = roomId;
        player.status = 'IN_BATTLE';
        player.roomId = roomId;

        broadcastAreaPresence(challenger.areaId);
        if (player.areaId !== challenger.areaId) {
          broadcastAreaPresence(player.areaId);
        }
        broadcastGlobalOnlineList();
        emitRoomState(room);
        return;
      }

      if (type === 'pvp:action') {
        const roomId = String(msg.roomId || '');
        const room = rooms.get(roomId);
        if (!room || room.phase !== 'CHOOSING') return;

        const side = room.sides.find((s) => s.uid === player.uid);
        if (!side) return;

        const action = msg.action as Partial<PvpBattleActionPayload> | undefined;
        if (!action) return;

        if (side.needSwitchOnly) {
          if (action.kind !== 'SWITCH') return;
          const idx = Number(action.targetIndex);
          if (!Number.isInteger(idx) || !side.team[idx] || side.team[idx].hp <= 0) return;
          side.pendingAction = { kind: 'SWITCH', targetIndex: idx };
        } else if (action.kind === 'MOVE') {
          const stageActive = getEffectiveStagePokemon(
            side.team,
            side.activeIndex,
            side.improve
          ).pokemon;
          if (!stageActive || stageActive.hp <= 0) return;
          const moveIdx = Math.max(
            0,
            Math.min(stageActive.moves.length - 1, Number(action.moveIndex) || 0)
          );
          side.pendingAction = { kind: 'MOVE', moveIndex: moveIdx };
        } else if (action.kind === 'USE_BERRY') {
          const berryId = String(action.berryId || '');
          const berry = BERRY_MAP[berryId];
          const stageActive = getEffectiveStagePokemon(
            side.team,
            side.activeIndex,
            side.improve
          ).pokemon;
          if (!berry || berry.healAmount <= 0 || !stageActive || stageActive.hp <= 0) {
            return;
          }
          side.pendingAction = { kind: 'USE_BERRY', berryId };
        } else if (action.kind === 'IMPROVE') {
          const impAction = action as Extract<PvpBattleActionPayload, { kind: 'IMPROVE' }>;
          const check = sanitizeAndApplyRemoteImprove(
            side.team,
            side.activeIndex,
            side.improve,
            impAction
          );
          if (!check.ok) {
            sendJson(ws, { type: 'duel:error', error: check.error });
            return;
          }
          side.pendingAction = impAction;
        } else if (action.kind === 'SWITCH') {
          const idx = Number(action.targetIndex);
          if (
            !Number.isInteger(idx) ||
            idx === side.activeIndex ||
            !side.team[idx] ||
            side.team[idx].hp <= 0
          ) {
            return;
          }
          side.pendingAction = { kind: 'SWITCH', targetIndex: idx };
        } else {
          return;
        }

        const bothReady = room.sides.every((s) => s.pendingAction !== null);
        if (bothReady) {
          resolvePvpTurn(room);
        } else {
          emitRoomState(room);
        }
        return;
      }

      if (type === 'pvp:forfeit') {
        const roomId = String(msg.roomId || '');
        const room = rooms.get(roomId);
        if (!room || room.phase !== 'CHOOSING') return;
        const opp = room.sides.find((s) => s.uid !== player.uid);
        if (opp) {
          finishPvpRoom(room, opp.uid, `${player.displayName} menyerah.`);
        }
      }
    });

    ws.on('close', () => {
      if (!authedUid) return;
      const current = players.get(authedUid);
      if (!current || current.ws !== ws) return;

      const area = current.areaId;
      const roomId = current.roomId;
      const partyId = current.partyId;
      const coopRoomId = current.coopRoomId;
      players.delete(authedUid);
      broadcastAreaPresence(area);
      broadcastGlobalOnlineList();

      if (roomId) {
        const room = rooms.get(roomId);
        if (room && room.phase === 'CHOOSING') {
          // Give brief 8s grace period on reconnect before awarding forfeit win
          setTimeout(() => {
            const reconnected = players.get(authedUid!);
            const activeRoom = rooms.get(roomId);
            if (!reconnected && activeRoom && activeRoom.phase === 'CHOOSING') {
              const opp = activeRoom.sides.find((s) => s.uid !== authedUid);
              if (opp) {
                finishPvpRoom(activeRoom, opp.uid, `${current.displayName} terputus dari koneksi.`);
              }
            }
          }, 8000);
        }
      }

      if (coopRoomId) {
        const cRoom = coopRooms.get(coopRoomId);
        if (cRoom && cRoom.phase === 'CHOOSING') {
          setTimeout(() => {
            const reconnected = players.get(authedUid!);
            const activeCRoom = coopRooms.get(coopRoomId);
            if (!reconnected && activeCRoom && activeCRoom.phase === 'CHOOSING') {
              finishCoopRoom(
                activeCRoom,
                'FLED',
                `${current.displayName} terputus dari koneksi. Tim Battle dibubarkan.`
              );
            }
          }, 8000);
        }
      }

      if (partyId) {
        setTimeout(() => {
          const reconnected = players.get(authedUid!);
          if (!reconnected && parties.has(partyId)) {
            disbandParty(partyId, `${current.displayName} keluar dari permainan.`, authedUid!);
          }
        }, 8000);
      }
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  server.listen(PORT, HOST, () => {
    console.log(`Dunia Pokemon server running at http://${HOST}:${PORT}`);
  });
}

void startServer();
