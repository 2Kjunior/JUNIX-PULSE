/**
 * PersonTimeCard: the time where a person lives and the best moment to call them.
 *
 * It tells what time it is there, whether they can be called now, and otherwise when they can
 * next be, in their time and in the time of the user. The same card edits the timezone and the
 * window, since the person screen has no other way to change a person.
 */

import { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { PersonTimeFields, PersonTimeValue } from '@/components/people/PersonTimeFields';
import { GlowCard } from '@/components/ui/GlowCard';
import { Button } from '@/components/ui/Button';
import { libelleFuseau } from '@/constants/fuseaux-horaires';
import { Rayon, Espacement, Typographie } from '@/constants/theme';
import type { PaletteTheme } from '@/constants/palettes';
import type { Personne } from '@/domain/entities';
import { LibelleMoment, etatHeurePersonne } from '@/domain/rules/regles-disponibilites';
import { useLanguage, useT } from '@/i18n';
import type { TFunction } from '@/i18n';
import { WEEKDAY_KEYS } from '@/i18n/weekdays';
import { useTheme } from '@/hooks/use-theme';
import { useStylesDuTheme } from '@/hooks/use-styles-du-theme';
import { PersonUseCases } from '@/use-cases/person-use-cases';

const REFRESH_MS = 30_000;

interface PersonTimeCardProps {
  person: Personne;
  userTimezone: string;
  /** Called after the card saved a change, so the screen reads the person again. */
  onSaved: () => void;
  onError: (message: string) => void;
}

function weekdayName(t: TFunction, weekday: number): string {
  const key = WEEKDAY_KEYS[weekday - 1];
  return key ? t(key) : '';
}

function describeMoment(t: TFunction, moment: LibelleMoment): string {
  return `${weekdayName(t, moment.jourSemaine)} ${moment.horaire}`;
}

export function PersonTimeCard({ person, userTimezone, onSaved, onError }: PersonTimeCardProps) {
  const t = useT();
  const language = useLanguage();
  const { palette } = useTheme();
  const styles = useStylesDuTheme(makePersonTimeCardStyles);
  const [now, setNow] = useState(() => new Date());
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<PersonTimeValue>({});
  const [saving, setSaving] = useState(false);

  // The clock there moves: read it again every half minute
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), REFRESH_MS);
    return () => clearInterval(timer);
  }, []);

  const startEditing = () => {
    setDraft({ timezone: person.timezone, availability: person.availability });
    setEditing(true);
  };

  const save = async () => {
    setSaving(true);
    try {
      await PersonUseCases.updatePerson({
        id: person.id,
        timezone: draft.timezone ?? null,
        availability: draft.availability ?? null,
      });
      setEditing(false);
      onSaved();
    } catch (e) {
      onError(e instanceof Error ? e.message : t('personTime.saveError'));
    } finally {
      setSaving(false);
    }
  };

  if (editing) {
    return (
      <GlowCard tone="neutral">
        <View style={styles.inner}>
          <PersonTimeFields value={draft} onChange={setDraft} />
          <View style={styles.actions}>
            <Button label={t('personTime.cancel')} onPress={() => setEditing(false)} variant="secondary" size="md" />
            <Button label={t('personTime.save')} onPress={save} variant="primary" size="md" loading={saving} />
          </View>
        </View>
      </GlowCard>
    );
  }

  if (!person.timezone) {
    return (
      <TouchableOpacity
        onPress={startEditing}
        activeOpacity={0.75}
        accessibilityRole="button"
        accessibilityLabel={t('personTime.addA11y')}
        testID="person-time-add"
      >
        <GlowCard tone="neutral">
          <View style={styles.addRow}>
            <Ionicons name="earth-outline" size={20} color={palette.principal.defaut} />
            <View style={{ flex: 1 }}>
              <Text style={styles.addTitle}>{t('personTime.addTitle')}</Text>
              <Text style={styles.addSub}>{t('personTime.addSub')}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={palette.texte.variante} />
          </View>
        </GlowCard>
      </TouchableOpacity>
    );
  }

  const state = etatHeurePersonne({ timezone: person.timezone, availability: person.availability }, now, userTimezone);

  return (
    <GlowCard tone="neutral">
      <View style={styles.inner} testID="person-time-card">
        <View style={styles.topRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.place}>
              {t('personTime.at', { name: person.displayName.split(' ')[0], city: libelleFuseau(person.timezone, language) })}
            </Text>
            <Text style={styles.clock}>{state.heureLocale}</Text>
            <Text style={styles.day}>{weekdayName(t, state.jourSemaine)}</Text>
          </View>
          <TouchableOpacity style={{ minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' }}
            onPress={startEditing}
            accessibilityRole="button"
            accessibilityLabel={t('personTime.editA11y')}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons name="create-outline" size={20} color={palette.principal.defaut} />
          </TouchableOpacity>
        </View>

        {state.sorte === 'available' && (
          <View style={[styles.status, styles.statusOk]}>
            <Ionicons name="call-outline" size={16} color={palette.succes.defaut} />
            <Text style={[styles.statusText, { color: palette.succes.defaut }]}>
              {t('personTime.available', { time: state.heureFin })}
            </Text>
          </View>
        )}

        {state.sorte === 'unavailable' && (
          <View style={[styles.status, styles.statusLater]}>
            <Ionicons name="moon-outline" size={16} color={palette.priorite.HIGH} />
            <Text style={[styles.statusText, { color: palette.priorite.HIGH }]}>
              {state.prochain
                ? t('personTime.nextSlot', {
                    there: describeMoment(t, state.prochain.laBas),
                    here: state.prochain.memeJour ? state.prochain.ici.horaire : describeMoment(t, state.prochain.ici),
                  })
                : t('personTime.unavailable')}
            </Text>
          </View>
        )}
      </View>
    </GlowCard>
  );
}

const makePersonTimeCardStyles = (theme: PaletteTheme) =>
  StyleSheet.create({
    inner: { gap: Espacement.md },
    topRow: { flexDirection: 'row', alignItems: 'flex-start', gap: Espacement.md },
    place: { ...Typographie.etiquetteMoyenne, color: theme.texte.variante },
    clock: { ...Typographie.enteteMoyen, color: theme.texte.principal },
    day: { ...Typographie.corpsMoyen, color: theme.texte.variante },
    status: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Espacement.sm,
      borderRadius: Rayon.md,
      paddingHorizontal: Espacement.md,
      paddingVertical: Espacement.sm,
    },
    statusOk: { backgroundColor: theme.surface.conteneur },
    statusLater: { backgroundColor: theme.surface.conteneur },
    statusText: { ...Typographie.etiquetteMoyenne, flex: 1 },
    actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: Espacement.sm },
    addRow: { flexDirection: 'row', alignItems: 'center', gap: Espacement.md },
    addTitle: { ...Typographie.corpsMoyen, color: theme.texte.principal },
    addSub: { ...Typographie.etiquettePetite, color: theme.texte.variante },
  });
