import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Component, DestroyRef, computed, inject, signal } from '@angular/core';

import type { Category } from '../polls/poll';
import {
  ONE_DAY,
  ONE_SECOND,
  isPollClosed,
  isPollEndingSoon,
  sortPollsByDeadline,
} from '../polls/poll-rules';
import { PollStore } from '../polls/poll-store';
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
  private readonly pollStore = inject(PollStore);
  private readonly now = signal(Date.now());
  private readonly categoryByTab = signal({ active: '', past: '' });

  protected readonly data = this.pollStore.data;
  protected readonly loadError = this.pollStore.loadError;
  protected readonly showSurveyDialog = signal(false);
  protected readonly activeTab = signal<SurveyTab>('active');
  protected readonly selectedCategory = computed(() => this.categoryByTab()[this.activeTab()]);

  protected readonly visiblePolls = computed(() => {
    const data = this.data();
    if (!data) return [];

    const showClosed = this.activeTab() === 'past';
    const now = this.now();
    const pollsInTab = data.polls.filter((poll) => isPollClosed(poll, now) === showClosed);
    return sortPollsByDeadline(pollsInTab)
      .map((poll) => ({
        poll,
        category: data.categories.find((item) => item.id === poll.categoryId),
      }))
      .filter(({ category }) => this.matchesCategory(category));
  });

  /** Unbekannte und fehlende Kategorien erscheinen unter „No category“. */
  private matchesCategory(category?: Category): boolean {
    return (
      this.selectedCategory() === '' ||
      this.selectedCategory() === (category?.id ?? 'uncategorized')
    );
  }

  protected readonly endingSoonPolls = computed(() => {
    if (this.activeTab() !== 'active') return [];

    const now = this.now();
    return this.visiblePolls().filter(({ poll }) => isPollEndingSoon(poll, now));
  });

  /** Rundet angebrochene Tage für die Fristanzeige auf. */
  protected daysUntil(deadline: number): number {
    return Math.ceil((deadline - this.now()) / ONE_DAY);
  }

  /** Aktualisiert die Frist auch bei geöffneter Ansicht. */
  constructor() {
    const timer = setInterval(() => this.now.set(Date.now()), ONE_SECOND);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }

  /** Merkt sich die Kategorie für den aktuellen Reiter. */
  protected selectCategory(categoryId: string): void {
    this.categoryByTab.update((filters) => ({ ...filters, [this.activeTab()]: categoryId }));
  }

  /** Wiederholt einen fehlgeschlagenen Leseversuch. */
  protected retryLoad(): void {
    void this.pollStore.load();
  }

  /** Macht die gerade veröffentlichte Umfrage unter allen laufenden sichtbar. */
  protected showPublishedSurvey(): void {
    this.activeTab.set('active');
    this.selectCategory('');
  }
}
