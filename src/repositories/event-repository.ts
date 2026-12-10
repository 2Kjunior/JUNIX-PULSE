/**
 * Repository pour la gestion des événements et de leurs personnes associées.
 */

import type { SQLiteBindValue } from 'expo-sqlite';
import { getDatabase } from '../database/sqlite';
import { Evenement, Personne, PrioriteRappel } from '../domain/entities';
import { niveauChoisiDe } from '../domain/rules/regles-niveau-notif';
import { couleurDeCarte } from '../constants/themes-couleurs';
import { parentDeLigne } from './champs-communs';

const PRIORITIES: readonly PrioriteRappel[] = ['LOW', 'NORMAL', 'HIGH', 'URGENT'];

type NullableFields<T> = {
  [K in keyof T]?: T[K] | null;
};

export type UpdateEventParams = NullableFields<Omit<Evenement, 'id' | 'createdAt'>> & { id: string; updatedAt: string };

function rowToEvent(row: Record<string, unknown>): Evenement {
  return {
    id: row.id as string,
    title: row.title as string,
    notes: (row.notes as string | null) ?? undefined,
    startAt: row.start_at as string,
    endAt: row.end_at as string,
    timezone: row.timezone as string,
    location: (row.location as string | null) ?? undefined,
    type: row.type as Evenement['type'],
    travelBufferMinutes: (row.travel_buffer_minutes as number | null) ?? undefined,
    momentKind: (row.moment_kind as Evenement['momentKind'] | null) ?? undefined,
    alertLevel: niveauChoisiDe(row.alert_level) ?? undefined,
    // Its priority (sheet 032); an unknown or empty one is Normale
    priority: PRIORITIES.includes(row.priority as PrioriteRappel) ? (row.priority as PrioriteRappel) : undefined,
    color: couleurDeCarte(row.color),
    ...parentDeLigne(row),
    dueDate: (row.due_date as string | null) ?? undefined,
    goalId: (row.goal_id as string | null) ?? undefined,
    estimatedMinutes: (row.estimated_minutes as number | null) ?? undefined,
    focusMinutes: (row.focus_minutes as number | null) ?? undefined,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
    deletedAt: (row.deleted_at as string | null) ?? undefined,
  };
}

function rowToPerson(row: Record<string, unknown>): Personne {
  return {
    id: row.id as string,
    displayName: row.display_name as string,
    relationship: (row.relationship as string | null) ?? undefined,
    phone: (row.phone as string | null) ?? undefined,
    email: (row.email as string | null) ?? undefined,
    birthDate: (row.birth_date as string | null) ?? undefined,
    notes: (row.notes as string | null) ?? undefined,
    lastInteractionAt: (row.last_interaction_at as string | null) ?? undefined,
    forgottenThresholdDays: (row.forgotten_threshold_days as number) ?? 30,
    importedFromContacts: (row.imported_from_contacts as number) === 1,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
    deletedAt: (row.deleted_at as string | null) ?? undefined,
  };
}

export const EventRepository = {
  async create(event: Omit<Evenement, 'deletedAt'>, personIds?: string[]): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
      `INSERT INTO events (id, title, notes, start_at, end_at, timezone, location, type, travel_buffer_minutes, moment_kind, alert_level, priority, color,
        parent_kind, parent_id, position, due_date, goal_id, estimated_minutes, focus_minutes, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      event.id,
      event.title,
      event.notes ?? null,
      event.startAt,
      event.endAt,
      event.timezone ?? 'UTC',
      event.location ?? null,
      event.type,
      event.travelBufferMinutes ?? 0,
      event.momentKind ?? null,
      event.alertLevel ?? null,
      event.priority ?? null,
      event.color ?? null,
      event.parentKind ?? null,
      event.parentId ?? null,
      event.position ?? null,
      event.dueDate ?? null,
      event.goalId ?? null,
      event.estimatedMinutes ?? null,
      event.focusMinutes ?? null,
      event.createdAt,
      event.updatedAt
    );

    if (personIds && personIds.length > 0) {
      for (const pId of personIds) {
        await db.runAsync(
          `INSERT OR IGNORE INTO event_persons (event_id, person_id) VALUES (?, ?)`,
          event.id, pId
        );
      }
    }
  },

  async update(params: UpdateEventParams, personIds?: string[]): Promise<void> {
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
    if (params.startAt !== undefined) {
      setClauses.push('start_at = ?');
      values.push(params.startAt);
    }
    if (params.endAt !== undefined) {
      setClauses.push('end_at = ?');
      values.push(params.endAt);
    }
    if (params.timezone !== undefined) {
      setClauses.push('timezone = ?');
      values.push(params.timezone);
    }
    if (params.location !== undefined) {
      setClauses.push('location = ?');
      values.push(params.location);
    }
    if (params.type !== undefined) {
      setClauses.push('type = ?');
      values.push(params.type);
    }
    if (params.travelBufferMinutes !== undefined) {
      setClauses.push('travel_buffer_minutes = ?');
      values.push(params.travelBufferMinutes);
    }
    if (params.momentKind !== undefined) {
      setClauses.push('moment_kind = ?');
      values.push(params.momentKind);
    }
    if (params.alertLevel !== undefined) {
      setClauses.push('alert_level = ?');
      values.push(params.alertLevel);
    }
    if (params.priority !== undefined) {
      setClauses.push('priority = ?');
      values.push(params.priority);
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
    if (params.estimatedMinutes !== undefined) {
      setClauses.push('estimated_minutes = ?');
      values.push(params.estimatedMinutes);
    }
    if (params.focusMinutes !== undefined) {
      setClauses.push('focus_minutes = ?');
      values.push(params.focusMinutes);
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
      `UPDATE events SET ${setClauses.join(', ')} WHERE id = ?`,
      ...values
    );

    if (personIds !== undefined) {
      await db.runAsync(`DELETE FROM event_persons WHERE event_id = ?`, params.id);
      for (const pId of personIds) {
        await db.runAsync(
          `INSERT OR IGNORE INTO event_persons (event_id, person_id) VALUES (?, ?)`,
          params.id, pId
        );
      }
    }
  },

  async softDelete(id: string, now: string): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
      `UPDATE events SET deleted_at = ?, updated_at = ? WHERE id = ?`,
      now, now, id
    );
  },

  async undoDelete(id: string, now: string): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
      `UPDATE events SET deleted_at = NULL, updated_at = ? WHERE id = ?`,
      now, id
    );
  },

  async findById(id: string): Promise<Evenement | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<Record<string, unknown>>(
      'SELECT * FROM events WHERE id = ? AND deleted_at IS NULL', id
    );
    return row ? rowToEvent(row) : null;
  },

  async findForDate(dateYmd: string): Promise<Evenement[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<Record<string, unknown>>(
      `SELECT * FROM events
       WHERE deleted_at IS NULL
         AND DATE(start_at) <= ?
         AND DATE(end_at)   >= ?
       ORDER BY start_at ASC`,
      dateYmd, dateYmd
    );
    return rows.map(rowToEvent);
  },

  async findForRange(startDateIso: string, endDateIso: string): Promise<Evenement[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<Record<string, unknown>>(
      `SELECT * FROM events
       WHERE deleted_at IS NULL AND start_at >= ? AND start_at <= ?
       ORDER BY start_at ASC`,
      startDateIso, endDateIso
    );
    return rows.map(rowToEvent);
  },

  async findAll(): Promise<Evenement[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<Record<string, unknown>>(
      `SELECT * FROM events WHERE deleted_at IS NULL ORDER BY start_at ASC`
    );
    return rows.map(rowToEvent);
  },

  /** The events this person takes part in, oldest first. */
  async findByPerson(personId: string): Promise<Evenement[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<Record<string, unknown>>(
      `SELECT e.* FROM events e
       JOIN event_persons ep ON e.id = ep.event_id
       WHERE ep.person_id = ? AND e.deleted_at IS NULL
       ORDER BY e.start_at ASC`,
      personId
    );
    return rows.map(rowToEvent);
  },

  /** Events with people that ended in this window: the ones that may count as meetings. */
  async findEndedWithPersons(fromIso: string, toIso: string): Promise<{ event: Evenement; personIds: string[] }[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<Record<string, unknown>>(
      `SELECT e.*, ep.person_id AS linked_person_id FROM events e
       JOIN event_persons ep ON e.id = ep.event_id
       WHERE e.deleted_at IS NULL AND e.end_at > ? AND e.end_at <= ?
       ORDER BY e.end_at ASC`,
      fromIso,
      toIso
    );
    const byEvent = new Map<string, { event: Evenement; personIds: string[] }>();
    for (const row of rows) {
      const id = row.id as string;
      const entry = byEvent.get(id) ?? { event: rowToEvent(row), personIds: [] };
      entry.personIds.push(row.linked_person_id as string);
      byEvent.set(id, entry);
    }
    return [...byEvent.values()];
  },

  async findEventPersons(eventId: string): Promise<Personne[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<Record<string, unknown>>(
      `SELECT p.* FROM persons p
       JOIN event_persons ep ON p.id = ep.person_id
       WHERE ep.event_id = ? AND p.deleted_at IS NULL
       ORDER BY p.display_name ASC`,
      eventId
    );
    return rows.map(rowToPerson);
  },
};
