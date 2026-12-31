/**
 * Les étapes sur la page d'un rappel ou d'un moment (fiche 065 a). Rien ne s'impose : sans étape,
 * une seule ligne « Ajouter une étape ». Un moment les nomme « À préparer » et dit « Prêt »
 * quand tout est coché, puisqu'un moment ne se coche pas lui-même. Sur les étapes d'un moment
 * ou d'un rappel, chaque étape peut aussi recevoir une heure (fiche 069) ; sur un « à faire », un jour
 * et une heure.
 *
 * Une étape peut en contenir d'autres (fiche 065 b) : la carte montre deux niveaux à la fois, « 3 étapes › »
 * ouvre l'étape avec le chemin en haut, et « ⋯ » ajoute dessous ou supprime.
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
import { cheminDe, enfantsDe, NIVEAU_A_REMONTER } from '@/domain/rules/regles-arbre-etapes';
import type { BornesMoment, HeureEtape } from '@/domain/rules/regles-heure-etape';
import { useStylesDuTheme } from '@/hooks/use-styles-du-theme';
import { useTheme } from '@/hooks/use-theme';
import { useDateLocale, useT } from '@/i18n';
import { EtapeRepository, type Etape } from '@/repositories/etape-repository';
import { syncItemNotifications } from '@/services/item-notification-service';
import { emitMascotEvent } from '@/services/mascot/mascot-event-bus';
import { useEtatAppli } from '@/store/etat-appli';
import { heureCourte } from '@/utils/heure-etape';

/** Le décalage d'un niveau. */
const RETRAIT = 28;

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
  // Sous quelle étape on écrit (null : au niveau affiché) ; absent : pas de champ
  const [cible, setCible] = useState<string | null | undefined>(undefined);
  // L'étape ouverte, celle dont le menu est déplié, celle qu'on propose de remonter
  const [ouvertId, setOuvertId] = useState<string | null>(null);
  const [menu, setMenu] = useState<string | null>(null);
  const [aRemonter, setARemonter] = useState<string | null>(null);

  const moment = sorte === 'event';
  const peutSonner = sorte === 'task' || bornesMoment !== undefined;
  const libelleAjouter = t(moment ? 'etapes.ajouterAPreparer' : 'etapes.ajouter');
  const titreRacine = t(moment ? 'etapes.aPreparer' : 'etapes.titre');
  const chemin = ouvertId ? cheminDe(etapes, ouvertId) : [];
  const ouvert = chemin.at(-1);
  const niveau = enfantsDe(etapes, ouvert?.id ?? null);
  const faites = niveau.filter(etape => etape.faite).length;
  const proposee = etapes.find(etape => etape.id === aRemonter);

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
    if (!titre || cible === undefined) {
      setCible(undefined);
      return;
    }
    const parentId = cible ?? ouvert?.id ?? null;
    setSaisie('');
    await ecrire(async () => {
      const nouvelle = await EtapeRepository.ajouter(sorte, idElement, titre, parentId);
      if (cheminDe([...etapes, nouvelle], nouvelle.id).length >= NIVEAU_A_REMONTER) setARemonter(nouvelle.id);
    });
  };

  const cocher = async (etape: Etape) => {
    await ecrire(() => EtapeRepository.cocher(etape.id, !etape.faite));
    if (!etape.faite) emitMascotEvent({ type: 'SUBTASK_COMPLETED' });
  };

  const retirer = async (etape: Etape) => {
    setMenu(null);
    let retirees: Etape[] = [];
    await ecrire(async () => {
      retirees = await EtapeRepository.supprimer(etape.id);
    });
    afficherBandeau(t('etapes.supprimee'), {
      libelleAction: t('taskDetail.undo'),
      surAction: () =>
        void ecrire(async () => {
          for (const retiree of retirees) await EtapeRepository.remettre(sorte, idElement, retiree);
          await EtapeRepository.recalerCoches(sorte, idElement, etape.parentId);
        }),
    });
  };

  const remonter = async (id: string) => {
    setARemonter(null);
    await ecrire(() => EtapeRepository.remonter(sorte, idElement, id));
  };

  /** Change de niveau : le champ et le menu ouverts se ferment. */
  const aller = (id: string | null) => {
    setOuvertId(id);
    setCible(undefined);
    setMenu(null);
    setSaisie('');
  };

  const champ = (decalage: number) => (
    <View style={[styles.ligne, { marginLeft: decalage }]}>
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
        style={styles.action}
        onPress={() => void ajouter()}
        accessibilityRole="button"
        accessibilityLabel={t('etapes.valider')}
      >
        <Ionicons name="checkmark" size={22} color={theme.principal.defaut} />
      </TouchableOpacity>
    </View>
  );

  /** Une ligne avec ses choix d'heure, son menu, et le champ ouvert sous elle. */
  const ligne = (etape: Etape, decalage: number) => (
    <View style={{ marginLeft: decalage }}>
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
            <Text style={styles.quandTexte} textBreakStrategy="simple">
              {(etape.heure && heureCourte(etape.heure, bornesMoment, locale)) || t('etapes.quand')}
            </Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          style={styles.action}
          onPress={() => setMenu(menu === etape.id ? null : etape.id)}
          accessibilityRole="button"
          accessibilityState={{ expanded: menu === etape.id }}
          accessibilityLabel={t('etapes.actionsA11y', { title: etape.titre })}
          testID={`etape-actions-${etape.id}`}
        >
          <Ionicons name="ellipsis-horizontal" size={18} color={theme.texte.desactive} />
        </TouchableOpacity>
      </View>
      {menu === etape.id && (
        <View style={styles.menu}>
          <TouchableOpacity
            style={styles.quand}
            onPress={() => {
              setMenu(null);
              setSaisie('');
              setCible(etape.id);
            }}
            accessibilityRole="button"
            testID={`etape-dessous-${etape.id}`}
          >
            <Text style={styles.quandTexte}>{t('etapes.dessous')}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.quand}
            onPress={() => void retirer(etape)}
            accessibilityRole="button"
            accessibilityLabel={t('etapes.supprimerA11y', { title: etape.titre })}
          >
            <Text style={styles.quandTexte}>{t('etapes.retirer')}</Text>
          </TouchableOpacity>
        </View>
      )}
      {peutSonner && !etape.faite && ouverte === etape.id && (
        <HeureDeLEtape
          titre={etape.titre}
          heure={etape.heure}
          moment={bornesMoment}
          rappel={sorte === 'reminder'}
          surChoix={heure => void definirHeure(etape, heure)}
        />
      )}
      {cible === etape.id && champ(RETRAIT)}
    </View>
  );

  return (
    <GlowCard tone="neutral">
      <View style={styles.carte} testID="section-etapes">
        {ouvert && (
          <View style={styles.chemin}>
            {[null, ...chemin.slice(0, -1)].map(etape => (
              <TouchableOpacity
                key={etape?.id ?? 'racine'}
                style={styles.cheminPas}
                onPress={() => aller(etape?.id ?? null)}
                accessibilityRole="button"
                testID={`etape-chemin-${etape?.id ?? 'racine'}`}
              >
                <Text style={styles.quandTexte}>{etape?.titre ?? titreRacine} ›</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
        {etapes.length > 0 && (
          <>
            <View style={styles.entete}>
              <Text style={[styles.titre, styles.texte]} accessibilityRole="header">{ouvert?.titre ?? titreRacine}</Text>
              {niveau.length > 0 && (
                <Text style={styles.compteur}>
                  {moment && !ouvert && faites === niveau.length
                    ? t('etapes.pret')
                    : t('etapes.avancement', { done: faites, total: niveau.length })}
                </Text>
              )}
            </View>
            {niveau.length > 0 && (
              <View style={styles.barre}>
                <View style={[styles.barreFaite, { width: `${(faites / niveau.length) * 100}%` }]} />
              </View>
            )}
            {niveau.map(etape => (
              <View key={etape.id}>
                {ligne(etape, 0)}
                {enfantsDe(etapes, etape.id).map(sous => {
                  const dessous = enfantsDe(etapes, sous.id).length;
                  return (
                    <View key={sous.id}>
                      {ligne(sous, RETRAIT)}
                      {dessous > 0 && (
                        <TouchableOpacity
                          style={styles.ouvrir}
                          onPress={() => aller(sous.id)}
                          accessibilityRole="button"
                          testID={`etape-ouvrir-${sous.id}`}
                        >
                          <Text style={styles.quandTexte}>
                            {dessous === 1 ? t('etapes.uneSousEtape') : t('etapes.sousEtapes', { count: dessous })}
                          </Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  );
                })}
              </View>
            ))}
          </>
        )}

        {proposee && (
          <View style={styles.proposition}>
            <Text style={styles.compteur}>
              {t('etapes.remonterQuestion', { title: proposee.titre, level: cheminDe(etapes, proposee.id).length })}
            </Text>
            <View style={styles.menu}>
              <TouchableOpacity style={styles.quand} onPress={() => void remonter(proposee.id)} accessibilityRole="button" testID="etape-remonter">
                <Text style={styles.quandTexte}>{t('etapes.remonter')}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.quand} onPress={() => setARemonter(null)} accessibilityRole="button">
                <Text style={styles.quandTexte}>{t('etapes.laisser')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {cible === null ? (
          champ(0)
        ) : (
          <TouchableOpacity
            style={styles.ajout}
            onPress={() => {
              setSaisie('');
              setCible(null);
            }}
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
    action: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
    menu: { flexDirection: 'row', flexWrap: 'wrap', gap: Espacement.sm, paddingBottom: Espacement.xs },
    chemin: { flexDirection: 'row', flexWrap: 'wrap', columnGap: Espacement.xs },
    cheminPas: { minHeight: 36, justifyContent: 'center' },
    ouvrir: { minHeight: 36, justifyContent: 'center', marginLeft: RETRAIT * 2 },
    proposition: { gap: Espacement.xs, padding: Espacement.sm, borderRadius: Rayon.md, borderWidth: 1, borderColor: theme.contour.variante },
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
