/**
 * L'allure de chaque sorte de moment (étude 001, 6-C ; fiche 023) : son icône, son nom et sa
 * couleur dans chaque mode. Ce que fait une sorte vit dans domain/rules/regles-sortes-moments.ts ;
 * les deux sont rangés par les mêmes ids (SORTES_MOMENTS) : ajouter une sorte, c'est une ligne ici,
 * une là-bas, et ses deux noms. Les couleurs se lisent sur chaque surface ; celle du deuil reste
 * grise et discrète.
 */

import type { Ionicons } from '@expo/vector-icons';

import type { PaletteTheme } from '@/constants/palettes';
import { sorteMomentDe, type SorteMoment } from '@/domain/rules/regles-sortes-moments';
import type { MessageKey } from '@/i18n';

export interface AllureMoment {
  icone: keyof typeof Ionicons.glyphMap;
  cleLibelle: MessageKey;
  couleur: { dark: string; light: string };
}

export const ALLURES_MOMENTS: Readonly<Record<SorteMoment, AllureMoment>> = {
  appointment: { icone: 'calendar-outline', cleLibelle: 'momentKind.appointment', couleur: { dark: '#F5B942', light: '#A8500A' } },
  work: { icone: 'briefcase-outline', cleLibelle: 'momentKind.work', couleur: { dark: '#7AA2F7', light: '#1D4ED8' } },
  health: { icone: 'medkit-outline', cleLibelle: 'momentKind.health', couleur: { dark: '#5EEAD4', light: '#0F766E' } },
  birthday: { icone: 'gift-outline', cleLibelle: 'momentKind.birthday', couleur: { dark: '#F9A8D4', light: '#BE185D' } },
  party: { icone: 'sparkles-outline', cleLibelle: 'momentKind.party', couleur: { dark: '#C4B5FD', light: '#6D28D9' } },
  ceremony: { icone: 'flower-outline', cleLibelle: 'momentKind.ceremony', couleur: { dark: '#E9D8A6', light: '#854D0E' } },
  mourning: { icone: 'leaf-outline', cleLibelle: 'momentKind.mourning', couleur: { dark: '#A8A29E', light: '#57534E' } },
  travel: { icone: 'airplane-outline', cleLibelle: 'momentKind.travel', couleur: { dark: '#93C5FD', light: '#0369A1' } },
  // « Autre » garde l'ambre de la famille Moment, comme avant les sortes
  other: { icone: 'ellipse-outline', cleLibelle: 'momentKind.other', couleur: { dark: '#F5B942', light: '#A8500A' } },
};

/** L'allure d'une sorte rangée ; une inconnue ressemble à « Autre ». */
export function allureMoment(sorte: unknown): AllureMoment {
  return ALLURES_MOMENTS[sorteMomentDe(sorte)];
}

export function couleurMoment(palette: Pick<PaletteTheme, 'mode'> & { famille?: PaletteTheme['famille'] }, sorte: unknown): string {
  // « Autre » (ou sans sorte) prend la couleur Moment du thème, quand on la connaît (fiche 061)
  if (palette.famille && sorteMomentDe(sorte) === 'other') return palette.famille.moment;
  const allure = allureMoment(sorte);
  return palette.mode === 'light' ? allure.couleur.light : allure.couleur.dark;
}
