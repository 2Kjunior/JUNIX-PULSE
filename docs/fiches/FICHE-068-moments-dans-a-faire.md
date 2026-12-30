# FICHE OPÉRATOIRE 068 — Les préparatifs dans « À faire »

Projet : Junix Pulse · Date : 29 décembre 2026 · Suite de : [066 b](FICHE-066b-couleurs-sans-verre.md)

## 1. Objectif
Un moment auquel il reste des choses à préparer apparaît dans « À faire ». Les étapes de chaque chose se déplient et se cochent sur place. On le reconnaît à la ligne « 2 à préparer » sous la carte.

## 2. État de départ
« À faire » montrait les rappels et les tâches, sans les moments ni les étapes.

## 3. Matériel
Le projet installé (`npm ci`).

## 4. Hypothèses (validées sur la maquette)
Un moment passé quitte la liste. Il paraît dans « Tout » et « Sans heure », pas dans « Rappels ». Il est replié au départ.

## 5. Carte de l'intervention
| Fichier | Ce qui change |
|---|---|
| `src/domain/rules/regles-a-faire.ts` | `entreeDeMoment`, les lignes, un moment en cours reste « Aujourd'hui » |
| `src/repositories/etape-repository.ts` | `listerParElement` |
| `src/features/todo/TodoTabScreen.tsx` | charge moments et étapes, déplie, coche |
| `src/components/todo/TodoRow.tsx` | icône de moment, lignes sous la carte, fond pâle sans verre |
| `src/i18n/messages-rest-fr.ts` et `-en.ts` | trois libellés |
| `src/__tests__/a-faire-moments.test.ts` | la règle |

## 6. Sauvegarde
Avant le commit : `git checkout -- src` puis supprimer le nouveau test.

## 7. Étapes
1. La règle décide si un moment entre dans la liste.
2. L'écran lit toutes les étapes d'un coup.
3. La carte les montre hors du bouton principal, pour pouvoir les cocher.
Le code exact se lit avec `git diff` (ou dans le commit de cette fiche).

## 8. Test final
Créer un moment à venir avec deux lignes, ouvrir « À faire », toucher « 2 à préparer », cocher les deux : le moment quitte la liste. Vérifié sur la version web ; pas encore sur le téléphone.

## 9. Dépannage
Le moment n'apparaît pas : il est passé, ou toutes ses lignes sont cochées.

## 10. Lexique
- **Replié** : les lignes sont cachées sous un résumé.

## 11. Et après
1. Fait ensuite (068 a) : après 23 h, une chose à une heure ou un moment est proposé à 00:00 le lendemain (`jourPropose`).
2. L'heure d'une étape.
3. Les niveaux d'étapes.
