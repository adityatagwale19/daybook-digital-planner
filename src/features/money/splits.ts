import type { SplitMethod } from './wealthStore';

export type BucketKind = 'need' | 'want' | 'save' | 'give';

export const KIND_COLORS: Record<BucketKind, string> = {
  need: '#3D6FB4',
  want: '#E0652B',
  save: '#4F7A5A',
  give: '#C99A3E',
};

export const SPLITS: Record<
  SplitMethod,
  {
    name: string;
    about: string;
    buckets: [label: string, pct: number, kind: BucketKind, icon: string][];
  }
> = {
  '503020': {
    name: '50 / 30 / 20',
    about: 'Half for needs, 30% for wants, 20% saved and invested. Simple and well known.',
    buckets: [
      ['Needs (rent, EMI, bills, groceries)', 50, 'need', '🏠'],
      ['Wants (eating out, shopping, trips)', 30, 'want', '🎉'],
      ['Save and invest', 20, 'save', '📈'],
    ],
  },
  first: {
    name: 'Pay yourself first',
    about: 'Invest on salary day before spending. Whatever is left is free to spend, guilt-free.',
    buckets: [
      ['SIP and investments', 25, 'save', '📈'],
      ['Emergency fund', 5, 'save', '🛟'],
      ['Fixed bills and EMI', 40, 'need', '🧾'],
      ['Daily spending', 25, 'want', '🛒'],
      ['Giving', 5, 'give', '🤲'],
    ],
  },
  family: {
    name: 'Indian family',
    about: 'For a joint family: home, parents, children and the future, all planned.',
    buckets: [
      ['Rent or home EMI', 25, 'need', '🏠'],
      ['Household and groceries', 20, 'need', '🛒'],
      ['Parents and family', 10, 'give', '👪'],
      ['Children and education', 5, 'need', '🎒'],
      ['SIP and investments', 20, 'save', '📈'],
      ['Emergency fund', 5, 'save', '🛟'],
      ['Insurance premiums', 5, 'need', '🛡️'],
      ['Personal and fun', 10, 'want', '🎉'],
    ],
  },
  aggressive: {
    name: 'Aggressive saver (FIRE)',
    about: 'Live on half, invest the rest. Fast if your fixed costs are low.',
    buckets: [
      ['Needs', 40, 'need', '🏠'],
      ['Wants', 10, 'want', '🎉'],
      ['SIP and investments', 40, 'save', '📈'],
      ['Emergency and goals', 10, 'save', '🛟'],
    ],
  },
  six: {
    name: 'Six jars',
    about:
      'Necessities 55, long-term savings 10, learning 10, play 10, financial freedom 10, giving 5.',
    buckets: [
      ['Necessities', 55, 'need', '🏠'],
      ['Financial freedom (invest)', 10, 'save', '📈'],
      ['Long-term savings', 10, 'save', '🏦'],
      ['Learning', 10, 'need', '📚'],
      ['Play', 10, 'want', '🎉'],
      ['Giving', 5, 'give', '🤲'],
    ],
  },
};
