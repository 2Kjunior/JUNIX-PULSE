/**
 * Repository pour les tâches et sous-tâches.
 */

import type { SQLiteBindValue } from 'expo-sqlite';
import { getDatabase } from '../database/sqlite';
import { Tache, SousTache } from '../domain/entities';
import { couleurDeCarte } from '../constants/themes-couleurs';
import { parentDeLigne } from './champs-communs';

type NullableFields<T> = {
  [K in keyof T]?: T[K] | null;
};

export type UpdateTaskParams = NullableFields<Omit<Tache, 'id' | 'createdAt'>> & { id: string; updatedAt: string };

function rowToTask(row: Record<string, unknown>): Tache {
  return {
    id: row.id as string,
    title: row.title as string,
    description: (row.description as string | null) ?? undefined,
    status: row.status as Tache['status'],
    scheduledDate: (row.scheduled_date as string | null) ?? undefined,
    dueDate: (row.due_date as string | null) ?? undefined,
    estimatedMinutes: (row.estimated_minutes as number | null) ?? undefined,
    focusMinutes: (row.focus_minutes as number | null) ?? undefined,
    color: couleurDeCarte(row.color),
    priority: row.priority as Tache['priority'],
    goalId: (row.goal_id as string | null) ?? undefined,
    personId: (row.person_id as string | null) ?? undefined,
    location: (row.location as string | null) ?? undefined,
    ...parentDeLigne(row),
    tags: (() => {
      if (!row.tags || typeof row.tags !== 'string') return undefined;
      try {
        return JSON.parse(row.tags);
      } catch {
        return undefined;
      }
    })(),
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
    completedAt: (row.completed_at as string | null) ?? undefined,
    deletedAt: (row.deleted_at as string | null) ?? undefined,
  };
}

/** Une étape d'une tâche, lue dans la table `etapes` (fiche 060). */
function rowToSubtask(row: Record<string, unknown>): SousTache {
  return {
    id: row.id as string,
    taskId: row.owner_id as string,
    title: row.title as string,
    isCompleted: (row.is_completed as number) === 1,
    position: row.position as number,
    createdAt: row.created_at as string,
    completedAt: (row.completed_at as string | null) ?? undefined,
  };
}

export const TaskRepository = {
  async create(task: Omit<Tache, 'deletedAt'>): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
      `INSERT INTO tasks (id, title, description, status, scheduled_date, due_date, estimated_minutes,
        priority, goal_id, person_id, tags, color, location, parent_kind, parent_id, position, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      task.id, task.title, task.description ?? null, task.status,
      task.scheduledDate ?? null, task.dueDate ?? null, task.estimatedMinutes ?? null, task.priority,
      task.goalId ?? null, task.personId ?? null,
      task.tags ? JSON.stringify(task.tags) : null,
      task.color ?? null,
      task.location ?? null, task.parentKind ?? null, task.parentId ?? null, task.position ?? null,
      task.createdAt, task.updatedAt
    );
  },

  async update(params: UpdateTaskParams): Promise<void> {
    const setClauses: string[] = [];
    const values: SQLiteBindValue[] = [];

    if (params.title !== undefined) {
      setClauses.push('title = ?');
      values.push(params.title);
    }
    if (params.description !== undefined) {
      setClauses.push('description = ?');
      values.push(params.description);
    }
    if (params.status !== undefined) {
      setClauses.push('status = ?');
      values.push(params.status);
    }
    if (params.dueDate !== undefined) {
      setClauses.push('due_date = ?');
      values.push(params.dueDate);
    }
    if (params.scheduledDate !== undefined) {
      setClauses.push('scheduled_date = ?');
      values.push(params.scheduledDate);
    }
    if (params.estimatedMinutes !== undefined) {
      setClauses.push('estimated_minutes = ?');
      values.push(params.estimatedMinutes);
    }
    if (params.color !== undefined) {
      setClauses.push('color = ?');
      values.push(params.color);
    }
    if (params.focusMinutes !== undefined) {
      setClauses.push('focus_minutes = ?');
      values.push(params.focusMinutes);
    }
    if (params.priority !== undefined) {
      setClauses.push('priority = ?');
      values.push(params.priority);
    }
    if (params.goalId !== undefined) {
      setClauses.push('goal_id = ?');
      values.push(params.goalId);
    }
    if (params.personId !== undefined) {
      setClauses.push('person_id = ?');
      values.push(params.personId);
    }
    if (params.location !== undefined) {
      setClauses.push('location = ?');
      values.push(params.location);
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
    if (params.tags !== undefined) {
      setClauses.push('tags = ?');
      values.push(params.tags ? JSON.stringify(params.tags) : null);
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
      `UPDATE tasks SET ${setClauses.join(', ')} WHERE id = ?`,
      ...values
    );
  },

  async softDelete(id: string, now: string): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
      `UPDATE tasks SET deleted_at = ?, updated_at = ? WHERE id = ?`,
      now, now, id
    );
  },

  async undoDelete(id: string, now: string): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
      `UPDATE tasks SET deleted_at = NULL, updated_at = ? WHERE id = ?`,
      now, id
    );
  },

  async findById(id: string): Promise<Tache | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<Record<string, unknown>>(
      'SELECT * FROM tasks WHERE id = ? AND deleted_at IS NULL', id
    );
    return row ? rowToTask(row) : null;
  },

  /** Inbox : tâches sans date, non supprimées */
  async findInbox(): Promise<Tache[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<Record<string, unknown>>(
      `SELECT * FROM tasks
       WHERE deleted_at IS NULL AND status = 'INBOX'
       ORDER BY created_at DESC`
    );
    return rows.map(rowToTask);
  },

  /** Tâches planifiées pour une date donnée (YYYY-MM-DD) */
  async findForDate(date: string): Promise<Tache[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<Record<string, unknown>>(
      `SELECT * FROM tasks
       WHERE deleted_at IS NULL AND scheduled_date = ? AND status != 'COMPLETED'
       ORDER BY priority DESC, created_at ASC`,
      date
    );
    return rows.map(rowToTask);
  },

  /**
   * Toutes les tâches planifiées pour une date (YYYY-MM-DD), terminées comprises.
   * `findForDate` exclut les tâches terminées : il ne permet pas de savoir si la journée est faite.
   */
  async findAllForDate(date: string): Promise<Tache[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<Record<string, unknown>>(
      `SELECT * FROM tasks
       WHERE deleted_at IS NULL AND scheduled_date = ?
       ORDER BY priority DESC, created_at ASC`,
      date
    );
    return rows.map(rowToTask);
  },

  /** Tâches non terminées dont la date planifiée est dans le passé (pour end-of-day) */
  async findOverdue(beforeDate: string): Promise<Tache[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<Record<string, unknown>>(
      `SELECT * FROM tasks
       WHERE deleted_at IS NULL
         AND scheduled_date < ?
         AND status NOT IN ('COMPLETED', 'POSTPONED')
       ORDER BY scheduled_date ASC`,
      beforeDate
    );
    return rows.map(rowToTask);
  },

  /** The tasks linked to a person, as main person or among others. */
  async findByPerson(personId: string): Promise<Tache[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<Record<string, unknown>>(
      `SELECT * FROM tasks
       WHERE deleted_at IS NULL
         AND (person_id = ? OR id IN (SELECT task_id FROM task_persons WHERE person_id = ?))
       ORDER BY created_at DESC`,
      personId,
      personId
    );
    return rows.map(rowToTask);
  },

  /**
   * Every person of it, the main one first. Falls back on the main person alone for a row
   * restored from a backup made before the people table existed.
   */
  async findPersonIds(id: string): Promise<string[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<{ person_id: string }>(
      `SELECT person_id FROM tasks WHERE id = ? AND person_id IS NOT NULL
       UNION ALL
       SELECT person_id FROM task_persons WHERE task_id = ?`,
      id,
      id
    );
    return [...new Set(rows.map(row => row.person_id))];
  },

  /** Replaces its people; the first one becomes the main person. */
  async setPersons(id: string, personIds: readonly string[]): Promise<void> {
    const db = await getDatabase();
    const unique = [...new Set(personIds)];
    await db.runAsync(`DELETE FROM task_persons WHERE task_id = ?`, id);
    for (const personId of unique) {
      await db.runAsync(`INSERT OR IGNORE INTO task_persons (task_id, person_id) VALUES (?, ?)`, id, personId);
    }
    await db.runAsync(`UPDATE tasks SET person_id = ? WHERE id = ?`, unique[0] ?? null, id);
  },


  async findAll(): Promise<Tache[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<Record<string, unknown>>(
      `SELECT * FROM tasks WHERE deleted_at IS NULL ORDER BY created_at DESC`
    );
    return rows.map(rowToTask);
  },

  async findAllActive(): Promise<Tache[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<Record<string, unknown>>(
      `SELECT * FROM tasks WHERE deleted_at IS NULL AND status != 'COMPLETED' ORDER BY created_at DESC`
    );
    return rows.map(rowToTask);
  },

  // ─── Sous-tâches : les étapes de la tâche, dans la table `etapes` depuis la fiche 060 ──────

  async createSubtask(subtask: SousTache): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
      `INSERT INTO etapes (id, owner_kind, owner_id, parent_step_id, title, is_completed, position, created_at)
       VALUES (?, 'task', ?, NULL, ?, 0, ?, ?)`,
      subtask.id, subtask.taskId, subtask.title, subtask.position, subtask.createdAt
    );
  },

  async updateSubtask(id: string, isCompleted: boolean, completedAt?: string): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
      `UPDATE etapes SET is_completed = ?, completed_at = ? WHERE id = ?`,
      isCompleted ? 1 : 0, completedAt ?? null, id
    );
  },

  async deleteSubtask(id: string): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(`DELETE FROM etapes WHERE id = ?`, id);
  },

  async findSubtasks(taskId: string): Promise<SousTache[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<Record<string, unknown>>(
      `SELECT * FROM etapes WHERE owner_kind = 'task' AND owner_id = ? AND parent_step_id IS NULL ORDER BY position ASC`,
      taskId
    );
    return rows.map(rowToSubtask);
  },
};
