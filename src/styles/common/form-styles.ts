/**
 * Styles universels pour tous les formulaires de Junix Pulse.
 * Garantit une cohérence visuelle 100% harmonisée entre :
 * - Création de rappel (reminders/new)
 * - Création de tâche (tasks/new)
 * - Création d'événement (events/new)
 * - Création d'habitude (habits/new)
 * - Création d'objectif (goals/new)
 * - Écran Sanctum (sanctum)
 *
 * Migration P5 :
 * - Converti en fabrique `makeFormStyles(theme: ThemePalette)`
 * - Supporte le mode sombre Midnight Glow et le mode clair crème chaleureuse
 * - Maintient l'export statique `formStyles` pour compatibilité descendante.
 */
import { StyleSheet, Platform } from 'react-native';
import {
  Espacement,
  Rayon,
  Typographie,
  Police,
  PoliceTitres,
} from '@/constants/theme';
import { paletteSombre, type PaletteTheme } from '@/constants/palettes';
import { avecOpacite } from '@/utils/couleur';

export function makeFormStyles(theme: PaletteTheme) {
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
      borderBottomColor: isDark ? 'rgba(255, 255, 255, 0.07)' : theme.contour.variante,
      backgroundColor: theme.verre.navigation.backgroundColor,
    },
    toolbarBtn: {
      minWidth: 70,
      // The buttons keep their size: a long title never pushes them off a narrow screen
      flexShrink: 0,
    },
    toolbarCenter: {
      flex: 1,
      minWidth: 0,
      alignItems: 'center',
      paddingHorizontal: Espacement.xs,
    },
    toolbarTitle: {
      ...Typographie.titreGrand,
      fontFamily: PoliceTitres?.bold ?? Police?.bold,
      color: theme.texte.principal,
      fontWeight: '700',
      letterSpacing: -0.3,
    },
    toolbarSubtitle: {
      ...Typographie.etiquettePetite,
      color: theme.texte.variante,
      textTransform: 'uppercase',
      letterSpacing: 0.8,
      fontSize: 12,
      fontFamily: Police?.medium,
    },
    toolbarCancel: {
      ...Typographie.corpsMoyen,
      color: theme.texte.variante,
      fontFamily: Police?.medium,
    },
    toolbarSave: {
      ...Typographie.etiquetteGrande,
      color: theme.principal.defaut,
      fontWeight: '700',
      fontFamily: Police?.bold,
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
      opacity: 0.35,
    },
    scroll: {
      flex: 1,
    },
    scrollContent: {
      padding: Espacement.md,
      gap: Espacement.md,
    },
    sectionHeaderRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginTop: Espacement.xs,
      marginBottom: 4,
      paddingHorizontal: 4,
    },
    sectionHeaderIconBadge: {
      width: 24,
      height: 24,
      borderRadius: Rayon.plein,
      backgroundColor: isDark ? avecOpacite(theme.principal.defaut, 0.12) : avecOpacite(theme.principal.defaut, 0.12),
      alignItems: 'center',
      justifyContent: 'center',
    },
    sectionHeaderTitle: {
      ...Typographie.etiquetteMoyenne,
      color: theme.texte.variante,
      textTransform: 'uppercase',
      letterSpacing: 0.8,
      fontSize: 12,
      fontWeight: '600',
      fontFamily: Police?.medium,
    },
    cardGroup: {
      backgroundColor: theme.verre.carte.backgroundColor,
      borderRadius: Rayon.lg,
      padding: Espacement.md,
      borderWidth: 1,
      borderColor: theme.verre.carte.borderColor,
      gap: Espacement.sm,
      ...Platform.select({
        ios: {
          shadowColor: theme.ombre.couleur,
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: theme.ombre.opacitePetite,
          shadowRadius: 10,
        },
        default: {
          boxShadow: isDark
            ? '0 4px 14px -2px rgba(0, 0, 0, 0.35)'
            : `0 4px 14px -2px ${avecOpacite(theme.principal.defaut, 0.08)}`,
        },
      }),
      minHeight: 48,
      justifyContent: 'center',
    },
    titleInput: {
      ...Typographie.enteteMoyen,
      color: theme.texte.principal,
      fontFamily: PoliceTitres?.bold ?? Police?.bold,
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
      fontFamily: Police?.regular,
      flex: 1,
      minHeight: 56,
      textAlignVertical: 'top',
    },
    inputBox: {
      backgroundColor: isDark ? 'rgba(15, 18, 28, 0.75)' : theme.surface.conteneur,
      borderRadius: Rayon.md,
      borderWidth: 1,
      borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : theme.contour.variante,
      paddingHorizontal: Espacement.md,
      paddingVertical: Espacement.sm + 2,
      ...Typographie.corpsMoyen,
      color: theme.texte.principal,
      fontFamily: Police?.regular,
    },
    inputBoxError: {
      borderColor: theme.erreur.defaut,
    },
    errorText: {
      ...Typographie.corpsPetit,
      color: theme.erreur.defaut,
      marginTop: 2,
    },
    selectorRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: isDark ? 'rgba(15, 18, 28, 0.80)' : theme.surface.conteneur,
      borderRadius: Rayon.md,
      padding: Espacement.md,
      borderWidth: 1,
      borderColor: isDark ? avecOpacite(theme.principal.defaut, 0.18) : theme.contour.variante,
      minHeight: 48,
    },
    selectorLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Espacement.sm,
      flex: 1,
    },
    selectorIconBadge: {
      width: 32,
      height: 32,
      borderRadius: Rayon.md,
      backgroundColor: isDark ? avecOpacite(theme.principal.defaut, 0.12) : avecOpacite(theme.principal.defaut, 0.12),
      alignItems: 'center',
      justifyContent: 'center',
    },
    selectorLabel: {
      ...Typographie.etiquettePetite,
      color: theme.texte.variante,
      fontSize: 12,
    },
    selectorValue: {
      ...Typographie.corpsMoyen,
      color: theme.texte.principal,
      fontWeight: '600',
      textTransform: 'capitalize',
    },
    chipsRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: Espacement.xs,
    },
    chip: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: isDark ? 'rgba(18, 22, 34, 0.85)' : theme.surface.conteneur,
      borderRadius: Rayon.plein,
      paddingHorizontal: Espacement.md,
      paddingVertical: 7,
      borderWidth: 1,
      borderColor: isDark ? 'rgba(255, 255, 255, 0.10)' : theme.contour.variante,
      gap: 6,
      minHeight: 48,
    },
    chipActive: {
      backgroundColor: isDark ? avecOpacite(theme.principal.defaut, 0.18) : avecOpacite(theme.principal.defaut, 0.15),
      borderColor: theme.principal.defaut,
    },
    chipDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
    },
    chipText: {
      ...Typographie.etiquettePetite,
      color: theme.texte.variante,
      fontFamily: Police?.medium,
      fontWeight: '500',
    },
    chipTextActive: {
      color: theme.principal.defaut,
      fontWeight: '700',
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
      borderRadius: Rayon.md,
      paddingVertical: Espacement.sm,
      paddingHorizontal: Espacement.xs,
      borderWidth: 1,
      borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : theme.contour.variante,
      gap: 4,
    },
    actionTileActive: {
      backgroundColor: isDark ? avecOpacite(theme.principal.defaut, 0.16) : avecOpacite(theme.principal.defaut, 0.15),
      borderColor: theme.principal.defaut,
    },
    actionTileText: {
      ...Typographie.etiquettePetite,
      color: theme.texte.variante,
    },
    actionTileTextActive: {
      color: theme.principal.defaut,
      fontWeight: '700',
    },
    rowBetween: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    fieldLabel: {
      ...Typographie.corpsMoyen,
      color: theme.texte.principal,
      fontWeight: '600',
    },
    fieldSub: {
      ...Typographie.corpsPetit,
      color: theme.texte.variante,
      marginTop: 2,
    },
  });
}

/** Export pour rétro-compatibilité avec les formulaires non encore migrés */
export const formStyles = makeFormStyles(paletteSombre);
