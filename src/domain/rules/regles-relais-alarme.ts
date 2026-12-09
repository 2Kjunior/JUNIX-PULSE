/**
 * Les notifications que reprend l'alarme de Junix (étude 001, 16.9 ; fiche 034) : sur Android, avec
 * le module, tout ce qui est au niveau Alarme sonne jusqu'à un geste ; le reste reste une
 * notification ordinaire. Pur : les trois services de synchro le lisent, les tests le vérifient.
 */
import { translate } from '../../i18n/translate';
import type { LangueAppli } from './regles-langue';
import type { NiveauNotif } from './regles-niveau-notif';
import { SOUNDS, type SoundChoice } from './sound-rules';

/** Ce que reçoit Android pour une alarme (la même forme que NativeAlarm du module, qui lit ces noms). */
export interface RelaisAlarme {
  id: string;
  at: number;
  title: string;
  body: string;
  sound: string;
  url: string;
  stopLabel: string;
  snoozeLabel: string;
  missedTitle: string;
  channelName: string;
  /** Ce que c'est, sur la page de l'alarme (fiche 035). */
  kindLabel: string;
  openLabel: string;
  /** Un son du téléphone, sonné d'abord ; `sound` est le filet de sécurité (fiche 037). */
  soundUri: string;
  /** « Terminer », et le lien qui termine la chose ; '' pour un moment, qui n'a rien à terminer (fiche 039). */
  doneLabel: string;
  doneUrl: string;
}

/** Le lien qui termine une chose depuis son alarme : junixpulse://alarm-done?type=reminder&id=… (fiche 039). */
export function lienFinAlarme(sorte: SorteAlarme, idElement: string | undefined): string {
  if (!idElement || sorte === 'moment') return '';
  return `junixpulse://alarm-done?type=${sorte}&id=${encodeURIComponent(idElement)}`;
}

/** Ce qui sonne, pour la page de l'alarme. */
export type SorteAlarme = 'reminder' | 'task' | 'moment' | 'habit';

/** Les notifications prévues qui sonnent en alarme, et celles qui restent des notifications. */
export function separerAlarmes<T extends { level: NiveauNotif }>(
  prevues: readonly T[],
  alarmesNatives: boolean
): { alarmes: T[]; notifications: T[] } {
  if (!alarmesNatives) return { alarmes: [], notifications: [...prevues] };
  return {
    alarmes: prevues.filter(element => element.level === 'alarm'),
    notifications: prevues.filter(element => element.level !== 'alarm'),
  };
}

/** Le lien qui ouvre une chose dans l'appli depuis l'alarme : junixpulse://reminders/… */
export function lienAlarme(route: string | null): string {
  return route ? `junixpulse:/${route.startsWith('/') ? route : `/${route}`}` : '';
}

/** Une notification prévue, en alarme, dans la langue de la personne. */
export function alarmeDe(
  element: { identifier: string; title: string; body: string; scheduledAt: Date },
  son: SoundChoice,
  route: string | null,
  language: LangueAppli,
  sorte: SorteAlarme = 'reminder',
  uriSon = '',
  idElement?: string
): RelaisAlarme {
  const lienFin = lienFinAlarme(sorte, idElement);
  return {
    id: element.identifier,
    at: element.scheduledAt.getTime(),
    title: element.title,
    body: element.body,
    sound: son === 'none' ? '' : SOUNDS[son].file,
    url: lienAlarme(route),
    stopLabel: translate(language, 'alarm.stop'),
    snoozeLabel: translate(language, 'alarm.snooze'),
    missedTitle: translate(language, 'alarm.missed'),
    channelName: translate(language, 'alarm.channel'),
    kindLabel: translate(language, `alarm.kind.${sorte}`),
    openLabel: translate(language, 'alarm.open'),
    soundUri: uriSon,
    doneLabel: lienFin ? translate(language, 'alarm.done') : '',
    doneUrl: lienFin,
  };
}
