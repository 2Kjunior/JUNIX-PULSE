/**
 * Styles extraits de search.tsx.
 * Fabrique dynamique supportant les palettes sombre et claire avec contrastes adaptés.
 */

import { StyleSheet } from 'react-native';
import {
  Espacement,
  Rayon,
  Typographie,
} from '@/constants/theme';
import { PaletteTheme, paletteSombre } from '@/constants/palettes';

export function makeSearchStyles(theme: PaletteTheme) {
  const isLight = theme.mode === 'light';

  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.surface.base,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: Espacement.lg,
      paddingVertical: Espacement.md,
      gap: Espacement.sm,
    },
    backButton: {
      width: 48,
      height: 48,
      alignItems: 'center',
      justifyContent: 'center',
    },
    searchBarBorder: {
      flex: 1,
      borderRadius: Rayon.md,
      padding: 1,
    },
    searchBarInner: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: isLight ? theme.surface.conteneur : theme.surface.conteneur,
      borderRadius: Rayon.md - 1,
      paddingHorizontal: Espacement.md,
      height: 46,
      borderWidth: isLight ? 1 : 0,
      borderColor: isLight ? theme.contour.variante : 'transparent',
    },
    searchIcon: {
      marginRight: Espacement.xs,
    },
    input: {
      flex: 1,
      color: theme.texte.principal,
      ...Typographie.corpsMoyen,
      height: '100%',
    },
    clearButton: {
      padding: Espacement.xs,
      minHeight: 48,
      justifyContent: 'center',
    },
    filtersContainer: {
      borderBottomWidth: 1,
      borderBottomColor: theme.contour.variante,
      paddingBottom: Espacement.sm,
    },
    filtersList: {
      paddingHorizontal: Espacement.lg,
      gap: Espacement.xs,
    },
    filterChip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: Espacement.md,
      paddingVertical: 7,
      borderRadius: Rayon.plein,
      backgroundColor: theme.verre.controle.backgroundColor,
      borderWidth: 1,
      borderColor: theme.verre.controle.borderColor,
    },
    filterChipActive: {
      backgroundColor: theme.verre.controleActif,
      borderColor: theme.principal.defaut,
    },
    filterText: {
      ...Typographie.corpsPetit,
      color: theme.texte.variante,
    },
    filterTextActive: {
      color: isLight ? theme.principal.texteSurConteneur : theme.texte.principal,
      fontWeight: '600',
    },
    body: {
      flex: 1,
    },
    bodyContent: {
      padding: Espacement.lg,
    },
    recentSection: {
      marginBottom: Espacement.xl,
    },
    sectionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: Espacement.sm,
    },
    sectionTitle: {
      ...Typographie.titreMoyen,
      color: theme.texte.variante,
    },
    clearText: {
      ...Typographie.corpsPetit,
      color: theme.principal.defaut,
    },
    recentChipsRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: Espacement.xs,
    },
    recentChip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: Espacement.md,
      paddingVertical: 8,
      borderRadius: Rayon.plein,
      backgroundColor: theme.verre.controle.backgroundColor,
      borderWidth: 1,
      borderColor: theme.verre.controle.borderColor,
      minHeight: 48,
    },
    recentChipText: {
      ...Typographie.corpsMoyen,
      color: theme.texte.principal,
    },
    infoCardInner: {
      alignItems: 'center',
    },
    infoCardTitle: {
      ...Typographie.titreMoyen,
      color: theme.texte.principal,
      marginTop: Espacement.sm,
      marginBottom: Espacement.xs,
    },
    infoCardText: {
      ...Typographie.corpsPetit,
      color: theme.texte.variante,
      textAlign: 'center',
      lineHeight: 20,
    },
    resultsList: {
      padding: Espacement.lg,
      gap: Espacement.sm,
    },
    resultRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Espacement.md,
    },
    typeIconContainer: {
      width: 40,
      height: 40,
      borderRadius: Rayon.md,
      alignItems: 'center',
      justifyContent: 'center',
    },
    resultInfo: {
      flex: 1,
    },
    resultMetaRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Espacement.xs,
      marginBottom: 2,
    },
    typeBadge: {
      fontSize: 11,
      fontWeight: '600',
      textTransform: 'uppercase',
    },
    resultSubtitle: {
      ...Typographie.corpsPetit,
      color: theme.texte.desactive,
    },
    resultTitle: {
      ...Typographie.titreMoyen,
      color: theme.texte.principal,
    },
    emptyState: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: Espacement.xl,
    },
    emptyIconCircle: {
      width: 72,
      height: 72,
      borderRadius: 36,
      backgroundColor: isLight ? theme.surface.conteneur : theme.surface.conteneur,
      borderWidth: 1,
      borderColor: theme.contour.variante,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: Espacement.md,
    },
    emptyTitle: {
      ...Typographie.titreMoyen,
      color: theme.texte.principal,
      marginBottom: Espacement.xs,
    },
    emptySubtitle: {
      ...Typographie.corpsPetit,
      color: theme.texte.variante,
      textAlign: 'center',
      lineHeight: 20,
    },
  });
}

/** Rétrocompatibilité */
export const styles = makeSearchStyles(paletteSombre);
