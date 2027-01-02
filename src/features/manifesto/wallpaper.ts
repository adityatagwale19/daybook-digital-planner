import type { Manifesto } from './manifestoStore';

/** Splits text into lines that fit a width. */
function wrap(ctx: CanvasRenderingContext2D, text: string, width: number) {
  const out: string[] = [];
  let line = '';
  for (const w of text.split(/\s+/)) {
    const next = line ? `${line} ${w}` : w;
    if (ctx.measureText(next).width > width && line) {
      out.push(line);
      line = w;
    } else line = next;
  }
  if (line) out.push(line);
  return out;
}

/** The manifesto as a 1080×1920 lock-screen wallpaper on deep navy, leaving room for the clock. */
export async function drawManifestoWallpaper(m: Manifesto) {
  await document.fonts?.ready;
  const W = 1080;
  const H = 1920;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d')!;
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#0C0E09');
  g.addColorStop(1, '#161A10');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // The lime glow rising from the bottom, like Today's sunrise
  const glow = ctx.createRadialGradient(W / 2, H * 1.08, 0, W / 2, H * 1.08, H * 0.6);
  glow.addColorStop(0, 'rgba(201,229,76,0.42)');
  glow.addColorStop(1, 'rgba(201,229,76,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  const pad = 90;
  const width = W - pad * 2;
  const head = "'Fraunces Variable', Georgia, serif";
  const body = "'Instrument Sans Variable', system-ui, sans-serif";

  // Fit the text into the space under the clock: shrink until it fits
  for (let size = 44; size >= 22; size -= 1) {
    ctx.font = `700 ${size + 8}px ${head}`;
    const titleLines = wrap(ctx, m.title, width);
    ctx.font = `400 ${size}px ${body}`;
    const bodyLines = m.lines.map((l) => wrap(ctx, l, width - 50));
    const lh = size * 1.38;
    const total =
      titleLines.length * (size + 14) * 1.2 +
      40 +
      bodyLines.reduce((n, b) => n + b.length * lh + size * 0.45, 0) +
      180;
    if (total > H - 560 - 150 && size > 22) continue;

    let y = 560;
    ctx.fillStyle = '#A3AA8F';
    ctx.font = `700 24px ${body}`;
    ctx.fillText('MY PERSONAL MANIFESTO', pad, y);
    y += 56;
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `700 ${size + 8}px ${head}`;
    for (const t of titleLines) {
      ctx.fillText(t, pad, y);
      y += (size + 14) * 1.2;
    }
    y += 30;
    ctx.font = `400 ${size}px ${body}`;
    bodyLines.forEach((b) => {
      ctx.fillStyle = '#D9F05A';
      ctx.fillText('•', pad, y);
      ctx.fillStyle = '#F2F5E6';
      b.forEach((t, k) => ctx.fillText(t, pad + 50, y + k * lh));
      y += b.length * lh + size * 0.45;
    });
    y += 40;
    ctx.textAlign = 'center';
    if (m.motto) {
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `700 ${size + 4}px ${body}`;
      ctx.fillText(m.motto.toUpperCase(), W / 2, y);
      y += size * 1.8;
    }
    if (m.closing) {
      ctx.fillStyle = '#C9E54C';
      ctx.font = `500 ${size}px ${body}`;
      for (const t of wrap(ctx, m.closing, width)) {
        ctx.fillText(t, W / 2, y);
        y += size * 1.3;
      }
    }
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.font = `600 22px ${body}`;
    ctx.fillText('daycraft.', W / 2, H - 90);
    break;
  }
  return c;
}

export async function shareManifestoWallpaper(m: Manifesto) {
  const c = await drawManifestoWallpaper(m);
  const blob = await new Promise<Blob | null>((r) => c.toBlob(r, 'image/png'));
  if (!blob) return;
  const file = new File([blob], 'daycraft-manifesto.png', { type: 'image/png' });
  if (/Android|iPhone|iPad/i.test(navigator.userAgent) && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: 'My manifesto' });
      return;
    } catch {
      // cancelled: download instead
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = file.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
