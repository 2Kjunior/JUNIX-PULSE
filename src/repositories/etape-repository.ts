/**
 * Les étapes d'une chose, quelle que soit sa sorte (table `etapes`, fiche 060). Depuis la fiche
 * 065 a, la page d'un rappel et celle d'un moment les ajoutent, les cochent et les retirent.
 * Un seul niveau pour l'instant : `parent_step_id` reste vide jusqu'à la fiche 065 b.
 */

import { randomUUID } from 'expo-crypto';

import { getDatabase } from '@/database/sqlite';
import type { SorteElement } from '@/domain/entities';

export interface Etape {
  id: string;
  titre: string;
  faite: boolean;
  position: number;
  creeLe: string;
  faiteLe: string | null;
}

export const EtapeRepository = {
  async lister(sorte: SorteElement, idElement: string): Promise<Etape[]> {
    const db = await getDatabase();
    const lignes = await db.getAllAsync<Record<string, unknown>>(
      `SELECT * FROM etapes WHERE owner_kind = ? AND owner_id = ? AND parent_step_id IS NULL ORDER BY position ASC`,
      sorte, idElement
    );
    return lignes.map(ligne => ({
      id: ligne.id as string,
      titre: ligne.title as string,
      faite: (ligne.is_completed as number) === 1,
      position: ligne.position as number,
      creeLe: ligne.created_at as string,
      faiteLe: (ligne.completed_at as string | null) ?? null,
    }));
  },

  /** Toutes les étapes d'un coup, rangées par « sorte:id » : pour une liste (fiche 068). */
  async listerParElement(): Promise<Record<string, Pick<Etape, 'id' | 'titre' | 'faite'>[]>> {
    const db = await getDatabase();
    const lignes = await db.getAllAsync<Record<string, unknown>>(
      `SELECT id, owner_kind, owner_id, title, is_completed FROM etapes WHERE parent_step_id IS NULL ORDER BY position ASC`
    );
    const groupes: Record<string, Pick<Etape, 'id' | 'titre' | 'faite'>[]> = {};
    for (const ligne of lignes) {
      (groupes[`${ligne.owner_kind}:${ligne.owner_id}`] ??= []).push({
        id: ligne.id as string,
        titre: ligne.title as string,
        faite: (ligne.is_completed as number) === 1,
      });
    }
    return groupes;
  },

  /** Range la nouvelle étape après la dernière (et non au nombre d'étapes : on peut en retirer). */
  async ajouter(sorte: SorteElement, idElement: string, titre: string): Promise<Etape> {
    const existantes = await this.lister(sorte, idElement);
    const etape: Etape = {
      id: randomUUID(),
      titre: titre.trim(),
      faite: false,
      position: existantes.length ? existantes[existantes.length - 1].position + 1 : 0,
      creeLe: new Date().toISOString(),
      faiteLe: null,
    };
    await this.remettre(sorte, idElement, etape);
    return etape;
  },

  /** Écrit une étape telle quelle : pour l'ajout, et pour annuler une suppression. */
  async remettre(sorte: SorteElement, idElement: string, etape: Etape): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
      `INSERT INTO etapes (id, owner_kind, owner_id, parent_step_id, title, is_completed, position, created_at, completed_at)
       VALUES (?, ?, ?, NULL, ?, ?, ?, ?, ?)`,
      etape.id, sorte, idElement, etape.titre, etape.faite ? 1 : 0, etape.position, etape.creeLe, etape.faiteLe
    );
  },

  async cocher(id: string, faite: boolean): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
      `UPDATE etapes SET is_completed = ?, completed_at = ? WHERE id = ?`,
      faite ? 1 : 0, faite ? new Date().toISOString() : null, id
    );
  },

  async supprimer(id: string): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(`DELETE FROM etapes WHERE id = ?`, id);
  },

  /** Une chose qui se répète recommence sa liste à chaque fois (étude 002, section 14). */
  async decocherTout(sorte: SorteElement, idElement: string): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
      `UPDATE etapes SET is_completed = 0, completed_at = NULL WHERE owner_kind = ? AND owner_id = ?`,
      sorte, idElement
    );
  },
};
