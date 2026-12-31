/**
 * "Temps pour le faire" (study 001, 16.8 C; sheet 033): Aucun, four shortcuts (30 min, 1 h, 2 h,
 * 4 h) and "Autre", which opens a glass window to set hours and minutes, up to 12 h. A time that
 * is not a shortcut (5 h, or 45 min from before) shows on "Autre".
 */
import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { ChoiceChips, FieldLabel, type Choice } from '@/components/create/form/FormBricks';
import { GlassDialog } from '@/components/feedback/GlassDialog';
import { Button } from '@/components/ui/Button';
import type { PaletteTheme } from '@/constants/palettes';
import { Espacement, Typographie } from '@/constants/theme';
import { RACCOURCIS_DUREE, partiesDuree, estRaccourci, pasDuree } from '@/domain/rules/regles-duree';
import { useTheme } from '@/hooks/use-theme';
import { useStylesDuTheme } from '@/hooks/use-styles-du-theme';
import { useT } from '@/i18n';

const OTHER = -1;

/** "45 min", "1 h", "1 h 30", "5 h". */
export function useDurationLabel() {
  const t = useT();
  return (minutes: number | undefined) => {
    if (minutes === undefined) return t('form.none');
    const parts = partiesDuree(minutes);
    if (parts.heures === 0) return t('duration.minutes', { m: parts.minutes });
    if (parts.minutes === 0) return t('duration.hours', { h: parts.heures });
    return t('duration.hoursMinutes', { h: parts.heures, m: String(parts.minutes).padStart(2, '0') });
  };
}

export function DurationField({
  value,
  onChange,
  accent,
  hint,
  testIDPrefix = 'todo-duration',
}: {
  value: number | undefined;
  onChange: (minutes: number | undefined) => void;
  accent: string;
  hint?: string;
  testIDPrefix?: string;
}) {
  const t = useT();
  const { palette } = useTheme();
  const styles = useStylesDuTheme(makeStyles);
  const label = useDurationLabel();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(value ?? 90);

  const custom = !estRaccourci(value);
  const options: Choice<number | undefined>[] = [
    { value: undefined, label: t('form.none') },
    ...RACCOURCIS_DUREE.map(minutes => ({ value: minutes, label: label(minutes) })),
    { value: OTHER, label: custom && value !== undefined ? label(value) : t('duration.other'), icon: 'create-outline' },
  ];

  const parts = partiesDuree(draft);
  const stepper = (part: 'hours' | 'minutes', shown: string) => (
    <View style={styles.stepper}>
      <Text style={styles.stepperLabel}>{t(part === 'hours' ? 'duration.hoursLabel' : 'duration.minutesLabel')}</Text>
      <View style={styles.stepperRow}>
        <TouchableOpacity
          style={styles.stepButton}
          onPress={() => setDraft(current => pasDuree(current, part, -1))}
          accessibilityRole="button"
          accessibilityLabel={t('duration.less')}
          testID={`${testIDPrefix}-${part}-less`}
        >
          <Ionicons name="remove" size={22} color={palette.texte.principal} />
        </TouchableOpacity>
        <Text style={styles.stepValue}>{shown}</Text>
        <TouchableOpacity
          style={styles.stepButton}
          onPress={() => setDraft(current => pasDuree(current, part, 1))}
          accessibilityRole="button"
          accessibilityLabel={t('duration.more')}
          testID={`${testIDPrefix}-${part}-more`}
        >
          <Ionicons name="add" size={22} color={palette.texte.principal} />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View>
      <FieldLabel label={t('taskNew.durationHeader')} hint={hint} />
      <ChoiceChips
        options={options}
        value={custom ? OTHER : value}
        onChange={next => {
          if (next === OTHER) {
            setDraft(value ?? 90);
            setOpen(true);
          } else onChange(next);
        }}
        accent={accent}
        testIDPrefix={testIDPrefix}
      />
      <GlassDialog visible={open} onDismiss={() => setOpen(false)} testID={`${testIDPrefix}-other`}>
        <Text style={styles.title} accessibilityRole="header">{t('taskNew.durationHeader')}</Text>
        <View style={styles.steppers}>
          {stepper('hours', String(parts.heures))}
          {stepper('minutes', String(parts.minutes).padStart(2, '0'))}
        </View>
        <Text style={styles.total}>{draft > 0 ? label(draft) : t('form.none')}</Text>
        <Text style={styles.note}>{t('duration.longer')}</Text>
        <View style={styles.actions}>
          <Button label={t('common.cancel')} onPress={() => setOpen(false)} variant="secondary" style={styles.action} />
          <Button
            label={t('soundSettings.choose')}
            onPress={() => {
              onChange(draft > 0 ? draft : undefined);
              setOpen(false);
            }}
            style={styles.action}
            testID={`${testIDPrefix}-other-choose`}
          />
        </View>
      </GlassDialog>
    </View>
  );
}

function makeStyles(theme: PaletteTheme) {
  return StyleSheet.create({
    title: { ...Typographie.titreMoyen, color: theme.texte.principal, marginBottom: Espacement.md },
    steppers: { flexDirection: 'row', gap: Espacement.md },
    stepper: { flex: 1, alignItems: 'center', gap: Espacement.xs },
    stepperLabel: { ...Typographie.corpsMoyen, color: theme.texte.variante },
    stepperRow: { flexDirection: 'row', alignItems: 'center', gap: Espacement.sm },
    stepButton: {
      width: 48,
      height: 48,
      borderRadius: 24,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: theme.contour.variante,
    },
    stepValue: { fontSize: 28, fontWeight: '600', minWidth: 44, textAlign: 'center', color: theme.texte.principal, fontVariant: ['tabular-nums'] },
    total: { ...Typographie.corpsGrand, textAlign: 'center', color: theme.principal.defaut, marginTop: Espacement.md },
    note: { ...Typographie.corpsMoyen, textAlign: 'center', color: theme.texte.variante, marginTop: Espacement.xs, marginBottom: Espacement.md },
    actions: { flexDirection: 'row', gap: Espacement.sm },
    action: { flex: 1 },
  });
}
