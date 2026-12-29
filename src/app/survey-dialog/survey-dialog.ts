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
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import type { Category, NewPoll, NewQuestion } from '../polls/poll';
import { MAX_ANSWERS, MIN_ANSWERS, PollErrors, validateNewPoll } from '../polls/poll-rules';
import { PollStore } from '../polls/poll-store';

/** Every question starts with two blank answers. */
function emptyQuestion(): NewQuestion {
  return { question: '', allowMultiple: false, options: ['', ''] };
}

@Component({
  selector: 'app-survey-dialog',
  imports: [FormsModule],
  templateUrl: './survey-dialog.html',
  styleUrls: ['./survey-dialog.css', './survey-fields.css'],
  host: { '(window:resize)': 'positionConfirmation()' },
})
export class SurveyDialog implements AfterViewInit {
  readonly categories = input.required<readonly Category[]>();
  readonly dismissed = output<void>();

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private readonly publishArea = viewChild.required<ElementRef<HTMLElement>>('publishArea');
  private readonly confirmation = viewChild.required<ElementRef<HTMLDialogElement>>('confirmation');
  private readonly deadlineField =
    viewChild.required<ElementRef<HTMLInputElement>>('deadlineField');
  private readonly store = inject(PollStore);
  private readonly router = inject(Router);

  protected readonly minAnswers = MIN_ANSWERS;
  protected readonly maxAnswers = MAX_ANSWERS;
  protected title = '';
  protected description = '';
  protected categoryId = '';
  protected deadline = '';
  protected readonly questions = [emptyQuestion()];
  protected submitted = false;

  protected readonly saving = signal(false);
  protected readonly saveError = signal('');
  protected readonly publishedId = signal('');

  /** Keep keyboard focus inside the dialog. */
  ngAfterViewInit(): void {
    this.dialog().nativeElement.showModal();
  }

  /** Show the chosen category below the menu. */
  protected get categoryName(): string {
    return this.categories().find((category) => category.id === this.categoryId)?.name ?? '';
  }

  /** Add a new question at the end. */
  protected addQuestion(): void {
    this.questions.push(emptyQuestion());
  }

  /** Keep the first question and clear only its text fields. */
  protected removeQuestion(index: number): void {
    if (index === 0) {
      this.questions[0].question = '';
      this.questions[0].options.fill('');
    } else {
      this.questions.splice(index, 1);
    }
  }

  /** Keep at least two answer fields. */
  protected removeAnswer(answers: string[], index: number): void {
    if (answers.length > MIN_ANSWERS) answers.splice(index, 1);
    else answers[index] = '';
  }

  /** The first question shares its fields with the survey. */
  private readDraft(): NewPoll {
    const [first, ...additionalQuestions] = this.questions;
    return {
      title: this.title,
      description: this.description,
      categoryId: this.categoryId,
      deadline: this.deadline ? new Date(this.deadline).getTime() : undefined,
      ...first,
      additionalQuestions,
    };
  }

  /** A partially entered date can look empty in the form value. */
  private validate(poll: NewPoll): PollErrors {
    const errors = validateNewPoll(poll, Date.now());
    if (this.deadlineField().nativeElement.validity.badInput) {
      errors.deadline = 'Enter a complete date and time.';
    }
    return errors;
  }

  /** Show errors only after the first attempt to publish. */
  protected get errors(): PollErrors {
    return this.submitted ? this.validate(this.readDraft()) : {};
  }

  /** Focus the first invalid field after Angular shows the errors. */
  protected async publish(): Promise<void> {
    if (this.saving() || this.publishedId()) return;
    this.submitted = true;
    this.saveError.set('');
    const poll = this.readDraft();
    if (Object.keys(this.validate(poll)).length === 0) {
      await this.saveDraft(poll);
      return;
    }
    const editor = this.dialog().nativeElement;
    requestAnimationFrame(() => {
      editor.querySelector<HTMLInputElement>('input[aria-describedby]')?.focus();
    });
  }

  /** Keep the draft if saving fails. */
  private async saveDraft(poll: NewPoll): Promise<void> {
    this.saving.set(true);
    try {
      const saved = await this.store.createPoll(poll);
      this.publishedId.set(saved.id);
      this.positionConfirmation();
      this.confirmation().nativeElement.showModal();
    } catch {
      this.saveError.set('Your survey could not be saved. Please try again.');
    } finally {
      this.saving.set(false);
    }
  }

  /** Align the message with Publish even when the form has scrolled. */
  protected positionConfirmation(): void {
    if (!this.publishedId()) return;
    const area = this.publishArea().nativeElement.getBoundingClientRect();
    const style = this.confirmation().nativeElement.style;
    style.setProperty('--publish-right', `${window.innerWidth - area.right}px`);
    style.setProperty('--publish-bottom', `${window.innerHeight - area.bottom}px`);
  }

  /** Open the survey after the confirmation closes. */
  protected onClose(): void {
    const id = this.publishedId();
    this.dismissed.emit();
    if (id) void this.router.navigate(['/surveys', id]);
  }
}
