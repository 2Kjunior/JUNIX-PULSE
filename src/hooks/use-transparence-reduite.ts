/**
 * Si le verre laisse place à des fonds unis : demandé par le téléphone (réduire la transparence,
 * dans ses réglages d'accessibilité) ou dans les paramètres de l'appli. Tenu à jour tant que
 * l'écran est affiché.
 */

import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

import { useEtatAppli } from '@/store/etat-appli';

export function useTransparenceReduite(): boolean {
  const [reduiteParTelephone, changerReduiteParTelephone] = useState(false);
  const reduiteDansAppli = useEtatAppli(state => state.transparenceReduite);
  // Neutre n'a pas de verre : des fonds unis partout (fiche 041)
  const neutre = useEtatAppli(state => state.modeTheme === 'neutral');

  useEffect(() => {
    let affiche = true;
    AccessibilityInfo.isReduceTransparencyEnabled?.()
      .then(active => {
        if (affiche) changerReduiteParTelephone(Boolean(active));
      })
      .catch(() => {});
    const abonnement = AccessibilityInfo.addEventListener('reduceTransparencyChanged', active => {
      if (affiche) changerReduiteParTelephone(Boolean(active));
    });
    return () => {
      affiche = false;
      abonnement?.remove?.();
    };
  }, []);

  return reduiteParTelephone || reduiteDansAppli || neutre;
}
