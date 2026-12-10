/** Nouveau moment (fiche 064) : le formulaire unique sur « De … à … ». */
import { useLocalSearchParams } from 'expo-router';
import React from 'react';

import { FormulaireUnique } from '@/features/create/FormulaireUnique';

export default function NewEventScreen() {
  const params = useLocalSearchParams<{ defaultDate?: string; defaultHour?: string; personId?: string }>();
  return (
    <FormulaireUnique
      quandInitial="range"
      jourParDefaut={params.defaultDate}
      heureParDefautParam={params.defaultHour}
      personId={params.personId}
    />
  );
}
