/**
 * Fiche 064 b — un formulaire plus clair : la fenêtre « Ajouter » revient, « À faire | Moment »
 * en haut, « Quand ? » à trois réponses (un jour ne sonne plus), la ligne « Dire ou écrire une
 * phrase », et « Refaire ».
 */

import {
  champsPlusUnique,
  famillePermise,
  jourDeLaCopie,
  mePrevenirPropose,
  ouvertureFormulaire,
  quandApresBascule,
  REPONSES_A_FAIRE,
  sorteDepuisQuand,
} from '../domain/rules/regles-formulaire-unique';
import { aFaireDepuisPhrase } from '../domain/rules/regles-dictee-formulaire';
import { routeNouvelleChose, routeRefaire } from '../features/create/new-item-route';

// Le projet ne donne pas les types de Node aux tests : comme le test des icônes
declare const __dirname: string;
const fs = require('fs');
const path = require('path');

const RACINE = path.join(__dirname, '..');
const lire = (fichier: string): string => fs.readFileSync(path.join(RACINE, fichier), 'utf8');

describe('fiche 064 b — « Quand ? » plus court (question A)', () => {
  it('un À faire répond Sans date, Un jour ou À une heure ; le Moment se choisit en haut', () => {
    expect(REPONSES_A_FAIRE).toEqual(['none', 'day', 'time']);
  });

  it('un jour ne sonne plus : pour sonner, à une heure', () => {
    expect(sorteDepuisQuand('day', true)).toBe('task');
    expect(sorteDepuisQuand('time', true)).toBe('reminder');
    expect(mePrevenirPropose('day')).toBe(false);
    expect(mePrevenirPropose('time')).toBe(true);
    expect(mePrevenirPropose('range')).toBe(true);
  });

  it('« Ajouter un rappel » ouvre « À une heure »', () => {
    expect(ouvertureFormulaire({ alerte: true })).toEqual({ quand: 'time', mePrevenir: true });
  });

  it('ce qui règle la sonnerie passe sous « Plus d\'options »', () => {
    expect(champsPlusUnique('time', true).slice(0, 4)).toEqual(['priority', 'action', 'repeat', 'confirm']);
    expect(champsPlusUnique('time', false)).not.toContain('repeat');
    expect(champsPlusUnique('range', true)[0]).toBe('priority');
  });
});

describe('fiche 064 b — « À faire | Moment » en haut', () => {
  it('Moment, c\'est « De … à … » ; revenir à À faire retrouve la dernière réponse', () => {
    expect(quandApresBascule('moment', 'time')).toBe('range');
    expect(quandApresBascule('todo', 'time')).toBe('time');
    expect(quandApresBascule('todo', 'none')).toBe('none');
    expect(quandApresBascule('todo', 'range')).toBe('day');
  });

  it('en modifiant, l\'autre case est estompée', () => {
    expect(famillePermise('task')).toBe('todo');
    expect(famillePermise('reminder')).toBe('todo');
    expect(famillePermise('event')).toBe('moment');
    expect(famillePermise()).toBeNull();
  });

  it('« Quand ? » est juste sous le titre, le type de moment vient après', () => {
    const source = lire('features/create/FormulaireUnique.tsx');
    const quand = source.indexOf("title={t('unique.when')}");
    expect(quand).toBeGreaterThan(source.indexOf("title={t('itemForm.what')}"));
    expect(quand).toBeLessThan(source.indexOf("title={t('itemForm.kind')}"));
  });
});

describe('fiche 064 b — la fenêtre « Ajouter » et les autres façons', () => {
  it('Moment : la route le dit ; la phrase se dit dans le formulaire, pas dans la fenêtre', () => {
    expect(routeNouvelleChose(null, null, { quand: 'range' })).toEqual({ pathname: '/new', params: { when: 'range' } });
    const fenetre = lire('components/create/FenetreAjouter.tsx');
    expect(fenetre).not.toContain('addSheet.sentence');
    expect(fenetre).toContain('addSheet.invite');
  });

  it('le « + » de l\'Accueil, d\'« À faire » et du Planning ouvre la fenêtre', () => {
    for (const fichier of ['app/(tabs)/index.tsx', 'app/(tabs)/calendar.tsx', 'features/todo/TodoTabScreen.tsx']) {
      expect(lire(fichier)).toContain('<FenetreAjouter');
    }
  });

  it('« Une phrase » et « Invitation » ne remplacent plus le formulaire : le retour revient', () => {
    const formulaire = lire('features/create/FormulaireUnique.tsx');
    // Le seul « replace » : la page de la nouvelle sorte après « Changer en… » (fiche 064 c)
    expect(formulaire).not.toMatch(/router\.replace\([^)]*(capture|invite)/);
    expect(formulaire.match(/router\.replace\(/g)).toHaveLength(1);
    expect(formulaire).toContain('<LignePhrase');
    expect(lire('components/create/FenetreAjouter.tsx')).toContain("'/invite'");
  });
});

describe('fiche 064 b — Refaire (question D)', () => {
  it('ouvre le formulaire rempli, pour une chose nouvelle', () => {
    expect(routeRefaire('event', 'e1')).toEqual({ pathname: '/new', params: { copyOf: 'e1', copyKind: 'event' } });
  });

  it('garde le jour s\'il est à venir, prend aujourd\'hui s\'il est passé', () => {
    expect(jourDeLaCopie('2026-12-04', '2026-12-11')).toBe('2026-12-11');
    expect(jourDeLaCopie('2026-12-20', '2026-12-11')).toBe('2026-12-20');
    expect(jourDeLaCopie(null, '2026-12-11')).toBe('2026-12-11');
  });

  it('se trouve sur la page d\'une tâche, d\'un rappel et d\'un moment', () => {
    expect(lire('app/tasks/[id].tsx')).toContain('<BoutonRefaire sorte="task"');
    expect(lire('app/reminders/[id].tsx')).toContain('<BoutonRefaire sorte="reminder"');
    expect(lire('app/events/[id].tsx')).toContain('<BoutonRefaire sorte="event"');
    // Le mot est écrit : une icône seule se lisait « copier »
    expect(lire('components/create/BoutonRefaire.tsx')).toContain("{t('unique.redo')}</Text>");
  });
});

describe('fiche 064 b — l\'heure dite avec des espaces', () => {
  const maintenant = new Date(2026, 11, 11, 1, 0);
  it.each([
    ['demain à 18 h appeler Paul', 18, 0],
    ['demain à 18h appeler Paul', 18, 0],
    ['demain à 18 h 30 appeler Paul', 18, 30],
    ['demain à 18 heures appeler Paul', 18, 0],
    ['demain à 9h15 appeler Paul', 9, 15],
  ])('« %s » sonne à %i:%i', (phrase, heure, minute) => {
    expect(aFaireDepuisPhrase(phrase, [], maintenant, 'fr').horaire).toEqual({ hour: heure, minute });
  });
});
