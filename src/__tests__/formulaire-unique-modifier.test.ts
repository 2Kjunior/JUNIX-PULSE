/**
 * Fiche 064 — le formulaire unique modifie aussi, et toutes les routes l'ouvrent : une chose
 * modifiée garde sa sorte (changer de sorte : fiche 069), la dictée ne la change pas, et
 * « Sans sonnerie » se voit sur les cartes.
 */

import {
  champsPlusUnique,
  mePrevenirVisible,
  ouvertureFormulaire,
  quandDeLaSorte,
  reponseDansSorte,
  reponsesPermises,
  sorteDepuisQuand,
} from '../domain/rules/regles-formulaire-unique';
import { entreeDeRappel } from '../domain/rules/regles-a-faire';
import type { Rappel } from '../domain/entities';

// Le projet ne donne pas les types de Node aux tests : comme le test des icônes
declare const __dirname: string;
const fs = require('fs');
const path = require('path');

const RACINE = path.join(__dirname, '..');
const lire = (fichier: string) => fs.readFileSync(path.join(RACINE, fichier), 'utf8');

describe('fiche 064 — modifier garde la sorte (décision A)', () => {
  it('active seulement les réponses de la même sorte', () => {
    expect(reponsesPermises('task')).toEqual(['none', 'day']);
    expect(reponsesPermises('reminder')).toEqual(['time']);
    expect(reponsesPermises('event')).toEqual(['range']);
    expect(reponsesPermises()).toEqual(['none', 'day', 'time', 'range']);
  });

  it('chaque réponse permise donne bien la sorte de départ', () => {
    for (const reponse of reponsesPermises('task')) expect(sorteDepuisQuand(reponse, false)).toBe('task');
    for (const mePrevenir of [true, false]) {
      expect(sorteDepuisQuand(reponsesPermises('reminder')[0], mePrevenir)).toBe('reminder');
      expect(sorteDepuisQuand(reponsesPermises('event')[0], mePrevenir)).toBe('event');
    }
  });

  it('ouvre une chose enregistrée sur sa réponse', () => {
    expect(quandDeLaSorte('task', false)).toBe('none');
    expect(quandDeLaSorte('task', true)).toBe('day');
    expect(quandDeLaSorte('reminder', true)).toBe('time');
    expect(quandDeLaSorte('event', true)).toBe('range');
  });

  it('une phrase dictée en modifiant ne change pas la sorte', () => {
    expect(reponseDansSorte('range', 'reminder')).toBe('time');
    expect(reponseDansSorte('none', 'event')).toBe('range');
    expect(reponseDansSorte('time', 'task')).toBe('day');
    expect(reponseDansSorte('range', 'task')).toBe('day');
    expect(reponseDansSorte('none', 'task')).toBe('none');
    expect(reponseDansSorte('range')).toBe('range');
  });

  it('ne propose pas « Me prévenir » à une tâche modifiée : elle deviendrait un rappel', () => {
    expect(mePrevenirVisible('day', 'task')).toBe(false);
    expect(mePrevenirVisible('day')).toBe(false);
    expect(mePrevenirVisible('time', 'reminder')).toBe(true);
    expect(mePrevenirVisible('range', 'event')).toBe(true);
    expect(mePrevenirVisible('none')).toBe(false);
  });

  it('laisse les sous-tâches d\'une tâche enregistrée sur sa page', () => {
    expect(champsPlusUnique('day', false, true)).not.toContain('subtasks');
    expect(champsPlusUnique('day', false)).toContain('subtasks');
  });
});

describe('fiche 064 — toutes les routes ouvrent le formulaire unique', () => {
  it('chaque route choisit sa réponse à « Quand ? »', () => {
    expect(ouvertureFormulaire({ quand: 'time' })).toEqual({ quand: 'time', mePrevenir: true });
    expect(ouvertureFormulaire({ quand: 'range', jour: '2026-12-12' })).toEqual({ quand: 'range', mePrevenir: true });
    expect(ouvertureFormulaire({ quand: 'day' })).toEqual({ quand: 'day', mePrevenir: false });
    expect(ouvertureFormulaire({ quand: 'day', alerte: true })).toEqual({ quand: 'time', mePrevenir: true });
  });

  it.each([
    ['app/tasks/new.tsx', 'quandInitial="day"'],
    ['app/reminders/new.tsx', 'quandInitial="time"'],
    ['app/events/new.tsx', 'quandInitial="range"'],
    ['app/tasks/edit/[id].tsx', "sorte: 'task'"],
    ['app/reminders/edit/[id].tsx', "sorte: 'reminder'"],
    ['app/events/edit/[id].tsx', "sorte: 'event'"],
  ])('%s ouvre le formulaire unique', (fichier, attendu) => {
    const source = lire(fichier);
    expect(source).toContain('<FormulaireUnique');
    expect(source).toContain(attendu);
  });

  it('les deux anciens formulaires sont retirés', () => {
    expect(fs.existsSync(path.join(RACINE, 'features/create/TodoForm.tsx'))).toBe(false);
    expect(fs.existsSync(path.join(RACINE, 'features/create/MomentForm.tsx'))).toBe(false);
  });
});

describe('fiche 064 — « Sans sonnerie » se voit (décision B)', () => {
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

  it('la ligne d\'À faire le sait', () => {
    expect(entreeDeRappel(rappel({ alertLevel: 'silent' })).sansSonnerie).toBe(true);
    expect(entreeDeRappel(rappel()).sansSonnerie).toBe(false);
  });

  it('les cartes du Planning, la ligne d\'À faire et les détails montrent la cloche barrée', () => {
    for (const fichier of ['components/planning/DayTimeGrid.tsx', 'components/planning/MonthView.tsx']) {
      expect(lire(fichier)).toContain('silent={');
    }
    expect(lire('components/planning/PlanningCard.tsx')).toContain('notifications-off-outline');
    expect(lire('components/todo/TodoRow.tsx')).toContain('notifications-off-outline');
    expect(lire('app/reminders/[id].tsx')).toContain('sansSonnerie(reminder)');
    expect(lire('app/events/[id].tsx')).toContain('sansSonnerie(event)');
  });
});
