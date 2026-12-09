/**
 * Règles métier pures pour les personnes et les relations.
 * BR-012 : Détection des contacts oubliés selon le seuil individuel de la personne.
 * Fonctions déterministes et testables indépendamment de l'UI et de SQLite.
 */

import { differenceInDays, parseISO, startOfDay } from 'date-fns';
import { Personne } from '../entities';

export type SanteContact = 'OPTIMAL' | 'ATTENTION' | 'FORGOTTEN';

/**
 * Calcule le nombre entier de jours écoulés depuis la dernière interaction enregistrée.
 * Retourne null si aucune interaction n'a encore été enregistrée.
 */
export function joursDepuisDerniereInteraction(
  lastInteractionAt?: string | null,
  maintenant: Date = new Date()
): number | null {
  if (!lastInteractionAt || lastInteractionAt.trim().length === 0) {
    return null;
  }

  const derniereDate = parseISO(lastInteractionAt);
  if (isNaN(derniereDate.getTime())) {
    return null;
  }

  const days = differenceInDays(startOfDay(maintenant), startOfDay(derniereDate));
  // En cas d'interaction future ou de décalage d'horloge, retourne au minimum 0
  return Math.max(0, days);
}

/**
 * Détermine si un contact est considéré comme oublié / à recontacter (BR-012).
 * Règle métier :
 * - Si aucune interaction n'a encore eu lieu (lastInteractionAt == null), le contact
 *   est immédiatement considéré comme oublié (à recontacter pour lancer le premier contact).
 * - Sinon, il est oublié si le nombre de jours sans interaction atteint ou dépasse
 *   son seuil personnalisé (forgottenThresholdDays, par défaut 30).
 */
export function personneOubliee(
  personne: Pick<Personne, 'lastInteractionAt' | 'forgottenThresholdDays'>,
  maintenant: Date = new Date()
): boolean {
  const seuil = personne.forgottenThresholdDays ?? 30;

  if (!personne.lastInteractionAt || personne.lastInteractionAt.trim().length === 0) {
    return true;
  }

  const days = joursDepuisDerniereInteraction(personne.lastInteractionAt, maintenant);
  if (days === null) {
    return true;
  }

  return days >= seuil;
}

/**
 * Calcule le statut de santé relationnelle d'un contact :
 * - FORGOTTEN : seuil d'oubli atteint ou jamais contacté.
 * - ATTENTION : entre 50% et 100% du seuil sans interaction (alerte préventive).
 * - OPTIMAL : moins de 50% du seuil (relation fraîchement entretenue).
 */
export function santeContact(
  personne: Pick<Personne, 'lastInteractionAt' | 'forgottenThresholdDays'>,
  maintenant: Date = new Date()
): SanteContact {
  const seuil = personne.forgottenThresholdDays ?? 30;

  if (!personne.lastInteractionAt || personne.lastInteractionAt.trim().length === 0) {
    return 'FORGOTTEN';
  }

  const days = joursDepuisDerniereInteraction(personne.lastInteractionAt, maintenant);
  if (days === null || days >= seuil) {
    return 'FORGOTTEN';
  }

  const demiSeuil = Math.floor(seuil / 2);
  if (days >= demiSeuil) {
    return 'ATTENTION';
  }

  return 'OPTIMAL';
}

/**
 * Détermine si l'anniversaire d'une personne arrive dans les N prochains jours.
 * Accepte les formats YYYY-MM-DD ou MM-DD.
 * Gère correctement la transition de fin d'année (ex: fin décembre vers début janvier).
 */
export function anniversaireProche(
  birthDate?: string | null,
  dansJours: number = 7,
  maintenant: Date = new Date()
): boolean {
  if (!birthDate || birthDate.trim().length === 0) {
    return false;
  }

  const parties = birthDate.trim().split('-');
  let mois: number;
  let jour: number;

  if (parties.length === 3) {
    // YYYY-MM-DD
    mois = parseInt(parties[1], 10);
    jour = parseInt(parties[2], 10);
  } else if (parties.length === 2) {
    // MM-DD
    mois = parseInt(parties[0], 10);
    jour = parseInt(parties[1], 10);
  } else {
    return false;
  }

  if (isNaN(mois) || isNaN(jour) || mois < 1 || mois > 12 || jour < 1 || jour > 31) {
    return false;
  }

  const anneeEnCours = maintenant.getFullYear();
  const debutAujourdhui = startOfDay(maintenant);

  // Tester l'anniversaire pour l'année en cours
  const anniversaireCetteAnnee = new Date(anneeEnCours, mois - 1, jour);
  const ecartCetteAnnee = differenceInDays(startOfDay(anniversaireCetteAnnee), debutAujourdhui);

  if (ecartCetteAnnee >= 0 && ecartCetteAnnee <= dansJours) {
    return true;
  }

  // Tester l'anniversaire pour l'année suivante (pour les transitions fin décembre -> début janvier)
  const anniversaireAnneeSuivante = new Date(anneeEnCours + 1, mois - 1, jour);
  const ecartAnneeSuivante = differenceInDays(startOfDay(anniversaireAnneeSuivante), debutAujourdhui);

  return ecartAnneeSuivante >= 0 && ecartAnneeSuivante <= dansJours;
}

/** Un libellé écrit sans casse, accents, espaces ni le point médian de « Ami·e ». */
function libelleSimplifie(texte: string): string {
  return texte
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[·.\s]/g, '');
}

/**
 * La relation connue que nomme un texte rangé, dans n'importe quelle langue de l'appli (fiche 028).
 * Une relation est gardée avec les mots choisis à l'époque (« Friend » si l'appli était alors en
 * anglais) ; montrée de nouveau, une relation connue est traduite dans la langue d'aujourd'hui. Un
 * texte libre (« Maman ») donne null et reste tel qu'il est écrit. « Ami·e » est aussi reconnu comme
 * « Ami » et « Amie ».
 */
export function cleRelationConnue<K extends string>(rangee: string | null | undefined, libelles: Readonly<Record<K, readonly string[]>>): K | null {
  if (!rangee) return null;
  const cherche = libelleSimplifie(rangee);
  if (!cherche) return null;
  for (const cle of Object.keys(libelles) as K[]) {
    for (const label of libelles[cle]) {
      const variantes = [label, label.replace(/·e\b/g, ''), label.replace(/·/g, '')];
      if (variantes.some(variante => libelleSimplifie(variante) === cherche)) return cle;
    }
  }
  return null;
}
