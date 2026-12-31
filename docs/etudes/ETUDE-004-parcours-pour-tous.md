# ÉTUDE 004 — Le parcours, pour tous les publics

Date : 31 décembre 2026 · Statut : **validée le 31 décembre 2026 (les quatre recommandations de la section 9) ; rien n'est encore construit** · Suite de : [ÉTUDE 001](ETUDE-001-clarifier-et-faire-evoluer.md) (hiérarchie), [ÉTUDE 002](ETUDE-002-modele-de-l-appli.md) (modèle 3-C) et [ÉTUDE 003](ETUDE-003-idees-a-etudier.md) (idées)

Maquette : [maquettes/etude-004-parcours.html](maquettes/etude-004-parcours.html) (à ouvrir dans un navigateur).

Ta demande : Junix Pulse doit convenir à un public très large, dès 10 ans et sans limite d'âge (élève, étudiant, employé, sans emploi, joueur, personne âgée, personne aveugle ou avec un autre handicap). Faut-il revoir le parcours, en tenant compte de ce qui est fait et de ce qui reste à faire ?

**Réponse courte : oui, de façon ciblée. Le modèle 3-C et le formulaire unique restent. Ce qui change, c'est ce qu'on montre au début, les mots, le filet de sécurité et le confort de lecture.**

---

## 1. Ce qui a été regardé, et ce qui ne l'a pas été

| Regardé | Comment |
|---|---|
| Accueil, À faire, Planning, Proches | mesure des zones touchables, des noms, des tailles de texte et des contrastes, sur la **version web** au format téléphone (375 × 812), thème Océan clair |
| Créer une chose, Paramètres | lecture à l'écran |
| Une étape à heure, sa notification, « Dans 1 h », la suppression | essai réel sur le téléphone (APK 1.2.3) |

**Pas testé :** TalkBack (le lecteur d'écran d'Android), le texte agrandi du téléphone, le daltonisme, l'accueil des nouveaux venus (non rejoué, seulement connu par la fiche 044), la dictée par une personne âgée ou un enfant. Les mesures web ne remplacent pas le téléphone, et **rien ne remplace des essais avec de vraies personnes** (section 8).

## 2. Les publics, et ce qu'il leur faut

Plutôt qu'un profil par métier, on raisonne par **besoin** : un étudiant joueur et une grand-mère malvoyante ne se distinguent pas par leur travail, mais par ce qu'ils voient, comprennent et supportent.

| Besoin | Qui | Ce que l'application doit faire |
|---|---|---|
| Comprendre du premier coup | 10 ans, débutant, personne âgée | peu de choses à l'écran, des mots courants |
| Lire sans effort | personne âgée, malvoyant | texte d'au moins 12, qui grandit avec le réglage du téléphone ; contraste suffisant |
| Toucher sans se tromper | enfant, mains tremblantes, en marchant | zones d'au moins 48 |
| Utiliser sans voir | aveugle | titres, noms, ordre de lecture, aucune action par le seul glissement |
| Ne pas perdre | tout le monde | se rattraper après une suppression |
| Être prévenu pour de vrai | tout le monde, surtout Xiaomi, Oppo, Tecno | savoir si le téléphone laissera sonner |
| Aller vite, tout régler | étudiant, employé, joueur | garder la version complète : Planning, étapes, Focus, thèmes |

Un enfant de 10 ans : l'application n'a ni compte, ni publicité, ni envoi de données, ce qui lui convient. Aucun âge n'est demandé, et cette étude ne propose pas d'en demander un.

## 3. Ce qui marche déjà

- Sur les écrans mesurés, **aucun bouton sans nom** pour un lecteur d'écran.
- Le formulaire unique pose des questions claires : « Quoi ? », « Quand ? », « Étapes », « Avec qui ? ».
- La dictée, les thèmes dont « Neutre », l'effet verre et le fond qu'on peut couper, Pulse « Sobre » ou masqué, la réduction des animations.
- Le glissement des cartes a déjà une action équivalente pour le lecteur d'écran.
- Deux langues, tout hors ligne.

## 4. Ce qui bloque

### 4.1 Lecture et toucher

| Constat | Mesure |
|---|---|
| Aucun titre de section sur les quatre onglets : impossible de sauter de partie en partie avec un lecteur d'écran | 0 titre trouvé |
| Textes minuscules : barre du bas, sous-titres des cartes, jours du mois | 10 |
| Boutons sous la règle des 44 que fixe l'étude 001 | filtres 34 · Jour, Semaine, Mois 32 · « Ouvrir Maintenant » 32 · bouton ⓘ 16 × 18 |
| Contraste sous 4,5 | « En retard » 3,2 · « Fait » 3,8 · « Étapes : 1 sur 2 » 3,8 |

### 4.2 Parcours

| Constat | Conséquence |
|---|---|
| L'Accueil montre d'emblée quatre compteurs, le bouton d'ajout, le fil du jour, les habitudes, trois boutons en tête et la mascotte | un débutant ne sait pas par où commencer |
| Le Planning compte 62 zones touchables | trop pour un premier contact |
| « Sanctuaire », « Proches », « Sans heure » ne s'expliquent pas seuls | on n'ose pas toucher |
| L'heure d'une étape ne se choisit pas à la création | deux passages pour une seule intention |
| La pastille de l'heure d'une étape est coupée (« jeu. 31, ») | l'heure choisie ne se voit pas |
| Après 30 secondes, une suppression ne se rattrape plus à l'écran | perte définitive aux yeux de la personne, alors que la base garde la chose |
| Une sonnerie reportée survit à la suppression de la chose | on est réveillé par ce qu'on a effacé |
| Sur Xiaomi, sans « Démarrage automatique », les boutons de la notification n'agissent pas tant qu'on n'ouvre pas l'application, et rien ne le dit | on croit l'application en panne |
| Sur la page d'un à faire, « Refaire » et le crayon paraissent faire la même chose | hésitation |

## 5. Les propositions

### P1 · Un affichage « Simple » et un affichage « Complet »

| Choix | Pour | Contre |
|---|---|---|
| A · tout se dévoile seul, à l'usage | rien à choisir | l'écran change sans prévenir, déroutant pour les publics fragiles |
| **B · un réglage « Simple / Complet », demandé à l'accueil** *(recommandé)* | prévisible, réversible, testable | deux Accueils à maintenir |
| C · ne rien changer, seulement mieux expliquer | aucun risque | la densité reste |

Avec B :

- **Simple** (par défaut pour un nouvel utilisateur) : salutation, un grand bouton « Ajouter », « Aujourd'hui » avec « Fait » et « Plus tard » ; trois onglets (Accueil, À faire, Planning) ; Proches, habitudes, objectifs, Focus et Sanctuaire restent accessibles depuis les Paramètres.
- **Complet** : l'application d'aujourd'hui. **Les personnes qui l'ont déjà restent en Complet** : rien ne disparaît chez elles.
- Une chose créée en Complet reste visible en Simple : on ne cache jamais une donnée.

### P2 · Des mots qui se comprennent seuls

| Aujourd'hui | Proposé |
|---|---|
| Sanctuaire | Coffre privé |
| Proches / Sanctuaire / Garder le lien | Proches · « Penser à eux » |
| Sans heure (carte de l'Accueil) | À faire · « sans heure » en dessous |
| Refaire | Copier |
| Crayon en tête de page **et** sur la carte | un seul, sur la carte |

La fiche 062 a fixé « À faire » et « Rappel » : ces deux mots ne changent pas.

### P3 · Une corbeille de 30 jours

« Paramètres → Sauvegarde et données → Corbeille » : la liste de ce qui a été supprimé, « Remettre » ou « Effacer pour de bon ». La base ne fait déjà que marquer les choses supprimées : il manque surtout l'écran. Après 30 jours, effacement réel, annoncé sur la page. Point à vérifier en codant : les étapes et les liens doivent revenir avec la chose.

### P4 · « Ça sonnera bien ? »

Une page dans les Paramètres, proposée aussi après le premier rappel : notifications, alarmes exactes, économie de batterie, et sur Xiaomi, Oppo, Tecno le démarrage automatique. Chaque ligne dit « prêt » ou « à régler », avec un bouton qui ouvre le bon écran du téléphone, et un bouton « Faire sonner dans 1 minute ». L'application ne sait pas toujours lire le réglage du constructeur : dans ce cas elle le dit (« à vérifier par toi »), elle n'affirme rien.

### P5 · L'accessibilité

- Titres de section sur tous les écrans.
- Texte d'au moins 12, qui suit la taille choisie sur le téléphone ; les écrans sont vérifiés à 200 %.
- Zones d'au moins 48.
- Contraste d'au moins 4,5 pour les thèmes fournis ; les couleurs personnelles restent gardées lisibles (fiche 051).
- Une information n'est jamais donnée par la couleur seule.
- Un parcours complet avec TalkBack : créer, cocher, reporter, supprimer, retrouver.

### P6 · Moins d'étapes pour la même intention

- L'heure d'une étape se choisit dès la création.
- La pastille montre l'heure en priorité (« 16:13 », puis le jour s'il diffère).
- La voix (fiche 074) est avancée : c'est le chemin le plus court pour une personne aveugle ou âgée.

## 6. Avec la feuille de route

| Fiche | Effet de cette étude |
|---|---|
| 067 · un seul écran de détail | à faire avec P2 (un seul crayon, « Copier ») |
| 070 · tirer une carte pour lui donner une fin | garder une action équivalente sans geste |
| 071 · règles des parents | la corbeille (P3) suit la règle « supprimer avec les enfants » |
| 072 · notifications des enfants | à tester avec la page P4 |
| 073 · Focus partout | visible en Complet |
| 074 · la voix | avancée |
| 075 · invitations avec étapes, 076 · répétition des moments | inchangées, après |
| 077 · l'essai complet | ajoute les parcours TalkBack et texte à 200 % |
| Étude 003 (emploi du temps, design, partage, web) | après ; le point « design » reprend P5 |

## 7. L'ordre proposé

| Ordre | Fiche | Contenu | Taille |
|---|---|---|---|
| 1 | 078 | Réparer : sonnerie reportée, pastille de l'heure, corrections déjà prêtes ; APK | petite |
| 2 | 079 | P5 : titres, tailles, zones, contrastes | moyenne |
| 3 | 080 | P3 : la corbeille | moyenne |
| 4 | 081 | P4 : « Ça sonnera bien ? » | moyenne |
| 5 | 067 | un seul écran de détail, avec P2 | grande |
| 6 | 082 | P1 : Simple / Complet et l'accueil des nouveaux venus | grande |
| 7 | 083 | P6 : l'heure dès la création | petite |
| 8 | 074 | la voix | grande |
| 9 | 070 à 073, 075 à 077 | la suite de la feuille de route | — |

Les numéros 078 à 083 sont réservés à cette étude.

## 8. Essayer avec de vraies personnes

Cinq personnes suffisent pour voir l'essentiel : un enfant de 10 à 12 ans (avec un parent), une personne de plus de 60 ans, une personne aveugle qui utilise TalkBack, un étudiant, une personne qui n'aime pas les applications. Même consigne pour chacune, sans aide :

1. Ajoute « acheter du pain » pour demain.
2. Fais sonner quelque chose dans 2 minutes, puis reporte-le.
3. Supprime-le, puis retrouve-le.

On note où la personne hésite, se trompe ou abandonne. Un premier tour avant la fiche 082, un second après.

## 9. Les choix tranchés (31 décembre 2026)

| | Question | Décision |
|---|---|---|
| 1 | Simple / Complet (P1) : A, B ou C ? | **B** |
| 2 | « Sanctuaire » devient-il « Coffre privé » ? | **oui** |
| 3 | La corbeille garde les choses 30 jours ? | **oui** |
| 4 | L'ordre de la section 7 (réparer et accessibilité avant la fiche 070) ? | **oui** |

Tu as tout validé. Prochaine étape : la fiche 078 (réparer), puis la 079 (accessibilité). Les numéros 078 à 083 sont pris par cette étude.
