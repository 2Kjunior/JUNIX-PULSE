/**
 * Styles extraits de events/[id].tsx (Détail d'un événement).
 * Fabrique dynamique supportant les palettes sombre et claire avec contrastes adaptés.
 */

import { StyleSheet } from 'react-native';
import {
  Espacement,
  Rayon,
  Typographie,
} from '@/constants/theme';
import { PaletteTheme, paletteSombre } from '@/constants/palettes';

export function makeEventDetailStyles(theme: PaletteTheme) {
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
      minHeight: 48,
      justifyContent: 'center',
    },
    headerTitle: {
      ...Typographie.titreMoyen,
      color: theme.texte.principal,
      flex: 1,
      textAlign: 'center',
    },
    content: {
      padding: Espacement.lg,
      gap: Espacement.xl,
    },
    cardInner: {
      gap: Espacement.md,
    },
    cardHeader: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      gap: Espacement.md,
    },
    eventTitle: {
      ...Typographie.enteteMoyen,
      color: theme.texte.principal,
      flex: 1,
    },
    typeBadge: {
      paddingHorizontal: Espacement.sm,
      paddingVertical: 2,
      borderRadius: Rayon.plein,
    },
    typeBadgeBusy: {
      backgroundColor: isLight ? theme.principal.conteneur : theme.principal.conteneur,
    },
    typeBadgeFree: {
      backgroundColor: theme.surface.haut,
    },
    typeText: {
      ...Typographie.etiquettePetite,
    },
    infoRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Espacement.md,
      backgroundColor: theme.surface.haut,
      padding: Espacement.md,
      borderRadius: Rayon.md,
      borderWidth: isLight ? 1 : 0,
      borderColor: isLight ? theme.contour.variante : 'transparent',
      minHeight: 48,
    },
    infoTitle: {
      ...Typographie.corpsMoyen,
      color: theme.texte.principal,
    },
    infoSub: {
      ...Typographie.etiquettePetite,
      color: theme.texte.variante,
      marginTop: 2,
    },
    linkSub: {
      ...Typographie.etiquettePetite,
      color: theme.principal.defaut,
      marginTop: 2,
    },
    notesBox: {
      backgroundColor: theme.surface.haut,
      borderRadius: Rayon.md,
      padding: Espacement.md,
      borderWidth: isLight ? 1 : 0,
      borderColor: isLight ? theme.contour.variante : 'transparent',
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
    sectionTitle: {
      ...Typographie.titreMoyen,
      color: theme.texte.principal,
    },
    sectionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    sectionAction: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      minHeight: 48,
      paddingHorizontal: Espacement.xs,
    },
    sectionActionText: {
      ...Typographie.etiquetteMoyenne,
      color: theme.principal.defaut,
      fontWeight: '600',
    },
    personRow: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.surface.conteneur,
      borderRadius: Rayon.md,
      padding: Espacement.md,
      gap: Espacement.md,
      marginBottom: Espacement.xs,
      borderWidth: isLight ? 1 : 0,
      borderColor: isLight ? theme.contour.variante : 'transparent',
      minHeight: 48,
    },
    personAvatar: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: isLight ? theme.principal.conteneur : theme.principal.conteneur,
      alignItems: 'center',
      justifyContent: 'center',
    },
    personAvatarText: {
      ...Typographie.titreMoyen,
      color: isLight ? theme.principal.texteSurConteneur : theme.principal.texteSurConteneur,
    },
    personName: {
      ...Typographie.corpsMoyen,
      color: theme.texte.principal,
    },
    personRelation: {
      ...Typographie.etiquettePetite,
      color: theme.texte.variante,
    },
  });
}

/** Rétrocompatibilité */
export const styles = makeEventDetailStyles(paletteSombre);
