import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { idbStorage } from '@/lib/storage/idbStorage';
import type { Shareable } from './context';
import { PROVIDERS, type ProviderId } from './providers';

/** Assistant settings. The key itself lives encrypted in secretStore, and chats are not saved. */
interface AssistantState {
  provider: ProviderId;
  model: string;
  share: Shareable[];
  hasKey: boolean;
  update: (change: Partial<Omit<AssistantState, 'update'>>) => void;
}

export const useAssistantStore = create<AssistantState>()(
  persist(
    (set) => ({
      provider: 'anthropic',
      model: PROVIDERS.anthropic.model,
      share: ['tasks', 'calendar', 'habits', 'goals'],
      hasKey: false,
      update: (change) => set(change),
    }),
    {
      name: 'daybook.assistant',
      version: 1,
      storage: createJSONStorage(() => idbStorage),
      partialize: ({ provider, model, share, hasKey }) => ({ provider, model, share, hasKey }),
    },
  ),
);
