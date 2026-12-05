import { MASCOT_MESSAGES } from '../domain/rules/mascot-message-catalog';
import { MASCOT_MESSAGES_EN } from '../domain/rules/mascot-message-catalog-en';
import { SECRETS, secretDu } from '../domain/rules/regles-secrets';

describe('the secrets of Pulse (sheet 046)', () => {
  const startedAt = new Date(2026, 10, 20, 9, 0);
  const at = (day: number) => new Date(2026, 10, day, 18, 0);
  const due = (over: Partial<Parameters<typeof secretDu>[0]> = {}) =>
    secretDu({ vus: new Set(), debutUtilisation: startedAt, dernierJourAstuce: null, dernierJourSecret: null, maintenant: at(24), ...over });

  it('keeps quiet in the first days of use', () => {
    expect(due({ maintenant: at(20) })).toBeNull();
    expect(due({ maintenant: at(22) })).toBeNull();
    expect(due({ maintenant: at(23) })?.id).toBe(SECRETS[0].id);
  });

  it('never comes on the day of another tip', () => {
    expect(due({ dernierJourAstuce: '2026-11-24' })).toBeNull();
    expect(due({ dernierJourAstuce: '2026-11-23' })).not.toBeNull();
  });

  it('tells one at most every three days', () => {
    expect(due({ dernierJourSecret: '2026-11-22' })).toBeNull();
    expect(due({ dernierJourSecret: '2026-11-21' })).not.toBeNull();
  });

  it('tells them in order, each once, then nothing more', () => {
    expect(due({ vus: new Set([SECRETS[0].id]) })?.id).toBe(SECRETS[1].id);
    expect(due({ vus: new Set(SECRETS.map(secret => secret.id)) })).toBeNull();
  });

  it('has each secret in French and in English, kept as a tip', () => {
    for (const secret of SECRETS) {
      expect(secret.id.startsWith('secret:')).toBe(true);
      expect(MASCOT_MESSAGES[secret.message]).toBeDefined();
      expect(MASCOT_MESSAGES_EN[secret.message]).toBeDefined();
    }
  });
});
