# FICHE OPÉRATOIRE N° 058 — Le code en français (6) : les règles, partie 3

Projet : **Junix Pulse** · Date : 9 décembre 2026 · Suite de : [FICHE 057](FICHE-057-code-en-francais-regles-2.md)

---

## 1. Objectif

| Ta demande | Ce que fait cette fiche |
|---|---|
| le code en français, zone par zone | les 10 dernières règles hors Pulse (2 470 lignes) : invitations, notifications des rappels, habitudes, sons, Focus, rappels, déplacements du Planning, disponibilités, dictée des formulaires, capture rapide |
| sans risque pour mes données | les valeurs rangées restent : le texte des réglages des sons, le JSON des disponibilités, les clés courtes du lien d'invitation, les clés des notifications |

Ce que l'appli affiche ne change pas. Après cette fiche, il ne reste en anglais dans `src/domain/rules` que les règles de Pulse (fiche 059).

## 2. État de départ

| À vérifier | Comment | Résultat attendu |
|---|---|---|
| La fiche 057 est commitée | `git log -1` | commit `fa7164a` ou après |
| Tout passe | `npx jest` | `Tests: 2422 passed` |

## 3. Matériel

L'outil `renommer.js`, **avec deux gardes de plus** (cette fiche) :

- **Une clé d'objet passée à `translate`, `t` ou `JSON.stringify` ne change jamais.** `translate(language, 'invite.whenAt', { day: …, time: … })` remplit les trous `{day}` et `{time}` du texte traduit : renommée, la clé laisserait « {day} » à l'écran. Ce que `JSON.stringify` écrit est rangé.
- **Une clé d'objet qui appartient au type d'une bibliothèque ne change jamais** : `{ start, end }` de `isWithinInterval` (date-fns), les options d'`Intl.DateTimeFormat` (`{ year: 'numeric', hour: 'numeric' }`), `{ length: 42 }` d'`Array.from`.

Dans les deux cas, un raccourci `{ day }` garde sa clé et seule la variable change : `{ day: jour }`.

## 4. Hypothèses et règles

Les règles des fiches 053 à 057, plus :

- **Les réglages des sons restent lisibles** : ils sont rangés en texte (`discreet=soft;normal=pulse;alarm=wake;tones=1;device=…`). Les mots de ce texte sont des valeurs ; les clés `discreet`, `normal`, `alarm` de `PrefsSons` sont choisies par le niveau : elles restent.
- **Les disponibilités restent lisibles** : leur JSON garde `days`, `startMinutes`, `endMinutes` (les champs de l'entité `DisponibilitePersonne`).
- **Le lien d'invitation ne change pas** : ses clés courtes (`k`, `t`, `d`, `a`…) sont des valeurs. Un lien envoyé avant la fiche se lit toujours.
- **Les champs des notifications prévues restent** (fiche 057) : `identifier`, `body`, `level`, `insists`, `reminderId`. Les clés lues dans une notification touchée (`data.reminderId`, `data.type`, `data.taskId`…) restent : ces notifications sont déjà prévues sur le téléphone.
- **Les valeurs restent** : les sortes (`'reminder'`, `'task'`), les états du Focus (`'idle'`, `'running'`…), les identifiants des boutons de notification (`'complete'`, `'snooze_1h'`) et des canaux Android (`junix-pulse-sound-…`).
- **Les clés que les services et les écrans répètent restent** jusqu'à la fiche des champs : `level`, `tone`, `insists` et `sound` (les paramètres de `sonPour`, les paires de `canauxSons`), `hour` et `minute` de l'heure d'un formulaire, `startMin` et `endMin` des cartes du jour (`DayTimeGrid` construit les mêmes).
- **`top` et `height` d'une case du jour restent** : ce sont aussi les noms du style React Native.
- **L'alias `PersonAvailability` reste** pour l'instant : seul un test l'utilise ; il partira avec la fiche des tests.

## 5. Carte de l'intervention

| Fichier | Devient |
|---|---|
| `src/domain/rules/invite-rules.ts` | `regles-invitations.ts` |
| `src/domain/rules/reminder-notification-rules.ts` | `regles-notif-rappels.ts` |
| `src/domain/rules/habit-rules.ts` | `regles-habitudes.ts` |
| `src/domain/rules/sound-rules.ts` | `regles-sons.ts` |
| `src/domain/rules/focus-rules.ts` | `regles-focus.ts` |
| `src/domain/rules/reminder-rules.ts` | `regles-rappels.ts` |
| `src/domain/rules/planning-move-rules.ts` | `regles-deplacement-planning.ts` |
| `src/domain/rules/person-availability-rules.ts` | `regles-disponibilites.ts` |
| `src/domain/rules/form-dictation-rules.ts` | `regles-dictee-formulaire.ts` |
| `src/domain/rules/capture-rules.ts` | `regles-capture.ts` |
| `docs/fiches/outils/renommer.js` | les deux gardes |
| les fichiers qui les utilisent | imports et appels |

Les fichiers de tests (`__tests__`) gardent leur nom jusqu'à la fiche des tests ; leurs imports suivent.

## 6. Sauvegarde

`git status` propre (hors `docs/motion/`). Retour en arrière : `git checkout -- .` puis `git clean -fd src`.

## 7. Pas à pas

```powershell
node docs/fiches/outils/renommer.js . docs/fiches/FICHE-058-code-en-francais-regles-3.md
```

### Étape 0 — Les noms protégés

Aucun nouveau : les données rangées de ces fichiers passent par du texte ou par des champs d'entité, qui restent déjà.

### Étape 1 — Les commentaires

#### `invite-rules.ts`

<!-- texte: src/domain/rules/invite-rules.ts -->

```ts
/**
 * Sending a task, a reminder or a moment without an account (study 001, 5-A and 12.5; sheet 025).
 * Nothing goes through a server: everything is in the message. The message has a text anyone can
 * read and a Junix link (junixpulse://invite?…) that adds the item in one touch for whoever has
 * Junix, or that Junix finds again in a pasted message.
 *
 * What is sent: the type, the title, when, where, the type of a moment and the sender's name.
 * Not the notes (they may be private), nor the people, nor the tags.
 *
 * A received link is data from outside: it is read strictly (known keys, lengths, real dates),
 * and nothing is added without the person's "Ajouter".
 */
```

Remplacer par :

```ts
/**
 * Envoyer une tâche, un rappel ou un moment sans compte (étude 001, 5-A et 12.5 ; fiche 025).
 * Rien ne passe par un serveur : tout est dans le message. Le message a un texte que chacun peut
 * lire et un lien Junix (junixpulse://invite?…) qui ajoute l'élément d'une touche pour qui a
 * Junix, ou que Junix retrouve dans un message collé.
 *
 * Ce qui est envoyé : la sorte, le titre, quand, où, la sorte d'un moment et le nom de l'expéditeur.
 * Pas les notes (elles peuvent être privées), ni les personnes, ni les étiquettes.
 *
 * Un lien reçu est une donnée venue du dehors : il est lu strictement (clés connues, longueurs,
 * vraies dates), et rien n'est ajouté sans le « Ajouter » de la personne.
 */
```

<!-- texte: src/domain/rules/invite-rules.ts -->

```ts
  /** A task: its day, YYYY-MM-DD, if it has one. */
```

Remplacer par :

```ts
  /** Une tâche : son jour, AAAA-MM-JJ, si elle en a un. */
```

<!-- texte: src/domain/rules/invite-rules.ts -->

```ts
  /** A reminder: when it rings (ISO). */
```

Remplacer par :

```ts
  /** Un rappel : quand il sonne (ISO). */
```

<!-- texte: src/domain/rules/invite-rules.ts -->

```ts
  /** A moment: its start and end (ISO). */
```

Remplacer par :

```ts
  /** Un moment : son début et sa fin (ISO). */
```

<!-- texte: src/domain/rules/invite-rules.ts -->

```ts
  /** The name of who sends it. */
```

Remplacer par :

```ts
  /** Le nom de qui l'envoie. */
```

<!-- texte: src/domain/rules/invite-rules.ts -->

```ts
/** The short keys of the link, so that it stays short in an SMS. */
```

Remplacer par :

```ts
/** Les clés courtes du lien, pour qu'il reste court dans un SMS. Ce sont des valeurs : elles restent. */
```

<!-- texte: src/domain/rules/invite-rules.ts -->

```ts
/**
 * The invite of a link's parameters (by their short keys), or null when it is not a complete
 * invite: unknown type, no title, a reminder without its time, a moment without a start before
 * its end. Lengths are cut, unknown keys ignored.
 */
```

Remplacer par :

```ts
/**
 * L'invitation des paramètres d'un lien (par leurs clés courtes), ou null quand ce n'est pas une
 * invitation complète : sorte inconnue, pas de titre, un rappel sans son heure, un moment sans un
 * début avant sa fin. Les longueurs sont coupées, les clés inconnues ignorées.
 */
```

<!-- texte: src/domain/rules/invite-rules.ts -->

```ts
/** The invite of the first Junix link found in a text (a pasted message), or null. */
```

Remplacer par :

```ts
/** L'invitation du premier lien Junix trouvé dans un texte (un message collé), ou null. */
```

<!-- texte: src/domain/rules/invite-rules.ts -->

```ts
      return null; // A broken link is not read halfway
```

Remplacer par :

```ts
      return null; // Un lien cassé ne se lit pas à moitié
```

<!-- texte: src/domain/rules/invite-rules.ts -->

```ts
/** When an invite is, as the message says it ("samedi 28 nov., 20:00 – 22:00"), or '' for a task without a day. */
```

Remplacer par :

```ts
/** Quand a lieu une invitation, comme le dit le message (« samedi 28 nov., 20:00 – 22:00 »), ou '' pour une tâche sans jour. */
```

<!-- texte: src/domain/rules/invite-rules.ts -->

```ts
/** The message sent: a text anyone can read, then the Junix link. */
```

Remplacer par :

```ts
/** Le message envoyé : un texte que chacun peut lire, puis le lien Junix. */
```

<!-- texte: src/domain/rules/invite-rules.ts -->

```ts
// ─── What the sender sees after sending ──────────────────────────────────────────────────
```

Remplacer par :

```ts
// ─── Ce que voit l'expéditeur après l'envoi ──────────────────────────────────────────────
```

<!-- texte: src/domain/rules/invite-rules.ts -->

```ts
/** No server tells when the other accepts: "Invitée" comes with the sending, "Participe" by hand. */
```

Remplacer par :

```ts
/** Aucun serveur ne dit quand l'autre accepte : « Invitée » vient avec l'envoi, « Participe » à la main. */
```

<!-- texte: src/domain/rules/invite-rules.ts -->

```ts
/** A touch on the status: invited → takes part → invited. Before any sending, nothing to touch. */
```

Remplacer par :

```ts
/** Une touche sur le statut : invitée → participe → invitée. Avant tout envoi, rien à toucher. */
```

<!-- texte: src/domain/rules/invite-rules.ts -->

```ts
/** A received reminder whose time has passed is added as a task on its day: it can no longer ring. */
```

Remplacer par :

```ts
/** Un rappel reçu dont l'heure est passée est ajouté comme tâche de son jour : il ne peut plus sonner. */
```

<!-- texte: src/domain/rules/invite-rules.ts -->

```ts
/** The person of the sender among the people, by name (no account: no phone or e-mail is sent). */
```

Remplacer par :

```ts
/** La personne de l'expéditeur parmi les personnes, par son nom (pas de compte : ni téléphone ni e-mail n'est envoyé). */
```

#### `reminder-notification-rules.ts`

<!-- texte: src/domain/rules/reminder-notification-rules.ts -->

```ts
/**
 * Which notifications the phone should hold for the reminders, and what a tapped notification opens.
 * A recurring reminder plans several occurrences ahead, so it keeps ringing when the app stays closed.
 * iOS only keeps 64 pending notifications: the nearest ones win, and the next sync plans the rest.
 */
```

Remplacer par :

```ts
/**
 * Les notifications que le téléphone doit garder pour les rappels, et ce qu'ouvre une notification
 * touchée. Un rappel qui se répète prévoit plusieurs occurrences d'avance, pour qu'il sonne encore
 * quand l'appli reste fermée. iOS ne garde que 64 notifications en attente : les plus proches
 * gagnent, et la synchro suivante prévoit le reste.
 */
```

<!-- texte: src/domain/rules/reminder-notification-rules.ts -->

```ts
/** A reminder to confirm rings again this many times, this many minutes apart. */
```

Remplacer par :

```ts
/** Un rappel à confirmer sonne encore ce nombre de fois, à ce nombre de minutes d'écart. */
```

<!-- texte: src/domain/rules/reminder-notification-rules.ts -->

```ts
  /** How loud it rings (sheet 011). */
```

Remplacer par :

```ts
  /** La force de sa sonnerie (fiche 011). */
```

<!-- texte: src/domain/rules/reminder-notification-rules.ts -->

```ts
  /** Haute: it insists, with a longer vibration (sheet 032). */
```

Remplacer par :

```ts
  /** Haute : elle insiste, avec une vibration plus longue (fiche 032). */
```

<!-- texte: src/domain/rules/reminder-notification-rules.ts -->

```ts
  /** The colour chosen for its card (sheet 043): the notification takes it. */
```

Remplacer par :

```ts
  /** La couleur choisie pour sa carte (fiche 043) : la notification la prend. */
```

<!-- texte: src/domain/rules/reminder-notification-rules.ts -->

```ts
  // A snoozed occurrence rings once: the series resumes when the app reconciles it
```

Remplacer par :

```ts
  // Une occurrence reportée sonne une fois : la série reprend quand l'appli la réconcilie
```

<!-- texte: src/domain/rules/reminder-notification-rules.ts -->

```ts
/** Its level, and whether it insists (Haute, sheet 032). */
```

Remplacer par :

```ts
/** Son niveau, et s'il insiste (Haute, fiche 032). */
```

<!-- texte: src/domain/rules/reminder-notification-rules.ts -->

```ts
/** The level of a reminder: the one chosen for it, or its priority and the settings (sheet 023). */
```

Remplacer par :

```ts
/** Le niveau d'un rappel : celui choisi pour lui, ou sa priorité et les réglages (fiche 023). */
```

<!-- texte: src/domain/rules/reminder-notification-rules.ts -->

```ts
/**
 * The repeats of a reminder to confirm: after its current occurrence (even once passed, so the
 * repeats survive the next sync) and after the next one. They stop when the reminder is done or
 * snoozed, since it then leaves the active ones, or moves to its new time.
 */
```

Remplacer par :

```ts
/**
 * Les répétitions d'un rappel à confirmer : après son occurrence actuelle (même passée, pour que
 * les répétitions survivent à la synchro suivante) et après la suivante. Elles s'arrêtent quand le
 * rappel est fait ou reporté, car il quitte alors les actifs, ou passe à sa nouvelle heure.
 */
```

<!-- texte: src/domain/rules/reminder-notification-rules.ts -->

```ts
  // The repeats take the places left: they never push a reminder of its own out of the phone
```

Remplacer par :

```ts
  // Les répétitions prennent les places restantes : elles ne poussent jamais un rappel hors du téléphone
```

<!-- texte: src/domain/rules/reminder-notification-rules.ts -->

```ts
/** Category of the reminder notifications and its buttons. Neither ":" nor "-" in the category. */
```

Remplacer par :

```ts
/** La catégorie des notifications de rappel et de leurs boutons. Ni « : » ni « - » dans la catégorie. */
```

<!-- texte: src/domain/rules/reminder-notification-rules.ts -->

```ts
/** Background task that receives the button taps on Android, even with the app closed. */
```

Remplacer par :

```ts
/** La tâche de fond qui reçoit les touches sur les boutons sous Android, même l'appli fermée. */
```

<!-- texte: src/domain/rules/reminder-notification-rules.ts -->

```ts
/** What a response asks: a button of the notification, or a plain tap that opens the app. */
```

Remplacer par :

```ts
/** Ce que demande une réponse : un bouton de la notification, ou une simple touche qui ouvre l'appli. */
```

<!-- texte: src/domain/rules/reminder-notification-rules.ts -->

```ts
/** Where a tapped notification leads, or null when opening the app is enough. */
```

Remplacer par :

```ts
/** Où mène une notification touchée, ou null quand ouvrir l'appli suffit. Les clés de `data` restent : elles sont rangées dans les notifications prévues. */
```

<!-- texte: src/domain/rules/reminder-notification-rules.ts -->

```ts
  // A deadline or a moment (sheet 011): its own screen
```

Remplacer par :

```ts
  // Une échéance ou un moment (fiche 011) : son propre écran
```

<!-- texte: src/domain/rules/reminder-notification-rules.ts -->

```ts
  // The recap of the day opens the review of the day, where it is always there to read
```

Remplacer par :

```ts
  // Le bilan du jour ouvre la revue du jour, où il reste toujours à lire
```

<!-- texte: src/domain/rules/reminder-notification-rules.ts -->

```ts
  // A failed automatic backup: its settings, to pick the folder again or try now
```

Remplacer par :

```ts
  // Une sauvegarde automatique ratée : ses réglages, pour choisir de nouveau le dossier ou réessayer
```

#### `habit-rules.ts`

<!-- texte: src/domain/rules/habit-rules.ts -->

```ts
/**
 * A habit "n times a week" keeps its streak as long as each week reaches its target: a day of
 * rest is part of the plan. The streak still counts the times it was done.
 */
```

Remplacer par :

```ts
/**
 * Une habitude « n fois par semaine » garde sa série tant que chaque semaine atteint sa cible : un
 * jour de repos fait partie du plan. La série compte quand même les fois où elle a été faite.
 */
```

<!-- texte: src/domain/rules/habit-rules.ts -->

```ts
/** The days of the week of this date, Monday to Sunday. */
```

Remplacer par :

```ts
/** Les jours de la semaine de cette date, du lundi au dimanche. */
```

<!-- texte: src/domain/rules/habit-rules.ts -->

```ts
/**
 * How a week went: the times the habit was done, and whether it reached its target. A week with
 * a pause never fails; the week the habit was created asks only for the days it had left.
 */
```

Remplacer par :

```ts
/**
 * Le bilan d'une semaine : les fois où l'habitude a été faite, et si elle a atteint sa cible. Une
 * semaine avec une pause n'échoue jamais ; la semaine de la création ne demande que les jours qui restaient.
 */
```

<!-- texte: src/domain/rules/habit-rules.ts -->

```ts
  // The week in progress counts what is done, and is never a failure before it ends
```

Remplacer par :

```ts
  // La semaine en cours compte ce qui est fait, et n'est jamais un échec avant sa fin
```

#### `sound-rules.ts`

<!-- texte: src/domain/rules/sound-rules.ts -->

```ts
/**
 * The sounds of Junix (study 001, 6-D and 16.7; sheet 031): which one rings for a notification.
 *
 * Each level has its sound, chosen in the settings: discreet (Léger, or none), normal (Pulse,
 * Cristal, Goutte, Léger) and alarm (Alarme, Réveil, Aube, Marche). A moment keeps the sound of
 * its tone when the settings say so (on at first): Festif for a birthday or a party at the normal
 * level, Sobre for a mourning or a ceremony, discreet or normal. An alarm always keeps its own.
 * With the sound of the notifications off, nothing rings.
 *
 * Pure: the screens and the services read it, the tests check every case. A new sound is a line
 * in SOUNDS (and its file in assets/sounds, made by scripts/sons/composer-sons.js).
 */
```

Remplacer par :

```ts
/**
 * Les sons de Junix (étude 001, 6-D et 16.7 ; fiche 031) : lequel sonne pour une notification.
 *
 * Chaque niveau a son son, choisi dans les réglages : discret (Léger, ou aucun), normal (Pulse,
 * Cristal, Goutte, Léger) et alarme (Alarme, Réveil, Aube, Marche). Un moment garde le son de son
 * ton quand les réglages le disent (allumé au début) : Festif pour un anniversaire ou une fête au
 * niveau normal, Sobre pour un deuil ou une cérémonie, discret ou normal. Une alarme garde toujours
 * le sien. Le son des notifications coupé, rien ne sonne.
 *
 * Pur : les écrans et les services le lisent, les tests vérifient chaque cas. Un nouveau son, c'est
 * une ligne dans SONS (et son fichier dans assets/sounds, fait par scripts/sons/composer-sons.js).
 */
```

<!-- texte: src/domain/rules/sound-rules.ts -->

```ts
/** What rings: a sound, or nothing. */
```

Remplacer par :

```ts
/** Ce qui sonne : un son, ou rien. */
```

<!-- texte: src/domain/rules/sound-rules.ts -->

```ts
  /** The file in assets/sounds, and on Android its name in res/raw (no extension). */
```

Remplacer par :

```ts
  /** Le fichier dans assets/sounds, et sous Android son nom dans res/raw (sans extension). */
```

<!-- texte: src/domain/rules/sound-rules.ts -->

```ts
  /** Its name in the settings: sound.<id>. */
```

Remplacer par :

```ts
  /** Son nom dans les réglages : sound.<id>. */
```

<!-- texte: src/domain/rules/sound-rules.ts -->

```ts
  /** It repeats without a seam (the alarms, for the alarm that keeps ringing, 9-B). */
```

Remplacer par :

```ts
  /** Il se répète sans couture (les alarmes, pour l'alarme qui continue de sonner, 9-B). */
```

<!-- texte: src/domain/rules/sound-rules.ts -->

```ts
/** The sounds each level can choose, in the order the settings show them. */
```

Remplacer par :

```ts
/** Les sons que chaque niveau peut choisir, dans l'ordre où les réglages les montrent. */
```

<!-- texte: src/domain/rules/sound-rules.ts -->

```ts
/** A sound of the phone (study 16.10; sheets 037 and 039): a music of the phone (a ringtone, before 039). */
```

Remplacer par :

```ts
/** Un son du téléphone (étude 16.10 ; fiches 037 et 039) : une musique du téléphone (une sonnerie, avant la 039). */
```

<!-- texte: src/domain/rules/sound-rules.ts -->

```ts
  /** Its address on the phone (content://…). */
```

Remplacer par :

```ts
  /** Son adresse sur le téléphone (content://…). */
```

<!-- texte: src/domain/rules/sound-rules.ts -->

```ts
  /** Its name, as the phone gives it ("Argon", "Mon titre"). */
```

Remplacer par :

```ts
  /** Son nom, tel que le donne le téléphone (« Argon », « Mon titre »). */
```

<!-- texte: src/domain/rules/sound-rules.ts -->

```ts
  /** The sound of Junix of the alarms; with a sound of the phone, its safety net. */
```

Remplacer par :

```ts
  /** Le son de Junix des alarmes ; avec un son du téléphone, son filet de sécurité. */
```

<!-- texte: src/domain/rules/sound-rules.ts -->

```ts
  /** A festive or sober moment keeps the sound of its tone. */
```

Remplacer par :

```ts
  /** Un moment festif ou sobre garde le son de son ton. */
```

<!-- texte: src/domain/rules/sound-rules.ts -->

```ts
  /**
   * The sound of the phone of each priority, rather than the sound of Junix (sheets 037 and 039);
   * the sound of Junix of the level stays its safety net.
   */
```

Remplacer par :

```ts
  /**
   * Le son du téléphone de chaque priorité, plutôt que le son de Junix (fiches 037 et 039) ; le son
   * de Junix du niveau reste son filet de sécurité.
   */
```

<!-- texte: src/domain/rules/sound-rules.ts -->

```ts
/** The key of each level in the text of the settings: "device" stays the one of the alarms (sheet 037). */
```

Remplacer par :

```ts
/** La clé de chaque niveau dans le texte des réglages : « device » reste celle des alarmes (fiche 037). */
```

<!-- texte: src/domain/rules/sound-rules.ts -->

```ts
/**
 * The settings read from their text ("discreet=soft;normal=pulse;alarm=wake;tones=1"). A value
 * missing, unknown or not allowed for its level keeps its default: old settings always read.
 */
```

Remplacer par :

```ts
/**
 * Les réglages lus depuis leur texte (« discreet=soft;normal=pulse;alarm=wake;tones=1 »). Une
 * valeur absente, inconnue ou non permise pour son niveau garde son défaut : de vieux réglages se
 * lisent toujours. Les mots du texte (discreet, tones, device…) restent : ils sont rangés.
 */
```

<!-- texte: src/domain/rules/sound-rules.ts -->

```ts
/** "ringtone|content%3A…|Argon": a sound of the phone kept in the settings; anything else, none. */
```

Remplacer par :

```ts
/** « ringtone|content%3A…|Argon » : un son du téléphone gardé dans les réglages ; tout autre texte, aucun. */
```

<!-- texte: src/domain/rules/sound-rules.ts -->

```ts
/**
 * The sound of the phone a notification rings with (sheets 037 and 039): the one of its level, with
 * the sound on. A moment that keeps the sound of its tone (Festif, Sobre) keeps it; an alarm always
 * takes its own. Otherwise none, and the sound of Junix rings.
 */
```

Remplacer par :

```ts
/**
 * Le son du téléphone avec lequel sonne une notification (fiches 037 et 039) : celui de son niveau,
 * le son allumé. Un moment qui garde le son de son ton (Festif, Sobre) le garde ; une alarme prend
 * toujours le sien. Sinon aucun, et le son de Junix sonne.
 */
```

<!-- texte: src/domain/rules/sound-rules.ts -->

```ts
/** A short fixed mark of an address, for the names of the channels and the data of a notification. */
```

Remplacer par :

```ts
/** Une courte marque fixe d'une adresse, pour les noms des canaux et les données d'une notification. */
```

<!-- texte: src/domain/rules/sound-rules.ts -->

```ts
/** What a notification keeps of its sound of the phone: a new music plans it again (sheet 039). */
```

Remplacer par :

```ts
/** Ce qu'une notification garde de son son du téléphone : une nouvelle musique la prévoit de nouveau (fiche 039). */
```

<!-- texte: src/domain/rules/sound-rules.ts -->

```ts
/**
 * The channel of Android that rings a sound of the phone at a level (sheet 039): its sound is fixed
 * when it is made, so each music has its own; Haute insists on its own one, as the sounds of Junix.
 */
```

Remplacer par :

```ts
/**
 * Le canal d'Android qui sonne un son du téléphone à un niveau (fiche 039) : son son est fixé à sa
 * création, donc chaque musique a le sien ; Haute insiste sur le sien, comme les sons de Junix.
 */
```

<!-- texte: src/domain/rules/sound-rules.ts -->

```ts
/** The sound of one notification: its level, the tone of its moment if any, the settings. */
```

Remplacer par :

```ts
/** Le son d'une notification : son niveau, le ton de son moment s'il y en a un, les réglages. */
```

<!-- texte: src/domain/rules/sound-rules.ts -->

```ts
/**
 * The Android channel of a level and a sound. A channel's sound cannot change once created
 * (Android): each pair has its own. Without sound, the channels that existed before keep serving.
 */
```

Remplacer par :

```ts
/**
 * Le canal Android d'un niveau et d'un son. Le son d'un canal ne peut plus changer une fois créé
 * (Android) : chaque paire a le sien. Sans son, les canaux qui existaient avant continuent de servir.
 */
```

<!-- texte: src/domain/rules/sound-rules.ts -->

```ts
  // Haute (sheet 032): the same sound, a longer vibration; only the normal level insists
```

Remplacer par :

```ts
  // Haute (fiche 032) : le même son, une vibration plus longue ; seul le niveau normal insiste
```

<!-- texte: src/domain/rules/sound-rules.ts -->

```ts
/** Every pair of level and sound a notification can use, and the insisting ones: the channels to create. */
```

Remplacer par :

```ts
/** Chaque paire de niveau et de son qu'une notification peut prendre, et celles qui insistent : les canaux à créer. */
```

<!-- texte: src/domain/rules/sound-rules.ts -->

```ts
  // The tones of the moments
```

Remplacer par :

```ts
  // Les tons des moments
```

<!-- texte: src/domain/rules/sound-rules.ts -->

```ts
  // Haute insists at the normal level, with each sound of that level (sheet 032)
```

Remplacer par :

```ts
  // Haute insiste au niveau normal, avec chaque son de ce niveau (fiche 032)
```

#### `focus-rules.ts`

<!-- texte: src/domain/rules/focus-rules.ts -->

```ts
/**
 * Initialise une session de focus dans un état prêt (idle).
 */
/**
 * The timer of a session started from a task (sheet 012): its "time to do it", kept between 1 and
 * 120 minutes, or the default 25 minutes when it has none. A time that is not a preset is custom.
 */
```

Remplacer par :

```ts
/**
 * Le minuteur d'une séance lancée depuis une tâche (fiche 012) : son « temps pour la faire »,
 * gardé entre 1 et 120 minutes, ou 25 minutes par défaut quand elle n'en a pas. Un temps qui
 * n'est pas une durée proposée est libre.
 */
```

<!-- texte: src/domain/rules/focus-rules.ts -->

```ts
export function createFocusSession(params?: {
```

Remplacer par :

```ts
/**
 * Initialise une séance de focus dans un état prêt (idle).
 */
export function createFocusSession(params?: {
```

#### `reminder-rules.ts`

<!-- texte: src/domain/rules/reminder-rules.ts -->

```ts
 * Si referenceNow est fourni (DEF-04), avance jusqu'à la première occurrence strictement future.
```

Remplacer par :

```ts
 * Si maintenantReference est fourni (DEF-04), avance jusqu'à la première occurrence strictement future.
```

<!-- texte: src/domain/rules/reminder-rules.ts -->

```ts
  // Si referenceNow est fourni, avancer jusqu'à la première occurrence strictement future (DEF-04)
```

Remplacer par :

```ts
  // Si maintenantReference est fourni, avancer jusqu'à la première occurrence strictement future (DEF-04)
```

#### `planning-move-rules.ts`

<!-- texte: src/domain/rules/planning-move-rules.ts -->

```ts
/**
 * The Planning: Day · Week · Month and moving a card with the finger (study 001, 12.4; sheet 026).
 * Pure rules: where a card lands, how a repeat follows it, the month grid and its dots,
 * and how the cards of a day share the width. The screens draw, these rules decide.
 */
```

Remplacer par :

```ts
/**
 * Le Planning : Jour · Semaine · Mois et déplacer une carte du doigt (étude 001, 12.4 ; fiche 026).
 * Règles pures : où une carte atterrit, comment une répétition la suit, la grille du mois et ses
 * points, et comment les cartes d'un jour se partagent la largeur. Les écrans dessinent, ces règles décident.
 */
```

<!-- texte: src/domain/rules/planning-move-rules.ts -->

```ts
/** A card lands on a quarter of an hour: 19:00 or 19:15, never 19:07 (the default step). */
```

Remplacer par :

```ts
/** Une carte atterrit sur un quart d'heure : 19:00 ou 19:15, jamais 19:07 (le pas par défaut). */
```

<!-- texte: src/domain/rules/planning-move-rules.ts -->

```ts
/** The first day of the week: Monday (1) or Sunday (0), as in Date.getDay(). */
```

Remplacer par :

```ts
/** Le premier jour de la semaine : lundi (1) ou dimanche (0), comme dans Date.getDay(). */
```

<!-- texte: src/domain/rules/planning-move-rules.ts -->

```ts
/**
 * The height of one hour in the Day view, in points (the Week view keeps its own 48): 96 gives a
 * quarter of an hour 24 points, and room for the GlowCards (sheet 027).
 */
```

Remplacer par :

```ts
/**
 * La hauteur d'une heure dans la vue Jour, en points (la vue Semaine garde ses 48) : 96 donne 24
 * points à un quart d'heure, et la place des GlowCards (fiche 027).
 */
```

<!-- texte: src/domain/rules/planning-move-rules.ts -->

```ts
/** A card is never shorter than a finger (44 points), even for a reminder or a short moment. */
```

Remplacer par :

```ts
/** Une carte n'est jamais plus courte qu'un doigt (44 points), même pour un rappel ou un court moment. */
```

<!-- texte: src/domain/rules/planning-move-rules.ts -->

```ts
/** The minutes a card takes at least on the screen, on a quarter of an hour (44 points at 96 an hour: 30 min). */
```

Remplacer par :

```ts
/** Les minutes que prend au moins une carte à l'écran, sur un quart d'heure (44 points à 96 l'heure : 30 min). */
```

<!-- texte: src/domain/rules/planning-move-rules.ts -->

```ts
/** The Day view shows at least 07:00 to 22:00, more when something is earlier or later. */
```

Remplacer par :

```ts
/** La vue Jour montre au moins de 07:00 à 22:00, plus quand quelque chose est plus tôt ou plus tard. */
```

<!-- texte: src/domain/rules/planning-move-rules.ts -->

```ts
/** The dots of a day in the Month view; beyond, "+2". */
```

Remplacer par :

```ts
/** Les points d'un jour dans la vue Mois ; au-delà, « +2 ». */
```

<!-- texte: src/domain/rules/planning-move-rules.ts -->

```ts
/**
 * The nearest step (a quarter of an hour unless the Planning settings say 5, 10 or 30 minutes,
 * sheet 028). 0 stays 0, -7 becomes -0 and is given as 0.
 */
```

Remplacer par :

```ts
/**
 * Le pas le plus proche (un quart d'heure, sauf si les réglages du Planning disent 5, 10 ou 30
 * minutes, fiche 028). 0 reste 0, -7 devient -0 et est rendu comme 0.
 */
```

<!-- texte: src/domain/rules/planning-move-rules.ts -->

```ts
/** How many minutes a vertical move of the finger means, already on a step. */
```

Remplacer par :

```ts
/** Combien de minutes veut dire un déplacement vertical du doigt, déjà sur un pas. */
```

<!-- texte: src/domain/rules/planning-move-rules.ts -->

```ts
/** How many columns (days) a horizontal move means: half a column is enough to change day. */
```

Remplacer par :

```ts
/** Combien de colonnes (jours) veut dire un déplacement horizontal : une demi-colonne suffit pour changer de jour. */
```

<!-- texte: src/domain/rules/planning-move-rules.ts -->

```ts
/** Keeps a column inside the week (0 to 6, or the number of columns given). */
```

Remplacer par :

```ts
/** Garde une colonne dans la semaine (0 à 6, ou le nombre de colonnes donné). */
```

<!-- texte: src/domain/rules/planning-move-rules.ts -->

```ts
/** A start moved by minutes and days; the time of day is put back on a step (a quarter of an hour by default). */
```

Remplacer par :

```ts
/** Un début déplacé de minutes et de jours ; l'heure du jour est remise sur un pas (un quart d'heure par défaut). */
```

<!-- texte: src/domain/rules/planning-move-rules.ts -->

```ts
/** A moment moved: the start moves, the length stays the same. */
```

Remplacer par :

```ts
/** Un moment déplacé : le début bouge, la durée reste la même. */
```

<!-- texte: src/domain/rules/planning-move-rules.ts -->

```ts
/** True when nothing changes (dropped where it was). */
```

Remplacer par :

```ts
/** Vrai quand rien ne change (lâché là où il était). */
```

<!-- texte: src/domain/rules/planning-move-rules.ts -->

```ts
/** The day of a date, as YYYY-MM-DD on the phone's clock. */
```

Remplacer par :

```ts
/** Le jour d'une date, en AAAA-MM-JJ à l'horloge du téléphone. */
```

<!-- texte: src/domain/rules/planning-move-rules.ts -->

```ts
/** A YYYY-MM-DD day as a local date at midnight. */
```

Remplacer par :

```ts
/** Un jour AAAA-MM-JJ en date locale à minuit. */
```

<!-- texte: src/domain/rules/planning-move-rules.ts -->

```ts
/** The number of whole days from one day to another (the clock change does not count). */
```

Remplacer par :

```ts
/** Le nombre de jours entiers d'un jour à l'autre (le changement d'heure ne compte pas). */
```

<!-- texte: src/domain/rules/planning-move-rules.ts -->

```ts
/**
 * A repeat follows the card that moves to another day (the whole series, study 12.4):
 * "every Monday" moved to Tuesday becomes "every Tuesday"; "the 5th of each month" moved to
 * the 8th becomes "the 8th". Null when the repeat does not need to change (same day, daily).
 */
```

Remplacer par :

```ts
/**
 * Une répétition suit la carte qui passe à un autre jour (toute la série, étude 12.4) : « chaque
 * lundi » déplacé au mardi devient « chaque mardi » ; « le 5 de chaque mois » déplacé au 8 devient
 * « le 8 ». Null quand la répétition n'a pas à changer (même jour, chaque jour).
 */
```

<!-- texte: src/domain/rules/planning-move-rules.ts -->

```ts
  // The new repeat is a new rule: it never takes the id of the old one
  const { id: _oldId, ...rule } = saved as RegleRecurrence;
```

Remplacer par :

```ts
  // La nouvelle répétition est une nouvelle règle : elle ne prend jamais l'id de l'ancienne
  const { id: _ancienId, ...rule } = saved as RegleRecurrence;
```

<!-- texte: src/domain/rules/planning-move-rules.ts -->

```ts
/**
 * The 42 days (6 weeks) that show a month, with the days of the months around. The week starts on
 * Monday (1) unless the Planning settings say Sunday (0), sheet 028.
 */
```

Remplacer par :

```ts
/**
 * Les 42 jours (6 semaines) qui montrent un mois, avec les jours des mois autour. La semaine
 * commence le lundi (1), sauf si les réglages du Planning disent dimanche (0), fiche 028.
 */
```

<!-- texte: src/domain/rules/planning-move-rules.ts -->

```ts
/** The first and last day shown by a month grid, as YYYY-MM-DD. */
```

Remplacer par :

```ts
/** Le premier et le dernier jour montrés par une grille du mois, en AAAA-MM-JJ. */
```

<!-- texte: src/domain/rules/planning-move-rules.ts -->

```ts
/** The dots of a day: the first colours, and how many more. */
```

Remplacer par :

```ts
/** Les points d'un jour : les premières couleurs, et combien d'autres. */
```

<!-- texte: src/domain/rules/planning-move-rules.ts -->

```ts
/** The hours a day shows: 07:00 to 22:00 at least, more for an earlier or a later card. */
```

Remplacer par :

```ts
/** Les heures que montre un jour : de 07:00 à 22:00 au moins, plus pour une carte plus tôt ou plus tard. */
```

<!-- texte: src/domain/rules/planning-move-rules.ts -->

```ts
  /** Minutes since midnight. */
```

Remplacer par :

```ts
  /** Minutes depuis minuit. */
```

<!-- texte: src/domain/rules/planning-move-rules.ts -->

```ts
  /** Its column among the cards at the same time, and how many columns there are. */
```

Remplacer par :

```ts
  /** Sa colonne parmi les cartes à la même heure, et combien il y a de colonnes. */
```

<!-- texte: src/domain/rules/planning-move-rules.ts -->

```ts
/**
 * Where each card of a day goes: its height follows its length (at least a finger, 44 points),
 * and cards that meet on the screen, at the same start or not, share the width side by side
 * (at most 3 columns on a phone).
 */
```

Remplacer par :

```ts
/**
 * Où va chaque carte d'un jour : sa hauteur suit sa durée (au moins un doigt, 44 points), et les
 * cartes qui se touchent à l'écran, au même début ou non, se partagent la largeur côte à côte
 * (3 colonnes au plus sur un téléphone).
 */
```

<!-- texte: src/domain/rules/planning-move-rules.ts -->

```ts
/** Minutes since midnight of a date. */
```

Remplacer par :

```ts
/** Les minutes depuis minuit d'une date. */
```

<!-- texte: src/domain/rules/planning-move-rules.ts -->

```ts
/**
 * The hours with nothing in them, between the first and the last hour shown: each one shows
 * "Créneau disponible" and adds something at that hour when touched (as on the earlier Day view).
 */
```

Remplacer par :

```ts
/**
 * Les heures où il n'y a rien, entre la première et la dernière heure montrées : chacune montre
 * « Créneau disponible » et ajoute quelque chose à cette heure quand on la touche (comme l'ancienne vue Jour).
 */
```

<!-- texte: src/domain/rules/planning-move-rules.ts -->

```ts
/** The months of the strip of the Month view: some before and after the one shown, first days. */
```

Remplacer par :

```ts
/** Les mois de la bande de la vue Mois : quelques-uns avant et après celui montré, leurs premiers jours. */
```

<!-- texte: src/domain/rules/planning-move-rules.ts -->

```ts
/** The same day in another month, kept inside that month (31 January plus one month: 28 February). */
```

Remplacer par :

```ts
/** Le même jour dans un autre mois, gardé dans ce mois (31 janvier plus un mois : 28 février). */
```

#### `person-availability-rules.ts`

<!-- texte: src/domain/rules/person-availability-rules.ts -->

```ts
/**
 * Pure rules on the time where a person lives and when they accept to be called.
 *
 * A person has an IANA timezone and a window (days of the week, a start and an end hour) in
 * their own local time. From them the rules tell what time it is there, whether now is a good
 * moment to call, and when the next good moment starts. Only `Intl` is used, so the rules run
 * the same in the app and in the tests.
 */
```

Remplacer par :

```ts
/**
 * Règles pures sur l'heure de là où vit une personne et quand elle accepte d'être appelée.
 *
 * Une personne a un fuseau IANA et une fenêtre (des jours de la semaine, une heure de début et de
 * fin) dans sa propre heure locale. De là, les règles disent quelle heure il est chez elle, si
 * c'est un bon moment pour appeler, et quand commence le prochain bon moment. Seul `Intl` sert :
 * les règles tournent pareil dans l'appli et dans les tests.
 */
```

<!-- texte: src/domain/rules/person-availability-rules.ts -->

```ts
/** Monday to Sunday, 9:00 to 20:00: where the form starts when availability is switched on. */
```

Remplacer par :

```ts
/** Du lundi au dimanche, de 9:00 à 20:00 : là où commence le formulaire quand la disponibilité s'allume. */
```

<!-- texte: src/domain/rules/person-availability-rules.ts -->

```ts
  month: number; // 1 to 12
```

Remplacer par :

```ts
  month: number; // 1 à 12
```

<!-- texte: src/domain/rules/person-availability-rules.ts -->

```ts
  hour: number; // 0 to 23
```

Remplacer par :

```ts
  hour: number; // 0 à 23
```

<!-- texte: src/domain/rules/person-availability-rules.ts -->

```ts
  weekday: number; // 1 = Monday to 7 = Sunday
```

Remplacer par :

```ts
  weekday: number; // 1 = lundi à 7 = dimanche
```

<!-- texte: src/domain/rules/person-availability-rules.ts -->

```ts
/** The wall clock of a timezone at an instant. */
```

Remplacer par :

```ts
/** L'horloge d'un fuseau à un instant. */
```

<!-- texte: src/domain/rules/person-availability-rules.ts -->

```ts
    hour: Number(read('hour')) % 24, // Some engines write midnight as 24
```

Remplacer par :

```ts
    hour: Number(read('hour')) % 24, // Certains moteurs écrivent minuit 24
```

<!-- texte: src/domain/rules/person-availability-rules.ts -->

```ts
/** Minutes the timezone is ahead of UTC at an instant (negative when behind). */
```

Remplacer par :

```ts
/** Les minutes d'avance du fuseau sur UTC à un instant (négatif quand il est en retard). */
```

<!-- texte: src/domain/rules/person-availability-rules.ts -->

```ts
/** The instant at which the wall clock of a timezone shows the given date and time. */
```

Remplacer par :

```ts
/** L'instant où l'horloge d'un fuseau montre la date et l'heure données. */
```

<!-- texte: src/domain/rules/person-availability-rules.ts -->

```ts
  // The offset is read at a first guess, then once more at the result: it differs across a clock change
```

Remplacer par :

```ts
  // Le décalage est lu sur une première estimation, puis encore une fois sur le résultat : il change à un changement d'heure
```

<!-- texte: src/domain/rules/person-availability-rules.ts -->

```ts
/** "14:32": the time of day in a timezone, 24 hours. */
```

Remplacer par :

```ts
/** « 14:32 » : l'heure du jour dans un fuseau, sur 24 heures. */
```

<!-- texte: src/domain/rules/person-availability-rules.ts -->

```ts
/** "08:00" for 480. */
```

Remplacer par :

```ts
/** « 08:00 » pour 480. */
```

<!-- texte: src/domain/rules/person-availability-rules.ts -->

```ts
/** Reads what was stored: null for nothing, or for anything that is not a valid availability. */
```

Remplacer par :

```ts
/** Lit ce qui a été rangé : null pour rien, ou pour tout ce qui n'est pas une disponibilité valide. Ses clés JSON (days, startMinutes, endMinutes) restent. */
```

<!-- texte: src/domain/rules/person-availability-rules.ts -->

```ts
/** True when the instant falls inside the window of the person, in their local time. */
```

Remplacer par :

```ts
/** Vrai quand l'instant tombe dans la fenêtre de la personne, dans son heure locale. */
```

<!-- texte: src/domain/rules/person-availability-rules.ts -->

```ts
/**
 * The first moment, from `from` on, at which the person can be called: `from` itself when they
 * can be called then, otherwise the start of the next window. Null when no window comes within
 * the horizon (a week and a day by default).
 */
```

Remplacer par :

```ts
/**
 * Le premier moment, à partir de `depuis`, où la personne peut être appelée : `depuis` lui-même
 * quand elle peut l'être, sinon le début de la fenêtre suivante. Null quand aucune fenêtre ne vient
 * dans l'horizon (une semaine et un jour par défaut).
 */
```

<!-- texte: src/domain/rules/person-availability-rules.ts -->

```ts
    // Noon of the day avoids any clock change when stepping from a day to the next
```

Remplacer par :

```ts
    // Midi évite tout changement d'heure en passant d'un jour au suivant
```

<!-- texte: src/domain/rules/person-availability-rules.ts -->

```ts
// ─── What to show about a person ────────────────────────────────────────────────────────────
```

Remplacer par :

```ts
// ─── Ce qu'on montre d'une personne ──────────────────────────────────────────────────────────
```

<!-- texte: src/domain/rules/person-availability-rules.ts -->

```ts
/** Sunday is 7: the same numbering as the days of an availability. */
```

Remplacer par :

```ts
/** Le dimanche est 7 : la même numérotation que les jours d'une disponibilité. */
```

<!-- texte: src/domain/rules/person-availability-rules.ts -->

```ts
  weekday: number; // 1 to 7
  time: string; // "14:32"
```

Remplacer par :

```ts
  weekday: number; // 1 à 7
  time: string; // « 14:32 »
```

<!-- texte: src/domain/rules/person-availability-rules.ts -->

```ts
      /** The next opening, once in the time of the person and once in the time of the user. */
```

Remplacer par :

```ts
      /** La prochaine ouverture, une fois dans l'heure de la personne et une fois dans celle de l'utilisateur. */
```

<!-- texte: src/domain/rules/person-availability-rules.ts -->

```ts
/**
 * What to tell about a person at a given moment: their local time, and, when they gave a
 * window, whether they can be called now or when they can next be, in their time and in the
 * time of the user.
 */
```

Remplacer par :

```ts
/**
 * Ce qu'on dit d'une personne à un moment donné : son heure locale et, quand elle a donné une
 * fenêtre, si on peut l'appeler maintenant ou quand on le pourra, dans son heure et dans celle de
 * l'utilisateur.
 */
```

<!-- texte: src/domain/rules/person-availability-rules.ts -->

```ts
// ─── Planning a call ────────────────────────────────────────────────────────────────────────
```

Remplacer par :

```ts
// ─── Prévoir un appel ───────────────────────────────────────────────────────────────────────
```

<!-- texte: src/domain/rules/person-availability-rules.ts -->

```ts
  /** The zone is known but no window was given: only the time there. */
```

Remplacer par :

```ts
  /** Le fuseau est connu mais aucune fenêtre n'a été donnée : seulement l'heure là-bas. */
```

<!-- texte: src/domain/rules/person-availability-rules.ts -->

```ts
  /** The moment falls inside the window of the person. */
```

Remplacer par :

```ts
  /** Le moment tombe dans la fenêtre de la personne. */
```

<!-- texte: src/domain/rules/person-availability-rules.ts -->

```ts
  /** The moment falls outside it; `suggestion` is the next opening, or null when none is near. */
```

Remplacer par :

```ts
  /** Le moment tombe en dehors ; `suggestion` est la prochaine ouverture, ou null quand aucune n'est proche. */
```

<!-- texte: src/domain/rules/person-availability-rules.ts -->

```ts
/**
 * What to say about calling a person at a planned moment: the time it will be there and, when
 * they gave a window, whether it suits them, with the next opening to offer instead. Null when
 * nothing is known about where the person lives.
 */
```

Remplacer par :

```ts
/**
 * Ce qu'on dit d'un appel prévu à une personne : l'heure qu'il sera là-bas et, quand elle a donné
 * une fenêtre, si ça lui va, avec la prochaine ouverture à proposer à la place. Null quand on ne
 * sait rien de là où vit la personne.
 */
```

#### `form-dictation-rules.ts`

<!-- texte: src/domain/rules/form-dictation-rules.ts -->

```ts
/**
 * "Dictate everything" in the create forms (sheets 013 and 014): one spoken sentence fills and
 * touches every field it speaks of, and the title keeps only what was not understood.
 * It reuses the analysis of the quick capture (capture-rules, unchanged) for the day, the hour,
 * the person, the action and the repetition, and adds: the priority, the deadline, the time to
 * do it, "to confirm", the notes, and for a moment its place and its end. Pure: tested alone.
 */
```

Remplacer par :

```ts
/**
 * « Tout dicter » dans les formulaires de création (fiches 013 et 014) : une phrase dite remplit et
 * touche chaque champ dont elle parle, et le titre ne garde que ce qui n'a pas été compris.
 * Elle reprend l'analyse de la capture rapide (regles-capture) pour le jour, l'heure, la personne,
 * l'action et la répétition, et ajoute : la priorité, l'échéance, le temps pour le faire, « à
 * confirmer », les notes, et pour un moment son lieu et sa fin. Pur : testé seul.
 */
```

<!-- texte: src/domain/rules/form-dictation-rules.ts -->

```ts
/** A moment without a said end lasts one hour. */
```

Remplacer par :

```ts
/** Un moment sans fin dite dure une heure. */
```

<!-- texte: src/domain/rules/form-dictation-rules.ts -->

```ts
/** The choices of "Time to do it" in the form; a said time takes the nearest one. */
```

Remplacer par :

```ts
/** Les choix de « Temps pour le faire » dans le formulaire ; un temps dit prend le plus proche. */
```

<!-- texte: src/domain/rules/form-dictation-rules.ts -->

```ts
  /** 'YYYY-MM-DD', or undefined when no day is said and nothing rings. */
```

Remplacer par :

```ts
  /** 'AAAA-MM-JJ', ou undefined quand aucun jour n'est dit et que rien ne sonne. */
```

<!-- texte: src/domain/rules/form-dictation-rules.ts -->

```ts
  /** The words of the sentence it came from, taken out of the title. */
```

Remplacer par :

```ts
  /** Les mots de la phrase d'où il vient, retirés du titre. */
```

<!-- texte: src/domain/rules/form-dictation-rules.ts -->

```ts
/** The start and the end of a word, accented letters included (\b does not know them). */
```

Remplacer par :

```ts
/** Le début et la fin d'un mot, lettres accentuées comprises (\b ne les connaît pas). */
```

<!-- texte: src/domain/rules/form-dictation-rules.ts -->

```ts
/** An hour of the day is said: "18h", "8:30", "7pm", "ce soir", "dans 2 heures"… */
```

Remplacer par :

```ts
/** Une heure du jour est dite : « 18h », « 8:30 », « 7pm », « ce soir », « dans 2 heures »… */
```

<!-- texte: src/domain/rules/form-dictation-rules.ts -->

```ts
/** Today is said, so "Today" is chosen even without an alert. */
```

Remplacer par :

```ts
/** Aujourd'hui est dit : « Aujourd'hui » est donc choisi même sans alerte. */
```

<!-- texte: src/domain/rules/form-dictation-rules.ts -->

```ts
/** Words that may belong to a date; a run of them is a date only with an anchor below. */
```

Remplacer par :

```ts
/** Des mots qui peuvent appartenir à une date ; une suite d'entre eux n'est une date qu'avec une ancre ci-dessous. */
```

<!-- texte: src/domain/rules/form-dictation-rules.ts -->

```ts
/** Where a place stops: a day, an hour, a length, or a punctuation mark. */
```

Remplacer par :

```ts
/** Où s'arrête un lieu : un jour, une heure, une durée, ou un signe de ponctuation. */
```

<!-- texte: src/domain/rules/form-dictation-rules.ts -->

```ts
/** Checked in this order: "pas urgent" is low before "urgent" is urgent, "assez urgent" is high. */
```

Remplacer par :

```ts
/** Essayés dans cet ordre : « pas urgent » est basse avant qu'« urgent » soit urgente, « assez urgent » est haute. */
```

<!-- texte: src/domain/rules/form-dictation-rules.ts -->

```ts
/** The place said in a sentence, with a capital letter, or undefined. */
```

Remplacer par :

```ts
/** Le lieu dit dans une phrase, avec une majuscule, ou undefined. */
```

<!-- texte: src/domain/rules/form-dictation-rules.ts -->

```ts
/** The priority said, or undefined: the form then keeps Normal. */
```

Remplacer par :

```ts
/** La priorité dite, ou undefined : le formulaire garde alors Normale. */
```

<!-- texte: src/domain/rules/form-dictation-rules.ts -->

```ts
/** "avant vendredi", "au plus tard le 12 décembre", "due tomorrow": a deadline, when what follows is a date. */
```

Remplacer par :

```ts
/** « avant vendredi », « au plus tard le 12 décembre », « due tomorrow » : une échéance, quand ce qui suit est une date. */
```

<!-- texte: src/domain/rules/form-dictation-rules.ts -->

```ts
/** The end of a moment: a length or an end hour said, else one hour after the start. */
```

Remplacer par :

```ts
/** La fin d'un moment : une durée ou une heure de fin dite, sinon une heure après le début. */
```

<!-- texte: src/domain/rules/form-dictation-rules.ts -->

```ts
/** Takes out the runs of date words that hold a real date ("le lundi 30 novembre", "demain"). */
```

Remplacer par :

```ts
/** Retire les suites de mots de date qui tiennent une vraie date (« le lundi 30 novembre », « demain »). */
```

<!-- texte: src/domain/rules/form-dictation-rules.ts -->

```ts
/**
 * A day is really said: a day or month name, "demain", "le 12", "dans 3 jours", today. The quick capture
 * proposes tomorrow on its own once 9:00 has passed: that is not a day said.
 */
```

Remplacer par :

```ts
/**
 * Un jour est vraiment dit : un nom de jour ou de mois, « demain », « le 12 », « dans 3 jours »,
 * aujourd'hui. La capture rapide propose demain d'elle-même une fois 9:00 passé : ce n'est pas un jour dit.
 */
```

<!-- texte: src/domain/rules/form-dictation-rules.ts -->

```ts
/** The title: the sentence without what was understood; the whole sentence if nothing is left. */
```

Remplacer par :

```ts
/** Le titre : la phrase sans ce qui a été compris ; toute la phrase s'il ne reste rien. */
```

<!-- texte: src/domain/rules/form-dictation-rules.ts -->

```ts
  // The day, the hour and the repetition are read without the deadline, the length and the notes
```

Remplacer par :

```ts
  // Le jour, l'heure et la répétition sont lus sans l'échéance, la durée et les notes
```

<!-- texte: src/domain/rules/form-dictation-rules.ts -->

```ts
  // The start is read without the length ("pendant 2h" is not 02:00) and without the notes
```

Remplacer par :

```ts
  // Le début est lu sans la durée (« pendant 2h » n'est pas 02:00) et sans les notes
```

#### `capture-rules.ts`

<!-- texte: src/domain/rules/capture-rules.ts -->

```ts
  /** A task when the text describes something to do without an hour, a reminder otherwise. */
```

Remplacer par :

```ts
  /** Une tâche quand le texte décrit une chose à faire sans heure, un rappel sinon. */
```

<!-- texte: src/domain/rules/capture-rules.ts -->

```ts
  /** "tous les lundis", "every day"...: the reminder repeats. */
```

Remplacer par :

```ts
  /** « tous les lundis », « every day »… : le rappel se répète. */
```

<!-- texte: src/domain/rules/capture-rules.ts -->

```ts
// Letters of French words, accents included: \b of JavaScript sees "é" as a separator, so
// "café" or "André" never matched with it
```

Remplacer par :

```ts
// Les lettres des mots français, accents compris : le \b de JavaScript voit « é » comme un
// séparateur, donc « café » ou « André » ne se trouvaient jamais avec lui
```

<!-- texte: src/domain/rules/capture-rules.ts -->

```ts
/** The pattern as whole words: neither preceded nor followed by a letter, accented or not. */
```

Remplacer par :

```ts
/** Le motif en mots entiers : ni précédé ni suivi d'une lettre, accentuée ou non. */
```

<!-- texte: src/domain/rules/capture-rules.ts -->

```ts
/** The groups of the first match of the pattern as whole words, or null. */
```

Remplacer par :

```ts
/** Les groupes du premier résultat du motif en mots entiers, ou null. */
```

<!-- texte: src/domain/rules/capture-rules.ts -->

```ts
/** That day and month, this year, or next year when already past. Null when it does not exist. */
```

Remplacer par :

```ts
/** Ce jour et ce mois, cette année, ou l'an prochain s'il est déjà passé. Null quand il n'existe pas. */
```

<!-- texte: src/domain/rules/capture-rules.ts -->

```ts
  /** An exact instant ("dans 2 heures"): the hour is known too. */
```

Remplacer par :

```ts
  /** Un instant exact (« dans 2 heures ») : l'heure est connue aussi. */
```

<!-- texte: src/domain/rules/capture-rules.ts -->

```ts
/** "dans 2 heures", "in 30 min", "dans 3 jours", "in a week"... */
```

Remplacer par :

```ts
/** « dans 2 heures », « in 30 min », « dans 3 jours », « in a week »… */
```

<!-- texte: src/domain/rules/capture-rules.ts -->

```ts
/** "12/11", "12/11/2026", "12 novembre", "november 12", "le 12", "on the 12th". */
```

Remplacer par :

```ts
/** « 12/11 », « 12/11/2026 », « 12 novembre », « november 12 », « le 12 », « on the 12th ». */
```

<!-- texte: src/domain/rules/capture-rules.ts -->

```ts
  // The days of "tous les lundis" are the repetition, not a date
```

Remplacer par :

```ts
  // Les jours de « tous les lundis » sont la répétition, pas une date
```

<!-- texte: src/domain/rules/capture-rules.ts -->

```ts
/** An hour given in the text: "19h", "19h30", "19:30", "6pm", "6:30 pm", "noon". */
```

Remplacer par :

```ts
/** Une heure donnée dans le texte : « 19h », « 19h30 », « 19:30 », « 6pm », « 6:30 pm », « noon ». */
```

<!-- texte: src/domain/rules/capture-rules.ts -->

```ts
  // Before "midi", which "après-midi" contains
```

Remplacer par :

```ts
  // Avant « midi », que contient « après-midi »
```

<!-- texte: src/domain/rules/capture-rules.ts -->

```ts
    // Every day named in the text: "tous les lundis et jeudis"
```

Remplacer par :

```ts
    // Chaque jour nommé dans le texte : « tous les lundis et jeudis »
```

<!-- texte: src/domain/rules/capture-rules.ts -->

```ts
 * Both languages are read at once; `language` only decides how "12/11" is read (day first in
 * French, month first in English).
```

Remplacer par :

```ts
 * Les deux langues sont lues à la fois ; `language` décide seulement comment se lit « 12/11 » (le
 * jour d'abord en français, le mois d'abord en anglais).
```

<!-- texte: src/domain/rules/capture-rules.ts -->

```ts
  // Date: a relative moment first ("dans 2 heures" holds a "h" that is not an hour of the day),
  // then a calendar date, then a named day
```

Remplacer par :

```ts
  // La date : un moment relatif d'abord (« dans 2 heures » contient un « h » qui n'est pas une heure
  // du jour), puis une date du calendrier, puis un jour nommé
```

<!-- texte: src/domain/rules/capture-rules.ts -->

```ts
  // The relative part is left out of the hour search: "dans 2h" is not 02:00
```

Remplacer par :

```ts
  // La partie relative est laissée hors de la recherche de l'heure : « dans 2h » n'est pas 02:00
```

<!-- texte: src/domain/rules/capture-rules.ts -->

```ts
  // A thing to do without an hour nor repetition is a task of the day, not a reminder
```

Remplacer par :

```ts
  // Une chose à faire sans heure ni répétition est une tâche du jour, pas un rappel
```

<!-- texte: src/domain/rules/capture-rules.ts -->

```ts
    // First day of the repetition, today included while its hour is still ahead
```

Remplacer par :

```ts
    // Le premier jour de la répétition, aujourd'hui compris tant que son heure est encore devant
```

<!-- texte: src/domain/rules/capture-rules.ts -->

```ts
    // No day given and the hour already passed today: the next one, rather than a time in the past
```

Remplacer par :

```ts
    // Pas de jour donné et l'heure déjà passée aujourd'hui : la suivante, plutôt qu'une heure passée
```

### Étape 1 bis — Les lignes écrites avec les noms finaux

Ces objets sont écrits à la main (attendus des tests, objets passés en entier) : le compilateur ne les relie pas au type renommé. La copie d'essai les a montrés ; ils sont écrits ici déjà traduits.

#### `__tests__/planning-move-rules.test.ts`

<!-- texte: src/domain/rules/__tests__/planning-move-rules.test.ts -->

```ts
    expect(monthGridRange(new Date(2026, 10, 1))).toEqual({ from: '2026-10-26', to: '2026-12-06' });
```

Remplacer par :

```ts
    expect(plageGrilleMois(new Date(2026, 10, 1))).toEqual({ depuis: '2026-10-26', jusqua: '2026-12-06' });
```

<!-- texte: src/domain/rules/__tests__/planning-move-rules.test.ts -->

```ts
    expect(dayDots(['a', 'b', 'c', 'd', 'e'])).toEqual({ dots: ['a', 'b', 'c'], more: 2 });
    expect(dayDots(['a'])).toEqual({ dots: ['a'], more: 0 });
```

Remplacer par :

```ts
    expect(pointsJour(['a', 'b', 'c', 'd', 'e'])).toEqual({ points: ['a', 'b', 'c'], enPlus: 2 });
    expect(pointsJour(['a'])).toEqual({ points: ['a'], enPlus: 0 });
```

<!-- texte: src/domain/rules/__tests__/planning-move-rules.test.ts -->

```ts
    expect(dayHours([])).toEqual({ first: 7, last: 22 });
    expect(dayHours([{ startMin: 6 * 60 + 30, endMin: 23 * 60 + 10 }])).toEqual({ first: 6, last: 24 });
```

Remplacer par :

```ts
    expect(heuresJour([])).toEqual({ premier: 7, dernier: 22 });
    expect(heuresJour([{ startMin: 6 * 60 + 30, endMin: 23 * 60 + 10 }])).toEqual({ premier: 6, dernier: 24 });
```

<!-- texte: src/domain/rules/__tests__/planning-move-rules.test.ts -->

```ts
    expect(byId.a).toMatchObject({ top: 128, column: 0, columns: 2 });
    expect(byId.b).toMatchObject({ column: 1, columns: 2 });
    expect(byId.c).toMatchObject({ top: 320, column: 0, columns: 1, height: 46 });
```

Remplacer par :

```ts
    expect(byId.a).toMatchObject({ top: 128, colonne: 0, colonnes: 2 });
    expect(byId.b).toMatchObject({ colonne: 1, colonnes: 2 });
    expect(byId.c).toMatchObject({ top: 320, colonne: 0, colonnes: 1, height: 46 });
```

#### `__tests__/person-availability-rules.test.ts`

<!-- texte: src/domain/rules/__tests__/person-availability-rules.test.ts -->

```ts
    expect(zonedParts(MONDAY_NOON_UTC, NEW_YORK)).toEqual({ year: 2026, month: 1, day: 5, hour: 7, minute: 0, weekday: 1 });
    expect(zonedParts(MONDAY_NOON_UTC, PARIS)).toMatchObject({ hour: 13, weekday: 1 });
    expect(zonedParts(MONDAY_NOON_UTC, ABIDJAN)).toMatchObject({ hour: 12, weekday: 1 });
```

Remplacer par :

```ts
    expect(partiesFuseau(MONDAY_NOON_UTC, NEW_YORK)).toEqual({ annee: 2026, mois: 1, jour: 5, heure: 7, minute: 0, jourSemaine: 1 });
    expect(partiesFuseau(MONDAY_NOON_UTC, PARIS)).toMatchObject({ heure: 13, jourSemaine: 1 });
    expect(partiesFuseau(MONDAY_NOON_UTC, ABIDJAN)).toMatchObject({ heure: 12, jourSemaine: 1 });
```

<!-- texte: src/domain/rules/__tests__/person-availability-rules.test.ts -->

```ts
    expect(zonedParts(instant, TOKYO)).toMatchObject({ day: 6, hour: 5, weekday: 2 });
    expect(zonedParts(instant, NEW_YORK)).toMatchObject({ day: 5, hour: 15, weekday: 1 });
```

Remplacer par :

```ts
    expect(partiesFuseau(instant, TOKYO)).toMatchObject({ jour: 6, heure: 5, jourSemaine: 2 });
    expect(partiesFuseau(instant, NEW_YORK)).toMatchObject({ jour: 5, heure: 15, jourSemaine: 1 });
```

<!-- texte: src/domain/rules/__tests__/person-availability-rules.test.ts -->

```ts
      kind: 'local-time-only',
      localTime: '07:00',
      weekday: 1,
```

Remplacer par :

```ts
      sorte: 'local-time-only',
      heureLocale: '07:00',
      jourSemaine: 1,
```

<!-- texte: src/domain/rules/__tests__/person-availability-rules.test.ts -->

```ts
    expect(state).toEqual({ kind: 'available', localTime: '11:00', weekday: 1, untilTime: '20:00' });
```

Remplacer par :

```ts
    expect(state).toEqual({ sorte: 'available', heureLocale: '11:00', jourSemaine: 1, heureFin: '20:00' });
```

<!-- texte: src/domain/rules/__tests__/person-availability-rules.test.ts -->

```ts
      kind: 'unavailable',
      localTime: '07:00',
      weekday: 1,
      next: { there: { weekday: 1, time: '09:00' }, here: { weekday: 1, time: '15:00' }, sameDay: true },
```

Remplacer par :

```ts
      sorte: 'unavailable',
      heureLocale: '07:00',
      jourSemaine: 1,
      prochain: { laBas: { jourSemaine: 1, horaire: '09:00' }, ici: { jourSemaine: 1, horaire: '15:00' }, memeJour: true },
```

<!-- texte: src/domain/rules/__tests__/person-availability-rules.test.ts -->

```ts
    expect(state.next.there).toEqual({ weekday: 1, time: '09:00' });
    expect(state.next.here).toEqual({ weekday: 1, time: '15:00' });
```

Remplacer par :

```ts
    expect(state.prochain.laBas).toEqual({ jourSemaine: 1, horaire: '09:00' });
    expect(state.prochain.ici).toEqual({ jourSemaine: 1, horaire: '15:00' });
```

<!-- texte: src/domain/rules/__tests__/person-availability-rules.test.ts -->

```ts
    expect(callAdvice({ timezone: NEW_YORK }, MONDAY_NOON_UTC, PARIS)).toEqual({ kind: 'info', localTime: '07:00' });
```

Remplacer par :

```ts
    expect(conseilAppel({ timezone: NEW_YORK }, MONDAY_NOON_UTC, PARIS)).toEqual({ sorte: 'info', heureLocale: '07:00' });
```

<!-- texte: src/domain/rules/__tests__/person-availability-rules.test.ts -->

```ts
    expect(callAdvice(mom, at, PARIS)).toEqual({ kind: 'inside', localTime: '13:00' });
```

Remplacer par :

```ts
    expect(conseilAppel(mom, at, PARIS)).toEqual({ sorte: 'inside', heureLocale: '13:00' });
```

<!-- texte: src/domain/rules/__tests__/person-availability-rules.test.ts -->

```ts
    expect(advice.suggestion?.there).toEqual({ weekday: 1, time: '09:00' });
    expect(advice.suggestion?.here).toEqual({ weekday: 1, time: '15:00' });
```

Remplacer par :

```ts
    expect(advice.suggestion?.laBas).toEqual({ jourSemaine: 1, horaire: '09:00' });
    expect(advice.suggestion?.ici).toEqual({ jourSemaine: 1, horaire: '15:00' });
```

#### `__tests__/form-dictation-rules.test.ts`

<!-- texte: src/domain/rules/__tests__/form-dictation-rules.test.ts -->

```ts
    expect(fill).toMatchObject({
      title: 'Appeler Paul',
      day: '2026-11-24',
      alert: true,
      time: { hour: 18, minute: 0 },
      actionType: 'CALL',
      personId: 'p1',
    });
  });

  it('fills the example of the study: a day, an hour and the highest priority', () => {
    const fill = todoFromSentence('Aller à la maison à 18h le lundi 30 novembre, priorité max', [], now);
    expect(fill).toMatchObject({ title: 'Aller à la maison', day: '2026-11-30', alert: true, priority: 'URGENT' });
    expect(fill.time).toEqual({ hour: 18, minute: 0 });
  });

  it('leaves a thing without a day nor an hour as it is', () => {
    expect(todoFromSentence('Acheter du pain', [], now)).toMatchObject({
      title: 'Acheter du pain',
      day: undefined,
      alert: false,
      priority: 'NORMAL',
    });
  });

  it('keeps a day said without an hour, without an alert', () => {
    expect(todoFromSentence('Réviser le dossier vendredi', [], now)).toMatchObject({
      title: 'Réviser le dossier',
      day: '2026-11-27',
      alert: false,
    });
  });

  it('repeats, rings and hears "urgent" in "tous les jours à 8h, urgent"', () => {
    expect(todoFromSentence('Prendre mes médicaments tous les jours à 8h, urgent', [], now)).toMatchObject({
      title: 'Prendre mes médicaments',
      alert: true,
      recurrence: 'DAILY',
      priority: 'URGENT',
    });
  });

  it('reads a deadline, a length, a low priority and a note in one sentence', () => {
    const fill = todoFromSentence(
      'Rapport à rendre avant vendredi, ça prend 40 min, pas urgent, note : demander les chiffres à Marc',
      [],
      now
    );
    expect(fill).toMatchObject({
      title: 'Rapport à rendre',
      dueDate: '2026-11-27',
      estimatedMinutes: 45,
      priority: 'LOW',
      notes: 'Demander les chiffres à Marc',
      alert: false,
      day: undefined,
    });
  });

  it('rings until confirmed for "insiste", and does not take "ça prend 2h" for an hour', () => {
    expect(todoFromSentence('Payer le loyer ce soir, insiste', [], now)).toMatchObject({
      title: 'Payer le loyer',
      alert: true,
      confirm: true,
    });
    expect(todoFromSentence('Ranger le garage, ça prend 2h', [], now)).toMatchObject({ alert: false, estimatedMinutes: 120 });
  });

  it('keeps a number that is not a date, and ignores "avant de partir"', () => {
    expect(todoFromSentence('Acheter 3 baguettes avant de partir', [], now)).toMatchObject({
      title: 'Acheter 3 baguettes avant de partir',
      dueDate: undefined,
    });
  });
});

describe('the priority said', () => {
  it('knows the words for each level, in the right order', () => {
    expect(priorityOf('situation très très urgente')?.value).toBe('URGENT');
    expect(priorityOf('priorité maximale')?.value).toBe('URGENT');
    expect(priorityOf('assez urgent')?.value).toBe('HIGH');
    expect(priorityOf('c’est important')?.value).toBe('HIGH');
    expect(priorityOf('pas pressé')?.value).toBe('LOW');
    expect(priorityOf('not urgent')?.value).toBe('LOW');
    expect(priorityOf('Acheter du pain')).toBeUndefined();
  });
});

describe('dictating a moment', () => {
  it('finds the title, place, start and end of "Dîner chez Léa samedi à 19h pendant 2h"', () => {
    const fill = momentFromSentence('Dîner chez Léa samedi à 19h pendant 2h', [], now);
    expect(fill.title).toBe('Dîner');
    expect(fill.place).toBe('Chez Léa');
    expect([...ymd(fill.start), fill.start.getHours()]).toEqual([2026, 11, 28, 19]);
    expect([fill.end.getHours(), fill.end.getMinutes()]).toEqual([21, 0]);
  });

  it('reads "à la mairie", "jusqu’à 11h30" and a note', () => {
    const fill = momentFromSentence('Réunion à la mairie demain à 10h jusqu’à 11h30, note : apporter le dossier', [], now);
    expect(fill).toMatchObject({ title: 'Réunion', place: 'La mairie', notes: 'Apporter le dossier' });
    expect([fill.start.getHours(), fill.end.getHours(), fill.end.getMinutes()]).toEqual([10, 11, 30]);
```

Remplacer par :

```ts
    expect(fill).toMatchObject({
      title: 'Appeler Paul',
      jour: '2026-11-24',
      alerte: true,
      horaire: { hour: 18, minute: 0 },
      actionType: 'CALL',
      personId: 'p1',
    });
  });

  it('fills the example of the study: a day, an hour and the highest priority', () => {
    const fill = aFaireDepuisPhrase('Aller à la maison à 18h le lundi 30 novembre, priorité max', [], now);
    expect(fill).toMatchObject({ title: 'Aller à la maison', jour: '2026-11-30', alerte: true, priority: 'URGENT' });
    expect(fill.horaire).toEqual({ hour: 18, minute: 0 });
  });

  it('leaves a thing without a day nor an hour as it is', () => {
    expect(aFaireDepuisPhrase('Acheter du pain', [], now)).toMatchObject({
      title: 'Acheter du pain',
      jour: undefined,
      alerte: false,
      priority: 'NORMAL',
    });
  });

  it('keeps a day said without an hour, without an alert', () => {
    expect(aFaireDepuisPhrase('Réviser le dossier vendredi', [], now)).toMatchObject({
      title: 'Réviser le dossier',
      jour: '2026-11-27',
      alerte: false,
    });
  });

  it('repeats, rings and hears "urgent" in "tous les jours à 8h, urgent"', () => {
    expect(aFaireDepuisPhrase('Prendre mes médicaments tous les jours à 8h, urgent', [], now)).toMatchObject({
      title: 'Prendre mes médicaments',
      alerte: true,
      recurrence: 'DAILY',
      priority: 'URGENT',
    });
  });

  it('reads a deadline, a length, a low priority and a note in one sentence', () => {
    const fill = aFaireDepuisPhrase(
      'Rapport à rendre avant vendredi, ça prend 40 min, pas urgent, note : demander les chiffres à Marc',
      [],
      now
    );
    expect(fill).toMatchObject({
      title: 'Rapport à rendre',
      dueDate: '2026-11-27',
      estimatedMinutes: 45,
      priority: 'LOW',
      notes: 'Demander les chiffres à Marc',
      alerte: false,
      jour: undefined,
    });
  });

  it('rings until confirmed for "insiste", and does not take "ça prend 2h" for an hour', () => {
    expect(aFaireDepuisPhrase('Payer le loyer ce soir, insiste', [], now)).toMatchObject({
      title: 'Payer le loyer',
      alerte: true,
      aConfirmer: true,
    });
    expect(aFaireDepuisPhrase('Ranger le garage, ça prend 2h', [], now)).toMatchObject({ alerte: false, estimatedMinutes: 120 });
  });

  it('keeps a number that is not a date, and ignores "avant de partir"', () => {
    expect(aFaireDepuisPhrase('Acheter 3 baguettes avant de partir', [], now)).toMatchObject({
      title: 'Acheter 3 baguettes avant de partir',
      dueDate: undefined,
    });
  });
});

describe('the priority said', () => {
  it('knows the words for each level, in the right order', () => {
    expect(prioriteDe('situation très très urgente')?.valeur).toBe('URGENT');
    expect(prioriteDe('priorité maximale')?.valeur).toBe('URGENT');
    expect(prioriteDe('assez urgent')?.valeur).toBe('HIGH');
    expect(prioriteDe('c’est important')?.valeur).toBe('HIGH');
    expect(prioriteDe('pas pressé')?.valeur).toBe('LOW');
    expect(prioriteDe('not urgent')?.valeur).toBe('LOW');
    expect(prioriteDe('Acheter du pain')).toBeUndefined();
  });
});

describe('dictating a moment', () => {
  it('finds the title, place, start and end of "Dîner chez Léa samedi à 19h pendant 2h"', () => {
    const fill = momentDepuisPhrase('Dîner chez Léa samedi à 19h pendant 2h', [], now);
    expect(fill.title).toBe('Dîner');
    expect(fill.lieu).toBe('Chez Léa');
    expect([...ymd(fill.debut), fill.debut.getHours()]).toEqual([2026, 11, 28, 19]);
    expect([fill.fin.getHours(), fill.fin.getMinutes()]).toEqual([21, 0]);
  });

  it('reads "à la mairie", "jusqu’à 11h30" and a note', () => {
    const fill = momentDepuisPhrase('Réunion à la mairie demain à 10h jusqu’à 11h30, note : apporter le dossier', [], now);
    expect(fill).toMatchObject({ title: 'Réunion', lieu: 'La mairie', notes: 'Apporter le dossier' });
    expect([fill.debut.getHours(), fill.fin.getHours(), fill.fin.getMinutes()]).toEqual([10, 11, 30]);
```

#### `__tests__/focus-clock-rules.test.ts`

<!-- texte: src/domain/rules/__tests__/focus-clock-rules.test.ts -->

```ts
    const paused = { ...running(), state: 'paused' as const };
```

Remplacer par :

```ts
    const paused = { ...running(), etat: 'paused' as const };
```

#### `__tests__/focus-rules.test.ts`

<!-- texte: src/domain/rules/__tests__/focus-rules.test.ts -->

```ts
        state: 'completed' as const,
        remainingSeconds: 0,
```

Remplacer par :

```ts
        etat: 'completed' as const,
        secondesRestantes: 0,
```

<!-- texte: src/domain/rules/__tests__/focus-rules.test.ts -->

```ts
        state: 'running' as const,
        remainingSeconds: 1,
```

Remplacer par :

```ts
        etat: 'running' as const,
        secondesRestantes: 1,
```

#### `__tests__/sound-rules.test.ts`

<!-- texte: src/domain/rules/__tests__/sound-rules.test.ts -->

```ts
    const noTones = { ...DEFAULT_SOUND_PREFS, momentTones: false };
```

Remplacer par :

```ts
    const noTones = { ...PREFS_SONS_DEFAUT, tonsMoments: false };
```

<!-- texte: src/domain/rules/__tests__/sound-rules.test.ts -->

```ts
    const prefs = { discreet: 'none', normal: 'crystal', alarm: 'wake', momentTones: true } as const;
```

Remplacer par :

```ts
    const prefs = { discreet: 'none', normal: 'crystal', alarm: 'wake', tonsMoments: true } as const;
```

<!-- texte: src/domain/rules/__tests__/sound-rules.test.ts -->

```ts
    expect(soundPrefsOf('discreet=none;normal=drop;alarm=march;tones=0')).toEqual({ discreet: 'none', normal: 'drop', alarm: 'march', momentTones: false });
```

Remplacer par :

```ts
    expect(prefsSonsDe('discreet=none;normal=drop;alarm=march;tones=0')).toEqual({ discreet: 'none', normal: 'drop', alarm: 'march', tonsMoments: false });
```

<!-- texte: src/domain/rules/__tests__/sound-rules.test.ts -->

```ts
    const prefs = { discreet: 'soft', normal: 'crystal', alarm: 'dawn', momentTones: true } as const;
```

Remplacer par :

```ts
    const prefs = { discreet: 'soft', normal: 'crystal', alarm: 'dawn', tonsMoments: true } as const;
```

<!-- texte: src/domain/rules/__tests__/sound-rules.test.ts -->

```ts
      devices: { alarm: { kind: 'music' as const, uri: 'content://media/audio/42', name: 'Mon titre; 2|bis' } },
```

Remplacer par :

```ts
      sonsTelephone: { alarm: { sorte: 'music' as const, uri: 'content://media/audio/42', name: 'Mon titre; 2|bis' } },
```

<!-- texte: src/domain/rules/__tests__/sound-rules.test.ts -->

```ts
    const song = { kind: 'music' as const, uri: 'content://media/audio/7', name: 'Chanson' };
```

Remplacer par :

```ts
    const song = { sorte: 'music' as const, uri: 'content://media/audio/7', name: 'Chanson' };
```

<!-- texte: src/domain/rules/__tests__/sound-rules.test.ts -->

```ts
    const prefs = { ...DEFAULT_SOUND_PREFS, devices: { normal: song, discreet: song } };
```

Remplacer par :

```ts
    const prefs = { ...PREFS_SONS_DEFAUT, sonsTelephone: { normal: song, discreet: song } };
```

#### `src/__tests__/item-forms.test.ts`

<!-- texte: src/__tests__/item-forms.test.ts -->

```ts
    expect(focusMinutesForTask(15)).toEqual({ durationMinutes: 15, selectionMode: 'preset' });
    expect(focusMinutesForTask(45)).toEqual({ durationMinutes: 45, selectionMode: 'custom' });
  });

  it('keeps 25 minutes for a task without a time', () => {
    expect(focusMinutesForTask(undefined)).toEqual({ durationMinutes: 25, selectionMode: 'preset' });
    expect(focusMinutesForTask(Number(''))).toEqual({ durationMinutes: 25, selectionMode: 'preset' });
    expect(focusMinutesForTask(Number(undefined))).toEqual({ durationMinutes: 25, selectionMode: 'preset' });
  });

  it('keeps the timer within what Focus allows', () => {
    expect(focusMinutesForTask(180)).toEqual({ durationMinutes: 120, selectionMode: 'custom' });
```

Remplacer par :

```ts
    expect(minutesFocusPourTache(15)).toEqual({ dureeMinutes: 15, modeChoix: 'preset' });
    expect(minutesFocusPourTache(45)).toEqual({ dureeMinutes: 45, modeChoix: 'custom' });
  });

  it('keeps 25 minutes for a task without a time', () => {
    expect(minutesFocusPourTache(undefined)).toEqual({ dureeMinutes: 25, modeChoix: 'preset' });
    expect(minutesFocusPourTache(Number(''))).toEqual({ dureeMinutes: 25, modeChoix: 'preset' });
    expect(minutesFocusPourTache(Number(undefined))).toEqual({ dureeMinutes: 25, modeChoix: 'preset' });
  });

  it('keeps the timer within what Focus allows', () => {
    expect(minutesFocusPourTache(180)).toEqual({ dureeMinutes: 120, modeChoix: 'custom' });
```

#### `__tests__/reminder-notification-rules.test.ts`

<!-- texte: src/domain/rules/__tests__/reminder-notification-rules.test.ts -->

```ts
      reminder: reminder({ id: `r${index}`, scheduledAt: `2026-06-${16 + index}T08:00:00.000Z` }),
      rule: DAILY,
```

Remplacer par :

```ts
      rappel: reminder({ id: `r${index}`, scheduledAt: `2026-06-${16 + index}T08:00:00.000Z` }),
      regle: DAILY,
```

### Étape 2 — Les noms

<!-- noms: src/domain/rules/invite-rules.ts -->

| ancien | nouveau |
|---|---|
| INVITE_SCHEME_PREFIX | PREFIXE_LIEN_INVITATION |
| InviteKind | SorteInvitation |
| Invite | Invitation |
| kind | sorte |
| day | jour |
| at | instant |
| start | debut |
| end | fin |
| place | lieu |
| from | expediteur |
| INVITE_LIMITS | LIMITES_INVITATION |
| KEYS | CLES |
| inviteLink | lienInvitation |
| invite | invitation |
| parts | parties |
| field | champ |
| clip | couper |
| value | valeur |
| text | texte |
| validIso | isoValide |
| time | temps |
| parseInviteParams | lireParametresInvitation |
| params | parametres |
| read | lire |
| key | cle |
| findInvite | trouverInvitation |
| query | requete |
| pair | paire |
| cut | coupure |
| inviteWhen | quandInvitation |
| clock | horloge |
| sameDay | memeJour |
| inviteMessage | messageInvitation |
| when | quand |
| head | entete |
| lines | lignes |
| line | ligne |
| InviteStatus | StatutInvitation |
| nextInviteStatus | statutInvitationSuivant |
| inviteStatusOf | statutInvitationDe |
| receivedKind | sorteRecue |
| now | maintenant |
| senderAmong | expediteurParmi |
| people | personnes |
| plain | simplifier |
| wanted | cherche |
| person | personne |

<!-- noms: src/domain/rules/reminder-notification-rules.ts -->

| ancien | nouveau |
|---|---|
| MAX_RECURRING_OCCURRENCES | MAX_OCCURRENCES_REPETEES |
| CONFIRMATION_REPEATS | REPETITIONS_CONFIRMATION |
| CONFIRMATION_INTERVAL_MINUTES | INTERVALLE_CONFIRMATION_MINUTES |
| MAX_SCHEDULED_REMINDERS | MAX_RAPPELS_PREVUS |
| REMINDER_IDENTIFIER_PREFIX | PREFIXE_ID_RAPPEL |
| ACTIVE_STATUSES | STATUTS_ACTIFS |
| PlannedReminderNotification | NotifRappelPrevue |
| ReminderToPlan | RappelAPrevoir |
| reminder | rappel |
| rule | regle |
| occurrencesOf | occurrencesDe |
| now | maintenant |
| isFuture | estFutur |
| current | courante |
| limit | limite |
| levelAndInsistOf | niveauEtInsistance |
| at | instant |
| quietHours | heuresCalmes |
| defaults | parDefaut |
| levelOfReminder | niveauDuRappel |
| bodyOf | corpsDe |
| confirmationRepeats | repetitionsConfirmation |
| item | element |
| anchors | ancres |
| next | suivante |
| repeats | repetitions |
| anchor | ancre |
| turn | tour |
| planReminderNotifications | prevoirNotifsRappels |
| items | elements |
| active | actifs |
| planned | prevues |
| REMINDER_CATEGORY_ID | ID_CATEGORIE_RAPPEL |
| REMINDER_ACTION_COMPLETE | ACTION_RAPPEL_FAIT |
| REMINDER_ACTION_SNOOZE | ACTION_RAPPEL_REPORT |
| REMINDER_ACTION_SNOOZE_MINUTES | ACTION_RAPPEL_REPORT_MINUTES |
| REMINDER_ACTION_TASK | TACHE_ACTIONS_RAPPEL |
| ReminderNotificationAction | ActionNotifRappel |
| notificationActionFor | actionNotifPour |
| actionIdentifier | idAction |
| notificationRoute | routeNotif |

<!-- noms: src/domain/rules/habit-rules.ts -->

| ancien | nouveau |
|---|---|
| HabitRhythm | RythmeHabitude |
| WEEK_OPTIONS | OPTIONS_SEMAINE |
| weekDays | joursSemaine |
| weekStart | debutSemaine |
| weekResult | bilanSemaine |
| completedDates | datesFaites |
| rhythm | rythme |
| done | faites |
| reached | atteinte |
| createdOn | creeeLe |
| day | jour |
| target | cible |
| weeklyCurrentStreak | serieHebdoActuelle |
| completions | realisations |
| now | maintenant |
| createdWeek | semaineCreation |
| thisWeek | cetteSemaine |
| streak | serie |
| week | semaine |
| result | resultat |
| weeklyBestStreak | meilleureSerieHebdo |
| best | meilleure |
| current | actuelle |
| isDayPaused | jourEnPause |
| start | debut |
| end | fin |
| dayStr | jourTexte |
| paused | enPause |
| completed | faite |
| calculateCurrentStreak | serieActuelle |
| calculateBestStreak | meilleureSerie |
| allDays | tousLesJours |
| isCompletedToday | faiteAujourdhui |
| todayStr | aujourdhuiTexte |

<!-- noms: src/domain/rules/sound-rules.ts -->

| ancien | nouveau |
|---|---|
| SOUND_IDS | IDS_SONS |
| SoundId | IdSon |
| SoundChoice | ChoixSon |
| SoundDefinition | DefinitionSon |
| file | fichier |
| labelKey | cleLibelle |
| loops | boucle |
| SOUNDS | SONS |
| SOUND_CHOICES | CHOIX_SONS |
| DeviceSound | SonTelephone |
| kind | sorte |
| SoundPrefs | PrefsSons |
| momentTones | tonsMoments |
| devices | sonsTelephone |
| DEVICE_KEYS | CLES_TELEPHONE |
| DEFAULT_SOUND_PREFS | PREFS_SONS_DEFAUT |
| soundPrefsOf | prefsSonsDe |
| text | texte |
| pair | paire |
| key | cle |
| value | valeur |
| part | partie |
| each | chaque |
| device | sonTel |
| soundPrefsText | textePrefsSons |
| deviceSoundOf | sonTelephoneDe |
| address | adresse |
| deviceSoundFor | sonTelephonePour |
| soundOn | sonActif |
| markOf | marqueDe |
| hash | empreinte |
| phoneSoundKey | cleSonTelephone |
| phoneChannelId | idCanalTelephone |
| soundFor | sonPour |
| soundChannelId | idCanalSon |
| soundChannels | canauxSons |
| pairs | paires |
| add | ajouter |
| item | element |

<!-- noms: src/domain/rules/focus-rules.ts -->

| ancien | nouveau |
|---|---|
| FocusSelectionMode | ModeChoixFocus |
| FocusState | EtatFocus |
| FOCUS_PRESETS | DUREES_FOCUS |
| FocusPreset | DureeFocus |
| MIN_FOCUS_MINUTES | FOCUS_MIN_MINUTES |
| MAX_FOCUS_MINUTES | FOCUS_MAX_MINUTES |
| DEFAULT_FOCUS_MINUTES | FOCUS_MINUTES_DEFAUT |
| FocusSession | SeanceFocus |
| taskTitle | titreTache |
| durationMinutes | dureeMinutes |
| selectionMode | modeChoix |
| remainingSeconds | secondesRestantes |
| state | etat |
| focusMinutesForTask | minutesFocusPourTache |
| createFocusSession | creerSeanceFocus |
| params | parametres |
| duration | duree |
| applyPreset | appliquerDuree |
| session | seance |
| presetMinutes | minutesDuree |
| applyCustomAdjustment | ajusterDuree |
| deltaMinutes | ecartMinutes |
| minMinutes | minutesMin |
| maxMinutes | minutesMax |
| nextDuration | nouvelleDuree |
| startFocusSession | demarrerSeanceFocus |
| pauseFocusSession | mettreEnPauseSeanceFocus |
| resetFocusSession | reinitialiserSeanceFocus |
| tickFocusSession | avancerSeanceFocus |
| now | maintenant |
| syncFocusSessionWithClock | recalerSeanceFocus |
| endsAtMs | finMs |
| remaining | reste |
| formatRemainingTime | formaterTempsRestant |
| seconds | secondes |
| safeSeconds | secondesSures |
| formattedMins | minsTexte |
| formattedSecs | secsTexte |
| calculateFocusProgress | progressionFocus |
| totalDurationMinutes | dureeTotaleMinutes |
| totalSeconds | secondesTotales |
| elapsedSeconds | secondesEcoulees |
| progress | progression |

<!-- noms: src/domain/rules/reminder-rules.ts -->

| ancien | nouveau |
|---|---|
| isReminderTerminal | rappelTermine |
| isReminderMissed | rappelManque |
| now | maintenant |
| scheduled | prevu |
| threshold | seuil |
| computeSingleStepNext | prochaineEtape |
| current | courante |
| rule | regle |
| sortedDays | joursTries |
| currentDay | jourCourant |
| nextDayInWeek | jourSuivantSemaine |
| lastDay | dernierJour |
| originalDay | jourOriginal |
| getNextOccurrence | prochaineOccurrence |
| currentScheduledAt | prevuActuel |
| referenceNow | maintenantReference |
| next | prochaine |
| maxIterations | iterationsMax |
| getNthWeekdayOfMonth | niemeJourSemaineDuMois |
| monthDate | dateMois |
| year | annee |
| month | mois |
| day | jour |
| positionMap | rangs |
| target | cible |
| count | compte |
| SNOOZE_OPTIONS_MINUTES | REPORTS_MINUTES |
| SnoozeOption | OptionReport |
| computeSnoozeUntil | reportJusqua |
| computeSnoozeTomorrowSameTime | reportDemainMemeHeure |
| tomorrow | demain |
| UNDO_DELETE_TIMEOUT_MS | DELAI_ANNULER_SUPPRESSION_MS |

<!-- noms: src/domain/rules/planning-move-rules.ts -->

| ancien | nouveau |
|---|---|
| SNAP_MINUTES | PAS_MINUTES |
| WeekStart | DebutSemaine |
| DAY_HOUR_HEIGHT | HAUTEUR_HEURE_JOUR |
| MIN_CARD_HEIGHT | HAUTEUR_CARTE_MIN |
| minCardMinutes | minutesCarteMin |
| hourHeight | hauteurHeure |
| DAY_FIRST_HOUR | PREMIERE_HEURE_JOUR |
| DAY_LAST_HOUR | DERNIERE_HEURE_JOUR |
| MONTH_DOTS_MAX | POINTS_MOIS_MAX |
| snapMinutes | calerMinutes |
| step | pas |
| size | taille |
| snapped | cale |
| minutesForOffset | minutesPourDecalage |
| offsetY | decalageY |
| columnsForOffset | colonnesPourDecalage |
| offsetX | decalageX |
| columnWidth | largeurColonne |
| columns | colonnes |
| clampColumn | bornerColonne |
| column | colonne |
| count | nombre |
| movedStart | debutDeplace |
| start | debut |
| next | suivant |
| sinceMidnight | depuisMinuit |
| movedRange | plageDeplacee |
| end | fin |
| nextStart | nouveauDebut |
| length | duree |
| isSamePlace | memePlace |
| before | avant |
| after | apres |
| dayKey | cleJour |
| pad | deuxChiffres |
| value | valeur |
| dayFromKey | jourDeCle |
| key | cle |
| year | annee |
| month | mois |
| day | jour |
| daysBetween | joursEntre |
| from | depuis |
| to | jusqua |
| shiftedRecurrence | recurrenceDecalee |
| saved | rangee |
| rule | regle |
| shift | decalage |
| moved | deplaces |
| monthGrid | grilleMois |
| anyDayOfMonth | unJourDuMois |
| weekStart | debutSemaine |
| first | premier |
| back | recul |
| monthGridRange | plageGrilleMois |
| dayDots | pointsJour |
| colors | couleurs |
| dots | points |
| more | enPlus |
| dayHours | heuresJour |
| items | elements |
| last | dernier |
| item | element |
| DayLayoutItem | ElementJour |
| DayLayoutBox | CaseJour |
| layoutDay | disposerJour |
| firstHour | premiereHeure |
| shortest | plusCourte |
| sorted | tries |
| boxes | cases |
| group | groupe |
| groupEnd | finGroupe |
| columnEnds | finsColonnes |
| close | fermer |
| minutesOfDay | minutesDuJour |
| freeHours | heuresLibres |
| hours | heures |
| hour | heure |
| busy | occupee |
| monthStrip | bandeMois |
| shown | montre |
| sameDayInMonth | memeJourDansMois |

<!-- noms: src/domain/rules/person-availability-rules.ts -->

| ancien | nouveau |
|---|---|
| DEFAULT_AVAILABILITY | DISPONIBILITE_DEFAUT |
| WEEKDAYS | JOURS_SEMAINE |
| DAY_MS | JOUR_MS |
| ZonedParts | PartiesFuseau |
| year | annee |
| month | mois |
| day | jour |
| hour | heure |
| weekday | jourSemaine |
| isValidTimezone | fuseauValide |
| zonedParts | partiesFuseau |
| parts | parties |
| read | lire |
| part | partie |
| timezoneOffsetMinutes | decalageFuseauMinutes |
| asUtc | enUtc |
| wholeMinutes | minutesEntieres |
| zonedToInstant | instantDuFuseau |
| minutesOfDay | minutesDuJour |
| wallAsUtc | horlogeEnUtc |
| first | premier |
| formatLocalTime | formaterHeureLocale |
| formatMinutes | formaterMinutes |
| isValidAvailability | disponibiliteValide |
| value | valeur |
| parseAvailability | lireDisponibilite |
| stored | rangee |
| serializeAvailability | ecrireDisponibilite |
| isAvailableAt | disponibleA |
| nextAvailableStart | prochainCreneau |
| from | depuis |
| horizonDays | joursHorizon |
| today | aujourdhui |
| offset | decalage |
| noon | midi |
| start | debut |
| WEEKDAY_NAMES_FR | NOMS_JOURS_FR |
| MomentLabel | LibelleMoment |
| time | horaire |
| PersonTimeState | EtatHeurePersonne |
| kind | sorte |
| localTime | heureLocale |
| untilTime | heureFin |
| next | prochain |
| there | laBas |
| here | ici |
| sameDay | memeJour |
| momentLabel | libelleMoment |
| personTimeState | etatHeurePersonne |
| person | personne |
| now | maintenant |
| userTimezone | fuseauUtilisateur |
| nowHere | maintenantIci |
| startHere | debutIci |
| CallAdvice | ConseilAppel |
| callAdvice | conseilAppel |
| at | instant |

<!-- noms: src/domain/rules/form-dictation-rules.ts -->

| ancien | nouveau |
|---|---|
| DEFAULT_MOMENT_MINUTES | MOMENT_MINUTES_DEFAUT |
| TASK_LENGTH_CHOICES | CHOIX_DUREE_TACHE |
| FormRecurrence | RecurrenceFormulaire |
| TodoFill | RemplissageAFaire |
| day | jour |
| alert | alerte |
| time | horaire |
| confirm | aConfirmer |
| MomentFill | RemplissageMoment |
| start | debut |
| end | fin |
| place | lieu |
| Found | Trouve |
| value | valeur |
| raw | brut |
| LEAD | DEBUT_MOT |
| SEP | FIN_MOT |
| CLOCK_TIME | HEURE_DITE |
| TODAY_WORDS | MOTS_AUJOURDHUI |
| DATE_WORD | MOT_DATE |
| DATE_ANCHOR | ANCRE_DATE |
| PLACE_END | FIN_LIEU |
| PLACE_PATTERNS | MOTIFS_LIEU |
| PRIORITY_PATTERNS | MOTIFS_PRIORITE |
| NOTES | MOTIF_NOTES |
| DEADLINE_KEY | MOT_ECHEANCE |
| TASK_LENGTH | MOTIF_DUREE_TACHE |
| CONFIRM | MOTIF_CONFIRMER |
| RECURRENCE_WORDS | MOTS_REPETITION |
| LENGTH_WORDS | MOTS_DUREE |
| UNTIL_WORDS | MOTS_JUSQUA |
| TIME_WORDS | MOTS_HEURE |
| TRAILING_LINKS | LIENS_FINAUX |
| capitalize | majuscule |
| text | texte |
| findPlace | trouverLieu |
| sentence | phrase |
| pattern | motif |
| match | trouve |
| placeOf | lieuDe |
| priorityOf | prioriteDe |
| notesOf | notesDe |
| taskLengthOf | dureeTacheDe |
| amount | quantite |
| nearest | plusProche |
| best | meilleur |
| choice | choix |
| confirmOf | confirmerDe |
| deadlineOf | echeanceDe |
| now | maintenant |
| rest | reste |
| taken | pris |
| word | mot |
| bare | nu |
| phrase | expression |
| due | jourLimite |
| endOf | finDe |
| lower | minuscules |
| length | duree |
| untilFr | jusquaFr |
| untilEn | jusquaEn |
| until | jusqua |
| withoutDates | sansDates |
| kept | gardes |
| run | suite |
| anchored | ancre |
| flush | vider |
| saysADay | ditUnJour |
| titleWithout | titreSans |
| understood | compris |
| previous | precedent |
| formRecurrence | recurrenceFormulaire |
| clockOf | horlogeDe |
| without | sans |
| parts | parties |
| part | partie |
| todoFromSentence | aFaireDepuisPhrase |
| persons | personnes |
| parsed | lu |
| daySaid | jourDit |
| momentFromSentence | momentDepuisPhrase |

<!-- noms: src/domain/rules/capture-rules.ts -->

| ancien | nouveau |
|---|---|
| CaptureKind | SorteCapture |
| CaptureLanguage | LangueCapture |
| CaptureRecurrence | RecurrenceCapture |
| ParsedQuickCapture | CaptureLue |
| cleanTitle | titrePropre |
| targetPerson | personneVisee |
| targetDate | dateVisee |
| targetTime | heureVisee |
| kind | sorte |
| Weekday | JourSemaine |
| WEEKDAYS | JOURS_SEMAINE |
| pattern | motif |
| day | jour |
| MONTHS | MOIS |
| month | mois |
| MONTH_PATTERN | MOTIF_MOIS |
| escapeRegex | echapperRegex |
| text | texte |
| WORD_CHARS | LETTRES_MOT |
| wordsRegex | regexMots |
| flags | drapeaux |
| hasWords | contientMots |
| matchWords | trouverMots |
| toTime | versHeure |
| numberOf | nombreDe |
| word | mot |
| monthOf | moisDe |
| upcomingDate | dateAVenir |
| year | annee |
| now | maintenant |
| detectAction | detecterAction |
| lower | minuscules |
| detectPerson | detecterPersonne |
| raw | brut |
| persons | personnes |
| person | personne |
| fullName | nomComplet |
| firstName | prenom |
| Moment | MomentDit |
| explicitDate | dateExplicite |
| time | heure |
| relativeMoment | momentRelatif |
| amount | quantite |
| halfHour | demiHeure |
| at | instant |
| hours | heures |
| weeks | semaines |
| calendarDate | dateCalendrier |
| numeric | numerique |
| first | premier |
| dayMonth | jourMois |
| monthDay | moisJour |
| dayOnly | jourSeul |
| offset | decalage |
| namedDay | jourNomme |
| weekdaysRepeat | joursRepetes |
| explicitTime | heureExplicite |
| hMatch | trouveH |
| colonMatch | trouveDeuxPoints |
| vagueTime | heureVague |
| EVERY | CHAQUE |
| detectRecurrence | detecterRecurrence |
| everyDays | tousLesNJours |
| item | element |
| atTime | aLHeure |
| parseQuickCapture | lireCapture |
| input | saisie |
| relative | relatif |
| calendar | calendrier |
| timeText | texteHeure |
| givenTime | heureDonnee |
| weeklyDays | joursHebdo |
| fullRecurrence | recurrenceComplete |

### Étape 3 — Les fichiers

<!-- fichiers -->

| ancien chemin | nouveau chemin |
|---|---|
| src/domain/rules/invite-rules.ts | src/domain/rules/regles-invitations.ts |
| src/domain/rules/reminder-notification-rules.ts | src/domain/rules/regles-notif-rappels.ts |
| src/domain/rules/habit-rules.ts | src/domain/rules/regles-habitudes.ts |
| src/domain/rules/sound-rules.ts | src/domain/rules/regles-sons.ts |
| src/domain/rules/focus-rules.ts | src/domain/rules/regles-focus.ts |
| src/domain/rules/reminder-rules.ts | src/domain/rules/regles-rappels.ts |
| src/domain/rules/planning-move-rules.ts | src/domain/rules/regles-deplacement-planning.ts |
| src/domain/rules/person-availability-rules.ts | src/domain/rules/regles-disponibilites.ts |
| src/domain/rules/form-dictation-rules.ts | src/domain/rules/regles-dictee-formulaire.ts |
| src/domain/rules/capture-rules.ts | src/domain/rules/regles-capture.ts |

## 8. Vérifications

| Quoi | Commande | Attendu |
|---|---|---|
| Les types | `npx tsc --noEmit` | aucune erreur |
| Le style | `npx eslint src` | aucune erreur |
| Les tests | `npx jest` | `Tests: 2422 passed` |
| Les trous des textes traduits | lire `regles-invitations.ts` | `translate(…, 'invite.whenAt', { day: jour(instant), time: horloge(instant) })` : les clés `day` et `time` sont restées |
| Les données rangées | lire `regles-sons.ts` et `regles-disponibilites.ts` | le texte `discreet=…;normal=…;alarm=…;tones=…` ; le JSON `{ days, startMinutes, endMinutes }` |
| Les options d'Intl et de date-fns | lire `regles-disponibilites.ts` et `regles-habitudes.ts` | `{ year: 'numeric', … }` et `isWithinInterval(…, { start, end })` gardent leurs clés |
| Focus | web : `/focus`, +5m puis Démarrer | 30 min, mode libre, le minuteur descend |
| Le Planning | web : un moment créé, puis Jour et Mois | la carte à 18:00 dans Jour, les heures libres autour ; le point sous le jour et la bande des mois dans Mois |
| Les sons | web : Paramètres, Notifications | les sons de chaque niveau (Léger, Pulse, Alarme) et « Sons des moments » |

## 9. Dépannage — ce que la copie d'essai a montré

| Symptôme | Cause | Correction (déjà dans la fiche) |
|---|---|---|
| « aucune déclaration « _oldId » » : rien n'est écrit | `const { id: _oldId, ...rule }` : un nom pris dans une déstructuration n'est pas une déclaration pour l'outil | la ligne est un bloc de texte (`_ancienId`) |
| `try.tsx`, `TodoForm.tsx`, `DayTimeGrid.tsx` ne compilent plus | `{ hour, minute }` et `{ startMin, endMin }` sont aussi construits dans les écrans | ces clés restent (section 4) |
| 29 tests échouent | des attendus écrits à la main (`{ dots, more }`, `{ kind, localTime }`, `{ momentTones }`, `{ durationMinutes, selectionMode }`…) | ces lignes sont écrites avec les noms finaux (étape 1 bis) |
| Sur le web : « Access Handles cannot be created… » | une autre fenêtre garde ouverte la base de `localhost:8099` | ouvrir `http://127.0.0.1:8099` : une autre adresse, une autre base (vide) |

## 10. Résultat (9 décembre 2026)

- 529 noms traduits, 10 fichiers renommés, 74 fichiers touchés ; le projet est identique à la copie d'essai (aux fins de ligne près).
- `renommer.js` a deux gardes de plus (clés passées à `translate` / `t` / `JSON.stringify`, clés d'un type de bibliothèque).
- `tsc` et `eslint` sans erreur ; 116 suites, 2422 tests passés.
- Vu sur le web : Focus, Planning (Jour, Mois), Paramètres (Notifications, sons), sans erreur dans la console.
- Pas d'APK pour cette fiche. Il ne reste en anglais dans `src/domain/rules` que les règles de Pulse (fiche 059).
