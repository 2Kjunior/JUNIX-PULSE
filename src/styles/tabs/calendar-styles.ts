/**
 * Styles extraits de calendar.tsx.
 * Fabrique dynamique supportant les palettes sombre et claire.
 */

import { StyleSheet, Platform } from 'react-native';
import {
  Espacement,
  Rayon,
  Typographie,
  Police,
  PoliceTitres,
} from '@/constants/theme';
import { PaletteTheme, paletteSombre } from '@/constants/palettes';
import { avecOpacite } from '@/utils/couleur';

export function makeCalendarStyles(theme: PaletteTheme) {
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
      paddingHorizontal: Espacement.lg,
      paddingVertical: Espacement.md,
    },
    headerTitleCol: {
      gap: 2,
      // The title takes what the buttons leave: on a phone they are never pushed out (sheet 016)
      flex: 1,
      minWidth: 0,
    },
    title: {
      ...Typographie.enteteGrand,
      fontFamily: PoliceTitres?.bold ?? Police?.bold,
      color: theme.texte.principal,
      fontWeight: '700',
      letterSpacing: -0.5,
    },
    subtitle: {
      ...Typographie.etiquetteMoyenne,
      color: theme.texte.variante,
      textTransform: 'capitalize',
      fontFamily: Police?.medium,
    },
    headerActions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Espacement.xs,
      flexShrink: 0,
    },
    todayBtn: {
      paddingHorizontal: Espacement.sm + 2,
      paddingVertical: Espacement.xs + 1,
      borderRadius: Rayon.plein,
      backgroundColor: theme.verre.controle.backgroundColor,
      borderWidth: 1,
      borderColor: isLight ? theme.principal.defaut + '55' : theme.principal.defaut + '66',
      marginRight: 4,
      minHeight: 48,
      justifyContent: 'center',
    },
    todayBtnDisabled: {
      backgroundColor: isLight ? theme.surface.conteneur : theme.surface.conteneur,
      borderColor: theme.contour.defaut,
      opacity: 0.75,
    },
    todayBtnText: {
      ...Typographie.etiquettePetite,
      color: theme.principal.defaut,
      fontWeight: '700',
      fontFamily: Police?.bold,
    },
    todayBtnTextDisabled: {
      color: theme.texte.desactive,
    },
    navArrowBtn: {
      width: 48,
      height: 48,
      borderRadius: Rayon.plein,
      backgroundColor: theme.verre.controle.backgroundColor,
      borderWidth: 1,
      borderColor: theme.verre.controle.borderColor,
      alignItems: 'center',
      justifyContent: 'center',
    },
    settingsBtn: {
      width: 44,
      height: 44,
      borderRadius: Rayon.plein,
      backgroundColor: theme.verre.controle.backgroundColor,
      borderWidth: 1,
      borderColor: theme.verre.controle.borderColor,
      alignItems: 'center',
      justifyContent: 'center',
    },
    weekStrip: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingHorizontal: Espacement.xs,
      paddingVertical: Espacement.sm,
      backgroundColor: theme.verre.carte.backgroundColor,
      borderRadius: Rayon.xl,
      marginHorizontal: Espacement.md,
      borderWidth: 1,
      borderColor: theme.verre.carte.borderColor,
      marginBottom: Espacement.md,
      ...Platform.select({
        ios: {
          shadowColor: theme.ombre.couleur,
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: theme.ombre.opacitePetite,
          shadowRadius: 8,
        },
        default: {
          boxShadow: isLight
            ? `0 4px 14px -2px ${avecOpacite(theme.principal.defaut, 0.08)}`
            : '0 4px 14px -2px rgba(0, 0, 0, 0.3)',
        },
      }),
    },
    dayCell: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: Espacement.xs + 2,
      paddingHorizontal: 1,
      borderRadius: Rayon.md,
      maxWidth: 48,
      height: 60,
    },
    dayCellSelected: {
      backgroundColor: theme.principal.defaut,
      ...Platform.select({
        ios: {
          shadowColor: theme.principal.defaut,
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: isLight ? 0.30 : 0.45,
          shadowRadius: 10,
        },
        android: {
          elevation: 5,
        },
        default: {
          boxShadow: isLight
            ? `0 4px 14px 0 ${avecOpacite(theme.principal.defaut, 0.35)}`
            : `0 4px 14px 0 ${avecOpacite(theme.principal.defaut, 0.45)}`,
        },
      }),
    },
    dayCellToday: {
      backgroundColor: theme.verre.controleActif,
      borderWidth: 1,
      borderColor: isLight ? theme.principal.defaut + '60' : avecOpacite(theme.principal.defaut, 0.50),
    },
    dayName: {
      ...Typographie.etiquettePetite,
      color: theme.texte.variante,
      fontSize: 12,
      fontWeight: '600',
      fontFamily: Police?.medium,
    },
    dayNumber: {
      ...Typographie.titreMoyen,
      color: theme.texte.principal,
      marginTop: 2,
      fontWeight: '700',
      fontFamily: PoliceTitres?.bold ?? Police?.bold,
    },
    dayTextSelected: {
      color: theme.principal.texteSur,
      fontWeight: '700',
    },
    dayTextToday: {
      color: theme.principal.defaut,
      fontWeight: '700',
    },
    list: {
      paddingHorizontal: Espacement.lg,
      flexGrow: 1,
      gap: Espacement.lg,
    },
    section: {
      gap: Espacement.sm,
    },
    sectionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Espacement.xs,
      marginBottom: 2,
    },
    sectionTitle: {
      ...Typographie.titreMoyen,
      color: theme.texte.principal,
      fontWeight: '600',
      fontFamily: Police?.semiBold,
    },
    itemRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Espacement.md,
    },
    eventTimeCol: {
      alignItems: 'center',
      minWidth: 46,
    },
    eventTimeText: {
      ...Typographie.titreMoyen,
      color: theme.principal.defaut,
      fontWeight: '700',
      fontFamily: PoliceTitres?.bold ?? Police?.bold,
    },
    eventDurationText: {
      ...Typographie.etiquettePetite,
      color: theme.texte.variante,
      fontSize: 12,
    },
    eventBody: {
      flex: 1,
      gap: 4,
    },
    eventTitle: {
      ...Typographie.corpsGrand,
      color: theme.texte.principal,
      fontWeight: '600',
    },
    metaRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    eventLocation: {
      ...Typographie.etiquettePetite,
      color: theme.texte.variante,
    },
    eventBufferText: {
      ...Typographie.etiquettePetite,
      color: theme.tertiaire.defaut,
      fontSize: 12,
    },
    typeBadge: {
      paddingHorizontal: Espacement.sm,
      paddingVertical: 2,
      borderRadius: Rayon.plein,
      borderWidth: 1,
    },
    typeBadgeBusy: {
      backgroundColor: isLight ? theme.principal.conteneur : avecOpacite(theme.principal.defaut, 0.20),
      borderColor: isLight ? theme.principal.defaut + '40' : avecOpacite(theme.principal.defaut, 0.35),
    },
    typeBadgeFree: {
      backgroundColor: isLight ? theme.surface.haut : 'rgba(255, 255, 255, 0.06)',
      borderColor: isLight ? theme.contour.variante : 'rgba(255, 255, 255, 0.10)',
    },
    typeBadgeText: {
      ...Typographie.etiquettePetite,
      color: theme.principal.defaut,
      fontSize: 12,
      fontWeight: '600',
    },
    reminderIconCircle: {
      width: 32,
      height: 32,
      borderRadius: Rayon.plein,
      backgroundColor: isLight ? '#FEF3C7' : 'rgba(245, 158, 11, 0.15)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    taskIconCircle: {
      width: 32,
      height: 32,
      borderRadius: Rayon.plein,
      backgroundColor: isLight ? theme.surface.haut : 'rgba(255, 255, 255, 0.08)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    itemBody: {
      flex: 1,
      gap: 2,
    },
    itemTitle: {
      ...Typographie.corpsMoyen,
      color: theme.texte.principal,
      fontWeight: '600',
    },
    itemTime: {
      ...Typographie.etiquettePetite,
      color: theme.texte.variante,
    },
    emptyCard: {
      backgroundColor: theme.verre.carte.backgroundColor,
      borderRadius: Rayon.xl,
      borderWidth: 1,
      borderColor: theme.verre.carte.borderColor,
      padding: Espacement.xl,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: Espacement.xxl,
      gap: Espacement.sm,
      ...Platform.select({
        ios: {
          shadowColor: theme.ombre.couleur,
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: theme.ombre.opacitePetite,
          shadowRadius: 12,
        },
        default: {
          boxShadow: isLight
            ? `0 6px 20px -4px ${avecOpacite(theme.principal.defaut, 0.10)}`
            : '0 6px 20px -4px rgba(0, 0, 0, 0.35)',
        },
      }),
    },
    emptyIconCircle: {
      width: 60,
      height: 60,
      borderRadius: Rayon.plein,
      backgroundColor: isLight ? theme.principal.conteneur : 'rgba(255, 255, 255, 0.06)',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: Espacement.xs,
    },
    emptyTitle: {
      ...Typographie.titreGrand,
      color: theme.texte.principal,
      fontWeight: '700',
    },
    emptyDescription: {
      ...Typographie.corpsMoyen,
      color: theme.texte.variante,
      textAlign: 'center',
    },
    fabContainer: {
      position: 'absolute',
      right: Espacement.lg,
      borderRadius: Rayon.plein,
      ...Platform.select({
        ios: {
          shadowColor: theme.ombre.couleur,
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: isLight ? 0.25 : 0.45,
          shadowRadius: 18,
        },
        android: {
          elevation: 8,
        },
        default: {
          boxShadow: isLight
            ? `0 8px 32px -4px ${avecOpacite(theme.principal.defaut, 0.35)}`
            : `0 8px 32px -4px ${avecOpacite(theme.degrade.principal[0], 0.40)}`,
        },
      }),
    },
    fabGradient: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 12,
      paddingHorizontal: Espacement.lg,
      borderRadius: Rayon.plein,
      gap: 6,
    },
    fabText: {
      ...Typographie.titreMoyen,
      color: '#FFFFFF',
      fontWeight: '700',
    },
  });
}

/** Rétrocompatibilité */
export const styles = makeCalendarStyles(paletteSombre);
