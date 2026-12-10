import {
  trouverInvitation,
  lienInvitation,
  messageInvitation,
  statutInvitationSuivant,
  lireParametresInvitation,
  sorteRecue,
  expediteurParmi,
  type Invitation,
} from '../regles-invitations';

const MOMENT: Invitation = {
  sorte: 'event',
  title: 'Dîner chez Paul & Léa',
  debut: '2026-11-28T19:00:00.000Z',
  fin: '2026-11-28T21:00:00.000Z',
  lieu: '12 rue des Lilas',
  momentKind: 'party',
  expediteur: 'Simon',
};

describe('the invite link (study 001, 5-A; sheet 025)', () => {
  it('reads back what it writes, accents and signs included', () => {
    expect(trouverInvitation(lienInvitation(MOMENT))).toEqual(MOMENT);
    const task: Invitation = { sorte: 'task', title: 'Rapporter le livre', jour: '2026-11-30', expediteur: 'Awa' };
    expect(trouverInvitation(lienInvitation(task))).toEqual(task);
    const reminder: Invitation = { sorte: 'reminder', title: 'Appeler maman ?', instant: '2026-11-27T17:00:00.000Z' };
    expect(trouverInvitation(lienInvitation(reminder))).toEqual(reminder);
  });

  it('finds the link in a whole pasted message', () => {
    expect(trouverInvitation(`Simon t'invite.\n\nPour l'ajouter : ${lienInvitation(MOMENT)}\nÀ bientôt`)).toEqual(MOMENT);
    expect(trouverInvitation('Rien à voir ici')).toBeNull();
  });

  it('refuses what is not a complete invite', () => {
    expect(lireParametresInvitation({ k: 'party', t: 'x' })).toBeNull();
    expect(lireParametresInvitation({ k: 'task', t: '   ' })).toBeNull();
    expect(lireParametresInvitation({ k: 'reminder', t: 'x', a: 'demain' })).toBeNull();
    expect(lireParametresInvitation({ k: 'event', t: 'x', s: '2026-11-28T21:00:00Z', e: '2026-11-28T19:00:00Z' })).toBeNull();
    expect(trouverInvitation('junixpulse://invite?k=task&t=%E0%A4%A')).toBeNull();
  });

  it('cuts what is too long and ignores what it does not know', () => {
    const invite = lireParametresInvitation({ k: 'task', t: 'a'.repeat(500), d: '28/11/2026', x: 'drop table', f: 'b'.repeat(200) });
    expect(invite?.title).toHaveLength(120);
    expect(invite?.expediteur).toHaveLength(60);
    expect(invite?.jour).toBeUndefined();
    expect(Object.keys(invite ?? {})).not.toContain('x');
  });

  it('reads an unknown type of moment as "Autre"', () => {
    expect(lireParametresInvitation({ k: 'event', t: 'x', s: MOMENT.debut, e: MOMENT.fin, mk: 'rave' })?.momentKind).toBe('other');
  });

  it('writes a message anyone can read, then the link', () => {
    const message = messageInvitation(MOMENT, 'fr');
    expect(message).toContain('Simon');
    expect(message).toContain('Dîner chez Paul & Léa');
    expect(message).toContain('12 rue des Lilas');
    expect(message.trim().endsWith(lienInvitation(MOMENT))).toBe(true);
    expect(messageInvitation({ sorte: 'task', title: 'Rapporter le livre' }, 'en')).toContain('Rapporter le livre');
  });
});

describe('after sending and on receiving', () => {
  it('goes from invited to takes part and back, by hand', () => {
    expect(statutInvitationSuivant(null)).toBeNull();
    expect(statutInvitationSuivant('invited')).toBe('joined');
    expect(statutInvitationSuivant('joined')).toBe('invited');
  });

  it('adds a reminder already past as a task', () => {
    const now = new Date('2026-11-28T12:00:00Z');
    expect(sorteRecue({ sorte: 'reminder', title: 'x', instant: '2026-11-27T10:00:00Z' }, now)).toBe('task');
    expect(sorteRecue({ sorte: 'reminder', title: 'x', instant: '2026-11-29T10:00:00Z' }, now)).toBe('reminder');
    expect(sorteRecue(MOMENT, now)).toBe('event');
  });

  it('knows the sender among the people by name, without accents or capitals', () => {
    const people = [{ id: '1', displayName: 'Zoé Martin' }, { id: '2', displayName: 'Simon' }];
    expect(expediteurParmi('zoe martin', people)?.id).toBe('1');
    expect(expediteurParmi('Paul', people)).toBeNull();
    expect(expediteurParmi(undefined, people)).toBeNull();
  });
});
