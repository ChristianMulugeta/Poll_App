import type { NewPoll, Poll } from './poll';

const TWO_DAYS_IN_MILLISECONDS = 48 * 60 * 60 * 1000;

interface PollErrors {
  title?: string;
  options?: string;
  deadline?: string;
}

export function validateNewPoll(poll: NewPoll, now: number): PollErrors {
  const errors: PollErrors = {};

  if (poll.title.trim() === '') {
    errors.title = 'Gib einen Titel ein.';
  }

  const optionTexts = poll.options.map((option) => option.trim().toLowerCase());
  if (optionTexts.length < 2 || optionTexts.includes('')) {
    errors.options = 'Gib mindestens zwei Antwortoptionen ein und fülle alle Optionsfelder aus.';
  } else if (new Set(optionTexts).size !== optionTexts.length) {
    errors.options = 'Die Antwortoptionen müssen sich unterscheiden.';
  }

  if (poll.deadline !== undefined && (!Number.isFinite(poll.deadline) || poll.deadline <= now)) {
    errors.deadline = 'Wähle ein gültiges Datum in der Zukunft.';
  }

  return errors;
}

export function isPollClosed(poll: Poll, now: number): boolean {
  return poll.deadline !== undefined && poll.deadline <= now;
}

export function isPollEndingSoon(poll: Poll, now: number): boolean {
  if (poll.deadline === undefined || isPollClosed(poll, now)) {
    return false;
  }

  return poll.deadline - now <= TWO_DAYS_IN_MILLISECONDS;
}

export function sortPollsByDeadline(polls: readonly Poll[]): Poll[] {
  return [...polls].sort((first, second) => {
    const firstDeadline = first.deadline ?? Infinity;
    const secondDeadline = second.deadline ?? Infinity;

    if (firstDeadline === secondDeadline) {
      return first.id.localeCompare(second.id);
    }

    return firstDeadline - secondDeadline;
  });
}
