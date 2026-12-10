/**
 * « Tout dicter » dans les formulaires de création (fiches 013 et 014) : une phrase dite remplit et
 * touche chaque champ dont elle parle, et le titre ne garde que ce qui n'a pas été compris.
 * Elle reprend l'analyse de la capture rapide (regles-capture) pour le jour, l'heure, la personne,
 * l'action et la répétition, et ajoute : la priorité, l'échéance, le temps pour le faire, « à
 * confirmer », les notes, et pour un moment son lieu et sa fin. Pur : testé seul.
 */

import { format } from 'date-fns';

import type { SorteAction, Personne, PrioriteRappel } from '../entities';
import { lireCapture, type LangueCapture } from './regles-capture';

/** Un moment sans fin dite dure une heure. */
export const MOMENT_MINUTES_DEFAUT = 60;
/** Les choix de « Temps pour le faire » dans le formulaire ; un temps dit prend le plus proche. */
export const CHOIX_DUREE_TACHE: readonly number[] = [15, 30, 45, 60, 120];

export type RecurrenceFormulaire = 'DAILY' | 'WEEKLY' | 'MONTHLY';

export interface RemplissageAFaire {
  title: string;
  /** 'AAAA-MM-JJ', ou undefined quand aucun jour n'est dit et que rien ne sonne. */
  jour?: string;
  alerte: boolean;
  horaire: { hour: number; minute: number };
  priority: PrioriteRappel;
  actionType: SorteAction;
  personId?: string;
  recurrence?: RecurrenceFormulaire;
  aConfirmer: boolean;
  dueDate?: string;
  estimatedMinutes?: number;
  notes?: string;
}

export interface RemplissageMoment {
  title: string;
  debut: Date;
  fin: Date;
  lieu?: string;
  personId?: string;
  notes?: string;
}

interface Trouve<T> {
  valeur: T;
  /** Les mots de la phrase d'où il vient, retirés du titre. */
  brut: string;
}

/** Le début et la fin d'un mot, lettres accentuées comprises (\b ne les connaît pas). */
const DEBUT_MOT = String.raw`(?:^|[\s,;])`;
const FIN_MOT = String.raw`(?=$|[\s,.;!?])`;

/** Une heure du jour est dite : « 18h », « 8:30 », « 7pm », « ce soir », « dans 2 heures »… */
const HEURE_DITE =
  /\b\d{1,2}\s*(?:h|:)\s*\d{0,2}(?!\d)|\b\d{1,2}\s*(?:am|pm)\b|(?:^|\s)(?:ce soir|ce matin|cet après-midi|à midi|a midi|tonight|this morning|this evening|at noon)(?=$|[\s,.;!?])|\b(?:dans|in)\s+\d+\s*(?:minutes?|mins?|heures?|h|hours?)\b/i;

/** Aujourd'hui est dit : « Aujourd'hui » est donc choisi même sans alerte. */
const MOTS_AUJOURDHUI = /(?:^|\s)(?:aujourd'hui|aujourd’hui|ce soir|ce matin|cet après-midi|today|tonight)(?=$|[\s,.;!?])/i;

/** Des mots qui peuvent appartenir à une date ; une suite d'entre eux n'est une date qu'avec une ancre ci-dessous. */
const MOT_DATE =
  /^(?:le|la|du|de|des|ce|cette|on|the|of|prochain|prochaine|matin|soir|après-midi|morning|evening|afternoon|demain|après-demain|apres-demain|aujourd'hui|aujourd’hui|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|janvier|février|fevrier|mars|avril|mai|juin|juillet|août|aout|septembre|octobre|novembre|décembre|decembre|semaine|mois|fin|\d{1,2}(?:er)?|\d{1,2}\/\d{1,2}(?:\/\d{2,4})?|\d{4}|next|tomorrow|today|week|month|end|monday|tuesday|wednesday|thursday|friday|saturday|sunday|january|february|march|april|may|june|july|august|september|october|november|december|\d{1,2}(?:st|nd|rd|th))$/i;
const ANCRE_DATE =
  /^(?:demain|après-demain|apres-demain|aujourd'hui|aujourd’hui|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|janvier|février|fevrier|mars|avril|mai|juin|juillet|août|aout|septembre|octobre|novembre|décembre|decembre|semaine|mois|\d{1,2}\/\d{1,2}(?:\/\d{2,4})?|tomorrow|today|week|month|monday|tuesday|wednesday|thursday|friday|saturday|sunday|january|february|march|april|june|july|august|september|october|november|december)$/i;

/** Où s'arrête un lieu : un jour, une heure, une durée, ou un signe de ponctuation. */
const FIN_LIEU = String.raw`(?=\s+(?:demain|après-demain|apres-demain|aujourd|ce\s+(?:soir|matin|midi|week)|cet\s|cette\s|le\s+\d|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|à\s+\d|a\s+\d|vers\s+\d|de\s+\d|pendant|durant|jusqu|dans\s+\d|tous|toutes|tomorrow|today|tonight|this\s|on\s|at\s+\d|from\s+\d|for\s+\d|until|next|every|in\s+\d|monday|tuesday|wednesday|thursday|friday|saturday|sunday)|\s*[,.;!?]|\s*$)`;

const MOTIFS_LIEU: readonly RegExp[] = [
  new RegExp(String.raw`\b(chez\s+[^,.;!?]+?)` + FIN_LIEU, 'i'),
  new RegExp(String.raw`(?:^|\s)(?:à|a)\s+((?:la\s+|l['’])[^\d,.;!?][^,.;!?]*?)` + FIN_LIEU, 'i'),
  new RegExp(String.raw`(?:^|\s)((?:au|aux)\s+[^\d,.;!?][^,.;!?]*?)` + FIN_LIEU, 'i'),
  new RegExp(String.raw`\bat\s+(?!noon\b|midnight\b|night\b)((?:the\s+)?[^\d,.;!?][^,.;!?]*?)` + FIN_LIEU, 'i'),
];

/** Essayés dans cet ordre : « pas urgent » est basse avant qu'« urgent » soit urgente, « assez urgent » est haute. */
const MOTIFS_PRIORITE: readonly [PrioriteRappel, RegExp][] = [
  ['LOW', new RegExp(DEBUT_MOT + String.raw`(pas\s+(?:très\s+|trop\s+|si\s+)?(?:urgente?|pressée?|importante?)|priorité\s+(?:basse|faible)|(?:basse|faible)\s+priorité|quand\s+j['’]ai\s+le\s+temps|not\s+urgent|low\s+priority|no\s+rush)` + FIN_MOT, 'i')],
  ['HIGH', new RegExp(DEBUT_MOT + String.raw`(assez\s+urgente?|priorité\s+(?:haute|élevée)|haute\s+priorité|high\s+priority)` + FIN_MOT, 'i')],
  ['URGENT', new RegExp(DEBUT_MOT + String.raw`((?:(?:situation|c['’]est)\s+)?(?:(?:très|tres)\s+)*urgente?|urgentissime|critique|priorité\s+(?:max(?:imale|imum)?|absolue)|(?:top|max(?:imum)?)\s+priority|very\s+urgent|asap)` + FIN_MOT, 'i')],
  ['HIGH', new RegExp(DEBUT_MOT + String.raw`(importante?)` + FIN_MOT, 'i')],
];

const MOTIF_NOTES = new RegExp(DEBUT_MOT + String.raw`(?:note|notes|remarque|précision|precision)(?:\s*:\s*|\s+que\s+)(.+)$`, 'i');
const MOT_ECHEANCE = new RegExp(DEBUT_MOT + String.raw`(?:au\s+plus\s+tard|avant|deadline|échéance|echeance|due|before|by)\s+`, 'gi');
const MOTIF_DUREE_TACHE = new RegExp(
  DEBUT_MOT +
    String.raw`(?:(?:ça|ca|cela)\s+)?(?:me\s+)?(?:prend(?:ra)?|durée(?:\s+de)?|duree(?:\s+de)?|it\s+takes|takes)\s+(?:environ\s+|about\s+|around\s+)?(\d+)\s*(h|heures?|hours?|min|mins|minutes?)\s*(\d{2})?` +
    FIN_MOT,
  'i'
);
const MOTIF_CONFIRMER = new RegExp(
  DEBUT_MOT + String.raw`(à\s+confirmer|a\s+confirmer|insiste|insister|relance(?:-moi)?|jusqu['’]à\s+ce\s+que\s+je\s+confirme|keep\s+reminding(?:\s+me)?|until\s+i\s+confirm|insist)` + FIN_MOT,
  'i'
);
const MOTS_REPETITION = new RegExp(DEBUT_MOT + String.raw`(?:tous\s+les|toutes\s+les|chaque|every)\s+\S+(?:\s+(?:matins?|soirs?|jours?|semaines?|mois))?` + FIN_MOT, 'gi');
const MOTS_DUREE = /\b(?:pendant|durant|for)\s+\d+\s*(?:h|heures?|hours?|hrs?|min|mins|minutes?)\s*\d{0,2}/gi;
const MOTS_JUSQUA = /\b(?:jusqu['’]?\s*(?:à|a)|until)\s+\d{1,2}(?:\s*(?:h|:)\s*\d{0,2}|\s*(?:am|pm))?/gi;
const MOTS_HEURE: readonly RegExp[] = [
  /(?:^|\s)(?:(?:à|a|vers|at|around)\s+)?\d{1,2}\s*(?:h|:)\s*\d{0,2}(?!\d)/gi,
  /(?:^|\s)(?:at\s+)?\d{1,2}\s*(?:am|pm)\b/gi,
  /(?:^|\s)(?:ce\s+soir|ce\s+matin|cet\s+après-midi|à\s+midi|a\s+midi|tonight|this\s+morning|this\s+evening|at\s+noon)(?=$|[\s,.;!?])/gi,
  /(?:^|\s)(?:dans|in)\s+\d+\s*(?:minutes?|mins?|heures?|h|hours?|jours?|days?|semaines?|weeks?)(?=$|[\s,.;!?])/gi,
];
const LIENS_FINAUX = /[\s,;:–-]+(?:le|la|les|à|a|au|aux|et|de|du|pour|on|at|the|and|in|of|avec)?[\s,;:.!?–-]*$/i;

function majuscule(texte: string): string {
  return texte.charAt(0).toUpperCase() + texte.slice(1);
}

function trouverLieu(phrase: string): Trouve<string> | undefined {
  for (const motif of MOTIFS_LIEU) {
    const trouve = motif.exec(phrase);
    const lieu = trouve?.[1]?.trim();
    if (trouve && lieu) return { valeur: majuscule(lieu), brut: trouve[0] };
  }
  return undefined;
}

/** Le lieu dit dans une phrase, avec une majuscule, ou undefined. */
export function lieuDe(phrase: string): string | undefined {
  return trouverLieu(phrase)?.valeur;
}

/** La priorité dite, ou undefined : le formulaire garde alors Normale. */
export function prioriteDe(phrase: string): Trouve<PrioriteRappel> | undefined {
  for (const [valeur, motif] of MOTIFS_PRIORITE) {
    const trouve = motif.exec(phrase);
    if (trouve) return { valeur, brut: trouve[0] };
  }
  return undefined;
}

function notesDe(phrase: string): Trouve<string> | undefined {
  const trouve = MOTIF_NOTES.exec(phrase);
  const notes = trouve?.[1]?.trim();
  return trouve && notes ? { valeur: majuscule(notes), brut: trouve[0] } : undefined;
}

function dureeTacheDe(phrase: string): Trouve<number> | undefined {
  const trouve = MOTIF_DUREE_TACHE.exec(phrase);
  if (!trouve) return undefined;
  const quantite = Number(trouve[1]);
  const minutes = trouve[2].toLowerCase().startsWith('h') ? quantite * 60 + Number(trouve[3] ?? 0) : quantite;
  if (minutes <= 0) return undefined;
  const plusProche = CHOIX_DUREE_TACHE.reduce((meilleur, choix) => (Math.abs(choix - minutes) < Math.abs(meilleur - minutes) ? choix : meilleur));
  return { valeur: plusProche, brut: trouve[0] };
}

function confirmerDe(phrase: string): Trouve<boolean> | undefined {
  const trouve = MOTIF_CONFIRMER.exec(phrase);
  return trouve ? { valeur: true, brut: trouve[0] } : undefined;
}

/** « avant vendredi », « au plus tard le 12 décembre », « due tomorrow » : une échéance, quand ce qui suit est une date. */
function echeanceDe(phrase: string, maintenant: Date, language: LangueCapture): Trouve<string> | undefined {
  for (const trouve of phrase.matchAll(MOT_ECHEANCE)) {
    const reste = phrase.slice((trouve.index ?? 0) + trouve[0].length).split(/\s+/);
    const pris: string[] = [];
    for (const mot of reste) {
      const nu = mot.replace(/[,.;!?]+$/, '');
      if (!MOT_DATE.test(nu)) break;
      pris.push(mot);
      if (nu !== mot) break;
    }
    if (!pris.some(mot => ANCRE_DATE.test(mot.replace(/[,.;!?]+$/, '')))) continue;
    const expression = pris.join(' ').replace(/[,.;!?]+$/, '');
    const jourLimite = format(lireCapture(expression, [], maintenant, language).dateVisee, 'yyyy-MM-dd');
    if (jourLimite !== format(maintenant, 'yyyy-MM-dd') || MOTS_AUJOURDHUI.test(expression)) {
      return { valeur: jourLimite, brut: trouve[0] + pris.join(' ') };
    }
  }
  return undefined;
}

/** La fin d'un moment : une durée ou une heure de fin dite, sinon une heure après le début. */
export function finDe(phrase: string, debut: Date): Date {
  const minuscules = phrase.toLowerCase();
  const duree = /\b(?:pendant|durant|for)\s+(\d+)\s*(h|heures?|hours?|hrs?|min|mins|minutes?)\s*(\d{1,2})?\b/.exec(minuscules);
  if (duree) {
    const quantite = Number(duree[1]);
    const minutes = duree[2].startsWith('h') ? quantite * 60 + Number(duree[3] ?? 0) : quantite;
    if (minutes > 0) return new Date(debut.getTime() + minutes * 60000);
  }
  const jusquaFr = /\bjusqu['’]?\s*(?:à|a)\s+(\d{1,2})\s*(?:h|:)\s*(\d{2})?/.exec(minuscules);
  const jusquaEn = /\buntil\s+(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\b/.exec(minuscules);
  const jusqua = jusquaFr ?? jusquaEn;
  if (jusqua) {
    let hour = Number(jusqua[1]);
    if (jusquaEn && jusqua === jusquaEn && jusqua[3] === 'pm' && hour < 12) hour += 12;
    const fin = new Date(debut);
    fin.setHours(hour, Number(jusqua[2] ?? 0), 0, 0);
    if (fin > debut) return fin;
  }
  return new Date(debut.getTime() + MOMENT_MINUTES_DEFAUT * 60000);
}

/** Retire les suites de mots de date qui tiennent une vraie date (« le lundi 30 novembre », « demain »). */
function sansDates(texte: string): string {
  const gardes: string[] = [];
  let suite: string[] = [];
  let ancre = false;
  const vider = () => {
    if (!ancre) gardes.push(...suite);
    suite = [];
    ancre = false;
  };
  for (const mot of texte.split(/\s+/).filter(Boolean)) {
    const nu = mot.replace(/[,.;!?]+$/, '');
    if (MOT_DATE.test(nu)) {
      suite.push(mot);
      if (ANCRE_DATE.test(nu)) ancre = true;
      if (nu !== mot) vider();
    } else {
      vider();
      gardes.push(mot);
    }
  }
  vider();
  return gardes.join(' ');
}

/**
 * Un jour est vraiment dit : un nom de jour ou de mois, « demain », « le 12 », « dans 3 jours »,
 * aujourd'hui. La capture rapide propose demain d'elle-même une fois 9:00 passé : ce n'est pas un jour dit.
 */
function ditUnJour(texte: string): boolean {
  if (MOTS_AUJOURDHUI.test(texte) || /(?:^|\s)(?:le|on|the)\s+\d{1,2}(?:er|st|nd|rd|th)?(?=$|[\s,.;!?])/i.test(texte)) return true;
  if (/(?:^|\s)(?:dans|in)\s+\d+\s*(?:jours?|days?|semaines?|weeks?|mois|months?)(?=$|[\s,.;!?])/i.test(texte)) return true;
  return texte.split(/\s+/).some(mot => ANCRE_DATE.test(mot.replace(/[,.;!?]+$/, '')));
}

/** Le titre : la phrase sans ce qui a été compris ; toute la phrase s'il ne reste rien. */
export function titreSans(phrase: string, compris: readonly string[], extra: readonly RegExp[] = []): string {
  let texte = ` ${phrase} `;
  for (const brut of compris) if (brut) texte = texte.replace(brut, ' ');
  for (const motif of [MOTS_REPETITION, ...extra, ...MOTS_HEURE]) texte = texte.replace(motif, ' ');
  texte = sansDates(texte.replace(/\s+/g, ' '));
  let precedent = '';
  while (precedent !== texte) {
    precedent = texte;
    texte = texte.replace(LIENS_FINAUX, '').replace(/^[\s,;:.!?–-]+/, '');
  }
  return texte ? majuscule(texte) : phrase.trim();
}

function recurrenceFormulaire(type?: string): RecurrenceFormulaire | undefined {
  return type === 'DAILY' || type === 'WEEKLY' || type === 'MONTHLY' ? type : undefined;
}

function horlogeDe(horaire: string): { hour: number; minute: number } {
  const [hour, minute] = horaire.split(':').map(Number);
  return { hour: hour || 0, minute: minute || 0 };
}

function sans(phrase: string, parties: readonly (Trouve<unknown> | undefined)[]): string {
  return parties.reduce((texte, partie) => (partie ? texte.replace(partie.brut, ' ') : texte), phrase);
}

export function aFaireDepuisPhrase(
  phrase: string,
  personnes: readonly Personne[],
  maintenant: Date,
  language: LangueCapture = 'fr'
): RemplissageAFaire {
  const notes = notesDe(phrase);
  const deadline = echeanceDe(sans(phrase, [notes]), maintenant, language);
  const duree = dureeTacheDe(phrase);
  // Le jour, l'heure et la répétition sont lus sans l'échéance, la durée et les notes
  const reste = sans(phrase, [notes, deadline, duree]);
  const lu = lireCapture(reste, [...personnes], maintenant, language);
  const recurrence = recurrenceFormulaire(lu.recurrence?.type);
  const alerte = HEURE_DITE.test(reste) || Boolean(recurrence);
  const jour = format(lu.dateVisee, 'yyyy-MM-dd');
  const jourDit = ditUnJour(reste);
  const priority = prioriteDe(reste);
  const aConfirmer = confirmerDe(reste);
  return {
    title: titreSans(phrase, [notes, deadline, duree, priority, aConfirmer].map(partie => partie?.brut ?? '')),
    jour: alerte || jourDit ? jour : undefined,
    alerte,
    horaire: horlogeDe(lu.heureVisee),
    priority: priority?.valeur ?? 'NORMAL',
    actionType: lu.actionType,
    personId: lu.personneVisee?.id,
    recurrence,
    aConfirmer: Boolean(aConfirmer),
    dueDate: deadline?.valeur,
    estimatedMinutes: duree?.valeur,
    notes: notes?.valeur,
  };
}

export function momentDepuisPhrase(
  phrase: string,
  personnes: readonly Personne[],
  maintenant: Date,
  language: LangueCapture = 'fr'
): RemplissageMoment {
  const notes = notesDe(phrase);
  const lieu = trouverLieu(sans(phrase, [notes]));
  // Le début est lu sans la durée (« pendant 2h » n'est pas 02:00) et sans les notes
  const reste = sans(phrase, [notes]).replace(MOTS_DUREE, ' ').replace(MOTS_JUSQUA, ' ');
  const lu = lireCapture(reste, [...personnes], maintenant, language);
  const { hour, minute } = horlogeDe(lu.heureVisee);
  const debut = new Date(lu.dateVisee);
  debut.setHours(hour, minute, 0, 0);
  return {
    title: titreSans(phrase, [notes?.brut ?? '', lieu?.brut ?? '', prioriteDe(phrase)?.brut ?? ''], [MOTS_DUREE, MOTS_JUSQUA]),
    debut,
    fin: finDe(sans(phrase, [notes]), debut),
    lieu: lieu?.valeur,
    personId: lu.personneVisee?.id,
    notes: notes?.valeur,
  };
}

// ─── Le formulaire unique (fiche 063) ─────────────────────────────────────────────────────

/** Les quatre réponses à « Quand ? » (étude 002, section 8). */
export type ReponseQuand = 'none' | 'day' | 'time' | 'range';

/**
 * La réponse à « Quand ? » que dit une phrase : une fin ou une durée dite (« pendant 2h »,
 * « jusqu'à 23h ») donne « De … à … », une heure donne « À une heure », un jour ou une répétition
 * donne « Un jour », sinon « Pas de date ». Les deux analyses (à faire, moment) restent jusqu'à la
 * fiche 074 : celle-ci choisit laquelle remplit le formulaire.
 */
export function quandDepuisPhrase(phrase: string): ReponseQuand {
  const reste = sans(phrase, [notesDe(phrase)]);
  if (new RegExp(MOTS_DUREE.source, 'i').test(reste) || new RegExp(MOTS_JUSQUA.source, 'i').test(reste)) return 'range';
  const sansTemps = sans(reste, [dureeTacheDe(reste)]);
  if (HEURE_DITE.test(sansTemps)) return 'time';
  if (ditUnJour(sansTemps) || new RegExp(MOTS_REPETITION.source, 'i').test(sansTemps)) return 'day';
  return 'none';
}
