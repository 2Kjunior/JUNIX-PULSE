/**
 * « Changer en… » (fiche 064 c), côté base : ce qui cite une chose la suit dans sa nouvelle table.
 * La chose garde son identifiant ; seule sa sorte change dans les tables qui la citent.
 * Ces fonctions sont appelées dans la transaction du changement (use-cases/changer-sorte).
 */

import type { SorteElement } from '../domain/entities';
import { getDatabase } from '../database/sqlite';

export const TABLE_DE_LA_SORTE: Readonly<Record<SorteElement, string>> = {
  task: 'tasks',
  reminder: 'reminders',
  event: 'events',
};

/** La colonne d'une interaction avec un proche qui cite chaque sorte (migrations 1 et 30). */
const COLONNE_INTERACTION: Readonly<Record<SorteElement, string>> = {
  task: 'task_id',
  reminder: 'reminder_id',
  event: 'event_id',
};

export const ChangementSorteRepository = {
  /** La ligne enregistrée, telle quelle ; null si elle n'existe plus. */
  async lireLigne(sorte: SorteElement, id: string): Promise<Record<string, unknown> | null> {
    const db = await getDatabase();
    return db.getFirstAsync<Record<string, unknown>>(
      `SELECT * FROM ${TABLE_DE_LA_SORTE[sorte]} WHERE id = ? AND deleted_at IS NULL`,
      id
    );
  },

  /** L'objectif d'une tâche : sa colonne, ou son lien dans goal_tasks. */
  async objectifDeTache(id: string): Promise<string | null> {
    const db = await getDatabase();
    const ligne = await db.getFirstAsync<{ goal_id: string }>('SELECT goal_id FROM goal_tasks WHERE task_id = ? LIMIT 1', id);
    return ligne?.goal_id ?? null;
  },

  /** Le nombre d'étapes d'une chose (toutes, à tous les niveaux). */
  async compterEtapes(sorte: SorteElement, id: string): Promise<number> {
    const db = await getDatabase();
    const ligne = await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM etapes WHERE owner_kind = ? AND owner_id = ?', sorte, id);
    return ligne?.n ?? 0;
  },

  /**
   * Ce qui cite la chose la suit : ses étapes, les invitations envoyées, les interactions avec un
   * proche, et ses enfants (le parent change de sorte). La nouvelle ligne doit déjà exister.
   */
  async deplacerLiens(depuis: SorteElement, vers: SorteElement, id: string): Promise<void> {
    const db = await getDatabase();
    // Une chose « à faire » n'a pas d'heure (fiche 069) : seules les heures données avec leur date y restent
    if (vers === 'task') await db.runAsync("UPDATE etapes SET rappel_mode = NULL, rappel_ecart = NULL WHERE owner_kind = ? AND owner_id = ? AND rappel_mode <> 'date'", depuis, id);
    await db.runAsync('UPDATE etapes SET owner_kind = ? WHERE owner_kind = ? AND owner_id = ?', vers, depuis, id);
    await db.runAsync('UPDATE item_invites SET item_type = ? WHERE item_type = ? AND item_id = ?', vers, depuis, id);
    await db.runAsync(
      `UPDATE interactions SET ${COLONNE_INTERACTION[vers]} = ?, ${COLONNE_INTERACTION[depuis]} = NULL WHERE ${COLONNE_INTERACTION[depuis]} = ?`,
      id,
      id
    );
    for (const table of Object.values(TABLE_DE_LA_SORTE)) {
      await db.runAsync(`UPDATE ${table} SET parent_kind = ? WHERE parent_kind = ? AND parent_id = ?`, vers, depuis, id);
    }
  },

  /** Lie une tâche à son objectif (goal_tasks), comme le fait la page d'un objectif. */
  async lierObjectifATache(objectifId: string, id: string, maintenant: string): Promise<void> {
    const db = await getDatabase();
    await db.runAsync('INSERT OR IGNORE INTO goal_tasks (goal_id, task_id, added_at) VALUES (?, ?, ?)', objectifId, id, maintenant);
  },

  /**
   * Retire l'ancienne ligne. Ses personnes, ses étiquettes, ses anciennes sous-tâches et son lien
   * d'objectif partent avec elle (ON DELETE CASCADE) ; la nouvelle ligne a déjà les siens.
   */
  async retirerAncienne(depuis: SorteElement, id: string): Promise<void> {
    const db = await getDatabase();
    const regle =
      depuis === 'reminder'
        ? await db.getFirstAsync<{ recurrence_rule_id: string | null }>('SELECT recurrence_rule_id FROM reminders WHERE id = ?', id)
        : null;
    await db.runAsync(`DELETE FROM ${TABLE_DE_LA_SORTE[depuis]} WHERE id = ?`, id);
    // La répétition d'un rappel qui n'en est plus un, si aucun autre ne la partage
    if (regle?.recurrence_rule_id) {
      await db.runAsync(
        'DELETE FROM recurrence_rules WHERE id = ? AND NOT EXISTS (SELECT 1 FROM reminders WHERE recurrence_rule_id = ?)',
        regle.recurrence_rule_id,
        regle.recurrence_rule_id
      );
    }
  },

  /** Tout le changement d'un bloc : s'il échoue au milieu, rien n'est changé. */
  async enUnBloc(travail: () => Promise<void>): Promise<void> {
    const db = await getDatabase();
    await db.withTransactionAsync(travail);
  },
};
