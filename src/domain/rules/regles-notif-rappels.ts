/**
 * Les notifications que le téléphone doit garder pour les rappels, et ce qu'ouvre une notification
 * touchée. Un rappel qui se répète prévoit plusieurs occurrences d'avance, pour qu'il sonne encore
 * quand l'appli reste fermée. iOS ne garde que 64 notifications en attente : les plus proches
 * gagnent, et la synchro suivante prévoit le reste.
 */

import { RegleRecurrence, Rappel } from '../entities';
import { translate } from '../../i18n/translate';
import type { LangueAppli } from './regles-langue';
import { prochaineOccurrence } from './regles-rappels';
import { ACTION_HABITUDE_FAITE } from './regles-notif-habitudes';
import {
  NiveauxParDefaut,
  insiste,
  NIVEAUX_PAR_DEFAUT_DE_BASE,
  HEURES_CALMES_DEFAUT,
  NiveauNotif,
  niveauNotifPour,
  sansSonnerie,
  HeuresCalmes,
} from './regles-niveau-notif';
import type { IdCouleur } from '../../constants/themes-couleurs';

export const MAX_OCCURRENCES_REPETEES = 14;
/** Un rappel à confirmer sonne encore ce nombre de fois, à ce nombre de minutes d'écart. */
export const REPETITIONS_CONFIRMATION = 3;
export const INTERVALLE_CONFIRMATION_MINUTES = 5;
export const MAX_RAPPELS_PREVUS = 60;
export const PREFIXE_ID_RAPPEL = 'reminder-';

const STATUTS_ACTIFS: readonly Rappel['status'][] = ['UPCOMING', 'SNOOZED'];

export interface NotifRappelPrevue {
  identifier: string;
  reminderId: string;
  title: string;
  body: string;
  scheduledAt: Date;
  /** La force de sa sonnerie (fiche 011). */
  level: NiveauNotif;
  /** Haute : elle insiste, avec une vibration plus longue (fiche 032). */
  insists?: boolean;
  /** La couleur choisie pour sa carte (fiche 043) : la notification la prend. */
  color?: IdCouleur;
}

export interface RappelAPrevoir {
  rappel: Rappel;
  regle: RegleRecurrence | null;
}

function occurrencesDe({ rappel, regle }: RappelAPrevoir, maintenant: Date): string[] {
  const estFutur = new Date(rappel.scheduledAt) > maintenant;
  let courante = estFutur ? rappel.scheduledAt : regle ? prochaineOccurrence(rappel.scheduledAt, regle, maintenant) : null;

  const occurrences: string[] = [];
  // Une occurrence reportée sonne une fois : la série reprend quand l'appli la réconcilie
  const limite = regle && rappel.status !== 'SNOOZED' ? MAX_OCCURRENCES_REPETEES : 1;
  while (courante && occurrences.length < limite) {
    occurrences.push(courante);
    courante = regle ? prochaineOccurrence(courante, regle) : null;
  }
  return occurrences;
}

/** Son niveau, et s'il insiste (Haute, fiche 032). */
function niveauEtInsistance(
  rappel: Rappel,
  instant: Date,
  heuresCalmes: HeuresCalmes,
  parDefaut: NiveauxParDefaut
): { level: NiveauNotif; insists?: boolean } {
  const level = niveauDuRappel(rappel, instant, heuresCalmes, parDefaut);
  return insiste(rappel.priority, level) ? { level, insists: true } : { level };
}

/** Le niveau d'un rappel : celui choisi pour lui, ou sa priorité et les réglages (fiche 023). */
function niveauDuRappel(rappel: Rappel, instant: Date, heuresCalmes: HeuresCalmes, parDefaut: NiveauxParDefaut) {
  return niveauNotifPour({ moment: 'reminder', priority: rappel.priority, instant, heuresCalmes, choisi: rappel.alertLevel, parDefaut });
}

function corpsDe(rappel: Rappel, language: LangueAppli): string {
  if (rappel.status !== 'SNOOZED') return rappel.notes ?? translate(language, 'reminderNotif.default');
  return rappel.notes
    ? translate(language, 'reminderNotif.snoozedNotes', { notes: rappel.notes })
    : translate(language, 'reminderNotif.snoozed');
}

/**
 * Les répétitions d'un rappel à confirmer : après son occurrence actuelle (même passée, pour que
 * les répétitions survivent à la synchro suivante) et après la suivante. Elles s'arrêtent quand le
 * rappel est fait ou reporté, car il quitte alors les actifs, ou passe à sa nouvelle heure.
 */
function repetitionsConfirmation(
  element: RappelAPrevoir,
  maintenant: Date,
  language: LangueAppli,
  heuresCalmes: HeuresCalmes,
  parDefaut: NiveauxParDefaut
): NotifRappelPrevue[] {
  if (!element.rappel.requiresConfirmation) return [];
  const ancres = new Set([new Date(element.rappel.scheduledAt).getTime()]);
  const suivante = occurrencesDe(element, maintenant)[0];
  if (suivante) ancres.add(new Date(suivante).getTime());

  const repetitions: NotifRappelPrevue[] = [];
  for (const ancre of ancres) {
    if (Number.isNaN(ancre)) continue;
    for (let tour = 1; tour <= REPETITIONS_CONFIRMATION; tour++) {
      const scheduledAt = new Date(ancre + tour * INTERVALLE_CONFIRMATION_MINUTES * 60 * 1000);
      if (scheduledAt <= maintenant) continue;
      repetitions.push({
        identifier: `${PREFIXE_ID_RAPPEL}${element.rappel.id}-${ancre}-r${tour}`,
        reminderId: element.rappel.id,
        title: element.rappel.title,
        ...(element.rappel.color ? { color: element.rappel.color } : {}),
        body: translate(language, 'reminderNotif.confirmAgain'),
        scheduledAt,
        ...niveauEtInsistance(element.rappel, scheduledAt, heuresCalmes, parDefaut),
      });
    }
  }
  return repetitions;
}

export function prevoirNotifsRappels(
  elements: RappelAPrevoir[],
  maintenant: Date,
  language: LangueAppli = 'fr',
  heuresCalmes: HeuresCalmes = HEURES_CALMES_DEFAUT,
  parDefaut: NiveauxParDefaut = NIVEAUX_PAR_DEFAUT_DE_BASE
): NotifRappelPrevue[] {
  // Un rappel « Sans sonnerie » (fiche 063) garde son heure, mais rien n'est prévu sur le téléphone
  const actifs = elements.filter(({ rappel }) => STATUTS_ACTIFS.includes(rappel.status) && !rappel.deletedAt && !sansSonnerie(rappel));
  const prevues = actifs
    .flatMap(element =>
      occurrencesDe(element, maintenant).map(occurrence => {
        const scheduledAt = new Date(occurrence);
        return {
          identifier: `${PREFIXE_ID_RAPPEL}${element.rappel.id}-${scheduledAt.getTime()}`,
          reminderId: element.rappel.id,
          title: element.rappel.title,
          ...(element.rappel.color ? { color: element.rappel.color } : {}),
          body: corpsDe(element.rappel, language),
          scheduledAt,
          ...niveauEtInsistance(element.rappel, scheduledAt, heuresCalmes, parDefaut),
        };
      })
    )
    .sort((a, b) => a.scheduledAt.getTime() - b.scheduledAt.getTime())
    .slice(0, MAX_RAPPELS_PREVUS);

  // Les répétitions prennent les places restantes : elles ne poussent jamais un rappel hors du téléphone
  const repetitions = actifs
    .flatMap(element => repetitionsConfirmation(element, maintenant, language, heuresCalmes, parDefaut))
    .sort((a, b) => a.scheduledAt.getTime() - b.scheduledAt.getTime())
    .slice(0, MAX_RAPPELS_PREVUS - prevues.length);
  return [...prevues, ...repetitions];
}

/** La catégorie des notifications de rappel et de leurs boutons. Ni « : » ni « - » dans la catégorie. */
export const ID_CATEGORIE_RAPPEL = 'reminder_actions';
export const ACTION_RAPPEL_FAIT = 'complete';
export const ACTION_RAPPEL_REPORT = 'snooze_1h';
export const ACTION_RAPPEL_REPORT_MINUTES = 60;
/** Le bouton « Fait » d'une étape qui sonne (fiche 069). */
export const ID_CATEGORIE_ETAPE = 'step_actions';
export const ACTION_ETAPE_FAITE = 'step_done';
export const ACTION_ETAPE_PLUS_TARD = 'step_later';
/** La tâche de fond qui reçoit les touches sur les boutons sous Android, même l'appli fermée. */
export const TACHE_ACTIONS_RAPPEL = 'junix-pulse-reminder-action';

export type ActionNotifRappel = 'complete' | 'snooze' | 'habitDone' | 'stepDone' | 'stepLater' | 'open';

/** Ce que demande une réponse : un bouton de la notification, ou une simple touche qui ouvre l'appli. */
export function actionNotifPour(idAction: string): ActionNotifRappel {
  if (idAction === ACTION_RAPPEL_FAIT) return 'complete';
  if (idAction === ACTION_RAPPEL_REPORT) return 'snooze';
  if (idAction === ACTION_HABITUDE_FAITE) return 'habitDone';
  if (idAction === ACTION_ETAPE_FAITE) return 'stepDone';
  if (idAction === ACTION_ETAPE_PLUS_TARD) return 'stepLater';
  return 'open';
}

/** Où mène une notification touchée, ou null quand ouvrir l'appli suffit. Les clés de `data` restent : elles sont rangées dans les notifications prévues. */
export function routeNotif(data: Record<string, unknown> | null | undefined): string | null {
  if (typeof data?.reminderId === 'string') return `/reminders/${data.reminderId}`;
  // Une échéance ou un moment (fiche 011) : son propre écran
  if (data?.type === 'TASK' && typeof data.taskId === 'string') return `/tasks/${data.taskId}`;
  if (data?.type === 'EVENT' && typeof data.eventId === 'string') return `/events/${data.eventId}`;
  // L'étape d'un rappel (fiche 069) : la page de ce rappel
  if (typeof data?.stepReminderId === 'string') return `/reminders/${data.stepReminderId}`;
  if (data?.type === 'HABIT' && typeof data.habitId === 'string') return `/habits/${data.habitId}`;
  // Le bilan du jour ouvre la revue du jour, où il reste toujours à lire
  if (data?.type === 'DAILY_RECAP') return '/review?period=day';
  // Une sauvegarde automatique ratée : ses réglages, pour choisir de nouveau le dossier ou réessayer
  if (data?.type === 'AUTO_BACKUP_FAILED') return '/settings?section=data';
  return null;
}
