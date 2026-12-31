/**
 * OnboardingFrame: the frame shared by the 5 onboarding screens (study 001, 16.13; sheet 044).
 *
 * The progress bar and « Passer » at the top, the content in the middle, and the button to go
 * on always at the bottom, at the same place on every screen (it used to move up and down).
 */

import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/Button';
import type { PaletteTheme } from '@/constants/palettes';
import { Rayon, Espacement, Typographie } from '@/constants/theme';
import { useStylesDuTheme } from '@/hooks/use-styles-du-theme';
import { useT } from '@/i18n';

/** The room kept above the title for Pulse and a bubble of two lines. */
export const GUIDE_ROOM = 96;

/** The number of onboarding screens: five at most (the user's rule). */
export const ONBOARDING_SCREEN_COUNT = 5;

interface OnboardingFrameProps {
  /** 1 to 5. */
  step: number;
  /** « Passer » (or another word); absent: no button at the top right. */
  onSkip?: () => void;
  skipLabel?: string;
  title?: string;
  subtitle?: string;
  children?: ReactNode;
  cta: { label: string; onPress: () => void; loading?: boolean; disabled?: boolean; testID?: string };
  /** A small line under the button (« J'ai une sauvegarde »). */
  below?: ReactNode;
  /** Centre the content vertically (Bonjour, the permission). */
  centered?: boolean;
  /** Room above the title for Pulse and its bubble, on the screens where it sits at the top. */
  guideRoom?: number;
  testID?: string;
}

export function OnboardingFrame({ step, onSkip, skipLabel, title, subtitle, children, cta, below, centered = false, guideRoom = 0, testID }: OnboardingFrameProps) {
  const t = useT();
  const insets = useSafeAreaInsets();
  const styles = useStylesDuTheme(makeOnboardingFrameStyles);

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined} testID={testID}>
      <View style={[styles.top, { paddingTop: insets.top + Espacement.md }]}>
        <View
          style={styles.bar}
          accessible
          accessibilityRole="progressbar"
          accessibilityLabel={t('step.a11y', { current: step, total: ONBOARDING_SCREEN_COUNT })}
        >
          {Array.from({ length: ONBOARDING_SCREEN_COUNT }, (_, index) => (
            <View key={index} style={[styles.segment, index < step && styles.segmentOn]} />
          ))}
        </View>
        {onSkip ? (
          <TouchableOpacity onPress={onSkip} style={styles.skip} accessibilityRole="button" testID="onboarding-skip">
            <Text style={styles.skipText}>{skipLabel ?? t('common.skip')}</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.content, centered && styles.contentCentered]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {guideRoom > 0 ? <View style={{ height: guideRoom }} /> : null}
        {title ? <Text style={[styles.title, centered && styles.textCentered]} accessibilityRole="header">{title}</Text> : null}
        {subtitle ? <Text style={[styles.subtitle, centered && styles.textCentered]}>{subtitle}</Text> : null}
        {children}
      </ScrollView>

      <View style={[styles.bottom, { paddingBottom: insets.bottom + Espacement.lg }]}>
        <Button
          label={cta.label}
          onPress={cta.onPress}
          loading={cta.loading}
          disabled={cta.disabled}
          variant="primary"
          size="lg"
          style={styles.cta}
          testID={cta.testID}
        />
        {below ? <View style={styles.below}>{below}</View> : null}
      </View>
    </KeyboardAvoidingView>
  );
}

function makeOnboardingFrameStyles(theme: PaletteTheme) {
  return StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: theme.surface.base,
    },
    top: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Espacement.md,
      paddingHorizontal: Espacement.xl,
      paddingBottom: Espacement.md,
    },
    bar: {
      flex: 1,
      flexDirection: 'row',
      gap: 4,
    },
    segment: {
      flex: 1,
      height: 4,
      borderRadius: 2,
      backgroundColor: theme.contour.variante,
    },
    segmentOn: {
      backgroundColor: theme.principal.defaut,
    },
    skip: {
      minHeight: 48,
      justifyContent: 'center',
      paddingLeft: Espacement.sm,
    },
    skipText: {
      ...Typographie.etiquetteGrande,
      color: theme.texte.variante,
    },
    scroll: {
      flex: 1,
    },
    content: {
      paddingHorizontal: Espacement.xl,
      paddingBottom: Espacement.lg,
      gap: Espacement.md,
    },
    contentCentered: {
      flexGrow: 1,
      justifyContent: 'center',
    },
    title: {
      ...Typographie.affichageMoyen,
      color: theme.texte.principal,
      fontWeight: '700',
    },
    subtitle: {
      ...Typographie.corpsGrand,
      color: theme.texte.variante,
    },
    textCentered: {
      textAlign: 'center',
    },
    bottom: {
      paddingHorizontal: Espacement.xl,
      paddingTop: Espacement.md,
    },
    cta: {
      borderRadius: Rayon.plein,
    },
    below: {
      alignItems: 'center',
      marginTop: Espacement.sm,
    },
  });
}
