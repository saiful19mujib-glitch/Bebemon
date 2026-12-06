const VOLUME_BOOST_FACTOR = 1.75;
const MAX_SFX_VOLUME = 0.14 * VOLUME_BOOST_FACTOR; // 0.245 (1.75x dari 0.14)
const MAX_BGM_VOLUME = MAX_SFX_VOLUME * 0.85; // 0.20825 (85% dari volume max SFX)
const BGM_SRC = '/assets/aistudio/Musik_Bebemon_7fc6d07b.mp3';
const MASTER_VOLUME_STORAGE_KEY = 'dunia_pokemon_master_volume';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;
  private masterVolume: number = 1;
  private lastFootstepAt: number = 0;
  private bgmAudio: HTMLAudioElement | null = null;
  private bgmStarted: boolean = false;

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem(MASTER_VOLUME_STORAGE_KEY);
        if (saved !== null) {
          const parsed = Number(saved);
          if (Number.isFinite(parsed)) {
            this.masterVolume = Math.max(0, Math.min(1, parsed));
          }
        }
      } catch {
        // ignore storage errors
      }
      this.initBgm();
    }
  }

  private initBgm(): void {
    if (typeof window === 'undefined' || this.bgmAudio) return;
    try {
      this.bgmAudio = new Audio(BGM_SRC);
      this.bgmAudio.loop = true;
      this.bgmAudio.volume = Math.max(0, Math.min(1, MAX_BGM_VOLUME * this.masterVolume));

      const handleFirstGesture = () => {
        this.startBgm();
        window.removeEventListener('click', handleFirstGesture);
        window.removeEventListener('keydown', handleFirstGesture);
        window.removeEventListener('touchstart', handleFirstGesture);
      };
      window.addEventListener('click', handleFirstGesture, { passive: true });
      window.addEventListener('keydown', handleFirstGesture, { passive: true });
      window.addEventListener('touchstart', handleFirstGesture, { passive: true });
    } catch {
      // Abaikan jika inisialisasi awal tertunda
    }
  }

  public startBgm(): void {
    if (this.muted) return;
    if (!this.bgmAudio) {
      this.initBgm();
    }
    if (this.bgmAudio) {
      this.bgmAudio.volume = Math.max(0, Math.min(1, MAX_BGM_VOLUME * this.masterVolume));
      this.bgmAudio.play().catch(() => {});
      this.bgmStarted = true;
    }
  }

  public pauseBgm(): void {
    if (this.bgmAudio) {
      this.bgmAudio.pause();
    }
  }

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (!this.bgmStarted) {
      this.startBgm();
    }
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public getMasterVolume(): number {
    return this.masterVolume;
  }

  public setMasterVolume(level: number): number {
    const clamped = Math.max(0, Math.min(1, Number(level) || 0));
    this.masterVolume = clamped;
    try {
      localStorage.setItem(MASTER_VOLUME_STORAGE_KEY, String(clamped));
    } catch {
      // ignore storage errors
    }
    if (this.bgmAudio) {
      this.bgmAudio.volume = Math.max(0, Math.min(1, MAX_BGM_VOLUME * this.masterVolume));
    }
    return this.masterVolume;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    if (mute) {
      this.pauseBgm();
    } else {
      this.startBgm();
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    if (!this.muted) {
      this.playClick();
    }
    return this.muted;
  }

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume: number = 0.12,
    delay: number = 0,
    slideToFreq?: number
  ): void {
    const ctx = this.ensureContext();
    if (!ctx || this.masterVolume <= 0) return;

    const scaledVolume = Math.max(0.0001, Math.min(1, volume * VOLUME_BOOST_FACTOR * this.masterVolume));
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideToFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideToFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(scaledVolume, now + Math.min(0.015, duration * 0.2));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playClick(): void {
    this.tone(620, 0.06, 'triangle', 0.1, 0, 780);
  }

  public playFootstep(): void {
    const now = performance.now();
    if (now - this.lastFootstepAt < 240) return;
    this.lastFootstepAt = now;
    const pitch = 135 + Math.random() * 25;
    this.tone(pitch, 0.045, 'triangle', 0.05, 0, pitch * 0.7);
  }

  public playPortalChime(): void {
    this.tone(523.25, 0.14, 'sine', 0.11, 0);
    this.tone(659.25, 0.14, 'sine', 0.11, 0.08);
    this.tone(783.99, 0.18, 'sine', 0.12, 0.16);
    this.tone(1046.5, 0.28, 'triangle', 0.1, 0.24);
  }

  public playHarvest(): void {
    this.tone(587.33, 0.09, 'triangle', 0.12, 0);
    this.tone(880, 0.15, 'triangle', 0.13, 0.07);
  }

  public playHeal(): void {
    const notes = [523.25, 587.33, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.tone(n, 0.16, 'sine', 0.11, idx * 0.085);
    });
  }

  public playLevelUp(): void {
    const notes = [440, 554.37, 659.25, 880, 1108.73];
    notes.forEach((n, idx) => {
      this.tone(n, 0.18, 'triangle', 0.13, idx * 0.075);
    });
  }

  public playAttack(power: number = 60): void {
    const base = Math.min(240, Math.max(90, 220 - power * 0.6));
    this.tone(base * 2.1, 0.09, 'sawtooth', 0.11, 0, base * 0.55);
    this.tone(base, 0.18, 'square', 0.1, 0.05, 45);
  }

  public playBattleStart(): void {
    this.tone(330, 0.1, 'square', 0.09, 0);
    this.tone(440, 0.1, 'square', 0.09, 0.09);
    this.tone(587.33, 0.18, 'sawtooth', 0.1, 0.18);
  }

  public playBallThrow(): void {
    this.tone(320, 0.24, 'sine', 0.11, 0, 760);
    this.tone(480, 0.12, 'triangle', 0.08, 0.18, 280);
  }

  public playBallWobble(): void {
    this.tone(260, 0.11, 'triangle', 0.1, 0, 340);
  }

  public playBallCatch(): void {
    this.tone(523.25, 0.12, 'triangle', 0.12, 0);
    this.tone(659.25, 0.12, 'triangle', 0.12, 0.11);
    this.tone(783.99, 0.14, 'triangle', 0.13, 0.22);
    this.tone(1046.5, 0.35, 'sine', 0.14, 0.34);
  }

  public playBallEscape(): void {
    this.tone(420, 0.14, 'sawtooth', 0.09, 0, 180);
    this.tone(240, 0.2, 'triangle', 0.09, 0.1, 140);
  }

  public playVictory(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, idx) => {
      this.tone(n, idx === 4 ? 0.38 : 0.14, 'triangle', 0.12, idx * 0.1);
    });
  }

  public playDefeat(): void {
    const notes = [392, 349.23, 311.13, 261.63];
    notes.forEach((n, idx) => {
      this.tone(n, 0.22, 'sine', 0.11, idx * 0.14);
    });
  }

  public playFaint(): void {
    this.tone(440, 0.24, 'triangle', 0.12, 0, 260);
    this.tone(310, 0.32, 'sine', 0.12, 0.18, 165);
    this.tone(210, 0.48, 'sine', 0.11, 0.42, 95);
  }

  public playImproveCharge(stage: number): void {
    if (stage === 1) {
      this.tone(220, 0.3, 'sine', 0.1, 0, 330);
    } else if (stage === 2) {
      this.tone(330, 0.3, 'triangle', 0.11, 0, 440);
    } else if (stage === 3) {
      this.tone(440, 0.4, 'sawtooth', 0.12, 0, 660);
    } else if (stage === 4) {
      this.tone(660, 0.6, 'triangle', 0.14, 0, 880);
      this.tone(880, 0.6, 'sine', 0.14, 0.1, 1320);
    }
  }

  public playMegaTransform(): void {
    const notes = [587.33, 739.99, 880, 1174.66, 1479.98];
    notes.forEach((n, idx) => {
      this.tone(n, 0.25, 'sawtooth', 0.13, idx * 0.08, n * 1.25);
    });
  }

  public playFusionConverge(): void {
    const notes = [300, 370, 450, 560, 700, 920];
    notes.forEach((n, idx) => {
      this.tone(n, 0.18, 'triangle', 0.12, idx * 0.07, n * 1.5);
    });
  }

  public playHyperBurst(): void {
    const notes = [440, 587.33, 739.99, 987.77, 1174.66, 1479.98];
    notes.forEach((n, idx) => {
      this.tone(n, 0.28, 'sawtooth', 0.12, idx * 0.08, n * 1.15);
    });
  }
}

export const soundEngine = new SoundEngine();

