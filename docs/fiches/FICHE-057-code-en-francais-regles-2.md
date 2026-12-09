# FICHE OPÉRATOIRE N° 057 — Le code en français (5) : les règles, partie 2

Projet : **Junix Pulse** · Date : 5 décembre 2026 · Suite de : [FICHE 056](FICHE-056-code-en-francais-regles-1.md)

---

## 1. Objectif

| Ta demande | Ce que fait cette fiche |
|---|---|
| le code en français, zone par zone | 15 fichiers de `src/domain/rules` (1 950 lignes) : notifications des habitudes et des éléments, sortes de moments, relais de l'alarme, tâches, choix d'une couleur, propositions d'habitude, vue Semaine, « Maintenant », lien avec une personne, revue, « À faire », personnes, sanctuaire, niveau des notifications |
| sans risque pour mes données | les valeurs rangées restent ; l'état de blocage du PIN (rangé en JSON) et ce que lit le module natif de l'alarme gardent leurs noms (protégés) ; les champs des entités restent |

Ce que l'appli affiche ne change pas. La sécurité du PIN ne change pas : seuls des noms de fonctions et de variables changent, pas une règle.

## 2. État de départ

| À vérifier | Comment | Résultat attendu |
|---|---|---|
| La fiche 056 est commitée | `git log -1` | commit `39eac8c` ou après |
| Tout passe | `npx jest` | `Tests: 2422 passed` |

## 3. Matériel

L'outil `renommer.js` (fiches 053 à 056).

## 4. Hypothèses et règles

Les règles des fiches 053 à 056, plus :

- **Les champs des notifications prévues restent** (`identifier`, `body`, `level`, `tone`, `insists`, `moment`, `itemType`, `itemId`, `habitId`) : les mêmes formes reviennent dans les rappels (fiche 058) et les services (fiche 061). Ils changeront ensemble, dans la fiche des champs.
- **Ce que lit le module natif de l'alarme est protégé** : tous les champs de `AlarmHandover` (Kotlin lit `at`, `stopLabel`, `soundUri`…).
- **L'état de blocage du PIN est protégé** : `failedAttempts` et `lockedUntil` sont rangés en JSON dans le coffre du téléphone. Renommés, un blocage en cours serait oublié. Les champs d'une note du sanctuaire (`content`, `folder`, `created_at`, `updated_at`, `unreadable`) viennent de la base : ils restent. Les réponses de vérification (`valid`, `error`, `isLocked`, `remainingSeconds`) restent aussi : le service et l'écran les répètent.
- **Les clés choisies par une valeur restent** : les sortes de moments (`appointment`, `work`…), les moments d'une notification (`reminder`, `taskEve`…), les familles (`reminder`, `deadline`, `moment`, `habit`, rangées dans les réglages sous la forme `reminder=normal;…`), les filtres (`all`, `alert`, `noAlert`), les priorités (`URGENT`…), les langues des mots (`fr`, `en`).
- **Les clés de `proposedData` restent** (`title`, `source`, `reminderId`, `frequency`, `targetDaysPerWeek`, `time`) : la proposition est rangée en base. `RappelRepete.time` garde donc son nom.
- **Les `h`, `s`, `v` d'une couleur HSV restent**, comme `width` et `height` (les noms de React Native).
- **Les clés des textes traduits restent** : `{ place, time }` dans `translate(…)` sont les trous du texte (`{place}`, `{time}`).
- **L'ancien alias `MOMENT_KINDS` / `MomentKind` disparaît** : ses trois utilisateurs prennent `SORTES_MOMENTS` / `SorteMoment`.

## 5. Carte de l'intervention

| Fichier | Devient |
|---|---|
| `src/domain/rules/habit-notification-rules.ts` | `regles-notif-habitudes.ts` |
| `src/domain/rules/moment-kind-rules.ts` | `regles-sortes-moments.ts` |
| `src/domain/rules/alarm-handover-rules.ts` | `regles-relais-alarme.ts` |
| `src/domain/rules/task-rules.ts` | `regles-taches.ts` |
| `src/domain/rules/color-picker-rules.ts` | `regles-choix-couleur.ts` |
| `src/domain/rules/habit-candidate-rules.ts` | `regles-proposition-habitude.ts` |
| `src/domain/rules/week-view-rules.ts` | `regles-vue-semaine.ts` |
| `src/domain/rules/now-rules.ts` | `regles-maintenant.ts` |
| `src/domain/rules/person-link-rules.ts` | `regles-lien-personne.ts` |
| `src/domain/rules/review-rules.ts` | `regles-revue.ts` |
| `src/domain/rules/todo-list-rules.ts` | `regles-a-faire.ts` |
| `src/domain/rules/item-notification-rules.ts` | `regles-notif-elements.ts` |
| `src/domain/rules/person-rules.ts` | `regles-personnes.ts` |
| `src/domain/rules/sanctum-rules.ts` | `regles-sanctuaire.ts` |
| `src/domain/rules/notification-level-rules.ts` | `regles-niveau-notif.ts` |
| `src/constants/sortes-moments.ts`, `src/features/create/MomentForm.tsx` | l'alias des sortes de moments |
| les fichiers qui les utilisent | imports et appels |

Les fichiers de tests (`__tests__`) gardent leur nom jusqu'à la fiche des tests ; leurs imports suivent.

## 6. Sauvegarde

`git status` propre (hors `docs/motion/`). Retour en arrière : `git checkout -- .` puis `git clean -fd src`.

## 7. Pas à pas

```powershell
node docs/fiches/outils/renommer.js . docs/fiches/FICHE-057-code-en-francais-regles-2.md
```

### Étape 0 — Les noms protégés

<!-- proteges: src/domain/rules/alarm-handover-rules.ts -->

| protégé | pourquoi |
|---|---|
| AlarmHandover.at | lu par le module natif de l'alarme (`NativeAlarm`, Kotlin) |
| AlarmHandover.body | idem |
| AlarmHandover.sound | idem |
| AlarmHandover.url | idem |
| AlarmHandover.stopLabel | idem |
| AlarmHandover.snoozeLabel | idem |
| AlarmHandover.missedTitle | idem |
| AlarmHandover.channelName | idem |
| AlarmHandover.kindLabel | idem |
| AlarmHandover.openLabel | idem |
| AlarmHandover.soundUri | idem |
| AlarmHandover.doneLabel | idem |
| AlarmHandover.doneUrl | idem |

<!-- proteges: src/domain/rules/sanctum-rules.ts -->

| protégé | pourquoi |
|---|---|
| SanctumLockoutState.failedAttempts | rangé en JSON dans le coffre du téléphone (SecureStore) : renommé, le blocage du PIN repartirait de zéro |
| SanctumLockoutState.lockedUntil | idem |
| SanctumNoteItem.content | les notes arrivent de la base telles quelles (`notes as SanctumNoteItem[]`) |
| SanctumNoteItem.folder | idem |
| SanctumNoteItem.unreadable | idem |

### Étape 1 — Les commentaires et l'alias

#### `habit-notification-rules.ts`

<!-- texte: src/domain/rules/habit-notification-rules.ts -->

```ts
/**
 * Which notifications the phone should hold for the habits that ring (study 001, 15.2; sheet 019):
 * every day at their time, unless already ticked that day; a weekly habit stops for the week once
 * its target is reached. Their notification has one button, "Fait", which ticks the day.
 */
```

Remplacer par :

```ts
/**
 * Les notifications que le téléphone doit garder pour les habitudes qui sonnent (étude 001, 15.2 ;
 * fiche 019) : chaque jour à leur heure, sauf si le jour est déjà coché ; une habitude par semaine
 * s'arrête pour la semaine une fois sa cible atteinte. Leur notification a un bouton, « Fait », qui
 * coche le jour.
 */
```

<!-- texte: src/domain/rules/habit-notification-rules.ts -->

```ts
/** Category of the habit notifications and its button. Neither ":" nor "-" in them. */
```

Remplacer par :

```ts
/** Catégorie des notifications d'habitude et de leur bouton. Ni « : » ni « - » dedans. */
```

<!-- texte: src/domain/rules/habit-notification-rules.ts -->

```ts
/** "07:30" as hour and minute, or null for a time that does not read. */
```

Remplacer par :

```ts
/** « 07:30 » en heure et minute, ou null pour une heure qui ne se lit pas. */
```

<!-- texte: src/domain/rules/habit-notification-rules.ts -->

```ts
  /** The default level of each family, from the settings (sheet 023). */
```

Remplacer par :

```ts
  /** Le niveau par défaut de chaque famille, pris des réglages (fiche 023). */
```

<!-- texte: src/domain/rules/habit-notification-rules.ts -->

```ts
    // A weekly habit rings no more this week once its target is reached
```

Remplacer par :

```ts
    // Une habitude par semaine ne sonne plus cette semaine une fois sa cible atteinte
```

#### `moment-kind-rules.ts`

<!-- texte: src/domain/rules/moment-kind-rules.ts -->

```ts
/**
 * The types of a moment (study 001, 6-C; sheet 023): what each one does to its notifications,
 * and the words that tell it in a sentence. Pure: the icons, colours and names live in
 * constants/moment-kinds.ts, keyed by the same ids, so TypeScript asks for both when a type is added.
 */
```

Remplacer par :

```ts
/**
 * Les sortes d'un moment (étude 001, 6-C ; fiche 023) : ce que chacune fait à ses notifications,
 * et les mots qui la disent dans une phrase. Pur : les icônes, couleurs et noms vivent dans
 * constants/sortes-moments.ts, rangés par les mêmes ids : TypeScript demande les deux quand une
 * sorte s'ajoute.
 */
```

<!-- texte: src/domain/rules/moment-kind-rules.ts -->

```ts
export { SORTES_MOMENTS as MOMENT_KINDS, type SorteMoment as MomentKind };
```

Remplacer par :

```ts
export { SORTES_MOMENTS, type SorteMoment };
```

<!-- texte: src/domain/rules/moment-kind-rules.ts -->

```ts
/** A moment saved before the types, or with a type this version does not know, is "Autre". */
```

Remplacer par :

```ts
/** Un moment rangé avant les sortes, ou d'une sorte que cette version ne connaît pas, est « Autre ». */
```

<!-- texte: src/domain/rules/moment-kind-rules.ts -->

```ts
/** The tone of a type: Pulse and, later, the sounds follow it (a funeral is not a party). */
```

Remplacer par :

```ts
/** Le ton d'une sorte : Pulse et, plus tard, les sons le suivent (un enterrement n'est pas une fête). */
```

<!-- texte: src/domain/rules/moment-kind-rules.ts -->

```ts
/**
 * How a type moves the level of its notifications, one step at most: a mourning stays discreet,
 * the time to leave for a journey is an alarm (a plane does not wait). The other types keep the
 * level of the settings.
 */
```

Remplacer par :

```ts
/**
 * Comment une sorte déplace le niveau de ses notifications, d'un cran au plus : un deuil reste
 * discret, l'heure de partir en voyage est une alarme (un avion n'attend pas). Les autres sortes
 * gardent le niveau des réglages.
 */
```

<!-- texte: src/domain/rules/moment-kind-rules.ts -->

```ts
/**
 * The words that tell a type, in the order they are tried: the most precise first, so that
 * "fête d'anniversaire" is a birthday and "rendez-vous chez le médecin" is health.
 * Written without accents, as the sentence is read without them.
 */
```

Remplacer par :

```ts
/**
 * Les mots qui disent une sorte, dans l'ordre où ils sont essayés : les plus précis d'abord, pour
 * que « fête d'anniversaire » soit un anniversaire et « rendez-vous chez le médecin » la santé.
 * Écrits sans accents, car la phrase est lue sans eux.
 */
```

<!-- texte: src/domain/rules/moment-kind-rules.ts -->

```ts
/** The type a title or a sentence speaks of, or null when it says none. Whole words only. */
```

Remplacer par :

```ts
/** La sorte dont parle un titre ou une phrase, ou null s'il n'en dit aucune. Mots entiers seulement. */
```

<!-- texte: src/domain/rules/moment-kind-rules.ts -->

```ts
    // Both languages are read: a French title may say "meeting"
```

Remplacer par :

```ts
    // Les deux langues sont lues : un titre en français peut dire « meeting »
```

#### `src/constants/sortes-moments.ts`

<!-- texte: src/constants/sortes-moments.ts -->

```ts
 * L'allure de chaque sorte de moment (étude 001, 6-C ; fiche 023) : son icône, son nom et sa
 * couleur dans chaque mode. Ce que fait une sorte vit dans domain/rules/moment-kind-rules.ts ;
 * les deux sont rangés par les mêmes ids (MOMENT_KINDS) : ajouter une sorte, c'est une ligne ici,
 * une là-bas, et ses deux noms. Les couleurs se lisent sur chaque surface ; celle du deuil reste
 * grise et discrète.
```

Remplacer par :

```ts
 * L'allure de chaque sorte de moment (étude 001, 6-C ; fiche 023) : son icône, son nom et sa
 * couleur dans chaque mode. Ce que fait une sorte vit dans domain/rules/regles-sortes-moments.ts ;
 * les deux sont rangés par les mêmes ids (SORTES_MOMENTS) : ajouter une sorte, c'est une ligne ici,
 * une là-bas, et ses deux noms. Les couleurs se lisent sur chaque surface ; celle du deuil reste
 * grise et discrète.
```

<!-- texte: src/constants/sortes-moments.ts -->

```ts
import { momentKindOf, type MomentKind } from '@/domain/rules/moment-kind-rules';
```

Remplacer par :

```ts
import { momentKindOf, type SorteMoment } from '@/domain/rules/moment-kind-rules';
```

<!-- texte: src/constants/sortes-moments.ts -->

```ts
export const ALLURES_MOMENTS: Readonly<Record<MomentKind, AllureMoment>> = {
```

Remplacer par :

```ts
export const ALLURES_MOMENTS: Readonly<Record<SorteMoment, AllureMoment>> = {
```

#### `src/features/create/MomentForm.tsx`

<!-- texte: src/features/create/MomentForm.tsx -->

```tsx
import { guessMomentKind, MOMENT_KINDS } from '@/domain/rules/moment-kind-rules';
```

Remplacer par :

```tsx
import { guessMomentKind, SORTES_MOMENTS } from '@/domain/rules/moment-kind-rules';
```

<!-- texte: src/features/create/MomentForm.tsx -->

```tsx
              options={MOMENT_KINDS.map(kind => ({
```

Remplacer par :

```tsx
              options={SORTES_MOMENTS.map(kind => ({
```

#### `__tests__/moment-kind-rules.test.ts`

<!-- texte: src/domain/rules/__tests__/moment-kind-rules.test.ts -->

```ts
import { guessMomentKind, MOMENT_KIND_ALERT_SHIFT, MOMENT_KIND_TONES, MOMENT_KINDS, momentKindOf } from '../moment-kind-rules';
```

Remplacer par :

```ts
import { guessMomentKind, MOMENT_KIND_ALERT_SHIFT, MOMENT_KIND_TONES, SORTES_MOMENTS, momentKindOf } from '../moment-kind-rules';
```

<!-- texte: src/domain/rules/__tests__/moment-kind-rules.test.ts -->

```ts
    expect(MOMENT_KINDS).toEqual(['appointment', 'work', 'health', 'birthday', 'party', 'ceremony', 'mourning', 'travel', 'other']);
```

Remplacer par :

```ts
    expect(SORTES_MOMENTS).toEqual(['appointment', 'work', 'health', 'birthday', 'party', 'ceremony', 'mourning', 'travel', 'other']);
```

<!-- texte: src/domain/rules/__tests__/moment-kind-rules.test.ts -->

```ts
    for (const kind of MOMENT_KINDS) {
```

Remplacer par :

```ts
    for (const kind of SORTES_MOMENTS) {
```

#### `alarm-handover-rules.ts`

<!-- texte: src/domain/rules/alarm-handover-rules.ts -->

```ts
/**
 * Which notifications the alarm of Junix takes over (study 001, 16.9; sheet 034): on Android, with
 * the module, everything at the Alarm level rings until a gesture; the rest stays an ordinary
 * notification. Pure: the three sync services read it, the tests check it.
 */
```

Remplacer par :

```ts
/**
 * Les notifications que reprend l'alarme de Junix (étude 001, 16.9 ; fiche 034) : sur Android, avec
 * le module, tout ce qui est au niveau Alarme sonne jusqu'à un geste ; le reste reste une
 * notification ordinaire. Pur : les trois services de synchro le lisent, les tests le vérifient.
 */
```

<!-- texte: src/domain/rules/alarm-handover-rules.ts -->

```ts
/** What Android receives for one alarm (the same shape as the module's NativeAlarm). */
```

Remplacer par :

```ts
/** Ce que reçoit Android pour une alarme (la même forme que NativeAlarm du module, qui lit ces noms). */
```

<!-- texte: src/domain/rules/alarm-handover-rules.ts -->

```ts
  /** What it is, on the page of the alarm (sheet 035). */
```

Remplacer par :

```ts
  /** Ce que c'est, sur la page de l'alarme (fiche 035). */
```

<!-- texte: src/domain/rules/alarm-handover-rules.ts -->

```ts
  /** A sound of the phone, rung first; `sound` is the safety net (sheet 037). */
```

Remplacer par :

```ts
  /** Un son du téléphone, sonné d'abord ; `sound` est le filet de sécurité (fiche 037). */
```

<!-- texte: src/domain/rules/alarm-handover-rules.ts -->

```ts
  /** "Terminer", and the link that ends the thing; '' for a moment, which has nothing to end (sheet 039). */
```

Remplacer par :

```ts
  /** « Terminer », et le lien qui termine la chose ; '' pour un moment, qui n'a rien à terminer (fiche 039). */
```

<!-- texte: src/domain/rules/alarm-handover-rules.ts -->

```ts
/** The link that ends a thing from its alarm: junixpulse://alarm-done?type=reminder&id=… (sheet 039). */
```

Remplacer par :

```ts
/** Le lien qui termine une chose depuis son alarme : junixpulse://alarm-done?type=reminder&id=… (fiche 039). */
```

<!-- texte: src/domain/rules/alarm-handover-rules.ts -->

```ts
/** What rings, for the page of the alarm. */
```

Remplacer par :

```ts
/** Ce qui sonne, pour la page de l'alarme. */
```

<!-- texte: src/domain/rules/alarm-handover-rules.ts -->

```ts
/** The planned notifications that ring as alarms, and the ones that stay notifications. */
```

Remplacer par :

```ts
/** Les notifications prévues qui sonnent en alarme, et celles qui restent des notifications. */
```

<!-- texte: src/domain/rules/alarm-handover-rules.ts -->

```ts
/** The link that opens a thing in the app from the alarm: junixpulse://reminders/… */
```

Remplacer par :

```ts
/** Le lien qui ouvre une chose dans l'appli depuis l'alarme : junixpulse://reminders/… */
```

<!-- texte: src/domain/rules/alarm-handover-rules.ts -->

```ts
/** One planned notification as an alarm, in the language of the person. */
```

Remplacer par :

```ts
/** Une notification prévue, en alarme, dans la langue de la personne. */
```

#### `color-picker-rules.ts`

<!-- texte: src/domain/rules/color-picker-rules.ts -->

```ts
/**
 * The colour picker and the short list of themes (sheets 050 to 052). Pure: tested alone.
 *
 * - The picker works in HSV, like the ones of code editors: a hue (the bar, 0 to 359), and in the
 *   square a saturation (left to right) and a value (bottom to top). The code '#RRGGBB' follows.
 * - `readabilityOf` says what Junix did to a colour of the user to keep the texts readable.
 * - `quickThemes` chooses the 3 themes shown on the settings page; the others open with « + ».
 */
```

Remplacer par :

```ts
/**
 * Le choix d'une couleur et la courte liste des thèmes (fiches 050 à 052). Pur : testé seul.
 *
 * - Le choix travaille en HSV (teinte, saturation, valeur), comme celui des éditeurs de code : une
 *   teinte (la barre, 0 à 359), et dans le carré une saturation (de gauche à droite) et une valeur
 *   (de bas en haut). Le code '#RRGGBB' suit.
 * - `lisibiliteDe` dit ce que Junix a fait à une couleur de l'utilisateur pour garder les textes lisibles.
 * - `themesRapides` choisit les 3 thèmes montrés sur la page des réglages ; les autres s'ouvrent avec « + ».
 */
```

<!-- texte: src/domain/rules/color-picker-rules.ts -->

```ts
  /** 0 to 359. */
```

Remplacer par :

```ts
  /** 0 à 359. */
```

<!-- texte: src/domain/rules/color-picker-rules.ts -->

```ts
  /** 0 to 1. */
  readonly s: number;
```

Remplacer par :

```ts
  /** 0 à 1. */
  readonly s: number;
```

<!-- texte: src/domain/rules/color-picker-rules.ts -->

```ts
  /** 0 to 1. */
  readonly v: number;
```

Remplacer par :

```ts
  /** 0 à 1. */
  readonly v: number;
```

<!-- texte: src/domain/rules/color-picker-rules.ts -->

```ts
/** The pure colour of a hue, for the background of the square. */
```

Remplacer par :

```ts
/** La couleur pure d'une teinte, pour le fond du carré. */
```

<!-- texte: src/domain/rules/color-picker-rules.ts -->

```ts
/** What Junix changes to keep the texts of this colour readable, in light and in dark. */
```

Remplacer par :

```ts
/** Ce que Junix change pour garder lisibles les textes de cette couleur, en clair et en sombre. */
```

<!-- texte: src/domain/rules/color-picker-rules.ts -->

```ts
/** How many themes the settings page shows before « + ». */
```

Remplacer par :

```ts
/** Combien de thèmes la page des réglages montre avant « + ». */
```

<!-- texte: src/domain/rules/color-picker-rules.ts -->

```ts
/** The themes shown first when the current one is not among them. */
```

Remplacer par :

```ts
/** Les thèmes montrés d'abord quand l'actuel n'est pas parmi eux. */
```

<!-- texte: src/domain/rules/color-picker-rules.ts -->

```ts
/**
 * The 3 themes of the settings page: the current one first (a theme of Junix or of the user),
 * then Junix, Rubis, Océan…; and how many more « + » opens.
 */
```

Remplacer par :

```ts
/**
 * Les 3 thèmes de la page des réglages : l'actuel d'abord (un thème de Junix ou de l'utilisateur),
 * puis Junix, Rubis, Océan… ; et combien d'autres « + » ouvre.
 */
```

#### `habit-candidate-rules.ts`

<!-- texte: src/domain/rules/habit-candidate-rules.ts -->

```ts
/**
 * "Make it a habit" (study 001, 15.2; sheet 020): what comes back often becomes a habit, if the
 * user wants. A reminder repeated every day or week, or a task done at least 3 times in 14 days,
 * and not a habit already. One proposal at a time. Pure: tested alone.
 */
```

Remplacer par :

```ts
/**
 * « En faire une habitude » (étude 001, 15.2 ; fiche 020) : ce qui revient souvent devient une
 * habitude, si l'utilisateur le veut. Un rappel répété chaque jour ou chaque semaine, ou une tâche
 * faite au moins 3 fois en 14 jours, et pas déjà une habitude. Une proposition à la fois. Pur :
 * testé seul. Les clés de `proposedData` restent : elles sont rangées en base avec la proposition.
 */
```

<!-- texte: src/domain/rules/habit-candidate-rules.ts -->

```ts
/** A title as compared: lower case, no accents, single spaces. */
```

Remplacer par :

```ts
/** Un titre tel qu'il est comparé : minuscules, sans accents, espaces simples. */
```

<!-- texte: src/domain/rules/habit-candidate-rules.ts -->

```ts
  // A reminder that repeats: the habit rings at the same time, and replaces it
```

Remplacer par :

```ts
  // Un rappel qui se répète : l'habitude sonne à la même heure, et le remplace
```

<!-- texte: src/domain/rules/habit-candidate-rules.ts -->

```ts
  // A task done often: the same title at least 3 times in 14 days
```

Remplacer par :

```ts
  // Une tâche faite souvent : le même titre au moins 3 fois en 14 jours
```

#### `week-view-rules.ts`

<!-- texte: src/domain/rules/week-view-rules.ts -->

```ts
/**
 * The Week view of the Planning (study 001, 16.12; sheet 047): the zoom, where to scroll for
 * « Maintenant » or for an item, and the items of the « Cette semaine » band. Pure: the sizes of
 * the screen and the items are given by the caller.
 */
```

Remplacer par :

```ts
/**
 * La vue Semaine du Planning (étude 001, 16.12 ; fiche 047) : le zoom, où défiler pour
 * « Maintenant » ou pour un élément, et les éléments de la bande « Cette semaine ». Pur : les
 * tailles de l'écran et des éléments sont données par l'appelant.
 */
```

<!-- texte: src/domain/rules/week-view-rules.ts -->

```ts
/** A zoom level: the width of a day and the height of an hour. 0 is « Semaine entière ». */
```

Remplacer par :

```ts
/** Un niveau de zoom : la largeur d'un jour et la hauteur d'une heure. 0 est « Semaine entière ». */
```

<!-- texte: src/domain/rules/week-view-rules.ts -->

```ts
  /** null: the 7 days fit the width of the grid. */
```

Remplacer par :

```ts
  /** null : les 7 jours tiennent dans la largeur de la grille. */
```

<!-- texte: src/domain/rules/week-view-rules.ts -->

```ts
  // The size of before (sheet 028): two GlowCards side by side stay readable
```

Remplacer par :

```ts
  // La taille d'avant (fiche 028) : deux GlowCards côte à côte restent lisibles
```

<!-- texte: src/domain/rules/week-view-rules.ts -->

```ts
/** The level the grid opens on: the size of before. */
```

Remplacer par :

```ts
/** Le niveau sur lequel s'ouvre la grille : la taille d'avant. */
```

<!-- texte: src/domain/rules/week-view-rules.ts -->

```ts
/** A pinch spread this much (or more) zooms in one level; pinched this much, zooms out one. */
```

Remplacer par :

```ts
/** Un pincement écarté de tant (ou plus) zoome d'un niveau ; resserré de tant, dézoome d'un niveau. */
```

<!-- texte: src/domain/rules/week-view-rules.ts -->

```ts
/** The level after a pinch of this scale (1 = no change). */
```

Remplacer par :

```ts
/** Le niveau après un pincement de cette échelle (1 = pas de changement). */
```

<!-- texte: src/domain/rules/week-view-rules.ts -->

```ts
/** The width of a day and the height of an hour at this level, for a grid of this width (the days' part). */
```

Remplacer par :

```ts
/** La largeur d'un jour et la hauteur d'une heure à ce niveau, pour une grille de cette largeur (la partie des jours). */
```

<!-- texte: src/domain/rules/week-view-rules.ts -->

```ts
/**
 * Where to scroll so that a day and a time sit in view: the day centred when it can be, the time
 * a third down the visible height. Never below 0 nor past the end.
 */
```

Remplacer par :

```ts
/**
 * Où défiler pour qu'un jour et une heure soient en vue : le jour centré quand il peut l'être,
 * l'heure au tiers de la hauteur visible. Jamais sous 0 ni au-delà de la fin.
 */
```

<!-- texte: src/domain/rules/week-view-rules.ts -->

```ts
  /** The visible part of the days' area. */
```

Remplacer par :

```ts
  /** La partie visible de la zone des jours. */
```

<!-- texte: src/domain/rules/week-view-rules.ts -->

```ts
  /** Index of its day in the shown week (0 to 6). */
```

Remplacer par :

```ts
  /** Index de son jour dans la semaine montrée (0 à 6). */
```

<!-- texte: src/domain/rules/week-view-rules.ts -->

```ts
  /** Minutes from midnight. */
```

Remplacer par :

```ts
  /** Minutes depuis minuit. */
```

<!-- texte: src/domain/rules/week-view-rules.ts -->

```ts
/**
 * The items of the « Cette semaine » band: in the order of the week, by day then by time; in the
 * current week, only what is still to come (from the current hour). At most `limit`.
 */
```

Remplacer par :

```ts
/**
 * Les éléments de la bande « Cette semaine » : dans l'ordre de la semaine, par jour puis par
 * heure ; dans la semaine en cours, seulement ce qui reste à venir (depuis l'heure en cours). Au
 * plus `limite`.
 */
```

#### `now-rules.ts`

<!-- texte: src/domain/rules/now-rules.ts -->

```ts
/**
 * "Maintenant": the next thing to do, then the ones after it, one at a time. For those who find
 * it hard to start, and for a quick look at the home screen. Pure rules: the order of the
 * queue, what "Plus tard" does, and what "Alléger" moves to tomorrow on a heavy day.
 *
 * The order:
 * 1. the reminders already due, or due within half an hour, the oldest first;
 * 2. the open tasks of the day: deadline passed or today first, then by priority, then by
 *    deadline.
 * The reminders later in the day stay in the feed, not here: "Plus tard" pushes a reminder out
 * of this window, so it never comes straight back. Events are not in it either: they happen,
 * they are not "done".
 */
```

Remplacer par :

```ts
/**
 * « Maintenant » : la prochaine chose à faire, puis les suivantes, une à la fois. Pour ceux qui ont
 * du mal à commencer, et pour un coup d'œil à l'accueil. Règles pures : l'ordre de la file, ce que
 * fait « Plus tard », et ce que « Alléger » déplace à demain un jour chargé.
 *
 * L'ordre :
 * 1. les rappels déjà dus, ou dus dans la demi-heure, les plus anciens d'abord ;
 * 2. les tâches ouvertes du jour : échéance passée ou aujourd'hui d'abord, puis par priorité, puis
 *    par échéance.
 * Les rappels plus tard dans la journée restent dans le fil, pas ici : « Plus tard » pousse un
 * rappel hors de cette fenêtre, il ne revient donc jamais aussitôt. Les évènements n'y sont pas non
 * plus : ils ont lieu, ils ne sont pas « faits ».
 */
```

<!-- texte: src/domain/rules/now-rules.ts -->

```ts
/** A reminder within this many minutes is already "now". */
```

Remplacer par :

```ts
/** Un rappel dans ce nombre de minutes est déjà « maintenant ». */
```

<!-- texte: src/domain/rules/now-rules.ts -->

```ts
/** "Plus tard" on a reminder: it comes back in an hour, past the window. A task moves to tomorrow. */
```

Remplacer par :

```ts
/** « Plus tard » sur un rappel : il revient dans une heure, hors de la fenêtre. Une tâche passe à demain. */
```

<!-- texte: src/domain/rules/now-rules.ts -->

```ts
/** Whether a task must be done today: its deadline is today or already passed. */
```

Remplacer par :

```ts
/** Si une tâche doit être faite aujourd'hui : son échéance est aujourd'hui ou déjà passée. */
```

<!-- texte: src/domain/rules/now-rules.ts -->

```ts
/** A heavy day, the same one that worries Pulse: this many open things today or more. */
```

Remplacer par :

```ts
/** Une journée chargée, la même qui inquiète Pulse : ce nombre de choses ouvertes aujourd'hui, ou plus. */
```

<!-- texte: src/domain/rules/now-rules.ts -->

```ts
/**
 * What "Alléger" moves to tomorrow: the open tasks that can wait. Never an urgent or important
 * one, never one whose deadline is today or passed; reminders are never moved.
 */
```

Remplacer par :

```ts
/**
 * Ce que « Alléger » déplace à demain : les tâches ouvertes qui peuvent attendre. Jamais une urgente
 * ni une importante, jamais une dont l'échéance est aujourd'hui ou passée ; les rappels ne bougent jamais.
 */
```

#### `person-link-rules.ts`

<!-- texte: src/domain/rules/person-link-rules.ts -->

```ts
/**
 * A person at the centre: what is planned with them, and which actions count as an exchange.
 * Pure: the use cases and the screens give the data and the time.
 *
 * What counts as an exchange, so the "forgotten contact" stays right without typing anything:
 * - a reminder done with a person, when its action is to call, write, mail or meet them;
 * - an event with people, once it is over (they met).
 * A task done for someone ("buy Paul's present") is not an exchange, nor a reminder without
 * an action ("Paul's birthday").
 */
```

Remplacer par :

```ts
/**
 * Une personne au centre : ce qui est prévu avec elle, et quelles actions comptent comme un échange.
 * Pur : les cas d'usage et les écrans donnent les données et l'heure.
 *
 * Ce qui compte comme un échange, pour que le « contact oublié » reste juste sans rien saisir :
 * - un rappel fait avec une personne, quand son action est d'appeler, d'écrire, d'envoyer un mail ou de la voir ;
 * - un évènement avec des personnes, une fois fini (elles se sont vues).
 * Une tâche faite pour quelqu'un (« acheter le cadeau de Paul ») n'est pas un échange, ni un rappel
 * sans action (« anniversaire de Paul »).
 */
```

<!-- texte: src/domain/rules/person-link-rules.ts -->

```ts
/** How far back an ended event may still count as a meeting, for an app not opened for a while. */
```

Remplacer par :

```ts
/** Jusqu'où un évènement fini compte encore comme une rencontre, pour une appli pas ouverte depuis un moment. */
```

<!-- texte: src/domain/rules/person-link-rules.ts -->

```ts
/** How many planned items the page of a person shows before "Tout voir". */
```

Remplacer par :

```ts
/** Combien d'éléments prévus la page d'une personne montre avant « Tout voir ». */
```

<!-- texte: src/domain/rules/person-link-rules.ts -->

```ts
/** Follow-up delays offered on the page of a person, in days. */
```

Remplacer par :

```ts
/** Les délais de relance proposés sur la page d'une personne, en jours. */
```

<!-- texte: src/domain/rules/person-link-rules.ts -->

```ts
  /** When it is due; null for a task without a day. */
```

Remplacer par :

```ts
  /** Quand c'est dû ; null pour une tâche sans jour. */
```

<!-- texte: src/domain/rules/person-link-rules.ts -->

```ts
  /** A reminder whose time has passed without being done. */
```

Remplacer par :

```ts
  /** Un rappel dont l'heure est passée sans qu'il soit fait. */
```

<!-- texte: src/domain/rules/person-link-rules.ts -->

```ts
/**
 * What is still to do with this person: reminders not done (late ones first), tasks not done,
 * events not over yet. Dated items by date, then the tasks without a day.
 */
```

Remplacer par :

```ts
/**
 * Ce qui reste à faire avec cette personne : les rappels pas faits (les retards d'abord), les tâches
 * pas faites, les évènements pas encore finis. Les éléments datés par date, puis les tâches sans jour.
 */
```

<!-- texte: src/domain/rules/person-link-rules.ts -->

```ts
/** When a follow-up planned in `days` days rings: at 10:00 local time. */
```

Remplacer par :

```ts
/** Quand sonne une relance prévue dans `days` jours : à 10:00, heure locale. */
```

<!-- texte: src/domain/rules/person-link-rules.ts -->

```ts
/** The window of ended events to check for meetings, from a while back to now. */
```

Remplacer par :

```ts
/** La fenêtre des évènements finis où chercher les rencontres, d'il y a un moment jusqu'à maintenant. */
```

#### `review-rules.ts`

<!-- texte: src/domain/rules/review-rules.ts -->

```ts
/**
 * The review of a day or a week: what was done, what slipped, and the habits kept.
 * Pure: the screen loads the data and gives the days the period covers.
 *
 * A task counts on the day it was done, whatever day it was planned for (or none, from the
 * Inbox); the total is what was planned in the period plus what was done in it. A reminder
 * slipped when its time passed in the period and it is still not done.
 */
```

Remplacer par :

```ts
/**
 * La revue d'un jour ou d'une semaine : ce qui a été fait, ce qui a glissé, et les habitudes tenues.
 * Pur : l'écran charge les données et donne les jours que couvre la période.
 *
 * Une tâche compte le jour où elle a été faite, quel que soit le jour prévu (ou aucun, depuis
 * l'Inbox) ; le total est ce qui était prévu dans la période plus ce qui y a été fait. Un rappel a
 * glissé quand son heure est passée dans la période et qu'il n'est toujours pas fait.
 */
```

<!-- texte: src/domain/rules/review-rules.ts -->

```ts
  /** Day it was planned for, YYYY-MM-DD; none for a task of the Inbox. */
```

Remplacer par :

```ts
  /** Le jour pour lequel elle était prévue, AAAA-MM-JJ ; aucun pour une tâche de l'Inbox. */
```

<!-- texte: src/domain/rules/review-rules.ts -->

```ts
  /** Dates (YYYY-MM-DD) on which the habit was done. */
```

Remplacer par :

```ts
  /** Les dates (AAAA-MM-JJ) où l'habitude a été faite. */
```

<!-- texte: src/domain/rules/review-rules.ts -->

```ts
  /** Every task, done ones included: the period picks its own. */
```

Remplacer par :

```ts
  /** Toutes les tâches, les faites comprises : la période choisit les siennes. */
```

<!-- texte: src/domain/rules/review-rules.ts -->

```ts
  /** The moment of the review: a reminder still to come has not slipped. */
```

Remplacer par :

```ts
  /** Le moment de la revue : un rappel encore à venir n'a pas glissé. */
```

<!-- texte: src/domain/rules/review-rules.ts -->

```ts
  /** Share of the tasks done, 0 to 100; null without any task. */
```

Remplacer par :

```ts
  /** La part des tâches faites, de 0 à 100 ; null sans aucune tâche. */
```

<!-- texte: src/domain/rules/review-rules.ts -->

```ts
  /** The day with the most tasks done, for a week. */
```

Remplacer par :

```ts
  /** Le jour avec le plus de tâches faites, pour une semaine. */
```

<!-- texte: src/domain/rules/review-rules.ts -->

```ts
/** The days of the period that holds this date: the day itself, or Monday to Sunday. */
```

Remplacer par :

```ts
/** Les jours de la période qui contient cette date : le jour même, ou du lundi au dimanche. */
```

<!-- texte: src/domain/rules/review-rules.ts -->

```ts
/** The day a task was done; an old task done without a date counts on the day it was planned. */
```

Remplacer par :

```ts
/** Le jour où une tâche a été faite ; une vieille tâche faite sans date compte le jour prévu. */
```

<!-- texte: src/domain/rules/review-rules.ts -->

```ts
  // Its time passed in the period and it is still not done: missed, snoozed past or waiting
```

Remplacer par :

```ts
  // Son heure est passée dans la période et il n'est toujours pas fait : manqué, repoussé plus loin ou en attente
```

<!-- texte: src/domain/rules/review-rules.ts -->

```ts
/** How the review reads, for the sentence of Pulse and its mood. */
```

Remplacer par :

```ts
/** Comment se lit la revue, pour la phrase de Pulse et son humeur. */
```

#### `todo-list-rules.ts`

<!-- texte: src/domain/rules/todo-list-rules.ts -->

```ts
/**
 * The single "To do" tab (study 001, 12.10 n° 4 and section 14; sheet 015): the reminders (with
 * an alert) and the tasks (without) in one list, filtered at the top and sorted by moment.
 * Pure: a section or a filter added tomorrow is a line here and its test.
 */
```

Remplacer par :

```ts
/**
 * L'onglet unique « À faire » (étude 001, 12.10 n° 4 et section 14 ; fiche 015) : les rappels (avec
 * une alerte) et les tâches (sans) dans une seule liste, filtrée en haut et triée par moment.
 * Pur : une section ou un filtre ajouté demain, c'est une ligne ici et son test.
 */
```

<!-- texte: src/domain/rules/todo-list-rules.ts -->

```ts
/** The things done that stay in sight, the most recent first. */
```

Remplacer par :

```ts
/** Les choses faites qui restent en vue, les plus récentes d'abord. */
```

<!-- texte: src/domain/rules/todo-list-rules.ts -->

```ts
  /** A reminder: when it rings. A task: its planned day, or else its deadline (at noon). */
```

Remplacer par :

```ts
  /** Un rappel : quand il sonne. Une tâche : son jour prévu, sinon son échéance (à midi). */
```

<!-- texte: src/domain/rules/todo-list-rules.ts -->

```ts
  /** A task counts by its day, a reminder by its hour. */
```

Remplacer par :

```ts
  /** Une tâche compte par son jour, un rappel par son heure. */
```

<!-- texte: src/domain/rules/todo-list-rules.ts -->

```ts
  /** A reminder set to ring as an Alarm (sheet 031): its card shows the alarm clock. */
```

Remplacer par :

```ts
  /** Un rappel réglé pour sonner en Alarme (fiche 031) : sa carte montre le réveil. */
```

<!-- texte: src/domain/rules/todo-list-rules.ts -->

```ts
  /** A task: its time to do it and its Focus time so far (sheet 033). */
```

Remplacer par :

```ts
  /** Une tâche : le temps prévu pour la faire et son temps de Focus jusqu'ici (fiche 033). */
```

<!-- texte: src/domain/rules/todo-list-rules.ts -->

```ts
  /** The colour chosen for its card (sheet 043). */
```

Remplacer par :

```ts
  /** La couleur choisie pour sa carte (fiche 043). */
```

<!-- texte: src/domain/rules/todo-list-rules.ts -->

```ts
/** The filter asked by a link ("?filter=alert"), or everything. */
```

Remplacer par :

```ts
/** Le filtre demandé par un lien (« ?filter=alert »), ou tout. */
```

<!-- texte: src/domain/rules/todo-list-rules.ts -->

```ts
/** The sections to show, in order, without the empty ones. */
```

Remplacer par :

```ts
/** Les sections à montrer, dans l'ordre, sans les vides. */
```

<!-- texte: src/domain/rules/todo-list-rules.ts -->

```ts
/** How many open things each filter holds, for the counts at the top. */
```

Remplacer par :

```ts
/** Combien de choses ouvertes compte chaque filtre, pour les nombres en haut. */
```

#### `item-notification-rules.ts`

<!-- texte: src/domain/rules/item-notification-rules.ts -->

```ts
/**
 * Which notifications the phone should hold for the tasks with a deadline and for the moments
 * (study 001, 12.6; sheet 011). The reminders keep their own rule (reminder-notification-rules).
 * - a task with a deadline: the day before at 18:00 and the day itself at 9:00;
 * - a moment: 15 minutes before it starts, and the time to leave when it has a place and a
 *   travel time (the "Leave … min before" of the form).
 */
```

Remplacer par :

```ts
/**
 * Les notifications que le téléphone doit garder pour les tâches avec une échéance et pour les
 * moments (étude 001, 12.6 ; fiche 011). Les rappels gardent leur propre règle
 * (reminder-notification-rules).
 * - une tâche avec une échéance : la veille à 18:00 et le jour même à 9:00 ;
 * - un moment : 15 minutes avant son début, et l'heure de partir quand il a un lieu et un temps de
 *   trajet (le « Partir … min avant » du formulaire).
 */
```

<!-- texte: src/domain/rules/item-notification-rules.ts -->

```ts
/** Places on the phone for these notifications, the nearest first; the reminders keep theirs. */
```

Remplacer par :

```ts
/** Les places sur le téléphone pour ces notifications, les plus proches d'abord ; les rappels gardent les leurs. */
```

<!-- texte: src/domain/rules/item-notification-rules.ts -->

```ts
/** Moments further away are planned by a later sync. */
```

Remplacer par :

```ts
/** Les moments plus lointains sont prévus par une synchro suivante. */
```

<!-- texte: src/domain/rules/item-notification-rules.ts -->

```ts
  /** The tone of a moment (festive, neutral, sober): its sound follows it (sheet 031). */
```

Remplacer par :

```ts
  /** Le ton d'un moment (festif, neutre, sobre) : le son de sa notification le suit (fiche 031). */
```

<!-- texte: src/domain/rules/item-notification-rules.ts -->

```ts
  /** Haute: it insists, with a longer vibration (sheet 032). */
```

Remplacer par :

```ts
  /** Haute : elle insiste, avec une vibration plus longue (fiche 032). */
```

<!-- texte: src/domain/rules/item-notification-rules.ts -->

```ts
  /** The colour chosen for its card (sheet 043): the notification takes it. */
```

Remplacer par :

```ts
  /** La couleur choisie pour sa carte (fiche 043) : la notification la prend. */
```

<!-- texte: src/domain/rules/item-notification-rules.ts -->

```ts
  /** The default level of each family, from the settings (sheet 023). */
```

Remplacer par :

```ts
  /** Le niveau par défaut de chaque famille, pris des réglages (fiche 023). */
```

<!-- texte: src/domain/rules/item-notification-rules.ts -->

```ts
/** A 'YYYY-MM-DD' day at an hour of the phone's clock, or null for a date that does not read. */
```

Remplacer par :

```ts
/** Un jour 'AAAA-MM-JJ' à une heure de l'horloge du téléphone, ou null pour une date qui ne se lit pas. */
```

<!-- texte: src/domain/rules/item-notification-rules.ts -->

```ts
    // A moment: its type and the level chosen for it (sheet 023)
```

Remplacer par :

```ts
    // Un moment : sa sorte et le niveau choisi pour lui (fiche 023)
```

<!-- texte: src/domain/rules/item-notification-rules.ts -->

```ts
      // The time is in the identifier: a new date gives a new notification, and the old one is cancelled
```

Remplacer par :

```ts
      // L'heure est dans l'identifiant : une nouvelle date donne une nouvelle notification, et l'ancienne est annulée
```

<!-- texte: src/domain/rules/item-notification-rules.ts -->

```ts
    // Leaving already warns this early or earlier: a second notice would only repeat it
```

Remplacer par :

```ts
    // Partir prévient déjà aussi tôt, ou plus tôt : un second avis ne ferait que le répéter
```

#### `person-rules.ts`

<!-- texte: src/domain/rules/person-rules.ts -->

```ts
/** A label written without case, accents, spaces or the middle dot of « Ami·e ». */
```

Remplacer par :

```ts
/** Un libellé écrit sans casse, accents, espaces ni le point médian de « Ami·e ». */
```

<!-- texte: src/domain/rules/person-rules.ts -->

```ts
/**
 * The known relation a stored text names, in any language of the app (sheet 028). A relation is
 * kept as the words chosen at the time (« Friend » if the app was in English then); shown again,
 * a known one is translated into the language of today. A free text (« Maman ») gives null and
 * stays as written. « Ami·e » is also recognised as « Ami » and « Amie ».
 */
```

Remplacer par :

```ts
/**
 * La relation connue que nomme un texte rangé, dans n'importe quelle langue de l'appli (fiche 028).
 * Une relation est gardée avec les mots choisis à l'époque (« Friend » si l'appli était alors en
 * anglais) ; montrée de nouveau, une relation connue est traduite dans la langue d'aujourd'hui. Un
 * texte libre (« Maman ») donne null et reste tel qu'il est écrit. « Ami·e » est aussi reconnu comme
 * « Ami » et « Amie ».
 */
```

#### `notification-level-rules.ts`

<!-- texte: src/domain/rules/notification-level-rules.ts -->

```ts
/**
 * How loud a notification is: discreet, normal or alarm (study 001, 6-B and 12.6; sheets 011 and 023).
 * In order:
 * 1. the level the person chose for this item, if any ("Auto" chooses none);
 * 2. otherwise its priority (sheet 032, study 16.8): Urgente is always an alarm, Basse is discreet;
 *    Normale and Haute take the default level of the family (settings; normal at first), moved
 *    one step by the type of a moment (a mourning stays discreet, leaving for a journey is an
 *    alarm). The evening before a deadline is one step under its day;
 * 3. at night, everything goes down one step, except the alarm.
 * Pure: no phone, no database, so every case is tested. A new criterion belongs here.
 */
```

Remplacer par :

```ts
/**
 * La force d'une notification : discrète, normale ou alarme (étude 001, 6-B et 12.6 ; fiches 011 et 023).
 * Dans l'ordre :
 * 1. le niveau que la personne a choisi pour cet élément, s'il y en a un (« Auto » n'en choisit aucun) ;
 * 2. sinon sa priorité (fiche 032, étude 16.8) : Urgente est toujours une alarme, Basse est discrète ;
 *    Normale et Haute prennent le niveau par défaut de la famille (réglages ; normal au début), décalé
 *    d'un cran par la sorte d'un moment (un deuil reste discret, partir en voyage est une alarme). La
 *    veille d'une échéance est un cran sous son jour ;
 * 3. la nuit, tout descend d'un cran, sauf l'alarme.
 * Pur : ni téléphone ni base de données, donc chaque cas est testé. Un nouveau critère se range ici.
 */
```

<!-- texte: src/domain/rules/notification-level-rules.ts -->

```ts
/** From the quietest to the loudest: one level up or down is one step in this list. */
```

Remplacer par :

```ts
/** Du plus calme au plus fort : un niveau de plus ou de moins, c'est un cran dans cette liste. */
```

<!-- texte: src/domain/rules/notification-level-rules.ts -->

```ts
/** What rings: a reminder, a deadline (the day before, the day itself), a moment (before it, time to leave). */
```

Remplacer par :

```ts
/** Ce qui sonne : un rappel, une échéance (la veille, le jour même), un moment (avant lui, l'heure de partir). */
```

<!-- texte: src/domain/rules/notification-level-rules.ts -->

```ts
/** The level of each moment before the criteria, with the default settings. The evening before a deadline only informs. */
```

Remplacer par :

```ts
/** Le niveau de chaque moment avant les critères, avec les réglages par défaut. La veille d'une échéance informe seulement. */
```

<!-- texte: src/domain/rules/notification-level-rules.ts -->

```ts
// ─── Default level of each family, in the settings (sheet 023) ─────────────────────────────
```

Remplacer par :

```ts
// ─── Le niveau par défaut de chaque famille, dans les réglages (fiche 023) ─────────────────
```

<!-- texte: src/domain/rules/notification-level-rules.ts -->

```ts
/** The families whose default level the settings choose. */
```

Remplacer par :

```ts
/** Les familles dont les réglages choisissent le niveau par défaut. */
```

<!-- texte: src/domain/rules/notification-level-rules.ts -->

```ts
/**
 * The defaults kept in the settings as "reminder=normal;deadline=alarm…". Anything missing or
 * unknown keeps its default, so settings saved before (or by another version) always read.
 */
```

Remplacer par :

```ts
/**
 * Les niveaux par défaut gardés dans les réglages sous la forme « reminder=normal;deadline=alarm… ».
 * Ce qui manque ou n'est pas connu garde son défaut : des réglages rangés avant (ou par une autre
 * version) se lisent toujours.
 */
```

<!-- texte: src/domain/rules/notification-level-rules.ts -->

```ts
// ─── The night ────────────────────────────────────────────────────────────────────────────
```

Remplacer par :

```ts
// ─── La nuit ──────────────────────────────────────────────────────────────────────────────
```

<!-- texte: src/domain/rules/notification-level-rules.ts -->

```ts
/** The night, in whole hours of the phone's clock. The same start and end: no night. */
```

Remplacer par :

```ts
/** La nuit, en heures entières de l'horloge du téléphone. Le même début et la même fin : pas de nuit. */
```

<!-- texte: src/domain/rules/notification-level-rules.ts -->

```ts
/** The night chosen in the settings, or the default one for settings saved before it existed. */
```

Remplacer par :

```ts
/** La nuit choisie dans les réglages, ou celle par défaut pour des réglages rangés avant qu'elle existe. */
```

<!-- texte: src/domain/rules/notification-level-rules.ts -->

```ts
  // 22 to 7 goes past midnight; 1 to 6 does not
```

Remplacer par :

```ts
  // De 22 à 7 passe minuit ; de 1 à 6, non
```

<!-- texte: src/domain/rules/notification-level-rules.ts -->

```ts
// ─── The level of one notification ───────────────────────────────────────────────────────
```

Remplacer par :

```ts
// ─── Le niveau d'une notification ────────────────────────────────────────────────────────
```

<!-- texte: src/domain/rules/notification-level-rules.ts -->

```ts
  /** The level chosen for this item; null or absent is "Auto". */
```

Remplacer par :

```ts
  /** Le niveau choisi pour cet élément ; null ou absent, c'est « Auto ». */
```

<!-- texte: src/domain/rules/notification-level-rules.ts -->

```ts
  /** The type of the moment, for momentBefore and momentLeave. */
```

Remplacer par :

```ts
  /** La sorte du moment, pour momentBefore et momentLeave. */
```

<!-- texte: src/domain/rules/notification-level-rules.ts -->

```ts
  /** The default level of each family, from the settings. */
```

Remplacer par :

```ts
  /** Le niveau par défaut de chaque famille, pris des réglages. */
```

<!-- texte: src/domain/rules/notification-level-rules.ts -->

```ts
      // Urgente rings as an alarm, whatever the family and the type (sheet 032)
```

Remplacer par :

```ts
      // Urgente sonne en alarme, quelles que soient la famille et la sorte (fiche 032)
```

<!-- texte: src/domain/rules/notification-level-rules.ts -->

```ts
    // The evening before a deadline only informs: one step below the day itself
```

Remplacer par :

```ts
    // La veille d'une échéance informe seulement : un cran sous le jour même
```

<!-- texte: src/domain/rules/notification-level-rules.ts -->

```ts
  // At night everything goes down one level, except the alarm
```

Remplacer par :

```ts
  // La nuit, tout descend d'un niveau, sauf l'alarme
```

<!-- texte: src/domain/rules/notification-level-rules.ts -->

```ts
/**
 * Haute rings at the normal level but insists (sheet 032): a longer vibration, on channels of
 * their own. An alarm already insists; a discreet notification never does.
 */
```

Remplacer par :

```ts
/**
 * Haute sonne au niveau normal mais insiste (fiche 032) : une vibration plus longue, sur des canaux
 * à elle. Une alarme insiste déjà ; une notification discrète jamais.
 */
```

<!-- texte: src/domain/rules/notification-level-rules.ts -->

```ts
/**
 * Whether a thing rings as an alarm, for its alarm clock on the cards (sheets 031 and 033): a level
 * chosen before sheet 032 decides; otherwise Urgente is an alarm.
 */
```

Remplacer par :

```ts
/**
 * Si une chose sonne en alarme, pour son réveil sur les cartes (fiches 031 et 033) : un niveau
 * choisi avant la fiche 032 décide ; sinon, Urgente est une alarme.
 */
```

<!-- texte: src/domain/rules/notification-level-rules.ts -->

```ts
/** The kind of Android channel of a level. With the sound switched off, nothing rings. */
```

Remplacer par :

```ts
/** La sorte de canal Android d'un niveau. Le son coupé, rien ne sonne. */
```

<!-- texte: src/domain/rules/notification-level-rules.ts -->

```ts
/** The level kept in a notification; one planned before the levels existed was normal. */
```

Remplacer par :

```ts
/** Le niveau gardé dans une notification ; une notification prévue avant les niveaux était normale. */
```

<!-- texte: src/domain/rules/notification-level-rules.ts -->

```ts
/** A level chosen for an item, as saved: null for "Auto" or anything unknown. */
```

Remplacer par :

```ts
/** Un niveau choisi pour un élément, tel qu'il est rangé : null pour « Auto » ou tout inconnu. */
```

#### `now-rules.ts`

<!-- texte: src/domain/rules/now-rules.ts -->

```ts
    .map(reminder => ({ reminder, at: new Date(reminder.scheduledAt) }))
```

Remplacer par :

```ts
    .map(rappel => ({ rappel, at: new Date(rappel.scheduledAt) }))
```

### Étape 1 bis — Les lignes écrites avec les noms finaux

Ces objets sont écrits à la main (attendus des tests, objets passés en entier) : le compilateur ne les relie pas au type renommé. La copie d'essai les a montrés ; ils sont écrits ici déjà traduits.

#### `src/app/review.tsx`

<!-- texte: src/app/review.tsx -->

```tsx
      completedDates: completions[index].map(completion => completion.completedDate),
```

Remplacer par :

```tsx
      datesFaites: completions[index].map(completion => completion.completedDate),
```

#### `src/components/schedule/WeeklyTimetableGrid.tsx`

<!-- texte: src/components/schedule/WeeklyTimetableGrid.tsx -->

```tsx
            dayIndex: displayedDays.findIndex(d => d.num === b.dayOfWeek),
            minutes: timeToMinutes(b.startTime),
            startTime: b.startTime,
          }))
          .filter(item => item.dayIndex >= 0),
```

Remplacer par :

```tsx
                        indexJour: displayedDays.findIndex(d => d.num === b.dayOfWeek),
                        minutes: timeToMinutes(b.startTime),
                        startTime: b.startTime,
                      }))
                      .filter(item => item.indexJour >= 0),
```

#### `src/__tests__/week-view.test.ts`

<!-- texte: src/__tests__/week-view.test.ts -->

```ts
    expect(weekSizes(DEFAULT_WEEK_ZOOM, 300)).toEqual({ dayWidth: 128, hourHeight: 88 });
```

Remplacer par :

```ts
    expect(taillesSemaine(ZOOM_SEMAINE_DEFAUT, 300)).toEqual({ largeurJour: 128, hauteurHeure: 88 });
```

<!-- texte: src/__tests__/week-view.test.ts -->

```ts
    const base = { startHour: 7, dayWidth: 128, hourHeight: 88, totalHours: 15, viewport: { width: 280, height: 440 } };
```

Remplacer par :

```ts
    const base = { heureDebut: 7, largeurJour: 128, hauteurHeure: 88, heuresTotal: 15, visible: { width: 280, height: 440 } };
```

<!-- texte: src/__tests__/week-view.test.ts -->

```ts
      { id: 'sat', label: 'Tâche du soir', dayIndex: 5, minutes: 20 * 60, startTime: '20:00' },
      { id: 'mon', label: 'Réunion', dayIndex: 0, minutes: 9 * 60, startTime: '09:00' },
      { id: 'thuLate', label: 'Appeler Zoé', dayIndex: 3, minutes: 19 * 60, startTime: '19:00' },
      { id: 'thuEarly', label: 'Déjeuner', dayIndex: 3, minutes: 12 * 60, startTime: '12:00' },
```

Remplacer par :

```ts
      { id: 'sat', label: 'Tâche du soir', indexJour: 5, minutes: 20 * 60, startTime: '20:00' },
      { id: 'mon', label: 'Réunion', indexJour: 0, minutes: 9 * 60, startTime: '09:00' },
      { id: 'thuLate', label: 'Appeler Zoé', indexJour: 3, minutes: 19 * 60, startTime: '19:00' },
      { id: 'thuEarly', label: 'Déjeuner', indexJour: 3, minutes: 12 * 60, startTime: '12:00' },
```

#### `__tests__/habit-notification-rules.test.ts`

<!-- texte: src/domain/rules/__tests__/habit-notification-rules.test.ts -->

```ts
    expect(planHabitNotifications({ habits: silent.map(item => ({ habit: item, completedDates: [] })), now })).toEqual([]);
```

Remplacer par :

```ts
    expect(prevoirNotifsHabitudes({ habitudes: silent.map(item => ({ habitude: item, datesFaites: [] })), maintenant: now })).toEqual([]);
```

<!-- texte: src/domain/rules/__tests__/habit-notification-rules.test.ts -->

```ts
    expect(parseReminderTime('07:30')).toEqual({ hour: 7, minute: 30 });
```

Remplacer par :

```ts
    expect(lireHeureRappel('07:30')).toEqual({ heure: 7, minute: 30 });
```

#### `__tests__/notification-level-rules.test.ts`

<!-- texte: src/domain/rules/__tests__/notification-level-rules.test.ts -->

```ts
    const quiet = { startHour: 23, endHour: 6 };
```

Remplacer par :

```ts
    const quiet = { heureDebut: 23, heureFin: 6 };
```

#### `src/__tests__/custom-colors.test.ts`

<!-- texte: src/__tests__/custom-colors.test.ts -->

```ts
      shown: [{ kind: 'junix', id: 'junix' }, { kind: 'junix', id: 'ruby' }, { kind: 'junix', id: 'ocean' }],
      more: 6,
```

Remplacer par :

```ts
      montres: [{ sorte: 'junix', id: 'junix' }, { sorte: 'junix', id: 'ruby' }, { sorte: 'junix', id: 'ocean' }],
      enPlus: 6,
```

<!-- texte: src/__tests__/custom-colors.test.ts -->

```ts
    expect(quickThemes({ theme: 'night' }, BIBLIOTHEQUE_VIDE).shown[0]).toEqual({ kind: 'junix', id: 'night' });
```

Remplacer par :

```ts
    expect(themesRapides({ theme: 'night' }, BIBLIOTHEQUE_VIDE).montres[0]).toEqual({ sorte: 'junix', id: 'night' });
```

<!-- texte: src/__tests__/custom-colors.test.ts -->

```ts
    expect(mine.shown[0]).toEqual({ kind: 'mine', theme });
```

Remplacer par :

```ts
    expect(mine.montres[0]).toEqual({ sorte: 'mine', theme });
```

#### `__tests__/task-rules.test.ts`

<!-- texte: src/domain/rules/__tests__/task-rules.test.ts -->

```ts
      expect(progress).toEqual({
        completed: 0,
        total: 0,
        percentage: 100,
      });
```

Remplacer par :

```ts
      expect(progress).toEqual({
        faites: 0,
        total: 0,
        pourcentage: 100,
      });
```

<!-- texte: src/domain/rules/__tests__/task-rules.test.ts -->

```ts
      expect(progress).toEqual({
        completed: 0,
        total: 0,
        percentage: 0,
      });
```

Remplacer par :

```ts
      expect(progress).toEqual({
        faites: 0,
        total: 0,
        pourcentage: 0,
      });
```

<!-- texte: src/domain/rules/__tests__/task-rules.test.ts -->

```ts
      expect(progress).toEqual({
        completed: 2,
        total: 4,
        percentage: 50,
      });
```

Remplacer par :

```ts
      expect(progress).toEqual({
        faites: 2,
        total: 4,
        pourcentage: 50,
      });
```

#### `src/__tests__/lot6-improvements.test.ts`

<!-- texte: src/__tests__/lot6-improvements.test.ts -->

```ts
      tasksDone: 3,
      tasksTotal: 4,
      completionRate: 75,
      remindersDone: 1,
      remindersMissed: 1,
      habitChecks: 3,
      bestHabit: { title: 'Lire', count: 2 },
```

Remplacer par :

```ts
      tachesFaites: 3,
      tachesTotal: 4,
      tauxReussite: 75,
      rappelsFaits: 1,
      rappelsManques: 1,
      habitudesCochees: 3,
      meilleureHabitude: { title: 'Lire', nombre: 2 },
```

#### `__tests__/alarm-handover-rules.test.ts`

<!-- texte: src/domain/rules/__tests__/alarm-handover-rules.test.ts -->

```ts
    expect(splitAlarms(planned, true)).toEqual({ alarms: [planned[0]], notifications: [planned[1], planned[2]] });
```

Remplacer par :

```ts
    expect(separerAlarmes(planned, true)).toEqual({ alarmes: [planned[0]], notifications: [planned[1], planned[2]] });
```

<!-- texte: src/domain/rules/__tests__/alarm-handover-rules.test.ts -->

```ts
    expect(splitAlarms(planned, false)).toEqual({ alarms: [], notifications: planned });
```

Remplacer par :

```ts
    expect(separerAlarmes(planned, false)).toEqual({ alarmes: [], notifications: planned });
```

#### `src/__tests__/now-view.test.ts`

<!-- texte: src/__tests__/now-view.test.ts -->

```ts
    expect(queue[0]).toEqual(expect.objectContaining({ kind: 'reminder', overdue: true }));
    expect(queue[1]).toEqual(expect.objectContaining({ overdue: false }));
```

Remplacer par :

```ts
    expect(queue[0]).toEqual(expect.objectContaining({ sorte: 'reminder', enRetard: true }));
    expect(queue[1]).toEqual(expect.objectContaining({ enRetard: false }));
```

### Étape 2 — Les noms

<!-- noms: src/domain/rules/habit-notification-rules.ts -->

| ancien | nouveau |
|---|---|
| HABIT_IDENTIFIER_PREFIX | PREFIXE_ID_HABITUDE |
| HABIT_CATEGORY_ID | ID_CATEGORIE_HABITUDE |
| HABIT_ACTION_DONE | ACTION_HABITUDE_FAITE |
| HABIT_DAYS_AHEAD | JOURS_HABITUDES_A_VENIR |
| MAX_SCHEDULED_HABITS | MAX_HABITUDES_PREVUES |
| HabitToPlan | HabitudeAPrevoir |
| habit | habitude |
| completedDates | datesFaites |
| PlannedHabitNotification | NotifHabitudePrevue |
| pad | deuxChiffres |
| value | valeur |
| ymd | aaaammjj |
| parseReminderTime | lireHeureRappel |
| hour | heure |
| match | trouve |
| planHabitNotifications | prevoirNotifsHabitudes |
| habits | habitudes |
| now | maintenant |
| quietHours | heuresCalmes |
| alertDefaults | niveauxParDefaut |
| nextMonday | lundiSuivant |
| planned | prevues |
| time | horaire |
| done | faits |
| weekReached | cibleAtteinte |
| offset | decalage |
| at | instant |

<!-- noms: src/domain/rules/moment-kind-rules.ts -->

| ancien | nouveau |
|---|---|
| DEFAULT_MOMENT_KIND | SORTE_MOMENT_DEFAUT |
| momentKindOf | sorteMomentDe |
| value | valeur |
| MomentTone | TonMoment |
| MOMENT_KIND_TONES | TONS_SORTES_MOMENTS |
| MOMENT_KIND_ALERT_SHIFT | DECALAGE_ALERTE_SORTES |
| before | avant |
| leave | depart |
| KIND_WORDS | MOTS_SORTES |
| kind | sorte |
| plain | simplifier |
| text | texte |
| guessMomentKind | devinerSorteMoment |
| words | mots |
| entry | entree |
| list | liste |
| word | mot |

<!-- noms: src/domain/rules/alarm-handover-rules.ts -->

| ancien | nouveau |
|---|---|
| AlarmHandover | RelaisAlarme |
| alarmDoneUrl | lienFinAlarme |
| kind | sorte |
| itemId | idElement |
| AlarmKind | SorteAlarme |
| splitAlarms | separerAlarmes |
| planned | prevues |
| nativeAlarms | alarmesNatives |
| alarms | alarmes |
| item | element |
| alarmUrl | lienAlarme |
| alarmOf | alarmeDe |
| sound | son |
| soundUri | uriSon |
| doneUrl | lienFin |

<!-- noms: src/domain/rules/task-rules.ts -->

| ancien | nouveau |
|---|---|
| resolveTaskReopenStatus | statutReouvertureTache |
| isTaskOverdue | tacheEnRetard |
| task | tache |
| now | maintenant |
| todayStr | aujourdhuiTexte |
| isTaskScheduledForDate | tachePrevueLe |
| targetDate | dateCible |
| targetStr | cibleTexte |
| areAllSubtasksCompleted | sousTachesToutesFaites |
| subtasks | sousTaches |
| TaskProgress | ProgressionTache |
| completed | faites |
| percentage | pourcentage |
| calculateTaskProgress | progressionTache |

<!-- noms: src/domain/rules/color-picker-rules.ts -->

| ancien | nouveau |
|---|---|
| clamp | borner |
| value | valeur |
| hsvToHex | hsvVersHex |
| hue | teinte |
| sat | saturation |
| val | clarte |
| channel | canal |
| toHex | versHex |
| hexToHsv | hexVersHsv |
| hueColor | couleurTeinte |
| Readability | Lisibilite |
| readabilityOf | lisibiliteDe |
| swatch | pastille |
| darkened | assombrie |
| lightened | eclaircie |
| QuickTheme | ThemeRapide |
| kind | sorte |
| QUICK_THEME_COUNT | NOMBRE_THEMES_RAPIDES |
| QUICK_ORDER | ORDRE_RAPIDE |
| quickThemes | themesRapides |
| choice | choix |
| library | bibliotheque |
| shown | montres |
| more | enPlus |
| mine | perso |
| item | element |

<!-- noms: src/domain/rules/habit-candidate-rules.ts -->

| ancien | nouveau |
|---|---|
| MAKE_HABIT_MIN_TASKS | HABITUDE_MIN_TACHES |
| MAKE_HABIT_WINDOW_DAYS | HABITUDE_FENETRE_JOURS |
| RepeatedReminderFact | RappelRepete |
| DoneTaskFact | TacheFaite |
| normalizeTitle | simplifierTitre |
| makeHabitCandidates | propositionsHabitude |
| now | maintenant |
| repeatedReminders | rappelsRepetes |
| recentDoneTasks | tachesFaitesRecentes |
| habitTitles | titresHabitudes |
| habits | habitudes |
| reminder | rappel |
| item | element |
| since | depuis |
| groups | groupes |
| task | tache |
| doneAt | faiteLe |
| key | cle |
| often | souvent |
| group | groupe |
| latest | derniere |

<!-- noms: src/domain/rules/week-view-rules.ts -->

| ancien | nouveau |
|---|---|
| WeekZoom | ZoomSemaine |
| dayWidth | largeurJour |
| hourHeight | hauteurHeure |
| WEEK_ZOOM_LEVELS | NIVEAUX_ZOOM_SEMAINE |
| DEFAULT_WEEK_ZOOM | ZOOM_SEMAINE_DEFAUT |
| FIT_WEEK_ZOOM | ZOOM_SEMAINE_ENTIERE |
| PINCH_IN_SCALE | PINCEMENT_AGRANDIR |
| PINCH_OUT_SCALE | PINCEMENT_REDUIRE |
| clampZoom | bornerZoom |
| level | niveau |
| zoomAfterPinch | zoomApresPincement |
| scale | echelle |
| weekSizes | taillesSemaine |
| daysAreaWidth | largeurZoneJours |
| dayCount | nombreJours |
| fit | ajuste |
| scrollTargetFor | cibleDefilement |
| dayIndex | indexJour |
| startHour | heureDebut |
| totalHours | heuresTotal |
| viewport | visible |
| WeekBandItem | ElementBandeSemaine |
| weekBandItems | elementsBandeSemaine |
| items | elements |
| todayIndex | indexAujourdhui |
| nowMinutes | minutesMaintenant |
| limit | limite |
| item | element |

<!-- noms: src/domain/rules/now-rules.ts -->

| ancien | nouveau |
|---|---|
| NOW_REMINDER_WINDOW_MINUTES | MAINTENANT_FENETRE_RAPPELS_MINUTES |
| NOW_LATER_MINUTES | MAINTENANT_PLUS_TARD_MINUTES |
| Priority | Priorite |
| NowReminderInput | RappelMaintenant |
| NowTaskInput | TacheMaintenant |
| NowItem | ElementMaintenant |
| kind | sorte |
| at | instant |
| overdue | enRetard |
| PRIORITY_RANK | RANG_PRIORITE |
| SETTLED | TERMINES |
| isSameDay | memeJour |
| isPressing | estPressante |
| task | tache |
| now | maintenant |
| tone | ton |
| nowQueue | fileMaintenant |
| reminders | rappels |
| tasks | taches |
| windowEnd | finFenetre |
| open | ouverts |
| reminder | rappel |
| toItem | versElement |
| dueNow | dusMaintenant |
| openTasks | tachesOuvertes |
| pressing | pressante |
| isDayOverloaded | journeeChargee |
| openReminders | rappelsOuverts |
| tasksToLighten | tachesAAlleger |

<!-- noms: src/domain/rules/person-link-rules.ts -->

| ancien | nouveau |
|---|---|
| MEETING_LOOKBACK_DAYS | RENCONTRE_RECUL_JOURS |
| PERSON_AGENDA_PREVIEW | APERCU_AGENDA_PERSONNE |
| FOLLOW_UP_DAYS | JOURS_RELANCE |
| FOLLOW_UP_HOUR | HEURE_RELANCE |
| interactionTypeForAction | sorteInteractionPourAction |
| AgendaReminder | RappelAgenda |
| AgendaTask | TacheAgenda |
| AgendaEvent | EvenementAgenda |
| PersonAgendaKind | SorteAgendaPersonne |
| PersonAgendaItem | ElementAgendaPersonne |
| kind | sorte |
| at | instant |
| overdue | enRetard |
| validDate | dateValide |
| value | valeur |
| personAgenda | agendaPersonne |
| reminders | rappels |
| tasks | taches |
| events | evenements |
| now | maintenant |
| items | elements |
| reminder | rappel |
| task | tache |
| event | evenement |
| end | fin |
| start | debut |
| followUpDate | dateRelance |
| meetingWindow | fenetreRencontres |
| from | depuis |
| to | jusqua |

<!-- noms: src/domain/rules/review-rules.ts -->

| ancien | nouveau |
|---|---|
| ReviewPeriod | PeriodeRevue |
| ReviewTask | TacheRevue |
| ReviewReminder | RappelRevue |
| ReviewHabit | HabitudeRevue |
| completedDates | datesFaites |
| ReviewInput | EntreeRevue |
| tasks | taches |
| reminders | rappels |
| habits | habitudes |
| now | maintenant |
| ReviewStats | StatsRevue |
| tasksDone | tachesFaites |
| tasksTotal | tachesTotal |
| completionRate | tauxReussite |
| remindersDone | rappelsFaits |
| remindersMissed | rappelsManques |
| habitChecks | habitudesCochees |
| bestHabit | meilleureHabitude |
| count | nombre |
| bestDay | meilleurJour |
| done | faites |
| ReviewTone | TonRevue |
| reviewDays | joursRevue |
| period | periode |
| monday | lundi |
| inPeriod | dansPeriode |
| keys | cles |
| doneDay | jourFait |
| task | tache |
| at | instant |
| buildReviewStats | statsRevue |
| input | entree |
| day | jour |
| planned | prevues |
| doneByDay | faitesParJour |
| key | cle |
| reminder | rappel |
| habitCounts | comptesHabitudes |
| habit | habitude |
| sum | somme |
| reviewTone | tonRevue |
| activity | activite |

<!-- noms: src/domain/rules/todo-list-rules.ts -->

| ancien | nouveau |
|---|---|
| TodoFilter | FiltreAFaire |
| TODO_FILTERS | FILTRES_A_FAIRE |
| TodoSectionId | IdSectionAFaire |
| TODO_SECTION_ORDER | ORDRE_SECTIONS_A_FAIRE |
| MAX_DONE_SHOWN | MAX_FAITS_AFFICHES |
| PRIORITY_WEIGHT | POIDS_PRIORITE |
| TodoEntry | EntreeAFaire |
| kind | sorte |
| when | quand |
| dayOnly | jourSeul |
| done | fait |
| doneAt | faitLe |
| tagIds | idsEtiquettes |
| alarm | alarme |
| TodoSection | SectionAFaire |
| entries | entrees |
| filterFromParam | filtreDuParametre |
| value | valeur |
| text | texte |
| noonOf | midiDe |
| ymd | aaaammjj |
| match | trouve |
| entryFromTask | entreeDeTache |
| task | tache |
| day | jour |
| entryFromReminder | entreeDeRappel |
| reminder | rappel |
| startOfDay | debutJour |
| plusDays | plusJours |
| matches | correspond |
| entry | entree |
| filter | filtre |
| sectionOf | sectionDe |
| now | maintenant |
| late | enRetard |
| todoSections | sectionsAFaire |
| tagId | idEtiquette |
| groups | groupes |
| byTime | parHeure |
| list | liste |
| sorted | triees |
| todoCounts | comptesAFaire |
| open | ouvertes |

<!-- noms: src/domain/rules/item-notification-rules.ts -->

| ancien | nouveau |
|---|---|
| ITEM_IDENTIFIER_PREFIX | PREFIXE_ID_ELEMENT |
| TASK_EVE_HOUR | HEURE_VEILLE_TACHE |
| TASK_DAY_HOUR | HEURE_JOUR_TACHE |
| MOMENT_BEFORE_MINUTES | MINUTES_AVANT_MOMENT |
| MAX_SCHEDULED_ITEMS | MAX_ELEMENTS_PREVUS |
| MOMENT_HORIZON_DAYS | HORIZON_MOMENTS_JOURS |
| ItemNotificationType | TypeNotifElement |
| PlannedItemNotification | NotifElementPrevue |
| ItemPlanInput | EntreePlanElements |
| tasks | taches |
| events | evenements |
| now | maintenant |
| quietHours | heuresCalmes |
| alertDefaults | niveauxParDefaut |
| dayAt | jourA |
| ymd | aaaammjj |
| hour | heure |
| dayShift | decalageJours |
| match | trouve |
| clock | horloge |
| planItemNotifications | prevoirNotifsElements |
| planned | prevues |
| add | ajouter |
| item | element |
| task | tache |
| eve | veille |
| day | jour |
| event | evenement |
| start | debut |
| place | lieu |
| travel | trajet |
| leaves | partir |

<!-- noms: src/domain/rules/person-rules.ts -->

| ancien | nouveau |
|---|---|
| ContactHealthStatus | SanteContact |
| daysSinceLastInteraction | joursDepuisDerniereInteraction |
| now | maintenant |
| lastDate | derniereDate |
| isPersonForgotten | personneOubliee |
| person | personne |
| threshold | seuil |
| getContactHealthStatus | santeContact |
| halfThreshold | demiSeuil |
| isBirthdaySoon | anniversaireProche |
| withinDays | dansJours |
| parts | parties |
| month | mois |
| day | jour |
| currentYear | anneeEnCours |
| currentStart | debutAujourdhui |
| bdayThisYear | anniversaireCetteAnnee |
| diffThisYear | ecartCetteAnnee |
| bdayNextYear | anniversaireAnneeSuivante |
| diffNextYear | ecartAnneeSuivante |
| normalizedLabel | libelleSimplifie |
| text | texte |
| knownRelationKey | cleRelationConnue |
| stored | rangee |
| labels | libelles |
| wanted | cherche |
| key | cle |
| variants | variantes |
| variant | variante |

<!-- noms: src/domain/rules/sanctum-rules.ts -->

| ancien | nouveau |
|---|---|
| SanctumNoteItem | NoteSanctuaire |
| DEFAULT_SANCTUM_FOLDERS | DOSSIERS_SANCTUAIRE_DEFAUT |
| validateSanctumPin | validerPinSanctuaire |
| minLength | longueurMin |
| trimmed | nettoye |
| validateNewSanctumPin | validerNouveauPinSanctuaire |
| SanctumLockoutState | EtatBlocageSanctuaire |
| INITIAL_SANCTUM_LOCKOUT | BLOCAGE_SANCTUAIRE_INITIAL |
| getSanctumLockoutDurationMs | dureeBlocageSanctuaireMs |
| failedAttempts | echecs |
| registerSanctumFailedAttempt | noterEchecSanctuaire |
| currentState | etatActuel |
| nowMs | maintenantMs |
| nextAttempts | echecsSuivants |
| penaltyDurationMs | dureePenaliteMs |
| getSanctumLockoutStatus | statutBlocageSanctuaire |
| state | etat |
| remainingMs | resteMs |
| formatSanctumSnippet | extraitNoteSanctuaire |
| content | contenu |
| maxLength | longueurMax |
| singleLine | uneLigne |
| filterSanctumNotes | filtrerNotesSanctuaire |
| query | recherche |
| folder | dossier |
| normalizedQuery | rechercheSimplifiee |
| matchesTitle | trouveTitre |
| matchesContent | trouveContenu |
| matchesFolder | trouveDossier |
| timeA | instantA |
| timeB | instantB |
| extractUniqueFolders | dossiersUniques |
| baseFolders | dossiersDeBase |
| foldersSet | ensembleDossiers |
| validateSanctumNoteInput | validerNoteSanctuaire |

<!-- noms: src/domain/rules/notification-level-rules.ts -->

| ancien | nouveau |
|---|---|
| NotificationLevel | NiveauNotif |
| NOTIFICATION_LEVELS | NIVEAUX_NOTIF |
| NotificationMoment | MomentNotif |
| BASE_LEVELS | NIVEAUX_DE_BASE |
| ALERT_FAMILIES | FAMILLES_ALERTE |
| AlertFamily | FamilleAlerte |
| AlertDefaults | NiveauxParDefaut |
| DEFAULT_ALERT_DEFAULTS | NIVEAUX_PAR_DEFAUT_DE_BASE |
| alertFamilyOf | familleAlerteDe |
| isLevel | estNiveau |
| value | valeur |
| alertDefaultsOf | niveauxParDefautDe |
| text | texte |
| defaults | parDefaut |
| pair | paire |
| family | famille |
| level | niveau |
| part | partie |
| alertDefaultsText | texteNiveauxParDefaut |
| QuietHours | HeuresCalmes |
| startHour | heureDebut |
| endHour | heureFin |
| DEFAULT_QUIET_HOURS | HEURES_CALMES_DEFAUT |
| quietHoursOf | heuresCalmesDe |
| settings | reglages |
| isQuietTime | heureCalme |
| at | instant |
| quiet | calme |
| hour | heure |
| NotificationLevelInput | EntreeNiveauNotif |
| quietHours | heuresCalmes |
| chosen | choisi |
| step | cran |
| by | sens |
| notificationLevelFor | niveauNotifPour |
| loudest | plusFort |
| shift | decalage |
| insistsFor | insiste |
| ringsAsAlarm | sonneCommeAlarme |
| item | element |
| NotificationChannelKind | SorteCanalNotif |
| notificationChannelFor | canalNotifPour |
| soundOn | sonActif |
| levelOf | niveauDe |
| chosenLevelOf | niveauChoisiDe |

### Étape 3 — Les fichiers

<!-- fichiers -->

| ancien chemin | nouveau chemin |
|---|---|
| src/domain/rules/habit-notification-rules.ts | src/domain/rules/regles-notif-habitudes.ts |
| src/domain/rules/moment-kind-rules.ts | src/domain/rules/regles-sortes-moments.ts |
| src/domain/rules/alarm-handover-rules.ts | src/domain/rules/regles-relais-alarme.ts |
| src/domain/rules/task-rules.ts | src/domain/rules/regles-taches.ts |
| src/domain/rules/color-picker-rules.ts | src/domain/rules/regles-choix-couleur.ts |
| src/domain/rules/habit-candidate-rules.ts | src/domain/rules/regles-proposition-habitude.ts |
| src/domain/rules/week-view-rules.ts | src/domain/rules/regles-vue-semaine.ts |
| src/domain/rules/now-rules.ts | src/domain/rules/regles-maintenant.ts |
| src/domain/rules/person-link-rules.ts | src/domain/rules/regles-lien-personne.ts |
| src/domain/rules/review-rules.ts | src/domain/rules/regles-revue.ts |
| src/domain/rules/todo-list-rules.ts | src/domain/rules/regles-a-faire.ts |
| src/domain/rules/item-notification-rules.ts | src/domain/rules/regles-notif-elements.ts |
| src/domain/rules/person-rules.ts | src/domain/rules/regles-personnes.ts |
| src/domain/rules/sanctum-rules.ts | src/domain/rules/regles-sanctuaire.ts |
| src/domain/rules/notification-level-rules.ts | src/domain/rules/regles-niveau-notif.ts |

## 8. Vérifications

| Quoi | Commande | Attendu |
|---|---|---|
| Les types | `npx tsc --noEmit` | aucune erreur |
| Le style | `npx eslint src` | aucune erreur |
| Les tests | `npx jest` | `Tests: 2422 passed` |
| Les noms protégés | lire `regles-relais-alarme.ts` et `regles-sanctuaire.ts` | `RelaisAlarme` garde `at`, `stopLabel`, `soundUri`… ; `EtatBlocageSanctuaire` garde `failedAttempts` et `lockedUntil` |
| Les clés rangées | lire `regles-proposition-habitude.ts` | `proposedData` garde `title`, `source`, `reminderId`, `frequency`, `targetDaysPerWeek`, `time` |
| La vue Semaine | web : Planning, Semaine, « Semaine entière » | la semaine s'ouvre à la taille d'avant ; « Semaine entière » montre les 7 jours |
| « À faire » et « Maintenant » | web : À faire, puis Accueil | les nombres par filtre, les sections (En retard, Sans date, Fait) ; « Maintenant » montre le rappel en retard |
| Les réglages rangés se relisent | web : Paramètres, puis Notifications | les 3 thèmes rapides (le thème perso d'abord) ; la nuit 22h–7h et les niveaux par défaut (Normale) |
| Une personne | web : Proches, puis Zoé Martin | « À recontacter », « Ami·e », l'agenda « Avec Zoé » (les rappels en retard) |

## 9. Dépannage — ce que la copie d'essai a montré

| Symptôme | Cause | Correction (déjà dans la fiche) |
|---|---|---|
| 13 tests échouent ; 12 erreurs de types dans des tests, une dans `review.tsx`, une dans `WeeklyTimetableGrid.tsx` | des objets écrits à la main (`{ dayWidth: 128, hourHeight: 88 }`, `{ completed, total, percentage }`, `{ habit, completedDates }`, `{ startHour, endHour }`…) : le compilateur ne les relie pas au type renommé | ces lignes sont écrites avec les noms finaux (étape 1 bis) |
| `regles-maintenant.ts` : la file ne compile plus | `{ reminder, at }` dans un `.map` : l'objet n'a pas de type déclaré, le raccourci a gardé la clé `reminder` pendant que le type passait à `rappel` | la ligne est écrite avec les noms finaux (`{ rappel, at }`) |
| Le premier écran sur le web montre « Bienvenue » | la route `/` passe par l'accueil le temps que les réglages se lisent, puis redirige | rien à faire : c'était déjà le cas avant la fiche |

## 10. Résultat (5 décembre 2026)

- 433 noms traduits, 15 fichiers renommés, 82 fichiers touchés ; le projet est identique à la copie d'essai (aux fins de ligne près).
- `tsc` et `eslint` sans erreur ; 116 suites, 2422 tests passés.
- Vu sur le web : Planning (Semaine, zoom), À faire, Accueil (« Maintenant »), Paramètres (thèmes, Notifications), Proches (Zoé Martin).
- Pas d'APK pour cette fiche.
