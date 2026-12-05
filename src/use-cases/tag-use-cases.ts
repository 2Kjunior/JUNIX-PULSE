/**
 * Creating, changing and deleting a coloured tag. The name is cleaned and must not be taken by
 * another tag (case and accents aside); the answer says why when it cannot be kept.
 */

import { randomUUID } from 'expo-crypto';

import type { Etiquette } from '../domain/entities';
import { nettoyerNomEtiquette, nomEtiquettePris, type CouleurEtiquette } from '../domain/rules/regles-etiquettes';
import { TagRepository } from '../repositories/tag-repository';

export type TagSaveResult = { ok: true; tag: Etiquette } | { ok: false; reason: 'empty' | 'taken' };

export const TagUseCases = {
  async create(name: string, color: CouleurEtiquette, existing: readonly Etiquette[]): Promise<TagSaveResult> {
    const clean = nettoyerNomEtiquette(name);
    if (!clean) return { ok: false, reason: 'empty' };
    if (nomEtiquettePris(clean, existing)) return { ok: false, reason: 'taken' };
    const now = new Date().toISOString();
    const tag: Etiquette = { id: randomUUID(), name: clean, color, createdAt: now, updatedAt: now };
    await TagRepository.create(tag);
    return { ok: true, tag };
  },

  async update(tag: Etiquette, name: string, color: CouleurEtiquette, existing: readonly Etiquette[]): Promise<TagSaveResult> {
    const clean = nettoyerNomEtiquette(name);
    if (!clean) return { ok: false, reason: 'empty' };
    if (nomEtiquettePris(clean, existing, tag.id)) return { ok: false, reason: 'taken' };
    const updatedAt = new Date().toISOString();
    await TagRepository.update(tag.id, { name: clean, color, updatedAt });
    return { ok: true, tag: { ...tag, name: clean, color, updatedAt } };
  },

  /** Takes the tag off everything that carried it; the items themselves stay. */
  async delete(id: string): Promise<void> {
    await TagRepository.delete(id);
  },
};
