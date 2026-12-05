/**
 * Quand l'appli redemande l'empreinte. Coupé par défaut ; une fois allumé, à chaque lancement,
 * et au retour après le délai choisi (tout de suite, ou 1, 5 ou 15 minutes d'absence).
 */

export const DELAIS_VERROU_MINUTES = [0, 1, 5, 15] as const;
export type DelaiVerrouMinutes = (typeof DELAIS_VERROU_MINUTES)[number];

export function estDelaiVerrou(valeur: unknown): valeur is DelaiVerrouMinutes {
  return DELAIS_VERROU_MINUTES.includes(valeur as DelaiVerrouMinutes);
}

/**
 * Au retour dans l'appli : verrouillée de nouveau une fois le délai passé depuis son passage en
 * arrière-plan. Une horloge reculée (temps négatif) verrouille aussi, comme pour le lancement.
 */
export function verrouillerAuRetour(
  actif: boolean,
  arrierePlanDepuis: number | null,
  maintenant: number,
  delaiMinutes: number
): boolean {
  if (!actif || arrierePlanDepuis === null) return false;
  const ecoule = maintenant - arrierePlanDepuis;
  return ecoule < 0 || ecoule >= delaiMinutes * 60 * 1000;
}
