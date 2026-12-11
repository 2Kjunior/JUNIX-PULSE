/**
 * Règles métier pures pour le traitement du langage naturel (NLP)
 * de la Capture Rapide (Quick Capture), en français et en anglais.
 *
 * Ces fonctions sont déterministes, isolées de React Native et testables unitairement.
 * Corrige DEF-10 :
 * 1. "après-demain" évalué strictement avant "demain"
 * 2. Heure explicite (19h, 19:30) prioritaire sur les raccourcis flous ("soir", "midi", "matin")
 * 3. Bornes lexicales strictes pour l'heure (évite faux positif sur "chez Paul 2 personnes")
 * 4. Frontières de mots entiers pour la recherche de contacts (évite que "Marc" matche "Marcher")
 *
 * Comprend aussi : "dans 2 heures", "in 3 days", "la semaine prochaine", "le 12", "12/11",
 * "12 novembre", "tous les lundis", "every day"... et propose une tâche plutôt qu'un rappel
 * quand la phrase décrit une chose à faire sans heure.
 */

import { addDays, addHours, addMinutes, addMonths, nextDay, nextMonday, startOfDay, startOfMonth } from 'date-fns';
import { SorteAction, PrioriteRappel } from '../enums';
import { Personne, RegleRecurrence } from '../entities';

export type SorteCapture = 'reminder' | 'task';
export type LangueCapture = 'fr' | 'en';
export type RecurrenceCapture = Omit<RegleRecurrence, 'id'>;

export interface CaptureLue {
  titrePropre: string;
  actionType: SorteAction;
  personneVisee?: Personne;
  dateVisee: Date;
  heureVisee: string; // 'HH:mm'
  priority: PrioriteRappel;
  /** Une tâche quand le texte décrit une chose à faire sans heure, un rappel sinon. */
  sorte: SorteCapture;
  /** « tous les lundis », « every day »… : le rappel se répète. */
  recurrence?: RecurrenceCapture;
}

type JourSemaine = 0 | 1 | 2 | 3 | 4 | 5 | 6;

const JOURS_SEMAINE: readonly { motif: string; jour: JourSemaine }[] = [
  { motif: 'dimanches?|sundays?', jour: 0 },
  { motif: 'lundis?|mondays?', jour: 1 },
  { motif: 'mardis?|tuesdays?', jour: 2 },
  { motif: 'mercredis?|wednesdays?', jour: 3 },
  { motif: 'jeudis?|thursdays?', jour: 4 },
  { motif: 'vendredis?|fridays?', jour: 5 },
  { motif: 'samedis?|saturdays?', jour: 6 },
];

const MOIS: readonly { motif: string; mois: number }[] = [
  { motif: 'janvier|janv|january|jan', mois: 0 },
  { motif: 'f[ée]vrier|f[ée]vr|february|feb', mois: 1 },
  { motif: 'mars|march|mar', mois: 2 },
  { motif: 'avril|avr|april|apr', mois: 3 },
  { motif: 'mai|may', mois: 4 },
  { motif: 'juin|june|jun', mois: 5 },
  { motif: 'juillet|juil|july|jul', mois: 6 },
  { motif: 'ao[ûu]t|august|aug', mois: 7 },
  { motif: 'septembre|sept|september|sep', mois: 8 },
  { motif: 'octobre|oct|october', mois: 9 },
  { motif: 'novembre|nov|november', mois: 10 },
  { motif: 'd[ée]cembre|d[ée]c|december|dec', mois: 11 },
];

const MOTIF_MOIS = MOIS.map(mois => mois.motif).join('|');

function echapperRegex(texte: string): string {
  return texte.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Les lettres des mots français, accents compris : le \b de JavaScript voit « é » comme un
// séparateur, donc « café » ou « André » ne se trouvaient jamais avec lui
const LETTRES_MOT = 'A-Za-z0-9_À-ÖØ-öø-ÿŒœ';

function regexMots(motif: string, drapeaux = 'i'): RegExp {
  return new RegExp(`(?:^|[^${LETTRES_MOT}])(?:${motif})(?![${LETTRES_MOT}])`, drapeaux);
}

/** Le motif en mots entiers : ni précédé ni suivi d'une lettre, accentuée ou non. */
function contientMots(texte: string, motif: string): boolean {
  return regexMots(motif).test(texte);
}

/** Les groupes du premier résultat du motif en mots entiers, ou null. */
function trouverMots(texte: string, motif: string): RegExpMatchArray | null {
  return texte.match(regexMots(motif));
}

function versHeure(date: Date): string {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

function nombreDe(mot: string): number {
  if (/^(une?|an|a|one)$/i.test(mot)) return 1;
  return Number(mot);
}

function moisDe(mot: string): number | null {
  return MOIS.find(mois => new RegExp(`^(?:${mois.motif})$`, 'i').test(mot))?.mois ?? null;
}

/** Ce jour et ce mois, cette année, ou l'an prochain s'il est déjà passé. Null quand il n'existe pas. */
function dateAVenir(jour: number, mois: number, annee: number | null, maintenant: Date): Date | null {
  const date = new Date(annee ?? maintenant.getFullYear(), mois, jour);
  if (date.getMonth() !== mois || date.getDate() !== jour) return null;
  if (annee === null && date < startOfDay(maintenant)) date.setFullYear(date.getFullYear() + 1);
  return date;
}

function detecterAction(minuscules: string): SorteAction {
  if (contientMots(minuscules, 'appeler|rappeler|relancer|recontacter|t[ée]l[ée]phoner|coup de fil|call|call back|phone|ring|follow up')) {
    return 'CALL';
  }
  if (contientMots(minuscules, 'sms|message|[ée]crire un message|whatsapp|texter|text')) return 'MESSAGE';
  if (contientMots(minuscules, 'mail|e-?mail|courriel|envoyer un mail')) return 'EMAIL';
  if (contientMots(minuscules, 'caf[ée]|d[ée]jeuner|d[îi]ner|voir|rencontrer|rdv|coffee|lunch|dinner|meet|see')) {
    return 'MEET';
  }
  if (contientMots(minuscules, 'faire|acheter|pr[ée]parer|payer|ranger|nettoyer|buy|do|prepare|pay|clean|tidy')) {
    return 'TASK';
  }
  return 'NONE';
}

function detecterPersonne(brut: string, personnes: Personne[]): Personne | undefined {
  for (const personne of personnes) {
    const nomComplet = personne.displayName.trim();
    if (!nomComplet) continue;
    if (contientMots(brut, echapperRegex(nomComplet))) return personne;
    const prenom = nomComplet.split(/\s+/)[0];
    if (prenom && prenom.length >= 3 && contientMots(brut, echapperRegex(prenom))) return personne;
  }
  return undefined;
}

interface MomentDit {
  date: Date;
  dateExplicite: boolean;
  /** Un instant exact (« dans 2 heures ») : l'heure est connue aussi. */
  heure?: string;
}

/** « dans 2 heures », « in 30 min », « dans 3 jours », « in a week »… */
function momentRelatif(minuscules: string, maintenant: Date): MomentDit | null {
  const quantite = '(\\d+|une?|an|a|one)';
  const demiHeure = trouverMots(minuscules, "dans une demi[- ]heure|in half an hour");
  if (demiHeure) {
    const instant = addMinutes(maintenant, 30);
    return { date: startOfDay(instant), dateExplicite: true, heure: versHeure(instant) };
  }
  const minutes = trouverMots(minuscules, `(?:dans|in) ${quantite} ?(?:minutes?|mins?|mn)`);
  if (minutes) {
    const instant = addMinutes(maintenant, nombreDe(minutes[1]));
    return { date: startOfDay(instant), dateExplicite: true, heure: versHeure(instant) };
  }
  const heures = trouverMots(minuscules, `(?:dans|in) ${quantite} ?(?:heures?|hours?|hrs?|h)`);
  if (heures) {
    const instant = addHours(maintenant, nombreDe(heures[1]));
    return { date: startOfDay(instant), dateExplicite: true, heure: versHeure(instant) };
  }
  const days = trouverMots(minuscules, `(?:dans|in) ${quantite} ?(?:jours?|days?)`);
  if (days) return { date: addDays(startOfDay(maintenant), nombreDe(days[1])), dateExplicite: true };
  const semaines = trouverMots(minuscules, `(?:dans|in) ${quantite} ?(?:semaines?|weeks?)`);
  if (semaines) return { date: addDays(startOfDay(maintenant), 7 * nombreDe(semaines[1])), dateExplicite: true };
  if (contientMots(minuscules, 'la semaine prochaine|semaine prochaine|next week')) {
    return { date: nextMonday(startOfDay(maintenant)), dateExplicite: true };
  }
  if (contientMots(minuscules, 'le mois prochain|mois prochain|next month')) {
    return { date: addMonths(startOfMonth(maintenant), 1), dateExplicite: true };
  }
  return null;
}

/** « 12/11 », « 12/11/2026 », « 12 novembre », « november 12 », « le 12 », « on the 12th ». */
function dateCalendrier(minuscules: string, maintenant: Date, language: LangueCapture): Date | null {
  const numerique = minuscules.match(/(?:^|[^\d/:])(\d{1,2})\/(\d{1,2})(?:\/(\d{2}|\d{4}))?(?![\d/:])/);
  if (numerique) {
    const [premier, second] = [Number(numerique[1]), Number(numerique[2])];
    const [jour, mois] = language === 'en' ? [second, premier] : [premier, second];
    const annee = numerique[3] ? Number(numerique[3].length === 2 ? `20${numerique[3]}` : numerique[3]) : null;
    const date = dateAVenir(jour, mois - 1, annee, maintenant);
    if (date) return date;
  }
  const jourMois = trouverMots(minuscules, `(\\d{1,2})(?:er|st|nd|rd|th)? (${MOTIF_MOIS})\\.?`);
  if (jourMois) {
    const mois = moisDe(jourMois[2]);
    const date = mois === null ? null : dateAVenir(Number(jourMois[1]), mois, null, maintenant);
    if (date) return date;
  }
  const moisJour = trouverMots(minuscules, `(${MOTIF_MOIS})\\.? (\\d{1,2})(?:st|nd|rd|th)?`);
  if (moisJour) {
    const mois = moisDe(moisJour[1]);
    const date = mois === null ? null : dateAVenir(Number(moisJour[2]), mois, null, maintenant);
    if (date) return date;
  }
  const jourSeul = trouverMots(minuscules, '(?:le|on the) (\\d{1,2})(?:er|st|nd|rd|th)?');
  if (jourSeul) {
    const jour = Number(jourSeul[1]);
    for (let decalage = 0; decalage < 12; decalage++) {
      const mois = addMonths(startOfMonth(maintenant), decalage);
      const date = dateAVenir(jour, mois.getMonth(), mois.getFullYear(), maintenant);
      if (date && date >= startOfDay(maintenant)) return date;
    }
  }
  return null;
}

function jourNomme(minuscules: string, maintenant: Date, joursRepetes: boolean): MomentDit | null {
  // Règle 1 : après-demain en premier absolu car "après-demain" contient "demain"
  if (contientMots(minuscules, 'apr[èe]s[- ]demain|the day after tomorrow|day after tomorrow')) {
    return { date: addDays(startOfDay(maintenant), 2), dateExplicite: true };
  }
  if (contientMots(minuscules, 'demain|tomorrow')) return { date: addDays(startOfDay(maintenant), 1), dateExplicite: true };
  if (contientMots(minuscules, "aujourd'?hui|ce soir|ce matin|cet apr[èe]s[- ]midi|today|tonight|this (?:morning|afternoon|evening)")) {
    return { date: startOfDay(maintenant), dateExplicite: true };
  }
  // Les jours de « tous les lundis » sont la répétition, pas une date
  if (joursRepetes) return null;
  for (const { motif, jour } of JOURS_SEMAINE) {
    if (contientMots(minuscules, motif)) return { date: nextDay(startOfDay(maintenant), jour), dateExplicite: true };
  }
  return null;
}

/** Une heure donnée dans le texte : « 19h », « 19h30 », « 19:30 », « 6pm », « 6:30 pm », « noon ». */
function heureExplicite(minuscules: string): string | null {
  const meridiem = minuscules.match(/(?:^|[^\d:])(1[0-2]|0?[1-9])(?::([0-5][0-9]))? ?(am|pm)(?![a-z])/i);
  if (meridiem) {
    let heures = Number(meridiem[1]) % 12;
    if (meridiem[3].toLowerCase() === 'pm') heures += 12;
    return `${String(heures).padStart(2, '0')}:${meridiem[2] ?? '00'}`;
  }
  // Format 1 : 14h, 14h30, 9h, 9h15, et avec des espaces « 18 h », « 18 h 30 », « 18 heures » :
  // la dictée du téléphone écrit l'heure ainsi (fiche 064 b)
  const trouveH = minuscules.match(/\b([0-1]?[0-9]|2[0-3]) ?h(?:eures?)?(?: ?([0-5][0-9]))?\b/i);
  if (trouveH) return `${trouveH[1].padStart(2, '0')}:${(trouveH[2] || '00').padStart(2, '0')}`;
  // Format 2 : 14:30, 09:00, 9:30
  const trouveDeuxPoints = minuscules.match(/\b([0-1]?[0-9]|2[0-3]):([0-5][0-9])\b/);
  if (trouveDeuxPoints) return `${trouveDeuxPoints[1].padStart(2, '0')}:${trouveDeuxPoints[2]}`;
  if (contientMots(minuscules, 'noon')) return '12:00';
  if (contientMots(minuscules, 'minuit|midnight')) return '00:00';
  return null;
}

/** Raccourcis flous, appliqués UNIQUEMENT si aucune heure explicite n'a été saisie. */
function heureVague(minuscules: string): string | null {
  if (contientMots(minuscules, 'ce soir|soir|tonight|evening')) return '20:30';
  // Avant « midi », que contient « après-midi »
  if (contientMots(minuscules, 'apr[èe]s[- ]midi|aprem|afternoon')) return '15:00';
  if (contientMots(minuscules, 'midi')) return '12:00';
  if (contientMots(minuscules, 'ce matin|matin|morning')) return '08:30';
  return null;
}

const CHAQUE = '(?:tous les|toutes les|chaque|every|each)';

function detecterRecurrence(minuscules: string): RecurrenceCapture | undefined {
  const tousLesNJours = trouverMots(minuscules, `(?:tous les|every) (\\d+) (?:jours|days)`);
  if (tousLesNJours && Number(tousLesNJours[1]) > 0) return { type: 'DAILY', interval: Number(tousLesNJours[1]) };
  if (contientMots(minuscules, `${CHAQUE} (?:jours?|days?)|quotidiennement|daily`)) return { type: 'DAILY', interval: 1 };
  if (contientMots(minuscules, 'en semaine|on weekdays|every weekday|weekdays')) {
    return { type: 'WEEKLY', interval: 1, daysOfWeek: [1, 2, 3, 4, 5] };
  }
  if (contientMots(minuscules, `${CHAQUE} (?:${JOURS_SEMAINE.map(element => element.motif).join('|')})`)) {
    // Chaque jour nommé dans le texte : « tous les lundis et jeudis »
    const days = JOURS_SEMAINE.filter(element => contientMots(minuscules, element.motif)).map(element => element.jour);
    return { type: 'WEEKLY', interval: 1, daysOfWeek: days };
  }
  if (contientMots(minuscules, `${CHAQUE} (?:semaines?|weeks?)|weekly|hebdomadaire`)) return { type: 'WEEKLY', interval: 1 };
  if (contientMots(minuscules, `${CHAQUE} (?:mois|months?)|monthly|mensuel(?:lement)?`)) return { type: 'MONTHLY', interval: 1 };
  return undefined;
}

function aLHeure(date: Date, heure: string): Date {
  const [heures, minutes] = heure.split(':').map(Number);
  const instant = new Date(date);
  instant.setHours(heures, minutes, 0, 0);
  return instant;
}

/**
 * Analyse une saisie textuelle libre et extrait les intentions structurées.
 * Les deux langues sont lues à la fois ; `language` décide seulement comment se lit « 12/11 » (le
 * jour d'abord en français, le mois d'abord en anglais).
 */
export function lireCapture(
  saisie: string,
  personnes: Personne[] = [],
  maintenant: Date = new Date(),
  language: LangueCapture = 'fr'
): CaptureLue {
  const brut = saisie.trim();
  if (!brut) {
    return {
      titrePropre: '',
      actionType: 'NONE',
      dateVisee: startOfDay(maintenant),
      heureVisee: '09:00',
      priority: 'NORMAL',
      sorte: 'reminder',
    };
  }

  const minuscules = brut.toLowerCase();
  const actionType = detecterAction(minuscules);
  const personneVisee = detecterPersonne(brut, personnes);
  const recurrence = detecterRecurrence(minuscules);

  // La date : un moment relatif d'abord (« dans 2 heures » contient un « h » qui n'est pas une heure
  // du jour), puis une date du calendrier, puis un jour nommé
  const relatif = momentRelatif(minuscules, maintenant);
  const calendrier = relatif ? null : dateCalendrier(minuscules, maintenant, language);
  const moment: MomentDit =
    relatif ?? (calendrier ? { date: calendrier, dateExplicite: true } : jourNomme(minuscules, maintenant, !!recurrence?.daysOfWeek?.length)) ?? {
      date: startOfDay(maintenant),
      dateExplicite: false,
    };

  // La partie relative est laissée hors de la recherche de l'heure : « dans 2h » n'est pas 02:00
  const texteHeure = relatif ? minuscules.replace(/(?:dans|in) \S+ ?(?:heures?|hours?|hrs?|h|minutes?|mins?|mn)/i, ' ') : minuscules;
  const heureDonnee = moment.heure ?? heureExplicite(texteHeure);
  const heureVisee = heureDonnee ?? heureVague(minuscules) ?? '09:00';

  let priority: PrioriteRappel = 'NORMAL';
  if (contientMots(minuscules, 'urgente?|importante?|critique|asap|critical|important')) priority = 'URGENT';

  // Une chose à faire sans heure ni répétition est une tâche du jour, pas un rappel
  const sorte: SorteCapture = actionType === 'TASK' && !heureDonnee && !recurrence ? 'task' : 'reminder';

  let dateVisee = moment.date;
  if (recurrence?.type === 'WEEKLY' && recurrence.daysOfWeek?.length && !moment.dateExplicite) {
    // Le premier jour de la répétition, aujourd'hui compris tant que son heure est encore devant
    for (let decalage = 0; decalage < 8; decalage++) {
      const candidate = addDays(startOfDay(maintenant), decalage);
      if (recurrence.daysOfWeek.includes(candidate.getDay()) && aLHeure(candidate, heureVisee) > maintenant) {
        dateVisee = candidate;
        break;
      }
    }
  } else if (!moment.dateExplicite && sorte === 'reminder' && aLHeure(dateVisee, heureVisee) <= maintenant) {
    // Pas de jour donné et l'heure déjà passée aujourd'hui : la suivante, plutôt qu'une heure passée
    dateVisee = addDays(dateVisee, 1);
  }

  const joursHebdo =
    recurrence?.type === 'WEEKLY' && !recurrence.daysOfWeek?.length ? [dateVisee.getDay()] : recurrence?.daysOfWeek;
  const recurrenceComplete: RecurrenceCapture | undefined = recurrence && {
    ...recurrence,
    ...(recurrence.type === 'WEEKLY' ? { daysOfWeek: joursHebdo } : {}),
    ...(recurrence.type === 'MONTHLY' ? { dayOfMonth: dateVisee.getDate() } : {}),
  };

  return {
    titrePropre: brut,
    actionType,
    personneVisee,
    dateVisee,
    heureVisee,
    priority,
    sorte,
    recurrence: recurrenceComplete,
  };
}
