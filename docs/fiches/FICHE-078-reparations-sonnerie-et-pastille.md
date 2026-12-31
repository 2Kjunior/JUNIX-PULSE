# FICHE OPÉRATOIRE N° 078 — Réparer : la sonnerie reportée et l'heure coupée

Projet : **Junix Pulse** · Date : 31 décembre 2026 · Suite de : [FICHE 069](FICHE-069-heure-d-une-etape.md) et [ÉTUDE 004](../etudes/ETUDE-004-parcours-pour-tous.md)

## 1. Objectif

- Une chose supprimée ou faite ne sonne plus, même après « Dans 1 h ».
- La pastille d'une étape montre son heure.

## 2. Ce qui a été vu sur le téléphone (APK 1.2.3)

1. « Dans 1 h » touché application fermée : la sonnerie de 17 h 15 est bien programmée. Il fallait avoir activé le **démarrage automatique** de Junix Pulse (Xiaomi) : sans lui, Android refuse de réveiller l'application.
2. À faire supprimé ensuite : la sonnerie de 17 h 15 est restée.
3. La pastille affichait « jeu. 31, » : l'heure, placée à la fin, était coupée.

## 3. Les causes

- La liste des étapes à heure (`listerAvecHeure`) ne regarde pas si la chose existe encore. Les notifications prévues filtraient les choses retirées ; la sonnerie reportée, non.
- Android coupe parfois le dernier mot d'un texte en gras (cause **probable** : à confirmer sur le prochain APK).

**Ajout du même jour.** La sonnerie de l'essai a sonné à 17 h 15 ; la toucher ouvrait « Une erreur est survenue · Introuvable · Réessayer », sans aucune sortie. La page d'un à faire, d'un rappel ou d'un moment disparu dit maintenant « Cette chose n'existe plus », avec « Retour à l'accueil » (`src/components/feedback/ChoseDisparue.tsx`, textes `gone.*`, test `chose-disparue-078.test.tsx`).

## 4. Fichiers

| Fichier | Changement |
|---|---|
| `src/services/item-notification-service.ts` | `liveSteps()` : seules les étapes d'une chose présente et pas faite ; utilisé pour reporter et pour annuler |
| `src/utils/heure-etape.ts` | l'heure d'abord (« 16:13 · mer. 30 »), seule si c'est le jour attendu |
| `src/components/etapes/SectionEtapes.tsx` | `textBreakStrategy="simple"` sur la pastille |
| `src/components/etapes/HeureDeLEtape.tsx` | pareil, et l'heure d'abord |
| `src/__tests__/etapes-plus-tard-069.test.ts` | chose retirée : pas de report, sonnerie annulée |
| `src/__tests__/pastille-heure-078.test.ts` | nouveau : le texte de la pastille |

Aussi prêt, pas encore enregistré, et compris dans le même lot : `src/app/_layout.tsx` (« Dans 1 h » et « Fait » agissent au lancement), `src/components/planning/PlanningCard.tsx` (la note des petites cartes de la Semaine), `app.json` (version 1.2.3).

## 5. Sauvegarde

Rien n'est enregistré dans Git : `git diff` montre les changements, et le dernier commit est la version d'avant.

## 6. Vérifier

Dans le dossier du projet :

```powershell
npx jest
```

Attendu : toutes les suites passent. Puis, sur le téléphone avec un nouvel APK :

1. Créer un à faire, lui ajouter une étape à 3 minutes : la pastille montre l'heure.
2. Fermer l'application, attendre, toucher « Dans 1 h ».
3. Supprimer l'à faire : rien ne doit sonner une heure plus tard.

## 7. Dépannage

| Symptôme | Remède |
|---|---|
| « Dans 1 h » n'agit qu'en ouvrant l'application | activer « Démarrage automatique » pour Junix Pulse |
| La pastille est encore coupée | noter le texte affiché : il faudra une autre correction |

## 8. Lexique

- **Sonnerie reportée** : la nouvelle notification créée par « Dans 1 h ».
- **APK** : le fichier qui installe l'application sur Android.

## 9. Et après

Fiche 079 : accessibilité (titres pour le lecteur d'écran, texte d'au moins 12, boutons d'au moins 48, contrastes d'au moins 4,5). Voir l'étude 004, sections 4.1 et 5.

**Essai sur le téléphone, 31 décembre, APK 1.2.4 : tout est réussi.** La pastille montre « 19:20 » ; la sonnerie sonne application fermée ; « Dans 1 h » la reporte d’une heure ; supprimer la chose retire la sonnerie reportée ; la page « Cette chose n’existe plus » ramène à l’accueil (ouverte par un lien vers une chose absente) ; la petite carte de la Semaine montre « 20:00 · Cahier ».
