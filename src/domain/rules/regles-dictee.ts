/**
 * La précision de la dictée (fiche 048). La reconnaissance du téléphone reste le moteur (la voix
 * ne quitte jamais le téléphone), mais elle est mieux utilisée :
 * - elle écoute sans s'arrêter à la première pause, et les morceaux entendus sont mis bout à bout ;
 * - on lui dit les mots qu'attend Junix (jours, heures, « rappelle-moi », les noms des proches),
 *   pour qu'elle les préfère à un mot qui sonne pareil.
 * Pure : testée seule. Les clés fr et en sont les codes des langues : elles restent.
 */

import type { LangueAppli } from './regles-langue';

/** Sans nouveau mot pendant ce temps, l'écoute s'arrête d'elle-même (le micro ne reste jamais ouvert). */
export const DICTEE_SILENCE_MS = 6000;
/** Android prend une courte liste d'indices ; au-delà, les autres sont laissés. */
export const MAX_INDICES_DICTEE = 60;

/** Les mots de la saisie rapide et des formulaires, que la reconnaissance doit préférer. */
const MOTS_APPLI: Record<LangueAppli, readonly string[]> = {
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
 * Les indices donnés à la reconnaissance : les noms des proches d'abord (les mots qu'elle devine
 * le moins), puis ceux de l'appli ; ni entrée vide ni répétée, au plus MAX_INDICES_DICTEE.
 */
export function indicesDictee(language: LangueAppli, noms: readonly string[]): string[] {
  const vus = new Set<string>();
  const indices: string[] = [];
  for (const brut of [...noms, ...MOTS_APPLI[language]]) {
    const mot = brut.trim();
    const cle = mot.toLocaleLowerCase();
    if (!mot || vus.has(cle)) continue;
    vus.add(cle);
    indices.push(mot);
    if (indices.length === MAX_INDICES_DICTEE) break;
  }
  return indices;
}

/**
 * Ce qui a été entendu depuis l'ouverture du micro : les morceaux finis bout à bout, puis celui
 * encore en cours. Les espaces sont rangés : rien n'est collé ni doublé.
 */
export function joindreDictee(finis: readonly string[], enCours: string): string {
  return [...finis, enCours]
    .map(morceau => morceau.trim())
    .filter(Boolean)
    .join(' ');
}
