/**
 * A tag as it is seen everywhere: a dot of its colour and its name. On the cards, TagSummary
 * shows the first one and "+2" for the others, so that a card stays readable.
 */

import { StyleSheet, Text, View } from 'react-native';

import { Rayon, Espacement, Typographie } from '@/constants/theme';
import type { PaletteTheme } from '@/constants/palettes';
import { valeurCouleurEtiquette } from '@/constants/couleurs-etiquettes';
import type { Etiquette } from '@/domain/entities';
import { etiquettesCarte } from '@/domain/rules/regles-etiquettes';
import { useTheme } from '@/hooks/use-theme';
import { useStylesDuTheme } from '@/hooks/use-styles-du-theme';
import { useT } from '@/i18n';

export function TagDot({ color, size = 8 }: { color: Etiquette['color']; size?: number }) {
  const { palette } = useTheme();
  return (
    <View
      style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: valeurCouleurEtiquette(palette, color) }}
      importantForAccessibility="no"
    />
  );
}

/** The name with its dot, on a quiet pill: the colour says the group, the text stays neutral. */
export function TagChip({ tag }: { tag: Pick<Etiquette, 'name' | 'color'> }) {
  const styles = useStylesDuTheme(makeTagChipStyles);
  return (
    <View style={styles.pill}>
      <TagDot color={tag.color} />
      <Text style={styles.text} numberOfLines={1}>
        {tag.name}
      </Text>
    </View>
  );
}

/** The tags of a card: the first one, then "+2". Read out whole by the screen reader. */
export function TagSummary({ tags }: { tags: readonly Etiquette[] }) {
  const t = useT();
  const styles = useStylesDuTheme(makeTagChipStyles);
  if (tags.length === 0) return null;
  const { affichees, enPlus } = etiquettesCarte(tags);
  return (
    <View
      style={styles.summary}
      accessible
      accessibilityLabel={t('tags.cardA11y', { names: tags.map(tag => tag.name).join(', ') })}
      testID="tag-summary"
    >
      {affichees.map(tag => (
        <TagChip key={tag.id} tag={tag} />
      ))}
      {enPlus > 0 && <Text style={styles.more}>{t('tags.more', { count: enPlus })}</Text>}
    </View>
  );
}

const makeTagChipStyles = (theme: PaletteTheme) =>
  StyleSheet.create({
    pill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      maxWidth: 160,
      paddingHorizontal: Espacement.sm,
      paddingVertical: 3,
      borderRadius: Rayon.plein,
      backgroundColor: theme.verre.controle.backgroundColor,
      borderWidth: 1,
      borderColor: theme.verre.controle.borderColor,
    },
    text: {
      ...Typographie.etiquettePetite,
      color: theme.texte.variante,
      flexShrink: 1,
    },
    summary: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    more: {
      ...Typographie.etiquettePetite,
      color: theme.texte.variante,
    },
  });
