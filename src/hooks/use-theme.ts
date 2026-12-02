/**
 * Hook d'accès au thème actif pour Junix Pulse.
 * Relie le mode choisi par l'utilisateur (l'état de l'appli), celui du téléphone
 * (useColorScheme), et la palette qui va avec (ThemePalette).
 */

import { useMemo } from 'react';
import { isDefaultColorChoice, resolveThemeColors } from '@/constants/color-themes';
import { colorize, darkPalette, lightPalette, neutralOf, ThemePalette } from '@/constants/palettes';
import { AppearanceMode } from '@/domain/entities';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useEtatAppli } from '@/store/etat-appli';
import { schemaEffectif } from '@/utils/couleur';


/** Neutre aux couleurs de Junix (fiche 041). */
const PALETTE_NEUTRE = neutralOf(lightPalette);

export interface ResultatTheme {
  /** Palette sémantique active complète */
  theme: ThemePalette;
  /** Alias vers theme */
  palette: ThemePalette;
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
  surface: ThemePalette['surface'];
  onSurface: ThemePalette['onSurface'];
  outline: ThemePalette['outline'];
  primary: ThemePalette['primary'];
  tertiary: ThemePalette['tertiary'];
  error: ThemePalette['error'];
  success: ThemePalette['success'];
  priority: ThemePalette['priority'];
  gradient: ThemePalette['gradient'];
  glowCard: ThemePalette['glowCard'];
  glass: ThemePalette['glass'];
  shadow: ThemePalette['shadow'];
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
    if (isDefaultColorChoice(colorChoice)) {
      return themeMode === 'neutral' ? PALETTE_NEUTRE : mode === 'light' ? lightPalette : darkPalette;
    }
    const couleurs = resolveThemeColors(colorChoice);
    if (themeMode === 'neutral') return neutralOf(colorize(lightPalette, couleurs));
    return colorize(mode === 'light' ? lightPalette : darkPalette, couleurs);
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
      onSurface: theme.onSurface,
      outline: theme.outline,
      primary: theme.primary,
      tertiary: theme.tertiary,
      error: theme.error,
      success: theme.success,
      priority: theme.priority,
      gradient: theme.gradient,
      glowCard: theme.glowCard,
      glass: theme.glass,
      shadow: theme.shadow,
    }),
    [theme, mode, themeMode, setThemeMode]
  );
}

