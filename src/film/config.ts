import type { RGB } from "./math";

/** Flat background colours sampled from the generated stills. */
export const COLORS = {
  peach: [245, 210, 188] as RGB,
  cream: [246, 234, 219] as RGB,
  green: [28, 64, 47] as RGB,
};

export type SequenceName = "1-vine" | "2-kitchen";
export type StepId = "hero" | "tomato" | "sauce" | "cheese" | "fire" | "final";

/** Timeline, as fractions of the film section's scroll length (0..1). */
export const TIMELINE = {
  vine: [0.03, 0.2] as const,
  fade1: [0.2, 0.26] as const,
  kitchen: [0.26, 0.85] as const,
  fade2: [0.85, 0.91] as const,
};

/** Horizontal focus point per scene, used when a portrait screen crops the frame. */
export const FOCUS: Record<SequenceName | "final", number> = {
  "1-vine": 0.74,
  "2-kitchen": 0.5,
  final: 0.5,
};

/** Scroll length of the whole film, in viewport heights. */
export const FILM_LENGTH_VH = 1150;
