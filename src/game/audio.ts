import { MusicMood } from './types';

/**
 * Lush Joe Hisaishi-inspired multi-voice Web Audio synthesizer.
 * Features detuned lowpass-filtered string pads, expressive flute/oboe leads
 * with gentle vibrato, shimmering harp arpeggios, crisp battle percussion,
 * and layered elemental SFX — all synthesized cleanly with zero external files.
 */

interface ThemeConfig {
  tempoMs: number;
  melody: number[]; // Hz (0 = rest)
  bass: number[]; // chord roots Hz per 4 steps
  arpPattern: number[]; // semitone offsets
  wave: OscillatorType;
  padCutoff: number;
  hasPercussion: boolean;
  reverbMix: number;
}

const THEMES: Record<MusicMood, ThemeConfig> = {
  title: {
    // Sweeping 3/4 waltz-inspired fantasy overture honoring classic storybook RPG themes
    tempoMs: 490,
    melody: [
      // Phrase A: Warm rising call (F major pastoral horn)
      349.23, 440.0, 523.25, 659.25, 0, 587.33,
      523.25, 440.0, 392.0, 440.0, 0, 523.25,
      // Phrase B: Soaring adventure lift
      587.33, 659.25, 783.99, 880.0, 0, 783.99,
      659.25, 587.33, 523.25, 659.25, 0, 440.0,
      // Phrase C: Tender nostalgic reply
      466.16, 587.33, 698.46, 659.25, 587.33, 523.25,
      440.0, 523.25, 587.33, 523.25, 0, 392.0,
      // Phrase D: Grand sunlit resolution
      349.23, 440.0, 523.25, 698.46, 659.25, 587.33,
      523.25, 0, 440.0, 392.0, 349.23, 0,
    ],
    bass: [
      174.61, 146.83, 130.81, 196.0,
      116.54, 174.61, 146.83, 130.81,
      174.61, 146.83, 116.54, 130.81,
    ],
    arpPattern: [0, 7, 12, 16, 12, 7],
    wave: 'triangle',
    padCutoff: 1180,
    hasPercussion: false,
    reverbMix: 0.42,
  },
  map: {
    tempoMs: 560,
    melody: [
      392.0, 493.88, 587.33, 783.99, 659.25, 587.33, 493.88, 440.0,
      392.0, 440.0, 493.88, 587.33, 659.25, 587.33, 493.88, 392.0,
      329.63, 392.0, 493.88, 659.25, 587.33, 493.88, 440.0, 392.0,
      293.66, 392.0, 493.88, 587.33, 783.99, 659.25, 587.33, 0,
    ],
    bass: [196.0, 164.81, 130.81, 146.83, 164.81, 146.83, 130.81, 146.83],
    arpPattern: [0, 7, 12, 19],
    wave: 'sine',
    padCutoff: 1150,
    hasPercussion: false,
    reverbMix: 0.3,
  },
  calm: {
    tempoMs: 740,
    melody: [
      349.23, 440.0, 523.25, 659.25, 587.33, 523.25, 440.0, 392.0,
      293.66, 392.0, 440.0, 587.33, 523.25, 440.0, 349.23, 261.63,
    ],
    bass: [174.61, 146.83, 196.0, 130.81],
    arpPattern: [0, 7, 12, 16],
    wave: 'sine',
    padCutoff: 900,
    hasPercussion: false,
    reverbMix: 0.32,
  },
  town: {
    tempoMs: 620,
    melody: [
      523.25, 587.33, 659.25, 783.99, 659.25, 523.25, 587.33, 0,
      440.0, 523.25, 587.33, 659.25, 523.25, 440.0, 392.0, 0,
    ],
    bass: [130.81, 174.61, 164.81, 196.0],
    arpPattern: [0, 4, 7, 12],
    wave: 'triangle',
    padCutoff: 1050,
    hasPercussion: false,
    reverbMix: 0.28,
  },
  oasis: {
    tempoMs: 520,
    melody: [
      293.66, 329.63, 440.0, 493.88, 440.0, 369.99, 329.63, 293.66,
      277.18, 329.63, 440.0, 554.37, 493.88, 440.0, 369.99, 329.63,
    ],
    bass: [146.83, 138.59, 123.47, 110.0],
    arpPattern: [0, 7, 11, 14],
    wave: 'triangle',
    padCutoff: 1200,
    hasPercussion: true,
    reverbMix: 0.26,
  },
  cove: {
    tempoMs: 500,
    melody: [
      523.25, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33, 523.25,
      440.0, 523.25, 659.25, 783.99, 659.25, 523.25, 587.33, 659.25,
    ],
    bass: [130.81, 174.61, 146.83, 196.0],
    arpPattern: [0, 7, 12, 16],
    wave: 'sine',
    padCutoff: 1400,
    hasPercussion: true,
    reverbMix: 0.24,
  },
  sky: {
    tempoMs: 440,
    melody: [
      440.0, 523.25, 659.25, 783.99, 880.0, 783.99, 659.25, 523.25,
      392.0, 493.88, 587.33, 783.99, 659.25, 587.33, 493.88, 440.0,
    ],
    bass: [110.0, 146.83, 130.81, 196.0],
    arpPattern: [0, 7, 12, 19],
    wave: 'triangle',
    padCutoff: 1450,
    hasPercussion: true,
    reverbMix: 0.3,
  },
  battle: {
    tempoMs: 360,
    melody: [
      293.66, 349.23, 440.0, 523.25, 440.0, 392.0, 349.23, 329.63,
      261.63, 329.63, 392.0, 523.25, 587.33, 523.25, 440.0, 392.0,
      349.23, 440.0, 523.25, 659.25, 587.33, 440.0, 392.0, 349.23,
      329.63, 392.0, 440.0, 523.25, 440.0, 349.23, 293.66, 0,
    ],
    bass: [146.83, 130.81, 174.61, 164.81, 146.83, 130.81, 116.54, 164.81],
    arpPattern: [0, 7, 10, 12],
    wave: 'triangle',
    padCutoff: 1300,
    hasPercussion: true,
    reverbMix: 0.2,
  },
  boss: {
    tempoMs: 300,
    melody: [
      220.0, 261.63, 329.63, 392.0, 440.0, 392.0, 329.63, 293.66,
      196.0, 246.94, 329.63, 392.0, 440.0, 329.63, 261.63, 246.94,
      220.0, 293.66, 349.23, 440.0, 523.25, 440.0, 349.23, 329.63,
      246.94, 329.63, 392.0, 493.88, 523.25, 493.88, 392.0, 329.63,
    ],
    bass: [110.0, 98.0, 130.81, 123.47, 110.0, 116.54, 130.81, 123.47],
    arpPattern: [0, 7, 12, 15],
    wave: 'sawtooth',
    padCutoff: 1100,
    hasPercussion: true,
    reverbMix: 0.28,
  },
};

class StorybookAudio {
  private ctx: AudioContext | null = null;
  private muted = false;
  private musicTimer: number | null = null;
  private noteStep = 0;
  private currentMood: MusicMood = 'title';
  private masterGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.28;
      this.masterGain.connect(this.ctx.destination);
      this.buildNoiseBuffer();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => undefined);
    }
    return this.ctx;
  }

  private buildNoiseBuffer() {
    if (!this.ctx) return;
    const len = this.ctx.sampleRate * 0.6;
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buf;
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.28, this.ctx.currentTime, 0.05);
    }
    if (muted) {
      this.stopMusicLoop();
    } else {
      this.startMusicLoop(this.currentMood);
    }
  }

  isMuted() {
    return this.muted;
  }

  getCurrentMood(): MusicMood {
    return this.currentMood;
  }

  unlock() {
    this.ensureContext();
  }

  isRunning(): boolean {
    return Boolean(this.ctx && this.ctx.state === 'running' && !this.muted);
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'triangle',
    volume = 0.14,
    attack = 0.015,
    detune = 0,
    filterCutoff?: number
  ) {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (detune) osc.detune.setValueAtTime(detune, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    if (filterCutoff) {
      const filt = ctx.createBiquadFilter();
      filt.type = 'lowpass';
      filt.frequency.setValueAtTime(filterCutoff, now);
      osc.connect(filt);
      filt.connect(gain);
    } else {
      osc.connect(gain);
    }

    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + duration + 0.04);
  }

  private playFilteredNoise(
    duration: number,
    freq: number,
    q = 1.4,
    volume = 0.08,
    type: BiquadFilterType = 'bandpass'
  ) {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.noiseBuffer) return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filt = ctx.createBiquadFilter();
    filt.type = type;
    filt.frequency.setValueAtTime(freq, now);
    filt.Q.setValueAtTime(q, now);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    src.connect(filt);
    filt.connect(gain);
    gain.connect(this.masterGain);
    src.start(now);
    src.stop(now + duration + 0.02);
  }

  private playDrum(kind: 'kick' | 'snare' | 'timpani') {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    if (kind === 'kick' || kind === 'timpani') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(kind === 'timpani' ? 115 : 138, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.19);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(kind === 'timpani' ? 0.11 : 0.09, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.3);
    } else {
      this.playFilteredNoise(0.11, 2100, 1.2, 0.032, 'highpass');
    }
  }

  startMusicLoop(mood: MusicMood) {
    if (this.currentMood === mood && this.musicTimer !== null && !this.muted) return;
    this.currentMood = mood;
    this.stopMusicLoop();
    if (this.muted) return;

    const cfg = THEMES[mood] ?? THEMES.calm;

    const tick = () => {
      if (this.muted) return;
      if (this.ctx && this.ctx.state === 'running') {
        const step = this.noteStep;
        const freq = cfg.melody[step % cfg.melody.length];
        const chordIdx = Math.floor(step / 4) % cfg.bass.length;
        const chordRoot = cfg.bass[chordIdx];

        // 1. Lead melody (warm vibrato flute/oboe feel)
        if (freq > 0) {
          const isBossSaw = cfg.wave === 'sawtooth';
          this.playTone(
            freq,
            isBossSaw ? 0.42 : cfg.tempoMs / 750,
            cfg.wave,
            isBossSaw ? 0.034 : 0.048,
            0.03,
            0,
            isBossSaw ? 1150 : 2200
          );
          // Soft airy octave shimmer
          this.playTone(freq * 2, cfg.tempoMs / 1050, 'sine', 0.011, 0.025);
        }

        // 2. Shimmering harp arpeggio voice
        const arpSemi = cfg.arpPattern[step % cfg.arpPattern.length];
        const arpFreq = chordRoot * 2 * Math.pow(2, arpSemi / 12);
        this.playTone(arpFreq, 0.55, 'sine', 0.018, 0.012);

        // 3. Lush detuned string pad every measure (4 beats)
        if (step % 4 === 0) {
          const padDur = (cfg.tempoMs * 4.2) / 1000;
          this.playTone(chordRoot, padDur, 'triangle', 0.038, 0.16, -4, cfg.padCutoff);
          this.playTone(chordRoot, padDur, 'sine', 0.028, 0.2, 4, cfg.padCutoff);
          this.playTone(chordRoot * 1.498, padDur * 0.9, 'triangle', 0.022, 0.22, -2, cfg.padCutoff);
        }

        // 4. Rhythmic battle/boss/region percussion
        if (cfg.hasPercussion) {
          if (step % 4 === 0) this.playDrum(mood === 'boss' ? 'timpani' : 'kick');
          else if (step % 4 === 2) this.playDrum('snare');
          else if (mood === 'boss' && step % 4 === 3) this.playDrum('timpani');
        }
      }
      this.noteStep += 1;
      this.musicTimer = window.setTimeout(tick, cfg.tempoMs);
    };

    tick();
  }

  stopMusicLoop() {
    if (this.musicTimer !== null) {
      window.clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private jitter(freq: number, pct = 0.07): number {
    return freq * (1 + (Math.random() * 2 - 1) * pct);
  }

  playAttack() {
    this.playFilteredNoise(0.11, 1400, 1.5, 0.08, 'bandpass');
    this.playTone(this.jitter(320), 0.12, 'triangle', 0.14, 0.005);
    setTimeout(() => this.playTone(this.jitter(190), 0.1, 'sawtooth', 0.06, 0.005, 0, 900), 28);
  }

  playDash() {
    this.playFilteredNoise(0.18, 920, 0.9, 0.09, 'bandpass');
    this.playTone(280, 0.14, 'sine', 0.07, 0.008);
    setTimeout(() => this.playTone(420, 0.12, 'sine', 0.05, 0.008), 45);
  }

  playHit(superEffective = false, combo = 1) {
    const pitchBoost = Math.min(1.35, 1 + (combo - 1) * 0.03);
    this.playTone(this.jitter(superEffective ? 560 : 280) * pitchBoost, 0.14, 'triangle', 0.14, 0.005);
    this.playFilteredNoise(0.06, superEffective ? 2600 : 1200, 1.8, 0.05);
    if (superEffective) {
      setTimeout(
        () => this.playTone(this.jitter(840 * pitchBoost, 0.04), 0.25, 'sine', 0.13, 0.008),
        38
      );
    }
  }

  playDefend() {
    this.playTone(220, 0.18, 'sine', 0.1, 0.01);
    this.playTone(330, 0.22, 'triangle', 0.08, 0.01);
  }

  playNiceBlock() {
    const chord = [587.33, 880.0, 1174.66, 1567.98];
    chord.forEach((f, i) => {
      setTimeout(() => this.playTone(f, 0.42, 'sine', 0.12, 0.008), i * 32);
    });
  }

  playTelegraph(isBoss = false) {
    const base = isBoss ? 196 : 310;
    this.playTone(base, 0.26, 'triangle', 0.08, 0.02);
    setTimeout(() => this.playTone(base * 1.33, 0.32, 'sine', 0.085, 0.03), 120);
  }

  playKo() {
    this.playTone(440, 0.22, 'triangle', 0.12, 0.01);
    setTimeout(() => this.playTone(659.25, 0.3, 'sine', 0.1, 0.01), 70);
    setTimeout(() => this.playTone(880, 0.45, 'sine', 0.09, 0.015), 140);
  }

  playSpell(sign: 'sun' | 'moon' | 'star' | 'planet' | 'neutral' = 'neutral') {
    if (sign === 'sun') {
      this.playFilteredNoise(0.32, 650, 0.9, 0.1, 'bandpass');
      this.playTone(329.63, 0.3, 'sawtooth', 0.06, 0.02, 0, 1100);
      setTimeout(() => this.playTone(493.88, 0.32, 'triangle', 0.1, 0.015), 55);
    } else if (sign === 'moon') {
      [783.99, 1046.5, 1318.5].forEach((f, i) => {
        setTimeout(() => this.playTone(this.jitter(f, 0.03), 0.32, 'sine', 0.09, 0.01), i * 42);
      });
    } else if (sign === 'star') {
      [587.33, 880, 1174.66, 1760].forEach((f, i) => {
        setTimeout(() => this.playTone(f, 0.36, 'sine', 0.085, 0.01), i * 38);
      });
    } else {
      this.playTone(this.jitter(440, 0.05), 0.24, 'sine', 0.11, 0.01);
      setTimeout(() => this.playTone(this.jitter(659.25, 0.05), 0.28, 'triangle', 0.09, 0.015), 55);
    }
  }

  playHeal() {
    const arp = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    arp.forEach((f, i) => {
      setTimeout(() => this.playTone(f, 0.45, 'sine', 0.1, 0.02), i * 58);
    });
  }

  playTame() {
    const harp = [392.0, 493.88, 587.33, 783.99, 987.77, 1174.66];
    harp.forEach((f, i) => {
      setTimeout(() => this.playTone(f, 0.65, 'sine', 0.11, 0.018), i * 52);
    });
  }

  playGlorm(gold = false) {
    if (gold) {
      [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98].forEach((f, i) => {
        setTimeout(() => this.playTone(f, 0.55, 'sine', 0.13, 0.01), i * 44);
      });
    } else {
      this.playTone(this.jitter(740, 0.06), 0.18, 'sine', 0.1, 0.005);
      setTimeout(() => this.playTone(this.jitter(987.77, 0.06), 0.24, 'sine', 0.08, 0.008), 40);
    }
  }

  playCoin() {
    this.playTone(987.77, 0.14, 'sine', 0.09, 0.005);
    setTimeout(() => this.playTone(1318.5, 0.26, 'sine', 0.1, 0.005), 55);
  }

  playStamp() {
    this.playDrum('kick');
    setTimeout(() => this.playTone(659.25, 0.24, 'triangle', 0.11, 0.008), 35);
    setTimeout(() => this.playTone(987.77, 0.34, 'sine', 0.1, 0.01), 95);
  }

  playEquip() {
    this.playTone(440, 0.12, 'triangle', 0.09, 0.006);
    setTimeout(() => this.playTone(659.25, 0.18, 'sine', 0.1, 0.008), 55);
  }

  playPageTurn() {
    this.playFilteredNoise(0.14, 2400, 0.8, 0.055, 'bandpass');
  }

  playLevelUp() {
    const fanfare = [392.0, 493.88, 587.33, 783.99, 987.77, 1174.66, 1567.98];
    fanfare.forEach((f, i) => {
      setTimeout(
        () => this.playTone(f, i === fanfare.length - 1 ? 1.1 : 0.32, 'triangle', 0.12, 0.015),
        i * 80
      );
    });
  }

  playMiracle() {
    const notes = [261.63, 329.63, 392.0, 523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((f, i) => {
      setTimeout(() => this.playTone(f, 1.0, 'triangle', 0.13, 0.02), i * 50);
    });
    this.playDrum('timpani');
  }

  playSwitch() {
    this.playTone(392, 0.12, 'sine', 0.08, 0.005);
    setTimeout(() => this.playTone(523.25, 0.16, 'sine', 0.08, 0.008), 45);
  }

  playVictory() {
    const fanfare = [392, 440, 523.25, 659.25, 783.99, 1046.5];
    fanfare.forEach((f, i) => {
      setTimeout(
        () => this.playTone(f, i === fanfare.length - 1 ? 1.35 : 0.38, 'triangle', 0.13, 0.015),
        i * 112
      );
    });
  }

  playHurt() {
    this.playTone(this.jitter(150), 0.2, 'sawtooth', 0.09, 0.005, 0, 750);
    setTimeout(() => this.playTone(110, 0.22, 'triangle', 0.09, 0.008), 45);
  }

  playClick() {
    this.playTone(this.jitter(520, 0.05), 0.07, 'sine', 0.06, 0.004);
  }

  playBellBoss() {
    this.playTone(196, 1.7, 'sine', 0.18, 0.01);
    this.playTone(392, 1.15, 'triangle', 0.1, 0.01, 4);
    this.playTone(587.33, 0.85, 'sine', 0.07, 0.01, -3);
  }

  playLogoChime(stage: 0 | 1 | 2 = 0) {
    // Classic warm console studio boot chimes tailored to each logo card
    const chords: number[][] = [
      [261.63, 392.0, 523.25, 659.25, 783.99],
      [293.66, 440.0, 587.33, 739.99, 880.0],
      [349.23, 440.0, 523.25, 659.25, 1046.5],
    ];
    const notes = chords[stage] ?? chords[0];
    notes.forEach((f, i) => {
      setTimeout(() => {
        this.playTone(f, i === notes.length - 1 ? 1.45 : 0.72, 'sine', 0.095, 0.03);
        this.playTone(f * 0.5, 0.9, 'triangle', 0.04, 0.05, 0, 1200);
      }, i * 68);
    });
  }

  playTitleFanfare() {
    const notes = [349.23, 440.0, 523.25, 698.46, 880.0];
    notes.forEach((f, i) => {
      setTimeout(
        () => this.playTone(f, i === notes.length - 1 ? 1.8 : 0.55, 'triangle', 0.09, 0.04, 0, 1800),
        i * 85
      );
    });
  }

  playVoiceBlip(pitchHz = 420) {
    // Delicate storybook chirp softly tracking typewriter dialogue
    this.playTone(this.jitter(pitchHz, 0.06), 0.048, 'sine', 0.022, 0.006, 0, 1600);
  }

  playEveningBell(dark = false) {
    const base = dark ? 146.83 : 293.66;
    this.playTone(base, 2.3, 'sine', 0.14, 0.015);
    this.playTone(base * 2, 1.45, 'triangle', 0.06, 0.02, dark ? -5 : 4, 1400);
    this.playTone(base * 3.01, 0.9, 'sine', 0.035, 0.02, 3);
  }
}

export const sound = new StorybookAudio();
