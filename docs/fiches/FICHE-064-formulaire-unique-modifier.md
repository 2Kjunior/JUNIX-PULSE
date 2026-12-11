# FICHE OPÉRATOIRE N° 064 — Le formulaire unique, pour modifier, et toutes les routes

Projet : **Junix Pulse** · Date : 10 décembre 2026 · Suite de : [FICHE 063](FICHE-063-formulaire-unique-creer.md) · Décidé dans : [ÉTUDE 002](../etudes/ETUDE-002-modele-de-l-appli.md), sections 8 et 9 · Maquette validée : [fiche-064-formulaire-unique-modifier.html](../etudes/maquettes/fiche-064-formulaire-unique-modifier.html), avec les recommandations A et B

---

## 1. Objectif

| Avant | Après |
|---|---|
| Le « + » ouvrait le formulaire unique. Les autres chemins (`/tasks/new`, `/reminders/new`, `/events/new`) et la modification ouvraient encore les deux anciens formulaires, `TodoForm` et `MomentForm`. | **Tout passe par le formulaire unique** : les trois routes de création, chacune sur sa réponse à « Quand ? », et les trois routes de modification, avec le formulaire déjà rempli. Les deux anciens formulaires sont **supprimés**. |

| Route | S'ouvre sur |
|---|---|
| `/tasks/new` | Un jour, Aujourd'hui |
| `/tasks/new?alert=1` | Un jour, Me prévenir allumé |
| `/reminders/new` | À une heure |
| `/events/new` | De … à … |
| depuis la page d'une personne | la même chose, avec la personne déjà choisie |
| `/tasks/edit/[id]`, `/reminders/edit/[id]`, `/events/edit/[id]` | le formulaire rempli, « Modification » |

Les deux points tranchés à la validation :
- **A.** En modifiant, **seules les réponses qui gardent la sorte sont actives** :
  - une tâche : « Pas de date » ou « Un jour », sans « Me prévenir » ;
  - un rappel : « À une heure » ;
  - un moment : « De … à … ».

  Les autres puces restent visibles, en pointillés. Les toucher explique, par exemple : « Ceci est un rappel : il garde son heure. Pour en faire un « À faire » sans heure ou un moment, crée-le à nouveau. Le bouton pour le transformer arrive bientôt. » (fiche 069).
- **B.** Une **cloche barrée**, libellée « Sans sonnerie », se voit à côté de l'heure :
  - sur les cartes du Planning ;
  - sur les lignes de l'onglet « À faire » ;
  - sur la page d'un rappel et d'un moment.

| | |
|---|---|
| ![Modifier un rappel](images/fiche-064-modifier-rappel.jpg) | ![Modifier une tâche](images/fiche-064-modifier-tache.jpg) |
| *Figure 64-1 — Un rappel modifié : « Modification », seule « À une heure » est active, l'avis « Changer en… »* | *Figure 64-2 — Une tâche modifiée : « Pas de date » ou « Un jour », pas de « Me prévenir »* |
| ![Le Planning](images/fiche-064-planning-sans-sonnerie.jpg) | ![La page du rappel](images/fiche-064-detail-sans-sonnerie.png) |
| *Figure 64-3 — Le Planning : la cloche barrée sur le moment de 21 h et le rappel de 23 h* | *Figure 64-4 — La page du rappel : la pastille « Sans sonnerie »* |

*Captures réelles (web, en français).*

## 2. État de départ

| À vérifier | Comment | Résultat attendu |
|---|---|---|
| La fiche 063 est commitée | `git log --oneline -1` | `0d92c0d feat(formulaire): …` |
| Tout passe | `npx jest` | `Tests: 2466 passed` |

## 3. Matériel

Rien de nouveau : aucune dépendance ajoutée.

## 4. Hypothèses

- **Modifier ne change pas la sorte.** Une chose reste dans sa table, avec ses liens (personnes, étiquettes, sous-tâches, répétition). Pour changer de sorte, il faudra « Changer en… » (fiche 069).
- **La dictée remplit, mais ne change pas la sorte.** Une phrase qui dit une heure à une tâche lui donne un jour. Une phrase qui dit « pendant 2 h » à un rappel le garde « À une heure ».
- **Les règles des anciens formulaires sont reprises telles quelles** :
  - une heure passée est refusée seulement si elle sonne **et** a été changée (`heureAlerteRefusee`) : un rappel en retard se modifie sans être déplacé ;
  - le statut d'une tâche suit son jour (`statutTacheApresModif`) : avec un jour, « Planifiée » ; sans jour, « À trier » ;
  - une répétition que le formulaire ne sait pas montrer (tous les 3 jours…) est gardée telle quelle, tant qu'on n'en choisit pas une autre ;
  - un ancien niveau d'alerte est oublié en enregistrant : c'est la priorité qui choisit comment ça sonne (fiche 032). Seul « Sans sonnerie » est gardé, tant que « Me prévenir » reste éteint.
- **Les sous-tâches d'une tâche enregistrée** se cochent et se changent sur sa page. Elles ne sont pas dans le formulaire en modifiant.
- **Le lieu d'une tâche ou d'un rappel se modifie aussi.** Les mises à jour le passent maintenant au dépôt, qui le savait déjà enregistrer.
- **Les notifications, le widget, la capture et les invitations** n'ouvrent aucun formulaire. Ils ouvrent une page de détail ou enregistrent directement. Ils sont seulement revérifiés.

## 5. Carte de l'intervention

| Fichier | Action |
|---|---|
| `domain/rules/regles-formulaire-unique.ts` | `ouvertureFormulaire` accepte la réponse de la route ; nouvelles `reponsesPermises`, `quandDeLaSorte`, `reponseDansSorte`, `mePrevenirVisible` ; `champsPlusUnique(…, modification)` sans sous-tâches |
| `use-cases/task-use-cases.ts`, `reminder-use-cases.ts` | `location` dans `UpdateTaskInput` et `UpdateReminderInput` |
| `features/create/edit-loaders.ts` | `location` dans `TodoEditValues` |
| `components/create/form/FormBricks.tsx` | `ChoiceChips` : `inactives` et `onInactive` (puce en pointillés, estompée) |
| `features/create/FormulaireUnique.tsx` | props `quandInitial` et `modification` ; lecture, enregistrement des modifications |
| `app/tasks/new.tsx`, `app/reminders/new.tsx`, `app/events/new.tsx` | ouvrent le formulaire unique, chacun sur sa réponse |
| `app/tasks/edit/[id].tsx`, `app/reminders/edit/[id].tsx`, `app/events/edit/[id].tsx` | ouvrent le formulaire unique en modification |
| `features/create/TodoForm.tsx`, `MomentForm.tsx` | **supprimés** |
| `constants/formulaires.ts` | ne garde que `OPTIONS_DEPART`, `paramJour`, `paramHeure` et `momentAlerte` (le registre des deux formulaires est retiré) |
| `components/planning/PlanningCard.tsx`, `DayTimeGrid.tsx`, `MonthView.tsx` | la prop `silent` : la cloche barrée |
| `domain/rules/regles-a-faire.ts`, `components/todo/TodoRow.tsx` | `sansSonnerie` sur la ligne d'un rappel |
| `app/reminders/[id].tsx`, `app/events/[id].tsx` | la pastille ou la ligne « Sans sonnerie » |
| `i18n/messages-rest-fr.ts`, `-en.ts` | ajout de `unique.lockedKind.task|reminder|event` et `alertLevel.silent` ; retrait de 7 textes `itemForm.*` des anciens formulaires |
| `__tests__/formulaire-unique-modifier.test.ts` (**nouveau**) | 16 tests |
| `__tests__/item-forms.test.ts`, `card-color.test.ts` | suivent le retrait du registre |

## 6. Sauvegarde

`git status` : seuls ces fichiers (hors `docs/motion/` et FICHE-M01). Aucune migration, aucune donnée touchée.

## 7. Pas à pas

### 7.1 Les règles de la modification

Dans `regles-formulaire-unique.ts`, pur et testé :

```ts
export function reponsesPermises(sorte?: SorteElement): ReponseQuand[] {
  switch (sorte) {
    case 'task':
      return ['none', 'day'];
    case 'reminder':
      return ['time'];
    case 'event':
      return ['range'];
    default:
      return [...REPONSES_QUAND];   // en créant : toutes
  }
}
```

| Fonction | Ce qu'elle dit |
|---|---|
| `quandDeLaSorte(sorte, aUnJour)` | la réponse d'une chose enregistrée : une tâche avec ou sans jour, un rappel, un moment |
| `reponseDansSorte(reponse, sorte)` | une réponse dictée, ramenée à la sorte ; une tâche à qui l'on dit une heure garde « Un jour » |
| `mePrevenirVisible(quand, sorte)` | jamais pour une tâche modifiée : allumé, il en ferait un rappel |
| `ouvertureFormulaire({ quand })` | la réponse demandée par la route ; « Un jour » garde `alert=1` |

### 7.2 Les puces inactives

`ChoiceChips` reçoit deux props de plus :

```tsx
inactives={REPONSES_QUAND.filter(reponse => !reponsesPermises(modification?.sorte).includes(reponse))}
onInactive={() => setAvisSorte(true)}
```

Une puce inactive est estompée (`opacity: 0.4`), avec une bordure en pointillés. Elle est annoncée « désactivée » aux lecteurs d'écran. La toucher montre l'avis de la sorte (`unique.lockedKind.*`) : ce qu'est la chose, quoi faire à la place, et que le bouton pour la transformer arrive bientôt. *Retouché après la validation : la première phrase, « « Changer en… » arrive bientôt », n'était pas claire.*

### 7.3 Le formulaire en modification

`<FormulaireUnique modification={{ sorte, id }} />` :
1. **lit une fois** la chose avec `loadTodoForEdit` ou `loadMomentForEdit`, et affiche le chargement en attendant. Introuvable : le message de la sorte (`remDetail.notFound`…) et retour ;
2. **remplit** chaque champ. « Me prévenir » est éteint si la chose est « Sans sonnerie » ;
3. **change l'en-tête** : sous-titre « Modification », bouton « Enregistrer les changements » ;
4. **retire** ce qui sert à créer :
   - les liens « Une phrase » et « Invitation » ;
   - « Ajouter une fin ? En faire un moment » (cela changerait la sorte) ;
   - les sous-tâches ;
   - le clavier ouvert d'office ;
5. **enregistre** avec `TaskUseCases.updateTask`, `updateReminder` ou `EventUseCases.updateEvent`, puis le bandeau de la sorte (`taskDetail.updated`, `remEdit.updated`, `itemForm.saved`).

La répétition d'un rappel n'est envoyée que si on y a touché (`repetitionTouchee`) :
- `undefined` garde celle qui est enregistrée ;
- `null` l'arrête ;
- une règle la remplace.

### 7.4 Les six routes

Chaque écran ne fait plus qu'ouvrir le formulaire :

```tsx
// app/reminders/new.tsx
<FormulaireUnique quandInitial="time" jourParDefaut={params.defaultDate} heureParDefautParam={params.defaultHour} personId={params.personId} />

// app/reminders/edit/[id].tsx
<FormulaireUnique modification={{ sorte: 'reminder', id }} />
```

Les liens qui y mènent ne changent pas : l'onglet « À faire » (`/tasks/new?alert=1`), la page d'une personne et la liste des rappels.

### 7.5 La cloche barrée

`notifications-off-outline`, à la place de l'icône de l'alarme, avec le libellé « Sans sonnerie » (`alertLevel.silent`) :
- `PlanningCard` reçoit `silent`, calculé par `sansSonnerie(…)` dans la Journée et le Mois ;
- une ligne d'« À faire » : `entreeDeRappel` remplit `sansSonnerie` ;
- la page d'un rappel : une pastille à côté de la priorité ;
- la page d'un moment : une ligne au-dessus du trajet.

### 7.6 Les tests

`src/__tests__/formulaire-unique-modifier.test.ts` (16 tests) :
- les réponses permises pour chaque sorte, et qu'elles donnent bien cette sorte ;
- la réponse d'une chose enregistrée ;
- la dictée ramenée à la sorte ;
- pas de « Me prévenir » pour une tâche modifiée ;
- pas de sous-tâches en modifiant ;
- l'ouverture pour chaque route ;
- les six routes ouvrent le formulaire unique ;
- les deux anciens formulaires n'existent plus ;
- la ligne d'« À faire » sait « Sans sonnerie » ;
- les cartes et les pages montrent la cloche barrée.

## 8. Vérification

| Contrôle | Commande | Résultat |
|---|---|---|
| Tous les tests | `npx jest` | `Test Suites: 120 passed`, `Tests: 2480 passed` |
| Les types | `npx tsc --noEmit` | aucune erreur |
| Le style | `npx eslint src` | aucune erreur |
| Web, `/reminders/new` | l'ouvrir | « À une heure » |
| Web, `/events/new?defaultDate=2026-12-12&defaultHour=15` | l'ouvrir | « Moment », sam. 12, 15:00 → 16:00 |
| Web, `/tasks/new?alert=1` | l'ouvrir | « Un jour », Me prévenir allumé |
| Web, modifier un rappel | toucher « De … à … », éteindre Me prévenir, enregistrer | l'avis de la sorte (figure 64-1, avec la première phrase) ; la page du rappel montre « Sans sonnerie » (figure 64-4) |
| Web, modifier une tâche sans date | « Un jour », Aujourd'hui, enregistrer | pas de Me prévenir, le lieu « La poste » gardé, pas de sous-tâches (figure 64-2) ; la tâche passe « Planifiée » le 10 décembre |
| Web, modifier un moment « Sans sonnerie » | changer le titre, enregistrer | même créneau 21:00 → 22:00, « Sans sonnerie » gardé |
| Web, la cloche barrée | Planning, onglet « À faire » | sur le moment et le rappel (figure 64-3), sur la ligne du rappel |
| Web, capture et invitations | `/capture`, `/invite` | les deux écrans s'ouvrent |

Une erreur de console, « Unexpected text node: . », vient de la page d'un rappel. Elle est **déjà là avant cette fiche** : elle apparaît aussi avec la version commitée de `app/reminders/[id].tsx`. Elle n'est pas traitée ici.

Non vérifié :
- sur le téléphone ;
- la dictée à voix haute en modifiant (pas de micro sur le web ; les règles sont couvertes par les tests) ;
- les notifications et le widget, qui ne passent pas par le formulaire ;
- le mode sombre.

## 9. Retour arrière

```powershell
git checkout -- src
```

Puis :
- supprimer `src/__tests__/formulaire-unique-modifier.test.ts` ;
- supprimer les quatre images et cette fiche.

`git checkout` remet aussi `TodoForm.tsx` et `MomentForm.tsx`. Aucune donnée n'a changé de forme.

## 10. Bilan

- **Fait** :
  - le formulaire unique modifie aussi, et garde la sorte (décision A) ;
  - les six routes passent par lui ;
  - les deux anciens formulaires sont supprimés ;
  - la cloche barrée « Sans sonnerie » se voit partout (décision B).
- **Gardé** : les trois tables, les liens qui mènent aux routes, les règles de modification d'avant.
- **Suite** :
  - la pause : la question d'un APK intermédiaire ;
  - puis la fiche 065 (les étapes).
