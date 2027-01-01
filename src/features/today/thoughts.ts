/** A short thought for each day. Written for Daycraft; one is picked by the day of the year. */
export const THOUGHTS = [
  'Small steps still move you forward.',
  'You don’t have to do it all. Just the next thing.',
  'Done is a beautiful word.',
  'Today counts, even if it’s a slow one.',
  'Rest is part of the plan.',
  'Be proud of how far you’ve come.',
  'One good hour can change the whole day.',
  'Start where you are. Use what you have.',
  'Your future self is cheering for you.',
  'Progress, not perfection.',
  'A tiny habit, kept, beats a big plan, forgotten.',
  'Make today a little lighter than yesterday.',
  'Drink water. Breathe. Then begin.',
  'You are allowed to begin again, any time.',
  'Celebrate the boring wins too.',
  'Focus on what you can do today.',
  'Kind words to yourself count as progress.',
  'Every streak starts with day one.',
  'The best time to start was yesterday. The next best is now.',
  'Do it scared. Do it slowly. Just do it.',
  'Clear the small things so the big things have room.',
  'Your pace is still a pace.',
  'Show up for five minutes. Let momentum do the rest.',
  'Good days are built, not found.',
  'Make space for joy on the list.',
  'Hard things get easier when they become habits.',
  'Finish one thing before you start the next.',
  'Write it down. Your mind is for ideas, not for holding them.',
  'The plan is a guide, not a judge.',
  'Look how much you’ve already done.',
  'Today is a fresh page.',
];

export function thoughtFor(date: Date): string {
  const start = new Date(date.getFullYear(), 0, 0);
  const day = Math.floor((date.getTime() - start.getTime()) / 86_400_000);
  return THOUGHTS[day % THOUGHTS.length];
}
