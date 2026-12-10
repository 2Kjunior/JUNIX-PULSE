/**
 * Règles métier pures pour les habitudes.
 * BR-011 : une habitude en pause ne doit pas être traitée comme un échec.
 * Le streak est calculé en excluant les jours couverts par une pause active.
 */

import {
  parseISO,
  differenceInDays,
  eachDayOfInterval,
  format,
  startOfDay,
  subDays,
  isWithinInterval,
  isBefore,
  isSameDay,
  addDays,
  addWeeks,
  startOfWeek,
  subWeeks,
} from 'date-fns';
import { Habitude, HabitudeFaite, PauseHabitude } from '../entities';

/**
 * Une habitude « n fois par semaine » garde sa série tant que chaque semaine atteint sa cible : un
 * jour de repos fait partie du plan. La série compte quand même les fois où elle a été faite.
 */
export type RythmeHabitude = Pick<Habitude, 'frequency' | 'targetDaysPerWeek' | 'createdAt'>;

const OPTIONS_SEMAINE = { weekStartsOn: 1 } as const;

/** Les jours de la semaine de cette date, du lundi au dimanche. */
function joursSemaine(debutSemaine: Date): Date[] {
  return Array.from({ length: 7 }, (_, index) => addDays(debutSemaine, index));
}

/**
 * Le bilan d'une semaine : les fois où l'habitude a été faite, et si elle a atteint sa cible. Une
 * semaine avec une pause n'échoue jamais ; la semaine de la création ne demande que les jours qui restaient.
 */
function bilanSemaine(
  debutSemaine: Date,
  datesFaites: ReadonlySet<string>,
  pauses: PauseHabitude[],
  rythme: RythmeHabitude
): { faites: number; atteinte: boolean } {
  const creeeLe = startOfDay(parseISO(rythme.createdAt));
  const days = joursSemaine(debutSemaine).filter(jour => !isBefore(jour, creeeLe));
  const faites = days.filter(jour => datesFaites.has(format(jour, 'yyyy-MM-dd'))).length;
  if (days.some(jour => jourEnPause(jour, pauses))) return { faites, atteinte: true };
  const cible = Math.min(Math.max(1, rythme.targetDaysPerWeek ?? 1), days.length);
  return { faites, atteinte: faites >= cible };
}

function serieHebdoActuelle(realisations: HabitudeFaite[], pauses: PauseHabitude[], maintenant: Date, rythme: RythmeHabitude): number {
  const datesFaites = new Set(realisations.map(c => c.completedDate));
  const semaineCreation = startOfWeek(parseISO(rythme.createdAt), OPTIONS_SEMAINE);
  const cetteSemaine = startOfWeek(maintenant, OPTIONS_SEMAINE);
  // La semaine en cours compte ce qui est fait, et n'est jamais un échec avant sa fin
  let serie = bilanSemaine(cetteSemaine, datesFaites, pauses, rythme).faites;
  for (let semaine = subWeeks(cetteSemaine, 1); !isBefore(semaine, semaineCreation); semaine = subWeeks(semaine, 1)) {
    const resultat = bilanSemaine(semaine, datesFaites, pauses, rythme);
    if (!resultat.atteinte) break;
    serie += resultat.faites;
    if (differenceInDays(cetteSemaine, semaine) > 730) break;
  }
  return serie;
}

function meilleureSerieHebdo(realisations: HabitudeFaite[], pauses: PauseHabitude[], rythme: RythmeHabitude, maintenant: Date): number {
  const datesFaites = new Set(realisations.map(c => c.completedDate));
  const cetteSemaine = startOfWeek(maintenant, OPTIONS_SEMAINE);
  let meilleure = 0;
  let actuelle = 0;
  for (let semaine = startOfWeek(parseISO(rythme.createdAt), OPTIONS_SEMAINE); !isBefore(cetteSemaine, semaine); semaine = addWeeks(semaine, 1)) {
    const resultat = bilanSemaine(semaine, datesFaites, pauses, rythme);
    if (resultat.atteinte || semaine.getTime() === cetteSemaine.getTime()) {
      actuelle += resultat.faites;
      meilleure = Math.max(meilleure, actuelle);
    } else {
      actuelle = 0;
    }
  }
  return meilleure;
}

/**
 * Détermine si un jour donné est couvert par une période de pause.
 */
export function jourEnPause(date: Date, pauses: PauseHabitude[]): boolean {
  return pauses.some(pause => {
    const debut = parseISO(pause.startDate);
    const fin = pause.endDate ? parseISO(pause.endDate) : new Date();
    return isWithinInterval(startOfDay(date), {
      start: startOfDay(debut),
      end: startOfDay(fin),
    });
  });
}

/**
 * Calcule le streak courant d'une habitude quotidienne.
 * Un jour sans complétion ET sans pause rompt le streak.
 * Les jours en pause sont ignorés (ni comptés, ni rompants).
 */
export function serieActuelle(
  realisations: HabitudeFaite[],
  pauses: PauseHabitude[],
  maintenant: Date = new Date(),
  rythme?: RythmeHabitude
): number {
  if (rythme?.frequency === 'WEEKLY') return serieHebdoActuelle(realisations, pauses, maintenant, rythme);
  const datesFaites = new Set(realisations.map(c => c.completedDate));
  let serie = 0;
  let jour = startOfDay(maintenant);

  // Remonter dans le temps jusqu'à trouver un jour non validé et non en pause
  while (true) {
    const jourTexte = format(jour, 'yyyy-MM-dd');
    const enPause = jourEnPause(jour, pauses);
    const faite = datesFaites.has(jourTexte);

    if (enPause) {
      // Jour en pause : ignorer, continuer à remonter
      jour = subDays(jour, 1);
      continue;
    }

    if (faite) {
      serie++;
      jour = subDays(jour, 1);
    } else if (isSameDay(jour, startOfDay(maintenant))) {
      // Aujourd'hui non validé mais pas encore fini : ne rompt pas le streak
      jour = subDays(jour, 1);
    } else {
      // Jour passé non validé et non en pause : streak rompu
      break;
    }

    // Limite de sécurité : ne pas remonter plus d'un an
    if (differenceInDays(startOfDay(maintenant), jour) > 365) break;
  }

  return serie;
}

/**
 * Calcule le meilleur streak jamais atteint.
 */
export function meilleureSerie(
  realisations: HabitudeFaite[],
  pauses: PauseHabitude[],
  createdAt: string,
  rythme?: RythmeHabitude
): number {
  if (realisations.length === 0) return 0;
  if (rythme?.frequency === 'WEEKLY') return meilleureSerieHebdo(realisations, pauses, rythme, new Date());

  const datesFaites = new Set(realisations.map(c => c.completedDate));
  const debut = parseISO(createdAt);
  const fin = new Date();

  const tousLesJours = eachDayOfInterval({ start: debut, end: fin });

  let meilleure = 0;
  let actuelle = 0;

  for (const jour of tousLesJours) {
    const jourTexte = format(jour, 'yyyy-MM-dd');
    const enPause = jourEnPause(jour, pauses);

    if (enPause) continue;  // Jours de pause ignorés

    if (datesFaites.has(jourTexte)) {
      actuelle++;
      if (actuelle > meilleure) meilleure = actuelle;
    } else if (isBefore(startOfDay(jour), startOfDay(new Date()))) {
      // Jour passé sans complétion et sans pause : reset
      actuelle = 0;
    }
  }

  return meilleure;
}

/**
 * Détermine si l'habitude a été validée aujourd'hui.
 */
export function faiteAujourdhui(realisations: HabitudeFaite[], maintenant: Date = new Date()): boolean {
  const aujourdhuiTexte = format(startOfDay(maintenant), 'yyyy-MM-dd');
  return realisations.some(c => c.completedDate === aujourdhuiTexte);
}
