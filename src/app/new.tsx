/**
 * Une chose nouvelle (fiches 063 et 064 b) : le formulaire unique, ouvert par la fenêtre
 * « Ajouter », par un créneau du Planning, ou par « Refaire » (rempli comme une chose d'origine).
 */
import { useLocalSearchParams } from 'expo-router';
import React from 'react';

import { FormulaireUnique } from '@/features/create/FormulaireUnique';
import type { ReponseQuand } from '@/domain/rules/regles-formulaire-unique';

const REPONSES: readonly string[] = ['none', 'day', 'time', 'range'];
const SORTES: readonly string[] = ['task', 'reminder', 'event'];

export default function NouvelleChoseScreen() {
  const params = useLocalSearchParams<{
    defaultDate?: string;
    defaultHour?: string;
    personId?: string;
    alert?: string;
    when?: string;
    copyOf?: string;
    copyKind?: string;
  }>();
  const copie =
    params.copyOf && params.copyKind && SORTES.includes(params.copyKind)
      ? { sorte: params.copyKind as 'task' | 'reminder' | 'event', id: params.copyOf }
      : undefined;
  return (
    <FormulaireUnique
      jourParDefaut={params.defaultDate}
      heureParDefautParam={params.defaultHour}
      personId={params.personId}
      alerte={params.alert === '1'}
      quandInitial={params.when && REPONSES.includes(params.when) ? (params.when as ReponseQuand) : undefined}
      copie={copie}
    />
  );
}
