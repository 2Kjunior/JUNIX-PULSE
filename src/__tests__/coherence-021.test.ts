import { NOTIONS_PULSE, DEFINITIONS_NOTIONS } from '../constants/notions-pulse';
import { DISCOVER_CARD_MESSAGES } from '../domain/rules/mascot-guide-rules';
import { ATOUTS_ACCUEIL } from '../constants/atouts-accueil';
import { MASCOT_MESSAGES } from '../domain/rules/mascot-message-catalog';
import { MASCOT_MESSAGES_EN } from '../domain/rules/mascot-message-catalog-en';
import { translate } from '../i18n/translate';

describe('the five things of Junix Pulse (study 001, 15.1; sheet 021)', () => {
  it('lists them in the order the user learns them', () => {
    expect(NOTIONS_PULSE).toEqual(['task', 'reminder', 'moment', 'habit', 'goal']);
  });

  // The 2nd onboarding screen shows the four flagship features now (sheet 044)
  it('gives the mascot one sentence per card of the 2nd onboarding screen', () => {
    expect(DISCOVER_CARD_MESSAGES).toHaveLength(ATOUTS_ACCUEIL.length);
    for (const message of DISCOVER_CARD_MESSAGES) {
      expect(MASCOT_MESSAGES[message.id]).toBeDefined();
      expect(MASCOT_MESSAGES_EN[message.id]).toBeDefined();
    }
  });

  it('names them with the words used everywhere else, in both languages', () => {
    const titles = (lang: 'fr' | 'en') => NOTIONS_PULSE.map(c => translate(lang, DEFINITIONS_NOTIONS[c].cleTitre));
    expect(titles('fr')).toEqual(['À faire', 'Rappel', 'Moment', 'Habitude', 'Objectif']);
    expect(titles('en')).toEqual(['To do', 'Reminder', 'Moment', 'Habit', 'Goal']);
    for (const c of NOTIONS_PULSE) {
      for (const lang of ['fr', 'en'] as const) {
        expect(translate(lang, DEFINITIONS_NOTIONS[c].cleDescription).length).toBeGreaterThan(0);
        expect(translate(lang, DEFINITIONS_NOTIONS[c].cleExemple).length).toBeGreaterThan(0);
      }
    }
  });

  it('no longer speaks of the circle of a task, nor of events, in its bubbles', () => {
    const texts = JSON.stringify([MASCOT_MESSAGES.TIP_TASKS, MASCOT_MESSAGES.TOUR_QUICK_ADD, MASCOT_MESSAGES.TOUR_PILLARS]);
    expect(texts).not.toMatch(/cercle|événement/);
  });
});
