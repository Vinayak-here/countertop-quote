export type ShapeKind = 'rect' | 'L' | 'U';

export interface Design {
  shape: ShapeKind;
  /** Length of each leg along the wall, in inches. rect: [A], L: [A, B], U: [A, B, C] */
  lengths: number[];
  /** Front-to-back depth, inches. Same for every leg (keeps it simple). */
  depth: number;
  material: string;
  edge: string;
  sinks: number;
  roundedCorners: number;
}

/** Starting design for a job: a 10 ft straight counter with one sink. */
export const defaultDesign = (material: string, edge: string): Design => ({
  shape: 'rect',
  lengths: [120],
  depth: 25.5, // 24" cabinet + 1.5" overhang
  material,
  edge,
  sinks: 1,
  roundedCorners: 0,
});