/**
 * "Avec Paul" on the page of a person: what is still planned with them (the next three, then
 * "Tout voir"), and the shortcuts to plan something more with them, the follow-up included.
 */

import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { GlowCard } from '@/components/ui/GlowCard';
import { Rayon, Espacement, Typographie } from '@/constants/theme';
import type { PaletteTheme } from '@/constants/palettes';
import { APERCU_AGENDA_PERSONNE, ElementAgendaPersonne, SorteAgendaPersonne } from '@/domain/rules/regles-lien-personne';
import { useTheme } from '@/hooks/use-theme';
import { useStylesDuTheme } from '@/hooks/use-styles-du-theme';
import { MessageKey, useDateLocale, useT } from '@/i18n';

const KIND_ICON: Record<SorteAgendaPersonne, 'notifications-outline' | 'checkbox-outline' | 'calendar-outline'> = {
  reminder: 'notifications-outline',
  task: 'checkbox-outline',
  event: 'calendar-outline',
};

const KIND_ROUTE = {
  reminder: '/reminders/[id]',
  task: '/tasks/[id]',
  event: '/events/[id]',
} as const;

const SHORTCUTS: readonly { key: string; labelKey: MessageKey; icon: 'notifications-outline' | 'checkbox-outline' | 'calendar-outline'; pathname: '/reminders/new' | '/tasks/new' | '/events/new' }[] = [
  { key: 'reminder', labelKey: 'personAgenda.addReminder', icon: 'notifications-outline', pathname: '/reminders/new' },
  { key: 'task', labelKey: 'personAgenda.addTask', icon: 'checkbox-outline', pathname: '/tasks/new' },
  { key: 'event', labelKey: 'personAgenda.addEvent', icon: 'calendar-outline', pathname: '/events/new' },
];

interface PersonAgendaProps {
  personId: string;
  firstName: string;
  items: readonly ElementAgendaPersonne[];
  onFollowUp: () => void;
}

export function PersonAgenda({ personId, firstName, items, onFollowUp }: PersonAgendaProps) {
  const t = useT();
  const dateLocale = useDateLocale();
  const { theme } = useTheme();
  const styles = useStylesDuTheme(makePersonAgendaStyles);
  const [showAll, setShowAll] = useState(false);
  const shown = showAll ? items : items.slice(0, APERCU_AGENDA_PERSONNE);

  const when = (item: ElementAgendaPersonne) => {
    if (!item.instant) return t('personAgenda.noDate');
    const date = format(item.instant, item.sorte === 'task' ? 'EEE d MMM' : 'EEE d MMM · HH:mm', { locale: dateLocale });
    return item.enRetard ? t('personAgenda.overdue', { date }) : date;
  };

  return (
    <View style={styles.section}>
      <Text style={styles.title} accessibilityRole="header">
        {t('personAgenda.title', { name: firstName })}
      </Text>

      {items.length === 0 ? (
        <Text style={styles.empty}>{t('personAgenda.empty', { name: firstName })}</Text>
      ) : (
        shown.map(item => (
          <GlowCard
            key={`${item.sorte}-${item.id}`}
            tone={item.enRetard ? 'attention' : 'neutral'}
            size="list"
            onPress={() => router.push({ pathname: KIND_ROUTE[item.sorte], params: { id: item.id } })}
            accessibilityLabel={`${item.title}, ${when(item)}`}
          >
            <View style={styles.row}>
              <View style={styles.icon}>
                <Ionicons name={KIND_ICON[item.sorte]} size={18} color={theme.principal.defaut} />
              </View>
              <View style={styles.rowText}>
                <Text style={styles.itemTitle} numberOfLines={1}>
                  {item.title}
                </Text>
                <Text style={[styles.itemWhen, item.enRetard && { color: theme.priorite.HIGH }]}>{when(item)}</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={theme.texte.desactive} />
            </View>
          </GlowCard>
        ))
      )}

      {items.length > APERCU_AGENDA_PERSONNE && (
        <TouchableOpacity
          style={styles.more}
          onPress={() => setShowAll(value => !value)}
          accessibilityRole="button"
          testID="person-agenda-more"
        >
          <Text style={styles.moreText}>
            {showAll ? t('personAgenda.less') : t('personAgenda.all', { count: items.length })}
          </Text>
        </TouchableOpacity>
      )}

      {/* Plan something more with this person, already filled with them */}
      <View style={styles.shortcuts}>
        {SHORTCUTS.map(shortcut => (
          <TouchableOpacity
            key={shortcut.key}
            style={styles.shortcut}
            onPress={() => router.push({ pathname: shortcut.pathname, params: { personId } })}
            accessibilityRole="button"
            accessibilityLabel={t(shortcut.labelKey)}
          >
            <Ionicons name="add" size={14} color={theme.principal.defaut} />
            <Text style={styles.shortcutText}>{t(shortcut.labelKey)}</Text>
          </TouchableOpacity>
        ))}
        <TouchableOpacity
          style={[styles.shortcut, styles.followUp]}
          onPress={onFollowUp}
          accessibilityRole="button"
          accessibilityLabel={t('personAgenda.followUp')}
          testID="person-follow-up"
        >
          <Ionicons name="repeat-outline" size={14} color={theme.principal.defaut} />
          <Text style={styles.shortcutText}>{t('personAgenda.followUp')}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const makePersonAgendaStyles = (theme: PaletteTheme) =>
  StyleSheet.create({
    section: {
      gap: Espacement.sm,
    },
    title: {
      ...Typographie.titreMoyen,
      color: theme.texte.principal,
      fontWeight: '700',
    },
    empty: {
      ...Typographie.corpsMoyen,
      color: theme.texte.variante,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Espacement.md,
    },
    icon: {
      width: 34,
      height: 34,
      borderRadius: Rayon.md,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.verre.controleActif,
    },
    rowText: {
      flex: 1,
      gap: 2,
    },
    itemTitle: {
      ...Typographie.titreMoyen,
      color: theme.texte.principal,
      fontWeight: '600',
    },
    itemWhen: {
      ...Typographie.corpsPetit,
      color: theme.texte.variante,
    },
    more: {
      alignSelf: 'flex-start',
      minHeight: 44,
      justifyContent: 'center',
    },
    moreText: {
      ...Typographie.etiquetteMoyenne,
      color: theme.principal.defaut,
      fontWeight: '600',
    },
    shortcuts: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: Espacement.xs,
    },
    shortcut: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      minHeight: 36,
      paddingHorizontal: Espacement.md,
      borderRadius: Rayon.plein,
      borderWidth: 1,
      borderColor: theme.verre.controle.borderColor,
      backgroundColor: theme.verre.controle.backgroundColor,
    },
    followUp: {
      borderColor: theme.principal.defaut,
    },
    shortcutText: {
      ...Typographie.etiquetteMoyenne,
      color: theme.texte.principal,
    },
  });
