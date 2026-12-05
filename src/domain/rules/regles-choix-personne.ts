/**
 * L'ordre et la recherche du choix d'une personne : les personnes vues le plus récemment
 * d'abord, puis les autres par nom ; la recherche ignore la casse et les accents (« Zoe » trouve
 * « Zoé »).
 */

export interface PersonneAChoisir {
  id: string;
  displayName: string;
  relationship?: string;
  lastInteractionAt?: string;
}

export function simplifierTexte(texte: string): string {
  return texte
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();
}

export function personnesDuChoix<T extends PersonneAChoisir>(personnes: readonly T[], recherche: string): T[] {
  const cherche = simplifierTexte(recherche);
  const trouvees = cherche
    ? personnes.filter(
        personne => simplifierTexte(personne.displayName).includes(cherche) || simplifierTexte(personne.relationship ?? '').includes(cherche)
      )
    : [...personnes];
  return trouvees.sort((a, b) => {
    const vueA = a.lastInteractionAt ?? '';
    const vueB = b.lastInteractionAt ?? '';
    if (vueA !== vueB) return vueB.localeCompare(vueA);
    return a.displayName.localeCompare(b.displayName);
  });
}
