# FICHE OPÉRATOIRE N° 049 — Plus de couleurs : le thème Rubis, et 6 couleurs de plus

Projet : **Junix Pulse** · Date : 2 décembre 2026 · Suite de : [FICHE 048](FICHE-048-dictee-plus-precise.md)

---

## 1. Objectif

| Ta demande | Ce que fait cette fiche |
|---|---|
| un thème qui va avec le rouge ou une de ses nuances | le thème **Rubis** : un rouge profond (bouton, liens, onglet actif, halos), le **Marine** pour « À faire », l'**Ambre** pour « Moment » |
| plus de couleurs dans « Personnaliser » | **6 couleurs de plus**, soit 14 : des tons plus profonds et sobres (**Rubis, Marine, Kaki, Bronze**) et des tons plus doux et vifs (**Magenta, Lavande**) |
| des couleurs qui vont avec le projet | deux thèmes de plus pour les montrer : **Nuit** (Marine, Cyan, Bronze) et **Orchidée** (Magenta, Lavande, Cyan) ; la grille des thèmes fait ainsi 3 × 3 |

Les 14 couleurs servent aussi à **la couleur d'une carte** (fiche 043), dans les formulaires.

## 2. État de départ

| À vérifier | Comment | Résultat attendu |
|---|---|---|
| La fiche 048 est appliquée | `git log -1` | commit `b5045bd` ou après |
| Tout passe | `npx jest` | `Tests: 2407 passed` |

## 3. Matériel

Rien de nouveau.

## 4. Hypothèses

- Le **rouge d'« urgent » ne change pas** : sa couleur est son sens. Le Rubis est un cramoisi plus profond (`#B3192E`), différent du rouge d'urgence (`#DC2626`) ; dans le thème Rubis, les priorités gardent leurs couleurs.
- Chaque couleur a une version claire et une version sombre **lisibles à 4,5:1** sur toutes les surfaces : le test de la fiche 042 les vérifie toutes, les nouvelles comprises.
- Les noms de l'appli ne parlent pas de « masculin » ou « féminin » : chacun choisit ce qui lui plaît.
- Aucune migration : une couleur se garde par son nom (`ruby`, `navy`…), comme avant.

## 5. Carte de l'intervention

| Fichier | Action |
|---|---|
| `constants/color-themes.ts` | les 6 couleurs (`SWATCHES`) et les 3 thèmes (`COLOR_THEMES`) |
| `i18n/messages-rest-fr.ts`, `messages-rest-en.ts` | leurs noms |
| `__tests__/color-themes.test.ts` | 3 tests de plus |

Le sélecteur de thème (`ColorThemePicker`) et le choix de couleur des cartes (`CardColorField`) lisent ces listes : ils n'ont pas besoin de changer.

## 6. Sauvegarde

`git status` (fiche 048 appliquée, hors `docs/motion/`). Aucune migration.

## 7. Pas à pas

Le plus simple : `node docs/fiches/outils/appliquer-fiche-049.js .` (après la fiche 048) fait toutes les étapes ci-dessous ; puis l'APK (fiche 003).

### Étape 1 — Les 6 couleurs et les 3 thèmes

**Pourquoi** : Dans `color-themes.ts`, `SWATCH_IDS` passe de 8 à 14 noms, et `SWATCHES` reçoit leurs tons : pour chacun, une version claire (assez foncée pour 4,5:1 sur la crème, le blanc et le gris-bleu de Neutre) et une version sombre (assez claire sur les gris sombres), un remplissage pâle ou profond, et les halos. Le Rubis sombre est `#FF8A8A` : un premier essai plus rosé (`#FFA8B0`) ne faisait pas assez rouge à l'écran. `COLOR_THEME_IDS` reçoit `ruby`, `night` et `orchid`, et `COLOR_THEMES` leurs trois couleurs et leur halo du milieu.

Repère (Ctrl+F) : la première ligne de chaque bloc « Chercher ». Le script `appliquer-fiche-049.js` fait tous ces changements d'un coup, et refuse d'écrire si un bloc ne se trouve pas exactement une fois.

#### `src/constants/color-themes.ts`


Changement 1 sur 4. Chercher :

<!-- bloc: color-themes-1-avant -->

```ts
/**
 * The colour themes (study 001, 16.11; sheet 042).
 *
 * A theme picks three of the 8 colours below: the main colour (buttons, links, ticks, the active
 * tab, the first halo), the colour of « À faire » and the colour of « Moment ». The user can then
 * change any of the three alone. « Junix » gives back exactly the colours the app had before.
 *
 * Each colour has a light version (dark enough for 4.5:1 on the cream, the white and the gray-blue)
 * and a dark version (light enough for 4.5:1 on the dark surfaces): a test checks both.
 * The red of « urgent » and the green of « done » are not here: their colour is their meaning.
 */

import type { MessageKey } from '@/i18n';

export const SWATCH_IDS = ['violet', 'blue', 'cyan', 'green', 'amber', 'coral', 'pink', 'slate'] as const;
export type SwatchId = (typeof SWATCH_IDS)[number];

export interface SwatchTone {
```

Remplacer par :

<!-- bloc: color-themes-1-apres -->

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
 */

import type { MessageKey } from '@/i18n';

export const SWATCH_IDS = [
  'violet', 'blue', 'cyan', 'green', 'amber', 'coral', 'pink', 'slate',
  'ruby', 'navy', 'olive', 'bronze', 'magenta', 'lavender',
] as const;
export type SwatchId = (typeof SWATCH_IDS)[number];

export interface SwatchTone {
```

Changement 2 sur 4. Chercher :

<!-- bloc: color-themes-2-avant -->

```ts
    halo: { light: '#CBD5E1', dark: '#64748B' },
    softHalo: { light: '#E2E8F0', dark: '#475569' },
  },
};

export const COLOR_THEME_IDS = ['junix', 'ocean', 'forest', 'dawn', 'rose', 'slate'] as const;
export type ColorThemeId = (typeof COLOR_THEME_IDS)[number];

/** The three colours a theme decides. */
```

Remplacer par :

<!-- bloc: color-themes-2-apres -->

```ts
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

/** The three colours a theme decides. */
```

Changement 3 sur 4. Chercher :

<!-- bloc: color-themes-3-avant -->

```ts
  dawn: { id: 'dawn', labelKey: 'colorTheme.dawn', primary: 'coral', todo: 'pink', moment: 'amber', blendHalo: { light: '#FDA4AF', dark: '#F43F5E' } },
  rose: { id: 'rose', labelKey: 'colorTheme.rose', primary: 'pink', todo: 'violet', moment: 'coral', blendHalo: { light: '#F0ABFC', dark: '#C026D3' } },
  slate: { id: 'slate', labelKey: 'colorTheme.slate', primary: 'slate', todo: 'cyan', moment: 'violet', blendHalo: { light: '#BAE6FD', dark: '#38BDF8' } },
};

/** What the user chose: a theme, and maybe one colour changed by hand. Saved as is. */
```

Remplacer par :

<!-- bloc: color-themes-3-apres -->

```ts
  dawn: { id: 'dawn', labelKey: 'colorTheme.dawn', primary: 'coral', todo: 'pink', moment: 'amber', blendHalo: { light: '#FDA4AF', dark: '#F43F5E' } },
  rose: { id: 'rose', labelKey: 'colorTheme.rose', primary: 'pink', todo: 'violet', moment: 'coral', blendHalo: { light: '#F0ABFC', dark: '#C026D3' } },
  slate: { id: 'slate', labelKey: 'colorTheme.slate', primary: 'slate', todo: 'cyan', moment: 'violet', blendHalo: { light: '#BAE6FD', dark: '#38BDF8' } },
  ruby: { id: 'ruby', labelKey: 'colorTheme.ruby', primary: 'ruby', todo: 'navy', moment: 'amber', blendHalo: { light: '#F9A8D4', dark: '#BE185D' } },
  night: { id: 'night', labelKey: 'colorTheme.night', primary: 'navy', todo: 'cyan', moment: 'bronze', blendHalo: { light: '#A5B4FC', dark: '#4F46E5' } },
  orchid: { id: 'orchid', labelKey: 'colorTheme.orchid', primary: 'magenta', todo: 'lavender', moment: 'cyan', blendHalo: { light: '#F5D0FE', dark: '#C026D3' } },
};

/** What the user chose: a theme, and maybe one colour changed by hand. Saved as is. */
```

Changement 4 sur 4. Chercher :

<!-- bloc: color-themes-4-avant -->

```ts
  return colors.primary === junix.primary && colors.todo === junix.todo && colors.moment === junix.moment;
}

/** A saved colour of a card (sheet 043): one of the 8, or undefined (the colour of its family). */
export function swatchOf(value: unknown): SwatchId | undefined {
  return isSwatch(value) ? value : undefined;
}
```

Remplacer par :

<!-- bloc: color-themes-4-apres -->

```ts
  return colors.primary === junix.primary && colors.todo === junix.todo && colors.moment === junix.moment;
}

/** A saved colour of a card (sheet 043): one of the 14, or undefined (the colour of its family). */
export function swatchOf(value: unknown): SwatchId | undefined {
  return isSwatch(value) ? value : undefined;
}
```


### Étape 2 — Les noms

**Pourquoi** : Les clés `colors.ruby`… et `colorTheme.ruby`… en français (Rubis, Marine, Kaki, Bronze, Magenta, Lavande ; Rubis, Nuit, Orchidée) et en anglais. Le type des clés vient du fichier français : sans elles, tsc refuse `labelKey`.

Repère (Ctrl+F) : la première ligne de chaque bloc « Chercher ». Le script `appliquer-fiche-049.js` fait tous ces changements d'un coup, et refuse d'écrire si un bloc ne se trouve pas exactement une fois.

#### `src/i18n/messages-rest-fr.ts`


Changement 1 sur 1. Chercher :

<!-- bloc: messages-rest-fr-1-avant -->

```ts
  'colors.coral': 'Corail',
  'colors.pink': 'Rose',
  'colors.slate': 'Ardoise',
  'colorTheme.junix': 'Junix',
  'colorTheme.ocean': 'Océan',
  'colorTheme.forest': 'Forêt',
  'colorTheme.dawn': 'Aurore',
  'colorTheme.rose': 'Pétale',
  'colorTheme.slate': 'Ardoise',
  'itemForm.cardColor': 'Couleur de la carte',
  'itemForm.cardColorFamily': 'Couleur de la famille',
  'onb.hello.title': 'Bienvenue dans Junix Pulse',
```

Remplacer par :

<!-- bloc: messages-rest-fr-1-apres -->

```ts
  'colors.coral': 'Corail',
  'colors.pink': 'Rose',
  'colors.slate': 'Ardoise',
  'colors.ruby': 'Rubis',
  'colors.navy': 'Marine',
  'colors.olive': 'Kaki',
  'colors.bronze': 'Bronze',
  'colors.magenta': 'Magenta',
  'colors.lavender': 'Lavande',
  'colorTheme.junix': 'Junix',
  'colorTheme.ocean': 'Océan',
  'colorTheme.forest': 'Forêt',
  'colorTheme.dawn': 'Aurore',
  'colorTheme.rose': 'Pétale',
  'colorTheme.slate': 'Ardoise',
  'colorTheme.ruby': 'Rubis',
  'colorTheme.night': 'Nuit',
  'colorTheme.orchid': 'Orchidée',
  'itemForm.cardColor': 'Couleur de la carte',
  'itemForm.cardColorFamily': 'Couleur de la famille',
  'onb.hello.title': 'Bienvenue dans Junix Pulse',
```

#### `src/i18n/messages-rest-en.ts`


Changement 1 sur 1. Chercher :

<!-- bloc: messages-rest-en-1-avant -->

```ts
  'colors.coral': 'Coral',
  'colors.pink': 'Pink',
  'colors.slate': 'Slate',
  'colorTheme.junix': 'Junix',
  'colorTheme.ocean': 'Ocean',
  'colorTheme.forest': 'Forest',
  'colorTheme.dawn': 'Dawn',
  'colorTheme.rose': 'Petal',
  'colorTheme.slate': 'Slate',
  'itemForm.cardColor': 'Card colour',
  'itemForm.cardColorFamily': 'Family colour',
  'onb.hello.title': 'Welcome to Junix Pulse',
```

Remplacer par :

<!-- bloc: messages-rest-en-1-apres -->

```ts
  'colors.coral': 'Coral',
  'colors.pink': 'Pink',
  'colors.slate': 'Slate',
  'colors.ruby': 'Ruby',
  'colors.navy': 'Navy',
  'colors.olive': 'Olive',
  'colors.bronze': 'Bronze',
  'colors.magenta': 'Magenta',
  'colors.lavender': 'Lavender',
  'colorTheme.junix': 'Junix',
  'colorTheme.ocean': 'Ocean',
  'colorTheme.forest': 'Forest',
  'colorTheme.dawn': 'Dawn',
  'colorTheme.rose': 'Petal',
  'colorTheme.slate': 'Slate',
  'colorTheme.ruby': 'Ruby',
  'colorTheme.night': 'Night',
  'colorTheme.orchid': 'Orchid',
  'itemForm.cardColor': 'Card colour',
  'itemForm.cardColorFamily': 'Family colour',
  'onb.hello.title': 'Welcome to Junix Pulse',
```


### Étape 3 — Le test

**Pourquoi** : Le test de lisibilité de la fiche 042 passe déjà sur les 14 couleurs, puisqu'il parcourt `SWATCH_IDS`. Trois tests de plus : 14 couleurs et 9 thèmes ; le Rubis n'est pas le rouge d'urgence, qui ne change pas dans le thème Rubis ; deux couleurs n'ont jamais le même ton.

Repère (Ctrl+F) : la première ligne de chaque bloc « Chercher ». Le script `appliquer-fiche-049.js` fait tous ces changements d'un coup, et refuse d'écrire si un bloc ne se trouve pas exactement une fois.

#### `src/__tests__/color-themes.test.ts`


Changement 1 sur 1. Chercher :

<!-- bloc: color-themes-test-1-avant -->

```ts
    expect(parseColorChoice(null)).toEqual(DEFAULT_COLOR_CHOICE);
  });
});
```

Remplacer par :

<!-- bloc: color-themes-test-1-apres -->

```ts
    expect(parseColorChoice(null)).toEqual(DEFAULT_COLOR_CHOICE);
  });
});

describe('more colours and themes (sheet 049)', () => {
  it('offers 14 colours and 9 themes, among them Rubis, Nuit and Orchidée', () => {
    expect(SWATCH_IDS).toHaveLength(14);
    expect(COLOR_THEME_IDS).toHaveLength(9);
    expect(resolveThemeColors({ theme: 'ruby' })).toEqual({ primary: 'ruby', todo: 'navy', moment: 'amber' });
    expect(resolveThemeColors({ theme: 'night' }).primary).toBe('navy');
    expect(resolveThemeColors({ theme: 'orchid' }).primary).toBe('magenta');
    expect(parseColorChoice('{"theme":"ruby","todo":"lavender"}')).toEqual({ theme: 'ruby', todo: 'lavender' });
  });

  it('keeps the ruby apart from the urgent red, which stays the same in the Rubis theme', () => {
    expect(SWATCHES.ruby.light.default).not.toBe(lightPalette.error.default);
    const ruby = colorize(lightPalette, resolveThemeColors({ theme: 'ruby' }));
    expect(ruby.primary.default).toBe(SWATCHES.ruby.light.default);
    expect(ruby.error).toEqual(lightPalette.error);
    expect(ruby.priority).toEqual(lightPalette.priority);
  });

  it('gives every colour its own tone', () => {
    const tones = SWATCH_IDS.map(id => SWATCHES[id].light.default);
    expect(new Set(tones).size).toBe(SWATCH_IDS.length);
  });
});
```


## 8. Test final

| Contrôle | Résultat attendu |
|---|---|
| `npx jest` | tout passe, dont « more colours and themes (sheet 049) » et la lisibilité de chaque couleur |
| Paramètres → Apparence → Thème | 9 thèmes en 3 × 3 : Junix, Océan, Forêt, Aurore, Pétale, Ardoise, **Rubis, Nuit, Orchidée** |
| Toucher **Rubis** | boutons, liens, onglet actif et halos en rouge profond, « À faire » en marine ; un rappel urgent garde son rouge |
| Personnaliser → Couleur principale | 14 pastilles, sur deux lignes |
| Une tâche → Plus d'options → Couleur de la carte | les 14 couleurs |
| Mode sombre | les mêmes couleurs, plus claires, toujours lisibles |

## 9. Dépannage

| Symptôme | Cause | Remède |
|---|---|---|
| « keeps every colour readable » échoue | une nouvelle couleur est trop claire (ou trop sombre en mode sombre) | foncer `light.default` (ou éclaircir `dark.default`) jusqu'à 4,5:1 |
| Un nom affiché « colors.ruby » | la clé manque dans une des deux langues | l'ajouter dans `messages-rest-fr.ts` et `messages-rest-en.ts` |

## 10. Retour en arrière

`git checkout -- <fichiers de la section 5>`. Une carte déjà colorée en Rubis (ou autre nouvelle couleur) reprendra alors la couleur de sa famille : `swatchOf` ne reconnaît plus le nom.

## 11. Lexique

| Mot | En une phrase |
|---|---|
| Pastille (swatch) | une couleur de la palette, avec sa version claire et sa version sombre |
| Thème | trois pastilles choisies ensemble : principale, « À faire », « Moment » |
| Contraste 4,5:1 | l'écart de luminosité minimal entre un texte et son fond pour qu'il se lise bien (règle WCAG) |
| Cramoisi | un rouge profond, tirant légèrement vers le bleu |

## 12. Et après

1. APK et essai sur le téléphone.
2. Commit des fiches 049 (et de la ligne d'essai de la fiche 048), après ton essai.
3. Puis la suite prévue : traduire le code en français.

## Compte rendu d'exécution (2 décembre 2026)

- Lu avant d'écrire : `color-themes.ts`, le sélecteur (`ColorThemePicker`), le choix de couleur des cartes (`CardColorField`), le test de lisibilité de la fiche 042.
- Appliquée à partir des blocs de cette fiche (`appliquer-fiche-049.js`), rejouée sur une copie à l'état de la fiche 048 : identique (4 fichiers).
- Tests : `Test Suites: 115 passed`, `Tests: 2410 passed` ; tsc et eslint sans erreur. Les 6 nouvelles couleurs passent le test de lisibilité du premier coup.
- Vu sur le web (Paramètres → Apparence), en clair et en sombre : les 9 thèmes en 3 × 3, les 14 pastilles de « Couleur principale ». Écart corrigé en route : en sombre, le Rubis (`#FFA8B0`) faisait rose ; il passe à `#FF8A8A`, plus rouge.
- **Pas encore vu sur le téléphone**, ni le choix de couleur d'une carte avec 14 pastilles. Rien n'est encore enregistré dans git.
