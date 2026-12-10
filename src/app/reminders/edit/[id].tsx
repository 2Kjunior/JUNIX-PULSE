/** Modifier (fiche 064) : le formulaire unique, rempli. Route /reminders/edit/[id]. */
import { useLocalSearchParams } from 'expo-router';
import React from 'react';

import { FormulaireUnique } from '@/features/create/FormulaireUnique';

export default function EditScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <FormulaireUnique modification={{ sorte: 'reminder', id }} />;
}
