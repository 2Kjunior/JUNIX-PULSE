/**
 * Root layout de Junix Pulse.
 *
 * Responsabilités :
 * 1. Initialiser la base SQLite avec les migrations
 * 2. Charger les fonts Inter via @expo-google-fonts/inter
 * 3. Vérifier si l'onboarding est terminé
 * 4. Rediriger vers onboarding ou app principale selon l'état
 * 5. Afficher le SplashScreen pendant l'initialisation
 *
 * CAS A (premier lancement) : onboarding_completed = 0 → route (onboarding)
 * CAS B (retour utilisateur) : onboarding_completed = 1 → route (tabs)
 */

import {
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    useFonts,
} from "@expo-google-fonts/inter";
import { Outfit_600SemiBold, Outfit_700Bold } from "@expo-google-fonts/outfit";
import { DarkTheme, DefaultTheme, Stack, ThemeProvider, router, useSegments, type ErrorBoundaryProps, type Href } from "expo-router";
import type { NotificationResponse } from "expo-notifications";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import * as SystemUI from "expo-system-ui";
import { useEffect, useState, useRef, useSyncExternalStore } from "react";
import { Appearance, AppState, LogBox, Platform, StyleSheet } from "react-native";
import { GlassAlert, GlassAlertHost } from "@/components/feedback/GlassAlert";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { ErrorScreen } from "@/components/feedback/ErrorScreen";
import { Snackbar } from "@/components/feedback/Snackbar";
import { t as tNow, useT } from "@/i18n";
import { logger } from "@/utils/logger";
import { AmbientBackground } from "@/components/ui/AmbientBackground";
import type { ThemePalette } from "@/constants/palettes";
import { getDatabase } from "@/database/sqlite";
import { SplashAnimation } from "@/features/launch/SplashAnimation";
import { MascotCompanion } from "@/features/mascot/MascotCompanion";
import { useTheme } from "@/hooks/use-theme";
import { useThemedStyles } from "@/hooks/use-themed-styles";
import { SettingsRepository } from "@/repositories/settings-repository";
import { detectDeviceTimezone } from "@/services/device-timezone";
import { applyLanguage } from "@/services/language-service";
import { announceReminderArrived } from "@/services/mascot/mascot-announcers";
import { getMascotPresence, setMascotSettings, subscribeMascotSettings } from "@/services/mascot/mascot-runtime";
import { mascotSettingsFrom } from "@/services/mascot/mascot-settings-service";
import { syncDailyRecapNotifications } from "@/services/daily-recap-service";
import { notificationActionFor, notificationRoute } from "@/domain/rules/reminder-notification-rules";
import { runHabitAction, runReminderAction } from "@/services/notification-action-service";
import { setHapticsEnabled, startActionHaptics } from "@/services/haptic-service";
import { subscribeMascotEvents } from "@/services/mascot/mascot-event-bus";
import { refreshTodayWidget } from "@/widget/widget-task-handler";
import {
  consumeAppLockResume,
  isAppLockEnabled,
  recordAppLockBackground,
  setAppLockConfig,
} from "@/services/app-lock-service";
import { AppLockScreen } from "@/features/security/AppLockScreen";
import { runAutoBackup, syncAutoBackupTask } from "@/services/auto-backup-service";
import { NotificationService } from "@/services/notification-service";
import { onReminderSyncProblem, syncReminderNotifications } from "@/services/reminder-notification-service";
import { NotificationSoundService } from "@/services/sound/NotificationSoundService";
import { previewPhoneSound } from "@/services/alarm-bridge";
import { SessionManager } from "@/services/session/SessionManager";
import { useAppStore } from "@/store/app-store";
import { reconcileOverdueRecurringReminders } from "@/use-cases/reminder-use-cases";
import { EventUseCases } from "@/use-cases/event-use-cases";

// Masquer les avertissements connus non-bloquants dans l'UI mobile (LogBox)
LogBox.ignoreLogs([
  "Cannot connect to Expo CLI",
  "DateTimePicker: `onChange` is deprecated",
]);

// Garder le splash screen visible pendant l'initialisation
SplashScreen.preventAutoHideAsync();

// Navigators paint their theme background over AmbientBackground unless it is transparent.
const TRANSPARENT_LIGHT_THEME = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: "transparent" },
};
const TRANSPARENT_DARK_THEME = {
  ...DarkTheme,
  colors: { ...DarkTheme.colors, background: "transparent" },
};

/** A screen that crashes must not close the app: Expo Router shows this instead. */
export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  const t = useT();

  useEffect(() => {
    logger.error("[RootLayout] Écran en erreur", error);
  }, [error]);

  return (
    <ErrorScreen
      title={t("error.crashTitle")}
      body={t("error.crashBody")}
      detail={error.message}
      onRetry={retry}
    />
  );
}

function StartupError({ detail, onRetry }: { detail: string; onRetry: () => void }) {
  const t = useT();
  return (
    <ErrorScreen
      title={t("error.startTitle")}
      body={t("error.startBody")}
      detail={detail}
      onRetry={onRetry}
    />
  );
}

async function openNotification(response: NotificationResponse, atLaunch = false) {
  const data = response.notification.request.content.data;
  const action = notificationActionFor(response.actionIdentifier);

  // A button of the notification: complete or snooze, without going through the reminder screen
  if (action !== "open") {
    // On Android a button tap with the app closed went to the background task, already done
    if (atLaunch && Platform.OS === "android") return;
    // "Fait" on a habit that rang (sheet 019)
    if (action === "habitDone") {
      if (typeof data?.habitId !== "string") return;
      const outcome = await runHabitAction({
        actionIdentifier: response.actionIdentifier,
        notificationIdentifier: response.notification.request.identifier,
        habitId: data.habitId,
        date: response.notification.date,
      });
      if (outcome === "completed") useAppStore.getState().showSnackbar(tNow("notifAction.habitDoneSnack"));
      return;
    }
    if (typeof data?.reminderId !== "string") return;
    const outcome = await runReminderAction({
      actionIdentifier: response.actionIdentifier,
      notificationIdentifier: response.notification.request.identifier,
      reminderId: data.reminderId,
      date: response.notification.date,
    });
    if (outcome === "completed") useAppStore.getState().showSnackbar(tNow("notifAction.completed"));
    if (outcome === "snoozed") useAppStore.getState().showSnackbar(tNow("notifAction.snoozed"));
    return;
  }

  const route = notificationRoute(data);
  if (route) router.push(route as Href);
}

export default function RootLayout() {
  const {
    dbReady,
    dbError,
    onboardingComplete,
    showSnackbar,
    setDbReady,
    setDbError,
    setOnboardingComplete,
    setUserTimezone,
    themeMode,
    setThemeMode,
  } = useAppStore();

  const { isDark, mode, surface, isNeutral } = useTheme();
  // The halos behind the pages, unless switched off in the settings (sheet 041)
  const ambientOn = useAppStore(state => state.ambientBackground);
  const styles = useThemedStyles(makeRootLayoutStyles);
  const segments = useSegments();
  // Followed live: the launch animation reads it when Pulse is about to wave
  const mascotPresence = useSyncExternalStore(subscribeMascotSettings, getMascotPresence, getMascotPresence);

  const [fontsLoaded, fontError] = useFonts({
    "Inter-Regular": Inter_400Regular,
    "Inter-Medium": Inter_500Medium,
    "Inter-SemiBold": Inter_600SemiBold,
    "Inter-Bold": Inter_700Bold,
    "Outfit-SemiBold": Outfit_600SemiBold,
    "Outfit-Bold": Outfit_700Bold,
  });

  const appReady = fontsLoaded || !!fontError;
  const [splashFinished, setSplashFinished] = useState(false);
  // Le splash animé n'est monté qu'après la décision (jamais de clignotement à la reprise de session)
  const [splashPlaying, setSplashPlaying] = useState(false);
  const [startAttempt, setStartAttempt] = useState(0);
  // Each run of the animation gets its own key, so a replay starts from the beginning
  const [splashRun, setSplashRun] = useState(0);
  // Read by long-lived listeners, which would otherwise keep the value of the first render
  const splashFinishedRef = useRef(false);
  splashFinishedRef.current = splashFinished;
  // App lock: "pending" hides the screen while coming back, until the delay is known to have passed
  const [lockState, setLockStateValue] = useState<"open" | "locked" | "pending">("open");
  const lockStateRef = useRef<"open" | "locked" | "pending">("open");
  const setLockState = (next: "open" | "locked" | "pending") => {
    lockStateRef.current = next;
    setLockStateValue(next);
  };

  useEffect(() => {
    // Option A : Masquer le splash natif une fois que les polices ET la base sont prêtes (DEF-06)
    if (!appReady) return;

    async function initialize() {
      try {
        // 0. Décider AVANT d'afficher quoi que ce soit si l'animation doit être jouée
        //    (premier lancement ou inactivité > 15 min) ou ignorée (reprise de session)
        const needsSplash = await SessionManager.shouldPlayLaunchSplash();
        if (needsSplash) {
          setSplashPlaying(true);
          // Masquer le splash natif (blanc) : l'animation prend le relais, l'init continue en parallèle
          await SplashScreen.hideAsync().catch(() => {});
        } else {
          setSplashFinished(true);
        }

        // 1. Initialiser SQLite et appliquer les migrations
        await getDatabase();

        // 2. Lire les paramètres utilisateur
        const settings = await SettingsRepository.get();
        setOnboardingComplete(settings.onboardingCompleted);
        // The mascot settings, applied now: the launch animation ends with Pulse waving only if the mascot is on
        setMascotSettings(mascotSettingsFrom(settings));
        // La langue choisie, ou celle du téléphone sur « auto »
        applyLanguage(settings.language);
        setHapticsEnabled(settings.hapticsEnabled);
        // Verrou de l'application : demandé dès le lancement, une fois l'onboarding fait
        setAppLockConfig({ enabled: settings.appLockEnabled, delayMinutes: settings.appLockDelayMinutes });
        if (settings.appLockEnabled && settings.onboardingCompleted) setLockState("locked");
        // Le fuseau de l'utilisateur est celui du téléphone : il suit ses déplacements
        const deviceTimezone = detectDeviceTimezone();
        setUserTimezone(deviceTimezone);
        if (deviceTimezone !== settings.timezone) {
          await SettingsRepository.update({ timezone: deviceTimezone, updatedAt: new Date().toISOString() }).catch(() => {});
        }
        setThemeMode(settings.appearanceMode);
        useAppStore.getState().setReduceTransparency(settings.reduceTransparency);
        useAppStore.getState().setAmbientBackground(settings.ambientBackground !== false);
        if (settings.colorChoice) useAppStore.getState().setColorChoice(settings.colorChoice);
        if (settings.colorLibrary) useAppStore.getState().setColorLibrary(settings.colorLibrary);

        // 3. Initialiser les notifications (handler + canal Android)
        //    Isolé pour ne jamais bloquer le démarrage si expo-notifications est limité dans Expo Go
        try {
          await NotificationService.initialize();
        } catch (error) {
          // Ne bloque pas le démarrage, par exemple dans Expo Go sans push
          logger.warn("[RootLayout] Notifications non initialisées", error);
        }

        // 4. Réconcilier les rappels récurrents en retard (DEF-03)
        try {
          await reconcileOverdueRecurringReminders();
        } catch (error) {
          // Ne bloque pas le démarrage : la réconciliation repasse au retour dans l'application
          logger.error("[RootLayout] Réconciliation des rappels impossible", error);
        }

        setDbReady(true);
      } catch (error) {
        const message =
          error instanceof Error ? error.message : tNow("startup.dbError");
        setDbError(message);
      } finally {
        // Révéler le Splash animé Junix Pulse dès que les polices & runtime sont prêts
        await SplashScreen.hideAsync().catch(() => {});
      }
    }

    initialize();
  }, [appReady, startAttempt, setDbError, setDbReady, setOnboardingComplete, setThemeMode, setUserTimezone]);

  // Synchroniser le thème avec les composants natifs et l'arrière-plan système
  useEffect(() => {
    // Protégé : setColorScheme n'existe pas sur toutes les plateformes (ex. web)
    if (typeof Appearance?.setColorScheme === "function") {
      Appearance.setColorScheme(themeMode === "system" ? "unspecified" : mode);
    }
    SystemUI.setBackgroundColorAsync(surface.base).catch(() => {});
  }, [themeMode, mode, surface.base]);

  // Cycle de vie : après 15 minutes ou plus en arrière-plan, l'animation se rejoue par-dessus l'écran
  // en cours, qui reste monté. L'état « inactive » (volet, sélecteur d'applications) ne compte pas.
  useEffect(() => {
    const sub = AppState.addEventListener("change", (nextAppState) => {
      if (nextAppState === "background") {
        void SessionManager.recordBackground();
        if (isAppLockEnabled()) {
          recordAppLockBackground();
          if (lockStateRef.current === "open") setLockState("pending");
        }
      } else if (nextAppState === "active") {
        // The lock is decided first: the backup listener below waits for it
        const relock = consumeAppLockResume();
        if (lockStateRef.current === "pending") setLockState(relock ? "locked" : "open");
        if (SessionManager.consumeResumeSplash()) {
          setSplashRun((run) => run + 1);
          setSplashFinished(false);
          setSplashPlaying(true);
        }
      }
    });
    return () => sub.remove();
  }, []);



  // Redirection onboarding vs application principale
  useEffect(() => {
    if (!splashFinished || !appReady || (!dbReady && !dbError)) return;

    const inOnboarding = segments[0] === "(onboarding)";

    if (!onboardingComplete && !inOnboarding) {
      router.replace("/(onboarding)");
    } else if (onboardingComplete && inOnboarding) {
      router.replace("/(tabs)");
    }
  }, [splashFinished, appReady, dbReady, dbError, onboardingComplete, segments]);

  // Une vibration répond aux actions, quel que soit l'écran qui les déclenche
  useEffect(() => startActionHaptics(), []);

  // Le widget de l'écran d'accueil suit les changements : après une action, et en quittant l'application
  useEffect(() => {
    if (Platform.OS !== "android" || !dbReady) return;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const later = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => void refreshTodayWidget(), 800);
    };
    later();
    const stopEvents = subscribeMascotEvents(later);
    const sub = AppState.addEventListener("change", (next) => {
      if (next === "background") void refreshTodayWidget();
    });
    return () => {
      if (timer) clearTimeout(timer);
      stopEvents();
      sub.remove();
    };
  }, [dbReady]);

  // Récaps et rappels : au lancement, et dès la fin de l'onboarding
  useEffect(() => {
    if (!dbReady || !onboardingComplete) return;
    void syncDailyRecapNotifications();
    void syncReminderNotifications();
    // Les événements passés avec des proches comptent comme des rencontres
    void EventUseCases.recordPastMeetings().catch(() => 0);
    // La tâche de fond de la sauvegarde suit les réglages, même après une restauration
    void syncAutoBackupTask();
  }, [dbReady, onboardingComplete]);

  // La sauvegarde automatique de la semaine, si elle est activée : une fois l'application
  // déverrouillée, car elle peut elle aussi demander l'empreinte
  useEffect(() => {
    if (!dbReady || !onboardingComplete || lockState !== "open") return;
    void runAutoBackup();
  }, [dbReady, onboardingComplete, lockState]);

  // Au retour dans l'application, les récurrences déjà passées repartent de la bonne date
  useEffect(() => {
    if (!dbReady || !onboardingComplete) return;
    const sub = AppState.addEventListener("change", (nextAppState) => {
      if (nextAppState !== "active") return;
      // Locked again: the backup runs once the app is unlocked (effect above)
      if (lockStateRef.current === "open") void runAutoBackup();
      // Les rencontres qui viennent de se terminer comptent comme des échanges
      void EventUseCases.recordPastMeetings().catch(() => 0);
      reconcileOverdueRecurringReminders()
        .catch(() => 0)
        .then(() => syncReminderNotifications());
    });
    return () => sub.remove();
  }, [dbReady, onboardingComplete]);

  // Un rappel qui ne pourra pas sonner doit se voir
  useEffect(
    () =>
      onReminderSyncProblem((report) => {
        showSnackbar(
          report.permissionDenied
            ? tNow("layout.notifBlocked")
            : tNow("layout.remindersFailed")
        );
      }),
    [showSnackbar]
  );

  // Notification touchée alors que l'application était fermée : à ouvrir une fois la navigation prête
  useEffect(() => {
    if (!dbReady || !splashFinished || !onboardingComplete) return;
    const response = NotificationService.consumeLastResponse();
    if (response) void openNotification(response, true);
  }, [dbReady, splashFinished, onboardingComplete]);

  // Écouteurs de notifications pour navigation directe & snooze
  useEffect(() => {
    // 1. Clic sur une notification système (Background / Verrouillage)
    const cleanupResponse = NotificationService.addResponseListener((response) => {
      NotificationService.consumeLastResponse();
      openNotification(response);
    });

    // 2. Notification reçue alors que l'application est ouverte (Foreground)
    const cleanupForeground = NotificationService.addForegroundListener((notification) => {
      const data = notification.request.content.data;
      // Le récap apparaît aussi dans la bulle de l'accueil : pas de son en plus de la bannière
      if (data?.type === "DAILY_RECAP") return;
      const title = notification.request.content.title ?? tNow("reminderNotif.default");
      const body = notification.request.content.body ?? "";
      const reminderId = data?.reminderId as string | undefined;

      // Jouer le son Junix Pulse en foreground (le système ne joue pas de son car shouldPlaySound: false)
      // The sound it was planned with (sheet 031); without one, as before: discreet stays silent
      const sound = typeof data?.sound === "string" ? data.sound : undefined;
      // A music of the phone (sheet 039) is heard from the phone itself
      if (typeof data?.soundUri === "string" && data.soundUri) previewPhoneSound(data.soundUri);
      else if (sound || data?.level !== "discreet") NotificationSoundService.play(!splashFinishedRef.current, sound);

      if (reminderId) {
        void announceReminderArrived(reminderId);
        GlassAlert.alert(
          title,
          body || tNow("layout.reminderDue"),
          [
            { text: tNow("layout.later"), style: "cancel" },
            {
              text: tNow("layout.openSnooze"),
              onPress: () => router.push(`/reminders/${reminderId}`),
            },
          ]
        );
      }
    });

    return () => {
      cleanupResponse();
      cleanupForeground();
    };
  }, []);

  // Animation de démarrage Junix Pulse (4 secondes, jouée en parallèle de l'initialisation).
  // Toujours au même emplacement (2e enfant) pour ne pas être remontée quand la base devient prête.
  const splashOverlay =
    splashPlaying && !splashFinished ? (
      <SplashAnimation
        key={splashRun}
        greet={dbReady && mascotPresence !== "off"}
        onFinish={() => setSplashFinished(true)}
      />
    ) : null;

  // Fonts pas encore prêtes ou DB en cours d'initialisation : splash natif ou animation seuls
  if (!appReady || (!dbReady && !dbError)) {
    return (
      <>
        {null}
        {splashOverlay}
      </>
    );
  }

  // Erreur critique de base de données
  if (dbError) {
    return (
      <>
        <StartupError
          detail={dbError}
          onRetry={() => {
            setDbError(null);
            setStartAttempt((attempt) => attempt + 1);
          }}
        />
        {splashOverlay}
      </>
    );
  }

  return (
    <>
      <GestureHandlerRootView style={styles.root}>
        {/* Off in Neutre or when switched off in the settings (sheet 041) */}
        <AmbientBackground visible={segments[0] === "(tabs)"} revealed={splashFinished} showHalos={ambientOn && !isNeutral} />
        <SafeAreaProvider>
          <StatusBar style={!splashFinished ? "dark" : (isDark ? "light" : "dark")} />
          <ThemeProvider value={isDark ? TRANSPARENT_DARK_THEME : TRANSPARENT_LIGHT_THEME}>
            <Stack
              screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: 'transparent' },
              }}
            >
              {/* Onboarding — affiché uniquement au premier lancement */}
              <Stack.Screen
                name="(onboarding)"
                options={{ animation: "fade" }}
              />
              {/* Application principale — redirigée si onboarding non terminé */}
              <Stack.Screen
                name="(tabs)"
                options={{ animation: "fade" }}
              />
              {/* Routes de détail — Rappels */}
              <Stack.Screen
                name="reminders/index"
                options={{ presentation: "card" }}
              />
              <Stack.Screen
                name="reminders/[id]"
                options={{ presentation: "card" }}
              />
              <Stack.Screen
                name="reminders/new"
                options={{ presentation: "modal" }}
              />
              <Stack.Screen
                name="reminders/edit/[id]"
                options={{ presentation: "modal" }}
              />
              {/* Tâches */}
              <Stack.Screen name="tasks/[id]" options={{ presentation: "card" }} />
              <Stack.Screen name="tasks/new" options={{ presentation: "modal" }} />
              <Stack.Screen name="tasks/edit/[id]" options={{ presentation: "modal" }} />
              {/* Personnes */}
              <Stack.Screen name="people/[id]" options={{ presentation: "card" }} />
              <Stack.Screen name="people/new" options={{ presentation: "modal" }} />
              {/* Événements */}
              <Stack.Screen name="events/[id]" options={{ presentation: "card" }} />
              <Stack.Screen name="events/new" options={{ presentation: "modal" }} />
              <Stack.Screen name="events/edit/[id]" options={{ presentation: "modal" }} />
              {/* A received invitation (sheet 025): junixpulse://invite?… or a pasted message */}
              <Stack.Screen name="invite" options={{ presentation: "modal" }} />
              {/* Habitudes */}
              <Stack.Screen
                name="habits/index"
                options={{ presentation: "card" }}
              />
              <Stack.Screen name="habits/[id]" options={{ presentation: "card" }} />
              <Stack.Screen name="habits/new" options={{ presentation: "modal" }} />
              {/* Objectifs */}
              <Stack.Screen name="goals/index" options={{ presentation: "card" }} />
              <Stack.Screen name="goals/[id]" options={{ presentation: "card" }} />
              <Stack.Screen name="goals/new" options={{ presentation: "modal" }} />
              {/* Paramètres */}
              <Stack.Screen
                name="settings/index"
                options={{ presentation: "card" }}
              />
              {/* Modules transversaux (Vague 9) */}
              <Stack.Screen name="capture" options={{ presentation: "modal" }} />
              <Stack.Screen name="sanctum" options={{ presentation: "card" }} />
              <Stack.Screen name="search" options={{ presentation: "card" }} />
              {/* Bilan du jour et de la semaine, ouvert aussi par la notification du récap */}
              <Stack.Screen name="review" options={{ presentation: "card" }} />
              {/* Maintenant : une seule chose à la fois, en plein écran */}
              <Stack.Screen name="now" options={{ presentation: "card" }} />
            </Stack>
          </ThemeProvider>
          {/* Snackbar global (au-dessus de tout le contenu) */}
          <Snackbar />
          {/* Fenêtres d'alerte en verre, à la place des alertes natives ; en attente tant que c'est verrouillé */}
          <GlassAlertHost paused={lockState !== "open"} />
          {/* Compagne Pulse : une seule instance, qui suit l'utilisateur d'un écran à l'autre, au-dessus du Snackbar */}
          <MascotCompanion />
          {/* Verrou de l'application, au-dessus de tout le reste une fois l'animation finie */}
          {lockState !== "open" && onboardingComplete && (
            <AppLockScreen pending={lockState === "pending"} onUnlocked={() => setLockState("open")} />
          )}
        </SafeAreaProvider>
      </GestureHandlerRootView>
      {splashOverlay}
    </>
  );
}

const makeRootLayoutStyles = (theme: ThemePalette) =>
  StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: theme.surface.base,
    },
  });
