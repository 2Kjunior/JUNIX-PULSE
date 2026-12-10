/**
 * Keeps the notifications of the habits that ring in line with the database (sheet 019), like the
 * reminders and the items: it compares both sides and only touches what differs.
 */

import { PREFIXE_ID_HABITUDE, prevoirNotifsHabitudes, type HabitudeAPrevoir } from '@/domain/rules/regles-notif-habitudes';
import { niveauDe, heuresCalmesDe } from '@/domain/rules/regles-niveau-notif';
import { HabitRepository } from '@/repositories/habit-repository';
import { SettingsRepository } from '@/repositories/settings-repository';
import { NotificationService } from '@/services/notification-service';
import { useEtatAppli } from '@/store/etat-appli';
import { journal } from '@/utils/journal';
import { sonTelephonePour, sonPour } from '@/domain/rules/regles-sons';
import { alarmeDe, separerAlarmes } from '@/domain/rules/regles-relais-alarme';
import { handOverAlarms, nativeAlarmsOn, phoneSoundOf, syncPhoneChannels } from '@/services/alarm-bridge';

let queue: Promise<unknown> = Promise.resolve();

async function sync(force: boolean): Promise<void> {
  try {
    const settings = await SettingsRepository.get();
    const toPlan: HabitudeAPrevoir[] = [];
    if (settings.notificationsEnabled) {
      for (const habit of await HabitRepository.findAllActive()) {
        if (!habit.reminderTime) continue;
        const completions = await HabitRepository.getCompletions(habit.id);
        toPlan.push({ habitude: habit, datesFaites: completions.map(completion => completion.completedDate) });
      }
    }
    const allPlanned = prevoirNotifsHabitudes({
      habitudes: toPlan,
      maintenant: new Date(),
      language: useEtatAppli.getState().langue,
      heuresCalmes: heuresCalmesDe(settings),
      niveauxParDefaut: settings.alertLevels,
    });

    // The sound of each notification, from its level and the settings (sheet 031)
    const soundOf = (level: (typeof allPlanned)[number]['level']) =>
      sonPour({ level, prefs: settings.soundPrefs, sonActif: settings.notificationSoundEnabled });

    // The Alarm level rings until a gesture, through the alarm of Junix (sheet 034); if Android
    // does not take them, they stay notifications
    const language = useEtatAppli.getState().langue;
    // A sound of the phone for the alarms (sheet 037); the sound of Junix stays its safety net
    const deviceUri = sonTelephonePour({ level: 'alarm', prefs: settings.soundPrefs, sonActif: settings.notificationSoundEnabled })?.uri ?? '';
    // The musics of the phone of the ordinary notifications, their channels first (sheet 039)
    syncPhoneChannels(settings.soundPrefs, language);
    const phoneOf = (level: (typeof allPlanned)[number]['level']) =>
      phoneSoundOf(level, sonTelephonePour({ level, prefs: settings.soundPrefs, sonActif: settings.notificationSoundEnabled }));
    const split = separerAlarmes(allPlanned, nativeAlarmsOn());
    const handed = await handOverAlarms(
      'habit',
      split.alarmes.map(item => alarmeDe(item, soundOf(item.level), `/habits/${item.habitId}`, language, 'habit', deviceUri, item.habitId))
    );
    const planned = handed ? split.notifications : allPlanned;

    const held = (await NotificationService.getAllScheduled()).filter(request =>
      request.identifier.startsWith(PREFIXE_ID_HABITUDE)
    );
    const plannedById = new Map(planned.map(item => [item.identifier, item]));
    const upToDate = new Set<string>();
    for (const request of held) {
      const item = plannedById.get(request.identifier);
      if (
        !force &&
        item &&
        item.title === request.content.title &&
        item.body === request.content.body &&
        niveauDe(request.content.data?.level) === item.level &&
        // A sound changed in the settings moves it to the channel of its new sound (sheet 031)
        request.content.data?.sound === (phoneOf(item.level)?.key ?? soundOf(item.level))
      ) {
        upToDate.add(request.identifier);
      } else {
        await NotificationService.cancelReminder(request.identifier);
      }
    }

    const missing = planned.filter(item => !upToDate.has(item.identifier));
    if (missing.length === 0 || !(await NotificationService.checkPermissions())) return;
    for (const item of missing) {
      await NotificationService.scheduleHabit({ ...item, soundOn: settings.notificationSoundEnabled, sound: soundOf(item.level), phone: phoneOf(item.level) });
    }
  } catch {
    journal.erreur('[HabitNotificationService] Erreur lors de la synchronisation');
  }
}

/** Runs one sync at a time, so that two quick changes end on the latest data. */
export function syncHabitNotifications(options: { force?: boolean } = {}): Promise<void> {
  const run = queue.then(() => sync(options.force ?? false));
  queue = run;
  return run;
}
