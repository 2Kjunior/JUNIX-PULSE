import { lightPalette, neutralOf } from '../constants/palettes';
import { rapportContraste, schemaEffectif } from '../utils/couleur';

describe('the Neutre theme (sheet 041)', () => {
  const neutral = neutralOf(lightPalette);

  it('is a light theme for everything that asks light or dark', () => {
    expect(schemaEffectif('neutral', 'dark')).toBe('light');
    expect(schemaEffectif('neutral', null)).toBe('light');
    expect(neutral.mode).toBe('light');
  });

  it('keeps its texts readable on the page and on the cards (4.5:1 at least)', () => {
    for (const background of [neutral.surface.base, neutral.surface.container]) {
      expect(rapportContraste(neutral.onSurface.primary, background)).toBeGreaterThanOrEqual(4.5);
      expect(rapportContraste(neutral.onSurface.variant, background)).toBeGreaterThanOrEqual(4.5);
      expect(rapportContraste(neutral.onSurface.disabled, background)).toBeGreaterThanOrEqual(4.5);
      expect(rapportContraste(neutral.primary.default, background)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('is plain: no glow, no glass, a flat gradient', () => {
    expect(neutral.glowCard.cornerGlowEnabled).toBe(false);
    expect(neutral.glowCard.haloEnabled).toBe(false);
    expect(neutral.glass.card.backgroundColor).toBe('#FFFFFF');
    expect(neutral.gradient.primary[0]).toBe(neutral.gradient.primary[1]);
  });
});
