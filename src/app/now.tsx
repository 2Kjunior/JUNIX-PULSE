/**
 * Maintenant, en plein écran : une seule chose à la fois, pour ceux qui ont du mal à démarrer.
 * Fait ou Plus tard, et la suivante arrive ; Passer la laisse telle quelle pour l'instant. Quand
 * plus rien ne presse, Pulse le dit. Aucun dégradé, aucune animation imposée.
 */

import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ErrorState, LoadingState } from '@/components/feedback/States';
import { DeadlineBadge } from '@/components/tasks/DeadlineBadge';
import { GlowCard } from '@/components/ui/GlowCard';
import { Rayon, Espacement, Typographie } from '@/constants/theme';
import type { PaletteTheme } from '@/constants/palettes';
import { PulseMascot } from '@/features/mascot/PulseMascot';
import { useNowActions, useNowSubtitle } from '@/features/now/use-now-actions';
import { useTheme } from '@/hooks/use-theme';
import { useStylesDuTheme } from '@/hooks/use-styles-du-theme';
import { useT } from '@/i18n';
import { NowUseCases, type NowState } from '@/use-cases/now-use-cases';
import { fermerEcran } from '@/utils/navigation';
import { hexVersRgba } from '@/utils/couleur';

export default function NowScreen() {
  const t = useT();
  const insets = useSafeAreaInsets();
  const { palette } = useTheme();
  const styles = useStylesDuTheme(makeNowStyles);
  const subtitleOf = useNowSubtitle();

  const [state, setState] = useState<NowState | null>(null);
  const [failed, setFailed] = useState(false);
  // Skipped for now: left as they are, they come back once the others are seen
  const [skipped, setSkipped] = useState<string[]>([]);

  const load = useCallback(async () => {
    try {
      setState(await NowUseCases.load());
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load])
  );

  const actions = useNowActions(load);

  const queue = useMemo(() => state?.queue ?? [], [state]);
  const current = useMemo(() => queue.find(item => !skipped.includes(`${item.sorte}-${item.id}`)) ?? queue[0] ?? null, [queue, skipped]);
  const position = current ? queue.indexOf(current) + 1 : 0;

  const skip = () => {
    if (!current) return;
    const key = `${current.sorte}-${current.id}`;
    // Everything skipped once: the round starts again from the first one
    setSkipped(previous => (previous.length + 1 >= queue.length ? [] : [...previous, key]));
  };

  if (failed) return <ErrorState message={t('now.error')} onRetry={load} />;
  if (!state) return <LoadingState />;

  const late = current?.sorte === 'reminder' && current.enRetard;

  return (
    <View style={[styles.container, { paddingTop: insets.top + Espacement.md, paddingBottom: insets.bottom + Espacement.lg }]}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.closeBtn}
          onPress={() => fermerEcran()}
          accessibilityRole="button"
          accessibilityLabel={t('common.close')}
          testID="now-close"
        >
          <Ionicons name="close" size={24} color={palette.texte.principal} />
        </TouchableOpacity>
        <Text style={styles.headerTitle} accessibilityRole="header">
          {t('now.title')}
        </Text>
        <Text style={styles.position}>{current ? t('now.position', { index: position, total: queue.length }) : ''}</Text>
      </View>

      {!current ? (
        <View style={styles.empty}>
          <PulseMascot mood="happy" size={96} />
          <Text style={styles.emptyTitle}>{t('now.emptyTitle')}</Text>
          <Text style={styles.emptyBody}>{t('now.emptyBody')}</Text>
          <TouchableOpacity style={styles.secondaryBtn} onPress={() => fermerEcran()} accessibilityRole="button">
            <Text style={styles.secondaryText}>{t('now.back')}</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <View style={styles.center}>
            <GlowCard tone={current.priority === 'URGENT' || late ? 'attention' : 'primary'} testID="now-current">
              <View style={styles.cardInner}>
                <View style={styles.kindRow}>
                  <Ionicons
                    name={current.sorte === 'reminder' ? 'notifications-outline' : 'checkbox-outline'}
                    size={16}
                    color={late ? palette.priorite.HIGH : palette.principal.defaut}
                  />
                  <Text style={[styles.kind, late && { color: palette.priorite.HIGH }]}>{subtitleOf(current)}</Text>
                </View>
                <Text style={styles.title} accessibilityRole="header">
                  {current.title}
                </Text>
                {current.sorte === 'task' && <DeadlineBadge dueDate={current.dueDate} />}
                <TouchableOpacity
                  style={styles.openLink}
                  onPress={() =>
                    current.sorte === 'reminder'
                      ? router.push({ pathname: '/reminders/[id]', params: { id: current.id } })
                      : router.push(`/tasks/${current.id}`)
                  }
                  accessibilityRole="link"
                >
                  <Text style={styles.openText}>{t('common.edit')}</Text>
                  <Ionicons name="chevron-forward" size={14} color={palette.principal.defaut} />
                </TouchableOpacity>
              </View>
            </GlowCard>
          </View>

          <View style={styles.actions}>
            <TouchableOpacity
              style={[styles.bigBtn, styles.doneBtn]}
              onPress={() => actions.done(current)}
              accessibilityRole="button"
              accessibilityLabel={`${t('now.done')} : ${current.title}`}
              testID="now-full-done"
            >
              <Ionicons name="checkmark" size={22} color={palette.succes.defaut} />
              <Text style={[styles.bigText, { color: palette.succes.defaut }]}>{t('now.done')}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.bigBtn}
              onPress={() => actions.later(current)}
              accessibilityRole="button"
              accessibilityLabel={t(current.sorte === 'reminder' ? 'now.laterReminderA11y' : 'now.laterTaskA11y')}
              testID="now-full-later"
            >
              <Ionicons name="time-outline" size={22} color={palette.texte.principal} />
              <Text style={styles.bigText}>{t('now.later')}</Text>
            </TouchableOpacity>
            {queue.length > 1 && (
              <TouchableOpacity
                style={styles.skipBtn}
                onPress={skip}
                accessibilityRole="button"
                accessibilityLabel={t('now.skipA11y')}
                testID="now-skip"
              >
                <Text style={styles.secondaryText}>{t('now.skip')}</Text>
                <Ionicons name="play-skip-forward-outline" size={16} color={palette.texte.variante} />
              </TouchableOpacity>
            )}
          </View>
        </>
      )}
    </View>
  );
}

const makeNowStyles = (theme: PaletteTheme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.surface.base,
      paddingHorizontal: Espacement.lg,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Espacement.sm,
    },
    closeBtn: {
      width: 44,
      height: 44,
      borderRadius: 22,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.verre.controle.backgroundColor,
    },
    headerTitle: {
      ...Typographie.titreGrand,
      color: theme.texte.principal,
      fontWeight: '700',
      flex: 1,
      textAlign: 'center',
    },
    position: {
      ...Typographie.etiquetteMoyenne,
      color: theme.texte.variante,
      minWidth: 44,
      textAlign: 'right',
    },
    center: {
      flex: 1,
      justifyContent: 'center',
    },
    cardInner: {
      gap: Espacement.md,
      paddingVertical: Espacement.lg,
    },
    kindRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Espacement.xs,
    },
    kind: {
      ...Typographie.etiquetteGrande,
      color: theme.principal.defaut,
    },
    title: {
      ...Typographie.affichageMoyen,
      color: theme.texte.principal,
      fontWeight: '700',
    },
    openLink: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'flex-start',
      gap: 2,
      minHeight: 44,
    },
    openText: {
      ...Typographie.etiquetteGrande,
      color: theme.principal.defaut,
    },
    actions: {
      gap: Espacement.sm,
    },
    bigBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: Espacement.sm,
      minHeight: 56,
      borderRadius: Rayon.plein,
      backgroundColor: theme.verre.controle.backgroundColor,
      borderWidth: 1,
      borderColor: theme.verre.controle.borderColor,
    },
    doneBtn: {
      backgroundColor: hexVersRgba(theme.succes.defaut, theme.mode === 'light' ? 0.12 : 0.16),
      borderColor: hexVersRgba(theme.succes.defaut, 0.45),
    },
    bigText: {
      ...Typographie.titreMoyen,
      color: theme.texte.principal,
      fontWeight: '700',
    },
    skipBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: Espacement.xs,
      minHeight: 44,
    },
    secondaryBtn: {
      minHeight: 44,
      paddingHorizontal: Espacement.lg,
      justifyContent: 'center',
      borderRadius: Rayon.plein,
      backgroundColor: theme.verre.controle.backgroundColor,
    },
    secondaryText: {
      ...Typographie.etiquetteGrande,
      color: theme.texte.variante,
    },
    empty: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      gap: Espacement.md,
    },
    emptyTitle: {
      ...Typographie.titreGrand,
      color: theme.texte.principal,
      fontWeight: '700',
      textAlign: 'center',
    },
    emptyBody: {
      ...Typographie.corpsMoyen,
      color: theme.texte.variante,
      textAlign: 'center',
      maxWidth: 300,
    },
  });
