/**
 * Styles Paramètres — Fabrique thématique Junix Pulse.
 *
 * Utilise le pattern `makeStyles(theme)` pour générer des styles dynamiques
 * selon la palette active (sombre ou claire).
 *
 * CONTRAT PÉDAGOGIQUE :
 * - Aucun hex en dur : toutes les couleurs proviennent de `ThemePalette`.
 * - Les opacités rgba sont construites via `hexToRgba` pour rester lisibles.
 * - Les valeurs de layout (Spacing, Radius, Typography) restent statiques
 *   car elles ne changent pas entre les modes.
 */

import { StyleSheet, Platform } from 'react-native';
import { PaletteTheme } from '@/constants/palettes';
import { Espacement, Rayon, Typographie } from '@/constants/theme';
import { hexVersRgba } from '@/utils/couleur';

export const makeSettingsStyles = (t: PaletteTheme) => {
  // Couleurs dérivées selon le mode
  const isDark = t.mode === 'dark';

  // Fond des rangées (glass effect adapté)
  const rowBg = t.verre.carte.backgroundColor;

  // Bordure des rangées
  const rowBorder = t.verre.controle.borderColor;

  // Fond du bouton retour
  const backBtnBg = t.verre.controle.backgroundColor;

  // Fond des pilules d'heure (inactive)
  const hourPillBg = t.verre.controle.backgroundColor;

  // Bordure des pilules d'heure (inactive)
  const hourPillBorder = isDark
    ? 'rgba(255, 255, 255, 0.08)'
    : hexVersRgba(t.contour.variante, 0.40);

  // Fond du segmented control
  const segmentBg = t.verre.controle.backgroundColor;

  // Bordure du segmented control
  const segmentBorder = isDark
    ? hexVersRgba(t.principal.defaut, 0.12)
    : hexVersRgba(t.contour.variante, 0.40);

  // Fond modal
  const modalBg = t.verre.navigation.backgroundColor;

  // Bordure modal
  const modalBorder = isDark
    ? hexVersRgba(t.principal.defaut, 0.22)
    : hexVersRgba(t.contour.variante, 0.50);

  // Fond input
  const inputBg = t.verre.controle.backgroundColor;

  // Bordure input
  const inputBorder = isDark
    ? hexVersRgba(t.principal.defaut, 0.18)
    : hexVersRgba(t.contour.variante, 0.50);

  // Fond info box
  const infoBg = t.verre.carte.backgroundColor;

  // Bordure info box
  const infoBorder = isDark
    ? hexVersRgba(t.principal.defaut, 0.14)
    : hexVersRgba(t.contour.variante, 0.40);

  // Pilule active
  const hourPillActiveBg = isDark
    ? hexVersRgba(t.principal.defaut, 0.18)
    : hexVersRgba(t.principal.defaut, 0.12);

  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: t.surface.base,
    },
    content: {
      paddingHorizontal: Espacement.lg,
      paddingBottom: 90,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: Espacement.xl,
    },
    backBtn: {
      padding: Espacement.xs,
      width: 44,
      height: 44,
      borderRadius: Rayon.plein,
      backgroundColor: backBtnBg,
      alignItems: 'center',
      justifyContent: 'center',
    },
    title: {
      ...Typographie.titreGrand,
      color: t.texte.principal,
      fontWeight: '700',
      letterSpacing: -0.3,
    },
    section: {
      marginBottom: Espacement.xl,
    },
    sectionLabel: {
      ...Typographie.etiquetteMoyenne,
      color: t.principal.defaut,
      marginBottom: Espacement.sm,
      textTransform: 'uppercase',
      letterSpacing: 0.8,
      fontWeight: '600',
      fontSize: 12,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: rowBg,
      borderRadius: Rayon.lg,
      padding: Espacement.md,
      marginBottom: Espacement.sm,
      borderWidth: 1,
      borderColor: rowBorder,
      ...Platform.select({
        ios: {
          shadowColor: t.ombre.couleur,
          shadowOffset: { width: 0, height: 3 },
          shadowOpacity: t.ombre.opacitePetite,
          shadowRadius: 8,
        },
        default: {},
      }),
      minHeight: 48,
    },
    hapticHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Espacement.sm,
    },
    // ─── Summary page: the profile, then one row per page ───────────────
    profileCard: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Espacement.md,
      padding: Espacement.xs,
      minHeight: 48,
    },
    avatar: {
      width: 48,
      height: 48,
      borderRadius: Rayon.plein,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: t.principal.defaut,
    },
    avatarText: {
      ...Typographie.titreGrand,
      color: isDark ? '#FFFFFF' : t.principal.texteSur,
      fontWeight: '700',
    },
    profileName: {
      ...Typographie.titreMoyen,
      color: t.texte.principal,
      fontWeight: '700',
    },
    profileLanguage: {
      gap: Espacement.sm,
      marginTop: Espacement.md,
      paddingTop: Espacement.md,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: rowBorder,
    },
    hubGroup: {
      marginTop: Espacement.lg,
      marginBottom: Espacement.lg,
      backgroundColor: rowBg,
      borderRadius: Rayon.lg,
      borderWidth: 1,
      borderColor: rowBorder,
      overflow: 'hidden',
    },
    hubRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Espacement.md,
      minHeight: 64,
      paddingHorizontal: Espacement.md,
      paddingVertical: Espacement.sm,
    },
    hubRowDivider: {
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: rowBorder,
    },
    hubIcon: {
      width: 38,
      height: 38,
      borderRadius: Rayon.md,
      alignItems: 'center',
      justifyContent: 'center',
    },
    footnote: {
      ...Typographie.corpsPetit,
      color: t.texte.variante,
      marginTop: Espacement.xs,
      marginHorizontal: Espacement.xs,
    },
    inlineAction: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'flex-start',
      gap: Espacement.xs,
      minHeight: 48,
      paddingHorizontal: Espacement.md,
      marginTop: -Espacement.xs,
    },
    inlineActionText: {
      ...Typographie.etiquetteMoyenne,
      color: t.principal.defaut,
      fontWeight: '600',
    },
    dangerLabel: {
      color: t.erreur.defaut,
      marginTop: Espacement.lg,
    },
    manualLabel: {
      marginTop: Espacement.lg,
    },
    lockDelayLabel: {
      marginTop: Espacement.md,
    },
    hapticRow: {
      flexDirection: 'row',
      gap: Espacement.xs,
      marginTop: Espacement.sm,
    },
    hapticButton: {
      minHeight: 64,
    },
    rowTextFill: {
      flex: 1,
      paddingRight: Espacement.sm,
    },
    rowCol: {
      backgroundColor: rowBg,
      borderRadius: Rayon.lg,
      padding: Espacement.md,
      marginBottom: Espacement.sm,
      borderWidth: 1,
      borderColor: rowBorder,
    },
    rowLabel: {
      ...Typographie.titreMoyen,
      color: t.texte.principal,
      fontWeight: '600',
    },
    rowSub: {
      ...Typographie.corpsPetit,
      color: t.texte.variante,
      marginTop: 2,
    },
    rowValCol: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Espacement.xs,
    },
    rowValue: {
      ...Typographie.corpsMoyen,
      color: t.texte.variante,
    },
    hoursRow: {
      flexDirection: 'row',
      gap: Espacement.xs,
      marginTop: Espacement.sm,
    },
    hourPill: {
      flex: 1,
      paddingVertical: Espacement.sm,
      borderRadius: Rayon.md,
      backgroundColor: hourPillBg,
      borderWidth: 1,
      borderColor: hourPillBorder,
      alignItems: 'center',
      minHeight: 48,
      justifyContent: 'center',
    },
    hourPillActive: {
      backgroundColor: hourPillActiveBg,
      borderColor: t.principal.defaut,
    },
    hourPillText: {
      ...Typographie.etiquetteMoyenne,
      color: t.texte.variante,
    },
    hourPillTextActive: {
      color: t.principal.defaut,
      fontWeight: '700',
    },
    infoBox: {
      flexDirection: 'row',
      gap: Espacement.sm,
      backgroundColor: infoBg,
      borderRadius: Rayon.lg,
      padding: Espacement.md,
      alignItems: 'flex-start',
      marginTop: Espacement.sm,
      borderWidth: 1,
      borderColor: infoBorder,
    },
    infoText: {
      ...Typographie.corpsPetit,
      color: t.texte.variante,
      flex: 1,
      lineHeight: 18,
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.70)',
      alignItems: 'center',
      justifyContent: 'center',
      padding: Espacement.lg,
    },
    modalCard: {
      width: '100%',
      backgroundColor: modalBg,
      borderRadius: Rayon.xl,
      padding: Espacement.lg,
      borderWidth: 1,
      borderColor: modalBorder,
    },
    modalTitle: {
      ...Typographie.titreGrand,
      color: t.texte.principal,
      marginBottom: Espacement.md,
      fontWeight: '700',
    },
    input: {
      backgroundColor: inputBg,
      borderRadius: Rayon.md,
      borderWidth: 1,
      borderColor: inputBorder,
      paddingHorizontal: Espacement.md,
      paddingVertical: Espacement.md,
      ...Typographie.corpsGrand,
      color: t.texte.principal,
      marginBottom: Espacement.lg,
    },
    // Two buttons share the row, as in every window of the app (sheet 030)
    modalActions: {
      flexDirection: 'row',
      gap: Espacement.sm,
    },
    modalAction: {
      flex: 1,
    },
    // Four choices since Neutre (sheet 041): two per line, readable on a small phone
    segmentedControl: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 4,
      backgroundColor: segmentBg,
      borderRadius: Rayon.md,
      padding: 4,
      borderWidth: 1,
      borderColor: segmentBorder,
      marginBottom: Espacement.xs,
    },
    segmentBtn: {
      flexGrow: 1,
      flexBasis: '45%',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: Espacement.sm,
      minHeight: 48,
      borderRadius: Rayon.sm,
      backgroundColor: 'transparent',
    },
    segmentBtnActive: {
      backgroundColor: t.principal.defaut,
    },
    segmentText: {
      ...Typographie.etiquetteMoyenne,
      color: t.texte.variante,
      fontWeight: '500',
    },
    segmentTextActive: {
      color: isDark ? '#FFFFFF' : t.principal.texteSur,
      fontWeight: '700',
    },
    appearanceHelp: {
      ...Typographie.corpsPetit,
      color: t.texte.variante,
      marginTop: Espacement.xs,
      marginBottom: Espacement.md,
      lineHeight: 18,
    },
    appearanceGroup: {
      marginBottom: 0,
      padding: Espacement.md,
    },
    glassRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Espacement.md,
      paddingTop: Espacement.md,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: rowBorder,
    },
    /** A row of a group under chips: room above its line (sheet 031). */
    groupRowApart: {
      marginTop: Espacement.md,
    },
    version: {
      ...Typographie.etiquettePetite,
      color: t.texte.desactive,
      textAlign: 'center',
      marginTop: Espacement.lg,
    },
  });
};
