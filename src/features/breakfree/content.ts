/* Content for Break free. Kept separate from the logic so it is easy to review and translate. */
export const KINDS = {
  alcohol: { icon: '🍺', label: 'Alcohol', verb: 'drinking' },
  smoking: { icon: '🚬', label: 'Smoking / vaping', verb: 'smoking' },
  tobacco: { icon: '🌿', label: 'Gutkha / tobacco', verb: 'chewing tobacco' },
  adult: { icon: '🔞', label: 'Adult content', verb: 'watching adult content' },
  social: { icon: '📱', label: 'Social media / scrolling', verb: 'scrolling' },
  gaming: { icon: '🎮', label: 'Gaming', verb: 'gaming' },
  betting: { icon: '🎲', label: 'Betting / gambling', verb: 'betting' },
  sugar: { icon: '🍩', label: 'Sugar / junk food', verb: 'junk food' },
  caffeine: { icon: '☕', label: 'Too much caffeine', verb: 'caffeine' },
  weed: { icon: '🌱', label: 'Weed / drugs', verb: 'using' },
  other: { icon: '✨', label: 'Something else', verb: 'it' },
} as const;

export type KindId = keyof typeof KINDS;

/** Days free, label, badge */
export const MILESTONES: [number, string, string][] = [
  [1, '1 day', '🌱'],
  [3, '3 days', '🌿'],
  [7, '1 week', '⭐'],
  [14, '2 weeks', '🔥'],
  [30, '1 month', '🏅'],
  [60, '2 months', '💪'],
  [90, '90 days', '🏆'],
  [180, '6 months', '🌟'],
  [365, '1 year', '👑'],
];

export const QUIT_STEPS: { id: string; title: string; why: string }[] = [
  {
    id: 'why',
    title: 'Write down why you want to quit',
    why: 'Your own reasons work better than anyone else’s. Read them when it gets hard.',
  },
  { id: 'date', title: 'Pick your start', why: 'Today is fine. A clear start date makes it real.' },
  {
    id: 'triggers',
    title: 'Know your triggers',
    why: 'Places, people, feelings and times when the urge shows up. HALT helps: Hungry, Angry, Lonely, Tired.',
  },
  {
    id: 'ifthen',
    title: 'Make if-then plans',
    why: '“If I feel bored at 10 pm, then I’ll take a shower and read.” Plans made in advance beat willpower in the moment.',
  },
  {
    id: 'access',
    title: 'Make it harder to reach',
    why: 'Delete the app, block the site, don’t keep it at home, change the route, hand over the card. Distance beats willpower.',
  },
  {
    id: 'tell',
    title: 'Tell one person you trust',
    why: 'Add them as your support person so you can call them from the SOS screen.',
  },
  {
    id: 'replace',
    title: 'Replace it with something good',
    why: 'A walk, a call, a cold glass of water, push-ups, a hobby. Your brain needs something in its place.',
  },
];

export const TIPS: Record<KindId, string[]> = {
  alcohol: [
    'Keep no alcohol at home for the first months.',
    'Have an answer ready: “I’m not drinking these days.” No explanation needed.',
    'Plan alcohol-free evenings and weekends, especially the first few.',
    'Fizzy water with lime, nimbu pani or chaas in hand at parties helps.',
  ],
  smoking: [
    'Nicotine cravings usually peak in the first week and get weaker after that.',
    'Avoid the tea-and-cigarette moment: change where and when you have tea for a while.',
    'Nicotine replacement (gum, patches) can help; ask a doctor or pharmacist.',
    'Keep your hands and mouth busy: saunf, cloves, sugar-free gum, a stress ball.',
  ],
  tobacco: [
    'Throw away every packet and avoid shops where you used to buy it.',
    'Saunf, elaichi or cloves can replace the habit of something in your mouth.',
    'Tell the people you chewed with that you’ve stopped.',
    'Ask a doctor about nicotine replacement if cravings are strong.',
  ],
  adult: [
    'Put the phone outside the bedroom at night. Late nights alone are the most common trigger.',
    'Turn on SafeSearch and a content filter; it adds a pause before acting.',
    'Urges often come from boredom, stress or loneliness. Name the feeling first.',
    'Go outside, shower, work out or call someone when the urge hits.',
  ],
  social: [
    'Turn off all non-essential notifications.',
    'Use your phone’s Digital Wellbeing / Screen Time limits for the worst apps.',
    'Move social apps off the home screen, or log out after each use.',
    'Charge the phone outside the bedroom; use a real alarm clock.',
  ],
  gaming: [
    'Set fixed gaming windows instead of open-ended play.',
    'Uninstall the one game that takes the most time.',
    'Replace evening gaming with a sport or a social plan.',
    'Remove saved cards from game stores to stop in-game spending.',
  ],
  betting: [
    'Delete betting apps and block them; many banks let you block gambling payments.',
    'Hand over control of extra money to someone you trust for a while.',
    'Never try to “win back” losses. That is the trap.',
    'Track the money you’re saving here; it adds up fast.',
  ],
  sugar: [
    'Don’t keep sweets and chips at home; buy single portions if at all.',
    'Eat proper meals with protein; long gaps make cravings worse.',
    'Drink water first: thirst is easy to mistake for a craving.',
    'Fruit, nuts or roasted chana as a first swap.',
  ],
  caffeine: [
    'Cut down slowly, one cup at a time, to avoid headaches.',
    'No caffeine after 2 pm helps sleep.',
    'Switch some cups to decaf or herbal tea.',
    'Drink a glass of water before each cup.',
  ],
  weed: [
    'Avoid the places and friends you used with, for now.',
    'Sleep may be rough for a while; keep a steady bedtime.',
    'Exercise helps with restlessness and mood.',
    'Talk to a doctor or the de-addiction helpline (14446) for support.',
  ],
  other: [
    'Notice what happens just before the urge.',
    'Make it harder to start and easier to stop.',
    'Replace it with something you enjoy.',
    'Track your progress here every day.',
  ],
};

/** What happens after the last cigarette (CDC and American Lung Association timelines). */
export const SMOKE_TIMELINE: [label: string, what: string][] = [
  ['20 minutes', 'Heart rate and blood pressure drop.'],
  ['12 hours', 'Carbon monoxide in your blood drops to normal.'],
  [
    '2 weeks to 3 months',
    'Circulation and lung function improve; heart attack risk begins to drop.',
  ],
  ['1 to 9 months', 'Coughing and shortness of breath decrease.'],
  ['1 year', 'Added risk of coronary heart disease is about half that of a smoker’s.'],
];

export const HELPLINES: { number: string; name: string; about: string }[] = [
  {
    number: '14416',
    name: 'Tele-MANAS',
    about: 'Free 24×7 mental health support in many languages (Government of India)',
  },
  {
    number: '14446',
    name: 'De-addiction helpline',
    about:
      'National toll-free helpline for drug and alcohol de-addiction counselling (Ministry of Social Justice)',
  },
  {
    number: '1933',
    name: 'MANAS',
    about: 'National narcotics helpline; can connect you to de-addiction counselling',
  },
];
