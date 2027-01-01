import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { addDays } from '@/lib/date';
import { idbStorage } from '@/lib/storage/idbStorage';

/*
 * Personal rules: short promises you live by, grouped (Money, Health…). Up to three sit
 * pinned on Today, and each evening you check which ones you kept.
 */

export const RULE_GROUPS = ['Money', 'Health', 'Work', 'Mind', 'People'] as const;
export type RuleGroup = (typeof RULE_GROUPS)[number];
export const MAX_PINNED = 3;

export interface Rule {
  id: string;
  text: string;
  group: RuleGroup;
  pinned: boolean;
}

interface RulesState {
  rules: Rule[];
  /** For each day, the rules kept (true) or broken (false). Missing means not checked. */
  checks: Record<string, Record<string, boolean>>;
  addRule: (text: string, group: RuleGroup) => void;
  removeRule: (id: string) => void;
  togglePin: (id: string) => void;
  check: (day: string, ruleId: string, kept: boolean) => void;
}

const rule = (text: string, group: RuleGroup, pinned = false): Rule => ({
  id: crypto.randomUUID(),
  text,
  group,
  pinned,
});

export const useRules = create<RulesState>()(
  persist(
    (set) => ({
      rules: [
        rule('No phone for the first hour', 'Mind', true),
        rule('Save before I spend', 'Money', true),
        rule('Move my body every day', 'Health', true),
        rule('Never skip twice', 'Health'),
        rule('Ship something small every day', 'Work'),
        rule('Call family every Sunday', 'People'),
      ],
      checks: {},
      addRule: (text, group) => set((s) => ({ rules: [...s.rules, rule(text, group)] })),
      removeRule: (id) => set((s) => ({ rules: s.rules.filter((r) => r.id !== id) })),
      togglePin: (id) =>
        set((s) => {
          const target = s.rules.find((r) => r.id === id);
          if (!target) return s;
          const pinnedCount = s.rules.filter((r) => r.pinned).length;
          if (!target.pinned && pinnedCount >= MAX_PINNED) return s;
          return { rules: s.rules.map((r) => (r.id === id ? { ...r, pinned: !r.pinned } : r)) };
        }),
      check: (day, ruleId, kept) =>
        set((s) => ({ checks: { ...s.checks, [day]: { ...s.checks[day], [ruleId]: kept } } })),
    }),
    {
      name: 'daybook.rules',
      version: 1,
      storage: createJSONStorage(() => idbStorage),
      partialize: ({ rules, checks }) => ({ rules, checks }),
    },
  ),
);

/** A day counts as kept when every rule was checked and kept. */
export function dayKept(rules: Rule[], checks: Record<string, boolean> | undefined) {
  return rules.length > 0 && rules.every((r) => checks?.[r.id] === true);
}

/** Days in a row, ending today or yesterday, with every rule kept. */
export function keptStreak(
  rules: Rule[],
  all: Record<string, Record<string, boolean>>,
  day: string,
) {
  let d = dayKept(rules, all[day]) ? day : addDays(day, -1);
  let n = 0;
  while (dayKept(rules, all[d])) {
    n++;
    d = addDays(d, -1);
  }
  return n;
}
