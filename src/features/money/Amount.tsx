import { useMoneyPrivacy } from './privacy';
import { inr, lakhs } from '@/lib/money';

/** An amount that blurs when "hide amounts" is on. */
export function Amount({ value, short = false }: { value: number; short?: boolean }) {
  const hidden = useMoneyPrivacy((s) => s.hidden);
  return (
    <span
      className={`amt ${hidden ? 'is-hidden' : ''}`}
      aria-label={hidden ? 'Amount hidden' : undefined}
    >
      {short ? lakhs(value) : inr(value)}
    </span>
  );
}
