import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { vi } from 'vitest';

import { App } from './app';
import { APP_ROUTES } from './app.routes';
import { createDemoData } from './polls/demo-polls';
import type { Poll } from './polls/poll';
import { ONE_DAY, ONE_SECOND } from './polls/poll-rules';
import { LOCAL_VOTER_ID, PollStore } from './polls/poll-store';

const START = Date.parse('2026-12-09T12:00:00Z');
const TEAM_URL = '/surveys/demo-team-event';
const TEAM_TITLE = 'Which team activity should we try?';
const EVENT_TITLE = 'Let’s Plan the Next Team Event Together';
const EVENT_URL = '/surveys/demo-team-event-2027';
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
async function saveVote(pollId: string, answers: string[]): Promise<void> {
  await Promise.resolve();
  const [optionId, ...additionalOptionIds] = answers;
  const vote = { id: 'test-vote', pollId, optionId, additionalOptionIds, voterId: LOCAL_VOTER_ID };
  data.update((current) => ({ ...current, votes: [...current.votes, vote] }));
}

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date', 'setInterval', 'clearInterval'] });
  vi.setSystemTime(START);
  data.set(createDemoData(START));
  vi.resetAllMocks();
  const store = { data, vote, createPoll, loadError: signal(false) };
  await TestBed.configureTestingModule({
    imports: [App],
    providers: [provideRouter(APP_ROUTES), { provide: PollStore, useValue: store }],
  }).compileComponents();
  fixture = TestBed.createComponent(App);
  root = fixture.nativeElement;
  fixture.detectChanges();
});

afterEach(() => {
  fixture.destroy();
  vi.useRealTimers();
});

/** Wait for the new page to render. */
async function openPage(url: string = '/'): Promise<void> {
  expect(await TestBed.inject(Router).navigateByUrl(url)).toBe(true);
  await fixture.whenStable();
}

/** Read the text of each matching element. */
function texts(selector: string): string[] {
  return Array.from(root.querySelectorAll(selector), (item) => item.textContent.trim());
}

/** Click an element and update the view. */
function click(selector: string): void {
  root.querySelector<HTMLElement>(selector)!.click();
  fixture.detectChanges();
}

/** Wait for the app to finish handling the click. */
async function clickAndWait(selector: string): Promise<void> {
  root.querySelector<HTMLElement>(selector)!.click();
  await fixture.whenStable();
}

/** Select a category in the list or the survey form. */
function selectCategory(value: string, selector = 'select'): void {
  const select = root.querySelector<HTMLSelectElement>(selector)!;
  select.value = value;
  select.dispatchEvent(new Event('change'));
  fixture.detectChanges();
}

it('zeigt die Startseite unter der Wurzelroute an', async () => {
  await openPage();
  expect(texts('main h1')).toEqual(['Collect Feedback, Unlock Ideas']);
  expect(texts(LIST_TITLES)).toEqual([
    TEAM_TITLE,
    WELLNESS_TITLE,
    GAMING_TITLE,
    EVENT_TITLE,
    BREAK_TITLE,
  ]);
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

it('zeigt fehlende und unbekannte Kategorien unter No category an', async () => {
  const older = { ...OWN_POLL, id: 'older', title: 'Old poll', categoryId: 'unknown' };
  data.update((current) => ({ ...current, polls: [...current.polls, older] }));
  await openPage();
  selectCategory('uncategorized');
  expect(texts('.survey-category')).toEqual(['No category', 'No category']);
  expect(texts(LIST_TITLES)).toEqual([BREAK_TITLE, older.title]);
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
  expect(texts(LIST_TITLES)).toHaveLength(5);
});

it('zeigt die vier Fragen und die Startwerte der Teamumfrage', async () => {
  await openPage(EVENT_URL);
  expect(texts('h1')).toEqual([EVENT_TITLE]);
  expect(texts('.hint')).toHaveLength(2);
  expect(texts('article li')).toHaveLength(16);
  expect(texts('.total')).toEqual(['100 votes in total']);
  expect(texts('dl:nth-of-type(1) strong')).toEqual(['27%', '44%', '3%', '26%']);
  expect(texts('dl:nth-of-type(2) strong')).toEqual(['60%', '0%', '14%', '26%', '0%']);
  expect(texts('dl:nth-of-type(3) strong')).toEqual(['44%', '3%', '26%', '27%']);
  expect(texts('dl:nth-of-type(4) strong')).toEqual(['14%', '86%', '0%']);
});

it('erlaubt mehrere Termine und Aktivitäten, aber nur eine Priorität und Dauer', async () => {
  await openPage(EVENT_URL);
  for (let number = 1; number <= 4; number++) {
    click(`section:nth-child(${number}) .vote-option`);
    click(`section:nth-child(${number}) li:nth-child(2) .vote-option`);
  }
  await clickAndWait('.complete');
  expect(texts('.total')).toEqual(['101 votes in total']);
  expect(texts('.your-vote')).toHaveLength(6);
  expect(texts('dl:last-child strong')).toEqual(['14%', '86%', '0%']);
  expect(texts('dl:nth-of-type(2) strong')).toEqual(['60%', '1%', '14%', '25%', '0%']);
});

it('schließt die Teamumfrage am 25. Januar 2027 um 10 Uhr Schweizer Zeit', async () => {
  vi.setSystemTime(Date.parse('2027-01-25T08:59:59Z'));
  await openPage(EVENT_URL);
  expect(texts('.metadata time')).toEqual(['25.01.2027']);
  expect(texts('.status')).toEqual(['Published']);
  vi.advanceTimersByTime(ONE_SECOND);
  fixture.detectChanges();
  expect(texts('.status')).toEqual(['Closed']);
  expect(texts('.vote-option')).toHaveLength(0);
});

it('öffnet eine laufende Umfrage über das Highlight', async () => {
  await openPage();
  expect(root.querySelector('.survey-card a')?.getAttribute('href')).toBe(TEAM_URL);
  expect(root.querySelector('.highlight-card a')?.getAttribute('href')).toBe(TEAM_URL);
  await clickAndWait('.highlight-card a');
  expect(texts('h1')).toEqual([TEAM_TITLE]);
  expect(texts('.metadata')[0]).toContain('Team activities');
  expect(texts('.status')).toEqual(['Published']);
  expect(texts('article li')).toHaveLength(3);
  await clickAndWait('.back');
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
  await clickAndWait('.survey-card a');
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

const DAYS = {
  question: 'Which days work?',
  allowMultiple: true,
  options: [
    { id: 'mon', text: 'Monday' },
    { id: 'tue', text: 'Tuesday' },
  ],
};
const MULTI_POLL = { ...OWN_POLL, additionalQuestions: [DAYS] };

it('speichert alle Fragen gemeinsam und wertet jede Frage einzeln aus', async () => {
  data.update((current) => ({ ...current, polls: [MULTI_POLL] }));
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

it('ändert eine Einzelwahl und nimmt eine Mehrfachauswahl zurück', async () => {
  data.update((current) => ({ ...current, polls: [MULTI_POLL] }));
  await openPage('/surveys/own-survey');
  click('.vote-option');
  click('section:nth-child(2) .vote-option');
  click('section:nth-child(2) li:nth-child(2) .vote-option');
  click('section:nth-child(2) .vote-option');
  click('li:nth-child(2) .vote-option');
  await clickAndWait('.complete');
  expect(vote).toHaveBeenCalledWith(OWN_POLL.id, ['tue', 'b']);
  expect(texts('dd strong')).toEqual(['0%', '100%', '0%', '100%']);
});

/** Check the saved vote and the updated percentages. */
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

it('zeigt neu geladene Umfragen mit genau 48 Stunden Restzeit sofort an', async () => {
  await openPage();
  vi.setSystemTime(START + 100);
  data.set(createDemoData(Date.now()));
  fixture.detectChanges();
  expect(texts(HIGHLIGHTS)).toEqual([TEAM_TITLE, WELLNESS_TITLE]);
  expect(texts('.highlight-card .deadline')).toEqual(['Ends in 1 Day', 'Ends in 2 Days']);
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

/** Supply the dialog methods missing in jsdom. */
function mockDialog(): void {
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
    this.dispatchEvent(new Event('close'));
  };
}

/** Open a draft from the past surveys tab. */
async function openDraft(): Promise<void> {
  mockDialog();
  await openPage();
  click(PAST_TAB);
  await clickAndWait('.new-survey');
  expect(root.querySelector('dialog')?.open).toBe(true);
}

afterEach(() => {
  Reflect.deleteProperty(HTMLDialogElement.prototype, 'showModal');
  Reflect.deleteProperty(HTMLDialogElement.prototype, 'close');
});

/** Send an input event to the form. */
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
  expect(root.querySelector('#answers-error-0')).toBeTruthy();
  expect(createPoll).not.toHaveBeenCalled();
  await clickAndWait('.add');
  expect(texts('.answer')).toHaveLength(3);
  await clickAndWait('[aria-label="Remove answer 2"]');
  expect(texts('.answer')).toHaveLength(2);
});

it('meldet doppelte Optionen und ein ungültiges Enddatum am Feld', async () => {
  await openDraft();
  fillDraft();
  enter('#answer-0-1', 'park');
  enter('#survey-end', '2000-01-01T12:00');
  click(PUBLISH);
  expect(root.querySelector('#end-error')).toBeTruthy();
  expect(texts('#answers-error-0')[0]).toContain('different');
  expect(createPoll).not.toHaveBeenCalled();
  enter('#answer-0-1', 'Beach');
  fixture.detectChanges();
  expect(texts('#answers-error-0')).toEqual([]);
  expect(texts('#end-error')).toHaveLength(1);
});

/** Fill in the required fields only. */
function fillDraft(): void {
  enter('#survey-title', OWN_POLL.title);
  enter('#answer-0-0', 'Park');
  enter('#answer-0-1', 'Café');
}

it('behält den Entwurf nach einem Fehler und öffnet die Umfrage nach Bestätigung', async () => {
  await openDraft();
  createPoll.mockRejectedValueOnce(new Error()).mockResolvedValueOnce(OWN_POLL);
  fillDraft();
  await clickAndWait(PUBLISH);
  expect(texts('dialog')[0]).toContain('Please try again');
  await clickAndWait(PUBLISH);
  expectPublishedDraft();
  await clickAndWait('.confirmation button');
  expect(root.querySelector('dialog')).toBeNull();
  expect(TestBed.inject(Router).url).toBe('/surveys/own-survey');
});

/** Check that optional fields stay empty until the user fills them in. */
function expectPublishedDraft(): void {
  expect(createPoll).toHaveBeenLastCalledWith({
    title: OWN_POLL.title,
    question: '',
    allowMultiple: false,
    options: ['Park', 'Café'],
    additionalQuestions: [],
    categoryId: '',
    description: '',
    deadline: undefined,
  });
  expect(root.querySelector('.confirmation[open]')).toBeTruthy();
  expect(TestBed.inject(Router).url).toBe('/');
}

it('schließt den Entwurf ohne Speichern oder Seitenwechsel', async () => {
  await openDraft();
  fillDraft();
  click('.cancel');
  expect(createPoll).not.toHaveBeenCalled();
  expect(root.querySelector('dialog')).toBeNull();
  expect(root.querySelector(PAST_TAB)?.getAttribute('aria-pressed')).toBe('true');
  expect(TestBed.inject(Router).url).toBe('/');
});

it('leert nur die Texte der ersten Frage und entfernt weitere Fragen komplett', async () => {
  await openDraft();
  fillDraft();
  enter('#question-0', 'Where?');
  click('.answer-heading input');
  await clickAndWait('.next');
  await clickAndWait('[aria-label="Clear question 1"]');
  expect(texts('.question')).toHaveLength(2);
  expect(root.querySelector<HTMLInputElement>('.answer-heading input')?.checked).toBe(true);
  const fields = root.querySelectorAll<HTMLInputElement>('#question-0, [id^=answer-0-]');
  expect(Array.from(fields, (field) => field.value)).toEqual(['', '', '']);
  click('[aria-label="Remove question 2"]');
  expect(texts('.question')).toHaveLength(1);
});

it('behält beim Entfernen einer Antwort die übrigen Eingaben', async () => {
  await openDraft();
  fillDraft();
  await clickAndWait('.add');
  enter('#answer-0-2', 'Lake');
  await clickAndWait('[aria-label="Remove answer 2"]');
  expect(root.querySelector<HTMLInputElement>('#answer-0-1')?.value).toBe('Lake');
  enter('#answer-0-1', 'Beach');
  createPoll.mockResolvedValue(OWN_POLL);
  await clickAndWait(PUBLISH);
  expect(createPoll.mock.calls[0][0].options).toEqual(['Park', 'Beach']);
});

it('behält die letzte Frage, wenn die mittlere gelöscht wird', async () => {
  await openDraft();
  createPoll.mockResolvedValue(OWN_POLL);
  fillDraft();
  await fillExtraQuestion();
  await clickAndWait('.next');
  enter('#question-2', 'Who?');
  enter('#answer-2-0', 'All');
  enter('#answer-2-1', 'Team');
  await clickAndWait('[aria-label="Remove question 2"]');
  enter('#answer-1-1', 'Friends');
  await clickAndWait(PUBLISH);
  expect(createPoll.mock.calls[0][0].additionalQuestions[0].options).toEqual(['All', 'Friends']);
});

it('prüft Frage und Antworten getrennt und erlaubt sechs Antworten pro Frage', async () => {
  await openDraft();
  fillDraft();
  await clickAndWait('.next');
  click(PUBLISH);
  expect(texts('#question-error-1')).toEqual(['Enter a question.']);
  expect(texts('#answers-error-1')).toHaveLength(1);
  expect(texts('#answers-error-0')).toHaveLength(0);
  expect(createPoll).not.toHaveBeenCalled();
  for (let count = 2; count < 6; count++) click('.question:nth-child(2) .add');
  expect(texts('.question:nth-child(2) .answer')).toHaveLength(6);
  expect(texts('.add')).toHaveLength(1);
});

it('veröffentlicht alle Fragen und Zusatzangaben auch bei Doppelklick nur einmal', async () => {
  await openDraft();
  createPoll.mockResolvedValue(OWN_POLL);
  fillDraft();
  enter('#description', 'Meet outdoors');
  enter('#survey-end', '2027-01-02T15:30');
  enter('#question-0', 'Where?');
  await fillExtraQuestion();
  click(PUBLISH);
  await clickAndWait(PUBLISH);
  expect(createPoll).toHaveBeenCalledTimes(1);
  expectCompleteDraft();
});

/** Select a category and add a question with multiple answers. */
async function fillExtraQuestion(): Promise<void> {
  selectCategory('gaming', '#survey-category');
  await clickAndWait('.next');
  enter('#question-1', 'When?');
  enter('#answer-1-0', 'Monday');
  enter('#answer-1-1', 'Friday');
  click('.question:nth-child(2) input[type=checkbox]');
}

/** Check that both questions keep their own answers and settings. */
function expectCompleteDraft(): void {
  expect(createPoll).toHaveBeenCalledWith({
    title: OWN_POLL.title,
    question: 'Where?',
    allowMultiple: false,
    options: ['Park', 'Café'],
    additionalQuestions: [
      { question: 'When?', options: ['Monday', 'Friday'], allowMultiple: true },
    ],
    description: 'Meet outdoors',
    categoryId: 'gaming',
    deadline: new Date('2027-01-02T15:30').getTime(),
  });
}
