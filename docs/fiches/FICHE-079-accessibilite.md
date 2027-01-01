# FICHE OPÉRATOIRE N° 079 — L'accessibilité : titres, tailles, zones, contrastes

Projet : **Junix Pulse** · Date : 31 décembre 2026 · Suite de : [FICHE 078](FICHE-078-reparations-sonnerie-et-pastille.md) et [ÉTUDE 004](../etudes/ETUDE-004-parcours-pour-tous.md), point P5 · État : **validée ; lots A, B, C et D faits ; APK 1.2.5 essayé sur le téléphone le 1er janvier 2027, tout correct**

## 1. Objectif

L'application reste utilisable avec une mauvaise vue, des gros doigts ou un lecteur d'écran (TalkBack, la voix d'Android qui lit l'écran). On le reconnaît à ceci : texte du téléphone à 200 %, rien n'est coupé sur les écrans principaux ; avec TalkBack, on crée, coche, reporte et supprime une chose sans voir.

## 2. Ce qui a été mesuré (version web 375 x 812, thème Océan clair, et code)

| Sujet | Constat | Cible |
|---|---|---|
| Titres | aucun titre annoncé sur les 4 onglets | chaque écran et chaque section |
| Taille du texte | style `etiquettePetite` à 10 (`src/constants/theme.ts`, ligne 106), plus des tailles 9 à 11 écrites à la main dans le Planning, les styles d'écran et le widget | 12 au moins |
| Zones à toucher | 34 et 32 sur certains écrans ; bouton « i » de 16 x 18 ; boutons `sm` de 38 (`Button.tsx`, ligne 179) ; boutons d'en-tête de 44 | 48 au moins |
| Contraste (lisibilité d'une couleur sur son fond) | « En retard » 3,2 ; « Fait » 3,8 ; « Étapes : 1 sur 2 » 3,8 | 4,5 au moins |
| Boutons sans nom | aucun sur les écrans mesurés | garder ainsi |

**Pas encore essayé :** TalkBack, le texte à 200 %, le daltonisme, la présentation de départ. Le thème sombre et les autres thèmes ne sont pas mesurés.

## 3. État de départ et sauvegarde

```powershell
git status --short
```
Seuls `docs/motion/` et la fiche M01 doivent rester non suivis. Chaque lot ci-dessous fait **un commit**, après accord : revenir en arrière se fait avec `git revert <NUMERO_DU_COMMIT>`.

## 4. La méthode : quatre lots, dans cet ordre

Chaque lot : écrire le test, le voir échouer, corriger, puis lancer les trois vérifications de la section 6.

### Lot A · Les titres

- Où : les titres d'écran et les textes de style `sectionTitle`, d'abord `src/app/(tabs)/`.
- Geste : ajouter `accessibilityRole="header"` au `Text` du titre.

```tsx
{/* header : TalkBack annonce « titre » et permet de sauter de section en section */}
<Text style={styles.sectionTitle} accessibilityRole="header">{t('pulse.suggestions')}</Text>
```
- Contrôle : TalkBack, réglage de lecture « Titres », un balayage vers le bas passe de section en section.

### Lot B · Les zones à toucher

- `src/components/ui/Button.tsx` : `size_sm.minHeight` passe de 38 à 48 (corrige aussi « Retour à l'accueil »).
- `src/components/ui/HeaderIconButton.tsx` : 44 passe à 48.
- Petits boutons dont le dessin doit rester petit (le « i » de `src/features/mascot/TourInfoButton.tsx`) : `hitSlop`, une marge invisible qui agrandit la zone sans changer l'image.

```tsx
// 16 de dessin + 16 de chaque côté = 48 de zone à toucher
<TouchableOpacity hitSlop={16} onPress={onPress}>
```
- Les zones de 34 et 32 sont à retrouver écran par écran, avant de corriger.
- Contrôle : un test vérifie les hauteurs ; sur le téléphone, rien ne se chevauche.

### Lot C · Les contrastes

- Où : les couleurs « En retard » et « Fait », et le compteur d'étapes.
- Geste : mesurer avec `rapportContraste` (`src/utils/couleur.ts`), foncer la couleur des textes en clair, et ajouter ces paires à `src/__tests__/color.test.ts` pour **tous** les thèmes fournis, clair et sombre.

```ts
// le texte doit se lire sur son fond : 4,5 est le minimum des règles WCAG
expect(rapportContraste(encre, fond)).toBeGreaterThanOrEqual(4.5);
```
- Vérifier aussi qu'aucune information ne tient à la couleur seule : « En retard » garde son mot, « Urgent » son mot ou son icône.

### Lot D · La taille du texte

- `etiquettePetite` passe de 10 à 12 ; les tailles 9 à 11 écrites à la main utilisent le style du thème.
- Le texte suit la taille du téléphone. La barre du bas reste limitée (`maxFontSizeMultiplier={1.2}` aujourd'hui) : à essayer à 1,5.
- C'est le lot le plus risqué pour la mise en page : il passe en dernier.
- Contrôle : téléphone à 200 % (Paramètres > Affichage > Taille de la police), parcourir les 4 onglets, les formulaires et le détail.

**Lot B fait.** 113 styles passent à 48 de haut au moins, plus les boutons sans style, les boutons d'en-tête et le « i ». `scripts/zones-a-toucher.js` les vérifie (test `zones-079.test.ts`). Exceptions, trop serrées pour 48 : les pastilles de la grille de la semaine et les cases du mois.

**Lot C fait.** En clair : « Fait », « En retard », « Urgent », les erreurs et le texte grisé sont foncés (test `contrastes-079.test.ts`) ; le compteur d’étapes de « À faire » passe en texte normal. Le lot C a aussi révélé 23 boutons manqués au lot B (styles écrits dans les balises) : corrigés, et le test les voit maintenant.

**Reste :** une couleur de thème écrite sur sa propre teinte pâle (cyan, vert, ambre, corail, rose surtout) reste sous 4,5 à certains endroits.

**Lot D fait.** 49 tailles passent à 12 (10 sur les petites cartes de la Semaine), la barre du bas grossit jusqu’à 1,5. Test : `tailles-079.test.ts`. Le widget est à 12 au moins.

**À faire sur le téléphone, avec le prochain APK :** police à 200 % (4 onglets, formulaires, détail) et parcours TalkBack (créer, cocher, repousser, supprimer, annuler).

## 5. À décider avant de coder

**Les petites cartes de la vue Semaine.** À 12, les colonnes étroites ne montrent presque plus de texte.

- **Proposé :** garder 10 sur ces seules cartes. TalkBack lit la carte entière, et les vues Journée et Agenda montrent la même chose en grand.
- Autre choix : 12 partout, et les cartes étroites n'affichent que l'icône.

Le widget de l'écran d'accueil du téléphone est à traiter comme un écran : 12 au moins.

## 6. Test final

```powershell
npx tsc --noEmit
```
```powershell
npx eslint src
```
```powershell
npx jest
```
Attendu : aucune erreur, tous les tests passent (2577 avant cette fiche, plus les nouveaux).

Sur le téléphone, avec TalkBack : créer un à faire, le cocher, le reporter, le supprimer, annuler. Puis le même parcours à 200 %.

## 7. Dépannage

| Symptôme | Cause et remède |
|---|---|
| Texte coupé après le lot D | une hauteur fixe : remplacer `height` par `minHeight` |
| Deux boutons se déclenchent l'un pour l'autre | les `hitSlop` se chevauchent : écarter les boutons |
| Un test de couleur échoue sur un thème | foncer l'encre de ce thème, pas celle de tous |
| TalkBack lit « bouton » sans nom | ajouter `accessibilityLabel` |

## 8. Lexique

- **TalkBack** : le lecteur d'écran d'Android.
- **Zone à toucher** : la surface qui réagit au doigt, parfois plus grande que le dessin.
- **Contraste** : de 1 (invisible) à 21 (noir sur blanc).

## 9. Et après

080 la corbeille, 081 « Ça sonnera bien ? », puis 067, 082, 083 et 074 (ordre de l'étude 004, section 7).
