/**
 * Les atouts montrés sur le 2e écran d'accueil (étude 001, 16.13 ; fiche 044).
 * Quatre, pas tout : le reste se découvre en utilisant l'appli, et Pulse dit quelques secrets plus
 * tard. Pulse montre chaque carte à son tour avec une phrase de DISCOVER_CARD_MESSAGES (même
 * ordre ; un test garde les deux de la même longueur).
 */

import type { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import type { PaletteTheme } from '@/constants/palettes';
import type { MessageKey } from '@/i18n';

export const ATOUTS_ACCUEIL = ['voice', 'alarm', 'week', 'people'] as const;
export type AtoutAccueil = (typeof ATOUTS_ACCUEIL)[number];

export interface DefinitionAtout {
  icone: ComponentProps<typeof Ionicons>['name'];
  cleTitre: MessageKey;
  cleDescription: MessageKey;
  /** Sa couleur dans la palette du thème. */
  couleur: (palette: PaletteTheme) => string;
}

export const DEFINITIONS_ATOUTS: Readonly<Record<AtoutAccueil, DefinitionAtout>> = {
  voice: { icone: 'mic-outline', cleTitre: 'onb.feature.voice', cleDescription: 'onb.feature.voiceDesc', couleur: palette => palette.tertiaire.defaut },
  alarm: { icone: 'alarm-outline', cleTitre: 'onb.feature.alarm', cleDescription: 'onb.feature.alarmDesc', couleur: palette => palette.erreur.defaut },
  week: { icone: 'calendar-outline', cleTitre: 'onb.feature.week', cleDescription: 'onb.feature.weekDesc', couleur: palette => palette.principal.defaut },
  people: { icone: 'heart-outline', cleTitre: 'onb.feature.people', cleDescription: 'onb.feature.peopleDesc', couleur: palette => palette.famille.moment },
};
