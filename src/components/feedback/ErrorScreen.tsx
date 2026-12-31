/**
 * Full-screen message when the app cannot go on: a screen crashed, or the startup failed.
 * The technical detail only shows in development.
 */

import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Rayon, Espacement, Typographie } from '@/constants/theme';
import type { PaletteTheme } from '@/constants/palettes';
import { useTheme } from '@/hooks/use-theme';
import { useStylesDuTheme } from '@/hooks/use-styles-du-theme';
import { useT } from '@/i18n';

export interface ErrorScreenProps {
  title: string;
  body: string;
  detail?: string;
  onRetry: () => void;
}

export function ErrorScreen({ title, body, detail, onRetry }: ErrorScreenProps) {
  const { palette } = useTheme();
  const styles = useStylesDuTheme(makeErrorScreenStyles);
  const t = useT();

  return (
    <View style={styles.container} accessibilityRole="alert">
      <View style={styles.iconCircle}>
        <Ionicons name="alert-circle-outline" size={40} color={palette.erreur.defaut} />
      </View>
      <Text style={styles.title} accessibilityRole="header">{title}</Text>
      <Text style={styles.body}>{body}</Text>
      {__DEV__ && !!detail && <Text style={styles.detail}>{detail}</Text>}
      <Button label={t('error.retry')} onPress={onRetry} variant="primary" size="md" testID="error-retry" />
    </View>
  );
}

const makeErrorScreenStyles = (theme: PaletteTheme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: Espacement.xl,
      gap: Espacement.md,
      backgroundColor: theme.surface.base,
    },
    iconCircle: {
      width: 72,
      height: 72,
      borderRadius: Rayon.plein,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.verre.controle.backgroundColor,
      borderWidth: 1,
      borderColor: theme.verre.controle.borderColor,
    },
    title: {
      ...Typographie.titreGrand,
      color: theme.texte.principal,
      textAlign: 'center',
    },
    body: {
      ...Typographie.corpsMoyen,
      color: theme.texte.variante,
      textAlign: 'center',
    },
    detail: {
      ...Typographie.corpsPetit,
      color: theme.erreur.defaut,
      textAlign: 'center',
    },
  });
