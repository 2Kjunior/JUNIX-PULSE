/**
 * Le Planning : Jour · Semaine · Mois et déplacer une carte du doigt (étude 001, 12.4 ; fiche 026).
 * Règles pures : où une carte atterrit, comment une répétition la suit, la grille du mois et ses
 * points, et comment les cartes d'un jour se partagent la largeur. Les écrans dessinent, ces règles décident.
 */
import type { RegleRecurrence } from '../entities';

/** Une carte atterrit sur un quart d'heure : 19:00 ou 19:15, jamais 19:07 (le pas par défaut). */
export const PAS_MINUTES = 15;

/** Le premier jour de la semaine : lundi (1) ou dimanche (0), comme dans Date.getDay(). */
export type DebutSemaine = 0 | 1;

/**
 * La hauteur d'une heure dans la vue Jour, en points (la vue Semaine garde ses 48) : 96 donne 24
 * points à un quart d'heure, et la place des GlowCards (fiche 027).
 */
export const HAUTEUR_HEURE_JOUR = 96;

/** Une carte n'est jamais plus courte qu'un doigt (44 points), même pour un rappel ou un court moment. */
export const HAUTEUR_CARTE_MIN = 44;

/** Les minutes que prend au moins une carte à l'écran, sur un quart d'heure (44 points à 96 l'heure : 30 min). */
export function minutesCarteMin(hauteurHeure: number): number {
  if (hauteurHeure <= 0) return PAS_MINUTES;
  return Math.ceil(((HAUTEUR_CARTE_MIN / hauteurHeure) * 60) / PAS_MINUTES) * PAS_MINUTES;
}

/** La vue Jour montre au moins de 07:00 à 22:00, plus quand quelque chose est plus tôt ou plus tard. */
export const PREMIERE_HEURE_JOUR = 7;
export const DERNIERE_HEURE_JOUR = 22;

/** Les points d'un jour dans la vue Mois ; au-delà, « +2 ». */
export const POINTS_MOIS_MAX = 3;

/**
 * Le pas le plus proche (un quart d'heure, sauf si les réglages du Planning disent 5, 10 ou 30
 * minutes, fiche 028). 0 reste 0, -7 devient -0 et est rendu comme 0.
 */
export function calerMinutes(minutes: number, pas: number = PAS_MINUTES): number {
  const taille = pas > 0 ? pas : PAS_MINUTES;
  const cale = Math.round(minutes / taille) * taille;
  return cale === 0 ? 0 : cale;
}

/** Combien de minutes veut dire un déplacement vertical du doigt, déjà sur un pas. */
export function minutesPourDecalage(decalageY: number, hauteurHeure: number, pas: number = PAS_MINUTES): number {
  if (hauteurHeure <= 0) return 0;
  return calerMinutes((decalageY / hauteurHeure) * 60, pas);
}

/** Combien de colonnes (jours) veut dire un déplacement horizontal : une demi-colonne suffit pour changer de jour. */
export function colonnesPourDecalage(decalageX: number, largeurColonne: number): number {
  if (largeurColonne <= 0) return 0;
  const colonnes = Math.round(decalageX / largeurColonne);
  return colonnes === 0 ? 0 : colonnes;
}

/** Garde une colonne dans la semaine (0 à 6, ou le nombre de colonnes donné). */
export function bornerColonne(colonne: number, nombre = 7): number {
  return Math.min(nombre - 1, Math.max(0, colonne));
}

/** Un début déplacé de minutes et de jours ; l'heure du jour est remise sur un pas (un quart d'heure par défaut). */
export function debutDeplace(debut: Date, minutes: number, days: number, pas: number = PAS_MINUTES): Date {
  const suivant = new Date(debut.getTime());
  suivant.setDate(suivant.getDate() + days);
  suivant.setMinutes(suivant.getMinutes() + minutes);
  const depuisMinuit = suivant.getHours() * 60 + suivant.getMinutes();
  const cale = calerMinutes(depuisMinuit, pas);
  suivant.setHours(0, 0, 0, 0);
  suivant.setMinutes(cale);
  return suivant;
}

/** Un moment déplacé : le début bouge, la durée reste la même. */
export function plageDeplacee(
  debut: Date,
  fin: Date,
  minutes: number,
  days: number,
  pas: number = PAS_MINUTES
): { debut: Date; fin: Date } {
  const nouveauDebut = debutDeplace(debut, minutes, days, pas);
  const duree = Math.max(0, fin.getTime() - debut.getTime());
  return { debut: nouveauDebut, fin: new Date(nouveauDebut.getTime() + duree) };
}

/** Vrai quand rien ne change (lâché là où il était). */
export function memePlace(avant: Date, apres: Date): boolean {
  return avant.getTime() === apres.getTime();
}

/** Le jour d'une date, en AAAA-MM-JJ à l'horloge du téléphone. */
export function cleJour(date: Date): string {
  const deuxChiffres = (valeur: number) => String(valeur).padStart(2, '0');
  return `${date.getFullYear()}-${deuxChiffres(date.getMonth() + 1)}-${deuxChiffres(date.getDate())}`;
}

/** Un jour AAAA-MM-JJ en date locale à minuit. */
export function jourDeCle(cle: string): Date {
  const [annee, mois, jour] = cle.split('-').map(Number);
  return new Date(annee, (mois || 1) - 1, jour || 1);
}

/** Le nombre de jours entiers d'un jour à l'autre (le changement d'heure ne compte pas). */
export function joursEntre(depuis: Date, jusqua: Date): number {
  const a = Date.UTC(depuis.getFullYear(), depuis.getMonth(), depuis.getDate());
  const b = Date.UTC(jusqua.getFullYear(), jusqua.getMonth(), jusqua.getDate());
  return Math.round((b - a) / 86400000);
}

/**
 * Une répétition suit la carte qui passe à un autre jour (toute la série, étude 12.4) : « chaque
 * lundi » déplacé au mardi devient « chaque mardi » ; « le 5 de chaque mois » déplacé au 8 devient
 * « le 8 ». Null quand la répétition n'a pas à changer (même jour, chaque jour).
 */
export function recurrenceDecalee(
  rangee: RegleRecurrence | Omit<RegleRecurrence, 'id'>,
  depuis: Date,
  jusqua: Date
): Omit<RegleRecurrence, 'id'> | null {
  // La nouvelle répétition est une nouvelle règle : elle ne prend jamais l'id de l'ancienne
  const { id: _ancienId, ...regle } = rangee as RegleRecurrence;
  const days = joursEntre(depuis, jusqua);
  if (days === 0) return null;
  if (regle.type === 'WEEKLY' && regle.daysOfWeek && regle.daysOfWeek.length > 0) {
    const decalage = ((days % 7) + 7) % 7;
    if (decalage === 0) return null;
    const deplaces = regle.daysOfWeek.map(jour => (jour + decalage) % 7).sort((a, b) => a - b);
    return { ...regle, daysOfWeek: deplaces };
  }
  if (regle.type === 'MONTHLY' && regle.dayOfMonth !== undefined && !regle.weekPosition) {
    if (regle.dayOfMonth === jusqua.getDate()) return null;
    return { ...regle, dayOfMonth: jusqua.getDate() };
  }
  return null;
}

/**
 * Les 42 jours (6 semaines) qui montrent un mois, avec les jours des mois autour. La semaine
 * commence le lundi (1), sauf si les réglages du Planning disent dimanche (0), fiche 028.
 */
export function grilleMois(unJourDuMois: Date, debutSemaine: DebutSemaine = 1): Date[] {
  const premier = new Date(unJourDuMois.getFullYear(), unJourDuMois.getMonth(), 1);
  const recul = (premier.getDay() - debutSemaine + 7) % 7;
  const debut = new Date(premier.getFullYear(), premier.getMonth(), 1 - recul);
  return Array.from({ length: 42 }, (_, i) => new Date(debut.getFullYear(), debut.getMonth(), debut.getDate() + i));
}

/** Le premier et le dernier jour montrés par une grille du mois, en AAAA-MM-JJ. */
export function plageGrilleMois(unJourDuMois: Date, debutSemaine: DebutSemaine = 1): { depuis: string; jusqua: string } {
  const days = grilleMois(unJourDuMois, debutSemaine);
  return { depuis: cleJour(days[0]), jusqua: cleJour(days[days.length - 1]) };
}

/** Les points d'un jour : les premières couleurs, et combien d'autres. */
export function pointsJour(couleurs: readonly string[], max = POINTS_MOIS_MAX): { points: string[]; enPlus: number } {
  return { points: couleurs.slice(0, max), enPlus: Math.max(0, couleurs.length - max) };
}

/** Les heures que montre un jour : de 07:00 à 22:00 au moins, plus pour une carte plus tôt ou plus tard. */
export function heuresJour(elements: readonly { startMin: number; endMin: number }[]): { premier: number; dernier: number } {
  let premier = PREMIERE_HEURE_JOUR;
  let dernier = DERNIERE_HEURE_JOUR;
  for (const element of elements) {
    premier = Math.min(premier, Math.floor(element.startMin / 60));
    dernier = Math.max(dernier, Math.min(24, Math.ceil(element.endMin / 60)));
  }
  return { premier: Math.max(0, premier), dernier };
}

export interface ElementJour {
  id: string;
  /** Minutes depuis minuit. */
  startMin: number;
  endMin: number;
}

export interface CaseJour {
  id: string;
  top: number;
  height: number;
  /** Sa colonne parmi les cartes à la même heure, et combien il y a de colonnes. */
  colonne: number;
  colonnes: number;
}

/**
 * Où va chaque carte d'un jour : sa hauteur suit sa durée (au moins un doigt, 44 points), et les
 * cartes qui se touchent à l'écran, au même début ou non, se partagent la largeur côte à côte
 * (3 colonnes au plus sur un téléphone).
 */
export function disposerJour(elements: readonly ElementJour[], premiereHeure: number, hauteurHeure: number): CaseJour[] {
  const plusCourte = minutesCarteMin(hauteurHeure);
  const tries = [...elements]
    .map(element => ({ ...element, endMin: Math.max(element.endMin, element.startMin + plusCourte) }))
    .sort((a, b) => a.startMin - b.startMin || b.endMin - a.endMin);
  const cases: CaseJour[] = [];
  let groupe: { element: (typeof tries)[number]; colonne: number }[] = [];
  let finGroupe = -1;
  let finsColonnes: number[] = [];

  const fermer = () => {
    const colonnes = Math.min(3, Math.max(1, finsColonnes.length));
    for (const { element, colonne } of groupe) {
      cases.push({
        id: element.id,
        top: ((element.startMin - premiereHeure * 60) / 60) * hauteurHeure,
        height: Math.max(HAUTEUR_CARTE_MIN, ((element.endMin - element.startMin) / 60) * hauteurHeure - 2),
        colonne: Math.min(colonne, colonnes - 1),
        colonnes,
      });
    }
    groupe = [];
    finsColonnes = [];
  };

  for (const element of tries) {
    if (groupe.length > 0 && element.startMin >= finGroupe) fermer();
    let colonne = finsColonnes.findIndex(fin => fin <= element.startMin);
    if (colonne === -1) {
      colonne = finsColonnes.length;
      finsColonnes.push(element.endMin);
    } else {
      finsColonnes[colonne] = element.endMin;
    }
    groupe.push({ element, colonne });
    finGroupe = groupe.length === 1 ? element.endMin : Math.max(finGroupe, element.endMin);
  }
  if (groupe.length > 0) fermer();
  return cases;
}

/** Les minutes depuis minuit d'une date. */
export function minutesDuJour(date: Date): number {
  return date.getHours() * 60 + date.getMinutes();
}

/**
 * Les heures où il n'y a rien, entre la première et la dernière heure montrées : chacune montre
 * « Créneau disponible » et ajoute quelque chose à cette heure quand on la touche (comme l'ancienne vue Jour).
 */
export function heuresLibres(
  elements: readonly { startMin: number; endMin: number }[],
  premier: number,
  dernier: number,
  hauteurHeure: number
): number[] {
  const plusCourte = minutesCarteMin(hauteurHeure);
  const heures: number[] = [];
  for (let heure = premier; heure < dernier; heure += 1) {
    const depuis = heure * 60;
    const jusqua = depuis + 60;
    const occupee = elements.some(element => element.startMin < jusqua && Math.max(element.endMin, element.startMin + plusCourte) > depuis);
    if (!occupee) heures.push(heure);
  }
  return heures;
}

/** Les mois de la bande de la vue Mois : quelques-uns avant et après celui montré, leurs premiers jours. */
export function bandeMois(montre: Date, avant = 6, apres = 12): Date[] {
  return Array.from({ length: avant + apres + 1 }, (_, i) => new Date(montre.getFullYear(), montre.getMonth() - avant + i, 1));
}

/** Le même jour dans un autre mois, gardé dans ce mois (31 janvier plus un mois : 28 février). */
export function memeJourDansMois(jour: Date, mois: Date): Date {
  const dernier = new Date(mois.getFullYear(), mois.getMonth() + 1, 0).getDate();
  return new Date(mois.getFullYear(), mois.getMonth(), Math.min(jour.getDate(), dernier));
}
