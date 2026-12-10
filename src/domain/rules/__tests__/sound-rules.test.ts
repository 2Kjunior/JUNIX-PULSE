import {
  PREFS_SONS_DEFAUT,
  sonTelephonePour,
  idCanalTelephone,
  cleSonTelephone,
  SONS,
  CHOIX_SONS,
  idCanalSon,
  canauxSons,
  sonPour,
  prefsSonsDe,
  textePrefsSons,
} from '../regles-sons';

describe('sound-rules (sheet 031)', () => {
  it('gives each level its sound, and nothing when the sound is off', () => {
    expect(sonPour({ level: 'discreet' })).toBe('soft');
    expect(sonPour({ level: 'normal' })).toBe('pulse');
    expect(sonPour({ level: 'alarm' })).toBe('alarm');
    expect(sonPour({ level: 'alarm', sonActif: false })).toBe('none');
  });

  it('keeps the tone of a moment, unless the settings say otherwise', () => {
    expect(sonPour({ level: 'normal', tone: 'festive' })).toBe('festive');
    expect(sonPour({ level: 'normal', tone: 'sober' })).toBe('sober');
    // A mourning goes down to discreet: it keeps its sober sound, never the light one
    expect(sonPour({ level: 'discreet', tone: 'sober' })).toBe('sober');
    // A festive moment at night (discreet) takes the discreet sound
    expect(sonPour({ level: 'discreet', tone: 'festive' })).toBe('soft');
    // An alarm keeps the alarm sound, whatever the tone
    expect(sonPour({ level: 'alarm', tone: 'festive' })).toBe('alarm');
    const noTones = { ...PREFS_SONS_DEFAUT, tonsMoments: false };
    expect(sonPour({ level: 'normal', tone: 'festive', prefs: noTones })).toBe('pulse');
  });

  it('follows the chosen sounds', () => {
    const prefs = { discreet: 'none', normal: 'crystal', alarm: 'wake', tonsMoments: true } as const;
    expect(sonPour({ level: 'discreet', prefs })).toBe('none');
    expect(sonPour({ level: 'normal', prefs })).toBe('crystal');
    expect(sonPour({ level: 'alarm', prefs })).toBe('wake');
  });

  it('reads the settings strictly and writes them back', () => {
    expect(prefsSonsDe(null)).toEqual(PREFS_SONS_DEFAUT);
    expect(prefsSonsDe('discreet=none;normal=drop;alarm=march;tones=0')).toEqual({ discreet: 'none', normal: 'drop', alarm: 'march', tonsMoments: false });
    // A sound not allowed for its level keeps the default
    expect(prefsSonsDe('normal=wake;alarm=pulse;discreet=festive')).toEqual(PREFS_SONS_DEFAUT);
    const prefs = { discreet: 'soft', normal: 'crystal', alarm: 'dawn', tonsMoments: true } as const;
    expect(prefsSonsDe(textePrefsSons(prefs))).toEqual(prefs);
  });

  it('gives a channel to every pair, the silent ones reused', () => {
    expect(idCanalSon('alarm', 'wake')).toBe('junix-pulse-sound-alarm-wake-v1');
    expect(idCanalSon('discreet', 'none')).toBe('junix-pulse-level-discreet-v1');
    expect(idCanalSon('normal', 'none')).toBe('junix-pulse-reminders-silent-v1');
    const pairs = canauxSons();
    // Every sound a level can choose, and the tones of the moments
    for (const level of ['discreet', 'normal', 'alarm'] as const) {
      for (const sound of CHOIX_SONS[level]) if (sound !== 'none') expect(pairs).toContainEqual({ level, sound });
    }
    expect(pairs).toContainEqual({ level: 'normal', sound: 'festive' });
    expect(pairs).toContainEqual({ level: 'discreet', sound: 'sober' });
    expect(new Set(pairs.map(pair => idCanalSon(pair.level, pair.sound, pair.insists))).size).toBe(pairs.length);
    // Haute insists at the normal level only, with each of its sounds (sheet 032)
    expect(idCanalSon('normal', 'pulse', true)).toBe('junix-pulse-sound-normal-pulse-insist-v1');
    expect(idCanalSon('alarm', 'wake', true)).toBe('junix-pulse-sound-alarm-wake-v1');
    expect(pairs).toContainEqual({ level: 'normal', sound: 'festive', insists: true });
  });

  it('names each file as Android wants it in res/raw', () => {
    for (const sound of Object.values(SONS)) expect(sound.fichier).toMatch(/^[a-z][a-z0-9_]*$/);
  });

  it('keeps a sound of the phone for the alarms, with the sound of Junix as safety net (sheet 037)', () => {
    const prefs = {
      ...PREFS_SONS_DEFAUT,
      alarm: 'wake' as const,
      sonsTelephone: { alarm: { sorte: 'music' as const, uri: 'content://media/audio/42', name: 'Mon titre; 2|bis' } },
    };
    // Written and read back, even with ";" and "|" in the name
    expect(prefsSonsDe(textePrefsSons(prefs))).toEqual(prefs);
    // An address that is not a content of the phone, or an unknown kind: ignored
    expect(prefsSonsDe('device=music|file%3A%2F%2Fx|a').sonsTelephone?.alarm).toBeUndefined();
    expect(prefsSonsDe('device=video|content%3A%2F%2Fx|a').sonsTelephone?.alarm).toBeUndefined();
    // Only an alarm rings with it, and only with the sound on
    expect(sonTelephonePour({ level: 'alarm', prefs })?.name).toBe('Mon titre; 2|bis');
    expect(sonTelephonePour({ level: 'normal', prefs })).toBeUndefined(); // no music for Normale here
    expect(sonTelephonePour({ level: 'alarm', prefs, sonActif: false })).toBeUndefined();
    // The sound of Junix stays the one of the ordinary notification of an alarm
    expect(sonPour({ level: 'alarm', prefs })).toBe('wake');
  });

  it('gives a music of the phone to each priority, the tones of the moments first (sheet 039)', () => {
    const song = { sorte: 'music' as const, uri: 'content://media/audio/7', name: 'Chanson' };
    const prefs = { ...PREFS_SONS_DEFAUT, sonsTelephone: { normal: song, discreet: song } };
    // The alarm text of sheet 037 still reads ("device" is the alarm)
    expect(prefsSonsDe('device=music|content%3A%2F%2Fa|A').sonsTelephone?.alarm?.name).toBe('A');
    expect(prefsSonsDe(textePrefsSons(prefs))).toEqual(prefs);
    expect(sonTelephonePour({ level: 'normal', prefs })).toEqual(song);
    expect(sonTelephonePour({ level: 'discreet', prefs })).toEqual(song);
    // A birthday keeps Festif, a mourning keeps Sobre
    expect(sonTelephonePour({ level: 'normal', tone: 'festive', prefs })).toBeUndefined();
    expect(sonTelephonePour({ level: 'discreet', tone: 'sober', prefs })).toBeUndefined();
    expect(sonTelephonePour({ level: 'normal', tone: 'festive', prefs: { ...prefs, tonsMoments: false } })).toEqual(song);
    // One channel for each music and level, Haute on its own; a fixed key in the notification
    expect(idCanalTelephone('normal', song)).toMatch(/^junix-pulse-phone-normal-[a-z0-9]+-v1$/);
    expect(idCanalTelephone('normal', song, true)).toMatch(/^junix-pulse-phone-normal-insist-/);
    expect(idCanalTelephone('discreet', song, true)).not.toContain('insist');
    expect(idCanalTelephone('normal', song)).not.toBe(idCanalTelephone('normal', { ...song, uri: 'content://media/audio/8' }));
    expect(cleSonTelephone(song)).toBe(cleSonTelephone({ ...song, name: 'autre nom' }));
  });
});
