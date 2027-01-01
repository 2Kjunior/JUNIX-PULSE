/**
 * Styles de l'écran Pulse — Moteur de suggestion local de Junix Pulse.
 * Fabrique dynamique supportant les palettes sombre et claire avec contrastes adaptés.
 *
 * Structure visuelle :
 *  1) Hero orbe   — PulseLogo grand format + sous-titre état système
 *  2) Bande stats — 3 métriques compactes (habitudes, objectifs, en attente)
 *  3) Suggestions — GlowCard sémantiques (tone par type de suggestion)
 *  4) Modules     — raccourcis Habitudes / Objectifs en bas
 *
 * Règle A.1 : zéro emoji.
 * Règle A.2 : un seul dégradé de marque (CTA "Voir tout" en bas).
 * Règle A.3 : orbe en mode "idle" = seul élément ambiant sur cet écran.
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

export function makePulseStyles(theme: PaletteTheme) {
  const isLight = theme.mode === 'light';

  return StyleSheet.create({
    // --- Conteneur principal --------------------------------------------------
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
      backgroundColor: isLight ? theme.surface.haut : 'rgba(26, 30, 44, 0.75)',
      borderWidth: 1,
      borderColor: theme.contour.variante,
      alignItems: 'center',
      justifyContent: 'center',
    },
    scroll: {
      flex: 1,
    },
    content: {
      paddingHorizontal: Espacement.lg,
      flexGrow: 1,
    },

    // --- Hero : orbe central --------------------------------------------------
    heroSection: {
      alignItems: 'center',
      paddingTop: Espacement.md,
      paddingBottom: Espacement.sm,
    },
    orbContainer: {
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: Espacement.sm,
    },
    // Anneau vitré derrière l'orbe — glassmorphism à deux couches
    orbRing: {
      position: 'absolute',
      width: 120,
      height: 120,
      borderRadius: Rayon.plein,
      backgroundColor: isLight ? avecOpacite(theme.principal.defaut, 0.08) : avecOpacite(theme.principal.defaut, 0.08),
      borderWidth: 1,
      borderColor: isLight ? avecOpacite(theme.principal.defaut, 0.16) : avecOpacite(theme.principal.defaut, 0.12),
    },
    orbRingOuter: {
      position: 'absolute',
      width: 150,
      height: 150,
      borderRadius: Rayon.plein,
      backgroundColor: isLight ? avecOpacite(theme.principal.defaut, 0.04) : avecOpacite(theme.principal.defaut, 0.04),
      borderWidth: 1,
      borderColor: isLight ? avecOpacite(theme.principal.defaut, 0.08) : avecOpacite(theme.principal.defaut, 0.06),
    },
    heroTitle: {
      ...Typographie.enteteMoyen,
      fontFamily: PoliceTitres?.bold ?? Police?.bold,
      color: theme.texte.principal,
      letterSpacing: 0.3,
      marginBottom: 2,
    },
    heroSubtitle: {
      ...Typographie.corpsPetit,
      color: theme.texte.variante,
      textAlign: 'center',
      maxWidth: 260,
      lineHeight: 18,
    },
    // Puce d'état système : "Analyse active" / "À jour"
    statusPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Espacement.xs,
      marginTop: Espacement.md,
      paddingHorizontal: Espacement.md,
      paddingVertical: Espacement.xs,
      borderRadius: Rayon.plein,
      backgroundColor: isLight ? theme.principal.conteneur : avecOpacite(theme.principal.defaut, 0.12),
      borderWidth: 1,
      borderColor: isLight ? theme.principal.defaut + '40' : avecOpacite(theme.principal.defaut, 0.20),
    },
    statusDot: {
      width: 6,
      height: 6,
      borderRadius: Rayon.plein,
      backgroundColor: theme.principal.defaut,
    },
    statusText: {
      ...Typographie.etiquettePetite,
      color: isLight ? theme.principal.texteSurConteneur : theme.principal.defaut,
      fontWeight: '600',
      fontFamily: Police?.semiBold,
      textTransform: 'uppercase',
      letterSpacing: 0.8,
    },

    // --- Bande métriques (3 colonnes) ----------------------------------------
    statsRow: {
      flexDirection: 'row',
      gap: Espacement.sm,
      marginBottom: Espacement.xl,
    },
    statCell: {
      flex: 1,
      alignItems: 'center',
      backgroundColor: theme.verre.carte.backgroundColor,
      borderRadius: Rayon.lg,
      paddingVertical: Espacement.md,
      paddingHorizontal: Espacement.xs,
      borderWidth: 1,
      borderColor: theme.verre.carte.borderColor,
    },
    statValue: {
      ...Typographie.affichageMoyen,
      color: theme.texte.principal,
      fontFamily: PoliceTitres?.bold ?? Police?.bold,
      lineHeight: 30,
    },
    statLabel: {
      ...Typographie.etiquettePetite,
      color: theme.texte.variante,
      marginTop: 4,
      textAlign: 'center',
      fontFamily: Police?.medium,
    },

    // --- En-tête de section suggestions --------------------------------------
    sectionRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: Espacement.md,
    },
    sectionTitleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Espacement.xs,
    },
    sectionTitle: {
      ...Typographie.titreGrand,
      color: theme.texte.principal,
      fontFamily: Police?.semiBold,
    },
    suggCount: {
      ...Typographie.etiquettePetite,
      color: isLight ? theme.principal.texteSurConteneur : theme.principal.defaut,
      backgroundColor: isLight ? theme.principal.conteneur : avecOpacite(theme.principal.defaut, 0.14),
      borderRadius: Rayon.plein,
      paddingHorizontal: Espacement.sm,
      paddingVertical: 2,
      fontWeight: '700',
      fontFamily: Police?.bold,
      overflow: 'hidden',
    },

    // --- Contenu interne d'une carte de suggestion ---------------------------
    suggInner: {
      gap: Espacement.sm,
    },
    suggTopRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    // Chip pill catégorie — couleur injectée via style inline
    typePill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: Espacement.sm,
      paddingVertical: 2,
      borderRadius: Rayon.plein,
    },
    typePillText: {
      fontSize: 12,
      fontWeight: '700',
      fontFamily: Police?.bold,
      textTransform: 'uppercase',
      letterSpacing: 0.8,
    },
    suggTitle: {
      ...Typographie.titreMoyen,
      color: theme.texte.principal,
      fontFamily: Police?.semiBold,
      lineHeight: 20,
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
    refuseBtn: {
      paddingHorizontal: Espacement.md + 2,
      paddingVertical: Espacement.xs + 2,
      borderRadius: Rayon.plein,
      borderWidth: 1,
      borderColor: isLight ? theme.contour.variante : theme.contour.defaut,
      backgroundColor: isLight ? theme.surface.haut : theme.verre.carte.backgroundColor,
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: 48,
    },
    refuseText: {
      ...Typographie.etiquetteMoyenne,
      color: theme.texte.variante,
      fontFamily: Police?.medium,
      fontSize: 13,
    },
    acceptBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: Espacement.lg,
      paddingVertical: Espacement.xs + 2,
      borderRadius: Rayon.plein,
      backgroundColor: isLight ? theme.principal.conteneur : 'rgba(168, 129, 243, 0.22)',
      borderWidth: 1,
      borderColor: isLight ? theme.principal.defaut + '55' : 'rgba(168, 129, 243, 0.60)',
      minHeight: 48,
    },
    acceptText: {
      ...Typographie.etiquetteMoyenne,
      color: isLight ? theme.principal.texteSurConteneur : '#FFFFFF',
      fontWeight: '700',
      fontFamily: Police?.bold,
      fontSize: 13,
    },

    // --- État vide (aucune suggestion) ----------------------------------------
    emptyCard: {
      alignItems: 'center',
      paddingVertical: Espacement.xxl,
      paddingHorizontal: Espacement.xl,
      backgroundColor: isLight ? theme.surface.conteneur : theme.surface.conteneur,
      borderRadius: Rayon.lg,
      borderWidth: 1,
      borderColor: isLight ? theme.contour.variante : theme.contour.defaut,
      marginBottom: Espacement.xl,
    },
    emptyIconCircle: {
      width: 52,
      height: 52,
      borderRadius: Rayon.plein,
      backgroundColor: isLight ? theme.principal.conteneur : avecOpacite(theme.principal.defaut, 0.10),
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: Espacement.md,
    },
    emptyTitle: {
      ...Typographie.titreMoyen,
      color: theme.principal.defaut,
      marginBottom: Espacement.xs,
      fontFamily: Police?.semiBold,
    },
    emptyDesc: {
      ...Typographie.corpsPetit,
      color: theme.texte.variante,
      textAlign: 'center',
      lineHeight: 18,
    },

    // --- Modules raccourcis (Habitudes, Objectifs) ----------------------------
    modulesSection: {
      marginTop: Espacement.xl,
      marginBottom: Espacement.lg,
      gap: Espacement.sm,
    },
    moduleCard: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Espacement.md,
      backgroundColor: theme.verre.carte.backgroundColor,
      borderRadius: Rayon.lg,
      paddingVertical: Espacement.md,
      paddingHorizontal: Espacement.lg,
      borderWidth: 1,
      borderColor: theme.verre.carte.borderColor,
      // Pas d'elevation Android : son ombre se verrait à travers le verre translucide
      ...Platform.select({
        ios: {
          shadowColor: theme.ombre.couleur,
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: theme.ombre.opacitePetite,
          shadowRadius: 6,
        },
      }),
      minHeight: 48,
    },
    moduleIcon: {
      width: 42,
      height: 42,
      borderRadius: Rayon.md,
      alignItems: 'center',
      justifyContent: 'center',
    },
    moduleBody: {
      flex: 1,
    },
    moduleLabel: {
      ...Typographie.titreMoyen,
      color: theme.texte.principal,
      fontFamily: Police?.semiBold,
    },
    moduleDesc: {
      ...Typographie.corpsPetit,
      color: theme.texte.variante,
      marginTop: 2,
    },

    // --- Liste des suggestions ------------------------------------------------
    suggestionsList: {
      gap: Espacement.md,
      marginBottom: Espacement.xl,
    },
  });
}

/** Rétrocompatibilité */
export const styles = makePulseStyles(paletteSombre);
