/**
 * Quelle vibration répond à quelle action. « success » marque ce que l'utilisateur a fini, une
 * légère touche (« light ») ce qu'il a seulement déplacé ou ajouté, « warning » ce qu'il a retiré.
 * Le reste reste muet : une vibration qui vient sans un geste de l'utilisateur ne ferait que
 * surprendre. Les clés (évènements et sortes) sont des valeurs : elles restent.
 */

import type { MascotEventType } from './mascot-reaction-rules';

export type SorteVibration = 'success' | 'light' | 'warning' | 'error';

const VIBRATIONS_PAR_EVENEMENT: Partial<Record<MascotEventType, SorteVibration>> = {
  TASK_COMPLETED: 'success',
  // Envoyé à la place de TASK_COMPLETED pour la dernière tâche du jour : le même geste
  DAY_CLEARED: 'success',
  REMINDER_COMPLETED: 'success',
  HABIT_COMPLETED: 'success',
  GOAL_COMPLETED: 'success',
  FOCUS_COMPLETED: 'success',
  BACKUP_DONE: 'success',
  SUBTASK_COMPLETED: 'light',
  REMINDER_SNOOZED: 'light',
  ITEM_CREATED: 'light',
  SUGGESTION_ACCEPTED: 'light',
  PERSON_CONTACTED: 'light',
  HABIT_RESUMED: 'light',
  ITEM_DELETED: 'warning',
};

/**
 * Les motifs Android (attente, vibration, attente, vibration… en ms), joués à pleine force.
 * Ceux d'expo-haptics restent à 12 à 27 % du moteur : trop faibles sur beaucoup de téléphones.
 * Chaque sorte garde sa forme, pour les reconnaître sans regarder.
 */
export const MOTIFS_VIBRATION_ANDROID: Readonly<Record<SorteVibration, readonly number[]>> = {
  light: [0, 30],
  success: [0, 40, 70, 60],
  warning: [0, 140],
  error: [0, 60, 60, 60, 60, 60],
};

export function vibrationPourEvenement(type: MascotEventType): SorteVibration | null {
  return VIBRATIONS_PAR_EVENEMENT[type] ?? null;
}
