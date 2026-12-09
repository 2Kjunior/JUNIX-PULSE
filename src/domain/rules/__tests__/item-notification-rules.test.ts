import { Evenement, Tache } from '../../entities';
import { MAX_ELEMENTS_PREVUS, prevoirNotifsElements } from '../regles-notif-elements';

const now = new Date(2026, 10, 20, 12, 0);

const task = (over: Partial<Tache> = {}): Tache =>
  ({
    id: 't1',
    title: 'Rendre le dossier',
    status: 'SCHEDULED',
    priority: 'NORMAL',
    dueDate: '2026-11-25',
    createdAt: '',
    updatedAt: '',
    ...over,
  }) as Tache;

const event = (over: Partial<Evenement> = {}): Evenement => ({
  id: 'e1',
  title: 'Dîner chez Léa',
  startAt: new Date(2026, 10, 22, 19, 0).toISOString(),
  endAt: new Date(2026, 10, 22, 21, 0).toISOString(),
  timezone: 'Europe/Paris',
  type: 'BUSY',
  createdAt: '',
  updatedAt: '',
  ...over,
});

const summary = (items: ReturnType<typeof prevoirNotifsElements>) =>
  items.map(item => [item.moment, item.scheduledAt.getDate(), item.scheduledAt.getHours(), item.scheduledAt.getMinutes(), item.level]);

describe('notifications of tasks and moments', () => {
  it('warns of a deadline the day before at 18:00, quietly, and the day itself at 9:00', () => {
    const planned = prevoirNotifsElements({ taches: [task()], evenements: [], maintenant: now });
    expect(summary(planned)).toEqual([
      ['taskEve', 24, 18, 0, 'discreet'],
      ['taskDay', 25, 9, 0, 'normal'],
    ]);
    expect(planned[0].body).toBe('À rendre demain.');
    expect(planned[1].body).toBe("À rendre aujourd'hui.");
    expect(planned[1].identifier.startsWith('item-task-t1-taskDay-')).toBe(true);
  });

  it('rings the alarm on the day of an urgent deadline', () => {
    const planned = prevoirNotifsElements({ taches: [task({ priority: 'URGENT' })], evenements: [], maintenant: now });
    expect(planned.map(item => item.level)).toEqual(['normal', 'alarm']);
  });

  it('forgets the tasks done, deleted, without a deadline, or already past', () => {
    const tasks = [
      task({ status: 'COMPLETED' }),
      task({ id: 't2', deletedAt: '2026-11-19T10:00:00Z' }),
      task({ id: 't3', dueDate: undefined }),
      task({ id: 't4', dueDate: '2026-11-20' }),
      task({ id: 't5', dueDate: 'demain' }),
    ];
    expect(prevoirNotifsElements({ taches: tasks, evenements: [], maintenant: now })).toEqual([]);
  });

  it('warns 15 minutes before a moment', () => {
    const planned = prevoirNotifsElements({ taches: [], evenements: [event()], maintenant: now });
    expect(summary(planned)).toEqual([['momentBefore', 22, 18, 45, 'normal']]);
    expect(planned[0].body).toBe('Commence à 19:00.');
  });

  it('says when to leave for a moment with a place, instead of a second early notice', () => {
    const far = prevoirNotifsElements({ taches: [], evenements: [event({ location: 'Chez Léa', travelBufferMinutes: 30 })], maintenant: now });
    expect(summary(far)).toEqual([['momentLeave', 22, 18, 30, 'normal']]);
    expect(far[0].body).toBe('Il est temps de partir : Chez Léa, à 19:00.');

    const near = prevoirNotifsElements({ taches: [], evenements: [event({ location: 'Chez Léa', travelBufferMinutes: 10 })], maintenant: now });
    expect(summary(near)).toEqual([
      ['momentBefore', 22, 18, 45, 'normal'],
      ['momentLeave', 22, 18, 50, 'normal'],
    ]);

    const noPlace = prevoirNotifsElements({ taches: [], evenements: [event({ travelBufferMinutes: 30 })], maintenant: now });
    expect(summary(noPlace)).toEqual([['momentBefore', 22, 18, 45, 'normal']]);
  });

  it('gives a new identifier when the date moves, so the old notification is cancelled', () => {
    const before = prevoirNotifsElements({ taches: [task()], evenements: [], maintenant: now });
    const after = prevoirNotifsElements({ taches: [task({ dueDate: '2026-11-26' })], evenements: [], maintenant: now });
    expect(after[0].identifier).not.toBe(before[0].identifier);
  });

  it('plans only the moments of the next 30 days, and at most 40 notifications', () => {
    const later = event({ startAt: new Date(2026, 11, 31, 19, 0).toISOString() });
    expect(prevoirNotifsElements({ taches: [], evenements: [later], maintenant: now })).toEqual([]);

    const many = Array.from({ length: 30 }, (_, n) => task({ id: `t${n}` }));
    expect(prevoirNotifsElements({ taches: many, evenements: [], maintenant: now })).toHaveLength(MAX_ELEMENTS_PREVUS);
  });

  it('speaks English when the app does', () => {
    const planned = prevoirNotifsElements({ taches: [task()], evenements: [], maintenant: now, language: 'en' });
    expect(planned.map(item => item.body)).toEqual(['Due tomorrow.', 'Due today.']);
  });

  it('rings a moment as its priority says (sheet 032)', () => {
    const urgent = prevoirNotifsElements({ taches: [], evenements: [event({ priority: 'URGENT' })], maintenant: now });
    expect(urgent.map(item => item.level)).toEqual(['alarm']);
    const high = prevoirNotifsElements({ taches: [], evenements: [event({ priority: 'HIGH' })], maintenant: now });
    expect(high.map(item => [item.level, item.insists])).toEqual([['normal', true]]);
    const plain = prevoirNotifsElements({ taches: [], evenements: [event()], maintenant: now });
    expect(plain[0].insists).toBeUndefined();
    // An urgent deadline: normal the evening before, an alarm on the day
    const due = prevoirNotifsElements({ taches: [task({ priority: 'URGENT' })], evenements: [], maintenant: now });
    expect(due.map(item => item.level)).toEqual(['normal', 'alarm']);
  });
});
