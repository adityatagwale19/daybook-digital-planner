import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { deleteImage, saveImage } from '@/lib/images/imageStore';
import { idbStorage } from '@/lib/storage/idbStorage';

export interface VisionTile {
  id: string;
  /** Stored photo id, or null for a words tile. */
  imageId: string | null;
  text: string;
  caption: string;
  area: string;
  created: number;
}

interface VisionState {
  tiles: VisionTile[];
  addPhoto: (blob: Blob, caption?: string, area?: string) => Promise<VisionTile>;
  addWords: (text: string, area?: string) => VisionTile;
  updateTile: (id: string, change: Partial<Pick<VisionTile, 'text' | 'caption' | 'area'>>) => void;
  removeTile: (id: string) => Promise<void>;
  addMany: (tiles: VisionTile[]) => void;
}

const tile = (over: Partial<VisionTile>): VisionTile => ({
  id: crypto.randomUUID(),
  imageId: null,
  text: '',
  caption: '',
  area: '',
  created: Date.now(),
  ...over,
});

export const useVisionStore = create<VisionState>()(
  persist(
    (set, get) => ({
      tiles: [],
      addPhoto: async (blob, caption = '', area = '') => {
        const imageId = crypto.randomUUID();
        await saveImage(imageId, blob);
        const t = tile({ imageId, caption, area });
        set((s) => ({ tiles: [...s.tiles, t] }));
        return t;
      },
      addWords: (text, area = '') => {
        const t = tile({ text: text.trim(), area });
        set((s) => ({ tiles: [...s.tiles, t] }));
        return t;
      },
      updateTile: (id, change) =>
        set((s) => ({ tiles: s.tiles.map((t) => (t.id === id ? { ...t, ...change } : t)) })),
      removeTile: async (id) => {
        const t = get().tiles.find((x) => x.id === id);
        set((s) => ({ tiles: s.tiles.filter((x) => x.id !== id) }));
        if (t?.imageId) await deleteImage(t.imageId);
      },
      addMany: (tiles) => set((s) => ({ tiles: [...s.tiles, ...tiles] })),
    }),
    {
      name: 'daybook.vision',
      version: 1,
      storage: createJSONStorage(() => idbStorage),
      partialize: ({ tiles }) => ({ tiles }),
    },
  ),
);
