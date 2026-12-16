# ÉTUDE 002 — Le modèle de l'appli : relier, faire évoluer, un seul formulaire ?

Date : 9 décembre 2026 · Statut : **3-C retenu le 9 décembre ; toutes les questions tranchées le 10 décembre (section 21) ; feuille de route validée le 10 décembre (section 27)** · Suite de : [ÉTUDE 001](ETUDE-001-clarifier-et-faire-evoluer.md), sections 1, 12.1, 12.2 et 15

Maquettes : [maquettes/etude-002-modele.html](maquettes/etude-002-modele.html) (à ouvrir dans un navigateur).

Ton message du 9 décembre pose une question de conception qu'on avait effleurée sans la trancher (étude 001, option 1-C) :

- un moment, un rappel et une tâche peuvent-ils **se contenir** les uns les autres ?
- une chose peut-elle **évoluer** d'un type à l'autre, dans les deux sens ?
- ne vaut-il pas mieux **un seul formulaire** ?

Cette étude décrit d'abord ce qui existe vraiment, puis tes besoins, puis trois modèles possibles avec leur coût. Rien n'est construit avant ta décision.

---

## 1. L'existant, tel que le code le fait aujourd'hui

### 1.1 Trois types dans la base, deux familles à l'écran

| | Rappel (`reminders`) | Tâche (`tasks`) | Moment (`events`) |
|---|---|---|---|
| Quand | une **heure** précise (`scheduledAt`) | un **jour** au plus (`scheduledDate`), une échéance (`dueDate`) | un **début et une fin** (`startAt`, `endAt`) |
| Durée | oui, facultative (`estimatedMinutes`, fiche 033) : il occupe alors du temps dans le Planning | « temps pour la faire » (sert au Focus) | sa fin |
| Sonne | oui | non | oui depuis la fiche 023 (niveau, priorité) |
| Se coche | oui | oui | non : il se passe |
| Répétition | oui | non | non |
| Lieu | non | non | oui, avec « partir … min avant » |
| Personnes, étiquettes, couleur | oui | oui | oui |

À l'écran, l'utilisateur voit deux familles (fiche 008) : **À faire** (tâches et rappels, cyan) et **Moment** (ambre).

### 1.2 Les formulaires

- **Deux formulaires** fabriqués par le registre (`src/constants/formulaires.ts`, fiche 012) : `TodoForm` (620 lignes) et `MomentForm` (435 lignes).
- **Dans le formulaire À faire, le type change déjà pendant qu'on le remplit** : l'interrupteur « Alerte » allumé donne un rappel, éteint une tâche. La dictée l'allume toute seule quand une heure est dite.
- **Mais une fois enregistré, le type est figé** : en modification, une tâche n'a plus la section Alerte, un rappel la garde. On ne peut pas non plus faire d'un rappel un moment.

### 1.3 Les liens qui existent

| Lien | Existe ? |
|---|---|
| Tâche → sous-tâches | **Oui, un seul niveau** (table `subtasks`) |
| Rappel → liste à cocher | **Dans la base seulement** (`reminder_checklist_items`) : retirée de l'écran par l'étude 001, 15.2 |
| Tâche → objectif ; habitude → objectif | Oui |
| Rappel, tâche, moment → personnes, étiquettes | Oui |
| Interaction (appel, rencontre) → le rappel, la tâche ou le moment d'où elle vient | Oui |
| **Moment → ses tâches et ses rappels** | **Non** |
| **Rappel → ses tâches** | **Non** |
| **Sous-tâche → sous-sous-tâches** (plusieurs niveaux) | **Non** |
| **Changer le type d'une chose enregistrée** | **Non** |

### 1.4 Ce que l'existant montre déjà

Les trois types **se rapprochent depuis le début** :
- un rappel avec une durée occupe le Planning comme un moment ;
- un moment sonne maintenant comme un rappel ;
- une tâche avec un jour ressemble à un rappel sans heure.

Au fond, ce qui les sépare tient en **trois questions** :
1. **Quand ?** Pas de date · un jour · une heure · un début et une fin.
2. **Est-ce qu'il sonne ?**
3. **Est-ce qu'il se coche ?**

Tout le reste (personnes, étiquettes, couleur, notes, priorité) est commun. C'est exactement ce que tu as senti : *« il n'y a pas vraiment de différence entre les moments, le rappel et les tâches »*.

---

## 2. Tes besoins, d'après tes exemples

| Exemple | Ce qu'il demande au modèle |
|---|---|
| **Organiser l'anniversaire de Zoé** (un moment), avec des choses à faire avant, dont une qui sonne (« commencer à 14 h ») | Un **moment qui contient** des tâches et des rappels |
| **Coder l'appli à 18 h** (un rappel), puis : ouvrir VS Code → configurer → installer ; aller au fichier → coder | Un **rappel qui contient des étapes**, et des étapes **sur plusieurs niveaux** |
| **Chanter à l'église à 10 h** : d'abord un rappel, puis ça devient un moment (de 10 h à 12 h, avec des personnes) | **Changer le type** d'une chose enregistrée, sans la refaire |
| Un moment qui « régresse » en simple chose à faire | Le **changement dans l'autre sens** |
| « Un seul formulaire qui gère tout, et qui change pendant que je le remplis ou après » | **Un formulaire** dont les sections apparaissent selon les réponses |
| « Simplifier l'affichage, rendre facile à comprendre » | Une **règle simple** que l'utilisateur comprend en une phrase |

---

## 3. Trois modèles possibles

Les maquettes montrent chaque modèle dans les mêmes situations.

### 3-A · Garder trois types, ajouter les liens et « Changer en… »

- **Formulaires** : on garde les deux.
- **Liens** :
  - une tâche ou un rappel peut dire **« fait partie de »** un moment, une tâche ou un rappel ;
  - les sous-tâches passent à **plusieurs niveaux**.
- **Évolution** : une action **« Changer en moment / en rappel / en tâche »** sur chaque élément. Elle crée l'élément de l'autre type avec ce qui se garde (titre, notes, personnes, étiquettes, couleur, liens), puis retire l'ancien.
- **Ce que voit l'utilisateur** : rien ne change dans la façon de créer. Il découvre les liens dans le détail d'un élément.
- **Coût** : moyen.
  - Base : 2 colonnes ajoutées par table, et une colonne au parent des sous-tâches.
  - Un cas d'usage de conversion.
  - Les écrans de détail montrent les enfants.
- **Limite** : la règle reste « trois types, deux formulaires ». La question « c'est un rappel ou un moment ? » se pose toujours **avant** d'écrire.

### 3-B · Un seul « élément » : une seule table, un seul formulaire

- **Base** : une nouvelle table `items`, où chaque élément a un **quand** (aucun · jour · heure · début-fin), **sonne** (oui / non), **se coche** (oui / non) et un **parent**.
  - Les trois anciennes tables sont recopiées dedans (migration en ajout : les anciennes restent tant que tout n'est pas vérifié).
- **Le type n'est plus choisi : il se déduit.** Un début et une fin = un **moment**. Une heure qui sonne = un **rappel**. Le reste = une **tâche**.
- **Changer de type** revient donc à changer un champ. L'évolution est gratuite, dans les deux sens, à tout moment.
- **Coût** : **très fort**. Il faut tout reprendre :
  - les dépôts et les cas d'usage ;
  - les notifications (rappels, moments, habitudes) ;
  - le Planning, À faire et l'Accueil ;
  - la recherche, les sauvegardes (et les anciennes sauvegardes à relire) ;
  - les invitations, le widget et Pulse ;
  - environ 900 tests.
- **Risque** : il touche toutes les données de l'utilisateur d'un coup.

### 3-C · Hybride : un seul formulaire à l'écran, les trois tables dessous *(recommandé)*

- **À l'écran, c'est le modèle 3-B** :
  - **un seul bouton « + »** et **un seul formulaire** ;
  - sa question **« Quand ? »** a quatre choix (*Pas de date · Un jour · À une heure · De … à …*), et l'interrupteur **« Me prévenir »** est en dessous ;
  - l'en-tête dit ce que ça devient (« C'est une tâche », « C'est un rappel », « C'est un moment ») et change de couleur **pendant qu'on remplit**.
- **Évolution** : en modification, on change simplement la réponse à « Quand ? ». Si le type change, l'appli le **range dans l'autre table toute seule**, avec ses personnes, étiquettes, notes et enfants. Les notifications sont refaites.
- **Liens** : la section **« Étapes »** (plusieurs niveaux) existe pour tous. Une chose peut **« faire partie de »** une autre.
- **Dessous** : les trois tables restent. Aucune grande migration : seulement des colonnes ajoutées. Les sauvegardes, les notifications, la recherche et le reste continuent de marcher.
- **Coût** : **moyen-fort**, mais découpable en fiches qui livrent chacune quelque chose de visible :
  - le formulaire unique remplace `TodoForm` et `MomentForm`, qui partagent déjà leurs briques ;
  - le cas d'usage « changer de table » ;
  - les étapes à plusieurs niveaux ;
  - « fait partie de » ;
  - l'affichage des enfants.
- **Pourquoi c'est le bon compromis** : l'utilisateur a la simplicité de 3-B (*une chose, une seule question « Quand ? »*). Tes données ne prennent pas le risque d'une grande migration. Et si un jour 3-B devient utile, 3-C y mène sans tout refaire.

---

## 4. Ce que ça change à l'affichage (les trois modèles)

| Écran | Ce qui change |
|---|---|
| **Planning (Jour, Semaine)** | Une carte qui a des enfants montre un petit compteur (« 3 étapes · 1 rappel »). Un rappel enfant d'un moment qui sonne **pendant** ce moment se dessine **dans** sa carte, pas à côté, donc il n'y a plus de chevauchement pour ce cas. Avant le moment, il garde sa place à son heure. Les cartes au-delà de 3 en même temps : un « +2 » au lieu de cartes empilées (défaut vu le 9 décembre). |
| **À faire** | Une tâche enfant montre de qui elle fait partie (« Anniversaire de Zoé »). Les étapes se déplient sous leur parent. |
| **Détail d'un élément** | Une section « Étapes » (cases à cocher, plusieurs niveaux, glisser pour ordonner) et « Fait partie de ». |
| **Accueil (« Maintenant »)** | Quand un moment commence, ses étapes du moment apparaissent sous lui. |
| **Notifications** | Le rappel enfant sonne comme aujourd'hui. Sa notification dit de quoi il fait partie (« Anniversaire de Zoé · Acheter le gâteau »). |

---

## 5. Les règles à fixer, quel que soit le modèle

1. **Profondeur des étapes** : jusqu'à **3 niveaux** (ouvrir VS Code → configurer → installer). Au-delà, l'écran d'un téléphone devient illisible.
2. **Cocher le parent** : cocher une chose propose de cocher ses étapes restantes. Cocher toutes les étapes propose de cocher le parent. L'appli propose et ne décide jamais seule (règle BR-001).
3. **Supprimer le parent** : les enfants restent, détachés, sauf si l'utilisateur choisit « tout supprimer ».
4. **Ce qui se perd en changeant de type**, et l'appli le dit avant :
   - moment → tâche : le lieu et la fin ;
   - rappel → tâche : l'heure, la répétition et l'action (Appeler…).
5. **Un moment répété** : un enfant appartient à une seule occurrence, ou à toutes ? Proposition : à toutes, comme une répétition de rappel aujourd'hui.

---

## 6. La bande « Cette semaine » (rappel)

Le défaut vu le 9 décembre (la bande s'étire et pousse la grille vers le bas) est un **simple défaut d'affichage**, indépendant du modèle. Sa correction est validée (maquette « Après » du 9 décembre). Elle peut passer avant ou après cette étude.

---

## 7. Ce que j'ai besoin que tu tranches

| # | Question | Choix |
|---|---|---|
| 1 | Le modèle | **3-A** (liens + « Changer en… ») · **3-B** (un seul élément, grande migration) · **3-C** (un formulaire, trois tables dessous) — *recommandé : 3-C* |
| 2 | La profondeur des étapes | 2 niveaux · **3 niveaux** · sans limite |
| 3 | Qui peut contenir qui | Moment → tâches et rappels · Rappel → étapes · Tâche → étapes · **tout le monde peut contenir tout le monde** (sauf un moment dans un moment ?) |
| 4 | La liste à cocher des rappels (retirée en 15.2) | revient sous le nom « Étapes » · reste retirée |
| 5 | Les règles de la section 5 | d'accord · à changer (lesquelles) |
| 6 | L'ordre | la bande d'abord, puis l'étude · l'étude d'abord · la fiche 058 (commit) d'abord |

Une fois tranché, je refais l'ordre des fiches (comme en 12.10 de l'étude 001), en commençant par la plus petite fiche utile.

---

# Partie 2 — L'analyse complète du modèle 3-C (9 décembre 2026, suite)

Tu as retenu **3-C**, avec des questions justes : que deviennent les anciens formulaires, comment se crée un moment qui contient des rappels et des tâches, comment et d'où on fait évoluer une carte, combien d'onglets, et que deviennent les couleurs, les thèmes, le Focus, les notifications, les sons et les alarmes. Cette partie reprend **chaque zone de l'appli touchée de près ou de loin** et chaque **parcours** qu'un utilisateur peut vouloir faire.

Maquettes de cette partie : [maquettes/etude-002-parcours.html](maquettes/etude-002-parcours.html).

## 8. Une seule idée à retenir : tout est un « élément »

Pour l'utilisateur, il n'y a plus qu'**une sorte de chose** : un élément. Il a :
- un **titre** ;
- un **Quand ?** : *Pas de date · Un jour · À une heure · De … à …* ;
- un **Me prévenir** (sonner ou pas), possible pour toutes les réponses sauf « Pas de date » ;
- des **étapes** : d'autres éléments, aussi profonds qu'on veut ;
- un **Fait partie de** : son parent, s'il en a un.

Ce qu'on appelle aujourd'hui *tâche*, *rappel* et *moment*, ce ne sont que **des réponses différentes à « Quand ? »** :

| Quand ? | Me prévenir | Aujourd'hui, c'est… | Se coche ? |
|---|---|---|---|
| Pas de date | — | une tâche | oui |
| Un jour | non / oui (à 9 h, ou à l'heure choisie) | une tâche / un rappel | oui |
| À une heure | non / oui | un rappel | oui |
| De … à … | non / oui (au début, ou « partir … min avant ») | un moment | **non** : il se passe |

**Le mot affiché** (question 15.1) : soit on garde trois mots (*Tâche, Rappel, Moment*), soit seulement deux, *À faire* (avec une cloche 🔔 quand il sonne) et *Moment*. Les deux mots suffisent : la cloche dit déjà ce que « rappel » voulait dire.

**Dessous, les trois tables restent.** L'appli range l'élément dans la bonne table selon sa réponse à « Quand ? », et le change de table quand la réponse change (section 11). Pour que rien ne se perde en changeant de table, **les champs communs sont ajoutés aux tables qui ne les ont pas** (migrations en ajout seulement) :

| Champ | reminders | tasks | events | À ajouter |
|---|---|---|---|---|
| notes / description | oui | oui | oui | — |
| échéance (`due_date`) | non | oui | non | reminders, events |
| temps pour le faire, minutes de Focus | durée seulement | oui | non | `focus_minutes` sur reminders ; les deux sur events |
| objectif (`goal_id`) | non | oui | non | reminders, events |
| lieu | non | non | oui | reminders, tasks |
| parent (`parent_kind`, `parent_id`) | non | non | non | les trois |
| position parmi les étapes | non | non | non | les trois |

Les **sous-tâches** actuelles (`subtasks`) restent des **étapes simples** (un titre et une case). Dès qu'une étape reçoit une date, une heure ou des étapes à elle, elle devient un vrai élément, enfant de son parent (section 11).

## 9. Les anciens formulaires et les anciens écrans

| Aujourd'hui | Avec 3-C |
|---|---|
| `TodoForm` et `MomentForm` | **remplacés par un seul formulaire**, fait **avec leurs briques** (titre, dictée, quand, alerte, lieu, personnes, couleur, plus d'options). Rien n'est perdu, tout est réassemblé. |
| La feuille « Quelque chose à faire / Un moment » après le « + » | **disparaît** : le « + » ouvre directement le formulaire ; la question devient « Quand ? » dans le formulaire. |
| Les routes `reminders/new`, `tasks/new`, `events/new` et leurs `edit/[id]` | restent, et **ouvrent le même formulaire**, avec « Quand ? » déjà choisi. Les liens des notifications, du widget, de la capture et des invitations continuent de marcher. |
| Les trois écrans de détail (`reminders/[id]`, `tasks/[id]`, `events/[id]`) | **un seul écran de détail**, dont les sections suivent l'élément (étapes, fait partie de, personnes, lieu, Focus, historique). |
| Les éléments déjà enregistrés | s'ouvrent **dans le nouveau formulaire, déjà remplis**. Aucune donnée ne change. |

## 10. Créer un élément qui en contient d'autres

**Parcours P1 — « Anniversaire de Zoé » avec ce qu'il faut préparer, en une fois.**

1. « + » → titre « Anniversaire de Zoé » → Quand ? *De … à …* samedi 19:00 → 23:00. L'en-tête dit « Moment ».
2. Section **« À préparer »** (le nom des étapes d'un moment ; « Étapes » ailleurs) : on tape une ligne par chose. Chaque ligne a une petite pastille **Quand ?** :
   - « Inviter les amis » : pas de date ;
   - « Acheter le gâteau » : *Un jour*, vendredi ;
   - « Commencer la déco » : *À une heure*, samedi 14:00, **🔔**.
3. **Ajouter** : l'appli enregistre le moment et ses trois enfants, chacun dans sa table, liés au moment.

**Parcours P2 — ajouter plus tard.** Trois chemins :
- depuis le détail du parent : « + Ajouter une étape » ;
- en créant un élément : le champ **« Fait partie de »** (choisir parmi les éléments proches dans le temps, ou chercher) ;
- en glissant une carte de « À faire » sur une autre (plus tard, si le geste plaît).

**Parcours P3 — une étape devient un rappel.** Dans « Coder l'appli », l'étape « Lancer les tests » : on la touche → elle s'ouvre comme un élément → Quand ? *À une heure* 19:30, 🔔. Elle sonne à 19:30 et apparaît dans le Planning, avec « fait partie de Coder l'appli ».

**Profondeur** : **pas de limite dans les données**. À l'écran, un élément montre **ses étapes et leurs étapes (2 niveaux)** ; plus bas, une ligne « 3 étapes › » ouvre l'étape comme un élément, avec un **fil d'Ariane** en haut (« Coder l'appli › Ouvrir VS Code › Configurer »). On descend aussi profond qu'on veut sans écraser l'écran.

**Avancement** : un parent montre « 2 sur 6 » et une barre, qui comptent **toutes** les étapes cochables en dessous de lui.

## 11. Faire évoluer un élément : où, quand, comment

**Les endroits** (tous mènent au même formulaire) :

| Où | Comment |
|---|---|
| Le formulaire (Modifier) | changer la réponse à « Quand ? » |
| Une carte du Planning (Jour, Semaine, Mois, Agenda) | toucher la carte → détail → Modifier ; ou appui long / « ⋯ » → **Changer en…** |
| Une carte d'À faire ou de l'Accueil | « ⋯ » ou glisser → **Changer en…** |
| Une étape | la toucher : elle s'ouvre comme un élément |
| Le Planning, au doigt | glisser une tâche sans heure sur une heure → elle prend cette heure ; **tirer le bas** d'une carte à une heure → elle prend une fin et **propose** « En faire un moment ? » |

**Avant d'enregistrer**, un encadré dit ce qui se garde et ce qui se perd :

| Changement | Ce qui se garde | Ce qui se perd (dit avant) |
|---|---|---|
| à une heure → de … à … | tout ; l'heure devient le début | l'action « Appeler… », la répétition si le moment n'en a pas (question 15.6) |
| de … à … → à une heure | tout ; le début devient l'heure | la fin ; « partir … min avant » |
| à une heure → un jour / pas de date | tout | l'heure, la répétition |
| un moment → à faire | titre, notes, personnes, étapes, lieu, couleur | la fin, la sorte du moment (anniversaire…) |

**Ce que l'appli refait toute seule** :
- ses **notifications** : les anciennes sont annulées, les nouvelles prévues ;
- son **alarme native** (Urgente) : rendue puis reprise ;
- ses **liens** : personnes, étiquettes, objectif, étapes, parent, invitation envoyée ;
- son **identifiant** : il ne change pas, donc les liens qui le citent tiennent.

## 12. La carte des impacts, zone par zone

| Zone | Ce qui change | Ce qui reste | Risque |
|---|---|---|---|
| **Barre du bas** | rien : **4 onglets** (Accueil, À faire, Planning, Proches) | — | aucun |
| **Bouton « + »** | ouvre directement le formulaire (plus de feuille de choix) | sa place sur chaque onglet | faible |
| **Accueil, « Maintenant »** | un moment en cours montre ses étapes restantes ; un enfant dit de qui il fait partie | le reste | faible |
| **À faire** | les enfants se rangent **sous leur parent** (groupe repliable) ; filtre « Tout · 🔔 · Sans heure » si on passe à deux mots | les sections (En retard, Sans date, Fait) | moyen |
| **Planning Jour, Semaine** | compteur sur une carte parent ; enfant pendant un moment = dessiné dedans ; « +2 » au-delà de 3 cartes ; tirer le bas d'une carte | glisser-déposer, zoom, bande « Cette semaine » (corrigée) | moyen |
| **Planning Mois, Agenda** | les points comptent les parents, pas chaque étape | la grille | faible |
| **Déplacer un parent** | **propose** de déplacer aussi ses enfants qui ont une heure (« Déplacer aussi les 2 rappels ? ») | la règle des répétitions qui suivent (fiche 026) | moyen |
| **Détail** | un seul écran, sections selon l'élément ; fil d'Ariane | les actions (Fait, Reporter, Supprimer) | moyen |
| **Capture rapide, dictée** | une phrase crée un élément ; « …et acheter le gâteau vendredi » pourrait créer un enfant (plus tard) | toute l'analyse actuelle (`regles-capture`, `regles-dictee-formulaire`) | faible |
| **Recherche** | trouve aussi les étapes, avec leur parent | le reste | faible |
| **Notifications** | celle d'un enfant dit son parent (« Anniversaire de Zoé · Commencer la déco ») ; celle d'un moment peut dire « 2 choses à préparer restent » | niveaux, heures calmes, rappel à confirmer, boutons Fait / Reporter | faible |
| **Sons, alarme native, musiques du téléphone** | **rien** : le son se choisit par **niveau** et par **ton de moment**, pas par table ; un élément qui change de type garde son niveau | tout | faible, à vérifier à chaque conversion |
| **Focus (Pomodoro)** | **ouvert à tout ce qui se coche** (et aux étapes), plus seulement aux tâches ; les minutes faites suivent l'élément s'il change de type (`focus_minutes` ajouté) | le minuteur, les statistiques | moyen |
| **Objectifs, habitudes** | un objectif peut contenir des éléments de toute sorte ; « En faire une habitude ? » marche aussi depuis une étape répétée | le lien habitude → objectif | faible |
| **Proches** | rien : les interactions citent déjà le rappel, la tâche ou le moment d'où elles viennent | — | aucun |
| **Étiquettes** | rien : elles se posent déjà sur les trois | — | aucun |
| **Couleurs et thèmes** | **un seul code couleur partout** (voir 13) ; la couleur choisie pour une carte (fiche 043) reste prioritaire ; les thèmes et la bibliothèque de couleurs marchent tels quels car tout passe par la palette | les thèmes, les couleurs perso | moyen (cohérence) |
| **Invitations** | un parent envoyé peut emporter ses étapes (question 15.8) ; le lien reste lisible par les anciennes versions | le format du lien | moyen |
| **Sauvegardes** | les nouvelles colonnes sont ajoutées au format ; **une ancienne sauvegarde se relit** (valeurs vides) | le chiffrement, l'export automatique | faible, testé |
| **Widget** | montre les parents, avec « 2/5 » | le dessin | faible |
| **Revue du jour et de la semaine** | compte les étapes faites | le reste | faible |
| **Pulse (mascotte)** | félicite quand toutes les étapes d'un parent sont faites | ses règles actuelles | faible |
| **Onboarding, visites, astuces** | à refaire **en dernier** pour décrire le nouveau formulaire | — | faible |
| **Agenda du téléphone** | rien : il est seulement lu | — | aucun |
| **Partage et cloud (plus tard)** | un identifiant stable et le parent dans chaque élément le préparent | — | aucun |

## 13. Couleurs : un seul code, compris partout

Aujourd'hui, **deux codes se contredisent** :
- les familles et les formulaires : **cyan** pour À faire, **ambre** pour Moment ;
- la légende du Planning : **bleu** pour les événements, **violet** pour les rappels, **vert** pour les tâches.

La légende vue sur ta capture du 9 décembre (« Événements · Rappels · Tâches ») en est la preuve.

**Proposition** : un seul code, celui des familles, partout (formulaire, cartes, légende, notifications, widget) :
- **À faire** : cyan, avec la **cloche** quand il sonne (plus de troisième couleur) ;
- **Moment** : ambre, ou la couleur de **sa sorte** (anniversaire, deuil…) quand elle est choisie (fiche 023) ;
- **Urgent** : rouge, comme aujourd'hui ;
- la **couleur choisie pour une carte** l'emporte toujours.

Les thèmes clair, sombre et perso suivent seuls, car ces couleurs viennent de la palette.

## 14. Les autres règles, complétées

1. **Profondeur** : sans limite dans les données ; 2 niveaux visibles, puis on ouvre l'étape (section 10).
2. **Cocher un parent** : propose de cocher ses étapes restantes. Cocher la dernière étape propose de cocher le parent. Rien d'automatique (BR-001).
3. **Un moment ne se coche pas** : quand toutes ses étapes sont faites, il montre « Prêt ✓ ».
4. **Supprimer un parent** : demande « Supprimer aussi les 3 étapes ? ». Sinon, elles restent, sans parent. Annulable 5 secondes, comme aujourd'hui.
5. **Un parent qui se répète** (un rappel « tous les lundis » avec des étapes) : les étapes **se décochent à chaque nouvelle occurrence**. C'est une liste à refaire à chaque fois.
6. **Un enfant qui sonne avant son parent** : normal (préparer avant). Un enfant **après la fin** de son moment : l'appli prévient, mais laisse faire.
7. **Changer de type un parent** : ses enfants ne bougent pas, ils restent ses enfants.

## 15. Ce que j'ai besoin que tu tranches (remplace la section 7)

| # | Question | Choix (recommandé en gras) |
|---|---|---|
| 15.1 | Les mots affichés | Tâche, Rappel, Moment · **À faire (🔔 quand il sonne) et Moment** |
| 15.2 | La profondeur | 3 niveaux · **sans limite, 2 niveaux visibles puis on ouvre l'étape** |
| 15.3 | Qui contient qui | **tout le monde peut contenir des à-faire** ; un moment peut-il contenir un moment (un « séjour » avec ses journées) ? oui · **non pour l'instant** |
| 15.4 | Le code couleur | **un seul (section 13)** · garder les deux |
| 15.5 | Le Focus | **sur tout ce qui se coche, étapes comprises** · seulement les tâches |
| 15.6 | Un rappel répété qui devient un moment | **le moment se répète aussi** (ajouter la répétition aux moments) · la répétition se perd |
| 15.7 | Déplacer un parent dans le Planning | **proposer** de déplacer ses enfants · toujours · jamais |
| 15.8 | Inviter quelqu'un à un parent | **le message emporte les étapes** · seulement le parent |
| 15.9 | Les règles de la section 14 | d'accord · à changer (lesquelles) |
| 15.10 | L'ordre | la bande de la Semaine, puis le commit de la fiche 058, puis la feuille de route 3-C · autre |

Une fois tranché, j'écris la feuille de route 3-C en petites fiches. Chacune livre quelque chose de visible et garde tes données intactes. La première ajoute les colonnes, la suivante le formulaire unique, et ainsi de suite.

---

# Partie 3 — Les questions de la section 15, pesées une par une (10 décembre 2026)

Ta réponse du 9 décembre :
- **3-C est retenu**, avec tout ce que décrit la partie 2. On testera l'ensemble à la fin pour chercher les contradictions.
- **Rien n'est codé** avant que chaque question soit tranchée.
- Trois points à ajouter : **un élément seul reste le cas normal**, **les couleurs restent modifiables**, et **la dictée** doit suivre le nouveau modèle.

Cette partie les ajoute (sections 16 à 18), puis pèse le pour et le contre de chaque question (section 19).

## 16. Un élément seul reste le cas normal

Les liens sont **une possibilité, jamais une obligation**. La plupart des éléments n'auront ni parent ni étapes, et c'est très bien ainsi :
- « Payer le loyer », « Appeler maman à 18 h » et « Dîner chez Léa » se créent comme aujourd'hui, seuls, en trois gestes ;
- la section « Étapes » (ou « À préparer ») est **repliée et vide** par défaut. Elle ne prend qu'une ligne (« + Ajouter une étape ») ;
- « Fait partie de » est rangé dans **Plus d'options** ;
- dans À faire et le Planning, un élément seul se montre exactement comme aujourd'hui. Seuls les parents ont un groupe ou un compteur.

**La règle** : qui n'utilise jamais les liens ne doit pas les voir, ni les payer en gestes.

## 17. Les couleurs : proposées, toujours modifiables

Ce qui existe déjà :
- tes thèmes choisissent **trois couleurs**, la principale, celle d'**À faire** et celle de **Moment** (`ChoixCouleurs`, fiche 043) ;
- chaque carte peut avoir **sa propre couleur** ;
- une bibliothèque garde tes couleurs perso.

**Le défaut trouvé** : la légende et les cartes du Planning utilisent des couleurs **écrites en dur** (bleu `#0284C7`, vert `#059669`, violet). Elles **ignorent ton choix de thème**. Changer la couleur d'À faire dans un thème ne change donc pas le Planning.

**Ce que propose le code couleur unique (section 13)** : les couleurs de ton thème, **partout**. Rien n'est imposé, tout reste modifiable :
- le thème choisit les couleurs d'À faire et de Moment ;
- une sorte de moment (anniversaire, deuil…) garde sa couleur, sauf si le thème ou la carte en décide une autre ;
- la couleur d'une carte l'emporte toujours ;
- on peut **ajouter** plus tard, dans un thème, une couleur pour « ce qui sonne » si l'utilisateur veut distinguer les rappels (question 19.4).

## 18. La dictée et la capture rapide dans le nouveau modèle

**Aujourd'hui** :
- trois analyses : la capture rapide (`regles-capture`), « Dicter tout » d'À faire et « Dicter tout » de Moment (`regles-dictee-formulaire`) ;
- **la capture rapide ne crée jamais de moment** : seulement un rappel ou une tâche ;
- chaque formulaire a sa propre dictée, donc il faut **choisir le formulaire avant de parler**.

**Avec 3-C**, une seule phrase, un seul formulaire : **la dictée choisit la réponse à « Quand ? »**.

| Ce qui est dit | Quand ? | Exemple |
|---|---|---|
| une fin ou une durée | De … à … (moment) | « Dîner chez Léa samedi de 19 h à 23 h », « réunion demain à 10 h pendant 2 h » |
| une heure | À une heure, 🔔 allumé | « Appeler maman à 18 h » |
| un jour sans heure | Un jour | « Payer le loyer vendredi » |
| rien | Pas de date | « Acheter du pain » |
| un lieu, des personnes, une priorité, une répétition, une échéance, des notes, « à confirmer » | comme aujourd'hui | toute l'analyse actuelle est gardée |

**Les étapes à la voix** (nouveau), avec des mots repères :

> « Anniversaire de Zoé samedi de 19 h à 23 h chez Léa. **À préparer :** acheter le gâteau vendredi, **puis** commencer la déco samedi à 14 h. »

Cette phrase crée le moment, puis deux lignes dans « À préparer », chacune avec son « Quand ? » (la deuxième sonne à 14 h). Les mots repères : « à préparer », « étapes », « d'abord … puis … », « et aussi ».

**Toujours vérifiable** : la dictée **remplit**, l'utilisateur **relit** et touche Ajouter, comme aujourd'hui. Rien n'est enregistré dans son dos.

**Le cas qui hésite** : « Réunion demain à 10 h ». Il n'y a pas de fin, donc c'est un **À faire à 10 h qui sonne**. Le formulaire propose sous « Quand ? » : « Ajouter une fin ? (en faire un moment) ». Un mot comme réunion, rendez-vous ou dîner rend la proposition plus visible, sans décider à la place de l'utilisateur.

**Les autres endroits de la voix** :
- l'essai de l'onboarding ;
- la capture rapide : elle peut créer un moment, puisqu'elle prend la même analyse ;
- les notes.

## 19. Les 10 questions, avec le pour et le contre

### 19.1 Les mots affichés : trois mots, ou deux ?

| | **A. Trois mots : Tâche, Rappel, Moment** (comme aujourd'hui) | **B. Deux mots : À faire (🔔 s'il sonne), Moment** |
|---|---|---|
| Pour | Les mots que tout le monde connaît. L'étude 001 (15.1) les avait gardés. Chaque mot dit tout de suite si ça sonne. Les écrans, filtres et textes actuels ne changent pas. | Colle au modèle 3-C : la seule différence entre tâche et rappel est la cloche, et un interrupteur ne change pas le nom de la chose. Pas besoin d'apprendre « rappel = tâche qui sonne ». Une étape qui reçoit une heure ne « change pas de nature ». |
| Contre | Le mot change quand on allume ou éteint « Me prévenir » : on pourrait croire qu'on crée une autre chose. Un mot de plus à expliquer. | Perd un mot clair (« Rappel ») que les gens cherchent. Il faut revoir les filtres, la recherche, les textes et les tutoriels. Une liste où tout s'appelle « À faire » se lit moins vite. |
| Coût | aucun | les textes (i18n), le filtre d'À faire, l'onboarding |

**Une voie entre les deux (C)** : le nom de famille est **À faire** (onglet, formulaire), mais une chose qui sonne garde sa **pastille « Rappel 🔔 »** sur sa carte et dans le filtre (« Tout · Rappels · Sans heure »). On garde le mot que les gens cherchent, sans en faire une autre sorte de chose.

**Recommandation : C.** C'est presque ce que fait l'appli aujourd'hui (fiche 017), donc peu de changement et rien d'appris à nouveau.

### 19.2 La profondeur des étapes

| | 3 niveaux au plus | **Sans limite, 2 niveaux visibles, puis on ouvre l'étape** |
|---|---|---|
| Pour | Simple à dessiner, rien n'est caché. | Suit ton exemple (VS Code → configurer → installer → …). On ne bloque jamais l'utilisateur. L'écran reste lisible. |
| Contre | Bloque quelqu'un qui découpe finement. | Un niveau profond se voit moins : il faut une ligne « 3 étapes › » et un fil d'Ariane. |

**Recommandation : sans limite.** Pour éviter les accidents, Pulse **propose** de « remonter » une étape à partir du 5ᵉ niveau, sans l'imposer.

### 19.3 Qui contient qui

- **Un à-faire dans tout** (moment, à-faire, étape) : pour, c'est tout ton besoin ; contre, aucun vu.
- **Un moment dans un moment** (« Séjour à Rome » avec ses journées) :
  - pour : les voyages, les festivals, un mariage sur plusieurs jours ;
  - contre : deux cartes l'une dans l'autre dans le Planning, difficiles à dessiner sur un téléphone ; et des questions sans réponse simple (déplacer le parent déplace-t-il les journées ?).

**Recommandation** : un à-faire dans tout, **maintenant** ; un moment dans un moment, **plus tard**, s'il est demandé. Les colonnes « parent » le permettent déjà : rien ne sera à refaire.

### 19.4 Le code couleur

| | Deux codes (comme aujourd'hui) | **Un seul code : celui du thème, partout** |
|---|---|---|
| Pour | Le Planning distingue d'un coup d'œil trois sortes de choses. | Ton choix de thème s'applique enfin au Planning. Moins de couleurs à apprendre. Les notifications, le widget et la légende disent la même chose. |
| Contre | Ton thème ne change pas le Planning. Une même chose a deux couleurs selon l'écran. | Le Planning perd la couleur propre aux rappels (la cloche la remplace). |

**Recommandation : un seul code**, plus une couleur facultative « ce qui sonne » dans les thèmes, pour qui veut garder la distinction.

### 19.5 Le Focus

| | Tâches seulement (comme aujourd'hui) | **Tout ce qui se coche, étapes comprises** |
|---|---|---|
| Pour | Rien à changer. | « Coder l'appli à 18 h » (un rappel) peut lancer son Focus. Une étape aussi (« Coder la section Étapes, 45 min »). Les minutes suivent l'élément quand il change de type. |
| Contre | Un rappel qui devient une tâche perdrait ses minutes de Focus. | Une colonne `focus_minutes` à ajouter aux rappels. Les statistiques de Focus comptent plus de sortes. |

Un moment ne se coche pas, donc pas de Focus. Mais « Préparer la réunion » (son étape) en a un.

**Recommandation : tout ce qui se coche.**

### 19.6 Un rappel répété qui devient un moment

| | La répétition se perd | **Le moment se répète aussi** |
|---|---|---|
| Pour | Rien à construire. | « Cours de chant tous les mercredis » est un vrai besoin. Changer de type ne casse pas ce que l'utilisateur avait réglé. |
| Contre | Une perte surprenante (on la dit avant, mais elle déçoit). | La répétition des moments est **une fonction nouvelle** : le Planning, les notifications et l'agenda doivent la connaître (les règles des rappels peuvent servir). |

**Recommandation : la répétition des moments**, mais **dans une fiche à part**, après le formulaire unique. En attendant, la perte est dite avant.

### 19.7 Déplacer un parent dans le Planning

| | Toujours emporter les enfants | Jamais | **Proposer à chaque fois** |
|---|---|---|---|
| Pour | Zéro question. | Zéro surprise sur les enfants. | L'utilisateur décide : un gâteau commandé ne bouge pas, une déco oui. |
| Contre | Déplace des choses déjà fixées ailleurs. | Laisse des étapes au mauvais jour. | Une question de plus (seulement quand il y a des enfants avec une date). |

**Recommandation : proposer**, avec « Ne plus demander » qui retient le choix.

### 19.8 Inviter quelqu'un à un parent

| | Seulement le parent | **Le message emporte les étapes** |
|---|---|---|
| Pour | Rien à changer. Un message court. | « Organiser l'anniversaire » à plusieurs : chacun reçoit la liste. |
| Contre | L'autre ne sait pas ce qu'il faut préparer. | Le message s'allonge. Le lien doit porter les étapes, avec les mêmes limites et la même lecture stricte qu'aujourd'hui (fiche 025). Il ne dit pas qui fait quoi (ce serait le partage, plus tard). |

**Recommandation : les étapes, mais sans leurs propres étapes** (un seul niveau), au plus 10. C'est un compromis entre utile et sûr.

### 19.9 Les règles de la section 14

Elles sont reprises ici avec leur seul contre :
- **cocher un parent propose de cocher ses étapes** : une question de plus, mais rien de coché par erreur ;
- **un moment montre « Prêt ✓ »** : aucun contre ;
- **supprimer demande pour les étapes** : une question de plus, mais pas de perte. Annulable 5 secondes ;
- **une liste répétée se décoche à chaque occurrence** : on ne voit plus ce qui a été fait la semaine d'avant (la revue le garde) ;
- **un enfant après la fin de son moment : l'appli prévient** : aucun contre ;
- **un parent qui change de type garde ses enfants** : aucun contre.

**Recommandation : garder les 6.**

### 19.10 L'ordre

Ce qui attend : le commit de la fiche 058, la bande « Cette semaine » (validée), la fin de cette étude, et la traduction du code en français (fiches 059 à 064).

| Ordre | Pour | Contre |
|---|---|---|
| **A. 058 (commit) → bande → fin de l'étude → feuille de route 3-C → traduction reprise après** | Deux petites choses finies tout de suite. 3-C se construit sur un code déjà en partie traduit. | La traduction s'arrête au milieu (règles faites, écrans pas faits). |
| B. 058 → bande → traduction finie (059-064) → 3-C | 3-C se construit sur un code tout en français. | 3-C, qui change beaucoup de choses visibles, attend plusieurs semaines. Une partie des écrans traduits sera de toute façon réécrite par 3-C (les deux formulaires, les trois écrans de détail). |

**Recommandation : A.** Traduire maintenant des écrans que 3-C va réécrire, c'est travailler deux fois. La traduction des services et de la base (060, 061) peut, elle, passer avant ou pendant : 3-C les touche peu.

## 20. Ce qu'il reste à trancher

| # | Question | Recommandation |
|---|---|---|
| 19.1 | Les mots | **C** : famille « À faire », pastille et filtre « Rappel 🔔 » gardés |
| 19.2 | La profondeur | sans limite, 2 visibles |
| 19.3 | Qui contient qui | un à-faire dans tout ; moment dans moment plus tard |
| 19.4 | Les couleurs | le thème partout, plus une couleur facultative « ce qui sonne » |
| 19.5 | Le Focus | tout ce qui se coche |
| 19.6 | Rappel répété → moment | répétition des moments, dans une fiche à part |
| 19.7 | Déplacer un parent | proposer, avec « Ne plus demander » |
| 19.8 | Inviter à un parent | les étapes sur un niveau, 10 au plus |
| 19.9 | Les règles | garder les 6 |
| 19.10 | L'ordre | A |
| 18 | La dictée | une seule analyse ; des mots repères pour les étapes ; la proposition « Ajouter une fin ? » |

## 21. Décisions du 10 décembre 2026

**Toutes les recommandations de la section 20 sont retenues** :

| # | Décision |
|---|---|
| 19.1 | **C** : la famille s'appelle « À faire » (onglet, formulaire) ; une chose qui sonne garde sa pastille et son filtre « Rappel 🔔 » |
| 19.2 | Étapes sans limite ; 2 niveaux visibles, puis on ouvre l'étape (fil d'Ariane) ; Pulse propose de remonter à partir du 5ᵉ niveau |
| 19.3 | Un à-faire peut être dans tout ; un moment dans un moment, plus tard |
| 19.4 | Les couleurs du thème partout ; une couleur facultative « ce qui sonne » dans les thèmes ; la couleur d'une carte l'emporte |
| 19.5 | Le Focus sur tout ce qui se coche, étapes comprises |
| 19.6 | La répétition des moments, dans une fiche à part ; en attendant, la perte est dite avant |
| 19.7 | Déplacer un parent propose d'emporter ses enfants, avec « Ne plus demander » |
| 19.8 | Une invitation emporte les étapes, sur un niveau, 10 au plus |
| 19.9 | Les 6 règles de la section 14 |
| 19.10 | Ordre A : commit de la fiche 058, puis la bande « Cette semaine », puis la feuille de route 3-C ; la traduction des écrans reprend après |
| 18 | Une seule analyse de la voix ; des mots repères pour les étapes ; « Ajouter une fin ? » proposé |

Un élément seul reste le cas normal (16), et les couleurs restent modifiables (17). On testera l'ensemble à la fin pour chercher les contradictions.

**Prochaine étape de l'étude** : la feuille de route 3-C, en petites fiches, à valider avant de coder.

---

# Partie 4 — La feuille de route 3-C (10 décembre 2026, à valider)

## 22. Les principes du découpage

- **Une fiche = une chose visible** (ou une fondation testée), qui se termine par : tests, vérification sur le web, commit sur ton accord.
- **Tes données restent intactes** : migrations **en ajout seulement**. Aucune colonne ni table n'est supprimée tant que tout n'est pas vérifié. Une ancienne sauvegarde se relit toujours.
- **L'appli marche à la fin de chaque fiche.** On peut s'arrêter entre deux fiches sans rien laisser à moitié.
- **Maquette d'abord** pour toute fiche qui change un écran : tu valides la maquette, puis je code.
- Les numéros sont **provisoires** : la traduction du code (règles de la mascotte, écrans…) reprend après 3-C (décision 19.10) et prendra les numéros suivants.

## 23. Ce que j'ai relevé dans le code

| Zone | Aujourd'hui | Ce que 3-C demande |
|---|---|---|
| Base | 46 migrations ; tables `reminders`, `tasks`, `events` ; `subtasks` liée aux tâches seulement (`task_id` obligatoire) ; `reminder_checklist_items` existe, son code aussi, mais rien ne l'affiche | colonnes communes (section 8) ; des étapes pour **les trois** sortes, sur plusieurs niveaux |
| Formulaires | `TodoForm` (620 lignes), `MomentForm` (435), le registre `formulaires.ts` | un seul formulaire fait de leurs briques |
| Écrans de détail | `tasks/[id]` (333), `reminders/[id]` (421), `events/[id]` (383) | un seul écran de détail |
| Sauvegarde | format `version: 1` | les nouveaux champs ; l'ancien format se relit |
| Invitations | `item_invites`, lecture stricte (fiche 025) | les étapes sur un niveau |
| Couleurs | `allure-planning.ts` en dur | le thème |

**Le choix technique le plus important** (à trancher dans la fiche 060, avec toi) : où ranger les étapes.

| | **A. Une nouvelle table `etapes`** | B. Agrandir `subtasks` |
|---|---|---|
| Comment | `etapes` (id, sorte du propriétaire, id du propriétaire, étape parente, titre, case, position…) ; les `subtasks` et `reminder_checklist_items` y sont **recopiées** ; les anciennes tables restent, en lecture, jusqu'à la fin de 3-C | ajouter `owner_kind`, `owner_id`, `parent_id` à `subtasks` |
| Pour | propre, une seule façon de faire pour les trois sortes ; les anciennes tables servent de filet | moins de code au début |
| Contre | une recopie à tester avec soin | `task_id` est **obligatoire** et lié aux tâches : SQLite ne sait pas l'assouplir sans recréer la table, ce qui n'est plus « en ajout » |

**Recommandation : A.**

## 24. Les fiches, dans l'ordre

| # | Fiche | Ce que tu vois à la fin | Maquette | Taille | Risque |
|---|---|---|---|---|---|
| **060** | **Les fondations** : colonnes communes (parent, position, échéance, objectif, lieu, minutes de Focus) ; la table `etapes` et la recopie ; entités, dépôts ; la sauvegarde les emporte | rien ne change à l'écran : c'est voulu. Les tests prouvent que tes données sont recopiées à l'identique, et qu'une ancienne sauvegarde se relit | non | moyenne | **le plus haut** : c'est la base. Testée sur une copie de base pleine |
| **061** | **Les couleurs du thème partout** : le Planning, sa légende, le widget suivent ton thème ; la couleur facultative « ce qui sonne » | changer la couleur d'À faire dans un thème change aussi le Planning | oui | petite | faible |
| **062** | **Les mots** (19.1 C) : la famille « À faire », la pastille et le filtre « Rappel 🔔 » | les textes FR et EN | oui | petite | faible |
| **063** | **Le formulaire unique, partie 1 — créer** : « Quand ? » (4 réponses) et « Me prévenir », les briques des deux formulaires ; le « + » ouvre directement le formulaire | créer une tâche, un rappel ou un moment depuis le même écran | **oui** | **grande** | moyen |
| **064** | **Le formulaire unique, partie 2 — modifier** : les routes `new` et `edit` des trois sortes ouvrent ce formulaire ; les liens des notifications, du widget, de la capture et des invitations aussi ; les deux anciens formulaires sont retirés | tout s'ouvre dans le même formulaire | non (même écran) | moyenne | moyen : beaucoup d'entrées à vérifier |
| **065** | **Les étapes sans limite** : sur les trois sortes ; 2 niveaux visibles, « 3 étapes › », le fil d'Ariane ; « remonter » proposé au 5ᵉ niveau | les étapes de VS Code, à plusieurs niveaux | oui (déjà en partie : parcours P3) | moyenne | faible |
| **066** | **Une étape qui reçoit un « Quand ? »** devient un vrai élément enfant ; la section « À préparer » d'un moment, avec la pastille « Quand ? » par ligne (parcours P1) | créer l'anniversaire de Zoé et ses trois choses en une fois | oui (P1 fait) | grande | moyen |
| **067** | **Un seul écran de détail** pour les trois sortes, avec les enfants, « Prêt ✓ », « Fait partie de » | ouvrir n'importe quelle carte donne le même écran | **oui** | grande | moyen |
| **068** | **Les enfants partout** : À faire rangé sous les parents (groupes repliables), le compteur sur les cartes du Planning et de l'Accueil, la recherche | l'onglet À faire de la maquette | oui (fait) | moyenne | faible |
| **069** | **« Changer en… »** : depuis l'écran de détail et l'appui long / « ⋯ » sur toute carte ; l'encadré « ce qui se garde » ; l'élément change de table **en gardant ses liens** (personnes, étiquettes, enfants, invitations, notifications reprogrammées) | changer « Chanter à l'église » de rappel en moment | oui (P4 fait) | grande | **haut** : rien ne doit se perdre au changement de table |
| **070** | **Tirer le bas d'une carte** dans le Planning pour lui donner une fin, « En faire un moment ? » | la maquette P4, à droite | oui (fait) | moyenne | moyen (les gestes) |
| **071** | **Les règles des parents** (section 14, décision 19.7) : cocher, supprimer, déplacer avec ses enfants (« Ne plus demander »), l'enfant après la fin de son moment | déplacer l'anniversaire propose d'emporter ses enfants | oui (fait) | moyenne | moyen |
| **072** | **Les notifications des enfants** : le nom du parent, « 2 choses à préparer restent » ; sons et alarmes inchangés | la notification de la maquette | non | petite | faible |
| **073** | **Le Focus sur tout ce qui se coche** (19.5) : rappels et étapes ; les minutes suivent l'élément | « Focus · 45 min » sur un rappel ou une étape | non | petite | faible |
| **074** | **La voix** (section 18) : une seule analyse qui choisit « Quand ? » ; les mots repères pour les étapes ; « Ajouter une fin ? » ; la capture rapide peut créer un moment | dicter l'anniversaire et ses étapes d'une seule phrase | oui | grande | moyen (les phrases ambiguës) |
| **075** | **Les invitations emportent les étapes** (19.8) : un niveau, 10 au plus, lecture stricte | inviter Léa à l'anniversaire avec la liste | non | moyenne | moyen (sécurité du lien) |
| **076** | **La répétition des moments** (19.6) : « tous les mercredis » ; un rappel répété qui devient un moment garde sa répétition | « Cours de chant » chaque mercredi | oui | grande | moyen |
| **077** | **L'essai complet** : tous les parcours de l'étude rejoués, la chasse aux contradictions, le nettoyage (anciennes tables laissées en lecture seule, documentées) ; puis la mise à jour du tutoriel et un APK | l'APK 3-C sur ton téléphone | non | moyenne | — |

**Plus tard, s'il est demandé** : un moment dans un moment (19.3).

## 25. Ce qui dépend de quoi

- **060 d'abord** : tout le reste s'appuie sur ses colonnes et sa table.
- **061 et 062** ne dépendent de rien d'autre : elles peuvent passer tout de suite après 060 (ou même avant), et donnent vite quelque chose de visible.
- **063 → 064** : le formulaire avant de le brancher partout.
- **065 → 066 → 067 → 068** : les étapes, puis les enfants, puis leur affichage.
- **069 et 070** après 067 (l'écran de détail porte « Changer en… »).
- **071, 072, 073** après 066 (il faut des enfants).
- **074** après 066 (la voix crée des étapes et des enfants).
- **075** après 065 ; **076** après 069.
- **077** en dernier.

**Où l'on peut faire une pause propre** : après 062 (couleurs et mots), après 064 (le formulaire unique, sans liens), après 068 (les liens complets), après 073.

## 26. À valider

1. L'ordre et le découpage de la section 24.
2. Le rangement des étapes : **une nouvelle table `etapes`** (recommandé) ou agrandir `subtasks` (section 23).
3. Faut-il un **APK intermédiaire** à une pause (par exemple après 064), pour essayer sur ton téléphone avant la suite ?

## 27. Validation du 10 décembre 2026

- **La feuille de route de la section 24 est validée**, dans cet ordre.
- **Les étapes vont dans une nouvelle table `etapes`** (choix A de la section 23). Les `subtasks` et `reminder_checklist_items` y sont recopiées, et les anciennes tables restent jusqu'à la fiche 077.
- **L'APK intermédiaire** (question 3 de la section 26) : pas encore répondu. On le redemandera à la pause d'après 064.

**Prochaine fiche : 060, les fondations.**

**Suivi** : fiche 060 faite le 10 décembre ([FICHE 060](../fiches/FICHE-060-fondations-3c.md)) ; les étapes vivent dans `etapes`. Fiche 061 faite le 10 décembre ([FICHE 061](../fiches/FICHE-061-couleurs-du-theme-partout.md)) : le Planning suit le thème, « Ce qui sonne » existe. Fiche 062 faite le 10 décembre ([FICHE 062](../fiches/FICHE-062-les-mots.md)) : « À faire », « Rappel », « Sans heure ». Fiche 063 faite le 10 décembre ([FICHE 063](../fiches/FICHE-063-formulaire-unique-creer.md)) : le formulaire unique pour créer, le niveau « Sans sonnerie » (décision A), un créneau du Planning ouvre « De … à … » (décision B). Fiche 064 faite le 10 décembre ([FICHE 064](../fiches/FICHE-064-formulaire-unique-modifier.md)) : le formulaire unique modifie aussi, en gardant la sorte (décision A), toutes les routes passent par lui, la cloche barrée « Sans sonnerie » (décision B). Fiche 064 b faite le 11 décembre ([FICHE 064 b](../fiches/FICHE-064b-formulaire-plus-clair.md)), après l'essai : la fenêtre « Ajouter » revient, « À faire | Moment » en haut, « Un jour » ne sonne plus, « Refaire ». Fiche 064 c faite le 16 décembre ([FICHE 064 c](../fiches/FICHE-064c-changer-en.md)), avancée depuis la 069 : « Changer en… » sur les pages, dans le menu « ⋯ » et dans « Modifier », au même identifiant ; un rappel qui se répète attend la 076 (décision B), les étapes d'un moment attendent la 065 (décision C). Prochaine : 065.
