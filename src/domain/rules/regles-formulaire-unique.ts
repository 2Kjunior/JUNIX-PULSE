/**
 * Le formulaire unique (étude 002, sections 8 et 9 ; fiche 063) : on écrit ce qu'il y a à faire,
 * on répond à « Quand ? », et l'appli range la chose toute seule.
 *
 * | Quand ?     | Enregistré comme                                       |
 * |-------------|--------------------------------------------------------|
 * | Pas de date | une tâche                                              |
 * | Un jour     | une tâche, ou un rappel quand « Me prévenir » est allumé |
 * | À une heure | un rappel (« Sans sonnerie » si Me prévenir est éteint)  |
 * | De … à …    | un moment (« Sans sonnerie » si Me prévenir est éteint)  |
 *
 * Dessous, les trois tables restent. Pur : chaque cas est testé.
 */

import { addDays, addWeeks, format, startOfWeek } from 'date-fns';

import type { SorteElement } from '../entities';
import type { ReponseQuand } from './regles-dictee-formulaire';

export type { ReponseQuand } from './regles-dictee-formulaire';

/** Les réponses, dans l'ordre des puces. */
export const REPONSES_QUAND: readonly ReponseQuand[] = ['none', 'day', 'time', 'range'];

/** Ce que devient la chose. */
export function sorteDepuisQuand(quand: ReponseQuand, mePrevenir: boolean): SorteElement {
  switch (quand) {
    case 'none':
      return 'task';
    case 'day':
      return mePrevenir ? 'reminder' : 'task';
    case 'time':
      return 'reminder';
    case 'range':
      return 'event';
  }
}

/** « Me prévenir » est proposé : sans date, rien ne sonne. */
export function mePrevenirPropose(quand: ReponseQuand): boolean {
  return quand !== 'none';
}

/** « Me prévenir » au départ de chaque réponse : éteint pour un jour, allumé avec une heure. */
export function mePrevenirAuDepart(quand: ReponseQuand): boolean {
  return quand === 'time' || quand === 'range';
}

/** Une heure gardée sans sonner : le niveau « Sans sonnerie » (fiche 063). */
export function estSansSonnerie(quand: ReponseQuand, mePrevenir: boolean): boolean {
  return (quand === 'time' || quand === 'range') && !mePrevenir;
}

/** Ça sonnera : l'en-tête prend la cloche. */
export function sonnera(quand: ReponseQuand, mePrevenir: boolean): boolean {
  return mePrevenirPropose(quand) && mePrevenir;
}

/** La famille du formulaire : sa couleur et son en-tête. */
export function familleDepuisQuand(quand: ReponseQuand): 'todo' | 'moment' {
  return quand === 'range' ? 'moment' : 'todo';
}

export interface OuvertureFormulaire {
  quand: ReponseQuand;
  mePrevenir: boolean;
}

/**
 * Comment le formulaire s'ouvre. Par défaut : « Un jour », aujourd'hui, Me prévenir éteint. Un
 * créneau du Planning (un jour et une heure) ouvre « De … à … » sur une heure ; un jour seul ouvre
 * « Un jour » ce jour-là. `alerte` (l'onglet « Rappels ») allume Me prévenir.
 */
export function ouvertureFormulaire({
  jour,
  heure,
  alerte,
  quand,
}: {
  jour?: string;
  heure?: number;
  alerte?: boolean;
  /** La réponse demandée par la route (fiche 064) : `/reminders/new` « À une heure », `/events/new` « De … à … ». */
  quand?: ReponseQuand;
}): OuvertureFormulaire {
  if (quand) return { quand, mePrevenir: quand === 'day' ? Boolean(alerte) : mePrevenirAuDepart(quand) };
  if (jour && heure !== undefined) return { quand: 'range', mePrevenir: true };
  return { quand: 'day', mePrevenir: Boolean(alerte) };
}

// ─── Modifier (fiche 064) ─────────────────────────────────────────────────────────────────

/**
 * Les réponses actives en modifiant : celles qui gardent la sorte, donc la table. Changer de
 * sorte, c'est « Changer en… » (fiche 069). En créant, toutes.
 */
export function reponsesPermises(sorte?: SorteElement): ReponseQuand[] {
  switch (sorte) {
    case 'task':
      return ['none', 'day'];
    case 'reminder':
      return ['time'];
    case 'event':
      return ['range'];
    default:
      return [...REPONSES_QUAND];
  }
}

/** La réponse d'une chose enregistrée : une tâche avec ou sans jour, un rappel, un moment. */
export function quandDeLaSorte(sorte: SorteElement, aUnJour: boolean): ReponseQuand {
  if (sorte === 'task') return aUnJour ? 'day' : 'none';
  return sorte === 'reminder' ? 'time' : 'range';
}

/** Une réponse dite ou touchée, ramenée à la sorte de la chose modifiée : la dictée ne change pas la sorte. */
export function reponseDansSorte(reponse: ReponseQuand, sorte?: SorteElement): ReponseQuand {
  const permises = reponsesPermises(sorte);
  if (permises.includes(reponse)) return reponse;
  // Une tâche à qui l'on dit une heure garde son jour
  if (sorte === 'task') return 'day';
  return permises[0];
}

/** « Me prévenir » se montre : jamais pour une tâche modifiée (elle deviendrait un rappel). */
export function mePrevenirVisible(quand: ReponseQuand, sorteModifiee?: SorteElement): boolean {
  return mePrevenirPropose(quand) && sorteModifiee !== 'task';
}

/** L'heure proposée au départ : l'heure pleine suivante aujourd'hui, 9:00 un autre jour. */
export function heureParDefaut(jour: string | undefined, maintenant: Date): { hour: number; minute: number } {
  if (!jour || jour === format(maintenant, 'yyyy-MM-dd')) return { hour: (maintenant.getHours() + 1) % 24, minute: 0 };
  return { hour: 9, minute: 0 };
}

/** Les jours des puces : aujourd'hui, demain, lundi prochain. */
export function joursRapides(maintenant: Date): { aujourdhui: string; demain: string; lundiProchain: string } {
  return {
    aujourdhui: format(maintenant, 'yyyy-MM-dd'),
    demain: format(addDays(maintenant, 1), 'yyyy-MM-dd'),
    lundiProchain: format(addWeeks(startOfWeek(maintenant, { weekStartsOn: 1 }), 1), 'yyyy-MM-dd'),
  };
}

export type ChampPlusUnique = 'priority' | 'deadline' | 'duration' | 'subtasks' | 'location' | 'availability' | 'tags' | 'color';

/**
 * Les champs sous « Plus d'options » (maquette 063, section 3). La priorité passe sous
 * « Me prévenir » quand ça sonne ; l'échéance et les sous-tâches restent aux tâches ; le lieu est
 * visible pour un moment, replié sinon.
 */
export function champsPlusUnique(quand: ReponseQuand, mePrevenir: boolean, modification = false): ChampPlusUnique[] {
  const sorte = sorteDepuisQuand(quand, mePrevenir);
  const priorite: ChampPlusUnique[] = sonnera(quand, mePrevenir) ? [] : ['priority'];
  // Les sous-tâches d'une tâche enregistrée se cochent et se changent sur sa page
  if (sorte === 'task') return [...priorite, 'deadline', 'duration', ...(modification ? [] : (['subtasks'] as const)), 'location', 'tags', 'color'];
  if (sorte === 'reminder') return [...priorite, 'duration', 'location', 'tags', 'color'];
  return [...priorite, 'availability', 'tags', 'color'];
}
