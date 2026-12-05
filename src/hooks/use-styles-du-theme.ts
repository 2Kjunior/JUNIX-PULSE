/**
 * Hook utilitaire pour créer des styles dépendants du thème.
 *
 * Une fabrique de styles :
 * au lieu d'évaluer `StyleSheet.create` au niveau du module (qui fige les couleurs),
 * on passe une fonction pure `(theme: ThemePalette) => StyleSheet` à `useStylesDuTheme`.
 *
 * La mémoïsation est basée sur l'instance de `theme`. Comme `darkPalette` et
 * `lightPalette` sont des singletons statiques, le cache ne recalcule les styles
 * qu'en cas de changement effectif de thème.
 *
 * @example
 * ```tsx
 * const fabriquerStyles = (t: ThemePalette) => StyleSheet.create({
 *   cadre: { backgroundColor: t.surface.base },
 *   titre: { color: t.onSurface.primary },
 * });
 *
 * export function MonComposant() {
 *   const styles = useStylesDuTheme(fabriquerStyles);
 *   return <View style={styles.cadre}><Text style={styles.titre}>Bonjour</Text></View>;
 * }
 * ```
 */

import { useMemo } from 'react';
import { PaletteTheme } from '@/constants/palettes';
import { useTheme } from './use-theme';

export function useStylesDuTheme<T>(fabriquerStyles: (theme: PaletteTheme) => T): T {
  const { theme } = useTheme();
  return useMemo(() => fabriquerStyles(theme), [theme, fabriquerStyles]);
}
