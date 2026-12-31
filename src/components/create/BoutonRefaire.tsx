/**
 * « Refaire » (fiche 064 b), en haut de la page d'une tâche, d'un rappel et d'un moment : le mot
 * est écrit, car une icône seule se lisait « copier ». Il ouvre le formulaire rempli comme cette
 * chose, pour en créer une nouvelle ; celle-ci reste à sa place.
 */
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { Text, TouchableOpacity } from 'react-native';

import { Espacement, Rayon, Typographie } from '@/constants/theme';
import type { SorteElement } from '@/domain/entities';
import { routeRefaire } from '@/features/create/new-item-route';
import { useTheme } from '@/hooks/use-theme';
import { useT } from '@/i18n';

export function BoutonRefaire({ sorte, id, testID }: { sorte: SorteElement; id: string; testID: string }) {
  const t = useT();
  const { theme } = useTheme();
  return (
    <TouchableOpacity
      onPress={() => router.push(routeRefaire(sorte, id))}
      accessibilityRole="button"
      accessibilityLabel={`${t('unique.redo')}. ${t('unique.redoHint')}`}
      testID={testID}
      style={{
        minHeight: 48, justifyContent: 'center',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        alignSelf: 'center',
        paddingVertical: Espacement.xs,
        paddingHorizontal: Espacement.sm,
        marginHorizontal: Espacement.xs,
        borderRadius: Rayon.plein,
        borderWidth: 1,
        borderColor: theme.principal.defaut,
      }}
    >
      <Ionicons name="refresh-outline" size={15} color={theme.principal.defaut} />
      <Text style={{ ...Typographie.etiquetteGrande, color: theme.principal.defaut, fontWeight: '700' }}>{t('unique.redo')}</Text>
    </TouchableOpacity>
  );
}
