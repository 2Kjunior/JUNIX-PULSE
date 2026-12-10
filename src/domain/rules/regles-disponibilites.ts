/**
 * Règles pures sur l'heure de là où vit une personne et quand elle accepte d'être appelée.
 *
 * Une personne a un fuseau IANA et une fenêtre (des jours de la semaine, une heure de début et de
 * fin) dans sa propre heure locale. De là, les règles disent quelle heure il est chez elle, si
 * c'est un bon moment pour appeler, et quand commence le prochain bon moment. Seul `Intl` sert :
 * les règles tournent pareil dans l'appli et dans les tests.
 */

import type { DisponibilitePersonne } from '../entities';

export type { DisponibilitePersonne as PersonAvailability };

/** Du lundi au dimanche, de 9:00 à 20:00 : là où commence le formulaire quand la disponibilité s'allume. */
export const DISPONIBILITE_DEFAUT: DisponibilitePersonne = {
  days: [1, 2, 3, 4, 5, 6, 7],
  startMinutes: 9 * 60,
  endMinutes: 20 * 60,
};

const JOURS_SEMAINE: Readonly<Record<string, number>> = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 };
const MINUTE_MS = 60_000;
const JOUR_MS = 24 * 60 * MINUTE_MS;

export interface PartiesFuseau {
  annee: number;
  mois: number; // 1 à 12
  jour: number;
  heure: number; // 0 à 23
  minute: number;
  jourSemaine: number; // 1 = lundi à 7 = dimanche
}

export function fuseauValide(timezone: string | null | undefined): timezone is string {
  if (!timezone) return false;
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: timezone });
    return true;
  } catch {
    return false;
  }
}

/** L'horloge d'un fuseau à un instant. */
export function partiesFuseau(instant: Date, timezone: string): PartiesFuseau {
  const parties = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    hourCycle: 'h23',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    weekday: 'short',
  }).formatToParts(instant);

  const lire = (type: string): string => parties.find(partie => partie.type === type)?.value ?? '';
  return {
    annee: Number(lire('year')),
    mois: Number(lire('month')),
    jour: Number(lire('day')),
    heure: Number(lire('hour')) % 24, // Certains moteurs écrivent minuit 24
    minute: Number(lire('minute')),
    jourSemaine: JOURS_SEMAINE[lire('weekday')] ?? 1,
  };
}

/** Les minutes d'avance du fuseau sur UTC à un instant (négatif quand il est en retard). */
export function decalageFuseauMinutes(instant: Date, timezone: string): number {
  const parties = partiesFuseau(instant, timezone);
  const enUtc = Date.UTC(parties.annee, parties.mois - 1, parties.jour, parties.heure, parties.minute);
  const minutesEntieres = Math.floor(instant.getTime() / MINUTE_MS) * MINUTE_MS;
  return Math.round((enUtc - minutesEntieres) / MINUTE_MS);
}

/** L'instant où l'horloge d'un fuseau montre la date et l'heure données. */
export function instantDuFuseau(
  timezone: string,
  date: { annee: number; mois: number; jour: number },
  minutesDuJour: number
): Date {
  const horlogeEnUtc = Date.UTC(date.annee, date.mois - 1, date.jour, 0, minutesDuJour);
  // Le décalage est lu sur une première estimation, puis encore une fois sur le résultat : il change à un changement d'heure
  const premier = horlogeEnUtc - decalageFuseauMinutes(new Date(horlogeEnUtc), timezone) * MINUTE_MS;
  return new Date(horlogeEnUtc - decalageFuseauMinutes(new Date(premier), timezone) * MINUTE_MS);
}

/** « 14:32 » : l'heure du jour dans un fuseau, sur 24 heures. */
export function formaterHeureLocale(instant: Date, timezone: string): string {
  const { heure, minute } = partiesFuseau(instant, timezone);
  return formaterMinutes(heure * 60 + minute);
}

/** « 08:00 » pour 480. */
export function formaterMinutes(minutesDuJour: number): string {
  const heure = Math.floor(minutesDuJour / 60);
  const minute = minutesDuJour % 60;
  return `${String(heure).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

export function disponibiliteValide(valeur: DisponibilitePersonne): boolean {
  return (
    valeur.days.length > 0 &&
    valeur.days.every(jour => Number.isInteger(jour) && jour >= 1 && jour <= 7) &&
    Number.isInteger(valeur.startMinutes) &&
    Number.isInteger(valeur.endMinutes) &&
    valeur.startMinutes >= 0 &&
    valeur.endMinutes <= 24 * 60 &&
    valeur.startMinutes < valeur.endMinutes
  );
}

/** Lit ce qui a été rangé : null pour rien, ou pour tout ce qui n'est pas une disponibilité valide. Ses clés JSON (days, startMinutes, endMinutes) restent. */
export function lireDisponibilite(rangee: string | null | undefined): DisponibilitePersonne | null {
  if (!rangee) return null;
  try {
    const valeur: unknown = JSON.parse(rangee);
    if (typeof valeur !== 'object' || valeur === null) return null;
    const { days, startMinutes, endMinutes } = valeur as Record<string, unknown>;
    if (!Array.isArray(days) || typeof startMinutes !== 'number' || typeof endMinutes !== 'number') return null;
    const candidate: DisponibilitePersonne = {
      days: [...new Set(days.filter((jour): jour is number => typeof jour === 'number'))].sort((a, b) => a - b),
      startMinutes,
      endMinutes,
    };
    return disponibiliteValide(candidate) ? candidate : null;
  } catch {
    return null;
  }
}

export function ecrireDisponibilite(valeur: DisponibilitePersonne): string {
  return JSON.stringify({
    days: [...new Set(valeur.days)].sort((a, b) => a - b),
    startMinutes: valeur.startMinutes,
    endMinutes: valeur.endMinutes,
  });
}

/** Vrai quand l'instant tombe dans la fenêtre de la personne, dans son heure locale. */
export function disponibleA(availability: DisponibilitePersonne, timezone: string, instant: Date): boolean {
  const { jourSemaine, heure, minute } = partiesFuseau(instant, timezone);
  const minutes = heure * 60 + minute;
  return (
    availability.days.includes(jourSemaine) && minutes >= availability.startMinutes && minutes < availability.endMinutes
  );
}

/**
 * Le premier moment, à partir de `depuis`, où la personne peut être appelée : `depuis` lui-même
 * quand elle peut l'être, sinon le début de la fenêtre suivante. Null quand aucune fenêtre ne vient
 * dans l'horizon (une semaine et un jour par défaut).
 */
export function prochainCreneau(
  availability: DisponibilitePersonne,
  timezone: string,
  depuis: Date,
  joursHorizon = 8
): Date | null {
  if (disponibleA(availability, timezone, depuis)) return depuis;

  const aujourdhui = partiesFuseau(depuis, timezone);
  for (let decalage = 0; decalage <= joursHorizon; decalage += 1) {
    // Midi évite tout changement d'heure en passant d'un jour au suivant
    const midi = instantDuFuseau(timezone, aujourdhui, 12 * 60).getTime() + decalage * JOUR_MS;
    const jour = partiesFuseau(new Date(midi), timezone);
    if (!availability.days.includes(jour.jourSemaine)) continue;
    const debut = instantDuFuseau(timezone, jour, availability.startMinutes);
    if (debut.getTime() > depuis.getTime()) return debut;
  }
  return null;
}

// ─── Ce qu'on montre d'une personne ──────────────────────────────────────────────────────────

/** Le dimanche est 7 : la même numérotation que les jours d'une disponibilité. */
export const NOMS_JOURS_FR: readonly string[] = [
  'lundi',
  'mardi',
  'mercredi',
  'jeudi',
  'vendredi',
  'samedi',
  'dimanche',
];

export interface LibelleMoment {
  jourSemaine: number; // 1 à 7
  horaire: string; // « 14:32 »
}

export type EtatHeurePersonne =
  | { sorte: 'local-time-only'; heureLocale: string; jourSemaine: number }
  | { sorte: 'available'; heureLocale: string; jourSemaine: number; heureFin: string }
  | {
      sorte: 'unavailable';
      heureLocale: string;
      jourSemaine: number;
      /** La prochaine ouverture, une fois dans l'heure de la personne et une fois dans celle de l'utilisateur. */
      prochain: { laBas: LibelleMoment; ici: LibelleMoment; memeJour: boolean } | null;
    };

function libelleMoment(instant: Date, timezone: string): LibelleMoment {
  const { jourSemaine } = partiesFuseau(instant, timezone);
  return { jourSemaine, horaire: formaterHeureLocale(instant, timezone) };
}

/**
 * Ce qu'on dit d'une personne à un moment donné : son heure locale et, quand elle a donné une
 * fenêtre, si on peut l'appeler maintenant ou quand on le pourra, dans son heure et dans celle de
 * l'utilisateur.
 */
export function etatHeurePersonne(
  personne: { timezone: string; availability?: DisponibilitePersonne | null },
  maintenant: Date,
  fuseauUtilisateur: string
): EtatHeurePersonne {
  const { jourSemaine } = partiesFuseau(maintenant, personne.timezone);
  const heureLocale = formaterHeureLocale(maintenant, personne.timezone);

  if (!personne.availability) return { sorte: 'local-time-only', heureLocale, jourSemaine };

  if (disponibleA(personne.availability, personne.timezone, maintenant)) {
    return { sorte: 'available', heureLocale, jourSemaine, heureFin: formaterMinutes(personne.availability.endMinutes) };
  }

  const debut = prochainCreneau(personne.availability, personne.timezone, maintenant);
  if (!debut) return { sorte: 'unavailable', heureLocale, jourSemaine, prochain: null };

  const laBas = libelleMoment(debut, personne.timezone);
  const ici = libelleMoment(debut, fuseauUtilisateur);
  const maintenantIci = partiesFuseau(maintenant, fuseauUtilisateur);
  const debutIci = partiesFuseau(debut, fuseauUtilisateur);
  const memeJour = maintenantIci.annee === debutIci.annee && maintenantIci.mois === debutIci.mois && maintenantIci.jour === debutIci.jour;
  return { sorte: 'unavailable', heureLocale, jourSemaine, prochain: { laBas, ici, memeJour } };
}

// ─── Prévoir un appel ───────────────────────────────────────────────────────────────────────

export type ConseilAppel =
  /** Le fuseau est connu mais aucune fenêtre n'a été donnée : seulement l'heure là-bas. */
  | { sorte: 'info'; heureLocale: string }
  /** Le moment tombe dans la fenêtre de la personne. */
  | { sorte: 'inside'; heureLocale: string }
  /** Le moment tombe en dehors ; `suggestion` est la prochaine ouverture, ou null quand aucune n'est proche. */
  | {
      sorte: 'outside';
      heureLocale: string;
      suggestion: { instant: Date; laBas: LibelleMoment; ici: LibelleMoment } | null;
    };

/**
 * Ce qu'on dit d'un appel prévu à une personne : l'heure qu'il sera là-bas et, quand elle a donné
 * une fenêtre, si ça lui va, avec la prochaine ouverture à proposer à la place. Null quand on ne
 * sait rien de là où vit la personne.
 */
export function conseilAppel(
  personne: { timezone?: string; availability?: DisponibilitePersonne | null },
  instant: Date,
  fuseauUtilisateur: string
): ConseilAppel | null {
  if (!fuseauValide(personne.timezone)) return null;
  const heureLocale = formaterHeureLocale(instant, personne.timezone);

  if (!personne.availability) return { sorte: 'info', heureLocale };
  if (disponibleA(personne.availability, personne.timezone, instant)) return { sorte: 'inside', heureLocale };

  const debut = prochainCreneau(personne.availability, personne.timezone, instant);
  return {
    sorte: 'outside',
    heureLocale,
    suggestion: debut
      ? { instant: debut, laBas: libelleMoment(debut, personne.timezone), ici: libelleMoment(debut, fuseauUtilisateur) }
      : null,
  };
}
