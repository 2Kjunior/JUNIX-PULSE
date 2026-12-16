/**
 * Fiche 064 c — « Changer en… » : une chose enregistrée change de sorte. Les règles (ce qui est
 * proposé, ce qui se perd), les routes, et le changement d'un bloc, essayé sur une base simulée
 * qui note chaque instruction, dans l'ordre.
 */

import {
  aChoisirDuChangement,
  etapesCacheesPourLInstant,
  famillesEnModifiant,
  pertesDuChangement,
  quandDuChangement,
  raisonDuVerrou,
  reponsesEnModifiant,
  sortesProposees,
  type CeQuElleAvait,
} from '../domain/rules/regles-changer-en';
import { mePrevenirVisible } from '../domain/rules/regles-formulaire-unique';
import { entreeDeRappel } from '../domain/rules/regles-a-faire';
import { getDatabase } from '../database/sqlite';
import { routeDetail, routeModifier } from '../features/create/new-item-route';
import { syncReminderNotifications } from '../services/reminder-notification-service';
import { changerDeSorte, type ChangementDeSorte } from '../use-cases/changer-sorte-use-cases';
import type { Rappel } from '../domain/entities';

jest.mock('../database/sqlite', () => ({ getDatabase: jest.fn() }));
jest.mock('../services/reminder-notification-service', () => ({ syncReminderNotifications: jest.fn(async () => ({})) }));
jest.mock('../services/notification-service', () => ({ NotificationService: { dismissForReminder: jest.fn(async () => {}) } }));
jest.mock('expo-crypto', () => ({ randomUUID: () => 'nouvelle-regle' }));

// Le projet ne donne pas les types de Node aux tests : comme le test des icônes
declare const __dirname: string;
const fs = require('fs');
const path = require('path');
const lire = (fichier: string): string => fs.readFileSync(path.join(__dirname, '..', fichier), 'utf8');

const LIBRE = { fait: false, repete: false };
const RIEN: CeQuElleAvait = { sonne: false, repete: false, action: false, aConfirmer: false, sorteMoment: false, trajet: false };

describe('fiche 064 c — ce qu\'une chose peut devenir', () => {
  it('en modifiant, toutes les réponses sont permises', () => {
    expect(reponsesEnModifiant('task', LIBRE)).toEqual(['none', 'day', 'time', 'range']);
    expect(reponsesEnModifiant('event', LIBRE)).toEqual(['none', 'day', 'time', 'range']);
    expect(famillesEnModifiant('reminder', LIBRE)).toEqual(['todo', 'moment']);
    expect(raisonDuVerrou('task', LIBRE)).toBeNull();
  });

  it('une chose faite garde sa sorte', () => {
    const fait = { fait: true, repete: false };
    expect(reponsesEnModifiant('task', fait)).toEqual(['none', 'day']);
    expect(famillesEnModifiant('task', fait)).toEqual(['todo']);
    expect(raisonDuVerrou('reminder', fait)).toBe('done');
    expect(sortesProposees('task', fait)).toEqual([]);
  });

  it('un rappel qui se répète ne devient pas encore un moment (question B)', () => {
    const repete = { fait: false, repete: true };
    expect(reponsesEnModifiant('reminder', repete)).toEqual(['none', 'day', 'time']);
    expect(famillesEnModifiant('reminder', repete)).toEqual(['todo']);
    expect(raisonDuVerrou('reminder', repete)).toBe('repeating');
    expect(sortesProposees('reminder', repete)).toEqual([
      { vers: 'task', permise: true },
      { vers: 'event', permise: false },
    ]);
  });

  it('le bloc propose les deux autres sortes', () => {
    expect(sortesProposees('task', LIBRE).map(un => un.vers)).toEqual(['reminder', 'event']);
    expect(sortesProposees('event', LIBRE).map(un => un.vers)).toEqual(['task', 'reminder']);
  });

  it('chaque choix ouvre la bonne réponse à « Quand ? »', () => {
    expect(quandDuChangement('reminder', true)).toBe('time');
    expect(quandDuChangement('event', false)).toBe('range');
    expect(quandDuChangement('task', true)).toBe('day');
    expect(quandDuChangement('task', false)).toBe('none');
  });

  it('« Me prévenir » se montre dès qu\'il y a une heure, même pour une tâche modifiée', () => {
    expect(mePrevenirVisible('time', 'task')).toBe(true);
    expect(mePrevenirVisible('day', 'task')).toBe(false);
  });
});

describe('fiche 064 c — l\'encadré : ce qui se perd, ce qui reste à choisir', () => {
  it('un « À faire » ne perd rien', () => {
    expect(pertesDuChangement('task', 'reminder', RIEN)).toEqual([]);
    expect(pertesDuChangement('task', 'event', RIEN)).toEqual([]);
    expect(aChoisirDuChangement('task', 'reminder')).toBe('time');
    expect(aChoisirDuChangement('task', 'event')).toBe('times');
  });

  it('un rappel qui devient un « À faire » perd son heure, et ce qu\'il avait de plus', () => {
    expect(pertesDuChangement('reminder', 'task', RIEN)).toEqual(['time']);
    expect(pertesDuChangement('reminder', 'task', { ...RIEN, sonne: true, repete: true, action: true, aConfirmer: true })).toEqual([
      'time',
      'ringing',
      'repeat',
      'action',
      'confirm',
    ]);
    expect(pertesDuChangement('reminder', 'event', { ...RIEN, sonne: true, action: true })).toEqual(['action']);
    expect(aChoisirDuChangement('reminder', 'event')).toBeNull();
  });

  it('un moment perd ses heures (ou sa fin), son type, « Occupé », « Partir avant »', () => {
    const anniversaire = { ...RIEN, sorteMoment: true, trajet: true };
    expect(pertesDuChangement('event', 'task', anniversaire)).toEqual(['times', 'momentKind', 'availability', 'travel']);
    expect(pertesDuChangement('event', 'reminder', RIEN)).toEqual(['end', 'availability']);
  });

  it('les étapes d\'un futur moment sont gardées, et l\'encadré le dit (question C)', () => {
    expect(etapesCacheesPourLInstant('event', 3)).toBe(true);
    expect(etapesCacheesPourLInstant('reminder', 3)).toBe(false);
    expect(etapesCacheesPourLInstant('event', 0)).toBe(false);
  });
});

describe('fiche 064 c — les routes', () => {
  it('« Changer en… » ouvre la modification avec la nouvelle sorte', () => {
    expect(routeModifier('task', 't1', { vers: 'reminder', depuisDetail: true })).toEqual({
      pathname: '/tasks/edit/[id]',
      params: { id: 't1', to: 'reminder', from: 'detail' },
    });
    expect(routeModifier('event', 'e1')).toEqual({ pathname: '/events/edit/[id]', params: { id: 'e1' } });
    expect(routeDetail('reminder', 't1')).toEqual({ pathname: '/reminders/[id]', params: { id: 't1' } });
  });

  it('un rappel répété le dit dans « À faire » (pour le menu « ⋯ »)', () => {
    const rappel = { id: 'r1', title: 'Chant', scheduledAt: '2026-12-17T18:00:00.000Z', status: 'UPCOMING', priority: 'NORMAL' } as Rappel;
    expect(entreeDeRappel({ ...rappel, recurrenceRuleId: 'regle' }).repete).toBe(true);
    expect(entreeDeRappel(rappel)).not.toHaveProperty('repete');
  });

  it('le bloc est sur les trois pages ; le menu « ⋯ » d\'« À faire » a sa ligne', () => {
    expect(lire('app/tasks/[id].tsx')).toContain('<BlocChangerEn sorte="task"');
    expect(lire('app/reminders/[id].tsx')).toContain('<BlocChangerEn sorte="reminder"');
    expect(lire('app/events/[id].tsx')).toContain('<BlocChangerEn sorte="event"');
    expect(lire('features/todo/TodoTabScreen.tsx')).toContain('menuActions={menuActionsOf(entry)}');
  });
});

// ─── Le changement d'un bloc, sur une base simulée ──────────────────────────────────────

type Instruction = string;

function baseSimulee(lignes: Record<string, Record<string, unknown> | null>, echoue?: RegExp) {
  const journal: Instruction[] = [];
  const base = {
    getFirstAsync: jest.fn(async (sql: string) => {
      for (const [motif, ligne] of Object.entries(lignes)) if (sql.includes(motif)) return ligne;
      return null;
    }),
    runAsync: jest.fn(async (sql: string, ...valeurs: unknown[]) => {
      const propre = sql.replace(/\s+/g, ' ').trim();
      if (echoue?.test(propre)) throw new Error('disque plein');
      journal.push(`${propre} | ${valeurs.map(String).join(',')}`);
      return { changes: 1 };
    }),
    withTransactionAsync: jest.fn(async (travail: () => Promise<void>) => {
      journal.push('BEGIN');
      await travail();
      journal.push('COMMIT');
    }),
  };
  (getDatabase as jest.Mock).mockResolvedValue(base);
  return { base, journal };
}

const TACHE = {
  id: 't1',
  title: 'Appeler Paul',
  goal_id: null,
  focus_minutes: 25,
  due_date: '2026-12-20',
  estimated_minutes: 30,
  parent_kind: null,
  parent_id: null,
  position: null,
  created_at: '2026-12-01T08:00:00.000Z',
};

const versRappel: ChangementDeSorte = {
  id: 't1',
  depuis: 'task',
  vers: 'reminder',
  title: 'Appeler Paul',
  notes: 'Le week-end',
  priority: 'NORMAL',
  color: null,
  location: null,
  personIds: ['paul'],
  tagIds: ['famille'],
  rappel: {
    scheduledAt: new Date('2026-12-19T09:00:00.000Z'),
    timezone: 'Europe/Paris',
    actionType: 'NONE',
    requiresConfirmation: false,
    alertLevel: null,
  },
};

const indice = (journal: Instruction[], debut: string) => journal.findIndex(ligne => ligne.startsWith(debut));

describe('fiche 064 c — le changement d\'un bloc', () => {
  beforeEach(() => jest.clearAllMocks());

  it('une tâche devient un rappel : même identifiant, liens suivis, ancienne ligne retirée', async () => {
    const { journal } = baseSimulee({ 'FROM tasks WHERE id': TACHE, 'FROM goal_tasks': { goal_id: 'objectif-1' } });
    await changerDeSorte(versRappel);

    expect(journal[0]).toBe('BEGIN');
    expect(journal[journal.length - 1]).toBe('COMMIT');
    const insertion = journal[indice(journal, 'INSERT INTO reminders')];
    // Même identifiant ; l'objectif, l'échéance, les minutes de Focus et la date de création suivent
    expect(insertion).toContain('| t1,Appeler Paul,Le week-end,2026-12-19T09:00:00.000Z');
    expect(insertion).toContain('2026-12-20');
    expect(insertion).toContain('objectif-1');
    expect(insertion).toContain(',25,2026-12-01T08:00:00.000Z,');
    // Les étapes, les invitations, les interactions et les enfants suivent, puis l'ancienne part
    const etapes = indice(journal, 'UPDATE etapes SET owner_kind = ?');
    const ancienne = indice(journal, 'DELETE FROM tasks WHERE id = ?');
    expect(journal[etapes]).toContain('| reminder,task,t1');
    expect(journal[indice(journal, 'UPDATE item_invites')]).toContain('| reminder,task,t1');
    expect(journal[indice(journal, 'UPDATE interactions')]).toContain('SET reminder_id = ?, task_id = NULL WHERE task_id = ?');
    expect(indice(journal, 'INSERT INTO reminders')).toBeLessThan(etapes);
    expect(etapes).toBeLessThan(ancienne);
    expect(journal.some(ligne => ligne.startsWith('INSERT OR IGNORE INTO reminder_tags') && ligne.includes('t1,famille'))).toBe(true);
    // Les notifications sont refaites après
    expect(syncReminderNotifications).toHaveBeenCalledWith({ interactive: true });
  });

  it('un moment devient un « À faire » : sans heure, l\'objectif passe aussi par goal_tasks', async () => {
    const { journal } = baseSimulee({
      'FROM events WHERE id': { ...TACHE, id: 'e1', goal_id: 'objectif-2', estimated_minutes: null, due_date: null },
    });
    await changerDeSorte({
      ...versRappel,
      id: 'e1',
      depuis: 'event',
      vers: 'task',
      rappel: undefined,
      tache: { scheduledDate: '2026-12-19' },
    });
    expect(journal[indice(journal, 'INSERT INTO tasks')]).toContain('| e1,Appeler Paul,Le week-end,SCHEDULED,2026-12-19');
    expect(journal[indice(journal, 'INSERT OR IGNORE INTO goal_tasks')]).toContain('objectif-2,e1');
    expect(journal[indice(journal, 'UPDATE interactions')]).toContain('SET task_id = ?, event_id = NULL WHERE event_id = ?');
    expect(indice(journal, 'DELETE FROM events WHERE id = ?')).toBeGreaterThan(indice(journal, 'INSERT INTO tasks'));
  });

  it('un rappel qui devient un moment emporte sa règle de répétition orpheline', async () => {
    const { journal } = baseSimulee({
      'FROM reminders WHERE id = ? AND deleted_at': { ...TACHE, id: 'r1' },
      'SELECT recurrence_rule_id': { recurrence_rule_id: 'regle-1' },
    });
    await changerDeSorte({
      ...versRappel,
      id: 'r1',
      depuis: 'reminder',
      vers: 'event',
      rappel: undefined,
      moment: {
        startAt: new Date('2026-12-19T09:00:00.000Z'),
        endAt: new Date('2026-12-19T10:00:00.000Z'),
        timezone: 'Europe/Paris',
        type: 'BUSY',
        travelBufferMinutes: 15,
        momentKind: 'other',
        alertLevel: null,
      },
    });
    expect(indice(journal, 'INSERT INTO events')).toBeGreaterThan(0);
    expect(journal.some(ligne => ligne.startsWith('INSERT OR IGNORE INTO event_persons') && ligne.includes('r1,paul'))).toBe(true);
    expect(journal[indice(journal, 'DELETE FROM recurrence_rules')]).toContain('regle-1');
    expect(indice(journal, 'DELETE FROM recurrence_rules')).toBeGreaterThan(indice(journal, 'DELETE FROM reminders'));
  });

  it('si une étape échoue, rien n\'est fini et les notifications ne bougent pas', async () => {
    const { journal } = baseSimulee({ 'FROM tasks WHERE id': TACHE }, /^DELETE FROM tasks/);
    await expect(changerDeSorte(versRappel)).rejects.toThrow('disque plein');
    expect(journal).not.toContain('COMMIT');
    expect(syncReminderNotifications).not.toHaveBeenCalled();
  });

  it('une chose qui n\'existe plus n\'est pas changée', async () => {
    const { journal } = baseSimulee({});
    await expect(changerDeSorte(versRappel)).rejects.toThrow();
    expect(journal).toEqual([]);
  });

  it('un moment doit finir après son début', async () => {
    baseSimulee({ 'FROM tasks WHERE id': TACHE });
    const debut = new Date('2026-12-19T09:00:00.000Z');
    await expect(
      changerDeSorte({
        ...versRappel,
        vers: 'event',
        rappel: undefined,
        moment: { startAt: debut, endAt: debut, timezone: 'UTC', type: 'BUSY', travelBufferMinutes: 0, momentKind: 'other', alertLevel: null },
      })
    ).rejects.toThrow();
  });
});
