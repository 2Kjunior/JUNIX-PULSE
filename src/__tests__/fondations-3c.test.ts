/**
 * Fiche 060 — les fondations du modèle 3-C (étude 002) : la migration 47, la table `etapes`,
 * les étapes lues et écrites dans `etapes`, et la sauvegarde qui les emporte.
 */

import { MIGRATIONS, RECOPIE_VERS_ETAPES_SQL } from '../database/migrations';
import { getDatabase } from '../database/sqlite';
import { importBackup, parseBackup } from '../services/backup-service';
import { parentDeLigne, sorteElementDe } from '../repositories/champs-communs';
import { TaskRepository } from '../repositories/task-repository';
import { ReminderRepository } from '../repositories/reminder-repository';

jest.mock('../database/sqlite', () => ({ getDatabase: jest.fn() }));
jest.mock('../services/backup-crypto', () => ({ encryptBackupContents: jest.fn(), decryptBackupContents: jest.fn() }));

const NOW = '2026-12-10T10:00:00.000Z';

const sauvegarde = (data: Record<string, unknown[]>) =>
  JSON.stringify({
    format: 'junix-pulse-backup',
    version: 1,
    exportedAt: NOW,
    data: {
      persons: [],
      recurrence_rules: [],
      reminders: [],
      reminder_checklist_items: [],
      tasks: [],
      subtasks: [],
      events: [],
      event_persons: [],
      habits: [],
      habit_completions: [],
      habit_pauses: [],
      goals: [],
      goal_tasks: [],
      personal_schedules: [],
      planning_blocks: [],
      interactions: [],
      suggestions: [],
      settings: [],
      sanctum_notes: [],
      ...data,
    },
  });

function fausseBase() {
  return {
    runAsync: jest.fn().mockResolvedValue({ changes: 1 }),
    execAsync: jest.fn().mockResolvedValue(undefined),
    getAllAsync: jest.fn().mockResolvedValue([]),
    withTransactionAsync: jest.fn(async (travail: () => Promise<void>) => travail()),
  };
}

describe('fiche 060 — la migration 47', () => {
  const migration = MIGRATIONS.find(m => m.version === 47);

  it('existe, avec son nom', () => {
    expect(migration?.name).toBe('add_3c_foundations');
  });

  it('ajoute le parent et la place aux trois tables, et les champs communs qui manquaient', () => {
    for (const table of ['reminders', 'tasks', 'events']) {
      for (const colonne of ['parent_kind TEXT', 'parent_id TEXT', 'position INTEGER']) {
        expect(migration?.sql).toContain(`ALTER TABLE ${table} ADD COLUMN ${colonne};`);
      }
    }
    expect(migration?.sql).toContain('ALTER TABLE reminders ADD COLUMN due_date TEXT;');
    expect(migration?.sql).toContain('ALTER TABLE reminders ADD COLUMN focus_minutes INTEGER;');
    expect(migration?.sql).toContain('ALTER TABLE tasks ADD COLUMN location TEXT;');
    expect(migration?.sql).toContain('ALTER TABLE events ADD COLUMN estimated_minutes INTEGER;');
  });

  it('crée la table etapes et y recopie les sous-tâches et les listes des rappels', () => {
    expect(migration?.sql).toContain('CREATE TABLE IF NOT EXISTS etapes');
    expect(migration?.sql).toContain(RECOPIE_VERS_ETAPES_SQL);
    expect(RECOPIE_VERS_ETAPES_SQL).toContain('FROM subtasks');
    expect(RECOPIE_VERS_ETAPES_SQL).toContain('FROM reminder_checklist_items');
    // Rien n'est écrasé ni supprimé
    expect(RECOPIE_VERS_ETAPES_SQL).toContain('INSERT OR IGNORE');
    expect(migration?.sql).not.toMatch(/DROP|DELETE/);
  });
});

describe('fiche 060 — le parent lu dans une ligne', () => {
  it('ne garde une sorte que si elle est connue', () => {
    expect(sorteElementDe('event')).toBe('event');
    expect(sorteElementDe('moment')).toBeUndefined();
    expect(sorteElementDe(null)).toBeUndefined();
  });

  it('donne le parent et la place ; sans parent complet, pas de parent', () => {
    expect(parentDeLigne({ parent_kind: 'event', parent_id: 'e1', position: 2 })).toEqual({ parentKind: 'event', parentId: 'e1', position: 2 });
    expect(parentDeLigne({ parent_kind: 'event', parent_id: null, position: null })).toEqual({ position: undefined });
    expect(parentDeLigne({ parent_kind: 'inconnu', parent_id: 'e1' })).toEqual({ position: undefined });
  });
});

describe('fiche 060 — les étapes vivent dans etapes', () => {
  let base: ReturnType<typeof fausseBase>;
  beforeEach(() => {
    base = fausseBase();
    (getDatabase as jest.Mock).mockResolvedValue(base);
  });

  it('lit les sous-tâches d\'une tâche dans etapes, premier niveau seulement', async () => {
    base.getAllAsync.mockResolvedValue([
      { id: 's1', owner_kind: 'task', owner_id: 't1', parent_step_id: null, title: 'Ouvrir VS Code', is_completed: 1, position: 0, created_at: NOW, completed_at: NOW },
    ]);
    const etapes = await TaskRepository.findSubtasks('t1');
    expect(base.getAllAsync.mock.calls[0][0]).toContain("FROM etapes WHERE owner_kind = 'task' AND owner_id = ? AND parent_step_id IS NULL");
    expect(etapes).toEqual([{ id: 's1', taskId: 't1', title: 'Ouvrir VS Code', isCompleted: true, position: 0, createdAt: NOW, completedAt: NOW }]);
  });

  it('écrit une sous-tâche et une ligne de liste de rappel dans etapes', async () => {
    await TaskRepository.createSubtask({ id: 's2', taskId: 't1', title: 'Configurer', isCompleted: false, position: 1, createdAt: NOW });
    expect(base.runAsync.mock.calls[0][0]).toContain('INSERT INTO etapes');
    expect(base.runAsync.mock.calls[0][0]).toContain("'task'");
    await ReminderRepository.createChecklistItem({ id: 'c1', reminderId: 'r1', title: 'Le gâteau', position: 0 });
    expect(base.runAsync.mock.calls[1][0]).toContain('INSERT INTO etapes');
    expect(base.runAsync.mock.calls[1][0]).toContain("'reminder'");
    expect(base.runAsync.mock.calls[1].slice(1, 3)).toEqual(['c1', 'r1']);
  });
});

describe('fiche 060 — la sauvegarde', () => {
  it('relit une sauvegarde d\'avant la fiche 060 : pas d\'étapes, elles viendront de ses sous-tâches', () => {
    const data = parseBackup(sauvegarde({}));
    expect(data.etapes).toBeUndefined();
  });

  it('à la restauration d\'une ancienne sauvegarde, recopie ses sous-tâches et ses listes dans etapes', async () => {
    const base = fausseBase();
    await importBackup(base as never, parseBackup(sauvegarde({})));
    expect(base.execAsync).toHaveBeenCalledWith(RECOPIE_VERS_ETAPES_SQL);
  });

  it('une sauvegarde récente garde ses étapes telles quelles, sans recopie', async () => {
    const base = fausseBase();
    const etape = { id: 's1', owner_kind: 'event', owner_id: 'e1', parent_step_id: null, title: 'Acheter le gâteau', is_completed: 0, position: 0, created_at: NOW, completed_at: null };
    const data = parseBackup(sauvegarde({ etapes: [etape] }));
    await importBackup(base as never, data);
    expect(base.execAsync).not.toHaveBeenCalled();
    expect(base.runAsync.mock.calls.some(call => String(call[0]).startsWith('INSERT OR IGNORE INTO etapes'))).toBe(true);
  });

  it('refuse une étape d\'une sorte inconnue', () => {
    const etape = { id: 's1', owner_kind: 'moment', owner_id: 'e1', title: 'x', is_completed: 0, position: 0, created_at: NOW };
    expect(() => parseBackup(sauvegarde({ etapes: [etape] }))).toThrow();
  });

  it('restaure la durée d\'un rappel et les minutes de Focus d\'une tâche (refusées avant la fiche 060)', () => {
    const rappel = { id: 'r1', title: 'Appeler maman', scheduled_at: NOW, timezone: 'UTC', priority: 'NORMAL', status: 'UPCOMING', action_type: 'NONE', estimated_minutes: 30, created_at: NOW, updated_at: NOW };
    const tache = { id: 't1', title: 'Coder', status: 'INBOX', priority: 'NORMAL', estimated_minutes: 300, focus_minutes: 100, created_at: NOW, updated_at: NOW };
    const data = parseBackup(sauvegarde({ reminders: [rappel], tasks: [tache] }));
    expect(data.reminders[0].estimated_minutes).toBe(30);
    expect(data.tasks[0].focus_minutes).toBe(100);
  });

  it('emporte le parent et les champs communs des éléments', () => {
    const moment = { id: 'e2', title: 'Déco', start_at: NOW, end_at: NOW, timezone: 'UTC', type: 'BUSY', parent_kind: 'event', parent_id: 'e1', position: 1, focus_minutes: 15, created_at: NOW, updated_at: NOW };
    const data = parseBackup(sauvegarde({ events: [moment] }));
    expect(data.events[0]).toMatchObject({ parent_kind: 'event', parent_id: 'e1', position: 1, focus_minutes: 15 });
    expect(() => parseBackup(sauvegarde({ events: [{ ...moment, parent_kind: 'moment' }] }))).toThrow();
  });
});
