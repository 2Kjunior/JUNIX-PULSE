/**
 * CardColorField: the colour of one card (study 001, 16.11; sheet 043), under « Plus d'options ».
 *
 * The first circle is the colour of its family (« À faire » or « Moment », from the theme); then the
 * 14 colours of the themes, then the user's own (sheet 051). The card, the Planning and the
 * notification take the chosen one. A colour removed from « Mes couleurs » stays on its cards.
 */

import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { libelleCouleur, pastillePour, IDS_PASTILLES, type IdCouleur } from '@/constants/themes-couleurs';
import { couleurFamille, type Famille } from '@/constants/familles';
import { Espacement, Typographie } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useT } from '@/i18n';
import { useEtatAppli } from '@/store/etat-appli';

interface CardColorFieldProps {
  family: Famille;
  /** null: the colour of the family. */
  value: IdCouleur | null;
  onChange: (value: IdCouleur | null) => void;
}

export function CardColorField({ family, value, onChange }: CardColorFieldProps) {
  const t = useT();
  const { palette } = useTheme();
  const familyColor = couleurFamille(palette, family);
  const ring = palette.texte.principal;
  const mine = useEtatAppli(state => state.bibliothequeCouleurs.colors);
  const ids: IdCouleur[] = [...IDS_PASTILLES, ...mine];
  if (value && !ids.includes(value)) ids.push(value);

  return (
    <View style={styles.root}>
      <Text style={[styles.label, { color: palette.texte.principal }]}>{t('itemForm.cardColor')}</Text>
      <View style={styles.row} accessibilityRole="radiogroup" accessibilityLabel={t('itemForm.cardColor')}>
        <TouchableOpacity
          style={styles.touch}
          onPress={() => onChange(null)}
          accessibilityRole="radio"
          accessibilityState={{ selected: value === null }}
          accessibilityLabel={t('itemForm.cardColorFamily')}
          testID="card-color-family"
        >
          <View style={[styles.circle, { backgroundColor: familyColor }, value === null && { borderWidth: 2, borderColor: ring }]}>
            <Ionicons name={value === null ? 'checkmark' : 'sparkles-outline'} size={16} color={palette.mode === 'light' ? '#FFFFFF' : palette.surface.base} />
          </View>
        </TouchableOpacity>
        {ids.map(id => {
          const selected = value === id;
          const tone = pastillePour(id)[palette.mode];
          return (
            <TouchableOpacity
              key={id}
              style={styles.touch}
              onPress={() => onChange(id)}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              accessibilityLabel={libelleCouleur(id, t)}
              testID={`card-color-${id}`}
            >
              <View style={[styles.circle, { backgroundColor: tone.defaut }, selected && { borderWidth: 2, borderColor: ring }]}>
                {selected ? <Ionicons name="checkmark" size={16} color={tone.texteSur} /> : null}
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    gap: Espacement.xs,
  },
  label: {
    ...Typographie.titreMoyen,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  touch: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
