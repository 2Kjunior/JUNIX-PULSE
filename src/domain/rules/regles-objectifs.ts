/**
 * Règles métier pures pour les objectifs.
 * BR-012 : un objectif calcule sa progression à partir des tâches associées.
 */

import { Tache, Objectif } from '../entities';

/**
 * Calcule le pourcentage de progression d'un objectif (0–100).
 * Si aucune tâche n'est associée, retourne null (état "aucune tâche associée").
 * Ne jamais afficher 0% comme si l'objectif était en échec sans tâches.
 */
export function progressionObjectif(
  tachesLiees: Tache[]
): number | null {
  if (tachesLiees.length === 0) return null;

  const nombreFaites = tachesLiees.filter(
    t => t.status === 'COMPLETED'
  ).length;

  return Math.round((nombreFaites / tachesLiees.length) * 100);
}

/** Le nombre de fois qu'une habitude demande par semaine : 7 chaque jour, ou le nombre choisi (fiche 018). */
export function cibleHebdo(habitude: { frequency: string; targetDaysPerWeek?: number }): number {
  return habitude.frequency === 'DAILY' ? 7 : Math.max(1, habitude.targetDaysPerWeek ?? 1);
}

/** Le nombre de fois qu'une habitude a été faite cette semaine, lundi compris. */
export function faitesCetteSemaine(realisations: readonly { completedDate: string }[], maintenant: Date = new Date()): number {
  const lundi = new Date(maintenant.getFullYear(), maintenant.getMonth(), maintenant.getDate() - ((maintenant.getDay() + 6) % 7));
  const depuis = `${lundi.getFullYear()}-${String(lundi.getMonth() + 1).padStart(2, '0')}-${String(lundi.getDate()).padStart(2, '0')}`;
  const aujourdhui = `${maintenant.getFullYear()}-${String(maintenant.getMonth() + 1).padStart(2, '0')}-${String(maintenant.getDate()).padStart(2, '0')}`;
  return new Set(realisations.map(c => c.completedDate).filter(jour => jour >= depuis && jour <= aujourdhui)).size;
}

/**
 * La progression d'un objectif avec ses tâches et ses habitudes (fiche 018) : chaque tâche faite
 * compte 1, chaque habitude la part de sa semaine atteinte (au plus 1). Null quand rien n'est lié.
 */
export function progressionObjectifAvecHabitudes(tachesLiees: readonly Tache[], partsHabitudes: readonly number[]): number | null {
  const parties = tachesLiees.length + partsHabitudes.length;
  if (parties === 0) return null;
  const fait =
    tachesLiees.filter(tache => tache.status === 'COMPLETED').length +
    partsHabitudes.reduce((somme, part) => somme + Math.min(1, Math.max(0, part)), 0);
  return Math.round((fait / parties) * 100);
}

/** Si un objectif est échu : échéance dépassée, pas terminé. */
export function objectifEnRetard(objectif: Objectif, maintenant: Date = new Date()): boolean {
  if (!objectif.deadline || objectif.status === 'COMPLETED') return false;
  return new Date(objectif.deadline) < maintenant;
}

/**
 * Détermine les jours restants avant l'échéance.
 * Retourne null si pas de deadline.
 */
export function joursAvantEcheance(objectif: Objectif, maintenant: Date = new Date()): number | null {
  if (!objectif.deadline) return null;
  const deadline = new Date(objectif.deadline);
  const ecart = deadline.getTime() - maintenant.getTime();
  return Math.ceil(ecart / (1000 * 60 * 60 * 24));
}
