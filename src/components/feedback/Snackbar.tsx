/**
 * Snackbar — Notification contextuelle avec action optionnelle (undo).
 * Utilisé pour les suppressions réversibles (30 secondes selon contrat).
 * BR : suppression logique avec possibilité d'annulation pendant ~30 secondes.
 */


import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from 'react-native';
import { Rayon, Espacement, Typographie } from '@/constants/theme';
import type { PaletteTheme } from '@/constants/palettes';
import { useStylesDuTheme } from '@/hooks/use-styles-du-theme';
import { useEtatAppli } from '@/store/etat-appli';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export function Snackbar() {
  const { bandeau, masquerBandeau } = useEtatAppli();
  const styles = useStylesDuTheme(makeSnackbarStyles);
  const [translateY] = useState(() => new Animated.Value(100));
  const [opacity] = useState(() => new Animated.Value(0));
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (bandeau?.visible) {
      // Apparition
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();

      // Auto-dismiss
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        dismiss();
      }, bandeau.dureeMs);
    } else {
      dismiss();
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs for each new message only; dismiss and the animated values do not change it
  }, [bandeau]);

  function dismiss() {
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: 100,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start(() => masquerBandeau());
  }

  if (!bandeau) return null;

  const bottomOffset = insets.bottom + 80; // Au-dessus de la tab bar

  return (
    <Animated.View
      style={[
        styles.container,
        {
          bottom: bottomOffset,
          transform: [{ translateY }],
          opacity,
        },
      ]}
      accessibilityLiveRegion="polite"
      accessibilityLabel={bandeau.message}
    >
      <Text style={styles.message} numberOfLines={2}>
        {bandeau.message}
      </Text>
      {bandeau.libelleAction && bandeau.surAction && (
        <TouchableOpacity
          onPress={() => {
            if (timerRef.current) clearTimeout(timerRef.current);
            bandeau.surAction?.();
            masquerBandeau();
          }}
          style={styles.action}
          accessibilityRole="button"
          accessibilityLabel={bandeau.libelleAction}
        >
          <Text style={styles.actionLabel}>{bandeau.libelleAction}</Text>
        </TouchableOpacity>
      )}
    </Animated.View>
  );
}

const makeSnackbarStyles = (theme: PaletteTheme) =>
  StyleSheet.create({
    container: {
      position: 'absolute',
      left: Espacement.lg,
      right: Espacement.lg,
      backgroundColor: theme.verre.navigation.backgroundColor,
      borderWidth: 1,
      borderColor: theme.verre.navigation.borderColor,
      borderRadius: Rayon.lg,
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: Espacement.md,
      paddingHorizontal: Espacement.lg,
      minHeight: 48,
      zIndex: 1000,
      // Ombre légère sur iOS ; pas d'elevation Android, elle se verrait à travers le verre
      ...Platform.select({
        ios: {
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.3,
          shadowRadius: 8,
        },
      }),
    },
    message: {
      ...Typographie.corpsMoyen,
      color: theme.texte.principal,
      flex: 1,
    },
    action: {
      marginLeft: Espacement.md,
      paddingVertical: Espacement.xs,
      paddingHorizontal: Espacement.sm,
      minHeight: 48,
      justifyContent: 'center',
    },
    actionLabel: {
      ...Typographie.etiquetteGrande,
      color: theme.principal.defaut,
    },
  });

