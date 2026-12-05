import { ASTUCES_GESTES, astuceGesteDue, jourAstuce } from '../regles-astuces-gestes';
import { MASCOT_MESSAGES } from '../mascot-message-catalog';
import { MASCOT_MESSAGES_EN } from '../mascot-message-catalog-en';

const NOW = new Date('2026-11-24T15:00:00');
const swipe = ASTUCES_GESTES.swipe;

describe('the gesture tips (study 001, 12.3; sheet 024)', () => {
  it('waits for a list of at least two cards', () => {
    expect(astuceGesteDue({ astuce: swipe, nombreCartes: 1, vue: false, dernierJourAstuce: null, maintenant: NOW })).toBe(false);
    expect(astuceGesteDue({ astuce: swipe, nombreCartes: 2, vue: false, dernierJourAstuce: null, maintenant: NOW })).toBe(true);
  });

  it('is given once', () => {
    expect(astuceGesteDue({ astuce: swipe, nombreCartes: 5, vue: true, dernierJourAstuce: null, maintenant: NOW })).toBe(false);
  });

  it('never on a day another tip was given', () => {
    expect(astuceGesteDue({ astuce: swipe, nombreCartes: 5, vue: false, dernierJourAstuce: '2026-11-24', maintenant: NOW })).toBe(false);
    expect(astuceGesteDue({ astuce: swipe, nombreCartes: 5, vue: false, dernierJourAstuce: '2026-11-23', maintenant: NOW })).toBe(true);
  });

  it('reads the day on the phone clock', () => {
    expect(jourAstuce(new Date('2026-01-05T23:30:00'))).toBe('2026-01-05');
  });

  it('has a sentence of Pulse in both languages for every tip', () => {
    for (const tip of Object.values(ASTUCES_GESTES)) {
      expect(MASCOT_MESSAGES[tip.message]).toBeDefined();
      expect(MASCOT_MESSAGES_EN[tip.message]).toBeDefined();
    }
  });
});
