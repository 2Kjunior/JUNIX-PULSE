/**
 * BottomSheet: a window that rises from the bottom (sheet 050), for the themes, « Personnaliser »,
 * a new colour and a new theme. A title, a close button, the content in a scroll view; touching
 * outside or the back button closes it. Opaque, like the other sheets of the app.
 */

import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { PaletteTheme } from '@/constants/palettes';
import { Espacement, Typographie } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useStylesDuTheme } from '@/hooks/use-styles-du-theme';
import { useT } from '@/i18n';

interface BottomSheetProps {
  visible: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  testID?: string;
}

export function BottomSheet({ visible, title, onClose, children, testID }: BottomSheetProps) {
  const t = useT();
  const insets = useSafeAreaInsets();
  const { palette } = useTheme();
  const styles = useStylesDuTheme(makeStyles);

  return (
    <Modal visible={visible} transparent animationType="slide" statusBarTranslucent onRequestClose={onClose}>
      <KeyboardAvoidingView style={styles.overlay} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <TouchableOpacity
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel={t('common.close')}
        />
        <View style={[styles.sheet, { paddingBottom: insets.bottom + Espacement.lg }]} accessibilityViewIsModal testID={testID}>
          <View style={styles.handle} />
          <View style={styles.header}>
            <Text style={styles.title} accessibilityRole="header">
              {title}
            </Text>
            <TouchableOpacity
              onPress={onClose}
              style={styles.close}
              accessibilityRole="button"
              accessibilityLabel={t('common.close')}
              testID={testID ? `${testID}-close` : undefined}
            >
              <Ionicons name="close" size={22} color={palette.texte.variante} />
            </TouchableOpacity>
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            {children}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function makeStyles(theme: PaletteTheme) {
  return StyleSheet.create({
    overlay: {
      flex: 1,
      justifyContent: 'flex-end',
      backgroundColor: 'rgba(0, 0, 0, 0.55)',
    },
    sheet: {
      maxHeight: '88%',
      backgroundColor: theme.surface.conteneur,
      borderTopLeftRadius: 28,
      borderTopRightRadius: 28,
      borderWidth: 1,
      borderColor: theme.verre.navigation.borderColor,
      paddingHorizontal: Espacement.lg,
      paddingTop: Espacement.sm,
    },
    handle: {
      alignSelf: 'center',
      width: 40,
      height: 4,
      borderRadius: 2,
      backgroundColor: theme.contour.variante,
      marginBottom: Espacement.sm,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: Espacement.sm,
    },
    title: {
      ...Typographie.titreGrand,
      color: theme.texte.principal,
      flex: 1,
    },
    close: {
      width: 44,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: -Espacement.sm,
    },
  });
}
