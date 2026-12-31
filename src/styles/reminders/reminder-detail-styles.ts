/**
 * Styles extraits de reminders/[id].tsx (Détail d'un rappel).
 * Fabrique dynamique supportant les palettes sombre et claire avec contrastes adaptés.
 */

import { StyleSheet } from 'react-native';
import {
  Espacement,
  Rayon,
  Typographie,
} from '@/constants/theme';
import { PaletteTheme, paletteSombre } from '@/constants/palettes';

export function makeReminderDetailStyles(theme: PaletteTheme) {
  const isLight = theme.mode === 'light';

  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.surface.base,
    },
    navBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: Espacement.lg,
      paddingVertical: Espacement.md,
      borderBottomWidth: 1,
      borderBottomColor: theme.contour.variante,
    },
    navBtn: {
      width: 48,
      height: 48,
      borderRadius: Rayon.plein,
      backgroundColor: theme.verre.controle.backgroundColor,
      borderWidth: 1,
      borderColor: theme.verre.controle.borderColor,
      alignItems: 'center',
      justifyContent: 'center',
    },
    navTitle: {
      ...Typographie.titreMoyen,
      color: theme.texte.principal,
      fontWeight: '700',
    },
    editBtn: {
      paddingVertical: Espacement.xs,
      paddingHorizontal: Espacement.sm,
      minHeight: 48,
      justifyContent: 'center',
    },
    editLabel: {
      ...Typographie.etiquetteGrande,
      color: theme.principal.defaut,
      fontWeight: '700',
    },
    scroll: {
      flex: 1,
    },
    scrollContent: {
      padding: Espacement.lg,
      gap: Espacement.md,
    },
    mainCardInner: {
      gap: Espacement.sm,
    },
    badgesRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Espacement.xs,
    },
    priorityBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.surface.base,
      borderRadius: Rayon.plein,
      paddingHorizontal: Espacement.sm,
      paddingVertical: 3,
      borderWidth: 1,
      gap: 4,
    },
    priorityDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
    },
    priorityBadgeText: {
      ...Typographie.etiquettePetite,
      fontWeight: '700',
    },
    metaPill: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: isLight ? theme.surface.conteneur : 'rgba(255, 255, 255, 0.05)',
      borderRadius: Rayon.plein,
      paddingHorizontal: Espacement.sm,
      paddingVertical: 3,
      borderWidth: 1,
      borderColor: isLight ? theme.contour.variante : 'rgba(255, 255, 255, 0.09)',
      gap: 4,
    },
    metaPillText: {
      ...Typographie.etiquettePetite,
      color: theme.texte.variante,
    },
    title: {
      ...Typographie.enteteMoyen,
      color: theme.texte.principal,
    },
    timeRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      marginTop: 4,
    },
    timeText: {
      ...Typographie.corpsMoyen,
      color: theme.principal.defaut,
      textTransform: 'capitalize',
    },
    actionSection: {
      marginTop: 2,
    },
    peopleList: {
      gap: Espacement.md,
    },
    tagsRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: Espacement.xs,
      marginTop: Espacement.sm,
    },
    actionCardRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    actionCardLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Espacement.sm,
    },
    actionIconBox: {
      width: 38,
      height: 38,
      borderRadius: Rayon.plein,
      alignItems: 'center',
      justifyContent: 'center',
    },
    actionCardLabel: {
      ...Typographie.titreMoyen,
      color: theme.texte.principal,
      fontWeight: '600',
    },
    actionCardTarget: {
      ...Typographie.corpsPetit,
      color: theme.texte.variante,
    },
    actionExecuteBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.verre.controleActif,
      borderRadius: Rayon.plein,
      borderWidth: 1,
      borderColor: theme.principal.defaut + '66',
      paddingHorizontal: Espacement.md,
      paddingVertical: Espacement.xs,
      gap: 4,
      minHeight: 48,
    },
    actionExecuteText: {
      ...Typographie.etiquettePetite,
      color: theme.principal.defaut,
      fontWeight: '700',
    },
    notesCardInner: {
      gap: Espacement.xs,
    },
    notesHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      marginBottom: 4,
    },
    sectionTitle: {
      ...Typographie.etiquetteGrande,
      color: theme.texte.variante,
    },
    notesText: {
      ...Typographie.corpsMoyen,
      color: theme.texte.principal,
      lineHeight: 22,
    },
    checklistCardInner: {
      gap: Espacement.xs,
    },
    checklistItemRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: Espacement.xs,
      gap: Espacement.sm,
    },
    checklistItemText: {
      ...Typographie.corpsMoyen,
      color: theme.texte.principal,
      flex: 1,
    },
    checklistItemDone: {
      textDecorationLine: 'line-through',
      opacity: 0.5,
      color: theme.texte.desactive,
    },
    bottomBar: {
      position: 'absolute',
      left: Espacement.md,
      right: Espacement.md,
      flexDirection: 'row',
      backgroundColor: theme.verre.navigation.backgroundColor,
      borderWidth: 1,
      borderColor: theme.verre.navigation.borderColor,
      borderRadius: Rayon.xl,
      overflow: 'hidden',
      padding: Espacement.xs,
      gap: Espacement.xs,
    },
    bottomBarOpaque: {
      backgroundColor: theme.surface.conteneur,
      borderColor: theme.contour.variante,
    },
    bottomBtn: {
      flex: 1,
    },
    snoozeOverlay: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      justifyContent: 'flex-end',
      zIndex: 1000,
    },
    snoozeBackdrop: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.65)',
    },
    snoozeSheet: {
      backgroundColor: theme.verre.navigation.backgroundColor,
      borderTopLeftRadius: 28,
      borderTopRightRadius: 28,
      paddingHorizontal: Espacement.lg,
      paddingTop: Espacement.md,
      gap: Espacement.md,
      borderWidth: 1,
      borderColor: theme.verre.navigation.borderColor,
    },
    sheetHandle: {
      width: 36,
      height: 4,
      borderRadius: 2,
      backgroundColor: theme.texte.desactive,
      alignSelf: 'center',
      marginBottom: Espacement.xs,
    },
    snoozeTitle: {
      ...Typographie.titreGrand,
      color: theme.texte.principal,
      fontWeight: '700',
      textAlign: 'center',
    },
    snoozeSubtitle: {
      ...Typographie.etiquetteMoyenne,
      color: theme.texte.variante,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    snoozeGrid: {
      flexDirection: 'row',
      gap: Espacement.xs,
    },
    snoozeTile: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.verre.controle.backgroundColor,
      borderRadius: Rayon.md,
      paddingVertical: Espacement.sm,
      borderWidth: 1,
      borderColor: theme.verre.controle.borderColor,
      gap: 4,
      minHeight: 48,
    },
    snoozeTileText: {
      ...Typographie.etiquetteMoyenne,
      color: theme.tertiaire.defaut,
      fontWeight: '700',
    },
    snoozeFullOptions: {
      gap: Espacement.xs,
    },
    snoozeFullOption: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: theme.verre.controle.backgroundColor,
      borderRadius: Rayon.md,
      padding: Espacement.md,
      borderWidth: 1,
      borderColor: theme.verre.controle.borderColor,
      minHeight: 48,
    },
    snoozeOptionLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Espacement.sm,
    },
    snoozeOptionLabel: {
      ...Typographie.corpsMoyen,
      color: theme.texte.principal,
      fontWeight: '600',
    },
    snoozeOptionHint: {
      ...Typographie.corpsPetit,
      color: theme.texte.variante,
      marginTop: 2,
      textTransform: 'capitalize',
    },
  });
}

/** Rétrocompatibilité */
export const styles = makeReminderDetailStyles(paletteSombre);
