/**
 * The "To do" tab (study 001, 12.10 n° 4 and section 14; sheet 015): reminders and tasks
 * together, filtered at the top (All · With an alert · Without an alert), the coloured tags
 * below, and one list sorted by moment. The old Reminders list stays for the links to it.
 */

import { Ionicons } from '@expo/vector-icons';
import { addHours } from 'date-fns';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';

import { FenetreAjouter } from '@/components/create/FenetreAjouter';
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EmptyState, ErrorState, LoadingState } from '@/components/feedback/States';
import { TagFilterRow } from '@/components/tags/TagFilterRow';
import { TodoRow } from '@/components/todo/TodoRow';
import { GlassFloatingActionButton } from '@/components/ui/GlassFloatingActionButton';
import { HeaderIconButton, SettingsButton } from '@/components/ui/HeaderIconButton';
import { TourInfoButton } from '@/features/mascot/TourInfoButton';
import { TourTarget, tourTargetIf } from '@/features/mascot/TourTarget';
import { PillTopBar } from '@/components/ui/PillTopBar';
import { SwipeableItem, makeStandardRightActions, type SwipeAction } from '@/components/ui/SwipeableItem';
import { openFocusForTask } from '@/features/focus/open-focus';
import { useGestureTip } from '@/features/mascot/GestureTip';
import { couleurFamille } from '@/constants/familles';
import { Espacement, HAUTEUR_BARRE_ONGLETS, Typographie } from '@/constants/theme';
import type { Evenement, Rappel, Etiquette, Tache } from '@/domain/entities';
import { GlassAlert } from '@/components/feedback/GlassAlert';
import { sortesProposees } from '@/domain/rules/regles-changer-en';
import { etiquettesDe } from '@/domain/rules/regles-etiquettes';
import {
  entreeDeRappel,
  entreeDeTache,
  entreeDeMoment,
  filtreDuParametre,
  comptesAFaire,
  sectionsAFaire,
  type EntreeAFaire,
  type FiltreAFaire,
  type IdSectionAFaire,
  type LigneAFaire,
} from '@/domain/rules/regles-a-faire';
import { routeModifier } from '@/features/create/new-item-route';
import { useTheme } from '@/hooks/use-theme';
import { type MessageKey, useT } from '@/i18n';
import { EtapeRepository } from '@/repositories/etape-repository';
import { syncItemNotifications } from '@/services/item-notification-service';
import { EventRepository } from '@/repositories/event-repository';
import { ReminderRepository } from '@/repositories/reminder-repository';
import { TagRepository } from '@/repositories/tag-repository';
import { TaskRepository } from '@/repositories/task-repository';
import { useEtatAppli } from '@/store/etat-appli';
import { completeReminder, deleteReminder, snoozeReminder } from '@/use-cases/reminder-use-cases';
import { TaskUseCases } from '@/use-cases/task-use-cases';

const SECTION_LOOK: Readonly<Record<IdSectionAFaire, { icon: keyof typeof Ionicons.glyphMap; labelKey: MessageKey }>> = {
  overdue: { icon: 'alert-circle-outline', labelKey: 'todoTab.section.overdue' },
  today: { icon: 'today-outline', labelKey: 'todoTab.section.today' },
  tomorrow: { icon: 'arrow-forward-outline', labelKey: 'todoTab.section.tomorrow' },
  later: { icon: 'calendar-outline', labelKey: 'todoTab.section.later' },
  noDate: { icon: 'file-tray-outline', labelKey: 'todoTab.section.noDate' },
  done: { icon: 'checkmark-done-outline', labelKey: 'todoTab.section.done' },
};

type ScreenState = 'loading' | 'content' | 'error';

export function TodoTabScreen() {
  const t = useT();
  const insets = useSafeAreaInsets();
  const { palette } = useTheme();
  const { afficherBandeau } = useEtatAppli();
  const accent = couleurFamille(palette, 'todo');
  const params = useLocalSearchParams<{ filter?: string }>();

  const [state, setState] = useState<ScreenState>('loading');
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<FiltreAFaire>(() => filtreDuParametre(params.filter));
  // La fenêtre « Ajouter » du bouton flottant (fiche 064 b)
  const [ajoutOuvert, setAjoutOuvert] = useState(false);
  const [tagFilter, setTagFilter] = useState<string | null>(null);
  const [tasks, setTasks] = useState<Tache[]>([]);
  const [reminders, setReminders] = useState<Rappel[]>([]);
  const [tags, setTags] = useState<Etiquette[]>([]);
  const [taskTags, setTaskTags] = useState<Record<string, string[]>>({});
  const [reminderTags, setReminderTags] = useState<Record<string, string[]>>({});
  // Les moments à préparer et les étapes de chaque chose (fiche 068)
  const [events, setEvents] = useState<Evenement[]>([]);
  const [eventTags, setEventTags] = useState<Record<string, string[]>>({});
  const [etapes, setEtapes] = useState<Record<string, LigneAFaire[]>>({});
  const [deplies, setDeplies] = useState<readonly string[]>([]);

  // A link from the home screen asks for a filter ("Rappels" → With an alert)
  useEffect(() => {
    if (params.filter) setFilter(filtreDuParametre(params.filter));
  }, [params.filter]);

  const load = useCallback(async () => {
    try {
      const [allTasks, allReminders, allTags, taskLinks, reminderLinks, allEvents, eventLinks, allSteps] = await Promise.all([
        TaskRepository.findAll(),
        ReminderRepository.findAll(),
        // The tags never keep the list from showing
        TagRepository.findAll().catch(() => [] as Etiquette[]),
        TagRepository.findLinks('task').catch(() => ({})),
        TagRepository.findLinks('reminder').catch(() => ({})),
        // Ni les moments ni les étapes n'empêchent la liste de s'afficher
        EventRepository.findAll().catch(() => [] as Evenement[]),
        TagRepository.findLinks('event').catch(() => ({})),
        EtapeRepository.listerParElement().catch(() => ({})),
      ]);
      setEvents(allEvents);
      setEventTags(eventLinks);
      setEtapes(allSteps);
      setTasks(allTasks);
      setReminders(allReminders.filter(reminder => reminder.status !== 'DELETED' && !reminder.deletedAt));
      setTags(allTags);
      setTaskTags(taskLinks);
      setReminderTags(reminderLinks);
      // A tag deleted meanwhile no longer filters anything
      setTagFilter(current => (current && allTags.some(tag => tag.id === current) ? current : null));
      setState('content');
    } catch (e) {
      setError(e instanceof Error ? e.message : t('common.error'));
      setState('error');
    }
  }, [t]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load])
  );

  const entries: EntreeAFaire[] = [
    ...tasks.map(task => ({ ...entreeDeTache(task, taskTags[task.id] ?? []), etapes: etapes[`task:${task.id}`] })),
    ...reminders.map(reminder => ({ ...entreeDeRappel(reminder, reminderTags[reminder.id] ?? []), etapes: etapes[`reminder:${reminder.id}`] })),
    ...events.flatMap(event => entreeDeMoment(event, etapes[`event:${event.id}`] ?? [], new Date(), eventTags[event.id] ?? []) ?? []),
  ];
  const sections = sectionsAFaire(entries, filter, new Date(), tagFilter);
  const counts = comptesAFaire(entries);
  // The swipe tip (sheet 024): once, when two cards or more show; the first one opens by itself
  const shownCount = sections.reduce((sum, section) => sum + section.entrees.length, 0);
  const swipeTip = useGestureTip('swipe', shownCount);
  const firstShown = sections[0]?.entrees[0];
  const firstKey = firstShown ? `${firstShown.sorte}-${firstShown.id}` : null;

  const openEntry = (entry: EntreeAFaire) =>
    router.push(entry.sorte === 'event' ? `/events/${entry.id}` : entry.sorte === 'task' ? `/tasks/${entry.id}` : `/reminders/${entry.id}`);

  const plier = (cle: string) => setDeplies(avant => (avant.includes(cle) ? avant.filter(une => une !== cle) : [...avant, cle]));

  const cocherEtape = async (ligne: LigneAFaire) => {
    try {
      await EtapeRepository.cocher(ligne.id, !ligne.faite);
      // Cochée, elle ne doit plus sonner (fiche 069)
      void syncItemNotifications();
    } catch (e) {
      afficherBandeau(e instanceof Error ? e.message : t('common.error'));
    }
    void load();
  };

  const toggle = async (entry: EntreeAFaire) => {
    try {
      if (entry.sorte === 'task') {
        const status = await TaskUseCases.toggleComplete(entry.id);
        afficherBandeau(t(status === 'COMPLETED' ? 'tasks.completed' : 'tasks.reopened'));
      } else {
        const reminder = reminders.find(item => item.id === entry.id);
        if (!reminder || entry.fait) return;
        await completeReminder(reminder);
        afficherBandeau(t('reminders.completed'));
      }
    } catch (e) {
      afficherBandeau(e instanceof Error ? e.message : t('common.error'));
    }
    void load();
  };

  const remove = async (entry: EntreeAFaire) => {
    try {
      const result =
        entry.sorte === 'task'
          ? await TaskUseCases.deleteTask(entry.id)
          : await deleteReminder(reminders.find(item => item.id === entry.id) as Rappel);
      void load();
      afficherBandeau(t(entry.sorte === 'task' ? 'tasks.deleted' : 'reminders.deleted'), {
        libelleAction: t('common.undo30'),
        surAction: async () => {
          await result.undo();
          void load();
        },
        dureeMs: 30_000,
      });
    } catch (e) {
      afficherBandeau(e instanceof Error ? e.message : t('common.error'));
    }
  };

  const later = async (entry: EntreeAFaire) => {
    const reminder = reminders.find(item => item.id === entry.id);
    if (!reminder) return;
    await snoozeReminder(reminder, { kind: 'custom', until: addHours(new Date(), 2) });
    afficherBandeau(t('reminders.snoozed'));
    void load();
  };

  const rightActionsOf = (entry: EntreeAFaire): SwipeAction[] => entry.sorte === 'event' ? [] : [
    // A task not done: Focus, in its "⋯" and its swipe (sheet 033)
    ...(entry.sorte === 'task' && !entry.fait
      ? [{ key: 'focus', icon: 'timer-outline' as const, label: t('todoTab.focus'), color: palette.principal.defaut, onPress: () => openFocusForTask(entry) }]
      : []),
    ...(entry.sorte === 'reminder' && !entry.fait
      ? [{ key: 'later', icon: 'time-outline' as const, label: t('todoTab.later'), color: palette.tertiaire.defaut, onPress: () => void later(entry) }]
      : []),
    ...makeStandardRightActions({
      palette,
      onDelete: () => void remove(entry),
      onEdit: () => openEntry(entry),
      deleteLabel: t('common.delete'),
      editLabel: t('common.edit'),
    }),
  ];

  // « Changer en… » dans le menu « ⋯ » seulement (fiche 064 c) : une petite fenêtre, les deux autres sortes
  const menuActionsOf = (entry: EntreeAFaire): SwipeAction[] => {
    if (entry.sorte === 'event') return [];
    const choix = sortesProposees(entry.sorte, { fait: entry.fait, repete: Boolean(entry.repete) }).filter(un => un.permise);
    if (choix.length === 0) return [];
    return [
      {
        key: 'change',
        icon: 'swap-horizontal-outline',
        label: t('changeTo.title'),
        color: palette.principal.defaut,
        onPress: () =>
          GlassAlert.alert(t('changeTo.title'), entry.title, [
            ...choix.map(({ vers }) => ({
              text: t(`changeTo.${vers}`),
              onPress: () => router.push(routeModifier(entry.sorte, entry.id, { vers })),
            })),
            { text: t('common.cancel'), style: 'cancel' as const },
          ]),
      },
    ];
  };

  if (state === 'loading') return <LoadingState />;
  if (state === 'error') return <ErrorState message={error} onRetry={load} />;

  const addPath = filter === 'alert' ? '/tasks/new?alert=1' : '/tasks/new';

  return (
    <View style={{ flex: 1, paddingTop: insets.top }} testID="todo-tab">
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: Espacement.lg, paddingVertical: Espacement.md, gap: Espacement.sm }}>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={{ ...Typographie.enteteMoyen, color: palette.texte.principal }} numberOfLines={1} accessibilityRole="header">
            {t('tab.todo')}
          </Text>
          {/* ⓘ next to the subtitle: the tour of this tab again (sheet 045) */}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Text style={{ ...Typographie.corpsPetit, color: palette.texte.variante, flexShrink: 1 }} numberOfLines={1}>
              {t('todoTab.subtitle', { count: counts.all })}
            </Text>
            <TourInfoButton tour="todo" />
          </View>
        </View>
        <HeaderIconButton
          icon="timer-outline"
          label={t('todoTab.focusA11y')}
          onPress={() => router.push('/focus' as never)}
          color={palette.tertiaire.defaut}
        />
        <SettingsButton />
      </View>

      <TourTarget id="todoFilter">
      <PillTopBar<FiltreAFaire>
        tabs={[
          { key: 'all', label: t('todoTab.all'), count: counts.all },
          // No icons here: on a phone, the words need the room (the bell is on the cards)
          { key: 'alert', label: t('todoTab.alert'), count: counts.alert },
          { key: 'noAlert', label: t('todoTab.noAlert'), count: counts.noAlert },
        ]}
        activeTab={filter}
        onTabChange={setFilter}
      />
      </TourTarget>
      <TagFilterRow tags={tags} selectedId={tagFilter} onSelect={setTagFilter} />

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: Espacement.lg, paddingBottom: HAUTEUR_BARRE_ONGLETS + insets.bottom + 96, gap: Espacement.sm }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={async () => {
              setRefreshing(true);
              await load();
              setRefreshing(false);
            }}
            tintColor={accent}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {sections.length === 0 ? (
          tagFilter ? (
            <EmptyState iconName="pricetag-outline" title={t('tags.filterEmpty')} />
          ) : (
            <EmptyState
              iconName="checkbox-outline"
              title={t(`todoTab.empty.${filter}` as MessageKey)}
              description={t('todoTab.emptyDesc')}
              actionLabel={t('todoTab.add')}
              onAction={() => router.push(addPath as never)}
            />
          )
        ) : (
          sections.map(section => (
            <View key={section.id} style={{ gap: Espacement.sm }} testID={`todo-section-${section.id}`}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: Espacement.xs, marginTop: Espacement.md }}>
                <Ionicons
                  name={SECTION_LOOK[section.id].icon}
                  size={16}
                  color={section.id === 'overdue' ? palette.erreur.defaut : accent}
                />
                <Text style={{ ...Typographie.titreMoyen, color: palette.texte.principal }} accessibilityRole="header">{t(SECTION_LOOK[section.id].labelKey)}</Text>
                <Text style={{ ...Typographie.etiquetteMoyenne, color: palette.texte.variante }}>{section.entrees.length}</Text>
              </View>
              {section.entrees.map(entry => tourTargetIf(`${entry.sorte}-${entry.id}` === firstKey, 'todoCard', (
                <SwipeableItem
                  key={`${entry.sorte}-${entry.id}`}
                  peek={swipeTip.peeking && `${entry.sorte}-${entry.id}` === firstKey}
                  rightActions={rightActionsOf(entry)}
                  menuActions={menuActionsOf(entry)}
                  leftActions={
                    entry.fait || entry.sorte === 'event'
                      ? []
                      : [{ key: 'done', icon: 'checkmark', label: t('todoTab.done'), color: accent, onPress: () => void toggle(entry) }]
                  }
                >
                  <TodoRow
                    entry={entry}
                    tags={etiquettesDe(entry.idsEtiquettes, tags)}
                    onPress={() => openEntry(entry)}
                    onToggle={() => void toggle(entry)}
                    deplie={deplies.includes(`${entry.sorte}-${entry.id}`)}
                    onPlier={() => plier(`${entry.sorte}-${entry.id}`)}
                    onCocherEtape={ligne => void cocherEtape(ligne)}
                    menuTour={`${entry.sorte}-${entry.id}` === firstKey}
                  />
                </SwipeableItem>
              )))}
            </View>
          ))
        )}
      </ScrollView>

      <GlassFloatingActionButton
        label={t('itemForm.save')}
        accessibilityLabel={t('todoTab.add')}
        icon="add"
        onPress={() => setAjoutOuvert(true)}
      />
      {swipeTip.element}
      <FenetreAjouter visible={ajoutOuvert} onClose={() => setAjoutOuvert(false)} />
    </View>
  );
}
