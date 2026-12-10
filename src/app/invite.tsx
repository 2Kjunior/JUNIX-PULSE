/**
 * A received invitation (study 001, 5-A and 12.5; sheet 025). Opened by a Junix link
 * (junixpulse://invite?…), or from "Invitation reçue" where the person pastes the message.
 * It shows what it is, then adds it only on "Ajouter à mon Junix". The sender is linked when
 * already among the people; otherwise a switch, off at first, offers to add them.
 */
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SwitchRow } from '@/components/create/form/FormBricks';
import { Button } from '@/components/ui/Button';
import { GlowCard } from '@/components/ui/GlowCard';
import { couleurFamille } from '@/constants/familles';
import { allureMoment } from '@/constants/sortes-moments';
import { Rayon, Espacement, Typographie } from '@/constants/theme';
import type { Personne } from '@/domain/entities';
import { trouverInvitation, quandInvitation, lireParametresInvitation, sorteRecue, type Invitation } from '@/domain/rules/regles-invitations';
import { useTheme } from '@/hooks/use-theme';
import { useLanguage, useT, type MessageKey } from '@/i18n';
import { useEtatAppli } from '@/store/etat-appli';
import { InviteUseCases } from '@/use-cases/invite-use-cases';

const KIND_NAMES: Readonly<Record<Invitation['sorte'], MessageKey>> = {
  // The words of sheet 062: "À faire", and "Rappel" for what rings
  task: 'itemKind.task',
  reminder: 'itemKind.reminder',
  event: 'itemForm.moment.title',
};

export default function InviteScreen() {
  const t = useT();
  const language = useLanguage();
  const insets = useSafeAreaInsets();
  const { palette } = useTheme();
  const { afficherBandeau } = useEtatAppli();
  const params = useLocalSearchParams<Record<string, string>>();

  const fromLink = useMemo(() => lireParametresInvitation(params), [params]);
  const [pasted, setPasted] = useState('');
  const fromPaste = useMemo(() => (pasted ? trouverInvitation(pasted) : null), [pasted]);
  const invite = fromLink ?? fromPaste;

  const [sender, setSender] = useState<Personne | null>(null);
  const [addSender, setAddSender] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setSender(null);
    if (invite) void InviteUseCases.senderOf(invite).then(setSender).catch(() => {});
  }, [invite]);

  const accept = async () => {
    if (!invite) return;
    setSaving(true);
    try {
      const path = await InviteUseCases.accept(invite, addSender);
      afficherBandeau(t('invite.added'));
      router.replace(path as never);
    } catch {
      afficherBandeau(t('common.genericError'));
    } finally {
      setSaving(false);
    }
  };

  const kind = invite ? sorteRecue(invite, new Date()) : null;
  const color = couleurFamille(palette, kind === 'event' ? 'moment' : 'todo');
  const look = invite?.sorte === 'event' && invite.momentKind ? allureMoment(invite.momentKind) : null;
  const when = invite ? quandInvitation(invite, language) : '';

  return (
    <View style={{ flex: 1, backgroundColor: palette.surface.base, paddingTop: insets.top }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: Espacement.sm, minHeight: 56 }}>
        <TouchableOpacity
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)' as never))}
          accessibilityRole="button"
          accessibilityLabel={t('common.back')}
          style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}
        >
          <Ionicons name="chevron-back" size={24} color={palette.texte.principal} />
        </TouchableOpacity>
        <Text style={{ ...Typographie.titreGrand, color: palette.texte.principal, flex: 1 }} accessibilityRole="header">
          {t('invite.title')}
        </Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: Espacement.lg, gap: Espacement.md, paddingBottom: insets.bottom + Espacement.xxl }}>
        {!fromLink ? (
          <View style={{ gap: Espacement.xs }}>
            <Text style={{ ...Typographie.corpsMoyen, color: palette.texte.variante }}>{t('invite.pasteHint')}</Text>
            <TextInput
              value={pasted}
              onChangeText={setPasted}
              placeholder={t('invite.pastePlaceholder')}
              placeholderTextColor={palette.texte.desactive}
              multiline
              accessibilityLabel={t('invite.pastePlaceholder')}
              testID="invite-paste"
              style={{
                ...Typographie.corpsMoyen,
                color: palette.texte.principal,
                minHeight: 96,
                padding: Espacement.md,
                borderRadius: Rayon.md,
                borderWidth: 1,
                borderColor: palette.contour.variante,
                backgroundColor: palette.surface.conteneur,
                textAlignVertical: 'top',
              }}
            />
            {pasted && !fromPaste ? (
              <Text style={{ ...Typographie.corpsPetit, color: palette.erreur.defaut }}>{t('invite.notFound')}</Text>
            ) : null}
          </View>
        ) : null}

        {invite && kind ? (
          <>
            <GlowCard tone="neutral">
              <View style={{ gap: Espacement.sm }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: Espacement.xs }}>
                  <Ionicons name={look?.icone ?? (kind === 'event' ? 'calendar-outline' : kind === 'reminder' ? 'notifications' : 'checkbox-outline')} size={16} color={color} />
                  <Text style={{ ...Typographie.etiquetteMoyenne, color }}>
                    {look && invite.momentKind !== 'other' ? t(look.cleLibelle) : t(KIND_NAMES[kind])}
                  </Text>
                </View>
                <Text style={{ ...Typographie.titreGrand, color: palette.texte.principal }}>{invite.title}</Text>
                {when ? <Text style={{ ...Typographie.corpsMoyen, color: palette.texte.principal }}>{when}</Text> : null}
                {invite.lieu ? <Text style={{ ...Typographie.corpsMoyen, color: palette.texte.variante }}>{invite.lieu}</Text> : null}
                {invite.expediteur ? (
                  <Text style={{ ...Typographie.corpsPetit, color: palette.texte.variante }}>{t('invite.fromName', { name: invite.expediteur })}</Text>
                ) : null}
                {kind !== invite.sorte ? (
                  <Text style={{ ...Typographie.corpsPetit, color: palette.texte.variante }}>{t('invite.pastReminder')}</Text>
                ) : null}
              </View>
            </GlowCard>

            {invite.expediteur && sender ? (
              <Text style={{ ...Typographie.corpsPetit, color: palette.texte.variante }}>{t('invite.senderKnown', { name: sender.displayName })}</Text>
            ) : invite.expediteur ? (
              <SwitchRow
                label={t('invite.addSender', { name: invite.expediteur })}
                hint={t('invite.addSenderHint')}
                value={addSender}
                onChange={setAddSender}
                accent={palette.principal.defaut}
                testID="invite-add-sender"
              />
            ) : null}

            <Button label={t('invite.accept')} onPress={accept} loading={saving} variant="primary" size="lg" testID="invite-accept" />
          </>
        ) : null}
      </ScrollView>
    </View>
  );
}
