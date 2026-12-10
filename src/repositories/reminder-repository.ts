/**
 * Repository pour les rappels.
 * Encapsule tous les accès SQLite liés aux rappels.
 * Règle : aucun composant UI ne doit importer ce module directement.
 */

import type { SQLiteBindValue } from 'expo-sqlite';
import { getDatabase } from '../database/sqlite';
import { NiveauAlerte, Rappel, ElementListeRappel, RegleRecurrence } from '../domain/entities';
import { niveauChoisiDe } from '../domain/rules/regles-niveau-notif';
import { couleurDeCarte, type IdCouleur } from '../constants/themes-couleurs';
import { parentDeLigne } from './champs-communs';

// ─── Types de paramètres ──────────────────────────────────────────────────────

export interface CreateReminderParams {
  id: string;
  title: string;
  notes?: string;
  scheduledAt: string;
  timezone: string;
  priority: Rappel['priority'];
  actionType: Rappel['actionType'];
  personId?: string;
  requiresConfirmation?: boolean;
  alertLevel?: NiveauAlerte | null;
  /** Its time to do it, in minutes (sheet 033). */
  estimatedMinutes?: number | null;
  /** The colour of its card (sheet 043). */
  color?: IdCouleur | null;
  /** Sheet 060: its parent and its place among the children; the common fields. */
  parentKind?: Rappel['parentKind'] | null;
  parentId?: string | null;
  position?: number | null;
  dueDate?: string | null;
  goalId?: string | null;
  location?: string | null;
  focusMinutes?: number | null;
  recurrenceRuleId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateReminderParams {
  id: string;
  title?: string;
  notes?: string | null;
  scheduledAt?: string;
  priority?: Rappel['priority'];
  status?: Rappel['status'];
  actionType?: Rappel['actionType'];
  personId?: string | null;
  requiresConfirmation?: boolean;
  /** null: it no longer repeats. */
  recurrenceRuleId?: string | null;
  /** null: "Auto". */
  alertLevel?: NiveauAlerte | null;
  /** null: no time to do it (sheet 033). */
  estimatedMinutes?: number | null;
  /** null: the colour of its family (sheet 043). */
  color?: IdCouleur | null;
  /** Sheet 060. null: no parent, no deadline, no goal, no place, no Focus minutes. */
  parentKind?: Rappel['parentKind'] | null;
  parentId?: string | null;
  position?: number | null;
  dueDate?: string | null;
  goalId?: string | null;
  location?: string | null;
  focusMinutes?: number | null;
  notificationId?: string | null;
  snoozedUntil?: string | null;
  updatedAt: string;
  completedAt?: string | null;
  deletedAt?: string | null;
}

// ─── Conversion row → entité ──────────────────────────────────────────────────

function rowToReminder(row: Record<string, unknown>): Rappel {
  return {
    id: row.id as string,
    title: row.title as string,
    notes: (row.notes as string | null) ?? undefined,
    scheduledAt: row.scheduled_at as string,
    timezone: (row.timezone as string) || 'UTC',
    priority: row.priority as Rappel['priority'],
    status: row.status as Rappel['status'],
    actionType: row.action_type as Rappel['actionType'],
    personId: (row.person_id as string | null) ?? undefined,
    requiresConfirmation: (row.requires_confirmation as number | null) === 1,
    alertLevel: niveauChoisiDe(row.alert_level) ?? undefined,
    estimatedMinutes: (row.estimated_minutes as number | null) ?? undefined,
    color: couleurDeCarte(row.color),
    ...parentDeLigne(row),
    dueDate: (row.due_date as string | null) ?? undefined,
    goalId: (row.goal_id as string | null) ?? undefined,
    location: (row.location as string | null) ?? undefined,
    focusMinutes: (row.focus_minutes as number | null) ?? undefined,
    recurrenceRuleId: (row.recurrence_rule_id as string | null) ?? undefined,
    notificationId: (row.notification_id as string | null) ?? undefined,
    snoozedUntil: (row.snoozed_until as string | null) ?? undefined,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
    completedAt: (row.completed_at as string | null) ?? undefined,
    deletedAt: (row.deleted_at as string | null) ?? undefined,
  };
}

/** Une étape d'un rappel, lue dans la table `etapes` (fiche 060). */
function rowToChecklistItem(row: Record<string, unknown>): ElementListeRappel {
  return {
    id: row.id as string,
    reminderId: row.owner_id as string,
    title: row.title as string,
    isCompleted: (row.is_completed as number) === 1,
    position: row.position as number,
  };
}

// ─── Repository ───────────────────────────────────────────────────────────────

export const ReminderRepository = {
  /**
   * Crée un nouveau rappel.
   */
  async create(params: CreateReminderParams): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
      `INSERT INTO reminders (
        id, title, notes, scheduled_at, timezone, priority, status, action_type,
        person_id, recurrence_rule_id, requires_confirmation, alert_level, estimated_minutes, color,
        parent_kind, parent_id, position, due_date, goal_id, location, focus_minutes, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, 'UPCOMING', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      params.id,
      params.title,
      params.notes ?? null,
      params.scheduledAt,
      params.timezone,
      params.priority,
      params.actionType,
      params.personId ?? null,
      params.recurrenceRuleId ?? null,
      params.requiresConfirmation ? 1 : 0,
      params.alertLevel ?? null,
      params.estimatedMinutes ?? null,
      params.color ?? null,
      params.parentKind ?? null,
      params.parentId ?? null,
      params.position ?? null,
      params.dueDate ?? null,
      params.goalId ?? null,
      params.location ?? null,
      params.focusMinutes ?? null,
      params.createdAt,
      params.updatedAt
    );
  },

  /**
   * Met à jour les champs modifiés d'un rappel.
   */
  async update(params: UpdateReminderParams): Promise<void> {
    const setClauses: string[] = [];
    const values: SQLiteBindValue[] = [];

    if (params.title !== undefined) {
      setClauses.push('title = ?');
      values.push(params.title);
    }
    if (params.notes !== undefined) {
      setClauses.push('notes = ?');
      values.push(params.notes);
    }
    if (params.scheduledAt !== undefined) {
      setClauses.push('scheduled_at = ?');
      values.push(params.scheduledAt);
    }
    if (params.priority !== undefined) {
      setClauses.push('priority = ?');
      values.push(params.priority);
    }
    if (params.status !== undefined) {
      setClauses.push('status = ?');
      values.push(params.status);
    }
    if (params.actionType !== undefined) {
      setClauses.push('action_type = ?');
      values.push(params.actionType);
    }
    if (params.requiresConfirmation !== undefined) {
      setClauses.push('requires_confirmation = ?');
      values.push(params.requiresConfirmation ? 1 : 0);
    }
    if (params.recurrenceRuleId !== undefined) {
      setClauses.push('recurrence_rule_id = ?');
      values.push(params.recurrenceRuleId);
    }
    if (params.alertLevel !== undefined) {
      setClauses.push('alert_level = ?');
      values.push(params.alertLevel);
    }
    if (params.estimatedMinutes !== undefined) {
      setClauses.push('estimated_minutes = ?');
      values.push(params.estimatedMinutes);
    }
    if (params.color !== undefined) {
      setClauses.push('color = ?');
      values.push(params.color);
    }
    if (params.parentKind !== undefined) {
      setClauses.push('parent_kind = ?');
      values.push(params.parentKind);
    }
    if (params.parentId !== undefined) {
      setClauses.push('parent_id = ?');
      values.push(params.parentId);
    }
    if (params.position !== undefined) {
      setClauses.push('position = ?');
      values.push(params.position);
    }
    if (params.dueDate !== undefined) {
      setClauses.push('due_date = ?');
      values.push(params.dueDate);
    }
    if (params.goalId !== undefined) {
      setClauses.push('goal_id = ?');
      values.push(params.goalId);
    }
    if (params.location !== undefined) {
      setClauses.push('location = ?');
      values.push(params.location);
    }
    if (params.focusMinutes !== undefined) {
      setClauses.push('focus_minutes = ?');
      values.push(params.focusMinutes);
    }
    if (params.personId !== undefined) {
      setClauses.push('person_id = ?');
      values.push(params.personId);
    }
    if (params.notificationId !== undefined) {
      setClauses.push('notification_id = ?');
      values.push(params.notificationId);
    }
    if (params.snoozedUntil !== undefined) {
      setClauses.push('snoozed_until = ?');
      values.push(params.snoozedUntil);
    }
    if (params.completedAt !== undefined) {
      setClauses.push('completed_at = ?');
      values.push(params.completedAt);
    }
    if (params.deletedAt !== undefined) {
      setClauses.push('deleted_at = ?');
      values.push(params.deletedAt);
    }

    setClauses.push('updated_at = ?');
    values.push(params.updatedAt);

    values.push(params.id);

    const db = await getDatabase();
    await db.runAsync(
      `UPDATE reminders SET ${setClauses.join(', ')} WHERE id = ?`,
      ...values
    );
  },

  /**
   * Suppression logique d'un rappel (soft delete).
   * BR-008/DELETE : le rappel reste en base avec deleted_at renseigné.
   */
  async softDelete(id: string, now: string): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
      `UPDATE reminders SET status = 'DELETED', deleted_at = ?, updated_at = ? WHERE id = ?`,
      now, now, id
    );
  },

  /**
   * Annule une suppression logique (undo, avant expiration des 30 secondes).
   */
  async undoDelete(id: string, now: string): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
      `UPDATE reminders SET status = 'UPCOMING', deleted_at = NULL, updated_at = ? WHERE id = ?`,
      now, id
    );
  },

  /**
   * Récupère un rappel par son ID (sans les supprimés).
   */
  async findById(id: string): Promise<Rappel | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<Record<string, unknown>>(
      'SELECT * FROM reminders WHERE id = ? AND deleted_at IS NULL',
      id
    );
    return row ? rowToReminder(row) : null;
  },

  /**
   * Récupère tous les rappels actifs (non supprimés), triés par date.
   */
  /** The reminders linked to a person, as main person or among others, oldest first. */
  async findByPerson(personId: string): Promise<Rappel[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<Record<string, unknown>>(
      `SELECT * FROM reminders
       WHERE deleted_at IS NULL
         AND (person_id = ? OR id IN (SELECT reminder_id FROM reminder_persons WHERE person_id = ?))
       ORDER BY scheduled_at ASC`,
      personId,
      personId
    );
    return rows.map(rowToReminder);
  },

  /**
   * Every person of it, the main one first. Falls back on the main person alone for a row
   * restored from a backup made before the people table existed.
   */
  async findPersonIds(id: string): Promise<string[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<{ person_id: string }>(
      `SELECT person_id FROM reminders WHERE id = ? AND person_id IS NOT NULL
       UNION ALL
       SELECT person_id FROM reminder_persons WHERE reminder_id = ?`,
      id,
      id
    );
    return [...new Set(rows.map(row => row.person_id))];
  },

  /** Replaces its people; the first one becomes the main person. */
  async setPersons(id: string, personIds: readonly string[]): Promise<void> {
    const db = await getDatabase();
    const unique = [...new Set(personIds)];
    await db.runAsync(`DELETE FROM reminder_persons WHERE reminder_id = ?`, id);
    for (const personId of unique) {
      await db.runAsync(`INSERT OR IGNORE INTO reminder_persons (reminder_id, person_id) VALUES (?, ?)`, id, personId);
    }
    await db.runAsync(`UPDATE reminders SET person_id = ? WHERE id = ?`, unique[0] ?? null, id);
  },


  async findAll(): Promise<Rappel[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<Record<string, unknown>>(
      `SELECT * FROM reminders WHERE deleted_at IS NULL ORDER BY scheduled_at ASC`
    );
    return rows.map(rowToReminder);
  },

  /**
   * Rappels du jour : prévus pour la date donnée (comparaison en date locale).
   */
  async findForDate(dateIso: string): Promise<Rappel[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<Record<string, unknown>>(
      `SELECT * FROM reminders
       WHERE deleted_at IS NULL
         AND status NOT IN ('COMPLETED', 'DELETED')
         AND (DATE(scheduled_at, 'localtime') = ? OR DATE(scheduled_at) = ?)
       ORDER BY scheduled_at ASC`,
      dateIso, dateIso
    );
    return rows.map(rowToReminder);
  },

  /**
   * Rappels dans un état donné (ex: tous les UPCOMING pour le scheduler).
   */
  async findByStatus(status: Rappel['status']): Promise<Rappel[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<Record<string, unknown>>(
      `SELECT * FROM reminders WHERE status = ? AND deleted_at IS NULL ORDER BY scheduled_at ASC`,
      status
    );
    return rows.map(rowToReminder);
  },

  /**
   * Rappels manqués (TRIGGERED mais sans action de l'utilisateur).
   * Utilisé pour générer les suggestions de replanification.
   */
  async findMissed(): Promise<Rappel[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<Record<string, unknown>>(
      `SELECT * FROM reminders WHERE status = 'MISSED' AND deleted_at IS NULL ORDER BY scheduled_at DESC`
    );
    return rows.map(rowToReminder);
  },

  /**
   * Rappels récurrents actifs dont scheduledAt est dans le passé (DEF-03).
   * Utilisé par la réconciliation au démarrage pour avancer les occurrences en retard.
   */
  async findOverdueRecurring(nowIso: string): Promise<Rappel[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<Record<string, unknown>>(
      `SELECT * FROM reminders
       WHERE deleted_at IS NULL
         AND status IN ('UPCOMING', 'SNOOZED')
         AND recurrence_rule_id IS NOT NULL
         AND scheduled_at < ?
       ORDER BY scheduled_at ASC`,
      nowIso
    );
    return rows.map(rowToReminder);
  },

  // ─── Checklist : les étapes du rappel, dans la table `etapes` depuis la fiche 060 ─────────

  async createChecklistItem(item: Omit<ElementListeRappel, 'isCompleted'>): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
      `INSERT INTO etapes (id, owner_kind, owner_id, parent_step_id, title, is_completed, position, created_at)
       VALUES (?, 'reminder', ?, NULL, ?, 0, ?, ?)`,
      item.id, item.reminderId, item.title, item.position, new Date().toISOString()
    );
  },

  async updateChecklistItem(id: string, isCompleted: boolean): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
      `UPDATE etapes SET is_completed = ?, completed_at = ? WHERE id = ?`,
      isCompleted ? 1 : 0, isCompleted ? new Date().toISOString() : null, id
    );
  },

  async deleteChecklistItem(id: string): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
      `DELETE FROM etapes WHERE id = ?`, id
    );
  },

  async findChecklistItems(reminderId: string): Promise<ElementListeRappel[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<Record<string, unknown>>(
      `SELECT * FROM etapes WHERE owner_kind = 'reminder' AND owner_id = ? AND parent_step_id IS NULL ORDER BY position ASC`,
      reminderId
    );
    return rows.map(rowToChecklistItem);
  },

  // ─── Règle de récurrence ───────────────────────────────────────────────────

  async createRecurrenceRule(rule: RegleRecurrence): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
      `INSERT INTO recurrence_rules (id, type, interval_val, days_of_week, day_of_month, week_position, end_date)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      rule.id,
      rule.type,
      rule.interval,
      rule.daysOfWeek ? JSON.stringify(rule.daysOfWeek) : null,
      rule.dayOfMonth ?? null,
      rule.weekPosition ?? null,
      rule.endDate ?? null
    );
  },

  async findRecurrenceRule(id: string): Promise<RegleRecurrence | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<Record<string, unknown>>(
      `SELECT * FROM recurrence_rules WHERE id = ?`, id
    );
    if (!row) return null;
    return {
      id: row.id as string,
      type: row.type as RegleRecurrence['type'],
      interval: row.interval_val as number,
      daysOfWeek: (() => {
        if (!row.days_of_week || typeof row.days_of_week !== 'string') return undefined;
        try {
          return JSON.parse(row.days_of_week);
        } catch {
          return undefined;
        }
      })(),
      dayOfMonth: (row.day_of_month as number | null) ?? undefined,
      weekPosition: (row.week_position as RegleRecurrence['weekPosition'] | null) ?? undefined,
      endDate: (row.end_date as string | null) ?? undefined,
    };
  },
};
