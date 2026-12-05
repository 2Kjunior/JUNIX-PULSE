/**
 * « Temps pour le faire » (étude 001, 16.8 C ; fiche 033) : quatre raccourcis et « Autre », toute
 * durée jusqu'à 12 heures (plus long : des sous-tâches). Pure : le formulaire, les cartes, le
 * Planning et Focus la lisent. Les valeurs 'hours' et 'minutes' (la partie qu'on change) restent.
 */

/** Les raccourcis du formulaire, en minutes. */
export const RACCOURCIS_DUREE: readonly number[] = [30, 60, 120, 240];
/** Le plus long temps pour faire une chose : au-delà, la couper en sous-tâches. */
export const DUREE_MAX_MINUTES = 12 * 60;
/** Les minutes que propose « Autre », avec les heures. */
export const PAS_MINUTES_DUREE: readonly number[] = [0, 15, 30, 45];

/** Une durée gardée entre 1 minute et 12 heures, en minutes entières ; tout le reste, c'est pas de durée. */
export function dureeDe(minutes: number | null | undefined): number | undefined {
  if (minutes === null || minutes === undefined || !Number.isFinite(minutes) || minutes <= 0) return undefined;
  return Math.min(DUREE_MAX_MINUTES, Math.round(minutes));
}

/** Ses heures et ses minutes, pour « Autre » et pour les libellés. */
export function partiesDuree(minutes: number): { heures: number; minutes: number } {
  const total = dureeDe(minutes) ?? 0;
  return { heures: Math.floor(total / 60), minutes: total % 60 };
}

/** Un pas de plus ou de moins dans « Autre » : heures de 0 à 12, minutes par 15, jamais au-delà de 12 h. */
export function pasDuree(actuelle: number, partie: 'hours' | 'minutes', sens: 1 | -1): number {
  const { heures, minutes } = partiesDuree(actuelle);
  if (partie === 'hours') {
    const suivante = Math.min(12, Math.max(0, heures + sens));
    return Math.min(DUREE_MAX_MINUTES, suivante * 60 + (suivante === 12 ? 0 : minutes));
  }
  const index = PAS_MINUTES_DUREE.indexOf(minutes);
  const indexSuivant = (Math.max(index, 0) + sens + PAS_MINUTES_DUREE.length) % PAS_MINUTES_DUREE.length;
  return Math.min(DUREE_MAX_MINUTES, heures * 60 + PAS_MINUTES_DUREE[indexSuivant]);
}

/** Si une durée est un des raccourcis : sinon le formulaire la montre sur « Autre ». */
export function estRaccourci(minutes: number | undefined): boolean {
  return minutes === undefined || RACCOURCIS_DUREE.includes(minutes);
}

/**
 * Focus en séances (étude 16.8 D) : une longue tâche se fait en séances de 50 minutes ; la
 * dernière prend ce qui reste. Une tâche de 5 h, c'est 6 séances ; une de 40 min, une séance de 40.
 */
export const MINUTES_SEANCE_FOCUS = 50;

export function planFocus(estimatedMinutes: number | undefined, minutesFaites = 0): {
  /** La durée de la prochaine séance. */
  minutesSeance: number;
  /** Son numéro, à partir de 1. */
  seance: number;
  /** Combien il y en a en tout. */
  seances: number;
  /** Ce qui reste à faire, en minutes. */
  minutesRestantes: number;
} | null {
  const total = dureeDe(estimatedMinutes);
  if (!total) return null;
  const faites = Math.max(0, Math.min(total, Math.round(minutesFaites)));
  const seances = Math.ceil(total / MINUTES_SEANCE_FOCUS);
  const minutesRestantes = total - faites;
  const seance = Math.min(seances, Math.floor(faites / MINUTES_SEANCE_FOCUS) + 1);
  const minutesSeance = Math.max(1, Math.min(MINUTES_SEANCE_FOCUS, minutesRestantes || MINUTES_SEANCE_FOCUS));
  return { minutesSeance, seance, seances, minutesRestantes };
}
