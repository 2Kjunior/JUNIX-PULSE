import type { Evenement } from '@/domain/entities';
import { etapesDuJourChoisi } from '@/domain/rules/regles-etapes-du-jour';
import { prevoirNotifsElements } from '@/domain/rules/regles-notif-elements';

const moment = {
  id: 'm1', title: 'Anniversaire', type: 'BUSY', timezone: 'UTC', alertLevel: 'silent',
  startAt: new Date(2027, 0, 9, 19, 0).toISOString(), endAt: new Date(2027, 0, 9, 23, 0).toISOString(),
  createdAt: '', updatedAt: '',
} as unknown as Evenement;

const etapes = [
  { id: 'e1', titre: 'Le gâteau', idMoment: 'm1', heure: { mode: 'veille' as const } },
  { id: 'e2', titre: 'La déco', idMoment: 'm1', heure: { mode: 'debut' as const } },
  { id: 'e3', titre: 'La musique', idMoment: 'm1', heure: { mode: 'debut' as const } },
  { id: 'e4', titre: 'Orpheline', idMoment: 'absent', heure: { mode: 'debut' as const } },
];

describe('les étapes à heure (fiche 069)', () => {
  it('sonnent chacune, même pour un moment sans sonnerie, avec leur propre identifiant', () => {
    const prevues = prevoirNotifsElements({ taches: [], evenements: [moment], etapes, maintenant: new Date(2027, 0, 1) });
    expect(prevues.map(p => p.stepId)).toEqual(['e1', 'e2', 'e3']);
    expect(prevues[0].scheduledAt).toEqual(new Date(2027, 0, 8, 18, 0));
    expect(prevues[0].body).toBe('Anniversaire');
    expect(new Set(prevues.map(p => p.identifier)).size).toBe(3);
  });

  it('se rangent au jour du Planning, avant ou pendant', () => {
    const moments = new Map([[moment.id, moment]]);
    expect(etapesDuJourChoisi(etapes, moments, new Date(2027, 0, 8)).map(e => [e.id, e.pendant])).toEqual([['e1', false]]);
    expect(etapesDuJourChoisi(etapes, moments, new Date(2027, 0, 9)).map(e => [e.id, e.pendant])).toEqual([['e2', true], ['e3', true]]);
  });
});
