/**
 * Palettes sombre et claire pour Junix Pulse.
 *
 * Chaque palette contient toutes les couleurs qu'utilisent les écrans, par rôle (fond, texte,
 * couleur principale…). La palette claire suit la crème #FBF7F2 et le violet #6B46C1 ;
 * useTheme choisit la palette du moment, aux couleurs du thème (colorer).
 *
 * CONTRAT PÉDAGOGIQUE :
 * - Toute valeur ici doit avoir un commentaire de contraste si elle concerne du texte.
 * - Les valeurs rgba servent à l'effet verre et aux bordures translucides.
 * - Les priorités ont des clés en MAJUSCULES : ce sont les valeurs rangées des rappels (elles restent).
 * - Les clés `todo` et `moment` de `famille` sont les noms des deux familles (ils restent).
 */

import { pastillePour, type CouleursTheme } from './themes-couleurs';
import { melangerHex, avecOpacite } from '@/utils/couleur';

// ─── La forme ────────────────────────────────────────────────────────────────
// On décrit d'abord la forme de la palette, puis on la remplit deux fois (sombre, claire).

export interface PaletteTheme {
  /** Mode effectif — utile pour les branches conditionnelles dans les composants. */
  readonly mode: 'light' | 'dark';

  // ── Surfaces (fonds hiérarchiques) ──────────────────────────────────────
  readonly surface: {
    readonly base: string;
    readonly bas: string;
    readonly conteneur: string;
    readonly haut: string;
    readonly tresHaut: string;
  };

  // ── Textes / icônes sur surface ─────────────────────────────────────────
  readonly texte: {
    readonly principal: string;   // titres, corps principal
    readonly variante: string;   // sous-titres, métadonnées
    readonly inactif: string;  // contrôles disponibles non sélectionnés
    readonly desactive: string;  // états désactivés
  };

  // ── Contours ────────────────────────────────────────────────────────────
  readonly contour: {
    readonly defaut: string;
    readonly variante: string;
  };

  // ── Accent primaire (violet) ────────────────────────────────────────────
  readonly principal: {
    readonly defaut: string;
    readonly conteneur: string;
    readonly texteSur: string;
    readonly texteSurConteneur: string;
  };

  // ── Accent tertiaire (cyan / teal) ──────────────────────────────────────
  readonly tertiaire: {
    readonly defaut: string;
    readonly conteneur: string;
    readonly texteSur: string;
    readonly texteSurConteneur: string;
  };

  // ── Familles (fiche 042) : la couleur de « À faire » et de « Moment » ──
  readonly famille: {
    readonly todo: string;
    readonly moment: string;
    /** « Ce qui sonne » (fiche 061) : facultative ; absente, les rappels prennent `todo`. */
    readonly sonne?: string;
  };

  // ── Erreur ──────────────────────────────────────────────────────────────
  readonly erreur: {
    readonly defaut: string;
    readonly conteneur: string;
    readonly texteSur: string;
    readonly texteSurConteneur: string;
  };

  // ── Succès ──────────────────────────────────────────────────────────────
  readonly succes: {
    readonly defaut: string;
    readonly conteneur: string;
    readonly texteSurConteneur: string;
  };

  // ── Priorités (rappels + tâches) ────────────────────────────────────────
  readonly priorite: {
    readonly URGENT: string;
    readonly HIGH: string;
    readonly NORMAL: string;
    readonly LOW: string;
  };

  // ── Dégradé des boutons principaux ─────────────────────────────────────
  readonly degrade: {
    readonly principal: readonly [string, string];
    /** Boutons principaux en verre vif, assez denses pour un texte blanc ≥ 4,5:1. */
    readonly verrePrincipal: readonly [string, string];
  };

  // ── La carte lumineuse (GlowCard) ───────────────────────────────────────
  readonly carteLumineuse: {
    readonly fond: string;
    readonly lueurCoinActive: boolean;
    readonly refletHautActif: boolean;
    readonly haloActif: boolean;
    readonly opaciteBordureNeutre: number;
  };

  // ── Effet verre ─────────────────────────────────────────────────────────
  readonly verre: {
    readonly carte: {
      readonly backgroundColor: string;
      readonly borderColor: string;
    };
    /** Boutons, puces et badges posés sur le fond. Pas d'elevation Android : elle se voit à travers. */
    readonly controle: {
      readonly backgroundColor: string;
      readonly borderColor: string;
    };
    /** Fond d'une puce ou d'un bouton sélectionné. */
    readonly controleActif: string;
    /** Plus dense que les cartes : du contenu défile dessous, sans flou sur Android. */
    readonly navigation: {
      readonly backgroundColor: string;
      readonly borderColor: string;
    };
  };

  // ── Ombres ──────────────────────────────────────────────────────────────
  readonly ombre: {
    readonly couleur: string;
    readonly opacitePetite: number;
    readonly opaciteMoyenne: number;
  };

  // ── Barre d'état du téléphone ───────────────────────────────────────────
  readonly styleBarreEtat: 'light' | 'dark';
}

// ─── Palette sombre ──────────────────────────────────────────────────────────
// Les couleurs sombres de Junix, telles qu'au premier jour.

export const paletteSombre: PaletteTheme = {
  mode: 'dark',

  surface: {
    base: '#141317',
    bas: '#1C1B1F',
    conteneur: '#211F23',
    haut: '#2B292D',
    tresHaut: '#363438',
  },

  texte: {
    principal: '#E6E1E7',   // contraste 13.2:1 sur #141317
    variante: '#CAC4D0',   // contraste 9.8:1 sur #141317
    inactif: '#CAC4D0',  // contraste 9.6:1 sur #211F23 (onglets disponibles)
    desactive: '#6B6572',  // contraste 3.5:1 sur #141317 (décoratif uniquement)
  },

  contour: {
    defaut: '#948F9A',
    variante: '#49454F',
  },

  principal: {
    defaut: '#D0BCFF',
    conteneur: '#4A3780',
    texteSur: '#381E72',
    texteSurConteneur: '#E9DDFF',
  },

  tertiaire: {
    defaut: '#7BD0FF',
    conteneur: '#004C6D',
    texteSur: '#003549',
    texteSurConteneur: '#C3E7FF',
  },

  famille: {
    todo: '#7BD0FF',
    moment: '#F5B942',
  },

  erreur: {
    defaut: '#FFB4AB',
    conteneur: '#93000A',
    texteSur: '#690005',
    texteSurConteneur: '#FFDAD6',
  },

  succes: {
    defaut: '#6DD58C',
    conteneur: '#0A3818',
    texteSurConteneur: '#C8FAD6',
  },

  priorite: {
    URGENT: '#FFB4AB',
    HIGH: '#FFB86C',
    NORMAL: '#7BD0FF',
    LOW: '#E6E1E7',
  },

  degrade: {
    principal: ['#7C3AED', '#6D28D9'], // ajusté WCAG 2.2 AA (contraste ≥ 4.5:1 avec texte blanc)
    verrePrincipal: ['rgba(124, 58, 237, 0.90)', 'rgba(79, 70, 229, 0.84)'],
  },

  carteLumineuse: {
    fond: '#14141E',
    lueurCoinActive: true,
    refletHautActif: true,
    haloActif: true,
    opaciteBordureNeutre: 0.07,
  },

  verre: {
    carte: {
      backgroundColor: 'rgba(30, 28, 46, 0.55)',
      borderColor: 'rgba(255, 255, 255, 0.16)',
    },
    controle: {
      backgroundColor: 'rgba(30, 28, 46, 0.45)',
      borderColor: 'rgba(255, 255, 255, 0.18)',
    },
    controleActif: 'rgba(208, 188, 255, 0.20)',
    navigation: {
      backgroundColor: 'rgba(24, 22, 38, 0.82)',
      borderColor: 'rgba(255, 255, 255, 0.18)',
    },
  },

  ombre: {
    couleur: '#000000',
    opacitePetite: 0.3,
    opaciteMoyenne: 0.4,
  },

  styleBarreEtat: 'light',
};

// ─── Palette claire ──────────────────────────────────────────────────────────
// Une crème chaleureuse, pas de blanc pur.
// Toutes les couleurs d'accent sont assombries pour garantir ≥ 4,5:1 sur la crème.

/**
 * Une palette aux couleurs d'un thème (fiche 042) : la couleur principale (boutons, liens, coches,
 * onglet actif, teinte des ombres), celle de « À faire » (l'accent tertiaire) et de « Moment ».
 * Les surfaces, les textes, le rouge d'« urgent » et le vert de « fait » ne changent pas.
 * Avec les couleurs de Junix, elle redonne la palette telle quelle.
 */
export function colorer(palette: PaletteTheme, couleurs: CouleursTheme): PaletteTheme {
  const mode = palette.mode;
  const principale = pastillePour(couleurs.primary);
  const principal = principale[mode];
  const todo = pastillePour(couleurs.todo)[mode];
  const moment = pastillePour(couleurs.moment)[mode];
  const verrePrincipal = principale.verrePrincipal ?? [avecOpacite(principale.dark.degrade[0], 0.9), avecOpacite(principale.dark.degrade[1], 0.84)];
  return {
    ...palette,
    principal: { defaut: principal.defaut, conteneur: principal.conteneur, texteSur: principal.texteSur, texteSurConteneur: principal.texteSurConteneur },
    tertiaire: { defaut: todo.defaut, conteneur: todo.conteneur, texteSur: todo.texteSur, texteSurConteneur: todo.texteSurConteneur },
    famille: {
      todo: todo.defaut,
      moment: moment.defaut,
      ...(couleurs.ringing ? { sonne: pastillePour(couleurs.ringing)[mode].defaut } : {}),
    },
    degrade: { principal: principal.degrade, verrePrincipal },
    verre: {
      ...palette.verre,
      controle:
        mode === 'light'
          ? { ...palette.verre.controle, borderColor: principale.bordureControle ?? avecOpacite(principale.light.texteSurConteneur, 0.16) }
          : palette.verre.controle,
      controleActif: avecOpacite(principal.defaut, mode === 'light' ? 0.16 : 0.2),
    },
    ombre: mode === 'light' ? { ...palette.ombre, couleur: avecOpacite(principal.defaut, 0.12) } : palette.ombre,
    ...(mode === 'dark' && couleurs.primary !== 'violet' ? sombreTeinte(palette, principale.halo.dark) : {}),
  };
}

/**
 * Les gris sombres légèrement teintés du thème (fiche 042), comme les applis Android
 * d'aujourd'hui : la page, les cartes, les barres, les lignes et les textes penchent de quelques
 * pour cent vers la couleur principale. Junix (violet) garde ses gris, qui penchent déjà vers le violet.
 */
function sombreTeinte(palette: PaletteTheme, teinte: string): Partial<PaletteTheme> {
  const teinter = (gris: string, part: number) => melangerHex(gris, teinte, part);
  const verreDe = (gris: string, alpha: number) => avecOpacite(teinter(gris, 0.14), alpha);
  return {
    surface: {
      base: teinter('#141414', 0.06),
      bas: teinter('#1C1C1C', 0.06),
      conteneur: teinter('#212121', 0.06),
      haut: teinter('#2B2B2B', 0.06),
      tresHaut: teinter('#363636', 0.06),
    },
    texte: {
      principal: teinter('#E4E4E4', 0.04),
      variante: teinter('#C8C8C8', 0.06),
      inactif: teinter('#C8C8C8', 0.06),
      desactive: teinter('#6B6B6B', 0.08),
    },
    contour: {
      defaut: teinter('#939393', 0.08),
      variante: teinter('#474747', 0.1),
    },
    carteLumineuse: { ...palette.carteLumineuse, fond: teinter('#141414', 0.06) },
    verre: {
      ...palette.verre,
      carte: { ...palette.verre.carte, backgroundColor: verreDe('#1E1E1E', 0.55) },
      controle: { ...palette.verre.controle, backgroundColor: verreDe('#1E1E1E', 0.45) },
      navigation: { ...palette.verre.navigation, backgroundColor: verreDe('#181818', 0.82) },
    },
  };
}

/**
 * Neutre (étude 001, 16.11 ; fiche 041) : des couleurs unies et douces, ni sombres ni ternes. Une
 * page gris-bleu, des cartes blanches à fine bordure, une barre du bas unie, ni lueur ni verre.
 * Les textes gardent les contrastes du thème clair (vérifiés sur #EEF1F5 et sur le blanc).
 */
export function neutreDe(claire: PaletteTheme): PaletteTheme {
  return {
    ...claire,
    surface: {
      base: '#EEF1F5',
      bas: '#F4F6F9',
      conteneur: '#FFFFFF',
      haut: '#F7F8FA',
      tresHaut: '#E9EDF2',
    },
    texte: {
      principal: '#26303B', // 12,0:1 sur #EEF1F5
      variante: '#5A6573', // 5,2:1 sur #EEF1F5
      inactif: '#5A6573',
      desactive: '#636D7B', // 4,6:1 sur #EEF1F5
    },
    contour: {
      defaut: '#636D7B',
      variante: '#D3D8E0',
    },
    degrade: {
      principal: [claire.principal.defaut, claire.principal.defaut],
      verrePrincipal: [claire.principal.defaut, claire.principal.defaut],
    },
    carteLumineuse: {
      fond: '#FFFFFF',
      lueurCoinActive: false,
      refletHautActif: false,
      haloActif: false,
      opaciteBordureNeutre: 0.16,
    },
    verre: {
      carte: { backgroundColor: '#FFFFFF', borderColor: '#D3D8E0' },
      controle: { backgroundColor: '#FFFFFF', borderColor: '#D3D8E0' },
      controleActif: claire.verre.controleActif,
      navigation: { backgroundColor: '#FFFFFF', borderColor: '#D3D8E0' },
    },
    ombre: {
      couleur: 'rgba(38, 48, 59, 0.10)',
      opacitePetite: 0.05,
      opaciteMoyenne: 0.08,
    },
  };
}

export const paletteClaire: PaletteTheme = {
  mode: 'light',

  surface: {
    base: '#FBF7F2',       // crème chaleureuse
    bas: '#F8F4EF',
    conteneur: '#F2EDE8',
    haut: '#EDE8E3',
    tresHaut: '#E7E2DD',
  },

  texte: {
    principal: '#1C1917',   // contraste 15.8:1 sur #FBF7F2
    variante: '#57534E',   // contraste 6.0:1 sur #FBF7F2
    inactif: '#57534E',  // contraste 6.5:1 sur #F2EDE8 (onglets disponibles)
    desactive: '#736D68',  // contraste 4.6:1 sur #FBF7F2 (conforme WCAG 2.2 AA strict ≥ 4.5:1)
  },

  contour: {
    defaut: '#736D68',   // contraste 4.6:1 sur #FBF7F2 (conforme WCAG 2.2 AA strict ≥ 4.5:1)
    variante: '#D6D3D1',
  },

  principal: {
    defaut: '#6B46C1',     // contraste 5.2:1 sur #FBF7F2
    conteneur: '#E9DDFF',
    texteSur: '#FFFFFF',
    texteSurConteneur: '#4A3780',
  },

  tertiaire: {
    defaut: '#0E7490',     // contraste 4.6:1 sur #FBF7F2
    conteneur: '#C3E7FF',
    texteSur: '#FFFFFF',
    texteSurConteneur: '#004C6D',
  },

  famille: {
    todo: '#0E7490',
    moment: '#A8500A', // 4,7:1 sur #F2EDE8 et sur le gris-bleu de Neutre (fiche 042)
  },

  erreur: {
    defaut: '#DC2626',     // contraste 4.6:1 sur #FBF7F2
    conteneur: '#FFDAD6',
    texteSur: '#FFFFFF',
    texteSurConteneur: '#93000A',
  },

  succes: {
    defaut: '#059669',     // contraste 4.5:1 sur #FBF7F2
    conteneur: '#C8FAD6',
    texteSurConteneur: '#0A3818',
  },

  priorite: {
    URGENT: '#DC2626',
    HIGH: '#D97706',
    NORMAL: '#0E7490',
    LOW: '#57534E',
  },

  degrade: {
    principal: ['#6B46C1', '#553C9A'],
    verrePrincipal: ['rgba(124, 58, 237, 0.90)', 'rgba(79, 70, 229, 0.84)'],
  },

  carteLumineuse: {
    fond: '#F2EDE8',
    lueurCoinActive: false,  // D-13 : désactivé (blanc sur blanc)
    refletHautActif: false, // D-13 : désactivé
    haloActif: false,
    opaciteBordureNeutre: 0.12,
  },

  verre: {
    carte: {
      backgroundColor: 'rgba(255, 255, 255, 0.55)',
      borderColor: 'rgba(255, 255, 255, 0.75)',
    },
    controle: {
      backgroundColor: 'rgba(255, 255, 255, 0.50)',
      borderColor: 'rgba(76, 52, 120, 0.16)',
    },
    controleActif: 'rgba(107, 70, 193, 0.16)',
    navigation: {
      backgroundColor: 'rgba(255, 255, 255, 0.82)',
      borderColor: 'rgba(255, 255, 255, 0.80)',
    },
  },

  ombre: {
    couleur: 'rgba(107, 70, 193, 0.12)', // violet teinté, pas noir
    opacitePetite: 0.08,
    opaciteMoyenne: 0.12,
  },

  styleBarreEtat: 'dark',
};
