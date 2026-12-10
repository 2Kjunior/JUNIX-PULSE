/**
 * Règles métier pures pour les rappels.
 * Ces fonctions sont déterministes et testables indépendamment de la couche UI.
 */

import {
  addDays,
  addWeeks,
  addMonths,
  setDay,
  getDay,
  lastDayOfMonth,
  setDate,
  parseISO,
  isBefore,
  isAfter,
} from 'date-fns';
import { StatutRappel, PositionSemaine } from '../enums';
import { RegleRecurrence } from '../entities';

/**
 * Détermine si un rappel est dans un état terminal (pas de nouvelle occurrence possible).
 */
export function rappelTermine(status: StatutRappel): boolean {
  return status === 'COMPLETED' || status === 'DELETED';
}

/**
 * Détermine si un rappel planifié dans le passé sans action est "manqué".
 * BR-002 : un rappel manqué est distinct d'un rappel terminé.
 */
export function rappelManque(scheduledAt: string, maintenant: Date = new Date()): boolean {
  const prevu = parseISO(scheduledAt);
  // Marge de 2 minutes : la notification peut arriver légèrement après l'heure exacte
  const seuil = addDays(prevu, 0);
  seuil.setMinutes(seuil.getMinutes() + 2);
  return isBefore(seuil, maintenant);
}

/**
 * Calcule la prochaine date d'occurrence d'un rappel récurrent
 * à partir d'une occurrence donnée.
 * BR-004 : une récurrence est une règle, pas une simple copie visuelle.
 *
 * La date retournée conserve l'heure locale de la règle originale.
 */
function prochaineEtape(courante: Date, regle: RegleRecurrence): Date | null {
  const interval = Math.max(1, regle.interval || 1);

  switch (regle.type) {
    case 'DAILY':
      return addDays(courante, interval);

    case 'WEEKLY': {
      if (!regle.daysOfWeek || regle.daysOfWeek.length === 0) {
        // Fallback : même jour chaque semaine
        return addWeeks(courante, interval);
      }
      // Trouver le prochain jour de la semaine dans la liste
      const joursTries = [...regle.daysOfWeek].sort((a, b) => a - b);
      const jourCourant = getDay(courante);
      const jourSuivantSemaine = joursTries.find((d) => d > jourCourant);

      if (jourSuivantSemaine !== undefined) {
        // Même semaine, jour suivant
        return setDay(courante, jourSuivantSemaine);
      } else {
        // Semaine suivante, premier jour de la liste
        return setDay(addWeeks(courante, interval), joursTries[0]);
      }
    }

    case 'MONTHLY': {
      if (regle.weekPosition && regle.daysOfWeek && regle.daysOfWeek.length > 0) {
        // ex: "dernier vendredi du mois"
        return niemeJourSemaineDuMois(
          addMonths(courante, interval),
          regle.daysOfWeek[0],
          regle.weekPosition
        );
      } else if (regle.dayOfMonth) {
        const base = addMonths(courante, interval);
        const dernierJour = lastDayOfMonth(base).getDate();
        return setDate(base, Math.min(regle.dayOfMonth, dernierJour));
      } else {
        // DEF-15 : fixer le jour du mois de current pour éviter la dérive lors des transitions de mois
        const base = addMonths(courante, interval);
        const jourOriginal = courante.getDate();
        const dernierJour = lastDayOfMonth(base).getDate();
        return setDate(base, Math.min(jourOriginal, dernierJour));
      }
    }

    case 'CUSTOM_INTERVAL':
      return addDays(courante, interval);

    default:
      return null;
  }
}

/**
 * Calcule la prochaine date d'occurrence d'un rappel récurrent
 * à partir d'une occurrence donnée.
 * BR-004 : une récurrence est une règle, pas une simple copie visuelle.
 *
 * La date retournée conserve l'heure locale de la règle originale.
 * Si maintenantReference est fourni (DEF-04), avance jusqu'à la première occurrence strictement future.
 */
export function prochaineOccurrence(
  prevuActuel: string,
  regle: RegleRecurrence,
  maintenantReference?: Date
): string | null {
  const courante = parseISO(prevuActuel);

  // Si la règle a une date de fin dépassée, pas de prochaine occurrence
  if (regle.endDate && isAfter(courante, parseISO(regle.endDate))) {
    return null;
  }

  let prochaine = prochaineEtape(courante, regle);
  if (!prochaine) return null;

  // Si maintenantReference est fourni, avancer jusqu'à la première occurrence strictement future (DEF-04)
  if (maintenantReference && !isAfter(prochaine, maintenantReference)) {
    let iterations = 0;
    const iterationsMax = 500;
    while (prochaine && !isAfter(prochaine, maintenantReference) && iterations < iterationsMax) {
      iterations++;
      prochaine = prochaineEtape(prochaine, regle);
    }
  }

  if (!prochaine) return null;

  // Vérifier que la prochaine occurrence est avant la date de fin de la règle
  if (regle.endDate && isAfter(prochaine, parseISO(regle.endDate))) {
    return null;
  }

  return prochaine.toISOString();
}

/**
 * Retourne le Nième jour de la semaine d'un mois donné.
 * ex: 3ème lundi de mars, dernier vendredi d'avril.
 */
function niemeJourSemaineDuMois(
  dateMois: Date,
  dayOfWeek: number,
  position: PositionSemaine
): Date {
  const annee = dateMois.getFullYear();
  const mois = dateMois.getMonth();

  if (position === 'LAST') {
    // Partir de la fin du mois
    let jour = lastDayOfMonth(dateMois);
    while (getDay(jour) !== dayOfWeek) {
      jour = addDays(jour, -1);
    }
    return jour;
  }

  const rangs: Record<string, number> = {
    FIRST: 1, SECOND: 2, THIRD: 3, FOURTH: 4,
  };
  const cible = rangs[position] ?? 1;
  let compte = 0;
  let jour = new Date(annee, mois, 1);

  while (jour.getMonth() === mois) {
    if (getDay(jour) === dayOfWeek) {
      compte++;
      if (compte === cible) return jour;
    }
    jour = addDays(jour, 1);
  }

  // Fallback si le mois n'a pas assez de semaines : dernier trouvé
  jour = addDays(jour, -1);
  while (getDay(jour) !== dayOfWeek) {
    jour = addDays(jour, -1);
  }
  return jour;
}

/**
 * Retourne la durée de snooze en minutes selon les options standard Junix Pulse.
 */
export const REPORTS_MINUTES = [15, 30, 60] as const;
export type OptionReport = (typeof REPORTS_MINUTES)[number];

/**
 * Calcule la nouvelle date d'échéance après un snooze.
 * BR-003 : un snooze crée une nouvelle échéance pour l'occurrence concernée.
 */
export function reportJusqua(minutes: number, maintenant: Date = new Date()): string {
  return new Date(maintenant.getTime() + minutes * 60 * 1000).toISOString();
}

/**
 * Calcule "demain à la même heure" à partir de l'heure d'origine du rappel.
 * BR-003b : "lendemain même heure" conserve l'heure locale exacte de scheduledAt,
 * mais projette toujours sur le premier lendemain strictement futur par rapport à now (Option A, DEF-04).
 *
 * Ex 1 : rappel à 09h00 aujourd'hui, snooze à 14h00 → demain à 09h00.
 * Ex 2 : rappel à 09h00 il y a 3 jours, snooze à 14h00 → demain à 09h00 (pas dans le passé !).
 * Ex 3 : rappel à 08h00 aujourd'hui, snooze à 07h30 → demain à 08h00.
 * Ex 4 : rappel futur dans 4 jours à 09h00 → lendemain de l'échéance à 09h00.
 */
export function reportDemainMemeHeure(
  scheduledAt: string,
  maintenant: Date = new Date()
): string {
  const original = parseISO(scheduledAt);
  const base = isAfter(original, maintenant) ? original : maintenant;
  const demain = addDays(base, 1);

  demain.setHours(
    original.getHours(),
    original.getMinutes(),
    original.getSeconds(),
    original.getMilliseconds()
  );

  return demain.toISOString();
}

/**
 * Durée maximale pour l'undo de suppression (en millisecondes).
 * BR : suppression logique avec annulation possible pendant ~30 secondes.
 */
export const DELAI_ANNULER_SUPPRESSION_MS = 30_000;
