/**
 * Entités du domaine Junix Pulse.
 * Ces types représentent le modèle métier pur — indépendants de la couche SQLite.
 * Les repositories traduisent entre ces types et les lignes de base de données.
 */

import {
  ReminderStatus,
  ReminderPriority,
  ActionType,
  RecurrenceType,
  WeekPosition,
  TaskStatus,
  EventType,
  HabitFrequency,
  HabitStatus,
  GoalStatus,
  SuggestionType,
  SuggestionStatus,
  PlanningBlockType,
  PlanningStatus,
  InteractionType,
  MascotPresence,
  MascotAddress,
  MascotProposalsLevel,
  AlertLevel,
  MomentKind,
} from '../enums';
import type { LanguageSetting } from '../rules/language-rules';
import type { AlertDefaults } from '../rules/notification-level-rules';
import type { PlanningPrefs } from '../rules/planning-settings-rules';
import type { SoundPrefs } from '../rules/sound-rules';
import type { TagColor } from '../rules/tag-rules';
import type { ChoixCouleurs, IdCouleur, BibliothequeCouleurs } from '../../constants/themes-couleurs';

export * from '../enums';

// ─── Règle de récurrence ──────────────────────────────────────────────────────
export interface RecurrenceRule {
  id: string;
  type: RecurrenceType;
  interval: number;        // 1 = chaque occurrence, 3 = tous les 3 jours, etc.
  daysOfWeek?: number[];   // 0=dimanche … 6=samedi, pour WEEKLY
  dayOfMonth?: number;     // Pour MONTHLY
  weekPosition?: WeekPosition; // ex: "dernier vendredi du mois"
  endDate?: string;        // ISO date (incluse) après laquelle la récurrence s'arrête
}

// ─── Rappel ──────────────────────────────────────────────────────────────────
export interface Reminder {
  id: string;
  title: string;
  notes?: string;
  scheduledAt: string;         // ISO 8601 avec offset — instant absolu
  timezone: string;            // ex: 'Europe/Paris' — pour l'affichage et la récurrence locale
  priority: ReminderPriority;
  status: ReminderStatus;
  actionType: ActionType;
  personId?: string;
  /** Rings again every few minutes until it is completed or snoozed. */
  requiresConfirmation?: boolean;
  /** The level chosen for it (sheet 023); absent is "Auto". */
  alertLevel?: AlertLevel;
  /** Its time to do it (sheet 033): it fills this time in the Planning. Absent is a point. */
  estimatedMinutes?: number;
  /** The colour of its card (sheet 043); absent is the colour of its family. */
  color?: IdCouleur;
  recurrenceRuleId?: string;
  notificationId?: string;     // ID fourni par expo-notifications (pour annulation)
  snoozedUntil?: string;       // ISO 8601 si snooze actif
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
  deletedAt?: string;
}

// ─── Item de checklist d'un rappel ───────────────────────────────────────────
export interface ReminderChecklistItem {
  id: string;
  reminderId: string;
  title: string;
  isCompleted: boolean;
  position: number;
}

// ─── Tâche ───────────────────────────────────────────────────────────────────
export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  scheduledDate?: string;      // ISO date (YYYY-MM-DD) — pas d'heure, c'est une journée
  dueDate?: string;            // ISO date (YYYY-MM-DD) — à rendre ce jour-là au plus tard
  estimatedMinutes?: number;   // Estimation en minutes (15, 30, 60, etc.)
  /** The Focus minutes already done for it (sheet 033): "1 h 40 sur 5 h". */
  focusMinutes?: number;
  /** The colour of its card (sheet 043); absent is the colour of its family. */
  color?: IdCouleur;
  priority: ReminderPriority;
  goalId?: string;
  personId?: string;
  tags?: string[];
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
  deletedAt?: string;
}

// ─── Étiquette de couleur, commune aux tâches, rappels et événements ────────
export interface Tag {
  id: string;
  name: string;
  color: TagColor;
  createdAt: string;
  updatedAt: string;
}

/** What a tag can be put on. */
export type TagItemType = 'task' | 'reminder' | 'event';

// ─── Sous-tâche (niveau 1 uniquement) ───────────────────────────────────────
export interface Subtask {
  id: string;
  taskId: string;
  title: string;
  isCompleted: boolean;
  position: number;
  createdAt: string;
  completedAt?: string;
}

// ─── Événement ───────────────────────────────────────────────────────────────
export interface Event {
  id: string;
  title: string;
  notes?: string;
  startAt: string;             // ISO 8601 avec offset
  endAt: string;               // ISO 8601 avec offset
  timezone: string;
  location?: string;
  type: EventType;
  travelBufferMinutes?: number; // Marge de déplacement avant l'événement (V1: valeur fixe)
  /** Its type (sheet 023); absent is "Autre". */
  momentKind?: MomentKind;
  /** The level chosen for it (sheet 023); absent is "Auto". */
  alertLevel?: AlertLevel;
  /** How much it matters (sheet 032): it chooses how it rings. Absent is Normale. */
  priority?: ReminderPriority;
  /** The colour of its card (sheet 043); absent is the colour of its family. */
  color?: IdCouleur;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
}

// ─── Lien personne ↔ événement ───────────────────────────────────────────────
export interface EventPerson {
  eventId: string;
  personId: string;
}

// ─── Personne ────────────────────────────────────────────────────────────────
export interface Person {
  id: string;
  displayName: string;
  relationship?: string;       // Texte libre : "Maman", "Ami", "Collègue", etc.
  phone?: string;
  email?: string;
  birthDate?: string;          // ISO date (YYYY-MM-DD)
  notes?: string;
  lastInteractionAt?: string;  // ISO 8601 — mis à jour automatiquement
  forgottenThresholdDays: number; // Seuil en jours pour suggestion "longtemps" (défaut: 30)
  importedFromContacts: boolean;
  timezone?: string;           // IANA, ex: 'America/New_York' — fuseau de la personne, pour connaître l'heure chez elle
  availability?: PersonAvailability; // Quand elle accepte d'être appelée, en heure locale chez elle
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
}

// ─── Disponibilité d'une personne pour un appel ──────────────────────────────
export interface PersonAvailability {
  days: number[];              // Jours de la semaine, 1 = lundi à 7 = dimanche
  startMinutes: number;        // Début de la plage, en minutes depuis minuit, heure locale de la personne
  endMinutes: number;          // Fin de la plage (strictement après le début, le même jour)
}

// ─── Interaction avec une personne ───────────────────────────────────────────
export interface Interaction {
  id: string;
  personId: string;
  type: InteractionType;
  occurredAt: string;          // ISO 8601
  notes?: string;
  reminderId?: string;         // Si l'interaction est liée à un rappel complété
  taskId?: string;             // Si elle vient d'une tâche
  eventId?: string;            // Si elle vient d'un événement passé avec la personne
  createdAt: string;
}

// ─── Habitude ────────────────────────────────────────────────────────────────
export interface Habit {
  id: string;
  title: string;
  description?: string;
  frequency: HabitFrequency;
  targetDaysPerWeek?: number;  // Pour WEEKLY : combien de fois par semaine
  status: HabitStatus;
  color?: string;              // Couleur personnalisée d'affichage
  /** "HH:mm": the habit rings at this time on the days it is still due (sheet 019). */
  reminderTime?: string;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
}

// ─── Complétion d'une habitude ───────────────────────────────────────────────
export interface HabitCompletion {
  id: string;
  habitId: string;
  completedDate: string;       // ISO date (YYYY-MM-DD) — pas d'heure
  createdAt: string;
}

// ─── Période de pause d'une habitude ─────────────────────────────────────────
// BR-011 : une habitude en pause ne doit pas être traitée comme un échec.
// Le streak est calculé en excluant les jours couverts par une pause active.
export interface HabitPause {
  id: string;
  habitId: string;
  startDate: string;           // ISO date incluse
  endDate?: string;            // ISO date incluse, null = pause en cours
  reason?: string;
  createdAt: string;
}

// ─── Objectif ────────────────────────────────────────────────────────────────
export interface Goal {
  id: string;
  title: string;
  description?: string;
  status: GoalStatus;
  deadline?: string;           // ISO date recommandée
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
}

// ─── Association objectif ↔ tâche ────────────────────────────────────────────
// BR-012 : la progression est calculée à partir des tâches associées.
export interface GoalTask {
  goalId: string;
  taskId: string;
  addedAt: string;
}

// ─── Emploi du temps personnel ───────────────────────────────────────────────
// BR-013 : le planning est une intention de structure, pas une autorité.
// BR-014 : un planning temporaire doit avoir une période de validité.
export interface PersonalSchedule {
  id: string;
  name: string;                // ex: "Emploi du temps maison", "Semaine normale"
  validFrom: string;           // ISO date — début de la période de validité
  validUntil?: string;         // ISO date — fin optionnelle
  status: PlanningStatus;
  createdAt: string;
  updatedAt: string;
}

// ─── Bloc de planning récurrent ───────────────────────────────────────────────
export interface PlanningBlock {
  id: string;
  scheduleId: string;
  label: string;               // Ce que représente le bloc
  type: PlanningBlockType;
  dayOfWeek: number;           // 0=dimanche … 6=samedi
  startTime: string;           // HH:MM (heure locale)
  endTime: string;             // HH:MM (heure locale)
  color?: string;
  /** A reminder with a time to do it: the card shows its start and its end (sheet 033). */
  fillsTime?: boolean;
  createdAt: string;
  updatedAt: string;
}

// ─── Suggestion ──────────────────────────────────────────────────────────────
// BR-001 : une suggestion n'est jamais une décision automatique.
export interface Suggestion {
  id: string;
  type: SuggestionType;
  status: SuggestionStatus;
  title: string;
  explanation: string;         // Pourquoi cette suggestion ? Toujours présent.
  targetId?: string;           // ID de l'objet cible (reminder, task, person, etc.)
  targetType?: string;         // Type de l'objet cible
  proposedData?: string;       // JSON sérialisé des données proposées
  generatedAt: string;
  expiresAt?: string;          // Après cette date, la suggestion devient EXPIRED
  decidedAt?: string;
  createdAt: string;
}

/** Neutre (sheet 041): a plain light theme, without glow nor glass. */
export type AppearanceMode = 'system' | 'light' | 'dark' | 'neutral';

// ─── Paramètres utilisateur ──────────────────────────────────────────────────
export interface Settings {
  id: string;                  // Toujours '1' (ligne unique)
  displayName?: string;
  timezone: string;            // ex: 'Europe/Paris'
  onboardingCompleted: boolean;
  notificationsEnabled: boolean;
  /**
   * Whether the app plays an in-app sound when a notification arrives in the
   * foreground. True by default.
   */
  notificationSoundEnabled: boolean;
  /** Vibrations in answer to the actions of the user. True by default. */
  hapticsEnabled: boolean;
  /** Fingerprint or phone code at launch and on a return. False by default. */
  appLockEnabled: boolean;
  /** Minutes away from the app before it asks again: 0, 1, 5 or 15. */
  appLockDelayMinutes: number;
  /** The phone calendars shown read-only in the calendar. False by default. */
  deviceCalendarEnabled: boolean;
  forgottenContactThresholdDays: number;
  endOfDayHour: number;        // Heure à laquelle Junix propose de gérer les tâches restantes (ex: 20)
  morningBriefingHour: number; // Heure du résumé matin (ex: 8)
  /**
   * The night of the notifications, in hours (sheet 011): everything goes down one level,
   * except alarms. 22 and 7 by default; absent from settings built before it existed.
   */
  quietHoursStart?: number;
  quietHoursEnd?: number;
  /** The default level of reminders, deadlines, moments and habits (sheet 023); all normal at first. */
  alertLevels?: AlertDefaults;
  /** The coloured halos behind the pages (sheet 041); on at first. */
  ambientBackground?: boolean;
  /** The colour theme, and the colours changed by hand (sheet 042); Junix at first. */
  colorChoice?: ChoixCouleurs;
  /** The user's own colours and themes (sheets 051 and 052); none at first. */
  colorLibrary?: BibliothequeCouleurs;
  /** The view the Planning opens on, the first day of the week and the step of a move (sheet 028). */
  planningPrefs?: PlanningPrefs;
  /** The sound of each level, and whether moments keep the sound of their tone (sheet 031). */
  soundPrefs?: SoundPrefs;
  /**
   * Mode d'apparence choisi : suit le système, clair, ou sombre.
   * Valeur par défaut : 'light' pour un appareil neuf depuis la fiche 028 ('dark' avant).
   */
  appearanceMode: AppearanceMode;
  /** Cards and bars on a plain background instead of glass. False by default. */
  reduceTransparency: boolean;
  /**
   * @deprecated Conservé pour la rétro-compatibilité des sauvegardes. Utiliser `appearanceMode`.
   */
  appearanceDark: boolean;
  /** Présence de la mascotte Pulse : complète, discrète (ton sobre) ou désactivée. */
  mascotPresence: MascotPresence;
  /** Forme de politesse employée par la mascotte. */
  mascotAddress: MascotAddress;
  /** Fréquence de ses propositions : normale, rare ou aucune. */
  mascotProposals: MascotProposalsLevel;
  /** Résumé du matin et bilan du soir. */
  mascotBriefings: boolean;
  /** Langue de l'application : 'auto' suit celle du téléphone, sinon 'fr' ou 'en'. */
  language: LanguageSetting;
  createdAt: string;
  updatedAt: string;
}

