/**
 * Les sortes d'éléments que connaît Junix Pulse (rappel, tâche, moment), décrites en un seul
 * endroit : leur nom, la phrase qui dit à quoi chacune sert, leur icône, leur couleur et ce
 * qu'elles savent faire. Chaque écran les lit ici : une sorte a la même allure partout, et une
 * nouvelle sorte s'ajoute ici plutôt que dans chaque écran.
 *
 * L'utilisateur voit deux familles plutôt que trois sortes (étude 001, 1-B) : « À faire », ce qui
 * se coche une fois fait, avec ou sans alerte (rappels et tâches), et « Moment », ce qui a lieu
 * (événements). Les données gardent leurs trois sortes ('reminder', 'task', 'event') ; seuls les
 * écrans parlent de familles ('todo', 'moment').
 */

import type { Ionicons } from '@expo/vector-icons';

import type { PaletteTheme } from '@/constants/palettes';
import type { MessageKey } from '@/i18n';
import { pastillePour, type IdCouleur } from './themes-couleurs';

export const FAMILLES = ['todo', 'moment'] as const;
export type Famille = (typeof FAMILLES)[number];

export interface DefinitionFamille {
  famille: Famille;
  /** La même icône sur chaque écran. */
  icone: keyof typeof Ionicons.glyphMap;
  /** Son nom, et la phrase qui dit à quoi elle sert. */
  cleLibelle: MessageKey;
  cleSousTitre: MessageKey;
}

export const DEFINITIONS_FAMILLES: Readonly<Record<Famille, DefinitionFamille>> = {
  todo: {
    famille: 'todo',
    icone: 'checkbox-outline',
    cleLibelle: 'itemFamily.todo',
    cleSousTitre: 'itemFamily.todo.tagline',
  },
  moment: {
    famille: 'moment',
    icone: 'calendar-outline',
    cleLibelle: 'itemFamily.moment',
    cleSousTitre: 'itemFamily.moment.tagline',
  },
};

/** La couleur de chaque famille dans chaque mode : cyan et ambre, lisibles sur chaque surface. */
export const COULEURS_FAMILLES: Readonly<Record<'dark' | 'light', Readonly<Record<Famille, string>>>> = {
  dark: { todo: '#7BD0FF', moment: '#F5B942' },
  light: { todo: '#0E7490', moment: '#A8500A' },
};

export const SORTES = ['reminder', 'task', 'event'] as const;
export type Sorte = (typeof SORTES)[number];

export interface DefinitionSorte {
  sorte: Sorte;
  /** La famille où l'utilisateur la voit. */
  famille: Famille;
  /** Son propre nom, pour les endroits qui en ont encore besoin. */
  cleLibelle: MessageKey;
  cleSousTitre: MessageKey;
  /** Se coche une fois fait. */
  seCoche: boolean;
  /** Prévient à son heure sans rien ajouter : montré avec une cloche. */
  sonneParDefaut: boolean;
  /** A un début et une fin. */
  aDebutEtFin: boolean;
}

/**
 * Les sortes qui ont une liste de sous-tâches (étude 001, 15.2) : la tâche seule. Un rappel ne
 * diffère d'une tâche que par son heure ; les listes écrites avant restent dans les données.
 */
export const SORTES_AVEC_SOUS_TACHES: readonly Sorte[] = ['task'];

export const DEFINITIONS_SORTES: Readonly<Record<Sorte, DefinitionSorte>> = {
  reminder: {
    sorte: 'reminder',
    famille: 'todo',
    cleLibelle: 'itemKind.reminder',
    cleSousTitre: 'itemKind.reminder.tagline',
    seCoche: true,
    sonneParDefaut: true,
    aDebutEtFin: false,
  },
  task: {
    sorte: 'task',
    famille: 'todo',
    cleLibelle: 'itemKind.task',
    cleSousTitre: 'itemKind.task.tagline',
    seCoche: true,
    sonneParDefaut: false,
    aDebutEtFin: false,
  },
  event: {
    sorte: 'event',
    famille: 'moment',
    cleLibelle: 'itemKind.event',
    cleSousTitre: 'itemKind.event.tagline',
    seCoche: false,
    sonneParDefaut: false,
    aDebutEtFin: true,
  },
};

/** La couleur d'une famille : celle du thème quand la palette la porte (fiche 042), sinon celle de Junix. */
export function couleurFamille(palette: Pick<PaletteTheme, 'mode'> & { famille?: PaletteTheme['famille'] }, famille: Famille): string {
  return palette.famille?.[famille] ?? COULEURS_FAMILLES[palette.mode === 'light' ? 'light' : 'dark'][famille];
}

/**
 * La couleur d'une carte (fiche 043) : celle choisie pour elle, dans le ton du mode clair ou
 * sombre, sinon la couleur de sa famille.
 */
export function couleurCarte(
  palette: Pick<PaletteTheme, 'mode'> & { famille?: PaletteTheme['famille'] },
  couleur: IdCouleur | null | undefined,
  famille: Famille
): string {
  return couleur ? pastillePour(couleur)[palette.mode === 'light' ? 'light' : 'dark'].defaut : couleurFamille(palette, famille);
}

/** La couleur d'une sorte est la couleur de sa famille. */
export function couleurSorte(palette: Pick<PaletteTheme, 'mode'> & { famille?: PaletteTheme['famille'] }, sorte: Sorte): string {
  return couleurFamille(palette, DEFINITIONS_SORTES[sorte].famille);
}

/** Comment une sorte se montre sur une carte : l'icône et le nom de sa famille, et une cloche si elle sonne. */
export function allureSorte(sorte: Sorte): { icone: DefinitionFamille['icone']; cleLibelle: MessageKey; avecAlerte: boolean } {
  const definition = DEFINITIONS_SORTES[sorte];
  const famille = DEFINITIONS_FAMILLES[definition.famille];
  return { icone: famille.icone, cleLibelle: famille.cleLibelle, avecAlerte: definition.sonneParDefaut };
}
