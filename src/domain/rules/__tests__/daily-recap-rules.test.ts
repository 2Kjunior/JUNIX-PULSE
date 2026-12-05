import { ReglagesBilan, bilansPrevus } from '../regles-bilans';

const settings = (overrides: Partial<ReglagesBilan> = {}): ReglagesBilan => ({
  onboardingCompleted: true,
  notificationsEnabled: true,
  mascotPresence: 'full',
  mascotBriefings: true,
  mascotAddress: 'tu',
  morningBriefingHour: 7,
  endOfDayHour: 21,
  ...overrides,
});

describe('plannedDailyRecaps', () => {
  it('plans the morning summary and the evening review at the chosen hours', () => {
    expect(bilansPrevus(settings()).map(({ sorte, heure }) => ({ kind: sorte, hour: heure }))).toEqual([
      { kind: 'MORNING_SUMMARY', hour: 7 },
      { kind: 'EVENING_REVIEW', hour: 21 },
    ]);
  });

  it.each<[string, Partial<ReglagesBilan>]>([
    ['the onboarding is not finished', { onboardingCompleted: false }],
    ['notifications are off', { notificationsEnabled: false }],
    ['the mascot is off', { mascotPresence: 'off' }],
    ['the briefings are off', { mascotBriefings: false }],
  ])('plans nothing when %s', (_label, overrides) => {
    expect(bilansPrevus(settings(overrides))).toEqual([]);
  });

  it('follows the chosen form of address', () => {
    expect(bilansPrevus(settings())[0].title).toBe('Ton résumé du matin');
    expect(bilansPrevus(settings({ mascotAddress: 'vous' }))[0].title).toBe('Votre résumé du matin');
  });
});
