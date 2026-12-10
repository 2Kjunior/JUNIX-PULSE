/**
 * Les thèmes de couleurs (étude 001, 16.11 ; fiche 042).
 *
 * Un thème choisit trois des 14 couleurs ci-dessous : la couleur principale (boutons, liens,
 * coches, onglet actif, premier halo), celle de « À faire » et celle de « Moment ». L'utilisateur
 * peut ensuite changer chacune des trois. « Junix » redonne exactement les couleurs d'avant.
 *
 * Chaque couleur a une version claire (assez foncée pour 4,5:1 sur la crème, le blanc et le
 * gris-bleu) et une version sombre (assez claire pour 4,5:1 sur les surfaces sombres) : un test
 * vérifie les deux. Le rouge d'« urgent » et le vert de « fait » ne sont pas ici : leur couleur
 * est leur sens (le rubis de la fiche 049 est un cramoisi plus profond que le rouge d'urgence).
 * La fiche 049 ajoute 6 couleurs : rubis, marine, kaki et bronze (plus profondes et sobres),
 * magenta et lavande (plus douces et vives), et 3 thèmes : Rubis, Nuit et Orchidée.
 * Les fiches 051 et 052 ajoutent les couleurs de l'utilisateur (n'importe quel code, rendu
 * lisible par pastilleDepuisHex) et ses thèmes (un nom et trois couleurs), gardés dans une
 * BibliothequeCouleurs à part du choix.
 *
 * Les noms des propriétés rangées en JSON (ChoixCouleurs, CouleursTheme, ThemePerso,
 * BibliothequeCouleurs) restent en anglais : les réglages déjà enregistrés se relisent ainsi.
 */

import type { MessageKey } from '@/i18n';
import { rapportContraste, melangerHex } from '../utils/couleur';

export const IDS_PASTILLES = [
  'violet', 'blue', 'cyan', 'green', 'amber', 'coral', 'pink', 'slate',
  'ruby', 'navy', 'olive', 'bronze', 'magenta', 'lavender',
] as const;
export type IdPastille = (typeof IDS_PASTILLES)[number];

export interface TonPastille {
  /** La couleur elle-même : textes, icônes, bordures, coches. */
  readonly defaut: string;
  /** Un fond pâle (clair) ou profond (sombre) derrière son propre texte. */
  readonly conteneur: string;
  /** Le texte sur un bouton plein de cette couleur. */
  readonly texteSur: string;
  /** Le texte sur le conteneur. */
  readonly texteSurConteneur: string;
  /** Les boutons pleins : texte blanc à 4,5:1 sur les deux bouts du dégradé. */
  readonly degrade: readonly [string, string];
}

export interface Pastille {
  readonly id: IdPastille;
  readonly cleLibelle: MessageKey;
  readonly light: TonPastille;
  readonly dark: TonPastille;
  /** Le halo de cette couleur derrière les pages. */
  readonly halo: { readonly light: string; readonly dark: string };
  /** Un halo plus doux, pour le quatrième. */
  readonly haloDoux: { readonly light: string; readonly dark: string };
  /** Les boutons en verre, quand ils diffèrent du dégradé sombre à 0,90 et 0,84 (violet : comme avant). */
  readonly verrePrincipal?: readonly [string, string];
  /** La bordure des contrôles en verre, en clair, quand elle diffère du texte du conteneur à 0,16. */
  readonly bordureControle?: string;
}

export const PASTILLES: Readonly<Record<IdPastille, Pastille>> = {
  violet: {
    id: 'violet',
    cleLibelle: 'colors.violet',
    light: { defaut: '#6B46C1', conteneur: '#E9DDFF', texteSur: '#FFFFFF', texteSurConteneur: '#4A3780', degrade: ['#6B46C1', '#553C9A'] },
    dark: { defaut: '#D0BCFF', conteneur: '#4A3780', texteSur: '#381E72', texteSurConteneur: '#E9DDFF', degrade: ['#7C3AED', '#6D28D9'] },
    halo: { light: '#A78BFA', dark: '#8B3DF0' },
    haloDoux: { light: '#C4B5FD', dark: '#6D28D9' },
    verrePrincipal: ['rgba(124, 58, 237, 0.90)', 'rgba(79, 70, 229, 0.84)'],
    bordureControle: 'rgba(76, 52, 120, 0.16)',
  },
  blue: {
    id: 'blue',
    cleLibelle: 'colors.blue',
    light: { defaut: '#1D4ED8', conteneur: '#DBE4FF', texteSur: '#FFFFFF', texteSurConteneur: '#1E3A8A', degrade: ['#1D4ED8', '#1E40AF'] },
    dark: { defaut: '#A5BFFF', conteneur: '#1E3A8A', texteSur: '#0B2265', texteSurConteneur: '#DBE4FF', degrade: ['#2563EB', '#1D4ED8'] },
    halo: { light: '#93C5FD', dark: '#3B82F6' },
    haloDoux: { light: '#BFDBFE', dark: '#1D4ED8' },
  },
  cyan: {
    id: 'cyan',
    cleLibelle: 'colors.cyan',
    light: { defaut: '#0E7490', conteneur: '#C3E7FF', texteSur: '#FFFFFF', texteSurConteneur: '#004C6D', degrade: ['#0E7490', '#155E75'] },
    dark: { defaut: '#7BD0FF', conteneur: '#004C6D', texteSur: '#003549', texteSurConteneur: '#C3E7FF', degrade: ['#0E7490', '#155E75'] },
    halo: { light: '#67E8F9', dark: '#0AE8F0' },
    haloDoux: { light: '#A5F3FC', dark: '#0E7490' },
  },
  green: {
    id: 'green',
    cleLibelle: 'colors.green',
    light: { defaut: '#047857', conteneur: '#C8F2DE', texteSur: '#FFFFFF', texteSurConteneur: '#064E3B', degrade: ['#047857', '#065F46'] },
    dark: { defaut: '#6EE7B7', conteneur: '#064E3B', texteSur: '#022C22', texteSurConteneur: '#C8F2DE', degrade: ['#047857', '#065F46'] },
    halo: { light: '#6EE7B7', dark: '#10B981' },
    haloDoux: { light: '#A7F3D0', dark: '#047857' },
  },
  amber: {
    id: 'amber',
    cleLibelle: 'colors.amber',
    light: { defaut: '#A8500A', conteneur: '#FDE7C7', texteSur: '#FFFFFF', texteSurConteneur: '#78350F', degrade: ['#B45309', '#92400E'] },
    dark: { defaut: '#F5B942', conteneur: '#78350F', texteSur: '#451A03', texteSurConteneur: '#FDE7C7', degrade: ['#B45309', '#92400E'] },
    halo: { light: '#FCD34D', dark: '#F59E0B' },
    haloDoux: { light: '#FDE68A', dark: '#B45309' },
  },
  coral: {
    id: 'coral',
    cleLibelle: 'colors.coral',
    light: { defaut: '#B23C0A', conteneur: '#FFDBCB', texteSur: '#FFFFFF', texteSurConteneur: '#7C2D12', degrade: ['#C2410C', '#9A3412'] },
    dark: { defaut: '#FDBA9A', conteneur: '#7C2D12', texteSur: '#4A1A07', texteSurConteneur: '#FFDBCB', degrade: ['#C2410C', '#9A3412'] },
    halo: { light: '#FDBA74', dark: '#F97316' },
    haloDoux: { light: '#FED7AA', dark: '#C2410C' },
  },
  pink: {
    id: 'pink',
    cleLibelle: 'colors.pink',
    light: { defaut: '#BE185D', conteneur: '#FFD9E6', texteSur: '#FFFFFF', texteSurConteneur: '#831843', degrade: ['#BE185D', '#9D174D'] },
    dark: { defaut: '#F9A8D4', conteneur: '#831843', texteSur: '#500724', texteSurConteneur: '#FFD9E6', degrade: ['#BE185D', '#9D174D'] },
    halo: { light: '#F9A8D4', dark: '#EC4899' },
    haloDoux: { light: '#FBCFE8', dark: '#BE185D' },
  },
  slate: {
    id: 'slate',
    cleLibelle: 'colors.slate',
    light: { defaut: '#475569', conteneur: '#E2E8F0', texteSur: '#FFFFFF', texteSurConteneur: '#1E293B', degrade: ['#475569', '#334155'] },
    dark: { defaut: '#CBD5E1', conteneur: '#334155', texteSur: '#0F172A', texteSurConteneur: '#E2E8F0', degrade: ['#475569', '#334155'] },
    halo: { light: '#CBD5E1', dark: '#64748B' },
    haloDoux: { light: '#E2E8F0', dark: '#475569' },
  },
  ruby: {
    id: 'ruby',
    cleLibelle: 'colors.ruby',
    light: { defaut: '#B3192E', conteneur: '#FFDADB', texteSur: '#FFFFFF', texteSurConteneur: '#7A0F1E', degrade: ['#B3192E', '#8F1424'] },
    dark: { defaut: '#FF8A8A', conteneur: '#7A0F1E', texteSur: '#4C0812', texteSurConteneur: '#FFDADB', degrade: ['#B3192E', '#8F1424'] },
    halo: { light: '#FCA5A5', dark: '#EF4444' },
    haloDoux: { light: '#FECDD3', dark: '#9F1239' },
  },
  navy: {
    id: 'navy',
    cleLibelle: 'colors.navy',
    light: { defaut: '#1E3A6E', conteneur: '#D8E2F7', texteSur: '#FFFFFF', texteSurConteneur: '#14284D', degrade: ['#1E3A6E', '#172E58'] },
    dark: { defaut: '#A9C1F0', conteneur: '#1E3460', texteSur: '#0B1A36', texteSurConteneur: '#D8E2F7', degrade: ['#2B4C8C', '#1E3A6E'] },
    halo: { light: '#A5B4FC', dark: '#3B5BA9' },
    haloDoux: { light: '#C7D2FE', dark: '#1E3A8A' },
  },
  olive: {
    id: 'olive',
    cleLibelle: 'colors.olive',
    light: { defaut: '#4D6310', conteneur: '#E3EDC2', texteSur: '#FFFFFF', texteSurConteneur: '#334208', degrade: ['#4D6310', '#3C4D0C'] },
    dark: { defaut: '#C2D67A', conteneur: '#3A4A0B', texteSur: '#212B05', texteSurConteneur: '#E3EDC2', degrade: ['#56701A', '#4D6310'] },
    halo: { light: '#D9F99D', dark: '#84A21E' },
    haloDoux: { light: '#ECFCCB', dark: '#4D6310' },
  },
  bronze: {
    id: 'bronze',
    cleLibelle: 'colors.bronze',
    light: { defaut: '#86531F', conteneur: '#F5E0C8', texteSur: '#FFFFFF', texteSurConteneur: '#5A3713', degrade: ['#86531F', '#6B4218'] },
    dark: { defaut: '#E7B98A', conteneur: '#5A3713', texteSur: '#3A230B', texteSurConteneur: '#F5E0C8', degrade: ['#8E5A24', '#74481C'] },
    halo: { light: '#F3C99B', dark: '#B07335' },
    haloDoux: { light: '#F8DFC4', dark: '#86531F' },
  },
  magenta: {
    id: 'magenta',
    cleLibelle: 'colors.magenta',
    light: { defaut: '#A3177F', conteneur: '#FAD8EF', texteSur: '#FFFFFF', texteSurConteneur: '#6E0F56', degrade: ['#A3177F', '#851367'] },
    dark: { defaut: '#F5A6DE', conteneur: '#6E0F56', texteSur: '#45083A', texteSurConteneur: '#FAD8EF', degrade: ['#A3177F', '#851367'] },
    halo: { light: '#F0ABFC', dark: '#D946EF' },
    haloDoux: { light: '#F5D0FE', dark: '#A21CAF' },
  },
  lavender: {
    id: 'lavender',
    cleLibelle: 'colors.lavender',
    light: { defaut: '#5B4FC4', conteneur: '#E2DEFF', texteSur: '#FFFFFF', texteSurConteneur: '#3B3290', degrade: ['#5B4FC4', '#4A40A8'] },
    dark: { defaut: '#BDB5FF', conteneur: '#3B3290', texteSur: '#231C66', texteSurConteneur: '#E2DEFF', degrade: ['#5B4FC4', '#4A40A8'] },
    halo: { light: '#C4B5FD', dark: '#818CF8' },
    haloDoux: { light: '#DDD6FE', dark: '#6366F1' },
  },
};


export const IDS_THEMES = ['junix', 'ocean', 'forest', 'dawn', 'rose', 'slate', 'ruby', 'night', 'orchid'] as const;
export type IdTheme = (typeof IDS_THEMES)[number];

// ─── Les couleurs de l'utilisateur (fiche 051) ──────────────────────────────

/** Une couleur tapée ou choisie par l'utilisateur, rangée par son code : '#C2185B'. */
export type CouleurHex = `#${string}`;
/** Une des 14 couleurs de Junix, ou une de l'utilisateur. */
export type IdCouleur = IdPastille | CouleurHex;

/** Une couleur comme les écrans l'utilisent : ses tons et ses halos ; une clé de nom seulement pour les 14 de Junix. */
export type PastilleCouleur = Omit<Pastille, 'id' | 'cleLibelle'> & { readonly id: IdCouleur; readonly cleLibelle?: MessageKey };

/** Un code de 6 chiffres hexadécimaux, avec ou sans '#', en majuscules ; sinon : undefined. */
export function normaliserHex(valeur: unknown): CouleurHex | undefined {
  if (typeof valeur !== 'string') return undefined;
  const code = valeur.trim().replace(/^#/, '');
  return /^[0-9a-fA-F]{6}$/.test(code) ? (`#${code.toUpperCase()}` as CouleurHex) : undefined;
}

const estPastille = (valeur: unknown): valeur is IdPastille => IDS_PASTILLES.includes(valeur as IdPastille);
const estTheme = (valeur: unknown): valeur is IdTheme => IDS_THEMES.includes(valeur as IdTheme);

/** Une couleur rangée : une des 14, ou un code ; sinon : undefined. */
export function idCouleurDe(valeur: unknown): IdCouleur | undefined {
  return estPastille(valeur) ? valeur : normaliserHex(valeur);
}

/** Les surfaces claires sous un texte : la crème, ses cartes et ses lignes, le blanc, le gris-bleu de Neutre. */
const FONDS_CLAIRS = ['#FBF7F2', '#F2EDE8', '#EDE8E3', '#E7E2DD', '#FFFFFF', '#EEF1F5'];
/** Les gris sombres, avant la légère teinte du thème. */
const GRIS_SOMBRES = ['#141414', '#212121', '#2B2B2B', '#141317', '#211F23', '#2B292D'];
/** Un peu plus que 4,5:1, pour que la teinte des gris sombres ne fasse jamais passer un texte dessous. */
const LISIBLE = 4.6;

/** Pousse une couleur vers le noir ou le blanc, pas à pas, jusqu'à ce qu'elle se lise sur chaque fond. */
function lisibleSur(couleur: string, fonds: readonly string[], vers: '#000000' | '#FFFFFF'): string {
  for (let pas = 0; pas <= 50; pas += 1) {
    const candidate = melangerHex(couleur, vers, pas / 50);
    if (fonds.every(fond => rapportContraste(candidate, fond) >= LISIBLE)) return candidate;
  }
  return vers;
}

/**
 * Les tons d'une couleur de l'utilisateur (fiche 051), faits comme les 14 de Junix : une version
 * claire assez foncée pour 4,5:1 sur chaque surface claire, une version sombre assez claire sur
 * chaque surface sombre, des boutons pleins au texte blanc, des fonds pâles et profonds au texte
 * lisible, et les halos. Une couleur déjà lisible est gardée ; une trop pâle ou trop sombre est
 * déplacée juste assez.
 */
export function pastilleDepuisHex(hex: CouleurHex): PastilleCouleur {
  const defautClair = lisibleSur(hex, FONDS_CLAIRS, '#000000');
  const haloSombre = melangerHex(hex, '#000000', 0.1);
  const grisTeintes = GRIS_SOMBRES.flatMap(gris => [gris, melangerHex(gris, haloSombre, 0.06)]);
  const defautSombre = lisibleSur(hex, grisTeintes, '#FFFFFF');
  const conteneurClair = melangerHex(hex, '#FFFFFF', 0.85);
  const conteneurSombre = melangerHex(hex, '#000000', 0.6);
  const bouton = lisibleSur(hex, ['#FFFFFF'], '#000000');
  const finBouton = melangerHex(bouton, '#000000', 0.15);
  return {
    id: hex,
    light: {
      defaut: defautClair,
      conteneur: conteneurClair,
      texteSur: '#FFFFFF',
      texteSurConteneur: lisibleSur(melangerHex(hex, '#000000', 0.5), [conteneurClair], '#000000'),
      degrade: [bouton, finBouton],
    },
    dark: {
      defaut: defautSombre,
      conteneur: conteneurSombre,
      texteSur: lisibleSur(melangerHex(hex, '#000000', 0.7), [defautSombre], '#000000'),
      texteSurConteneur: lisibleSur(melangerHex(hex, '#FFFFFF', 0.8), [conteneurSombre], '#FFFFFF'),
      degrade: [bouton, finBouton],
    },
    halo: { light: melangerHex(hex, '#FFFFFF', 0.45), dark: haloSombre },
    haloDoux: { light: melangerHex(hex, '#FFFFFF', 0.7), dark: melangerHex(hex, '#000000', 0.3) },
  };
}

const pastillesFaites = new Map<CouleurHex, PastilleCouleur>();

/** Les tons de n'importe quelle couleur : une des 14 telle qu'écrite plus haut, ou une de l'utilisateur, faite une fois. */
export function pastillePour(id: IdCouleur): PastilleCouleur {
  if (estPastille(id)) return PASTILLES[id];
  const hex = normaliserHex(id) ?? '#6B46C1';
  let faite = pastillesFaites.get(hex);
  if (!faite) {
    faite = pastilleDepuisHex(hex);
    pastillesFaites.set(hex, faite);
  }
  return faite;
}

/** Le nom d'une couleur : son mot pour les 14 de Junix, son code pour celles de l'utilisateur. */
export function libelleCouleur(id: IdCouleur, t: (key: MessageKey) => string): string {
  return estPastille(id) ? t(PASTILLES[id].cleLibelle) : id;
}

/** Les trois couleurs qu'un thème décide (noms rangés en JSON : ils restent). */
export interface CouleursTheme {
  readonly primary: IdCouleur;
  readonly todo: IdCouleur;
  readonly moment: IdCouleur;
  /**
   * « Ce qui sonne » (fiche 061, étude 002 décision 19.4) : facultative. Absente, les rappels
   * prennent la couleur d'« À faire ». Nom rangé tel quel dans les réglages (il reste).
   */
  readonly ringing?: IdCouleur;
}

export interface ThemeCouleurs extends CouleursTheme {
  readonly id: IdTheme;
  readonly cleLibelle: MessageKey;
  /** Le troisième halo, entre les deux autres. */
  readonly haloMelange: { readonly light: string; readonly dark: string };
}

export const THEMES_COULEURS: Readonly<Record<IdTheme, ThemeCouleurs>> = {
  junix: { id: 'junix', cleLibelle: 'colorTheme.junix', primary: 'violet', todo: 'cyan', moment: 'amber', haloMelange: { light: '#93A8FB', dark: '#5E7BF2' } },
  ocean: { id: 'ocean', cleLibelle: 'colorTheme.ocean', primary: 'blue', todo: 'cyan', moment: 'green', haloMelange: { light: '#7DD3FC', dark: '#0EA5E9' } },
  forest: { id: 'forest', cleLibelle: 'colorTheme.forest', primary: 'green', todo: 'cyan', moment: 'amber', haloMelange: { light: '#BEF264', dark: '#65A30D' } },
  dawn: { id: 'dawn', cleLibelle: 'colorTheme.dawn', primary: 'coral', todo: 'pink', moment: 'amber', haloMelange: { light: '#FDA4AF', dark: '#F43F5E' } },
  rose: { id: 'rose', cleLibelle: 'colorTheme.rose', primary: 'pink', todo: 'violet', moment: 'coral', haloMelange: { light: '#F0ABFC', dark: '#C026D3' } },
  slate: { id: 'slate', cleLibelle: 'colorTheme.slate', primary: 'slate', todo: 'cyan', moment: 'violet', haloMelange: { light: '#BAE6FD', dark: '#38BDF8' } },
  ruby: { id: 'ruby', cleLibelle: 'colorTheme.ruby', primary: 'ruby', todo: 'navy', moment: 'amber', haloMelange: { light: '#F9A8D4', dark: '#BE185D' } },
  night: { id: 'night', cleLibelle: 'colorTheme.night', primary: 'navy', todo: 'cyan', moment: 'bronze', haloMelange: { light: '#A5B4FC', dark: '#4F46E5' } },
  orchid: { id: 'orchid', cleLibelle: 'colorTheme.orchid', primary: 'magenta', todo: 'lavender', moment: 'cyan', haloMelange: { light: '#F5D0FE', dark: '#C026D3' } },
};

/** Les groupes des 14 couleurs dans « Personnaliser » (fiche 050). */
export const GROUPES_PASTILLES: readonly { readonly cleLibelle: MessageKey; readonly ids: readonly IdPastille[] }[] = [
  { cleLibelle: 'colors.groupClassic', ids: ['violet', 'blue', 'cyan', 'green', 'amber', 'coral', 'pink', 'slate'] },
  { cleLibelle: 'colors.groupDeep', ids: ['ruby', 'navy', 'olive', 'bronze'] },
  { cleLibelle: 'colors.groupSoft', ids: ['magenta', 'lavender'] },
];

// ─── Les thèmes de l'utilisateur (fiche 052) ────────────────────────────────

/** Un thème fait par l'utilisateur : un nom et trois couleurs. Son id commence par 'mine:'. */
export interface ThemePerso extends CouleursTheme {
  readonly id: `mine:${string}`;
  readonly name: string;
}

/** Les couleurs et thèmes de l'utilisateur, à part du choix : « Revenir aux couleurs de Junix » les garde. */
export interface BibliothequeCouleurs {
  readonly colors: readonly CouleurHex[];
  readonly themes: readonly ThemePerso[];
}

export const BIBLIOTHEQUE_VIDE: BibliothequeCouleurs = { colors: [], themes: [] };
/** Assez pour choisir, assez peu pour tenir sur deux lignes. */
export const MAX_COULEURS_PERSO = 16;
export const MAX_THEMES_PERSO = 12;
export const MAX_NOM_THEME = 24;

const estIdThemePerso = (valeur: unknown): valeur is `mine:${string}` =>
  typeof valeur === 'string' && /^mine:[\w-]{1,40}$/.test(valeur);

/** Lit la bibliothèque rangée ; une entrée abîmée est laissée, les autres sont gardées. */
export function lireBibliotheque(brut: string | null | undefined): BibliothequeCouleurs {
  if (!brut) return BIBLIOTHEQUE_VIDE;
  try {
    const valeur = JSON.parse(brut) as Partial<Record<keyof BibliothequeCouleurs, unknown>>;
    const couleurs = (Array.isArray(valeur?.colors) ? valeur.colors : [])
      .map(normaliserHex)
      .filter((hex): hex is CouleurHex => !!hex)
      .filter((hex, index, toutes) => toutes.indexOf(hex) === index)
      .slice(0, MAX_COULEURS_PERSO);
    const listeThemes: ThemePerso[] = [];
    for (const element of Array.isArray(valeur?.themes) ? valeur.themes : []) {
      const entree = element as Record<string, unknown>;
      const principale = idCouleurDe(entree?.primary);
      const aFaire = idCouleurDe(entree?.todo);
      const moment = idCouleurDe(entree?.moment);
      const sonne = idCouleurDe(entree?.ringing);
      const nom = typeof entree?.name === 'string' ? entree.name.trim().slice(0, MAX_NOM_THEME) : '';
      if (!estIdThemePerso(entree?.id) || !principale || !aFaire || !moment || !nom) continue;
      if (listeThemes.some(theme => theme.id === entree.id)) continue;
      listeThemes.push({ id: entree.id, name: nom, primary: principale, todo: aFaire, moment, ...(sonne ? { ringing: sonne } : {}) });
    }
    return { colors: couleurs, themes: listeThemes.slice(0, MAX_THEMES_PERSO) };
  } catch {
    return BIBLIOTHEQUE_VIDE;
  }
}

/** Ajoute une couleur en tête de liste, une seule fois ; au-delà de la limite, la plus ancienne sort. */
export function avecCouleurPerso(bibliotheque: BibliothequeCouleurs, hex: CouleurHex): BibliothequeCouleurs {
  const couleurs = [hex, ...bibliotheque.colors.filter(couleur => couleur !== hex)].slice(0, MAX_COULEURS_PERSO);
  return { ...bibliotheque, colors: couleurs };
}

/** Retire une couleur de la liste. Une carte ou un thème qui l'utilise la garde : rien n'est perdu. */
export function sansCouleurPerso(bibliotheque: BibliothequeCouleurs, hex: CouleurHex): BibliothequeCouleurs {
  return { ...bibliotheque, colors: bibliotheque.colors.filter(couleur => couleur !== hex) };
}

/** Ajoute un thème, ou remplace celui qui a le même id. */
export function avecThemePerso(bibliotheque: BibliothequeCouleurs, theme: ThemePerso): BibliothequeCouleurs {
  const existe = bibliotheque.themes.some(element => element.id === theme.id);
  const listeThemes = existe
    ? bibliotheque.themes.map(element => (element.id === theme.id ? theme : element))
    : [...bibliotheque.themes, theme].slice(-MAX_THEMES_PERSO);
  return { ...bibliotheque, themes: listeThemes };
}

export function sansThemePerso(bibliotheque: BibliothequeCouleurs, id: string): BibliothequeCouleurs {
  return { ...bibliotheque, themes: bibliotheque.themes.filter(theme => theme.id !== id) };
}

/** Un nouvel id de thème, fait de l'heure et d'une part de hasard. */
export function nouvelIdThemePerso(maintenant = Date.now(), hasard = Math.random()): `mine:${string}` {
  return `mine:${maintenant.toString(36)}${Math.floor(hasard * 1e6).toString(36)}`;
}

// ─── Le choix ───────────────────────────────────────────────────────────────

/**
 * Ce que l'utilisateur a choisi : un thème de Junix ou un des siens ('mine:…'), et peut-être une
 * couleur changée à la main. Un thème de l'utilisateur porte ses trois couleurs : le choix suffit
 * à peindre l'appli même si ce thème est retiré plus tard. Rangé tel quel (noms gardés).
 */
export interface ChoixCouleurs {
  readonly theme: IdTheme | `mine:${string}`;
  readonly primary?: IdCouleur;
  readonly todo?: IdCouleur;
  readonly moment?: IdCouleur;
  /** « Ce qui sonne » (fiche 061) ; absente, comme « À faire ». */
  readonly ringing?: IdCouleur;
}

/** Les couleurs de Junix, par défaut. */
export const CHOIX_COULEURS_DEFAUT: ChoixCouleurs = { theme: 'junix' };

/** Le choix qui applique un thème de l'utilisateur. */
export function choixThemePerso(theme: ThemePerso): ChoixCouleurs {
  return { theme: theme.id, primary: theme.primary, todo: theme.todo, moment: theme.moment, ...(theme.ringing ? { ringing: theme.ringing } : {}) };
}

/** La base d'un choix : son thème de Junix, ou Junix sous un thème de l'utilisateur. */
function themeDeBase(choix: ChoixCouleurs): ThemeCouleurs {
  return THEMES_COULEURS[estTheme(choix.theme) ? choix.theme : 'junix'];
}

/** Les couleurs utilisées : celles du thème, sauf celle changée à la main ; « Ce qui sonne » seulement si choisie. */
export function couleursDuChoix(choix: ChoixCouleurs): CouleursTheme {
  const theme = themeDeBase(choix);
  const sonne = idCouleurDe(choix.ringing);
  return {
    primary: idCouleurDe(choix.primary) ?? theme.primary,
    todo: idCouleurDe(choix.todo) ?? theme.todo,
    moment: idCouleurDe(choix.moment) ?? theme.moment,
    ...(sonne ? { ringing: sonne } : {}),
  };
}

/** Vrai quand rien ne diffère des couleurs de Junix. */
export function estChoixParDefaut(choix: ChoixCouleurs): boolean {
  const couleurs = couleursDuChoix(choix);
  const junix = THEMES_COULEURS.junix;
  return couleurs.primary === junix.primary && couleurs.todo === junix.todo && couleurs.moment === junix.moment && !couleurs.ringing;
}

/** La couleur rangée d'une carte (fiche 043) : une des 14 ou un code (fiche 051), ou undefined (la couleur de sa famille). */
export function couleurDeCarte(valeur: unknown): IdCouleur | undefined {
  return idCouleurDe(valeur);
}

/** Lit un choix rangé ; ce qui est inconnu revient à Junix (une valeur ancienne ou abîmée). */
export function lireChoixCouleurs(brut: string | null | undefined): ChoixCouleurs {
  if (!brut) return CHOIX_COULEURS_DEFAUT;
  try {
    const valeur = JSON.parse(brut) as Record<string, unknown>;
    if (!valeur || typeof valeur !== 'object' || !(estTheme(valeur.theme) || estIdThemePerso(valeur.theme))) return CHOIX_COULEURS_DEFAUT;
    const principale = idCouleurDe(valeur.primary);
    const aFaire = idCouleurDe(valeur.todo);
    const moment = idCouleurDe(valeur.moment);
    const sonne = idCouleurDe(valeur.ringing);
    return {
      theme: valeur.theme,
      ...(principale ? { primary: principale } : {}),
      ...(aFaire ? { todo: aFaire } : {}),
      ...(moment ? { moment } : {}),
      ...(sonne ? { ringing: sonne } : {}),
    };
  } catch {
    return CHOIX_COULEURS_DEFAUT;
  }
}

/** Les 4 halos derrière les pages, dans l'ordre de HALOS_AMBIANCE (principal, À faire, mélange, principal doux). */
export function halosDuChoix(choix: ChoixCouleurs): readonly { light: string; dark: string }[] {
  const couleurs = couleursDuChoix(choix);
  const principal = pastillePour(couleurs.primary);
  const aFaire = pastillePour(couleurs.todo);
  // Un thème de l'utilisateur n'a pas de mélange à lui : moitié sa couleur principale, moitié son « À faire »
  const melange = estTheme(choix.theme)
    ? themeDeBase(choix).haloMelange
    : { light: melangerHex(principal.halo.light, aFaire.halo.light, 0.5), dark: melangerHex(principal.halo.dark, aFaire.halo.dark, 0.5) };
  return [principal.halo, aFaire.halo, melange, principal.haloDoux];
}
