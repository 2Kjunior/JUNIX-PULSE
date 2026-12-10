import type { Personne } from '../../entities';
import { finDe, momentDepuisPhrase, lieuDe, prioriteDe, aFaireDepuisPhrase } from '../regles-dictee-formulaire';
import { lienItineraire, lienRechercheCarte } from '../liens-cartes';

/** Monday 23 November 2026, 10:00. */
const now = new Date(2026, 10, 23, 10, 0);
const paul = { id: 'p1', displayName: 'Paul' } as Personne;
const ymd = (date: Date) => [date.getFullYear(), date.getMonth() + 1, date.getDate()];

describe('dictating a todo', () => {
  it('fills "Appeler Paul demain à 18h" and keeps "Appeler Paul" as the title', () => {
    const fill = aFaireDepuisPhrase('Appeler Paul demain à 18h', [paul], now);
    expect(fill).toMatchObject({
      title: 'Appeler Paul',
      jour: '2026-11-24',
      alerte: true,
      horaire: { hour: 18, minute: 0 },
      actionType: 'CALL',
      personId: 'p1',
    });
  });

  it('fills the example of the study: a day, an hour and the highest priority', () => {
    const fill = aFaireDepuisPhrase('Aller à la maison à 18h le lundi 30 novembre, priorité max', [], now);
    expect(fill).toMatchObject({ title: 'Aller à la maison', jour: '2026-11-30', alerte: true, priority: 'URGENT' });
    expect(fill.horaire).toEqual({ hour: 18, minute: 0 });
  });

  it('leaves a thing without a day nor an hour as it is', () => {
    expect(aFaireDepuisPhrase('Acheter du pain', [], now)).toMatchObject({
      title: 'Acheter du pain',
      jour: undefined,
      alerte: false,
      priority: 'NORMAL',
    });
  });

  it('keeps a day said without an hour, without an alert', () => {
    expect(aFaireDepuisPhrase('Réviser le dossier vendredi', [], now)).toMatchObject({
      title: 'Réviser le dossier',
      jour: '2026-11-27',
      alerte: false,
    });
  });

  it('repeats, rings and hears "urgent" in "tous les jours à 8h, urgent"', () => {
    expect(aFaireDepuisPhrase('Prendre mes médicaments tous les jours à 8h, urgent', [], now)).toMatchObject({
      title: 'Prendre mes médicaments',
      alerte: true,
      recurrence: 'DAILY',
      priority: 'URGENT',
    });
  });

  it('reads a deadline, a length, a low priority and a note in one sentence', () => {
    const fill = aFaireDepuisPhrase(
      'Rapport à rendre avant vendredi, ça prend 40 min, pas urgent, note : demander les chiffres à Marc',
      [],
      now
    );
    expect(fill).toMatchObject({
      title: 'Rapport à rendre',
      dueDate: '2026-11-27',
      estimatedMinutes: 45,
      priority: 'LOW',
      notes: 'Demander les chiffres à Marc',
      alerte: false,
      jour: undefined,
    });
  });

  it('rings until confirmed for "insiste", and does not take "ça prend 2h" for an hour', () => {
    expect(aFaireDepuisPhrase('Payer le loyer ce soir, insiste', [], now)).toMatchObject({
      title: 'Payer le loyer',
      alerte: true,
      aConfirmer: true,
    });
    expect(aFaireDepuisPhrase('Ranger le garage, ça prend 2h', [], now)).toMatchObject({ alerte: false, estimatedMinutes: 120 });
  });

  it('keeps a number that is not a date, and ignores "avant de partir"', () => {
    expect(aFaireDepuisPhrase('Acheter 3 baguettes avant de partir', [], now)).toMatchObject({
      title: 'Acheter 3 baguettes avant de partir',
      dueDate: undefined,
    });
  });
});

describe('the priority said', () => {
  it('knows the words for each level, in the right order', () => {
    expect(prioriteDe('situation très très urgente')?.valeur).toBe('URGENT');
    expect(prioriteDe('priorité maximale')?.valeur).toBe('URGENT');
    expect(prioriteDe('assez urgent')?.valeur).toBe('HIGH');
    expect(prioriteDe('c’est important')?.valeur).toBe('HIGH');
    expect(prioriteDe('pas pressé')?.valeur).toBe('LOW');
    expect(prioriteDe('not urgent')?.valeur).toBe('LOW');
    expect(prioriteDe('Acheter du pain')).toBeUndefined();
  });
});

describe('dictating a moment', () => {
  it('finds the title, place, start and end of "Dîner chez Léa samedi à 19h pendant 2h"', () => {
    const fill = momentDepuisPhrase('Dîner chez Léa samedi à 19h pendant 2h', [], now);
    expect(fill.title).toBe('Dîner');
    expect(fill.lieu).toBe('Chez Léa');
    expect([...ymd(fill.debut), fill.debut.getHours()]).toEqual([2026, 11, 28, 19]);
    expect([fill.fin.getHours(), fill.fin.getMinutes()]).toEqual([21, 0]);
  });

  it('reads "à la mairie", "jusqu’à 11h30" and a note', () => {
    const fill = momentDepuisPhrase('Réunion à la mairie demain à 10h jusqu’à 11h30, note : apporter le dossier', [], now);
    expect(fill).toMatchObject({ title: 'Réunion', lieu: 'La mairie', notes: 'Apporter le dossier' });
    expect([fill.debut.getHours(), fill.fin.getHours(), fill.fin.getMinutes()]).toEqual([10, 11, 30]);
  });

  it('lasts one hour without a said end, and keeps the person in the title', () => {
    const fill = momentDepuisPhrase('Anniversaire de Marc le 12 décembre à 20h', [], now);
    expect(fill.title).toBe('Anniversaire de Marc');
    expect(fill.lieu).toBeUndefined();
    expect(fill.fin.getTime() - fill.debut.getTime()).toBe(60 * 60000);
  });

  it('understands English places and lengths', () => {
    expect(lieuDe('Meeting at the office tomorrow at 9am')).toBe('The office');
    expect(lieuDe('Lunch at noon')).toBeUndefined();
    expect(finDe('Meeting for 30 minutes', new Date(2026, 10, 24, 9, 0)).getMinutes()).toBe(30);
    expect(finDe('Party until 11 pm', new Date(2026, 10, 24, 20, 0)).getHours()).toBe(23);
  });

  it('ignores an end before the start, and reads 1h30', () => {
    const start = new Date(2026, 10, 24, 10, 0);
    expect(finDe('Cours jusqu’à 8h', start).getHours()).toBe(11);
    const long = finDe('Cours pendant 1h30', start);
    expect([long.getHours(), long.getMinutes()]).toEqual([11, 30]);
  });
});

describe('Google Maps links', () => {
  it('opens a place, or the route to it', () => {
    expect(lienRechercheCarte(' 12 rue des Lilas ')).toBe('https://www.google.com/maps/search/?api=1&query=12%20rue%20des%20Lilas');
    expect(lienItineraire('Chez Léa')).toBe('https://www.google.com/maps/dir/?api=1&destination=Chez%20L%C3%A9a');
  });
});
