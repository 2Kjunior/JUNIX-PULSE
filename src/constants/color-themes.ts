/**
 * The colour themes (study 001, 16.11; sheet 042).
 *
 * A theme picks three of the 14 colours below: the main colour (buttons, links, ticks, the active
 * tab, the first halo), the colour of « À faire » and the colour of « Moment ». The user can then
 * change any of the three alone. « Junix » gives back exactly the colours the app had before.
 *
 * Each colour has a light version (dark enough for 4.5:1 on the cream, the white and the gray-blue)
 * and a dark version (light enough for 4.5:1 on the dark surfaces): a test checks both.
 * The red of « urgent » and the green of « done » are not here: their colour is their meaning
 * (the ruby of sheet 049 is a deeper crimson than the urgent red, which stays in the priorities).
 * Sheet 049 adds 6 colours: ruby, navy, olive and bronze (deeper, sober tones), magenta and
 * lavender (softer, brighter ones), and 3 themes: Rubis, Nuit and Orchidée.
 * Sheets 051 and 052 add the user's own colours (any code, made readable by swatchFromHex) and
 * their own themes (a name and three colours), kept in a ColorLibrary apart from the choice.
 */

import type { MessageKey } from '@/i18n';
import { rapportContraste, melangerHex } from '../utils/couleur';

export const SWATCH_IDS = [
  'violet', 'blue', 'cyan', 'green', 'amber', 'coral', 'pink', 'slate',
  'ruby', 'navy', 'olive', 'bronze', 'magenta', 'lavender',
] as const;
export type SwatchId = (typeof SWATCH_IDS)[number];

export interface SwatchTone {
  /** The colour itself: texts, icons, borders, ticks. */
  readonly default: string;
  /** A pale (light) or deep (dark) fill behind its own text. */
  readonly container: string;
  /** The text on a filled button of this colour. */
  readonly on: string;
  /** The text on `container`. */
  readonly onContainer: string;
  /** Filled buttons: white text at 4.5:1 on both stops. */
  readonly gradient: readonly [string, string];
}

export interface Swatch {
  readonly id: SwatchId;
  readonly labelKey: MessageKey;
  readonly light: SwatchTone;
  readonly dark: SwatchTone;
  /** The halo of this colour behind the pages. */
  readonly halo: { readonly light: string; readonly dark: string };
  /** A softer halo, for the fourth one. */
  readonly softHalo: { readonly light: string; readonly dark: string };
  /** The glass buttons, when they differ from the dark gradient at 0.90 and 0.84 (violet: as before). */
  readonly glassPrimary?: readonly [string, string];
  /** The border of the glass controls in light, when it differs from onContainer at 0.16. */
  readonly controlBorder?: string;
}

export const SWATCHES: Readonly<Record<SwatchId, Swatch>> = {
  violet: {
    id: 'violet',
    labelKey: 'colors.violet',
    light: { default: '#6B46C1', container: '#E9DDFF', on: '#FFFFFF', onContainer: '#4A3780', gradient: ['#6B46C1', '#553C9A'] },
    dark: { default: '#D0BCFF', container: '#4A3780', on: '#381E72', onContainer: '#E9DDFF', gradient: ['#7C3AED', '#6D28D9'] },
    halo: { light: '#A78BFA', dark: '#8B3DF0' },
    softHalo: { light: '#C4B5FD', dark: '#6D28D9' },
    glassPrimary: ['rgba(124, 58, 237, 0.90)', 'rgba(79, 70, 229, 0.84)'],
    controlBorder: 'rgba(76, 52, 120, 0.16)',
  },
  blue: {
    id: 'blue',
    labelKey: 'colors.blue',
    light: { default: '#1D4ED8', container: '#DBE4FF', on: '#FFFFFF', onContainer: '#1E3A8A', gradient: ['#1D4ED8', '#1E40AF'] },
    dark: { default: '#A5BFFF', container: '#1E3A8A', on: '#0B2265', onContainer: '#DBE4FF', gradient: ['#2563EB', '#1D4ED8'] },
    halo: { light: '#93C5FD', dark: '#3B82F6' },
    softHalo: { light: '#BFDBFE', dark: '#1D4ED8' },
  },
  cyan: {
    id: 'cyan',
    labelKey: 'colors.cyan',
    light: { default: '#0E7490', container: '#C3E7FF', on: '#FFFFFF', onContainer: '#004C6D', gradient: ['#0E7490', '#155E75'] },
    dark: { default: '#7BD0FF', container: '#004C6D', on: '#003549', onContainer: '#C3E7FF', gradient: ['#0E7490', '#155E75'] },
    halo: { light: '#67E8F9', dark: '#0AE8F0' },
    softHalo: { light: '#A5F3FC', dark: '#0E7490' },
  },
  green: {
    id: 'green',
    labelKey: 'colors.green',
    light: { default: '#047857', container: '#C8F2DE', on: '#FFFFFF', onContainer: '#064E3B', gradient: ['#047857', '#065F46'] },
    dark: { default: '#6EE7B7', container: '#064E3B', on: '#022C22', onContainer: '#C8F2DE', gradient: ['#047857', '#065F46'] },
    halo: { light: '#6EE7B7', dark: '#10B981' },
    softHalo: { light: '#A7F3D0', dark: '#047857' },
  },
  amber: {
    id: 'amber',
    labelKey: 'colors.amber',
    light: { default: '#A8500A', container: '#FDE7C7', on: '#FFFFFF', onContainer: '#78350F', gradient: ['#B45309', '#92400E'] },
    dark: { default: '#F5B942', container: '#78350F', on: '#451A03', onContainer: '#FDE7C7', gradient: ['#B45309', '#92400E'] },
    halo: { light: '#FCD34D', dark: '#F59E0B' },
    softHalo: { light: '#FDE68A', dark: '#B45309' },
  },
  coral: {
    id: 'coral',
    labelKey: 'colors.coral',
    light: { default: '#B23C0A', container: '#FFDBCB', on: '#FFFFFF', onContainer: '#7C2D12', gradient: ['#C2410C', '#9A3412'] },
    dark: { default: '#FDBA9A', container: '#7C2D12', on: '#4A1A07', onContainer: '#FFDBCB', gradient: ['#C2410C', '#9A3412'] },
    halo: { light: '#FDBA74', dark: '#F97316' },
    softHalo: { light: '#FED7AA', dark: '#C2410C' },
  },
  pink: {
    id: 'pink',
    labelKey: 'colors.pink',
    light: { default: '#BE185D', container: '#FFD9E6', on: '#FFFFFF', onContainer: '#831843', gradient: ['#BE185D', '#9D174D'] },
    dark: { default: '#F9A8D4', container: '#831843', on: '#500724', onContainer: '#FFD9E6', gradient: ['#BE185D', '#9D174D'] },
    halo: { light: '#F9A8D4', dark: '#EC4899' },
    softHalo: { light: '#FBCFE8', dark: '#BE185D' },
  },
  slate: {
    id: 'slate',
    labelKey: 'colors.slate',
    light: { default: '#475569', container: '#E2E8F0', on: '#FFFFFF', onContainer: '#1E293B', gradient: ['#475569', '#334155'] },
    dark: { default: '#CBD5E1', container: '#334155', on: '#0F172A', onContainer: '#E2E8F0', gradient: ['#475569', '#334155'] },
    halo: { light: '#CBD5E1', dark: '#64748B' },
    softHalo: { light: '#E2E8F0', dark: '#475569' },
  },
  ruby: {
    id: 'ruby',
    labelKey: 'colors.ruby',
    light: { default: '#B3192E', container: '#FFDADB', on: '#FFFFFF', onContainer: '#7A0F1E', gradient: ['#B3192E', '#8F1424'] },
    dark: { default: '#FF8A8A', container: '#7A0F1E', on: '#4C0812', onContainer: '#FFDADB', gradient: ['#B3192E', '#8F1424'] },
    halo: { light: '#FCA5A5', dark: '#EF4444' },
    softHalo: { light: '#FECDD3', dark: '#9F1239' },
  },
  navy: {
    id: 'navy',
    labelKey: 'colors.navy',
    light: { default: '#1E3A6E', container: '#D8E2F7', on: '#FFFFFF', onContainer: '#14284D', gradient: ['#1E3A6E', '#172E58'] },
    dark: { default: '#A9C1F0', container: '#1E3460', on: '#0B1A36', onContainer: '#D8E2F7', gradient: ['#2B4C8C', '#1E3A6E'] },
    halo: { light: '#A5B4FC', dark: '#3B5BA9' },
    softHalo: { light: '#C7D2FE', dark: '#1E3A8A' },
  },
  olive: {
    id: 'olive',
    labelKey: 'colors.olive',
    light: { default: '#4D6310', container: '#E3EDC2', on: '#FFFFFF', onContainer: '#334208', gradient: ['#4D6310', '#3C4D0C'] },
    dark: { default: '#C2D67A', container: '#3A4A0B', on: '#212B05', onContainer: '#E3EDC2', gradient: ['#56701A', '#4D6310'] },
    halo: { light: '#D9F99D', dark: '#84A21E' },
    softHalo: { light: '#ECFCCB', dark: '#4D6310' },
  },
  bronze: {
    id: 'bronze',
    labelKey: 'colors.bronze',
    light: { default: '#86531F', container: '#F5E0C8', on: '#FFFFFF', onContainer: '#5A3713', gradient: ['#86531F', '#6B4218'] },
    dark: { default: '#E7B98A', container: '#5A3713', on: '#3A230B', onContainer: '#F5E0C8', gradient: ['#8E5A24', '#74481C'] },
    halo: { light: '#F3C99B', dark: '#B07335' },
    softHalo: { light: '#F8DFC4', dark: '#86531F' },
  },
  magenta: {
    id: 'magenta',
    labelKey: 'colors.magenta',
    light: { default: '#A3177F', container: '#FAD8EF', on: '#FFFFFF', onContainer: '#6E0F56', gradient: ['#A3177F', '#851367'] },
    dark: { default: '#F5A6DE', container: '#6E0F56', on: '#45083A', onContainer: '#FAD8EF', gradient: ['#A3177F', '#851367'] },
    halo: { light: '#F0ABFC', dark: '#D946EF' },
    softHalo: { light: '#F5D0FE', dark: '#A21CAF' },
  },
  lavender: {
    id: 'lavender',
    labelKey: 'colors.lavender',
    light: { default: '#5B4FC4', container: '#E2DEFF', on: '#FFFFFF', onContainer: '#3B3290', gradient: ['#5B4FC4', '#4A40A8'] },
    dark: { default: '#BDB5FF', container: '#3B3290', on: '#231C66', onContainer: '#E2DEFF', gradient: ['#5B4FC4', '#4A40A8'] },
    halo: { light: '#C4B5FD', dark: '#818CF8' },
    softHalo: { light: '#DDD6FE', dark: '#6366F1' },
  },
};


export const COLOR_THEME_IDS = ['junix', 'ocean', 'forest', 'dawn', 'rose', 'slate', 'ruby', 'night', 'orchid'] as const;
export type ColorThemeId = (typeof COLOR_THEME_IDS)[number];

// ─── The user's own colours (sheet 051) ─────────────────────────────────────

/** A colour typed or picked by the user, saved as its code: '#C2185B'. */
export type HexColor = `#${string}`;
/** One of the 14 colours of Junix, or one of the user's own. */
export type ColorId = SwatchId | HexColor;

/** A colour as the screens use it: its tones and halos; a label key only for the 14 of Junix. */
export type ColorSwatch = Omit<Swatch, 'id' | 'labelKey'> & { readonly id: ColorId; readonly labelKey?: MessageKey };

/** A code of 6 hexadecimal digits, with or without '#', in capitals; anything else: undefined. */
export function normalizeHex(value: unknown): HexColor | undefined {
  if (typeof value !== 'string') return undefined;
  const code = value.trim().replace(/^#/, '');
  return /^[0-9a-fA-F]{6}$/.test(code) ? (`#${code.toUpperCase()}` as HexColor) : undefined;
}

const isSwatch = (value: unknown): value is SwatchId => SWATCH_IDS.includes(value as SwatchId);
const isTheme = (value: unknown): value is ColorThemeId => COLOR_THEME_IDS.includes(value as ColorThemeId);

/** A saved colour: one of the 14, or a code; anything else: undefined. */
export function colorIdOf(value: unknown): ColorId | undefined {
  return isSwatch(value) ? value : normalizeHex(value);
}

/** The light surfaces a text may sit on: cream, its cards and lines, white, the gray-blue of Neutre. */
const LIGHT_BACKGROUNDS = ['#FBF7F2', '#F2EDE8', '#EDE8E3', '#E7E2DD', '#FFFFFF', '#EEF1F5'];
/** The dark grays, before the theme's light tint. */
const DARK_GRAYS = ['#141414', '#212121', '#2B2B2B', '#141317', '#211F23', '#2B292D'];
/** A little above 4.5:1, so that the tint of the dark grays never brings a text under it. */
const READABLE = 4.6;

/** Moves a colour towards black or white, step by step, until it reads on every background. */
function readableOn(color: string, backgrounds: readonly string[], towards: '#000000' | '#FFFFFF'): string {
  for (let step = 0; step <= 50; step += 1) {
    const candidate = melangerHex(color, towards, step / 50);
    if (backgrounds.every(background => rapportContraste(candidate, background) >= READABLE)) return candidate;
  }
  return towards;
}

/**
 * The tones of a colour of the user (sheet 051), made like the 14 of Junix: a light version dark
 * enough for 4.5:1 on every light surface, a dark version light enough on every dark one, filled
 * buttons with a white text, pale and deep fills with a readable text, and the halos.
 * A colour already readable is kept as is; a too pale or too dark one is moved just enough.
 */
export function swatchFromHex(hex: HexColor): ColorSwatch {
  const lightDefault = readableOn(hex, LIGHT_BACKGROUNDS, '#000000');
  const haloDark = melangerHex(hex, '#000000', 0.1);
  const tintedGrays = DARK_GRAYS.flatMap(gray => [gray, melangerHex(gray, haloDark, 0.06)]);
  const darkDefault = readableOn(hex, tintedGrays, '#FFFFFF');
  const lightContainer = melangerHex(hex, '#FFFFFF', 0.85);
  const darkContainer = melangerHex(hex, '#000000', 0.6);
  const button = readableOn(hex, ['#FFFFFF'], '#000000');
  const buttonEnd = melangerHex(button, '#000000', 0.15);
  return {
    id: hex,
    light: {
      default: lightDefault,
      container: lightContainer,
      on: '#FFFFFF',
      onContainer: readableOn(melangerHex(hex, '#000000', 0.5), [lightContainer], '#000000'),
      gradient: [button, buttonEnd],
    },
    dark: {
      default: darkDefault,
      container: darkContainer,
      on: readableOn(melangerHex(hex, '#000000', 0.7), [darkDefault], '#000000'),
      onContainer: readableOn(melangerHex(hex, '#FFFFFF', 0.8), [darkContainer], '#FFFFFF'),
      gradient: [button, buttonEnd],
    },
    halo: { light: melangerHex(hex, '#FFFFFF', 0.45), dark: haloDark },
    softHalo: { light: melangerHex(hex, '#FFFFFF', 0.7), dark: melangerHex(hex, '#000000', 0.3) },
  };
}

const madeSwatches = new Map<HexColor, ColorSwatch>();

/** The tones of any colour: one of the 14 as written above, or one of the user's, made once. */
export function swatchFor(id: ColorId): ColorSwatch {
  if (isSwatch(id)) return SWATCHES[id];
  const hex = normalizeHex(id) ?? '#6B46C1';
  let made = madeSwatches.get(hex);
  if (!made) {
    made = swatchFromHex(hex);
    madeSwatches.set(hex, made);
  }
  return made;
}

/** The name of a colour: its word for the 14 of Junix, its code for the user's own. */
export function colorLabel(id: ColorId, t: (key: MessageKey) => string): string {
  return isSwatch(id) ? t(SWATCHES[id].labelKey) : id;
}

/** The three colours a theme decides. */
export interface ThemeColors {
  readonly primary: ColorId;
  readonly todo: ColorId;
  readonly moment: ColorId;
}

export interface ColorTheme extends ThemeColors {
  readonly id: ColorThemeId;
  readonly labelKey: MessageKey;
  /** The third halo, between the two others. */
  readonly blendHalo: { readonly light: string; readonly dark: string };
}

export const COLOR_THEMES: Readonly<Record<ColorThemeId, ColorTheme>> = {
  junix: { id: 'junix', labelKey: 'colorTheme.junix', primary: 'violet', todo: 'cyan', moment: 'amber', blendHalo: { light: '#93A8FB', dark: '#5E7BF2' } },
  ocean: { id: 'ocean', labelKey: 'colorTheme.ocean', primary: 'blue', todo: 'cyan', moment: 'green', blendHalo: { light: '#7DD3FC', dark: '#0EA5E9' } },
  forest: { id: 'forest', labelKey: 'colorTheme.forest', primary: 'green', todo: 'cyan', moment: 'amber', blendHalo: { light: '#BEF264', dark: '#65A30D' } },
  dawn: { id: 'dawn', labelKey: 'colorTheme.dawn', primary: 'coral', todo: 'pink', moment: 'amber', blendHalo: { light: '#FDA4AF', dark: '#F43F5E' } },
  rose: { id: 'rose', labelKey: 'colorTheme.rose', primary: 'pink', todo: 'violet', moment: 'coral', blendHalo: { light: '#F0ABFC', dark: '#C026D3' } },
  slate: { id: 'slate', labelKey: 'colorTheme.slate', primary: 'slate', todo: 'cyan', moment: 'violet', blendHalo: { light: '#BAE6FD', dark: '#38BDF8' } },
  ruby: { id: 'ruby', labelKey: 'colorTheme.ruby', primary: 'ruby', todo: 'navy', moment: 'amber', blendHalo: { light: '#F9A8D4', dark: '#BE185D' } },
  night: { id: 'night', labelKey: 'colorTheme.night', primary: 'navy', todo: 'cyan', moment: 'bronze', blendHalo: { light: '#A5B4FC', dark: '#4F46E5' } },
  orchid: { id: 'orchid', labelKey: 'colorTheme.orchid', primary: 'magenta', todo: 'lavender', moment: 'cyan', blendHalo: { light: '#F5D0FE', dark: '#C026D3' } },
};

/** The groups of the 14 colours in « Personnaliser » (sheet 050). */
export const SWATCH_GROUPS: readonly { readonly labelKey: MessageKey; readonly ids: readonly SwatchId[] }[] = [
  { labelKey: 'colors.groupClassic', ids: ['violet', 'blue', 'cyan', 'green', 'amber', 'coral', 'pink', 'slate'] },
  { labelKey: 'colors.groupDeep', ids: ['ruby', 'navy', 'olive', 'bronze'] },
  { labelKey: 'colors.groupSoft', ids: ['magenta', 'lavender'] },
];

// ─── The user's own themes (sheet 052) ──────────────────────────────────────

/** A theme made by the user: a name and three colours. Its id starts with 'mine:'. */
export interface CustomTheme extends ThemeColors {
  readonly id: `mine:${string}`;
  readonly name: string;
}

/** The user's own colours and themes, kept apart from the choice: « Revenir aux couleurs de Junix » keeps them. */
export interface ColorLibrary {
  readonly colors: readonly HexColor[];
  readonly themes: readonly CustomTheme[];
}

export const EMPTY_COLOR_LIBRARY: ColorLibrary = { colors: [], themes: [] };
/** Enough to choose from, few enough to stay on two lines. */
export const MAX_CUSTOM_COLORS = 16;
export const MAX_CUSTOM_THEMES = 12;
export const MAX_THEME_NAME = 24;

const isCustomThemeId = (value: unknown): value is `mine:${string}` =>
  typeof value === 'string' && /^mine:[\w-]{1,40}$/.test(value);

/** Reads the saved library; a damaged entry is dropped, the others are kept. */
export function parseColorLibrary(raw: string | null | undefined): ColorLibrary {
  if (!raw) return EMPTY_COLOR_LIBRARY;
  try {
    const value = JSON.parse(raw) as { colors?: unknown; themes?: unknown };
    const colors = (Array.isArray(value?.colors) ? value.colors : [])
      .map(normalizeHex)
      .filter((hex): hex is HexColor => !!hex)
      .filter((hex, index, all) => all.indexOf(hex) === index)
      .slice(0, MAX_CUSTOM_COLORS);
    const themes: CustomTheme[] = [];
    for (const item of Array.isArray(value?.themes) ? value.themes : []) {
      const entry = item as Record<string, unknown>;
      const primary = colorIdOf(entry?.primary);
      const todo = colorIdOf(entry?.todo);
      const moment = colorIdOf(entry?.moment);
      const name = typeof entry?.name === 'string' ? entry.name.trim().slice(0, MAX_THEME_NAME) : '';
      if (!isCustomThemeId(entry?.id) || !primary || !todo || !moment || !name) continue;
      if (themes.some(theme => theme.id === entry.id)) continue;
      themes.push({ id: entry.id, name, primary, todo, moment });
    }
    return { colors, themes: themes.slice(0, MAX_CUSTOM_THEMES) };
  } catch {
    return EMPTY_COLOR_LIBRARY;
  }
}

/** Adds a colour first in the list, once; past the limit, the oldest goes. */
export function withCustomColor(library: ColorLibrary, hex: HexColor): ColorLibrary {
  const colors = [hex, ...library.colors.filter(color => color !== hex)].slice(0, MAX_CUSTOM_COLORS);
  return { ...library, colors };
}

/** Removes a colour from the list. A card or a theme that uses it keeps it: nothing is lost. */
export function withoutCustomColor(library: ColorLibrary, hex: HexColor): ColorLibrary {
  return { ...library, colors: library.colors.filter(color => color !== hex) };
}

/** Adds a theme, or replaces the one with the same id. */
export function withCustomTheme(library: ColorLibrary, theme: CustomTheme): ColorLibrary {
  const exists = library.themes.some(item => item.id === theme.id);
  const themes = exists
    ? library.themes.map(item => (item.id === theme.id ? theme : item))
    : [...library.themes, theme].slice(-MAX_CUSTOM_THEMES);
  return { ...library, themes };
}

export function withoutCustomTheme(library: ColorLibrary, id: string): ColorLibrary {
  return { ...library, themes: library.themes.filter(theme => theme.id !== id) };
}

/** A new id for a theme, from the time and a random part. */
export function newCustomThemeId(now = Date.now(), random = Math.random()): `mine:${string}` {
  return `mine:${now.toString(36)}${Math.floor(random * 1e6).toString(36)}`;
}

// ─── The choice ─────────────────────────────────────────────────────────────

/**
 * What the user chose: a theme of Junix or one of theirs ('mine:…'), and maybe a colour changed
 * by hand. A theme of the user carries its three colours, so the choice is enough to paint the app
 * even if that theme is later removed. Saved as is.
 */
export interface ColorChoice {
  readonly theme: ColorThemeId | `mine:${string}`;
  readonly primary?: ColorId;
  readonly todo?: ColorId;
  readonly moment?: ColorId;
}

/** The colours of Junix, the default. */
export const DEFAULT_COLOR_CHOICE: ColorChoice = { theme: 'junix' };

/** The choice that applies a theme of the user. */
export function customThemeChoice(theme: CustomTheme): ColorChoice {
  return { theme: theme.id, primary: theme.primary, todo: theme.todo, moment: theme.moment };
}

/** The base of a choice: its theme of Junix, or Junix under a theme of the user. */
function baseTheme(choice: ColorChoice): ColorTheme {
  return COLOR_THEMES[isTheme(choice.theme) ? choice.theme : 'junix'];
}

/** The three colours in use: the theme's, unless one was changed by hand. */
export function resolveThemeColors(choice: ColorChoice): ThemeColors {
  const theme = baseTheme(choice);
  return {
    primary: colorIdOf(choice.primary) ?? theme.primary,
    todo: colorIdOf(choice.todo) ?? theme.todo,
    moment: colorIdOf(choice.moment) ?? theme.moment,
  };
}

/** True when nothing differs from the colours of Junix. */
export function isDefaultColorChoice(choice: ColorChoice): boolean {
  const colors = resolveThemeColors(choice);
  const junix = COLOR_THEMES.junix;
  return colors.primary === junix.primary && colors.todo === junix.todo && colors.moment === junix.moment;
}

/** A saved colour of a card (sheet 043): one of the 14 or a code (sheet 051), or undefined (the colour of its family). */
export function swatchOf(value: unknown): ColorId | undefined {
  return colorIdOf(value);
}

/** Reads a saved choice; anything unknown falls back to Junix (an old or damaged value). */
export function parseColorChoice(raw: string | null | undefined): ColorChoice {
  if (!raw) return DEFAULT_COLOR_CHOICE;
  try {
    const value = JSON.parse(raw) as Record<string, unknown>;
    if (!value || typeof value !== 'object' || !(isTheme(value.theme) || isCustomThemeId(value.theme))) return DEFAULT_COLOR_CHOICE;
    const primary = colorIdOf(value.primary);
    const todo = colorIdOf(value.todo);
    const moment = colorIdOf(value.moment);
    return {
      theme: value.theme,
      ...(primary ? { primary } : {}),
      ...(todo ? { todo } : {}),
      ...(moment ? { moment } : {}),
    };
  } catch {
    return DEFAULT_COLOR_CHOICE;
  }
}

/** The 4 halos behind the pages, in the order of AMBIENT_HALOS (main, À faire, blend, soft main). */
export function haloColorsOf(choice: ColorChoice): readonly { light: string; dark: string }[] {
  const colors = resolveThemeColors(choice);
  const main = swatchFor(colors.primary);
  const todo = swatchFor(colors.todo);
  // A theme of the user has no blend of its own: half its main colour, half its « À faire »
  const blend = isTheme(choice.theme)
    ? baseTheme(choice).blendHalo
    : { light: melangerHex(main.halo.light, todo.halo.light, 0.5), dark: melangerHex(main.halo.dark, todo.halo.dark, 0.5) };
  return [main.halo, todo.halo, blend, main.softHalo];
}
