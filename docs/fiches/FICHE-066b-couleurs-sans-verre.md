# FICHE OPÉRATOIRE 066 b — Les couleurs des cartes sans effet verre

Projet : Junix Pulse · Date : 29 décembre 2026 · Suite de : [066 a](FICHE-066a-etapes-a-la-creation.md)

## 1. Objectif
Effet verre coupé, les cartes gardent leur couleur : pleines dans le Planning (jour, semaine, mois), pâles ailleurs. On le reconnaît à une carte de moment entièrement colorée dans la Journée.

## 2. État de départ
Sans verre, toutes les cartes devenaient blanches (ou sombres), avec un simple bord coloré.

## 3. Matériel
Le projet installé (`npm ci`).

## 4. Hypothèses
Le thème Neutre reste uni, comme avant. Une chose faite reste pâle. Le réglage du téléphone « Réduire la transparence » donne les mêmes couleurs.

## 5. Carte de l'intervention
| Fichier | Ce qui change |
|---|---|
| `src/utils/couleur.ts` | `PART_FOND_PALE` (14 %) et `encreSur` : blanc ou noir selon le fond |
| `src/components/ui/GlowCard.tsx` | fond pâle sans verre ; nouvelle option `solidColor` |
| `src/components/planning/PlanningCard.tsx` | aplat de couleur et encre lisible |
| `src/__tests__/cartes-sans-verre.test.ts` | contraste des 14 couleurs, clair et sombre |

## 6. Sauvegarde
Avant le commit : `git checkout -- src` annule les modifications, puis supprimer le nouveau test.

## 7. Étapes
1. `GlowCard` : une carte colorée, sans verre et hors Neutre, mélange 14 % de sa couleur au fond.
2. Avec `solidColor`, le fond est la couleur entière ; la lueur de coin disparaît.
3. `PlanningCard` calcule l'encre avec `encreSur` et l'applique aux textes et icônes.
Le code exact se lit avec `git diff` (ou dans le commit de cette fiche).

## 8. Test final
Paramètres, couper « Effet verre ». Créer un moment, ouvrir Planning > Journée : la carte est pleine. Sur l'Accueil, les cartes sont pâles. Remettre l'effet verre. Vérifié sur la version web en clair ; le mode sombre et le téléphone restent à essayer.

## 9. Dépannage
Cartes restées blanches : vérifier que le thème n'est pas « Neutre ».

## 10. Lexique
- **Aplat** : un fond d'une seule couleur, sans dégradé.
- **Encre** : la couleur du texte.

## 11. Et après
1. Fait ensuite (066 c) : sur l'Accueil, les moments et les rappels prennent la même couleur que dans le Planning (`src/app/(tabs)/index.tsx`, `allurePlanning`). Les tâches sans couleur choisie restent des cartes ordinaires.
2. L'heure d'une étape : la veille, 1 h avant, au début, pendant, autre.
3. Les niveaux d'étapes.
