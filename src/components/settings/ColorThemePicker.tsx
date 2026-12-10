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
  libelleCouleur,
  IDS_THEMES,
  THEMES_COULEURS,
  choixThemePerso,
  CHOIX_COULEURS_DEFAUT,
  estChoixParDefaut,
  couleursDuChoix,
  pastillePour,
  GROUPES_PASTILLES,
  avecCouleurPerso,
  avecThemePerso,
  sansCouleurPerso,
  sansThemePerso,
  type ChoixCouleurs,
  type IdCouleur,
  type BibliothequeCouleurs,
  type ThemePerso,
  type CouleurHex,
  type CouleursTheme,
} from '@/constants/themes-couleurs';
import type { PaletteTheme } from '@/constants/palettes';
import { Rayon, Espacement, Typographie } from '@/constants/theme';
import { themesRapides, type ThemeRapide } from '@/domain/rules/regles-choix-couleur';
import { useTheme } from '@/hooks/use-theme';
import { useStylesDuTheme } from '@/hooks/use-styles-du-theme';
import { useT, type MessageKey } from '@/i18n';
import { BottomSheet } from './BottomSheet';
import { ColorPickerPanel, colorPickerTitleKey } from './ColorPickerPanel';
import { ThemeEditorPanel } from './ThemeEditorPanel';

/** The three colours every theme has; « Ce qui sonne » is apart, as it may be empty (sheet 061). */
type Slot = 'primary' | 'todo' | 'moment';

const SLOTS: readonly { slot: Slot; labelKey: MessageKey }[] = [
  { slot: 'primary', labelKey: 'settingsScreen.mainColor' },
  { slot: 'todo', labelKey: 'settingsScreen.todoColor' },
  { slot: 'moment', labelKey: 'settingsScreen.momentColor' },
];

type Sheet = 'themes' | 'customize' | 'picker' | 'editor' | null;

interface ColorThemePickerProps {
  choice: ChoixCouleurs;
  library: BibliothequeCouleurs;
  onChange: (choice: ChoixCouleurs) => void;
  onLibraryChange: (library: BibliothequeCouleurs, choice?: ChoixCouleurs) => void;
}

/** One colour changed by hand; back to the theme's own colour, it is no longer an exception. */
export function withSlot(choice: ChoixCouleurs, slot: Slot, color: IdCouleur): ChoixCouleurs {
  const next: { -readonly [K in keyof ChoixCouleurs]: ChoixCouleurs[K] } = { ...choice, [slot]: color };
  const theme = THEMES_COULEURS[choice.theme as keyof typeof THEMES_COULEURS];
  if (theme && theme[slot] === color) delete next[slot];
  return next;
}

/** The choice once a colour of the user is changed: every slot that used it takes the new one. */
function replaceColor(choice: ChoixCouleurs, from: CouleurHex, to: CouleurHex): ChoixCouleurs {
  const next: { -readonly [K in keyof ChoixCouleurs]: ChoixCouleurs[K] } = { ...choice };
  for (const { slot } of SLOTS) if (next[slot] === from) next[slot] = to;
  if (next.ringing === from) next.ringing = to;
  return next;
}

export function ColorThemePicker({ choice, library, onChange, onLibraryChange }: ColorThemePickerProps) {
  const t = useT();
  const { palette } = useTheme();
  const styles = useStylesDuTheme(makeColorThemePickerStyles);
  const [sheet, setSheet] = useState<Sheet>(null);
  const [slot, setSlot] = useState<Slot>('primary');
  const [editingColor, setEditingColor] = useState<CouleurHex | undefined>();
  const [editingTheme, setEditingTheme] = useState<ThemePerso | undefined>();
  // A long press on one of the user's colours or themes: its « Modifier » and « Retirer »
  const [menuColor, setMenuColor] = useState<CouleurHex | null>(null);
  const [menuTheme, setMenuTheme] = useState<ThemePerso | null>(null);
  const colors = couleursDuChoix(choice);
  const tone = (id: IdCouleur) => pastillePour(id)[palette.mode];
  const { montres, enPlus } = themesRapides(choice, library);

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

  const themeTile = (item: ThemeRapide, compact: boolean) => {
    const id = item.sorte === 'junix' ? item.id : item.theme.id;
    const trio: CouleursTheme = item.sorte === 'junix' ? THEMES_COULEURS[item.id] : item.theme;
    const label = item.sorte === 'junix' ? t(THEMES_COULEURS[item.id].cleLibelle) : item.theme.name;
    const selected = choice.theme === id;
    return (
      <TouchableOpacity
        key={id}
        style={[styles.tile, compact ? styles.tileQuarter : styles.tileThird, selected && styles.tileActive]}
        onPress={() => {
          setMenuTheme(null);
          onChange(item.sorte === 'junix' ? { theme: item.id } : choixThemePerso(item.theme));
        }}
        onLongPress={item.sorte === 'mine' ? () => setMenuTheme(item.theme) : undefined}
        accessibilityRole="radio"
        accessibilityState={{ selected }}
        accessibilityLabel={label}
        testID={`color-theme-${id}`}
      >
        <View style={styles.dots}>
          {[trio.primary, trio.todo, trio.moment].map((swatch, index) => (
            <View key={index} style={[styles.dot, { backgroundColor: tone(swatch).defaut }]} />
          ))}
        </View>
        <Text style={[styles.tileText, selected && styles.tileTextActive]} numberOfLines={1}>
          {label}
        </Text>
      </TouchableOpacity>
    );
  };

  const swatchButton = (id: IdCouleur, onLongPress?: () => void) => {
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
        accessibilityLabel={libelleCouleur(id, t)}
        testID={`color-${slot}-${id}`}
      >
        <View style={[styles.swatch, { backgroundColor: tone(id).defaut }, selected && styles.swatchActive]}>
          {selected ? <Ionicons name="checkmark" size={18} color={tone(id).texteSur} /> : null}
        </View>
      </TouchableOpacity>
    );
  };

  const menu = (onEdit: () => void, onRemove: () => void, testID: string) => (
    <View style={styles.menu} testID={testID}>
      <TouchableOpacity style={styles.menuButton} onPress={onEdit} accessibilityRole="button" testID={`${testID}-edit`}>
        <Ionicons name="create-outline" size={18} color={palette.principal.defaut} />
        <Text style={styles.menuText}>{t('colorMenu.edit')}</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.menuButton} onPress={onRemove} accessibilityRole="button" testID={`${testID}-remove`}>
        <Ionicons name="trash-outline" size={18} color={palette.erreur.defaut} />
        <Text style={[styles.menuText, { color: palette.erreur.defaut }]}>{t('colorMenu.remove')}</Text>
      </TouchableOpacity>
    </View>
  );

  const reset = !estChoixParDefaut(choice) ? (
    <TouchableOpacity style={styles.reset} onPress={() => onChange(CHOIX_COULEURS_DEFAUT)} accessibilityRole="button" testID="color-reset">
      <Ionicons name="refresh" size={16} color={palette.principal.defaut} />
      <Text style={styles.resetText}>{t('settingsScreen.resetColors')}</Text>
    </TouchableOpacity>
  ) : null;

  return (
    <View style={styles.root}>
      <Text style={styles.label}>{t('settingsScreen.theme')}</Text>
      <View style={styles.grid} accessibilityRole="radiogroup" accessibilityLabel={t('settingsScreen.theme')}>
        {montres.map(item => themeTile(item, true))}
        <TouchableOpacity
          style={[styles.tile, styles.tileQuarter, styles.tileMore]}
          onPress={() => open('themes')}
          accessibilityRole="button"
          accessibilityLabel={t('settingsScreen.moreThemes', { count: montres.length + enPlus })}
          testID="color-theme-more"
        >
          <Ionicons name="add" size={20} color={palette.principal.defaut} />
          <Text style={[styles.tileText, { color: palette.principal.defaut }]}>{`+${enPlus}`}</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.slotRow} onPress={() => open('customize')} accessibilityRole="button" testID="color-customize">
        <Text style={styles.slotLabel}>{t('settingsScreen.customizeColors')}</Text>
        <View style={styles.dots}>
          {SLOTS.map(({ slot: each }) => (
            <View key={each} style={[styles.dot, { backgroundColor: tone(colors[each]).defaut }]} />
          ))}
        </View>
        <Ionicons name="chevron-forward" size={18} color={palette.texte.variante} />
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
              <View style={[styles.chip, { backgroundColor: tone(colors.primary).degrade[0] }]}>
                <Text style={[styles.chipText, { color: palette.mode === 'light' ? tone(colors.primary).texteSur : '#FFFFFF' }]}>
                  {t('settingsScreen.sampleButton')}
                </Text>
              </View>
              <View style={[styles.tag, { borderColor: tone(colors.todo).defaut }]}>
                <Text style={[styles.tagText, { color: tone(colors.todo).defaut }]}>{t('settingsScreen.todoColor')}</Text>
              </View>
              <View style={[styles.tag, { borderColor: tone(colors.moment).defaut }]}>
                <Text style={[styles.tagText, { color: tone(colors.moment).defaut }]}>{t('settingsScreen.momentColor')}</Text>
              </View>
            </View>
            <View style={styles.grid} accessibilityRole="radiogroup">
              {IDS_THEMES.map(id => themeTile({ sorte: 'junix', id }, false))}
            </View>
            <Text style={[styles.label, styles.labelApart]}>{t('settingsScreen.myThemes')}</Text>
            <View style={styles.grid} accessibilityRole="radiogroup">
              {library.themes.map(theme => themeTile({ sorte: 'mine', theme }, false))}
              <TouchableOpacity
                style={[styles.tile, styles.tileThird, styles.tileMore]}
                onPress={() => {
                  setEditingTheme(undefined);
                  open('editor');
                }}
                accessibilityRole="button"
                testID="color-theme-create"
              >
                <Ionicons name="add" size={20} color={palette.principal.defaut} />
                <Text style={[styles.tileText, { color: palette.principal.defaut }]}>{t('settingsScreen.createTheme')}</Text>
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
                    onLibraryChange(sansThemePerso(library, removed.id));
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
                    style={[styles.tab, selected && { backgroundColor: tone(colors[each]).degrade[0], borderColor: tone(colors[each]).degrade[0] }]}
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
            {GROUPES_PASTILLES.map(group => (
              <View key={group.cleLibelle}>
                <Text style={styles.group}>{t(group.cleLibelle)}</Text>
                <View style={styles.swatches} accessibilityRole="radiogroup" accessibilityLabel={t(group.cleLibelle)}>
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
                  <Ionicons name="add" size={18} color={palette.principal.defaut} />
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
                    onLibraryChange(sansCouleurPerso(library, removed));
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
                const list = sansCouleurPerso(library, editingColor);
                const index = library.colors.indexOf(editingColor);
                const colorsInOrder = [...list.colors];
                colorsInOrder.splice(Math.max(0, index), 0, hex);
                onLibraryChange({ ...library, colors: colorsInOrder.filter((c, i, all) => all.indexOf(c) === i) }, replaceColor(choice, editingColor, hex));
              } else {
                onLibraryChange(avecCouleurPerso(library, hex), withSlot(choice, slot, hex));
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
              onLibraryChange(avecThemePerso(library, theme), choixThemePerso(theme));
              open(null);
            }}
          />
        ) : null}
      </BottomSheet>
    </View>
  );
}

function makeColorThemePickerStyles(theme: PaletteTheme) {
  const line = theme.mode === 'light' ? theme.contour.variante : 'rgba(255, 255, 255, 0.10)';
  return StyleSheet.create({
    root: {
      paddingTop: Espacement.md,
      marginTop: Espacement.md,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: line,
    },
    label: {
      ...Typographie.titreMoyen,
      color: theme.texte.principal,
      fontWeight: '600',
      marginBottom: Espacement.sm,
    },
    labelApart: {
      marginTop: Espacement.lg,
    },
    grid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: Espacement.sm,
    },
    tile: {
      minHeight: 56,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 4,
      paddingVertical: Espacement.sm,
      paddingHorizontal: 2,
      borderRadius: Rayon.md,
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
      borderColor: theme.principal.defaut,
    },
    tileActive: {
      borderWidth: 2,
      borderColor: theme.principal.defaut,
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
      ...Typographie.etiquetteMoyenne,
      color: theme.texte.variante,
    },
    tileTextActive: {
      color: theme.texte.principal,
      fontWeight: '700',
    },
    slotRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Espacement.sm,
      minHeight: 48,
      marginTop: Espacement.sm,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: line,
    },
    slotLabel: {
      ...Typographie.corpsMoyen,
      color: theme.texte.principal,
      flex: 1,
    },
    preview: {
      flexDirection: 'row',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: Espacement.sm,
      padding: Espacement.sm,
      borderRadius: Rayon.md,
      borderWidth: 1,
      borderColor: line,
      marginBottom: Espacement.md,
    },
    chip: {
      borderRadius: Rayon.sm,
      paddingHorizontal: Espacement.md,
      paddingVertical: 6,
    },
    chipText: {
      ...Typographie.etiquetteMoyenne,
      fontWeight: '600',
    },
    tag: {
      borderRadius: Rayon.sm,
      borderWidth: 1,
      paddingHorizontal: Espacement.sm,
      paddingVertical: 4,
    },
    tagText: {
      ...Typographie.etiquetteMoyenne,
    },
    tabs: {
      flexDirection: 'row',
      gap: Espacement.xs,
      marginBottom: Espacement.sm,
    },
    tab: {
      flex: 1,
      minHeight: 40,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: Rayon.md,
      borderWidth: 1,
      borderColor: line,
      paddingHorizontal: 4,
    },
    tabText: {
      ...Typographie.etiquetteMoyenne,
      color: theme.texte.variante,
    },
    tabTextActive: {
      color: '#FFFFFF',
      fontWeight: '700',
    },
    group: {
      ...Typographie.etiquetteMoyenne,
      color: theme.texte.variante,
      marginTop: Espacement.sm,
    },
    groupMine: {
      ...Typographie.titreMoyen,
      color: theme.texte.principal,
      marginTop: Espacement.md,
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
      borderColor: theme.principal.defaut,
    },
    swatchActive: {
      borderWidth: 2,
      borderColor: theme.texte.principal,
    },
    menu: {
      flexDirection: 'row',
      gap: Espacement.sm,
      marginTop: Espacement.sm,
    },
    menuButton: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      minHeight: 44,
      borderRadius: Rayon.md,
      borderWidth: 1,
      borderColor: line,
    },
    menuText: {
      ...Typographie.etiquetteGrande,
      color: theme.principal.defaut,
    },
    hint: {
      ...Typographie.corpsPetit,
      color: theme.texte.variante,
      marginTop: Espacement.sm,
      marginBottom: Espacement.sm,
    },
    reset: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      minHeight: 44,
      marginTop: Espacement.xs,
    },
    resetText: {
      ...Typographie.etiquetteGrande,
      color: theme.principal.defaut,
      fontWeight: '600',
    },
  });
}
