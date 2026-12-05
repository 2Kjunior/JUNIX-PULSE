/**
 * Les règles pures pour modifier un élément avec le formulaire qui l'a créé (fiche 022) : ce que
 * le formulaire montre de ce qui est rangé, et ce que l'enregistrement change. Rien ici ne lit la
 * base ni l'écran.
 */

import { format } from 'date-fns';

import type { RegleRecurrence, StatutTache } from '../entities';

/** Les répétitions que propose le formulaire : chaque jour, chaque semaine, chaque mois. */
export type RecurrenceSimple = 'DAILY' | 'WEEKLY' | 'MONTHLY';

/**
 * Une tâche qui reçoit un jour quitte la boîte de réception, une tâche dont on retire le jour y
 * revient ; tout autre statut (en cours, faite, reportée) reste ce qu'il était.
 */
export function statutTacheApresModif(status: StatutTache, scheduledDate: string | undefined): StatutTache {
  if (status === 'INBOX' && scheduledDate) return 'SCHEDULED';
  if (status === 'SCHEDULED' && !scheduledDate) return 'INBOX';
  return status;
}

/**
 * La répétition d'une règle rangée telle que le formulaire peut la montrer, ou null quand il ne
 * peut pas (tous les 3 jours, plusieurs jours de la semaine, « le dernier vendredi »…). Une telle
 * règle est gardée telle quelle, sauf si la personne change la répétition.
 */
export function recurrenceSimpleDe(
  regle: Pick<RegleRecurrence, 'type' | 'interval' | 'daysOfWeek' | 'weekPosition'> | null | undefined
): RecurrenceSimple | null {
  if (!regle || regle.interval !== 1 || regle.weekPosition) return null;
  if (regle.type === 'WEEKLY' && (regle.daysOfWeek?.length ?? 0) > 1) return null;
  return regle.type === 'DAILY' || regle.type === 'WEEKLY' || regle.type === 'MONTHLY' ? regle.type : null;
}

/**
 * Vrai quand un rappel ne peut pas être enregistré à cette heure : l'heure est passée et la
 * personne l'y a déplacé. Un rappel déjà en retard garde son heure quand seuls son titre ou ses
 * notes changent.
 */
export function heureAlerteRefusee(original: Date | null, nouvelle: Date, maintenant: Date): boolean {
  if (nouvelle.getTime() > maintenant.getTime()) return false;
  return original === null || original.getTime() !== nouvelle.getTime();
}

/** Le jour (AAAA-MM-JJ) et l'heure d'une alerte rangée, comme le formulaire les garde. */
export function separerMomentAlerte(instant: Date): { jour: string; heure: { hour: number; minute: number } } {
  return { jour: format(instant, 'yyyy-MM-dd'), heure: { hour: instant.getHours(), minute: instant.getMinutes() } };
}
