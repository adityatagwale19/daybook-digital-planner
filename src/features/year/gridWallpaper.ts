import { actionAtCell, areaAtBlock, areaComplete, gridTotals, type PlanGrid } from './planGrid';

/*
 * Draws the plan grid as a picture: a 9:16 phone wallpaper or a 1:1 Instagram post.
 * Drawn like a printed planner page: cream paper, thin lines, thick block lines, serif type.
 * Done squares get a lime highlight and a tick.
 */

export type WallpaperShape = 'phone' | 'post';

const FONT = "'Fraunces Variable', Georgia, serif";
const LIME = '#DDF247';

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

export async function drawWallpaper(grid: PlanGrid, shape: WallpaperShape, dark: boolean) {
  await document.fonts?.ready;
  const W = 1080;
  const H = shape === 'phone' ? 1920 : 1080;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  const ink = dark ? '#F1ECE2' : '#1F1B16';
  const paper = dark ? '#201D19' : '#EFEBE3';
  const line = dark ? 'rgba(241,236,226,0.22)' : 'rgba(31,27,22,0.22)';
  const muted = dark ? '#B3AA9C' : '#6E665B';
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, W, H);

  // Grid placement: phone leaves room at the top for the lock-screen clock
  const pad = shape === 'phone' ? 48 : 40;
  const size = W - pad * 2;
  const top = shape === 'phone' ? 620 : pad;
  const block = size / 3;
  const cell = block / 3;
  const { done, planned } = gridTotals(grid);

  if (shape === 'phone') {
    drawText(ctx, `${done} of ${planned} done`, W / 2, top - 60, W - 200, 36, 600, muted);
  }

  for (let b = 0; b < 9; b++) {
    const bx = pad + (b % 3) * block;
    const by = top + Math.floor(b / 3) * block;
    const ai = areaAtBlock(b);

    // The centre block is drawn after the lines
    if (ai === -1) continue;
    const area = grid.areas[ai];
    for (let c = 0; c < 9; c++) {
      const cx = bx + (c % 3) * cell;
      const cy = by + Math.floor(c / 3) * cell;
      const xi = actionAtCell(c);
      if (xi === -1) {
        if (areaComplete(area)) {
          ctx.fillStyle = LIME;
          ctx.fillRect(cx + 6, cy + 6, cell - 12, cell - 12);
        }
        ctx.strokeStyle = ink;
        ctx.lineWidth = 4;
        ctx.strokeRect(cx + 6, cy + 6, cell - 12, cell - 12);
        drawText(
          ctx,
          area.name,
          cx + cell / 2,
          cy + cell / 2,
          cell - 22,
          22,
          700,
          areaComplete(area) ? '#1F1B16' : ink,
        );
        continue;
      }
      const action = area.actions[xi];
      if (!action?.text.trim()) continue;
      if (action.done) {
        ctx.fillStyle = LIME + 'CC';
        ctx.fillRect(cx, cy, cell, cell);
        ctx.fillStyle = '#1F1B16';
        ctx.font = `800 16px ${FONT}`;
        ctx.textAlign = 'right';
        ctx.fillText('✓', cx + cell - 6, cy + 16);
      }
      drawText(
        ctx,
        action.text,
        cx + cell / 2,
        cy + cell / 2,
        cell - 14,
        17,
        400,
        action.done ? '#1F1B16' : ink,
      );
    }
  }

  // Lines: thin between squares, thick between blocks and round the edge
  ctx.strokeStyle = line;
  ctx.lineWidth = 1.5;
  for (let i = 1; i < 9; i++) {
    if (i % 3 === 0) continue;
    ctx.beginPath();
    ctx.moveTo(pad + i * cell, top);
    ctx.lineTo(pad + i * cell, top + size);
    ctx.moveTo(pad, top + i * cell);
    ctx.lineTo(pad + size, top + i * cell);
    ctx.stroke();
  }
  // The centre block has no inner lines
  ctx.fillStyle = dark ? '#2A2621' : '#F7F4EE';
  ctx.fillRect(pad + block + 2, top + block + 2, block - 4, block - 4);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 6;
  ctx.strokeRect(pad + block + 12, top + block + 12, block - 24, block - 24);
  drawText(
    ctx,
    (grid.title || 'My plan').toUpperCase(),
    pad + block * 1.5,
    top + block * 1.5 - 8,
    block - 60,
    62,
    700,
    ink,
  );
  drawText(
    ctx,
    `${done} / ${planned}`,
    pad + block * 1.5,
    top + block * 2 - 42,
    block,
    22,
    600,
    muted,
  );
  ctx.lineWidth = 4;
  for (let i = 1; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(pad + i * block, top);
    ctx.lineTo(pad + i * block, top + size);
    ctx.moveTo(pad, top + i * block);
    ctx.lineTo(pad + size, top + i * block);
    ctx.stroke();
  }
  ctx.lineWidth = 7;
  ctx.strokeRect(pad, top, size, size);

  if (shape === 'phone') {
    drawText(ctx, 'Made with Daycraft', W / 2, H - 130, W, 26, 600, muted);
  }
  return canvas;
}

/** Shares the picture where the phone can (WhatsApp, Instagram…), otherwise downloads it. */
export async function shareWallpaper(grid: PlanGrid, shape: WallpaperShape, dark: boolean) {
  const canvas = await drawWallpaper(grid, shape, dark);
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/png'));
  if (!blob) return;
  const name = `daycraft-plan-${shape}.png`;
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
