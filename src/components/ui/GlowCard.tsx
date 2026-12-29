/**
 * GlowCard — carte unique de Junix Pulse.
 *
 * Anatomie (de bas en haut) :
 * 1) Bordure 1px éclairée (haut et gauche)
 * 2) Flou d'arrière-plan (iOS et web ; translucide sans flou sur Android)
 * 3) Remplissage translucide en dégradé, qui laisse passer le fond ambiant
 * 4) Reflet diagonal du verre depuis le coin supérieur gauche
 * 5) Lueur de coin (LinearGradient absolu, pointerEvents="none")
 * 6) Reflet supérieur (1px blanc) et liseré du tone autour du coin supérieur droit
 * 7) Contenu (children)
 * 8) Pied optionnel (footer), séparé par un filet
 *
 * La couleur ("tone") suit toujours le SENS (priorité, statut), jamais la
 * décoration. "neutral" n'a aucune lueur : c'est la carte ordinaire par défaut.
 *
 * "Réduire la transparence" (réglage système) : carte opaque, sans flou ni reflet.
 *
 * Accessibilité : la lueur est un renfort visuel, jamais l'unique indicateur
 * (règle BR-025). Contraste texte ≥ 4,5:1 vérifié pour les deux modes.
 */
import { memo, useEffect, type ReactNode } from 'react';
import { View, Pressable, StyleSheet, type StyleProp, type ViewStyle, Platform } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  Easing,
  useReducedMotion,
} from 'react-native-reanimated';

import { Lueur, MesuresCarteLumineuse, type TonLueur } from '@/constants/theme';
import { useSwipeAccessibilityProps } from '@/components/ui/swipe-accessibility';
import { useCardMenu } from '@/components/ui/CardMenu';
import { useTransparenceReduite } from '@/hooks/use-transparence-reduite';
import { useTheme } from '@/hooks/use-theme';
import { couleursDuChoix, pastillePour } from '@/constants/themes-couleurs';
import { useEtatAppli } from '@/store/etat-appli';
import { hexVersRgba, melangerHex, PART_FOND_PALE } from '@/utils/couleur';

export type GlowCardSize = 'list' | 'hero';
export type GlowCardIntensity = 'soft' | 'default';

/** Configuration de latence et d'entrée progressive (Fade In Up + Stagger) */
export const GLOW_CARD_ANIMATION = {
  duration: 380, // Durée perceptible et fluide (380ms)
  staggerStep: 50, // Pas de cascade par carte (50ms)
  maxDelay: 300, // Plafond maximal de cascade (300ms)
  translateYStart: 16, // Déplacement subtil vers le haut (16px)
} as const;

export interface GlowCardProps {
  tone?: TonLueur;
  size?: GlowCardSize;
  intensity?: GlowCardIntensity;
  onPress?: () => void;
  children: ReactNode;
  footer?: ReactNode;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  /** The inside padding, for a small card at its time in the Planning (sheet 027); default 15 x 14. */
  contentStyle?: StyleProp<ViewStyle>;
  /** The card takes the whole height it is given (a card sized by its length, sheet 027). */
  fill?: boolean;
  accessibilityLabel?: string;
  /** Index de la carte dans une liste pour orchestrer la cascade (stagger) */
  index?: number;
  /** Délai personnalisé explicite en ms (optionnel) */
  delay?: number;
  /** Désactive l'animation d'entrée si nécessaire */
  disableEntranceAnimation?: boolean;
  /** The colour chosen for the card (sheet 043): its glow and its rim take it, whatever the tone. */
  accentColor?: string;
  /** Without glass, the whole card takes this colour (sheet 066 b): the Planning cards. */
  solidColor?: string;
}

// Teintes Glow en mode clair (Section 10 du Master Prompt)
export const GlowLight: Record<TonLueur, string> = {
  neutral: 'transparent',
  info: '#0284C7',
  primary: '#7C3AED',
  attention: '#D97706',
  urgent: '#DC2626',
  success: '#16A34A',
} as const;

function GlowCardInner({
  tone = 'neutral',
  size = 'list',
  intensity = 'default',
  onPress,
  children,
  footer,
  style,
  testID,
  contentStyle,
  fill = false,
  accessibilityLabel,
  index,
  delay,
  disableEntranceAnimation = false,
  accentColor,
  solidColor,
}: GlowCardProps) {
  const { estSombre } = useTheme();
  const reduceTransparency = useTransparenceReduite();
  const neutral = useEtatAppli(state => state.modeTheme === 'neutral');
  const swipeAccessibility = useSwipeAccessibilityProps();
  // In a row with actions, a long press opens them in a menu (sheet 024)
  const openMenu = useCardMenu(accessibilityLabel ?? '');
  const reducedMotion = useReducedMotion();
  const isReduced = !!reducedMotion || !!disableEntranceAnimation;

  const opacity = useSharedValue(isReduced ? 1 : 0);
  const translateY = useSharedValue(isReduced ? 0 : GLOW_CARD_ANIMATION.translateYStart);
  const pressScale = useSharedValue(1);

  useEffect(() => {
    if (isReduced) {
      opacity.value = 1;
      translateY.value = 0;
      return;
    }

    const calculatedDelay =
      delay !== undefined
        ? delay
        : Math.min(GLOW_CARD_ANIMATION.maxDelay, (index ?? 0) * GLOW_CARD_ANIMATION.staggerStep);

    opacity.value = withDelay(
      calculatedDelay,
      withTiming(1, {
        duration: GLOW_CARD_ANIMATION.duration,
        easing: Easing.out(Easing.cubic),
      })
    );

    translateY.value = withDelay(
      calculatedDelay,
      withTiming(0, {
        duration: GLOW_CARD_ANIMATION.duration,
        easing: Easing.out(Easing.cubic),
      })
    );
  }, [isReduced, delay, index, opacity, translateY]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [
      { translateY: translateY.value },
      { scale: pressScale.value },
    ],
  }));

  // The « primary » glow takes the main colour of the theme; violet keeps the glow of before (sheet 042)
  const mainColor = useEtatAppli(state => couleursDuChoix(state.choixCouleurs).primary);
  const accentHex = accentColor
    ? accentColor
    : tone === 'primary' && mainColor !== 'violet'
      ? estSombre ? pastillePour(mainColor).halo.dark : pastillePour(mainColor).light.defaut
      : estSombre ? Lueur[tone] : GlowLight[tone];
  const hasGlow = tone !== 'neutral' || Boolean(accentColor);
  const radius = size === 'hero' ? MesuresCarteLumineuse.rayonGrande : MesuresCarteLumineuse.rayonListe;

  // Opacités de coin selon le mode
  const glowOpacity = estSombre
    ? MesuresCarteLumineuse.opaciteLueurCoin[intensity]
    : (intensity === 'soft' ? 0.10 : 0.16);
  const glowMidOpacity = estSombre
    ? MesuresCarteLumineuse.opaciteLueurCoinMilieu[intensity]
    : (intensity === 'soft' ? 0.04 : 0.06);

  const glass = estSombre ? MesuresCarteLumineuse.verre.dark : MesuresCarteLumineuse.verre.light;

  const accentRim = hasGlow
    ? hexVersRgba(accentHex, estSombre ? MesuresCarteLumineuse.opaciteBordureForte : 0.40)
    : 'transparent';

  // Bordure : la lumière accroche le haut et la gauche. Sur le verre, le tone passe par le
  // liseré du coin ; sans transparence, il colore la bordure comme sur une carte pleine.
  const accentEdge = hasGlow && reduceTransparency ? accentRim : null;
  const borderStyle: ViewStyle = {
    borderTopColor: accentEdge ?? glass.bordEclaire,
    borderRightColor: accentEdge ?? glass.bordOmbre,
    borderBottomColor: glass.bordOmbre,
    borderLeftColor: glass.bordEclaire,
  };

  // Une ombre native se voit à travers le verre et dessine un rectangle : seuls le web
  // (box-shadow découpée sous la carte) et la carte opaque en portent une.
  const castsShadow = reduceTransparency || Platform.OS === 'web';

  // Halo extérieur statique : attention/urgent
  const showHalo = castsShadow && (tone === 'attention' || tone === 'urgent');
  const haloStyle: ViewStyle | null = showHalo
    ? ({
        boxShadow: estSombre
          ? `0 0 16px 0 ${hexVersRgba(accentHex, MesuresCarteLumineuse.opaciteHalo)}`
          : `0 4px 16px 0 ${hexVersRgba(accentHex, 0.22)}`,
        borderRadius: radius,
      })
    : null;

  // Dégradé de profondeur : verre translucide, ou surface opaque si la transparence est réduite
  const opaqueColors: readonly [string, string] = estSombre
    ? ['rgba(27, 32, 48, 0.72)', 'rgba(20, 24, 36, 0.92)']
    : ['#FFFFFF', '#FBF8FF'];
  // Fond uni inner, uniquement sans transparence
  const opaqueBg = estSombre ? MesuresCarteLumineuse.fond : '#FFFFFF';

  // Sans verre, la carte garde sa couleur : pâle, ou pleine dans le Planning (fiche 066 b).
  // Neutre reste uni, et une carte sans couleur reste une carte ordinaire.
  const colored = reduceTransparency && !neutral && hasGlow;
  const filled = colored && solidColor ? solidColor : null;
  const flat = filled ?? (colored ? melangerHex(opaqueBg, accentHex, PART_FOND_PALE) : null);
  const depthColors: readonly [string, string] = flat
    ? [flat, flat]
    : reduceTransparency ? opaqueColors : glass.remplissage;
  const innerBg = reduceTransparency ? opaqueBg : 'transparent';

  // Android affiche un simple voile sans BlurTargetView : on garde le verre translucide sans flou
  const showBlur = !reduceTransparency && Platform.OS !== 'android';

  // Séparateur de pied
  const separatorColor = estSombre
    ? 'rgba(255, 255, 255, 0.06)'
    : 'rgba(76, 52, 120, 0.08)';

  // Ombre extérieure thématique
  const shadowStyle: ViewStyle | null = !castsShadow
    ? null
    : estSombre
    ? (Platform.select({
        ios: {
          shadowColor: '#000000',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.35,
          shadowRadius: 12,
        },
        android: {
          elevation: 4,
        },
        default: {
          boxShadow: '0 6px 20px -4px rgba(0, 0, 0, 0.40)',
        },
      }) as ViewStyle)
    : (Platform.select({
        ios: {
          shadowColor: '#3C2864',
          shadowOffset: { width: 0, height: 3 },
          shadowOpacity: 0.10,
          shadowRadius: 12,
        },
        android: {
          elevation: 2,
        },
        default: {
          boxShadow: '0 4px 16px -2px rgba(60, 40, 100, 0.10)',
        },
      }) as ViewStyle);

  const content = (
    <View style={[styles.outerWrapper, shadowStyle, { borderRadius: radius }, haloStyle, fill && styles.fill]}>
      <View style={[styles.inner, borderStyle, { backgroundColor: innerBg, borderRadius: radius }, fill && styles.fill]}>
        {showBlur && (
          <BlurView
            intensity={MesuresCarteLumineuse.verre.intensiteFlou}
            tint={estSombre ? 'dark' : 'light'}
            style={StyleSheet.absoluteFill}
            pointerEvents="none"
          />
        )}

        {/* Fond dégradé pour la profondeur */}
        <LinearGradient
          colors={depthColors}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />

        {/* Reflet diagonal du verre */}
        {!reduceTransparency && (
          <LinearGradient
            colors={glass.lustre}
            start={{ x: 0, y: 0 }}
            end={{ x: 0.6, y: 0.7 }}
            style={StyleSheet.absoluteFill}
            pointerEvents="none"
          />
        )}

        {hasGlow && !colored && (
          <LinearGradient
            pointerEvents="none"
            colors={[
              hexVersRgba(accentHex, glowOpacity),
              hexVersRgba(accentHex, glowMidOpacity),
              hexVersRgba(accentHex, 0),
            ]}
            locations={[0, 0.35, 1]}
            start={{ x: 1, y: 0 }}
            end={{ x: 0.55, y: 0.8 }}
            style={StyleSheet.absoluteFill}
          />
        )}

        {/* Liseré spéculaire zénithal, qui prend la couleur du tone vers le coin supérieur droit */}
        {!reduceTransparency && (
          <LinearGradient
            colors={['transparent', glass.eclat, hasGlow ? accentRim : 'transparent']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.topHighlight}
            pointerEvents="none"
          />
        )}
        {!reduceTransparency && hasGlow && (
          <LinearGradient
            colors={[accentRim, hexVersRgba(accentHex, 0)]}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={styles.sideHighlight}
            pointerEvents="none"
          />
        )}

        <View style={[styles.content, contentStyle]}>{children}</View>

        {footer ? (
          <View style={styles.footer}>
            <View style={[styles.footerSeparator, { backgroundColor: separatorColor }]} />
            {footer}
          </View>
        ) : null}
      </View>
    </View>
  );

  if (!onPress) {
    return (
      <Animated.View
        style={[style, animatedStyle]}
        testID={testID}
        accessibilityLabel={accessibilityLabel}
        accessible={swipeAccessibility.accessibilityActions ? true : undefined}
        {...swipeAccessibility}
      >
        {content}
      </Animated.View>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      onLongPress={openMenu}
      onPressIn={() => {
        if (reducedMotion) return;
        pressScale.value = withTiming(0.98, { duration: 100 });
      }}
      onPressOut={() => {
        if (reducedMotion) return;
        pressScale.value = withTiming(1, { duration: 150 });
      }}
      style={style}
      testID={testID}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      {...swipeAccessibility}
      hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
    >
      <Animated.View style={reducedMotion ? undefined : animatedStyle}>{content}</Animated.View>
    </Pressable>
  );
}

export const GlowCard = memo(GlowCardInner);

const styles = StyleSheet.create({
  outerWrapper: {
    minHeight: 44, // zone tactile >= 44dp
  },
  inner: {
    borderWidth: 1,
    overflow: 'hidden',
  },
  topHighlight: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    zIndex: 2,
  },
  sideHighlight: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 1,
    height: '60%',
    zIndex: 2,
  },
  fill: {
    flex: 1,
    minHeight: 0,
  },
  content: {
    paddingHorizontal: 15,
    paddingVertical: 14,
  },
  footer: {
    paddingHorizontal: 15,
    paddingBottom: 12,
  },
  footerSeparator: {
    height: 1,
    marginBottom: 10,
  },
});
