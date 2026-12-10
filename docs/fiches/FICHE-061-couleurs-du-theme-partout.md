# FICHE OPÉRATOIRE N° 061 — Les couleurs du thème partout

Projet : **Junix Pulse** · Date : 10 décembre 2026 · Suite de : [FICHE 060](FICHE-060-fondations-3c.md) · Décidé dans : [ÉTUDE 002](../etudes/ETUDE-002-modele-de-l-appli.md), décision 19.4 · Maquette validée : [fiche-061-couleurs.html](../etudes/maquettes/fiche-061-couleurs.html)

---

## 1. Objectif

| Avant | Après |
|---|---|
| Le Planning avait **ses propres couleurs, écrites dans le code** : bleu (moments), violet (rappels), vert (tâches). Changer de thème ne le changeait pas. | Il prend **les couleurs de ton thème**, comme les formulaires et l'onglet À faire : Moment pour les moments, À faire pour les tâches et les rappels. |
| L'appli se contredisait : la vue Semaine peignait déjà les moments en ambre et les rappels en cyan, mais sa légende disait bleu et violet. | Une seule règle (`allurePlanning`) pour les vues Jour, Semaine et Mois, l'Agenda et les deux légendes. |
| — | Une couleur **facultative « Ce qui sonne »** dans l'éditeur de thème. Par défaut, elle vaut « Comme À faire ». Si on la choisit, les rappels la prennent partout. |

Ce qui ne change pas :
- la couleur choisie pour une carte l'emporte toujours (et maintenant aussi dans les vues Jour, Semaine et Mois, où elle manquait) ;
- les sortes de moment gardent leurs couleurs ;
- l'urgent reste rouge ;
- l'agenda du téléphone garde son vert ;
- la couleur principale (boutons, onglet choisi) ne bouge pas.

| | | |
|---|---|---|
| ![Semaine, thème Junix](images/fiche-061-semaine-junix.jpg) | ![L'éditeur de thème](images/fiche-061-editeur.jpg) | ![Jour, avec Ce qui sonne](images/fiche-061-jour-sonne.jpg) |
| *Figure 61-1 — Semaine, thème Junix : la légende « Moments · À faire · Rappels · Urgent » aux couleurs du thème* | *Figure 61-2 — L'éditeur : la ligne « Ce qui sonne » (le rond pointillé = comme À faire)* | *Figure 61-3 — Jour, avec « Ce qui sonne » en violet : la légende à 4 lignes, le rappel en violet* |

*Captures réelles (web, 375 px, en anglais).*

## 2. État de départ

| À vérifier | Comment | Résultat attendu |
|---|---|---|
| La fiche 060 est commitée | `git log --oneline -1` | `69692f2 feat(3c): the foundations of model 3-C (migration 47, etapes table)` |
| Tout passe | `npx jest` | `Tests: 2437 passed` |

## 3. Matériel

Rien de nouveau.

## 4. Hypothèses

- **Une seule source pour les couleurs du Planning** : `couleursPlanning(palette)` lit `palette.famille` (que `colorer` remplit avec les couleurs du thème). Plus aucune couleur de famille écrite en dur dans le Planning.
- **« Ce qui sonne »** est rangée sous le nom `ringing` dans le choix de couleurs et dans les thèmes de l'utilisateur (JSON des réglages). Les noms rangés restent en anglais, comme `primary`, `todo`, `moment` (convention du 2 décembre). Absente, rien ne change. **Les réglages déjà enregistrés se relisent tels quels** (testé).
- Les thèmes de Junix n'ont pas de « Ce qui sonne ». Elle se choisit dans un thème à soi.
- Un moment **« Autre »** (ou sans sorte) prend la couleur Moment du thème. Les autres sortes gardent leur couleur propre.
- **La lueur des cartes** du Planning suit leur couleur (`accentColor` de `GlowCard`), sauf l'urgent (rouge, avec son halo) et l'agenda du téléphone.
- Les blocs de l'emploi du temps personnel (travail, études, sport…) ne sont pas des familles : ils gardent leurs couleurs.

## 5. Carte de l'intervention

| Fichier | Action |
|---|---|
| `constants/themes-couleurs.ts` | `ringing` facultative : `CouleursTheme`, `ChoixCouleurs`, lecture du choix et de la bibliothèque, `choixThemePerso`, `estChoixParDefaut` |
| `constants/palettes.ts` | `famille.sonne` facultative, remplie par `colorer` |
| `constants/allure-planning.ts` | `couleursPlanning`, `legendePlanning` ; `allurePlanning` suit le thème et la couleur choisie (`couleurChoisie`) ; `accentMoment` et `accentTache` retirés |
| `constants/sortes-moments.ts` | « Autre » prend la couleur Moment du thème |
| `components/planning/PlanningCard.tsx` | la lueur prend la couleur de la carte |
| `components/planning/DayTimeGrid.tsx` | la légende ; la couleur des cartes ; la lueur des tâches sans heure |
| `components/schedule/WeeklyTimetableGrid.tsx` | la légende |
| `app/(tabs)/calendar.tsx` | les rappels de la Semaine ; la couleur choisie dans Semaine et Mois ; l'Agenda |
| `components/settings/ThemeEditorPanel.tsx` | la ligne « Ce qui sonne » |
| `components/settings/ColorThemePicker.tsx` | les trois « slots » nommés ; une couleur perso changée suit aussi dans « Ce qui sonne » |
| `i18n/messages-rest-fr.ts`, `-en.ts` | les textes de la ligne et des légendes |
| `__tests__/couleurs-du-theme-partout.test.ts` (**nouveau**) | les tests |

## 6. Sauvegarde

`git status` : seuls ces fichiers (hors `docs/motion/` et FICHE-M01). Aucune migration. Les réglages de couleurs gardent leur forme : un champ facultatif s'y ajoute.

## 7. Pas à pas

### 7.1 « Ce qui sonne » dans le thème

Dans `src/constants/themes-couleurs.ts`, `CouleursTheme` gagne un champ facultatif :

```ts
  /**
   * « Ce qui sonne » (fiche 061, étude 002 décision 19.4) : facultative. Absente, les rappels
   * prennent la couleur d'« À faire ». Nom rangé tel quel dans les réglages (il reste).
   */
  readonly ringing?: IdCouleur;
```

`ChoixCouleurs` aussi (`ringing?: IdCouleur`). Puis, partout où un choix ou un thème est lu ou fait, `ringing` suit **seulement s'il est présent** :

```ts
// couleursDuChoix
  const sonne = idCouleurDe(choix.ringing);
  return {
    primary: idCouleurDe(choix.primary) ?? theme.primary,
    todo: idCouleurDe(choix.todo) ?? theme.todo,
    moment: idCouleurDe(choix.moment) ?? theme.moment,
    ...(sonne ? { ringing: sonne } : {}),
  };
```

Même geste dans `lireChoixCouleurs`, `lireBibliotheque` et `choixThemePerso`. Une valeur inconnue est ignorée (comme pour les trois autres). `estChoixParDefaut` répond « non » dès qu'une couleur « Ce qui sonne » est choisie.

### 7.2 La palette

Dans `src/constants/palettes.ts`, `famille` gagne `readonly sonne?: string;`, et `colorer` la remplit :

```ts
    famille: {
      todo: todo.defaut,
      moment: moment.defaut,
      ...(couleurs.ringing ? { sonne: pastillePour(couleurs.ringing)[mode].defaut } : {}),
    },
```

### 7.3 La règle du Planning

Dans `src/constants/allure-planning.ts`, `accentMoment` et `accentTache` (les couleurs en dur) sont remplacées par :

```ts
export function couleursPlanning(palette: Pick<PaletteTheme, 'famille'>) {
  return {
    moment: palette.famille.moment,
    aFaire: palette.famille.todo,
    sonne: palette.famille.sonne ?? palette.famille.todo,
    sonneAPart: !!palette.famille.sonne,
  };
}
```

`legendePlanning(palette)` en fait les lignes de la légende : Moments ; puis « À faire · Rappels » (ou « À faire » et « Rappels » séparés si « Ce qui sonne » existe) ; puis Urgent.

`allurePlanning` reçoit `couleurChoisie` (la couleur de la carte, fiche 043) et l'applique avant tout, sauf sur le rouge d'un rappel urgent :

```ts
  const choisie = (famille: 'todo' | 'moment') =>
    details.couleurChoisie ? couleurCarte(palette, details.couleurChoisie, famille) : undefined;
  // moment : choisie('moment') ?? (couleur de sa sorte, ou couleurs.moment)
  // rappel : urgent ? rouge : choisie('todo') ?? couleurs.sonne
  // tâche  : choisie('todo') ?? couleurs.aFaire
```

Dans `src/constants/sortes-moments.ts`, `couleurMoment` accepte la palette complète : pour « Autre », elle rend `palette.famille.moment`.

### 7.4 Les vues

- **Les légendes** (`DayTimeGrid`, `WeeklyTimetableGrid`) dessinent `legendePlanning(...)` au lieu de trois points fixes.
- **Les cartes** : `allurePlanning(..., { couleurChoisie: element.color })` dans la vue Jour, les « looks » de la Semaine et les éléments du Mois (`calendar.tsx`).
- **La lueur** : `PlanningCard` passe `accentColor={look.couleur}` à `GlowCard`, sauf pour `urgent` et `neutral`.
- **L'Agenda** : l'icône et la lueur des moments et des rappels prennent leur couleur. Un rappel urgent garde sa lueur rouge.
- Les tâches sans heure de la vue Jour prennent la lueur d'À faire.

### 7.5 L'éditeur de thème

Dans `ThemeEditorPanel.tsx`, après les trois couleurs, une ligne « Ce qui sonne » qui s'ouvre comme les autres. Sa première pastille est un **rond pointillé** : « Comme À faire » (elle retire `ringing`). Sous la ligne, l'aide : « Facultatif : pour distinguer les rappels des autres choses à faire ». Le titre de la section devient « Ses couleurs (parmi toutes, et les vôtres) ».

Dans `ColorThemePicker.tsx` et `ThemeEditorPanel.tsx`, `Slot` devient `'primary' | 'todo' | 'moment'` (les trois couleurs que tout thème a), et changer une couleur perso la remplace aussi dans « Ce qui sonne ».

### 7.6 Les textes

FR / EN : `themeEditor.ringing` (Ce qui sonne / What rings), `themeEditor.ringingSame` (Comme À faire / Same as To do), `themeEditor.ringingHint`, `legend.moments`, `legend.todo`, `legend.todoAndReminders`, `legend.reminders`, `legend.urgent`.

### 7.7 Les tests

`src/__tests__/couleurs-du-theme-partout.test.ts` (8 tests) :
- le Planning prend les couleurs du thème, et celles d'un thème à soi (rose et vert), en clair et en sombre ;
- une sorte de moment garde sa couleur, et « Autre » prend celle du thème ;
- l'urgent reste rouge, et la couleur choisie d'une carte l'emporte ;
- sans « Ce qui sonne », la légende met À faire et Rappels ensemble. Avec, elle les sépare, et les rappels la prennent ;
- une ancienne valeur rangée (sans `ringing`) se relit à l'identique. Une valeur inconnue est ignorée.

## 8. Vérification

| Contrôle | Commande | Résultat |
|---|---|---|
| Tous les tests | `npx jest` | `Test Suites: 118 passed`, `Tests: 2445 passed` |
| Les types | `npx tsc --noEmit` | aucune erreur |
| Le style du code | `npx eslint` sur les fichiers touchés | aucune erreur |
| Web, thème Junix | Planning › Semaine | légende `Moments` = rgb(168, 80, 10) (#A8500A), `To do · Reminders` = rgb(14, 116, 144) (#0E7490), `Urgent` rouge (mesuré dans la page) |
| Web, « Ce qui sonne » | Réglages › Tous les thèmes › Créer : « What rings » en violet, enregistrer ; puis Planning | la légende passe à 4 lignes, `Reminders` = rgb(107, 70, 193) ; vue Jour : le rappel « Appeler maman » en violet (figure 61-3) |
| La console | — | aucune erreur nouvelle |

## 9. Retour arrière

```powershell
git checkout -- "src/app/(tabs)/calendar.tsx" src/components/planning/DayTimeGrid.tsx src/components/planning/PlanningCard.tsx src/components/schedule/WeeklyTimetableGrid.tsx src/components/settings/ColorThemePicker.tsx src/components/settings/ThemeEditorPanel.tsx src/constants/allure-planning.ts src/constants/palettes.ts src/constants/sortes-moments.ts src/constants/themes-couleurs.ts src/i18n/messages-rest-en.ts src/i18n/messages-rest-fr.ts
```

Puis supprimer `src/__tests__/couleurs-du-theme-partout.test.ts`, les trois images et cette fiche. Un thème déjà enregistré avec « Ce qui sonne » se relirait sans elle : rien ne casse.

## 10. Bilan

- **Fait** : le Planning (Jour, Semaine, Mois, Agenda, légendes) suit ton thème. « Ce qui sonne » existe, facultative. La couleur d'une carte s'applique maintenant aussi dans les vues Jour, Semaine et Mois.
- **Vu sur le web** : la légende et les cartes avec Junix, puis avec un thème « Ce qui sonne » violet.
- **Pas vu** : le mode sombre à l'écran (couvert par un test), le téléphone.
- **Sur la base d'essai du web** (127.0.0.1), le thème « Essai 061 » est resté appliqué. À changer dans Réglages au besoin ; cela ne touche pas ton téléphone.
- Pas d'APK. Prochaine fiche : **062, les mots** (« À faire », la pastille et le filtre « Rappel »), maquette d'abord.
