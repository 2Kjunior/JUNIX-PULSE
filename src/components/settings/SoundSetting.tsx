/**
 * The sounds of Junix in the settings (study 001, 16.7 and 16.8; sheets 031 and 032): a short list,
 * like the ringtones of the phone. One row for each priority (Faible, Normale et haute, Urgente)
 * with the sound chosen; a touch opens a glass window with the sounds of that row, a round to tick
 * and ▶ to hear each one. "Choisir" keeps the ticked one; touching outside changes nothing.
 *
 * Sheet 039, after your test on the phone: a music of the phone for each priority (not only the
 * urgent ones), "Retirer" to go back to the sound of Junix, no more ringtones of Android (not the
 * sounds you meant), and a row that never squeezes its name, however long the music's.
 */
import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { GlassDialog } from '@/components/feedback/GlassDialog';
import { Button } from '@/components/ui/Button';
import type { PaletteTheme } from '@/constants/palettes';
import { Espacement, Typographie } from '@/constants/theme';
import type { NiveauNotif } from '@/domain/rules/regles-niveau-notif';
import { SONS, CHOIX_SONS, type SonTelephone, type ChoixSon, type PrefsSons } from '@/domain/rules/regles-sons';
import { useTheme } from '@/hooks/use-theme';
import { useStylesDuTheme } from '@/hooks/use-styles-du-theme';
import { useT, type MessageKey } from '@/i18n';

const LEVELS: readonly NiveauNotif[] = ['discreet', 'normal', 'alarm'];
/** Each level is named by the priorities that ring with it (sheet 032). */
const ROW_LABELS: Readonly<Record<NiveauNotif, MessageKey>> = {
  discreet: 'soundSettings.rowLow',
  normal: 'soundSettings.rowNormal',
  alarm: 'soundSettings.rowUrgent',
};
const PICKER_TITLES: Readonly<Record<NiveauNotif, MessageKey>> = {
  discreet: 'soundSettings.pickLow',
  normal: 'soundSettings.pickNormal',
  alarm: 'soundSettings.pickUrgent',
};

export function SoundSetting({
  value,
  onChange,
  onPreview,
  onPickPhone,
  onPreviewPhone,
}: {
  value: PrefsSons;
  onChange: (prefs: PrefsSons) => void;
  onPreview: (sound: ChoixSon) => void;
  /** A music of the phone (sheets 037 and 039); absent where the alarm of Junix is not. */
  onPickPhone?: (kind: SonTelephone['sorte'], current: string | null) => Promise<SonTelephone | null>;
  onPreviewPhone?: (uri: string) => void;
}) {
  const t = useT();
  const { palette } = useTheme();
  const styles = useStylesDuTheme(makeStyles);
  const [picking, setPicking] = useState<NiveauNotif | null>(null);
  // A sound of Junix, or "device": the music of the phone below (sheets 037 and 039)
  const [ticked, setTicked] = useState<ChoixSon | 'device'>('pulse');
  const [draftDevice, setDraftDevice] = useState<SonTelephone | undefined>(undefined);
  const nameOf = (sound: ChoixSon) => t(sound === 'none' ? 'sound.none' : SONS[sound].cleLibelle);
  const phoneName = (device: SonTelephone) =>
    t(device.sorte === 'ringtone' ? 'soundSettings.ringtoneName' : 'soundSettings.musicName', { name: device.name || '…' });
  /** What the row of a level says: its music of the phone, when chosen, or its sound of Junix. */
  const rowValue = (level: NiveauNotif) => {
    const phone = value.sonsTelephone?.[level];
    return phone ? phoneName(phone) : nameOf(value[level]);
  };
  /** The musics of the phone, with the one of this level changed (or taken away: undefined). */
  const devicesWith = (level: NiveauNotif, device: SonTelephone | undefined) => {
    const next = { ...value.sonsTelephone };
    if (device) next[level] = device;
    else delete next[level];
    return Object.keys(next).length > 0 ? next : undefined;
  };

  const open = (level: NiveauNotif) => {
    const phone = value.sonsTelephone?.[level];
    setDraftDevice(phone);
    setTicked(phone ? 'device' : value[level]);
    setPicking(level);
  };
  const choose = () => {
    if (picking && ticked === 'device' && draftDevice) {
      if (draftDevice.uri !== value.sonsTelephone?.[picking]?.uri) onChange({ ...value, sonsTelephone: devicesWith(picking, draftDevice) });
    } else if (picking && ticked !== 'device') {
      // A sound of Junix: the music of the phone is let go
      const leavesPhone = value.sonsTelephone?.[picking] !== undefined;
      if (ticked !== value[picking] || leavesPhone) onChange({ ...value, [picking]: ticked, sonsTelephone: devicesWith(picking, undefined) });
    }
    setPicking(null);
  };
  /** "Retirer": the music leaves the window; the sound of Junix of the level is ticked again. */
  const removePhone = () => {
    if (!picking) return;
    setDraftDevice(undefined);
    setTicked(value[picking]);
  };
  const pickPhone = async (kind: SonTelephone['sorte']) => {
    if (!onPickPhone) return;
    const picked = await onPickPhone(kind, draftDevice?.sorte === kind ? draftDevice.uri : null);
    if (!picked) return;
    setDraftDevice(picked);
    setTicked('device');
    onPreviewPhone?.(picked.uri);
  };

  return (
    <View>
      {LEVELS.map((level, index) => {
        const urgent = level === 'alarm';
        return (
          <TouchableOpacity
            key={level}
            style={[styles.row, index > 0 && styles.rowLine]}
            onPress={() => open(level)}
            accessibilityRole="button"
            accessibilityLabel={`${t(ROW_LABELS[level])}, ${rowValue(level)}`}
            testID={`sound-row-${level}`}
          >
            <Ionicons
              name={urgent ? 'alarm-outline' : level === 'discreet' ? 'notifications-off-outline' : 'notifications-outline'}
              size={18}
              color={urgent ? palette.erreur.defaut : palette.texte.variante}
            />
            <Text style={[styles.rowLabel, urgent && { color: palette.erreur.defaut }]} numberOfLines={1}>{t(ROW_LABELS[level])}</Text>
            <Text style={styles.rowValue} numberOfLines={1}>{rowValue(level)}</Text>
            <Ionicons name="chevron-forward" size={16} color={palette.texte.desactive} />
          </TouchableOpacity>
        );
      })}

      <GlassDialog visible={picking !== null} onDismiss={() => setPicking(null)} testID="sound-picker">
        {picking ? (
          <>
            <Text style={styles.title} accessibilityRole="header">{t(PICKER_TITLES[picking])}</Text>
            <View style={styles.list} accessibilityRole="radiogroup">
              {CHOIX_SONS[picking].map((sound, index) => {
                const on = sound === ticked;
                return (
                  <View key={sound} style={[styles.choice, index > 0 && styles.rowLine]}>
                    <TouchableOpacity
                      style={styles.choiceMain}
                      onPress={() => {
                        setTicked(sound);
                        if (sound !== 'none') onPreview(sound);
                      }}
                      accessibilityRole="radio"
                      accessibilityState={{ selected: on }}
                      testID={`sound-choice-${sound}`}
                    >
                      <Ionicons
                        name={on ? 'checkmark-circle' : 'ellipse-outline'}
                        size={22}
                        color={on ? palette.principal.defaut : palette.texte.desactive}
                      />
                      <Text style={[styles.choiceLabel, on && { color: palette.principal.defaut }]}>{nameOf(sound)}</Text>
                    </TouchableOpacity>
                    {sound !== 'none' && (
                      <TouchableOpacity style={{ minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' }}
                        onPress={() => onPreview(sound)}
                        hitSlop={10}
                        accessibilityRole="button"
                        accessibilityLabel={t('soundSettings.play', { sound: nameOf(sound) })}
                      >
                        <Ionicons name="play-circle-outline" size={26} color={palette.principal.defaut} />
                      </TouchableOpacity>
                    )}
                  </View>
                );
              })}
            </View>
            {/* A music of the phone, for every priority (sheets 037 and 039) */}
            {onPickPhone ? (
              <>
                <Text style={styles.section}>{t('soundSettings.fromPhone')}</Text>
                <View style={styles.list}>
                  {draftDevice ? (
                    <View style={styles.choice}>
                      <TouchableOpacity
                        style={styles.choiceMain}
                        onPress={() => {
                          setTicked('device');
                          onPreviewPhone?.(draftDevice.uri);
                        }}
                        accessibilityRole="radio"
                        accessibilityState={{ selected: ticked === 'device' }}
                        testID="sound-choice-device"
                      >
                        <Ionicons
                          name={ticked === 'device' ? 'checkmark-circle' : 'ellipse-outline'}
                          size={22}
                          color={ticked === 'device' ? palette.principal.defaut : palette.texte.desactive}
                        />
                        <Text style={[styles.choiceLabel, ticked === 'device' && { color: palette.principal.defaut }]} numberOfLines={1}>
                          {phoneName(draftDevice)}
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity style={{ minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' }}
                        onPress={() => onPreviewPhone?.(draftDevice.uri)}
                        hitSlop={10}
                        accessibilityRole="button"
                        accessibilityLabel={t('soundSettings.play', { sound: phoneName(draftDevice) })}
                      >
                        <Ionicons name="play-circle-outline" size={26} color={palette.principal.defaut} />
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={removePhone}
                        hitSlop={10}
                        accessibilityRole="button"
                        accessibilityLabel={t('soundSettings.removePhone', { sound: phoneName(draftDevice) })}
                        testID="sound-remove-phone"
                      >
                        <Ionicons name="trash-outline" size={22} color={palette.erreur.defaut} />
                      </TouchableOpacity>
                    </View>
                  ) : null}
                  <TouchableOpacity
                    style={[styles.choice, draftDevice && styles.rowLine]}
                    onPress={() => void pickPhone('music')}
                    accessibilityRole="button"
                    testID="sound-pick-music"
                  >
                    <Ionicons name="musical-notes-outline" size={22} color={palette.texte.variante} />
                    <Text style={[styles.choiceLabel, { flex: 1 }]}>
                      {t(draftDevice ? 'soundSettings.pickOtherMusic' : 'soundSettings.pickMusic')}
                    </Text>
                    <Ionicons name="chevron-forward" size={16} color={palette.texte.desactive} />
                  </TouchableOpacity>
                </View>
              </>
            ) : null}
            <View style={styles.actions}>
              <Button label={t('common.cancel')} onPress={() => setPicking(null)} variant="secondary" style={styles.action} />
              <Button label={t('soundSettings.choose')} onPress={choose} style={styles.action} testID="sound-picker-choose" />
            </View>
          </>
        ) : null}
      </GlassDialog>
    </View>
  );
}

function makeStyles(theme: PaletteTheme) {
  return StyleSheet.create({
    row: { flexDirection: 'row', alignItems: 'center', gap: Espacement.sm, minHeight: 52, paddingVertical: Espacement.sm },
    rowLine: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme.contour.variante },
    // The name of the priority keeps its width; a long music is cut, never the name (sheet 039)
    rowLabel: { ...Typographie.corpsGrand, flexShrink: 0, color: theme.texte.principal },
    rowValue: { ...Typographie.corpsMoyen, flex: 1, textAlign: 'right', color: theme.texte.variante },
    title: { ...Typographie.titreMoyen, color: theme.texte.principal, marginBottom: Espacement.sm },
    list: { marginBottom: Espacement.md },
    section: { ...Typographie.corpsMoyen, color: theme.texte.variante, marginBottom: Espacement.xs },
    choice: { flexDirection: 'row', alignItems: 'center', gap: Espacement.sm, minHeight: 52 },
    choiceMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: Espacement.sm, minHeight: 48 },
    choiceLabel: { ...Typographie.corpsGrand, color: theme.texte.principal },
    actions: { flexDirection: 'row', gap: Espacement.sm },
    action: { flex: 1 },
  });
}
