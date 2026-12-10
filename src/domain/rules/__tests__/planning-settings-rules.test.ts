import { cleRelationConnue } from '../regles-personnes';
import { grilleMois, debutDeplace, calerMinutes } from '../regles-deplacement-planning';
import { PREFS_PLANNING_DEFAUT, prefsPlanningDe, textePrefsPlanning, debutSemaineDe } from '../regles-reglages-planning';

describe('planning settings (sheet 028)', () => {
  it('reads the settings strictly and falls back on each value', () => {
    expect(prefsPlanningDe(null)).toEqual(PREFS_PLANNING_DEFAUT);
    expect(prefsPlanningDe('not json')).toEqual(PREFS_PLANNING_DEFAUT);
    expect(prefsPlanningDe('{"openView":"month","weekStart":0,"dragStep":30}')).toEqual({ openView: 'month', weekStart: 0, dragStep: 30 });
    expect(prefsPlanningDe('{"openView":"year","weekStart":3,"dragStep":7}')).toEqual(PREFS_PLANNING_DEFAUT);
    const prefs = { openView: 'week', weekStart: 0, dragStep: 5 } as const;
    expect(prefsPlanningDe(textePrefsPlanning(prefs))).toEqual(prefs);
  });

  it('moves by the chosen step', () => {
    expect(calerMinutes(7, 5)).toBe(5);
    expect(calerMinutes(14, 30)).toBe(0);
    expect(calerMinutes(16, 30)).toBe(30);
    expect(debutDeplace(new Date(2026, 10, 25, 9, 0), 22, 0, 10)).toEqual(new Date(2026, 10, 25, 9, 20));
  });

  it('starts the month on Sunday when asked', () => {
    // November 2026 starts on a Sunday
    expect(grilleMois(new Date(2026, 10, 25), 0)[0]).toEqual(new Date(2026, 10, 1));
    expect(grilleMois(new Date(2026, 10, 25), 1)[0]).toEqual(new Date(2026, 9, 26));
  });
});

describe('knownRelationKey (sheet 028)', () => {
  const labels = {
    'rel.friend': ['Ami·e', 'Friend'],
    'rel.family': ['Famille', 'Family'],
    'rel.client': ['Client·e', 'Client'],
  } as const;

  it('finds a known relation in any language and any writing', () => {
    expect(cleRelationConnue('Friend', labels)).toBe('rel.friend');
    expect(cleRelationConnue('ami', labels)).toBe('rel.friend');
    expect(cleRelationConnue('Amie', labels)).toBe('rel.friend');
    expect(cleRelationConnue('  FAMILLE ', labels)).toBe('rel.family');
    expect(cleRelationConnue('cliente', labels)).toBe('rel.client');
  });

  it('leaves a free text as it is', () => {
    expect(cleRelationConnue('Maman', labels)).toBeNull();
    expect(cleRelationConnue('', labels)).toBeNull();
    expect(cleRelationConnue(undefined, labels)).toBeNull();
  });
});

describe('weekStartOf (sheet 029)', () => {
  it('takes the first day of the week from the language', () => {
    expect(debutSemaineDe(1)).toBe(1);
    expect(debutSemaineDe(0)).toBe(0);
    expect(debutSemaineDe(6)).toBe(1);
    expect(debutSemaineDe(undefined)).toBe(1);
  });
});
