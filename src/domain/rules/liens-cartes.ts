/**
 * Les deux liens Google Maps d'un lieu (fiche 013) : l'ouvrir, ou l'itinéraire jusqu'à lui. Ils
 * marchent sur le téléphone (appli Maps) et sur le web, sans clé. L'adresse ne quitte le
 * téléphone que quand la personne touche le bouton.
 */

const GOOGLE_MAPS = 'https://www.google.com/maps';

export function lienRechercheCarte(lieu: string): string {
  return `${GOOGLE_MAPS}/search/?api=1&query=${encodeURIComponent(lieu.trim())}`;
}

/** L'itinéraire depuis là où est le téléphone ; Maps propose transports, marche, voiture et taxis. */
export function lienItineraire(lieu: string): string {
  return `${GOOGLE_MAPS}/dir/?api=1&destination=${encodeURIComponent(lieu.trim())}`;
}
