/** Modifier (fiche 064) : le formulaire unique, rempli. Route /reminders/edit/[id]. */
import { useLocalSearchParams } from 'expo-router';
import React from 'react';

import { FormulaireUnique } from '@/features/create/FormulaireUnique';

export default function EditScreen() {
  // to : « Changer en… » (fiche 064 c) ; from=detail : ouvert depuis la page de la chose
  const { id, to, from } = useLocalSearchParams<{ id: string; to?: string; from?: string }>();
  const vers = to === 'task' || to === 'reminder' || to === 'event' ? to : undefined;
  return <FormulaireUnique modification={{ sorte: 'reminder', id }} changerVers={vers} depuisDetail={from === 'detail'} />;
}
