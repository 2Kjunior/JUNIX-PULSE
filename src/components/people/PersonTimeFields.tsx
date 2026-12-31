/**
 * PersonTimeFields: where a person lives and when they accept to be called.
 *
 * A timezone (a city from the list) and, once it is set, an optional window: the days of the
 * week and an hour range, in the local time of the person. Used by the form that adds a person
 * and by the card on the person screen. It only edits a value: the caller saves it.
 */

import { useState } from 'react';
import { StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { FUSEAUX_COURANTS, villeFuseau, libelleFuseau } from '@/constants/fuseaux-horaires';
import { Rayon, Espacement, Typographie } from '@/constants/theme';
import type { PaletteTheme } from '@/constants/palettes';
import type { DisponibilitePersonne } from '@/domain/entities';
import { DISPONIBILITE_DEFAUT, formaterMinutes } from '@/domain/rules/regles-disponibilites';
import { useLanguage, useT } from '@/i18n';
import { WEEKDAY_KEYS, WEEKDAY_SHORT_KEYS } from '@/i18n/weekdays';
import { useTheme } from '@/hooks/use-theme';
import { useStylesDuTheme } from '@/hooks/use-styles-du-theme';

export interface PersonTimeValue {
  timezone?: string;
  availability?: DisponibilitePersonne;
}

interface PersonTimeFieldsProps {
  value: PersonTimeValue;
  onChange: (next: PersonTimeValue) => void;
}

/** Monday first, as the days are numbered. */
const DAYS: readonly number[] = [1, 2, 3, 4, 5, 6, 7];

const STEP_MINUTES = 30;
const MIN_WINDOW_MINUTES = STEP_MINUTES;

export function PersonTimeFields({ value, onChange }: PersonTimeFieldsProps) {
  const t = useT();
  const language = useLanguage();
  const { palette } = useTheme();
  const styles = useStylesDuTheme(makePersonTimeStyles);
  const [listOpen, setListOpen] = useState(false);

  const { timezone, availability } = value;

  const setZone = (zone: string | undefined) => {
    // Without a zone a window means nothing
    onChange(zone ? { timezone: zone, availability } : { timezone: undefined, availability: undefined });
    setListOpen(false);
  };

  const setWindow = (next: DisponibilitePersonne | undefined) => onChange({ timezone, availability: next });

  const toggleDay = (day: number) => {
    if (!availability) return;
    const has = availability.days.includes(day);
    // At least one day stays: a window with no day would never open
    if (has && availability.days.length === 1) return;
    const days = has ? availability.days.filter(item => item !== day) : [...availability.days, day].sort((a, b) => a - b);
    setWindow({ ...availability, days });
  };

  const moveStart = (delta: number) => {
    if (!availability) return;
    const start = Math.max(0, Math.min(availability.endMinutes - MIN_WINDOW_MINUTES, availability.startMinutes + delta));
    setWindow({ ...availability, startMinutes: start });
  };

  const moveEnd = (delta: number) => {
    if (!availability) return;
    const end = Math.min(24 * 60, Math.max(availability.startMinutes + MIN_WINDOW_MINUTES, availability.endMinutes + delta));
    setWindow({ ...availability, endMinutes: end });
  };

  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{t('personTime.where')}</Text>
      <TouchableOpacity
        style={styles.select}
        onPress={() => setListOpen(open => !open)}
        accessibilityRole="button"
        accessibilityLabel={t('personTime.pickA11y')}
        testID="person-timezone-select"
      >
        <Ionicons name="earth-outline" size={20} color={palette.principal.defaut} />
        <Text style={[styles.selectText, !timezone && styles.selectPlaceholder]}>
          {timezone ? libelleFuseau(timezone, language) : t('personTime.pick')}
        </Text>
        <Ionicons name={listOpen ? 'chevron-up' : 'chevron-down'} size={16} color={palette.texte.variante} />
      </TouchableOpacity>

      {listOpen && (
        <View style={styles.chipWrap}>
          {FUSEAUX_COURANTS.map(option => {
            const selected = option.valeur === timezone;
            return (
              <TouchableOpacity
                key={option.valeur}
                style={[styles.chip, selected && styles.chipActive]}
                onPress={() => setZone(option.valeur)}
                accessibilityRole="button"
                accessibilityState={{ selected }}
              >
                <Text style={[styles.chipText, selected && styles.chipTextActive]}>{villeFuseau(option, language)}</Text>
              </TouchableOpacity>
            );
          })}
          {!!timezone && (
            <TouchableOpacity style={styles.chip} onPress={() => setZone(undefined)} accessibilityRole="button">
              <Text style={styles.chipText}>{t('personTime.none')}</Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      {!!timezone && (
        <View style={styles.windowBlock}>
          <View style={styles.switchRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.switchLabel}>{t('personTime.specify')}</Text>
              <Text style={styles.hint}>{t('personTime.specifyHint')}</Text>
            </View>
            <Switch
              value={!!availability}
              onValueChange={on => setWindow(on ? DISPONIBILITE_DEFAUT : undefined)}
              trackColor={{ false: palette.contour.variante, true: palette.principal.conteneur }}
              thumbColor={availability ? palette.principal.defaut : palette.texte.desactive}
              testID="person-availability-switch"
            />
          </View>

          {!!availability && (
            <>
              <View style={styles.dayRow}>
                {DAYS.map(day => {
                  const selected = availability.days.includes(day);
                  return (
                    <TouchableOpacity
                      key={day}
                      style={[styles.dayChip, selected && styles.chipActive]}
                      onPress={() => toggleDay(day)}
                      accessibilityRole="button"
                      accessibilityLabel={t(WEEKDAY_KEYS[day - 1])}
                      accessibilityState={{ selected }}
                    >
                      <Text style={[styles.chipText, selected && styles.chipTextActive]}>
                        {t(WEEKDAY_SHORT_KEYS[day - 1])}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <View style={styles.hoursRow}>
                <Stepper
                  label={t('personTime.from')}
                  text={formaterMinutes(availability.startMinutes)}
                  onLess={() => moveStart(-STEP_MINUTES)}
                  onMore={() => moveStart(STEP_MINUTES)}
                />
                <Stepper
                  label={t('personTime.to')}
                  text={formaterMinutes(availability.endMinutes)}
                  onLess={() => moveEnd(-STEP_MINUTES)}
                  onMore={() => moveEnd(STEP_MINUTES)}
                />
              </View>
            </>
          )}
        </View>
      )}
    </View>
  );
}

interface StepperProps {
  label: string;
  text: string;
  onLess: () => void;
  onMore: () => void;
}

function Stepper({ label, text, onLess, onMore }: StepperProps) {
  const t = useT();
  const { palette } = useTheme();
  const styles = useStylesDuTheme(makePersonTimeStyles);
  return (
    <View style={styles.stepper}>
      <Text style={styles.stepperLabel}>{label}</Text>
      <TouchableOpacity
        style={styles.stepperBtn}
        onPress={onLess}
        accessibilityRole="button"
        accessibilityLabel={`${label} : ${t('personTime.earlier')}`}
      >
        <Ionicons name="remove" size={18} color={palette.principal.defaut} />
      </TouchableOpacity>
      <Text style={styles.stepperValue}>{text}</Text>
      <TouchableOpacity
        style={styles.stepperBtn}
        onPress={onMore}
        accessibilityRole="button"
        accessibilityLabel={`${label} : ${t('personTime.later')}`}
      >
        <Ionicons name="add" size={18} color={palette.principal.defaut} />
      </TouchableOpacity>
    </View>
  );
}

export const makePersonTimeStyles = (theme: PaletteTheme) =>
  StyleSheet.create({
    wrap: { gap: Espacement.sm },
    label: { ...Typographie.etiquetteMoyenne, color: theme.texte.variante },
    select: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Espacement.sm,
      backgroundColor: theme.surface.conteneur,
      borderRadius: Rayon.md,
      borderWidth: 1,
      borderColor: theme.contour.variante,
      paddingHorizontal: Espacement.md,
      paddingVertical: Espacement.md,
      minHeight: 48,
    },
    selectText: { ...Typographie.corpsMoyen, color: theme.texte.principal, flex: 1 },
    selectPlaceholder: { color: theme.texte.desactive },
    chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: Espacement.xs },
    chip: {
      paddingHorizontal: Espacement.md,
      paddingVertical: Espacement.sm,
      borderRadius: Rayon.plein,
      backgroundColor: theme.surface.conteneur,
      borderWidth: 1,
      borderColor: theme.contour.variante,
      minHeight: 48,
      justifyContent: 'center',
    },
    chipActive: {
      backgroundColor: theme.principal.conteneur,
      borderColor: theme.principal.defaut,
    },
    chipText: { ...Typographie.etiquetteMoyenne, color: theme.texte.variante },
    chipTextActive: { color: theme.principal.texteSurConteneur, fontWeight: '700' },
    windowBlock: { gap: Espacement.md, marginTop: Espacement.xs },
    switchRow: { flexDirection: 'row', alignItems: 'center', gap: Espacement.md },
    switchLabel: { ...Typographie.corpsMoyen, color: theme.texte.principal },
    hint: { ...Typographie.etiquettePetite, color: theme.texte.variante },
    dayRow: { flexDirection: 'row', justifyContent: 'space-between' },
    dayChip: {
      width: 48,
      height: 48,
      borderRadius: 24,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.surface.conteneur,
      borderWidth: 1,
      borderColor: theme.contour.variante,
    },
    hoursRow: { flexDirection: 'row', gap: Espacement.md, flexWrap: 'wrap' },
    stepper: { flexDirection: 'row', alignItems: 'center', gap: Espacement.sm },
    stepperLabel: { ...Typographie.etiquetteMoyenne, color: theme.texte.variante, width: 20 },
    stepperBtn: {
      width: 48,
      height: 48,
      borderRadius: 24,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.surface.conteneur,
      borderWidth: 1,
      borderColor: theme.contour.variante,
    },
    stepperValue: { ...Typographie.corpsMoyen, color: theme.texte.principal, minWidth: 52, textAlign: 'center' },
  });
