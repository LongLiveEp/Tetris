const OST_URL = '/The_Golden_Goal.mp3';

class ChiptuneSoundEngine {
  private ctx: AudioContext | null = null;
  private sfxEnabled = true;
  private musicEnabled = true;
  private ostAudio: HTMLAudioElement | null = null;
  private ostVolume = 0.45;

  private ensureContext(): AudioContext | null {
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private ensureOst(): HTMLAudioElement | null {
    if (typeof window === 'undefined') return null;
    if (!this.ostAudio) {
      const audio = new Audio(OST_URL);
      audio.loop = true;
      audio.preload = 'auto';
      audio.volume = this.ostVolume;
      this.ostAudio = audio;
    }
    return this.ostAudio;
  }

  public isEnabled(): boolean {
    return this.sfxEnabled;
  }

  public toggle(): boolean {
    this.sfxEnabled = !this.sfxEnabled;
    return this.sfxEnabled;
  }

  public isMusicEnabled(): boolean {
    return this.musicEnabled;
  }

  public getMusicVolume(): number {
    return this.ostVolume;
  }

  public setMusicVolume(vol: number): void {
    this.ostVolume = Math.max(0, Math.min(1, vol));
    if (this.ostAudio) {
      this.ostAudio.volume = this.ostVolume;
    }
  }

  public setMusicEnabled(next: boolean): void {
    this.musicEnabled = next;
    if (next) {
      this.startMusic();
    } else {
      this.stopMusic();
    }
  }

  public startMusic(): void {
    if (!this.musicEnabled) return;
    const audio = this.ensureOst();
    if (!audio) return;
    if (audio.paused) {
      const playPromise = audio.play();
      if (playPromise) {
        playPromise.catch(() => {
          // Browser blocked autoplay until first user gesture; tryUnlockMusic handles it.
        });
      }
    }
  }

  public tryUnlockMusic(): void {
    if (!this.musicEnabled) return;
    this.startMusic();
  }

  public stopMusic(): void {
    if (this.ostAudio && !this.ostAudio.paused) {
      this.ostAudio.pause();
    }
  }

  private chipTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'square',
    vol = 0.06,
    delay = 0
  ): void {
    if (!this.sfxEnabled) return;
    const c = this.ensureContext();
    if (!c) return;
    const t = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(t);
    osc.stop(t + duration + 0.015);
  }

  public whistle(pattern: 'kickoff' | 'fulltime' = 'kickoff'): void {
    if (!this.sfxEnabled) return;
    const c = this.ensureContext();
    if (!c) return;
    const bursts =
      pattern === 'fulltime'
        ? [
            { d: 0.14, at: 0 },
            { d: 0.14, at: 0.22 },
            { d: 0.48, at: 0.46 },
          ]
        : [{ d: 0.36, at: 0 }];

    bursts.forEach((b) => {
      const t = c.currentTime + b.at;
      const osc = c.createOscillator();
      const lfo = c.createOscillator();
      const lfoGain = c.createGain();
      const gain = c.createGain();

      osc.type = 'square';
      osc.frequency.setValueAtTime(2480, t);
      lfo.frequency.setValueAtTime(34, t);
      lfoGain.gain.setValueAtTime(140, t);

      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.05, t + 0.015);
      gain.gain.setValueAtTime(0.045, t + Math.max(0.02, b.d - 0.04));
      gain.gain.exponentialRampToValueAtTime(0.0001, t + b.d);

      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(t);
      lfo.start(t);
      osc.stop(t + b.d + 0.02);
      lfo.stop(t + b.d + 0.02);
    });
  }

  public crowdCheer(duration = 0.85, vol = 0.08): void {
    if (!this.sfxEnabled) return;
    const c = this.ensureContext();
    if (!c) return;
    const bufferSize = Math.floor(c.sampleRate * duration);
    const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
    const data = buffer.getChannelData(0);
    let sample = 0;
    for (let i = 0; i < bufferSize; i++) {
      if (i % 6 === 0) sample = Math.random() * 2 - 1;
      data[i] = sample;
    }

    const noise = c.createBufferSource();
    noise.buffer = buffer;

    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(920, c.currentTime);
    filter.frequency.exponentialRampToValueAtTime(1550, c.currentTime + duration * 0.45);
    filter.Q.value = 1.4;

    const gain = c.createGain();
    const t = c.currentTime;
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    noise.start(t);
  }

  public menuSelect(): void {
    this.chipTone(660, 0.06, 'square', 0.045, 0);
    this.chipTone(880, 0.09, 'square', 0.045, 0.05);
  }

  public move(): void {
    this.chipTone(260, 0.03, 'square', 0.03);
  }

  public rotate(): void {
    this.chipTone(440, 0.04, 'square', 0.04, 0);
    this.chipTone(587, 0.04, 'square', 0.035, 0.025);
  }

  public drop(): void {
    this.chipTone(140, 0.06, 'triangle', 0.1, 0);
    this.chipTone(90, 0.07, 'square', 0.04, 0.02);
  }

  public hold(): void {
    this.chipTone(349, 0.05, 'square', 0.04);
  }

  public clear(lines: number): void {
    const arpeggio = [523.25, 659.25, 783.99, 1046.5];
    for (let i = 0; i < Math.min(lines, 4); i++) {
      this.chipTone(arpeggio[i], 0.11, 'square', 0.055, i * 0.05);
    }
    if (lines === 4) {
      this.crowdCheer(1.05, 0.095);
      this.chipTone(1318.5, 0.24, 'square', 0.06, 0.22);
    } else if (lines >= 2) {
      this.crowdCheer(0.55, 0.065);
    }
  }

  public goal(): void {
    this.crowdCheer(0.95, 0.09);
    this.chipTone(523.25, 0.1, 'square', 0.06, 0);
    this.chipTone(659.25, 0.1, 'square', 0.06, 0.09);
    this.chipTone(783.99, 0.1, 'square', 0.06, 0.18);
    this.chipTone(1046.5, 0.26, 'square', 0.065, 0.27);
  }

  public gameover(): void {
    this.chipTone(392, 0.16, 'square', 0.055, 0);
    this.chipTone(349, 0.16, 'square', 0.055, 0.17);
    this.chipTone(311, 0.18, 'square', 0.055, 0.34);
    this.chipTone(261, 0.42, 'square', 0.06, 0.52);
  }
}

export const soundEngine = new ChiptuneSoundEngine();
