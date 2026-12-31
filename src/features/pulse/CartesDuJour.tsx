/**
 * En haut de la page Pulse (fiche 065 c) : le rappel urgent et l'anniversaire du jour. L'appui sur
 * la mascotte de l'Accueil les ouvrait directement ; il ouvre maintenant toujours la page Pulse,
 * et c'est d'ici qu'on les rejoint.
 */

import { useCallback, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { GlowCard } from '@/components/ui/GlowCard';
import type { PaletteTheme } from '@/constants/palettes';
import { Espacement, Typographie } from '@/constants/theme';
import { loadMascotDayMood } from '@/features/mascot/use-mascot-day-mood';
import { useStylesDuTheme } from '@/hooks/use-styles-du-theme';
import { useTheme } from '@/hooks/use-theme';
import { useT } from '@/i18n';
import { ReminderRepository } from '@/repositories/reminder-repository';

interface DuJour {
  urgent: { id: string; titre: string } | null;
  anniversaire: { id: string; nom: string } | null;
}

export function CartesDuJour() {
  const t = useT();
  const { theme } = useTheme();
  const styles = useStylesDuTheme(creerStyles);
  const [duJour, setDuJour] = useState<DuJour>({ urgent: null, anniversaire: null });

  useFocusEffect(
    useCallback(() => {
      let actif = true;
      void (async () => {
        const { urgentReminderId, birthdayPerson } = await loadMascotDayMood();
        const rappel = urgentReminderId ? await ReminderRepository.findById(urgentReminderId).catch(() => null) : null;
        if (!actif) return;
        setDuJour({
          urgent: rappel ? { id: rappel.id, titre: rappel.title } : null,
          anniversaire: birthdayPerson ? { id: birthdayPerson.id, nom: birthdayPerson.name } : null,
        });
      })();
      return () => {
        actif = false;
      };
    }, [])
  );

  const carte = (icone: keyof typeof Ionicons.glyphMap, couleur: string, surtitre: string, titre: string, ouvrir: () => void, testID: string) => (
    <GlowCard tone="neutral">
      <TouchableOpacity style={styles.carte} onPress={ouvrir} accessibilityRole="button" accessibilityLabel={`${surtitre} : ${titre}`} testID={testID}>
        <Ionicons name={icone} size={22} color={couleur} />
        <View style={styles.textes}>
          <Text style={styles.surtitre}>{surtitre}</Text>
          <Text style={styles.titre}>{titre}</Text>
        </View>
        <Ionicons name="chevron-forward" size={16} color={theme.texte.variante} />
      </TouchableOpacity>
    </GlowCard>
  );

  const { urgent, anniversaire } = duJour;
  if (!urgent && !anniversaire) return null;

  return (
    <View style={styles.liste}>
      {urgent &&
        carte('alert-circle-outline', theme.erreur.defaut, t('pulse.urgent'), urgent.titre, () =>
          router.push({ pathname: '/reminders/[id]', params: { id: urgent.id } }), 'pulse-urgent')}
      {anniversaire &&
        carte('gift-outline', theme.principal.defaut, t('pulse.anniversaire'), anniversaire.nom, () =>
          router.push({ pathname: '/people/[id]', params: { id: anniversaire.id } }), 'pulse-anniversaire')}
    </View>
  );
}

const creerStyles = (theme: PaletteTheme) =>
  StyleSheet.create({
    liste: { gap: Espacement.sm, marginBottom: Espacement.md },
    carte: { flexDirection: 'row', alignItems: 'center', gap: Espacement.md, padding: Espacement.md, minHeight: 48 },
    textes: { flex: 1 },
    surtitre: { ...Typographie.corpsPetit, color: theme.texte.variante },
    titre: { ...Typographie.corpsMoyen, fontWeight: '700', color: theme.texte.principal },
  });
