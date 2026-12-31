/**
 * Composants de feedback — États vides, chargement, erreur.
 * BR-024 : les écrans doivent couvrir leurs états vides et erreurs.
 */

import React from 'react';
import { View, Text, ActivityIndicator, StyleSheet, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Espacement, Typographie, Rayon } from '@/constants/theme';
import type { PaletteTheme } from '@/constants/palettes';
import { useTheme } from '@/hooks/use-theme';
import { useStylesDuTheme } from '@/hooks/use-styles-du-theme';
import { Button } from '../ui/Button';
import { useT } from '@/i18n';

// ─── État vide ────────────────────────────────────────────────────────────────

interface EmptyStateProps {
  icon?: string;
  iconName?: keyof typeof Ionicons.glyphMap;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  style?: ViewStyle;
  testID?: string;
}

export function EmptyState({
  icon,
  iconName,
  title,
  description,
  actionLabel,
  onAction,
  style,
  testID,
}: EmptyStateProps) {
  const { palette } = useTheme();
  const styles = useStylesDuTheme(makeStatesStyles);

  return (
    <View style={[styles.centered, style]} testID={testID}>
      <View style={styles.emptyIconContainer}>
        {iconName ? (
          <Ionicons name={iconName} size={36} color={palette.texte.desactive} />
        ) : icon && icon !== '✦' ? (
          <Text style={styles.emptyIcon} accessibilityElementsHidden>
            {icon}
          </Text>
        ) : (
          <Ionicons name="sparkles-outline" size={36} color={palette.texte.desactive} />
        )}
      </View>
      <Text style={styles.emptyTitle} accessibilityRole="header">{title}</Text>
      {description && (
        <Text style={styles.emptyDescription}>{description}</Text>
      )}
      {actionLabel && onAction && (
        <View style={styles.emptyAction}>
          <Button
            label={actionLabel}
            onPress={onAction}
            variant="secondary"
            size="sm"
          />
        </View>
      )}
    </View>
  );
}

// ─── État de chargement ───────────────────────────────────────────────────────

interface LoadingStateProps {
  message?: string;
  style?: ViewStyle;
  testID?: string;
}

export function LoadingState({ message, style, testID }: LoadingStateProps) {
  const { palette } = useTheme();
  const styles = useStylesDuTheme(makeStatesStyles);

  return (
    <View style={[styles.centered, style]} testID={testID}>
      <ActivityIndicator size="large" color={palette.principal.defaut} />
      {message && <Text style={styles.loadingMessage}>{message}</Text>}
    </View>
  );
}

// ─── État d'erreur ────────────────────────────────────────────────────────────

interface ErrorStateProps {
  title?: string;
  message: string;
  retryLabel?: string;
  onRetry?: () => void;
  style?: ViewStyle;
  testID?: string;
}

export function ErrorState({
  title,
  message,
  retryLabel,
  onRetry,
  style,
  testID,
}: ErrorStateProps) {
  const { palette } = useTheme();
  const styles = useStylesDuTheme(makeStatesStyles);
  const t = useT();

  return (
    <View style={[styles.centered, style]} testID={testID}>
      <View style={styles.errorIconContainer}>
        <Ionicons name="alert-circle-outline" size={28} color={palette.erreur.defaut} />
      </View>
      <Text style={styles.errorTitle} accessibilityRole="header">{title ?? t('common.genericError')}</Text>
      <Text style={styles.errorMessage}>{message}</Text>
      {onRetry && (
        <View style={styles.emptyAction}>
          <Button label={retryLabel ?? t('states.retry')} onPress={onRetry} variant="secondary" size="sm" />
        </View>
      )}
    </View>
  );
}

// ─── Squelette de chargement (inline, pour les listes) ───────────────────────

interface SkeletonProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
}

export function Skeleton({ width = '100%', height = 16, borderRadius = 8, style }: SkeletonProps) {
  const styles = useStylesDuTheme(makeStatesStyles);

  return (
    <View
      style={[
        styles.skeleton,
        { width: width as number, height, borderRadius },
        style,
      ]}
      accessibilityElementsHidden
    />
  );
}

const makeStatesStyles = (theme: PaletteTheme) =>
  StyleSheet.create({
    centered: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: Espacement.xl,
    },

    // Vide
    emptyIconContainer: {
      marginBottom: Espacement.md,
      alignItems: 'center',
      justifyContent: 'center',
    },
    emptyIcon: {
      fontSize: 40,
      marginBottom: Espacement.md,
      color: theme.texte.variante,
      opacity: 0.5,
    },
    emptyTitle: {
      ...Typographie.titreGrand,
      color: theme.texte.principal,
      textAlign: 'center',
      marginBottom: Espacement.sm,
    },
    emptyDescription: {
      ...Typographie.corpsMoyen,
      color: theme.texte.variante,
      textAlign: 'center',
      lineHeight: 20,
    },
    emptyAction: {
      marginTop: Espacement.lg,
    },

    // Chargement
    loadingMessage: {
      ...Typographie.corpsMoyen,
      color: theme.texte.variante,
      marginTop: Espacement.md,
      textAlign: 'center',
    },

    // Erreur
    errorIconContainer: {
      width: 56,
      height: 56,
      borderRadius: Rayon.plein,
      backgroundColor: theme.erreur.conteneur,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: Espacement.md,
    },
    errorIcon: {
      fontSize: 24,
      color: theme.erreur.defaut,
    },
    errorTitle: {
      ...Typographie.titreGrand,
      color: theme.texte.principal,
      textAlign: 'center',
      marginBottom: Espacement.xs,
    },
    errorMessage: {
      ...Typographie.corpsMoyen,
      color: theme.texte.variante,
      textAlign: 'center',
      lineHeight: 20,
    },

    // Skeleton
    skeleton: {
      backgroundColor: theme.surface.haut,
    },
  });

