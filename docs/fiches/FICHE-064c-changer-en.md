# FICHE OPÉRATOIRE N° 064 c — « Changer en… »

Projet : **Junix Pulse** · Date : 16 décembre 2026 · Suite de : [FICHE 064 b](FICHE-064b-formulaire-plus-clair.md) · Avancée depuis la fiche 069 de la feuille de route 3-C · Maquette validée : [fiche-064c-changer-en.html](../etudes/maquettes/fiche-064c-changer-en.html), avec les recommandations A, B, C et D

---

## 1. Objectif

Une chose enregistrée peut devenir une autre sorte, **sans la recréer** : une tâche devient un rappel, un rappel devient un moment, un moment redevient un « À faire ».

| Avant | Après |
|---|---|
| En modifiant, les autres réponses de « Quand ? » sont estompées : une chose garde sa sorte (fiche 064) | Elles sont permises : choisir une autre réponse **change la sorte**, et un encadré dit ce qui est gardé, ce qui se perd, ce qui reste à choisir |
| Pour changer de sorte, il faut supprimer et refaire | Un bloc **« Changer en… »** sur la page de la chose, et une ligne dans le menu « ⋯ » d'« À faire » |
| | La chose garde **son identifiant**, ses personnes, ses étiquettes, ses étapes, son objectif, ses invitations, son historique |

Les quatre points tranchés à la validation :
- **A.** « Changer en… » a trois entrées : un bloc sur la page (au-dessus d'« Envoyer ») ; une ligne dans le menu « ⋯ » des lignes d'« À faire » ; et les réponses du formulaire « Modifier », qui ne sont plus estompées.
- **B.** Un rappel qui se répète ne devient pas encore un moment : les moments qui se répètent viennent avec la fiche 076. Le choix « Moment » est en pointillés, avec la raison.
- **C.** Les étapes sont gardées quand une chose devient un moment. L'encadré dit qu'elles se verront avec une prochaine mise à jour.
- **D.** Pas de bouton « Annuler » après le changement : on peut changer à nouveau.

| | | |
|---|---|---|
| ![Le bloc](images/fiche-064c-1-bloc.jpg) | ![Le menu](images/fiche-064c-2-menu.jpg) | ![Les choix du menu](images/fiche-064c-3-menu-choix.jpg) |
| *Figure 64c-1 — Le bloc « Changer en… » sur la page d'un « À faire »* | *Figure 64c-2 — Le menu « ⋯ » d'une ligne : « Changer en… » entre « Modifier » et « Supprimer »* | *Figure 64c-3 — Les deux autres sortes* |
| ![Rappel vers À faire](images/fiche-064c-4-rappel-vers-a-faire.jpg) | ![Vers un moment](images/fiche-064c-5-vers-moment.jpg) | ![Un rappel qui se répète](images/fiche-064c-7-rappel-repete.jpg) |
| *Figure 64c-4 — Un rappel devient un « À faire » : il perd l'heure et la sonnerie* | *Figure 64c-5 — Un « À faire » devient un moment : les étapes gardées, pour plus tard (C)* | *Figure 64c-6 — Un rappel qui se répète : « Moment » en pointillés, la raison dessous (B)* |

*Captures réelles (web, en français). Le bandeau rouge des figures 64c-4 et 64c-5 est un message du web en développement : c'est l'erreur corrigée en 7.6.*

![La page du moment](images/fiche-064c-6-page-moment.jpg)

*Figure 64c-7 — Après « Changer » : la page de la nouvelle sorte, au même identifiant.*

## 2. État de départ

| À vérifier | Comment | Résultat attendu |
|---|---|---|
| La fiche 064 b est commitée | `git log --oneline` | `ba7ed52 feat(formulaire): …` |
| Tout passe | `npx jest` | `Tests: 2498 passed` (avant les fiches S des autres sessions) |

## 3. Matériel

Rien de nouveau : aucune dépendance ajoutée.

## 4. Hypothèses

- **Les données ne changent pas de forme.** Aucune migration : la fiche 060 a déjà mis les colonnes communes sur les trois tables.
- **Changer, c'est déplacer.** Dans **une seule transaction** :
  1. la nouvelle ligne est créée dans l'autre table, **avec le même identifiant** ;
  2. les liens suivent ;
  3. l'ancienne ligne est supprimée.

  Si une étape échoue, rien n'est fait.
- **Ce qui suit :**
  - le titre, les notes, la priorité, la couleur, le lieu ;
  - les personnes, les étiquettes ;
  - le parent, l'échéance, le temps prévu, les minutes de Focus, l'objectif, la date de création ;
  - les étapes (`etapes.owner_kind`), les invitations (`item_invites.item_type`) ;
  - l'historique (`interactions`) ;
  - les enfants (`parent_kind`).
- **Ce qui se perd**, et l'encadré le dit :
  - **rappel → « À faire » :** l'heure, la sonnerie, la répétition, l'action, « À confirmer » ;
  - **moment → « À faire » :** les heures, le type de moment, « Occupé / Libre », le trajet ;
  - **moment → rappel :** la fin.
- **Une chose faite garde sa sorte** : pas de bloc, et les autres réponses restent estompées.
- **Les notifications** sont refaites après le changement, depuis la base (`syncReminderNotifications`). Celle d'un ancien rappel est retirée.
- **La règle de répétition** d'un ancien rappel est supprimée : plus rien ne s'en sert.

## 5. Carte de l'intervention

| Fichier | Action |
|---|---|
| `domain/rules/regles-changer-en.ts` (**nouveau**) | ce qu'une chose peut devenir, ce qui se perd, ce qui reste à choisir |
| `repositories/changement-sorte-repository.ts` (**nouveau**) | lire l'ancienne ligne, déplacer les liens, retirer l'ancienne, la transaction |
| `use-cases/changer-sorte-use-cases.ts` (**nouveau**) | `changerDeSorte()` : le changement d'un bloc, puis les notifications |
| `components/create/BlocChangerEn.tsx` (**nouveau**) | le bloc des pages |
| `features/create/FormulaireUnique.tsx` | les réponses permises en modifiant, l'encadré `EncadreChangement`, « Changer », l'enregistrement par `changerDeSorte` |
| `components/create/form/FormBricks.tsx` | `topLabel` : le bouton du haut dit « Changer » |
| `domain/rules/regles-formulaire-unique.ts` | « Me prévenir » se montre dès qu'il y a une heure, même en modifiant une tâche |
| `features/create/edit-loaders.ts` | `done` : une chose faite |
| `features/create/new-item-route.ts` | `routeDetail(sorte, id)`, `routeModifier(sorte, id, { vers, depuisDetail })` |
| `app/{tasks,reminders,events}/edit/[id].tsx` | lisent `to` et `from` |
| `app/{tasks,reminders,events}/[id].tsx` | le bloc ; « Modifier » passe par `routeModifier` |
| `app/reminders/[id].tsx` | le libellé vide de l'action « NONE » (voir 7.6) |
| `components/ui/SwipeableItem.tsx` | `menuActions` : des lignes du menu « ⋯ » seulement, pas du glissement |
| `domain/rules/regles-a-faire.ts` | `repete` sur l'entrée d'un rappel |
| `features/todo/TodoTabScreen.tsx` | la ligne « Changer en… » du menu |
| `i18n/messages-rest-fr.ts`, `-en.ts` | `unique.change.*`, `unique.changed.*`, `changeTo.*` ; `unique.lockedKind.done` et `.repeating` remplacent les trois avis par sorte |
| `__tests__/changer-en.test.ts` (**nouveau**) | 19 tests |
| `__tests__/formulaire-plus-clair.test.ts` | un seul `router.replace`, celui du changement |

## 6. Sauvegarde

`git status` : seuls ces fichiers (hors `docs/motion/` et FICHE-M01). Aucune migration.

## 7. Pas à pas

### 7.1 Les règles

```ts
export function sortesProposees(sorte: SorteElement, etat: EtatDeLaChose): { vers: SorteElement; permise: boolean }[] {
  if (etat.fait) return [];
  return SORTES.filter(vers => vers !== sorte).map(vers => ({
    vers,
    permise: !(sorte === 'reminder' && etat.repete && vers === 'event'),
  }));
}
```

`pertesDuChangement(depuis, vers, avait)` rend la liste de ce qui se perd. Elle ne nomme que ce que la chose avait : un rappel sans action ne « perd » pas d'action.

### 7.2 Le changement d'un bloc

`changerDeSorte()`, dans `db.withTransactionAsync` :
1. crée la nouvelle ligne avec le même `id`, par le dépôt de la sorte (`TaskRepository.create`, `ReminderRepository.create`, `EventRepository.create`) ;
2. remet les étiquettes, et l'objectif d'une tâche dans `goal_tasks` ;
3. `deplacerLiens` : étapes, invitations, interactions, enfants ;
4. `retirerAncienne` : supprime l'ancienne ligne (et sa règle de répétition).

Les tables de liens (personnes, étiquettes) de l'ancienne ligne partent avec elle : leurs clés étrangères sont en cascade.

Après la transaction : `syncReminderNotifications({ interactive: true })`.

### 7.3 Le formulaire

- En modifiant, `reponsesEnModifiant` remplace `reponsesPermises`. Seules une chose faite et un rappel qui se répète gardent des réponses estompées, avec leur avis.
- Si la sorte choisie n'est plus celle de la chose :
  - l'en-tête dit « En rappel », « En moment » ou « En « À faire » » ;
  - le bouton dit **« Changer »** ;
  - l'**encadré** dit ce qui est gardé, ce qui se perd, ce qui reste à choisir.
- Après « Changer » :
  - un bandeau « Changé en … » s'affiche ;
  - ouvert depuis la page de la chose, le formulaire revient puis remplace la page par celle de la nouvelle sorte (`router.replace(routeDetail(…))`) ;
  - ouvert depuis le menu « ⋯ », il revient à « À faire ».

### 7.4 Le bloc et le menu

- **Le bloc** (`BlocChangerEn`) :
  - les deux autres sortes, chacune avec sa couleur, son icône et une phrase ;
  - un choix qui n'est pas permis est en pointillés ;
  - rien pour une chose faite.
- **Le menu « ⋯ »** d'une ligne d'« À faire » :
  - `menuActions` place « Changer en… » avant « Supprimer » ;
  - le glissement ne change pas : la ligne n'est que dans le menu ;
  - elle ouvre une petite fenêtre avec les sortes permises.

### 7.5 Les tests

`changer-en.test.ts` (19 tests) :
- les règles : ce qui est permis, une chose faite, un rappel qui se répète (B), les sortes proposées, la réponse de « Quand ? » ;
- l'encadré : les pertes de chaque sens, ce qui reste à choisir, les étapes d'un futur moment (C) ;
- les routes ; l'entrée d'un rappel répété ; le bloc sur les trois pages, la ligne du menu ;
- le changement, sur une base simulée qui note chaque instruction dans l'ordre :
  - tâche → rappel : même identifiant, objectif, minutes de Focus et date de création gardés ; les liens suivent avant le retrait de l'ancienne ligne ; les notifications refaites ;
  - moment → « À faire » : l'objectif passe par `goal_tasks` ;
  - rappel → moment : la règle de répétition retirée ;
  - une instruction qui échoue : pas de `COMMIT`, notifications intactes ;
  - une chose disparue ; un moment qui finit avant son début.

### 7.6 Deux corrections trouvées sur le web

1. **Le bouton du haut disait « Enregistrer »** pendant un changement : seul le bouton du bas prenait le libellé. `FormShell` reçoit `topLabel`.
2. **« Unexpected text node »** sur la page d'un rappel. L'action « NONE » a un libellé vide. `{actionInfo && actionInfo.label && (…)}` rendait donc `''` hors d'un `<Text>`. Cela arrivait déjà avant cette fiche, pour un rappel sans action. Le changement le faisait voir. Corrigé par `{actionInfo?.label ? (…) : null}`.

## 8. Vérification

| Contrôle | Commande | Résultat |
|---|---|---|
| Tous les tests | `npx jest` | `Test Suites: 123 passed`, `Tests: 2520 passed` |
| Les types | `npx tsc --noEmit` | aucune erreur |
| Le style | `npx eslint src` | aucune erreur |
| Web, le bloc | la page de « Essai six quatre c » (« À faire ») | « Changer en… » : Rappel, Moment (figure 64c-1) |
| Web, « À faire » → rappel | une étape ajoutée, puis « Rappel », « Demain », « Changer » | encadré « Gardé : … les étapes (1) » ; la page du rappel s'ouvre au même identifiant ; le retour revient à « À faire », sans doublon, la ligne dit « Demain · 09:00 · Rappel » |
| Web, le menu « ⋯ » | sur la même ligne | « Changer en… » entre « Modifier » et « Supprimer » ; puis « À faire », « Moment » (figures 64c-2, 64c-3) |
| Web, rappel → « À faire » | « À faire », « Changer » | « Perdu : l'heure, la sonnerie » (figure 64c-4) ; retour à « À faire », « Demain » sans heure |
| Web, « À faire » → moment | par le bloc | « À choisir : le début et la fin », les étapes pour plus tard (figure 64c-5) ; la page du moment, 09:00 → 10:00 (figure 64c-7) |
| Web, moment → rappel | par le bloc | « Perdu : la fin, « Occupé / Libre » » ; la page du rappel |
| Web, un rappel qui se répète | « Répéter ce rappel » allumé | le bloc : « Moment » en pointillés et la raison (figure 64c-6) ; dans « Modifier », « Moment » estompé, et son avis |
| Web, la console | après la correction 7.6 | plus d'« Unexpected text node » |

Non vérifié :
- sur le téléphone, dont **les notifications** : le web ne programme pas d'alarme, seuls les tests montrent l'appel de `syncReminderNotifications` ;
- une chose liée à un objectif, ou avec une invitation, dans la vraie base : vu par les tests seulement ;
- le mode sombre.

## 9. Retour arrière

```powershell
git checkout -- src
```

Puis supprimer les cinq nouveaux fichiers de `src` (voir 5), les sept images `fiche-064c-*`, la maquette et cette fiche. Les choses déjà changées restent dans leur nouvelle sorte : c'est une donnée valide, pas une donnée abîmée.

## 10. Bilan

- **Fait** : « Changer en… » sur les pages, dans le menu « ⋯ » et dans « Modifier » ; le changement d'un bloc, au même identifiant, avec tous les liens ; l'encadré ; les deux corrections du web.
- **Gardé** : les tables, sans migration ; une chose faite garde sa sorte.
- **Pour plus tard** : un rappel qui se répète devient un moment avec la fiche 076 ; les étapes d'un moment se voient avec la fiche 065.
- **Suite** : la fiche **065**, les étapes.
