/**
 * Les règles pures du mouvement des halos du fond d'ambiance.
 * Référence des étapes : docs/ambient/junix-pulse-ambient-reference.html
 */

export interface PoseHalo {
  /** Décalage horizontal, en % de la taille du halo. */
  readonly x: number;
  /** Décalage vertical, en % de la taille du halo. */
  readonly y: number;
  readonly echelle: number;
}

export interface EtapeHalo extends PoseHalo {
  /** La place dans le cycle, de 0 à 1. */
  readonly instant: number;
}

export interface MouvementHalo {
  /** Les étapes dans l'ordre : la première à l'instant 0, la dernière à 1, toutes deux à la même pose. */
  readonly etapes: readonly EtapeHalo[];
  readonly dureeMs: number;
  /** L'avance dans le cycle, pour que les halos ne bougent jamais ensemble. */
  readonly avanceMs: number;
}

/** La pose d'un halo après ce temps écoulé, adoucie en sinus sur chaque segment. */
export function poseHaloA(mouvement: MouvementHalo, ecouleMs: number): PoseHalo {
  'worklet';
  const { etapes, dureeMs, avanceMs } = mouvement;
  const avancement = ((ecouleMs + avanceMs) % dureeMs) / dureeMs;

  let index = 0;
  while (index < etapes.length - 2 && avancement >= etapes[index + 1].instant) {
    index += 1;
  }

  const depuis = etapes[index];
  const vers = etapes[index + 1];
  const avancementSegment = (avancement - depuis.instant) / (vers.instant - depuis.instant);
  const adouci = 0.5 - 0.5 * Math.cos(Math.PI * avancementSegment);

  return {
    x: depuis.x + (vers.x - depuis.x) * adouci,
    y: depuis.y + (vers.y - depuis.y) * adouci,
    echelle: depuis.echelle + (vers.echelle - depuis.echelle) * adouci,
  };
}
