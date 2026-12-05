/**
 * Noting an exchange with a person, in a glass sheet from the bottom: the kind of exchange and
 * a note. It used to fill a whole section of the person page; a button opens it now.
 */

import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/Button';
import { Espacement, Typographie } from '@/constants/theme';
import type { PaletteTheme } from '@/constants/palettes';
import type { SorteInteraction } from '@/domain/entities';
import { useTheme } from '@/hooks/use-theme';
import { useStylesDuTheme } from '@/hooks/use-styles-du-theme';
import { MessageKey, useT } from '@/i18n';
import { makePersonDetailStyles } from '@/styles/people/person-detail-styles';

export interface InteractionTypeConfig {
  type: SorteInteraction;
  labelKey: MessageKey;
  icon: 'call-outline' | 'chatbubble-outline' | 'logo-whatsapp' | 'people-outline' | 'mail-outline' | 'document-text-outline';
}

export const INTERACTION_TYPES: readonly InteractionTypeConfig[] = [
  { type: 'CALL', labelKey: 'interaction.CALL', icon: 'call-outline' },
  { type: 'SMS', labelKey: 'interaction.SMS', icon: 'chatbubble-outline' },
  { type: 'WHATSAPP', labelKey: 'interaction.WHATSAPP', icon: 'logo-whatsapp' },
  { type: 'IN_PERSON', labelKey: 'interaction.IN_PERSON', icon: 'people-outline' },
  { type: 'EMAIL', labelKey: 'interaction.EMAIL', icon: 'mail-outline' },
  { type: 'OTHER', labelKey: 'interaction.OTHER', icon: 'document-text-outline' },
];

interface LogInteractionSheetProps {
  visible: boolean;
  onClose: () => void;
  onSave: (type: SorteInteraction, notes: string) => Promise<void>;
}

export function LogInteractionSheet({ visible, onClose, onSave }: LogInteractionSheetProps) {
  const t = useT();
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const styles = useStylesDuTheme(makePersonDetailStyles);
  const sheetStyles = useStylesDuTheme(makeSheetStyles);
  const [type, setType] = useState<SorteInteraction>('CALL');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      await onSave(type, notes.trim());
      setNotes('');
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" statusBarTranslucent onRequestClose={onClose}>
      <KeyboardAvoidingView style={sheetStyles.overlay} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <TouchableOpacity
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel={t('common.close')}
        />
        <View style={[sheetStyles.sheet, { paddingBottom: insets.bottom + Espacement.lg }]} accessibilityViewIsModal>
          <View style={sheetStyles.handle} />
          <Text style={sheetStyles.title} accessibilityRole="header">
            {t('person.logTitle')}
          </Text>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.typeScroll}>
            <View style={styles.typeRow}>
              {INTERACTION_TYPES.map(item => {
                const selected = type === item.type;
                return (
                  <TouchableOpacity
                    key={item.type}
                    style={[styles.typeChip, selected && styles.typeChipActive]}
                    onPress={() => setType(item.type)}
                    activeOpacity={0.7}
                    accessibilityRole="radio"
                    accessibilityState={{ selected }}
                    accessibilityLabel={t(item.labelKey)}
                  >
                    <Ionicons name={item.icon} size={16} color={selected ? theme.principal.texteSurConteneur : theme.texte.variante} />
                    <Text style={[styles.typeChipText, selected && styles.typeChipTextActive]}>{t(item.labelKey)}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </ScrollView>

          <TextInput
            style={styles.logInput}
            value={notes}
            onChangeText={setNotes}
            placeholder={t('person.logNotesPlaceholder')}
            placeholderTextColor={theme.texte.desactive}
            multiline
            numberOfLines={2}
            accessibilityLabel={t('person.logNotesPlaceholder')}
          />

          <Button label={t('person.logButton')} onPress={save} variant="primary" size="md" loading={saving} />
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const makeSheetStyles = (theme: PaletteTheme) =>
  StyleSheet.create({
    overlay: {
      flex: 1,
      justifyContent: 'flex-end',
      backgroundColor: 'rgba(0, 0, 0, 0.65)',
    },
    sheet: {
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
  });
