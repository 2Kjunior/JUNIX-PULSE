/**
 * Les notifications que le téléphone doit garder pour les tâches avec une échéance et pour les
 * moments (étude 001, 12.6 ; fiche 011). Les rappels gardent leur propre règle
 * (reminder-notification-rules).
 * - une tâche avec une échéance : la veille à 18:00 et le jour même à 9:00 ;
 * - un moment : 15 minutes avant son début, et l'heure de partir quand il a un lieu et un temps de
 *   trajet (le « Partir … min avant » du formulaire) ;
 * - une étape (d'un moment, d'un rappel ou d'un « à faire ») à qui on a donné une heure (fiche 069).
 */

import { Evenement, Rappel, Tache } from '../entities';
import { cleParent, parentsDEtapes, type EtapeAHeure } from './regles-etapes-du-jour';
import { translate } from '../../i18n/translate';
import { instantEtape } from './regles-heure-etape';
import type { LangueAppli } from './regles-langue';
import { TONS_SORTES_MOMENTS, sorteMomentDe, type TonMoment } from './regles-sortes-moments';
import {
  NiveauxParDefaut,
  NIVEAUX_PAR_DEFAUT_DE_BASE,
  HEURES_CALMES_DEFAUT,
  NiveauNotif,
  MomentNotif,
  insiste,
  niveauNotifPour,
  sansSonnerie,
  HeuresCalmes,
} from './regles-niveau-notif';
import type { IdCouleur } from '../../constants/themes-couleurs';

export const PREFIXE_ID_ELEMENT = 'item-';
export const HEURE_VEILLE_TACHE = 18;
export const HEURE_JOUR_TACHE = 9;
export const MINUTES_AVANT_MOMENT = 15;
/** Les places sur le téléphone pour ces notifications, les plus proches d'abord ; les rappels gardent les leurs. */
export const MAX_ELEMENTS_PREVUS = 40;
/** Les moments plus lointains sont prévus par une synchro suivante. */
export const HORIZON_MOMENTS_JOURS = 30;

/** REMINDER : seulement l'étape d'un rappel (fiche 069) ; le rappel lui-même a sa propre règle. */
export type TypeNotifElement = 'TASK' | 'EVENT' | 'REMINDER';

export interface NotifElementPrevue {
  identifier: string;
  itemType: TypeNotifElement;
  itemId: string;
  /** L'étape qui sonne (fiche 069) : son bouton « Fait » la coche. */
  stepId?: string;
  moment: MomentNotif;
  title: string;
  body: string;
  scheduledAt: Date;
  level: NiveauNotif;
  /** Le ton d'un moment (festif, neutre, sobre) : le son de sa notification le suit (fiche 031). */
  tone?: TonMoment;
  /** Haute : elle insiste, avec une vibration plus longue (fiche 032). */
  insists?: boolean;
  /** La couleur choisie pour sa carte (fiche 043) : la notification la prend. */
  color?: IdCouleur;
}

export interface EntreePlanElements {
  taches: readonly Tache[];
  evenements: readonly Evenement[];
  /** Les étapes pas encore faites qui ont une heure (fiche 069). */
  etapes?: readonly EtapeAHeure[];
  /** Les rappels, pour leurs étapes seulement. */
  rappels?: readonly Rappel[];
  maintenant: Date;
  language?: LangueAppli;
  heuresCalmes?: HeuresCalmes;
  /** Le niveau par défaut de chaque famille, pris des réglages (fiche 023). */
  niveauxParDefaut?: NiveauxParDefaut;
}

const MINUTE = 60 * 1000;

/** Un jour 'AAAA-MM-JJ' à une heure de l'horloge du téléphone, ou null pour une date qui ne se lit pas. */
function jourA(aaaammjj: string, heure: number, decalageJours = 0): Date | null {
  const trouve = /^(\d{4})-(\d{2})-(\d{2})$/.exec(aaaammjj);
  if (!trouve) return null;
  return new Date(Number(trouve[1]), Number(trouve[2]) - 1, Number(trouve[3]) + decalageJours, heure, 0, 0, 0);
}

function horloge(date: Date): string {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

export function prevoirNotifsElements({
  taches,
  evenements,
  etapes = [],
  rappels = [],
  maintenant,
  language = 'fr',
  heuresCalmes = HEURES_CALMES_DEFAUT,
  niveauxParDefaut = NIVEAUX_PAR_DEFAUT_DE_BASE,
}: EntreePlanElements): NotifElementPrevue[] {
  const prevues: NotifElementPrevue[] = [];
  const ajouter = (
    element: Omit<NotifElementPrevue, 'identifier' | 'level' | 'tone' | 'insists'>,
    priority?: Tache['priority'],
    // Un moment : sa sorte et le niveau choisi pour lui (fiche 023)
    moment?: Pick<Evenement, 'momentKind' | 'alertLevel'>
  ) => {
    if (element.scheduledAt <= maintenant) return;
    const level = niveauNotifPour({
      moment: element.moment,
      priority,
      instant: element.scheduledAt,
      heuresCalmes,
      parDefaut: niveauxParDefaut,
      choisi: moment?.alertLevel,
      momentKind: moment?.momentKind,
    });
    prevues.push({
      ...element,
      // L'heure est dans l'identifiant : une nouvelle date donne une nouvelle notification, et l'ancienne est annulée
      identifier: `${PREFIXE_ID_ELEMENT}${element.itemType.toLowerCase()}-${element.stepId ?? element.itemId}-${element.moment}-${element.scheduledAt.getTime()}`,
      level,
      ...(element.itemType === 'EVENT' ? { tone: TONS_SORTES_MOMENTS[sorteMomentDe(moment?.momentKind)] } : {}),
      ...(insiste(priority, level) ? { insists: true } : {}),
    });
  };

  for (const tache of taches) {
    if (tache.deletedAt || tache.status === 'COMPLETED' || !tache.dueDate) continue;
    const base = { itemType: 'TASK' as const, itemId: tache.id, title: tache.title, ...(tache.color ? { color: tache.color } : {}) };
    const veille = jourA(tache.dueDate, HEURE_VEILLE_TACHE, -1);
    const jour = jourA(tache.dueDate, HEURE_JOUR_TACHE);
    if (veille) ajouter({ ...base, moment: 'taskEve', scheduledAt: veille, body: translate(language, 'itemNotif.taskEve') }, tache.priority);
    if (jour) ajouter({ ...base, moment: 'taskDay', scheduledAt: jour, body: translate(language, 'itemNotif.taskDay') }, tache.priority);
  }

  const horizon = maintenant.getTime() + HORIZON_MOMENTS_JOURS * 24 * 60 * MINUTE;
  for (const evenement of evenements) {
    const debut = new Date(evenement.startAt);
    // Un moment « Sans sonnerie » (fiche 063) garde sa place dans le Planning, sans aucune notification
    if (evenement.deletedAt || sansSonnerie(evenement) || Number.isNaN(debut.getTime()) || debut.getTime() > horizon) continue;
    const base = { itemType: 'EVENT' as const, itemId: evenement.id, title: evenement.title, ...(evenement.color ? { color: evenement.color } : {}) };
    const lieu = evenement.location?.trim() ?? '';
    const trajet = evenement.travelBufferMinutes ?? 0;
    const partir = lieu !== '' && trajet > 0;
    if (partir) {
      ajouter({
        ...base,
        moment: 'momentLeave',
        scheduledAt: new Date(debut.getTime() - trajet * MINUTE),
        body: translate(language, 'itemNotif.momentLeave', { place: lieu, time: horloge(debut) }),
      }, evenement.priority, evenement);
    }
    // Partir prévient déjà aussi tôt, ou plus tôt : un second avis ne ferait que le répéter
    if (!partir || trajet < MINUTES_AVANT_MOMENT) {
      ajouter({
        ...base,
        moment: 'momentBefore',
        scheduledAt: new Date(debut.getTime() - MINUTES_AVANT_MOMENT * MINUTE),
        body: translate(language, 'itemNotif.momentBefore', { time: horloge(debut) }),
      }, evenement.priority, evenement);
    }
  }

  const parents = parentsDEtapes(evenements, rappels, taches);
  const tachesParId = new Map(taches.map(tache => [tache.id, tache]));
  const momentsParId = new Map(evenements.map(evenement => [evenement.id, evenement]));
  const rappelsParId = new Map(rappels.map(rappel => [rappel.id, rappel]));
  for (const etape of etapes) {
    const parent = parents.get(cleParent(etape.sorte, etape.idParent));
    if (!parent) continue;
    const instant = instantEtape(etape.heure, parent.bornes);
    if (!instant || instant.getTime() > horizon) continue;
    const moment = parent.sorte === 'event' ? momentsParId.get(parent.id) : undefined;
    const rappel = parent.sorte === 'reminder' ? rappelsParId.get(parent.id) : undefined;
    const tache = parent.sorte === 'task' ? tachesParId.get(parent.id) : undefined;
    const porteur = moment ?? rappel ?? tache!;
    const sonnerie = moment ?? rappel;
    // Une heure donnée à une étape sonne même si la chose est « Sans sonnerie » : on l'a demandée
    ajouter({
      itemType: moment ? 'EVENT' : rappel ? 'REMINDER' : 'TASK',
      itemId: parent.id,
      stepId: etape.id,
      moment: 'momentStep',
      scheduledAt: instant,
      title: etape.titre,
      body: parent.titre,
      ...(porteur.color ? { color: porteur.color } : {}),
    }, porteur.priority, { momentKind: moment?.momentKind, alertLevel: !sonnerie || sansSonnerie(sonnerie) ? undefined : sonnerie.alertLevel });
  }

  return prevues.sort((a, b) => a.scheduledAt.getTime() - b.scheduledAt.getTime()).slice(0, MAX_ELEMENTS_PREVUS);
}
