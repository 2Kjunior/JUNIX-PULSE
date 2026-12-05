/**
 * HomeTour: Pulse shows the home screen in four stops, once.
 *
 * A ring is drawn around each target and a bubble says what it is, with "Suivant" and "Passer".
 * It never blocks: the rest of the screen stays usable, and "Passer" ends it at any time.
 * It starts a moment after the home screen shows, only for a user who has the mascot on and has
 * not seen it. "Revoir la présentation" in the settings gives it back.
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { resolveMascotMessage } from '@/domain/rules/mascot-message-rules';
import {
  MIN_TOUR_STOPS,
  placeTourBubble,
  planTour,
  relativeToLayer,
  TOUR_BUBBLE_MAX_WIDTH,
  SCREEN_TOURS,
  TourId,
  TourRect,
  TourScreen,
  TourStopId,
} from '@/domain/rules/mascot-tour-rules';
import { SettingsRepository } from '@/repositories/settings-repository';
import { hasSeenTip, markTipSeen } from '@/services/mascot/mascot-tips-service';
import { useTheme } from '@/hooks/use-theme';
import { useT } from '@/i18n';

import { MascotBubble } from './MascotBubble';
import { PulseMascot } from './PulseMascot';
import { measureTourTarget } from './TourTarget';
import { useMascotPreferences } from './use-mascot-preferences';

const START_DELAY_MS = 1500;
const START_ATTEMPTS = 4;
const RESIZE_SETTLE_MS = 350;
const TAB_BAR_RESERVE_DP = 110;
const SIDE_MARGIN_DP = 16;
const MASCOT_COLUMN_DP = 60;
const RING_WIDTH = 2;

/** True while a tour is on, so a first visit tip does not talk over it. */
let tourRunning = false;
export function isHomeTourRunning(): boolean {
  return tourRunning;
}

/** ⓘ in a tab's header (sheet 045): gives its tour again, now, even if it was seen. */
const replayListeners = new Set<(tour: TourId) => void>();
export function replayTour(tour: TourId): void {
  replayListeners.forEach(listener => listener(tour));
}

interface ActiveTour {
  stops: TourStopId[];
  index: number;
  rect: TourRect;
}

/** The tour of one tab (sheet 045); the home screen's by default. */
export function HomeTour({ tour: tourId = 'home' }: { tour?: TourId }) {
  const definition = SCREEN_TOURS[tourId];
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { palette } = useTheme();
  const t = useT();
  const { preferences, settings } = useMascotPreferences();

  const [tour, setTour] = useState<ActiveTour | null>(null);
  const [displayName, setDisplayName] = useState<string | null>(null);
  const [bubbleHeight, setBubbleHeight] = useState<number | null>(null);
  const startedRef = useRef(false);
  // ⓘ: the tour starts again at once, seen or not, Pulse on or off
  const [replay, setReplay] = useState(0);
  useEffect(() => {
    const listener = (asked: TourId) => {
      if (asked !== tourId) return;
      startedRef.current = false;
      setReplay(count => count + 1);
    };
    replayListeners.add(listener);
    return () => {
      replayListeners.delete(listener);
    };
  }, [tourId]);
  const layerRef = useRef<React.ComponentRef<typeof View>>(null);

  // A target is measured in window coordinates, the ring is drawn in the layer's own: on some
  // Android phones the two origins differ (status bar), so the layer is measured the same way
  const measureStop = useCallback(async (id: TourStopId): Promise<TourRect | null> => {
    const rect = await measureTourTarget(id);
    const layer = layerRef.current;
    if (!rect || !layer) return rect;
    const origin = await new Promise<{ x: number; y: number }>(resolve => {
      layer.measureInWindow((x, y) => resolve({ x, y }));
    });
    return relativeToLayer(rect, origin);
  }, []);

  const screen: TourScreen = {
    width,
    height,
    topInset: insets.top,
    bottomReserve: TAB_BAR_RESERVE_DP + insets.bottom,
  };
  const screenRef = useRef(screen);
  screenRef.current = screen;

  const finish = useCallback(() => {
    tourRunning = false;
    setTour(null);
    void markTipSeen(definition.tipId);
  }, [definition.tipId]);

  // Start once, a moment after the home screen shows
  useEffect(() => {
    const forced = replay > 0;
    if ((settings.presence === 'off' && !forced) || startedRef.current) return;
    let active = true;
    let timer: ReturnType<typeof setTimeout>;

    const attempt = async (remaining: number) => {
      if (!active || (!forced && (await hasSeenTip(definition.tipId)))) return;

      const measured: Partial<Record<TourStopId, TourRect | null>> = {};
      for (const stop of definition.stops) measured[stop.id] = await measureStop(stop.id);
      const stops = planTour(measured, screenRef.current, definition.stops, tourId === 'home' ? MIN_TOUR_STOPS : 1);
      if (!active) return;
      if (stops.length === 0) {
        // The screen is not laid out yet: look again shortly, a few times at most
        if (remaining > 1) timer = setTimeout(() => void attempt(remaining - 1), START_DELAY_MS);
        return;
      }

      const saved = await SettingsRepository.get().catch(() => null);
      if (!active) return;
      setDisplayName(saved?.displayName ?? null);

      const first = measured[stops[0]];
      if (!first) return;
      startedRef.current = true;
      tourRunning = true;
      setTour({ stops, index: 0, rect: first });
    };

    timer = setTimeout(() => void attempt(START_ATTEMPTS), forced ? 0 : START_DELAY_MS);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [settings.presence, measureStop, definition, replay, tourId]);

  // Leaving the screen ends the tour for good: it has been shown
  useEffect(() => {
    return () => {
      tourRunning = false;
    };
  }, []);

  const next = useCallback(async () => {
    if (!tour) return;
    const index = tour.index + 1;
    if (index >= tour.stops.length) {
      finish();
      return;
    }
    // Measure again: the layout may have moved since the start
    const rect = await measureStop(tour.stops[index]);
    if (!rect) {
      finish();
      return;
    }
    setTour({ ...tour, index, rect });
  }, [tour, finish, measureStop]);

  // Turning the phone, folding it or resizing the window moves the targets: measure the stop again
  const stopId = tour ? tour.stops[tour.index] : null;
  useEffect(() => {
    if (!stopId) return;
    let active = true;
    // The new layout is in place a moment after the window changes size
    const timer = setTimeout(async () => {
      const rect = await measureStop(stopId);
      if (active && rect) setTour(current => (current ? { ...current, rect } : current));
    }, RESIZE_SETTLE_MS);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [width, height, stopId, measureStop]);

  // The layer is always there, empty and transparent, so it can be measured before the tour starts
  const layer = (content: React.ReactNode) => (
    <View ref={layerRef} collapsable={false} pointerEvents="box-none" style={StyleSheet.absoluteFill}>
      {content}
    </View>
  );

  if (!tour || (settings.presence === 'off' && replay === 0)) return layer(null);

  const stop = definition.stops.find(item => item.id === tour.stops[tour.index]);
  if (!stop) return layer(null);

  const placement = placeTourBubble(tour.rect, screen, bubbleHeight ?? undefined);
  const text = resolveMascotMessage(stop.message, {}, preferences, displayName);
  if (!text) return layer(null);

  const last = tour.index === tour.stops.length - 1;
  const position = t('homeTour.position', { current: tour.index + 1, total: tour.stops.length });

  return (
    <View ref={layerRef} collapsable={false} pointerEvents="box-none" style={StyleSheet.absoluteFill}>
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          left: placement.highlight.x,
          top: placement.highlight.y,
          width: placement.highlight.width,
          height: placement.highlight.height,
          borderRadius: 18,
          borderWidth: RING_WIDTH,
          borderColor: palette.principal.defaut,
        }}
      />
      <View
        pointerEvents="box-none"
        style={{
          position: 'absolute',
          left: SIDE_MARGIN_DP,
          right: SIDE_MARGIN_DP,
          top: placement.top,
          flexDirection: 'row',
          alignItems: 'flex-start',
          gap: 4,
        }}
        onLayout={event => {
          // The bubble grows with the user's text size: place it from its real height
          const measured = Math.round(event.nativeEvent.layout.height);
          setBubbleHeight(previous => (previous !== null && Math.abs(previous - measured) < 2 ? previous : measured));
        }}
      >
        <View pointerEvents="none" style={{ width: MASCOT_COLUMN_DP, alignItems: 'center', paddingTop: 8 }}>
          {/* Still: the home screen already has its own animated mascot behind this one */}
          <PulseMascot mood="happy" size={40} pose="pointAt" pointAt={{ arm: 'right', angleDeg: -90 }} animated={false} />
        </View>
        <MascotBubble
          key={tour.index}
          text={text}
          maxWidth={Math.min(TOUR_BUBBLE_MAX_WIDTH, width - SIDE_MARGIN_DP * 2 - MASCOT_COLUMN_DP - 4)}
          tailSide="left"
          solid
          actions={[
            { label: t('common.skip'), onPress: finish, accessibilityLabel: t('homeTour.skipA11y') },
            {
              label: last ? t('homeTour.finish') : t('homeTour.next', { position }),
              onPress: next,
              primary: true,
              accessibilityLabel: last ? t('homeTour.finishA11y') : t('homeTour.nextA11y', { position }),
            },
          ]}
        />
      </View>
    </View>
  );
}
