/**
 * Styles de l'onglet Tâches (R-08).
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

export function makeTasksStyles(theme: PaletteTheme) {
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
    title: {
      ...Typographie.enteteGrand,
      fontFamily: PoliceTitres?.bold ?? Police?.bold,
      color: theme.texte.principal,
      fontWeight: '700',
      letterSpacing: -0.5,
    },
    subtitle: {
      ...Typographie.corpsPetit,
      color: theme.texte.variante,
      marginTop: 2,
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

    list: {
      paddingHorizontal: Espacement.lg,
      gap: Espacement.sm,
    },
    taskRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Espacement.md,
    },
    taskRowCompleted: {
      opacity: 0.55,
    },
    checkBtn: {
      width: 44,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
    },
    cardContent: {
      flex: 1,
      gap: 6,
    },
    taskTitle: {
      ...Typographie.corpsMoyen,
      color: theme.texte.principal,
      fontWeight: '600',
      fontSize: 15,
    },
    taskTitleCompleted: {
      textDecorationLine: 'line-through',
      color: theme.texte.desactive,
    },
    // ─── Mini-jauge de progression des sous-tâches ─────────────────────────────
    progressTrack: {
      height: 3,
      backgroundColor: isLight ? theme.contour.variante : 'rgba(255, 255, 255, 0.08)',
      borderRadius: Rayon.plein,
      overflow: 'hidden',
      marginTop: 2,
      marginBottom: 2,
    },
    progressFill: {
      height: '100%',
      backgroundColor: theme.principal.defaut,
      borderRadius: Rayon.plein,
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
      backgroundColor: isLight ? theme.surface.conteneur : 'rgba(255, 255, 255, 0.05)',
      borderRadius: Rayon.plein,
      paddingHorizontal: Espacement.sm,
      paddingVertical: 3,
      borderWidth: 1,
      borderColor: isLight ? theme.contour.variante : 'rgba(255, 255, 255, 0.09)',
      gap: 4,
    },
    metaPillOverdue: {
      backgroundColor: isLight ? theme.erreur.conteneur : 'rgba(147, 0, 10, 0.22)',
      borderColor: theme.erreur.defaut + '55',
    },
    metaPillText: {
      ...Typographie.etiquettePetite,
      color: theme.texte.variante,
      fontSize: 11,
    },
    metaPillTextOverdue: {
      color: theme.erreur.defaut,
      fontWeight: '600',
    },
    priorityDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
    },
    floatingCtaContainer: {
      position: 'absolute',
      right: Espacement.lg,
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
            ? `0 8px 24px -4px ${avecOpacite(theme.principal.defaut, 0.35)}`
            : `0 8px 32px -4px ${avecOpacite(theme.degrade.principal[0], 0.40)}`,
        },
      }),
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

/** Rétrocompatibilité */
export const styles = makeTasksStyles(paletteSombre);
