/**
 * The bricks of the create forms (sheet 012): the frame, a section, a text field with dictation,
 * a row of choices, a switch and the "More options" fold. Each brick takes the colour of its
 * family, so the two forms look different while built from the same pieces.
 */

import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  type StyleProp,
  type TextInputProps,
  type TextStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DEFINITIONS_FAMILLES, couleurFamille, type Famille } from '@/constants/familles';
import { Rayon, Espacement, Typographie } from '@/constants/theme';
import { useDictation, type DictationProblem } from '@/features/capture/use-dictation';
import { useTheme } from '@/hooks/use-theme';
import { useStylesDuTheme } from '@/hooks/use-styles-du-theme';
import { useLanguage, useT } from '@/i18n';
import { useEtatAppli } from '@/store/etat-appli';
import { makeFormStyles } from '@/styles/common/form-styles';

export type IconName = keyof typeof Ionicons.glyphMap;

const DICTATION_PROBLEM_KEYS = {
  permission: 'capture.dictation.permission',
  language: 'capture.dictation.language',
  failed: 'capture.dictation.failed',
  unsupported: 'capture.dictation.unsupported',
} as const;

/** The frame of a form: its bar (Cancel, the family, Add), a coloured line, the page and the big button. */
export function FormShell({
  family,
  icon,
  title,
  subtitle,
  saveLabel,
  editing = false,
  topLabel,
  saving,
  onSave,
  testID,
  children,
  accentColor,
}: {
  family: Famille;
  /** The colour chosen for the card (sheet 043): the bar and the big button take it, as a preview. */
  accentColor?: string;
  /** Another icon than the family's, for instance a bell for a todo with an alert. */
  icon?: IconName;
  title: string;
  subtitle: string;
  saveLabel: string;
  /** Changing a saved item (sheet 022): the bar says "Enregistrer" rather than "Ajouter". */
  editing?: boolean;
  /** Le mot du bouton du haut, s'il n'est ni « Ajouter » ni « Enregistrer » (« Changer », fiche 064 c). */
  topLabel?: string;
  saving: boolean;
  onSave: () => void;
  testID?: string;
  children: ReactNode;
}) {
  const t = useT();
  const insets = useSafeAreaInsets();
  const { palette } = useTheme();
  const formStyles = useStylesDuTheme(makeFormStyles);
  const accent = accentColor ?? couleurFamille(palette, family);
  // Dark text on the light cyan and amber of the dark theme, white on the deep ones of the light theme
  const onAccent = palette.mode === 'light' ? '#FFFFFF' : '#141317';

  return (
    <KeyboardAvoidingView
      style={[formStyles.container, { paddingTop: insets.top }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      testID={testID}
    >
      <View style={formStyles.toolbar}>
        <TouchableOpacity
          style={formStyles.toolbarBtn}
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel={t('form.cancel')}
        >
          <Text style={formStyles.toolbarCancel}>{t('form.cancel')}</Text>
        </TouchableOpacity>
        <View style={formStyles.toolbarCenter}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, maxWidth: '100%' }}>
            <Ionicons name={icon ?? DEFINITIONS_FAMILLES[family].icone} size={18} color={accent} />
            <Text style={[formStyles.toolbarTitle, { color: accent, flexShrink: 1 }]} numberOfLines={1} accessibilityRole="header">
              {title}
            </Text>
          </View>
          <Text style={formStyles.toolbarSubtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        </View>
        <TouchableOpacity
          style={formStyles.toolbarBtn}
          onPress={onSave}
          disabled={saving}
          accessibilityRole="button"
          accessibilityLabel={saveLabel}
        >
          <Text style={[formStyles.toolbarSave, { color: accent }, saving && formStyles.toolbarSaveDisabled]}>
            {saving ? t(editing ? 'itemForm.savingEdit' : 'itemForm.saving') : topLabel ?? t(editing ? 'itemForm.saveEdit' : 'itemForm.save')}
          </Text>
        </TouchableOpacity>
      </View>
      <View style={{ height: 3, backgroundColor: accent, opacity: 0.85 }} />

      <ScrollView
        style={formStyles.scroll}
        contentContainerStyle={[formStyles.scrollContent, { paddingBottom: insets.bottom + Espacement.xxxl }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {children}
        <TouchableOpacity
          onPress={onSave}
          disabled={saving}
          accessibilityRole="button"
          accessibilityLabel={saveLabel}
          testID="form-save"
          style={{
            marginTop: Espacement.md,
            minHeight: 52,
            borderRadius: Rayon.lg,
            backgroundColor: accent,
            opacity: saving ? 0.6 : 1,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: Espacement.sm,
          }}
        >
          <Ionicons name={DEFINITIONS_FAMILLES[family].icone} size={20} color={onAccent} />
          <Text style={{ ...Typographie.etiquetteGrande, fontWeight: '700', color: onAccent }}>
            {saving ? t(editing ? 'itemForm.savingEdit' : 'itemForm.saving') : saveLabel}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

/** A section: a small coloured badge, its title, and a card with its fields. */
export function FormSection({
  icon,
  title,
  accent,
  testID,
  children,
}: {
  icon: IconName;
  title: string;
  accent: string;
  testID?: string;
  children: ReactNode;
}) {
  const formStyles = useStylesDuTheme(makeFormStyles);
  return (
    <View testID={testID}>
      <View style={formStyles.sectionHeaderRow}>
        <View style={[formStyles.sectionHeaderIconBadge, { backgroundColor: `${accent}22` }]}>
          <Ionicons name={icon} size={14} color={accent} />
        </View>
        <Text style={formStyles.sectionHeaderTitle} accessibilityRole="header">{title}</Text>
      </View>
      <View style={formStyles.cardGroup}>{children}</View>
    </View>
  );
}

/** A label and its explanation, above a row of choices. */
export function FieldLabel({ label, hint }: { label: string; hint?: string }) {
  const formStyles = useStylesDuTheme(makeFormStyles);
  return (
    <View style={{ marginTop: Espacement.xs }}>
      <Text style={formStyles.fieldLabel}>{label}</Text>
      {hint ? <Text style={formStyles.fieldSub}>{hint}</Text> : null}
    </View>
  );
}

/**
 * A text field with a microphone beside it (Android). The words heard are added after what was
 * already written. Both fields of a form hear the same microphone: each keeps only what was
 * said after a tap on its own.
 */
export function DictatedInput({
  value,
  onChangeText,
  accent,
  inputStyle,
  testID,
  small = false,
  ...input
}: Omit<TextInputProps, 'value' | 'onChangeText' | 'style'> & {
  value: string;
  onChangeText: (text: string) => void;
  accent: string;
  inputStyle?: StyleProp<TextStyle>;
  testID?: string;
  /** A smaller microphone, for a secondary field such as the notes. */
  small?: boolean;
}) {
  const t = useT();
  const language = useLanguage();
  const { palette } = useTheme();
  const { afficherBandeau } = useEtatAppli();
  const baseRef = useRef('');
  const mineRef = useRef(false);

  const onText = useCallback(
    (heard: string) => {
      if (!mineRef.current) return;
      onChangeText(baseRef.current ? `${baseRef.current} ${heard}` : heard);
    },
    [onChangeText]
  );
  const onProblem = useCallback(
    (problem: DictationProblem) => {
      if (mineRef.current) afficherBandeau(t(DICTATION_PROBLEM_KEYS[problem]));
    },
    [afficherBandeau, t]
  );
  const dictation = useDictation(language, onText, onProblem);

  useEffect(() => {
    if (!dictation.listening) mineRef.current = false;
  }, [dictation.listening]);

  // A smaller microphone for the notes than for the title; the touch area stays 44 px
  const micSize = small ? 32 : 44;

  const toggle = () => {
    if (!dictation.listening) {
      baseRef.current = value.trim();
      mineRef.current = true;
    }
    void dictation.toggle();
  };

  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: Espacement.sm }}>
      <TextInput
        {...input}
        testID={testID}
        value={value}
        onChangeText={onChangeText}
        placeholderTextColor={palette.texte.desactive}
        style={[{ flex: 1 }, inputStyle]}
      />
      {dictation.available ? (
        <TouchableOpacity
          onPress={toggle}
          accessibilityRole="button"
          accessibilityLabel={t(dictation.listening ? 'capture.dictation.stop' : 'capture.dictation.start')}
          testID={testID ? `${testID}-mic` : undefined}
          hitSlop={small ? 6 : 0}
          style={{
            width: micSize,
            height: micSize,
            borderRadius: Rayon.plein,
            alignItems: 'center',
            justifyContent: 'center',
            borderWidth: 1,
            borderColor: dictation.listening ? palette.erreur.defaut : accent,
            backgroundColor: dictation.listening ? palette.erreur.defaut : `${accent}18`,
          }}
        >
          <Ionicons
            name={dictation.listening ? 'stop' : 'mic-outline'}
            size={small ? 15 : 18}
            color={dictation.listening ? palette.texte.principal : accent}
          />
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

export interface Choice<T> {
  value: T;
  label: string;
  icon?: IconName;
}

/** A row of choices, one selected, in the colour of the family. */
export function ChoiceChips<T>({
  options,
  value,
  onChange,
  accent,
  testIDPrefix,
  inactives = [],
  onInactive,
}: {
  options: readonly Choice<T>[];
  value: T;
  onChange: (value: T) => void;
  accent: string;
  testIDPrefix?: string;
  /** Shown but not chosen (sheet 064): dashed and faded; touching one calls onInactive. */
  inactives?: readonly T[];
  onInactive?: (value: T) => void;
}) {
  const { palette } = useTheme();
  const formStyles = useStylesDuTheme(makeFormStyles);
  return (
    <View style={formStyles.chipsRow} accessibilityRole="radiogroup">
      {options.map((option, index) => {
        const selected = option.value === value;
        const inactive = inactives.includes(option.value);
        return (
          <TouchableOpacity
            key={index}
            style={[
              formStyles.chip,
              { minHeight: 48 },
              selected && { backgroundColor: `${accent}22`, borderColor: accent },
              inactive && { opacity: 0.4, borderStyle: 'dashed' },
            ]}
            onPress={() => (inactive ? onInactive?.(option.value) : onChange(option.value))}
            accessibilityRole="radio"
            accessibilityState={{ selected, disabled: inactive }}
            testID={testIDPrefix ? `${testIDPrefix}-${String(option.value ?? 'none')}` : undefined}
          >
            {option.icon ? (
              <Ionicons name={option.icon} size={14} color={selected ? accent : palette.texte.variante} />
            ) : null}
            <Text style={[formStyles.chipText, selected && { color: accent, fontWeight: '700' }]}>{option.label}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

/** A switch with its label and explanation. */
export function SwitchRow({
  label,
  hint,
  value,
  onChange,
  accent,
  testID,
}: {
  label: string;
  hint?: string;
  value: boolean;
  onChange: (value: boolean) => void;
  accent: string;
  testID?: string;
}) {
  const { palette } = useTheme();
  const formStyles = useStylesDuTheme(makeFormStyles);
  return (
    <View style={[formStyles.rowBetween, { minHeight: 44 }]}>
      <View style={{ flex: 1, paddingRight: Espacement.sm }}>
        <Text style={formStyles.fieldLabel}>{label}</Text>
        {hint ? <Text style={formStyles.fieldSub}>{hint}</Text> : null}
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ false: palette.contour.variante, true: accent }}
        thumbColor={value ? '#FFFFFF' : palette.texte.desactive}
        accessibilityLabel={label}
        testID={testID}
      />
    </View>
  );
}

/**
 * « Dire ou écrire une phrase » (fiche 064 b) : une seule ligne remplace « Dicter tout » et le
 * lien « Une phrase ». Repliée au départ ; ouverte, le micro (là où la dictée existe, Android) et
 * un champ pour écrire. La phrase remplit le formulaire, qu'on vérifie avant d'enregistrer.
 */
export function LignePhrase({
  accent,
  onSentence,
  understood = [],
}: {
  accent: string;
  onSentence: (sentence: string) => void;
  /** Ce que la phrase a rempli, montré pour vérifier (fiche 014). */
  understood?: readonly string[];
}) {
  const t = useT();
  const language = useLanguage();
  const { palette } = useTheme();
  const formStyles = useStylesDuTheme(makeFormStyles);
  const { afficherBandeau } = useEtatAppli();
  const [ouverte, setOuverte] = useState(false);
  const [texte, setTexte] = useState('');
  const mineRef = useRef(false);
  const onSentenceRef = useRef(onSentence);

  useEffect(() => {
    onSentenceRef.current = onSentence;
  }, [onSentence]);

  const onText = useCallback((sentence: string) => {
    if (!mineRef.current) return;
    setTexte(sentence);
    onSentenceRef.current(sentence);
  }, []);
  const onProblem = useCallback(
    (problem: DictationProblem) => {
      if (mineRef.current) afficherBandeau(t(DICTATION_PROBLEM_KEYS[problem]));
    },
    [afficherBandeau, t]
  );
  const dictation = useDictation(language, onText, onProblem);

  useEffect(() => {
    if (!dictation.listening) mineRef.current = false;
  }, [dictation.listening]);

  const remplir = () => {
    const propre = texte.trim();
    if (propre) onSentence(propre);
  };

  if (!ouverte) {
    return (
      <TouchableOpacity
        onPress={() => setOuverte(true)}
        accessibilityRole="button"
        accessibilityState={{ expanded: false }}
        accessibilityLabel={t('unique.sentenceRow')}
        testID="form-sentence-row"
        style={[formStyles.cardGroup, { flexDirection: 'row', alignItems: 'center', gap: Espacement.sm, minHeight: 48, borderWidth: 1, borderColor: `${accent}55` }]}
      >
        <View style={{ width: 32, height: 32, borderRadius: Rayon.plein, alignItems: 'center', justifyContent: 'center', backgroundColor: `${accent}22` }}>
          <Ionicons name={dictation.available ? 'mic' : 'create-outline'} size={16} color={accent} />
        </View>
        <Text style={[formStyles.fieldLabel, { color: accent, flex: 1 }]}>{t('unique.sentenceRow')}</Text>
        <Ionicons name="chevron-down" size={16} color={palette.texte.variante} />
      </TouchableOpacity>
    );
  }

  return (
    <View style={[formStyles.cardGroup, { borderWidth: 1, borderColor: `${accent}55`, gap: Espacement.sm }]} testID="form-sentence">
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: Espacement.sm }}>
        {dictation.available ? (
          <TouchableOpacity
            onPress={() => {
              if (!dictation.listening) mineRef.current = true;
              void dictation.toggle();
            }}
            accessibilityRole="button"
            accessibilityLabel={t(dictation.listening ? 'capture.dictation.stop' : 'itemForm.dictateAll')}
            testID="form-dictate-all"
            style={{
              width: 48,
              height: 48,
              borderRadius: Rayon.plein,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: dictation.listening ? palette.erreur.defaut : accent,
            }}
          >
            <Ionicons name={dictation.listening ? 'stop' : 'mic'} size={20} color={palette.mode === 'light' ? '#FFFFFF' : '#141317'} />
          </TouchableOpacity>
        ) : null}
        <TextInput
          style={[formStyles.inputBox, { flex: 1 }]}
          value={texte}
          onChangeText={setTexte}
          placeholder={t('unique.sentencePlaceholder')}
          placeholderTextColor={palette.texte.desactive}
          onSubmitEditing={remplir}
          returnKeyType="done"
          autoFocus={!dictation.available}
          testID="form-sentence-input"
        />
        <TouchableOpacity
          onPress={remplir}
          accessibilityRole="button"
          accessibilityLabel={t('unique.sentenceFill')}
          testID="form-sentence-fill"
          style={{ minHeight: 48, justifyContent: 'center', paddingHorizontal: Espacement.sm }}
        >
          <Text style={[formStyles.fieldLabel, { color: accent, fontWeight: '700' }]}>{t('unique.sentenceFill')}</Text>
        </TouchableOpacity>
      </View>
      <Text style={formStyles.fieldSub}>
        {dictation.listening ? t('itemForm.dictateListening') : t(dictation.available ? 'unique.sentenceHelpMic' : 'unique.sentenceHelp')}
      </Text>
      {understood.length > 0 ? (
        <Text style={[formStyles.fieldSub, { color: accent, fontWeight: '600' }]} testID="form-understood">
          {t('itemForm.understood', { items: understood.join(' · ') })}
        </Text>
      ) : null}
    </View>
  );
}

/** "More options": folded at first, so the form stays short. */
export function MoreOptions({ accent, children }: { accent: string; children: ReactNode }) {
  const t = useT();
  const formStyles = useStylesDuTheme(makeFormStyles);
  const [open, setOpen] = useState(false);
  return (
    <View>
      <TouchableOpacity
        onPress={() => setOpen(value => !value)}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        testID="form-more"
        style={{ flexDirection: 'row', alignItems: 'center', gap: Espacement.xs, minHeight: 48, marginTop: Espacement.sm }}
      >
        <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={18} color={accent} />
        <Text style={[formStyles.fieldLabel, { color: accent }]}>{t(open ? 'itemForm.less' : 'itemForm.more')}</Text>
      </TouchableOpacity>
      {open ? <View style={[formStyles.cardGroup, { gap: Espacement.sm }]}>{children}</View> : null}
    </View>
  );
}
