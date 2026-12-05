import {
  momentAlerte,
  paramJour,
  paramHeure,
  FORMULAIRES,
  champsPlusVisibles,
  sectionsVisibles,
} from '../constants/formulaires';
import { FAMILLES } from '../constants/familles';
import { focusMinutesForTask } from '../domain/rules/focus-rules';

describe('the forms registry', () => {
  it('gives each family its own form, in the order of the study', () => {
    expect(Object.keys(FORMULAIRES).sort()).toEqual([...FAMILLES].sort());
    expect(sectionsVisibles('todo')).toEqual(['what', 'when', 'alert', 'who', 'more']);
    expect(FORMULAIRES.moment.sections).toEqual(['what', 'kind', 'slot', 'where', 'leave', 'who', 'more']);
  });

  it('offers "Leave … min before" only once a place is written', () => {
    expect(sectionsVisibles('moment', { lieu: '' })).not.toContain('leave');
    expect(sectionsVisibles('moment', { lieu: '   ' })).not.toContain('leave');
    expect(sectionsVisibles('moment', { lieu: 'Chez Léa' })).toContain('leave');
  });

  it('hides what a reminder does not have once the alert is on', () => {
    expect(champsPlusVisibles('todo')).toEqual(['priority', 'deadline', 'duration', 'subtasks', 'tags', 'color']);
    // With an alert, the time to do it stays: it fills that time in the Planning (sheet 033)
    expect(champsPlusVisibles('todo', { alerte: true })).toEqual(['duration', 'tags', 'color']);
    // The colour of the card stays in both cases (sheet 043)
    expect(champsPlusVisibles('moment', { alerte: true })).toEqual(['priority', 'availability', 'tags', 'color']);
  });

  it('reads the day and the hour handed by the Planning', () => {
    expect(paramJour('2026-11-24')).toBe('2026-11-24');
    expect(paramJour('2026-11-24T10:00:00.000Z')).toBe('2026-11-24');
    expect(paramJour('demain')).toBeUndefined();
    expect(paramJour(undefined)).toBeUndefined();
    expect(paramHeure('14')).toBe(14);
    expect(paramHeure('0')).toBe(0);
    expect(paramHeure('24')).toBeUndefined();
    expect(paramHeure('9.5')).toBeUndefined();
    expect(paramHeure('')).toBeUndefined();
  });

  it('puts the alert on its day at its time, today when no day is chosen', () => {
    const now = new Date(2026, 10, 23, 15, 10);
    const onDay = momentAlerte('2026-11-25', { hour: 9, minute: 30 }, now);
    expect([onDay.getFullYear(), onDay.getMonth(), onDay.getDate(), onDay.getHours(), onDay.getMinutes()]).toEqual([2026, 10, 25, 9, 30]);
    const today = momentAlerte(undefined, { hour: 18, minute: 0 }, now);
    expect([today.getDate(), today.getHours()]).toEqual([23, 18]);
  });
});

describe('the time to do a task, in Focus', () => {
  it('sets the timer to the time of the task', () => {
    expect(focusMinutesForTask(15)).toEqual({ durationMinutes: 15, selectionMode: 'preset' });
    expect(focusMinutesForTask(45)).toEqual({ durationMinutes: 45, selectionMode: 'custom' });
  });

  it('keeps 25 minutes for a task without a time', () => {
    expect(focusMinutesForTask(undefined)).toEqual({ durationMinutes: 25, selectionMode: 'preset' });
    expect(focusMinutesForTask(Number(''))).toEqual({ durationMinutes: 25, selectionMode: 'preset' });
    expect(focusMinutesForTask(Number(undefined))).toEqual({ durationMinutes: 25, selectionMode: 'preset' });
  });

  it('keeps the timer within what Focus allows', () => {
    expect(focusMinutesForTask(180)).toEqual({ durationMinutes: 120, selectionMode: 'custom' });
  });
});
