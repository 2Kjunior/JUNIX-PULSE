/**
 * Formulaire de création d'une nouvelle personne / contact.
 * Thématisé dynamiquement : mode sombre Midnight Glow et mode clair crème chaleureuse.
 */

import { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import { format } from 'date-fns';

import { Contact, requestPermissionsAsync } from 'expo-contacts';

import { PersonUseCases } from '@/use-cases/person-use-cases';
import { PersonRepository } from '@/repositories/person-repository';
import { relationKeyOf } from '@/features/people/relation-label';
import { leavePickedPerson } from '@/features/people/picked-person';
import { useEtatAppli } from '@/store/etat-appli';
import { Espacement, Rayon, Typographie } from '@/constants/theme';
import type { PaletteTheme } from '@/constants/palettes';
import { useTheme } from '@/hooks/use-theme';
import { useStylesDuTheme } from '@/hooks/use-styles-du-theme';
import { Button } from '@/components/ui/Button';
import { DictatedInput } from '@/components/create/form/FormBricks';
import { PersonTimeFields, PersonTimeValue } from '@/components/people/PersonTimeFields';
import { MessageKey, useDateLocale, useLanguage, useT } from '@/i18n';
import { avecOpacite } from '@/utils/couleur';

const RELATIONSHIP_OPTIONS: readonly MessageKey[] = [
  'rel.friend',
  'rel.family',
  'rel.colleague',
  'rel.partner',
  'rel.client',
  'rel.other',
];

const THRESHOLD_OPTIONS: readonly { days: number; labelKey: MessageKey }[] = [
  { days: 7, labelKey: 'freq.7' },
  { days: 14, labelKey: 'freq.14' },
  { days: 30, labelKey: 'freq.30' },
  { days: 60, labelKey: 'freq.60' },
  { days: 90, labelKey: 'freq.90' },
];

export default function NewPersonScreen() {
  const t = useT();
  const language = useLanguage();
  const dateLocale = useDateLocale();
  const insets = useSafeAreaInsets();
  const { afficherBandeau } = useEtatAppli();
  const { palette } = useTheme();
  const styles = useStylesDuTheme(makeNewPersonStyles);

  // With an id, the same form edits a person (sheet 040); with pick, it was opened from "Avec qui ?"
  const params = useLocalSearchParams<{ id?: string; pick?: string }>();
  const editingId = typeof params.id === 'string' && params.id ? params.id : null;
  // A relation written in one's own words (« Maman ») is kept as it is, unless another one is ticked
  const [ownRelation, setOwnRelation] = useState<string | null>(null);

  const [displayName, setDisplayName] = useState('');
  const [relationship, setRelationship] = useState<MessageKey>('rel.friend');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [birthDate, setBirthDate] = useState<string | undefined>(undefined);
  const [notes, setNotes] = useState('');
  const [forgottenThresholdDays, setForgottenThresholdDays] = useState<number>(30);
  const [timeInfo, setTimeInfo] = useState<PersonTimeValue>({});

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [saving, setSaving] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importedFromContacts, setImportedFromContacts] = useState(false);
  const [nameError, setNameError] = useState('');

  // Editing: the form starts with what the person has
  useEffect(() => {
    if (!editingId) return;
    let alive = true;
    PersonRepository.findById(editingId)
      .then(person => {
        if (!alive || !person) return;
        setDisplayName(person.displayName);
        const known = relationKeyOf(person.relationship);
        setRelationship(known ?? 'rel.other');
        setOwnRelation(!known && person.relationship ? person.relationship : null);
        setPhone(person.phone ?? '');
        setEmail(person.email ?? '');
        setBirthDate(person.birthDate);
        setNotes(person.notes ?? '');
        setForgottenThresholdDays(person.forgottenThresholdDays ?? 30);
        setTimeInfo({ timezone: person.timezone, availability: person.availability });
        setImportedFromContacts(Boolean(person.importedFromContacts));
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [editingId]);

  async function handleImportFromContacts() {
    setImporting(true);
    try {
      if (Platform.OS === 'android') {
        const { status } = await requestPermissionsAsync();
        if (status !== 'granted') {
          afficherBandeau(t('personNew.permissionNeeded'));
          setImporting(false);
          return;
        }
      }

      const contact = await Contact.presentPicker();
      if (!contact) {
        setImporting(false);
        return;
      }

      const fullName = (await contact.getFullName()) || '';
      const phones = await contact.getPhones();
      const emails = await contact.getEmails();

      let birthday: { day?: number; month?: number; year?: number } | null = null;
      try {
        birthday = await contact.getBirthday();
      } catch {
        // getBirthday est specifique iOS
      }
      if (!birthday) {
        try {
          const dates = await contact.getDates();
          const bDay = dates?.find((d) => d.label?.toLowerCase() === 'birthday');
          if (bDay?.date) {
            birthday = bDay.date;
          }
        } catch {
          // ignore
        }
      }

      if (fullName) {
        setDisplayName(fullName);
        setNameError('');
      }
      if (phones && phones.length > 0 && phones[0]?.number) {
        setPhone(phones[0].number);
      }
      if (emails && emails.length > 0 && emails[0]?.address) {
        setEmail(emails[0].address);
      }
      if (birthday && birthday.day && birthday.month) {
        const y = birthday.year ? String(birthday.year).padStart(4, '0') : '2000';
        const m = String(birthday.month).padStart(2, '0');
        const d = String(birthday.day).padStart(2, '0');
        setBirthDate(`${y}-${m}-${d}`);
      }

      setImportedFromContacts(true);
      afficherBandeau(t('personNew.imported', { name: fullName || t('personNew.importedFallback') }));
    } catch (e) {
      afficherBandeau(e instanceof Error ? e.message : t('personNew.addressBookError'));
    } finally {
      setImporting(false);
    }
  }

  function validate(): boolean {
    if (!displayName.trim()) {
      setNameError(t('personNew.nameRequired'));
      return false;
    }
    setNameError('');
    return true;
  }

  async function handleSave() {
    if (!validate()) return;
    setSaving(true);

    try {
      // A relation in one's own words stays, unless another relation was ticked
      const relationText = ownRelation && relationship === 'rel.other' ? ownRelation : t(relationship);
      if (editingId) {
        await PersonUseCases.updatePerson({
          id: editingId,
          displayName: displayName.trim(),
          relationship: relationText,
          phone: phone.trim() || null,
          email: email.trim() || null,
          birthDate: birthDate ?? null,
          notes: notes.trim() || null,
          forgottenThresholdDays,
          timezone: timeInfo.timezone,
          availability: timeInfo.availability,
        });
        afficherBandeau(t('personEdit.saved'));
        router.back();
        return;
      }
      const createdId = await PersonUseCases.createPerson({
        displayName: displayName.trim(),
        relationship: relationText,
        phone: phone.trim() || undefined,
        email: email.trim() || undefined,
        birthDate,
        notes: notes.trim() || undefined,
        forgottenThresholdDays,
        importedFromContacts,
        timezone: timeInfo.timezone,
        availability: timeInfo.availability,
      });
      // Created from "Avec qui ?" of a form: it comes back ticked there (sheet 040)
      if (params.pick) leavePickedPerson(createdId);

      afficherBandeau(t('personNew.created'));
      router.back();
    } catch (e) {
      afficherBandeau(e instanceof Error ? e.message : t('personNew.createError'));
    } finally {
      setSaving(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={[styles.container, { paddingTop: insets.top }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
    >
      {/* En-tête */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.closeBtn}
          onPress={() => router.back()}
          accessibilityLabel={t('personNew.close')}
        >
          <Ionicons name="close" size={24} color={palette.texte.principal} />
        </TouchableOpacity>
        <Text style={styles.headerTitle} accessibilityRole="header">{t(editingId ? 'personEdit.title' : 'personNew.title')}</Text>
        <TouchableOpacity style={{ minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' }}
          onPress={handleSave}
          disabled={saving}
          accessibilityLabel={t('personNew.saveA11y')}
        >
          <Text style={[styles.saveBtnText, saving && styles.saveBtnDisabled]}>
            {saving ? t('personNew.saving') : t('personNew.save')}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + Espacement.xxxl }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Action d'importation rapide depuis le carnet d'adresses */}
        <TouchableOpacity
          style={[styles.importBtn, importedFromContacts && styles.importBtnActive]}
          onPress={handleImportFromContacts}
          disabled={importing}
          activeOpacity={0.75}
          accessibilityRole="button"
          accessibilityLabel={t('personNew.importA11y')}
        >
          <View style={[styles.importIconCircle, importedFromContacts && styles.importIconCircleActive]}>
            <Ionicons
              name={importedFromContacts ? 'checkmark' : 'person-add-outline'}
              size={18}
              color={importedFromContacts ? palette.succes.defaut : palette.principal.defaut}
            />
          </View>
          <View style={styles.importTextCol}>
            <Text style={styles.importTitle}>
              {importedFromContacts ? t('personNew.importTitleDone') : t('personNew.importTitle')}
            </Text>
            <Text style={styles.importSubtitle}>
              {importedFromContacts ? t('personNew.importSubDone') : t('personNew.importSub')}
            </Text>
          </View>
          <Ionicons
            name={importedFromContacts ? 'checkmark-circle' : 'chevron-forward'}
            size={18}
            color={importedFromContacts ? palette.succes.defaut : palette.texte.variante}
          />
        </TouchableOpacity>

        {/* Nom complet */}
        <View style={styles.field}>
          <Text style={styles.label}>{t('personNew.nameLabel')}</Text>
          <DictatedInput
            inputStyle={[styles.input, !!nameError && styles.inputError]}
            value={displayName}
            onChangeText={text => {
              setDisplayName(text);
              if (nameError) setNameError('');
            }}
            accent={palette.principal.defaut}
            placeholder={t('personNew.namePlaceholder')}
            autoFocus
            testID="person-name"
          />
          {!!nameError && <Text style={styles.errorText}>{nameError}</Text>}
        </View>

        {/* Relation */}
        <View style={styles.field}>
          <Text style={styles.label}>{t('personNew.relationLabel')}</Text>
          <View style={styles.chipRowWrap}>
            {RELATIONSHIP_OPTIONS.map(opt => {
              const isSelected = relationship === opt;
              return (
                <TouchableOpacity
                  key={opt}
                  style={[styles.chip, isSelected && styles.chipActive]}
                  onPress={() => setRelationship(opt)}
                >
                  <Text style={[styles.chipText, isSelected && styles.chipTextActive]}>
                    {t(opt)}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Coordonnées (Téléphone & Email) */}
        <View style={styles.fieldRow}>
          <View style={[styles.field, { flex: 1 }]}>
            <Text style={styles.label}>{t('personNew.phone')}</Text>
            <TextInput
              style={styles.input}
              value={phone}
              onChangeText={setPhone}
              placeholder="06 12 34 56 78"
              placeholderTextColor={palette.texte.desactive}
              keyboardType="phone-pad"
            />
          </View>

          <View style={[styles.field, { flex: 1 }]}>
            <Text style={styles.label}>{t('personNew.email')}</Text>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              placeholder="alex@example.com"
              placeholderTextColor={palette.texte.desactive}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>
        </View>

        {/* Date d'anniversaire */}
        <View style={styles.field}>
          <Text style={styles.label}>{t('personNew.birthdayLabel')}</Text>
          <TouchableOpacity
            style={styles.inputSelect}
            onPress={() => setShowDatePicker(true)}
          >
            <Ionicons name="gift-outline" size={20} color={palette.tertiaire.defaut} />
            <Text style={styles.inputSelectText}>
              {birthDate
                ? format(new Date(birthDate + 'T12:00:00'), t('personNew.birthdayFormat'), { locale: dateLocale })
                : t('personNew.birthdayPlaceholder')}
            </Text>
            {birthDate && (
              <TouchableOpacity style={{ minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' }}
                onPress={() => setBirthDate(undefined)}
                accessibilityRole="button"
                accessibilityLabel={t('a11y.clearBirthday')}
              >
                <Ionicons name="close-circle" size={18} color={palette.texte.desactive} />
              </TouchableOpacity>
            )}
          </TouchableOpacity>
        </View>

        {/* Où vit la personne, et quand l'appeler */}
        <View style={styles.field}>
          <PersonTimeFields value={timeInfo} onChange={setTimeInfo} />
        </View>

        {/* Fréquence de contact souhaitée */}
        <View style={styles.field}>
          <Text style={styles.label}>{t('personNew.frequencyLabel')}</Text>
          <View style={styles.chipRowWrap}>
            {THRESHOLD_OPTIONS.map(opt => {
              const isSelected = forgottenThresholdDays === opt.days;
              return (
                <TouchableOpacity
                  key={opt.days}
                  style={[styles.chip, isSelected && styles.chipActive]}
                  onPress={() => setForgottenThresholdDays(opt.days)}
                >
                  <Text style={[styles.chipText, isSelected && styles.chipTextActive]}>
                    {t(opt.labelKey)}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Notes */}
        <View style={styles.field}>
          <Text style={styles.label}>{t('personNew.notesLabel')}</Text>
          <DictatedInput
            inputStyle={[styles.input, styles.multilineInput]}
            value={notes}
            onChangeText={setNotes}
            accent={palette.principal.defaut}
            placeholder={t('personNew.notesPlaceholder')}
            multiline
            numberOfLines={3}
            textAlignVertical="top"
            small
            testID="person-notes"
          />
        </View>

        <Button
          label={t('personNew.submit')}
          onPress={handleSave}
          variant="primary"
          size="lg"
          loading={saving}
          style={styles.submitBtn}
        />
      </ScrollView>

      {/* Modal Date Picker */}
      <DateTimePickerModal
        isVisible={showDatePicker}
        mode="date"
        date={birthDate ? new Date(birthDate + 'T12:00:00') : new Date()}
        onConfirm={d => {
          setShowDatePicker(false);
          setBirthDate(format(d, 'yyyy-MM-dd'));
        }}
        onCancel={() => setShowDatePicker(false)}
        confirmTextIOS={t('personNew.confirm')}
        cancelTextIOS={t('common.cancel')}
        locale={language === 'fr' ? 'fr_FR' : 'en_US'}
      />
    </KeyboardAvoidingView>
  );
}

function makeNewPersonStyles(theme: PaletteTheme) {
  const isDark = theme.mode === 'dark';

  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.surface.base,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: Espacement.lg,
      paddingVertical: Espacement.md,
      borderBottomWidth: 1,
      borderBottomColor: theme.contour.variante,
    },
    closeBtn: {
      padding: Espacement.xs,
      minHeight: 48,
      justifyContent: 'center',
    },
    headerTitle: {
      ...Typographie.titreMoyen,
      color: theme.texte.principal,
      fontWeight: '700',
    },
    saveBtnText: {
      ...Typographie.etiquetteGrande,
      color: theme.principal.defaut,
      fontWeight: '700',
      textAlign: 'center',
      alignSelf: 'flex-end',
      backgroundColor: theme.verre.controleActif,
      borderWidth: 1,
      borderColor: theme.principal.defaut + '66',
      borderRadius: Rayon.plein,
      overflow: 'hidden',
      paddingHorizontal: Espacement.md,
      paddingVertical: 6,
    },
    saveBtnDisabled: {
      color: theme.texte.desactive,
    },
    content: {
      padding: Espacement.lg,
      gap: Espacement.xl,
    },
    field: {
      gap: Espacement.xs,
    },
    fieldRow: {
      flexDirection: 'row',
      gap: Espacement.md,
    },
    label: {
      ...Typographie.etiquetteMoyenne,
      color: theme.texte.variante,
      marginBottom: 4,
    },
    input: {
      backgroundColor: theme.surface.conteneur,
      borderRadius: Rayon.md,
      paddingHorizontal: Espacement.md,
      paddingVertical: Espacement.md,
      color: theme.texte.principal,
      borderWidth: 1,
      borderColor: isDark ? 'transparent' : theme.contour.variante,
      ...Typographie.corpsMoyen,
    },
    multilineInput: {
      minHeight: 90,
    },
    inputError: {
      borderWidth: 1,
      borderColor: theme.erreur.defaut,
    },
    errorText: {
      ...Typographie.etiquettePetite,
      color: theme.erreur.defaut,
      marginTop: 4,
    },
    inputSelect: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.surface.conteneur,
      borderRadius: Rayon.md,
      paddingHorizontal: Espacement.md,
      paddingVertical: Espacement.md,
      gap: Espacement.sm,
      borderWidth: 1,
      borderColor: isDark ? 'transparent' : theme.contour.variante,
      minHeight: 48,
    },
    inputSelectText: {
      flex: 1,
      ...Typographie.corpsMoyen,
      color: theme.texte.principal,
    },
    chipRowWrap: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: Espacement.sm,
    },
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
    chipText: {
      ...Typographie.etiquetteMoyenne,
      color: theme.texte.variante,
    },
    chipTextActive: {
      color: theme.principal.texteSurConteneur,
      fontWeight: '700',
    },
    submitBtn: {
      marginTop: Espacement.md,
    },
    importBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: isDark ? 'rgba(255, 255, 255, 0.04)' : theme.surface.conteneur,
      borderWidth: 1,
      borderColor: isDark ? 'rgba(255, 255, 255, 0.10)' : theme.contour.variante,
      borderRadius: Rayon.lg,
      padding: Espacement.md,
      gap: Espacement.sm,
      minHeight: 48,
    },
    importBtnActive: {
      backgroundColor: isDark ? 'rgba(16, 185, 129, 0.08)' : 'rgba(5, 150, 105, 0.10)',
      borderColor: isDark ? 'rgba(16, 185, 129, 0.35)' : theme.succes.defaut,
    },
    importIconCircle: {
      width: 36,
      height: 36,
      borderRadius: Rayon.plein,
      backgroundColor: isDark ? avecOpacite(theme.principal.defaut, 0.12) : avecOpacite(theme.principal.defaut, 0.12),
      alignItems: 'center',
      justifyContent: 'center',
    },
    importIconCircleActive: {
      backgroundColor: isDark ? 'rgba(16, 185, 129, 0.15)' : 'rgba(5, 150, 105, 0.15)',
    },
    importTextCol: {
      flex: 1,
      gap: 2,
    },
    importTitle: {
      ...Typographie.etiquetteMoyenne,
      color: theme.texte.principal,
      fontWeight: '700',
    },
    importSubtitle: {
      ...Typographie.corpsPetit,
      color: theme.texte.variante,
      fontSize: 12,
    },
  });
}
