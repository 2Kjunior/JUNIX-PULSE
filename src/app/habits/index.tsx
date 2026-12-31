/**
 * Liste des Habitudes — Suivi quotidien & Streaks.
 * Permet de valider rapidement une habitude aujourd'hui,
 * de voir les séries en cours (streaks) et de gérer les pauses.
 * Respect strict du design Midnight, zéro emoji, dégradé unique sur le FAB.
 *
 * Swipe gauche sur une carte active → boutons Modifier / Supprimer (LiquidGlass).
 */

import { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { GlassAlert } from '@/components/feedback/GlassAlert';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { HabitUseCases, HabitStats } from '@/use-cases/habit-use-cases';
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
import { GlassFloatingActionButton } from '@/components/ui/GlassFloatingActionButton';
import { SwipeableItem, makeStandardRightActions } from '@/components/ui/SwipeableItem';
import { CardMenuButton } from '@/components/ui/CardMenu';
import { useGestureTip } from '@/features/mascot/GestureTip';
import { useT } from '@/i18n';

const COLOR_PRESETS: Record<string, string> = {
  green: '#4CAF50',
  orange: '#FF9800',
  purple: '#9C27B0',
  cyan: '#00BCD4',
};

function resolveHabitColor(colorKey: string | undefined | null, palette: PaletteTheme): string {
  if (!colorKey) return palette.tertiaire.defaut;
  if (colorKey === 'primary') return palette.principal.defaut;
  if (colorKey === 'tertiary') return palette.tertiaire.defaut;
  return COLOR_PRESETS[colorKey] || colorKey;
}

export default function HabitsListScreen({ embedded = false }: { embedded?: boolean } = {}) {
  const t = useT();
  const insets = useSafeAreaInsets();
  const { afficherBandeau } = useEtatAppli();
  const { palette } = useTheme();
  const styles = useStylesDuTheme(makeHabitsStyles);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [statsList, setStatsList] = useState<HabitStats[]>([]);
  // The swipe tip, once, when the list has two habits or more (sheet 024)
  const swipeTip = useGestureTip('swipe', statsList.filter(s => s.habit.status === 'ACTIVE').length);

  const loadData = useCallback(async () => {
    try {
      setError('');
      const data = await HabitUseCases.getAllHabitsWithStats();
      setStatsList(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : t('habits.loadError'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [t]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const handleToggleToday = async (item: HabitStats) => {
    try {
      const nowCompleted = await HabitUseCases.toggleHabitCompletion(item.habit.id);
      afficherBandeau(
        nowCompleted
          ? t('home.habits.checked', { title: item.habit.title })
          : t('home.habits.unchecked', { title: item.habit.title })
      );
      loadData();
    } catch (e) {
      GlassAlert.alert(t('common.error'), e instanceof Error ? e.message : t('home.habits.error'));
    }
  };

  const handleDelete = (habitId: string, title: string) => {
    GlassAlert.alert(
      t('habits.deleteTitle'),
      t('habits.deleteBody', { title }),
      [
        { text: t('form.cancel'), style: 'cancel' },
        {
          text: t('common.delete'),
          style: 'destructive',
          onPress: async () => {
            try {
              const result = await HabitUseCases.deleteHabit(habitId);
              setStatsList(prev => prev.filter(s => s.habit.id !== habitId));
              afficherBandeau(t('habits.deletedNamed', { title }), {
                libelleAction: t('taskDetail.undo'),
                surAction: async () => {
                  await result.undo();
                  loadData();
                },
                dureeMs: 5_000,
              });
            } catch (e) {
              GlassAlert.alert(t('common.error'), e instanceof Error ? e.message : t('habits.deleteError'));
            }
          },
        },
      ]
    );
  };

  const handleResume = async (habitId: string, title: string) => {
    try {
      await HabitUseCases.resumeHabit(habitId);
      afficherBandeau(t('habits.resumedNamed', { title }));
      loadData();
    } catch (e) {
      GlassAlert.alert(t('common.error'), e instanceof Error ? e.message : t('common.genericError'));
    }
  };

  if (loading) {
    return <LoadingState message={t('habits.loading')} />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={loadData} />;
  }

  const activeHabits = statsList.filter(s => s.habit.status === 'ACTIVE');
  const pausedHabits = statsList.filter(s => s.habit.status === 'PAUSED');

  return (
    <View style={styles.container}>
      {/* Header: hidden inside the Progrès page, which has its own (sheet 018) */}
      {!embedded && (
        <View style={[styles.header, { paddingTop: insets.top + Espacement.sm }]}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => router.back()}
            accessibilityLabel={t('common.back')}
          >
            <Ionicons name="arrow-back" size={24} color={palette.texte.principal} />
          </TouchableOpacity>
          <Text style={styles.headerTitle} accessibilityRole="header">{t('habits.title')}</Text>
          <View style={{ width: 40 }} />
        </View>
      )}

      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 88 }]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadData();
            }}
            tintColor={palette.principal.defaut}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Résumé rapide */}
        <View style={styles.summaryBar}>
          <GlowCard tone="neutral" style={{ flex: 1 }}>
            <View style={styles.summaryCardInner}>
              <Ionicons name="flame" size={24} color="#FF9800" />
              <Text style={styles.summaryVal}>
                {statsList.reduce((acc, curr) => acc + curr.currentStreak, 0)}
              </Text>
              <Text style={styles.summarySub}>{t('habits.cumulative')}</Text>
            </View>
          </GlowCard>
          <GlowCard tone="neutral" style={{ flex: 1 }}>
            <View style={styles.summaryCardInner}>
              <Ionicons name="checkmark-circle" size={24} color={palette.principal.defaut} />
              <Text style={styles.summaryVal}>
                {activeHabits.filter(s => s.completedToday).length} / {activeHabits.length}
              </Text>
              <Text style={styles.summarySub}>{t('habits.doneToday')}</Text>
            </View>
          </GlowCard>
        </View>

        {/* Section Habitudes Actives */}
        <Text style={styles.sectionTitle} accessibilityRole="header">
          {t('habits.active', { count: activeHabits.length })}
        </Text>

        {activeHabits.length === 0 ? (
          <GlowCard tone="neutral">
            <View style={styles.emptyContent}>
              <View style={styles.emptyIconCircle}>
                <Ionicons name="repeat-outline" size={32} color={palette.principal.defaut} />
              </View>
              <Text style={styles.emptyTitle}>{t('habits.emptyTitle')}</Text>
              <Text style={styles.emptyDescription}>
                {t('habits.emptyDesc')}
              </Text>
            </View>
          </GlowCard>
        ) : (
          activeHabits.map((item, index) => {
            const habitColor = resolveHabitColor(item.habit.color, palette);
            return (
              /* SwipeableItem : swipe gauche → Modifier + Supprimer (LiquidGlass) */
              <SwipeableItem
                key={item.habit.id}
                peek={swipeTip.peeking && index === 0}
                containerStyle={styles.swipeableContainer}
                rightActions={makeStandardRightActions({
                  palette,
                  onDelete: () => handleDelete(item.habit.id, item.habit.title),
                  onEdit: () => router.push(`/habits/${item.habit.id}`),
                })}
              >
                {/* tone="success" (soft) une fois cochée, sinon neutral — règle du spec.
                    La couleur personnalisée (habitColor) reste sur le cercle de coche
                    uniquement, pas sur la lueur de la carte. */}
                <GlowCard
                  tone={item.completedToday ? 'success' : 'neutral'}
                  intensity="soft"
                  onPress={() => router.push(`/habits/${item.habit.id}`)}
                  accessibilityLabel={`${item.habit.title}${item.completedToday ? t('habits.doneTodayA11y') : ''}`}
                >
                  <View style={styles.habitRow}>
                    <TouchableOpacity
                      style={[
                        styles.checkCircle,
                        { borderColor: habitColor },
                        item.completedToday && { backgroundColor: habitColor },
                      ]}
                      onPress={() => handleToggleToday(item)}
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked: item.completedToday }}
                      accessibilityLabel={t('a11y.habitDoneToday', { title: item.habit.title })}
                    >
                      <Ionicons
                        name="checkmark"
                        size={20}
                        color={item.completedToday ? palette.surface.base : 'transparent'}
                      />
                    </TouchableOpacity>

                    <View style={styles.habitInfo}>
                      <Text style={styles.habitTitle}>{item.habit.title}</Text>
                      {item.habit.description ? (
                        <Text style={styles.habitDesc} numberOfLines={1}>
                          {item.habit.description}
                        </Text>
                      ) : null}
                      <Text style={styles.habitFreq}>
                        {item.habit.frequency === 'DAILY'
                          ? t('habits.everyDay')
                          : t('habits.timesPerWeek', { count: item.habit.targetDaysPerWeek || 1 })}
                      </Text>
                    </View>

                    <View style={styles.streakBadge}>
                      <Ionicons name="flame" size={18} color="#FF9800" />
                      <Text style={styles.streakText}>{t('habits.streakDays', { days: item.currentStreak })}</Text>
                    </View>
                    <CardMenuButton title={item.habit.title} />
                  </View>
                </GlowCard>
              </SwipeableItem>
            );
          })
        )}

        {/* Section Habitudes en Pause */}
        {pausedHabits.length > 0 && (
          <>
            <Text style={[styles.sectionTitle, { marginTop: Espacement.xl }]} accessibilityRole="header">
              {t('habits.pausedCount', { count: pausedHabits.length })}
            </Text>
            {pausedHabits.map(item => (
              <GlowCard key={item.habit.id} tone="neutral">
                <View style={styles.pausedRow}>
                  <View style={styles.habitInfo}>
                    <Text style={[styles.habitTitle, { color: palette.texte.variante }]}>
                      {item.habit.title}
                    </Text>
                    <Text style={styles.pausedSub}>{t('habits.streakKept', { days: item.currentStreak })}</Text>
                  </View>
                  <TouchableOpacity
                    style={styles.resumeBtn}
                    onPress={() => handleResume(item.habit.id, item.habit.title)}
                    activeOpacity={0.7}
                  >
                    <Ionicons name="play" size={16} color={palette.principal.defaut} />
                    <Text style={styles.resumeText}>{t('habits.resume')}</Text>
                  </TouchableOpacity>
                </View>
              </GlowCard>
            ))}
          </>
        )}
      </ScrollView>

      {/* FAB 3D Glassmorphism */}
      <GlassFloatingActionButton
        label={t('habits.fab')}
        icon="repeat-outline"
        bottomOffset={insets.bottom + 16}
        onPress={() => router.push('/habits/new')}
      />
      {swipeTip.element}
    </View>
  );
}

const makeHabitsStyles = (theme: PaletteTheme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.surface.base,
    },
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
    backBtn: {
      padding: Espacement.xs,
      minHeight: 48,
      justifyContent: 'center',
    },
    headerTitle: {
      ...Typographie.titreGrand,
      color: theme.texte.principal,
      fontWeight: '700',
    },
    scrollContent: {
      padding: Espacement.lg,
    },
    summaryBar: {
      flexDirection: 'row',
      gap: Espacement.md,
      marginBottom: Espacement.xl,
    },
    summaryCardInner: {
      alignItems: 'center',
    },
    summaryVal: {
      ...Typographie.enteteMoyen,
      color: theme.texte.principal,
      marginTop: Espacement.xs,
      fontWeight: '700',
    },
    summarySub: {
      ...Typographie.corpsPetit,
      color: theme.texte.variante,
      marginTop: 2,
    },
    sectionTitle: {
      ...Typographie.titreMoyen,
      color: theme.texte.principal,
      marginBottom: Espacement.md,
      fontWeight: '600',
    },
    emptyContent: {
      alignItems: 'center',
      justifyContent: 'center',
      gap: Espacement.xs,
    },
    emptyIconCircle: {
      width: 60,
      height: 60,
      borderRadius: Rayon.plein,
      backgroundColor: theme.surface.haut,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: Espacement.xs,
    },
    emptyTitle: {
      ...Typographie.titreGrand,
      color: theme.texte.principal,
      fontWeight: '700',
    },
    emptyDescription: {
      ...Typographie.corpsMoyen,
      color: theme.texte.variante,
      textAlign: 'center',
    },
    /** Wrapper du SwipeableItem — fournit l'espacement vertical entre cartes */
    swipeableContainer: {
      marginBottom: Espacement.sm,
    },
    habitRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Espacement.md,
    },
    checkCircle: {
      width: 48,
      height: 48,
      borderRadius: Rayon.plein,
      borderWidth: 2,
      alignItems: 'center',
      justifyContent: 'center',
    },
    habitInfo: {
      flex: 1,
    },
    habitTitle: {
      ...Typographie.titreMoyen,
      color: theme.texte.principal,
      fontWeight: '600',
    },
    habitDesc: {
      ...Typographie.corpsPetit,
      color: theme.texte.variante,
      marginTop: 2,
    },
    habitFreq: {
      ...Typographie.etiquettePetite,
      color: theme.texte.desactive,
      marginTop: 4,
    },
    streakBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.surface.haut,
      paddingHorizontal: Espacement.md,
      paddingVertical: Espacement.xs,
      borderRadius: Rayon.plein,
      borderWidth: 1,
      borderColor: theme.contour.variante,
      gap: 4,
    },
    streakText: {
      ...Typographie.etiquetteGrande,
      color: theme.texte.principal,
      fontWeight: '700',
    },
    pausedRow: {
      flexDirection: 'row',
      alignItems: 'center',
      opacity: 0.8,
    },
    pausedSub: {
      ...Typographie.corpsPetit,
      color: theme.texte.variante,
      marginTop: 2,
    },
    resumeBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.principal.conteneur,
      paddingHorizontal: Espacement.md,
      paddingVertical: Espacement.sm,
      borderRadius: Rayon.md,
      gap: 4,
      minHeight: 48,
    },
    resumeText: {
      ...Typographie.etiquetteMoyenne,
      color: theme.principal.texteSurConteneur,
      fontWeight: '600',
    },
  });
