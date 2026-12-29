// Original procedural Web Audio API sound engine for Chat Chaos.
// Zero external copyrighted audio files; works completely offline.

export type SfxName =
  | 'incoming'
  | 'outgoing'
  | 'typing'
  | 'ping'
  | 'achievement'
  | 'comedy'
  | 'suspense'
  | 'emotional'
  | 'shock'
  | 'ending'
  | 'tap';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private sfxEnabled = true;
  private musicEnabled = false;
  private musicTimer: number | null = null;
  private musicStep = 0;
  private blocked = false;

  private ensureContext(): AudioContext | null {
    if (this.blocked || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      try {
        this.ctx = new AC();
      } catch {
        return null;
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlock(): void {
    this.ensureContext();
  }

  public configure(sfxEnabled: boolean, musicEnabled: boolean): void {
    this.sfxEnabled = sfxEnabled;
    const wasMusic = this.musicEnabled;
    this.musicEnabled = musicEnabled;
    if (musicEnabled && !wasMusic && !this.blocked) {
      this.startAmbient();
    } else if (!musicEnabled && wasMusic) {
      this.stopAmbient();
    }
  }

  public pause(): void {
    this.blocked = true;
    this.stopAmbient();
    if (this.ctx && this.ctx.state === 'running') {
      this.ctx.suspend().catch(() => {});
    }
  }

  public resume(): void {
    this.blocked = false;
    if (this.musicEnabled) {
      this.startAmbient();
    }
  }

  public play(name: SfxName): void {
    if (this.blocked || !this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    switch (name) {
      case 'incoming':
        this.tone(ctx, 540, 720, 0.085, 'sine', 0.075, now);
        this.tone(ctx, 810, 880, 0.07, 'sine', 0.045, now + 0.045);
        break;
      case 'outgoing':
        this.tone(ctx, 360, 560, 0.075, 'triangle', 0.06, now);
        break;
      case 'typing':
        this.tone(ctx, 220 + Math.random() * 80, 180, 0.025, 'sine', 0.02, now);
        break;
      case 'tap':
        this.tone(ctx, 480, 380, 0.035, 'sine', 0.03, now);
        break;
      case 'ping':
        this.tone(ctx, 880, 880, 0.14, 'sine', 0.07, now);
        this.tone(ctx, 1174, 1174, 0.18, 'sine', 0.05, now + 0.07);
        break;
      case 'comedy':
        this.tone(ctx, 392, 587, 0.09, 'triangle', 0.075, now);
        this.tone(ctx, 523, 784, 0.14, 'triangle', 0.08, now + 0.08);
        break;
      case 'shock':
        this.tone(ctx, 210, 110, 0.24, 'sawtooth', 0.05, now);
        this.tone(ctx, 420, 290, 0.18, 'triangle', 0.045, now + 0.03);
        break;
      case 'suspense':
        this.tone(ctx, 98, 92, 0.75, 'sine', 0.07, now);
        this.tone(ctx, 146.8, 138.6, 0.65, 'triangle', 0.035, now + 0.05);
        break;
      case 'emotional':
        this.tone(ctx, 261.63, 261.63, 0.65, 'sine', 0.045, now);
        this.tone(ctx, 329.63, 329.63, 0.65, 'sine', 0.04, now + 0.08);
        this.tone(ctx, 392.0, 392.0, 0.75, 'sine', 0.038, now + 0.16);
        break;
      case 'achievement':
        this.tone(ctx, 523.25, 523.25, 0.12, 'triangle', 0.07, now);
        this.tone(ctx, 659.25, 659.25, 0.12, 'triangle', 0.07, now + 0.08);
        this.tone(ctx, 783.99, 783.99, 0.14, 'triangle', 0.07, now + 0.16);
        this.tone(ctx, 1046.5, 1046.5, 0.34, 'sine', 0.075, now + 0.24);
        break;
      case 'ending':
        this.tone(ctx, 392.0, 392.0, 0.25, 'triangle', 0.06, now);
        this.tone(ctx, 493.88, 493.88, 0.25, 'triangle', 0.055, now + 0.12);
        this.tone(ctx, 587.33, 587.33, 0.45, 'sine', 0.06, now + 0.24);
        break;
    }
  }

  private tone(
    ctx: AudioContext,
    startFreq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType,
    peakGain: number,
    startTime: number
  ): void {
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(startFreq, startTime);
      if (endFreq !== startFreq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), startTime + duration);
      }
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(startTime);
      osc.stop(startTime + duration + 0.02);
    } catch {
      // ignore audio scheduling issues
    }
  }

  private startAmbient(): void {
    if (this.musicTimer !== null || typeof window === 'undefined') return;
    // Soft minimal warm electric-piano arpeggio (gentle, unobtrusive)
    const chords = [
      [261.63, 329.63, 392.0, 493.88], // Cmaj7
      [220.0, 261.63, 329.63, 392.0], // Am7
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [196.0, 246.94, 293.66, 392.0], // G6
    ];
    this.musicTimer = window.setInterval(() => {
      if (!this.musicEnabled) return;
      const ctx = this.ensureContext();
      if (!ctx || ctx.state !== 'running') return;
      const chord = chords[Math.floor(this.musicStep / 4) % chords.length];
      const note = chord[this.musicStep % chord.length];
      this.tone(ctx, note, note, 1.35, 'sine', 0.016, ctx.currentTime);
      this.musicStep += 1;
    }, 1050);
  }

  private stopAmbient(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

export const soundEngine = new SoundEngine();
