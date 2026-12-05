/**
 * Small module-level state the mascot needs but no store owns: whether a Focus session is in
 * progress (the timer is local to its screen) and the user's four mascot settings.
 * Plain values read when a reaction or a message is computed. The settings can be listened to,
 * so a screen follows a change made in the settings at once.
 */

import type { FocusState } from '../../domain/rules/focus-rules';
import type { LangueAppli } from '../../domain/rules/regles-langue';
import {
  DEFAULT_MASCOT_SETTINGS,
  MascotPreferences,
  MascotPresence,
  MascotSettings,
  mascotPreferencesFromSettings,
} from '../../domain/rules/mascot-preferences';

let focusState: FocusState = 'idle';
let settings: MascotSettings = DEFAULT_MASCOT_SETTINGS;
let language: LangueAppli = 'fr';
let preferences: MascotPreferences = mascotPreferencesFromSettings(settings, language);

const listeners = new Set<() => void>();

export function setMascotFocusState(state: FocusState): void {
  focusState = state;
}

export function getMascotFocusState(): FocusState {
  return focusState;
}

/** Applies the user's settings. Everything that reads them sees the change straight away. */
export function setMascotSettings(next: MascotSettings): void {
  settings = next;
  preferences = mascotPreferencesFromSettings(next, language);
  for (const listener of [...listeners]) listener();
}

/** The language the mascot speaks: it follows the language of the app. */
export function setMascotLanguage(next: LangueAppli): void {
  if (next === language) return;
  language = next;
  preferences = mascotPreferencesFromSettings(settings, language);
  for (const listener of [...listeners]) listener();
}

export function getMascotSettings(): MascotSettings {
  return settings;
}

/** The full preferences, derived from the settings; the same object until the settings change. */
export function getMascotPreferences(): MascotPreferences {
  return preferences;
}

export function subscribeMascotSettings(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function setMascotPresence(value: MascotPresence): void {
  setMascotSettings({ ...settings, presence: value });
}

export function getMascotPresence(): MascotPresence {
  return settings.presence;
}
