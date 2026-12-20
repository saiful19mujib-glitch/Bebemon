export type AreaId =
  | 'area_0'
  | 'area_1'
  | 'area_1b'
  | 'area_1c'
  | 'area_1d'
  | 'area_2a'
  | 'area_2b'
  | 'area_2c'
  | 'area_2d'
  | 'area_2e'
  | 'area_2f'
  | 'area_3a'
  | 'area_3b'
  | 'area_3c'
  | 'area_3d'
  | 'area_underwater'
  | 'area_4a'
  | 'area_4b'
  | 'area_4c'
  | 'area_4d';

export type SeasonId = 'semi' | 'panas' | 'gugur' | 'salju';

export type SpeedMultiplier = 0.5 | 1 | 2;

export type ZoomLevel = 0.5 | 0.75 | 1 | 1.5;

export type TrainerCharacterId = 'ash' | 'misty' | 'brock';

export interface TrainerCharacterDef {
  id: TrainerCharacterId;
  name: string;
  role: string;
  description: string;
  frontPath: string;
  sheetPath: string;
  sheetLayout: 'three_col' | 'two_row';
  accentColor: string;
}

export type PokemonType =
  | 'Rumput'
  | 'Psikis'
  | 'Api'
  | 'Air'
  | 'Listrik'
  | 'Es'
  | 'Naga'
  | 'Baja'
  | 'Hantu'
  | 'Terbang'
  | 'Tanah'
  | 'Serangga'
  | 'Racun'
  | 'Normal';

export type BuildingId =
  | 'rumah_player'
  | 'poke_market'
  | 'poke_center_mart'
  | 'poke_center_mart_2d'
  | 'poke_training_center'
  | 'poke_training_center_2b'
  | 'lahan_sewa_00';

export type BallId = 'poke_ball' | 'ultra_ball' | 'master_ball';

export type ImproveCardId = 'fusion_card' | 'mega_card' | 'hyper_card';

export interface MoveDef {
  id: string;
  name: string;
  type: PokemonType;
  power: number;
  accuracy: number;
  description: string;
}

export type PokemonCategory = 'basic' | 'median' | 'strong';

export interface PokemonSpecies {
  id: string;
  dexNumber: number;
  name: string;
  category: PokemonCategory;
  types: PokemonType[];
  spritePath: string;
  spriteSize: number; // Ukuran proporsional di kanvas dunia (px)
  baseHp: number;
  baseAtk: number;
  baseDef: number;
  baseSpd: number;
  catchRate: number; // 0.1 - 1.0 basis
  baseExpYield: number;
  coinReward: number;
  moves: MoveDef[];
  habitatArea: AreaId;
  recommendedLevel: number;
  isBoss?: boolean;
  uncatchable?: boolean;
  description: string;
}

export interface PokemonInstance {
  uid: string;
  speciesId: string;
  nickname?: string;
  level: number;
  hp: number;
  maxHp: number;
  atk: number;
  def: number;
  spd: number;
  exp: number;
  nextExp: number;
  caughtAtDay?: number;
  caughtArea?: AreaId;
}

export type BerryCategory = 'alam' | 'musiman';

export interface BerryDef {
  id: string;
  name: string;
  category: BerryCategory;
  preferredSeason?: SeasonId;
  seedPrice: number;
  berrySellPrice: number;
  berryBuyPrice: number;
  growthMinutes: number; // Durasi tumbuh dalam menit game
  healAmount: number;
  color: string;
  dualColor?: string;
  description: string;
}

export interface Area2EFarmBounds {
  x: number;
  y: number;
  cols: number;
  rows: number;
}

export interface GardenPlot {
  index: number;
  berryId: string | null;
  progress: number; // 0..100
  watered: boolean;
  readyToHarvest: boolean;
}

export interface PortalDef {
  id: string;
  x: number;
  y: number;
  radius: number;
  targetArea: AreaId;
  targetX: number;
  targetY: number;
  label: string;
  directionHint: string;
}

export interface ShipDockDef {
  id: string;
  fromArea: AreaId;
  toArea: AreaId;
  targetX: number;
  targetY: number;
  boardX: number;
  boardY: number;
  boardRadius: number;
  shipX: number;
  shipY: number;
  shipW: number;
  shipH: number;
  facing: 'east' | 'west';
  fareCoins: number;
  label: string;
  promptLabel: string;
  routeTitle: string;
}

interface SignpostDef {
  id: string;
  x: number;
  y: number;
  title: string;
  subtitle: string;
}

interface RoadMarkingDef {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  label?: string;
}

export interface BuildingPlacement {
  id: BuildingId;
  name: string;
  subtitle: string;
  areaId: AreaId;
  x: number;
  y: number;
  width: number;
  height: number;
  doorX: number;
  doorY: number;
  spritePath: string;
}

export interface Area0Layout {
  houseX: number;
  houseY: number;
  gardenX: number;
  gardenY: number;
}

export interface WildSpawnDef {
  spawnId: string;
  speciesId: string;
  level: number;
  waypoints: Array<{ x: number; y: number }>;
  patrolSpeed: number;
  uncatchable?: boolean;
}

export interface ForageNodeDef {
  id: string;
  areaId: AreaId;
  x: number;
  y: number;
  berryId: string;
  respawnMinutes: number;
}

export interface AreaDef {
  id: AreaId;
  code: string;
  name: string;
  subtitle: string;
  bgPath: string;
  width: number;
  height: number;
  portals: PortalDef[];
  signposts: SignpostDef[];
  roadMarkings: RoadMarkingDef[];
  spawns: WildSpawnDef[];
  forageNodes: ForageNodeDef[];
}

interface BagInventory {
  balls: Record<BallId, number>;
  berries: Record<string, number>;
  seeds: Record<string, number>;
  cards: Record<ImproveCardId, number>;
}

export interface GameStateData {
  version: number;
  slotIndex: number | null;
  playerName: string;
  characterId?: TrainerCharacterId;
  area0LayoutConfigured?: boolean;
  areaId: AreaId;
  playerX: number;
  playerY: number;
  coins: number;
  seasonIndex: number; // 0..3
  day: number; // 1..14
  totalDays: number;
  minuteOfDay: number; // 0..1439
  autoPlay: boolean;
  speedMultiplier: SpeedMultiplier;
  activePokemonUid: string;
  team: PokemonInstance[];
  storage: PokemonInstance[];
  workerPokemonUid: string | null;
  guardPokemonUid: string | null;
  guardFainted?: boolean;
  lastRaidAckAt?: number;
  gardenPlots: GardenPlot[];
  rentedGardenPlots: GardenPlot[];
  rentedGardenExpiryDay: number;
  area2eFarmBounds?: Area2EFarmBounds | null;
  forageCooldowns: Record<string, number>; // nodeId -> > 0 jika sudah dipetik hari ini (reset tiap ganti hari)
  bag: BagInventory;
  homeInventory: Record<string, number>; // Hasil panen 2x masuk Inventori Rumah
  redeemedCodes: string[];
  caughtSpeciesIds: string[];
  tournamentProgress?: PlayerTournamentSessionProgress | null;
  claimedTournamentSessions?: string[];
  quests?: QuestState;
  lastAdWatchedTimestamp?: number;
  savedAt: string;
}

export type QuestPeriod = 'daily' | 'weekly' | 'seasonal';

export type QuestMetric =
  | 'forage_berry'
  | 'catch_pokemon'
  | 'farm_action'
  | 'battle_win'
  | 'train_exp'
  | 'use_improve';

export interface QuestRewardDef {
  coins: number;
  balls?: Partial<Record<BallId, number>>;
  berries?: Record<string, number>;
  seeds?: Record<string, number>;
  cards?: Partial<Record<ImproveCardId, number>>; // 1 kartu = +10× pakai
}

export interface QuestDef {
  id: string;
  period: QuestPeriod;
  title: string;
  description: string;
  metric: QuestMetric;
  target: number;
  reward: QuestRewardDef;
}

export interface QuestPeriodProgress {
  periodKey: number;
  progress: Partial<Record<QuestMetric, number>>;
  claimedIds: string[];
}

export interface QuestState {
  daily: QuestPeriodProgress;
  weekly: QuestPeriodProgress;
  seasonal: QuestPeriodProgress;
}

export interface SaveSlotSummary {
  slotIndex: number;
  empty: boolean;
  playerName?: string;
  characterId?: TrainerCharacterId;
  areaName?: string;
  seasonName?: string;
  day?: number;
  coins?: number;
  caughtCount?: number;
  savedAt?: string;
}

export type AppScreen =
  | 'TITLE'
  | 'NEW_SETUP'
  | 'CHARACTER'
  | 'LOAD_SELECT'
  | 'STARTER'
  | 'LAYOUT_SETUP'
  | 'COIN_BONUS'
  | 'PLAYING'
  | 'TOURNAMENT'
  | 'ENCYCLOPEDIA';

export type TasTab = 'TIM' | 'BERRY' | 'POKEBALL' | 'LETAK_RUMAH' | 'SIMPAN' | 'ENSIKLOPEDIA';

export type ActiveModal =
  | null
  | { type: 'BUILDING'; buildingId: BuildingId; initialPlotIndex?: number }
  | { type: 'GARDEN_PLOT'; plotIndex: number }
  | { type: 'BAG'; initialTab?: TasTab }
  | { type: 'LEADERBOARD'; initialTab?: 'TRADE' | 'ONLINE' }
  | { type: 'CODE_AD' }
  | { type: 'WORLD_MAP' }
  | { type: 'Q_AND_T'; initialTab?: 'QUEST' | 'TOURNAMENT' }
  | { type: 'VISIT_ESTATE'; ownerUid: string }
  | {
      type: 'SHIP_TRAVEL';
      fromArea: AreaId;
      toArea: AreaId;
      targetX: number;
      targetY: number;
      fareCoins: number;
      routeTitle: string;
    };

type BattlePhase =
  | 'PLAYER_CHOICE'
  | 'DAMAGE_ANIM'
  | 'FAINT_ANIM'
  | 'CAPTURE_ANIM'
  | 'IMPROVE_ANIM'
  | 'ITEM_ANIM'
  | 'BATTLE_END';

export type FusionFormId =
  | 'pikamew'
  | 'pikamewth'
  | 'mewmeoth'
  | 'macevi'
  | 'starnix'
  | 'marsmemew'
  | 'snorduck'
  | 'mr_mimirie';

export interface FusionFormDef {
  id: FusionFormId;
  name: string;
  types: PokemonType[];
  spritePath: string;
  requiredSpeciesIds: string[];
  statMultiplier: number;
  moves: MoveDef[];
  description: string;
}

export type HyperFormId = 'arceus' | 'shadow_arceus' | 'shine_arceus';

export interface HyperFormDef {
  id: HyperFormId;
  name: string;
  types: PokemonType[];
  spritePath: string;
  /** Tiap elemen adalah satu resep kombinasi spesies yang valid (bahan minimal Lv. 80) */
  recipes: string[][];
  /** Pengali kekuatan relatif terhadap Arceus (Arceus = 1.0, Shadow = 1.0, Shine = 1.05) */
  powerMultiplierVsArceus: number;
  /** Pengurang damage serangan masuk (daya tahan tinggi tipe Normal) */
  resistanceMultiplier: number;
  accentColor: string;
  moves: MoveDef[];
  description: string;
}

export interface BattleImproveState {
  megaActive: boolean;
  megaForm?: 'x' | 'y' | 'primal' | 'mega';
  fusionActive: boolean;
  fusionFormId?: FusionFormId;
  fusionPokemon?: PokemonInstance;
  fusionIngredientNames?: string[];
  hyperActive: boolean;
  hyperFormId?: HyperFormId;
  hyperPokemon?: PokemonInstance;
  hyperIngredientNames?: string[];
}

export interface ActiveBattleState {
  spawnId: string;
  enemy: PokemonInstance;
  phase: BattlePhase;
  phaseStartedAt: number;
  phaseDurationMs: number;
  prevAutoPlay: boolean;
  prevSpeedMultiplier: SpeedMultiplier;
  turnOwner: 'player' | 'enemy';
  isUncatchable?: boolean;
  improve: BattleImproveState;
  pendingAction:
    | null
    | {
        kind: 'ATTACK';
        attacker: 'player' | 'enemy';
        move: MoveDef;
        damage: number;
        effectivenessLabel: string;
        targetPrevHp: number;
        targetNextHp: number;
        nextTurnAfterAnim: 'enemy_counter' | 'player_choice' | 'end_win' | 'end_lose';
        remainingStrikes?: number;
        strikeIndex?: number;
      }
    | {
        kind: 'CAPTURE';
        ballId: BallId;
        caught: boolean;
        guaranteedLowHp: boolean;
        chance?: number;
      }
    | {
        kind: 'RESULT';
        outcome: 'WIN' | 'LOSE' | 'CAUGHT';
        expGained: number;
        coinsGained: number;
        leveledUp: boolean;
        newLevel?: number;
      }
    | {
        kind: 'IMPROVE';
        improveType: 'MEGA' | 'FUSION' | 'HYPER';
        nextImproveState: BattleImproveState;
        completionLog: string;
      }
    | {
        kind: 'USE_BERRY';
        berryId: string;
        berryName: string;
        healAmount: number;
        targetPrevHp: number;
        targetNextHp: number;
      }
    | {
        kind: 'FAINT';
        faintTarget: 'player' | 'enemy';
        afterFaint: 'win' | 'switch_or_lose' | 'revert_fusion';
        faintedName: string;
      };
  logMessage: string;
  floatingDamage: {
    id: number;
    target: 'player' | 'enemy';
    amount: number;
    label: string;
  } | null;
  raidTarget?: {
    ownerUid: string;
    ownerName: string;
    guardMaxHp: number;
    guardSpeciesId: string;
    guardLevel: number;
  };
}

export interface Area0GuardSnapshot {
  uid: string;
  speciesId: string;
  level: number;
  hp: number;
  maxHp: number;
  atk: number;
  def: number;
  spd: number;
}

export interface Area0Estate {
  ownerUid: string;
  ownerName: string;
  houseX: number;
  houseY: number;
  gardenX: number;
  gardenY: number;
  gardenPlots: GardenPlot[];
  homeInventory: Record<string, number>;
  workerSpeciesId: string | null;
  guardPokemon: Area0GuardSnapshot | null;
  guardHp: number;
  guardFainted: boolean;
  lastRaidedBy?: string | null;
  lastRaidedAt?: number;
  isPublic: boolean;
}

export interface TrainerProfile {
  uid: string;
  displayName: string;
  photoUrl?: string;
  pvpRating: number;
  wins: number;
  losses: number;
  activeSpeciesId: string;
  teamCount: number;
  isPublic: boolean;
}

export interface CloudSaveSummary {
  slotIndex: number;
  empty: boolean;
  playerName?: string;
  areaId?: AreaId;
  coins?: number;
  updatedAt?: string;
}

export interface OnlinePlayerPresence {
  uid: string;
  displayName: string;
  characterId?: TrainerCharacterId;
  photoUrl?: string;
  areaId: AreaId;
  x: number;
  y: number;
  facing: 'down' | 'up' | 'left' | 'right';
  pvpRating: number;
  wins: number;
  losses: number;
  activeSpeciesId: string;
  teamCount: number;
  status: 'IDLE' | 'IN_BATTLE' | 'IN_COOP_BATTLE';
  partyId?: string | null;
}

export interface DuelInvite {
  inviteId: string;
  kind?: 'DUEL' | 'COOP';
  fromUid: string;
  fromName: string;
  fromRating: number;
  fromActiveSpeciesId: string;
  fromTeamCount: number;
  expiresAt: number;
}

interface CoopPartyMember {
  uid: string;
  displayName: string;
  activeSpeciesId: string;
  teamCount: number;
  areaId: AreaId;
}

export interface CoopPartyState {
  partyId: string;
  leaderUid: string;
  members: CoopPartyMember[];
}

export interface CoopWildEnemyState {
  slotIndex: 0 | 1;
  speciesId: string;
  name: string;
  types: PokemonType[];
  level: number;
  hp: number;
  maxHp: number;
  atk: number;
  def: number;
  spd: number;
  spritePath: string;
  moves: MoveDef[];
  isBoss?: boolean;
  uncatchable?: boolean;
  baseExpYield: number;
  coinReward: number;
  status: 'ACTIVE' | 'FAINTED' | 'CAUGHT';
  caughtByUid?: string;
  caughtByName?: string;
}

export interface RemoteSideImproveState {
  megaActive: boolean;
  megaForm?: 'x' | 'y' | 'primal' | 'mega';
  fusionActive: boolean;
  fusionFormId?: FusionFormId;
  fusionPokemon?: PvpBattlePokemon;
  hyperActive: boolean;
  hyperFormId?: HyperFormId;
  hyperPokemon?: PvpBattlePokemon;
  hyperIngredientNames?: string[];
}

export type PvpBattleActionPayload =
  | { kind: 'MOVE'; moveIndex: number }
  | { kind: 'SWITCH'; targetIndex: number }
  | { kind: 'USE_BERRY'; berryId: string }
  | {
      kind: 'IMPROVE';
      improveType: 'MEGA' | 'FUSION' | 'HYPER';
      megaForm?: 'x' | 'y' | 'primal' | 'mega';
      fusionFormId?: FusionFormId;
      fusionPokemon?: PvpBattlePokemon;
      hyperFormId?: HyperFormId;
      ingredientNames?: string[];
    };

export type CoopBattleActionPayload =
  | { kind: 'MOVE'; moveIndex: number; targetEnemyIndex: 0 | 1 }
  | { kind: 'CATCH'; ballId: BallId; targetEnemyIndex: 0 | 1 }
  | { kind: 'SWITCH'; targetIndex: number }
  | { kind: 'FLEE' }
  | { kind: 'USE_BERRY'; berryId: string }
  | {
      kind: 'IMPROVE';
      improveType: 'MEGA' | 'FUSION' | 'HYPER';
      megaForm?: 'x' | 'y' | 'primal' | 'mega';
      fusionFormId?: FusionFormId;
      fusionPokemon?: PvpBattlePokemon;
      hyperFormId?: HyperFormId;
      ingredientNames?: string[];
    };

export interface CoopTurnEvent {
  actorLabel: string;
  actorSide: 'PLAYER' | 'PARTNER' | 'WILD';
  kind: 'ATTACK' | 'SWITCH' | 'USE_BERRY' | 'IMPROVE' | 'CATCH_SUCCESS' | 'CATCH_FAIL' | 'FLEE';
  moveName?: string;
  damage?: number;
  effectivenessLabel?: string;
  targetLabel?: string;
  targetRemainingHp?: number;
  fainted?: boolean;
  ballId?: BallId;
  switchedToName?: string;
  berryName?: string;
  healAmount?: number;
  improveLabel?: string;
}

export interface CoopBattleMemberState {
  uid: string;
  displayName: string;
  activeIndex: number;
  team: PvpBattlePokemon[];
  submittedAction: 'NONE' | 'READY' | 'NEED_SWITCH';
  balls: Record<BallId, number>;
  expGained: number;
  coinsGained: number;
  caughtEnemies: Array<{ speciesId: string; level: number; areaId: AreaId }>;
  improve?: RemoteSideImproveState;
}

export interface CoopBattleState {
  roomId: string;
  areaId: AreaId;
  turnNumber: number;
  phase: 'CHOOSING' | 'ENDED';
  outcome?: 'VICTORY' | 'DEFEAT' | 'FLED';
  turnDeadlineAt: number;
  self: CoopBattleMemberState;
  partner: CoopBattleMemberState;
  enemies: [CoopWildEnemyState, CoopWildEnemyState];
  events: CoopTurnEvent[];
  logMessage: string;
  endReason?: string;
  ballsConsumedByUid: Record<string, Partial<Record<BallId, number>>>;
}

export interface PvpBattlePokemon {
  uid: string;
  speciesId: string;
  name: string;
  types: PokemonType[];
  level: number;
  hp: number;
  maxHp: number;
  atk: number;
  def: number;
  spd: number;
  spritePath: string;
  moves: MoveDef[];
  isMega?: boolean;
  isFusion?: boolean;
  isHyper?: boolean;
}

export interface PvpTurnEvent {
  actorUid: string;
  actorName: string;
  kind: 'ATTACK' | 'SWITCH' | 'USE_BERRY' | 'IMPROVE';
  moveName?: string;
  damage?: number;
  effectivenessLabel?: string;
  switchedToName?: string;
  targetUid?: string;
  targetRemainingHp?: number;
  fainted?: boolean;
  berryName?: string;
  healAmount?: number;
  improveLabel?: string;
}

interface PvpPlayerSideState {
  uid: string;
  displayName: string;
  pvpRating: number;
  activeIndex: number;
  team: PvpBattlePokemon[];
  submittedAction: 'NONE' | 'READY' | 'NEED_SWITCH';
  improve?: RemoteSideImproveState;
}

export interface PvpBattleState {
  roomId: string;
  turnNumber: number;
  phase: 'CHOOSING' | 'RESOLVED_ANIM' | 'ENDED';
  turnDeadlineAt: number;
  self: PvpPlayerSideState;
  opponent: PvpPlayerSideState;
  events: PvpTurnEvent[];
  logMessage: string;
  winnerUid?: string | null;
  ratingDeltaSelf?: number;
  endReason?: string;
  isTournament?: boolean;
  tournamentSessionId?: string;
  tournamentMatchNumber?: number;
  maxTurns?: number;
  isDraw?: boolean;
  tournamentPointsEarned?: number;
}

type TournamentSessionStatus = 'ACTIVE' | 'BREAK';

export interface TournamentWindowInfo {
  sessionId: string;
  label: string;
  status: TournamentSessionStatus;
  startAt: number;
  endAt: number;
  nextStartAt: number;
  nextLabel: string;
}

export interface TournamentParticipant {
  id: string;
  displayName: string;
  isBot: boolean;
  matchesPlayed: number;
  wins: number;
  draws: number;
  losses: number;
  points: number;
  rank: number;
  prizeCoins: number;
  activeSpeciesId: string;
}

export interface PlayerTournamentSessionProgress {
  sessionId: string;
  registered: boolean;
  matchesPlayed: number;
  wins: number;
  draws: number;
  losses: number;
  points: number;
}

export interface TournamentClaimableSession {
  sessionId: string;
  label: string;
  rank: number;
  prizeCoins: number;
  totalParticipants: number;
  points: number;
  wins: number;
  draws: number;
  losses: number;
}

export interface TournamentSessionSnapshot {
  serverNowMs: number;
  window: TournamentWindowInfo;
  participants: TournamentParticipant[];
  botCount: number;
  playerCount: number;
  myEntry: TournamentParticipant | null;
  claimableSession: TournamentClaimableSession | null;
}

export interface TournamentHistoryArchive {
  sessionId: string;
  label: string;
  startAt: number;
  endAt: number;
  totalParticipants: number;
  topRankings: TournamentParticipant[];
}

export interface TradeOffer {
  offerId: string;
  listingId: string;
  buyerUid: string;
  buyerName: string;
  offerCoins: number;
  adminFee: number;
  totalReserved: number;
  createdAt: number;
  updatedAt: number;
}

export interface TradeListing {
  listingId: string;
  sellerUid: string;
  sellerName: string;
  pokemon: PokemonInstance;
  speciesName: string;
  category: PokemonCategory;
  adminFee: number;
  createdAt: number;
  offers: TradeOffer[];
}

export interface TradeSettlement {
  settlementId: string;
  recipientUid: string;
  kind: 'PAYOUT_COINS' | 'REFUND_COINS' | 'DELIVER_POKEMON';
  coinsDelta: number;
  pokemon?: PokemonInstance;
  soldPokemonUid?: string;
  message: string;
  createdAt: number;
}

export interface TradeSnapshot {
  listings: TradeListing[];
  pendingSettlements: TradeSettlement[];
  lockedPokemonUids?: string[];
}



