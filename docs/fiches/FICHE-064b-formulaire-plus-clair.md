# FICHE OPÉRATOIRE N° 064 b — Un formulaire plus clair

Projet : **Junix Pulse** · Date : 11 décembre 2026 · Suite de : [FICHE 064](FICHE-064-formulaire-unique-modifier.md) · Demandée après l'essai du formulaire unique · Maquette validée : [fiche-064b-formulaire-plus-clair.html](../etudes/maquettes/fiche-064b-formulaire-plus-clair.html), avec les recommandations A, B, C et D

---

## 1. Objectif

| Remarque à l'essai | Après |
|---|---|
| « Dicter tout » et « Une phrase » font presque la même chose ; « Invitation » n'est pas expliquée | Une seule ligne **« Dire ou écrire une phrase »**, dans le formulaire seulement ; « Invitation » passe dans la fenêtre « Ajouter », avec une phrase d'explication |
| Le retour depuis « Une phrase » ou « Invitation » ne revient pas au formulaire | Ces écrans s'ouvrent par-dessus : le retour revient là d'où l'on vient |
| « Quand ? » est trop chargé, mal placé ; un moment le fait descendre sous « Type » | **« À faire \| Moment »** en haut ; « Quand ? » garde trois réponses (Sans date, Un jour, À une heure) et reste **juste sous le titre** |
| La petite fenêtre « À faire / Moment » a disparu | **La fenêtre « Ajouter » revient** sur le « + » de l'Accueil, d'« À faire » et du Planning |
| Reprendre un événement passé le déplace | **« Refaire »** sur la page d'une tâche, d'un rappel et d'un moment : rempli, mais une chose nouvelle. Le mot est écrit : une icône seule se lisait « copier » |

Les quatre points tranchés à la validation :
- **A.** « Un jour » ne sonne plus. Pour être prévenu, « À une heure ». « Me prévenir » ne se montre qu'avec une heure.
- **B.** La ligne « Dire ou écrire une phrase » remplace « Dicter tout » et le lien « Une phrase ». L'écran « Une phrase » reste pour le widget. Après l'essai de la fenêtre, elle n'y figure plus : elle aurait ouvert le même formulaire que les deux cartes, où la ligne est déjà.
- **C.** « Changer en… » (faire évoluer une chose enregistrée) : **la fiche suivante, 064 c**, pas celle-ci.
- **D.** « Refaire » : dans cette fiche.

| | | |
|---|---|---|
| ![La fenêtre Ajouter](images/fiche-064b-fenetre-ajouter.jpg) | ![À faire](images/fiche-064b-a-faire.jpg) | ![Rappel](images/fiche-064b-rappel.jpg) |
| *Figure 64b-1 — La fenêtre « Ajouter » : deux cartes, puis « Coller une invitation reçue »* | *Figure 64b-2 — « À faire | Moment » en haut, la ligne de phrase, « Quand ? » à trois réponses* | *Figure 64b-3 — À une heure : « Rappel », l'heure, puis « Me prévenir »* |
| ![Moment](images/fiche-064b-moment.jpg) | ![Refaire](images/fiche-064b-refaire.jpg) | ![Le bouton Refaire](images/fiche-064b-bouton-refaire.jpg) |
| *Figure 64b-4 — Moment : « Quand ? » au même endroit, le type ensuite* | *Figure 64b-5 — Refaire un moment d'hier : aujourd'hui, mêmes heures* | *Figure 64b-6 — « Refaire », écrit, en haut de la page d'un moment* |

*Captures réelles (web, en français).*

## 2. État de départ

| À vérifier | Comment | Résultat attendu |
|---|---|---|
| La fiche 064 est commitée | `git log --oneline -1` | `63af97f fix(formulaire): …` |
| Tout passe | `npx jest` | 1 échec : `mots-a-faire.test.ts` (voir 7.6) |

## 3. Matériel

Rien de nouveau : aucune dépendance ajoutée.

## 4. Hypothèses

- **Les données ne changent pas.** Les trois tables, les règles de 063 et 064 restent.
- **« Un jour » ne sonne plus** (A). Une chose enregistrée avant comme « un jour avec Me prévenir » est un rappel : elle s'ouvre sur « À une heure », comme tout rappel.
- **« Me prévenir » vit dans « Quand ? »**, sous l'heure. Les réglages de ce qui sonne (priorité, ce que tu feras, répéter, à confirmer) passent sous « Plus d'options ».
- **Un créneau vide du Planning** ouvre toujours directement un Moment, sans la fenêtre.
- **Refaire** reprend le titre, les notes, le lieu, les personnes, les étiquettes, la couleur, l'heure et la durée. Le jour est le même s'il est encore à venir, aujourd'hui s'il est passé. Les sous-tâches ne sont pas reprises.
- **L'heure « 18 h »** (avec une espace) n'était pas lue : la phrase donnait 09:00. La dictée du téléphone écrit l'heure ainsi. Corrigé ici, avec des tests.

## 5. Carte de l'intervention

| Fichier | Action |
|---|---|
| `components/create/FenetreAjouter.tsx` (**nouveau**) | la fenêtre « Ajouter » |
| `components/create/BoutonRefaire.tsx` (**nouveau**) | la pastille « ↻ Refaire », écrite |
| `app/(tabs)/index.tsx`, `app/(tabs)/calendar.tsx`, `features/todo/TodoTabScreen.tsx` | le « + » ouvre la fenêtre |
| `features/create/new-item-route.ts` | `routeNouvelleChose(jour, heure, { quand })`, `routeRefaire(sorte, id)` |
| `app/new.tsx` | lit `when`, `copyOf` et `copyKind` |
| `domain/rules/regles-formulaire-unique.ts` | `REPONSES_A_FAIRE`, un jour ne sonne plus, `famillePermise`, `quandApresBascule`, `jourDeLaCopie` ; « Plus d'options » prend la priorité, ce que tu feras, répéter, à confirmer |
| `components/create/form/FormBricks.tsx` | `LignePhrase` remplace `DictateAll` |
| `features/create/FormulaireUnique.tsx` | « À faire \| Moment », « Quand ? » réordonné, « Me prévenir » dedans, la ligne de phrase, `copie` |
| `app/tasks/[id].tsx`, `app/reminders/[id].tsx`, `app/events/[id].tsx` | `<BoutonRefaire>` en haut |
| `domain/rules/regles-capture.ts` | l'heure « 18 h », « 18 h 30 », « 18 heures » |
| `i18n/messages-rest-fr.ts`, `-en.ts` | textes `addSheet.*` et `unique.*` ajoutés ; `unique.addEnd`, `dayHint`, `sentence`, `invite`, `dictateExample` retirés ; « Sans date » ; l'avis des puces estompées sans le mot « tâche » |
| `__tests__/formulaire-plus-clair.test.ts` (**nouveau**) | 18 tests |
| `__tests__/formulaire-unique.test.ts`, `formulaire-unique-modifier.test.ts` | suivent la décision A |

## 6. Sauvegarde

`git status` : seuls ces fichiers (hors `docs/motion/` et FICHE-M01). Aucune migration.

## 7. Pas à pas

### 7.1 Les règles

```ts
export const REPONSES_A_FAIRE: readonly ReponseQuand[] = ['none', 'day', 'time'];

export function mePrevenirPropose(quand: ReponseQuand): boolean {
  return quand === 'time' || quand === 'range';
}

export function quandApresBascule(famille: 'todo' | 'moment', derniereAFaire: ReponseQuand): ReponseQuand {
  if (famille === 'moment') return 'range';
  return REPONSES_A_FAIRE.includes(derniereAFaire) ? derniereAFaire : 'day';
}
```

`sorteDepuisQuand('day', …)` donne toujours une tâche. `ouvertureFormulaire({ alerte: true })` ouvre « À une heure ».

### 7.2 La fenêtre « Ajouter »

Une `Modal` en bas de l'écran :
- **À faire** ouvre `/new` ;
- **Moment** ouvre `/new?when=range` ;
- **Coller une invitation reçue** ouvre `/invite` avec `router.push` : le retour revient.

Le Planning lui passe le jour choisi.

### 7.3 Le formulaire

Dans l'ordre :
1. **À faire | Moment**. En modifiant, l'autre case est estompée ; la toucher montre l'avis de la sorte.
2. **Dire ou écrire une phrase**, repliée. Ouverte : le micro (Android), un champ, « Remplir », puis « Compris : … ».
3. **Quoi**.
4. **Quand ?** :
   - À faire : Sans date · Un jour · À une heure, les jours, l'heure (À une heure) ;
   - Moment : début et fin ;
   - puis « Me prévenir », avec une heure seulement.
5. **Type** et **Où**, pour un Moment.
6. **Avec qui**, **Plus d'options**.

L'en-tête dit « Rappel » pour un À faire à une heure. Le lien « Ajouter une fin ? En faire un moment » disparaît : c'est la case Moment.

### 7.4 Refaire

La pastille « ↻ Refaire » est écrite en toutes lettres : la première version, une icône seule (deux carrés), se lisait « copier ». `routeRefaire(sorte, id)` ouvre `/new?copyOf=…&copyKind=…`. Le formulaire lit la chose avec les mêmes chargements que la modification, puis enregistre une **nouvelle** chose. Le sous-titre commence par « Refaire ».

### 7.5 L'heure dite avec une espace

```ts
// regles-capture.ts, heureExplicite
const trouveH = minuscules.match(/\b([0-1]?[0-9]|2[0-3]) ?h(?:eures?)?(?: ?([0-5][0-9]))?\b/i);
```

### 7.6 Les tests

`formulaire-plus-clair.test.ts` (18 tests) :
- les trois réponses d'un À faire ; un jour ne sonne plus ;
- « Ajouter un rappel » ouvre « À une heure » ;
- les réglages de la sonnerie sous « Plus d'options » ;
- la bascule ; l'autre case estompée en modifiant ;
- « Quand ? » sous le titre, avant le type ;
- la route du Moment ; la fenêtre sans la phrase ; le « + » des trois écrans ;
- plus de `router.replace` dans le formulaire ;
- Refaire : la route, le jour, les trois pages, le mot écrit ;
- l'heure : « 18 h », « 18h », « 18 h 30 », « 18 heures », « 9h15 ».

> **Correction de la fiche 064** : l'avis des puces estompées (commit `63af97f`) employait le mot « tâche ». La fiche 062 l'a retiré de l'appli, et `mots-a-faire.test.ts` échouait. Seuls les tests du formulaire et des textes avaient été lancés avant ce commit. L'avis dit maintenant « À faire ».

## 8. Vérification

| Contrôle | Commande | Résultat |
|---|---|---|
| Tous les tests | `npx jest` | `Test Suites: 121 passed`, `Tests: 2498 passed` |
| Les types | `npx tsc --noEmit` | aucune erreur |
| Le style | `npx eslint src` | aucune erreur |
| Web, le « + » de l'Accueil | le toucher | la fenêtre « Ajouter » (figure 64b-1) |
| Web, « À faire » | toucher la carte | `/new` : la bascule, la ligne de phrase, trois réponses (figure 64b-2) |
| Web, À une heure | toucher la puce | « Rappel », l'heure, « Me prévenir » dessous (figure 64b-3) |
| Web, Moment | toucher la case | « Quand ? » au même endroit, le type après (figure 64b-4) ; revenir à À faire retrouve « À une heure » |
| Web, une phrase | dans le formulaire : « demain à 18 h essai six quatre appeler Paul », Remplir, Ajouter | « Compris : À une heure · sam. 12 déc. · 18:00 » ; le rappel est dans « À faire », demain 18:00 |
| Web, « À faire » | le « + », puis « Coller une invitation reçue », puis retour | la fenêtre ; `/invite` ; le retour revient sur `/tasks` |
| Web, Refaire | sur « Essai 064 moment » du 10 décembre | rempli, aujourd'hui 21:00 → 22:00, « Sans sonnerie » gardé (figure 64b-5) ; enregistré : la copie aujourd'hui, l'original reste le 10 |
| Web, le « + » du Planning | le toucher | la fenêtre, avec « Vendredi 11 Décembre » ; « À faire », « Moment », puis « Autre façon : Coller une invitation reçue » (figure 64b-1) |
| Web, la pastille | la page d'un moment et d'un rappel | « ↻ Refaire » à côté de « Modifier » (figure 64b-6) |

Non vérifié :
- sur le téléphone, dont **le micro** de la ligne de phrase ;
- le mode sombre.

## 9. Retour arrière

```powershell
git checkout -- src docs/fiches/FICHE-064-formulaire-unique-modifier.md
```

Puis supprimer `src/components/create/FenetreAjouter.tsx`, `src/components/create/BoutonRefaire.tsx`, `src/__tests__/formulaire-plus-clair.test.ts`, les six images et cette fiche. Aucune donnée n'a changé.

## 10. Bilan

- **Fait** : la fenêtre « Ajouter », « À faire | Moment » en haut, « Quand ? » plus court et toujours sous le titre, la ligne de phrase, le retour qui revient, « Refaire », l'heure « 18 h ».
- **Gardé** : les tables, les règles de modification, l'écran « Une phrase » pour le widget.
- **Suite** : la fiche **064 c**, « Changer en… » (faire évoluer une chose enregistrée), puis la fiche 065.
