/**
 * Les réglages du fond d'ambiance animé.
 * Référence : docs/ambient/BRIEF-fond-ambient-junix-pulse.md
 */

import type { MouvementHalo } from '@/domain/rules/mouvement-ambiance';

/** Un seul interrupteur : `false` laisse le fond uni du thème, sans halo ni animation. */
export const AMBIANCE_ACTIVE = true;

export const AMBIANCE_FONDU_THEME_MS = 600;
export const AMBIANCE_FONDU_APPARITION_MS = 600;

/** Sous cette mémoire vive, le téléphone ne dessine que AMBIANCE_HALOS_PETIT_TELEPHONE halos. */
export const AMBIANCE_MEMOIRE_PETIT_TELEPHONE = 3 * 1024 * 1024 * 1024;
export const AMBIANCE_HALOS_PETIT_TELEPHONE = 2;

/** Le plus long pas de l'horloge de l'animation : une image lente ne fait jamais sauter les halos. */
export const AMBIANCE_PAS_MAX_MS = 100;

/**
 * Le rayon du dégradé, en % de la taille du halo. Il atteint les coins du carré, comme le
 * `radial-gradient(circle, ...)` CSS de la référence : les arrêts ci-dessous donnent le même rendu.
 */
export const AMBIANCE_RAYON_DEGRADE = 70.71;
export const AMBIANCE_ARRETS_DEGRADE = [
  { offset: 0, opacite: 1 },
  { offset: 0.38, opacite: 0.45 },
  { offset: 0.68, opacite: 0 },
] as const;

export type ModeAmbiance = 'light' | 'dark';

export interface ReglageHalo {
  readonly id: string;
  readonly couleur: Readonly<Record<ModeAmbiance, string>>;
  readonly opacite: Readonly<Record<ModeAmbiance, number>>;
  /** Diamètre, en % de la largeur de l'écran. */
  readonly taillePourcent: number;
  /** Centre, en % de l'écran. */
  readonly centre: { readonly x: number; readonly y: number };
  readonly mouvement: MouvementHalo;
}

/** Rangés par importance : les petits téléphones gardent les premiers. */
export const HALOS_AMBIANCE: readonly ReglageHalo[] = [
  {
    id: 'violet',
    couleur: { light: '#A78BFA', dark: '#8B3DF0' },
    opacite: { light: 0.5, dark: 0.62 },
    taillePourcent: 78,
    centre: { x: 18, y: 20 },
    mouvement: {
      dureeMs: 24000,
      avanceMs: 0,
      etapes: [
        { instant: 0, x: 0, y: 0, echelle: 1 },
        { instant: 0.33, x: 14, y: 8, echelle: 1.12 },
        { instant: 0.66, x: -6, y: 14, echelle: 0.94 },
        { instant: 1, x: 0, y: 0, echelle: 1 },
      ],
    },
  },
  {
    id: 'cyan',
    couleur: { light: '#67E8F9', dark: '#0AE8F0' },
    opacite: { light: 0.45, dark: 0.5 },
    taillePourcent: 68,
    centre: { x: 86, y: 36 },
    mouvement: {
      dureeMs: 28000,
      avanceMs: 9000,
      etapes: [
        { instant: 0, x: 0, y: 0, echelle: 1 },
        { instant: 0.33, x: -12, y: 10, echelle: 0.92 },
        { instant: 0.66, x: 6, y: -12, echelle: 1.1 },
        { instant: 1, x: 0, y: 0, echelle: 1 },
      ],
    },
  },
  {
    id: 'blue',
    couleur: { light: '#93A8FB', dark: '#5E7BF2' },
    opacite: { light: 0.4, dark: 0.48 },
    taillePourcent: 64,
    centre: { x: 28, y: 76 },
    mouvement: {
      dureeMs: 32000,
      avanceMs: 17000,
      etapes: [
        { instant: 0, x: 0, y: 0, echelle: 1 },
        { instant: 0.33, x: 12, y: -10, echelle: 1.1 },
        { instant: 0.66, x: -8, y: -4, echelle: 0.95 },
        { instant: 1, x: 0, y: 0, echelle: 1 },
      ],
    },
  },
  {
    id: 'soft-violet',
    couleur: { light: '#C4B5FD', dark: '#6D28D9' },
    opacite: { light: 0.35, dark: 0.45 },
    taillePourcent: 50,
    centre: { x: 84, y: 90 },
    mouvement: {
      dureeMs: 20000,
      avanceMs: 5000,
      etapes: [
        { instant: 0, x: 0, y: 0, echelle: 1 },
        { instant: 0.5, x: -14, y: -12, echelle: 1.15 },
        { instant: 1, x: 0, y: 0, echelle: 1 },
      ],
    },
  },
];
