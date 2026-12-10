# FICHE OPÉRATOIRE N° 063 — Le formulaire unique, pour créer

Projet : **Junix Pulse** · Date : 10 décembre 2026 · Suite de : [FICHE 062](FICHE-062-les-mots.md) · Décidé dans : [ÉTUDE 002](../etudes/ETUDE-002-modele-de-l-appli.md), sections 8 et 9 · Maquette validée : [fiche-063-formulaire-unique.html](../etudes/maquettes/fiche-063-formulaire-unique.html), avec les recommandations A et B

---

## 1. Objectif

| Avant | Après |
|---|---|
| Le « + » ouvrait une feuille : « Une chose à faire » ou « Un moment ». Chaque choix ouvrait son propre formulaire. | Le « + » ouvre **directement un seul formulaire**. On écrit ce qu'il y a à faire, puis on répond à **« Quand ? »**. L'appli range la chose toute seule, et l'en-tête dit ce qu'elle devient. |

| Quand ? | Enregistré comme |
|---|---|
| **Pas de date** | une tâche |
| **Un jour** | une tâche, ou un rappel quand « Me prévenir » est allumé |
| **À une heure** | un rappel |
| **De … à …** | un moment |

Les deux points tranchés à la validation :
- **A.** Un nouveau niveau **« Sans sonnerie »**. Avec « À une heure » ou « De … à … », éteindre « Me prévenir » garde l'heure et la place dans le Planning, mais rien ne sonne.
- **B.** Toucher un **créneau vide du Planning** ouvre « De … à … » sur une heure.

| | | |
|---|---|---|
| ![Un jour](images/fiche-063-un-jour.jpg) | ![À une heure](images/fiche-063-a-une-heure.jpg) | ![Pas de date](images/fiche-063-pas-de-date.jpg) |
| *Figure 63-1 — Le « + » ouvre le formulaire : Un jour, Aujourd'hui* | *Figure 63-2 — À une heure : la cloche, « Ajouter une fin ? »* | *Figure 63-3 — Pas de date : rien ne sonne* |
| ![Un créneau du Planning](images/fiche-063-creneau-moment.jpg) | ![Sans sonnerie](images/fiche-063-sans-sonnerie.jpg) | |
| *Figure 63-4 — Le créneau de 20 h : De … à …, en ambre* | *Figure 63-5 — Me prévenir éteint : « Sans sonnerie »* | |

*Captures réelles (web, en français).*

## 2. État de départ

| À vérifier | Comment | Résultat attendu |
|---|---|---|
| La fiche 062 est commitée | `git log --oneline -1` | `0ac96d3 feat(mots): …` |
| Tout passe | `npx jest` | `Tests: 2448 passed` |

## 3. Matériel

Rien de nouveau : aucune dépendance ajoutée.

## 4. Hypothèses

- **Créer seulement.** Modifier une chose enregistrée ouvre encore les anciens formulaires (`TodoForm`, `MomentForm`), jusqu'à la fiche 064. Les autres chemins de création (`/tasks/new`, `/reminders/new`, `/events/new` depuis l'onglet « À faire », la page d'une personne, la liste des rappels) changent aussi en 064.
- **Les données ne changent pas de forme.** Une tâche, un rappel ou un moment se rangent dans leur table, comme avant. Aucune migration.
- **« Sans sonnerie » n'est pas une colonne.** C'est une valeur de plus, `silent`, dans `alert_level` (rappels et moments). Elle n'est **pas** un cran sous « Discrète » : aucune notification n'est prévue du tout. La sauvegarde l'accepte.
- **Les anciens formulaires de modification gardent « Sans sonnerie ».** Avant, ils remettaient le niveau à « Auto » en enregistrant. Sans ce correctif, une chose « Sans sonnerie » modifiée se serait remise à sonner.
- **La dictée garde ses deux analyses** (à faire, moment) jusqu'à la fiche 074. Une nouvelle règle choisit seulement laquelle remplit le formulaire, et la réponse à « Quand ? ».
- **Pas d'emoji dans les textes** (règle du projet) : la cloche est l'icône de l'en-tête.

## 5. Carte de l'intervention

| Fichier | Action |
|---|---|
| `domain/enums/index.ts` | `NIVEAU_SANS_SONNERIE = 'silent'`, `NIVEAUX_CHOISIS`, type `NiveauChoisi` |
| `domain/entities/index.ts` | `alertLevel?: NiveauChoisi` sur `Rappel` et `Evenement` |
| `domain/rules/regles-niveau-notif.ts` | `niveauChoisiDe` lit `silent` ; nouvelle `sansSonnerie(élément)` |
| `domain/rules/regles-notif-rappels.ts`, `regles-notif-elements.ts` | un élément « Sans sonnerie » n'a aucune notification |
| `services/backup-service.ts` | `alert_level` accepte `silent` |
| dépôts, cas d'usage, `edit-loaders.ts` | le type `NiveauChoisi` ; `location` à la création d'une tâche ou d'un rappel |
| `features/create/TodoForm.tsx`, `MomentForm.tsx` | gardent « Sans sonnerie » quand on modifie |
| `domain/rules/regles-formulaire-unique.ts` (**nouveau**) | les règles pures : la sorte depuis « Quand ? », Me prévenir, l'ouverture, l'heure par défaut, « Plus d'options » |
| `domain/rules/regles-dictee-formulaire.ts` | `quandDepuisPhrase(phrase)` |
| `features/create/FormulaireUnique.tsx` (**nouveau**) | le formulaire |
| `app/new.tsx` (**nouveau**), `app/_layout.tsx` | la route `/new`, en fenêtre |
| `features/create/new-item-route.ts` | `routeNouvelleChose(jour, heure)` remplace `newItemRoute` |
| `app/(tabs)/index.tsx`, `app/(tabs)/calendar.tsx` | le « + », le créneau et le bouton flottant ouvrent `/new` |
| `components/create/NewItemChooser.tsx` et son test | **supprimés** (la feuille « Que voulez-vous ajouter ? ») |
| `i18n/messages-rest-fr.ts`, `-en.ts` | 14 textes `unique.*` ajoutés ; les 14 textes `create.*` de la feuille retirés |
| `__tests__/formulaire-unique.test.ts` (**nouveau**) | 24 tests |

## 6. Sauvegarde

`git status` : seuls ces fichiers (hors `docs/motion/` et FICHE-M01). Aucune migration, aucune donnée touchée.

## 7. Pas à pas

### 7.1 Le niveau « Sans sonnerie »

Dans `domain/enums/index.ts`, à côté des trois niveaux :

```ts
export const NIVEAU_SANS_SONNERIE = 'silent' as const;
export const NIVEAUX_CHOISIS = [...NIVEAUX_ALERTE, NIVEAU_SANS_SONNERIE] as const;
export type NiveauChoisi = (typeof NIVEAUX_CHOISIS)[number];
```

`NIVEAUX_ALERTE` ne change pas : les crans (la nuit, la priorité) restent calculés sur Discrète, Normale et Alarme.

Dans `regles-niveau-notif.ts` :

```ts
export function niveauChoisiDe(valeur: unknown): NiveauChoisi | null {
  if (valeur === NIVEAU_SANS_SONNERIE) return NIVEAU_SANS_SONNERIE;
  return estNiveau(valeur) ? valeur : null;
}

export function sansSonnerie(element: { alertLevel?: NiveauChoisi | null }): boolean {
  return element.alertLevel === NIVEAU_SANS_SONNERIE;
}
```

Les deux règles qui prévoient les notifications ignorent ces éléments :
- les rappels : `… && !sansSonnerie(rappel)` dans le filtre des actifs. Cela couvre aussi les répétitions « à confirmer » ;
- les moments : `sansSonnerie(evenement)` saute « 15 min avant » **et** « Partir … min avant ».

La sauvegarde : `alert_level: ['discreet', 'normal', 'alarm', 'silent']` pour `reminders` et `events`.

### 7.2 Les règles du formulaire

`domain/rules/regles-formulaire-unique.ts`, pur et testé :

| Fonction | Ce qu'elle dit |
|---|---|
| `sorteDepuisQuand(quand, mePrevenir)` | `task`, `reminder` ou `event` (tableau de la section 1) |
| `mePrevenirPropose(quand)` | pas pour « Pas de date » |
| `mePrevenirAuDepart(quand)` | éteint pour « Un jour », allumé pour « À une heure » et « De … à … » |
| `estSansSonnerie(quand, mePrevenir)` | « À une heure » ou « De … à … », éteint |
| `ouvertureFormulaire({ jour, heure, alerte })` | un jour **et** une heure (un créneau) : « De … à … » ; sinon « Un jour » |
| `heureParDefaut(jour, maintenant)` | l'heure pleine suivante aujourd'hui, 9:00 un autre jour |
| `champsPlusUnique(quand, mePrevenir)` | ce qui est replié sous « Plus d'options » |

« Plus d'options », selon la maquette (section 3) :

| Ce que ça devient | Plus d'options |
|---|---|
| une tâche | priorité, échéance, temps pour le faire, sous-tâches, lieu, étiquettes, couleur |
| un rappel qui sonne | temps pour le faire, lieu, étiquettes, couleur (la priorité est sous « Me prévenir ») |
| un rappel sans sonnerie | priorité, temps, lieu, étiquettes, couleur |
| un moment | disponibilité, étiquettes, couleur (plus la priorité s'il ne sonne pas) ; le lieu est visible |

### 7.3 Le formulaire

`features/create/FormulaireUnique.tsx` reprend les briques des deux formulaires d'avant. Dans l'ordre :
1. « Dicter tout » (sur le téléphone), puis les liens **Une phrase** (`/capture`) et **Invitation** (`/invite`) ;
2. Quoi (titre et notes) ;
3. Type de moment, seulement pour « De … à … » ;
4. **Quand ?** : les 4 puces. Ensuite :
   - pour « Un jour » et « À une heure », les jours (Aujourd'hui, Demain, Lundi prochain, Autre date) ;
   - pour « À une heure », l'heure et le lien **« Ajouter une fin ? En faire un moment »** ;
   - pour « De … à … », le début et la fin ;
5. Où et « Partir … min avant », pour un moment ;
6. **Alerte** : l'interrupteur « Me prévenir » (absent sans date). Allumé, il montre la priorité. Pour un rappel s'y ajoutent aussi « Ce que tu feras », « Répéter » et « À confirmer ». Pour « Un jour », l'heure de l'alerte vient en premier ;
7. Avec qui ;
8. Plus d'options.

Ce qui est tapé reste quand on change de réponse : il n'y a qu'un seul état pour le titre, le jour et l'heure. Le début d'un moment, c'est le jour et l'heure ; sa fin suit le début et garde la durée.

Enregistrer appelle le cas d'usage de la sorte : `TaskUseCases.createTask`, `createReminder` ou `EventUseCases.createEvent`. Avec « Sans sonnerie », le niveau passé est `NIVEAU_SANS_SONNERIE`. Sans sonnerie, un rappel n'a ni action, ni répétition, ni « à confirmer ».

> **Écart avec la maquette** : la section de l'interrupteur s'appelle **« Alerte »**. Avec « Me prévenir » au-dessus et sur l'interrupteur, le mot s'affichait deux fois l'un sous l'autre (vu sur le web).

### 7.4 La dictée choisit « Quand ? »

Dans `regles-dictee-formulaire.ts` :

```ts
export function quandDepuisPhrase(phrase: string): ReponseQuand {
  const reste = sans(phrase, [notesDe(phrase)]);
  if (/* « pendant 2 h », « jusqu'à 23 h », « for 2 hours », « until 11 » */) return 'range';
  const sansTemps = sans(reste, [dureeTacheDe(reste)]);   // « ça prend 30 min » n'est pas une heure
  if (HEURE_DITE.test(sansTemps)) return 'time';
  if (ditUnJour(sansTemps) || /* « tous les lundis » */) return 'day';
  return 'none';
}
```

Puis `range` remplit avec l'analyse d'un moment, et les autres réponses avec celle d'un « À faire ». « Compris : … » commence par la réponse choisie.

### 7.5 Le « + » et le Planning

- `routeNouvelleChose(jour, heure)` donne `{ pathname: '/new', params: { defaultDate, defaultHour } }`.
- L'Accueil : « + À faire ou moment » et « Planifier » (fil vide) ouvrent `/new`.
- Le Planning :
  - le bouton flottant ouvre `/new` sur le jour choisi ;
  - un créneau vide (Journée, Semaine) ouvre `/new` sur ce jour et cette heure, donc « De … à … ».
- `NewItemChooser` et ses textes `create.*` sont retirés.

> **Note** : les types de routes d'Expo (`.expo/types/router.d.ts`, hors git) ne connaissaient pas `/new`. Ils se régénèrent au prochain `expo start`. Pour `tsc`, la ligne `/new` y a été ajoutée à la main en attendant.

### 7.6 Les tests

`src/__tests__/formulaire-unique.test.ts` (24 tests) :
- la sorte pour chaque réponse, avec et sans « Me prévenir » ;
- quand « Me prévenir » est proposé, et allumé au départ ;
- l'ouverture : par défaut, depuis « Rappels », depuis un créneau ;
- l'heure par défaut ;
- la route `/new` ;
- « Plus d'options » pour chaque cas ;
- la dictée, 9 phrases FR et EN : « pendant 2 h » → De … à …, « demain à 18 h » → À une heure, « vendredi » → Un jour, « tous les lundis » → Un jour, « ça prend 30 min » → Pas de date ;
- « Sans sonnerie » :
  - il se lit et se reconnaît ;
  - un rappel n'a aucune notification, même répété et à confirmer ;
  - un moment n'a ni « avant », ni « partir » ;
  - la sauvegarde l'accepte, et refuse un niveau inconnu.

Retiré : `new-item-chooser.test.tsx` (la feuille n'existe plus).

## 8. Vérification

| Contrôle | Commande | Résultat |
|---|---|---|
| Tous les tests | `npx jest` | `Test Suites: 119 passed`, `Tests: 2466 passed` |
| Les types | `npx tsc --noEmit` | aucune erreur |
| Le style | `npx eslint src` | aucune erreur |
| Web, le « + » de l'Accueil | toucher « + À faire ou moment » | `/new` s'ouvre : « À faire · Aujourd'hui », Un jour (figure 63-1) |
| Web, À une heure | toucher la puce | la cloche, « Aujourd'hui · 21:00 », « Ajouter le rappel » (figure 63-2) |
| Web, Ajouter une fin | toucher le lien | « Moment », en ambre, le titre gardé, 21:00 → 22:00 |
| Web, Pas de date | toucher la puce | « Sans date, rien ne sonne », pas de Me prévenir (figure 63-3) |
| Web, un créneau | toucher le créneau de 20 h | `/new?defaultDate=…&defaultHour=20`, De … à …, 20:00 → 21:00 (figure 63-4) |
| Web, le bouton flottant du Planning | le toucher | `/new?defaultDate=…`, Un jour |
| Web, enregistrer | un moment « Sans sonnerie » (figure 63-5), une tâche sans date avec un lieu, un rappel à 21:00 | le moment au Planning (21:00 – 22:00) ; la tâche dans « Sans heure » ; le rappel dans « Aujourd'hui · 21:00 » |
| Web, console | après les essais | aucune erreur |

Non vérifié :
- sur le téléphone ;
- la dictée à voix haute (pas de micro sur le web ; les phrases sont couvertes par les tests) ;
- qu'aucune notification ne part vraiment pour le moment « Sans sonnerie » (la règle est testée, le téléphone non) ;
- le mode sombre.

## 9. Retour arrière

```powershell
git checkout -- src
```

Puis :
- supprimer les nouveaux fichiers : `src/app/new.tsx`, `src/features/create/FormulaireUnique.tsx`, `src/domain/rules/regles-formulaire-unique.ts` et `src/__tests__/formulaire-unique.test.ts` ;
- supprimer les cinq images et cette fiche.

Une chose enregistrée « Sans sonnerie » avant le retour arrière garde `silent` dans la base. L'ancienne version le lit comme « Auto » : elle se remet à sonner, rien ne se perd. En revanche, une sauvegarde faite après cette fiche, avec un élément « Sans sonnerie », serait refusée par l'ancienne version.

## 10. Bilan

- **Fait** :
  - le « + » et le Planning ouvrent un seul formulaire ;
  - « Quand ? » range la chose en tâche, rappel ou moment ;
  - « Sans sonnerie » existe ;
  - un créneau ouvre « De … à … » ;
  - la dictée choisit la réponse.
- **Gardé** : les trois tables, les anciens formulaires pour modifier, les autres chemins de création.
- **Suite** : la fiche 064 :
  - le formulaire unique modifie aussi ;
  - toutes les routes passent par lui ;
  - les notifications, le widget, la capture et les invitations s'y branchent.

  Ensuite, la question d'un APK intermédiaire.
