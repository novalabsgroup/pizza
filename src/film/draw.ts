import { rgb, type RGB } from "./math";

export interface Layer {
  a: HTMLImageElement;
  /** Next frame, blended on top by `frac` for motion between frames. */
  b?: HTMLImageElement | null;
  frac?: number;
  alpha: number;
  focus: number;
  /** Slow push-in: 1 = no zoom. */
  zoom?: number;
  /** Landscape only: draw smaller, anchored bottom-right, leaving room for a heading. */
  inset?: boolean;
}

export class Renderer {
  private ctx: CanvasRenderingContext2D;
  private vw = 0;
  private vh = 0;
  private dpr = 1;

  constructor(private canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) throw new Error("Canvas 2D is not available");
    this.ctx = ctx;
  }

  resize(width: number, height: number) {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.vw = width;
    this.vh = height;
    this.canvas.width = Math.round(width * this.dpr);
    this.canvas.height = Math.round(height * this.dpr);
    this.ctx.imageSmoothingQuality = "high";
  }

  get portrait() {
    return this.vh > this.vw * 1.05;
  }

  render(bg: RGB, layers: Layer[]) {
    const { ctx } = this;
    ctx.globalAlpha = 1;
    ctx.fillStyle = rgb(bg);
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    for (const layer of layers) this.drawLayer(layer, bg);
    ctx.globalAlpha = 1;
  }

  private drawLayer(layer: Layer, bg: RGB) {
    const { a, b, frac = 0, alpha, focus, zoom = 1, inset = false } = layer;
    if (alpha <= 0.001 || !a.naturalWidth) return;
    const box = this.layout(a.naturalWidth, a.naturalHeight, focus, zoom, inset);
    const { ctx, dpr } = this;
    const x = box.x * dpr, y = box.y * dpr, w = box.w * dpr, h = box.h * dpr;

    ctx.globalAlpha = alpha;
    ctx.drawImage(a, x, y, w, h);
    if (b && frac > 0.001) {
      ctx.globalAlpha = alpha * frac;
      ctx.drawImage(b, x, y, w, h);
    }
    ctx.globalAlpha = alpha;
    this.fadeEdges(box, bg);
  }

  private layout(iw: number, ih: number, focus: number, zoom: number, inset: boolean) {
    const { vw, vh } = this;
    if (this.portrait) {
      // Phones: the frame sits low at a comfortable height; the flat colour fills the rest.
      const s = Math.max(vw / iw, (vh * 0.6) / ih) * zoom;
      const w = iw * s, h = ih * s;
      const x = Math.min(0, Math.max(vw - w, vw / 2 - focus * w));
      const y = Math.min(Math.max(0, vh - h), Math.max(vh - h, vh * 0.64 - h / 2));
      return { x, y, w, h };
    }
    let s = Math.max(vw / iw, vh / ih);
    if (inset) {
      s *= 0.84 * zoom;
      const w = iw * s, h = ih * s;
      return { x: vw - w * 0.92, y: vh - h, w, h };
    }
    s *= zoom;
    const w = iw * s, h = ih * s;
    // Keep the composition near the centre so the empty side stays free for text.
    const f = 0.5 + (focus - 0.5) * 0.35;
    const x = Math.min(0, Math.max(vw - w, vw / 2 - f * w));
    return { x, y: (vh - h) / 2, w, h };
  }

  /** Where the image stops short of the screen edge, blend that edge into the flat colour. */
  private fadeEdges(box: { x: number; y: number; w: number; h: number }, bg: RGB) {
    const { ctx, dpr, vw, vh } = this;
    const { x, y, w, h } = box;
    const band = Math.min(w, h) * 0.14;
    const edge = (x0: number, y0: number, x1: number, y1: number, rx: number, ry: number, rw: number, rh: number) => {
      const g = ctx.createLinearGradient(x0 * dpr, y0 * dpr, x1 * dpr, y1 * dpr);
      g.addColorStop(0, rgb(bg));
      g.addColorStop(1, rgb(bg, 0));
      ctx.fillStyle = g;
      ctx.fillRect(rx * dpr, ry * dpr, rw * dpr, rh * dpr);
    };
    if (y > 0.5) edge(0, y, 0, y + band, x, y, w, band);
    if (y + h < vh - 0.5) edge(0, y + h, 0, y + h - band, x, y + h - band, w, band);
    if (x > 0.5) edge(x, 0, x + band, 0, x, y, band, h);
    if (x + w < vw - 0.5) edge(x + w, 0, x + w - band, 0, x + w - band, y, band, h);
  }
}
