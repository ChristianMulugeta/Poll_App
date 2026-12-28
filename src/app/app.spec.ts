import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { vi } from 'vitest';

import { App } from './app';
import { routes } from './app.routes';
import { createDemoData } from './polls/demo-polls';
import type { Poll } from './polls/poll';
import { ONE_DAY, ONE_SECOND } from './polls/poll-rules';
import { LOCAL_VOTER_ID, PollStore } from './polls/poll-store';

const START = Date.parse('2026-12-09T12:00:00Z');
const TEAM_URL = '/surveys/demo-team-event';
const TEAM_TITLE = 'Let’s Plan the Next Team Event Together';
const WELLNESS_TITLE = 'Fit & wellness survey!';
const GAMING_TITLE = 'Gaming habits and favorite games!';
const BREAK_TITLE = 'What helps you recharge during a break?';
const LUNCH_TITLE = 'Where should we go for team lunch?';
const SESSION_TITLE = 'Which wellness session would you join?';
const PAST_TAB = '.survey-tabs button:last-child';
const ACTIVE_TAB = '.survey-tabs button:first-child';
const LIST_TITLES = 'article h3';
const HIGHLIGHTS = '.highlight-card h4';
const OWN_POLL: Poll = {
  id: 'own-survey',
  title: 'Where shall we meet?',
  description: 'Choose a meeting place.',
  options: [
    { id: 'a', text: 'Park' },
    { id: 'b', text: 'Café' },
  ],
};

const data = signal(createDemoData(START));
const createPoll = vi.fn();
const vote = vi.fn(saveVote);
let fixture: ComponentFixture<App>;
let root: HTMLElement;

/** Simulate a successful vote. */
async function saveVote(
  pollId: string,
  optionId: string,
  additionalOptionIds: string[] = [],
): Promise<void> {
  await Promise.resolve();
  data.update((current) => ({
    ...current,
    votes: [
      ...current.votes,
      { id: 'test-vote', pollId, optionId, additionalOptionIds, voterId: LOCAL_VOTER_ID },
    ],
  }));
}

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] });
  vi.setSystemTime(START);
  data.set(createDemoData(START));
  vi.resetAllMocks();
  const store = { data, vote, createPoll, loadError: signal(undefined) };
  await TestBed.configureTestingModule({
    imports: [App],
    providers: [provideRouter(routes), { provide: PollStore, useValue: store }],
  }).compileComponents();
  fixture = TestBed.createComponent(App);
  root = fixture.nativeElement;
  fixture.detectChanges();
});

afterEach(() => {
  fixture.destroy();
  vi.useRealTimers();
});

/** Wechselt die Route und wartet auf das Rendern. */
async function openPage(url: string = '/'): Promise<void> {
  expect(await TestBed.inject(Router).navigateByUrl(url)).toBe(true);
  await fixture.whenStable();
}

/** Liefert die sichtbaren Texte einer Ergebnis- oder Kartenliste. */
function texts(selector: string): string[] {
  return Array.from(root.querySelectorAll(selector), (item) => item.textContent.trim());
}

/** Löst einen Klick am gerenderten Element aus. */
function click(selector: string): void {
  root.querySelector<HTMLElement>(selector)!.click();
  fixture.detectChanges();
}

/** Wartet nach einer asynchronen Aktion auf die Antwort des Speichers und das Rendering. */
async function clickAndWait(selector: string): Promise<void> {
  root.querySelector<HTMLElement>(selector)!.click();
  await fixture.whenStable();
}

/** Wählt eine Kategorie über das native Auswahlfeld. */
function selectCategory(value: string): void {
  const select = root.querySelector('select')!;
  select.value = value;
  select.dispatchEvent(new Event('change'));
  fixture.detectChanges();
}

it('zeigt die Startseite unter der Wurzelroute an', async () => {
  await openPage();
  expect(texts('main h1')).toEqual(['Collect Feedback, Unlock Ideas']);
  expect(texts(LIST_TITLES)).toEqual([TEAM_TITLE, WELLNESS_TITLE, GAMING_TITLE, BREAK_TITLE]);
  expect(texts('.survey-card:last-child .deadline')).toEqual(['No deadline']);
});

it('behält die Filter beim Wechsel der Reiter', async () => {
  await openPage();
  selectCategory('gaming');
  expect(texts(LIST_TITLES)).toEqual([GAMING_TITLE]);
  expect(texts(HIGHLIGHTS)).toEqual([]);
  click(PAST_TAB);
  expect(root.querySelector('select')?.value).toBe('');
  expect(texts(LIST_TITLES)).toEqual([SESSION_TITLE, LUNCH_TITLE]);
  selectCategory('team-activities');
  click(ACTIVE_TAB);
  expect(root.querySelector('select')?.value).toBe('gaming');
  click(PAST_TAB);
  expect(texts(LIST_TITLES)).toEqual([LUNCH_TITLE]);
});

it('zeigt leere Trefferlisten an und setzt den Filter zurück', async () => {
  await openPage();
  click(PAST_TAB);
  selectCategory('gaming');
  expect(texts(LIST_TITLES)).toEqual([]);
  expect(texts('.survey-message')).toEqual(['No surveys match this filter.']);
  expect(texts(HIGHLIGHTS)).toEqual([]);
  selectCategory('');
  expect(texts(LIST_TITLES)).toHaveLength(2);
  click(ACTIVE_TAB);
  selectCategory('gaming');
  selectCategory('');
  expect(texts(LIST_TITLES)).toHaveLength(4);
});

it('öffnet eine laufende Umfrage über das Highlight', async () => {
  await openPage();
  expect(root.querySelector('.survey-card a')?.getAttribute('href')).toBe(TEAM_URL);
  expect(root.querySelector('.highlight-card a')?.getAttribute('href')).toBe(TEAM_URL);
  click('.highlight-card a');
  await fixture.whenStable();
  expect(texts('h1')).toEqual([TEAM_TITLE]);
  expect(texts('.metadata')[0]).toContain('Team activities');
  expect(texts('.status')).toEqual(['Published']);
  expect(texts('article li')).toHaveLength(3);
  click('.back');
  await fixture.whenStable();
  expect(TestBed.inject(Router).url).toBe('/');
});

it('zeigt drei bald endende Umfragen nach Frist sortiert', async () => {
  const thirdPoll = { ...OWN_POLL, deadline: START + ONE_DAY + ONE_SECOND };
  data.update((current) => ({ ...current, polls: [thirdPoll, ...current.polls] }));
  await openPage();
  expect(texts(HIGHLIGHTS)).toEqual([TEAM_TITLE, OWN_POLL.title, WELLNESS_TITLE]);
  expect(texts('.highlight-card .deadline')).toEqual([
    'Ends in 1 Day',
    'Ends in 2 Days',
    'Ends in 2 Days',
  ]);
});

it('öffnet abgeschlossene Umfragen im Lesemodus mit Endergebnis', async () => {
  await openPage();
  click(PAST_TAB);
  click('.survey-card a');
  await fixture.whenStable();
  expect(texts('.status')).toEqual(['Closed']);
  expect(texts('#results-heading')).toEqual(['Final results']);
  expect(texts('.total')).toEqual(['5 votes in total']);
  expect(texts('article li')[0]).toBe('Mindfulness');
  expect(root.querySelector('article :is(button, input, a, [tabindex])')).toBeNull();
});

it('zeigt bei einer unbekannten ID den Rückweg', async () => {
  await openPage(TEAM_URL);
  await openPage('/surveys/unknown-id');
  expect(texts('h1')).toEqual(['Survey not found']);
  expect(root.querySelector('.back')?.getAttribute('href')).toBe('/');
});

it('zeigt beim Direktaufruf die eigenen Angaben und Nullstimmen', async () => {
  data.update((current) => ({ ...current, polls: [...current.polls, OWN_POLL] }));
  await openPage('/surveys/own-survey');
  expect(texts('h1')).toEqual([OWN_POLL.title]);
  expect(texts('.description')).toEqual([OWN_POLL.description]);
  expect(texts('.metadata')[0]).toContain('No deadline');
  expect(texts('.metadata')[0]).toContain('No category');
  expect(texts('.total')).toEqual(['0 votes in total']);
  expect(texts('dd strong')).toEqual(['0%', '0%']);
});

it('behält bei einem Speicherfehler das Ergebnis und erlaubt den zweiten Versuch', async () => {
  vote.mockRejectedValueOnce(new Error('Speicherfehler'));
  await openPage(TEAM_URL);
  expect(texts('dd strong')).toEqual(['60%', '30%', '10%']);
  expect(texts('.total')).toEqual(['10 votes in total']);
  await clickAndWait('.vote-option');
  expect(root.querySelector('[role="alert"]')).toBeTruthy();
  expect(texts('dd strong')).toEqual(['60%', '30%', '10%']);
  click('li:nth-child(2) .vote-option');
  await vote.mock.results[1].value;
  await fixture.whenStable();
  expect(texts('.total')).toEqual(['11 votes in total']);
});

it('sperrt Doppelklicks und markiert die gespeicherte Stimme', async () => {
  await openPage(TEAM_URL);
  const options = root.querySelectorAll<HTMLButtonElement>('.vote-option');
  options[1].click();
  options[0].click();
  fixture.detectChanges();
  expect(options[0].disabled).toBe(true);
  await vote.mock.results[0].value;
  await fixture.whenStable();
  expectRecordedVote();
});

it('speichert alle Fragen gemeinsam und wertet jede Frage einzeln aus', async () => {
  const poll = {
    ...OWN_POLL,
    additionalQuestions: [
      {
        question: 'Which days work?',
        allowMultiple: true,
        options: [
          { id: 'mon', text: 'Monday' },
          { id: 'tue', text: 'Tuesday' },
        ],
      },
    ],
  };
  data.update((current) => ({ ...current, polls: [poll] }));
  await openPage('/surveys/own-survey');
  click('.vote-option');
  expect(root.querySelector<HTMLButtonElement>('.complete')?.disabled).toBe(true);
  click('section:nth-child(2) .vote-option');
  click('section:nth-child(2) li:nth-child(2) .vote-option');
  expect(vote).not.toHaveBeenCalled();
  await clickAndWait('.complete');
  expect(vote).toHaveBeenCalledTimes(1);
  expect(texts('.your-vote')).toHaveLength(3);
  expect(texts('dd strong')).toEqual(['100%', '0%', '50%', '50%']);
  expect(texts('.total')).toEqual(['1 vote in total']);
});

/** Vergleicht die gespeicherte Auswahl und die aktualisierten Stimmenanteile. */
function expectRecordedVote(): void {
  expect(vote).toHaveBeenCalledTimes(1);
  expect(texts('.vote-option')).toEqual([]);
  expect(root.querySelector('.your-vote')?.parentElement?.textContent).toContain('Escape room');
  expect(texts('dd strong')).toEqual(['55%', '36%', '9%']);
  expect(texts('.count')).toEqual(['6 votes', '4 votes', '1 vote']);
}

it('sperrt einen Klick beim Fristablauf vor dem nächsten Timeraufruf', async () => {
  vi.setSystemTime(START + ONE_DAY - ONE_SECOND / 2);
  await openPage(TEAM_URL);
  vi.advanceTimersByTime(ONE_SECOND / 2);
  click('.vote-option');
  expect(vote).not.toHaveBeenCalled();
  vi.advanceTimersByTime(ONE_SECOND / 2);
  fixture.detectChanges();
  expect(texts('.status')).toEqual(['Closed']);
  expect(texts('.vote-option')).toEqual([]);
});

it('aktualisiert Highlights an der 48-Stunden-Grenze und beim Ablauf', async () => {
  vi.setSystemTime(START - ONE_SECOND);
  await openPage();
  expect(texts(HIGHLIGHTS)).toEqual([TEAM_TITLE]);
  vi.advanceTimersByTime(ONE_SECOND);
  fixture.detectChanges();
  expect(texts(HIGHLIGHTS)).toEqual([TEAM_TITLE, WELLNESS_TITLE]);
  vi.setSystemTime(START + ONE_DAY - ONE_SECOND);
  vi.advanceTimersByTime(ONE_SECOND);
  fixture.detectChanges();
  expect(texts(HIGHLIGHTS)).toEqual([WELLNESS_TITLE, GAMING_TITLE]);
  click(PAST_TAB);
  expect(texts(LIST_TITLES)).toEqual([SESSION_TITLE, LUNCH_TITLE, TEAM_TITLE]);
});

/** Ersetzt ausschließlich die in jsdom fehlenden nativen Dialogmethoden. */
function mockDialog(): void {
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', {
    configurable: true,
    value(this: HTMLDialogElement): void {
      this.open = true;
    },
  });
  Object.defineProperty(HTMLDialogElement.prototype, 'close', {
    configurable: true,
    value(this: HTMLDialogElement): void {
      this.dispatchEvent(new Event('close'));
    },
  });
}

/** Öffnet den Dialog vom Reiter für abgeschlossene Umfragen aus. */
async function openDraft(): Promise<void> {
  mockDialog();
  await openPage();
  click(PAST_TAB);
  click('.new-survey');
  expect(root.querySelector('dialog')?.open).toBe(true);
}

afterEach(() => {
  Reflect.deleteProperty(HTMLDialogElement.prototype, 'showModal');
  Reflect.deleteProperty(HTMLDialogElement.prototype, 'close');
});

/** Übernimmt eine simulierte Tastatureingabe ins reaktive Formular. */
function enter(selector: string, value: string): void {
  const field = root.querySelector<HTMLInputElement>(selector)!;
  field.value = value;
  field.dispatchEvent(new Event('input'));
}

const PUBLISH = 'dialog button[type=submit]';

it('erkennt leere Pflichtfelder und erlaubt das Bearbeiten der Optionsliste', async () => {
  await openDraft();
  click(PUBLISH);
  expect(root.querySelector('#title-error')).toBeTruthy();
  expect(root.querySelector('#answers-error')).toBeTruthy();
  expect(createPoll).not.toHaveBeenCalled();
  click('.add');
  expect(texts('.answer')).toHaveLength(3);
  click('[aria-label="Remove answer 2"]');
  expect(texts('.answer')).toHaveLength(2);
});

it('meldet doppelte Optionen und ein ungültiges Enddatum am Feld', async () => {
  await openDraft();
  enter('#survey-title', OWN_POLL.title);
  enter('#answer-0', 'Park');
  enter('#answer-1', 'park');
  enter('#survey-end', '2000-01-01T12:00');
  click(PUBLISH);
  expect(root.querySelector('#end-error')).toBeTruthy();
  expect(texts('#answers-error')[0]).toContain('different');
  expect(createPoll).not.toHaveBeenCalled();
});

it('behält den Entwurf nach einem Fehler und zeigt die erstellte Umfrage unter Laufend', async () => {
  await openDraft();
  createPoll.mockRejectedValueOnce(new Error()).mockResolvedValueOnce({});
  enter('#survey-title', OWN_POLL.title);
  enter('#answer-0', 'Park');
  enter('#answer-1', 'Café');
  await clickAndWait(PUBLISH);
  expect(texts('dialog')[0]).toContain('Please try again');
  await clickAndWait(PUBLISH);
  expectPublishedDraft();
});

/** Prüft gespeicherte Pflichtfelder und die Rückkehr in die Liste. */
function expectPublishedDraft(): void {
  expect(createPoll).toHaveBeenLastCalledWith({
    title: OWN_POLL.title,
    options: ['Park', 'Café'],
    categoryId: '',
    description: '',
    deadline: undefined,
  });
  expect(root.querySelector('dialog')).toBeNull();
  expect(root.querySelector(ACTIVE_TAB)?.getAttribute('aria-pressed')).toBe('true');
  expect(TestBed.inject(Router).url).toBe('/');
}
