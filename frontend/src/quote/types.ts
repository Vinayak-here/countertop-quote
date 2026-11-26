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

export const defaultDesign = (material: string): Design => ({
  shape: 'rect',
  lengths: [120],
  depth: 25.5, // 24" cabinet + 1.5" overhang
  material,
  edge: 'Eased',
  sinks: 1,
  roundedCorners: 0,
});