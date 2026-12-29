import type { NewPoll, Poll } from './poll';
import { preparePoll } from './poll-database';
import {
  isPollClosed,
  isPollEndingSoon,
  isValidSelection,
  sortPollsByDeadline,
  validateNewPoll,
} from './poll-rules';

const NOW = Date.parse('2026-12-09T12:00:00Z');
const IN_48_HOURS = Date.parse('2026-12-11T12:00:00Z');

const NEW_POLL: NewPoll = { title: 'Wann treffen wir uns?', options: ['Heute', 'Morgen'] };
const POLL: Poll = {
  id: 'poll-1',
  title: NEW_POLL.title,
  options: [
    { id: 'option-1', text: 'Heute' },
    { id: 'option-2', text: 'Morgen' },
  ],
};

it('akzeptiert eine Umfrage ohne optionale Angaben', () => {
  expect(validateNewPoll(NEW_POLL, NOW)).toEqual({});
});

it('prüft alle Fragen und erlaubt höchstens sechs Antworten pro Frage', () => {
  const extra = { question: 'Wo?', options: ['Park', 'Park'] };
  expect(validateNewPoll({ ...NEW_POLL, additionalQuestions: [extra] }, NOW).options).toBeDefined();
  const options = ['A', 'B', 'C', 'D', 'E', 'F'];
  expect(validateNewPoll({ ...NEW_POLL, options }, NOW)).toEqual({});
  expect(validateNewPoll({ ...NEW_POLL, options: [...options, 'G'] }, NOW).options).toBeDefined();
});

it('prüft die Auswahl für jede Frage und lehnt fremde oder doppelte IDs ab', () => {
  const poll = preparePoll({
    ...NEW_POLL,
    additionalQuestions: [{ question: 'Wo?', options: ['Park', 'See'], allowMultiple: true }],
  });
  const [today, tomorrow] = poll.options.map((option) => option.id);
  const [park, lake] = poll.additionalQuestions![0].options.map((option) => option.id);
  expect(isValidSelection(poll, [today, park])).toBe(true);
  expect(isValidSelection(poll, [today, lake, park])).toBe(true);
  expect(isValidSelection(poll, [today, tomorrow, lake])).toBe(false);
  expect(isValidSelection(poll, [today])).toBe(false);
  expect(isValidSelection(poll, [today, lake, lake])).toBe(false);
  expect(isValidSelection(poll, [today, lake, 'unknown'])).toBe(false);
});

it('akzeptiert eine gespeicherte Einzelstimme ohne zusätzliche Felder', () => {
  expect(isValidSelection(POLL, ['option-1'])).toBe(true);
});

it('meldet einen leeren Titel und zu wenige Optionen', () => {
  const errors = validateNewPoll({ title: '   ', options: ['Heute'] }, NOW);

  expect(errors.title).toBeDefined();
  expect(errors.options).toBeDefined();
});

it('meldet ein leeres Optionsfeld', () => {
  const errors = validateNewPoll({ ...NEW_POLL, options: ['Heute', '   '] }, NOW);

  expect(errors.options).toBeDefined();
});

it('erkennt doppelte Optionen trotz Leerzeichen und unterschiedlicher Schreibweise', () => {
  const errors = validateNewPoll({ ...NEW_POLL, options: ['Heute', ' heute ', 'Morgen'] }, NOW);

  expect(errors.options).toBeDefined();
});

it('verlangt eine gültige Deadline in der Zukunft, wenn eine angegeben ist', () => {
  expect(validateNewPoll({ ...NEW_POLL, deadline: NaN }, NOW).deadline).toBeDefined();
  expect(validateNewPoll({ ...NEW_POLL, deadline: NOW - 1 }, NOW).deadline).toBeDefined();
  expect(validateNewPoll({ ...NEW_POLL, deadline: NOW }, NOW).deadline).toBeDefined();
  expect(validateNewPoll({ ...NEW_POLL, deadline: NOW + 1 }, NOW)).toEqual({});
});

it('schliesst eine Umfrage genau zum Zeitpunkt ihrer Deadline', () => {
  const datedPoll = { ...POLL, deadline: NOW };

  expect(isPollClosed(datedPoll, NOW - 1)).toBe(false);
  expect(isPollClosed(datedPoll, NOW)).toBe(true);
});

it('lässt eine Umfrage ohne Deadline offen', () => {
  expect(isPollClosed(POLL, NOW)).toBe(false);
});

it('zählt eine laufende Umfrage mit genau 48 Stunden Restzeit dazu', () => {
  expect(isPollEndingSoon({ ...POLL, deadline: IN_48_HOURS }, NOW)).toBe(true);
  expect(isPollEndingSoon({ ...POLL, deadline: IN_48_HOURS + 1 }, NOW)).toBe(false);
});

it('schliesst abgelaufene Umfragen und Umfragen ohne Deadline aus', () => {
  expect(isPollEndingSoon({ ...POLL, deadline: NOW }, NOW)).toBe(false);
  expect(isPollEndingSoon(POLL, NOW)).toBe(false);
});

it('sortiert nach Deadline und bei gleicher Deadline nach ID', () => {
  const later = { ...POLL, id: 'later', deadline: IN_48_HOURS };
  const earlierA = { ...POLL, id: 'earlier-a', deadline: NOW };
  const earlierB = { ...POLL, id: 'earlier-b', deadline: NOW };
  const polls = [later, POLL, earlierB, earlierA];

  expect(sortPollsByDeadline(polls)).toEqual([earlierA, earlierB, later, POLL]);
  expect(polls).toEqual([later, POLL, earlierB, earlierA]);
});
