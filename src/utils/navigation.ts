/**
 * Quitter un écran qui a pu être ouvert directement, par le widget ou une notification : sans
 * rien derrière lui, « retour » ne ferait rien, alors on va à l'accueil.
 */

import { router, type Href } from 'expo-router';

export function fermerEcran(repli: Href = '/(tabs)'): void {
  if (router.canGoBack()) router.back();
  else router.replace(repli);
}
