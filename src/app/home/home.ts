import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { ONE_DAY, isPollClosed, isPollEndingSoon, sortPollsByDeadline } from '../polls/poll-rules';
import { currentTime, PollStore } from '../polls/poll-store';
import { SurveyDialog } from '../survey-dialog/survey-dialog';
import { HomeIntro } from './home-intro';

type SurveyTab = 'active' | 'past';

@Component({
  selector: 'app-home',
  imports: [DatePipe, RouterLink, SurveyDialog, HomeIntro],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  protected readonly store = inject(PollStore);
  private readonly now = currentTime();
  private readonly categoryByTab = signal({ active: '', past: '' });

  protected readonly showSurveyDialog = signal(false);
  protected readonly activeTab = signal<SurveyTab>('active');
  protected readonly selectedCategory = computed(() => this.categoryByTab()[this.activeTab()]);
  protected readonly visiblePolls = computed(() => {
    const data = this.store.data();
    if (!data) return [];

    const now = this.now();
    const past = this.activeTab() === 'past';
    const filter = this.selectedCategory();
    const polls = data.polls.filter((poll) => {
      if (isPollClosed(poll, now) !== past) return false;
      const category = data.categories.find((item) => item.id === poll.categoryId);
      return !filter || filter === (category?.id ?? 'uncategorized');
    });
    return sortPollsByDeadline(polls);
  });

  protected readonly endingSoonPolls = computed(() =>
    this.visiblePolls().filter((poll) => isPollEndingSoon(poll, this.now())),
  );

  /** Older surveys may have no category or an unknown ID. */
  protected categoryName(id?: string): string {
    const category = this.store.data()?.categories.find((item) => item.id === id);
    return category?.name ?? 'No category';
  }

  /** Count a partial day as a full day. */
  protected deadlineLabel(deadline: number): string {
    const days = Math.ceil((deadline - this.now()) / ONE_DAY);
    return days === 1 ? 'Ends in 1 Day' : `Ends in ${days} Days`;
  }

  /** Remember the filter for the current tab. */
  protected selectCategory(categoryId: string): void {
    this.categoryByTab.update((filters) => ({ ...filters, [this.activeTab()]: categoryId }));
  }
}
