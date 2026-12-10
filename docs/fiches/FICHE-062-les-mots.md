# FICHE OPÉRATOIRE N° 062 — Les mots

Projet : **Junix Pulse** · Date : 10 décembre 2026 · Suite de : [FICHE 061](FICHE-061-couleurs-du-theme-partout.md) · Décidé dans : [ÉTUDE 002](../etudes/ETUDE-002-modele-de-l-appli.md), décision 19.1 C · Maquette validée : [fiche-062-les-mots.html](../etudes/maquettes/fiche-062-les-mots.html)

---

## 1. Objectif

| Avant | Après |
|---|---|
| L'appli parlait de « Tâche » et de « Rappel », comme de deux choses différentes. Allumer « M'alerter à une heure » changeait le titre du formulaire, de « Tâche » à « Rappel ». | La famille s'appelle **À faire** partout. Ce qui sonne garde son mot **Rappel**, et ce qui ne sonne pas est **Sans heure** dans les filtres. Le titre du formulaire reste « À faire », alerte ou pas. |

Seuls les textes changent (FR et EN). Aucun écran ne change de forme, et tes données ne bougent pas.

| | | |
|---|---|---|
| ![L'onglet À faire](images/fiche-062-onglet-a-faire.jpg) | ![Le formulaire avec alerte](images/fiche-062-formulaire.jpg) | ![L'Accueil](images/fiche-062-accueil.jpg) |
| *Figure 62-1 — Le filtre « Tout · Rappels · Sans heure »* | *Figure 62-2 — Le formulaire, alerte allumée : le titre reste « À faire »* | *Figure 62-3 — L'Accueil : la tuile « Sans heure »* |

*Captures réelles (web, 375 px, en français).*

## 2. État de départ

| À vérifier | Comment | Résultat attendu |
|---|---|---|
| La fiche 061 est commitée | `git log --oneline -1` | `26ca76d feat(couleurs): …` |
| Tout passe | `npx jest` | `Tests: 2445 passed` |

## 3. Matériel

Rien de nouveau.

## 4. Hypothèses

- **On change les valeurs, pas les clés.** Les clés de traduction (`tab.tasks`, `planning.taskBadge`…) et les noms dans la base (`tasks`, `reminders`) restent, comme le veut la convention du 2 décembre.
- **Pas d'emoji dans les textes.** C'est une règle du projet, vérifiée par `i18n.test.ts › writes no emoji`. La cloche de la maquette (« Rappel 🔔 ») est donc **l'icône** que l'appli affiche déjà : dans le titre du formulaire, sur les lignes, sur la puce de la capture rapide. Les textes disent seulement « Rappel ».
- **« Sous-tâches » attend la fiche 065**, où elles deviennent des « Étapes ». On ne change pas ce mot deux fois.
- En français, quand il faut un nom au pluriel : **« choses à faire »**. En anglais : **« to-do / to-dos »**, et le filtre **« No time »**.
- **Ce qui reste écrit « tâche » dans le code** :
  - les commentaires ;
  - les messages du journal ;
  - l'outil de développement de la mascotte ;
  - le mot-repère de la dictée (`regles-dictee.ts`) : dire « tâche » doit toujours être compris.

## 5. Carte de l'intervention

| Fichier | Action |
|---|---|
| `i18n/messages.ts`, `messages-rest-fr.ts`, `messages-rest-en.ts` | 111 textes FR et EN (script, clé par clé), et 4 phrases à la main |
| `domain/rules/mascot-message-catalog.ts`, `-en.ts` | les bulles de Pulse |
| `domain/rules/mascot-candidate-rules.ts`, `regles-proposition-habitude.ts` | les propositions de Pulse |
| `app/invite.tsx` | le nom de la sorte d'une invitation : `itemKind.task` / `itemKind.reminder` |
| `__tests__/mots-a-faire.test.ts` (**nouveau**) | les tests |
| 6 tests existants | les mots attendus |

## 6. Sauvegarde

`git status` : seuls ces fichiers (hors `docs/motion/` et FICHE-M01). Aucune migration.

## 7. Pas à pas

### 7.1 Les textes, clé par clé

Un petit script Python (dans le dossier de travail, pas dans le projet) tient une table `clé → (français, anglais)`. Pour chaque clé :
- il trouve la ligne `  'clé': '…',` (une seule, sinon il s'arrête) ;
- il remplace la valeur ;
- il le fait dans la partie française de `messages.ts` ou dans `messages-rest-fr.ts`, puis pareil côté anglais.

Le cœur :

```python
motif = re.compile(r"^(  '" + re.escape(cle) + r"': )(?:'(?:[^'\\]|\\.)*'|\"(?:[^\"\\]|\\.)*\"),[^\n]*$", re.M)
if len(motif.findall(texte)) != 1:
    raise SystemExit(f"{ou}: {cle} trouvée … fois")
texte = motif.sub(lambda m: m.group(1) + json.dumps(valeur, ensure_ascii=False) + ',', texte)
```

Les principaux :

| Clé | Avant | Après (FR / EN) |
|---|---|---|
| `todoTab.noAlert` | Tâches | **Sans heure** / No time |
| `home.tasks` | Tâches | **Sans heure** / No time |
| `itemForm.todo.title` | Tâche | **À faire** / To do |
| `itemForm.todo.titleAlert` | Rappel | **À faire** / To do |
| `itemForm.todo.subtitleAlert` | Ton téléphone te préviendra | **Rappel : ça sonnera** / Reminder: it will ring |
| `itemForm.todo.submit` | Ajouter la tâche | **Ajouter** / Add |
| `itemForm.alertHint` | Sans heure, c'est une tâche… | **Sans heure, ça se coche quand c'est fait. Avec une heure, ton téléphone sonne : c'est un rappel.** |
| `planning.taskBadge`, `home.timeline.task`, `search.type.task`, `capture.kind.task`, `concept.task.title`, `tab.tasks` | Tâche(s) | **À faire** / To do |
| `calendar.tasks` | Tâches planifiées ({count}) | **À faire ce jour ({count})** |
| `timetable.tasksOfDay` | Objectifs & Tâches du jour | **Objectifs & À faire du jour** |
| `capture.confirmTask` | Confirmer et créer la tâche | **Confirmer et ajouter** |
| `tasks.completed`, `tasks.deleted`, `taskNew.created` | Tâche terminée. … | **Fait ✓ · Supprimé. · Ajouté ✓** |
| `goalDetail.link` | Lier une tâche | **Lier une chose à faire** |

Les autres (widget, « Maintenant », bilan, suggestions, objectifs, aides d'accessibilité) suivent la même règle.

> **Écart avec la maquette** : la ligne sous le titre du formulaire devait dire « Rappel : ton téléphone te préviendra ». En majuscules dans l'en-tête, elle était coupée (« …TE PRÉV… », vu sur le web). Elle dit donc **« Rappel : ça sonnera »**.

### 7.2 Les bulles et propositions de Pulse

Mêmes mots dans `mascot-message-catalog.ts` (FR) et `-en.ts` (EN). Exemples :
- « Une tâche se coche quand c'est fait. » → « Une chose à faire se coche quand c'est fait. »
- `{count|tâche|tâches}` → `{count|chose|choses} à faire`
- « Ici, tes tâches et tes rappels. » → « Ici, ce que tu as à faire, avec ou sans heure. »
- en anglais, « 1 task from today remains to do » → « 1 thing from today remains to do » (pour ne pas écrire « to-do… to do »).

### 7.3 Les invitations

`app/invite.tsx` nommait la sorte reçue avec le titre du formulaire. Comme ce titre dit maintenant « À faire » dans les deux cas, il prend `itemKind.task` (« À faire ») et `itemKind.reminder` (« Rappel »).

### 7.4 Les tests

`src/__tests__/mots-a-faire.test.ts` (3 tests) :
- **plus aucun texte** ne contient « tâche » (FR) ni « task » (EN), en dehors de « sous-tâche » et des noms à remplir comme `{tasks}` ;
- les bulles de Pulse non plus ;
- « Rappels » reste, « Sans heure » et « No time » sont là, le formulaire dit « Ajouter » ou « Ajouter le rappel ».

Mis à jour :
- `coherence-017` ;
- `coherence-021` (les cinq notions : « À faire, Rappel, Moment, Habitude, Objectif ») ;
- `i18n` ;
- `suggestion-text` ;
- `widget-locked` ;
- `mascot-message-rules`.

## 8. Vérification

| Contrôle | Commande | Résultat |
|---|---|---|
| Tous les tests | `npx jest` | `Test Suites: 119 passed`, `Tests: 2448 passed` |
| Les types | `npx tsc --noEmit` | aucune erreur |
| Le style | `npx eslint` sur les fichiers touchés | aucune erreur |
| Web, onglet À faire | `/tasks` en français | « Tout 2 · Rappels 1 · Sans heure 1 » (figure 62-1) ; en anglais « No time » |
| Web, formulaire | `/tasks/new?alert=1` | titre « À faire » avec la cloche, « RAPPEL : ÇA SONNERA » en entier (figure 62-2) |
| Web, Accueil | `/` | tuiles « Rappels » et « Sans heure » (figure 62-3) |

## 9. Retour arrière

```powershell
git checkout -- src/i18n src/domain/rules src/app/invite.tsx src/__tests__/coherence-017.test.ts src/__tests__/coherence-021.test.ts src/__tests__/i18n.test.ts src/__tests__/suggestion-text.test.ts src/__tests__/widget-locked.test.ts
```

Puis supprimer `src/__tests__/mots-a-faire.test.ts`, les trois images et cette fiche.

## 10. Bilan

- **Fait** :
  - « Tâche » ne s'affiche plus ;
  - la famille s'appelle « À faire » ;
  - « Rappel » reste pour ce qui sonne, et « Sans heure » sert de filtre ;
  - Pulse parle de la même façon.
- **Vu sur le web** : l'onglet À faire (FR et EN), le formulaire avec alerte, l'Accueil.
- **Pas vu à l'écran** : le Planning, la recherche, la capture rapide, les objectifs. Ce sont les mêmes clés, couvertes par le test qui interdit « tâche » partout.
- **Sur la base d'essai du web** (127.0.0.1), la langue est passée en français.
- **Pause propre possible ici** (étude 002, section 25 : « après 062 »).
- Prochaine fiche : **063, le formulaire unique (créer)**. C'est une grande fiche : maquette d'abord.
