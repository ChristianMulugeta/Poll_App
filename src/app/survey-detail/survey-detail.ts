import { DatePipe } from '@angular/common';
import { Component, computed, inject, linkedSignal, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';

import type { Question } from '../polls/poll';
import {
  isPollClosed,
  isValidSelection,
  pollQuestions,
  selectedOptions,
} from '../polls/poll-rules';
import { currentTime, LOCAL_VOTER_ID, PollStore } from '../polls/poll-store';
import { SurveyDialog } from '../survey-dialog/survey-dialog';
import { SurveyResults } from './survey-results';

@Component({
  selector: 'app-survey-detail',
  imports: [DatePipe, RouterLink, SurveyDialog, SurveyResults],
  templateUrl: './survey-detail.html',
  styleUrl: './survey-detail.css',
})
export class SurveyDetail {
  protected readonly store = inject(PollStore);
  private readonly params = toSignal(inject(ActivatedRoute).paramMap, { requireSync: true });
  private readonly now = currentTime();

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
  protected readonly showSurveyDialog = signal(false);
  protected readonly questions = computed(() => {
    const poll = this.survey();
    return poll ? pollQuestions(poll) : [];
  });
  protected readonly needsConfirmation = computed(
    () => this.questions().length > 1 || this.survey()?.allowMultiple === true,
  );
  protected readonly selection = linkedSignal({
    source: () => this.params().get('id'),
    computation: (): string[] => [],
  });
  protected readonly canSubmit = computed(() => {
    const poll = this.survey();
    return !!poll && isValidSelection(poll, this.selection());
  });
  protected readonly savedAnswers = computed(() => {
    const vote = this.ownVote();
    return vote ? selectedOptions(vote) : [];
  });

  /** Single-choice polls still save the vote on the first click. */
  protected choose(question: Question, optionId: string): void {
    if (!this.needsConfirmation()) {
      void this.castVote([optionId]);
      return;
    }

    if (question.allowMultiple) {
      this.toggleAnswer(optionId);
      return;
    }
    const ids = question.options.map((option) => option.id);
    const otherAnswers = this.selection().filter((id) => !ids.includes(id));
    this.selection.set([...otherAnswers, optionId]);
  }

  /** Toggle one answer without changing any other selections. */
  private toggleAnswer(optionId: string): void {
    const selected = this.selection();
    if (selected.includes(optionId)) {
      this.selection.set(selected.filter((id) => id !== optionId));
    } else {
      this.selection.set([...selected, optionId]);
    }
  }

  /** Block repeated clicks until the write finishes. */
  protected async castVote(answers: string[]): Promise<void> {
    const poll = this.survey();
    if (!poll || this.saving() || this.ownVote() || isPollClosed(poll, Date.now())) return;
    if (!isValidSelection(poll, answers)) return;
    this.saving.set(true);
    this.failedPollId.set(undefined);
    try {
      await this.store.vote(poll.id, answers);
    } catch {
      this.failedPollId.set(poll.id);
    } finally {
      this.saving.set(false);
    }
  }
}
