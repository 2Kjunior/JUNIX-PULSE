/**
 * PillTopBar — Barre de sélection / filtrage supérieure unifiée.
 * Conforme au design Stitch et à la maquette de référence :
 * - Capsule sombre vitrée (dark glassmorphism)
 * - Onglet actif : capsule améthyste translucide avec liseré violet néon (#A881F3),
 *   label blanc net et badge pill actif
 * - Onglet inactif : icône et label atténués, badge discret
 */

import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  Rayon,
  Espacement,
  Typographie,
  Police,
} from '@/constants/theme';
import type { PaletteTheme } from '@/constants/palettes';
import { useTheme } from '@/hooks/use-theme';
import { useStylesDuTheme } from '@/hooks/use-styles-du-theme';

export interface PillTabItem<T extends string = string> {
  key: T;
  label: string;
  count?: number;
  icon?: keyof typeof Ionicons.glyphMap;
}

interface PillTopBarProps<T extends string = string> {
  tabs: PillTabItem<T>[];
  activeTab: T;
  onTabChange: (key: T) => void;
  style?: ViewStyle;
}

export function PillTopBar<T extends string = string>({
  tabs,
  activeTab,
  onTabChange,
  style,
}: PillTopBarProps<T>) {
  const { palette } = useTheme();
  const styles = useStylesDuTheme(makePillTopBarStyles);

  return (
    <View style={[styles.wrapper, style]}>
      <View style={styles.container}>
        {tabs.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              style={[styles.tabItem, isActive && styles.tabItemActive]}
              onPress={() => onTabChange(tab.key)}
              activeOpacity={0.75}
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
              aria-selected={isActive}
              accessibilityLabel={`${tab.label}${tab.count !== undefined ? `, ${tab.count}` : ''}`}
            >
              {tab.icon && (
                <Ionicons
                  name={tab.icon}
                  size={14}
                  color={isActive ? palette.principal.defaut : palette.texte.variante}
                />
              )}
              <Text
                style={[styles.label, isActive && styles.labelActive]}
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                {tab.label}
              </Text>
              {tab.count !== undefined && (
                <View style={[styles.badge, isActive && styles.badgeActive]}>
                  <Text style={[styles.badgeText, isActive && styles.badgeTextActive]}>
                    {tab.count}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const makePillTopBarStyles = (theme: PaletteTheme) =>
  StyleSheet.create({
    wrapper: {
      paddingHorizontal: Espacement.lg,
      marginBottom: Espacement.md,
    },
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.surface.conteneur,
      borderRadius: Rayon.plein,
      padding: 4,
      borderWidth: 1,
      borderColor: theme.contour.variante,
      ...Platform.select({
        ios: {
          shadowColor: '#000000',
          shadowOffset: { width: 0, height: 3 },
          shadowOpacity: theme.mode === 'dark' ? 0.35 : 0.1,
          shadowRadius: 10,
        },
        android: {
          elevation: 4,
        },
        default: {
          boxShadow: '0 4px 16px -2px rgba(0, 0, 0, 0.40)',
        },
      }),
    },
    tabItem: {
      // Each pill takes its natural width and shares what is left: a long label gets more room
      // than "Tout", instead of being cut on a phone (sheet 015)
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: 'auto',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 7,
      paddingHorizontal: 8,
      borderRadius: Rayon.plein,
      gap: 6,
      borderWidth: 1,
      borderColor: 'transparent',
      minHeight: 48,
    },
    tabItemActive: {
      backgroundColor: theme.principal.conteneur,
      borderColor: theme.principal.defaut + '80',
    },
    label: {
      ...Typographie.etiquetteMoyenne,
      color: theme.texte.variante,
      fontFamily: Police?.medium,
      fontSize: 13,
      flexShrink: 1,
    },
    labelActive: {
      color: theme.texte.principal,
      fontWeight: '700',
      fontFamily: Police?.bold,
    },
    badge: {
      backgroundColor: theme.surface.haut,
      borderRadius: Rayon.plein,
      paddingHorizontal: 7,
      paddingVertical: 1.5,
      borderWidth: 1,
      borderColor: theme.contour.variante,
      minWidth: 20,
      alignItems: 'center',
      justifyContent: 'center',
    },
    badgeActive: {
      borderColor: theme.principal.defaut,
      backgroundColor: theme.principal.conteneur,
    },
    badgeText: {
      ...Typographie.etiquettePetite,
      fontSize: 12,
      color: theme.texte.variante,
      fontFamily: Police?.medium,
    },
    badgeTextActive: {
      color: theme.principal.texteSurConteneur,
      fontWeight: '700',
      fontFamily: Police?.bold,
    },
  });

