/**
 * Où s'ouvre une chose nouvelle (fiches 063 et 064 b) : le formulaire unique, avec le jour et
 * l'heure d'où l'on vient (un créneau du Planning). Un jour et une heure ouvrent un Moment sur une
 * heure ; un jour seul ouvre « Un jour » ce jour-là ; rien, c'est « Un jour », aujourd'hui.
 */

import type { Href } from 'expo-router';
import { format } from 'date-fns';

export interface RouteNouvelleChose {
  pathname: '/new';
  params: Record<string, string>;
}

export interface OptionsNouvelleChose {
  /** La réponse à « Quand ? » : `range` ouvre un Moment (fenêtre « Ajouter », fiche 064 b). */
  quand?: 'none' | 'day' | 'time' | 'range';
}

export function routeNouvelleChose(jour?: Date | null, heure?: number | null, options: OptionsNouvelleChose = {}): RouteNouvelleChose {
  const params: Record<string, string> = {};
  if (jour) params.defaultDate = format(jour, 'yyyy-MM-dd');
  if (jour && heure !== undefined && heure !== null) params.defaultHour = String(heure);
  if (options.quand) params.when = options.quand;
  return { pathname: '/new', params };
}

/**
 * Refaire (fiche 064 b, question D) : le formulaire, rempli comme la chose d'origine, mais pour
 * une nouvelle ; l'ancienne reste à sa place.
 */
export function routeRefaire(sorte: 'task' | 'reminder' | 'event', id: string): RouteNouvelleChose {
  return { pathname: '/new', params: { copyOf: id, copyKind: sorte } };
}

/** La page d'une chose, selon sa sorte. */
export function routeDetail(sorte: 'task' | 'reminder' | 'event', id: string): Href {
  const pathname = sorte === 'task' ? '/tasks/[id]' : sorte === 'reminder' ? '/reminders/[id]' : '/events/[id]';
  return { pathname, params: { id } } as Href;
}

/**
 * Modifier une chose (fiche 064) ; avec `vers`, la changer de sorte (fiche 064 c). `depuisDetail` :
 * ouvert depuis sa page, qui est remplacée par la page de la nouvelle sorte après « Changer ».
 */
export function routeModifier(
  sorte: 'task' | 'reminder' | 'event',
  id: string,
  options: { vers?: 'task' | 'reminder' | 'event'; depuisDetail?: boolean } = {}
): Href {
  const pathname = sorte === 'task' ? '/tasks/edit/[id]' : sorte === 'reminder' ? '/reminders/edit/[id]' : '/events/edit/[id]';
  const params: Record<string, string> = { id };
  if (options.vers) params.to = options.vers;
  if (options.depuisDetail) params.from = 'detail';
  return { pathname, params } as Href;
}
