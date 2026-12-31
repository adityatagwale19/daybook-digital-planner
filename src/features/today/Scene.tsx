import type { Phase } from './scene';
import './Scene.css';

/** A gentle wave from far left to far right, so the land fills wide screens too. */
function wave(y: number, amp: number, period: number, shift = 0): string {
  let d = `M-420 ${y} `;
  for (let x = -420 + shift, up = true; x < 820; x += period / 2, up = !up) {
    d += `Q${x + period / 4} ${y + (up ? -amp : amp)} ${x + period / 2} ${y} `;
  }
  return `${d}V180 H-420Z`;
}

const FLOWER_COLORS = [
  '#F28AA6',
  '#F6C453',
  '#9A8CF0',
  '#F59E6B',
  '#7CC6E8',
  '#E57CC9',
  '#F7E07A',
  '#8FD18C',
];

/**
 * An illustrated landscape that follows the time of day.
 * Each of today's habits is a bud along the front; doing it makes it bloom.
 */
export function Scene({ phase, buds, blooms }: { phase: Phase; buds: number; blooms: number }) {
  const count = Math.min(buds, 12);
  const stars = Array.from({ length: 22 }, (_, i) => ({
    x: (i * 47) % 400,
    y: -70 + ((i * 29) % 140),
    r: i % 3 ? 0.8 : 1.4,
    d: (i % 5) * 0.6,
  }));
  return (
    <svg
      className={`scene scene-${phase}`}
      viewBox="-420 -80 1240 260"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden
    >
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className="sky-top" />
          <stop offset="1" className="sky-bottom" />
        </linearGradient>
        <linearGradient id="lake" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className="lake-top" />
          <stop offset="1" className="lake-bottom" />
        </linearGradient>
        <radialGradient id="glow">
          <stop offset="0" stopColor="#fff" stopOpacity="0.7" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x="-420" y="-80" width="1240" height="260" fill="url(#sky)" />

      {phase === 'night' &&
        stars.map((s, i) => (
          <circle
            key={i}
            className="star"
            cx={s.x}
            cy={s.y}
            r={s.r}
            style={{ animationDelay: `${s.d}s` }}
          />
        ))}

      <g className="sky-body">
        <circle r="34" fill="url(#glow)" />
        <circle r="13" className="sun-moon" />
        {phase === 'night' && <circle r="11" cx="5" cy="-4" className="moon-cut" />}
      </g>

      {phase !== 'night' && (
        <g className="clouds">
          <g className="cloud" style={{ animationDuration: '70s' }}>
            <ellipse cx="60" cy="40" rx="22" ry="8" />
            <ellipse cx="74" cy="35" rx="14" ry="9" />
          </g>
          <g className="cloud" style={{ animationDuration: '95s', animationDelay: '-40s' }}>
            <ellipse cx="250" cy="28" rx="26" ry="7" />
            <ellipse cx="266" cy="24" rx="13" ry="8" />
          </g>
        </g>
      )}

      <path className="hill-far" d={wave(98, 16, 260, 30)} />
      <path className="hill-mid" d={wave(112, 10, 200, -60)} />
      <rect className="lake" x="-420" y="122" width="1240" height="22" fill="url(#lake)" />
      <path className="shine" d="M150 130 h40 M210 136 h26 M120 139 h18" />
      <g className="boat">
        <path d="M228 128 h18 l-3 4 h-12z" />
        <path d="M237 127 v-10 l7 9z" className="sail" />
      </g>

      <g className="house">
        <rect x="318" y="96" width="20" height="14" />
        <path d="M315 97 l13 -10 l13 10z" className="roof" />
        <rect x="325" y="102" width="5" height="8" className="door" />
        {(phase === 'night' || phase === 'dusk') && (
          <rect x="331" y="100" width="4" height="4" className="window-lit" />
        )}
      </g>
      {[-260, -240, -120, 30, 46, 360, 376, 520, 540, 660].map((x, i) => (
        <g key={x} className="tree">
          <rect x={x - 1} y={104 - (i % 2) * 4} width="2" height="10" className="trunk" />
          <path d={`M${x} ${86 - (i % 2) * 4} l8 20 h-16z`} />
        </g>
      ))}

      <path className="ground" d={wave(142, 4, 240, 0)} />

      {Array.from({ length: count }, (_, i) => {
        const x = count === 1 ? 200 : 60 + (i * 280) / (count - 1);
        const y = 160 + ((i * 7) % 3) * 4;
        const open = i < blooms;
        const color = FLOWER_COLORS[i % FLOWER_COLORS.length];
        return (
          <g
            key={i}
            className={`flower ${open ? 'is-open' : ''}`}
            transform={`translate(${x} ${y})`}
          >
            <g className="sway" style={{ animationDelay: `${(i % 4) * 0.5}s` }}>
              <path d="M0 0 V-16" className="stem" />
              <path d="M0 -6 q-6 -2 -7 -7 q5 0 7 5" className="leaf" />
              <g transform="translate(0 -18)">
                <g className="petals">
                  {[0, 72, 144, 216, 288].map((a) => (
                    <ellipse
                      key={a}
                      rx="3.4"
                      ry="5.6"
                      cy="-5"
                      fill={color}
                      transform={`rotate(${a})`}
                    />
                  ))}
                  <circle r="2.6" fill="#FFE28A" />
                </g>
                <ellipse className="bud" rx="2.6" ry="4" cy="-2" />
              </g>
            </g>
          </g>
        );
      })}
    </svg>
  );
}
