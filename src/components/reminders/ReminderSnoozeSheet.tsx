/**
 * Bottom sheet de snooze d'un rappel — Référence R-06.
 * Extrait de reminders/[id].tsx : 6 options (4 raccourcis rapides,
 * "demain même heure", date personnalisée via DateTimePicker).
 */
import { View, Text, TouchableOpacity, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { format, addDays } from 'date-fns';
import DateTimePicker from '@react-native-community/datetimepicker';

import { Button } from '@/components/ui/Button';
import { SnoozeInput } from '@/use-cases/reminder-use-cases';
import { Espacement } from '@/constants/theme';
import { REPORTS_MINUTES } from '@/domain/rules/regles-rappels';
import { useTheme } from '@/hooks/use-theme';
import { useStylesDuTheme } from '@/hooks/use-styles-du-theme';
import { makeReminderDetailStyles } from '@/styles/reminders/reminder-detail-styles';
import { useDateLocale, useT } from '@/i18n';

type SnoozeSheetMode = 'hidden' | 'picker';

interface ReminderSnoozeSheetProps {
  scheduledAt: string;
  insetsBottom: number;
  snoozeSheet: SnoozeSheetMode;
  customDate: Date;
  onSnoozeSheetChange: (mode: SnoozeSheetMode) => void;
  onCustomDateChange: (date: Date) => void;
  onClose: () => void;
  onSnooze: (input: SnoozeInput) => void;
}

export function ReminderSnoozeSheet({
  scheduledAt,
  insetsBottom,
  snoozeSheet,
  customDate,
  onSnoozeSheetChange,
  onCustomDateChange,
  onClose,
  onSnooze,
}: ReminderSnoozeSheetProps) {
  const t = useT();
  const dateLocale = useDateLocale();
  const { theme } = useTheme();
  const styles = useStylesDuTheme(makeReminderDetailStyles);

  return (
    <View style={styles.snoozeOverlay}>
      <TouchableOpacity
        style={styles.snoozeBackdrop}
        onPress={onClose}
        accessibilityRole="button"
        accessibilityLabel={t('common.close')}
      />
      <View style={[styles.snoozeSheet, { paddingBottom: insetsBottom + Espacement.lg }]}>
        <View style={styles.sheetHandle} />
        <Text style={styles.snoozeTitle} accessibilityRole="header">{t('snooze.title')}</Text>

        {/* 4 durées rapides en grille de chips (R-06) */}
        <Text style={styles.snoozeSubtitle}>{t('snooze.shortcuts')}</Text>
        <View style={styles.snoozeGrid}>
          {REPORTS_MINUTES.map(minutes => (
            <TouchableOpacity
              key={minutes}
              style={styles.snoozeTile}
              onPress={() => onSnooze({ kind: 'quick', minutes })}
              activeOpacity={0.7}
            >
              <Ionicons name="timer-outline" size={16} color={theme.tertiaire.defaut} />
              <Text style={styles.snoozeTileText}>
                {minutes < 60 ? `${minutes} min` : `${minutes / 60}h`}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* 2 options pleine largeur (R-06) */}
        <View style={styles.snoozeFullOptions}>
          {/* Demain même heure */}
          <TouchableOpacity
            style={styles.snoozeFullOption}
            onPress={() => onSnooze({ kind: 'tomorrow' })}
            activeOpacity={0.7}
          >
            <View style={styles.snoozeOptionLeft}>
              <Ionicons name="sunny-outline" size={18} color={theme.priorite.HIGH} />
              <View>
                <Text style={styles.snoozeOptionLabel}>{t('snooze.tomorrow')}</Text>
                <Text style={styles.snoozeOptionHint}>
                  {format(addDays(new Date(scheduledAt), 1), t('snooze.tomorrowFormat'), {
                    locale: dateLocale,
                  })}
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={16} color={theme.texte.desactive} />
          </TouchableOpacity>

          {/* Date personnalisée */}
          <TouchableOpacity
            style={styles.snoozeFullOption}
            onPress={() => {
              onSnoozeSheetChange('picker');
              onCustomDateChange(new Date());
            }}
            activeOpacity={0.7}
          >
            <View style={styles.snoozeOptionLeft}>
              <Ionicons name="calendar-outline" size={18} color={theme.principal.defaut} />
              <Text style={styles.snoozeOptionLabel}>{t('snooze.pick')}</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={theme.texte.desactive} />
          </TouchableOpacity>
        </View>

        {/* DateTimePicker sélecteur */}
        {snoozeSheet === 'picker' && (
          <DateTimePicker
            value={customDate}
            mode="datetime"
            display={Platform.OS === 'ios' ? 'inline' : 'default'}
            minimumDate={new Date()}
            onChange={(_event, date) => {
              if (!date) {
                onSnoozeSheetChange('hidden');
                return;
              }
              onCustomDateChange(date);
              if (Platform.OS === 'android') {
                onSnoozeSheetChange('hidden');
                onSnooze({ kind: 'custom', until: date });
              }
            }}
          />
        )}

        {/* Bouton de confirmation sur iOS */}
        {snoozeSheet === 'picker' && Platform.OS === 'ios' && (
          <Button
            label={t('snooze.confirm')}
            onPress={() => {
              onSnoozeSheetChange('hidden');
              onSnooze({ kind: 'custom', until: customDate });
            }}
          />
        )}
      </View>
    </View>
  );
}
