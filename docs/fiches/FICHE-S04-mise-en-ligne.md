# FICHE OPÉRATOIRE S04 — Mettre le site en ligne, toi-même, gratuitement

Projet : Junix Pulse · Date : 15 décembre 2026 · Suite de : [S03](FICHE-S03-maquette-figma.md)

## 1. Objectif

À la fin, le site est à l'adresse `https://2kjunior.github.io/junix-pulse-site/`, le bouton
« Télécharger » donne l'APK et le bouton d'avis ouvre WhatsApp. Coût : zéro.

## Avant de commencer : la signature de l'APK

Chaque APK est **signé** avec une clé. Android n'accepte une mise à jour que si elle porte la même
clé. Ton APK actuel est signé avec la clé « de débogage » (`android/app/build.gradle`, ligne 115),
une clé connue de tous les développeurs. Conséquences :

- quelqu'un de malveillant pourrait fabriquer une fausse mise à jour qui s'installe par-dessus la tienne ;
- si tu passes à ta propre clé **après** avoir partagé le lien, tes amis devront désinstaller
  l'application, et perdront leurs données s'ils n'ont pas fait de sauvegarde.

**Avant l'étape 2, faire la [fiche S05](FICHE-S05-cle-de-signature.md)** : elle crée ta clé et produit
`Bureau\junix-pulse.apk` signé avec elle.

## 2. État de départ

- La maquette est validée : `docs\site-vitrine\maquette`.
- L'APK existe : `C:\Users\simon\Desktop\junix-pulse-local-2026-12-11-fiche-064b.apk` (67 Mo).
- Vérifier : les deux s'ouvrent dans l'Explorateur de fichiers.

## 3. Matériel

| Il faut | Vérification | Sinon |
|---|---|---|
| Un compte GitHub (`2Kjunior`) | https://github.com montre ta photo en haut à droite | **Sign in** |
| Chrome ou Edge | il s'ouvre | installé avec Windows |
| Environ 105 Mo de connexion | site 37 Mo + APK 67 Mo | utiliser le Wi-Fi |
| Ton numéro WhatsApp | tu le connais avec l'indicatif du pays | |

## 4. Hypothèses

- Le dépôt du code (`JUNIX-PULSE`) ne bouge pas : le site va dans un **second** dépôt, public.
- Avec un compte gratuit, GitHub Pages demande un dépôt public.

## 5. Carte de l'intervention

| Élément | Action |
|---|---|
| `Bureau\junix-pulse-site\` | créé : la copie du site à envoyer |
| `Bureau\junix-pulse.apk` | créé : l'APK sous son nom public |
| `script.js` (2 lignes), `index.html` (1 ligne) de la copie | modifiés |
| Dépôt GitHub `junix-pulse-site`, sa page et sa version | créés |

## 6. Sauvegarde et retour arrière

La maquette du projet n'est pas modifiée. Pour tout retirer :

- couper le site : dépôt > **Settings > Pages**, menu **...** à côté de l'adresse > **Unpublish site** ;
- retirer l'APK : **Releases**, ouvrir la version > icône corbeille ;
- tout supprimer : **Settings**, tout en bas, **Delete this repository**.

Attention, point de non-retour : un APK téléchargé, ou un numéro WhatsApp vu, ne se reprend pas.

## 7. Étapes

### Étape 1 — Cacher ton adresse e-mail sur GitHub

- **Où** : https://github.com/settings/emails
- **Geste** : cocher **Keep my email addresses private**.
- **Pourquoi** : dans un dépôt public, chaque envoi montre sinon ton adresse.
- **Contrôle** : la case reste cochée après un rechargement.
- **Si ça rate** : page de connexion → se connecter d'abord.

### Étape 2 — Préparer les fichiers sur le Bureau

- **Où** : PowerShell, dans le dossier du projet.
- **Geste** : coller chaque commande, puis Entrée.

```powershell
Copy-Item -Recurse docs\site-vitrine\maquette "$HOME\Desktop\junix-pulse-site"
```

```powershell
Remove-Item "$HOME\Desktop\junix-pulse-site\.gitignore"
```

| Commande | Ce qu'elle fait |
|---|---|
| `Copy-Item -Recurse` | copie le dossier avec tout ce qu'il contient |
| `Remove-Item` | enlève le fichier qui excluait les vidéos, inutile ici |

L'APK `Bureau\junix-pulse.apk` vient de la fiche S05 : ne pas l'écraser avec une autre copie.

- **Contrôle** : sur le Bureau, un dossier `junix-pulse-site` (27 fichiers) et un fichier `junix-pulse.apk`.
- **Si ça rate** : « Cannot find path » → vérifier que PowerShell est dans le dossier du projet.
  Si le dossier `junix-pulse-site` existait déjà, le supprimer avant de recommencer.

```
Bureau
├── junix-pulse.apk            (à garder pour l'étape 8)
└── junix-pulse-site
    ├── index.html
    ├── style.css
    ├── script.js
    ├── images\
    ├── polices\
    └── videos\
```

### Étape 3 — Mettre ton numéro et le lien de l'APK

- **Où** : VS Code > `Bureau\junix-pulse-site\script.js`, lignes 2 et 3.

AVANT :

```js
const LIEN_APK = ''; // adresse du fichier .apk sur GitHub Releases
const NUMERO_WHATSAPP = ''; // format international sans + ni espaces, ex. 225XXXXXXXXXX
```

APRÈS :

```js
const LIEN_APK = 'https://github.com/2Kjunior/junix-pulse-site/releases/latest/download/junix-pulse.apk'; // toujours la dernière version
const NUMERO_WHATSAPP = '<TON_NUMERO>'; // indicatif du pays puis numéro, sans + ni espaces
```

`<TON_NUMERO>` : ton numéro tel que WhatsApp l'affiche dans ton profil, en enlevant `+` et les espaces.

- **Pourquoi** : tant que ces lignes sont vides, la page se comporte en maquette.
- **Contrôle** : Ctrl+S, double-clic sur `index.html`, toucher « Donner mon avis » → WhatsApp s'ouvre.
- **Si ça rate** : le message « Maquette » reste → une apostrophe manque, ou le fichier n'est pas enregistré.

### Étape 4 — Donner l'adresse complète de l'image d'aperçu

- **Où** : `Bureau\junix-pulse-site\index.html`, ligne 10 (chercher `og:image` avec Ctrl+F).

AVANT :

```html
  <meta property="og:image" content="images/apercu.png"> <!-- image de l'aperçu : adresse complète à la mise en ligne -->
```

APRÈS :

```html
  <meta property="og:image" content="https://2kjunior.github.io/junix-pulse-site/images/apercu.png"> <!-- image de l'aperçu WhatsApp -->
```

- **Pourquoi** : WhatsApp ne sait pas suivre une adresse incomplète.
- **Contrôle** : Ctrl+S.
- **Si ça rate** : rien à voir pour l'instant ; l'aperçu se vérifie à l'étape 10.

### Étape 5 — Créer le dépôt public

- **Où** : https://github.com/new
- **Geste** : **Repository name** = `junix-pulse-site` ; choisir **Public** ; ne rien cocher d'autre ;
  bouton **Create repository**.
- **Contrôle** : une page « Quick setup » s'affiche.
- **Si ça rate** : « name already exists » → le dépôt existe, l'ouvrir et passer à l'étape 6.

### Étape 6 — Envoyer les fichiers

- **Où** : la page « Quick setup », lien **uploading an existing file** (sinon **Add file > Upload files**).
- **Geste** : ouvrir `Bureau\junix-pulse-site`, **Ctrl+A** (tout sélectionner), glisser dans la zone de
  la page. Attendre la fin, puis bouton **Commit changes**.
- **Pourquoi** : on glisse le **contenu** et non le dossier, pour que `index.html` soit à la racine.
- **Contrôle** : la liste du dépôt montre `images`, `polices`, `videos`, `index.html`, `script.js`, `style.css`.
- **Si ça rate** : un seul dossier `junix-pulse-site` dans la liste → supprimer le dépôt (section 6) et
  refaire les étapes 5 et 6. « file is too large » → le fichier dépasse 25 Mo.

```
[ Add file ▼ ]
   Drag files here to add them to your repository     <- (1) glisser ici
[ Commit changes ]                                    <- (2) puis cliquer
```

### Étape 7 — Allumer le site

- **Où** : dépôt > **Settings** (onglet du haut) > **Pages** (menu de gauche).
- **Geste** : sous **Build and deployment**, **Source** = **Deploy from a branch** ; **Branch** = `main`,
  dossier `/ (root)` ; bouton **Save**.
- **Contrôle** : après quelques minutes (recharger la page), GitHub affiche « Your site is live at… ».
- **Si ça rate** : erreur 404 → attendre dix minutes, vérifier que `index.html` est à la racine.

### Étape 8 — Publier l'APK

Attention, point de non-retour : après cette étape, toute personne qui a le lien peut télécharger
l'application. Relire « Avant de commencer ».

- **Où** : page d'accueil du dépôt > colonne de droite > **Releases** > **Create a new release**.
- **Geste** :
  1. **Choose a tag** : taper `v1.1.0`, puis **Create new tag**.
  2. **Release title** : `Junix Pulse 1.1.0`.
  3. Glisser `junix-pulse.apk` dans la zone **Attach binaries** et attendre la fin de la barre.
  4. Laisser **Set as a pre-release** décoché.
  5. **Publish release**.
- **Contrôle** : sous **Assets**, `junix-pulse.apk`, environ 64 MB (GitHub compte en mébioctets).
- **Si ça rate** : le lien répond « Not Found » → le nom du fichier n'est pas exactement
  `junix-pulse.apk`, ou la version est marquée « pre-release ».

### Étape 9 — Essayer sur ton téléphone

- **Geste** : ouvrir `https://2kjunior.github.io/junix-pulse-site/` sur un téléphone Android ;
  télécharger, installer, ouvrir ; lancer la vidéo ; toucher « Donner mon avis ».
- **Contrôle** : l'application s'ouvre et WhatsApp propose de t'écrire.
- **Si ça rate** : « Application non installée » → une autre version signée avec une autre clé est
  déjà là ; sauvegarder, désinstaller, recommencer.

### Étape 10 — Partager sur WhatsApp

- **Geste** : envoyer le lien à toi-même d'abord, vérifier l'aperçu (image et titre), puis à tes amis.
- **Si ça rate** : pas d'aperçu → WhatsApp garde l'ancien en mémoire ; envoyer le lien avec `?v=2` à la fin.

## 8. Test final

Depuis le téléphone d'un proche, avec ses données mobiles : le lien s'ouvre, l'APK se télécharge,
s'installe et démarre, et son avis t'arrive sur WhatsApp.

## 9. Dépannage

| Symptôme | Cause | Remède |
|---|---|---|
| Page sans couleurs | `style.css` absent ou dans un sous-dossier | vérifier la racine du dépôt |
| Images absentes en ligne seulement | majuscule différente dans un nom | en ligne, les majuscules comptent |
| Changement invisible | mémoire du navigateur, ou site pas encore reconstruit | attendre deux minutes, recharger |
| Installation impossible | téléphone 32 bits ou Android avant 7 | cette version ne le permet pas |

## 10. Lexique

- **Dépôt public** : un dossier sur GitHub que tout le monde peut lire.
- **GitHub Pages** : l'hébergement gratuit des pages d'un dépôt (1 Go au plus, 100 Go de trafic par mois).
- **Release** : une version publiée, avec des fichiers à télécharger (moins de 2 Go chacun).
- **Signature** : la preuve, faite avec une clé, qu'un APK vient du même auteur que le précédent.
- **Commit changes** : enregistrer un envoi dans le dépôt.

## 11. Et après

- **Changer le site** : dépôt > ouvrir le fichier > icône crayon > modifier > **Commit changes**.
- **Publier une nouvelle version** :
  1. dans `android/app/build.gradle`, lignes 95 et 96, augmenter `versionCode` (1 devient 2) et
     `versionName` ("1.1.0" devient "1.1.1") ; reporter le même numéro dans `app.json` ;
  2. fabriquer l'APK (fiche 003) ;
  3. le signer avec le script de la fiche S05, qui produit `junix-pulse.apk` :
     `.\docs\site-vitrine\signer-apk.ps1 -Apk .\android\app\build\outputs\apk\release\app-release.apk` ;
  4. refaire l'étape 8 avec `v1.1.1`. Le lien du site ne change pas. Mettre à jour le numéro de
     version et la taille dans `index.html`.
