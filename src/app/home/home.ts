import { DatePipe } from '@angular/common';
import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { isPollClosed, sortPollsByDeadline } from '../polls/poll-rules';
import { PollStore } from '../polls/poll-store';

type SurveyTab = 'active' | 'past';

@Component({
  selector: 'app-home',
  imports: [DatePipe],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  private readonly pollStore = inject(PollStore);
  private readonly now = signal(Date.now());
  private readonly categoryByTab = signal({ active: '', past: '' });

  protected readonly data = this.pollStore.data;
  protected readonly loadError = this.pollStore.loadError;
  protected readonly activeTab = signal<SurveyTab>('active');
  protected readonly selectedCategory = computed(() => this.categoryByTab()[this.activeTab()]);

  protected readonly visiblePolls = computed(() => {
    const data = this.data();
    if (!data) return [];

    const showClosed = this.activeTab() === 'past';
    const now = this.now();
    const selectedCategory = this.selectedCategory();
    const pollsInTab = data.polls.filter((poll) => isPollClosed(poll, now) === showClosed);

    return sortPollsByDeadline(pollsInTab)
      .map((poll) => ({
        poll,
        category: data.categories.find((item) => item.id === poll.categoryId),
      }))
      .filter(({ category }) => {
        if (selectedCategory === '') return true;
        return selectedCategory === (category?.id ?? 'uncategorized');
      });
  });

  constructor() {
    // Eine Umfrage kann ablaufen, während die Startseite geöffnet ist.
    const timer = setInterval(() => this.now.set(Date.now()), 1000);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }

  protected selectCategory(categoryId: string): void {
    this.categoryByTab.update((filters) => ({ ...filters, [this.activeTab()]: categoryId }));
  }

  protected retryLoad(): void {
    void this.pollStore.load();
  }
}
