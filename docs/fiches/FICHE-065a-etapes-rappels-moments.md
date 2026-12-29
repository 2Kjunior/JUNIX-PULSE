# FICHE OPÉRATOIRE 065 a — Des étapes sur les rappels et les moments

Projet : Junix Pulse · Date : 29 décembre 2026 · Suite de : [065](FICHE-065-etapes-et-pulse.md) (maquette validée)

## 1. Objectif
La page d'un rappel et celle d'un moment permettent d'ajouter, cocher et supprimer des étapes.
Le mot « Étapes » (« À préparer » pour un moment) remplace « Sous-tâches » et « Liste de contrôle ».

## 2. État de départ
La table `etapes` existe depuis la fiche 060 et accepte `task`, `reminder` et `event`. Aucune migration.

## 3. Matériel
Node, déjà installé. Vérifier : `node -v` affiche une version 22 ou plus.

## 4. Hypothèses
On ajoute les étapes sur la page de l'élément, pas dans le formulaire de création (comme sur la maquette).

## 5. Carte de l'intervention
| Fichier (sous `src`) | Action | Raison |
|---|---|---|
| `repositories/etape-repository.ts` | créé | lire et écrire les étapes, quelle que soit la sorte |
| `components/etapes/SectionEtapes.tsx` | créé | le bloc affiché sur les pages |
| `app/reminders/[id].tsx`, `app/events/[id].tsx` | modifiés | afficher le bloc |
| `use-cases/reminder-use-cases.ts` | modifié | un rappel qui se répète repart avec ses étapes décochées |
| `domain/rules/regles-changer-en.ts`, `features/create/FormulaireUnique.tsx` | modifiés | retirer l'avertissement « les étapes se verront plus tard » |
| `i18n/*` | modifiés | les mots |

## 6. Sauvegarde
Depuis la racine : `git status` avant de commencer. Pour annuler : `git restore src` puis supprimer les deux fichiers créés.

## 7. Étapes
1. Écrire le dépôt, puis le bloc (voir les deux fichiers créés, commentés).
2. Placer `<SectionEtapes sorte="reminder" idElement={reminder.id} />` sur la page du rappel, et `sorte="event"` sur celle du moment.
3. Dans `completeReminder`, copier les titres des étapes vers l'occurrence suivante ; dans `reconcileOverdueRecurringReminders`, les décocher.
4. Changer les mots dans `i18n`.

## 8. Test final
`npx tsc --noEmit` sans erreur, `npx jest` tout vert. Sur le téléphone ou le web : ouvrir un rappel, « Ajouter une étape », taper « Me laver », valider, cocher : le compteur affiche « 1 sur 1 ».

## 9. Dépannage
Le bloc n'apparaît pas : vérifier qu'on est sur la page de détail, pas dans « Modifier ».

## 10. Lexique
- **Dépôt** (repository) : le fichier qui lit et écrit dans la base de données.
- **Occurrence** : une fois précise d'un rappel qui se répète.

## 11. Et après
1. La page Pulse accessible sans mascotte.
2. Les nouveaux réglages de la mascotte.
3. **065 b** : les niveaux d'étapes.
4. **066** : une étape avec sa propre heure.
