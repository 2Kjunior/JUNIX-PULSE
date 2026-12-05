/**
 * "Remind me" on a habit (sheet 019): a switch and the time it rings, every day it is still due.
 */

import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import DateTimePickerModal from 'react-native-modal-datetime-picker';

import { SwitchRow } from '@/components/create/form/FormBricks';
import { Espacement, Typographie } from '@/constants/theme';
import { parseReminderTime } from '@/domain/rules/habit-notification-rules';
import { useTheme } from '@/hooks/use-theme';
import { useLanguage, useT } from '@/i18n';

const pad = (value: number) => String(value).padStart(2, '0');
const DEFAULT_TIME = '08:00';

export function HabitReminderField({ value, onChange }: { value?: string; onChange: (value: string | undefined) => void }) {
  const t = useT();
  const language = useLanguage();
  const { palette } = useTheme();
  const [picking, setPicking] = useState(false);
  const time = parseReminderTime(value) ?? parseReminderTime(DEFAULT_TIME)!;

  return (
    <View style={{ gap: Espacement.xs, marginTop: Espacement.sm }} testID="habit-reminder">
      <SwitchRow
        label={t('habitReminder.label')}
        hint={t('habitReminder.hint')}
        value={Boolean(value)}
        onChange={on => onChange(on ? (value ?? DEFAULT_TIME) : undefined)}
        accent={palette.principal.defaut}
        testID="habit-reminder-switch"
      />
      {value ? (
        <TouchableOpacity
          onPress={() => setPicking(true)}
          accessibilityRole="button"
          accessibilityLabel={t('habitReminder.at', { time: value })}
          testID="habit-reminder-time"
          style={{ minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: Espacement.sm }}
        >
          <Ionicons name="time-outline" size={18} color={palette.principal.defaut} />
          <Text style={{ ...Typographie.corpsGrand, color: palette.texte.principal }}>{t('habitReminder.at', { time: value })}</Text>
          <Ionicons name="chevron-forward" size={16} color={palette.texte.variante} />
        </TouchableOpacity>
      ) : null}
      <DateTimePickerModal
        isVisible={picking}
        mode="time"
        date={new Date(2000, 0, 1, time.hour, time.minute)}
        onConfirm={picked => {
          setPicking(false);
          onChange(`${pad(picked.getHours())}:${pad(picked.getMinutes())}`);
        }}
        onCancel={() => setPicking(false)}
        locale={language === 'fr' ? 'fr_FR' : 'en_US'}
      />
    </View>
  );
}
