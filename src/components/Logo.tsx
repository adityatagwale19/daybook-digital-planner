import { useId } from 'react';

/**
 * The Daycraft mark: a sunrise over the ruled lines of a notebook page.
 * A new day (the lime sun, striped like ruled paper) and the planning that shapes it
 * (the lines beneath, shortening like a path into the distance).
 */
export function Logo({ size = 28 }: { size?: number }) {
  const clip = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <rect width="64" height="64" rx="15" fill="#161A10" />
      <defs>
        <clipPath id={clip}>
          <rect width="64" height="35.5" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clip})`}>
        <circle cx="32" cy="35.5" r="17" fill="#D9F05A" />
        <rect x="10" y="28" width="44" height="2.4" fill="#161A10" />
        <rect x="10" y="22.6" width="44" height="1.8" fill="#161A10" />
      </g>
      <g stroke="#EFE8DA" strokeLinecap="round" strokeWidth="3">
        <path d="M12 39.5h40" />
        <path d="M18 45h28" />
        <path d="M25 50.2h14" />
      </g>
    </svg>
  );
}
