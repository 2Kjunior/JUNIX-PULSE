# FICHE OPÉRATOIRE 065 c — La page Pulse reste accessible

Projet : Junix Pulse · Date : 29 décembre 2026 · Suite de : [065 a](FICHE-065a-etapes-rappels-moments.md) (choix A de la [maquette](../etudes/maquettes/fiche-065-etapes-et-pulse.html))

## 1. Objectif
La page Pulse (habitudes, objectifs, bilan, suggestions) s'ouvre toujours depuis l'Accueil, mascotte activée ou non.

## 2. État de départ
Le seul chemin était la mascotte, et un rappel urgent ou un anniversaire détournait l'appui.

## 3. Matériel
Node, déjà installé.

## 4. Hypothèses
Le bouton prend exactement la place de la mascotte : rien ne s'ajoute à l'écran.

## 5. Carte de l'intervention
| Fichier (sous `src`) | Action | Raison |
|---|---|---|
| `app/(tabs)/index.tsx` | modifié | la mascotte ouvre toujours Pulse ; un bouton la remplace quand elle est désactivée |
| `features/pulse/CartesDuJour.tsx` | créé | le rappel urgent et l'anniversaire, en haut de la page Pulse |
| `app/(tabs)/pulse.tsx` | modifié | affiche ces cartes |
| `i18n/*` | modifiés | les mots |

## 6. Sauvegarde
Pour annuler : `git restore src` puis supprimer `src/features/pulse`.

## 7. Étapes
1. Sur l'Accueil, remplacer les trois destinations de la mascotte par la page Pulse.
2. Ajouter le bouton quand `mascotPresent` est faux.
3. Créer `CartesDuJour` et le placer sur la page Pulse.

## 8. Test final
Réglages, Pulse, « Désactivée ». Sur l'Accueil, un bouton violet occupe la place de la mascotte ; il ouvre la page Pulse.

## 9. Dépannage
Aucun rappel urgent ni anniversaire : la page Pulse n'affiche pas ces cartes, c'est normal.

## 10. Lexique
- **Mascotte** : le personnage Pulse affiché sur les écrans.

## 11. Et après
1. Les nouveaux réglages de la mascotte (« Afficher Pulse », « Chaleureuse » ou « Sobre »).
2. **065 b** : les niveaux d'étapes.
3. Les idées de l'[étude 003](../etudes/ETUDE-003-idees-a-etudier.md), à étudier.
