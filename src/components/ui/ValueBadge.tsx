/**
 * ValueBadge — Badge pill de proposition de valeur (onboarding R-02).
 * Icône vectorielle + titre + sous-titre court.
 * Jamais d'emoji — règle A.1.
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Espacement, Rayon, Typographie } from '@/constants/theme';
import type { PaletteTheme } from '@/constants/palettes';
import { useTheme } from '@/hooks/use-theme';
import { useStylesDuTheme } from '@/hooks/use-styles-du-theme';

type IoniconName = keyof typeof Ionicons.glyphMap;

interface ValueBadgeProps {
  icon: IoniconName;
  title: string;
  subtitle: string;
  accentColor?: string;
}

export function ValueBadge({
  icon,
  title,
  subtitle,
  accentColor,
}: ValueBadgeProps) {
  const { palette } = useTheme();
  const styles = useStylesDuTheme(makeValueBadgeStyles);
  const effectiveAccent = accentColor ?? palette.principal.defaut;

  return (
    <View style={styles.badge}>
      <View style={[styles.iconContainer, { borderColor: effectiveAccent + '30' }]}>
        <Ionicons name={icon} size={20} color={effectiveAccent} />
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
    </View>
  );
}

const makeValueBadgeStyles = (theme: PaletteTheme) =>
  StyleSheet.create({
    badge: {
      flex: 1,
      backgroundColor: theme.surface.conteneur,
      borderRadius: Rayon.lg,
      borderWidth: 1,
      borderColor: theme.contour.variante,
      padding: Espacement.md,
      alignItems: 'center',
      gap: Espacement.xs,
      minHeight: 96,
      justifyContent: 'center',
    },
    iconContainer: {
      width: 36,
      height: 36,
      borderRadius: Rayon.plein,
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.principal.conteneur + '33',
      marginBottom: 2,
    },
    title: {
      ...Typographie.etiquetteMoyenne,
      color: theme.texte.principal,
      textAlign: 'center',
    },
    subtitle: {
      ...Typographie.etiquettePetite,
      color: theme.texte.desactive,
      textAlign: 'center',
      lineHeight: 14,
    },
  });

