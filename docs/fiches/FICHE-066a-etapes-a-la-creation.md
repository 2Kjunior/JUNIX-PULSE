# FICHE OPÉRATOIRE 066 a — Les étapes dès la création

Projet : Junix Pulse · Date : 29 décembre 2026 · Suite de : [066](FICHE-066-cartes-et-liens.md)

## 1. Objectif
En créant un à faire, un rappel ou un moment, pouvoir écrire tout de suite ses étapes. On le reconnaît à la section « Étapes » (« À préparer » pour un moment), sous « Quand ? ».

## 2. État de départ
Les étapes s'ajoutaient sur la page d'un élément ; à la création, seulement pour un à faire, sous « Plus d'options ».

## 3. Matériel
Le projet installé (`npm ci`).

## 4. Hypothèses
La section ne paraît qu'à la création : pour modifier, on passe par la page de l'élément.

## 5. Carte de l'intervention
| Fichier | Ce qui change |
|---|---|
| `src/features/create/FormulaireUnique.tsx` | section des étapes, repliée en une ligne ; envoi aux trois sortes |
| `src/use-cases/event-use-cases.ts` | `createEvent` reçoit `steps` et les enregistre |
| `src/domain/rules/regles-formulaire-unique.ts` | les étapes sortent de « Plus d'options » |
| `src/i18n/messages.ts` | libellé `taskNew.subtasksHeader` retiré (inutilisé) |
| deux tests `formulaire-unique*` | suivent la nouvelle règle |

## 6. Sauvegarde
Avant le commit : `git checkout -- src` annule tout.

## 7. Étapes
1. Un état `saisieOuverte` : la ligne « Ajouter une étape » n'ouvre le champ qu'au toucher.
2. À l'enregistrement, `aFaire` réunit les lignes validées et la ligne encore tapée, pour ne rien perdre.
3. À faire reçoit `subtasks`, un rappel `checklistItems`, un moment `steps`.
Le code exact se lit avec `git diff` (ou dans le commit de cette fiche).

## 8. Test final
Créer un moment avec une ligne validée et une ligne seulement tapée, toucher « Ajouter », ouvrir le moment : les deux sont là. Vérifié sur la version web ; pas encore sur le téléphone.

## 9. Dépannage
Sur la version web, ouvrir `/events/new` directement puis « Ajouter » affiche « GO_BACK was not handled » : il n'y a pas de page précédente. L'élément est bien enregistré.

## 10. Lexique
- **Étape** : une chose à faire rangée sous un élément.

## 11. Et après
1. Les couleurs des cartes sans effet verre (maquette 066 : pleines dans le Planning, pâles ailleurs).
2. L'heure d'une étape : la veille, 1 h avant, au début, pendant, autre.
3. Les niveaux d'étapes.
