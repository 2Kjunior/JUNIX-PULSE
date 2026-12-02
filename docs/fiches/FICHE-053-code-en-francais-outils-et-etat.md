# FICHE OPÉRATOIRE N° 053 — Le code en français (1) : l'outil de renommage, les utilitaires, les hooks et l'état de l'appli

Projet : **Junix Pulse** · Date : 2 décembre 2026 · Suite de : [FICHE 050 à 052](FICHE-050-mes-couleurs-et-mes-themes.md)

---

## 1. Objectif

| Ta demande | Ce que fait cette fiche |
|---|---|
| « traduire le code en français », par fiches | la **première** fiche de traduction : elle apporte l'outil qui servira à toutes les autres, et traduit une petite zone pour le mettre à l'épreuve : `src/utils`, `src/hooks`, `src/store` (565 lignes) |
| tout en français : noms, commentaires, fichiers | les fonctions, variables, types, propriétés et paramètres de ces fichiers, leurs commentaires, et leurs noms de fichiers ; **tous les fichiers qui les utilisent suivent** (environ 150) |
| sans risque pour mes données | aucune valeur écrite dans la base ou les sauvegardes ne change (`'dark'`, `'neutral'`…), aucune migration |

Ce que l'appli affiche ne change pas : c'est le même programme, avec d'autres noms.

## 2. État de départ

| À vérifier | Comment | Résultat attendu |
|---|---|---|
| Les fiches 049 à 052 sont commitées | `git log -1` | commit `9fd3211` ou après |
| Tout passe | `npx jest` | `Tests: 2422 passed` |

## 3. Matériel

Rien de nouveau : l'outil utilise **le compilateur TypeScript déjà installé** dans le projet (`node_modules/typescript`).

## 4. Hypothèses et règles de traduction

Décidées avec toi le 2 décembre 2026 :

- **Tout en français** : noms, commentaires, noms de fichiers. **Sans accents dans le code** (`echeance`, pas `échéance`) : certains outils les supportent mal. Les accents restent dans les commentaires.
- **Les données ne changent pas** : les textes rangés dans la base, les réglages ou les sauvegardes (`'dark'`, `'done'`, `'ruby'`…) restent tels quels ; les noms des propriétés d'un objet rangé en JSON aussi (par exemple le choix des couleurs). Sinon, tes données d'avant ne se reliraient plus.
- **Les clés de traduction de l'interface** (`'settingsScreen.moreThemes'`) restent.
- **Restent en anglais** : les noms des bibliothèques et de leurs fonctions (`useState`, `router`, `useColorScheme`…), les tables et colonnes de la base, les fichiers des routes dans `src/app` (ce sont des adresses), les identifiants natifs déjà installés.
- **Les conventions de React restent** : un hook commence toujours par `use` (`useTransparenceReduite`), un composant par une majuscule.
- Un « set… » devient « changer… » : `setThemeMode` → `changerModeTheme`.

**Pourquoi un outil plutôt qu'un rechercher-remplacer** : remplacer le mot `language` partout casserait `languageSetting`, les clés de traduction et les bibliothèques. L'outil demande au compilateur TypeScript **quel** `language` est déclaré dans ce fichier, et ne renomme que lui et ses utilisations — exactement comme « Renommer le symbole » (F2) dans VS Code.

## 5. Carte de l'intervention

| Fichier | Devient |
|---|---|
| `docs/fiches/outils/renommer.js` | nouveau : l'outil, pour toutes les fiches de traduction |
| `src/utils/color.ts` | `src/utils/couleur.ts` |
| `src/utils/logger.ts` | `src/utils/journal.ts` |
| `src/utils/navigation.ts` | même nom (déjà français) |
| `src/hooks/use-reduce-transparency.ts` | `src/hooks/use-transparence-reduite.ts` |
| `src/hooks/use-safe-reduced-motion.ts` | `src/hooks/use-mouvement-reduit.ts` |
| `src/hooks/use-themed-styles.ts` | `src/hooks/use-styles-du-theme.ts` |
| `src/hooks/use-theme.ts` | même nom (« thème » sans accent) |
| `src/hooks/use-color-scheme.ts` et `.web.ts` | même nom : il porte le nom du hook de React Native qu'il remplace sur le web |
| `src/store/app-store.ts` | `src/store/etat-appli.ts` |
| environ 150 fichiers qui les utilisent | leurs imports et leurs appels suivent |

## 6. Sauvegarde

`git status` propre (hors `docs/motion/`). Pour revenir en arrière : `git checkout -- .` puis `git clean -fd src` (supprime les fichiers renommés).

## 7. Pas à pas

Une seule commande fait tout, et n'écrit rien si un seul changement échoue :

```powershell
node docs/fiches/outils/renommer.js . docs/fiches/FICHE-053-code-en-francais-outils-et-etat.md
```

L'outil lit, dans cet ordre, les trois parties ci-dessous : les **textes** (commentaires), les **noms**, les **fichiers**. Pour le faire à la main dans VS Code : remplacer chaque texte (Ctrl+H), puis pour chaque nom, cliquer dessus dans le fichier indiqué et appuyer sur **F2** ; pour chaque fichier, le renommer dans l'explorateur et accepter « Mettre à jour les imports ».

### Étape 1 — Les commentaires

#### `src/utils/logger.ts`

<!-- texte: src/utils/logger.ts -->

```ts
export const logger = {
```

Remplacer par :

```ts
/** Le journal de l'appli : écrit dans la console en développement seulement, jamais dans l'APK. */
export const logger = {
```

<!-- texte: src/utils/logger.ts -->

```ts
    // Future extension: send to monitoring service (Sentry, etc.)
```

Remplacer par :

```ts
    // Plus tard, peut-être : envoyer à un service de suivi des erreurs (Sentry…)
```

#### `src/utils/navigation.ts`

<!-- texte: src/utils/navigation.ts -->

```ts
/**
 * Leaving a screen that may have been opened directly, by the home screen widget or a
 * notification: with nothing behind it, "back" would do nothing, so it goes home instead.
 */
```

Remplacer par :

```ts
/**
 * Quitter un écran qui a pu être ouvert directement, par le widget ou une notification : sans
 * rien derrière lui, « retour » ne ferait rien, alors on va à l'accueil.
 */
```

#### `src/utils/color.ts`

<!-- texte: src/utils/color.ts -->

```ts
 * CONTRAT PÉDAGOGIQUE :
 * - hexToRgba : transforme #RRGGBB(AA) en rgba(r, g, b, a).
 * - withAlpha : applique une opacité à une couleur hex.
 * - luminance : luminance relative WCAG 2.1 (pour calcul de contraste).
 * - contrastRatio : rapport de contraste WCAG entre deux couleurs.
 * - resolveAccent : adapte une couleur stockée (sombre) pour le mode clair.
 * - resolveScheme : détermine le scheme effectif ('light'|'dark') à partir
 *   du mode utilisateur et du scheme système.
 */
```

Remplacer par :

```ts
 * CONTRAT PÉDAGOGIQUE :
 * - hexVersRgba : transforme #RRGGBB(AA) en rgba(r, g, b, a).
 * - avecOpacite : applique une opacité à une couleur hex.
 * - melangerHex : mélange deux couleurs hex.
 * - luminance : luminance relative WCAG 2.1 (pour calcul de contraste).
 * - rapportContraste : rapport de contraste WCAG entre deux couleurs.
 * - accentAdapte : adapte une couleur stockée (sombre) pour le mode clair.
 * - schemaEffectif : détermine le mode effectif ('light'|'dark') à partir
 *   du mode choisi et de celui du téléphone.
 */
```

<!-- texte: src/utils/color.ts -->

```ts
/** Neutre (sheet 041): a plain light theme, without glow nor glass. */
```

Remplacer par :

```ts
/** Neutre (fiche 041) : un thème clair et uni, sans lueur ni verre. */
```

<!-- texte: src/utils/color.ts -->

```ts
// ─── hexToRgba ───────────────────────────────────────────────────────────────
```

Remplacer par :

```ts
// ─── hexVersRgba ─────────────────────────────────────────────────────────────
```

<!-- texte: src/utils/color.ts -->

```ts
 * hexToRgba('#D0BCFF', 0.5) → 'rgba(208, 188, 255, 0.50)'
 * hexToRgba('#FFF')          → 'rgba(255, 255, 255, 1.00)'
```

Remplacer par :

```ts
 * hexVersRgba('#D0BCFF', 0.5) → 'rgba(208, 188, 255, 0.50)'
 * hexVersRgba('#FFF')          → 'rgba(255, 255, 255, 1.00)'
```

<!-- texte: src/utils/color.ts -->

```ts
// ─── withAlpha ───────────────────────────────────────────────────────────────

/**
 * Raccourci : applique une opacité à une couleur hex.
 * Identique à hexToRgba mais nom plus explicite pour les usages in-component.
 */
```

Remplacer par :

```ts
// ─── avecOpacite ─────────────────────────────────────────────────────────────

/**
 * Raccourci : applique une opacité à une couleur hex.
 * Identique à hexVersRgba, avec un nom plus parlant dans les composants.
 */
```

<!-- texte: src/utils/color.ts -->

```ts
// ─── mixHex ──────────────────────────────────────────────────────────────────

/**
 * Mixes two hex colours: `amount` of the second into the first (0 = the first, 1 = the second).
 * Gives a hex colour (#RRGGBB). Used to tint the dark grays with the theme (sheet 042).
 *
 * @example
 * mixHex('#141414', '#3B82F6', 0.06) → '#161B22'
 */
```

Remplacer par :

```ts
// ─── melangerHex ─────────────────────────────────────────────────────────────

/**
 * Mélange deux couleurs hex : `part` de la seconde dans la première (0 = la première, 1 = la
 * seconde). Donne une couleur hex (#RRGGBB). Sert à teinter les gris sombres du thème (fiche 042).
 *
 * @example
 * melangerHex('#141414', '#3B82F6', 0.06) → '#161B22'
 */
```

<!-- texte: src/utils/color.ts -->

```ts
 * @example
 * contrastRatio('#1C1917', '#FBF7F2') → ~15.8
 * contrastRatio('#6B46C1', '#FBF7F2') → ~5.2
 */
```

Remplacer par :

```ts
 * @example
 * rapportContraste('#1C1917', '#FBF7F2') → ~15.8
 * rapportContraste('#6B46C1', '#FBF7F2') → ~5.2
 */
```

<!-- texte: src/utils/color.ts -->

```ts
// ─── resolveAccent ───────────────────────────────────────────────────────────
```

Remplacer par :

```ts
// ─── accentAdapte ────────────────────────────────────────────────────────────
```

<!-- texte: src/utils/color.ts -->

```ts
 * @param stored    Couleur stockée en base (ex: '#D0BCFF')
 * @param mode      Mode effectif actuel
 * @param lightBg   Fond clair de référence (défaut: '#FBF7F2')
 * @param deepFallback Variante profonde pour le clair (défaut: '#6B46C1')
 * @param minContrast  Contraste minimum acceptable (défaut: 3.0)
```

Remplacer par :

```ts
 * @param stockee   Couleur stockée en base (ex: '#D0BCFF')
 * @param mode      Mode effectif actuel
 * @param fondClair Fond clair de référence (défaut: '#FBF7F2')
 * @param replisProfond Variante profonde pour le clair (défaut: '#6B46C1')
 * @param contrasteMin  Contraste minimum acceptable (défaut: 3.0)
```

<!-- texte: src/utils/color.ts -->

```ts
// ─── resolveScheme ───────────────────────────────────────────────────────────

/**
 * Détermine le scheme effectif à partir du mode choisi par l'utilisateur
 * et du scheme système (fourni par `Appearance.getColorScheme()` ou
 * `useColorScheme()`).
 *
 * @param userMode   'system' | 'light' | 'dark' — préférence utilisateur en DB
 * @param systemScheme 'light' | 'dark' | null — scheme OS courant
 * @returns 'light' | 'dark' — scheme à appliquer
 *
 * @example
 * resolveScheme('system', 'light')  → 'light'
 * resolveScheme('system', 'dark')   → 'dark'
 * resolveScheme('system', null)     → 'dark' (fallback)
 * resolveScheme('light', 'dark')    → 'light'
 * resolveScheme('dark', 'light')    → 'dark'
 */
```

Remplacer par :

```ts
// ─── schemaEffectif ──────────────────────────────────────────────────────────

/**
 * Détermine le mode effectif (clair ou sombre) à partir du mode choisi par l'utilisateur
 * et de celui du téléphone (fourni par `Appearance.getColorScheme()` ou
 * `useColorScheme()`).
 *
 * @param modeChoisi  'system' | 'light' | 'dark' | 'neutral' — le réglage, en base
 * @param schemaTelephone 'light' | 'dark' | null — le mode du téléphone
 * @returns 'light' | 'dark' — le mode à appliquer
 *
 * @example
 * schemaEffectif('system', 'light')  → 'light'
 * schemaEffectif('system', 'dark')   → 'dark'
 * schemaEffectif('system', null)     → 'dark' (par défaut)
 * schemaEffectif('light', 'dark')    → 'light'
 * schemaEffectif('dark', 'light')    → 'dark'
 */
```

<!-- texte: src/utils/color.ts -->

```ts
  // Neutre is a light theme for everything that asks light or dark (sheet 041)
```

Remplacer par :

```ts
  // Neutre est un thème clair pour tout ce qui demande clair ou sombre (fiche 041)
```

<!-- texte: src/utils/color.ts -->

```ts
  // userMode === 'system' : suit le système, fallback sur 'dark' si indéterminé
```

Remplacer par :

```ts
  // 'system' : suit le téléphone, 'dark' s'il ne dit rien
```

#### `src/hooks/use-color-scheme.web.ts`

<!-- texte: src/hooks/use-color-scheme.web.ts -->

```ts
/**
 * To support static rendering, this value needs to be re-calculated on the client side for web
 */
```

Remplacer par :

```ts
/**
 * Sur le web, la page peut être préparée à l'avance (rendu statique) : le mode du navigateur
 * n'est connu qu'une fois la page chargée, alors on répond « clair » jusque-là.
 */
```

#### `src/hooks/use-reduce-transparency.ts`

<!-- texte: src/hooks/use-reduce-transparency.ts -->

```ts
/**
 * Whether the glass gives way to plain backgrounds: asked of the phone (reduce transparency in
 * its accessibility settings) or in the app settings. Kept up to date while mounted.
 */
```

Remplacer par :

```ts
/**
 * Si le verre laisse place à des fonds unis : demandé par le téléphone (réduire la transparence,
 * dans ses réglages d'accessibilité) ou dans les paramètres de l'appli. Tenu à jour tant que
 * l'écran est affiché.
 */
```

<!-- texte: src/hooks/use-reduce-transparency.ts -->

```ts
  // Neutre has no glass: plain backgrounds everywhere (sheet 041)
```

Remplacer par :

```ts
  // Neutre n'a pas de verre : des fonds unis partout (fiche 041)
```

#### `src/hooks/use-safe-reduced-motion.ts`

<!-- texte: src/hooks/use-safe-reduced-motion.ts -->

```ts
 * Combine useReducedMotion de Reanimated 4 et AccessibilityInfo du système d'exploitation.
```

Remplacer par :

```ts
 * Combine useReducedMotion de Reanimated 4 et AccessibilityInfo du téléphone.
```

#### `src/hooks/use-theme.ts`

<!-- texte: src/hooks/use-theme.ts -->

```ts
 * Connecte le mode choisi par l'utilisateur (Zustand), le scheme système (useColorScheme),
 * et la palette correspondante (ThemePalette).
```

Remplacer par :

```ts
 * Relie le mode choisi par l'utilisateur (l'état de l'appli), celui du téléphone
 * (useColorScheme), et la palette qui va avec (ThemePalette).
```

<!-- texte: src/hooks/use-theme.ts -->

```ts
/** Neutre in the colours of Junix (sheet 041). */
```

Remplacer par :

```ts
/** Neutre aux couleurs de Junix (fiche 041). */
```

<!-- texte: src/hooks/use-theme.ts -->

```ts
  /** Scheme résolu effectif ('light' | 'dark') */
```

Remplacer par :

```ts
  /** Mode effectif ('light' | 'dark') */
```

<!-- texte: src/hooks/use-theme.ts -->

```ts
  /** Neutre: plain, without glow, glass nor ambient background (sheet 041) */
```

Remplacer par :

```ts
  /** Neutre : uni, sans lueur, ni verre, ni fond d'ambiance (fiche 041) */
```

<!-- texte: src/hooks/use-theme.ts -->

```ts
  /** Réglage utilisateur courant ('system' | 'light' | 'dark') */
```

Remplacer par :

```ts
  /** Réglage choisi ('system' | 'light' | 'dark' | 'neutral') */
```

<!-- texte: src/hooks/use-theme.ts -->

```ts
  // The palette in the colours of the theme (sheet 042); Neutre is the light one made plain (sheet 041)
```

Remplacer par :

```ts
  // La palette aux couleurs du thème (fiche 042) ; Neutre est la claire rendue unie (fiche 041)
```

<!-- texte: src/hooks/use-theme.ts -->

```ts
    // Junix: the palettes as they are, the same objects as before
```

Remplacer par :

```ts
    // Junix : les palettes telles quelles, les mêmes objets qu'avant
```

#### `src/hooks/use-themed-styles.ts`

<!-- texte: src/hooks/use-themed-styles.ts -->

```ts
 * Pattern de fabrique `makeStyles` :
 * Au lieu d'évaluer `StyleSheet.create` au niveau module (qui fige les couleurs),
 * on passe une fonction pure `(theme: ThemePalette) => StyleSheet` à `useThemedStyles`.
```

Remplacer par :

```ts
 * Une fabrique de styles :
 * au lieu d'évaluer `StyleSheet.create` au niveau du module (qui fige les couleurs),
 * on passe une fonction pure `(theme: ThemePalette) => StyleSheet` à `useStylesDuTheme`.
```

<!-- texte: src/hooks/use-themed-styles.ts -->

```ts
 * const makeStyles = (t: ThemePalette) => StyleSheet.create({
 *   container: { backgroundColor: t.surface.base },
 *   title: { color: t.onSurface.primary },
 * });
 *
 * export function MyComponent() {
 *   const styles = useThemedStyles(makeStyles);
 *   return <View style={styles.container}><Text style={styles.title}>Hello</Text></View>;
 * }
```

Remplacer par :

```ts
 * const fabriquerStyles = (t: ThemePalette) => StyleSheet.create({
 *   cadre: { backgroundColor: t.surface.base },
 *   titre: { color: t.onSurface.primary },
 * });
 *
 * export function MonComposant() {
 *   const styles = useStylesDuTheme(fabriquerStyles);
 *   return <View style={styles.cadre}><Text style={styles.titre}>Bonjour</Text></View>;
 * }
```

#### `src/store/app-store.ts`

<!-- texte: src/store/app-store.ts -->

```ts
/**
 * Store Zustand pour l'état UI global de Junix Pulse.
 * Principe : le store contient l'état d'interface (loading, selections, snackbar).
 * Les données métier viennent des repositories via des hooks locaux.
 */
```

Remplacer par :

```ts
/**
 * L'état de l'appli (Zustand), partagé par tous les écrans.
 * Principe : il contient l'état de l'interface (base prête, thème, langue, bandeau).
 * Les données (rappels, tâches…) viennent des dépôts, lues par chaque écran.
 */
```

<!-- texte: src/store/app-store.ts -->

```ts
// ─── Snackbar (undo de suppression, confirmations) ────────────────────────────
```

Remplacer par :

```ts
// ─── Bandeau du bas (annuler une suppression, confirmations) ─────────────────
```

<!-- texte: src/store/app-store.ts -->

```ts
  /** Glass turned off in the settings: cards and bars on a plain background. */
```

Remplacer par :

```ts
  /** Verre coupé dans les paramètres : cartes et barres sur un fond uni. */
```

<!-- texte: src/store/app-store.ts -->

```ts
  /** The coloured halos behind the pages (sheet 041). */
```

Remplacer par :

```ts
  /** Les halos de couleur derrière les pages (fiche 041). */
```

<!-- texte: src/store/app-store.ts -->

```ts
  /** The colour theme and the colours changed by hand (sheet 042). */
```

Remplacer par :

```ts
  /** Le thème de couleurs et les couleurs changées à la main (fiche 042). */
```

<!-- texte: src/store/app-store.ts -->

```ts
  /** The user's own colours and themes (sheets 051 and 052). */
```

Remplacer par :

```ts
  /** Les couleurs et les thèmes de l'utilisateur (fiches 051 et 052). */
```

<!-- texte: src/store/app-store.ts -->

```ts
  // Snackbar global
```

Remplacer par :

```ts
  // Le bandeau du bas
```

<!-- texte: src/store/app-store.ts -->

```ts
  // Timezone de l'utilisateur
```

Remplacer par :

```ts
  // Le fuseau horaire de l'utilisateur
```

<!-- texte: src/store/app-store.ts -->

```ts
  // DB
  dbReady: false,
```

Remplacer par :

```ts
  // Base de données
  dbReady: false,
```

<!-- texte: src/store/app-store.ts -->

```ts
  // Snackbar
  snackbar: null,
```

Remplacer par :

```ts
  // Bandeau
  snackbar: null,
```

<!-- texte: src/store/app-store.ts -->

```ts
  // Timezone
  userTimezone: 'UTC',
```

Remplacer par :

```ts
  // Fuseau horaire
  userTimezone: 'UTC',
```

### Étape 2 — Les noms

Chaque tableau donne, pour un fichier, l'ancien nom de ce qui y est déclaré et le nouveau. L'outil renomme aussi toutes les utilisations, dans tout le projet.

#### `src/utils/logger.ts`

<!-- noms: src/utils/logger.ts -->

| ancien | nouveau |
|---|---|
| logger | journal |
| warn | avertir |
| error | erreur |

`info` reste (le mot est le même en français).

#### `src/utils/navigation.ts`

<!-- noms: src/utils/navigation.ts -->

| ancien | nouveau |
|---|---|
| closeScreen | fermerEcran |
| fallback | repli |

#### `src/utils/color.ts`

<!-- noms: src/utils/color.ts -->

| ancien | nouveau |
|---|---|
| AppearanceMode | ModeApparence |
| ColorScheme | Schema |
| hexToRgba | hexVersRgba |
| cleaned | nettoye |
| withAlpha | avecOpacite |
| mixHex | melangerHex |
| tint | teinte |
| amount | part |
| channels | canaux |
| value | valeur |
| linearize | lineariser |
| contrastRatio | rapportContraste |
| lighter | plusClaire |
| darker | plusSombre |
| resolveAccent | accentAdapte |
| stored | stockee |
| lightBg | fondClair |
| deepFallback | replisProfond |
| minContrast | contrasteMin |
| resolveScheme | schemaEffectif |
| userMode | modeChoisi |
| systemScheme | schemaTelephone |

#### `src/hooks/use-color-scheme.web.ts`

<!-- noms: src/hooks/use-color-scheme.web.ts -->

| ancien | nouveau |
|---|---|
| hasHydrated | estCharge |
| setHasHydrated | changerEstCharge |
| colorScheme | schema |

`useColorScheme` reste : c'est le nom du hook de React Native que ce fichier remplace sur le web.

#### `src/hooks/use-reduce-transparency.ts`

<!-- noms: src/hooks/use-reduce-transparency.ts -->

| ancien | nouveau |
|---|---|
| useReduceTransparency | useTransparenceReduite |
| systemReduced | reduiteParTelephone |
| setSystemReduced | changerReduiteParTelephone |
| appReduced | reduiteDansAppli |
| neutral | neutre |
| mounted | affiche |
| subscription | abonnement |
| enabled | active |

#### `src/hooks/use-safe-reduced-motion.ts`

<!-- noms: src/hooks/use-safe-reduced-motion.ts -->

| ancien | nouveau |
|---|---|
| useSafeReducedMotion | useMouvementReduit |
| reanimatedReduced | reduitParReanimated |
| systemReduced | reduitParTelephone |
| setSystemReduced | changerReduitParTelephone |
| isMounted | estAffiche |
| subscription | abonnement |
| enabled | active |

#### `src/hooks/use-theme.ts`

<!-- noms: src/hooks/use-theme.ts -->

| ancien | nouveau |
|---|---|
| NEUTRAL_PALETTE | PALETTE_NEUTRE |
| UseThemeResult | ResultatTheme |
| isDark | estSombre |
| isNeutral | estNeutre |
| systemScheme | schemaTelephone |
| colors | couleurs |

`theme`, `palette`, `mode` restent (mêmes mots en français). `themeMode`, `setThemeMode` et `colorChoice` suivent l'état de l'appli, plus bas. Les raccourcis `surface`, `onSurface`, `primary`… suivent la palette : ils seront traduits avec elle.

#### `src/hooks/use-themed-styles.ts`

<!-- noms: src/hooks/use-themed-styles.ts -->

| ancien | nouveau |
|---|---|
| useThemedStyles | useStylesDuTheme |
| makeStyles | fabriquerStyles |

#### `src/store/app-store.ts`

<!-- noms: src/store/app-store.ts -->

| ancien | nouveau |
|---|---|
| SnackbarState | EtatBandeau |
| actionLabel | libelleAction |
| onAction | surAction |
| durationMs | dureeMs |
| AppStore | EtatAppli |
| dbReady | basePrete |
| dbError | erreurBase |
| setDbReady | changerBasePrete |
| setDbError | changerErreurBase |
| onboardingComplete | accueilTermine |
| setOnboardingComplete | changerAccueilTermine |
| themeMode | modeTheme |
| setThemeMode | changerModeTheme |
| reduceTransparency | transparenceReduite |
| setReduceTransparency | changerTransparenceReduite |
| ambientBackground | fondAmbiance |
| setAmbientBackground | changerFondAmbiance |
| colorChoice | choixCouleurs |
| setColorChoice | changerChoixCouleurs |
| colorLibrary | bibliothequeCouleurs |
| setColorLibrary | changerBibliothequeCouleurs |
| languageSetting | reglageLangue |
| language | langue |
| setLanguage | changerLangue |
| snackbar | bandeau |
| showSnackbar | afficherBandeau |
| hideSnackbar | masquerBandeau |
| userTimezone | fuseauHoraire |
| setUserTimezone | changerFuseauHoraire |
| useAppStore | useEtatAppli |
| ready | prete |
| error | erreur |
| complete | termine |
| reduce | reduite |
| on | active |
| choice | choix |
| library | bibliotheque |
| setting | reglage |
| resolved | resolue |
| tz | fuseau |
| set | ecrire |

### Étape 3 — Les fichiers

<!-- fichiers -->

| ancien chemin | nouveau chemin |
|---|---|
| src/utils/color.ts | src/utils/couleur.ts |
| src/utils/logger.ts | src/utils/journal.ts |
| src/hooks/use-reduce-transparency.ts | src/hooks/use-transparence-reduite.ts |
| src/hooks/use-safe-reduced-motion.ts | src/hooks/use-mouvement-reduit.ts |
| src/hooks/use-themed-styles.ts | src/hooks/use-styles-du-theme.ts |
| src/store/app-store.ts | src/store/etat-appli.ts |

## 8. Test final

| Contrôle | Résultat attendu |
|---|---|
| `npx tsc --noEmit` | aucune erreur : chaque utilisation a suivi son nom |
| `npx eslint src --quiet` | aucune erreur |
| `npx jest` | `Tests: 2422 passed` : le même nombre qu'avant, le programme n'a pas changé |
| `git status` | 6 fichiers supprimés et 6 nouveaux (les déplacements), environ 150 modifiés |
| L'appli (web ou APK) | tout pareil qu'avant : thème, langue, bandeau « Annuler », réglages |

## 9. Dépannage

| Symptôme | Cause | Remède |
|---|---|---|
| « Rien n'est écrit : … texte trouvé 0 fois » | le fichier n'est pas à l'état de départ (fiche déjà appliquée, ou modifié) | `git checkout -- .` puis relancer |
| « … est aussi un nom d'une bibliothèque : à garder » | le nom appartient aussi à une bibliothèque (React Native, expo-router…) | l'enlever du tableau : il reste en anglais |
| « aucune déclaration » | le nom n'est pas déclaré dans ce fichier (il y est seulement utilisé) | le mettre dans le tableau du fichier qui le déclare |
| L'outil met plusieurs minutes | il fait analyser tout le projet par TypeScript, puis encore une fois pour déplacer les fichiers | normal : 6 à 7 minutes ; ne pas l'interrompre |
| Un test échoue sur `jest.mock` | une fausse version d'un module garde un ancien nom | l'outil renomme les clés des `jest.mock` du module ; sinon, corriger la clé à la main |

## 10. Retour en arrière

`git checkout -- .` puis `git clean -fd src` (les nouveaux fichiers). Aucune donnée n'a changé : rien d'autre à faire.

## 11. Lexique

| Mot | En une phrase |
|---|---|
| Identifiant | le nom d'une fonction, d'une variable, d'un type ou d'une propriété dans le code |
| Déclaration | l'endroit où un nom est créé (`function fermerEcran`, `const journal`, `interface EtatAppli`) |
| Renommer le symbole (F2) | renommer un identifiant et toutes ses utilisations, en laissant tranquilles les mots identiques qui désignent autre chose |
| Hook | une fonction de React qui commence par `use` et garde un état entre deux affichages |
| Bandeau (snackbar) | le message qui apparaît en bas de l'écran, parfois avec « Annuler » |

## 12. Et après

Les fiches suivantes traduisent une zone chacune, avec le même outil :

1. **054** — les constantes (`src/constants` : couleurs, palettes, thème, familles) ;
2. **055** — les entités et les types du domaine (`src/domain/entities`, `enums`) ;
3. **056 à 058** — les règles (`src/domain/rules`), en trois parts dont Pulse ;
4. **059** — la base, les dépôts et les cas d'usage ;
5. **060** — les services ;
6. **061 à 063** — les composants, les écrans, les fonctionnalités ;
7. **064** — les tests ; **065** — le module Kotlin.

Un APK à chaque étape importante, et un commit après ton accord.

## Compte rendu d'exécution (2 décembre 2026)

- Lu avant d'écrire : les 10 fichiers de la zone, la configuration de TypeScript et d'ESLint, les `jest.mock` des tests.
- Premier essai de l'outil sur une copie propre : juste, mais 17 minutes (le projet était réanalysé après chaque nom). Réécrit pour tout calculer en une passe : 6 min 42.
- Deuxième défaut trouvé sur la copie : les fichiers qui lisaient l'état gardaient l'ancien nom en alias (`const { afficherBandeau: showSnackbar } = …`). L'outil fait maintenant suivre une variable qui portait le même nom que la propriété : `const { afficherBandeau } = useEtatAppli()`.
- Sur la copie traduite : tsc et eslint sans erreur, `Test Suites: 116 passed`, `Tests: 2422 passed`.
