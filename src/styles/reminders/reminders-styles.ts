/**
 * Styles extraits de index.tsx.
 */

import { StyleSheet } from 'react-native';
import {
  Espacement,
  Rayon,
  Typographie,
} from '@/constants/theme';
import type { PaletteTheme } from '@/constants/palettes';
import { paletteSombre } from '@/constants/palettes';

export function makeRemindersStyles(theme: PaletteTheme) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.surface.base,
    },
    // Transparent : AmbientBackground est visible derrière l'onglet Rappels
    containerInTab: {
      backgroundColor: 'transparent',
    },
    topBar: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: Espacement.lg,
      paddingVertical: Espacement.md,
      gap: Espacement.sm,
    },
    backBtn: {
      width: 48,
      height: 48,
      borderRadius: Rayon.plein,
      backgroundColor: theme.verre.controle.backgroundColor,
      borderWidth: 1,
      borderColor: theme.verre.controle.borderColor,
      alignItems: 'center',
      justifyContent: 'center',
    },
    titleCol: {
      flex: 1,
    },
    titleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Espacement.xs,
    },
    title: {
      ...Typographie.enteteGrand,
      color: theme.texte.principal,
    },
    countBadge: {
      backgroundColor: theme.verre.controle.backgroundColor,
      borderRadius: Rayon.plein,
      paddingHorizontal: Espacement.sm,
      paddingVertical: 2,
      borderWidth: 1,
      borderColor: theme.verre.controle.borderColor,
    },
    countBadgeText: {
      ...Typographie.etiquettePetite,
      color: theme.texte.variante,
      fontWeight: '600',
    },
    subtitle: {
      ...Typographie.corpsPetit,
      color: theme.texte.variante,
      marginTop: 2,
    },
    actionIconBtn: {
      width: 48,
      height: 48,
      borderRadius: Rayon.plein,
      backgroundColor: theme.verre.controle.backgroundColor,
      borderWidth: 1,
      borderColor: theme.verre.controle.borderColor,
      alignItems: 'center',
      justifyContent: 'center',
    },
    filtersWrapper: {
      paddingVertical: Espacement.xs,
    },
    filtersContainer: {
      paddingHorizontal: Espacement.lg,
      gap: Espacement.xs,
    },
    filterChip: {
      backgroundColor: theme.verre.controle.backgroundColor,
      borderRadius: Rayon.plein,
      paddingHorizontal: Espacement.md,
      paddingVertical: Espacement.xs,
      borderWidth: 1,
      borderColor: theme.verre.controle.borderColor,
      minHeight: 48,
      justifyContent: 'center',
    },
    filterChipActive: {
      backgroundColor: theme.verre.controleActif,
      borderColor: theme.principal.defaut,
    },
    filterChipText: {
      ...Typographie.etiquetteMoyenne,
      color: theme.texte.variante,
    },
    filterChipTextActive: {
      color: theme.principal.defaut,
      fontWeight: '700',
    },
    listContent: {
      paddingHorizontal: Espacement.lg,
      paddingTop: Espacement.sm,
      gap: Espacement.md,
    },
    sectionHeaderRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: Espacement.md,
      marginBottom: Espacement.xs,
    },
    sectionHeaderLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    sectionHeaderTitle: {
      ...Typographie.titreMoyen,
      color: theme.texte.principal,
      fontWeight: '700',
    },
    sectionHeaderSubtitle: {
      ...Typographie.etiquettePetite,
      color: theme.texte.variante,
    },
    cardWrapper: {
      marginBottom: Espacement.xs,
    },
    cardRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Espacement.sm,
    },
    checkCircle: {
      width: 32,
      height: 32,
      alignItems: 'center',
      justifyContent: 'center',
    },
    cardContent: {
      flex: 1,
      gap: 6,
    },
    cardTitle: {
      ...Typographie.corpsMoyen,
      color: theme.texte.principal,
      fontWeight: '600',
    },
    metaRow: {
      flexDirection: 'row',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: 6,
    },
    metaPill: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.04)',
      borderRadius: Rayon.plein,
      paddingHorizontal: Espacement.sm,
      paddingVertical: 3,
      borderWidth: 1,
      borderColor: theme.contour.variante,
      gap: 4,
    },
    metaPillText: {
      ...Typographie.etiquettePetite,
      color: theme.texte.variante,
      fontSize: 11,
    },
    priorityDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
    },
    quickSnoozeBtn: {
      backgroundColor: theme.tertiaire.defaut + '29',
      borderRadius: Rayon.plein,
      paddingHorizontal: Espacement.sm,
      paddingVertical: 3,
      borderWidth: 1,
      borderColor: theme.tertiaire.defaut + '66',
      minHeight: 48,
      justifyContent: 'center',
    },
    quickSnoozeText: {
      ...Typographie.etiquettePetite,
      color: theme.mode === 'light' ? theme.tertiaire.texteSurConteneur : theme.tertiaire.defaut,
      fontWeight: '700',
    },
    nightModeCard: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.verre.carte.backgroundColor,
      borderRadius: Rayon.lg,
      padding: Espacement.md,
      marginTop: Espacement.lg,
      borderWidth: 1,
      borderColor: theme.verre.carte.borderColor,
      gap: Espacement.md,
    },
    nightModeTextCol: {
      flex: 1,
      gap: 2,
    },
    nightModeTitle: {
      ...Typographie.etiquetteGrande,
      color: theme.texte.principal,
      fontWeight: '600',
    },
    nightModeDesc: {
      ...Typographie.corpsPetit,
      color: theme.texte.variante,
      lineHeight: 16,
    },
    floatingCtaContainer: {
      position: 'absolute',
      right: Espacement.lg,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: theme.mode === 'dark' ? 0.35 : 0.15,
      shadowRadius: 8,
      elevation: 6,
    },
    floatingCta: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: Espacement.lg,
      paddingVertical: Espacement.md,
      borderRadius: Rayon.plein,
      gap: 6,
    },
    floatingCtaText: {
      ...Typographie.etiquetteGrande,
      color: '#FFFFFF',
      fontWeight: '700',
    },
  });
}

export const styles = makeRemindersStyles(paletteSombre);

