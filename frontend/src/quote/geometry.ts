import type { Design } from './types';

export interface Point { x: number; y: number }

/** Corner points of the counter, clockwise, in inches. Back wall is at y = 0, left wall at x = 0. */
export function outline(d: Design): Point[] {
  const dep = d.depth;
  switch (d.shape) {
    case 'rect': {
      const [a] = d.lengths;
      return [{ x: 0, y: 0 }, { x: a, y: 0 }, { x: a, y: dep }, { x: 0, y: dep }];
    }
    case 'L': {
      const [a, b] = d.lengths; // back, left
      return [
        { x: 0, y: 0 }, { x: a, y: 0 }, { x: a, y: dep },
        { x: dep, y: dep }, // inside corner
        { x: dep, y: b }, { x: 0, y: b },
      ];
    }
    case 'U': {
      const [a, b, c] = d.lengths; // back, left, right
      return [
        { x: 0, y: 0 }, { x: a, y: 0 }, { x: a, y: c },
        { x: a - dep, y: c },
        { x: a - dep, y: dep }, // inside corner (right)
        { x: dep, y: dep }, // inside corner (left)
        { x: dep, y: b }, { x: 0, y: b },
      ];
    }
  }
}

/** Area of any outline (shoelace formula). The corner squares of L and U are counted once. */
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

/** Sizes that can't be built. Shown as warnings under the drawing. */
export function problems(d: Design): string[] {
  const out: string[] = [];
  const [a, b, c] = d.lengths;
  if (d.depth < 12) out.push('Depth is under 12". Kitchen counters are usually 25½".');
  if (d.shape === 'L') {
    if (a <= d.depth + 12) out.push('Back wall must be at least 12" longer than the depth.');
    if (b <= d.depth + 12) out.push('Left wall must be at least 12" longer than the depth.');
  }
  if (d.shape === 'U') {
    if (a < d.depth * 2 + 24) out.push('Back wall is too short: leave at least 24" between the two side runs.');
    if (b <= d.depth + 12) out.push('Left wall must be at least 12" longer than the depth.');
    if (c <= d.depth + 12) out.push('Right wall must be at least 12" longer than the depth.');
  }
  return out;
}