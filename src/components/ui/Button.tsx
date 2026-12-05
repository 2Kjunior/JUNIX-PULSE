/**
 * Button — Design system Junix Pulse.
 * Variant primary : verre violet vif (VividGlassFill).
 * Autres variants : secondary, ghost, destructive (surfaces plates, sans dégradé).
 * Zones tactiles min 44pt (accessibilité).
 *
 * Migration P5 : Entièrement thématisé via useThemedStyles(makeButtonStyles)
 * - variant_secondary utilise theme.glass.control et theme.onSurface.primary
 * - variant_primary utilise les dégradés thématiques (palette.gradient)
 * - variant_ghost et destructive utilisent les tokens d'accent dynamiques
 */

import React from 'react';
import {
  Pressable,
  Text,
  StyleSheet,
  ActivityIndicator,
  View,
  ViewStyle,
  Platform,
} from 'react-native';
import { VividGlassFill } from '@/components/ui/VividGlassFill';
import { Rayon, Espacement, Typographie } from '@/constants/theme';
import type { PaletteTheme } from '@/constants/palettes';
import { useTheme } from '@/hooks/use-theme';
import { useStylesDuTheme } from '@/hooks/use-styles-du-theme';
import { avecOpacite } from '@/utils/couleur';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'destructive';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  loading?: boolean;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  style?: ViewStyle;
  testID?: string;
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  icon,
  iconPosition = 'left',
  style,
  testID,
}: ButtonProps) {
  const { palette } = useTheme();
  const styles = useStylesDuTheme(makeButtonStyles);
  const isDisabled = disabled || loading;

  const indicatorColor = variant === 'primary' ? '#FFFFFF' : palette.texte.principal;

  const content = loading ? (
    <ActivityIndicator
      size="small"
      color={indicatorColor}
    />
  ) : (
    <View style={styles.content}>
      {icon && iconPosition === 'left' && <View style={styles.iconLeft}>{icon}</View>}
      <Text style={[styles.label, styles[`label_${variant}`], styles[`labelSize_${size}`]]}>
        {label}
      </Text>
      {icon && iconPosition === 'right' && <View style={styles.iconRight}>{icon}</View>}
    </View>
  );

  if (variant === 'primary') {
    return (
      <Pressable
        onPress={onPress}
        disabled={isDisabled}
        style={({ pressed }) => [
          styles.base,
          styles.primaryBase,
          isDisabled && styles.disabled,
          style,
          pressed && !isDisabled && styles.pressed,
        ]}
        testID={testID}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ disabled: isDisabled }}
      >
        <View style={[styles.gradient, styles[`size_${size}`]]}>
          <VividGlassFill />
          {content}
        </View>
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        styles[`size_${size}`],
        styles[`variant_${variant}`],
        isDisabled && styles.disabled,
        style,
        pressed && !isDisabled && styles.pressed,
      ]}
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: isDisabled }}
    >
      {content}
    </Pressable>
  );
}

export function makeButtonStyles(theme: PaletteTheme) {
  const isDark = theme.mode === 'dark';

  return StyleSheet.create({
    base: {
      borderRadius: Rayon.plein,
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: 46, // Accessibilité : zone tactile minimale
      overflow: 'hidden',
    },

    primaryBase: {
      borderWidth: 1,
      borderTopColor: isDark ? 'rgba(255, 255, 255, 0.45)' : 'rgba(255, 255, 255, 0.80)',
      borderLeftColor: isDark ? 'rgba(255, 255, 255, 0.25)' : 'rgba(255, 255, 255, 0.50)',
      borderBottomColor: isDark ? 'rgba(255, 255, 255, 0.10)' : avecOpacite(theme.principal.defaut, 0.35),
      borderRightColor: isDark ? 'rgba(255, 255, 255, 0.10)' : avecOpacite(theme.principal.defaut, 0.25),
      ...Platform.select({
        ios: {
          shadowColor: theme.ombre.couleur,
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: isDark ? 0.38 : 0.25,
          shadowRadius: 14,
        },
        android: {
          // DEF-07 : Pas d'élévation sur conteneur avec overflow: 'hidden' pour supprimer l'anneau sombre Android
          elevation: 0,
        },
        default: {
          boxShadow: isDark
            ? `0 6px 24px -2px ${avecOpacite(theme.principal.defaut, 0.40)}`
            : `0 6px 20px -2px ${avecOpacite(theme.principal.defaut, 0.25)}`,
        },
      }),
    },

    pressed: {
      transform: [{ scale: 0.97 }],
    },

    // ─── Gradient wrapper (primary seulement) ──────────────────────────────────
    gradient: {
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: Rayon.plein,
      width: '100%',
    },

    // ─── Sizes ─────────────────────────────────────────────────────────────────
    size_sm: {
      paddingHorizontal: Espacement.md + 2,
      paddingVertical: Espacement.xs + 2,
      minHeight: 38,
    },
    size_md: {
      paddingHorizontal: Espacement.xl,
      paddingVertical: Espacement.sm + 4,
      minHeight: 48,
    },
    size_lg: {
      paddingHorizontal: Espacement.xl + 8,
      paddingVertical: Espacement.md + 2,
      minHeight: 54,
    },

    // ─── Variants (non-primary) ─────────────────────────────────────────────────
    variant_secondary: {
      backgroundColor: theme.verre.controle.backgroundColor,
      borderWidth: 1,
      borderColor: theme.verre.controle.borderColor,
      borderRadius: Rayon.plein,
    },
    variant_ghost: {
      backgroundColor: 'transparent',
      borderRadius: Rayon.plein,
    },
    variant_destructive: {
      backgroundColor: isDark ? 'rgba(239, 68, 68, 0.15)' : 'rgba(220, 38, 38, 0.10)',
      borderWidth: 1,
      borderColor: isDark ? 'rgba(239, 68, 68, 0.45)' : 'rgba(220, 38, 38, 0.30)',
      borderRadius: Rayon.plein,
    },

    disabled: {
      opacity: 0.4,
    },

    // ─── Labels ────────────────────────────────────────────────────────────────
    label: {
      ...Typographie.etiquetteGrande,
      letterSpacing: 0.1,
    },
    label_primary: {
      color: '#FFFFFF', // Texte blanc éclatant conforme au CTA dégradé
      fontWeight: '700',
    },
    label_secondary: {
      color: theme.texte.principal, // Dynamique : lisible en sombre et en clair
      fontWeight: '600',
    },
    label_ghost: {
      color: theme.principal.defaut,
      fontWeight: '600',
    },
    label_destructive: {
      color: theme.erreur.defaut,
      fontWeight: '600',
    },

    labelSize_sm: { fontSize: 13 },
    labelSize_md: { fontSize: 15 },
    labelSize_lg: { fontSize: 17 },

    // ─── Icônes ────────────────────────────────────────────────────────────────
    content: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    iconLeft: {
      marginRight: Espacement.xs + 2,
    },
    iconRight: {
      marginLeft: Espacement.xs + 2,
    },
  });
}
