import React, { useEffect, useState } from 'react';
import { ArrowLeftRight, Clock, Flag, Shield, Swords, Trophy } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { getTypeBadgeColor } from '../data/gameData';
import { computePvpEffectiveness } from '../shared/pvpRules';
import { PvpBattleState } from '../types/game';

interface PvpArenaOverlayProps {
  battle: PvpBattleState;
  onSelectMove: (moveIndex: number) => void;
  onSelectSwitch: (targetIndex: number) => void;
  onForfeit: () => void;
  onCloseEnded: () => void;
}

export const PvpArenaOverlay: React.FC<PvpArenaOverlayProps> = ({
  battle,
  onSelectMove,
  onSelectSwitch,
  onForfeit,
  onCloseEnded,
}) => {
  const [subTab, setSubTab] = useState<'MOVES' | 'SWITCH'>('MOVES');
  const [secondsLeft, setSecondsLeft] = useState<number>(25);

  useEffect(() => {
    const updateTimer = () => {
      const rem = Math.max(0, Math.ceil((battle.turnDeadlineAt - Date.now()) / 1000));
      setSecondsLeft(rem);
    };
    updateTimer();
    const id = window.setInterval(updateTimer, 250);
    return () => window.clearInterval(id);
  }, [battle.turnDeadlineAt, battle.turnNumber]);

  const selfActive = battle.self.team[battle.self.activeIndex] || battle.self.team[0];
  const oppActive = battle.opponent.team[battle.opponent.activeIndex] || battle.opponent.team[0];

  const selfAliveCount = battle.self.team.filter((p) => p.hp > 0).length;
  const oppAliveCount = battle.opponent.team.filter((p) => p.hp > 0).length;

  const selfHpPct = selfActive
    ? Math.max(0, Math.min(100, (selfActive.hp / Math.max(1, selfActive.maxHp)) * 100))
    : 0;
  const oppHpPct = oppActive
    ? Math.max(0, Math.min(100, (oppActive.hp / Math.max(1, oppActive.maxHp)) * 100))
    : 0;

  const mustSwitch = battle.self.submittedAction === 'NEED_SWITCH';
  const waitingOpp = battle.self.submittedAction === 'READY';
  const isEnded = battle.phase === 'ENDED';
  const didWin = isEnded && battle.winnerUid === battle.self.uid;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B2118]/80 p-2 sm:p-4">
      <div className="w-full max-w-5xl max-h-[95vh] bg-[#F7F1E3] border-2 border-[#D9CCB4] rounded-2xl shadow-2xl overflow-y-auto parchment-scroll flex flex-col">
        {/* Header Arena PvP */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-[#EFE6D2] border-b border-[#D9CCB4] shrink-0">
          <div className="flex items-center gap-2">
            <Swords className="w-4 h-4 text-[#D94E41]" />
            <span className="font-display text-xs sm:text-sm font-bold text-[#4A3728]">
              Duel PvP Real-Time · Giliran #{battle.turnNumber}
            </span>
          </div>
          <div className="flex items-center gap-3">
            {!isEnded && (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4A3728] tabular-nums">
                <Clock className="w-3.5 h-3.5 text-[#D97706]" />
                <span>{secondsLeft} dtk</span>
              </span>
            )}
            {!isEnded && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onForfeit();
                }}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-[#FFFDF8] border border-[#D9CCB4] text-xs font-semibold text-[#D94E41] hover:bg-[#FEE2E2] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Flag className="w-3.5 h-3.5" />
                <span>Menyerah</span>
              </button>
            )}
          </div>
        </div>

        {/* Panggung Pertarungan PvP */}
        <div className="relative bg-gradient-to-b from-[#DCEAD2] via-[#E9E4C9] to-[#DDD0B3] px-4 py-3 sm:px-6 sm:py-4 min-h-[210px] flex flex-col justify-between gap-3 shrink-0">
          {/* Baris Atas: Kartu Status Player (Kiri), Sprite Lawan (Kanan) */}
          <div className="flex items-start justify-between gap-3">
            {/* Kartu Status Kita */}
            <div className="w-72 sm:w-96 bg-[#F7F1E3]/95 border border-[#D9CCB4] rounded-xl p-2.5 shadow-sm">
              <div className="flex items-center justify-between gap-2 text-[16.5px] leading-snug text-[#7A6652] mb-1 tabular-nums">
                <span className="font-semibold text-[#4A3728] truncate">{battle.self.displayName}</span>
                <span className="shrink-0">
                  {battle.self.pvpRating} Poin · Tim {selfAliveCount}/{battle.self.team.length}
                </span>
              </div>
              {selfActive && (
                <>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-xs sm:text-sm font-bold text-[#4A3728] truncate">
                      {selfActive.name}
                    </span>
                    <span className="text-xs font-bold text-[#4A3728] tabular-nums shrink-0">
                      Lv.{selfActive.level}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 mt-1">
                    {selfActive.types.map((t) => (
                      <span
                        key={t}
                        className="px-1.5 py-0.5 rounded text-[15px] leading-tight font-bold text-white"
                        style={{ backgroundColor: getTypeBadgeColor(t) }}
                      >
                        {t}
                      </span>
                    ))}
                    <span className="ml-auto text-[16.5px] leading-snug font-semibold text-[#4A3728] tabular-nums">
                      HP {selfActive.hp}/{selfActive.maxHp}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full bg-[#EFE6D2] rounded-full overflow-hidden border border-[#D9CCB4]">
                    <div
                      className={`h-full transition-all duration-300 ${
                        selfHpPct > 50 ? 'bg-[#2F855A]' : selfHpPct > 20 ? 'bg-[#D97706]' : 'bg-[#D94E41]'
                      }`}
                      style={{ width: `${selfHpPct}%` }}
                    />
                  </div>
                </>
              )}
            </div>

            {/* Sprite Lawan */}
            {oppActive && (
              <div className="flex flex-col items-center justify-center mr-2 sm:mr-8">
                <img
                  src={oppActive.spritePath}
                  alt={oppActive.name}
                  className={`w-24 h-24 sm:w-28 sm:h-28 object-contain drop-shadow-md transition-opacity ${
                    oppActive.hp <= 0 ? 'opacity-35 grayscale' : ''
                  }`}
                />
              </div>
            )}
          </div>

          {/* Baris Bawah: Sprite Kita (Kiri), Kartu Status Lawan (Kanan) */}
          <div className="flex items-end justify-between gap-3">
            {selfActive && (
              <div className="flex flex-col items-center justify-center ml-2 sm:ml-8">
                <img
                  src={selfActive.spritePath}
                  alt={selfActive.name}
                  className={`w-24 h-24 sm:w-28 sm:h-28 object-contain drop-shadow-md transition-opacity ${
                    selfActive.hp <= 0 ? 'opacity-35 grayscale' : ''
                  }`}
                />
              </div>
            )}

            {/* Kartu Status Lawan */}
            <div className="w-72 sm:w-96 bg-[#F7F1E3]/95 border border-[#D9CCB4] rounded-xl p-2.5 shadow-sm ml-auto">
              <div className="flex items-center justify-between gap-2 text-[16.5px] leading-snug text-[#7A6652] mb-1 tabular-nums">
                <span className="font-semibold text-[#D94E41] truncate">{battle.opponent.displayName}</span>
                <span className="shrink-0">
                  {battle.opponent.pvpRating} Poin · Tim {oppAliveCount}/{battle.opponent.team.length}
                </span>
              </div>
              {oppActive && (
                <>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-xs sm:text-sm font-bold text-[#4A3728] truncate">
                      {oppActive.name}
                    </span>
                    <span className="text-xs font-bold text-[#4A3728] tabular-nums shrink-0">
                      Lv.{oppActive.level}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 mt-1">
                    {oppActive.types.map((t) => (
                      <span
                        key={t}
                        className="px-1.5 py-0.5 rounded text-[15px] leading-tight font-bold text-white"
                        style={{ backgroundColor: getTypeBadgeColor(t) }}
                      >
                        {t}
                      </span>
                    ))}
                    <span className="ml-auto text-[16.5px] leading-snug font-semibold text-[#4A3728] tabular-nums">
                      HP {oppActive.hp}/{oppActive.maxHp}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full bg-[#EFE6D2] rounded-full overflow-hidden border border-[#D9CCB4]">
                    <div
                      className={`h-full transition-all duration-300 ${
                        oppHpPct > 50 ? 'bg-[#2F855A]' : oppHpPct > 20 ? 'bg-[#D97706]' : 'bg-[#D94E41]'
                      }`}
                      style={{ width: `${oppHpPct}%` }}
                    />
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Log & Kontrol Aksi */}
        <div className="p-3 sm:p-4 bg-[#F7F1E3] border-t border-[#D9CCB4] space-y-3">
          <div className="px-3.5 py-2.5 rounded-xl bg-[#EFE6D2] border border-[#D9CCB4] text-xs sm:text-sm font-medium text-[#4A3728]">
            {battle.logMessage}
          </div>

          {isEnded ? (
            <div className="p-4 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                    didWin ? 'bg-[#2F855A]/15 text-[#2F855A]' : 'bg-[#D94E41]/15 text-[#D94E41]'
                  }`}
                >
                  {didWin ? <Trophy className="w-6 h-6" /> : <Shield className="w-6 h-6" />}
                </div>
                <div>
                  <div className="font-display text-base font-bold text-[#4A3728]">
                    {didWin ? 'Kemenangan Duel PvP!' : 'Kekalahan Duel PvP'}
                  </div>
                  <div className="text-xs text-[#7A6652] tabular-nums mt-0.5">
                    {battle.endReason} · Perubahan Peringkat:{' '}
                    <span className={`font-bold ${(battle.ratingDeltaSelf || 0) >= 0 ? 'text-[#2F855A]' : 'text-[#D94E41]'}`}>
                      {(battle.ratingDeltaSelf || 0) >= 0 ? `+${battle.ratingDeltaSelf || 0}` : battle.ratingDeltaSelf} Poin
                    </span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onCloseEnded();
                }}
                className="px-5 py-2.5 rounded-xl bg-[#D94E41] text-white text-sm font-semibold hover:bg-[#C03E32] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Kembali ke Peta
              </button>
            </div>
          ) : waitingOpp ? (
            <div className="p-4 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] text-center text-sm font-semibold text-[#7A6652]">
              Aksi terkunci! Menunggu {battle.opponent.displayName} memilih langkahnya...
            </div>
          ) : mustSwitch ? (
            <div className="space-y-2">
              <div className="text-xs font-bold text-[#D94E41]">
                Pokémon aktif Anda tumbang! Pilih Pokémon pengganti dari tim:
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                {battle.self.team.map((p, idx) => {
                  const disabled = p.hp <= 0;
                  return (
                    <button
                      key={p.uid}
                      type="button"
                      disabled={disabled}
                      onClick={() => {
                        soundEngine.playClick();
                        onSelectSwitch(idx);
                      }}
                      className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] hover:border-[#2F855A] disabled:opacity-45 disabled:cursor-not-allowed text-left transition-colors cursor-pointer"
                    >
                      <img src={p.spritePath} alt={p.name} className="w-10 h-10 object-contain shrink-0" />
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-[#4A3728] truncate">
                          {p.name} · Lv.{p.level}
                        </div>
                        <div className="text-[16.5px] leading-snug text-[#7A6652] tabular-nums">
                          HP {p.hp}/{p.maxHp}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="space-y-2.5">
              <div className="grid grid-cols-2 gap-2 p-1 bg-[#EFE6D2] rounded-xl border border-[#D9CCB4]">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setSubTab('MOVES');
                  }}
                  className={`py-2 px-3 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                    subTab === 'MOVES'
                      ? 'bg-[#F7F1E3] text-[#4A3728] shadow-sm border border-[#D9CCB4]'
                      : 'text-[#7A6652] hover:text-[#4A3728]'
                  }`}
                >
                  <Swords className="w-3.5 h-3.5 text-[#D94E41]" />
                  <span>4 Jurus</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setSubTab('SWITCH');
                  }}
                  className={`py-2 px-3 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                    subTab === 'SWITCH'
                      ? 'bg-[#F7F1E3] text-[#4A3728] shadow-sm border border-[#D9CCB4]'
                      : 'text-[#7A6652] hover:text-[#4A3728]'
                  }`}
                >
                  <ArrowLeftRight className="w-3.5 h-3.5 text-[#2F855A]" />
                  <span>Ganti Pokémon ({selfAliveCount} Siap)</span>
                </button>
              </div>

              {subTab === 'MOVES' && selfActive ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {selfActive.moves.map((move, idx) => {
                    const eff = oppActive
                      ? computePvpEffectiveness(move.type, oppActive.types)
                      : { multiplier: 1, label: '' };
                    return (
                      <button
                        key={move.id}
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          onSelectMove(idx);
                        }}
                        className="p-3 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] hover:border-[#D94E41] text-left transition-colors cursor-pointer space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-display text-sm font-bold text-[#4A3728] truncate">
                            {move.name}
                          </span>
                          <span
                            className="px-2 py-0.5 rounded text-[15px] leading-tight font-bold text-white shrink-0"
                            style={{ backgroundColor: getTypeBadgeColor(move.type) }}
                          >
                            {move.type}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-[16.5px] leading-snug text-[#7A6652] tabular-nums">
                          <span>Daya {move.power} · Akurasi {move.accuracy}%</span>
                          {eff.label && (
                            <span
                              className={`font-semibold ${
                                eff.multiplier >= 1.8 ? 'text-[#2F855A]' : 'text-[#D97706]'
                              }`}
                            >
                              {eff.label}
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                  {battle.self.team.map((p, idx) => {
                    const isActive = idx === battle.self.activeIndex;
                    const disabled = isActive || p.hp <= 0;
                    return (
                      <button
                        key={p.uid}
                        type="button"
                        disabled={disabled}
                        onClick={() => {
                          soundEngine.playClick();
                          onSelectSwitch(idx);
                        }}
                        className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] hover:border-[#2F855A] disabled:opacity-45 disabled:cursor-not-allowed text-left transition-colors cursor-pointer"
                      >
                        <img src={p.spritePath} alt={p.name} className="w-10 h-10 object-contain shrink-0" />
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-bold text-[#4A3728] truncate">
                            {p.name} · Lv.{p.level}
                          </div>
                          <div className="text-[16.5px] leading-snug text-[#7A6652] tabular-nums">
                            {isActive ? 'Sedang Bertarung' : p.hp <= 0 ? 'Pingsan' : `HP ${p.hp}/${p.maxHp}`}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
