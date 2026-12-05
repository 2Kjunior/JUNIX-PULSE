/**
 * The automatic backup, in one card at the top of "Sauvegarde et données". Off, it says in
 * three lines what it does and turns on in one tap. On, it shows when the last backup was made,
 * when the next one comes and in which folder, warns when the last try failed, and keeps its
 * actions in view: back up now, ask for the fingerprint, turn off.
 */

import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';
import { useState } from 'react';
import { StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { GlowCard } from '@/components/ui/GlowCard';
import { Rayon, Espacement, Typographie } from '@/constants/theme';
import type { PaletteTheme } from '@/constants/palettes';
import { nomDossierSauvegarde, prochaineSauvegardeAuto } from '@/domain/rules/regles-sauvegarde-auto';
import { useTheme } from '@/hooks/use-theme';
import { useStylesDuTheme } from '@/hooks/use-styles-du-theme';
import { useDateLocale, useT, type MessageKey } from '@/i18n';
import type { AutoBackupConfig } from '@/services/auto-backup-service';
import { hexVersRgba } from '@/utils/couleur';

interface AutoBackupCardProps {
  /** null while the automatic backup is off. */
  config: AutoBackupConfig | null;
  /** A backup is being made right now. */
  running: boolean;
  onEnable: () => void;
  onRunNow: () => void;
  onDisable: () => void;
  onToggleBiometric: (value: boolean) => void;
}

/** What the automatic backup does, said before it is turned on. */
const POINTS: readonly { icon: keyof typeof Ionicons.glyphMap; key: MessageKey }[] = [
  { icon: 'calendar-outline', key: 'autoBackup.pointWeekly' },
  { icon: 'lock-closed-outline', key: 'autoBackup.pointEncrypted' },
  { icon: 'folder-open-outline', key: 'autoBackup.pointFolder' },
];

export function AutoBackupCard({ config, running, onEnable, onRunNow, onDisable, onToggleBiometric }: AutoBackupCardProps) {
  const t = useT();
  const locale = useDateLocale();
  const { palette } = useTheme();
  const styles = useStylesDuTheme(makeAutoBackupCardStyles);
  // The moment the card appeared: a drawing never reads the clock itself
  const [shownAt] = useState(Date.now);

  // ─── Off: what it does, and one button to turn it on ─────────────────────
  if (!config) {
    return (
      <GlowCard tone="neutral" testID="auto-backup-card">
        <View style={styles.header}>
          <View style={[styles.icon, { backgroundColor: hexVersRgba(palette.principal.defaut, 0.16) }]}>
            <Ionicons name="cloud-upload-outline" size={20} color={palette.principal.defaut} />
          </View>
          <Text style={styles.title} accessibilityRole="header">
            {t('autoBackup.title')}
          </Text>
          <Text style={[styles.badge, { color: palette.texte.variante, backgroundColor: palette.surface.haut }]}>
            {t('autoBackup.badgeOff')}
          </Text>
        </View>

        <View style={styles.points}>
          {POINTS.map(point => (
            <View key={point.key} style={styles.point}>
              <Ionicons name={point.icon} size={16} color={palette.texte.variante} />
              <Text style={styles.pointText}>{t(point.key)}</Text>
            </View>
          ))}
        </View>

        <Button label={t('autoBackup.turnOn')} onPress={onEnable} size="md" testID="auto-backup-enable" />
      </GlowCard>
    );
  }

  // ─── On: where it stands, and its actions in view ────────────────────────
  const failed = config.lastFailedAt !== null && (config.lastSuccessAt ?? 0) < config.lastFailedAt;
  const accent = failed ? palette.priorite.HIGH : palette.succes.defaut;
  const next = prochaineSauvegardeAuto(config.lastSuccessAt);
  const details: readonly { label: MessageKey; value: string }[] = [
    {
      label: 'autoBackup.last',
      value: config.lastSuccessAt
        ? format(config.lastSuccessAt, 'EEEE d MMMM, HH:mm', { locale })
        : t('autoBackup.lastNone'),
    },
    {
      label: 'autoBackup.next',
      value:
        next === null || next <= shownAt
          ? t('autoBackup.nextSoon')
          : t('autoBackup.nextAround', { date: format(next, 'EEEE d MMMM', { locale }) }),
    },
    { label: 'autoBackup.folder', value: nomDossierSauvegarde(config.directoryUri) ?? t('autoBackup.folderUnknown') },
  ];

  return (
    <GlowCard tone={failed ? 'attention' : 'success'} testID="auto-backup-card">
      <View style={styles.header}>
        <View style={[styles.icon, { backgroundColor: hexVersRgba(accent, 0.16) }]}>
          <Ionicons name={failed ? 'alert-circle-outline' : 'shield-checkmark-outline'} size={20} color={accent} />
        </View>
        <Text style={styles.title} accessibilityRole="header">
          {t('autoBackup.title')}
        </Text>
        <Text style={[styles.badge, { color: accent, backgroundColor: hexVersRgba(accent, 0.16) }]}>
          {t(failed ? 'autoBackup.badgeCheck' : 'autoBackup.badgeOn')}
        </Text>
      </View>

      <View style={styles.details}>
        {details.map(detail => (
          <View key={detail.label} style={styles.detail}>
            <Text style={styles.detailLabel}>{t(detail.label)}</Text>
            <Text style={styles.detailValue} numberOfLines={1}>
              {detail.value}
            </Text>
          </View>
        ))}
      </View>

      {failed && (
        <View style={[styles.warning, { backgroundColor: hexVersRgba(accent, 0.12) }]} accessibilityLiveRegion="polite">
          <Ionicons name="warning-outline" size={16} color={accent} />
          <Text style={styles.warningText}>{t('autoBackup.failedBanner')}</Text>
        </View>
      )}

      <View style={styles.switchRow}>
        <View style={styles.switchText}>
          <Text style={styles.switchLabel}>{t('autoBackup.biometricLabel')}</Text>
          <Text style={styles.switchHint}>{t('autoBackup.biometricHint')}</Text>
        </View>
        <Switch
          value={!!config.requireBiometric}
          onValueChange={onToggleBiometric}
          trackColor={{ false: palette.contour.variante, true: palette.principal.conteneur }}
          thumbColor={config.requireBiometric ? palette.principal.defaut : palette.texte.desactive}
          accessibilityLabel={t('autoBackup.biometricLabel')}
        />
      </View>

      <View style={styles.actions}>
        <Button
          label={t('autoBackup.now')}
          onPress={onRunNow}
          variant="secondary"
          size="sm"
          loading={running}
          testID="auto-backup-run"
        />
        <TouchableOpacity
          style={styles.disable}
          onPress={onDisable}
          accessibilityRole="button"
          accessibilityLabel={t('autoBackup.disable')}
          testID="auto-backup-disable"
        >
          <Text style={[styles.disableText, { color: palette.erreur.defaut }]}>{t('autoBackup.disable')}</Text>
        </TouchableOpacity>
      </View>
    </GlowCard>
  );
}

const makeAutoBackupCardStyles = (theme: PaletteTheme) =>
  StyleSheet.create({
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Espacement.sm,
    },
    icon: {
      width: 36,
      height: 36,
      borderRadius: 18,
      alignItems: 'center',
      justifyContent: 'center',
    },
    title: {
      ...Typographie.titreMoyen,
      color: theme.texte.principal,
      fontWeight: '700',
      flex: 1,
    },
    badge: {
      ...Typographie.etiquettePetite,
      fontWeight: '700',
      paddingHorizontal: Espacement.sm,
      paddingVertical: 3,
      borderRadius: Rayon.plein,
      overflow: 'hidden',
    },
    points: {
      gap: Espacement.sm,
      marginVertical: Espacement.md,
    },
    point: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: Espacement.sm,
    },
    pointText: {
      ...Typographie.corpsMoyen,
      color: theme.texte.variante,
      flex: 1,
    },
    details: {
      gap: Espacement.xs,
      marginTop: Espacement.md,
    },
    detail: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      gap: Espacement.md,
    },
    detailLabel: {
      ...Typographie.corpsPetit,
      color: theme.texte.variante,
    },
    detailValue: {
      ...Typographie.etiquetteMoyenne,
      color: theme.texte.principal,
      flexShrink: 1,
      textAlign: 'right',
    },
    warning: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: Espacement.sm,
      padding: Espacement.sm,
      borderRadius: Rayon.md,
      marginTop: Espacement.md,
    },
    warningText: {
      ...Typographie.corpsPetit,
      color: theme.texte.principal,
      flex: 1,
    },
    switchRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Espacement.md,
      marginTop: Espacement.md,
      paddingTop: Espacement.md,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: theme.verre.controle.borderColor,
    },
    switchText: {
      flex: 1,
    },
    switchLabel: {
      ...Typographie.etiquetteGrande,
      color: theme.texte.principal,
    },
    switchHint: {
      ...Typographie.corpsPetit,
      color: theme.texte.variante,
    },
    actions: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: Espacement.md,
    },
    disable: {
      minHeight: 44,
      justifyContent: 'center',
      paddingHorizontal: Espacement.sm,
    },
    disableText: {
      ...Typographie.etiquetteGrande,
      fontWeight: '600',
    },
  });
