export type RGB = readonly [number, number, number];

export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));

/** Where `p` sits inside [a, b], as 0..1. */
export const range = (p: number, [a, b]: readonly [number, number]) => clamp((p - a) / (b - a));

export const smoothstep = (t: number) => t * t * (3 - 2 * t);

export const mixColor = (a: RGB, b: RGB, t: number): RGB => [
  Math.round(a[0] + (b[0] - a[0]) * t),
  Math.round(a[1] + (b[1] - a[1]) * t),
  Math.round(a[2] + (b[2] - a[2]) * t),
];

export const rgb = (c: RGB, alpha = 1) =>
  alpha === 1 ? `rgb(${c[0]} ${c[1]} ${c[2]})` : `rgb(${c[0]} ${c[1]} ${c[2]} / ${alpha})`;

/**
 * Frame-rate independent exponential smoothing: moves `current` toward `target`
 * so that the gap shrinks by the same share per second at any refresh rate.
 */
export const damp = (current: number, target: number, lambda: number, dt: number) =>
  current + (target - current) * (1 - Math.exp(-lambda * dt));
