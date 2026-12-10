/** Nouvelle chose à faire (fiche 064) : le formulaire unique sur « Un jour », Me prévenir allumé avec ?alert=1. */
import { useLocalSearchParams } from 'expo-router';
import React from 'react';

import { FormulaireUnique } from '@/features/create/FormulaireUnique';

export default function NewTaskScreen() {
  const params = useLocalSearchParams<{ defaultDate?: string; personId?: string; alert?: string }>();
  return <FormulaireUnique quandInitial="day" alerte={params.alert === '1'} jourParDefaut={params.defaultDate} personId={params.personId} />;
}
