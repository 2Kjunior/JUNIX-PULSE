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
