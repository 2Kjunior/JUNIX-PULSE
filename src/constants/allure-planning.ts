/**
 * L'allure de chaque chose dans le Planning (fiche 027) : le ton de la carte lumineuse, la couleur
 * de son badge et son icône, repris de l'ancienne vue Jour et gardés en un seul endroit pour les
 * vues Jour et Mois.
 *  - un moment : la couleur et l'icône de sa sorte (fiche 023) ; « Autre » prend la couleur Moment du thème ;
 *  - un rappel : « Ce qui sonne » du thème, ou sa couleur À faire ; rouge quand il est urgent ;
 *  - une tâche : la couleur À faire du thème ;
 *  - la couleur choisie pour une carte l'emporte (fiche 043). Depuis la fiche 061, plus de couleur
 *    écrite en dur : le Planning suit le thème. Le « ton » reste pour la forme de la lueur ;
 *  - l'agenda du téléphone : sans lueur, le vert de l'agenda.
 */
import type { Ionicons } from '@expo/vector-icons';

import type { TonLueur } from '@/constants/theme';
import type { PaletteTheme } from '@/constants/palettes';
import { couleurMoment, allureMoment } from '@/constants/sortes-moments';
import { couleurCarte } from '@/constants/familles';
import type { IdCouleur } from '@/constants/themes-couleurs';
import type { SorteMoment, PrioriteRappel } from '@/domain/entities';
import type { MessageKey } from '@/i18n';

export type SortePlanning = 'event' | 'reminder' | 'task' | 'device';

export interface AllurePlanning {
  ton: TonLueur;
  couleur: string;
  icone: keyof typeof Ionicons.glyphMap;
  /** Le badge, en majuscules sur la carte. */
  cleLibelle: MessageKey;
}

/**
 * Les couleurs des familles dans le Planning (fiche 061, étude 002 décision 19.4) : celles du
 * thème, comme partout ailleurs. Les rappels prennent « Ce qui sonne » si le thème en a une,
 * sinon la couleur d'« À faire ». Elles servent aussi aux légendes.
 */
export function couleursPlanning(palette: Pick<PaletteTheme, 'famille'>): { moment: string; aFaire: string; sonne: string; sonneAPart: boolean } {
  return {
    moment: palette.famille.moment,
    aFaire: palette.famille.todo,
    sonne: palette.famille.sonne ?? palette.famille.todo,
    sonneAPart: !!palette.famille.sonne,
  };
}

/**
 * Les lignes de la légende du Planning (fiche 061) : Moments, À faire et Rappels (ensemble tant
 * que le thème n'a pas de couleur « Ce qui sonne »), Urgent. Les vues Jour et Semaine les dessinent.
 */
export function legendePlanning(palette: Pick<PaletteTheme, 'famille' | 'erreur'>): { couleur: string; cleLibelle: MessageKey }[] {
  const couleurs = couleursPlanning(palette);
  return [
    { couleur: couleurs.moment, cleLibelle: 'legend.moments' },
    ...(couleurs.sonneAPart
      ? [
          { couleur: couleurs.aFaire, cleLibelle: 'legend.todo' as MessageKey },
          { couleur: couleurs.sonne, cleLibelle: 'legend.reminders' as MessageKey },
        ]
      : [{ couleur: couleurs.aFaire, cleLibelle: 'legend.todoAndReminders' as MessageKey }]),
    { couleur: palette.erreur.defaut, cleLibelle: 'legend.urgent' },
  ];
}

export function allurePlanning(
  palette: PaletteTheme,
  sorte: SortePlanning,
  details: { sorteMoment?: SorteMoment; priorite?: PrioriteRappel; couleurChoisie?: IdCouleur } = {}
): AllurePlanning {
  const couleurs = couleursPlanning(palette);
  // La couleur choisie pour la carte (fiche 043) l'emporte, sauf sur le rouge d'un rappel urgent
  const choisie = (famille: 'todo' | 'moment') =>
    details.couleurChoisie ? couleurCarte(palette, details.couleurChoisie, famille) : undefined;
  if (sorte === 'event') {
    const aUneSorte = !!details.sorteMoment && details.sorteMoment !== 'other';
    return {
      ton: 'info',
      couleur: choisie('moment') ?? (aUneSorte ? couleurMoment(palette, details.sorteMoment) : couleurs.moment),
      icone: aUneSorte ? allureMoment(details.sorteMoment).icone : 'calendar',
      cleLibelle: aUneSorte ? allureMoment(details.sorteMoment).cleLibelle : 'timetable.eventBadge',
    };
  }
  if (sorte === 'reminder') {
    const urgent = details.priorite === 'URGENT';
    return {
      ton: urgent ? 'urgent' : 'primary',
      couleur: urgent ? palette.erreur.defaut : (choisie('todo') ?? couleurs.sonne),
      icone: 'notifications',
      cleLibelle: urgent ? 'timetable.reminderUrgent' : 'timetable.reminderBadge',
    };
  }
  if (sorte === 'task') {
    return { ton: 'success', couleur: choisie('todo') ?? couleurs.aFaire, icone: 'checkbox-outline', cleLibelle: 'planning.taskBadge' };
  }
  return { ton: 'neutral', couleur: palette.succes.defaut, icone: 'phone-portrait-outline', cleLibelle: 'planning.deviceBadge' };
}
