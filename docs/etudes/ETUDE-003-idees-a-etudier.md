# Étude 003 — Idées à étudier (notées le 29 décembre 2026)

Rien ici n'est décidé ni planifié. Chaque idée passe par une étude et une maquette avant tout code.

## A. Lire et produire un emploi du temps
- Envoyer un fichier d'emploi du temps à l'app (par la mascotte, par exemple) : elle l'analyse et propose les rappels et les moments, que tu confirmes.
- Dans l'autre sens : exporter ce qui est dans l'app en un document à imprimer ou à afficher, comme le PDF d'exemple.
- Exemple fourni : `JUNIX_Emploi_du_temps.pdf` (dans Téléchargements ; non copié ici, il est personnel). Page 1 : une grille de la semaine. Pages 2 et 3 : le détail par jour avec des cases à cocher, qui correspondent aux étapes (fiche 065 a).
- À étudier : lire un PDF sur le téléphone, sans serveur, est difficile quand la mise en page varie. Un fichier à format fixe serait bien plus sûr.

## B. Le design
- Tu aimes les cadres pleins et colorés du PDF (page 1) et sa légende, plus que l'affichage actuel de la semaine.
- Quand les GlowCards sont désactivées, garder des couleurs qui suivent le thème choisi, dans cet esprit.
- Cela concerne **toutes les pages**, pas seulement le Planning.
- Combinaisons à étudier ensemble avant de toucher au code : GlowCards oui ou non, verre liquide oui ou non, mascotte oui ou non, thèmes et couleurs, clair et sombre.
- Objectif : plus lisible et plus compréhensible.
- Attention : les pages 2 et 3 du PDF utilisent des barres colorées à gauche, un style que tu as refusé. On reprend les cadres pleins, pas les barres.

## C. Partage avec un proche (lien, confirmation, réponses)
Le partage sans compte existe déjà (fiche 025). Ce qui est souhaité en plus :
- **Sans l'app** : le lien ouvre une page web qui propose de la télécharger ; après installation, la chose envoyée et l'expéditeur sont retrouvés et ajoutés.
- **Avec l'app** : le lien ouvre l'app, qui demande une confirmation, puis ajoute la chose et l'expéditeur.
- L'expéditeur voit la réponse et l'avancement.
- Contraintes à vérifier : retrouver l'invitation après une installation ne se fait pas par le cache du navigateur ; avec un APK téléchargé hors Play Store, il faudra sans doute toucher le lien une seconde fois. Les réponses en retour demandent un serveur.

## D. Le web, après l'app terminée
- Un site avec un blog, pour télécharger l'app ou se connecter.
- Une version en ligne de Junix Pulse : mêmes fonctions, même design.
- Cela suppose un compte et un serveur, ce que la feuille de route gardait en tout dernier (étude 001, n° 10).
