/**
 * AmbientBackground: animated halos behind the whole app, mounted once in the root layout.
 *
 * Each halo is a static Svg moved by Reanimated on the UI thread, with no React render per frame.
 * A single clock drives all of them, so pausing it and restarting it resumes without a jump.
 */

import * as Device from 'expo-device';
import { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { AppState, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  interpolateColor,
  runOnJS,
  type SharedValue,
  useAnimatedStyle,
  useFrameCallback,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';

import {
  AMBIANCE_ACTIVE,
  AMBIANCE_RAYON_DEGRADE,
  AMBIANCE_ARRETS_DEGRADE,
  HALOS_AMBIANCE,
  AMBIANCE_HALOS_PETIT_TELEPHONE,
  AMBIANCE_MEMOIRE_PETIT_TELEPHONE,
  AMBIANCE_PAS_MAX_MS,
  AMBIANCE_FONDU_APPARITION_MS,
  AMBIANCE_FONDU_THEME_MS,
  type ReglageHalo,
  type ModeAmbiance,
} from '@/constants/ambiance';
import { halosDuChoix } from '@/constants/themes-couleurs';
import { paletteSombre, paletteClaire } from '@/constants/palettes';
import { sampleAmbientPose } from '@/domain/rules/ambient-motion';
import { useTheme } from '@/hooks/use-theme';
import { useEtatAppli } from '@/store/etat-appli';

const BOTH_MODES: readonly ModeAmbiance[] = ['light', 'dark'];

function selectHalos(): readonly ReglageHalo[] {
  if (!AMBIANCE_ACTIVE) return [];
  const isLowEnd =
    Device.totalMemory !== null && Device.totalMemory < AMBIANCE_MEMOIRE_PETIT_TELEPHONE;
  return isLowEnd ? HALOS_AMBIANCE.slice(0, AMBIANCE_HALOS_PETIT_TELEPHONE) : HALOS_AMBIANCE;
}

const HaloGradient = memo(function HaloGradient({
  haloId,
  mode,
  color,
}: {
  haloId: string;
  mode: ModeAmbiance;
  color: string;
}) {
  const gradientId = `ambient-${haloId}-${mode}`;
  return (
    <Svg width="100%" height="100%" viewBox="0 0 100 100">
      <Defs>
        <RadialGradient
          id={gradientId}
          cx="50"
          cy="50"
          r={AMBIANCE_RAYON_DEGRADE}
          gradientUnits="userSpaceOnUse"
        >
          {AMBIANCE_ARRETS_DEGRADE.map((stop) => (
            <Stop
              key={stop.offset}
              offset={stop.offset}
              stopColor={color}
              stopOpacity={stop.opacite}
            />
          ))}
        </RadialGradient>
      </Defs>
      <Circle cx="50" cy="50" r="50" fill={`url(#${gradientId})`} />
    </Svg>
  );
});

function HaloThemeLayer({
  halo,
  mode,
  darkness,
}: {
  halo: ReglageHalo;
  mode: ModeAmbiance;
  darkness: SharedValue<number>;
}) {
  const baseOpacity = halo.opacite[mode];
  const isDarkLayer = mode === 'dark';

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: baseOpacity * (isDarkLayer ? darkness.value : 1 - darkness.value),
  }));

  return (
    <Animated.View style={[StyleSheet.absoluteFill, animatedStyle]}>
      <HaloGradient haloId={halo.id} mode={mode} color={halo.couleur[mode]} />
    </Animated.View>
  );
}

function AmbientHalo({
  halo,
  screenWidth,
  clock,
  darkness,
  modes,
  isStatic,
}: {
  halo: ReglageHalo;
  screenWidth: number;
  clock: SharedValue<number>;
  darkness: SharedValue<number>;
  modes: readonly ModeAmbiance[];
  isStatic: boolean;
}) {
  const size = (screenWidth * halo.taillePourcent) / 100;
  const motion = halo.mouvement;

  const animatedStyle = useAnimatedStyle(() => {
    if (isStatic) return { transform: [] };
    const pose = sampleAmbientPose(motion, clock.value);
    return {
      transform: [
        { translateX: (pose.x * size) / 100 },
        { translateY: (pose.y * size) / 100 },
        { scale: pose.scale },
      ],
    };
  });

  return (
    <Animated.View
      style={[
        styles.halo,
        {
          left: `${halo.centre.x}%`,
          top: `${halo.centre.y}%`,
          width: size,
          height: size,
          marginLeft: -size / 2,
          marginTop: -size / 2,
        },
        animatedStyle,
      ]}
    >
      {modes.map((mode) => (
        <HaloThemeLayer key={mode} halo={halo} mode={mode} darkness={darkness} />
      ))}
    </Animated.View>
  );
}

export interface AmbientBackgroundProps {
  /** False when an opaque screen covers the background: the animation then pauses. */
  visible: boolean;
  /** False while the launch animation plays: the halos fade in once it becomes true. */
  revealed: boolean;
  /** False: no halos, only the plain background (Neutre, or switched off: sheet 041). */
  showHalos?: boolean;
}

function AmbientBackgroundComponent({ visible, revealed, showHalos = true }: AmbientBackgroundProps) {
  const { mode, theme, estNeutre } = useTheme();
  // The halos take the colours of the theme (sheet 042)
  const colorChoice = useEtatAppli((state) => state.choixCouleurs);
  const haloColors = useMemo(() => halosDuChoix(colorChoice), [colorChoice]);
  // The plain background of a light page: the gray-blue of Neutre, or the cream of Clair (sheet 041)
  const lightBase = estNeutre ? theme.surface.base : paletteClaire.surface.base;
  const { width: screenWidth } = useWindowDimensions();
  const reducedMotion = useReducedMotion();
  const [halos] = useState(selectHalos);
  const [isAppActive, setIsAppActive] = useState(AppState.currentState === 'active');
  // The layer of the other theme only exists during the crossfade.
  const [modes, setModes] = useState<readonly ModeAmbiance[]>([mode]);

  const clock = useSharedValue(0);
  const darkness = useSharedValue(mode === 'dark' ? 1 : 0);
  const haloOpacity = useSharedValue(0);

  const advanceClock = useCallback(
    (frame: { timeSincePreviousFrame: number | null }) => {
      'worklet';
      clock.value += Math.min(frame.timeSincePreviousFrame ?? 0, AMBIANCE_PAS_MAX_MS);
    },
    [clock]
  );
  const frameCallback = useFrameCallback(advanceClock, false);

  const isRunning = halos.length > 0 && !reducedMotion && visible && revealed && isAppActive && showHalos;

  useEffect(() => {
    frameCallback.setActive(isRunning);
  }, [frameCallback, isRunning]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      setIsAppActive(state === 'active');
    });
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    const target = mode === 'dark' ? 1 : 0;
    if (darkness.value === target) return;

    setModes(BOTH_MODES);
    darkness.value = withTiming(target, { duration: AMBIANCE_FONDU_THEME_MS }, (finished) => {
      if (finished) runOnJS(setModes)([mode]);
    });
  }, [mode, darkness]);

  // The halos fade in once revealed, and fade out when switched off (sheet 041)
  useEffect(() => {
    if (revealed) {
      haloOpacity.value = withTiming(showHalos ? 1 : 0, { duration: AMBIANCE_FONDU_APPARITION_MS });
    }
  }, [revealed, showHalos, haloOpacity]);

  const baseStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      darkness.value,
      [0, 1],
      [lightBase, paletteSombre.surface.base]
    ),
  }));

  const halosStyle = useAnimatedStyle(() => ({
    opacity: haloOpacity.value,
  }));

  return (
    <View
      style={styles.root}
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Animated.View style={[StyleSheet.absoluteFill, baseStyle]} />
      <Animated.View style={[StyleSheet.absoluteFill, halosStyle]}>
        {halos.map((halo, index) => (
          <AmbientHalo
            key={halo.id}
            halo={haloColors[index] ? { ...halo, couleur: haloColors[index] } : halo}
            screenWidth={screenWidth}
            clock={clock}
            darkness={darkness}
            modes={modes}
            isStatic={reducedMotion}
          />
        ))}
      </Animated.View>
    </View>
  );
}

export const AmbientBackground = memo(AmbientBackgroundComponent);

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
  },
  halo: {
    position: 'absolute',
  },
});
