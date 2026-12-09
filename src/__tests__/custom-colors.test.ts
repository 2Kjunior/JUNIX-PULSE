import {
  choixThemePerso,
  BIBLIOTHEQUE_VIDE,
  halosDuChoix,
  MAX_COULEURS_PERSO,
  nouvelIdThemePerso,
  normaliserHex,
  lireChoixCouleurs,
  lireBibliotheque,
  couleursDuChoix,
  pastillePour,
  pastilleDepuisHex,
  couleurDeCarte,
  PASTILLES,
  avecCouleurPerso,
  avecThemePerso,
  sansCouleurPerso,
  sansThemePerso,
  type ThemePerso,
  type CouleurHex,
} from '../constants/themes-couleurs';
import { colorer, paletteSombre, paletteClaire, neutreDe } from '../constants/palettes';
import { hexVersHsv, hsvVersHex, themesRapides, lisibiliteDe } from '../domain/rules/regles-choix-couleur';
import { rapportContraste } from '../utils/couleur';

// Pale, dark, grey, saturated and in-between colours, the hard cases first
const SAMPLES: CouleurHex[] = [
  '#FFFFFF', '#000000', '#FFFF00', '#00FFFF', '#FF0000', '#0000FF', '#808080', '#C2185B', '#00695C',
  '#FDE68A', '#1E1B4B', '#7FFFD4', '#FFC0CB', '#2E2E2E', '#F5F5DC', '#6B8E23', '#FF7F50', '#4B0082',
];

describe('the colours of the user (sheet 051)', () => {
  it('reads a code with or without #, in any case, and refuses anything else', () => {
    expect(normaliserHex('c2185b')).toBe('#C2185B');
    expect(normaliserHex(' #c2185b ')).toBe('#C2185B');
    expect(normaliserHex('#C2185')).toBeUndefined();
    expect(normaliserHex('#GGGGGG')).toBeUndefined();
    expect(normaliserHex(42)).toBeUndefined();
    expect(couleurDeCarte('#00695c')).toBe('#00695C');
    expect(couleurDeCarte('violet')).toBe('violet');
    expect(couleurDeCarte('gold')).toBeUndefined();
  });

  it('makes every colour readable (4.5:1) on every surface, like the 14 of Junix', () => {
    const neutral = neutreDe(paletteClaire);
    const lightBackgrounds = [paletteClaire.surface.base, paletteClaire.surface.conteneur, '#FFFFFF', neutral.surface.base];
    for (const hex of SAMPLES) {
      const swatch = pastilleDepuisHex(hex);
      for (const background of lightBackgrounds) {
        expect([hex, background, rapportContraste(swatch.light.defaut, background) >= 4.5]).toEqual([hex, background, true]);
      }
      // The dark grays tinted with this very colour, as the app paints them
      const dark = colorer(paletteSombre, { primary: hex, todo: hex, moment: hex });
      for (const background of [paletteSombre.surface.base, paletteSombre.surface.haut, dark.surface.base, dark.surface.conteneur, dark.surface.haut]) {
        expect([hex, background, rapportContraste(swatch.dark.defaut, background) >= 4.5]).toEqual([hex, background, true]);
      }
      for (const stop of swatch.light.degrade) {
        expect([hex, stop, rapportContraste('#FFFFFF', stop) >= 4.5]).toEqual([hex, stop, true]);
      }
      expect([hex, rapportContraste(swatch.light.texteSurConteneur, swatch.light.conteneur) >= 4.5]).toEqual([hex, true]);
      expect([hex, rapportContraste(swatch.dark.texteSurConteneur, swatch.dark.conteneur) >= 4.5]).toEqual([hex, true]);
      expect([hex, rapportContraste(swatch.dark.texteSur, swatch.dark.defaut) >= 4.5]).toEqual([hex, true]);
    }
  });

  it('keeps a colour already readable, and says what it changed', () => {
    expect(pastilleDepuisHex('#B3192E').light.defaut).toBe('#B3192E');
    expect(lisibiliteDe('#FFFF00')).toBe('darkened');
    expect(lisibiliteDe('#1E1B4B')).toBe('lightened');
    expect(lisibiliteDe('#808080')).toBe('both');
  });

  it('gives the 14 of Junix as written, and the others made once', () => {
    expect(pastillePour('ruby')).toBe(PASTILLES.ruby);
    expect(pastillePour('#C2185B')).toBe(pastillePour('#C2185B'));
  });

  it('goes from the square and the bar to the code, and back', () => {
    expect(hsvVersHex({ h: 0, s: 1, v: 1 })).toBe('#FF0000');
    expect(hsvVersHex({ h: 120, s: 1, v: 1 })).toBe('#00FF00');
    expect(hsvVersHex({ h: 0, s: 0, v: 0 })).toBe('#000000');
    for (const hex of SAMPLES) expect(hsvVersHex(hexVersHsv(hex))).toBe(hex);
  });

  it('keeps the list in order, without double, and within the limit', () => {
    let library = avecCouleurPerso(BIBLIOTHEQUE_VIDE, '#C2185B');
    library = avecCouleurPerso(library, '#00695C');
    library = avecCouleurPerso(library, '#C2185B');
    expect(library.colors).toEqual(['#C2185B', '#00695C']);
    expect(sansCouleurPerso(library, '#C2185B').colors).toEqual(['#00695C']);
    for (let index = 0; index < 30; index += 1) library = avecCouleurPerso(library, hsvVersHex({ h: index * 10, s: 0.8, v: 0.7 }));
    expect(library.colors).toHaveLength(MAX_COULEURS_PERSO);
  });

  it('lets a card keep a colour removed from the list', () => {
    expect(couleurDeCarte('#C2185B')).toBe('#C2185B');
  });
});

describe('the themes of the user (sheet 052)', () => {
  const theme: ThemePerso = { id: 'mine:abc', name: 'Framboise', primary: '#C2185B', todo: '#00695C', moment: 'amber' };

  it('applies a theme by its three colours, which stay even if it is removed', () => {
    const choice = choixThemePerso(theme);
    expect(couleursDuChoix(choice)).toEqual({ primary: '#C2185B', todo: '#00695C', moment: 'amber' });
    expect(lireChoixCouleurs(JSON.stringify(choice))).toEqual(choice);
    expect(halosDuChoix(choice)).toHaveLength(4);
  });

  it('adds, replaces and removes a theme', () => {
    let library = avecThemePerso(BIBLIOTHEQUE_VIDE, theme);
    library = avecThemePerso(library, { ...theme, name: 'Mûre' });
    expect(library.themes).toEqual([{ ...theme, name: 'Mûre' }]);
    expect(sansThemePerso(library, 'mine:abc').themes).toEqual([]);
    expect(nouvelIdThemePerso(0, 0.5)).toMatch(/^mine:[0-9a-z]+$/);
  });

  it('reads the saved library, dropping only what is damaged', () => {
    const raw = JSON.stringify({
      colors: ['#c2185b', 'nope', '#C2185B', '#00695C'],
      themes: [theme, { id: 'mine:x', name: '', primary: 'violet', todo: 'cyan', moment: 'amber' }, { id: 'bad', name: 'A' }],
    });
    expect(lireBibliotheque(raw)).toEqual({ colors: ['#C2185B', '#00695C'], themes: [theme] });
    expect(lireBibliotheque('not json')).toEqual(BIBLIOTHEQUE_VIDE);
    expect(lireBibliotheque(null)).toEqual(BIBLIOTHEQUE_VIDE);
  });

  it('shows 3 themes on the page, the one in use first, and counts the others', () => {
    expect(themesRapides({ theme: 'junix' }, BIBLIOTHEQUE_VIDE)).toEqual({
      montres: [{ sorte: 'junix', id: 'junix' }, { sorte: 'junix', id: 'ruby' }, { sorte: 'junix', id: 'ocean' }],
      enPlus: 6,
    });
    expect(themesRapides({ theme: 'night' }, BIBLIOTHEQUE_VIDE).montres[0]).toEqual({ sorte: 'junix', id: 'night' });
    const library = avecThemePerso(BIBLIOTHEQUE_VIDE, theme);
    const mine = themesRapides(choixThemePerso(theme), library);
    expect(mine.montres[0]).toEqual({ sorte: 'mine', theme });
    expect(mine.enPlus).toBe(7);
  });
});
