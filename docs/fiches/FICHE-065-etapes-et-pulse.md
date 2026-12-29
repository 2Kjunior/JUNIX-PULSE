# FICHE OPÉRATOIRE 065 — L'étude avant le code : étapes, page Pulse, réglages

Projet : Junix Pulse · Date : 29 décembre 2026 · Suite de : [064 c](FICHE-064c-changer-en.md)

## 1. Objectif
Décider, sur maquette, avant d'écrire du code. C'est réussi quand les trois questions du bas de la maquette ont une réponse.

## 2. État de départ (lu dans le code le 29 décembre)
| Constat | Où le vérifier (dans `src`) |
|---|---|
| Un seul chemin vers la page Pulse : l'appui sur la mascotte de l'Accueil | `app/(tabs)/index.tsx`, vers la ligne 350 |
| Cet appui va ailleurs s'il y a un rappel urgent ou un anniversaire | même endroit |
| Les habitudes et les objectifs s'ouvrent depuis la page Pulse | `app/(tabs)/pulse.tsx`, vers la ligne 205 |
| Trois choix de présence : `full`, `discreet`, `off` | `features/mascot/MascotSettingsSection.tsx` |
| Une tâche a des « Sous-tâches » ajoutables | `app/tasks/[id].tsx` |
| Un rappel affiche une « Liste de contrôle » seulement si elle existe ; aucun bouton pour l'ajouter | `app/reminders/[id].tsx`, vers la ligne 372 |

## 3. Matériel
Un navigateur.

## 4. Hypothèses
Les libellés et les noms d'exemple de la maquette sont des propositions.

## 5. Carte de l'intervention
| Fichier | Action | Raison |
|---|---|---|
| `docs/etudes/maquettes/fiche-065-etapes-et-pulse.html` | créé | la maquette |
| `docs/fiches/FICHE-065-etapes-et-pulse.md` | créé | cette fiche |
| `docs/fiches/INDEX.md` | modifié | une ligne ajoutée |

## 6. Sauvegarde
Aucun fichier de l'application n'est touché. Pour annuler : supprimer les deux nouveaux fichiers et la ligne ajoutée à l'index.

## 7. Étapes
1. Dans l'Explorateur, ouvrir `docs\etudes\maquettes\fiche-065-etapes-et-pulse.html` (double-clic). Contrôle : le titre « Fiche 065 » s'affiche. Si ça rate : clic droit, « Ouvrir avec », choisir le navigateur.
2. Lire les quatre parties. Le cadre violet montre ce qui change.
3. Répondre aux trois questions du bas.

## 8. Test final
Les trois réponses sont données.

## 9. Dépannage
Page sans mise en forme : le fichier a été ouvert dans un éditeur de texte ; l'ouvrir dans un navigateur.

## 10. Lexique
- **Maquette** : un dessin de l'écran, qui ne fonctionne pas.
- **Étape** : une petite chose à cocher à l'intérieur d'un élément.

## 11. Et après
1. **065 a** : ajouter des étapes aux rappels et aux moments (la table `etapes` existe depuis la fiche 060).
2. La page Pulse accessible sans mascotte, puis les nouveaux réglages (une fiche chacun).
3. **065 b** : les niveaux d'étapes.
4. **066** : une étape qui reçoit sa propre heure.
