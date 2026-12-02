/**
 * Hook centralisé pour le respect strict du mouvement réduit (WCAG 2.2 SC 2.3.3).
 *
 * Combine useReducedMotion de Reanimated 4 et AccessibilityInfo du téléphone.
 * Retourne true si l'utilisateur a activé la préférence de mouvement réduit.
 */

import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

export function useMouvementReduit(): boolean {
  const reduitParReanimated = useReducedMotion();
  const [reduitParTelephone, changerReduitParTelephone] = useState<boolean>(Boolean(reduitParReanimated));

  useEffect(() => {
    let estAffiche = true;

    AccessibilityInfo.isReduceMotionEnabled()
      .then((active) => {
        if (estAffiche) changerReduitParTelephone(active);
      })
      .catch(() => {
        // Environnement sans AccessibilityInfo natif
      });

    const abonnement = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      (active) => {
        if (estAffiche) changerReduitParTelephone(active);
      }
    );

    return () => {
      estAffiche = false;
      abonnement?.remove?.();
    };
  }, []);

  return Boolean(reduitParReanimated || reduitParTelephone);
}
