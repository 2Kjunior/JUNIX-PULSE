/**
 * Dictation for the quick capture, recognised on the phone only: the voice never leaves it,
 * as the app promises to work fully offline. Sheet 048 makes it more precise: it no longer stops
 * at the first pause (the heard pieces are put end to end, and it ends by itself after a silence),
 * and it is given the words Junix expects and the people's names as hints (Android 13+). The microphone shows on every Android phone; on
 * one that cannot recognise speech on its own (before Android 12, or without Google's speech
 * service), a tap says so and points to the microphone of the keyboard instead of hiding.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { ExpoSpeechRecognitionModule } from 'expo-speech-recognition';
import { Platform } from 'react-native';

import { DICTATION_SILENCE_MS, dictationHints, joinDictation } from '@/domain/rules/dictation-rules';
import type { AppLanguage } from '@/domain/rules/language-rules';
import { PersonRepository } from '@/repositories/person-repository';
import { journal } from '@/utils/journal';

const LOCALES: Record<AppLanguage, string> = { fr: 'fr-FR', en: 'en-US' };

export type DictationProblem = 'permission' | 'language' | 'failed' | 'unsupported';

export function isOnDeviceDictationAvailable(): boolean {
  if (Platform.OS !== 'android') return false;
  try {
    return ExpoSpeechRecognitionModule.supportsOnDeviceRecognition();
  } catch {
    return false;
  }
}

export function useDictation(
  language: AppLanguage,
  onText: (text: string) => void,
  onProblem: (problem: DictationProblem) => void
) {
  const [listening, setListening] = useState(false);
  // Shown on every Android phone; recognised only where the phone can do it offline
  const available = Platform.OS === 'android';
  const [supported] = useState(isOnDeviceDictationAvailable);
  // The finished pieces of this listening, and the timer that ends it after a silence
  const finishedRef = useRef<string[]>([]);
  const silenceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearSilence = useCallback(() => {
    if (silenceRef.current) clearTimeout(silenceRef.current);
    silenceRef.current = null;
  }, []);
  const armSilence = useCallback(() => {
    clearSilence();
    silenceRef.current = setTimeout(() => ExpoSpeechRecognitionModule.stop(), DICTATION_SILENCE_MS);
  }, [clearSilence]);

  useEffect(() => {
    if (!supported) return;
    const emitter = ExpoSpeechRecognitionModule;
    const subscriptions = [
      emitter.addListener('result', event => {
        const transcript = event.results[0]?.transcript ?? '';
        armSilence();
        // A final piece is kept; the next pieces come after it
        if (event.isFinal) {
          if (transcript.trim()) finishedRef.current = [...finishedRef.current, transcript];
          const heard = joinDictation(finishedRef.current, '');
          if (heard) onText(heard);
          return;
        }
        if (transcript) onText(joinDictation(finishedRef.current, transcript));
      }),
      emitter.addListener('end', () => {
        clearSilence();
        setListening(false);
      }),
      emitter.addListener('error', event => {
        clearSilence();
        setListening(false);
        if (event.error === 'aborted' || event.error === 'no-speech') return;
        if (event.error === 'language-not-supported') {
          // Offers the system dialog that downloads the offline language
          void emitter.androidTriggerOfflineModelDownload({ locale: LOCALES[language] }).catch(() => {});
          onProblem('language');
          return;
        }
        journal.avertir('[Dictation] Reconnaissance impossible', event.error);
        onProblem(event.error === 'not-allowed' ? 'permission' : 'failed');
      }),
    ];
    return () => subscriptions.forEach(subscription => subscription.remove());
  }, [supported, language, onText, onProblem, armSilence, clearSilence]);

  // Leaving the screen never leaves the microphone on
  useEffect(() => clearSilence, [clearSilence]);

  const toggle = useCallback(async () => {
    if (!supported) {
      onProblem('unsupported');
      return;
    }
    const recognizer = ExpoSpeechRecognitionModule;
    if (listening) {
      recognizer.stop();
      return;
    }
    const permission = await recognizer.requestPermissionsAsync();
    if (!permission.granted) {
      onProblem('permission');
      return;
    }
    // The people's names help the recogniser most: they are the words it can least guess
    const names = await PersonRepository.findAll()
      .then(people => people.map(person => person.displayName))
      .catch(() => [] as string[]);
    finishedRef.current = [];
    recognizer.start({
      lang: LOCALES[language],
      interimResults: true,
      // Does not stop at the first pause; the silence timer ends it
      continuous: true,
      contextualStrings: dictationHints(language, names),
      // The audio stays on the phone; start() fails rather than going online
      requiresOnDeviceRecognition: true,
    });
    setListening(true);
    armSilence();
  }, [language, listening, onProblem, supported, armSilence]);

  return { available, supported, listening, toggle };
}
