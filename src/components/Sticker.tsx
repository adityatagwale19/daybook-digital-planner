import { useId, type ReactNode } from 'react';

/*
 * Glossy die-cut stickers drawn in SVG. Each one has a white border, a soft shadow,
 * a two-tone gradient and a shine, so they read like real stickers on a page.
 * Colours come from the festival palette, so they work in light and dark mode.
 */

type Paint = (id: (name: string) => string) => ReactNode;

const g = (id: string, a: string, b: string) => (
  <linearGradient id={id} x1="0" y1="0" x2="0.4" y2="1">
    <stop offset="0" stopColor={a} />
    <stop offset="1" stopColor={b} />
  </linearGradient>
);

/** A shape drawn with a thick white border behind it, then the fill on top. */
const cut = (d: string, fill: string, extra?: ReactNode) => (
  <>
    <path d={d} fill="#fff" stroke="#fff" strokeWidth="7" strokeLinejoin="round" />
    <path d={d} fill={fill} />
    {extra}
  </>
);

const shine = (d: string) => <path d={d} fill="#fff" opacity="0.55" />;

const STICKERS = {
  check: (id) => (
    <>
      <defs>{g(id('a'), '#5BE39A', '#1E9E5A')}</defs>
      {cut('M32 6a26 26 0 1 1 0 52a26 26 0 1 1 0-52z', `url(#${id('a')})`)}
      <path
        d="M20 33l8 8l16-17"
        fill="none"
        stroke="#fff"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {shine('M16 22a18 18 0 0 1 14-10a3 3 0 0 1 0 5a13 13 0 0 0-10 7a3 3 0 0 1-4-2z')}
    </>
  ),
  flame: (id) => (
    <>
      <defs>
        {g(id('a'), '#FFC93D', '#F2367A')}
        {g(id('b'), '#FFF2A8', '#FFB020')}
      </defs>
      {cut(
        'M32 4c4 10 18 16 18 32a18 18 0 0 1-36 0c0-9 5-14 8-18c1 6 4 9 7 9c-2-9 0-17 3-23z',
        `url(#${id('a')})`,
      )}
      <path
        d="M32 30c3 5 9 8 9 15a9 9 0 0 1-18 0c0-5 3-8 5-10c1 3 3 4 4 4c-1-4-1-6 0-9z"
        fill={`url(#${id('b')})`}
      />
      {shine('M21 30c1-4 3-7 5-9a2 2 0 0 1 3 2c-2 2-3 4-4 8a2 2 0 0 1-4-1z')}
    </>
  ),
  drop: (id) => (
    <>
      <defs>{g(id('a'), '#7FD8FF', '#2F6BF0')}</defs>
      {cut('M32 5c8 12 20 24 20 36a20 20 0 0 1-40 0c0-12 12-24 20-36z', `url(#${id('a')})`)}
      {shine('M22 38c0-6 4-12 7-16a2 2 0 0 1 3 2c-3 4-6 9-6 14a2 2 0 0 1-4 0z')}
    </>
  ),
  flower: (id) => (
    <>
      <defs>
        {g(id('a'), '#FF8DB4', '#E62E6E')}
        {g(id('b'), '#FFE27A', '#FFB020')}
      </defs>
      {cut(
        'M32 6a9 9 0 0 1 9 11a9 9 0 0 1 14 8a9 9 0 0 1-5 15a9 9 0 0 1-11 12a9 9 0 0 1-14 0a9 9 0 0 1-11-12a9 9 0 0 1-5-15a9 9 0 0 1 14-8a9 9 0 0 1 9-11z',
        `url(#${id('a')})`,
      )}
      <circle cx="32" cy="32" r="9" fill={`url(#${id('b')})`} />
      {shine('M20 18a6 6 0 0 1 8-4a2 2 0 0 1-1 3a4 4 0 0 0-5 3a2 2 0 0 1-2-2z')}
    </>
  ),
  star: (id) => (
    <>
      <defs>{g(id('a'), '#FFE27A', '#FF8A1F')}</defs>
      {cut('M32 5l8 17l18 2l-13 12l4 18l-17-9l-17 9l4-18l-13-12l18-2z', `url(#${id('a')})`)}
      {shine('M27 21l4-8a2 2 0 0 1 3 1l-3 8a2 2 0 0 1-4-1z')}
    </>
  ),
  rocket: (id) => (
    <>
      <defs>
        {g(id('a'), '#B89BFF', '#6B3FE0')}
        {g(id('b'), '#FFE27A', '#FF5C3A')}
      </defs>
      <path d="M26 46c-2 6 0 12 6 14c6-2 8-8 6-14z" fill={`url(#${id('b')})`} />
      {cut('M32 4c10 8 14 20 12 36l-6 6h-12l-6-6c-2-16 2-28 12-36z', `url(#${id('a')})`)}
      <path
        d="M20 34l-8 10l10 0zM44 34l8 10l-10 0z"
        fill="#F2367A"
        stroke="#fff"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="24" r="6" fill="#fff" />
      <circle cx="32" cy="24" r="3.5" fill="#4C7DFF" />
      {shine('M25 16c2-4 4-6 6-8a2 2 0 0 1 2 3c-2 2-3 4-5 7a2 2 0 0 1-3-2z')}
    </>
  ),
  piggy: (id) => (
    <>
      <defs>{g(id('a'), '#FFB3CC', '#F2367A')}</defs>
      {cut(
        'M14 30c0-11 9-18 20-18c4 0 7 1 10 2l6-4l-1 8c3 3 5 6 5 10h3v8h-4c-2 4-5 7-9 9v5h-7v-4h-8v4h-7v-6c-5-3-8-8-8-14z',
        `url(#${id('a')})`,
      )}
      <circle cx="44" cy="27" r="2.5" fill="#23214F" />
      <path d="M28 18h10" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      <circle cx="30" cy="10" r="6" fill="#FFB020" stroke="#fff" strokeWidth="2.5" />
      {shine('M19 26c1-4 4-7 8-8a2 2 0 0 1 1 3c-3 1-5 3-6 6a2 2 0 0 1-3-1z')}
    </>
  ),
  book: (id) => (
    <>
      <defs>
        {g(id('a'), '#5ED3D6', '#0A8F94')}
        {g(id('b'), '#FFFFFF', '#E9E4FF')}
      </defs>
      {cut(
        'M8 14c8-3 16-2 24 3c8-5 16-6 24-3v36c-8-3-16-2-24 3c-8-5-16-6-24-3z',
        `url(#${id('a')})`,
      )}
      <path
        d="M12 17c6-2 13-1 19 3v29c-6-3-13-4-19-2zM52 17c-6-2-13-1-19 3v29c6-3 13-4 19-2z"
        fill={`url(#${id('b')})`}
      />
      <path
        d="M16 26h10M16 32h10M38 26h10M38 32h8"
        stroke="#B9B2E6"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </>
  ),
  trophy: (id) => (
    <>
      <defs>{g(id('a'), '#FFE27A', '#F29A0C')}</defs>
      {cut(
        'M18 8h28v6h8c0 10-5 15-11 16c-2 5-5 8-8 9v7h8v8h-22v-8h8v-7c-3-1-6-4-8-9c-6-1-11-6-11-16h8z',
        `url(#${id('a')})`,
      )}
      <path d="M17 18h-5c1 5 3 7 6 8zM47 18h5c-1 5-3 7-6 8z" fill="#fff" opacity="0.5" />
      {shine('M23 12h4v12a2 2 0 0 1-4 0z')}
    </>
  ),
  sun: (id) => (
    <>
      <defs>{g(id('a'), '#FFE27A', '#FF8A1F')}</defs>
      {cut(
        'M32 4l5 9l10-3l-1 10l10 3l-6 8l6 8l-10 3l1 10l-10-3l-5 9l-5-9l-10 3l1-10l-10-3l6-8l-6-8l10-3l-1-10l10 3z',
        `url(#${id('a')})`,
      )}
      <circle cx="32" cy="32" r="12" fill="#FFF2A8" />
      <path
        d="M27 31a2 2 0 0 1 4 0M33 31a2 2 0 0 1 4 0M27 36c3 3 7 3 10 0"
        fill="none"
        stroke="#B85608"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </>
  ),
  moon: (id) => (
    <>
      <defs>{g(id('a'), '#C9B8FF', '#6B3FE0')}</defs>
      {cut('M38 6a26 26 0 1 0 20 38a20 20 0 0 1-20-38z', `url(#${id('a')})`)}
      <path
        d="M48 12l2 4l4 2l-4 2l-2 4l-2-4l-4-2l4-2z"
        fill="#FFE27A"
        stroke="#fff"
        strokeWidth="1.5"
      />
      {shine('M14 28c2-8 7-13 13-16a2 2 0 0 1 2 3c-5 3-9 7-11 14a2 2 0 0 1-4-1z')}
    </>
  ),
  heart: (id) => (
    <>
      <defs>{g(id('a'), '#FF8DB4', '#D91F5C')}</defs>
      {cut(
        'M32 56c-14-9-26-19-26-32a13 13 0 0 1 26-5a13 13 0 0 1 26 5c0 13-12 23-26 32z',
        `url(#${id('a')})`,
      )}
      {shine('M13 22a7 7 0 0 1 7-7a2 2 0 0 1 0 4a3 3 0 0 0-3 3a2 2 0 0 1-4 0z')}
    </>
  ),
  calendar: (id) => (
    <>
      <defs>{g(id('a'), '#FF8DB4', '#E62E6E')}</defs>
      {cut('M10 14a6 6 0 0 1 6-6h32a6 6 0 0 1 6 6v34a6 6 0 0 1-6 6h-32a6 6 0 0 1-6-6z', '#fff')}
      <path d="M10 14a6 6 0 0 1 6-6h32a6 6 0 0 1 6 6v8h-44z" fill={`url(#${id('a')})`} />
      <rect x="20" y="4" width="5" height="10" rx="2.5" fill="#23214F" />
      <rect x="39" y="4" width="5" height="10" rx="2.5" fill="#23214F" />
      <text
        x="32"
        y="47"
        textAnchor="middle"
        fontSize="20"
        fontWeight="800"
        fill="#23214F"
        fontFamily="var(--f-head)"
      >
        31
      </text>
    </>
  ),
  target: (id) => (
    <>
      <defs>{g(id('a'), '#FF8DB4', '#E62E6E')}</defs>
      {cut('M32 6a26 26 0 1 1 0 52a26 26 0 1 1 0-52z', `url(#${id('a')})`)}
      <circle cx="32" cy="32" r="17" fill="#fff" />
      <circle cx="32" cy="32" r="11" fill={`url(#${id('a')})`} />
      <circle cx="32" cy="32" r="5" fill="#fff" />
      <path
        d="M32 32l18-18M44 12h7v7"
        fill="none"
        stroke="#23214F"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  ),
  sparkle: (id) => (
    <>
      <defs>{g(id('a'), '#FFE27A', '#FF8A1F')}</defs>
      {cut(
        'M30 4c2 14 6 20 22 24c-16 4-20 10-22 26c-2-16-6-22-22-26c16-4 20-10 22-24z',
        `url(#${id('a')})`,
      )}
      <path
        d="M50 42c1 5 3 7 8 8c-5 1-7 3-8 8c-1-5-3-7-8-8c5-1 7-3 8-8z"
        fill="#F2367A"
        stroke="#fff"
        strokeWidth="2"
      />
    </>
  ),
  leaf: (id) => (
    <>
      <defs>{g(id('a'), '#7FE9B1', '#1E9E5A')}</defs>
      {cut('M10 54c0-26 16-44 44-46c0 28-18 46-44 46z', `url(#${id('a')})`)}
      <path
        d="M14 50c10-12 20-22 34-34"
        fill="none"
        stroke="#fff"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.8"
      />
    </>
  ),
  bulb: (id) => (
    <>
      <defs>{g(id('a'), '#FFF2A8', '#FFB020')}</defs>
      {cut(
        'M32 4a19 19 0 0 1 12 34c-2 2-3 4-3 7h-18c0-3-1-5-3-7a19 19 0 0 1 12-34z',
        `url(#${id('a')})`,
      )}
      {cut('M23 48h18v4a5 5 0 0 1-5 5h-8a5 5 0 0 1-5-5z', '#8C88B8')}
      <path
        d="M27 30l5 6l5-6"
        fill="none"
        stroke="#F29A0C"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {shine('M21 20a12 12 0 0 1 8-8a2 2 0 0 1 1 3a8 8 0 0 0-5 6a2 2 0 0 1-4-1z')}
    </>
  ),
  timer: (id) => (
    <>
      <defs>{g(id('a'), '#FF9A6B', '#E62E6E')}</defs>
      <rect
        x="27"
        y="3"
        width="10"
        height="8"
        rx="3"
        fill="#23214F"
        stroke="#fff"
        strokeWidth="2.5"
      />
      {cut('M32 10a23 23 0 1 1 0 46a23 23 0 1 1 0-46z', `url(#${id('a')})`)}
      <circle cx="32" cy="33" r="16" fill="#fff" />
      <path d="M32 33V22M32 33l7 5" stroke="#23214F" strokeWidth="3.5" strokeLinecap="round" />
    </>
  ),
  coin: (id) => (
    <>
      <defs>{g(id('a'), '#FFE27A', '#F29A0C')}</defs>
      {cut('M32 6a26 26 0 1 1 0 52a26 26 0 1 1 0-52z', `url(#${id('a')})`)}
      <circle cx="32" cy="32" r="19" fill="none" stroke="#fff" strokeWidth="2.5" opacity="0.6" />
      <text
        x="32"
        y="42"
        textAnchor="middle"
        fontSize="28"
        fontWeight="800"
        fill="#9A5A06"
        fontFamily="var(--f-head)"
      >
        ₹
      </text>
    </>
  ),
  mountain: (id) => (
    <>
      <defs>
        {g(id('a'), '#9DB6FF', '#3A6DF0')}
        {g(id('b'), '#7FE9B1', '#1E9E5A')}
      </defs>
      {cut('M4 54l20-34l10 14l8-12l18 32z', `url(#${id('a')})`)}
      <path d="M18 30l6-10l6 9l-4-2l-3 3z" fill="#fff" />
      <path d="M4 54c12-8 24-10 30-8c8 2 16 0 26 8z" fill={`url(#${id('b')})`} />
      <path
        d="M42 22v-14l10 4l-10 4"
        fill="#F2367A"
        stroke="#fff"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </>
  ),
  briefcase: (id) => (
    <>
      <defs>{g(id('a'), '#B89BFF', '#6B3FE0')}</defs>
      <path
        d="M24 16v-5a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v5"
        fill="none"
        stroke="#fff"
        strokeWidth="8"
      />
      <path
        d="M24 16v-5a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v5"
        fill="none"
        stroke="#23214F"
        strokeWidth="4"
      />
      {cut(
        'M8 22a6 6 0 0 1 6-6h36a6 6 0 0 1 6 6v26a6 6 0 0 1-6 6h-36a6 6 0 0 1-6-6z',
        `url(#${id('a')})`,
      )}
      <path d="M8 32h48" stroke="#fff" strokeWidth="2.5" opacity="0.6" />
      <rect
        x="27"
        y="28"
        width="10"
        height="8"
        rx="2"
        fill="#FFB020"
        stroke="#fff"
        strokeWidth="2"
      />
    </>
  ),
  cap: (id) => (
    <>
      <defs>{g(id('a'), '#6E6BB8', '#23214F')}</defs>
      {cut('M32 10l28 12l-28 12l-28-12z', `url(#${id('a')})`)}
      <path
        d="M16 28v12c8 7 24 7 32 0v-12l-16 7z"
        fill={`url(#${id('a')})`}
        stroke="#fff"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="M54 25v14" stroke="#FFB020" strokeWidth="3" strokeLinecap="round" />
      <circle cx="54" cy="41" r="3.5" fill="#FFB020" stroke="#fff" strokeWidth="1.5" />
    </>
  ),
  dumbbell: (id) => (
    <>
      <defs>{g(id('a'), '#FF9A6B', '#E62E6E')}</defs>
      <path d="M18 32h28" stroke="#fff" strokeWidth="11" strokeLinecap="round" />
      <path d="M18 32h28" stroke="#8C88B8" strokeWidth="5" strokeLinecap="round" />
      {cut(
        'M4 20a6 6 0 0 1 12 0v24a6 6 0 0 1-12 0zM48 20a6 6 0 0 1 12 0v24a6 6 0 0 1-12 0z',
        `url(#${id('a')})`,
      )}
      {cut(
        'M16 24a4 4 0 0 1 8 0v16a4 4 0 0 1-8 0zM40 24a4 4 0 0 1 8 0v16a4 4 0 0 1-8 0z',
        `url(#${id('a')})`,
      )}
    </>
  ),
  shield: (id) => (
    <>
      <defs>{g(id('a'), '#5ED3D6', '#0A8F94')}</defs>
      {cut('M32 5l22 8v16c0 14-9 24-22 30c-13-6-22-16-22-30v-16z', `url(#${id('a')})`)}
      <path d="M32 22c4-6 14-2 10 6c-2 4-6 7-10 10c-4-3-8-6-10-10c-4-8 6-12 10-6z" fill="#fff" />
    </>
  ),
  notebook: (id) => (
    <>
      <defs>{g(id('a'), '#FFB3CC', '#E62E6E')}</defs>
      {cut('M14 6h32a6 6 0 0 1 6 6v40a6 6 0 0 1-6 6h-32z', `url(#${id('a')})`)}
      <path d="M14 6v52" stroke="#23214F" strokeWidth="4" opacity="0.25" />
      <rect x="22" y="16" width="22" height="12" rx="3" fill="#fff" />
      <path d="M8 16h10M8 28h10M8 40h10" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
      <path d="M8 16h10M8 28h10M8 40h10" stroke="#8C88B8" strokeWidth="2.5" strokeLinecap="round" />
      <path
        d="M50 30l6 6l-14 14l-7 1l1-7z"
        fill="#FFB020"
        stroke="#fff"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
    </>
  ),
  camera: (id) => (
    <>
      <defs>{g(id('a'), '#FF8DB4', '#8B5CF6')}</defs>
      {cut(
        'M8 22a6 6 0 0 1 6-6h8l4-6h12l4 6h8a6 6 0 0 1 6 6v24a6 6 0 0 1-6 6h-36a6 6 0 0 1-6-6z',
        `url(#${id('a')})`,
      )}
      <circle cx="32" cy="34" r="11" fill="#fff" />
      <circle cx="32" cy="34" r="6.5" fill="#23214F" />
      <circle cx="30" cy="32" r="2" fill="#fff" />
      <circle cx="48" cy="24" r="2.5" fill="#FFE27A" />
    </>
  ),
  compass: (id) => (
    <>
      <defs>{g(id('a'), '#9DB6FF', '#3A6DF0')}</defs>
      {cut('M32 6a26 26 0 1 1 0 52a26 26 0 1 1 0-52z', `url(#${id('a')})`)}
      <circle cx="32" cy="32" r="18" fill="#fff" />
      <path d="M32 16l6 16l-6 16l-6-16z" fill="#F2367A" />
      <path d="M32 32l6 0l-6 16l-6-16z" fill="#8C88B8" />
      <circle cx="32" cy="32" r="2.5" fill="#fff" />
    </>
  ),
  list: (id) => (
    <>
      <defs>{g(id('a'), '#7FE9B1', '#1E9E5A')}</defs>
      {cut('M12 6h40a4 4 0 0 1 4 4v44a4 4 0 0 1-4 4h-40a4 4 0 0 1-4-4v-44a4 4 0 0 1 4-4z', '#fff')}
      {[18, 32, 46].map((y) => (
        <g key={y}>
          <rect x="15" y={y - 5} width="10" height="10" rx="3" fill={`url(#${id('a')})`} />
          <path d={`M30 ${y}h18`} stroke="#B9B2E6" strokeWidth="3" strokeLinecap="round" />
        </g>
      ))}
      <path
        d="M17 18l2 2l4-4M17 32l2 2l4-4"
        fill="none"
        stroke="#fff"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </>
  ),
  chat: (id) => (
    <>
      <defs>{g(id('a'), '#B89BFF', '#6B3FE0')}</defs>
      {cut(
        'M10 14a8 8 0 0 1 8-8h28a8 8 0 0 1 8 8v20a8 8 0 0 1-8 8h-16l-12 10v-10a8 8 0 0 1-8-8z',
        `url(#${id('a')})`,
      )}
      <path d="M32 14l2 6l6 2l-6 2l-2 6l-2-6l-6-2l6-2z" fill="#FFE27A" />
    </>
  ),
  gear: (id) => (
    <>
      <defs>{g(id('a'), '#C2BEE6', '#6B6890')}</defs>
      {cut(
        'M28 4h8l1 7l5 2l6-4l6 6l-4 6l2 5l7 1v8l-7 1l-2 5l4 6l-6 6l-6-4l-5 2l-1 7h-8l-1-7l-5-2l-6 4l-6-6l4-6l-2-5l-7-1v-8l7-1l2-5l-4-6l6-6l6 4l5-2z',
        `url(#${id('a')})`,
      )}
      <circle cx="32" cy="32" r="9" fill="#fff" />
    </>
  ),
  confetti: (id) => (
    <>
      <defs>{g(id('a'), '#FFE27A', '#F2367A')}</defs>
      {cut('M8 56l10-34l24 24z', `url(#${id('a')})`)}
      <path
        d="M14 46l4 4M20 34l10 10"
        stroke="#fff"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.7"
      />
      <circle cx="40" cy="14" r="4" fill="#0AA3A8" stroke="#fff" strokeWidth="2" />
      <circle cx="54" cy="30" r="3.5" fill="#4C7DFF" stroke="#fff" strokeWidth="2" />
      <path
        d="M30 8l3 6M48 42l6 3M50 12l-4 6"
        stroke="#F2367A"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </>
  ),
} satisfies Record<string, Paint>;

export type StickerName = keyof typeof STICKERS;

interface Props {
  name: StickerName;
  size?: number;
  className?: string;
  /** Read out by screen readers. Leave empty when the sticker is decoration. */
  label?: string;
}

export function Sticker({ name, size = 56, className, label }: Props) {
  const uid = useId().replace(/:/g, '');
  const id = (n: string) => `${uid}-${n}`;
  return (
    <svg
      viewBox="-4 -4 72 72"
      width={size}
      height={size}
      className={`sticker${className ? ` ${className}` : ''}`}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <g style={{ filter: 'drop-shadow(0 3px 3px rgb(35 33 79 / 0.25))' }}>{STICKERS[name](id)}</g>
    </svg>
  );
}
