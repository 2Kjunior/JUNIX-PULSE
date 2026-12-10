/**
 * Les réglages du Planning (étude 001, 12.8 ; fiches 028 et 029), gardés en un court texte JSON
 * dans la ligne des réglages et lus strictement : une valeur absente, ancienne ou abîmée revient
 * à celle par défaut. Leurs noms (openView, weekStart, dragStep) restent : ils sont rangés.
 *  - le pas d'un déplacement : choisi dans les Paramètres ;
 *  - la vue d'ouverture : la dernière utilisée, gardée par le Planning lui-même ;
 *  - le premier jour de la semaine : plus lu ici ; il suit la langue (debutSemaineDe).
 */
import type { DebutSemaine } from './regles-deplacement-planning';

export const VUES_PLANNING = ['agenda', 'timetable', 'week', 'month'] as const;
export type VuePlanning = (typeof VUES_PLANNING)[number];

/** Les pas dont une carte peut se déplacer, en minutes. */
export const PAS_DEPLACEMENT = [5, 10, 15, 30] as const;
export type PasDeplacement = (typeof PAS_DEPLACEMENT)[number];

export interface PrefsPlanning {
  openView: VuePlanning;
  weekStart: DebutSemaine;
  dragStep: PasDeplacement;
}

/** Ce que faisait le Planning avant ces réglages : la liste, le lundi, un quart d'heure. */
export const PREFS_PLANNING_DEFAUT: Readonly<PrefsPlanning> = { openView: 'agenda', weekStart: 1, dragStep: 15 };

/** Les réglages lus depuis leur texte ; chaque valeur vérifiée à part. */
export function prefsPlanningDe(texte: string | null | undefined): PrefsPlanning {
  let brut: Record<string, unknown> = {};
  if (texte) {
    try {
      const lu: unknown = JSON.parse(texte);
      if (lu && typeof lu === 'object' && !Array.isArray(lu)) brut = lu as Record<string, unknown>;
    } catch {
      brut = {};
    }
  }
  const openView = (VUES_PLANNING as readonly unknown[]).includes(brut.openView) ? (brut.openView as VuePlanning) : PREFS_PLANNING_DEFAUT.openView;
  const weekStart = brut.weekStart === 0 || brut.weekStart === 1 ? brut.weekStart : PREFS_PLANNING_DEFAUT.weekStart;
  const dragStep = (PAS_DEPLACEMENT as readonly unknown[]).includes(brut.dragStep) ? (brut.dragStep as PasDeplacement) : PREFS_PLANNING_DEFAUT.dragStep;
  return { openView, weekStart, dragStep };
}

/** Les réglages en texte, tel que rangé dans la ligne des réglages. */
export function textePrefsPlanning(prefs: PrefsPlanning): string {
  return JSON.stringify({ openView: prefs.openView, weekStart: prefs.weekStart, dragStep: prefs.dragStep });
}

/**
 * Le premier jour de la semaine selon la langue de l'appli (fiche 029) : la langue le dit
 * (date-fns : 1 en français, 0 en anglais américain) ; tout le reste est pris pour lundi.
 */
export function debutSemaineDe(selonLangue: number | undefined): DebutSemaine {
  return selonLangue === 0 ? 0 : 1;
}
