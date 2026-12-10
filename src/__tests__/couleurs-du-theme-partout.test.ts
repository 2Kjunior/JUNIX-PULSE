/**
 * Fiche 061 — les couleurs du thème partout (étude 002, décision 19.4) : le Planning et ses
 * légendes suivent le thème ; la couleur facultative « Ce qui sonne » ; la couleur d'une carte
 * l'emporte ; l'urgent reste rouge.
 */

import { colorer, paletteClaire, paletteSombre } from '../constants/palettes';
import { allurePlanning, couleursPlanning, legendePlanning } from '../constants/allure-planning';
import {
  choixThemePerso,
  couleursDuChoix,
  estChoixParDefaut,
  lireBibliotheque,
  lireChoixCouleurs,
  pastillePour,
  THEMES_COULEURS,
} from '../constants/themes-couleurs';
import { couleurMoment } from '../constants/sortes-moments';

const junix = THEMES_COULEURS.junix;
const claire = colorer(paletteClaire, junix);
// Un thème à soi : À faire rose, Moment vert
const perso = colorer(paletteClaire, { primary: 'violet', todo: 'pink', moment: 'green' });
const avecSonne = colorer(paletteClaire, { ...junix, ringing: 'violet' });

describe('fiche 061 — le Planning suit le thème', () => {
  it('donne aux moments, aux tâches et aux rappels les couleurs du thème', () => {
    expect(allurePlanning(claire, 'event').couleur).toBe(claire.famille.moment);
    expect(allurePlanning(claire, 'task').couleur).toBe(claire.famille.todo);
    expect(allurePlanning(claire, 'reminder').couleur).toBe(claire.famille.todo);
  });

  it('change avec un thème à soi', () => {
    expect(allurePlanning(perso, 'event').couleur).toBe(pastillePour('green').light.defaut);
    expect(allurePlanning(perso, 'task').couleur).toBe(pastillePour('pink').light.defaut);
    expect(allurePlanning(perso, 'reminder').couleur).toBe(pastillePour('pink').light.defaut);
  });

  it('suit aussi le mode sombre', () => {
    const sombre = colorer(paletteSombre, junix);
    expect(allurePlanning(sombre, 'task').couleur).toBe(sombre.famille.todo);
    expect(allurePlanning(sombre, 'task').couleur).not.toBe(claire.famille.todo);
  });

  it('garde la couleur d\'une sorte de moment, et « Autre » prend la couleur Moment du thème', () => {
    expect(allurePlanning(perso, 'event', { sorteMoment: 'birthday' }).couleur).toBe('#BE185D');
    expect(couleurMoment(perso, 'other')).toBe(perso.famille.moment);
    // Sans palette complète (une ancienne écriture), « Autre » garde son ambre
    expect(couleurMoment({ mode: 'light' }, 'other')).toBe('#A8500A');
  });

  it('laisse l\'urgent rouge, et la couleur choisie d\'une carte l\'emporte', () => {
    expect(allurePlanning(perso, 'reminder', { priorite: 'URGENT', couleurChoisie: 'blue' }).couleur).toBe(perso.erreur.defaut);
    expect(allurePlanning(perso, 'reminder', { couleurChoisie: 'blue' }).couleur).toBe(pastillePour('blue').light.defaut);
    expect(allurePlanning(perso, 'event', { sorteMoment: 'birthday', couleurChoisie: 'blue' }).couleur).toBe(pastillePour('blue').light.defaut);
    expect(allurePlanning(perso, 'task', { couleurChoisie: 'amber' }).couleur).toBe(pastillePour('amber').light.defaut);
  });
});

describe('fiche 061 — « Ce qui sonne »', () => {
  it('sans elle, les rappels prennent À faire et la légende les met ensemble', () => {
    expect(couleursPlanning(claire)).toMatchObject({ sonne: claire.famille.todo, sonneAPart: false });
    expect(legendePlanning(claire).map(ligne => ligne.cleLibelle)).toEqual(['legend.moments', 'legend.todoAndReminders', 'legend.urgent']);
  });

  it('avec elle, les rappels la prennent partout, les tâches gardent À faire', () => {
    const violet = pastillePour('violet').light.defaut;
    expect(allurePlanning(avecSonne, 'reminder').couleur).toBe(violet);
    expect(allurePlanning(avecSonne, 'task').couleur).toBe(avecSonne.famille.todo);
    expect(legendePlanning(avecSonne).map(ligne => [ligne.cleLibelle, ligne.couleur])).toEqual([
      ['legend.moments', avecSonne.famille.moment],
      ['legend.todo', avecSonne.famille.todo],
      ['legend.reminders', violet],
      ['legend.urgent', avecSonne.erreur.defaut],
    ]);
  });

  it('se range dans le choix et dans les thèmes, et une ancienne valeur se relit sans elle', () => {
    expect(lireChoixCouleurs('{"theme":"junix"}')).toEqual({ theme: 'junix' });
    expect(lireChoixCouleurs('{"theme":"junix","ringing":"violet"}')).toEqual({ theme: 'junix', ringing: 'violet' });
    expect(lireChoixCouleurs('{"theme":"junix","ringing":"pas-une-couleur"}')).toEqual({ theme: 'junix' });
    expect(couleursDuChoix({ theme: 'junix' }).ringing).toBeUndefined();
    expect(couleursDuChoix({ theme: 'junix', ringing: 'coral' }).ringing).toBe('coral');
    expect(estChoixParDefaut({ theme: 'junix', ringing: 'coral' })).toBe(false);

    const brut = JSON.stringify({
      colors: [],
      themes: [
        { id: 'mine:a', name: 'Ancien', primary: 'violet', todo: 'cyan', moment: 'amber' },
        { id: 'mine:b', name: 'Nouveau', primary: 'violet', todo: 'cyan', moment: 'amber', ringing: 'ruby' },
      ],
    });
    const [ancien, nouveau] = lireBibliotheque(brut).themes;
    expect(ancien.ringing).toBeUndefined();
    expect(nouveau.ringing).toBe('ruby');
    expect(choixThemePerso(nouveau)).toEqual({ theme: 'mine:b', primary: 'violet', todo: 'cyan', moment: 'amber', ringing: 'ruby' });
    expect(choixThemePerso(ancien)).not.toHaveProperty('ringing');
  });
});
