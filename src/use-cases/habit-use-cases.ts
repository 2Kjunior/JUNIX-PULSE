/**
 * Use cases pour la gestion des habitudes.
 * Orchestre les règles métier (habit-rules.ts) et la persistance (habit-repository.ts).
 */

import { format } from 'date-fns';
import { HabitRepository } from '../repositories/habit-repository';
import { Habitude, HabitudeFaite, PauseHabitude, FrequenceHabitude, StatutHabitude } from '../domain/entities';
import {
  calculateCurrentStreak,
  calculateBestStreak,
  isCompletedToday,
} from '../domain/rules/habit-rules';
import { emitMascotEvent } from '../services/mascot/mascot-event-bus';
import { syncHabitNotifications } from '../services/habit-notification-service';

export interface HabitStats {
  habit: Habitude;
  completions: HabitudeFaite[];
  pauses: PauseHabitude[];
  currentStreak: number;
  bestStreak: number;
  completedToday: boolean;
}

export interface CreateHabitParams {
  title: string;
  description?: string;
  frequency: FrequenceHabitude;
  targetDaysPerWeek?: number;
  color?: string;
  /** "HH:mm": the habit rings at this time (sheet 019). */
  reminderTime?: string;
}

export interface UpdateHabitParams {
  id: string;
  title?: string;
  description?: string;
  frequency?: FrequenceHabitude;
  targetDaysPerWeek?: number;
  status?: StatutHabitude;
  color?: string;
  /** "HH:mm", or "" to stop the habit ringing (sheet 019). */
  reminderTime?: string;
}

/** Tells the mascot a habit was just checked, with the streak it now stands on. */
async function announceHabitCompleted(habitId: string): Promise<void> {
  try {
    const stats = await HabitUseCases.getHabitWithStats(habitId);
    emitMascotEvent({ type: 'HABIT_COMPLETED', streakDays: stats?.currentStreak ?? 1 });
  } catch {
    // The mascot is decoration: ignored on purpose
  }
}

export const HabitUseCases = {
  async createHabit(params: CreateHabitParams): Promise<Habitude> {
    const now = new Date().toISOString();
    const habit: Habitude = {
      id: `habit_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      title: params.title.trim(),
      description: params.description?.trim() || undefined,
      frequency: params.frequency,
      targetDaysPerWeek: params.targetDaysPerWeek,
      status: 'ACTIVE',
      color: params.color,
      reminderTime: params.reminderTime,
      createdAt: now,
      updatedAt: now,
    };

    await HabitRepository.create(habit);
    emitMascotEvent({ type: 'ITEM_CREATED' });
    void syncHabitNotifications();
    return habit;
  },

  async updateHabit(params: UpdateHabitParams): Promise<Habitude | null> {
    const now = new Date().toISOString();
    await HabitRepository.update({
      ...params,
      updatedAt: now,
    });
    void syncHabitNotifications();
    return HabitRepository.findById(params.id);
  },

  async deleteHabit(id: string): Promise<{ undo: () => Promise<void> }> {
    const now = new Date().toISOString();
    await HabitRepository.delete(id, now);
    emitMascotEvent({ type: 'ITEM_DELETED' });
    void syncHabitNotifications();
    return {
      undo: async () => {
        const undoNow = new Date().toISOString();
        await HabitRepository.undoDelete(id, undoNow);
      },
    };
  },

  async toggleHabitCompletion(habitId: string, dateStr?: string): Promise<boolean> {
    const targetDate = dateStr || format(new Date(), 'yyyy-MM-dd');
    const isCompleted = await HabitRepository.isCompletedOn(habitId, targetDate);

    if (isCompleted) {
      await HabitRepository.removeCompletion(habitId, targetDate);
      void syncHabitNotifications();
      return false; // Désormais non complétée
    } else {
      const completion: HabitudeFaite = {
        id: `hcomp_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        habitId,
        completedDate: targetDate,
        createdAt: new Date().toISOString(),
      };
      await HabitRepository.addCompletion(completion);
      await announceHabitCompleted(habitId);
      // Done today: today's ring is withdrawn, and a weekly target reached stops the week
      void syncHabitNotifications();
      return true; // Désormais complétée
    }
  },

  async pauseHabit(habitId: string, startDate: string, endDate?: string, reason?: string): Promise<PauseHabitude> {
    const now = new Date().toISOString();
    const pause: PauseHabitude = {
      id: `hpause_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      habitId,
      startDate,
      endDate,
      reason,
      createdAt: now,
    };

    await HabitRepository.addPause(pause);
    await HabitRepository.update({ id: habitId, status: 'PAUSED', updatedAt: now });
    void syncHabitNotifications();
    return pause;
  },

  async resumeHabit(habitId: string): Promise<void> {
    const now = new Date().toISOString();
    const todayStr = format(new Date(), 'yyyy-MM-dd');
    const pauses = await HabitRepository.getPauses(habitId);
    
    // Fermer les pauses en cours
    const activePause = pauses.find(p => !p.endDate);
    if (activePause) {
      await HabitRepository.endPause(activePause.id, todayStr);
    }

    await HabitRepository.update({ id: habitId, status: 'ACTIVE', updatedAt: now });
    emitMascotEvent({ type: 'HABIT_RESUMED' });
    void syncHabitNotifications();
  },

  async getHabitWithStats(habitId: string): Promise<HabitStats | null> {
    const habit = await HabitRepository.findById(habitId);
    if (!habit) return null;

    const [completions, pauses] = await Promise.all([
      HabitRepository.getCompletions(habitId),
      HabitRepository.getPauses(habitId),
    ]);

    const currentStreak = calculateCurrentStreak(completions, pauses, new Date(), habit);
    const bestStreak = calculateBestStreak(completions, pauses, habit.createdAt, habit);
    const completedToday = isCompletedToday(completions);

    return {
      habit,
      completions,
      pauses,
      currentStreak,
      bestStreak,
      completedToday,
    };
  },

  async getAllHabitsWithStats(): Promise<HabitStats[]> {
    const habits = await HabitRepository.findAll();
    const statsList: HabitStats[] = [];

    for (const habit of habits) {
      const [completions, pauses] = await Promise.all([
        HabitRepository.getCompletions(habit.id),
        HabitRepository.getPauses(habit.id),
      ]);

      // A habit "n times a week" keeps its streak through its days of rest
      const currentStreak = calculateCurrentStreak(completions, pauses, new Date(), habit);
      const bestStreak = calculateBestStreak(completions, pauses, habit.createdAt, habit);
      const completedToday = isCompletedToday(completions);

      statsList.push({
        habit,
        completions,
        pauses,
        currentStreak,
        bestStreak,
        completedToday,
      });
    }

    return statsList;
  },
};
