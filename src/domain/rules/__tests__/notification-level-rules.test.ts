import {
  HEURES_CALMES_DEFAUT,
  insiste,
  sonneCommeAlarme,
  heureCalme,
  niveauDe,
  canalNotifPour,
  niveauNotifPour,
  heuresCalmesDe,
} from '../regles-niveau-notif';

/** A day of November 2026 at this hour and a half, on the phone's clock. */
const at = (hour: number) => new Date(2026, 10, 25, hour, 30);

describe('notification levels', () => {
  it('gives each moment its level by day', () => {
    expect(niveauNotifPour({ moment: 'reminder', instant: at(10) })).toBe('normal');
    expect(niveauNotifPour({ moment: 'taskEve', instant: at(18) })).toBe('discreet');
    expect(niveauNotifPour({ moment: 'taskDay', instant: at(9) })).toBe('normal');
    expect(niveauNotifPour({ moment: 'momentBefore', instant: at(14) })).toBe('normal');
    expect(niveauNotifPour({ moment: 'momentLeave', instant: at(14) })).toBe('normal');
  });

  it('raises what is urgent by one level, up to the alarm', () => {
    expect(niveauNotifPour({ moment: 'reminder', priority: 'URGENT', instant: at(10) })).toBe('alarm');
    expect(niveauNotifPour({ moment: 'taskEve', priority: 'URGENT', instant: at(18) })).toBe('normal');
    expect(niveauNotifPour({ moment: 'reminder', priority: 'HIGH', instant: at(10) })).toBe('normal');
  });

  it('lowers everything at night, except the alarm', () => {
    expect(niveauNotifPour({ moment: 'reminder', instant: at(23) })).toBe('discreet');
    expect(niveauNotifPour({ moment: 'reminder', instant: at(3) })).toBe('discreet');
    expect(niveauNotifPour({ moment: 'taskEve', instant: at(23) })).toBe('discreet');
    expect(niveauNotifPour({ moment: 'reminder', priority: 'URGENT', instant: at(23) })).toBe('alarm');
  });

  it('follows the night chosen in the settings', () => {
    const quiet = { heureDebut: 23, heureFin: 6 };
    expect(heureCalme(at(22), quiet)).toBe(false);
    expect(heureCalme(at(23), quiet)).toBe(true);
    expect(heureCalme(at(5), quiet)).toBe(true);
    expect(heureCalme(at(6), quiet)).toBe(false);
    expect(heureCalme(at(3), { heureDebut: 1, heureFin: 6 })).toBe(true);
    expect(heureCalme(at(3), { heureDebut: 7, heureFin: 7 })).toBe(false);
    expect(niveauNotifPour({ moment: 'reminder', instant: at(22), heuresCalmes: quiet })).toBe('normal');
    expect(heuresCalmesDe({})).toEqual(HEURES_CALMES_DEFAUT);
    expect(heuresCalmesDe({ quietHoursStart: 23, quietHoursEnd: 6 })).toEqual(quiet);
  });

  it('gives each level its channel, silent when the sound is off', () => {
    expect(canalNotifPour('alarm', true)).toBe('alarm');
    expect(canalNotifPour('alarm', false)).toBe('silent');
    expect(canalNotifPour('normal', false)).toBe('silent');
    expect(canalNotifPour('discreet', true)).toBe('discreet');
    expect(niveauDe(undefined)).toBe('normal');
    expect(niveauDe('alarm')).toBe('alarm');
    expect(niveauDe('loud')).toBe('normal');
  });

  it('lets the priority choose the level (sheet 032)', () => {
    const loud = { reminder: 'alarm', deadline: 'alarm', moment: 'alarm', habit: 'alarm' } as const;
    const quiet = { reminder: 'discreet', deadline: 'discreet', moment: 'discreet', habit: 'discreet' } as const;
    // Basse is discreet, even when the family rings as an alarm
    expect(niveauNotifPour({ moment: 'reminder', priority: 'LOW', instant: at(10), parDefaut: loud })).toBe('discreet');
    // Urgente is an alarm, even for a quiet family or a mourning
    expect(niveauNotifPour({ moment: 'reminder', priority: 'URGENT', instant: at(10), parDefaut: quiet })).toBe('alarm');
    expect(niveauNotifPour({ moment: 'momentBefore', priority: 'URGENT', momentKind: 'mourning', instant: at(10) })).toBe('alarm');
    // Its deadline: an alarm on the day, normal the evening before
    expect(niveauNotifPour({ moment: 'taskDay', priority: 'URGENT', instant: at(9) })).toBe('alarm');
    // Normale and Haute follow the family and the type
    expect(niveauNotifPour({ moment: 'momentBefore', priority: 'HIGH', momentKind: 'mourning', instant: at(10) })).toBe('discreet');
  });

  it('shows the alarm clock for an urgent thing, or a level chosen as alarm (sheet 033)', () => {
    expect(sonneCommeAlarme({ priority: 'URGENT' })).toBe(true);
    expect(sonneCommeAlarme({ priority: 'HIGH' })).toBe(false);
    expect(sonneCommeAlarme({ priority: 'NORMAL', alertLevel: 'alarm' })).toBe(true);
    // A level chosen before sheet 032 still decides
    expect(sonneCommeAlarme({ priority: 'URGENT', alertLevel: 'discreet' })).toBe(false);
  });

  it('makes Haute insist at the normal level only', () => {
    expect(insiste('HIGH', 'normal')).toBe(true);
    expect(insiste('HIGH', 'discreet')).toBe(false);
    expect(insiste('NORMAL', 'normal')).toBe(false);
    expect(insiste(undefined, 'alarm')).toBe(false);
  });
});
