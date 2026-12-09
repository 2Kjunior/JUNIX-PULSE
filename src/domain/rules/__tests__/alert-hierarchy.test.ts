import {
  niveauxParDefautDe,
  texteNiveauxParDefaut,
  familleAlerteDe,
  niveauChoisiDe,
  NIVEAUX_PAR_DEFAUT_DE_BASE,
  niveauNotifPour,
} from '../regles-niveau-notif';

// 15:00 is day, 23:00 is night with the default night (22 to 7)
const DAY = new Date('2026-11-24T15:00:00');
const NIGHT = new Date('2026-11-24T23:00:00');

describe('the alert hierarchy (study 001, 6-B; sheet 023)', () => {
  it('gives the same levels as before with the default settings', () => {
    expect(niveauNotifPour({ moment: 'reminder', instant: DAY })).toBe('normal');
    expect(niveauNotifPour({ moment: 'taskEve', instant: DAY })).toBe('discreet');
    expect(niveauNotifPour({ moment: 'taskDay', instant: DAY })).toBe('normal');
    expect(niveauNotifPour({ moment: 'momentBefore', instant: DAY })).toBe('normal');
    expect(niveauNotifPour({ moment: 'reminder', priority: 'URGENT', instant: DAY })).toBe('alarm');
    expect(niveauNotifPour({ moment: 'reminder', instant: NIGHT })).toBe('discreet');
  });

  it('follows the default level of each family', () => {
    const defaults = { ...NIVEAUX_PAR_DEFAUT_DE_BASE, reminder: 'alarm' as const, moment: 'discreet' as const, deadline: 'alarm' as const };
    expect(niveauNotifPour({ moment: 'reminder', instant: DAY, parDefaut: defaults })).toBe('alarm');
    expect(niveauNotifPour({ moment: 'momentBefore', instant: DAY, parDefaut: defaults })).toBe('discreet');
    // The evening before stays one step below the day itself
    expect(niveauNotifPour({ moment: 'taskDay', instant: DAY, parDefaut: defaults })).toBe('alarm');
    expect(niveauNotifPour({ moment: 'taskEve', instant: DAY, parDefaut: defaults })).toBe('normal');
    expect(niveauNotifPour({ moment: 'habit', instant: DAY, parDefaut: defaults })).toBe('normal');
  });

  it('moves a moment by its type', () => {
    expect(niveauNotifPour({ moment: 'momentBefore', momentKind: 'mourning', instant: DAY })).toBe('discreet');
    expect(niveauNotifPour({ moment: 'momentLeave', momentKind: 'mourning', instant: DAY })).toBe('discreet');
    expect(niveauNotifPour({ moment: 'momentLeave', momentKind: 'travel', instant: DAY })).toBe('alarm');
    expect(niveauNotifPour({ moment: 'momentBefore', momentKind: 'travel', instant: DAY })).toBe('normal');
    expect(niveauNotifPour({ moment: 'momentBefore', momentKind: 'birthday', instant: DAY })).toBe('normal');
    // The type of a moment says nothing of a reminder
    expect(niveauNotifPour({ moment: 'reminder', momentKind: 'mourning', instant: DAY })).toBe('normal');
  });

  it('keeps the level chosen for an item, whatever the settings, the type or the urgency', () => {
    const defaults = { ...NIVEAUX_PAR_DEFAUT_DE_BASE, reminder: 'alarm' as const };
    expect(niveauNotifPour({ moment: 'reminder', choisi: 'discreet', priority: 'URGENT', instant: DAY, parDefaut: defaults })).toBe('discreet');
    expect(niveauNotifPour({ moment: 'momentLeave', choisi: 'normal', momentKind: 'travel', instant: DAY })).toBe('normal');
    expect(niveauNotifPour({ moment: 'momentBefore', choisi: 'alarm', momentKind: 'mourning', instant: DAY })).toBe('alarm');
  });

  it('lowers everything at night but the alarm, even a chosen level', () => {
    expect(niveauNotifPour({ moment: 'reminder', choisi: 'normal', instant: NIGHT })).toBe('discreet');
    expect(niveauNotifPour({ moment: 'reminder', choisi: 'alarm', instant: NIGHT })).toBe('alarm');
    expect(niveauNotifPour({ moment: 'momentLeave', momentKind: 'travel', instant: NIGHT })).toBe('alarm');
  });
});

describe('the default levels in the settings', () => {
  it('reads what was saved, and the default for anything missing or unknown', () => {
    expect(niveauxParDefautDe(undefined)).toEqual(NIVEAUX_PAR_DEFAUT_DE_BASE);
    expect(niveauxParDefautDe('')).toEqual(NIVEAUX_PAR_DEFAUT_DE_BASE);
    expect(niveauxParDefautDe('reminder=alarm;moment=loud;sound=alarm')).toEqual({ ...NIVEAUX_PAR_DEFAUT_DE_BASE, reminder: 'alarm' });
  });

  it('writes what it reads', () => {
    const defaults = { reminder: 'alarm', deadline: 'discreet', moment: 'normal', habit: 'discreet' } as const;
    expect(niveauxParDefautDe(texteNiveauxParDefaut(defaults))).toEqual(defaults);
  });

  it('groups what rings in four families', () => {
    expect(familleAlerteDe('taskEve')).toBe('deadline');
    expect(familleAlerteDe('momentLeave')).toBe('moment');
    expect(familleAlerteDe('habit')).toBe('habit');
  });

  it('reads a saved choice, Auto being none', () => {
    expect(niveauChoisiDe('alarm')).toBe('alarm');
    expect(niveauChoisiDe(null)).toBeNull();
    expect(niveauChoisiDe('loud')).toBeNull();
  });
});
