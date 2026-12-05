/**
 * Styles extraits de [id].tsx (Détail de tâche).
 * Fabrique dynamique supportant les palettes sombre et claire avec contrastes adaptés.
 */

import { StyleSheet } from 'react-native';
import {
  Espacement,
  Rayon,
  Typographie,
} from '@/constants/theme';
import { PaletteTheme, paletteSombre } from '@/constants/palettes';

export function makeTaskDetailStyles(theme: PaletteTheme) {
  const isLight = theme.mode === 'light';

  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.surface.base,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: Espacement.md,
      paddingVertical: Espacement.md,
      borderBottomWidth: 1,
      borderBottomColor: theme.contour.variante,
    },
    headerBtn: {
      padding: Espacement.xs,
    },
    headerTitle: {
      ...Typographie.titreMoyen,
      color: theme.texte.principal,
    },
    content: {
      padding: Espacement.lg,
      gap: Espacement.xl,
    },
    statusRowInner: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    statusBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: Espacement.md,
      paddingVertical: Espacement.xs,
      borderRadius: Rayon.plein,
      gap: 6,
    },
    statusText: {
      ...Typographie.etiquetteMoyenne,
    },
    field: {
      gap: Espacement.xs,
    },
    label: {
      ...Typographie.etiquetteMoyenne,
      color: theme.texte.variante,
      marginBottom: 4,
    },
    input: {
      backgroundColor: theme.surface.conteneur,
      borderRadius: Rayon.md,
      paddingHorizontal: Espacement.md,
      paddingVertical: Espacement.md,
      color: theme.texte.principal,
      ...Typographie.corpsMoyen,
      borderWidth: isLight ? 1 : 0,
      borderColor: isLight ? theme.contour.variante : 'transparent',
    },
    multilineInput: {
      minHeight: 90,
    },
    chipRow: {
      flexDirection: 'row',
      gap: Espacement.sm,
    },
    chipRowWrap: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: Espacement.sm,
    },
    chip: {
      paddingHorizontal: Espacement.md,
      paddingVertical: Espacement.sm,
      borderRadius: Rayon.plein,
      backgroundColor: theme.surface.conteneur,
      borderWidth: 1,
      borderColor: theme.contour.variante,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    chipActive: {
      backgroundColor: isLight ? theme.principal.conteneur : theme.principal.conteneur,
      borderColor: theme.principal.defaut,
    },
    chipText: {
      ...Typographie.etiquetteMoyenne,
      color: theme.texte.variante,
    },
    chipTextActive: {
      color: isLight ? theme.principal.texteSurConteneur : theme.principal.texteSurConteneur,
    },
    subtasksHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 4,
    },
    subtaskCounter: {
      ...Typographie.etiquettePetite,
      color: theme.principal.defaut,
    },
    subtaskRowInner: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: Espacement.sm,
      paddingVertical: 2,
      gap: Espacement.sm,
    },
    subtaskWrapper: {
      marginBottom: Espacement.xs,
    },
    subtaskCheck: {
      padding: 2,
    },
    subtaskTitle: {
      flex: 1,
      ...Typographie.corpsMoyen,
      color: theme.texte.principal,
    },
    subtaskTitleCompleted: {
      textDecorationLine: 'line-through',
      color: theme.texte.desactive,
    },
    subtaskDelete: {
      padding: 4,
    },
    addSubtaskContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Espacement.sm,
      marginTop: 4,
    },
    subtaskInput: {
      flex: 1,
      backgroundColor: theme.surface.conteneur,
      borderRadius: Rayon.md,
      paddingHorizontal: Espacement.md,
      paddingVertical: Espacement.sm,
      color: theme.texte.principal,
      ...Typographie.corpsMoyen,
      borderWidth: isLight ? 1 : 0,
      borderColor: isLight ? theme.contour.variante : 'transparent',
    },
    subtaskAddBtn: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: theme.principal.defaut,
      alignItems: 'center',
      justifyContent: 'center',
    },
    saveBtn: {
      marginTop: Espacement.md,
    },
  });
}

/** Rétrocompatibilité */
export const styles = makeTaskDetailStyles(paletteSombre);
