# FICHE OPÉRATOIRE S01 — La maquette du site vitrine

Projet : Junix Pulse · Date : 15 décembre 2026 · Suite de : aucune (première fiche du site, « S » comme site)

## 1. Objectif

Une page web unique qui présente Junix Pulse et propose de télécharger l'APK (le fichier
d'installation Android). Elle doit être **responsive** : elle s'adapte au téléphone, à la
tablette et à l'ordinateur. C'est une **maquette** : le téléchargement et l'envoi d'avis ne sont
pas encore branchés.

## 2. État de départ

- Le projet est dans `C:\Users\simon\Desktop\Projets\junix-pulse-glowcard`.
- Vérifier : ouvrir ce dossier dans l'éditeur ; on voit `app.json`, `assets`, `docs`.

## 3. Matériel

| Logiciel | Vérification | Sinon |
|---|---|---|
| Un navigateur (Chrome ou Edge) | il s'ouvre | installé avec Windows (Edge) |
| Un éditeur de texte (VS Code) | il s'ouvre | https://code.visualstudio.com |

Aucune installation de Node n'est nécessaire pour la maquette : ce sont trois fichiers simples.

## 4. Hypothèses

- Les captures d'écran viennent des fiches 027, 062 et 064 b (données inventées, sans nom de
  personne réelle). Elles sont **provisoires** : on en refera avant la mise en ligne.
- APK actuel : version 1.1.0, 67 Mo, Android 7 ou plus, processeur 64 bits (lu dans l'APK).

## 5. Carte de l'intervention

| Fichier (sous `docs/site-vitrine/maquette/`) | Action | Raison |
|---|---|---|
| `index.html` | créé | le contenu de la page |
| `style.css` | créé | l'apparence et l'adaptation aux écrans |
| `script.js` | créé | les petits comportements |
| `images/` (5 fichiers) | copiés | logo, image d'aperçu, 3 captures |
| `polices/` (3 fichiers) | copiés | les polices de l'application |
| `../../fiches/INDEX.md` | modifié | ajouter cette fiche |
| `../../../.claude/launch.json` | modifié | une entrée `site-vitrine` pour voir la page sur `http://localhost:8088` |

Le code de l'application n'est **pas** touché.

## 6. Sauvegarde

Tout est nouveau : pour revenir en arrière, supprimer le dossier `docs\site-vitrine` et la ligne
S01 de `docs\fiches\INDEX.md`. Aucun commit n'est fait sans ton accord.

## 7. Étapes

### Étape 1 — Créer les dossiers et copier les images et les polices

- **Où** : PowerShell, dans le dossier du projet.
- **Geste** : taper chaque commande puis Entrée.

```powershell
New-Item -ItemType Directory -Force docs\site-vitrine\maquette\images, docs\site-vitrine\maquette\polices   # crée les deux dossiers
Copy-Item assets\logo\orbe-icone.svg docs\site-vitrine\maquette\images\logo.svg                              # le logo (l'orbe)
Copy-Item assets\images\icon.png docs\site-vitrine\maquette\images\apercu.png                                # l'image d'aperçu WhatsApp
Copy-Item docs\fiches\images\fiche-062-onglet-a-faire.jpg docs\site-vitrine\maquette\images\capture-a-faire.jpg        # capture « À faire »
Copy-Item docs\fiches\images\fiche-027-mois-decembre.jpg docs\site-vitrine\maquette\images\capture-planning.jpg        # capture « Planning »
Copy-Item docs\fiches\images\fiche-064b-a-faire.jpg docs\site-vitrine\maquette\images\capture-formulaire.jpg           # capture du formulaire
Copy-Item node_modules\@expo-google-fonts\inter\400Regular\Inter_400Regular.ttf docs\site-vitrine\maquette\polices\inter-400.ttf        # texte courant
Copy-Item node_modules\@expo-google-fonts\inter\600SemiBold\Inter_600SemiBold.ttf docs\site-vitrine\maquette\polices\inter-600.ttf      # texte demi-gras
Copy-Item node_modules\@expo-google-fonts\outfit\700Bold\Outfit_700Bold.ttf docs\site-vitrine\maquette\polices\outfit-700.ttf           # titres
```

- **Pourquoi** : le site doit contenir tout ce qu'il affiche, pour fonctionner une fois en ligne.
- **Contrôle** : 5 fichiers dans `images`, 3 dans `polices`.
- **Si ça rate** : « Cannot find path » → tu n'es pas dans le dossier du projet (`cd` d'abord).

### Étape 2 — Créer `index.html` (le contenu)

- **Où** : VS Code > clic droit sur `docs/site-vitrine/maquette` > Nouveau fichier > `index.html`.
- **Geste** : taper le code ci-dessous, puis Ctrl+S.
- **Pourquoi** : le HTML dit **ce qu'il y a** sur la page, dans l'ordre.
- **Contrôle** : double-clic sur le fichier → le texte s'affiche (sans couleurs pour l'instant).
- **Si ça rate** : page blanche → le fichier n'est pas enregistré.

Illustration reconstituée de la page (téléphone à gauche, ordinateur à droite) :

```
TÉLÉPHONE                 ORDINATEUR
┌───────────────┐         ┌──────────────────────────────────────┐
│ ① logo  [Télé]│         │ ① logo     liens       [Télécharger] │
│ ② grand titre │         │ ② grand titre        │  ③ téléphone │
│   [Télécharger│         │    [Télécharger]     │     (capture)│
│ ③ téléphone   │         │ ④ carte   carte   carte              │
│ ④ carte       │         │    carte   carte   carte             │
│    carte      │         │ ⑤ capture   capture   capture        │
│ ⑤ captures >   │         │ ⑥ étape  étape  étape  étape         │
│ ⑥ étapes      │         │ ⑦ ton avis                           │
│ ⑦ ton avis    │         └──────────────────────────────────────┘
└───────────────┘
```

① en-tête · ② présentation et bouton principal · ③ capture · ④ ce que fait l'application ·
⑤ captures · ⑥ installer · ⑦ donner son avis.

```html
<!DOCTYPE html> <!-- page HTML moderne -->
<html lang="fr"> <!-- la page est en français -->
<head> <!-- réglages de la page, non affichés -->
  <meta charset="utf-8"> <!-- accepte les accents -->
  <meta name="viewport" content="width=device-width, initial-scale=1"> <!-- indispensable au responsive -->
  <title>Junix Pulse — télécharger l'application</title> <!-- titre de l'onglet -->
  <meta name="description" content="Tes à faire, ton planning et tes proches, sur ton téléphone. Version de test pour Android."> <!-- résumé -->
  <meta property="og:title" content="Junix Pulse — viens tester l'application"> <!-- titre de l'aperçu WhatsApp -->
  <meta property="og:description" content="Version de test pour Android. Télécharge, essaie et dis-moi ce que tu en penses."> <!-- texte de l'aperçu -->
  <meta property="og:image" content="images/apercu.png"> <!-- image de l'aperçu : adresse complète à la mise en ligne -->
  <meta name="theme-color" content="#141317"> <!-- couleur de la barre du navigateur -->
  <link rel="icon" href="images/logo.svg" type="image/svg+xml"> <!-- petite icône de l'onglet -->
  <link rel="stylesheet" href="style.css"> <!-- charge l'apparence -->
</head> <!-- fin des réglages -->
<body> <!-- tout ce qui est affiché -->
  <a class="passer" href="#contenu">Aller au contenu</a> <!-- raccourci pour le clavier -->

  <header class="entete"> <!-- ① barre du haut, toujours visible -->
    <div class="largeur entete-ligne"> <!-- centre le contenu -->
      <a class="marque" href="#contenu"> <!-- logo + nom -->
        <img src="images/logo.svg" alt="" width="36" height="36"> <!-- le logo -->
        <span>Junix Pulse</span> <!-- le nom -->
      </a> <!-- fin de la marque -->
      <nav class="liens" aria-label="Sections"> <!-- liens, masqués sur téléphone -->
        <a href="#fonctions">Ce qu'elle fait</a> <!-- vers ④ -->
        <a href="#installer">Installer</a> <!-- vers ⑥ -->
        <a href="#avis">Ton avis</a> <!-- vers ⑦ -->
      </nav> <!-- fin des liens -->
      <a class="bouton bouton-petit" href="#telecharger" data-telecharger>Télécharger</a> <!-- bouton toujours à portée -->
    </div> <!-- fin de la ligne -->
  </header> <!-- fin de la barre -->

  <main id="contenu"> <!-- contenu principal -->
    <section class="largeur accueil" id="telecharger"> <!-- ② présentation -->
      <div class="accueil-texte"> <!-- colonne du texte -->
        <p class="etiquette">Version de test · Android</p> <!-- prévient que c'est un essai -->
        <h1>Tes journées, <span class="degrade">au même endroit.</span></h1> <!-- grand titre -->
        <p class="chapeau">Ce que tu as à faire, ton planning et les proches à ne pas oublier. Tout reste sur ton téléphone, sans compte à créer.</p> <!-- promesse -->
        <p class="avertissement" id="message-appareil" hidden></p> <!-- rempli par script.js -->
        <div class="actions"> <!-- les deux boutons -->
          <a class="bouton bouton-principal" href="#installer" data-telecharger>Télécharger l'APK</a> <!-- action principale -->
          <a class="bouton bouton-discret" href="#installer">Comment installer ?</a> <!-- aide -->
        </div> <!-- fin des boutons -->
        <p class="detail">Version 1.1.0 · 67 Mo · Android 7 ou plus (64 bits) · Gratuit</p> <!-- informations utiles -->
      </div> <!-- fin du texte -->
      <div class="telephone telephone-accueil"> <!-- ③ cadre de téléphone -->
        <img src="images/capture-planning.jpg" alt="Le planning du mois dans Junix Pulse, en thème sombre"> <!-- capture -->
      </div> <!-- fin du cadre -->
    </section> <!-- fin de la présentation -->

    <section class="largeur bloc" id="fonctions"> <!-- ④ fonctions -->
      <h2>Ce qu'elle fait</h2> <!-- titre -->
      <ul class="cartes"> <!-- liste de cartes -->
        <li><h3>À faire</h3><p>Note une chose, avec ou sans date. Ton téléphone sonne quand tu le demandes.</p></li> <!-- carte 1 -->
        <li><h3>Planning</h3><p>Ta journée, ta semaine et ton mois, avec les créneaux déjà pris.</p></li> <!-- carte 2 -->
        <li><h3>Proches</h3><p>Garde le lien : elle te signale les personnes que tu n'as pas contactées depuis longtemps.</p></li> <!-- carte 3 -->
        <li><h3>Habitudes</h3><p>Suis tes séries jour après jour, et mets-les en pause sans les perdre.</p></li> <!-- carte 4 -->
        <li><h3>Focus</h3><p>Des séances minutées pour avancer sur une seule chose à la fois.</p></li> <!-- carte 5 -->
        <li><h3>Sanctuaire</h3><p>Des notes chiffrées, protégées par un code, pour ce qui ne regarde que toi.</p></li> <!-- carte 6 -->
      </ul> <!-- fin des cartes -->
    </section> <!-- fin des fonctions -->

    <section class="largeur bloc" aria-labelledby="titre-captures"> <!-- ⑤ captures -->
      <h2 id="titre-captures">En images</h2> <!-- titre -->
      <div class="galerie" tabindex="0"> <!-- défile sur téléphone, en colonnes ailleurs -->
        <figure><div class="telephone"><img src="images/capture-a-faire.jpg" alt="La liste À faire" loading="lazy"></div><figcaption>Ta liste, le plus pressé en premier</figcaption></figure> <!-- image 1 -->
        <figure><div class="telephone telephone-clair"><img src="images/capture-formulaire.jpg" alt="La fenêtre pour ajouter une chose à faire" loading="lazy"></div><figcaption>Ajouter en quelques touches</figcaption></figure> <!-- image 2 -->
        <figure><div class="telephone"><img src="images/capture-planning.jpg" alt="La vue du mois" loading="lazy"></div><figcaption>Le mois d'un coup d'œil</figcaption></figure> <!-- image 3 -->
      </div> <!-- fin de la galerie -->
    </section> <!-- fin des captures -->

    <section class="largeur bloc" id="installer"> <!-- ⑥ installation -->
      <h2>Installer en 4 étapes</h2> <!-- titre -->
      <ol class="etapes"> <!-- liste numérotée -->
        <li><h3>Télécharge</h3><p>Ouvre cette page sur ton téléphone Android et touche « Télécharger l'APK ».</p></li> <!-- étape 1 -->
        <li><h3>Ouvre le fichier</h3><p>Touche la notification de fin de téléchargement, ou cherche-le dans « Téléchargements ».</p></li> <!-- étape 2 -->
        <li><h3>Autorise</h3><p>Android demande d'autoriser les applications inconnues : c'est normal pour une version de test, hors Play Store.</p></li> <!-- étape 3 -->
        <li><h3>Installe</h3><p>Touche « Installer ». Si Play Protect s'inquiète, choisis « Installer quand même ».</p></li> <!-- étape 4 -->
      </ol> <!-- fin des étapes -->
    </section> <!-- fin de l'installation -->

    <section class="largeur bloc" id="avis"> <!-- ⑦ retours -->
      <div class="avis"> <!-- encadré -->
        <h2>Dis-moi ce que tu en penses</h2> <!-- titre -->
        <p>Essaie-la quelques jours, puis raconte : ce qui t'a plu, ce qui t'a bloqué, ce qui manque.</p> <!-- consigne -->
        <a class="bouton bouton-principal" href="#avis" data-avis>Donner mon avis sur WhatsApp</a> <!-- bouton d'avis -->
      </div> <!-- fin de l'encadré -->
    </section> <!-- fin des retours -->
  </main> <!-- fin du contenu -->

  <footer class="largeur pied"> <!-- bas de page -->
    <p>Junix Pulse · version de test 1.1.0 · décembre 2026</p> <!-- version -->
  </footer> <!-- fin du bas de page -->

  <p class="bulle" id="bulle" role="status" hidden></p> <!-- petit message temporaire -->
  <script src="script.js"></script> <!-- charge les comportements -->
</body> <!-- fin de l'affichage -->
</html> <!-- fin de la page -->
```

### Étape 3 — Créer `style.css` (l'apparence, et le responsive)

- **Où** : même dossier > Nouveau fichier > `style.css`.
- **Pourquoi** : le CSS dit **à quoi ça ressemble**. La page est d'abord dessinée pour un petit
  écran ; les blocs `@media` ajoutent des colonnes quand l'écran est plus large (600 et 960 pixels).
- **Contrôle** : F5 dans le navigateur → fond sombre, bouton violet, cartes.
- **Si ça rate** : aucune couleur → vérifier le nom exact `style.css` et la ligne `<link>` de `index.html`.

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

/* ── Présentation ── */
.accueil { display: grid; gap: 40px; padding-block: 40px 56px; text-align: center; } /* une colonne sur téléphone */
.accueil-texte { display: flex; flex-direction: column; align-items: center; gap: 18px; min-width: 0; } /* texte empilé */
.etiquette { border: 1px solid var(--bord); border-radius: 999px; padding: 4px 14px; font-size: 0.85rem; color: var(--cyan); } /* pastille */
.degrade { display: inline-block; background: linear-gradient(90deg, var(--violet), var(--cyan)); -webkit-background-clip: text; background-clip: text; color: transparent; } /* mots colorés, gardés ensemble */
.chapeau { color: var(--doux); font-size: 1.1rem; max-width: 34rem; } /* paragraphe d'accroche */
.avertissement { background: var(--carte); border: 1px solid #fbbf24; border-radius: 12px; padding: 10px 14px; font-size: 0.95rem; max-width: 34rem; } /* message selon l'appareil */
.actions { display: flex; flex-direction: column; gap: 12px; width: 100%; max-width: 340px; } /* boutons l'un sous l'autre */
.detail { color: var(--doux); font-size: 0.85rem; } /* petite ligne d'infos */

/* ── Cadre de téléphone ── */
.telephone { width: min(260px, 100%); margin-inline: auto; aspect-ratio: 9 / 19.4; border: 8px solid #2b292d; border-radius: 36px; overflow: hidden; background: var(--fond); box-shadow: 0 24px 60px rgba(0, 0, 0, 0.5); } /* coque du téléphone */
.telephone img { width: 100%; height: 100%; object-fit: cover; object-position: top; } /* la capture remplit l'écran */
.telephone-clair { background: #f9f6f2; } /* fond clair sous une capture plus courte */
.telephone-clair img { object-fit: contain; } /* capture entière, sans être coupée */
.telephone-accueil { box-shadow: 0 0 80px rgba(124, 58, 237, 0.35); } /* halo violet */

/* ── Sections ── */
.bloc { padding-block: 48px; border-top: 1px solid var(--bord); text-align: center; } /* sépare les sections */
.cartes, .etapes { list-style: none; display: grid; gap: 16px; text-align: left; } /* une colonne sur téléphone */
.cartes li, .etapes li { background: var(--carte); border: 1px solid var(--bord); border-radius: 20px; padding: 20px; } /* les cartes */
.cartes span { display: block; font-size: 1.6rem; margin-bottom: 8px; } /* pictogramme */
.cartes p, .etapes p, figcaption, .avis p { color: var(--doux); } /* textes secondaires */

/* ── Galerie ── */
.galerie { display: flex; gap: 20px; overflow-x: auto; scroll-snap-type: x mandatory; padding-bottom: 16px; } /* défile au doigt */
.galerie figure { flex: 0 0 72%; max-width: 260px; scroll-snap-align: center; } /* la suivante dépasse : on comprend qu'on glisse */
figcaption { margin-top: 12px; font-size: 0.95rem; } /* légende */

/* ── Étapes numérotées ── */
.etapes { counter-reset: etape; } /* compteur à zéro */
.etapes li { counter-increment: etape; } /* +1 à chaque étape */
.etapes li::before { content: counter(etape); display: grid; place-items: center; width: 36px; height: 36px; margin-bottom: 12px; border-radius: 50%; background: #4a3780; color: #e9ddff; font-weight: 600; } /* pastille numérotée */

/* ── Avis et pied ── */
.avis { display: flex; flex-direction: column; align-items: center; gap: 16px; background: var(--carte); border: 1px solid var(--bord); border-radius: 28px; padding: 32px 20px; } /* encadré final */
.avis h2 { margin-bottom: 0; } /* pas de double espace */
.pied { padding-block: 32px; text-align: center; color: var(--doux); font-size: 0.85rem; } /* bas de page */
.bulle { position: fixed; left: 16px; right: 16px; bottom: 16px; z-index: 30; max-width: 420px; margin-inline: auto; background: #e6e1e7; color: #141317; border-radius: 14px; padding: 12px 16px; text-align: center; } /* message temporaire */

/* ── Tablette : à partir de 600 px ── */
@media (min-width: 600px) {
  .actions { flex-direction: row; justify-content: center; max-width: none; } /* boutons côte à côte */
  .cartes, .etapes { grid-template-columns: repeat(2, 1fr); } /* deux colonnes */
  .galerie { display: grid; grid-template-columns: repeat(3, 1fr); overflow: visible; } /* trois images visibles */
  .galerie figure { max-width: none; min-width: 0; } /* chacune prend sa colonne */
}

/* ── Petite tablette et plus : les liens apparaissent ── */
@media (min-width: 760px) {
  .liens { display: flex; } /* liens dans l'en-tête */
}

/* ── Ordinateur : à partir de 960 px ── */
@media (min-width: 960px) {
  .accueil { grid-template-columns: 1.3fr 1fr; align-items: center; text-align: left; padding-block: 72px 88px; } /* texte à gauche, téléphone à droite */
  .accueil-texte { align-items: flex-start; } /* aligné à gauche */
  .actions { justify-content: flex-start; } /* boutons à gauche */
  .telephone-accueil { width: 290px; } /* téléphone plus grand */
  .cartes { grid-template-columns: repeat(3, 1fr); } /* trois cartes par ligne */
  .etapes { grid-template-columns: repeat(4, 1fr); } /* les quatre étapes en ligne */
  .bloc { padding-block: 72px; } /* plus d'air */
}

/* ── Pour qui préfère moins d'animations ── */
@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto; } /* pas de défilement animé */
}
```

### Étape 4 — Créer `script.js` (les comportements)

- **Où** : même dossier > Nouveau fichier > `script.js`.
- **Pourquoi** : afficher un message selon l'appareil, et répondre aux clics dans la maquette.
- **Contrôle** : F5, cliquer « Télécharger » → un message apparaît en bas.
- **Si ça rate** : F12 > onglet Console → la ligne en rouge donne le numéro de ligne fautive.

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
```

## 8. Test final (responsive)

1. Double-clic sur `index.html`. (Autre façon, si Python est installé :
   `python -m http.server 8088 --directory docs/site-vitrine/maquette`, puis ouvrir `http://localhost:8088`.)
2. Appuyer sur **F12**, puis **Ctrl+Shift+M** (mode appareil).
3. Choisir en haut une largeur de **375** (téléphone), **768** (tablette), **1280** (ordinateur).
4. Attendu aux trois largeurs : aucun défilement horizontal de la page, textes lisibles, bouton
   « Télécharger » visible en haut. Sur téléphone, les captures défilent avec le doigt.

## 9. Dépannage

| Symptôme | Cause | Remède |
|---|---|---|
| Images cassées | mauvais nom de fichier | comparer avec la section 5, majuscules comprises |
| Police différente | dossier `polices` absent | refaire l'étape 1 |
| Rien ne change après modification | ancien fichier gardé en mémoire | Ctrl+F5 |

## 10. Lexique

- **APK** : le fichier d'installation d'une application Android.
- **HTML** : le langage qui décrit le contenu d'une page.
- **CSS** : le langage qui décrit son apparence.
- **JavaScript** : le langage qui lui donne des comportements.
- **Responsive** : une page qui s'adapte à la largeur de l'écran.
- **@media** : une règle CSS appliquée seulement à partir d'une certaine largeur.
- **Maquette** : un brouillon fidèle, pour se mettre d'accord avant le vrai.
- **Dépôt** : un dossier de projet suivi par Git, ici hébergé sur GitHub.

## 11. Et après

1. **Tu valides la maquette** (ou tu demandes des changements).
2. **Figma** : la même page, en trois largeurs (375, 768, 1280).
3. **Préparer le vrai site** : captures neuves, ton numéro WhatsApp dans `script.js`
   (`NUMERO_WHATSAPP`, au format `225XXXXXXXXXX`, sans `+` ni espaces).
4. **Mettre en ligne toi-même** (une fiche S04 détaillera chaque clic) :
   1. Sur https://github.com, bouton **New repository**, nom `junix-pulse-site`, **Public**.
   2. **Add file > Upload files** : glisser le contenu du dossier `maquette`, puis **Commit changes**.
   3. **Settings > Pages** : *Source* = « Deploy from a branch », branche `main`, dossier `/ (root)`, **Save**.
   4. Attendre quelques minutes : l'adresse est `https://2kjunior.github.io/junix-pulse-site/`.
   5. Sur la page du dépôt, **Releases > Create a new release** : étiquette `v1.1.0`, joindre
      l'APK renommé `junix-pulse.apk`, **Publish release**.
   6. Dans `script.js`, mettre dans `LIEN_APK` :
      `https://github.com/2Kjunior/junix-pulse-site/releases/latest/download/junix-pulse.apk`.
   7. Dans `index.html`, à la ligne `og:image`, mettre l'adresse complète de l'image
      (`https://2kjunior.github.io/junix-pulse-site/images/apercu.png`) pour l'aperçu WhatsApp.
   8. Renvoyer les deux fichiers modifiés, puis t'envoyer le lien sur WhatsApp et essayer toi-même.

Attention : tout ce qui est dans un dépôt public est visible par le monde entier, y compris ton numéro
WhatsApp s'il est dans `script.js`.
