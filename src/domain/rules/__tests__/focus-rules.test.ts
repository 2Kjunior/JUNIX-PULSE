/**
 * Tests unitaires des règles métier pures pour le Focus Timer (focus-rules).
 */

import {
  creerSeanceFocus,
  appliquerDuree,
  ajusterDuree,
  demarrerSeanceFocus,
  mettreEnPauseSeanceFocus,
  reinitialiserSeanceFocus,
  avancerSeanceFocus,
  formaterTempsRestant,
  progressionFocus,
} from '../regles-focus';

describe('focus-rules', () => {
  describe('createFocusSession', () => {
    it('initialise par défaut avec 25 minutes et le mode preset', () => {
      const session = creerSeanceFocus();
      expect(session.dureeMinutes).toBe(25);
      expect(session.secondesRestantes).toBe(1500);
      expect(session.modeChoix).toBe('preset');
      expect(session.etat).toBe('idle');
      expect(session.completedAt).toBeUndefined();
    });

    it('permet de lier une tâche et de spécifier des valeurs initiales', () => {
      const session = creerSeanceFocus({
        dureeMinutes: 50,
        modeChoix: 'preset',
        taskId: 'task-123',
        titreTache: 'Rédiger le rapport',
      });
      expect(session.dureeMinutes).toBe(50);
      expect(session.secondesRestantes).toBe(3000);
      expect(session.taskId).toBe('task-123');
      expect(session.titreTache).toBe('Rédiger le rapport');
    });

    it('plafonne la durée entre 1 et 120 minutes', () => {
      const tooSmall = creerSeanceFocus({ dureeMinutes: 0 });
      expect(tooSmall.dureeMinutes).toBe(1);

      const tooLarge = creerSeanceFocus({ dureeMinutes: 200 });
      expect(tooLarge.dureeMinutes).toBe(120);
    });
  });

  describe('applyPreset & applyCustomAdjustment (exclusion mutuelle)', () => {
    it('applyPreset bascule en mode preset et réinitialise le temps restant', () => {
      const customSession = creerSeanceFocus({ dureeMinutes: 17, modeChoix: 'custom' });
      expect(customSession.modeChoix).toBe('custom');

      const presetSession = appliquerDuree(customSession, 50);
      expect(presetSession.modeChoix).toBe('preset');
      expect(presetSession.dureeMinutes).toBe(50);
      expect(presetSession.secondesRestantes).toBe(3000);
      expect(presetSession.etat).toBe('idle');
    });

    it('applyCustomAdjustment bascule en mode custom et applique le delta', () => {
      const presetSession = creerSeanceFocus({ dureeMinutes: 25, modeChoix: 'preset' });
      expect(presetSession.modeChoix).toBe('preset');

      const adjustedSession = ajusterDuree(presetSession, 5);
      expect(adjustedSession.modeChoix).toBe('custom');
      expect(adjustedSession.dureeMinutes).toBe(30);
      expect(adjustedSession.secondesRestantes).toBe(1800);
      expect(adjustedSession.etat).toBe('idle');
    });

    it('applyCustomAdjustment respecte les bornes min et max', () => {
      const session = creerSeanceFocus({ dureeMinutes: 2 });
      const decremented = ajusterDuree(session, -5);
      expect(decremented.dureeMinutes).toBe(1);

      const maxSession = creerSeanceFocus({ dureeMinutes: 115 });
      const incremented = ajusterDuree(maxSession, 10);
      expect(incremented.dureeMinutes).toBe(120);
    });
  });

  describe('Transitions d\'état (start, pause, reset)', () => {
    it('startFocusSession passe de idle à running', () => {
      const session = creerSeanceFocus();
      const started = demarrerSeanceFocus(session);
      expect(started.etat).toBe('running');
    });

    it('pauseFocusSession passe de running à paused', () => {
      const session = demarrerSeanceFocus(creerSeanceFocus());
      const paused = mettreEnPauseSeanceFocus(session);
      expect(paused.etat).toBe('paused');
    });

    it('resetFocusSession remet les secondes au départ et réinitialise à idle', () => {
      let session = demarrerSeanceFocus(creerSeanceFocus({ dureeMinutes: 25 }));
      session = avancerSeanceFocus(session);
      session = avancerSeanceFocus(session);
      expect(session.secondesRestantes).toBe(1498);

      const reset = reinitialiserSeanceFocus(session);
      expect(reset.etat).toBe('idle');
      expect(reset.secondesRestantes).toBe(1500);
    });

    it('démarrer une session completed la réinitialise à pleine durée', () => {
      const completed = {
        ...creerSeanceFocus({ dureeMinutes: 25 }),
        etat: 'completed' as const,
        secondesRestantes: 0,
      };

      const restarted = demarrerSeanceFocus(completed);
      expect(restarted.etat).toBe('running');
      expect(restarted.secondesRestantes).toBe(1500);
    });
  });

  describe('tickFocusSession', () => {
    it('décrémente de 1 seconde lorsque la session est en cours', () => {
      const session = demarrerSeanceFocus(creerSeanceFocus({ dureeMinutes: 25 }));
      const ticked = avancerSeanceFocus(session);
      expect(ticked.secondesRestantes).toBe(1499);
      expect(ticked.etat).toBe('running');
    });

    it('ne décrémente pas si la session est en pause ou idle', () => {
      const idle = creerSeanceFocus({ dureeMinutes: 25 });
      expect(avancerSeanceFocus(idle).secondesRestantes).toBe(1500);

      const paused = mettreEnPauseSeanceFocus(demarrerSeanceFocus(idle));
      expect(avancerSeanceFocus(paused).secondesRestantes).toBe(1500);
    });

    it('passe à completed quand remainingSeconds atteint 0', () => {
      const now = new Date('2026-10-20T10:00:00Z');
      const session = {
        ...creerSeanceFocus({ dureeMinutes: 1 }),
        etat: 'running' as const,
        secondesRestantes: 1,
      };

      const finished = avancerSeanceFocus(session, now);
      expect(finished.secondesRestantes).toBe(0);
      expect(finished.etat).toBe('completed');
      expect(finished.completedAt).toBe(now.toISOString());
    });
  });

  describe('formatRemainingTime', () => {
    it('formate correctement les durées en MM:SS', () => {
      expect(formaterTempsRestant(1500)).toBe('25:00');
      expect(formaterTempsRestant(65)).toBe('01:05');
      expect(formaterTempsRestant(9)).toBe('00:09');
      expect(formaterTempsRestant(0)).toBe('00:00');
    });

    it('gère les valeurs négatives en retournant 00:00', () => {
      expect(formaterTempsRestant(-10)).toBe('00:00');
    });
  });

  describe('calculateFocusProgress', () => {
    it('calcule la fraction écoulée entre 0 et 1', () => {
      expect(progressionFocus(1500, 25)).toBe(0); // 0% écoulé au début
      expect(progressionFocus(750, 25)).toBe(0.5); // 50% écoulé à mi-parcours
      expect(progressionFocus(0, 25)).toBe(1); // 100% à la fin
    });

    it('gère les cas limites', () => {
      expect(progressionFocus(0, 0)).toBe(1);
      expect(progressionFocus(-5, 25)).toBe(1);
    });
  });
});
