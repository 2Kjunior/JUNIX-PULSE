import {
  THEMES_COULEURS,
  IDS_THEMES,
  CHOIX_COULEURS_DEFAUT,
  halosDuChoix,
  estChoixParDefaut,
  lireChoixCouleurs,
  couleursDuChoix,
  IDS_PASTILLES,
  PASTILLES,
} from '../constants/themes-couleurs';
import { HALOS_AMBIANCE } from '../constants/ambiance';
import { colorer, paletteSombre, paletteClaire, neutreDe } from '../constants/palettes';
import { rapportContraste, melangerHex } from '../utils/couleur';
import { MOOD_VISUALS, moodVisualOf } from '../features/mascot/mascot-visuals';

describe('the colour themes (sheet 042)', () => {
  const junix = couleursDuChoix(CHOIX_COULEURS_DEFAUT);

  it('gives back the palettes of before with the colours of Junix', () => {
    expect(colorer(paletteClaire, junix)).toEqual(paletteClaire);
    expect(colorer(paletteSombre, junix)).toEqual(paletteSombre);
  });

  it('gives back the halos of before with the colours of Junix', () => {
    expect(halosDuChoix(CHOIX_COULEURS_DEFAUT)).toEqual(HALOS_AMBIANCE.map(halo => halo.couleur));
  });

  it('keeps every colour readable (4.5:1) on every surface, light and dark', () => {
    const neutral = neutreDe(paletteClaire);
    const lightBackgrounds = [paletteClaire.surface.base, paletteClaire.surface.conteneur, '#FFFFFF', neutral.surface.base];
    const darkBackgrounds = [paletteSombre.surface.base, paletteSombre.surface.conteneur, paletteSombre.surface.haut];
    for (const id of IDS_PASTILLES) {
      const swatch = PASTILLES[id];
      for (const background of lightBackgrounds) {
        expect([id, rapportContraste(swatch.light.defaut, background) >= 4.5]).toEqual([id, true]);
      }
      for (const background of darkBackgrounds) {
        expect([id, rapportContraste(swatch.dark.defaut, background) >= 4.5]).toEqual([id, true]);
      }
      // A filled button: its text on both stops of the gradient
      for (const tone of [swatch.light, swatch.dark]) {
        for (const stop of tone.degrade) {
          const text = tone === swatch.light ? tone.texteSur : '#FFFFFF';
          expect([id, stop, rapportContraste(text, stop) >= 4.5]).toEqual([id, stop, true]);
        }
        expect([id, rapportContraste(tone.texteSurConteneur, tone.conteneur) >= 4.5]).toEqual([id, true]);
      }
    }
  });

  it('gives each theme three different colours', () => {
    for (const id of IDS_THEMES) {
      const theme = THEMES_COULEURS[id];
      expect(new Set([theme.primary, theme.todo, theme.moment]).size).toBe(3);
    }
  });

  it('lets one colour be changed by hand, the others staying the theme ones', () => {
    expect(couleursDuChoix({ theme: 'ocean', moment: 'coral' })).toEqual({ primary: 'blue', todo: 'cyan', moment: 'coral' });
    expect(estChoixParDefaut({ theme: 'junix' })).toBe(true);
    expect(estChoixParDefaut({ theme: 'junix', primary: 'violet' })).toBe(true);
    expect(estChoixParDefaut({ theme: 'junix', primary: 'pink' })).toBe(false);
  });

  it('colours the buttons, the ticks and the families, not the urgent red nor the done green', () => {
    const forest = colorer(paletteClaire, couleursDuChoix({ theme: 'forest' }));
    expect(forest.principal.defaut).toBe(PASTILLES.green.light.defaut);
    expect(forest.tertiaire.defaut).toBe(PASTILLES.cyan.light.defaut);
    expect(forest.famille.moment).toBe(PASTILLES.amber.light.defaut);
    expect(forest.erreur).toEqual(paletteClaire.erreur);
    expect(forest.succes).toEqual(paletteClaire.succes);
    expect(forest.priorite).toEqual(paletteClaire.priorite);
  });

  it('tints the dark grays of the other themes, keeping every text readable', () => {
    for (const id of IDS_THEMES) {
      const dark = colorer(paletteSombre, couleursDuChoix({ theme: id }));
      for (const background of [dark.surface.base, dark.surface.conteneur, dark.surface.haut]) {
        for (const text of [dark.texte.principal, dark.texte.variante, dark.principal.defaut, dark.tertiaire.defaut, dark.famille.moment]) {
          expect([id, text, background, rapportContraste(text, background) >= 4.5]).toEqual([id, text, background, true]);
        }
      }
    }
    expect(colorer(paletteSombre, couleursDuChoix({ theme: 'ocean' })).surface.base).not.toBe(paletteSombre.surface.base);
    expect(melangerHex('#141414', '#3B82F6', 0.06)).toBe('#161B22');
  });

  it('keeps Pulse as before with Junix, and recolours only its violet and cyan otherwise', () => {
    for (const mood of Object.keys(MOOD_VISUALS) as (keyof typeof MOOD_VISUALS)[]) {
      expect(moodVisualOf(mood, CHOIX_COULEURS_DEFAUT)).toBe(MOOD_VISUALS[mood]);
    }
    const forest = moodVisualOf('calm', { theme: 'forest' });
    expect(forest.ring).toEqual([PASTILLES.green.halo.dark, PASTILLES.cyan.halo.dark]);
    // The colours of a mood stay: alert is orange and pink in every theme
    expect(moodVisualOf('alert', { theme: 'forest' }).ring).toEqual(MOOD_VISUALS.alert.ring);
  });

  it('reads a saved choice, and falls back to Junix on anything unknown', () => {
    expect(lireChoixCouleurs('{"theme":"dawn","primary":"blue"}')).toEqual({ theme: 'dawn', primary: 'blue' });
    expect(lireChoixCouleurs('{"theme":"dawn","primary":"gold"}')).toEqual({ theme: 'dawn' });
    expect(lireChoixCouleurs('{"theme":"nope"}')).toEqual(CHOIX_COULEURS_DEFAUT);
    expect(lireChoixCouleurs('not json')).toEqual(CHOIX_COULEURS_DEFAUT);
    expect(lireChoixCouleurs(null)).toEqual(CHOIX_COULEURS_DEFAUT);
  });
});

describe('more colours and themes (sheet 049)', () => {
  it('offers 14 colours and 9 themes, among them Rubis, Nuit and Orchidée', () => {
    expect(IDS_PASTILLES).toHaveLength(14);
    expect(IDS_THEMES).toHaveLength(9);
    expect(couleursDuChoix({ theme: 'ruby' })).toEqual({ primary: 'ruby', todo: 'navy', moment: 'amber' });
    expect(couleursDuChoix({ theme: 'night' }).primary).toBe('navy');
    expect(couleursDuChoix({ theme: 'orchid' }).primary).toBe('magenta');
    expect(lireChoixCouleurs('{"theme":"ruby","todo":"lavender"}')).toEqual({ theme: 'ruby', todo: 'lavender' });
  });

  it('keeps the ruby apart from the urgent red, which stays the same in the Rubis theme', () => {
    expect(PASTILLES.ruby.light.defaut).not.toBe(paletteClaire.erreur.defaut);
    const ruby = colorer(paletteClaire, couleursDuChoix({ theme: 'ruby' }));
    expect(ruby.principal.defaut).toBe(PASTILLES.ruby.light.defaut);
    expect(ruby.erreur).toEqual(paletteClaire.erreur);
    expect(ruby.priorite).toEqual(paletteClaire.priorite);
  });

  it('gives every colour its own tone', () => {
    const tones = IDS_PASTILLES.map(id => PASTILLES[id].light.defaut);
    expect(new Set(tones).size).toBe(IDS_PASTILLES.length);
  });
});
