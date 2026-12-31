/**
 * Écran Accueil — Hub Central de Junix Pulse (Inspiré de l'ergonomie Wave).
 *
 * 1. En-tête statut clair : salutation + bilan immédiat ("X rappels et Y tâches aujourd'hui").
 * 2. Grille des 4 Piliers Wave : Rappels | Tâches | Planning | Proches.
 * 3. Barre d'ajout rapide universelle : "+ Nouveau rappel, tâche ou note".
 * 4. Mon Fil d'Aujourd'hui : Timeline unifiée et chronologique (événements, rappels et tâches).
 * 5. Suggestion proactive intelligente (IA locale).
 * 6. Habitudes & Streaks quotidiennes (validation en 1 tap).
 *
 * Conforme WCAG 2.2 AA, responsive pour mobile et tablettes.
 */

import { useState, useCallback, useMemo } from 'react';

import { FenetreAjouter } from '@/components/create/FenetreAjouter';
import {
  View,
  Text,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, useFocusEffect } from 'expo-router';
import { format, isToday, isPast } from 'date-fns';
import { Ionicons } from '@expo/vector-icons';
import { HeaderIconButton, SettingsButton } from '@/components/ui/HeaderIconButton';
import { ProgressCard } from '@/features/progress/ProgressCard';
import { LinearGradient } from 'expo-linear-gradient';

import { ReminderRepository } from '@/repositories/reminder-repository';
import { TaskRepository } from '@/repositories/task-repository';
import { EventRepository } from '@/repositories/event-repository';
import { HabitUseCases, HabitStats } from '@/use-cases/habit-use-cases';
import { GoalUseCases, GoalDetails } from '@/use-cases/goal-use-cases';
import { TaskUseCases } from '@/use-cases/task-use-cases';
import { SuggestionUseCases } from '@/use-cases/suggestion-use-cases';
import { SettingsRepository } from '@/repositories/settings-repository';
import { seedDatabase } from '@/database/seed';
import { Rappel, Tache, Evenement, Suggestion } from '@/domain/entities';
import { useEtatAppli } from '@/store/etat-appli';
import { Espacement, HAUTEUR_BARRE_ONGLETS } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useStylesDuTheme } from '@/hooks/use-styles-du-theme';
import { LoadingState, ErrorState } from '@/components/feedback/States';
import { GlowCard } from '@/components/ui/GlowCard';
import { MascotBubble } from '@/features/mascot/MascotBubble';
import { MascotProposalBubble } from '@/features/mascot/MascotProposalBubble';
import { CompanionAnchor } from '@/features/mascot/CompanionAnchor';
import { TourTarget } from '@/features/mascot/TourTarget';
import { TourInfoButton } from '@/features/mascot/TourInfoButton';
import { MessageKey, useDateLocale, useT } from '@/i18n';
import { useMascotPreferences } from '@/features/mascot/use-mascot-preferences';
import { useMascotTimeTrigger } from '@/features/mascot/use-mascot-time-trigger';
import { useVisibleProposal } from '@/features/mascot/use-mascot-visible-proposal';
import { suggestionDestination } from '@/domain/rules/mascot-suggestion-rules';
import { NowCard } from '@/components/today/NowCard';
import { allurePlanning } from '@/constants/allure-planning';
import { DEFINITIONS_SORTES, couleurCarte, allureSorte } from '@/constants/familles';
import { journeeChargee, fileMaintenant, tachesAAlleger } from '@/domain/rules/regles-maintenant';
import { useNowActions } from '@/features/now/use-now-actions';
import { makeTodayStyles } from '@/styles/tabs/today-styles';
import type { IdCouleur } from '@/constants/themes-couleurs';

type ScreenState = 'loading' | 'content' | 'error';

/** The colour chosen for the card of a feed item (sheet 043), if any. */
function cardColorOf(item: TimelineItem): IdCouleur | undefined {
  return (item.raw as { color?: IdCouleur } | undefined)?.color;
}

interface TimelineItem {
  id: string;
  type: 'reminder' | 'event' | 'task';
  time: string;
  title: string;
  subtitle?: string;
  isCompleted?: boolean;
  priority?: string;
  raw: Rappel | Evenement | Tache;
}

export default function TodayScreen() {
  const t = useT();
  const dateLocale = useDateLocale();
  const insets = useSafeAreaInsets();
  const { afficherBandeau } = useEtatAppli();
  const { palette } = useTheme();
  const styles = useStylesDuTheme(makeTodayStyles);
  const { width: windowWidth } = useWindowDimensions();

  // La fenêtre « Ajouter » (fiche 064 b)
  const [ajoutOuvert, setAjoutOuvert] = useState(false);
  const [state, setState] = useState<ScreenState>('loading');
  const [reminders, setReminders] = useState<Rappel[]>([]);
  const [totalActiveReminders, setTotalActiveReminders] = useState(0);
  const [dueTodayReminders, setDueTodayReminders] = useState<Rappel[]>([]);
  const [tasks, setTasks] = useState<Tache[]>([]);
  const [events, setEvents] = useState<Evenement[]>([]);
  const [habits, setHabits] = useState<HabitStats[]>([]);
  const [goals, setGoals] = useState<GoalDetails[]>([]);
  const [topSuggestion, setTopSuggestion] = useState<Suggestion | null>(null);
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  // "Que voulez-vous ajouter ?", opened by the add bar
  const { message: timeMessage, dismiss: dismissTimeMessage } = useMascotTimeTrigger(displayName);
  const { preferences: mascotPreferences, settings: mascotSettings } = useMascotPreferences();
  // La proposition n'est montrée que si le budget d'attention de la mascotte le permet
  const { proposal, noteRefusal } = useVisibleProposal(topSuggestion);
  const mascotPresent = mascotSettings.presence !== 'off';

  const today = new Date();
  const greeting = t(getGreetingKey(today.getHours()));

  const load = useCallback(async () => {
    const todayStr = format(new Date(), 'yyyy-MM-dd');
    try {
      const [allRems, tks, evts, habStats, suggs, settings, goalsData] = await Promise.all([
        ReminderRepository.findAll(),
        // Done ones included: the home counts what is done today, not only what is left
        TaskRepository.findAllForDate(todayStr),
        EventRepository.findForDate(todayStr),
        HabitUseCases.getAllHabitsWithStats(),
        SuggestionUseCases.generateSuggestions(),
        SettingsRepository.get(),
        GoalUseCases.getAllGoalsWithDetails(),
      ]);

      const activeReminders = allRems.filter(r => r.status !== 'DELETED' && r.status !== 'COMPLETED');
      const dueTodayOrPast = activeReminders.filter(r => {
        try {
          const d = new Date(r.scheduledAt);
          return isToday(d) || isPast(d);
        } catch {
          return true;
        }
      });

      setReminders(activeReminders);
      setTotalActiveReminders(activeReminders.length);
      setDueTodayReminders(dueTodayOrPast);
      setTasks(tks);
      setEvents(evts);
      setHabits(habStats.filter(h => h.habit.status === 'ACTIVE'));
      setGoals(goalsData.filter(g => g.goal.status === 'ACTIVE'));
      setTopSuggestion(suggs.length > 0 ? suggs[0] : null);
      setDisplayName(settings.displayName ?? '');
      setState('content');
    } catch (e) {
      setError(e instanceof Error ? e.message : t('home.loadError'));
      setState('error');
    }
  }, [t]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }, [load]);

  const handleToggleHabit = async (habitItem: HabitStats) => {
    try {
      const isDone = await HabitUseCases.toggleHabitCompletion(habitItem.habit.id);
      afficherBandeau(
        isDone
          ? t('home.habits.checked', { title: habitItem.habit.title })
          : t('home.habits.unchecked', { title: habitItem.habit.title })
      );
      load();
    } catch (err: unknown) {
      afficherBandeau(err instanceof Error ? err.message : t('home.habits.error'));
    }
  };

  const handleCompleteTask = async (task: Tache) => {
    try {
      await TaskUseCases.toggleComplete(task.id);
      afficherBandeau(t('home.task.updated', { title: task.title }));
      load();
    } catch (err: unknown) {
      afficherBandeau(err instanceof Error ? err.message : t('home.task.error'));
    }
  };

  const handleAcceptSuggestion = async (sugg: Suggestion) => {
    try {
      await SuggestionUseCases.acceptSuggestion(sugg.id);
      afficherBandeau(t('home.suggestion.applied', { title: sugg.title }));
      load();
      // Certaines propositions mènent à l'écran où l'utilisateur décide (planning, objectif, rappels)
      const destination = suggestionDestination(sugg);
      if (destination) router.push(destination as never);
    } catch (err: unknown) {
      afficherBandeau(err instanceof Error ? err.message : t('home.suggestion.acceptError'));
    }
  };

  const handleRefuseSuggestion = async (sugg: Suggestion) => {
    try {
      await SuggestionUseCases.refuseSuggestion(sugg.id);
      await noteRefusal(sugg);
      afficherBandeau(t('home.suggestion.ignored'));
      load();
    } catch (err: unknown) {
      afficherBandeau(err instanceof Error ? err.message : t('home.suggestion.ignoreError'));
    }
  };

  const handleLoadDemo = async () => {
    try {
      await seedDatabase();
      afficherBandeau(t('home.demo.done'));
      await load();
    } catch (err: unknown) {
      afficherBandeau(err instanceof Error ? err.message : t('home.demo.error'));
    }
  };

  // Construction chronologique du fil du jour
  const timelineItems = useMemo<TimelineItem[]>(() => {
    const list: TimelineItem[] = [];

    // 1. Événements de la journée
    for (const ev of events) {
      list.push({
        id: `event-${ev.id}`,
        type: 'event',
        time: format(new Date(ev.startAt), 'HH:mm'),
        title: ev.title,
        subtitle: ev.location || ev.notes,
        raw: ev,
      });
    }

    // 2. Rappels de la journée
    for (const rem of dueTodayReminders) {
      let t = '';
      try {
        t = format(new Date(rem.scheduledAt), 'HH:mm');
      } catch {}
      list.push({
        id: `rem-${rem.id}`,
        type: 'reminder',
        time: t,
        title: rem.title,
        subtitle: rem.notes,
        isCompleted: rem.status === 'COMPLETED',
        priority: rem.priority,
        raw: rem,
      });
    }

    // 3. Tâches de la journée
    for (const tk of tasks) {
      list.push({
        id: `task-${tk.id}`,
        type: 'task',
        time: '',
        title: tk.title,
        subtitle: tk.description,
        isCompleted: tk.status === 'COMPLETED',
        priority: tk.priority,
        raw: tk,
      });
    }

    // Tri : complétées à la fin, puis par heure
    return list.sort((a, b) => {
      if (a.isCompleted !== b.isCompleted) return a.isCompleted ? 1 : -1;
      if (a.time && b.time) return a.time.localeCompare(b.time);
      if (a.time) return -1;
      if (b.time) return 1;
      return 0;
    });
  }, [events, dueTodayReminders, tasks]);

  // "Maintenant": the first thing to do, put forward at the top of the feed
  const now = useMemo(() => {
    const at = new Date();
    return {
      queue: fileMaintenant(reminders, tasks, at),
      overloaded: journeeChargee(reminders, tasks, at),
      lightenCount: tachesAAlleger(tasks, at).length,
    };
  }, [reminders, tasks]);
  const nowItem = now.queue[0] ?? null;
  const nowFeedId = nowItem ? `${nowItem.sorte === 'reminder' ? 'rem' : 'task'}-${nowItem.id}` : null;
  // The rest of the feed, without the one already shown above it
  const feedItems = timelineItems.filter(item => item.id !== nowFeedId);
  const nowActions = useNowActions(load);

  if (state === 'loading') return <LoadingState message={t('home.loading')} />;
  if (state === 'error') return <ErrorState message={error} onRetry={load} />;

  const dateLabel = format(today, 'EEEE d MMMM', { locale: dateLocale });
  const completedTasksCount = tasks.filter(t => t.status === 'COMPLETED').length;
  const totalTasksCount = tasks.length;
  const openTasksCount = totalTasksCount - completedTasksCount;
  const urgentReminders = dueTodayReminders.filter(r => r.priority === 'URGENT' || r.status === 'MISSED');
  const nextEvent = events.length > 0 ? events[0] : null;

  const isEmptyState =
    tasks.length === 0 &&
    habits.length === 0 &&
    goals.length === 0 &&
    reminders.length === 0 &&
    events.length === 0;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + Espacement.lg, paddingBottom: HAUTEUR_BARRE_ONGLETS + 80 },
      ]}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={palette.principal.defaut}
        />
      }
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.responsiveContainer}>
        {/* ─── 1. En-tête convivial & Statut immédiat ───────────────────────── */}
        <View style={styles.header}>
          {/* La page Pulse (habitudes, objectifs, bilan) s'ouvre toujours d'ici (fiche 065 c) : par
              la mascotte, ou par un bouton à sa place quand elle est désactivée. */}
          {mascotPresent ? (
            <TourTarget id="mascot">
              <TouchableOpacity
                style={styles.mascotButton}
                onPress={() => router.push('/(tabs)/pulse' as never)}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityLabel={t('home.a11y.openPulse')}
              >
                <CompanionAnchor screen="home" size={56} />
              </TouchableOpacity>
            </TourTarget>
          ) : (
            <TouchableOpacity
              style={styles.mascotButton}
              onPress={() => router.push('/(tabs)/pulse' as never)}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel={t('home.a11y.openPulse')}
              testID="home-open-pulse"
            >
              <View style={[styles.waveIconCircle, { width: 48, height: 48, borderRadius: 24, borderWidth: 1, borderColor: palette.principal.defaut, backgroundColor: palette.principal.conteneur }]}>
                <Ionicons name="stats-chart" size={20} color={palette.principal.defaut} />
              </View>
            </TouchableOpacity>
          )}
          <View style={styles.headerInfo}>
            <Text style={styles.greeting} accessibilityRole="header">
              {greeting}{displayName ? `, ${displayName}` : ''}
            </Text>
            {/* ⓘ next to the subtitle: the tour of this tab again (sheet 045) */}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Text style={styles.date}>{dateLabel}</Text>
              <TourInfoButton tour="home" />
            </View>
          </View>
          <View style={styles.headerActions}>
            <HeaderIconButton icon="lock-closed-outline" label={t('home.a11y.sanctum')} onPress={() => router.push('/sanctum')} />
            <HeaderIconButton icon="search-outline" label={t('home.a11y.search')} onPress={() => router.push('/search')} />
            <SettingsButton />
          </View>
        </View>

        {/* ─── 2. Les 4 Piliers Wave (Action Grid 2x2) ──────────────────────── */}
        <TourTarget id="pillars">
        <View style={styles.waveGrid}>
          {/* Pilier 1 : Rappels */}
          <TouchableOpacity
            style={styles.waveCard}
            onPress={() => router.push({ pathname: '/(tabs)/tasks', params: { filter: 'alert' } } as any)}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel={t('home.remindersA11y', { count: dueTodayReminders.length })}
          >
            <View style={styles.waveCardHeader}>
              <View style={[styles.waveIconCircle, { backgroundColor: palette.principal.conteneur }]}>
                <Ionicons name="notifications" size={18} color={palette.principal.defaut} />
              </View>
              <Ionicons name="chevron-forward" size={14} color={palette.texte.variante} />
            </View>
            <Text style={styles.waveCardNumber}>{dueTodayReminders.length}</Text>
            <Text style={styles.waveCardLabel}>{t('home.reminders')}</Text>
            <Text style={styles.waveCardSub}>
              {urgentReminders.length > 0
                ? t('home.remindersUrgent', { count: urgentReminders.length })
                : t('home.remindersTotal', { count: totalActiveReminders })}
            </Text>
          </TouchableOpacity>

          {/* Pilier 2 : Tâches */}
          <TouchableOpacity
            style={styles.waveCard}
            onPress={() => router.push({ pathname: '/(tabs)/tasks', params: { filter: 'noAlert' } } as any)}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel={t('home.tasksA11y', { count: openTasksCount })}
          >
            <View style={styles.waveCardHeader}>
              <View style={[styles.waveIconCircle, { backgroundColor: palette.tertiaire.conteneur }]}>
                <Ionicons name="checkmark-done" size={18} color={palette.tertiaire.defaut} />
              </View>
              <Ionicons name="chevron-forward" size={14} color={palette.texte.variante} />
            </View>
            <Text style={styles.waveCardNumber}>{openTasksCount}</Text>
            <Text style={styles.waveCardLabel}>{t('home.tasks')}</Text>
            <Text style={styles.waveCardSub}>
              {t('home.tasksDone', { done: completedTasksCount, total: totalTasksCount })}
            </Text>
          </TouchableOpacity>

          {/* Pilier 3 : Planning */}
          <TouchableOpacity
            style={styles.waveCard}
            onPress={() => router.push('/(tabs)/calendar' as any)}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel={t('home.calendarA11y', { count: events.length })}
          >
            <View style={styles.waveCardHeader}>
              <View style={[styles.waveIconCircle, { backgroundColor: 'rgba(245, 158, 11, 0.15)' }]}>
                <Ionicons name="calendar" size={18} color="#F59E0B" />
              </View>
              <Ionicons name="chevron-forward" size={14} color={palette.texte.variante} />
            </View>
            <Text style={styles.waveCardNumber}>{events.length}</Text>
            <Text style={styles.waveCardLabel}>{t('home.calendar')}</Text>
            <Text style={styles.waveCardSub}>
              {nextEvent
                ? t('home.calendarNext', { time: format(new Date(nextEvent.startAt), 'HH:mm') })
                : t('home.calendarFree')}
            </Text>
          </TouchableOpacity>

          {/* Pilier 4 : Proches */}
          <TouchableOpacity
            style={styles.waveCard}
            onPress={() => router.push('/(tabs)/people' as any)}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel={t('home.peopleA11y')}
          >
            <View style={styles.waveCardHeader}>
              <View style={[styles.waveIconCircle, { backgroundColor: palette.succes.conteneur }]}>
                <Ionicons name="people" size={18} color={palette.succes.defaut} />
              </View>
              <Ionicons name="chevron-forward" size={14} color={palette.texte.variante} />
            </View>
            <Text style={[styles.waveCardNumber, { fontSize: 18, marginTop: Espacement.sm }]}>
              {t('home.people')}
            </Text>
            <Text style={styles.waveCardLabel}>{t('home.sanctuary')}</Text>
            <Text style={styles.waveCardSub}>
              {topSuggestion && topSuggestion.type === 'FORGOTTEN_CONTACT'
                ? t('home.peopleToContact')
                : t('home.peopleKeepTouch')}
            </Text>
          </TouchableOpacity>
        </View>
        </TourTarget>

        {/* ─── 3. Bouton Universel d'Ajout Rapide ──────────────────────────── */}
        <TourTarget id="quickAdd">
        <TouchableOpacity
          style={styles.quickAddBar}
          onPress={() => setAjoutOuvert(true)}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel={t('home.quickAddA11y')}
        >
          <View style={styles.quickAddLeft}>
            <Ionicons name="add-circle" size={24} color={palette.principal.defaut} />
            <Text style={styles.quickAddText}>{t('home.quickAdd')}</Text>
          </View>
          <Ionicons name="arrow-forward" size={16} color={palette.principal.defaut} />
        </TouchableOpacity>
        </TourTarget>

        {/* ─── Mode Découverte (si base vide), en développement seulement : en production, les
            données de démonstration se mêleraient aux vraies ─────────────────────────────── */}
        {isEmptyState && __DEV__ && (
          <View style={styles.demoCardWrapper}>
            <LinearGradient
              colors={['rgba(208, 188, 255, 0.15)', 'rgba(123, 208, 255, 0.06)']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.demoCard}
            >
              <View style={styles.demoHeader}>
                <View style={styles.demoBadge}>
                  <Ionicons name="sparkles" size={13} color={palette.principal.defaut} />
                  <Text style={styles.demoBadgeText}>{t('home.demo.badge')}</Text>
                </View>
              </View>
              <Text style={styles.demoTitle}>{t('home.demo.title')}</Text>
              <Text style={styles.demoSubtitle}>{t('home.demo.subtitle')}</Text>
              <TouchableOpacity
                style={styles.demoBtn}
                onPress={handleLoadDemo}
                activeOpacity={0.85}
              >
                <LinearGradient
                  colors={palette.degrade.principal as unknown as readonly [string, string, ...string[]]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.demoBtnGradient}
                >
                  <Ionicons name="cloud-download-outline" size={16} color="#FFFFFF" />
                  <Text style={styles.demoBtnText}>{t('home.demo.button')}</Text>
                </LinearGradient>
              </TouchableOpacity>
            </LinearGradient>
          </View>
        )}

        {/* ─── 4. Suggestion Proactive Unique (IA locale) ─────────────────── */}
        {/* Une seule bulle à la fois : le message du moment d'abord, sinon la proposition */}
        {timeMessage && (
          <View style={styles.sectionBlock}>
            <MascotBubble
              text={timeMessage.text}
              maxWidth={Math.min(windowWidth - Espacement.lg * 2, 560)}
              tailSide="top"
              actions={[{ label: t('common.close'), onPress: dismissTimeMessage, primary: true }]}
            />
          </View>
        )}
        {mascotPresent && !timeMessage && proposal && (
          <View style={styles.sectionBlock}>
            <MascotProposalBubble
              suggestion={proposal}
              displayName={displayName}
              preferences={mascotPreferences}
              maxWidth={Math.min(windowWidth - Espacement.lg * 2, 560)}
              tailSide="top"
              onAccept={() => handleAcceptSuggestion(proposal)}
              onRefuse={() => handleRefuseSuggestion(proposal)}
            />
          </View>
        )}

        {/* ─── 5. Mon Fil d'Aujourd'hui (Timeline Unifiée) ─────────────────── */}
        <View style={styles.sectionBlock}>
          <TourTarget id="timeline">
          <View style={styles.blockTitleRow}>
            <Ionicons name="time-outline" size={16} color={palette.texte.variante} />
            <Text style={styles.blockTitle} accessibilityRole="header">{t('home.timeline.title', { count: timelineItems.length })}</Text>
          </View>
          </TourTarget>

          {nowItem && (
            <NowCard
              item={nowItem}
              total={now.queue.length}
              overloaded={now.overloaded}
              lightenCount={now.lightenCount}
              onDone={() => nowActions.done(nowItem)}
              onLater={() => nowActions.later(nowItem)}
              onLighten={() => nowActions.lighten(now.lightenCount)}
              onOpenNow={() => router.push('/now')}
              onOpenItem={() =>
                nowItem.sorte === 'reminder'
                  ? router.push({ pathname: '/reminders/[id]', params: { id: nowItem.id } })
                  : router.push(`/tasks/${nowItem.id}`)
              }
            />
          )}

          {feedItems.length > 0 ? (
            feedItems.map((item, idx) => {
              // La même couleur que dans le Planning, pour la carte et ses repères (fiche 066 c)
              const teinte = item.type === 'task'
                ? couleurCarte(palette, cardColorOf(item), DEFINITIONS_SORTES[item.type].famille)
                : allurePlanning(palette, item.type, {
                    sorteMoment: item.type === 'event' ? (item.raw as Evenement).momentKind : undefined,
                    priorite: item.type === 'reminder' ? (item.raw as Rappel).priority : undefined,
                    couleurChoisie: cardColorOf(item),
                  }).couleur;
              return (
              <GlowCard
                key={item.id}
                index={idx}
                tone={
                  item.priority === 'URGENT'
                    ? 'urgent'
                    : item.type === 'reminder'
                    ? 'attention'
                    : item.type === 'event'
                    ? 'info'
                    : 'neutral'
                }
                intensity="soft"
                // Une tâche sans couleur choisie reste une carte ordinaire ; l'urgent reste rouge
                accentColor={item.priority !== 'URGENT' && (item.type !== 'task' || cardColorOf(item)) ? teinte : undefined}
                onPress={() => {
                  if (item.type === 'reminder') {
                    router.push({ pathname: '/reminders/[id]', params: { id: (item.raw as Rappel).id } });
                  } else if (item.type === 'event') {
                    router.push(`/events/${(item.raw as Evenement).id}`);
                  } else {
                    router.push(`/tasks/${(item.raw as Tache).id}`);
                  }
                }}
                accessibilityLabel={`${item.title}, ${t(allureSorte(item.type).cleLibelle)}${allureSorte(item.type).avecAlerte ? `, ${t('itemFamily.withAlert')}` : ''}`}
              >
                <View style={styles.timelineCard}>
                  <View style={styles.timelineTimeCol}>
                    <Text style={[styles.timelineTimeText, { color: teinte }]}>
                      {item.time || t('home.timeline.today')}
                    </Text>
                    {/* La famille, reconnaissable partout : son icône, sa couleur et son nom, et la cloche si ça sonne */}
                    <View style={styles.timelineKind}>
                      <Ionicons
                        name={allureSorte(item.type).icone}
                        size={10}
                        color={teinte}
                      />
                      <Text style={[styles.timelineTypeTag, { color: teinte }]}>
                        {t(allureSorte(item.type).cleLibelle)}
                      </Text>
                      {allureSorte(item.type).avecAlerte && (
                        <Ionicons name="notifications" size={9} color={teinte} />
                      )}
                    </View>
                  </View>

                  <View style={styles.timelineDivider} />

                  <View style={styles.timelineBody}>
                    <Text
                      style={[
                        styles.timelineTitle,
                        item.isCompleted && { textDecorationLine: 'line-through', opacity: 0.6 },
                      ]}
                      numberOfLines={1}
                    >
                      {item.title}
                    </Text>
                    {item.subtitle ? (
                      <Text style={styles.timelineDesc} numberOfLines={1}>
                        {item.subtitle}
                      </Text>
                    ) : null}
                  </View>

                  {/* Coche rapide pour tâche */}
                  {item.type === 'task' && (
                    <TouchableOpacity
                      style={styles.timelineActionBtn}
                      onPress={() => handleCompleteTask(item.raw as Tache)}
                      accessibilityLabel={t('home.timeline.completeA11y')}
                    >
                      <Ionicons
                        name={item.isCompleted ? 'checkmark-circle' : 'ellipse-outline'}
                        size={22}
                        color={item.isCompleted ? palette.succes.defaut : palette.texte.variante}
                      />
                    </TouchableOpacity>
                  )}

                  {/* Flèche de détail pour rappels et agenda */}
                  {item.type !== 'task' && (
                    <Ionicons name="chevron-forward" size={16} color={palette.texte.variante} />
                  )}
                </View>
              </GlowCard>
            );
            })
          ) : nowItem ? null : (
            <GlowCard tone="neutral">
              <View style={styles.emptyContent}>
                <Text style={styles.emptyText}>{t('home.timeline.empty')}</Text>
                <TouchableOpacity style={{ minHeight: 48, justifyContent: 'center' }} onPress={() => setAjoutOuvert(true)}>
                  <Text style={styles.emptyAction}>{t('home.timeline.plan')}</Text>
                </TouchableOpacity>
              </View>
            </GlowCard>
          )}
        </View>

        {/* Habitudes et objectifs (fiche 018) : toujours visibles, ils ouvrent Progrès */}
        <View style={styles.sectionBlock}>
          <ProgressCard />
        </View>

        {/* ─── 6. Habitudes du jour (Routines & Streaks) ───────────────────── */}
        {habits.length > 0 && (
          <View style={styles.sectionBlock}>
            <View style={styles.subHeader}>
              <Text style={styles.subTitle} accessibilityRole="header">{t('home.habits.title', { count: habits.length })}</Text>
              <TouchableOpacity style={{ minHeight: 48, justifyContent: 'center' }} onPress={() => router.push('/progress' as never)}>
                <Text style={styles.subAction}>{t('home.habits.seeAll')}</Text>
              </TouchableOpacity>
            </View>

            {habits.map((item, idx) => (
              <GlowCard
                key={item.habit.id}
                index={idx}
                tone={item.completedToday ? 'success' : 'neutral'}
                intensity="soft"
                onPress={() => handleToggleHabit(item)}
                accessibilityLabel={`${item.habit.title}${item.completedToday ? t('home.habits.doneA11y') : ''}`}
              >
                <View style={styles.habitRow}>
                  <Ionicons
                    name={item.completedToday ? 'checkmark-circle' : 'ellipse-outline'}
                    size={22}
                    color={item.completedToday ? palette.succes.defaut : palette.texte.variante}
                  />
                  <View style={styles.cardBody}>
                    <Text
                      style={[
                        styles.cardTitle,
                        item.completedToday && styles.cardTitleStrikethrough,
                      ]}
                    >
                      {item.habit.title}
                    </Text>
                    <View style={styles.streakRow}>
                      <Ionicons name="flame" size={13} color={palette.priorite.HIGH} />
                      <Text style={styles.cardSubtitle}>
                        {t(item.currentStreak > 1 ? 'home.habits.streakMany' : 'home.habits.streakOne', {
                          count: item.currentStreak,
                        })}
                      </Text>
                    </View>
                  </View>
                </View>
              </GlowCard>
            ))}
          </View>
        )}
      </View>

      <FenetreAjouter visible={ajoutOuvert} onClose={() => setAjoutOuvert(false)} />
    </ScrollView>
  );
}

function getGreetingKey(hour: number): MessageKey {
  if (hour < 12) return 'home.greeting.morning';
  if (hour < 18) return 'home.greeting.afternoon';
  return 'home.greeting.evening';
}
