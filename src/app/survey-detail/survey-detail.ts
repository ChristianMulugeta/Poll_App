import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { interval, map } from 'rxjs';

import { ONE_SECOND, isPollClosed } from '../polls/poll-rules';
import { LOCAL_VOTER_ID, PollStore } from '../polls/poll-store';
import { SurveyResults } from './survey-results';

@Component({
  selector: 'app-survey-detail',
  imports: [DatePipe, RouterLink, SurveyResults],
  templateUrl: './survey-detail.html',
  styleUrl: './survey-detail.css',
})
export class SurveyDetail {
  protected readonly store = inject(PollStore);
  private readonly params = toSignal(inject(ActivatedRoute).paramMap, { requireSync: true });
  private readonly now = toSignal(interval(ONE_SECOND).pipe(map(() => Date.now())), {
    initialValue: Date.now(),
  });

  protected readonly survey = computed(() => {
    const id = this.params().get('id');
    return this.store.data()?.polls.find((poll) => poll.id === id);
  });
  protected readonly category = computed(() => {
    const id = this.survey()?.categoryId;
    return this.store.data()?.categories.find((item) => item.id === id)?.name ?? 'No category';
  });
  protected readonly closed = computed(() => {
    const poll = this.survey();
    return poll !== undefined && isPollClosed(poll, this.now());
  });
  protected readonly ownVote = computed(() => {
    const id = this.survey()?.id;
    return this.store
      .data()
      ?.votes.find((vote) => vote.pollId === id && vote.voterId === LOCAL_VOTER_ID);
  });
  protected readonly saving = signal(false);
  protected readonly failedPollId = signal<string | undefined>(undefined);

  /** Sperrt weitere Klicks bis zum Abschluss der Schreibtransaktion. */
  protected async castVote(optionId: string): Promise<void> {
    const poll = this.survey();
    if (!poll || this.saving() || this.ownVote() || isPollClosed(poll, Date.now())) return;
    this.saving.set(true);
    this.failedPollId.set(undefined);
    try {
      await this.store.vote(poll.id, optionId);
    } catch {
      this.failedPollId.set(poll.id);
    } finally {
      this.saving.set(false);
    }
  }
}
