/**
 * OrbMark: the orb A1 drawn in the app, from the shared drawing in constants/orb-logo.
 * Without `progress` it is the finished logo. With `progress`, three values from 0 to 1 draw it:
 * the ring, then the liquid, then the beat. Used by PulseLogo and by the launch animation.
 */

import React, { useId } from 'react';
import Animated, { useAnimatedProps, type SharedValue } from 'react-native-reanimated';
import Svg, { Circle, ClipPath, Defs, G, LinearGradient, Path, Stop } from 'react-native-svg';

import {
  ORBE_LONGUEUR_BATTEMENT,
  ORBE_TRAIT_BORD_BATTEMENT,
  ORBE_TRACE_BATTEMENT,
  ORBE_TRAIT_BATTEMENT,
  ORBE_COULEURS,
  ORBE_DESCENTE_CACHEE,
  ORBE_RAYON_LIQUIDE,
  ORBE_ANNEAU,
  ORBE_TOUR_ANNEAU,
  ORBE_VARIANTES,
  ORBE_CADRE,
  ORBE_VAGUE,
  traceVagueOrbe,
  type VarianteOrbe,
} from '@/constants/logo-orbe';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedPath = Animated.createAnimatedComponent(Path);

export interface OrbMarkProgress {
  /** 0 to 1: the ring draws itself, clockwise from the left. */
  ring: SharedValue<number>;
  /** 0 to 1: the liquid rises while its wave sways. */
  liquid: SharedValue<number>;
  /** 0 to 1: the beat crosses the orb from left to right. */
  beat: SharedValue<number>;
}

export interface OrbMarkProps {
  size: number;
  variant?: VarianteOrbe;
  progress?: OrbMarkProgress;
  /** What a screen reader says; given to the drawing itself. */
  label?: string;
}

export function OrbMark({ size, variant = 'dark', progress, label }: OrbMarkProps) {
  const id = `orb${useId().replace(/[^A-Za-z0-9]/g, '')}`;
  const look = ORBE_VARIANTES[variant];
  const beatDash = `${ORBE_LONGUEUR_BATTEMENT} ${ORBE_LONGUEUR_BATTEMENT}`;

  const ringProps = useAnimatedProps(() => ({
    strokeDashoffset: ORBE_TOUR_ANNEAU * (1 - (progress ? progress.ring.value : 1)),
  }));
  const liquidProps = useAnimatedProps(() => {
    const done = progress ? progress.liquid.value : 1;
    return { d: traceVagueOrbe(ORBE_DESCENTE_CACHEE * (1 - done), ORBE_VAGUE.periode * done) };
  });
  const beatProps = useAnimatedProps(() => {
    const done = progress ? progress.beat.value : 1;
    return { strokeDashoffset: ORBE_LONGUEUR_BATTEMENT * (1 - done), opacity: done > 0 ? 1 : 0 };
  });
  const beatOutlineProps = useAnimatedProps(() => {
    const done = progress ? progress.beat.value : 1;
    return { strokeDashoffset: ORBE_LONGUEUR_BATTEMENT * (1 - done), opacity: done > 0 ? 1 : 0 };
  });

  return (
    <Svg width={size} height={size} viewBox={ORBE_CADRE} accessibilityLabel={label}>
      <Defs>
        {/* The ring is turned half a circle so it starts on the left: the gradient is turned back to match */}
        <LinearGradient id={`${id}ring`} x1="1" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={ORBE_COULEURS.anneauDebut} />
          <Stop offset="1" stopColor={ORBE_COULEURS.anneauFin} />
        </LinearGradient>
        <LinearGradient id={`${id}liquid`} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={ORBE_COULEURS.liquideDebut} />
          <Stop offset="1" stopColor={ORBE_COULEURS.liquideFin} />
        </LinearGradient>
        <ClipPath id={`${id}clip`}>
          <Circle r={ORBE_RAYON_LIQUIDE} />
        </ClipPath>
      </Defs>

      <AnimatedCircle
        r={ORBE_ANNEAU.rayon}
        fill="none"
        stroke={`url(#${id}ring)`}
        strokeWidth={ORBE_ANNEAU.trait}
        strokeDasharray={`${ORBE_TOUR_ANNEAU} ${ORBE_TOUR_ANNEAU}`}
        transform="rotate(180)"
        animatedProps={ringProps}
      />

      <G clipPath={`url(#${id}clip)`}>
        <AnimatedPath
          d={traceVagueOrbe()}
          fill={`url(#${id}liquid)`}
          opacity={look.opaciteLiquide}
          animatedProps={liquidProps}
        />
      </G>

      {look.bordBattement ? (
        <AnimatedPath
          d={ORBE_TRACE_BATTEMENT}
          fill="none"
          stroke={look.bordBattement}
          strokeWidth={ORBE_TRAIT_BORD_BATTEMENT}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={beatDash}
          animatedProps={beatOutlineProps}
        />
      ) : null}
      <AnimatedPath
        d={ORBE_TRACE_BATTEMENT}
        fill="none"
        stroke={look.battement}
        strokeWidth={ORBE_TRAIT_BATTEMENT}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={beatDash}
        animatedProps={beatProps}
      />
    </Svg>
  );
}
