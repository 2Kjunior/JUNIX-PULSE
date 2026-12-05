/**
 * Hook d'accès au thème actif pour Junix Pulse.
 * Relie le mode choisi par l'utilisateur (l'état de l'appli), celui du téléphone
 * (useColorScheme), et la palette qui va avec (ThemePalette).
 */

import { useMemo } from 'react';
import { estChoixParDefaut, couleursDuChoix } from '@/constants/themes-couleurs';
import { colorer, paletteSombre, paletteClaire, neutreDe, PaletteTheme } from '@/constants/palettes';
import { AppearanceMode } from '@/domain/entities';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useEtatAppli } from '@/store/etat-appli';
import { schemaEffectif } from '@/utils/couleur';


/** Neutre aux couleurs de Junix (fiche 041). */
const PALETTE_NEUTRE = neutreDe(paletteClaire);

export interface ResultatTheme {
  /** Palette sémantique active complète */
  theme: PaletteTheme;
  /** Alias vers theme */
  palette: PaletteTheme;
  /** Mode effectif ('light' | 'dark') */
  mode: 'light' | 'dark';
  /** Indique si le mode sombre est actif */
  estSombre: boolean;
  /** Neutre : uni, sans lueur, ni verre, ni fond d'ambiance (fiche 041) */
  estNeutre: boolean;
  /** Réglage choisi ('system' | 'light' | 'dark' | 'neutral') */
  themeMode: AppearanceMode;
  /** Méthode pour changer le mode */
  setThemeMode: (mode: AppearanceMode) => void;

  // ── Raccourcis directs vers les sections clés de la palette ──
  surface: PaletteTheme['surface'];
  onSurface: PaletteTheme['texte'];
  outline: PaletteTheme['contour'];
  primary: PaletteTheme['principal'];
  tertiary: PaletteTheme['tertiaire'];
  error: PaletteTheme['erreur'];
  success: PaletteTheme['succes'];
  priority: PaletteTheme['priorite'];
  gradient: PaletteTheme['degrade'];
  glowCard: PaletteTheme['carteLumineuse'];
  glass: PaletteTheme['verre'];
  shadow: PaletteTheme['ombre'];
}

export function useTheme(): ResultatTheme {
  const themeMode = useEtatAppli((s) => s.modeTheme);
  const setThemeMode = useEtatAppli((s) => s.changerModeTheme);
  const schemaTelephone = useColorScheme();

  const mode = useMemo(
    () => schemaEffectif(themeMode, schemaTelephone),
    [themeMode, schemaTelephone]
  );

  const colorChoice = useEtatAppli((s) => s.choixCouleurs);

  // La palette aux couleurs du thème (fiche 042) ; Neutre est la claire rendue unie (fiche 041)
  const theme = useMemo(() => {
    // Junix : les palettes telles quelles, les mêmes objets qu'avant
    if (estChoixParDefaut(colorChoice)) {
      return themeMode === 'neutral' ? PALETTE_NEUTRE : mode === 'light' ? paletteClaire : paletteSombre;
    }
    const couleurs = couleursDuChoix(colorChoice);
    if (themeMode === 'neutral') return neutreDe(colorer(paletteClaire, couleurs));
    return colorer(mode === 'light' ? paletteClaire : paletteSombre, couleurs);
  }, [colorChoice, themeMode, mode]);

  return useMemo(
    () => ({
      theme,
      palette: theme,
      mode,
      estSombre: mode === 'dark',
      estNeutre: themeMode === 'neutral',
      themeMode,
      setThemeMode,
      surface: theme.surface,
      onSurface: theme.texte,
      outline: theme.contour,
      primary: theme.principal,
      tertiary: theme.tertiaire,
      error: theme.erreur,
      success: theme.succes,
      priority: theme.priorite,
      gradient: theme.degrade,
      glowCard: theme.carteLumineuse,
      glass: theme.verre,
      shadow: theme.ombre,
    }),
    [theme, mode, themeMode, setThemeMode]
  );
}

