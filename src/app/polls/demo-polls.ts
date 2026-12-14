import type { Category, Poll, Vote } from './poll';

const ONE_HOUR = 60 * 60 * 1000;

const teamActivities = { id: 'team-activities', name: 'Team activities' };
const healthAndWellness = { id: 'health-and-wellness', name: 'Health & Wellness' };
const gaming = { id: 'gaming', name: 'Gaming & Entertainment' };

const categories: Category[] = [teamActivities, healthAndWellness, gaming];

interface DemoPoll {
  id: string;
  title: string;
  categoryId?: string;
  hoursUntilDeadline?: number;
  options: { text: string; voteCount: number }[];
}

const demoPolls: DemoPoll[] = [
  {
    id: 'demo-team-event',
    title: 'Let’s Plan the Next Team Event Together',
    categoryId: teamActivities.id,
    hoursUntilDeadline: 24,
    options: [
      { text: 'Cooking class', voteCount: 6 },
      { text: 'Escape room', voteCount: 3 },
      { text: 'Outdoor activity', voteCount: 1 },
    ],
  },
  {
    id: 'demo-wellness',
    title: 'Fit & wellness survey!',
    categoryId: healthAndWellness.id,
    hoursUntilDeadline: 48,
    options: [
      { text: 'Stretching break', voteCount: 2 },
      { text: 'Group walk', voteCount: 4 },
    ],
  },
  {
    id: 'demo-gaming',
    title: 'Gaming habits and favorite games!',
    categoryId: gaming.id,
    hoursUntilDeadline: 72,
    options: [
      { text: 'Strategy games', voteCount: 3 },
      { text: 'Adventure games', voteCount: 2 },
    ],
  },
  {
    id: 'demo-break',
    title: 'What helps you recharge during a break?',
    options: [
      { text: 'A quiet moment', voteCount: 0 },
      { text: 'A short walk', voteCount: 0 },
    ],
  },
  {
    id: 'demo-team-lunch',
    title: 'Where should we go for team lunch?',
    categoryId: teamActivities.id,
    hoursUntilDeadline: -24,
    options: [
      { text: 'Pizza place', voteCount: 5 },
      { text: 'Food market', voteCount: 2 },
    ],
  },
  {
    id: 'demo-wellness-session',
    title: 'Which wellness session would you join?',
    categoryId: healthAndWellness.id,
    hoursUntilDeadline: -48,
    options: [
      { text: 'Mindfulness', voteCount: 2 },
      { text: 'Yoga', voteCount: 3 },
    ],
  },
];

export function createDemoData(startTime: number) {
  const polls: Poll[] = [];
  const votes: Vote[] = [];

  for (const demo of demoPolls) {
    const poll: Poll = { id: demo.id, title: demo.title, categoryId: demo.categoryId, options: [] };
    if (demo.hoursUntilDeadline !== undefined) {
      poll.deadline = startTime + demo.hoursUntilDeadline * ONE_HOUR;
    }

    for (const [index, demoOption] of demo.options.entries()) {
      const optionId = `${poll.id}-option-${index + 1}`;
      poll.options.push({ id: optionId, text: demoOption.text });

      // Jede Beispielstimme gehört zu einer eigenen Person.
      for (let number = 1; number <= demoOption.voteCount; number++) {
        const voteId = `${optionId}-vote-${number}`;
        votes.push({ id: voteId, pollId: poll.id, optionId, voterId: voteId });
      }
    }

    polls.push(poll);
  }

  return { categories, polls, votes };
}
