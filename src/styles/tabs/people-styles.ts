/**
 * Styles extraits de people.tsx.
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

export function makePeopleStyles(theme: PaletteTheme) {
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
      letterSpacing: 0.2,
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
    cardRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Espacement.md,
    },
    avatar: {
      width: 44,
      height: 44,
      borderRadius: Rayon.plein,
      backgroundColor: theme.surface.haut,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: theme.contour.variante,
    },
    avatarForgotten: {
      borderColor: theme.priorite.HIGH + '60',
    },
    avatarText: {
      ...Typographie.titreMoyen,
      color: theme.principal.defaut,
      fontWeight: '700',
    },
    cardContent: {
      flex: 1,
      gap: 4,
    },
    cardHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Espacement.xs,
    },
    displayName: {
      ...Typographie.corpsGrand,
      color: theme.texte.principal,
      fontWeight: '600',
    },
    relationshipBadge: {
      backgroundColor: isLight ? theme.surface.conteneur : theme.surface.base,
      borderRadius: Rayon.plein,
      paddingHorizontal: Espacement.xs,
      paddingVertical: 1,
      borderWidth: 1,
      borderColor: theme.contour.variante,
    },
    relationshipText: {
      ...Typographie.etiquettePetite,
      color: theme.texte.variante,
      fontSize: 10,
    },
    lastContactText: {
      ...Typographie.corpsPetit,
      color: theme.texte.variante,
    },
    forgottenBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      marginTop: 2,
    },
    forgottenText: {
      ...Typographie.etiquettePetite,
      color: theme.priorite.HIGH,
      fontWeight: '600',
    },
    actionsCol: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Espacement.xs,
    },
    quickActionsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    actionIconBtn: {
      width: 32,
      height: 32,
      borderRadius: Rayon.plein,
      backgroundColor: theme.verre.controle.backgroundColor,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: theme.verre.controle.borderColor,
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
            ? `0 8px 32px -4px ${avecOpacite(theme.principal.defaut, 0.35)}`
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
export const styles = makePeopleStyles(paletteSombre);
