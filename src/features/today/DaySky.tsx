import type { Phase } from './scene';

/*
 * The sky band on Today: the Daycraft sunrise. A lime sun, cut by two lines like the logo, rises
 * from behind ruled notebook lines at dawn, rides high in the day, sets at dusk, and gives way to
 * a thin moon at night.
 */
interface Look {
  sun: { x: number; y: number; r: number } | null;
  glow: string;
  glowAt: [number, number];
}

const HORIZON = 132;

const LOOKS: Record<Phase, Look> = {
  dawn: { sun: { x: 262, y: 128, r: 56 }, glow: '#f0e69a', glowAt: [33, 70] },
  day: { sun: { x: 420, y: 66, r: 44 }, glow: '#d9f05a', glowAt: [52, 34] },
  dusk: { sun: { x: 545, y: 130, r: 58 }, glow: '#ffcf86', glowAt: [68, 72] },
  night: { sun: null, glow: '#8fa33a', glowAt: [64, 30] },
};

const STARS: [number, number, number][] = [
  [90, 30, 1.3],
  [180, 74, 1],
  [300, 24, 1.1],
  [380, 90, 0.9],
  [470, 36, 1.2],
  [700, 28, 1],
  [740, 96, 0.9],
];

export function DaySky({ phase = 'night' }: { phase?: Phase }) {
  const look = LOOKS[phase];
  const sun = look.sun;
  return (
    <svg className="day-sky" viewBox="0 0 800 180" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <radialGradient id="ds-glow" cx={`${look.glowAt[0]}%`} cy={`${look.glowAt[1]}%`} r="70%">
          <stop offset="0" stopColor={look.glow} stopOpacity={phase === 'night' ? 0.28 : 0.6} />
          <stop offset="0.45" stopColor="#c9e54c" stopOpacity={phase === 'night' ? 0.06 : 0.16} />
          <stop offset="1" stopColor="#0c0e09" stopOpacity="0" />
        </radialGradient>
        <clipPath id="ds-above">
          <rect width="800" height={HORIZON} />
        </clipPath>
        {sun && (
          <clipPath id="ds-disc">
            <circle cx={sun.x} cy={sun.y} r={sun.r} />
          </clipPath>
        )}
      </defs>
      <rect width="800" height="180" fill="url(#ds-glow)" />

      {phase === 'night' && (
        <g>
          <g fill="#f2f5e6">
            {STARS.map(([x, y, r]) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r={r} opacity="0.75" />
            ))}
          </g>
          <path
            className="day-moon"
            d="M520 34a34 34 0 1 0 32 44a27 27 0 1 1 -32 -44z"
            fill="#e9eecf"
          />
        </g>
      )}

      {sun && (
        <g clipPath="url(#ds-above)">
          <circle className="day-sun" cx={sun.x} cy={sun.y} r={sun.r} fill="#D9F05A" />
          <g clipPath="url(#ds-disc)" fill="#11140c">
            <rect
              x={sun.x - sun.r}
              y={sun.y - sun.r * 0.18}
              width={sun.r * 2}
              height={sun.r * 0.16}
            />
            <rect
              x={sun.x - sun.r}
              y={sun.y - sun.r * 0.52}
              width={sun.r * 2}
              height={sun.r * 0.11}
            />
          </g>
        </g>
      )}

      {/* Ruled lines, like the page of a notebook, where the day begins and ends */}
      <g stroke="#efe8da" strokeLinecap="round">
        <path d={`M0 ${HORIZON}H800`} strokeWidth="3" strokeOpacity="0.55" />
        <path d={`M0 ${HORIZON + 22}H800`} strokeWidth="2" strokeOpacity="0.26" />
        <path d={`M0 ${HORIZON + 44}H800`} strokeWidth="2" strokeOpacity="0.14" />
      </g>
    </svg>
  );
}
