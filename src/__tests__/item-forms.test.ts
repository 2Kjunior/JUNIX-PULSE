import { momentAlerte, paramJour, paramHeure, OPTIONS_DEPART } from '../constants/formulaires';
import { minutesFocusPourTache } from '../domain/rules/regles-focus';

describe('the forms registry', () => {
  it('offers "Leave … min before" from none to one hour', () => {
    expect(OPTIONS_DEPART).toEqual([0, 15, 30, 45, 60]);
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
    expect(minutesFocusPourTache(15)).toEqual({ dureeMinutes: 15, modeChoix: 'preset' });
    expect(minutesFocusPourTache(45)).toEqual({ dureeMinutes: 45, modeChoix: 'custom' });
  });

  it('keeps 25 minutes for a task without a time', () => {
    expect(minutesFocusPourTache(undefined)).toEqual({ dureeMinutes: 25, modeChoix: 'preset' });
    expect(minutesFocusPourTache(Number(''))).toEqual({ dureeMinutes: 25, modeChoix: 'preset' });
    expect(minutesFocusPourTache(Number(undefined))).toEqual({ dureeMinutes: 25, modeChoix: 'preset' });
  });

  it('keeps the timer within what Focus allows', () => {
    expect(minutesFocusPourTache(180)).toEqual({ dureeMinutes: 120, modeChoix: 'custom' });
  });
});
