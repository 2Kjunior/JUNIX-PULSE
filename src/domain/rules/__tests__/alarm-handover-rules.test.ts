import { alarmeDe, lienAlarme, separerAlarmes } from '../regles-relais-alarme';

describe('alarm-handover-rules (sheet 034)', () => {
  const planned = [
    { id: 'a', level: 'alarm' as const },
    { id: 'n', level: 'normal' as const },
    { id: 'd', level: 'discreet' as const },
  ];

  it('hands the Alarm level to the alarm of Junix, and only with the module', () => {
    expect(separerAlarmes(planned, true)).toEqual({ alarmes: [planned[0]], notifications: [planned[1], planned[2]] });
    // Without the module (web, an old build): everything stays a notification
    expect(separerAlarmes(planned, false)).toEqual({ alarmes: [], notifications: planned });
  });

  it('makes the link that opens the thing in the app', () => {
    expect(lienAlarme('/reminders/r1')).toBe('junixpulse://reminders/r1');
    expect(lienAlarme('tasks/t1')).toBe('junixpulse://tasks/t1');
    expect(lienAlarme(null)).toBe('');
  });

  it('gives Android the sound file and the words of the person', () => {
    const at = new Date(2026, 10, 27, 7, 30);
    const alarm = alarmeDe({ identifier: 'reminder-r1-1', title: 'Prendre le train', body: 'Rappel', scheduledAt: at }, 'wake', '/reminders/r1', 'fr');
    expect(alarm).toMatchObject({
      id: 'reminder-r1-1',
      at: at.getTime(),
      title: 'Prendre le train',
      sound: 'junix_wake',
      url: 'junixpulse://reminders/r1',
      stopLabel: 'Arrêter',
      snoozeLabel: 'Plus tard · 10 min',
      missedTitle: 'Alarme manquée',
      // The page of the alarm (sheet 035)
      kindLabel: 'Rappel',
      openLabel: 'Ouvrir dans Junix',
    });
    expect(alarmeDe({ identifier: 'y', title: 't', body: 'b', scheduledAt: at }, 'alarm', '/events/e1', 'fr', 'moment').kindLabel).toBe('Moment');
    // "Terminer" (sheet 039): a reminder, a task or a habit can be ended; a moment cannot
    expect(alarmeDe({ identifier: 'z', title: 't', body: 'b', scheduledAt: at }, 'alarm', '/reminders/r1', 'fr', 'reminder', '', 'r1')).toMatchObject({
      doneLabel: 'Terminer',
      doneUrl: 'junixpulse://alarm-done?type=reminder&id=r1',
    });
    expect(alarmeDe({ identifier: 'z', title: 't', body: 'b', scheduledAt: at }, 'alarm', '/events/e1', 'fr', 'moment', '', 'e1')).toMatchObject({ doneLabel: '', doneUrl: '' });
    // The sound off: the vibration alone
    expect(alarmeDe({ identifier: 'x', title: 't', body: 'b', scheduledAt: at }, 'none', null, 'en')).toMatchObject({ sound: '', url: '', stopLabel: 'Stop' });
  });
});
