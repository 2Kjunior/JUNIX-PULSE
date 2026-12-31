/**
 * One card for everything to do (sheet 015): the cyan box of the family, the title, and below
 * it the hour with a bell for what rings, or the day for what does not; a dot for a high or urgent
 * priority, and the tags.
 */

import { Ionicons } from '@expo/vector-icons';
import { format, isToday, isTomorrow } from 'date-fns';
import React from 'react';
import { Pressable, Text, TouchableOpacity, View, Platform } from 'react-native';

import { TagSummary } from '@/components/tags/TagChip';
import { CardMenuButton, useCardMenu } from '@/components/ui/CardMenu';
import { tourTargetIf } from '@/features/mascot/TourTarget';
import { useDurationLabel } from '@/components/create/form/DurationField';
import { openFocusForTask } from '@/features/focus/open-focus';
import { useSwipeAccessibilityProps } from '@/components/ui/swipe-accessibility';
import { allurePlanning } from '@/constants/allure-planning';
import { couleurCarte } from '@/constants/familles';
import { Rayon, Espacement, Typographie } from '@/constants/theme';
import type { Etiquette } from '@/domain/entities';
import type { EntreeAFaire, LigneAFaire } from '@/domain/rules/regles-a-faire';
import { useTheme } from '@/hooks/use-theme';
import { useTransparenceReduite } from '@/hooks/use-transparence-reduite';
import { useDateLocale, useT } from '@/i18n';
import { heureCourte } from '@/utils/heure-etape';
import { useEtatAppli } from '@/store/etat-appli';
import { melangerHex, PART_FOND_PALE } from '@/utils/couleur';

export function TodoRow({
  entry,
  tags,
  onPress,
  onToggle,
  menuTour = false,
  deplie = false,
  onPlier,
  onCocherEtape,
}: {
  entry: EntreeAFaire;
  tags: readonly Etiquette[];
  onPress: () => void;
  onToggle: () => void;
  /** The first card: the tour of À faire points at its ⋯ (sheet 045). */
  menuTour?: boolean;
  /** Ses étapes sont dépliées (fiche 068). */
  deplie?: boolean;
  onPlier?: () => void;
  onCocherEtape?: (ligne: LigneAFaire) => void;
}) {
  const t = useT();
  const locale = useDateLocale();
  const { palette } = useTheme();
  // The colour chosen for its card, or the colour of « À faire » (sheet 043)
  const moment = entry.sorte === 'event';
  const accent = moment
    ? allurePlanning(palette, 'event', { sorteMoment: entry.sorteMoment, couleurChoisie: entry.color }).couleur
    : couleurCarte(palette, entry.color, 'todo');
  // Sans effet verre, la carte est pâle, de sa couleur, comme les autres (fiche 066 b)
  const sansVerre = useTransparenceReduite();
  const neutre = useEtatAppli(state => state.modeTheme === 'neutral');
  const fond = sansVerre && !neutre ? melangerHex(palette.surface.conteneur, accent, PART_FOND_PALE) : palette.surface.conteneur;
  const etapes = entry.fait ? [] : entry.etapes ?? [];
  const faites = etapes.filter(etape => etape.faite).length;
  // The actions of the swipe, also by a long press, "⋯" and the screen reader (sheet 024)
  const openMenu = useCardMenu(entry.title);
  const swipeAccessibility = useSwipeAccessibilityProps();
  const rings = entry.sorte === 'reminder';
  const durationLabel = useDurationLabel();
  // A reminder done cannot be reopened from here: its box is greyed
  const canToggle = !(rings && entry.fait);

  const when = entry.quand;
  const dayLabel = !when
    ? t('todoTab.noDate')
    : isToday(when)
      ? t('common.today')
      : isTomorrow(when)
        ? t('reminders.section.tomorrow')
        : format(when, 'EEE d MMM', { locale });
  const whenLabel = (rings || moment) && when ? (isToday(when) ? format(when, 'HH:mm') : `${dayLabel} · ${format(when, 'HH:mm')}`) : dayLabel;
  const dot = entry.priority === 'URGENT' ? palette.priorite.URGENT : entry.priority === 'HIGH' ? palette.priorite.HIGH : null;

  return (
    <View
      style={{
        borderRadius: Rayon.lg,
        borderWidth: 1,
        borderColor: palette.contour.variante,
        backgroundColor: fond,
        opacity: entry.fait ? 0.6 : 1,
      }}
    >
    <Pressable
      onPress={onPress}
      onLongPress={openMenu}
      {...swipeAccessibility}
      accessibilityRole="button"
      accessibilityLabel={`${entry.title}. ${whenLabel}${rings ? `. ${t('todoTab.ringsA11y')}` : ''}`}
      testID={`todo-row-${entry.id}`}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: Espacement.sm,
        minHeight: 60,
        paddingVertical: Espacement.sm,
        paddingHorizontal: Espacement.md,
      }}
    >
      {moment ? (
        <View style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name="calendar" size={22} color={accent} />
        </View>
      ) : (
      <TouchableOpacity
        onPress={onToggle}
        disabled={!canToggle}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: entry.fait, disabled: !canToggle }}
        accessibilityLabel={t(entry.fait ? 'todoTab.reopenA11y' : 'todoTab.doneA11y', { title: entry.title })}
        testID={`todo-toggle-${entry.id}`}
        style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}
      >
        <View
          style={{
            width: 24,
            height: 24,
            borderRadius: Rayon.sm,
            borderWidth: 2,
            borderColor: canToggle ? accent : palette.texte.desactive,
            backgroundColor: entry.fait ? accent : 'transparent',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {entry.fait ? <Ionicons name="checkmark" size={16} color={palette.mode === 'light' ? '#FFFFFF' : '#141317'} /> : null}
        </View>
      </TouchableOpacity>
      )}

      <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
        <Text
          numberOfLines={2}
          style={{
            ...Typographie.corpsGrand,
            color: palette.texte.principal,
            textDecorationLine: entry.fait ? 'line-through' : 'none',
          }}
        >
          {entry.title}
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          {/* An Alarm shows its alarm clock (sheet 031), « Sans sonnerie » a crossed-out bell (sheet 064) */}
          <Ionicons
            name={rings ? (entry.sansSonnerie ? 'notifications-off-outline' : entry.alarme ? 'alarm' : 'notifications') : 'calendar-outline'}
            size={13}
            color={rings ? accent : palette.texte.variante}
            accessibilityLabel={entry.sansSonnerie ? t('alertLevel.silent') : undefined}
          />
          <Text style={{ ...Typographie.etiquetteMoyenne, color: palette.texte.variante }} numberOfLines={1}>
            {whenLabel}
          </Text>
          {dot ? <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: dot }} /> : null}
          <TagSummary tags={tags} />
          {/* A task with a time to do it: Focus from the card, in sessions (sheet 033) */}
          {!rings && !entry.fait && entry.estimatedMinutes ? (
            <TouchableOpacity
              onPress={() => openFocusForTask({ ...entry, title: entry.title })}
              hitSlop={8}
              // On the web a <button> may not sit inside the card, itself a <button> (as "⋯")
              accessibilityRole={Platform.OS === 'web' ? undefined : 'button'}
              accessibilityLabel={t('todoTab.focusFor', { title: entry.title })}
              testID={`todo-focus-${entry.id}`}
              style={{
                minHeight: 48, justifyContent: 'center',
                flexDirection: 'row',
                alignItems: 'center',
                gap: 4,
                paddingHorizontal: 8,
                paddingVertical: 3,
                borderRadius: 999,
                backgroundColor: `${accent}1F`,
              }}
            >
              <Ionicons name="play" size={11} color={accent} />
              <Text style={{ ...Typographie.etiquetteMoyenne, color: palette.texte.principal }}>
                {t('todoTab.focus')} · {durationLabel(entry.estimatedMinutes)}
              </Text>
            </TouchableOpacity>
          ) : null}
        </View>
      </View>
      {tourTargetIf(menuTour, 'todoMore', <CardMenuButton title={entry.title} testID={`todo-menu-${entry.id}`} />)}
    </Pressable>
      {etapes.length > 0 ? (
        <View style={{ paddingLeft: Espacement.md + 44 + Espacement.sm, paddingRight: Espacement.md, paddingBottom: Espacement.xs }}>
          <TouchableOpacity
            onPress={onPlier}
            accessibilityRole="button"
            accessibilityState={{ expanded: deplie }}
            testID={`todo-steps-${entry.id}`}
            style={{ minHeight: 48, justifyContent: 'center' }}
          >
            <Text style={{ ...Typographie.etiquetteMoyenne, color: palette.texte.principal }}>
              {deplie
                ? t('todoTab.replier')
                : moment
                  ? t('todoTab.aPreparer', { count: etapes.length - faites })
                  : t('todoTab.etapes', { done: faites, total: etapes.length })}
            </Text>
          </TouchableOpacity>
          {deplie
            ? etapes.map(etape => (
                <TouchableOpacity
                  key={etape.id}
                  onPress={() => onCocherEtape?.(etape)}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: etape.faite }}
                  accessibilityLabel={etape.titre}
                  testID={`todo-step-${etape.id}`}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: Espacement.sm, minHeight: 48, borderTopWidth: 1, borderTopColor: palette.contour.variante }}
                >
                  <Ionicons name={etape.faite ? 'checkmark-circle' : 'ellipse-outline'} size={20} color={accent} />
                  <Text style={{ flex: 1, ...Typographie.corpsPetit, color: etape.faite ? palette.texte.variante : palette.texte.principal, textDecorationLine: etape.faite ? 'line-through' : 'none' }}>
                    {etape.titre}
                  </Text>
                  {etape.sous ? (
                    <Text style={{ ...Typographie.corpsPetit, color: palette.texte.variante }}>
                      {t('etapes.avancement', { done: etape.sous.faites, total: etape.sous.total })}
                    </Text>
                  ) : null}
                  {etape.heure && !etape.faite ? (
                    <Text style={{ ...Typographie.corpsPetit, color: palette.texte.variante }}>
                      {heureCourte(etape.heure, entry.bornes, locale)}
                    </Text>
                  ) : null}
                </TouchableOpacity>
              ))
            : null}
        </View>
      ) : null}
    </View>
  );
}
