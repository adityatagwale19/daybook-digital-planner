import { dataUrlToBlob, saveImage } from '@/lib/images/imageStore';
import type { VisionTile } from './visionStore';

/**
 * Old vision tiles: { id, img?, text?, caption?, area? }, with photos kept as
 * data URLs in a separate images map. Photos are saved as blobs here.
 */
export async function migrateLegacyVision(raw: unknown, images: unknown): Promise<VisionTile[]> {
  if (!Array.isArray(raw)) return [];
  const imgs = images && typeof images === 'object' ? (images as Record<string, unknown>) : {};
  const out: VisionTile[] = [];

  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const v = item as Record<string, unknown>;
    if (typeof v.id !== 'string') continue;
    const str = (x: unknown) => (typeof x === 'string' ? x : '');

    let imageId: string | null = null;
    const src = typeof v.img === 'string' ? imgs[v.img] : undefined;
    if (typeof src === 'string') {
      const blob = dataUrlToBlob(src);
      if (blob) {
        imageId = crypto.randomUUID();
        await saveImage(imageId, blob);
      }
    }
    if (!imageId && !str(v.text).trim()) continue;

    out.push({
      id: v.id,
      imageId,
      text: str(v.text),
      caption: str(v.caption),
      area: str(v.area),
      created: typeof v.created === 'number' ? v.created : Date.now(),
    });
  }
  return out;
}
