export function Logo({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <rect width="64" height="64" rx="16" fill="var(--acc)" />
      <path
        d="M20 18h14a12 12 0 0 1 0 24H20z"
        fill="none"
        stroke="#fff"
        strokeWidth="5"
        strokeLinejoin="round"
      />
      <path d="M20 46h24" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}
