# FICHE OPÉRATOIRE N° 048 — Une dictée plus précise

Projet : **Junix Pulse** · Date : 30 novembre 2026 · Suite de : [FICHE 047](FICHE-047-nouvelle-semaine.md)

---

## 1. Objectif

| Ta demande | Ce que fait cette fiche |
|---|---|
| la dictée n'entend pas tout, elle enlève des mots | elle **ne s'arrête plus à la première pause** : les morceaux entendus se mettent bout à bout, et l'écoute finit seule après **6 secondes** sans nouveau mot (ou quand tu touches le micro) |
| elle se trompe de mots | on lui donne **des indices** : les prénoms de ta liste Personnes, puis les mots que Junix attend (jours, heures, « rappelle-moi », « chaque semaine »…), en français ou en anglais selon la langue de l'appli |
| rester précis **sans** envoyer la voix sur internet | le moteur reste celui du téléphone : la promesse « hors ligne » est gardée |

Pourquoi Claude ou ChatGPT entendent mieux : leur voix part vers de très gros modèles sur leurs serveurs. Junix garde la voix sur le téléphone. Si cette fiche ne suffit pas, la voie suivante est un modèle Whisper **sur le téléphone** (plus lourd : une bibliothèque et un APK plus gros), à décider avec une maquette.

## 2. État de départ

| À vérifier | Comment | Résultat attendu |
|---|---|---|
| La fiche 047 est appliquée | `git log -1` | commit `3a464b0` ou après |
| Tout passe | `npx jest` | `Tests: 2402 passed` |

## 3. Matériel

Rien de nouveau : `expo-speech-recognition` (déjà là) sait déjà écouter en continu (`continuous`) et recevoir des indices (`contextualStrings`). On ne s'en servait pas.

## 4. Hypothèses

- **Android 13 ou plus** pour l'écoute continue et les indices (c'est Android qui le permet). Sur un téléphone plus ancien, l'appli garde le comportement d'avant, sans erreur.
- 6 secondes sans nouveau mot ferment le micro : il ne reste jamais allumé.
- Au plus 60 indices (les prénoms d'abord, ce sont les mots que le moteur devine le moins bien).
- La ponctuation automatique n'est **pas** activée : un point ajouté gênerait l'analyse de la phrase.

## 5. Carte de l'intervention

| Fichier | Action |
|---|---|
| `domain/rules/dictation-rules.ts` (**nouveau**) | les indices (`dictationHints`), les morceaux bout à bout (`joinDictation`), les 6 secondes |
| `features/capture/use-dictation.ts` | écoute continue, indices, minuterie du silence |
| `domain/rules/__tests__/dictation-rules.test.ts` (**nouveau**) | le test |

Les trois endroits qui dictent (la saisie rapide, les champs des formulaires, « Dicter tout ») en profitent sans être touchés.

## 6. Sauvegarde

`git status` (fiche 047 appliquée, hors `docs/motion/`). Aucune migration.

## 7. Pas à pas

Le plus simple : `node docs/fiches/outils/appliquer-fiche-048.js .` (après la fiche 047) fait toutes les étapes ci-dessous ; puis l'APK (fiche 003).

### Étape 1 — La règle pure

**Pourquoi** : `dictation-rules.ts` décide sans micro ni écran : `dictationHints` met les prénoms d'abord, puis les mots que Junix attend dans la langue de l'appli, sans vide ni doublon (peu importe les majuscules), au plus 60 ; `joinDictation` met les morceaux finis bout à bout, puis celui qu'on entend encore, avec des espaces propres. `DICTATION_SILENCE_MS` vaut 6 secondes.

Repère (Ctrl+F) : la première ligne de chaque bloc « Chercher ». Le script `appliquer-fiche-048.js` fait tous ces changements d'un coup, et refuse d'écrire si un bloc ne se trouve pas exactement une fois.

#### `src/domain/rules/dictation-rules.ts`

Fichier nouveau, en entier :

<!-- bloc: new-dictation-rules -->

```ts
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
```


### Étape 2 — La dictée

**Pourquoi** : `use-dictation.ts` démarre l'écoute avec `continuous: true` et `contextualStrings` (les prénoms lus par `PersonRepository.findAll`). Chaque morceau final (`isFinal`) est gardé dans `finishedRef` ; le texte envoyé est toujours toute la phrase depuis l'ouverture du micro, donc les trois endroits qui dictent ne changent pas. Une minuterie, relancée à chaque résultat, arrête l'écoute après 6 secondes de silence ; elle est effacée à la fin, en cas d'erreur et quand on quitte l'écran.

Repère (Ctrl+F) : la première ligne de chaque bloc « Chercher ». Le script `appliquer-fiche-048.js` fait tous ces changements d'un coup, et refuse d'écrire si un bloc ne se trouve pas exactement une fois.

#### `src/features/capture/use-dictation.ts`


Changement 1 sur 4. Chercher :

<!-- bloc: use-dictation-1-avant -->

```ts
/**
 * Dictation for the quick capture, recognised on the phone only: the voice never leaves it,
 * as the app promises to work fully offline. The microphone shows on every Android phone; on
 * one that cannot recognise speech on its own (before Android 12, or without Google's speech
 * service), a tap says so and points to the microphone of the keyboard instead of hiding.
 */

import { useCallback, useEffect, useState } from 'react';
import { ExpoSpeechRecognitionModule } from 'expo-speech-recognition';
import { Platform } from 'react-native';

import type { AppLanguage } from '@/domain/rules/language-rules';
import { logger } from '@/utils/logger';

const LOCALES: Record<AppLanguage, string> = { fr: 'fr-FR', en: 'en-US' };
```

Remplacer par :

<!-- bloc: use-dictation-1-apres -->

```ts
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
import { logger } from '@/utils/logger';

const LOCALES: Record<AppLanguage, string> = { fr: 'fr-FR', en: 'en-US' };
```

Changement 2 sur 4. Chercher :

<!-- bloc: use-dictation-2-avant -->

```ts
  // Shown on every Android phone; recognised only where the phone can do it offline
  const available = Platform.OS === 'android';
  const [supported] = useState(isOnDeviceDictationAvailable);

  useEffect(() => {
    if (!supported) return;
    const emitter = ExpoSpeechRecognitionModule;
    const subscriptions = [
      emitter.addListener('result', event => {
        const transcript = event.results[0]?.transcript;
        if (transcript) onText(transcript);
      }),
      emitter.addListener('end', () => setListening(false)),
      emitter.addListener('error', event => {
        setListening(false);
        if (event.error === 'aborted' || event.error === 'no-speech') return;
        if (event.error === 'language-not-supported') {
```

Remplacer par :

<!-- bloc: use-dictation-2-apres -->

```ts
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
```

Changement 3 sur 4. Chercher :

<!-- bloc: use-dictation-3-avant -->

```ts
      }),
    ];
    return () => subscriptions.forEach(subscription => subscription.remove());
  }, [supported, language, onText, onProblem]);

  const toggle = useCallback(async () => {
    if (!supported) {
```

Remplacer par :

<!-- bloc: use-dictation-3-apres -->

```ts
      }),
    ];
    return () => subscriptions.forEach(subscription => subscription.remove());
  }, [supported, language, onText, onProblem, armSilence, clearSilence]);

  // Leaving the screen never leaves the microphone on
  useEffect(() => clearSilence, [clearSilence]);

  const toggle = useCallback(async () => {
    if (!supported) {
```

Changement 4 sur 4. Chercher :

<!-- bloc: use-dictation-4-avant -->

```ts
      onProblem('permission');
      return;
    }
    recognizer.start({
      lang: LOCALES[language],
      interimResults: true,
      // The audio stays on the phone; start() fails rather than going online
      requiresOnDeviceRecognition: true,
    });
    setListening(true);
  }, [language, listening, onProblem, supported]);

  return { available, supported, listening, toggle };
}
```

Remplacer par :

<!-- bloc: use-dictation-4-apres -->

```ts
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
```


### Étape 3 — Le test

**Pourquoi** : `dictation-rules.test.ts` : les morceaux bout à bout, les espaces et les morceaux vides, les prénoms d'abord, la bonne langue, pas de doublon, pas plus de 60 indices.

Repère (Ctrl+F) : la première ligne de chaque bloc « Chercher ». Le script `appliquer-fiche-048.js` fait tous ces changements d'un coup, et refuse d'écrire si un bloc ne se trouve pas exactement une fois.

#### `src/domain/rules/__tests__/dictation-rules.test.ts`

Fichier nouveau, en entier :

<!-- bloc: new-dictation-rules-test -->

```ts
import { dictationHints, joinDictation, MAX_DICTATION_HINTS } from '../dictation-rules';

describe('joinDictation', () => {
  it('puts the finished pieces end to end, then the one being heard', () => {
    expect(joinDictation(['Rappelle-moi demain', 'à 9 heures'], 'd appeler')).toBe(
      'Rappelle-moi demain à 9 heures d appeler'
    );
  });

  it('tidies the spaces and skips empty pieces', () => {
    expect(joinDictation(['  appeler Awa ', ''], '  ')).toBe('appeler Awa');
    expect(joinDictation([], '')).toBe('');
  });
});

describe('dictationHints', () => {
  it('puts the names first, then the app words of the language', () => {
    const hints = dictationHints('fr', ['Awa', 'Kofi']);
    expect(hints.slice(0, 2)).toEqual(['Awa', 'Kofi']);
    expect(hints).toContain('demain');
    expect(hints).not.toContain('tomorrow');
    expect(dictationHints('en', [])).toContain('tomorrow');
  });

  it('drops empty and repeated entries, whatever the case', () => {
    const hints = dictationHints('fr', [' Awa ', 'awa', '', 'Demain']);
    expect(hints.filter(word => word.toLowerCase() === 'awa')).toEqual(['Awa']);
    expect(hints.filter(word => word.toLowerCase() === 'demain')).toHaveLength(1);
    expect(hints).not.toContain('');
  });

  it('never gives more than the limit', () => {
    const names = Array.from({ length: 100 }, (_, index) => `Personne ${index}`);
    const hints = dictationHints('fr', names);
    expect(hints).toHaveLength(MAX_DICTATION_HINTS);
    expect(hints[0]).toBe('Personne 0');
  });
});
```


## 8. Test final

| Contrôle | Résultat attendu |
|---|---|
| `npx jest` | tout passe, dont « joinDictation » et « dictationHints » |
| Saisie rapide : dire « Rappelle-moi demain… » puis, après une pause, « …d'appeler Awa à 18 heures » | toute la phrase est écrite, la pause ne coupe plus |
| Un prénom de ta liste Personnes | il est écrit comme dans la liste |
| Se taire 6 secondes | le micro s'éteint seul |
| Toucher le micro pendant l'écoute | elle s'arrête tout de suite |

## 9. Dépannage

| Symptôme | Cause | Remède |
|---|---|---|
| Ça coupe toujours à la pause | Android 12 ou moins | normal : l'écoute continue demande Android 13 ; dicter d'une traite |
| « Langue non disponible » | la langue hors ligne n'est pas téléchargée | accepter la fenêtre de téléchargement d'Android, puis réessayer |
| Le micro s'éteint trop tôt | 6 secondes de silence | parler sans longue pause ; ou changer `DICTATION_SILENCE_MS` |
| Toujours imprécis | le petit modèle du téléphone a ses limites | la voie suivante : Whisper sur le téléphone (à décider) |

## 10. Retour en arrière

`git checkout -- src/features/capture/use-dictation.ts`, supprimer les 2 fichiers nouveaux.

## 11. Lexique

| Mot | En une phrase |
|---|---|
| Reconnaissance sur l'appareil | le téléphone transforme la voix en texte lui-même, sans internet |
| Écoute continue (segmentée) | Android rend la phrase par morceaux au lieu de s'arrêter au premier silence |
| Indices (biasing strings) | une liste de mots que le moteur préfère quand il hésite entre deux mots qui sonnent pareil |
| Minuterie | un `setTimeout` qu'on relance à chaque mot entendu, et qui arrête l'écoute s'il va jusqu'au bout |
| Whisper | un modèle de reconnaissance vocale très précis, utilisé par ChatGPT ; il existe en version pour téléphone |

## 12. Et après

1. APK et essai sur le téléphone (la dictée ne se teste pas dans le navigateur).
2. Si c'est encore trop imprécis : maquette de la voie Whisper sur le téléphone.
3. Sinon, la suite prévue : traduire le code en français.

## Compte rendu d'exécution (30 novembre 2026)

- Lu avant d'écrire : `use-dictation.ts`, ses trois usages (saisie rapide, champs, « Dicter tout »), les options de `expo-speech-recognition` 58.0.1 et leur code Android (`continuous` passe par une session segmentée et `contextualStrings` par `EXTRA_BIASING_STRINGS`, à partir d'Android 13).
- Appliquée à partir des blocs de cette fiche (`appliquer-fiche-048.js`), rejouée sur une copie à l'état de la fiche 047 : identique (3 fichiers).
- Tests : `Test Suites: 115 passed`, `Tests: 2407 passed` ; tsc et eslint sans erreur.
- **Pas vérifié sur le téléphone** : la dictée demande le vrai micro et le moteur d'Android. Les morceaux bout à bout et les indices sont vérifiés par 5 tests. Rien n'est encore enregistré dans git.
