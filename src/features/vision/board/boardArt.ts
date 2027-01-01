import type { FilterId, ShapeId } from './boardStore';

/** Shape outlines (in a 100 × 100 box), used for shapes and photo cut-outs. */
export const SHAPES: Record<ShapeId, string> = {
  circle: 'M50 0A50 50 0 1 1 49.9 0Z',
  heart: 'M50 92C20 70 0 52 0 30A25 25 0 0 1 50 18A25 25 0 0 1 100 30C100 52 80 70 50 92Z',
  star: 'M50 2L63 36L99 38L70 60L80 96L50 75L20 96L30 60L1 38L37 36Z',
  blob: 'M52 2C74 2 96 16 98 40C100 62 88 86 64 96C42 104 14 94 5 72C-4 50 6 22 26 10C34 5 42 2 52 2Z',
  arch: 'M0 100V50A50 50 0 0 1 100 50V100Z',
  burst:
    'M50 0L58 22L80 10L72 33L96 35L77 50L96 65L72 67L80 90L58 78L50 100L42 78L20 90L28 67L4 65L23 50L4 35L28 33L20 10L42 22Z',
  line: 'M0 46H100V54H0Z',
};

/** Photo filters as CSS. */
export const FILTERS: Record<FilterId, string> = {
  none: 'none',
  bw: 'grayscale(1) contrast(1.05)',
  warm: 'sepia(0.35) saturate(1.2)',
  fade: 'contrast(0.85) brightness(1.08) saturate(0.8)',
  vivid: 'saturate(1.45) contrast(1.08)',
};
