/**
 * Les étapes sur la page d'un rappel ou d'un moment (fiche 065 a). Rien ne s'impose : sans étape,
 * une seule ligne « Ajouter une étape ». Un moment les nomme « À préparer » et dit « Prêt »
 * quand tout est coché, puisqu'un moment ne se coche pas lui-même. Sur les étapes d'un moment
 * ou d'un rappel, chaque étape peut aussi recevoir une heure (fiche 069) ; sur un « à faire », un jour
 * et une heure.
 */

import { useCallback, useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { HeureDeLEtape } from '@/components/etapes/HeureDeLEtape';
import { GlowCard } from '@/components/ui/GlowCard';
import type { PaletteTheme } from '@/constants/palettes';
import { Espacement, Rayon, Typographie } from '@/constants/theme';
import type { SorteElement } from '@/domain/entities';
import type { BornesMoment, HeureEtape } from '@/domain/rules/regles-heure-etape';
import { useStylesDuTheme } from '@/hooks/use-styles-du-theme';
import { useTheme } from '@/hooks/use-theme';
import { useDateLocale, useT } from '@/i18n';
import { EtapeRepository, type Etape } from '@/repositories/etape-repository';
import { syncItemNotifications } from '@/services/item-notification-service';
import { emitMascotEvent } from '@/services/mascot/mascot-event-bus';
import { useEtatAppli } from '@/store/etat-appli';
import { heureCourte } from '@/utils/heure-etape';

interface Props {
  sorte: SorteElement;
  idElement: string;
  /** Le début et la fin de la chose (pour un rappel, deux fois son heure) : ses étapes peuvent sonner (fiche 069). */
  moment?: BornesMoment;
}

export function SectionEtapes({ sorte, idElement, moment: bornesMoment }: Props) {
  const t = useT();
  const locale = useDateLocale();
  // L'étape dont les choix d'heure sont dépliés
  const [ouverte, setOuverte] = useState<string | null>(null);
  const { theme } = useTheme();
  const styles = useStylesDuTheme(creerStyles);
  const { afficherBandeau } = useEtatAppli();
  const [etapes, setEtapes] = useState<Etape[]>([]);
  const [saisie, setSaisie] = useState('');
  const [enSaisie, setEnSaisie] = useState(false);

  const moment = sorte === 'event';
  const peutSonner = sorte === 'task' || bornesMoment !== undefined;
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
    // Une étape ajoutée, cochée ou retirée change ce qui doit sonner
    void syncItemNotifications();
  };

  const definirHeure = (etape: Etape, heure: HeureEtape | null) => ecrire(() => EtapeRepository.definirHeure(etape.id, heure));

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
              <View key={etape.id}>
              <View style={styles.ligne}>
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
                {peutSonner && !etape.faite && (
                  <TouchableOpacity
                    style={styles.quand}
                    onPress={() => setOuverte(ouverte === etape.id ? null : etape.id)}
                    accessibilityRole="button"
                    accessibilityState={{ expanded: ouverte === etape.id }}
                    accessibilityLabel={t('etapes.quandA11y', { title: etape.titre })}
                    testID={`etape-quand-${etape.id}`}
                  >
                    <Text style={styles.quandTexte}>
                      {(etape.heure && heureCourte(etape.heure, bornesMoment, locale)) || t('etapes.quand')}
                    </Text>
                  </TouchableOpacity>
                )}
                <TouchableOpacity
                  style={styles.retirer}
                  onPress={() => void retirer(etape)}
                  accessibilityRole="button"
                  accessibilityLabel={t('etapes.supprimerA11y', { title: etape.titre })}
                >
                  <Ionicons name="close" size={18} color={theme.texte.desactive} />
                </TouchableOpacity>
              </View>
              {peutSonner && !etape.faite && ouverte === etape.id && (
                <HeureDeLEtape
                  titre={etape.titre}
                  heure={etape.heure}
                  moment={bornesMoment}
                  rappel={sorte === 'reminder'}
                  surChoix={heure => void definirHeure(etape, heure)}
                />
              )}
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
    quand: {
      minHeight: 36,
      justifyContent: 'center',
      paddingHorizontal: Espacement.sm,
      borderRadius: Rayon.plein,
      borderWidth: 1,
      borderColor: theme.contour.variante,
    },
    quandTexte: { ...Typographie.corpsPetit, fontWeight: '700', color: theme.principal.defaut },
    champ: { ...Typographie.corpsMoyen, flex: 1, minHeight: 44, color: theme.texte.principal },
    ajout: { flexDirection: 'row', alignItems: 'center', gap: Espacement.sm, minHeight: 44 },
    ajoutTexte: { ...Typographie.corpsMoyen, fontWeight: '600', color: theme.principal.defaut },
  });
