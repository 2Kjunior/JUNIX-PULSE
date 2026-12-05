/**
 * The registry of item kinds and families: every kind in its family, every family named in
 * both languages, with a colour readable on every surface of its theme and different from the
 * other family; a kind shows with its family's look, and a bell when it rings.
 */

import { paletteSombre, paletteClaire } from '@/constants/palettes';
import {
  FAMILLES,
  COULEURS_FAMILLES,
  DEFINITIONS_FAMILLES,
  DEFINITIONS_SORTES,
  SORTES,
  couleurFamille,
  couleurSorte,
  allureSorte,
} from '@/constants/familles';
import { translate } from '@/i18n/translate';
import { rapportContraste } from '@/utils/couleur';

describe('registry of item kinds', () => {
  it('describes every kind under its own name, in its family', () => {
    for (const kind of SORTES) {
      expect(DEFINITIONS_SORTES[kind].sorte).toBe(kind);
    }
    expect(DEFINITIONS_SORTES.reminder.famille).toBe('todo');
    expect(DEFINITIONS_SORTES.task.famille).toBe('todo');
    expect(DEFINITIONS_SORTES.event.famille).toBe('moment');
  });

  it('names each family and says what it is for, in French and English', () => {
    for (const family of FAMILLES) {
      const { cleLibelle, cleSousTitre } = DEFINITIONS_FAMILLES[family];
      for (const language of ['fr', 'en'] as const) {
        expect(translate(language, cleLibelle)).not.toBe(cleLibelle);
        expect(translate(language, cleSousTitre)).not.toBe(cleSousTitre);
      }
    }
    expect(translate('fr', DEFINITIONS_FAMILLES.todo.cleLibelle)).toBe('À faire');
    expect(translate('fr', DEFINITIONS_FAMILLES.moment.cleLibelle)).toBe('Moment');
  });

  it('knows what each kind can do', () => {
    expect(DEFINITIONS_SORTES.reminder).toMatchObject({ seCoche: true, sonneParDefaut: true, aDebutEtFin: false });
    expect(DEFINITIONS_SORTES.task).toMatchObject({ seCoche: true, sonneParDefaut: false, aDebutEtFin: false });
    expect(DEFINITIONS_SORTES.event).toMatchObject({ seCoche: false, aDebutEtFin: true });
  });

  it('shows a reminder as something to do with a bell, a task without, an event as a moment', () => {
    expect(allureSorte('reminder')).toEqual({ icone: 'checkbox-outline', cleLibelle: 'itemFamily.todo', avecAlerte: true });
    expect(allureSorte('task')).toEqual({ icone: 'checkbox-outline', cleLibelle: 'itemFamily.todo', avecAlerte: false });
    expect(allureSorte('event')).toEqual({ icone: 'calendar-outline', cleLibelle: 'itemFamily.moment', avecAlerte: false });
  });

  it.each([
    ['dark', paletteSombre],
    ['light', paletteClaire],
  ] as const)('gives each family a colour readable on every %s surface, different from the other', (mode, palette) => {
    const colors = FAMILLES.map(family => couleurFamille(palette, family));
    expect(new Set(colors).size).toBe(FAMILLES.length);
    for (const family of FAMILLES) {
      for (const surface of [palette.surface.base, palette.surface.conteneur, palette.surface.haut]) {
        expect(rapportContraste(COULEURS_FAMILLES[mode][family], surface)).toBeGreaterThanOrEqual(3);
      }
    }
    // Reminders and tasks share the colour of their family
    expect(couleurSorte(palette, 'reminder')).toBe(couleurSorte(palette, 'task'));
  });
});
