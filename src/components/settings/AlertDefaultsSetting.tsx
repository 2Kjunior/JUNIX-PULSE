/**
 * The default level of each family in the settings (study 001, 12.8; sheets 023 and 038): reminders,
 * deadlines, moments and habits. Since sheet 032 the priority decides (Urgente is an alarm, Faible is
 * discreet): this level is the one of Normale and Haute, and of the habits, which have no priority.
 *
 * Sheet 038, after your look at the screen: four rows with their level instead of twelve chips, as
 * the sounds (sheet 032); a touch opens a glass window with the three levels and what each one does.
 */
import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { GlassDialog } from '@/components/feedback/GlassDialog';
import { Button } from '@/components/ui/Button';
import type { PaletteTheme } from '@/constants/palettes';
import { Espacement, Typographie } from '@/constants/theme';
import type { NiveauAlerte } from '@/domain/entities';
import { FAMILLES_ALERTE, type NiveauxParDefaut, type FamilleAlerte } from '@/domain/rules/regles-niveau-notif';
import { useTheme } from '@/hooks/use-theme';
import { useStylesDuTheme } from '@/hooks/use-styles-du-theme';
import { useT, type MessageKey } from '@/i18n';

type IconName = keyof typeof Ionicons.glyphMap;

const FAMILIES: Readonly<Record<FamilleAlerte, { labelKey: MessageKey; icon: IconName }>> = {
  reminder: { labelKey: 'alertDefaults.reminder', icon: 'notifications-outline' },
  deadline: { labelKey: 'alertDefaults.deadline', icon: 'flag-outline' },
  moment: { labelKey: 'alertDefaults.moment', icon: 'calendar-outline' },
  habit: { labelKey: 'alertDefaults.habit', icon: 'repeat-outline' },
};

const LEVELS: readonly { value: NiveauAlerte; labelKey: MessageKey; hintKey: MessageKey }[] = [
  { value: 'discreet', labelKey: 'alertLevel.discreet', hintKey: 'alertDefaults.discreetHint' },
  { value: 'normal', labelKey: 'alertLevel.normal', hintKey: 'alertDefaults.normalHint' },
  { value: 'alarm', labelKey: 'alertLevel.alarm', hintKey: 'alertDefaults.alarmHint' },
];

export function AlertDefaultsSetting({
  value,
  onChange,
}: {
  value: NiveauxParDefaut;
  onChange: (family: FamilleAlerte, level: NiveauAlerte) => void;
}) {
  const t = useT();
  const { palette } = useTheme();
  const styles = useStylesDuTheme(makeStyles);
  const [picking, setPicking] = useState<FamilleAlerte | null>(null);
  const [ticked, setTicked] = useState<NiveauAlerte>('normal');
  const levelName = (level: NiveauAlerte) => t(`alertLevel.${level}`);

  const open = (family: FamilleAlerte) => {
    setTicked(value[family]);
    setPicking(family);
  };
  const choose = () => {
    if (picking && ticked !== value[picking]) onChange(picking, ticked);
    setPicking(null);
  };

  return (
    <View>
      {FAMILLES_ALERTE.map((family, index) => {
        const alarm = value[family] === 'alarm';
        return (
          <TouchableOpacity
            key={family}
            style={[styles.row, index > 0 && styles.line]}
            onPress={() => open(family)}
            accessibilityRole="button"
            accessibilityLabel={`${t(FAMILIES[family].labelKey)}, ${levelName(value[family])}`}
            testID={`alert-default-row-${family}`}
          >
            <Ionicons name={FAMILIES[family].icon} size={18} color={palette.texte.variante} />
            <Text style={styles.label}>{t(FAMILIES[family].labelKey)}</Text>
            <Text style={[styles.value, alarm && { color: palette.erreur.defaut }]}>{levelName(value[family])}</Text>
            <Ionicons name="chevron-forward" size={16} color={palette.texte.desactive} />
          </TouchableOpacity>
        );
      })}

      <GlassDialog visible={picking !== null} onDismiss={() => setPicking(null)} testID="alert-default-picker">
        {picking ? (
          <>
            <Text style={styles.title} accessibilityRole="header">{t(FAMILIES[picking].labelKey)}</Text>
            <View style={styles.list} accessibilityRole="radiogroup">
              {LEVELS.map((level, index) => {
                const on = level.value === ticked;
                return (
                  <TouchableOpacity
                    key={level.value}
                    style={[styles.choice, index > 0 && styles.line]}
                    onPress={() => setTicked(level.value)}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: on }}
                    testID={`alert-default-choice-${level.value}`}
                  >
                    <Ionicons
                      name={on ? 'checkmark-circle' : 'ellipse-outline'}
                      size={22}
                      color={on ? palette.principal.defaut : palette.texte.desactive}
                    />
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.choiceLabel, on && { color: palette.principal.defaut }]}>{t(level.labelKey)}</Text>
                      <Text style={styles.choiceHint}>{t(level.hintKey)}</Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
            {/* The type of a moment still moves its level (sheet 023) */}
            {picking === 'moment' ? <Text style={styles.note}>{t('alertDefaults.momentNote')}</Text> : null}
            <View style={styles.actions}>
              <Button label={t('common.cancel')} onPress={() => setPicking(null)} variant="secondary" style={styles.action} />
              <Button label={t('soundSettings.choose')} onPress={choose} style={styles.action} testID="alert-default-choose" />
            </View>
          </>
        ) : null}
      </GlassDialog>
    </View>
  );
}

function makeStyles(theme: PaletteTheme) {
  return StyleSheet.create({
    row: { flexDirection: 'row', alignItems: 'center', gap: Espacement.sm, minHeight: 52, paddingVertical: Espacement.sm },
    line: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme.contour.variante },
    label: { ...Typographie.corpsGrand, flex: 1, color: theme.texte.principal },
    value: { ...Typographie.corpsMoyen, color: theme.texte.variante },
    title: { ...Typographie.titreMoyen, color: theme.texte.principal, marginBottom: Espacement.sm },
    list: { marginBottom: Espacement.md },
    choice: { flexDirection: 'row', alignItems: 'center', gap: Espacement.sm, minHeight: 60, paddingVertical: Espacement.xs },
    choiceLabel: { ...Typographie.corpsGrand, color: theme.texte.principal },
    choiceHint: { ...Typographie.corpsMoyen, color: theme.texte.variante },
    note: { ...Typographie.corpsMoyen, color: theme.texte.variante, marginBottom: Espacement.md },
    actions: { flexDirection: 'row', gap: Espacement.sm },
    action: { flex: 1 },
  });
}
