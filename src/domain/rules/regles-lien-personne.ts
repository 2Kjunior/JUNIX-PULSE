/**
 * Une personne au centre : ce qui est prévu avec elle, et quelles actions comptent comme un échange.
 * Pur : les cas d'usage et les écrans donnent les données et l'heure.
 *
 * Ce qui compte comme un échange, pour que le « contact oublié » reste juste sans rien saisir :
 * - un rappel fait avec une personne, quand son action est d'appeler, d'écrire, d'envoyer un mail ou de la voir ;
 * - un évènement avec des personnes, une fois fini (elles se sont vues).
 * Une tâche faite pour quelqu'un (« acheter le cadeau de Paul ») n'est pas un échange, ni un rappel
 * sans action (« anniversaire de Paul »).
 */

import type { SorteAction, SorteEvenement, SorteInteraction, StatutRappel, StatutTache } from '../enums';

/** Jusqu'où un évènement fini compte encore comme une rencontre, pour une appli pas ouverte depuis un moment. */
export const RENCONTRE_RECUL_JOURS = 14;
/** Combien d'éléments prévus la page d'une personne montre avant « Tout voir ». */
export const APERCU_AGENDA_PERSONNE = 3;
/** Les délais de relance proposés sur la page d'une personne, en jours. */
export const JOURS_RELANCE = [1, 3, 7] as const;
export const HEURE_RELANCE = 10;

export function sorteInteractionPourAction(action: SorteAction | undefined): SorteInteraction | null {
  switch (action) {
    case 'CALL':
      return 'CALL';
    case 'MESSAGE':
      return 'SMS';
    case 'EMAIL':
      return 'EMAIL';
    case 'MEET':
      return 'IN_PERSON';
    default:
      return null;
  }
}

export interface RappelAgenda {
  id: string;
  title: string;
  scheduledAt: string;
  status: StatutRappel;
}

export interface TacheAgenda {
  id: string;
  title: string;
  status: StatutTache;
  scheduledDate?: string;
}

export interface EvenementAgenda {
  id: string;
  title: string;
  startAt: string;
  endAt: string;
  type?: SorteEvenement;
}

export type SorteAgendaPersonne = 'reminder' | 'task' | 'event';

export interface ElementAgendaPersonne {
  sorte: SorteAgendaPersonne;
  id: string;
  title: string;
  /** Quand c'est dû ; null pour une tâche sans jour. */
  instant: Date | null;
  /** Un rappel dont l'heure est passée sans qu'il soit fait. */
  enRetard: boolean;
}

function dateValide(valeur: string | undefined): Date | null {
  if (!valeur) return null;
  const date = new Date(valeur.length === 10 ? `${valeur}T00:00:00` : valeur);
  return Number.isNaN(date.getTime()) ? null : date;
}

/**
 * Ce qui reste à faire avec cette personne : les rappels pas faits (les retards d'abord), les tâches
 * pas faites, les évènements pas encore finis. Les éléments datés par date, puis les tâches sans jour.
 */
export function agendaPersonne(
  rappels: readonly RappelAgenda[],
  taches: readonly TacheAgenda[],
  evenements: readonly EvenementAgenda[],
  maintenant: Date
): ElementAgendaPersonne[] {
  const elements: ElementAgendaPersonne[] = [];

  for (const rappel of rappels) {
    if (rappel.status === 'COMPLETED' || rappel.status === 'DELETED') continue;
    const instant = dateValide(rappel.scheduledAt);
    if (!instant) continue;
    elements.push({ sorte: 'reminder', id: rappel.id, title: rappel.title, instant, enRetard: instant < maintenant });
  }
  for (const tache of taches) {
    if (tache.status === 'COMPLETED') continue;
    elements.push({ sorte: 'task', id: tache.id, title: tache.title, instant: dateValide(tache.scheduledDate), enRetard: false });
  }
  for (const evenement of evenements) {
    const fin = dateValide(evenement.endAt);
    const debut = dateValide(evenement.startAt);
    if (!fin || !debut || fin <= maintenant) continue;
    elements.push({ sorte: 'event', id: evenement.id, title: evenement.title, instant: debut, enRetard: false });
  }

  return elements.sort((a, b) => {
    if (a.instant && b.instant) return a.instant.getTime() - b.instant.getTime();
    if (a.instant) return -1;
    if (b.instant) return 1;
    return a.title.localeCompare(b.title);
  });
}

/** Quand sonne une relance prévue dans `days` jours : à 10:00, heure locale. */
export function dateRelance(days: number, maintenant: Date): Date {
  const instant = new Date(maintenant);
  instant.setDate(instant.getDate() + days);
  instant.setHours(HEURE_RELANCE, 0, 0, 0);
  return instant;
}

/** La fenêtre des évènements finis où chercher les rencontres, d'il y a un moment jusqu'à maintenant. */
export function fenetreRencontres(maintenant: Date): { depuis: Date; jusqua: Date } {
  const depuis = new Date(maintenant);
  depuis.setDate(depuis.getDate() - RENCONTRE_RECUL_JOURS);
  return { depuis, jusqua: maintenant };
}
