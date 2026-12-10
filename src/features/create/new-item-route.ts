/**
 * Où s'ouvre une chose nouvelle (fiche 063) : le formulaire unique, avec le jour et l'heure d'où
 * l'on vient (un créneau du Planning). Un jour et une heure ouvrent « De … à … » sur une heure ;
 * un jour seul ouvre « Un jour » ce jour-là ; rien, c'est « Un jour », aujourd'hui.
 */

import { format } from 'date-fns';

export interface RouteNouvelleChose {
  pathname: '/new';
  params: Record<string, string>;
}

export function routeNouvelleChose(jour?: Date | null, heure?: number | null): RouteNouvelleChose {
  const params: Record<string, string> = {};
  if (jour) params.defaultDate = format(jour, 'yyyy-MM-dd');
  if (jour && heure !== undefined && heure !== null) params.defaultHour = String(heure);
  return { pathname: '/new', params };
}
