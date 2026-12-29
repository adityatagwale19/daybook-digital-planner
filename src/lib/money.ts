/** ₹1,23,456 — Indian digit grouping, no paise. */
export const inr = (n: number) =>
  `${n < 0 ? '−' : ''}₹${Math.round(Math.abs(n)).toLocaleString('en-IN')}`;

/** Short Indian amounts: ₹12.4 L, ₹1.25 Cr, ₹45,000. */
export function lakhs(n: number): string {
  const a = Math.abs(n);
  const sign = n < 0 ? '−' : '';
  if (a >= 1e7) return `${sign}₹${+(a / 1e7).toFixed(2)} Cr`;
  if (a >= 1e5) return `${sign}₹${+(a / 1e5).toFixed(2)} L`;
  return sign + inr(a);
}

/** Reads "1,50,000", "₹ 2500" or "1.5" as a number. Anything else is 0. */
export function parseAmount(text: string | number): number {
  const n = parseFloat(String(text).replace(/[₹,\s]/g, ''));
  return Number.isFinite(n) ? n : 0;
}
