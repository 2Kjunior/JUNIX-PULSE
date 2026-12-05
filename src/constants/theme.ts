/**
 * Les mesures du design de Junix Pulse : espacements, rayons, typographie, polices, la lueur des
 * cartes, la hauteur de la barre d'onglets.
 * Les premières constantes (Surface, Texte, Contour, Principale, Tertiaire, Erreur, Succes,
 * Priorite, Degrade, Ombre, Duree, Couleurs) datent de la version 1 et ne sont plus utilisées :
 * les couleurs viennent des palettes (palettes.ts). Leurs clés `default` et `primary` restent en
 * anglais (le même mot sert à Platform.select et aux tons de lueur).
 */
import { Platform } from 'react-native';

// ─── Surfaces ───────────────────────────────────────────────────────────────
export const Surface = {
  base: '#141317',
  bas: '#1C1B1F',
  conteneur: '#211F23',
  haut: '#2B292D',
  tresHaut: '#363438',
} as const;

// ─── Couleurs sur surfaces ───────────────────────────────────────────────────
export const Texte = {
  primary: '#E6E1E7',
  variante: '#CAC4D0',
  desactive: '#6B6572',
} as const;

// ─── Contours ────────────────────────────────────────────────────────────────
export const Contour = {
  default: '#948F9A',
  variante: '#49454F',
} as const;

// ─── Accent primaire (violet) ────────────────────────────────────────────────
export const Principale = {
  default: '#D0BCFF',
  conteneur: '#4A3780',
  texteSur: '#381E72',
  texteSurConteneur: '#E9DDFF',
} as const;

// ─── Accent tertiaire (cyan) ─────────────────────────────────────────────────
export const Tertiaire = {
  default: '#7BD0FF',
  conteneur: '#004C6D',
  texteSur: '#003549',
  texteSurConteneur: '#C3E7FF',
} as const;

// ─── Erreur ──────────────────────────────────────────────────────────────────
export const Erreur = {
  default: '#FFB4AB',
  conteneur: '#93000A',
  texteSur: '#690005',
  texteSurConteneur: '#FFDAD6',
} as const;

// ─── Succès ──────────────────────────────────────────────────────────────────
export const Succes = {
  default: '#6DD58C',
  conteneur: '#0A3818',
  texteSurConteneur: '#C8FAD6',
} as const;

// ─── Priorités des rappels ───────────────────────────────────────────────────
// Les couleurs de priorité ne sont jamais l'unique indicateur (règle BR-025)
export const Priorite = {
  URGENT: '#FFB4AB',   // rouge
  HIGH: '#FFB86C',     // orange
  NORMAL: '#7BD0FF',   // cyan
  LOW: '#E6E1E7',      // blanc/neutre
} as const;

// ─── Espacement ──────────────────────────────────────────────────────────────
export const Espacement = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

// ─── Rayons de bord ──────────────────────────────────────────────────────────
export const Rayon = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  plein: 999,
} as const;

// ─── Typographie ─────────────────────────────────────────────────────────────
export const Typographie = {
  affichageGrand: { fontSize: 32, fontWeight: '700' as const, lineHeight: 40 },
  affichageMoyen: { fontSize: 24, fontWeight: '700' as const, lineHeight: 32 },
  enteteGrand: { fontSize: 20, fontWeight: '600' as const, lineHeight: 28 },
  enteteMoyen: { fontSize: 18, fontWeight: '600' as const, lineHeight: 24 },
  titreGrand: { fontSize: 16, fontWeight: '600' as const, lineHeight: 24 },
  titreMoyen: { fontSize: 14, fontWeight: '600' as const, lineHeight: 20 },
  corpsGrand: { fontSize: 16, fontWeight: '400' as const, lineHeight: 24 },
  corpsMoyen: { fontSize: 14, fontWeight: '400' as const, lineHeight: 20 },
  corpsPetit: { fontSize: 12, fontWeight: '400' as const, lineHeight: 16 },
  etiquetteGrande: { fontSize: 14, fontWeight: '500' as const, lineHeight: 20 },
  etiquetteMoyenne: { fontSize: 12, fontWeight: '500' as const, lineHeight: 16 },
  etiquettePetite: { fontSize: 10, fontWeight: '500' as const, lineHeight: 14 },
} as const;

// ─── Fonte ───────────────────────────────────────────────────────────────────
export const Police = Platform.select({
  ios: {
    regular: 'Inter-Regular',
    medium: 'Inter-Medium',
    semiBold: 'Inter-SemiBold',
    bold: 'Inter-Bold',
  },
  android: {
    regular: 'Inter-Regular',
    medium: 'Inter-Medium',
    semiBold: 'Inter-SemiBold',
    bold: 'Inter-Bold',
  },
  default: {
    regular: 'Inter-Regular',
    medium: 'Inter-Medium',
    semiBold: 'Inter-SemiBold',
    bold: 'Inter-Bold',
  },
});

// ─── Typographie titres (Outfit — réservé aux titres et onboarding) ──────────
export const PoliceTitres = Platform.select({
  ios: { bold: 'Outfit-Bold', semiBold: 'Outfit-SemiBold' },
  android: { bold: 'Outfit-Bold', semiBold: 'Outfit-SemiBold' },
  default: { bold: 'Outfit-Bold', semiBold: 'Outfit-SemiBold' },
});

// ─── Dégradé principal (CTA + logo) ──────────────────────────────────────────
// Utilisé sur UN SEUL élément par écran — jamais sur les cartes de liste.
// Cette règle ne concerne que CE dégradé de marque (violet → cyan, boutons/logo).
// La lueur de GlowCard (voir Glow ci-dessous) est un voile d'une seule teinte
// à moins de 30% d'opacité et n'enfreint pas cette règle : ce n'est pas un
// dégradé de marque multicolore, mais un éclairage de coin ponctuel.
export const Degrade = {
  primary: ['#8B5CF6', '#6D28D9'] as const,
  debutPrincipal: { x: 0, y: 0 } as const,
  finPrincipal: { x: 1, y: 0 } as const,
} as const;

// ─── GlowCard — accent par "tone" sémantique ─────────────────────────────────
// La couleur suit toujours le SENS (priorité, statut), jamais la décoration.
// "neutral" n'a aucune lueur : c'est l'état par défaut des cartes ordinaires.
export type TonLueur = 'neutral' | 'info' | 'primary' | 'attention' | 'urgent' | 'success';

export const Lueur: Record<TonLueur, string> = {
  neutral: 'transparent',
  info: '#38BDF8',
  primary: '#A855F7',
  attention: '#FBBF24',
  urgent: Erreur.default, // #FFB4AB — meilleur contraste que #F87171 sur fond sombre
  success: Succes.default, // #6DD58C (émeraude du thème)
} as const;

// Rayons, opacités de bordure/lueur et halo — valeurs utilisées par GlowCard.tsx.
export const MesuresCarteLumineuse = {
  fond: '#14141E',
  rayonListe: Rayon.lg, // 16 — cartes de liste
  rayonGrande: Rayon.xl, // 24 — grandes cartes (hero). Le spec visuel demande 20/28 ;
  // on aligne sur les rayons existants du thème (16/24) pour rester cohérent avec
  // le reste de l'UI plutôt que d'introduire deux valeurs ad hoc non réutilisées ailleurs.
  opaciteBordureNeutre: 0.07, // bordure blanc 7% quand tone="neutral"
  opaciteBordureForte: 0.55, // dégradé de bordure côté lueur
  opaciteBordureMoyenne: 0.08,
  opaciteBordureDouce: 0.05,
  opaciteLueurCoin: {
    soft: 0.14,
    default: 0.22,
  },
  opaciteLueurCoinMilieu: {
    soft: 0.035,
    default: 0.06,
  },
  opaciteRefletHaut: 0.08,
  opaciteSeparateurBas: 0.06,
  opaciteHalo: 0.35, // halo extérieur statique, tone="attention"/"urgent" uniquement
  // Verre liquide : translucidité calculée pour garder un contraste texte ≥ 4,5:1 au-dessus des halos
  verre: {
    dark: {
      remplissage: ['rgba(38, 36, 58, 0.50)', 'rgba(20, 20, 34, 0.62)'],
      lustre: ['rgba(255, 255, 255, 0.16)', 'rgba(255, 255, 255, 0)'],
      eclat: 'rgba(255, 255, 255, 0.45)',
      bordEclaire: 'rgba(255, 255, 255, 0.28)',
      bordOmbre: 'rgba(255, 255, 255, 0.08)',
    },
    light: {
      remplissage: ['rgba(255, 255, 255, 0.62)', 'rgba(255, 255, 255, 0.40)'],
      lustre: ['rgba(255, 255, 255, 0.55)', 'rgba(255, 255, 255, 0)'],
      eclat: 'rgba(255, 255, 255, 0.95)',
      bordEclaire: 'rgba(255, 255, 255, 0.90)',
      bordOmbre: 'rgba(76, 52, 120, 0.12)',
    },
    intensiteFlou: 40,
  },
} as const;

// ─── Ombres (légères, performantes) ─────────────────────────────────────────
export const Ombre = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 2,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 4,
  },
} as const;

// ─── Durées d'animation ──────────────────────────────────────────────────────
export const Duree = {
  rapide: 150,
  normal: 250,
  lente: 400,
} as const;

// ─── Couleurs de la version 1 (plus utilisées) ───────────────────────────────
export const Couleurs = {
  dark: {
    texte: Texte.primary,
    texteSecondaire: Texte.variante,
    fond: Surface.base,
    fondElement: Surface.conteneur,
    fondSelectionne: Surface.haut,
    primary: Principale.default,
    tertiaire: Tertiaire.default,
    erreur: Erreur.default,
    contour: Contour.default,
  },
  light: {
    // Junix Pulse est dark-first. Le mode clair est un fallback minimal.
    texte: '#1C1B1F',
    texteSecondaire: '#49454F',
    fond: '#FFFBFE',
    fondElement: '#F4EFF4',
    fondSelectionne: '#E7E0EC',
    primary: '#6750A4',
    tertiaire: '#006688',
    erreur: '#B3261E',
    contour: '#79747E',
  },
} as const;

export type CouleurTheme = keyof typeof Couleurs.light & keyof typeof Couleurs.dark;

// Hauteur totale approximative de la barre d'onglets flottante (contenu + marges + zone sûre).
// Sert à la marge du bas des listes et à la place des boutons flottants.
export const HAUTEUR_BARRE_ONGLETS = Platform.select({ ios: 90, android: 110 }) ?? 100;

export const LargeurContenuMax = 800;
