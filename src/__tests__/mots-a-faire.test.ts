/**
 * Fiche 062 — les mots (étude 002, décision 19.1 C) : la famille s'appelle « À faire », ce qui
 * sonne garde « Rappel », ce qui ne sonne pas est « Sans heure ». Le mot « Tâche » ne s'affiche
 * plus nulle part ; « Sous-tâches » attend la fiche 065 (les étapes).
 */

import { MESSAGES } from '../i18n/messages';
import { translate } from '../i18n/translate';
import { MASCOT_MESSAGES } from '../domain/rules/mascot-message-catalog';
import { MASCOT_MESSAGES_EN } from '../domain/rules/mascot-message-catalog-en';

// Sans les sous-tâches (fiche 065) ni les noms des valeurs à remplir, comme {tasks}
const sansSousTaches = (texte: string) => texte.replace(/sous-tâches?/gi, '').replace(/subtasks?/gi, '').replace(/\{[a-z]+\}/gi, '');

describe('fiche 062 — les mots', () => {
  it('n\'affiche plus « tâche » en français ni « task » en anglais', () => {
    for (const [cle, texte] of Object.entries(MESSAGES.fr)) {
      expect([cle, /tâche/i.test(sansSousTaches(texte))]).toEqual([cle, false]);
    }
    for (const [cle, texte] of Object.entries(MESSAGES.en)) {
      expect([cle, /\btasks?\b/i.test(sansSousTaches(texte))]).toEqual([cle, false]);
    }
  });

  it('ne le met plus non plus dans les bulles de Pulse', () => {
    expect(/tâche/i.test(JSON.stringify(MASCOT_MESSAGES))).toBe(false);
    expect(/\btasks?\b/i.test(JSON.stringify(MASCOT_MESSAGES_EN))).toBe(false);
  });

  it('garde « Rappel » pour ce qui sonne, et dit « Sans heure » pour le reste', () => {
    expect(translate('fr', 'todoTab.alert')).toBe('Rappels');
    expect(translate('fr', 'todoTab.noAlert')).toBe('Sans heure');
    expect(translate('en', 'todoTab.noAlert')).toBe('No time');
    expect(translate('fr', 'planning.taskBadge')).toBe('À faire');
    expect(translate('fr', 'timetable.reminderBadge')).toBe('RAPPEL');
    expect(translate('fr', 'itemForm.todo.submit')).toBe('Ajouter');
    expect(translate('fr', 'itemForm.todo.submitAlert')).toBe('Ajouter le rappel');
  });
});
