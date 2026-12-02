/**
 * Translation for the screens: `const t = useT()` then `t('key')` or `t('key', { name })`.
 * The screen re-renders when the language changes. Code outside React uses `translate` with the
 * language read from the store.
 */

import { useCallback } from 'react';
import { enUS, fr } from 'date-fns/locale';
import type { Locale } from 'date-fns';

import type { AppLanguage } from '../domain/rules/language-rules';
import { useEtatAppli } from '../store/etat-appli';
import type { MessageKey } from './messages';
import { translate, TranslateParams } from './translate';

export type { MessageKey } from './messages';
export type TFunction = (key: MessageKey, params?: TranslateParams) => string;

export function useT(): TFunction {
  const language = useEtatAppli(state => state.langue);
  // Stable until the language changes, so a screen can list it among its hook dependencies
  return useCallback<TFunction>((key, params) => translate(language, key, params), [language]);
}

/** The language being shown, for code that has to choose among its own texts. */
export function useLanguage(): AppLanguage {
  return useEtatAppli(state => state.langue);
}

/** The date-fns locale of the language being shown. */
export function useDateLocale(): Locale {
  return useEtatAppli(state => state.langue) === 'fr' ? fr : enUS;
}

/** The text in the language being shown, read now: for code that is not a component. */
export function t(key: MessageKey, params?: TranslateParams): string {
  return translate(useEtatAppli.getState().langue, key, params);
}
