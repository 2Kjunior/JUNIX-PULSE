# FICHE OPÉRATOIRE S06 — La restauration d'une sauvegarde est réparée

Projet : Junix Pulse · Date : 16 décembre 2026 · Suite de : [S05](FICHE-S05-cle-de-signature.md)

## Le symptôme
« Format de sauvegarde invalide : colonnes incorrectes dans settings. » au moment de restaurer.

## La cause
La sauvegarde copiait toute la table `settings`, y compris quatre réglages propres au téléphone
(verrou et son délai, agenda, effet verre). La restauration refusait ces colonnes. Un autre réglage,
le fond animé (`ambient_background`), aurait été refusé ensuite : il n'était pas déclaré comme un nombre.

## La réparation
- `src/services/backup-service.ts` : ces quatre réglages sont écartés à l'écriture **et** à la lecture,
  donc les fichiers déjà créés se restaurent ; `ambient_background` est déclaré comme un nombre.
- `src/__tests__/sauvegarde-aller-retour.test.ts` : sauvegarde puis restaure sur une vraie base, et
  échoue si une nouvelle colonne est oubliée. Lancer : `npx jest sauvegarde-aller-retour`.

## Installer la version réparée
1. Fabriquer l'APK (fiche 003), puis le signer, depuis la racine du projet :

```powershell
.\docs\site-vitrine\signer-apk.ps1 -Apk .\android\app\build\outputs\apk\release\app-release.apk
```

2. Copier `Bureau\junix-pulse.apk` sur le téléphone et l'installer **par-dessus**, sans désinstaller.
3. **J'ai une sauvegarde**, choisir le même fichier, même mot de passe.

## Limite connue
Sur une installation neuve, les rappels, tâches et proches reviennent, mais pas les réglages (nom,
thème, sons) : l'application en a déjà créé une ligne par défaut, que la restauration ne remplace pas.
