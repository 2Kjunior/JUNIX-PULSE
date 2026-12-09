/**
 * Bilan : the review of today or of this week. Tasks done, reminders done and missed, habits
 * kept, the best day; Pulse sums it up in one sentence. The daily recap notification opens it
 * on the day, so the recap can always be read again.
 */

import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ErrorState, LoadingState } from '@/components/feedback/States';
import { GlowCard } from '@/components/ui/GlowCard';
import { Rayon, Espacement, Typographie } from '@/constants/theme';
import type { PaletteTheme } from '@/constants/palettes';
import type { MascotMood } from '@/domain/rules/mascot-mood-rules';
import {
  statsRevue,
  PeriodeRevue,
  StatsRevue,
  TonRevue,
  joursRevue,
  tonRevue,
} from '@/domain/rules/regles-revue';
import { PulseMascot } from '@/features/mascot/PulseMascot';
import { useTheme } from '@/hooks/use-theme';
import { useStylesDuTheme } from '@/hooks/use-styles-du-theme';
import { MessageKey, useDateLocale, useT } from '@/i18n';
import { HabitRepository } from '@/repositories/habit-repository';
import { ReminderRepository } from '@/repositories/reminder-repository';
import { TaskRepository } from '@/repositories/task-repository';

const TONE_MOOD: Record<TonRevue, MascotMood> = { great: 'party', good: 'happy', light: 'calm', empty: 'calm' };
const TONE_TEXT: Record<PeriodeRevue, Record<TonRevue, MessageKey>> = {
  day: { great: 'review.day.great', good: 'review.day.good', light: 'review.day.light', empty: 'review.day.empty' },
  week: { great: 'review.week.great', good: 'review.week.good', light: 'review.week.light', empty: 'review.week.empty' },
};

async function loadStats(period: PeriodeRevue): Promise<StatsRevue> {
  const days = joursRevue(period, new Date());
  const [tasks, reminders, habits] = await Promise.all([
    // All of them: a task done today from the Inbox, or planned for another day, counts today
    TaskRepository.findAll(),
    ReminderRepository.findAll(),
    HabitRepository.findAllActive(),
  ]);
  const completions = await Promise.all(habits.map(habit => HabitRepository.getCompletions(habit.id)));
  return statsRevue({
    days,
    taches: tasks,
    rappels: reminders,
    habitudes: habits.map((habit, index) => ({
      id: habit.id,
      title: habit.title,
      datesFaites: completions[index].map(completion => completion.completedDate),
    })),
  });
}

export default function ReviewScreen() {
  const t = useT();
  const dateLocale = useDateLocale();
  const insets = useSafeAreaInsets();
  const { palette } = useTheme();
  const styles = useStylesDuTheme(makeReviewStyles);
  const params = useLocalSearchParams<{ period?: string }>();
  const [period, setPeriod] = useState<PeriodeRevue>(params.period === 'week' ? 'week' : 'day');
  const [stats, setStats] = useState<StatsRevue | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setError(null);
      setStats(await loadStats(period));
    } catch (e) {
      setError(e instanceof Error ? e.message : t('common.loadError'));
    }
  }, [period, t]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load])
  );

  const tone = stats ? tonRevue(stats) : 'empty';

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + Espacement.md }]}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel={t('common.back')}
        >
          <Ionicons name="arrow-back" size={24} color={palette.texte.principal} />
        </TouchableOpacity>
        <Text style={styles.headerTitle} accessibilityRole="header">
          {t('review.title')}
        </Text>
        <View style={styles.backBtn} />
      </View>

      <View style={styles.segment} accessibilityRole="tablist">
        {(['day', 'week'] as const).map(value => {
          const active = period === value;
          return (
            <TouchableOpacity
              key={value}
              style={[styles.segmentBtn, active && styles.segmentBtnActive]}
              onPress={() => {
                setStats(null);
                setPeriod(value);
              }}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              testID={`review-period-${value}`}
            >
              <Text style={[styles.segmentText, active && styles.segmentTextActive]}>
                {t(value === 'day' ? 'review.today' : 'review.thisWeek')}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {error ? (
        <ErrorState message={error} onRetry={load} />
      ) : !stats ? (
        <LoadingState />
      ) : (
        <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 60 }]}>
          <View style={styles.hero}>
            <PulseMascot mood={TONE_MOOD[tone]} size={72} />
            <Text style={styles.heroText}>{t(TONE_TEXT[period][tone])}</Text>
          </View>

          <GlowCard index={0} tone="primary" intensity="soft" accessibilityLabel={t('review.tasks')}>
            <View style={styles.cardRow}>
              <Ionicons name="checkbox-outline" size={22} color={palette.principal.defaut} />
              <View style={styles.cardBody}>
                <Text style={styles.cardLabel}>{t('review.tasks')}</Text>
                <Text style={styles.cardValue}>
                  {t('review.tasksValue', { done: stats.tachesFaites, total: stats.tachesTotal })}
                </Text>
                {stats.tauxReussite !== null && (
                  <View style={styles.bar} accessibilityLabel={t('review.rate', { rate: stats.tauxReussite })}>
                    <View style={[styles.barFill, { width: `${stats.tauxReussite}%` }]} />
                  </View>
                )}
              </View>
            </View>
          </GlowCard>

          <GlowCard index={1} tone="attention" intensity="soft" accessibilityLabel={t('review.reminders')}>
            <View style={styles.cardRow}>
              <Ionicons name="notifications-outline" size={22} color={palette.priorite.HIGH} />
              <View style={styles.cardBody}>
                <Text style={styles.cardLabel}>{t('review.reminders')}</Text>
                <Text style={styles.cardValue}>
                  {t('review.remindersValue', { done: stats.rappelsFaits, missed: stats.rappelsManques })}
                </Text>
              </View>
            </View>
          </GlowCard>

          <GlowCard index={2} tone="success" intensity="soft" accessibilityLabel={t('review.habits')}>
            <View style={styles.cardRow}>
              <Ionicons name="repeat-outline" size={22} color={palette.succes.defaut} />
              <View style={styles.cardBody}>
                <Text style={styles.cardLabel}>{t('review.habits')}</Text>
                <Text style={styles.cardValue}>{t('review.habitsValue', { count: stats.habitudesCochees })}</Text>
                {stats.meilleureHabitude && (
                  <Text style={styles.cardHint}>
                    {t('review.bestHabit', { title: stats.meilleureHabitude.title, count: stats.meilleureHabitude.nombre })}
                  </Text>
                )}
              </View>
            </View>
          </GlowCard>

          {period === 'week' && stats.meilleurJour && (
            <GlowCard index={3} tone="info" intensity="soft" accessibilityLabel={t('review.bestDayLabel')}>
              <View style={styles.cardRow}>
                <Ionicons name="trophy-outline" size={22} color={palette.tertiaire.defaut} />
                <View style={styles.cardBody}>
                  <Text style={styles.cardLabel}>{t('review.bestDayLabel')}</Text>
                  <Text style={styles.cardValue}>
                    {t('review.bestDay', {
                      day: format(stats.meilleurJour.date, 'EEEE', { locale: dateLocale }),
                      count: stats.meilleurJour.faites,
                    })}
                  </Text>
                </View>
              </View>
            </GlowCard>
          )}
        </ScrollView>
      )}
    </View>
  );
}

const makeReviewStyles = (theme: PaletteTheme) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.surface.base },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: Espacement.lg,
      paddingBottom: Espacement.md,
    },
    backBtn: { padding: Espacement.xs, minWidth: 44, minHeight: 44, justifyContent: 'center' },
    headerTitle: {
      ...Typographie.titreGrand,
      color: theme.texte.principal,
      flex: 1,
      textAlign: 'center',
    },
    segment: {
      flexDirection: 'row',
      marginHorizontal: Espacement.lg,
      padding: 4,
      borderRadius: Rayon.md,
      borderWidth: 1,
      borderColor: theme.verre.controle.borderColor,
      backgroundColor: theme.verre.controle.backgroundColor,
    },
    segmentBtn: {
      flex: 1,
      minHeight: 44,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: Rayon.sm,
    },
    segmentBtnActive: { backgroundColor: theme.principal.defaut },
    segmentText: { ...Typographie.etiquetteMoyenne, color: theme.texte.variante },
    segmentTextActive: { color: theme.principal.texteSur, fontWeight: '700' },
    content: { padding: Espacement.lg, gap: Espacement.md },
    hero: { alignItems: 'center', gap: Espacement.sm, marginBottom: Espacement.sm },
    heroText: {
      ...Typographie.corpsGrand,
      color: theme.texte.principal,
      textAlign: 'center',
    },
    cardRow: { flexDirection: 'row', alignItems: 'flex-start', gap: Espacement.md },
    cardBody: { flex: 1, gap: 4 },
    cardLabel: { ...Typographie.etiquetteMoyenne, color: theme.texte.variante },
    cardValue: { ...Typographie.titreMoyen, color: theme.texte.principal },
    cardHint: { ...Typographie.corpsPetit, color: theme.texte.variante },
    bar: {
      height: 6,
      borderRadius: Rayon.plein,
      backgroundColor: theme.contour.variante,
      overflow: 'hidden',
      marginTop: 6,
    },
    barFill: { height: '100%', borderRadius: Rayon.plein, backgroundColor: theme.principal.defaut },
  });
