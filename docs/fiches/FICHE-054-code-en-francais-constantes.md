# FICHE OPÉRATOIRE N° 054 — Le code en français (2) : les constantes (couleurs, palettes, thème, familles)

Projet : **Junix Pulse** · Date : 2 décembre 2026 · Suite de : [FICHE 053](FICHE-053-code-en-francais-outils-et-etat.md)

---

## 1. Objectif

| Ta demande | Ce que fait cette fiche |
|---|---|
| le code en français, zone par zone | `src/constants` (13 fichiers, 1 865 lignes) : les couleurs et les thèmes, les palettes clair / sombre, les tailles et les polices, les familles « À faire » / « Moment », le logo, les fuseaux horaires |
| sans risque pour mes données | les propriétés de **ton choix de couleurs** et de **ta bibliothèque** (rangées en JSON dans les réglages) sont **protégées** : l'outil refuse de les toucher |

Ce que l'appli affiche ne change pas.

## 2. État de départ

| À vérifier | Comment | Résultat attendu |
|---|---|---|
| La fiche 053 est commitée | `git log -1` | commit `2c18e3a` ou après |
| Tout passe | `npx jest` | `Tests: 2422 passed` |

## 3. Matériel

Rien de nouveau. L'outil `renommer.js` reçoit une nouveauté : les **noms protégés** (partie « Étape 0 »).

## 4. Hypothèses et règles

Les règles de la fiche 053, plus trois cas propres aux constantes :

- **Ce qui est rangé en JSON garde ses noms** : `ChoixCouleurs` (`theme`, `primary`, `todo`, `moment`), `CouleursTheme` (`primary`, `todo`, `moment`), `ThemePerso` (`id`, `name`), `BibliothequeCouleurs` (`colors`, `themes`). Tes réglages enregistrés se relisent donc tels quels. Une variable locale du même nom, elle, est traduite : `{ primary }` devient `{ primary: principale }` — la clé reste.
- **Une clé choisie par une valeur reste** : `palette.priority['URGENT']`, `pastille['light']`, `famille['todo']` lisent une propriété à partir d'une valeur (la priorité d'un rappel, le mode, la famille) : ces clés-là ne changent pas (`URGENT`, `light`, `dark`, `todo`, `moment`).
- **Deux listes de noms de couleurs écrites entre guillemets** (dans les paramètres et les « notions » de l'accueil) désignent des parties de la palette : elles suivent leur traduction (`'success'` → `'succes'`…). Ce ne sont pas des données rangées. Le compilateur ne suit pas un mot entre guillemets : ces quelques lignes sont donc écrites directement dans leur forme finale (étape 1).
- **Les noms de React Native restent** : `backgroundColor`, `borderColor`, `fontSize`… sont lus tels quels par React Native.
- **Les anciennes constantes de `theme.ts` que plus rien n'utilise** (`Surface`, `Principale`, `Couleurs`…) sont traduites par leur nom ; leurs clés `default` et `primary` restent, car le même mot sert à `Platform.select` (React Native) et aux tons de lueur. Elles pourront être supprimées un jour.

## 5. Carte de l'intervention

| Fichier | Devient |
|---|---|
| `docs/fiches/outils/renommer.js` | + les noms protégés |
| `src/constants/color-themes.ts` | `src/constants/themes-couleurs.ts` |
| `src/constants/palettes.ts` | même nom |
| `src/constants/theme.ts` | même nom |
| `src/constants/ambient.ts` | `src/constants/ambiance.ts` |
| `src/constants/item-forms.ts` | `src/constants/formulaires.ts` |
| `src/constants/item-kinds.ts` | `src/constants/familles.ts` |
| `src/constants/moment-kinds.ts` | `src/constants/sortes-moments.ts` |
| `src/constants/onboarding-features.ts` | `src/constants/atouts-accueil.ts` |
| `src/constants/orb-logo.ts` | `src/constants/logo-orbe.ts` |
| `src/constants/planning-look.ts` | `src/constants/allure-planning.ts` |
| `src/constants/pulse-concepts.ts` | `src/constants/notions-pulse.ts` |
| `src/constants/tag-colors.ts` | `src/constants/couleurs-etiquettes.ts` |
| `src/constants/timezones.ts` | `src/constants/fuseaux-horaires.ts` |
| `src/app/settings/index.tsx` | 2 textes : les couleurs des rubriques |
| les fichiers qui les utilisent | leurs imports et leurs appels suivent |

## 6. Sauvegarde

`git status` propre (hors `docs/motion/`). Retour en arrière : `git checkout -- .` puis `git clean -fd src`.

## 7. Pas à pas

```powershell
node docs/fiches/outils/renommer.js . docs/fiches/FICHE-054-code-en-francais-constantes.md
```

### Étape 0 — Les noms protégés

L'outil cherche chaque propriété ci-dessous et **toutes** ses utilisations ; il refuse tout renommage qui en toucherait une.

<!-- proteges: src/constants/color-themes.ts -->

| protégé | pourquoi |
|---|---|
| ThemeColors.primary | les trois couleurs d'un thème, dans le choix et les thèmes rangés |
| ThemeColors.todo | idem |
| ThemeColors.moment | idem |
| ColorChoice.theme | le choix rangé dans la colonne `color_theme` |
| ColorChoice.primary | idem |
| ColorChoice.todo | idem |
| ColorChoice.moment | idem |
| CustomTheme.id | les thèmes rangés dans `color_library` |
| CustomTheme.name | idem |
| ColorLibrary.colors | la bibliothèque rangée dans `color_library` |
| ColorLibrary.themes | idem |

### Étape 1 — Les commentaires et les textes

#### `src/constants/color-themes.ts`

<!-- texte: src/constants/color-themes.ts -->

```ts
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
```

Remplacer par :

```ts
/**
 * Les thèmes de couleurs (étude 001, 16.11 ; fiche 042).
 *
 * Un thème choisit trois des 14 couleurs ci-dessous : la couleur principale (boutons, liens,
 * coches, onglet actif, premier halo), celle de « À faire » et celle de « Moment ». L'utilisateur
 * peut ensuite changer chacune des trois. « Junix » redonne exactement les couleurs d'avant.
 *
 * Chaque couleur a une version claire (assez foncée pour 4,5:1 sur la crème, le blanc et le
 * gris-bleu) et une version sombre (assez claire pour 4,5:1 sur les surfaces sombres) : un test
 * vérifie les deux. Le rouge d'« urgent » et le vert de « fait » ne sont pas ici : leur couleur
 * est leur sens (le rubis de la fiche 049 est un cramoisi plus profond que le rouge d'urgence).
 * La fiche 049 ajoute 6 couleurs : rubis, marine, kaki et bronze (plus profondes et sobres),
 * magenta et lavande (plus douces et vives), et 3 thèmes : Rubis, Nuit et Orchidée.
 * Les fiches 051 et 052 ajoutent les couleurs de l'utilisateur (n'importe quel code, rendu
 * lisible par pastilleDepuisHex) et ses thèmes (un nom et trois couleurs), gardés dans une
 * BibliothequeCouleurs à part du choix.
 *
 * Les noms des propriétés rangées en JSON (ChoixCouleurs, CouleursTheme, ThemePerso,
 * BibliothequeCouleurs) restent en anglais : les réglages déjà enregistrés se relisent ainsi.
 */
```

<!-- texte: src/constants/color-themes.ts -->

```ts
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
```

Remplacer par :

```ts
  /** La couleur elle-même : textes, icônes, bordures, coches. */
  readonly default: string;
  /** Un fond pâle (clair) ou profond (sombre) derrière son propre texte. */
  readonly container: string;
  /** Le texte sur un bouton plein de cette couleur. */
  readonly on: string;
  /** Le texte sur le conteneur. */
  readonly onContainer: string;
  /** Les boutons pleins : texte blanc à 4,5:1 sur les deux bouts du dégradé. */
  readonly gradient: readonly [string, string];
```

<!-- texte: src/constants/color-themes.ts -->

```ts
  /** The halo of this colour behind the pages. */
  readonly halo: { readonly light: string; readonly dark: string };
  /** A softer halo, for the fourth one. */
  readonly softHalo: { readonly light: string; readonly dark: string };
  /** The glass buttons, when they differ from the dark gradient at 0.90 and 0.84 (violet: as before). */
  readonly glassPrimary?: readonly [string, string];
  /** The border of the glass controls in light, when it differs from onContainer at 0.16. */
  readonly controlBorder?: string;
```

Remplacer par :

```ts
  /** Le halo de cette couleur derrière les pages. */
  readonly halo: { readonly light: string; readonly dark: string };
  /** Un halo plus doux, pour le quatrième. */
  readonly softHalo: { readonly light: string; readonly dark: string };
  /** Les boutons en verre, quand ils diffèrent du dégradé sombre à 0,90 et 0,84 (violet : comme avant). */
  readonly glassPrimary?: readonly [string, string];
  /** La bordure des contrôles en verre, en clair, quand elle diffère du texte du conteneur à 0,16. */
  readonly controlBorder?: string;
```

<!-- texte: src/constants/color-themes.ts -->

```ts
// ─── The user's own colours (sheet 051) ─────────────────────────────────────

/** A colour typed or picked by the user, saved as its code: '#C2185B'. */
export type HexColor = `#${string}`;
/** One of the 14 colours of Junix, or one of the user's own. */
export type ColorId = SwatchId | HexColor;

/** A colour as the screens use it: its tones and halos; a label key only for the 14 of Junix. */
```

Remplacer par :

```ts
// ─── Les couleurs de l'utilisateur (fiche 051) ──────────────────────────────

/** Une couleur tapée ou choisie par l'utilisateur, rangée par son code : '#C2185B'. */
export type HexColor = `#${string}`;
/** Une des 14 couleurs de Junix, ou une de l'utilisateur. */
export type ColorId = SwatchId | HexColor;

/** Une couleur comme les écrans l'utilisent : ses tons et ses halos ; une clé de nom seulement pour les 14 de Junix. */
```

<!-- texte: src/constants/color-themes.ts -->

```ts
export type ColorSwatch = Omit<Swatch, 'id' | 'labelKey'> & { readonly id: ColorId; readonly labelKey?: MessageKey };
```

Remplacer par :

```ts
export type ColorSwatch = Omit<Swatch, 'id' | 'cleLibelle'> & { readonly id: ColorId; readonly labelKey?: MessageKey };
```

<!-- texte: src/constants/color-themes.ts -->

```ts
/** A code of 6 hexadecimal digits, with or without '#', in capitals; anything else: undefined. */
```

Remplacer par :

```ts
/** Un code de 6 chiffres hexadécimaux, avec ou sans '#', en majuscules ; sinon : undefined. */
```

<!-- texte: src/constants/color-themes.ts -->

```ts
/** A saved colour: one of the 14, or a code; anything else: undefined. */
```

Remplacer par :

```ts
/** Une couleur rangée : une des 14, ou un code ; sinon : undefined. */
```

<!-- texte: src/constants/color-themes.ts -->

```ts
/** The light surfaces a text may sit on: cream, its cards and lines, white, the gray-blue of Neutre. */
const LIGHT_BACKGROUNDS = ['#FBF7F2', '#F2EDE8', '#EDE8E3', '#E7E2DD', '#FFFFFF', '#EEF1F5'];
/** The dark grays, before the theme's light tint. */
const DARK_GRAYS = ['#141414', '#212121', '#2B2B2B', '#141317', '#211F23', '#2B292D'];
/** A little above 4.5:1, so that the tint of the dark grays never brings a text under it. */
const READABLE = 4.6;

/** Moves a colour towards black or white, step by step, until it reads on every background. */
```

Remplacer par :

```ts
/** Les surfaces claires sous un texte : la crème, ses cartes et ses lignes, le blanc, le gris-bleu de Neutre. */
const LIGHT_BACKGROUNDS = ['#FBF7F2', '#F2EDE8', '#EDE8E3', '#E7E2DD', '#FFFFFF', '#EEF1F5'];
/** Les gris sombres, avant la légère teinte du thème. */
const DARK_GRAYS = ['#141414', '#212121', '#2B2B2B', '#141317', '#211F23', '#2B292D'];
/** Un peu plus que 4,5:1, pour que la teinte des gris sombres ne fasse jamais passer un texte dessous. */
const READABLE = 4.6;

/** Pousse une couleur vers le noir ou le blanc, pas à pas, jusqu'à ce qu'elle se lise sur chaque fond. */
```

<!-- texte: src/constants/color-themes.ts -->

```ts
/**
 * The tones of a colour of the user (sheet 051), made like the 14 of Junix: a light version dark
 * enough for 4.5:1 on every light surface, a dark version light enough on every dark one, filled
 * buttons with a white text, pale and deep fills with a readable text, and the halos.
 * A colour already readable is kept as is; a too pale or too dark one is moved just enough.
 */
```

Remplacer par :

```ts
/**
 * Les tons d'une couleur de l'utilisateur (fiche 051), faits comme les 14 de Junix : une version
 * claire assez foncée pour 4,5:1 sur chaque surface claire, une version sombre assez claire sur
 * chaque surface sombre, des boutons pleins au texte blanc, des fonds pâles et profonds au texte
 * lisible, et les halos. Une couleur déjà lisible est gardée ; une trop pâle ou trop sombre est
 * déplacée juste assez.
 */
```

<!-- texte: src/constants/color-themes.ts -->

```ts
/** The tones of any colour: one of the 14 as written above, or one of the user's, made once. */
```

Remplacer par :

```ts
/** Les tons de n'importe quelle couleur : une des 14 telle qu'écrite plus haut, ou une de l'utilisateur, faite une fois. */
```

<!-- texte: src/constants/color-themes.ts -->

```ts
/** The name of a colour: its word for the 14 of Junix, its code for the user's own. */
```

Remplacer par :

```ts
/** Le nom d'une couleur : son mot pour les 14 de Junix, son code pour celles de l'utilisateur. */
```

<!-- texte: src/constants/color-themes.ts -->

```ts
/** The three colours a theme decides. */
```

Remplacer par :

```ts
/** Les trois couleurs qu'un thème décide (noms rangés en JSON : ils restent). */
```

<!-- texte: src/constants/color-themes.ts -->

```ts
  /** The third halo, between the two others. */
```

Remplacer par :

```ts
  /** Le troisième halo, entre les deux autres. */
```

<!-- texte: src/constants/color-themes.ts -->

```ts
/** The groups of the 14 colours in « Personnaliser » (sheet 050). */
```

Remplacer par :

```ts
/** Les groupes des 14 couleurs dans « Personnaliser » (fiche 050). */
```

<!-- texte: src/constants/color-themes.ts -->

```ts
// ─── The user's own themes (sheet 052) ──────────────────────────────────────

/** A theme made by the user: a name and three colours. Its id starts with 'mine:'. */
```

Remplacer par :

```ts
// ─── Les thèmes de l'utilisateur (fiche 052) ────────────────────────────────

/** Un thème fait par l'utilisateur : un nom et trois couleurs. Son id commence par 'mine:'. */
```

<!-- texte: src/constants/color-themes.ts -->

```ts
/** The user's own colours and themes, kept apart from the choice: « Revenir aux couleurs de Junix » keeps them. */
```

Remplacer par :

```ts
/** Les couleurs et thèmes de l'utilisateur, à part du choix : « Revenir aux couleurs de Junix » les garde. */
```

<!-- texte: src/constants/color-themes.ts -->

```ts
/** Enough to choose from, few enough to stay on two lines. */
```

Remplacer par :

```ts
/** Assez pour choisir, assez peu pour tenir sur deux lignes. */
```

<!-- texte: src/constants/color-themes.ts -->

```ts
/** Reads the saved library; a damaged entry is dropped, the others are kept. */
```

Remplacer par :

```ts
/** Lit la bibliothèque rangée ; une entrée abîmée est laissée, les autres sont gardées. */
```

<!-- texte: src/constants/color-themes.ts -->

```ts
/** Adds a colour first in the list, once; past the limit, the oldest goes. */
```

Remplacer par :

```ts
/** Ajoute une couleur en tête de liste, une seule fois ; au-delà de la limite, la plus ancienne sort. */
```

<!-- texte: src/constants/color-themes.ts -->

```ts
/** Removes a colour from the list. A card or a theme that uses it keeps it: nothing is lost. */
```

Remplacer par :

```ts
/** Retire une couleur de la liste. Une carte ou un thème qui l'utilise la garde : rien n'est perdu. */
```

<!-- texte: src/constants/color-themes.ts -->

```ts
/** Adds a theme, or replaces the one with the same id. */
```

Remplacer par :

```ts
/** Ajoute un thème, ou remplace celui qui a le même id. */
```

<!-- texte: src/constants/color-themes.ts -->

```ts
/** A new id for a theme, from the time and a random part. */
```

Remplacer par :

```ts
/** Un nouvel id de thème, fait de l'heure et d'une part de hasard. */
```

<!-- texte: src/constants/color-themes.ts -->

```ts
// ─── The choice ─────────────────────────────────────────────────────────────

/**
 * What the user chose: a theme of Junix or one of theirs ('mine:…'), and maybe a colour changed
 * by hand. A theme of the user carries its three colours, so the choice is enough to paint the app
 * even if that theme is later removed. Saved as is.
 */
```

Remplacer par :

```ts
// ─── Le choix ───────────────────────────────────────────────────────────────

/**
 * Ce que l'utilisateur a choisi : un thème de Junix ou un des siens ('mine:…'), et peut-être une
 * couleur changée à la main. Un thème de l'utilisateur porte ses trois couleurs : le choix suffit
 * à peindre l'appli même si ce thème est retiré plus tard. Rangé tel quel (noms gardés).
 */
```

<!-- texte: src/constants/color-themes.ts -->

```ts
/** The colours of Junix, the default. */
```

Remplacer par :

```ts
/** Les couleurs de Junix, par défaut. */
```

<!-- texte: src/constants/color-themes.ts -->

```ts
/** The choice that applies a theme of the user. */
```

Remplacer par :

```ts
/** Le choix qui applique un thème de l'utilisateur. */
```

<!-- texte: src/constants/color-themes.ts -->

```ts
/** The base of a choice: its theme of Junix, or Junix under a theme of the user. */
```

Remplacer par :

```ts
/** La base d'un choix : son thème de Junix, ou Junix sous un thème de l'utilisateur. */
```

<!-- texte: src/constants/color-themes.ts -->

```ts
/** The three colours in use: the theme's, unless one was changed by hand. */
```

Remplacer par :

```ts
/** Les trois couleurs utilisées : celles du thème, sauf celle changée à la main. */
```

<!-- texte: src/constants/color-themes.ts -->

```ts
/** True when nothing differs from the colours of Junix. */
```

Remplacer par :

```ts
/** Vrai quand rien ne diffère des couleurs de Junix. */
```

<!-- texte: src/constants/color-themes.ts -->

```ts
/** A saved colour of a card (sheet 043): one of the 14 or a code (sheet 051), or undefined (the colour of its family). */
```

Remplacer par :

```ts
/** La couleur rangée d'une carte (fiche 043) : une des 14 ou un code (fiche 051), ou undefined (la couleur de sa famille). */
```

<!-- texte: src/constants/color-themes.ts -->

```ts
/** Reads a saved choice; anything unknown falls back to Junix (an old or damaged value). */
```

Remplacer par :

```ts
/** Lit un choix rangé ; ce qui est inconnu revient à Junix (une valeur ancienne ou abîmée). */
```

<!-- texte: src/constants/color-themes.ts -->

```ts
/** The 4 halos behind the pages, in the order of AMBIENT_HALOS (main, À faire, blend, soft main). */
```

Remplacer par :

```ts
/** Les 4 halos derrière les pages, dans l'ordre de HALOS_AMBIANCE (principal, À faire, mélange, principal doux). */
```

<!-- texte: src/constants/color-themes.ts -->

```ts
  // A theme of the user has no blend of its own: half its main colour, half its « À faire »
```

Remplacer par :

```ts
  // Un thème de l'utilisateur n'a pas de mélange à lui : moitié sa couleur principale, moitié son « À faire »
```

#### `src/constants/palettes.ts`

<!-- texte: src/constants/palettes.ts -->

```ts
 * Chaque palette contient toutes les valeurs sémantiques utilisées par l'UI.
 * La palette sombre reproduit exactement les exports actuels de theme.ts.
 * La palette claire suit la spec du master prompt (crème #FBF7F2, violet #6B46C1).
 *
 * Ces palettes ne sont PAS encore consommées par le système de thème.
 * Elles servent de source de vérité statique, testable et versionnable.
 *
 * CONTRAT PÉDAGOGIQUE :
 * - Toute valeur ici doit avoir un commentaire de contraste si elle concerne du texte.
 * - Les valeurs rgba servent au glassmorphism et aux bordures translucides.
 * - Les priorités ont des clés UPPERCASE qui correspondent aux enums métier.
 */
```

Remplacer par :

```ts
 * Chaque palette contient toutes les couleurs qu'utilisent les écrans, par rôle (fond, texte,
 * couleur principale…). La palette claire suit la crème #FBF7F2 et le violet #6B46C1 ;
 * useTheme choisit la palette du moment, aux couleurs du thème (colorer).
 *
 * CONTRAT PÉDAGOGIQUE :
 * - Toute valeur ici doit avoir un commentaire de contraste si elle concerne du texte.
 * - Les valeurs rgba servent à l'effet verre et aux bordures translucides.
 * - Les priorités ont des clés en MAJUSCULES : ce sont les valeurs rangées des rappels (elles restent).
 * - Les clés `todo` et `moment` de `famille` sont les noms des deux familles (ils restent).
 */
```

<!-- texte: src/constants/palettes.ts -->

```ts
// ─── Type structurel ─────────────────────────────────────────────────────────
// On type d'abord le « shape » de la palette, puis on l'implémente deux fois.
```

Remplacer par :

```ts
// ─── La forme ────────────────────────────────────────────────────────────────
// On décrit d'abord la forme de la palette, puis on la remplit deux fois (sombre, claire).
```

<!-- texte: src/constants/palettes.ts -->

```ts
  // ── Familles (sheet 042): the colour of « À faire » and of « Moment » ──
```

Remplacer par :

```ts
  // ── Familles (fiche 042) : la couleur de « À faire » et de « Moment » ──
```

<!-- texte: src/constants/palettes.ts -->

```ts
  // ── Dégradé CTA ────────────────────────────────────────────────────────
```

Remplacer par :

```ts
  // ── Dégradé des boutons principaux ─────────────────────────────────────
```

<!-- texte: src/constants/palettes.ts -->

```ts
  // ── GlowCard ────────────────────────────────────────────────────────────
```

Remplacer par :

```ts
  // ── La carte lumineuse (GlowCard) ───────────────────────────────────────
```

<!-- texte: src/constants/palettes.ts -->

```ts
  // ── Glassmorphism ───────────────────────────────────────────────────────
```

Remplacer par :

```ts
  // ── Effet verre ─────────────────────────────────────────────────────────
```

<!-- texte: src/constants/palettes.ts -->

```ts
  // ── StatusBar ───────────────────────────────────────────────────────────
```

Remplacer par :

```ts
  // ── Barre d'état du téléphone ───────────────────────────────────────────
```

<!-- texte: src/constants/palettes.ts -->

```ts
// ─── Palette sombre ──────────────────────────────────────────────────────────
// Reproduit exactement les valeurs actuelles de theme.ts.
// Aucun changement visuel en sombre — c'est la « photo gelée ».
```

Remplacer par :

```ts
// ─── Palette sombre ──────────────────────────────────────────────────────────
// Les couleurs sombres de Junix, telles qu'au premier jour.
```

<!-- texte: src/constants/palettes.ts -->

```ts
// ─── Palette claire ──────────────────────────────────────────────────────────
// Spec master prompt — crème chaleureuse, pas de blanc pur.
// Toutes les couleurs d'accent sont assombries pour garantir ≥ 4.5:1 sur crème.

/**
 * A palette in the colours of a theme (sheet 042): the main colour (buttons, links, ticks, the
 * active tab, the shadows' tint), the colour of « À faire » (the tertiary accent) and of « Moment ».
 * The surfaces, the texts, the red of « urgent » and the green of « done » do not change.
 * With the colours of Junix, it gives back the palette unchanged.
 */
```

Remplacer par :

```ts
// ─── Palette claire ──────────────────────────────────────────────────────────
// Une crème chaleureuse, pas de blanc pur.
// Toutes les couleurs d'accent sont assombries pour garantir ≥ 4,5:1 sur la crème.

/**
 * Une palette aux couleurs d'un thème (fiche 042) : la couleur principale (boutons, liens, coches,
 * onglet actif, teinte des ombres), celle de « À faire » (l'accent tertiaire) et de « Moment ».
 * Les surfaces, les textes, le rouge d'« urgent » et le vert de « fait » ne changent pas.
 * Avec les couleurs de Junix, elle redonne la palette telle quelle.
 */
```

<!-- texte: src/constants/palettes.ts -->

```ts
/**
 * The dark grays with a light tint of the theme (sheet 042), like the Android apps of today: the
 * page, the cards, the bars, the lines and the texts lean towards the main colour, a few percent.
 * Junix (violet) keeps its own grays, which already lean towards violet.
 */
```

Remplacer par :

```ts
/**
 * Les gris sombres légèrement teintés du thème (fiche 042), comme les applis Android
 * d'aujourd'hui : la page, les cartes, les barres, les lignes et les textes penchent de quelques
 * pour cent vers la couleur principale. Junix (violet) garde ses gris, qui penchent déjà vers le violet.
 */
```

<!-- texte: src/constants/palettes.ts -->

```ts
/**
 * Neutre (study 001, 16.11; sheet 041): plain gentle colours, neither dark nor dull. A gray-blue
 * page, white cards with a thin border, a plain bottom bar, no glow and no glass. The texts keep
 * the contrasts of the light theme (checked on #EEF1F5 and on white).
 */
```

Remplacer par :

```ts
/**
 * Neutre (étude 001, 16.11 ; fiche 041) : des couleurs unies et douces, ni sombres ni ternes. Une
 * page gris-bleu, des cartes blanches à fine bordure, une barre du bas unie, ni lueur ni verre.
 * Les textes gardent les contrastes du thème clair (vérifiés sur #EEF1F5 et sur le blanc).
 */
```

<!-- texte: src/constants/palettes.ts -->

```ts
      primary: '#26303B', // 12.0:1 on #EEF1F5
      variant: '#5A6573', // 5.2:1 on #EEF1F5
      inactive: '#5A6573',
      disabled: '#636D7B', // 4.6:1 on #EEF1F5
```

Remplacer par :

```ts
      primary: '#26303B', // 12,0:1 sur #EEF1F5
      variant: '#5A6573', // 5,2:1 sur #EEF1F5
      inactive: '#5A6573',
      disabled: '#636D7B', // 4,6:1 sur #EEF1F5
```

<!-- texte: src/constants/palettes.ts -->

```ts
    moment: '#A8500A', // 4.7:1 on #F2EDE8 and on the gray-blue of Neutre (sheet 042)
```

Remplacer par :

```ts
    moment: '#A8500A', // 4,7:1 sur #F2EDE8 et sur le gris-bleu de Neutre (fiche 042)
```

#### `src/constants/theme.ts`

<!-- texte: src/constants/theme.ts -->

```ts
/**
 * Design system tokens pour Junix Pulse.
 * Palette sombre avec violet électrique (primary) et cyan numérique (tertiary).
 * Basé sur les tokens définis dans le contrat produit V1.0.
 */
```

Remplacer par :

```ts
/**
 * Les mesures du design de Junix Pulse : espacements, rayons, typographie, polices, la lueur des
 * cartes, la hauteur de la barre d'onglets.
 * Les premières constantes (Surface, Texte, Contour, Principale, Tertiaire, Erreur, Succes,
 * Priorite, Degrade, Ombre, Duree, Couleurs) datent de la version 1 et ne sont plus utilisées :
 * les couleurs viennent des palettes (palettes.ts). Leurs clés `default` et `primary` restent en
 * anglais (le même mot sert à Platform.select et aux tons de lueur).
 */
```

<!-- texte: src/constants/theme.ts -->

```ts
// ─── Thème principal (compatibilité legacy) ──────────────────────────────────
```

Remplacer par :

```ts
// ─── Couleurs de la version 1 (plus utilisées) ───────────────────────────────
```

<!-- texte: src/constants/theme.ts -->

```ts
// Hauteur totale approximative occupée par la tab bar flottante (contenu + marges + safe area).
// Utiliser pour le paddingBottom des listes et le positionnement des FAB.
```

Remplacer par :

```ts
// Hauteur totale approximative de la barre d'onglets flottante (contenu + marges + zone sûre).
// Sert à la marge du bas des listes et à la place des boutons flottants.
```

#### `src/constants/ambient.ts`

<!-- texte: src/constants/ambient.ts -->

```ts
/**
 * Settings of the animated ambient background.
 * Source of truth: docs/ambient/BRIEF-fond-ambient-junix-pulse.md
 */
```

Remplacer par :

```ts
/**
 * Les réglages du fond d'ambiance animé.
 * Référence : docs/ambient/BRIEF-fond-ambient-junix-pulse.md
 */
```

<!-- texte: src/constants/ambient.ts -->

```ts
/** Single switch: `false` leaves the plain theme background, with no halo and no animation. */
```

Remplacer par :

```ts
/** Un seul interrupteur : `false` laisse le fond uni du thème, sans halo ni animation. */
```

<!-- texte: src/constants/ambient.ts -->

```ts
/** Below this amount of RAM, the device only draws `AMBIENT_LOW_END_HALO_COUNT` halos. */
```

Remplacer par :

```ts
/** Sous cette mémoire vive, le téléphone ne dessine que AMBIANCE_HALOS_PETIT_TELEPHONE halos. */
```

<!-- texte: src/constants/ambient.ts -->

```ts
/** Longest step of the animation clock, so that a long frame never makes the halos jump. */
```

Remplacer par :

```ts
/** Le plus long pas de l'horloge de l'animation : une image lente ne fait jamais sauter les halos. */
```

<!-- texte: src/constants/ambient.ts -->

```ts
/**
 * Radius of the gradient, in % of the halo size. It reaches the corners of the square, like the
 * CSS `radial-gradient(circle, ...)` of the reference, so the stops below match its rendering.
 */
```

Remplacer par :

```ts
/**
 * Le rayon du dégradé, en % de la taille du halo. Il atteint les coins du carré, comme le
 * `radial-gradient(circle, ...)` CSS de la référence : les arrêts ci-dessous donnent le même rendu.
 */
```

<!-- texte: src/constants/ambient.ts -->

```ts
  /** Diameter, in % of the screen width. */
```

Remplacer par :

```ts
  /** Diamètre, en % de la largeur de l'écran. */
```

<!-- texte: src/constants/ambient.ts -->

```ts
  /** Center, in % of the screen. */
```

Remplacer par :

```ts
  /** Centre, en % de l'écran. */
```

<!-- texte: src/constants/ambient.ts -->

```ts
/** Ordered by priority: low-end devices keep the first ones. */
```

Remplacer par :

```ts
/** Rangés par importance : les petits téléphones gardent les premiers. */
```

#### `src/constants/item-forms.ts`

<!-- texte: src/constants/item-forms.ts -->

```ts
/**
 * The create forms of the two families (study 001, 12.2 "2-B"; sheet 012): each family declares
 * its sections, in order, and the fields folded under "More options". One set of bricks draws
 * them, so a field added or removed tomorrow is a line here and its brick, not every screen.
 */
```

Remplacer par :

```ts
/**
 * Les formulaires de création des deux familles (étude 001, 12.2 « 2-B » ; fiche 012) : chaque
 * famille déclare ses sections, dans l'ordre, et les champs repliés sous « Plus d'options ». Un
 * seul jeu de briques les dessine : un champ ajouté ou retiré demain, c'est une ligne ici et sa
 * brique, pas chaque écran.
 */
```

<!-- texte: src/constants/item-forms.ts -->

```ts
    // The colour of the card (sheet 043)
```

Remplacer par :

```ts
    // La couleur de la carte (fiche 043)
```

<!-- texte: src/constants/item-forms.ts -->

```ts
    // The type right under the title (sheet 023): it is often guessed from it
```

Remplacer par :

```ts
    // La sorte juste sous le titre (fiche 023) : elle s'en devine souvent
```

<!-- texte: src/constants/item-forms.ts -->

```ts
    // The priority chooses how it rings (sheet 032), in place of "How it warns you"
```

Remplacer par :

```ts
    // La priorité choisit comment ça sonne (fiche 032), à la place de « Comment il te prévient »
```

<!-- texte: src/constants/item-forms.ts -->

```ts
/** "Leave … min before", in minutes; 0 is no reminder to leave. */
```

Remplacer par :

```ts
/** « Partir … min avant », en minutes ; 0, c'est pas de rappel de départ. */
```

<!-- texte: src/constants/item-forms.ts -->

```ts
/**
 * With an alert, a todo is saved as a reminder: the priority moves under the alert, and what a
 * reminder does not have (deadline, subtasks) is not offered. Its time to do it stays: it fills
 * that time in the Planning (sheet 033).
 */
```

Remplacer par :

```ts
/**
 * Avec une alerte, un « À faire » est rangé comme un rappel : la priorité passe sous l'alerte, et
 * ce qu'un rappel n'a pas (échéance, sous-tâches) n'est pas proposé. Sa durée reste : elle occupe
 * ce temps dans le Planning (fiche 033).
 */
```

<!-- texte: src/constants/item-forms.ts -->

```ts
/** The sections to draw, in order: "Leave … min before" only once a place is written. */
```

Remplacer par :

```ts
/** Les sections à dessiner, dans l'ordre : « Partir … min avant » seulement une fois un lieu écrit. */
```

<!-- texte: src/constants/item-forms.ts -->

```ts
/** The fields under "More options". */
```

Remplacer par :

```ts
/** Les champs sous « Plus d'options ». */
```

<!-- texte: src/constants/item-forms.ts -->

```ts
/** The day of a 'YYYY-MM-DD…' route parameter, or undefined. */
```

Remplacer par :

```ts
/** Le jour d'un paramètre d'adresse 'AAAA-MM-JJ…', ou undefined. */
```

<!-- texte: src/constants/item-forms.ts -->

```ts
/** The hour of a route parameter (0 to 23), or undefined. */
```

Remplacer par :

```ts
/** L'heure d'un paramètre d'adresse (0 à 23), ou undefined. */
```

<!-- texte: src/constants/item-forms.ts -->

```ts
/** When the alert of a todo rings: its day (today when none) at the chosen time, on the phone's clock. */
```

Remplacer par :

```ts
/** Quand sonne l'alerte d'un « À faire » : son jour (aujourd'hui s'il n'en a pas) à l'heure choisie, à l'heure du téléphone. */
```

#### `src/constants/item-kinds.ts`

<!-- texte: src/constants/item-kinds.ts -->

```ts
/**
 * The kinds of item Junix Pulse knows (reminder, task, event), described in one place: their
 * name, the sentence that says what each one is for, their icon, their colour and what they
 * can do. Every screen reads them here, so a kind looks the same everywhere, and a new kind is
 * added here rather than in every screen.
 *
 * The user sees two families rather than three kinds (study 001, 1-B): "À faire", something
 * ticked off once done, with or without an alert (reminders and tasks), and "Moment",
 * something that takes place (events). The data keeps its three kinds; only the screens speak
 * of families.
 */
```

Remplacer par :

```ts
/**
 * Les sortes d'éléments que connaît Junix Pulse (rappel, tâche, moment), décrites en un seul
 * endroit : leur nom, la phrase qui dit à quoi chacune sert, leur icône, leur couleur et ce
 * qu'elles savent faire. Chaque écran les lit ici : une sorte a la même allure partout, et une
 * nouvelle sorte s'ajoute ici plutôt que dans chaque écran.
 *
 * L'utilisateur voit deux familles plutôt que trois sortes (étude 001, 1-B) : « À faire », ce qui
 * se coche une fois fait, avec ou sans alerte (rappels et tâches), et « Moment », ce qui a lieu
 * (événements). Les données gardent leurs trois sortes ('reminder', 'task', 'event') ; seuls les
 * écrans parlent de familles ('todo', 'moment').
 */
```

<!-- texte: src/constants/item-kinds.ts -->

```ts
  /** The same icon on every screen. */
```

Remplacer par :

```ts
  /** La même icône sur chaque écran. */
```

<!-- texte: src/constants/item-kinds.ts -->

```ts
  /** Its name, and the sentence that says what it is for. */
```

Remplacer par :

```ts
  /** Son nom, et la phrase qui dit à quoi elle sert. */
```

<!-- texte: src/constants/item-kinds.ts -->

```ts
/** The colour of each family in each theme: cyan and amber, readable on every surface. */
```

Remplacer par :

```ts
/** La couleur de chaque famille dans chaque mode : cyan et ambre, lisibles sur chaque surface. */
```

<!-- texte: src/constants/item-kinds.ts -->

```ts
  /** The family the user sees it in. */
```

Remplacer par :

```ts
  /** La famille où l'utilisateur la voit. */
```

<!-- texte: src/constants/item-kinds.ts -->

```ts
  /** Its own name, for the places that still need it. */
```

Remplacer par :

```ts
  /** Son propre nom, pour les endroits qui en ont encore besoin. */
```

<!-- texte: src/constants/item-kinds.ts -->

```ts
  /** Ticked off once done. */
```

Remplacer par :

```ts
  /** Se coche une fois fait. */
```

<!-- texte: src/constants/item-kinds.ts -->

```ts
  /** Notifies at its time with nothing to add: shown with a bell. */
```

Remplacer par :

```ts
  /** Prévient à son heure sans rien ajouter : montré avec une cloche. */
```

<!-- texte: src/constants/item-kinds.ts -->

```ts
  /** Has a start and an end. */
```

Remplacer par :

```ts
  /** A un début et une fin. */
```

<!-- texte: src/constants/item-kinds.ts -->

```ts
/**
 * The kinds that hold a list of subtasks (study 001, 15.2): the task only. A reminder differs
 * from a task by its hour alone; the lists written before stay in the data.
 */
```

Remplacer par :

```ts
/**
 * Les sortes qui ont une liste de sous-tâches (étude 001, 15.2) : la tâche seule. Un rappel ne
 * diffère d'une tâche que par son heure ; les listes écrites avant restent dans les données.
 */
```

<!-- texte: src/constants/item-kinds.ts -->

```ts
/** The colour of a family: the theme's when the palette carries it (sheet 042), else Junix's. */
```

Remplacer par :

```ts
/** La couleur d'une famille : celle du thème quand la palette la porte (fiche 042), sinon celle de Junix. */
```

<!-- texte: src/constants/item-kinds.ts -->

```ts
/**
 * The colour of one card (sheet 043): the one chosen for it, in the tone of the light or dark mode,
 * or else the colour of its family.
 */
```

Remplacer par :

```ts
/**
 * La couleur d'une carte (fiche 043) : celle choisie pour elle, dans le ton du mode clair ou
 * sombre, sinon la couleur de sa famille.
 */
```

<!-- texte: src/constants/item-kinds.ts -->

```ts
/** The colour of a kind is the colour of its family. */
```

Remplacer par :

```ts
/** La couleur d'une sorte est la couleur de sa famille. */
```

<!-- texte: src/constants/item-kinds.ts -->

```ts
/** How a kind shows on a card: the icon and the name of its family, and a bell if it rings. */
```

Remplacer par :

```ts
/** Comment une sorte se montre sur une carte : l'icône et le nom de sa famille, et une cloche si elle sonne. */
```

#### `src/constants/moment-kinds.ts`

<!-- texte: src/constants/moment-kinds.ts -->

```ts
/**
 * How each type of moment looks (study 001, 6-C; sheet 023): its icon, its name and its colour
 * in each theme. What a type does lives in domain/rules/moment-kind-rules.ts; both are keyed by
 * the same ids (MOMENT_KINDS), so adding a type is one line here, one there, and its two names.
 * The colours are readable on every surface; the mourning one stays grey and quiet.
 */
```

Remplacer par :

```ts
/**
 * L'allure de chaque sorte de moment (étude 001, 6-C ; fiche 023) : son icône, son nom et sa
 * couleur dans chaque mode. Ce que fait une sorte vit dans domain/rules/moment-kind-rules.ts ;
 * les deux sont rangés par les mêmes ids (MOMENT_KINDS) : ajouter une sorte, c'est une ligne ici,
 * une là-bas, et ses deux noms. Les couleurs se lisent sur chaque surface ; celle du deuil reste
 * grise et discrète.
 */
```

<!-- texte: src/constants/moment-kinds.ts -->

```ts
  // "Autre" keeps the amber of the Moment family, as before the types
```

Remplacer par :

```ts
  // « Autre » garde l'ambre de la famille Moment, comme avant les sortes
```

<!-- texte: src/constants/moment-kinds.ts -->

```ts
/** The look of a saved type; an unknown one looks like "Autre". */
```

Remplacer par :

```ts
/** L'allure d'une sorte rangée ; une inconnue ressemble à « Autre ». */
```

#### `src/constants/onboarding-features.ts`

<!-- texte: src/constants/onboarding-features.ts -->

```ts
/**
 * The flagship features shown on the 2nd onboarding screen (study 001, 16.13; sheet 044).
 * Four, not everything: the rest is found while using the app, and Pulse tells a few secrets later.
 * Pulse points at each card in turn with a sentence of DISCOVER_CARD_MESSAGES (same order; a test
 * keeps both the same length).
 */
```

Remplacer par :

```ts
/**
 * Les atouts montrés sur le 2e écran d'accueil (étude 001, 16.13 ; fiche 044).
 * Quatre, pas tout : le reste se découvre en utilisant l'appli, et Pulse dit quelques secrets plus
 * tard. Pulse montre chaque carte à son tour avec une phrase de DISCOVER_CARD_MESSAGES (même
 * ordre ; un test garde les deux de la même longueur).
 */
```

<!-- texte: src/constants/onboarding-features.ts -->

```ts
  /** Its colour in the palette of the theme. */
```

Remplacer par :

```ts
  /** Sa couleur dans la palette du thème. */
```

#### `src/constants/orb-logo.ts`

<!-- texte: src/constants/orb-logo.ts -->

```ts
/**
 * The orb A1, the Junix Pulse logo, as numbers: the one source of its drawing for the logo in
 * the app (PulseLogo) and the launch animation. The drawings in assets/logo use the same numbers.
 * The orb is drawn around (0, 0), in a square of 180 units.
 */
```

Remplacer par :

```ts
/**
 * L'orbe A1, le logo de Junix Pulse, en nombres : la seule source de son dessin pour le logo de
 * l'appli (PulseLogo) et l'animation de lancement. Les dessins de assets/logo utilisent les mêmes
 * nombres. L'orbe est dessiné autour de (0, 0), dans un carré de 180 unités.
 */
```

<!-- texte: src/constants/orb-logo.ts -->

```ts
/** The ring: its radius and the width of its line. */
```

Remplacer par :

```ts
/** L'anneau : son rayon et l'épaisseur de son trait. */
```

<!-- texte: src/constants/orb-logo.ts -->

```ts
/** Distance around the ring, to draw it little by little. */
```

Remplacer par :

```ts
/** Le tour de l'anneau, pour le dessiner petit à petit. */
```

<!-- texte: src/constants/orb-logo.ts -->

```ts
/** The liquid stays inside this circle, within the ring. */
```

Remplacer par :

```ts
/** Le liquide reste dans ce cercle, à l'intérieur de l'anneau. */
```

<!-- texte: src/constants/orb-logo.ts -->

```ts
/** The heartbeat line that crosses the orb. */
```

Remplacer par :

```ts
/** La ligne du battement de cœur qui traverse l'orbe. */
```

<!-- texte: src/constants/orb-logo.ts -->

```ts
/** Length of the beat line: its six segments added up (223.3), rounded up. */
```

Remplacer par :

```ts
/** La longueur de la ligne du battement : ses six segments additionnés (223,3), arrondie au-dessus. */
```

<!-- texte: src/constants/orb-logo.ts -->

```ts
/** The liquid's surface: a wave 80 units long and 12 deep, at height 18. */
```

Remplacer par :

```ts
/** La surface du liquide : une vague de 80 unités de long et 12 de creux, à la hauteur 18. */
```

<!-- texte: src/constants/orb-logo.ts -->

```ts
/** How far the liquid goes down to be hidden under the ring. */
```

Remplacer par :

```ts
/** De combien le liquide descend pour se cacher sous l'anneau. */
```

<!-- texte: src/constants/orb-logo.ts -->

```ts
/** dark: for a dark background, white beat. light: dark violet beat outlined in white. */
```

Remplacer par :

```ts
/** dark : pour un fond sombre, battement blanc. light : battement violet foncé, bordé de blanc. */
```

<!-- texte: src/constants/orb-logo.ts -->

```ts
/**
 * The liquid's outline. `drop` moves it down (0 = in place, ORB_LIQUID_HIDDEN_DROP = hidden),
 * `slide` moves the wave to the right (one period, 80, gives the same shape again).
 * At (0, 0) it is the drawing of the logo. Also runs on the animation thread ('worklet').
 */
```

Remplacer par :

```ts
/**
 * Le contour du liquide. `descente` le fait descendre (0 = en place, ORBE_DESCENTE_CACHEE =
 * caché), `glissement` pousse la vague vers la droite (une période, 80, redonne la même forme).
 * À (0, 0), c'est le dessin du logo. Tourne aussi sur le fil des animations ('worklet').
 */
```

<!-- texte: src/constants/orb-logo.ts -->

```ts
  // The logo's wave starts at -70: one period further left, it still covers the orb once slid by 80
```

Remplacer par :

```ts
  // La vague du logo commence à -70 : une période plus à gauche, elle couvre encore l'orbe une fois glissée de 80
```

#### `src/constants/planning-look.ts`

<!-- texte: src/constants/planning-look.ts -->

```ts
/**
 * How each thing looks in the Planning (sheet 027): the GlowCard tone, the colour of its badge and
 * its icon, taken from the earlier Day view and kept in one place for the Day and Month views.
 *  - a moment: tone "info", the colour and icon of its type (sheet 023), blue for "Autre";
 *  - a reminder: tone "primary", violet; "urgent" and red when it is urgent;
 *  - a task: tone "success", green;
 *  - the phone's own calendar: no glow, green of the agenda.
 */
```

Remplacer par :

```ts
/**
 * L'allure de chaque chose dans le Planning (fiche 027) : le ton de la carte lumineuse, la couleur
 * de son badge et son icône, repris de l'ancienne vue Jour et gardés en un seul endroit pour les
 * vues Jour et Mois.
 *  - un moment : ton "info", la couleur et l'icône de sa sorte (fiche 023), bleu pour « Autre » ;
 *  - un rappel : ton "primary", violet ; "urgent" et rouge quand il est urgent ;
 *  - une tâche : ton "success", vert ;
 *  - l'agenda du téléphone : sans lueur, le vert de l'agenda.
 */
```

<!-- texte: src/constants/planning-look.ts -->

```ts
  /** The badge, in capitals on the card. */
```

Remplacer par :

```ts
  /** Le badge, en majuscules sur la carte. */
```

<!-- texte: src/constants/planning-look.ts -->

```ts
/** The blue of a moment without a type, as on the earlier Day view. */
```

Remplacer par :

```ts
/** Le bleu d'un moment sans sorte, comme sur l'ancienne vue Jour. */
```

<!-- texte: src/constants/planning-look.ts -->

```ts
/** The green of the tasks, as on the earlier Day view. */
```

Remplacer par :

```ts
/** Le vert des tâches, comme sur l'ancienne vue Jour. */
```

#### `src/constants/pulse-concepts.ts`

<!-- texte: src/constants/pulse-concepts.ts -->

```ts
/**
 * The five things Junix Pulse keeps for you (study 001, 15.1): their order, icon, colour and the
 * keys of their texts. The onboarding shows them as cards (sheet 021); any other screen that
 * explains them reads this list, so a sixth one is added here once (with its texts in both
 * languages and a mascot sentence in DISCOVER_CARD_MESSAGES: a test keeps them in step).
 * Task, reminder and moment take the colour of their family, the same as on every other screen.
 */
```

Remplacer par :

```ts
/**
 * Les cinq choses que Junix Pulse garde pour toi (étude 001, 15.1) : leur ordre, leur icône, leur
 * couleur et les clés de leurs textes. L'accueil les montre en cartes (fiche 021) ; tout autre
 * écran qui les explique lit cette liste : une sixième s'ajoute ici une fois (avec ses textes dans
 * les deux langues et une phrase de Pulse dans DISCOVER_CARD_MESSAGES : un test les garde au pas).
 * Tâche, rappel et moment prennent la couleur de leur famille, comme sur tous les autres écrans.
 */
```

<!-- texte: src/constants/pulse-concepts.ts -->

```ts
  /** The family whose colour it takes, or the palette role it uses. */
  color: { family: ItemFamily } | { role: 'success' | 'tertiary' };
```

Remplacer par :

```ts
  /** La famille dont elle prend la couleur, ou le rôle de la palette qu'elle utilise. */
  color: { family: ItemFamily } | { role: 'succes' | 'tertiaire' };
```

<!-- texte: src/constants/pulse-concepts.ts -->

```ts
    color: { role: 'success' },
```

Remplacer par :

```ts
    color: { role: 'succes' },
```

<!-- texte: src/constants/pulse-concepts.ts -->

```ts
    color: { role: 'tertiary' },
```

Remplacer par :

```ts
    color: { role: 'tertiaire' },
```

<!-- texte: src/constants/pulse-concepts.ts -->

```ts
/** The colour of one of the five things in the current theme. */
export function pulseConceptColor(palette: ThemePalette, concept: PulseConcept): string {
  const color = PULSE_CONCEPT_DEFINITIONS[concept].color;
  return 'family' in color ? itemFamilyColor(palette, color.family) : palette[color.role].default;
```

Remplacer par :

```ts
/** La couleur d'une des cinq choses dans le thème du moment. */
export function pulseConceptColor(palette: ThemePalette, concept: PulseConcept): string {
  const color = PULSE_CONCEPT_DEFINITIONS[concept].color;
  return 'famille' in color ? itemFamilyColor(palette, color.famille) : palette[color.role].defaut;
```

#### `src/constants/tag-colors.ts`

<!-- texte: src/constants/tag-colors.ts -->

```ts
/**
 * The colour of a tag in each theme. The database keeps the name of the colour ("green"), never
 * a value: the same tag is a soft green on the dark theme and a deeper green on the cream one.
 * Every value keeps at least 3:1 against the surfaces of its theme (tested).
 */
```

Remplacer par :

```ts
/**
 * La couleur d'une étiquette dans chaque mode. La base garde le nom de la couleur ("green"), jamais
 * une valeur : la même étiquette est un vert doux sur le thème sombre et un vert plus profond sur la
 * crème. Chaque valeur garde au moins 3:1 face aux surfaces de son mode (testé).
 */
```

#### `src/constants/timezones.ts`

<!-- texte: src/constants/timezones.ts -->

```ts
/**
 * Timezones offered when a person lives elsewhere than the user. The most common ones: the
 * list is a shortcut, not a limit (a zone can still be typed as an IANA name).
 */
```

Remplacer par :

```ts
/**
 * Les fuseaux proposés quand un proche vit ailleurs que l'utilisateur. Les plus courants : la
 * liste est un raccourci, pas une limite (un fuseau peut encore être tapé par son nom IANA).
 */
```

<!-- texte: src/constants/timezones.ts -->

```ts
  /** City, as the user says it in French. */
```

Remplacer par :

```ts
  /** La ville, comme on la dit en français. */
```

<!-- texte: src/constants/timezones.ts -->

```ts
  /** City in English, when it is written differently. */
```

Remplacer par :

```ts
  /** La ville en anglais, quand elle s'écrit autrement. */
```

<!-- texte: src/constants/timezones.ts -->

```ts
  /** IANA name, what is stored. */
```

Remplacer par :

```ts
  /** Le nom IANA, ce qui est rangé. */
```

<!-- texte: src/constants/timezones.ts -->

```ts
/** The option for a stored zone, or null when it is not in the list. */
```

Remplacer par :

```ts
/** L'option d'un fuseau rangé, ou null quand il n'est pas dans la liste. */
```

<!-- texte: src/constants/timezones.ts -->

```ts
/** The city of an option in the language being shown. */
```

Remplacer par :

```ts
/** La ville d'une option dans la langue affichée. */
```

<!-- texte: src/constants/timezones.ts -->

```ts
/** "New York" for a listed zone, otherwise the IANA name itself. */
```

Remplacer par :

```ts
/** « New York » pour un fuseau de la liste, sinon le nom IANA lui-même. */
```

#### `src/app/settings/index.tsx`

<!-- texte: src/app/settings/index.tsx -->

```tsx
  color: 'primary' | 'tertiary' | 'success' | 'error';
}[] = [
  { id: 'notifications', titleKey: 'settingsHub.notifications', icon: 'notifications-outline', color: 'tertiary' },
  { id: 'mascot', titleKey: 'mascotSettings.title', icon: 'happy-outline', color: 'primary' },
  { id: 'security', titleKey: 'settingsHub.security', icon: 'shield-checkmark-outline', color: 'success' },
  { id: 'data', titleKey: 'settingsHub.data', icon: 'cloud-outline', color: 'tertiary' },
];
```

Remplacer par :

```tsx
  color: 'principal' | 'tertiaire' | 'succes' | 'erreur';
}[] = [
  { id: 'notifications', titleKey: 'settingsHub.notifications', icon: 'notifications-outline', color: 'tertiaire' },
  { id: 'mascot', titleKey: 'mascotSettings.title', icon: 'happy-outline', color: 'principal' },
  { id: 'security', titleKey: 'settingsHub.security', icon: 'shield-checkmark-outline', color: 'succes' },
  { id: 'data', titleKey: 'settingsHub.data', icon: 'cloud-outline', color: 'tertiaire' },
];
```

<!-- texte: src/app/settings/index.tsx -->

```tsx
  const hubTint = (color: 'primary' | 'tertiary' | 'success' | 'error') =>
    hexVersRgba(palette[color].default, palette.mode === 'light' ? 0.14 : 0.18);
```

Remplacer par :

```tsx
  const hubTint = (color: 'principal' | 'tertiaire' | 'succes' | 'erreur') =>
    hexVersRgba(palette[color].defaut, palette.mode === 'light' ? 0.14 : 0.18);
```

<!-- texte: src/app/settings/index.tsx -->

```tsx
              <Ionicons name={section.icon} size={20} color={palette[section.color].default} />
```

Remplacer par :

```tsx
              <Ionicons name={section.icon} size={20} color={palette[section.color].defaut} />
```

#### La lecture de la bibliothèque rangée

Le lecteur décrivait la forme lue avec ses propres noms `colors` et `themes`, sans lien avec la forme protégée : l'outil les aurait traduits, et ta bibliothèque se serait relue **vide** (le test de la fiche 052 l'a vu sur la copie). On le relie à la forme rangée : les noms protégés le couvrent alors.

<!-- texte: src/constants/color-themes.ts -->

```ts
    const value = JSON.parse(raw) as { colors?: unknown; themes?: unknown };
```

Remplacer par :

```ts
    const value = JSON.parse(raw) as Partial<Record<keyof ColorLibrary, unknown>>;
```

#### `src/__tests__/item-kinds.test.ts`

Ces lignes comparent à des objets écrits à la main, que le compilateur ne relie pas au type : on les écrit avec leurs noms finaux.

<!-- texte: src/__tests__/item-kinds.test.ts -->

```ts
    expect(ITEM_KIND_DEFINITIONS.reminder).toMatchObject({ checkable: true, ringsByDefault: true, hasTimeRange: false });
    expect(ITEM_KIND_DEFINITIONS.task).toMatchObject({ checkable: true, ringsByDefault: false, hasTimeRange: false });
    expect(ITEM_KIND_DEFINITIONS.event).toMatchObject({ checkable: false, hasTimeRange: true });
```

Remplacer par :

```ts
    expect(ITEM_KIND_DEFINITIONS.reminder).toMatchObject({ seCoche: true, sonneParDefaut: true, aDebutEtFin: false });
    expect(ITEM_KIND_DEFINITIONS.task).toMatchObject({ seCoche: true, sonneParDefaut: false, aDebutEtFin: false });
    expect(ITEM_KIND_DEFINITIONS.event).toMatchObject({ seCoche: false, aDebutEtFin: true });
```

<!-- texte: src/__tests__/item-kinds.test.ts -->

```ts
    expect(itemKindLook('reminder')).toEqual({ icon: 'checkbox-outline', labelKey: 'itemFamily.todo', withAlert: true });
    expect(itemKindLook('task')).toEqual({ icon: 'checkbox-outline', labelKey: 'itemFamily.todo', withAlert: false });
    expect(itemKindLook('event')).toEqual({ icon: 'calendar-outline', labelKey: 'itemFamily.moment', withAlert: false });
```

Remplacer par :

```ts
    expect(itemKindLook('reminder')).toEqual({ icone: 'checkbox-outline', cleLibelle: 'itemFamily.todo', avecAlerte: true });
    expect(itemKindLook('task')).toEqual({ icone: 'checkbox-outline', cleLibelle: 'itemFamily.todo', avecAlerte: false });
    expect(itemKindLook('event')).toEqual({ icone: 'calendar-outline', cleLibelle: 'itemFamily.moment', avecAlerte: false });
```

### Étape 2 — Les noms

#### `src/constants/color-themes.ts`

Les propriétés protégées (étape 0) ne sont pas touchées ; les variables locales qui portent le même nom (`primary`, `todo`, `colors`, `themes`, `name`), si.

<!-- noms: src/constants/color-themes.ts -->

| ancien | nouveau |
|---|---|
| SWATCH_IDS | IDS_PASTILLES |
| SwatchId | IdPastille |
| SwatchTone | TonPastille |
| Swatch | Pastille |
| SWATCHES | PASTILLES |
| default | defaut |
| container | conteneur |
| on | texteSur |
| onContainer | texteSurConteneur |
| gradient | degrade |
| labelKey | cleLibelle |
| softHalo | haloDoux |
| glassPrimary | verrePrincipal |
| controlBorder | bordureControle |
| COLOR_THEME_IDS | IDS_THEMES |
| ColorThemeId | IdTheme |
| HexColor | CouleurHex |
| ColorId | IdCouleur |
| ColorSwatch | PastilleCouleur |
| normalizeHex | normaliserHex |
| value | valeur |
| isSwatch | estPastille |
| isTheme | estTheme |
| colorIdOf | idCouleurDe |
| LIGHT_BACKGROUNDS | FONDS_CLAIRS |
| DARK_GRAYS | GRIS_SOMBRES |
| READABLE | LISIBLE |
| readableOn | lisibleSur |
| color | couleur |
| backgrounds | fonds |
| towards | vers |
| step | pas |
| candidate | candidate |
| background | fond |
| swatchFromHex | pastilleDepuisHex |
| lightDefault | defautClair |
| haloDark | haloSombre |
| tintedGrays | grisTeintes |
| gray | gris |
| darkDefault | defautSombre |
| lightContainer | conteneurClair |
| darkContainer | conteneurSombre |
| button | bouton |
| buttonEnd | finBouton |
| madeSwatches | pastillesFaites |
| swatchFor | pastillePour |
| made | faite |
| colorLabel | libelleCouleur |
| ThemeColors | CouleursTheme |
| ColorTheme | ThemeCouleurs |
| blendHalo | haloMelange |
| COLOR_THEMES | THEMES_COULEURS |
| SWATCH_GROUPS | GROUPES_PASTILLES |
| CustomTheme | ThemePerso |
| ColorLibrary | BibliothequeCouleurs |
| EMPTY_COLOR_LIBRARY | BIBLIOTHEQUE_VIDE |
| MAX_CUSTOM_COLORS | MAX_COULEURS_PERSO |
| MAX_CUSTOM_THEMES | MAX_THEMES_PERSO |
| MAX_THEME_NAME | MAX_NOM_THEME |
| isCustomThemeId | estIdThemePerso |
| parseColorLibrary | lireBibliotheque |
| raw | brut |
| colors | couleurs |
| themes | listeThemes |
| item | element |
| entry | entree |
| primary | principale |
| todo | aFaire |
| name | nom |
| all | toutes |
| withCustomColor | avecCouleurPerso |
| library | bibliotheque |
| withoutCustomColor | sansCouleurPerso |
| withCustomTheme | avecThemePerso |
| exists | existe |
| withoutCustomTheme | sansThemePerso |
| newCustomThemeId | nouvelIdThemePerso |
| now | maintenant |
| random | hasard |
| ColorChoice | ChoixCouleurs |
| DEFAULT_COLOR_CHOICE | CHOIX_COULEURS_DEFAUT |
| customThemeChoice | choixThemePerso |
| baseTheme | themeDeBase |
| choice | choix |
| resolveThemeColors | couleursDuChoix |
| isDefaultColorChoice | estChoixParDefaut |
| swatchOf | couleurDeCarte |
| parseColorChoice | lireChoixCouleurs |
| haloColorsOf | halosDuChoix |
| main | principal |
| blend | melange |

#### `src/constants/palettes.ts`

<!-- noms: src/constants/palettes.ts -->

| ancien | nouveau |
|---|---|
| ThemePalette | PaletteTheme |
| low | bas |
| container | conteneur |
| high | haut |
| highest | tresHaut |
| onSurface | texte |
| primary | principal |
| variant | variante |
| inactive | inactif |
| disabled | desactive |
| outline | contour |
| default | defaut |
| on | texteSur |
| onContainer | texteSurConteneur |
| tertiary | tertiaire |
| family | famille |
| error | erreur |
| success | succes |
| priority | priorite |
| gradient | degrade |
| glassPrimary | verrePrincipal |
| glowCard | carteLumineuse |
| background | fond |
| cornerGlowEnabled | lueurCoinActive |
| topHighlightEnabled | refletHautActif |
| haloEnabled | haloActif |
| borderOpacityNeutral | opaciteBordureNeutre |
| glass | verre |
| card | carte |
| control | controle |
| controlActive | controleActif |
| nav | navigation |
| shadow | ombre |
| color | couleur |
| smOpacity | opacitePetite |
| mdOpacity | opaciteMoyenne |
| statusBarStyle | styleBarreEtat |
| darkPalette | paletteSombre |
| lightPalette | paletteClaire |
| colorize | colorer |
| colors | couleurs |
| main | principale |
| tintedDark | sombreTeinte |
| hue | teinte |
| tint | teinter |
| gray | gris |
| amount | part |
| glassOf | verreDe |
| neutralOf | neutreDe |
| light | claire |

`mode`, `surface`, `base`, `palette` restent (mêmes mots). Les clés `todo` et `moment` de `famille` et les clés `URGENT`… de `priorite` restent : elles sont choisies par une valeur. `backgroundColor` et `borderColor` restent : React Native les lit.

#### `src/constants/theme.ts`

Les clés `soft` et `default` des opacités de lueur restent : la carte lumineuse les choisit par la valeur de son intensité (`'soft' | 'default'`), traduite avec les composants.

<!-- noms: src/constants/theme.ts -->

| ancien | nouveau |
|---|---|
| OnSurface | Texte |
| Outline | Contour |
| Primary | Principale |
| Tertiary | Tertiaire |
| Error | Erreur |
| Success | Succes |
| Priority | Priorite |
| Spacing | Espacement |
| Radius | Rayon |
| Typography | Typographie |
| displayLarge | affichageGrand |
| displayMedium | affichageMoyen |
| headlineLarge | enteteGrand |
| headlineMedium | enteteMoyen |
| titleLarge | titreGrand |
| titleMedium | titreMoyen |
| bodyLarge | corpsGrand |
| bodyMedium | corpsMoyen |
| bodySmall | corpsPetit |
| labelLarge | etiquetteGrande |
| labelMedium | etiquetteMoyenne |
| labelSmall | etiquettePetite |
| FontFamily | Police |
| TitleFontFamily | PoliceTitres |
| Gradient | Degrade |
| primaryStart | debutPrincipal |
| primaryEnd | finPrincipal |
| GlowTone | TonLueur |
| Glow | Lueur |
| GlowCardTokens | MesuresCarteLumineuse |
| background | fond |
| radiusList | rayonListe |
| radiusHero | rayonGrande |
| borderOpacityNeutral | opaciteBordureNeutre |
| borderOpacityAccentStrong | opaciteBordureForte |
| borderOpacityAccentMid | opaciteBordureMoyenne |
| borderOpacityAccentSoft | opaciteBordureDouce |
| cornerGlowOpacity | opaciteLueurCoin |
| cornerGlowMidOpacity | opaciteLueurCoinMilieu |
| topHighlightOpacity | opaciteRefletHaut |
| footerSeparatorOpacity | opaciteSeparateurBas |
| haloOpacity | opaciteHalo |
| glass | verre |
| fill | remplissage |
| sheen | lustre |
| specular | eclat |
| edgeLit | bordEclaire |
| edgeShade | bordOmbre |
| blurIntensity | intensiteFlou |
| Shadow | Ombre |
| Duration | Duree |
| fast | rapide |
| slow | lente |
| Colors | Couleurs |
| text | texte |
| textSecondary | texteSecondaire |
| backgroundElement | fondElement |
| backgroundSelected | fondSelectionne |
| tertiary | tertiaire |
| error | erreur |
| outline | contour |
| ThemeColor | CouleurTheme |
| TAB_BAR_TOTAL_HEIGHT | HAUTEUR_BARRE_ONGLETS |
| MaxContentWidth | LargeurContenuMax |
| low | bas |
| container | conteneur |
| high | haut |
| highest | tresHaut |
| variant | variante |
| disabled | desactive |
| on | texteSur |
| onContainer | texteSurConteneur |
| full | plein |

#### `src/constants/ambient.ts`

<!-- noms: src/constants/ambient.ts -->

| ancien | nouveau |
|---|---|
| AMBIENT_ENABLED | AMBIANCE_ACTIVE |
| AMBIENT_THEME_FADE_MS | AMBIANCE_FONDU_THEME_MS |
| AMBIENT_REVEAL_FADE_MS | AMBIANCE_FONDU_APPARITION_MS |
| AMBIENT_LOW_END_MAX_MEMORY_BYTES | AMBIANCE_MEMOIRE_PETIT_TELEPHONE |
| AMBIENT_LOW_END_HALO_COUNT | AMBIANCE_HALOS_PETIT_TELEPHONE |
| AMBIENT_MAX_FRAME_DELTA_MS | AMBIANCE_PAS_MAX_MS |
| AMBIENT_GRADIENT_RADIUS | AMBIANCE_RAYON_DEGRADE |
| AMBIENT_GRADIENT_STOPS | AMBIANCE_ARRETS_DEGRADE |
| AmbientThemeMode | ModeAmbiance |
| AmbientHaloConfig | ReglageHalo |
| color | couleur |
| opacity | opacite |
| sizePercent | taillePourcent |
| center | centre |
| motion | mouvement |
| AMBIENT_HALOS | HALOS_AMBIANCE |

#### `src/constants/item-forms.ts`

<!-- noms: src/constants/item-forms.ts -->

| ancien | nouveau |
|---|---|
| FormSectionId | IdSection |
| MoreFieldId | IdChampPlus |
| ItemFormDefinition | DefinitionFormulaire |
| more | plus |
| ITEM_FORMS | FORMULAIRES |
| LEAVE_OPTIONS | OPTIONS_DEPART |
| FormState | EtatFormulaire |
| alert | alerte |
| place | lieu |
| HIDDEN_WITH_ALERT | CACHES_AVEC_ALERTE |
| visibleSections | sectionsVisibles |
| family | famille |
| state | etat |
| visibleMoreFields | champsPlusVisibles |
| field | champ |
| dayParam | paramJour |
| value | valeur |
| match | trouve |
| hourParam | paramHeure |
| alertMoment | momentAlerte |
| day | jour |
| time | heureChoisie |
| parts | morceaux |
| year | annee |
| month | mois |

`hour` et `minute` restent : ce sont aussi les noms de l'heure choisie dans les formulaires (traduits avec eux).

#### `src/constants/item-kinds.ts`

<!-- noms: src/constants/item-kinds.ts -->

| ancien | nouveau |
|---|---|
| ITEM_FAMILIES | FAMILLES |
| ItemFamily | Famille |
| ItemFamilyDefinition | DefinitionFamille |
| family | famille |
| icon | icone |
| labelKey | cleLibelle |
| taglineKey | cleSousTitre |
| ITEM_FAMILY_DEFINITIONS | DEFINITIONS_FAMILLES |
| ITEM_FAMILY_COLORS | COULEURS_FAMILLES |
| ITEM_KINDS | SORTES |
| ItemKind | Sorte |
| ItemKindDefinition | DefinitionSorte |
| kind | sorte |
| checkable | seCoche |
| ringsByDefault | sonneParDefaut |
| hasTimeRange | aDebutEtFin |
| KINDS_WITH_SUBTASKS | SORTES_AVEC_SOUS_TACHES |
| ITEM_KIND_DEFINITIONS | DEFINITIONS_SORTES |
| itemFamilyColor | couleurFamille |
| itemColorOf | couleurCarte |
| color | couleur |
| itemKindColor | couleurSorte |
| itemKindLook | allureSorte |
| withAlert | avecAlerte |

#### `src/constants/moment-kinds.ts`

<!-- noms: src/constants/moment-kinds.ts -->

| ancien | nouveau |
|---|---|
| MomentKindLook | AllureMoment |
| icon | icone |
| labelKey | cleLibelle |
| color | couleur |
| MOMENT_KIND_LOOKS | ALLURES_MOMENTS |
| momentKindLook | allureMoment |
| kind | sorte |
| momentKindColor | couleurMoment |
| look | allure |

#### `src/constants/onboarding-features.ts`

<!-- noms: src/constants/onboarding-features.ts -->

| ancien | nouveau |
|---|---|
| ONBOARDING_FEATURES | ATOUTS_ACCUEIL |
| OnboardingFeature | AtoutAccueil |
| OnboardingFeatureDefinition | DefinitionAtout |
| icon | icone |
| titleKey | cleTitre |
| descKey | cleDescription |
| color | couleur |
| ONBOARDING_FEATURE_DEFINITIONS | DEFINITIONS_ATOUTS |

#### `src/constants/orb-logo.ts`

<!-- noms: src/constants/orb-logo.ts -->

| ancien | nouveau |
|---|---|
| ORB_VIEWBOX | ORBE_CADRE |
| ORB_VIEWBOX_SIZE | ORBE_TAILLE_CADRE |
| ORB_RING | ORBE_ANNEAU |
| radius | rayon |
| stroke | trait |
| ORB_RING_LENGTH | ORBE_TOUR_ANNEAU |
| ORB_LIQUID_RADIUS | ORBE_RAYON_LIQUIDE |
| ORB_BEAT_PATH | ORBE_TRACE_BATTEMENT |
| ORB_BEAT_LENGTH | ORBE_LONGUEUR_BATTEMENT |
| ORB_BEAT_STROKE | ORBE_TRAIT_BATTEMENT |
| ORB_BEAT_OUTLINE_STROKE | ORBE_TRAIT_BORD_BATTEMENT |
| ORB_WAVE | ORBE_VAGUE |
| period | periode |
| depth | creux |
| surfaceY | hauteurSurface |
| ORB_LIQUID_HIDDEN_DROP | ORBE_DESCENTE_CACHEE |
| ORB_COLORS | ORBE_COULEURS |
| ringFrom | anneauDebut |
| ringTo | anneauFin |
| liquidFrom | liquideDebut |
| liquidTo | liquideFin |
| OrbVariant | VarianteOrbe |
| ORB_VARIANTS | ORBE_VARIANTES |
| beat | battement |
| beatOutline | bordBattement |
| liquidOpacity | opaciteLiquide |
| orbWavePath | traceVagueOrbe |
| drop | descente |
| slide | glissement |
| half | moitie |
| step | pas |

#### `src/constants/planning-look.ts`

<!-- noms: src/constants/planning-look.ts -->

| ancien | nouveau |
|---|---|
| PlanningKind | SortePlanning |
| PlanningLook | AllurePlanning |
| tone | ton |
| color | couleur |
| icon | icone |
| labelKey | cleLibelle |
| eventAccent | accentMoment |
| taskAccent | accentTache |
| planningLook | allurePlanning |
| kind | sorte |
| momentKind | sorteMoment |
| priority | priorite |
| typed | aUneSorte |

#### `src/constants/pulse-concepts.ts`

<!-- noms: src/constants/pulse-concepts.ts -->

| ancien | nouveau |
|---|---|
| PULSE_CONCEPTS | NOTIONS_PULSE |
| PulseConcept | NotionPulse |
| PulseConceptDefinition | DefinitionNotion |
| icon | icone |
| color | couleur |
| family | famille |
| titleKey | cleTitre |
| descKey | cleDescription |
| exampleKey | cleExemple |
| PULSE_CONCEPT_DEFINITIONS | DEFINITIONS_NOTIONS |
| pulseConceptColor | couleurNotion |
| concept | notion |

#### `src/constants/tag-colors.ts`

<!-- noms: src/constants/tag-colors.ts -->

| ancien | nouveau |
|---|---|
| TAG_COLOR_VALUES | VALEURS_COULEURS_ETIQUETTES |
| tagColorValue | valeurCouleurEtiquette |
| color | couleur |

#### `src/constants/timezones.ts`

<!-- noms: src/constants/timezones.ts -->

| ancien | nouveau |
|---|---|
| TimezoneOption | OptionFuseau |
| city | ville |
| cityEn | villeEn |
| value | valeur |
| COMMON_TIMEZONES | FUSEAUX_COURANTS |
| timezoneOption | optionFuseau |
| timezoneCity | villeFuseau |
| language | langue |
| timezoneLabel | libelleFuseau |

### Étape 3 — Les fichiers

<!-- fichiers -->

| ancien chemin | nouveau chemin |
|---|---|
| src/constants/color-themes.ts | src/constants/themes-couleurs.ts |
| src/constants/ambient.ts | src/constants/ambiance.ts |
| src/constants/item-forms.ts | src/constants/formulaires.ts |
| src/constants/item-kinds.ts | src/constants/familles.ts |
| src/constants/moment-kinds.ts | src/constants/sortes-moments.ts |
| src/constants/onboarding-features.ts | src/constants/atouts-accueil.ts |
| src/constants/orb-logo.ts | src/constants/logo-orbe.ts |
| src/constants/planning-look.ts | src/constants/allure-planning.ts |
| src/constants/pulse-concepts.ts | src/constants/notions-pulse.ts |
| src/constants/tag-colors.ts | src/constants/couleurs-etiquettes.ts |
| src/constants/timezones.ts | src/constants/fuseaux-horaires.ts |

## 8. Vérifications

| Quoi | Commande | Attendu |
|---|---|---|
| Les types | `npx tsc --noEmit` | aucune erreur |
| Le style | `npx eslint src` | aucune erreur |
| Les tests | `npx jest` | `Tests: 2422 passed` |
| Tes réglages se relisent | web : Paramètres | ton thème « Essai » toujours choisi, ses couleurs appliquées |
| Les couleurs des rubriques | web : bas des Paramètres | Notifications, Pulse, Sécurité, Sauvegarde gardent leur couleur |
| Clair / sombre | web : Paramètres → Clair puis Sombre | la crème, puis le sombre, aux couleurs du thème |

## 9. Dépannage — ce que la copie d'essai a montré

| Symptôme | Cause | Correction (déjà dans la fiche) |
|---|---|---|
| `Property 'default' does not exist` dans les paramètres et `notions-pulse.ts` | un mot entre guillemets changé à l'étape 1 coupe le lien que suit le compilateur | ces lignes sont écrites directement dans leur forme finale (`.defaut`, `color.famille`) |
| `'soft' can't be used to index` dans GlowCard | les clés `soft` / `default` des lueurs sont choisies par une valeur | `soft` n'est pas traduit |
| `Property 'cleLibelle' is missing` | `Omit<Swatch, 'id' | 'labelKey'>` nomme la propriété entre guillemets | bloc texte avec `'cleLibelle'` |
| **la bibliothèque se relit vide** (test de la fiche 052) | le lecteur décrivait la forme lue avec ses propres `colors` / `themes`, sans lien avec la forme protégée | le lecteur est relié à la forme rangée : `Partial<Record<keyof ColorLibrary, unknown>>` |
| 3 tests de `item-kinds` | ils comparent à des objets écrits à la main | lignes écrites avec les noms finaux |
| Sur le web, les onglets se voient l'un sous l'autre | **pas lié à la fiche** : sur le web, la navigation laisse les onglets inactifs en place, et les pages sont transparentes pour le fond d'ambiance | rien ici ; sur le téléphone, les onglets inactifs sont détachés |

La leçon pour les fiches suivantes : **tout ce qui est rangé en JSON doit être lu à travers son type protégé**, jamais à travers une forme écrite à côté.

## 10. Résultat (2 décembre 2026)

- 364 noms traduits, 11 fichiers renommés, 175 fichiers touchés ; le projet est identique à la copie d'essai (aux fins de ligne près).
- `tsc` et `eslint` sans erreur ; 116 suites, 2422 tests passés (sur la copie, puis le projet identique).
- Vu sur le web : lancement et logo, accueil, Planning, À faire, Paramètres (ton thème « Essai » relu), clair et sombre.
- Pas d'APK pour cette fiche.
