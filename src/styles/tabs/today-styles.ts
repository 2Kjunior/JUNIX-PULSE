/**
 * Styles pour l'écran Aujourd'hui (TodayScreen).
 * Converti en fabrique thématique makeTodayStyles(theme) pour supporter les modes sombre et clair.
 */

import { StyleSheet, Platform } from 'react-native';
import {
  Spacing,
  Radius,
  Typography,
  FontFamily,
  TitleFontFamily,
} from '@/constants/theme';
import { darkPalette, type ThemePalette } from '@/constants/palettes';
import { avecOpacite } from '@/utils/couleur';

export function makeTodayStyles(theme: ThemePalette) {
  const isDark = theme.mode === 'dark';

  return StyleSheet.create({
    container: {
      flex: 1,
      // Transparent : AmbientBackground est visible derrière cet écran
      backgroundColor: 'transparent',
    },
    content: {
      paddingHorizontal: Spacing.lg,
      gap: Spacing.xl,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    // Compagne à côté de « Bonjour » : 60 dp de large, les bras débordent dans les marges
    mascotButton: {
      width: 60,
      marginRight: Spacing.lg,
      alignItems: 'center',
      justifyContent: 'center',
    },
    headerInfo: {
      flex: 1,
    },
    greeting: {
      ...Typography.headlineLarge,
      fontFamily: TitleFontFamily?.bold ?? FontFamily?.bold,
      color: theme.onSurface.primary,
      fontWeight: '700',
      letterSpacing: -0.5,
    },
    date: {
      ...Typography.bodySmall,
      color: theme.onSurface.variant,
      textTransform: 'capitalize',
      marginTop: 2,
      letterSpacing: 0.2,
    },
    headerActions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.xs,
    },
    headerBtn: {
      width: 44,
      height: 44,
      borderRadius: Radius.full,
      backgroundColor: theme.glass.control.backgroundColor,
      borderWidth: 1,
      borderColor: theme.glass.control.borderColor,
      alignItems: 'center',
      justifyContent: 'center',
      ...Platform.select({
        ios: {
          shadowColor: theme.shadow.color,
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: theme.shadow.smOpacity,
          shadowRadius: 6,
        },
        default: {
          boxShadow: isDark
            ? '0 2px 10px -2px rgba(0, 0, 0, 0.35)'
            : `0 2px 10px -2px ${avecOpacite(theme.primary.default, 0.08)}`,
        },
      }),
    },
    summaryRow: {
      flexDirection: 'row',
    },
    summaryRowContent: {
      paddingRight: Spacing.lg,
      gap: Spacing.xs,
    },
    chip: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.glass.control.backgroundColor,
      borderRadius: Radius.full,
      paddingHorizontal: Spacing.md + 2,
      paddingVertical: Spacing.xs + 2,
      gap: 6,
      borderWidth: 1,
      borderColor: theme.glass.control.borderColor,
      ...Platform.select({
        ios: {
          shadowColor: theme.shadow.color,
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: theme.shadow.smOpacity,
          shadowRadius: 6,
        },
        default: {
          boxShadow: isDark
            ? '0 2px 8px -2px rgba(0, 0, 0, 0.30)'
            : `0 2px 8px -2px ${avecOpacite(theme.primary.default, 0.06)}`,
        },
      }),
    },
    chipCount: {
      ...Typography.labelLarge,
      fontWeight: '700',
    },
    chipLabel: {
      ...Typography.bodySmall,
      color: theme.onSurface.variant,
    },
    sectionBlock: {
      gap: Spacing.sm,
    },
    blockTitleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.xs,
      marginBottom: Spacing.xs,
    },
    nowIndicator: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: theme.error.default,
    },
    blockTitle: {
      ...Typography.labelLarge,
      color: theme.onSurface.variant,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    urgentContent: {
      gap: Spacing.xs,
    },
    urgentHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    urgentBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    urgentBadgeText: {
      ...Typography.labelSmall,
      color: theme.error.default,
      fontWeight: '700',
    },
    urgentTime: {
      ...Typography.labelMedium,
      color: theme.onSurface.variant,
    },
    urgentTitle: {
      ...Typography.titleMedium,
      color: theme.onSurface.primary,
      fontWeight: '700',
    },
    urgentSubtitle: {
      ...Typography.bodySmall,
      color: theme.onSurface.variant,
    },
    zenRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.sm,
    },
    zenText: {
      ...Typography.bodyMedium,
      color: theme.onSurface.variant,
    },
    nextRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.md,
    },
    nextTimeCol: {
      alignItems: 'center',
      justifyContent: 'center',
      minWidth: 54,
    },
    nextTimeText: {
      ...Typography.titleMedium,
      color: theme.primary.default,
      fontWeight: '700',
    },
    nextTypeLabel: {
      ...Typography.labelSmall,
      color: theme.onSurface.variant,
      fontSize: 10,
      textTransform: 'uppercase',
    },
    nextDivider: {
      width: 1,
      height: 32,
      backgroundColor: theme.outline.variant,
    },
    nextBody: {
      flex: 1,
      gap: 2,
    },
    nextTitle: {
      ...Typography.bodyLarge,
      color: theme.onSurface.primary,
      fontWeight: '600',
    },
    nextSubtitle: {
      ...Typography.bodySmall,
      color: theme.onSurface.variant,
    },
    suggestionCard: {
      backgroundColor: theme.glass.card.backgroundColor,
      borderRadius: Radius.lg,
      padding: Spacing.lg,
      borderWidth: 1,
      borderColor: isDark ? avecOpacite(theme.primary.default, 0.35) : avecOpacite(theme.primary.default, 0.35),
      gap: Spacing.sm,
      // Pas d'elevation Android : son ombre se verrait à travers le verre translucide
      ...Platform.select({
        ios: {
          shadowColor: theme.shadow.color,
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: theme.shadow.smOpacity,
          shadowRadius: 16,
        },
        default: {
          boxShadow: isDark
            ? `0 8px 24px -4px ${avecOpacite(theme.primary.default, 0.22)}`
            : `0 8px 24px -4px ${avecOpacite(theme.primary.default, 0.12)}`,
        },
      }),
    },
    suggHeaderRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.xs,
    },
    aiOrb: {
      width: 24,
      height: 24,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
    },
    suggBadge: {
      ...Typography.labelSmall,
      color: theme.primary.default,
      fontWeight: '700',
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    suggTitle: {
      ...Typography.titleMedium,
      color: theme.onSurface.primary,
    },
    suggExplanation: {
      ...Typography.bodySmall,
      color: theme.onSurface.variant,
      lineHeight: 18,
    },
    suggActions: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      gap: Spacing.sm,
      marginTop: Spacing.xs,
    },
    suggRefuseBtn: {
      paddingHorizontal: Spacing.md + 2,
      paddingVertical: Spacing.xs + 4,
      minHeight: 38,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: Radius.full,
      borderWidth: 1,
      borderColor: theme.outline.variant,
      backgroundColor: isDark ? 'rgba(255, 255, 255, 0.04)' : theme.surface.container,
    },
    suggRefuseText: {
      ...Typography.labelMedium,
      color: theme.onSurface.variant,
      fontWeight: '600',
    },
    suggAcceptBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.primary.default,
      paddingHorizontal: Spacing.md + 4,
      paddingVertical: Spacing.xs + 4,
      minHeight: 38,
      borderRadius: Radius.full,
      gap: 6,
    },
    suggAcceptText: {
      ...Typography.labelMedium,
      color: '#FFFFFF',
      fontWeight: '700',
    },
    progressCard: {
      backgroundColor: theme.glass.card.backgroundColor,
      borderRadius: Radius.lg,
      padding: Spacing.md,
      borderWidth: 1,
      borderColor: theme.glass.card.borderColor,
      gap: Spacing.sm,
      // Pas d'elevation Android : son ombre se verrait à travers le verre translucide
      ...Platform.select({
        ios: {
          shadowColor: theme.shadow.color,
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: theme.shadow.smOpacity,
          shadowRadius: 10,
        },
        default: {
          boxShadow: isDark
            ? '0 6px 18px -4px rgba(0, 0, 0, 0.35)'
            : `0 6px 18px -4px ${avecOpacite(theme.primary.default, 0.08)}`,
        },
      }),
    },
    progressRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    progressLabel: {
      ...Typography.labelMedium,
      color: theme.onSurface.primary,
    },
    progressValue: {
      ...Typography.labelMedium,
      color: theme.tertiary.default,
      fontWeight: '700',
    },
    progressBarTrack: {
      height: 6,
      borderRadius: 3,
      backgroundColor: theme.surface.high,
      overflow: 'hidden',
    },
    progressBarFill: {
      height: '100%',
      backgroundColor: theme.tertiary.default,
      borderRadius: 3,
    },
    subBlock: {
      gap: Spacing.xs,
      marginTop: Spacing.sm,
    },
    subHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 4,
    },
    subTitle: {
      ...Typography.titleMedium,
      color: theme.onSurface.primary,
    },
    subAction: {
      ...Typography.labelMedium,
      color: theme.primary.default,
    },
    taskRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.md,
    },
    checkBtn: {
      width: 32,
      height: 32,
      alignItems: 'center',
      justifyContent: 'center',
    },
    habitRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.md,
    },
    cardBody: {
      flex: 1,
      gap: 2,
    },
    cardTitle: {
      ...Typography.bodyMedium,
      color: theme.onSurface.primary,
    },
    cardTitleStrikethrough: {
      textDecorationLine: 'line-through',
      opacity: 0.5,
    },
    streakRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    cardSubtitle: {
      ...Typography.bodySmall,
      color: theme.onSurface.variant,
    },
    inlineMeta: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    emptyContent: {
      alignItems: 'center',
      gap: 4,
    },
    emptyText: {
      ...Typography.bodySmall,
      color: theme.onSurface.variant,
    },
    emptyAction: {
      ...Typography.labelSmall,
      color: theme.primary.default,
    },
    goalContent: {
      gap: Spacing.xs,
      marginBottom: Spacing.xs,
    },
    goalHeaderRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    goalCardTitle: {
      ...Typography.bodyMedium,
      color: theme.onSurface.primary,
      fontWeight: '600',
      flex: 1,
    },
    goalCardPercent: {
      ...Typography.labelSmall,
      color: theme.success.default,
      fontWeight: '700',
    },
    demoCardWrapper: {
      borderRadius: Radius.lg,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: isDark ? avecOpacite(theme.primary.default, 0.3) : avecOpacite(theme.primary.default, 0.3),
      marginBottom: Spacing.sm,
    },
    demoCard: {
      padding: Spacing.lg,
      gap: Spacing.xs,
    },
    demoHeader: {
      flexDirection: 'row',
      marginBottom: 4,
    },
    demoBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: isDark ? avecOpacite(theme.primary.default, 0.15) : avecOpacite(theme.primary.default, 0.15),
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: Radius.full,
    },
    demoBadgeText: {
      ...Typography.labelSmall,
      color: theme.primary.default,
      fontWeight: '700',
      letterSpacing: 0.5,
    },
    demoTitle: {
      ...Typography.titleMedium,
      color: theme.onSurface.primary,
      fontWeight: '700',
    },
    demoSubtitle: {
      ...Typography.bodySmall,
      color: theme.onSurface.variant,
      lineHeight: 18,
      marginBottom: Spacing.xs,
    },
    filterResetRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      alignSelf: 'flex-start',
      paddingHorizontal: Spacing.md,
      paddingVertical: 5,
      borderRadius: Radius.full,
      backgroundColor: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.05)',
      borderWidth: 1,
      borderColor: isDark ? 'rgba(255, 255, 255, 0.10)' : 'rgba(0, 0, 0, 0.08)',
    },
    filterResetText: {
      ...Typography.labelSmall,
      color: theme.onSurface.variant,
    },
    demoBtn: {
      borderRadius: Radius.full,
      overflow: 'hidden',
      marginTop: 4,
    },
    demoBtnGradient: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 10,
      paddingHorizontal: Spacing.lg,
      gap: 8,
    },
    demoBtnText: {
      ...Typography.labelMedium,
      color: '#FFFFFF',
      fontWeight: '700',
    },

    /* ─── NOUVEAUX STYLES : GRILLE WAVE DES 4 PILIERS & RESPONSIVE ─── */
    responsiveContainer: {
      width: '100%',
      maxWidth: 720,
      alignSelf: 'center',
      gap: Spacing.lg,
    },
    waveGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: Spacing.sm,
    },
    waveCard: {
      flexBasis: '47%',
      flexGrow: 1,
      backgroundColor: theme.glass.card.backgroundColor,
      borderRadius: Radius.lg,
      padding: Spacing.md,
      borderWidth: 1,
      borderColor: theme.glass.card.borderColor,
      ...Platform.select({
        ios: {
          shadowColor: theme.shadow.color,
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: theme.shadow.smOpacity,
          shadowRadius: 6,
        },
      }),
    },
    waveCardHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    waveIconCircle: {
      width: 36,
      height: 36,
      borderRadius: Radius.full,
      alignItems: 'center',
      justifyContent: 'center',
    },
    waveCardNumber: {
      ...Typography.headlineMedium,
      fontWeight: '800',
      color: theme.onSurface.primary,
      marginTop: Spacing.xs,
    },
    waveCardLabel: {
      ...Typography.labelMedium,
      fontWeight: '700',
      color: theme.onSurface.primary,
      marginTop: 2,
    },
    waveCardSub: {
      ...Typography.labelSmall,
      color: theme.onSurface.variant,
      marginTop: 1,
    },
    quickAddBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: isDark ? avecOpacite(theme.primary.default, 0.08) : theme.primary.container,
      borderRadius: Radius.lg,
      paddingHorizontal: Spacing.md,
      paddingVertical: Spacing.sm + 2,
      borderWidth: 1,
      borderColor: theme.primary.default + '40',
    },
    quickAddLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.sm,
    },
    quickAddText: {
      ...Typography.labelMedium,
      color: isDark ? theme.primary.default : theme.primary.onContainer,
      fontWeight: '700',
    },
    timelineCard: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.md,
      paddingVertical: Spacing.xs,
    },
    timelineTimeCol: {
      alignItems: 'center',
      justifyContent: 'center',
      minWidth: 48,
    },
    timelineTimeText: {
      ...Typography.labelLarge,
      fontWeight: '700',
    },
    timelineKind: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 3,
      marginTop: 1,
    },
    timelineTypeTag: {
      ...Typography.labelSmall,
      color: theme.onSurface.variant,
      fontSize: 9,
      textTransform: 'uppercase',
    },
    timelineDivider: {
      width: 1,
      height: 34,
      backgroundColor: theme.outline.variant,
    },
    timelineBody: {
      flex: 1,
      justifyContent: 'center',
    },
    timelineTitle: {
      ...Typography.titleMedium,
      color: theme.onSurface.primary,
      fontWeight: '600',
    },
    timelineDesc: {
      ...Typography.bodySmall,
      color: theme.onSurface.variant,
      marginTop: 2,
    },
    timelineActionBtn: {
      padding: Spacing.xs,
    },
  });
}

/** Export pour rétro-compatibilité */
export const styles = makeTodayStyles(darkPalette);
