/** Fiche 078 — la pastille d'une étape dit l'heure en premier. */

import { fr } from 'date-fns/locale';
import { heureCourte } from '../utils/heure-etape';

const a = (jour: number, heure: number) => new Date(2026, 11, jour, heure, 13);

describe('heureCourte', () => {
  beforeAll(() => {
    jest.useFakeTimers().setSystemTime(a(31, 9));
  });
  afterAll(() => {
    jest.useRealTimers();
  });

  it("ne dit que l'heure pour un « à faire » qui sonne aujourd'hui", () => {
    expect(heureCourte({ mode: 'date', le: a(31, 16).toISOString() }, undefined, fr)).toBe('16:13');
  });

  it("dit l'heure, puis le jour, un autre jour", () => {
    expect(heureCourte({ mode: 'date', le: a(30, 16).toISOString() }, undefined, fr)).toBe('16:13 · mer. 30');
  });
});
