/**
 * Chart tokens from the validated reference palette (light mode; the app is light-only).
 * Categorical order is the CVD-safety mechanism — assign slots by entity, never by rank.
 * Validated on the white card surface: all gates pass; slots 3–4 are below 3:1
 * contrast, so they are only used with visible labels + a table view.
 */
export const SERIES = {
  1: "#2a78d6", // blue
  2: "#eb6834", // orange
  3: "#1baf7a", // aqua
  4: "#eda100", // yellow
} as const;

export const INK = {
  primary: "#0b0b0b",
  secondary: "#52514e",
  muted: "#898781",
} as const;

export const CHROME = {
  grid: "#e1e0d9",
  axis: "#c3c2b7",
  surface: "#ffffff",
} as const;

/** Labels inside categorical fills: white, except near-black on yellow. */
export const FILL_LABEL: Record<keyof typeof SERIES, string> = {
  1: "#ffffff",
  2: "#ffffff",
  3: "#ffffff",
  4: "#0b0b0b",
};

export const AXIS_TICK = { fill: INK.muted, fontSize: 12 } as const;
