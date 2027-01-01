/**
 * Styles du formulaire de création de rappel (new.tsx).
 * Converti en fabrique thématique makeNewReminderStyles(theme).
 */

import { StyleSheet } from 'react-native';
import {
  Espacement,
  Rayon,
  Typographie,
} from '@/constants/theme';
import { paletteSombre, type PaletteTheme } from '@/constants/palettes';
import { avecOpacite } from '@/utils/couleur';

export function makeNewReminderStyles(theme: PaletteTheme) {
  const isDark = theme.mode === 'dark';

  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.surface.base,
    },
    toolbar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: Espacement.lg,
      paddingVertical: Espacement.md,
      borderBottomWidth: 1,
      borderBottomColor: theme.contour.variante,
    },
    toolbarBtn: {
      minWidth: 64,
    },
    toolbarCenter: {
      alignItems: 'center',
    },
    toolbarTitle: {
      ...Typographie.titreMoyen,
      color: theme.texte.principal,
      fontWeight: '700',
    },
    toolbarSubtitle: {
      ...Typographie.etiquettePetite,
      color: theme.texte.variante,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
      fontSize: 12,
    },
    toolbarCancel: {
      ...Typographie.corpsMoyen,
      color: theme.texte.variante,
    },
    toolbarSave: {
      ...Typographie.etiquetteGrande,
      color: theme.principal.defaut,
      fontWeight: '700',
      textAlign: 'center',
      alignSelf: 'flex-end',
      backgroundColor: theme.verre.controleActif,
      borderWidth: 1,
      borderColor: theme.principal.defaut + '66',
      borderRadius: Rayon.plein,
      overflow: 'hidden',
      paddingHorizontal: Espacement.md,
      paddingVertical: 6,
    },
    toolbarSaveDisabled: {
      opacity: 0.4,
    },
    scroll: {
      flex: 1,
    },
    scrollContent: {
      padding: Espacement.lg,
      gap: Espacement.md,
    },
    cardGroup: {
      backgroundColor: isDark ? 'rgba(26, 30, 46, 0.82)' : theme.verre.carte.backgroundColor,
      borderRadius: Rayon.lg,
      padding: Espacement.md,
      borderWidth: 1,
      borderColor: isDark ? avecOpacite(theme.principal.defaut, 0.16) : theme.verre.carte.borderColor,
      gap: Espacement.sm,
      shadowColor: theme.ombre.couleur,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: theme.ombre.opacitePetite,
      shadowRadius: 10,
      elevation: 3,
    },
    titleInput: {
      ...Typographie.enteteMoyen,
      color: theme.texte.principal,
      paddingVertical: Espacement.xs,
    },
    notesRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: Espacement.xs,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: isDark ? 'rgba(255, 255, 255, 0.08)' : theme.contour.variante,
      paddingTop: Espacement.sm,
    },
    notesIcon: {
      marginTop: 2,
    },
    notesInput: {
      ...Typographie.corpsMoyen,
      color: theme.texte.principal,
      flex: 1,
      minHeight: 50,
      textAlignVertical: 'top',
    },
    inputError: {
      borderBottomWidth: 1,
      borderBottomColor: theme.erreur.defaut,
    },
    errorText: {
      ...Typographie.corpsPetit,
      color: theme.erreur.defaut,
    },
    sectionHeaderRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      marginTop: Espacement.sm,
    },
    sectionHeaderTitle: {
      ...Typographie.etiquetteMoyenne,
      color: theme.texte.variante,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    quickTimesRow: {
      flexDirection: 'row',
      gap: Espacement.xs,
    },
    quickTimeChip: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: isDark ? 'rgba(18, 22, 34, 0.90)' : theme.surface.conteneur,
      borderRadius: Rayon.plein,
      paddingHorizontal: Espacement.sm + 2,
      paddingVertical: 6,
      borderWidth: 1,
      borderColor: isDark ? 'rgba(255, 255, 255, 0.12)' : theme.contour.variante,
      gap: 5,
    },
    quickTimeText: {
      ...Typographie.etiquettePetite,
      color: theme.texte.variante,
    },
    dateSelector: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: isDark ? 'rgba(16, 20, 32, 0.85)' : theme.surface.conteneur,
      borderRadius: Rayon.md,
      padding: Espacement.md,
      borderWidth: 1,
      borderColor: isDark ? avecOpacite(theme.principal.defaut, 0.22) : theme.contour.variante,
    },
    dateSelectorLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Espacement.sm,
      flex: 1,
    },
    dateValue: {
      ...Typographie.corpsMoyen,
      color: theme.texte.principal,
      textTransform: 'capitalize',
    },
    actionGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: Espacement.xs,
    },
    actionTile: {
      flexBasis: '31%',
      flexGrow: 1,
      alignItems: 'center',
      backgroundColor: isDark ? 'rgba(18, 22, 34, 0.75)' : theme.surface.conteneur,
      borderRadius: Rayon.lg,
      paddingVertical: Espacement.sm,
      paddingHorizontal: Espacement.xs,
      borderWidth: 1,
      borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : theme.contour.variante,
      gap: 4,
    },
    actionTileSelected: {
      backgroundColor: isDark ? avecOpacite(theme.principal.defaut, 0.16) : avecOpacite(theme.principal.defaut, 0.15),
      borderColor: theme.principal.defaut,
    },
    actionTileLabel: {
      ...Typographie.etiquettePetite,
      color: theme.texte.variante,
    },
    actionTileLabelSelected: {
      color: theme.principal.defaut,
      fontWeight: '700',
    },
    priorityRow: {
      flexDirection: 'row',
      gap: Espacement.xs,
    },
    priorityTile: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: isDark ? 'rgba(18, 22, 34, 0.75)' : theme.surface.conteneur,
      borderRadius: Rayon.lg,
      paddingVertical: Espacement.sm,
      borderWidth: 1,
      borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : theme.contour.variante,
      gap: 6,
    },
    priorityDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
    },
    priorityLabel: {
      ...Typographie.etiquettePetite,
      color: theme.texte.variante,
    },
    rowBetween: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    fieldLabel: {
      ...Typographie.corpsMoyen,
      color: theme.texte.principal,
    },
    fieldHelper: {
      ...Typographie.corpsPetit,
      color: theme.texte.variante,
    },
    recurrenceOptionsRow: {
      flexDirection: 'row',
      gap: Espacement.xs,
      marginTop: Espacement.xs,
    },
    recurrenceChip: {
      flex: 1,
      alignItems: 'center',
      paddingVertical: Espacement.xs,
      borderRadius: Rayon.plein,
      backgroundColor: theme.surface.conteneur,
      borderWidth: 1,
      borderColor: theme.contour.variante,
    },
    recurrenceChipSelected: {
      borderColor: theme.tertiaire.defaut,
      backgroundColor: theme.surface.haut,
    },
    recurrenceText: {
      ...Typographie.etiquettePetite,
      color: theme.texte.variante,
    },
    recurrenceTextSelected: {
      color: theme.tertiaire.defaut,
      fontWeight: '700',
    },
    ctaContainer: {
      marginTop: Espacement.md,
      gap: Espacement.sm,
    },
    gradientBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: Espacement.md,
      borderRadius: Rayon.plein,
      gap: Espacement.xs,
    },
    gradientBtnText: {
      ...Typographie.etiquetteGrande,
      color: '#FFFFFF',
      fontWeight: '700',
    },
    footerNoteRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 4,
    },
    footerNote: {
      ...Typographie.corpsPetit,
      color: theme.texte.desactive,
      fontSize: 12,
    },
  });
}

/** Export pour rétro-compatibilité */
export const styles = makeNewReminderStyles(paletteSombre);
