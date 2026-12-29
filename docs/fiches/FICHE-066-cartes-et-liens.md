# FICHE OPÉRATOIRE 066 — L'étude avant le code : cartes, étapes et liens

Projet : Junix Pulse · Date : 29 décembre 2026 · Suite de : [065 d](FICHE-065d-reglages-mascotte.md)

## 1. Objectif
Décider sur maquette comment les étapes et leurs liens s'affichent, avec ou sans effet verre, dans chaque thème.

## 2. État de départ (lu dans le code)
- Les réglages d'apparence sont : clair, sombre ou neutre ; effet verre ; fond d'ambiance ; trois couleurs de thème.
- Sans effet verre, `components/ui/GlowCard.tsx` donne une carte unie, blanche ou sombre ; une carte « neutre » y perd toute couleur.
- Les étapes s'ajoutent sur la page d'un élément ; à la création, seulement pour un à faire sans heure.

## 3. Matériel
Un navigateur.

## 4. Hypothèses
Les teintes de la maquette sont approchées ; les vraies viendront du thème.

## 5. Carte de l'intervention
| Fichier | Action |
|---|---|
| `docs/etudes/maquettes/fiche-066-cartes-et-liens.html` | créé |
| `docs/fiches/FICHE-066-cartes-et-liens.md`, `INDEX.md` | créé, modifié |

## 6. Sauvegarde
Aucun fichier de l'application n'est touché.

## 7. Étapes
1. Ouvrir la maquette dans un navigateur.
2. Changer les réglages du bandeau du haut.
3. Répondre aux trois questions du bas.

## 8. Test final
Les trois réponses sont données. Validé le 29 décembre 2026 : couleurs pleines dans le Planning et pâles ailleurs sans effet verre ; heures « la veille, 1 h avant, au début, pendant, autre » ; cartes fermées avec compteur.

## 9. Dépannage
Les boutons ne réagissent pas : ouvrir le fichier dans un vrai navigateur, pas dans un éditeur.

## 10. Lexique
- **Effet verre** : des cartes translucides.
- **Parent** : l'élément qui contient des étapes.

## 11. Et après (chaque point après validation)
1. Les étapes dès la création, pour les trois sortes.
2. Les couleurs des cartes sans effet verre.
3. L'heure d'une étape, puis son affichage dans À faire et le Planning.
4. Les niveaux d'étapes.
