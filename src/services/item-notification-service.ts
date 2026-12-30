/**
 * Keeps the notifications of the tasks and moments held by the phone in line with the database
 * (sheet 011), as reminder-notification-service does for the reminders: it compares both sides
 * and only touches what differs, so it is safe to call after any change.
 */

import { PREFIXE_ID_ELEMENT, prevoirNotifsElements, type NotifElementPrevue } from '@/domain/rules/regles-notif-elements';
import { sonTelephonePour, sonPour } from '@/domain/rules/regles-sons';
import { niveauDe, heuresCalmesDe } from '@/domain/rules/regles-niveau-notif';
import { EtapeRepository } from '@/repositories/etape-repository';
import { EventRepository } from '@/repositories/event-repository';
import { ReminderRepository } from '@/repositories/reminder-repository';
import { SettingsRepository } from '@/repositories/settings-repository';
import { TaskRepository } from '@/repositories/task-repository';
import { NotificationService } from '@/services/notification-service';
import { useEtatAppli } from '@/store/etat-appli';
import { journal } from '@/utils/journal';
import { alarmeDe, separerAlarmes } from '@/domain/rules/regles-relais-alarme';
import { handOverAlarms, nativeAlarmsOn, phoneSoundOf, syncPhoneChannels } from '@/services/alarm-bridge';

let queue: Promise<unknown> = Promise.resolve();

async function sync(force: boolean): Promise<void> {
  try {
    const settings = await SettingsRepository.get();
    const allPlanned = settings.notificationsEnabled
      ? prevoirNotifsElements({
          taches: await TaskRepository.findAllActive(),
          evenements: await EventRepository.findAll(),
          etapes: await EtapeRepository.listerAvecHeure(),
          rappels: await ReminderRepository.findAll(),
          maintenant: new Date(),
          language: useEtatAppli.getState().langue,
          heuresCalmes: heuresCalmesDe(settings),
          niveauxParDefaut: settings.alertLevels,
        })
      : [];

    // The sound of each notification: its level, the tone of its moment, the settings (sheet 031)
    const soundOf = (item: { level: NotifElementPrevue['level']; tone?: NotifElementPrevue['tone'] }) =>
      sonPour({ level: item.level, tone: item.tone, prefs: settings.soundPrefs, sonActif: settings.notificationSoundEnabled });

    // The Alarm level rings until a gesture, through the alarm of Junix (sheet 034); if Android
    // does not take them, they stay notifications
    const language = useEtatAppli.getState().langue;
    // A sound of the phone for the alarms (sheet 037); the sound of Junix stays its safety net
    const deviceUri = sonTelephonePour({ level: 'alarm', prefs: settings.soundPrefs, sonActif: settings.notificationSoundEnabled })?.uri ?? '';
    // The musics of the phone of the ordinary notifications, their channels first (sheet 039)
    syncPhoneChannels(settings.soundPrefs, language);
    const phoneOf = (item: { level: NotifElementPrevue['level']; tone?: NotifElementPrevue['tone']; insists?: boolean }) =>
      phoneSoundOf(
        item.level,
        sonTelephonePour({ level: item.level, tone: item.tone, prefs: settings.soundPrefs, sonActif: settings.notificationSoundEnabled }),
        item.insists
      );
    const split = separerAlarmes(allPlanned, nativeAlarmsOn());
    const handed = await handOverAlarms(
      'item',
      split.alarmes.map(item =>
        item.itemType === 'TASK'
          ? alarmeDe(item, soundOf(item), `/tasks/${item.itemId}`, language, 'task', deviceUri, item.itemId)
          : alarmeDe(item, soundOf(item), `/${item.itemType === 'EVENT' ? 'events' : 'reminders'}/${item.itemId}`, language, 'moment', deviceUri)
      )
    );
    const planned = handed ? split.notifications : allPlanned;

    const held = (await NotificationService.getAllScheduled()).filter(request =>
      request.identifier.startsWith(PREFIXE_ID_ELEMENT)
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
        request.content.data?.sound === (phoneOf(item)?.key ?? soundOf(item)) &&
        // Haute moves it to the insisting channel, and back (sheet 032)
        Boolean(request.content.data?.insists) === Boolean(item.insists)
      ) {
        upToDate.add(request.identifier);
      } else {
        await NotificationService.cancelReminder(request.identifier);
      }
    }

    const missing = planned.filter(item => !upToDate.has(item.identifier));
    // Never asks for the permission here: the reminders ask for it after an action of the user
    if (missing.length === 0 || !(await NotificationService.checkPermissions())) return;

    for (const item of missing) {
      await NotificationService.scheduleItem({
        identifier: item.identifier,
        itemType: item.itemType,
        itemId: item.itemId,
        stepId: item.stepId,
        title: item.title,
        body: item.body,
        scheduledAt: item.scheduledAt,
        level: item.level,
        soundOn: settings.notificationSoundEnabled,
        sound: soundOf(item),
        insists: item.insists,
        phone: phoneOf(item),
        color: item.color,
      });
    }
  } catch {
    journal.erreur('[ItemNotificationService] Erreur lors de la synchronisation');
  }
}

/** Runs one sync at a time, so that two quick changes end on the latest data. */
export function syncItemNotifications(options: { force?: boolean } = {}): Promise<void> {
  const run = queue.then(() => sync(options.force ?? false));
  queue = run;
  return run;
}
