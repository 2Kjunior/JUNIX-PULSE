# FICHE OPÉRATOIRE 065 d — Les réglages de la mascotte

Projet : Junix Pulse · Date : 29 décembre 2026 · Suite de : [065 c](FICHE-065c-acces-page-pulse.md) ([maquette](../etudes/maquettes/fiche-065-etapes-et-pulse.html), partie 2)

## 1. Objectif
Deux questions séparées : voir Pulse ou non, puis sa façon de parler (« Chaleureuse » ou « Sobre »).

## 2. État de départ
Trois choix « Complète, Discrète, Désactivée ».

## 3. Matériel
Node, déjà installé.

## 4. Hypothèses
La base garde ses trois valeurs : `full` = chaleureuse, `discreet` = sobre, `off` = masquée. Aucune migration.

## 5. Carte de l'intervention
| Fichier (sous `src`) | Action | Raison |
|---|---|---|
| `features/mascot/MascotSettingsSection.tsx` | modifié | la nouvelle page de réglages |
| `app/settings/index.tsx` | modifié | le résumé dit « Masquée » |
| `i18n/messages-rest-fr.ts`, `messages-rest-en.ts` | modifiés | les mots |

## 6. Sauvegarde
Pour annuler : `git restore src`.

## 7. Étapes
1. Remplacer les trois choix par l'interrupteur « Afficher Pulse ».
2. Sous l'interrupteur, « Sa façon de parler » puis tu ou vous, « Ses idées », le résumé et le bilan.
3. Ranger la visite, les astuces et la remise à zéro sous « Aide ».
4. En masquant Pulse, noter son ton (`tone-before-hiding`) pour le retrouver ensuite.

## 8. Test final
Choisir « Sobre », couper « Afficher Pulse », le remettre : « Sobre » est toujours choisi.

## 9. Dépannage
Les réglages sous l'interrupteur ont disparu : Pulse est masquée, c'est voulu.

## 10. Lexique
- **Interrupteur** : un bouton oui ou non.

## 11. Et après
1. **065 b** : les niveaux d'étapes.
2. **066** : une étape avec sa propre heure.
3. Les idées de l'[étude 003](../etudes/ETUDE-003-idees-a-etudier.md).
