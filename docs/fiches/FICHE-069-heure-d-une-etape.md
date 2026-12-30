# Fiche 069 — L'heure d'une étape

Projet : Junix Pulse · Date : 30 décembre 2026 · Suite de : fiche 068

## 1. Objectif

Sur la page d'un moment ou d'un rappel, chaque étape peut recevoir une heure. Elle sonne, se voit
dans « À faire » et dans le Planning, et suit sa chose quand on la déplace.

Maquette validée : [fiche-069-heure-d-une-etape.html](../etudes/maquettes/fiche-069-heure-d-une-etape.html).

## 2. La règle

| Choix | Quand ça sonne |
|---|---|
| La veille | la veille à 18:00 |
| 1 h avant | une heure avant le début |
| Au début | au début |
| Choisir… | l'heure écrite, jusqu'à la fin du moment (le jour aussi s'il dure plusieurs jours) |

Rien après la fin. On range le choix et l'écart en minutes avec le début, pas une date : l'étape suit
donc le moment. Un moment raccourci la cale sur sa nouvelle fin. Une étape avec une heure sonne même si
son moment est « Sans sonnerie », puisqu'on l'a demandée.

## 3. Carte de l'intervention

| Fichier (dans `src/`) | Ce qui change |
|---|---|
| `domain/rules/regles-heure-etape.ts` (créé) | la règle des heures |
| `domain/rules/regles-etapes-du-jour.ts` (créé) | les étapes d'un jour du Planning |
| `components/etapes/HeureDeLEtape.tsx` (créé) | les quatre choix et la case Heure |
| `utils/heure-etape.ts` (créé) | l'heure en court |
| `components/etapes/SectionEtapes.tsx`, `app/events/[id].tsx` | la pastille « Quand ? » |
| `database/migrations.ts` | migration 48 : `rappel_mode`, `rappel_ecart` |
| `repositories/etape-repository.ts`, `changement-sorte-repository.ts`, `services/backup-service.ts` | lire, écrire, sauvegarder ; « Changer en… » retire l'heure |
| `domain/rules/regles-notif-elements.ts`, `regles-niveau-notif.ts`, `services/item-notification-service.ts` | la notification de l'étape |
| `services/notification-service.ts`, `notification-action-service.ts`, `regles-notif-rappels.ts`, `app/_layout.tsx` | le bouton « Fait » de la notification |
| `components/todo/TodoRow.tsx`, `regles-a-faire.ts`, `TodoTabScreen.tsx`, `app/(tabs)/calendar.tsx` | l'heure dans « À faire » et l'Agenda |

## 4. Vérifier

```powershell
npx tsc --noEmit
```

```powershell
npx jest
```

Sur le téléphone (avec un nouvel APK) : créer un moment dans quelques minutes avec deux lignes, donner
« Au début » à l'une, attendre la notification, toucher « Fait » application fermée, rouvrir : la ligne
est cochée.

## 5. Suite 069 a : les rappels et les autres vues

- Les étapes d'un **rappel** ont aussi une heure : la veille, 1 h avant, à l'heure, choisir (jamais après
  l'heure du rappel). La notification mène au rappel et a son bouton « Fait ». « Changer en… » garde
  l'heure entre rappel et moment, et la retire vers « À faire ».
- **Journée** et **Semaine** : une étape hors de l'heure de sa chose a sa carte, qu'on ne déplace pas.
  **Mois** : chaque étape à heure est une ligne sous le jour.

## 6. Ce qui n'est pas encore fait

- Les « à faire » (sans heure) n'ont pas d'heure d'étape : leur page utilise encore l'ancienne liste de
  sous-tâches.
- En Semaine et en Mois, une étape **pendant** son moment ne se lit pas dans la carte de ce moment (en
  Semaine elle n'apparaît pas).
- La notification n'a que « Fait », pas « Plus tard ».
