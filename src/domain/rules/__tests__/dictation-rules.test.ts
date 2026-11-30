import { dictationHints, joinDictation, MAX_DICTATION_HINTS } from '../dictation-rules';

describe('joinDictation', () => {
  it('puts the finished pieces end to end, then the one being heard', () => {
    expect(joinDictation(['Rappelle-moi demain', 'à 9 heures'], 'd appeler')).toBe(
      'Rappelle-moi demain à 9 heures d appeler'
    );
  });

  it('tidies the spaces and skips empty pieces', () => {
    expect(joinDictation(['  appeler Awa ', ''], '  ')).toBe('appeler Awa');
    expect(joinDictation([], '')).toBe('');
  });
});

describe('dictationHints', () => {
  it('puts the names first, then the app words of the language', () => {
    const hints = dictationHints('fr', ['Awa', 'Kofi']);
    expect(hints.slice(0, 2)).toEqual(['Awa', 'Kofi']);
    expect(hints).toContain('demain');
    expect(hints).not.toContain('tomorrow');
    expect(dictationHints('en', [])).toContain('tomorrow');
  });

  it('drops empty and repeated entries, whatever the case', () => {
    const hints = dictationHints('fr', [' Awa ', 'awa', '', 'Demain']);
    expect(hints.filter(word => word.toLowerCase() === 'awa')).toEqual(['Awa']);
    expect(hints.filter(word => word.toLowerCase() === 'demain')).toHaveLength(1);
    expect(hints).not.toContain('');
  });

  it('never gives more than the limit', () => {
    const names = Array.from({ length: 100 }, (_, index) => `Personne ${index}`);
    const hints = dictationHints('fr', names);
    expect(hints).toHaveLength(MAX_DICTATION_HINTS);
    expect(hints[0]).toBe('Personne 0');
  });
});
