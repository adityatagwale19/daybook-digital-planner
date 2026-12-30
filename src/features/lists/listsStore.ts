import { createCollection } from '@/lib/storage/createCollection';

export interface ListItem {
  id: string;
  text: string;
  qty: string;
  unit: string;
  done: boolean;
}

export interface List {
  id: string;
  name: string;
  emoji: string;
  items: ListItem[];
  created: number;
}

export const UNITS = ['', 'pcs', 'kg', 'g', 'L', 'ml', 'dozen', 'pack', 'box'];

export const LIST_TEMPLATES: { name: string; emoji: string; items: string[] }[] = [
  {
    name: 'Groceries',
    emoji: '🛒',
    items: [
      'Milk',
      'Bread',
      'Eggs',
      'Rice',
      'Atta',
      'Dal',
      'Onions',
      'Tomatoes',
      'Vegetables',
      'Fruit',
    ],
  },
  {
    name: 'Packing',
    emoji: '🧳',
    items: [
      'Clothes',
      'Toothbrush',
      'Charger',
      'Power bank',
      'Medicines',
      'ID card',
      'Wallet',
      'Sunglasses',
    ],
  },
  { name: 'Books to read', emoji: '📚', items: [] },
  { name: 'Movies to watch', emoji: '🎬', items: [] },
  { name: 'Gift ideas', emoji: '🎁', items: [] },
];

export const useListsStore = createCollection<List>('lists');

export const newItem = (text: string, qty = '', unit = ''): ListItem => ({
  id: crypto.randomUUID(),
  text: text.trim(),
  qty,
  unit,
  done: false,
});

/** Reads "2 kg rice" or "rice 2 kg" into quantity, unit and name. */
export function parseItem(input: string): ListItem {
  const text = input.trim();
  const unitPattern = UNITS.filter(Boolean).join('|');
  const front = text.match(new RegExp(`^(\\d+(?:\\.\\d+)?)\\s*(${unitPattern})?\\s+(.+)$`, 'i'));
  if (front) return newItem(front[3], front[1], front[2] ?? '');
  const back = text.match(new RegExp(`^(.+?)\\s+(\\d+(?:\\.\\d+)?)\\s*(${unitPattern})?$`, 'i'));
  if (back) return newItem(back[1], back[2], back[3] ?? '');
  return newItem(text);
}

export function migrateLegacyLists(raw: unknown): List[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((l) => {
    if (!l || typeof l !== 'object' || typeof (l as { name?: unknown }).name !== 'string')
      return [];
    const list = l as {
      id?: string;
      name: string;
      emoji?: string;
      items?: unknown[];
      created?: number;
    };
    const items = (Array.isArray(list.items) ? list.items : []).flatMap((i) => {
      const it = i as {
        id?: string;
        text?: unknown;
        done?: boolean;
        qty?: unknown;
        unit?: unknown;
      };
      if (typeof it?.text !== 'string') return [];
      return [
        {
          id: it.id ?? crypto.randomUUID(),
          text: it.text,
          qty: it.qty ? String(it.qty) : '',
          unit: typeof it.unit === 'string' ? it.unit : '',
          done: !!it.done,
        },
      ];
    });
    return [
      {
        id: list.id ?? crypto.randomUUID(),
        name: list.name,
        emoji: list.emoji ?? '📝',
        items,
        created: list.created ?? Date.now(),
      },
    ];
  });
}
