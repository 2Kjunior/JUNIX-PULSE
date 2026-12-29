/**
 * Les étapes sur la page d'un rappel ou d'un moment (fiche 065 a). Rien ne s'impose : sans étape,
 * une seule ligne « Ajouter une étape ». Un moment les nomme « À préparer » et dit « Prêt »
 * quand tout est coché, puisqu'un moment ne se coche pas lui-même.
 */

import { useCallback, useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { GlowCard } from '@/components/ui/GlowCard';
import type { PaletteTheme } from '@/constants/palettes';
import { Espacement, Rayon, Typographie } from '@/constants/theme';
import type { SorteElement } from '@/domain/entities';
import { useStylesDuTheme } from '@/hooks/use-styles-du-theme';
import { useTheme } from '@/hooks/use-theme';
import { useT } from '@/i18n';
import { EtapeRepository, type Etape } from '@/repositories/etape-repository';
import { emitMascotEvent } from '@/services/mascot/mascot-event-bus';
import { useEtatAppli } from '@/store/etat-appli';

interface Props {
  sorte: Extract<SorteElement, 'reminder' | 'event'>;
  idElement: string;
}

export function SectionEtapes({ sorte, idElement }: Props) {
  const t = useT();
  const { theme } = useTheme();
  const styles = useStylesDuTheme(creerStyles);
  const { afficherBandeau } = useEtatAppli();
  const [etapes, setEtapes] = useState<Etape[]>([]);
  const [saisie, setSaisie] = useState('');
  const [enSaisie, setEnSaisie] = useState(false);

  const moment = sorte === 'event';
  const libelleAjouter = t(moment ? 'etapes.ajouterAPreparer' : 'etapes.ajouter');
  const faites = etapes.filter(etape => etape.faite).length;

  const relire = useCallback(async () => {
    try {
      setEtapes(await EtapeRepository.lister(sorte, idElement));
    } catch {
      afficherBandeau(t('common.genericError'));
    }
  }, [sorte, idElement, afficherBandeau, t]);

  useFocusEffect(
    useCallback(() => {
      void relire();
    }, [relire])
  );

  /** Écrit, puis relit : l'écran montre toujours ce que la base contient. */
  const ecrire = async (action: () => Promise<unknown>) => {
    try {
      await action();
    } catch {
      afficherBandeau(t('common.genericError'));
    }
    await relire();
  };

  const ajouter = async () => {
    const titre = saisie.trim();
    if (!titre) {
      setEnSaisie(false);
      return;
    }
    setSaisie('');
    await ecrire(() => EtapeRepository.ajouter(sorte, idElement, titre));
  };

  const cocher = async (etape: Etape) => {
    await ecrire(() => EtapeRepository.cocher(etape.id, !etape.faite));
    if (!etape.faite) emitMascotEvent({ type: 'SUBTASK_COMPLETED' });
  };

  const retirer = async (etape: Etape) => {
    await ecrire(() => EtapeRepository.supprimer(etape.id));
    afficherBandeau(t('etapes.supprimee'), {
      libelleAction: t('taskDetail.undo'),
      surAction: () => void ecrire(() => EtapeRepository.remettre(sorte, idElement, etape)),
    });
  };

  return (
    <GlowCard tone="neutral">
      <View style={styles.carte} testID="section-etapes">
        {etapes.length > 0 && (
          <>
            <View style={styles.entete}>
              <Text style={styles.titre}>{t(moment ? 'etapes.aPreparer' : 'etapes.titre')}</Text>
              <Text style={styles.compteur}>
                {moment && faites === etapes.length ? t('etapes.pret') : t('etapes.avancement', { done: faites, total: etapes.length })}
              </Text>
            </View>
            <View style={styles.barre}>
              <View style={[styles.barreFaite, { width: `${(faites / etapes.length) * 100}%` }]} />
            </View>
            {etapes.map(etape => (
              <View key={etape.id} style={styles.ligne}>
                <TouchableOpacity
                  style={styles.cocher}
                  onPress={() => void cocher(etape)}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: etape.faite }}
                  accessibilityLabel={etape.titre}
                >
                  <Ionicons
                    name={etape.faite ? 'checkmark-circle' : 'ellipse-outline'}
                    size={20}
                    color={etape.faite ? theme.succes.defaut : theme.texte.desactive}
                  />
                  <Text style={[styles.texte, etape.faite && styles.texteFait]}>{etape.titre}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.retirer}
                  onPress={() => void retirer(etape)}
                  accessibilityRole="button"
                  accessibilityLabel={t('etapes.supprimerA11y', { title: etape.titre })}
                >
                  <Ionicons name="close" size={18} color={theme.texte.desactive} />
                </TouchableOpacity>
              </View>
            ))}
          </>
        )}

        {enSaisie ? (
          <View style={styles.ligne}>
            <TextInput
              style={styles.champ}
              value={saisie}
              onChangeText={setSaisie}
              placeholder={libelleAjouter}
              placeholderTextColor={theme.texte.desactive}
              autoFocus
              // Le clavier reste ouvert pour taper l'étape suivante
              submitBehavior="submit"
              onSubmitEditing={() => void ajouter()}
              returnKeyType="done"
              testID="etapes-champ"
            />
            <TouchableOpacity
              style={styles.retirer}
              onPress={() => void ajouter()}
              accessibilityRole="button"
              accessibilityLabel={t('etapes.valider')}
            >
              <Ionicons name="checkmark" size={22} color={theme.principal.defaut} />
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity
            style={styles.ajout}
            onPress={() => setEnSaisie(true)}
            accessibilityRole="button"
            testID="etapes-ajouter"
          >
            <Ionicons name="add" size={18} color={theme.principal.defaut} />
            <Text style={styles.ajoutTexte}>{libelleAjouter}</Text>
          </TouchableOpacity>
        )}
      </View>
    </GlowCard>
  );
}

const creerStyles = (theme: PaletteTheme) =>
  StyleSheet.create({
    carte: { padding: Espacement.md, gap: Espacement.xs },
    entete: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    titre: { ...Typographie.corpsMoyen, fontWeight: '700', color: theme.texte.principal },
    compteur: { ...Typographie.corpsPetit, color: theme.texte.variante },
    barre: { height: 6, borderRadius: Rayon.plein, backgroundColor: theme.contour.variante, overflow: 'hidden' },
    barreFaite: { height: 6, backgroundColor: theme.succes.defaut },
    ligne: { flexDirection: 'row', alignItems: 'center', gap: Espacement.sm },
    cocher: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: Espacement.sm, minHeight: 44 },
    texte: { ...Typographie.corpsMoyen, flex: 1, color: theme.texte.principal },
    texteFait: { color: theme.texte.variante, textDecorationLine: 'line-through' },
    retirer: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
    champ: { ...Typographie.corpsMoyen, flex: 1, minHeight: 44, color: theme.texte.principal },
    ajout: { flexDirection: 'row', alignItems: 'center', gap: Espacement.sm, minHeight: 44 },
    ajoutTexte: { ...Typographie.corpsMoyen, fontWeight: '600', color: theme.principal.defaut },
  });
