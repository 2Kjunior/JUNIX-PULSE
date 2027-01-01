/**
 * Styles extraits de sanctum.tsx.
 * Fabrique dynamique supportant les palettes sombre et claire avec contrastes soignés.
 */

import { StyleSheet, Platform } from 'react-native';
import {
  Espacement,
  Rayon,
  Typographie,
} from '@/constants/theme';
import { PaletteTheme, paletteSombre } from '@/constants/palettes';
import { avecOpacite } from '@/utils/couleur';

export function makeSanctumStyles(theme: PaletteTheme) {
  const isLight = theme.mode === 'light';

  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.surface.base,
    },
    centered: {
      alignItems: 'center',
      justifyContent: 'center',
      padding: Espacement.xl,
    },

    // ─── Lock screen Glass Card ─────────────────────────────────────────────
    glassLockCard: {
      alignItems: 'center',
      width: '100%',
      maxWidth: 360,
      backgroundColor: isLight ? theme.surface.conteneur : 'rgba(24, 28, 42, 0.88)',
      borderRadius: Rayon.xl,
      padding: Espacement.xl,
      borderWidth: 1,
      borderColor: isLight ? theme.contour.variante : avecOpacite(theme.principal.defaut, 0.18),
      gap: Espacement.md,
      ...Platform.select({
        ios: {
          shadowColor: theme.ombre.couleur,
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: theme.ombre.opaciteMoyenne,
          shadowRadius: 18,
        },
        android: {
          elevation: 8,
        },
        default: {
          boxShadow: isLight
            ? `0 8px 24px -4px ${avecOpacite(theme.principal.defaut, 0.14)}`
            : '0 8px 32px -4px rgba(0, 0, 0, 0.40)',
        },
      }),
    },
    pinIconBadge: {
      width: 60,
      height: 60,
      borderRadius: 30,
      backgroundColor: isLight ? theme.principal.conteneur : avecOpacite(theme.principal.defaut, 0.12),
      alignItems: 'center',
      justifyContent: 'center',
    },
    lockIconBadge: {
      width: 32,
      height: 32,
      borderRadius: Rayon.md,
      backgroundColor: isLight ? theme.principal.conteneur : avecOpacite(theme.principal.defaut, 0.12),
      alignItems: 'center',
      justifyContent: 'center',
    },
    lockTitle: {
      ...Typographie.enteteGrand,
      color: theme.texte.principal,
      fontWeight: '700',
      marginTop: Espacement.xs,
    },
    lockSubtitle: {
      ...Typographie.corpsMoyen,
      color: theme.texte.variante,
      textAlign: 'center',
      lineHeight: 22,
    },
    unlockBtn: {
      width: '100%',
      marginTop: Espacement.md,
    },
    altAuthLink: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      padding: Espacement.sm,
      marginTop: Espacement.xs,
      minHeight: 48,
    },
    altAuthText: {
      ...Typographie.etiquetteMoyenne,
      color: theme.principal.defaut,
      fontWeight: '600',
    },
    errorBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      backgroundColor: isLight ? theme.erreur.conteneur : 'rgba(255, 82, 82, 0.12)',
      paddingHorizontal: Espacement.md,
      paddingVertical: Espacement.xs,
      borderRadius: Rayon.plein,
      borderWidth: 1,
      borderColor: isLight ? theme.erreur.defaut + '40' : 'rgba(255, 82, 82, 0.30)',
    },
    errorText: {
      ...Typographie.etiquettePetite,
      color: theme.erreur.defaut,
    },
    backLink: {
      padding: Espacement.sm,
      marginTop: Espacement.xs,
      minHeight: 48,
      justifyContent: 'center',
    },
    backLinkText: {
      ...Typographie.etiquetteMoyenne,
      color: theme.texte.variante,
    },

    // ─── PIN ────────────────────────────────────────────────────────────────
    pinInput: {
      width: '100%',
      backgroundColor: isLight ? theme.surface.haut : 'rgba(15, 18, 28, 0.90)',
      borderRadius: Rayon.md,
      padding: Espacement.md,
      ...Typographie.enteteGrand,
      color: theme.texte.principal,
      textAlign: 'center',
      letterSpacing: 12,
      borderWidth: 1,
      borderColor: isLight ? theme.contour.variante : avecOpacite(theme.principal.defaut, 0.22),
      marginTop: Espacement.xs,
    },
    pinFormGroup: {
      width: '100%',
      gap: 4,
      marginTop: Espacement.xs,
    },
    pinFieldLabel: {
      ...Typographie.etiquettePetite,
      color: theme.texte.variante,
      fontWeight: '600',
    },
    pinFieldInput: {
      width: '100%',
      backgroundColor: isLight ? theme.surface.haut : 'rgba(15, 18, 28, 0.90)',
      borderRadius: Rayon.md,
      paddingHorizontal: Espacement.md,
      paddingVertical: Espacement.sm,
      color: theme.texte.principal,
      textAlign: 'center',
      letterSpacing: 8,
      fontSize: 18,
      borderWidth: 1,
      borderColor: isLight ? theme.contour.variante : avecOpacite(theme.principal.defaut, 0.22),
    },

    // ─── Security badge ────────────────────────────────────────────────────
    secureBadgeCentered: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'center',
      gap: Espacement.xs,
      backgroundColor: isLight ? theme.succes.conteneur : 'rgba(109, 213, 140, 0.10)',
      borderRadius: Rayon.plein,
      paddingHorizontal: Espacement.md,
      paddingVertical: 6,
      borderWidth: 1,
      borderColor: isLight ? theme.succes.defaut + '40' : 'rgba(109, 213, 140, 0.25)',
      marginTop: Espacement.sm,
      marginBottom: Espacement.xs,
    },
    secureBadgeText: {
      ...Typographie.etiquettePetite,
      color: isLight ? theme.succes.texteSurConteneur : theme.succes.defaut,
      fontWeight: '600',
    },

    // ─── Search ─────────────────────────────────────────────────────────────
    searchContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: isLight ? theme.surface.conteneur : 'rgba(18, 22, 34, 0.85)',
      borderRadius: Rayon.md,
      marginHorizontal: Espacement.md,
      marginTop: Espacement.sm,
      paddingHorizontal: Espacement.md,
      paddingVertical: Espacement.sm,
      gap: Espacement.sm,
      borderWidth: 1,
      borderColor: isLight ? theme.contour.variante : avecOpacite(theme.principal.defaut, 0.14),
    },
    searchInput: {
      flex: 1,
      ...Typographie.corpsMoyen,
      color: theme.texte.principal,
      padding: 0,
    },

    // ─── Folder chips ──────────────────────────────────────────────────────
    folderChipsScroll: {
      maxHeight: 48,
      marginTop: Espacement.sm,
    },
    folderChipsContent: {
      paddingHorizontal: Espacement.md,
      gap: Espacement.xs,
    },

    // ─── Note cards ────────────────────────────────────────────────────────
    listContent: {
      padding: Espacement.md,
      gap: Espacement.md,
    },
    noteCard: {
      backgroundColor: isLight ? theme.surface.conteneur : 'rgba(24, 28, 42, 0.82)',
      borderRadius: Rayon.lg,
      padding: Espacement.lg,
      borderWidth: 1,
      borderColor: isLight ? theme.contour.variante : avecOpacite(theme.principal.defaut, 0.16),
      gap: Espacement.xs,
      ...Platform.select({
        ios: {
          shadowColor: theme.ombre.couleur,
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: theme.ombre.opacitePetite,
          shadowRadius: 10,
        },
        android: {
          elevation: 3,
        },
        default: {
          boxShadow: isLight
            ? `0 4px 14px -2px ${avecOpacite(theme.principal.defaut, 0.08)}`
            : '0 4px 14px -2px rgba(0, 0, 0, 0.3)',
        },
      }),
    },
    noteCardHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    noteCardTitleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Espacement.sm,
      flex: 1,
    },
    noteCardTitle: {
      ...Typographie.titreMoyen,
      color: theme.texte.principal,
      fontWeight: '600',
      flex: 1,
    },
    noteCardSnippet: {
      ...Typographie.corpsPetit,
      color: theme.texte.variante,
      marginTop: 2,
      lineHeight: 18,
    },
    noteCardDate: {
      ...Typographie.etiquettePetite,
      color: theme.texte.desactive,
      marginTop: Espacement.xs,
      fontSize: 12,
    },
    folderTag: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: isLight ? theme.tertiaire.conteneur : 'rgba(123, 208, 255, 0.12)',
      paddingHorizontal: Espacement.sm,
      paddingVertical: 3,
      borderRadius: Rayon.plein,
      borderWidth: 1,
      borderColor: isLight ? theme.tertiaire.defaut + '40' : 'rgba(123, 208, 255, 0.25)',
    },
    folderTagText: {
      ...Typographie.etiquettePetite,
      color: isLight ? theme.tertiaire.texteSurConteneur : theme.tertiaire.defaut,
      fontWeight: '600',
    },

    // ─── Empty state ───────────────────────────────────────────────────────
    emptyState: {
      alignItems: 'center',
      paddingVertical: Espacement.xxxl,
      gap: Espacement.sm,
    },
    emptyIconBadge: {
      width: 64,
      height: 64,
      borderRadius: 32,
      backgroundColor: isLight ? theme.surface.haut : 'rgba(255, 255, 255, 0.04)',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: Espacement.xs,
    },
    emptyTitle: {
      ...Typographie.titreMoyen,
      color: theme.texte.principal,
      fontWeight: '600',
    },
    emptySubtitle: {
      ...Typographie.corpsPetit,
      color: theme.texte.desactive,
      textAlign: 'center',
    },

    // ─── Editor Elements ───────────────────────────────────────────────────
    folderSelector: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Espacement.sm,
      backgroundColor: isLight ? theme.surface.conteneur : 'rgba(15, 18, 28, 0.80)',
      borderRadius: Rayon.md,
      paddingHorizontal: Espacement.md,
      paddingVertical: Espacement.sm + 2,
      borderWidth: 1,
      borderColor: isLight ? theme.contour.variante : avecOpacite(theme.principal.defaut, 0.18),
      marginTop: Espacement.xs,
      minHeight: 48,
    },
    folderBadgeSmall: {
      width: 28,
      height: 28,
      borderRadius: Rayon.sm,
      backgroundColor: isLight ? theme.principal.conteneur : avecOpacite(theme.principal.defaut, 0.12),
      alignItems: 'center',
      justifyContent: 'center',
    },
    folderLabelSmall: {
      ...Typographie.etiquettePetite,
      color: theme.texte.variante,
      fontSize: 12,
      letterSpacing: 0.5,
    },
    folderSelectorText: {
      ...Typographie.corpsMoyen,
      color: theme.texte.principal,
      fontWeight: '600',
    },
    folderPickerList: {
      backgroundColor: isLight ? theme.surface.conteneur : 'rgba(18, 22, 34, 0.95)',
      borderRadius: Rayon.md,
      borderWidth: 1,
      borderColor: isLight ? theme.contour.variante : avecOpacite(theme.principal.defaut, 0.18),
      overflow: 'hidden',
      marginTop: 4,
    },
    folderPickerItem: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: Espacement.md,
      paddingVertical: Espacement.sm + 2,
      borderBottomWidth: 1,
      borderBottomColor: isLight ? theme.contour.variante : 'rgba(255, 255, 255, 0.06)',
      minHeight: 48,
    },
    folderPickerItemActive: {
      backgroundColor: isLight ? theme.principal.conteneur : avecOpacite(theme.principal.defaut, 0.16),
    },
    folderPickerItemText: {
      ...Typographie.corpsMoyen,
      color: theme.texte.variante,
    },
    folderPickerItemTextActive: {
      color: theme.texte.principal,
      fontWeight: '600',
    },
    editorTextRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: Espacement.sm,
      minHeight: 220,
    },
    editorTextInput: {
      flex: 1,
      ...Typographie.corpsMoyen,
      color: theme.texte.principal,
      minHeight: 220,
      lineHeight: 22,
    },
  });
}

/** Rétrocompatibilité */
export const styles = makeSanctumStyles(paletteSombre);
