/**
 * The colour picker and the short list of themes (sheets 050 to 052). Pure: tested alone.
 *
 * - The picker works in HSV, like the ones of code editors: a hue (the bar, 0 to 359), and in the
 *   square a saturation (left to right) and a value (bottom to top). The code '#RRGGBB' follows.
 * - `readabilityOf` says what Junix did to a colour of the user to keep the texts readable.
 * - `quickThemes` chooses the 3 themes shown on the settings page; the others open with « + ».
 */

import {
  COLOR_THEME_IDS,
  swatchFromHex,
  type ColorChoice,
  type ColorLibrary,
  type ColorThemeId,
  type CustomTheme,
  type HexColor,
} from '../../constants/color-themes';

export interface Hsv {
  /** 0 to 359. */
  readonly h: number;
  /** 0 to 1. */
  readonly s: number;
  /** 0 to 1. */
  readonly v: number;
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function hsvToHex({ h, s, v }: Hsv): HexColor {
  const hue = ((h % 360) + 360) % 360;
  const sat = clamp(s, 0, 1);
  const val = clamp(v, 0, 1);
  const channel = (n: number) => {
    const k = (n + hue / 60) % 6;
    return val - val * sat * Math.max(0, Math.min(k, 4 - k, 1));
  };
  const toHex = (x: number) => Math.round(x * 255).toString(16).padStart(2, '0');
  return `#${toHex(channel(5))}${toHex(channel(3))}${toHex(channel(1))}`.toUpperCase() as HexColor;
}

export function hexToHsv(hex: HexColor): Hsv {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  let h = 0;
  if (delta) {
    if (max === r) h = ((g - b) / delta) % 6;
    else if (max === g) h = (b - r) / delta + 2;
    else h = (r - g) / delta + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return { h: h % 360, s: max ? delta / max : 0, v: max };
}

/** The pure colour of a hue, for the background of the square. */
export function hueColor(h: number): HexColor {
  return hsvToHex({ h, s: 1, v: 1 });
}

export type Readability = 'keptAsIs' | 'darkened' | 'lightened' | 'both';

/** What Junix changes to keep the texts of this colour readable, in light and in dark. */
export function readabilityOf(hex: HexColor): Readability {
  const swatch = swatchFromHex(hex);
  const darkened = swatch.light.default !== hex;
  const lightened = swatch.dark.default !== hex;
  if (darkened && lightened) return 'both';
  if (darkened) return 'darkened';
  if (lightened) return 'lightened';
  return 'keptAsIs';
}

export type QuickTheme = { kind: 'junix'; id: ColorThemeId } | { kind: 'mine'; theme: CustomTheme };

/** How many themes the settings page shows before « + ». */
export const QUICK_THEME_COUNT = 3;
/** The themes shown first when the current one is not among them. */
const QUICK_ORDER: readonly ColorThemeId[] = ['junix', 'ruby', 'ocean', 'forest'];

/**
 * The 3 themes of the settings page: the current one first (a theme of Junix or of the user),
 * then Junix, Rubis, Océan…; and how many more « + » opens.
 */
export function quickThemes(choice: ColorChoice, library: ColorLibrary): { shown: QuickTheme[]; more: number } {
  const shown: QuickTheme[] = [];
  const mine = library.themes.find(theme => theme.id === choice.theme);
  if (mine) shown.push({ kind: 'mine', theme: mine });
  else if (COLOR_THEME_IDS.includes(choice.theme as ColorThemeId)) shown.push({ kind: 'junix', id: choice.theme as ColorThemeId });
  for (const id of QUICK_ORDER) {
    if (shown.length >= QUICK_THEME_COUNT) break;
    if (!shown.some(item => item.kind === 'junix' && item.id === id)) shown.push({ kind: 'junix', id });
  }
  const total = COLOR_THEME_IDS.length + library.themes.length;
  return { shown, more: total - shown.length };
}
