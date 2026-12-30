/**
 * Fiche 063 — le formulaire unique, pour créer : la réponse à « Quand ? » range la chose, le
 * niveau « Sans sonnerie » garde une heure sans sonner, la dictée choisit la réponse, et le « + »
 * comme le Planning ouvrent le formulaire directement.
 */

import { niveauChoisiDe, sansSonnerie } from '../domain/rules/regles-niveau-notif';
import { quandDepuisPhrase } from '../domain/rules/regles-dictee-formulaire';
import {
  champsPlusUnique,
  estSansSonnerie,
  familleDepuisQuand,
  heureParDefaut,
  jourPropose,
  mePrevenirAuDepart,
  mePrevenirPropose,
  ouvertureFormulaire,
  sorteDepuisQuand,
} from '../domain/rules/regles-formulaire-unique';
import { prevoirNotifsElements } from '../domain/rules/regles-notif-elements';
import { prevoirNotifsRappels } from '../domain/rules/regles-notif-rappels';
import type { Evenement, Rappel } from '../domain/entities';
import { routeNouvelleChose } from '../features/create/new-item-route';
import { parseBackup } from '../services/backup-service';

jest.mock('../services/backup-crypto', () => ({ encryptBackupContents: jest.fn(), decryptBackupContents: jest.fn() }));

const MAINTENANT = new Date(2026, 11, 10, 14, 20);

describe('fiche 063 — ce que devient la chose', () => {
  it('range selon la réponse à « Quand ? » et « Me prévenir »', () => {
    expect(sorteDepuisQuand('none', false)).toBe('task');
    expect(sorteDepuisQuand('none', true)).toBe('task');
    expect(sorteDepuisQuand('day', false)).toBe('task');
    // Un jour ne sonne plus : pour sonner, « À une heure » (fiche 064 b)
    expect(sorteDepuisQuand('day', true)).toBe('task');
    expect(sorteDepuisQuand('time', true)).toBe('reminder');
    expect(sorteDepuisQuand('time', false)).toBe('reminder');
    expect(sorteDepuisQuand('range', true)).toBe('event');
    expect(sorteDepuisQuand('range', false)).toBe('event');
  });

  it('propose « Me prévenir » avec une heure seulement ; allumé au départ', () => {
    expect(mePrevenirPropose('none')).toBe(false);
    expect(mePrevenirPropose('day')).toBe(false);
    expect(mePrevenirPropose('time')).toBe(true);
    expect(mePrevenirAuDepart('day')).toBe(false);
    expect(mePrevenirAuDepart('time')).toBe(true);
    expect(mePrevenirAuDepart('range')).toBe(true);
  });

  it('garde une heure sans sonner seulement pour « À une heure » et « De … à … » éteints', () => {
    expect(estSansSonnerie('time', false)).toBe(true);
    expect(estSansSonnerie('range', false)).toBe(true);
    expect(estSansSonnerie('time', true)).toBe(false);
    expect(estSansSonnerie('day', false)).toBe(false);
    expect(estSansSonnerie('none', false)).toBe(false);
  });

  it('prend la couleur d\'un moment seulement pour « De … à … »', () => {
    expect(familleDepuisQuand('range')).toBe('moment');
    expect(familleDepuisQuand('time')).toBe('todo');
  });
});

describe('fiche 063 — comment le formulaire s\'ouvre', () => {
  it('s\'ouvre sur « Un jour » ; « À une heure » depuis « Rappels » (fiche 064 b)', () => {
    expect(ouvertureFormulaire({})).toEqual({ quand: 'day', mePrevenir: false });
    expect(ouvertureFormulaire({ alerte: true })).toEqual({ quand: 'time', mePrevenir: true });
    expect(ouvertureFormulaire({ jour: '2026-12-12' })).toEqual({ quand: 'day', mePrevenir: false });
  });

  it('un créneau du Planning ouvre « De … à … » (décision B)', () => {
    expect(ouvertureFormulaire({ jour: '2026-12-12', heure: 14 })).toEqual({ quand: 'range', mePrevenir: true });
  });

  it('propose l\'heure pleine suivante aujourd\'hui, 9:00 un autre jour', () => {
    expect(heureParDefaut('2026-12-10', MAINTENANT)).toEqual({ hour: 15, minute: 0 });
    expect(heureParDefaut(undefined, MAINTENANT)).toEqual({ hour: 15, minute: 0 });
    expect(heureParDefaut('2026-12-12', MAINTENANT)).toEqual({ hour: 9, minute: 0 });
  });

  it('le « + » et le Planning ouvrent le formulaire unique, avec le jour et l\'heure touchés', () => {
    expect(routeNouvelleChose()).toEqual({ pathname: '/new', params: {} });
    expect(routeNouvelleChose(new Date(2026, 11, 12, 8))).toEqual({ pathname: '/new', params: { defaultDate: '2026-12-12' } });
    expect(routeNouvelleChose(new Date(2026, 11, 12, 8), 14)).toEqual({ pathname: '/new', params: { defaultDate: '2026-12-12', defaultHour: '14' } });
    expect(routeNouvelleChose(null, 14)).toEqual({ pathname: '/new', params: {} });
  });
});

describe('fiche 063 — où va chaque brique (maquette, section 3)', () => {
  it('une tâche garde échéance, temps, lieu replié (les étapes ont leur section, fiche 066 a)', () => {
    expect(champsPlusUnique('day', true)).toEqual(['priority', 'deadline', 'duration', 'location', 'tags', 'color']);
    expect(champsPlusUnique('none', false)).toEqual(['priority', 'deadline', 'duration', 'location', 'tags', 'color']);
    expect(champsPlusUnique('day', false)).toEqual(['priority', 'deadline', 'duration', 'location', 'tags', 'color']);
  });

  it('un rappel qui sonne range sa priorité et ses réglages sous « Plus d\'options » (fiche 064 b)', () => {
    expect(champsPlusUnique('time', true)).toEqual(['priority', 'action', 'repeat', 'confirm', 'duration', 'location', 'tags', 'color']);
    expect(champsPlusUnique('time', false)).toEqual(['priority', 'duration', 'location', 'tags', 'color']);
  });

  it('un moment a son lieu visible et sa disponibilité repliée', () => {
    expect(champsPlusUnique('range', true)).toEqual(['priority', 'availability', 'tags', 'color']);
    expect(champsPlusUnique('range', false)).toEqual(['priority', 'availability', 'tags', 'color']);
  });
});

describe('fiche 063 — la dictée choisit la réponse à « Quand ? »', () => {
  it.each([
    ['Dîner chez Léa samedi à 19 h pendant 2 h', 'range'],
    ["Réunion demain de 10h jusqu'à 12h", 'range'],
    ['Dinner at Lea’s on Saturday at 7 pm for 2 hours', 'range'],
    ['Appeler Paul demain à 18 h', 'time'],
    ['Call Paul tomorrow at 6 pm', 'time'],
    ['Payer le loyer vendredi', 'day'],
    ['Arroser les plantes tous les lundis', 'day'],
    ['Acheter du pain', 'none'],
    ['Préparer la réunion, ça prend 30 min', 'none'],
  ] as const)('« %s » → %s', (phrase, attendu) => {
    expect(quandDepuisPhrase(phrase)).toBe(attendu);
  });
});

describe('fiche 063 — le niveau « Sans sonnerie » (décision A)', () => {
  const rappel = (plus: Partial<Rappel> = {}): Rappel => ({
    id: 'r1',
    title: 'Appeler maman',
    scheduledAt: '2026-12-11T18:00:00.000Z',
    timezone: 'UTC',
    priority: 'NORMAL',
    status: 'UPCOMING',
    actionType: 'NONE',
    createdAt: '',
    updatedAt: '',
    ...plus,
  });
  const moment = (plus: Partial<Evenement> = {}): Evenement => ({
    id: 'e1',
    title: 'Dîner chez Léa',
    startAt: new Date(2026, 11, 12, 19, 0).toISOString(),
    endAt: new Date(2026, 11, 12, 23, 0).toISOString(),
    timezone: 'Europe/Paris',
    type: 'BUSY',
    location: 'Chez Léa',
    travelBufferMinutes: 30,
    createdAt: '',
    updatedAt: '',
    ...plus,
  });

  it('se lit tel qu\'il est rangé, et se reconnaît', () => {
    expect(niveauChoisiDe('silent')).toBe('silent');
    expect(niveauChoisiDe('mute')).toBeNull();
    expect(sansSonnerie({ alertLevel: 'silent' })).toBe(true);
    expect(sansSonnerie({ alertLevel: 'discreet' })).toBe(false);
    expect(sansSonnerie({})).toBe(false);
  });

  it('un rappel « Sans sonnerie » ne prévoit aucune notification, même à confirmer ou répété', () => {
    const maintenant = new Date('2026-12-10T12:00:00.000Z');
    expect(prevoirNotifsRappels([{ rappel: rappel(), regle: null }], maintenant)).toHaveLength(1);
    const silencieux = rappel({ alertLevel: 'silent', requiresConfirmation: true });
    expect(prevoirNotifsRappels([{ rappel: silencieux, regle: { id: 'x', type: 'DAILY', interval: 1 } }], maintenant)).toEqual([]);
  });

  it('un moment « Sans sonnerie » ne prévient ni avant, ni pour partir', () => {
    expect(prevoirNotifsElements({ taches: [], evenements: [moment()], maintenant: MAINTENANT })).toHaveLength(1);
    expect(prevoirNotifsElements({ taches: [], evenements: [moment({ alertLevel: 'silent' })], maintenant: MAINTENANT })).toEqual([]);
  });

  it('passe dans la sauvegarde, et un niveau inconnu reste refusé', () => {
    const NOW = '2026-12-10T10:00:00.000Z';
    const sauvegarde = (alertLevel: string) =>
      JSON.stringify({
        format: 'junix-pulse-backup',
        version: 1,
        exportedAt: NOW,
        data: {
          persons: [], recurrence_rules: [], reminder_checklist_items: [], tasks: [], subtasks: [], event_persons: [],
          habits: [], habit_completions: [], habit_pauses: [], goals: [], goal_tasks: [], personal_schedules: [],
          planning_blocks: [], interactions: [], suggestions: [], settings: [], sanctum_notes: [],
          reminders: [{ id: 'r1', title: 'Appeler', scheduled_at: NOW, timezone: 'UTC', priority: 'NORMAL', status: 'UPCOMING', action_type: 'NONE', alert_level: alertLevel, created_at: NOW, updated_at: NOW }],
          events: [{ id: 'e1', title: 'Dîner', start_at: NOW, end_at: NOW, timezone: 'UTC', type: 'BUSY', alert_level: alertLevel, created_at: NOW, updated_at: NOW }],
        },
      });
    const data = parseBackup(sauvegarde('silent'));
    expect(data.reminders[0].alert_level).toBe('silent');
    expect(data.events[0].alert_level).toBe('silent');
    expect(() => parseBackup(sauvegarde('mute'))).toThrow();
  });
});

describe('fiche 068 a — le soir après 23 h', () => {
  const soir = new Date(2026, 11, 29, 23, 20);

  it('une chose à une heure ou un moment est proposé le lendemain', () => {
    expect(jourPropose('time', soir)).toBe('2026-12-30');
    expect(jourPropose('range', soir)).toBe('2026-12-30');
  });

  it('une chose sans heure reste aujourd\'hui, comme avant 23 h', () => {
    expect(jourPropose('day', soir)).toBe('2026-12-29');
    expect(jourPropose('time', new Date(2026, 11, 29, 22, 59))).toBe('2026-12-29');
  });
});
