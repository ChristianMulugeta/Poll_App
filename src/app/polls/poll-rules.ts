import type { NewPoll, NewQuestion, Poll, Question, Vote } from './poll';

export const MIN_ANSWERS = 2;
export const MAX_ANSWERS = 6;
export const ONE_SECOND = 1000;
export const ONE_DAY = 24 * 60 * 60 * ONE_SECOND;

const ENDING_SOON_WINDOW = 2 * ONE_DAY;

interface PollErrors {
  title?: string;
  options?: string;
  deadline?: string;
}

/** Check the title, questions and optional deadline. */
export function validateNewPoll(poll: NewPoll, now: number): PollErrors {
  const errors: PollErrors = {};
  if (poll.title.trim() === '') errors.title = 'Enter a survey name.';
  for (const question of [poll, ...(poll.additionalQuestions ?? [])]) {
    const error = questionError(question, question !== poll);
    if (error) {
      errors.options = error;
      break;
    }
  }
  if (poll.deadline !== undefined && (!Number.isFinite(poll.deadline) || poll.deadline <= now)) {
    errors.deadline = 'Choose a date and time in the future.';
  }
  return errors;
}

/** A single question can use the survey title. */
export function questionError(question: NewQuestion, requireName: boolean): string | undefined {
  if (requireName && !question.question?.trim()) return 'Enter a question.';
  const texts = question.options.map((option) => option.trim().toLowerCase());
  if (texts.length > MAX_ANSWERS) return 'Use up to six answers per question.';
  if (texts.length < MIN_ANSWERS || texts.includes('')) {
    return 'Enter at least two answers and fill in every answer field.';
  }
  if (new Set(texts).size !== texts.length) return 'Each answer must be different.';
  return undefined;
}

/** Include the first question even when the poll has no extra questions. */
export function pollQuestions(poll: Poll): Question[] {
  return [poll, ...(poll.additionalQuestions ?? [])];
}

/** A single vote can contain answers to several questions. */
export function selectedOptions(vote: Vote): string[] {
  return [vote.optionId, ...(vote.additionalOptionIds ?? [])];
}

/** Require a valid selection for every question. */
export function isValidSelection(poll: Poll, optionIds: string[]): boolean {
  const selected = new Set(optionIds);
  if (selected.size !== optionIds.length) return false;

  let total = 0;
  for (const question of pollQuestions(poll)) {
    const count = question.options.filter((option) => selected.has(option.id)).length;
    if (count === 0 || (count > 1 && !question.allowMultiple)) return false;
    total += count;
  }
  return total === selected.size;
}

/** Close the poll as soon as its deadline is reached. */
export function isPollClosed(poll: Poll, now: number): boolean {
  return poll.deadline !== undefined && poll.deadline <= now;
}

/** Include polls with exactly 48 hours left. */
export function isPollEndingSoon(poll: Poll, now: number): boolean {
  if (poll.deadline === undefined || isPollClosed(poll, now)) {
    return false;
  }

  return poll.deadline - now <= ENDING_SOON_WINDOW;
}

/** Put undated polls last and break ties by ID. */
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
