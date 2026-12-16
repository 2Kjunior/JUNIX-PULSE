/**
 * « Changer en… » (fiche 064 c) : une chose enregistrée change de sorte. C'est la même chose (le
 * même identifiant) qui passe d'une table à l'autre : un « À faire » devient un rappel ou un
 * moment, un rappel un « À faire » ou un moment, un moment un « À faire » ou un rappel.
 *
 * Deux exceptions :
 * - une chose **faite** garde sa sorte (on la rouvre d'abord) ;
 * - un **rappel qui se répète** ne devient pas encore un moment : les moments répétés arrivent
 *   avec la fiche 076, et sa répétition se perdrait (question B).
 *
 * Avant d'enregistrer, le formulaire dit ce qui est gardé, ce qui se perd et ce qui reste à choisir.
 */

import type { SorteElement } from '../entities';
import { REPONSES_QUAND, reponsesPermises, type ReponseQuand } from './regles-formulaire-unique';

/** Ce qui compte, pour savoir ce qu'une chose peut devenir. */
export interface EtatDeLaChose {
  /** Faite (une tâche ou un rappel cochés) : elle garde sa sorte. */
  fait: boolean;
  /** Un rappel qui se répète. */
  repete: boolean;
}

const SORTES: readonly SorteElement[] = ['task', 'reminder', 'event'];

/** Les réponses à « Quand ? » en modifiant : toutes, sauf les deux exceptions. */
export function reponsesEnModifiant(sorte: SorteElement, etat: EtatDeLaChose): ReponseQuand[] {
  if (etat.fait) return reponsesPermises(sorte);
  if (sorte === 'reminder' && etat.repete) return REPONSES_QUAND.filter(reponse => reponse !== 'range');
  return [...REPONSES_QUAND];
}

/** Pourquoi des réponses restent estompées en modifiant ; null : aucune ne l'est. */
export function raisonDuVerrou(sorte: SorteElement, etat: EtatDeLaChose): 'done' | 'repeating' | null {
  if (etat.fait) return 'done';
  if (sorte === 'reminder' && etat.repete) return 'repeating';
  return null;
}

/** Une case de « À faire | Moment » qu'on peut toucher en modifiant. */
export function famillesEnModifiant(sorte: SorteElement, etat: EtatDeLaChose): ('todo' | 'moment')[] {
  const reponses = reponsesEnModifiant(sorte, etat);
  return [
    ...(reponses.some(reponse => reponse !== 'range') ? (['todo'] as const) : []),
    ...(reponses.includes('range') ? (['moment'] as const) : []),
  ];
}

/** Ce que propose le bloc « Changer en… » d'une page : les deux autres sortes ; rien si c'est fait. */
export function sortesProposees(sorte: SorteElement, etat: EtatDeLaChose): { vers: SorteElement; permise: boolean }[] {
  if (etat.fait) return [];
  return SORTES.filter(vers => vers !== sorte).map(vers => ({
    vers,
    permise: !(sorte === 'reminder' && etat.repete && vers === 'event'),
  }));
}

/** La réponse à « Quand ? » qui ouvre le changement vers une sorte. */
export function quandDuChangement(vers: SorteElement, aUnJour: boolean): ReponseQuand {
  if (vers === 'task') return aUnJour ? 'day' : 'none';
  return vers === 'reminder' ? 'time' : 'range';
}

/** Ce qui peut se perdre en changeant (dit dans l'encadré). */
export type Perte = 'time' | 'times' | 'end' | 'ringing' | 'repeat' | 'action' | 'confirm' | 'momentKind' | 'availability' | 'travel';

/** Ce que la chose avait, pour dire seulement ce qu'elle perd vraiment. */
export interface CeQuElleAvait {
  sonne: boolean;
  repete: boolean;
  /** Une action « Appeler… », « Envoyer un message… ». */
  action: boolean;
  aConfirmer: boolean;
  /** Une sorte de moment autre que « Autre » (Anniversaire…). */
  sorteMoment: boolean;
  /** « Partir … min avant ». */
  trajet: boolean;
}

export function pertesDuChangement(depuis: SorteElement, vers: SorteElement, avait: CeQuElleAvait): Perte[] {
  const si = (condition: boolean, perte: Perte): Perte[] => (condition ? [perte] : []);
  if (depuis === vers || depuis === 'task') return [];
  if (depuis === 'reminder') {
    const commun = [...si(avait.action, 'action'), ...si(avait.aConfirmer, 'confirm')];
    // Un rappel répété ne devient pas un moment : sa répétition ne se perd qu'en « À faire »
    if (vers === 'task') return ['time', ...si(avait.sonne, 'ringing'), ...si(avait.repete, 'repeat'), ...commun];
    return commun;
  }
  // Un moment
  return [vers === 'task' ? 'times' : 'end', ...si(avait.sorteMoment, 'momentKind'), 'availability', ...si(avait.trajet, 'travel')];
}

/** Ce qui reste à choisir : l'heure d'un nouveau rappel, le début et la fin d'un nouveau moment. */
export function aChoisirDuChangement(depuis: SorteElement, vers: SorteElement): 'time' | 'times' | null {
  if (depuis !== 'task') return null;
  if (vers === 'reminder') return 'time';
  return vers === 'event' ? 'times' : null;
}

/**
 * Les étapes d'une chose qui devient un moment sont gardées, mais la page d'un moment ne les
 * montre qu'avec la fiche 065 : l'encadré le dit (question C).
 */
export function etapesCacheesPourLInstant(vers: SorteElement, etapes: number): boolean {
  return vers === 'event' && etapes > 0;
}
