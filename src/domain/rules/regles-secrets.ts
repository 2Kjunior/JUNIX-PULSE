/**
 * Les secrets de Pulse (étude 001, 16.13 ; fiche 046) : ce que l'accueil ne montre pas, à
 * découvrir en utilisant l'appli. Après quelques jours, Pulse en dit un de temps en temps sur
 * l'accueil, dans cet ordre, chacun une fois : « Tu savais ? … ».
 *
 * Pure : ce qui a été vu, les jours de la dernière astuce et du dernier secret sont lus par
 * l'appelant. Les ids (« secret:focus »…) sont rangés avec les astuces vues : ils restent.
 */

import { jourAstuce } from './regles-astuces-gestes';
import type { MascotMessageId } from './mascot-message-catalog';

export interface Secret {
  /** Gardé comme une astuce : « Oublier les astuces vues » rend aussi les secrets. */
  id: string;
  message: MascotMessageId;
}

/** Dans l'ordre où ils sont dits : les plus utiles d'abord. */
export const SECRETS: readonly Secret[] = [
  { id: 'secret:dictateAll', message: 'SECRET_DICTATE_ALL' },
  { id: 'secret:focus', message: 'SECRET_FOCUS' },
  { id: 'secret:themes', message: 'SECRET_THEMES' },
  { id: 'secret:cardColor', message: 'SECRET_CARD_COLOR' },
  { id: 'secret:sanctum', message: 'SECRET_SANCTUM' },
  { id: 'secret:widget', message: 'SECRET_WIDGET' },
];

/** Le premier secret attend ce nombre de jours d'utilisation. */
export const SECRET_PREMIER_APRES_JOURS = 3;
/** Puis un au plus tous les ce nombre de jours. */
export const SECRET_ECART_JOURS = 3;
/** Où est gardé le jour du dernier secret. */
export const ID_DERNIER_JOUR_SECRET = 'secret:lastDay';

const JOUR_MS = 24 * 60 * 60 * 1000;

/** Les jours entiers d'un AAAA-MM-JJ à un autre (négatif si avant). */
function joursEntre(depuis: string, jusqua: string): number {
  const instant = (jour: string) => {
    const [annee, mois, quantieme] = jour.split('-').map(Number);
    return Date.UTC(annee, mois - 1, quantieme);
  };
  return Math.round((instant(jusqua) - instant(depuis)) / JOUR_MS);
}

/**
 * Le secret à dire maintenant, ou null : pas les premiers jours, jamais un jour où une autre
 * astuce a été donnée, au plus un tous les quelques jours, et le premier pas encore dit.
 */
export function secretDu({
  vus,
  debutUtilisation,
  dernierJourAstuce,
  dernierJourSecret,
  maintenant,
}: {
  vus: ReadonlySet<string>;
  /** Quand l'appli a été ouverte la première fois (la création des réglages). */
  debutUtilisation: Date;
  dernierJourAstuce: string | null;
  dernierJourSecret: string | null;
  maintenant: Date;
}): Secret | null {
  const aujourdhui = jourAstuce(maintenant);
  if (joursEntre(jourAstuce(debutUtilisation), aujourdhui) < SECRET_PREMIER_APRES_JOURS) return null;
  if (dernierJourAstuce === aujourdhui) return null;
  if (dernierJourSecret && joursEntre(dernierJourSecret, aujourdhui) < SECRET_ECART_JOURS) return null;
  return SECRETS.find(secret => !vus.has(secret.id)) ?? null;
}
