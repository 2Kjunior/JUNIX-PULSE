/**
 * ThemeEditorPanel: a theme of the user (sheet 052). A name, three colours chosen among the 14 of
 * Junix and the user's own, and a preview in the colours of the theme (a button, « À faire »,
 * « Moment », the tab bar). « Enregistrer et appliquer » keeps it in « Mes thèmes » and applies it.
 * It is the content of the colours window, like the colour picker.
 */

import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import {
  colorLabel,
  MAX_THEME_NAME,
  newCustomThemeId,
  swatchFor,
  SWATCH_IDS,
  type ColorId,
  type CustomTheme,
  type ThemeColors,
} from '@/constants/color-themes';
import type { ThemePalette } from '@/constants/palettes';
import { Radius, Spacing, Typography } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useStylesDuTheme } from '@/hooks/use-styles-du-theme';
import { useT, type MessageKey } from '@/i18n';
import { useEtatAppli } from '@/store/etat-appli';

type Slot = keyof ThemeColors;
const SLOTS: readonly { slot: Slot; labelKey: MessageKey }[] = [
  { slot: 'primary', labelKey: 'settingsScreen.mainColor' },
  { slot: 'todo', labelKey: 'settingsScreen.todoColor' },
  { slot: 'moment', labelKey: 'settingsScreen.momentColor' },
];

interface ThemeEditorPanelProps {
  /** The theme to change, or undefined for a new one (it starts from the colours in use). */
  initial?: CustomTheme;
  start: ThemeColors;
  onSave: (theme: CustomTheme) => void;
}

export function ThemeEditorPanel({ initial, start, onSave }: ThemeEditorPanelProps) {
  const t = useT();
  const { palette } = useTheme();
  const styles = useStylesDuTheme(makeStyles);
  const mine = useEtatAppli(state => state.bibliothequeCouleurs.colors);
  const [name, setName] = useState(initial?.name ?? '');
  const [colors, setColors] = useState<ThemeColors>(() =>
    initial ? { primary: initial.primary, todo: initial.todo, moment: initial.moment } : start
  );
  const [open, setOpen] = useState<Slot | null>(null);
  const [nameMissing, setNameMissing] = useState(false);

  const tone = (id: ColorId) => swatchFor(id)[palette.mode];
  const ids: ColorId[] = [...SWATCH_IDS, ...mine];

  const save = () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setNameMissing(true);
      return;
    }
    onSave({ id: initial?.id ?? newCustomThemeId(), name: trimmed.slice(0, MAX_THEME_NAME), ...colors });
  };

  return (
    <View testID="theme-editor-panel">
      <Text style={styles.label}>{t('themeEditor.name')}</Text>
      <TextInput
        value={name}
        onChangeText={text => {
          setName(text);
          if (text.trim()) setNameMissing(false);
        }}
        placeholder={t('themeEditor.namePlaceholder')}
        placeholderTextColor={palette.onSurface.disabled}
        maxLength={MAX_THEME_NAME}
        style={styles.input}
        accessibilityLabel={t('themeEditor.name')}
        testID="theme-editor-name"
      />
      {nameMissing ? <Text style={styles.error}>{t('themeEditor.nameMissing')}</Text> : null}

      <Text style={styles.label}>{t('themeEditor.colors')}</Text>
      {SLOTS.map(({ slot, labelKey }) => {
        const expanded = open === slot;
        return (
          <View key={slot} style={styles.slot}>
            <TouchableOpacity
              style={styles.slotRow}
              onPress={() => setOpen(expanded ? null : slot)}
              accessibilityRole="button"
              accessibilityState={{ expanded }}
              accessibilityLabel={`${t(labelKey)}, ${colorLabel(colors[slot], t)}`}
              testID={`theme-editor-slot-${slot}`}
            >
              <Text style={styles.slotLabel}>{t(labelKey)}</Text>
              <Text style={styles.slotValue}>{colorLabel(colors[slot], t)}</Text>
              <View style={[styles.slotDot, { backgroundColor: tone(colors[slot]).default }]} />
              <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={18} color={palette.onSurface.variant} />
            </TouchableOpacity>
            {expanded ? (
              <View style={styles.swatches} accessibilityRole="radiogroup" accessibilityLabel={t(labelKey)}>
                {ids.map(id => {
                  const selected = colors[slot] === id;
                  return (
                    <TouchableOpacity
                      key={id}
                      style={styles.swatchTouch}
                      onPress={() => setColors(current => ({ ...current, [slot]: id }))}
                      accessibilityRole="radio"
                      accessibilityState={{ selected }}
                      accessibilityLabel={colorLabel(id, t)}
                      testID={`theme-editor-${slot}-${id}`}
                    >
                      <View style={[styles.swatch, { backgroundColor: tone(id).default }, selected && styles.swatchActive]}>
                        {selected ? <Ionicons name="checkmark" size={16} color={tone(id).on} /> : null}
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            ) : null}
          </View>
        );
      })}

      <Text style={styles.label}>{t('settingsScreen.colorPreview')}</Text>
      <View style={styles.preview}>
        <View style={styles.previewRow}>
          <View style={[styles.chip, { backgroundColor: tone(colors.primary).gradient[0] }]}>
            <Text style={[styles.chipText, { color: palette.mode === 'light' ? tone(colors.primary).on : '#FFFFFF' }]}>
              {t('settingsScreen.sampleButton')}
            </Text>
          </View>
          <View style={[styles.tag, { borderColor: tone(colors.todo).default }]}>
            <Text style={[styles.tagText, { color: tone(colors.todo).default }]}>{t('settingsScreen.todoColor')}</Text>
          </View>
          <View style={[styles.tag, { borderColor: tone(colors.moment).default }]}>
            <Text style={[styles.tagText, { color: tone(colors.moment).default }]}>{t('settingsScreen.momentColor')}</Text>
          </View>
        </View>
        <View style={styles.tabs}>
          <Ionicons name="home" size={20} color={tone(colors.primary).default} />
          <Ionicons name="checkbox-outline" size={20} color={palette.onSurface.variant} />
          <Ionicons name="calendar-outline" size={20} color={palette.onSurface.variant} />
          <Ionicons name="people-outline" size={20} color={palette.onSurface.variant} />
        </View>
      </View>

      <Button label={t('themeEditor.save')} onPress={save} variant="primary" size="md" testID="theme-editor-save" />
    </View>
  );
}

function makeStyles(theme: ThemePalette) {
  const line = theme.mode === 'light' ? theme.outline.variant : 'rgba(255, 255, 255, 0.10)';
  return StyleSheet.create({
    label: {
      ...Typography.labelMedium,
      color: theme.onSurface.variant,
      marginTop: Spacing.md,
      marginBottom: Spacing.xs,
    },
    input: {
      minHeight: 44,
      borderRadius: Radius.md,
      borderWidth: 1,
      borderColor: theme.outline.variant,
      paddingHorizontal: Spacing.md,
      color: theme.onSurface.primary,
      fontSize: 16,
    },
    error: {
      ...Typography.bodySmall,
      color: theme.error.default,
      marginTop: 4,
    },
    slot: {
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: line,
    },
    slotRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.sm,
      minHeight: 48,
    },
    slotLabel: {
      ...Typography.bodyMedium,
      color: theme.onSurface.primary,
      flex: 1,
    },
    slotValue: {
      ...Typography.bodySmall,
      color: theme.onSurface.variant,
    },
    slotDot: {
      width: 18,
      height: 18,
      borderRadius: 9,
    },
    swatches: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      paddingBottom: Spacing.sm,
    },
    swatchTouch: {
      width: 44,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
    },
    swatch: {
      width: 30,
      height: 30,
      borderRadius: 15,
      alignItems: 'center',
      justifyContent: 'center',
    },
    swatchActive: {
      borderWidth: 2,
      borderColor: theme.onSurface.primary,
    },
    preview: {
      borderRadius: Radius.md,
      borderWidth: 1,
      borderColor: line,
      padding: Spacing.sm,
      gap: Spacing.sm,
      marginBottom: Spacing.md,
    },
    previewRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.sm,
      flexWrap: 'wrap',
    },
    chip: {
      borderRadius: Radius.sm,
      paddingHorizontal: Spacing.md,
      paddingVertical: 6,
    },
    chipText: {
      ...Typography.labelMedium,
      fontWeight: '600',
    },
    tag: {
      borderRadius: Radius.sm,
      borderWidth: 1,
      paddingHorizontal: Spacing.sm,
      paddingVertical: 4,
    },
    tagText: {
      ...Typography.labelMedium,
    },
    tabs: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      paddingTop: Spacing.sm,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: line,
    },
  });
}
