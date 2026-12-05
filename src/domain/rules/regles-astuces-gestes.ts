/**
 * Les astuces de gestes (étude 001, 3-A et 12.3 ; fiche 024) : chacune est donnée une fois, quand
 * elle est utile (une liste d'au moins deux cartes pour le balayage), et jamais un jour où une
 * autre astuce a déjà été donnée. Pure : ce qui a été vu et le dernier jour sont lus par l'appelant.
 * Les astuces du Planning (appui long pour déplacer) et des invitations viennent avec leurs
 * chantiers (n° 8 et n° 7) : une ligne ici et une phrase de Pulse chacune.
 * Les clés (swipe, planDrag…) sont les ids rangés des astuces vues : elles restent.
 */

import type { MascotMessageId } from './mascot-message-catalog';

export type IdAstuceGeste = 'swipe' | 'planDrag' | 'monthDrag' | 'invite';

export interface AstuceGeste {
  id: IdAstuceGeste;
  message: MascotMessageId;
  /** L'astuce attend qu'il y ait au moins ce nombre de cartes. */
  cartesMin: number;
}

export const ASTUCES_GESTES: Readonly<Record<IdAstuceGeste, AstuceGeste>> = {
  swipe: { id: 'swipe', message: 'TIP_SWIPE', cartesMin: 2 },
  // Le Planning (fiche 026) : dès qu'une carte peut bouger
  planDrag: { id: 'planDrag', message: 'TIP_PLAN_DRAG', cartesMin: 1 },
  // La vue Mois la première fois qu'elle montre quelque chose à déplacer, et l'invitation la
  // première fois qu'un élément a quelqu'un dedans (étude 12.3 ; fiche 028)
  monthDrag: { id: 'monthDrag', message: 'TIP_MONTH_DRAG', cartesMin: 1 },
  invite: { id: 'invite', message: 'TIP_INVITE', cartesMin: 1 },
};

/** Où est gardé le jour de la dernière astuce, avec les astuces vues (« Oublier les astuces vues » l'efface aussi). */
export const ID_DERNIER_JOUR_ASTUCE = 'lastDay';

/** Le jour de l'horloge du téléphone, en AAAA-MM-JJ. */
export function jourAstuce(instant: Date): string {
  const deuxChiffres = (valeur: number) => String(valeur).padStart(2, '0');
  return `${instant.getFullYear()}-${deuxChiffres(instant.getMonth() + 1)}-${deuxChiffres(instant.getDate())}`;
}

export function astuceGesteDue({
  astuce,
  nombreCartes,
  vue,
  dernierJourAstuce,
  maintenant,
}: {
  astuce: AstuceGeste;
  nombreCartes: number;
  vue: boolean;
  dernierJourAstuce: string | null;
  maintenant: Date;
}): boolean {
  return !vue && nombreCartes >= astuce.cartesMin && dernierJourAstuce !== jourAstuce(maintenant);
}

/** La carte s'ouvre un instant après l'affichage de la liste, reste ouverte le temps de lire, puis se ferme. */
export const APERCU_DELAI_MS = 900;
export const APERCU_OUVERT_MS = 1400;
