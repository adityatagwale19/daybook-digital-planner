/*
 * A small confetti burst in festival colours, made of plain DOM pieces animated with the
 * Web Animations API. Nothing runs when the person prefers reduced motion.
 */
const COLORS = ['#FFB020', '#F2367A', '#0AA3A8', '#2FBF71', '#8B5CF6', '#4C7DFF', '#FF8A1F'];

const reducedMotion = () =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export function burst(
  x: number,
  y: number,
  { count = 26, spread = 1 }: { count?: number; spread?: number } = {},
) {
  if (reducedMotion() || typeof document === 'undefined' || !document.body.animate) return;
  const layer = document.createElement('div');
  layer.setAttribute('aria-hidden', 'true');
  layer.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:200;overflow:hidden';
  document.body.appendChild(layer);

  let finished = 0;
  for (let i = 0; i < count; i++) {
    const piece = document.createElement('i');
    const size = 6 + Math.random() * 6;
    const round = i % 3 === 0;
    piece.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${size}px;height:${round ? size : size * 0.45}px;background:${COLORS[i % COLORS.length]};border-radius:${round ? '50%' : '2px'}`;
    layer.appendChild(piece);
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
    const dist = (60 + Math.random() * 90) * spread;
    const dx = Math.cos(angle) * dist;
    const dy = Math.sin(angle) * dist - 40 * spread;
    const anim = piece.animate(
      [
        { transform: 'translate(-50%,-50%) rotate(0deg) scale(1)', opacity: 1 },
        {
          transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) rotate(${Math.random() * 540}deg) scale(1)`,
          opacity: 1,
          offset: 0.6,
        },
        {
          transform: `translate(calc(-50% + ${dx * 1.1}px), calc(-50% + ${dy + 120 * spread}px)) rotate(${Math.random() * 720}deg) scale(0.6)`,
          opacity: 0,
        },
      ],
      { duration: 1100 + Math.random() * 500, easing: 'cubic-bezier(0.2, 0.7, 0.3, 1)' },
    );
    anim.onfinish = () => {
      finished++;
      if (finished === count) layer.remove();
    };
  }
}

/** Confetti from the middle of an element, for example a checkbox that was just ticked. */
export function burstFrom(el: Element | null, options?: { count?: number; spread?: number }) {
  if (!el) return;
  const r = el.getBoundingClientRect();
  burst(r.left + r.width / 2, r.top + r.height / 2, options);
}
