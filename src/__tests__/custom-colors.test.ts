import {
  customThemeChoice,
  EMPTY_COLOR_LIBRARY,
  haloColorsOf,
  MAX_CUSTOM_COLORS,
  newCustomThemeId,
  normalizeHex,
  parseColorChoice,
  parseColorLibrary,
  resolveThemeColors,
  swatchFor,
  swatchFromHex,
  swatchOf,
  SWATCHES,
  withCustomColor,
  withCustomTheme,
  withoutCustomColor,
  withoutCustomTheme,
  type CustomTheme,
  type HexColor,
} from '../constants/color-themes';
import { colorize, darkPalette, lightPalette, neutralOf } from '../constants/palettes';
import { hexToHsv, hsvToHex, quickThemes, readabilityOf } from '../domain/rules/color-picker-rules';
import { rapportContraste } from '../utils/couleur';

// Pale, dark, grey, saturated and in-between colours, the hard cases first
const SAMPLES: HexColor[] = [
  '#FFFFFF', '#000000', '#FFFF00', '#00FFFF', '#FF0000', '#0000FF', '#808080', '#C2185B', '#00695C',
  '#FDE68A', '#1E1B4B', '#7FFFD4', '#FFC0CB', '#2E2E2E', '#F5F5DC', '#6B8E23', '#FF7F50', '#4B0082',
];

describe('the colours of the user (sheet 051)', () => {
  it('reads a code with or without #, in any case, and refuses anything else', () => {
    expect(normalizeHex('c2185b')).toBe('#C2185B');
    expect(normalizeHex(' #c2185b ')).toBe('#C2185B');
    expect(normalizeHex('#C2185')).toBeUndefined();
    expect(normalizeHex('#GGGGGG')).toBeUndefined();
    expect(normalizeHex(42)).toBeUndefined();
    expect(swatchOf('#00695c')).toBe('#00695C');
    expect(swatchOf('violet')).toBe('violet');
    expect(swatchOf('gold')).toBeUndefined();
  });

  it('makes every colour readable (4.5:1) on every surface, like the 14 of Junix', () => {
    const neutral = neutralOf(lightPalette);
    const lightBackgrounds = [lightPalette.surface.base, lightPalette.surface.container, '#FFFFFF', neutral.surface.base];
    for (const hex of SAMPLES) {
      const swatch = swatchFromHex(hex);
      for (const background of lightBackgrounds) {
        expect([hex, background, rapportContraste(swatch.light.default, background) >= 4.5]).toEqual([hex, background, true]);
      }
      // The dark grays tinted with this very colour, as the app paints them
      const dark = colorize(darkPalette, { primary: hex, todo: hex, moment: hex });
      for (const background of [darkPalette.surface.base, darkPalette.surface.high, dark.surface.base, dark.surface.container, dark.surface.high]) {
        expect([hex, background, rapportContraste(swatch.dark.default, background) >= 4.5]).toEqual([hex, background, true]);
      }
      for (const stop of swatch.light.gradient) {
        expect([hex, stop, rapportContraste('#FFFFFF', stop) >= 4.5]).toEqual([hex, stop, true]);
      }
      expect([hex, rapportContraste(swatch.light.onContainer, swatch.light.container) >= 4.5]).toEqual([hex, true]);
      expect([hex, rapportContraste(swatch.dark.onContainer, swatch.dark.container) >= 4.5]).toEqual([hex, true]);
      expect([hex, rapportContraste(swatch.dark.on, swatch.dark.default) >= 4.5]).toEqual([hex, true]);
    }
  });

  it('keeps a colour already readable, and says what it changed', () => {
    expect(swatchFromHex('#B3192E').light.default).toBe('#B3192E');
    expect(readabilityOf('#FFFF00')).toBe('darkened');
    expect(readabilityOf('#1E1B4B')).toBe('lightened');
    expect(readabilityOf('#808080')).toBe('both');
  });

  it('gives the 14 of Junix as written, and the others made once', () => {
    expect(swatchFor('ruby')).toBe(SWATCHES.ruby);
    expect(swatchFor('#C2185B')).toBe(swatchFor('#C2185B'));
  });

  it('goes from the square and the bar to the code, and back', () => {
    expect(hsvToHex({ h: 0, s: 1, v: 1 })).toBe('#FF0000');
    expect(hsvToHex({ h: 120, s: 1, v: 1 })).toBe('#00FF00');
    expect(hsvToHex({ h: 0, s: 0, v: 0 })).toBe('#000000');
    for (const hex of SAMPLES) expect(hsvToHex(hexToHsv(hex))).toBe(hex);
  });

  it('keeps the list in order, without double, and within the limit', () => {
    let library = withCustomColor(EMPTY_COLOR_LIBRARY, '#C2185B');
    library = withCustomColor(library, '#00695C');
    library = withCustomColor(library, '#C2185B');
    expect(library.colors).toEqual(['#C2185B', '#00695C']);
    expect(withoutCustomColor(library, '#C2185B').colors).toEqual(['#00695C']);
    for (let index = 0; index < 30; index += 1) library = withCustomColor(library, hsvToHex({ h: index * 10, s: 0.8, v: 0.7 }));
    expect(library.colors).toHaveLength(MAX_CUSTOM_COLORS);
  });

  it('lets a card keep a colour removed from the list', () => {
    expect(swatchOf('#C2185B')).toBe('#C2185B');
  });
});

describe('the themes of the user (sheet 052)', () => {
  const theme: CustomTheme = { id: 'mine:abc', name: 'Framboise', primary: '#C2185B', todo: '#00695C', moment: 'amber' };

  it('applies a theme by its three colours, which stay even if it is removed', () => {
    const choice = customThemeChoice(theme);
    expect(resolveThemeColors(choice)).toEqual({ primary: '#C2185B', todo: '#00695C', moment: 'amber' });
    expect(parseColorChoice(JSON.stringify(choice))).toEqual(choice);
    expect(haloColorsOf(choice)).toHaveLength(4);
  });

  it('adds, replaces and removes a theme', () => {
    let library = withCustomTheme(EMPTY_COLOR_LIBRARY, theme);
    library = withCustomTheme(library, { ...theme, name: 'Mûre' });
    expect(library.themes).toEqual([{ ...theme, name: 'Mûre' }]);
    expect(withoutCustomTheme(library, 'mine:abc').themes).toEqual([]);
    expect(newCustomThemeId(0, 0.5)).toMatch(/^mine:[0-9a-z]+$/);
  });

  it('reads the saved library, dropping only what is damaged', () => {
    const raw = JSON.stringify({
      colors: ['#c2185b', 'nope', '#C2185B', '#00695C'],
      themes: [theme, { id: 'mine:x', name: '', primary: 'violet', todo: 'cyan', moment: 'amber' }, { id: 'bad', name: 'A' }],
    });
    expect(parseColorLibrary(raw)).toEqual({ colors: ['#C2185B', '#00695C'], themes: [theme] });
    expect(parseColorLibrary('not json')).toEqual(EMPTY_COLOR_LIBRARY);
    expect(parseColorLibrary(null)).toEqual(EMPTY_COLOR_LIBRARY);
  });

  it('shows 3 themes on the page, the one in use first, and counts the others', () => {
    expect(quickThemes({ theme: 'junix' }, EMPTY_COLOR_LIBRARY)).toEqual({
      shown: [{ kind: 'junix', id: 'junix' }, { kind: 'junix', id: 'ruby' }, { kind: 'junix', id: 'ocean' }],
      more: 6,
    });
    expect(quickThemes({ theme: 'night' }, EMPTY_COLOR_LIBRARY).shown[0]).toEqual({ kind: 'junix', id: 'night' });
    const library = withCustomTheme(EMPTY_COLOR_LIBRARY, theme);
    const mine = quickThemes(customThemeChoice(theme), library);
    expect(mine.shown[0]).toEqual({ kind: 'mine', theme });
    expect(mine.more).toBe(7);
  });
});
