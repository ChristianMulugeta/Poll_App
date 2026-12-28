import { DOCUMENT } from '@angular/common';
import { DestroyRef, Injectable, inject, signal } from '@angular/core';

import type { NewPoll, Poll, PollData, Vote } from './poll';
import {
  DATABASE_NAME,
  openPollDatabase,
  preparePoll,
  readPollData,
  transactionFinished,
  writeVote,
} from './poll-database';

const DATA_CHANGED = 'data-changed';
// Tabs in this browser profile share one voter ID.
export const LOCAL_VOTER_ID = 'local-profile';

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

  /** Refresh on focus or when another tab saves a change. */
  constructor() {
    const reload = (): void => void this.load();
    if (this.browser?.BroadcastChannel) {
      this.channel = new this.browser.BroadcastChannel(DATABASE_NAME);
      this.channel.onmessage = (event: MessageEvent<unknown>) => {
        if (event.data === DATA_CHANGED) reload();
      };
    }
    this.browser?.addEventListener('focus', reload);
    inject(DestroyRef).onDestroy(() => this.disconnect(reload));
  }

  /** Close the channel and database when the app stops. */
  private disconnect(reload: () => void): void {
    this.browser?.removeEventListener('focus', reload);
    this.channel?.close();
    this.channel = undefined;
    void this.databaseConnection?.then(
      (database) => database.close(),
      () => undefined,
    );
  }

  /** Only the latest request can update the page. */
  async load(): Promise<void> {
    const loadId = ++this.latestLoadId;
    try {
      const data = await readPollData(await this.openDatabase());
      if (loadId !== this.latestLoadId) return;
      this.dataState.set(data);
      this.loadErrorState.set(undefined);
    } catch (error) {
      if (loadId === this.latestLoadId) this.loadErrorState.set(error);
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
  async vote(pollId: string, optionId: string, additionalOptionIds: string[] = []): Promise<void> {
    const database = await this.openDatabase();
    const vote: Vote = {
      id: crypto.randomUUID(),
      pollId,
      optionId,
      additionalOptionIds,
      voterId: LOCAL_VOTER_ID,
    };
    try {
      await writeVote(database, vote);
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'ConstraintError')) throw error;
      await this.load();
      throw new Error('Du hast bei dieser Umfrage bereits abgestimmt.');
    }
    await this.notifyTabsAndReload();
  }

  /** Refresh all tabs after a successful write. */
  private async notifyTabsAndReload(): Promise<void> {
    this.channel?.postMessage(DATA_CHANGED);
    await this.load();
  }

  /** Share the same connection across requests. */
  private openDatabase(): Promise<IDBDatabase> {
    this.databaseConnection ??= openPollDatabase(this.browser?.indexedDB)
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
