/**
 * Draws the home screen widget, when Android asks (added, every 30 minutes, resized) and when
 * the app asks after a change. It reads the database like the app does, in the language and
 * the theme chosen in the app (the phone's when the app follows it).
 */

import { addDays, format } from 'date-fns';
import { enUS, fr } from 'date-fns/locale';
import { Appearance, Platform } from 'react-native';
import { requestWidgetUpdate, type WidgetTaskHandlerProps } from 'react-native-android-widget';

import type { ModeApparence } from '@/domain/entities';
import { langueAffichee } from '@/domain/rules/regles-langue';
import {
  donneesWidget,
  NOM_WIDGET_AUJOURDHUI,
  DonneesWidget,
  humeurWidget,
  avancementWidget,
} from '@/domain/rules/regles-widget';
import { translate } from '@/i18n/translate';
import { ReminderRepository } from '@/repositories/reminder-repository';
import { SettingsRepository } from '@/repositories/settings-repository';
import { TaskRepository } from '@/repositories/task-repository';
import { deviceLanguageTags } from '@/services/language-service';
import { journal } from '@/utils/journal';

import { TodayWidget, TodayWidgetTexts, WidgetTheme } from './TodayWidget';
import type { ChoixCouleurs } from '@/constants/themes-couleurs';
import type { MascotMood } from '@/domain/rules/mascot-mood-rules';

function themeOf(mode: ModeApparence): WidgetTheme {
  if (mode === 'light' || mode === 'dark') return mode;
  // Neutre is a light theme (sheet 041)
  if (mode === 'neutral') return 'light';
  return Appearance.getColorScheme() === 'light' ? 'light' : 'dark';
}

function messageKey(data: DonneesWidget, mood: MascotMood) {
  if (mood === 'sleepy') return translateKey('widget.msg.night');
  if (mood === 'happy') return translateKey('widget.msg.done');
  if (mood === 'worried') return translateKey('widget.msg.busy');
  if (data.tachesRestantes === 1) return translateKey('widget.msg.oneTask');
  if (data.tachesRestantes > 1) return translateKey('widget.msg.tasks');
  return translateKey('widget.msg.free');
}

// Keeps the keys checked by the compiler while choosing them in plain functions
const translateKey = <K extends Parameters<typeof translate>[1]>(key: K) => key;

interface WidgetContent {
  texts: TodayWidgetTexts;
  theme: WidgetTheme;
  mood: MascotMood;
  progress: number;
  colorChoice?: ChoixCouleurs;
}

export async function loadTodayWidget(now = new Date()): Promise<WidgetContent> {
  const [settings, reminders, tasks] = await Promise.all([
    SettingsRepository.get(),
    ReminderRepository.findAll(),
    TaskRepository.findAllForDate(format(now, 'yyyy-MM-dd')),
  ]);
  const language = langueAffichee(settings.language, deviceLanguageTags());
  const locale = language === 'en' ? enUS : fr;
  const say = (key: Parameters<typeof translate>[1], params?: Parameters<typeof translate>[2]) =>
    translate(language, key, params);

  const data = donneesWidget(reminders, tasks, now);
  const mood = humeurWidget(data, now.getHours());
  const next = data.prochainRappel;
  // App locked: the home screen of the phone never shows what the reminders say
  const hidden = settings.appLockEnabled;
  // "Aujourd'hui", "Demain", or the day of the week of the next reminder
  const nextDay = !next
    ? say('widget.remindersLabel')
    : next.aujourdhui
      ? say('widget.nextToday')
      : next.instant.toDateString() === addDays(now, 1).toDateString()
        ? say('widget.nextTomorrow')
        : say('widget.nextLater', { day: format(next.instant, 'EEEE', { locale }) });

  return {
    theme: themeOf(settings.appearanceMode),
    colorChoice: settings.colorChoice,
    mood,
    progress: avancementWidget(data),
    texts: {
      brand: 'Junix Pulse',
      date: format(now, 'EEE d MMM', { locale }),
      message: say(messageKey(data, mood), { count: data.tachesRestantes + data.rappelsRestantsAujourdhui, tasks: data.tachesRestantes }),
      nextLabel: nextDay.toUpperCase(),
      nextTitle: next ? (hidden ? say('widget.locked') : next.title) : say('widget.noReminder'),
      nextTime: next && !hidden ? next.heure : '',
      progress:
        data.tachesTotal === 0
          ? say('widget.noTask')
          : say('widget.progress', { done: data.tachesFaites, total: data.tachesTotal }),
      capture: say('widget.capture'),
    },
  };
}

function render(content: WidgetContent) {
  return (
    <TodayWidget
      texts={content.texts}
      theme={content.theme}
      mood={content.mood}
      progress={content.progress}
      colorChoice={content.colorChoice}
    />
  );
}

export async function widgetTaskHandler(props: WidgetTaskHandlerProps): Promise<void> {
  if (props.widgetInfo.widgetName !== NOM_WIDGET_AUJOURDHUI || props.widgetAction === 'WIDGET_DELETED') return;
  try {
    props.renderWidget(render(await loadTodayWidget()));
  } catch (error) {
    journal.avertir('[Widget] Widget non dessiné', error);
  }
}

/** Draws the widget again after a change in the app; nothing happens without a widget placed. */
export async function refreshTodayWidget(): Promise<void> {
  if (Platform.OS !== 'android') return;
  try {
    const content = await loadTodayWidget();
    await requestWidgetUpdate({ widgetName: NOM_WIDGET_AUJOURDHUI, renderWidget: () => render(content) });
  } catch (error) {
    journal.avertir('[Widget] Mise à jour du widget impossible', error);
  }
}
