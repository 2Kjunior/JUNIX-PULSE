import type { Evenement, Rappel, Tache } from '@/domain/entities';
import { etapesDuJourChoisi, parentsDEtapes } from '@/domain/rules/regles-etapes-du-jour';
import { prevoirNotifsElements } from '@/domain/rules/regles-notif-elements';

const moment = {
  id: 'm1', title: 'Anniversaire', type: 'BUSY', timezone: 'UTC', alertLevel: 'silent',
  startAt: new Date(2027, 0, 9, 19, 0).toISOString(), endAt: new Date(2027, 0, 9, 23, 0).toISOString(),
  createdAt: '', updatedAt: '',
} as unknown as Evenement;

const etapes = [
  { id: 'e1', titre: 'Le gâteau', sorte: 'event' as const, idParent: 'm1', heure: { mode: 'veille' as const } },
  { id: 'e2', titre: 'La déco', sorte: 'event' as const, idParent: 'm1', heure: { mode: 'debut' as const } },
  { id: 'e3', titre: 'La musique', sorte: 'event' as const, idParent: 'm1', heure: { mode: 'debut' as const } },
  { id: 'e4', titre: 'Orpheline', sorte: 'event' as const, idParent: 'absent', heure: { mode: 'debut' as const } },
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
    const moments = parentsDEtapes([moment], []);
    expect(etapesDuJourChoisi(etapes, moments, new Date(2027, 0, 8)).map(e => [e.id, e.pendant])).toEqual([['e1', false]]);
    expect(etapesDuJourChoisi(etapes, moments, new Date(2027, 0, 9)).map(e => [e.id, e.pendant])).toEqual([['e2', true], ['e3', true]]);
  });

  it('suivent aussi un rappel : avant ou à son heure, et mènent à lui', () => {
    const rappel = { id: 'r1', title: 'Appeler', status: 'PENDING', priority: 'NORMAL', scheduledAt: new Date(2027, 0, 9, 10, 0).toISOString() } as unknown as Rappel;
    const lignes = [
      { id: 'a', titre: 'Le numéro', sorte: 'reminder' as const, idParent: 'r1', heure: { mode: 'heureAvant' as const } },
      { id: 'b', titre: 'Les notes', sorte: 'reminder' as const, idParent: 'r1', heure: { mode: 'choisie' as const, ecart: 90 } },
    ];
    const prevues = prevoirNotifsElements({ taches: [], evenements: [], rappels: [rappel], etapes: lignes, maintenant: new Date(2027, 0, 1) });
    expect(prevues.map(p => [p.itemType, p.stepId, p.scheduledAt.getHours()])).toEqual([['REMINDER', 'a', 9], ['REMINDER', 'b', 10]]);
    const fait = { ...rappel, status: 'COMPLETED' } as Rappel;
    expect(parentsDEtapes([], [fait]).size).toBe(0);
  });
});

describe('les étapes d’un « à faire » (fiche 069 b)', () => {
  const tache = { id: 't1', title: 'Le dossier', status: 'PENDING', priority: 'NORMAL' } as unknown as Tache;
  const le = new Date(2027, 0, 9, 14, 30).toISOString();
  const lignes = [{ id: 'a', titre: 'La photo', sorte: 'task' as const, idParent: 't1', heure: { mode: 'date' as const, le } }];

  it('sonnent à leur date et se rangent ce jour-là, hors de toute carte', () => {
    const [prevue] = prevoirNotifsElements({ taches: [tache], evenements: [], etapes: lignes, maintenant: new Date(2027, 0, 1) });
    expect([prevue.itemType, prevue.itemId, prevue.stepId, prevue.scheduledAt.toISOString()]).toEqual(['TASK', 't1', 'a', le]);
    const jour = etapesDuJourChoisi(lignes, parentsDEtapes([], [], [tache]), new Date(2027, 0, 9));
    expect(jour.map(e => [e.id, e.pendant])).toEqual([['a', false]]);
  });
});
