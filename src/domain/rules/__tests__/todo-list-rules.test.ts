import type { Rappel, Tache } from '../../entities';
import {
  entreeDeRappel,
  entreeDeTache,
  filtreDuParametre,
  MAX_FAITS_AFFICHES,
  comptesAFaire,
  sectionsAFaire,
} from '../regles-a-faire';

/** Monday 23 November 2026, 10:00. */
const now = new Date(2026, 10, 23, 10, 0);

const task = (over: Partial<Tache>): Tache =>
  ({ id: 't', title: 'Tâche', status: 'SCHEDULED', priority: 'NORMAL', createdAt: '', updatedAt: '', ...over }) as Tache;
const reminder = (over: Partial<Rappel>): Rappel =>
  ({ id: 'r', title: 'Rappel', status: 'UPCOMING', priority: 'NORMAL', scheduledAt: '', createdAt: '', updatedAt: '', ...over }) as Rappel;
const at = (day: number, hour: number) => new Date(2026, 10, day, hour, 0).toISOString();

const entries = [
  entreeDeTache(task({ id: 't-late', scheduledDate: '2026-11-20' })),
  entreeDeTache(task({ id: 't-today', scheduledDate: '2026-11-23' })),
  entreeDeTache(task({ id: 't-due', dueDate: '2026-11-24' })),
  entreeDeTache(task({ id: 't-none' })),
  entreeDeTache(task({ id: 't-done', status: 'COMPLETED', completedAt: '2026-11-22T10:00:00Z' })),
  entreeDeRappel(reminder({ id: 'r-missed', scheduledAt: at(23, 8) })),
  entreeDeRappel(reminder({ id: 'r-today', scheduledAt: at(23, 18) })),
  entreeDeRappel(reminder({ id: 'r-later', scheduledAt: at(30, 9) })),
];

const shape = (sections: ReturnType<typeof sectionsAFaire>) =>
  sections.map(section => [section.id, section.entrees.map(entry => entry.id)]);

describe('the single To do list', () => {
  it('sorts reminders and tasks together by moment', () => {
    expect(shape(sectionsAFaire(entries, 'all', now))).toEqual([
      ['overdue', ['t-late', 'r-missed']],
      ['today', ['t-today', 'r-today']],
      ['tomorrow', ['t-due']],
      ['later', ['r-later']],
      ['noDate', ['t-none']],
      ['done', ['t-done']],
    ]);
  });

  it('filters what rings and what does not', () => {
    expect(shape(sectionsAFaire(entries, 'alert', now))).toEqual([
      ['overdue', ['r-missed']],
      ['today', ['r-today']],
      ['later', ['r-later']],
    ]);
    expect(sectionsAFaire(entries, 'noAlert', now).flatMap(section => section.entrees).every(entry => entry.sorte === 'task')).toBe(true);
  });

  it('puts the most urgent first at the same time, and filters by tag', () => {
    const same = [
      entreeDeTache(task({ id: 'normal', scheduledDate: '2026-11-23' })),
      entreeDeTache(task({ id: 'urgent', scheduledDate: '2026-11-23', priority: 'URGENT' }), ['tag-a']),
    ];
    expect(shape(sectionsAFaire(same, 'all', now))).toEqual([['today', ['urgent', 'normal']]]);
    expect(shape(sectionsAFaire(same, 'all', now, 'tag-a'))).toEqual([['today', ['urgent']]]);
  });

  it('counts the open things of each filter', () => {
    expect(comptesAFaire(entries)).toEqual({ all: 7, alert: 3, noAlert: 4 });
  });

  it(`keeps the last ${MAX_FAITS_AFFICHES} things done in sight`, () => {
    const done = Array.from({ length: 20 }, (_, n) =>
      entreeDeTache(task({ id: `d${n}`, status: 'COMPLETED', completedAt: `2026-11-${String(n + 1).padStart(2, '0')}T10:00:00Z` }))
    );
    const [section] = sectionsAFaire(done, 'all', now);
    expect(section.entrees).toHaveLength(MAX_FAITS_AFFICHES);
    expect(section.entrees[0].id).toBe('d19');
  });

  it('reads the filter asked by a link', () => {
    expect(filtreDuParametre('alert')).toBe('alert');
    expect(filtreDuParametre(['noAlert'])).toBe('noAlert');
    expect(filtreDuParametre('reminders')).toBe('all');
    expect(filtreDuParametre(undefined)).toBe('all');
  });
});
