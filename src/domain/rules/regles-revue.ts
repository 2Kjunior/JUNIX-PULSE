/**
 * La revue d'un jour ou d'une semaine : ce qui a été fait, ce qui a glissé, et les habitudes tenues.
 * Pur : l'écran charge les données et donne les jours que couvre la période.
 *
 * Une tâche compte le jour où elle a été faite, quel que soit le jour prévu (ou aucun, depuis
 * l'Inbox) ; le total est ce qui était prévu dans la période plus ce qui y a été fait. Un rappel a
 * glissé quand son heure est passée dans la période et qu'il n'est toujours pas fait.
 */

import { addDays, format, startOfDay, startOfWeek } from 'date-fns';

import type { StatutRappel, StatutTache } from '../enums';

export type PeriodeRevue = 'day' | 'week';

export interface TacheRevue {
  id: string;
  status: StatutTache;
  /** Le jour pour lequel elle était prévue, AAAA-MM-JJ ; aucun pour une tâche de l'Inbox. */
  scheduledDate?: string;
  completedAt?: string;
}

export interface RappelRevue {
  status: StatutRappel;
  scheduledAt: string;
  completedAt?: string;
}

export interface HabitudeRevue {
  id: string;
  title: string;
  /** Les dates (AAAA-MM-JJ) où l'habitude a été faite. */
  datesFaites: readonly string[];
}

export interface EntreeRevue {
  days: readonly Date[];
  /** Toutes les tâches, les faites comprises : la période choisit les siennes. */
  taches: readonly TacheRevue[];
  rappels: readonly RappelRevue[];
  habitudes: readonly HabitudeRevue[];
  /** Le moment de la revue : un rappel encore à venir n'a pas glissé. */
  maintenant?: Date;
}

export interface StatsRevue {
  tachesFaites: number;
  tachesTotal: number;
  /** La part des tâches faites, de 0 à 100 ; null sans aucune tâche. */
  tauxReussite: number | null;
  rappelsFaits: number;
  rappelsManques: number;
  habitudesCochees: number;
  meilleureHabitude: { title: string; nombre: number } | null;
  /** Le jour avec le plus de tâches faites, pour une semaine. */
  meilleurJour: { date: Date; faites: number } | null;
}

export type TonRevue = 'great' | 'good' | 'light' | 'empty';

/** Les jours de la période qui contient cette date : le jour même, ou du lundi au dimanche. */
export function joursRevue(periode: PeriodeRevue, date: Date): Date[] {
  if (periode === 'day') return [startOfDay(date)];
  const lundi = startOfWeek(date, { weekStartsOn: 1 });
  return Array.from({ length: 7 }, (_, index) => addDays(lundi, index));
}

function dansPeriode(iso: string | undefined, cles: ReadonlySet<string>): boolean {
  if (!iso) return false;
  const date = new Date(iso);
  return !Number.isNaN(date.getTime()) && cles.has(format(date, 'yyyy-MM-dd'));
}

/** Le jour où une tâche a été faite ; une vieille tâche faite sans date compte le jour prévu. */
function jourFait(tache: TacheRevue): string | null {
  if (tache.status !== 'COMPLETED') return null;
  if (tache.completedAt) {
    const instant = new Date(tache.completedAt);
    if (!Number.isNaN(instant.getTime())) return format(instant, 'yyyy-MM-dd');
  }
  return tache.scheduledDate ?? null;
}

export function statsRevue(entree: EntreeRevue): StatsRevue {
  const cles = new Set(entree.days.map(jour => format(jour, 'yyyy-MM-dd')));
  const maintenant = entree.maintenant ?? new Date();

  const faites = entree.taches.filter(tache => {
    const jour = jourFait(tache);
    return jour !== null && cles.has(jour);
  });
  const prevues = entree.taches.filter(tache => tache.scheduledDate !== undefined && cles.has(tache.scheduledDate));
  const faitesParJour = entree.days.map(jour => {
    const cle = format(jour, 'yyyy-MM-dd');
    return faites.filter(tache => jourFait(tache) === cle).length;
  });
  const tachesFaites = faites.length;
  const tachesTotal = new Set([...prevues, ...faites].map(tache => tache.id)).size;

  const rappelsFaits = entree.rappels.filter(
    rappel => rappel.status === 'COMPLETED' && dansPeriode(rappel.completedAt ?? rappel.scheduledAt, cles)
  ).length;
  // Son heure est passée dans la période et il n'est toujours pas fait : manqué, repoussé plus loin ou en attente
  const rappelsManques = entree.rappels.filter(
    rappel =>
      rappel.status !== 'COMPLETED' &&
      rappel.status !== 'DELETED' &&
      dansPeriode(rappel.scheduledAt, cles) &&
      new Date(rappel.scheduledAt).getTime() < maintenant.getTime()
  ).length;

  const comptesHabitudes = entree.habitudes
    .map(habitude => ({ title: habitude.title, nombre: habitude.datesFaites.filter(date => cles.has(date)).length }))
    .filter(habitude => habitude.nombre > 0)
    .sort((a, b) => b.nombre - a.nombre);

  let meilleurJour: StatsRevue['meilleurJour'] = null;
  if (entree.days.length > 1) {
    faitesParJour.forEach((faites, index) => {
      if (faites > 0 && (!meilleurJour || faites > meilleurJour.faites)) meilleurJour = { date: entree.days[index], faites };
    });
  }

  return {
    tachesFaites,
    tachesTotal,
    tauxReussite: tachesTotal > 0 ? Math.round((tachesFaites / tachesTotal) * 100) : null,
    rappelsFaits,
    rappelsManques,
    habitudesCochees: comptesHabitudes.reduce((somme, habitude) => somme + habitude.nombre, 0),
    meilleureHabitude: comptesHabitudes[0] ?? null,
    meilleurJour,
  };
}

/** Comment se lit la revue, pour la phrase de Pulse et son humeur. */
export function tonRevue(stats: StatsRevue): TonRevue {
  const activite = stats.tachesTotal + stats.rappelsFaits + stats.habitudesCochees;
  if (activite === 0) return 'empty';
  if (stats.tauxReussite === null) return 'good';
  if (stats.tauxReussite >= 80) return 'great';
  if (stats.tauxReussite >= 50) return 'good';
  return 'light';
}
