import { devinerSorteMoment, DECALAGE_ALERTE_SORTES, TONS_SORTES_MOMENTS, SORTES_MOMENTS, sorteMomentDe } from '../regles-sortes-moments';

describe('the types of a moment (study 001, 6-C)', () => {
  it('has the nine types of the study, "Autre" last', () => {
    expect(SORTES_MOMENTS).toEqual(['appointment', 'work', 'health', 'birthday', 'party', 'ceremony', 'mourning', 'travel', 'other']);
  });

  it('gives every type a tone and an alert shift', () => {
    for (const kind of SORTES_MOMENTS) {
      expect(TONS_SORTES_MOMENTS[kind]).toBeDefined();
      expect(DECALAGE_ALERTE_SORTES[kind]).toBeDefined();
    }
    expect(TONS_SORTES_MOMENTS.mourning).toBe('sober');
    expect(TONS_SORTES_MOMENTS.birthday).toBe('festive');
  });

  it('reads an unknown or missing type as "Autre"', () => {
    expect(sorteMomentDe(undefined)).toBe('other');
    expect(sorteMomentDe(null)).toBe('other');
    expect(sorteMomentDe('concert')).toBe('other');
    expect(sorteMomentDe('health')).toBe('health');
  });
});

describe('guessMomentKind', () => {
  it.each([
    ['Enterrement de Mamie', 'mourning'],
    ["Fête d'anniversaire de Léa", 'birthday'],
    ['Rendez-vous chez le médecin', 'health'],
    ['Dentiste', 'health'],
    ['Messe de Noël', 'ceremony'],
    ['Mariage de Paul', 'ceremony'],
    ['Vol pour Dakar', 'travel'],
    ["Train à la gare de Lyon", 'travel'],
    ['Soirée chez Awa', 'party'],
    ['Réunion d’équipe', 'work'],
    ['RDV banque', 'appointment'],
  ])('reads « %s » as %s', (title, kind) => {
    expect(devinerSorteMoment(title, 'fr')).toBe(kind);
  });

  it('reads English too', () => {
    expect(devinerSorteMoment("Mom's birthday dinner", 'en')).toBe('birthday');
    expect(devinerSorteMoment('Team meeting', 'en')).toBe('work');
    expect(devinerSorteMoment('Flight to Lagos', 'en')).toBe('travel');
  });

  it('takes whole words only, and says nothing when nothing is said', () => {
    expect(devinerSorteMoment('Volley avec Paul', 'fr')).toBeNull();
    expect(devinerSorteMoment('Café avec Marc', 'fr')).toBeNull();
    expect(devinerSorteMoment('', 'fr')).toBeNull();
  });
});
