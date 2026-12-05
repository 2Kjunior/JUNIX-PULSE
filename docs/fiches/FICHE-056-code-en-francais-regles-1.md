# FICHE OPÉRATOIRE N° 056 — Le code en français (4) : les règles, partie 1

Projet : **Junix Pulse** · Date : 5 décembre 2026 · Suite de : [FICHE 055](FICHE-055-code-en-francais-entites.md)

---

## 1. Objectif

| Ta demande | Ce que fait cette fiche |
|---|---|
| le code en français, zone par zone | 20 petits fichiers de `src/domain/rules` (1 150 lignes) : liens de carte, lancement, verrou, choix d'une personne, vibrations, langue, mouvement des halos, modification, échéances, réglages du Planning, agenda du téléphone, astuces, bilans, dictée, sauvegarde automatique, durées, objectifs, secrets, étiquettes, widget |
| sans risque pour mes données | les valeurs rangées restent ; les réglages du Planning (rangés en JSON) gardent leurs noms (protégés) ; les champs des entités restent |

Ce que l'appli affiche ne change pas.

**Le découpage des règles change** : 60 fichiers, 8 757 lignes, c'est trop pour trois fiches soignées. Elles passent en quatre : 056 (cette fiche, les petites), 057 et 058 (les plus longues), 059 (les règles de Pulse). Les fiches suivantes prennent un numéro de plus (060 la base et les dépôts…).

## 2. État de départ

| À vérifier | Comment | Résultat attendu |
|---|---|---|
| La fiche 055 est commitée | `git log -1` | commit `6dd2562` ou après |
| Tout passe | `npx jest` | `Tests: 2422 passed` |

## 3. Matériel

L'outil `renommer.js` (fiches 053 à 055). Pour préparer les tableaux, un petit script liste tous les noms déclarés dans un fichier et met de côté les champs des entités : rien n'est oublié.

## 4. Hypothèses et règles

Les règles des fiches 053 à 055, plus :

- **Les noms des champs des entités restent partout**, même comme simple variable (`title`, `status`, `dueDate`, `tags`, `color`, `language`…), jusqu'à leur fiche à part. Ainsi une forme jumelle (`{ dueDate?: string }`) ne se détache jamais de l'entité.
- **Les clés choisies par une valeur restent** : les vibrations par évènement (`TASK_COMPLETED`…) et par sorte (`light`, `success`…), les astuces (`swipe`, `planDrag`…), les mots de la dictée (`fr`, `en`).
- **`allDay` reste** : c'est le nom que donne l'agenda du téléphone.
- **Les réglages du Planning sont protégés** : `openView`, `weekStart`, `dragStep` sont rangés en JSON dans la colonne `planning_prefs`.
- **Les valeurs restent** : `'hours'` / `'minutes'` (la partie d'une durée), `'calm'`, `'late'`… (le ton d'une échéance), `'Today'` (le nom du widget pour Android), les noms de tâches et d'identifiants (`'junix-pulse-auto-backup'`, `'secret:focus'`…).
- **Les lettres seules restent** (`a`, `b`, `t`, `c`, `x`, `y`) ; les mots identiques aussi (`index`, `total`, `date`, `minutes`, `message`, `original`, `info`, `prefs`, `uri`, `secret`, `max`, `ids`).

## 5. Carte de l'intervention

| Fichier | Devient |
|---|---|
| `src/domain/rules/maps-links.ts` | `liens-cartes.ts` |
| `src/domain/rules/splash-rules.ts` | `regles-lancement.ts` |
| `src/domain/rules/app-lock-rules.ts` | `regles-verrou.ts` |
| `src/domain/rules/person-picker-rules.ts` | `regles-choix-personne.ts` |
| `src/domain/rules/haptic-rules.ts` | `regles-vibrations.ts` |
| `src/domain/rules/language-rules.ts` | `regles-langue.ts` |
| `src/domain/rules/ambient-motion.ts` | `mouvement-ambiance.ts` |
| `src/domain/rules/item-edit-rules.ts` | `regles-modification.ts` |
| `src/domain/rules/deadline-rules.ts` | `regles-echeance.ts` |
| `src/domain/rules/planning-settings-rules.ts` | `regles-reglages-planning.ts` |
| `src/domain/rules/device-calendar-rules.ts` | `regles-agenda-telephone.ts` |
| `src/domain/rules/gesture-tip-rules.ts` | `regles-astuces-gestes.ts` |
| `src/domain/rules/daily-recap-rules.ts` | `regles-bilans.ts` |
| `src/domain/rules/dictation-rules.ts` | `regles-dictee.ts` |
| `src/domain/rules/auto-backup-rules.ts` | `regles-sauvegarde-auto.ts` |
| `src/domain/rules/duration-rules.ts` | `regles-duree.ts` |
| `src/domain/rules/goal-rules.ts` | `regles-objectifs.ts` |
| `src/domain/rules/secret-tips-rules.ts` | `regles-secrets.ts` |
| `src/domain/rules/tag-rules.ts` | `regles-etiquettes.ts` |
| `src/domain/rules/widget-rules.ts` | `regles-widget.ts` |
| les fichiers qui les utilisent | imports et appels |

Les fichiers de tests (`__tests__`) gardent leur nom jusqu'à la fiche des tests ; leurs imports suivent.

## 6. Sauvegarde

`git status` propre (hors `docs/motion/`). Retour en arrière : `git checkout -- .` puis `git clean -fd src`.

## 7. Pas à pas

```powershell
node docs/fiches/outils/renommer.js . docs/fiches/FICHE-056-code-en-francais-regles-1.md
```

### Étape 0 — Les noms protégés

<!-- proteges: src/domain/rules/planning-settings-rules.ts -->

| protégé | pourquoi |
|---|---|
| PlanningPrefs.openView | rangé en JSON dans la colonne `planning_prefs` |
| PlanningPrefs.weekStart | idem |
| PlanningPrefs.dragStep | idem |

### Étape 1 — Les commentaires

#### `maps-links.ts`

<!-- texte: src/domain/rules/maps-links.ts -->

```ts
/**
 * The two Google Maps links of a place (sheets 013): open it, or the route to it. They work on
 * the phone (Maps app) and on the web, with no key. The address leaves the phone only when the
 * person taps the button.
 */
```

Remplacer par :

```ts
/**
 * Les deux liens Google Maps d'un lieu (fiche 013) : l'ouvrir, ou l'itinéraire jusqu'à lui. Ils
 * marchent sur le téléphone (appli Maps) et sur le web, sans clé. L'adresse ne quitte le
 * téléphone que quand la personne touche le bouton.
 */
```

<!-- texte: src/domain/rules/maps-links.ts -->

```ts
/** The route from where the phone is, Maps offering transit, walking, car and taxis. */
```

Remplacer par :

```ts
/** L'itinéraire depuis là où est le téléphone ; Maps propose transports, marche, voiture et taxis. */
```

#### `splash-rules.ts`

<!-- texte: src/domain/rules/splash-rules.ts -->

```ts
/**
 * When the launch animation plays again after the app comes back from the background.
 * A new process always plays it: React Native cannot tell a swipe from the recent apps from
 * Android stopping the app, and in both cases the navigation starts over anyway.
 */
```

Remplacer par :

```ts
/**
 * Quand l'animation de lancement se rejoue au retour de l'appli depuis l'arrière-plan.
 * Un nouveau processus la joue toujours : React Native ne distingue pas un balayage depuis les
 * applis récentes d'un arrêt par Android, et dans les deux cas la navigation repart de zéro.
 */
```

<!-- texte: src/domain/rules/splash-rules.ts -->

```ts
/**
 * True once the app stayed in the background for 15 minutes or more.
 * A clock set back since then counts as a long absence: better one animation too many than a
 * resume that pretends nothing happened.
 */
```

Remplacer par :

```ts
/**
 * Vrai une fois l'appli restée 15 minutes ou plus en arrière-plan.
 * Une horloge reculée entre-temps compte comme une longue absence : mieux vaut une animation de
 * trop qu'un retour qui fait comme si de rien n'était.
 */
```

#### `app-lock-rules.ts`

<!-- texte: src/domain/rules/app-lock-rules.ts -->

```ts
/**
 * When the app asks for the fingerprint again. Off by default; once on, at each launch, and
 * on a return after the delay the user picked (right away, or 1, 5 or 15 minutes away).
 */
```

Remplacer par :

```ts
/**
 * Quand l'appli redemande l'empreinte. Coupé par défaut ; une fois allumé, à chaque lancement,
 * et au retour après le délai choisi (tout de suite, ou 1, 5 ou 15 minutes d'absence).
 */
```

<!-- texte: src/domain/rules/app-lock-rules.ts -->

```ts
/**
 * On a return to the app: locked again once the delay has passed since it went to the
 * background. A clock set back (negative time) locks too, as the splash rule does.
 */
```

Remplacer par :

```ts
/**
 * Au retour dans l'appli : verrouillée de nouveau une fois le délai passé depuis son passage en
 * arrière-plan. Une horloge reculée (temps négatif) verrouille aussi, comme pour le lancement.
 */
```

#### `person-picker-rules.ts`

<!-- texte: src/domain/rules/person-picker-rules.ts -->

```ts
/**
 * The order and the search of the person picker: the people seen most recently first, then the
 * others by name; the search ignores case and accents ("Zoe" finds "Zoé").
 */
```

Remplacer par :

```ts
/**
 * L'ordre et la recherche du choix d'une personne : les personnes vues le plus récemment
 * d'abord, puis les autres par nom ; la recherche ignore la casse et les accents (« Zoe » trouve
 * « Zoé »).
 */
```

#### `haptic-rules.ts`

<!-- texte: src/domain/rules/haptic-rules.ts -->

```ts
/**
 * Which vibration answers which action. Success marks what the user finished, a light tap what
 * they only moved or added, a warning what they removed. The rest stays silent, as a vibration
 * that comes without a gesture of the user would only surprise.
 */
```

Remplacer par :

```ts
/**
 * Quelle vibration répond à quelle action. « success » marque ce que l'utilisateur a fini, une
 * légère touche (« light ») ce qu'il a seulement déplacé ou ajouté, « warning » ce qu'il a retiré.
 * Le reste reste muet : une vibration qui vient sans un geste de l'utilisateur ne ferait que
 * surprendre. Les clés (évènements et sortes) sont des valeurs : elles restent.
 */
```

<!-- texte: src/domain/rules/haptic-rules.ts -->

```ts
  // Sent in place of TASK_COMPLETED for the last task of the day: the same gesture
```

Remplacer par :

```ts
  // Envoyé à la place de TASK_COMPLETED pour la dernière tâche du jour : le même geste
```

<!-- texte: src/domain/rules/haptic-rules.ts -->

```ts
/**
 * Android patterns (wait, vibrate, wait, vibrate... in ms), played at the device's full strength.
 * The defaults of expo-haptics stay at 12 to 27 % of the motor: too faint on many phones.
 * Each kind keeps its own shape, so they can be told apart without looking.
 */
```

Remplacer par :

```ts
/**
 * Les motifs Android (attente, vibration, attente, vibration… en ms), joués à pleine force.
 * Ceux d'expo-haptics restent à 12 à 27 % du moteur : trop faibles sur beaucoup de téléphones.
 * Chaque sorte garde sa forme, pour les reconnaître sans regarder.
 */
```

#### `language-rules.ts`

<!-- texte: src/domain/rules/language-rules.ts -->

```ts
/**
 * Pure rules on the language of the app.
 *
 * The user either lets the app follow the language of the phone ("auto") or picks one. Only
 * French and English exist: a phone in any other language gets English, which is read by the
 * most people.
 */
```

Remplacer par :

```ts
/**
 * Les règles pures de la langue de l'appli.
 *
 * L'utilisateur laisse l'appli suivre la langue du téléphone (« auto ») ou en choisit une.
 * Seuls le français et l'anglais existent : un téléphone dans une autre langue reçoit l'anglais,
 * lu par le plus de monde.
 */
```

<!-- texte: src/domain/rules/language-rules.ts -->

```ts
/** Language used when the phone speaks a language the app does not have. */
```

Remplacer par :

```ts
/** La langue utilisée quand le téléphone parle une langue que l'appli n'a pas. */
```

<!-- texte: src/domain/rules/language-rules.ts -->

```ts
/** "fr" for "fr-FR", "fr_CI" or "FR"; null for a tag that is empty or does not start with letters. */
```

Remplacer par :

```ts
/** « fr » pour « fr-FR », « fr_CI » ou « FR » ; null pour une étiquette vide ou qui ne commence pas par des lettres. */
```

<!-- texte: src/domain/rules/language-rules.ts -->

```ts
/** The language of the phone among those the app has, from the tags of its preferred languages. */
```

Remplacer par :

```ts
/** La langue du téléphone parmi celles de l'appli, d'après les étiquettes de ses langues préférées. */
```

<!-- texte: src/domain/rules/language-rules.ts -->

```ts
/** The language to show: the one picked, or, on "auto", the one of the phone. */
```

Remplacer par :

```ts
/** La langue à afficher : celle choisie, ou, sur « auto », celle du téléphone. */
```

#### `ambient-motion.ts`

<!-- texte: src/domain/rules/ambient-motion.ts -->

```ts
/**
 * Pure motion rules for the ambient background halos.
 * Source of truth for the keyframes: docs/ambient/junix-pulse-ambient-reference.html
 */
```

Remplacer par :

```ts
/**
 * Les règles pures du mouvement des halos du fond d'ambiance.
 * Référence des étapes : docs/ambient/junix-pulse-ambient-reference.html
 */
```

<!-- texte: src/domain/rules/ambient-motion.ts -->

```ts
  /** Horizontal offset, in % of the halo size. */
  readonly x: number;
  /** Vertical offset, in % of the halo size. */
```

Remplacer par :

```ts
  /** Décalage horizontal, en % de la taille du halo. */
  readonly x: number;
  /** Décalage vertical, en % de la taille du halo. */
```

<!-- texte: src/domain/rules/ambient-motion.ts -->

```ts
  /** Position in the cycle, from 0 to 1. */
```

Remplacer par :

```ts
  /** La place dans le cycle, de 0 à 1. */
```

<!-- texte: src/domain/rules/ambient-motion.ts -->

```ts
  /** Ordered keyframes: the first has `at: 0`, the last `at: 1`, and both share the same pose. */
```

Remplacer par :

```ts
  /** Les étapes dans l'ordre : la première à l'instant 0, la dernière à 1, toutes deux à la même pose. */
```

<!-- texte: src/domain/rules/ambient-motion.ts -->

```ts
  /** Head start in the cycle, so that the halos never repeat in sync. */
```

Remplacer par :

```ts
  /** L'avance dans le cycle, pour que les halos ne bougent jamais ensemble. */
```

<!-- texte: src/domain/rules/ambient-motion.ts -->

```ts
/** Returns the pose of a halo after `elapsedMs`, with a sine easing on each segment. */
```

Remplacer par :

```ts
/** La pose d'un halo après ce temps écoulé, adoucie en sinus sur chaque segment. */
```

#### `item-edit-rules.ts`

<!-- texte: src/domain/rules/item-edit-rules.ts -->

```ts
/**
 * Pure rules for changing an item with the form that created it (sheet 022): what the form shows
 * of what is saved, and what saving changes. Nothing here reads the database or the screen.
 */
```

Remplacer par :

```ts
/**
 * Les règles pures pour modifier un élément avec le formulaire qui l'a créé (fiche 022) : ce que
 * le formulaire montre de ce qui est rangé, et ce que l'enregistrement change. Rien ici ne lit la
 * base ni l'écran.
 */
```

<!-- texte: src/domain/rules/item-edit-rules.ts -->

```ts
/** The repeats the form offers: every day, every week, every month. */
```

Remplacer par :

```ts
/** Les répétitions que propose le formulaire : chaque jour, chaque semaine, chaque mois. */
```

<!-- texte: src/domain/rules/item-edit-rules.ts -->

```ts
/**
 * A task given a day leaves the Inbox, a task whose day is taken off goes back to it; any other
 * status (in progress, done, postponed) stays what it was.
 */
```

Remplacer par :

```ts
/**
 * Une tâche qui reçoit un jour quitte la boîte de réception, une tâche dont on retire le jour y
 * revient ; tout autre statut (en cours, faite, reportée) reste ce qu'il était.
 */
```

<!-- texte: src/domain/rules/item-edit-rules.ts -->

```ts
/**
 * The repeat of a saved rule as the form can show it, or null when the form cannot (every 3 days,
 * several days of the week, "the last Friday"...). Such a rule is kept as it is unless the person
 * changes the repeat.
 */
```

Remplacer par :

```ts
/**
 * La répétition d'une règle rangée telle que le formulaire peut la montrer, ou null quand il ne
 * peut pas (tous les 3 jours, plusieurs jours de la semaine, « le dernier vendredi »…). Une telle
 * règle est gardée telle quelle, sauf si la personne change la répétition.
 */
```

<!-- texte: src/domain/rules/item-edit-rules.ts -->

```ts
/**
 * True when a reminder may not be saved at this time: the time is past and the person moved it
 * there. A reminder already late keeps its time when only its title or its notes change.
 */
```

Remplacer par :

```ts
/**
 * Vrai quand un rappel ne peut pas être enregistré à cette heure : l'heure est passée et la
 * personne l'y a déplacé. Un rappel déjà en retard garde son heure quand seuls son titre ou ses
 * notes changent.
 */
```

<!-- texte: src/domain/rules/item-edit-rules.ts -->

```ts
/** The day (YYYY-MM-DD) and the time of a saved alert, as the form keeps them. */
```

Remplacer par :

```ts
/** Le jour (AAAA-MM-JJ) et l'heure d'une alerte rangée, comme le formulaire les garde. */
```

#### `deadline-rules.ts`

<!-- texte: src/domain/rules/deadline-rules.ts -->

```ts
/**
 * The deadline of a task: the day it must be done by, apart from the day it is planned for
 * ("I do it on Tuesday", "it is due on Friday"). Pure: the screens give the date and the time.
 *
 * The badge never turns aggressive red: orange the day before, on the day and once late, so a
 * slipped deadline reads as "let's catch up", not as a failure.
 */
```

Remplacer par :

```ts
/**
 * L'échéance d'une tâche : le jour où elle doit être faite au plus tard, à part du jour où elle
 * est prévue (« je la fais mardi », « elle est à rendre vendredi »). Pure : les écrans donnent la
 * date et l'heure.
 *
 * Le badge ne vire jamais au rouge agressif : orange la veille, le jour même et une fois en
 * retard, pour qu'une échéance dépassée se lise « on rattrape », pas comme un échec.
 */
```

<!-- texte: src/domain/rules/deadline-rules.ts -->

```ts
/** Pulse speaks about a deadline from this many days before it. */
```

Remplacer par :

```ts
/** Pulse parle d'une échéance à partir de ce nombre de jours avant elle. */
```

<!-- texte: src/domain/rules/deadline-rules.ts -->

```ts
  /** Days until the deadline: 0 today, 1 tomorrow, negative once passed. */
```

Remplacer par :

```ts
  /** Les jours jusqu'à l'échéance : 0 aujourd'hui, 1 demain, négatif une fois passée. */
```

<!-- texte: src/domain/rules/deadline-rules.ts -->

```ts
/** Tasks with a deadline first, the nearest first; the others keep their order after them. */
```

Remplacer par :

```ts
/** Les tâches avec une échéance d'abord, la plus proche en tête ; les autres gardent leur ordre après. */
```

<!-- texte: src/domain/rules/deadline-rules.ts -->

```ts
/** Whether Pulse mentions this deadline today: open, and due within the warning days. */
```

Remplacer par :

```ts
/** Si Pulse parle de cette échéance aujourd'hui : tâche ouverte, et échéance dans les jours d'avertissement. */
```

#### `planning-settings-rules.ts`

<!-- texte: src/domain/rules/planning-settings-rules.ts -->

```ts
/**
 * The Planning settings (study 001, 12.8; sheets 028 and 029), kept as one short text in the
 * settings row and read strictly: a value missing, old or damaged falls back to the default.
 *  - the step of a move: chosen in the Paramètres;
 *  - the view it opens on: the one used last, kept by the Planning itself;
 *  - the first day of the week: no longer read here; it follows the language (weekStartOf).
 */
```

Remplacer par :

```ts
/**
 * Les réglages du Planning (étude 001, 12.8 ; fiches 028 et 029), gardés en un court texte JSON
 * dans la ligne des réglages et lus strictement : une valeur absente, ancienne ou abîmée revient
 * à celle par défaut. Leurs noms (openView, weekStart, dragStep) restent : ils sont rangés.
 *  - le pas d'un déplacement : choisi dans les Paramètres ;
 *  - la vue d'ouverture : la dernière utilisée, gardée par le Planning lui-même ;
 *  - le premier jour de la semaine : plus lu ici ; il suit la langue (debutSemaineDe).
 */
```

<!-- texte: src/domain/rules/planning-settings-rules.ts -->

```ts
/** The steps a card can move by, in minutes. */
```

Remplacer par :

```ts
/** Les pas dont une carte peut se déplacer, en minutes. */
```

<!-- texte: src/domain/rules/planning-settings-rules.ts -->

```ts
/** What the Planning did before these settings existed: the list, Monday, a quarter of an hour. */
```

Remplacer par :

```ts
/** Ce que faisait le Planning avant ces réglages : la liste, le lundi, un quart d'heure. */
```

<!-- texte: src/domain/rules/planning-settings-rules.ts -->

```ts
/** The settings read from their text; each value checked on its own. */
```

Remplacer par :

```ts
/** Les réglages lus depuis leur texte ; chaque valeur vérifiée à part. */
```

<!-- texte: src/domain/rules/planning-settings-rules.ts -->

```ts
/** The settings as the text kept in the settings row. */
```

Remplacer par :

```ts
/** Les réglages en texte, tel que rangé dans la ligne des réglages. */
```

<!-- texte: src/domain/rules/planning-settings-rules.ts -->

```ts
/**
 * The first day of the week from the language of the app (sheet 029): the language says it
 * (date-fns: 1 in French, 0 in American English); anything else is taken as Monday.
 */
```

Remplacer par :

```ts
/**
 * Le premier jour de la semaine selon la langue de l'appli (fiche 029) : la langue le dit
 * (date-fns : 1 en français, 0 en anglais américain) ; tout le reste est pris pour lundi.
 */
```

#### `device-calendar-rules.ts`

<!-- texte: src/domain/rules/device-calendar-rules.ts -->

```ts
/**
 * Events of the phone calendars (Google Agenda, Samsung Agenda...), shown read-only next to the
 * reminders. Pure: the service gives what the system returned, already read.
 */
```

Remplacer par :

```ts
/**
 * Les évènements des agendas du téléphone (Google Agenda, Samsung Agenda…), montrés en lecture
 * seule à côté des rappels. Pure : le service donne ce que le système a rendu, déjà lu.
 * Les noms des champs (title, startDate, allDay…) sont ceux de l'agenda du téléphone : ils restent.
 */
```

<!-- texte: src/domain/rules/device-calendar-rules.ts -->

```ts
/** Valid events, each occurrence once, sorted by start (all-day ones first on their day). */
```

Remplacer par :

```ts
/** Les évènements valides, chaque occurrence une fois, triés par début (ceux de la journée entière d'abord). */
```

<!-- texte: src/domain/rules/device-calendar-rules.ts -->

```ts
    // A repeating event comes back once per occurrence, with the same id
```

Remplacer par :

```ts
    // Un évènement répété revient une fois par occurrence, avec le même id
```

<!-- texte: src/domain/rules/device-calendar-rules.ts -->

```ts
/** The events that touch this day, from midnight to midnight. */
```

Remplacer par :

```ts
/** Les évènements qui touchent ce jour, de minuit à minuit. */
```

#### `gesture-tip-rules.ts`

<!-- texte: src/domain/rules/gesture-tip-rules.ts -->

```ts
/**
 * The gesture tips (study 001, 3-A and 12.3; sheet 024): each one is given once, when it is
 * useful (a list with at least two cards for the swipe), and never on a day another tip was
 * already given. Pure: what was seen and the last day are read by the caller.
 * The tips of the Planning (long press to move) and of the invitations come with their own
 * chantiers (n° 8 and n° 7): a line here and a sentence of Pulse each.
 */
```

Remplacer par :

```ts
/**
 * Les astuces de gestes (étude 001, 3-A et 12.3 ; fiche 024) : chacune est donnée une fois, quand
 * elle est utile (une liste d'au moins deux cartes pour le balayage), et jamais un jour où une
 * autre astuce a déjà été donnée. Pure : ce qui a été vu et le dernier jour sont lus par l'appelant.
 * Les astuces du Planning (appui long pour déplacer) et des invitations viennent avec leurs
 * chantiers (n° 8 et n° 7) : une ligne ici et une phrase de Pulse chacune.
 * Les clés (swipe, planDrag…) sont les ids rangés des astuces vues : elles restent.
 */
```

<!-- texte: src/domain/rules/gesture-tip-rules.ts -->

```ts
  /** The tip waits until there are at least this many cards. */
```

Remplacer par :

```ts
  /** L'astuce attend qu'il y ait au moins ce nombre de cartes. */
```

<!-- texte: src/domain/rules/gesture-tip-rules.ts -->

```ts
  // The Planning (sheet 026): as soon as one card can move
```

Remplacer par :

```ts
  // Le Planning (fiche 026) : dès qu'une carte peut bouger
```

<!-- texte: src/domain/rules/gesture-tip-rules.ts -->

```ts
  // The Month view the first time it shows something to move, and the invitation the first time an
  // item has someone in it (study 12.3; sheet 028)
```

Remplacer par :

```ts
  // La vue Mois la première fois qu'elle montre quelque chose à déplacer, et l'invitation la
  // première fois qu'un élément a quelqu'un dedans (étude 12.3 ; fiche 028)
```

<!-- texte: src/domain/rules/gesture-tip-rules.ts -->

```ts
/** Where the day of the last tip is kept, with the tips seen ("Oublier les astuces vues" clears it too). */
```

Remplacer par :

```ts
/** Où est gardé le jour de la dernière astuce, avec les astuces vues (« Oublier les astuces vues » l'efface aussi). */
```

<!-- texte: src/domain/rules/gesture-tip-rules.ts -->

```ts
/** The day of the phone's clock, as YYYY-MM-DD. */
```

Remplacer par :

```ts
/** Le jour de l'horloge du téléphone, en AAAA-MM-JJ. */
```

<!-- texte: src/domain/rules/gesture-tip-rules.ts -->

```ts
/** The card opens a moment after the list shows, stays open long enough to read, then closes. */
```

Remplacer par :

```ts
/** La carte s'ouvre un instant après l'affichage de la liste, reste ouverte le temps de lire, puis se ferme. */
```

#### `daily-recap-rules.ts`

<!-- texte: src/domain/rules/daily-recap-rules.ts -->

```ts
/**
 * Which daily recap notifications the user should receive, and their wording.
 * They follow the same switches as the recap bubble on the home screen, so that opening the
 * notification leads to something. The text stays generic: it is written long before it fires,
 * when the day's tasks are not known yet.
 */
```

Remplacer par :

```ts
/**
 * Quelles notifications de bilan du jour l'utilisateur reçoit, et leurs mots.
 * Elles suivent les mêmes interrupteurs que la bulle du bilan sur l'accueil, pour qu'ouvrir la
 * notification mène à quelque chose. Le texte reste général : il est écrit bien avant de sonner,
 * quand les tâches du jour ne sont pas encore connues.
 */
```

<!-- texte: src/domain/rules/daily-recap-rules.ts -->

```ts
  // Tu and vous only exist in French: the English texts are the same for both
```

Remplacer par :

```ts
  // Tu et vous n'existent qu'en français : les textes anglais sont les mêmes pour les deux
```

#### `dictation-rules.ts`

<!-- texte: src/domain/rules/dictation-rules.ts -->

```ts
/**
 * Dictation precision (sheet 048). The phone's own recogniser stays the engine (the voice never
 * leaves the phone), but it is used better:
 * - it listens without stopping at the first pause, and the heard pieces are put end to end;
 * - it is told the words Junix expects (days, hours, "remind me", the people's names), so it
 *   chooses them over a word that sounds alike.
 * Pure: tested alone.
 */
```

Remplacer par :

```ts
/**
 * La précision de la dictée (fiche 048). La reconnaissance du téléphone reste le moteur (la voix
 * ne quitte jamais le téléphone), mais elle est mieux utilisée :
 * - elle écoute sans s'arrêter à la première pause, et les morceaux entendus sont mis bout à bout ;
 * - on lui dit les mots qu'attend Junix (jours, heures, « rappelle-moi », les noms des proches),
 *   pour qu'elle les préfère à un mot qui sonne pareil.
 * Pure : testée seule. Les clés fr et en sont les codes des langues : elles restent.
 */
```

<!-- texte: src/domain/rules/dictation-rules.ts -->

```ts
/** With no new word for this long, the listening ends by itself (the microphone never stays on). */
```

Remplacer par :

```ts
/** Sans nouveau mot pendant ce temps, l'écoute s'arrête d'elle-même (le micro ne reste jamais ouvert). */
```

<!-- texte: src/domain/rules/dictation-rules.ts -->

```ts
/** Android takes a short list of hints; past this, the extra ones are dropped. */
```

Remplacer par :

```ts
/** Android prend une courte liste d'indices ; au-delà, les autres sont laissés. */
```

<!-- texte: src/domain/rules/dictation-rules.ts -->

```ts
/** The words of the quick capture and the forms, which the recogniser should prefer. */
```

Remplacer par :

```ts
/** Les mots de la saisie rapide et des formulaires, que la reconnaissance doit préférer. */
```

<!-- texte: src/domain/rules/dictation-rules.ts -->

```ts
/**
 * The hints given to the recogniser: the people's names first (they are the words it can least
 * guess), then the app's words; no empty or repeated entry, at most MAX_DICTATION_HINTS.
 */
```

Remplacer par :

```ts
/**
 * Les indices donnés à la reconnaissance : les noms des proches d'abord (les mots qu'elle devine
 * le moins), puis ceux de l'appli ; ni entrée vide ni répétée, au plus MAX_INDICES_DICTEE.
 */
```

<!-- texte: src/domain/rules/dictation-rules.ts -->

```ts
/**
 * What was heard since the microphone opened: the finished pieces end to end, then the piece
 * still being heard. Spaces are tidied, so nothing is glued or doubled.
 */
```

Remplacer par :

```ts
/**
 * Ce qui a été entendu depuis l'ouverture du micro : les morceaux finis bout à bout, puis celui
 * encore en cours. Les espaces sont rangés : rien n'est collé ni doublé.
 */
```

#### `auto-backup-rules.ts`

<!-- texte: src/domain/rules/auto-backup-rules.ts -->

```ts
/**
 * When the automatic backup runs, and which of its files are kept.
 */
```

Remplacer par :

```ts
/**
 * Quand la sauvegarde automatique se fait, et lesquels de ses fichiers sont gardés.
 * Les noms de fichiers, de tâche et de notification (« junix-pulse-auto-… ») sont des valeurs
 * connues d'Android et des sauvegardes déjà faites : ils restent.
 */
```

<!-- texte: src/domain/rules/auto-backup-rules.ts -->

```ts
/** Background task of the backup on Android, and how often the system may run it at most. */
```

Remplacer par :

```ts
/** La tâche de fond de la sauvegarde sur Android, et à quelle fréquence au plus le système la lance. */
```

<!-- texte: src/domain/rules/auto-backup-rules.ts -->

```ts
/**
 * Whether a failure deserves a notification: the first one after a success (or ever), not the
 * next ones, so a missing folder does not send one twice a day.
 */
```

Remplacer par :

```ts
/**
 * Si un échec mérite une notification : le premier après un succès (ou le tout premier), pas les
 * suivants, pour qu'un dossier absent n'en envoie pas deux par jour.
 */
```

<!-- texte: src/domain/rules/auto-backup-rules.ts -->

```ts
/** Due once a week, or right away when it never succeeded. A clock set back counts as due. */
```

Remplacer par :

```ts
/** Due une fois par semaine, ou tout de suite si elle n'a jamais réussi. Une horloge reculée compte comme due. */
```

<!-- texte: src/domain/rules/auto-backup-rules.ts -->

```ts
/** Name of a new file: the date sorts the files from the oldest to the newest. */
```

Remplacer par :

```ts
/** Le nom d'un nouveau fichier : la date trie les fichiers du plus ancien au plus récent. */
```

<!-- texte: src/domain/rules/auto-backup-rules.ts -->

```ts
/** Files to delete so that only the most recent ones stay. */
```

Remplacer par :

```ts
/** Les fichiers à supprimer pour que seuls les plus récents restent. */
```

<!-- texte: src/domain/rules/auto-backup-rules.ts -->

```ts
/** When the next automatic backup is expected: a week after the last one, unknown before the first. */
```

Remplacer par :

```ts
/** Quand la prochaine sauvegarde automatique est attendue : une semaine après la dernière, inconnue avant la première. */
```

<!-- texte: src/domain/rules/auto-backup-rules.ts -->

```ts
/**
 * A readable name for the folder chosen through the system: "Documents/Junix" for a folder of
 * the phone, "Google Drive" for Drive, whose links hide the folder name; null when unknown.
 */
```

Remplacer par :

```ts
/**
 * Un nom lisible pour le dossier choisi par le système : « Documents/Junix » pour un dossier du
 * téléphone, « Google Drive » pour Drive, dont les liens cachent le nom du dossier ; null sinon.
 */
```

<!-- texte: src/domain/rules/auto-backup-rules.ts -->

```ts
    // An odd link stays as it is
```

Remplacer par :

```ts
    // Un lien bizarre reste tel quel
```

#### `duration-rules.ts`

<!-- texte: src/domain/rules/duration-rules.ts -->

```ts
/**
 * "Temps pour le faire" (study 001, 16.8 C; sheet 033): four shortcuts and "Autre", any time up to
 * 12 hours (longer: subtasks). Pure: the form, the cards, the Planning and Focus read it.
 */

/** The shortcuts of the form, in minutes. */
```

Remplacer par :

```ts
/**
 * « Temps pour le faire » (étude 001, 16.8 C ; fiche 033) : quatre raccourcis et « Autre », toute
 * durée jusqu'à 12 heures (plus long : des sous-tâches). Pure : le formulaire, les cartes, le
 * Planning et Focus la lisent. Les valeurs 'hours' et 'minutes' (la partie qu'on change) restent.
 */

/** Les raccourcis du formulaire, en minutes. */
```

<!-- texte: src/domain/rules/duration-rules.ts -->

```ts
/** The longest time to do one thing: beyond it, cut it into subtasks. */
```

Remplacer par :

```ts
/** Le plus long temps pour faire une chose : au-delà, la couper en sous-tâches. */
```

<!-- texte: src/domain/rules/duration-rules.ts -->

```ts
/** The minutes "Autre" offers, with the hours. */
```

Remplacer par :

```ts
/** Les minutes que propose « Autre », avec les heures. */
```

<!-- texte: src/domain/rules/duration-rules.ts -->

```ts
/** A time kept between 1 minute and 12 hours, in whole minutes; anything else is no time. */
```

Remplacer par :

```ts
/** Une durée gardée entre 1 minute et 12 heures, en minutes entières ; tout le reste, c'est pas de durée. */
```

<!-- texte: src/domain/rules/duration-rules.ts -->

```ts
/** Its hours and minutes, for "Autre" and for the labels. */
```

Remplacer par :

```ts
/** Ses heures et ses minutes, pour « Autre » et pour les libellés. */
```

<!-- texte: src/domain/rules/duration-rules.ts -->

```ts
/** One more or one less step of "Autre": hours from 0 to 12, minutes by 15, never past 12 h. */
```

Remplacer par :

```ts
/** Un pas de plus ou de moins dans « Autre » : heures de 0 à 12, minutes par 15, jamais au-delà de 12 h. */
```

<!-- texte: src/domain/rules/duration-rules.ts -->

```ts
/** Whether a time is one of the shortcuts: otherwise the form shows it on "Autre". */
```

Remplacer par :

```ts
/** Si une durée est un des raccourcis : sinon le formulaire la montre sur « Autre ». */
```

<!-- texte: src/domain/rules/duration-rules.ts -->

```ts
/**
 * Focus in sessions (study 16.8 D): a long task is done in sessions of 50 minutes; the last one
 * takes what is left. A task of 5 h is 6 sessions; one of 40 min is one session of 40.
 */
```

Remplacer par :

```ts
/**
 * Focus en séances (étude 16.8 D) : une longue tâche se fait en séances de 50 minutes ; la
 * dernière prend ce qui reste. Une tâche de 5 h, c'est 6 séances ; une de 40 min, une séance de 40.
 */
```

<!-- texte: src/domain/rules/duration-rules.ts -->

```ts
  /** The length of the next session. */
  sessionMinutes: number;
  /** Its number, from 1. */
  session: number;
  /** How many there are in all. */
  sessions: number;
  /** What is left to do, in minutes. */
```

Remplacer par :

```ts
  /** La durée de la prochaine séance. */
  sessionMinutes: number;
  /** Son numéro, à partir de 1. */
  session: number;
  /** Combien il y en a en tout. */
  sessions: number;
  /** Ce qui reste à faire, en minutes. */
```

#### `goal-rules.ts`

<!-- texte: src/domain/rules/goal-rules.ts -->

```ts
/**
 * Détermine si un objectif est échu (deadline dépassée, pas terminé).
 */
/** The times a habit asks for in a week: 7 every day, or the number chosen (sheet 018). */
```

Remplacer par :

```ts
/** Le nombre de fois qu'une habitude demande par semaine : 7 chaque jour, ou le nombre choisi (fiche 018). */
```

<!-- texte: src/domain/rules/goal-rules.ts -->

```ts
/** The times a habit was done this week, Monday included. */
```

Remplacer par :

```ts
/** Le nombre de fois qu'une habitude a été faite cette semaine, lundi compris. */
```

<!-- texte: src/domain/rules/goal-rules.ts -->

```ts
/**
 * The progress of a goal with its tasks and its habits (sheet 018): each task done counts 1, each
 * habit counts the share of its week it reached (at most 1). Null when nothing is linked.
 */
```

Remplacer par :

```ts
/**
 * La progression d'un objectif avec ses tâches et ses habitudes (fiche 018) : chaque tâche faite
 * compte 1, chaque habitude la part de sa semaine atteinte (au plus 1). Null quand rien n'est lié.
 */
```

<!-- texte: src/domain/rules/goal-rules.ts -->

```ts
export function isGoalOverdue(goal: Objectif, now: Date = new Date()): boolean {
```

Remplacer par :

```ts
/** Si un objectif est échu : échéance dépassée, pas terminé. */
export function isGoalOverdue(goal: Objectif, now: Date = new Date()): boolean {
```

<!-- texte: src/domain/rules/goal-rules.ts -->

```ts
 * Détermine les jours restants avant la deadline.
```

Remplacer par :

```ts
 * Détermine les jours restants avant l'échéance.
```

#### `secret-tips-rules.ts`

<!-- texte: src/domain/rules/secret-tips-rules.ts -->

```ts
/**
 * The secrets of Pulse (study 001, 16.13; sheet 046): what the onboarding does not show, found
 * while using the app. After a few days, Pulse tells one of them now and then on the home screen,
 * in this order, each once: « Tu savais ? … ».
 *
 * Pure: what was seen, the days of the last tip and of the last secret are read by the caller.
 */
```

Remplacer par :

```ts
/**
 * Les secrets de Pulse (étude 001, 16.13 ; fiche 046) : ce que l'accueil ne montre pas, à
 * découvrir en utilisant l'appli. Après quelques jours, Pulse en dit un de temps en temps sur
 * l'accueil, dans cet ordre, chacun une fois : « Tu savais ? … ».
 *
 * Pure : ce qui a été vu, les jours de la dernière astuce et du dernier secret sont lus par
 * l'appelant. Les ids (« secret:focus »…) sont rangés avec les astuces vues : ils restent.
 */
```

<!-- texte: src/domain/rules/secret-tips-rules.ts -->

```ts
  /** Remembered as a tip: "Oublier les astuces vues" gives the secrets back too. */
```

Remplacer par :

```ts
  /** Gardé comme une astuce : « Oublier les astuces vues » rend aussi les secrets. */
```

<!-- texte: src/domain/rules/secret-tips-rules.ts -->

```ts
/** In the order they are told: the most useful first. */
```

Remplacer par :

```ts
/** Dans l'ordre où ils sont dits : les plus utiles d'abord. */
```

<!-- texte: src/domain/rules/secret-tips-rules.ts -->

```ts
/** The first secret waits this many days of use. */
```

Remplacer par :

```ts
/** Le premier secret attend ce nombre de jours d'utilisation. */
```

<!-- texte: src/domain/rules/secret-tips-rules.ts -->

```ts
/** Then one every this many days at most. */
```

Remplacer par :

```ts
/** Puis un au plus tous les ce nombre de jours. */
```

<!-- texte: src/domain/rules/secret-tips-rules.ts -->

```ts
/** Where the day of the last secret is kept. */
```

Remplacer par :

```ts
/** Où est gardé le jour du dernier secret. */
```

<!-- texte: src/domain/rules/secret-tips-rules.ts -->

```ts
/** Whole days from one YYYY-MM-DD to another (negative if before). */
```

Remplacer par :

```ts
/** Les jours entiers d'un AAAA-MM-JJ à un autre (négatif si avant). */
```

<!-- texte: src/domain/rules/secret-tips-rules.ts -->

```ts
/**
 * The secret to tell now, or null: not in the first days, never on a day another tip was given,
 * at most one every few days, and the first one not told yet.
 */
```

Remplacer par :

```ts
/**
 * Le secret à dire maintenant, ou null : pas les premiers jours, jamais un jour où une autre
 * astuce a été donnée, au plus un tous les quelques jours, et le premier pas encore dit.
 */
```

<!-- texte: src/domain/rules/secret-tips-rules.ts -->

```ts
  /** When the app was first opened (the settings' creation). */
```

Remplacer par :

```ts
  /** Quand l'appli a été ouverte la première fois (la création des réglages). */
```

#### `tag-rules.ts`

<!-- texte: src/domain/rules/tag-rules.ts -->

```ts
/**
 * Coloured tags, shared by tasks, reminders and events: one idea for everyone ("Maths",
 * "Projet X", "Maison", "Léa"). Pure rules: the name, the colour proposed for a new tag, what a
 * card shows and how the tasks are filtered.
 */
```

Remplacer par :

```ts
/**
 * Les étiquettes de couleur, communes aux tâches, rappels et moments : une idée pour tout
 * (« Maths », « Projet X », « Maison », « Léa »). Règles pures : le nom, la couleur proposée pour
 * une nouvelle étiquette, ce qu'une carte montre et comment les tâches sont filtrées.
 * Les noms des couleurs ('violet', 'blue'…) sont rangés dans la base : ils restent.
 */
```

<!-- texte: src/domain/rules/tag-rules.ts -->

```ts
/** The eight colours a tag can take, readable in the dark and in the light theme. */
```

Remplacer par :

```ts
/** Les huit couleurs qu'une étiquette peut prendre, lisibles en sombre et en clair. */
```

<!-- texte: src/domain/rules/tag-rules.ts -->

```ts
/** Long enough for "Anniversaire Léa", short enough to stay on one line of a card. */
```

Remplacer par :

```ts
/** Assez long pour « Anniversaire Léa », assez court pour tenir sur une ligne de carte. */
```

<!-- texte: src/domain/rules/tag-rules.ts -->

```ts
/** A card shows its first tag only, then "+2" for the others. */
```

Remplacer par :

```ts
/** Une carte montre seulement sa première étiquette, puis « +2 » pour les autres. */
```

<!-- texte: src/domain/rules/tag-rules.ts -->

```ts
/** The name as kept: spaces trimmed and collapsed, cut at the maximum length. */
```

Remplacer par :

```ts
/** Le nom tel que gardé : espaces retirés aux bouts et réduits, coupé à la longueur maximale. */
```

<!-- texte: src/domain/rules/tag-rules.ts -->

```ts
/** Whether another tag already has this name, without caring about case or accents. */
```

Remplacer par :

```ts
/** Si une autre étiquette a déjà ce nom, sans tenir compte de la casse ni des accents. */
```

<!-- texte: src/domain/rules/tag-rules.ts -->

```ts
/** The colour proposed for a new tag: the least used one, in the order of the palette. */
```

Remplacer par :

```ts
/** La couleur proposée pour une nouvelle étiquette : la moins utilisée, dans l'ordre de la palette. */
```

<!-- texte: src/domain/rules/tag-rules.ts -->

```ts
/** Tags in the order of their name, without caring about case or accents. */
```

Remplacer par :

```ts
/** Les étiquettes dans l'ordre de leur nom, sans tenir compte de la casse ni des accents. */
```

<!-- texte: src/domain/rules/tag-rules.ts -->

```ts
/** The tags of an item, in the order they were chosen, from their ids. */
```

Remplacer par :

```ts
/** Les étiquettes d'un élément, dans l'ordre où elles ont été choisies, depuis leurs ids. */
```

<!-- texte: src/domain/rules/tag-rules.ts -->

```ts
/** What a card shows: its first tags, and how many more it has. */
```

Remplacer par :

```ts
/** Ce qu'une carte montre : ses premières étiquettes, et combien elle en a de plus. */
```

<!-- texte: src/domain/rules/tag-rules.ts -->

```ts
/** The items carrying a tag; every item when no tag is chosen. */
```

Remplacer par :

```ts
/** Les éléments qui portent une étiquette ; tous quand aucune n'est choisie. */
```

#### `widget-rules.ts`

<!-- texte: src/domain/rules/widget-rules.ts -->

```ts
/**
 * What the home screen widget shows: the next reminder still to come, the progress of today's
 * tasks, and the mood of Pulse. Pure: the widget task and the tests give the data and the time.
 */
```

Remplacer par :

```ts
/**
 * Ce que montre le widget de l'écran d'accueil du téléphone : le prochain rappel à venir,
 * l'avancement des tâches du jour, et l'humeur de Pulse. Pure : la tâche du widget et les tests
 * donnent les données et l'heure. 'Today' est le nom du widget connu d'Android : il reste.
 */
```

<!-- texte: src/domain/rules/widget-rules.ts -->

```ts
  /** Reminders of today not done yet, past or to come. */
```

Remplacer par :

```ts
  /** Les rappels du jour pas encore faits, passés ou à venir. */
```

<!-- texte: src/domain/rules/widget-rules.ts -->

```ts
/** Pulse in the widget: asleep at night, happy once the day is done, worried when overloaded. */
```

Remplacer par :

```ts
/** Pulse dans le widget : endormi la nuit, content une fois la journée faite, soucieux quand elle déborde. */
```

<!-- texte: src/domain/rules/widget-rules.ts -->

```ts
/** Share of today's tasks done, 0 to 1. */
```

Remplacer par :

```ts
/** La part des tâches du jour faites, de 0 à 1. */
```

#### Les tests qui comparent à des objets écrits à la main

Ces lignes comparent les résultats à des objets écrits à la main, que le compilateur ne relie pas aux types : on les écrit directement avec leurs noms finaux (les noms des fonctions, eux, suivent à l'étape 2). Ce qui part dans une notification (`data: { type, kind }`, `title`, `body`, `hour`) garde ses noms : ce sont ceux d'expo-notifications.

<!-- texte: src/domain/rules/__tests__/duration-rules.test.ts -->

```ts
    expect(durationParts(300)).toEqual({ hours: 5, minutes: 0 });
    expect(durationParts(95)).toEqual({ hours: 1, minutes: 35 });
```

Remplacer par :

```ts
    expect(durationParts(300)).toEqual({ heures: 5, minutes: 0 });
    expect(durationParts(95)).toEqual({ heures: 1, minutes: 35 });
```

<!-- texte: src/domain/rules/__tests__/duration-rules.test.ts -->

```ts
    expect(focusPlan(300)).toEqual({ sessionMinutes: 50, session: 1, sessions: 6, leftMinutes: 300 });
    expect(focusPlan(300, 100)).toEqual({ sessionMinutes: 50, session: 3, sessions: 6, leftMinutes: 200 });
```

Remplacer par :

```ts
    expect(focusPlan(300)).toEqual({ minutesSeance: 50, seance: 1, seances: 6, minutesRestantes: 300 });
    expect(focusPlan(300, 100)).toEqual({ minutesSeance: 50, seance: 3, seances: 6, minutesRestantes: 200 });
```

<!-- texte: src/domain/rules/__tests__/duration-rules.test.ts -->

```ts
    expect(focusPlan(300, 280)).toEqual({ sessionMinutes: 20, session: 6, sessions: 6, leftMinutes: 20 });
    expect(focusPlan(40)).toEqual({ sessionMinutes: 40, session: 1, sessions: 1, leftMinutes: 40 });
```

Remplacer par :

```ts
    expect(focusPlan(300, 280)).toEqual({ minutesSeance: 20, seance: 6, seances: 6, minutesRestantes: 20 });
    expect(focusPlan(40)).toEqual({ minutesSeance: 40, seance: 1, seances: 1, minutesRestantes: 40 });
```

<!-- texte: src/domain/rules/__tests__/duration-rules.test.ts -->

```ts
    expect(focusPlan(60, 90)).toEqual({ sessionMinutes: 50, session: 2, sessions: 2, leftMinutes: 0 });
```

Remplacer par :

```ts
    expect(focusPlan(60, 90)).toEqual({ minutesSeance: 50, seance: 2, seances: 2, minutesRestantes: 0 });
```

<!-- texte: src/__tests__/daily-recap-service.test.ts -->

```ts
      expect.objectContaining({ kind: 'MORNING_SUMMARY', hour: 8 })
```

Remplacer par :

```ts
      expect.objectContaining({ sorte: 'MORNING_SUMMARY', heure: 8 })
```

<!-- texte: src/__tests__/daily-recap-service.test.ts -->

```ts
      expect.objectContaining({ kind: 'EVENING_REVIEW', hour: 20 })
```

Remplacer par :

```ts
      expect.objectContaining({ sorte: 'EVENING_REVIEW', heure: 20 })
```

<!-- texte: src/domain/rules/__tests__/item-edit-rules.test.ts -->

```ts
toEqual({ day: '2026-11-25', time: { hour: 18, minute: 30 } });
```

Remplacer par :

```ts
toEqual({ jour: '2026-11-25', heure: { hour: 18, minute: 30 } });
```

<!-- texte: src/__tests__/deadlines-and-confirmation.test.ts -->

```ts
    expect(deadlineInfo('2026-11-10', now)).toEqual({ daysLeft: 3, tone: 'calm' });
    expect(deadlineInfo('2026-11-08', now)).toEqual({ daysLeft: 1, tone: 'soon' });
    expect(deadlineInfo('2026-11-07', now)).toEqual({ daysLeft: 0, tone: 'today' });
    expect(deadlineInfo('2026-11-05', now)).toEqual({ daysLeft: -2, tone: 'late' });
```

Remplacer par :

```ts
    expect(deadlineInfo('2026-11-10', now)).toEqual({ joursRestants: 3, ton: 'calm' });
    expect(deadlineInfo('2026-11-08', now)).toEqual({ joursRestants: 1, ton: 'soon' });
    expect(deadlineInfo('2026-11-07', now)).toEqual({ joursRestants: 0, ton: 'today' });
    expect(deadlineInfo('2026-11-05', now)).toEqual({ joursRestants: -2, ton: 'late' });
```

<!-- texte: src/__tests__/ambient-background.test.tsx -->

```ts
    expect(sampleAmbientPose(violet, 0)).toEqual({ x: 0, y: 0, scale: 1 });
```

Remplacer par :

```ts
    expect(sampleAmbientPose(violet, 0)).toEqual({ x: 0, y: 0, echelle: 1 });
```

<!-- texte: src/__tests__/lot6-improvements.test.ts -->

```ts
    expect(data.nextReminder).toMatchObject({ title: 'Ce soir', time: '19:30', today: true });
    expect(data).toMatchObject({ tasksLeft: 2, tasksDone: 1, tasksTotal: 3, remindersLeftToday: 2 });
```

Remplacer par :

```ts
    expect(data.nextReminder).toMatchObject({ title: 'Ce soir', heure: '19:30', aujourdhui: true });
    expect(data).toMatchObject({ tachesRestantes: 2, tachesFaites: 1, tachesTotal: 3, rappelsRestantsAujourdhui: 2 });
```

<!-- texte: src/__tests__/lot6-improvements.test.ts -->

```ts
    expect(buildTodayWidgetData([], [], now)).toMatchObject({ nextReminder: null, tasksLeft: 0, tasksTotal: 0 });
```

Remplacer par :

```ts
    expect(buildTodayWidgetData([], [], now)).toMatchObject({ prochainRappel: null, tachesRestantes: 0, tachesTotal: 0 });
```

<!-- texte: src/__tests__/lot6-improvements.test.ts -->

```ts
    const day = (tasksLeft: number, tasksTotal: number, remindersLeftToday = 0) => ({
      nextReminder: null,
      tasksLeft,
      tasksDone: tasksTotal - tasksLeft,
      tasksTotal,
      remindersLeftToday,
    });
```

Remplacer par :

```ts
    const day = (tachesRestantes: number, tachesTotal: number, rappelsRestantsAujourdhui = 0) => ({
      prochainRappel: null,
      tachesRestantes,
      tachesFaites: tachesTotal - tachesRestantes,
      tachesTotal,
      rappelsRestantsAujourdhui,
    });
```

### Étape 2 — Les noms

<!-- noms: src/domain/rules/maps-links.ts -->

| ancien | nouveau |
|---|---|
| MAPS | GOOGLE_MAPS |
| mapsSearchUrl | lienRechercheCarte |
| place | lieu |
| mapsDirectionsUrl | lienItineraire |

<!-- noms: src/domain/rules/splash-rules.ts -->

| ancien | nouveau |
|---|---|
| SPLASH_REPLAY_AFTER_MS | LANCEMENT_REJOUE_APRES_MS |
| shouldReplaySplashOnResume | rejouerLancementAuRetour |
| backgroundAt | arrierePlanDepuis |
| now | maintenant |
| elapsed | ecoule |

<!-- noms: src/domain/rules/app-lock-rules.ts -->

| ancien | nouveau |
|---|---|
| APP_LOCK_DELAYS_MINUTES | DELAIS_VERROU_MINUTES |
| AppLockDelayMinutes | DelaiVerrouMinutes |
| isAppLockDelay | estDelaiVerrou |
| value | valeur |
| shouldLockOnResume | verrouillerAuRetour |
| enabled | actif |
| backgroundAt | arrierePlanDepuis |
| now | maintenant |
| delayMinutes | delaiMinutes |
| elapsed | ecoule |

<!-- noms: src/domain/rules/person-picker-rules.ts -->

| ancien | nouveau |
|---|---|
| PickablePerson | PersonneAChoisir |
| foldText | simplifierTexte |
| text | texte |
| pickerPersons | personnesDuChoix |
| persons | personnes |
| query | recherche |
| needle | cherche |
| matching | trouvees |
| person | personne |
| seenA | vueA |
| seenB | vueB |

<!-- noms: src/domain/rules/haptic-rules.ts -->

| ancien | nouveau |
|---|---|
| HapticKind | SorteVibration |
| EVENT_HAPTICS | VIBRATIONS_PAR_EVENEMENT |
| ANDROID_HAPTIC_PATTERNS | MOTIFS_VIBRATION_ANDROID |
| hapticForEvent | vibrationPourEvenement |

<!-- noms: src/domain/rules/language-rules.ts -->

| ancien | nouveau |
|---|---|
| AppLanguage | LangueAppli |
| LanguageSetting | ReglageLangue |
| LANGUAGE_SETTINGS | REGLAGES_LANGUE |
| DEFAULT_LANGUAGE_SETTING | REGLAGE_LANGUE_DEFAUT |
| FALLBACK_LANGUAGE | LANGUE_DE_SECOURS |
| isLanguageSetting | estReglageLangue |
| value | valeur |
| primaryLanguageSubtag | codeLanguePrincipal |
| tag | etiquetteLangue |
| match | trouve |
| languageFromDevice | langueDuTelephone |
| deviceTags | etiquettesTelephone |
| subtag | code |
| resolveLanguage | langueAffichee |
| setting | reglage |

<!-- noms: src/domain/rules/ambient-motion.ts -->

| ancien | nouveau |
|---|---|
| AmbientPose | PoseHalo |
| scale | echelle |
| AmbientKeyframe | EtapeHalo |
| at | instant |
| AmbientMotion | MouvementHalo |
| keyframes | etapes |
| durationMs | dureeMs |
| phaseMs | avanceMs |
| sampleAmbientPose | poseHaloA |
| motion | mouvement |
| elapsedMs | ecouleMs |
| progress | avancement |
| from | depuis |
| to | vers |
| segmentProgress | avancementSegment |
| eased | adouci |

<!-- noms: src/domain/rules/item-edit-rules.ts -->

| ancien | nouveau |
|---|---|
| SimpleRecurrence | RecurrenceSimple |
| taskStatusAfterEdit | statutTacheApresModif |
| simpleRecurrenceOf | recurrenceSimpleDe |
| rule | regle |
| alertTimeRefused | heureAlerteRefusee |
| next | nouvelle |
| now | maintenant |
| splitAlertMoment | separerMomentAlerte |
| at | instant |
| day | jour |
| time | heure |

<!-- noms: src/domain/rules/deadline-rules.ts -->

| ancien | nouveau |
|---|---|
| DEADLINE_WARNING_DAYS | JOURS_AVERTISSEMENT_ECHEANCE |
| DeadlineTone | TonEcheance |
| DeadlineInfo | InfoEcheance |
| daysLeft | joursRestants |
| tone | ton |
| dayOf | jourDe |
| ymd | aaaammjj |
| match | trouve |
| deadlineInfo | infoEcheance |
| now | maintenant |
| due | jourLimite |
| sortByDeadline | trierParEcheance |
| tasks | taches |
| dated | datees |
| task | tache |
| undated | sansDate |
| isDeadlineToAnnounce | echeanceAAnnoncer |
| done | faite |

<!-- noms: src/domain/rules/planning-settings-rules.ts -->

| ancien | nouveau |
|---|---|
| PLANNING_VIEWS | VUES_PLANNING |
| PlanningView | VuePlanning |
| DRAG_STEPS | PAS_DEPLACEMENT |
| DragStep | PasDeplacement |
| PlanningPrefs | PrefsPlanning |
| DEFAULT_PLANNING_PREFS | PREFS_PLANNING_DEFAUT |
| planningPrefsOf | prefsPlanningDe |
| text | texte |
| raw | brut |
| parsed | lu |
| planningPrefsText | textePrefsPlanning |
| weekStartOf | debutSemaineDe |
| fromLanguage | selonLangue |

<!-- noms: src/domain/rules/device-calendar-rules.ts -->

| ancien | nouveau |
|---|---|
| RawDeviceEvent | EvenementTelephoneBrut |
| DeviceEvent | EvenementTelephone |
| toDeviceEvents | versEvenementsTelephone |
| raw | bruts |
| seen | vus |
| events | evenements |
| item | element |
| key | cle |
| deviceEventsForDay | evenementsTelephoneDuJour |
| day | jour |
| start | debutJour |
| end | finJour |
| event | evenement |

<!-- noms: src/domain/rules/gesture-tip-rules.ts -->

| ancien | nouveau |
|---|---|
| GestureTipId | IdAstuceGeste |
| GestureTip | AstuceGeste |
| minCards | cartesMin |
| GESTURE_TIPS | ASTUCES_GESTES |
| LAST_TIP_DAY_ID | ID_DERNIER_JOUR_ASTUCE |
| tipDay | jourAstuce |
| at | instant |
| pad | deuxChiffres |
| value | valeur |
| gestureTipDue | astuceGesteDue |
| tip | astuce |
| cardCount | nombreCartes |
| seen | vue |
| lastTipDay | dernierJourAstuce |
| now | maintenant |
| PEEK_DELAY_MS | APERCU_DELAI_MS |
| PEEK_OPEN_MS | APERCU_OUVERT_MS |

<!-- noms: src/domain/rules/daily-recap-rules.ts -->

| ancien | nouveau |
|---|---|
| DailyRecapKind | SorteBilan |
| DailyRecapNotification | NotificationBilan |
| kind | sorte |
| hour | heure |
| body | corps |
| DailyRecapSettings | ReglagesBilan |
| plannedDailyRecaps | bilansPrevus |
| settings | reglages |
| form | forme |

<!-- noms: src/domain/rules/dictation-rules.ts -->

| ancien | nouveau |
|---|---|
| DICTATION_SILENCE_MS | DICTEE_SILENCE_MS |
| MAX_DICTATION_HINTS | MAX_INDICES_DICTEE |
| APP_WORDS | MOTS_APPLI |
| dictationHints | indicesDictee |
| names | noms |
| seen | vus |
| hints | indices |
| raw | brut |
| word | mot |
| key | cle |
| joinDictation | joindreDictee |
| finished | finis |
| current | enCours |
| piece | morceau |

<!-- noms: src/domain/rules/auto-backup-rules.ts -->

| ancien | nouveau |
|---|---|
| AUTO_BACKUP_INTERVAL_MS | SAUVEGARDE_AUTO_INTERVALLE_MS |
| AUTO_BACKUP_KEPT_FILES | SAUVEGARDE_AUTO_FICHIERS_GARDES |
| AUTO_BACKUP_FILE_PREFIX | SAUVEGARDE_AUTO_PREFIXE |
| AUTO_BACKUP_TASK | SAUVEGARDE_AUTO_TACHE |
| AUTO_BACKUP_TASK_INTERVAL_MINUTES | SAUVEGARDE_AUTO_TACHE_INTERVALLE_MIN |
| AUTO_BACKUP_FAILED_NOTIFICATION_ID | SAUVEGARDE_AUTO_ID_NOTIF_ECHEC |
| shouldWarnAutoBackupFailure | prevenirEchecSauvegarde |
| lastSuccessAt | dernierSucces |
| lastFailedAt | dernierEchec |
| isAutoBackupDue | sauvegardeAutoDue |
| now | maintenant |
| elapsed | ecoule |
| autoBackupFileName | nomFichierSauvegarde |
| stamp | horodatage |
| autoBackupFilesToDelete | fichiersSauvegardeASupprimer |
| names | noms |
| nextAutoBackupAt | prochaineSauvegardeAuto |
| autoBackupFolderLabel | nomDossierSauvegarde |
| text | texte |
| tree | arbre |
| path | chemin |

<!-- noms: src/domain/rules/duration-rules.ts -->

| ancien | nouveau |
|---|---|
| DURATION_SHORTCUTS | RACCOURCIS_DUREE |
| MAX_DURATION_MINUTES | DUREE_MAX_MINUTES |
| DURATION_MINUTE_STEPS | PAS_MINUTES_DUREE |
| durationOf | dureeDe |
| durationParts | partiesDuree |
| hours | heures |
| stepDuration | pasDuree |
| current | actuelle |
| part | partie |
| by | sens |
| next | suivante |
| nextIndex | indexSuivant |
| isShortcut | estRaccourci |
| FOCUS_SESSION_MINUTES | MINUTES_SEANCE_FOCUS |
| focusPlan | planFocus |
| doneMinutes | minutesFaites |
| sessionMinutes | minutesSeance |
| session | seance |
| sessions | seances |
| leftMinutes | minutesRestantes |
| done | faites |

<!-- noms: src/domain/rules/goal-rules.ts -->

| ancien | nouveau |
|---|---|
| calculateGoalProgress | progressionObjectif |
| associatedTasks | tachesLiees |
| completedCount | nombreFaites |
| weeklyTarget | cibleHebdo |
| habit | habitude |
| doneThisWeek | faitesCetteSemaine |
| completions | realisations |
| now | maintenant |
| monday | lundi |
| from | depuis |
| today | aujourdhui |
| day | jour |
| calculateGoalProgressWithHabits | progressionObjectifAvecHabitudes |
| habitShares | partsHabitudes |
| parts | parties |
| done | fait |
| task | tache |
| sum | somme |
| share | part |
| isGoalOverdue | objectifEnRetard |
| goal | objectif |
| daysUntilDeadline | joursAvantEcheance |
| diff | ecart |

<!-- noms: src/domain/rules/secret-tips-rules.ts -->

| ancien | nouveau |
|---|---|
| SecretTip | Secret |
| SECRET_TIPS | SECRETS |
| SECRET_FIRST_AFTER_DAYS | SECRET_PREMIER_APRES_JOURS |
| SECRET_EVERY_DAYS | SECRET_ECART_JOURS |
| LAST_SECRET_DAY_ID | ID_DERNIER_JOUR_SECRET |
| DAY_MS | JOUR_MS |
| daysBetween | joursEntre |
| from | depuis |
| to | jusqua |
| at | instant |
| day | jour |
| year | annee |
| month | mois |
| date | quantieme |
| secretDue | secretDu |
| seen | vus |
| startedAt | debutUtilisation |
| lastTipDay | dernierJourAstuce |
| lastSecretDay | dernierJourSecret |
| now | maintenant |
| today | aujourdhui |

<!-- noms: src/domain/rules/tag-rules.ts -->

| ancien | nouveau |
|---|---|
| TAG_COLORS | COULEURS_ETIQUETTES |
| TagColor | CouleurEtiquette |
| TAG_NAME_MAX | NOM_ETIQUETTE_MAX |
| TAGS_ON_CARD | ETIQUETTES_SUR_CARTE |
| TagLike | EtiquetteSimple |
| isTagColor | estCouleurEtiquette |
| value | valeur |
| cleanTagName | nettoyerNomEtiquette |
| raw | brut |
| tagNameTaken | nomEtiquettePris |
| exceptId | saufId |
| folded | simplifie |
| tag | etiquette |
| nextTagColor | couleurEtiquetteSuivante |
| uses | usages |
| best | meilleure |
| sortTags | trierEtiquettes |
| tagsOf | etiquettesDe |
| cardTags | etiquettesCarte |
| shown | affichees |
| more | enPlus |
| withTag | avecEtiquette |
| items | elements |
| links | liens |
| tagId | idEtiquette |
| item | element |

<!-- noms: src/domain/rules/widget-rules.ts -->

| ancien | nouveau |
|---|---|
| TODAY_WIDGET_NAME | NOM_WIDGET_AUJOURDHUI |
| WidgetReminder | RappelWidget |
| WidgetTask | TacheWidget |
| TodayWidgetData | DonneesWidget |
| nextReminder | prochainRappel |
| time | heure |
| today | aujourdhui |
| at | instant |
| tasksLeft | tachesRestantes |
| tasksDone | tachesFaites |
| tasksTotal | tachesTotal |
| remindersLeftToday | rappelsRestantsAujourdhui |
| DONE_REMINDER | RAPPELS_FINIS |
| buildTodayWidgetData | donneesWidget |
| reminders | rappels |
| todayTasks | tachesDuJour |
| now | maintenant |
| open | ouverts |
| reminder | rappel |
| next | prochain |
| task | tache |
| todayWidgetMood | humeurWidget |
| data | donnees |
| hour | heure |
| todayWidgetProgress | avancementWidget |

### Étape 3 — Les fichiers

<!-- fichiers -->

| ancien chemin | nouveau chemin |
|---|---|
| src/domain/rules/maps-links.ts | src/domain/rules/liens-cartes.ts |
| src/domain/rules/splash-rules.ts | src/domain/rules/regles-lancement.ts |
| src/domain/rules/app-lock-rules.ts | src/domain/rules/regles-verrou.ts |
| src/domain/rules/person-picker-rules.ts | src/domain/rules/regles-choix-personne.ts |
| src/domain/rules/haptic-rules.ts | src/domain/rules/regles-vibrations.ts |
| src/domain/rules/language-rules.ts | src/domain/rules/regles-langue.ts |
| src/domain/rules/ambient-motion.ts | src/domain/rules/mouvement-ambiance.ts |
| src/domain/rules/item-edit-rules.ts | src/domain/rules/regles-modification.ts |
| src/domain/rules/deadline-rules.ts | src/domain/rules/regles-echeance.ts |
| src/domain/rules/planning-settings-rules.ts | src/domain/rules/regles-reglages-planning.ts |
| src/domain/rules/device-calendar-rules.ts | src/domain/rules/regles-agenda-telephone.ts |
| src/domain/rules/gesture-tip-rules.ts | src/domain/rules/regles-astuces-gestes.ts |
| src/domain/rules/daily-recap-rules.ts | src/domain/rules/regles-bilans.ts |
| src/domain/rules/dictation-rules.ts | src/domain/rules/regles-dictee.ts |
| src/domain/rules/auto-backup-rules.ts | src/domain/rules/regles-sauvegarde-auto.ts |
| src/domain/rules/duration-rules.ts | src/domain/rules/regles-duree.ts |
| src/domain/rules/goal-rules.ts | src/domain/rules/regles-objectifs.ts |
| src/domain/rules/secret-tips-rules.ts | src/domain/rules/regles-secrets.ts |
| src/domain/rules/tag-rules.ts | src/domain/rules/regles-etiquettes.ts |
| src/domain/rules/widget-rules.ts | src/domain/rules/regles-widget.ts |

## 8. Vérifications

| Quoi | Commande | Attendu |
|---|---|---|
| Les types | `npx tsc --noEmit` | aucune erreur |
| Le style | `npx eslint src` | aucune erreur |
| Les tests | `npx jest` | `Tests: 2422 passed` |
| Les réglages du Planning se relisent | web : Planning, puis Paramètres | le Planning s'ouvre sur la vue gardée (Semaine) ; « Une carte glisse par » garde son pas (15 min) |
| Les échéances et étiquettes | web : À faire | les retards, les étiquettes (Maison, Travail) comme avant |

## 9. Dépannage — ce que la copie d'essai a montré

| Symptôme | Cause | Correction (déjà dans la fiche) |
|---|---|---|
| 8 tests échouent, 5 erreurs de types dans un test | ils comparent à des objets écrits à la main (`{ hours: 5 }`, `{ daysLeft: 3, tone: 'calm' }`…) | ces lignes sont écrites avec les noms finaux |
| Le test du bilan du jour | il vérifiait `{ kind, hour }` passé au service des notifications | vérifié : ce qui part dans la notification garde les noms d'expo (`data: { type, kind }`, `hour`) ; seule la lecture de notre côté change (`recap.sorte`) |

## 10. Résultat (5 décembre 2026)

- 297 noms traduits, 20 fichiers renommés, 103 fichiers touchés ; le projet est identique à la copie d'essai (aux fins de ligne près).
- `tsc` et `eslint` sans erreur ; 116 suites, 2422 tests passés.
- Vu sur le web : Paramètres (pas du Planning), À faire, Planning (vue gardée).
- Pas d'APK pour cette fiche.
