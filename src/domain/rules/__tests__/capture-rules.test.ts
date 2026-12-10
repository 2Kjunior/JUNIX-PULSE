/**
 * Tests unitaires pour le parseur de Capture Rapide (DEF-10).
 *
 * Prouve la resolution des 4 defauts majeurs de parsing :
 * 1. "apres-demain" n'est plus ecrase par "demain"
 * 2. Une heure explicite (ex: 19h) n'est plus ecrasee par "ce soir"
 * 3. La presence de la lettre "h" dans un mot ("chez") avec un chiffre ("2") ne cree plus de fausse heure
 * 4. La recherche de contact utilise des frontieres de mots ("Marc" ne matche plus "Marcher")
 */

import { lireCapture } from '../regles-capture';
import { Personne } from '../../entities';

const FIXED_NOW = new Date('2025-06-15T10:00:00.000Z'); // Dimanche 15 Juin 2025

const SAMPLE_PERSONS: Personne[] = [
  {
    id: 'p-1',
    displayName: 'Marc Dupont',
    forgottenThresholdDays: 30,
    importedFromContacts: false,
    createdAt: '2025-01-01T00:00:00.000Z',
    updatedAt: '2025-01-01T00:00:00.000Z',
  },
  {
    id: 'p-2',
    displayName: 'Aline Martin',
    forgottenThresholdDays: 30,
    importedFromContacts: false,
    createdAt: '2025-01-01T00:00:00.000Z',
    updatedAt: '2025-01-01T00:00:00.000Z',
  },
];

describe('parseQuickCapture (DEF-10)', () => {
  // ─── 1. Ordre d'evaluation des dates ───────────────────────────────────────
  describe('Resolution des dates (apres-demain vs demain)', () => {
    it('DEF-10 : "apres-demain" planifie a J+2 et non a demain (J+1)', () => {
      const result = lireCapture('Appeler Thomas apres-demain', [], FIXED_NOW);
      // Dimanche 15 + 2 = Mardi 17 Juin
      expect(result.dateVisee.getDate()).toBe(17);
    });

    it('DEF-10 : "apres demain" avec espace planifie egalement a J+2', () => {
      const result = lireCapture('Appeler Thomas apres demain', [], FIXED_NOW);
      expect(result.dateVisee.getDate()).toBe(17);
    });

    it('"demain" planifie bien a J+1', () => {
      const result = lireCapture('Appeler Thomas demain', [], FIXED_NOW);
      // Dimanche 15 + 1 = Lundi 16 Juin
      expect(result.dateVisee.getDate()).toBe(16);
    });

    it('"aujourd\'hui" conserve le jour meme', () => {
      const result = lireCapture("Faire les courses aujourd'hui", [], FIXED_NOW);
      expect(result.dateVisee.getDate()).toBe(15);
    });

    it('nom de jour de semaine explicite (ex: "mardi") projette au prochain mardi', () => {
      const result = lireCapture('Rdv dentiste mardi', [], FIXED_NOW);
      // Dimanche 15 Juin -> prochain Mardi = 17 Juin
      expect(result.dateVisee.getDate()).toBe(17);
    });
  });

  // ─── 2. Priorite de l'heure explicite sur les raccourcis flous ────────────
  describe('Priorite de l heure explicite (DEF-10)', () => {
    it('DEF-10 : "ce soir a 19h" retient 19:00 et n ecrase PAS avec 20:30', () => {
      const result = lireCapture('Cinema ce soir a 19h', [], FIXED_NOW);
      expect(result.heureVisee).toBe('19:00');
    });

    it('DEF-10 : "ce soir a 19h30" retient 19:30', () => {
      const result = lireCapture('Diner ce soir a 19h30', [], FIXED_NOW);
      expect(result.heureVisee).toBe('19:30');
    });

    it('DEF-10 : "ce matin a 10:15" retient 10:15 et n ecrase PAS avec 08:30', () => {
      const result = lireCapture('Reunion ce matin a 10:15', [], FIXED_NOW);
      expect(result.heureVisee).toBe('10:15');
    });

    it('"ce soir" sans heure explicite utilise le raccourci 20:30', () => {
      const result = lireCapture('Lire un livre ce soir', [], FIXED_NOW);
      expect(result.heureVisee).toBe('20:30');
    });

    it('"midi" sans heure explicite utilise 12:00', () => {
      const result = lireCapture('Dejeuner avec Paul midi', [], FIXED_NOW);
      expect(result.heureVisee).toBe('12:00');
    });

    it('"matin" sans heure explicite utilise 08:30', () => {
      const result = lireCapture('Courir demain matin', [], FIXED_NOW);
      expect(result.heureVisee).toBe('08:30');
    });
  });

  // ─── 3. Faux positifs sur mots contenant 'h' ──────────────────────────────
  describe('Evitement des faux positifs horaires (DEF-10)', () => {
    it('DEF-10 : "Diner chez Paul 2 personnes" ne cree PAS une fausse heure a 02:00', () => {
      const result = lireCapture('Diner chez Paul 2 personnes', [], FIXED_NOW);
      // "chez" a un "h" et il y a un "2", mais ce n'est pas "2h" !
      // Doit conserver l'heure par defaut pour un diner (ou defaut 09:00 car "diner" est une action MEET)
      expect(result.heureVisee).not.toBe('02:00');
      expect(result.actionType).toBe('MEET');
    });

    it('DEF-10 : "Acheter 3 theoriques" ne cree pas une fausse heure a 03:00', () => {
      const result = lireCapture('Acheter 3 livres theoriques', [], FIXED_NOW);
      expect(result.heureVisee).not.toBe('03:00');
    });

    it('"14h" ou "14h00" est bien reconnu', () => {
      const result = lireCapture('Appel a 14h', [], FIXED_NOW);
      expect(result.heureVisee).toBe('14:00');
    });

    it('"14:45" est bien reconnu', () => {
      const result = lireCapture('Train a 14:45', [], FIXED_NOW);
      expect(result.heureVisee).toBe('14:45');
    });
  });

  // ─── 4. Recherche de contacts avec frontieres de mots ───────────────────────
  describe('Frontieres de mots pour les contacts (DEF-10)', () => {
    it('DEF-10 : "Marcher 30 minutes" ne selectionne PAS le contact "Marc Dupont"', () => {
      const result = lireCapture('Marcher 30 minutes', SAMPLE_PERSONS, FIXED_NOW);
      expect(result.personneVisee).toBeUndefined();
    });

    it('DEF-10 : "Alimenter le compte" ne selectionne PAS le contact "Aline Martin"', () => {
      const result = lireCapture('Alimenter le compte bancaire', SAMPLE_PERSONS, FIXED_NOW);
      expect(result.personneVisee).toBeUndefined();
    });

    it('reconnaît le contact "Marc" quand le mot est entier', () => {
      const result = lireCapture('Appeler Marc ce soir', SAMPLE_PERSONS, FIXED_NOW);
      expect(result.personneVisee).toBeDefined();
      expect(result.personneVisee?.displayName).toBe('Marc Dupont');
    });

    it('reconnaît le contact sur son nom complet "Aline Martin"', () => {
      const result = lireCapture('Email a Aline Martin', SAMPLE_PERSONS, FIXED_NOW);
      expect(result.personneVisee).toBeDefined();
      expect(result.personneVisee?.displayName).toBe('Aline Martin');
    });
  });

  // ─── 5. Actions & Priorites ────────────────────────────────────────────────
  describe('Actions et priorite', () => {
    it('detecte l action CALL', () => {
      expect(lireCapture('Appeler Marie').actionType).toBe('CALL');
      expect(lireCapture('Coup de fil a Papa').actionType).toBe('CALL');
    });

    it('detecte l action MESSAGE', () => {
      expect(lireCapture('SMS a Paul').actionType).toBe('MESSAGE');
      expect(lireCapture('Whatsapp a Julie').actionType).toBe('MESSAGE');
    });

    it('detecte l action EMAIL', () => {
      expect(lireCapture('Envoyer un mail pour le devis').actionType).toBe('EMAIL');
    });

    it('detecte l action TASK', () => {
      expect(lireCapture('Acheter du pain').actionType).toBe('TASK');
      expect(lireCapture('Payer la facture').actionType).toBe('TASK');
    });

    it('detecte la priorite URGENT', () => {
      expect(lireCapture('Payer le loyer urgent').priority).toBe('URGENT');
      expect(lireCapture('Rappel critique').priority).toBe('URGENT');
      expect(lireCapture('Faire les courses').priority).toBe('NORMAL');
    });
  });

  // ─── 6. Accents et heures passées ──────────────────────────────────────────
  describe('Mots accentués et heure deja passee', () => {
    const accented: Personne[] = [
      { ...SAMPLE_PERSONS[0], id: 'p-3', displayName: 'André Leroy' },
      { ...SAMPLE_PERSONS[0], id: 'p-4', displayName: 'Zoé' },
    ];
    // Mardi 17 juin 2025, 15:00 heure locale
    const afternoon = new Date(2025, 5, 17, 15, 0, 0);

    it('reconnait les mots qui commencent ou finissent par un accent', () => {
      expect(lireCapture('Café avec Julie', [], afternoon).actionType).toBe('MEET');
      expect(lireCapture('Écrire un message', [], afternoon).actionType).toBe('MESSAGE');
      expect(lireCapture('Appeler André demain', accented, afternoon).personneVisee?.id).toBe('p-3');
      expect(lireCapture('Voir Zoé', accented, afternoon).personneVisee?.id).toBe('p-4');
      expect(lireCapture('Voir Zoélie', accented, afternoon).personneVisee).toBeUndefined();
    });

    it('distingue "après-midi" de "midi"', () => {
      expect(lireCapture('Courses demain après-midi', [], afternoon).heureVisee).toBe('15:00');
      expect(lireCapture('Déjeuner demain midi', [], afternoon).heureVisee).toBe('12:00');
    });

    it('passe au lendemain quand aucun jour n est donne et que l heure est passee', () => {
      const result = lireCapture('Appeler Marie', [], afternoon);
      expect(result.heureVisee).toBe('09:00');
      expect(result.dateVisee.getDate()).toBe(18);
      expect(lireCapture('Appeler Marie à 18h', [], afternoon).dateVisee.getDate()).toBe(17);
    });

    it('fait une tache du jour d une chose a faire sans heure', () => {
      const result = lireCapture('Acheter du pain', [], afternoon);
      expect(result.sorte).toBe('task');
      expect(result.dateVisee.getDate()).toBe(17);
      expect(lireCapture('Acheter du pain à 18h', [], afternoon).sorte).toBe('reminder');
      expect(lireCapture('Appeler Marie', [], afternoon).sorte).toBe('reminder');
    });

    it('garde le jour donne explicitement, meme passe', () => {
      expect(lireCapture("Aujourd'hui à 9h", [], afternoon).dateVisee.getDate()).toBe(17);
    });
  });

  // ─── 7. Formules relatives, dates, répétitions, anglais ────────────────────
  describe('Formules relatives et dates du calendrier', () => {
    // Mardi 17 juin 2025, 15:00 heure locale
    const now = new Date(2025, 5, 17, 15, 0, 0);
    const day = (text: string, language: 'fr' | 'en' = 'fr') => lireCapture(text, [], now, language);

    it('comprend "dans 2 heures" et "dans 30 minutes" sans lire une heure du jour', () => {
      expect(day('Appeler Marie dans 2 heures').heureVisee).toBe('17:00');
      expect(day('Appeler Marie dans 2h').heureVisee).toBe('17:00');
      expect(day('Sortir le linge dans 30 min').heureVisee).toBe('15:30');
      expect(day('Appeler Marie dans une heure').heureVisee).toBe('16:00');
    });

    it('comprend "dans 3 jours", "la semaine prochaine" et "le mois prochain"', () => {
      expect(day('Rappeler le garage dans 3 jours').dateVisee.getDate()).toBe(20);
      expect(day('Réunion la semaine prochaine').dateVisee.getDate()).toBe(23); // lundi suivant
      expect(day('Payer le loyer le mois prochain').dateVisee.getMonth()).toBe(6);
    });

    it('comprend "le 12", "12/11" et "12 novembre"', () => {
      const the12 = day('Dentiste le 12 à 10h').dateVisee;
      expect([the12.getDate(), the12.getMonth()]).toEqual([12, 6]); // le 12 juin est passé
      const numeric = day('Anniversaire 12/11').dateVisee;
      expect([numeric.getDate(), numeric.getMonth()]).toEqual([12, 10]);
      const named = day('Vaccin 3 novembre').dateVisee;
      expect([named.getDate(), named.getMonth()]).toEqual([3, 10]);
      expect(day('Vaccin 3 mars').dateVisee.getFullYear()).toBe(2026);
    });

    it('lit "11/12" mois d abord en anglais', () => {
      const date = day('Dentist 11/12', 'en').dateVisee;
      expect([date.getDate(), date.getMonth()]).toEqual([12, 10]);
    });
  });

  describe('Repetitions', () => {
    const now = new Date(2025, 5, 17, 15, 0, 0); // mardi

    it('comprend "tous les jours" et "tous les 3 jours"', () => {
      expect(lireCapture('Prendre mes vitamines tous les jours à 8h', [], now).recurrence).toEqual({
        type: 'DAILY',
        interval: 1,
      });
      expect(lireCapture('Arroser tous les 3 jours', [], now).recurrence).toEqual({ type: 'DAILY', interval: 3 });
    });

    it('comprend "tous les lundis et jeudis" et commence au premier de ces jours', () => {
      const result = lireCapture('Sport tous les lundis et jeudis à 18h', [], now);
      expect(result.recurrence).toEqual({ type: 'WEEKLY', interval: 1, daysOfWeek: [1, 4] });
      expect(result.dateVisee.getDay()).toBe(4);
      expect(result.sorte).toBe('reminder');
    });

    it('comprend "chaque mois" et "every week"', () => {
      expect(lireCapture('Payer le loyer chaque mois le 5', [], now).recurrence).toEqual({
        type: 'MONTHLY',
        interval: 1,
        dayOfMonth: 5,
      });
      expect(lireCapture('Call mom every week on sunday', [], now, 'en').recurrence?.type).toBe('WEEKLY');
    });
  });

  describe('Anglais', () => {
    const now = new Date(2025, 5, 17, 15, 0, 0);
    const en = (text: string) => lireCapture(text, SAMPLE_PERSONS, now, 'en');

    it('comprend les actions, les jours et les heures', () => {
      const call = en('Call Marc tomorrow at 6pm');
      expect(call.actionType).toBe('CALL');
      expect(call.personneVisee?.displayName).toBe('Marc Dupont');
      expect(call.dateVisee.getDate()).toBe(18);
      expect(call.heureVisee).toBe('18:00');
      expect(en('Lunch with Aline on friday at noon').heureVisee).toBe('12:00');
      expect(en('Lunch with Aline on friday').dateVisee.getDay()).toBe(5);
      expect(en('Email the quote tonight').heureVisee).toBe('20:30');
      expect(en('Text Paul in 2 hours').heureVisee).toBe('17:00');
      expect(en('Buy bread').sorte).toBe('task');
      expect(en('Pay rent asap').priority).toBe('URGENT');
      expect(en('Dentist the day after tomorrow at 9:30am').dateVisee.getDate()).toBe(19);
      expect(en('Dentist the day after tomorrow at 9:30am').heureVisee).toBe('09:30');
    });
  });
});
