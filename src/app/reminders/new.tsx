/** Nouveau rappel (fiche 064) : le formulaire unique sur « À une heure ». La route reste pour chaque lien qui y mène. */
import { useLocalSearchParams } from 'expo-router';
import React from 'react';

import { FormulaireUnique } from '@/features/create/FormulaireUnique';

export default function NewReminderScreen() {
  const params = useLocalSearchParams<{ defaultDate?: string; defaultHour?: string; personId?: string }>();
  return (
    <FormulaireUnique
      quandInitial="time"
      jourParDefaut={params.defaultDate}
      heureParDefautParam={params.defaultHour}
      personId={params.personId}
    />
  );
}
