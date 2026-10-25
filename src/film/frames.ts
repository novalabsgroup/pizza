import type { SequenceName } from "./config";

interface Manifest {
  fps: number;
  sizes: Record<string, number>;
  sequences: Record<string, { frames: number; clips: number[] }>;
}

export interface Sequence {
  name: SequenceName;
  images: (HTMLImageElement | undefined)[];
  /** 1 once the frame is downloaded and decoded, so drawing it never blocks. */
  ready: Uint8Array;
  /** Frame count of each clip, in play order. */
  clips: number[];
}

const ORDER: SequenceName[] = ["1-vine", "2-kitchen"];
const CONCURRENCY = 6;

/**
 * Loads the frame sequences coarse-to-fine (every 8th frame, then every 4th, ...),
 * the vine first, so scrubbing works long before every frame has arrived.
 */
export class FrameStore {
  readonly sequences = new Map<SequenceName, Sequence>();
  private queue: [Sequence, number][] = [];
  private total = 0;
  private done = 0;
  private size: "desktop" | "mobile";
  private aborted = false;

  constructor(
    private onFrame: () => void,
    private onProgress: (share: number) => void,
  ) {
    const shortSide = Math.min(window.screen.width, window.screen.height);
    this.size = shortSide < 768 ? "mobile" : "desktop";
  }

  async load() {
    let manifest: Manifest;
    try {
      manifest = await (await fetch("/frames/manifest.json")).json();
    } catch {
      this.onProgress(1);
      return;
    }
    if (this.aborted) return;

    for (const name of ORDER) {
      const info = manifest.sequences[name];
      if (!info) continue;
      const seq: Sequence = {
        name,
        images: new Array(info.frames),
        ready: new Uint8Array(info.frames),
        clips: info.clips,
      };
      this.sequences.set(name, seq);
      const seen = new Uint8Array(info.frames);
      for (const step of [8, 4, 2, 1]) {
        for (let i = 0; i < info.frames; i += step) {
          if (!seen[i]) {
            seen[i] = 1;
            this.queue.push([seq, i]);
          }
        }
      }
    }
    this.total = this.queue.length;
    for (let c = 0; c < CONCURRENCY; c++) this.next();
  }

  dispose() {
    this.aborted = true;
    this.queue.length = 0;
  }

  private next() {
    const job = this.queue.shift();
    if (!job || this.aborted) return;
    const [seq, i] = job;
    const img = new Image();
    img.src = `/frames/${seq.name}/${this.size}/${String(i + 1).padStart(4, "0")}.webp`;
    seq.images[i] = img;
    img
      .decode()
      .then(() => {
        seq.ready[i] = 1;
        this.onFrame();
      })
      .catch(() => {})
      .finally(() => {
        this.done++;
        this.onProgress(this.done / this.total);
        this.next();
      });
  }
}

/**
 * The two loaded frames around position t (0..1) and how far between them we are.
 * When neighbours are still missing, falls back to the nearest loaded frame.
 */
export function framePair(seq: Sequence | undefined, t: number) {
  if (!seq) return null;
  const n = seq.images.length;
  const f = Math.min(Math.max(t, 0), 1) * (n - 1);
  const i = Math.floor(f);
  const frac = f - i;
  if (seq.ready[i] && (frac < 0.001 || seq.ready[i + 1])) {
    return { a: seq.images[i]!, b: frac < 0.001 ? null : seq.images[i + 1]!, frac };
  }
  const target = Math.round(f);
  for (let d = 0; d < n; d++) {
    if (seq.ready[target - d]) return { a: seq.images[target - d]!, b: null, frac: 0 };
    if (seq.ready[target + d]) return { a: seq.images[target + d]!, b: null, frac: 0 };
  }
  return null;
}

/** Start of each clip as a share of the whole sequence: [0, end of clip 1, ..., 1]. */
export function clipBounds(seq: Sequence | undefined): number[] {
  if (!seq || seq.clips.length < 3) return [0, 0.25, 0.5, 0.75, 1];
  const total = seq.clips.reduce((a, b) => a + b, 0);
  let acc = 0;
  return [0, ...seq.clips.map((c) => (acc += c) / total)];
}
