/**
 * Les formulaires de création des deux familles (étude 001, 12.2 « 2-B » ; fiche 012) : chaque
 * famille déclare ses sections, dans l'ordre, et les champs repliés sous « Plus d'options ». Un
 * seul jeu de briques les dessine : un champ ajouté ou retiré demain, c'est une ligne ici et sa
 * brique, pas chaque écran.
 */

import type { Famille } from './familles';

export type IdSection = 'what' | 'kind' | 'when' | 'alert' | 'slot' | 'where' | 'leave' | 'who' | 'more';
export type IdChampPlus = 'priority' | 'deadline' | 'duration' | 'subtasks' | 'tags' | 'availability' | 'color';

export interface DefinitionFormulaire {
  sections: readonly IdSection[];
  plus: readonly IdChampPlus[];
}

export const FORMULAIRES: Readonly<Record<Famille, DefinitionFormulaire>> = {
  todo: {
    sections: ['what', 'when', 'alert', 'who', 'more'],
    // La couleur de la carte (fiche 043)
    plus: ['priority', 'deadline', 'duration', 'subtasks', 'tags', 'color'],
  },
  moment: {
    // La sorte juste sous le titre (fiche 023) : elle s'en devine souvent
    sections: ['what', 'kind', 'slot', 'where', 'leave', 'who', 'more'],
    // La priorité choisit comment ça sonne (fiche 032), à la place de « Comment il te prévient »
    plus: ['priority', 'availability', 'tags', 'color'],
  },
};

/** « Partir … min avant », en minutes ; 0, c'est pas de rappel de départ. */
export const OPTIONS_DEPART: readonly number[] = [0, 15, 30, 45, 60];

export interface EtatFormulaire {
  alerte?: boolean;
  lieu?: string;
}

/**
 * Avec une alerte, un « À faire » est rangé comme un rappel : la priorité passe sous l'alerte, et
 * ce qu'un rappel n'a pas (échéance, sous-tâches) n'est pas proposé. Sa durée reste : elle occupe
 * ce temps dans le Planning (fiche 033).
 */
const CACHES_AVEC_ALERTE: readonly IdChampPlus[] = ['priority', 'deadline', 'subtasks'];

/** Les sections à dessiner, dans l'ordre : « Partir … min avant » seulement une fois un lieu écrit. */
export function sectionsVisibles(famille: Famille, etat: EtatFormulaire = {}): IdSection[] {
  return FORMULAIRES[famille].sections.filter(section => section !== 'leave' || (etat.lieu ?? '').trim() !== '');
}

/** Les champs sous « Plus d'options ». */
export function champsPlusVisibles(famille: Famille, etat: EtatFormulaire = {}): IdChampPlus[] {
  return FORMULAIRES[famille].plus.filter(champ => !(famille === 'todo' && etat.alerte && CACHES_AVEC_ALERTE.includes(champ)));
}

/** Le jour d'un paramètre d'adresse 'AAAA-MM-JJ…', ou undefined. */
export function paramJour(valeur?: string): string | undefined {
  const trouve = /^(\d{4}-\d{2}-\d{2})/.exec(valeur ?? '');
  return trouve ? trouve[1] : undefined;
}

/** L'heure d'un paramètre d'adresse (0 à 23), ou undefined. */
export function paramHeure(valeur?: string): number | undefined {
  if (valeur === undefined || valeur === '') return undefined;
  const hour = Number(valeur);
  return Number.isInteger(hour) && hour >= 0 && hour <= 23 ? hour : undefined;
}

/** Quand sonne l'alerte d'un « À faire » : son jour (aujourd'hui s'il n'en a pas) à l'heure choisie, à l'heure du téléphone. */
export function momentAlerte(jour: string | undefined, heureChoisie: { hour: number; minute: number }, now: Date): Date {
  const morceaux = paramJour(jour)?.split('-').map(Number);
  const [annee, mois, date] = morceaux ?? [now.getFullYear(), now.getMonth() + 1, now.getDate()];
  return new Date(annee, mois - 1, date, heureChoisie.hour, heureChoisie.minute, 0, 0);
}
