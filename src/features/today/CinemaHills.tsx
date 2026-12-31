import type { Phase } from './scene';

/*
 * The glowing hills behind Today and the Vision board: layered ridges lit from behind by a lime
 * glow, a few stars and a line of birds. The light shifts warmer at dawn and dusk.
 */
const GLOW: Record<Phase, [string, string]> = {
  dawn: ['#f3e7a0', '#c9e54c'],
  day: ['#e8f7a0', '#c9e54c'],
  dusk: ['#ffd38a', '#b8d43f'],
  night: ['#c9e54c', '#7f9a1c'],
};

export function CinemaHills({ phase = 'night' }: { phase?: Phase }) {
  const [hot, lime] = GLOW[phase];
  return (
    <svg
      className="cinema-hills"
      viewBox="0 0 800 420"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden
    >
      <defs>
        <radialGradient id="ch-glow" cx="50%" cy="62%" r="60%">
          <stop offset="0" stopColor={hot} stopOpacity="0.95" />
          <stop offset="0.35" stopColor={lime} stopOpacity="0.55" />
          <stop offset="1" stopColor="#0c0e09" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="ch-far" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6f8420" />
          <stop offset="1" stopColor="#2c3510" />
        </linearGradient>
        <linearGradient id="ch-mid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3d4a14" />
          <stop offset="1" stopColor="#1a200b" />
        </linearGradient>
        <linearGradient id="ch-near" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1c220c" />
          <stop offset="1" stopColor="#0c0e09" />
        </linearGradient>
      </defs>
      <rect width="800" height="420" fill="#0c0e09" />
      <rect width="800" height="420" fill="url(#ch-glow)" />
      {/* A few faint streaks of light across the sky */}
      <g stroke={lime} strokeOpacity="0.18" strokeWidth="1.2" fill="none">
        <path d="M40 90 C 260 60, 520 120, 780 70" />
        <path d="M0 140 C 240 110, 560 170, 800 120" />
      </g>
      <g fill="#f2f5e6">
        {[
          [80, 40, 1.2],
          [210, 70, 0.9],
          [330, 30, 1.1],
          [610, 50, 1],
          [700, 95, 0.8],
          [480, 22, 0.9],
        ].map(([x, y, r]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={r} opacity="0.7" />
        ))}
      </g>
      {/* Birds heading home */}
      <g stroke="#f2f5e6" strokeOpacity="0.55" strokeWidth="1.4" fill="none" strokeLinecap="round">
        {[
          [560, 120],
          [585, 110],
          [604, 126],
          [628, 116],
        ].map(([x, y]) => (
          <path key={x} d={`M${x} ${y} q5 -5 10 0 q5 -5 10 0`} />
        ))}
      </g>
      <path
        d="M0 300 C 120 250, 220 270, 330 240 S 560 220, 660 250 S 760 270, 800 255 V420 H0 Z"
        fill="url(#ch-far)"
      />
      <path
        d="M0 330 C 140 300, 260 320, 380 296 S 600 290, 720 312 S 790 318, 800 314 V420 H0 Z"
        fill="url(#ch-mid)"
      />
      <path
        d="M0 370 C 160 348, 300 362, 440 346 S 680 356, 800 344 V420 H0 Z"
        fill="url(#ch-near)"
      />
      {/* Light catching the ridge lines */}
      <path
        d="M0 300 C 120 250, 220 270, 330 240 S 560 220, 660 250 S 760 270, 800 255"
        stroke={hot}
        strokeOpacity="0.5"
        strokeWidth="1.5"
        fill="none"
      />
    </svg>
  );
}
