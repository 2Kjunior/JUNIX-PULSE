/**
 * « Changer en… » (fiche 064 c) : une chose enregistrée change de sorte, d'un seul bloc.
 *
 * 1. la nouvelle ligne, avec le même identifiant, ce que le formulaire a rempli et les champs
 *    communs que le formulaire ne montre pas (objectif, minutes de Focus, parent, date de création…) ;
 * 2. ce qui la cite la suit (étapes, invitations, interactions, enfants) ;
 * 3. l'ancienne ligne est retirée.
 * Si une étape échoue, la transaction est annulée : l'ancienne chose reste entière. Ensuite, les
 * notifications sont refaites depuis la base (les anciennes annulées, les nouvelles prévues).
 */

import { randomUUID } from 'expo-crypto';

import type { IdCouleur } from '@/constants/themes-couleurs';
import type {
  NiveauChoisi,
  PrioriteRappel,
  Rappel,
  RegleRecurrence,
  SorteElement,
  SorteEvenement,
  SorteMoment,
} from '../domain/entities';
import { statutReouvertureTache } from '../domain/rules/regles-taches';
import { t } from '../i18n';
import { parentDeLigne } from '../repositories/champs-communs';
import { ChangementSorteRepository } from '../repositories/changement-sorte-repository';
import { EventRepository } from '../repositories/event-repository';
import { ReminderRepository } from '../repositories/reminder-repository';
import { TagRepository } from '../repositories/tag-repository';
import { TaskRepository } from '../repositories/task-repository';
import { NotificationService } from '../services/notification-service';
import { syncReminderNotifications } from '../services/reminder-notification-service';

export interface ChangementDeSorte {
  id: string;
  depuis: SorteElement;
  vers: SorteElement;
  // Ce que le formulaire montre pour toutes les sortes
  title: string;
  notes?: string;
  priority: PrioriteRappel;
  color: IdCouleur | null;
  location: string | null;
  personIds: string[];
  tagIds: string[];
  /** undefined : ce qui était enregistré est gardé. */
  dueDate?: string | null;
  estimatedMinutes?: number | null;
  /** Vers un « À faire » sans heure. */
  tache?: { scheduledDate: string | null };
  /** Vers un rappel. */
  rappel?: {
    scheduledAt: Date;
    timezone: string;
    actionType: Rappel['actionType'];
    requiresConfirmation: boolean;
    alertLevel: NiveauChoisi | null;
    recurrenceRule?: Omit<RegleRecurrence, 'id'>;
  };
  /** Vers un moment. */
  moment?: {
    startAt: Date;
    endAt: Date;
    timezone: string;
    type: SorteEvenement;
    travelBufferMinutes: number;
    momentKind: SorteMoment;
    alertLevel: NiveauChoisi | null;
  };
}

const texte = (valeur: unknown): string | undefined => (typeof valeur === 'string' && valeur ? valeur : undefined);
const nombre = (valeur: unknown): number | undefined => (typeof valeur === 'number' ? valeur : undefined);

export async function changerDeSorte(changement: ChangementDeSorte): Promise<void> {
  const { id, depuis, vers } = changement;
  if (depuis === vers) throw new Error('changerDeSorte: même sorte');
  const ancienne = await ChangementSorteRepository.lireLigne(depuis, id);
  if (!ancienne) throw new Error(t(depuis === 'event' ? 'eventDetail.notFound' : depuis === 'reminder' ? 'remDetail.notFound' : 'taskDetail.notFound'));

  const maintenant = new Date().toISOString();
  // Les champs communs (fiche 060) : ce que le formulaire ne montre pas est repris de l'ancienne ligne
  const objectif = texte(ancienne.goal_id) ?? (depuis === 'task' ? await ChangementSorteRepository.objectifDeTache(id) : null) ?? undefined;
  const commun = {
    ...parentDeLigne(ancienne),
    dueDate: changement.dueDate !== undefined ? changement.dueDate ?? undefined : texte(ancienne.due_date),
    estimatedMinutes:
      changement.estimatedMinutes !== undefined ? changement.estimatedMinutes ?? undefined : nombre(ancienne.estimated_minutes),
    focusMinutes: nombre(ancienne.focus_minutes),
    goalId: objectif,
    location: changement.location ?? undefined,
    createdAt: texte(ancienne.created_at) ?? maintenant,
    updatedAt: maintenant,
  };
  const notes = changement.notes?.trim() || undefined;

  await ChangementSorteRepository.enUnBloc(async () => {
    // 1. La nouvelle ligne
    if (vers === 'task') {
      const scheduledDate = changement.tache?.scheduledDate ?? undefined;
      await TaskRepository.create({
        id,
        title: changement.title,
        description: notes,
        status: statutReouvertureTache(scheduledDate),
        scheduledDate,
        priority: changement.priority,
        color: changement.color ?? undefined,
        personId: changement.personIds[0],
        ...commun,
      });
      if (changement.personIds.length > 0) await TaskRepository.setPersons(id, changement.personIds);
      // Une tâche trouve son objectif aussi par goal_tasks (la page d'un objectif)
      if (objectif) await ChangementSorteRepository.lierObjectifATache(objectif, id, maintenant);
    } else if (vers === 'reminder') {
      const rappel = changement.rappel;
      if (!rappel) throw new Error('changerDeSorte: rappel sans heure');
      let recurrenceRuleId: string | undefined;
      if (rappel.recurrenceRule) {
        recurrenceRuleId = randomUUID();
        await ReminderRepository.createRecurrenceRule({ id: recurrenceRuleId, ...rappel.recurrenceRule });
      }
      await ReminderRepository.create({
        id,
        title: changement.title,
        notes,
        scheduledAt: rappel.scheduledAt.toISOString(),
        timezone: rappel.timezone,
        priority: changement.priority,
        actionType: rappel.actionType,
        personId: changement.personIds[0],
        requiresConfirmation: rappel.requiresConfirmation,
        alertLevel: rappel.alertLevel,
        color: changement.color,
        recurrenceRuleId,
        ...commun,
      });
      if (changement.personIds.length > 0) await ReminderRepository.setPersons(id, changement.personIds);
    } else {
      const moment = changement.moment;
      if (!moment) throw new Error('changerDeSorte: moment sans début');
      if (moment.endAt <= moment.startAt) throw new Error(t('useCase.endAfterStart'));
      await EventRepository.create(
        {
          id,
          title: changement.title,
          notes,
          startAt: moment.startAt.toISOString(),
          endAt: moment.endAt.toISOString(),
          timezone: moment.timezone,
          type: moment.type,
          travelBufferMinutes: commun.location ? moment.travelBufferMinutes : 0,
          // « Autre » est gardé vide, comme à la création
          momentKind: moment.momentKind !== 'other' ? moment.momentKind : undefined,
          alertLevel: moment.alertLevel ?? undefined,
          priority: changement.priority,
          color: changement.color ?? undefined,
          ...commun,
        },
        changement.personIds
      );
    }
    await TagRepository.setFor(vers, id, changement.tagIds);
    // 2. Ce qui la cite la suit ; 3. l'ancienne ligne part
    await ChangementSorteRepository.deplacerLiens(depuis, vers, id);
    await ChangementSorteRepository.retirerAncienne(depuis, id);
  });

  // Les notifications suivent la base : celles de l'ancienne sorte sont annulées
  await syncReminderNotifications({ interactive: true });
  if (depuis === 'reminder') void NotificationService.dismissForReminder(id);
}
