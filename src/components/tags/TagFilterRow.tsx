/**
 * A row of tags to filter a list, scrolling sideways. It only appears once a tag exists, so
 * that whoever does not use tags never sees it.
 */

import { ScrollView, StyleSheet, Text, TouchableOpacity } from 'react-native';

import { Rayon, Espacement, Typographie } from '@/constants/theme';
import type { PaletteTheme } from '@/constants/palettes';
import type { Etiquette } from '@/domain/entities';
import { useStylesDuTheme } from '@/hooks/use-styles-du-theme';
import { useT } from '@/i18n';

import { TagDot } from './TagChip';

interface TagFilterRowProps {
  tags: readonly Etiquette[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
}

export function TagFilterRow({ tags, selectedId, onSelect }: TagFilterRowProps) {
  const t = useT();
  const styles = useStylesDuTheme(makeTagFilterStyles);
  if (tags.length === 0) return null;

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.scroll}
      contentContainerStyle={styles.row}
      testID="tag-filter-row"
    >
      <TouchableOpacity
        style={[styles.pill, selectedId === null && styles.pillActive]}
        onPress={() => onSelect(null)}
        accessibilityRole="button"
        accessibilityState={{ selected: selectedId === null }}
        accessibilityLabel={t('tags.filterAll')}
        testID="tag-filter-all"
      >
        <Text style={[styles.text, selectedId === null && styles.textActive]}>{t('tags.filterAll')}</Text>
      </TouchableOpacity>
      {tags.map(tag => {
        const selected = tag.id === selectedId;
        return (
          <TouchableOpacity
            key={tag.id}
            style={[styles.pill, selected && styles.pillActive]}
            // Touching the chosen tag again shows everything
            onPress={() => onSelect(selected ? null : tag.id)}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            accessibilityLabel={t('tags.filterA11y', { name: tag.name })}
            testID={`tag-filter-${tag.id}`}
          >
            <TagDot color={tag.color} />
            <Text style={[styles.text, selected && styles.textActive]} numberOfLines={1}>
              {tag.name}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const makeTagFilterStyles = (theme: PaletteTheme) =>
  StyleSheet.create({
    scroll: {
      flexGrow: 0,
      flexShrink: 0,
      marginTop: Espacement.sm,
    },
    row: {
      gap: Espacement.sm,
      paddingHorizontal: Espacement.lg,
    },
    pill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      minHeight: 48,
      paddingHorizontal: Espacement.md,
      borderRadius: Rayon.plein,
      backgroundColor: theme.verre.controle.backgroundColor,
      borderWidth: 1,
      borderColor: theme.verre.controle.borderColor,
    },
    pillActive: {
      backgroundColor: theme.verre.controleActif,
      borderColor: theme.principal.defaut,
    },
    text: {
      ...Typographie.etiquetteMoyenne,
      color: theme.texte.variante,
    },
    textActive: {
      color: theme.texte.principal,
      fontWeight: '600',
    },
  });
