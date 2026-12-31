/**
 * Route de secours pour les URLs non reconnues (Vague 10 - Système).
 * Requise par Expo Router pour éviter un crash sur route inconnue.
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Espacement, Rayon, Typographie } from '@/constants/theme';
import type { PaletteTheme } from '@/constants/palettes';
import { useTheme } from '@/hooks/use-theme';
import { useStylesDuTheme } from '@/hooks/use-styles-du-theme';
import { useT } from '@/i18n';
import { Button } from '@/components/ui/Button';

export default function NotFoundScreen() {
  const { palette } = useTheme();
  const styles = useStylesDuTheme(makeNotFoundStyles);
  const t = useT();

  return (
    <View style={styles.container}>
      <View style={styles.iconCircle}>
        <Ionicons name="compass-outline" size={44} color={palette.texte.desactive} />
      </View>
      <Text style={styles.title} accessibilityRole="header">{t('notFound.title')}</Text>
      <Text style={styles.subtitle}>
        {t('notFound.text')}
      </Text>
      <View style={styles.actionContainer}>
        <Button
          label={t('notFound.home')}
          onPress={() => router.replace('/(tabs)')}
          variant="primary"
          size="md"
        />
      </View>
    </View>
  );
}

const makeNotFoundStyles = (theme: PaletteTheme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.surface.base,
      alignItems: 'center',
      justifyContent: 'center',
      padding: Espacement.xl,
    },
    iconCircle: {
      width: 80,
      height: 80,
      borderRadius: Rayon.plein,
      backgroundColor: theme.surface.conteneur,
      borderWidth: 1,
      borderColor: theme.contour.variante,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: Espacement.lg,
    },
    title: {
      ...Typographie.enteteMoyen,
      color: theme.texte.principal,
      marginBottom: Espacement.xs,
      textAlign: 'center',
    },
    subtitle: {
      ...Typographie.corpsMoyen,
      color: theme.texte.variante,
      textAlign: 'center',
      lineHeight: 22,
      marginBottom: Espacement.xl,
      maxWidth: 280,
    },
    actionContainer: {
      width: '100%',
      maxWidth: 240,
    },
  });

