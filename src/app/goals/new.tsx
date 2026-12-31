/**
 * Formulaire de création d'un objectif — Junix Pulse.
 * Entièrement thématisé avec contrastes parfaits en mode sombre et clair.
 */
import { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { GlassAlert } from '@/components/feedback/GlassAlert';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import { format } from 'date-fns';

import { GoalUseCases } from '@/use-cases/goal-use-cases';
import { useEtatAppli } from '@/store/etat-appli';
import { Espacement } from '@/constants/theme';
import type { PaletteTheme } from '@/constants/palettes';
import { useTheme } from '@/hooks/use-theme';
import { useStylesDuTheme } from '@/hooks/use-styles-du-theme';
import { Button } from '@/components/ui/Button';
import { makeFormStyles } from '@/styles/common/form-styles';
import { useDateLocale, useT } from '@/i18n';

export default function NewGoalScreen() {
  const t = useT();
  const dateLocale = useDateLocale();
  const insets = useSafeAreaInsets();
  const { afficherBandeau } = useEtatAppli();
  const { palette } = useTheme();
  const formStyles = useStylesDuTheme(makeFormStyles);
  const styles = useStylesDuTheme(makeNewGoalStyles);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [deadline, setDeadline] = useState<Date | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [saving, setSaving] = useState(false);
  const [titleError, setTitleError] = useState('');

  const handleSave = async () => {
    if (!title.trim()) {
      setTitleError(t('goalNew.titleRequired'));
      return;
    }
    setTitleError('');

    try {
      setSaving(true);
      await GoalUseCases.createGoal({
        title: title.trim(),
        description: description.trim() || undefined,
        deadline: deadline ? deadline.toISOString() : undefined,
      });

      afficherBandeau(t('goalNew.created', { title: title.trim() }));
      router.back();
    } catch (e) {
      GlassAlert.alert(t('common.error'), e instanceof Error ? e.message : t('goalNew.createError'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[formStyles.container, { paddingTop: insets.top }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
    >
      {/* Header Toolbar */}
      <View style={formStyles.toolbar}>
        <TouchableOpacity
          style={formStyles.toolbarBtn}
          onPress={() => router.back()}
          accessibilityLabel={t('form.cancel')}
        >
          <Text style={formStyles.toolbarCancel}>{t('form.cancel')}</Text>
        </TouchableOpacity>
        <View style={formStyles.toolbarCenter}>
          <Text style={formStyles.toolbarTitle} accessibilityRole="header">{t('goalNew.title')}</Text>
          <Text style={formStyles.toolbarSubtitle}>{t('goalNew.subtitle')}</Text>
        </View>
        <TouchableOpacity
          style={formStyles.toolbarBtn}
          onPress={handleSave}
          disabled={saving}
          accessibilityLabel={t('goalNew.create')}
        >
          <Text style={[formStyles.toolbarSave, saving && formStyles.toolbarSaveDisabled]}>
            {saving ? t('taskNew.creating') : t('taskNew.create')}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={formStyles.scroll}
        contentContainerStyle={[formStyles.scrollContent, { paddingBottom: insets.bottom + Espacement.xxxl }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Carte 1 : Titre & Vision */}
        <View style={formStyles.cardGroup}>
          <TextInput
            style={[formStyles.titleInput, !!titleError && styles.inputErrorBorder]}
            placeholder={t('goalNew.titlePlaceholder')}
            placeholderTextColor={palette.texte.desactive}
            value={title}
            onChangeText={text => {
              setTitle(text);
              if (titleError) setTitleError('');
            }}
            maxLength={80}
            autoFocus
          />
          {!!titleError && <Text style={formStyles.errorText}>{titleError}</Text>}

          <View style={formStyles.notesRow}>
            <Ionicons name="compass-outline" size={18} color={palette.principal.defaut} style={formStyles.notesIcon} />
            <TextInput
              style={formStyles.notesInput}
              placeholder={t('goalNew.descPlaceholder')}
              placeholderTextColor={palette.texte.desactive}
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>
        </View>

        {/* Carte 2 : Date cible (Deadline) */}
        <View style={formStyles.sectionHeaderRow}>
          <View style={formStyles.sectionHeaderIconBadge}>
            <Ionicons name="calendar-outline" size={14} color={palette.principal.defaut} />
          </View>
          <Text style={formStyles.sectionHeaderTitle} accessibilityRole="header">{t('goalNew.deadlineHeader')}</Text>
        </View>

        <View style={formStyles.cardGroup}>
          <TouchableOpacity
            style={formStyles.selectorRow}
            onPress={() => setShowDatePicker(true)}
          >
            <View style={formStyles.selectorLeft}>
              <View style={formStyles.selectorIconBadge}>
                <Ionicons name="flag-outline" size={18} color={palette.principal.defaut} />
              </View>
              <View>
                <Text style={formStyles.selectorLabel}>{t('goalNew.deadlineLabel')}</Text>
                <Text style={formStyles.selectorValue}>
                  {deadline
                    ? format(deadline, 'd MMMM yyyy', { locale: dateLocale })
                    : t('goalNew.noDeadline')}
                </Text>
              </View>
            </View>
            {deadline ? (
              <TouchableOpacity style={{ minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' }}
                onPress={() => setDeadline(null)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                accessibilityRole="button"
                accessibilityLabel={t('a11y.clearDeadline')}
              >
                <Ionicons name="close-circle" size={20} color={palette.texte.desactive} />
              </TouchableOpacity>
            ) : (
              <Ionicons name="chevron-forward" size={18} color={palette.texte.desactive} />
            )}
          </TouchableOpacity>
        </View>

        <Button
          label={t('goalNew.create')}
          onPress={handleSave}
          variant="primary"
          size="lg"
          loading={saving}
          style={{ marginTop: Espacement.sm }}
        />
      </ScrollView>

      <DateTimePickerModal
        isVisible={showDatePicker}
        mode="date"
        date={deadline || new Date()}
        onConfirm={date => {
          setShowDatePicker(false);
          setDeadline(date);
        }}
        onCancel={() => setShowDatePicker(false)}
        confirmTextIOS={t('personNew.confirm')}
        cancelTextIOS={t('form.cancel')}
        locale={dateLocale.code === 'fr' ? 'fr_FR' : 'en_US'}
      />
    </KeyboardAvoidingView>
  );
}

function makeNewGoalStyles(theme: PaletteTheme) {
  return StyleSheet.create({
    inputErrorBorder: {
      borderBottomWidth: 1,
      borderBottomColor: theme.erreur.defaut,
    },
  });
}
