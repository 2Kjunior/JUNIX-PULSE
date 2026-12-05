/**
 * Quand l'animation de lancement se rejoue au retour de l'appli depuis l'arrière-plan.
 * Un nouveau processus la joue toujours : React Native ne distingue pas un balayage depuis les
 * applis récentes d'un arrêt par Android, et dans les deux cas la navigation repart de zéro.
 */

export const LANCEMENT_REJOUE_APRES_MS = 15 * 60 * 1000;

/**
 * Vrai une fois l'appli restée 15 minutes ou plus en arrière-plan.
 * Une horloge reculée entre-temps compte comme une longue absence : mieux vaut une animation de
 * trop qu'un retour qui fait comme si de rien n'était.
 */
export function rejouerLancementAuRetour(arrierePlanDepuis: number | null, maintenant: number): boolean {
  if (arrierePlanDepuis === null) return false;
  const ecoule = maintenant - arrierePlanDepuis;
  return ecoule < 0 || ecoule >= LANCEMENT_REJOUE_APRES_MS;
}
