/**
 * L'heure d'une étape d'un moment (fiche 069). Une étape vit autour de son moment : la veille à
 * 18:00, une heure avant, au début, ou à une heure choisie qui ne dépasse jamais la fin.
 * L'heure n'est pas rangée en date : on garde le choix et, pour « choisie », l'écart en minutes
 * avec le début. Ainsi l'étape suit le moment quand on le déplace. Une étape d'un « à faire », qui n'a
 * pas d'heure, garde elle un jour et une heure à part (« date »). Pur.
 */

export type ModeHeureEtape = 'veille' | 'heureAvant' | 'debut' | 'choisie' | 'date';
/** Les quatre choix d'un moment ou d'un rappel ; « date » n'est que pour un « à faire ». */
export const MODES_HEURE_ETAPE: readonly Exclude<ModeHeureEtape, 'date'>[] = ['veille', 'heureAvant', 'debut', 'choisie'];
export const HEURE_VEILLE_ETAPE = 18;

export interface HeureEtape {
  mode: ModeHeureEtape;
  /** Pour « choisie » : les minutes après le début (négatif : avant). */
  ecart?: number;
  /** Pour « date » : le jour et l'heure, en ISO. */
  le?: string;
}

export interface BornesMoment {
  startAt: string;
  endAt: string;
}

const MINUTE = 60 * 1000;

function bornes(moment: BornesMoment): { debut: Date; fin: Date } {
  const debut = new Date(moment.startAt);
  const fin = new Date(moment.endAt);
  return { debut, fin: fin > debut ? fin : debut };
}

/** Quand l'étape sonne, ou null pour un moment dont la date ne se lit pas. */
export function instantEtape(heure: HeureEtape, moment?: BornesMoment): Date | null {
  if (heure.mode === 'date') {
    const le = new Date(heure.le ?? '');
    return Number.isNaN(le.getTime()) ? null : le;
  }
  if (!moment) return null;
  const { debut, fin } = bornes(moment);
  if (Number.isNaN(debut.getTime())) return null;
  switch (heure.mode) {
    case 'veille':
      return new Date(debut.getFullYear(), debut.getMonth(), debut.getDate() - 1, HEURE_VEILLE_ETAPE);
    case 'heureAvant':
      return new Date(debut.getTime() - 60 * MINUTE);
    case 'debut':
      return debut;
    case 'choisie':
      // Un moment raccourci : l'étape se cale sur sa nouvelle fin
      return new Date(Math.min(debut.getTime() + (heure.ecart ?? 0) * MINUTE, fin.getTime()));
  }
}

/** Les jours du moment (un seul, le plus souvent), à minuit. « Choisir… » ne sort pas d'eux. */
export function joursDuMoment(moment: BornesMoment): Date[] {
  const { debut, fin } = bornes(moment);
  const jours: Date[] = [];
  const jour = new Date(debut.getFullYear(), debut.getMonth(), debut.getDate());
  while (jour <= fin && jours.length < 31) {
    jours.push(new Date(jour));
    jour.setDate(jour.getDate() + 1);
  }
  return jours;
}

export type ChoixHeure = { ecart: number } | { erreur: 'illisible' | 'tropTard' };

/** Lit « 21:00 » (ou « 21h00 », « 2100 ») pour un jour du moment. Après la fin : refusé. */
export function ecartChoisi(texte: string, jour: Date, moment: BornesMoment): ChoixHeure {
  const trouve = /^(\d{1,2})\s*[:hH]?\s*(\d{2})$/.exec(texte.trim());
  if (!trouve || Number(trouve[1]) > 23 || Number(trouve[2]) > 59) return { erreur: 'illisible' };
  const { debut, fin } = bornes(moment);
  const instant = new Date(jour.getFullYear(), jour.getMonth(), jour.getDate(), Number(trouve[1]), Number(trouve[2]));
  if (instant > fin) return { erreur: 'tropTard' };
  return { ecart: Math.round((instant.getTime() - debut.getTime()) / MINUTE) };
}

/** Pendant le moment (début et fin compris) : l'étape reste dans sa carte. */
export function pendantLeMoment(instant: Date, moment: BornesMoment): boolean {
  const { debut, fin } = bornes(moment);
  return instant >= debut && instant <= fin;
}
