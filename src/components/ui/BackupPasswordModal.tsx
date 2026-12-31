/**
 * Password of an encrypted backup: to create one, or to open one.
 * Each field has its own eye, inside the field, as in the usual password forms. When creating,
 * the rules are shown from the start and tick as they are met, instead of appearing as errors.
 */

import { useEffect, useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { GlassDialog } from '@/components/feedback/GlassDialog';
import { Button } from '@/components/ui/Button';
import { Rayon, Espacement, Typographie } from '@/constants/theme';
import type { PaletteTheme } from '@/constants/palettes';
import { useTheme } from '@/hooks/use-theme';
import { useStylesDuTheme } from '@/hooks/use-styles-du-theme';
import { useT } from '@/i18n';
import { BACKUP_PASSPHRASE_MAX_LENGTH, BACKUP_PASSPHRASE_MIN_LENGTH } from '@/services/backup-crypto';

interface BackupPasswordModalProps {
  visible: boolean;
  title: string;
  confirmLabel: string;
  confirmPassword?: boolean;
  onCancel: () => void;
  onSubmit: (password: string) => Promise<void>;
}

export function BackupPasswordModal({
  visible,
  title,
  confirmLabel,
  confirmPassword = false,
  onCancel,
  onSubmit,
}: BackupPasswordModalProps) {
  const styles = useStylesDuTheme(makeBackupPasswordModalStyles);
  const t = useT();
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (visible) {
      setPassword('');
      setConfirmation('');
      setError(null);
      setBusy(false);
    }
  }, [visible]);

  const longEnough =
    password.length >= BACKUP_PASSPHRASE_MIN_LENGTH && password.length <= BACKUP_PASSPHRASE_MAX_LENGTH;
  const matching = password.length > 0 && password === confirmation;

  const handleSubmit = async () => {
    if (!longEnough) {
      setError(t('backupPassword.length'));
      return;
    }
    if (confirmPassword && !matching) {
      setError(t('backupPassword.mismatch'));
      return;
    }

    setBusy(true);
    setError(null);
    try {
      await onSubmit(password);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : t('backupPassword.failed'));
    } finally {
      setBusy(false);
    }
  };

  return (
    // The window of the app (sheet 030): touching outside cancels, except while it works
    <GlassDialog visible={visible} onDismiss={onCancel} busy={busy}>
          <Text style={styles.title} accessibilityRole="header">{title}</Text>
          <Text style={styles.description}>{t('backupPassword.notice')}</Text>

          <PasswordField
            value={password}
            onChangeText={text => {
              setPassword(text);
              setError(null);
            }}
            placeholder={t('backupPassword.placeholder')}
            accessibilityLabel={t('backupPassword.a11y')}
            editable={!busy}
            returnKeyType={confirmPassword ? 'next' : 'done'}
            onSubmitEditing={confirmPassword ? undefined : handleSubmit}
            testID="backup-password"
          />

          {confirmPassword && (
            <PasswordField
              value={confirmation}
              onChangeText={text => {
                setConfirmation(text);
                setError(null);
              }}
              placeholder={t('backupPassword.confirmPlaceholder')}
              accessibilityLabel={t('backupPassword.confirmA11y')}
              editable={!busy}
              returnKeyType="done"
              onSubmitEditing={handleSubmit}
              testID="backup-password-confirm"
            />
          )}

          {/* Rules shown before submitting, only when creating: opening a backup only needs its password */}
          {confirmPassword && (
            <View style={styles.rules}>
              <PasswordRule met={longEnough} label={t('backupPassword.ruleLength', { count: BACKUP_PASSPHRASE_MIN_LENGTH })} />
              <PasswordRule met={matching} label={t('backupPassword.ruleMatch')} />
            </View>
          )}

          {error && (
            <Text style={styles.error} accessibilityLiveRegion="polite">
              {error}
            </Text>
          )}

          <View style={styles.actions}>
            <Button label={t('common.cancel')} variant="secondary" onPress={onCancel} disabled={busy} style={styles.action} />
            <Button
              label={busy ? t('backupPassword.busy') : confirmLabel}
              variant="primary"
              onPress={handleSubmit}
              disabled={busy}
              loading={busy}
              style={styles.action}
              testID="backup-password-submit"
            />
          </View>
    </GlassDialog>
  );
}

interface PasswordFieldProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  accessibilityLabel: string;
  editable: boolean;
  returnKeyType: 'next' | 'done';
  onSubmitEditing?: () => void;
  testID: string;
}

/** A field and its own eye. The eye belongs to the field, so the whole frame reacts to focus. */
function PasswordField({
  value,
  onChangeText,
  placeholder,
  accessibilityLabel,
  editable,
  returnKeyType,
  onSubmitEditing,
  testID,
}: PasswordFieldProps) {
  const { palette } = useTheme();
  const styles = useStylesDuTheme(makeBackupPasswordModalStyles);
  const t = useT();
  const [revealed, setRevealed] = useState(false);
  const [focused, setFocused] = useState(false);

  return (
    <View style={[styles.field, focused && styles.fieldFocused]}>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={palette.texte.desactive}
        secureTextEntry={!revealed}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="off"
        editable={editable}
        returnKeyType={returnKeyType}
        onSubmitEditing={onSubmitEditing}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={styles.fieldInput}
        accessibilityLabel={accessibilityLabel}
        testID={testID}
      />
      <TouchableOpacity
        style={styles.revealButton}
        onPress={() => setRevealed(current => !current)}
        accessibilityRole="button"
        accessibilityLabel={revealed ? t('backupPassword.hide') : t('backupPassword.show')}
        hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
        testID={`${testID}-reveal`}
      >
        <Ionicons
          name={revealed ? 'eye-off-outline' : 'eye-outline'}
          size={22}
          color={focused ? palette.principal.defaut : palette.texte.variante}
        />
      </TouchableOpacity>
    </View>
  );
}

function PasswordRule({ met, label }: { met: boolean; label: string }) {
  const { palette } = useTheme();
  const styles = useStylesDuTheme(makeBackupPasswordModalStyles);
  const t = useT();

  return (
    <View
      style={styles.rule}
      accessible
      accessibilityLabel={`${label}, ${met ? t('backupPassword.ruleMet') : t('backupPassword.ruleUnmet')}`}
    >
      <Ionicons
        name={met ? 'checkmark-circle' : 'ellipse-outline'}
        size={16}
        color={met ? palette.succes.defaut : palette.texte.variante}
      />
      <Text style={[styles.ruleText, met && styles.ruleTextMet]}>{label}</Text>
    </View>
  );
}

const makeBackupPasswordModalStyles = (theme: PaletteTheme) =>
  StyleSheet.create({
    overlay: {
      flex: 1,
      justifyContent: 'center',
      padding: Espacement.xl,
      backgroundColor: 'rgba(0, 0, 0, 0.68)',
    },
    dialog: {
      gap: Espacement.md,
      padding: Espacement.xl,
      borderRadius: Rayon.lg,
      borderWidth: 1,
      borderColor: theme.verre.navigation.borderColor,
      backgroundColor: theme.verre.navigation.backgroundColor,
    },
    title: {
      ...Typographie.enteteMoyen,
      color: theme.texte.principal,
    },
    description: {
      ...Typographie.corpsMoyen,
      color: theme.texte.variante,
    },
    field: {
      flexDirection: 'row',
      alignItems: 'center',
      minHeight: 52,
      borderRadius: Rayon.md,
      borderWidth: 1,
      borderColor: theme.verre.controle.borderColor,
      backgroundColor: theme.verre.controle.backgroundColor,
    },
    fieldFocused: {
      borderColor: theme.principal.defaut,
    },
    fieldInput: {
      flex: 1,
      minHeight: 52,
      paddingLeft: Espacement.md,
      paddingRight: Espacement.xs,
      color: theme.texte.principal,
      ...Typographie.corpsMoyen,
    },
    revealButton: {
      width: 48,
      height: 48,
      alignItems: 'center',
      justifyContent: 'center',
    },
    rules: {
      gap: 6,
    },
    rule: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Espacement.xs,
    },
    ruleText: {
      ...Typographie.corpsPetit,
      color: theme.texte.variante,
    },
    ruleTextMet: {
      color: theme.texte.principal,
    },
    error: {
      ...Typographie.corpsPetit,
      color: theme.erreur.defaut,
    },
    actions: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      gap: Espacement.sm,
      marginTop: Espacement.sm,
    },
    action: {
      minWidth: 96,
    },
  });
