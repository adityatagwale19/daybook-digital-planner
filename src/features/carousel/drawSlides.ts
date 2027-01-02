/*
 * Draws carousel slides for Instagram with plain canvas: a paper style (cream, ink, serif)
 * and a cinema style (dark, lime glow, poster type). No libraries.
 */

export interface Slide {
  kicker: string;
  title: string;
  lines: string[];
  /** A big number or word shown huge, for stat slides. */
  big?: string;
}

export type SlideStyle = 'paper' | 'cinema';
export const FORMATS = {
  square: { label: '1:1 post', w: 1080, h: 1080 },
  portrait: { label: '4:5 post', w: 1080, h: 1350 },
  story: { label: '9:16 story', w: 1080, h: 1920 },
} as const;
export type SlideFormat = keyof typeof FORMATS;

const SERIF = "'Fraunces Variable', Georgia, serif";
const SANS = "'Instrument Sans Variable', system-ui, sans-serif";
const POSTER = "'Fraunces Variable', Georgia, serif";
const HAND = "'Caveat Variable', cursive";

function wrap(ctx: CanvasRenderingContext2D, text: string, width: number) {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (ctx.measureText(next).width > width && line) {
      lines.push(line);
      line = w;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

function background(ctx: CanvasRenderingContext2D, style: SlideStyle, w: number, h: number) {
  if (style === 'paper') {
    ctx.fillStyle = '#F6F0E3';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(31,27,22,0.07)';
    ctx.lineWidth = 2;
    for (let y = 120; y < h; y += 54) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(200,85,122,0.4)';
    ctx.beginPath();
    ctx.moveTo(96, 0);
    ctx.lineTo(96, h);
    ctx.stroke();
    return;
  }
  ctx.fillStyle = '#0C0E09';
  ctx.fillRect(0, 0, w, h);
  const g = ctx.createRadialGradient(w / 2, h * 0.92, 0, w / 2, h * 0.92, w * 0.9);
  g.addColorStop(0, 'rgba(232,247,160,0.75)');
  g.addColorStop(0.35, 'rgba(201,229,76,0.35)');
  g.addColorStop(1, 'rgba(12,14,9,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  // Hills
  ctx.fillStyle = '#3D4A14';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.86);
  ctx.bezierCurveTo(w * 0.3, h * 0.8, w * 0.6, h * 0.88, w, h * 0.82);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.fill();
  ctx.fillStyle = '#161A10';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.93);
  ctx.bezierCurveTo(w * 0.4, h * 0.89, w * 0.7, h * 0.95, w, h * 0.91);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.fill();
}

export async function drawSlide(
  slide: Slide,
  index: number,
  total: number,
  style: SlideStyle,
  format: SlideFormat,
) {
  await document.fonts?.ready;
  const { w, h } = FORMATS[format];
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  background(ctx, style, w, h);

  const paper = style === 'paper';
  const ink = paper ? '#1F1B16' : '#F2F5E6';
  const accent = paper ? '#4A6110' : '#D9F05A';
  const left = paper ? 140 : 90;
  const width = w - left - 90;
  let y = format === 'story' ? 300 : 170;

  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = accent;
  ctx.font = paper ? `600 46px ${HAND}` : `700 34px ${SANS}`;
  ctx.fillText(slide.kicker, left, y);
  y += paper ? 40 : 30;

  if (slide.big) {
    ctx.fillStyle = ink;
    ctx.font = paper ? `600 260px ${SERIF}` : `700 280px ${POSTER}`;
    y += 250;
    ctx.fillText(slide.big, left - 8, y);
    y += 40;
  }

  ctx.fillStyle = ink;
  const titleSize = slide.big ? 64 : format === 'square' ? 92 : 104;
  ctx.font = paper ? `600 ${titleSize}px ${SERIF}` : `700 ${titleSize + 6}px ${POSTER}`;
  for (const line of wrap(ctx, slide.title, width)) {
    y += titleSize * 1.12;
    ctx.fillText(line, left, y);
  }

  y += 50;
  ctx.font = `500 ${paper ? 40 : 38}px ${SANS}`;
  ctx.fillStyle = paper ? '#3D3830' : 'rgba(242,245,230,0.85)';
  for (const item of slide.lines) {
    for (const [i, line] of wrap(ctx, item, width - 50).entries()) {
      y += 56;
      if (y > h - 230) break;
      if (i === 0) {
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.arc(left + 10, y - 13, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = paper ? '#3D3830' : 'rgba(242,245,230,0.85)';
      }
      ctx.fillText(line, left + 44, y);
    }
    y += 12;
  }

  // Footer: page count and name
  ctx.font = `700 30px ${SANS}`;
  ctx.fillStyle = paper ? 'rgba(31,27,22,0.55)' : 'rgba(242,245,230,0.6)';
  ctx.fillText(`${index + 1} / ${total}`, left, h - 80);
  ctx.textAlign = 'right';
  ctx.fillText('Made with Daycraft', w - 90, h - 80);
  ctx.textAlign = 'left';
  return canvas;
}
