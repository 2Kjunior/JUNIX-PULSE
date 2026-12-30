import { ACTION_ETAPE_FAITE, ACTION_ETAPE_PLUS_TARD, actionNotifPour, routeNotif } from '@/domain/rules/regles-notif-rappels';

describe('les boutons d’une étape qui sonne (fiche 069)', () => {
  it('reconnaît « Fait » et « Dans 1 h », et ouvre la bonne page', () => {
    expect(actionNotifPour(ACTION_ETAPE_FAITE)).toBe('stepDone');
    expect(actionNotifPour(ACTION_ETAPE_PLUS_TARD)).toBe('stepLater');
    expect(routeNotif({ type: 'REMINDER', stepReminderId: 'r1' })).toBe('/reminders/r1');
    expect(routeNotif({ type: 'TASK', taskId: 't1', stepId: 's1' })).toBe('/tasks/t1');
  });
});
