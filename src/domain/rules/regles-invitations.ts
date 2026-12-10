/**
 * Envoyer une tâche, un rappel ou un moment sans compte (étude 001, 5-A et 12.5 ; fiche 025).
 * Rien ne passe par un serveur : tout est dans le message. Le message a un texte que chacun peut
 * lire et un lien Junix (junixpulse://invite?…) qui ajoute l'élément d'une touche pour qui a
 * Junix, ou que Junix retrouve dans un message collé.
 *
 * Ce qui est envoyé : la sorte, le titre, quand, où, la sorte d'un moment et le nom de l'expéditeur.
 * Pas les notes (elles peuvent être privées), ni les personnes, ni les étiquettes.
 *
 * Un lien reçu est une donnée venue du dehors : il est lu strictement (clés connues, longueurs,
 * vraies dates), et rien n'est ajouté sans le « Ajouter » de la personne.
 */

import { format } from 'date-fns';
import { enUS, fr } from 'date-fns/locale';

import type { SorteMoment } from '../enums';
import { translate } from '../../i18n/translate';
import type { LangueAppli } from './regles-langue';
import { sorteMomentDe } from './regles-sortes-moments';

export const PREFIXE_LIEN_INVITATION = 'junixpulse://invite?';

export type SorteInvitation = 'task' | 'reminder' | 'event';

export interface Invitation {
  sorte: SorteInvitation;
  title: string;
  /** Une tâche : son jour, AAAA-MM-JJ, si elle en a un. */
  jour?: string;
  /** Un rappel : quand il sonne (ISO). */
  instant?: string;
  /** Un moment : son début et sa fin (ISO). */
  debut?: string;
  fin?: string;
  lieu?: string;
  momentKind?: SorteMoment;
  /** Le nom de qui l'envoie. */
  expediteur?: string;
}

export const LIMITES_INVITATION = { title: 120, lieu: 200, expediteur: 60 } as const;

/** Les clés courtes du lien, pour qu'il reste court dans un SMS. Ce sont des valeurs : elles restent. */
const CLES: Readonly<Record<keyof Invitation, string>> = {
  sorte: 'k',
  title: 't',
  jour: 'd',
  instant: 'a',
  debut: 's',
  fin: 'e',
  lieu: 'p',
  momentKind: 'mk',
  expediteur: 'f',
};

export function lienInvitation(invitation: Invitation): string {
  const parties = (Object.keys(CLES) as (keyof Invitation)[])
    .filter(champ => invitation[champ] !== undefined && invitation[champ] !== '')
    .map(champ => `${CLES[champ]}=${encodeURIComponent(String(invitation[champ]))}`);
  return PREFIXE_LIEN_INVITATION + parties.join('&');
}

const couper = (valeur: string | undefined, max: number) => {
  const texte = (valeur ?? '').replace(/\s+/g, ' ').trim();
  return texte ? texte.slice(0, max) : undefined;
};

const isoValide = (valeur: string | undefined): string | undefined => {
  if (!valeur || valeur.length > 40) return undefined;
  const temps = new Date(valeur).getTime();
  return Number.isNaN(temps) ? undefined : new Date(temps).toISOString();
};

/**
 * L'invitation des paramètres d'un lien (par leurs clés courtes), ou null quand ce n'est pas une
 * invitation complète : sorte inconnue, pas de titre, un rappel sans son heure, un moment sans un
 * début avant sa fin. Les longueurs sont coupées, les clés inconnues ignorées.
 */
export function lireParametresInvitation(parametres: Readonly<Record<string, string | string[] | undefined>>): Invitation | null {
  const lire = (cle: string) => {
    const valeur = parametres[cle];
    return Array.isArray(valeur) ? valeur[0] : valeur;
  };
  const sorte = lire(CLES.sorte);
  if (sorte !== 'task' && sorte !== 'reminder' && sorte !== 'event') return null;
  const title = couper(lire(CLES.title), LIMITES_INVITATION.title);
  if (!title) return null;
  const invitation: Invitation = { sorte, title, expediteur: couper(lire(CLES.expediteur), LIMITES_INVITATION.expediteur) };

  if (sorte === 'task') {
    const jour = lire(CLES.jour);
    if (jour && /^\d{4}-\d{2}-\d{2}$/.test(jour) && !Number.isNaN(new Date(`${jour}T12:00:00`).getTime())) invitation.jour = jour;
  } else if (sorte === 'reminder') {
    invitation.instant = isoValide(lire(CLES.instant));
    if (!invitation.instant) return null;
  } else {
    invitation.debut = isoValide(lire(CLES.debut));
    invitation.fin = isoValide(lire(CLES.fin));
    if (!invitation.debut || !invitation.fin || invitation.fin <= invitation.debut) return null;
    invitation.lieu = couper(lire(CLES.lieu), LIMITES_INVITATION.lieu);
    const momentKind = lire(CLES.momentKind);
    if (momentKind) invitation.momentKind = sorteMomentDe(momentKind);
  }
  return invitation;
}

/** L'invitation du premier lien Junix trouvé dans un texte (un message collé), ou null. */
export function trouverInvitation(texte: string): Invitation | null {
  const instant = texte.indexOf(PREFIXE_LIEN_INVITATION);
  if (instant < 0) return null;
  const requete = texte.slice(instant + PREFIXE_LIEN_INVITATION.length).split(/\s/)[0];
  const parametres: Record<string, string> = {};
  for (const paire of requete.split('&')) {
    const coupure = paire.indexOf('=');
    if (coupure <= 0) continue;
    try {
      parametres[paire.slice(0, coupure)] = decodeURIComponent(paire.slice(coupure + 1));
    } catch {
      return null; // Un lien cassé ne se lit pas à moitié
    }
  }
  return lireParametresInvitation(parametres);
}

/** Quand a lieu une invitation, comme le dit le message (« samedi 28 nov., 20:00 – 22:00 »), ou '' pour une tâche sans jour. */
export function quandInvitation(invitation: Invitation, language: LangueAppli): string {
  const locale = language === 'en' ? enUS : fr;
  const jour = (date: Date) => format(date, 'EEEE d MMM', { locale });
  const horloge = (date: Date) => format(date, 'HH:mm');
  if (invitation.sorte === 'event' && invitation.debut && invitation.fin) {
    const debut = new Date(invitation.debut);
    const fin = new Date(invitation.fin);
    const memeJour = format(debut, 'yyyy-MM-dd') === format(fin, 'yyyy-MM-dd');
    return memeJour ? `${jour(debut)}, ${horloge(debut)} – ${horloge(fin)}` : `${jour(debut)} ${horloge(debut)} – ${jour(fin)} ${horloge(fin)}`;
  }
  if (invitation.sorte === 'reminder' && invitation.instant) {
    const instant = new Date(invitation.instant);
    return translate(language, 'invite.whenAt', { day: jour(instant), time: horloge(instant) });
  }
  if (invitation.sorte === 'task' && invitation.jour) return translate(language, 'invite.whenDay', { day: jour(new Date(`${invitation.jour}T12:00:00`)) });
  return '';
}

/** Le message envoyé : un texte que chacun peut lire, puis le lien Junix. */
export function messageInvitation(invitation: Invitation, language: LangueAppli): string {
  const quand = quandInvitation(invitation, language);
  const entete = invitation.expediteur
    ? translate(language, 'invite.messageFrom', { name: invitation.expediteur, title: invitation.title })
    : translate(language, 'invite.message', { title: invitation.title });
  const lignes = [entete, quand, invitation.lieu ?? ''].filter(ligne => ligne !== '');
  return [...lignes, '', translate(language, 'invite.messageLink'), lienInvitation(invitation)].join('\n');
}

// ─── Ce que voit l'expéditeur après l'envoi ──────────────────────────────────────────────

/** Aucun serveur ne dit quand l'autre accepte : « Invitée » vient avec l'envoi, « Participe » à la main. */
export type StatutInvitation = 'invited' | 'joined';

/** Une touche sur le statut : invitée → participe → invitée. Avant tout envoi, rien à toucher. */
export function statutInvitationSuivant(status: StatutInvitation | null): StatutInvitation | null {
  if (status === 'invited') return 'joined';
  if (status === 'joined') return 'invited';
  return null;
}

export function statutInvitationDe(valeur: unknown): StatutInvitation | null {
  return valeur === 'invited' || valeur === 'joined' ? valeur : null;
}

/** Un rappel reçu dont l'heure est passée est ajouté comme tâche de son jour : il ne peut plus sonner. */
export function sorteRecue(invitation: Invitation, maintenant: Date): SorteInvitation {
  if (invitation.sorte === 'reminder' && invitation.instant && new Date(invitation.instant).getTime() <= maintenant.getTime()) return 'task';
  return invitation.sorte;
}

/** La personne de l'expéditeur parmi les personnes, par son nom (pas de compte : ni téléphone ni e-mail n'est envoyé). */
export function expediteurParmi<T extends { id: string; displayName: string }>(name: string | undefined, personnes: readonly T[]): T | null {
  const simplifier = (texte: string) =>
    texte
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  if (!name) return null;
  const cherche = simplifier(name);
  return personnes.find(personne => simplifier(personne.displayName) === cherche) ?? null;
}
