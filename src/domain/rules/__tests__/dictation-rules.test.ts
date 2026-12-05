import { indicesDictee, joindreDictee, MAX_INDICES_DICTEE } from '../regles-dictee';

describe('joinDictation', () => {
  it('puts the finished pieces end to end, then the one being heard', () => {
    expect(joindreDictee(['Rappelle-moi demain', 'à 9 heures'], 'd appeler')).toBe(
      'Rappelle-moi demain à 9 heures d appeler'
    );
  });

  it('tidies the spaces and skips empty pieces', () => {
    expect(joindreDictee(['  appeler Awa ', ''], '  ')).toBe('appeler Awa');
    expect(joindreDictee([], '')).toBe('');
  });
});

describe('dictationHints', () => {
  it('puts the names first, then the app words of the language', () => {
    const hints = indicesDictee('fr', ['Awa', 'Kofi']);
    expect(hints.slice(0, 2)).toEqual(['Awa', 'Kofi']);
    expect(hints).toContain('demain');
    expect(hints).not.toContain('tomorrow');
    expect(indicesDictee('en', [])).toContain('tomorrow');
  });

  it('drops empty and repeated entries, whatever the case', () => {
    const hints = indicesDictee('fr', [' Awa ', 'awa', '', 'Demain']);
    expect(hints.filter(word => word.toLowerCase() === 'awa')).toEqual(['Awa']);
    expect(hints.filter(word => word.toLowerCase() === 'demain')).toHaveLength(1);
    expect(hints).not.toContain('');
  });

  it('never gives more than the limit', () => {
    const names = Array.from({ length: 100 }, (_, index) => `Personne ${index}`);
    const hints = indicesDictee('fr', names);
    expect(hints).toHaveLength(MAX_INDICES_DICTEE);
    expect(hints[0]).toBe('Personne 0');
  });
});
