/**
 * ThemeEditorPanel: a theme of the user (sheet 052). A name, three colours chosen among the 14 of
 * Junix and the user's own, and a preview in the colours of the theme (a button, « À faire »,
 * « Moment », the tab bar). « Enregistrer et appliquer » keeps it in « Mes thèmes » and applies it.
 * It is the content of the colours window, like the colour picker. Since sheet 061, a fourth,
 * optional colour: « Ce qui sonne », for the reminders; empty, they take the colour of « À faire ».
 */

import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import {
  libelleCouleur,
  MAX_NOM_THEME,
  nouvelIdThemePerso,
  pastillePour,
  IDS_PASTILLES,
  type IdCouleur,
  type ThemePerso,
  type CouleursTheme,
} from '@/constants/themes-couleurs';
import type { PaletteTheme } from '@/constants/palettes';
import { Rayon, Espacement, Typographie } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useStylesDuTheme } from '@/hooks/use-styles-du-theme';
import { useT, type MessageKey } from '@/i18n';
import { useEtatAppli } from '@/store/etat-appli';

/** The three colours every theme has; « Ce qui sonne » is apart, as it may be empty (sheet 061). */
type Slot = 'primary' | 'todo' | 'moment';
const SLOTS: readonly { slot: Slot; labelKey: MessageKey }[] = [
  { slot: 'primary', labelKey: 'settingsScreen.mainColor' },
  { slot: 'todo', labelKey: 'settingsScreen.todoColor' },
  { slot: 'moment', labelKey: 'settingsScreen.momentColor' },
];

interface ThemeEditorPanelProps {
  /** The theme to change, or undefined for a new one (it starts from the colours in use). */
  initial?: ThemePerso;
  start: CouleursTheme;
  onSave: (theme: ThemePerso) => void;
}

export function ThemeEditorPanel({ initial, start, onSave }: ThemeEditorPanelProps) {
  const t = useT();
  const { palette } = useTheme();
  const styles = useStylesDuTheme(makeStyles);
  const mine = useEtatAppli(state => state.bibliothequeCouleurs.colors);
  const [name, setName] = useState(initial?.name ?? '');
  const [colors, setColors] = useState<CouleursTheme>(() =>
    initial
      ? { primary: initial.primary, todo: initial.todo, moment: initial.moment, ...(initial.ringing ? { ringing: initial.ringing } : {}) }
      : start
  );
  const [open, setOpen] = useState<Slot | 'ringing' | null>(null);
  const [nameMissing, setNameMissing] = useState(false);

  const tone = (id: IdCouleur) => pastillePour(id)[palette.mode];
  const ids: IdCouleur[] = [...IDS_PASTILLES, ...mine];

  const save = () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setNameMissing(true);
      return;
    }
    onSave({ id: initial?.id ?? nouvelIdThemePerso(), name: trimmed.slice(0, MAX_NOM_THEME), ...colors });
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
        placeholderTextColor={palette.texte.desactive}
        maxLength={MAX_NOM_THEME}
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
              accessibilityLabel={`${t(labelKey)}, ${libelleCouleur(colors[slot], t)}`}
              testID={`theme-editor-slot-${slot}`}
            >
              <Text style={styles.slotLabel}>{t(labelKey)}</Text>
              <Text style={styles.slotValue}>{libelleCouleur(colors[slot], t)}</Text>
              <View style={[styles.slotDot, { backgroundColor: tone(colors[slot]).defaut }]} />
              <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={18} color={palette.texte.variante} />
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
                      accessibilityLabel={libelleCouleur(id, t)}
                      testID={`theme-editor-${slot}-${id}`}
                    >
                      <View style={[styles.swatch, { backgroundColor: tone(id).defaut }, selected && styles.swatchActive]}>
                        {selected ? <Ionicons name="checkmark" size={16} color={tone(id).texteSur} /> : null}
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            ) : null}
          </View>
        );
      })}

      {/* « Ce qui sonne » (sheet 061): optional, « Comme À faire » until a colour is chosen */}
      <View style={styles.slot}>
        <TouchableOpacity
          style={styles.slotRow}
          onPress={() => setOpen(open === 'ringing' ? null : 'ringing')}
          accessibilityRole="button"
          accessibilityState={{ expanded: open === 'ringing' }}
          accessibilityLabel={`${t('themeEditor.ringing')}, ${colors.ringing ? libelleCouleur(colors.ringing, t) : t('themeEditor.ringingSame')}`}
          testID="theme-editor-slot-ringing"
        >
          <Ionicons name="notifications-outline" size={16} color={palette.texte.variante} />
          <Text style={styles.slotLabel}>{t('themeEditor.ringing')}</Text>
          <Text style={styles.slotValue}>{colors.ringing ? libelleCouleur(colors.ringing, t) : t('themeEditor.ringingSame')}</Text>
          <View style={[styles.slotDot, colors.ringing ? { backgroundColor: tone(colors.ringing).defaut } : styles.slotDotEmpty]} />
          <Ionicons name={open === 'ringing' ? 'chevron-up' : 'chevron-down'} size={18} color={palette.texte.variante} />
        </TouchableOpacity>
        {open === 'ringing' ? (
          <View style={styles.swatches} accessibilityRole="radiogroup" accessibilityLabel={t('themeEditor.ringing')}>
            <TouchableOpacity
              style={styles.swatchTouch}
              onPress={() => setColors(({ ringing: _ancienne, ...current }) => current)}
              accessibilityRole="radio"
              accessibilityState={{ selected: !colors.ringing }}
              accessibilityLabel={t('themeEditor.ringingSame')}
              testID="theme-editor-ringing-same"
            >
              <View style={[styles.swatch, styles.slotDotEmpty, !colors.ringing && styles.swatchActive]}>
                {!colors.ringing ? <Ionicons name="checkmark" size={16} color={palette.texte.principal} /> : null}
              </View>
            </TouchableOpacity>
            {ids.map(id => {
              const selected = colors.ringing === id;
              return (
                <TouchableOpacity
                  key={id}
                  style={styles.swatchTouch}
                  onPress={() => setColors(current => ({ ...current, ringing: id }))}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                  accessibilityLabel={libelleCouleur(id, t)}
                  testID={`theme-editor-ringing-${id}`}
                >
                  <View style={[styles.swatch, { backgroundColor: tone(id).defaut }, selected && styles.swatchActive]}>
                    {selected ? <Ionicons name="checkmark" size={16} color={tone(id).texteSur} /> : null}
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        ) : null}
        <Text style={styles.hint}>{t('themeEditor.ringingHint')}</Text>
      </View>

      <Text style={styles.label}>{t('settingsScreen.colorPreview')}</Text>
      <View style={styles.preview}>
        <View style={styles.previewRow}>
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
        <View style={styles.tabs}>
          <Ionicons name="home" size={20} color={tone(colors.primary).defaut} />
          <Ionicons name="checkbox-outline" size={20} color={palette.texte.variante} />
          <Ionicons name="calendar-outline" size={20} color={palette.texte.variante} />
          <Ionicons name="people-outline" size={20} color={palette.texte.variante} />
        </View>
      </View>

      <Button label={t('themeEditor.save')} onPress={save} variant="primary" size="md" testID="theme-editor-save" />
    </View>
  );
}

function makeStyles(theme: PaletteTheme) {
  const line = theme.mode === 'light' ? theme.contour.variante : 'rgba(255, 255, 255, 0.10)';
  return StyleSheet.create({
    label: {
      ...Typographie.etiquetteMoyenne,
      color: theme.texte.variante,
      marginTop: Espacement.md,
      marginBottom: Espacement.xs,
    },
    input: {
      minHeight: 44,
      borderRadius: Rayon.md,
      borderWidth: 1,
      borderColor: theme.contour.variante,
      paddingHorizontal: Espacement.md,
      color: theme.texte.principal,
      fontSize: 16,
    },
    error: {
      ...Typographie.corpsPetit,
      color: theme.erreur.defaut,
      marginTop: 4,
    },
    slot: {
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: line,
    },
    slotRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Espacement.sm,
      minHeight: 48,
    },
    slotLabel: {
      ...Typographie.corpsMoyen,
      color: theme.texte.principal,
      flex: 1,
    },
    slotValue: {
      ...Typographie.corpsPetit,
      color: theme.texte.variante,
    },
    slotDot: {
      width: 18,
      height: 18,
      borderRadius: 9,
    },
    slotDotEmpty: {
      borderWidth: 1.5,
      borderStyle: 'dashed',
      borderColor: theme.texte.variante,
    },
    hint: {
      ...Typographie.corpsPetit,
      color: theme.texte.variante,
      paddingBottom: Espacement.sm,
    },
    swatches: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      paddingBottom: Espacement.sm,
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
      borderColor: theme.texte.principal,
    },
    preview: {
      borderRadius: Rayon.md,
      borderWidth: 1,
      borderColor: line,
      padding: Espacement.sm,
      gap: Espacement.sm,
      marginBottom: Espacement.md,
    },
    previewRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Espacement.sm,
      flexWrap: 'wrap',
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
      justifyContent: 'space-around',
      paddingTop: Espacement.sm,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: line,
    },
  });
}
