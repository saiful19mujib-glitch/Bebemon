import React, { useEffect, useState } from 'react';
import {
  ArrowLeftRight,
  Clock,
  Crosshair,
  Footprints,
  Shield,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { POKE_BALLS, POKEMON_SPECIES, getTypeBadgeColor } from '../data/gameData';
import { computePvpEffectiveness } from '../shared/pvpRules';
import { BallId, CoopBattleState } from '../types/game';
import { AREA_LABELS } from '../utils/saveManager';

interface CoopBattleOverlayProps {
  battle: CoopBattleState;
  onSelectMove: (moveIndex: number, targetEnemyIndex: 0 | 1) => void;
  onThrowBall: (ballId: BallId, targetEnemyIndex: 0 | 1) => void;
  onSelectSwitch: (targetIndex: number) => void;
  onFlee: () => void;
  onCloseEnded: () => void;
}

const BALL_ORDER: BallId[] = ['poke_ball', 'ultra_ball', 'master_ball'];

export const CoopBattleOverlay: React.FC<CoopBattleOverlayProps> = ({
  battle,
  onSelectMove,
  onThrowBall,
  onSelectSwitch,
  onFlee,
  onCloseEnded,
}) => {
  const [subTab, setSubTab] = useState<'MOVES' | 'BALLS' | 'SWITCH'>('MOVES');
  const [targetIdx, setTargetIdx] = useState<0 | 1>(0);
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

  // Pastikan target otomatis pindah ke musuh yang masih aktif
  useEffect(() => {
    const cur = battle.enemies[targetIdx];
    if (!cur || cur.status !== 'ACTIVE') {
      const alive = battle.enemies.find((e) => e.status === 'ACTIVE');
      if (alive) setTargetIdx(alive.slotIndex);
    }
  }, [battle.enemies, targetIdx]);

  const selfActive = battle.self.team[battle.self.activeIndex] || battle.self.team[0];
  const partnerActive = battle.partner.team[battle.partner.activeIndex] || battle.partner.team[0];
  const selectedEnemy = battle.enemies[targetIdx] || battle.enemies[0];

  const selfAliveCount = battle.self.team.filter((p) => p.hp > 0).length;
  const partnerAliveCount = battle.partner.team.filter((p) => p.hp > 0).length;

  const mustSwitch = battle.self.submittedAction === 'NEED_SWITCH';
  const waitingPartner = battle.self.submittedAction === 'READY';
  const allSelfFainted = selfAliveCount === 0;
  const isEnded = battle.phase === 'ENDED';
  const didWin = isEnded && battle.outcome === 'VICTORY';
  const didFlee = isEnded && battle.outcome === 'FLED';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B2118]/80 p-2 sm:p-4">
      <div className="w-full max-w-5xl max-h-[95vh] bg-[#F7F1E3] border-2 border-[#D9CCB4] rounded-2xl shadow-2xl overflow-y-auto parchment-scroll flex flex-col">
        {/* Header Arena Tim Battle */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-[#EFE6D2] border-b border-[#D9CCB4] shrink-0">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-[#2F855A]" />
            <span className="font-display text-xs sm:text-sm font-bold text-[#4A3728]">
              Tim Battle 2v2 · {AREA_LABELS[battle.areaId] || battle.areaId} · Giliran #{battle.turnNumber}
            </span>
          </div>
          <div className="flex items-center gap-3">
            {!isEnded && (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4A3728] tabular-nums">
                <Clock className="w-3.5 h-3.5 text-[#D97706]" />
                <span>{secondsLeft} dtk</span>
              </span>
            )}
            {!isEnded && !waitingPartner && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onFlee();
                }}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-[#FFFDF8] border border-[#D9CCB4] text-xs font-semibold text-[#7A6652] hover:text-[#D94E41] hover:border-[#D94E41] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Footprints className="w-3.5 h-3.5" />
                <span>Kabur</span>
              </button>
            )}
          </div>
        </div>

        {/* Panggung Pertarungan 2v2 */}
        <div className="relative bg-gradient-to-b from-[#DCEAD2] via-[#E9E4C9] to-[#DDD0B3] px-3 py-3 sm:px-5 sm:py-4 space-y-3 shrink-0">
          {/* Baris Atas: 2 Pokémon Liar (Dapat diklik untuk memilih target) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {battle.enemies.map((enemy) => {
              const hpPct = Math.max(0, Math.min(100, (enemy.hp / Math.max(1, enemy.maxHp)) * 100));
              const isSelected = targetIdx === enemy.slotIndex && enemy.status === 'ACTIVE';
              const isActive = enemy.status === 'ACTIVE';

              return (
                <button
                  key={enemy.slotIndex}
                  type="button"
                  disabled={!isActive || isEnded}
                  onClick={() => {
                    if (!isActive) return;
                    soundEngine.playClick();
                    setTargetIdx(enemy.slotIndex);
                  }}
                  className={`flex items-center justify-between gap-3 p-2.5 rounded-xl bg-[#F7F1E3]/95 text-left transition-all ${
                    isSelected
                      ? 'border-2 border-[#D94E41] shadow-md ring-2 ring-[#D94E41]/20'
                      : 'border border-[#D9CCB4] hover:border-[#7A6652]'
                  } ${!isActive ? 'opacity-70 cursor-default' : 'cursor-pointer'}`}
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#7A6652]">
                      <span className="font-bold text-[#D94E41] tabular-nums">
                        Lawan #{enemy.slotIndex + 1}
                        {isSelected ? ' · Target Aktif' : ''}
                      </span>
                      <span className="font-bold text-[#4A3728] tabular-nums">Lv.{enemy.level}</span>
                    </div>
                    <div className="font-display text-sm font-bold text-[#4A3728] truncate">
                      {enemy.isBoss ? 'BOS · ' : ''}
                      {enemy.name}
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {enemy.types.map((t) => (
                        <span
                          key={t}
                          className="px-1.5 py-0.5 rounded text-[13px] leading-tight font-bold text-white"
                          style={{ backgroundColor: getTypeBadgeColor(t) }}
                        >
                          {t}
                        </span>
                      ))}
                      <span className="ml-auto text-xs font-semibold text-[#4A3728] tabular-nums">
                        {enemy.status === 'CAUGHT'
                          ? `Tertangkap (${enemy.caughtByName})`
                          : enemy.status === 'FAINTED'
                          ? 'Kalah'
                          : `HP ${enemy.hp}/${enemy.maxHp}`}
                      </span>
                    </div>
                    <div className="h-2 w-full bg-[#EFE6D2] rounded-full overflow-hidden border border-[#D9CCB4]">
                      <div
                        className={`h-full transition-all duration-300 ${
                          hpPct > 50 ? 'bg-[#2F855A]' : hpPct > 20 ? 'bg-[#D97706]' : 'bg-[#D94E41]'
                        }`}
                        style={{ width: `${hpPct}%` }}
                      />
                    </div>
                  </div>
                  <img
                    src={enemy.spritePath}
                    alt={enemy.name}
                    referrerPolicy="no-referrer"
                    className={`w-16 h-16 sm:w-20 sm:h-20 object-contain shrink-0 drop-shadow ${
                      !isActive ? 'opacity-35 grayscale' : ''
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Baris Bawah: 2 Pokémon Tim Pemain (Anda & Rekan) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { role: 'Anda', member: battle.self, active: selfActive, aliveCount: selfAliveCount, isSelf: true },
              { role: 'Rekan', member: battle.partner, active: partnerActive, aliveCount: partnerAliveCount, isSelf: false },
            ].map(({ role, member, active, aliveCount, isSelf }) => {
              const hpPct = active
                ? Math.max(0, Math.min(100, (active.hp / Math.max(1, active.maxHp)) * 100))
                : 0;
              const statusText =
                member.submittedAction === 'READY'
                  ? 'Siap'
                  : member.submittedAction === 'NEED_SWITCH'
                  ? 'Perlu Ganti'
                  : 'Memilih Aksi';

              return (
                <div
                  key={member.uid}
                  className={`flex items-center gap-3 p-2.5 rounded-xl bg-[#F7F1E3]/95 border shadow-sm ${
                    isSelf ? 'border-[#2F855A]' : 'border-[#D9CCB4]'
                  }`}
                >
                  {active && (
                    <img
                      src={active.spritePath}
                      alt={active.name}
                      referrerPolicy="no-referrer"
                      className={`w-16 h-16 sm:w-20 sm:h-20 object-contain shrink-0 drop-shadow ${
                        active.hp <= 0 ? 'opacity-35 grayscale' : ''
                      }`}
                    />
                  )}
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className={`font-bold truncate ${isSelf ? 'text-[#2F855A]' : 'text-[#4A3728]'}`}>
                        {role}: {member.displayName}
                      </span>
                      <span className="text-[#7A6652] font-semibold tabular-nums shrink-0">
                        Tim {aliveCount}/{member.team.length} · {statusText}
                      </span>
                    </div>
                    {active && (
                      <>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-display text-sm font-bold text-[#4A3728] truncate">
                            {active.name}
                          </span>
                          <span className="text-xs font-bold text-[#4A3728] tabular-nums shrink-0">
                            Lv.{active.level}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          {active.types.map((t) => (
                            <span
                              key={t}
                              className="px-1.5 py-0.5 rounded text-[13px] leading-tight font-bold text-white"
                              style={{ backgroundColor: getTypeBadgeColor(t) }}
                            >
                              {t}
                            </span>
                          ))}
                          <span className="ml-auto text-xs font-semibold text-[#4A3728] tabular-nums">
                            HP {active.hp}/{active.maxHp}
                          </span>
                        </div>
                        <div className="h-2 w-full bg-[#EFE6D2] rounded-full overflow-hidden border border-[#D9CCB4]">
                          <div
                            className={`h-full transition-all duration-300 ${
                              hpPct > 50 ? 'bg-[#2F855A]' : hpPct > 20 ? 'bg-[#D97706]' : 'bg-[#D94E41]'
                            }`}
                            style={{ width: `${hpPct}%` }}
                          />
                        </div>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Panel Log & Aksi */}
        <div className="p-3 sm:p-4 bg-[#F7F1E3] border-t border-[#D9CCB4] space-y-3">
          <div className="px-3.5 py-2.5 rounded-xl bg-[#EFE6D2] border border-[#D9CCB4] text-xs sm:text-sm font-medium text-[#4A3728]">
            {battle.logMessage}
          </div>

          {isEnded ? (
            <div className="p-4 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                    didWin
                      ? 'bg-[#2F855A]/15 text-[#2F855A]'
                      : didFlee
                      ? 'bg-[#D97706]/15 text-[#D97706]'
                      : 'bg-[#D94E41]/15 text-[#D94E41]'
                  }`}
                >
                  {didWin ? <Trophy className="w-6 h-6" /> : <Shield className="w-6 h-6" />}
                </div>
                <div className="space-y-0.5">
                  <div className="font-display text-base font-bold text-[#4A3728]">
                    {didWin
                      ? 'Kemenangan Tim Battle!'
                      : didFlee
                      ? 'Keluar dari Tim Battle'
                      : 'Tim Kelelahan'}
                  </div>
                  <div className="text-xs text-[#7A6652] tabular-nums">
                    {battle.endReason}
                    {didWin && (
                      <>
                        {' · '}Hadiah Anda: +{battle.self.expGained} EXP &amp; +{battle.self.coinsGained} Koin
                      </>
                    )}
                  </div>
                  {battle.self.caughtEnemies.length > 0 && (
                    <div className="text-xs font-semibold text-[#2F855A]">
                      Berhasil menangkap:{' '}
                      {battle.self.caughtEnemies
                        .map((c) => `${POKEMON_SPECIES[c.speciesId]?.name || c.speciesId} Lv.${c.level}`)
                        .join(', ')}
                    </div>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onCloseEnded();
                }}
                className="px-5 py-2.5 rounded-xl bg-[#2F855A] text-white text-sm font-semibold hover:bg-[#276749] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Kembali ke Peta
              </button>
            </div>
          ) : waitingPartner || allSelfFainted ? (
            <div className="p-4 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] text-center text-sm font-semibold text-[#7A6652]">
              {allSelfFainted
                ? `Seluruh Pokémon Anda pingsan. Menunggu ${battle.partner.displayName} menyelesaikan ronde...`
                : `Aksi terkunci! Menunggu ${battle.partner.displayName} memilih langkahnya...`}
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
                        <div className="text-xs text-[#7A6652] tabular-nums">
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
              {/* Pemilih Target Musuh + Tab Aksi */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#7A6652]">
                    <Crosshair className="w-3.5 h-3.5 text-[#D94E41]" />
                    <span>Target:</span>
                  </span>
                  {battle.enemies.map((e) => {
                    const active = e.status === 'ACTIVE';
                    const selected = targetIdx === e.slotIndex && active;
                    return (
                      <button
                        key={e.slotIndex}
                        type="button"
                        disabled={!active}
                        onClick={() => {
                          soundEngine.playClick();
                          setTargetIdx(e.slotIndex);
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                          selected
                            ? 'bg-[#D94E41] border-[#D94E41] text-white'
                            : 'bg-[#FFFDF8] border-[#D9CCB4] text-[#4A3728] hover:border-[#D94E41]'
                        }`}
                      >
                        #{e.slotIndex + 1} {e.name}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-1 p-1 bg-[#EFE6D2] rounded-xl border border-[#D9CCB4]">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setSubTab('MOVES');
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${
                      subTab === 'MOVES'
                        ? 'bg-[#FFFDF8] text-[#4A3728] shadow-sm'
                        : 'text-[#7A6652] hover:text-[#4A3728]'
                    }`}
                  >
                    4 Jurus
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setSubTab('BALLS');
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${
                      subTab === 'BALLS'
                        ? 'bg-[#FFFDF8] text-[#4A3728] shadow-sm'
                        : 'text-[#7A6652] hover:text-[#4A3728]'
                    }`}
                  >
                    Tas Bola
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setSubTab('SWITCH');
                    }}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${
                      subTab === 'SWITCH'
                        ? 'bg-[#FFFDF8] text-[#4A3728] shadow-sm'
                        : 'text-[#7A6652] hover:text-[#4A3728]'
                    }`}
                  >
                    <ArrowLeftRight className="w-3.5 h-3.5 text-[#2F855A]" />
                    <span>Ganti</span>
                  </button>
                </div>
              </div>

              {subTab === 'MOVES' && selfActive ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {selfActive.moves.map((move, idx) => {
                    const eff = selectedEnemy
                      ? computePvpEffectiveness(move.type, selectedEnemy.types)
                      : { multiplier: 1, label: '' };
                    return (
                      <button
                        key={move.id}
                        type="button"
                        onClick={() => {
                          soundEngine.playClick();
                          onSelectMove(idx, targetIdx);
                        }}
                        className="p-3 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] hover:border-[#D94E41] text-left transition-colors cursor-pointer space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-display text-sm font-bold text-[#4A3728] truncate">
                            {move.name}
                          </span>
                          <span
                            className="px-2 py-0.5 rounded text-xs font-bold text-white shrink-0"
                            style={{ backgroundColor: getTypeBadgeColor(move.type) }}
                          >
                            {move.type}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-xs text-[#7A6652] tabular-nums">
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
              ) : subTab === 'BALLS' ? (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {BALL_ORDER.map((ballId) => {
                    const ball = POKE_BALLS[ballId];
                    const count = battle.self.balls[ballId] || 0;
                    const targetActive = selectedEnemy && selectedEnemy.status === 'ACTIVE';
                    const hpRatio = targetActive
                      ? selectedEnemy.hp / Math.max(1, selectedEnemy.maxHp)
                      : 1;
                    const canCatchNow = targetActive && hpRatio <= ball.catchThreshold;

                    return (
                      <button
                        key={ballId}
                        type="button"
                        disabled={count <= 0 || !targetActive}
                        onClick={() => {
                          soundEngine.playBallThrow();
                          onThrowBall(ballId, targetIdx);
                        }}
                        className="p-3 rounded-xl bg-[#FFFDF8] border border-[#D9CCB4] hover:border-[#2F855A] disabled:opacity-45 disabled:cursor-not-allowed text-left transition-colors cursor-pointer space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-display text-sm font-bold text-[#4A3728]">
                            {ball.name}
                          </span>
                          <span className="text-xs font-bold text-[#4A3728] tabular-nums">
                            ×{count}
                          </span>
                        </div>
                        <div className="text-xs text-[#7A6652] tabular-nums">
                          Syarat Tangkap: HP &le; {Math.round(ball.catchThreshold * 100)}%
                        </div>
                        <div
                          className={`text-xs font-semibold flex items-center gap-1 ${
                            canCatchNow ? 'text-[#2F855A]' : 'text-[#D97706]'
                          }`}
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>
                            {canCatchNow ? '100% Tertangkap!' : 'Lemahkan target dulu'}
                          </span>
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
                          <div className="text-xs text-[#7A6652] tabular-nums">
                            {isActive
                              ? 'Sedang Bertarung'
                              : p.hp <= 0
                              ? 'Pingsan'
                              : `HP ${p.hp}/${p.maxHp}`}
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
