import { del, get, set } from 'idb-keyval';

/** Photos are stored as blobs in IndexedDB, outside the JSON state, so saving stays fast. */
const key = (id: string) => `daybook.img.${id}`;

export const saveImage = (id: string, blob: Blob) => set(key(id), blob);
export const loadImage = (id: string) => get<Blob>(key(id));
export const deleteImage = (id: string) => del(key(id));

/**
 * Shrinks a photo so the longest side is at most `max` pixels and saves it as JPEG.
 * Phone photos are often 4–8 MB; this brings them to a few hundred KB.
 */
export async function shrinkImage(file: Blob, max = 1600, quality = 0.85): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Could not process the image'))),
      'image/jpeg',
      quality,
    ),
  );
}

/** Turns a data: URL (how the old app stored photos) into a Blob. */
export function dataUrlToBlob(dataUrl: string): Blob | null {
  const match = dataUrl.match(/^data:([^;,]+)?(;base64)?,(.*)$/s);
  if (!match) return null;
  const [, type = 'application/octet-stream', b64, data] = match;
  const bytes = b64
    ? Uint8Array.from(atob(data), (c) => c.charCodeAt(0))
    : new TextEncoder().encode(decodeURIComponent(data));
  return new Blob([bytes], { type });
}
