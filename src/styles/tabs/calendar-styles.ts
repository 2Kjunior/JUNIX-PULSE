/**
 * Styles extraits de calendar.tsx.
 * Fabrique dynamique supportant les palettes sombre et claire.
 */

import { StyleSheet, Platform } from 'react-native';
import {
  Spacing,
  Radius,
  Typography,
  FontFamily,
  TitleFontFamily,
} from '@/constants/theme';
import { ThemePalette, darkPalette } from '@/constants/palettes';
import { avecOpacite } from '@/utils/couleur';

export function makeCalendarStyles(theme: ThemePalette) {
  const isLight = theme.mode === 'light';

  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: 'transparent',
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: Spacing.lg,
      paddingVertical: Spacing.md,
    },
    headerTitleCol: {
      gap: 2,
      // The title takes what the buttons leave: on a phone they are never pushed out (sheet 016)
      flex: 1,
      minWidth: 0,
    },
    title: {
      ...Typography.headlineLarge,
      fontFamily: TitleFontFamily?.bold ?? FontFamily?.bold,
      color: theme.onSurface.primary,
      fontWeight: '700',
      letterSpacing: -0.5,
    },
    subtitle: {
      ...Typography.labelMedium,
      color: theme.onSurface.variant,
      textTransform: 'capitalize',
      fontFamily: FontFamily?.medium,
    },
    headerActions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.xs,
      flexShrink: 0,
    },
    todayBtn: {
      paddingHorizontal: Spacing.sm + 2,
      paddingVertical: Spacing.xs + 1,
      borderRadius: Radius.full,
      backgroundColor: theme.glass.control.backgroundColor,
      borderWidth: 1,
      borderColor: isLight ? theme.primary.default + '55' : theme.primary.default + '66',
      marginRight: 4,
    },
    todayBtnDisabled: {
      backgroundColor: isLight ? theme.surface.container : theme.surface.container,
      borderColor: theme.outline.default,
      opacity: 0.75,
    },
    todayBtnText: {
      ...Typography.labelSmall,
      color: theme.primary.default,
      fontWeight: '700',
      fontFamily: FontFamily?.bold,
    },
    todayBtnTextDisabled: {
      color: theme.onSurface.disabled,
    },
    navArrowBtn: {
      width: 44,
      height: 44,
      borderRadius: Radius.full,
      backgroundColor: theme.glass.control.backgroundColor,
      borderWidth: 1,
      borderColor: theme.glass.control.borderColor,
      alignItems: 'center',
      justifyContent: 'center',
    },
    settingsBtn: {
      width: 44,
      height: 44,
      borderRadius: Radius.full,
      backgroundColor: theme.glass.control.backgroundColor,
      borderWidth: 1,
      borderColor: theme.glass.control.borderColor,
      alignItems: 'center',
      justifyContent: 'center',
    },
    weekStrip: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingHorizontal: Spacing.xs,
      paddingVertical: Spacing.sm,
      backgroundColor: theme.glass.card.backgroundColor,
      borderRadius: Radius.xl,
      marginHorizontal: Spacing.md,
      borderWidth: 1,
      borderColor: theme.glass.card.borderColor,
      marginBottom: Spacing.md,
      ...Platform.select({
        ios: {
          shadowColor: theme.shadow.color,
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: theme.shadow.smOpacity,
          shadowRadius: 8,
        },
        default: {
          boxShadow: isLight
            ? `0 4px 14px -2px ${avecOpacite(theme.primary.default, 0.08)}`
            : '0 4px 14px -2px rgba(0, 0, 0, 0.3)',
        },
      }),
    },
    dayCell: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: Spacing.xs + 2,
      paddingHorizontal: 1,
      borderRadius: Radius.md,
      maxWidth: 48,
      height: 60,
    },
    dayCellSelected: {
      backgroundColor: theme.primary.default,
      ...Platform.select({
        ios: {
          shadowColor: theme.primary.default,
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: isLight ? 0.30 : 0.45,
          shadowRadius: 10,
        },
        android: {
          elevation: 5,
        },
        default: {
          boxShadow: isLight
            ? `0 4px 14px 0 ${avecOpacite(theme.primary.default, 0.35)}`
            : `0 4px 14px 0 ${avecOpacite(theme.primary.default, 0.45)}`,
        },
      }),
    },
    dayCellToday: {
      backgroundColor: theme.glass.controlActive,
      borderWidth: 1,
      borderColor: isLight ? theme.primary.default + '60' : avecOpacite(theme.primary.default, 0.50),
    },
    dayName: {
      ...Typography.labelSmall,
      color: theme.onSurface.variant,
      fontSize: 10,
      fontWeight: '600',
      fontFamily: FontFamily?.medium,
    },
    dayNumber: {
      ...Typography.titleMedium,
      color: theme.onSurface.primary,
      marginTop: 2,
      fontWeight: '700',
      fontFamily: TitleFontFamily?.bold ?? FontFamily?.bold,
    },
    dayTextSelected: {
      color: theme.primary.on,
      fontWeight: '700',
    },
    dayTextToday: {
      color: theme.primary.default,
      fontWeight: '700',
    },
    list: {
      paddingHorizontal: Spacing.lg,
      flexGrow: 1,
      gap: Spacing.lg,
    },
    section: {
      gap: Spacing.sm,
    },
    sectionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.xs,
      marginBottom: 2,
    },
    sectionTitle: {
      ...Typography.titleMedium,
      color: theme.onSurface.primary,
      fontWeight: '600',
      fontFamily: FontFamily?.semiBold,
    },
    itemRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.md,
    },
    eventTimeCol: {
      alignItems: 'center',
      minWidth: 46,
    },
    eventTimeText: {
      ...Typography.titleMedium,
      color: theme.primary.default,
      fontWeight: '700',
      fontFamily: TitleFontFamily?.bold ?? FontFamily?.bold,
    },
    eventDurationText: {
      ...Typography.labelSmall,
      color: theme.onSurface.variant,
      fontSize: 11,
    },
    eventBody: {
      flex: 1,
      gap: 4,
    },
    eventTitle: {
      ...Typography.bodyLarge,
      color: theme.onSurface.primary,
      fontWeight: '600',
    },
    metaRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    eventLocation: {
      ...Typography.labelSmall,
      color: theme.onSurface.variant,
    },
    eventBufferText: {
      ...Typography.labelSmall,
      color: theme.tertiary.default,
      fontSize: 11,
    },
    typeBadge: {
      paddingHorizontal: Spacing.sm,
      paddingVertical: 2,
      borderRadius: Radius.full,
      borderWidth: 1,
    },
    typeBadgeBusy: {
      backgroundColor: isLight ? theme.primary.container : avecOpacite(theme.primary.default, 0.20),
      borderColor: isLight ? theme.primary.default + '40' : avecOpacite(theme.primary.default, 0.35),
    },
    typeBadgeFree: {
      backgroundColor: isLight ? theme.surface.high : 'rgba(255, 255, 255, 0.06)',
      borderColor: isLight ? theme.outline.variant : 'rgba(255, 255, 255, 0.10)',
    },
    typeBadgeText: {
      ...Typography.labelSmall,
      color: theme.primary.default,
      fontSize: 10,
      fontWeight: '600',
    },
    reminderIconCircle: {
      width: 32,
      height: 32,
      borderRadius: Radius.full,
      backgroundColor: isLight ? '#FEF3C7' : 'rgba(245, 158, 11, 0.15)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    taskIconCircle: {
      width: 32,
      height: 32,
      borderRadius: Radius.full,
      backgroundColor: isLight ? theme.surface.high : 'rgba(255, 255, 255, 0.08)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    itemBody: {
      flex: 1,
      gap: 2,
    },
    itemTitle: {
      ...Typography.bodyMedium,
      color: theme.onSurface.primary,
      fontWeight: '600',
    },
    itemTime: {
      ...Typography.labelSmall,
      color: theme.onSurface.variant,
    },
    emptyCard: {
      backgroundColor: theme.glass.card.backgroundColor,
      borderRadius: Radius.xl,
      borderWidth: 1,
      borderColor: theme.glass.card.borderColor,
      padding: Spacing.xl,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: Spacing.xxl,
      gap: Spacing.sm,
      ...Platform.select({
        ios: {
          shadowColor: theme.shadow.color,
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: theme.shadow.smOpacity,
          shadowRadius: 12,
        },
        default: {
          boxShadow: isLight
            ? `0 6px 20px -4px ${avecOpacite(theme.primary.default, 0.10)}`
            : '0 6px 20px -4px rgba(0, 0, 0, 0.35)',
        },
      }),
    },
    emptyIconCircle: {
      width: 60,
      height: 60,
      borderRadius: Radius.full,
      backgroundColor: isLight ? theme.primary.container : 'rgba(255, 255, 255, 0.06)',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: Spacing.xs,
    },
    emptyTitle: {
      ...Typography.titleLarge,
      color: theme.onSurface.primary,
      fontWeight: '700',
    },
    emptyDescription: {
      ...Typography.bodyMedium,
      color: theme.onSurface.variant,
      textAlign: 'center',
    },
    fabContainer: {
      position: 'absolute',
      right: Spacing.lg,
      borderRadius: Radius.full,
      ...Platform.select({
        ios: {
          shadowColor: theme.shadow.color,
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: isLight ? 0.25 : 0.45,
          shadowRadius: 18,
        },
        android: {
          elevation: 8,
        },
        default: {
          boxShadow: isLight
            ? `0 8px 32px -4px ${avecOpacite(theme.primary.default, 0.35)}`
            : `0 8px 32px -4px ${avecOpacite(theme.gradient.primary[0], 0.40)}`,
        },
      }),
    },
    fabGradient: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 12,
      paddingHorizontal: Spacing.lg,
      borderRadius: Radius.full,
      gap: 6,
    },
    fabText: {
      ...Typography.titleMedium,
      color: '#FFFFFF',
      fontWeight: '700',
    },
  });
}

/** Rétrocompatibilité */
export const styles = makeCalendarStyles(darkPalette);
