/**
 * Écran R-11 — Quick Capture (Saisie en langage naturel).
 * Permet de saisir librement une intention ("Appeler Sophie demain à 18h"),
 * présente l'interprétation sous forme de chips interactifs avant confirmation.
 * Règle d'or : JAMAIS de création silencieuse, validation explicite obligatoire.
 */

import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { fermerEcran } from '@/utils/navigation';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { format, addDays } from 'date-fns';

import { createReminder } from '@/use-cases/reminder-use-cases';
import { TaskUseCases } from '@/use-cases/task-use-cases';
import { useDictation, type DictationProblem } from '@/features/capture/use-dictation';
import { PersonRepository } from '@/repositories/person-repository';
import { Personne, SorteAction, PrioriteRappel } from '@/domain/entities';
import { useEtatAppli } from '@/store/etat-appli';
import {
  Espacement,
  Rayon,
  Typographie,
} from '@/constants/theme';
import type { PaletteTheme } from '@/constants/palettes';
import { useTheme } from '@/hooks/use-theme';
import { useStylesDuTheme } from '@/hooks/use-styles-du-theme';
import { Button } from '@/components/ui/Button';

import { lireCapture, type SorteCapture, type RecurrenceCapture } from '@/domain/rules/regles-capture';
import { conseilAppel } from '@/domain/rules/regles-disponibilites';
import { useDateLocale, useLanguage, useT } from '@/i18n';
import { WEEKDAY_KEYS } from '@/i18n/weekdays';

export default function QuickCaptureScreen() {
  const insets = useSafeAreaInsets();
  const { fuseauHoraire, afficherBandeau } = useEtatAppli();
  const t = useT();
  const dateLocale = useDateLocale();
  const language = useLanguage();
  const { palette } = useTheme();
  const styles = useStylesDuTheme(makeQuickCaptureStyles);

  const [input, setInput] = useState('');
  const [persons, setPersons] = useState<Personne[]>([]);
  const [saving, setSaving] = useState(false);

  // Valeurs interprétées / ajustables
  const [actionType, setActionType] = useState<SorteAction>('NONE');
  const [targetPerson, setTargetPerson] = useState<Personne | null>(null);
  const [targetDate, setTargetDate] = useState<Date>(() => addDays(new Date(), 1));
  const [targetTime, setTargetTime] = useState<string>('09:00');
  const [priority, setPriority] = useState<PrioriteRappel>('NORMAL');
  const [cleanTitle, setCleanTitle] = useState('');
  const [kind, setKind] = useState<SorteCapture>('reminder');
  const [recurrence, setRecurrence] = useState<RecurrenceCapture | undefined>(undefined);

  // Charger les contacts pour la reconnaissance
  useEffect(() => {
    async function loadContacts() {
      try {
        const list = await PersonRepository.findAll();
        setPersons(list);
      } catch {
        // Ignorer
      }
    }
    loadContacts();
  }, []);

  // Analyseur en langage naturel (local, déterministe et testé — DEF-10)
  useEffect(() => {
    const parsed = lireCapture(input, persons, new Date(), language);
    setCleanTitle(parsed.titrePropre);
    setKind(parsed.sorte);
    setRecurrence(parsed.recurrence);
    setActionType(parsed.actionType);
    setTargetPerson(parsed.personneVisee ?? null);
    setTargetDate(parsed.dateVisee);
    setTargetTime(parsed.heureVisee);
    setPriority(parsed.priority);
  }, [input, persons, language]);

  // Construire la date finale combinée
  const computedDateTime = useMemo(() => {
    const [h, m] = targetTime.split(':').map(Number);
    const d = new Date(targetDate);
    d.setHours(h, m, 0, 0);
    return d;
  }, [targetDate, targetTime]);

  // A task has a day, not an hour: only a reminder can be in the past
  const isDateTimePast = kind === 'reminder' && computedDateTime <= new Date();

  // Calling someone who lives elsewhere: what time it will be there, and whether it suits them
  const advice = useMemo(
    () =>
      actionType === 'CALL' && targetPerson && !isDateTimePast
        ? conseilAppel(targetPerson, computedDateTime, fuseauHoraire)
        : null,
    [actionType, targetPerson, computedDateTime, fuseauHoraire, isDateTimePast]
  );

  const applySuggestedSlot = (instant: Date) => {
    setTargetDate(instant);
    setTargetTime(format(instant, 'HH:mm'));
  };

  const handleCreate = async () => {
    if (!cleanTitle.trim()) return;
    if (kind === 'task') {
      setSaving(true);
      try {
        await TaskUseCases.createTask({
          title: cleanTitle.trim(),
          scheduledDate: format(targetDate, 'yyyy-MM-dd'),
          priority,
          personIds: targetPerson ? [targetPerson.id] : undefined,
        });
        afficherBandeau(t('capture.createdTask'));
        fermerEcran();
      } catch (e) {
        afficherBandeau(e instanceof Error ? e.message : t('taskNew.createError'));
      } finally {
        setSaving(false);
      }
      return;
    }
    if (computedDateTime <= new Date()) {
      afficherBandeau(t('capture.mustBeFuture'));
      return;
    }
    setSaving(true);
    try {
      await createReminder({
        title: cleanTitle.trim(),
        scheduledAt: computedDateTime,
        timezone: fuseauHoraire,
        priority,
        actionType,
        personIds: targetPerson ? [targetPerson.id] : undefined,
        recurrenceRule: recurrence,
      });

      afficherBandeau(t('capture.created'));
      fermerEcran();
    } catch (e) {
      afficherBandeau(e instanceof Error ? e.message : t('taskNew.createError'));
    } finally {
      setSaving(false);
    }
  };

  const cycleAction = () => {
    const actions: SorteAction[] = ['NONE', 'CALL', 'MESSAGE', 'EMAIL', 'MEET', 'TASK'];
    const nextIdx = (actions.indexOf(actionType) + 1) % actions.length;
    setActionType(actions[nextIdx]);
  };

  const cyclePriority = () => {
    const priorities: PrioriteRappel[] = ['LOW', 'NORMAL', 'URGENT'];
    const nextIdx = (priorities.indexOf(priority) + 1) % priorities.length;
    setPriority(priorities[nextIdx]);
  };

  const cycleDate = () => {
    setTargetDate(prev => addDays(prev, 1));
  };

  // Dictation: what is heard replaces the text, which the parser then reads as if typed
  const onDictationProblem = useCallback(
    (problem: DictationProblem) => afficherBandeau(t(DICTATION_PROBLEM_KEYS[problem])),
    [afficherBandeau, t]
  );
  const dictation = useDictation(language, setInput, onDictationProblem);

  const recurrenceLabel = (rule: RecurrenceCapture): string => {
    if (rule.type === 'MONTHLY') return t('capture.repeat.monthly', { day: rule.dayOfMonth ?? targetDate.getDate() });
    if (rule.type === 'WEEKLY') {
      // getDay() counts Sunday as 0, the weekday keys go from Monday (1) to Sunday (7)
      const days = (rule.daysOfWeek ?? []).map(day => t(WEEKDAY_KEYS[(day + 6) % 7])).join(', ');
      return t('capture.repeat.weekly', { days });
    }
    return rule.interval > 1 ? t('capture.repeat.everyDays', { count: rule.interval }) : t('capture.repeat.daily');
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { paddingTop: insets.top }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* En-tête */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.closeBtn}
          onPress={() => fermerEcran()}
          accessibilityLabel={t('personNew.close')}
        >
          <Ionicons name="close" size={24} color={palette.texte.principal} />
        </TouchableOpacity>
        <Text style={styles.headerTitle} accessibilityRole="header">{t('capture.title')}</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + Espacement.xl }]}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.subtitle}>
          {t('capture.subtitle')}
        </Text>

        {/* Champ de saisie libre */}
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.textInput}
            value={input}
            onChangeText={setInput}
            placeholder={t('capture.placeholder')}
            placeholderTextColor={palette.texte.desactive}
            autoFocus
            multiline
            numberOfLines={3}
          />
          {dictation.available && (
            <TouchableOpacity
              style={[styles.micButton, dictation.listening && styles.micButtonActive]}
              onPress={dictation.toggle}
              accessibilityRole="button"
              accessibilityLabel={t(dictation.listening ? 'capture.dictation.stop' : 'capture.dictation.start')}
              testID="capture-dictation"
            >
              <Ionicons
                name={dictation.listening ? 'stop' : 'mic-outline'}
                size={20}
                color={dictation.listening ? palette.texte.principal : palette.principal.defaut}
              />
            </TouchableOpacity>
          )}
        </View>
        {dictation.listening && <Text style={styles.hint}>{t('capture.dictation.listening')}</Text>}

        {/* Interprétation en temps réel */}
        {cleanTitle.length > 0 && (
          <View style={styles.interpretationSection}>
            <View style={styles.interpretationHeader}>
              <Ionicons name="sparkles-outline" size={16} color={palette.principal.defaut} />
              <Text style={styles.interpretationTitle}>{t('capture.understood')}</Text>
            </View>

            <View style={styles.chipsWrap}>
              {/* Chip Tâche ou Rappel : ce qui sera créé */}
              <TouchableOpacity
                style={[styles.chip, styles.chipActiveAction]}
                onPress={() => setKind(current => (current === 'task' ? 'reminder' : 'task'))}
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityLabel={t('capture.kindSwitch')}
                testID="capture-kind"
              >
                <Ionicons
                  name={kind === 'task' ? 'checkbox-outline' : 'notifications-outline'}
                  size={15}
                  color={palette.principal.defaut}
                />
                <Text style={styles.chipText}>{t(kind === 'task' ? 'capture.kind.task' : 'capture.kind.reminder')}</Text>
              </TouchableOpacity>

              {/* Chip Action : pour un rappel seulement, une tâche ne garde pas d'action */}
              {kind === 'reminder' && (
                <TouchableOpacity
                  style={[styles.chip, actionType !== 'NONE' && styles.chipActiveAction]}
                  onPress={cycleAction}
                  activeOpacity={0.7}
                >
                  <Ionicons
                    name={
                      actionType === 'CALL'
                        ? 'call-outline'
                        : actionType === 'MESSAGE'
                        ? 'chatbubble-outline'
                        : actionType === 'EMAIL'
                        ? 'mail-outline'
                        : actionType === 'MEET'
                        ? 'people-outline'
                        : actionType === 'TASK'
                        ? 'checkbox-outline'
                        : 'ellipse-outline'
                    }
                    size={15}
                    color={palette.principal.defaut}
                  />
                  <Text style={styles.chipText}>
                    {actionType === 'CALL'
                      ? t('interaction.CALL')
                      : actionType === 'MESSAGE'
                      ? t('interaction.SMS')
                      : actionType === 'EMAIL'
                      ? t('interaction.EMAIL')
                      : actionType === 'MEET'
                      ? t('interaction.IN_PERSON')
                      : actionType === 'TASK'
                      ? t('search.type.task')
                      : t('capture.freeAction')}
                  </Text>
                </TouchableOpacity>
              )}

              {/* Chip Personne */}
              {targetPerson && (
                <View style={styles.chipPerson}>
                  <Ionicons name="person-outline" size={14} color={palette.tertiaire.defaut} />
                  <Text style={styles.chipPersonText}>{targetPerson.displayName}</Text>
                </View>
              )}

              {/* Chip Date */}
              <TouchableOpacity style={styles.chip} onPress={cycleDate} activeOpacity={0.7}>
                <Ionicons name="calendar-outline" size={14} color={palette.tertiaire.defaut} />
                <Text style={styles.chipText}>
                  {format(targetDate, 'EEEE d MMM', { locale: dateLocale })}
                </Text>
              </TouchableOpacity>

              {/* Chip Heure : une tâche a un jour, pas d'heure */}
              {kind === 'reminder' && (
                <View style={styles.chip}>
                  <Ionicons name="time-outline" size={14} color={palette.texte.variante} />
                  <Text style={styles.chipText}>{targetTime}</Text>
                </View>
              )}

              {/* Chip Répétition : touchée, elle est retirée */}
              {kind === 'reminder' && recurrence && (
                <TouchableOpacity
                  style={[styles.chip, styles.chipActiveAction]}
                  onPress={() => setRecurrence(undefined)}
                  activeOpacity={0.7}
                  accessibilityRole="button"
                  accessibilityLabel={t('capture.repeat.remove')}
                  testID="capture-recurrence"
                >
                  <Ionicons name="repeat-outline" size={14} color={palette.principal.defaut} />
                  <Text style={styles.chipText}>{recurrenceLabel(recurrence)}</Text>
                  <Ionicons name="close" size={12} color={palette.texte.variante} />
                </TouchableOpacity>
              )}

              {/* Chip Priorité */}
              <TouchableOpacity
                style={[
                  styles.chip,
                  priority === 'URGENT' && styles.chipUrgent,
                ]}
                onPress={cyclePriority}
                activeOpacity={0.7}
              >
                <Ionicons
                  name="flag-outline"
                  size={14}
                  color={priority === 'URGENT' ? palette.erreur.defaut : palette.texte.variante}
                />
                <Text
                  style={[
                    styles.chipText,
                    priority === 'URGENT' && { color: palette.erreur.defaut, fontWeight: '700' },
                  ]}
                >
                  {priority === 'URGENT' ? t('priority.urgent') : priority === 'LOW' ? t('capture.gentle') : t('remNew.priority.normal')}
                </Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.hint}>
              {t('capture.tip')}
            </Text>

            {advice && targetPerson && (
              <View style={styles.adviceBox} testID="capture-call-advice">
                <Ionicons
                  name={advice.sorte === 'outside' ? 'moon-outline' : 'earth-outline'}
                  size={16}
                  color={advice.sorte === 'outside' ? palette.priorite.HIGH : palette.principal.defaut}
                />
                <View style={{ flex: 1, gap: 6 }}>
                  <Text style={styles.adviceText}>
                    {advice.sorte === 'info' &&
                      t('capture.callInfo', { time: advice.heureLocale, name: targetPerson.displayName })}
                    {advice.sorte === 'inside' &&
                      t('capture.callInside', { time: advice.heureLocale, name: targetPerson.displayName })}
                    {advice.sorte === 'outside' &&
                      t('capture.callOutside', { time: advice.heureLocale, name: targetPerson.displayName })}
                  </Text>
                  {advice.sorte === 'outside' && advice.suggestion && (
                    <TouchableOpacity style={{ minHeight: 48, justifyContent: 'center' }}
                      onPress={() => advice.suggestion && applySuggestedSlot(advice.suggestion.instant)}
                      accessibilityRole="button"
                      testID="capture-use-suggested-slot"
                    >
                      <Text style={styles.adviceAction}>
                        {t('capture.callSuggestion', {
                          here: `${t(WEEKDAY_KEYS[advice.suggestion.ici.jourSemaine - 1])} ${advice.suggestion.ici.horaire}`,
                          there: advice.suggestion.laBas.horaire,
                        })}
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            )}

            {isDateTimePast && (
              <Text style={[styles.hint, { color: palette.erreur.defaut, marginTop: 8 }]}>
                {t('capture.pastWarning')}
              </Text>
            )}
          </View>
        )}

        {/* Bouton de confirmation unique avec dégradé */}
        <View style={styles.actionBlock}>
          <Button
            label={t(kind === 'task' ? 'capture.confirmTask' : 'capture.confirm')}
            onPress={handleCreate}
            variant="primary"
            size="lg"
            loading={saving}
            disabled={!cleanTitle.trim()}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const DICTATION_PROBLEM_KEYS = {
  permission: 'capture.dictation.permission',
  language: 'capture.dictation.language',
  failed: 'capture.dictation.failed',
  unsupported: 'capture.dictation.unsupported',
} as const;

const makeQuickCaptureStyles = (theme: PaletteTheme) =>
  StyleSheet.create({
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
      ...Typographie.titreGrand,
      color: theme.texte.principal,
      fontWeight: '700',
    },
    content: {
      padding: Espacement.lg,
      gap: Espacement.lg,
    },
    subtitle: {
      ...Typographie.corpsMoyen,
      color: theme.texte.variante,
    },
    inputContainer: {
      backgroundColor: theme.surface.conteneur,
      borderRadius: Rayon.lg,
      padding: Espacement.md,
      borderWidth: 1,
      borderColor: theme.contour.variante,
    },
    textInput: {
      ...Typographie.corpsGrand,
      color: theme.texte.principal,
      minHeight: 80,
      textAlignVertical: 'top',
    },
    micButton: {
      alignSelf: 'flex-end',
      width: 48,
      height: 48,
      borderRadius: Rayon.plein,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: theme.principal.defaut,
      backgroundColor: theme.principal.conteneur,
    },
    micButtonActive: {
      backgroundColor: theme.erreur.defaut,
      borderColor: theme.erreur.defaut,
    },
    adviceBox: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: Espacement.sm,
      backgroundColor: theme.surface.haut,
      borderRadius: Rayon.md,
      padding: Espacement.md,
    },
    adviceText: {
      ...Typographie.corpsMoyen,
      color: theme.texte.principal,
    },
    adviceAction: {
      ...Typographie.etiquetteMoyenne,
      color: theme.principal.defaut,
      fontWeight: '700',
    },
    interpretationSection: {
      backgroundColor: theme.surface.conteneur,
      borderRadius: Rayon.lg,
      padding: Espacement.lg,
      borderWidth: 1,
      borderColor: theme.contour.variante,
      gap: Espacement.md,
    },
    interpretationHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Espacement.xs,
    },
    interpretationTitle: {
      ...Typographie.titreMoyen,
      color: theme.principal.defaut,
      fontWeight: '600',
    },
    chipsWrap: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: Espacement.sm,
    },
    chip: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.surface.haut,
      paddingHorizontal: Espacement.md,
      paddingVertical: Espacement.xs,
      borderRadius: Rayon.plein,
      borderWidth: 1,
      borderColor: theme.contour.variante,
      gap: 6,
      minHeight: 48,
    },
    chipActiveAction: {
      borderColor: theme.principal.defaut,
      backgroundColor: theme.principal.conteneur,
    },
    chipPerson: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.tertiaire.conteneur,
      paddingHorizontal: Espacement.md,
      paddingVertical: Espacement.xs,
      borderRadius: Rayon.plein,
      borderWidth: 1,
      borderColor: theme.tertiaire.defaut,
      gap: 6,
    },
    chipPersonText: {
      ...Typographie.etiquetteMoyenne,
      color: theme.tertiaire.defaut,
      fontWeight: '600',
    },
    chipUrgent: {
      borderColor: theme.erreur.defaut,
      backgroundColor: theme.erreur.conteneur,
    },
    chipText: {
      ...Typographie.etiquetteMoyenne,
      color: theme.texte.principal,
    },
    hint: {
      ...Typographie.etiquettePetite,
      color: theme.texte.desactive,
      fontSize: 12,
    },
    actionBlock: {
      marginTop: Espacement.md,
    },
  });
