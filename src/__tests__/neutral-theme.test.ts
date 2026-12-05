import { paletteClaire, neutreDe } from '../constants/palettes';
import { rapportContraste, schemaEffectif } from '../utils/couleur';

describe('the Neutre theme (sheet 041)', () => {
  const neutral = neutreDe(paletteClaire);

  it('is a light theme for everything that asks light or dark', () => {
    expect(schemaEffectif('neutral', 'dark')).toBe('light');
    expect(schemaEffectif('neutral', null)).toBe('light');
    expect(neutral.mode).toBe('light');
  });

  it('keeps its texts readable on the page and on the cards (4.5:1 at least)', () => {
    for (const background of [neutral.surface.base, neutral.surface.conteneur]) {
      expect(rapportContraste(neutral.texte.principal, background)).toBeGreaterThanOrEqual(4.5);
      expect(rapportContraste(neutral.texte.variante, background)).toBeGreaterThanOrEqual(4.5);
      expect(rapportContraste(neutral.texte.desactive, background)).toBeGreaterThanOrEqual(4.5);
      expect(rapportContraste(neutral.principal.defaut, background)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('is plain: no glow, no glass, a flat gradient', () => {
    expect(neutral.carteLumineuse.lueurCoinActive).toBe(false);
    expect(neutral.carteLumineuse.haloActif).toBe(false);
    expect(neutral.verre.carte.backgroundColor).toBe('#FFFFFF');
    expect(neutral.degrade.principal[0]).toBe(neutral.degrade.principal[1]);
  });
});
