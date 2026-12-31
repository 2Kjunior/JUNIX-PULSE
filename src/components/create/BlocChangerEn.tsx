/**
 * Le bloc « Changer en… » (fiche 064 c), au-dessus d'« Envoyer » sur la page d'une tâche, d'un
 * rappel et d'un moment : les deux autres sortes. Un choix ouvre le formulaire de modification
 * déjà sur la nouvelle sorte, avec l'encadré de ce qui est gardé et perdu. Rien pour une chose faite ;
 * un rappel qui se répète voit « Moment » en pointillés, avec la raison.
 */
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';

import { GlowCard } from '@/components/ui/GlowCard';
import { couleurSorte } from '@/constants/familles';
import { Espacement, Rayon, Typographie } from '@/constants/theme';
import type { SorteElement } from '@/domain/entities';
import { sortesProposees, type EtatDeLaChose } from '@/domain/rules/regles-changer-en';
import { routeModifier } from '@/features/create/new-item-route';
import { useTheme } from '@/hooks/use-theme';
import { useT } from '@/i18n';

const ICONES: Readonly<Record<SorteElement, keyof typeof Ionicons.glyphMap>> = {
  task: 'checkbox-outline',
  reminder: 'notifications-outline',
  event: 'calendar-outline',
};

export function BlocChangerEn({ sorte, id, etat }: { sorte: SorteElement; id: string; etat: EtatDeLaChose }) {
  const t = useT();
  const { palette } = useTheme();
  const choix = sortesProposees(sorte, etat);
  if (choix.length === 0) return null;
  const pointilles = choix.find(un => !un.permise);

  return (
    <GlowCard tone="neutral">
      <View style={{ gap: Espacement.sm }} testID="change-to">
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: Espacement.xs }}>
          <Ionicons name="swap-horizontal-outline" size={18} color={palette.texte.principal} />
          <Text style={{ ...Typographie.titreMoyen, color: palette.texte.principal }} accessibilityRole="header">{t('changeTo.title')}</Text>
        </View>
        <Text style={{ ...Typographie.corpsPetit, color: palette.texte.variante }}>{t('changeTo.hint')}</Text>
        <View style={{ flexDirection: 'row', gap: Espacement.sm }}>
          {choix.map(({ vers, permise }) => {
            const couleur = couleurSorte(palette, vers);
            return (
              <TouchableOpacity
                key={vers}
                onPress={() => router.push(routeModifier(sorte, id, { vers, depuisDetail: true }))}
                disabled={!permise}
                accessibilityRole="button"
                accessibilityLabel={`${t('changeTo.title')} ${t(`changeTo.${vers}`)}. ${t(`changeTo.${vers}Hint`)}`}
                accessibilityState={{ disabled: !permise }}
                testID={`change-to-${vers}`}
                style={{
                  flex: 1,
                  minHeight: 64,
                  borderRadius: Rayon.lg,
                  borderWidth: 1,
                  borderStyle: permise ? 'solid' : 'dashed',
                  borderColor: permise ? `${couleur}66` : palette.texte.desactive,
                  padding: Espacement.sm,
                  gap: 2,
                  opacity: permise ? 1 : 0.6,
                }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: Espacement.xs }}>
                  <Ionicons name={ICONES[vers]} size={16} color={permise ? couleur : palette.texte.variante} />
                  <Text style={{ ...Typographie.etiquetteGrande, fontWeight: '700', color: permise ? couleur : palette.texte.variante }}>
                    {t(`changeTo.${vers}`)}
                  </Text>
                </View>
                <Text style={{ ...Typographie.corpsPetit, color: palette.texte.variante }}>{t(`changeTo.${vers}Hint`)}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
        {pointilles ? (
          <Text style={{ ...Typographie.corpsPetit, color: palette.texte.variante }} testID="change-to-later">
            {t('changeTo.repeatingLater')}
          </Text>
        ) : null}
      </View>
    </GlowCard>
  );
}
