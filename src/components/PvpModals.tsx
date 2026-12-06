import React, { useEffect, useState } from 'react';
import { RefreshCw, Swords, Trophy, Users, X } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { POKEMON_SPECIES } from '../data/gameData';
import { fetchLeaderboard } from '../services/cloudService';
import {
  DuelInvite,
  OnlinePlayerPresence,
  TrainerProfile,
} from '../types/game';
import { AREA_LABELS } from '../utils/saveManager';

interface PlayerChallengeModalProps {
  target: OnlinePlayerPresence;
  canChallenge: boolean;
  inCoopParty: boolean;
  onChallenge: (targetUid: string) => void;
  onInviteCoop: (targetUid: string) => void;
  onClose: () => void;
}

export const PlayerChallengeModal: React.FC<PlayerChallengeModalProps> = ({
  target,
  canChallenge,
  inCoopParty,
  onChallenge,
  onInviteCoop,
  onClose,
}) => {
  const leadSp = POKEMON_SPECIES[target.activeSpeciesId];
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#2B2118]/65 p-4">
      <div className="w-full max-w-lg bg-[#F7F1E3] border border-[#D9CCB4] rounded-2xl shadow-xl p-5 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-base font-bold text-[#4A3728]">
              {target.displayName}
            </h3>
            <p className="text-xs text-[#7A6652] tabular-nums mt-0.5">
              Rating PvP: {target.pvpRating} Poin · {target.wins}M / {target.losses}K
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onClose();
            }}
            className="p-1.5 rounded-lg text-[#7A6652] hover:bg-[#EFE6D2] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-3 p-3 rounded-xl bg-[#EFE6D2]/70 border border-[#D9CCB4]">
          {leadSp && (
            <img
              src={leadSp.spritePath}
              alt={leadSp.name}
              className="w-12 h-12 object-contain shrink-0"
            />
          )}
          <div className="min-w-0 text-xs space-y-0.5">
            <div className="font-semibold text-[#4A3728]">
              Partner Utama: {leadSp?.name || target.activeSpeciesId}
            </div>
            <div className="text-[#7A6652] tabular-nums">
              Jumlah Tim: {target.teamCount} Pokémon ·{' '}
              <span className={target.status === 'IDLE' ? 'text-[#2F855A] font-semibold' : 'text-[#D97706] font-semibold'}>
                {target.status === 'IDLE' ? 'Siap Bermain' : 'Sedang Bertarung'}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onClose();
            }}
            className="py-2.5 px-4 rounded-xl bg-[#EFE6D2] border border-[#D9CCB4] text-xs font-semibold text-[#4A3728] hover:bg-[#E5D8BC] cursor-pointer"
          >
            Tutup
          </button>
          <button
            type="button"
            disabled={!canChallenge || target.status !== 'IDLE' || inCoopParty || Boolean(target.partyId)}
            onClick={() => {
              soundEngine.playClick();
              onInviteCoop(target.uid);
            }}
            className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-[#2F855A] text-white text-xs font-semibold hover:bg-[#276749] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
          >
            <Users className="w-3.5 h-3.5" />
            <span>Ajak Tim Battle</span>
          </button>
          <button
            type="button"
            disabled={!canChallenge || target.status !== 'IDLE'}
            onClick={() => {
              soundEngine.playClick();
              onChallenge(target.uid);
            }}
            className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-[#D94E41] text-white text-xs font-semibold hover:bg-[#C03E32] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
          >
            <Swords className="w-3.5 h-3.5" />
            <span>Tantang Duel</span>
          </button>
        </div>
      </div>
    </div>
  );
};

interface IncomingDuelToastProps {
  invite: DuelInvite;
  onRespond: (inviteId: string, accept: boolean, kind?: 'DUEL' | 'COOP') => void;
}

export const IncomingDuelToast: React.FC<IncomingDuelToastProps> = ({
  invite,
  onRespond,
}) => {
  const [secLeft, setSecLeft] = useState(20);

  useEffect(() => {
    const tick = () => {
      setSecLeft(Math.max(0, Math.ceil((invite.expiresAt - Date.now()) / 1000)));
    };
    tick();
    const id = window.setInterval(tick, 250);
    return () => window.clearInterval(id);
  }, [invite.expiresAt]);

  const sp = POKEMON_SPECIES[invite.fromActiveSpeciesId];
  const isCoop = invite.kind === 'COOP';

  return (
    <div
      className={`fixed top-20 left-1/2 -translate-x-1/2 z-40 w-[92vw] max-w-xl bg-[#F7F1E3] border-2 rounded-2xl shadow-2xl p-4 space-y-3 ${
        isCoop ? 'border-[#2F855A]' : 'border-[#D94E41]'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {isCoop ? (
            <Users className="w-4 h-4 text-[#2F855A]" />
          ) : (
            <Swords className="w-4 h-4 text-[#D94E41]" />
          )}
          <span className="font-display text-sm font-bold text-[#4A3728]">
            {isCoop ? 'Ajakan Tim Battle (2v2 Co-op)!' : 'Tantangan Duel PvP Masuk!'}
          </span>
        </div>
        <span className="text-xs font-bold text-[#D97706] tabular-nums">{secLeft} dtk</span>
      </div>

      <div className="flex items-center gap-3 p-2.5 rounded-xl bg-[#EFE6D2]/80 border border-[#D9CCB4]">
        {sp && <img src={sp.spritePath} alt={sp.name} className="w-10 h-10 object-contain shrink-0" />}
        <div className="text-xs min-w-0">
          <div className="font-bold text-[#4A3728] truncate">{invite.fromName}</div>
          <div className="text-[#7A6652] tabular-nums">
            {isCoop
              ? `Bermain bersama menghadapi 2 Pokémon liar sekaligus · Tim ${invite.fromTeamCount} Pokémon`
              : `${invite.fromRating} Poin · Tim ${invite.fromTeamCount} Pokémon`}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onRespond(invite.inviteId, false, invite.kind);
          }}
          className="flex-1 py-2 px-4 rounded-xl bg-[#EFE6D2] border border-[#D9CCB4] text-xs font-semibold text-[#4A3728] hover:bg-[#E5D8BC] cursor-pointer"
        >
          Tolak
        </button>
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onRespond(invite.inviteId, true, invite.kind);
          }}
          className="flex-1 py-2 px-4 rounded-xl bg-[#2F855A] text-white text-xs font-semibold hover:bg-[#276749] cursor-pointer"
        >
          {isCoop ? 'Terima Tim' : 'Terima Duel'}
        </button>
      </div>
    </div>
  );
};

interface LeaderboardModalProps {
  initialTab?: 'RANK' | 'ONLINE';
  currentUid: string | null;
  onlinePlayers: OnlinePlayerPresence[];
  canChallenge: boolean;
  inCoopParty: boolean;
  onChallengePlayer: (targetUid: string) => void;
  onInviteCoopPlayer: (targetUid: string) => void;
  onClose: () => void;
}

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({
  initialTab = 'RANK',
  currentUid,
  onlinePlayers,
  canChallenge,
  inCoopParty,
  onChallengePlayer,
  onInviteCoopPlayer,
  onClose,
}) => {
  const [tab, setTab] = useState<'RANK' | 'ONLINE'>(initialTab);
  const [entries, setEntries] = useState<TrainerProfile[]>([]);
  const [loading, setLoading] = useState(false);

  const loadRank = async () => {
    if (!currentUid) return;
    setLoading(true);
    try {
      const list = await fetchLeaderboard(25);
      setEntries(list);
    } catch {
      // handled gracefully
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadRank();
  }, [currentUid]);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#2B2118]/65 p-4">
      <div className="w-full max-w-2xl max-h-[88vh] bg-[#F7F1E3] border border-[#D9CCB4] rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 bg-[#EFE6D2] border-b border-[#D9CCB4]">
          <div className="flex items-center gap-2">
            <Trophy className="w-4 h-4 text-[#D97706]" />
            <h2 className="font-display text-base font-bold text-[#4A3728]">
              Arena PvP &amp; Papan Peringkat
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onClose();
            }}
            className="p-1.5 rounded-lg text-[#7A6652] hover:bg-[#E5D8BC] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-5 pt-3 pb-2 border-b border-[#D9CCB4] flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#EFE6D2] rounded-lg border border-[#D9CCB4]">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setTab('RANK');
              }}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer whitespace-nowrap ${
                tab === 'RANK' ? 'bg-[#FFFDF8] text-[#4A3728] shadow-sm' : 'text-[#7A6652]'
              }`}
            >
              Papan Peringkat
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setTab('ONLINE');
              }}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer whitespace-nowrap ${
                tab === 'ONLINE' ? 'bg-[#FFFDF8] text-[#4A3728] shadow-sm' : 'text-[#7A6652]'
              }`}
            >
              Pemain Online ({onlinePlayers.length})
            </button>
          </div>

          {tab === 'RANK' && currentUid && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                void loadRank();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EFE6D2] border border-[#D9CCB4] text-xs font-semibold text-[#4A3728] hover:bg-[#E5D8BC] cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Segarkan</span>
            </button>
          )}
        </div>

        <div className="p-5 overflow-y-auto space-y-3 parchment-scroll">
          {!currentUid ? (
            <div className="p-4 rounded-xl bg-[#EFE6D2]/70 border border-[#D9CCB4] text-sm text-[#7A6652] text-center">
              Masuk dengan Akun Google terlebih dahulu melalui menu Simpan atau Layar Awal untuk mengakses Papan Peringkat dan duel PvP online.
            </div>
          ) : tab === 'RANK' ? (
            loading && entries.length === 0 ? (
              <div className="text-sm text-[#7A6652] text-center py-6">Memuat peringkat...</div>
            ) : entries.length === 0 ? (
              <div className="text-sm text-[#7A6652] text-center py-6">Belum ada pelatih terdaftar.</div>
            ) : (
              entries.map((tr, i) => {
                const sp = POKEMON_SPECIES[tr.activeSpeciesId];
                const isSelf = tr.uid === currentUid;
                return (
                  <div
                    key={tr.uid}
                    className={`flex items-center justify-between gap-3 p-3 rounded-xl border ${
                      isSelf ? 'bg-[#FFFDF8] border-[#D94E41]' : 'bg-[#FFFDF8] border-[#D9CCB4]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-7 text-center font-display text-sm font-extrabold text-[#D97706] tabular-nums shrink-0">
                        #{i + 1}
                      </span>
                      {sp && (
                        <img
                          src={sp.spritePath}
                          alt={sp.name}
                          className="w-9 h-9 object-contain shrink-0"
                        />
                      )}
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-[#4A3728] truncate">
                          {tr.displayName} {isSelf ? '(Anda)' : ''}
                        </div>
                        <div className="text-xs text-[#7A6652] tabular-nums">
                          {tr.wins} Menang · {tr.losses} Kalah · Tim {tr.teamCount} Pokémon
                        </div>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-display text-sm font-extrabold text-[#4A3728] tabular-nums">
                        {tr.pvpRating} Poin
                      </div>
                    </div>
                  </div>
                );
              })
            )
          ) : onlinePlayers.length === 0 ? (
            <div className="p-4 rounded-xl bg-[#EFE6D2]/70 border border-[#D9CCB4] text-sm text-[#7A6652] text-center flex flex-col items-center gap-2">
              <Users className="w-5 h-5 text-[#7A6652]" />
              <span>Belum ada pemain lain yang sedang online di server saat ini.</span>
            </div>
          ) : (
            onlinePlayers.map((op) => {
              const sp = POKEMON_SPECIES[op.activeSpeciesId];
              return (
                <div
                  key={op.uid}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4]"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {sp && (
                      <img src={sp.spritePath} alt={sp.name} className="w-9 h-9 object-contain shrink-0" />
                    )}
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-[#4A3728] truncate">{op.displayName}</div>
                      <div className="text-xs text-[#7A6652] truncate tabular-nums">
                        {AREA_LABELS[op.areaId] || op.areaId} · {op.pvpRating} Poin ·{' '}
                        {op.status === 'IDLE' ? 'Siap Duel' : 'Sedang Bertarung'}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={!canChallenge || op.status !== 'IDLE' || inCoopParty || Boolean(op.partyId)}
                      onClick={() => {
                        soundEngine.playClick();
                        onInviteCoopPlayer(op.uid);
                        onClose();
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2F855A] text-white text-xs font-semibold hover:bg-[#276749] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
                    >
                      <Users className="w-3.5 h-3.5" />
                      <span>Tim Battle</span>
                    </button>
                    <button
                      type="button"
                      disabled={!canChallenge || op.status !== 'IDLE'}
                      onClick={() => {
                        soundEngine.playClick();
                        onChallengePlayer(op.uid);
                        onClose();
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#D94E41] text-white text-xs font-semibold hover:bg-[#C03E32] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
                    >
                      <Swords className="w-3.5 h-3.5" />
                      <span>Tantang</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
