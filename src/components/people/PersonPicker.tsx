/**
 * Choosing the people of a reminder, a task or an event: a glass sheet from the bottom with a
 * search, the people seen most recently first. One person for a reminder or a task (a choice
 * closes the sheet), several for an event (checked in turn, then "Terminé").
 */

import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/Button';
import { Rayon, Espacement, Typographie } from '@/constants/theme';
import type { PaletteTheme } from '@/constants/palettes';
import type { Personne } from '@/domain/entities';
import { personnesDuChoix } from '@/domain/rules/regles-choix-personne';
import { useTheme } from '@/hooks/use-theme';
import { useStylesDuTheme } from '@/hooks/use-styles-du-theme';
import { useT } from '@/i18n';
import { relationLabel } from '@/features/people/relation-label';

import { PersonAvatar } from './PersonAvatar';

interface PersonPickerProps {
  visible: boolean;
  persons: readonly Personne[];
  selectedIds: readonly string[];
  multiple?: boolean;
  onChange: (ids: string[]) => void;
  onClose: () => void;
}

export function PersonPicker({ visible, persons, selectedIds, multiple = false, onChange, onClose }: PersonPickerProps) {
  const t = useT();
  const insets = useSafeAreaInsets();
  const { palette } = useTheme();
  const styles = useStylesDuTheme(makePersonPickerStyles);
  const [query, setQuery] = useState('');
  const shown = useMemo(() => personnesDuChoix(persons, query), [persons, query]);

  const close = () => {
    setQuery('');
    onClose();
  };

  const toggle = (id: string) => {
    if (!multiple) {
      onChange(selectedIds.includes(id) ? [] : [id]);
      close();
      return;
    }
    onChange(selectedIds.includes(id) ? selectedIds.filter(item => item !== id) : [...selectedIds, id]);
  };

  return (
    <Modal visible={visible} transparent animationType="slide" statusBarTranslucent onRequestClose={close}>
      <View style={styles.overlay}>
        <TouchableOpacity
          style={StyleSheet.absoluteFill}
          onPress={close}
          accessibilityRole="button"
          accessibilityLabel={t('common.close')}
        />
        <View style={[styles.sheet, { paddingBottom: insets.bottom + Espacement.lg }]} accessibilityViewIsModal>
          <View style={styles.handle} />
          <Text style={styles.title} accessibilityRole="header">
            {t(multiple ? 'personPicker.titleMany' : 'personPicker.titleOne')}
          </Text>

          {persons.length === 0 ? (
            <View style={styles.empty}>
              <Ionicons name="people-outline" size={28} color={palette.principal.defaut} />
              <Text style={styles.emptyText}>{t('personPicker.empty')}</Text>
              <Button
                label={t('personPicker.create')}
                variant="secondary"
                size="md"
                onPress={() => {
                  close();
                  router.push({ pathname: '/people/new', params: { pick: '1' } });
                }}
              />
            </View>
          ) : (
            <>
              <View style={styles.search}>
                <Ionicons name="search-outline" size={18} color={palette.texte.variante} />
                <TextInput
                  style={styles.searchInput}
                  value={query}
                  onChangeText={setQuery}
                  placeholder={t('personPicker.search')}
                  placeholderTextColor={palette.texte.desactive}
                  autoCorrect={false}
                  accessibilityLabel={t('personPicker.search')}
                  testID="person-picker-search"
                />
              </View>

              <ScrollView style={styles.list} keyboardShouldPersistTaps="handled">
                {/* Always the first row (sheet 040): a new person, who comes back ticked in the form */}
                <TouchableOpacity
                  style={styles.row}
                  onPress={() => {
                    close();
                    router.push({ pathname: '/people/new', params: { pick: '1' } });
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={t('personPicker.newPerson')}
                  testID="person-picker-new"
                >
                  <View style={styles.newIcon}>
                    <Ionicons name="person-add-outline" size={18} color={palette.principal.defaut} />
                  </View>
                  <View style={styles.rowText}>
                    <Text style={[styles.name, { color: palette.principal.defaut }]} numberOfLines={1}>
                      {t('personPicker.newPerson')}
                    </Text>
                  </View>
                  <Ionicons name="add" size={22} color={palette.principal.defaut} />
                </TouchableOpacity>
                {shown.length === 0 && <Text style={styles.noMatch}>{t('personPicker.noMatch')}</Text>}
                {shown.map(person => {
                  const selected = selectedIds.includes(person.id);
                  return (
                    <TouchableOpacity
                      key={person.id}
                      style={[styles.row, selected && styles.rowSelected]}
                      onPress={() => toggle(person.id)}
                      accessibilityRole={multiple ? 'checkbox' : 'radio'}
                      accessibilityState={multiple ? { checked: selected } : { selected }}
                      accessibilityLabel={person.displayName}
                      testID={`person-picker-${person.id}`}
                    >
                      <PersonAvatar name={person.displayName} size={36} />
                      <View style={styles.rowText}>
                        <Text style={styles.name} numberOfLines={1}>
                          {person.displayName}
                        </Text>
                        {!!person.relationship && (
                          <Text style={styles.relation} numberOfLines={1}>
                            {/* In today's language, as on the page of the person (sheets 028 and 040) */}
                            {relationLabel(person.relationship, t)}
                          </Text>
                        )}
                      </View>
                      <Ionicons
                        name={selected ? 'checkmark-circle' : multiple ? 'ellipse-outline' : 'chevron-forward'}
                        size={22}
                        color={selected ? palette.principal.defaut : palette.texte.desactive}
                      />
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              {multiple && <Button label={t('personPicker.done')} variant="secondary" size="md" onPress={close} />}
            </>
          )}
        </View>
      </View>
    </Modal>
  );
}

const makePersonPickerStyles = (theme: PaletteTheme) =>
  StyleSheet.create({
    overlay: {
      flex: 1,
      justifyContent: 'flex-end',
      backgroundColor: 'rgba(0, 0, 0, 0.65)',
    },
    sheet: {
      maxHeight: '80%',
      // Opaque: without blur (Android, web) the screen behind would show through the list
      backgroundColor: theme.surface.conteneur,
      borderTopLeftRadius: 28,
      borderTopRightRadius: 28,
      borderWidth: 1,
      borderColor: theme.verre.navigation.borderColor,
      paddingHorizontal: Espacement.lg,
      paddingTop: Espacement.md,
      gap: Espacement.md,
    },
    handle: {
      width: 36,
      height: 4,
      borderRadius: 2,
      backgroundColor: theme.texte.desactive,
      alignSelf: 'center',
    },
    title: {
      ...Typographie.titreGrand,
      color: theme.texte.principal,
      fontWeight: '700',
      textAlign: 'center',
    },
    search: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Espacement.sm,
      paddingHorizontal: Espacement.md,
      minHeight: 44,
      borderRadius: Rayon.md,
      borderWidth: 1,
      borderColor: theme.verre.controle.borderColor,
      backgroundColor: theme.verre.controle.backgroundColor,
    },
    searchInput: {
      flex: 1,
      ...Typographie.corpsGrand,
      color: theme.texte.principal,
      paddingVertical: Espacement.sm,
    },
    list: {
      flexGrow: 0,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Espacement.md,
      minHeight: 56,
      paddingHorizontal: Espacement.sm,
      borderRadius: Rayon.md,
    },
    newIcon: {
      width: 36,
      height: 36,
      borderRadius: 18,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderStyle: 'dashed',
      borderColor: theme.principal.defaut,
    },
    rowSelected: {
      backgroundColor: theme.verre.controleActif,
    },
    rowText: {
      flex: 1,
    },
    name: {
      ...Typographie.titreMoyen,
      color: theme.texte.principal,
    },
    relation: {
      ...Typographie.corpsPetit,
      color: theme.texte.variante,
    },
    noMatch: {
      ...Typographie.corpsMoyen,
      color: theme.texte.variante,
      textAlign: 'center',
      paddingVertical: Espacement.lg,
    },
    empty: {
      alignItems: 'center',
      gap: Espacement.md,
      paddingVertical: Espacement.lg,
    },
    emptyText: {
      ...Typographie.corpsMoyen,
      color: theme.texte.variante,
      textAlign: 'center',
    },
  });
