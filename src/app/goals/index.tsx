/**
 * Écran Liste des Objectifs — Suivi de progression.
 * BR-012 : Affiche les objectifs et calcule la progression en fonction des tâches associées.
 * Design Midnight, dégradé unique sur le FAB, zéro emoji.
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

import { GoalUseCases, GoalDetails } from '@/use-cases/goal-use-cases';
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

export default function GoalsListScreen({ embedded = false }: { embedded?: boolean } = {}) {
  const t = useT();
  const insets = useSafeAreaInsets();
  const { afficherBandeau } = useEtatAppli();
  const { palette } = useTheme();
  const styles = useStylesDuTheme(makeGoalsStyles);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [goalsList, setGoalsList] = useState<GoalDetails[]>([]);
  // The swipe tip, once, when the list has two goals or more (sheet 024)
  const swipeTip = useGestureTip('swipe', goalsList.filter(g => g.goal.status === 'ACTIVE').length);

  const loadData = useCallback(async () => {
    try {
      setError('');
      const data = await GoalUseCases.getAllGoalsWithDetails();
      setGoalsList(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : t('goals.loadError'));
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

  const handleDelete = (goalId: string, title: string) => {
    GlassAlert.alert(
      t('goals.deleteTitle'),
      t('goals.deleteBody', { title }),
      [
        { text: t('form.cancel'), style: 'cancel' },
        {
          text: t('common.delete'),
          style: 'destructive',
          onPress: async () => {
            try {
              const result = await GoalUseCases.deleteGoal(goalId);
              setGoalsList(prev => prev.filter(g => g.goal.id !== goalId));
              afficherBandeau(t('goals.deletedNamed', { title }), {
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

  if (loading) {
    return <LoadingState message={t('goals.loading')} />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={loadData} />;
  }

  const activeGoals = goalsList.filter(g => g.goal.status === 'ACTIVE');
  const completedGoals = goalsList.filter(g => g.goal.status === 'COMPLETED');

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
          <Text style={styles.headerTitle} accessibilityRole="header">{t('goals.title')}</Text>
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
        {/* Résumé */}
        <View style={styles.summaryBar}>
          <GlowCard tone="neutral" style={{ flex: 1 }}>
            <View style={styles.summaryCardInner}>
              <Ionicons name="flag" size={24} color={palette.principal.defaut} />
              <Text style={styles.summaryVal}>{activeGoals.length}</Text>
              <Text style={styles.summarySub}>{t('goals.activeLabel')}</Text>
            </View>
          </GlowCard>
          <GlowCard tone="neutral" style={{ flex: 1 }}>
            <View style={styles.summaryCardInner}>
              <Ionicons name="trophy" size={24} color={palette.succes.defaut} />
              <Text style={styles.summaryVal}>{completedGoals.length}</Text>
              <Text style={styles.summarySub}>{t('goals.reachedLabel')}</Text>
            </View>
          </GlowCard>
        </View>

        {/* Section En Cours */}
        <Text style={styles.sectionTitle} accessibilityRole="header">{t('goals.inProgress', { count: activeGoals.length })}</Text>

        {activeGoals.length === 0 ? (
          <GlowCard tone="neutral">
            <View style={styles.emptyContent}>
              <View style={styles.emptyIconCircle}>
                <Ionicons name="flag-outline" size={32} color={palette.principal.defaut} />
              </View>
              <Text style={styles.emptyTitle}>{t('goals.emptyTitle')}</Text>
              <Text style={styles.emptyDescription}>
                {t('goals.emptyDesc')}
              </Text>
            </View>
          </GlowCard>
        ) : (
          activeGoals.map((item, index) => (
            /* SwipeableItem : swipe gauche → Modifier + Supprimer (LiquidGlass) */
            <SwipeableItem
              key={item.goal.id}
              peek={swipeTip.peeking && index === 0}
              containerStyle={styles.swipeableContainer}
              rightActions={makeStandardRightActions({
                palette,
                onDelete: () => handleDelete(item.goal.id, item.goal.title),
                onEdit: () => router.push(`/goals/${item.goal.id}`),
              })}
            >
              <GlowCard
                tone={item.isOverdue ? 'urgent' : 'neutral'}
                intensity="soft"
                onPress={() => router.push(`/goals/${item.goal.id}`)}
                accessibilityLabel={`${item.goal.title}${item.isOverdue ? t('goals.overdueA11y') : ''}`}
              >
                <View style={styles.goalContent}>
                  <View style={styles.cardHeader}>
                    <Text style={styles.goalTitle}>{item.goal.title}</Text>
                    {item.isOverdue && (
                      <View style={styles.overdueBadge}>
                        <Text style={styles.overdueText}>{t('goals.overdueBadge')}</Text>
                      </View>
                    )}
                    <CardMenuButton title={item.goal.title} />
                  </View>

                  {item.goal.description ? (
                    <Text style={styles.goalDesc} numberOfLines={2}>
                      {item.goal.description}
                    </Text>
                  ) : null}

                  {/* Barre de progression */}
                  <View style={styles.progressSection}>
                    <View style={styles.progressHeader}>
                      <Text style={styles.progressLabel}>
                        {item.progress !== null
                          ? t('goals.progressTasks', { percent: item.progress, done: item.associatedTasks.filter(task => task.status === 'COMPLETED').length, total: item.associatedTasks.length })
                          : t('goals.noTasks')}
                      </Text>
                      {item.daysLeft !== null && (
                        <Text
                          style={[
                            styles.deadlineText,
                            item.isOverdue && { color: palette.erreur.defaut },
                          ]}
                        >
                          {item.daysLeft < 0
                            ? t('goals.late', { days: Math.abs(item.daysLeft) })
                            : t('goals.daysLeft', { days: item.daysLeft })}
                        </Text>
                      )}
                    </View>

                    <View style={styles.track}>
                      <View
                        style={[
                          styles.fill,
                          {
                            width: `${item.progress ?? 0}%`,
                            backgroundColor: item.isOverdue
                              ? palette.erreur.defaut
                              : palette.principal.defaut,
                          },
                        ]}
                      />
                    </View>
                  </View>
                </View>
              </GlowCard>
            </SwipeableItem>
          ))
        )}

        {/* Section Objectifs Atteints */}
        {completedGoals.length > 0 && (
          <>
            <Text style={[styles.sectionTitle, { marginTop: Espacement.xl }]} accessibilityRole="header">
              {t('goals.reachedCount', { count: completedGoals.length })}
            </Text>
            {completedGoals.map(item => (
              <GlowCard
                key={item.goal.id}
                tone="success"
                intensity="soft"
                style={{ opacity: 0.85, marginBottom: Espacement.sm }}
                onPress={() => router.push(`/goals/${item.goal.id}`)}
                accessibilityLabel={`${item.goal.title}${t('goals.reachedA11y')}`}
              >
                <View style={styles.goalContent}>
                  <View style={styles.cardHeader}>
                    <Text style={styles.goalTitle}>{item.goal.title}</Text>
                    <View style={styles.completedBadge}>
                      <Ionicons name="checkmark-circle" size={14} color={palette.succes.defaut} />
                      <Text style={styles.completedText}>{t('goals.reachedBadge')}</Text>
                    </View>
                  </View>

                  {item.goal.description ? (
                    <Text style={styles.goalDesc} numberOfLines={1}>
                      {item.goal.description}
                    </Text>
                  ) : null}
                </View>
              </GlowCard>
            ))}
          </>
        )}
      </ScrollView>

      {/* FAB 3D Glassmorphism */}
      <GlassFloatingActionButton
        label={t('goals.fab')}
        icon="flag-outline"
        bottomOffset={insets.bottom + 16}
        onPress={() => router.push('/goals/new')}
      />
      {swipeTip.element}
    </View>
  );
}

const makeGoalsStyles = (theme: PaletteTheme) =>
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
    goalContent: {
      gap: Espacement.sm,
    },
    cardHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    goalTitle: {
      ...Typographie.titreMoyen,
      color: theme.texte.principal,
      fontWeight: '600',
      flex: 1,
    },
    overdueBadge: {
      backgroundColor: theme.erreur.conteneur,
      paddingHorizontal: Espacement.sm,
      paddingVertical: 2,
      borderRadius: Rayon.plein,
    },
    overdueText: {
      ...Typographie.etiquettePetite,
      color: theme.erreur.defaut,
      fontWeight: '600',
    },
    completedBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: theme.succes.conteneur,
      paddingHorizontal: Espacement.sm,
      paddingVertical: 2,
      borderRadius: Rayon.plein,
    },
    completedText: {
      ...Typographie.etiquettePetite,
      color: theme.succes.defaut,
      fontWeight: '600',
    },
    goalDesc: {
      ...Typographie.corpsPetit,
      color: theme.texte.variante,
    },
    progressSection: {
      marginTop: Espacement.xs,
      gap: 4,
    },
    progressHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    progressLabel: {
      ...Typographie.etiquettePetite,
      color: theme.texte.variante,
    },
    deadlineText: {
      ...Typographie.etiquettePetite,
      color: theme.tertiaire.defaut,
    },
    track: {
      height: 8,
      backgroundColor: theme.surface.haut,
      borderRadius: Rayon.plein,
      overflow: 'hidden',
      marginTop: 4,
    },
    fill: {
      height: '100%',
      borderRadius: Rayon.plein,
    },
  });
