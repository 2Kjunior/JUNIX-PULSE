/**
 * La force d'une notification : discrète, normale ou alarme (étude 001, 6-B et 12.6 ; fiches 011 et 023).
 * Dans l'ordre :
 * 1. le niveau que la personne a choisi pour cet élément, s'il y en a un (« Auto » n'en choisit aucun) ;
 * 2. sinon sa priorité (fiche 032, étude 16.8) : Urgente est toujours une alarme, Basse est discrète ;
 *    Normale et Haute prennent le niveau par défaut de la famille (réglages ; normal au début), décalé
 *    d'un cran par la sorte d'un moment (un deuil reste discret, partir en voyage est une alarme). La
 *    veille d'une échéance est un cran sous son jour ;
 * 3. la nuit, tout descend d'un cran, sauf l'alarme.
 * Pur : ni téléphone ni base de données, donc chaque cas est testé. Un nouveau critère se range ici.
 */

import type { NiveauAlerte, NiveauChoisi, SorteMoment, PrioriteRappel } from '../entities';
import { NIVEAUX_ALERTE, NIVEAU_SANS_SONNERIE } from '../enums';
import { DECALAGE_ALERTE_SORTES } from './regles-sortes-moments';

export type NiveauNotif = NiveauAlerte;

/** Du plus calme au plus fort : un niveau de plus ou de moins, c'est un cran dans cette liste. */
export const NIVEAUX_NOTIF: readonly NiveauNotif[] = NIVEAUX_ALERTE;

/** Ce qui sonne : un rappel, une échéance (la veille, le jour même), un moment (avant lui, l'heure de partir). */
export type MomentNotif = 'reminder' | 'taskEve' | 'taskDay' | 'momentBefore' | 'momentLeave' | 'momentStep' | 'habit';

/** Le niveau de chaque moment avant les critères, avec les réglages par défaut. La veille d'une échéance informe seulement. */
export const NIVEAUX_DE_BASE: Readonly<Record<MomentNotif, NiveauNotif>> = {
  reminder: 'normal',
  taskEve: 'discreet',
  taskDay: 'normal',
  momentBefore: 'normal',
  momentLeave: 'normal',
  momentStep: 'normal',
  habit: 'normal',
};

// ─── Le niveau par défaut de chaque famille, dans les réglages (fiche 023) ─────────────────

/** Les familles dont les réglages choisissent le niveau par défaut. */
export const FAMILLES_ALERTE = ['reminder', 'deadline', 'moment', 'habit'] as const;
export type FamilleAlerte = (typeof FAMILLES_ALERTE)[number];
export type NiveauxParDefaut = Readonly<Record<FamilleAlerte, NiveauNotif>>;

export const NIVEAUX_PAR_DEFAUT_DE_BASE: NiveauxParDefaut = { reminder: 'normal', deadline: 'normal', moment: 'normal', habit: 'normal' };

export function familleAlerteDe(moment: MomentNotif): FamilleAlerte {
  switch (moment) {
    case 'taskEve':
    case 'taskDay':
      return 'deadline';
    case 'momentBefore':
    case 'momentLeave':
    case 'momentStep':
      return 'moment';
    default:
      return moment;
  }
}

function estNiveau(valeur: unknown): valeur is NiveauNotif {
  return NIVEAUX_NOTIF.includes(valeur as NiveauNotif);
}

/**
 * Les niveaux par défaut gardés dans les réglages sous la forme « reminder=normal;deadline=alarm… ».
 * Ce qui manque ou n'est pas connu garde son défaut : des réglages rangés avant (ou par une autre
 * version) se lisent toujours.
 */
export function niveauxParDefautDe(texte: string | null | undefined): NiveauxParDefaut {
  const parDefaut: Record<FamilleAlerte, NiveauNotif> = { ...NIVEAUX_PAR_DEFAUT_DE_BASE };
  for (const paire of (texte ?? '').split(';')) {
    const [famille, niveau] = paire.split('=').map(partie => partie.trim());
    if ((FAMILLES_ALERTE as readonly string[]).includes(famille) && estNiveau(niveau)) parDefaut[famille as FamilleAlerte] = niveau;
  }
  return parDefaut;
}

export function texteNiveauxParDefaut(parDefaut: NiveauxParDefaut): string {
  return FAMILLES_ALERTE.map(famille => `${famille}=${parDefaut[famille]}`).join(';');
}

// ─── La nuit ──────────────────────────────────────────────────────────────────────────────

/** La nuit, en heures entières de l'horloge du téléphone. Le même début et la même fin : pas de nuit. */
export interface HeuresCalmes {
  heureDebut: number;
  heureFin: number;
}

export const HEURES_CALMES_DEFAUT: HeuresCalmes = { heureDebut: 22, heureFin: 7 };

/** La nuit choisie dans les réglages, ou celle par défaut pour des réglages rangés avant qu'elle existe. */
export function heuresCalmesDe(reglages: { quietHoursStart?: number; quietHoursEnd?: number }): HeuresCalmes {
  return {
    heureDebut: reglages.quietHoursStart ?? HEURES_CALMES_DEFAUT.heureDebut,
    heureFin: reglages.quietHoursEnd ?? HEURES_CALMES_DEFAUT.heureFin,
  };
}

export function heureCalme(instant: Date, calme: HeuresCalmes): boolean {
  const { heureDebut, heureFin } = calme;
  if (heureDebut === heureFin) return false;
  const heure = instant.getHours();
  // De 22 à 7 passe minuit ; de 1 à 6, non
  return heureDebut > heureFin ? heure >= heureDebut || heure < heureFin : heure >= heureDebut && heure < heureFin;
}

// ─── Le niveau d'une notification ────────────────────────────────────────────────────────

export interface EntreeNiveauNotif {
  moment: MomentNotif;
  priority?: PrioriteRappel;
  instant: Date;
  heuresCalmes?: HeuresCalmes;
  /** Le niveau choisi pour cet élément ; null ou absent, c'est « Auto ». « Sans sonnerie » n'arrive jamais ici. */
  choisi?: NiveauChoisi | null;
  /** La sorte du moment, pour momentBefore et momentLeave. */
  momentKind?: SorteMoment;
  /** Le niveau par défaut de chaque famille, pris des réglages. */
  parDefaut?: NiveauxParDefaut;
}

const cran = (index: number, sens: number) => Math.min(Math.max(index + sens, 0), NIVEAUX_NOTIF.length - 1);

export function niveauNotifPour({
  moment,
  priority,
  instant,
  heuresCalmes = HEURES_CALMES_DEFAUT,
  choisi,
  momentKind,
  parDefaut = NIVEAUX_PAR_DEFAUT_DE_BASE,
}: EntreeNiveauNotif): NiveauNotif {
  const plusFort = NIVEAUX_NOTIF.length - 1;
  let index: number;
  if (choisi && estNiveau(choisi)) {
    index = NIVEAUX_NOTIF.indexOf(choisi);
  } else {
    if (priority === 'URGENT') {
      // Urgente sonne en alarme, quelles que soient la famille et la sorte (fiche 032)
      index = plusFort;
    } else if (priority === 'LOW') {
      index = 0;
    } else {
      index = NIVEAUX_NOTIF.indexOf(parDefaut[familleAlerteDe(moment)]);
      if (momentKind && (moment === 'momentBefore' || moment === 'momentLeave')) {
        const decalage = DECALAGE_ALERTE_SORTES[momentKind];
        index = cran(index, moment === 'momentLeave' ? decalage.depart : decalage.avant);
      }
    }
    // La veille d'une échéance informe seulement : un cran sous le jour même
    if (moment === 'taskEve') index = cran(index, -1);
  }
  // La nuit, tout descend d'un niveau, sauf l'alarme
  if (index < plusFort && heureCalme(instant, heuresCalmes)) index = cran(index, -1);
  return NIVEAUX_NOTIF[index];
}

/**
 * Haute sonne au niveau normal mais insiste (fiche 032) : une vibration plus longue, sur des canaux
 * à elle. Une alarme insiste déjà ; une notification discrète jamais.
 */
export function insiste(priority: PrioriteRappel | undefined, niveau: NiveauNotif): boolean {
  return priority === 'HIGH' && niveau === 'normal';
}

/**
 * Si une chose sonne en alarme, pour son réveil sur les cartes (fiches 031 et 033) : un niveau
 * choisi avant la fiche 032 décide ; sinon, Urgente est une alarme.
 */
export function sonneCommeAlarme(element: { alertLevel?: NiveauChoisi | null; priority?: PrioriteRappel }): boolean {
  if (element.alertLevel) return element.alertLevel === 'alarm';
  return element.priority === 'URGENT';
}

/** La sorte de canal Android d'un niveau. Le son coupé, rien ne sonne. */
export type SorteCanalNotif = 'discreet' | 'normal' | 'alarm' | 'silent';

export function canalNotifPour(niveau: NiveauNotif, sonActif: boolean): SorteCanalNotif {
  if (niveau === 'discreet') return 'discreet';
  return sonActif ? niveau : 'silent';
}

/** Le niveau gardé dans une notification ; une notification prévue avant les niveaux était normale. */
export function niveauDe(valeur: unknown): NiveauNotif {
  return estNiveau(valeur) ? valeur : 'normal';
}

/** Un niveau choisi pour un élément, tel qu'il est rangé : null pour « Auto » ou tout inconnu. */
export function niveauChoisiDe(valeur: unknown): NiveauChoisi | null {
  if (valeur === NIVEAU_SANS_SONNERIE) return NIVEAU_SANS_SONNERIE;
  return estNiveau(valeur) ? valeur : null;
}

/** Un élément « Sans sonnerie » (fiche 063) : il garde son heure, mais aucune notification n'est prévue. */
export function sansSonnerie(element: { alertLevel?: NiveauChoisi | null }): boolean {
  return element.alertLevel === NIVEAU_SANS_SONNERIE;
}
