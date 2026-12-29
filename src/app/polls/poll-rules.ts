import type { NewPoll, NewQuestion, Poll, Question, Vote } from './poll';

export const MIN_ANSWERS = 2;
export const MAX_ANSWERS = 6;
export const ONE_SECOND = 1000;
export const ONE_DAY = 24 * 60 * 60 * ONE_SECOND;

const ENDING_SOON_WINDOW = 2 * ONE_DAY;

export interface PollErrors {
  title?: string;
  questions?: (string | undefined)[];
  options?: (string | undefined)[];
  deadline?: string;
}

/** Check the title, questions and optional deadline. */
export function validateNewPoll(poll: NewPoll, now: number): PollErrors {
  const errors = validateQuestions([poll, ...(poll.additionalQuestions ?? [])]);
  if (poll.title.trim() === '') errors.title = 'Enter a survey name.';
  const deadline = poll.deadline;
  if (deadline !== undefined && (!Number.isFinite(deadline) || deadline <= now)) {
    errors.deadline = 'Choose a date and time in the future.';
  }
  return errors;
}

/** Only the first question can use the survey name. */
function validateQuestions(questions: NewQuestion[]): PollErrors {
  const errors: PollErrors = {};
  const questionErrors: string[] = [];
  const answerErrors: string[] = [];
  for (const [index, question] of questions.entries()) {
    if (index > 0 && !question.question?.trim()) questionErrors[index] = 'Enter a question.';
    const message = answerError(question.options);
    if (message) answerErrors[index] = message;
  }
  if (questionErrors.length) errors.questions = questionErrors;
  if (answerErrors.length) errors.options = answerErrors;
  return errors;
}

/** Compare the answers within one question. */
function answerError(options: string[]): string | undefined {
  const texts = options.map((option) => option.trim().toLowerCase());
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
  if (poll.deadline === undefined) return false;
  const remaining = poll.deadline - now;
  return remaining > 0 && remaining <= ENDING_SOON_WINDOW;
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
