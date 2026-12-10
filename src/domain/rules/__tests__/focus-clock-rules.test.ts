import { creerSeanceFocus, demarrerSeanceFocus, recalerSeanceFocus } from '../regles-focus';

const NOW = new Date('2026-06-15T12:00:00.000Z');
const running = () => demarrerSeanceFocus(creerSeanceFocus({ dureeMinutes: 25 }));

describe('syncFocusSessionWithClock', () => {
  it('follows the end time, even after a long time in the background', () => {
    const endsAt = NOW.getTime() + 10 * 60 * 1000;

    const session = recalerSeanceFocus(running(), endsAt, NOW);

    expect(session.etat).toBe('running');
    expect(session.secondesRestantes).toBe(600);
  });

  it('completes the session once the end time has passed', () => {
    const session = recalerSeanceFocus(running(), NOW.getTime() - 5000, NOW);

    expect(session.etat).toBe('completed');
    expect(session.secondesRestantes).toBe(0);
    expect(session.completedAt).toBe(NOW.toISOString());
  });

  it('leaves a paused session alone', () => {
    const paused = { ...running(), etat: 'paused' as const };

    expect(recalerSeanceFocus(paused, NOW.getTime() - 5000, NOW)).toEqual(paused);
  });
});
