/**
 * Écran Paramètres complet — Junix Pulse.
 * Permet de modifier le profil, les notifications, les heures de briefing,
 * d'accéder au planning récurrent, d'exporter/sauvegarder les données et de réinitialiser l'app.
 *
 * Entièrement thématisé : toutes les couleurs proviennent de `useTheme()`
 * et `useThemedStyles(makeSettingsStyles)`. Aucun hex en dur.
 */
import { useState, useEffect, useCallback, type ReactElement } from 'react';
import {
  View,
  Text,
  ScrollView,
  Switch,
  TouchableOpacity,
  TextInput,
  Platform,
  AppState,
} from 'react-native';
import { GlassAlert } from '@/components/feedback/GlassAlert';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { SettingsRepository } from '@/repositories/settings-repository';
import { ModeApparence, Reglages } from '@/domain/entities';
import { useEtatAppli } from '@/store/etat-appli';
import { Espacement } from '@/constants/theme';
import { Button } from '@/components/ui/Button';
import { BackupPasswordModal } from '@/components/ui/BackupPasswordModal';
import { GlowCard } from '@/components/ui/GlowCard';
import { LoadingState } from '@/components/feedback/States';
import { useTheme } from '@/hooks/use-theme';
import { useStylesDuTheme } from '@/hooks/use-styles-du-theme';
import { getDatabase } from '@/database/sqlite';
import { clearAllData } from '@/database/seed';
import Constants from 'expo-constants';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { createBackup, encryptBackup } from '@/services/backup-service';
import { purgeBackupExports } from '@/services/backup-export-cleanup';
import { syncDailyRecapNotifications } from '@/services/daily-recap-service';
import { syncReminderNotifications } from '@/services/reminder-notification-service';
import { NotificationService } from '@/services/notification-service';
import { MascotSettingsSection } from '@/features/mascot/MascotSettingsSection';
import { useBackupRestore } from '@/features/backup/use-backup-restore';
import { playHaptic, setHapticsEnabled } from '@/services/haptic-service';
import {
  AutoBackupConfig,
  disableAutoBackup,
  getAutoBackupConfig,
  runAutoBackup,
  setAutoBackupBiometric,
} from '@/services/auto-backup-service';
import { useAutoBackupSetup } from '@/features/backup/use-auto-backup-setup';
import { AutoBackupCard } from '@/components/settings/AutoBackupCard';
import { canUseAppLock, expectAppLockReturn, setAppLockConfig } from '@/services/app-lock-service';
import { refreshTodayWidget } from '@/widget/widget-task-handler';
import { DELAIS_VERROU_MINUTES } from '@/domain/rules/regles-verrou';
import { requestDeviceCalendarAccess } from '@/services/device-calendar-service';
import { format } from 'date-fns';
import { hexVersRgba } from '@/utils/couleur';
import { emitMascotEvent } from '@/services/mascot/mascot-event-bus';
import { SanctumAuthService } from '@/services/sanctum-auth-service';
import { useDateLocale, useT, type MessageKey } from '@/i18n';
import { LanguagePicker } from '@/components/settings/LanguagePicker';
import { ColorThemePicker } from '@/components/settings/ColorThemePicker';
import { BIBLIOTHEQUE_VIDE, type ChoixCouleurs, type BibliothequeCouleurs } from '@/constants/themes-couleurs';
import { AlertDefaultsSetting } from '@/components/settings/AlertDefaultsSetting';
import { SoundSetting } from '@/components/settings/SoundSetting';
import {
  closedAppAllowed,
  fullScreenAlarmsAllowed,
  openClosedAppSettings,
  openFullScreenAlarmSettings,
  pickPhoneSound,
  previewPhoneSound,
} from '@/services/alarm-bridge';
import { offerExactAlarmsForAlarmLevel } from '@/features/reminders/offer-exact-alarms';
import { PREFS_SONS_DEFAUT, type ChoixSon, type PrefsSons } from '@/domain/rules/regles-sons';
import { NotificationSoundService } from '@/services/sound/NotificationSoundService';
import { PlanningSetting } from '@/components/settings/PlanningSetting';
import { GlassDialog } from '@/components/feedback/GlassDialog';
import { NIVEAUX_PAR_DEFAUT_DE_BASE, type FamilleAlerte } from '@/domain/rules/regles-niveau-notif';
import { PREFS_PLANNING_DEFAUT, type PrefsPlanning } from '@/domain/rules/regles-reglages-planning';
import type { NiveauAlerte } from '@/domain/entities';
import { makeSettingsStyles } from '@/styles/settings/settings-styles';

const APPEARANCE_OPTIONS: {
  value: ModeApparence;
  labelKey: MessageKey;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  { value: 'light', labelKey: 'settingsScreen.light', icon: 'sunny-outline' },
  { value: 'dark', labelKey: 'settingsScreen.dark', icon: 'moon-outline' },
  { value: 'system', labelKey: 'settingsScreen.auto', icon: 'phone-portrait-outline' },
  // Plain, without glow nor glass (sheet 041)
  { value: 'neutral', labelKey: 'settingsScreen.neutral', icon: 'square-outline' },
];

/** The pages of the settings: the summary lists them, each opens on its own. */
type SettingsSection = 'notifications' | 'mascot' | 'security' | 'data';
type SettingsPage = SettingsSection;

const HUB_SECTIONS: readonly {
  id: SettingsSection;
  titleKey: MessageKey;
  icon: keyof typeof Ionicons.glyphMap;
  color: 'principal' | 'tertiaire' | 'succes' | 'erreur';
}[] = [
  { id: 'notifications', titleKey: 'settingsHub.notifications', icon: 'notifications-outline', color: 'tertiaire' },
  { id: 'mascot', titleKey: 'mascotSettings.title', icon: 'happy-outline', color: 'principal' },
  { id: 'security', titleKey: 'settingsHub.security', icon: 'shield-checkmark-outline', color: 'succes' },
  { id: 'data', titleKey: 'settingsHub.data', icon: 'cloud-outline', color: 'tertiaire' },
];

const PAGE_IDS: readonly string[] = HUB_SECTIONS.map(item => item.id);

function pageOf(value: unknown): SettingsPage | null {
  return typeof value === 'string' && PAGE_IDS.includes(value) ? (value as SettingsPage) : null;
}

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const { changerAccueilTermine, afficherBandeau, modeTheme, changerModeTheme, changerTransparenceReduite, changerFondAmbiance, changerChoixCouleurs, choixCouleurs, bibliothequeCouleurs, changerBibliothequeCouleurs } = useEtatAppli();
  const { palette } = useTheme();
  const t = useT();
  const styles = useStylesDuTheme(makeSettingsStyles);
  // The summary, or one of its pages: each page is the same screen opened with its name
  const section = pageOf(useLocalSearchParams<{ section?: string }>().section);
  const openSection = (page: SettingsPage) => router.push({ pathname: '/settings', params: { section: page } });
  // A page opened directly (a notification at launch) has nothing behind it: the summary, or home
  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace(section ? '/settings' : '/(tabs)');
  };
  const hubTint = (color: 'principal' | 'tertiaire' | 'succes' | 'erreur') =>
    hexVersRgba(palette[color].defaut, palette.mode === 'light' ? 0.14 : 0.18);


  const [settings, setSettings] = useState<Reglages | null>(null);
  const [autoBackup, setAutoBackup] = useState<AutoBackupConfig | null>(null);
  // A backup made from the card: its button turns while it runs
  const [backupRunning, setBackupRunning] = useState(false);
  const dateLocale = useDateLocale();
  const { startRestore, restoreModal } = useBackupRestore(async () => {
    await syncReminderNotifications();
    await syncDailyRecapNotifications();
    await loadSettings();
    afficherBandeau(t('settingsScreen.restoreDone'));
  });
  const [editingName, setEditingName] = useState(false);
  const [displayNameInput, setDisplayNameInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [backupPasswordVisible, setBackupPasswordVisible] = useState(false);
  const [isSanctumPinConfigured, setIsSanctumPinConfigured] = useState(false);
  const [canEnableExactAlarms, setCanEnableExactAlarms] = useState(false);
  // Whether the page of the alarm may light the locked screen (sheet 035); null: no alarm of Junix here
  const [fullScreenAlarms, setFullScreenAlarms] = useState<boolean | null>(null);
  // Whether Junix rings with the app closed: out of the battery saver (sheet 040); null on the web
  const [closedApp, setClosedApp] = useState<boolean | null>(null);

  const loadSettings = useCallback(async () => {
    setAutoBackup(await getAutoBackupConfig());
    purgeBackupExports();
    const s = await SettingsRepository.get();
    setSettings(s);
    setDisplayNameInput(s.displayName ?? '');
    const exactAlarms = await NotificationService.getExactAlarmStatus();
    setCanEnableExactAlarms(!exactAlarms.granted && exactAlarms.canAsk);
    setFullScreenAlarms(fullScreenAlarmsAllowed());
    setClosedApp(closedAppAllowed());
    try {
      const pinConfigured = await SanctumAuthService.isPinConfigured();
      setIsSanctumPinConfigured(pinConfigured);
    } catch {
      // Ignoré si indisponible
    }
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  // Back from the settings of Android: the row says at once whether it is allowed now (sheet 035)
  useEffect(() => {
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') {
        setFullScreenAlarms(fullScreenAlarmsAllowed());
        setClosedApp(closedAppAllowed());
      }
    });
    return () => subscription.remove();
  }, []);

  const refreshAutoBackup = async () => setAutoBackup(await getAutoBackupConfig());

  const runAutoBackupNow = async () => {
    setBackupRunning(true);
    try {
      const result = await runAutoBackup({ force: true });
      await refreshAutoBackup();
      afficherBandeau(result === 'done' ? t('autoBackup.done') : t('autoBackup.failed'));
    } finally {
      setBackupRunning(false);
    }
  };

  // Before the early return below: a hook must run on every render
  const { pickFolder: pickAutoBackupFolder, setupModal: autoBackupSetupModal } = useAutoBackupSetup(runAutoBackupNow);

  if (!settings) return <LoadingState message={t('settingsScreen.loading')} />;

  const handleSaveName = async () => {
    try {
      setSaving(true);
      await SettingsRepository.update({
        displayName: displayNameInput.trim() || undefined,
        updatedAt: new Date().toISOString(),
      });
      afficherBandeau(t('settingsScreen.nameUpdated'));
      setEditingName(false);
      loadSettings();
    } catch (e) {
      GlassAlert.alert(t('common.error'), e instanceof Error ? e.message : t('common.genericError'));
    } finally {
      setSaving(false);
    }
  };

  const handleToggleNotifications = async (val: boolean) => {
    try {
      await SettingsRepository.update({
        notificationsEnabled: val,
        updatedAt: new Date().toISOString(),
      });
      setSettings(s => s ? { ...s, notificationsEnabled: val } : s);
      if (val) await NotificationService.requestPermissions();
      await syncDailyRecapNotifications();
      await syncReminderNotifications();
      afficherBandeau(val ? t('settingsScreen.notifOn') : t('settingsScreen.notifOff'));
    } catch (e) {
      GlassAlert.alert(t('common.error'), e instanceof Error ? e.message : t('common.genericError'));
    }
  };

  const handleEnableExactAlarms = async () => {
    const granted = await NotificationService.requestExactAlarms();
    setCanEnableExactAlarms(!granted);
    if (!granted) return;
    // Les notifications déjà programmées doivent l'être à nouveau pour en profiter
    await syncReminderNotifications({ force: true });
    afficherBandeau(t('settingsScreen.exactDone'));
  };

  const handleToggleNotificationSound = async (val: boolean) => {
    try {
      await SettingsRepository.update({
        notificationSoundEnabled: val,
        updatedAt: new Date().toISOString(),
      });
      setSettings(s => s ? { ...s, notificationSoundEnabled: val } : s);
      // Already scheduled reminders move to the channel with or without sound
      await syncReminderNotifications({ force: true });
      afficherBandeau(val ? t('settingsScreen.soundOn') : t('settingsScreen.soundOff'));
    } catch (e) {
      GlassAlert.alert(t('common.error'), e instanceof Error ? e.message : t('common.genericError'));
    }
  };

  const autoBackupStatus = !autoBackup
    ? t('autoBackup.statusOff')
    : (autoBackup.lastSuccessAt
        ? t('autoBackup.statusOn', { date: format(new Date(autoBackup.lastSuccessAt), 'PPp', { locale: dateLocale }) })
        : t('autoBackup.statusPending')) +
      (autoBackup.lastFailedAt && (autoBackup.lastSuccessAt ?? 0) < autoBackup.lastFailedAt
        ? ` · ${t('autoBackup.statusFailed')}`
        : '');

  const saveAppLock = async (enabled: boolean, delayMinutes: number) => {
    await SettingsRepository.update({
      appLockEnabled: enabled,
      appLockDelayMinutes: delayMinutes,
      updatedAt: new Date().toISOString(),
    });
    setAppLockConfig({ enabled, delayMinutes });
    setSettings(s => (s ? { ...s, appLockEnabled: enabled, appLockDelayMinutes: delayMinutes } : s));
    // The widget hides or shows the reminder titles at once
    void refreshTodayWidget();
  };

  const handleToggleAppLock = async (val: boolean) => {
    try {
      // A phone without fingerprint nor code could never be unlocked: refused rather than a dead end
      if (val && !(await canUseAppLock())) {
        GlassAlert.alert(t('appLock.unavailableTitle'), t('appLock.unavailableBody'));
        return;
      }
      await saveAppLock(val, settings.appLockDelayMinutes);
      afficherBandeau(t(val ? 'appLock.on' : 'appLock.off'));
    } catch (e) {
      GlassAlert.alert(t('common.error'), e instanceof Error ? e.message : t('common.genericError'));
    }
  };

  const handleToggleDeviceCalendar = async (val: boolean) => {
    try {
      if (val && !(await requestDeviceCalendarAccess())) {
        GlassAlert.alert(t('deviceCalendar.deniedTitle'), t('deviceCalendar.deniedBody'));
        return;
      }
      await SettingsRepository.update({ deviceCalendarEnabled: val, updatedAt: new Date().toISOString() });
      setSettings(s => (s ? { ...s, deviceCalendarEnabled: val } : s));
    } catch (e) {
      GlassAlert.alert(t('common.error'), e instanceof Error ? e.message : t('common.genericError'));
    }
  };

  const handleToggleHaptics = async (val: boolean) => {
    try {
      await SettingsRepository.update({ hapticsEnabled: val, updatedAt: new Date().toISOString() });
      setHapticsEnabled(val);
      setSettings(s => (s ? { ...s, hapticsEnabled: val } : s));
    } catch (e) {
      GlassAlert.alert(t('common.error'), e instanceof Error ? e.message : t('common.genericError'));
    }
  };

  const handleToggleAutoBackupBiometric = async (val: boolean) => {
    await setAutoBackupBiometric(val);
    await refreshAutoBackup();
  };

  // Turning off asks first; the backups already made stay in their folder
  const handleDisableAutoBackup = () => {
    GlassAlert.alert(t('autoBackup.disableTitle'), t('autoBackup.disableBody'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('autoBackup.disable'),
        style: 'destructive',
        onPress: async () => {
          await disableAutoBackup();
          await refreshAutoBackup();
        },
      },
    ]);
  };


  const handleSelectAppearance = async (newMode: ModeApparence) => {
    const previousMode = modeTheme;
    changerModeTheme(newMode);
    setSettings(s => s ? { ...s, appearanceMode: newMode } : s);

    try {
      await SettingsRepository.update({
        appearanceMode: newMode,
        updatedAt: new Date().toISOString(),
      });
    } catch {
      changerModeTheme(previousMode);
      setSettings(s => s ? { ...s, appearanceMode: previousMode } : s);
      afficherBandeau(t('settingsScreen.appearanceFailed'));
    }
  };


  // The glass effect: on by default, off puts cards and bars on a plain background
  // The halos behind the pages (sheet 041)
  // The colour theme (sheet 042): the whole app changes at once, saved after
  const handleColorChoice = async (choice: ChoixCouleurs) => {
    const before = useEtatAppli.getState().choixCouleurs;
    changerChoixCouleurs(choice);
    setSettings(s => (s ? { ...s, colorChoice: choice } : s));
    try {
      await SettingsRepository.update({ colorChoice: choice, updatedAt: new Date().toISOString() });
    } catch {
      changerChoixCouleurs(before);
      setSettings(s => (s ? { ...s, colorChoice: before } : s));
      afficherBandeau(t('settingsScreen.appearanceFailed'));
    }
  };

  // The user's own colours and themes (sheets 051 and 052), and the choice that goes with them
  const handleColorLibrary = async (library: BibliothequeCouleurs, choice?: ChoixCouleurs) => {
    const before = { library: useEtatAppli.getState().bibliothequeCouleurs, choice: useEtatAppli.getState().choixCouleurs };
    changerBibliothequeCouleurs(library);
    if (choice) changerChoixCouleurs(choice);
    setSettings(s => (s ? { ...s, colorLibrary: library, ...(choice ? { colorChoice: choice } : {}) } : s));
    try {
      await SettingsRepository.update({ colorLibrary: library, ...(choice ? { colorChoice: choice } : {}), updatedAt: new Date().toISOString() });
    } catch {
      changerBibliothequeCouleurs(before.library);
      changerChoixCouleurs(before.choice);
      setSettings(s => (s ? { ...s, colorLibrary: before.library, colorChoice: before.choice } : s));
      afficherBandeau(t('settingsScreen.colorsFailed'));
    }
  };

  const handleToggleAmbient = async (on: boolean) => {
    changerFondAmbiance(on);
    setSettings(s => (s ? { ...s, ambientBackground: on } : s));
    try {
      await SettingsRepository.update({ ambientBackground: on, updatedAt: new Date().toISOString() });
    } catch {
      changerFondAmbiance(!on);
      setSettings(s => (s ? { ...s, ambientBackground: !on } : s));
      afficherBandeau(t('settingsScreen.appearanceFailed'));
    }
  };

  const handleToggleGlass = async (glass: boolean) => {
    changerTransparenceReduite(!glass);
    setSettings(s => (s ? { ...s, reduceTransparency: !glass } : s));
    try {
      await SettingsRepository.update({ reduceTransparency: !glass, updatedAt: new Date().toISOString() });
    } catch {
      changerTransparenceReduite(glass);
      setSettings(s => (s ? { ...s, reduceTransparency: glass } : s));
      afficherBandeau(t('settingsScreen.appearanceFailed'));
    }
  };

  const handleUpdateBriefingHour = async (hour: number) => {
    try {
      await SettingsRepository.update({
        morningBriefingHour: hour,
        updatedAt: new Date().toISOString(),
      });
      setSettings(s => s ? { ...s, morningBriefingHour: hour } : s);
      await syncDailyRecapNotifications();
      afficherBandeau(t('settingsScreen.morningSet', { hour }));
    } catch (e) {
      GlassAlert.alert(t('common.error'), e instanceof Error ? e.message : t('common.genericError'));
    }
  };

  const handleUpdateEndOfDayHour = async (hour: number) => {
    try {
      await SettingsRepository.update({
        endOfDayHour: hour,
        updatedAt: new Date().toISOString(),
      });
      setSettings(s => s ? { ...s, endOfDayHour: hour } : s);
      await syncDailyRecapNotifications();
      afficherBandeau(t('settingsScreen.eveningSet', { hour }));
    } catch (e) {
      GlassAlert.alert(t('common.error'), e instanceof Error ? e.message : t('common.genericError'));
    }
  };

  // The night of the notifications (sheet 011): the planned notifications follow at once
  const handleUpdateQuietHours = async (change: { quietHoursStart?: number; quietHoursEnd?: number }) => {
    try {
      await SettingsRepository.update({ ...change, updatedAt: new Date().toISOString() });
      setSettings(s => (s ? { ...s, ...change } : s));
      await syncReminderNotifications();
      afficherBandeau(t('settingsScreen.nightSaved'));
    } catch (e) {
      GlassAlert.alert(t('common.error'), e instanceof Error ? e.message : t('common.genericError'));
    }
  };

  // The Planning settings (sheet 028): saved at once, read by the Planning when it is shown again
  const handleUpdatePlanning = async (planningPrefs: PrefsPlanning) => {
    try {
      await SettingsRepository.update({ planningPrefs, updatedAt: new Date().toISOString() });
      setSettings(s => (s ? { ...s, planningPrefs } : s));
    } catch (e) {
      GlassAlert.alert(t('common.error'), e instanceof Error ? e.message : t('common.genericError'));
    }
  };

  // The sound of each level (sheet 031): the planned notifications move to the channels of their new sound
  const handleUpdateSounds = async (soundPrefs: PrefsSons) => {
    try {
      await SettingsRepository.update({ soundPrefs, updatedAt: new Date().toISOString() });
      setSettings(s => (s ? { ...s, soundPrefs } : s));
      await syncReminderNotifications({ force: true });
      afficherBandeau(t('soundSettings.saved'));
    } catch (e) {
      GlassAlert.alert(t('common.error'), e instanceof Error ? e.message : t('common.genericError'));
    }
  };
  // Listening before choosing: up to six seconds, the length of a turn of the long alarms
  const handlePreviewSound = (sound: ChoixSon) => {
    void NotificationSoundService.preview(sound, 6000);
  };

  // The default level of each family (sheet 023): the planned notifications follow at once
  const handleUpdateAlertDefault = async (family: FamilleAlerte, level: NiveauAlerte) => {
    if (!settings) return;
    const alertLevels = { ...(settings.alertLevels ?? NIVEAUX_PAR_DEFAUT_DE_BASE), [family]: level };
    try {
      await SettingsRepository.update({ alertLevels, updatedAt: new Date().toISOString() });
      setSettings(s => (s ? { ...s, alertLevels } : s));
      // An Alarm by default needs exact alarms to ring at the minute (sheet 031)
      if (level === 'alarm') void offerExactAlarmsForAlarmLevel();
      await syncReminderNotifications();
      afficherBandeau(t('alertDefaults.saved'));
    } catch (e) {
      GlassAlert.alert(t('common.error'), e instanceof Error ? e.message : t('common.genericError'));
    }
  };

  const handleExportData = async () => {
    GlassAlert.alert(
      t('settingsScreen.backupTitle'),
      t('settingsScreen.backupBody'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.continue'),
          onPress: () => setBackupPasswordVisible(true),
        },
      ]
    );
  };

  const handleCreateEncryptedBackup = async (password: string) => {
    if (Platform.OS === 'web') {
      throw new Error(t('settingsScreen.backupWeb'));
    }

    const contents = await createBackup(await getDatabase());
    const encryptedContents = await encryptBackup(contents, password);
    purgeBackupExports();
    const file = new File(Paths.cache, `junix-pulse-backup-${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
    file.create({ overwrite: true });
    await file.write(encryptedContents);

    if (!(await Sharing.isAvailableAsync())) {
      throw new Error(t('settingsScreen.shareUnavailable'));
    }

    // The share sheet is a step of this flow: coming back from it does not lock the app
    expectAppLockReturn();
    await Sharing.shareAsync(file.uri, {
      mimeType: 'application/json',
      dialogTitle: t('settingsScreen.shareDialog'),
    });
    setBackupPasswordVisible(false);
    emitMascotEvent({ type: 'BACKUP_DONE' });
  };

  const handleResetApp = () => {
    GlassAlert.alert(
      t('settingsScreen.resetTitle'),
      t('settingsScreen.resetBody'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('settingsScreen.restart'),
          onPress: async () => {
            await SettingsRepository.resetOnboarding(new Date().toISOString());
            changerAccueilTermine(false);
            afficherBandeau(t('settingsScreen.resetDone'));
            router.replace('/(onboarding)');
          },
        },
      ]
    );
  };

  const handleClearAllData = () => {
    GlassAlert.alert(
      t('settingsScreen.clearTitle'),
      t('settingsScreen.clearBody'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('settingsScreen.erase'),
          style: 'destructive',
          onPress: async () => {
            try {
              await clearAllData();
              afficherBandeau(t('settingsScreen.cleared'));
            } catch (e) {
              GlassAlert.alert(t('common.error'), e instanceof Error ? e.message : t('common.genericError'));
            }
          },
        },
      ]
    );
  };

  // ─── Pages ──────────────────────────────────────────────────────────────

  const switchColors = (value: boolean) => ({
    trackColor: { false: palette.contour.variante, true: palette.principal.conteneur },
    thumbColor: value ? palette.principal.defaut : palette.texte.desactive,
  });


  // The Planning settings: only the step of a move is chosen here (sheet 029)
  const planningPrefs = settings.planningPrefs ?? PREFS_PLANNING_DEFAUT;

  const summaries: Record<SettingsSection, string> = {
    notifications: settings.notificationsEnabled
      ? [
          t('settingsHub.notifOn'),
          settings.notificationSoundEnabled ? t('settingsHub.sound') : t('settingsHub.silent'),
          settings.hapticsEnabled ? t('settingsHub.vibrations') : t('settingsHub.noVibrations'),
        ].join(' · ')
      : t('settingsHub.notifOff'),
    mascot:
      settings.mascotPresence === 'off'
        ? t('mascotSettings.hidden')
        : t('settingsHub.mascotSummary', { morning: settings.morningBriefingHour, evening: settings.endOfDayHour }),
    security: [
      settings.appLockEnabled ? t('settingsHub.lockOn') : t('settingsHub.lockOff'),
      isSanctumPinConfigured ? t('settingsHub.sanctumOn') : t('settingsHub.sanctumOff'),
    ].join(' · '),
    data: autoBackup ? autoBackupStatus : t('settingsHub.backupOff'),
  };

  const renderHub = () => (
    <>
      {/* Profil : le prénom et la langue, réglés ici même */}
      <GlowCard tone="primary" intensity="soft" size="list">
        <TouchableOpacity
          style={styles.profileCard}
          onPress={() => setEditingName(true)}
          activeOpacity={0.85}
          accessibilityRole="button"
          accessibilityLabel={`${t('settingsScreen.firstName')}, ${settings.displayName?.trim() || t('settingsScreen.notDefined')}`}
          accessibilityHint={t('settingsScreen.editName')}
          testID="settings-edit-name"
        >
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{(settings.displayName?.trim()[0] ?? 'J').toUpperCase()}</Text>
          </View>
          <View style={styles.rowTextFill}>
            <Text style={styles.profileName}>{settings.displayName?.trim() || t('settingsHub.profileEmpty')}</Text>
          </View>
          <Ionicons name="create-outline" size={18} color={palette.principal.defaut} />
        </TouchableOpacity>

        <View style={styles.profileLanguage}>
          <Text style={styles.rowLabel}>{t('language.label')}</Text>
          {/* No line under the choices: they speak for themselves (sheet 041) */}
          <LanguagePicker onError={afficherBandeau} showHint={false} />
        </View>
      </GlowCard>

      {/* Apparence : choisie ici même, sans page à ouvrir */}
      {renderAppearance()}

      {/* The Planning, on this first page (sheet 029): the step of a move and the phone's calendar */}
      {renderPlanning()}

      <View style={styles.hubGroup}>
        {HUB_SECTIONS.map((section, index) => (
          <TouchableOpacity
            key={section.id}
            style={[styles.hubRow, index > 0 && styles.hubRowDivider]}
            onPress={() => openSection(section.id)}
            accessibilityRole="button"
            accessibilityLabel={`${t(section.titleKey)}, ${summaries[section.id]}`}
            testID={`settings-open-${section.id}`}
          >
            <View style={[styles.hubIcon, { backgroundColor: hubTint(section.color) }]}>
              <Ionicons name={section.icon} size={20} color={palette[section.color].defaut} />
            </View>
            <View style={styles.rowTextFill}>
              <Text style={styles.rowLabel}>{t(section.titleKey)}</Text>
              <Text style={styles.rowSub} numberOfLines={1}>
                {summaries[section.id]}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={palette.texte.variante} />
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.infoBox}>
        <Ionicons name="shield-checkmark-outline" size={18} color={palette.principal.defaut} />
        <Text style={styles.infoText}>{t('settingsScreen.localFirst')}</Text>
      </View>
    </>
  );

  const renderAppearance = () => (
    <View style={[styles.hubGroup, styles.appearanceGroup]}>
      <Text style={styles.sectionLabel} accessibilityRole="header">{t('settingsScreen.appearance')}</Text>
      <View
        style={styles.segmentedControl}
        accessibilityRole="radiogroup"
        accessibilityLabel={t('settingsScreen.appearanceA11y')}
      >
        {APPEARANCE_OPTIONS.map(opt => {
          const selected = (settings.appearanceMode ?? modeTheme) === opt.value;
          return (
            <TouchableOpacity
              key={opt.value}
              style={[styles.segmentBtn, selected && styles.segmentBtnActive]}
              onPress={() => handleSelectAppearance(opt.value)}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              accessibilityLabel={`${t(opt.labelKey)}${selected ? t('settingsScreen.selectedSuffix') : ''}`}
            >
              <Ionicons
                name={opt.icon}
                size={16}
                color={selected ? palette.principal.texteSur : palette.texte.variante}
                style={{ marginRight: 6 }}
              />
              <Text style={[styles.segmentText, selected && styles.segmentTextActive]}>{t(opt.labelKey)}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* The colour themes and the colours one by one (sheet 042); Neutre takes them too */}
      <ColorThemePicker
        choice={settings.colorChoice ?? choixCouleurs}
        library={settings.colorLibrary ?? bibliothequeCouleurs ?? BIBLIOTHEQUE_VIDE}
        onChange={handleColorChoice}
        onLibraryChange={handleColorLibrary}
      />

      {/* The ambient background and the glass, with the theme (sheet 041); both are off in Neutre */}
      {settings.appearanceMode !== 'neutral' ? (
        <View style={[styles.glassRow, styles.groupRowApart]}>
          <View style={styles.rowTextFill}>
            <Text style={styles.rowLabel}>{t('settingsScreen.ambient')}</Text>
            <Text style={styles.rowSub}>{t('settingsScreen.ambientHelp')}</Text>
          </View>
          <Switch
            value={settings.ambientBackground !== false}
            onValueChange={handleToggleAmbient}
            {...switchColors(settings.ambientBackground !== false)}
            accessibilityLabel={t('settingsScreen.ambient')}
            testID="settings-ambient"
          />
        </View>
      ) : null}

      {settings.appearanceMode !== 'neutral' ? (
      <View style={[styles.glassRow, styles.groupRowApart]}>
        <View style={styles.rowTextFill}>
          <Text style={styles.rowLabel}>{t('settingsScreen.glass')}</Text>
          <Text style={styles.rowSub}>{t('settingsScreen.glassHelp')}</Text>
        </View>
        <Switch
          value={!settings.reduceTransparency}
          onValueChange={handleToggleGlass}
          {...switchColors(!settings.reduceTransparency)}
          accessibilityLabel={t('settingsScreen.glass')}
          testID="settings-glass"
        />
      </View>
      ) : null}
    </View>
  );

  const renderNotifications = () => (
    <View style={styles.section}>
      <View style={styles.row}>
        <View style={styles.rowTextFill}>
          <Text style={styles.rowLabel}>{t('settingsScreen.remindersAlerts')}</Text>
        </View>
        <Switch
          value={settings.notificationsEnabled}
          onValueChange={handleToggleNotifications}
          {...switchColors(settings.notificationsEnabled)}
          accessibilityLabel={t('settingsScreen.remindersAlerts')}
        />
      </View>

      {settings.notificationsEnabled && canEnableExactAlarms && (
        <TouchableOpacity
          style={styles.row}
          onPress={handleEnableExactAlarms}
          accessibilityRole="button"
          accessibilityLabel={t('settingsScreen.exactA11y')}
        >
          <View style={styles.rowTextFill}>
            <Text style={styles.rowLabel}>{t('settingsScreen.exactLabel')}</Text>
            <Text style={styles.rowSub}>{t('settingsScreen.exactHint')}</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={palette.texte.variante} />
        </TouchableOpacity>
      )}

      {/* The page of the alarm over the locked screen (sheet 035): only where the alarm of Junix exists */}
      {settings.notificationsEnabled && fullScreenAlarms !== null && (
        <TouchableOpacity
          style={styles.row}
          onPress={() => {
            if (!openFullScreenAlarmSettings()) GlassAlert.alert(t('alarm.fullScreen'), t('alarm.fullScreenHint'));
          }}
          accessibilityRole="button"
          accessibilityLabel={`${t('alarm.fullScreen')}, ${t(fullScreenAlarms ? 'alarm.fullScreenOn' : 'alarm.fullScreenOff')}`}
          testID="settings-full-screen-alarms"
        >
          <View style={styles.rowTextFill}>
            <Text style={styles.rowLabel}>{t('alarm.fullScreen')}</Text>
            <Text style={styles.rowSub}>{t('alarm.fullScreenHint')}</Text>
          </View>
          <Text style={[styles.rowSub, { color: fullScreenAlarms ? palette.succes.defaut : palette.principal.defaut }]}>
            {t(fullScreenAlarms ? 'alarm.fullScreenOn' : 'alarm.fullScreenOff')}
          </Text>
          <Ionicons name="chevron-forward" size={18} color={palette.texte.variante} />
        </TouchableOpacity>
      )}

      {/* With the app closed (sheet 040): phones that save the battery hard may stop its reminders */}
      {settings.notificationsEnabled && closedApp !== null && (
        <TouchableOpacity
          style={styles.row}
          onPress={() => {
            if (!openClosedAppSettings()) GlassAlert.alert(t('closedApp.label'), t('closedApp.hint'));
          }}
          accessibilityRole="button"
          accessibilityLabel={`${t('closedApp.label')}, ${t(closedApp ? 'alarm.fullScreenOn' : 'alarm.fullScreenOff')}`}
          testID="settings-closed-app"
        >
          <View style={styles.rowTextFill}>
            <Text style={styles.rowLabel}>{t('closedApp.label')}</Text>
            <Text style={styles.rowSub}>{t('closedApp.hint')}</Text>
          </View>
          <Text style={[styles.rowSub, { color: closedApp ? palette.succes.defaut : palette.principal.defaut }]}>
            {t(closedApp ? 'alarm.fullScreenOn' : 'alarm.fullScreenOff')}
          </Text>
          <Ionicons name="chevron-forward" size={18} color={palette.texte.variante} />
        </TouchableOpacity>
      )}

      {settings.notificationsEnabled && (
        <View style={styles.row}>
          <View style={styles.rowTextFill}>
            <Text style={styles.rowLabel}>{t('settingsScreen.soundLabel')}</Text>
          </View>
          <Switch
            value={settings.notificationSoundEnabled}
            onValueChange={handleToggleNotificationSound}
            {...switchColors(settings.notificationSoundEnabled)}
            accessibilityLabel={t('settingsScreen.soundLabel')}
          />
        </View>
      )}

      {settings.notificationsEnabled && (
        <View style={styles.rowCol}>
          <Text style={styles.rowLabel}>{t('settingsScreen.nightLabel')}</Text>
          <Text style={styles.rowSub}>{t('settingsScreen.nightHint')}</Text>
          <Text style={styles.rowSub}>{t('settingsScreen.nightStart')}</Text>
          {renderHourPills([21, 22, 23], settings.quietHoursStart ?? 22, hour =>
            handleUpdateQuietHours({ quietHoursStart: hour })
          )}
          <Text style={styles.rowSub}>{t('settingsScreen.nightEnd')}</Text>
          {renderHourPills([6, 7, 8], settings.quietHoursEnd ?? 7, hour => handleUpdateQuietHours({ quietHoursEnd: hour }))}
        </View>
      )}

      {settings.notificationsEnabled && settings.notificationSoundEnabled && (
        <View style={styles.rowCol}>
          <Text style={styles.rowLabel}>{t('soundSettings.title')}</Text>
          <SoundSetting
            value={settings.soundPrefs ?? PREFS_SONS_DEFAUT}
            onChange={handleUpdateSounds}
            onPreview={handlePreviewSound}
            // The sounds of the phone, where the alarm of Junix exists (sheet 037)
            onPickPhone={fullScreenAlarms !== null ? pickPhoneSound : undefined}
            onPreviewPhone={fullScreenAlarms !== null ? previewPhoneSound : undefined}
          />
          {/* The sounds of the moments belong to the sounds: in the same block (sheet 039) */}
          <View style={[styles.glassRow, styles.groupRowApart]}>
            <View style={styles.rowTextFill}>
              <Text style={styles.rowLabel}>{t('soundSettings.tones')}</Text>
              <Text style={styles.rowSub}>{t('soundSettings.tonesHint')}</Text>
            </View>
            <Switch
              value={(settings.soundPrefs ?? PREFS_SONS_DEFAUT).tonsMoments}
              onValueChange={momentTones => handleUpdateSounds({ ...(settings.soundPrefs ?? PREFS_SONS_DEFAUT), tonsMoments: momentTones })}
              {...switchColors((settings.soundPrefs ?? PREFS_SONS_DEFAUT).tonsMoments)}
              accessibilityLabel={t('soundSettings.tones')}
              testID="sound-tones"
            />
          </View>
        </View>
      )}

      {settings.notificationsEnabled && (
        <View style={styles.rowCol}>
          <Text style={styles.rowLabel}>{t('alertDefaults.title')}</Text>
          <Text style={styles.rowSub}>{t('alertDefaults.hint')}</Text>
          <AlertDefaultsSetting value={settings.alertLevels ?? NIVEAUX_PAR_DEFAUT_DE_BASE} onChange={handleUpdateAlertDefault} />
        </View>
      )}

      {/* Vibrations : un interrupteur, et un seul essai plutôt que quatre boutons */}
      <View style={styles.row}>
        <View style={styles.rowTextFill}>
          <Text style={styles.rowLabel}>{t('settingsHub.vibrationsLabel')}</Text>
        </View>
        <Switch
          value={settings.hapticsEnabled}
          onValueChange={handleToggleHaptics}
          {...switchColors(settings.hapticsEnabled)}
          accessibilityLabel={t('settingsScreen.hapticsSwitch')}
        />
      </View>
      {settings.hapticsEnabled && (
        <TouchableOpacity
          style={styles.inlineAction}
          onPress={() => playHaptic('success')}
          accessibilityRole="button"
          accessibilityLabel={t('settingsHub.testVibration')}
          testID="settings-test-haptic"
        >
          <Ionicons name="pulse-outline" size={16} color={palette.principal.defaut} />
          <Text style={styles.inlineActionText}>{t('settingsHub.testVibration')}</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  const renderHourPills = (hours: readonly number[], value: number, onSelect: (hour: number) => void) => (
    <View style={styles.hoursRow} accessibilityRole="radiogroup">
      {hours.map(hour => {
        const active = value === hour;
        return (
          <TouchableOpacity
            key={hour}
            style={[styles.hourPill, active && styles.hourPillActive]}
            onPress={() => onSelect(hour)}
            accessibilityRole="radio"
            accessibilityState={{ selected: active }}
          >
            <Text style={[styles.hourPillText, active && styles.hourPillTextActive]}>
              {t('settingsScreen.hour', { hour })}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );

  const renderMascot = () => (
    <>
      <MascotSettingsSection displayName={settings.displayName} showTitle={false} />
      {/* Les heures du point du matin et du bilan du soir, que Pulse annonce */}
      <View style={styles.section}>
        <Text style={styles.sectionLabel} accessibilityRole="header">{t('settingsScreen.briefings')}</Text>
        <View style={styles.rowCol}>
          <Text style={styles.rowLabel}>{t('settingsScreen.morningHour')}</Text>
          {renderHourPills([6, 7, 8, 9], settings.morningBriefingHour, handleUpdateBriefingHour)}
        </View>
        <View style={styles.rowCol}>
          <Text style={styles.rowLabel}>{t('settingsScreen.eveningHour')}</Text>
          {renderHourPills([18, 19, 20, 21], settings.endOfDayHour, handleUpdateEndOfDayHour)}
        </View>
      </View>
    </>
  );

  const renderSecurity = () => (
    <View style={styles.section}>
      <View style={styles.rowCol}>
        <View style={styles.hapticHeader}>
          <View style={styles.rowTextFill}>
            <Text style={styles.rowLabel}>{t('appLock.label')}</Text>
            <Text style={styles.rowSub}>{t('appLock.hint')}</Text>
          </View>
          <Switch
            value={settings.appLockEnabled}
            onValueChange={handleToggleAppLock}
            {...switchColors(settings.appLockEnabled)}
            accessibilityLabel={t('appLock.label')}
            testID="settings-app-lock"
          />
        </View>
        {settings.appLockEnabled && (
          <>
            <Text style={[styles.rowSub, styles.lockDelayLabel]}>{t('appLock.delay')}</Text>
            <View style={styles.hoursRow} accessibilityRole="radiogroup">
              {DELAIS_VERROU_MINUTES.map(minutes => {
                const active = settings.appLockDelayMinutes === minutes;
                const label = minutes === 0 ? t('appLock.delayNow') : t('appLock.delayMinutes', { count: minutes });
                return (
                  <TouchableOpacity
                    key={minutes}
                    style={[styles.hourPill, active && styles.hourPillActive]}
                    onPress={() => void saveAppLock(true, minutes)}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: active }}
                    accessibilityLabel={label}
                  >
                    <Text style={[styles.hourPillText, active && styles.hourPillTextActive]}>{label}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </>
        )}
      </View>

      <Text style={styles.sectionLabel} accessibilityRole="header">{t('settingsHub.sanctumGroup')}</Text>
      <TouchableOpacity style={styles.row} onPress={() => router.push('/sanctum')} accessibilityRole="button">
        <View style={styles.rowTextFill}>
          <Text style={styles.rowLabel}>{t('settingsScreen.sanctum')}</Text>
          <Text style={styles.rowSub}>{t('settingsScreen.sanctumHint')}</Text>
        </View>
        <Ionicons name="lock-closed-outline" size={20} color={palette.principal.defaut} />
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.row}
        onPress={() =>
          isSanctumPinConfigured
            ? router.push({ pathname: '/sanctum', params: { action: 'change_pin' } })
            : router.push('/sanctum')
        }
        accessibilityRole="button"
      >
        <View style={styles.rowTextFill}>
          <Text style={styles.rowLabel}>{t('settingsScreen.pin')}</Text>
          <Text style={styles.rowSub}>{isSanctumPinConfigured ? t('settingsScreen.pinSet') : t('settingsScreen.pinUnset')}</Text>
        </View>
        <Ionicons name="key-outline" size={20} color={palette.principal.defaut} />
      </TouchableOpacity>
    </View>
  );

  // The Planning (sheets 028 and 029): the step of a move, and the phone's calendar. The first day
  // of the week follows the language, and the Planning opens on the view used last: no choice here
  const renderPlanning = () => (
    <View style={[styles.hubGroup, styles.appearanceGroup]}>
      <Text style={styles.sectionLabel} accessibilityRole="header">{t('tab.calendar')}</Text>
      <PlanningSetting value={planningPrefs} onChange={handleUpdatePlanning} />
      {/* Set apart from the chips of the step by a line, as in the Appearance group (sheet 031) */}
      {Platform.OS !== 'web' && (
        <View style={[styles.glassRow, styles.groupRowApart]}>
          <View style={styles.rowTextFill}>
            <Text style={styles.rowLabel}>{t('deviceCalendar.label')}</Text>
            <Text style={styles.rowSub}>{t('deviceCalendar.hint')}</Text>
          </View>
          <Switch
            value={settings.deviceCalendarEnabled}
            onValueChange={handleToggleDeviceCalendar}
            {...switchColors(settings.deviceCalendarEnabled)}
            accessibilityLabel={t('deviceCalendar.label')}
            testID="settings-device-calendar"
          />
        </View>
      )}
    </View>
  );

  const renderData = () => (
    <View style={styles.section}>
      {/* Sauvegarde automatique d'abord : c'est celle qui protège sans y penser */}
      <AutoBackupCard
        config={autoBackup}
        running={backupRunning}
        onEnable={() => void pickAutoBackupFolder()}
        onRunNow={() => void runAutoBackupNow()}
        onDisable={handleDisableAutoBackup}
        onToggleBiometric={value => void handleToggleAutoBackupBiometric(value)}
      />

      {/* Puis la sauvegarde à la main, quand on veut un fichier tout de suite */}
      <Text style={[styles.sectionLabel, styles.manualLabel]} accessibilityRole="header">{t('autoBackup.manualLabel')}</Text>

      <TouchableOpacity style={styles.row} onPress={handleExportData} accessibilityRole="button">
        <View style={styles.rowTextFill}>
          <Text style={styles.rowLabel}>{t('settingsScreen.backup')}</Text>
          <Text style={styles.rowSub}>{t('settingsScreen.backupHint')}</Text>
        </View>
        <Ionicons name="download-outline" size={20} color={palette.principal.defaut} />
      </TouchableOpacity>
      <TouchableOpacity style={styles.row} onPress={startRestore} accessibilityRole="button">
        <View style={styles.rowTextFill}>
          <Text style={styles.rowLabel}>{t('settingsScreen.restore')}</Text>
          <Text style={styles.rowSub}>{t('settingsScreen.restoreHint')}</Text>
        </View>
        <Ionicons name="cloud-upload-outline" size={20} color={palette.principal.defaut} />
      </TouchableOpacity>

      {/* Zone sensible : tout en bas, et en rouge pour ce qui efface */}
      <Text style={[styles.sectionLabel, styles.dangerLabel]} accessibilityRole="header">{t('settingsHub.dangerZone')}</Text>
      <TouchableOpacity style={styles.row} onPress={handleResetApp} accessibilityRole="button">
        <View style={styles.rowTextFill}>
          <Text style={styles.rowLabel}>{t('settingsScreen.restartRow')}</Text>
          <Text style={styles.rowSub}>{t('settingsScreen.restartHint')}</Text>
        </View>
        <Ionicons name="refresh-outline" size={20} color={palette.texte.variante} />
      </TouchableOpacity>
      <TouchableOpacity style={styles.row} onPress={handleClearAllData} accessibilityRole="button">
        <View style={styles.rowTextFill}>
          <Text style={[styles.rowLabel, { color: palette.erreur.defaut }]}>{t('settingsScreen.clearTitle')}</Text>
          <Text style={styles.rowSub}>{t('settingsScreen.clearHint')}</Text>
        </View>
        <Ionicons name="trash-outline" size={20} color={palette.erreur.defaut} />
      </TouchableOpacity>
    </View>
  );

  const PAGES: Record<SettingsPage, () => ReactElement> = {
    notifications: renderNotifications,
    mascot: renderMascot,
    security: renderSecurity,
    data: renderData,
  };

  const pageTitle =
    section === null ? t('common.settings') : t(HUB_SECTIONS.find(item => item.id === section)!.titleKey);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + Espacement.lg }]}
    >
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={goBack}
          accessibilityRole="button"
          accessibilityLabel={t('common.back')}
        >
          <Ionicons name="arrow-back" size={24} color={palette.texte.principal} />
        </TouchableOpacity>
        <Text style={styles.title} accessibilityRole="header">
          {pageTitle}
        </Text>
        <View style={{ width: 36 }} />
      </View>

      {section === null ? renderHub() : PAGES[section]()}

      {/* Modal d'édition du prénom */}
      {/* The window of the app (sheet 030): touching outside, or back, cancels */}
      <GlassDialog visible={editingName} onDismiss={() => setEditingName(false)} busy={saving}>
            <Text style={styles.modalTitle}>{t('settingsScreen.editName')}</Text>
            <TextInput
              style={styles.input}
              value={displayNameInput}
              onChangeText={setDisplayNameInput}
              placeholder={t('settingsScreen.namePlaceholder')}
              placeholderTextColor={palette.texte.desactive}
              autoFocus
            />
            <View style={styles.modalActions}>
              <Button label={t('common.cancel')} onPress={() => setEditingName(false)} variant="secondary" style={styles.modalAction} />
              <Button
                label={saving ? t('settingsScreen.saving') : t('settingsScreen.save')}
                onPress={handleSaveName}
                disabled={saving}
                style={styles.modalAction}
              />
            </View>
      </GlassDialog>

      {section === null && <Text style={styles.version}>Junix Pulse v{Constants.expoConfig?.version ?? ''}</Text>}
      {restoreModal}
      {autoBackupSetupModal}
      <BackupPasswordModal
        visible={backupPasswordVisible}
        title={t('settingsScreen.protect')}
        confirmLabel={t('settingsScreen.encryptShare')}
        confirmPassword
        onCancel={() => setBackupPasswordVisible(false)}
        onSubmit={handleCreateEncryptedBackup}
      />
    </ScrollView>
  );
}
