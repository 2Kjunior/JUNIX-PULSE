/**
 * "Maintenant" on the home screen: the first item of the day's feed, put forward. The next
 * thing to do with its two gestures, Fait and Plus tard; on a heavy day, Alléger. Touching the
 * header opens the full screen, one thing at a time. No gradient: the home screen already has
 * its own (rule A.2).
 */

import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { DeadlineBadge } from '@/components/tasks/DeadlineBadge';
import { GlowCard } from '@/components/ui/GlowCard';
import { Rayon, Espacement, Typographie } from '@/constants/theme';
import type { PaletteTheme } from '@/constants/palettes';
import type { ElementMaintenant } from '@/domain/rules/regles-maintenant';
import { useNowSubtitle } from '@/features/now/use-now-actions';
import { useTheme } from '@/hooks/use-theme';
import { useStylesDuTheme } from '@/hooks/use-styles-du-theme';
import { useT } from '@/i18n';
import { hexVersRgba } from '@/utils/couleur';

interface NowCardProps {
  item: ElementMaintenant;
  /** Everything left to do now, this one included. */
  total: number;
  overloaded: boolean;
  lightenCount: number;
  onDone: () => void;
  onLater: () => void;
  onLighten: () => void;
  /** The full screen, one thing at a time. */
  onOpenNow: () => void;
  /** The reminder or the task itself. */
  onOpenItem: () => void;
}

export function NowCard({ item, total, overloaded, lightenCount, onDone, onLater, onLighten, onOpenNow, onOpenItem }: NowCardProps) {
  const t = useT();
  const { palette } = useTheme();
  const styles = useStylesDuTheme(makeNowCardStyles);
  const subtitle = useNowSubtitle()(item);
  const late = item.sorte === 'reminder' && item.enRetard;

  return (
    <GlowCard tone={item.priority === 'URGENT' || late ? 'attention' : 'primary'} testID="now-card">
      <TouchableOpacity
        style={styles.header}
        onPress={onOpenNow}
        accessibilityRole="button"
        accessibilityLabel={t('now.openA11y')}
        testID="now-open"
      >
        <Ionicons name="flash-outline" size={14} color={palette.principal.defaut} />
        <Text style={styles.label}>{t('now.label')}</Text>
        <Text style={styles.count}>{t('now.count', { count: total })}</Text>
        <Ionicons name="expand-outline" size={16} color={palette.texte.variante} />
      </TouchableOpacity>

      <TouchableOpacity onPress={onOpenItem} accessibilityRole="button" accessibilityLabel={`${item.title}, ${subtitle}`}>
        <Text style={styles.title} numberOfLines={2}>
          {item.title}
        </Text>
        <View style={styles.subRow}>
          <Ionicons
            name={item.sorte === 'reminder' ? 'notifications-outline' : 'checkbox-outline'}
            size={14}
            color={late ? palette.priorite.HIGH : palette.texte.variante}
          />
          <Text style={[styles.sub, late && { color: palette.priorite.HIGH }]}>{subtitle}</Text>
          {item.sorte === 'task' && <DeadlineBadge dueDate={item.dueDate} />}
        </View>
      </TouchableOpacity>

      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.action, styles.actionDone]}
          onPress={onDone}
          accessibilityRole="button"
          accessibilityLabel={`${t('now.done')} : ${item.title}`}
          testID="now-done"
        >
          <Ionicons name="checkmark" size={18} color={palette.succes.defaut} />
          <Text style={[styles.actionText, { color: palette.succes.defaut }]}>{t('now.done')}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.action}
          onPress={onLater}
          accessibilityRole="button"
          accessibilityLabel={t(item.sorte === 'reminder' ? 'now.laterReminderA11y' : 'now.laterTaskA11y')}
          testID="now-later"
        >
          <Ionicons name="time-outline" size={18} color={palette.texte.principal} />
          <Text style={styles.actionText}>{t('now.later')}</Text>
        </TouchableOpacity>
      </View>

      {overloaded && lightenCount > 0 && (
        <View style={styles.lightenRow}>
          <View style={styles.lightenText}>
            <Text style={styles.lightenTitle}>{t('now.heavy')}</Text>
            <Text style={styles.sub}>
              {t(lightenCount === 1 ? 'now.lightenOne' : 'now.lightenMany', { count: lightenCount })}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.lightenBtn}
            onPress={onLighten}
            accessibilityRole="button"
            accessibilityLabel={`${t('now.lighten')} : ${t(lightenCount === 1 ? 'now.lightenOne' : 'now.lightenMany', { count: lightenCount })}`}
            testID="now-lighten"
          >
            <Ionicons name="leaf-outline" size={16} color={palette.principal.defaut} />
            <Text style={[styles.actionText, { color: palette.principal.defaut }]}>{t('now.lighten')}</Text>
          </TouchableOpacity>
        </View>
      )}
    </GlowCard>
  );
}

const makeNowCardStyles = (theme: PaletteTheme) =>
  StyleSheet.create({
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Espacement.xs,
      minHeight: 32,
      marginBottom: Espacement.xs,
    },
    label: {
      ...Typographie.etiquetteGrande,
      color: theme.principal.defaut,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
      fontWeight: '700',
      flex: 1,
    },
    count: {
      ...Typographie.etiquetteMoyenne,
      color: theme.texte.variante,
    },
    title: {
      ...Typographie.titreGrand,
      color: theme.texte.principal,
      fontWeight: '700',
    },
    subRow: {
      flexDirection: 'row',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: Espacement.xs,
      marginTop: 4,
    },
    sub: {
      ...Typographie.corpsPetit,
      color: theme.texte.variante,
    },
    actions: {
      flexDirection: 'row',
      gap: Espacement.sm,
      marginTop: Espacement.md,
    },
    action: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: Espacement.xs,
      minHeight: 44,
      borderRadius: Rayon.plein,
      backgroundColor: theme.verre.controle.backgroundColor,
      borderWidth: 1,
      borderColor: theme.verre.controle.borderColor,
    },
    actionDone: {
      backgroundColor: hexVersRgba(theme.succes.defaut, theme.mode === 'light' ? 0.12 : 0.16),
      borderColor: hexVersRgba(theme.succes.defaut, 0.45),
    },
    actionText: {
      ...Typographie.etiquetteGrande,
      color: theme.texte.principal,
      fontWeight: '600',
    },
    lightenRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Espacement.md,
      marginTop: Espacement.md,
      paddingTop: Espacement.md,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: theme.verre.controle.borderColor,
    },
    lightenText: {
      flex: 1,
    },
    lightenTitle: {
      ...Typographie.etiquetteGrande,
      color: theme.texte.principal,
    },
    lightenBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Espacement.xs,
      minHeight: 44,
      paddingHorizontal: Espacement.md,
      borderRadius: Rayon.plein,
      backgroundColor: theme.verre.controleActif,
    },
  });
