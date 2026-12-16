# FICHE OPÉRATOIRE S03 — La maquette dans Figma

Projet : Junix Pulse · Date : 15 décembre 2026 · Suite de : [S02](FICHE-S02-maquette-site-vitrine-v2.md)

## 1. Objectif

La page validée existe dans Figma en trois largeurs côte à côte : ordinateur (1280), téléphone (375)
et tablette (768). Fichier : https://www.figma.com/design/EBSnDtBtOIZQXlqikhNU2r

## 2. État de départ

La maquette HTML S02 fonctionne sur http://localhost:8088.

## 3. Matériel

Un compte Figma (le gratuit suffit) et un navigateur. Vérifier : https://figma.com s'ouvre et le
fichier « Junix Pulse - Site vitrine » est dans tes brouillons.

## 4. Hypothèses

L'équipe « Pierrejunior Simon's team » a été choisie : c'est celle où tu as le droit de créer des fichiers.

## 5. Carte de l'intervention

| Élément | Action | Raison |
|---|---|---|
| Fichier Figma | créé | la maquette à retoucher |
| `docs/fiches/FICHE-S03-maquette-figma.md`, `INDEX.md` | créé, modifié | cette fiche |

Les fichiers du site n'ont pas changé.

## 6. Sauvegarde

Dans Figma : menu du fichier > **Show version history** permet de revenir en arrière.

## 7. Étapes

### Étape 1 — Importer la page dans Figma

- **Ce qui a été fait** : la page ouverte sur ordinateur a été envoyée par l'outil Figma de l'assistant.
- **Toi, sans l'assistant** : dans Figma, menu **Resources > Plugins**, chercher `html.to.design`,
  l'installer, puis importer l'adresse du site une fois qu'il est en ligne, avec les largeurs 1280, 768 et 375.
- **Contrôle** : trois grandes images de la page, côte à côte.
- **Si ça rate** : le plugin ne voit pas `localhost` → mettre d'abord le site en ligne.

Illustration reconstituée :

```
Figma > Page 1
┌──────────────────┐ ┌──────┐ ┌───────────┐
│ Ordinateur - 1280│ │ Tél. │ │ Tablette  │
│                  │ │ 375  │ │ 768       │
└──────────────────┘ └──────┘ └───────────┘
```

### Étape 2 — Retouches faites après l'import

1. Les numéros 1 à 4 des étapes d'installation manquaient : **T** (texte), cliquer dans le rond, taper le chiffre.
2. Les petites flèches des questions dépassaient des cartes : les glisser à l'intérieur.

- **Pourquoi** : la conversion ne recopie pas ce que la page dessine toute seule.

### Étape 3 — Retoucher toi-même

Double-clic pour entrer dans un bloc, clic sur un texte pour le modifier, panneau de droite pour les
couleurs. Une retouche dans Figma ne change pas le site : noter ce qui change, puis le reporter dans
`index.html` ou `style.css`.

## 8. Test final

Zoomer sur chaque largeur (**Shift+1** montre tout, **Shift+2** la sélection) : titres lisibles, images
nettes, quatre étapes numérotées, aucun emoji.

## 9. Dépannage

| Symptôme | Cause | Remède |
|---|---|---|
| Police remplacée | Inter ou Outfit absente | les choisir dans la liste des polices de Figma |
| Impossible de modifier | accès en lecture seule | ouvrir le fichier depuis l'équipe où tu es éditeur |

## 10. Lexique

- **Frame** : un cadre Figma, ici une page à une largeur donnée.
- **Plugin** : un petit ajout qui donne une fonction à Figma.

## 11. Et après

1. Tes retouches éventuelles dans Figma.
2. Fiche S04 : la mise en ligne gratuite, faite par toi (résumé dans la section 11 de la fiche S01).
   Avant : captures et vidéos relues, ton numéro WhatsApp prêt.
