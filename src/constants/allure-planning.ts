/**
 * L'allure de chaque chose dans le Planning (fiche 027) : le ton de la carte lumineuse, la couleur
 * de son badge et son icône, repris de l'ancienne vue Jour et gardés en un seul endroit pour les
 * vues Jour et Mois.
 *  - un moment : ton "info", la couleur et l'icône de sa sorte (fiche 023), bleu pour « Autre » ;
 *  - un rappel : ton "primary", violet ; "urgent" et rouge quand il est urgent ;
 *  - une tâche : ton "success", vert ;
 *  - l'agenda du téléphone : sans lueur, le vert de l'agenda.
 */
import type { Ionicons } from '@expo/vector-icons';

import type { TonLueur } from '@/constants/theme';
import type { PaletteTheme } from '@/constants/palettes';
import { couleurMoment, allureMoment } from '@/constants/sortes-moments';
import type { MomentKind, ReminderPriority } from '@/domain/entities';
import type { MessageKey } from '@/i18n';

export type SortePlanning = 'event' | 'reminder' | 'task' | 'device';

export interface AllurePlanning {
  ton: TonLueur;
  couleur: string;
  icone: keyof typeof Ionicons.glyphMap;
  /** Le badge, en majuscules sur la carte. */
  cleLibelle: MessageKey;
}

/** Le bleu d'un moment sans sorte, comme sur l'ancienne vue Jour. */
export function accentMoment(palette: Pick<PaletteTheme, 'mode'>): string {
  return palette.mode === 'light' ? '#0284C7' : '#38BDF8';
}

/** Le vert des tâches, comme sur l'ancienne vue Jour. */
export function accentTache(palette: Pick<PaletteTheme, 'mode'>): string {
  return palette.mode === 'light' ? '#059669' : '#34D399';
}

export function allurePlanning(
  palette: PaletteTheme,
  sorte: SortePlanning,
  details: { sorteMoment?: MomentKind; priorite?: ReminderPriority } = {}
): AllurePlanning {
  if (sorte === 'event') {
    const aUneSorte = !!details.sorteMoment && details.sorteMoment !== 'other';
    return {
      ton: 'info',
      couleur: aUneSorte ? couleurMoment(palette, details.sorteMoment) : accentMoment(palette),
      icone: aUneSorte ? allureMoment(details.sorteMoment).icone : 'calendar',
      cleLibelle: aUneSorte ? allureMoment(details.sorteMoment).cleLibelle : 'timetable.eventBadge',
    };
  }
  if (sorte === 'reminder') {
    const urgent = details.priorite === 'URGENT';
    return {
      ton: urgent ? 'urgent' : 'primary',
      couleur: urgent ? palette.erreur.defaut : palette.principal.defaut,
      icone: 'notifications',
      cleLibelle: urgent ? 'timetable.reminderUrgent' : 'timetable.reminderBadge',
    };
  }
  if (sorte === 'task') {
    return { ton: 'success', couleur: accentTache(palette), icone: 'checkbox-outline', cleLibelle: 'planning.taskBadge' };
  }
  return { ton: 'neutral', couleur: palette.succes.defaut, icone: 'phone-portrait-outline', cleLibelle: 'planning.deviceBadge' };
}
