/**
 * Détail d'un Objectif.
 * Affiche la progression, la liste des tâches associées et permet d'en lier de nouvelles.
 * BR-012 : progression calculée en temps réel d'après les tâches associées.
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
import { format } from 'date-fns';

import { GoalUseCases, GoalDetails } from '@/use-cases/goal-use-cases';
import { GoalHabitsSection } from '@/features/goals/GoalHabitsSection';
import { TaskUseCases } from '@/use-cases/task-use-cases';
import { TaskRepository } from '@/repositories/task-repository';
import { Tache } from '@/domain/entities';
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

export default function GoalDetailScreen() {
  const t = useT();
  const dateLocale = useDateLocale();
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { afficherBandeau } = useEtatAppli();
  const { palette } = useTheme();
  const styles = useStylesDuTheme(makeGoalDetailStyles);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [details, setDetails] = useState<GoalDetails | null>(null);
  const [availableTasks, setAvailableTasks] = useState<Tache[]>([]);
  const [showTaskPicker, setShowTaskPicker] = useState(false);

  const loadData = useCallback(async () => {
    if (!id) return;
    try {
      setError('');
      const data = await GoalUseCases.getGoalWithDetails(id);
      if (!data) {
        setError(t('goalDetail.notFound'));
        return;
      }
      setDetails(data);

      // Charger toutes les tâches actives pour la liaison
      const allTasks = await TaskRepository.findAllActive();
      const linkedIds = new Set(data.associatedTasks.map(task => task.id));
      setAvailableTasks(allTasks.filter(task => !linkedIds.has(task.id)));
    } catch (e) {
      setError(e instanceof Error ? e.message : t('goalDetail.loadError'));
    } finally {
      setLoading(false);
    }
  }, [id, t]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleLinkTask = async (taskId: string) => {
    if (!id) return;
    try {
      await GoalUseCases.linkTask(id, taskId);
      afficherBandeau(t('goalDetail.linked'));
      setShowTaskPicker(false);
      loadData();
    } catch (e) {
      GlassAlert.alert(t('common.error'), e instanceof Error ? e.message : t('common.genericError'));
    }
  };

  const handleUnlinkTask = async (taskId: string, title: string) => {
    if (!id) return;
    try {
      await GoalUseCases.unlinkTask(id, taskId);
      afficherBandeau(t('goalDetail.unlinked', { title }));
      loadData();
    } catch (e) {
      GlassAlert.alert(t('common.error'), e instanceof Error ? e.message : t('common.genericError'));
    }
  };

  const handleToggleTask = async (taskId: string) => {
    try {
      const newStatus = await TaskUseCases.toggleComplete(taskId);
      afficherBandeau(newStatus === 'COMPLETED' ? t('goalDetail.taskDone') : t('tasks.reopened'));
      loadData();
    } catch (e) {
      GlassAlert.alert(t('common.error'), e instanceof Error ? e.message : t('common.genericError'));
    }
  };

  const handleDelete = async () => {
    if (!id || !details) return;
    const result = await GoalUseCases.deleteGoal(id);
    afficherBandeau(t('goalDetail.deleted'), {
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
    return <LoadingState message={t('goalDetail.loading')} />;
  }

  if (error || !details) {
    return <ErrorState message={error || t('habitDetail.missing')} onRetry={loadData} />;
  }

  const { goal, associatedTasks, progress, isOverdue, daysLeft } = details;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + Espacement.md }]}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel={t('goalDetail.backA11y')}
        >
          <Ionicons name="arrow-back" size={24} color={palette.texte.principal} />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1} accessibilityRole="header">
          {goal.title}
        </Text>
        <TouchableOpacity
          style={styles.deleteBtn}
          onPress={handleDelete}
          accessibilityRole="button"
          accessibilityLabel={t('goalDetail.deleteA11y')}
        >
          <Ionicons name="trash-outline" size={22} color={palette.erreur.defaut} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Top Card */}
        <View style={styles.topCardSpacing}>
        <GlowCard tone={isOverdue ? 'urgent' : 'neutral'} size="hero">
          <Text style={styles.title}>{goal.title}</Text>
          {goal.description ? (
            <Text style={styles.desc}>{goal.description}</Text>
          ) : null}

          {/* Statut & Deadline */}
          <View style={styles.metaRow}>
            {goal.deadline && (
              <View style={styles.metaItem}>
                <Ionicons name="calendar-outline" size={16} color={palette.texte.variante} />
                <Text style={styles.metaText}>
                  {format(new Date(goal.deadline), 'd MMMM yyyy', { locale: dateLocale })}
                </Text>
              </View>
            )}
            {daysLeft !== null && (
              <Text
                style={[
                  styles.daysBadge,
                  isOverdue && { color: palette.erreur.defaut },
                ]}
              >
                {isOverdue
                  ? t('goalDetail.overdue', { days: Math.abs(daysLeft) })
                  : t('goalDetail.daysLeft', { days: daysLeft })}
              </Text>
            )}
          </View>
        </GlowCard>
        </View>

        {/* Progression */}
        <View style={styles.progressCardSpacing}>
        <GlowCard tone={progress === 100 ? 'success' : 'neutral'}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressTitle} accessibilityRole="header">{t('goalDetail.progress')}</Text>
            <Text style={styles.progressPercent}>
              {progress !== null ? `${progress}%` : '—'}
            </Text>
          </View>

          <View style={styles.track}>
            <View
              style={[
                styles.fill,
                {
                  width: `${progress ?? 0}%`,
                  backgroundColor: progress === 100 ? palette.succes.defaut : palette.principal.defaut,
                },
              ]}
            />
          </View>

          {progress === 100 && (
            <View style={styles.completedBadge}>
              <Ionicons name="trophy-outline" size={16} color={palette.succes.defaut} />
              <Text style={styles.completedBadgeText}>{t('goalDetail.complete')}</Text>
            </View>
          )}

          <Text style={styles.progressSub}>
            {associatedTasks.length > 0
              ? t('goalDetail.tasksDone', { done: associatedTasks.filter(task => task.status === 'COMPLETED').length, total: associatedTasks.length })
              : t('goalDetail.noTasks')}
          </Text>
        </GlowCard>
        </View>

        {/* Section Tâches Associées */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle} accessibilityRole="header">
              {t('goalDetail.tasksLinked', { count: associatedTasks.length })}
            </Text>
            <TouchableOpacity
              style={styles.linkBtn}
              onPress={() => setShowTaskPicker(!showTaskPicker)}
              accessibilityRole="button"
              accessibilityLabel={t('goalDetail.linkA11y')}
            >
              <Ionicons name="add" size={18} color={palette.principal.defaut} />
              <Text style={styles.linkBtnText}>{t('goalDetail.link')}</Text>
            </TouchableOpacity>
          </View>

          {/* Picker de tâches à lier */}
          {showTaskPicker && (
            <View style={styles.pickerBox}>
              <Text style={styles.pickerTitle}>{t('goalDetail.pick')}</Text>
              {availableTasks.length === 0 ? (
                <Text style={styles.pickerEmpty}>
                  {t('goalDetail.pickEmpty')}
                </Text>
              ) : (
                availableTasks.map(task => (
                  <TouchableOpacity
                    key={task.id}
                    style={styles.pickerItem}
                    onPress={() => handleLinkTask(task.id)}
                    accessibilityRole="button"
                    accessibilityLabel={t('goalDetail.linkTaskA11y', { title: task.title })}
                  >
                    <Text style={styles.pickerItemText}>{task.title}</Text>
                    <Ionicons name="link" size={18} color={palette.principal.defaut} />
                  </TouchableOpacity>
                ))
              )}
            </View>
          )}

          {/* Liste des tâches liées */}
          {associatedTasks.length === 0 ? (
            <Text style={styles.emptyText}>
              {t('goalDetail.emptyTasks')}
            </Text>
          ) : (
            associatedTasks.map(task => (
              <View key={task.id} style={styles.taskCardSpacing}>
              <GlowCard tone="neutral">
                <View style={styles.taskRow}>
                  <TouchableOpacity
                    onPress={() => handleToggleTask(task.id)}
                    style={styles.taskCheckBtn}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: task.status === 'COMPLETED' }}
                    accessibilityLabel={task.status === 'COMPLETED' ? t('goalDetail.markUndoneA11y', { title: task.title }) : t('goalDetail.markDoneA11y', { title: task.title })}
                  >
                    <Ionicons
                      name={
                        task.status === 'COMPLETED'
                          ? 'checkmark-circle'
                          : 'ellipse-outline'
                      }
                      size={22}
                      color={task.status === 'COMPLETED' ? palette.succes.defaut : palette.texte.desactive}
                    />
                  </TouchableOpacity>
                  <Text
                    style={[
                      styles.taskTitle,
                      task.status === 'COMPLETED' && { textDecorationLine: 'line-through', opacity: 0.7 },
                    ]}
                    onPress={() => handleToggleTask(task.id)}
                  >
                    {task.title}
                  </Text>
                  <TouchableOpacity style={{ minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' }}
                    onPress={() => handleUnlinkTask(task.id, task.title)}
                    accessibilityRole="button"
                    accessibilityLabel={t('goalDetail.unlinkA11y', { title: task.title })}
                  >
                    <Ionicons name="unlink-outline" size={20} color={palette.texte.desactive} />
                  </TouchableOpacity>
                </View>
              </GlowCard>
              </View>
            ))
          )}
        </View>

        {/* Habitudes liées (fiche 018) : l'objectif avance aussi avec elles */}
        <GoalHabitsSection goalId={id} linked={details.associatedHabits} onChange={loadData} />
      </ScrollView>
    </View>
  );
}

const makeGoalDetailStyles = (theme: PaletteTheme) =>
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
    metaRow: { flexDirection: 'row', alignItems: 'center', gap: Espacement.md, marginTop: Espacement.md },
    metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    metaText: { ...Typographie.corpsPetit, color: theme.texte.variante },
    daysBadge: { ...Typographie.etiquetteMoyenne, color: theme.principal.defaut, fontWeight: '600' },
    progressCardSpacing: {
      marginBottom: Espacement.xl,
    },
    progressHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: Espacement.xs },
    progressTitle: { ...Typographie.titreMoyen, color: theme.texte.principal },
    progressPercent: { ...Typographie.titreGrand, color: theme.principal.defaut },
    track: { height: 10, backgroundColor: theme.surface.haut, borderRadius: Rayon.plein, overflow: 'hidden', marginVertical: Espacement.xs },
    fill: { height: '100%', borderRadius: Rayon.plein },
    progressSub: { ...Typographie.corpsPetit, color: theme.texte.variante, marginTop: Espacement.xs },
    section: { marginBottom: Espacement.xl },
    sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Espacement.md },
    sectionTitle: { ...Typographie.titreMoyen, color: theme.texte.principal },
    linkBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    linkBtnText: { ...Typographie.etiquetteMoyenne, color: theme.principal.defaut, fontWeight: '600' },
    pickerBox: {
      backgroundColor: theme.surface.conteneur,
      borderRadius: Rayon.md,
      padding: Espacement.md,
      marginBottom: Espacement.md,
      borderWidth: 1,
      borderColor: theme.principal.defaut + '40',
    },
    pickerTitle: { ...Typographie.etiquetteMoyenne, color: theme.texte.principal, marginBottom: Espacement.xs },
    pickerEmpty: { ...Typographie.corpsPetit, color: theme.texte.variante },
    pickerItem: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: Espacement.sm,
      borderBottomWidth: 1,
      borderBottomColor: theme.contour.variante,
      minHeight: 48,
    },
    pickerItemText: { ...Typographie.corpsMoyen, color: theme.texte.principal },
    emptyText: { ...Typographie.corpsPetit, color: theme.texte.variante, fontStyle: 'italic' },
    taskCardSpacing: {
      marginBottom: Espacement.xs,
    },
    taskRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Espacement.md,
    },
    taskCheckBtn: {
      padding: 2,
      minHeight: 48,
      justifyContent: 'center',
    },
    taskTitle: { flex: 1, ...Typographie.corpsMoyen, color: theme.texte.principal },
    completedBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      backgroundColor: theme.succes.conteneur,
      paddingHorizontal: Espacement.sm,
      paddingVertical: 4,
      borderRadius: Rayon.plein,
      alignSelf: 'flex-start',
      marginTop: 6,
      borderWidth: 1,
      borderColor: theme.succes.defaut + '4D',
    },
    completedBadgeText: {
      ...Typographie.etiquettePetite,
      color: theme.succes.defaut,
      fontWeight: '700',
    },
  });
