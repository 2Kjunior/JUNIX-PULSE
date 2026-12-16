# FICHE OPÉRATOIRE S05 — Ta clé de signature, et l'APK à partager

Projet : Junix Pulse · Date : 15 décembre 2026 · Suite de : [S04](FICHE-S04-mise-en-ligne.md) (à faire **avant** son étape 8)

## 1. Objectif

Avoir ta propre clé, et un fichier `Bureau\junix-pulse.apk` signé avec elle. On le reconnaît à la
ligne `certificate DN: CN=Junix Pulse` (avant : `CN=Android Debug`).

## 2. État de départ

L'APK `C:\Users\simon\Desktop\junix-pulse-local-2026-12-11-fiche-064b.apk` existe. Il n'est pas
refabriqué : on remplace seulement sa signature.

## 3. Matériel

| Outil | Où | Sinon |
|---|---|---|
| `keytool` | `C:\Program Files\Android\Android Studio\jbr\bin` | installer Android Studio |
| `apksigner` | `%LOCALAPPDATA%\Android\Sdk\build-tools\<version>` | Android Studio > SDK Manager > Build-Tools |
| De quoi noter le mot de passe | gestionnaire de mots de passe ou carnet | |

## 4. Hypothèses

Une seule clé suffit pour toutes les versions à venir de Junix Pulse distribuées hors Play Store.

## 5. Carte de l'intervention

| Fichier | Action | Raison |
|---|---|---|
| `C:\Users\simon\cles-junix\junix-pulse.jks` | créé par toi | ta clé, **hors du projet** |
| `docs\site-vitrine\signer-apk.ps1` | créé | crée la clé si besoin, signe, vérifie |
| `Bureau\junix-pulse.apk` | créé | l'APK à publier |

## 6. Sauvegarde

L'ancien APK n'est pas modifié. La clé, elle, doit être **copiée en deux endroits sûrs** (clé USB,
disque externe ou Drive privé) dès sa création.

Attention, point de non-retour : clé ou mot de passe perdus, plus aucune mise à jour ne pourra
s'installer par-dessus. Ne jamais mettre la clé dans un dépôt Git ni l'envoyer à quelqu'un.

## 7. Étapes

### Étape 1 — Le script

- **Où** : `docs\site-vitrine\signer-apk.ps1`.

```powershell
# Signe l'APK avec ta cle. Le mot de passe est demande par keytool et apksigner : il n'est ecrit nulle part.
param(
  [string]$Apk = "$HOME\Desktop\junix-pulse-local-2026-12-11-fiche-064b.apk",   # l'APK a signer
  [string]$Sortie = "$HOME\Desktop\junix-pulse.apk"                             # l'APK a publier
)
$ErrorActionPreference = 'Stop'                                                  # s'arreter a la premiere erreur
$env:JAVA_HOME = 'C:\Program Files\Android\Android Studio\jbr'                   # le Java d'Android Studio
$keytool = "$env:JAVA_HOME\bin\keytool.exe"                                      # l'outil qui cree la cle
$apksigner = (Get-ChildItem "$env:LOCALAPPDATA\Android\Sdk\build-tools\*\apksigner.bat" | Sort-Object FullName | Select-Object -Last 1).FullName   # la version la plus recente
$dossier = "$HOME\cles-junix"                                                    # hors du projet, jamais dans Git
$cle = "$dossier\junix-pulse.jks"                                                # le fichier de la cle

if (-not (Test-Path $Apk)) { throw "APK introuvable : $Apk" }                    # rien a signer

if (-not (Test-Path $cle)) {                                                     # la cle n'existe pas encore
  New-Item -ItemType Directory -Force $dossier | Out-Null                        # cree le dossier
  Write-Host "`nChoisis un mot de passe (12 caracteres conseilles). Note-le : perdu, plus de mise a jour possible.`n"
  & $keytool -genkeypair -keystore $cle -alias junix -keyalg RSA -keysize 4096 -validity 10000 -dname "CN=Junix Pulse"   # cree la cle, valable 27 ans
  if ($LASTEXITCODE -ne 0) { throw "La cle n'a pas ete creee." }
}

Write-Host "`nSignature de l'APK : tape le meme mot de passe.`n"
& $apksigner sign --ks $cle --ks-key-alias junix --v4-signing-enabled false --out $Sortie $Apk   # appose ta signature
if ($LASTEXITCODE -ne 0) { throw "La signature a echoue : relance la commande." }

Write-Host "`nVerification :"
& $apksigner verify --print-certs $Sortie                                        # doit afficher CN=Junix Pulse
Write-Host "`nAPK pret : $Sortie"
Write-Host "Copie maintenant la cle en lieu sur : $cle"
```

- **Pourquoi** : le mot de passe n'est écrit nulle part ; les deux outils le demandent à l'écran.
- **Contrôle** : le fichier existe.
- **Si ça rate** : « running scripts is disabled » → taper d'abord `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` (autorise tes propres scripts).

### Étape 2 — Lancer le script

- **Où** : PowerShell, dans le dossier du projet.

```powershell
.\docs\site-vitrine\signer-apk.ps1
```

- **Geste** : répondre aux demandes, dans l'ordre. Rien ne s'affiche pendant la frappe, c'est normal.
  1. `Enter keystore password:` — inventer un mot de passe de 12 caractères ou plus, Entrée.
  2. `Re-enter new password:` — le retaper, Entrée.
  3. `Keystore password for signer #1:` — le même, une troisième fois, Entrée.
- **Contrôle** : la dernière partie affiche `certificate DN: CN=Junix Pulse`.
- **Si ça rate** :
  - « They don't match » → les deux saisies diffèrent, recommencer ;
  - « keystore password was incorrect » → mot de passe mal tapé, relancer la commande (la clé est gardée) ;
  - « Keystore password is too short » → 6 caractères au minimum.

Illustration reconstituée du terminal :

```
Choisis un mot de passe ...
Enter keystore password:            (1) rien ne s'affiche
Re-enter new password:              (2)
Signature de l'APK ...
Keystore password for signer #1:    (3)
V2 Signer: certificate DN: CN=Junix Pulse      <- réussi
```

### Étape 3 — Mettre la clé à l'abri

- **Geste** : copier `C:\Users\simon\cles-junix\junix-pulse.jks` sur une clé USB ou un espace privé, et
  noter le mot de passe à part.
- **Contrôle** : le fichier copié fait la même taille que l'original.

### Étape 4 — Sur ton propre téléphone

Ton téléphone a la version signée avec l'ancienne clé : la nouvelle **refusera** de s'installer par-dessus.

Attention : désinstaller efface tes données. Dans cet ordre :

1. Dans l’application : **Réglages > Sauvegarde et données > Sauvegarder les données** (retenir le mot de passe demandé).
2. Vérifier que le fichier est bien hors de l'application (Téléchargements, Drive).
3. Désinstaller Junix Pulse.
4. Passer `junix-pulse.apk` du PC au téléphone, sans passer par le site : brancher le câble USB, choisir
   **Transfert de fichiers** sur le téléphone, copier le fichier du Bureau dans le dossier `Download`.
   Sans câble : le déposer dans Google Drive depuis le PC, puis l’ouvrir dans Drive sur le téléphone.
   Ensuite toucher le fichier, autoriser l’installation si Android le demande, **Installer**.
5. Au premier écran : **J'ai une sauvegarde**, choisir le fichier.

- **Contrôle** : tes rappels et tes proches sont revenus.

## 8. Test final

Installer une seconde fois `junix-pulse.apk` par-dessus lui-même : Android propose « Mettre à jour » et
les données restent.

Empreinte de ta clé (information publique), relevée le 15 décembre 2026 sur `junix-pulse.apk` :
`SHA-256 b72dd81031b3836e195df6da219e0c0b51a2d356d3ce0a58a41dd292581ebea9`. Un APK qui affiche une autre
empreinte ne vient pas de toi.

## 9. Dépannage

| Symptôme | Cause | Remède |
|---|---|---|
| « APK introuvable » | autre nom de fichier | `.\docs\site-vitrine\signer-apk.ps1 -Apk "C:\chemin\de\ton.apk"` |
| « Application non installée » | ancienne signature encore installée | étape 4 |

## 10. Lexique

- **Clé de signature** : un fichier secret qui prouve que l'APK vient de toi.
- **keytool** : l'outil Java qui crée la clé.
- **apksigner** : l'outil Android qui appose la signature.

## 11. Et après

- Reprendre la fiche S04 à l'étape 8.
- **À chaque nouvelle version** : l'APK sorti de la fabrication est signé « débogage ». Toujours le
  repasser par le script avant de le publier :
  `.\docs\site-vitrine\signer-apk.ps1 -Apk .\android\app\build\outputs\apk\release\app-release.apk`
