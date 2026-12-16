# FICHE OPÉRATOIRE S02 — La maquette du site, version 2

Projet : Junix Pulse · Date : 15 décembre 2026 · Suite de : [S01](FICHE-S01-maquette-site-vitrine.md)

## 1. Objectif

Une page de téléchargement qui donne envie : aucune image floue ou coupée, toutes les fonctions
montrées, les vidéos de présentation, des icônes dessinées et **aucun emoji**. Toujours une maquette.

## 2. État de départ

La maquette S01 est en place. Vérifier : `docs\site-vitrine\maquette\index.html` existe.

## 3. Matériel

| Outil | Vérification | Sinon |
|---|---|---|
| Node.js 22 ou plus | `node -v` | https://nodejs.org |
| Google Chrome | il s'ouvre | https://google.com/chrome |
| Python 3 (pour l'aperçu) | `python --version` | ouvrir `index.html` par double-clic |

## 4. Hypothèses et ce que l'étude a montré

Sites regardés (Todoist, Structured, TickTick, Things, Amie) : un titre court, un bouton principal et
un second bouton (vidéo), l'application montrée tout de suite, des rangées « texte + image », une foire
aux questions, et le bouton de téléchargement répété à la fin. Les chiffres et les avis d'utilisateurs
qu'ils affichent ne sont pas repris : nous n'en avons pas encore, et on n'en invente pas.

## 5. Carte de l'intervention

| Fichier (sous `docs/site-vitrine/`) | Action | Raison |
|---|---|---|
| `maquette/index.html`, `style.css`, `script.js` | modifiés | nouvelle page |
| `maquette/images/` | captures remplacées | nettes (1170 × 2532), écran entier |
| `maquette/videos/` | créé | `teaser.mp4` (30 s) et `film.mp4` (50 s), copiés de `docs/motion/v2` |
| `maquette/.gitignore` | créé | les vidéos ne vont pas dans le dépôt de l'application |
| `capturer.mjs` | créé | l'outil qui prend les captures |

## 6. Sauvegarde

Rien n'est commité. Pour revenir en arrière après un essai : copier le dossier `maquette` avant de le modifier.

## 7. Étapes

### Étape 1 — Refaire les captures

- **Où** : deux fenêtres PowerShell, dans le dossier du projet.
- **Geste 1** (fenêtre A) : lancer l'application en version web.

```powershell
npx expo start --web --port 8099   # ouvre l'application sur http://localhost:8099
```

- **Geste 2** (fenêtre B) : ouvrir un Chrome sans fenêtre, que l'outil pourra piloter.

```powershell
& "C:\Program Files\Google\Chrome\Application\chrome.exe" --headless=new --remote-debugging-port=9333 --user-data-dir="$env:TEMP\capture-junix" about:blank
```

- **Geste 3** (fenêtre C) : photographier un écran. La première fois, faire l'accueil de l'application,
  puis « Charger les données de démo » (les noms affichés sont inventés).

```powershell
node docs\site-vitrine\capturer.mjs '[[\"aller\",\"http://localhost:8099/calendar\"],[\"attendre\",8000],[\"fermer\"],[\"photo\",\"docs/site-vitrine/maquette/images/agenda.jpg\"]]'
```

- **Contrôle** : le fichier `images\agenda.jpg` de 1170 × 2532 points apparaît.
- **Si ça rate** : « Invalid VFS state » → ajouter `["aller","about:blank"],["attendre",1500],` au début.

Autre façon, sans commande : faire les captures sur ton téléphone avec l'application installée.

### Étape 2 — Copier les vidéos

```powershell
New-Item -ItemType Directory -Force docs\site-vitrine\maquette\videos   # crée le dossier
Copy-Item docs\motion\v2\teaser-portrait-fr.mp4 docs\site-vitrine\maquette\videos\teaser.mp4   # la vidéo de 30 s
Copy-Item docs\motion\v2\film-carre-fr.mp4 docs\site-vitrine\maquette\videos\film.mp4          # le film de 50 s
```

- **Contrôle** : chaque fichier fait moins de 25 Mo (la limite d'envoi sur le site de GitHub).

### Étape 3 — La page

Illustration reconstituée (ordre des parties) :

```
① en-tête          logo · liens · Télécharger
② accroche         titre · deux boutons · deux téléphones
③ quatre promesses gratuit · sans compte · sans Internet · chiffré
④ vidéo            30 s, puis le film complet
⑤ quatre rangées   phrase · alarme · semaine · proches
⑥ galerie          neuf écrans, toucher pour agrandir
⑦ seize fonctions  une icône chacune
⑧ installer        quatre étapes
⑨ questions        cinq réponses
⑩ avis             télécharger · WhatsApp
```

Remplacer le contenu des trois fichiers par ce qui suit.

#### index.html

```html
<!DOCTYPE html> <!-- page HTML moderne -->
<html lang="fr"> <!-- la page est en français -->
<head> <!-- réglages, non affichés -->
  <meta charset="utf-8"> <!-- accents -->
  <meta name="viewport" content="width=device-width, initial-scale=1"> <!-- indispensable au responsive -->
  <title>Junix Pulse — télécharger l'application</title> <!-- titre de l'onglet -->
  <meta name="description" content="Rappels qui sonnent, planning, proches, habitudes : tout reste sur ton téléphone. Version de test pour Android."> <!-- résumé -->
  <meta property="og:title" content="Junix Pulse — viens tester l'application"> <!-- titre de l'aperçu WhatsApp -->
  <meta property="og:description" content="Trop de choses à retenir ? Essaie la version de test sur Android et dis-moi ce que tu en penses."> <!-- texte de l'aperçu -->
  <meta property="og:image" content="images/apercu.png"> <!-- image de l'aperçu : adresse complète à la mise en ligne -->
  <meta name="theme-color" content="#141317"> <!-- couleur de la barre du navigateur -->
  <link rel="icon" href="images/logo.svg" type="image/svg+xml"> <!-- icône de l'onglet -->
  <link rel="stylesheet" href="style.css"> <!-- apparence -->
</head> <!-- fin des réglages -->
<body> <!-- tout ce qui est affiché -->

  <svg xmlns="http://www.w3.org/2000/svg" hidden> <!-- réserve d'icônes dessinées (aucun emoji) -->
    <symbol id="i-telecharger" viewBox="0 0 24 24"><path d="M12 3v12m-5-5 5 5 5-5M4 21h16"/></symbol> <!-- flèche vers le bas -->
    <symbol id="i-lecture" viewBox="0 0 24 24"><path d="M7 4v16l13-8z"/></symbol> <!-- lecture -->
    <symbol id="i-gratuit" viewBox="0 0 24 24"><path d="M4 11v10h16V11M3 7h18v4H3zM12 7v14M12 7C9 7 7 6 7 4.5S10 2 12 7c2-5 5-4 5-2.500S15 7 12 7"/></symbol> <!-- cadeau -->
    <symbol id="i-sans-compte" viewBox="0 0 24 24"><circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-7 7-7s7 3 7 7M17 8l5 5m0-5-5 5"/></symbol> <!-- personne barrée -->
    <symbol id="i-hors-ligne" viewBox="0 0 24 24"><path d="M3 3l18 18M5 12a10 10 0 0 1 5-3m4 0a10 10 0 0 1 5 3M8.500 15.500a5 5 0 0 1 7 0M12 19h.01"/></symbol> <!-- sans réseau -->
    <symbol id="i-cadenas" viewBox="0 0 24 24"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></symbol> <!-- cadenas -->
    <symbol id="i-micro" viewBox="0 0 24 24"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4"/></symbol> <!-- micro -->
    <symbol id="i-cloche" viewBox="0 0 24 24"><path d="M6 9a6 6 0 0 1 12 0c0 6 2 8 2 8H4s2-2 2-8M10 21h4"/></symbol> <!-- cloche -->
    <symbol id="i-calendrier" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4m8-4v4"/></symbol> <!-- calendrier -->
    <symbol id="i-proches" viewBox="0 0 24 24"><circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-7 7-7s7 3 7 7M16 4a4 4 0 0 1 0 8M22 21c0-3-2-6-4-6.500"/></symbol> <!-- deux personnes -->
    <symbol id="i-coche" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="m8 12 3 3 5-6"/></symbol> <!-- case cochée -->
    <symbol id="i-flamme" viewBox="0 0 24 24"><path d="M12 2c1 4 7 6 7 12a7 7 0 0 1-14 0c0-3 2-5 3-6 0 2 1 3 2 3 2-2 1-6 2-9z"/></symbol> <!-- flamme -->
    <symbol id="i-cible" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></symbol> <!-- cible -->
    <symbol id="i-minuteur" viewBox="0 0 24 24"><circle cx="12" cy="14" r="8"/><path d="M12 14v-4M9 2h6M19 6l-1.500 1.500"/></symbol> <!-- minuteur -->
    <symbol id="i-bilan" viewBox="0 0 24 24"><path d="M4 3v18h17M9 17v-5m5 5V8m5 9v-7"/></symbol> <!-- graphique -->
    <symbol id="i-envoyer" viewBox="0 0 24 24"><path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/></symbol> <!-- avion en papier -->
    <symbol id="i-loupe" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m16 16 5 5"/></symbol> <!-- loupe -->
    <symbol id="i-widget" viewBox="0 0 24 24"><rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="18" height="8" rx="2"/></symbol> <!-- widget -->
    <symbol id="i-sauvegarde" viewBox="0 0 24 24"><path d="M12 2 4 5v7c0 5 4 8 8 10 4-2 8-5 8-10V5zM9 12l2 2 4-4"/></symbol> <!-- bouclier -->
    <symbol id="i-palette" viewBox="0 0 24 24"><path d="M12 3a9 9 0 1 0 0 18c2 0 2-1 1.500-2.500S14 16 16 16h2c2 0 3-2 3-4 0-5-4-9-9-9zM7.500 11h.01M10 7h.01M15 7h.01"/></symbol> <!-- palette -->
    <symbol id="i-langue" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18-3-3-3-15 0-18"/></symbol> <!-- globe -->
    <symbol id="i-gauche" viewBox="0 0 24 24"><path d="m15 5-7 7 7 7"/></symbol> <!-- flèche gauche -->
    <symbol id="i-droite" viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></symbol> <!-- flèche droite -->
    <symbol id="i-fermer" viewBox="0 0 24 24"><path d="M5 5l14 14M19 5 5 19"/></symbol> <!-- croix -->
    <symbol id="i-message" viewBox="0 0 24 24"><path d="M21 11.500a8.500 8.500 0 0 1-12.500 7.500L3 21l2-5.500A8.500 8.500 0 1 1 21 11.500z"/></symbol> <!-- bulle -->
  </svg> <!-- fin des icônes -->

  <a class="passer" href="#contenu">Aller au contenu</a> <!-- raccourci clavier -->

  <header class="entete"> <!-- barre du haut -->
    <div class="largeur entete-ligne"> <!-- centre le contenu -->
      <a class="marque" href="#contenu"><img src="images/logo.svg" alt="" width="36" height="36"><span>Junix Pulse</span></a> <!-- logo et nom -->
      <nav class="liens" aria-label="Sections"> <!-- masqués sur téléphone -->
        <a href="#video">Vidéo</a> <!-- lien -->
        <a href="#fonctions">Fonctions</a> <!-- lien -->
        <a href="#installer">Installer</a> <!-- lien -->
        <a href="#questions">Questions</a> <!-- lien -->
      </nav> <!-- fin des liens -->
      <a class="bouton bouton-petit" href="#installer" data-telecharger><svg class="icone"><use href="#i-telecharger"/></svg>Télécharger</a> <!-- toujours à portée -->
    </div> <!-- fin de la ligne -->
  </header> <!-- fin de la barre -->

  <main id="contenu"> <!-- contenu principal -->

    <section class="largeur accueil"> <!-- présentation -->
      <div class="accueil-texte"> <!-- texte -->
        <p class="etiquette">Version de test · Android</p> <!-- c'est un essai -->
        <h1>Trop de choses à retenir ? <span class="degrade">Junix Pulse s'en charge.</span></h1> <!-- accroche -->
        <p class="chapeau">Des rappels qui sonnent vraiment, ta semaine d'un coup d'œil, et un signe quand il est temps de prendre des nouvelles de tes proches.</p> <!-- promesse -->
        <p class="avertissement" id="message-appareil" hidden></p> <!-- rempli par script.js -->
        <div class="actions"> <!-- deux boutons -->
          <a class="bouton bouton-principal" href="#installer" data-telecharger><svg class="icone"><use href="#i-telecharger"/></svg>Télécharger l'APK</a> <!-- action principale -->
          <a class="bouton bouton-discret" href="#video"><svg class="icone"><use href="#i-lecture"/></svg>Voir la vidéo</a> <!-- action secondaire -->
        </div> <!-- fin des boutons -->
        <p class="detail">Version 1.1.0 · 67 Mo · Android 7 ou plus (64 bits)</p> <!-- informations -->
      </div> <!-- fin du texte -->
      <div class="duo"> <!-- deux téléphones -->
        <div class="telephone duo-arriere"><img src="images/afaire.jpg" alt="La liste À faire, en thème clair" width="1170" height="2532"></div> <!-- derrière -->
        <div class="telephone duo-avant"><img src="images/accueil.jpg" alt="L'accueil de Junix Pulse, en thème sombre" width="1170" height="2532"></div> <!-- devant -->
      </div> <!-- fin des téléphones -->
    </section> <!-- fin de la présentation -->

    <ul class="largeur atouts"> <!-- quatre promesses -->
      <li><svg class="icone"><use href="#i-gratuit"/></svg>Gratuit</li> <!-- 1 -->
      <li><svg class="icone"><use href="#i-sans-compte"/></svg>Sans compte à créer</li> <!-- 2 -->
      <li><svg class="icone"><use href="#i-hors-ligne"/></svg>Marche sans Internet</li> <!-- 3 -->
      <li><svg class="icone"><use href="#i-cadenas"/></svg>Données chiffrées sur ton téléphone</li> <!-- 4 -->
    </ul> <!-- fin des promesses -->

    <section class="largeur bloc video" id="video"> <!-- vidéo -->
      <div class="video-texte"> <!-- texte -->
        <h2>30 secondes pour comprendre</h2> <!-- titre -->
        <p>Regarde l'application en mouvement, avec le son.</p> <!-- invitation -->
        <details class="film"> <!-- s'ouvre à la demande -->
          <summary class="bouton bouton-discret"><svg class="icone"><use href="#i-lecture"/></svg>Voir le film complet (50 s)</summary> <!-- bouton -->
          <video controls preload="none" playsinline poster="images/affiche-film.jpg" src="videos/film.mp4"></video> <!-- film carré -->
        </details> <!-- fin du film -->
      </div> <!-- fin du texte -->
      <video class="teaser" controls preload="none" playsinline poster="images/affiche-teaser.jpg" src="videos/teaser.mp4"></video> <!-- teaser vertical -->
    </section> <!-- fin de la vidéo -->

    <div id="fonctions"> <!-- les quatre grandes fonctions, texte et image en alternance -->
      <section class="largeur bloc rang"> <!-- 1 -->
        <div> <!-- texte -->
          <span class="pastille"><svg class="icone"><use href="#i-micro"/></svg></span> <!-- icône -->
          <h2>Une phrase suffit</h2> <!-- titre -->
          <p>Dis ou écris « Appeler maman vendredi à 18 h » : le titre, le jour et l'alerte se remplissent tout seuls.</p> <!-- explication -->
        </div> <!-- fin du texte -->
        <div class="telephone"><img src="images/nouveau.jpg" alt="L'écran pour ajouter une chose à faire" loading="lazy" width="1170" height="2532"></div> <!-- image -->
      </section> <!-- fin 1 -->
      <section class="largeur bloc rang"> <!-- 2 -->
        <div> <!-- texte -->
          <span class="pastille"><svg class="icone"><use href="#i-cloche"/></svg></span> <!-- icône -->
          <h2>Des alarmes qui réveillent</h2> <!-- titre -->
          <p>Quand c'est important, l'alarme s'affiche en plein écran, même téléphone verrouillé. Tu arrêtes, tu termines, ou tu reportes.</p> <!-- explication -->
        </div> <!-- fin du texte -->
        <img class="affiche" src="images/alarme.jpg" alt="L'alarme en plein écran pour « Appeler maman »" loading="lazy" width="720" height="1280"> <!-- image tirée de la vidéo -->
      </section> <!-- fin 2 -->
      <section class="largeur bloc rang"> <!-- 3 -->
        <div> <!-- texte -->
          <span class="pastille"><svg class="icone"><use href="#i-calendrier"/></svg></span> <!-- icône -->
          <h2>Ta semaine d'un coup d'œil</h2> <!-- titre -->
          <p>Agenda, journée, semaine et mois. Un imprévu ? Fais glisser la carte vers un autre créneau.</p> <!-- explication -->
        </div> <!-- fin du texte -->
        <div class="telephone"><img src="images/semaine.jpg" alt="Le planning de la semaine" loading="lazy" width="1170" height="2532"></div> <!-- image -->
      </section> <!-- fin 3 -->
      <section class="largeur bloc rang"> <!-- 4 -->
        <div> <!-- texte -->
          <span class="pastille"><svg class="icone"><use href="#i-proches"/></svg></span> <!-- icône -->
          <h2>Tes proches, sans les oublier</h2> <!-- titre -->
          <p>Junix te signale qui tu n'as pas contacté depuis un moment. Appelle ou écris d'un geste, et envoie-leur un rappel par WhatsApp.</p> <!-- explication -->
        </div> <!-- fin du texte -->
        <div class="telephone"><img src="images/proches.jpg" alt="La liste des proches avec les relances conseillées" loading="lazy" width="1170" height="2532"></div> <!-- image -->
      </section> <!-- fin 4 -->
    </div> <!-- fin des grandes fonctions -->

    <section class="bloc"> <!-- galerie de tous les écrans -->
      <div class="largeur galerie-tete"> <!-- titre et flèches -->
        <div><h2>Et bien plus encore</h2><p>Touche une image pour l'agrandir.</p></div> <!-- titre -->
        <div class="fleches"> <!-- boutons -->
          <button type="button" data-glisser="-1" aria-label="Images précédentes"><svg class="icone"><use href="#i-gauche"/></svg></button> <!-- recule -->
          <button type="button" data-glisser="1" aria-label="Images suivantes"><svg class="icone"><use href="#i-droite"/></svg></button> <!-- avance -->
        </div> <!-- fin des boutons -->
      </div> <!-- fin du haut -->
      <div class="galerie" tabindex="0"> <!-- défile de côté -->
        <figure><button type="button" class="telephone"><img src="images/agenda.jpg" alt="L'agenda du jour" loading="lazy" width="1170" height="2532"></button><figcaption>L'agenda du jour</figcaption></figure> <!-- agenda -->
        <figure><button type="button" class="telephone"><img src="images/mois.jpg" alt="La vue du mois" loading="lazy" width="1170" height="2532"></button><figcaption>Le mois</figcaption></figure> <!-- mois -->
        <figure><button type="button" class="telephone"><img src="images/detail.jpg" alt="Le détail d'une chose à faire avec le bouton Envoyer" loading="lazy" width="1170" height="2532"></button><figcaption>Sous-tâches et envoi à un proche</figcaption></figure> <!-- détail -->
        <figure><button type="button" class="telephone"><img src="images/habitudes.jpg" alt="Les habitudes et leurs séries" loading="lazy" width="1170" height="2532"></button><figcaption>Habitudes et séries</figcaption></figure> <!-- habitudes -->
        <figure><button type="button" class="telephone"><img src="images/objectifs.jpg" alt="Les objectifs en cours" loading="lazy" width="1170" height="2532"></button><figcaption>Objectifs</figcaption></figure> <!-- objectifs -->
        <figure><button type="button" class="telephone"><img src="images/focus.jpg" alt="Le minuteur Focus" loading="lazy" width="1170" height="2532"></button><figcaption>Focus et Pomodoro</figcaption></figure> <!-- focus -->
        <figure><button type="button" class="telephone"><img src="images/bilan.jpg" alt="Le bilan de la journée" loading="lazy" width="1170" height="2532"></button><figcaption>Le bilan du jour</figcaption></figure> <!-- bilan -->
        <figure><button type="button" class="telephone"><img src="images/sanctuaire.jpg" alt="Le Sanctuaire, protégé par un code" loading="lazy" width="1170" height="2532"></button><figcaption>Le Sanctuaire, sous code</figcaption></figure> <!-- sanctuaire -->
        <figure><button type="button" class="telephone"><img src="images/reglages.jpg" alt="Les réglages : clair, sombre et thèmes" loading="lazy" width="1170" height="2532"></button><figcaption>Clair, sombre et couleurs</figcaption></figure> <!-- réglages -->
      </div> <!-- fin du défilement -->
    </section> <!-- fin de la galerie -->

    <section class="largeur bloc"> <!-- liste complète -->
      <h2>Tout ce que tu peux faire</h2> <!-- titre -->
      <ul class="cartes"> <!-- cartes avec icônes -->
        <li><svg class="icone"><use href="#i-coche"/></svg><h3>À faire</h3><p>Avec ou sans date, avec des sous-tâches.</p></li> <!-- carte -->
        <li><svg class="icone"><use href="#i-cloche"/></svg><h3>Rappels et alarmes</h3><p>Plusieurs sons, plusieurs niveaux, et « Plus tard ».</p></li> <!-- carte -->
        <li><svg class="icone"><use href="#i-micro"/></svg><h3>Dictée</h3><p>Parle, la fiche se remplit.</p></li> <!-- carte -->
        <li><svg class="icone"><use href="#i-calendrier"/></svg><h3>Planning</h3><p>Rendez-vous, cours, fêtes et voyages.</p></li> <!-- carte -->
        <li><svg class="icone"><use href="#i-proches"/></svg><h3>Proches</h3><p>Relances conseillées et anniversaires.</p></li> <!-- carte -->
        <li><svg class="icone"><use href="#i-envoyer"/></svg><h3>Invitations</h3><p>Envoie un rappel ou un moment par message.</p></li> <!-- carte -->
        <li><svg class="icone"><use href="#i-flamme"/></svg><h3>Habitudes</h3><p>Des séries, avec des pauses permises.</p></li> <!-- carte -->
        <li><svg class="icone"><use href="#i-cible"/></svg><h3>Objectifs</h3><p>La progression avance avec tes actions.</p></li> <!-- carte -->
        <li><svg class="icone"><use href="#i-minuteur"/></svg><h3>Focus</h3><p>Des séances minutées, une chose à la fois.</p></li> <!-- carte -->
        <li><svg class="icone"><use href="#i-bilan"/></svg><h3>Bilan</h3><p>Ta journée et ta semaine en un écran.</p></li> <!-- carte -->
        <li><svg class="icone"><use href="#i-cadenas"/></svg><h3>Sanctuaire</h3><p>Des notes privées, protégées par un code.</p></li> <!-- carte -->
        <li><svg class="icone"><use href="#i-loupe"/></svg><h3>Recherche</h3><p>Retrouve une chose ou une personne.</p></li> <!-- carte -->
        <li><svg class="icone"><use href="#i-widget"/></svg><h3>Widget</h3><p>Ta journée sur l'écran d'accueil du téléphone.</p></li> <!-- carte -->
        <li><svg class="icone"><use href="#i-sauvegarde"/></svg><h3>Sauvegarde chiffrée</h3><p>Change de téléphone sans rien perdre.</p></li> <!-- carte -->
        <li><svg class="icone"><use href="#i-palette"/></svg><h3>Thèmes</h3><p>Clair, sombre, et tes couleurs.</p></li> <!-- carte -->
        <li><svg class="icone"><use href="#i-langue"/></svg><h3>Français et anglais</h3><p>Au choix, ou comme ton téléphone.</p></li> <!-- carte -->
      </ul> <!-- fin des cartes -->
    </section> <!-- fin de la liste -->

    <section class="largeur bloc" id="installer"> <!-- installation -->
      <h2>Installer en 4 étapes</h2> <!-- titre -->
      <ol class="etapes"> <!-- numérotées -->
        <li><h3>Télécharge</h3><p>Ouvre cette page sur ton téléphone Android et touche « Télécharger l'APK ».</p></li> <!-- 1 -->
        <li><h3>Ouvre le fichier</h3><p>Touche la notification de fin, ou cherche-le dans « Téléchargements ».</p></li> <!-- 2 -->
        <li><h3>Autorise</h3><p>Android demande d'autoriser les applications inconnues : c'est normal hors Play Store.</p></li> <!-- 3 -->
        <li><h3>Installe</h3><p>Touche « Installer ». Si Play Protect s'inquiète, choisis « Installer quand même ».</p></li> <!-- 4 -->
      </ol> <!-- fin des étapes -->
    </section> <!-- fin de l'installation -->

    <section class="largeur bloc questions" id="questions"> <!-- questions fréquentes -->
      <h2>Questions fréquentes</h2> <!-- titre -->
      <details><summary>C'est gratuit ?</summary><p>Oui. C'est une version de test : en échange, je te demande ton avis.</p></details> <!-- question 1 -->
      <details><summary>Pourquoi pas sur le Play Store ?</summary><p>Elle est encore en test. Le fichier APK est l'installation directe, sans magasin d'applications.</p></details> <!-- question 2 -->
      <details><summary>Et mes données ?</summary><p>Elles restent sur ton téléphone, chiffrées. Il n'y a aucun compte à créer.</p></details> <!-- question 3 -->
      <details><summary>Ça marche sur iPhone ?</summary><p>Non, seulement sur Android pour le moment.</p></details> <!-- question 4 -->
      <details><summary>Comment avoir les nouveautés ?</summary><p>Reviens sur cette page et installe la nouvelle version par-dessus l'ancienne. Par prudence, fais d'abord une sauvegarde.</p></details> <!-- question 5 -->
    </section> <!-- fin des questions -->

    <section class="largeur bloc" id="avis"> <!-- dernier appel -->
      <div class="avis"> <!-- encadré -->
        <h2>Essaie, puis raconte-moi</h2> <!-- titre -->
        <p>Ce qui t'a plu, ce qui t'a bloqué, ce qui manque : chaque retour compte.</p> <!-- consigne -->
        <div class="actions"> <!-- deux boutons -->
          <a class="bouton bouton-principal" href="#installer" data-telecharger><svg class="icone"><use href="#i-telecharger"/></svg>Télécharger l'APK</a> <!-- télécharger -->
          <a class="bouton bouton-discret" href="#avis" data-avis><svg class="icone"><use href="#i-message"/></svg>Donner mon avis sur WhatsApp</a> <!-- avis -->
        </div> <!-- fin des boutons -->
      </div> <!-- fin de l'encadré -->
    </section> <!-- fin de l'appel -->
  </main> <!-- fin du contenu -->

  <footer class="largeur pied"><p>Junix Pulse · version de test 1.1.0 · décembre 2026</p></footer> <!-- bas de page -->

  <dialog class="loupe" id="loupe" aria-label="Image agrandie"> <!-- agrandissement -->
    <button type="button" aria-label="Fermer"><svg class="icone"><use href="#i-fermer"/></svg></button> <!-- ferme -->
    <img alt=""> <!-- remplie par script.js -->
  </dialog> <!-- fin de l'agrandissement -->
  <p class="bulle" id="bulle" role="status" hidden></p> <!-- message temporaire -->
  <script src="script.js"></script> <!-- comportements -->
</body> <!-- fin de l'affichage -->
</html> <!-- fin de la page -->
```

#### style.css

```css
/* ── Polices de l'application ── */
@font-face { font-family: Inter; src: url(polices/inter-400.ttf); font-weight: 400; font-display: swap; } /* texte */
@font-face { font-family: Inter; src: url(polices/inter-600.ttf); font-weight: 600; font-display: swap; } /* demi-gras */
@font-face { font-family: Outfit; src: url(polices/outfit-700.ttf); font-weight: 700; font-display: swap; } /* titres */

/* ── Couleurs, écrites une seule fois ── */
:root {
  --fond: #141317; /* fond de la page (celui de l'application) */
  --carte: #1f1d24; /* fond des cartes */
  --bord: rgba(255, 255, 255, 0.09); /* bordure discrète */
  --texte: #e6e1e7; /* texte principal */
  --doux: #b9b3c0; /* texte secondaire */
  --violet: #d0bcff; /* accent clair */
  --cyan: #7bd0ff; /* second accent */
  color-scheme: dark; /* le navigateur sait que la page est sombre */
}

/* ── Base ── */
* { box-sizing: border-box; margin: 0; padding: 0; } /* repart de zéro, tailles prévisibles */
html { scroll-behavior: smooth; scroll-padding-top: 80px; } /* défilement doux, sans passer sous l'en-tête */
body { background: var(--fond); color: var(--texte); font: 400 16px/1.6 Inter, system-ui, sans-serif; overflow-x: hidden; } /* apparence générale */
h1, h2, h3 { font-family: Outfit, Inter, sans-serif; line-height: 1.15; text-wrap: balance; } /* titres équilibrés */
h1 { font-size: clamp(2.2rem, 8vw, 4rem); } /* grandit avec l'écran, entre deux limites */
h2 { font-size: clamp(1.6rem, 4vw, 2.2rem); margin-bottom: 24px; } /* titres de section */
h3 { font-size: 1.15rem; margin-bottom: 6px; } /* titres de carte */
img { display: block; max-width: 100%; } /* une image ne déborde jamais */
a { color: inherit; } /* les liens gardent la couleur du texte */
:focus-visible { outline: 3px solid var(--cyan); outline-offset: 3px; } /* repère clavier */
[hidden] { display: none !important; } /* un élément caché reste caché */
.largeur { width: min(1120px, 100% - 32px); margin-inline: auto; } /* colonne centrée, 16 px de marge */
.passer { position: absolute; left: -999px; } /* raccourci caché */
.passer:focus { left: 8px; top: 8px; z-index: 20; background: var(--carte); padding: 8px 12px; border-radius: 8px; } /* visible au clavier */

/* ── En-tête ── */
.entete { position: sticky; top: 0; z-index: 10; background: rgba(20, 19, 23, 0.86); backdrop-filter: blur(12px); border-bottom: 1px solid var(--bord); } /* reste en haut */
.entete-ligne { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 64px; } /* logo à gauche, bouton à droite */
.marque { display: flex; align-items: center; gap: 10px; font: 700 1.1rem Outfit, sans-serif; text-decoration: none; white-space: nowrap; } /* logo + nom */
.marque img { border-radius: 10px; } /* coins arrondis du logo */
.liens { display: none; gap: 28px; } /* pas de liens sur téléphone */
.liens a { color: var(--doux); text-decoration: none; } /* liens discrets */
.liens a:hover { color: var(--texte); } /* s'éclaire au survol */

/* ── Boutons ── */
.bouton { display: inline-flex; align-items: center; justify-content: center; min-height: 48px; padding: 0 24px; border-radius: 999px; font-weight: 600; text-decoration: none; text-align: center; } /* 48 px : facile à toucher */
.bouton-petit { min-height: 44px; padding: 0 16px; font-size: 0.9rem; border: 1px solid var(--violet); color: var(--violet); } /* bouton de l'en-tête */
.bouton-principal { background: linear-gradient(90deg, #7c3aed, #6d28d9); color: #fff; box-shadow: 0 8px 32px rgba(124, 58, 237, 0.4); } /* le bouton qui ressort */
.bouton-discret { border: 1px solid var(--bord); } /* bouton secondaire */
.bouton:hover { filter: brightness(1.15); } /* réaction au survol */

/* ── Icônes (dessinées au trait, jamais d'emoji) ── */
.icone { width: 1.25em; height: 1.25em; flex: none; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; } /* suit la couleur du texte */
.bouton { gap: 8px; border: 0; cursor: pointer; } /* espace entre icône et texte */
.bouton-petit { border: 1px solid var(--violet); } /* contour de l'en-tête */
.bouton-discret { border: 1px solid var(--bord); } /* contour discret */

/* ── Présentation ── */
.accueil { display: grid; gap: 48px; padding-block: 40px 32px; text-align: center; } /* une colonne sur téléphone */
.accueil-texte { display: flex; flex-direction: column; align-items: center; gap: 18px; min-width: 0; } /* texte empilé */
.etiquette { border: 1px solid var(--bord); border-radius: 999px; padding: 4px 14px; font-size: 0.85rem; color: var(--cyan); } /* pastille */
.accueil h1 { font-size: clamp(2.1rem, 7vw, 3.6rem); } /* grand titre */
.degrade { display: block; background: linear-gradient(90deg, var(--violet), var(--cyan)); -webkit-background-clip: text; background-clip: text; color: transparent; } /* mots colorés */
.chapeau { color: var(--doux); font-size: 1.1rem; max-width: 34rem; } /* accroche */
.avertissement { background: var(--carte); border: 1px solid #fbbf24; border-radius: 12px; padding: 10px 14px; font-size: 0.95rem; max-width: 34rem; } /* message selon l'appareil */
.actions { display: flex; flex-direction: column; gap: 12px; width: 100%; max-width: 340px; } /* boutons empilés */
.detail { color: var(--doux); font-size: 0.85rem; } /* ligne d'infos */

/* ── Cadre de téléphone : l'image garde sa forme, rien n'est coupé ── */
.telephone { display: block; width: min(280px, 100%); margin-inline: auto; padding: 9px; border: 1px solid #4a4750; border-radius: 40px; background: #0b0a0e; box-shadow: 0 24px 60px rgba(0, 0, 0, 0.55); } /* coque */
.telephone img { width: 100%; height: auto; aspect-ratio: 1170 / 2532; border-radius: 31px; } /* écran */
.duo { display: flex; justify-content: center; align-items: center; } /* deux téléphones */
.duo .telephone { width: min(260px, 66vw); margin: 0; } /* taille */
.duo-arriere { display: none; } /* un seul sur téléphone */
.duo-avant { box-shadow: 0 0 90px rgba(124, 58, 237, 0.4); } /* halo */

/* ── Promesses ── */
.atouts { list-style: none; display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 24px; } /* deux par ligne */
.atouts li { display: flex; flex-direction: column; align-items: center; gap: 8px; text-align: center; background: var(--carte); border: 1px solid var(--bord); border-radius: 18px; padding: 16px 10px; font-size: 0.9rem; } /* une promesse */
.atouts .icone { width: 26px; height: 26px; color: var(--cyan); } /* icône */

/* ── Sections ── */
.bloc { padding-block: 56px; border-top: 1px solid var(--bord); text-align: center; } /* séparation */
.bloc p { color: var(--doux); } /* texte secondaire */

/* ── Vidéo ── */
.video { display: grid; gap: 28px; justify-items: center; } /* texte puis vidéo */
.video-texte { display: flex; flex-direction: column; align-items: center; gap: 14px; max-width: 420px; width: 100%; } /* colonne */
.video h2 { margin-bottom: 0; } /* serré */
.teaser { width: min(300px, 100%); aspect-ratio: 9 / 16; border-radius: 28px; border: 1px solid var(--bord); background: #000; } /* vidéo verticale */
.film { width: 100%; } /* bloc du film */
.film summary { list-style: none; } /* sans triangle */
.film video { width: 100%; aspect-ratio: 1; border-radius: 20px; margin-top: 16px; background: #000; } /* film carré */

/* ── Grandes fonctions ── */
.rang { display: grid; gap: 32px; justify-items: center; align-items: center; } /* texte puis image */
.rang > div:first-child { max-width: 30rem; } /* largeur de lecture */
.rang h2 { margin-bottom: 12px; } /* serré */
.rang p { font-size: 1.1rem; } /* lisible */
.pastille { display: inline-grid; place-items: center; width: 56px; height: 56px; margin-bottom: 16px; border-radius: 18px; background: #4a3780; color: #e9ddff; } /* fond d'icône */
.pastille .icone { width: 28px; height: 28px; } /* grande icône */
.affiche { width: min(300px, 100%); height: auto; border-radius: 28px; border: 1px solid var(--bord); } /* image de l'alarme */

/* ── Galerie ── */
.galerie-tete { display: flex; justify-content: center; margin-bottom: 24px; } /* titre */
.galerie-tete h2 { margin-bottom: 6px; } /* serré */
.fleches { display: none; gap: 8px; } /* au doigt sur téléphone */
.fleches button, .loupe button { display: grid; place-items: center; width: 48px; height: 48px; border-radius: 50%; border: 1px solid var(--bord); background: var(--carte); color: var(--texte); cursor: pointer; } /* boutons ronds */
.galerie { display: flex; gap: 20px; overflow-x: auto; scroll-snap-type: x mandatory; padding: 4px max(16px, calc((100% - 1120px) / 2)) 20px; scroll-padding-inline: max(16px, calc((100% - 1120px) / 2)); } /* défile */
.galerie figure { flex: 0 0 min(260px, 72vw); scroll-snap-align: start; } /* grande image */
.galerie .telephone { width: 100%; cursor: zoom-in; } /* cliquable */
figcaption { margin-top: 12px; color: var(--doux); font-size: 0.95rem; } /* légende */
.loupe { margin: auto; padding: 0; border: 0; background: transparent; max-width: 100vw; max-height: 100dvh; overflow: visible; } /* fenêtre */
.loupe::backdrop { background: rgba(0, 0, 0, 0.88); } /* fond noir */
.loupe img { height: min(88dvh, 900px); width: auto; max-width: 94vw; object-fit: contain; border-radius: 24px; } /* image entière */
.loupe button { position: absolute; top: 8px; right: 8px; z-index: 1; } /* croix */

/* ── Cartes, étapes, questions ── */
.cartes, .etapes { list-style: none; display: grid; gap: 14px; text-align: left; } /* grille */
.cartes { grid-template-columns: 1fr 1fr; } /* deux par ligne */
.cartes li, .etapes li { background: var(--carte); border: 1px solid var(--bord); border-radius: 20px; padding: 18px; min-width: 0; } /* cartes */
.cartes .icone { width: 28px; height: 28px; color: var(--violet); margin-bottom: 10px; } /* icône */
.cartes p { font-size: 0.9rem; line-height: 1.5; } /* texte */
.etapes { counter-reset: etape; } /* compteur */
.etapes li { counter-increment: etape; } /* +1 */
.etapes li::before { content: counter(etape); display: grid; place-items: center; width: 36px; height: 36px; margin-bottom: 12px; border-radius: 50%; background: #4a3780; color: #e9ddff; font-weight: 600; } /* numéro */
.questions details { max-width: 720px; margin: 0 auto 10px; text-align: left; background: var(--carte); border: 1px solid var(--bord); border-radius: 16px; } /* une question */
.questions summary { padding: 14px 18px; cursor: pointer; font-weight: 600; } /* titre de la question */
.questions details p { padding: 0 18px 16px; } /* réponse */

/* ── Appel final et pied ── */
.avis { display: flex; flex-direction: column; align-items: center; gap: 16px; background: linear-gradient(160deg, rgba(124, 58, 237, 0.28), var(--carte) 70%); border: 1px solid var(--bord); border-radius: 28px; padding: 36px 20px; } /* encadré */
.avis h2 { margin-bottom: 0; } /* serré */
.pied { padding-block: 32px; text-align: center; color: var(--doux); font-size: 0.85rem; } /* bas */
.bulle { position: fixed; left: 16px; right: 16px; bottom: 16px; z-index: 30; max-width: 420px; margin-inline: auto; background: #e6e1e7; color: #141317; border-radius: 14px; padding: 12px 16px; text-align: center; } /* message */

/* ── Tablette : à partir de 600 px ── */
@media (min-width: 600px) {
  .actions { flex-direction: row; justify-content: center; max-width: none; } /* boutons côte à côte */
  .duo-arriere { display: block; margin-right: -50px !important; transform: rotate(-6deg); opacity: 0.95; } /* second téléphone */
  .duo-avant { position: relative; transform: rotate(3deg); } /* devant */
  .atouts { grid-template-columns: repeat(4, 1fr); } /* quatre par ligne */
  .cartes { grid-template-columns: repeat(3, 1fr); } /* trois */
  .etapes { grid-template-columns: repeat(2, 1fr); } /* deux */
}

/* ── Les liens de l'en-tête ── */
@media (min-width: 760px) {
  .liens { display: flex; } /* visibles */
}

/* ── Ordinateur : à partir de 960 px ── */
@media (min-width: 960px) {
  .accueil { grid-template-columns: 1.15fr 1fr; align-items: center; text-align: left; padding-block: 72px 56px; } /* deux colonnes */
  .accueil-texte { align-items: flex-start; } /* à gauche */
  .accueil .actions { justify-content: flex-start; } /* à gauche */
  .video { grid-template-columns: 1fr 1fr; align-items: center; } /* côte à côte */
  .rang { grid-template-columns: 1fr 1fr; gap: 64px; text-align: left; } /* côte à côte */
  .rang:nth-child(even) > div:first-child { order: 2; } /* une fois sur deux, texte à droite */
  .galerie-tete { justify-content: space-between; align-items: flex-end; text-align: left; } /* titre et flèches */
  .fleches { display: flex; } /* flèches */
  .cartes { grid-template-columns: repeat(4, 1fr); } /* quatre */
  .etapes { grid-template-columns: repeat(4, 1fr); } /* en ligne */
}

/* ── Moins d'animations ── */
@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto; } /* pas de glissement */
}
```

#### script.js

```js
// Les deux valeurs à remplir au moment de la mise en ligne (vides = maquette).
const LIEN_APK = ''; // adresse du fichier .apk sur GitHub Releases
const NUMERO_WHATSAPP = ''; // format international sans + ni espaces, ex. 225XXXXXXXXXX

const bulle = document.getElementById('bulle'); // le petit message du bas
let minuteur; // le compte à rebours qui cache le message

function annoncer(texte) { // affiche un message pendant quelques secondes
  bulle.textContent = texte; // écrit le texte
  bulle.hidden = false; // montre la bulle
  clearTimeout(minuteur); // annule l'ancien compte à rebours
  minuteur = setTimeout(() => { bulle.hidden = true; }, 4000); // cache après 4 secondes
}

for (const bouton of document.querySelectorAll('[data-telecharger]')) { // chaque bouton « Télécharger »
  if (LIEN_APK) { // si l'adresse est remplie
    bouton.href = LIEN_APK; // le bouton mène au fichier
  } else { // sinon on est dans la maquette
    bouton.addEventListener('click', () => annoncer('Maquette : le fichier sera branché à la mise en ligne.')); // prévient
  }
}

for (const bouton of document.querySelectorAll('[data-avis]')) { // le bouton « Donner mon avis »
  if (NUMERO_WHATSAPP) { // si le numéro est rempli
    const message = 'Salut ! J’ai testé Junix Pulse, voici mon avis : '; // message déjà écrit
    bouton.href = 'https://wa.me/' + NUMERO_WHATSAPP + '?text=' + encodeURIComponent(message); // ouvre WhatsApp
  } else { // sinon on est dans la maquette
    bouton.addEventListener('click', () => annoncer('Maquette : ton numéro WhatsApp sera ajouté à la mise en ligne.')); // prévient
  }
}

const appareil = navigator.userAgent; // ce que le navigateur dit de l'appareil
const message = document.getElementById('message-appareil'); // l'encadré d'avertissement
if (/iPhone|iPad|iPod/.test(appareil)) { // appareil Apple
  message.textContent = 'Tu es sur iPhone ou iPad : cette version s’installe seulement sur Android.'; // prévient
  message.hidden = false; // affiche
} else if (!/Android/.test(appareil)) { // ni Apple mobile ni Android : un ordinateur
  message.textContent = 'Tu es sur un ordinateur : ouvre ce lien sur ton téléphone Android pour installer.'; // conseille
  message.hidden = false; // affiche
}

const galerie = document.querySelector('.galerie'); // la bande d'images
for (const fleche of document.querySelectorAll('[data-glisser]')) { // les deux flèches
  fleche.addEventListener('click', () => galerie.scrollBy({ left: fleche.dataset.glisser * 560, behavior: 'smooth' })); // avance de deux images
}

const loupe = document.getElementById('loupe'); // la fenêtre d'agrandissement
const grande = loupe.querySelector('img'); // son image
for (const cadre of galerie.querySelectorAll('button')) { // chaque image de la galerie
  cadre.addEventListener('click', () => { // au toucher
    const petite = cadre.querySelector('img'); // l'image touchée
    grande.src = petite.src; // même fichier
    grande.alt = petite.alt; // même description
    loupe.showModal(); // ouvre en grand
  });
}
loupe.addEventListener('click', () => loupe.close()); // un toucher n'importe où ferme

const videos = document.querySelectorAll('video'); // les deux vidéos
for (const video of videos) { // pour chacune
  video.addEventListener('play', () => videos.forEach((autre) => { if (autre !== video) autre.pause(); })); // une seule à la fois
}
```

#### Une image copiée par commande

`images\alarme.jpg`, `affiche-teaser.jpg` et `affiche-film.jpg` sont des images arrêtées des vidéos
(à 19 s et 2 s du teaser, à 47 s du film) : mettre la vidéo en pause et faire une capture suffit.

## 8. Test final

1. `python -m http.server 8088 --directory docs/site-vitrine/maquette`, puis ouvrir http://localhost:8088.
2. F12, puis Ctrl+Shift+M : essayer 375, 768 et 1280 de large.
3. Toucher une image de la galerie : elle s'ouvre en grand ; un second toucher la ferme.
4. Lancer une vidéo, puis l'autre : la première s'arrête.

## 9. Dépannage

| Symptôme | Cause | Remède |
|---|---|---|
| Vidéo noire | dossier `videos` absent | refaire l'étape 2 |
| Icône invisible | nom après `#` mal écrit | il doit exister dans les `<symbol id="...">` |
| Ancienne page affichée | mémoire du navigateur | Ctrl+F5 |

## 10. Lexique

- **SVG** : un dessin décrit par du texte ; il reste net à toute taille.
- **Teaser** : une vidéo courte qui donne envie de voir la suite.
- **dialog** : une fenêtre qui s'ouvre par-dessus la page.

## 11. Et après

1. Tu valides la maquette ou tu demandes des changements.
2. La même page dans Figma (375, 768, 1280).
3. Mise en ligne par toi : voir la section 11 de la fiche S01 (dépôt public, GitHub Pages, Releases).
   Envoyer aussi les dossiers `images`, `polices` et `videos`, et retirer `.gitignore` de l'envoi.
4. Les vidéos datent du 9 décembre : elles disent encore « Tâche », que l'application appelle
   désormais « À faire ». On pourra les refaire avec la fiche M01.
