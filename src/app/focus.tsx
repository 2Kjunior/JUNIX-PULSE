/**
 * Écran Focus Timer / Minuteur Pomodoro (src/app/focus.tsx).
 * 
 * Fonctionnalités :
 * - Cadran circulaire SVG avec progression en temps réel.
 * - Deux modes exclusifs de sélection : Raccourcis (presets) OU Ajustement libre (custom).
 * - Gestion du décompte d'horloge local avec états idle / running / paused / completed.
 * - Liaison optionnelle avec une tâche pour le suivi du travail accompli.
 * - Respect de la charte graphique Midnight Glow, contrastes AA et zéro emoji.
 */

import { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Circle } from 'react-native-svg';

import {
  SeanceFocus,
  DureeFocus,
  DUREES_FOCUS,
  creerSeanceFocus,
  appliquerDuree,
  ajusterDuree,
  demarrerSeanceFocus,
  mettreEnPauseSeanceFocus,
  reinitialiserSeanceFocus,
  recalerSeanceFocus,
  formaterTempsRestant,
  progressionFocus,
  minutesFocusPourTache,
} from '@/domain/rules/regles-focus';
import { useTheme } from '@/hooks/use-theme';
import { useStylesDuTheme } from '@/hooks/use-styles-du-theme';
import { useEtatAppli } from '@/store/etat-appli';
import { Button } from '@/components/ui/Button';
import { Rayon, Espacement, Typographie, PoliceTitres } from '@/constants/theme';
import type { PaletteTheme } from '@/constants/palettes';
import { NotificationService } from '@/services/notification-service';
import { emitMascotEvent } from '@/services/mascot/mascot-event-bus';
import { setMascotFocusState } from '@/services/mascot/mascot-runtime';
import { addFocusMinutes } from '@/services/focus-stats-service';
import { PulseMascot } from '@/features/mascot/PulseMascot';
import { GlassAlert } from '@/components/feedback/GlassAlert';
import { useDurationLabel } from '@/components/create/form/DurationField';
import { planFocus } from '@/domain/rules/regles-duree';
import { TaskRepository } from '@/repositories/task-repository';
import { TaskUseCases } from '@/use-cases/task-use-cases';
import { useT } from '@/i18n';

const CIRCLE_SIZE = 260;
const STROKE_WIDTH = 12;
const RADIUS = (CIRCLE_SIZE - STROKE_WIDTH) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export default function FocusScreen() {
  const t = useT();
  const insets = useSafeAreaInsets();
  const { palette, estSombre } = useTheme();
  const styles = useStylesDuTheme(makeFocusStyles);
  const { afficherBandeau } = useEtatAppli();

  const params = useLocalSearchParams<{ taskId?: string; taskTitle?: string; minutes?: string; done?: string }>();
  // A task with a time to do it is done in sessions of 50 min (sheet 033); its Focus time so far
  const taskMinutes = Number(params.minutes) || undefined;
  const [doneMinutes, setDoneMinutes] = useState(() => Math.max(0, Number(params.done) || 0));
  const plan = params.taskId ? planFocus(taskMinutes, doneMinutes) : null;
  const durationLabel = useDurationLabel();

  const [session, setSession] = useState<SeanceFocus>(() =>
    creerSeanceFocus({
      // From a task: its next session (sheet 033), otherwise 25 minutes
      ...minutesFocusPourTache(planFocus(taskMinutes, Math.max(0, Number(params.done) || 0))?.minutesSeance ?? taskMinutes),
      taskId: params.taskId,
      titreTache: params.taskTitle,
    })
  );

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const endsAtRef = useRef(0);

  // ─── Horloge du minuteur ───────────────────────────────────────────────────
  useEffect(() => {
    if (session.etat === 'running') {
      // La fin est programmée dès le départ : elle sonne même si l'application passe en arrière-plan
      endsAtRef.current = Date.now() + session.secondesRestantes * 1000;
      NotificationService.scheduleFocusEnd(
        new Date(endsAtRef.current),
        session.titreTache
          ? t('focus.endNotifTask', { title: session.titreTache })
          : t('focus.endNotif')
      );
      timerRef.current = setInterval(() => {
        // Only the clock here: what the end of a session does is in the effect below (sheet 033),
        // never inside a state update, where it would update other components while rendering
        setSession((prev) => recalerSeanceFocus(prev, endsAtRef.current));
      }, 1000);
    } else {
      if (session.etat !== 'completed') NotificationService.cancelFocusEnd();
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the timer follows the session state; the remaining seconds it reads change every second
  }, [session.etat, afficherBandeau]);

  // The end of a session of a task (sheet 033): its Focus time is kept, then the person says whether
  // the task is done. It is never ticked by itself: a session over is not the work over
  const finishedRef = useRef(false);
  useEffect(() => {
    if (session.etat !== 'completed') {
      finishedRef.current = false;
      return;
    }
    if (finishedRef.current) return;
    finishedRef.current = true;
    // Kept for the day, even if the app is closed afterwards
    void addFocusMinutes(session.dureeMinutes).catch(() => {});
    emitMascotEvent({ type: 'FOCUS_COMPLETED', durationMinutes: session.dureeMinutes });
    if (!session.taskId) {
      afficherBandeau(t('focus.done'));
      return;
    }
    const taskId = session.taskId;
    const done = doneMinutes + session.dureeMinutes;
    setDoneMinutes(done);
    void TaskRepository.update({ id: taskId, focusMinutes: done, updatedAt: new Date().toISOString() }).catch(() => {});
    GlassAlert.alert(t('focus.taskDoneTitle'), t('focus.taskDoneBody'), [
      {
        text: t('focus.taskNotYet'),
        style: 'cancel',
        // The next session is ready, with what is left
        onPress: () =>
          setSession(
            creerSeanceFocus({
              ...minutesFocusPourTache(planFocus(taskMinutes, done)?.minutesSeance ?? session.dureeMinutes),
              taskId,
              titreTache: session.titreTache,
            })
          ),
      },
      {
        text: t('focus.taskTick'),
        onPress: async () => {
          const task = await TaskRepository.findById(taskId);
          if (task && task.status !== 'COMPLETED') await TaskUseCases.toggleComplete(taskId);
          afficherBandeau(t('focus.taskTicked'));
          // Back to where Focus was opened from; opened from a link, to the To do list
          if (router.canGoBack()) router.back();
          else router.replace('/(tabs)/tasks' as never);
        },
      },
    ]);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, when a session of a task ends
  }, [session.etat]);

  // La mascotte se tait pendant une session : elle doit savoir qu'elle est en cours
  useEffect(() => {
    setMascotFocusState(session.etat);
  }, [session.etat]);

  useEffect(
    () => () => {
      setMascotFocusState('idle');
      // Quitter l'écran met fin à la session : sa notification de fin n'a plus lieu d'être
      NotificationService.cancelFocusEnd();
    },
    []
  );

  // ─── Gestionnaires d'actions ───────────────────────────────────────────────
  const handleTogglePlayPause = () => {
    if (session.etat === 'running') {
      setSession((prev) => mettreEnPauseSeanceFocus(prev));
    } else {
      setSession((prev) => demarrerSeanceFocus(prev));
    }
  };

  const handleReset = () => {
    setSession((prev) => reinitialiserSeanceFocus(prev));
  };

  const handleSelectPreset = (preset: DureeFocus) => {
    if (session.etat === 'running') return;
    setSession((prev) => appliquerDuree(prev, preset));
  };

  const handleAdjustCustom = (deltaMinutes: number) => {
    if (session.etat === 'running') return;
    setSession((prev) => ajusterDuree(prev, deltaMinutes));
  };

  // Progression SVG
  const progress = progressionFocus(session.secondesRestantes, session.dureeMinutes);
  const strokeDashoffset = CIRCUMFERENCE * (1 - progress);

  const isRunning = session.etat === 'running';
  const isCompleted = session.etat === 'completed';

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom + Espacement.md }]}>
      {/* ─── En-tête ──────────────────────────────────────────────────────── */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel={t('common.back')}
        >
          <Ionicons name="chevron-back" size={24} color={palette.texte.principal} />
        </TouchableOpacity>

        <Text style={styles.headerTitle} accessibilityRole="header">{t('pulse.focusTitle')}</Text>

        <TouchableOpacity
          style={styles.headerRightButton}
          onPress={handleReset}
          disabled={session.etat === 'idle'}
          accessibilityRole="button"
          accessibilityLabel={t('focus.resetA11y')}
        >
          <Ionicons
            name="refresh-outline"
            size={22}
            color={session.etat === 'idle' ? palette.texte.inactif : palette.principal.defaut}
          />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* ─── Tâche liée (optionnelle) ──────────────────────────────────────── */}
        {session.titreTache ? (
          <View style={styles.taskBadge}>
            <Ionicons name="checkmark-circle-outline" size={16} color={palette.tertiaire.defaut} />
            <Text style={styles.taskBadgeText} numberOfLines={1}>
              {session.titreTache}
            </Text>
          </View>
        ) : null}
        {/* "Séance 2 sur 6 · 1 h 40 sur 5 h" (sheet 033) */}
        {plan && taskMinutes ? (
          <Text style={styles.sessionLine} testID="focus-session-line">
            {t('focus.sessionLine', {
              session: plan.seance,
              sessions: plan.seances,
              done: durationLabel(Math.min(doneMinutes, taskMinutes)),
              total: durationLabel(taskMinutes),
            })}
          </Text>
        ) : null}

        {/* ─── Pulse se concentre avec vous pendant la session, se réjouit à la fin ─── */}
        <View style={styles.mascot} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
          <PulseMascot
            mood={isCompleted ? 'happy' : session.etat === 'running' || session.etat === 'paused' ? 'focused' : 'calm'}
            size={48}
          />
        </View>

        {/* ─── Cadran Circulaire ────────────────────────────────────────────── */}
        <View style={styles.timerCircleContainer}>
          <Svg width={CIRCLE_SIZE} height={CIRCLE_SIZE} style={styles.svgCircle}>
            {/* Piste d'arrière-plan */}
            <Circle
              cx={CIRCLE_SIZE / 2}
              cy={CIRCLE_SIZE / 2}
              r={RADIUS}
              stroke={estSombre ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)'}
              strokeWidth={STROKE_WIDTH}
              fill="transparent"
            />
            {/* Anneau de progression */}
            <Circle
              cx={CIRCLE_SIZE / 2}
              cy={CIRCLE_SIZE / 2}
              r={RADIUS}
              stroke={isCompleted ? palette.succes.defaut : palette.principal.defaut}
              strokeWidth={STROKE_WIDTH}
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              fill="transparent"
              transform={`rotate(-90 ${CIRCLE_SIZE / 2} ${CIRCLE_SIZE / 2})`}
            />
          </Svg>

          <View style={styles.timerCenterContent}>
            <Text style={styles.timeText}>
              {formaterTempsRestant(session.secondesRestantes)}
            </Text>
            <View style={styles.statusPill}>
              <Text style={styles.statusPillText}>
                {isCompleted
                  ? t('focus.status.done')
                  : isRunning
                  ? t('focus.status.running')
                  : session.etat === 'paused'
                  ? t('habitDetail.statusPaused')
                  : t('focus.status.ready')}
              </Text>
            </View>
          </View>
        </View>

        {/* ─── Contrôles de Durée (Exclusion Mutuelle) ──────────────────────── */}
        <View style={styles.modesSection}>
          <Text style={styles.sectionSubtitle}>
            {session.modeChoix === 'preset'
              ? t('focus.modePreset')
              : t('focus.modeCustom')}
          </Text>

          {/* 1. Raccourcis Rapides (Presets) */}
          <View style={styles.presetRow}>
            {DUREES_FOCUS.map((minutes) => {
              const isSelected =
                session.modeChoix === 'preset' && session.dureeMinutes === minutes;
              return (
                <TouchableOpacity
                  key={minutes}
                  style={[
                    styles.presetButton,
                    isSelected && styles.presetButtonActive,
                    isRunning && styles.buttonDisabled,
                  ]}
                  onPress={() => handleSelectPreset(minutes)}
                  disabled={isRunning}
                  accessibilityRole="button"
                  accessibilityLabel={t('focus.presetA11y', { minutes })}
                  accessibilityState={{ selected: isSelected }}
                >
                  <Text
                    style={[
                      styles.presetButtonText,
                      isSelected && styles.presetButtonTextActive,
                    ]}
                  >
                    {t('tasks.minutes', { minutes })}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* 2. Ajustement Libre (Désélectionne les presets au clic) */}
          <View style={styles.customAdjustmentCard}>
            <Text style={styles.customLabel}>{t('focus.fineTune')}</Text>
            <View style={styles.customButtonsRow}>
              <TouchableOpacity
                style={[styles.adjustBtn, isRunning && styles.buttonDisabled]}
                onPress={() => handleAdjustCustom(-5)}
                disabled={isRunning}
                accessibilityRole="button"
                accessibilityLabel={t('focus.minus5')}
              >
                <Text style={styles.adjustBtnText}>-5m</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.adjustBtn, isRunning && styles.buttonDisabled]}
                onPress={() => handleAdjustCustom(-1)}
                disabled={isRunning}
                accessibilityRole="button"
                accessibilityLabel={t('focus.minus1')}
              >
                <Text style={styles.adjustBtnText}>-1m</Text>
              </TouchableOpacity>

              <View style={styles.customDurationValue}>
                <Text style={styles.customDurationText}>{t('tasks.minutes', { minutes: session.dureeMinutes })}</Text>
              </View>

              <TouchableOpacity
                style={[styles.adjustBtn, isRunning && styles.buttonDisabled]}
                onPress={() => handleAdjustCustom(1)}
                disabled={isRunning}
                accessibilityRole="button"
                accessibilityLabel={t('focus.plus1')}
              >
                <Text style={styles.adjustBtnText}>+1m</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.adjustBtn, isRunning && styles.buttonDisabled]}
                onPress={() => handleAdjustCustom(5)}
                disabled={isRunning}
                accessibilityRole="button"
                accessibilityLabel={t('focus.plus5')}
              >
                <Text style={styles.adjustBtnText}>+5m</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* ─── Boutons d'Action ──────────────────────────────────────────────── */}
        <View style={styles.actionButtonsContainer}>
          <Button
            label={
              isCompleted
                ? t('focus.newSession')
                : isRunning
                ? t('focus.pause')
                : session.etat === 'paused'
                ? t('habits.resume')
                : t('focus.start')
            }
            onPress={handleTogglePlayPause}
            icon={
              isCompleted ? (
                <Ionicons name="refresh" size={20} color="#FFFFFF" />
              ) : isRunning ? (
                <Ionicons name="pause" size={20} color="#FFFFFF" />
              ) : (
                <Ionicons name="play" size={20} color="#FFFFFF" />
              )
            }
            variant="primary"
            style={styles.mainActionButton}
          />

          {(isRunning || session.etat === 'paused') && (
            <TouchableOpacity
              style={styles.stopButton}
              onPress={handleReset}
              accessibilityRole="button"
              accessibilityLabel={t('focus.stopA11y')}
            >
              <Text style={styles.stopButtonText}>{t('focus.stop')}</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

// ─── Styles thématiques ───────────────────────────────────────────────────────
function makeFocusStyles(palette: PaletteTheme) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: palette.surface.base,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: Espacement.lg,
      paddingVertical: Espacement.md,
    },
    backButton: {
      width: 48,
      height: 48,
      borderRadius: Rayon.plein,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: palette.surface.conteneur,
    },
    headerTitle: {
      fontSize: Typographie.enteteMoyen.fontSize,
      fontWeight: Typographie.enteteMoyen.fontWeight,
      color: palette.texte.principal,
      fontFamily: PoliceTitres?.bold,
    },
    headerRightButton: {
      width: 48,
      height: 48,
      borderRadius: Rayon.plein,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: palette.surface.conteneur,
    },
    scrollContent: {
      alignItems: 'center',
      paddingHorizontal: Espacement.lg,
      paddingBottom: Espacement.xl,
    },
    taskBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Espacement.xs,
      paddingHorizontal: Espacement.md,
      paddingVertical: Espacement.xs,
      borderRadius: Rayon.plein,
      backgroundColor: palette.surface.conteneur,
      borderColor: palette.contour.variante,
      borderWidth: 1,
      marginVertical: Espacement.sm,
      maxWidth: '90%',
    },
    taskBadgeText: {
      fontSize: Typographie.etiquetteGrande.fontSize,
      color: palette.texte.principal,
      fontWeight: Typographie.etiquetteGrande.fontWeight,
    },
    sessionLine: {
      ...Typographie.corpsMoyen,
      color: palette.texte.variante,
      textAlign: 'center',
      marginTop: Espacement.xs,
    },
    mascot: {
      alignItems: 'center',
      marginTop: Espacement.md,
      marginBottom: -Espacement.md,
    },
    timerCircleContainer: {
      width: CIRCLE_SIZE,
      height: CIRCLE_SIZE,
      alignItems: 'center',
      justifyContent: 'center',
      marginVertical: Espacement.xl,
    },
    svgCircle: {
      position: 'absolute',
    },
    timerCenterContent: {
      alignItems: 'center',
      justifyContent: 'center',
    },
    timeText: {
      fontSize: 52,
      fontWeight: '700',
      color: palette.texte.principal,
      fontFamily: PoliceTitres?.bold,
      letterSpacing: -1,
    },
    statusPill: {
      paddingHorizontal: Espacement.md,
      paddingVertical: 4,
      borderRadius: Rayon.plein,
      backgroundColor: palette.surface.conteneur,
      marginTop: Espacement.xs,
    },
    statusPillText: {
      fontSize: Typographie.etiquettePetite.fontSize,
      fontWeight: Typographie.etiquettePetite.fontWeight,
      color: palette.principal.defaut,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    modesSection: {
      width: '100%',
      backgroundColor: palette.surface.conteneur,
      borderRadius: Rayon.xl,
      padding: Espacement.md,
      marginBottom: Espacement.lg,
      borderColor: palette.contour.variante,
      borderWidth: 1,
    },
    sectionSubtitle: {
      fontSize: Typographie.etiquettePetite.fontSize,
      fontWeight: Typographie.etiquettePetite.fontWeight,
      color: palette.texte.variante,
      marginBottom: Espacement.sm,
      textAlign: 'center',
      textTransform: 'uppercase',
      letterSpacing: 0.5,
    },
    presetRow: {
      flexDirection: 'row',
      gap: Espacement.sm,
      marginBottom: Espacement.md,
    },
    presetButton: {
      flex: 1,
      paddingVertical: Espacement.sm,
      borderRadius: Rayon.md,
      backgroundColor: palette.surface.base,
      alignItems: 'center',
      justifyContent: 'center',
      borderColor: palette.contour.variante,
      borderWidth: 1,
      minHeight: 48,
    },
    presetButtonActive: {
      backgroundColor: palette.principal.defaut,
      borderColor: palette.principal.defaut,
    },
    presetButtonText: {
      fontSize: Typographie.etiquetteMoyenne.fontSize,
      fontWeight: Typographie.etiquetteMoyenne.fontWeight,
      color: palette.texte.variante,
    },
    presetButtonTextActive: {
      color: '#FFFFFF',
      fontWeight: '700',
    },
    customAdjustmentCard: {
      alignItems: 'center',
      paddingTop: Espacement.xs,
    },
    customLabel: {
      fontSize: Typographie.etiquettePetite.fontSize,
      color: palette.texte.variante,
      marginBottom: Espacement.xs,
    },
    customButtonsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Espacement.xs,
    },
    adjustBtn: {
      paddingHorizontal: Espacement.sm,
      paddingVertical: Espacement.xs,
      borderRadius: Rayon.sm,
      backgroundColor: palette.surface.base,
      borderColor: palette.contour.variante,
      borderWidth: 1,
      minHeight: 48,
      justifyContent: 'center',
    },
    adjustBtnText: {
      fontSize: Typographie.etiquettePetite.fontSize,
      fontWeight: Typographie.etiquettePetite.fontWeight,
      color: palette.texte.principal,
    },
    customDurationValue: {
      paddingHorizontal: Espacement.sm,
    },
    customDurationText: {
      fontSize: Typographie.titreMoyen.fontSize,
      fontWeight: '700',
      color: palette.principal.defaut,
    },
    buttonDisabled: {
      opacity: 0.4,
    },
    actionButtonsContainer: {
      width: '100%',
      alignItems: 'center',
      gap: Espacement.md,
    },
    mainActionButton: {
      width: '100%',
    },
    stopButton: {
      paddingVertical: Espacement.sm,
      paddingHorizontal: Espacement.lg,
      minHeight: 48,
      justifyContent: 'center',
    },
    stopButtonText: {
      fontSize: Typographie.etiquetteGrande.fontSize,
      fontWeight: Typographie.etiquetteGrande.fontWeight,
      color: palette.erreur.defaut,
    },
  });
}
