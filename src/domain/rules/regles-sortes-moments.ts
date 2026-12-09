/**
 * Les sortes d'un moment (étude 001, 6-C ; fiche 023) : ce que chacune fait à ses notifications,
 * et les mots qui la disent dans une phrase. Pur : les icônes, couleurs et noms vivent dans
 * constants/sortes-moments.ts, rangés par les mêmes ids : TypeScript demande les deux quand une
 * sorte s'ajoute.
 */

import { SORTES_MOMENTS, type SorteMoment } from '../enums';
import type { LangueAppli } from './regles-langue';

export { SORTES_MOMENTS, type SorteMoment };

/** Un moment rangé avant les sortes, ou d'une sorte que cette version ne connaît pas, est « Autre ». */
export const SORTE_MOMENT_DEFAUT: SorteMoment = 'other';

export function sorteMomentDe(valeur: unknown): SorteMoment {
  return (SORTES_MOMENTS as readonly string[]).includes(valeur as string) ? (valeur as SorteMoment) : SORTE_MOMENT_DEFAUT;
}

/** Le ton d'une sorte : Pulse et, plus tard, les sons le suivent (un enterrement n'est pas une fête). */
export type TonMoment = 'festive' | 'neutral' | 'sober';

export const TONS_SORTES_MOMENTS: Readonly<Record<SorteMoment, TonMoment>> = {
  appointment: 'neutral',
  work: 'neutral',
  health: 'neutral',
  birthday: 'festive',
  party: 'festive',
  ceremony: 'sober',
  mourning: 'sober',
  travel: 'neutral',
  other: 'neutral',
};

/**
 * Comment une sorte déplace le niveau de ses notifications, d'un cran au plus : un deuil reste
 * discret, l'heure de partir en voyage est une alarme (un avion n'attend pas). Les autres sortes
 * gardent le niveau des réglages.
 */
export const DECALAGE_ALERTE_SORTES: Readonly<Record<SorteMoment, { avant: -1 | 0 | 1; depart: -1 | 0 | 1 }>> = {
  appointment: { avant: 0, depart: 0 },
  work: { avant: 0, depart: 0 },
  health: { avant: 0, depart: 0 },
  birthday: { avant: 0, depart: 0 },
  party: { avant: 0, depart: 0 },
  ceremony: { avant: 0, depart: 0 },
  mourning: { avant: -1, depart: -1 },
  travel: { avant: 0, depart: 1 },
  other: { avant: 0, depart: 0 },
};

/**
 * Les mots qui disent une sorte, dans l'ordre où ils sont essayés : les plus précis d'abord, pour
 * que « fête d'anniversaire » soit un anniversaire et « rendez-vous chez le médecin » la santé.
 * Écrits sans accents, car la phrase est lue sans eux.
 */
const MOTS_SORTES: readonly { sorte: SorteMoment; fr: readonly string[]; en: readonly string[] }[] = [
  { sorte: 'mourning', fr: ['enterrement', 'obseques', 'funerailles', 'deuil', 'veillee funebre', 'inhumation'], en: ['funeral', 'burial', 'wake', 'memorial'] },
  { sorte: 'birthday', fr: ['anniversaire', 'anniv'], en: ['birthday', 'bday'] },
  { sorte: 'health', fr: ['medecin', 'docteur', 'dentiste', 'hopital', 'clinique', 'kine', 'kinesitherapeute', 'ophtalmo', 'gyneco', 'pediatre', 'vaccin', 'prise de sang', 'pharmacie'], en: ['doctor', 'dentist', 'hospital', 'clinic', 'physio', 'vaccine', 'blood test', 'pharmacy'] },
  { sorte: 'ceremony', fr: ['messe', 'eglise', 'mosquee', 'temple', 'culte', 'priere', 'bapteme', 'mariage', 'communion', 'ceremonie', 'synagogue'], en: ['church', 'mass', 'mosque', 'temple', 'prayer', 'wedding', 'baptism', 'ceremony', 'synagogue'] },
  { sorte: 'travel', fr: ['vol', 'avion', 'aeroport', 'train', 'gare', 'voyage', 'bus', 'depart en vacances'], en: ['flight', 'plane', 'airport', 'train', 'station', 'trip', 'journey', 'travel'] },
  { sorte: 'party', fr: ['fete', 'soiree', 'diner', 'apero', 'barbecue', 'pot de depart', 'concert'], en: ['party', 'dinner', 'drinks', 'barbecue', 'concert', 'celebration'] },
  { sorte: 'work', fr: ['reunion', 'travail', 'bureau', 'boulot', 'client', 'entretien', 'seminaire', 'conference'], en: ['meeting', 'work', 'office', 'client', 'interview', 'seminar', 'conference'] },
  { sorte: 'appointment', fr: ['rendez-vous', 'rdv', 'coiffeur', 'banque', 'mairie', 'notaire', 'garage'], en: ['appointment', 'hairdresser', 'bank', 'town hall', 'garage'] },
];

function simplifier(texte: string): string {
  return texte
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[’']/g, ' ')
    .replace(/\s+/g, ' ');
}

/** La sorte dont parle un titre ou une phrase, ou null s'il n'en dit aucune. Mots entiers seulement. */
export function devinerSorteMoment(texte: string, language: LangueAppli = 'fr'): SorteMoment | null {
  const mots = ` ${simplifier(texte).replace(/[^a-z0-9- ]/g, ' ').replace(/\s+/g, ' ')} `;
  for (const entree of MOTS_SORTES) {
    // Les deux langues sont lues : un titre en français peut dire « meeting »
    const liste = language === 'en' ? [...entree.en, ...entree.fr] : [...entree.fr, ...entree.en];
    if (liste.some(mot => mots.includes(` ${mot} `))) return entree.sorte;
  }
  return null;
}
