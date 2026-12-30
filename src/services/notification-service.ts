/**
 * Service de notifications push locales pour Junix Pulse.
 * Encapsule l'interaction avec expo-notifications.
 *
 * Compatible Expo Go (SDK 53+) et Development Builds (EAS).
 * Les notifications LOCALES fonctionnent dans Expo Go depuis le SDK 53.
 * Seules les notifications PUSH (serveur distant) nécessitent un Development Build.
 */

import type { SorteBilan, NotificationBilan } from "@/domain/rules/regles-bilans";
import { t } from "@/i18n";
import { journal } from "@/utils/journal";
import { couleursDuChoix, pastillePour, type IdCouleur } from "@/constants/themes-couleurs";
import { useEtatAppli } from "@/store/etat-appli";
import { expectAppLockReturn } from "@/services/app-lock-service";
import {
  ACTION_RAPPEL_FAIT,
  ACTION_RAPPEL_REPORT,
  TACHE_ACTIONS_RAPPEL,
  ACTION_ETAPE_FAITE, ACTION_ETAPE_PLUS_TARD, ID_CATEGORIE_ETAPE, ID_CATEGORIE_RAPPEL,
} from "@/domain/rules/regles-notif-rappels";
import { Platform } from "react-native";
import { NOTIFICATION_CHANNEL_ID, NOTIFICATION_SOUND_WAV_FILENAME } from "@/services/sound/notification-sound-constants";
import { SONS, idCanalSon, canauxSons, type ChoixSon } from "@/domain/rules/regles-sons";
import { ACTION_HABITUDE_FAITE, ID_CATEGORIE_HABITUDE } from "@/domain/rules/regles-notif-habitudes";
import {
  canalNotifPour,
  type SorteCanalNotif,
  type NiveauNotif,
} from "@/domain/rules/regles-niveau-notif";

/**
 * The accent of a notification (its icon and title on Android) in the main colour of the theme
 * (sheet 042). Violet keeps the colour declared in app.json, as before.
 */
function themeAccent(cardColor?: IdCouleur): { color?: string } {
  // The colour chosen for the card wins (sheet 043)
  if (cardColor) return { color: pastillePour(cardColor).halo.dark };
  const main = couleursDuChoix(useEtatAppli.getState().choixCouleurs).primary;
  return main === "violet" ? {} : { color: pastillePour(main).halo.dark };
}

type NotificationsType = typeof import("expo-notifications");

let Notifications: NotificationsType | null = null;

try {
  // No local notifications on the web: every method then returns early, as without the module
  if (Platform.OS === "web") throw new Error("web");
  // Les notifications locales fonctionnent dans Expo Go depuis SDK 53.
  // Seul le push distant est bloqué — mais Junix Pulse n'utilise pas de push.
  // Loaded here so that a build without the module still starts (Expo Go, tests)
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  Notifications = require("expo-notifications");
} catch {
  journal.avertir("[NotificationService] expo-notifications non disponible — notifications désactivées");
}

// Canal distinct des rappels : importance normale, désactivable séparément dans Android
// The second one, with the light sound of Junix (sheet 031): a channel's sound cannot change
const DAILY_RECAP_CHANNEL_ID = "junix-pulse-daily-recap-v2";
const NOTIFICATION_SILENT_CHANNEL_ID = "junix-pulse-reminders-silent-v1";
// The levels of study 001 (12.6). A channel's sound and importance are fixed when it is created:
// other settings mean a new identifier, never a change to these
const NOTIFICATION_DISCREET_CHANNEL_ID = "junix-pulse-level-discreet-v1";
const NOTIFICATION_ALARM_CHANNEL_ID = "junix-pulse-level-alarm-v1";

/** The Android channel of a level, given whether the notifications have their sound. */
export function channelIdFor(level: NiveauNotif, soundOn: boolean): string {
  const channels: Record<SorteCanalNotif, string> = {
    discreet: NOTIFICATION_DISCREET_CHANNEL_ID,
    normal: NOTIFICATION_CHANNEL_ID,
    alarm: NOTIFICATION_ALARM_CHANNEL_ID,
    silent: NOTIFICATION_SILENT_CHANNEL_ID,
  };
  return channels[canalNotifPour(level, soundOn)];
}
const DAILY_RECAP_KINDS: readonly SorteBilan[] = ["MORNING_SUMMARY", "EVENING_REVIEW"];

const dailyRecapIdentifier = (kind: SorteBilan) => `daily-recap-${kind}`;
const FOCUS_END_IDENTIFIER = "focus-end";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ScheduleReminderParams {
  id: string; // ID du rappel Junix Pulse
  /** The colour chosen for its card (sheet 043). */
  color?: IdCouleur;
  /** Le son des notifications est coupé dans les réglages : canal silencieux. */
  silent?: boolean;
  /** Identifiant de la notification : un rappel récurrent en planifie plusieurs. */
  identifier?: string;
  title: string;
  body?: string;
  scheduledAt: Date;
  data?: Record<string, unknown>;
  /** How loud it rings (sheet 011); normal when not given. */
  level?: NiveauNotif;
  /** The sound it rings with (sheet 031); without it, the sound of Junix of before. */
  sound?: ChoixSon;
  /** Haute: it insists, with a longer vibration (sheet 032). */
  insists?: boolean;
  /** A music of the phone (sheet 039): its channel, its mark in the data, its address. */
  phone?: PhoneSound;
}

/** A music of the phone for an ordinary notification (sheet 039). */
export interface PhoneSound {
  channel: string;
  key: string;
  uri: string;
}

/** Its data: the mark of the music (a new music plans it again) and its address (heard in the app). */
function phoneData(phone: PhoneSound | undefined): Record<string, string> {
  return phone ? { sound: phone.key, soundUri: phone.uri } : {};
}

export interface ScheduleItemParams {
  identifier: string;
  /** The colour chosen for its card (sheet 043). */
  color?: IdCouleur;
  itemType: "TASK" | "EVENT" | "REMINDER";
  itemId: string;
  /** A step of a moment (sheet 069): its notification gets the "Fait" button. */
  stepId?: string;
  title: string;
  body: string;
  scheduledAt: Date;
  level: NiveauNotif;
  soundOn: boolean;
  /** The sound it rings with (sheet 031). */
  sound?: ChoixSon;
  /** Haute: it insists, with a longer vibration (sheet 032). */
  insists?: boolean;
  /** A music of the phone (sheet 039): its channel, its mark in the data, its address. */
  phone?: PhoneSound;
}

export interface ScheduleHabitParams {
  identifier: string;
  habitId: string;
  title: string;
  body: string;
  scheduledAt: Date;
  level: NiveauNotif;
  soundOn: boolean;
  /** The sound it rings with (sheet 031). */
  sound?: ChoixSon;
  /** A music of the phone (sheet 039): its channel, its mark in the data, its address. */
  phone?: PhoneSound;
}

/** The file a sound plays, for iOS (Android takes the sound of the channel); false: silence. */
function soundFileOf(sound: ChoixSon): string | false {
  return sound === "none" ? false : `${SONS[sound].fichier}.wav`;
}

/** The channel of a task, a moment or a habit: the one of its sound, or of its level as before. */
function itemChannelOf(params: { level: NiveauNotif; soundOn: boolean; sound?: ChoixSon; insists?: boolean; phone?: PhoneSound }): string {
  if (params.phone) return params.phone.channel;
  return params.sound ? idCanalSon(params.level, params.sound, params.insists) : channelIdFor(params.level, params.soundOn);
}

// ─── Service ─────────────────────────────────────────────────────────────────

export const NotificationService = {
  /**
   * Indique si expo-notifications est actif dans l'environnement courant.
   */
  isAvailable(): boolean {
    return Notifications !== null;
  },

  /**
   * Initialise le handler de notifications et le canal Android.
   */
  async initialize(): Promise<void> {
    if (!Notifications) return;

    try {
      Notifications.setNotificationHandler({
        handleNotification: async () => ({
          shouldShowAlert: true,
          // Sound is handled in-app by NotificationSoundService when foreground.
          // This prevents double-play (system + in-app) when the app is open.
          shouldPlaySound: false,
          shouldSetBadge: false,
          shouldShowBanner: true,
          shouldShowList: true,
        }),
      });

      if (Platform.OS === "android") {
        // Legacy channel — kept intact, no sound change (Android forbids it).
        await Notifications.setNotificationChannelAsync("reminders", {
          name: t('notifChannel.legacyName'),
          description: t('notifChannel.legacyDesc'),
          importance: Notifications.AndroidImportance.HIGH,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: "#D0BCFF",
          enableVibrate: true,
          showBadge: false,
        });

        // New channel with the custom Junix Pulse sound.
        // A channel's sound is immutable after first creation — always a new ID.
        await Notifications.setNotificationChannelAsync(NOTIFICATION_CHANNEL_ID, {
          name: t('notifChannel.name'),
          description: t('notifChannel.desc'),
          importance: Notifications.AndroidImportance.HIGH,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: "#8B3DF0",
          enableVibrate: true,
          showBadge: false,
          sound: NOTIFICATION_SOUND_WAV_FILENAME,
        });

        // The sound of a channel cannot change after it is created: switching the sound off moves
        // the reminders to this second channel instead
        await Notifications.setNotificationChannelAsync(NOTIFICATION_SILENT_CHANNEL_ID, {
          name: t('notifChannel.silentName'),
          description: t('notifChannel.silentDesc'),
          importance: Notifications.AndroidImportance.HIGH,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: "#8B3DF0",
          enableVibrate: true,
          showBadge: false,
          sound: null,
        });

        // Discreet: in the list of notifications, without sound, vibration or banner
        await Notifications.setNotificationChannelAsync(NOTIFICATION_DISCREET_CHANNEL_ID, {
          name: t('notifChannel.discreetName'),
          description: t('notifChannel.discreetDesc'),
          importance: Notifications.AndroidImportance.LOW,
          enableVibrate: false,
          lightColor: "#8B3DF0",
          showBadge: false,
          sound: null,
        });

        // Alarm: the loudest, shown on the locked screen. It does not bypass Do not disturb: the user
        // can allow it in the settings of the phone
        await Notifications.setNotificationChannelAsync(NOTIFICATION_ALARM_CHANNEL_ID, {
          name: t('notifChannel.alarmName'),
          description: t('notifChannel.alarmDesc'),
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 600, 300, 600, 300, 600],
          lightColor: "#FFB4AB",
          enableVibrate: true,
          showBadge: false,
          sound: NOTIFICATION_SOUND_WAV_FILENAME,
          lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
          bypassDnd: false,
        });

        await Notifications.setNotificationChannelAsync(DAILY_RECAP_CHANNEL_ID, {
          name: t('notifChannel.recapName'),
          description: t('notifChannel.recapDesc'),
          importance: Notifications.AndroidImportance.DEFAULT,
          lightColor: "#8B3DF0",
          showBadge: false,
          sound: `${SONS.soft.fichier}.wav`,
        });

        // One channel for each level and each sound of Junix (sheet 031): the sound chosen in the
        // settings picks the channel when a notification is planned
        const importances = {
          discreet: Notifications.AndroidImportance.DEFAULT,
          normal: Notifications.AndroidImportance.HIGH,
          alarm: Notifications.AndroidImportance.MAX,
        };
        for (const { level, sound, insists } of canauxSons()) {
          await Notifications.setNotificationChannelAsync(idCanalSon(level, sound, insists), {
            name: t('notifChannel.soundName', { level: insists ? t('priority.high') : t(`alertLevel.${level}`), sound: t(SONS[sound].cleLibelle) }),
            description: insists ? t('notifChannel.soundDesc.insist') : t(`notifChannel.soundDesc.${level}`),
            importance: importances[level],
            // Haute insists: a longer vibration (sheet 032)
            vibrationPattern: level === "alarm" ? [0, 600, 300, 600, 300, 600] : insists ? [0, 500, 200, 500, 200, 500, 200, 500] : [0, 250, 250, 250],
            enableVibrate: level !== "discreet",
            lightColor: level === "alarm" ? "#FFB4AB" : "#8B3DF0",
            showBadge: false,
            sound: `${SONS[sound].fichier}.wav`,
            ...(level === "alarm" ? { lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC, bypassDnd: false } : {}),
          });
        }
      }
      // On Android the buttons act without opening the app: expo-notifications hands the tap to the
      // background task, even when the app was closed. Elsewhere they open the app, which acts.
      // Called again on a language change, the category is replaced with the new button texts.
      // No buttons on web, where notifications are not shown by the app
      if (Platform.OS !== "web") {
        const opensApp = Platform.OS !== "android";
        await Notifications.setNotificationCategoryAsync(ID_CATEGORIE_RAPPEL, [
          {
            identifier: ACTION_RAPPEL_FAIT,
            buttonTitle: t('notifAction.complete'),
            options: { opensAppToForeground: opensApp },
          },
          {
            identifier: ACTION_RAPPEL_REPORT,
            buttonTitle: t('notifAction.snooze'),
            options: { opensAppToForeground: opensApp },
          },
        ]);
        // A step of a moment that rings (sheet 069): "Fait" ticks it
        await Notifications.setNotificationCategoryAsync(ID_CATEGORIE_ETAPE, [
          {
            identifier: ACTION_ETAPE_FAITE,
            buttonTitle: t('notifAction.habitDone'),
            options: { opensAppToForeground: opensApp },
          },
          {
            identifier: ACTION_ETAPE_PLUS_TARD,
            buttonTitle: t('notifAction.snooze'),
            options: { opensAppToForeground: opensApp },
          },
        ]);
        // A habit that rings (sheet 019): one button, "Fait", which ticks the habit of the day
        await Notifications.setNotificationCategoryAsync(ID_CATEGORIE_HABITUDE, [
          {
            identifier: ACTION_HABITUDE_FAITE,
            buttonTitle: t('notifAction.habitDone'),
            options: { opensAppToForeground: opensApp },
          },
        ]);
      }
      if (Platform.OS === "android") {
        await Notifications.registerTaskAsync(TACHE_ACTIONS_RAPPEL).catch(() =>
          journal.avertir("[NotificationService] Tâche des boutons non enregistrée"),
        );
      }
    } catch {
      journal.erreur(
        "[NotificationService] Initialisation des notifications ignorée",
      );
    }
  },

  /**
   * Planifie une notification locale pour un rappel.
   * Retourne l'identifiant de notification, ou null si la date est passée (DEF-09) ou si la
   * planification a échoué : un échec ne doit jamais passer pour une notification programmée.
   */
  async scheduleReminder(params: ScheduleReminderParams): Promise<string | null> {
    if (!Notifications) {
      return `mock-notif-${params.id}-${Date.now()}`;
    }

    try {
      const triggerDate = params.scheduledAt;
      const now = new Date();
      if (triggerDate <= now) {
        journal.avertir(
          `[NotificationService] triggerDate (${triggerDate.toISOString()}) <= now (${now.toISOString()}) — notification ignorée (DEF-09)`
        );
        return null;
      }

      return await Notifications.scheduleNotificationAsync({
        identifier: params.identifier ?? `reminder-${params.id}`,
        content: {
          ...themeAccent(params.color),
          title: params.title,
          body: params.body ?? t('reminderNotif.default'),
          data: {
            reminderId: params.id,
            type: "REMINDER",
            level: params.level ?? "normal",
            ...(params.sound ? { sound: params.sound } : {}),
            ...(params.insists ? { insists: true } : {}),
            ...phoneData(params.phone),
            ...params.data,
          },
          // iOS uses the filename; Android uses the channel's configured sound.
          sound: params.sound
            ? soundFileOf(params.sound)
            : params.silent || params.level === "discreet" ? false : NOTIFICATION_SOUND_WAV_FILENAME,
          categoryIdentifier: ID_CATEGORIE_RAPPEL,
          priority: Notifications.AndroidNotificationPriority.HIGH,
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: triggerDate,
          channelId:
            Platform.OS === "android"
              ? params.phone
                ? params.phone.channel
                : params.sound
                ? idCanalSon(params.level ?? "normal", params.sound, params.insists)
                : channelIdFor(params.level ?? "normal", !params.silent)
              : undefined,
        } as import("expo-notifications").DateTriggerInput,
      });
    } catch {
      journal.erreur("[NotificationService] Erreur lors de scheduleReminder");
      return null;
    }
  },

  /**
   * Plans the notification of a task or a moment (sheet 011), on the channel of its level.
   * Returns its identifier, or null when its time is past or planning failed.
   */
  async scheduleItem(params: ScheduleItemParams): Promise<string | null> {
    if (!Notifications || params.scheduledAt <= new Date()) return null;
    const priorities = {
      discreet: Notifications.AndroidNotificationPriority.LOW,
      normal: Notifications.AndroidNotificationPriority.HIGH,
      alarm: Notifications.AndroidNotificationPriority.MAX,
    };
    try {
      return await Notifications.scheduleNotificationAsync({
        identifier: params.identifier,
        content: {
          ...themeAccent(params.color),
          title: params.title,
          body: params.body,
          data: {
            type: params.itemType,
            // Not "reminderId": that key means the reminder itself is ringing
            [params.itemType === "TASK" ? "taskId" : params.itemType === "EVENT" ? "eventId" : "stepReminderId"]: params.itemId,
            level: params.level,
            ...(params.stepId ? { stepId: params.stepId } : {}),
            ...(params.sound ? { sound: params.sound } : {}),
            ...(params.insists ? { insists: true } : {}),
            ...phoneData(params.phone),
          },
          ...(params.stepId ? { categoryIdentifier: ID_CATEGORIE_ETAPE } : {}),
          sound: params.sound
            ? soundFileOf(params.sound)
            : params.soundOn && params.level !== "discreet" ? NOTIFICATION_SOUND_WAV_FILENAME : false,
          priority: priorities[params.level],
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: params.scheduledAt,
          channelId: Platform.OS === "android" ? itemChannelOf(params) : undefined,
        } as import("expo-notifications").DateTriggerInput,
      });
    } catch {
      journal.erreur("[NotificationService] Erreur lors de scheduleItem");
      return null;
    }
  },

  /**
   * Plans the notification of a habit that rings (sheet 019), with its "Fait" button, on the
   * channel of its level. Returns its identifier, or null when its time is past or planning failed.
   */
  async scheduleHabit(params: ScheduleHabitParams): Promise<string | null> {
    if (!Notifications || params.scheduledAt <= new Date()) return null;
    try {
      return await Notifications.scheduleNotificationAsync({
        identifier: params.identifier,
        content: {
          ...themeAccent(),
          title: params.title,
          body: params.body,
          data: { type: "HABIT", habitId: params.habitId, level: params.level, ...(params.sound ? { sound: params.sound } : {}), ...phoneData(params.phone) },
          sound: params.sound
            ? soundFileOf(params.sound)
            : params.soundOn && params.level !== "discreet" ? NOTIFICATION_SOUND_WAV_FILENAME : false,
          categoryIdentifier: ID_CATEGORIE_HABITUDE,
          priority:
            params.level === "discreet"
              ? Notifications.AndroidNotificationPriority.LOW
              : Notifications.AndroidNotificationPriority.HIGH,
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: params.scheduledAt,
          channelId: Platform.OS === "android" ? itemChannelOf(params) : undefined,
        } as import("expo-notifications").DateTriggerInput,
      });
    } catch {
      journal.erreur("[NotificationService] Erreur lors de scheduleHabit");
      return null;
    }
  },

  /**
   * Planifie la fin d'une session de focus : elle sonne même si l'application est en arrière-plan.
   */
  async scheduleFocusEnd(endsAt: Date, body: string): Promise<void> {
    if (!Notifications) return;
    try {
      if (!(await this.requestPermissions())) return;
      await Notifications.scheduleNotificationAsync({
        identifier: FOCUS_END_IDENTIFIER,
        content: {
          ...themeAccent(),
          title: t('notifFocus.title'),
          body,
          data: { type: "FOCUS_END" },
          sound: NOTIFICATION_SOUND_WAV_FILENAME,
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: endsAt,
          channelId: Platform.OS === "android" ? NOTIFICATION_CHANNEL_ID : undefined,
        } as import("expo-notifications").DateTriggerInput,
      });
    } catch {
      journal.erreur("[NotificationService] Erreur lors de scheduleFocusEnd");
    }
  },

  /**
   * Annule la fin de session de focus planifiée.
   */
  async cancelFocusEnd(): Promise<void> {
    if (!Notifications) return;
    try {
      await Notifications.cancelScheduledNotificationAsync(FOCUS_END_IDENTIFIER);
    } catch {
      journal.erreur("[NotificationService] Erreur cancelFocusEnd");
    }
  },

  /**
   * État des alarmes exactes : sur Android 14 et plus, elles sont refusées par défaut.
   * `canAsk` est faux si l'application installée ne déclare pas encore la permission.
   */
  async getExactAlarmStatus(): Promise<{ granted: boolean; canAsk: boolean }> {
    if (!Notifications || Platform.OS !== "android") return { granted: true, canAsk: false };
    try {
      const { granted, canAskAgain } = await Notifications.getExactAlarmPermissionsAsync();
      return { granted, canAsk: canAskAgain };
    } catch {
      return { granted: false, canAsk: false };
    }
  },

  /**
   * Ouvre l'écran système des alarmes exactes et indique si elles sont autorisées au retour.
   */
  async requestExactAlarms(): Promise<boolean> {
    if (!Notifications || Platform.OS !== "android") return true;
    try {
      // The system settings open, then the app comes back: not a reason to lock it
      expectAppLockReturn();
      const { granted } = await Notifications.requestExactAlarmPermissionsAsync();
      return granted;
    } catch {
      return false;
    }
  },

  /**
   * Notification qui a ouvert l'application alors qu'elle était fermée, une seule fois.
   */
  consumeLastResponse(): import("expo-notifications").NotificationResponse | null {
    if (!Notifications) return null;
    try {
      const response = Notifications.getLastNotificationResponse();
      if (response) Notifications.clearLastNotificationResponse();
      return response;
    } catch {
      return null;
    }
  },

  /**
   * Planifie un récap quotidien, répété chaque jour à l'heure choisie.
   */
  async scheduleDailyRecap(recap: NotificationBilan): Promise<void> {
    if (!Notifications) return;
    try {
      await Notifications.scheduleNotificationAsync({
        identifier: dailyRecapIdentifier(recap.sorte),
        content: {
          ...themeAccent(),
          title: recap.title,
          body: recap.corps,
          data: { type: "DAILY_RECAP", kind: recap.sorte },
          sound: true,
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
          hour: recap.heure,
          minute: 0,
          channelId: Platform.OS === "android" ? DAILY_RECAP_CHANNEL_ID : undefined,
        } as import("expo-notifications").DailyTriggerInput,
      });
    } catch {
      journal.erreur("[NotificationService] Erreur lors de scheduleDailyRecap");
    }
  },

  /**
   * Montre tout de suite une notification d'information de l'application, sans bouton :
   * par exemple l'échec d'une sauvegarde automatique faite en arrière-plan.
   */
  async notifyNow(params: { identifier: string; title: string; body: string; data: Record<string, unknown> }): Promise<void> {
    if (!Notifications) return;
    try {
      await Notifications.scheduleNotificationAsync({
        identifier: params.identifier,
        content: { ...themeAccent(), title: params.title, body: params.body, data: params.data, sound: true },
        trigger: Platform.OS === "android" ? { channelId: DAILY_RECAP_CHANNEL_ID } : null,
      });
    } catch {
      journal.erreur("[NotificationService] Erreur lors de notifyNow");
    }
  },

  /**
   * Annule les récaps quotidiens planifiés.
   */
  async cancelDailyRecaps(): Promise<void> {
    if (!Notifications) return;
    for (const kind of DAILY_RECAP_KINDS) {
      try {
        await Notifications.cancelScheduledNotificationAsync(dailyRecapIdentifier(kind));
      } catch {
        journal.erreur("[NotificationService] Erreur cancelDailyRecaps");
      }
    }
  },

  /**
   * Déclenche une notification locale de test (immédiate ou dans quelques secondes).
   */
  async sendTestNotification(options?: {
    title?: string;
    body?: string;
    delaySeconds?: number;
  }): Promise<{ success: boolean; id?: string; message?: string }> {
    if (!Notifications) {
      return {
        success: false,
        message: t('notifTest.unavailable'),
      };
    }

    try {
      const hasPermission = await this.requestPermissions();
      if (!hasPermission) {
        return {
          success: false,
          message: t('notifTest.denied'),
        };
      }

      const delaySeconds = options?.delaySeconds ?? 2;
      const effectiveDate = new Date(Date.now() + Math.max(1, delaySeconds) * 1000);
      const title = options?.title ?? t('notifTest.title');
      const body =
        options?.body ??
        t('notifTest.body');

      const id = await Notifications.scheduleNotificationAsync({
        identifier: `test-${Date.now()}`,
        content: {
          ...themeAccent(),
          title,
          body,
          sound: NOTIFICATION_SOUND_WAV_FILENAME,
          data: {
            type: "TEST_NOTIFICATION",
            sentAt: new Date().toISOString(),
          },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: effectiveDate,
          channelId: Platform.OS === "android" ? NOTIFICATION_CHANNEL_ID : undefined,
        } as import("expo-notifications").DateTriggerInput,
      });

      return {
        success: true,
        id,
        message: t('notifTest.scheduled', { seconds: delaySeconds }),
      };
    } catch (err) {
      journal.erreur("[NotificationService] Erreur lors de sendTestNotification", err);
      return {
        success: false,
        message: err instanceof Error ? err.message : t('notifTest.unknown'),
      };
    }
  },

  /**
   * Annule une notification planifiée.
   */
  async cancelReminder(notificationId: string): Promise<void> {
    if (
      !Notifications ||
      notificationId.startsWith("mock-") ||
      notificationId.startsWith("fallback-")
    )
      return;
    try {
      await Notifications.cancelScheduledNotificationAsync(notificationId);
    } catch {
      journal.erreur("[NotificationService] Erreur cancelReminder");
    }
  },

  /**
   * Annule toutes les notifications planifiées.
   */
  async cancelAll(): Promise<void> {
    if (!Notifications) return;
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
    } catch {
      journal.erreur("[NotificationService] Erreur cancelAll");
    }
  },

  /**
   * Retourne toutes les notifications planifiées.
   */
  /**
   * Retire une notification affichée, une fois son action traitée.
   */
  async dismiss(identifier: string): Promise<void> {
    if (!Notifications) return;
    try {
      await Notifications.dismissNotificationAsync(identifier);
    } catch {
      journal.avertir("[NotificationService] Notification non retirée");
    }
  },

  /**
   * Retire du volet toutes les notifications affichées d'un rappel : l'original et ses relances,
   * une fois le rappel terminé ou reporté.
   */
  async dismissForReminder(reminderId: string): Promise<void> {
    if (!Notifications) return;
    try {
      const shown = await Notifications.getPresentedNotificationsAsync();
      for (const notification of shown) {
        if (notification.request.content.data?.reminderId === reminderId) {
          await Notifications.dismissNotificationAsync(notification.request.identifier);
        }
      }
    } catch {
      journal.avertir("[NotificationService] Notifications du rappel non retirées");
    }
  },

  async getAllScheduled(): Promise<
    import("expo-notifications").NotificationRequest[]
  > {
    if (!Notifications) return [];
    try {
      return await Notifications.getAllScheduledNotificationsAsync();
    } catch {
      return [];
    }
  },

  /**
   * Vérifie l'état des permissions.
   */
  async checkPermissions(): Promise<boolean> {
    if (!Notifications) return true;
    try {
      const { status } = await Notifications.getPermissionsAsync();
      return status === "granted";
    } catch {
      return true;
    }
  },

  /**
   * Demande les permissions utilisateur.
   */
  async requestPermissions(): Promise<boolean> {
    if (!Notifications) return true;
    try {
      const { status } = await Notifications.requestPermissionsAsync();
      return status === "granted";
    } catch {
      return true;
    }
  },

  /**
   * Écouteur foreground.
   */
  addForegroundListener(
    handler: (notification: import("expo-notifications").Notification) => void,
  ): () => void {
    if (!Notifications) return () => {};
    try {
      const sub = Notifications.addNotificationReceivedListener(handler);
      return () => sub.remove();
    } catch {
      return () => {};
    }
  },

  /**
   * Écouteur de tap sur notification.
   */
  addResponseListener(
    handler: (
      response: import("expo-notifications").NotificationResponse,
    ) => void,
  ): () => void {
    if (!Notifications) return () => {};
    try {
      const sub =
        Notifications.addNotificationResponseReceivedListener(handler);
      return () => sub.remove();
    } catch {
      return () => {};
    }
  },
};
