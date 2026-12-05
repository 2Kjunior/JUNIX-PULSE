/**
 * Les règles pures de la langue de l'appli.
 *
 * L'utilisateur laisse l'appli suivre la langue du téléphone (« auto ») ou en choisit une.
 * Seuls le français et l'anglais existent : un téléphone dans une autre langue reçoit l'anglais,
 * lu par le plus de monde.
 */

export type LangueAppli = 'fr' | 'en';
export type ReglageLangue = 'auto' | LangueAppli;

export const REGLAGES_LANGUE: readonly ReglageLangue[] = ['auto', 'fr', 'en'];
export const REGLAGE_LANGUE_DEFAUT: ReglageLangue = 'auto';
/** La langue utilisée quand le téléphone parle une langue que l'appli n'a pas. */
export const LANGUE_DE_SECOURS: LangueAppli = 'en';

export function estReglageLangue(valeur: unknown): valeur is ReglageLangue {
  return typeof valeur === 'string' && (REGLAGES_LANGUE as readonly string[]).includes(valeur);
}

/** « fr » pour « fr-FR », « fr_CI » ou « FR » ; null pour une étiquette vide ou qui ne commence pas par des lettres. */
export function codeLanguePrincipal(etiquetteLangue: string | null | undefined): string | null {
  const trouve = /^([a-zA-Z]{2,3})(?:[-_]|$)/.exec((etiquetteLangue ?? '').trim());
  return trouve ? trouve[1].toLowerCase() : null;
}

/** La langue du téléphone parmi celles de l'appli, d'après les étiquettes de ses langues préférées. */
export function langueDuTelephone(etiquettesTelephone: readonly (string | null | undefined)[]): LangueAppli {
  for (const etiquetteLangue of etiquettesTelephone) {
    const code = codeLanguePrincipal(etiquetteLangue);
    if (code === 'fr') return 'fr';
    if (code === 'en') return 'en';
  }
  return LANGUE_DE_SECOURS;
}

/** La langue à afficher : celle choisie, ou, sur « auto », celle du téléphone. */
export function langueAffichee(
  reglage: ReglageLangue,
  etiquettesTelephone: readonly (string | null | undefined)[]
): LangueAppli {
  return reglage === 'auto' ? langueDuTelephone(etiquettesTelephone) : reglage;
}
