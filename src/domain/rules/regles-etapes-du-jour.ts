/**
 * Les étapes qui ont une heure (fiche 069) avec la chose qui les porte, et celles d'un jour du
 * Planning. Un rappel n'a qu'une heure : elle est à la fois son début et sa fin. Un « à faire » n'en a
 * pas : ses étapes portent leur propre date. Pur.
 */
import { isSameDay } from 'date-fns';

import type { Evenement, Rappel, SorteElement, SorteMoment, Tache } from '../entities';
import type { IdCouleur } from '../../constants/themes-couleurs';
import { instantEtape, pendantLeMoment, type BornesMoment, type HeureEtape } from './regles-heure-etape';

export interface EtapeAHeure {
  id: string;
  titre: string;
  sorte: SorteElement;
  idParent: string;
  heure: HeureEtape;
}

/** Ce qu'il faut savoir de la chose qui porte l'étape. */
export interface ParentDEtape {
  sorte: SorteElement;
  id: string;
  titre: string;
  bornes?: BornesMoment;
  couleur?: IdCouleur;
  sorteMoment?: SorteMoment;
}

export interface EtapeDuJour {
  id: string;
  titre: string;
  parent: ParentDEtape;
  instant: Date;
  /** À l'heure de la chose (entre son début et sa fin) : elle reste dans sa carte. */
  pendant: boolean;
}

export const cleParent = (sorte: string, id: string) => `${sorte}:${id}`;

/** La page d'une chose. */
export const routeDeChose = (sorte: string, id: string) =>
  `/${sorte === 'event' ? 'events' : sorte === 'task' ? 'tasks' : 'reminders'}/${id}`;

/** Les choses qui peuvent porter une étape à heure : ni retirées, ni (pour un rappel) faites. */
export function parentsDEtapes(
  evenements: readonly Evenement[],
  rappels: readonly Rappel[],
  taches: readonly Tache[] = []
): Map<string, ParentDEtape> {
  const parents = new Map<string, ParentDEtape>();
  for (const tache of taches) {
    if (tache.deletedAt || tache.status === 'COMPLETED') continue;
    parents.set(cleParent('task', tache.id), { sorte: 'task', id: tache.id, titre: tache.title, couleur: tache.color });
  }
  for (const e of evenements) {
    if (e.deletedAt) continue;
    parents.set(cleParent('event', e.id), {
      sorte: 'event', id: e.id, titre: e.title, bornes: { startAt: e.startAt, endAt: e.endAt }, couleur: e.color, sorteMoment: e.momentKind,
    });
  }
  for (const r of rappels) {
    if (r.status === 'COMPLETED' || r.status === 'DELETED') continue;
    parents.set(cleParent('reminder', r.id), {
      sorte: 'reminder', id: r.id, titre: r.title, bornes: { startAt: r.scheduledAt, endAt: r.scheduledAt }, couleur: r.color,
    });
  }
  return parents;
}

export function etapesDuJourChoisi(
  etapes: readonly EtapeAHeure[],
  parents: ReadonlyMap<string, ParentDEtape>,
  jour: Date
): EtapeDuJour[] {
  return etapes
    .flatMap(etape => {
      const parent = parents.get(cleParent(etape.sorte, etape.idParent));
      if (!parent) return [];
      const instant = instantEtape(etape.heure, parent.bornes);
      if (!instant || !isSameDay(instant, jour)) return [];
      return [{ id: etape.id, titre: etape.titre, parent, instant, pendant: parent.bornes ? pendantLeMoment(instant, parent.bornes) : false }];
    })
    .sort((a, b) => a.instant.getTime() - b.instant.getTime());
}
