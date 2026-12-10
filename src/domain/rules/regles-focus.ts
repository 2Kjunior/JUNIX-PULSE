/**
 * Règles métier pures pour le Focus Timer / Minuteur Pomodoro.
 * 
 * Invariants :
 * - Deux modes exclusifs de sélection : 'preset' (raccourcis types) et 'custom' (ajustement libre).
 * - L'ajustement libre bascule automatiquement le mode en 'custom'.
 * - La sélection d'un preset bascule automatiquement le mode en 'preset'.
 * - Fonctions pures déterministes, testables indépendamment de React et SQLite.
 */

export type ModeChoixFocus = 'preset' | 'custom';
export type EtatFocus = 'idle' | 'running' | 'paused' | 'completed';

export const DUREES_FOCUS = [5, 15, 25, 50] as const;
export type DureeFocus = (typeof DUREES_FOCUS)[number];

export const FOCUS_MIN_MINUTES = 1;
export const FOCUS_MAX_MINUTES = 120;
export const FOCUS_MINUTES_DEFAUT = 25;

export interface SeanceFocus {
  taskId?: string;
  titreTache?: string;
  dureeMinutes: number;
  modeChoix: ModeChoixFocus;
  secondesRestantes: number;
  etat: EtatFocus;
  completedAt?: string;
}

/**
 * Le minuteur d'une séance lancée depuis une tâche (fiche 012) : son « temps pour la faire »,
 * gardé entre 1 et 120 minutes, ou 25 minutes par défaut quand elle n'en a pas. Un temps qui
 * n'est pas une durée proposée est libre.
 */
export function minutesFocusPourTache(estimatedMinutes?: number | null): {
  dureeMinutes: number;
  modeChoix: ModeChoixFocus;
} {
  if (!estimatedMinutes || !Number.isFinite(estimatedMinutes) || estimatedMinutes <= 0) {
    return { dureeMinutes: FOCUS_MINUTES_DEFAUT, modeChoix: 'preset' };
  }
  const minutes = Math.min(FOCUS_MAX_MINUTES, Math.max(FOCUS_MIN_MINUTES, Math.round(estimatedMinutes)));
  return {
    dureeMinutes: minutes,
    modeChoix: (DUREES_FOCUS as readonly number[]).includes(minutes) ? 'preset' : 'custom',
  };
}

/**
 * Initialise une séance de focus dans un état prêt (idle).
 */
export function creerSeanceFocus(parametres?: {
  dureeMinutes?: number;
  modeChoix?: ModeChoixFocus;
  taskId?: string;
  titreTache?: string;
}): SeanceFocus {
  const duree = Math.min(
    FOCUS_MAX_MINUTES,
    Math.max(FOCUS_MIN_MINUTES, parametres?.dureeMinutes ?? FOCUS_MINUTES_DEFAUT)
  );
  const modeChoix = parametres?.modeChoix ?? 'preset';

  return {
    taskId: parametres?.taskId,
    titreTache: parametres?.titreTache,
    dureeMinutes: duree,
    modeChoix,
    secondesRestantes: duree * 60,
    etat: 'idle',
  };
}

/**
 * Applique un preset de durée et bascule de manière exclusive en mode 'preset'.
 */
export function appliquerDuree(seance: SeanceFocus, minutesDuree: DureeFocus): SeanceFocus {
  return {
    ...seance,
    dureeMinutes: minutesDuree,
    modeChoix: 'preset',
    secondesRestantes: minutesDuree * 60,
    etat: 'idle',
    completedAt: undefined,
  };
}

/**
 * Ajuste librement la durée par un delta (ex: +1, -1, +5, -5 min).
 * Bascule de manière exclusive en mode 'custom'.
 */
export function ajusterDuree(
  seance: SeanceFocus,
  ecartMinutes: number,
  minutesMin: number = FOCUS_MIN_MINUTES,
  minutesMax: number = FOCUS_MAX_MINUTES
): SeanceFocus {
  const nouvelleDuree = Math.min(
    minutesMax,
    Math.max(minutesMin, seance.dureeMinutes + ecartMinutes)
  );

  return {
    ...seance,
    dureeMinutes: nouvelleDuree,
    modeChoix: 'custom',
    secondesRestantes: nouvelleDuree * 60,
    etat: 'idle',
    completedAt: undefined,
  };
}

/**
 * Démarre ou reprend la session de focus.
 */
export function demarrerSeanceFocus(seance: SeanceFocus): SeanceFocus {
  if (seance.etat === 'running') return seance;

  // Si la session était déjà complétée, on la redémarre depuis le début
  if (seance.etat === 'completed' || seance.secondesRestantes <= 0) {
    return {
      ...seance,
      etat: 'running',
      secondesRestantes: seance.dureeMinutes * 60,
      completedAt: undefined,
    };
  }

  return {
    ...seance,
    etat: 'running',
  };
}

/**
 * Met en pause la session de focus si elle est en cours.
 */
export function mettreEnPauseSeanceFocus(seance: SeanceFocus): SeanceFocus {
  if (seance.etat !== 'running') return seance;

  return {
    ...seance,
    etat: 'paused',
  };
}

/**
 * Réinitialise la session à sa durée initiale et à l'état idle.
 */
export function reinitialiserSeanceFocus(seance: SeanceFocus): SeanceFocus {
  return {
    ...seance,
    etat: 'idle',
    secondesRestantes: seance.dureeMinutes * 60,
    completedAt: undefined,
  };
}

/**
 * Fait avancer le décompte d'une seconde (tick d'horloge).
 * Si le temps restant atteint 0, passe l'état à 'completed'.
 */
export function avancerSeanceFocus(seance: SeanceFocus, maintenant: Date = new Date()): SeanceFocus {
  if (seance.etat !== 'running') return seance;

  if (seance.secondesRestantes <= 1) {
    return {
      ...seance,
      secondesRestantes: 0,
      etat: 'completed',
      completedAt: maintenant.toISOString(),
    };
  }

  return {
    ...seance,
    secondesRestantes: seance.secondesRestantes - 1,
  };
}

/**
 * Recale le décompte sur l'heure de fin : le minuteur de l'application s'arrête en arrière-plan,
 * et la session doit avoir avancé au retour.
 */
export function recalerSeanceFocus(
  seance: SeanceFocus,
  finMs: number,
  maintenant: Date = new Date()
): SeanceFocus {
  if (seance.etat !== 'running') return seance;

  const reste = Math.max(0, Math.ceil((finMs - maintenant.getTime()) / 1000));
  return avancerSeanceFocus({ ...seance, secondesRestantes: reste + 1 }, maintenant);
}

/**
 * Formate les secondes restantes au format MM:SS.
 */
export function formaterTempsRestant(secondes: number): string {
  const secondesSures = Math.max(0, Math.floor(secondes));
  const mins = Math.floor(secondesSures / 60);
  const secs = secondesSures % 60;

  const minsTexte = mins.toString().padStart(2, '0');
  const secsTexte = secs.toString().padStart(2, '0');

  return `${minsTexte}:${secsTexte}`;
}

/**
 * Calcule la progression accomplie de la session (entre 0 et 1).
 * 0 = début de session, 1 = session entièrement complétée.
 */
export function progressionFocus(secondesRestantes: number, dureeTotaleMinutes: number): number {
  const secondesTotales = dureeTotaleMinutes * 60;
  if (secondesTotales <= 0) return 1;

  const secondesEcoulees = secondesTotales - Math.max(0, secondesRestantes);
  const progression = secondesEcoulees / secondesTotales;

  return Math.min(1, Math.max(0, progression));
}
