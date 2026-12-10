/**
 * Ce que les trois tables d'éléments (rappels, tâches, moments) ont en commun depuis la fiche 060 :
 * le parent d'un élément et sa place parmi les enfants (modèle 3-C, étude 002).
 */

import type { SorteElement } from '../domain/entities';

const SORTES: readonly SorteElement[] = ['task', 'reminder', 'event'];

/** Une sorte lue dans la base ; une valeur inconnue ou vide ne donne rien. */
export function sorteElementDe(valeur: unknown): SorteElement | undefined {
  return SORTES.includes(valeur as SorteElement) ? (valeur as SorteElement) : undefined;
}

/** Le parent et la place d'un élément, lus dans sa ligne. Sans parent connu, pas de parent du tout. */
export function parentDeLigne(ligne: Record<string, unknown>): {
  parentKind?: SorteElement;
  parentId?: string;
  position?: number;
} {
  const parentKind = sorteElementDe(ligne.parent_kind);
  const parentId = typeof ligne.parent_id === 'string' && ligne.parent_id ? ligne.parent_id : undefined;
  const position = typeof ligne.position === 'number' ? ligne.position : undefined;
  return parentKind && parentId ? { parentKind, parentId, position } : { position };
}
