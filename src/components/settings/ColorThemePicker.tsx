/**
 * ColorThemePicker: the colours of the settings (study 001, 16.11; sheets 042, 050 to 052).
 *
 * On the page, little: 3 themes (the one in use first) and « + », which opens every theme in a
 * window from the bottom, with a preview; then one line « Personnaliser les couleurs », which opens
 * its own window: the three colours as tabs, the 14 colours in three groups, and « Mes couleurs »
 * (sheet 051), with « + » for a colour typed or picked. In the themes window, « Mes thèmes »
 * (sheet 052), with « Créer ». A long press on one of the user's colours or themes shows « Modifier »
 * and « Retirer » under it. The whole app changes at once, which is the preview.
 * There is one window, and only its content changes: two windows one after the other stall on
 * some phones (and on the web, the first one stayed over the second).
 */

import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import {
  colorLabel,
  COLOR_THEME_IDS,
  COLOR_THEMES,
  customThemeChoice,
  DEFAULT_COLOR_CHOICE,
  isDefaultColorChoice,
  resolveThemeColors,
  swatchFor,
  SWATCH_GROUPS,
  withCustomColor,
  withCustomTheme,
  withoutCustomColor,
  withoutCustomTheme,
  type ColorChoice,
  type ColorId,
  type ColorLibrary,
  type CustomTheme,
  type HexColor,
  type ThemeColors,
} from '@/constants/color-themes';
import type { ThemePalette } from '@/constants/palettes';
import { Radius, Spacing, Typography } from '@/constants/theme';
import { quickThemes, type QuickTheme } from '@/domain/rules/color-picker-rules';
import { useTheme } from '@/hooks/use-theme';
import { useStylesDuTheme } from '@/hooks/use-styles-du-theme';
import { useT, type MessageKey } from '@/i18n';
import { BottomSheet } from './BottomSheet';
import { ColorPickerPanel, colorPickerTitleKey } from './ColorPickerPanel';
import { ThemeEditorPanel } from './ThemeEditorPanel';

type Slot = keyof ThemeColors;

const SLOTS: readonly { slot: Slot; labelKey: MessageKey }[] = [
  { slot: 'primary', labelKey: 'settingsScreen.mainColor' },
  { slot: 'todo', labelKey: 'settingsScreen.todoColor' },
  { slot: 'moment', labelKey: 'settingsScreen.momentColor' },
];

type Sheet = 'themes' | 'customize' | 'picker' | 'editor' | null;

interface ColorThemePickerProps {
  choice: ColorChoice;
  library: ColorLibrary;
  onChange: (choice: ColorChoice) => void;
  onLibraryChange: (library: ColorLibrary, choice?: ColorChoice) => void;
}

/** One colour changed by hand; back to the theme's own colour, it is no longer an exception. */
export function withSlot(choice: ColorChoice, slot: Slot, color: ColorId): ColorChoice {
  const next: { -readonly [K in keyof ColorChoice]: ColorChoice[K] } = { ...choice, [slot]: color };
  const theme = COLOR_THEMES[choice.theme as keyof typeof COLOR_THEMES];
  if (theme && theme[slot] === color) delete next[slot];
  return next;
}

/** The choice once a colour of the user is changed: every slot that used it takes the new one. */
function replaceColor(choice: ColorChoice, from: HexColor, to: HexColor): ColorChoice {
  const next: { -readonly [K in keyof ColorChoice]: ColorChoice[K] } = { ...choice };
  for (const { slot } of SLOTS) if (next[slot] === from) next[slot] = to;
  return next;
}

export function ColorThemePicker({ choice, library, onChange, onLibraryChange }: ColorThemePickerProps) {
  const t = useT();
  const { palette } = useTheme();
  const styles = useStylesDuTheme(makeColorThemePickerStyles);
  const [sheet, setSheet] = useState<Sheet>(null);
  const [slot, setSlot] = useState<Slot>('primary');
  const [editingColor, setEditingColor] = useState<HexColor | undefined>();
  const [editingTheme, setEditingTheme] = useState<CustomTheme | undefined>();
  // A long press on one of the user's colours or themes: its « Modifier » and « Retirer »
  const [menuColor, setMenuColor] = useState<HexColor | null>(null);
  const [menuTheme, setMenuTheme] = useState<CustomTheme | null>(null);
  const colors = resolveThemeColors(choice);
  const tone = (id: ColorId) => swatchFor(id)[palette.mode];
  const { shown, more } = quickThemes(choice, library);

  const title: MessageKey =
    sheet === 'themes'
      ? 'settingsScreen.themesTitle'
      : sheet === 'picker'
        ? colorPickerTitleKey(!!editingColor)
        : sheet === 'editor'
          ? editingTheme
            ? 'themeEditor.editTitle'
            : 'themeEditor.title'
          : 'settingsScreen.customize';

  const open = (next: Sheet) => {
    setMenuColor(null);
    setMenuTheme(null);
    setSheet(next);
  };

  const themeTile = (item: QuickTheme, compact: boolean) => {
    const id = item.kind === 'junix' ? item.id : item.theme.id;
    const trio: ThemeColors = item.kind === 'junix' ? COLOR_THEMES[item.id] : item.theme;
    const label = item.kind === 'junix' ? t(COLOR_THEMES[item.id].labelKey) : item.theme.name;
    const selected = choice.theme === id;
    return (
      <TouchableOpacity
        key={id}
        style={[styles.tile, compact ? styles.tileQuarter : styles.tileThird, selected && styles.tileActive]}
        onPress={() => {
          setMenuTheme(null);
          onChange(item.kind === 'junix' ? { theme: item.id } : customThemeChoice(item.theme));
        }}
        onLongPress={item.kind === 'mine' ? () => setMenuTheme(item.theme) : undefined}
        accessibilityRole="radio"
        accessibilityState={{ selected }}
        accessibilityLabel={label}
        testID={`color-theme-${id}`}
      >
        <View style={styles.dots}>
          {[trio.primary, trio.todo, trio.moment].map((swatch, index) => (
            <View key={index} style={[styles.dot, { backgroundColor: tone(swatch).default }]} />
          ))}
        </View>
        <Text style={[styles.tileText, selected && styles.tileTextActive]} numberOfLines={1}>
          {label}
        </Text>
      </TouchableOpacity>
    );
  };

  const swatchButton = (id: ColorId, onLongPress?: () => void) => {
    const selected = colors[slot] === id;
    return (
      <TouchableOpacity
        key={id}
        style={styles.swatchTouch}
        onPress={() => {
          setMenuColor(null);
          onChange(withSlot(choice, slot, id));
        }}
        onLongPress={onLongPress}
        accessibilityRole="radio"
        accessibilityState={{ selected }}
        accessibilityLabel={colorLabel(id, t)}
        testID={`color-${slot}-${id}`}
      >
        <View style={[styles.swatch, { backgroundColor: tone(id).default }, selected && styles.swatchActive]}>
          {selected ? <Ionicons name="checkmark" size={18} color={tone(id).on} /> : null}
        </View>
      </TouchableOpacity>
    );
  };

  const menu = (onEdit: () => void, onRemove: () => void, testID: string) => (
    <View style={styles.menu} testID={testID}>
      <TouchableOpacity style={styles.menuButton} onPress={onEdit} accessibilityRole="button" testID={`${testID}-edit`}>
        <Ionicons name="create-outline" size={18} color={palette.primary.default} />
        <Text style={styles.menuText}>{t('colorMenu.edit')}</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.menuButton} onPress={onRemove} accessibilityRole="button" testID={`${testID}-remove`}>
        <Ionicons name="trash-outline" size={18} color={palette.error.default} />
        <Text style={[styles.menuText, { color: palette.error.default }]}>{t('colorMenu.remove')}</Text>
      </TouchableOpacity>
    </View>
  );

  const reset = !isDefaultColorChoice(choice) ? (
    <TouchableOpacity style={styles.reset} onPress={() => onChange(DEFAULT_COLOR_CHOICE)} accessibilityRole="button" testID="color-reset">
      <Ionicons name="refresh" size={16} color={palette.primary.default} />
      <Text style={styles.resetText}>{t('settingsScreen.resetColors')}</Text>
    </TouchableOpacity>
  ) : null;

  return (
    <View style={styles.root}>
      <Text style={styles.label}>{t('settingsScreen.theme')}</Text>
      <View style={styles.grid} accessibilityRole="radiogroup" accessibilityLabel={t('settingsScreen.theme')}>
        {shown.map(item => themeTile(item, true))}
        <TouchableOpacity
          style={[styles.tile, styles.tileQuarter, styles.tileMore]}
          onPress={() => open('themes')}
          accessibilityRole="button"
          accessibilityLabel={t('settingsScreen.moreThemes', { count: shown.length + more })}
          testID="color-theme-more"
        >
          <Ionicons name="add" size={20} color={palette.primary.default} />
          <Text style={[styles.tileText, { color: palette.primary.default }]}>{`+${more}`}</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.slotRow} onPress={() => open('customize')} accessibilityRole="button" testID="color-customize">
        <Text style={styles.slotLabel}>{t('settingsScreen.customizeColors')}</Text>
        <View style={styles.dots}>
          {SLOTS.map(({ slot: each }) => (
            <View key={each} style={[styles.dot, { backgroundColor: tone(colors[each]).default }]} />
          ))}
        </View>
        <Ionicons name="chevron-forward" size={18} color={palette.onSurface.variant} />
      </TouchableOpacity>
      {reset}

      <BottomSheet
        visible={sheet !== null}
        title={t(title)}
        // Back from a new colour to « Personnaliser », from a new theme to the themes
        onClose={() => open(sheet === 'picker' ? 'customize' : sheet === 'editor' ? 'themes' : null)}
        testID="colors-sheet"
      >
        {/* Every theme, with a preview */}
        {sheet === 'themes' ? (
          <View testID="themes-panel">
            <View style={styles.preview}>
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
            <View style={styles.grid} accessibilityRole="radiogroup">
              {COLOR_THEME_IDS.map(id => themeTile({ kind: 'junix', id }, false))}
            </View>
            <Text style={[styles.label, styles.labelApart]}>{t('settingsScreen.myThemes')}</Text>
            <View style={styles.grid} accessibilityRole="radiogroup">
              {library.themes.map(theme => themeTile({ kind: 'mine', theme }, false))}
              <TouchableOpacity
                style={[styles.tile, styles.tileThird, styles.tileMore]}
                onPress={() => {
                  setEditingTheme(undefined);
                  open('editor');
                }}
                accessibilityRole="button"
                testID="color-theme-create"
              >
                <Ionicons name="add" size={20} color={palette.primary.default} />
                <Text style={[styles.tileText, { color: palette.primary.default }]}>{t('settingsScreen.createTheme')}</Text>
              </TouchableOpacity>
            </View>
            {menuTheme
              ? menu(
                  () => {
                    setEditingTheme(menuTheme);
                    open('editor');
                  },
                  () => {
                    const removed = menuTheme;
                    setMenuTheme(null);
                    // The choice keeps its three colours: the app does not change under the user
                    onLibraryChange(withoutCustomTheme(library, removed.id));
                  },
                  'theme-menu'
                )
              : null}
            <Text style={styles.hint}>{library.themes.length ? t('settingsScreen.myThemesHint') : t('settingsScreen.themeApplyHint')}</Text>
          </View>
        ) : null}

        {/* The three colours, one at a time */}
        {sheet === 'customize' ? (
          <View testID="customize-panel">
            <View style={styles.tabs} accessibilityRole="tablist">
              {SLOTS.map(({ slot: each, labelKey }) => {
                const selected = slot === each;
                return (
                  <TouchableOpacity
                    key={each}
                    style={[styles.tab, selected && { backgroundColor: tone(colors[each]).gradient[0], borderColor: tone(colors[each]).gradient[0] }]}
                    onPress={() => {
                      setMenuColor(null);
                      setSlot(each);
                    }}
                    accessibilityRole="tab"
                    accessibilityState={{ selected }}
                    testID={`color-slot-${each}`}
                  >
                    <Text style={[styles.tabText, selected && styles.tabTextActive]} numberOfLines={1}>
                      {t(labelKey)}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
            {SWATCH_GROUPS.map(group => (
              <View key={group.labelKey}>
                <Text style={styles.group}>{t(group.labelKey)}</Text>
                <View style={styles.swatches} accessibilityRole="radiogroup" accessibilityLabel={t(group.labelKey)}>
                  {group.ids.map(id => swatchButton(id))}
                </View>
              </View>
            ))}
            <Text style={[styles.group, styles.groupMine]}>{t('colors.groupMine')}</Text>
            <View style={styles.swatches} accessibilityRole="radiogroup" accessibilityLabel={t('colors.groupMine')}>
              {library.colors.map(hex => swatchButton(hex, () => setMenuColor(hex)))}
              <TouchableOpacity
                style={styles.swatchTouch}
                onPress={() => {
                  setEditingColor(undefined);
                  open('picker');
                }}
                accessibilityRole="button"
                accessibilityLabel={t('colors.newColor')}
                testID="color-new"
              >
                <View style={[styles.swatch, styles.swatchAdd]}>
                  <Ionicons name="add" size={18} color={palette.primary.default} />
                </View>
              </TouchableOpacity>
            </View>
            {menuColor
              ? menu(
                  () => {
                    setEditingColor(menuColor);
                    open('picker');
                  },
                  () => {
                    const removed = menuColor;
                    setMenuColor(null);
                    // A card or a theme that uses it keeps it: it only leaves the list
                    onLibraryChange(withoutCustomColor(library, removed));
                  },
                  'color-menu'
                )
              : null}
            <Text style={styles.hint}>{t('colors.mineHint')}</Text>
            {reset}
          </View>
        ) : null}

        {sheet === 'picker' ? (
          <ColorPickerPanel
            initial={editingColor}
            onSave={hex => {
              if (editingColor) {
                const list = withoutCustomColor(library, editingColor);
                const index = library.colors.indexOf(editingColor);
                const colorsInOrder = [...list.colors];
                colorsInOrder.splice(Math.max(0, index), 0, hex);
                onLibraryChange({ ...library, colors: colorsInOrder.filter((c, i, all) => all.indexOf(c) === i) }, replaceColor(choice, editingColor, hex));
              } else {
                onLibraryChange(withCustomColor(library, hex), withSlot(choice, slot, hex));
              }
              open('customize');
            }}
          />
        ) : null}

        {sheet === 'editor' ? (
          <ThemeEditorPanel
            initial={editingTheme}
            start={colors}
            onSave={theme => {
              onLibraryChange(withCustomTheme(library, theme), customThemeChoice(theme));
              open(null);
            }}
          />
        ) : null}
      </BottomSheet>
    </View>
  );
}

function makeColorThemePickerStyles(theme: ThemePalette) {
  const line = theme.mode === 'light' ? theme.outline.variant : 'rgba(255, 255, 255, 0.10)';
  return StyleSheet.create({
    root: {
      paddingTop: Spacing.md,
      marginTop: Spacing.md,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: line,
    },
    label: {
      ...Typography.titleMedium,
      color: theme.onSurface.primary,
      fontWeight: '600',
      marginBottom: Spacing.sm,
    },
    labelApart: {
      marginTop: Spacing.lg,
    },
    grid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: Spacing.sm,
    },
    tile: {
      minHeight: 56,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 4,
      paddingVertical: Spacing.sm,
      paddingHorizontal: 2,
      borderRadius: Radius.md,
      borderWidth: 1.5,
      borderColor: line,
    },
    tileQuarter: {
      flexGrow: 1,
      flexBasis: '20%',
    },
    tileThird: {
      flexGrow: 0,
      flexBasis: '31%',
    },
    tileMore: {
      borderStyle: 'dashed',
      borderColor: theme.primary.default,
    },
    tileActive: {
      borderWidth: 2,
      borderColor: theme.primary.default,
    },
    dots: {
      flexDirection: 'row',
      gap: 3,
    },
    dot: {
      width: 12,
      height: 12,
      borderRadius: 6,
    },
    tileText: {
      ...Typography.labelMedium,
      color: theme.onSurface.variant,
    },
    tileTextActive: {
      color: theme.onSurface.primary,
      fontWeight: '700',
    },
    slotRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.sm,
      minHeight: 48,
      marginTop: Spacing.sm,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: line,
    },
    slotLabel: {
      ...Typography.bodyMedium,
      color: theme.onSurface.primary,
      flex: 1,
    },
    preview: {
      flexDirection: 'row',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: Spacing.sm,
      padding: Spacing.sm,
      borderRadius: Radius.md,
      borderWidth: 1,
      borderColor: line,
      marginBottom: Spacing.md,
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
      gap: Spacing.xs,
      marginBottom: Spacing.sm,
    },
    tab: {
      flex: 1,
      minHeight: 40,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: Radius.md,
      borderWidth: 1,
      borderColor: line,
      paddingHorizontal: 4,
    },
    tabText: {
      ...Typography.labelMedium,
      color: theme.onSurface.variant,
    },
    tabTextActive: {
      color: '#FFFFFF',
      fontWeight: '700',
    },
    group: {
      ...Typography.labelMedium,
      color: theme.onSurface.variant,
      marginTop: Spacing.sm,
    },
    groupMine: {
      ...Typography.titleMedium,
      color: theme.onSurface.primary,
      marginTop: Spacing.md,
    },
    swatches: {
      flexDirection: 'row',
      flexWrap: 'wrap',
    },
    swatchTouch: {
      width: 44,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
    },
    swatch: {
      width: 32,
      height: 32,
      borderRadius: 16,
      alignItems: 'center',
      justifyContent: 'center',
    },
    swatchAdd: {
      borderWidth: 1.5,
      borderStyle: 'dashed',
      borderColor: theme.primary.default,
    },
    swatchActive: {
      borderWidth: 2,
      borderColor: theme.onSurface.primary,
    },
    menu: {
      flexDirection: 'row',
      gap: Spacing.sm,
      marginTop: Spacing.sm,
    },
    menuButton: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      minHeight: 44,
      borderRadius: Radius.md,
      borderWidth: 1,
      borderColor: line,
    },
    menuText: {
      ...Typography.labelLarge,
      color: theme.primary.default,
    },
    hint: {
      ...Typography.bodySmall,
      color: theme.onSurface.variant,
      marginTop: Spacing.sm,
      marginBottom: Spacing.sm,
    },
    reset: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      minHeight: 44,
      marginTop: Spacing.xs,
    },
    resetText: {
      ...Typography.labelLarge,
      color: theme.primary.default,
      fontWeight: '600',
    },
  });
}
