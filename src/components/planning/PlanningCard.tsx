/**
 * A thing of the Planning drawn as a GlowCard (sheet 027), with the look of the earlier Day view:
 * the badge of its kind (type of moment, RAPPEL, TÂCHE) in its colour, its time, its title, then
 * its place or note, and "Options · Plus tard" on a reminder when there is room.
 * In the Day view its height follows its length: under 60 points it is a single line (time and
 * title), then the badge comes, then the details. In a list (Month view) it takes its own height.
 * The card only draws: touching, the long press and the move belong to DraggableBlock around it.
 */
import { Ionicons } from '@expo/vector-icons';
import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { GlowCard, GlowLight } from '@/components/ui/GlowCard';
import type { AllurePlanning } from '@/constants/allure-planning';
import type { PaletteTheme } from '@/constants/palettes';
import { Lueur, Rayon, Typographie } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useStylesDuTheme } from '@/hooks/use-styles-du-theme';
import { useTransparenceReduite } from '@/hooks/use-transparence-reduite';
import { useT } from '@/i18n';
import { useEtatAppli } from '@/store/etat-appli';
import { encreSur } from '@/utils/couleur';

/** Below this height the card is one line; from the second, it shows its details. */
export const ONE_LINE_HEIGHT = 60;
export const DETAILS_HEIGHT = 104;

export interface PlanningCardProps {
  look: AllurePlanning;
  title: string;
  time: string;
  place?: string | null;
  note?: string | null;
  /** Its height in the Day view; undefined in a list. */
  height?: number;
  /** A task done is shown lighter, with its tick. */
  done?: boolean;
  /** "Options · Plus tard" on a reminder: a touch on the card opens them, as on the earlier Day view. */
  showOptions?: boolean;
  /** Its place in the list, for the arrival of the cards one after the other. */
  index?: number;
  /**
   * A narrow card (three side by side on a phone): the badge keeps its icon only, the title takes
   * two lines and the time goes under it; a one-line card shows its icon and title (its place on
   * the grid already says the time).
   */
  narrow?: boolean;
  /** A very narrow card (three side by side in a day of the Week view): its icon and its title only. */
  tiny?: boolean;
  /** It rings as an Alarm (sheet 031): a small alarm clock next to its time. */
  alarm?: boolean;
  /** « Sans sonnerie » (sheet 064): a crossed-out bell next to its time. */
  silent?: boolean;
}

export const PlanningCard = memo(function PlanningCard({
  look,
  title,
  time,
  place,
  note,
  height,
  done = false,
  showOptions = false,
  index,
  narrow = false,
  tiny = false,
  alarm = false,
  silent = false,
}: PlanningCardProps) {
  const t = useT();
  const { theme } = useTheme();
  const styles = useStylesDuTheme(makePlanningCardStyles);
  const sansVerre = useTransparenceReduite();
  const neutre = useEtatAppli(state => state.modeTheme === 'neutral');
  // Sans verre, la carte du Planning est pleine, comme sur la maquette 066 ; une chose faite reste pâle
  const plein = sansVerre && !neutre && !done && look.ton !== 'neutral'
    ? look.ton === 'urgent' ? (theme.mode === 'light' ? GlowLight.urgent : Lueur.urgent) : look.couleur
    : undefined;
  const encre = plein ? encreSur(plein) : null;
  const couleur = encre ?? look.couleur;
  const texte = encre ? { color: encre } : null;
  const sized = height !== undefined;
  const oneLine = sized && height < ONE_LINE_HEIGHT;
  const details = !sized || height >= DETAILS_HEIGHT;
  const badge = (
    <View style={[styles.badge, { backgroundColor: couleur + (theme.mode === 'light' ? '1F' : '26') }]}>
      <Ionicons name={look.icone} size={11} color={couleur} />
      {!narrow && (
        <Text style={[styles.badgeText, { color: couleur }]} numberOfLines={1}>
          {t(look.cleLibelle).toUpperCase()}
        </Text>
      )}
    </View>
  );

  return (
    <GlowCard
      tone={look.ton}
      // The glow takes the colour of the card, so the theme (sheet 061); red and no glow stay as they are
      accentColor={look.ton === 'neutral' || look.ton === 'urgent' ? undefined : look.couleur}
      solidColor={plein}
      intensity={done ? 'soft' : 'default'}
      index={index}
      fill={sized}
      style={sized ? styles.fill : undefined}
      contentStyle={tiny ? styles.tiny : oneLine ? styles.oneLine : sized ? styles.sized : undefined}
    >
      {tiny ? (
        <View style={styles.tinyContent}>
          <Ionicons name={done ? 'checkmark-circle' : look.icone} size={13} color={couleur} />
          <Text style={[styles.tinyTitle, texte, done && styles.done]} numberOfLines={!sized ? 2 : height > 80 ? 4 : height < ONE_LINE_HEIGHT ? 1 : 2}>
            {title}
          </Text>
          {/* The times of its steps (sheet 069): the week columns of a phone are this narrow */}
          {!!note && (!sized || height >= ONE_LINE_HEIGHT) && (
            <Text style={[styles.tinyNote, texte]} numberOfLines={3} ellipsizeMode="clip">{note}</Text>
          )}
        </View>
      ) : oneLine ? (
        <View style={styles.row}>
          <Ionicons name={done ? 'checkmark-circle' : look.icone} size={13} color={couleur} />
          {!narrow && <Text style={[styles.time, { color: couleur }]}>{time}</Text>}
          {alarm && <Ionicons name="alarm" size={12} color={couleur} accessibilityLabel={t('alertLevel.alarm')} />}
          {silent && <Ionicons name="notifications-off-outline" size={12} color={couleur} accessibilityLabel={t('alertLevel.silent')} />}
          <Text style={[styles.title, texte, done && styles.done]} numberOfLines={1}>{title}</Text>
        </View>
      ) : (
        <>
          <View style={styles.head}>
            {badge}
            {!narrow && <Text style={[styles.headTime, texte]} numberOfLines={1}>{time}</Text>}
            {alarm && <Ionicons name="alarm" size={12} color={couleur} accessibilityLabel={t('alertLevel.alarm')} />}
            {silent && <Ionicons name="notifications-off-outline" size={12} color={couleur} accessibilityLabel={t('alertLevel.silent')} />}
          </View>
          <Text style={[styles.title, texte, done && styles.done]} numberOfLines={narrow || !sized || height >= DETAILS_HEIGHT ? 2 : 1}>
            {title}
          </Text>
          {narrow && <Text style={[styles.headTime, texte]} numberOfLines={1}>{time}</Text>}
          {details && !!place && (
            <View style={styles.meta}>
              <Ionicons name="location-outline" size={13} color={encre ?? theme.texte.variante} />
              <Text style={[styles.metaText, texte]} numberOfLines={1}>{place}</Text>
            </View>
          )}
          {details && !place && !!note && <Text style={[styles.metaText, texte]} numberOfLines={1}>{note}</Text>}
          {details && showOptions && (
            <View style={styles.footer} importantForAccessibility="no-hide-descendants">
              <View style={[styles.options, { backgroundColor: couleur + '1A' }]}>
                <Ionicons name="timer-outline" size={12} color={couleur} />
                <Text style={[styles.optionsText, { color: couleur }]}>{t('planning.options')}</Text>
              </View>
            </View>
          )}
        </>
      )}
    </GlowCard>
  );
});

function makePlanningCardStyles(theme: PaletteTheme) {
  return StyleSheet.create({
    fill: { flex: 1 },
    sized: { paddingHorizontal: 10, paddingVertical: 7, flex: 1 },
    oneLine: { paddingHorizontal: 10, paddingVertical: 0, flex: 1, justifyContent: 'center' },
    row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    tiny: { paddingHorizontal: 5, paddingVertical: 5, flex: 1 },
    tinyContent: { gap: 2 },
    tinyNote: { ...Typographie.etiquettePetite, fontSize: 10, lineHeight: 12, color: theme.texte.variante, fontVariant: ['tabular-nums'] },
    tinyTitle: { ...Typographie.etiquettePetite, fontSize: 10, lineHeight: 12, color: theme.texte.principal, fontWeight: '700' },
    head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 6, marginBottom: 3 },
    badge: { flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: Rayon.sm, paddingHorizontal: 6, paddingVertical: 2, flexShrink: 1 },
    badgeText: { ...Typographie.etiquettePetite, fontSize: 12, fontWeight: '700', letterSpacing: 0.5 },
    headTime: { ...Typographie.etiquettePetite, fontSize: 12, color: theme.texte.variante, fontVariant: ['tabular-nums'] },
    time: { fontSize: 12, fontWeight: '700', fontVariant: ['tabular-nums'] },
    title: { ...Typographie.titreMoyen, fontSize: 14, color: theme.texte.principal, fontWeight: '700', flexShrink: 1 },
    done: { textDecorationLine: 'line-through', color: theme.texte.variante },
    meta: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 3 },
    metaText: { ...Typographie.corpsPetit, fontSize: 12, color: theme.texte.variante, flexShrink: 1 },
    footer: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 'auto', paddingTop: 4 },
    options: { flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: Rayon.plein, paddingHorizontal: 8, paddingVertical: 3, minHeight: 24 },
    optionsText: { ...Typographie.etiquettePetite, fontSize: 12, fontWeight: '600' },
  });
}
