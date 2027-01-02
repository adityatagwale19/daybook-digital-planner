import { useId } from 'react';

/**
 * The Daycraft mark: a sunrise with a tick in it, and a path leading up to it.
 * A new day (the lime sun, striped like ruled paper), the way you get there (the notebook
 * lines turned into a path), and a day well done (the tick).
 */
export function Logo({ size = 28 }: { size?: number }) {
  const clip = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <rect width="64" height="64" rx="15" fill="#161A10" />
      <defs>
        <clipPath id={clip}>
          <rect width="64" height="33" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clip})`}>
        <circle cx="32" cy="33" r="17" fill="#D9F05A" />
        <rect x="10" y="28.4" width="44" height="2" fill="#161A10" />
      </g>
      <path
        d="M25.5 22.5l4.5 4.5 9-9.5"
        fill="none"
        stroke="#161A10"
        strokeWidth="3.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <g stroke="#EFE8DA" strokeWidth="3" strokeLinecap="round">
        <path d="M10 36h44" />
        <path d="M29 39.5L20 54M35 39.5L44 54" />
      </g>
      <path d="M32 42.5v2.5M32 48v3.5" stroke="#D9F05A" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
