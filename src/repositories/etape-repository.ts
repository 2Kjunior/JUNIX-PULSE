/**
 * Les étapes d'une chose, quelle que soit sa sorte (table `etapes`, fiche 060). Depuis la fiche
 * 065 a, les pages les ajoutent, les cochent et les retirent. Depuis la fiche 065 b, une étape peut en
 * contenir d'autres (`parent_step_id`) ; les listes comme « À faire » ne lisent que le premier niveau.
 */

import { randomUUID } from 'expo-crypto';

import { getDatabase } from '@/database/sqlite';
import type { SorteElement } from '@/domain/entities';
import { cochesApres, cochesDuDessus, descendantsDe, enfantsDe, remontee } from '@/domain/rules/regles-arbre-etapes';
import type { HeureEtape, ModeHeureEtape } from '@/domain/rules/regles-heure-etape';

export interface Etape {
  id: string;
  titre: string;
  faite: boolean;
  position: number;
  /** L'étape qui la contient ; absent ou null au premier niveau. */
  parentId?: string | null;
  creeLe: string;
  faiteLe: string | null;
  /** Quand elle sonne (fiche 069), sur un moment ou un rappel ; absent, c'est une simple case. */
  heure?: HeureEtape;
}

/** Ce qu'une liste a besoin de savoir d'une étape. */
export type EtapeDeListe = Pick<Etape, 'id' | 'titre' | 'faite' | 'heure'> & { sous?: { faites: number; total: number } };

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
      `SELECT * FROM etapes WHERE owner_kind = ? AND owner_id = ? ORDER BY position ASC`,
      sorte, idElement
    );
    return lignes.map(ligne => ({
      id: ligne.id as string,
      titre: ligne.title as string,
      faite: (ligne.is_completed as number) === 1,
      position: ligne.position as number,
      parentId: (ligne.parent_step_id as string | null | undefined) ?? null,
      creeLe: ligne.created_at as string,
      faiteLe: (ligne.completed_at as string | null) ?? null,
      ...heureDe(ligne),
    }));
  },

  /** Toutes les étapes d'un coup, rangées par « sorte:id » : pour une liste (fiche 068). */
  async listerParElement(): Promise<Record<string, EtapeDeListe[]>> {
    const db = await getDatabase();
    const lignes = await db.getAllAsync<Record<string, unknown>>(
      `SELECT id, owner_kind, owner_id, parent_step_id, title, is_completed, rappel_mode, rappel_ecart, rappel_le FROM etapes ORDER BY position ASC`
    );
    // La liste montre le premier niveau, avec le compte de ce que chaque étape contient (fiche 065 b)
    const sous: Record<string, { faites: number; total: number }> = {};
    for (const ligne of lignes) {
      if (!ligne.parent_step_id) continue;
      const compte = (sous[ligne.parent_step_id as string] ??= { faites: 0, total: 0 });
      compte.total += 1;
      if ((ligne.is_completed as number) === 1) compte.faites += 1;
    }
    const groupes: Record<string, EtapeDeListe[]> = {};
    for (const ligne of lignes.filter(one => !one.parent_step_id)) {
      (groupes[`${ligne.owner_kind}:${ligne.owner_id}`] ??= []).push({
        id: ligne.id as string,
        titre: ligne.title as string,
        faite: (ligne.is_completed as number) === 1,
        ...(sous[ligne.id as string] ? { sous: sous[ligne.id as string] } : {}),
        ...heureDe(ligne),
      });
    }
    return groupes;
  },

  /** Range la nouvelle étape après la dernière (et non au nombre d'étapes : on peut en retirer). */
  async ajouter(sorte: SorteElement, idElement: string, titre: string, parentId: string | null = null): Promise<Etape> {
    const toutes = await this.lister(sorte, idElement);
    const existantes = enfantsDe(toutes, parentId);
    const etape: Etape = {
      id: randomUUID(),
      titre: titre.trim(),
      faite: false,
      position: existantes.length ? existantes[existantes.length - 1].position + 1 : 0,
      parentId,
      creeLe: new Date().toISOString(),
      faiteLe: null,
    };
    await this.remettre(sorte, idElement, etape);
    // Une étape du dessus déjà faite ne l'est plus : il lui reste quelque chose
    await this.ecrireCoches(cochesDuDessus([...toutes, etape], parentId));
    return etape;
  },

  /** Écrit une étape telle quelle : pour l'ajout, et pour annuler une suppression. */
  async remettre(sorte: SorteElement, idElement: string, etape: Etape): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
      `INSERT INTO etapes (id, owner_kind, owner_id, parent_step_id, title, is_completed, position, created_at, completed_at, rappel_mode, rappel_ecart, rappel_le)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      etape.id, sorte, idElement, etape.parentId ?? null, etape.titre, etape.faite ? 1 : 0, etape.position, etape.creeLe, etape.faiteLe,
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

  /** Tout ce qu'elle contient suit, puis les étapes du dessus (fiche 065 b). */
  async cocher(id: string, faite: boolean): Promise<void> {
    const toutes = await this.duMemeElement(id);
    const changements = cochesApres(toutes, id, faite);
    // Introuvable dans la liste lue : la coche demandée s'écrit quand même
    if (!toutes.some(etape => etape.id === id)) changements.set(id, faite);
    await this.ecrireCoches(changements);
  },

  /** Retire l'étape et ses sous-étapes, et les rend pour pouvoir annuler. */
  async supprimer(id: string): Promise<Etape[]> {
    const db = await getDatabase();
    const toutes = await this.duMemeElement(id);
    const etape = toutes.find(one => one.id === id);
    const retirees = etape ? [etape, ...descendantsDe(toutes, id)] : [];
    for (const idRetire of retirees.length ? retirees.map(one => one.id) : [id]) {
      await db.runAsync(`DELETE FROM etapes WHERE id = ?`, idRetire);
    }
    const restantes = toutes.filter(one => !retirees.includes(one));
    await this.ecrireCoches(cochesDuDessus(restantes, etape?.parentId));
    return retirees;
  },

  /** Après avoir remis des étapes retirées, les coches du dessus se recalculent. */
  async recalerCoches(sorte: SorteElement, idElement: string, parentId: string | null | undefined): Promise<void> {
    await this.ecrireCoches(cochesDuDessus(await this.lister(sorte, idElement), parentId));
  },

  /** Remonte l'étape d'un niveau (proposé au 5ᵉ). */
  async remonter(sorte: SorteElement, idElement: string, id: string): Promise<void> {
    const toutes = await this.lister(sorte, idElement);
    const plan = remontee(toutes, id);
    if (!plan) return;
    const db = await getDatabase();
    await db.runAsync(`UPDATE etapes SET parent_step_id = ? WHERE id = ?`, plan.parentId, id);
    for (const [autre, position] of plan.positions) {
      await db.runAsync(`UPDATE etapes SET position = ? WHERE id = ?`, position, autre);
    }
    const apres = toutes.map(one => (one.id === id ? { ...one, parentId: plan.parentId } : one));
    await this.ecrireCoches(cochesDuDessus(apres, plan.ancienParentId));
  },

  /** Toutes les étapes de la chose qui porte celle-ci. */
  async duMemeElement(id: string): Promise<Etape[]> {
    const db = await getDatabase();
    const ligne = await db.getFirstAsync<{ owner_kind: SorteElement; owner_id: string }>(
      `SELECT owner_kind, owner_id FROM etapes WHERE id = ?`,
      id
    );
    return ligne ? this.lister(ligne.owner_kind, ligne.owner_id) : [];
  },

  async ecrireCoches(changements: ReadonlyMap<string, boolean>): Promise<void> {
    if (changements.size === 0) return;
    const db = await getDatabase();
    for (const [id, faite] of changements) {
      await db.runAsync(
        `UPDATE etapes SET is_completed = ?, completed_at = ? WHERE id = ?`,
        faite ? 1 : 0, faite ? new Date().toISOString() : null, id
      );
    }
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
