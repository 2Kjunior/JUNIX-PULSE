/**
 * Use cases (actions métier) pour la gestion des événements et de l'agenda.
 */

import { randomUUID } from 'expo-crypto';
import { TagRepository } from '../repositories/tag-repository';
import { EtapeRepository } from '../repositories/etape-repository';
import { EventRepository } from '../repositories/event-repository';
import { NiveauChoisi, SorteEvenement, SorteMoment, PrioriteRappel } from '../domain/entities';
import { t } from '../i18n';
import { emitMascotEvent } from '../services/mascot/mascot-event-bus';
import { syncItemNotifications } from '../services/item-notification-service';
import { fenetreRencontres } from '../domain/rules/regles-lien-personne';
import { recordLinkedInteraction } from './person-use-cases';
import type { IdCouleur } from '@/constants/themes-couleurs';

export interface CreateEventInput {
  title: string;
  notes?: string;
  /** Les titres de ce qu'il faut préparer (fiche 066 a). */
  steps?: string[];
  startAt: Date;
  endAt: Date;
  timezone?: string;
  location?: string;
  type?: SorteEvenement;
  travelBufferMinutes?: number;
  /** Its type (sheet 023); absent is "Autre". */
  momentKind?: SorteMoment;
  /** How it warns (sheet 023); null or absent is "Auto". */
  alertLevel?: NiveauChoisi | null;
  /** It chooses how it rings (sheet 032). */
  priority?: PrioriteRappel;
  /** The colour of its card (sheet 043); absent is the colour of its family. */
  color?: IdCouleur;
  personIds?: string[];
  /** Its coloured tags. */
  tagIds?: string[];
}

export interface UpdateEventInput {
  id: string;
  title?: string;
  notes?: string;
  startAt?: Date;
  endAt?: Date;
  location?: string;
  type?: SorteEvenement;
  travelBufferMinutes?: number;
  momentKind?: SorteMoment;
  /** null is "Auto", undefined keeps it. */
  alertLevel?: NiveauChoisi | null;
  /** It chooses how it rings (sheet 032). */
  priority?: PrioriteRappel;
  /** The colour of its card (sheet 043): null is its family's, undefined keeps it. */
  color?: IdCouleur | null;
  personIds?: string[];
  /** Its coloured tags: replaces the ones it had. */
  tagIds?: string[];
}

export const EventUseCases = {
  /**
   * Crée un nouvel événement.
   */
  async createEvent(input: CreateEventInput): Promise<string> {
    if (input.endAt <= input.startAt) {
      throw new Error(t('useCase.endAfterStart'));
    }

    const eventId = randomUUID();
    const now = new Date().toISOString();

    await EventRepository.create(
      {
        id: eventId,
        title: input.title.trim(),
        notes: input.notes?.trim(),
        startAt: input.startAt.toISOString(),
        endAt: input.endAt.toISOString(),
        timezone: input.timezone ?? 'UTC',
        location: input.location?.trim(),
        type: input.type ?? 'BUSY',
        travelBufferMinutes: input.travelBufferMinutes ?? 0,
        // "Autre" is kept as nothing: a moment of before the types reads the same
        momentKind: input.momentKind && input.momentKind !== 'other' ? input.momentKind : undefined,
        alertLevel: input.alertLevel ?? undefined,
        priority: input.priority,
        color: input.color,
        createdAt: now,
        updatedAt: now,
      },
      input.personIds
    );
    if (input.tagIds?.length) await TagRepository.setFor('event', eventId, input.tagIds);
    // Ce qu'il faut préparer, saisi avec le moment (fiche 066 a)
    for (const titre of input.steps ?? []) await EtapeRepository.ajouter('event', eventId, titre);

    emitMascotEvent({ type: 'ITEM_CREATED' });
    void syncItemNotifications();
    return eventId;
  },

  /**
   * Met à jour un événement existant.
   */
  async updateEvent(input: UpdateEventInput): Promise<void> {
    if (input.startAt && input.endAt && input.endAt <= input.startAt) {
      throw new Error(t('useCase.endAfterStart'));
    }

    const now = new Date().toISOString();
    await EventRepository.update(
      {
        id: input.id,
        title: input.title?.trim(),
        notes: input.notes?.trim(),
        startAt: input.startAt ? input.startAt.toISOString() : undefined,
        endAt: input.endAt ? input.endAt.toISOString() : undefined,
        location: input.location?.trim(),
        type: input.type,
        travelBufferMinutes: input.travelBufferMinutes,
        momentKind: input.momentKind === undefined ? undefined : input.momentKind === 'other' ? null : input.momentKind,
        alertLevel: input.alertLevel,
        priority: input.priority,
        color: input.color,
        updatedAt: now,
      },
      input.personIds
    );
    if (input.tagIds !== undefined) await TagRepository.setFor('event', input.id, input.tagIds);
    void syncItemNotifications();
  },

  /**
   * Supprime un événement (soft delete).
   */
  async deleteEvent(id: string): Promise<void> {
    const now = new Date().toISOString();
    await EventRepository.softDelete(id, now);
    emitMascotEvent({ type: 'ITEM_DELETED' });
    void syncItemNotifications();
  },

  /**
   * Les événements avec des personnes qui viennent de se terminer comptent comme une rencontre
   * avec chacune d'elles, une seule fois. Appelé au lancement et au retour dans l'application.
   * Retourne le nombre d'échanges ajoutés.
   */
  async recordPastMeetings(now: Date = new Date()): Promise<number> {
    const { depuis, jusqua } = fenetreRencontres(now);
    const ended = await EventRepository.findEndedWithPersons(depuis.toISOString(), jusqua.toISOString());
    let added = 0;
    for (const { event, personIds } of ended) {
      for (const personId of personIds) {
        const recorded = await recordLinkedInteraction({
          personId,
          type: 'IN_PERSON',
          eventId: event.id,
          occurredAt: new Date(event.startAt),
        });
        if (recorded) added += 1;
      }
    }
    return added;
  },

  /**
   * Restaure un événement précédemment supprimé.
   */
  async undoDelete(id: string): Promise<void> {
    const now = new Date().toISOString();
    await EventRepository.undoDelete(id, now);
    void syncItemNotifications();
  },
};
