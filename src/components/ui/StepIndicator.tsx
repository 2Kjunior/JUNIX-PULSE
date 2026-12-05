/**
 * StepIndicator — Indicateur de progression d'onboarding.
 * Barres horizontales (style R-02) : terminé / actif / à venir.
 * Réutilisé sur tous les écrans d'onboarding, jamais dans l'app principale.
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Espacement, Typographie } from '@/constants/theme';
import type { PaletteTheme } from '@/constants/palettes';
import { useT } from '@/i18n';
import { useStylesDuTheme } from '@/hooks/use-styles-du-theme';

interface StepIndicatorProps {
  total: number;
  current: number; // 1-indexed
  showLabel?: boolean;
}

export function StepIndicator({ total, current, showLabel = true }: StepIndicatorProps) {
  const styles = useStylesDuTheme(makeStepIndicatorStyles);
  const t = useT();

  return (
    <View style={styles.container}>
      {showLabel && (
        <Text style={styles.label} accessibilityLabel={t('step.a11y', { current, total })}>
          {t('step.label', { current, total })}
        </Text>
      )}
      <View style={styles.bars} accessibilityRole="progressbar">
        {Array.from({ length: total }, (_, i) => {
          const stepNum = i + 1;
          const isDone = stepNum < current;
          const isActive = stepNum === current;
          return (
            <View
              key={i}
              style={[
                styles.bar,
                isDone && styles.barDone,
                isActive && styles.barActive,
              ]}
            />
          );
        })}
      </View>
    </View>
  );
}

const makeStepIndicatorStyles = (theme: PaletteTheme) =>
  StyleSheet.create({
    container: {
      marginBottom: Espacement.xl,
    },
    label: {
      ...Typographie.etiquettePetite,
      color: theme.texte.desactive,
      letterSpacing: 1.2,
      marginBottom: Espacement.sm,
    },
    bars: {
      flexDirection: 'row',
      gap: 6,
    },
    bar: {
      flex: 1,
      height: 3,
      borderRadius: 2,
      backgroundColor: theme.contour.variante,
    },
    barDone: {
      backgroundColor: theme.principal.defaut,
      opacity: 0.5,
    },
    barActive: {
      backgroundColor: theme.principal.defaut,
      opacity: 1,
    },
  });

