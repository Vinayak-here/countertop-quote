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

/**
 * Total length of exposed (finished) edges, in inches.
 * Walls: the back wall (y = 0) always; the left wall (x = 0) for L and U; the right wall for U.
 */
export function finishedEdgeInches(d: Design, points: Point[]): number {
  const maxX = Math.max(...points.map((p) => p.x));
  let total = 0;
  points.forEach((p, i) => {
    const q = points[(i + 1) % points.length];
    const onBackWall = p.y === 0 && q.y === 0;
    const onLeftWall = d.shape !== 'rect' && p.x === 0 && q.x === 0;
    const onRightWall = d.shape === 'U' && p.x === maxX && q.x === maxX;
    if (!onBackWall && !onLeftWall && !onRightWall) {
      total += Math.hypot(q.x - p.x, q.y - p.y);
    }
  });
  return total;
}