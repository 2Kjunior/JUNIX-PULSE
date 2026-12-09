/**
 * Les notifications que le téléphone doit garder pour les habitudes qui sonnent (étude 001, 15.2 ;
 * fiche 019) : chaque jour à leur heure, sauf si le jour est déjà coché ; une habitude par semaine
 * s'arrête pour la semaine une fois sa cible atteinte. Leur notification a un bouton, « Fait », qui
 * coche le jour.
 */

import type { Habitude } from '../entities';
import { translate } from '../../i18n/translate';
import { faitesCetteSemaine, cibleHebdo } from './regles-objectifs';
import type { LangueAppli } from './regles-langue';
import { NiveauxParDefaut, HEURES_CALMES_DEFAUT, NiveauNotif, niveauNotifPour, HeuresCalmes } from './regles-niveau-notif';

export const PREFIXE_ID_HABITUDE = 'habit-';
/** Catégorie des notifications d'habitude et de leur bouton. Ni « : » ni « - » dedans. */
export const ID_CATEGORIE_HABITUDE = 'habit_actions';
export const ACTION_HABITUDE_FAITE = 'habit_done';
export const JOURS_HABITUDES_A_VENIR = 7;
export const MAX_HABITUDES_PREVUES = 20;

export interface HabitudeAPrevoir {
  habitude: Habitude;
  datesFaites: readonly string[];
}

export interface NotifHabitudePrevue {
  identifier: string;
  habitId: string;
  title: string;
  body: string;
  scheduledAt: Date;
  level: NiveauNotif;
}

const deuxChiffres = (valeur: number) => String(valeur).padStart(2, '0');
const aaaammjj = (date: Date) => `${date.getFullYear()}-${deuxChiffres(date.getMonth() + 1)}-${deuxChiffres(date.getDate())}`;

/** « 07:30 » en heure et minute, ou null pour une heure qui ne se lit pas. */
export function lireHeureRappel(valeur?: string): { heure: number; minute: number } | null {
  const trouve = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(valeur ?? '');
  return trouve ? { heure: Number(trouve[1]), minute: Number(trouve[2]) } : null;
}

export function prevoirNotifsHabitudes({
  habitudes,
  maintenant,
  language = 'fr',
  heuresCalmes = HEURES_CALMES_DEFAUT,
  niveauxParDefaut,
}: {
  habitudes: readonly HabitudeAPrevoir[];
  maintenant: Date;
  language?: LangueAppli;
  heuresCalmes?: HeuresCalmes;
  /** Le niveau par défaut de chaque famille, pris des réglages (fiche 023). */
  niveauxParDefaut?: NiveauxParDefaut;
}): NotifHabitudePrevue[] {
  const lundiSuivant = new Date(maintenant.getFullYear(), maintenant.getMonth(), maintenant.getDate() - ((maintenant.getDay() + 6) % 7) + 7);
  const prevues: NotifHabitudePrevue[] = [];
  for (const { habitude, datesFaites } of habitudes) {
    const horaire = lireHeureRappel(habitude.reminderTime);
    if (!horaire || habitude.status !== 'ACTIVE' || habitude.deletedAt) continue;
    const faits = new Set(datesFaites);
    // Une habitude par semaine ne sonne plus cette semaine une fois sa cible atteinte
    const cibleAtteinte =
      habitude.frequency !== 'DAILY' &&
      faitesCetteSemaine(datesFaites.map(completedDate => ({ completedDate })), maintenant) >= cibleHebdo(habitude);
    for (let decalage = 0; decalage < JOURS_HABITUDES_A_VENIR; decalage += 1) {
      const instant = new Date(maintenant.getFullYear(), maintenant.getMonth(), maintenant.getDate() + decalage, horaire.heure, horaire.minute, 0, 0);
      if (instant <= maintenant || faits.has(aaaammjj(instant)) || (cibleAtteinte && instant < lundiSuivant)) continue;
      prevues.push({
        identifier: `${PREFIXE_ID_HABITUDE}${habitude.id}-${instant.getTime()}`,
        habitId: habitude.id,
        title: habitude.title,
        body: translate(language, 'habitNotif.body'),
        scheduledAt: instant,
        level: niveauNotifPour({ moment: 'habit', instant, heuresCalmes, parDefaut: niveauxParDefaut }),
      });
    }
  }
  return prevues.sort((a, b) => a.scheduledAt.getTime() - b.scheduledAt.getTime()).slice(0, MAX_HABITUDES_PREVUES);
}
