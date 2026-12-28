import type { Category, Poll, Vote } from './poll';

const ONE_HOUR = 60 * 60 * 1000;

const TEAM_ACTIVITIES: Category = { id: 'team-activities', name: 'Team activities' };
const HEALTH_AND_WELLNESS: Category = { id: 'health-and-wellness', name: 'Health & Wellness' };
const GAMING: Category = { id: 'gaming', name: 'Gaming & Entertainment' };

export const CATEGORIES: Category[] = [
  TEAM_ACTIVITIES,
  HEALTH_AND_WELLNESS,
  GAMING,
  { id: 'education', name: 'Education & Learning' },
  { id: 'lifestyle', name: 'Lifestyle & Preferences' },
  { id: 'technology', name: 'Technology & Innovation' },
];

interface DemoPoll {
  id: string;
  title: string;
  categoryId?: string;
  hoursUntilDeadline?: number;
  options: { text: string; voteCount: number }[];
}

const DEMO_POLLS: DemoPoll[] = [
  {
    id: 'demo-team-event',
    title: 'Let’s Plan the Next Team Event Together',
    categoryId: TEAM_ACTIVITIES.id,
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
    categoryId: HEALTH_AND_WELLNESS.id,
    hoursUntilDeadline: 48,
    options: [
      { text: 'Stretching break', voteCount: 2 },
      { text: 'Group walk', voteCount: 4 },
    ],
  },
  {
    id: 'demo-gaming',
    title: 'Gaming habits and favorite games!',
    categoryId: GAMING.id,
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
    categoryId: TEAM_ACTIVITIES.id,
    hoursUntilDeadline: -24,
    options: [
      { text: 'Pizza place', voteCount: 5 },
      { text: 'Food market', voteCount: 2 },
    ],
  },
  {
    id: 'demo-wellness-session',
    title: 'Which wellness session would you join?',
    categoryId: HEALTH_AND_WELLNESS.id,
    hoursUntilDeadline: -48,
    options: [
      { text: 'Mindfulness', voteCount: 2 },
      { text: 'Yoga', voteCount: 3 },
    ],
  },
];

interface DemoData {
  categories: Category[];
  polls: Poll[];
  votes: Vote[];
}

/** Set demo deadlines relative to the first launch. */
export function createDemoData(startTime: number): DemoData {
  const polls = DEMO_POLLS.map((demo) => createDemoPoll(demo, startTime));
  const votes = DEMO_POLLS.flatMap((demo, index) => createDemoVotes(demo, polls[index]));
  return { categories: CATEGORIES, polls, votes };
}

/** Give each answer a stable ID. */
function createDemoPoll(demo: DemoPoll, startTime: number): Poll {
  const hours = demo.hoursUntilDeadline;
  return {
    id: demo.id,
    title: demo.title,
    categoryId: demo.categoryId,
    options: demo.options.map((option, index) => ({
      id: `${demo.id}-option-${index + 1}`,
      text: option.text,
    })),
    deadline: hours === undefined ? undefined : startTime + hours * ONE_HOUR,
  };
}

/** Each demo vote belongs to a different person. */
function createDemoVotes(demo: DemoPoll, poll: Poll): Vote[] {
  const votes: Vote[] = [];
  for (const [index, option] of demo.options.entries()) {
    const optionId = poll.options[index].id;
    for (let number = 1; number <= option.voteCount; number++) {
      const id = `${optionId}-vote-${number}`;
      votes.push({ id, pollId: poll.id, optionId, voterId: id });
    }
  }
  return votes;
}
