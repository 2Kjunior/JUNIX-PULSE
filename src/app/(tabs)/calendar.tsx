/**
 * Onglet Calendrier — R-07 Agenda synthétique quotidien et hebdomadaire.
 * Combine événements, rappels et tâches planifiées pour le jour sélectionné.
 * Respect strict du design system Junix Pulse, zéro emoji, dégradé unique sur le FAB.
 */

import { useState, useCallback, useMemo, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { GlassAlert } from '@/components/feedback/GlassAlert';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, useFocusEffect, type Href } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SettingsButton } from '@/components/ui/HeaderIconButton';
import { TourInfoButton } from '@/features/mascot/TourInfoButton';
import { TourTarget, tourTargetIf } from '@/features/mascot/TourTarget';
import {
  format,
  addDays, eachDayOfInterval,
  subDays,
  addMinutes,
  addMonths,
  subMonths,
  startOfWeek,
  isSameDay,
  isSameMonth,
  isToday,
} from 'date-fns';

import { EventRepository } from '@/repositories/event-repository';
import { SettingsRepository } from '@/repositories/settings-repository';
import { loadDeviceEvents } from '@/services/device-calendar-service';
import { EvenementTelephone, evenementsTelephoneDuJour } from '@/domain/rules/regles-agenda-telephone';
import { ReminderRepository } from '@/repositories/reminder-repository';
import { TaskRepository } from '@/repositories/task-repository';
import { Evenement, Rappel, Tache, BlocPlanning } from '@/domain/entities';
import { useTheme } from '@/hooks/use-theme';
import { useStylesDuTheme } from '@/hooks/use-styles-du-theme';
import {
  HAUTEUR_BARRE_ONGLETS,
} from '@/constants/theme';
import { LoadingState, ErrorState } from '@/components/feedback/States';
import { GlassFloatingActionButton } from '@/components/ui/GlassFloatingActionButton';
import { GlowCard } from '@/components/ui/GlowCard';
import { PillTopBar } from '@/components/ui/PillTopBar';
import { DayTimeGrid } from '@/components/planning/DayTimeGrid';
import { MonthView, type MonthItem } from '@/components/planning/MonthView';
import { usePlanningMove } from '@/features/planning/use-planning-move';
import { useGestureTip } from '@/features/mascot/GestureTip';
import { PREFS_PLANNING_DEFAUT, debutSemaineDe, type PrefsPlanning } from '@/domain/rules/regles-reglages-planning';
import { jourDeCle, cleJour, plageGrilleMois, memeJourDansMois } from '@/domain/rules/regles-deplacement-planning';
import { FenetreAjouter } from '@/components/create/FenetreAjouter';
import { routeNouvelleChose } from '@/features/create/new-item-route';
import { WeeklyTimetableGrid } from '@/components/schedule/WeeklyTimetableGrid';
import { makeCalendarStyles } from '@/styles/tabs/calendar-styles';
import { couleurMoment } from '@/constants/sortes-moments';
import { couleurCarte } from '@/constants/familles';
import { allurePlanning, couleursPlanning } from '@/constants/allure-planning';
import { etapesDuJourChoisi, parentsDEtapes, routeDeChose, type EtapeDuJour } from '@/domain/rules/regles-etapes-du-jour';
import { EtapeRepository } from '@/repositories/etape-repository';
import { avecOpacite } from '@/utils/couleur';
import { useDateLocale, useT } from '@/i18n';

type ScreenState = 'loading' | 'content' | 'error';
type CalendarViewMode = 'agenda' | 'timetable' | 'week' | 'month';

export default function CalendarScreen() {
  const t = useT();
  const dateLocale = useDateLocale();
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const styles = useStylesDuTheme(makeCalendarStyles);

  const [screenState, setScreenState] = useState<ScreenState>('loading');
  const [viewMode, setViewMode] = useState<CalendarViewMode>('agenda');
  // The Planning settings (sheet 028): the view it opens on (once per visit of the app), the
  // first day of the week, the step of a move
  const [prefs, setPrefs] = useState<PrefsPlanning>(PREFS_PLANNING_DEFAUT);
  const openedOnRef = useRef(false);
  // The first day of the week follows the language (Monday in French, Sunday in American English);
  // nothing to choose (sheet 029)
  const weekStartsOn = debutSemaineDe(dateLocale.options?.weekStartsOn);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  // La fenêtre « Ajouter » du bouton flottant (fiche 064 b) ; un créneau ouvre directement un Moment
  const [ajoutOuvert, setAjoutOuvert] = useState(false);
  const [events, setEvents] = useState<Evenement[]>([]);
  // Les étapes qui ont une heure le jour choisi (fiche 069)
  const [etapesDuJour, setEtapesDuJour] = useState<EtapeDuJour[]>([]);
  const [deviceEvents, setDeviceEvents] = useState<EvenementTelephone[]>([]);
  const [reminders, setReminders] = useState<Rappel[]>([]);
  const [tasks, setTasks] = useState<Tache[]>([]);
  const [allWeeklyBlocks, setAllWeeklyBlocks] = useState<BlocPlanning[]>([]);
  const [tasksCountByDay, setTasksCountByDay] = useState<Record<number, number>>({});
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  // The moments and reminders of the week, to move them from the Week view (sheet 026)
  const [weekEventsById, setWeekEventsById] = useState<Map<string, Evenement>>(new Map());
  const [weekRemindersById, setWeekRemindersById] = useState<Map<string, Rappel>>(new Map());
  // The Month view: the things of the month shown, and that month, apart from the chosen day (sheet 027)
  const [monthItems, setMonthItems] = useState<MonthItem[]>([]);
  const [shownMonth, setShownMonth] = useState<Date>(() => new Date());

  // Semaine courante basée sur la date sélectionnée
  const weekStart = startOfWeek(selectedDate, { weekStartsOn });
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  const dateYmd = format(selectedDate, 'yyyy-MM-dd');

  const load = useCallback(async () => {
    try {
      const weekDatesYmd = weekDays.map(d => format(d, 'yyyy-MM-dd'));
      const [
        evts,
        rems,
        tsks,
        weekEvts,
        weekRems,
        weekTsks,
        weekDeviceEvts,
      ] = await Promise.all([
        EventRepository.findForDate(dateYmd),
        ReminderRepository.findForDate(dateYmd),
        TaskRepository.findForDate(dateYmd),
        Promise.all(weekDatesYmd.map(d => EventRepository.findForDate(d))),
        Promise.all(weekDatesYmd.map(d => ReminderRepository.findForDate(d))),
        Promise.all(weekDatesYmd.map(d => TaskRepository.findForDate(d))),
        // L'agenda du téléphone, si l'utilisateur l'a activé : lu, jamais modifié
        SettingsRepository.get().then(settings =>
          settings.deviceCalendarEnabled ? loadDeviceEvents(weekDays[0], addDays(weekDays[0], 7)) : []
        ),
      ]);

      setEvents(evts);
      const avecHeure = await EtapeRepository.listerAvecHeure();
      const parents = avecHeure.length > 0
        ? parentsDEtapes(await EventRepository.findAll(), await ReminderRepository.findAll(), await TaskRepository.findAllActive())
        : parentsDEtapes([], []);
      setEtapesDuJour(etapesDuJourChoisi(avecHeure, parents, selectedDate));
      setWeekEventsById(new Map(weekEvts.flat().map(e => [e.id, e])));
      setWeekRemindersById(new Map(weekRems.flat().map(r => [r.id, r])));
      setDeviceEvents(evenementsTelephoneDuJour(weekDeviceEvts, selectedDate));
      setReminders(rems);
      setTasks(tsks);

      // Conversion des événements réels de la semaine en créneaux (dédoublonnés par ID)
      const eventBlocksMap = new Map<string, BlocPlanning>();
      weekEvts.flat().forEach(e => {
        if (!eventBlocksMap.has(e.id)) {
          const s = new Date(e.startAt);
          const end = new Date(e.endAt);
          eventBlocksMap.set(e.id, {
            id: e.id,
            scheduleId: 'event',
            label: e.title,
            type: 'WORK',
            dayOfWeek: s.getDay(),
            startTime: format(s, 'HH:mm'),
            endTime: format(end, 'HH:mm'),
            // The colour of its type (sheet 023); "Autre" keeps the amber of the moments
            // The colour chosen for its card wins (sheet 043)
            color: e.color ? couleurCarte(theme, e.color, 'moment') : couleurMoment(theme, e.momentKind),
            createdAt: e.createdAt,
            updatedAt: e.updatedAt,
          });
        }
      });
      const eventBlocks = Array.from(eventBlocksMap.values());

      // Conversion des rappels ponctuels de la semaine en créneaux (dédoublonnés par ID)
      const reminderBlocksMap = new Map<string, BlocPlanning>();
      weekRems.flat().forEach(r => {
        if (!reminderBlocksMap.has(r.id)) {
          const s = new Date(r.scheduledAt);
          // Its time to do it fills the week (sheet 033); without one, half an hour as before
          const end = addMinutes(s, r.estimatedMinutes ?? 30);
          reminderBlocksMap.set(r.id, {
            id: r.id,
            scheduleId: 'reminder',
            label: r.title,
            type: 'OTHER',
            dayOfWeek: s.getDay(),
            startTime: format(s, 'HH:mm'),
            endTime: format(end, 'HH:mm'),
            fillsTime: Boolean(r.estimatedMinutes),
            // The colour of the theme for what rings (sheet 061), or the one chosen for its card
            color: r.priority === 'URGENT' ? theme.priorite.HIGH : r.color ? couleurCarte(theme, r.color, 'todo') : r.priority === 'HIGH' ? theme.priorite.HIGH : couleursPlanning(theme).sonne,
            createdAt: r.createdAt,
            updatedAt: r.updatedAt,
          });
        }
      });
      const reminderBlocks = Array.from(reminderBlocksMap.values());

      // Les rendez-vous de l'agenda du téléphone, à leur place dans la semaine (hors journées entières)
      const deviceBlocks: BlocPlanning[] = weekDeviceEvts
        .filter(e => !e.allDay)
        .map(e => ({
          id: `device-${e.id}`,
          scheduleId: 'device',
          label: e.title,
          type: 'OTHER',
          dayOfWeek: e.startAt.getDay(),
          startTime: format(e.startAt, 'HH:mm'),
          endTime: format(e.endAt, 'HH:mm'),
          color: theme.succes.defaut,
          createdAt: e.startAt.toISOString(),
          updatedAt: e.startAt.toISOString(),
        }));

      // Décompte précis des tâches non terminées par jour pour le bandeau supérieur All-Day
      const taskCounts: Record<number, number> = {};
      weekDays.forEach((d, idx) => {
        const dayTasks = weekTsks[idx] || [];
        taskCounts[d.getDay()] = dayTasks.filter(t => t.status !== 'COMPLETED').length;
      });
      setTasksCountByDay(taskCounts);

      // Semaine : hors de l'heure de leur chose, une étape a sa case ; pendant, elle se lit dans celle de la chose
      const weekSteps = weekDays.flatMap(day => etapesDuJourChoisi(avecHeure, parents, day));
      for (const bloc of [...eventBlocks, ...reminderBlocks]) {
        const lignes = weekSteps.filter(etape => etape.pendant && etape.parent.id === bloc.id);
        if (lignes.length > 0) bloc.note = lignes.map(etape => `${format(etape.instant, 'HH:mm')} · ${etape.titre}`).join('\n');
      }
      const stepBlocks: BlocPlanning[] = weekSteps
        .filter(etape => !etape.pendant)
        .map(etape => ({
          id: `step:${etape.parent.sorte}:${etape.parent.id}:${etape.id}`,
          scheduleId: 'step',
          label: etape.titre,
          type: 'OTHER',
          dayOfWeek: etape.instant.getDay(),
          startTime: format(etape.instant, 'HH:mm'),
          endTime: format(addMinutes(etape.instant, 30), 'HH:mm'),
          color: allurePlanning(theme, etape.parent.sorte, { sorteMoment: etape.parent.sorteMoment, couleurChoisie: etape.parent.couleur }).couleur,
          createdAt: etape.instant.toISOString(),
          updatedAt: etape.instant.toISOString(),
        }));

      // 100% vraies données : uniquement les événements réels et rappels de la semaine
      setAllWeeklyBlocks([...eventBlocks, ...reminderBlocks, ...stepBlocks, ...deviceBlocks]);

      // The month, only when it is shown: its moments, reminders and tasks (sheets 026 and 027)
      if (viewMode === 'month') {
        const range = plageGrilleMois(shownMonth, weekStartsOn);
        const from = jourDeCle(range.depuis);
        const to = addDays(jourDeCle(range.jusqua), 1);
        const inRange = (at: Date) => at >= from && at < to;
        const [monthEvents, allReminders, activeTasks, monthDevice] = await Promise.all([
          EventRepository.findForRange(subDays(from, 1).toISOString(), addDays(to, 1).toISOString()),
          ReminderRepository.findAll(),
          TaskRepository.findAllActive(),
          SettingsRepository.get().then(settings => (settings.deviceCalendarEnabled ? loadDeviceEvents(from, to) : [])),
        ]);
        // Each thing keeps its look (the colours of the Day view) and itself, to be moved later
        const items: MonthItem[] = [];
        for (const e of monthEvents) {
          const at = new Date(e.startAt);
          if (!inRange(at)) continue;
          items.push({
            key: `e-${e.id}`,
            kind: 'event',
            title: e.title,
            time: `${format(at, 'HH:mm')} – ${format(new Date(e.endAt), 'HH:mm')}`,
            look: allurePlanning(theme, 'event', { sorteMoment: e.momentKind, couleurChoisie: e.color }),
            place: e.location,
            day: cleJour(at),
            event: e,
          });
        }
        for (const r of allReminders) {
          const at = new Date(r.scheduledAt);
          if (r.status === 'COMPLETED' || r.status === 'DELETED' || !inRange(at)) continue;
          items.push({
            key: `r-${r.id}`,
            kind: 'reminder',
            title: r.title,
            time: format(at, 'HH:mm'),
            look: allurePlanning(theme, 'reminder', { priorite: r.priority, couleurChoisie: r.color }),
            day: cleJour(at),
            reminder: r,
          });
        }
        for (const task of activeTasks) {
          if (!task.scheduledDate || task.status === 'COMPLETED' || task.scheduledDate < range.depuis || task.scheduledDate > range.jusqua) continue;
          items.push({ key: `t-${task.id}`, kind: 'task', title: task.title, time: null, look: allurePlanning(theme, 'task', { couleurChoisie: task.color }), day: task.scheduledDate, task });
        }
        for (const d of monthDevice) {
          items.push({
            key: `d-${d.id}`,
            kind: 'device',
            title: d.title,
            time: d.allDay ? null : format(d.startAt, 'HH:mm'),
            look: allurePlanning(theme, 'device'),
            place: d.location,
            day: cleJour(d.startAt),
          });
        }
        items.sort((a, b) => a.day.localeCompare(b.day) || (a.time ?? '').localeCompare(b.time ?? ''));
        for (const day of eachDayOfInterval({ start: from, end: subDays(to, 1) })) {
          for (const etape of etapesDuJourChoisi(avecHeure, parents, day)) {
            items.push({
              key: `s-${etape.id}`,
              kind: etape.parent.sorte,
              title: etape.titre,
              time: format(etape.instant, 'HH:mm'),
              look: allurePlanning(theme, etape.parent.sorte, { sorteMoment: etape.parent.sorteMoment, couleurChoisie: etape.parent.couleur }),
              note: etape.parent.titre,
              day: cleJour(etape.instant),
              route: routeDeChose(etape.parent.sorte, etape.parent.id),
            });
          }
        }
        setMonthItems(items);
      }
      setScreenState('content');
    } catch (e) {
      setError(e instanceof Error ? e.message : t('common.loadError'));
      setScreenState('error');
    }
  }, [dateYmd, theme, weekDays, t, selectedDate, viewMode, shownMonth, weekStartsOn]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  // The settings are read each time the Planning is shown: a change in the Paramètres follows
  useFocusEffect(
    useCallback(() => {
      let active = true;
      void SettingsRepository.get()
        .then(settings => {
          if (!active) return;
          const next = settings.planningPrefs ?? PREFS_PLANNING_DEFAUT;
          setPrefs(next);
          if (!openedOnRef.current) {
            openedOnRef.current = true;
            setViewMode(next.openView);
          }
        })
        .catch(() => undefined);
      return () => {
        active = false;
      };
    }, [])
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }, [load]);

  // The arrows go a month at a time in the Month view, a week otherwise
  /** Another month by the arrows or the strip: the chosen day follows (the same day in that month). */
  const showMonth = (m: Date) => {
    setShownMonth(m);
    setSelectedDate(prev => memeJourDansMois(prev, m));
  };

  const handlePrevWeek = () => {
    if (viewMode === 'month') showMonth(subMonths(shownMonth, 1));
    else setSelectedDate(prev => subDays(prev, 7));
  };

  const handleNextWeek = () => {
    if (viewMode === 'month') showMonth(addMonths(shownMonth, 1));
    else setSelectedDate(prev => addDays(prev, 7));
  };

  // Moving a card (sheet 026): saved at once, "Annuler" in the banner
  const { moveEventBy, moveReminderBy, moveTaskTo } = usePlanningMove(load, prefs.dragStep);
  const movableCount = viewMode === 'timetable' ? events.length + reminders.length : viewMode === 'week' ? weekEventsById.size + weekRemindersById.size : viewMode === 'month' ? monthItems.filter(i => i.kind !== 'device' && !i.route).length : 0;
  const dragTip = useGestureTip('planDrag', movableCount);
  // The Week view draws its moments and reminders as the Day view does (sheet 028)
  const weekLooks = useMemo(() => {
    const looks: Record<string, ReturnType<typeof allurePlanning>> = {};
    weekEventsById.forEach((e, id) => (looks[id] = allurePlanning(theme, 'event', { sorteMoment: e.momentKind, couleurChoisie: e.color })));
    weekRemindersById.forEach((r, id) => (looks[id] = allurePlanning(theme, 'reminder', { priorite: r.priority, couleurChoisie: r.color })));
    // Une étape prend la couleur de sa chose (fiche 069)
    for (const bloc of allWeeklyBlocks) {
      const [prefixe, sorte, idParent] = bloc.id.split(':');
      if (prefixe === 'step') looks[bloc.id] = looks[idParent] ?? allurePlanning(theme, sorte === 'event' ? 'event' : sorte === 'task' ? 'task' : 'reminder');
    }
    return looks;
  }, [weekEventsById, weekRemindersById, allWeeklyBlocks, theme]);
  // The Month view has its own tip, the first time it shows something to move (sheet 028)
  const monthTip = useGestureTip('monthDrag', viewMode === 'month' ? movableCount : 0);

  const openMonthItem = (item: MonthItem) => {
    if (item.route) return router.push(item.route as Href);
    const id = item.key.slice(2);
    if (item.kind === 'event') router.push({ pathname: '/events/[id]', params: { id } });
    else if (item.kind === 'reminder') router.push({ pathname: '/reminders/[id]', params: { id } });
    else if (item.kind === 'task') router.push({ pathname: '/tasks/[id]', params: { id } });
  };

  // The thing travels with its item: it can be let go in another month than the one it came from
  const moveMonthItem = (item: MonthItem, toDay: Date) => {
    const days = Math.round((toDay.getTime() - jourDeCle(item.day).getTime()) / 86400000);
    if (item.event) moveEventBy(item.event, 0, days);
    else if (item.reminder) moveReminderBy(item.reminder, 0, days);
    else if (item.task) moveTaskTo(item.task, toDay);
    // The day it went to becomes the chosen day: the card is seen there at once
    setSelectedDate(toDay);
  };

  const handleGoToday = () => {
    setSelectedDate(new Date());
    setShownMonth(new Date());
  };

  const handleDeleteWeeklyBlock = useCallback((blockId: string, label: string) => {
    GlassAlert.alert(
      label,
      t('calendar.syncedBody'),
      [{ text: t('common.gotIt') }]
    );
  }, [t]);

  if (screenState === 'loading') return <LoadingState />;
  if (screenState === 'error') return <ErrorState message={error} onRetry={load} />;

  // "Aujourd'hui" is useful when the day, or in the Month view the month, is not the current one
  const atToday = isToday(selectedDate) && (viewMode !== 'month' || isSameMonth(shownMonth, new Date()));
  // Avant le moment, une étape a sa propre carte ; pendant, elle reste dans celle du moment
  const etapesAvant = etapesDuJour.filter(etape => !etape.pendant || ![...events, ...reminders].some(chose => chose.id === etape.parent.id));
  const hasItems = etapesDuJour.length > 0 || events.length > 0 || reminders.length > 0 || tasks.length > 0 || deviceEvents.length > 0;
  const weekEnd = addDays(weekStart, 6);
  const weekLabel = t('calendar.weekLabel', {
    from: format(weekStart, 'd MMM', { locale: dateLocale }),
    to: format(weekEnd, 'd MMM yyyy', { locale: dateLocale }),
  });

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* En-tête avec navigation de date */}
      <View style={styles.header}>
        <View style={styles.headerTitleCol}>
          <Text style={styles.title} accessibilityRole="header">{t('tab.calendar')}</Text>
          {/* ⓘ next to the subtitle: the tour of this tab again (sheet 045) */}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Text style={[styles.subtitle, { flexShrink: 1 }]} numberOfLines={2}>
              {viewMode === 'week'
                ? weekLabel
                : viewMode === 'month'
                  ? format(shownMonth, 'MMMM yyyy', { locale: dateLocale })
                  : format(selectedDate, 'EEEE d MMMM yyyy', { locale: dateLocale })}
            </Text>
            <TourInfoButton tour="planning" />
          </View>
        </View>

        <View style={styles.headerActions}>
          <TouchableOpacity
            style={[
              styles.todayBtn,
              atToday && styles.todayBtnDisabled,
            ]}
            onPress={handleGoToday}
            disabled={atToday}
            activeOpacity={0.7}
            accessibilityLabel={t('calendar.todayA11y')}
          >
            <Text
              style={[
                styles.todayBtnText,
                atToday && styles.todayBtnTextDisabled,
              ]}
            >
              {t('common.today')}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.navArrowBtn}
            onPress={handlePrevWeek}
            accessibilityRole="button"
            accessibilityLabel={t(viewMode === 'month' ? 'planning.prevMonthA11y' : 'calendar.prevWeekA11y')}
          >
            <Ionicons name="chevron-back" size={18} color={theme.texte.principal} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.navArrowBtn}
            onPress={handleNextWeek}
            accessibilityRole="button"
            accessibilityLabel={t(viewMode === 'month' ? 'planning.nextMonthA11y' : 'calendar.nextWeekA11y')}
          >
            <Ionicons name="chevron-forward" size={18} color={theme.texte.principal} />
          </TouchableOpacity>

          <SettingsButton />
        </View>
      </View>

      {/* ─── Segmented Control PillTopBar (Modèle Personnes) ─────────────────── */}
      <TourTarget id="planViews">
      <PillTopBar
        tabs={[
          {
            key: 'agenda',
            label: t('calendar.view.agenda'),
            count: events.length + reminders.length + tasks.length,
          },
          {
            key: 'timetable',
            label: t('calendar.view.day'),
          },
          {
            key: 'week',
            label: t('calendar.view.week'),
          },
          {
            key: 'month',
            label: t('planning.view.month'),
          },
        ]}
        activeTab={viewMode}
        onTabChange={(tab) => {
          // The Month view opens on the month of the chosen day
          if (tab === 'month') setShownMonth(selectedDate);
          setViewMode(tab as CalendarViewMode);
          // The view used last is the one the Planning opens on next time (sheet 029)
          const next = { ...prefs, openView: tab as PrefsPlanning['openView'] };
          setPrefs(next);
          void SettingsRepository.update({ planningPrefs: next, updatedAt: new Date().toISOString() }).catch(() => undefined);
        }}
      />
      </TourTarget>

      {/* Bandeau des 7 jours (affiché pour les vues quotidiennes) */}
      {viewMode !== 'week' && viewMode !== 'month' && (
        <View style={styles.weekStrip}>
          {weekDays.map((d, index) => {
            const isSelected = isSameDay(d, selectedDate);
            const isCurrentDay = isToday(d);

            return (
              <TouchableOpacity
                key={index}
                style={[
                  styles.dayCell,
                  isSelected && styles.dayCellSelected,
                  isCurrentDay && !isSelected && styles.dayCellToday,
                ]}
                onPress={() => setSelectedDate(d)}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.dayName,
                    isSelected && styles.dayTextSelected,
                    isCurrentDay && !isSelected && styles.dayTextToday,
                  ]}
                >
                  {format(d, 'EEE', { locale: dateLocale }).toUpperCase()}
                </Text>
                <Text
                  style={[
                    styles.dayNumber,
                    isSelected && styles.dayTextSelected,
                    isCurrentDay && !isSelected && styles.dayTextToday,
                  ]}
                >
                  {format(d, 'd')}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      )}

      {/* Rendu conditionnel selon le mode choisi */}
      {viewMode === 'week' ? (
        // The Week fills the page (sheet 047): its grid scrolls inside, the days and hours stay in view
        <View style={{ flex: 1, paddingBottom: HAUTEUR_BARRE_ONGLETS + 8 }}>
          <WeeklyTimetableGrid
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.principal.defaut} />}
            step={prefs.dragStep}
            looks={weekLooks}
            blocks={allWeeklyBlocks}
            weekDays={weekDays}
            tasksCountByDay={tasksCountByDay}
            onPressTasksDay={(dayNum) => {
              const targetDate = weekDays.find(d => d.getDay() === dayNum) || selectedDate;
              setSelectedDate(targetDate);
              setViewMode('agenda');
            }}
            onAddBlock={(dayNum, defaultTime) => {
              const targetDate = weekDays.find(d => d.getDay() === dayNum) || selectedDate;
              setSelectedDate(targetDate);
              // Le formulaire unique (fiche 063) : un créneau ouvre « De … à … » sur une heure
              const hour = defaultTime ? parseInt(defaultTime.split(':')[0], 10) : NaN;
              router.push(routeNouvelleChose(targetDate, isNaN(hour) ? null : hour));
            }}
            onDeleteBlock={(id, label) => handleDeleteWeeklyBlock(id, label)}
            onMoveBlock={(block, minutes, days) => {
              const event = weekEventsById.get(block.id);
              const reminder = weekRemindersById.get(block.id);
              if (block.scheduleId === 'event' && event) moveEventBy(event, minutes, days);
              else if (block.scheduleId === 'reminder' && reminder) moveReminderBy(reminder, minutes, days);
            }}
            onSelectBlock={(block) => {
              if (block.scheduleId === 'event') {
                router.push({ pathname: '/events/[id]', params: { id: block.id } });
              } else if (block.scheduleId === 'reminder') {
                router.push({ pathname: '/reminders/[id]', params: { id: block.id } });
              } else if (block.scheduleId === 'step') {
                const [, sorte, idParent] = block.id.split(':');
                router.push(routeDeChose(sorte, idParent) as Href);
              } else if (block.scheduleId === 'task') {
                router.push({ pathname: '/tasks/[id]', params: { id: block.id } });
              } else {
                handleDeleteWeeklyBlock(block.id, block.label);
              }
            }}
          />
        </View>
      ) : viewMode === 'month' ? (
        <MonthView
          weekStart={weekStartsOn}
          month={shownMonth}
          selected={selectedDate}
          items={monthItems}
          onSelectDay={day => {
            setSelectedDate(day);
            if (!isSameMonth(day, shownMonth)) setShownMonth(day);
          }}
          onShowMonth={(m, by) => (by === 'edge' ? setShownMonth(m) : showMonth(m))}
          onOpenDay={day => {
            setSelectedDate(day);
            setViewMode('timetable');
          }}
          onOpenItem={openMonthItem}
          onMoveItem={moveMonthItem}
          onDeviceTouched={title => handleDeleteWeeklyBlock('', title)}
        />
      ) : viewMode === 'timetable' ? (
        <DayTimeGrid
          step={prefs.dragStep}
          date={selectedDate}
          events={events}
          reminders={reminders}
          tasks={tasks}
          deviceEvents={deviceEvents}
          steps={etapesDuJour}
          onOpenStep={step => router.push(routeDeChose(step.parent.sorte, step.parent.id) as Href)}
          onOpenEvent={e => router.push({ pathname: '/events/[id]', params: { id: e.id } })}
          onOpenReminder={r => router.push({ pathname: '/reminders/[id]', params: { id: r.id } })}
          onOpenTask={task => router.push({ pathname: '/tasks/[id]', params: { id: task.id } })}
          onMoveEvent={moveEventBy}
          onMoveReminder={moveReminderBy}
          onAddAt={hour => router.push(routeNouvelleChose(selectedDate, hour))}
          onDeviceTouched={title => handleDeleteWeeklyBlock('', title)}
        />
      ) : (
        /* Agenda synthétique */
        <ScrollView
          contentContainerStyle={[styles.list, { paddingBottom: HAUTEUR_BARRE_ONGLETS + 104 }]}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.principal.defaut} />
          }
          showsVerticalScrollIndicator={false}
        >
        {!hasItems ? (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIconCircle}>
              <Ionicons name="calendar-outline" size={32} color={theme.principal.defaut} />
            </View>
            <Text style={styles.emptyTitle}>{t('calendar.empty.title')}</Text>
            <Text style={styles.emptyDescription}>{t('calendar.empty.desc')}</Text>
          </View>
        ) : (
          <>
            {/* Événements */}
            {events.length > 0 && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Ionicons name="calendar-outline" size={16} color={couleursPlanning(theme).moment} />
                  <Text style={styles.sectionTitle} accessibilityRole="header">{t('calendar.events', { count: events.length })}</Text>
                </View>
                {events.map((e, idx) => tourTargetIf(idx === 0, 'planList', (
                  <GlowCard
                    key={`agenda-event-${e.id}-${idx}`}
                    index={idx}
                    tone="primary"
                    // The colour of the moment, as in the other views (sheet 061)
                    accentColor={allurePlanning(theme, 'event', { sorteMoment: e.momentKind, couleurChoisie: e.color }).couleur}
                    intensity="soft"
                    onPress={() => router.push({ pathname: '/events/[id]', params: { id: e.id } })}
                    accessibilityLabel={e.title}
                  >
                  <View style={styles.itemRow}>
                    <View style={styles.eventTimeCol}>
                      <Text style={styles.eventTimeText}>
                        {format(new Date(e.startAt), 'HH:mm')}
                      </Text>
                      <Text style={styles.eventDurationText}>
                        {format(new Date(e.endAt), 'HH:mm')}
                      </Text>
                    </View>

                    <View style={styles.eventBody}>
                      <Text style={styles.eventTitle}>{e.title}</Text>
                      {!!e.location && (
                        <View style={styles.metaRow}>
                          <Ionicons name="location-outline" size={13} color={theme.texte.variante} />
                          <Text style={styles.eventLocation} numberOfLines={1}>
                            {e.location}
                          </Text>
                        </View>
                      )}
                      {!!e.travelBufferMinutes && e.travelBufferMinutes > 0 && (
                        <View style={styles.metaRow}>
                          <Ionicons name="car-outline" size={13} color={theme.tertiaire.defaut} />
                          <Text style={styles.eventBufferText}>
                            {t('calendar.travel', { minutes: e.travelBufferMinutes })}
                          </Text>
                        </View>
                      )}
                      {etapesDuJour.filter(etape => etape.pendant && etape.parent.id === e.id).map(etape => (
                        <View key={etape.id} style={styles.metaRow} testID={`planning-step-${etape.id}`}>
                          <Ionicons name="ellipse-outline" size={13} color={theme.texte.variante} />
                          <Text style={styles.eventLocation} numberOfLines={1}>
                            {format(etape.instant, 'HH:mm')} · {etape.titre}
                          </Text>
                        </View>
                      ))}
                    </View>

                    <View
                      style={[
                        styles.typeBadge,
                        e.type === 'BUSY' ? styles.typeBadgeBusy : styles.typeBadgeFree,
                      ]}
                    >
                      <Text style={styles.typeBadgeText}>
                        {e.type === 'BUSY' ? t('calendar.busy') : t('calendar.free')}
                      </Text>
                    </View>
                  </View>
                  </GlowCard>
                )))}
              </View>
            )}

            {/* Les étapes à préparer à leur heure (fiche 069) */}
            {etapesAvant.length > 0 && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Ionicons name="checkbox-outline" size={16} color={couleursPlanning(theme).moment} />
                  <Text style={styles.sectionTitle} accessibilityRole="header">{t('etapes.aPreparer')}</Text>
                </View>
                {etapesAvant.map((etape, idx) => (
                  <GlowCard
                    key={`agenda-step-${etape.id}`}
                    index={idx}
                    tone="primary"
                    accentColor={allurePlanning(theme, etape.parent.sorte, { sorteMoment: etape.parent.sorteMoment, couleurChoisie: etape.parent.couleur }).couleur}
                    intensity="soft"
                    onPress={() => router.push(routeDeChose(etape.parent.sorte, etape.parent.id) as Href)}
                    accessibilityLabel={etape.titre}
                  >
                    <View style={styles.itemRow} testID={`planning-step-${etape.id}`}>
                      <View style={styles.eventTimeCol}>
                        <Text style={styles.eventTimeText}>{format(etape.instant, 'HH:mm')}</Text>
                      </View>
                      <View style={styles.eventBody}>
                        <Text style={styles.eventTitle}>{etape.titre}</Text>
                        <Text style={styles.eventLocation} numberOfLines={1}>{etape.parent.titre}</Text>
                      </View>
                    </View>
                  </GlowCard>
                ))}
              </View>
            )}

            {/* Agenda du téléphone, en lecture seule */}
            {deviceEvents.length > 0 && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Ionicons name="phone-portrait-outline" size={16} color={theme.succes.defaut} />
                  <Text style={styles.sectionTitle} accessibilityRole="header">{t('deviceCalendar.section', { count: deviceEvents.length })}</Text>
                </View>
                {deviceEvents.map((e, idx) => (
                  <GlowCard
                    key={`agenda-device-${e.id}`}
                    index={idx}
                    tone="info"
                    // The phone calendar keeps its green, as in the other views
                    accentColor={theme.succes.defaut}
                    intensity="soft"
                    accessibilityLabel={`${e.title}, ${t('deviceCalendar.readOnly')}`}
                  >
                    <View style={styles.itemRow}>
                      <View style={styles.eventTimeCol}>
                        <Text style={styles.eventTimeText}>
                          {e.allDay ? t('deviceCalendar.allDay') : format(e.startAt, 'HH:mm')}
                        </Text>
                        {!e.allDay && <Text style={styles.eventDurationText}>{format(e.endAt, 'HH:mm')}</Text>}
                      </View>
                      <View style={styles.eventBody}>
                        <Text style={styles.eventTitle}>{e.title}</Text>
                        {!!e.location && (
                          <View style={styles.metaRow}>
                            <Ionicons name="location-outline" size={13} color={theme.texte.variante} />
                            <Text style={styles.eventLocation} numberOfLines={1}>
                              {e.location}
                            </Text>
                          </View>
                        )}
                      </View>
                    </View>
                  </GlowCard>
                ))}
              </View>
            )}

            {/* Rappels */}
            {reminders.length > 0 && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Ionicons name="notifications-outline" size={16} color={couleursPlanning(theme).sonne} />
                  <Text style={styles.sectionTitle} accessibilityRole="header">{t('calendar.reminders', { count: reminders.length })}</Text>
                </View>
                {reminders.map((r, idx) => tourTargetIf(idx === 0 && events.length === 0, 'planList', (
                  <GlowCard
                    key={`agenda-reminder-${r.id}-${idx}`}
                    index={idx}
                    // The colour of what rings, red when urgent (sheet 061)
                    tone={r.priority === 'URGENT' ? 'urgent' : 'attention'}
                    accentColor={r.priority === 'URGENT' ? undefined : allurePlanning(theme, 'reminder', { priorite: r.priority, couleurChoisie: r.color }).couleur}
                    intensity="soft"
                    onPress={() => router.push({ pathname: '/reminders/[id]', params: { id: r.id } })}
                    accessibilityLabel={r.title}
                  >
                  <View style={styles.itemRow}>
                    <View
                      style={[
                        styles.reminderIconCircle,
                        { backgroundColor: avecOpacite(allurePlanning(theme, 'reminder', { priorite: r.priority, couleurChoisie: r.color }).couleur, theme.mode === 'light' ? 0.12 : 0.15) },
                      ]}
                    >
                      <Ionicons name="notifications" size={16} color={allurePlanning(theme, 'reminder', { priorite: r.priority, couleurChoisie: r.color }).couleur} />
                    </View>
                    <View style={styles.itemBody}>
                      <Text style={styles.itemTitle}>{r.title}</Text>
                      <Text style={styles.itemTime}>
                        {format(new Date(r.scheduledAt), 'HH:mm')}
                      </Text>
                      {etapesDuJour.filter(etape => etape.pendant && etape.parent.id === r.id).map(etape => (
                        <Text key={etape.id} style={styles.eventLocation} numberOfLines={1} testID={`planning-step-${etape.id}`}>
                          {format(etape.instant, 'HH:mm')} · {etape.titre}
                        </Text>
                      ))}
                    </View>
                    <Ionicons name="chevron-forward" size={16} color={theme.texte.desactive} />
                  </View>
                  </GlowCard>
                )))}
              </View>
            )}

            {/* Tâches */}
            {tasks.length > 0 && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Ionicons name="checkbox-outline" size={16} color={theme.tertiaire.defaut} />
                  <Text style={styles.sectionTitle} accessibilityRole="header">{t('calendar.tasks', { count: tasks.length })}</Text>
                </View>
                {tasks.map((task, idx) => (
                  <GlowCard
                    key={`agenda-task-${task.id}-${idx}`}
                    index={idx}
                    tone="neutral"
                    onPress={() => router.push({ pathname: '/tasks/[id]', params: { id: task.id } })}
                    accessibilityLabel={task.title}
                  >
                  <View style={styles.itemRow}>
                    <View style={styles.taskIconCircle}>
                      <Ionicons name="checkbox-outline" size={16} color={theme.tertiaire.defaut} />
                    </View>
                    <View style={styles.itemBody}>
                      <Text style={styles.itemTitle}>{task.title}</Text>
                      {task.estimatedMinutes && (
                        <View style={styles.metaRow}>
                          <Ionicons name="time-outline" size={13} color={theme.texte.variante} />
                          <Text style={styles.itemTime}>{t('tasks.minutes', { minutes: task.estimatedMinutes })}</Text>
                        </View>
                      )}
                    </View>
                    <Ionicons name="chevron-forward" size={16} color={theme.texte.desactive} />
                  </View>
                  </GlowCard>
                ))}
              </View>
            )}
          </>
        )}
      </ScrollView>
      )}

      {/* Bouton Flottant 3D (FAB) — Choix universel d'ajout */}
      <GlassFloatingActionButton
        label={t('calendar.add')}
        icon="add"
        // La fenêtre « Ajouter » (fiche 064 b), sur le jour choisi
        onPress={() => setAjoutOuvert(true)}
      />

      {/* Pulse shows the long press once (sheet 026) */}
      {dragTip.element}
      <FenetreAjouter visible={ajoutOuvert} onClose={() => setAjoutOuvert(false)} jour={selectedDate} />
      {monthTip.element}
    </View>
  );
}
