/**
 * Quand une étape d'un moment sonne (fiche 069) : quatre choix au plus. « Choisir… » ne demande
 * que l'heure (et le jour si le moment en dure plusieurs), et rien après la fin du moment.
 * Sur un « à faire », qui n'a pas d'heure, on choisit seulement un jour et une heure.
 */

import { useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { format, isSameDay } from 'date-fns';
import { Ionicons } from '@expo/vector-icons';
import DateTimePickerModal from 'react-native-modal-datetime-picker';

import type { PaletteTheme } from '@/constants/palettes';
import { Espacement, Rayon, Typographie } from '@/constants/theme';
import {
  MODES_HEURE_ETAPE,
  ecartChoisi,
  instantEtape,
  joursDuMoment,
  type BornesMoment,
  type HeureEtape,
  type ModeHeureEtape,
} from '@/domain/rules/regles-heure-etape';
import { useStylesDuTheme } from '@/hooks/use-styles-du-theme';
import { useTheme } from '@/hooks/use-theme';
import { useDateLocale, useT } from '@/i18n';

interface Props {
  titre: string;
  heure?: HeureEtape;
  /** Absent pour un « à faire ». */
  moment?: BornesMoment;
  /** Sur un rappel : « À l'heure », et la fin est son heure. */
  rappel?: boolean;
  surChoix: (heure: HeureEtape | null) => void;
}

export function HeureDeLEtape({ titre, heure, moment, rappel = false, surChoix }: Props) {
  const t = useT();
  const { theme } = useTheme();
  const locale = useDateLocale();
  const styles = useStylesDuTheme(creerStyles);
  const instant = heure ? instantEtape(heure, moment) : null;
  const jours = moment ? joursDuMoment(moment) : [];
  const [choixDate, setChoixDate] = useState(false);
  const [saisie, setSaisie] = useState<string | null>(null);
  const [erreur, setErreur] = useState<'illisible' | 'tropTard' | null>(null);
  const [jourVoulu, setJourVoulu] = useState<Date | null>(null);
  const jour = jourVoulu ?? jours.find(j => instant && isSameDay(j, instant)) ?? jours[0];
  const fin = new Date(moment?.endAt ?? '');

  const choisirMode = (mode: ModeHeureEtape) => {
    setSaisie(null);
    setErreur(null);
    // « Choisir… » part du début, ou garde l'écart déjà donné
    surChoix(mode === 'choisie' ? { mode, ecart: heure?.ecart ?? 0 } : { mode });
  };

  const valider = (jourDuChoix: Date, texte: string) => {
    if (!moment) return;
    const choix = ecartChoisi(texte, jourDuChoix, moment);
    if ('erreur' in choix) {
      // La saisie reste dans la case, pour la corriger ; l'ancienne heure est gardée
      setSaisie(texte);
      setErreur(choix.erreur);
      return;
    }
    setSaisie(null);
    setErreur(null);
    surChoix({ mode: 'choisie', ecart: choix.ecart });
  };

  const texte = saisie ?? (instant ? format(instant, 'HH:mm') : '');
  if (!moment) {
    return (
      <View style={styles.bloc}>
        <View style={styles.choix}>
          <TouchableOpacity
            style={[styles.puce, heure && styles.puceActive]}
            onPress={() => setChoixDate(true)}
            accessibilityRole="button"
            accessibilityLabel={`${t('etapes.heure.choisie')} : ${titre}`}
            testID="etape-heure-date"
          >
            <Text style={[styles.puceTexte, heure && styles.puceTexteActif]} textBreakStrategy="simple">
              {instant ? format(instant, 'HH:mm · EEEE d MMMM', { locale }) : t('etapes.heure.choisie')}
            </Text>
          </TouchableOpacity>
        </View>
        <DateTimePickerModal
          isVisible={choixDate}
          mode="datetime"
          date={instant ?? new Date()}
          onConfirm={date => {
            setChoixDate(false);
            surChoix({ mode: 'date', le: date.toISOString() });
          }}
          onCancel={() => setChoixDate(false)}
        />
        {instant && instant <= new Date() && <Text style={styles.aide}>{t('etapes.passee')}</Text>}
        {heure && (
          <TouchableOpacity onPress={() => surChoix(null)} accessibilityRole="button" style={styles.retirerHeure}>
            <Text style={styles.retirerTexte}>{t('etapes.retirerHeure')}</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  }

  const aide = erreur
    ? t(erreur === 'illisible' ? 'etapes.illisible' : rappel ? 'etapes.tropTardRappel' : 'etapes.tropTard', { time: format(fin, 'HH:mm') })
    : t('etapes.jusqua', { day: format(jour ?? fin, 'EEEE', { locale }), time: format(fin, 'HH:mm') });

  return (
    <View style={styles.bloc}>
      <View style={styles.choix}>
        {MODES_HEURE_ETAPE.map(mode => {
          const actif = heure?.mode === mode;
          const libelle = t(rappel && mode === 'debut' ? 'etapes.heure.aLHeure' : `etapes.heure.${mode}`);
          return (
            <TouchableOpacity
              key={mode}
              style={[styles.puce, actif && styles.puceActive]}
              onPress={() => choisirMode(mode)}
              accessibilityRole="button"
              accessibilityState={{ selected: actif }}
              accessibilityLabel={`${libelle} : ${titre}`}
              testID={`etape-heure-${mode}`}
            >
              <Text style={[styles.puceTexte, actif && styles.puceTexteActif]}>{libelle}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {heure?.mode === 'choisie' && (
        <View style={styles.saisie}>
          {jours.length > 1 && (
            <View style={styles.choix}>
              {jours.map(j => {
                const actif = isSameDay(j, jour);
                return (
                  <TouchableOpacity
                    key={j.toISOString()}
                    style={[styles.puce, actif && styles.puceActive]}
                    onPress={() => {
                      setJourVoulu(j);
                      valider(j, texte);
                    }}
                    accessibilityRole="button"
                    accessibilityState={{ selected: actif }}
                  >
                    <Text style={[styles.puceTexte, actif && styles.puceTexteActif]}>{format(j, 'EEE d', { locale })}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
          <View style={styles.ligne}>
            <Text style={styles.libelle}>{t('etapes.heureChamp')}</Text>
            <TextInput
              style={[styles.champ, erreur && styles.champFaux]}
              value={texte}
              onChangeText={setSaisie}
              keyboardType="numbers-and-punctuation"
              maxLength={5}
              selectTextOnFocus
              returnKeyType="done"
              onSubmitEditing={() => valider(jour, texte)}
              onBlur={() => saisie !== null && valider(jour, saisie)}
              accessibilityLabel={t('etapes.heureChamp')}
              testID="etape-heure-champ"
            />
            <TouchableOpacity
              style={styles.valider}
              onPress={() => valider(jour, texte)}
              accessibilityRole="button"
              accessibilityLabel={t('etapes.validerHeure')}
            >
              <Ionicons name="checkmark" size={20} color={theme.principal.defaut} />
            </TouchableOpacity>
          </View>
          <Text style={[styles.aide, erreur && styles.aideFausse]} accessibilityLiveRegion="polite">
            {aide}
          </Text>
        </View>
      )}

      {instant && instant <= new Date() && <Text style={styles.aide}>{t('etapes.passee')}</Text>}

      {heure && (
        <TouchableOpacity onPress={() => surChoix(null)} accessibilityRole="button" style={styles.retirerHeure}>
          <Text style={styles.retirerTexte}>{t('etapes.retirerHeure')}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const creerStyles = (theme: PaletteTheme) =>
  StyleSheet.create({
    bloc: { gap: Espacement.xs, paddingBottom: Espacement.sm },
    choix: { flexDirection: 'row', flexWrap: 'wrap', gap: Espacement.xs },
    puce: {
      minHeight: 36,
      justifyContent: 'center',
      paddingHorizontal: Espacement.sm,
      borderRadius: Rayon.plein,
      borderWidth: 1,
      borderColor: theme.contour.variante,
    },
    puceActive: { borderColor: theme.principal.defaut, backgroundColor: theme.principal.defaut + '22' },
    puceTexte: { ...Typographie.corpsPetit, color: theme.texte.principal },
    puceTexteActif: { color: theme.principal.defaut, fontWeight: '700' },
    saisie: { gap: Espacement.xs },
    ligne: { flexDirection: 'row', alignItems: 'center', gap: Espacement.sm },
    libelle: { ...Typographie.corpsPetit, color: theme.texte.variante },
    champ: {
      ...Typographie.corpsMoyen,
      width: 80,
      minHeight: 40,
      textAlign: 'center',
      borderWidth: 1,
      borderRadius: Rayon.sm,
      borderColor: theme.contour.variante,
      color: theme.texte.principal,
    },
    champFaux: { borderColor: theme.erreur.defaut },
    valider: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
    aide: { ...Typographie.corpsPetit, color: theme.texte.variante },
    aideFausse: { color: theme.erreur.defaut, fontWeight: '700' },
    retirerHeure: { minHeight: 36, justifyContent: 'center', alignSelf: 'flex-start' },
    retirerTexte: { ...Typographie.corpsPetit, color: theme.texte.variante, textDecorationLine: 'underline' },
  });
