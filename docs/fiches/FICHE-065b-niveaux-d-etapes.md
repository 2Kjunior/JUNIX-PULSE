# Fiche 065 b — Des étapes sous les étapes

Maquette validée : `docs/etudes/maquettes/fiche-065b-niveaux-d-etapes.html`.

## 1. Objectif

Une étape peut en contenir d'autres, sans limite, sur les « à faire », les rappels et les moments.

## 2. La règle

- « ⋯ » sur une étape : « Ajouter dessous » ou « Supprimer » (avec ses sous-étapes, et « Annuler »).
- La carte montre deux niveaux. Plus bas, « 3 étapes › » ouvre l'étape, avec le chemin en haut.
- Cocher une étape coche tout ce qu'elle contient. Quand toutes les sous-étapes sont faites, l'étape
  du dessus se coche toute seule.
- Au 5ᵉ niveau, Pulse propose de remonter l'étape, sans l'imposer.
- Les listes (« À faire », Accueil, Planning) montrent le premier niveau, avec un compte (« 0 sur 2 »).

## 3. Les fichiers

- `src/domain/rules/regles-arbre-etapes.ts` : l'arbre, les coches, la remontée (testé à part).
- `src/repositories/etape-repository.ts` : `ajouter` sous une étape, `cocher` et `supprimer` en cascade,
  `remonter`, `recalerCoches`. La colonne `parent_step_id` existait depuis la fiche 060.
- `src/components/etapes/SectionEtapes.tsx` : la carte.

## 4. À vérifier sur le téléphone

Ajouter sur trois niveaux, ouvrir l'étape, revenir par le chemin, cocher, supprimer puis annuler.

## 5. Ce qui n'est pas fait

Les invitations n'emportent pas encore les étapes (fiche 075).
