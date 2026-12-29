import type { Poll, Question, Vote } from './poll';

const DATE: Question = {
  question: 'Which date would work best for you?',
  allowMultiple: true,
  options: [
    { id: 'september-19', text: '19.09.2025, Friday' },
    { id: 'october-10', text: '10.10.2025, Friday' },
    { id: 'october-11', text: '11.10.2025, Saturday' },
    { id: 'october-31', text: '31.10.2025, Friday' },
  ],
};

const ACTIVITIES: Question = {
  question: 'Choose the activities you prefer',
  resultTitle: 'Choose the activities you prefer?',
  allowMultiple: true,
  options: [
    { id: 'outdoor', text: 'Outdoor adventure like kayaking' },
    { id: 'costume', text: 'Office Costume Party' },
    { id: 'sports', text: 'Bowling, mini-golf, volleyball' },
    { id: 'beach', text: 'Beach party, Music & cocktails' },
    { id: 'escape', text: 'Escape room' },
  ],
};

const PRIORITY: Question = {
  question: 'What’s most important to you in a team event?',
  options: [
    { id: 'bonding', text: 'Team bonding' },
    { id: 'food', text: 'Food and drinks' },
    { id: 'new', text: 'Trying something new' },
    { id: 'relaxed', text: 'Keeping it low-key and stress-free' },
  ],
};

const DURATION: Question = {
  question: 'How long would you prefer the event to last?',
  options: [
    { id: 'half-day', text: 'Half a day' },
    { id: 'full-day', text: 'Full day' },
    { id: 'evening', text: 'Evening only' },
  ],
};

export const TEAM_EVENT: Poll = {
  id: 'demo-team-event-2027',
  title: 'Let’s Plan the Next Team Event Together',
  categoryId: 'team-activities',
  deadline: Date.parse('2027-01-25T10:00:00+01:00'),
  description:
    'We want to create team activities that everyone will enjoy – share your preferences and ideas in our survey to help us plan better experiences together.',
  multipleAnswerHint: 'More than one answers are possible.',
  ...DATE,
  additionalQuestions: [ACTIVITIES, PRIORITY, DURATION],
};

/** Repeat each option ID once per sample selection. */
function sampleAnswers(question: Question, counts: number[]): string[] {
  return question.options.flatMap((option, index) => Array<string>(counts[index]).fill(option.id));
}

/** Each of the 100 sample voters answered all four questions. */
export function createTeamEventVotes(): Vote[] {
  const dates = sampleAnswers(DATE, [27, 44, 3, 26]);
  const activities = sampleAnswers(ACTIVITIES, [60, 0, 14, 26, 0]);
  const priorities = sampleAnswers(PRIORITY, [44, 3, 26, 27]);
  const durations = sampleAnswers(DURATION, [14, 86, 0]);
  return dates.map((optionId, index) => ({
    id: `team-event-vote-${index}`,
    voterId: `team-event-voter-${index}`,
    pollId: TEAM_EVENT.id,
    optionId,
    additionalOptionIds: [activities[index], priorities[index], durations[index]],
  }));
}
