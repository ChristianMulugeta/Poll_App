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
// Alle Tabs eines Browserprofils verwenden dieselbe Teilnehmerkennung.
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

  /** Aktualisiert offene Ansichten bei Tabwechsel oder nach einer Änderung in einem anderen Tab. */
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

  /** Gibt Listener, Kanal und Datenbank beim Beenden frei. */
  private disconnect(reload: () => void): void {
    this.browser?.removeEventListener('focus', reload);
    this.channel?.close();
    this.channel = undefined;
    void this.databaseConnection?.then(
      (database) => database.close(),
      () => undefined,
    );
  }

  /** Nur der letzte Ladeaufruf darf den sichtbaren Datenstand ersetzen. */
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

  /** Speichert eine neue Umfrage und meldet sie den offenen Tabs. */
  async createPoll(input: NewPoll): Promise<Poll> {
    const database = await this.openDatabase();
    const poll = preparePoll(input);
    const transaction = database.transaction('polls', 'readwrite');
    transaction.objectStore('polls').add(poll);
    await transactionFinished(transaction);
    await this.notifyTabsAndReload();
    return poll;
  }

  /** Zählt über alle Tabs hinweg nur die erste gültige Stimme des Profils. */
  async vote(pollId: string, optionId: string): Promise<void> {
    const database = await this.openDatabase();
    const vote: Vote = { id: crypto.randomUUID(), pollId, optionId, voterId: LOCAL_VOTER_ID };
    try {
      await writeVote(database, vote);
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'ConstraintError')) throw error;
      await this.load();
      throw new Error('Du hast bei dieser Umfrage bereits abgestimmt.');
    }
    await this.notifyTabsAndReload();
  }

  /** Fordert nach erfolgreichem Schreiben auch in anderen Tabs neue Daten an. */
  private async notifyTabsAndReload(): Promise<void> {
    this.channel?.postMessage(DATA_CHANGED);
    await this.load();
  }

  /** Teilt die laufende Verbindungsanfrage zwischen parallelen Zugriffen. */
  private openDatabase(): Promise<IDBDatabase> {
    this.databaseConnection ??= openPollDatabase(this.browser?.indexedDB)
      .then((database) => this.watchVersion(database))
      .catch((error: unknown) => {
        this.databaseConnection = undefined;
        throw error;
      });
    return this.databaseConnection;
  }

  /** Gibt die alte Verbindung für ein Upgrade in einem anderen Tab frei. */
  private watchVersion(database: IDBDatabase): IDBDatabase {
    database.onversionchange = () => {
      database.close();
      this.databaseConnection = undefined;
    };
    return database;
  }
}
