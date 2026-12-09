import type { NewPoll, Poll } from './poll';
import { isPollClosed, isPollEndingSoon, sortPollsByDeadline, validateNewPoll } from './poll-rules';

const NOW = Date.parse('2026-12-09T12:00:00Z');
const IN_48_HOURS = Date.parse('2026-12-11T12:00:00Z');

const newPoll: NewPoll = { title: 'Wann treffen wir uns?', options: ['Heute', 'Morgen'] };
const poll: Poll = {
  id: 'poll-1',
  title: newPoll.title,
  options: [
    { id: 'option-1', text: 'Heute' },
    { id: 'option-2', text: 'Morgen' },
  ],
};

describe('validateNewPoll', () => {
  it('akzeptiert eine Umfrage ohne optionale Angaben', () => {
    expect(validateNewPoll(newPoll, NOW)).toEqual({});
  });

  it('meldet einen leeren Titel und zu wenige Optionen', () => {
    const errors = validateNewPoll({ title: '   ', options: ['Heute'] }, NOW);

    expect(errors.title).toBeDefined();
    expect(errors.options).toBeDefined();
  });

  it('meldet ein leeres Optionsfeld', () => {
    const errors = validateNewPoll({ ...newPoll, options: ['Heute', '   '] }, NOW);

    expect(errors.options).toBeDefined();
  });

  it('erkennt doppelte Optionen trotz Leerzeichen und unterschiedlicher Schreibweise', () => {
    const errors = validateNewPoll({ ...newPoll, options: ['Heute', ' heute ', 'Morgen'] }, NOW);

    expect(errors.options).toBeDefined();
  });

  it('verlangt eine gültige Deadline in der Zukunft, wenn eine angegeben ist', () => {
    expect(validateNewPoll({ ...newPoll, deadline: NaN }, NOW).deadline).toBeDefined();
    expect(validateNewPoll({ ...newPoll, deadline: NOW - 1 }, NOW).deadline).toBeDefined();
    expect(validateNewPoll({ ...newPoll, deadline: NOW }, NOW).deadline).toBeDefined();
    expect(validateNewPoll({ ...newPoll, deadline: NOW + 1 }, NOW)).toEqual({});
  });
});

describe('isPollClosed', () => {
  it('schliesst eine Umfrage genau zum Zeitpunkt ihrer Deadline', () => {
    const datedPoll = { ...poll, deadline: NOW };

    expect(isPollClosed(datedPoll, NOW - 1)).toBe(false);
    expect(isPollClosed(datedPoll, NOW)).toBe(true);
  });

  it('lässt eine Umfrage ohne Deadline offen', () => {
    expect(isPollClosed(poll, NOW)).toBe(false);
  });
});

describe('isPollEndingSoon', () => {
  it('zählt eine laufende Umfrage mit genau 48 Stunden Restzeit dazu', () => {
    expect(isPollEndingSoon({ ...poll, deadline: IN_48_HOURS }, NOW)).toBe(true);
    expect(isPollEndingSoon({ ...poll, deadline: IN_48_HOURS + 1 }, NOW)).toBe(false);
  });

  it('schliesst abgelaufene Umfragen und Umfragen ohne Deadline aus', () => {
    expect(isPollEndingSoon({ ...poll, deadline: NOW }, NOW)).toBe(false);
    expect(isPollEndingSoon(poll, NOW)).toBe(false);
  });
});

describe('sortPollsByDeadline', () => {
  it('sortiert nach Deadline und bei gleicher Deadline nach ID', () => {
    const later = { ...poll, id: 'later', deadline: IN_48_HOURS };
    const earlierA = { ...poll, id: 'earlier-a', deadline: NOW };
    const earlierB = { ...poll, id: 'earlier-b', deadline: NOW };
    const polls = [later, poll, earlierB, earlierA];

    expect(sortPollsByDeadline(polls)).toEqual([earlierA, earlierB, later, poll]);
    expect(polls).toEqual([later, poll, earlierB, earlierA]);
  });
});
