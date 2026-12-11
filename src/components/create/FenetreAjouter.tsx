/**
 * La fenêtre « Ajouter » (fiche 064 b) : le « + » de l'Accueil, d'« À faire » et du Planning
 * l'ouvre d'abord. Deux grandes cartes, « À faire » et « Moment », ouvrent le formulaire unique
 * déjà sur la bonne sorte ; dessous, l'autre façon d'ajouter, expliquée : coller une invitation
 * reçue. La phrase se dit dans le formulaire même (sa ligne « Dire ou écrire une phrase »). Un créneau du Planning ne passe pas par
 * elle : il ouvre directement un Moment.
 */

import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';
import { router } from 'expo-router';
import React from 'react';
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { couleurFamille, DEFINITIONS_FAMILLES, type Famille } from '@/constants/familles';
import type { PaletteTheme } from '@/constants/palettes';
import { Espacement, Rayon, Typographie } from '@/constants/theme';
import { routeNouvelleChose } from '@/features/create/new-item-route';
import { useTheme } from '@/hooks/use-theme';
import { useStylesDuTheme } from '@/hooks/use-styles-du-theme';
import { useDateLocale, useT, type MessageKey } from '@/i18n';
import { hexVersRgba } from '@/utils/couleur';

interface FenetreAjouterProps {
  visible: boolean;
  onClose: () => void;
  /** Le jour choisi dans le Planning ; aucun depuis l'Accueil. */
  jour?: Date | null;
}

const CARTES: readonly { famille: Famille; cleTexte: MessageKey }[] = [
  { famille: 'todo', cleTexte: 'addSheet.todo' },
  { famille: 'moment', cleTexte: 'addSheet.moment' },
];

export function FenetreAjouter({ visible, onClose, jour = null }: FenetreAjouterProps) {
  const t = useT();
  const locale = useDateLocale();
  const insets = useSafeAreaInsets();
  const { palette } = useTheme();
  const styles = useStylesDuTheme(makeFenetreAjouterStyles);

  const ouvrir = (vers: Parameters<typeof router.push>[0]) => {
    onClose();
    router.push(vers);
  };

  const autres: readonly { cle: string; icone: keyof typeof Ionicons.glyphMap; titre: MessageKey; texte: MessageKey; vers: Parameters<typeof router.push>[0] }[] = [
    { cle: 'invite', icone: 'mail-open-outline', titre: 'addSheet.invite', texte: 'addSheet.inviteHint', vers: '/invite' },
  ];

  return (
    <Modal visible={visible} transparent animationType="slide" statusBarTranslucent onRequestClose={onClose}>
      <View style={styles.voile}>
        <TouchableOpacity style={StyleSheet.absoluteFill} onPress={onClose} accessibilityRole="button" accessibilityLabel={t('common.close')} />
        <View style={[styles.feuille, { paddingBottom: insets.bottom + Espacement.lg }]} accessibilityViewIsModal testID="add-sheet">
          <View style={styles.poignee} />
          <Text style={styles.titre} accessibilityRole="header">
            {t('addSheet.title')}
          </Text>
          {jour ? <Text style={styles.date}>{format(jour, 'EEEE d MMMM', { locale })}</Text> : null}

          {CARTES.map(carte => {
            const famille = DEFINITIONS_FAMILLES[carte.famille];
            const couleur = couleurFamille(palette, carte.famille);
            return (
              <TouchableOpacity
                key={carte.famille}
                style={styles.carte}
                onPress={() => ouvrir(routeNouvelleChose(jour, null, carte.famille === 'moment' ? { quand: 'range' } : {}))}
                accessibilityRole="button"
                accessibilityLabel={`${t(famille.cleLibelle)}. ${t(carte.cleTexte)}`}
                testID={`add-sheet-${carte.famille}`}
              >
                <View style={[styles.icone, { backgroundColor: hexVersRgba(couleur, 0.16) }]}>
                  <Ionicons name={famille.icone} size={20} color={couleur} />
                </View>
                <View style={styles.texte}>
                  <Text style={styles.nom}>{t(famille.cleLibelle)}</Text>
                  <Text style={styles.explication}>{t(carte.cleTexte)}</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={palette.texte.variante} />
              </TouchableOpacity>
            );
          })}

          <Text style={styles.autres}>{t('addSheet.others')}</Text>
          {autres.map(autre => (
            <TouchableOpacity
              key={autre.cle}
              style={styles.petit}
              onPress={() => ouvrir(autre.vers)}
              accessibilityRole="button"
              accessibilityLabel={`${t(autre.titre)}. ${t(autre.texte)}`}
              testID={`add-sheet-${autre.cle}`}
            >
              <Ionicons name={autre.icone} size={18} color={palette.texte.variante} />
              <View style={styles.texte}>
                <Text style={styles.petitNom}>{t(autre.titre)}</Text>
                <Text style={styles.explication}>{t(autre.texte)}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </Modal>
  );
}

const makeFenetreAjouterStyles = (theme: PaletteTheme) =>
  StyleSheet.create({
    voile: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0, 0, 0, 0.65)' },
    feuille: {
      // Opaque, comme les autres feuilles : rien ne transparaît sous le texte
      backgroundColor: theme.surface.conteneur,
      borderTopLeftRadius: 28,
      borderTopRightRadius: 28,
      borderWidth: 1,
      borderColor: theme.verre.navigation.borderColor,
      paddingHorizontal: Espacement.lg,
      paddingTop: Espacement.md,
      gap: Espacement.sm,
    },
    poignee: { width: 36, height: 4, borderRadius: 2, backgroundColor: theme.texte.desactive, alignSelf: 'center', marginBottom: Espacement.xs },
    titre: { ...Typographie.titreGrand, color: theme.texte.principal, fontWeight: '700', textAlign: 'center' },
    date: { ...Typographie.etiquetteMoyenne, color: theme.principal.defaut, textAlign: 'center', textTransform: 'capitalize', marginTop: -Espacement.xs },
    carte: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Espacement.md,
      minHeight: 64,
      padding: Espacement.md,
      borderRadius: Rayon.lg,
      backgroundColor: theme.verre.controle.backgroundColor,
      borderWidth: 1,
      borderColor: theme.verre.controle.borderColor,
    },
    icone: { width: 40, height: 40, borderRadius: Rayon.md, alignItems: 'center', justifyContent: 'center' },
    texte: { flex: 1, gap: 2 },
    nom: { ...Typographie.titreMoyen, color: theme.texte.principal, fontWeight: '700' },
    explication: { ...Typographie.corpsPetit, color: theme.texte.variante },
    autres: {
      ...Typographie.etiquettePetite,
      color: theme.texte.variante,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
      fontWeight: '700',
      marginTop: Espacement.sm,
    },
    petit: { flexDirection: 'row', alignItems: 'flex-start', gap: Espacement.md, minHeight: 48, paddingVertical: Espacement.xs, paddingHorizontal: Espacement.xs },
    petitNom: { ...Typographie.corpsMoyen, color: theme.texte.principal, fontWeight: '600' },
  });
