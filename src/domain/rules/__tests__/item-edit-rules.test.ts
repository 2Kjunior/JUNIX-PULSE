import { heureAlerteRefusee, recurrenceSimpleDe, separerMomentAlerte, statutTacheApresModif } from '../regles-modification';

describe('taskStatusAfterEdit', () => {
  it('takes a task out of the Inbox once it has a day, and back without one', () => {
    expect(statutTacheApresModif('INBOX', '2026-11-25')).toBe('SCHEDULED');
    expect(statutTacheApresModif('SCHEDULED', undefined)).toBe('INBOX');
  });

  it('keeps every other status', () => {
    expect(statutTacheApresModif('SCHEDULED', '2026-11-25')).toBe('SCHEDULED');
    expect(statutTacheApresModif('INBOX', undefined)).toBe('INBOX');
    expect(statutTacheApresModif('IN_PROGRESS', undefined)).toBe('IN_PROGRESS');
    expect(statutTacheApresModif('COMPLETED', '2026-11-25')).toBe('COMPLETED');
    expect(statutTacheApresModif('POSTPONED', undefined)).toBe('POSTPONED');
  });
});

describe('simpleRecurrenceOf', () => {
  it('shows every day, every week and every month', () => {
    expect(recurrenceSimpleDe({ type: 'DAILY', interval: 1 })).toBe('DAILY');
    expect(recurrenceSimpleDe({ type: 'WEEKLY', interval: 1, daysOfWeek: [1] })).toBe('WEEKLY');
    expect(recurrenceSimpleDe({ type: 'MONTHLY', interval: 1 })).toBe('MONTHLY');
  });

  it('does not show what the form cannot say, so that it is kept', () => {
    expect(recurrenceSimpleDe(null)).toBeNull();
    expect(recurrenceSimpleDe(undefined)).toBeNull();
    expect(recurrenceSimpleDe({ type: 'DAILY', interval: 3 })).toBeNull();
    expect(recurrenceSimpleDe({ type: 'CUSTOM_INTERVAL', interval: 1 })).toBeNull();
    expect(recurrenceSimpleDe({ type: 'WEEKLY', interval: 1, daysOfWeek: [1, 3] })).toBeNull();
    expect(recurrenceSimpleDe({ type: 'MONTHLY', interval: 1, weekPosition: 'LAST' })).toBeNull();
  });
});

describe('alertTimeRefused', () => {
  const now = new Date('2026-11-24T10:00:00');
  const past = new Date('2026-11-24T09:00:00');
  const future = new Date('2026-11-24T11:00:00');

  it('accepts a time to come', () => {
    expect(heureAlerteRefusee(null, future, now)).toBe(false);
    expect(heureAlerteRefusee(past, future, now)).toBe(false);
  });

  it('refuses a past time chosen now', () => {
    expect(heureAlerteRefusee(null, past, now)).toBe(true);
    expect(heureAlerteRefusee(future, past, now)).toBe(true);
  });

  it('lets a late reminder keep its time when something else changes', () => {
    expect(heureAlerteRefusee(past, new Date(past), now)).toBe(false);
  });
});

describe('splitAlertMoment', () => {
  it('gives the day and the time the form shows', () => {
    expect(separerMomentAlerte(new Date('2026-11-25T18:30:00'))).toEqual({ jour: '2026-11-25', heure: { hour: 18, minute: 30 } });
  });
});
