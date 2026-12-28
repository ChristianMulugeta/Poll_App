import { CATEGORIES, createDemoData } from './demo-polls';
import type { Category, NewPoll, Poll, PollData, Vote } from './poll';
import { isPollClosed, validateNewPoll } from './poll-rules';

export const DATABASE_NAME = 'poll-app';
const DATABASE_VERSION = 2;
const DEMO_DATA_VERSION = 2;

/** Öffnet den Speicher und kümmert sich um das Upgrade älterer Versionen. */
export function openPollDatabase(factory: IDBFactory | undefined): Promise<IDBDatabase> {
  if (!factory) return Promise.reject(new Error('Der Browserspeicher ist nicht verfügbar.'));
  return new Promise((resolve, reject) => {
    const request = factory.open(DATABASE_NAME, DATABASE_VERSION);
    request.onupgradeneeded = (event) => upgradeDatabase(request, event.oldVersion);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

/** Erstellt Tabellen und den eindeutigen Index innerhalb derselben Upgrade-Transaktion. */
function upgradeDatabase(request: IDBOpenDBRequest, oldVersion: number): void {
  const database = request.result;
  if (oldVersion === 0) {
    database.createObjectStore('polls', { keyPath: 'id' });
    const votes = database.createObjectStore('votes', { keyPath: 'id' });
    votes.createIndex('poll-and-voter', ['pollId', 'voterId'], { unique: true });
  }
  if (oldVersion < DEMO_DATA_VERSION && request.transaction) saveDemoData(request.transaction);
}

/** Legt die Demodaten nur bei der ersten Einrichtung oder beim vorgesehenen Upgrade an. */
function saveDemoData(transaction: IDBTransaction): void {
  const categories = transaction.db.createObjectStore('categories', { keyPath: 'id' });
  const polls = transaction.objectStore('polls');
  const votes = transaction.objectStore('votes');
  const demo = createDemoData(Date.now());

  for (const category of demo.categories) categories.add(category);
  for (const poll of demo.polls) polls.add(poll);
  for (const vote of demo.votes) votes.add(vote);
}

/** Liest Kategorien, Umfragen und Stimmen aus einem gemeinsamen Datenstand. */
export async function readPollData(database: IDBDatabase): Promise<PollData> {
  const transaction = database.transaction(['categories', 'polls', 'votes']);
  const [categories, polls, votes] = await Promise.all([
    requestResult<Category[]>(transaction.objectStore('categories').getAll()),
    requestResult<Poll[]>(transaction.objectStore('polls').getAll()),
    requestResult<Vote[]>(transaction.objectStore('votes').getAll()),
    transactionFinished(transaction),
  ]);
  // Older databases may only have the first three categories.
  const allCategories = new Map(CATEGORIES.map((category) => [category.id, category]));
  for (const category of categories) allCategories.set(category.id, category);
  return { categories: [...allCategories.values()], polls, votes };
}

/** Prüft den Entwurf und vergibt feste IDs für Umfrage und Antwortoptionen. */
export function preparePoll(input: NewPoll): Poll {
  const errors = Object.values(validateNewPoll(input, Date.now()));
  if (errors.length > 0) throw new Error(errors.join(' '));
  return {
    id: crypto.randomUUID(),
    title: input.title.trim(),
    options: input.options.map((text) => ({ id: crypto.randomUUID(), text: text.trim() })),
    description: input.description?.trim() || undefined,
    categoryId: input.categoryId || undefined,
    deadline: input.deadline,
  };
}

/** Prüft die Stimme gegen den Stand innerhalb der laufenden Schreibtransaktion. */
function voteError(poll: Poll | undefined, vote: Vote): Error | undefined {
  if (!poll?.options.some((option) => option.id === vote.optionId)) {
    return new Error('Die Antwortoption gehört zu keiner passenden Umfrage.');
  }
  if (isPollClosed(poll, Date.now())) return new Error('Diese Umfrage ist bereits abgeschlossen.');
  return undefined;
}

/** Schreibt direkt im Lese-Callback, solange IndexedDB die Transaktion aktiv hält. */
export function writeVote(database: IDBDatabase, vote: Vote): Promise<void> {
  const transaction = database.transaction(['polls', 'votes'], 'readwrite');
  const request: IDBRequest<Poll | undefined> = transaction.objectStore('polls').get(vote.pollId);
  let error: Error | undefined;
  request.onsuccess = () => {
    error = voteError(request.result, vote);
    if (error) transaction.abort();
    else transaction.objectStore('votes').add(vote);
  };
  return transactionFinished(transaction).catch((reason: unknown) => {
    throw error ?? reason;
  });
}

/** Liefert das Ergebnis einer einzelnen IndexedDB-Anfrage. */
function requestResult<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

/** Bestätigt auch bei Schreibvorgängen erst den Abschluss der ganzen Transaktion. */
export function transactionFinished(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onabort = () => reject(transaction.error ?? new Error('Speichern abgebrochen.'));
  });
}
