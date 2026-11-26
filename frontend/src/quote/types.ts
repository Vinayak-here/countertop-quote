export type ShapeKind = 'rect' | 'L' | 'U';

export interface Design {
  shape: ShapeKind;
  /** Length of each leg along the wall, in inches. rect: [run], L: [back, left], U: [back, left, right] */
  lengths: number[];
  /** Front-to-back depth, inches. Same for every leg (keeps it simple). */
  depth: number;
  material: string;
  edge: string;
  sinks: number;
  roundedCorners: number;
}

/** Name of each leg, in the same order as `lengths`. */
export const LEG_NAMES: Record<ShapeKind, string[]> = {
  rect: ['Length'],
  L: ['Back wall', 'Left wall'],
  U: ['Back wall', 'Left wall', 'Right wall'],
};

/** Typical starting sizes when you switch shape, in inches. */
export const DEFAULT_LENGTHS: Record<ShapeKind, number[]> = {
  rect: [120],
  L: [144, 96],
  U: [144, 96, 96],
};

/** Starting design for a job: a 10 ft straight counter with one sink. */
export const defaultDesign = (material: string, edge: string): Design => ({
  shape: 'rect',
  lengths: [...DEFAULT_LENGTHS.rect],
  depth: 25.5, // 24" cabinet + 1.5" overhang
  material,
  edge,
  sinks: 1,
  roundedCorners: 0,
});

/** Reads a saved design. Empty or broken JSON falls back to the default. */
export function loadDesign(json: string, fallback: Design): Design {
  if (!json) return fallback;
  try {
    return { ...fallback, ...JSON.parse(json) };
  } catch {
    return fallback;
  }
}