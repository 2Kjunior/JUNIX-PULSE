# FICHE OPÉRATOIRE N° 050 à 052 — Une page Thème plus légère, Mes couleurs et Mes thèmes

Projet : **Junix Pulse** · Date : 2 décembre 2026 · Suite de : [FICHE 049](FICHE-049-plus-de-couleurs.md)

Une seule fiche pour les trois maquettes validées : leurs changements touchent les mêmes fichiers (`color-themes.ts`, les textes, le sélecteur des paramètres), et un seul outil les applique d'un coup. Les numéros 050, 051 et 052 restent ceux des trois parties.

---

## 1. Objectif

| Ta demande | Partie | Ce que fait cette fiche |
|---|---|---|
| « trop de choses sur la même page… un bouton + qui fait apparaître le reste dans une pop-up » | **050** | la page Paramètres ne montre plus que **3 thèmes** (celui en cours d'abord) et une tuile **« +6 »** ; une ligne **« Personnaliser les couleurs »** avec trois points de couleur. Le reste s'ouvre dans **une fenêtre qui monte du bas** |
| « ajouter ses propres couleurs comme dans un code : on tape #… ; on clique sur une partie de l'image colorée et le # s'adapte » | **051** | **« Mes couleurs »** : un carré de couleurs, une barre des teintes et le champ du code `#RRGGBB`, qui se suivent l'un l'autre ; un aperçu **clair et sombre** dit ce que Junix en fait pour que les textes restent lisibles. Jusqu'à 16 couleurs, aussi pour la couleur d'une carte |
| « pareil avec les thèmes » | **052** | **« Mes thèmes »** : un nom et trois couleurs (principale, « À faire », « Moment ») parmi toutes, les tiennes comprises. Jusqu'à 12 thèmes |

Un **appui long** sur une de tes couleurs ou un de tes thèmes ouvre **Modifier / Retirer**.

## 2. État de départ

| À vérifier | Comment | Résultat attendu |
|---|---|---|
| La fiche 049 est appliquée | `node docs/fiches/outils/appliquer-fiche-049.js .` déjà passé | 14 couleurs et 9 thèmes |
| Tout passe | `npx jest` | `Tests: 2410 passed` |

## 3. Matériel

Rien de nouveau : le carré de couleurs est fait de deux dégradés `expo-linear-gradient`, déjà dans le projet, et des gestes tactiles de React Native (`onResponderGrant` / `onResponderMove`).

## 4. Hypothèses

- **Une couleur à toi se garde par son code** (`#C2185B`), là où une couleur de Junix se garde par son nom (`ruby`). Le type `ColorId` accepte les deux ; `swatchFor(id)` rend les tons d'un nom ou fabrique ceux d'un code.
- **Junix ne refuse aucune couleur** : il calcule pour elle une version claire et une version sombre lisibles à **4,5:1** sur toutes les surfaces (la règle de la fiche 042), en la fonçant ou en l'éclaircissant juste ce qu'il faut. L'aperçu le dit : « gardée telle quelle », « foncée un peu en clair », « éclaircie en sombre » ou les deux.
- **Une couleur retirée de « Mes couleurs » reste sur ses cartes** et dans le choix en cours : elle quitte seulement la liste. (Pendant la maquette, j'avais dit que la carte reprendrait la couleur de sa famille ; en codant, garder la couleur est apparu plus juste : rien ne change sous tes yeux.)
- **Un thème retiré ne change pas l'appli** : le choix garde ses trois couleurs.
- **Au-delà de 16 couleurs** (ou 12 thèmes), la plus ancienne quitte la liste ; elle reste sur ses cartes.
- **Migration additive** : une colonne `color_library` dans `settings`, vide au départ. Rien d'autre ne bouge ; la sauvegarde chiffrée l'emporte avec le reste.

## 5. Carte de l'intervention

| Fichier | Partie | Action |
|---|---|---|
| `constants/color-themes.ts` | 051, 052 | les couleurs à code (`swatchFromHex`, `swatchFor`, `colorLabel`), les groupes de pastilles, la bibliothèque (`ColorLibrary`) et les thèmes à toi |
| `palettes.ts`, `item-kinds.ts`, `GlowCard.tsx`, `mascot-visuals.ts`, `notification-service.ts`, `TodayWidget.tsx` | 051 | lire une couleur par `swatchFor` (un nom ou un code) |
| entités, dépôt des rappels, règles, cas d'usage, formulaires, onglet Accueil | 051 | `SwatchId` devient `ColorId` |
| `migrations.ts` (46), `settings-repository.ts`, `backup-service.ts`, `app-store.ts`, `_layout.tsx` | 051, 052 | ranger et recharger la bibliothèque |
| `domain/rules/color-picker-rules.ts` (nouveau) | 050, 051 | les calculs purs : teinte / saturation / valeur ↔ code, lisibilité, les 3 thèmes de la page |
| `components/settings/BottomSheet.tsx` (nouveau) | 050 | la fenêtre qui monte du bas |
| `components/settings/ColorPickerPanel.tsx` (nouveau) | 051 | le carré, la barre, le code et l'aperçu |
| `components/settings/ThemeEditorPanel.tsx` (nouveau) | 052 | le nom, les trois couleurs et l'aperçu d'un thème |
| `components/settings/ColorThemePicker.tsx` (réécrit) | 050 | la page allégée, et la fenêtre qui passe des thèmes à « Personnaliser », au sélecteur et à l'éditeur |
| `app/settings/index.tsx` | 051, 052 | enregistrer la bibliothèque, et revenir en arrière si l'écriture échoue |
| `CardColorField.tsx` | 051 | tes couleurs à la suite des 14 |
| `i18n/messages-rest-fr.ts`, `messages-rest-en.ts` | tous | les textes |
| `__tests__/custom-colors.test.ts` (nouveau) | tous | 11 tests |

## 6. Sauvegarde

`git status` (fiche 049 appliquée, hors `docs/motion/`). La migration 46 ajoute une colonne vide : une version plus ancienne de l'appli l'ignore.

## 7. Pas à pas

Le plus simple : `node docs/fiches/outils/appliquer-fiche-050.js .` (après la fiche 049) fait toutes les étapes ci-dessous ; puis l'APK (fiche 003).

### Étape 1 — Les couleurs à code et la bibliothèque (051, 052)

**Pourquoi** : Dans `color-themes.ts`, `ColorId` accepte un nom de Junix ou un code `#RRGGBB`. `swatchFromHex` fabrique les tons d'un code : il le mélange vers le noir (en clair) ou vers le blanc (en sombre) par petits pas, jusqu'à 4,5:1 sur la crème, le blanc, le gris-bleu de Neutre et les gris sombres teintés ; le résultat est gardé en mémoire. `swatchFor` rend les 14 de Junix telles quelles et les autres par `swatchFromHex`. `SWATCH_GROUPS` range les 14 en Classiques, Profondes et Douces. `ColorLibrary` (16 couleurs, 12 thèmes au plus) se lit avec `parseColorLibrary`, qui ne jette que ce qui est abîmé. Un thème à toi a un id `mine:…` ; `customThemeChoice` met ses trois couleurs dans le choix, pour qu'il survive à son retrait.

Repère (Ctrl+F) : la première ligne de chaque bloc « Chercher ». Le script `appliquer-fiche-050.js` fait tous ces changements d'un coup, et refuse d'écrire si un bloc ne se trouve pas exactement une fois.

#### `src/constants/color-themes.ts`


Changement 1 sur 6. Chercher :

<!-- bloc: color-themes-1-avant -->

```ts
 * (the ruby of sheet 049 is a deeper crimson than the urgent red, which stays in the priorities).
 * Sheet 049 adds 6 colours: ruby, navy, olive and bronze (deeper, sober tones), magenta and
 * lavender (softer, brighter ones), and 3 themes: Rubis, Nuit and Orchidée.
 */

import type { MessageKey } from '@/i18n';

export const SWATCH_IDS = [
  'violet', 'blue', 'cyan', 'green', 'amber', 'coral', 'pink', 'slate',
```

Remplacer par :

<!-- bloc: color-themes-1-apres -->

```ts
 * (the ruby of sheet 049 is a deeper crimson than the urgent red, which stays in the priorities).
 * Sheet 049 adds 6 colours: ruby, navy, olive and bronze (deeper, sober tones), magenta and
 * lavender (softer, brighter ones), and 3 themes: Rubis, Nuit and Orchidée.
 * Sheets 051 and 052 add the user's own colours (any code, made readable by swatchFromHex) and
 * their own themes (a name and three colours), kept in a ColorLibrary apart from the choice.
 */

import type { MessageKey } from '@/i18n';
import { contrastRatio, mixHex } from '../utils/color';

export const SWATCH_IDS = [
  'violet', 'blue', 'cyan', 'green', 'amber', 'coral', 'pink', 'slate',
```

Changement 2 sur 6. Chercher :

<!-- bloc: color-themes-2-avant -->

```ts
  },
};

export const COLOR_THEME_IDS = ['junix', 'ocean', 'forest', 'dawn', 'rose', 'slate', 'ruby', 'night', 'orchid'] as const;
export type ColorThemeId = (typeof COLOR_THEME_IDS)[number];

/** The three colours a theme decides. */
export interface ThemeColors {
  readonly primary: SwatchId;
  readonly todo: SwatchId;
  readonly moment: SwatchId;
}

export interface ColorTheme extends ThemeColors {
```

Remplacer par :

<!-- bloc: color-themes-2-apres -->

```ts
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
    const candidate = mixHex(color, towards, step / 50);
    if (backgrounds.every(background => contrastRatio(candidate, background) >= READABLE)) return candidate;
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
  const haloDark = mixHex(hex, '#000000', 0.1);
  const tintedGrays = DARK_GRAYS.flatMap(gray => [gray, mixHex(gray, haloDark, 0.06)]);
  const darkDefault = readableOn(hex, tintedGrays, '#FFFFFF');
  const lightContainer = mixHex(hex, '#FFFFFF', 0.85);
  const darkContainer = mixHex(hex, '#000000', 0.6);
  const button = readableOn(hex, ['#FFFFFF'], '#000000');
  const buttonEnd = mixHex(button, '#000000', 0.15);
  return {
    id: hex,
    light: {
      default: lightDefault,
      container: lightContainer,
      on: '#FFFFFF',
      onContainer: readableOn(mixHex(hex, '#000000', 0.5), [lightContainer], '#000000'),
      gradient: [button, buttonEnd],
    },
    dark: {
      default: darkDefault,
      container: darkContainer,
      on: readableOn(mixHex(hex, '#000000', 0.7), [darkDefault], '#000000'),
      onContainer: readableOn(mixHex(hex, '#FFFFFF', 0.8), [darkContainer], '#FFFFFF'),
      gradient: [button, buttonEnd],
    },
    halo: { light: mixHex(hex, '#FFFFFF', 0.45), dark: haloDark },
    softHalo: { light: mixHex(hex, '#FFFFFF', 0.7), dark: mixHex(hex, '#000000', 0.3) },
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
```

Changement 3 sur 6. Chercher :

<!-- bloc: color-themes-3-avant -->

```ts
  orchid: { id: 'orchid', labelKey: 'colorTheme.orchid', primary: 'magenta', todo: 'lavender', moment: 'cyan', blendHalo: { light: '#F5D0FE', dark: '#C026D3' } },
};

/** What the user chose: a theme, and maybe one colour changed by hand. Saved as is. */
export interface ColorChoice {
  readonly theme: ColorThemeId;
  readonly primary?: SwatchId;
  readonly todo?: SwatchId;
  readonly moment?: SwatchId;
}

/** The colours of Junix, the default. */
export const DEFAULT_COLOR_CHOICE: ColorChoice = { theme: 'junix' };

const isSwatch = (value: unknown): value is SwatchId => SWATCH_IDS.includes(value as SwatchId);
const isTheme = (value: unknown): value is ColorThemeId => COLOR_THEME_IDS.includes(value as ColorThemeId);

/** The three colours in use: the theme's, unless one was changed by hand. */
export function resolveThemeColors(choice: ColorChoice): ThemeColors {
  const theme = COLOR_THEMES[isTheme(choice.theme) ? choice.theme : 'junix'];
  return {
    primary: isSwatch(choice.primary) ? choice.primary : theme.primary,
    todo: isSwatch(choice.todo) ? choice.todo : theme.todo,
    moment: isSwatch(choice.moment) ? choice.moment : theme.moment,
  };
}

```

Remplacer par :

<!-- bloc: color-themes-3-apres -->

```ts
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

```

Changement 4 sur 6. Chercher :

<!-- bloc: color-themes-4-avant -->

```ts
  return colors.primary === junix.primary && colors.todo === junix.todo && colors.moment === junix.moment;
}

/** A saved colour of a card (sheet 043): one of the 14, or undefined (the colour of its family). */
export function swatchOf(value: unknown): SwatchId | undefined {
  return isSwatch(value) ? value : undefined;
}

/** Reads a saved choice; anything unknown falls back to Junix (an old or damaged value). */
```

Remplacer par :

<!-- bloc: color-themes-4-apres -->

```ts
  return colors.primary === junix.primary && colors.todo === junix.todo && colors.moment === junix.moment;
}

/** A saved colour of a card (sheet 043): one of the 14 or a code (sheet 051), or undefined (the colour of its family). */
export function swatchOf(value: unknown): ColorId | undefined {
  return colorIdOf(value);
}

/** Reads a saved choice; anything unknown falls back to Junix (an old or damaged value). */
```

Changement 5 sur 6. Chercher :

<!-- bloc: color-themes-5-avant -->

```ts
  if (!raw) return DEFAULT_COLOR_CHOICE;
  try {
    const value = JSON.parse(raw) as Record<string, unknown>;
    if (!value || typeof value !== 'object' || !isTheme(value.theme)) return DEFAULT_COLOR_CHOICE;
    return {
      theme: value.theme,
      ...(isSwatch(value.primary) ? { primary: value.primary } : {}),
      ...(isSwatch(value.todo) ? { todo: value.todo } : {}),
      ...(isSwatch(value.moment) ? { moment: value.moment } : {}),
    };
  } catch {
    return DEFAULT_COLOR_CHOICE;
```

Remplacer par :

<!-- bloc: color-themes-5-apres -->

```ts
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
```

Changement 6 sur 6. Chercher :

<!-- bloc: color-themes-6-avant -->

```ts
/** The 4 halos behind the pages, in the order of AMBIENT_HALOS (main, À faire, blend, soft main). */
export function haloColorsOf(choice: ColorChoice): readonly { light: string; dark: string }[] {
  const colors = resolveThemeColors(choice);
  const theme = COLOR_THEMES[isTheme(choice.theme) ? choice.theme : 'junix'];
  return [
    SWATCHES[colors.primary].halo,
    SWATCHES[colors.todo].halo,
    theme.blendHalo,
    SWATCHES[colors.primary].softHalo,
  ];
}
```

Remplacer par :

<!-- bloc: color-themes-6-apres -->

```ts
/** The 4 halos behind the pages, in the order of AMBIENT_HALOS (main, À faire, blend, soft main). */
export function haloColorsOf(choice: ColorChoice): readonly { light: string; dark: string }[] {
  const colors = resolveThemeColors(choice);
  const main = swatchFor(colors.primary);
  const todo = swatchFor(colors.todo);
  // A theme of the user has no blend of its own: half its main colour, half its « À faire »
  const blend = isTheme(choice.theme)
    ? baseTheme(choice).blendHalo
    : { light: mixHex(main.halo.light, todo.halo.light, 0.5), dark: mixHex(main.halo.dark, todo.halo.dark, 0.5) };
  return [main.halo, todo.halo, blend, main.softHalo];
}
```


### Étape 2 — Lire une couleur, nom ou code (051)

**Pourquoi** : Partout où l'appli lisait `SWATCHES[id]`, elle lit `swatchFor(id)` : les teintes de l'appli, la couleur d'une famille, la carte, Pulse, la couleur d'une notification et le widget.

Repère (Ctrl+F) : la première ligne de chaque bloc « Chercher ». Le script `appliquer-fiche-050.js` fait tous ces changements d'un coup, et refuse d'écrire si un bloc ne se trouve pas exactement une fois.

#### `src/constants/palettes.ts`


Changement 1 sur 2. Chercher :

<!-- bloc: palettes-1-avant -->

```ts
 * - Les priorités ont des clés UPPERCASE qui correspondent aux enums métier.
 */

import { SWATCHES, type ThemeColors } from './color-themes';
import { mixHex, withAlpha } from '@/utils/color';

// ─── Type structurel ─────────────────────────────────────────────────────────
```

Remplacer par :

<!-- bloc: palettes-1-apres -->

```ts
 * - Les priorités ont des clés UPPERCASE qui correspondent aux enums métier.
 */

import { swatchFor, type ThemeColors } from './color-themes';
import { mixHex, withAlpha } from '@/utils/color';

// ─── Type structurel ─────────────────────────────────────────────────────────
```

Changement 2 sur 2. Chercher :

<!-- bloc: palettes-2-avant -->

```ts
 */
export function colorize(palette: ThemePalette, colors: ThemeColors): ThemePalette {
  const mode = palette.mode;
  const main = SWATCHES[colors.primary];
  const primary = main[mode];
  const todo = SWATCHES[colors.todo][mode];
  const moment = SWATCHES[colors.moment][mode];
  const glassPrimary = main.glassPrimary ?? [withAlpha(main.dark.gradient[0], 0.9), withAlpha(main.dark.gradient[1], 0.84)];
  return {
    ...palette,
```

Remplacer par :

<!-- bloc: palettes-2-apres -->

```ts
 */
export function colorize(palette: ThemePalette, colors: ThemeColors): ThemePalette {
  const mode = palette.mode;
  const main = swatchFor(colors.primary);
  const primary = main[mode];
  const todo = swatchFor(colors.todo)[mode];
  const moment = swatchFor(colors.moment)[mode];
  const glassPrimary = main.glassPrimary ?? [withAlpha(main.dark.gradient[0], 0.9), withAlpha(main.dark.gradient[1], 0.84)];
  return {
    ...palette,
```

#### `src/constants/item-kinds.ts`


Changement 1 sur 2. Chercher :

<!-- bloc: item-kinds-1-avant -->

```ts

import type { ThemePalette } from '@/constants/palettes';
import type { MessageKey } from '@/i18n';
import { SWATCHES, type SwatchId } from './color-themes';

export const ITEM_FAMILIES = ['todo', 'moment'] as const;
export type ItemFamily = (typeof ITEM_FAMILIES)[number];
```

Remplacer par :

<!-- bloc: item-kinds-1-apres -->

```ts

import type { ThemePalette } from '@/constants/palettes';
import type { MessageKey } from '@/i18n';
import { swatchFor, type ColorId } from './color-themes';

export const ITEM_FAMILIES = ['todo', 'moment'] as const;
export type ItemFamily = (typeof ITEM_FAMILIES)[number];
```

Changement 2 sur 2. Chercher :

<!-- bloc: item-kinds-2-avant -->

```ts
 */
export function itemColorOf(
  palette: Pick<ThemePalette, 'mode'> & { family?: ThemePalette['family'] },
  color: SwatchId | null | undefined,
  family: ItemFamily
): string {
  return color ? SWATCHES[color][palette.mode === 'light' ? 'light' : 'dark'].default : itemFamilyColor(palette, family);
}

/** The colour of a kind is the colour of its family. */
```

Remplacer par :

<!-- bloc: item-kinds-2-apres -->

```ts
 */
export function itemColorOf(
  palette: Pick<ThemePalette, 'mode'> & { family?: ThemePalette['family'] },
  color: ColorId | null | undefined,
  family: ItemFamily
): string {
  return color ? swatchFor(color)[palette.mode === 'light' ? 'light' : 'dark'].default : itemFamilyColor(palette, family);
}

/** The colour of a kind is the colour of its family. */
```

#### `src/components/ui/GlowCard.tsx`


Changement 1 sur 2. Chercher :

<!-- bloc: glowcard-1-avant -->

```tsx
import { useCardMenu } from '@/components/ui/CardMenu';
import { useReduceTransparency } from '@/hooks/use-reduce-transparency';
import { useTheme } from '@/hooks/use-theme';
import { resolveThemeColors, SWATCHES } from '@/constants/color-themes';
import { useAppStore } from '@/store/app-store';
import { hexToRgba } from '@/utils/color';

```

Remplacer par :

<!-- bloc: glowcard-1-apres -->

```tsx
import { useCardMenu } from '@/components/ui/CardMenu';
import { useReduceTransparency } from '@/hooks/use-reduce-transparency';
import { useTheme } from '@/hooks/use-theme';
import { resolveThemeColors, swatchFor } from '@/constants/color-themes';
import { useAppStore } from '@/store/app-store';
import { hexToRgba } from '@/utils/color';

```

Changement 2 sur 2. Chercher :

<!-- bloc: glowcard-2-avant -->

```tsx
  const accentHex = accentColor
    ? accentColor
    : tone === 'primary' && mainColor !== 'violet'
      ? isDark ? SWATCHES[mainColor].halo.dark : SWATCHES[mainColor].light.default
      : isDark ? Glow[tone] : GlowLight[tone];
  const hasGlow = tone !== 'neutral' || Boolean(accentColor);
  const radius = size === 'hero' ? GlowCardTokens.radiusHero : GlowCardTokens.radiusList;
```

Remplacer par :

<!-- bloc: glowcard-2-apres -->

```tsx
  const accentHex = accentColor
    ? accentColor
    : tone === 'primary' && mainColor !== 'violet'
      ? isDark ? swatchFor(mainColor).halo.dark : swatchFor(mainColor).light.default
      : isDark ? Glow[tone] : GlowLight[tone];
  const hasGlow = tone !== 'neutral' || Boolean(accentColor);
  const radius = size === 'hero' ? GlowCardTokens.radiusHero : GlowCardTokens.radiusList;
```

#### `src/features/mascot/mascot-visuals.ts`


Changement 1 sur 2. Chercher :

<!-- bloc: mascot-visuals-1-avant -->

```ts
 * Everything here is pure, so the pose logic is unit tested without a renderer.
 */

import { isDefaultColorChoice, resolveThemeColors, SWATCHES, type ColorChoice } from '@/constants/color-themes';
import type { GuidePointAt, GuidePose } from '@/domain/rules/mascot-guide-rules';
import type { MascotMood } from '@/domain/rules/mascot-mood-rules';
import type { MascotReactionLevel } from '@/domain/rules/mascot-reaction-rules';
```

Remplacer par :

<!-- bloc: mascot-visuals-1-apres -->

```ts
 * Everything here is pure, so the pose logic is unit tested without a renderer.
 */

import { isDefaultColorChoice, resolveThemeColors, swatchFor, type ColorChoice } from '@/constants/color-themes';
import type { GuidePointAt, GuidePose } from '@/domain/rules/mascot-guide-rules';
import type { MascotMood } from '@/domain/rules/mascot-mood-rules';
import type { MascotReactionLevel } from '@/domain/rules/mascot-reaction-rules';
```

Changement 2 sur 2. Chercher :

<!-- bloc: mascot-visuals-2-avant -->

```ts
  const visual = MOOD_VISUALS[mood];
  if (isDefaultColorChoice(choice)) return visual;
  const colors = resolveThemeColors(choice);
  const main = SWATCHES[colors.primary];
  const todo = SWATCHES[colors.todo];
  const swap: Record<string, string> = {
    '#8B3DF0': main.halo.dark,
    '#4a1fa8': main.light.onContainer,
```

Remplacer par :

<!-- bloc: mascot-visuals-2-apres -->

```ts
  const visual = MOOD_VISUALS[mood];
  if (isDefaultColorChoice(choice)) return visual;
  const colors = resolveThemeColors(choice);
  const main = swatchFor(colors.primary);
  const todo = swatchFor(colors.todo);
  const swap: Record<string, string> = {
    '#8B3DF0': main.halo.dark,
    '#4a1fa8': main.light.onContainer,
```

#### `src/services/notification-service.ts`


Changement 1 sur 4. Chercher :

<!-- bloc: notification-service-1-avant -->

```ts
import type { DailyRecapKind, DailyRecapNotification } from "@/domain/rules/daily-recap-rules";
import { t } from "@/i18n";
import { logger } from "@/utils/logger";
import { resolveThemeColors, SWATCHES, type SwatchId } from "@/constants/color-themes";
import { useAppStore } from "@/store/app-store";
import { expectAppLockReturn } from "@/services/app-lock-service";
import {
```

Remplacer par :

<!-- bloc: notification-service-1-apres -->

```ts
import type { DailyRecapKind, DailyRecapNotification } from "@/domain/rules/daily-recap-rules";
import { t } from "@/i18n";
import { logger } from "@/utils/logger";
import { resolveThemeColors, swatchFor, type ColorId } from "@/constants/color-themes";
import { useAppStore } from "@/store/app-store";
import { expectAppLockReturn } from "@/services/app-lock-service";
import {
```

Changement 2 sur 4. Chercher :

<!-- bloc: notification-service-2-avant -->

```ts
 * The accent of a notification (its icon and title on Android) in the main colour of the theme
 * (sheet 042). Violet keeps the colour declared in app.json, as before.
 */
function themeAccent(cardColor?: SwatchId): { color?: string } {
  // The colour chosen for the card wins (sheet 043)
  if (cardColor) return { color: SWATCHES[cardColor].halo.dark };
  const main = resolveThemeColors(useAppStore.getState().colorChoice).primary;
  return main === "violet" ? {} : { color: SWATCHES[main].halo.dark };
}

type NotificationsType = typeof import("expo-notifications");
```

Remplacer par :

<!-- bloc: notification-service-2-apres -->

```ts
 * The accent of a notification (its icon and title on Android) in the main colour of the theme
 * (sheet 042). Violet keeps the colour declared in app.json, as before.
 */
function themeAccent(cardColor?: ColorId): { color?: string } {
  // The colour chosen for the card wins (sheet 043)
  if (cardColor) return { color: swatchFor(cardColor).halo.dark };
  const main = resolveThemeColors(useAppStore.getState().colorChoice).primary;
  return main === "violet" ? {} : { color: swatchFor(main).halo.dark };
}

type NotificationsType = typeof import("expo-notifications");
```

Changement 3 sur 4. Chercher :

<!-- bloc: notification-service-3-avant -->

```ts
export interface ScheduleReminderParams {
  id: string; // ID du rappel Junix Pulse
  /** The colour chosen for its card (sheet 043). */
  color?: SwatchId;
  /** Le son des notifications est coupé dans les réglages : canal silencieux. */
  silent?: boolean;
  /** Identifiant de la notification : un rappel récurrent en planifie plusieurs. */
```

Remplacer par :

<!-- bloc: notification-service-3-apres -->

```ts
export interface ScheduleReminderParams {
  id: string; // ID du rappel Junix Pulse
  /** The colour chosen for its card (sheet 043). */
  color?: ColorId;
  /** Le son des notifications est coupé dans les réglages : canal silencieux. */
  silent?: boolean;
  /** Identifiant de la notification : un rappel récurrent en planifie plusieurs. */
```

Changement 4 sur 4. Chercher :

<!-- bloc: notification-service-4-avant -->

```ts
export interface ScheduleItemParams {
  identifier: string;
  /** The colour chosen for its card (sheet 043). */
  color?: SwatchId;
  itemType: "TASK" | "EVENT";
  itemId: string;
  title: string;
```

Remplacer par :

<!-- bloc: notification-service-4-apres -->

```ts
export interface ScheduleItemParams {
  identifier: string;
  /** The colour chosen for its card (sheet 043). */
  color?: ColorId;
  itemType: "TASK" | "EVENT";
  itemId: string;
  title: string;
```

#### `src/widget/TodayWidget.tsx`


Changement 1 sur 3. Chercher :

<!-- bloc: todaywidget-1-avant -->

```tsx
import { FlexWidget, SvgWidget, TextWidget } from 'react-native-android-widget';

import type { MascotMood } from '@/domain/rules/mascot-mood-rules';
import { DEFAULT_COLOR_CHOICE, resolveThemeColors, SWATCHES, type ColorChoice } from '@/constants/color-themes';
import { mixHex, withAlpha } from '@/utils/color';

import { widgetMascotSvg } from './widget-mascot-svg';
```

Remplacer par :

<!-- bloc: todaywidget-1-apres -->

```tsx
import { FlexWidget, SvgWidget, TextWidget } from 'react-native-android-widget';

import type { MascotMood } from '@/domain/rules/mascot-mood-rules';
import { DEFAULT_COLOR_CHOICE, resolveThemeColors, swatchFor, type ColorChoice } from '@/constants/color-themes';
import { mixHex, withAlpha } from '@/utils/color';

import { widgetMascotSvg } from './widget-mascot-svg';
```

Changement 2 sur 3. Chercher :

<!-- bloc: todaywidget-2-avant -->

```tsx
export function widgetColorsOf(theme: WidgetTheme, choice: ColorChoice = DEFAULT_COLOR_CHOICE) {
  const base = THEMES[theme];
  const colors = resolveThemeColors(choice);
  const main = SWATCHES[colors.primary];
  const tone = main[theme].default;
  const violet = colors.primary === 'violet';
  return {
```

Remplacer par :

<!-- bloc: todaywidget-2-apres -->

```tsx
export function widgetColorsOf(theme: WidgetTheme, choice: ColorChoice = DEFAULT_COLOR_CHOICE) {
  const base = THEMES[theme];
  const colors = resolveThemeColors(choice);
  const main = swatchFor(colors.primary);
  const tone = main[theme].default;
  const violet = colors.primary === 'violet';
  return {
```

Changement 3 sur 3. Chercher :

<!-- bloc: todaywidget-3-avant -->

```tsx
    border: withAlpha(tone, theme === 'dark' ? 0.28 : 0.22) as Rgba,
    glassBorder: theme === 'dark' ? base.glassBorder : (withAlpha(tone, 0.16) as Rgba),
    brand: tone as Hex,
    accent: SWATCHES[colors.todo][theme].default as Hex,
    track: theme === 'dark' ? base.track : (withAlpha(tone, 0.14) as Rgba),
    chip: withAlpha(tone, theme === 'dark' ? 0.16 : 0.1) as Rgba,
    button: (violet ? ['#7C3AED', '#4F46E5'] : main.dark.gradient) as readonly [string, string],
```

Remplacer par :

<!-- bloc: todaywidget-3-apres -->

```tsx
    border: withAlpha(tone, theme === 'dark' ? 0.28 : 0.22) as Rgba,
    glassBorder: theme === 'dark' ? base.glassBorder : (withAlpha(tone, 0.16) as Rgba),
    brand: tone as Hex,
    accent: swatchFor(colors.todo)[theme].default as Hex,
    track: theme === 'dark' ? base.track : (withAlpha(tone, 0.14) as Rgba),
    chip: withAlpha(tone, theme === 'dark' ? 0.16 : 0.1) as Rgba,
    button: (violet ? ['#7C3AED', '#4F46E5'] : main.dark.gradient) as readonly [string, string],
```


### Étape 3 — Le type ColorId partout (051)

**Pourquoi** : La couleur d'une carte (fiche 043) passe de `SwatchId` à `ColorId` dans les entités, le dépôt des rappels, les règles, les cas d'usage, les formulaires et l'onglet Accueil. Aucune colonne ne change : la couleur était déjà du texte.

Repère (Ctrl+F) : la première ligne de chaque bloc « Chercher ». Le script `appliquer-fiche-050.js` fait tous ces changements d'un coup, et refuse d'écrire si un bloc ne se trouve pas exactement une fois.

#### `src/domain/entities/index.ts`


Changement 1 sur 5. Chercher :

<!-- bloc: indexxx-1-avant -->

```ts
import type { PlanningPrefs } from '../rules/planning-settings-rules';
import type { SoundPrefs } from '../rules/sound-rules';
import type { TagColor } from '../rules/tag-rules';
import type { ColorChoice, SwatchId } from '../../constants/color-themes';

export * from '../enums';

```

Remplacer par :

<!-- bloc: indexxx-1-apres -->

```ts
import type { PlanningPrefs } from '../rules/planning-settings-rules';
import type { SoundPrefs } from '../rules/sound-rules';
import type { TagColor } from '../rules/tag-rules';
import type { ColorChoice, ColorId, ColorLibrary } from '../../constants/color-themes';

export * from '../enums';

```

Changement 2 sur 5. Chercher :

<!-- bloc: indexxx-2-avant -->

```ts
  /** Its time to do it (sheet 033): it fills this time in the Planning. Absent is a point. */
  estimatedMinutes?: number;
  /** The colour of its card (sheet 043); absent is the colour of its family. */
  color?: SwatchId;
  recurrenceRuleId?: string;
  notificationId?: string;     // ID fourni par expo-notifications (pour annulation)
  snoozedUntil?: string;       // ISO 8601 si snooze actif
```

Remplacer par :

<!-- bloc: indexxx-2-apres -->

```ts
  /** Its time to do it (sheet 033): it fills this time in the Planning. Absent is a point. */
  estimatedMinutes?: number;
  /** The colour of its card (sheet 043); absent is the colour of its family. */
  color?: ColorId;
  recurrenceRuleId?: string;
  notificationId?: string;     // ID fourni par expo-notifications (pour annulation)
  snoozedUntil?: string;       // ISO 8601 si snooze actif
```

Changement 3 sur 5. Chercher :

<!-- bloc: indexxx-3-avant -->

```ts
  /** The Focus minutes already done for it (sheet 033): "1 h 40 sur 5 h". */
  focusMinutes?: number;
  /** The colour of its card (sheet 043); absent is the colour of its family. */
  color?: SwatchId;
  priority: ReminderPriority;
  goalId?: string;
  personId?: string;
```

Remplacer par :

<!-- bloc: indexxx-3-apres -->

```ts
  /** The Focus minutes already done for it (sheet 033): "1 h 40 sur 5 h". */
  focusMinutes?: number;
  /** The colour of its card (sheet 043); absent is the colour of its family. */
  color?: ColorId;
  priority: ReminderPriority;
  goalId?: string;
  personId?: string;
```

Changement 4 sur 5. Chercher :

<!-- bloc: indexxx-4-avant -->

```ts
  /** How much it matters (sheet 032): it chooses how it rings. Absent is Normale. */
  priority?: ReminderPriority;
  /** The colour of its card (sheet 043); absent is the colour of its family. */
  color?: SwatchId;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
```

Remplacer par :

<!-- bloc: indexxx-4-apres -->

```ts
  /** How much it matters (sheet 032): it chooses how it rings. Absent is Normale. */
  priority?: ReminderPriority;
  /** The colour of its card (sheet 043); absent is the colour of its family. */
  color?: ColorId;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
```

Changement 5 sur 5. Chercher :

<!-- bloc: indexxx-5-avant -->

```ts
  ambientBackground?: boolean;
  /** The colour theme, and the colours changed by hand (sheet 042); Junix at first. */
  colorChoice?: ColorChoice;
  /** The view the Planning opens on, the first day of the week and the step of a move (sheet 028). */
  planningPrefs?: PlanningPrefs;
  /** The sound of each level, and whether moments keep the sound of their tone (sheet 031). */
```

Remplacer par :

<!-- bloc: indexxx-5-apres -->

```ts
  ambientBackground?: boolean;
  /** The colour theme, and the colours changed by hand (sheet 042); Junix at first. */
  colorChoice?: ColorChoice;
  /** The user's own colours and themes (sheets 051 and 052); none at first. */
  colorLibrary?: ColorLibrary;
  /** The view the Planning opens on, the first day of the week and the step of a move (sheet 028). */
  planningPrefs?: PlanningPrefs;
  /** The sound of each level, and whether moments keep the sound of their tone (sheet 031). */
```

#### `src/repositories/reminder-repository.ts`


Changement 1 sur 3. Chercher :

<!-- bloc: reminder-repository-1-avant -->

```ts
import { getDatabase } from '../database/sqlite';
import { AlertLevel, Reminder, ReminderChecklistItem, RecurrenceRule } from '../domain/entities';
import { chosenLevelOf } from '../domain/rules/notification-level-rules';
import { swatchOf, type SwatchId } from '../constants/color-themes';

// ─── Types de paramètres ──────────────────────────────────────────────────────

```

Remplacer par :

<!-- bloc: reminder-repository-1-apres -->

```ts
import { getDatabase } from '../database/sqlite';
import { AlertLevel, Reminder, ReminderChecklistItem, RecurrenceRule } from '../domain/entities';
import { chosenLevelOf } from '../domain/rules/notification-level-rules';
import { swatchOf, type ColorId } from '../constants/color-themes';

// ─── Types de paramètres ──────────────────────────────────────────────────────

```

Changement 2 sur 3. Chercher :

<!-- bloc: reminder-repository-2-avant -->

```ts
  /** Its time to do it, in minutes (sheet 033). */
  estimatedMinutes?: number | null;
  /** The colour of its card (sheet 043). */
  color?: SwatchId | null;
  recurrenceRuleId?: string;
  createdAt: string;
  updatedAt: string;
```

Remplacer par :

<!-- bloc: reminder-repository-2-apres -->

```ts
  /** Its time to do it, in minutes (sheet 033). */
  estimatedMinutes?: number | null;
  /** The colour of its card (sheet 043). */
  color?: ColorId | null;
  recurrenceRuleId?: string;
  createdAt: string;
  updatedAt: string;
```

Changement 3 sur 3. Chercher :

<!-- bloc: reminder-repository-3-avant -->

```ts
  /** null: no time to do it (sheet 033). */
  estimatedMinutes?: number | null;
  /** null: the colour of its family (sheet 043). */
  color?: SwatchId | null;
  notificationId?: string | null;
  snoozedUntil?: string | null;
  updatedAt: string;
```

Remplacer par :

<!-- bloc: reminder-repository-3-apres -->

```ts
  /** null: no time to do it (sheet 033). */
  estimatedMinutes?: number | null;
  /** null: the colour of its family (sheet 043). */
  color?: ColorId | null;
  notificationId?: string | null;
  snoozedUntil?: string | null;
  updatedAt: string;
```

#### `src/domain/rules/item-notification-rules.ts`


Changement 1 sur 2. Chercher :

<!-- bloc: item-notification-rules-1-avant -->

```ts
  notificationLevelFor,
  QuietHours,
} from './notification-level-rules';
import type { SwatchId } from '../../constants/color-themes';

export const ITEM_IDENTIFIER_PREFIX = 'item-';
export const TASK_EVE_HOUR = 18;
```

Remplacer par :

<!-- bloc: item-notification-rules-1-apres -->

```ts
  notificationLevelFor,
  QuietHours,
} from './notification-level-rules';
import type { ColorId } from '../../constants/color-themes';

export const ITEM_IDENTIFIER_PREFIX = 'item-';
export const TASK_EVE_HOUR = 18;
```

Changement 2 sur 2. Chercher :

<!-- bloc: item-notification-rules-2-avant -->

```ts
  /** Haute: it insists, with a longer vibration (sheet 032). */
  insists?: boolean;
  /** The colour chosen for its card (sheet 043): the notification takes it. */
  color?: SwatchId;
}

export interface ItemPlanInput {
```

Remplacer par :

<!-- bloc: item-notification-rules-2-apres -->

```ts
  /** Haute: it insists, with a longer vibration (sheet 032). */
  insists?: boolean;
  /** The colour chosen for its card (sheet 043): the notification takes it. */
  color?: ColorId;
}

export interface ItemPlanInput {
```

#### `src/domain/rules/reminder-notification-rules.ts`


Changement 1 sur 2. Chercher :

<!-- bloc: reminder-notification-rules-1-avant -->

```ts
  notificationLevelFor,
  QuietHours,
} from './notification-level-rules';
import type { SwatchId } from '../../constants/color-themes';

export const MAX_RECURRING_OCCURRENCES = 14;
/** A reminder to confirm rings again this many times, this many minutes apart. */
```

Remplacer par :

<!-- bloc: reminder-notification-rules-1-apres -->

```ts
  notificationLevelFor,
  QuietHours,
} from './notification-level-rules';
import type { ColorId } from '../../constants/color-themes';

export const MAX_RECURRING_OCCURRENCES = 14;
/** A reminder to confirm rings again this many times, this many minutes apart. */
```

Changement 2 sur 2. Chercher :

<!-- bloc: reminder-notification-rules-2-avant -->

```ts
  /** Haute: it insists, with a longer vibration (sheet 032). */
  insists?: boolean;
  /** The colour chosen for its card (sheet 043): the notification takes it. */
  color?: SwatchId;
}

export interface ReminderToPlan {
```

Remplacer par :

<!-- bloc: reminder-notification-rules-2-apres -->

```ts
  /** Haute: it insists, with a longer vibration (sheet 032). */
  insists?: boolean;
  /** The colour chosen for its card (sheet 043): the notification takes it. */
  color?: ColorId;
}

export interface ReminderToPlan {
```

#### `src/domain/rules/todo-list-rules.ts`


Changement 1 sur 2. Chercher :

<!-- bloc: todo-list-rules-1-avant -->

```ts

import type { Reminder, ReminderPriority, Task } from '../entities';
import { ringsAsAlarm } from './notification-level-rules';
import type { SwatchId } from '../../constants/color-themes';

export type TodoFilter = 'all' | 'alert' | 'noAlert';
export const TODO_FILTERS: readonly TodoFilter[] = ['all', 'alert', 'noAlert'];
```

Remplacer par :

<!-- bloc: todo-list-rules-1-apres -->

```ts

import type { Reminder, ReminderPriority, Task } from '../entities';
import { ringsAsAlarm } from './notification-level-rules';
import type { ColorId } from '../../constants/color-themes';

export type TodoFilter = 'all' | 'alert' | 'noAlert';
export const TODO_FILTERS: readonly TodoFilter[] = ['all', 'alert', 'noAlert'];
```

Changement 2 sur 2. Chercher :

<!-- bloc: todo-list-rules-2-avant -->

```ts
  estimatedMinutes?: number;
  focusMinutes?: number;
  /** The colour chosen for its card (sheet 043). */
  color?: SwatchId;
}

export interface TodoSection {
```

Remplacer par :

<!-- bloc: todo-list-rules-2-apres -->

```ts
  estimatedMinutes?: number;
  focusMinutes?: number;
  /** The colour chosen for its card (sheet 043). */
  color?: ColorId;
}

export interface TodoSection {
```

#### `src/use-cases/event-use-cases.ts`


Changement 1 sur 3. Chercher :

<!-- bloc: event-use-cases-1-avant -->

```ts
import { syncItemNotifications } from '../services/item-notification-service';
import { meetingWindow } from '../domain/rules/person-link-rules';
import { recordLinkedInteraction } from './person-use-cases';
import type { SwatchId } from '@/constants/color-themes';

export interface CreateEventInput {
  title: string;
```

Remplacer par :

<!-- bloc: event-use-cases-1-apres -->

```ts
import { syncItemNotifications } from '../services/item-notification-service';
import { meetingWindow } from '../domain/rules/person-link-rules';
import { recordLinkedInteraction } from './person-use-cases';
import type { ColorId } from '@/constants/color-themes';

export interface CreateEventInput {
  title: string;
```

Changement 2 sur 3. Chercher :

<!-- bloc: event-use-cases-2-avant -->

```ts
  /** It chooses how it rings (sheet 032). */
  priority?: ReminderPriority;
  /** The colour of its card (sheet 043); absent is the colour of its family. */
  color?: SwatchId;
  personIds?: string[];
  /** Its coloured tags. */
  tagIds?: string[];
```

Remplacer par :

<!-- bloc: event-use-cases-2-apres -->

```ts
  /** It chooses how it rings (sheet 032). */
  priority?: ReminderPriority;
  /** The colour of its card (sheet 043); absent is the colour of its family. */
  color?: ColorId;
  personIds?: string[];
  /** Its coloured tags. */
  tagIds?: string[];
```

Changement 3 sur 3. Chercher :

<!-- bloc: event-use-cases-3-avant -->

```ts
  /** It chooses how it rings (sheet 032). */
  priority?: ReminderPriority;
  /** The colour of its card (sheet 043): null is its family's, undefined keeps it. */
  color?: SwatchId | null;
  personIds?: string[];
  /** Its coloured tags: replaces the ones it had. */
  tagIds?: string[];
```

Remplacer par :

<!-- bloc: event-use-cases-3-apres -->

```ts
  /** It chooses how it rings (sheet 032). */
  priority?: ReminderPriority;
  /** The colour of its card (sheet 043): null is its family's, undefined keeps it. */
  color?: ColorId | null;
  personIds?: string[];
  /** Its coloured tags: replaces the ones it had. */
  tagIds?: string[];
```

#### `src/use-cases/reminder-use-cases.ts`


Changement 1 sur 3. Chercher :

<!-- bloc: reminder-use-cases-1-avant -->

```ts
import { emitMascotEvent } from '../services/mascot/mascot-event-bus';
import { interactionTypeForAction } from '../domain/rules/person-link-rules';
import { recordLinkedInteraction } from './person-use-cases';
import type { SwatchId } from '@/constants/color-themes';

// ─── Création ────────────────────────────────────────────────────────────────

```

Remplacer par :

<!-- bloc: reminder-use-cases-1-apres -->

```ts
import { emitMascotEvent } from '../services/mascot/mascot-event-bus';
import { interactionTypeForAction } from '../domain/rules/person-link-rules';
import { recordLinkedInteraction } from './person-use-cases';
import type { ColorId } from '@/constants/color-themes';

// ─── Création ────────────────────────────────────────────────────────────────

```

Changement 2 sur 3. Chercher :

<!-- bloc: reminder-use-cases-2-avant -->

```ts
  /** Its time to do it, in minutes (sheet 033). */
  estimatedMinutes?: number;
  /** The colour of its card (sheet 043); absent is the colour of its family. */
  color?: SwatchId;
  recurrenceRule?: Omit<RecurrenceRule, 'id'>;
  checklistItems?: { title: string; position: number }[];
}
```

Remplacer par :

<!-- bloc: reminder-use-cases-2-apres -->

```ts
  /** Its time to do it, in minutes (sheet 033). */
  estimatedMinutes?: number;
  /** The colour of its card (sheet 043); absent is the colour of its family. */
  color?: ColorId;
  recurrenceRule?: Omit<RecurrenceRule, 'id'>;
  checklistItems?: { title: string; position: number }[];
}
```

Changement 3 sur 3. Chercher :

<!-- bloc: reminder-use-cases-3-avant -->

```ts
  /** Its time to do it (sheet 033): null takes it off, undefined keeps it. */
  estimatedMinutes?: number | null;
  /** The colour of its card (sheet 043): null is its family's, undefined keeps it. */
  color?: SwatchId | null;
  /** A new repeat (a new rule; the old one stays in the data), null to stop it, undefined to keep it. */
  recurrenceRule?: Omit<RecurrenceRule, 'id'> | null;
}
```

Remplacer par :

<!-- bloc: reminder-use-cases-3-apres -->

```ts
  /** Its time to do it (sheet 033): null takes it off, undefined keeps it. */
  estimatedMinutes?: number | null;
  /** The colour of its card (sheet 043): null is its family's, undefined keeps it. */
  color?: ColorId | null;
  /** A new repeat (a new rule; the old one stays in the data), null to stop it, undefined to keep it. */
  recurrenceRule?: Omit<RecurrenceRule, 'id'> | null;
}
```

#### `src/use-cases/task-use-cases.ts`


Changement 1 sur 3. Chercher :

<!-- bloc: task-use-cases-1-avant -->

```ts
import { t } from '../i18n';
import { emitMascotEvent } from '../services/mascot/mascot-event-bus';
import { syncItemNotifications } from '../services/item-notification-service';
import type { SwatchId } from '@/constants/color-themes';

// ─── Interfaces d'entrée ──────────────────────────────────────────────────────

```

Remplacer par :

<!-- bloc: task-use-cases-1-apres -->

```ts
import { t } from '../i18n';
import { emitMascotEvent } from '../services/mascot/mascot-event-bus';
import { syncItemNotifications } from '../services/item-notification-service';
import type { ColorId } from '@/constants/color-themes';

// ─── Interfaces d'entrée ──────────────────────────────────────────────────────

```

Changement 2 sur 3. Chercher :

<!-- bloc: task-use-cases-2-avant -->

```ts
  dueDate?: string;            // YYYY-MM-DD, à rendre au plus tard ce jour-là
  estimatedMinutes?: number;   // 15, 30, 60...
  /** The colour of its card (sheet 043); absent is the colour of its family. */
  color?: SwatchId;
  priority?: ReminderPriority;
  goalId?: string;
  personId?: string;
```

Remplacer par :

<!-- bloc: task-use-cases-2-apres -->

```ts
  dueDate?: string;            // YYYY-MM-DD, à rendre au plus tard ce jour-là
  estimatedMinutes?: number;   // 15, 30, 60...
  /** The colour of its card (sheet 043); absent is the colour of its family. */
  color?: ColorId;
  priority?: ReminderPriority;
  goalId?: string;
  personId?: string;
```

Changement 3 sur 3. Chercher :

<!-- bloc: task-use-cases-3-avant -->

```ts
  /** null takes its time off. */
  estimatedMinutes?: number | null;
  /** The colour of its card (sheet 043): null is its family's, undefined keeps it. */
  color?: SwatchId | null;
  priority?: ReminderPriority;
  goalId?: string;
  /** null takes the person off the task. */
```

Remplacer par :

<!-- bloc: task-use-cases-3-apres -->

```ts
  /** null takes its time off. */
  estimatedMinutes?: number | null;
  /** The colour of its card (sheet 043): null is its family's, undefined keeps it. */
  color?: ColorId | null;
  priority?: ReminderPriority;
  goalId?: string;
  /** null takes the person off the task. */
```

#### `src/features/create/edit-loaders.ts`


Changement 1 sur 3. Chercher :

<!-- bloc: edit-loaders-1-avant -->

```ts
import { ReminderRepository } from '@/repositories/reminder-repository';
import { TagRepository } from '@/repositories/tag-repository';
import { TaskRepository } from '@/repositories/task-repository';
import type { SwatchId } from '@/constants/color-themes';

/** A "To do" opened to be changed: a reminder (it rings) or a task (it does not). */
export interface TodoEditTarget {
```

Remplacer par :

<!-- bloc: edit-loaders-1-apres -->

```ts
import { ReminderRepository } from '@/repositories/reminder-repository';
import { TagRepository } from '@/repositories/tag-repository';
import { TaskRepository } from '@/repositories/task-repository';
import type { ColorId } from '@/constants/color-themes';

/** A "To do" opened to be changed: a reminder (it rings) or a task (it does not). */
export interface TodoEditTarget {
```

Changement 2 sur 3. Chercher :

<!-- bloc: edit-loaders-2-avant -->

```ts
  dueDate: string | undefined;
  estimatedMinutes: number | undefined;
  /** The colour of its card (sheet 043), null for its family's. */
  color: SwatchId | null;
  personIds: string[];
  tagIds: string[];
  /** The saved alert time of a reminder, to tell whether the person moved it. */
```

Remplacer par :

<!-- bloc: edit-loaders-2-apres -->

```ts
  dueDate: string | undefined;
  estimatedMinutes: number | undefined;
  /** The colour of its card (sheet 043), null for its family's. */
  color: ColorId | null;
  personIds: string[];
  tagIds: string[];
  /** The saved alert time of a reminder, to tell whether the person moved it. */
```

Changement 3 sur 3. Chercher :

<!-- bloc: edit-loaders-3-avant -->

```ts
  /** Normale when none was chosen (sheet 032). */
  priority: ReminderPriority;
  /** The colour of its card (sheet 043), null for its family's. */
  color: SwatchId | null;
  personIds: string[];
  tagIds: string[];
}
```

Remplacer par :

<!-- bloc: edit-loaders-3-apres -->

```ts
  /** Normale when none was chosen (sheet 032). */
  priority: ReminderPriority;
  /** The colour of its card (sheet 043), null for its family's. */
  color: ColorId | null;
  personIds: string[];
  tagIds: string[];
}
```

#### `src/features/create/MomentForm.tsx`


Changement 1 sur 2. Chercher :

<!-- bloc: momentform-1-avant -->

```tsx
  type MoreFieldId,
} from '@/constants/item-forms';
import { itemColorOf } from '@/constants/item-kinds';
import type { SwatchId } from '@/constants/color-themes';
import { CardColorField } from '@/components/create/form/CardColorField';
import { MOMENT_KIND_LOOKS } from '@/constants/moment-kinds';
import { Spacing } from '@/constants/theme';
```

Remplacer par :

<!-- bloc: momentform-1-apres -->

```tsx
  type MoreFieldId,
} from '@/constants/item-forms';
import { itemColorOf } from '@/constants/item-kinds';
import type { ColorId } from '@/constants/color-themes';
import { CardColorField } from '@/components/create/form/CardColorField';
import { MOMENT_KIND_LOOKS } from '@/constants/moment-kinds';
import { Spacing } from '@/constants/theme';
```

Changement 2 sur 2. Chercher :

<!-- bloc: momentform-2-avant -->

```tsx
  const formStyles = useThemedStyles(makeFormStyles);
  const { showSnackbar, userTimezone } = useAppStore();
  // The colour of the card (sheet 043): the form takes it too, as a preview
  const [color, setColor] = useState<SwatchId | null>(null);
  const accent = itemColorOf(palette, color, 'moment');

  const [title, setTitle] = useState('');
```

Remplacer par :

<!-- bloc: momentform-2-apres -->

```tsx
  const formStyles = useThemedStyles(makeFormStyles);
  const { showSnackbar, userTimezone } = useAppStore();
  // The colour of the card (sheet 043): the form takes it too, as a preview
  const [color, setColor] = useState<ColorId | null>(null);
  const accent = itemColorOf(palette, color, 'moment');

  const [title, setTitle] = useState('');
```

#### `src/features/create/TodoForm.tsx`


Changement 1 sur 2. Chercher :

<!-- bloc: todoform-1-avant -->

```tsx
  type MoreFieldId,
} from '@/constants/item-forms';
import { itemColorOf } from '@/constants/item-kinds';
import type { SwatchId } from '@/constants/color-themes';
import { CardColorField } from '@/components/create/form/CardColorField';
import { Radius, Spacing } from '@/constants/theme';
import type { Person, Reminder, ReminderPriority, TaskStatus } from '@/domain/entities';
```

Remplacer par :

<!-- bloc: todoform-1-apres -->

```tsx
  type MoreFieldId,
} from '@/constants/item-forms';
import { itemColorOf } from '@/constants/item-kinds';
import type { ColorId } from '@/constants/color-themes';
import { CardColorField } from '@/components/create/form/CardColorField';
import { Radius, Spacing } from '@/constants/theme';
import type { Person, Reminder, ReminderPriority, TaskStatus } from '@/domain/entities';
```

Changement 2 sur 2. Chercher :

<!-- bloc: todoform-2-avant -->

```tsx
  const formStyles = useThemedStyles(makeFormStyles);
  const { showSnackbar } = useAppStore();
  // The colour of the card (sheet 043): the form takes it too, as a preview
  const [color, setColor] = useState<SwatchId | null>(null);
  const accent = itemColorOf(palette, color, 'todo');

  const today = format(new Date(), 'yyyy-MM-dd');
```

Remplacer par :

<!-- bloc: todoform-2-apres -->

```tsx
  const formStyles = useThemedStyles(makeFormStyles);
  const { showSnackbar } = useAppStore();
  // The colour of the card (sheet 043): the form takes it too, as a preview
  const [color, setColor] = useState<ColorId | null>(null);
  const accent = itemColorOf(palette, color, 'todo');

  const today = format(new Date(), 'yyyy-MM-dd');
```

#### `src/app/(tabs)/index.tsx`


Changement 1 sur 1. Chercher :

<!-- bloc: index-1-avant -->

```tsx
import { isDayOverloaded, nowQueue, tasksToLighten } from '@/domain/rules/now-rules';
import { useNowActions } from '@/features/now/use-now-actions';
import { makeTodayStyles } from '@/styles/tabs/today-styles';
import type { SwatchId } from '@/constants/color-themes';

type ScreenState = 'loading' | 'content' | 'error';

/** The colour chosen for the card of a feed item (sheet 043), if any. */
function cardColorOf(item: TimelineItem): SwatchId | undefined {
  return (item.raw as { color?: SwatchId } | undefined)?.color;
}

interface TimelineItem {
```

Remplacer par :

<!-- bloc: index-1-apres -->

```tsx
import { isDayOverloaded, nowQueue, tasksToLighten } from '@/domain/rules/now-rules';
import { useNowActions } from '@/features/now/use-now-actions';
import { makeTodayStyles } from '@/styles/tabs/today-styles';
import type { ColorId } from '@/constants/color-themes';

type ScreenState = 'loading' | 'content' | 'error';

/** The colour chosen for the card of a feed item (sheet 043), if any. */
function cardColorOf(item: TimelineItem): ColorId | undefined {
  return (item.raw as { color?: ColorId } | undefined)?.color;
}

interface TimelineItem {
```


### Étape 4 — Ranger la bibliothèque (051, 052)

**Pourquoi** : La migration 46 ajoute la colonne `color_library` aux réglages (vide : aucune couleur à toi, comme avant). Le dépôt la lit et l'écrit en JSON, la sauvegarde l'emporte, le store la garde (`colorLibrary`) et `_layout` la recharge au démarrage.

Repère (Ctrl+F) : la première ligne de chaque bloc « Chercher ». Le script `appliquer-fiche-050.js` fait tous ces changements d'un coup, et refuse d'écrire si un bloc ne se trouve pas exactement une fois.

#### `src/database/migrations.ts`


Changement 1 sur 1. Chercher :

<!-- bloc: migrations-1-avant -->

```ts
      ALTER TABLE events ADD COLUMN color TEXT;
    `,
  },
];

```

Remplacer par :

<!-- bloc: migrations-1-apres -->

```ts
      ALTER TABLE events ADD COLUMN color TEXT;
    `,
  },
  {
    version: 46,
    name: 'add_color_library',
    sql: `
      -- Les couleurs et les themes de l utilisateur (fiches 051 et 052). Vide : aucun, comme avant.
      ALTER TABLE settings ADD COLUMN color_library TEXT;
    `,
  },
];

```

#### `src/repositories/settings-repository.ts`


Changement 1 sur 3. Chercher :

<!-- bloc: settings-repository-1-avant -->

```ts
import { alertDefaultsOf, alertDefaultsText } from '../domain/rules/notification-level-rules';
import { planningPrefsOf, planningPrefsText } from '../domain/rules/planning-settings-rules';
import { soundPrefsOf, soundPrefsText } from '../domain/rules/sound-rules';
import { parseColorChoice } from '../constants/color-themes';

const VALID_APPEARANCE_MODES: ReadonlySet<AppearanceMode> = new Set(['system', 'light', 'dark', 'neutral']);
const VALID_MASCOT_PRESENCE: ReadonlySet<string> = new Set<MascotPresence>(['full', 'discreet', 'off']);
```

Remplacer par :

<!-- bloc: settings-repository-1-apres -->

```ts
import { alertDefaultsOf, alertDefaultsText } from '../domain/rules/notification-level-rules';
import { planningPrefsOf, planningPrefsText } from '../domain/rules/planning-settings-rules';
import { soundPrefsOf, soundPrefsText } from '../domain/rules/sound-rules';
import { parseColorChoice, parseColorLibrary } from '../constants/color-themes';

const VALID_APPEARANCE_MODES: ReadonlySet<AppearanceMode> = new Set(['system', 'light', 'dark', 'neutral']);
const VALID_MASCOT_PRESENCE: ReadonlySet<string> = new Set<MascotPresence>(['full', 'discreet', 'off']);
```

Changement 2 sur 3. Chercher :

<!-- bloc: settings-repository-2-avant -->

```ts
    ambientBackground: (row.ambient_background as number | null | undefined) !== 0,
    // Junix unless chosen (sheet 042): empty for the settings made before
    colorChoice: parseColorChoice(row.color_theme as string | null | undefined),
    appearanceDark: row.appearance_dark !== undefined ? (row.appearance_dark as number) === 1 : true,
    mascotPresence: validOr(row.mascot_presence, VALID_MASCOT_PRESENCE, DEFAULT_MASCOT_SETTINGS.presence),
    mascotAddress: validOr(row.mascot_address, VALID_MASCOT_ADDRESS, DEFAULT_MASCOT_SETTINGS.address),
```

Remplacer par :

<!-- bloc: settings-repository-2-apres -->

```ts
    ambientBackground: (row.ambient_background as number | null | undefined) !== 0,
    // Junix unless chosen (sheet 042): empty for the settings made before
    colorChoice: parseColorChoice(row.color_theme as string | null | undefined),
    // None unless made (sheets 051 and 052): empty for the settings made before
    colorLibrary: parseColorLibrary(row.color_library as string | null | undefined),
    appearanceDark: row.appearance_dark !== undefined ? (row.appearance_dark as number) === 1 : true,
    mascotPresence: validOr(row.mascot_presence, VALID_MASCOT_PRESENCE, DEFAULT_MASCOT_SETTINGS.presence),
    mascotAddress: validOr(row.mascot_address, VALID_MASCOT_ADDRESS, DEFAULT_MASCOT_SETTINGS.address),
```

Changement 3 sur 3. Chercher :

<!-- bloc: settings-repository-3-avant -->

```ts
      setClauses.push('color_theme = ?');
      values.push(JSON.stringify(params.colorChoice));
    }
    if (params.hapticsEnabled !== undefined) {
      setClauses.push('haptics_enabled = ?');
      values.push(params.hapticsEnabled ? 1 : 0);
```

Remplacer par :

<!-- bloc: settings-repository-3-apres -->

```ts
      setClauses.push('color_theme = ?');
      values.push(JSON.stringify(params.colorChoice));
    }
    if (params.colorLibrary !== undefined) {
      setClauses.push('color_library = ?');
      values.push(JSON.stringify(params.colorLibrary));
    }
    if (params.hapticsEnabled !== undefined) {
      setClauses.push('haptics_enabled = ?');
      values.push(params.hapticsEnabled ? 1 : 0);
```

#### `src/services/backup-service.ts`


Changement 1 sur 1. Chercher :

<!-- bloc: backup-service-1-avant -->

```ts
  planning_blocks: ['id', 'schedule_id', 'label', 'type', 'day_of_week', 'start_time', 'end_time', 'color', 'created_at', 'updated_at'],
  interactions: ['id', 'person_id', 'type', 'occurred_at', 'notes', 'reminder_id', 'task_id', 'event_id', 'created_at'],
  suggestions: ['id', 'type', 'status', 'title', 'explanation', 'target_id', 'target_type', 'proposed_data', 'generated_at', 'expires_at', 'decided_at', 'created_at'],
  settings: ['id', 'display_name', 'timezone', 'onboarding_completed', 'notifications_enabled', 'forgotten_contact_threshold_days', 'end_of_day_hour', 'morning_briefing_hour', 'appearance_dark', 'appearance_mode', 'mascot_presence', 'mascot_address', 'mascot_proposals', 'mascot_briefings', 'language', 'notification_sound_enabled', 'haptics_enabled', 'quiet_hours_start', 'quiet_hours_end', 'alert_levels', 'planning_prefs', 'sound_prefs', 'ambient_background', 'color_theme', 'created_at', 'updated_at'],
  sanctum_notes: ['id', 'title', 'content', 'folder', 'created_at', 'updated_at'],
};

```

Remplacer par :

<!-- bloc: backup-service-1-apres -->

```ts
  planning_blocks: ['id', 'schedule_id', 'label', 'type', 'day_of_week', 'start_time', 'end_time', 'color', 'created_at', 'updated_at'],
  interactions: ['id', 'person_id', 'type', 'occurred_at', 'notes', 'reminder_id', 'task_id', 'event_id', 'created_at'],
  suggestions: ['id', 'type', 'status', 'title', 'explanation', 'target_id', 'target_type', 'proposed_data', 'generated_at', 'expires_at', 'decided_at', 'created_at'],
  settings: ['id', 'display_name', 'timezone', 'onboarding_completed', 'notifications_enabled', 'forgotten_contact_threshold_days', 'end_of_day_hour', 'morning_briefing_hour', 'appearance_dark', 'appearance_mode', 'mascot_presence', 'mascot_address', 'mascot_proposals', 'mascot_briefings', 'language', 'notification_sound_enabled', 'haptics_enabled', 'quiet_hours_start', 'quiet_hours_end', 'alert_levels', 'planning_prefs', 'sound_prefs', 'ambient_background', 'color_theme', 'color_library', 'created_at', 'updated_at'],
  sanctum_notes: ['id', 'title', 'content', 'folder', 'created_at', 'updated_at'],
};

```

#### `src/store/app-store.ts`


Changement 1 sur 3. Chercher :

<!-- bloc: app-store-1-avant -->

```ts

import { create } from 'zustand';
import { AppearanceMode } from '@/domain/entities';
import { DEFAULT_COLOR_CHOICE, type ColorChoice } from '@/constants/color-themes';
import type { AppLanguage, LanguageSetting } from '@/domain/rules/language-rules';

// ─── Snackbar (undo de suppression, confirmations) ────────────────────────────
```

Remplacer par :

<!-- bloc: app-store-1-apres -->

```ts

import { create } from 'zustand';
import { AppearanceMode } from '@/domain/entities';
import { DEFAULT_COLOR_CHOICE, EMPTY_COLOR_LIBRARY, type ColorChoice, type ColorLibrary } from '@/constants/color-themes';
import type { AppLanguage, LanguageSetting } from '@/domain/rules/language-rules';

// ─── Snackbar (undo de suppression, confirmations) ────────────────────────────
```

Changement 2 sur 3. Chercher :

<!-- bloc: app-store-2-avant -->

```ts
  /** The colour theme and the colours changed by hand (sheet 042). */
  colorChoice: ColorChoice;
  setColorChoice: (choice: ColorChoice) => void;

  // Langue : le choix de la personne, et la langue qui en résulte (celle du téléphone sur « auto »)
  languageSetting: LanguageSetting;
```

Remplacer par :

<!-- bloc: app-store-2-apres -->

```ts
  /** The colour theme and the colours changed by hand (sheet 042). */
  colorChoice: ColorChoice;
  setColorChoice: (choice: ColorChoice) => void;
  /** The user's own colours and themes (sheets 051 and 052). */
  colorLibrary: ColorLibrary;
  setColorLibrary: (library: ColorLibrary) => void;

  // Langue : le choix de la personne, et la langue qui en résulte (celle du téléphone sur « auto »)
  languageSetting: LanguageSetting;
```

Changement 3 sur 3. Chercher :

<!-- bloc: app-store-3-avant -->

```ts
  setAmbientBackground: (on) => set({ ambientBackground: on }),
  colorChoice: DEFAULT_COLOR_CHOICE,
  setColorChoice: (choice) => set({ colorChoice: choice }),

  // Langue
  languageSetting: 'auto',
```

Remplacer par :

<!-- bloc: app-store-3-apres -->

```ts
  setAmbientBackground: (on) => set({ ambientBackground: on }),
  colorChoice: DEFAULT_COLOR_CHOICE,
  setColorChoice: (choice) => set({ colorChoice: choice }),
  colorLibrary: EMPTY_COLOR_LIBRARY,
  setColorLibrary: (library) => set({ colorLibrary: library }),

  // Langue
  languageSetting: 'auto',
```

#### `src/app/_layout.tsx`


Changement 1 sur 1. Chercher :

<!-- bloc: -layout-1-avant -->

```tsx
        useAppStore.getState().setReduceTransparency(settings.reduceTransparency);
        useAppStore.getState().setAmbientBackground(settings.ambientBackground !== false);
        if (settings.colorChoice) useAppStore.getState().setColorChoice(settings.colorChoice);

        // 3. Initialiser les notifications (handler + canal Android)
        //    Isolé pour ne jamais bloquer le démarrage si expo-notifications est limité dans Expo Go
```

Remplacer par :

<!-- bloc: -layout-1-apres -->

```tsx
        useAppStore.getState().setReduceTransparency(settings.reduceTransparency);
        useAppStore.getState().setAmbientBackground(settings.ambientBackground !== false);
        if (settings.colorChoice) useAppStore.getState().setColorChoice(settings.colorChoice);
        if (settings.colorLibrary) useAppStore.getState().setColorLibrary(settings.colorLibrary);

        // 3. Initialiser les notifications (handler + canal Android)
        //    Isolé pour ne jamais bloquer le démarrage si expo-notifications est limité dans Expo Go
```


### Étape 5 — Les calculs du sélecteur (050, 051)

**Pourquoi** : Fichier pur, testé seul : `hsvToHex` et `hexToHsv` (la teinte n'est pas arrondie, sinon un aller-retour change le code), `hueColor` pour le fond du carré, `readabilityOf` pour la phrase de l'aperçu, et `quickThemes` : les 3 thèmes de la page, celui en cours d'abord, et combien « + » en ouvre.

Repère (Ctrl+F) : la première ligne de chaque bloc « Chercher ». Le script `appliquer-fiche-050.js` fait tous ces changements d'un coup, et refuse d'écrire si un bloc ne se trouve pas exactement une fois.

#### `src/domain/rules/color-picker-rules.ts`

Fichier nouveau, en entier :

<!-- bloc: new-color-picker-rules -->

```ts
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
```


### Étape 6 — La fenêtre du bas (050)

**Pourquoi** : Un `Modal` transparent qui glisse du bas : un fond sombre qui ferme au toucher, une poignée, un titre, une croix, et le contenu dans un défilement (88 % de la hauteur au plus). Le bouton retour d'Android la ferme aussi.

Repère (Ctrl+F) : la première ligne de chaque bloc « Chercher ». Le script `appliquer-fiche-050.js` fait tous ces changements d'un coup, et refuse d'écrire si un bloc ne se trouve pas exactement une fois.

#### `src/components/settings/BottomSheet.tsx`

Fichier nouveau, en entier :

<!-- bloc: new-bottomsheet -->

```tsx
/**
 * BottomSheet: a window that rises from the bottom (sheet 050), for the themes, « Personnaliser »,
 * a new colour and a new theme. A title, a close button, the content in a scroll view; touching
 * outside or the back button closes it. Opaque, like the other sheets of the app.
 */

import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { ThemePalette } from '@/constants/palettes';
import { Spacing, Typography } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useThemedStyles } from '@/hooks/use-themed-styles';
import { useT } from '@/i18n';

interface BottomSheetProps {
  visible: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  testID?: string;
}

export function BottomSheet({ visible, title, onClose, children, testID }: BottomSheetProps) {
  const t = useT();
  const insets = useSafeAreaInsets();
  const { palette } = useTheme();
  const styles = useThemedStyles(makeStyles);

  return (
    <Modal visible={visible} transparent animationType="slide" statusBarTranslucent onRequestClose={onClose}>
      <KeyboardAvoidingView style={styles.overlay} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <TouchableOpacity
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel={t('common.close')}
        />
        <View style={[styles.sheet, { paddingBottom: insets.bottom + Spacing.lg }]} accessibilityViewIsModal testID={testID}>
          <View style={styles.handle} />
          <View style={styles.header}>
            <Text style={styles.title} accessibilityRole="header">
              {title}
            </Text>
            <TouchableOpacity
              onPress={onClose}
              style={styles.close}
              accessibilityRole="button"
              accessibilityLabel={t('common.close')}
              testID={testID ? `${testID}-close` : undefined}
            >
              <Ionicons name="close" size={22} color={palette.onSurface.variant} />
            </TouchableOpacity>
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            {children}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function makeStyles(theme: ThemePalette) {
  return StyleSheet.create({
    overlay: {
      flex: 1,
      justifyContent: 'flex-end',
      backgroundColor: 'rgba(0, 0, 0, 0.55)',
    },
    sheet: {
      maxHeight: '88%',
      backgroundColor: theme.surface.container,
      borderTopLeftRadius: 28,
      borderTopRightRadius: 28,
      borderWidth: 1,
      borderColor: theme.glass.nav.borderColor,
      paddingHorizontal: Spacing.lg,
      paddingTop: Spacing.sm,
    },
    handle: {
      alignSelf: 'center',
      width: 40,
      height: 4,
      borderRadius: 2,
      backgroundColor: theme.outline.variant,
      marginBottom: Spacing.sm,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: Spacing.sm,
    },
    title: {
      ...Typography.titleLarge,
      color: theme.onSurface.primary,
      flex: 1,
    },
    close: {
      width: 44,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: -Spacing.sm,
    },
  });
}
```


### Étape 7 — Le sélecteur de couleur (051)

**Pourquoi** : Le carré : la teinte en fond, un dégradé blanc → transparent de gauche à droite, un dégradé transparent → noir de haut en bas ; toucher ou glisser donne la saturation et la valeur (`locationX`, `locationY`). La barre : les teintes de 0 à 360. Le champ du code se lit avec `normalizeHex` ; un code valide replace le carré et la barre. L'aperçu montre un bouton et un lien en clair et en sombre, avec les tons que Junix utilisera vraiment, et la phrase de `readabilityOf`.

Repère (Ctrl+F) : la première ligne de chaque bloc « Chercher ». Le script `appliquer-fiche-050.js` fait tous ces changements d'un coup, et refuse d'écrire si un bloc ne se trouve pas exactement une fois.

#### `src/components/settings/ColorPickerPanel.tsx`

Fichier nouveau, en entier :

<!-- bloc: new-colorpickerpanel -->

```tsx
/**
 * ColorPickerPanel: a colour of the user (sheet 051), like the pickers of code editors, made for
 * the finger. A square (left to right: intensity, bottom to top: lightness) on the hue of the bar
 * under it, and the code '#RRGGBB': touching the square or the bar writes the code, typing a code
 * moves the square and the bar. Under it, what Junix makes of the colour in light and in dark, so
 * that texts stay readable, and one sentence saying what was adjusted. It is the content of the
 * colours window: the window stays open and only its content changes, which works on every phone.
 */

import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, View, type GestureResponderEvent, type LayoutChangeEvent } from 'react-native';

import { Button } from '@/components/ui/Button';
import { normalizeHex, swatchFor, type HexColor } from '@/constants/color-themes';
import type { ThemePalette } from '@/constants/palettes';
import { Radius, Spacing, Typography } from '@/constants/theme';
import { hexToHsv, hsvToHex, hueColor, readabilityOf, type Hsv } from '@/domain/rules/color-picker-rules';
import { useThemedStyles } from '@/hooks/use-themed-styles';
import { useT, type MessageKey } from '@/i18n';

const NOTE_KEYS: Record<ReturnType<typeof readabilityOf>, MessageKey> = {
  keptAsIs: 'colorPicker.keptAsIs',
  darkened: 'colorPicker.darkened',
  lightened: 'colorPicker.lightened',
  both: 'colorPicker.both',
};

const START: HexColor = '#C2185B';

interface ColorPickerPanelProps {
  /** The colour to change, or undefined for a new one. */
  initial?: HexColor;
  onSave: (hex: HexColor) => void;
}

/** The title of the window while it shows this panel. */
export const colorPickerTitleKey = (editing: boolean): MessageKey => (editing ? 'colorPicker.editTitle' : 'colorPicker.title');

export function ColorPickerPanel({ initial, onSave }: ColorPickerPanelProps) {
  const t = useT();
  const styles = useThemedStyles(makeStyles);
  const [hsv, setHsv] = useState<Hsv>(() => hexToHsv(initial ?? START));
  const [code, setCode] = useState<string>(initial ?? START);
  const [codeError, setCodeError] = useState(false);
  const [square, setSquare] = useState({ width: 1, height: 1 });
  const [bar, setBar] = useState(1);

  const hex = hsvToHex(hsv);
  const swatch = swatchFor(hex);

  const pickSquare = (event: GestureResponderEvent) => {
    const { locationX, locationY } = event.nativeEvent;
    const next = {
      h: hsv.h,
      s: Math.min(1, Math.max(0, locationX / square.width)),
      v: 1 - Math.min(1, Math.max(0, locationY / square.height)),
    };
    setHsv(next);
    setCode(hsvToHex(next));
    setCodeError(false);
  };
  const pickHue = (event: GestureResponderEvent) => {
    const h = Math.round(Math.min(359, Math.max(0, (event.nativeEvent.locationX / bar) * 359)));
    const next = { ...hsv, h };
    setHsv(next);
    setCode(hsvToHex(next));
    setCodeError(false);
  };
  const typeCode = (text: string) => {
    setCode(text);
    const typed = normalizeHex(text);
    setCodeError(!typed);
    if (typed) setHsv(hexToHsv(typed));
  };

  const responder = (pick: (event: GestureResponderEvent) => void) => ({
    onStartShouldSetResponder: () => true,
    onMoveShouldSetResponder: () => true,
    onResponderTerminationRequest: () => false,
    onResponderGrant: pick,
    onResponderMove: pick,
  });

  return (
    <View testID="color-picker-panel">
      <View
        style={[styles.square, { backgroundColor: hueColor(hsv.h) }]}
        onLayout={(event: LayoutChangeEvent) => setSquare(event.nativeEvent.layout)}
        accessible
        accessibilityLabel={t('colorPicker.area')}
        testID="color-picker-square"
        {...responder(pickSquare)}
      >
        <LinearGradient pointerEvents="none" colors={['#FFFFFF', 'rgba(255,255,255,0)']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />
        <LinearGradient pointerEvents="none" colors={['rgba(0,0,0,0)', '#000000']} start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }} style={StyleSheet.absoluteFill} />
        <View
          pointerEvents="none"
          style={[styles.knob, { left: hsv.s * square.width - 11, top: (1 - hsv.v) * square.height - 11, backgroundColor: hex }]}
        />
      </View>

      <View
        style={styles.bar}
        onLayout={(event: LayoutChangeEvent) => setBar(event.nativeEvent.layout.width)}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={t('colorPicker.hue')}
        accessibilityValue={{ min: 0, max: 359, now: Math.round(hsv.h) }}
        testID="color-picker-hue"
        {...responder(pickHue)}
      >
        <LinearGradient
          pointerEvents="none"
          colors={['#FF0000', '#FFFF00', '#00FF00', '#00FFFF', '#0000FF', '#FF00FF', '#FF0000']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[StyleSheet.absoluteFill, styles.barFill]}
        />
        <View pointerEvents="none" style={[styles.barKnob, { left: (hsv.h / 359) * bar - 4 }]} />
      </View>

      <View style={styles.codeRow}>
        <View style={[styles.big, { backgroundColor: hex }]} />
        <TextInput
          value={code}
          onChangeText={typeCode}
          autoCapitalize="characters"
          autoCorrect={false}
          maxLength={7}
          style={styles.code}
          accessibilityLabel={t('colorPicker.code')}
          testID="color-picker-code"
        />
      </View>
      {codeError ? <Text style={styles.error}>{t('colorPicker.codeError')}</Text> : null}

      <Text style={styles.label}>{t('colorPicker.preview')}</Text>
      <View style={styles.previews}>
        <View style={[styles.preview, styles.previewLight]}>
          <Text style={styles.previewTitle}>{t('colorPicker.light')}</Text>
          <View style={styles.previewRow}>
            <View style={[styles.chip, { backgroundColor: swatch.light.gradient[0] }]}>
              <Text style={[styles.chipText, { color: swatch.light.on }]}>{t('settingsScreen.sampleButton')}</Text>
            </View>
            <Text style={[styles.link, { color: swatch.light.default }]}>{t('colorPicker.link')}</Text>
          </View>
        </View>
        <View style={[styles.preview, styles.previewDark]}>
          <Text style={[styles.previewTitle, styles.previewTitleDark]}>{t('colorPicker.dark')}</Text>
          <View style={styles.previewRow}>
            <View style={[styles.chip, { backgroundColor: swatch.dark.default }]}>
              <Text style={[styles.chipText, { color: swatch.dark.on }]}>{t('settingsScreen.sampleButton')}</Text>
            </View>
            <Text style={[styles.link, { color: swatch.dark.default }]}>{t('colorPicker.link')}</Text>
          </View>
        </View>
      </View>
      <Text style={styles.note} testID="color-picker-note">
        {t(NOTE_KEYS[readabilityOf(hex)])}
      </Text>

      <Button
        label={t(initial ? 'colorPicker.save' : 'colorPicker.add')}
        onPress={() => onSave(hex)}
        variant="primary"
        size="md"
        testID="color-picker-save"
      />
    </View>
  );
}

function makeStyles(theme: ThemePalette) {
  return StyleSheet.create({
    square: {
      height: 170,
      borderRadius: Radius.lg,
      overflow: 'hidden',
    },
    knob: {
      position: 'absolute',
      width: 22,
      height: 22,
      borderRadius: 11,
      borderWidth: 3,
      borderColor: '#FFFFFF',
    },
    bar: {
      height: 28,
      marginTop: Spacing.md,
      justifyContent: 'center',
    },
    barFill: {
      borderRadius: 14,
    },
    barKnob: {
      position: 'absolute',
      top: 0,
      width: 8,
      height: 28,
      borderRadius: 4,
      borderWidth: 2,
      borderColor: '#FFFFFF',
      backgroundColor: 'rgba(0,0,0,0.15)',
    },
    codeRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.sm,
      marginTop: Spacing.md,
    },
    big: {
      width: 44,
      height: 44,
      borderRadius: 22,
    },
    code: {
      flex: 1,
      minHeight: 44,
      borderRadius: Radius.md,
      borderWidth: 1,
      borderColor: theme.outline.variant,
      paddingHorizontal: Spacing.md,
      color: theme.onSurface.primary,
      fontSize: 16,
      fontFamily: 'monospace',
    },
    error: {
      ...Typography.bodySmall,
      color: theme.error.default,
      marginTop: 4,
    },
    label: {
      ...Typography.labelMedium,
      color: theme.onSurface.variant,
      marginTop: Spacing.md,
      marginBottom: Spacing.xs,
    },
    previews: {
      flexDirection: 'row',
      gap: Spacing.sm,
    },
    preview: {
      flex: 1,
      borderRadius: Radius.md,
      padding: Spacing.sm,
      gap: 4,
    },
    previewLight: {
      backgroundColor: '#FBF7F2',
      borderWidth: 1,
      borderColor: '#EDE5DC',
    },
    previewDark: {
      backgroundColor: '#1A1A1C',
    },
    previewTitle: {
      ...Typography.labelSmall,
      color: '#6E625A',
    },
    previewTitleDark: {
      color: '#B3AAA2',
    },
    previewRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.sm,
    },
    chip: {
      borderRadius: Radius.sm,
      paddingHorizontal: Spacing.sm,
      paddingVertical: 4,
    },
    chipText: {
      ...Typography.labelMedium,
      fontWeight: '600',
    },
    link: {
      ...Typography.labelMedium,
      textDecorationLine: 'underline',
    },
    note: {
      ...Typography.bodySmall,
      color: theme.onSurface.variant,
      marginTop: Spacing.sm,
      marginBottom: Spacing.md,
    },
  });
}
```


### Étape 8 — L'éditeur de thème (052)

**Pourquoi** : Un nom (24 signes au plus, obligatoire), puis trois lignes — principale, « À faire », « Moment » — qui s'ouvrent sur toutes les couleurs, les tiennes comprises ; un aperçu du bouton et des deux étiquettes. Un nouveau thème part des couleurs en cours.

Repère (Ctrl+F) : la première ligne de chaque bloc « Chercher ». Le script `appliquer-fiche-050.js` fait tous ces changements d'un coup, et refuse d'écrire si un bloc ne se trouve pas exactement une fois.

#### `src/components/settings/ThemeEditorPanel.tsx`

Fichier nouveau, en entier :

<!-- bloc: new-themeeditorpanel -->

```tsx
/**
 * ThemeEditorPanel: a theme of the user (sheet 052). A name, three colours chosen among the 14 of
 * Junix and the user's own, and a preview in the colours of the theme (a button, « À faire »,
 * « Moment », the tab bar). « Enregistrer et appliquer » keeps it in « Mes thèmes » and applies it.
 * It is the content of the colours window, like the colour picker.
 */

import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import {
  colorLabel,
  MAX_THEME_NAME,
  newCustomThemeId,
  swatchFor,
  SWATCH_IDS,
  type ColorId,
  type CustomTheme,
  type ThemeColors,
} from '@/constants/color-themes';
import type { ThemePalette } from '@/constants/palettes';
import { Radius, Spacing, Typography } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useThemedStyles } from '@/hooks/use-themed-styles';
import { useT, type MessageKey } from '@/i18n';
import { useAppStore } from '@/store/app-store';

type Slot = keyof ThemeColors;
const SLOTS: readonly { slot: Slot; labelKey: MessageKey }[] = [
  { slot: 'primary', labelKey: 'settingsScreen.mainColor' },
  { slot: 'todo', labelKey: 'settingsScreen.todoColor' },
  { slot: 'moment', labelKey: 'settingsScreen.momentColor' },
];

interface ThemeEditorPanelProps {
  /** The theme to change, or undefined for a new one (it starts from the colours in use). */
  initial?: CustomTheme;
  start: ThemeColors;
  onSave: (theme: CustomTheme) => void;
}

export function ThemeEditorPanel({ initial, start, onSave }: ThemeEditorPanelProps) {
  const t = useT();
  const { palette } = useTheme();
  const styles = useThemedStyles(makeStyles);
  const mine = useAppStore(state => state.colorLibrary.colors);
  const [name, setName] = useState(initial?.name ?? '');
  const [colors, setColors] = useState<ThemeColors>(() =>
    initial ? { primary: initial.primary, todo: initial.todo, moment: initial.moment } : start
  );
  const [open, setOpen] = useState<Slot | null>(null);
  const [nameMissing, setNameMissing] = useState(false);

  const tone = (id: ColorId) => swatchFor(id)[palette.mode];
  const ids: ColorId[] = [...SWATCH_IDS, ...mine];

  const save = () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setNameMissing(true);
      return;
    }
    onSave({ id: initial?.id ?? newCustomThemeId(), name: trimmed.slice(0, MAX_THEME_NAME), ...colors });
  };

  return (
    <View testID="theme-editor-panel">
      <Text style={styles.label}>{t('themeEditor.name')}</Text>
      <TextInput
        value={name}
        onChangeText={text => {
          setName(text);
          if (text.trim()) setNameMissing(false);
        }}
        placeholder={t('themeEditor.namePlaceholder')}
        placeholderTextColor={palette.onSurface.disabled}
        maxLength={MAX_THEME_NAME}
        style={styles.input}
        accessibilityLabel={t('themeEditor.name')}
        testID="theme-editor-name"
      />
      {nameMissing ? <Text style={styles.error}>{t('themeEditor.nameMissing')}</Text> : null}

      <Text style={styles.label}>{t('themeEditor.colors')}</Text>
      {SLOTS.map(({ slot, labelKey }) => {
        const expanded = open === slot;
        return (
          <View key={slot} style={styles.slot}>
            <TouchableOpacity
              style={styles.slotRow}
              onPress={() => setOpen(expanded ? null : slot)}
              accessibilityRole="button"
              accessibilityState={{ expanded }}
              accessibilityLabel={`${t(labelKey)}, ${colorLabel(colors[slot], t)}`}
              testID={`theme-editor-slot-${slot}`}
            >
              <Text style={styles.slotLabel}>{t(labelKey)}</Text>
              <Text style={styles.slotValue}>{colorLabel(colors[slot], t)}</Text>
              <View style={[styles.slotDot, { backgroundColor: tone(colors[slot]).default }]} />
              <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={18} color={palette.onSurface.variant} />
            </TouchableOpacity>
            {expanded ? (
              <View style={styles.swatches} accessibilityRole="radiogroup" accessibilityLabel={t(labelKey)}>
                {ids.map(id => {
                  const selected = colors[slot] === id;
                  return (
                    <TouchableOpacity
                      key={id}
                      style={styles.swatchTouch}
                      onPress={() => setColors(current => ({ ...current, [slot]: id }))}
                      accessibilityRole="radio"
                      accessibilityState={{ selected }}
                      accessibilityLabel={colorLabel(id, t)}
                      testID={`theme-editor-${slot}-${id}`}
                    >
                      <View style={[styles.swatch, { backgroundColor: tone(id).default }, selected && styles.swatchActive]}>
                        {selected ? <Ionicons name="checkmark" size={16} color={tone(id).on} /> : null}
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            ) : null}
          </View>
        );
      })}

      <Text style={styles.label}>{t('settingsScreen.colorPreview')}</Text>
      <View style={styles.preview}>
        <View style={styles.previewRow}>
          <View style={[styles.chip, { backgroundColor: tone(colors.primary).gradient[0] }]}>
            <Text style={[styles.chipText, { color: palette.mode === 'light' ? tone(colors.primary).on : '#FFFFFF' }]}>
              {t('settingsScreen.sampleButton')}
            </Text>
          </View>
          <View style={[styles.tag, { borderColor: tone(colors.todo).default }]}>
            <Text style={[styles.tagText, { color: tone(colors.todo).default }]}>{t('settingsScreen.todoColor')}</Text>
          </View>
          <View style={[styles.tag, { borderColor: tone(colors.moment).default }]}>
            <Text style={[styles.tagText, { color: tone(colors.moment).default }]}>{t('settingsScreen.momentColor')}</Text>
          </View>
        </View>
        <View style={styles.tabs}>
          <Ionicons name="home" size={20} color={tone(colors.primary).default} />
          <Ionicons name="checkbox-outline" size={20} color={palette.onSurface.variant} />
          <Ionicons name="calendar-outline" size={20} color={palette.onSurface.variant} />
          <Ionicons name="people-outline" size={20} color={palette.onSurface.variant} />
        </View>
      </View>

      <Button label={t('themeEditor.save')} onPress={save} variant="primary" size="md" testID="theme-editor-save" />
    </View>
  );
}

function makeStyles(theme: ThemePalette) {
  const line = theme.mode === 'light' ? theme.outline.variant : 'rgba(255, 255, 255, 0.10)';
  return StyleSheet.create({
    label: {
      ...Typography.labelMedium,
      color: theme.onSurface.variant,
      marginTop: Spacing.md,
      marginBottom: Spacing.xs,
    },
    input: {
      minHeight: 44,
      borderRadius: Radius.md,
      borderWidth: 1,
      borderColor: theme.outline.variant,
      paddingHorizontal: Spacing.md,
      color: theme.onSurface.primary,
      fontSize: 16,
    },
    error: {
      ...Typography.bodySmall,
      color: theme.error.default,
      marginTop: 4,
    },
    slot: {
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: line,
    },
    slotRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.sm,
      minHeight: 48,
    },
    slotLabel: {
      ...Typography.bodyMedium,
      color: theme.onSurface.primary,
      flex: 1,
    },
    slotValue: {
      ...Typography.bodySmall,
      color: theme.onSurface.variant,
    },
    slotDot: {
      width: 18,
      height: 18,
      borderRadius: 9,
    },
    swatches: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      paddingBottom: Spacing.sm,
    },
    swatchTouch: {
      width: 44,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
    },
    swatch: {
      width: 30,
      height: 30,
      borderRadius: 15,
      alignItems: 'center',
      justifyContent: 'center',
    },
    swatchActive: {
      borderWidth: 2,
      borderColor: theme.onSurface.primary,
    },
    preview: {
      borderRadius: Radius.md,
      borderWidth: 1,
      borderColor: line,
      padding: Spacing.sm,
      gap: Spacing.sm,
      marginBottom: Spacing.md,
    },
    previewRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.sm,
      flexWrap: 'wrap',
    },
    chip: {
      borderRadius: Radius.sm,
      paddingHorizontal: Spacing.md,
      paddingVertical: 6,
    },
    chipText: {
      ...Typography.labelMedium,
      fontWeight: '600',
    },
    tag: {
      borderRadius: Radius.sm,
      borderWidth: 1,
      paddingHorizontal: Spacing.sm,
      paddingVertical: 4,
    },
    tagText: {
      ...Typography.labelMedium,
    },
    tabs: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      paddingTop: Spacing.sm,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: line,
    },
  });
}
```


### Étape 9 — La page et la fenêtre des paramètres (050)

**Pourquoi** : `ColorThemePicker` est réécrit : sur la page, `quickThemes` (3 tuiles), la tuile « +N », la ligne « Personnaliser les couleurs » et « Revenir aux couleurs de Junix ». Une seule `BottomSheet` dont le contenu change : thèmes, personnaliser, sélecteur, éditeur ; la croix ramène du sélecteur à « Personnaliser » et de l'éditeur aux thèmes. L'appui long ouvre un petit menu en place (Modifier / Retirer). Dans `settings/index.tsx`, `handleColorLibrary` enregistre la bibliothèque (et le choix qui va avec) et revient à l'état d'avant si l'écriture échoue.

Repère (Ctrl+F) : la première ligne de chaque bloc « Chercher ». Le script `appliquer-fiche-050.js` fait tous ces changements d'un coup, et refuse d'écrire si un bloc ne se trouve pas exactement une fois.

#### `src/components/settings/ColorThemePicker.tsx`

Fichier réécrit, en entier :

<!-- bloc: all-colorthemepicker -->

```tsx
/**
 * ColorThemePicker: the colours of the settings (study 001, 16.11; sheets 042, 050 to 052).
 *
 * On the page, little: 3 themes (the one in use first) and « + », which opens every theme in a
 * window from the bottom, with a preview; then one line « Personnaliser les couleurs », which opens
 * its own window: the three colours as tabs, the 14 colours in three groups, and « Mes couleurs »
 * (sheet 051), with « + » for a colour typed or picked. In the themes window, « Mes thèmes »
 * (sheet 052), with « Créer ». A long press on one of the user's colours or themes shows « Modifier »
 * and « Retirer » under it. The whole app changes at once, which is the preview.
 * There is one window, and only its content changes: two windows one after the other stall on
 * some phones (and on the web, the first one stayed over the second).
 */

import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import {
  colorLabel,
  COLOR_THEME_IDS,
  COLOR_THEMES,
  customThemeChoice,
  DEFAULT_COLOR_CHOICE,
  isDefaultColorChoice,
  resolveThemeColors,
  swatchFor,
  SWATCH_GROUPS,
  withCustomColor,
  withCustomTheme,
  withoutCustomColor,
  withoutCustomTheme,
  type ColorChoice,
  type ColorId,
  type ColorLibrary,
  type CustomTheme,
  type HexColor,
  type ThemeColors,
} from '@/constants/color-themes';
import type { ThemePalette } from '@/constants/palettes';
import { Radius, Spacing, Typography } from '@/constants/theme';
import { quickThemes, type QuickTheme } from '@/domain/rules/color-picker-rules';
import { useTheme } from '@/hooks/use-theme';
import { useThemedStyles } from '@/hooks/use-themed-styles';
import { useT, type MessageKey } from '@/i18n';
import { BottomSheet } from './BottomSheet';
import { ColorPickerPanel, colorPickerTitleKey } from './ColorPickerPanel';
import { ThemeEditorPanel } from './ThemeEditorPanel';

type Slot = keyof ThemeColors;

const SLOTS: readonly { slot: Slot; labelKey: MessageKey }[] = [
  { slot: 'primary', labelKey: 'settingsScreen.mainColor' },
  { slot: 'todo', labelKey: 'settingsScreen.todoColor' },
  { slot: 'moment', labelKey: 'settingsScreen.momentColor' },
];

type Sheet = 'themes' | 'customize' | 'picker' | 'editor' | null;

interface ColorThemePickerProps {
  choice: ColorChoice;
  library: ColorLibrary;
  onChange: (choice: ColorChoice) => void;
  onLibraryChange: (library: ColorLibrary, choice?: ColorChoice) => void;
}

/** One colour changed by hand; back to the theme's own colour, it is no longer an exception. */
export function withSlot(choice: ColorChoice, slot: Slot, color: ColorId): ColorChoice {
  const next: { -readonly [K in keyof ColorChoice]: ColorChoice[K] } = { ...choice, [slot]: color };
  const theme = COLOR_THEMES[choice.theme as keyof typeof COLOR_THEMES];
  if (theme && theme[slot] === color) delete next[slot];
  return next;
}

/** The choice once a colour of the user is changed: every slot that used it takes the new one. */
function replaceColor(choice: ColorChoice, from: HexColor, to: HexColor): ColorChoice {
  const next: { -readonly [K in keyof ColorChoice]: ColorChoice[K] } = { ...choice };
  for (const { slot } of SLOTS) if (next[slot] === from) next[slot] = to;
  return next;
}

export function ColorThemePicker({ choice, library, onChange, onLibraryChange }: ColorThemePickerProps) {
  const t = useT();
  const { palette } = useTheme();
  const styles = useThemedStyles(makeColorThemePickerStyles);
  const [sheet, setSheet] = useState<Sheet>(null);
  const [slot, setSlot] = useState<Slot>('primary');
  const [editingColor, setEditingColor] = useState<HexColor | undefined>();
  const [editingTheme, setEditingTheme] = useState<CustomTheme | undefined>();
  // A long press on one of the user's colours or themes: its « Modifier » and « Retirer »
  const [menuColor, setMenuColor] = useState<HexColor | null>(null);
  const [menuTheme, setMenuTheme] = useState<CustomTheme | null>(null);
  const colors = resolveThemeColors(choice);
  const tone = (id: ColorId) => swatchFor(id)[palette.mode];
  const { shown, more } = quickThemes(choice, library);

  const title: MessageKey =
    sheet === 'themes'
      ? 'settingsScreen.themesTitle'
      : sheet === 'picker'
        ? colorPickerTitleKey(!!editingColor)
        : sheet === 'editor'
          ? editingTheme
            ? 'themeEditor.editTitle'
            : 'themeEditor.title'
          : 'settingsScreen.customize';

  const open = (next: Sheet) => {
    setMenuColor(null);
    setMenuTheme(null);
    setSheet(next);
  };

  const themeTile = (item: QuickTheme, compact: boolean) => {
    const id = item.kind === 'junix' ? item.id : item.theme.id;
    const trio: ThemeColors = item.kind === 'junix' ? COLOR_THEMES[item.id] : item.theme;
    const label = item.kind === 'junix' ? t(COLOR_THEMES[item.id].labelKey) : item.theme.name;
    const selected = choice.theme === id;
    return (
      <TouchableOpacity
        key={id}
        style={[styles.tile, compact ? styles.tileQuarter : styles.tileThird, selected && styles.tileActive]}
        onPress={() => {
          setMenuTheme(null);
          onChange(item.kind === 'junix' ? { theme: item.id } : customThemeChoice(item.theme));
        }}
        onLongPress={item.kind === 'mine' ? () => setMenuTheme(item.theme) : undefined}
        accessibilityRole="radio"
        accessibilityState={{ selected }}
        accessibilityLabel={label}
        testID={`color-theme-${id}`}
      >
        <View style={styles.dots}>
          {[trio.primary, trio.todo, trio.moment].map((swatch, index) => (
            <View key={index} style={[styles.dot, { backgroundColor: tone(swatch).default }]} />
          ))}
        </View>
        <Text style={[styles.tileText, selected && styles.tileTextActive]} numberOfLines={1}>
          {label}
        </Text>
      </TouchableOpacity>
    );
  };

  const swatchButton = (id: ColorId, onLongPress?: () => void) => {
    const selected = colors[slot] === id;
    return (
      <TouchableOpacity
        key={id}
        style={styles.swatchTouch}
        onPress={() => {
          setMenuColor(null);
          onChange(withSlot(choice, slot, id));
        }}
        onLongPress={onLongPress}
        accessibilityRole="radio"
        accessibilityState={{ selected }}
        accessibilityLabel={colorLabel(id, t)}
        testID={`color-${slot}-${id}`}
      >
        <View style={[styles.swatch, { backgroundColor: tone(id).default }, selected && styles.swatchActive]}>
          {selected ? <Ionicons name="checkmark" size={18} color={tone(id).on} /> : null}
        </View>
      </TouchableOpacity>
    );
  };

  const menu = (onEdit: () => void, onRemove: () => void, testID: string) => (
    <View style={styles.menu} testID={testID}>
      <TouchableOpacity style={styles.menuButton} onPress={onEdit} accessibilityRole="button" testID={`${testID}-edit`}>
        <Ionicons name="create-outline" size={18} color={palette.primary.default} />
        <Text style={styles.menuText}>{t('colorMenu.edit')}</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.menuButton} onPress={onRemove} accessibilityRole="button" testID={`${testID}-remove`}>
        <Ionicons name="trash-outline" size={18} color={palette.error.default} />
        <Text style={[styles.menuText, { color: palette.error.default }]}>{t('colorMenu.remove')}</Text>
      </TouchableOpacity>
    </View>
  );

  const reset = !isDefaultColorChoice(choice) ? (
    <TouchableOpacity style={styles.reset} onPress={() => onChange(DEFAULT_COLOR_CHOICE)} accessibilityRole="button" testID="color-reset">
      <Ionicons name="refresh" size={16} color={palette.primary.default} />
      <Text style={styles.resetText}>{t('settingsScreen.resetColors')}</Text>
    </TouchableOpacity>
  ) : null;

  return (
    <View style={styles.root}>
      <Text style={styles.label}>{t('settingsScreen.theme')}</Text>
      <View style={styles.grid} accessibilityRole="radiogroup" accessibilityLabel={t('settingsScreen.theme')}>
        {shown.map(item => themeTile(item, true))}
        <TouchableOpacity
          style={[styles.tile, styles.tileQuarter, styles.tileMore]}
          onPress={() => open('themes')}
          accessibilityRole="button"
          accessibilityLabel={t('settingsScreen.moreThemes', { count: shown.length + more })}
          testID="color-theme-more"
        >
          <Ionicons name="add" size={20} color={palette.primary.default} />
          <Text style={[styles.tileText, { color: palette.primary.default }]}>{`+${more}`}</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.slotRow} onPress={() => open('customize')} accessibilityRole="button" testID="color-customize">
        <Text style={styles.slotLabel}>{t('settingsScreen.customizeColors')}</Text>
        <View style={styles.dots}>
          {SLOTS.map(({ slot: each }) => (
            <View key={each} style={[styles.dot, { backgroundColor: tone(colors[each]).default }]} />
          ))}
        </View>
        <Ionicons name="chevron-forward" size={18} color={palette.onSurface.variant} />
      </TouchableOpacity>
      {reset}

      <BottomSheet
        visible={sheet !== null}
        title={t(title)}
        // Back from a new colour to « Personnaliser », from a new theme to the themes
        onClose={() => open(sheet === 'picker' ? 'customize' : sheet === 'editor' ? 'themes' : null)}
        testID="colors-sheet"
      >
        {/* Every theme, with a preview */}
        {sheet === 'themes' ? (
          <View testID="themes-panel">
            <View style={styles.preview}>
              <View style={[styles.chip, { backgroundColor: tone(colors.primary).gradient[0] }]}>
                <Text style={[styles.chipText, { color: palette.mode === 'light' ? tone(colors.primary).on : '#FFFFFF' }]}>
                  {t('settingsScreen.sampleButton')}
                </Text>
              </View>
              <View style={[styles.tag, { borderColor: tone(colors.todo).default }]}>
                <Text style={[styles.tagText, { color: tone(colors.todo).default }]}>{t('settingsScreen.todoColor')}</Text>
              </View>
              <View style={[styles.tag, { borderColor: tone(colors.moment).default }]}>
                <Text style={[styles.tagText, { color: tone(colors.moment).default }]}>{t('settingsScreen.momentColor')}</Text>
              </View>
            </View>
            <View style={styles.grid} accessibilityRole="radiogroup">
              {COLOR_THEME_IDS.map(id => themeTile({ kind: 'junix', id }, false))}
            </View>
            <Text style={[styles.label, styles.labelApart]}>{t('settingsScreen.myThemes')}</Text>
            <View style={styles.grid} accessibilityRole="radiogroup">
              {library.themes.map(theme => themeTile({ kind: 'mine', theme }, false))}
              <TouchableOpacity
                style={[styles.tile, styles.tileThird, styles.tileMore]}
                onPress={() => {
                  setEditingTheme(undefined);
                  open('editor');
                }}
                accessibilityRole="button"
                testID="color-theme-create"
              >
                <Ionicons name="add" size={20} color={palette.primary.default} />
                <Text style={[styles.tileText, { color: palette.primary.default }]}>{t('settingsScreen.createTheme')}</Text>
              </TouchableOpacity>
            </View>
            {menuTheme
              ? menu(
                  () => {
                    setEditingTheme(menuTheme);
                    open('editor');
                  },
                  () => {
                    const removed = menuTheme;
                    setMenuTheme(null);
                    // The choice keeps its three colours: the app does not change under the user
                    onLibraryChange(withoutCustomTheme(library, removed.id));
                  },
                  'theme-menu'
                )
              : null}
            <Text style={styles.hint}>{library.themes.length ? t('settingsScreen.myThemesHint') : t('settingsScreen.themeApplyHint')}</Text>
          </View>
        ) : null}

        {/* The three colours, one at a time */}
        {sheet === 'customize' ? (
          <View testID="customize-panel">
            <View style={styles.tabs} accessibilityRole="tablist">
              {SLOTS.map(({ slot: each, labelKey }) => {
                const selected = slot === each;
                return (
                  <TouchableOpacity
                    key={each}
                    style={[styles.tab, selected && { backgroundColor: tone(colors[each]).gradient[0], borderColor: tone(colors[each]).gradient[0] }]}
                    onPress={() => {
                      setMenuColor(null);
                      setSlot(each);
                    }}
                    accessibilityRole="tab"
                    accessibilityState={{ selected }}
                    testID={`color-slot-${each}`}
                  >
                    <Text style={[styles.tabText, selected && styles.tabTextActive]} numberOfLines={1}>
                      {t(labelKey)}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
            {SWATCH_GROUPS.map(group => (
              <View key={group.labelKey}>
                <Text style={styles.group}>{t(group.labelKey)}</Text>
                <View style={styles.swatches} accessibilityRole="radiogroup" accessibilityLabel={t(group.labelKey)}>
                  {group.ids.map(id => swatchButton(id))}
                </View>
              </View>
            ))}
            <Text style={[styles.group, styles.groupMine]}>{t('colors.groupMine')}</Text>
            <View style={styles.swatches} accessibilityRole="radiogroup" accessibilityLabel={t('colors.groupMine')}>
              {library.colors.map(hex => swatchButton(hex, () => setMenuColor(hex)))}
              <TouchableOpacity
                style={styles.swatchTouch}
                onPress={() => {
                  setEditingColor(undefined);
                  open('picker');
                }}
                accessibilityRole="button"
                accessibilityLabel={t('colors.newColor')}
                testID="color-new"
              >
                <View style={[styles.swatch, styles.swatchAdd]}>
                  <Ionicons name="add" size={18} color={palette.primary.default} />
                </View>
              </TouchableOpacity>
            </View>
            {menuColor
              ? menu(
                  () => {
                    setEditingColor(menuColor);
                    open('picker');
                  },
                  () => {
                    const removed = menuColor;
                    setMenuColor(null);
                    // A card or a theme that uses it keeps it: it only leaves the list
                    onLibraryChange(withoutCustomColor(library, removed));
                  },
                  'color-menu'
                )
              : null}
            <Text style={styles.hint}>{t('colors.mineHint')}</Text>
            {reset}
          </View>
        ) : null}

        {sheet === 'picker' ? (
          <ColorPickerPanel
            initial={editingColor}
            onSave={hex => {
              if (editingColor) {
                const list = withoutCustomColor(library, editingColor);
                const index = library.colors.indexOf(editingColor);
                const colorsInOrder = [...list.colors];
                colorsInOrder.splice(Math.max(0, index), 0, hex);
                onLibraryChange({ ...library, colors: colorsInOrder.filter((c, i, all) => all.indexOf(c) === i) }, replaceColor(choice, editingColor, hex));
              } else {
                onLibraryChange(withCustomColor(library, hex), withSlot(choice, slot, hex));
              }
              open('customize');
            }}
          />
        ) : null}

        {sheet === 'editor' ? (
          <ThemeEditorPanel
            initial={editingTheme}
            start={colors}
            onSave={theme => {
              onLibraryChange(withCustomTheme(library, theme), customThemeChoice(theme));
              open(null);
            }}
          />
        ) : null}
      </BottomSheet>
    </View>
  );
}

function makeColorThemePickerStyles(theme: ThemePalette) {
  const line = theme.mode === 'light' ? theme.outline.variant : 'rgba(255, 255, 255, 0.10)';
  return StyleSheet.create({
    root: {
      paddingTop: Spacing.md,
      marginTop: Spacing.md,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: line,
    },
    label: {
      ...Typography.titleMedium,
      color: theme.onSurface.primary,
      fontWeight: '600',
      marginBottom: Spacing.sm,
    },
    labelApart: {
      marginTop: Spacing.lg,
    },
    grid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: Spacing.sm,
    },
    tile: {
      minHeight: 56,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 4,
      paddingVertical: Spacing.sm,
      paddingHorizontal: 2,
      borderRadius: Radius.md,
      borderWidth: 1.5,
      borderColor: line,
    },
    tileQuarter: {
      flexGrow: 1,
      flexBasis: '20%',
    },
    tileThird: {
      flexGrow: 0,
      flexBasis: '31%',
    },
    tileMore: {
      borderStyle: 'dashed',
      borderColor: theme.primary.default,
    },
    tileActive: {
      borderWidth: 2,
      borderColor: theme.primary.default,
    },
    dots: {
      flexDirection: 'row',
      gap: 3,
    },
    dot: {
      width: 12,
      height: 12,
      borderRadius: 6,
    },
    tileText: {
      ...Typography.labelMedium,
      color: theme.onSurface.variant,
    },
    tileTextActive: {
      color: theme.onSurface.primary,
      fontWeight: '700',
    },
    slotRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.sm,
      minHeight: 48,
      marginTop: Spacing.sm,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: line,
    },
    slotLabel: {
      ...Typography.bodyMedium,
      color: theme.onSurface.primary,
      flex: 1,
    },
    preview: {
      flexDirection: 'row',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: Spacing.sm,
      padding: Spacing.sm,
      borderRadius: Radius.md,
      borderWidth: 1,
      borderColor: line,
      marginBottom: Spacing.md,
    },
    chip: {
      borderRadius: Radius.sm,
      paddingHorizontal: Spacing.md,
      paddingVertical: 6,
    },
    chipText: {
      ...Typography.labelMedium,
      fontWeight: '600',
    },
    tag: {
      borderRadius: Radius.sm,
      borderWidth: 1,
      paddingHorizontal: Spacing.sm,
      paddingVertical: 4,
    },
    tagText: {
      ...Typography.labelMedium,
    },
    tabs: {
      flexDirection: 'row',
      gap: Spacing.xs,
      marginBottom: Spacing.sm,
    },
    tab: {
      flex: 1,
      minHeight: 40,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: Radius.md,
      borderWidth: 1,
      borderColor: line,
      paddingHorizontal: 4,
    },
    tabText: {
      ...Typography.labelMedium,
      color: theme.onSurface.variant,
    },
    tabTextActive: {
      color: '#FFFFFF',
      fontWeight: '700',
    },
    group: {
      ...Typography.labelMedium,
      color: theme.onSurface.variant,
      marginTop: Spacing.sm,
    },
    groupMine: {
      ...Typography.titleMedium,
      color: theme.onSurface.primary,
      marginTop: Spacing.md,
    },
    swatches: {
      flexDirection: 'row',
      flexWrap: 'wrap',
    },
    swatchTouch: {
      width: 44,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
    },
    swatch: {
      width: 32,
      height: 32,
      borderRadius: 16,
      alignItems: 'center',
      justifyContent: 'center',
    },
    swatchAdd: {
      borderWidth: 1.5,
      borderStyle: 'dashed',
      borderColor: theme.primary.default,
    },
    swatchActive: {
      borderWidth: 2,
      borderColor: theme.onSurface.primary,
    },
    menu: {
      flexDirection: 'row',
      gap: Spacing.sm,
      marginTop: Spacing.sm,
    },
    menuButton: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      minHeight: 44,
      borderRadius: Radius.md,
      borderWidth: 1,
      borderColor: line,
    },
    menuText: {
      ...Typography.labelLarge,
      color: theme.primary.default,
    },
    hint: {
      ...Typography.bodySmall,
      color: theme.onSurface.variant,
      marginTop: Spacing.sm,
      marginBottom: Spacing.sm,
    },
    reset: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      minHeight: 44,
      marginTop: Spacing.xs,
    },
    resetText: {
      ...Typography.labelLarge,
      color: theme.primary.default,
      fontWeight: '600',
    },
  });
}
```

#### `src/app/settings/index.tsx`


Changement 1 sur 4. Chercher :

<!-- bloc: indexx-1-avant -->

```tsx
import { useDateLocale, useT, type MessageKey } from '@/i18n';
import { LanguagePicker } from '@/components/settings/LanguagePicker';
import { ColorThemePicker } from '@/components/settings/ColorThemePicker';
import type { ColorChoice } from '@/constants/color-themes';
import { AlertDefaultsSetting } from '@/components/settings/AlertDefaultsSetting';
import { SoundSetting } from '@/components/settings/SoundSetting';
import {
```

Remplacer par :

<!-- bloc: indexx-1-apres -->

```tsx
import { useDateLocale, useT, type MessageKey } from '@/i18n';
import { LanguagePicker } from '@/components/settings/LanguagePicker';
import { ColorThemePicker } from '@/components/settings/ColorThemePicker';
import { EMPTY_COLOR_LIBRARY, type ColorChoice, type ColorLibrary } from '@/constants/color-themes';
import { AlertDefaultsSetting } from '@/components/settings/AlertDefaultsSetting';
import { SoundSetting } from '@/components/settings/SoundSetting';
import {
```

Changement 2 sur 4. Chercher :

<!-- bloc: indexx-2-avant -->

```tsx

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const { setOnboardingComplete, showSnackbar, themeMode, setThemeMode, setReduceTransparency, setAmbientBackground, setColorChoice, colorChoice } = useAppStore();
  const { palette } = useTheme();
  const t = useT();
  const styles = useThemedStyles(makeSettingsStyles);
```

Remplacer par :

<!-- bloc: indexx-2-apres -->

```tsx

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const { setOnboardingComplete, showSnackbar, themeMode, setThemeMode, setReduceTransparency, setAmbientBackground, setColorChoice, colorChoice, colorLibrary, setColorLibrary } = useAppStore();
  const { palette } = useTheme();
  const t = useT();
  const styles = useThemedStyles(makeSettingsStyles);
```

Changement 3 sur 4. Chercher :

<!-- bloc: indexx-3-avant -->

```tsx
    }
  };

  const handleToggleAmbient = async (on: boolean) => {
    setAmbientBackground(on);
    setSettings(s => (s ? { ...s, ambientBackground: on } : s));
```

Remplacer par :

<!-- bloc: indexx-3-apres -->

```tsx
    }
  };

  // The user's own colours and themes (sheets 051 and 052), and the choice that goes with them
  const handleColorLibrary = async (library: ColorLibrary, choice?: ColorChoice) => {
    const before = { library: useAppStore.getState().colorLibrary, choice: useAppStore.getState().colorChoice };
    setColorLibrary(library);
    if (choice) setColorChoice(choice);
    setSettings(s => (s ? { ...s, colorLibrary: library, ...(choice ? { colorChoice: choice } : {}) } : s));
    try {
      await SettingsRepository.update({ colorLibrary: library, ...(choice ? { colorChoice: choice } : {}), updatedAt: new Date().toISOString() });
    } catch {
      setColorLibrary(before.library);
      setColorChoice(before.choice);
      setSettings(s => (s ? { ...s, colorLibrary: before.library, colorChoice: before.choice } : s));
      showSnackbar(t('settingsScreen.colorsFailed'));
    }
  };

  const handleToggleAmbient = async (on: boolean) => {
    setAmbientBackground(on);
    setSettings(s => (s ? { ...s, ambientBackground: on } : s));
```

Changement 4 sur 4. Chercher :

<!-- bloc: indexx-4-avant -->

```tsx
      </View>

      {/* The colour themes and the colours one by one (sheet 042); Neutre takes them too */}
      <ColorThemePicker choice={settings.colorChoice ?? colorChoice} onChange={handleColorChoice} />

      {/* The ambient background and the glass, with the theme (sheet 041); both are off in Neutre */}
      {settings.appearanceMode !== 'neutral' ? (
```

Remplacer par :

<!-- bloc: indexx-4-apres -->

```tsx
      </View>

      {/* The colour themes and the colours one by one (sheet 042); Neutre takes them too */}
      <ColorThemePicker
        choice={settings.colorChoice ?? colorChoice}
        library={settings.colorLibrary ?? colorLibrary ?? EMPTY_COLOR_LIBRARY}
        onChange={handleColorChoice}
        onLibraryChange={handleColorLibrary}
      />

      {/* The ambient background and the glass, with the theme (sheet 041); both are off in Neutre */}
      {settings.appearanceMode !== 'neutral' ? (
```


### Étape 10 — La couleur d'une carte (051)

**Pourquoi** : Le champ « Couleur de la carte » montre les 14 couleurs puis les tiennes ; si la carte porte une couleur retirée de la liste, elle reste proposée pour ne pas disparaître.

Repère (Ctrl+F) : la première ligne de chaque bloc « Chercher ». Le script `appliquer-fiche-050.js` fait tous ces changements d'un coup, et refuse d'écrire si un bloc ne se trouve pas exactement une fois.

#### `src/components/create/form/CardColorField.tsx`


Changement 1 sur 4. Chercher :

<!-- bloc: cardcolorfield-1-avant -->

```tsx
 * CardColorField: the colour of one card (study 001, 16.11; sheet 043), under « Plus d'options ».
 *
 * The first circle is the colour of its family (« À faire » or « Moment », from the theme); then the
 * 8 colours of the themes. The card, the Planning and the notification take the chosen one.
 */

import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SWATCH_IDS, SWATCHES, type SwatchId } from '@/constants/color-themes';
import { itemFamilyColor, type ItemFamily } from '@/constants/item-kinds';
import { Spacing, Typography } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useT } from '@/i18n';

interface CardColorFieldProps {
  family: ItemFamily;
  /** null: the colour of the family. */
  value: SwatchId | null;
  onChange: (value: SwatchId | null) => void;
}

export function CardColorField({ family, value, onChange }: CardColorFieldProps) {
```

Remplacer par :

<!-- bloc: cardcolorfield-1-apres -->

```tsx
 * CardColorField: the colour of one card (study 001, 16.11; sheet 043), under « Plus d'options ».
 *
 * The first circle is the colour of its family (« À faire » or « Moment », from the theme); then the
 * 14 colours of the themes, then the user's own (sheet 051). The card, the Planning and the
 * notification take the chosen one. A colour removed from « Mes couleurs » stays on its cards.
 */

import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colorLabel, swatchFor, SWATCH_IDS, type ColorId } from '@/constants/color-themes';
import { itemFamilyColor, type ItemFamily } from '@/constants/item-kinds';
import { Spacing, Typography } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useT } from '@/i18n';
import { useAppStore } from '@/store/app-store';

interface CardColorFieldProps {
  family: ItemFamily;
  /** null: the colour of the family. */
  value: ColorId | null;
  onChange: (value: ColorId | null) => void;
}

export function CardColorField({ family, value, onChange }: CardColorFieldProps) {
```

Changement 2 sur 4. Chercher :

<!-- bloc: cardcolorfield-2-avant -->

```tsx
  const { palette } = useTheme();
  const familyColor = itemFamilyColor(palette, family);
  const ring = palette.onSurface.primary;

  return (
    <View style={styles.root}>
```

Remplacer par :

<!-- bloc: cardcolorfield-2-apres -->

```tsx
  const { palette } = useTheme();
  const familyColor = itemFamilyColor(palette, family);
  const ring = palette.onSurface.primary;
  const mine = useAppStore(state => state.colorLibrary.colors);
  const ids: ColorId[] = [...SWATCH_IDS, ...mine];
  if (value && !ids.includes(value)) ids.push(value);

  return (
    <View style={styles.root}>
```

Changement 3 sur 4. Chercher :

<!-- bloc: cardcolorfield-3-avant -->

```tsx
            <Ionicons name={value === null ? 'checkmark' : 'sparkles-outline'} size={16} color={palette.mode === 'light' ? '#FFFFFF' : palette.surface.base} />
          </View>
        </TouchableOpacity>
        {SWATCH_IDS.map(id => {
          const selected = value === id;
          const tone = SWATCHES[id][palette.mode];
          return (
            <TouchableOpacity
              key={id}
```

Remplacer par :

<!-- bloc: cardcolorfield-3-apres -->

```tsx
            <Ionicons name={value === null ? 'checkmark' : 'sparkles-outline'} size={16} color={palette.mode === 'light' ? '#FFFFFF' : palette.surface.base} />
          </View>
        </TouchableOpacity>
        {ids.map(id => {
          const selected = value === id;
          const tone = swatchFor(id)[palette.mode];
          return (
            <TouchableOpacity
              key={id}
```

Changement 4 sur 4. Chercher :

<!-- bloc: cardcolorfield-4-avant -->

```tsx
              onPress={() => onChange(id)}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              accessibilityLabel={t(SWATCHES[id].labelKey)}
              testID={`card-color-${id}`}
            >
              <View style={[styles.circle, { backgroundColor: tone.default }, selected && { borderWidth: 2, borderColor: ring }]}>
```

Remplacer par :

<!-- bloc: cardcolorfield-4-apres -->

```tsx
              onPress={() => onChange(id)}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              accessibilityLabel={colorLabel(id, t)}
              testID={`card-color-${id}`}
            >
              <View style={[styles.circle, { backgroundColor: tone.default }, selected && { borderWidth: 2, borderColor: ring }]}>
```


### Étape 11 — Les textes

**Pourquoi** : En français et en anglais : la page (`moreThemes` avec `{count}`, une seule accolade), les groupes, « Mes couleurs », le sélecteur (`colorPicker.*`), le menu (`colorMenu.*`), l'éditeur (`themeEditor.*`) et le message d'échec.

Repère (Ctrl+F) : la première ligne de chaque bloc « Chercher ». Le script `appliquer-fiche-050.js` fait tous ces changements d'un coup, et refuse d'écrire si un bloc ne se trouve pas exactement une fois.

#### `src/i18n/messages-rest-fr.ts`


Changement 1 sur 1. Chercher :

<!-- bloc: messages-rest-fr-1-avant -->

```ts
  'colors.bronze': 'Bronze',
  'colors.magenta': 'Magenta',
  'colors.lavender': 'Lavande',
  'colorTheme.junix': 'Junix',
  'colorTheme.ocean': 'Océan',
  'colorTheme.forest': 'Forêt',
```

Remplacer par :

<!-- bloc: messages-rest-fr-1-apres -->

```ts
  'colors.bronze': 'Bronze',
  'colors.magenta': 'Magenta',
  'colors.lavender': 'Lavande',
  'settingsScreen.moreThemes': "Tous les thèmes ({count})",
  'settingsScreen.customizeColors': "Personnaliser les couleurs",
  'settingsScreen.themesTitle': "Thèmes",
  'settingsScreen.themeApplyHint': "Toucher un thème l’applique tout de suite.",
  'settingsScreen.sampleButton': "Ajouter",
  'settingsScreen.myThemes': "Mes thèmes",
  'settingsScreen.createTheme': "Créer",
  'settingsScreen.myThemesHint': "Appui long sur un de vos thèmes : le modifier ou le retirer.",
  'colors.groupClassic': "Classiques",
  'colors.groupDeep': "Profondes",
  'colors.groupSoft': "Douces",
  'colors.groupMine': "Mes couleurs",
  'colors.mineHint': "Appui long sur une de vos couleurs : la modifier ou la retirer.",
  'colors.newColor': "Créer une couleur",
  'colorPicker.title': "Nouvelle couleur",
  'colorPicker.editTitle': "Modifier la couleur",
  'colorPicker.area': "Clarté et intensité",
  'colorPicker.hue': "Teinte",
  'colorPicker.code': "Code de la couleur",
  'colorPicker.codeError': "6 chiffres ou lettres de A à F",
  'colorPicker.preview': "Ce que Junix en fait (lisible partout)",
  'colorPicker.light': "Clair",
  'colorPicker.dark': "Sombre",
  'colorPicker.link': "lien",
  'colorPicker.keptAsIs': "Lisible telle quelle en clair et en sombre.",
  'colorPicker.darkened': "Trop claire pour un texte sur la crème : Junix la fonce un peu en clair.",
  'colorPicker.lightened': "Trop foncée sur le fond sombre : Junix l’éclaircit un peu en sombre.",
  'colorPicker.both': "Junix la fonce un peu en clair et l’éclaircit en sombre, pour que les textes restent lisibles.",
  'colorPicker.add': "Ajouter à mes couleurs",
  'colorPicker.save': "Enregistrer",
  'colorMenu.edit': "Modifier",
  'colorMenu.remove': "Retirer",
  'themeEditor.title': "Créer un thème",
  'themeEditor.editTitle': "Modifier le thème",
  'themeEditor.name': "Nom",
  'themeEditor.namePlaceholder': "Framboise",
  'themeEditor.nameMissing': "Donnez-lui un nom",
  'themeEditor.colors': "Ses trois couleurs (parmi toutes, et les vôtres)",
  'themeEditor.save': "Enregistrer et appliquer",
  'settingsScreen.colorsFailed': "Impossible d’enregistrer vos couleurs",
  'colorTheme.junix': 'Junix',
  'colorTheme.ocean': 'Océan',
  'colorTheme.forest': 'Forêt',
```

#### `src/i18n/messages-rest-en.ts`


Changement 1 sur 1. Chercher :

<!-- bloc: messages-rest-en-1-avant -->

```ts
  'colors.bronze': 'Bronze',
  'colors.magenta': 'Magenta',
  'colors.lavender': 'Lavender',
  'colorTheme.junix': 'Junix',
  'colorTheme.ocean': 'Ocean',
  'colorTheme.forest': 'Forest',
```

Remplacer par :

<!-- bloc: messages-rest-en-1-apres -->

```ts
  'colors.bronze': 'Bronze',
  'colors.magenta': 'Magenta',
  'colors.lavender': 'Lavender',
  'settingsScreen.moreThemes': "All themes ({count})",
  'settingsScreen.customizeColors': "Customize the colours",
  'settingsScreen.themesTitle': "Themes",
  'settingsScreen.themeApplyHint': "Touching a theme applies it at once.",
  'settingsScreen.sampleButton': "Add",
  'settingsScreen.myThemes': "My themes",
  'settingsScreen.createTheme': "Create",
  'settingsScreen.myThemesHint': "Long press one of your themes to edit or remove it.",
  'colors.groupClassic': "Classic",
  'colors.groupDeep': "Deep",
  'colors.groupSoft': "Soft",
  'colors.groupMine': "My colours",
  'colors.mineHint': "Long press one of your colours to edit or remove it.",
  'colors.newColor': "Create a colour",
  'colorPicker.title': "New colour",
  'colorPicker.editTitle': "Edit the colour",
  'colorPicker.area': "Lightness and intensity",
  'colorPicker.hue': "Hue",
  'colorPicker.code': "Colour code",
  'colorPicker.codeError': "6 digits or letters from A to F",
  'colorPicker.preview': "What Junix makes of it (readable everywhere)",
  'colorPicker.light': "Light",
  'colorPicker.dark': "Dark",
  'colorPicker.link': "link",
  'colorPicker.keptAsIs': "Readable as is, in light and dark.",
  'colorPicker.darkened': "Too pale for a text on the cream: Junix makes it a little darker in light.",
  'colorPicker.lightened': "Too dark on the dark background: Junix makes it a little lighter in dark.",
  'colorPicker.both': "Junix makes it a little darker in light and lighter in dark, so texts stay readable.",
  'colorPicker.add': "Add to my colours",
  'colorPicker.save': "Save",
  'colorMenu.edit': "Edit",
  'colorMenu.remove': "Remove",
  'themeEditor.title': "Create a theme",
  'themeEditor.editTitle': "Edit the theme",
  'themeEditor.name': "Name",
  'themeEditor.namePlaceholder': "Raspberry",
  'themeEditor.nameMissing': "Give it a name",
  'themeEditor.colors': "Its three colours (among all, and yours)",
  'themeEditor.save': "Save and apply",
  'settingsScreen.colorsFailed': "Your colours could not be saved",
  'colorTheme.junix': 'Junix',
  'colorTheme.ocean': 'Ocean',
  'colorTheme.forest': 'Forest',
```


### Étape 12 — Les tests

**Pourquoi** : 11 tests : lire un code ; lisibilité à 4,5:1 de 18 couleurs difficiles (blanc, noir, jaune, cyan, gris…) sur toutes les surfaces ; une couleur déjà lisible gardée telle quelle ; l'aller-retour carré ↔ code ; la liste sans doublon et dans la limite ; une couleur retirée gardée par sa carte ; un thème qui survit à son retrait ; la lecture d'une bibliothèque abîmée ; les 3 thèmes de la page.

Repère (Ctrl+F) : la première ligne de chaque bloc « Chercher ». Le script `appliquer-fiche-050.js` fait tous ces changements d'un coup, et refuse d'écrire si un bloc ne se trouve pas exactement une fois.

#### `src/__tests__/custom-colors.test.ts`

Fichier nouveau, en entier :

<!-- bloc: new-custom-colors-test -->

```ts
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
import { contrastRatio } from '../utils/color';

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
        expect([hex, background, contrastRatio(swatch.light.default, background) >= 4.5]).toEqual([hex, background, true]);
      }
      // The dark grays tinted with this very colour, as the app paints them
      const dark = colorize(darkPalette, { primary: hex, todo: hex, moment: hex });
      for (const background of [darkPalette.surface.base, darkPalette.surface.high, dark.surface.base, dark.surface.container, dark.surface.high]) {
        expect([hex, background, contrastRatio(swatch.dark.default, background) >= 4.5]).toEqual([hex, background, true]);
      }
      for (const stop of swatch.light.gradient) {
        expect([hex, stop, contrastRatio('#FFFFFF', stop) >= 4.5]).toEqual([hex, stop, true]);
      }
      expect([hex, contrastRatio(swatch.light.onContainer, swatch.light.container) >= 4.5]).toEqual([hex, true]);
      expect([hex, contrastRatio(swatch.dark.onContainer, swatch.dark.container) >= 4.5]).toEqual([hex, true]);
      expect([hex, contrastRatio(swatch.dark.on, swatch.dark.default) >= 4.5]).toEqual([hex, true]);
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
```


## 8. Test final

| Contrôle | Résultat attendu |
|---|---|
| `npx jest` | tout passe, dont « the colours of the user (sheet 051) » et « the themes of the user (sheet 052) » |
| Paramètres → Apparence → Thème | 3 thèmes (celui en cours d'abord) et une tuile **+6** ; la ligne « Personnaliser les couleurs » et ses trois points |
| Toucher **+6** | la fenêtre « Thèmes » : un aperçu, les 9 thèmes, « Mes thèmes » et **Créer** |
| Créer → un nom, trois couleurs → Enregistrer | le thème est appliqué et apparaît en premier sur la page |
| Personnaliser → **+** sous « Mes couleurs » | le sélecteur : toucher le carré ou la barre change le code ; taper `#00695C` change le carré |
| Taper `#FFD54F` | l'aperçu dit « Junix la fonce un peu en clair » ; le bouton reste lisible |
| Ajouter à mes couleurs | la couleur rejoint « Mes couleurs » et devient celle de l'onglet choisi |
| Appui long sur cette couleur | « Modifier / Retirer » ; Modifier rouvre le sélecteur, Enregistrer la remplace partout |
| Une tâche → Plus d'options → Couleur de la carte | les 14 couleurs, puis les tiennes |
| Fermer et rouvrir l'appli | tes couleurs et tes thèmes sont toujours là |

## 9. Dépannage

| Symptôme | Cause | Remède |
|---|---|---|
| « 6 chiffres ou lettres de A à F » sous le code | le code tapé n'est pas une couleur | `#` puis 6 signes parmi 0-9 et A-F, par exemple `#C2185B` ; en attendant, « Ajouter » garde la dernière couleur valide |
| « Impossible d'enregistrer vos couleurs » | l'écriture dans la base a échoué | l'appli revient d'elle-même au choix d'avant ; réessayer |
| Une ancienne couleur a quitté « Mes couleurs » | 16 couleurs au plus : la nouvelle passe en premier, la plus ancienne sort (pareil pour 12 thèmes) | elle reste sur ses cartes ; la recréer si besoin, ou retirer d'abord celles qui ne servent plus |
| Le texte « {count} » s'affiche tel quel | une clé écrite avec deux accolades | une seule : `{count}` |

## 10. Retour en arrière

`git checkout -- <fichiers modifiés de la section 5>` et supprimer les 5 fichiers nouveaux. La colonne `color_library` reste dans la base, vide ou non : l'ancienne version l'ignore. Une carte colorée avec une de tes couleurs reprendrait alors la couleur de sa famille (`swatchOf` ne reconnaît plus les codes).

## 11. Lexique

| Mot | En une phrase |
|---|---|
| Code hexadécimal | `#RRGGBB` : la quantité de rouge, de vert et de bleu, chacune de 00 à FF |
| Teinte (H) | la couleur sur le cercle : 0 rouge, 120 vert, 240 bleu |
| Saturation (S) | de gris (0) à couleur pure (1) : de gauche à droite dans le carré |
| Valeur (V) | de noir (0) à pleine lumière (1) : de bas en haut dans le carré |
| Fenêtre du bas (bottom sheet) | un panneau qui monte du bas de l'écran par-dessus la page, et se ferme en touchant à côté |
| Bibliothèque de couleurs | tes couleurs et tes thèmes, rangés ensemble dans une colonne des réglages |

## 12. Et après

1. APK et essai sur le téléphone.
2. Commit des fiches 049 à 052 (et de la ligne d'essai de la fiche 048), après ton essai et ton accord.
3. Puis la suite prévue : traduire le code en français.

## Compte rendu d'exécution (2 décembre 2026)

- Lu avant d'écrire : `color-themes.ts`, `palettes.ts`, le sélecteur des paramètres, `CardColorField`, le dépôt des réglages, la sauvegarde, la liste des migrations.
- Essayé dans l'aperçu web (390 × 844, sombre) : la page allégée, la fenêtre des thèmes, la création du thème « Essai » (appliqué, en premier sur la page), le sélecteur (code tapé, carré et barre touchés, aperçu « foncée un peu en clair »), l'ajout à « Mes couleurs », l'appui long → Modifier → Enregistrer (la couleur remplacée partout), et le champ couleur d'une tâche (les 14 couleurs puis la tienne).
- Sur le web, deux fenêtres `Modal` qui se remplaçaient laissaient la première par-dessus : une seule fenêtre dont le contenu change a réglé le problème.
- Tests : `Test Suites: 116 passed`, `Tests: 2422 passed` ; tsc et eslint sans erreur.
