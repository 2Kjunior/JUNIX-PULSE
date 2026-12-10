import {
  bornerColonne,
  colonnesPourDecalage,
  pointsJour,
  jourDeCle,
  heuresJour,
  cleJour,
  joursEntre,
  heuresLibres,
  disposerJour,
  minutesCarteMin,
  minutesPourDecalage,
  grilleMois,
  plageGrilleMois,
  bandeMois,
  plageDeplacee,
  debutDeplace,
  memeJourDansMois,
  recurrenceDecalee,
  calerMinutes,
} from '../regles-deplacement-planning';

describe('planning-move-rules (sheet 026)', () => {
  it('lands on a quarter of an hour', () => {
    expect(calerMinutes(7)).toBe(0);
    expect(calerMinutes(8)).toBe(15);
    expect(calerMinutes(-7)).toBe(0);
    expect(calerMinutes(-8)).toBe(-15);
    expect(calerMinutes(52)).toBe(45);
  });

  it('turns a finger move into minutes and columns', () => {
    expect(minutesPourDecalage(64, 64)).toBe(60);
    expect(minutesPourDecalage(20, 64)).toBe(15);
    expect(minutesPourDecalage(-33, 64)).toBe(-30);
    expect(minutesPourDecalage(10, 0)).toBe(0);
    expect(colonnesPourDecalage(40, 84)).toBe(0);
    expect(colonnesPourDecalage(43, 84)).toBe(1);
    expect(colonnesPourDecalage(-170, 84)).toBe(-2);
    expect(bornerColonne(9)).toBe(6);
    expect(bornerColonne(-1)).toBe(0);
  });

  it('moves a start and keeps the length of a moment', () => {
    const start = new Date(2026, 10, 24, 18, 50);
    expect(debutDeplace(start, 15, 0)).toEqual(new Date(2026, 10, 24, 19, 0));
    expect(debutDeplace(new Date(2026, 10, 24, 19, 0), 15, 2)).toEqual(new Date(2026, 10, 26, 19, 15));
    const range = plageDeplacee(new Date(2026, 10, 24, 9, 0), new Date(2026, 10, 24, 10, 30), 60, -1);
    expect(range.debut).toEqual(new Date(2026, 10, 23, 10, 0));
    expect(range.fin).toEqual(new Date(2026, 10, 23, 11, 30));
  });

  it('reads and writes days', () => {
    expect(cleJour(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
    expect(jourDeCle('2026-01-05')).toEqual(new Date(2026, 0, 5));
    expect(joursEntre(new Date(2026, 2, 28, 22), new Date(2026, 2, 30, 1))).toBe(2);
  });

  it('makes a repeat follow its card to another day', () => {
    const monday = new Date(2026, 10, 23, 9);
    const tuesday = new Date(2026, 10, 24, 9);
    expect(recurrenceDecalee({ type: 'WEEKLY', interval: 1, daysOfWeek: [1] }, monday, tuesday)).toEqual({
      type: 'WEEKLY',
      interval: 1,
      daysOfWeek: [2],
    });
    expect(recurrenceDecalee({ type: 'WEEKLY', interval: 1, daysOfWeek: [1, 6] }, monday, tuesday)?.daysOfWeek).toEqual([0, 2]);
    expect(recurrenceDecalee({ type: 'WEEKLY', interval: 1, daysOfWeek: [1] }, monday, new Date(2026, 10, 30))).toBeNull();
    expect(recurrenceDecalee({ type: 'MONTHLY', interval: 1, dayOfMonth: 23 }, monday, tuesday)).toEqual({
      type: 'MONTHLY',
      interval: 1,
      dayOfMonth: 24,
    });
    expect(recurrenceDecalee({ type: 'DAILY', interval: 1 }, monday, tuesday)).toBeNull();
    // A new rule never keeps the id of the old one (it would replace the new id when saved)
    expect(recurrenceDecalee({ id: 'old', type: 'WEEKLY', interval: 1, daysOfWeek: [1] }, monday, tuesday)).not.toHaveProperty('id');
    expect(recurrenceDecalee({ type: 'WEEKLY', interval: 1, daysOfWeek: [1] }, monday, monday)).toBeNull();
  });

  it('draws a month on six weeks, Monday first', () => {
    const days = grilleMois(new Date(2026, 10, 24)); // November 2026 starts on a Sunday
    expect(days).toHaveLength(42);
    expect(days[0]).toEqual(new Date(2026, 9, 26));
    expect(days[6]).toEqual(new Date(2026, 10, 1));
    expect(plageGrilleMois(new Date(2026, 10, 1))).toEqual({ depuis: '2026-10-26', jusqua: '2026-12-06' });
  });

  it('gives three dots and the rest as a number', () => {
    expect(pointsJour(['a', 'b', 'c', 'd', 'e'])).toEqual({ points: ['a', 'b', 'c'], enPlus: 2 });
    expect(pointsJour(['a'])).toEqual({ points: ['a'], enPlus: 0 });
  });

  it('widens the day for an early or a late card', () => {
    expect(heuresJour([])).toEqual({ premier: 7, dernier: 22 });
    expect(heuresJour([{ startMin: 6 * 60 + 30, endMin: 23 * 60 + 10 }])).toEqual({ premier: 6, dernier: 24 });
  });

  it('places the cards of a day side by side when they meet', () => {
    const boxes = disposerJour(
      [
        { id: 'a', startMin: 9 * 60, endMin: 10 * 60 },
        { id: 'b', startMin: 9 * 60 + 30, endMin: 11 * 60 },
        { id: 'c', startMin: 12 * 60, endMin: 12 * 60 },
      ],
      7,
      64
    );
    const byId = Object.fromEntries(boxes.map(box => [box.id, box]));
    expect(byId.a).toMatchObject({ top: 128, colonne: 0, colonnes: 2 });
    expect(byId.b).toMatchObject({ colonne: 1, colonnes: 2 });
    expect(byId.c).toMatchObject({ top: 320, colonne: 0, colonnes: 1, height: 46 });
  });

  it('keeps every card as tall as a finger, and finds the free hours (sheet 027)', () => {
    expect(minutesCarteMin(96)).toBe(30);
    expect(minutesCarteMin(64)).toBe(45);
    // Two reminders 15 minutes apart meet on the screen: side by side
    const boxes = disposerJour([{ id: 'a', startMin: 600, endMin: 600 }, { id: 'b', startMin: 615, endMin: 615 }], 7, 96);
    expect(boxes.map(b => b.colonnes)).toEqual([2, 2]);
    expect(boxes[0].height).toBe(46);
    expect(heuresLibres([{ startMin: 9 * 60 + 45, endMin: 9 * 60 + 45 }], 8, 12, 96)).toEqual([8, 11]);
  });

  it('lists the months around and keeps a day inside a shorter month', () => {
    const strip = bandeMois(new Date(2026, 10, 24), 1, 2);
    expect(strip).toEqual([new Date(2026, 9, 1), new Date(2026, 10, 1), new Date(2026, 11, 1), new Date(2027, 0, 1)]);
    expect(memeJourDansMois(new Date(2027, 0, 31), new Date(2027, 1, 1))).toEqual(new Date(2027, 1, 28));
  });
});
