import type { Evenement } from '@/domain/entities';
import { comptesAFaire, entreeDeMoment, sectionsAFaire } from '@/domain/rules/regles-a-faire';

const maintenant = new Date(2026, 11, 29, 12, 0);
const moment = (debut: Date, fin: Date): Evenement =>
  ({ id: 'm1', title: 'Anniversaire', startAt: debut.toISOString(), endAt: fin.toISOString() }) as Evenement;
const samedi = moment(new Date(2027, 0, 2, 19, 0), new Date(2027, 0, 2, 23, 0));
const reste = [{ id: 'a', titre: 'Gâteau', faite: false }];
const tout = [{ id: 'a', titre: 'Gâteau', faite: true }];

describe('fiche 068 — les moments à préparer dans « À faire »', () => {
  it('un moment sans rien à préparer n\'y entre pas', () => {
    expect(entreeDeMoment(samedi, [], maintenant)).toBeNull();
    expect(entreeDeMoment(samedi, tout, maintenant)).toBeNull();
  });

  it('un moment passé en sort, même avec des lignes non cochées', () => {
    expect(entreeDeMoment(moment(new Date(2026, 11, 29, 9, 0), new Date(2026, 11, 29, 11, 0)), reste, maintenant)).toBeNull();
  });

  it('se range à sa date, dans « Tout » et « Sans heure », jamais dans « Rappels »', () => {
    const entree = entreeDeMoment(samedi, reste, maintenant)!;
    expect(sectionsAFaire([entree], 'all', maintenant).map(s => s.id)).toEqual(['later']);
    expect(sectionsAFaire([entree], 'noAlert', maintenant)).toHaveLength(1);
    expect(sectionsAFaire([entree], 'alert', maintenant)).toHaveLength(0);
    expect(comptesAFaire([entree])).toEqual({ all: 1, alert: 0, noAlert: 1 });
  });

  it('un moment commencé est « Aujourd\'hui », pas « En retard »', () => {
    const entree = entreeDeMoment(moment(new Date(2026, 11, 29, 11, 0), new Date(2026, 11, 29, 14, 0)), reste, maintenant)!;
    expect(sectionsAFaire([entree], 'all', maintenant).map(s => s.id)).toEqual(['today']);
  });
});
