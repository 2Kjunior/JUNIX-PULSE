/**
 * Le formulaire unique (étude 002, sections 8 et 9 ; fiches 063, 064 et 064 b) : on choisit
 * « À faire » ou « Moment » en haut, on répond à « Quand ? », et l'appli range la chose.
 *
 * | En haut  | Quand ?     | Enregistré comme                                        |
 * |----------|-------------|---------------------------------------------------------|
 * | À faire  | Sans date   | une tâche                                               |
 * | À faire  | Un jour     | une tâche de ce jour (elle ne sonne pas, fiche 064 b)   |
 * | À faire  | À une heure | un rappel (« Sans sonnerie » si Me prévenir est éteint) |
 * | Moment   | début, fin  | un moment (« Sans sonnerie » si Me prévenir est éteint) |
 *
 * La réponse « De … à … » (`range`) reste le nom interne du Moment. Dessous, les trois tables
 * restent. Pur : chaque cas est testé.
 */

import { addDays, addWeeks, format, startOfWeek } from 'date-fns';

import type { SorteElement } from '../entities';
import type { ReponseQuand } from './regles-dictee-formulaire';

export type { ReponseQuand } from './regles-dictee-formulaire';

/** Les réponses, dans l'ordre. */
export const REPONSES_QUAND: readonly ReponseQuand[] = ['none', 'day', 'time', 'range'];

/** Les puces de « Quand ? » pour un « À faire » (fiche 064 b) ; le Moment se choisit en haut. */
export const REPONSES_A_FAIRE: readonly ReponseQuand[] = ['none', 'day', 'time'];

/** Ce que devient la chose. */
// « Me prévenir » ne change plus la sorte (fiche 064 b) : il dit seulement si ça sonne
export function sorteDepuisQuand(quand: ReponseQuand, _mePrevenir: boolean): SorteElement {
  switch (quand) {
    case 'none':
      return 'task';
    case 'day':
      // Un jour ne sonne pas : pour sonner, « À une heure » (fiche 064 b, question A)
      return 'task';
    case 'time':
      return 'reminder';
    case 'range':
      return 'event';
  }
}

/** « Me prévenir » est proposé : avec une heure seulement (fiche 064 b). */
export function mePrevenirPropose(quand: ReponseQuand): boolean {
  return quand === 'time' || quand === 'range';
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
 * Comment le formulaire s'ouvre. Par défaut : « Un jour », aujourd'hui. Un créneau du Planning
 * (un jour et une heure) ouvre un Moment sur une heure ; un jour seul ouvre « Un jour » ce jour-là.
 * `alerte` (l'onglet « Rappels ») ouvre « À une heure » : c'est elle qui sonne (fiche 064 b).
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
  const reponse: ReponseQuand = quand ?? (jour && heure !== undefined ? 'range' : 'day');
  const finale = reponse === 'day' && alerte ? 'time' : reponse;
  return { quand: finale, mePrevenir: mePrevenirAuDepart(finale) };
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

/**
 * « Me prévenir » se montre avec une heure. Depuis la fiche 064 c, une tâche modifiée peut prendre
 * une heure : elle devient alors un rappel (« Changer en… »).
 */
export function mePrevenirVisible(quand: ReponseQuand, _sorteModifiee?: SorteElement): boolean {
  return mePrevenirPropose(quand);
}

/** La famille d'une chose modifiée : l'autre case de « À faire | Moment » est estompée. */
export function famillePermise(sorte?: SorteElement): 'todo' | 'moment' | null {
  if (!sorte) return null;
  return sorte === 'event' ? 'moment' : 'todo';
}

/**
 * La réponse après avoir touché « À faire | Moment » (fiche 064 b) : Moment, c'est « De … à … » ;
 * revenir à « À faire » retrouve la dernière réponse d'« À faire » (« Un jour » au départ).
 */
export function quandApresBascule(famille: 'todo' | 'moment', derniereAFaire: ReponseQuand): ReponseQuand {
  if (famille === 'moment') return 'range';
  return REPONSES_A_FAIRE.includes(derniereAFaire) ? derniereAFaire : 'day';
}

// ─── Refaire (fiche 064 b, question D) ────────────────────────────────────────────────────

/**
 * Le jour d'une chose refaite : le même s'il est encore à venir, aujourd'hui s'il est passé.
 * L'heure et la durée restent ; on choisit ensuite la nouvelle date.
 */
export function jourDeLaCopie(jourOriginal: string | null | undefined, aujourdhui: string): string {
  if (!jourOriginal || jourOriginal < aujourdhui) return aujourdhui;
  return jourOriginal;
}

/** L'heure proposée au départ : l'heure pleine suivante aujourd'hui, 9:00 un autre jour. */
export function heureParDefaut(jour: string | undefined, maintenant: Date): { hour: number; minute: number } {
  if (!jour || jour === format(maintenant, 'yyyy-MM-dd')) return { hour: (maintenant.getHours() + 1) % 24, minute: 0 };
  return { hour: 9, minute: 0 };
}

/**
 * Le jour proposé au départ : aujourd'hui, sauf pour une chose à une heure ou un moment ouvert
 * après 23 h, dont l'heure suivante est minuit : c'est alors demain (fiche 068 a).
 */
export function jourPropose(quand: ReponseQuand, maintenant: Date): string {
  const aUneHeure = quand === 'time' || quand === 'range';
  return format(aUneHeure && maintenant.getHours() === 23 ? addDays(maintenant, 1) : maintenant, 'yyyy-MM-dd');
}

/** Les jours des puces : aujourd'hui, demain, lundi prochain. */
export function joursRapides(maintenant: Date): { aujourdhui: string; demain: string; lundiProchain: string } {
  return {
    aujourdhui: format(maintenant, 'yyyy-MM-dd'),
    demain: format(addDays(maintenant, 1), 'yyyy-MM-dd'),
    lundiProchain: format(addWeeks(startOfWeek(maintenant, { weekStartsOn: 1 }), 1), 'yyyy-MM-dd'),
  };
}

export type ChampPlusUnique =
  | 'priority'
  | 'action'
  | 'repeat'
  | 'confirm'
  | 'deadline'
  | 'duration'
  | 'location'
  | 'availability'
  | 'tags'
  | 'color';

/**
 * Les champs sous « Plus d'options » (maquettes 063 et 064 b). La priorité y est toujours (elle
 * dit comment ça sonne) ; un rappel qui sonne y ajoute ce que tu feras, répéter et à confirmer ;
 * l'échéance et les sous-tâches restent aux tâches ; le lieu est visible pour un moment.
 */
export function champsPlusUnique(quand: ReponseQuand, mePrevenir: boolean): ChampPlusUnique[] {
  const sorte = sorteDepuisQuand(quand, mePrevenir);
  // Les sous-tâches d'une tâche enregistrée se cochent et se changent sur sa page
  if (sorte === 'task') return ['priority', 'deadline', 'duration', 'location', 'tags', 'color'];
  if (sorte === 'reminder') {
    const sonnerie: ChampPlusUnique[] = sonnera(quand, mePrevenir) ? ['action', 'repeat', 'confirm'] : [];
    return ['priority', ...sonnerie, 'duration', 'location', 'tags', 'color'];
  }
  return ['priority', 'availability', 'tags', 'color'];
}
