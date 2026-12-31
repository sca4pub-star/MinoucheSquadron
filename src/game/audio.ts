/* ------------------------------------------------------------------ */
/*  Whisker Squadron — tiny WebAudio synth (no audio files, offline)   */
/* ------------------------------------------------------------------ */

import { loadMuted, writeMuted } from "./config";

type SoundName =
  | "shoot"
  | "eshoot"
  | "hit"
  | "explode"
  | "bigExplode"
  | "power"
  | "bomb"
  | "level"
  | "boss"
  | "ui"
  | "gameover";

class AudioKit {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private lastPlay = new Map<SoundName, number>();
  muted = loadMuted();

  /** Must be called from a user gesture at least once. */
  ensure(): void {
    if (this.ctx) {
      if (this.ctx.state === "suspended") void this.ctx.resume();
      return;
    }
    try {
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return;
      this.ctx = new Ctor();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.9;
      this.master.connect(this.ctx.destination);

      const len = this.ctx.sampleRate * 1;
      this.noiseBuffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    } catch {
      this.ctx = null;
    }
  }

  toggleMuted(): boolean {
    this.muted = !this.muted;
    writeMuted(this.muted);
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.9, this.ctx.currentTime, 0.02);
    }
    if (!this.muted) {
      this.ensure();
      this.play("ui");
    }
    return this.muted;
  }

  private throttle(name: SoundName, ms: number): boolean {
    const now = performance.now();
    const last = this.lastPlay.get(name) ?? -Infinity;
    if (now - last < ms) return true;
    this.lastPlay.set(name, now);
    return false;
  }

  private tone(opts: {
    freq: number;
    freq2?: number;
    dur: number;
    type?: OscillatorType;
    vol?: number;
    delay?: number;
  }): void {
    if (!this.ctx || !this.master || this.muted) return;
    const { freq, freq2, dur, type = "triangle", vol = 0.12, delay = 0 } = opts;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (freq2 !== undefined) osc.frequency.exponentialRampToValueAtTime(Math.max(20, freq2), t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  private noise(opts: { dur: number; vol?: number; from?: number; to?: number; delay?: number }): void {
    if (!this.ctx || !this.master || !this.noiseBuffer || this.muted) return;
    const { dur, vol = 0.2, from = 1600, to = 120, delay = 0 } = opts;
    const t0 = this.ctx.currentTime + delay;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;
    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(from, t0);
    filter.frequency.exponentialRampToValueAtTime(Math.max(40, to), t0 + dur);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter).connect(gain).connect(this.master);
    src.start(t0);
    src.stop(t0 + dur + 0.05);
  }

  play(name: SoundName): void {
    if (this.muted) return;
    this.ensure();
    if (!this.ctx) return;

    switch (name) {
      case "shoot":
        if (this.throttle("shoot", 45)) return;
        this.tone({ freq: 760, freq2: 340, dur: 0.09, type: "triangle", vol: 0.045 });
        break;
      case "eshoot":
        if (this.throttle("eshoot", 90)) return;
        this.tone({ freq: 320, freq2: 150, dur: 0.13, type: "sawtooth", vol: 0.028 });
        break;
      case "hit":
        this.noise({ dur: 0.32, vol: 0.26, from: 1100, to: 90 });
        this.tone({ freq: 210, freq2: 48, dur: 0.32, type: "square", vol: 0.1 });
        break;
      case "explode":
        if (this.throttle("explode", 40)) return;
        this.noise({ dur: 0.38, vol: 0.2, from: 1900, to: 110 });
        this.tone({ freq: 150, freq2: 42, dur: 0.34, type: "triangle", vol: 0.12 });
        break;
      case "bigExplode":
        this.noise({ dur: 0.85, vol: 0.3, from: 2400, to: 60 });
        this.tone({ freq: 120, freq2: 28, dur: 0.8, type: "sine", vol: 0.22 });
        this.tone({ freq: 90, freq2: 30, dur: 0.7, type: "triangle", vol: 0.14, delay: 0.05 });
        break;
      case "power":
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
          this.tone({ freq: f, dur: 0.22, type: "triangle", vol: 0.1, delay: i * 0.07 })
        );
        break;
      case "bomb":
        this.noise({ dur: 0.75, vol: 0.32, from: 3200, to: 70 });
        this.tone({ freq: 96, freq2: 26, dur: 0.75, type: "sine", vol: 0.26 });
        break;
      case "level":
        [392.0, 523.25, 659.25, 783.99].forEach((f, i) =>
          this.tone({ freq: f, dur: 0.5, type: "triangle", vol: 0.11, delay: i * 0.11 })
        );
        break;
      case "boss":
        this.tone({ freq: 196, freq2: 130, dur: 0.7, type: "sawtooth", vol: 0.09 });
        this.tone({ freq: 155.56, freq2: 98, dur: 0.9, type: "sawtooth", vol: 0.08, delay: 0.18 });
        this.noise({ dur: 0.9, vol: 0.1, from: 500, to: 120 });
        break;
      case "ui":
        this.tone({ freq: 620, freq2: 880, dur: 0.08, type: "triangle", vol: 0.07 });
        break;
      case "gameover":
        [392.0, 329.63, 261.63, 196.0].forEach((f, i) =>
          this.tone({ freq: f, dur: 0.55, type: "triangle", vol: 0.11, delay: i * 0.22 })
        );
        break;
    }
  }
}

export const audio = new AudioKit();
