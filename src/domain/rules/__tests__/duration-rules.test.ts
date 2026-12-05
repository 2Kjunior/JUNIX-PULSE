import {
  RACCOURCIS_DUREE,
  DUREE_MAX_MINUTES,
  dureeDe,
  partiesDuree,
  planFocus,
  estRaccourci,
  pasDuree,
} from '../regles-duree';

describe('duration-rules (sheet 033)', () => {
  it('keeps a time between 1 minute and 12 hours', () => {
    expect(dureeDe(undefined)).toBeUndefined();
    expect(dureeDe(0)).toBeUndefined();
    expect(dureeDe(-5)).toBeUndefined();
    expect(dureeDe(300)).toBe(300);
    expect(dureeDe(10_000)).toBe(DUREE_MAX_MINUTES);
    expect(dureeDe(44.6)).toBe(45);
  });

  it('cuts a time into hours and minutes', () => {
    expect(partiesDuree(300)).toEqual({ heures: 5, minutes: 0 });
    expect(partiesDuree(95)).toEqual({ heures: 1, minutes: 35 });
  });

  it('steps "Autre" by hours and by quarters, never past 12 h', () => {
    expect(pasDuree(240, 'hours', 1)).toBe(300);
    expect(pasDuree(60, 'hours', -1)).toBe(0);
    expect(pasDuree(0, 'hours', -1)).toBe(0);
    expect(pasDuree(60, 'minutes', 1)).toBe(75);
    expect(pasDuree(105, 'minutes', 1)).toBe(60);
    expect(pasDuree(60, 'minutes', -1)).toBe(105);
    expect(pasDuree(11 * 60 + 45, 'hours', 1)).toBe(DUREE_MAX_MINUTES);
  });

  it('knows the shortcuts', () => {
    expect(RACCOURCIS_DUREE).toEqual([30, 60, 120, 240]);
    expect(estRaccourci(undefined)).toBe(true);
    expect(estRaccourci(120)).toBe(true);
    expect(estRaccourci(300)).toBe(false);
    // An old task of 15 or 45 minutes shows on "Autre"
    expect(estRaccourci(45)).toBe(false);
  });

  it('plans Focus in sessions of 50 minutes', () => {
    expect(planFocus(undefined)).toBeNull();
    expect(planFocus(300)).toEqual({ minutesSeance: 50, seance: 1, seances: 6, minutesRestantes: 300 });
    expect(planFocus(300, 100)).toEqual({ minutesSeance: 50, seance: 3, seances: 6, minutesRestantes: 200 });
    // The last session takes what is left
    expect(planFocus(300, 280)).toEqual({ minutesSeance: 20, seance: 6, seances: 6, minutesRestantes: 20 });
    expect(planFocus(40)).toEqual({ minutesSeance: 40, seance: 1, seances: 1, minutesRestantes: 40 });
    // All done: one more session of 50, if the person wants it
    expect(planFocus(60, 90)).toEqual({ minutesSeance: 50, seance: 2, seances: 2, minutesRestantes: 0 });
  });
});
