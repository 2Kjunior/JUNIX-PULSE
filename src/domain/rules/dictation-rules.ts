/**
 * Dictation precision (sheet 048). The phone's own recogniser stays the engine (the voice never
 * leaves the phone), but it is used better:
 * - it listens without stopping at the first pause, and the heard pieces are put end to end;
 * - it is told the words Junix expects (days, hours, "remind me", the people's names), so it
 *   chooses them over a word that sounds alike.
 * Pure: tested alone.
 */

import type { AppLanguage } from './language-rules';

/** With no new word for this long, the listening ends by itself (the microphone never stays on). */
export const DICTATION_SILENCE_MS = 6000;
/** Android takes a short list of hints; past this, the extra ones are dropped. */
export const MAX_DICTATION_HINTS = 60;

/** The words of the quick capture and the forms, which the recogniser should prefer. */
const APP_WORDS: Record<AppLanguage, readonly string[]> = {
  fr: [
    'rappelle-moi', 'rappel', 'appeler', 'écrire', 'envoyer un message', 'tâche', 'moment',
    "aujourd'hui", 'demain', 'après-demain', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi',
    'samedi', 'dimanche', 'ce soir', 'ce matin', 'cet après-midi', 'midi', 'minuit', 'heures',
    'et demie', 'et quart', 'moins le quart', 'chaque jour', 'chaque semaine', 'chaque mois',
    'urgent', 'important', 'à confirmer', 'avant le', 'pendant', 'minutes', 'note',
  ],
  en: [
    'remind me', 'reminder', 'call', 'text', 'send a message', 'task', 'moment', 'today',
    'tomorrow', 'the day after tomorrow', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday',
    'Saturday', 'Sunday', 'tonight', 'this morning', 'this afternoon', 'noon', 'midnight',
    "o'clock", 'half past', 'quarter past', 'quarter to', 'every day', 'every week',
    'every month', 'urgent', 'important', 'to confirm', 'before', 'for', 'minutes', 'note',
  ],
};

/**
 * The hints given to the recogniser: the people's names first (they are the words it can least
 * guess), then the app's words; no empty or repeated entry, at most MAX_DICTATION_HINTS.
 */
export function dictationHints(language: AppLanguage, names: readonly string[]): string[] {
  const seen = new Set<string>();
  const hints: string[] = [];
  for (const raw of [...names, ...APP_WORDS[language]]) {
    const word = raw.trim();
    const key = word.toLocaleLowerCase();
    if (!word || seen.has(key)) continue;
    seen.add(key);
    hints.push(word);
    if (hints.length === MAX_DICTATION_HINTS) break;
  }
  return hints;
}

/**
 * What was heard since the microphone opened: the finished pieces end to end, then the piece
 * still being heard. Spaces are tidied, so nothing is glued or doubled.
 */
export function joinDictation(finished: readonly string[], current: string): string {
  return [...finished, current]
    .map(piece => piece.trim())
    .filter(Boolean)
    .join(' ');
}
