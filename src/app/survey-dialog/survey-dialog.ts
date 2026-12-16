import {
  AfterViewInit,
  Component,
  ElementRef,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';

import type { Category, NewPoll } from '../polls/poll';
import { MIN_ANSWERS, validateNewPoll } from '../polls/poll-rules';
import { PollStore } from '../polls/poll-store';

@Component({
  selector: 'app-survey-dialog',
  imports: [ReactiveFormsModule],
  templateUrl: './survey-dialog.html',
  styleUrl: './survey-dialog.css',
})
export class SurveyDialog implements AfterViewInit {
  readonly categories = input.required<readonly Category[]>();
  readonly published = output<void>();
  readonly dismissed = output<void>();

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private readonly builder = inject(NonNullableFormBuilder);
  private readonly store = inject(PollStore);
  protected readonly minimumAnswers = MIN_ANSWERS;
  protected readonly answers = this.builder.array(['', '']);
  protected readonly form = this.builder.group({
    title: '',
    description: '',
    deadline: '',
    categoryId: '',
    options: this.answers,
  });
  protected readonly errors = signal<ReturnType<typeof validateNewPoll>>({});
  protected readonly saving = signal(false);
  protected readonly saveError = signal('');

  /** Der native Dialog hält den Tastaturfokus im geöffneten Formular. */
  ngAfterViewInit(): void {
    this.dialog().nativeElement.showModal();
  }

  /** Ergänzt ein leeres Antwortfeld. */
  protected addAnswer(): void {
    this.answers.push(this.builder.control(''));
  }

  /** Gibt nur vollständige Entwürfe zum Speichern frei. */
  protected async publish(deadlineField: HTMLInputElement): Promise<void> {
    if (this.saving()) return;
    const poll = this.readDraft();
    const errors = validateNewPoll(poll, Date.now());
    if (deadlineField.validity.badInput) errors.deadline = 'Enter a complete date and time.';
    this.errors.set(errors);
    this.saveError.set('');
    if (Object.keys(errors).length > 0) return;

    await this.saveDraft(poll);
  }

  /** datetime-local enthält die Ortszeit des Browsers. */
  private readDraft(): NewPoll {
    const values = this.form.getRawValue();
    return {
      ...values,
      deadline: values.deadline ? new Date(values.deadline).getTime() : undefined,
    };
  }

  /** Schließt den Dialog erst nach erfolgreichem Speichern. */
  private async saveDraft(poll: NewPoll): Promise<void> {
    this.saving.set(true);
    try {
      await this.store.createPoll(poll);
      this.published.emit();
      this.dialog().nativeElement.close();
    } catch {
      this.saveError.set('Your survey could not be saved. Please try again.');
    } finally {
      this.saving.set(false);
    }
  }
}
