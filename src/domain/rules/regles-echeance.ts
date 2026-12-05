/**
 * L'échéance d'une tâche : le jour où elle doit être faite au plus tard, à part du jour où elle
 * est prévue (« je la fais mardi », « elle est à rendre vendredi »). Pure : les écrans donnent la
 * date et l'heure.
 *
 * Le badge ne vire jamais au rouge agressif : orange la veille, le jour même et une fois en
 * retard, pour qu'une échéance dépassée se lise « on rattrape », pas comme un échec.
 */

import { differenceInCalendarDays, startOfDay } from 'date-fns';

/** Pulse parle d'une échéance à partir de ce nombre de jours avant elle. */
export const JOURS_AVERTISSEMENT_ECHEANCE = 2;

export type TonEcheance = 'calm' | 'soon' | 'today' | 'late';

export interface InfoEcheance {
  /** Les jours jusqu'à l'échéance : 0 aujourd'hui, 1 demain, négatif une fois passée. */
  joursRestants: number;
  ton: TonEcheance;
}

function jourDe(aaaammjj: string): Date | null {
  const trouve = /^(\d{4})-(\d{2})-(\d{2})$/.exec(aaaammjj);
  if (!trouve) return null;
  const date = new Date(Number(trouve[1]), Number(trouve[2]) - 1, Number(trouve[3]));
  return Number.isNaN(date.getTime()) ? null : date;
}

export function infoEcheance(dueDate: string | undefined, maintenant: Date): InfoEcheance | null {
  const jourLimite = dueDate ? jourDe(dueDate) : null;
  if (!jourLimite) return null;
  const joursRestants = differenceInCalendarDays(jourLimite, startOfDay(maintenant));
  const ton: TonEcheance = joursRestants < 0 ? 'late' : joursRestants === 0 ? 'today' : joursRestants === 1 ? 'soon' : 'calm';
  return { joursRestants, ton };
}

/** Les tâches avec une échéance d'abord, la plus proche en tête ; les autres gardent leur ordre après. */
export function trierParEcheance<T extends { dueDate?: string }>(taches: readonly T[]): T[] {
  const datees = taches.filter(tache => tache.dueDate && jourDe(tache.dueDate));
  const sansDate = taches.filter(tache => !tache.dueDate || !jourDe(tache.dueDate));
  return [...datees.sort((a, b) => (a.dueDate as string).localeCompare(b.dueDate as string)), ...sansDate];
}

/** Si Pulse parle de cette échéance aujourd'hui : tâche ouverte, et échéance dans les jours d'avertissement. */
export function echeanceAAnnoncer(dueDate: string | undefined, faite: boolean, maintenant: Date): boolean {
  if (faite) return false;
  const info = infoEcheance(dueDate, maintenant);
  return !!info && info.joursRestants >= 1 && info.joursRestants <= JOURS_AVERTISSEMENT_ECHEANCE;
}
