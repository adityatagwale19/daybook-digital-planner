import { get } from 'idb-keyval';
import { describe, expect, it } from 'vitest';
import { dataUrlToBlob } from '@/lib/images/imageStore';
import { migrateLegacyVision } from './migrateLegacy';

describe('images', () => {
  it('turns a data URL into a blob', async () => {
    const blob = dataUrlToBlob('data:text/plain;base64,aGVsbG8=');
    expect(blob?.type).toBe('text/plain');
    expect(await blob?.text()).toBe('hello');
    expect(dataUrlToBlob('not a data url')).toBeNull();
  });
});

describe('migrating the old vision board', () => {
  it('keeps words tiles and saves photos as blobs', async () => {
    const tiles = await migrateLegacyVision(
      [
        { id: 'w', text: 'Calm mornings', area: 'Personal' },
        { id: 'p', img: 'img1', caption: 'Our home' },
        { id: 'empty' },
      ],
      { img1: 'data:image/png;base64,iVBORw0KGgo=' },
    );
    expect(tiles.map((t) => t.id)).toEqual(['w', 'p']);
    expect(tiles[1].caption).toBe('Our home');
    // fake-indexeddb can't clone jsdom blobs faithfully, so only check that something was saved.
    expect(await get(`daybook.img.${tiles[1].imageId}`)).toBeDefined();
  });
});
