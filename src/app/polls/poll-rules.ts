import type { NewPoll, Poll } from './poll';

export const MIN_ANSWERS = 2;
export const ONE_SECOND = 1000;
export const ONE_DAY = 24 * 60 * 60 * ONE_SECOND;

const ENDING_SOON_WINDOW = 2 * ONE_DAY;

interface PollErrors {
  title?: string;
  options?: string;
  deadline?: string;
}

/** Prüft die Pflichtangaben und die optionale Frist vor dem Speichern. */
export function validateNewPoll(poll: NewPoll, now: number): PollErrors {
  const errors: PollErrors = {};
  if (poll.title.trim() === '') errors.title = 'Enter a survey name.';
  const optionsError = validateOptions(poll.options);
  if (optionsError) errors.options = optionsError;
  if (poll.deadline !== undefined && (!Number.isFinite(poll.deadline) || poll.deadline <= now)) {
    errors.deadline = 'Choose a date and time in the future.';
  }
  return errors;
}

/** Vergleicht Antworttexte unabhängig von Großschreibung und äußeren Leerzeichen. */
function validateOptions(options: string[]): string | undefined {
  const texts = options.map((option) => option.trim().toLowerCase());
  if (texts.length < MIN_ANSWERS || texts.includes('')) {
    return 'Enter at least two answers and fill in every answer field.';
  }
  if (new Set(texts).size !== texts.length) return 'Each answer must be different.';
  return undefined;
}

/** Die Umfrage schließt beim Erreichen ihrer Frist. */
export function isPollClosed(poll: Poll, now: number): boolean {
  return poll.deadline !== undefined && poll.deadline <= now;
}

/** Schließt die obere Grenze des Zeitfensters ein. */
export function isPollEndingSoon(poll: Poll, now: number): boolean {
  if (poll.deadline === undefined || isPollClosed(poll, now)) {
    return false;
  }

  return poll.deadline - now <= ENDING_SOON_WINDOW;
}

/** Ordnet undatierte Umfragen zuletzt und löst Gleichstände nach ID auf. */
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
