/**
 * La couleur d'une étiquette dans chaque mode. La base garde le nom de la couleur ("green"), jamais
 * une valeur : la même étiquette est un vert doux sur le thème sombre et un vert plus profond sur la
 * crème. Chaque valeur garde au moins 3:1 face aux surfaces de son mode (testé).
 */

import type { PaletteTheme } from '@/constants/palettes';
import type { CouleurEtiquette } from '@/domain/rules/regles-etiquettes';

export const VALEURS_COULEURS_ETIQUETTES: Readonly<Record<'dark' | 'light', Readonly<Record<CouleurEtiquette, string>>>> = {
  dark: {
    violet: '#D0BCFF',
    blue: '#A8C7FA',
    sky: '#7BD0FF',
    green: '#6DD58C',
    yellow: '#F2D16B',
    orange: '#FFB86C',
    pink: '#FFB1C8',
    grey: '#C9C5CA',
  },
  light: {
    violet: '#6B46C1',
    blue: '#2563EB',
    sky: '#0E7490',
    green: '#047857',
    yellow: '#A16207',
    orange: '#C2410C',
    pink: '#BE185D',
    grey: '#57534E',
  },
};

export function valeurCouleurEtiquette(palette: Pick<PaletteTheme, 'mode'>, couleur: CouleurEtiquette): string {
  return VALEURS_COULEURS_ETIQUETTES[palette.mode === 'light' ? 'light' : 'dark'][couleur];
}
