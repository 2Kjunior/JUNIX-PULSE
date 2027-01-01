/**
 * The Day view of the Planning (study 001, 12.4; sheets 026 and 027), with the design of the
 * earlier Day view: the summary and its legend, the tasks of the day in small GlowCards, the free
 * hours in dashed lines ("Créneau disponible"), the "MAINTENANT" badge, and every moment and
 * reminder as a GlowCard in the colours of its kind. What is new is the scale: each card is at
 * its exact time, its height follows its length, and cards that meet share the width side by side.
 * A long press on a moment or a reminder lifts it; it moves by quarters of an hour.
 */
import { Ionicons } from '@expo/vector-icons';
import { format, isToday } from 'date-fns';
import { memo, useMemo, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
// The ScrollView of the gestures: a scroll cancels the tap of a card under the finger (sheet 031)
import { ScrollView } from 'react-native-gesture-handler';

import { GlowCard } from '@/components/ui/GlowCard';
import { allurePlanning, couleursPlanning, legendePlanning } from '@/constants/allure-planning';
import type { PaletteTheme } from '@/constants/palettes';
import { Rayon, Espacement, HAUTEUR_BARRE_ONGLETS, Typographie } from '@/constants/theme';
import type { Evenement, Rappel, Tache } from '@/domain/entities';
import type { EvenementTelephone } from '@/domain/rules/regles-agenda-telephone';
import {
  HAUTEUR_HEURE_JOUR,
  heuresJour,
  heuresLibres,
  disposerJour,
  minutesPourDecalage,
  minutesDuJour,
  PAS_MINUTES,
} from '@/domain/rules/regles-deplacement-planning';
import { useTheme } from '@/hooks/use-theme';
import { useStylesDuTheme } from '@/hooks/use-styles-du-theme';
import { useT } from '@/i18n';
import type { EtapeDuJour } from '@/domain/rules/regles-etapes-du-jour';
import { sansSonnerie, sonneCommeAlarme } from '@/domain/rules/regles-niveau-notif';

import { DraggableBlock } from './DraggableBlock';
import { PlanningCard } from './PlanningCard';
import { couleurCarte } from '@/constants/familles';

const HOURS_WIDTH = 52;
/** Under this width a card shows its badge as an icon and its time under the title. */
const NARROW_CARD_WIDTH = 150;

export interface DayTimeGridProps {
  date: Date;
  events: Evenement[];
  reminders: Rappel[];
  tasks: Tache[];
  deviceEvents: EvenementTelephone[];
  /** Les étapes à heure du jour (fiche 069) : hors de l'heure de leur chose, une carte ; sinon, sa note. */
  steps?: EtapeDuJour[];
  onOpenStep?: (step: EtapeDuJour) => void;
  onOpenEvent: (event: Evenement) => void;
  onOpenReminder: (reminder: Rappel) => void;
  onOpenTask: (task: Tache) => void;
  onMoveEvent: (event: Evenement, minutes: number, days: number) => void;
  onMoveReminder: (reminder: Rappel, minutes: number, days: number) => void;
  onAddAt: (hour: number) => void;
  onDeviceTouched: (title: string) => void;
  /** The step of a move, in minutes (Planning settings, sheet 028); a quarter of an hour by default. */
  step?: number;
}

type DayCard =
  | { key: string; kind: 'event'; event: Evenement; startMin: number; endMin: number }
  | { key: string; kind: 'reminder'; reminder: Rappel; startMin: number; endMin: number }
  | { key: string; kind: 'step'; step: EtapeDuJour; startMin: number; endMin: number }
  | { key: string; kind: 'device'; device: EvenementTelephone; startMin: number; endMin: number };

/** Minutes since the start of the day shown, kept inside the day for a card that starts or ends on another. */
/** "14:00", or "14:00 – 16:30" when it has a time to do it (sheet 033). */
function reminderTime(reminder: Rappel): string {
  const start = new Date(reminder.scheduledAt);
  if (!reminder.estimatedMinutes) return format(start, 'HH:mm');
  return `${format(start, 'HH:mm')} – ${format(new Date(start.getTime() + reminder.estimatedMinutes * 60_000), 'HH:mm')}`;
}

function minutesWithin(date: Date, day: Date): number {
  const startOfDay = new Date(day.getFullYear(), day.getMonth(), day.getDate());
  const diff = Math.round((date.getTime() - startOfDay.getTime()) / 60000);
  return Math.min(24 * 60, Math.max(0, diff));
}

export const DayTimeGrid = memo(function DayTimeGrid({
  date,
  events,
  reminders,
  tasks,
  deviceEvents,
  steps = [],
  onOpenStep,
  onOpenEvent,
  onOpenReminder,
  onOpenTask,
  onMoveEvent,
  onMoveReminder,
  onAddAt,
  onDeviceTouched,
  step = PAS_MINUTES,
}: DayTimeGridProps) {
  const t = useT();
  const { theme } = useTheme();
  const styles = useStylesDuTheme(makeDayGridStyles);
  const [width, setWidth] = useState(0);
  const [lifted, setLifted] = useState(false);

  const cards = useMemo<DayCard[]>(() => {
    const list: DayCard[] = [];
    for (const event of events) {
      list.push({
        key: `e-${event.id}`,
        kind: 'event',
        event,
        startMin: minutesWithin(new Date(event.startAt), date),
        endMin: minutesWithin(new Date(event.endAt), date),
      });
    }
    for (const reminder of reminders) {
      const startMin = minutesDuJour(new Date(reminder.scheduledAt));
      // Its time to do it fills the grid (sheet 033); without one, a point as before
      list.push({ key: `r-${reminder.id}`, kind: 'reminder', reminder, startMin, endMin: startMin + (reminder.estimatedMinutes ?? 0) });
    }
    for (const device of deviceEvents.filter(d => !d.allDay)) {
      list.push({
        key: `d-${device.id}`,
        kind: 'device',
        device,
        startMin: minutesWithin(device.startAt, date),
        endMin: minutesWithin(device.endAt, date),
      });
    }
    for (const step of steps) {
      // À l'heure d'une chose présente, elle se lit dans sa carte
      if (step.pendant && [...events, ...reminders].some(chose => chose.id === step.parent.id)) continue;
      const startMin = minutesDuJour(step.instant);
      list.push({ key: `s-${step.id}`, kind: 'step', step, startMin, endMin: startMin });
    }
    return list;
  }, [events, reminders, deviceEvents, steps, date]);

  const { premier, dernier } = heuresJour(cards);
  const hours = Array.from({ length: dernier - premier }, (_, i) => premier + i);
  const boxes = useMemo(
    () => new Map(disposerJour(cards.map(c => ({ id: c.key, startMin: c.startMin, endMin: c.endMin })), premier, HAUTEUR_HEURE_JOUR).map(b => [b.id, b])),
    [cards, premier]
  );
  const free = heuresLibres(cards, premier, dernier, HAUTEUR_HEURE_JOUR);
  const occupied = hours.length - free.length;
  const allDay = deviceEvents.filter(d => d.allDay);
  const now = new Date();
  const nowTop = isToday(date) ? ((minutesDuJour(now) - premier * 60) / 60) * HAUTEUR_HEURE_JOUR : null;
  const quarter = (HAUTEUR_HEURE_JOUR * step) / 60;
  const taskColor = couleursPlanning(theme).aFaire;

  return (
    <ScrollView
      scrollEnabled={!lifted}
      contentContainerStyle={[styles.content, { paddingBottom: HAUTEUR_BARRE_ONGLETS + 110 }]}
      showsVerticalScrollIndicator={false}
    >
      {/* The summary and the legend, as on the earlier Day view */}
      <View style={styles.summaryBar}>
        <View style={styles.summaryInfo}>
          <Text style={styles.summaryTitle}>
            {t(occupied > 1 ? 'timetable.occupiedMany' : 'timetable.occupiedOne', { count: occupied })}
          </Text>
          <Text style={styles.summarySub}>
            {t('timetable.counts', { events: events.length, reminders: reminders.length, tasks: tasks.length })}
          </Text>
        </View>
        {/* The colours of the theme (sheet 061) */}
        <View style={styles.legendRow}>
          {legendePlanning(theme).map(ligne => (
            <View key={ligne.cleLibelle} style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: ligne.couleur }]} />
              <Text style={styles.legendText}>{t(ligne.cleLibelle)}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Without a time: the tasks of the day, and the whole-day events of the phone */}
      {(tasks.length > 0 || allDay.length > 0) && (
        <View style={styles.tasksSection}>
          <View style={styles.tasksHeader}>
            <Ionicons name="checkbox-outline" size={16} color={taskColor} />
            <Text style={[styles.tasksTitle, { color: taskColor }]}>{t('planning.noTimeCount', { count: tasks.length + allDay.length })}</Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tasksRow}>
            {tasks.map((task, index) => (
              <GlowCard
                key={task.id}
                index={index}
                tone="success"
                intensity="soft"
                accentColor={task.color ? couleurCarte(theme, task.color, 'todo') : taskColor}
                style={styles.taskMiniCard}
                contentStyle={styles.taskMiniInner}
                onPress={() => onOpenTask(task)}
                accessibilityLabel={t('timetable.taskA11y', { title: task.title, done: task.status === 'COMPLETED' ? t('timetable.doneSuffix') : '' })}
              >
                <View style={styles.taskMiniContent}>
                  <Ionicons name={task.status === 'COMPLETED' ? 'checkmark-circle' : 'ellipse-outline'} size={16} color={task.color ? couleurCarte(theme, task.color, 'todo') : taskColor} />
                  <Text style={styles.taskMiniTitle} numberOfLines={1}>{task.title}</Text>
                  {task.estimatedMinutes ? (
                    <Text style={[styles.taskMiniDuration, { color: task.color ? couleurCarte(theme, task.color, 'todo') : taskColor }]}>{task.estimatedMinutes}m</Text>
                  ) : null}
                </View>
              </GlowCard>
            ))}
            {allDay.map(device => (
              <GlowCard
                key={device.id}
                tone="neutral"
                style={styles.taskMiniCard}
                contentStyle={styles.taskMiniInner}
                onPress={() => onDeviceTouched(device.title)}
                accessibilityLabel={device.title}
              >
                <View style={styles.taskMiniContent}>
                  <Ionicons name="phone-portrait-outline" size={16} color={theme.succes.defaut} />
                  <Text style={styles.taskMiniTitle} numberOfLines={1}>{device.title}</Text>
                </View>
              </GlowCard>
            ))}
          </ScrollView>
        </View>
      )}

      <View style={styles.grid}>
        <View style={{ width: HOURS_WIDTH }}>
          {hours.map(hour => {
            const current = isToday(date) && now.getHours() === hour;
            return (
              <View key={hour} style={{ height: HAUTEUR_HEURE_JOUR }}>
                <Text style={[styles.hourText, current && styles.hourTextCurrent]}>{String(hour).padStart(2, '0')}:00</Text>
              </View>
            );
          })}
        </View>

        <View style={[styles.area, { height: hours.length * HAUTEUR_HEURE_JOUR }]} onLayout={event => setWidth(event.nativeEvent.layout.width)}>
          {hours.map((hour, index) => (
            <View key={hour} pointerEvents="none" style={[styles.hourLine, { top: index * HAUTEUR_HEURE_JOUR }]} />
          ))}

          {/* A free hour: "Créneau disponible", touch it to add something at that hour */}
          {free.map(hour => (
            <TouchableOpacity
              key={`free-${hour}`}
              style={[styles.freeSlot, { top: (hour - premier) * HAUTEUR_HEURE_JOUR + 6 }]}
              onPress={() => onAddAt(hour)}
              activeOpacity={0.65}
              accessibilityRole="button"
              accessibilityLabel={t('timetable.freeA11y', { hour })}
            >
              <Text style={styles.freeSlotText} numberOfLines={1}>{t('timetable.free')}</Text>
              <Ionicons name="add" size={14} color={theme.principal.defaut} />
            </TouchableOpacity>
          ))}

          {width > 0 &&
            cards.map((card, index) => {
              const box = boxes.get(card.key);
              if (!box) return null;
              const columnWidth = (width - 2) / box.colonnes;
              const look =
                card.kind === 'event'
                  ? allurePlanning(theme, 'event', { sorteMoment: card.event.momentKind, couleurChoisie: card.event.color })
                  : card.kind === 'reminder'
                    ? allurePlanning(theme, 'reminder', { priorite: card.reminder.priority, couleurChoisie: card.reminder.color })
                    : card.kind === 'step'
                      ? allurePlanning(theme, card.step.parent.sorte, { sorteMoment: card.step.parent.sorteMoment, couleurChoisie: card.step.parent.couleur })
                      : allurePlanning(theme, 'device');
              const title = card.kind === 'event' ? card.event.title : card.kind === 'reminder' ? card.reminder.title : card.kind === 'step' ? card.step.titre : card.device.title;
              const time =
                card.kind === 'event'
                  ? `${format(new Date(card.event.startAt), 'HH:mm')} – ${format(new Date(card.event.endAt), 'HH:mm')}`
                  : card.kind === 'reminder'
                    ? reminderTime(card.reminder)
                    : card.kind === 'step'
                      ? format(card.step.instant, 'HH:mm')
                      : `${format(card.device.startAt, 'HH:mm')} – ${format(card.device.endAt, 'HH:mm')}`;
              const chose = card.kind === 'event' ? card.event.id : card.kind === 'reminder' ? card.reminder.id : null;
              const sesEtapes = steps
                .filter(step => step.pendant && step.parent.id === chose)
                .map(step => `${format(step.instant, 'HH:mm')} · ${step.titre}`)
                .join('\n');
              return (
                <DraggableBlock
                  key={card.key}
                  style={[
                    styles.cardBox,
                    { top: box.top + 1, height: box.height, left: box.colonne * columnWidth, width: columnWidth - 4 },
                  ]}
                  stepY={quarter}
                  movable={card.kind === 'event' || card.kind === 'reminder'}
                  onLift={setLifted}
                  accessibilityLabel={t('planning.cardA11y', { title, time })}
                  onPress={() => {
                    if (card.kind === 'event') onOpenEvent(card.event);
                    else if (card.kind === 'reminder') onOpenReminder(card.reminder);
                    else if (card.kind === 'step') onOpenStep?.(card.step);
                    else onDeviceTouched(card.device.title);
                  }}
                  onDrop={drop => {
                    const minutes = minutesPourDecalage(drop.dy, HAUTEUR_HEURE_JOUR, step);
                    if (minutes === 0) return;
                    if (card.kind === 'event') onMoveEvent(card.event, minutes, 0);
                    else if (card.kind === 'reminder') onMoveReminder(card.reminder, minutes, 0);
                  }}
                  onMoveBy={(minutes, days) => {
                    // With a screen reader, a move is one step
                    const by = Math.sign(minutes) * step;
                    if (card.kind === 'event') onMoveEvent(card.event, by, days);
                    else if (card.kind === 'reminder') onMoveReminder(card.reminder, by, days);
                  }}
                >
                  <PlanningCard
                    look={look}
                    title={title}
                    time={time}
                    index={index}
                    height={box.height}
                    place={card.kind === 'event' ? card.event.location : card.kind === 'device' ? card.device.location : null}
                    note={sesEtapes || (card.kind === 'reminder' ? card.reminder.notes : card.kind === 'step' ? card.step.parent.titre : null)}
                    showOptions={card.kind === 'reminder' && box.colonnes <= 2}
                    narrow={columnWidth < NARROW_CARD_WIDTH}
                    alarm={card.kind === 'reminder' ? sonneCommeAlarme(card.reminder) : card.kind === 'event' ? sonneCommeAlarme(card.event) : false}
                    silent={card.kind === 'reminder' ? sansSonnerie(card.reminder) : card.kind === 'event' ? sansSonnerie(card.event) : false}
                  />
                </DraggableBlock>
              );
            })}

          {/* "MAINTENANT", over the cards */}
          {nowTop !== null && nowTop >= 0 && (
            <View pointerEvents="none" style={[styles.nowLineContainer, { top: nowTop - 8 }]}>
              <View style={styles.nowBadge}>
                <View style={styles.nowPulseDot} />
                <Text style={styles.nowBadgeText}>{t('timetable.now', { time: format(now, 'HH:mm') })}</Text>
              </View>
              <View style={styles.nowLine} />
            </View>
          )}
        </View>
      </View>
      <Text style={styles.hint}>{t('planning.dragHint')}</Text>
    </ScrollView>
  );
});

function makeDayGridStyles(theme: PaletteTheme) {
  const isLight = theme.mode === 'light';
  return StyleSheet.create({
    content: { paddingHorizontal: Espacement.md, paddingTop: Espacement.xs },
    summaryBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      flexWrap: 'wrap',
      gap: Espacement.xs,
      backgroundColor: isLight ? theme.surface.conteneur : 'rgba(26, 30, 46, 0.85)',
      borderRadius: Rayon.lg,
      paddingHorizontal: Espacement.md,
      paddingVertical: Espacement.sm + 2,
      borderWidth: 1,
      borderColor: isLight ? theme.contour.variante : 'rgba(208, 188, 255, 0.16)',
      marginBottom: Espacement.md,
    },
    summaryInfo: { gap: 2 },
    summaryTitle: { ...Typographie.titreMoyen, color: theme.texte.principal, fontWeight: '700' },
    summarySub: { ...Typographie.etiquettePetite, color: theme.texte.variante, fontSize: 12 },
    legendRow: { flexDirection: 'row', alignItems: 'center', gap: Espacement.sm },
    legendItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    legendDot: { width: 6, height: 6, borderRadius: 3 },
    legendText: { ...Typographie.etiquettePetite, color: theme.texte.variante, fontSize: 12 },
    tasksSection: { marginBottom: Espacement.md, gap: Espacement.xs },
    tasksHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 4 },
    tasksTitle: { ...Typographie.etiquetteMoyenne, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5 },
    tasksRow: { paddingVertical: 4, gap: Espacement.sm },
    taskMiniCard: { minWidth: 140, maxWidth: 220 },
    taskMiniInner: { paddingHorizontal: Espacement.md, paddingVertical: Espacement.sm },
    taskMiniContent: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    taskMiniTitle: { ...Typographie.corpsPetit, color: theme.texte.principal, fontWeight: '600', flexShrink: 1 },
    taskMiniDuration: { ...Typographie.etiquettePetite, fontSize: 12, fontWeight: '600' },
    grid: { flexDirection: 'row' },
    hourText: { ...Typographie.etiquetteMoyenne, color: theme.texte.variante, fontWeight: '600', fontVariant: ['tabular-nums'], marginTop: -2 },
    hourTextCurrent: { color: theme.principal.defaut, fontWeight: '800' },
    area: { flex: 1, position: 'relative' },
    hourLine: {
      position: 'absolute',
      left: 0,
      right: 0,
      height: 1,
      backgroundColor: isLight ? theme.contour.variante : 'rgba(255, 255, 255, 0.08)',
    },
    freeSlot: {
      position: 'absolute',
      left: 0,
      right: 2,
      height: HAUTEUR_HEURE_JOUR - 12,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: Espacement.sm,
      borderRadius: Rayon.md,
      borderWidth: 1,
      borderStyle: 'dashed',
      borderColor: isLight ? theme.contour.variante : 'rgba(255, 255, 255, 0.08)',
      backgroundColor: isLight ? theme.surface.haut : 'rgba(255, 255, 255, 0.015)',
    },
    freeSlotText: { ...Typographie.etiquettePetite, color: theme.texte.desactive, fontSize: 12, flexShrink: 1 },
    cardBox: { position: 'absolute' },
    nowLineContainer: { position: 'absolute', left: 0, right: 0, zIndex: 60, flexDirection: 'row', alignItems: 'center' },
    nowBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: theme.principal.defaut,
      borderRadius: Rayon.plein,
      paddingHorizontal: 6,
      paddingVertical: 2,
      marginRight: 4,
    },
    nowPulseDot: { width: 5, height: 5, borderRadius: 2.5, backgroundColor: '#FFFFFF' },
    nowBadgeText: { ...Typographie.etiquettePetite, color: '#FFFFFF', fontWeight: '800', fontSize: 12 },
    nowLine: { flex: 1, height: 2, backgroundColor: theme.principal.defaut },
    hint: { ...Typographie.etiquettePetite, color: theme.texte.variante, textAlign: 'center', marginTop: Espacement.md },
  });
}
