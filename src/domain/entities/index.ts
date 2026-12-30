/**
 * Les entités de Junix Pulse : la forme de tout ce que l'appli garde.
 * Ces types décrivent le modèle métier pur, indépendant de SQLite : les dépôts (repositories)
 * traduisent entre ces formes et les lignes de la base, dont les colonnes restent en anglais
 * (`scheduled_at` ↔ `scheduledAt`).
 */

import {
  StatutRappel,
  PrioriteRappel,
  SorteAction,
  SorteRecurrence,
  PositionSemaine,
  StatutTache,
  SorteEvenement,
  FrequenceHabitude,
  StatutHabitude,
  StatutObjectif,
  SorteSuggestion,
  StatutSuggestion,
  SorteBloc,
  StatutPlanning,
  SorteInteraction,
  PresenceMascotte,
  AdresseMascotte,
  NiveauPropositions,
  NiveauChoisi,
  SorteMoment,
} from '../enums';
import type { ReglageLangue } from '../rules/regles-langue';
import type { NiveauxParDefaut } from '../rules/regles-niveau-notif';
import type { PrefsPlanning } from '../rules/regles-reglages-planning';
import type { PrefsSons } from '../rules/regles-sons';
import type { CouleurEtiquette } from '../rules/regles-etiquettes';
import type { ChoixCouleurs, IdCouleur, BibliothequeCouleurs } from '../../constants/themes-couleurs';

export * from '../enums';

// ─── Règle de récurrence ──────────────────────────────────────────────────────
export interface RegleRecurrence {
  id: string;
  type: SorteRecurrence;
  interval: number;        // 1 = chaque occurrence, 3 = tous les 3 jours, etc.
  daysOfWeek?: number[];   // 0=dimanche … 6=samedi, pour WEEKLY
  dayOfMonth?: number;     // Pour MONTHLY
  weekPosition?: PositionSemaine; // ex: "dernier vendredi du mois"
  endDate?: string;        // ISO date (incluse) après laquelle la récurrence s'arrête
}

// ─── Rappel ──────────────────────────────────────────────────────────────────
export interface Rappel {
  id: string;
  title: string;
  notes?: string;
  scheduledAt: string;         // ISO 8601 avec offset — instant absolu
  timezone: string;            // ex: 'Europe/Paris' — pour l'affichage et la récurrence locale
  priority: PrioriteRappel;
  status: StatutRappel;
  actionType: SorteAction;
  personId?: string;
  /** Sonne de nouveau toutes les quelques minutes tant qu'il n'est ni fait ni reporté. */
  requiresConfirmation?: boolean;
  /** Le niveau choisi pour lui (fiche 023), ou « Sans sonnerie » (fiche 063) ; absent, c'est « Auto ». */
  alertLevel?: NiveauChoisi;
  /** Sa durée (fiche 033) : il occupe ce temps dans le Planning. Absente, c'est un point. */
  estimatedMinutes?: number;
  /** La couleur de sa carte (fiche 043) ; absente, c'est la couleur de sa famille. */
  color?: IdCouleur;
  /** Le parent de cet élément (fiche 060, modèle 3-C) ; absent, c'est un élément seul. */
  parentKind?: SorteElement;
  parentId?: string;
  /** Sa place parmi les enfants de son parent. */
  position?: number;
  /** Les champs communs (fiche 060) : rien ne se perd quand il change de sorte. */
  dueDate?: string;
  goalId?: string;
  location?: string;
  focusMinutes?: number;
  recurrenceRuleId?: string;
  notificationId?: string;     // ID fourni par expo-notifications (pour annulation)
  snoozedUntil?: string;       // ISO 8601 si snooze actif
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
  deletedAt?: string;
}

// ─── Item de checklist d'un rappel ───────────────────────────────────────────
export interface ElementListeRappel {
  id: string;
  reminderId: string;
  title: string;
  isCompleted: boolean;
  position: number;
}

// ─── Tâche ───────────────────────────────────────────────────────────────────
export interface Tache {
  id: string;
  title: string;
  description?: string;
  status: StatutTache;
  scheduledDate?: string;      // ISO date (YYYY-MM-DD) — pas d'heure, c'est une journée
  dueDate?: string;            // ISO date (YYYY-MM-DD) — à rendre ce jour-là au plus tard
  estimatedMinutes?: number;   // Estimation en minutes (15, 30, 60, etc.)
  /** Les minutes de Focus déjà faites pour elle (fiche 033) : « 1 h 40 sur 5 h ». */
  focusMinutes?: number;
  /** La couleur de sa carte (fiche 043) ; absente, c'est la couleur de sa famille. */
  color?: IdCouleur;
  priority: PrioriteRappel;
  goalId?: string;
  personId?: string;
  tags?: string[];
  /** Le parent de cet élément (fiche 060, modèle 3-C) ; absent, c'est un élément seul. */
  parentKind?: SorteElement;
  parentId?: string;
  /** Sa place parmi les enfants de son parent. */
  position?: number;
  /** Le lieu (fiche 060), gardé s'il devient un moment. */
  location?: string;

  createdAt: string;
  updatedAt: string;
  completedAt?: string;
  deletedAt?: string;
}

// ─── Étiquette de couleur, commune aux tâches, rappels et événements ────────
export interface Etiquette {
  id: string;
  name: string;
  color: CouleurEtiquette;
  createdAt: string;
  updatedAt: string;
}

/** Les trois sortes d'élément, telles qu'écrites dans la base (fiche 060 : parents et étapes). */
export type SorteElement = 'task' | 'reminder' | 'event';

/** Ce sur quoi une étiquette peut se poser. */
export type SorteElementEtiquette = SorteElement;

// ─── Sous-tâche (niveau 1 uniquement) ───────────────────────────────────────
export interface SousTache {
  id: string;
  taskId: string;
  title: string;
  isCompleted: boolean;
  position: number;
  createdAt: string;
  completedAt?: string;
}

// ─── Événement ───────────────────────────────────────────────────────────────
export interface Evenement {
  id: string;
  title: string;
  notes?: string;
  startAt: string;             // ISO 8601 avec offset
  endAt: string;               // ISO 8601 avec offset
  timezone: string;
  location?: string;
  type: SorteEvenement;
  travelBufferMinutes?: number; // Marge de déplacement avant l'événement (V1: valeur fixe)
  /** Sa sorte (fiche 023) ; absente, c'est « Autre ». */
  momentKind?: SorteMoment;
  /** Le niveau choisi pour lui (fiche 023), ou « Sans sonnerie » (fiche 063) ; absent, c'est « Auto ». */
  alertLevel?: NiveauChoisi;
  /** Son importance (fiche 032) : elle choisit comment il sonne. Absente, c'est Normale. */
  priority?: PrioriteRappel;
  /** La couleur de sa carte (fiche 043) ; absente, c'est la couleur de sa famille. */
  color?: IdCouleur;
  /** Le parent de cet élément (fiche 060, modèle 3-C) ; absent, c'est un élément seul. */
  parentKind?: SorteElement;
  parentId?: string;
  /** Sa place parmi les enfants de son parent. */
  position?: number;
  /** Les champs communs (fiche 060) : rien ne se perd quand il change de sorte. */
  dueDate?: string;
  goalId?: string;
  estimatedMinutes?: number;
  focusMinutes?: number;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
}

// ─── Lien personne ↔ événement ───────────────────────────────────────────────
export interface PersonneEvenement {
  eventId: string;
  personId: string;
}

// ─── Personne ────────────────────────────────────────────────────────────────
export interface Personne {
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
  availability?: DisponibilitePersonne; // Quand elle accepte d'être appelée, en heure locale chez elle
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
}

// ─── Disponibilité d'une personne pour un appel ──────────────────────────────
export interface DisponibilitePersonne {
  days: number[];              // Jours de la semaine, 1 = lundi à 7 = dimanche
  startMinutes: number;        // Début de la plage, en minutes depuis minuit, heure locale de la personne
  endMinutes: number;          // Fin de la plage (strictement après le début, le même jour)
}

// ─── Interaction avec une personne ───────────────────────────────────────────
export interface Interaction {
  id: string;
  personId: string;
  type: SorteInteraction;
  occurredAt: string;          // ISO 8601
  notes?: string;
  reminderId?: string;         // Si l'interaction est liée à un rappel complété
  taskId?: string;             // Si elle vient d'une tâche
  eventId?: string;            // Si elle vient d'un événement passé avec la personne
  createdAt: string;
}

// ─── Habitude ────────────────────────────────────────────────────────────────
export interface Habitude {
  id: string;
  title: string;
  description?: string;
  frequency: FrequenceHabitude;
  targetDaysPerWeek?: number;  // Pour WEEKLY : combien de fois par semaine
  status: StatutHabitude;
  color?: string;              // Couleur personnalisée d'affichage
  /** « HH:mm » : l'habitude sonne à cette heure les jours où elle reste à faire (fiche 019). */
  reminderTime?: string;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
}

// ─── Complétion d'une habitude ───────────────────────────────────────────────
export interface HabitudeFaite {
  id: string;
  habitId: string;
  completedDate: string;       // ISO date (YYYY-MM-DD) — pas d'heure
  createdAt: string;
}

// ─── Période de pause d'une habitude ─────────────────────────────────────────
// BR-011 : une habitude en pause ne doit pas être traitée comme un échec.
// Le streak est calculé en excluant les jours couverts par une pause active.
export interface PauseHabitude {
  id: string;
  habitId: string;
  startDate: string;           // ISO date incluse
  endDate?: string;            // ISO date incluse, null = pause en cours
  reason?: string;
  createdAt: string;
}

// ─── Objectif ────────────────────────────────────────────────────────────────
export interface Objectif {
  id: string;
  title: string;
  description?: string;
  status: StatutObjectif;
  deadline?: string;           // ISO date recommandée
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
}

// ─── Association objectif ↔ tâche ────────────────────────────────────────────
// BR-012 : la progression est calculée à partir des tâches associées.
export interface TacheObjectif {
  goalId: string;
  taskId: string;
  addedAt: string;
}

// ─── Emploi du temps personnel ───────────────────────────────────────────────
// BR-013 : le planning est une intention de structure, pas une autorité.
// BR-014 : un planning temporaire doit avoir une période de validité.
export interface EmploiDuTemps {
  id: string;
  name: string;                // ex: "Emploi du temps maison", "Semaine normale"
  validFrom: string;           // ISO date — début de la période de validité
  validUntil?: string;         // ISO date — fin optionnelle
  status: StatutPlanning;
  createdAt: string;
  updatedAt: string;
}

// ─── Bloc de planning récurrent ───────────────────────────────────────────────
export interface BlocPlanning {
  id: string;
  scheduleId: string;
  label: string;               // Ce que représente le bloc
  type: SorteBloc;
  dayOfWeek: number;           // 0=dimanche … 6=samedi
  startTime: string;           // HH:MM (heure locale)
  endTime: string;             // HH:MM (heure locale)
  color?: string;
  /** Un rappel avec une durée : la carte montre son début et sa fin (fiche 033). */
  fillsTime?: boolean;
  /** Sous le titre, si la carte est assez haute : les étapes à leur heure (fiche 069). */
  note?: string;
  createdAt: string;
  updatedAt: string;
}

// ─── Suggestion ──────────────────────────────────────────────────────────────
// BR-001 : une suggestion n'est jamais une décision automatique.
export interface Suggestion {
  id: string;
  type: SorteSuggestion;
  status: StatutSuggestion;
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

/** Neutre (fiche 041) : un thème clair et uni, sans lueur ni verre. */
export type ModeApparence = 'system' | 'light' | 'dark' | 'neutral';

// ─── Paramètres utilisateur ──────────────────────────────────────────────────
export interface Reglages {
  id: string;                  // Toujours '1' (ligne unique)
  displayName?: string;
  timezone: string;            // ex: 'Europe/Paris'
  onboardingCompleted: boolean;
  notificationsEnabled: boolean;
  /** L'appli joue un son quand une notification arrive alors qu'elle est ouverte. Vrai par défaut. */
  notificationSoundEnabled: boolean;
  /** Des vibrations en réponse aux gestes de l'utilisateur. Vrai par défaut. */
  hapticsEnabled: boolean;
  /** Empreinte ou code du téléphone au lancement et au retour. Faux par défaut. */
  appLockEnabled: boolean;
  /** Les minutes hors de l'appli avant qu'elle redemande : 0, 1, 5 ou 15. */
  appLockDelayMinutes: number;
  /** Les agendas du téléphone, montrés en lecture seule dans le Planning. Faux par défaut. */
  deviceCalendarEnabled: boolean;
  forgottenContactThresholdDays: number;
  endOfDayHour: number;        // Heure à laquelle Junix propose de gérer les tâches restantes (ex: 20)
  morningBriefingHour: number; // Heure du résumé matin (ex: 8)
  /**
   * La nuit des notifications, en heures (fiche 011) : tout descend d'un niveau, sauf les
   * alarmes. 22 et 7 par défaut ; absentes des réglages faits avant qu'elles existent.
   */
  quietHoursStart?: number;
  quietHoursEnd?: number;
  /** Le niveau par défaut des rappels, échéances, moments et habitudes (fiche 023) ; tous normaux au départ. */
  alertLevels?: NiveauxParDefaut;
  /** Les halos colorés derrière les pages (fiche 041) ; allumés au départ. */
  ambientBackground?: boolean;
  /** Le thème de couleurs, et les couleurs changées à la main (fiche 042) ; Junix au départ. */
  colorChoice?: ChoixCouleurs;
  /** Les couleurs et thèmes de l'utilisateur (fiches 051 et 052) ; aucun au départ. */
  colorLibrary?: BibliothequeCouleurs;
  /** La vue d'ouverture du Planning, le premier jour de la semaine et le pas d'un déplacement (fiche 028). */
  planningPrefs?: PrefsPlanning;
  /** Le son de chaque niveau, et si les moments gardent le son de leur ton (fiche 031). */
  soundPrefs?: PrefsSons;
  /**
   * Mode d'apparence choisi : suit le système, clair, ou sombre.
   * Valeur par défaut : 'light' pour un appareil neuf depuis la fiche 028 ('dark' avant).
   */
  appearanceMode: ModeApparence;
  /** Cartes et barres sur un fond uni plutôt qu'en verre. Faux par défaut. */
  reduceTransparency: boolean;
  /**
   * @deprecated Conservé pour la rétro-compatibilité des sauvegardes. Utiliser `appearanceMode`.
   */
  appearanceDark: boolean;
  /** Présence de la mascotte Pulse : complète, discrète (ton sobre) ou désactivée. */
  mascotPresence: PresenceMascotte;
  /** Forme de politesse employée par la mascotte. */
  mascotAddress: AdresseMascotte;
  /** Fréquence de ses propositions : normale, rare ou aucune. */
  mascotProposals: NiveauPropositions;
  /** Résumé du matin et bilan du soir. */
  mascotBriefings: boolean;
  /** Langue de l'application : 'auto' suit celle du téléphone, sinon 'fr' ou 'en'. */
  language: ReglageLangue;
  createdAt: string;
  updatedAt: string;
}

