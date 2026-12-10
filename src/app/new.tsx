/** Une chose nouvelle (fiche 063) : le formulaire unique, ouvert par le « + » et par le Planning. */
import { useLocalSearchParams } from 'expo-router';
import React from 'react';

import { FormulaireUnique } from '@/features/create/FormulaireUnique';

export default function NouvelleChoseScreen() {
  const params = useLocalSearchParams<{ defaultDate?: string; defaultHour?: string; personId?: string; alert?: string }>();
  return (
    <FormulaireUnique
      jourParDefaut={params.defaultDate}
      heureParDefautParam={params.defaultHour}
      personId={params.personId}
      alerte={params.alert === '1'}
    />
  );
}
