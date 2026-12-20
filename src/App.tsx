import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Maximize2, Minimize2 } from 'lucide-react';
import { User, onAuthStateChanged } from 'firebase/auth';
import { soundEngine } from './audio/soundEngine';
import { BattleOverlay } from './components/BattleOverlay';
import { BuildingModals } from './components/BuildingModals';
import { Area0LayoutScreen } from './components/Area0LayoutScreen';
import { CharacterSelectScreen } from './components/CharacterSelectScreen';
import { CodeAdModal } from './components/CodeAdModal';
import { CoopBattleOverlay } from './components/CoopBattleOverlay';
import { EncyclopediaScene } from './components/EncyclopediaScene';
import { HudOverlay } from './components/HudOverlay';
import { InitialCoinBonusScreen } from './components/InitialCoinBonusScreen';
import { LoadGameSelectScreen } from './components/LoadGameSelectScreen';
import { NewGameSetupScreen } from './components/NewGameSetupScreen';
import { PvpArenaOverlay } from './components/PvpArenaOverlay';
import {
  IncomingDuelToast,
  LeaderboardModal,
  PlayerChallengeModal,
} from './components/PvpModals';
import { QAndTModal } from './components/QAndTModal';
import { ScreenTransitionWrapper } from './components/ScreenTransitionWrapper';
import { ShipTravelModal } from './components/ShipTravelModal';
import { SideDrawers } from './components/SideDrawers';
import { StarterSelectScreen } from './components/StarterSelectScreen';
import { TitleScreen } from './components/TitleScreen';
import { TournamentScene } from './components/TournamentScene';
import { VisitEstateModal } from './components/VisitEstateModal';
import { WorldCanvas, AutoPlayAction } from './components/WorldCanvas';
import { WorldMapModal } from './components/WorldMapModal';
import { auth, signInWithGooglePopup, signOutFirebase } from './firebase';
import { preloadWorldMaps } from './utils/imageCache';
import {
  damageEstateGuard,
  lootEstateFarming,
  subscribeToArea0Estates,
  upsertMyArea0Estate,
} from './services/area0EstateService';
import {
  ensureTrainerProfile,
  ensureUserAccountDoc,
  listCloudSaves,
  loadGameFromCloud,
  purgePokemonUidsFromCloudSaves,
  recordPvpResultToProfile,
  saveGameToCloud,
  syncTrainerSnapshot,
} from './services/cloudService';
import { pvpSocket, serializeTeamForCoop, serializeTeamForPvp } from './services/pvpSocket';
import {
  ackTradeSettlements,
  cancelTradeListing,
  createTradeListing,
  fetchTradeState,
  respondTradeOffer,
  submitTradeOffer,
  withdrawTradeOffer,
} from './services/tradeService';
import {
  claimTournamentPrize,
  fetchTournamentSnapshot,
  forfeitTournamentMatch,
  getOrCreateTournamentParticipantId,
  registerForTournament,
  sendTournamentAction,
  startTournamentMatch,
} from './services/tournamentService';
import { TOURNAMENT_ENTRY_FEE } from './shared/tournamentRules';
import {
  TRADE_CATEGORY_LABELS,
  getTradeCategoryForSpecies,
  isFusionSpeciesId,
} from './shared/tradeRules';
import {
  AD_REWARD_COINS,
  AREAS,
  applyArea0Layout,
  BERRIES,
  BERRY_MAP,
  BUILDINGS,
  DAYS_PER_SEASON,
  FUSION_FORMS,
  GARDEN_PLOT_COUNT,
  RENTED_FARM_BASE_CELLS,
  RENTED_FARM_BASE_PRICE,
  RENTED_FARM_EXTRA_CELL_PRICE,
  RENTED_FARM_SEASON_DAYS,
  IMPROVE_CARDS,
  MAX_MEGA_FUSION_LEVEL,
  MAX_POKEMON_LEVEL,
  MIN_POKEMON_LEVEL,
  POKE_BALLS,
  POKEMON_SPECIES,
  StarterSpeciesId,
  createInitialGameState,
  createPokemonInstance,
  normalizePokemonInstance,
  DEFAULT_AREA0_LAYOUT,
} from './data/gameData';
import { claimQuestReward, incrementQuestProgress, syncQuestState } from './data/quests';
import {
  ActiveBattleState,
  Area0Estate,
  Area2EFarmBounds,
  Area0GuardSnapshot,
  Area0Layout,
  ActiveModal,
  AppScreen,
  AreaId,
  BallId,
  BuildingId,
  CloudSaveSummary,
  CoopBattleState,
  CoopPartyState,
  DuelInvite,
  FusionFormId,
  GameStateData,
  ImproveCardId,
  OnlinePlayerPresence,
  PokemonInstance,
  PortalDef,
  PvpBattleState,
  SaveSlotSummary,
  SeasonId,
  ShipDockDef,
  SpeedMultiplier,
  TournamentSessionSnapshot,
  TradeListing,
  TradeSettlement,
  TrainerCharacterId,
  TrainerProfile,
  WildSpawnDef,
  ZoomLevel,
} from './types/game';
import { grantPokemonExp } from './utils/battleLogic';
import {
  findFreeArea0Layout,
  getDefaultArea0Layout,
  isValidArea0Layout,
} from './utils/area0Layout';
import {
  saveArea0Layout as persistArea0Layout,
  subscribeToArea0Layout,
} from './services/worldLayoutService';
import {
  enforceDutyTeamExclusion,
  exportSaveAsJsonFile,
  getAllSlotSummaries,
  loadGameFromSlot,
  normalizeLoadedGameState,
  purgePokemonUidsFromAllLocalSlots,
  removePokemonUidsFromGameState,
  saveGameToSlot,
} from './utils/saveManager';
import { invalidateNavigationCache } from './utils/worldNavigation';

const SEASON_IDS: SeasonId[] = ['semi', 'panas', 'gugur', 'salju'];

function resolveAppSpeciesName(speciesId: string): string {
  const regular = POKEMON_SPECIES[speciesId];
  if (regular) return regular.name;
  const fusion = FUSION_FORMS[speciesId as FusionFormId];
  if (fusion) return fusion.name;
  return speciesId;
}

function buildGuardSnapshot(pokemon: PokemonInstance | undefined): Area0GuardSnapshot | null {
  if (!pokemon) return null;
  return {
    uid: pokemon.uid,
    speciesId: pokemon.speciesId,
    level: pokemon.level,
    hp: Math.max(0, pokemon.hp),
    maxHp: Math.max(1, pokemon.maxHp),
    atk: pokemon.atk,
    def: pokemon.def,
    spd: pokemon.spd,
  };
}

function createGuardBattleInstance(
  snap: Area0GuardSnapshot,
  currentHp: number
): PokemonInstance {
  const clampedHp = Math.max(1, Math.min(snap.maxHp, currentHp));
  return {
    uid: snap.uid,
    speciesId: snap.speciesId,
    level: snap.level,
    exp: 0,
    nextExp: 100,
    hp: clampedHp,
    maxHp: snap.maxHp,
    atk: snap.atk,
    def: snap.def,
    spd: snap.spd,
    caughtArea: 'area_0',
    caughtAtDay: 1,
  };
}

export default function App() {
  const [screen, setScreen] = useState<AppScreen>('TITLE');
  const [area0Layout, setArea0Layout] = useState<Area0Layout>(() => ({ ...DEFAULT_AREA0_LAYOUT }));
  const [draftArea0Layout, setDraftArea0Layout] = useState<Area0Layout>(() => getDefaultArea0Layout());
  const [area0LayoutLoading, setArea0LayoutLoading] = useState<boolean>(true);
  const [area0LayoutSaving, setArea0LayoutSaving] = useState<boolean>(false);
  const [area0LayoutError, setArea0LayoutError] = useState<string | null>(null);
  const [area0LayoutBlocked, setArea0LayoutBlocked] = useState<boolean>(false);
  const [area0LayoutSource, setArea0LayoutSource] = useState<
    'new-game' | 'local-save' | 'cloud-save' | 'imported-save' | 'rearrange'
  >('new-game');
  const [draftPlayerName, setDraftPlayerName] = useState('');
  const [draftSlot, setDraftSlot] = useState<number>(1);
  const [draftCharacter, setDraftCharacter] = useState<TrainerCharacterId>('ash');
  const [draftStarter, setDraftStarter] = useState<StarterSpeciesId>('pikachu');
  const [gameState, setGameState] = useState<GameStateData>(() =>
    createInitialGameState('Petualang', 1)
  );
  const [slotSummaries, setSlotSummaries] = useState<SaveSlotSummary[]>(() =>
    getAllSlotSummaries()
  );
  const [muted, setMuted] = useState<boolean>(false);
  const [masterVolume, setMasterVolume] = useState<number>(() => soundEngine.getMasterVolume());
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [selectedArea2EFarm, setSelectedArea2EFarm] = useState<Area2EFarmBounds | null>(null);
  const [battle, setBattle] = useState<ActiveBattleState | null>(null);
  const [proximityPrompt, setProximityPrompt] = useState<{
    label: string;
    action: () => void;
  } | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [autoPlayStatus, setAutoPlayStatus] = useState<string | null>(null);
  const [zoomLevel, setZoomLevel] = useState<ZoomLevel>(1);
  const [smartphoneMode, setSmartphoneMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('dunia_pokemon_smartphone_mode') === '1';
    } catch {
      return false;
    }
  });
  const [isFullscreen, setIsFullscreen] = useState<boolean>(() =>
    typeof document !== 'undefined' ? Boolean(document.fullscreenElement) : false
  );
  const toastTimerRef = useRef<number | null>(null);

  // Firebase Auth, Cloud Save, & Real-Time PvP State
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [trainerProfile, setTrainerProfile] = useState<TrainerProfile | null>(null);
  const [cloudSaves, setCloudSaves] = useState<CloudSaveSummary[]>([
    { slotIndex: 1, empty: true },
    { slotIndex: 2, empty: true },
    { slotIndex: 3, empty: true },
  ]);
  const [cloudBusy, setCloudBusy] = useState<boolean>(false);
  const [areaOnlinePlayers, setAreaOnlinePlayers] = useState<OnlinePlayerPresence[]>([]);
  const [globalOnlinePlayers, setGlobalOnlinePlayers] = useState<OnlinePlayerPresence[]>([]);
  const [onlineCount, setOnlineCount] = useState<number>(0);
  const [selectedOnlinePlayer, setSelectedOnlinePlayer] = useState<OnlinePlayerPresence | null>(null);
  const [incomingInvite, setIncomingInvite] = useState<DuelInvite | null>(null);
  const [pvpBattle, setPvpBattle] = useState<PvpBattleState | null>(null);
  const [coopParty, setCoopParty] = useState<CoopPartyState | null>(null);
  const [coopBattle, setCoopBattle] = useState<CoopBattleState | null>(null);
  const [tournamentSnapshot, setTournamentSnapshot] = useState<TournamentSessionSnapshot | null>(null);
  const [tournamentLoading, setTournamentLoading] = useState<boolean>(false);
  const [tournamentBusy, setTournamentBusy] = useState<boolean>(false);
  const [tournamentActionBusy, setTournamentActionBusy] = useState<boolean>(false);
  const [tournamentError, setTournamentError] = useState<string | null>(null);
  const [tradeListings, setTradeListings] = useState<TradeListing[]>([]);
  const [tradeBusy, setTradeBusy] = useState<boolean>(false);
  const [tradeError, setTradeError] = useState<string | null>(null);
  const [area0Estates, setArea0Estates] = useState<Area0Estate[]>([]);
  const [area0EstatesLoaded, setArea0EstatesLoaded] = useState<boolean>(false);

  const myRemoteEstate = useMemo(
    () => (authUser ? area0Estates.find((e) => e.ownerUid === authUser.uid) ?? null : null),
    [area0Estates, authUser]
  );
  const otherEstates = useMemo(
    () => (authUser ? area0Estates.filter((e) => e.ownerUid !== authUser.uid) : area0Estates),
    [area0Estates, authUser]
  );
  const otherEstatesRef = useRef<Area0Estate[]>(otherEstates);
  otherEstatesRef.current = otherEstates;
  const myRemoteEstateRef = useRef<Area0Estate | null>(myRemoteEstate);
  myRemoteEstateRef.current = myRemoteEstate;

  const gameStateRef = useRef(gameState);
  gameStateRef.current = gameState;
  const activeModalRef = useRef(activeModal);
  activeModalRef.current = activeModal;
  const trainerProfileRef = useRef(trainerProfile);
  trainerProfileRef.current = trainerProfile;
  const authUserRef = useRef(authUser);
  authUserRef.current = authUser;
  const coopPartyRef = useRef(coopParty);
  coopPartyRef.current = coopParty;
  const coopBattleRef = useRef(coopBattle);
  coopBattleRef.current = coopBattle;
  const recordedPvpRoomRef = useRef<string | null>(null);
  const recordedCoopRoomRef = useRef<string | null>(null);
  const recordedTournamentQuestRoomRef = useRef<string | null>(null);
  const coopEncounterPendingRef = useRef<number>(0);
  const lastMoveSyncAtRef = useRef<number>(0);
  const lastSnapshotKeyRef = useRef<string>('');
  const lastEstateSyncKeyRef = useRef<string>('');
  const lastRaidHandledAtRef = useRef<number>(0);
  const processedSettlementIdsRef = useRef<Set<string>>(new Set());
  const lockedTradePokemonUidsRef = useRef<Set<string>>(new Set());
  const checkedCloudPurgeUidsRef = useRef<Set<string>>(new Set());

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  }, []);

  const screenRef = useRef<AppScreen>(screen);
  screenRef.current = screen;
  const hasEditedArea0DraftRef = useRef<boolean>(false);

  useEffect(() => {
    setArea0LayoutLoading(true);
    const syncTimeout = window.setTimeout(() => {
      setArea0LayoutLoading(false);
    }, 3000);
    const unsubscribe = subscribeToArea0Layout(
      (layout, fromCache) => {
        if (authUserRef.current && myRemoteEstateRef.current) {
          setArea0LayoutLoading(false);
          window.clearTimeout(syncTimeout);
          return;
        }
        const rawLayout = layout || getDefaultArea0Layout();
        const others = otherEstatesRef.current;
        const nextLayout = isValidArea0Layout(rawLayout, others)
          ? rawLayout
          : findFreeArea0Layout(others, rawLayout);
        setArea0Layout(nextLayout);
        if (screenRef.current !== 'LAYOUT_SETUP' || !hasEditedArea0DraftRef.current) {
          applyArea0Layout(nextLayout);
          invalidateNavigationCache('area_0');
          setDraftArea0Layout(nextLayout);
        }
        if (!fromCache) setArea0LayoutError(null);
        setArea0LayoutLoading(false);
        window.clearTimeout(syncTimeout);
      },
      (error) => {
        window.clearTimeout(syncTimeout);
        setArea0LayoutError(error.message);
        setArea0LayoutLoading(false);
      }
    );
    return () => {
      window.clearTimeout(syncTimeout);
      unsubscribe();
    };
  }, []);

  // Langganan semua Rumah & Lahan pemain di Area 00 (per akun)
  useEffect(() => {
    if (!authUser) {
      setArea0Estates([]);
      setArea0EstatesLoaded(false);
      lastEstateSyncKeyRef.current = '';
      lastRaidHandledAtRef.current = 0;
      return;
    }
    const unsub = subscribeToArea0Estates(
      (estates) => {
        setArea0Estates(estates);
        setArea0EstatesLoaded(true);
      },
      () => {
        setArea0EstatesLoaded(true);
      }
    );
    return () => unsub();
  }, [authUser]);

  // Sinkronkan posisi rumah & lahan akun sendiri dari estate Firestore (atau cari posisi bebas jika bentrok)
  useEffect(() => {
    if (!authUser || !area0EstatesLoaded) return;
    if (myRemoteEstate) {
      const remoteLayout: Area0Layout = {
        houseX: myRemoteEstate.houseX,
        houseY: myRemoteEstate.houseY,
        gardenX: myRemoteEstate.gardenX,
        gardenY: myRemoteEstate.gardenY,
      };
      const changed =
        remoteLayout.houseX !== area0Layout.houseX ||
        remoteLayout.houseY !== area0Layout.houseY ||
        remoteLayout.gardenX !== area0Layout.gardenX ||
        remoteLayout.gardenY !== area0Layout.gardenY;
      if (changed && !hasEditedArea0DraftRef.current) {
        setArea0Layout(remoteLayout);
        applyArea0Layout(remoteLayout);
        invalidateNavigationCache('area_0');
        setDraftArea0Layout(remoteLayout);
      }
      return;
    }

    if (otherEstates.length > 0 && !isValidArea0Layout(area0Layout, otherEstates)) {
      const freeLayout = findFreeArea0Layout(otherEstates, area0Layout);
      setArea0Layout(freeLayout);
      applyArea0Layout(freeLayout);
      invalidateNavigationCache('area_0');
      if (screenRef.current !== 'LAYOUT_SETUP' || !hasEditedArea0DraftRef.current) {
        setDraftArea0Layout(freeLayout);
      }
      if (screenRef.current === 'PLAYING') {
        showToast('Rumah & lahan otomatis ditempatkan di area kosong Area 00.');
      }
    }
  }, [authUser, area0EstatesLoaded, myRemoteEstate, otherEstates, area0Layout, showToast]);

  // Rekonsiliasi status penjara & penjarahan dari player lain ke state lokal pemilik
  useEffect(() => {
    if (!authUser || screen !== 'PLAYING' || !myRemoteEstate) return;
    const gs = gameStateRef.current;
    const remoteRaidedAt = myRemoteEstate.lastRaidedAt || 0;
    const raidAckFloor = Math.max(gs.lastRaidAckAt || 0, lastRaidHandledAtRef.current);
    const hasNewRaid = remoteRaidedAt > raidAckFloor;

    const remoteGuardUid = myRemoteEstate.guardPokemon?.uid || null;
    const localGuard = gs.guardPokemonUid
      ? gs.storage.find((p) => p.uid === gs.guardPokemonUid)
      : undefined;
    const guardMatches = Boolean(gs.guardPokemonUid && remoteGuardUid === gs.guardPokemonUid);
    const remoteGuardBecameFainted = guardMatches && myRemoteEstate.guardFainted && !gs.guardFainted;
    const remoteGuardTookDamage =
      guardMatches &&
      localGuard !== undefined &&
      myRemoteEstate.guardHp < localGuard.hp;

    if (!hasNewRaid && !remoteGuardBecameFainted && !remoteGuardTookDamage) return;

    if (hasNewRaid) {
      lastRaidHandledAtRef.current = remoteRaidedAt;
    }

    setGameState((prev) => {
      let nextPlots = prev.gardenPlots;
      let nextHome = prev.homeInventory;
      let nextStorage = prev.storage;
      let nextGuardFainted = prev.guardFainted;
      let nextLastRaidAck = prev.lastRaidAckAt || 0;

      if (remoteRaidedAt > nextLastRaidAck) {
        nextLastRaidAck = remoteRaidedAt;
        nextPlots = prev.gardenPlots.map((localPlot, idx) => {
          const remotePlot = myRemoteEstate.gardenPlots[idx];
          if (localPlot.readyToHarvest && remotePlot && !remotePlot.berryId) {
            return {
              index: localPlot.index,
              berryId: null,
              progress: 0,
              watered: false,
              readyToHarvest: false,
            };
          }
          return localPlot;
        });
        nextHome = { ...myRemoteEstate.homeInventory };
      }

      if (prev.guardPokemonUid && myRemoteEstate.guardPokemon?.uid === prev.guardPokemonUid) {
        if (myRemoteEstate.guardFainted) {
          nextGuardFainted = true;
        }
        nextStorage = prev.storage.map((p) =>
          p.uid === prev.guardPokemonUid && myRemoteEstate.guardHp < p.hp
            ? { ...p, hp: Math.max(0, myRemoteEstate.guardHp) }
            : p
        );
      }

      return {
        ...prev,
        gardenPlots: nextPlots,
        homeInventory: nextHome,
        storage: nextStorage,
        guardFainted: nextGuardFainted,
        lastRaidAckAt: nextLastRaidAck,
      };
    });

    if (hasNewRaid && myRemoteEstate.lastRaidedBy) {
      showToast(`Rumah/lahanmu baru saja dijarah oleh ${myRemoteEstate.lastRaidedBy}!`);
    } else if (remoteGuardBecameFainted) {
      showToast('Pokémon Penjaga Rumahmu baru saja dikalahkan hingga pingsan!');
    }
  }, [authUser, screen, myRemoteEstate, showToast]);

  // Sinkronkan Rumah & Lahan akun sendiri ke Firestore /area0Estates/{uid} (debounced)
  useEffect(() => {
    if (!authUser || screen !== 'PLAYING') return;
    if (
      myRemoteEstate &&
      (myRemoteEstate.lastRaidedAt || 0) > Math.max(gameState.lastRaidAckAt || 0, lastRaidHandledAtRef.current)
    ) {
      return;
    }

    const ownerName =
      gameState.playerName.trim() ||
      trainerProfile?.displayName ||
      authUser.displayName ||
      'Pelatih';
    const workerPokemon = gameState.workerPokemonUid
      ? gameState.storage.find((p) => p.uid === gameState.workerPokemonUid) ||
        gameState.team.find((p) => p.uid === gameState.workerPokemonUid)
      : undefined;
    const guardPokemonInst = gameState.guardPokemonUid
      ? gameState.storage.find((p) => p.uid === gameState.guardPokemonUid) ||
        gameState.team.find((p) => p.uid === gameState.guardPokemonUid)
      : undefined;
    const guardSnapshot = buildGuardSnapshot(guardPokemonInst);
    const guardFainted = Boolean(
      guardSnapshot && (gameState.guardFainted || guardSnapshot.hp <= 0)
    );
    const guardHp = guardSnapshot ? (guardFainted ? 0 : guardSnapshot.hp) : 0;

    const payload = {
      ownerName,
      houseX: area0Layout.houseX,
      houseY: area0Layout.houseY,
      gardenX: area0Layout.gardenX,
      gardenY: area0Layout.gardenY,
      gardenPlots: gameState.gardenPlots,
      homeInventory: gameState.homeInventory,
      workerSpeciesId: workerPokemon?.speciesId || null,
      guardPokemon: guardSnapshot,
      guardHp,
      guardFainted,
    };

    const syncKey = JSON.stringify(payload);
    if (syncKey === lastEstateSyncKeyRef.current) return;

    const timer = window.setTimeout(() => {
      lastEstateSyncKeyRef.current = syncKey;
      void upsertMyArea0Estate(authUser, payload).catch(() => {
        lastEstateSyncKeyRef.current = '';
      });
    }, 850);

    return () => window.clearTimeout(timer);
  }, [
    authUser,
    screen,
    trainerProfile?.displayName,
    gameState.playerName,
    gameState.gardenPlots,
    gameState.homeInventory,
    gameState.workerPokemonUid,
    gameState.guardPokemonUid,
    gameState.guardFainted,
    gameState.lastRaidAckAt,
    gameState.storage,
    gameState.team,
    area0Layout,
    myRemoteEstate,
  ]);

  const handleArea0LayoutPreview = useCallback((layout: Area0Layout) => {
    hasEditedArea0DraftRef.current = true;
    setDraftArea0Layout(layout);
    setArea0LayoutError(null);
    applyArea0Layout(layout);
  }, []);

  const handleSaveArea0Layout = useCallback(async (layout: Area0Layout): Promise<boolean> => {
    if (!isValidArea0Layout(layout, otherEstatesRef.current)) {
      setArea0LayoutError(
        'Tata letak berada di luar batas Area 00 atau menabrak rumah/lahan pemain lain.'
      );
      return false;
    }

    hasEditedArea0DraftRef.current = true;
    applyArea0Layout(layout);
    invalidateNavigationCache('area_0');
    setDraftArea0Layout(layout);
    setArea0LayoutBlocked(false);
    setArea0LayoutSaving(true);
    setArea0LayoutError(null);
    try {
      const user = authUserRef.current;
      if (user) {
        const gs = gameStateRef.current;
        const workerPokemon = gs.workerPokemonUid
          ? gs.storage.find((p) => p.uid === gs.workerPokemonUid) ||
            gs.team.find((p) => p.uid === gs.workerPokemonUid)
          : undefined;
        const guardPokemonInst = gs.guardPokemonUid
          ? gs.storage.find((p) => p.uid === gs.guardPokemonUid) ||
            gs.team.find((p) => p.uid === gs.guardPokemonUid)
          : undefined;
        const guardSnap = buildGuardSnapshot(guardPokemonInst);
        const guardFainted = Boolean(guardSnap && (gs.guardFainted || guardSnap.hp <= 0));
        await Promise.race([
          upsertMyArea0Estate(user, {
            ownerName:
              gs.playerName.trim() ||
              trainerProfileRef.current?.displayName ||
              user.displayName ||
              'Pelatih',
            houseX: layout.houseX,
            houseY: layout.houseY,
            gardenX: layout.gardenX,
            gardenY: layout.gardenY,
            gardenPlots: gs.gardenPlots,
            homeInventory: gs.homeInventory,
            workerSpeciesId: workerPokemon?.speciesId || null,
            guardPokemon: guardSnap,
            guardHp: guardSnap ? (guardFainted ? 0 : guardSnap.hp) : 0,
            guardFainted,
          }),
          new Promise<never>((_, reject) =>
            window.setTimeout(() => reject(new Error('Timeout menyinkronkan tata letak ke server.')), 4500)
          ),
        ]);
      } else {
        await Promise.race([
          persistArea0Layout(layout),
          new Promise<never>((_, reject) =>
            window.setTimeout(() => reject(new Error('Timeout menyinkronkan tata letak ke server.')), 4500)
          ),
        ]);
      }
      setArea0Layout(layout);
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Gagal menyinkronkan tata letak ke server.';
      setArea0LayoutError(message);
      setArea0Layout(layout);
      return false;
    } finally {
      setArea0LayoutSaving(false);
    }
  }, []);

  const handleContinueFromLayoutSetup = useCallback(async () => {
    if (area0LayoutSource === 'rearrange') {
      if (gameState.coins < 25000) {
        setArea0LayoutError('Saldo koin tidak mencukupi (butuh 25.000 Koin).');
        return;
      }
    }

    const savedRemote = await handleSaveArea0Layout(draftArea0Layout);
    if (!savedRemote) {
      showToast('Tata letak disimpan lokal dan siap digunakan.');
    }

    const nextCoins =
      area0LayoutSource === 'rearrange'
        ? Math.max(0, gameState.coins - 25000)
        : gameState.coins;

    const updatedGameState: GameStateData = {
      ...gameState,
      coins: nextCoins,
      area0LayoutConfigured: true,
    };
    try {
      if (area0LayoutSource === 'local-save' && updatedGameState.slotIndex) {
        const saved = saveGameToSlot(updatedGameState.slotIndex, updatedGameState);
        setGameState(saved);
        setSlotSummaries(getAllSlotSummaries());
      } else if (area0LayoutSource === 'cloud-save') {
        if (!authUser || !updatedGameState.slotIndex) {
          throw new Error('Masuk kembali untuk menyimpan status tata letak ke akun Cloud.');
        }
        await saveGameToCloud(authUser, updatedGameState.slotIndex, updatedGameState);
        setGameState(updatedGameState);
      } else if (area0LayoutSource === 'rearrange') {
        if (updatedGameState.slotIndex) {
          const saved = saveGameToSlot(updatedGameState.slotIndex, updatedGameState);
          setGameState(saved);
          setSlotSummaries(getAllSlotSummaries());
        } else {
          setGameState(updatedGameState);
        }
        if (authUser && updatedGameState.slotIndex) {
          void saveGameToCloud(authUser, updatedGameState.slotIndex, updatedGameState).catch(() => {});
        }
        soundEngine.playHarvest();
        showToast('Tata letak rumah & kebun berhasil diperbarui! -25.000 Koin');
      } else {
        setGameState(updatedGameState);
      }
    } catch (error) {
      setArea0LayoutError(
        error instanceof Error ? error.message : 'Gagal menyimpan status penataan ulang.'
      );
      return;
    }

    setScreen(area0LayoutSource === 'new-game' ? 'COIN_BONUS' : 'PLAYING');
  }, [
    area0LayoutSource,
    authUser,
    draftArea0Layout,
    gameState,
    handleSaveArea0Layout,
    showToast,
  ]);

  const handleBackFromLayoutSetup = useCallback(() => {
    setDraftArea0Layout(area0Layout);
    applyArea0Layout(area0Layout);
    invalidateNavigationCache('area_0');
    setArea0LayoutError(null);
    setArea0LayoutBlocked(false);
    if (area0LayoutSource === 'rearrange') {
      setScreen('PLAYING');
      showToast('Penataan tata letak dibatalkan. Koin tidak terpotong.');
      return;
    }
    setScreen('STARTER');
  }, [area0Layout, area0LayoutSource, showToast]);

  const handleOpenRearrangeLayout = useCallback(() => {
    if (gameState.coins < 25000) {
      showToast('Butuh 25.000 Koin untuk mengatur letak rumah.');
      return;
    }
    setActiveModal(null);
    setArea0LayoutSource('rearrange');
    setDraftArea0Layout(area0Layout);
    applyArea0Layout(area0Layout);
    setArea0LayoutError(null);
    setArea0LayoutBlocked(false);
    setScreen('LAYOUT_SETUP');
  }, [area0Layout, gameState.coins, showToast]);

  const syncLockedTradePokemonUids = useCallback(
    (uids: string[] | undefined, forceCloudCheck = false) => {
      if (!Array.isArray(uids)) return;
      const cleanUids = Array.from(
        new Set(uids.filter((u): u is string => typeof u === 'string' && u.length > 0))
      );
      lockedTradePokemonUidsRef.current = new Set(cleanUids);
      if (cleanUids.length === 0) return;

      let activeChanged = false;
      setGameState((prev) => {
        const { state: cleaned, changed } = removePokemonUidsFromGameState(prev, cleanUids);
        if (!changed) return prev;
        activeChanged = true;
        if (cleaned.slotIndex) {
          try {
            saveGameToSlot(cleaned.slotIndex, cleaned);
          } catch {
            // ignore storage errors
          }
        }
        return cleaned;
      });

      const localSlotsChanged = purgePokemonUidsFromAllLocalSlots(cleanUids);
      if (localSlotsChanged) {
        setSlotSummaries(getAllSlotSummaries());
      }

      const user = authUserRef.current;
      if (user) {
        const unchecked = forceCloudCheck
          ? cleanUids
          : cleanUids.filter((u) => !checkedCloudPurgeUidsRef.current.has(u));
        if (unchecked.length > 0 || activeChanged) {
          for (const u of cleanUids) checkedCloudPurgeUidsRef.current.add(u);
          void purgePokemonUidsFromCloudSaves(user, cleanUids)
            .then((updated) => {
              if (updated) {
                void listCloudSaves(user.uid).then(setCloudSaves).catch(() => {});
              }
            })
            .catch(() => {});
        }
      }
    },
    []
  );

  const applyAndAckTradeSettlements = useCallback(
    (settlements: TradeSettlement[], overrideNotice?: string) => {
      if (!Array.isArray(settlements) || settlements.length === 0) return;
      const fresh = settlements.filter(
        (s) => s.settlementId && !processedSettlementIdsRef.current.has(s.settlementId)
      );
      if (fresh.length === 0) return;

      for (const s of fresh) {
        processedSettlementIdsRef.current.add(s.settlementId);
      }

      const soldUids: string[] = [];
      for (const s of fresh) {
        if (s.kind === 'PAYOUT_COINS' && s.soldPokemonUid) {
          soldUids.push(s.soldPokemonUid);
          lockedTradePokemonUidsRef.current.add(s.soldPokemonUid);
        }
        if (s.pokemon?.uid) {
          lockedTradePokemonUidsRef.current.delete(s.pokemon.uid);
          checkedCloudPurgeUidsRef.current.delete(s.pokemon.uid);
        }
      }

      let hasPositiveGain = false;
      let latestUpdatedForCloud: GameStateData | null = null;
      setGameState((prev) => {
        let nextCoins = prev.coins;
        let nextTeam = [...prev.team];
        let nextStorage = [...prev.storage];
        let nextCaught = [...prev.caughtSpeciesIds];

        for (const s of fresh) {
          if (typeof s.coinsDelta === 'number' && s.coinsDelta !== 0) {
            nextCoins = Math.max(0, nextCoins + s.coinsDelta);
            if (s.coinsDelta > 0) hasPositiveGain = true;
          }
          if (s.pokemon) {
            hasPositiveGain = true;
            const normalized = normalizePokemonInstance(s.pokemon);
            const alreadyOwned =
              nextTeam.some((p) => p.uid === normalized.uid) ||
              nextStorage.some((p) => p.uid === normalized.uid);
            if (!alreadyOwned) {
              if (nextTeam.length < 6) {
                nextTeam = [...nextTeam, normalized];
              } else {
                nextStorage = [...nextStorage, normalized];
              }
            }
            if (!nextCaught.includes(normalized.speciesId)) {
              nextCaught = [...nextCaught, normalized.speciesId];
            }
          }
        }

        const baseNext: GameStateData = {
          ...prev,
          coins: nextCoins,
          team: nextTeam,
          storage: nextStorage,
          caughtSpeciesIds: nextCaught,
        };
        const { state: purgedNext } =
          soldUids.length > 0
            ? removePokemonUidsFromGameState(baseNext, soldUids)
            : { state: baseNext };
        latestUpdatedForCloud = purgedNext;
        if (purgedNext.slotIndex) {
          try {
            saveGameToSlot(purgedNext.slotIndex, purgedNext);
          } catch {
            // ignore storage errors
          }
        }
        return purgedNext;
      });

      if (soldUids.length > 0) {
        purgePokemonUidsFromAllLocalSlots(soldUids);
        setSlotSummaries(getAllSlotSummaries());
      }

      const user = authUserRef.current;
      if (user) {
        if (latestUpdatedForCloud && (latestUpdatedForCloud as GameStateData).slotIndex) {
          const toSave = latestUpdatedForCloud as GameStateData;
          void saveGameToCloud(user, toSave.slotIndex!, toSave)
            .then(() => listCloudSaves(user.uid).then(setCloudSaves))
            .catch(() => {});
        }
        if (soldUids.length > 0) {
          for (const u of soldUids) checkedCloudPurgeUidsRef.current.add(u);
          void purgePokemonUidsFromCloudSaves(user, soldUids).catch(() => {});
        }
      }

      if (hasPositiveGain) {
        soundEngine.playHarvest();
      } else {
        soundEngine.playClick();
      }
      const msg = overrideNotice || fresh[fresh.length - 1]?.message;
      if (msg) showToast(msg);

      void ackTradeSettlements(fresh.map((s) => s.settlementId)).catch(() => {});
    },
    [showToast]
  );

  const handleRefreshTrade = useCallback(async () => {
    if (!authUserRef.current) return;
    setTradeError(null);
    try {
      const snap = await fetchTradeState();
      setTradeListings(snap.listings);
      syncLockedTradePokemonUids(snap.lockedPokemonUids);
      applyAndAckTradeSettlements(snap.pendingSettlements);
    } catch (err) {
      setTradeError(err instanceof Error ? err.message : 'Gagal memuat etalase Trade.');
    }
  }, [applyAndAckTradeSettlements, syncLockedTradePokemonUids]);

  // Sinkronkan kelas root html.smartphone-mode & simpan preferensi ke browser
  useEffect(() => {
    document.documentElement.classList.toggle('smartphone-mode', smartphoneMode);
    try {
      localStorage.setItem('dunia_pokemon_smartphone_mode', smartphoneMode ? '1' : '0');
    } catch {
      // ignore storage errors
    }
  }, [smartphoneMode]);

  // Pantau status Fullscreen browser (termasuk saat keluar lewat tombol Esc)
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const handleToggleSmartphoneMode = useCallback(() => {
    soundEngine.playClick();
    setSmartphoneMode((prev) => {
      const next = !prev;
      showToast(next ? 'Mode Smartphone aktif (teks 0.6×).' : 'Kembali ke Mode Desktop.');
      return next;
    });
  }, [showToast]);

  const handleToggleFullscreen = useCallback(async () => {
    soundEngine.playClick();
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      showToast('Layar penuh tidak diizinkan oleh browser atau frame pratinjau ini.');
    }
  }, [showToast]);

  // Preload aset peta dunia, gedung, dan karakter di awal game
  useEffect(() => {
    preloadWorldMaps();
  }, []);

  // Pantau status login Google & sambungkan WebSocket PvP
  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, async (user) => {
      setAuthUser(user);
      if (!user) {
        setAuthLoading(false);
        setTrainerProfile(null);
        setCloudSaves([
          { slotIndex: 1, empty: true },
          { slotIndex: 2, empty: true },
          { slotIndex: 3, empty: true },
        ]);
        setAreaOnlinePlayers([]);
        setGlobalOnlinePlayers([]);
        setOnlineCount(0);
        setSelectedOnlinePlayer(null);
        setIncomingInvite(null);
        setPvpBattle(null);
        setCoopParty(null);
        setCoopBattle(null);
        setTradeListings([]);
        setTradeError(null);
        lockedTradePokemonUidsRef.current.clear();
        checkedCloudPurgeUidsRef.current.clear();
        pvpSocket.disconnect();
        return;
      }

      try {
        await ensureUserAccountDoc(user);
        const gs = gameStateRef.current;
        const activePoke =
          gs.team.find((p) => p.uid === gs.activePokemonUid) || gs.team[0];
        const [profile, saves] = await Promise.all([
          ensureTrainerProfile(
            user,
            activePoke?.speciesId || 'celebi',
            gs.team.length,
            user.displayName || gs.playerName
          ),
          listCloudSaves(user.uid),
        ]);
        setTrainerProfile(profile);
        setCloudSaves(saves);
        void handleRefreshTrade();

        pvpSocket.connect(async () => {
          const current = auth.currentUser;
          if (!current) return null;
          const token = await current.getIdToken();
          const curGs = gameStateRef.current;
          const curLead =
            curGs.team.find((p) => p.uid === curGs.activePokemonUid) || curGs.team[0];
          const curProf = trainerProfileRef.current || profile;
          return {
            token,
            displayName: curProf.displayName,
            photoUrl: curProf.photoUrl,
            characterId: curGs.characterId || 'ash',
            areaId: curGs.areaId,
            x: curGs.playerX,
            y: curGs.playerY,
            facing: 'down',
            pvpRating: curProf.pvpRating,
            wins: curProf.wins,
            losses: curProf.losses,
            activeSpeciesId: curLead?.speciesId || 'celebi',
            team: serializeTeamForPvp(curGs.team),
            coopTeam: serializeTeamForCoop(curGs.team),
            activeUid: curGs.activePokemonUid,
            balls: curGs.bag.balls,
          };
        });
      } catch (err) {
        console.error('Auth/Cloud init error:', err);
      } finally {
        setAuthLoading(false);
      }
    });

    return () => unsubAuth();
  }, []);

  // Langganan event WebSocket PvP real-time
  useEffect(() => {
    const unsubWs = pvpSocket.subscribe((ev) => {
      switch (ev.type) {
        case 'connected':
          setOnlineCount(ev.onlineCount);
          break;
        case 'area_sync':
          if (ev.areaId === gameStateRef.current.areaId) {
            setAreaOnlinePlayers(ev.players);
          }
          setOnlineCount(ev.onlineCount);
          break;
        case 'player_moved':
          if (ev.player.areaId === gameStateRef.current.areaId) {
            setAreaOnlinePlayers((prev) => {
              const idx = prev.findIndex((p) => p.uid === ev.player.uid);
              if (idx === -1) return [...prev, ev.player];
              const next = [...prev];
              next[idx] = ev.player;
              return next;
            });
          }
          break;
        case 'global_sync':
          setGlobalOnlinePlayers(ev.players);
          setOnlineCount(ev.onlineCount);
          break;
        case 'incoming_invite':
          soundEngine.playClick();
          setIncomingInvite(ev.invite);
          break;
        case 'invite_sent':
          showToast(
            ev.kind === 'COOP'
              ? `Ajakan Tim Battle dikirim ke ${ev.targetName}...`
              : `Tantangan duel dikirim ke ${ev.targetName}...`
          );
          break;
        case 'invite_declined':
          showToast(
            ev.kind === 'COOP'
              ? `${ev.byName} menolak ajakan Tim Battle.`
              : `${ev.byName} menolak tantangan duel.`
          );
          break;
        case 'invite_expired':
          setIncomingInvite((prev) => (prev?.inviteId === ev.inviteId ? null : prev));
          break;
        case 'duel_error':
          showToast(ev.error);
          break;
        case 'coop_party_sync': {
          const hadParty = Boolean(coopPartyRef.current);
          setCoopParty(ev.party);
          if (ev.notice) {
            showToast(ev.notice);
          } else if (!hadParty && ev.party) {
            const partner = ev.party.members.find((m) => m.uid !== authUserRef.current?.uid);
            showToast(
              `Tim Battle terbentuk bersama ${partner?.displayName || 'rekan'}! Bertemu Pokémon liar akan memicu pertarungan 2v2.`
            );
          }
          break;
        }
        case 'coop_state': {
          coopEncounterPendingRef.current = 0;
          setIncomingInvite(null);
          setSelectedOnlinePlayer(null);
          setActiveModal(null);
          if (!coopBattleRef.current) {
            setGameState((prev) =>
              prev.autoPlay || prev.speedMultiplier !== 1
                ? { ...prev, autoPlay: false, speedMultiplier: 1 }
                : prev
            );
          }
          setCoopBattle(ev.state);

          if (
            ev.state.phase === 'ENDED' &&
            ev.state.roomId !== recordedCoopRoomRef.current
          ) {
            recordedCoopRoomRef.current = ev.state.roomId;
            const myUid = authUserRef.current?.uid || ev.state.self.uid;
            const consumed = ev.state.ballsConsumedByUid?.[myUid] || {};

            if (ev.state.outcome === 'VICTORY') {
              soundEngine.playVictory();
            } else if (ev.state.outcome === 'DEFEAT') {
              soundEngine.playDefeat();
            }

            setGameState((prev) => {
              const nextBalls: Record<BallId, number> = {
                poke_ball: Math.max(0, (prev.bag.balls.poke_ball || 0) - (consumed.poke_ball || 0)),
                ultra_ball: Math.max(0, (prev.bag.balls.ultra_ball || 0) - (consumed.ultra_ball || 0)),
                master_ball: Math.max(0, (prev.bag.balls.master_ball || 0) - (consumed.master_ball || 0)),
              };

              if (ev.state.outcome === 'DEFEAT') {
                showToast('Seluruh tim kelelahan di Tim Battle. Kembali ke Rumah Player di Area 00 untuk pemulihan.');
                return {
                  ...prev,
                  autoPlay: false,
                  speedMultiplier: 1,
                  areaId: 'area_0',
                  playerX: BUILDINGS.rumah_player.doorX,
                  playerY: BUILDINGS.rumah_player.doorY + 44,
                  team: prev.team.map((p) => ({ ...p, hp: p.maxHp })),
                  bag: { ...prev.bag, balls: nextBalls },
                };
              }

              const hpByUid = new Map(ev.state.self.team.map((p) => [p.uid, p.hp]));
              let nextTeam = prev.team.map((p) => {
                const syncedHp = hpByUid.get(p.uid);
                return syncedHp !== undefined
                  ? { ...p, hp: Math.max(0, Math.min(p.maxHp, syncedHp)) }
                  : p;
              });

              let nextActiveUid = prev.activePokemonUid;
              const curActive = nextTeam.find((p) => p.uid === nextActiveUid);
              if (!curActive || curActive.hp <= 0) {
                const firstAlive = nextTeam.find((p) => p.hp > 0);
                if (firstAlive) nextActiveUid = firstAlive.uid;
              }

              if (ev.state.outcome === 'FLED') {
                return {
                  ...prev,
                  autoPlay: false,
                  speedMultiplier: 1,
                  activePokemonUid: nextActiveUid,
                  team: nextTeam,
                  bag: { ...prev.bag, balls: nextBalls },
                };
              }

              // VICTORY: berikan EXP penuh + Koin penuh + Pokémon yang berhasil ditangkap
              let leveledUp = false;
              let levelMsg = '';
              if (ev.state.self.expGained > 0) {
                nextTeam = nextTeam.map((p) => {
                  if (p.uid !== nextActiveUid) return p;
                  const granted = grantPokemonExp(p, ev.state.self.expGained);
                  if (granted.leveledUp) {
                    leveledUp = true;
                    levelMsg = `${POKEMON_SPECIES[p.speciesId].name} naik ke Lv.${granted.updated.level}!`;
                  }
                  return granted.updated;
                });
              }
              if (leveledUp) {
                soundEngine.playLevelUp();
              }

              let finalStorage = prev.storage;
              let caughtIds = prev.caughtSpeciesIds;
              const caughtNames: string[] = [];

              for (const caughtSpec of ev.state.self.caughtEnemies) {
                const inst = createPokemonInstance(
                  caughtSpec.speciesId,
                  MIN_POKEMON_LEVEL,
                  caughtSpec.areaId,
                  prev.totalDays
                );
                if (!caughtIds.includes(inst.speciesId)) {
                  caughtIds = [...caughtIds, inst.speciesId];
                }
                if (nextTeam.length < 6) {
                  nextTeam = [...nextTeam, inst];
                } else {
                  finalStorage = [...finalStorage, inst];
                }
                caughtNames.push(POKEMON_SPECIES[inst.speciesId]?.name || inst.speciesId);
              }

              if (levelMsg) {
                showToast(levelMsg);
              } else if (caughtNames.length > 0) {
                showToast(`Berhasil menangkap ${caughtNames.join(' & ')} (Lv.10) dalam Tim Battle!`);
              }

              const caughtCount = ev.state.self.caughtEnemies.length;
              return {
                ...prev,
                autoPlay: false,
                speedMultiplier: 1,
                activePokemonUid: nextActiveUid,
                coins: prev.coins + (ev.state.self.coinsGained || 0),
                team: nextTeam,
                storage: finalStorage,
                caughtSpeciesIds: caughtIds,
                bag: { ...prev.bag, balls: nextBalls },
                quests: incrementQuestProgress(prev.quests, prev.totalDays, {
                  battle_win: 1,
                  ...(caughtCount > 0 ? { catch_pokemon: caughtCount } : {}),
                }),
              };
            });
          }
          break;
        }
        case 'pvp_state':
          setIncomingInvite(null);
          setSelectedOnlinePlayer(null);
          setActiveModal(null);
          setPvpBattle(ev.state);
          if (
            ev.state.phase === 'ENDED' &&
            ev.state.roomId !== recordedPvpRoomRef.current
          ) {
            recordedPvpRoomRef.current = ev.state.roomId;
            const u = authUserRef.current;
            const prof = trainerProfileRef.current;
            if (u && prof) {
              const didWin = ev.state.winnerUid === u.uid;
              if (didWin) {
                setGameState((prev) => ({
                  ...prev,
                  quests: incrementQuestProgress(prev.quests, prev.totalDays, {
                    battle_win: 1,
                  }),
                }));
              }
              const gs = gameStateRef.current;
              const lead =
                gs.team.find((p) => p.uid === gs.activePokemonUid) || gs.team[0];
              void recordPvpResultToProfile(
                u,
                prof,
                didWin,
                ev.state.ratingDeltaSelf ?? 0,
                prof.displayName,
                lead?.speciesId || 'celebi',
                gs.team.length
              ).then((updated) => {
                setTrainerProfile(updated);
                pvpSocket.send({
                  type: 'presence:sync_team',
                  team: serializeTeamForPvp(gs.team),
                  coopTeam: serializeTeamForCoop(gs.team),
                  activeUid: gs.activePokemonUid,
                  balls: gs.bag.balls,
                  displayName: updated.displayName,
                  activeSpeciesId: lead?.speciesId || 'celebi',
                  pvpRating: updated.pvpRating,
                });
              });
            }
          }
          break;
        case 'trade_sync':
          setTradeListings(ev.listings);
          syncLockedTradePokemonUids(ev.lockedPokemonUids);
          break;
        case 'trade_settled':
          applyAndAckTradeSettlements(ev.settlements, ev.notice);
          break;
        case 'trade_notice':
          soundEngine.playClick();
          showToast(ev.message);
          break;
      }
    });
    return () => unsubWs();
  }, [showToast, applyAndAckTradeSettlements, syncLockedTradePokemonUids]);

  // Sinkronkan perubahan tim & identitas ke presence online & profil publik
  useEffect(() => {
    if (!authUser || !trainerProfile || screen !== 'PLAYING') return;
    const lead =
      gameState.team.find((p) => p.uid === gameState.activePokemonUid) || gameState.team[0];
    const activeSpeciesId = lead?.speciesId || 'celebi';
    const displayName = gameState.playerName.trim() || trainerProfile.displayName;
    pvpSocket.send({
      type: 'presence:sync_team',
      team: serializeTeamForPvp(gameState.team),
      coopTeam: serializeTeamForCoop(gameState.team),
      activeUid: gameState.activePokemonUid,
      balls: gameState.bag.balls,
      displayName,
      characterId: gameState.characterId || 'ash',
      activeSpeciesId,
      pvpRating: trainerProfile.pvpRating,
    });

    const snapKey = `${displayName}:${activeSpeciesId}:${gameState.team.length}`;
    if (snapKey !== lastSnapshotKeyRef.current) {
      lastSnapshotKeyRef.current = snapKey;
      void syncTrainerSnapshot(authUser, displayName, activeSpeciesId, gameState.team.length).catch(
        () => {}
      );
    }
  }, [
    authUser,
    trainerProfile,
    screen,
    gameState.team,
    gameState.activePokemonUid,
    gameState.bag.balls,
    gameState.playerName,
    gameState.characterId,
  ]);

  useEffect(() => {
    if (!authUser || screen !== 'PLAYING') return;
    const gs = gameStateRef.current;
    const lead = gs.team.find((p) => p.uid === gs.activePokemonUid) || gs.team[0];
    pvpSocket.send({
      type: 'presence:move',
      areaId: gs.areaId,
      x: gs.playerX,
      y: gs.playerY,
      facing: 'down',
      displayName: gs.playerName.trim() || trainerProfileRef.current?.displayName || 'Pelatih',
      characterId: gs.characterId || 'ash',
      activeSpeciesId: lead?.speciesId || 'celebi',
    });
  }, [authUser, screen, gameState.areaId]);



  const handleToggleMute = useCallback(() => {
    const nextMuted = soundEngine.toggleMute();
    setMuted(nextMuted);
  }, []);

  const handleSetMasterVolume = useCallback((level: number) => {
    const nextVol = soundEngine.setMasterVolume(level);
    setMasterVolume(nextVol);
  }, []);

  // Layar Awal: New Game & Load Game
  const handleStartNewGame = useCallback(
    (
      playerName: string,
      targetSlot: number,
      starterSpeciesId: StarterSpeciesId,
      bonusCoins = 0,
      characterId: TrainerCharacterId = 'ash'
    ) => {
      const initial = createInitialGameState(
        playerName,
        targetSlot,
        starterSpeciesId,
        bonusCoins,
        characterId
      );
      const isAdminTrainer = playerName.trim().toLocaleLowerCase('id-ID') === 'admin dt';
      if (isAdminTrainer) {
        const starterSpeciesId = initial.team[0]?.speciesId;
        const adminRoster = Object.keys(POKEMON_SPECIES).map((speciesId) =>
          createPokemonInstance(speciesId, MAX_POKEMON_LEVEL, 'area_0', 1, true)
        );
        const starter = adminRoster.find((pokemon) => pokemon.speciesId === starterSpeciesId);
        const remainingPokemon = adminRoster.filter((pokemon) => pokemon.speciesId !== starterSpeciesId);
        initial.team = starter ? [starter] : adminRoster.slice(0, 1);
        initial.activePokemonUid = initial.team[0].uid;
        initial.storage = remainingPokemon;
        initial.caughtSpeciesIds = [...Object.keys(POKEMON_SPECIES)];
        initial.bag = {
          balls: Object.fromEntries(Object.keys(POKE_BALLS).map((id) => [id, 99])) as typeof initial.bag.balls,
          berries: Object.fromEntries(BERRIES.map((berry) => [berry.id, 99])),
          seeds: Object.fromEntries(BERRIES.map((berry) => [berry.id, 99])),
          cards: Object.fromEntries(Object.keys(IMPROVE_CARDS).map((id) => [id, 99])) as typeof initial.bag.cards,
        };
        initial.homeInventory = Object.fromEntries(BERRIES.map((berry) => [berry.id, 99]));
      }
      const saved = saveGameToSlot(targetSlot, initial);
      setGameState(saved);
      setSlotSummaries(getAllSlotSummaries());
      setActiveModal(null);
      setBattle(null);
      setAutoPlayStatus(null);
      setZoomLevel(1);
      lastEstateSyncKeyRef.current = '';
      setScreen('PLAYING');
      setDraftPlayerName('');
      setDraftSlot(1);
      setDraftCharacter('ash');
      setDraftStarter('pikachu');
      const starterName = POKEMON_SPECIES[starterSpeciesId]?.name || 'Pikachu';
      showToast(
        isAdminTrainer
          ? `Mode Admin aktif! Semua Pokémon Lv. ${MAX_POKEMON_LEVEL} dan seluruh item tersedia 99 pcs.`
          : bonusCoins > 0
          ? `Selamat datang, ${saved.playerName}! Partner: ${starterName} · Saldo awal ${saved.coins.toLocaleString('id-ID')} Koin.`
          : `Selamat datang di Dunia Pokemon, ${saved.playerName}! Partner awal: ${starterName}.`
      );
    },
    [showToast]
  );

  const activateLoadedGame = useCallback(
    (
      loaded: GameStateData,
      source: 'local-save' | 'cloud-save' | 'imported-save'
    ) => {
      const { state: purgedLoaded, changed } = removePokemonUidsFromGameState(
        loaded,
        lockedTradePokemonUidsRef.current
      );
      if (changed && purgedLoaded.slotIndex) {
        try {
          saveGameToSlot(purgedLoaded.slotIndex, purgedLoaded);
        } catch {
          // ignore storage errors
        }
      }
      lastEstateSyncKeyRef.current = '';
      setGameState(purgedLoaded);
      setActiveModal(null);
      setBattle(null);
      setPvpBattle(null);
      setAutoPlayStatus(null);
      setZoomLevel(1);
      if (authUserRef.current) {
        void handleRefreshTrade();
      }
      if (purgedLoaded.area0LayoutConfigured !== true) {
        hasEditedArea0DraftRef.current = false;
        setArea0LayoutSource(source);
        const startLayout = myRemoteEstateRef.current
          ? {
              houseX: myRemoteEstateRef.current.houseX,
              houseY: myRemoteEstateRef.current.houseY,
              gardenX: myRemoteEstateRef.current.gardenX,
              gardenY: myRemoteEstateRef.current.gardenY,
            }
          : findFreeArea0Layout(otherEstatesRef.current, area0Layout);
        setDraftArea0Layout(startLayout);
        applyArea0Layout(startLayout);
        setArea0LayoutError(null);
        setArea0LayoutBlocked(false);
        setScreen('LAYOUT_SETUP');
      } else {
        setScreen('PLAYING');
      }
    },
    [area0Layout, handleRefreshTrade]
  );

  const handleLoadSlot = useCallback(
    (slotIndex: number) => {
      const loaded = loadGameFromSlot(slotIndex);
      if (!loaded) return;
      activateLoadedGame(loaded, 'local-save');
      showToast(
        loaded.area0LayoutConfigured === true
          ? `Permainan ${loaded.playerName} (Slot ${slotIndex}) dimuat.`
          : `Atur tata letak bersama Area 00 sekali sebelum melanjutkan.`
      );
    },
    [activateLoadedGame, showToast]
  );

  const handleLoadUploadedSave = useCallback(
    (data: GameStateData) => {
      const loaded = {
        ...normalizeLoadedGameState(data),
        slotIndex: data.slotIndex ?? null,
      };
      activateLoadedGame(loaded, 'imported-save');
      showToast(
        loaded.area0LayoutConfigured === true
          ? `Berkas simpanan ${data.playerName} berhasil dimuat!`
          : 'Atur tata letak bersama Area 00 sekali sebelum melanjutkan.'
      );
    },
    [activateLoadedGame, showToast]
  );

  const loginInFlightRef = useRef(false);

  const handleGoogleLogin = useCallback(async () => {
    if (loginInFlightRef.current) return;
    loginInFlightRef.current = true;
    try {
      await signInWithGooglePopup();
      showToast('Berhasil masuk dengan Akun Google!');
    } catch (err) {
      if (auth.currentUser) {
        showToast('Berhasil masuk dengan Akun Google!');
        return;
      }
      const msg = err instanceof Error ? err.message : '';
      if (
        !msg.includes('popup-closed-by-user') &&
        !msg.includes('cancelled-popup-request')
      ) {
        showToast('Gagal masuk dengan Google. Pastikan pop-up diizinkan.');
      }
    } finally {
      loginInFlightRef.current = false;
    }
  }, [showToast]);

  const handleGoogleLogout = useCallback(async () => {
    try {
      await signOutFirebase();
      showToast('Anda telah keluar dari Akun Google.');
    } catch {
      showToast('Gagal keluar dari Akun Google.');
    }
  }, [showToast]);

  const handleSaveToCloud = useCallback(
    async (slotIndex: number) => {
      if (!authUser) {
        showToast('Masuk dengan Akun Google terlebih dahulu untuk menyimpan ke Cloud.');
        return;
      }
      setCloudBusy(true);
      try {
        await saveGameToCloud(authUser, slotIndex, gameState);
        const refreshed = await listCloudSaves(authUser.uid);
        setCloudSaves(refreshed);
        showToast(`Progres berhasil disimpan ke Cloud Slot ${slotIndex}!`);
      } catch {
        showToast('Gagal menyimpan ke Cloud. Periksa koneksi Anda.');
      } finally {
        setCloudBusy(false);
      }
    },
    [authUser, gameState, showToast]
  );

  const handleLoadFromCloud = useCallback(
    async (slotIndex: number) => {
      if (!authUser) return;
      setCloudBusy(true);
      try {
        const loaded = await loadGameFromCloud(authUser.uid, slotIndex);
        if (!loaded) {
          showToast(`Cloud Slot ${slotIndex} kosong.`);
          return;
        }
        const normalized = {
          ...normalizeLoadedGameState(loaded),
          slotIndex,
        };
        activateLoadedGame(normalized, 'cloud-save');
        showToast(
          normalized.area0LayoutConfigured === true
            ? `Simpanan Cloud Slot ${slotIndex} (${normalized.playerName}) dimuat!`
            : 'Atur tata letak bersama Area 00 sekali sebelum melanjutkan.'
        );
      } catch {
        showToast('Gagal memuat simpanan Cloud.');
      } finally {
        setCloudBusy(false);
      }
    },
    [activateLoadedGame, authUser, showToast]
  );

  const handleSyncPlayerMove = useCallback(
    (areaId: AreaId, x: number, y: number, facing: 'down' | 'up' | 'left' | 'right') => {
      if (!authUserRef.current) return;
      const now = performance.now();
      if (now - lastMoveSyncAtRef.current < 110) return;
      lastMoveSyncAtRef.current = now;
      const gs = gameStateRef.current;
      const lead = gs.team.find((p) => p.uid === gs.activePokemonUid) || gs.team[0];
      pvpSocket.send({
        type: 'presence:move',
        areaId,
        x,
        y,
        facing,
        displayName: gs.playerName.trim() || trainerProfileRef.current?.displayName || 'Pelatih',
        characterId: gs.characterId || 'ash',
        activeSpeciesId: lead?.speciesId || 'celebi',
      });
    },
    []
  );

  const handleChallengePlayer = useCallback(
    (targetUid: string) => {
      if (!authUserRef.current) {
        showToast('Masuk dengan Akun Google terlebih dahulu untuk duel PvP.');
        return;
      }
      pvpSocket.send({
        type: 'duel:send_invite',
        targetUid,
        team: serializeTeamForPvp(gameStateRef.current.team),
      });
      setSelectedOnlinePlayer(null);
    },
    [showToast]
  );

  const handleInviteCoop = useCallback(
    (targetUid: string) => {
      if (!authUserRef.current) {
        showToast('Masuk dengan Akun Google terlebih dahulu untuk Tim Battle.');
        return;
      }
      const gs = gameStateRef.current;
      pvpSocket.send({
        type: 'coop:send_invite',
        targetUid,
        coopTeam: serializeTeamForCoop(gs.team),
        activeUid: gs.activePokemonUid,
        balls: gs.bag.balls,
      });
      setSelectedOnlinePlayer(null);
    },
    [showToast]
  );

  const handleRespondInvite = useCallback(
    (inviteId: string, accept: boolean, kind?: 'DUEL' | 'COOP') => {
      const gs = gameStateRef.current;
      const isCoop = kind === 'COOP' || incomingInvite?.kind === 'COOP';
      if (isCoop) {
        pvpSocket.send({
          type: 'coop:respond_invite',
          inviteId,
          accept,
          coopTeam: serializeTeamForCoop(gs.team),
          activeUid: gs.activePokemonUid,
          balls: gs.bag.balls,
        });
      } else {
        pvpSocket.send({
          type: 'duel:respond_invite',
          inviteId,
          accept,
          team: serializeTeamForPvp(gs.team),
        });
      }
      setIncomingInvite(null);
    },
    [incomingInvite?.kind]
  );

  const handleLeaveCoopParty = useCallback(() => {
    pvpSocket.send({ type: 'coop:leave_party' });
    setCoopParty(null);
    showToast('Tim Battle Co-op dibubarkan.');
  }, [showToast]);

  const handleCreateTradeListing = useCallback(
    async (pokemon: PokemonInstance, source: 'team' | 'storage') => {
      if (tradeBusy || !authUserRef.current) return;
      const gs = gameStateRef.current;
      if (isFusionSpeciesId(pokemon.speciesId) || !getTradeCategoryForSpecies(pokemon.speciesId)) {
        setTradeError('Pokémon Fusion tidak dapat diperjualbelikan di Trade.');
        return;
      }
      if (pokemon.uid === gs.workerPokemonUid || pokemon.uid === gs.guardPokemonUid) {
        setTradeError(
          'Pokémon yang sedang bertugas di rumah/kebun harus diistirahatkan dahulu sebelum dijual.'
        );
        return;
      }
      if (source === 'team' && gs.team.length <= 1) {
        setTradeError('Minimal 1 Pokémon harus tetap berada di tim utama.');
        return;
      }

      setTradeBusy(true);
      setTradeError(null);
      try {
        const sellerName =
          gs.playerName.trim() || trainerProfileRef.current?.displayName || 'Pelatih';
        const res = await createTradeListing(pokemon, sellerName);
        lockedTradePokemonUidsRef.current.add(pokemon.uid);
        let updatedForCloud: GameStateData | null = null;
        setGameState((prev) => {
          const { state: next } = removePokemonUidsFromGameState(prev, [pokemon.uid]);
          updatedForCloud = next;
          if (next.slotIndex) {
            try {
              saveGameToSlot(next.slotIndex, next);
            } catch {
              // ignore storage errors
            }
          }
          return next;
        });
        purgePokemonUidsFromAllLocalSlots([pokemon.uid]);
        setSlotSummaries(getAllSlotSummaries());
        const user = authUserRef.current;
        if (user) {
          if (updatedForCloud && (updatedForCloud as GameStateData).slotIndex) {
            const toSave = updatedForCloud as GameStateData;
            void saveGameToCloud(user, toSave.slotIndex!, toSave)
              .then(() => listCloudSaves(user.uid).then(setCloudSaves))
              .catch(() => {});
          }
          checkedCloudPurgeUidsRef.current.add(pokemon.uid);
          void purgePokemonUidsFromCloudSaves(user, [pokemon.uid]).catch(() => {});
        }
        setTradeListings(res.snapshot.listings);
        syncLockedTradePokemonUids(res.snapshot.lockedPokemonUids);
        applyAndAckTradeSettlements(res.snapshot.pendingSettlements);
        const catLabel = TRADE_CATEGORY_LABELS[res.listing.category];
        showToast(`${res.listing.speciesName} (${catLabel}) dipajang di Etalase Trade!`);
      } catch (err) {
        setTradeError(err instanceof Error ? err.message : 'Gagal memajang Pokémon ke Trade.');
      } finally {
        setTradeBusy(false);
      }
    },
    [tradeBusy, applyAndAckTradeSettlements, syncLockedTradePokemonUids, showToast]
  );

  const handleCancelTradeListing = useCallback(
    async (listingId: string) => {
      if (tradeBusy || !authUserRef.current) return;
      setTradeBusy(true);
      setTradeError(null);
      try {
        const res = await cancelTradeListing(listingId);
        setTradeListings(res.snapshot.listings);
        syncLockedTradePokemonUids(res.snapshot.lockedPokemonUids);
        applyAndAckTradeSettlements(res.snapshot.pendingSettlements);
      } catch (err) {
        setTradeError(err instanceof Error ? err.message : 'Gagal menarik Pokémon dari Trade.');
      } finally {
        setTradeBusy(false);
      }
    },
    [tradeBusy, applyAndAckTradeSettlements, syncLockedTradePokemonUids]
  );

  const handleSubmitTradeOffer = useCallback(
    async (listingId: string, offerCoins: number) => {
      if (tradeBusy || !authUserRef.current) return;
      const gs = gameStateRef.current;
      const listing = tradeListings.find((l) => l.listingId === listingId);
      if (!listing) return;
      const prevOffer = listing.offers.find((o) => o.buyerUid === authUserRef.current?.uid);
      const totalCost = Math.max(0, Math.floor(offerCoins)) + listing.adminFee;
      const neededDelta = totalCost - (prevOffer?.totalReserved ?? 0);
      if (neededDelta > gs.coins) {
        setTradeError(
          `Koin tidak cukup (butuh tambahan ${neededDelta.toLocaleString('id-ID')} Koin).`
        );
        return;
      }

      setTradeBusy(true);
      setTradeError(null);
      try {
        const buyerName =
          gs.playerName.trim() || trainerProfileRef.current?.displayName || 'Pelatih';
        const res = await submitTradeOffer(listingId, Math.max(0, Math.floor(offerCoins)), buyerName);
        if (res.deltaReserved !== 0) {
          setGameState((prev) => {
            const next: GameStateData = {
              ...prev,
              coins: Math.max(0, prev.coins - res.deltaReserved),
            };
            if (prev.slotIndex) {
              try {
                saveGameToSlot(prev.slotIndex, next);
              } catch {
                // ignore storage errors
              }
            }
            return next;
          });
        }
        setTradeListings(res.snapshot.listings);
        syncLockedTradePokemonUids(res.snapshot.lockedPokemonUids);
        applyAndAckTradeSettlements(res.snapshot.pendingSettlements);
        showToast(
          `Tawaran ${res.offer.offerCoins.toLocaleString('id-ID')} Koin dikirim (+Admin ${res.offer.adminFee.toLocaleString('id-ID')} Koin)!`
        );
      } catch (err) {
        setTradeError(err instanceof Error ? err.message : 'Gagal mengirim tawaran.');
      } finally {
        setTradeBusy(false);
      }
    },
    [tradeBusy, tradeListings, applyAndAckTradeSettlements, syncLockedTradePokemonUids, showToast]
  );

  const handleWithdrawTradeOffer = useCallback(
    async (listingId: string, offerId: string) => {
      if (tradeBusy || !authUserRef.current) return;
      setTradeBusy(true);
      setTradeError(null);
      try {
        const res = await withdrawTradeOffer(listingId, offerId);
        setTradeListings(res.snapshot.listings);
        syncLockedTradePokemonUids(res.snapshot.lockedPokemonUids);
        applyAndAckTradeSettlements(res.snapshot.pendingSettlements);
      } catch (err) {
        setTradeError(err instanceof Error ? err.message : 'Gagal membatalkan tawaran.');
      } finally {
        setTradeBusy(false);
      }
    },
    [tradeBusy, applyAndAckTradeSettlements, syncLockedTradePokemonUids]
  );

  const handleRespondTradeOffer = useCallback(
    async (listingId: string, offerId: string, action: 'ACCEPT' | 'REJECT') => {
      if (tradeBusy || !authUserRef.current) return;
      setTradeBusy(true);
      setTradeError(null);
      try {
        const res = await respondTradeOffer(listingId, offerId, action);
        setTradeListings(res.snapshot.listings);
        syncLockedTradePokemonUids(res.snapshot.lockedPokemonUids, action === 'ACCEPT');
        applyAndAckTradeSettlements(res.snapshot.pendingSettlements);
      } catch (err) {
        setTradeError(err instanceof Error ? err.message : 'Gagal memproses tawaran.');
      } finally {
        setTradeBusy(false);
      }
    },
    [tradeBusy, applyAndAckTradeSettlements, syncLockedTradePokemonUids]
  );

  useEffect(() => {
    if (activeModal?.type === 'LEADERBOARD' && authUser) {
      void handleRefreshTrade();
    }
  }, [activeModal?.type, authUser, handleRefreshTrade]);

  // Turnamen PvP 6v6 vs AI
  const tournamentParticipantId = getOrCreateTournamentParticipantId(authUser?.uid || null);

  const handleRefreshTournament = useCallback(async () => {
    const gs = gameStateRef.current;
    const lead = gs.team.find((p) => p.uid === gs.activePokemonUid) || gs.team[0];
    const displayName = gs.playerName.trim() || trainerProfileRef.current?.displayName || 'Pelatih';
    const pid = getOrCreateTournamentParticipantId(authUserRef.current?.uid || null);
    setTournamentLoading(true);
    setTournamentError(null);
    try {
      const snap = await fetchTournamentSnapshot({
        participantId: pid,
        displayName,
        activeSpeciesId: lead?.speciesId || 'celebi',
        clientProgress: gs.tournamentProgress ?? null,
        claimedSessions: gs.claimedTournamentSessions ?? [],
      });
      setTournamentSnapshot(snap);
    } catch (err) {
      setTournamentError(err instanceof Error ? err.message : 'Gagal memuat klasemen turnamen.');
    } finally {
      setTournamentLoading(false);
    }
  }, []);

  useEffect(() => {
    if (screen === 'PLAYING' && gameState.tournamentProgress) {
      void handleRefreshTournament();
    }
  }, [screen, Boolean(gameState.tournamentProgress), handleRefreshTournament]);

  const handleRegisterTournament = useCallback(async () => {
    if (tournamentBusy) return;
    const gs = gameStateRef.current;
    if (gs.coins < TOURNAMENT_ENTRY_FEE) {
      setTournamentError(`Koin tidak cukup (butuh ${TOURNAMENT_ENTRY_FEE.toLocaleString('id-ID')} Koin).`);
      return;
    }
    const lead = gs.team.find((p) => p.uid === gs.activePokemonUid) || gs.team[0];
    const displayName = gs.playerName.trim() || trainerProfileRef.current?.displayName || 'Pelatih';
    const pid = getOrCreateTournamentParticipantId(authUserRef.current?.uid || null);
    setTournamentBusy(true);
    setTournamentError(null);
    try {
      const res = await registerForTournament({
        participantId: pid,
        displayName,
        activeSpeciesId: lead?.speciesId || 'celebi',
        claimedSessions: gs.claimedTournamentSessions ?? [],
      });
      setGameState((prev) => {
        if (prev.coins < TOURNAMENT_ENTRY_FEE) return prev;
        const next: GameStateData = {
          ...prev,
          coins: prev.coins - TOURNAMENT_ENTRY_FEE,
          tournamentProgress: res.progress,
        };
        if (prev.slotIndex) {
          try {
            saveGameToSlot(prev.slotIndex, next);
          } catch {
            // ignore storage errors
          }
        }
        return next;
      });
      setTournamentSnapshot(res.snapshot);
      showToast('Berhasil mendaftar Turnamen PvP 6v6 (-10.000 Koin)!');
    } catch (err) {
      setTournamentError(err instanceof Error ? err.message : 'Gagal mendaftar turnamen.');
    } finally {
      setTournamentBusy(false);
    }
  }, [tournamentBusy, showToast]);

  const handleStartTournamentMatch = useCallback(async () => {
    if (tournamentBusy) return;
    const gs = gameStateRef.current;
    const lead = gs.team.find((p) => p.uid === gs.activePokemonUid) || gs.team[0];
    const displayName = gs.playerName.trim() || trainerProfileRef.current?.displayName || 'Pelatih';
    const pid = getOrCreateTournamentParticipantId(authUserRef.current?.uid || null);
    setTournamentBusy(true);
    setTournamentError(null);
    try {
      const res = await startTournamentMatch({
        participantId: pid,
        displayName,
        activeSpeciesId: lead?.speciesId || 'celebi',
        team: serializeTeamForPvp(gs.team),
        clientProgress: gs.tournamentProgress ?? null,
      });
      setTournamentSnapshot(res.snapshot);
      setActiveModal(null);
      setPvpBattle(res.battleState);
    } catch (err) {
      setTournamentError(err instanceof Error ? err.message : 'Gagal memulai laga turnamen.');
    } finally {
      setTournamentBusy(false);
    }
  }, [tournamentBusy]);

  const handleClaimTournamentPrize = useCallback(
    async (sessionId: string) => {
      if (tournamentBusy) return;
      const gs = gameStateRef.current;
      if ((gs.claimedTournamentSessions || []).includes(sessionId)) return;
      const lead = gs.team.find((p) => p.uid === gs.activePokemonUid) || gs.team[0];
      const displayName = gs.playerName.trim() || trainerProfileRef.current?.displayName || 'Pelatih';
      const pid = getOrCreateTournamentParticipantId(authUserRef.current?.uid || null);
      setTournamentBusy(true);
      setTournamentError(null);
      try {
        const res = await claimTournamentPrize({
          participantId: pid,
          sessionId,
          clientProgress: gs.tournamentProgress ?? null,
          displayName,
          activeSpeciesId: lead?.speciesId || 'celebi',
        });
        setGameState((prev) => {
          const already = prev.claimedTournamentSessions || [];
          if (already.includes(res.claimed.sessionId)) return prev;
          const next: GameStateData = {
            ...prev,
            coins: prev.coins + res.claimed.prizeCoins,
            claimedTournamentSessions: [...already, res.claimed.sessionId],
          };
          if (prev.slotIndex) {
            try {
              saveGameToSlot(prev.slotIndex, next);
            } catch {
              // ignore
            }
          }
          return next;
        });
        soundEngine.playClick();
        showToast(
          res.claimed.prizeCoins > 0
            ? `Hadiah Turnamen Peringkat #${res.claimed.rank}: +${res.claimed.prizeCoins.toLocaleString('id-ID')} Koin!`
            : `Sesi ${res.claimed.label} selesai di Peringkat #${res.claimed.rank}.`
        );
        await handleRefreshTournament();
      } catch (err) {
        setTournamentError(err instanceof Error ? err.message : 'Gagal mengklaim hadiah.');
      } finally {
        setTournamentBusy(false);
      }
    },
    [tournamentBusy, showToast, handleRefreshTournament]
  );

  const applyTournamentProgressUpdate = useCallback((progress?: GameStateData['tournamentProgress']) => {
    if (!progress) return;
    setGameState((prev) => {
      const next: GameStateData = {
        ...prev,
        tournamentProgress: progress,
      };
      if (prev.slotIndex) {
        try {
          saveGameToSlot(prev.slotIndex, next);
        } catch {
          // ignore
        }
      }
      return next;
    });
  }, []);

  const handleTournamentBattleResult = useCallback(
    (res: { battleState: PvpBattleState; progress?: GameStateData['tournamentProgress'] }) => {
      setPvpBattle(res.battleState);
      applyTournamentProgressUpdate(res.progress);
      if (
        res.battleState.phase === 'ENDED' &&
        res.battleState.winnerUid === tournamentParticipantId &&
        res.battleState.roomId !== recordedTournamentQuestRoomRef.current
      ) {
        recordedTournamentQuestRoomRef.current = res.battleState.roomId;
        setGameState((prev) => ({
          ...prev,
          quests: incrementQuestProgress(prev.quests, prev.totalDays, { battle_win: 1 }),
        }));
      }
    },
    [applyTournamentProgressUpdate, tournamentParticipantId]
  );

  // Sinkronisasi posisi dari WorldCanvas
  const handleSyncPlayerPos = useCallback((areaId: AreaId, x: number, y: number) => {
    setGameState((prev) => {
      if (prev.areaId === areaId && Math.abs(prev.playerX - x) < 1 && Math.abs(prev.playerY - y) < 1) {
        return prev;
      }
      return { ...prev, areaId, playerX: x, playerY: y };
    });
  }, []);

  // Kemajuan waktu, siklus 4 musim 14 hari, dan pertumbuhan kebun 16 petak
  const advanceWorldMinutes = useCallback(
    (
      prev: GameStateData,
      minutesDelta: number,
      autoHarvestPlots?: number[],
      autoWaterPlots?: number[]
    ): GameStateData => {
      let minuteOfDay = prev.minuteOfDay + minutesDelta;
      let day = prev.day;
      let totalDays = prev.totalDays;
      let seasonIndex = prev.seasonIndex;

      while (minuteOfDay >= 1440) {
        minuteOfDay -= 1440;
        day += 1;
        totalDays += 1;
        if (day > DAYS_PER_SEASON) {
          day = 1;
          seasonIndex = (seasonIndex + 1) % 4;
        }
      }

      const currentSeasonId = SEASON_IDS[seasonIndex % 4];
      const nextHome = { ...prev.homeInventory };
      const nextPlots = prev.gardenPlots.map((plot) => {
        let updated = plot;

        if (autoWaterPlots?.includes(plot.index) && updated.berryId && !updated.watered) {
          updated = { ...updated, watered: true };
        }

        if (updated.berryId && !updated.readyToHarvest && minutesDelta > 0) {
          const berry = BERRY_MAP[updated.berryId];
          if (berry) {
            const waterMult = updated.watered ? 2.0 : 1.0;
            const seasonMult =
              !berry.preferredSeason || berry.preferredSeason === currentSeasonId
                ? 1.5
                : 0.9;
            const gainPct = (minutesDelta / berry.growthMinutes) * 100 * waterMult * seasonMult;
            const nextProg = Math.min(100, updated.progress + gainPct);
            updated = {
              ...updated,
              progress: nextProg,
              readyToHarvest: nextProg >= 100,
            };
          }
        }

        // Panen otomatis Pekerja Kebun -> masuk Inventori Rumah (2x dasar, +1 bonus jika ada Penjaga aktif)
        if (autoHarvestPlots?.includes(updated.index) && updated.readyToHarvest && updated.berryId) {
          const autoHarvestYield = prev.guardPokemonUid && !prev.guardFainted ? 3 : 2;
          nextHome[updated.berryId] = (nextHome[updated.berryId] || 0) + autoHarvestYield;
          updated = {
            index: updated.index,
            berryId: null,
            progress: 0,
            watered: false,
            readyToHarvest: false,
          };
        }

        return updated;
      });

      const isRentedActive = prev.rentedGardenExpiryDay > totalDays;
      const nextRentedPlots = prev.rentedGardenPlots.map((plot) => {
        let updated = plot;
        if (!isRentedActive) return updated;

        if (updated.berryId && !updated.readyToHarvest && minutesDelta > 0) {
          const berry = BERRY_MAP[updated.berryId];
          if (berry) {
            const waterMult = updated.watered ? 2.0 : 1.0;
            const seasonMult =
              !berry.preferredSeason || berry.preferredSeason === currentSeasonId
                ? 1.5
                : 0.9;
            const gainPct = (minutesDelta / berry.growthMinutes) * 100 * waterMult * seasonMult;
            const nextProg = Math.min(100, updated.progress + gainPct);
            updated = {
              ...updated,
              progress: nextProg,
              readyToHarvest: nextProg >= 100,
            };
          }
        }
        return updated;
      });

      const dayChanged = totalDays !== prev.totalDays;
      const nextForageCooldowns = dayChanged ? {} : prev.forageCooldowns;

      return {
        ...prev,
        minuteOfDay,
        day,
        totalDays,
        seasonIndex,
        gardenPlots: nextPlots,
        rentedGardenPlots: nextRentedPlots,
        forageCooldowns: nextForageCooldowns,
        homeInventory: nextHome,
        quests: dayChanged ? syncQuestState(prev.quests, totalDays) : prev.quests,
      };
    },
    []
  );

  const handleAdvanceTime = useCallback(
    (minutesDelta: number, autoHarvestPlots?: number[], autoWaterPlots?: number[]) => {
      setGameState((prev) =>
        advanceWorldMinutes(prev, minutesDelta, autoHarvestPlots, autoWaterPlots)
      );
    },
    [advanceWorldMinutes]
  );

  const handleEnterPortal = useCallback(
    (portal: PortalDef) => {
      setAreaOnlinePlayers([]);
      setGameState((prev) => ({
        ...prev,
        areaId: portal.targetArea,
        playerX: portal.targetX,
        playerY: portal.targetY,
      }));
      if (authUserRef.current) {
        const gs = gameStateRef.current;
        const lead = gs.team.find((p) => p.uid === gs.activePokemonUid) || gs.team[0];
        pvpSocket.send({
          type: 'presence:move',
          areaId: portal.targetArea,
          x: portal.targetX,
          y: portal.targetY,
          facing: 'down',
          displayName: gs.playerName.trim() || trainerProfileRef.current?.displayName || 'Pelatih',
          characterId: gs.characterId || 'ash',
          activeSpeciesId: lead?.speciesId || 'celebi',
        });
      }
      setProximityPrompt(null);
      showToast(`Memasuki ${AREAS[portal.targetArea].name}`);
    },
    [showToast]
  );

  const handleOpenBuilding = useCallback(
    (buildingId: BuildingId, initialPlotIndex?: number) => {
      setSelectedArea2EFarm(null);
      setActiveModal({ type: 'BUILDING', buildingId, initialPlotIndex });
    },
    []
  );

  const handleSelectArea2EFarm = useCallback((bounds: Area2EFarmBounds) => {
    setSelectedArea2EFarm(bounds);
    setActiveModal({ type: 'BUILDING', buildingId: 'lahan_sewa_00' });
  }, []);

  const handleOpenShipTravel = useCallback((dock: ShipDockDef) => {
    soundEngine.playClick();
    setActiveModal({
      type: 'SHIP_TRAVEL',
      fromArea: dock.fromArea,
      toArea: dock.toArea,
      targetX: dock.targetX,
      targetY: dock.targetY,
      fareCoins: dock.fareCoins,
      routeTitle: dock.routeTitle,
    });
  }, []);

  const handleConfirmShipTravel = useCallback(() => {
    if (activeModal?.type !== 'SHIP_TRAVEL') return;
    const { toArea, targetX, targetY, fareCoins } = activeModal;
    const current = gameStateRef.current;
    if (current.coins < fareCoins) {
      soundEngine.playClick();
      showToast(`Koin tidak cukup! Butuh ${fareCoins.toLocaleString('id-ID')} Koin untuk naik kapal.`);
      return;
    }

    setAreaOnlinePlayers([]);
    setGameState((prev) => {
      if (prev.coins < fareCoins) return prev;
      return {
        ...prev,
        coins: prev.coins - fareCoins,
        areaId: toArea,
        playerX: targetX,
        playerY: targetY,
      };
    });

    if (authUserRef.current) {
      const lead = current.team.find((p) => p.uid === current.activePokemonUid) || current.team[0];
      pvpSocket.send({
        type: 'presence:move',
        areaId: toArea,
        x: targetX,
        y: targetY,
        facing: 'down',
        displayName: current.playerName.trim() || trainerProfileRef.current?.displayName || 'Pelatih',
        characterId: current.characterId || 'ash',
        activeSpeciesId: lead?.speciesId || 'celebi',
      });
    }

    setProximityPrompt(null);
    setActiveModal(null);
    soundEngine.playClick();
    showToast(`Berlayar menuju ${AREAS[toArea].name} (-${fareCoins.toLocaleString('id-ID')} Koin)`);
  }, [activeModal, showToast]);

  const handleOpenGardenPlot = useCallback((plotIndex: number) => {
    setActiveModal({ type: 'GARDEN_PLOT', plotIndex });
  }, []);

  const handleForageBerry = useCallback(
    (nodeId: string, berryId: string) => {
      setGameState((prev) => {
        if ((prev.forageCooldowns[nodeId] || 0) > 0) return prev;
        const berryName = BERRY_MAP[berryId]?.name || 'Berry';
        soundEngine.playHarvest();
        if (!prev.autoPlay) {
          showToast(`Memetik 1× ${berryName} dari semak liar! (Tumbuh lagi besok)`);
        }
        return {
          ...prev,
          forageCooldowns: {
            ...prev.forageCooldowns,
            [nodeId]: 1,
          },
          bag: {
            ...prev.bag,
            berries: {
              ...prev.bag.berries,
              [berryId]: (prev.bag.berries[berryId] || 0) + 1,
            },
          },
          quests: incrementQuestProgress(prev.quests, prev.totalDays, { forage_berry: 1 }),
        };
      });
    },
    [showToast]
  );

  const handleAutoPlayAction = useCallback((action: AutoPlayAction) => {
    setGameState((prev) => {
      const currentSeasonId = SEASON_IDS[prev.seasonIndex % 4];

      if (action.type === 'HARVEST') {
        const plot = prev.gardenPlots[action.plotIndex];
        if (!plot || !plot.readyToHarvest || !plot.berryId) return prev;
        const harvestYield = prev.guardPokemonUid && !prev.guardFainted ? 3 : 2;
        soundEngine.playHarvest();
        return {
          ...prev,
          homeInventory: {
            ...prev.homeInventory,
            [plot.berryId]: (prev.homeInventory[plot.berryId] || 0) + harvestYield,
          },
          gardenPlots: prev.gardenPlots.map((p) =>
            p.index === action.plotIndex
              ? { index: p.index, berryId: null, progress: 0, watered: false, readyToHarvest: false }
              : p
          ),
          quests: incrementQuestProgress(prev.quests, prev.totalDays, { farm_action: 1 }),
        };
      }

      if (action.type === 'WATER') {
        const plot = prev.gardenPlots[action.plotIndex];
        if (!plot || !plot.berryId || plot.watered || plot.readyToHarvest) return prev;
        soundEngine.playClick();
        return {
          ...prev,
          gardenPlots: prev.gardenPlots.map((p) =>
            p.index === action.plotIndex ? { ...p, watered: true } : p
          ),
          quests: incrementQuestProgress(prev.quests, prev.totalDays, { farm_action: 1 }),
        };
      }

      if (action.type === 'PLANT') {
        const plot = prev.gardenPlots[action.plotIndex];
        if (!plot || plot.berryId) return prev;
        const ownedSeedIds = Object.keys(prev.bag.seeds).filter(
          (id) => (prev.bag.seeds[id] || 0) > 0
        );
        if (ownedSeedIds.length === 0) return prev;

        // Prioritaskan bibit musiman sesuai musim aktif, lalu bibit lain
        const seasonalPick = ownedSeedIds.find(
          (id) => BERRY_MAP[id]?.preferredSeason === currentSeasonId
        );
        const chosenId = seasonalPick || ownedSeedIds[0];
        soundEngine.playClick();
        return {
          ...prev,
          gardenPlots: prev.gardenPlots.map((p) =>
            p.index === action.plotIndex
              ? { ...p, berryId: chosenId, progress: 0, watered: false, readyToHarvest: false }
              : p
          ),
          bag: {
            ...prev.bag,
            seeds: {
              ...prev.bag.seeds,
              [chosenId]: prev.bag.seeds[chosenId] - 1,
            },
          },
          quests: incrementQuestProgress(prev.quests, prev.totalDays, { farm_action: 1 }),
        };
      }

      if (action.type === 'BUY_SEEDS') {
        const emptyCount = prev.gardenPlots.filter((p) => !p.berryId).length;
        const currentSeeds = Object.values(prev.bag.seeds).reduce((s, v) => s + (v || 0), 0);
        const desiredTotal = Math.max(emptyCount, 12);
        let toBuy = Math.max(0, Math.min(GARDEN_PLOT_COUNT, desiredTotal - currentSeeds));
        if (toBuy <= 0) return prev;

        const seasonalBerries = BERRIES.filter((b) => b.preferredSeason === currentSeasonId);
        const fallbackBerries = BERRIES.filter((b) => b.preferredSeason !== currentSeasonId).sort(
          (a, b) => a.seedPrice - b.seedPrice
        );
        const candidates = [...seasonalBerries, ...fallbackBerries];

        let coins = prev.coins;
        const nextSeeds = { ...prev.bag.seeds };
        let bought = 0;

        while (toBuy > 0) {
          const affordable = candidates.find((b) => b.seedPrice <= coins);
          if (!affordable) break;
          coins -= affordable.seedPrice;
          nextSeeds[affordable.id] = (nextSeeds[affordable.id] || 0) + 1;
          bought += 1;
          toBuy -= 1;
        }

        if (bought <= 0) return prev;
        soundEngine.playClick();
        return {
          ...prev,
          coins,
          bag: {
            ...prev.bag,
            seeds: nextSeeds,
          },
        };
      }

      if (action.type === 'SELL_BERRIES') {
        let earned = 0;
        const nextHome: Record<string, number> = { ...prev.homeInventory };
        for (const [id, qty] of Object.entries(nextHome)) {
          if (!qty || qty <= 0) continue;
          const b = BERRY_MAP[id];
          if (!b) continue;
          earned += b.berrySellPrice * qty;
          nextHome[id] = 0;
        }

        const nextBagBerries: Record<string, number> = { ...prev.bag.berries };
        let healReserveLeft = 3;
        for (const [id, qty] of Object.entries(nextBagBerries)) {
          if (!qty || qty <= 0) continue;
          const b = BERRY_MAP[id];
          if (!b) continue;
          let sellQty = qty;
          if ((id === 'oran' || id === 'sitrus') && healReserveLeft > 0) {
            const keep = Math.min(qty, healReserveLeft);
            healReserveLeft -= keep;
            sellQty = qty - keep;
          }
          if (sellQty > 0) {
            earned += b.berrySellPrice * sellQty;
            nextBagBerries[id] = qty - sellQty;
          }
        }

        if (earned <= 0) return prev;
        soundEngine.playHarvest();
        return {
          ...prev,
          coins: prev.coins + earned,
          homeInventory: nextHome,
          bag: {
            ...prev.bag,
            berries: nextBagBerries,
          },
        };
      }

      return prev;
    });
  }, []);

  // Memulai Pertarungan -> Jika dalam Tim Co-op (2 pemain), kirim ke server untuk 2v2!
  const handleTriggerWildEncounter = useCallback((spawn: WildSpawnDef) => {
    setActiveModal(null);

    const activeParty = coopPartyRef.current;
    if (activeParty && activeParty.members.length === 2 && authUserRef.current) {
      const now = performance.now();
      if (now - coopEncounterPendingRef.current < 1600) return;
      coopEncounterPendingRef.current = now;

      const cur = gameStateRef.current;
      let activeUid = cur.activePokemonUid;
      const activeObj = cur.team.find((p) => p.uid === activeUid);
      if (!activeObj || activeObj.hp <= 0) {
        const alive = cur.team.find((p) => p.hp > 0);
        if (alive) activeUid = alive.uid;
      }

      setGameState((prev) => ({
        ...prev,
        autoPlay: false,
        speedMultiplier: 1,
        activePokemonUid: activeUid,
      }));

      pvpSocket.send({
        type: 'coop:start_encounter',
        areaId: cur.areaId,
        speciesId: spawn.speciesId,
        level: spawn.level,
        coopTeam: serializeTeamForCoop(cur.team),
        activeUid,
        balls: cur.bag.balls,
      });
      return;
    }

    setGameState((prev) => {
      const prevAutoPlay = prev.autoPlay;
      const prevSpeedMultiplier = prev.speedMultiplier;
      // Pastikan Pokémon aktif punya HP > 0
      let activeUid = prev.activePokemonUid;
      const activeObj = prev.team.find((p) => p.uid === activeUid);
      if (!activeObj || activeObj.hp <= 0) {
        const alive = prev.team.find((p) => p.hp > 0);
        if (alive) activeUid = alive.uid;
      }

      const sp = POKEMON_SPECIES[spawn.speciesId];
      const isUncatchable =
        Boolean(spawn.uncatchable) ||
        Boolean(sp?.uncatchable);
      const allowOverCap = spawn.level > MAX_POKEMON_LEVEL;
      const enemy = createPokemonInstance(
        spawn.speciesId,
        spawn.level,
        prev.areaId,
        prev.totalDays,
        allowOverCap
      );

      setBattle({
        spawnId: spawn.spawnId,
        enemy,
        phase: 'PLAYER_CHOICE',
        phaseStartedAt: performance.now(),
        phaseDurationMs: 0,
        prevAutoPlay,
        prevSpeedMultiplier,
        turnOwner: 'player',
        isUncatchable,
        improve: {
          megaActive: false,
          fusionActive: false,
          hyperActive: false,
        },
        pendingAction: null,
        logMessage: isUncatchable
          ? `${sp.name} Lv.${spawn.level} menghadang! (Tidak dapat ditangkap)`
          : `${sp.name} Lv.${spawn.level} menghadang!`,
        floatingDamage: null,
      });

      return {
        ...prev,
        autoPlay: false, // Nonaktifkan semua percepatan otomatis saat battle
        speedMultiplier: 1, // Paksa kecepatan normal 1.0x saat battle
        activePokemonUid: activeUid,
      };
    });
  }, []);

  // Aksi Kebun 16 Petak
  const handlePlantSeed = useCallback(
    (plotIndex: number, berryId: string) => {
      soundEngine.playClick();
      setGameState((prev) => {
        if ((prev.bag.seeds[berryId] || 0) <= 0) return prev;
        if (prev.gardenPlots[plotIndex]?.berryId) return prev;
        const nextPlots = prev.gardenPlots.map((p) =>
          p.index === plotIndex
            ? { ...p, berryId, progress: 0, watered: false, readyToHarvest: false }
            : p
        );
        return {
          ...prev,
          gardenPlots: nextPlots,
          bag: {
            ...prev.bag,
            seeds: { ...prev.bag.seeds, [berryId]: prev.bag.seeds[berryId] - 1 },
          },
          quests: incrementQuestProgress(prev.quests, prev.totalDays, { farm_action: 1 }),
        };
      });
      showToast(`Menanam bibit ${BERRY_MAP[berryId].name} di Petak #${plotIndex + 1}.`);
    },
    [showToast]
  );

  const handleWaterPlot = useCallback((plotIndex: number) => {
    soundEngine.playClick();
    setGameState((prev) => {
      const target = prev.gardenPlots[plotIndex];
      if (!target || !target.berryId || target.readyToHarvest || target.watered) return prev;
      return {
        ...prev,
        gardenPlots: prev.gardenPlots.map((p) =>
          p.index === plotIndex ? { ...p, watered: true } : p
        ),
        quests: incrementQuestProgress(prev.quests, prev.totalDays, { farm_action: 1 }),
      };
    });
  }, []);

  const handleHarvestPlot = useCallback(
    (plotIndex: number) => {
      setGameState((prev) => {
        const plot = prev.gardenPlots[plotIndex];
        if (!plot || !plot.readyToHarvest || !plot.berryId) return prev;
        const harvestYield = prev.guardPokemonUid && !prev.guardFainted ? 3 : 2;
        const berryName = BERRY_MAP[plot.berryId]?.name || 'Berry';
        soundEngine.playHarvest();
        showToast(
          harvestYield > 2
            ? `Panen ${harvestYield}× ${berryName} (+1 Bonus Penjaga) masuk ke Inventori Rumah!`
            : `Panen ${harvestYield}× ${berryName} masuk ke Inventori Rumah!`
        );
        return {
          ...prev,
          homeInventory: {
            ...prev.homeInventory,
            [plot.berryId]: (prev.homeInventory[plot.berryId] || 0) + harvestYield,
          },
          gardenPlots: prev.gardenPlots.map((p) =>
            p.index === plotIndex
              ? { index: p.index, berryId: null, progress: 0, watered: false, readyToHarvest: false }
              : p
          ),
          quests: incrementQuestProgress(prev.quests, prev.totalDays, { farm_action: 1 }),
        };
      });
    },
    [showToast]
  );

  const handleWaterAllPlots = useCallback(() => {
    soundEngine.playClick();
    setGameState((prev) => {
      let wateredCount = 0;
      const nextPlots = prev.gardenPlots.map((p) => {
        if (p.berryId && !p.readyToHarvest && !p.watered) {
          wateredCount += 1;
          return { ...p, watered: true };
        }
        return p;
      });
      if (wateredCount === 0) return prev;
      return {
        ...prev,
        gardenPlots: nextPlots,
        quests: incrementQuestProgress(prev.quests, prev.totalDays, { farm_action: wateredCount }),
      };
    });
    showToast('Semua petak aktif telah disiram.');
  }, [showToast]);

  const handleHarvestAllPlots = useCallback(() => {
    setGameState((prev) => {
      let count = 0;
      const harvestYield = prev.guardPokemonUid && !prev.guardFainted ? 3 : 2;
      const nextHome = { ...prev.homeInventory };
      const nextPlots = prev.gardenPlots.map((p) => {
        if (p.readyToHarvest && p.berryId) {
          nextHome[p.berryId] = (nextHome[p.berryId] || 0) + harvestYield;
          count += 1;
          return { index: p.index, berryId: null, progress: 0, watered: false, readyToHarvest: false };
        }
        return p;
      });
      if (count > 0) {
        soundEngine.playHarvest();
        showToast(
          harvestYield > 2
            ? `Memanen ${count} petak (${harvestYield}× hasil, +1 Bonus Penjaga) ke Inventori Rumah!`
            : `Memanen ${count} petak (${harvestYield}× hasil) ke Inventori Rumah!`
        );
      }
      return {
        ...prev,
        homeInventory: nextHome,
        gardenPlots: nextPlots,
        quests:
          count > 0
            ? incrementQuestProgress(prev.quests, prev.totalDays, { farm_action: count })
            : prev.quests,
      };
    });
  }, [showToast]);

  // Aksi Lahan Sewa Pertanian 5x8 di Area 00
  const handleRentLand = useCallback(
    (_days: number, _cost: number) => {
      soundEngine.playClick();
      setGameState((prev) => {
        const bounds = selectedArea2EFarm ?? prev.area2eFarmBounds;
        if (!bounds || bounds.cols * bounds.rows < 25) {
          showToast('Pilih lahan minimal 5×5 petak di Area 2E terlebih dahulu.');
          return prev;
        }
        const isSameField = prev.area2eFarmBounds &&
          prev.area2eFarmBounds.x === bounds.x &&
          prev.area2eFarmBounds.y === bounds.y &&
          prev.area2eFarmBounds.cols === bounds.cols &&
          prev.area2eFarmBounds.rows === bounds.rows;
        const isActive = prev.rentedGardenExpiryDay > prev.totalDays;
        if (isActive && !isSameField) {
          showToast('Selesaikan masa sewa lahan saat ini sebelum memilih petak lain.');
          return prev;
        }
        if (!isSameField && prev.rentedGardenPlots.some((plot) => plot.berryId)) {
          showToast('Panen atau kelola tanaman di lahan lama sebelum menyewa petak baru.');
          return prev;
        }
        const actualCost = RENTED_FARM_BASE_PRICE + Math.max(0, bounds.cols * bounds.rows - RENTED_FARM_BASE_CELLS) * RENTED_FARM_EXTRA_CELL_PRICE;
        if (prev.coins < actualCost) {
          showToast(`Koin tidak cukup! Biaya sewa ${actualCost.toLocaleString('id-ID')}G.`);
          return prev;
        }
        const currentExpiry = isActive ? prev.rentedGardenExpiryDay : prev.totalDays;
        const nextExpiry = currentExpiry + RENTED_FARM_SEASON_DAYS;
        const plots = isSameField
          ? prev.rentedGardenPlots
          : Array.from({ length: bounds.cols * bounds.rows }, (_, index) => ({
              index,
              berryId: null,
              progress: 0,
              watered: false,
              readyToHarvest: false,
            }));
        showToast(`Lahan ${bounds.cols}×${bounds.rows} disewa 1 musim · ${actualCost.toLocaleString('id-ID')}G.`);
        return {
          ...prev,
          coins: prev.coins - actualCost,
          rentedGardenExpiryDay: nextExpiry,
          rentedGardenPlots: plots,
          area2eFarmBounds: bounds,
        };
      });
    },
    [selectedArea2EFarm, showToast]
  );

  const handlePlantRentedSeed = useCallback(
    (plotIndex: number, berryId: string) => {
      soundEngine.playClick();
      setGameState((prev) => {
        if (prev.rentedGardenExpiryDay <= prev.totalDays) {
          showToast('Masa sewa lahan sudah habis. Perpanjang sewa terlebih dahulu!');
          return prev;
        }
        const berry = BERRY_MAP[berryId];
        if (!berry || (prev.bag.seeds[berryId] || 0) <= 0) {
          showToast('Stok bibit di Tas tidak mencukupi!');
          return prev;
        }
        const targetPlot = prev.rentedGardenPlots[plotIndex];
        if (!targetPlot || targetPlot.berryId) return prev;
        const nextPlots = prev.rentedGardenPlots.map((p) =>
          p.index === plotIndex
            ? { ...p, berryId, progress: 0, watered: false, readyToHarvest: false }
            : p
        );
        showToast(`Menanam bibit ${berry.name} di Petak Sewa #${plotIndex + 1}.`);
        return {
          ...prev,
          rentedGardenPlots: nextPlots,
          bag: {
            ...prev.bag,
            seeds: { ...prev.bag.seeds, [berryId]: prev.bag.seeds[berryId] - 1 },
          },
          quests: incrementQuestProgress(prev.quests, prev.totalDays, { farm_action: 1 }),
        };
      });
    },
    [showToast]
  );

  const handleWaterRentedPlot = useCallback(
    (plotIndex: number) => {
      soundEngine.playClick();
      setGameState((prev) => {
        if (prev.rentedGardenExpiryDay <= prev.totalDays) {
          showToast('Masa sewa lahan sudah habis. Perpanjang sewa untuk merawat tanaman!');
          return prev;
        }
        const targetPlot = prev.rentedGardenPlots[plotIndex];
        if (!targetPlot || !targetPlot.berryId || targetPlot.readyToHarvest || targetPlot.watered) {
          return prev;
        }
        return {
          ...prev,
          rentedGardenPlots: prev.rentedGardenPlots.map((p) =>
            p.index === plotIndex ? { ...p, watered: true } : p
          ),
          quests: incrementQuestProgress(prev.quests, prev.totalDays, { farm_action: 1 }),
        };
      });
    },
    [showToast]
  );

  const handleHarvestRentedPlot = useCallback(
    (plotIndex: number) => {
      setGameState((prev) => {
        const plot = prev.rentedGardenPlots[plotIndex];
        if (!plot || !plot.readyToHarvest || !plot.berryId) return prev;
        const berryName = BERRY_MAP[plot.berryId]?.name || 'Berry';
        soundEngine.playHarvest();
        showToast(`Panen 2× ${berryName} dari Petak Sewa masuk ke Inventori Rumah!`);
        return {
          ...prev,
          homeInventory: {
            ...prev.homeInventory,
            [plot.berryId]: (prev.homeInventory[plot.berryId] || 0) + 2,
          },
          rentedGardenPlots: prev.rentedGardenPlots.map((p) =>
            p.index === plotIndex
              ? { index: p.index, berryId: null, progress: 0, watered: false, readyToHarvest: false }
              : p
          ),
          quests: incrementQuestProgress(prev.quests, prev.totalDays, { farm_action: 1 }),
        };
      });
    },
    [showToast]
  );

  const handleWaterAllRentedPlots = useCallback(() => {
    soundEngine.playClick();
    setGameState((prev) => {
      if (prev.rentedGardenExpiryDay <= prev.totalDays) {
        showToast('Masa sewa lahan sudah habis. Perpanjang sewa terlebih dahulu!');
        return prev;
      }
      let wateredCount = 0;
      const nextPlots = prev.rentedGardenPlots.map((p) => {
        if (p.berryId && !p.readyToHarvest && !p.watered) {
          wateredCount += 1;
          return { ...p, watered: true };
        }
        return p;
      });
      if (wateredCount === 0) {
        showToast('Tidak ada petak sewa aktif yang perlu disiram.');
        return prev;
      }
      showToast(`Menyiram ${wateredCount} petak sewa aktif.`);
      return {
        ...prev,
        rentedGardenPlots: nextPlots,
        quests: incrementQuestProgress(prev.quests, prev.totalDays, { farm_action: wateredCount }),
      };
    });
  }, [showToast]);

  const handleHarvestAllRentedPlots = useCallback(() => {
    setGameState((prev) => {
      let count = 0;
      const nextHome = { ...prev.homeInventory };
      const nextPlots = prev.rentedGardenPlots.map((p) => {
        if (p.readyToHarvest && p.berryId) {
          nextHome[p.berryId] = (nextHome[p.berryId] || 0) + 2;
          count += 1;
          return { index: p.index, berryId: null, progress: 0, watered: false, readyToHarvest: false };
        }
        return p;
      });
      if (count > 0) {
        soundEngine.playHarvest();
        showToast(`Memanen ${count} petak sewa (2× hasil) ke Inventori Rumah!`);
      } else {
        showToast('Belum ada tanaman siap panen di Lahan Sewa.');
      }
      return {
        ...prev,
        homeInventory: nextHome,
        rentedGardenPlots: nextPlots,
        quests:
          count > 0
            ? incrementQuestProgress(prev.quests, prev.totalDays, { farm_action: count })
            : prev.quests,
      };
    });
  }, [showToast]);

  // Aksi Rumah Player
  const handleHealAndSleep = useCallback(
    (skipToMorning: boolean) => {
      soundEngine.playHeal();
      setGameState((prev) => {
        const healedTeam = prev.team.map((p) => ({ ...p, hp: p.maxHp }));
        const healedStorage = prev.guardPokemonUid
          ? prev.storage.map((p) =>
              p.uid === prev.guardPokemonUid ? { ...p, hp: p.maxHp } : p
            )
          : prev.storage;
        let nextState: GameStateData = {
          ...prev,
          team: healedTeam,
          storage: healedStorage,
          guardFainted: false,
        };
        if (skipToMorning) {
          // Hitung menit sampai jam 07:00 hari berikutnya
          const minsUntilMorning =
            prev.minuteOfDay < 420 ? 420 - prev.minuteOfDay : 1440 - prev.minuteOfDay + 420;
          nextState = advanceWorldMinutes(nextState, minsUntilMorning);
        }
        return nextState;
      });
      showToast(
        skipToMorning
          ? 'Tidur nyenyak hingga pagi 07:00! Tim & Penjaga Rumah pulih penuh, kebun bertumbuh.'
          : 'HP seluruh tim Pokémon & Penjaga Rumah pulih sepenuhnya!'
      );
    },
    [advanceWorldMinutes, showToast]
  );

  const handleMoveHomeItemToBag = useCallback((berryId: string, amount: number) => {
    soundEngine.playClick();
    setGameState((prev) => {
      const avail = prev.homeInventory[berryId] || 0;
      const take = Math.min(avail, amount);
      if (take <= 0) return prev;
      return {
        ...prev,
        homeInventory: { ...prev.homeInventory, [berryId]: avail - take },
        bag: {
          ...prev.bag,
          berries: { ...prev.bag.berries, [berryId]: (prev.bag.berries[berryId] || 0) + take },
        },
      };
    });
  }, []);

  const handleSetWorkerPokemon = useCallback(
    (uid: string | null) => {
      soundEngine.playClick();
      if (!uid) {
        setGameState((prev) => ({ ...prev, workerPokemonUid: null }));
        showToast('Pekerja Kebun diistirahatkan dan siap kembali masuk ke tim.');
        return;
      }

      setGameState((prev) => {
        if (prev.guardPokemonUid === uid) {
          showToast('Pokémon ini sedang menjaga rumah. Istirahatkan dulu untuk pindah tugas.');
          return prev;
        }
        const inTeam = prev.team.some((p) => p.uid === uid);
        const hasIdleReplacement = prev.storage.some(
          (p) => p.uid !== uid && p.uid !== prev.guardPokemonUid
        );
        if (inTeam && prev.team.length <= 1 && !hasIdleReplacement) {
          showToast('Minimal 1 Pokémon harus tersisa di tim untuk berpetualang!');
          return prev;
        }
        const updated = enforceDutyTeamExclusion({ ...prev, workerPokemonUid: uid });
        if (updated.workerPokemonUid !== uid) {
          showToast('Minimal 1 Pokémon harus tersisa di tim untuk berpetualang!');
          return prev;
        }
        showToast(
          'Pekerja Kebun ditugaskan! Pokémon otomatis keluar dari tim tas & tidak ikut berpetualang.'
        );
        return updated;
      });
    },
    [showToast]
  );

  const handleSetGuardPokemon = useCallback(
    (uid: string | null) => {
      soundEngine.playClick();
      if (!uid) {
        setGameState((prev) => ({ ...prev, guardPokemonUid: null, guardFainted: false }));
        showToast('Penjaga Rumah diistirahatkan dan siap kembali masuk ke tim.');
        return;
      }

      setGameState((prev) => {
        if (prev.workerPokemonUid === uid) {
          showToast('Pokémon ini sedang menjadi Pekerja Kebun. Istirahatkan dulu untuk pindah tugas.');
          return prev;
        }
        const target =
          prev.team.find((p) => p.uid === uid) || prev.storage.find((p) => p.uid === uid);
        if (!target) return prev;
        const inTeam = prev.team.some((p) => p.uid === uid);
        const hasIdleReplacement = prev.storage.some(
          (p) => p.uid !== uid && p.uid !== prev.workerPokemonUid
        );
        if (inTeam && prev.team.length <= 1 && !hasIdleReplacement) {
          showToast('Minimal 1 Pokémon harus tersisa di tim untuk berpetualang!');
          return prev;
        }
        const updated = enforceDutyTeamExclusion({
          ...prev,
          guardPokemonUid: uid,
          guardFainted: target.hp <= 0,
        });
        if (updated.guardPokemonUid !== uid) {
          showToast('Minimal 1 Pokémon harus tersisa di tim untuk berpetualang!');
          return prev;
        }
        showToast(
          target.hp <= 0
            ? 'Penjaga Rumah ditugaskan (HP masih 0 — pulihkan di Rumah agar aktif menjaga!).'
            : 'Penjaga Rumah ditugaskan! Melindungi dari penjarah & memberi +1 bonus panen.'
        );
        return updated;
      });
    },
    [showToast]
  );

  const handleHealGuardPokemon = useCallback(() => {
    soundEngine.playHeal();
    setGameState((prev) => {
      if (!prev.guardPokemonUid) return prev;
      return {
        ...prev,
        guardFainted: false,
        storage: prev.storage.map((p) =>
          p.uid === prev.guardPokemonUid ? { ...p, hp: p.maxHp } : p
        ),
      };
    });
    showToast('HP Penjaga Rumah pulih penuh dan kembali berjaga!');
  }, [showToast]);

  const handleVisitEstate = useCallback((ownerUid: string) => {
    soundEngine.playClick();
    setActiveModal({ type: 'VISIT_ESTATE', ownerUid });
  }, []);

  const handleFightEstateGuard = useCallback(
    (estate: Area0Estate) => {
      if (!authUserRef.current) {
        showToast('Masuk dengan Akun Google terlebih dahulu untuk menantang penjaga rumah.');
        return;
      }
      if (!estate.guardPokemon || estate.guardFainted) {
        showToast('Penjaga rumah sudah pingsan! Silakan langsung jarah hasil pertaniannya.');
        return;
      }
      const cur = gameStateRef.current;
      const alive =
        cur.team.find((p) => p.uid === cur.activePokemonUid && p.hp > 0) ||
        cur.team.find((p) => p.hp > 0);
      if (!alive) {
        showToast('Semua Pokémon di timmu pingsan! Pulihkan di Rumah atau Poké Center dulu.');
        return;
      }

      const guardSnap = estate.guardPokemon;
      const guardHp = estate.guardHp > 0 ? estate.guardHp : guardSnap.maxHp;
      const enemy = createGuardBattleInstance(guardSnap, guardHp);
      const guardName = resolveAppSpeciesName(guardSnap.speciesId);

      setActiveModal(null);
      setGameState((prev) => ({
        ...prev,
        autoPlay: false,
        speedMultiplier: 1,
        activePokemonUid: alive.uid,
      }));
      setBattle({
        spawnId: `raid_guard_${estate.ownerUid}`,
        enemy,
        phase: 'PLAYER_CHOICE',
        phaseStartedAt: performance.now(),
        phaseDurationMs: 0,
        prevAutoPlay: cur.autoPlay,
        prevSpeedMultiplier: cur.speedMultiplier,
        turnOwner: 'player',
        isUncatchable: true,
        raidTarget: {
          ownerUid: estate.ownerUid,
          ownerName: estate.ownerName,
          guardMaxHp: guardSnap.maxHp,
          guardSpeciesId: guardSnap.speciesId,
          guardLevel: guardSnap.level,
        },
        improve: {
          megaActive: false,
          fusionActive: false,
          hyperActive: false,
        },
        pendingAction: null,
        logMessage: `Penjaga Rumah ${estate.ownerName}: ${guardName} Lv.${guardSnap.level} menghadang! Kalahkan hingga pingsan untuk menjarah.`,
        floatingDamage: null,
      });
    },
    [showToast]
  );

  const handleLootEstate = useCallback(
    async (estate: Area0Estate, mode: 'GARDEN' | 'INVENTORY' | 'ALL') => {
      if (!authUserRef.current) {
        showToast('Masuk dengan Akun Google terlebih dahulu untuk menjarah.');
        return;
      }
      const cur = gameStateRef.current;
      const raiderName =
        cur.playerName.trim() ||
        trainerProfileRef.current?.displayName ||
        authUserRef.current.displayName ||
        'Penjarah';
      const res = await lootEstateFarming(estate.ownerUid, raiderName, mode);
      const entries = Object.entries(res.lootedBerries).filter(([, qty]) => qty > 0);
      const totalBerries = entries.reduce((sum, [, qty]) => sum + qty, 0);
      if (totalBerries <= 0) {
        showToast('Tidak ada hasil panen yang siap dijarah.');
        return;
      }

      soundEngine.playHarvest();
      setGameState((prev) => {
        const nextBerries = { ...prev.bag.berries };
        for (const [bId, qty] of entries) {
          nextBerries[bId] = (nextBerries[bId] || 0) + qty;
        }
        return {
          ...prev,
          bag: {
            ...prev.bag,
            berries: nextBerries,
          },
        };
      });
      showToast(`Berhasil menjarah ${totalBerries}× Berry dari ${estate.ownerName}!`);
    },
    [showToast]
  );



  const handleCompleteSimulatedAd = useCallback(() => {
    soundEngine.playHarvest();
    setGameState((prev) => ({
      ...prev,
      coins: prev.coins + AD_REWARD_COINS,
      lastAdWatchedTimestamp: Date.now(),
    }));
    showToast(`Iklan selesai! +${AD_REWARD_COINS.toLocaleString('id-ID')} Koin diterima.`);
  }, [showToast]);

  // Aksi Poke Market & Poke Center & Mart & Training Center
  const handleBuySeed = useCallback((berryId: string, qty: number) => {
    const b = BERRY_MAP[berryId];
    if (!b) return;
    soundEngine.playClick();
    setGameState((prev) => {
      const cost = b.seedPrice * qty;
      if (prev.coins < cost) return prev;
      return {
        ...prev,
        coins: prev.coins - cost,
        bag: {
          ...prev.bag,
          seeds: { ...prev.bag.seeds, [berryId]: (prev.bag.seeds[berryId] || 0) + qty },
        },
      };
    });
  }, []);

  const handleSellSeed = useCallback((berryId: string, qty: number) => {
    const b = BERRY_MAP[berryId];
    if (!b) return;
    soundEngine.playClick();
    setGameState((prev) => {
      const owned = prev.bag.seeds[berryId] || 0;
      const sellQty = Math.min(owned, qty);
      if (sellQty <= 0) return prev;
      return {
        ...prev,
        coins: prev.coins + Math.max(1, Math.floor(b.seedPrice * 0.5)) * sellQty,
        bag: {
          ...prev.bag,
          seeds: { ...prev.bag.seeds, [berryId]: owned - sellQty },
        },
      };
    });
  }, []);

  const handleHealTeamFree = useCallback(() => {
    soundEngine.playHeal();
    setGameState((prev) => ({
      ...prev,
      team: prev.team.map((p) => ({ ...p, hp: p.maxHp })),
    }));
    showToast('HP seluruh tim Pokémon dipulihkan secara gratis!');
  }, [showToast]);

  const handleBuyBall = useCallback((ballId: BallId, qty: number) => {
    const ball = POKE_BALLS[ballId];
    soundEngine.playClick();
    setGameState((prev) => {
      const cost = ball.buyPrice * qty;
      if (prev.coins < cost) return prev;
      return {
        ...prev,
        coins: prev.coins - cost,
        bag: {
          ...prev.bag,
          balls: { ...prev.bag.balls, [ballId]: (prev.bag.balls[ballId] || 0) + qty },
        },
      };
    });
  }, []);

  const handleSellBall = useCallback((ballId: BallId, qty: number) => {
    const ball = POKE_BALLS[ballId];
    soundEngine.playClick();
    setGameState((prev) => {
      const owned = prev.bag.balls[ballId] || 0;
      const sellQty = Math.min(owned, qty);
      if (sellQty <= 0) return prev;
      return {
        ...prev,
        coins: prev.coins + ball.sellPrice * sellQty,
        bag: {
          ...prev.bag,
          balls: { ...prev.bag.balls, [ballId]: owned - sellQty },
        },
      };
    });
  }, []);

  const handleBuyBerry = useCallback((berryId: string, qty: number) => {
    const b = BERRY_MAP[berryId];
    if (!b || b.berryBuyPrice <= 0) return;
    soundEngine.playClick();
    setGameState((prev) => {
      const cost = b.berryBuyPrice * qty;
      if (prev.coins < cost) return prev;
      return {
        ...prev,
        coins: prev.coins - cost,
        bag: {
          ...prev.bag,
          berries: { ...prev.bag.berries, [berryId]: (prev.bag.berries[berryId] || 0) + qty },
        },
      };
    });
  }, []);

  const handleSellBerry = useCallback((berryId: string, qty: number) => {
    const b = BERRY_MAP[berryId];
    if (!b) return;
    soundEngine.playClick();
    setGameState((prev) => {
      const owned = prev.bag.berries[berryId] || 0;
      const sellQty = Math.min(owned, qty);
      if (sellQty <= 0) return prev;
      return {
        ...prev,
        coins: prev.coins + b.berrySellPrice * sellQty,
        bag: {
          ...prev.bag,
          berries: { ...prev.bag.berries, [berryId]: owned - sellQty },
        },
      };
    });
  }, []);

  const handleBuyImproveCard = useCallback(
    (cardId: ImproveCardId, qty: number) => {
      const card = IMPROVE_CARDS[cardId];
      const buyQty = Math.max(1, Math.floor(qty));
      if (!card) return;
      const cost = card.buyPrice * buyQty;
      if (gameStateRef.current.coins < cost) {
        showToast(`Koin tidak cukup untuk membeli ${card.name} (${cost.toLocaleString('id-ID')} Koin).`);
        return;
      }
      soundEngine.playClick();
      const addedUses = card.usesPerCard * buyQty;
      setGameState((prev) => {
        if (prev.coins < cost) return prev;
        return {
          ...prev,
          coins: prev.coins - cost,
          bag: {
            ...prev.bag,
            cards: {
              fusion_card: prev.bag.cards?.fusion_card || 0,
              mega_card: prev.bag.cards?.mega_card || 0,
              hyper_card: prev.bag.cards?.hyper_card || 0,
              [cardId]: (prev.bag.cards?.[cardId] || 0) + addedUses,
            },
          },
        };
      });
      showToast(`Membeli ${buyQty}× ${card.name} (+${addedUses}× pakai).`);
    },
    [showToast]
  );

  const handleTrainPokemonExp = useCallback(
    (uid: string, expGain: number, costCoins: number) => {
      setGameState((prev) => {
        if (prev.coins < costCoins) return prev;
        const targetPoke = prev.team.find((p) => p.uid === uid);
        const targetMaxLv =
          targetPoke && FUSION_FORMS[targetPoke.speciesId as FusionFormId]
            ? MAX_MEGA_FUSION_LEVEL
            : MAX_POKEMON_LEVEL;
        if (!targetPoke || targetPoke.level >= targetMaxLv) {
          showToast(`Pokémon sudah mencapai level maksimal (Lv.${targetMaxLv}).`);
          return prev;
        }
        let leveled = false;
        let newLv = 10;
        let pokeName = '';
        const nextTeam = prev.team.map((p) => {
          if (p.uid !== uid) return p;
          const res = grantPokemonExp(p, expGain);
          leveled = res.leveledUp;
          newLv = res.updated.level;
          pokeName =
            POKEMON_SPECIES[p.speciesId]?.name ??
            FUSION_FORMS[p.speciesId as FusionFormId]?.name ??
            'Pokémon';
          return res.updated;
        });

        if (leveled) {
          soundEngine.playLevelUp();
          showToast(`${pokeName} naik ke Level ${newLv}!`);
        } else {
          soundEngine.playClick();
          showToast(`${pokeName} memperoleh +${expGain} EXP.`);
        }

        return {
          ...prev,
          coins: prev.coins - costCoins,
          team: nextTeam,
          quests: incrementQuestProgress(prev.quests, prev.totalDays, { train_exp: 1 }),
        };
      });
    },
    [showToast]
  );

  const handleClaimQuest = useCallback(
    (questId: string) => {
      setGameState((prev) => {
        const result = claimQuestReward(prev, questId);
        if (!result) return prev;
        soundEngine.playHarvest();
        showToast(
          `Hadiah "${result.quest.title}" diklaim! +${result.quest.reward.coins.toLocaleString('id-ID')} Koin`
        );
        return result.nextState;
      });
    },
    [showToast]
  );

  // Tim, Tas, & Simpanan
  const handleSetActivePokemon = useCallback((uid: string) => {
    soundEngine.playClick();
    setGameState((prev) => ({ ...prev, activePokemonUid: uid }));
  }, []);

  const handleSwapTeamStorage = useCallback(
    (fromTeamUid: string | null, fromStorageUid: string | null) => {
      soundEngine.playClick();
      setGameState((prev) => {
        if (fromTeamUid && prev.team.length > 1) {
          const target = prev.team.find((p) => p.uid === fromTeamUid);
          if (!target) return prev;
          const nextTeam = prev.team.filter((p) => p.uid !== fromTeamUid);
          const nextActive =
            prev.activePokemonUid === fromTeamUid ? nextTeam[0].uid : prev.activePokemonUid;
          return {
            ...prev,
            activePokemonUid: nextActive,
            team: nextTeam,
            storage: [...prev.storage, target],
          };
        }
        if (fromStorageUid && prev.team.length < 6) {
          if (fromStorageUid === prev.workerPokemonUid || fromStorageUid === prev.guardPokemonUid) {
            showToast(
              'Pokémon yang sedang bertugas tidak bisa masuk ke tim tas! Istirahatkan tugasnya di Rumah dahulu.'
            );
            return prev;
          }
          const target = prev.storage.find((p) => p.uid === fromStorageUid);
          if (!target) return prev;
          return {
            ...prev,
            team: [...prev.team, target],
            storage: prev.storage.filter((p) => p.uid !== fromStorageUid),
          };
        }
        return prev;
      });
    },
    [showToast]
  );

  const handleUseBerryOnPokemon = useCallback(
    (berryId: string, pokemonUid: string) => {
      const berry = BERRY_MAP[berryId];
      if (!berry || berry.healAmount <= 0) return;
      soundEngine.playHeal();
      setGameState((prev) => {
        if ((prev.bag.berries[berryId] || 0) <= 0) return prev;
        return {
          ...prev,
          bag: {
            ...prev.bag,
            berries: { ...prev.bag.berries, [berryId]: prev.bag.berries[berryId] - 1 },
          },
          team: prev.team.map((p) =>
            p.uid === pokemonUid ? { ...p, hp: Math.min(p.maxHp, p.hp + berry.healAmount) } : p
          ),
        };
      });
      showToast(`Memakai ${berry.name} (+${berry.healAmount} HP).`);
    },
    [showToast]
  );

  const handleSaveToSlot = useCallback(
    (slotIndex: number) => {
      soundEngine.playClick();
      const saved = saveGameToSlot(slotIndex, gameState);
      setGameState(saved);
      setSlotSummaries(getAllSlotSummaries());
      showToast(`Permainan disimpan ke Slot ${slotIndex}!`);
    },
    [gameState, showToast]
  );

  const handleDownloadJson = useCallback(() => {
    soundEngine.playClick();
    exportSaveAsJsonFile(gameState);
    showToast(`Mengunduh berkas ${gameState.playerName}.json`);
  }, [gameState, showToast]);

  // Handler Battle
  const handleApplyPlayerDamage = useCallback((newHp: number) => {
    setGameState((prev) => ({
      ...prev,
      team: prev.team.map((p) =>
        p.uid === prev.activePokemonUid ? { ...p, hp: newHp } : p
      ),
    }));
  }, []);

  const handleConsumeBall = useCallback((ballId: BallId) => {
    setGameState((prev) => ({
      ...prev,
      bag: {
        ...prev.bag,
        balls: { ...prev.bag.balls, [ballId]: Math.max(0, (prev.bag.balls[ballId] || 0) - 1) },
      },
    }));
  }, []);

  const handleUseBerryInBattle = useCallback(
    (berryId: string): number => {
      const berry = BERRY_MAP[berryId];
      const active =
        gameState.team.find((p) => p.uid === gameState.activePokemonUid) || gameState.team[0];
      if (!berry || berry.healAmount <= 0) return active.hp;
      const newHp = Math.min(active.maxHp, active.hp + berry.healAmount);
      soundEngine.playHeal();
      setGameState((prev) => ({
        ...prev,
        bag: {
          ...prev.bag,
          berries: {
            ...prev.bag.berries,
            [berryId]: Math.max(0, (prev.bag.berries[berryId] || 0) - 1),
          },
        },
        team: prev.team.map((p) => (p.uid === active.uid ? { ...p, hp: newHp } : p)),
      }));
      return newHp;
    },
    [gameState.activePokemonUid, gameState.team]
  );

  const handleConsumeBerryOnly = useCallback((berryId: string) => {
    soundEngine.playHeal();
    setGameState((prev) => ({
      ...prev,
      bag: {
        ...prev.bag,
        berries: {
          ...prev.bag.berries,
          [berryId]: Math.max(0, (prev.bag.berries[berryId] || 0) - 1),
        },
      },
    }));
  }, []);

  const handleConsumeImproveCard = useCallback((cardId: ImproveCardId) => {
    setGameState((prev) => ({
      ...prev,
      bag: {
        ...prev.bag,
        cards: {
          fusion_card: prev.bag.cards?.fusion_card || 0,
          mega_card: prev.bag.cards?.mega_card || 0,
          hyper_card: prev.bag.cards?.hyper_card || 0,
          [cardId]: Math.max(0, (prev.bag.cards?.[cardId] || 0) - 1),
        },
      },
      quests: incrementQuestProgress(prev.quests, prev.totalDays, { use_improve: 1 }),
    }));
  }, []);

  const handleFinishBattle = useCallback(
    (result: {
      outcome: 'WIN' | 'LOSE' | 'CAUGHT' | 'FLED';
      expGained: number;
      coinsGained: number;
      caughtEnemy?: ActiveBattleState['enemy'];
    }) => {
      const restoreAuto = battle?.prevAutoPlay ?? false;
      const restoreSpeed = battle?.prevSpeedMultiplier ?? 1;
      const raidTarget = battle?.raidTarget;
      const remainingEnemyHp = battle?.enemy.hp ?? 0;
      setBattle(null);

      if (raidTarget) {
        if (result.outcome === 'WIN') {
          void damageEstateGuard(raidTarget.ownerUid, 0, true).catch(() => {});
          setActiveModal({ type: 'VISIT_ESTATE', ownerUid: raidTarget.ownerUid });
        } else if (remainingEnemyHp < raidTarget.guardMaxHp) {
          void damageEstateGuard(
            raidTarget.ownerUid,
            remainingEnemyHp,
            remainingEnemyHp <= 0
          ).catch(() => {});
        }
      }

      setGameState((prev) => {
        if (result.outcome === 'LOSE') {
          showToast('Tim kelelahan. Kembali ke Rumah Player di Area 00 untuk pemulihan.');
          return {
            ...prev,
            autoPlay: restoreAuto,
            speedMultiplier: restoreSpeed,
            areaId: 'area_0',
            playerX: BUILDINGS.rumah_player.doorX,
            playerY: BUILDINGS.rumah_player.doorY + 44,
            team: prev.team.map((p) => ({ ...p, hp: p.maxHp })),
          };
        }

        if (result.outcome === 'FLED') {
          return { ...prev, autoPlay: restoreAuto, speedMultiplier: restoreSpeed };
        }

        let leveledUp = false;
        let levelMsg = '';
        const nextTeam = prev.team.map((p) => {
          if (p.uid !== prev.activePokemonUid) return p;
          const granted = grantPokemonExp(p, result.expGained);
          if (granted.leveledUp) {
            leveledUp = true;
            levelMsg = `${resolveAppSpeciesName(p.speciesId)} naik ke Lv.${granted.updated.level}!`;
          }
          return granted.updated;
        });

        if (leveledUp) {
          soundEngine.playLevelUp();
        }

        let finalTeam = nextTeam;
        let finalStorage = prev.storage;
        let caughtIds = prev.caughtSpeciesIds;

        if (result.outcome === 'CAUGHT' && result.caughtEnemy) {
          const caught = createPokemonInstance(
            result.caughtEnemy.speciesId,
            MIN_POKEMON_LEVEL,
            result.caughtEnemy.caughtArea,
            prev.totalDays
          );
          if (!caughtIds.includes(caught.speciesId)) {
            caughtIds = [...caughtIds, caught.speciesId];
          }
          if (finalTeam.length < 6) {
            finalTeam = [...finalTeam, caught];
          } else {
            finalStorage = [...finalStorage, caught];
          }
        }

        if (raidTarget && result.outcome === 'WIN') {
          showToast(
            `Penjaga Rumah ${raidTarget.ownerName} pingsan! Lahan dan inventori terbuka untuk dijarah.`
          );
        } else if (levelMsg) {
          showToast(levelMsg);
        } else if (result.outcome === 'CAUGHT' && result.caughtEnemy) {
          const spName = resolveAppSpeciesName(result.caughtEnemy.speciesId);
          showToast(
            finalTeam.length <= 6 && prev.team.length < 6
              ? `${spName} (Lv.10) bergabung ke Tim!`
              : `${spName} (Lv.10) disimpan ke Kotak Penyimpanan!`
          );
        }

        return {
          ...prev,
          autoPlay: restoreAuto,
          speedMultiplier: restoreSpeed,
          coins: prev.coins + result.coinsGained,
          team: finalTeam,
          storage: finalStorage,
          caughtSpeciesIds: caughtIds,
          quests: incrementQuestProgress(prev.quests, prev.totalDays, {
            battle_win: 1,
            ...(result.outcome === 'CAUGHT' ? { catch_pokemon: 1 } : {}),
          }),
        };
      });
    },
    [battle?.enemy.hp, battle?.prevAutoPlay, battle?.prevSpeedMultiplier, battle?.raidTarget, showToast]
  );

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#2B2118] select-none">
      {/* Kanvas 60fps Terisolasi */}
      <WorldCanvas
        mode={
          screen === 'LAYOUT_SETUP'
            ? 'LAYOUT'
            : screen === 'PLAYING'
            ? battle || pvpBattle || coopBattle
              ? 'PAUSED'
              : 'EXPLORING'
            : screen === 'ENCYCLOPEDIA' || screen === 'TOURNAMENT'
            ? 'PAUSED'
            : 'TITLE'
        }
        gameState={
          screen === 'LAYOUT_SETUP'
            ? {
                ...gameState,
                areaId: 'area_0',
                playerX: BUILDINGS.rumah_player.doorX,
                playerY: BUILDINGS.rumah_player.doorY + 44,
              }
            : gameState
        }
        zoomLevel={zoomLevel}
        layoutEditing={
          screen === 'LAYOUT_SETUP' &&
          !area0LayoutLoading &&
          !area0LayoutSaving
        }
        area0Layout={draftArea0Layout}
        onArea0LayoutPreview={handleArea0LayoutPreview}
        onArea0LayoutDrop={(layout) => void handleSaveArea0Layout(layout)}
        onArea0LayoutBlocked={setArea0LayoutBlocked}
        onSyncPlayerPos={handleSyncPlayerPos}
        onAdvanceTime={handleAdvanceTime}
        onEnterPortal={handleEnterPortal}
        onOpenBuilding={handleOpenBuilding}
        onSelectArea2EFarm={handleSelectArea2EFarm}
        onArea2EFarmSelectionError={() => showToast('Pilih minimal 5×5 petak dan jangan melintasi jalan.')}
        onOpenShipTravel={handleOpenShipTravel}
        onOpenGardenPlot={handleOpenGardenPlot}
        onForageBerry={handleForageBerry}
        onAutoPlayAction={handleAutoPlayAction}
        onAutoPlayStatusChange={setAutoPlayStatus}
        onTriggerWildEncounter={handleTriggerWildEncounter}
        onProximityChange={setProximityPrompt}
        activeModal={activeModal}
        onlinePlayers={screen === 'PLAYING' && authUser ? areaOnlinePlayers : []}
        onClickOnlinePlayer={(player) => {
          soundEngine.playClick();
          setSelectedOnlinePlayer(player);
        }}
        area0Estates={authUser ? area0Estates : []}
        currentUid={authUser?.uid ?? null}
        onVisitEstate={handleVisitEstate}
        onSyncPlayerMove={handleSyncPlayerMove}
      />

      {/* Wrapper Transisi Halus Antar-Layar: Menu Awal <-> Pengaturan/Muat <-> Starter <-> Tata Letak <-> Koin Awal <-> Permainan Aktif */}
      <ScreenTransitionWrapper screenKey={screen}>
        {screen === 'TITLE' && (
          <TitleScreen
            muted={muted}
            authUser={authUser}
            authLoading={authLoading}
            trainerProfile={trainerProfile}
            onToggleMute={handleToggleMute}
            onSelectNewGame={() => setScreen('NEW_SETUP')}
            onSelectLoadGame={() => setScreen('LOAD_SELECT')}
            onGoogleLogin={() => void handleGoogleLogin()}
            onGoogleLogout={() => void handleGoogleLogout()}
          />
        )}

        {screen === 'NEW_SETUP' && (
          <NewGameSetupScreen
            slots={slotSummaries}
            muted={muted}
            playerName={draftPlayerName}
            selectedSlot={draftSlot}
            onChangePlayerName={setDraftPlayerName}
            onChangeSelectedSlot={setDraftSlot}
            onToggleMute={handleToggleMute}
            onBack={() => setScreen('TITLE')}
            onProceedToStarter={() => setScreen('CHARACTER')}
          />
        )}

        {screen === 'CHARACTER' && (
          <CharacterSelectScreen
            playerName={draftPlayerName}
            selectedSlot={draftSlot}
            selectedCharacter={draftCharacter}
            muted={muted}
            onToggleMute={handleToggleMute}
            onSelectCharacter={setDraftCharacter}
            onBack={() => setScreen('NEW_SETUP')}
            onProceedToStarter={() => setScreen('STARTER')}
          />
        )}

        {screen === 'LOAD_SELECT' && (
          <LoadGameSelectScreen
            slots={slotSummaries}
            muted={muted}
            authUser={authUser}
            cloudSaves={cloudSaves}
            cloudBusy={cloudBusy}
            onToggleMute={handleToggleMute}
            onBack={() => setScreen('TITLE')}
            onLoadSlot={handleLoadSlot}
            onLoadCloudSlot={(idx) => void handleLoadFromCloud(idx)}
            onLoadUploadedSave={handleLoadUploadedSave}
          />
        )}

        {screen === 'STARTER' && (
          <StarterSelectScreen
            playerName={draftPlayerName}
            selectedSlot={draftSlot}
            selectedCharacter={draftCharacter}
            selectedStarter={draftStarter}
            muted={muted}
            onToggleMute={handleToggleMute}
            onSelectStarter={setDraftStarter}
            onBack={() => setScreen('CHARACTER')}
            onConfirmStart={() => {
              hasEditedArea0DraftRef.current = false;
              setArea0LayoutSource('new-game');
              const startLayout = myRemoteEstate
                ? {
                    houseX: myRemoteEstate.houseX,
                    houseY: myRemoteEstate.houseY,
                    gardenX: myRemoteEstate.gardenX,
                    gardenY: myRemoteEstate.gardenY,
                  }
                : findFreeArea0Layout(otherEstates, area0Layout);
              setDraftArea0Layout(startLayout);
              applyArea0Layout(startLayout);
              setArea0LayoutError(null);
              setArea0LayoutBlocked(false);
              setScreen('LAYOUT_SETUP');
            }}
          />
        )}

        {screen === 'LAYOUT_SETUP' && (
          <Area0LayoutScreen
            layout={draftArea0Layout}
            loading={area0LayoutLoading}
            saving={area0LayoutSaving}
            valid={isValidArea0Layout(draftArea0Layout, otherEstates)}
            blocked={area0LayoutBlocked}
            error={area0LayoutError}
            canGoBack={area0LayoutSource === 'new-game' || area0LayoutSource === 'rearrange'}
            isExistingSave={area0LayoutSource !== 'new-game' && area0LayoutSource !== 'rearrange'}
            isRearrange={area0LayoutSource === 'rearrange'}
            rearrangeCost={25000}
            onBack={handleBackFromLayoutSetup}
            onContinue={() => void handleContinueFromLayoutSetup()}
          />
        )}

        {screen === 'COIN_BONUS' && (
          <InitialCoinBonusScreen
            playerName={draftPlayerName}
            selectedSlot={draftSlot}
            selectedStarter={draftStarter}
            muted={muted}
            onToggleMute={handleToggleMute}
            onBack={() => setScreen('LAYOUT_SETUP')}
            onStartGame={(bonusCoins) =>
              handleStartNewGame(
                draftPlayerName.trim(),
                draftSlot,
                draftStarter,
                bonusCoins,
                draftCharacter
              )
            }
          />
        )}

        {screen === 'PLAYING' && !battle && !pvpBattle && !coopBattle && (
          <HudOverlay
            gameState={gameState}
            slotSummaries={slotSummaries}
            zoomLevel={zoomLevel}
            autoPlayStatus={autoPlayStatus}
            proximityPrompt={proximityPrompt}
            toastMessage={toastMessage}
            onlineCount={onlineCount}
            trainerProfile={trainerProfile}
            coopParty={coopParty}
            currentUid={authUser?.uid || null}
            smartphoneMode={smartphoneMode}
            isFullscreen={isFullscreen}
            onToggleSmartphoneMode={handleToggleSmartphoneMode}
            onToggleFullscreen={() => void handleToggleFullscreen()}
            onLeaveCoopParty={handleLeaveCoopParty}
            onSetZoom={setZoomLevel}
            onToggleAutoPlay={() =>
              setGameState((prev) => ({ ...prev, autoPlay: !prev.autoPlay }))
            }
            onSetSpeed={(speed: SpeedMultiplier) =>
              setGameState((prev) => ({ ...prev, speedMultiplier: speed }))
            }
            onOpenModal={setActiveModal}
            onOpenEncyclopedia={() => {
              setActiveModal(null);
              setScreen('ENCYCLOPEDIA');
            }}
            hasClaimableTournamentPrize={Boolean(tournamentSnapshot?.claimableSession)}
            muted={muted}
            masterVolume={masterVolume}
            onToggleMute={handleToggleMute}
            onSetMasterVolume={handleSetMasterVolume}
          />
        )}



        {screen === 'ENCYCLOPEDIA' && !pvpBattle && (
          <EncyclopediaScene
            gameState={gameState}
            onBackToWorld={() => setScreen('PLAYING')}
          />
        )}

        {screen === 'TOURNAMENT' && (
          <TournamentScene
            tournamentParticipantId={tournamentParticipantId}
            playerCoins={gameState.coins}
            playerTeamCount={gameState.team.length}
            tournamentSnapshot={tournamentSnapshot}
            tournamentLoading={tournamentLoading}
            tournamentBusy={tournamentBusy}
            tournamentError={tournamentError}
            onRefreshTournament={() => void handleRefreshTournament()}
            onRegisterTournament={() => void handleRegisterTournament()}
            onStartTournamentMatch={() => void handleStartTournamentMatch()}
            onClaimTournamentPrize={(sessionId) => void handleClaimTournamentPrize(sessionId)}
            onBackToWorld={() => {
              setActiveModal(null);
              setScreen('PLAYING');
            }}
          />
        )}
      </ScreenTransitionWrapper>

      {/* Modal 4 Bangunan */}
      {screen === 'PLAYING' && activeModal?.type === 'BUILDING' && (
        <BuildingModals
          buildingId={activeModal.buildingId}
          initialPlotIndex={activeModal.initialPlotIndex}
          selectedArea2EFarm={selectedArea2EFarm}
          gameState={gameState}
          onClose={() => {
            setActiveModal(null);
            setSelectedArea2EFarm(null);
          }}
          onHealAndSleep={handleHealAndSleep}
          onMoveHomeItemToBag={handleMoveHomeItemToBag}
          onSetWorkerPokemon={handleSetWorkerPokemon}
          onSetGuardPokemon={handleSetGuardPokemon}
          onHealGuardPokemon={handleHealGuardPokemon}
          onBuySeed={handleBuySeed}
          onSellSeed={handleSellSeed}
          onHealTeamFree={handleHealTeamFree}
          onBuyBall={handleBuyBall}
          onSellBall={handleSellBall}
          onBuyBerry={handleBuyBerry}
          onSellBerry={handleSellBerry}
          onBuyImproveCard={handleBuyImproveCard}
          onTrainPokemonExp={handleTrainPokemonExp}
          onSetActivePokemon={handleSetActivePokemon}
          onSwapTeamStorage={handleSwapTeamStorage}
          onRentLand={handleRentLand}
          onPlantRentedSeed={handlePlantRentedSeed}
          onWaterRentedPlot={handleWaterRentedPlot}
          onHarvestRentedPlot={handleHarvestRentedPlot}
          onWaterAllRentedPlots={handleWaterAllRentedPlots}
          onHarvestAllRentedPlots={handleHarvestAllRentedPlots}
        />
      )}

      {/* Modal Kebun, Tim, Tas, Simpan */}
      {screen === 'PLAYING' &&
        activeModal &&
        activeModal.type !== 'BUILDING' &&
        activeModal.type !== 'SHIP_TRAVEL' &&
        activeModal.type !== 'LEADERBOARD' &&
        activeModal.type !== 'CODE_AD' &&
        activeModal.type !== 'WORLD_MAP' &&
        activeModal.type !== 'Q_AND_T' &&
        activeModal.type !== 'VISIT_ESTATE' && (
          <SideDrawers
            modal={activeModal}
            gameState={gameState}
            slotSummaries={slotSummaries}
            authUser={authUser}
            trainerProfile={trainerProfile}
            cloudSaves={cloudSaves}
            cloudBusy={cloudBusy}
            onGoogleLogin={() => void handleGoogleLogin()}
            onGoogleLogout={() => void handleGoogleLogout()}
            onSaveToCloud={(slotIdx) => void handleSaveToCloud(slotIdx)}
            onLoadFromCloud={(slotIdx) => void handleLoadFromCloud(slotIdx)}
            onClose={() => setActiveModal(null)}
            onPlantSeed={handlePlantSeed}
            onWaterPlot={handleWaterPlot}
            onHarvestPlot={handleHarvestPlot}
            onWaterAllPlots={handleWaterAllPlots}
            onHarvestAllPlots={handleHarvestAllPlots}
            onSetActivePokemon={handleSetActivePokemon}
            onSwapTeamStorage={handleSwapTeamStorage}
            onUseBerryOnPokemon={handleUseBerryOnPokemon}
            onSaveToSlot={handleSaveToSlot}
            onDownloadJson={handleDownloadJson}
            onOpenEncyclopedia={() => {
              setActiveModal(null);
              setScreen('ENCYCLOPEDIA');
            }}
            onOpenRearrangeLayout={handleOpenRearrangeLayout}
            onExitToTitle={() => {
              soundEngine.playClick();
              setActiveModal(null);
              setAutoPlayStatus(null);
              setSlotSummaries(getAllSlotSummaries());
              setScreen('TITLE');
            }}
          />
        )}

      {/* Modal Connect: Trade Pokémon & Pemain Online */}
      {screen === 'PLAYING' && activeModal?.type === 'LEADERBOARD' && (
        <LeaderboardModal
          initialTab={activeModal.initialTab || 'TRADE'}
          currentUid={authUser?.uid || null}
          gameState={gameState}
          onlinePlayers={globalOnlinePlayers}
          canChallenge={Boolean(authUser && !battle && !pvpBattle && !coopBattle)}
          inCoopParty={Boolean(coopParty)}
          tradeListings={tradeListings}
          tradeBusy={tradeBusy}
          tradeError={tradeError}
          onRefreshTrade={() => void handleRefreshTrade()}
          onCreateTradeListing={(poke, src) => void handleCreateTradeListing(poke, src)}
          onCancelTradeListing={(lid) => void handleCancelTradeListing(lid)}
          onSubmitTradeOffer={(lid, coins) => void handleSubmitTradeOffer(lid, coins)}
          onWithdrawTradeOffer={(lid, oid) => void handleWithdrawTradeOffer(lid, oid)}
          onRespondTradeOffer={(lid, oid, act) => void handleRespondTradeOffer(lid, oid, act)}
          onChallengePlayer={handleChallengePlayer}
          onInviteCoopPlayer={handleInviteCoop}
          onClose={() => setActiveModal(null)}
        />
      )}

      {/* Modal Menu Iklan Pokémon */}
      {screen === 'PLAYING' && activeModal?.type === 'CODE_AD' && (
        <CodeAdModal
          gameState={gameState}
          onClose={() => setActiveModal(null)}
          onCompleteSimulatedAd={handleCompleteSimulatedAd}
        />
      )}

      {/* Modal Peta Dunia Semua Area */}
      {screen === 'PLAYING' && activeModal?.type === 'WORLD_MAP' && (
        <WorldMapModal
          currentAreaId={gameState.areaId}
          playerX={gameState.playerX}
          playerY={gameState.playerY}
          characterId={gameState.characterId}
          playerName={gameState.playerName}
          caughtSpeciesIds={gameState.caughtSpeciesIds}
          forageCooldowns={gameState.forageCooldowns}
          onClose={() => setActiveModal(null)}
        />
      )}

      {/* Modal Q and T (Quest & Turnamen) */}
      {screen === 'PLAYING' && activeModal?.type === 'Q_AND_T' && (
        <QAndTModal
          gameState={gameState}
          initialTab={activeModal.initialTab || 'QUEST'}
          tournamentParticipantId={tournamentParticipantId}
          tournamentSnapshot={tournamentSnapshot}
          tournamentLoading={tournamentLoading}
          tournamentBusy={tournamentBusy}
          tournamentError={tournamentError}
          hasClaimableTournamentPrize={Boolean(tournamentSnapshot?.claimableSession)}
          onClaimQuest={handleClaimQuest}
          onRefreshTournament={() => void handleRefreshTournament()}
          onRegisterTournament={() => void handleRegisterTournament()}
          onStartTournamentMatch={() => void handleStartTournamentMatch()}
          onClaimTournamentPrize={(sid) => void handleClaimTournamentPrize(sid)}
          onClose={() => setActiveModal(null)}
        />
      )}

      {/* Modal Pelayaran Kapal Area 3B <-> Area 3C */}
      {screen === 'PLAYING' && activeModal?.type === 'SHIP_TRAVEL' && (
        <ShipTravelModal
          fromArea={activeModal.fromArea}
          toArea={activeModal.toArea}
          fareCoins={activeModal.fareCoins}
          routeTitle={activeModal.routeTitle}
          playerCoins={gameState.coins}
          onConfirm={handleConfirmShipTravel}
          onClose={() => setActiveModal(null)}
        />
      )}

      {/* Modal Kunjungan & Penjarahan Rumah/Lahan Player Lain */}
      {screen === 'PLAYING' &&
        activeModal?.type === 'VISIT_ESTATE' &&
        (() => {
          const targetEstate = area0Estates.find((e) => e.ownerUid === activeModal.ownerUid);
          if (!targetEstate) return null;
          return (
            <VisitEstateModal
              estate={targetEstate}
              authUser={authUser}
              onClose={() => setActiveModal(null)}
              onFightGuard={handleFightEstateGuard}
              onLootEstate={handleLootEstate}
            />
          );
        })()}

      {/* Modal Tantang Pemain Online di Peta */}
      {screen === 'PLAYING' && selectedOnlinePlayer && !battle && !pvpBattle && !coopBattle && (
        <PlayerChallengeModal
          target={selectedOnlinePlayer}
          canChallenge={Boolean(authUser && !battle && !pvpBattle && !coopBattle)}
          inCoopParty={Boolean(coopParty)}
          onChallenge={handleChallengePlayer}
          onInviteCoop={handleInviteCoop}
          onClose={() => setSelectedOnlinePlayer(null)}
        />
      )}

      {/* Notifikasi Undangan Duel PvP & Tim Battle Masuk */}
      {screen === 'PLAYING' && incomingInvite && !battle && !pvpBattle && !coopBattle && (
        <IncomingDuelToast
          invite={incomingInvite}
          onRespond={handleRespondInvite}
        />
      )}

      {/* Pertarungan Turn-Based Wild Battle */}
      {screen === 'PLAYING' && battle && (
        <BattleOverlay
          battle={battle}
          gameState={gameState}
          onUpdateBattle={setBattle}
          onApplyPlayerDamage={handleApplyPlayerDamage}
          onConsumeBall={handleConsumeBall}
          onUseBerryInBattle={handleUseBerryInBattle}
          onConsumeBerryOnly={handleConsumeBerryOnly}
          onConsumeImproveCard={handleConsumeImproveCard}
          onSwitchActivePokemon={handleSetActivePokemon}
          onFinishBattle={handleFinishBattle}
        />
      )}

      {/* Arena Duel PvP Real-Time & Turnamen 6v6 */}
      {(screen === 'PLAYING' || screen === 'TOURNAMENT') && pvpBattle && (
        <PvpArenaOverlay
          battle={pvpBattle}
          gameState={gameState}
          isSubmitting={Boolean(pvpBattle.isTournament && tournamentActionBusy)}
          onSelectMove={(moveIndex) => {
            if (pvpBattle.isTournament) {
              if (tournamentActionBusy) return;
              setTournamentActionBusy(true);
              void sendTournamentAction({
                roomId: pvpBattle.roomId,
                participantId: tournamentParticipantId,
                action: { kind: 'MOVE', moveIndex },
              })
                .then((res) => {
                  handleTournamentBattleResult(res);
                })
                .catch((err) => {
                  showToast(err instanceof Error ? err.message : 'Gagal mengirim aksi.');
                })
                .finally(() => setTournamentActionBusy(false));
              return;
            }
            pvpSocket.send({
              type: 'pvp:action',
              roomId: pvpBattle.roomId,
              action: { kind: 'MOVE', moveIndex },
            });
          }}
          onSelectSwitch={(targetIndex) => {
            if (pvpBattle.isTournament) {
              if (tournamentActionBusy) return;
              setTournamentActionBusy(true);
              void sendTournamentAction({
                roomId: pvpBattle.roomId,
                participantId: tournamentParticipantId,
                action: { kind: 'SWITCH', targetIndex },
              })
                .then((res) => {
                  handleTournamentBattleResult(res);
                })
                .catch((err) => {
                  showToast(err instanceof Error ? err.message : 'Gagal mengganti Pokémon.');
                })
                .finally(() => setTournamentActionBusy(false));
              return;
            }
            pvpSocket.send({
              type: 'pvp:action',
              roomId: pvpBattle.roomId,
              action: { kind: 'SWITCH', targetIndex },
            });
          }}
          onUseBerry={(berryId) => {
            if ((gameStateRef.current.bag.berries[berryId] || 0) <= 0) return;
            if (pvpBattle.isTournament) {
              if (tournamentActionBusy) return;
              setTournamentActionBusy(true);
              void sendTournamentAction({
                roomId: pvpBattle.roomId,
                participantId: tournamentParticipantId,
                action: { kind: 'USE_BERRY', berryId },
              })
                .then((res) => {
                  handleConsumeBerryOnly(berryId);
                  handleTournamentBattleResult(res);
                })
                .catch((err) => {
                  showToast(err instanceof Error ? err.message : 'Gagal menggunakan Berry.');
                })
                .finally(() => setTournamentActionBusy(false));
              return;
            }
            handleConsumeBerryOnly(berryId);
            pvpSocket.send({
              type: 'pvp:action',
              roomId: pvpBattle.roomId,
              action: { kind: 'USE_BERRY', berryId },
            });
          }}
          onActivateImprove={(payload, costs) => {
            if (costs?.cardId) {
              const cardUses = gameStateRef.current.bag.cards?.[costs.cardId] || 0;
              if (cardUses < 1) {
                showToast(`${IMPROVE_CARDS[costs.cardId].name} habis! Beli di Poke Center & Mart.`);
                return;
              }
            }
            if (pvpBattle.isTournament) {
              if (tournamentActionBusy) return;
              setTournamentActionBusy(true);
              void sendTournamentAction({
                roomId: pvpBattle.roomId,
                participantId: tournamentParticipantId,
                action: payload,
              })
                .then((res) => {
                  if (costs?.cardId) {
                    handleConsumeImproveCard(costs.cardId);
                  }
                  handleTournamentBattleResult(res);
                })
                .catch((err) => {
                  showToast(err instanceof Error ? err.message : 'Gagal mengaktifkan Improve.');
                })
                .finally(() => setTournamentActionBusy(false));
              return;
            }
            if (costs?.cardId) {
              handleConsumeImproveCard(costs.cardId);
            }
            pvpSocket.send({
              type: 'pvp:action',
              roomId: pvpBattle.roomId,
              action: payload,
            });
          }}
          onForfeit={() => {
            if (pvpBattle.isTournament) {
              if (tournamentActionBusy) return;
              setTournamentActionBusy(true);
              void forfeitTournamentMatch({
                roomId: pvpBattle.roomId,
                participantId: tournamentParticipantId,
              })
                .then((res) => {
                  handleTournamentBattleResult(res);
                })
                .catch(() => {})
                .finally(() => setTournamentActionBusy(false));
              return;
            }
            pvpSocket.send({
              type: 'pvp:forfeit',
              roomId: pvpBattle.roomId,
            });
          }}
          onCloseEnded={() => {
            const wasTourney = Boolean(pvpBattle.isTournament);
            setPvpBattle(null);
            if (wasTourney) {
              setScreen('TOURNAMENT');
              void handleRefreshTournament();
            }
          }}
        />
      )}

      {/* Arena Tim Battle 2v2 Co-op Real-Time */}
      {screen === 'PLAYING' && coopBattle && (
        <CoopBattleOverlay
          battle={coopBattle}
          gameState={gameState}
          onSelectMove={(moveIndex, targetEnemyIndex) =>
            pvpSocket.send({
              type: 'coop:action',
              roomId: coopBattle.roomId,
              action: { kind: 'MOVE', moveIndex, targetEnemyIndex },
            })
          }
          onThrowBall={(ballId, targetEnemyIndex) =>
            pvpSocket.send({
              type: 'coop:action',
              roomId: coopBattle.roomId,
              action: { kind: 'CATCH', ballId, targetEnemyIndex },
            })
          }
          onUseBerry={(berryId) => {
            if ((gameStateRef.current.bag.berries[berryId] || 0) <= 0) return;
            handleConsumeBerryOnly(berryId);
            pvpSocket.send({
              type: 'coop:action',
              roomId: coopBattle.roomId,
              action: { kind: 'USE_BERRY', berryId },
            });
          }}
          onActivateImprove={(payload, costs) => {
            if (costs?.cardId) {
              const cardUses = gameStateRef.current.bag.cards?.[costs.cardId] || 0;
              if (cardUses < 1) {
                showToast(`${IMPROVE_CARDS[costs.cardId].name} habis! Beli di Poke Center & Mart.`);
                return;
              }
            }
            if (costs?.cardId) {
              handleConsumeImproveCard(costs.cardId);
            }
            pvpSocket.send({
              type: 'coop:action',
              roomId: coopBattle.roomId,
              action: payload,
            });
          }}
          onSelectSwitch={(targetIndex) =>
            pvpSocket.send({
              type: 'coop:action',
              roomId: coopBattle.roomId,
              action: { kind: 'SWITCH', targetIndex },
            })
          }
          onFlee={() =>
            pvpSocket.send({
              type: 'coop:action',
              roomId: coopBattle.roomId,
              action: { kind: 'FLEE' },
            })
          }
          onCloseEnded={() => setCoopBattle(null)}
        />
      )}

      {/* Tombol Fullscreen Pojok Kiri Bawah (Hadir sejak buka game di semua layar non-HUD) */}
      {!(screen === 'PLAYING' && !battle && !pvpBattle && !coopBattle) && (
        <button
          type="button"
          onClick={() => void handleToggleFullscreen()}
          title={isFullscreen ? 'Keluar Layar Penuh' : 'Layar Penuh'}
          aria-label={isFullscreen ? 'Keluar Layar Penuh' : 'Layar Penuh'}
          aria-pressed={isFullscreen}
          className={`fixed left-3 bottom-3 sm:left-4 sm:bottom-4 z-[60] inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border shadow-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
            isFullscreen
              ? 'bg-[#4A3728] border-[#3A2B1F] text-[#FFFBEB]'
              : 'bg-[#F7F1E3]/95 border-[#D9CCB4] text-[#4A3728] hover:bg-[#EFE6D2]'
          }`}
        >
          {isFullscreen ? (
            <Minimize2 className="w-4 h-4 shrink-0" />
          ) : (
            <Maximize2 className="w-4 h-4 shrink-0" />
          )}
          <span className="hidden sm:inline">
            {isFullscreen ? 'Keluar Layar Penuh' : 'Layar Penuh'}
          </span>
        </button>
      )}
    </div>
  );
}
