/**
 * Écran de Détail d'une Habitude.
 * Affiche le streak courant, le meilleur streak, l'historique récent (14 jours),
 * permet de mettre l'habitude en pause ou d'annuler une pause, et de la supprimer.
 */
import { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { GlassAlert } from '@/components/feedback/GlassAlert';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { format, subDays, isSameDay } from 'date-fns';

import { HabitUseCases, HabitStats } from '@/use-cases/habit-use-cases';
import { HabitReminderField } from '@/features/habits/HabitReminderField';
import { useEtatAppli } from '@/store/etat-appli';
import {
  Espacement,
  Rayon,
  Typographie,
} from '@/constants/theme';
import type { PaletteTheme } from '@/constants/palettes';
import { useTheme } from '@/hooks/use-theme';
import { useStylesDuTheme } from '@/hooks/use-styles-du-theme';
import { LoadingState, ErrorState } from '@/components/feedback/States';
import { GlowCard } from '@/components/ui/GlowCard';
import { useDateLocale, useT } from '@/i18n';

export default function HabitDetailScreen() {
  const t = useT();
  const dateLocale = useDateLocale();
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { afficherBandeau } = useEtatAppli();
  const { palette } = useTheme();
  const styles = useStylesDuTheme(makeHabitDetailStyles);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [stats, setStats] = useState<HabitStats | null>(null);

  const loadData = useCallback(async () => {
    if (!id) return;
    try {
      setError('');
      const data = await HabitUseCases.getHabitWithStats(id);
      if (!data) {
        setError(t('habitDetail.notFound'));
        return;
      }
      setStats(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : t('habitDetail.loadError'));
    } finally {
      setLoading(false);
    }
  }, [id, t]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleToggleDay = async (dateStr: string) => {
    if (!id) return;
    try {
      await HabitUseCases.toggleHabitCompletion(id, dateStr);
      loadData();
    } catch (e) {
      GlassAlert.alert(t('common.error'), e instanceof Error ? e.message : t('common.genericError'));
    }
  };

  const handlePause = async () => {
    if (!id || !stats) return;
    const todayStr = format(new Date(), 'yyyy-MM-dd');

    GlassAlert.alert(
      t('habitDetail.pause'),
      t('habitDetail.pauseBody'),
      [
        { text: t('form.cancel'), style: 'cancel' },
        {
          text: t('habitDetail.pause'),
          style: 'default',
          onPress: async () => {
            await HabitUseCases.pauseHabit(id, todayStr, undefined, 'Pause utilisateur');
            afficherBandeau(t('habitDetail.paused'));
            loadData();
          },
        },
      ]
    );
  };

  const handleResume = async () => {
    if (!id) return;
    try {
      await HabitUseCases.resumeHabit(id);
      afficherBandeau(t('habitDetail.resumed'));
      loadData();
    } catch (e) {
      GlassAlert.alert(t('common.error'), e instanceof Error ? e.message : t('common.genericError'));
    }
  };

  const handleDelete = async () => {
    if (!id || !stats) return;
    const result = await HabitUseCases.deleteHabit(id);
    afficherBandeau(t('habitDetail.deleted'), {
      libelleAction: t('common.undo30'),
      surAction: async () => {
        await result.undo();
        loadData();
      },
      dureeMs: 30000,
    });
    router.back();
  };

  if (loading) {
    return <LoadingState message={t('habitDetail.loading')} />;
  }

  if (error || !stats) {
    return <ErrorState message={error || t('habitDetail.missing')} onRetry={loadData} />;
  }

  // Générer les 14 derniers jours pour le calendrier
  const last14Days = Array.from({ length: 14 }).map((_, idx) => {
    const day = subDays(new Date(), 13 - idx);
    const dateStr = format(day, 'yyyy-MM-dd');
    const isCompleted = stats.completions.some(c => c.completedDate === dateStr);
    return {
      date: day,
      dateStr,
      dayLabel: format(day, 'dd', { locale: dateLocale }),
      weekDayLabel: format(day, 'EEEEEE', { locale: dateLocale }),
      isToday: isSameDay(day, new Date()),
      isCompleted,
    };
  });

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + Espacement.md }]}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel={t('common.back')}
        >
          <Ionicons name="arrow-back" size={24} color={palette.texte.principal} />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1} accessibilityRole="header">
          {stats.habit.title}
        </Text>
        <TouchableOpacity
          style={styles.deleteBtn}
          onPress={handleDelete}
          accessibilityRole="button"
          accessibilityLabel={t('a11y.deleteHabit')}
        >
          <Ionicons name="trash-outline" size={22} color={palette.erreur.defaut} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* En-tête statut */}
        <View style={styles.topCardSpacing}>
        <GlowCard tone="neutral" size="hero">
          <Text style={styles.title}>{stats.habit.title}</Text>
          {stats.habit.description ? (
            <Text style={styles.desc}>{stats.habit.description}</Text>
          ) : null}

          <View style={styles.badgeRow}>
            <View style={styles.statusBadge}>
              <Text style={styles.statusText}>
                {stats.habit.status === 'PAUSED' ? t('habitDetail.statusPaused') : t('habitDetail.statusActive')}
              </Text>
            </View>
            <Text style={styles.freqTag}>
              {stats.habit.frequency === 'DAILY' ? t('habitDetail.daily') : t('habitNew.weekly')}
            </Text>
          </View>
        </GlowCard>
        </View>

        {/* Statistiques Streaks */}
        <View style={styles.streakGrid}>
          <GlowCard tone="neutral" style={{ flex: 1 }}>
            <View style={styles.streakBoxInner}>
              <Ionicons name="flame" size={28} color="#FF9800" />
              <Text style={styles.streakVal}>{stats.currentStreak}</Text>
              <Text style={styles.streakLabel}>{t('habitDetail.currentStreak')}</Text>
            </View>
          </GlowCard>

          <GlowCard tone="neutral" style={{ flex: 1 }}>
            <View style={styles.streakBoxInner}>
              <Ionicons name="trophy" size={28} color={palette.principal.defaut} />
              <Text style={styles.streakVal}>{stats.bestStreak}</Text>
              <Text style={styles.streakLabel}>{t('habitDetail.bestStreak')}</Text>
            </View>
          </GlowCard>
        </View>

        {/* Historique 14 derniers jours */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle} accessibilityRole="header">{t('habitDetail.history')}</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.historyRow}>
            {last14Days.map(d => (
              <TouchableOpacity
                key={d.dateStr}
                style={[
                  styles.dayCard,
                  d.isToday && styles.dayCardToday,
                  d.isCompleted && styles.dayCardCompleted,
                ]}
                onPress={() => handleToggleDay(d.dateStr)}
              >
                <Text style={[styles.dayWeek, d.isCompleted && { color: palette.surface.base }]}>
                  {d.weekDayLabel}
                </Text>
                <Text style={[styles.dayNum, d.isCompleted && { color: palette.surface.base }]}>
                  {d.dayLabel}
                </Text>
                <Ionicons
                  name={d.isCompleted ? 'checkmark-circle' : 'ellipse-outline'}
                  size={18}
                  color={d.isCompleted ? palette.surface.base : palette.texte.desactive}
                  style={{ marginTop: 4 }}
                />
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Me le rappeler (fiche 019) */}
        <View style={{ marginBottom: Espacement.lg }}>
          <HabitReminderField
            value={stats.habit.reminderTime}
            onChange={async value => {
              await HabitUseCases.updateHabit({ id, reminderTime: value ?? '' });
              loadData();
            }}
          />
        </View>

        {/* Actions (Pause / Reprise) */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle} accessibilityRole="header">{t('habitDetail.manage')}</Text>
          {stats.habit.status === 'PAUSED' ? (
            <GlowCard tone="neutral" onPress={handleResume}>
              <View style={styles.actionRowInner}>
                <Ionicons name="play" size={22} color={palette.principal.defaut} />
                <View style={styles.actionTextCol}>
                  <Text style={styles.actionTitle}>{t('habitDetail.resume')}</Text>
                  <Text style={styles.actionDesc}>{t('habitDetail.resumeDesc')}</Text>
                </View>
              </View>
            </GlowCard>
          ) : (
            <GlowCard tone="neutral" onPress={handlePause}>
              <View style={styles.actionRowInner}>
                <Ionicons name="pause" size={22} color="#FF9800" />
                <View style={styles.actionTextCol}>
                  <Text style={styles.actionTitle}>{t('habitDetail.pause')}</Text>
                  <Text style={styles.actionDesc}>{t('habitDetail.pauseDesc')}</Text>
                </View>
              </View>
            </GlowCard>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const makeHabitDetailStyles = (theme: PaletteTheme) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.surface.base },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: Espacement.lg,
      paddingBottom: Espacement.md,
      backgroundColor: theme.surface.conteneur,
      borderBottomWidth: 1,
      borderBottomColor: theme.contour.variante,
    },
    backBtn: { padding: Espacement.xs, minHeight: 48, justifyContent: 'center' },
    headerTitle: {
      ...Typographie.titreGrand,
      color: theme.texte.principal,
      flex: 1,
      textAlign: 'center',
      marginHorizontal: Espacement.sm,
    },
    deleteBtn: { padding: Espacement.xs, minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
    content: { padding: Espacement.lg, paddingBottom: 60 },
    topCardSpacing: {
      marginBottom: Espacement.lg,
    },
    title: { ...Typographie.enteteMoyen, color: theme.texte.principal },
    desc: { ...Typographie.corpsMoyen, color: theme.texte.variante, marginTop: Espacement.xs },
    badgeRow: { flexDirection: 'row', gap: Espacement.sm, marginTop: Espacement.md },
    statusBadge: {
      backgroundColor: theme.surface.haut,
      paddingHorizontal: Espacement.md,
      paddingVertical: 4,
      borderRadius: Rayon.plein,
    },
    statusText: { ...Typographie.etiquetteMoyenne, color: theme.texte.principal },
    freqTag: {
      ...Typographie.etiquetteMoyenne,
      color: theme.texte.variante,
      paddingHorizontal: Espacement.md,
      paddingVertical: 4,
      borderRadius: Rayon.plein,
      borderWidth: 1,
      borderColor: theme.contour.variante,
    },
    streakGrid: { flexDirection: 'row', gap: Espacement.md, marginBottom: Espacement.xl },
    streakBoxInner: {
      alignItems: 'center',
    },
    streakVal: { ...Typographie.enteteGrand, color: theme.texte.principal, marginTop: 4 },
    streakLabel: { ...Typographie.corpsPetit, color: theme.texte.variante, marginTop: 2, textAlign: 'center' },
    section: { marginBottom: Espacement.xl },
    sectionTitle: { ...Typographie.titreMoyen, color: theme.texte.principal, marginBottom: Espacement.md },
    historyRow: { flexDirection: 'row', paddingVertical: Espacement.xs },
    dayCard: {
      width: 48,
      height: 76,
      borderRadius: Rayon.md,
      backgroundColor: theme.surface.conteneur,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: Espacement.xs,
      borderWidth: 1,
      borderColor: theme.contour.variante,
    },
    dayCardToday: { borderColor: theme.principal.defaut, borderWidth: 2 },
    dayCardCompleted: { backgroundColor: theme.principal.defaut, borderColor: theme.principal.defaut },
    dayWeek: { ...Typographie.etiquettePetite, color: theme.texte.variante, textTransform: 'uppercase' },
    dayNum: { ...Typographie.titreMoyen, color: theme.texte.principal, marginTop: 2 },
    actionRowInner: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Espacement.md,
    },
    actionTextCol: { flex: 1 },
    actionTitle: { ...Typographie.titreMoyen, color: theme.texte.principal },
    actionDesc: { ...Typographie.corpsPetit, color: theme.texte.variante, marginTop: 2 },
  });
