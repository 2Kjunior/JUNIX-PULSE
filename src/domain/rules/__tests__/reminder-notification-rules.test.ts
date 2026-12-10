import { RegleRecurrence, Rappel } from '../../entities';
import {
  MAX_OCCURRENCES_REPETEES,
  MAX_RAPPELS_PREVUS,
  routeNotif,
  prevoirNotifsRappels,
} from '../regles-notif-rappels';

const NOW = new Date('2026-06-15T12:00:00.000Z');
const DAILY: RegleRecurrence = { id: 'rule', type: 'DAILY', interval: 1 };

const reminder = (overrides: Partial<Rappel> = {}): Rappel => ({
  id: 'r1',
  title: 'Appeler',
  scheduledAt: '2026-06-15T18:00:00.000Z',
  timezone: 'UTC',
  priority: 'NORMAL',
  status: 'UPCOMING',
  actionType: 'NONE',
  createdAt: NOW.toISOString(),
  updatedAt: NOW.toISOString(),
  ...overrides,
});

describe('planReminderNotifications', () => {
  it('plans one notification for a one-off reminder', () => {
    const [planned, ...others] = prevoirNotifsRappels([{ rappel: reminder(), regle: null }], NOW);

    expect(others).toEqual([]);
    expect(planned).toMatchObject({ reminderId: 'r1', title: 'Appeler', body: 'Rappel Junix Pulse' });
    expect(planned.scheduledAt.toISOString()).toBe('2026-06-15T18:00:00.000Z');
  });

  it('plans several occurrences ahead for a recurring reminder, each with its own identifier', () => {
    const planned = prevoirNotifsRappels([{ rappel: reminder(), regle: DAILY }], NOW);

    expect(planned).toHaveLength(MAX_OCCURRENCES_REPETEES);
    expect(new Set(planned.map(item => item.identifier)).size).toBe(MAX_OCCURRENCES_REPETEES);
    expect(planned[1].scheduledAt.toISOString()).toBe('2026-06-16T18:00:00.000Z');
  });

  it('stops at the end date of the rule', () => {
    const rule = { ...DAILY, endDate: '2026-06-17T23:00:00.000Z' };

    expect(prevoirNotifsRappels([{ rappel: reminder(), regle: rule }], NOW)).toHaveLength(3);
  });

  it('resumes a recurring reminder from its next future occurrence', () => {
    const late = reminder({ scheduledAt: '2026-06-10T18:00:00.000Z' });

    const planned = prevoirNotifsRappels([{ rappel: late, regle: DAILY }], NOW);

    expect(planned[0].scheduledAt.toISOString()).toBe('2026-06-15T18:00:00.000Z');
  });

  it('skips a one-off reminder already past', () => {
    const late = reminder({ scheduledAt: '2026-06-10T18:00:00.000Z' });

    expect(prevoirNotifsRappels([{ rappel: late, regle: null }], NOW)).toEqual([]);
  });

  it.each<Rappel['status']>(['COMPLETED', 'DELETED', 'MISSED'])('skips a reminder that is %s', status => {
    expect(prevoirNotifsRappels([{ rappel: reminder({ status }), regle: null }], NOW)).toEqual([]);
  });

  it('rings a snoozed occurrence once, and says it was snoozed', () => {
    const snoozed = reminder({ status: 'SNOOZED', notes: 'Le dentiste' });

    const planned = prevoirNotifsRappels([{ rappel: snoozed, regle: DAILY }], NOW);

    expect(planned).toHaveLength(1);
    expect(planned[0].body).toBe('Rappel reporté — Le dentiste');
  });

  it('keeps the nearest notifications within the limit of the phone', () => {
    const many = Array.from({ length: 10 }, (_, index) => ({
      rappel: reminder({ id: `r${index}`, scheduledAt: `2026-06-${16 + index}T08:00:00.000Z` }),
      regle: DAILY,
    }));

    const planned = prevoirNotifsRappels(many, NOW);

    expect(planned).toHaveLength(MAX_RAPPELS_PREVUS);
    const times = planned.map(item => item.scheduledAt.getTime());
    expect(times).toEqual([...times].sort((a, b) => a - b));
    expect(planned[0].reminderId).toBe('r0');
  });
});

describe('notificationRoute', () => {
  it('opens the reminder, or the home screen for a recap', () => {
    expect(routeNotif({ reminderId: 'r1', type: 'REMINDER' })).toBe('/reminders/r1');
    expect(routeNotif({ type: 'DAILY_RECAP' })).toBe('/review?period=day');
    expect(routeNotif({ type: 'AUTO_BACKUP_FAILED' })).toBe('/settings?section=data');
  });

  it('opens nothing in particular otherwise', () => {
    expect(routeNotif({ type: 'FOCUS_END' })).toBeNull();
    expect(routeNotif(undefined)).toBeNull();
  });

  it('makes Haute insist and Urgente ring as an alarm (sheet 032)', () => {
    const [high] = prevoirNotifsRappels([{ rappel: reminder({ priority: 'HIGH' }), regle: null }], NOW, 'fr', { heureDebut: 23, heureFin: 6 });
    expect([high.level, high.insists]).toEqual(['normal', true]);
    const [urgent] = prevoirNotifsRappels([{ rappel: reminder({ priority: 'URGENT' }), regle: null }], NOW, 'fr', { heureDebut: 23, heureFin: 6 });
    expect([urgent.level, urgent.insists]).toEqual(['alarm', undefined]);
  });
});
