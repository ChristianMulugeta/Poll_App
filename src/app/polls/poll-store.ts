import { DOCUMENT } from '@angular/common';
import { DestroyRef, Injectable, inject, signal } from '@angular/core';
import { createDemoData } from './demo-polls';
import type { Category, NewPoll, Poll, Vote } from './poll';
import { isPollClosed, validateNewPoll } from './poll-rules';

const DATABASE_NAME = 'poll-app';
const DATABASE_VERSION = 2;
const DATA_CHANGED = 'data-changed';
// Alle Tabs eines Browserprofils verwenden dieselbe Teilnehmerkennung.
const LOCAL_VOTER_ID = 'local-profile';

interface PollData {
  readonly categories: readonly Category[];
  readonly polls: readonly Poll[];
  readonly votes: readonly Vote[];
}

@Injectable({ providedIn: 'root' })
export class PollStore {
  private readonly browser = inject(DOCUMENT).defaultView;
  private readonly dataState = signal<PollData | undefined>(undefined);
  private readonly loadErrorState = signal<unknown>(undefined);
  private databaseConnection?: Promise<IDBDatabase>;
  private channel?: BroadcastChannel;
  private latestLoadId = 0;

  readonly data = this.dataState.asReadonly();
  readonly loadError = this.loadErrorState.asReadonly();

  constructor() {
    const destroyRef = inject(DestroyRef);
    const reload = () => void this.load();

    if (this.browser?.BroadcastChannel) {
      this.channel = new this.browser.BroadcastChannel(DATABASE_NAME);
      this.channel.onmessage = (event: MessageEvent<unknown>) => {
        if (event.data === DATA_CHANGED) reload();
      };
    }

    this.browser?.addEventListener('focus', reload);
    destroyRef.onDestroy(() => {
      this.browser?.removeEventListener('focus', reload);
      this.channel?.close();
      this.channel = undefined;
      void this.databaseConnection?.then(
        (database) => database.close(),
        () => undefined,
      );
    });
  }

  async load(): Promise<void> {
    // Nur der letzte Ladeaufruf darf die Anzeige aktualisieren.
    const loadId = ++this.latestLoadId;

    try {
      const database = await this.openDatabase();
      const transaction = database.transaction(['categories', 'polls', 'votes']);
      const [categories, polls, votes] = await Promise.all([
        requestResult<Category[]>(transaction.objectStore('categories').getAll()),
        requestResult<Poll[]>(transaction.objectStore('polls').getAll()),
        requestResult<Vote[]>(transaction.objectStore('votes').getAll()),
        transactionFinished(transaction),
      ]);

      if (loadId === this.latestLoadId) {
        this.dataState.set({ categories, polls, votes });
        this.loadErrorState.set(undefined);
      }
    } catch (error) {
      if (loadId === this.latestLoadId) this.loadErrorState.set(error);
    }
  }

  async createPoll(input: NewPoll): Promise<Poll> {
    const database = await this.openDatabase();
    const errors = Object.values(validateNewPoll(input, Date.now()));
    if (errors.length > 0) throw new Error(errors.join(' '));

    const poll: Poll = {
      id: crypto.randomUUID(),
      title: input.title.trim(),
      options: input.options.map((text) => ({ id: crypto.randomUUID(), text: text.trim() })),
      description: input.description?.trim() || undefined,
      categoryId: input.categoryId || undefined,
      deadline: input.deadline,
    };

    const transaction = database.transaction('polls', 'readwrite');
    transaction.objectStore('polls').add(poll);
    await transactionFinished(transaction);
    await this.notifyTabsAndReload();
    return poll;
  }

  async vote(pollId: string, optionId: string): Promise<void> {
    const database = await this.openDatabase();
    const vote: Vote = { id: crypto.randomUUID(), pollId, optionId, voterId: LOCAL_VOTER_ID };
    const transaction = database.transaction(['polls', 'votes'], 'readwrite');
    const pollRequest: IDBRequest<Poll | undefined> = transaction.objectStore('polls').get(pollId);
    let validationError: Error | undefined;

    // IndexedDB erlaubt das Schreiben hier, solange die Leseanfrage noch verarbeitet wird.
    pollRequest.onsuccess = () => {
      const poll = pollRequest.result;
      if (!poll?.options.some((option) => option.id === optionId)) {
        validationError = new Error('Die Antwortoption gehört zu keiner passenden Umfrage.');
        transaction.abort();
        return;
      }
      if (isPollClosed(poll, Date.now())) {
        validationError = new Error('Diese Umfrage ist bereits abgeschlossen.');
        transaction.abort();
        return;
      }

      transaction.objectStore('votes').add(vote);
    };

    try {
      await transactionFinished(transaction);
    } catch (error) {
      if (validationError) throw validationError;
      if (error instanceof DOMException && error.name === 'ConstraintError') {
        throw new Error('Du hast bei dieser Umfrage bereits abgestimmt.');
      }
      throw error;
    }

    await this.notifyTabsAndReload();
  }

  private async notifyTabsAndReload(): Promise<void> {
    this.channel?.postMessage(DATA_CHANGED);
    await this.load();
  }

  private openDatabase(): Promise<IDBDatabase> {
    this.databaseConnection ??= new Promise<IDBDatabase>((resolve, reject) => {
      const indexedDB = this.browser?.indexedDB;
      if (!indexedDB) {
        reject(new Error('Der Browserspeicher ist nicht verfügbar.'));
        return;
      }

      const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
      request.onupgradeneeded = (event) => {
        const database = request.result;
        if (event.oldVersion === 0) {
          database.createObjectStore('polls', { keyPath: 'id' });
          const votes = database.createObjectStore('votes', { keyPath: 'id' });
          // Der Index erzwingt eine Stimme pro Umfrage und Browserprofil, auch bei zwei Tabs.
          votes.createIndex('poll-and-voter', ['pollId', 'voterId'], { unique: true });
        }

        const transaction = request.transaction;
        if (event.oldVersion < 2 && transaction) this.saveDemoData(transaction);
      };
      request.onsuccess = () => {
        const database = request.result;
        database.onversionchange = () => {
          database.close();
          this.databaseConnection = undefined;
        };
        resolve(database);
      };
      request.onerror = () => reject(request.error);
    }).catch((error: unknown) => {
      this.databaseConnection = undefined;
      throw error;
    });

    return this.databaseConnection;
  }

  private saveDemoData(transaction: IDBTransaction): void {
    // Das Upgrade speichert alle Demodaten gemeinsam und läuft nur beim Wechsel auf Version 2.
    const categories = transaction.db.createObjectStore('categories', { keyPath: 'id' });
    const polls = transaction.objectStore('polls');
    const votes = transaction.objectStore('votes');
    const demo = createDemoData(Date.now());

    for (const category of demo.categories) categories.add(category);
    for (const poll of demo.polls) polls.add(poll);
    for (const vote of demo.votes) votes.add(vote);
  }
}

function requestResult<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function transactionFinished(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onabort = () => reject(transaction.error ?? new Error('Speichern abgebrochen.'));
  });
}
