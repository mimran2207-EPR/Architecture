export const SIZE = 1000; /* 1e3 */

export /* 1e3 */
const HALF = SIZE / 2;

export function spiralPath(o) {
  const e = [];
  for (let i = 0; i <= 240; i++) {
    const r = (i / 240) * Math.PI * 7;
    const l = 18 + r * 21;
    e.push(
      `${(HALF + l * Math.cos(r + o)).toFixed(1)},${(HALF + l * Math.sin(r + o)).toFixed(1)}`,
    );
  }
  return `M${e.join(" L")}`;
}

export const spirals = [
  {
    d: spiralPath(0),
    stroke: "url(#sp-a)",
  },
  {
    d: spiralPath((2 * Math.PI) / 3),
    stroke: "url(#sp-b)",
  },
  {
    d: spiralPath((4 * Math.PI) / 3),
    stroke: "url(#sp-c)",
  },
];

export function SpiralBackground({ hero = false }) {
  return (
    <div className={`spiral-bg ${hero ? "is-hero" : ""}`} aria-hidden>
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`}>
        <defs>
          <linearGradient id="sp-a" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#14b8a6" />
            <stop offset="1" stopColor="#7c3aed" />
          </linearGradient>
          <linearGradient id="sp-b" x1="1" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#8b5cf6" />
            <stop offset="1" stopColor="#22c55e" />
          </linearGradient>
          <linearGradient id="sp-c" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor="#10b981" />
            <stop offset="1" stopColor="#06b6d4" />
          </linearGradient>
          <filter id="sp-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="6" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <g filter="url(#sp-glow)" fill="none" strokeLinecap="round">
          {spirals.map((e, i) => (
            <path d={e.d} stroke={e.stroke} strokeWidth={14 - i * 2} key={i} />
          ))}
          {spirals.map((e, i) => (
            <path
              d={e.d}
              stroke={e.stroke}
              strokeWidth={2}
              opacity={0.6}
              transform={`rotate(${20 + i * 7} ${HALF} ${HALF})`}
              key={`t${i}`}
            />
          ))}
        </g>
      </svg>
    </div>
  );
}
