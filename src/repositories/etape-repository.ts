/**
 * Les étapes d'une chose, quelle que soit sa sorte (table `etapes`, fiche 060). Depuis la fiche
 * 065 a, la page d'un rappel et celle d'un moment les ajoutent, les cochent et les retirent.
 * Un seul niveau pour l'instant : `parent_step_id` reste vide jusqu'à la fiche 065 b.
 */

import { randomUUID } from 'expo-crypto';

import { getDatabase } from '@/database/sqlite';
import type { SorteElement } from '@/domain/entities';
import type { HeureEtape, ModeHeureEtape } from '@/domain/rules/regles-heure-etape';

export interface Etape {
  id: string;
  titre: string;
  faite: boolean;
  position: number;
  creeLe: string;
  faiteLe: string | null;
  /** Quand elle sonne (fiche 069), sur un moment ou un rappel ; absent, c'est une simple case. */
  heure?: HeureEtape;
}

/** Ce qu'une liste a besoin de savoir d'une étape. */
export type EtapeDeListe = Pick<Etape, 'id' | 'titre' | 'faite' | 'heure'>;

function heureDe(ligne: Record<string, unknown>): { heure?: HeureEtape } {
  if (!ligne.rappel_mode) return {};
  const ecart = ligne.rappel_ecart as number | null | undefined;
  const le = ligne.rappel_le as string | null | undefined;
  return {
    heure: {
      mode: ligne.rappel_mode as ModeHeureEtape,
      ...(ecart === null || ecart === undefined ? {} : { ecart }),
      ...(le ? { le } : {}),
    },
  };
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
      ...heureDe(ligne),
    }));
  },

  /** Toutes les étapes d'un coup, rangées par « sorte:id » : pour une liste (fiche 068). */
  async listerParElement(): Promise<Record<string, EtapeDeListe[]>> {
    const db = await getDatabase();
    const lignes = await db.getAllAsync<Record<string, unknown>>(
      `SELECT id, owner_kind, owner_id, title, is_completed, rappel_mode, rappel_ecart, rappel_le FROM etapes WHERE parent_step_id IS NULL ORDER BY position ASC`
    );
    const groupes: Record<string, EtapeDeListe[]> = {};
    for (const ligne of lignes) {
      (groupes[`${ligne.owner_kind}:${ligne.owner_id}`] ??= []).push({
        id: ligne.id as string,
        titre: ligne.title as string,
        faite: (ligne.is_completed as number) === 1,
        ...heureDe(ligne),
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
      `INSERT INTO etapes (id, owner_kind, owner_id, parent_step_id, title, is_completed, position, created_at, completed_at, rappel_mode, rappel_ecart, rappel_le)
       VALUES (?, ?, ?, NULL, ?, ?, ?, ?, ?, ?, ?, ?)`,
      etape.id, sorte, idElement, etape.titre, etape.faite ? 1 : 0, etape.position, etape.creeLe, etape.faiteLe,
      etape.heure?.mode ?? null, etape.heure?.ecart ?? null, etape.heure?.le ?? null
    );
  },

  async definirHeure(id: string, heure: HeureEtape | null): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(`UPDATE etapes SET rappel_mode = ?, rappel_ecart = ?, rappel_le = ?
      WHERE id = ?`, heure?.mode ?? null, heure?.ecart ?? null, heure?.le ?? null, id);
  },

  /** Les étapes pas encore faites qui ont une heure : pour les notifications (fiche 069). */
  async listerAvecHeure(): Promise<(EtapeDeListe & { heure: HeureEtape; sorte: SorteElement; idParent: string })[]> {
    const db = await getDatabase();
    const lignes = await db.getAllAsync<Record<string, unknown>>(
      `SELECT id, owner_kind, owner_id, title, rappel_mode, rappel_ecart, rappel_le FROM etapes WHERE is_completed = 0 AND rappel_mode IS NOT NULL`
    );
    return lignes.map(ligne => ({
      id: ligne.id as string,
      titre: ligne.title as string,
      faite: false,
      sorte: ligne.owner_kind as SorteElement,
      idParent: ligne.owner_id as string,
      heure: heureDe(ligne).heure!,
    }));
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
