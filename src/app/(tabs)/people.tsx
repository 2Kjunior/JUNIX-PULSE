/**
 * Onglet Personnes — Référence R-09 du Master Prompt Junix Pulse.
 * Suivi des relations personnelles, filtre « À recontacter ».
 * Actions rapides directes sur la carte (Appeler / Message).
 * Bouton flottant CTA dégradé : + Nouveau contact.
 *
 * Règle A.1 : Zéro emoji dans tout le composant.
 * Règle A.2 : Cartes rayon 16px (Radius.lg), 1 seul dégradé CTA, palette theme.ts.
 */

import { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Linking,
  GestureResponderEvent,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SettingsButton } from '@/components/ui/HeaderIconButton';
import { TourInfoButton } from '@/features/mascot/TourInfoButton';
import { tourTargetIf } from '@/features/mascot/TourTarget';

import { PersonRepository } from '@/repositories/person-repository';
import { Personne } from '@/domain/entities';
import { joursDepuisDerniereInteraction, personneOubliee } from '@/domain/rules/regles-personnes';
import { useTheme } from '@/hooks/use-theme';
import { useStylesDuTheme } from '@/hooks/use-styles-du-theme';
import { HAUTEUR_BARRE_ONGLETS } from '@/constants/theme';
import { PaletteTheme } from '@/constants/palettes';
import { LoadingState, ErrorState, EmptyState } from '@/components/feedback/States';
import { PillTopBar } from '@/components/ui/PillTopBar';
import { GlowCard } from '@/components/ui/GlowCard';
import { GlassFloatingActionButton } from '@/components/ui/GlassFloatingActionButton';
import { makePeopleStyles } from '@/styles/tabs/people-styles';
import { useT } from '@/i18n';
import { relationLabel } from '@/features/people/relation-label';

type FilterTab = 'all' | 'forgotten';
type ScreenState = 'loading' | 'content' | 'error';

export default function PeopleScreen() {
  const t = useT();
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const styles = useStylesDuTheme(makePeopleStyles);

  const [screenState, setScreenState] = useState<ScreenState>('loading');
  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [persons, setPersons] = useState<Personne[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [forgottenCount, setForgottenCount] = useState(0);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const [allPersons, forgotten] = await Promise.all([
        PersonRepository.findAll(),
        PersonRepository.findForgotten(),
      ]);

      setTotalCount(allPersons.length);
      setForgottenCount(forgotten.length);
      setPersons(activeTab === 'all' ? allPersons : forgotten);
      setScreenState('content');
    } catch (e) {
      setError(e instanceof Error ? e.message : t('common.loadError'));
      setScreenState('error');
    }
  }, [activeTab, t]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }, [load]);

  if (screenState === 'loading') return <LoadingState />;
  if (screenState === 'error') return <ErrorState message={error} onRetry={load} />;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* ─── En-tête R-09 ──────────────────────────────────────────────────────── */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title} accessibilityRole="header">{t('people.title')}</Text>
          {/* ⓘ next to the subtitle: the tour of this tab again (sheet 045) */}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Text style={styles.subtitle}>{t('people.subtitle')}</Text>
            <TourInfoButton tour="people" />
          </View>
        </View>

        <SettingsButton />
      </View>

      {/* ─── Segmented Control R-09 ────────────────────────────────────────────── */}
      <PillTopBar
        tabs={[
          { key: 'all', label: t('people.filter.all'), count: totalCount, icon: 'people-outline' },
          { key: 'forgotten', label: t('people.filter.forgotten'), count: forgottenCount, icon: 'time-outline' },
        ]}
        activeTab={activeTab}
        onTabChange={(k) => setActiveTab(k as FilterTab)}
      />

      {/* ─── Liste principale ─────────────────────────────────────────────────── */}
      <ScrollView
        contentContainerStyle={[styles.list, { paddingBottom: HAUTEUR_BARRE_ONGLETS + 104 }]}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.principal.defaut} />
        }
        showsVerticalScrollIndicator={false}
      >
        {persons.length === 0 ? (
          <EmptyState
            iconName="people-outline"
            title={
              activeTab === 'all' ? t('people.empty.allTitle') : t('people.empty.forgottenTitle')
            }
            description={
              activeTab === 'all' ? t('people.empty.allDesc') : t('people.empty.forgottenDesc')
            }
            actionLabel={t('people.empty.cta')}
            onAction={() => router.push('/people/new')}
          />
        ) : (
          persons.map((person, index) => tourTargetIf(index === 0, 'peopleCard', (
            <PersonCardR09
              key={person.id}
              person={person}
              theme={theme}
              styles={styles}
            />
          )))
        )}
      </ScrollView>

      {/* ─── Bouton Flottant 3D (Unique CTA R-09) ─────────────────────────── */}
      <GlassFloatingActionButton
        label={t('people.new')}
        icon="person-add"
        onPress={() => router.push('/people/new')}
        tourId="peopleAdd"
      />
    </View>
  );
}

// ─── Composants locaux ─────────────────────────────────────────────────────────

function PersonCardR09({
  person,
  theme,
  styles,
}: {
  person: Personne;
  theme: PaletteTheme;
  styles: ReturnType<typeof makePeopleStyles>;
}) {
  const t = useT();
  const daysSinceLast = joursDepuisDerniereInteraction(person.lastInteractionAt);
  const isForgotten = personneOubliee(person);

  const initials = person.displayName
    .split(' ')
    .map(w => w[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  const handleCall = (e: GestureResponderEvent) => {
    e.stopPropagation();
    if (person.phone) Linking.openURL(`tel:${person.phone}`);
  };

  const handleMessage = (e: GestureResponderEvent) => {
    e.stopPropagation();
    if (person.phone) Linking.openURL(`sms:${person.phone}`);
  };

  return (
    <GlowCard
      tone={isForgotten ? 'attention' : 'neutral'}
      intensity="soft"
      onPress={() => router.push({ pathname: '/people/[id]', params: { id: person.id } })}
      accessibilityLabel={`${person.displayName}${isForgotten ? t('people.followUpA11y') : ''}`}
    >
      <View style={styles.cardRow}>
        {/* Avatar / Initiales */}
        <View style={[styles.avatar, isForgotten && styles.avatarForgotten]}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>

        {/* Contenu textuel */}
        <View style={styles.cardContent}>
          <View style={styles.cardHeader}>
            <Text style={styles.displayName} numberOfLines={1}>{person.displayName}</Text>
            {!!person.relationship && (
              <View style={styles.relationshipBadge}>
                <Text style={styles.relationshipText}>{relationLabel(person.relationship, t)}</Text>
              </View>
            )}
          </View>

          <Text style={styles.lastContactText}>
            {daysSinceLast === null
              ? t('people.neverContacted')
              : daysSinceLast === 0
              ? t('people.contactedToday')
              : t('people.contactedDaysAgo', { days: daysSinceLast })}
          </Text>

          {isForgotten && (
            <View style={styles.forgottenBadge}>
              <Ionicons name="alert-circle-outline" size={12} color={theme.priorite.HIGH} />
              <Text style={styles.forgottenText}>{t('people.followUp')}</Text>
            </View>
          )}
        </View>

        {/* Actions rapides inline (Appeler & Message - R-09) */}
        <View style={styles.actionsCol}>
          {person.phone ? (
            <View style={styles.quickActionsRow}>
              <TouchableOpacity
                style={styles.actionIconBtn}
                onPress={handleCall}
                accessibilityLabel={t('people.call')}
                hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
              >
                <Ionicons name="call-outline" size={16} color={theme.principal.defaut} />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.actionIconBtn}
                onPress={handleMessage}
                accessibilityLabel={t('people.sendMessage')}
                hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
              >
                <Ionicons name="chatbubble-outline" size={16} color={theme.tertiaire.defaut} />
              </TouchableOpacity>
            </View>
          ) : null}

          <Ionicons name="chevron-forward" size={16} color={theme.texte.desactive} />
        </View>
      </View>
    </GlowCard>
  );
}
