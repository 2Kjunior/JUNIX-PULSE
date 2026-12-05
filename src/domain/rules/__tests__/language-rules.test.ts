import {
  REGLAGE_LANGUE_DEFAUT,
  LANGUE_DE_SECOURS,
  estReglageLangue,
  langueDuTelephone,
  codeLanguePrincipal,
  langueAffichee,
} from '../regles-langue';

describe('primaryLanguageSubtag', () => {
  it('reads the language of a tag, whatever the region or the separator', () => {
    expect(codeLanguePrincipal('fr')).toBe('fr');
    expect(codeLanguePrincipal('fr-FR')).toBe('fr');
    expect(codeLanguePrincipal('fr_CI')).toBe('fr');
    expect(codeLanguePrincipal('EN-us')).toBe('en');
    expect(codeLanguePrincipal('  en-GB ')).toBe('en');
    expect(codeLanguePrincipal('fil-PH')).toBe('fil');
  });

  it('reads nothing from an empty or malformed tag', () => {
    for (const tag of ['', '   ', '-', '12', null, undefined]) expect(codeLanguePrincipal(tag)).toBeNull();
  });
});

describe('languageFromDevice', () => {
  it('takes the first of the preferred languages that the app has', () => {
    expect(langueDuTelephone(['fr-FR', 'en-US'])).toBe('fr');
    expect(langueDuTelephone(['en-US', 'fr-FR'])).toBe('en');
    expect(langueDuTelephone(['es-ES', 'fr-FR'])).toBe('fr');
    expect(langueDuTelephone(['de-DE', 'ar', 'en-GB'])).toBe('en');
  });

  it('falls back to English when the phone speaks none of them', () => {
    expect(langueDuTelephone(['es-ES', 'de-DE'])).toBe(LANGUE_DE_SECOURS);
    expect(langueDuTelephone([])).toBe('en');
    expect(langueDuTelephone([null, undefined, ''])).toBe('en');
  });
});

describe('resolveLanguage', () => {
  it('follows the phone on auto', () => {
    expect(langueAffichee('auto', ['fr-CI'])).toBe('fr');
    expect(langueAffichee('auto', ['en-US'])).toBe('en');
    expect(langueAffichee('auto', ['ja-JP'])).toBe('en');
  });

  it('keeps the language that was picked, whatever the phone says', () => {
    expect(langueAffichee('fr', ['en-US'])).toBe('fr');
    expect(langueAffichee('en', ['fr-FR'])).toBe('en');
  });
});

describe('isLanguageSetting', () => {
  it('accepts the three choices and nothing else', () => {
    for (const value of ['auto', 'fr', 'en']) expect(estReglageLangue(value)).toBe(true);
    for (const value of ['es', '', 'FR', null, undefined, 3]) expect(estReglageLangue(value)).toBe(false);
  });

  it('starts on auto', () => {
    expect(REGLAGE_LANGUE_DEFAUT).toBe('auto');
  });
});
