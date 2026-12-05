/**
 * Les cinq choses que Junix Pulse garde pour toi (étude 001, 15.1) : leur ordre, leur icône, leur
 * couleur et les clés de leurs textes. L'accueil les montre en cartes (fiche 021) ; tout autre
 * écran qui les explique lit cette liste : une sixième s'ajoute ici une fois (avec ses textes dans
 * les deux langues et une phrase de Pulse dans DISCOVER_CARD_MESSAGES : un test les garde au pas).
 * Tâche, rappel et moment prennent la couleur de leur famille, comme sur tous les autres écrans.
 */
import type { Ionicons } from '@expo/vector-icons';

import { couleurFamille, type Famille } from '@/constants/familles';
import type { PaletteTheme } from '@/constants/palettes';
import type { MessageKey } from '@/i18n';

export const NOTIONS_PULSE = ['task', 'reminder', 'moment', 'habit', 'goal'] as const;
export type NotionPulse = (typeof NOTIONS_PULSE)[number];

export interface DefinitionNotion {
  icone: keyof typeof Ionicons.glyphMap;
  /** La famille dont elle prend la couleur, ou le rôle de la palette qu'elle utilise. */
  couleur: { famille: Famille } | { role: 'succes' | 'tertiaire' };
  cleTitre: MessageKey;
  cleDescription: MessageKey;
  cleExemple: MessageKey;
}

export const DEFINITIONS_NOTIONS: Readonly<Record<NotionPulse, DefinitionNotion>> = {
  task: {
    icone: 'checkbox-outline',
    couleur: { famille: 'todo' },
    cleTitre: 'concept.task.title',
    cleDescription: 'concept.task.desc',
    cleExemple: 'concept.task.example',
  },
  reminder: {
    icone: 'notifications-outline',
    couleur: { famille: 'todo' },
    cleTitre: 'concept.reminder.title',
    cleDescription: 'concept.reminder.desc',
    cleExemple: 'concept.reminder.example',
  },
  moment: {
    icone: 'calendar-outline',
    couleur: { famille: 'moment' },
    cleTitre: 'concept.moment.title',
    cleDescription: 'concept.moment.desc',
    cleExemple: 'concept.moment.example',
  },
  habit: {
    icone: 'repeat-outline',
    couleur: { role: 'succes' },
    cleTitre: 'concept.habit.title',
    cleDescription: 'concept.habit.desc',
    cleExemple: 'concept.habit.example',
  },
  goal: {
    icone: 'flag-outline',
    couleur: { role: 'tertiaire' },
    cleTitre: 'concept.goal.title',
    cleDescription: 'concept.goal.desc',
    cleExemple: 'concept.goal.example',
  },
};

/** La couleur d'une des cinq choses dans le thème du moment. */
export function couleurNotion(palette: PaletteTheme, notion: NotionPulse): string {
  const couleur = DEFINITIONS_NOTIONS[notion].couleur;
  return 'famille' in couleur ? couleurFamille(palette, couleur.famille) : palette[couleur.role].defaut;
}
