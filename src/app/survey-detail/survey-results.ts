import { Component, computed, input, linkedSignal } from '@angular/core';

import type { AnswerOption, Poll, Question, Vote } from '../polls/poll';
import { isValidSelection, pollQuestions, selectedOptions } from '../polls/poll-rules';

interface AnswerResult {
  option: AnswerOption;
  count: number;
  percent: number;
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
    const votes = this.votes()
      .filter((vote) => vote.pollId === poll.id)
      .map(selectedOptions)
      .filter((answers) => isValidSelection(poll, answers));
    const selections = votes.flat();
    const questions = pollQuestions(poll).map((question) => ({
      title: question.resultTitle || question.question || poll.title,
      answers: countAnswers(question, selections),
    }));
    return { questions, total: votes.length };
  });
}

/** Percentages use the number of selections for this question. */
function countAnswers(question: Question, selections: string[]): AnswerResult[] {
  const answers = question.options.map((option) => ({
    option,
    count: selections.filter((id) => id === option.id).length,
  }));
  const total = answers.reduce((sum, answer) => sum + answer.count, 0);
  return answers.map((answer) => ({
    ...answer,
    percent: total ? Math.round((answer.count * 100) / total) : 0,
  }));
}
