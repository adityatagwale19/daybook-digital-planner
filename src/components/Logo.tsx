import { useId } from 'react';

/**
 * The Daycraft mark: a person growing like a tree, arms raised, in a new day's sunrise,
 * at the end of a path. Growth, a fresh start, and the way you get there.
 */
export function Logo({ size = 28 }: { size?: number }) {
  const clip = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <rect width="64" height="64" rx="15" fill="#161A10" />
      <defs>
        <clipPath id={clip}>
          <rect width="64" height="38.5" />
        </clipPath>
      </defs>
      <circle cx="32" cy="38.5" r="21.5" fill="#D9F05A" clipPath={`url(#${clip})`} />
      <g fill="#A9CF45" stroke="#161A10" strokeWidth="1.3">
        <circle cx="21.5" cy="21" r="5" />
        <circle cx="42.5" cy="21" r="5" />
        <circle cx="26" cy="15.5" r="5" />
        <circle cx="38" cy="15.5" r="5" />
        <circle cx="32" cy="12.5" r="5" />
      </g>
      <circle cx="32" cy="26" r="3" fill="#161A10" />
      <g fill="none" stroke="#161A10" strokeLinecap="round" strokeLinejoin="round">
        <path d="M32 30.5v8" strokeWidth="3.6" />
        <path d="M23 21.5l9 9.5 9-9.5" strokeWidth="3" />
      </g>
      <g stroke="#EFE8DA" strokeWidth="3" strokeLinecap="round">
        <path d="M8 41h48" />
        <path d="M29 44.5L21.5 56.5M35 44.5L42.5 56.5" />
      </g>
      <path d="M32 47.2v2.4M32 52v3" stroke="#D9F05A" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
