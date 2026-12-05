/**
 * Use cases (actions métier) pour la gestion des personnes et des interactions.
 */

import { randomUUID } from 'expo-crypto';
import { PersonRepository } from '../repositories/person-repository';
import { Interaction, SorteInteraction, DisponibilitePersonne } from '../domain/entities';
import { isValidAvailability, isValidTimezone } from '../domain/rules/person-availability-rules';
import { isPersonForgotten } from '../domain/rules/person-rules';
import { emitMascotEvent } from '../services/mascot/mascot-event-bus';

export interface CreatePersonInput {
  displayName: string;
  relationship?: string;
  phone?: string;
  email?: string;
  birthDate?: string;
  notes?: string;
  forgottenThresholdDays?: number;
  importedFromContacts?: boolean;
  timezone?: string;
  availability?: DisponibilitePersonne;
}

export interface UpdatePersonInput {
  id: string;
  displayName?: string;
  relationship?: string;
  /** Null clears it (the person was edited and the field emptied, sheet 040). */
  phone?: string | null;
  email?: string | null;
  birthDate?: string | null;
  notes?: string | null;
  forgottenThresholdDays?: number;
  /** Null clears it. */
  timezone?: string | null;
  /** Null clears it. */
  availability?: DisponibilitePersonne | null;
}

/** A window means nothing without the zone it is in, and an invalid one is dropped. */
function cleanTimeInfo(
  timezone: string | null | undefined,
  availability: DisponibilitePersonne | null | undefined
): { timezone: string | null | undefined; availability: DisponibilitePersonne | null | undefined } {
  const validZone = timezone === undefined || timezone === null ? timezone : isValidTimezone(timezone) ? timezone : null;
  const validWindow =
    availability && validZone && isValidAvailability(availability) ? availability : availability === undefined ? undefined : null;
  return { timezone: validZone, availability: validWindow };
}

export interface LogInteractionInput {
  personId: string;
  type: SorteInteraction;
  notes?: string;
  occurredAt?: Date;
  reminderId?: string;
  taskId?: string;
  eventId?: string;
}

/**
 * An exchange that comes with something done (a reminder, an event over): recorded once per
 * source, and silently, since the action that brought it already got its own reaction.
 * Never fails the action it comes with.
 */
export async function recordLinkedInteraction(input: LogInteractionInput): Promise<boolean> {
  try {
    const source = { reminderId: input.reminderId, taskId: input.taskId, eventId: input.eventId };
    if (await PersonRepository.hasInteractionFrom(input.personId, source)) return false;
    if (!(await PersonRepository.findById(input.personId))) return false;
    await PersonRepository.createInteraction({
      id: randomUUID(),
      personId: input.personId,
      type: input.type,
      occurredAt: (input.occurredAt ?? new Date()).toISOString(),
      notes: input.notes?.trim(),
      ...source,
      createdAt: new Date().toISOString(),
    });
    return true;
  } catch {
    return false;
  }
}

export const PersonUseCases = {
  /**
   * Crée une nouvelle fiche personne.
   */
  async createPerson(input: CreatePersonInput): Promise<string> {
    const personId = randomUUID();
    const now = new Date().toISOString();
    const timeInfo = cleanTimeInfo(input.timezone, input.availability);

    await PersonRepository.create({
      id: personId,
      displayName: input.displayName.trim(),
      relationship: input.relationship?.trim(),
      phone: input.phone?.trim(),
      email: input.email?.trim(),
      birthDate: input.birthDate,
      notes: input.notes?.trim(),
      forgottenThresholdDays: input.forgottenThresholdDays ?? 30,
      importedFromContacts: input.importedFromContacts ?? false,
      timezone: timeInfo.timezone ?? undefined,
      availability: timeInfo.availability ?? undefined,
      createdAt: now,
      updatedAt: now,
    });

    emitMascotEvent({ type: 'ITEM_CREATED' });
    return personId;
  },

  /**
   * Met à jour les informations d'une personne.
   */
  async updatePerson(input: UpdatePersonInput): Promise<void> {
    const now = new Date().toISOString();
    const timeInfo = cleanTimeInfo(input.timezone, input.availability);
    await PersonRepository.update({
      ...input,
      timezone: timeInfo.timezone,
      availability: timeInfo.availability,
      displayName: input.displayName?.trim(),
      relationship: input.relationship?.trim(),
      // Null clears the field; a text is kept trimmed (sheet 040)
      phone: input.phone === null ? null : input.phone?.trim(),
      email: input.email === null ? null : input.email?.trim(),
      notes: input.notes === null ? null : input.notes?.trim(),
      updatedAt: now,
    });
  },

  /**
   * Supprime une personne (soft delete).
   */
  async deletePerson(id: string): Promise<void> {
    const now = new Date().toISOString();
    await PersonRepository.softDelete(id, now);
    emitMascotEvent({ type: 'ITEM_DELETED' });
  },

  /**
   * Restaure une personne supprimée.
   */
  async undoDelete(id: string): Promise<void> {
    const now = new Date().toISOString();
    await PersonRepository.undoDelete(id, now);
  },

  /**
   * Enregistre une nouvelle interaction avec une personne.
   * Met automatiquement à jour son champ `lastInteractionAt`.
   */
  async logInteraction(input: LogInteractionInput): Promise<Interaction> {
    const now = new Date().toISOString();
    const occurredAtStr = (input.occurredAt ?? new Date()).toISOString();

    // Read before the write: afterwards the person is no longer "forgotten"
    let wasForgotten = false;
    try {
      const person = await PersonRepository.findById(input.personId);
      wasForgotten = person ? isPersonForgotten(person) : false;
    } catch {
      // Without it the reaction is simply the ordinary one
    }

    const interaction: Interaction = {
      id: randomUUID(),
      personId: input.personId,
      type: input.type,
      occurredAt: occurredAtStr,
      notes: input.notes?.trim(),
      reminderId: input.reminderId,
      taskId: input.taskId,
      eventId: input.eventId,
      createdAt: now,
    };

    await PersonRepository.createInteraction(interaction);
    emitMascotEvent({ type: 'PERSON_CONTACTED', wasForgotten });
    return interaction;
  },

  /**
   * Supprime un enregistrement d'interaction.
   */
  async deleteInteraction(id: string): Promise<void> {
    await PersonRepository.deleteInteraction(id);
  },
};
