import { Component, computed, input, linkedSignal } from '@angular/core';

import type { AnswerOption, Poll, Vote } from '../polls/poll';

interface AnswerResult {
  option: AnswerOption;
  count: number;
  percent: number;
}

interface SurveyTally {
  counts: Map<string, number>;
  total: number;
}

@Component({
  selector: 'app-survey-results',
  templateUrl: './survey-results.html',
  styleUrl: './survey-results.css',
})
export class SurveyResults {
  readonly poll = input.required<Poll>();
  readonly votes = input.required<readonly Vote[]>();
  readonly closed = input.required<boolean>();
  protected readonly expanded = linkedSignal({
    source: () => this.poll().id,
    computation: () => true,
  });

  protected readonly results = computed(() => {
    const poll = this.poll();
    const tally = countVotes(poll, this.votes());
    const answers = poll.options.map((option) => answerResult(option, tally));
    return { answers, total: tally.total };
  });
}

/** Zählt nur Stimmen, deren Antwort zur angezeigten Umfrage gehört. */
function countVotes(poll: Poll, votes: readonly Vote[]): SurveyTally {
  const counts = new Map(poll.options.map((option) => [option.id, 0]));
  let total = 0;
  for (const vote of votes) {
    if (vote.pollId !== poll.id) continue;
    const count = counts.get(vote.optionId);
    if (count === undefined) continue;
    counts.set(vote.optionId, count + 1);
    total++;
  }
  return { counts, total };
}

/** Rundet den Anteil auf ganze Prozent und behandelt den leeren Stimmenstand. */
function answerResult(option: AnswerOption, tally: SurveyTally): AnswerResult {
  const count = tally.counts.get(option.id) ?? 0;
  const percent = tally.total === 0 ? 0 : Math.round((count * 100) / tally.total);
  return { option, count, percent };
}
