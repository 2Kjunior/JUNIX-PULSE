/**
 * L'orbe A1, le logo de Junix Pulse, en nombres : la seule source de son dessin pour le logo de
 * l'appli (PulseLogo) et l'animation de lancement. Les dessins de assets/logo utilisent les mêmes
 * nombres. L'orbe est dessiné autour de (0, 0), dans un carré de 180 unités.
 */

export const ORBE_CADRE = '-90 -90 180 180';
export const ORBE_TAILLE_CADRE = 180;

/** L'anneau : son rayon et l'épaisseur de son trait. */
export const ORBE_ANNEAU = { rayon: 78, trait: 10 } as const;

/** Le tour de l'anneau, pour le dessiner petit à petit. */
export const ORBE_TOUR_ANNEAU = 2 * Math.PI * ORBE_ANNEAU.rayon;

/** Le liquide reste dans ce cercle, à l'intérieur de l'anneau. */
export const ORBE_RAYON_LIQUIDE = 62;

/** La ligne du battement de cœur qui traverse l'orbe. */
export const ORBE_TRACE_BATTEMENT = 'M-58 6 H-26 L-16 -26 L-2 34 L10 -6 L18 6 H58';

/** La longueur de la ligne du battement : ses six segments additionnés (223,3), arrondie au-dessus. */
export const ORBE_LONGUEUR_BATTEMENT = 224;
export const ORBE_TRAIT_BATTEMENT = 8;
export const ORBE_TRAIT_BORD_BATTEMENT = 15;

/** La surface du liquide : une vague de 80 unités de long et 12 de creux, à la hauteur 18. */
export const ORBE_VAGUE = { periode: 80, creux: 12, hauteurSurface: 18 } as const;

/** De combien le liquide descend pour se cacher sous l'anneau. */
export const ORBE_DESCENTE_CACHEE = 70;

export const ORBE_COULEURS = {
  anneauDebut: '#8B3DF0',
  anneauFin: '#0AE8F0',
  liquideDebut: '#B58BFF',
  liquideFin: '#7FE9F2',
} as const;

/** dark : pour un fond sombre, battement blanc. light : battement violet foncé, bordé de blanc. */
export type VarianteOrbe = 'dark' | 'light';

export const ORBE_VARIANTES: Record<VarianteOrbe, { battement: string; bordBattement: string | null; opaciteLiquide: number }> = {
  dark: { battement: '#FFFFFF', bordBattement: null, opaciteLiquide: 0.9 },
  light: { battement: '#3B2A78', bordBattement: '#FFFFFF', opaciteLiquide: 1 },
};

/**
 * Le contour du liquide. `descente` le fait descendre (0 = en place, ORBE_DESCENTE_CACHEE =
 * caché), `glissement` pousse la vague vers la droite (une période, 80, redonne la même forme).
 * À (0, 0), c'est le dessin du logo. Tourne aussi sur le fil des animations ('worklet').
 */
export function traceVagueOrbe(descente = 0, glissement = 0): string {
  'worklet';
  const moitie = ORBE_VAGUE.periode / 2;
  // La vague du logo commence à -70 : une période plus à gauche, elle couvre encore l'orbe une fois glissée de 80
  const x0 = glissement - 70 - ORBE_VAGUE.periode;
  const y = ORBE_VAGUE.hauteurSurface + descente;
  let d = `M${x0} ${y} Q${x0 + moitie / 2} ${y - ORBE_VAGUE.creux} ${x0 + moitie} ${y}`;
  for (let pas = 2; pas <= 8; pas += 1) d += ` T${x0 + moitie * pas} ${y}`;
  return `${d} V${80 + descente} H${x0} Z`;
}
