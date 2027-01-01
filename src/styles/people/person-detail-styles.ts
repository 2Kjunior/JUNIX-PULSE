/**
 * Styles extraits de [id].tsx (Détail d'une personne).
 * Fabrique dynamique supportant les palettes sombre et claire avec contrastes adaptés.
 */

import { StyleSheet } from 'react-native';
import {
  Espacement,
  Rayon,
  Typographie,
} from '@/constants/theme';
import { PaletteTheme, paletteSombre } from '@/constants/palettes';

export function makePersonDetailStyles(theme: PaletteTheme) {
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
      flex: 1,
      textAlign: 'center',
      fontWeight: '600',
    },
    content: {
      padding: Espacement.lg,
      gap: Espacement.xl,
    },
    profileCardInner: {
      gap: Espacement.md,
    },
    profileHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Espacement.md,
    },
    avatar: {
      width: 60,
      height: 60,
      borderRadius: Rayon.plein,
      backgroundColor: theme.surface.haut,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 2,
      borderColor: theme.contour.variante,
    },
    avatarForgotten: {
      borderColor: theme.priorite.HIGH,
    },
    avatarText: {
      ...Typographie.enteteMoyen,
      color: theme.principal.defaut,
      fontWeight: '700',
    },
    profileInfo: {
      flex: 1,
      gap: 4,
    },
    displayName: {
      ...Typographie.enteteMoyen,
      color: theme.texte.principal,
      fontWeight: '700',
    },
    relationshipBadge: {
      alignSelf: 'flex-start',
      backgroundColor: theme.surface.haut,
      paddingHorizontal: Espacement.sm,
      paddingVertical: 2,
      borderRadius: Rayon.plein,
      borderWidth: 1,
      borderColor: theme.contour.variante,
    },
    relationshipText: {
      ...Typographie.etiquettePetite,
      color: theme.texte.variante,
      fontSize: 12,
    },
    importedBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      alignSelf: 'flex-start',
      backgroundColor: isLight ? theme.tertiaire.conteneur : 'rgba(123, 208, 255, 0.08)',
      paddingHorizontal: Espacement.sm,
      paddingVertical: 2,
      borderRadius: Rayon.plein,
      borderWidth: 1,
      borderColor: isLight ? theme.tertiaire.defaut + '40' : 'rgba(123, 208, 255, 0.25)',
    },
    importedText: {
      ...Typographie.etiquettePetite,
      color: isLight ? theme.tertiaire.texteSurConteneur : theme.tertiaire.defaut,
      fontSize: 12,
      fontWeight: '600',
    },
    statusBanner: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: Espacement.md,
      borderRadius: Rayon.md,
      borderWidth: 1,
      gap: Espacement.sm,
    },
    statusBannerOk: {
      backgroundColor: isLight ? theme.succes.conteneur : 'rgba(109, 213, 140, 0.08)',
      borderColor: isLight ? theme.succes.defaut + '40' : 'rgba(109, 213, 140, 0.2)',
    },
    statusBannerAlert: {
      backgroundColor: isLight ? '#FEF3C7' : 'rgba(245, 158, 11, 0.08)',
      borderColor: isLight ? '#F59E0B60' : 'rgba(245, 158, 11, 0.25)',
    },
    statusBannerText: {
      ...Typographie.etiquetteMoyenne,
      flex: 1,
    },
    actionRow: {
      flexDirection: 'row',
      gap: Espacement.sm,
    },
    quickActionBtn: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.verre.controle.backgroundColor,
      paddingVertical: Espacement.sm,
      borderRadius: Rayon.md,
      borderWidth: 1,
      borderColor: theme.verre.controle.borderColor,
      gap: 6,
      minHeight: 48,
    },
    quickActionText: {
      ...Typographie.etiquetteMoyenne,
      color: theme.texte.principal,
    },
    detailRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Espacement.sm,
    },
    detailText: {
      ...Typographie.corpsMoyen,
      color: theme.texte.variante,
    },
    notesBox: {
      backgroundColor: isLight ? theme.surface.conteneur : theme.surface.haut,
      borderRadius: Rayon.md,
      padding: Espacement.md,
      marginTop: 4,
      borderWidth: 1,
      borderColor: theme.contour.variante,
    },
    notesTitle: {
      ...Typographie.etiquetteMoyenne,
      color: theme.texte.variante,
      marginBottom: 2,
    },
    notesText: {
      ...Typographie.corpsPetit,
      color: theme.texte.principal,
    },
    section: {
      gap: Espacement.md,
    },
    historyHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    historyAction: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      minHeight: 48,
      paddingHorizontal: Espacement.xs,
    },
    historyActionText: {
      ...Typographie.etiquetteMoyenne,
      color: theme.principal.defaut,
      fontWeight: '600',
    },
    sectionTitle: {
      ...Typographie.titreMoyen,
      color: theme.texte.principal,
      fontWeight: '600',
    },
    logCardInner: {
      gap: Espacement.md,
    },
    typeScroll: {
      flexGrow: 0,
    },
    typeRow: {
      flexDirection: 'row',
      gap: Espacement.xs,
    },
    typeChip: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: Espacement.md,
      paddingVertical: Espacement.xs,
      borderRadius: Rayon.plein,
      backgroundColor: theme.surface.haut,
      borderWidth: 1,
      borderColor: theme.contour.variante,
      gap: 6,
      minHeight: 48,
    },
    typeChipActive: {
      backgroundColor: isLight ? theme.principal.conteneur : theme.principal.conteneur,
      borderColor: theme.principal.defaut,
    },
    typeChipText: {
      ...Typographie.etiquettePetite,
      color: theme.texte.variante,
    },
    typeChipTextActive: {
      color: isLight ? theme.principal.texteSurConteneur : theme.principal.texteSurConteneur,
      fontWeight: '600',
    },
    logInput: {
      backgroundColor: theme.surface.haut,
      borderRadius: Rayon.md,
      borderWidth: 1,
      borderColor: theme.contour.variante,
      paddingHorizontal: Espacement.md,
      paddingVertical: Espacement.sm,
      color: theme.texte.principal,
      ...Typographie.corpsPetit,
      minHeight: 64,
    },
    emptyBoxInner: {
      alignItems: 'center',
      gap: Espacement.xs,
    },
    emptyTitle: {
      ...Typographie.titreMoyen,
      color: theme.texte.principal,
      marginTop: Espacement.xs,
    },
    emptyText: {
      ...Typographie.corpsMoyen,
      color: theme.texte.variante,
      textAlign: 'center',
    },
    timelineRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      marginBottom: Espacement.xs,
      gap: Espacement.md,
    },
    timelineIcon: {
      width: 36,
      height: 36,
      borderRadius: Rayon.plein,
      backgroundColor: theme.surface.haut,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: theme.contour.variante,
    },
    timelineBody: {
      flex: 1,
      gap: 2,
    },
    timelineHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    timelineType: {
      ...Typographie.etiquetteMoyenne,
      color: theme.texte.principal,
      fontWeight: '600',
    },
    timelineDate: {
      ...Typographie.etiquettePetite,
      color: theme.texte.variante,
      fontSize: 12,
    },
    timelineNotes: {
      ...Typographie.corpsPetit,
      color: theme.texte.variante,
      marginTop: 2,
    },
    timelineDelete: {
      padding: 4,
      minHeight: 48,
      justifyContent: 'center',
    },
  });
}

/** Rétrocompatibilité */
export const styles = makePersonDetailStyles(paletteSombre);
