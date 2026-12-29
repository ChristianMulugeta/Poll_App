import { CATEGORIES, createDemoData, TEAM_ACTIVITY } from './demo-polls';
import type { Category, NewPoll, NewQuestion, Poll, PollData, Question, Vote } from './poll';
import { isPollClosed, isValidSelection, selectedOptions, validateNewPoll } from './poll-rules';
import { createTeamEventVotes, TEAM_EVENT } from './team-event';

export const DATABASE_NAME = 'poll-app';
const DATABASE_VERSION = 3;
const DEMO_DATA_VERSION = 2;

/** Open the database and upgrade older versions. */
export function openPollDatabase(factory: IDBFactory | undefined): Promise<IDBDatabase> {
  if (!factory) return Promise.reject(new Error('Der Browserspeicher ist nicht verfügbar.'));
  return new Promise((resolve, reject) => {
    const request = factory.open(DATABASE_NAME, DATABASE_VERSION);
    request.onupgradeneeded = (event) => upgradeDatabase(request, event.oldVersion);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

/** The unique index allows one vote per poll and browser profile. */
function upgradeDatabase(request: IDBOpenDBRequest, oldVersion: number): void {
  const database = request.result;
  if (oldVersion === 0) {
    database.createObjectStore('polls', { keyPath: 'id' });
    const votes = database.createObjectStore('votes', { keyPath: 'id' });
    votes.createIndex('poll-and-voter', ['pollId', 'voterId'], { unique: true });
  }
  if (!request.transaction) return;
  if (oldVersion < DEMO_DATA_VERSION) saveDemoData(request.transaction);
  else if (oldVersion === 2) addTeamEvent(request.transaction);
}

/** Keep the original single question and its votes under a distinct title. */
function addTeamEvent(transaction: IDBTransaction): void {
  const polls = transaction.objectStore('polls');
  const votes = transaction.objectStore('votes');
  const original: IDBRequest<Poll | undefined> = polls.get(TEAM_ACTIVITY.id);
  original.onsuccess = () => {
    if (original.result) polls.put({ ...original.result, title: TEAM_ACTIVITY.title });
  };
  polls.add(TEAM_EVENT);
  for (const vote of createTeamEventVotes()) votes.add(vote);
}

/** Add demo data once. */
function saveDemoData(transaction: IDBTransaction): void {
  const categories = transaction.db.createObjectStore('categories', { keyPath: 'id' });
  const polls = transaction.objectStore('polls');
  const votes = transaction.objectStore('votes');
  const demo = createDemoData(Date.now());

  for (const category of demo.categories) categories.add(category);
  for (const poll of demo.polls) polls.add(poll);
  for (const vote of demo.votes) votes.add(vote);
}

/** Read all three stores in one transaction. */
export async function readPollData(database: IDBDatabase): Promise<PollData> {
  const transaction = database.transaction(['categories', 'polls', 'votes']);
  const categories: IDBRequest<Category[]> = transaction.objectStore('categories').getAll();
  const polls: IDBRequest<Poll[]> = transaction.objectStore('polls').getAll();
  const votes: IDBRequest<Vote[]> = transaction.objectStore('votes').getAll();
  await transactionFinished(transaction);

  // Older databases may only have the first three categories.
  const allCategories = new Map(CATEGORIES.map((category) => [category.id, category]));
  for (const category of categories.result) allCategories.set(category.id, category);
  return { categories: [...allCategories.values()], polls: polls.result, votes: votes.result };
}

/** Give every answer a unique ID, even across questions. */
function prepareQuestion(input: NewQuestion): Question {
  return {
    question: input.question?.trim() || undefined,
    allowMultiple: input.allowMultiple ?? false,
    options: input.options.map((text) => ({ id: crypto.randomUUID(), text: text.trim() })),
  };
}

/** Check the draft before saving it. */
export function preparePoll(input: NewPoll): Poll {
  const errors = Object.values(validateNewPoll(input, Date.now()));
  if (errors.length > 0) throw new Error(errors.join(' '));
  return {
    id: crypto.randomUUID(),
    title: input.title.trim(),
    ...prepareQuestion(input),
    additionalQuestions: input.additionalQuestions?.map(prepareQuestion),
    description: input.description?.trim() || undefined,
    categoryId: input.categoryId || undefined,
    deadline: input.deadline,
  };
}

/** Check the deadline and answers in the same transaction as the vote. */
export function writeVote(database: IDBDatabase, vote: Vote): Promise<void> {
  const transaction = database.transaction(['polls', 'votes'], 'readwrite');
  const request: IDBRequest<Poll | undefined> = transaction.objectStore('polls').get(vote.pollId);
  request.onsuccess = () => {
    const poll = request.result;
    const answers = selectedOptions(vote);
    if (!poll || isPollClosed(poll, Date.now()) || !isValidSelection(poll, answers)) {
      transaction.abort();
      return;
    }
    transaction.objectStore('votes').add(vote);
  };
  return transactionFinished(transaction);
}

/** Wait for the whole transaction to finish. */
export function transactionFinished(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onabort = () => reject(transaction.error ?? new Error('Speichern abgebrochen.'));
  });
}
