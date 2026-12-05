/**
 * Quelles notifications de bilan du jour l'utilisateur reçoit, et leurs mots.
 * Elles suivent les mêmes interrupteurs que la bulle du bilan sur l'accueil, pour qu'ouvrir la
 * notification mène à quelque chose. Le texte reste général : il est écrit bien avant de sonner,
 * quand les tâches du jour ne sont pas encore connues.
 */

import { Reglages } from '../entities';
import { translate } from '../../i18n/translate';
import type { LangueAppli } from './regles-langue';

export type SorteBilan = 'MORNING_SUMMARY' | 'EVENING_REVIEW';

export interface NotificationBilan {
  sorte: SorteBilan;
  heure: number;
  title: string;
  corps: string;
}

export type ReglagesBilan = Pick<
  Reglages,
  | 'onboardingCompleted'
  | 'notificationsEnabled'
  | 'mascotPresence'
  | 'mascotBriefings'
  | 'mascotAddress'
  | 'morningBriefingHour'
  | 'endOfDayHour'
>;

export function bilansPrevus(
  reglages: ReglagesBilan,
  language: LangueAppli = 'fr'
): NotificationBilan[] {
  if (
    !reglages.onboardingCompleted ||
    !reglages.notificationsEnabled ||
    reglages.mascotPresence === 'off' ||
    !reglages.mascotBriefings
  ) {
    return [];
  }

  // Tu et vous n'existent qu'en français : les textes anglais sont les mêmes pour les deux
  const forme = reglages.mascotAddress === 'tu' ? 'tu' : 'vous';
  return [
    {
      sorte: 'MORNING_SUMMARY',
      heure: reglages.morningBriefingHour,
      title: translate(language, forme === 'tu' ? 'recap.morningTitle.tu' : 'recap.morningTitle.vous'),
      corps: translate(language, forme === 'tu' ? 'recap.morningBody.tu' : 'recap.morningBody.vous'),
    },
    {
      sorte: 'EVENING_REVIEW',
      heure: reglages.endOfDayHour,
      title: translate(language, forme === 'tu' ? 'recap.eveningTitle.tu' : 'recap.eveningTitle.vous'),
      corps: translate(language, forme === 'tu' ? 'recap.eveningBody.tu' : 'recap.eveningBody.vous'),
    },
  ];
}
