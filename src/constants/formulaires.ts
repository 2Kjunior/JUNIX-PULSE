/**
 * Ce que partagent les écrans qui ouvrent le formulaire unique (fiches 063 et 064) : le jour et
 * l'heure passés par l'adresse, l'heure d'une alerte, les choix de « Partir … min avant ». Ce que
 * le formulaire montre selon « Quand ? » est dans domain/rules/regles-formulaire-unique.
 */

/** « Partir … min avant », en minutes ; 0, c'est pas de rappel de départ. */
export const OPTIONS_DEPART: readonly number[] = [0, 15, 30, 45, 60];

/** Le jour d'un paramètre d'adresse 'AAAA-MM-JJ…', ou undefined. */
export function paramJour(valeur?: string): string | undefined {
  const trouve = /^(\d{4}-\d{2}-\d{2})/.exec(valeur ?? '');
  return trouve ? trouve[1] : undefined;
}

/** L'heure d'un paramètre d'adresse (0 à 23), ou undefined. */
export function paramHeure(valeur?: string): number | undefined {
  if (valeur === undefined || valeur === '') return undefined;
  const hour = Number(valeur);
  return Number.isInteger(hour) && hour >= 0 && hour <= 23 ? hour : undefined;
}

/** Quand sonne l'alerte d'un « À faire » : son jour (aujourd'hui s'il n'en a pas) à l'heure choisie, à l'heure du téléphone. */
export function momentAlerte(jour: string | undefined, heureChoisie: { hour: number; minute: number }, now: Date): Date {
  const morceaux = paramJour(jour)?.split('-').map(Number);
  const [annee, mois, date] = morceaux ?? [now.getFullYear(), now.getMonth() + 1, now.getDate()];
  return new Date(annee, mois - 1, date, heureChoisie.hour, heureChoisie.minute, 0, 0);
}
