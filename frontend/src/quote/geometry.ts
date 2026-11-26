import type { Design } from './types';

export interface Point { x: number; y: number }

/** Corner points of the counter, clockwise, in inches. Back wall is at y = 0. */
export function outline(d: Design): Point[] {
  const [a] = d.lengths;
  const dep = d.depth;
  // L and U come in Phase 3
  return [
    { x: 0, y: 0 },
    { x: a, y: 0 },
    { x: a, y: dep },
    { x: 0, y: dep },
  ];
}

/** Area of any outline (shoelace formula). Works for L and U too, so corners are never counted twice. */
export function areaSqIn(points: Point[]): number {
  let sum = 0;
  points.forEach((p, i) => {
    const q = points[(i + 1) % points.length];
    sum += p.x * q.y - q.x * p.y;
  });
  return Math.abs(sum) / 2;
}