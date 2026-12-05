/**
 * LanguagePicker: Automatic, Français or English, applied at once.
 *
 * Used in the settings and on the last step of the onboarding. "Automatic" follows the language
 * of the phone. The choice is shown in the new language the moment it is made.
 */

import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { Rayon, Espacement, Typographie } from '@/constants/theme';
import type { PaletteTheme } from '@/constants/palettes';
import type { LanguageSetting } from '@/domain/rules/language-rules';
import { useT } from '@/i18n';
import type { MessageKey } from '@/i18n';
import { changeLanguage } from '@/services/language-service';
import { useEtatAppli } from '@/store/etat-appli';
import { useStylesDuTheme } from '@/hooks/use-styles-du-theme';

const CHOICES: readonly { value: LanguageSetting; labelKey: MessageKey; hintKey: MessageKey }[] = [
  { value: 'auto', labelKey: 'language.auto', hintKey: 'language.hint.auto' },
  { value: 'fr', labelKey: 'language.fr', hintKey: 'language.hint.fr' },
  { value: 'en', labelKey: 'language.en', hintKey: 'language.hint.en' },
];

interface LanguagePickerProps {
  /** Shown when the choice could not be kept. */
  onError?: (message: string) => void;
  testIDPrefix?: string;
  /** False: no line under the choices (the settings, where the choice speaks for itself: sheet 041). */
  showHint?: boolean;
}

export function LanguagePicker({ onError, testIDPrefix = 'language', showHint = true }: LanguagePickerProps) {
  const t = useT();
  const styles = useStylesDuTheme(makeLanguagePickerStyles);
  const setting = useEtatAppli(state => state.reglageLangue);

  const select = (value: LanguageSetting) => {
    if (value === setting) return;
    changeLanguage(value).catch(() => onError?.(t('language.error')));
  };

  const current = CHOICES.find(choice => choice.value === setting) ?? CHOICES[0];

  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        {CHOICES.map(choice => {
          const selected = choice.value === setting;
          return (
            <TouchableOpacity
              key={choice.value}
              style={[styles.pill, selected && styles.pillActive]}
              onPress={() => select(choice.value)}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              testID={`${testIDPrefix}-${choice.value}`}
            >
              <Text style={[styles.pillText, selected && styles.pillTextActive]}>{t(choice.labelKey)}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
      {showHint ? <Text style={styles.hint}>{t(current.hintKey)}</Text> : null}
    </View>
  );
}

const makeLanguagePickerStyles = (theme: PaletteTheme) =>
  StyleSheet.create({
    wrap: { gap: Espacement.sm },
    row: { flexDirection: 'row', gap: Espacement.sm, flexWrap: 'wrap' },
    pill: {
      paddingHorizontal: Espacement.lg,
      paddingVertical: Espacement.sm,
      minHeight: 40,
      borderRadius: Rayon.plein,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.surface.conteneur,
      borderWidth: 1,
      borderColor: theme.contour.variante,
    },
    pillActive: { backgroundColor: theme.principal.conteneur, borderColor: theme.principal.defaut },
    pillText: { ...Typographie.etiquetteMoyenne, color: theme.texte.variante },
    pillTextActive: { color: theme.principal.texteSurConteneur, fontWeight: '700' },
    hint: { ...Typographie.etiquettePetite, color: theme.texte.variante },
  });
