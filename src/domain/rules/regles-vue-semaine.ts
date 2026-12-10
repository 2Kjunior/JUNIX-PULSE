/**
 * La vue Semaine du Planning (étude 001, 16.12 ; fiche 047) : le zoom, où défiler pour
 * « Maintenant » ou pour un élément, et les éléments de la bande « Cette semaine ». Pur : les
 * tailles de l'écran et des éléments sont données par l'appelant.
 */

/** Un niveau de zoom : la largeur d'un jour et la hauteur d'une heure. 0 est « Semaine entière ». */
export interface ZoomSemaine {
  /** null : les 7 jours tiennent dans la largeur de la grille. */
  largeurJour: number | null;
  hauteurHeure: number;
}

export const NIVEAUX_ZOOM_SEMAINE: readonly ZoomSemaine[] = [
  { largeurJour: null, hauteurHeure: 48 },
  { largeurJour: 96, hauteurHeure: 64 },
  // La taille d'avant (fiche 028) : deux GlowCards côte à côte restent lisibles
  { largeurJour: 128, hauteurHeure: 88 },
  { largeurJour: 176, hauteurHeure: 112 },
];

/** Le niveau sur lequel s'ouvre la grille : la taille d'avant. */
export const ZOOM_SEMAINE_DEFAUT = 2;
/** « Semaine entière ». */
export const ZOOM_SEMAINE_ENTIERE = 0;

/** Un pincement écarté de tant (ou plus) zoome d'un niveau ; resserré de tant, dézoome d'un niveau. */
export const PINCEMENT_AGRANDIR = 1.15;
export const PINCEMENT_REDUIRE = 0.87;

export function bornerZoom(niveau: number): number {
  return Math.max(0, Math.min(NIVEAUX_ZOOM_SEMAINE.length - 1, niveau));
}

/** Le niveau après un pincement de cette échelle (1 = pas de changement). */
export function zoomApresPincement(niveau: number, echelle: number): number {
  if (echelle >= PINCEMENT_AGRANDIR) return bornerZoom(niveau + 1);
  if (echelle <= PINCEMENT_REDUIRE) return bornerZoom(niveau - 1);
  return niveau;
}

/** La largeur d'un jour et la hauteur d'une heure à ce niveau, pour une grille de cette largeur (la partie des jours). */
export function taillesSemaine(niveau: number, largeurZoneJours: number, nombreJours = 7): { largeurJour: number; hauteurHeure: number } {
  const zoom = NIVEAUX_ZOOM_SEMAINE[bornerZoom(niveau)];
  const ajuste = Math.max(32, Math.floor(largeurZoneJours / nombreJours));
  return { largeurJour: zoom.largeurJour ?? ajuste, hauteurHeure: zoom.hauteurHeure };
}

/**
 * Où défiler pour qu'un jour et une heure soient en vue : le jour centré quand il peut l'être,
 * l'heure au tiers de la hauteur visible. Jamais sous 0 ni au-delà de la fin.
 */
export function cibleDefilement({
  indexJour,
  minutes,
  heureDebut,
  largeurJour,
  hauteurHeure,
  nombreJours = 7,
  heuresTotal,
  visible,
}: {
  indexJour: number;
  minutes: number;
  heureDebut: number;
  largeurJour: number;
  hauteurHeure: number;
  nombreJours?: number;
  heuresTotal: number;
  /** La partie visible de la zone des jours. */
  visible: { width: number; height: number };
}): { x: number; y: number } {
  const maxX = Math.max(0, nombreJours * largeurJour - visible.width);
  const maxY = Math.max(0, heuresTotal * hauteurHeure - visible.height);
  const x = indexJour * largeurJour - (visible.width - largeurJour) / 2;
  const y = ((minutes - heureDebut * 60) / 60) * hauteurHeure - visible.height / 3;
  return { x: Math.round(Math.max(0, Math.min(maxX, x))), y: Math.round(Math.max(0, Math.min(maxY, y))) };
}

export interface ElementBandeSemaine {
  id: string;
  label: string;
  /** Index de son jour dans la semaine montrée (0 à 6). */
  indexJour: number;
  /** Minutes depuis minuit. */
  minutes: number;
  startTime: string;
}

/**
 * Les éléments de la bande « Cette semaine » : dans l'ordre de la semaine, par jour puis par
 * heure ; dans la semaine en cours, seulement ce qui reste à venir (depuis l'heure en cours). Au
 * plus `limite`. Les éléments rendus gardent tout ce qu'on leur a donné en plus (par exemple leur
 * sorte, pour l'icône de leur pastille).
 */
export function elementsBandeSemaine<T extends ElementBandeSemaine>(
  elements: readonly T[],
  { indexAujourdhui, minutesMaintenant, limite = 12 }: { indexAujourdhui: number | null; minutesMaintenant: number; limite?: number }
): T[] {
  return elements
    .filter(element => indexAujourdhui === null || element.indexJour > indexAujourdhui || (element.indexJour === indexAujourdhui && element.minutes >= minutesMaintenant - 59))
    .slice()
    .sort((a, b) => a.indexJour - b.indexJour || a.minutes - b.minutes)
    .slice(0, limite);
}
