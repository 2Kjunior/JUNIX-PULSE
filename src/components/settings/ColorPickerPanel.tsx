/**
 * ColorPickerPanel: a colour of the user (sheet 051), like the pickers of code editors, made for
 * the finger. A square (left to right: intensity, bottom to top: lightness) on the hue of the bar
 * under it, and the code '#RRGGBB': touching the square or the bar writes the code, typing a code
 * moves the square and the bar. Under it, what Junix makes of the colour in light and in dark, so
 * that texts stay readable, and one sentence saying what was adjusted. It is the content of the
 * colours window: the window stays open and only its content changes, which works on every phone.
 */

import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, View, type GestureResponderEvent, type LayoutChangeEvent } from 'react-native';

import { Button } from '@/components/ui/Button';
import { normalizeHex, swatchFor, type HexColor } from '@/constants/color-themes';
import type { ThemePalette } from '@/constants/palettes';
import { Radius, Spacing, Typography } from '@/constants/theme';
import { hexToHsv, hsvToHex, hueColor, readabilityOf, type Hsv } from '@/domain/rules/color-picker-rules';
import { useStylesDuTheme } from '@/hooks/use-styles-du-theme';
import { useT, type MessageKey } from '@/i18n';

const NOTE_KEYS: Record<ReturnType<typeof readabilityOf>, MessageKey> = {
  keptAsIs: 'colorPicker.keptAsIs',
  darkened: 'colorPicker.darkened',
  lightened: 'colorPicker.lightened',
  both: 'colorPicker.both',
};

const START: HexColor = '#C2185B';

interface ColorPickerPanelProps {
  /** The colour to change, or undefined for a new one. */
  initial?: HexColor;
  onSave: (hex: HexColor) => void;
}

/** The title of the window while it shows this panel. */
export const colorPickerTitleKey = (editing: boolean): MessageKey => (editing ? 'colorPicker.editTitle' : 'colorPicker.title');

export function ColorPickerPanel({ initial, onSave }: ColorPickerPanelProps) {
  const t = useT();
  const styles = useStylesDuTheme(makeStyles);
  const [hsv, setHsv] = useState<Hsv>(() => hexToHsv(initial ?? START));
  const [code, setCode] = useState<string>(initial ?? START);
  const [codeError, setCodeError] = useState(false);
  const [square, setSquare] = useState({ width: 1, height: 1 });
  const [bar, setBar] = useState(1);

  const hex = hsvToHex(hsv);
  const swatch = swatchFor(hex);

  const pickSquare = (event: GestureResponderEvent) => {
    const { locationX, locationY } = event.nativeEvent;
    const next = {
      h: hsv.h,
      s: Math.min(1, Math.max(0, locationX / square.width)),
      v: 1 - Math.min(1, Math.max(0, locationY / square.height)),
    };
    setHsv(next);
    setCode(hsvToHex(next));
    setCodeError(false);
  };
  const pickHue = (event: GestureResponderEvent) => {
    const h = Math.round(Math.min(359, Math.max(0, (event.nativeEvent.locationX / bar) * 359)));
    const next = { ...hsv, h };
    setHsv(next);
    setCode(hsvToHex(next));
    setCodeError(false);
  };
  const typeCode = (text: string) => {
    setCode(text);
    const typed = normalizeHex(text);
    setCodeError(!typed);
    if (typed) setHsv(hexToHsv(typed));
  };

  const responder = (pick: (event: GestureResponderEvent) => void) => ({
    onStartShouldSetResponder: () => true,
    onMoveShouldSetResponder: () => true,
    onResponderTerminationRequest: () => false,
    onResponderGrant: pick,
    onResponderMove: pick,
  });

  return (
    <View testID="color-picker-panel">
      <View
        style={[styles.square, { backgroundColor: hueColor(hsv.h) }]}
        onLayout={(event: LayoutChangeEvent) => setSquare(event.nativeEvent.layout)}
        accessible
        accessibilityLabel={t('colorPicker.area')}
        testID="color-picker-square"
        {...responder(pickSquare)}
      >
        <LinearGradient pointerEvents="none" colors={['#FFFFFF', 'rgba(255,255,255,0)']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />
        <LinearGradient pointerEvents="none" colors={['rgba(0,0,0,0)', '#000000']} start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }} style={StyleSheet.absoluteFill} />
        <View
          pointerEvents="none"
          style={[styles.knob, { left: hsv.s * square.width - 11, top: (1 - hsv.v) * square.height - 11, backgroundColor: hex }]}
        />
      </View>

      <View
        style={styles.bar}
        onLayout={(event: LayoutChangeEvent) => setBar(event.nativeEvent.layout.width)}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={t('colorPicker.hue')}
        accessibilityValue={{ min: 0, max: 359, now: Math.round(hsv.h) }}
        testID="color-picker-hue"
        {...responder(pickHue)}
      >
        <LinearGradient
          pointerEvents="none"
          colors={['#FF0000', '#FFFF00', '#00FF00', '#00FFFF', '#0000FF', '#FF00FF', '#FF0000']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[StyleSheet.absoluteFill, styles.barFill]}
        />
        <View pointerEvents="none" style={[styles.barKnob, { left: (hsv.h / 359) * bar - 4 }]} />
      </View>

      <View style={styles.codeRow}>
        <View style={[styles.big, { backgroundColor: hex }]} />
        <TextInput
          value={code}
          onChangeText={typeCode}
          autoCapitalize="characters"
          autoCorrect={false}
          maxLength={7}
          style={styles.code}
          accessibilityLabel={t('colorPicker.code')}
          testID="color-picker-code"
        />
      </View>
      {codeError ? <Text style={styles.error}>{t('colorPicker.codeError')}</Text> : null}

      <Text style={styles.label}>{t('colorPicker.preview')}</Text>
      <View style={styles.previews}>
        <View style={[styles.preview, styles.previewLight]}>
          <Text style={styles.previewTitle}>{t('colorPicker.light')}</Text>
          <View style={styles.previewRow}>
            <View style={[styles.chip, { backgroundColor: swatch.light.gradient[0] }]}>
              <Text style={[styles.chipText, { color: swatch.light.on }]}>{t('settingsScreen.sampleButton')}</Text>
            </View>
            <Text style={[styles.link, { color: swatch.light.default }]}>{t('colorPicker.link')}</Text>
          </View>
        </View>
        <View style={[styles.preview, styles.previewDark]}>
          <Text style={[styles.previewTitle, styles.previewTitleDark]}>{t('colorPicker.dark')}</Text>
          <View style={styles.previewRow}>
            <View style={[styles.chip, { backgroundColor: swatch.dark.default }]}>
              <Text style={[styles.chipText, { color: swatch.dark.on }]}>{t('settingsScreen.sampleButton')}</Text>
            </View>
            <Text style={[styles.link, { color: swatch.dark.default }]}>{t('colorPicker.link')}</Text>
          </View>
        </View>
      </View>
      <Text style={styles.note} testID="color-picker-note">
        {t(NOTE_KEYS[readabilityOf(hex)])}
      </Text>

      <Button
        label={t(initial ? 'colorPicker.save' : 'colorPicker.add')}
        onPress={() => onSave(hex)}
        variant="primary"
        size="md"
        testID="color-picker-save"
      />
    </View>
  );
}

function makeStyles(theme: ThemePalette) {
  return StyleSheet.create({
    square: {
      height: 170,
      borderRadius: Radius.lg,
      overflow: 'hidden',
    },
    knob: {
      position: 'absolute',
      width: 22,
      height: 22,
      borderRadius: 11,
      borderWidth: 3,
      borderColor: '#FFFFFF',
    },
    bar: {
      height: 28,
      marginTop: Spacing.md,
      justifyContent: 'center',
    },
    barFill: {
      borderRadius: 14,
    },
    barKnob: {
      position: 'absolute',
      top: 0,
      width: 8,
      height: 28,
      borderRadius: 4,
      borderWidth: 2,
      borderColor: '#FFFFFF',
      backgroundColor: 'rgba(0,0,0,0.15)',
    },
    codeRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.sm,
      marginTop: Spacing.md,
    },
    big: {
      width: 44,
      height: 44,
      borderRadius: 22,
    },
    code: {
      flex: 1,
      minHeight: 44,
      borderRadius: Radius.md,
      borderWidth: 1,
      borderColor: theme.outline.variant,
      paddingHorizontal: Spacing.md,
      color: theme.onSurface.primary,
      fontSize: 16,
      fontFamily: 'monospace',
    },
    error: {
      ...Typography.bodySmall,
      color: theme.error.default,
      marginTop: 4,
    },
    label: {
      ...Typography.labelMedium,
      color: theme.onSurface.variant,
      marginTop: Spacing.md,
      marginBottom: Spacing.xs,
    },
    previews: {
      flexDirection: 'row',
      gap: Spacing.sm,
    },
    preview: {
      flex: 1,
      borderRadius: Radius.md,
      padding: Spacing.sm,
      gap: 4,
    },
    previewLight: {
      backgroundColor: '#FBF7F2',
      borderWidth: 1,
      borderColor: '#EDE5DC',
    },
    previewDark: {
      backgroundColor: '#1A1A1C',
    },
    previewTitle: {
      ...Typography.labelSmall,
      color: '#6E625A',
    },
    previewTitleDark: {
      color: '#B3AAA2',
    },
    previewRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.sm,
    },
    chip: {
      borderRadius: Radius.sm,
      paddingHorizontal: Spacing.sm,
      paddingVertical: 4,
    },
    chipText: {
      ...Typography.labelMedium,
      fontWeight: '600',
    },
    link: {
      ...Typography.labelMedium,
      textDecorationLine: 'underline',
    },
    note: {
      ...Typography.bodySmall,
      color: theme.onSurface.variant,
      marginTop: Spacing.sm,
      marginBottom: Spacing.md,
    },
  });
}
