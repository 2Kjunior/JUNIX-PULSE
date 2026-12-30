/**
 * Des étapes sous les étapes (fiche 065 b). Les données n'ont pas de limite de niveaux ; l'écran en
 * montre deux à la fois. Une étape suit ses sous-étapes : toutes faites, elle l'est aussi. Pur.
 */

/** Au 5ᵉ niveau, Pulse propose de remonter l'étape, sans l'imposer. */
export const NIVEAU_A_REMONTER = 5;

export interface NoeudEtape {
  id: string;
  parentId?: string | null;
  faite: boolean;
  position: number;
}

export function enfantsDe<T extends NoeudEtape>(etapes: readonly T[], parentId: string | null): T[] {
  return etapes.filter(etape => (etape.parentId ?? null) === parentId).sort((a, b) => a.position - b.position);
}

export function descendantsDe<T extends NoeudEtape>(etapes: readonly T[], id: string): T[] {
  return enfantsDe(etapes, id).flatMap(enfant => [enfant, ...descendantsDe(etapes, enfant.id)]);
}

/** Du premier niveau jusqu'à l'étape comprise : son niveau est la longueur de ce chemin. */
export function cheminDe<T extends NoeudEtape>(etapes: readonly T[], id: string): T[] {
  const chemin: T[] = [];
  let ici = etapes.find(etape => etape.id === id);
  while (ici && !chemin.includes(ici)) {
    chemin.unshift(ici);
    const parentId: string | null | undefined = ici.parentId;
    ici = parentId ? etapes.find(etape => etape.id === parentId) : undefined;
  }
  return chemin;
}

/**
 * Les coches à changer quand les sous-étapes d'une étape ont bougé, en remontant : chaque étape du
 * dessus est faite quand toutes les siennes le sont. Sans sous-étape, elle garde sa coche.
 */
export function cochesDuDessus(etapes: readonly NoeudEtape[], id: string | null | undefined): Map<string, boolean> {
  const changements = new Map<string, boolean>();
  if (!id) return changements;
  const faite = (etape: NoeudEtape) => changements.get(etape.id) ?? etape.faite;
  for (const etape of [...cheminDe(etapes, id)].reverse()) {
    const enfants = enfantsDe(etapes, etape.id);
    if (enfants.length === 0) continue;
    const toutes = enfants.every(faite);
    if (toutes !== etape.faite) changements.set(etape.id, toutes);
  }
  return changements;
}

/** Cocher (ou décocher) une étape : tout ce qu'elle contient suit, puis les étapes du dessus. */
export function cochesApres(etapes: readonly NoeudEtape[], id: string, faite: boolean): Map<string, boolean> {
  const touchees = new Set([id, ...descendantsDe(etapes, id).map(etape => etape.id)]);
  const apres = etapes.map(etape => (touchees.has(etape.id) ? { ...etape, faite } : etape));
  const changements = cochesDuDessus(apres, apres.find(etape => etape.id === id)?.parentId);
  for (const etape of etapes) if (touchees.has(etape.id) && etape.faite !== faite) changements.set(etape.id, faite);
  return changements;
}

/** Remonter d'un niveau : elle vient juste après son ancienne étape du dessus. Null au premier niveau. */
export function remontee(
  etapes: readonly NoeudEtape[],
  id: string
): { parentId: string | null; ancienParentId: string; positions: Map<string, number> } | null {
  const etape = etapes.find(one => one.id === id);
  const parent = etapes.find(one => one.id === etape?.parentId);
  if (!etape || !parent) return null;
  const parentId = parent.parentId ?? null;
  const rang = enfantsDe(etapes, parentId).map(one => one.id);
  rang.splice(rang.indexOf(parent.id) + 1, 0, id);
  return { parentId, ancienParentId: parent.id, positions: new Map(rang.map((one, position) => [one, position])) };
}
