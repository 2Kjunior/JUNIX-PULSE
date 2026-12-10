import { SORTES_AVEC_SOUS_TACHES } from '../constants/familles';
import { translate } from '../i18n/translate';

describe('one vocabulary everywhere (study 001, 15.1)', () => {
  it('names the filter of the To do tab with the words of the home screen', () => {
    expect([translate('fr', 'todoTab.all'), translate('fr', 'todoTab.alert'), translate('fr', 'todoTab.noAlert')]).toEqual([
      'Tout',
      'Rappels',
      // Sheet 062 (study 002, 19.1 C): what does not ring is "Sans heure"
      'Sans heure',
    ]);
    expect(translate('fr', 'home.tasks')).toBe('Sans heure');
    expect(translate('fr', 'home.reminders')).toBe('Rappels');
  });

  it('calls the form "À faire", with or without an alert (sheet 062)', () => {
    expect(translate('fr', 'itemForm.todo.title')).toBe('À faire');
    expect(translate('fr', 'itemForm.todo.titleAlert')).toBe('À faire');
    expect(translate('en', 'itemForm.todo.titleAlert')).toBe('To do');
    // Only the line under the title says it rings
    expect(translate('fr', 'itemForm.todo.subtitleAlert')).toMatch(/^Rappel/);
    expect(translate('en', 'itemForm.todo.subtitleAlert')).toMatch(/^Reminder/);
  });

  it('keeps the subtasks for the tasks only', () => {
    expect(SORTES_AVEC_SOUS_TACHES).toEqual(['task']);
  });
});
