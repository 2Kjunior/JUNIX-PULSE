/**
 * One of the five things of Junix Pulse as a card: icon, name, one sentence and an example
 * (sheet 021). Shared by the onboarding and any screen that explains them; what it says lives
 * in constants/pulse-concepts.ts. Read as one item by a screen reader.
 */
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { DEFINITIONS_NOTIONS, couleurNotion, type NotionPulse } from '@/constants/notions-pulse';
import type { PaletteTheme } from '@/constants/palettes';
import { Rayon, Espacement, Typographie } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useStylesDuTheme } from '@/hooks/use-styles-du-theme';
import { useT } from '@/i18n';

export function ConceptCard({ concept }: { concept: NotionPulse }) {
  const t = useT();
  const { palette } = useTheme();
  const styles = useStylesDuTheme(makeConceptCardStyles);
  const definition = DEFINITIONS_NOTIONS[concept];
  const color = couleurNotion(palette, concept);
  const title = t(definition.cleTitre);
  const desc = t(definition.cleDescription);
  const example = t(definition.cleExemple);

  return (
    <View style={styles.card} accessible accessibilityLabel={`${title}. ${desc} ${example}`}>
      <View style={[styles.icon, { backgroundColor: color + '26' }]}>
        <Ionicons name={definition.icone} size={20} color={color} />
      </View>
      <View style={styles.body}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.desc}>{desc}</Text>
        <Text style={[styles.example, { color }]}>{example}</Text>
      </View>
    </View>
  );
}

const makeConceptCardStyles = (theme: PaletteTheme) =>
  StyleSheet.create({
    card: {
      flexDirection: 'row',
      backgroundColor: theme.surface.conteneur,
      borderRadius: Rayon.lg,
      padding: Espacement.md,
      gap: Espacement.md,
      borderWidth: 1,
      borderColor: theme.contour.variante,
    },
    icon: {
      width: 40,
      height: 40,
      borderRadius: Rayon.md,
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    },
    body: {
      flex: 1,
    },
    title: {
      ...Typographie.titreMoyen,
      color: theme.texte.principal,
      marginBottom: 2,
    },
    desc: {
      ...Typographie.corpsPetit,
      color: theme.texte.variante,
      lineHeight: 18,
      marginBottom: 2,
    },
    example: {
      ...Typographie.etiquettePetite,
    },
  });
