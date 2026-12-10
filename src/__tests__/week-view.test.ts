import {
  ZOOM_SEMAINE_DEFAUT,
  ZOOM_SEMAINE_ENTIERE,
  NIVEAUX_ZOOM_SEMAINE,
  bornerZoom,
  cibleDefilement,
  elementsBandeSemaine,
  taillesSemaine,
  zoomApresPincement,
} from '../domain/rules/regles-vue-semaine';

describe('the Week view (sheet 047)', () => {
  it('opens at the size of before, and « Semaine entière » fits the 7 days', () => {
    expect(taillesSemaine(ZOOM_SEMAINE_DEFAUT, 300)).toEqual({ largeurJour: 128, hauteurHeure: 88 });
    expect(taillesSemaine(ZOOM_SEMAINE_ENTIERE, 280).largeurJour).toBe(40);
    // Never thinner than a finger's tip, even on a narrow screen
    expect(taillesSemaine(ZOOM_SEMAINE_ENTIERE, 100).largeurJour).toBe(32);
  });

  it('zooms one level per pinch, within its bounds', () => {
    expect(zoomApresPincement(2, 1.4)).toBe(3);
    expect(zoomApresPincement(2, 0.6)).toBe(1);
    expect(zoomApresPincement(2, 1.05)).toBe(2);
    expect(zoomApresPincement(NIVEAUX_ZOOM_SEMAINE.length - 1, 2)).toBe(NIVEAUX_ZOOM_SEMAINE.length - 1);
    expect(zoomApresPincement(0, 0.5)).toBe(0);
    expect(bornerZoom(-3)).toBe(0);
  });

  it('brings a day and a time into view, without going past the edges', () => {
    const base = { heureDebut: 7, largeurJour: 128, hauteurHeure: 88, heuresTotal: 15, visible: { width: 280, height: 440 } };
    // Friday 18:00: the day centred, the hour a third down
    expect(cibleDefilement({ ...base, indexJour: 4, minutes: 18 * 60 })).toEqual({ x: 436, y: 821 });
    // Monday 7:00: at the very start
    expect(cibleDefilement({ ...base, indexJour: 0, minutes: 7 * 60 })).toEqual({ x: 0, y: 0 });
    // Sunday 23:00: at the very end
    expect(cibleDefilement({ ...base, indexJour: 6, minutes: 23 * 60 })).toEqual({ x: 7 * 128 - 280, y: 15 * 88 - 440 });
  });

  it('lists the band in week order, and in the current week only what is still to come', () => {
    const items = [
      { id: 'sat', label: 'Tâche du soir', indexJour: 5, minutes: 20 * 60, startTime: '20:00' },
      { id: 'mon', label: 'Réunion', indexJour: 0, minutes: 9 * 60, startTime: '09:00' },
      { id: 'thuLate', label: 'Appeler Zoé', indexJour: 3, minutes: 19 * 60, startTime: '19:00' },
      { id: 'thuEarly', label: 'Déjeuner', indexJour: 3, minutes: 12 * 60, startTime: '12:00' },
    ];
    expect(elementsBandeSemaine(items, { indexAujourdhui: null, minutesMaintenant: 0 }).map(i => i.id)).toEqual(['mon', 'thuEarly', 'thuLate', 'sat']);
    // Thursday 18:30: Monday and lunch are behind
    expect(elementsBandeSemaine(items, { indexAujourdhui: 3, minutesMaintenant: 18 * 60 + 30 }).map(i => i.id)).toEqual(['thuLate', 'sat']);
    expect(elementsBandeSemaine(items, { indexAujourdhui: null, minutesMaintenant: 0, limite: 2 })).toHaveLength(2);
  });

  it("garde ce qu'on donne en plus à un élément, comme sa sorte (fiche 059)", () => {
    const items = [
      { id: 'cloche', label: 'Appeler Zoé', indexJour: 1, minutes: 18 * 60, startTime: '18:00', rappel: true },
      { id: 'moment', label: 'Réunion', indexJour: 0, minutes: 9 * 60, startTime: '09:00', rappel: false },
    ];
    expect(elementsBandeSemaine(items, { indexAujourdhui: null, minutesMaintenant: 0 }).map(i => [i.id, i.rappel])).toEqual([
      ['moment', false],
      ['cloche', true],
    ]);
  });
});
