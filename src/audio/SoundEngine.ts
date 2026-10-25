/**
 * Web Audio playback for the film: one looping ambience bed and short one-shot
 * cues. Nothing is created until the visitor turns sound on (browsers only
 * allow audio after a user gesture), and everything fades rather than cuts.
 */

export type Cue = "rustle" | "snap" | "splash" | "cheese" | "tiles" | "fire";

const FILES: Record<Cue | "ambience", string> = {
  ambience: "/audio/ambience.mp3",
  rustle: "/audio/rustle.mp3",
  snap: "/audio/snap.mp3",
  splash: "/audio/splash.mp3",
  cheese: "/audio/cheese.mp3",
  tiles: "/audio/tiles.mp3",
  fire: "/audio/fire.mp3",
};

/** Per-cue loudness, after the files themselves were loudness-matched. */
const CUE_GAIN: Record<Cue, number> = {
  rustle: 0.55,
  snap: 0.8,
  splash: 0.9,
  cheese: 0.7,
  tiles: 0.85,
  fire: 0.75,
};

const MASTER = 0.8;

export class SoundEngine {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private ambienceGain!: GainNode;
  private sfx!: GainNode;
  private buffers = new Map<string, AudioBuffer>();
  private loading: Promise<void> | null = null;
  private ambienceSource: AudioBufferSourceNode | null = null;
  private lastCueAt = new Map<Cue, number>();
  enabled = false;

  /** Must be called from a user gesture (click / key press). */
  async enable() {
    if (!this.ctx) this.setup();
    const ctx = this.ctx!;
    this.enabled = true;
    await ctx.resume();
    await this.load();
    if (!this.enabled) return;
    this.startAmbience();
    this.ramp(this.master.gain, MASTER, 0.9);
  }

  disable() {
    this.enabled = false;
    if (!this.ctx) return;
    this.ramp(this.master.gain, 0, 0.35);
    const ctx = this.ctx;
    window.setTimeout(() => {
      if (!this.enabled) ctx.suspend();
    }, 500);
  }

  /** Pause while the tab is hidden, resume when it comes back. */
  setVisible(visible: boolean) {
    if (!this.ctx || !this.enabled) return;
    if (visible) this.ctx.resume();
    else this.ctx.suspend();
  }

  /** Ambience level 0..1, eased so scene changes never jump. */
  setAmbience(level: number) {
    if (!this.ctx) return;
    this.ambienceGain.gain.setTargetAtTime(level, this.ctx.currentTime, 0.6);
  }

  play(cue: Cue, volume = 1) {
    const ctx = this.ctx;
    const buffer = this.buffers.get(cue);
    if (!ctx || !this.enabled || !buffer || ctx.state !== "running") return;
    // Do not stack the same cue when someone scrolls back and forth over it.
    const now = ctx.currentTime;
    if (now - (this.lastCueAt.get(cue) ?? -10) < 0.9) return;
    this.lastCueAt.set(cue, now);

    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const gain = ctx.createGain();
    gain.gain.value = CUE_GAIN[cue] * volume;
    src.connect(gain).connect(this.sfx);
    src.start();
  }

  private setup() {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    this.ctx = ctx;
    this.master = ctx.createGain();
    this.master.gain.value = 0;
    // A gentle limiter keeps overlapping cues from clipping.
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -10;
    limiter.knee.value = 8;
    limiter.ratio.value = 6;
    limiter.attack.value = 0.003;
    limiter.release.value = 0.2;
    this.master.connect(limiter).connect(ctx.destination);
    this.ambienceGain = ctx.createGain();
    this.ambienceGain.gain.value = 0.15;
    this.ambienceGain.connect(this.master);
    this.sfx = ctx.createGain();
    this.sfx.connect(this.master);
  }

  private load() {
    if (!this.loading) {
      const ctx = this.ctx!;
      this.loading = Promise.all(
        Object.entries(FILES).map(async ([name, url]) => {
          try {
            const data = await (await fetch(url)).arrayBuffer();
            this.buffers.set(name, await ctx.decodeAudioData(data));
          } catch {
            // A missing file only silences that one sound.
          }
        }),
      ).then(() => undefined);
    }
    return this.loading;
  }

  private startAmbience() {
    const ctx = this.ctx!;
    const buffer = this.buffers.get("ambience");
    if (this.ambienceSource || !buffer) return;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    // Loop just inside the edges: MP3 encoders pad both ends with silence.
    src.loopStart = 0.04;
    src.loopEnd = buffer.duration - 0.04;
    src.connect(this.ambienceGain);
    src.start();
    this.ambienceSource = src;
  }

  private ramp(param: AudioParam, to: number, seconds: number) {
    const now = this.ctx!.currentTime;
    param.cancelScheduledValues(now);
    param.setValueAtTime(param.value, now);
    param.linearRampToValueAtTime(to, now + seconds);
  }
}
