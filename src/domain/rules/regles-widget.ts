/**
 * Ce que montre le widget de l'écran d'accueil du téléphone : le prochain rappel à venir,
 * l'avancement des tâches du jour, et l'humeur de Pulse. Pure : la tâche du widget et les tests
 * donnent les données et l'heure. 'Today' est le nom du widget connu d'Android : il reste.
 */

import { format } from 'date-fns';

import type { StatutRappel, StatutTache } from '../enums';
import { isNightHour, type MascotMood, WORRIED_ITEM_THRESHOLD } from './mascot-mood-rules';

export const NOM_WIDGET_AUJOURDHUI = 'Today';

export interface RappelWidget {
  title: string;
  scheduledAt: string;
  status: StatutRappel;
}

export interface TacheWidget {
  status: StatutTache;
}

export interface DonneesWidget {
  prochainRappel: { title: string; heure: string; aujourdhui: boolean; instant: Date } | null;
  tachesRestantes: number;
  tachesFaites: number;
  tachesTotal: number;
  /** Les rappels du jour pas encore faits, passés ou à venir. */
  rappelsRestantsAujourdhui: number;
}

const RAPPELS_FINIS: readonly StatutRappel[] = ['COMPLETED', 'DELETED'];

export function donneesWidget(
  rappels: readonly RappelWidget[],
  tachesDuJour: readonly TacheWidget[],
  maintenant: Date
): DonneesWidget {
  const ouverts = rappels
    .filter(rappel => !RAPPELS_FINIS.includes(rappel.status))
    .map(rappel => ({ reminder: rappel, instant: new Date(rappel.scheduledAt) }))
    .filter(({ instant }) => !Number.isNaN(instant.getTime()));
  const prochain = ouverts
    .filter(({ instant }) => instant.getTime() >= maintenant.getTime())
    .sort((a, b) => a.instant.getTime() - b.instant.getTime())[0];
  const tachesFaites = tachesDuJour.filter(tache => tache.status === 'COMPLETED').length;

  return {
    prochainRappel: prochain
      ? {
          title: prochain.reminder.title,
          heure: format(prochain.instant, 'HH:mm'),
          aujourdhui: prochain.instant.toDateString() === maintenant.toDateString(),
          instant: prochain.instant,
        }
      : null,
    tachesRestantes: tachesDuJour.length - tachesFaites,
    tachesFaites,
    tachesTotal: tachesDuJour.length,
    rappelsRestantsAujourdhui: ouverts.filter(({ instant }) => instant.toDateString() === maintenant.toDateString()).length,
  };
}

/** Pulse dans le widget : endormi la nuit, content une fois la journée faite, soucieux quand elle déborde. */
export function humeurWidget(donnees: DonneesWidget, heure: number): MascotMood {
  if (isNightHour(heure)) return 'sleepy';
  if (donnees.tachesTotal > 0 && donnees.tachesRestantes === 0) return 'happy';
  if (donnees.tachesRestantes + donnees.rappelsRestantsAujourdhui >= WORRIED_ITEM_THRESHOLD) return 'worried';
  return 'calm';
}

/** La part des tâches du jour faites, de 0 à 1. */
export function avancementWidget(donnees: DonneesWidget): number {
  return donnees.tachesTotal === 0 ? 0 : donnees.tachesFaites / donnees.tachesTotal;
}
