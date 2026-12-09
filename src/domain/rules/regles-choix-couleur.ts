/**
 * Le choix d'une couleur et la courte liste des thèmes (fiches 050 à 052). Pur : testé seul.
 *
 * - Le choix travaille en HSV (teinte, saturation, valeur), comme celui des éditeurs de code : une
 *   teinte (la barre, 0 à 359), et dans le carré une saturation (de gauche à droite) et une valeur
 *   (de bas en haut). Le code '#RRGGBB' suit.
 * - `lisibiliteDe` dit ce que Junix a fait à une couleur de l'utilisateur pour garder les textes lisibles.
 * - `themesRapides` choisit les 3 thèmes montrés sur la page des réglages ; les autres s'ouvrent avec « + ».
 */

import {
  IDS_THEMES,
  pastilleDepuisHex,
  type ChoixCouleurs,
  type BibliothequeCouleurs,
  type IdTheme,
  type ThemePerso,
  type CouleurHex,
} from '../../constants/themes-couleurs';

export interface Hsv {
  /** 0 à 359. */
  readonly h: number;
  /** 0 à 1. */
  readonly s: number;
  /** 0 à 1. */
  readonly v: number;
}

const borner = (valeur: number, min: number, max: number) => Math.min(max, Math.max(min, valeur));

export function hsvVersHex({ h, s, v }: Hsv): CouleurHex {
  const teinte = ((h % 360) + 360) % 360;
  const saturation = borner(s, 0, 1);
  const clarte = borner(v, 0, 1);
  const canal = (n: number) => {
    const k = (n + teinte / 60) % 6;
    return clarte - clarte * saturation * Math.max(0, Math.min(k, 4 - k, 1));
  };
  const versHex = (x: number) => Math.round(x * 255).toString(16).padStart(2, '0');
  return `#${versHex(canal(5))}${versHex(canal(3))}${versHex(canal(1))}`.toUpperCase() as CouleurHex;
}

export function hexVersHsv(hex: CouleurHex): Hsv {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  let h = 0;
  if (delta) {
    if (max === r) h = ((g - b) / delta) % 6;
    else if (max === g) h = (b - r) / delta + 2;
    else h = (r - g) / delta + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return { h: h % 360, s: max ? delta / max : 0, v: max };
}

/** La couleur pure d'une teinte, pour le fond du carré. */
export function couleurTeinte(h: number): CouleurHex {
  return hsvVersHex({ h, s: 1, v: 1 });
}

export type Lisibilite = 'keptAsIs' | 'darkened' | 'lightened' | 'both';

/** Ce que Junix change pour garder lisibles les textes de cette couleur, en clair et en sombre. */
export function lisibiliteDe(hex: CouleurHex): Lisibilite {
  const pastille = pastilleDepuisHex(hex);
  const assombrie = pastille.light.defaut !== hex;
  const eclaircie = pastille.dark.defaut !== hex;
  if (assombrie && eclaircie) return 'both';
  if (assombrie) return 'darkened';
  if (eclaircie) return 'lightened';
  return 'keptAsIs';
}

export type ThemeRapide = { sorte: 'junix'; id: IdTheme } | { sorte: 'mine'; theme: ThemePerso };

/** Combien de thèmes la page des réglages montre avant « + ». */
export const NOMBRE_THEMES_RAPIDES = 3;
/** Les thèmes montrés d'abord quand l'actuel n'est pas parmi eux. */
const ORDRE_RAPIDE: readonly IdTheme[] = ['junix', 'ruby', 'ocean', 'forest'];

/**
 * Les 3 thèmes de la page des réglages : l'actuel d'abord (un thème de Junix ou de l'utilisateur),
 * puis Junix, Rubis, Océan… ; et combien d'autres « + » ouvre.
 */
export function themesRapides(choix: ChoixCouleurs, bibliotheque: BibliothequeCouleurs): { montres: ThemeRapide[]; enPlus: number } {
  const montres: ThemeRapide[] = [];
  const perso = bibliotheque.themes.find(theme => theme.id === choix.theme);
  if (perso) montres.push({ sorte: 'mine', theme: perso });
  else if (IDS_THEMES.includes(choix.theme as IdTheme)) montres.push({ sorte: 'junix', id: choix.theme as IdTheme });
  for (const id of ORDRE_RAPIDE) {
    if (montres.length >= NOMBRE_THEMES_RAPIDES) break;
    if (!montres.some(element => element.sorte === 'junix' && element.id === id)) montres.push({ sorte: 'junix', id });
  }
  const total = IDS_THEMES.length + bibliotheque.themes.length;
  return { montres, enPlus: total - montres.length };
}
