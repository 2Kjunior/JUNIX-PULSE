/**
 * Onboarding, screen 2 of 5: what Junix Pulse does best (study 001, 16.13; sheet 044).
 *
 * Four flagship features, not everything (the rest is found while using the app). Pulse points
 * at each card in turn: the screen tells the guide where the cards are, once it has slid in.
 */
import React, { useEffect, useRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { DEFINITIONS_ATOUTS, ATOUTS_ACCUEIL } from '@/constants/atouts-accueil';
import type { PaletteTheme } from '@/constants/palettes';
import { Rayon, Espacement, Typographie } from '@/constants/theme';
import { setDiscoverCardsY } from '@/features/mascot/onboarding-guide-state';
import { GUIDE_ROOM, OnboardingFrame } from '@/features/onboarding/OnboardingFrame';
import { useTheme } from '@/hooks/use-theme';
import { useStylesDuTheme } from '@/hooks/use-styles-du-theme';
import { useT } from '@/i18n';
import { avecOpacite } from '@/utils/couleur';

export default function OnboardingDiscover() {
  const t = useT();
  const { palette } = useTheme();
  const styles = useStylesDuTheme(makeOnboardingDiscoverStyles);

  // Where each card is, for the guide that points at them
  const cardRefs = useRef<(React.ComponentRef<typeof View> | null)[]>([]);
  useEffect(() => {
    const timer = setTimeout(() => {
      const centres: number[] = [];
      let measured = 0;
      cardRefs.current.forEach((card, index) => {
        card?.measureInWindow((_x, y, _w, h) => {
          centres[index] = y + h / 2;
          measured += 1;
          if (measured === ATOUTS_ACCUEIL.length) setDiscoverCardsY(centres);
        });
      });
    }, 600);
    return () => {
      clearTimeout(timer);
      setDiscoverCardsY([]);
    };
  }, []);

  return (
    <OnboardingFrame
      step={2}
      onSkip={() => router.push('/(onboarding)/permissions')}
      // Pulse sits at the top right with its bubble: room for it above the title
      guideRoom={GUIDE_ROOM}
      title={t('onb.features.title')}
      cta={{ label: t('common.continue'), onPress: () => router.push('/(onboarding)/personalize'), testID: 'onboarding-discover-next' }}
    >
      {ATOUTS_ACCUEIL.map((feature, index) => {
        const definition = DEFINITIONS_ATOUTS[feature];
        const color = definition.couleur(palette);
        const title = t(definition.cleTitre);
        const desc = t(definition.cleDescription);
        return (
          <View
            key={feature}
            ref={node => {
              cardRefs.current[index] = node;
            }}
            collapsable={false}
            style={styles.card}
            accessible
            accessibilityLabel={`${title}. ${desc}`}
          >
            <View style={[styles.icon, { backgroundColor: avecOpacite(color, 0.16) }]}>
              <Ionicons name={definition.icone} size={22} color={color} />
            </View>
            <View style={styles.body}>
              <Text style={styles.cardTitle}>{title}</Text>
              <Text style={styles.cardDesc}>{desc}</Text>
            </View>
          </View>
        );
      })}
      <View style={styles.private}>
        <Ionicons name="lock-closed-outline" size={16} color={palette.texte.variante} />
        <Text style={styles.privateText}>{t('onb.features.private')}</Text>
      </View>
    </OnboardingFrame>
  );
}

function makeOnboardingDiscoverStyles(theme: PaletteTheme) {
  return StyleSheet.create({
    card: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Espacement.md,
      padding: Espacement.md,
      borderRadius: Rayon.lg,
      backgroundColor: theme.surface.conteneur,
    },
    icon: {
      width: 44,
      height: 44,
      borderRadius: Rayon.md,
      alignItems: 'center',
      justifyContent: 'center',
    },
    body: {
      flex: 1,
      gap: 2,
    },
    cardTitle: {
      ...Typographie.titreGrand,
      color: theme.texte.principal,
    },
    cardDesc: {
      ...Typographie.corpsMoyen,
      color: theme.texte.variante,
    },
    private: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      marginTop: Espacement.sm,
    },
    privateText: {
      ...Typographie.corpsMoyen,
      color: theme.texte.variante,
    },
  });
}
