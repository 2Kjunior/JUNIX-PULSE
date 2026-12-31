/**
 * "Pulse, ta mascotte" section of the settings screen.
 *
 * First whether the mascot is shown, then, only when it is: its way of talking (warm or sober, tu
 * or vous), how often it has ideas, and the morning and evening summaries (sheet 065 d). The
 * stored presence keeps its three values: full is warm, discreet is sober, off is hidden.
 * A sample sentence in its own voice follows every change. Each choice applies at once and can
 * be undone at any time.
 */

import { router } from 'expo-router';
import React from 'react';
import { Switch, Text, TouchableOpacity, View } from 'react-native';

import {
  DEFAULT_MASCOT_SETTINGS,
  MascotAddress,
  MascotPresence,
  MascotProposalsLevel,
  MascotSettings,
  mascotPreferencesFromSettings,
} from '@/domain/rules/mascot-preferences';
import { resolveMascotMessage } from '@/domain/rules/mascot-message-rules';
import { useTheme } from '@/hooks/use-theme';
import { useStylesDuTheme } from '@/hooks/use-styles-du-theme';
import { MascotStateRepository } from '@/repositories/mascot-state-repository';
import { resetBudget } from '@/services/mascot/mascot-budget-service';
import { replayAllTours } from '@/services/mascot/mascot-tips-service';
import { saveMascotSettings } from '@/services/mascot/mascot-settings-service';
import { useEtatAppli } from '@/store/etat-appli';
import { useLanguage, useT, type MessageKey } from '@/i18n';
import { makeSettingsStyles } from '@/styles/settings/settings-styles';

import { MascotBubble } from './MascotBubble';
import { PulseMascot } from './PulseMascot';
import { useMascotPreferences } from './use-mascot-preferences';

interface Choice<T extends string> {
  value: T;
  labelKey: MessageKey;
}

/** La façon de parler, rangée dans la présence : chaleureuse (full) ou sobre (discreet). */
const CHOIX_TON: readonly Choice<Exclude<MascotPresence, 'off'>>[] = [
  { value: 'full', labelKey: 'mascotSettings.tone.warm' },
  { value: 'discreet', labelKey: 'mascotSettings.tone.sober' },
];

/** Le ton gardé pendant que la mascotte est masquée, pour le retrouver en la réaffichant. */
const CLE_TON_MASQUE = 'tone-before-hiding';

const ADDRESS_CHOICES: readonly Choice<MascotAddress>[] = [
  { value: 'tu', labelKey: 'mascotSettings.address.tu' },
  { value: 'vous', labelKey: 'mascotSettings.address.vous' },
];

const PROPOSALS_CHOICES: readonly Choice<MascotProposalsLevel>[] = [
  { value: 'normal', labelKey: 'mascotSettings.proposals.normal' },
  { value: 'rare', labelKey: 'mascotSettings.proposals.rare' },
  { value: 'off', labelKey: 'mascotSettings.proposals.off' },
];

const PROPOSALS_HINT: Record<MascotProposalsLevel, MessageKey> = {
  normal: 'mascotSettings.proposalsHint.normal',
  rare: 'mascotSettings.proposalsHint.rare',
  off: 'mascotSettings.proposalsHint.off',
};

interface PillsProps<T extends string> {
  choices: readonly Choice<T>[];
  value: T;
  onSelect: (value: T) => void;
  styles: ReturnType<typeof makeSettingsStyles>;
}

function Pills<T extends string>({ choices, value, onSelect, styles }: PillsProps<T>) {
  const t = useT();
  return (
    <View style={styles.hoursRow}>
      {choices.map(choice => (
        <TouchableOpacity
          key={choice.value}
          style={[styles.hourPill, value === choice.value && styles.hourPillActive]}
          onPress={() => onSelect(choice.value)}
          accessibilityRole="button"
          accessibilityState={{ selected: value === choice.value }}
        >
          <Text style={[styles.hourPillText, value === choice.value && styles.hourPillTextActive]}>
            {t(choice.labelKey)}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

/** `showTitle` false inside its own settings page, which already says what it is. */
export function MascotSettingsSection({ displayName, showTitle = true }: { displayName?: string; showTitle?: boolean }) {
  const styles = useStylesDuTheme(makeSettingsStyles);
  const { palette } = useTheme();
  const t = useT();
  const language = useLanguage();
  const { afficherBandeau } = useEtatAppli();
  const { settings } = useMascotPreferences();

  const change = async (next: Partial<MascotSettings>) => {
    try {
      await saveMascotSettings(next);
    } catch (e) {
      // Le Snackbar se voit partout, y compris sur le web où Alert n'affiche rien
      afficherBandeau(e instanceof Error ? t('mascotSettings.notSavedWith', { message: e.message }) : t('mascotSettings.notSaved'));
    }
  };

  const replayTour = async () => {
    try {
      await replayAllTours();
      // The tour starts by itself a moment after the home screen shows
      router.push('/(tabs)' as never);
    } catch (e) {
      afficherBandeau(e instanceof Error ? t('mascotSettings.failedWith', { message: e.message }) : t('mascotSettings.failed'));
    }
  };

  const forgetTips = async () => {
    try {
      await MascotStateRepository.deleteByPrefix('tip:');
      await resetBudget();
      afficherBandeau(t('mascotSettings.forgotten'));
    } catch (e) {
      afficherBandeau(e instanceof Error ? t('mascotSettings.failedWith', { message: e.message }) : t('mascotSettings.failed'));
    }
  };

  const resetAll = async () => {
    await change(DEFAULT_MASCOT_SETTINGS);
    afficherBandeau(t('mascotSettings.resetDone'));
  };

  const afficher = async (visible: boolean) => {
    if (!visible) {
      await MascotStateRepository.set(CLE_TON_MASQUE, settings.presence).catch(() => {});
      await change({ presence: 'off' });
      return;
    }
    const ton = await MascotStateRepository.get(CLE_TON_MASQUE).catch(() => null);
    await change({ presence: ton === 'discreet' ? 'discreet' : 'full' });
  };

  const present = settings.presence !== 'off';
  const couleurs = (actif: boolean) => ({
    trackColor: { false: palette.contour.variante, true: palette.principal.conteneur },
    thumbColor: actif ? palette.principal.defaut : palette.texte.desactive,
  });
  const preferences = mascotPreferencesFromSettings(settings);
  const sample = resolveMascotMessage(
    'FORGOTTEN_CONTACT',
    { days: 31, person: 'Paul' },
    { ...preferences, presence: 'full' },
    displayName
  );

  return (
    <View style={styles.section}>
      {showTitle && <Text style={styles.sectionLabel} accessibilityRole="header">{t('mascotSettings.title')}</Text>}

      <View style={styles.row}>
        <View style={{ flex: 1 }}>
          <Text style={styles.rowLabel}>{t('mascotSettings.show')}</Text>
          <Text style={styles.rowSub}>{t(present ? 'mascotSettings.showHint' : 'mascotSettings.hiddenHint')}</Text>
        </View>
        <Switch
          value={present}
          onValueChange={visible => void afficher(visible)}
          accessibilityLabel={t('mascotSettings.show')}
          testID="mascot-show"
          {...couleurs(present)}
        />
      </View>

      {settings.presence !== 'off' && (
        <>
          <View style={styles.rowCol}>
            <Text style={styles.rowLabel}>{t('mascotSettings.tone')}</Text>
            <Pills
              choices={CHOIX_TON}
              value={settings.presence}
              onSelect={presence => change({ presence })}
              styles={styles}
            />
            <Text style={styles.rowSub}>
              {t(settings.presence === 'discreet' ? 'mascotSettings.toneHint.sober' : 'mascotSettings.toneHint.warm')}
            </Text>
            {/* Tu and vous only exist in French: English has a single form */}
            {language === 'fr' && (
              <Pills
                choices={ADDRESS_CHOICES}
                value={settings.address}
                onSelect={address => change({ address })}
                styles={styles}
              />
            )}
          </View>

          <View style={styles.rowCol}>
            <Text style={styles.rowLabel}>{t('mascotSettings.proposals')}</Text>
            <Pills
              choices={PROPOSALS_CHOICES}
              value={settings.proposals}
              onSelect={proposals => change({ proposals })}
              styles={styles}
            />
            <Text style={styles.rowSub}>{t(PROPOSALS_HINT[settings.proposals])}</Text>
          </View>

          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowLabel}>{t('mascotSettings.briefings')}</Text>
              <Text style={styles.rowSub}>{t('mascotSettings.briefingsHint')}</Text>
            </View>
            <Switch
              value={settings.briefings}
              onValueChange={briefings => change({ briefings })}
              {...couleurs(settings.briefings)}
            />
          </View>

          {/* Aperçu : la même phrase, dans la voix qui vient d'être choisie */}
          {sample ? (
            <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
              <PulseMascot mood="calm" size={40} />
              <MascotBubble text={sample} maxWidth={260} tailSide="left" />
            </View>
          ) : null}
        </>
      )}

      {present && (
        <>
          {/* L'aide : rarement utile, rangée à la fin */}
          <Text style={styles.sectionLabel} accessibilityRole="header">{t('mascotSettings.help')}</Text>
        <TouchableOpacity style={styles.row} onPress={replayTour} accessibilityRole="button">
          <View>
            <Text style={styles.rowLabel}>{t('mascotSettings.replay')}</Text>
            <Text style={styles.rowSub}>{t('mascotSettings.replayHint')}</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity style={styles.row} onPress={forgetTips} accessibilityRole="button">
          <View>
            <Text style={styles.rowLabel}>{t('mascotSettings.forget')}</Text>
            <Text style={styles.rowSub}>{t('mascotSettings.forgetHint')}</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity style={styles.row} onPress={resetAll} accessibilityRole="button">
          <View>
            <Text style={styles.rowLabel}>{t('mascotSettings.reset')}</Text>
            <Text style={styles.rowSub}>{t('mascotSettings.resetHint')}</Text>
          </View>
        </TouchableOpacity>
        </>
      )}
    </View>
  );
}
