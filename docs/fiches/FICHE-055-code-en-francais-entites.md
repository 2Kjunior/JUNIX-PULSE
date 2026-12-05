# FICHE OPÉRATOIRE N° 055 — Le code en français (3) : les entités et les énumérations

Projet : **Junix Pulse** · Date : 5 décembre 2026 · Suite de : [FICHE 054](FICHE-054-code-en-francais-constantes.md)

---

## 1. Objectif

| Ta demande | Ce que fait cette fiche |
|---|---|
| le code en français, zone par zone | `src/domain/entities` et `src/domain/enums` : les noms des formes de tout ce que l'appli garde (rappel, tâche, moment, personne, habitude, objectif, emploi du temps, suggestion, réglages) et leurs listes de valeurs |
| sans risque pour mes données | les **valeurs** rangées restent (`'UPCOMING'`, `'appointment'`, `'discreet'`…) ; les **colonnes** de la base restent (`scheduled_at`…) ; les **champs** des formes (`title`, `scheduledAt`…) restent pour l'instant |

Ce que l'appli affiche ne change pas. Ces formes sont importées par presque chaque fichier : leurs imports suivent.

## 2. État de départ

| À vérifier | Comment | Résultat attendu |
|---|---|---|
| La fiche 054 est commitée | `git log -1` | commit `1cdf77f` ou après |
| Tout passe | `npx jest` | `Tests: 2422 passed` |

## 3. Matériel

Rien de nouveau : l'outil `renommer.js` des fiches 053 et 054.

## 4. Hypothèses et règles

Les règles des fiches 053 et 054, plus :

- **Les valeurs des énumérations restent** : ce sont les mots rangés dans la base (`status = 'COMPLETED'`). Seuls les noms des types changent (`ReminderStatus` → `StatutRappel`).
- **Les sauvegardes ne bougent pas** : elles rangent les lignes de la base telles quelles (`display_name`, `scheduled_at`…), pas les entités.
- **Les champs viendront à part.** Les champs des entités (`title`, `scheduledAt`, `status`…) sont répétés à la main dans d'autres formes partout dans `src` : 493 déclarations portent un de ces noms (`title` 85 fois, `color` 32, `label` 28), et certaines sont liées à une bibliothèque ou rangées hors de la base (la disponibilité d'une personne en JSON, les données d'une notification déjà programmée, que le téléphone garde). Les traduire demande de trier ces 493 déclarations : c'est l'objet d'une fiche à part, avec son propre inventaire. Ici, seuls les noms des formes et des listes changent.
- **Les mots identiques restent** : `id`, `type`, `notes`, `description`, `email`, `position`, `Interaction`, `Suggestion`.
- **`Event` devient `Evenement`** (et non `Moment`) : « Moment » est déjà le nom de la famille.
- **`AppearanceMode` devient `ModeApparence`**, comme le type identique de `utils/couleur.ts` (fiche 053) : aucun fichier n'importe les deux ; ils pourront être fusionnés.
- **`domain/reminder.ts` et `domain/task.ts`** sont d'anciennes formes que plus rien n'importe : elles sont traduites comme le reste (leur suppression se décidera à part).

## 5. Carte de l'intervention

| Fichier | Ce qui change |
|---|---|
| `src/domain/enums/index.ts` | noms des types et des listes, commentaires |
| `src/domain/entities/index.ts` | noms des formes, commentaires |
| `src/domain/reminder.ts`, `src/domain/task.ts` | noms |
| les fichiers qui les utilisent | leurs imports et leurs annotations (`: Rappel`) |

Aucun fichier n'est renommé : `entities/index.ts` et `enums/index.ts` gardent leur nom (`index`).

## 6. Sauvegarde

`git status` propre (hors `docs/motion/`). Retour en arrière : `git checkout -- .`

## 7. Pas à pas

```powershell
node docs/fiches/outils/renommer.js . docs/fiches/FICHE-055-code-en-francais-entites.md
```

### Étape 1 — Les commentaires

#### `src/domain/enums/index.ts`

<!-- texte: src/domain/enums/index.ts -->

```ts
/**
 * Enums de statut des rappels.
 * BR-002 : un rappel manqué est distinct d'un rappel terminé.
 * BR-003 : un snooze crée une nouvelle échéance pour l'occurrence concernée.
 */
```

Remplacer par :

```ts
/**
 * Les listes de valeurs du domaine : statuts, priorités, sortes.
 * Les valeurs (entre guillemets) sont celles rangées dans la base : elles restent en anglais.
 * BR-002 : un rappel manqué est distinct d'un rappel terminé.
 * BR-003 : un report crée une nouvelle échéance pour l'occurrence concernée.
 */
```

<!-- texte: src/domain/enums/index.ts -->

```ts
/**
 * The types of a moment (study 001, 6-C; sheet 023), in the order the form shows them.
 * What they do: domain/rules/moment-kind-rules.ts; how they look: constants/moment-kinds.ts.
 */
```

Remplacer par :

```ts
/**
 * Les sortes de moment (étude 001, 6-C ; fiche 023), dans l'ordre du formulaire.
 * Ce qu'elles font : domain/rules/moment-kind-rules.ts ; leur allure : constants/sortes-moments.ts.
 */
```

<!-- texte: src/domain/enums/index.ts -->

```ts
/** How loud a notification is (study 001, 6-B), from the quietest to the loudest. */
```

Remplacer par :

```ts
/** La force d'une notification (étude 001, 6-B), de la plus discrète à la plus forte. */
```

#### `src/domain/entities/index.ts`

<!-- texte: src/domain/entities/index.ts -->

```ts
/**
 * Entités du domaine Junix Pulse.
 * Ces types représentent le modèle métier pur — indépendants de la couche SQLite.
 * Les repositories traduisent entre ces types et les lignes de base de données.
 */
```

Remplacer par :

```ts
/**
 * Les entités de Junix Pulse : la forme de tout ce que l'appli garde.
 * Ces types décrivent le modèle métier pur, indépendant de SQLite : les dépôts (repositories)
 * traduisent entre ces formes et les lignes de la base, dont les colonnes restent en anglais
 * (`scheduled_at` ↔ `scheduledAt`).
 */
```

<!-- texte: src/domain/entities/index.ts -->

```ts
  /** Rings again every few minutes until it is completed or snoozed. */
```

Remplacer par :

```ts
  /** Sonne de nouveau toutes les quelques minutes tant qu'il n'est ni fait ni reporté. */
```

<!-- texte: src/domain/entities/index.ts -->

```ts
  /** The level chosen for it (sheet 023); absent is "Auto". */
  alertLevel?: AlertLevel;
  /** Its time to do it (sheet 033): it fills this time in the Planning. Absent is a point. */
```

Remplacer par :

```ts
  /** Le niveau choisi pour lui (fiche 023) ; absent, c'est « Auto ». */
  alertLevel?: AlertLevel;
  /** Sa durée (fiche 033) : il occupe ce temps dans le Planning. Absente, c'est un point. */
```

<!-- texte: src/domain/entities/index.ts -->

```ts
  /** The colour of its card (sheet 043); absent is the colour of its family. */
  color?: IdCouleur;
  recurrenceRuleId?: string;
```

Remplacer par :

```ts
  /** La couleur de sa carte (fiche 043) ; absente, c'est la couleur de sa famille. */
  color?: IdCouleur;
  recurrenceRuleId?: string;
```

<!-- texte: src/domain/entities/index.ts -->

```ts
  /** The Focus minutes already done for it (sheet 033): "1 h 40 sur 5 h". */
  focusMinutes?: number;
  /** The colour of its card (sheet 043); absent is the colour of its family. */
```

Remplacer par :

```ts
  /** Les minutes de Focus déjà faites pour elle (fiche 033) : « 1 h 40 sur 5 h ». */
  focusMinutes?: number;
  /** La couleur de sa carte (fiche 043) ; absente, c'est la couleur de sa famille. */
```

<!-- texte: src/domain/entities/index.ts -->

```ts
/** What a tag can be put on. */
```

Remplacer par :

```ts
/** Ce sur quoi une étiquette peut se poser. */
```

<!-- texte: src/domain/entities/index.ts -->

```ts
  /** Its type (sheet 023); absent is "Autre". */
  momentKind?: MomentKind;
  /** The level chosen for it (sheet 023); absent is "Auto". */
  alertLevel?: AlertLevel;
  /** How much it matters (sheet 032): it chooses how it rings. Absent is Normale. */
  priority?: ReminderPriority;
  /** The colour of its card (sheet 043); absent is the colour of its family. */
```

Remplacer par :

```ts
  /** Sa sorte (fiche 023) ; absente, c'est « Autre ». */
  momentKind?: MomentKind;
  /** Le niveau choisi pour lui (fiche 023) ; absent, c'est « Auto ». */
  alertLevel?: AlertLevel;
  /** Son importance (fiche 032) : elle choisit comment il sonne. Absente, c'est Normale. */
  priority?: ReminderPriority;
  /** La couleur de sa carte (fiche 043) ; absente, c'est la couleur de sa famille. */
```

<!-- texte: src/domain/entities/index.ts -->

```ts
  /** "HH:mm": the habit rings at this time on the days it is still due (sheet 019). */
```

Remplacer par :

```ts
  /** « HH:mm » : l'habitude sonne à cette heure les jours où elle reste à faire (fiche 019). */
```

<!-- texte: src/domain/entities/index.ts -->

```ts
  /** A reminder with a time to do it: the card shows its start and its end (sheet 033). */
```

Remplacer par :

```ts
  /** Un rappel avec une durée : la carte montre son début et sa fin (fiche 033). */
```

<!-- texte: src/domain/entities/index.ts -->

```ts
/** Neutre (sheet 041): a plain light theme, without glow nor glass. */
```

Remplacer par :

```ts
/** Neutre (fiche 041) : un thème clair et uni, sans lueur ni verre. */
```

<!-- texte: src/domain/entities/index.ts -->

```ts
  /**
   * Whether the app plays an in-app sound when a notification arrives in the
   * foreground. True by default.
   */
  notificationSoundEnabled: boolean;
  /** Vibrations in answer to the actions of the user. True by default. */
  hapticsEnabled: boolean;
  /** Fingerprint or phone code at launch and on a return. False by default. */
  appLockEnabled: boolean;
  /** Minutes away from the app before it asks again: 0, 1, 5 or 15. */
  appLockDelayMinutes: number;
  /** The phone calendars shown read-only in the calendar. False by default. */
  deviceCalendarEnabled: boolean;
```

Remplacer par :

```ts
  /** L'appli joue un son quand une notification arrive alors qu'elle est ouverte. Vrai par défaut. */
  notificationSoundEnabled: boolean;
  /** Des vibrations en réponse aux gestes de l'utilisateur. Vrai par défaut. */
  hapticsEnabled: boolean;
  /** Empreinte ou code du téléphone au lancement et au retour. Faux par défaut. */
  appLockEnabled: boolean;
  /** Les minutes hors de l'appli avant qu'elle redemande : 0, 1, 5 ou 15. */
  appLockDelayMinutes: number;
  /** Les agendas du téléphone, montrés en lecture seule dans le Planning. Faux par défaut. */
  deviceCalendarEnabled: boolean;
```

<!-- texte: src/domain/entities/index.ts -->

```ts
  /**
   * The night of the notifications, in hours (sheet 011): everything goes down one level,
   * except alarms. 22 and 7 by default; absent from settings built before it existed.
   */
  quietHoursStart?: number;
  quietHoursEnd?: number;
  /** The default level of reminders, deadlines, moments and habits (sheet 023); all normal at first. */
  alertLevels?: AlertDefaults;
  /** The coloured halos behind the pages (sheet 041); on at first. */
  ambientBackground?: boolean;
  /** The colour theme, and the colours changed by hand (sheet 042); Junix at first. */
  colorChoice?: ChoixCouleurs;
  /** The user's own colours and themes (sheets 051 and 052); none at first. */
  colorLibrary?: BibliothequeCouleurs;
  /** The view the Planning opens on, the first day of the week and the step of a move (sheet 028). */
  planningPrefs?: PlanningPrefs;
  /** The sound of each level, and whether moments keep the sound of their tone (sheet 031). */
  soundPrefs?: SoundPrefs;
```

Remplacer par :

```ts
  /**
   * La nuit des notifications, en heures (fiche 011) : tout descend d'un niveau, sauf les
   * alarmes. 22 et 7 par défaut ; absentes des réglages faits avant qu'elles existent.
   */
  quietHoursStart?: number;
  quietHoursEnd?: number;
  /** Le niveau par défaut des rappels, échéances, moments et habitudes (fiche 023) ; tous normaux au départ. */
  alertLevels?: AlertDefaults;
  /** Les halos colorés derrière les pages (fiche 041) ; allumés au départ. */
  ambientBackground?: boolean;
  /** Le thème de couleurs, et les couleurs changées à la main (fiche 042) ; Junix au départ. */
  colorChoice?: ChoixCouleurs;
  /** Les couleurs et thèmes de l'utilisateur (fiches 051 et 052) ; aucun au départ. */
  colorLibrary?: BibliothequeCouleurs;
  /** La vue d'ouverture du Planning, le premier jour de la semaine et le pas d'un déplacement (fiche 028). */
  planningPrefs?: PlanningPrefs;
  /** Le son de chaque niveau, et si les moments gardent le son de leur ton (fiche 031). */
  soundPrefs?: SoundPrefs;
```

<!-- texte: src/domain/entities/index.ts -->

```ts
  /** Cards and bars on a plain background instead of glass. False by default. */
```

Remplacer par :

```ts
  /** Cartes et barres sur un fond uni plutôt qu'en verre. Faux par défaut. */
```

### Étape 2 — Les noms

#### `src/domain/enums/index.ts`

<!-- noms: src/domain/enums/index.ts -->

| ancien | nouveau |
|---|---|
| ReminderStatus | StatutRappel |
| ReminderPriority | PrioriteRappel |
| ActionType | SorteAction |
| RecurrenceType | SorteRecurrence |
| WeekPosition | PositionSemaine |
| TaskStatus | StatutTache |
| EventType | SorteEvenement |
| MOMENT_KINDS | SORTES_MOMENTS |
| MomentKind | SorteMoment |
| ALERT_LEVELS | NIVEAUX_ALERTE |
| AlertLevel | NiveauAlerte |
| HabitFrequency | FrequenceHabitude |
| HabitStatus | StatutHabitude |
| GoalStatus | StatutObjectif |
| SuggestionType | SorteSuggestion |
| MascotPresence | PresenceMascotte |
| MascotAddress | AdresseMascotte |
| MascotProposalsLevel | NiveauPropositions |
| SuggestionStatus | StatutSuggestion |
| PlanningBlockType | SorteBloc |
| PlanningStatus | StatutPlanning |
| InteractionType | SorteInteraction |

#### `src/domain/entities/index.ts`

Les formes :

<!-- noms: src/domain/entities/index.ts -->

| ancien | nouveau |
|---|---|
| RecurrenceRule | RegleRecurrence |
| Reminder | Rappel |
| ReminderChecklistItem | ElementListeRappel |
| Task | Tache |
| Tag | Etiquette |
| TagItemType | SorteElementEtiquette |
| Subtask | SousTache |
| Event | Evenement |
| EventPerson | PersonneEvenement |
| Person | Personne |
| PersonAvailability | DisponibilitePersonne |
| Habit | Habitude |
| HabitCompletion | HabitudeFaite |
| HabitPause | PauseHabitude |
| Goal | Objectif |
| GoalTask | TacheObjectif |
| PersonalSchedule | EmploiDuTemps |
| PlanningBlock | BlocPlanning |
| AppearanceMode | ModeApparence |
| Settings | Reglages |

Leurs **champs** (`title`, `scheduledAt`…) ne changent pas dans cette fiche : voir la règle « Les champs viendront à part » (partie 4).

#### `src/domain/reminder.ts` et `src/domain/task.ts` (anciennes formes, plus importées)

<!-- noms: src/domain/reminder.ts -->

| ancien | nouveau |
|---|---|
| ReminderPriority | PrioriteRappel |
| ReminderStatus | StatutRappel |
| ActionType | SorteAction |
| Reminder | Rappel |

<!-- noms: src/domain/task.ts -->

| ancien | nouveau |
|---|---|
| TaskStatus | StatutTache |
| Task | Tache |

## 8. Vérifications

| Quoi | Commande | Attendu |
|---|---|---|
| Les types | `npx tsc --noEmit` | aucune erreur |
| Le style | `npx eslint src` | aucune erreur |
| Les tests | `npx jest` | `Tests: 2422 passed` |
| Les données se relisent | web : Accueil, À faire, Rappels, Planning, Proches, Paramètres | tes rappels, tâches, étiquettes, proches et ton thème « Essai » s'affichent comme avant |

## 9. Dépannage — ce que la copie d'essai a montré

Un premier essai traduisait aussi les **champs** des entités (`title` → `titre`…) : 221 erreurs de types. Les mêmes champs sont répétés à la main dans d'autres formes (`TagLike`, `HabitRhythm`, `{ id; updatedAt }` des dépôts…) et écrits entre guillemets dans `Pick<…>` et `Omit<…>`, que le compilateur ne suit pas. Un inventaire a compté **493 déclarations** de ces noms dans `src`. Certaines sont liées à une bibliothèque ou rangées hors de la base (la disponibilité d'une personne en JSON, les données d'une notification déjà programmée, que le téléphone garde). La fiche a donc été réduite aux noms des formes et des listes ; les champs auront leur propre fiche, avec cet inventaire.

## 10. Résultat (5 décembre 2026)

- 48 noms traduits (22 listes de valeurs, 20 formes, 6 dans les anciennes formes), 110 fichiers touchés ; le projet est identique à la copie d'essai (aux fins de ligne près).
- `tsc` et `eslint` sans erreur ; 116 suites, 2422 tests passés.
- Vu sur le web : Accueil, À faire, Rappels, Planning (semaine), Proches, Paramètres.
- Pas d'APK pour cette fiche.
