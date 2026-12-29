import { DestroyRef, Injectable, Signal, inject, linkedSignal, signal } from '@angular/core';

import type { NewPoll, Poll, PollData, Vote } from './poll';
import {
  DATABASE_NAME,
  openPollDatabase,
  preparePoll,
  readPollData,
  transactionFinished,
  writeVote,
} from './poll-database';
import { ONE_SECOND } from './poll-rules';

/** Update deadlines when data arrives and every second afterwards. */
export function currentTime(): Signal<number> {
  const now = linkedSignal({ source: inject(PollStore).data, computation: () => Date.now() });
  const timer = setInterval(() => now.set(Date.now()), ONE_SECOND);
  inject(DestroyRef).onDestroy(() => clearInterval(timer));
  return now.asReadonly();
}

// Tabs in this browser profile share one voter ID.
export const LOCAL_VOTER_ID = 'local-profile';

@Injectable({ providedIn: 'root' })
export class PollStore {
  private readonly dataState = signal<PollData | undefined>(undefined);
  private readonly loadErrorState = signal(false);
  private databaseConnection?: Promise<IDBDatabase>;
  private readonly channel = window.BroadcastChannel
    ? new BroadcastChannel(DATABASE_NAME)
    : undefined;
  private latestLoadId = 0;

  readonly data = this.dataState.asReadonly();
  readonly loadError = this.loadErrorState.asReadonly();

  /** Load on startup, on focus and when another tab saves a change. */
  constructor() {
    const reload = (): void => void this.load();
    if (this.channel) this.channel.onmessage = reload;
    window.addEventListener('focus', reload);
    inject(DestroyRef).onDestroy(() => {
      window.removeEventListener('focus', reload);
      this.channel?.close();
      void this.databaseConnection?.then(
        (database) => database.close(),
        () => undefined,
      );
    });
    reload();
  }

  /** Only the latest request can update the page. */
  async load(): Promise<void> {
    const loadId = ++this.latestLoadId;
    try {
      const database = await this.openDatabase();
      const data = await readPollData(database);
      if (loadId !== this.latestLoadId) return;
      this.dataState.set(data);
      this.loadErrorState.set(false);
    } catch {
      if (loadId === this.latestLoadId) this.loadErrorState.set(true);
    }
  }

  /** Save a new poll and notify other tabs. */
  async createPoll(input: NewPoll): Promise<Poll> {
    const database = await this.openDatabase();
    const poll = preparePoll(input);
    const transaction = database.transaction('polls', 'readwrite');
    transaction.objectStore('polls').add(poll);
    await transactionFinished(transaction);
    await this.notifyTabsAndReload();
    return poll;
  }

  /** Save all selected answers in one vote. */
  async vote(pollId: string, answers: string[]): Promise<void> {
    const [optionId, ...additionalOptionIds] = answers;
    const vote: Vote = {
      id: crypto.randomUUID(),
      pollId,
      optionId,
      additionalOptionIds,
      voterId: LOCAL_VOTER_ID,
    };
    await this.saveVote(vote);
    await this.notifyTabsAndReload();
  }

  /** Reload if another tab has already saved this vote. */
  private async saveVote(vote: Vote): Promise<void> {
    const database = await this.openDatabase();
    try {
      await writeVote(database, vote);
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'ConstraintError')) throw error;
      await this.load();
      throw new Error('Du hast bei dieser Umfrage bereits abgestimmt.');
    }
  }

  /** Refresh all tabs after a successful write. */
  private async notifyTabsAndReload(): Promise<void> {
    this.channel?.postMessage('data-changed');
    await this.load();
  }

  /** Share the same connection across requests. */
  private openDatabase(): Promise<IDBDatabase> {
    this.databaseConnection ??= openPollDatabase(window.indexedDB)
      .then((database) => this.watchVersion(database))
      .catch((error: unknown) => {
        this.databaseConnection = undefined;
        throw error;
      });
    return this.databaseConnection;
  }

  /** Let another tab upgrade the database. */
  private watchVersion(database: IDBDatabase): IDBDatabase {
    database.onversionchange = () => {
      database.close();
      this.databaseConnection = undefined;
    };
    return database;
  }
}
