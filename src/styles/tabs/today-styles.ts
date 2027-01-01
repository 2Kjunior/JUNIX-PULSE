/**
 * Styles pour l'écran Aujourd'hui (TodayScreen).
 * Converti en fabrique thématique makeTodayStyles(theme) pour supporter les modes sombre et clair.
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

export function makeTodayStyles(theme: PaletteTheme) {
  const isDark = theme.mode === 'dark';

  return StyleSheet.create({
    container: {
      flex: 1,
      // Transparent : AmbientBackground est visible derrière cet écran
      backgroundColor: 'transparent',
    },
    content: {
      paddingHorizontal: Espacement.lg,
      gap: Espacement.xl,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    // Compagne à côté de « Bonjour » : 60 dp de large, les bras débordent dans les marges
    mascotButton: {
      width: 60,
      marginRight: Espacement.sm,
      alignItems: 'center',
      justifyContent: 'center',
    },
    headerInfo: {
      flex: 1,
    },
    greeting: {
      ...Typographie.enteteGrand,
      fontFamily: PoliceTitres?.bold ?? Police?.bold,
      color: theme.texte.principal,
      fontWeight: '700',
      letterSpacing: -0.5,
    },
    date: {
      ...Typographie.corpsPetit,
      color: theme.texte.variante,
      textTransform: 'capitalize',
      marginTop: 2,
      letterSpacing: 0.2,
    },
    headerActions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Espacement.xs,
    },
    headerBtn: {
      width: 44,
      height: 44,
      borderRadius: Rayon.plein,
      backgroundColor: theme.verre.controle.backgroundColor,
      borderWidth: 1,
      borderColor: theme.verre.controle.borderColor,
      alignItems: 'center',
      justifyContent: 'center',
      ...Platform.select({
        ios: {
          shadowColor: theme.ombre.couleur,
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: theme.ombre.opacitePetite,
          shadowRadius: 6,
        },
        default: {
          boxShadow: isDark
            ? '0 2px 10px -2px rgba(0, 0, 0, 0.35)'
            : `0 2px 10px -2px ${avecOpacite(theme.principal.defaut, 0.08)}`,
        },
      }),
    },
    summaryRow: {
      flexDirection: 'row',
    },
    summaryRowContent: {
      paddingRight: Espacement.lg,
      gap: Espacement.xs,
    },
    chip: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.verre.controle.backgroundColor,
      borderRadius: Rayon.plein,
      paddingHorizontal: Espacement.md + 2,
      paddingVertical: Espacement.xs + 2,
      gap: 6,
      borderWidth: 1,
      borderColor: theme.verre.controle.borderColor,
      ...Platform.select({
        ios: {
          shadowColor: theme.ombre.couleur,
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: theme.ombre.opacitePetite,
          shadowRadius: 6,
        },
        default: {
          boxShadow: isDark
            ? '0 2px 8px -2px rgba(0, 0, 0, 0.30)'
            : `0 2px 8px -2px ${avecOpacite(theme.principal.defaut, 0.06)}`,
        },
      }),
    },
    chipCount: {
      ...Typographie.etiquetteGrande,
      fontWeight: '700',
    },
    chipLabel: {
      ...Typographie.corpsPetit,
      color: theme.texte.variante,
    },
    sectionBlock: {
      gap: Espacement.sm,
    },
    blockTitleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Espacement.xs,
      marginBottom: Espacement.xs,
    },
    nowIndicator: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: theme.erreur.defaut,
    },
    blockTitle: {
      ...Typographie.etiquetteGrande,
      color: theme.texte.variante,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    urgentContent: {
      gap: Espacement.xs,
    },
    urgentHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    urgentBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    urgentBadgeText: {
      ...Typographie.etiquettePetite,
      color: theme.erreur.defaut,
      fontWeight: '700',
    },
    urgentTime: {
      ...Typographie.etiquetteMoyenne,
      color: theme.texte.variante,
    },
    urgentTitle: {
      ...Typographie.titreMoyen,
      color: theme.texte.principal,
      fontWeight: '700',
    },
    urgentSubtitle: {
      ...Typographie.corpsPetit,
      color: theme.texte.variante,
    },
    zenRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Espacement.sm,
    },
    zenText: {
      ...Typographie.corpsMoyen,
      color: theme.texte.variante,
    },
    nextRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Espacement.md,
    },
    nextTimeCol: {
      alignItems: 'center',
      justifyContent: 'center',
      minWidth: 54,
    },
    nextTimeText: {
      ...Typographie.titreMoyen,
      color: theme.principal.defaut,
      fontWeight: '700',
    },
    nextTypeLabel: {
      ...Typographie.etiquettePetite,
      color: theme.texte.variante,
      fontSize: 12,
      textTransform: 'uppercase',
    },
    nextDivider: {
      width: 1,
      height: 32,
      backgroundColor: theme.contour.variante,
    },
    nextBody: {
      flex: 1,
      gap: 2,
    },
    nextTitle: {
      ...Typographie.corpsGrand,
      color: theme.texte.principal,
      fontWeight: '600',
    },
    nextSubtitle: {
      ...Typographie.corpsPetit,
      color: theme.texte.variante,
    },
    suggestionCard: {
      backgroundColor: theme.verre.carte.backgroundColor,
      borderRadius: Rayon.lg,
      padding: Espacement.lg,
      borderWidth: 1,
      borderColor: isDark ? avecOpacite(theme.principal.defaut, 0.35) : avecOpacite(theme.principal.defaut, 0.35),
      gap: Espacement.sm,
      // Pas d'elevation Android : son ombre se verrait à travers le verre translucide
      ...Platform.select({
        ios: {
          shadowColor: theme.ombre.couleur,
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: theme.ombre.opacitePetite,
          shadowRadius: 16,
        },
        default: {
          boxShadow: isDark
            ? `0 8px 24px -4px ${avecOpacite(theme.principal.defaut, 0.22)}`
            : `0 8px 24px -4px ${avecOpacite(theme.principal.defaut, 0.12)}`,
        },
      }),
    },
    suggHeaderRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Espacement.xs,
    },
    aiOrb: {
      width: 24,
      height: 24,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
    },
    suggBadge: {
      ...Typographie.etiquettePetite,
      color: theme.principal.defaut,
      fontWeight: '700',
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    suggTitle: {
      ...Typographie.titreMoyen,
      color: theme.texte.principal,
    },
    suggExplanation: {
      ...Typographie.corpsPetit,
      color: theme.texte.variante,
      lineHeight: 18,
    },
    suggActions: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      gap: Espacement.sm,
      marginTop: Espacement.xs,
    },
    suggRefuseBtn: {
      paddingHorizontal: Espacement.md + 2,
      paddingVertical: Espacement.xs + 4,
      minHeight: 38,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: Rayon.plein,
      borderWidth: 1,
      borderColor: theme.contour.variante,
      backgroundColor: isDark ? 'rgba(255, 255, 255, 0.04)' : theme.surface.conteneur,
    },
    suggRefuseText: {
      ...Typographie.etiquetteMoyenne,
      color: theme.texte.variante,
      fontWeight: '600',
    },
    suggAcceptBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.principal.defaut,
      paddingHorizontal: Espacement.md + 4,
      paddingVertical: Espacement.xs + 4,
      minHeight: 38,
      borderRadius: Rayon.plein,
      gap: 6,
    },
    suggAcceptText: {
      ...Typographie.etiquetteMoyenne,
      color: '#FFFFFF',
      fontWeight: '700',
    },
    progressCard: {
      backgroundColor: theme.verre.carte.backgroundColor,
      borderRadius: Rayon.lg,
      padding: Espacement.md,
      borderWidth: 1,
      borderColor: theme.verre.carte.borderColor,
      gap: Espacement.sm,
      // Pas d'elevation Android : son ombre se verrait à travers le verre translucide
      ...Platform.select({
        ios: {
          shadowColor: theme.ombre.couleur,
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: theme.ombre.opacitePetite,
          shadowRadius: 10,
        },
        default: {
          boxShadow: isDark
            ? '0 6px 18px -4px rgba(0, 0, 0, 0.35)'
            : `0 6px 18px -4px ${avecOpacite(theme.principal.defaut, 0.08)}`,
        },
      }),
    },
    progressRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    progressLabel: {
      ...Typographie.etiquetteMoyenne,
      color: theme.texte.principal,
    },
    progressValue: {
      ...Typographie.etiquetteMoyenne,
      color: theme.tertiaire.defaut,
      fontWeight: '700',
    },
    progressBarTrack: {
      height: 6,
      borderRadius: 3,
      backgroundColor: theme.surface.haut,
      overflow: 'hidden',
    },
    progressBarFill: {
      height: '100%',
      backgroundColor: theme.tertiaire.defaut,
      borderRadius: 3,
    },
    subBlock: {
      gap: Espacement.xs,
      marginTop: Espacement.sm,
    },
    subHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 4,
    },
    subTitle: {
      ...Typographie.titreMoyen,
      color: theme.texte.principal,
    },
    subAction: {
      ...Typographie.etiquetteMoyenne,
      color: theme.principal.defaut,
    },
    taskRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Espacement.md,
    },
    checkBtn: {
      width: 32,
      height: 32,
      alignItems: 'center',
      justifyContent: 'center',
    },
    habitRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Espacement.md,
    },
    cardBody: {
      flex: 1,
      gap: 2,
    },
    cardTitle: {
      ...Typographie.corpsMoyen,
      color: theme.texte.principal,
    },
    cardTitleStrikethrough: {
      textDecorationLine: 'line-through',
      opacity: 0.5,
    },
    streakRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    cardSubtitle: {
      ...Typographie.corpsPetit,
      color: theme.texte.variante,
    },
    inlineMeta: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    emptyContent: {
      alignItems: 'center',
      gap: 4,
    },
    emptyText: {
      ...Typographie.corpsPetit,
      color: theme.texte.variante,
    },
    emptyAction: {
      ...Typographie.etiquettePetite,
      color: theme.principal.defaut,
    },
    goalContent: {
      gap: Espacement.xs,
      marginBottom: Espacement.xs,
    },
    goalHeaderRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    goalCardTitle: {
      ...Typographie.corpsMoyen,
      color: theme.texte.principal,
      fontWeight: '600',
      flex: 1,
    },
    goalCardPercent: {
      ...Typographie.etiquettePetite,
      color: theme.succes.defaut,
      fontWeight: '700',
    },
    demoCardWrapper: {
      borderRadius: Rayon.lg,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: isDark ? avecOpacite(theme.principal.defaut, 0.3) : avecOpacite(theme.principal.defaut, 0.3),
      marginBottom: Espacement.sm,
    },
    demoCard: {
      padding: Espacement.lg,
      gap: Espacement.xs,
    },
    demoHeader: {
      flexDirection: 'row',
      marginBottom: 4,
    },
    demoBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: isDark ? avecOpacite(theme.principal.defaut, 0.15) : avecOpacite(theme.principal.defaut, 0.15),
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: Rayon.plein,
    },
    demoBadgeText: {
      ...Typographie.etiquettePetite,
      color: theme.principal.defaut,
      fontWeight: '700',
      letterSpacing: 0.5,
    },
    demoTitle: {
      ...Typographie.titreMoyen,
      color: theme.texte.principal,
      fontWeight: '700',
    },
    demoSubtitle: {
      ...Typographie.corpsPetit,
      color: theme.texte.variante,
      lineHeight: 18,
      marginBottom: Espacement.xs,
    },
    filterResetRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      alignSelf: 'flex-start',
      paddingHorizontal: Espacement.md,
      paddingVertical: 5,
      borderRadius: Rayon.plein,
      backgroundColor: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.05)',
      borderWidth: 1,
      borderColor: isDark ? 'rgba(255, 255, 255, 0.10)' : 'rgba(0, 0, 0, 0.08)',
    },
    filterResetText: {
      ...Typographie.etiquettePetite,
      color: theme.texte.variante,
    },
    demoBtn: {
      borderRadius: Rayon.plein,
      overflow: 'hidden',
      marginTop: 4,
    },
    demoBtnGradient: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 10,
      paddingHorizontal: Espacement.lg,
      gap: 8,
    },
    demoBtnText: {
      ...Typographie.etiquetteMoyenne,
      color: '#FFFFFF',
      fontWeight: '700',
    },

    /* ─── NOUVEAUX STYLES : GRILLE WAVE DES 4 PILIERS & RESPONSIVE ─── */
    responsiveContainer: {
      width: '100%',
      maxWidth: 720,
      alignSelf: 'center',
      gap: Espacement.lg,
    },
    waveGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: Espacement.sm,
    },
    waveCard: {
      flexBasis: '47%',
      flexGrow: 1,
      backgroundColor: theme.verre.carte.backgroundColor,
      borderRadius: Rayon.lg,
      padding: Espacement.md,
      borderWidth: 1,
      borderColor: theme.verre.carte.borderColor,
      ...Platform.select({
        ios: {
          shadowColor: theme.ombre.couleur,
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: theme.ombre.opacitePetite,
          shadowRadius: 6,
        },
      }),
      minHeight: 48,
      justifyContent: 'center',
    },
    waveCardHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    waveIconCircle: {
      width: 36,
      height: 36,
      borderRadius: Rayon.plein,
      alignItems: 'center',
      justifyContent: 'center',
    },
    waveCardNumber: {
      ...Typographie.enteteMoyen,
      fontWeight: '800',
      color: theme.texte.principal,
      marginTop: Espacement.xs,
    },
    waveCardLabel: {
      ...Typographie.etiquetteMoyenne,
      fontWeight: '700',
      color: theme.texte.principal,
      marginTop: 2,
    },
    waveCardSub: {
      ...Typographie.etiquettePetite,
      color: theme.texte.variante,
      marginTop: 1,
    },
    quickAddBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: isDark ? avecOpacite(theme.principal.defaut, 0.08) : theme.principal.conteneur,
      borderRadius: Rayon.lg,
      paddingHorizontal: Espacement.md,
      paddingVertical: Espacement.sm + 2,
      borderWidth: 1,
      borderColor: theme.principal.defaut + '40',
      minHeight: 48,
    },
    quickAddLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Espacement.sm,
    },
    quickAddText: {
      ...Typographie.etiquetteMoyenne,
      color: isDark ? theme.principal.defaut : theme.principal.texteSurConteneur,
      fontWeight: '700',
    },
    timelineCard: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Espacement.md,
      paddingVertical: Espacement.xs,
    },
    timelineTimeCol: {
      alignItems: 'center',
      justifyContent: 'center',
      minWidth: 48,
    },
    timelineTimeText: {
      ...Typographie.etiquetteGrande,
      fontWeight: '700',
    },
    timelineKind: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 3,
      marginTop: 1,
    },
    timelineTypeTag: {
      ...Typographie.etiquettePetite,
      color: theme.texte.variante,
      fontSize: 12,
      textTransform: 'uppercase',
    },
    timelineDivider: {
      width: 1,
      height: 34,
      backgroundColor: theme.contour.variante,
    },
    timelineBody: {
      flex: 1,
      justifyContent: 'center',
    },
    timelineTitle: {
      ...Typographie.titreMoyen,
      color: theme.texte.principal,
      fontWeight: '600',
    },
    timelineDesc: {
      ...Typographie.corpsPetit,
      color: theme.texte.variante,
      marginTop: 2,
    },
    timelineActionBtn: {
      padding: Espacement.xs,
      minHeight: 48,
      justifyContent: 'center',
    },
  });
}

/** Export pour rétro-compatibilité */
export const styles = makeTodayStyles(paletteSombre);
