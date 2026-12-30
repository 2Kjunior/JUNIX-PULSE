/**
 * L'onglet unique « À faire » (étude 001, 12.10 n° 4 et section 14 ; fiche 015) : les rappels (avec
 * une alerte) et les tâches (sans) dans une seule liste, filtrée en haut et triée par moment.
 * Pur : une section ou un filtre ajouté demain, c'est une ligne ici et son test.
 */

import type { Evenement, Rappel, PrioriteRappel, SorteMoment, Tache } from '../entities';
import type { BornesMoment, HeureEtape } from './regles-heure-etape';
import { sansSonnerie, sonneCommeAlarme } from './regles-niveau-notif';
import type { IdCouleur } from '../../constants/themes-couleurs';

export type FiltreAFaire = 'all' | 'alert' | 'noAlert';
export const FILTRES_A_FAIRE: readonly FiltreAFaire[] = ['all', 'alert', 'noAlert'];

export type IdSectionAFaire = 'overdue' | 'today' | 'tomorrow' | 'later' | 'noDate' | 'done';
export const ORDRE_SECTIONS_A_FAIRE: readonly IdSectionAFaire[] = ['overdue', 'today', 'tomorrow', 'later', 'noDate', 'done'];

/** Les choses faites qui restent en vue, les plus récentes d'abord. */
export const MAX_FAITS_AFFICHES = 15;

const POIDS_PRIORITE: Readonly<Record<PrioriteRappel, number>> = { URGENT: 0, HIGH: 1, NORMAL: 2, LOW: 3 };

/** Une ligne à cocher sous une chose : une étape, ou quelque chose à préparer. */
export interface LigneAFaire {
  id: string;
  titre: string;
  faite: boolean;
  /** Sur un moment : quand elle sonne (fiche 069). */
  heure?: HeureEtape;
  /** Ce qu'elle contient, quand elle a des sous-étapes (fiche 065 b). */
  sous?: { faites: number; total: number };
}

export interface EntreeAFaire {
  sorte: 'task' | 'reminder' | 'event';
  id: string;
  title: string;
  /** Un rappel : quand il sonne. Une tâche : son jour prévu, sinon son échéance (à midi). */
  quand: Date | null;
  /** Une tâche compte par son jour, un rappel par son heure. */
  jourSeul: boolean;
  fait: boolean;
  faitLe?: string;
  priority: PrioriteRappel;
  idsEtiquettes: readonly string[];
  /** Un rappel réglé pour sonner en Alarme (fiche 031) : sa carte montre le réveil. */
  alarme?: boolean;
  /** Un rappel « Sans sonnerie » (fiche 064) : sa carte montre la cloche barrée. */
  sansSonnerie?: boolean;
  /** Une tâche : le temps prévu pour la faire et son temps de Focus jusqu'ici (fiche 033). */
  estimatedMinutes?: number;
  focusMinutes?: number;
  /** La couleur choisie pour sa carte (fiche 043). */
  color?: IdCouleur;
  /** Un rappel qui se répète : il ne devient pas encore un moment (fiche 064 c). */
  repete?: boolean;
  /** Ses étapes, à déplier sous sa carte (fiche 068). */
  etapes?: readonly LigneAFaire[];
  /** Un moment : sa sorte, pour sa couleur. */
  sorteMoment?: SorteMoment;
  /** Un moment ou un rappel : son début et sa fin, pour l'heure de ses étapes (fiche 069). */
  bornes?: BornesMoment;
}

export interface SectionAFaire {
  id: IdSectionAFaire;
  entrees: EntreeAFaire[];
}

/** Le filtre demandé par un lien (« ?filter=alert »), ou tout. */
export function filtreDuParametre(valeur?: string | string[]): FiltreAFaire {
  const texte = Array.isArray(valeur) ? valeur[0] : valeur;
  return FILTRES_A_FAIRE.includes(texte as FiltreAFaire) ? (texte as FiltreAFaire) : 'all';
}

function midiDe(aaaammjj: string): Date | null {
  const trouve = /^(\d{4})-(\d{2})-(\d{2})/.exec(aaaammjj);
  return trouve ? new Date(Number(trouve[1]), Number(trouve[2]) - 1, Number(trouve[3]), 12, 0, 0, 0) : null;
}

export function entreeDeTache(tache: Tache, idsEtiquettes: readonly string[] = []): EntreeAFaire {
  const jour = tache.scheduledDate ?? tache.dueDate;
  return {
    sorte: 'task',
    id: tache.id,
    title: tache.title,
    quand: jour ? midiDe(jour) : null,
    jourSeul: true,
    fait: tache.status === 'COMPLETED',
    faitLe: tache.completedAt,
    priority: tache.priority,
    estimatedMinutes: tache.estimatedMinutes,
    focusMinutes: tache.focusMinutes,
    color: tache.color,
    idsEtiquettes,
  };
}

export function entreeDeRappel(rappel: Rappel, idsEtiquettes: readonly string[] = []): EntreeAFaire {
  const quand = new Date(rappel.scheduledAt);
  return {
    sorte: 'reminder',
    id: rappel.id,
    title: rappel.title,
    quand: Number.isNaN(quand.getTime()) ? null : quand,
    jourSeul: false,
    fait: rappel.status === 'COMPLETED',
    bornes: { startAt: rappel.scheduledAt, endAt: rappel.scheduledAt },
    faitLe: rappel.completedAt,
    priority: rappel.priority,
    alarme: sonneCommeAlarme(rappel),
    sansSonnerie: sansSonnerie(rappel),
    color: rappel.color,
    idsEtiquettes,
    ...(rappel.recurrenceRuleId ? { repete: true } : {}),
  };
}

/**
 * Un moment n'entre dans « À faire » que s'il lui reste des choses à préparer, et il en sort quand
 * il est passé (fiche 068) : préparer après coup ne sert plus.
 */
export function entreeDeMoment(
  moment: Evenement,
  etapes: readonly LigneAFaire[],
  maintenant: Date,
  idsEtiquettes: readonly string[] = []
): EntreeAFaire | null {
  const fin = new Date(moment.endAt);
  if (!etapes.some(etape => !etape.faite) || !(fin > maintenant)) return null;
  return {
    sorte: 'event',
    id: moment.id,
    title: moment.title,
    quand: new Date(moment.startAt),
    jourSeul: false,
    fait: false,
    priority: moment.priority ?? 'NORMAL',
    color: moment.color,
    sorteMoment: moment.momentKind,
    bornes: { startAt: moment.startAt, endAt: moment.endAt },
    etapes,
    idsEtiquettes,
  };
}

function debutJour(date: Date, plusJours = 0): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + plusJours);
}

function correspond(entree: EntreeAFaire, filtre: FiltreAFaire): boolean {
  return filtre === 'all' || (filtre === 'alert') === (entree.sorte === 'reminder');
}

function sectionDe(entree: EntreeAFaire, maintenant: Date): IdSectionAFaire {
  if (entree.fait) return 'done';
  if (!entree.quand) return 'noDate';
  // Un moment commencé n'est pas « en retard » : il est en cours
  if (entree.sorte === 'event' && entree.quand < maintenant) return 'today';
  const enRetard = entree.jourSeul ? entree.quand < debutJour(maintenant) : entree.quand < maintenant;
  if (enRetard) return 'overdue';
  if (entree.quand < debutJour(maintenant, 1)) return 'today';
  if (entree.quand < debutJour(maintenant, 2)) return 'tomorrow';
  return 'later';
}

/** Les sections à montrer, dans l'ordre, sans les vides. */
export function sectionsAFaire(
  entrees: readonly EntreeAFaire[],
  filtre: FiltreAFaire,
  maintenant: Date,
  idEtiquette: string | null = null
): SectionAFaire[] {
  const groupes = new Map<IdSectionAFaire, EntreeAFaire[]>(ORDRE_SECTIONS_A_FAIRE.map(id => [id, []]));
  for (const entree of entrees) {
    if (!correspond(entree, filtre) || (idEtiquette && !entree.idsEtiquettes.includes(idEtiquette))) continue;
    groupes.get(sectionDe(entree, maintenant))?.push(entree);
  }
  const parHeure = (a: EntreeAFaire, b: EntreeAFaire) =>
    (a.quand?.getTime() ?? Infinity) - (b.quand?.getTime() ?? Infinity) || POIDS_PRIORITE[a.priority] - POIDS_PRIORITE[b.priority];
  return ORDRE_SECTIONS_A_FAIRE.map(id => {
    const liste = groupes.get(id) ?? [];
    const triees =
      id === 'done'
        ? [...liste].sort((a, b) => (b.faitLe ?? '').localeCompare(a.faitLe ?? '')).slice(0, MAX_FAITS_AFFICHES)
        : id === 'noDate'
          ? [...liste].sort((a, b) => POIDS_PRIORITE[a.priority] - POIDS_PRIORITE[b.priority])
          : [...liste].sort(parHeure);
    return { id, entrees: triees };
  }).filter(section => section.entrees.length > 0);
}

/** Combien de choses ouvertes compte chaque filtre, pour les nombres en haut. */
export function comptesAFaire(entrees: readonly EntreeAFaire[]): Record<FiltreAFaire, number> {
  const ouvertes = entrees.filter(entree => !entree.fait);
  return {
    all: ouvertes.length,
    alert: ouvertes.filter(entree => entree.sorte === 'reminder').length,
    noAlert: ouvertes.filter(entree => entree.sorte !== 'reminder').length,
  };
}
