import { ecartChoisi, instantEtape, joursDuMoment, pendantLeMoment } from '../regles-heure-etape';

const moment = { startAt: new Date(2027, 0, 9, 19, 0).toISOString(), endAt: new Date(2027, 0, 9, 23, 0).toISOString() };
const jour = new Date(2027, 0, 9);

describe("l'heure d'une étape (fiche 069)", () => {
  it('donne la veille à 18 h, une heure avant et le début', () => {
    expect(instantEtape({ mode: 'veille' }, moment)).toEqual(new Date(2027, 0, 8, 18, 0));
    expect(instantEtape({ mode: 'heureAvant' }, moment)).toEqual(new Date(2027, 0, 9, 18, 0));
    expect(instantEtape({ mode: 'debut' }, moment)).toEqual(new Date(2027, 0, 9, 19, 0));
  });

  it('refuse une heure après la fin, garde la fin permise et accepte avant le début', () => {
    expect(ecartChoisi('23:30', jour, moment)).toEqual({ erreur: 'tropTard' });
    expect(ecartChoisi('23:00', jour, moment)).toEqual({ ecart: 240 });
    expect(ecartChoisi('17h00', jour, moment)).toEqual({ ecart: -120 });
    expect(ecartChoisi('25:00', jour, moment)).toEqual({ erreur: 'illisible' });
    expect(ecartChoisi('bientôt', jour, moment)).toEqual({ erreur: 'illisible' });
  });

  it('suit le moment déplacé et se cale sur la fin du moment raccourci', () => {
    const court = { startAt: new Date(2027, 0, 10, 20, 0).toISOString(), endAt: new Date(2027, 0, 10, 21, 0).toISOString() };
    expect(instantEtape({ mode: 'choisie', ecart: 30 }, court)).toEqual(new Date(2027, 0, 10, 20, 30));
    expect(instantEtape({ mode: 'choisie', ecart: 180 }, court)).toEqual(new Date(2027, 0, 10, 21, 0));
  });

  it('dit ce qui est pendant le moment et liste ses jours', () => {
    expect(pendantLeMoment(new Date(2027, 0, 9, 23, 0), moment)).toBe(true);
    expect(pendantLeMoment(new Date(2027, 0, 9, 18, 59), moment)).toBe(false);
    expect(joursDuMoment(moment)).toEqual([jour]);
    expect(joursDuMoment({ ...moment, endAt: new Date(2027, 0, 11, 12, 0).toISOString() })).toHaveLength(3);
  });
});
