/**
 * Règles métier pures pour les tâches et sous-tâches.
 * BR-005 : Une tâche sans date planifiée est une tâche Inbox.
 * Fonctions déterministes et testables indépendamment de l'UI et de SQLite.
 */

import { format } from 'date-fns';
import { Tache, SousTache, StatutTache } from '../entities';

/**
 * Détermine le statut cible lors de la réouverture d'une tâche terminée.
 * Si une date d'échéance est présente, la tâche redevient 'SCHEDULED'.
 * Sinon, elle retourne dans l'Inbox ('INBOX').
 */
export function statutReouvertureTache(scheduledDate?: string | null): StatutTache {
  if (scheduledDate && scheduledDate.trim().length > 0) {
    return 'SCHEDULED';
  }
  return 'INBOX';
}

/**
 * Détermine si une tâche est en retard par rapport à une date de référence (par défaut aujourd'hui).
 * Une tâche Inbox (sans date) n'est jamais en retard.
 * Une tâche terminée n'est jamais en retard.
 */
export function tacheEnRetard(
  tache: Pick<Tache, 'status' | 'scheduledDate'>,
  maintenant: Date = new Date()
): boolean {
  if (tache.status === 'COMPLETED') return false;
  if (!tache.scheduledDate || tache.scheduledDate.trim().length === 0) return false;

  const aujourdhuiTexte = format(maintenant, 'yyyy-MM-dd');
  return tache.scheduledDate < aujourdhuiTexte;
}

/**
 * Vérifie si une tâche est planifiée pour un jour donné (comparaison YYYY-MM-DD).
 */
export function tachePrevueLe(
  tache: Pick<Tache, 'scheduledDate'>,
  dateCible: string | Date
): boolean {
  if (!tache.scheduledDate) return false;
  const cibleTexte = typeof dateCible === 'string'
    ? dateCible.slice(0, 10)
    : format(dateCible, 'yyyy-MM-dd');

  return tache.scheduledDate === cibleTexte;
}

/**
 * Vérifie si toutes les sous-tâches sont complétées.
 * Si la liste est vide, retourne true.
 */
export function sousTachesToutesFaites(sousTaches: SousTache[]): boolean {
  if (sousTaches.length === 0) return true;
  return sousTaches.every(s => s.isCompleted);
}

export interface ProgressionTache {
  faites: number;
  total: number;
  pourcentage: number;
}

/**
 * Calcule la progression d'une tâche et de ses sous-tâches.
 * Règle métier :
 * - S'il y a des sous-tâches, le pourcentage correspond au ratio de sous-tâches complétées.
 * - S'il n'y a aucune sous-tâche (total = 0) :
 *   - Si la tâche est COMPLETED -> 100%
 *   - Sinon -> 0%
 */
export function progressionTache(
  tache: Pick<Tache, 'status'>,
  sousTaches: SousTache[] = []
): ProgressionTache {
  const total = sousTaches.length;
  const faites = sousTaches.filter(s => s.isCompleted).length;

  if (total === 0) {
    return {
      faites: 0,
      total: 0,
      pourcentage: tache.status === 'COMPLETED' ? 100 : 0,
    };
  }

  const pourcentage = Math.round((faites / total) * 100);
  return {
    faites,
    total,
    pourcentage,
  };
}
