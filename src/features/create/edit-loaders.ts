/**
 * What the forms read before changing a saved item (sheet 022): one function per family, which
 * returns the values the form shows, or null when the item no longer exists.
 */

import type { NiveauChoisi, SorteEvenement, SorteMoment, Rappel, PrioriteRappel, StatutTache } from '@/domain/entities';
import { recurrenceSimpleDe, separerMomentAlerte, type RecurrenceSimple } from '@/domain/rules/regles-modification';
import { sorteMomentDe } from '@/domain/rules/regles-sortes-moments';
import { niveauChoisiDe } from '@/domain/rules/regles-niveau-notif';
import { EventRepository } from '@/repositories/event-repository';
import { ReminderRepository } from '@/repositories/reminder-repository';
import { TagRepository } from '@/repositories/tag-repository';
import { TaskRepository } from '@/repositories/task-repository';
import type { IdCouleur } from '@/constants/themes-couleurs';

/** A "To do" opened to be changed: a reminder (it rings) or a task (it does not). */
export interface TodoEditTarget {
  kind: 'reminder' | 'task';
  id: string;
}

export interface TodoEditValues {
  title: string;
  notes: string;
  day: string | undefined;
  time: { hour: number; minute: number };
  priority: PrioriteRappel;
  actionType: Rappel['actionType'];
  /** It repeats; `recurrence` is null when the form cannot show how (the rule is kept). */
  repeat: boolean;
  recurrence: RecurrenceSimple | null;
  confirm: boolean;
  /** The level chosen for a reminder (sheet 023), null for "Auto". */
  alertLevel: NiveauChoisi | null;
  dueDate: string | undefined;
  estimatedMinutes: number | undefined;
  /** The colour of its card (sheet 043), null for its family's. */
  color: IdCouleur | null;
  personIds: string[];
  tagIds: string[];
  /** The saved alert time of a reminder, to tell whether the person moved it. */
  scheduledAt: Date | null;
  /** The saved status of a task, from which the new one follows. */
  status: StatutTache | null;
  /** Où ça se fait (fiche 064). */
  location: string;
  /** Faite (cochée) : elle garde sa sorte (fiche 064 c). */
  done: boolean;
}

export async function loadTodoForEdit(target: TodoEditTarget): Promise<TodoEditValues | null> {
  if (target.kind === 'reminder') {
    const reminder = await ReminderRepository.findById(target.id);
    if (!reminder) return null;
    const scheduledAt = new Date(reminder.scheduledAt);
    const { jour, heure } = separerMomentAlerte(scheduledAt);
    const [personIds, tagIds, rule] = await Promise.all([
      ReminderRepository.findPersonIds(reminder.id),
      TagRepository.findIdsFor('reminder', reminder.id),
      reminder.recurrenceRuleId ? ReminderRepository.findRecurrenceRule(reminder.recurrenceRuleId) : Promise.resolve(null),
    ]);
    return {
      title: reminder.title,
      notes: reminder.notes ?? '',
      day: jour,
      time: heure,
      priority: reminder.priority,
      actionType: reminder.actionType,
      repeat: Boolean(rule),
      recurrence: recurrenceSimpleDe(rule),
      confirm: Boolean(reminder.requiresConfirmation),
      alertLevel: niveauChoisiDe(reminder.alertLevel),
      dueDate: undefined,
      estimatedMinutes: reminder.estimatedMinutes,
      color: reminder.color ?? null,
      personIds,
      tagIds,
      scheduledAt,
      status: null,
      location: reminder.location ?? '',
      done: reminder.status === 'COMPLETED',
    };
  }

  const task = await TaskRepository.findById(target.id);
  if (!task) return null;
  const [personIds, tagIds] = await Promise.all([
    TaskRepository.findPersonIds(task.id),
    TagRepository.findIdsFor('task', task.id),
  ]);
  return {
    title: task.title,
    notes: task.description ?? '',
    day: task.scheduledDate,
    time: { hour: 9, minute: 0 },
    priority: task.priority,
    actionType: 'NONE',
    repeat: false,
    recurrence: null,
    confirm: false,
    alertLevel: null,
    dueDate: task.dueDate,
    estimatedMinutes: task.estimatedMinutes,
    color: task.color ?? null,
    personIds,
    tagIds,
    scheduledAt: null,
    status: task.status,
    location: task.location ?? '',
    done: task.status === 'COMPLETED',
  };
}

export interface MomentEditValues {
  title: string;
  notes: string;
  startAt: Date;
  endAt: Date;
  location: string;
  travelBufferMinutes: number;
  type: SorteEvenement;
  momentKind: SorteMoment;
  alertLevel: NiveauChoisi | null;
  /** Normale when none was chosen (sheet 032). */
  priority: PrioriteRappel;
  /** The colour of its card (sheet 043), null for its family's. */
  color: IdCouleur | null;
  personIds: string[];
  tagIds: string[];
}

export async function loadMomentForEdit(id: string): Promise<MomentEditValues | null> {
  const event = await EventRepository.findById(id);
  if (!event) return null;
  const [persons, tagIds] = await Promise.all([EventRepository.findEventPersons(id), TagRepository.findIdsFor('event', id)]);
  return {
    title: event.title,
    notes: event.notes ?? '',
    startAt: new Date(event.startAt),
    endAt: new Date(event.endAt),
    location: event.location ?? '',
    travelBufferMinutes: event.travelBufferMinutes ?? 0,
    type: event.type,
    momentKind: sorteMomentDe(event.momentKind),
    alertLevel: niveauChoisiDe(event.alertLevel),
    priority: event.priority ?? 'NORMAL',
    color: event.color ?? null,
    personIds: persons.map(person => person.id),
    tagIds,
  };
}
