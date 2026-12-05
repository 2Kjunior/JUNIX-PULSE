/**
 * Les étiquettes de couleur, communes aux tâches, rappels et moments : une idée pour tout
 * (« Maths », « Projet X », « Maison », « Léa »). Règles pures : le nom, la couleur proposée pour
 * une nouvelle étiquette, ce qu'une carte montre et comment les tâches sont filtrées.
 * Les noms des couleurs ('violet', 'blue'…) sont rangés dans la base : ils restent.
 */

import { simplifierTexte } from './regles-choix-personne';

/** Les huit couleurs qu'une étiquette peut prendre, lisibles en sombre et en clair. */
export const COULEURS_ETIQUETTES = ['violet', 'blue', 'sky', 'green', 'yellow', 'orange', 'pink', 'grey'] as const;
export type CouleurEtiquette = (typeof COULEURS_ETIQUETTES)[number];

/** Assez long pour « Anniversaire Léa », assez court pour tenir sur une ligne de carte. */
export const NOM_ETIQUETTE_MAX = 24;

/** Une carte montre seulement sa première étiquette, puis « +2 » pour les autres. */
export const ETIQUETTES_SUR_CARTE = 1;

export interface EtiquetteSimple {
  id: string;
  name: string;
  color: CouleurEtiquette;
}

export function estCouleurEtiquette(valeur: unknown): valeur is CouleurEtiquette {
  return typeof valeur === 'string' && (COULEURS_ETIQUETTES as readonly string[]).includes(valeur);
}

/** Le nom tel que gardé : espaces retirés aux bouts et réduits, coupé à la longueur maximale. */
export function nettoyerNomEtiquette(brut: string): string {
  return brut.trim().replace(/\s+/g, ' ').slice(0, NOM_ETIQUETTE_MAX).trim();
}

/** Si une autre étiquette a déjà ce nom, sans tenir compte de la casse ni des accents. */
export function nomEtiquettePris(name: string, tags: readonly EtiquetteSimple[], saufId?: string): boolean {
  const simplifie = simplifierTexte(nettoyerNomEtiquette(name));
  return tags.some(etiquette => etiquette.id !== saufId && simplifierTexte(etiquette.name) === simplifie);
}

/** La couleur proposée pour une nouvelle étiquette : la moins utilisée, dans l'ordre de la palette. */
export function couleurEtiquetteSuivante(tags: readonly EtiquetteSimple[]): CouleurEtiquette {
  const usages = new Map<CouleurEtiquette, number>(COULEURS_ETIQUETTES.map(color => [color, 0]));
  for (const etiquette of tags) usages.set(etiquette.color, (usages.get(etiquette.color) ?? 0) + 1);
  return COULEURS_ETIQUETTES.reduce((meilleure, color) => ((usages.get(color) ?? 0) < (usages.get(meilleure) ?? 0) ? color : meilleure), COULEURS_ETIQUETTES[0]);
}

/** Les étiquettes dans l'ordre de leur nom, sans tenir compte de la casse ni des accents. */
export function trierEtiquettes<T extends EtiquetteSimple>(tags: readonly T[]): T[] {
  return [...tags].sort((a, b) => simplifierTexte(a.name).localeCompare(simplifierTexte(b.name)));
}

/** Les étiquettes d'un élément, dans l'ordre où elles ont été choisies, depuis leurs ids. */
export function etiquettesDe<T extends EtiquetteSimple>(ids: readonly string[] | undefined, tags: readonly T[]): T[] {
  return (ids ?? []).map(id => tags.find(etiquette => etiquette.id === id)).filter((etiquette): etiquette is T => etiquette !== undefined);
}

/** Ce qu'une carte montre : ses premières étiquettes, et combien elle en a de plus. */
export function etiquettesCarte<T extends EtiquetteSimple>(tags: readonly T[], max = ETIQUETTES_SUR_CARTE): { affichees: T[]; enPlus: number } {
  return { affichees: tags.slice(0, max), enPlus: Math.max(0, tags.length - max) };
}

/** Les éléments qui portent une étiquette ; tous quand aucune n'est choisie. */
export function avecEtiquette<T extends { id: string }>(
  elements: readonly T[],
  liens: Readonly<Record<string, readonly string[]>>,
  idEtiquette: string | null
): T[] {
  if (!idEtiquette) return [...elements];
  return elements.filter(element => liens[element.id]?.includes(idEtiquette));
}
