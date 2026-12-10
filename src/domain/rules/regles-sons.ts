/**
 * Les sons de Junix (étude 001, 6-D et 16.7 ; fiche 031) : lequel sonne pour une notification.
 *
 * Chaque niveau a son son, choisi dans les réglages : discret (Léger, ou aucun), normal (Pulse,
 * Cristal, Goutte, Léger) et alarme (Alarme, Réveil, Aube, Marche). Un moment garde le son de son
 * ton quand les réglages le disent (allumé au début) : Festif pour un anniversaire ou une fête au
 * niveau normal, Sobre pour un deuil ou une cérémonie, discret ou normal. Une alarme garde toujours
 * le sien. Le son des notifications coupé, rien ne sonne.
 *
 * Pur : les écrans et les services le lisent, les tests vérifient chaque cas. Un nouveau son, c'est
 * une ligne dans SONS (et son fichier dans assets/sounds, fait par scripts/sons/composer-sons.js).
 */
import type { NiveauNotif } from './regles-niveau-notif';
import type { TonMoment } from './regles-sortes-moments';

export const IDS_SONS = ['pulse', 'soft', 'festive', 'sober', 'alarm', 'wake', 'crystal', 'drop', 'dawn', 'march'] as const;
export type IdSon = (typeof IDS_SONS)[number];
/** Ce qui sonne : un son, ou rien. */
export type ChoixSon = IdSon | 'none';

export interface DefinitionSon {
  id: IdSon;
  /** Le fichier dans assets/sounds, et sous Android son nom dans res/raw (sans extension). */
  fichier: string;
  /** Son nom dans les réglages : sound.<id>. */
  cleLibelle: `sound.${IdSon}`;
  /** Il se répète sans couture (les alarmes, pour l'alarme qui continue de sonner, 9-B). */
  boucle: boolean;
}

export const SONS: Readonly<Record<IdSon, DefinitionSon>> = {
  pulse: { id: 'pulse', fichier: 'junix_pulse_notification', cleLibelle: 'sound.pulse', boucle: false },
  soft: { id: 'soft', fichier: 'junix_soft', cleLibelle: 'sound.soft', boucle: false },
  festive: { id: 'festive', fichier: 'junix_festive', cleLibelle: 'sound.festive', boucle: false },
  sober: { id: 'sober', fichier: 'junix_sober', cleLibelle: 'sound.sober', boucle: false },
  alarm: { id: 'alarm', fichier: 'junix_alarm', cleLibelle: 'sound.alarm', boucle: true },
  wake: { id: 'wake', fichier: 'junix_wake', cleLibelle: 'sound.wake', boucle: true },
  crystal: { id: 'crystal', fichier: 'junix_crystal', cleLibelle: 'sound.crystal', boucle: false },
  drop: { id: 'drop', fichier: 'junix_drop', cleLibelle: 'sound.drop', boucle: false },
  dawn: { id: 'dawn', fichier: 'junix_dawn', cleLibelle: 'sound.dawn', boucle: true },
  march: { id: 'march', fichier: 'junix_march', cleLibelle: 'sound.march', boucle: true },
};

/** Les sons que chaque niveau peut choisir, dans l'ordre où les réglages les montrent. */
export const CHOIX_SONS: Readonly<Record<NiveauNotif, readonly ChoixSon[]>> = {
  discreet: ['soft', 'none'],
  normal: ['pulse', 'crystal', 'drop', 'soft'],
  alarm: ['alarm', 'wake', 'dawn', 'march'],
};

/** Un son du téléphone (étude 16.10 ; fiches 037 et 039) : une musique du téléphone (une sonnerie, avant la 039). */
export interface SonTelephone {
  sorte: 'ringtone' | 'music';
  /** Son adresse sur le téléphone (content://…). */
  uri: string;
  /** Son nom, tel que le donne le téléphone (« Argon », « Mon titre »). */
  name: string;
}

export interface PrefsSons {
  discreet: ChoixSon;
  normal: ChoixSon;
  /** Le son de Junix des alarmes ; avec un son du téléphone, son filet de sécurité. */
  alarm: ChoixSon;
  /** Un moment festif ou sobre garde le son de son ton. */
  tonsMoments: boolean;
  /**
   * Le son du téléphone de chaque priorité, plutôt que le son de Junix (fiches 037 et 039) ; le son
   * de Junix du niveau reste son filet de sécurité.
   */
  sonsTelephone?: Partial<Record<NiveauNotif, SonTelephone>>;
}

/** La clé de chaque niveau dans le texte des réglages : « device » reste celle des alarmes (fiche 037). */
const CLES_TELEPHONE: Readonly<Record<NiveauNotif, string>> = {
  alarm: 'device',
  normal: 'device.normal',
  discreet: 'device.discreet',
};

export const PREFS_SONS_DEFAUT: Readonly<PrefsSons> = { discreet: 'soft', normal: 'pulse', alarm: 'alarm', tonsMoments: true };

/**
 * Les réglages lus depuis leur texte (« discreet=soft;normal=pulse;alarm=wake;tones=1 »). Une
 * valeur absente, inconnue ou non permise pour son niveau garde son défaut : de vieux réglages se
 * lisent toujours. Les mots du texte (discreet, tones, device…) restent : ils sont rangés.
 */
export function prefsSonsDe(texte: string | null | undefined): PrefsSons {
  const prefs: PrefsSons = { ...PREFS_SONS_DEFAUT };
  for (const paire of (texte ?? '').split(';')) {
    const [cle, valeur] = paire.split('=').map(partie => partie.trim());
    if (cle === 'tones') prefs.tonsMoments = valeur !== '0';
    else if (cle.startsWith('device')) {
      const level = (Object.keys(CLES_TELEPHONE) as NiveauNotif[]).find(chaque => CLES_TELEPHONE[chaque] === cle);
      const sonTel = sonTelephoneDe(valeur);
      if (level && sonTel) prefs.sonsTelephone = { ...prefs.sonsTelephone, [level]: sonTel };
    }
    else if (cle === 'discreet' || cle === 'normal' || cle === 'alarm') {
      if ((CHOIX_SONS[cle] as readonly string[]).includes(valeur)) prefs[cle] = valeur as ChoixSon;
    }
  }
  return prefs;
}

export function textePrefsSons(prefs: PrefsSons): string {
  const sonsTelephone = (['alarm', 'normal', 'discreet'] as const)
    .map(level => {
      const sonTel = prefs.sonsTelephone?.[level];
      return sonTel ? `;${CLES_TELEPHONE[level]}=${sonTel.sorte}|${encodeURIComponent(sonTel.uri)}|${encodeURIComponent(sonTel.name)}` : '';
    })
    .join('');
  return `discreet=${prefs.discreet};normal=${prefs.normal};alarm=${prefs.alarm};tones=${prefs.tonsMoments ? 1 : 0}${sonsTelephone}`;
}

/** « ringtone|content%3A…|Argon » : un son du téléphone gardé dans les réglages ; tout autre texte, aucun. */
function sonTelephoneDe(texte: string | undefined): SonTelephone | undefined {
  const [sorte, uri, name] = (texte ?? '').split('|');
  if ((sorte !== 'ringtone' && sorte !== 'music') || !uri) return undefined;
  try {
    const adresse = decodeURIComponent(uri);
    if (!adresse.startsWith('content://')) return undefined;
    return { sorte, uri: adresse, name: decodeURIComponent(name ?? '') };
  } catch {
    return undefined;
  }
}

/**
 * Le son du téléphone avec lequel sonne une notification (fiches 037 et 039) : celui de son niveau,
 * le son allumé. Un moment qui garde le son de son ton (Festif, Sobre) le garde ; une alarme prend
 * toujours le sien. Sinon aucun, et le son de Junix sonne.
 */
export function sonTelephonePour({
  level,
  tone,
  prefs = PREFS_SONS_DEFAUT,
  sonActif = true,
}: {
  level: NiveauNotif;
  tone?: TonMoment;
  prefs?: PrefsSons;
  sonActif?: boolean;
}): SonTelephone | undefined {
  if (!sonActif) return undefined;
  if (level !== 'alarm' && prefs.tonsMoments && (tone === 'sober' || (level === 'normal' && tone === 'festive'))) return undefined;
  return prefs.sonsTelephone?.[level];
}

/** Une courte marque fixe d'une adresse, pour les noms des canaux et les données d'une notification. */
function marqueDe(uri: string): string {
  let empreinte = 5381;
  for (let i = 0; i < uri.length; i++) empreinte = ((empreinte << 5) + empreinte + uri.charCodeAt(i)) >>> 0;
  return empreinte.toString(36);
}

/** Ce qu'une notification garde de son son du téléphone : une nouvelle musique la prévoit de nouveau (fiche 039). */
export function cleSonTelephone(sonTel: SonTelephone): string {
  return `phone-${marqueDe(sonTel.uri)}`;
}

/**
 * Le canal d'Android qui sonne un son du téléphone à un niveau (fiche 039) : son son est fixé à sa
 * création, donc chaque musique a le sien ; Haute insiste sur le sien, comme les sons de Junix.
 */
export function idCanalTelephone(level: NiveauNotif, sonTel: SonTelephone, insists = false): string {
  return `junix-pulse-phone-${level}${insists && level === 'normal' ? '-insist' : ''}-${marqueDe(sonTel.uri)}-v1`;
}

/** Le son d'une notification : son niveau, le ton de son moment s'il y en a un, les réglages. */
export function sonPour({
  level,
  tone,
  prefs = PREFS_SONS_DEFAUT,
  sonActif = true,
}: {
  level: NiveauNotif;
  tone?: TonMoment;
  prefs?: PrefsSons;
  sonActif?: boolean;
}): ChoixSon {
  if (!sonActif) return 'none';
  if (level === 'alarm') return prefs.alarm;
  if (prefs.tonsMoments && tone === 'sober') return 'sober';
  if (level === 'normal' && prefs.tonsMoments && tone === 'festive') return 'festive';
  return prefs[level];
}

/**
 * Le canal Android d'un niveau et d'un son. Le son d'un canal ne peut plus changer une fois créé
 * (Android) : chaque paire a le sien. Sans son, les canaux qui existaient avant continuent de servir.
 */
export function idCanalSon(level: NiveauNotif, sound: ChoixSon, insists = false): string {
  if (sound === 'none') return level === 'discreet' ? 'junix-pulse-level-discreet-v1' : 'junix-pulse-reminders-silent-v1';
  // Haute (fiche 032) : le même son, une vibration plus longue ; seul le niveau normal insiste
  if (insists && level === 'normal') return `junix-pulse-sound-normal-${sound}-insist-v1`;
  return `junix-pulse-sound-${level}-${sound}-v1`;
}

/** Chaque paire de niveau et de son qu'une notification peut prendre, et celles qui insistent : les canaux à créer. */
export function canauxSons(): { level: NiveauNotif; sound: IdSon; insists?: boolean }[] {
  const paires: { level: NiveauNotif; sound: IdSon; insists?: boolean }[] = [];
  const ajouter = (level: NiveauNotif, sound: ChoixSon) => {
    if (sound !== 'none' && !paires.some(paire => paire.level === level && paire.sound === sound)) paires.push({ level, sound });
  };
  (Object.keys(CHOIX_SONS) as NiveauNotif[]).forEach(level => CHOIX_SONS[level].forEach(sound => ajouter(level, sound)));
  // Les tons des moments
  ajouter('discreet', 'sober');
  ajouter('normal', 'sober');
  ajouter('normal', 'festive');
  // Haute insiste au niveau normal, avec chaque son de ce niveau (fiche 032)
  for (const paire of paires.filter(element => element.level === 'normal')) paires.push({ ...paire, insists: true });
  return paires;
}
