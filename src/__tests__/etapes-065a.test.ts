/**
 * Fiche 065 a — les étapes d'un rappel et d'un moment : où elles sont rangées, et dans quel ordre.
 */

import { getDatabase } from '../database/sqlite';
import { EtapeRepository } from '../repositories/etape-repository';

jest.mock('../database/sqlite', () => ({ getDatabase: jest.fn() }));
jest.mock('expo-crypto', () => ({ randomUUID: () => 'nouvelle' }));

const ligne = (position: number) => ({ id: `e${position}`, title: 'Me laver', is_completed: 0, position, created_at: 'x' });

function base(lignes: unknown[] = []) {
  const fausse = { runAsync: jest.fn(), getAllAsync: jest.fn().mockResolvedValue(lignes) };
  (getDatabase as jest.Mock).mockResolvedValue(fausse);
  return fausse;
}

describe('fiche 065 a — les étapes', () => {
  it('ajoute une étape à un moment, sans les espaces autour, à la première place', async () => {
    const db = base();
    const etape = await EtapeRepository.ajouter('event', 'm1', '  Acheter le gâteau ');
    expect(etape).toMatchObject({ titre: 'Acheter le gâteau', faite: false, position: 0 });
    expect(db.runAsync.mock.calls[0].slice(1, 4)).toEqual(['nouvelle', 'event', 'm1']);
  });

  it('range après la dernière, même quand une étape du milieu a été retirée', async () => {
    base([ligne(0), ligne(2)]);
    expect((await EtapeRepository.ajouter('reminder', 'r1', 'Partir')).position).toBe(3);
  });

  it('décoche toute la liste d’un rappel qui se répète', async () => {
    const db = base();
    await EtapeRepository.decocherTout('reminder', 'r1');
    expect(db.runAsync).toHaveBeenCalledWith(expect.stringContaining('is_completed = 0'), 'reminder', 'r1');
  });
});
