import type { Point } from '../quote/geometry';

export function CounterDrawing({ points }: { points: Point[] }) {
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const minX = Math.min(...xs), maxX = Math.max(...xs);
  const minY = Math.min(...ys), maxY = Math.max(...ys);
  const pad = 20;
  const font = Math.max(maxX - minX, maxY - minY) / 30;

  return (
    <svg
      viewBox={`${minX - pad} ${minY - pad} ${maxX - minX + pad * 2} ${maxY - minY + pad * 2}`}
      style={{ width: '100%', maxHeight: 420, background: '#fafafa' }}
    >
      <polygon
        points={points.map((p) => `${p.x},${p.y}`).join(' ')}
        fill="#d9d4cc"
        stroke="#333"
        strokeWidth={0.6}
      />
      {/* length label on every side */}
      {points.map((p, i) => {
        const q = points[(i + 1) % points.length];
        const len = Math.hypot(q.x - p.x, q.y - p.y);
        return (
          <text
            key={i}
            x={(p.x + q.x) / 2}
            y={(p.y + q.y) / 2}
            fontSize={font}
            textAnchor="middle"
            dominantBaseline="middle"
            fill="#111"
          >
            {len}"
          </text>
        );
      })}
    </svg>
  );
}