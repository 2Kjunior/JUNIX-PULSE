/**
 * « Maintenant » : la prochaine chose à faire, puis les suivantes, une à la fois. Pour ceux qui ont
 * du mal à commencer, et pour un coup d'œil à l'accueil. Règles pures : l'ordre de la file, ce que
 * fait « Plus tard », et ce que « Alléger » déplace à demain un jour chargé.
 *
 * L'ordre :
 * 1. les rappels déjà dus, ou dus dans la demi-heure, les plus anciens d'abord ;
 * 2. les tâches ouvertes du jour : échéance passée ou aujourd'hui d'abord, puis par priorité, puis
 *    par échéance.
 * Les rappels plus tard dans la journée restent dans le fil, pas ici : « Plus tard » pousse un
 * rappel hors de cette fenêtre, il ne revient donc jamais aussitôt. Les évènements n'y sont pas non
 * plus : ils ont lieu, ils ne sont pas « faits ».
 */

import { infoEcheance } from './regles-echeance';
import { WORRIED_ITEM_THRESHOLD } from './mascot-mood-rules';

/** Un rappel dans ce nombre de minutes est déjà « maintenant ». */
export const MAINTENANT_FENETRE_RAPPELS_MINUTES = 30;
/** « Plus tard » sur un rappel : il revient dans une heure, hors de la fenêtre. Une tâche passe à demain. */
export const MAINTENANT_PLUS_TARD_MINUTES = 60;

type Priorite = 'URGENT' | 'HIGH' | 'NORMAL' | 'LOW';

export interface RappelMaintenant {
  id: string;
  title: string;
  scheduledAt: string;
  status: string;
  priority: Priorite;
}

export interface TacheMaintenant {
  id: string;
  title: string;
  status: string;
  priority: Priorite;
  dueDate?: string;
}

export type ElementMaintenant =
  | { sorte: 'reminder'; id: string; title: string; instant: Date; enRetard: boolean; priority: Priorite }
  | { sorte: 'task'; id: string; title: string; priority: Priorite; dueDate?: string };

const RANG_PRIORITE: Record<Priorite, number> = { URGENT: 0, HIGH: 1, NORMAL: 2, LOW: 3 };
const TERMINES = ['COMPLETED', 'DELETED'];

function memeJour(a: Date, b: Date): boolean {
  return a.toDateString() === b.toDateString();
}

/** Si une tâche doit être faite aujourd'hui : son échéance est aujourd'hui ou déjà passée. */
function estPressante(tache: TacheMaintenant, maintenant: Date): boolean {
  const ton = infoEcheance(tache.dueDate, maintenant)?.ton;
  return ton === 'today' || ton === 'late';
}

export function fileMaintenant(rappels: readonly RappelMaintenant[], taches: readonly TacheMaintenant[], maintenant: Date): ElementMaintenant[] {
  const finFenetre = maintenant.getTime() + MAINTENANT_FENETRE_RAPPELS_MINUTES * 60_000;
  const ouverts = rappels
    .filter(rappel => !TERMINES.includes(rappel.status))
    .map(rappel => ({ rappel, instant: new Date(rappel.scheduledAt) }))
    .filter(({ instant }) => !Number.isNaN(instant.getTime()))
    .sort((a, b) => a.instant.getTime() - b.instant.getTime());

  const versElement = ({ rappel, instant }: { rappel: RappelMaintenant; instant: Date }): ElementMaintenant => ({
    sorte: 'reminder',
    id: rappel.id,
    title: rappel.title,
    instant,
    enRetard: instant.getTime() < maintenant.getTime(),
    priority: rappel.priority,
  });

  const dusMaintenant = ouverts.filter(({ instant }) => instant.getTime() <= finFenetre).map(versElement);

  const tachesOuvertes: ElementMaintenant[] = taches
    .filter(tache => tache.status !== 'COMPLETED')
    .sort((a, b) => {
      const pressante = Number(estPressante(b, maintenant)) - Number(estPressante(a, maintenant));
      if (pressante !== 0) return pressante;
      const priority = RANG_PRIORITE[a.priority] - RANG_PRIORITE[b.priority];
      if (priority !== 0) return priority;
      if (a.dueDate !== b.dueDate) {
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return a.dueDate.localeCompare(b.dueDate);
      }
      return 0;
    })
    .map(tache => ({ sorte: 'task', id: tache.id, title: tache.title, priority: tache.priority, dueDate: tache.dueDate }));

  return [...dusMaintenant, ...tachesOuvertes];
}

/** Une journée chargée, la même qui inquiète Pulse : ce nombre de choses ouvertes aujourd'hui, ou plus. */
export function journeeChargee(rappels: readonly RappelMaintenant[], taches: readonly TacheMaintenant[], maintenant: Date): boolean {
  const tachesOuvertes = taches.filter(tache => tache.status !== 'COMPLETED').length;
  const rappelsOuverts = rappels.filter(
    rappel => !TERMINES.includes(rappel.status) && memeJour(new Date(rappel.scheduledAt), maintenant)
  ).length;
  return tachesOuvertes + rappelsOuverts >= WORRIED_ITEM_THRESHOLD;
}

/**
 * Ce que « Alléger » déplace à demain : les tâches ouvertes qui peuvent attendre. Jamais une urgente
 * ni une importante, jamais une dont l'échéance est aujourd'hui ou passée ; les rappels ne bougent jamais.
 */
export function tachesAAlleger<T extends TacheMaintenant>(taches: readonly T[], maintenant: Date): T[] {
  return taches.filter(
    tache =>
      tache.status !== 'COMPLETED' &&
      (tache.priority === 'NORMAL' || tache.priority === 'LOW') &&
      !estPressante(tache, maintenant)
  );
}
