import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/** "Hide amounts" for using the Money page in public. Remembered on this device. */
export const useMoneyPrivacy = create<{ hidden: boolean; toggle: () => void }>()(
  persist((set) => ({ hidden: false, toggle: () => set((s) => ({ hidden: !s.hidden })) }), {
    name: 'daybook.money-hidden',
  }),
);
