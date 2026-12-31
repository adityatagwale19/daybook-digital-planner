import {
  actionAtCell,
  AREA_COLORS,
  areaAtBlock,
  areaComplete,
  gridTotals,
  type PlanGrid,
} from './planGrid';

/*
 * Draws the plan grid as a picture: a 9:16 phone wallpaper or a 1:1 Instagram post.
 * Plain canvas drawing, no libraries. Done squares show a tick in their area's colour.
 */

export type WallpaperShape = 'phone' | 'post';

const FONT = "'Plus Jakarta Sans Variable', system-ui, sans-serif";

/** Splits text into lines that fit a width, at most `max` lines. */
function wrap(ctx: CanvasRenderingContext2D, text: string, width: number, max: number) {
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
  return lines.slice(0, max);
}

function drawText(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  cy: number,
  width: number,
  size: number,
  weight: number,
  color: string,
) {
  // Shrink until the longest word fits, so single long words never spill out
  const longest = text.split(/\s+/).reduce((a, b) => (b.length > a.length ? b : a), '');
  ctx.font = `${weight} ${size}px ${FONT}`;
  while (size > 10 && ctx.measureText(longest).width > width) {
    size -= 1;
    ctx.font = `${weight} ${size}px ${FONT}`;
  }
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const lines = wrap(ctx, text, width, 3);
  const lh = size * 1.18;
  lines.forEach((l, i) => ctx.fillText(l, cx, cy + (i - (lines.length - 1) / 2) * lh));
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export async function drawWallpaper(grid: PlanGrid, shape: WallpaperShape, dark: boolean) {
  await document.fonts?.ready;
  const W = 1080;
  const H = shape === 'phone' ? 1920 : 1080;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  // Background and aurora
  const ink = dark ? '#EEF0FF' : '#15172E';
  const muted = dark ? '#A2A6CC' : '#5C6080';
  ctx.fillStyle = dark ? '#0E1024' : '#F3F4F9';
  ctx.fillRect(0, 0, W, H);
  const glows: [number, number, string][] = dark
    ? [
        [0.1, 0.08, '#5B3FD6'],
        [0.95, 0.3, '#0F8F88'],
        [0.05, 0.85, '#8A3F5A'],
        [0.9, 0.98, '#2F4FB0'],
      ]
    : [
        [0.1, 0.08, '#C9B8FF'],
        [0.95, 0.3, '#9FE7E0'],
        [0.05, 0.85, '#FFD6BF'],
        [0.9, 0.98, '#BFD2FF'],
      ];
  for (const [gx, gy, c] of glows) {
    const g = ctx.createRadialGradient(gx * W, gy * H, 0, gx * W, gy * H, W * 0.6);
    g.addColorStop(0, c + (dark ? '88' : 'cc'));
    g.addColorStop(1, c + '00');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  // Grid placement: phone leaves room at the top for the lock-screen clock
  const pad = 48;
  const size = W - pad * 2;
  const top = shape === 'phone' ? 620 : pad;
  const gap = 10;
  const block = (size - gap * 2) / 3;
  const cell = (block - 8) / 3;
  const { done, planned } = gridTotals(grid);

  if (shape === 'phone') {
    drawText(ctx, `${done} of ${planned} done`, W / 2, top - 60, W - 200, 34, 700, muted);
  }

  for (let b = 0; b < 9; b++) {
    const bx = pad + (b % 3) * (block + gap);
    const by = top + Math.floor(b / 3) * (block + gap);
    const ai = areaAtBlock(b);
    ctx.fillStyle = dark ? 'rgba(30,33,66,0.72)' : 'rgba(255,255,255,0.72)';
    roundRect(ctx, bx, by, block, block, 26);
    ctx.fill();

    if (ai === -1) {
      drawText(
        ctx,
        grid.title || 'My plan',
        bx + block / 2,
        by + block / 2 - 20,
        block - 40,
        50,
        800,
        ink,
      );
      drawText(ctx, `${done} / ${planned}`, bx + block / 2, by + block - 50, block, 28, 700, muted);
      continue;
    }
    const area = grid.areas[ai];
    const color = AREA_COLORS[ai % AREA_COLORS.length];
    for (let c = 0; c < 9; c++) {
      const cx = bx + 4 + (c % 3) * cell;
      const cy = by + 4 + Math.floor(c / 3) * cell;
      const xi = actionAtCell(c);
      if (xi === -1) {
        ctx.fillStyle = color;
        roundRect(ctx, cx + 3, cy + 3, cell - 6, cell - 6, 16);
        ctx.fill();
        const label = areaComplete(area) ? `★ ${area.name}` : area.name;
        drawText(ctx, label, cx + cell / 2, cy + cell / 2, cell - 14, 19, 800, '#fff');
        continue;
      }
      const action = area.actions[xi];
      if (!action?.text.trim()) continue;
      if (action.done) {
        ctx.fillStyle = color + (dark ? '55' : '33');
        roundRect(ctx, cx + 3, cy + 3, cell - 6, cell - 6, 14);
        ctx.fill();
      }
      drawText(
        ctx,
        action.text,
        cx + cell / 2,
        cy + cell / 2,
        cell - 14,
        16,
        action.done ? 700 : 600,
        ink,
      );
      if (action.done) {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(cx + cell - 16, cy + 16, 9, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  if (shape === 'phone') {
    drawText(ctx, 'Made with Daybook', W / 2, H - 130, W, 26, 600, muted);
  }
  return canvas;
}

/** Shares the picture where the phone can (WhatsApp, Instagram…), otherwise downloads it. */
export async function shareWallpaper(grid: PlanGrid, shape: WallpaperShape, dark: boolean) {
  const canvas = await drawWallpaper(grid, shape, dark);
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/png'));
  if (!blob) return;
  const name = `daybook-plan-${shape}.png`;
  const file = new File([blob], name, { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: grid.title });
      return;
    } catch {
      // Cancelled or blocked: fall back to a download
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
