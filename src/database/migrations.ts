/**
 * Migrations SQLite pour Junix Pulse.
 * Chaque migration est numérotée et immuable après son application.
 *
 * Ordre des migrations :
 * 001 – persons
 * 002 – recurrence_rules
 * 003 – reminders
 * 004 – reminder_checklist_items
 * 005 – tasks
 * 006 – subtasks
 * 007 – events
 * 008 – event_persons
 * 009 – habits
 * 010 – habit_completions
 * 011 – habit_pauses
 * 012 – goals
 * 013 – goal_tasks
 * 014 – personal_schedules
 * 015 – planning_blocks
 * 016 – interactions
 * 017 – suggestions
 * 018 – settings
 * 019 – indexes
 * 020 – sanctum_notes
 * 021 – sanctum_notes_multi_notebooks
 * 022 – add_appearance_mode
 * 023 – add_notification_sound_enabled
 * 024 – add_mascot_settings_and_state
 */

export interface Migration {
  version: number;
  name: string;
  sql: string;
}

/**
 * Recopie les sous-tâches et les listes des rappels dans la table `etapes` (fiche 060). Sert à la
 * migration 47, et à la restauration d'une sauvegarde faite avant elle. `INSERT OR IGNORE` : une
 * étape déjà là n'est jamais écrasée. Ne plus la changer : la migration 47 est déjà appliquée.
 */
export const RECOPIE_VERS_ETAPES_SQL = `
      INSERT OR IGNORE INTO etapes (id, owner_kind, owner_id, parent_step_id, title, is_completed, position, created_at, completed_at)
        SELECT id, 'task', task_id, NULL, title, is_completed, position, created_at, completed_at FROM subtasks;
      INSERT OR IGNORE INTO etapes (id, owner_kind, owner_id, parent_step_id, title, is_completed, position, created_at, completed_at)
        SELECT c.id, 'reminder', c.reminder_id, NULL, c.title, c.is_completed, c.position,
          COALESCE(r.created_at, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')), NULL
        FROM reminder_checklist_items c LEFT JOIN reminders r ON r.id = c.reminder_id;
`;

export const MIGRATIONS: Migration[] = [
  {
    version: 1,
    name: 'create_persons',
    sql: `
      CREATE TABLE IF NOT EXISTS persons (
        id TEXT PRIMARY KEY NOT NULL,
        display_name TEXT NOT NULL,
        relationship TEXT,
        phone TEXT,
        email TEXT,
        birth_date TEXT,
        notes TEXT,
        last_interaction_at TEXT,
        forgotten_threshold_days INTEGER NOT NULL DEFAULT 30,
        imported_from_contacts INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        deleted_at TEXT
      );
    `,
  },
  {
    version: 2,
    name: 'create_recurrence_rules',
    sql: `
      CREATE TABLE IF NOT EXISTS recurrence_rules (
        id TEXT PRIMARY KEY NOT NULL,
        type TEXT NOT NULL,
        interval_val INTEGER NOT NULL DEFAULT 1,
        days_of_week TEXT,
        day_of_month INTEGER,
        week_position TEXT,
        end_date TEXT
      );
    `,
  },
  {
    version: 3,
    name: 'create_reminders',
    sql: `
      CREATE TABLE IF NOT EXISTS reminders (
        id TEXT PRIMARY KEY NOT NULL,
        title TEXT NOT NULL,
        notes TEXT,
        scheduled_at TEXT NOT NULL,
        timezone TEXT NOT NULL DEFAULT 'UTC',
        priority TEXT NOT NULL DEFAULT 'NORMAL',
        status TEXT NOT NULL DEFAULT 'UPCOMING',
        action_type TEXT NOT NULL DEFAULT 'NONE',
        person_id TEXT,
        recurrence_rule_id TEXT,
        notification_id TEXT,
        snoozed_until TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        completed_at TEXT,
        deleted_at TEXT,
        FOREIGN KEY (person_id) REFERENCES persons(id),
        FOREIGN KEY (recurrence_rule_id) REFERENCES recurrence_rules(id)
      );
    `,
  },
  {
    version: 4,
    name: 'create_reminder_checklist_items',
    sql: `
      CREATE TABLE IF NOT EXISTS reminder_checklist_items (
        id TEXT PRIMARY KEY NOT NULL,
        reminder_id TEXT NOT NULL,
        title TEXT NOT NULL,
        is_completed INTEGER NOT NULL DEFAULT 0,
        position INTEGER NOT NULL DEFAULT 0,
        FOREIGN KEY (reminder_id) REFERENCES reminders(id) ON DELETE CASCADE
      );
    `,
  },
  {
    version: 5,
    name: 'create_tasks',
    sql: `
      CREATE TABLE IF NOT EXISTS tasks (
        id TEXT PRIMARY KEY NOT NULL,
        title TEXT NOT NULL,
        description TEXT,
        status TEXT NOT NULL DEFAULT 'INBOX',
        scheduled_date TEXT,
        estimated_minutes INTEGER,
        priority TEXT NOT NULL DEFAULT 'NORMAL',
        goal_id TEXT,
        person_id TEXT,
        tags TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        completed_at TEXT,
        deleted_at TEXT,
        FOREIGN KEY (person_id) REFERENCES persons(id)
        -- goal_id est une référence dénormalisée optionnelle vers goals.
        -- La relation canonique est dans goal_tasks (migration 13).
      );
    `,
  },
  {
    version: 6,
    name: 'create_subtasks',
    sql: `
      CREATE TABLE IF NOT EXISTS subtasks (
        id TEXT PRIMARY KEY NOT NULL,
        task_id TEXT NOT NULL,
        title TEXT NOT NULL,
        is_completed INTEGER NOT NULL DEFAULT 0,
        position INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL,
        completed_at TEXT,
        FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE
      );
    `,
  },
  {
    version: 7,
    name: 'create_events',
    sql: `
      CREATE TABLE IF NOT EXISTS events (
        id TEXT PRIMARY KEY NOT NULL,
        title TEXT NOT NULL,
        notes TEXT,
        start_at TEXT NOT NULL,
        end_at TEXT NOT NULL,
        timezone TEXT NOT NULL DEFAULT 'UTC',
        location TEXT,
        type TEXT NOT NULL DEFAULT 'BUSY',
        travel_buffer_minutes INTEGER DEFAULT 0,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        deleted_at TEXT
      );
    `,
  },
  {
    version: 8,
    name: 'create_event_persons',
    sql: `
      CREATE TABLE IF NOT EXISTS event_persons (
        event_id TEXT NOT NULL,
        person_id TEXT NOT NULL,
        PRIMARY KEY (event_id, person_id),
        FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
        FOREIGN KEY (person_id) REFERENCES persons(id) ON DELETE CASCADE
      );
    `,
  },
  {
    version: 9,
    name: 'create_habits',
    sql: `
      CREATE TABLE IF NOT EXISTS habits (
        id TEXT PRIMARY KEY NOT NULL,
        title TEXT NOT NULL,
        description TEXT,
        frequency TEXT NOT NULL DEFAULT 'DAILY',
        target_days_per_week INTEGER,
        status TEXT NOT NULL DEFAULT 'ACTIVE',
        color TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        deleted_at TEXT
      );
    `,
  },
  {
    version: 10,
    name: 'create_habit_completions',
    sql: `
      CREATE TABLE IF NOT EXISTS habit_completions (
        id TEXT PRIMARY KEY NOT NULL,
        habit_id TEXT NOT NULL,
        completed_date TEXT NOT NULL,
        created_at TEXT NOT NULL,
        UNIQUE(habit_id, completed_date),
        FOREIGN KEY (habit_id) REFERENCES habits(id) ON DELETE CASCADE
      );
    `,
  },
  {
    version: 11,
    name: 'create_habit_pauses',
    sql: `
      CREATE TABLE IF NOT EXISTS habit_pauses (
        id TEXT PRIMARY KEY NOT NULL,
        habit_id TEXT NOT NULL,
        start_date TEXT NOT NULL,
        end_date TEXT,
        reason TEXT,
        created_at TEXT NOT NULL,
        FOREIGN KEY (habit_id) REFERENCES habits(id) ON DELETE CASCADE
      );
    `,
  },
  {
    version: 12,
    name: 'create_goals',
    sql: `
      CREATE TABLE IF NOT EXISTS goals (
        id TEXT PRIMARY KEY NOT NULL,
        title TEXT NOT NULL,
        description TEXT,
        status TEXT NOT NULL DEFAULT 'ACTIVE',
        deadline TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        deleted_at TEXT
      );
    `,
  },
  {
    version: 13,
    name: 'create_goal_tasks',
    sql: `
      CREATE TABLE IF NOT EXISTS goal_tasks (
        goal_id TEXT NOT NULL,
        task_id TEXT NOT NULL,
        added_at TEXT NOT NULL,
        PRIMARY KEY (goal_id, task_id),
        FOREIGN KEY (goal_id) REFERENCES goals(id) ON DELETE CASCADE,
        FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE
      );
    `,
  },
  {
    version: 14,
    name: 'create_personal_schedules',
    sql: `
      CREATE TABLE IF NOT EXISTS personal_schedules (
        id TEXT PRIMARY KEY NOT NULL,
        name TEXT NOT NULL,
        valid_from TEXT NOT NULL,
        valid_until TEXT,
        status TEXT NOT NULL DEFAULT 'ACTIVE',
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
    `,
  },
  {
    version: 15,
    name: 'create_planning_blocks',
    sql: `
      CREATE TABLE IF NOT EXISTS planning_blocks (
        id TEXT PRIMARY KEY NOT NULL,
        schedule_id TEXT NOT NULL,
        label TEXT NOT NULL,
        type TEXT NOT NULL DEFAULT 'FREE',
        day_of_week INTEGER NOT NULL,
        start_time TEXT NOT NULL,
        end_time TEXT NOT NULL,
        color TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        FOREIGN KEY (schedule_id) REFERENCES personal_schedules(id) ON DELETE CASCADE
      );
    `,
  },
  {
    version: 16,
    name: 'create_interactions',
    sql: `
      CREATE TABLE IF NOT EXISTS interactions (
        id TEXT PRIMARY KEY NOT NULL,
        person_id TEXT NOT NULL,
        type TEXT NOT NULL,
        occurred_at TEXT NOT NULL,
        notes TEXT,
        reminder_id TEXT,
        created_at TEXT NOT NULL,
        FOREIGN KEY (person_id) REFERENCES persons(id) ON DELETE CASCADE,
        FOREIGN KEY (reminder_id) REFERENCES reminders(id)
      );
    `,
  },
  {
    version: 17,
    name: 'create_suggestions',
    sql: `
      CREATE TABLE IF NOT EXISTS suggestions (
        id TEXT PRIMARY KEY NOT NULL,
        type TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'PENDING',
        title TEXT NOT NULL,
        explanation TEXT NOT NULL,
        target_id TEXT,
        target_type TEXT,
        proposed_data TEXT,
        generated_at TEXT NOT NULL,
        expires_at TEXT,
        decided_at TEXT,
        created_at TEXT NOT NULL
      );
    `,
  },
  {
    version: 18,
    name: 'create_settings',
    sql: `
      CREATE TABLE IF NOT EXISTS settings (
        id TEXT PRIMARY KEY NOT NULL DEFAULT '1',
        display_name TEXT,
        timezone TEXT NOT NULL DEFAULT 'UTC',
        onboarding_completed INTEGER NOT NULL DEFAULT 0,
        notifications_enabled INTEGER NOT NULL DEFAULT 1,
        forgotten_contact_threshold_days INTEGER NOT NULL DEFAULT 30,
        end_of_day_hour INTEGER NOT NULL DEFAULT 20,
        morning_briefing_hour INTEGER NOT NULL DEFAULT 8,
        appearance_dark INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      -- Insérer les paramètres par défaut s'ils n'existent pas encore
      INSERT OR IGNORE INTO settings (id, timezone, created_at, updated_at)
      VALUES ('1', 'UTC', datetime('now'), datetime('now'));
    `,
  },
  {
    version: 19,
    name: 'create_indexes',
    sql: `
      -- Index pour les requêtes fréquentes

      -- Rappels par statut et date (Today, liste)
      CREATE INDEX IF NOT EXISTS idx_reminders_status ON reminders(status);
      CREATE INDEX IF NOT EXISTS idx_reminders_scheduled_at ON reminders(scheduled_at);
      CREATE INDEX IF NOT EXISTS idx_reminders_person_id ON reminders(person_id);
      CREATE INDEX IF NOT EXISTS idx_reminders_deleted_at ON reminders(deleted_at);

      -- Tâches par statut et date planifiée (Inbox, Today)
      CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
      CREATE INDEX IF NOT EXISTS idx_tasks_scheduled_date ON tasks(scheduled_date);
      CREATE INDEX IF NOT EXISTS idx_tasks_goal_id ON tasks(goal_id);
      CREATE INDEX IF NOT EXISTS idx_tasks_deleted_at ON tasks(deleted_at);

      -- Événements par date de début (Calendrier, Today)
      CREATE INDEX IF NOT EXISTS idx_events_start_at ON events(start_at);
      CREATE INDEX IF NOT EXISTS idx_events_deleted_at ON events(deleted_at);

      -- Habitudes et leurs données de suivi
      CREATE INDEX IF NOT EXISTS idx_habit_completions_habit_date ON habit_completions(habit_id, completed_date);
      CREATE INDEX IF NOT EXISTS idx_habit_pauses_habit_id ON habit_pauses(habit_id);

      -- Interactions par personne et date
      CREATE INDEX IF NOT EXISTS idx_interactions_person_id ON interactions(person_id);
      CREATE INDEX IF NOT EXISTS idx_interactions_occurred_at ON interactions(occurred_at);

      -- Suggestions par statut
      CREATE INDEX IF NOT EXISTS idx_suggestions_status ON suggestions(status);
      CREATE INDEX IF NOT EXISTS idx_suggestions_type ON suggestions(type);

      -- Planning par statut et période
      CREATE INDEX IF NOT EXISTS idx_personal_schedules_status ON personal_schedules(status);
      CREATE INDEX IF NOT EXISTS idx_planning_blocks_schedule_id ON planning_blocks(schedule_id);
      CREATE INDEX IF NOT EXISTS idx_planning_blocks_day_of_week ON planning_blocks(day_of_week);
    `,
  },
  {
    version: 20,
    name: 'create_sanctum_notes',
    sql: `
      CREATE TABLE IF NOT EXISTS sanctum_notes (
        id TEXT PRIMARY KEY NOT NULL,
        content TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
    `,
  },
  {
    version: 21,
    name: 'sanctum_notes_multi_notebooks',
    sql: `
      -- Ajout des colonnes pour le mode multi-carnets
      ALTER TABLE sanctum_notes ADD COLUMN title TEXT NOT NULL DEFAULT '';
      ALTER TABLE sanctum_notes ADD COLUMN created_at TEXT NOT NULL DEFAULT '';
      ALTER TABLE sanctum_notes ADD COLUMN folder TEXT NOT NULL DEFAULT 'Général';

      -- Index pour le tri et le filtrage par dossier
      CREATE INDEX IF NOT EXISTS idx_sanctum_notes_folder ON sanctum_notes(folder);
      CREATE INDEX IF NOT EXISTS idx_sanctum_notes_updated_at ON sanctum_notes(updated_at);
    `,
  },
  {
    version: 22,
    name: 'add_appearance_mode',
    sql: `
      -- Ajout de la colonne appearance_mode ('system' | 'light' | 'dark')
      ALTER TABLE settings ADD COLUMN appearance_mode TEXT NOT NULL DEFAULT 'dark';

      -- Initialisation cohérente depuis l'ancien booléen appearance_dark
      UPDATE settings SET appearance_mode = CASE WHEN appearance_dark = 1 THEN 'dark' ELSE 'light' END;
    `,
  },
  {
    version: 23,
    name: 'add_notification_sound_enabled',
    sql: `
      -- Adds the per-user notification sound toggle (default: enabled).
      ALTER TABLE settings ADD COLUMN notification_sound_enabled INTEGER NOT NULL DEFAULT 1;
    `,
  },
  {
    version: 24,
    name: 'add_mascot_settings_and_state',
    sql: `
      -- Reglages de la mascotte Pulse : quatre choix de la personne, tous avec une valeur par defaut.
      --   mascot_presence   : 'full' | 'discreet' | 'off'
      --   mascot_address    : 'tu' | 'vous'
      --   mascot_proposals  : 'normal' | 'rare' | 'off'
      --   mascot_briefings  : resume du matin et bilan du soir (1 = actives)
      ALTER TABLE settings ADD COLUMN mascot_presence TEXT NOT NULL DEFAULT 'full';
      ALTER TABLE settings ADD COLUMN mascot_address TEXT NOT NULL DEFAULT 'tu';
      ALTER TABLE settings ADD COLUMN mascot_proposals TEXT NOT NULL DEFAULT 'normal';
      ALTER TABLE settings ADD COLUMN mascot_briefings INTEGER NOT NULL DEFAULT 1;

      -- Petite table cle-valeur de la mascotte : astuces deja vues, propositions du jour, refus.
      -- Reconstruite automatiquement : elle est exclue de la sauvegarde.
      CREATE TABLE IF NOT EXISTS mascot_state (
        key TEXT PRIMARY KEY NOT NULL,
        value TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
    `,
  },
  {
    version: 25,
    name: 'add_person_timezone_and_availability',
    sql: `
      -- Fuseau horaire de la personne (nom IANA, par exemple America/New_York), vide si inconnu.
      ALTER TABLE persons ADD COLUMN timezone TEXT;

      -- Quand la personne accepte d etre appelee, en heure locale chez elle : JSON avec les jours
      -- (1 lundi a 7 dimanche) et le debut et la fin en minutes depuis minuit. Vide si non precise.
      ALTER TABLE persons ADD COLUMN availability TEXT;
    `,
  },
  {
    version: 26,
    name: 'add_language_setting',
    sql: `
      -- Langue de l application : auto suit la langue du telephone, sinon fr ou en.
      ALTER TABLE settings ADD COLUMN language TEXT NOT NULL DEFAULT 'auto';
    `,
  },
  {
    version: 27,
    name: 'add_haptics_setting',
    sql: `
      -- Vibrations en reponse aux actions : 1 = actives (par defaut), 0 = coupees.
      ALTER TABLE settings ADD COLUMN haptics_enabled INTEGER NOT NULL DEFAULT 1;
    `,
  },
  {
    version: 28,
    name: 'add_app_lock_and_device_calendar_settings',
    sql: `
      -- Verrouillage de toute l application : 0 = desactive (par defaut). Delai en minutes avant de
      -- redemander une empreinte au retour (0 = tout de suite). Propre au telephone : hors sauvegarde.
      ALTER TABLE settings ADD COLUMN app_lock_enabled INTEGER NOT NULL DEFAULT 0;
      ALTER TABLE settings ADD COLUMN app_lock_delay_minutes INTEGER NOT NULL DEFAULT 0;
      -- Agenda du telephone, en lecture seule : 0 = non affiche (par defaut), hors sauvegarde.
      ALTER TABLE settings ADD COLUMN device_calendar_enabled INTEGER NOT NULL DEFAULT 0;
    `,
  },
  {
    version: 29,
    name: 'link_interactions_to_tasks_and_events',
    sql: `
      -- Un echange peut venir d une tache ou d un evenement, comme il venait deja d un rappel :
      -- chaque source ne compte qu une fois.
      ALTER TABLE interactions ADD COLUMN task_id TEXT;
      ALTER TABLE interactions ADD COLUMN event_id TEXT;
      CREATE INDEX IF NOT EXISTS idx_interactions_reminder ON interactions(reminder_id);
      CREATE INDEX IF NOT EXISTS idx_interactions_event ON interactions(event_id);
      CREATE INDEX IF NOT EXISTS idx_reminders_person ON reminders(person_id);
      CREATE INDEX IF NOT EXISTS idx_tasks_person ON tasks(person_id);
      CREATE INDEX IF NOT EXISTS idx_event_persons_person ON event_persons(person_id);
    `,
  },
  {
    version: 30,
    name: 'add_task_due_date_and_confirmed_reminders',
    sql: `
      -- Echeance d une tache (AAAA-MM-JJ) : la date a laquelle elle doit etre faite, distincte
      -- du jour prevu pour la faire.
      ALTER TABLE tasks ADD COLUMN due_date TEXT;
      -- Rappel a confirmer : il sonne de nouveau tant qu il n est ni termine ni reporte.
      ALTER TABLE reminders ADD COLUMN requires_confirmation INTEGER NOT NULL DEFAULT 0;
    `,
  },
  {
    version: 31,
    name: 'add_people_of_reminders_and_tasks',
    sql: `
      -- Plusieurs personnes par rappel et par tache, comme pour les evenements. La colonne
      -- person_id reste la personne principale (celle que le bouton Appeler appelle).
      CREATE TABLE IF NOT EXISTS reminder_persons (
        reminder_id TEXT NOT NULL,
        person_id TEXT NOT NULL,
        PRIMARY KEY (reminder_id, person_id),
        FOREIGN KEY (reminder_id) REFERENCES reminders(id) ON DELETE CASCADE,
        FOREIGN KEY (person_id) REFERENCES persons(id) ON DELETE CASCADE
      );
      CREATE TABLE IF NOT EXISTS task_persons (
        task_id TEXT NOT NULL,
        person_id TEXT NOT NULL,
        PRIMARY KEY (task_id, person_id),
        FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE,
        FOREIGN KEY (person_id) REFERENCES persons(id) ON DELETE CASCADE
      );
      CREATE INDEX IF NOT EXISTS idx_reminder_persons_person ON reminder_persons(person_id);
      CREATE INDEX IF NOT EXISTS idx_task_persons_person ON task_persons(person_id);
      -- Les liens existants passent dans les nouvelles tables, rien ne se perd
      INSERT OR IGNORE INTO reminder_persons (reminder_id, person_id)
        SELECT id, person_id FROM reminders WHERE person_id IS NOT NULL;
      INSERT OR IGNORE INTO task_persons (task_id, person_id)
        SELECT id, person_id FROM tasks WHERE person_id IS NOT NULL;
    `,
  },
  {
    version: 32,
    name: 'add_reduce_transparency',
    sql: `
      -- Effet verre coupe dans les reglages : cartes et barres sur fond plein, plus lisibles.
      -- Propre au telephone, comme le verrou : pas dans les sauvegardes.
      ALTER TABLE settings ADD COLUMN reduce_transparency INTEGER NOT NULL DEFAULT 0;
    `,
  },
  {
    version: 33,
    name: 'add_coloured_tags',
    sql: `
      -- Etiquettes de couleur, communes aux taches, rappels et evenements. La couleur est un
      -- nom (green, pink...), chaque theme lui donne sa teinte. La vieille colonne tasks.tags,
      -- jamais remplie par un ecran, reste en place sans servir.
      CREATE TABLE IF NOT EXISTS tags (
        id TEXT PRIMARY KEY NOT NULL,
        name TEXT NOT NULL,
        color TEXT NOT NULL DEFAULT 'violet',
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS task_tags (
        task_id TEXT NOT NULL,
        tag_id TEXT NOT NULL,
        PRIMARY KEY (task_id, tag_id),
        FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE,
        FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
      );
      CREATE INDEX IF NOT EXISTS idx_task_tags_tag ON task_tags(tag_id);
      CREATE TABLE IF NOT EXISTS reminder_tags (
        reminder_id TEXT NOT NULL,
        tag_id TEXT NOT NULL,
        PRIMARY KEY (reminder_id, tag_id),
        FOREIGN KEY (reminder_id) REFERENCES reminders(id) ON DELETE CASCADE,
        FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
      );
      CREATE INDEX IF NOT EXISTS idx_reminder_tags_tag ON reminder_tags(tag_id);
      CREATE TABLE IF NOT EXISTS event_tags (
        event_id TEXT NOT NULL,
        tag_id TEXT NOT NULL,
        PRIMARY KEY (event_id, tag_id),
        FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
        FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
      );
      CREATE INDEX IF NOT EXISTS idx_event_tags_tag ON event_tags(tag_id);
    `,
  },
  {
    version: 34,
    name: 'add_quiet_hours',
    sql: `
      -- La nuit des notifications (fiche 011) : entre ces deux heures, tout descend
      -- d un niveau sauf les alarmes. 22 et 7 par defaut, reglables dans les Parametres.
      ALTER TABLE settings ADD COLUMN quiet_hours_start INTEGER NOT NULL DEFAULT 22;
      ALTER TABLE settings ADD COLUMN quiet_hours_end INTEGER NOT NULL DEFAULT 7;
    `,
  },
  {
    version: 35,
    name: 'add_goal_habits',
    sql: `
      -- Un objectif avance aussi avec ses habitudes (fiche 018, etude 15.2).
      CREATE TABLE IF NOT EXISTS goal_habits (
        goal_id TEXT NOT NULL,
        habit_id TEXT NOT NULL,
        added_at TEXT NOT NULL,
        PRIMARY KEY (goal_id, habit_id),
        FOREIGN KEY (goal_id) REFERENCES goals(id) ON DELETE CASCADE,
        FOREIGN KEY (habit_id) REFERENCES habits(id) ON DELETE CASCADE
      );
      CREATE INDEX IF NOT EXISTS idx_goal_habits_habit ON goal_habits(habit_id);
    `,
  },
  {
    version: 36,
    name: 'add_habit_reminder_time',
    sql: `
      -- Une habitude peut sonner a une heure, au format HH:mm (fiche 019, etude 15.2).
      ALTER TABLE habits ADD COLUMN reminder_time TEXT;
    `,
  },
  {
    version: 37,
    name: 'add_moment_kinds_and_alert_levels',
    sql: `
      -- Le type d un moment, et le niveau d alerte choisi pour un moment ou un rappel (fiche 023, etude 6-B et 6-C).
      -- Vide = Autre pour le type, Auto pour le niveau : rien ne change pour ce qui existe deja.
      ALTER TABLE events ADD COLUMN moment_kind TEXT;
      ALTER TABLE events ADD COLUMN alert_level TEXT;
      ALTER TABLE reminders ADD COLUMN alert_level TEXT;
      -- Le niveau par defaut de chaque famille, ecrit reminder=normal;deadline=normal;...
      ALTER TABLE settings ADD COLUMN alert_levels TEXT;
    `,
  },
  {
    version: 38,
    name: 'add_item_invites',
    sql: `
      -- A qui un element a ete envoye, et qui participe (fiche 025, etude 5-A et 12.5).
      -- item_type : task, reminder ou event ; status : invited ou joined. Pas de ligne : jamais envoye.
      CREATE TABLE IF NOT EXISTS item_invites (
        item_type TEXT NOT NULL,
        item_id TEXT NOT NULL,
        person_id TEXT NOT NULL,
        status TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        PRIMARY KEY (item_type, item_id, person_id),
        FOREIGN KEY (person_id) REFERENCES persons(id) ON DELETE CASCADE
      );
    `,
  },
  {
    version: 39,
    name: 'light_theme_for_new_devices_and_planning_prefs',
    sql: `
      -- Un appareil neuf commence en theme clair (fiche 028, etude 16.3).
      -- Seul un appareil dont la presentation n est pas terminee change :
      -- celui qui utilise deja l appli garde son theme.
      UPDATE settings SET appearance_mode = 'light' WHERE onboarding_completed = 0;
      -- Les reglages du Planning (fiche 028, etude 12.8) : vue d ouverture,
      -- premier jour de la semaine, pas du glisser. Vide : les valeurs d avant.
      ALTER TABLE settings ADD COLUMN planning_prefs TEXT;
    `,
  },
  {
    version: 40,
    name: 'add_sound_prefs',
    sql: `
      -- Les sons choisis (fiche 031, etude 16.7) : discret, normal, alarme, et les tons
      -- des moments. Vide : les sons par defaut (Leger, Pulse, Alarme, tons gardes).
      ALTER TABLE settings ADD COLUMN sound_prefs TEXT;
    `,
  },
  {
    version: 41,
    name: 'add_event_priority',
    sql: `
      -- La priorite du moment (fiche 032, etude 16.8) : elle choisit comment il sonne.
      -- Vide : Normale, comme avant.
      ALTER TABLE events ADD COLUMN priority TEXT;
    `,
  },
  {
    version: 42,
    name: 'add_reminder_duration_and_task_focus',
    sql: `
      -- Le temps pour le faire, aussi pour une chose a faire avec une heure (fiche 033,
      -- etude 16.8) : au Planning, elle occupe ce temps. Vide : un simple point, comme avant.
      ALTER TABLE reminders ADD COLUMN estimated_minutes INTEGER;
      -- Les minutes de Focus deja faites pour une tache : 1 h 40 sur 5 h. Vide : aucune.
      ALTER TABLE tasks ADD COLUMN focus_minutes INTEGER;
    `,
  },
  {
    version: 43,
    name: 'add_ambient_background',
    sql: `
      -- Le fond d ambiance, halos violet et cyan (fiche 041, etude 16.11). Vide : allume, comme avant.
      ALTER TABLE settings ADD COLUMN ambient_background INTEGER;
    `,
  },
  {
    version: 44,
    name: 'add_color_theme',
    sql: `
      -- Le theme de couleurs et les couleurs changees a la main (fiche 042). Vide : Junix, comme avant.
      ALTER TABLE settings ADD COLUMN color_theme TEXT;
    `,
  },
  {
    version: 45,
    name: 'add_item_colors',
    sql: `
      -- La couleur d une carte (fiche 043). Vide : la couleur de sa famille, comme avant.
      ALTER TABLE reminders ADD COLUMN color TEXT;
      ALTER TABLE tasks ADD COLUMN color TEXT;
      ALTER TABLE events ADD COLUMN color TEXT;
    `,
  },
  {
    version: 46,
    name: 'add_color_library',
    sql: `
      -- Les couleurs et les themes de l utilisateur (fiches 051 et 052). Vide : aucun, comme avant.
      ALTER TABLE settings ADD COLUMN color_library TEXT;
    `,
  },
  {
    version: 47,
    name: 'add_3c_foundations',
    sql: `
      -- Les fondations du modele 3-C (fiche 060, etude 002 sections 8 et 23).
      -- Le parent d un element (task, reminder ou event) et sa place parmi les enfants.
      -- Vide : un element seul, comme avant.
      ALTER TABLE reminders ADD COLUMN parent_kind TEXT;
      ALTER TABLE reminders ADD COLUMN parent_id TEXT;
      ALTER TABLE reminders ADD COLUMN position INTEGER;
      ALTER TABLE tasks ADD COLUMN parent_kind TEXT;
      ALTER TABLE tasks ADD COLUMN parent_id TEXT;
      ALTER TABLE tasks ADD COLUMN position INTEGER;
      ALTER TABLE events ADD COLUMN parent_kind TEXT;
      ALTER TABLE events ADD COLUMN parent_id TEXT;
      ALTER TABLE events ADD COLUMN position INTEGER;
      -- Les champs communs, pour que rien ne se perde quand un element change de sorte.
      ALTER TABLE reminders ADD COLUMN due_date TEXT;
      ALTER TABLE reminders ADD COLUMN goal_id TEXT;
      ALTER TABLE reminders ADD COLUMN location TEXT;
      ALTER TABLE reminders ADD COLUMN focus_minutes INTEGER;
      ALTER TABLE tasks ADD COLUMN location TEXT;
      ALTER TABLE events ADD COLUMN due_date TEXT;
      ALTER TABLE events ADD COLUMN goal_id TEXT;
      ALTER TABLE events ADD COLUMN estimated_minutes INTEGER;
      ALTER TABLE events ADD COLUMN focus_minutes INTEGER;
      CREATE INDEX IF NOT EXISTS idx_reminders_parent ON reminders(parent_kind, parent_id);
      CREATE INDEX IF NOT EXISTS idx_tasks_parent ON tasks(parent_kind, parent_id);
      CREATE INDEX IF NOT EXISTS idx_events_parent ON events(parent_kind, parent_id);
      -- Les etapes des trois sortes, sur autant de niveaux que voulu.
      -- owner_kind : task, reminder ou event. parent_step_id vide : une etape du premier niveau.
      CREATE TABLE IF NOT EXISTS etapes (
        id TEXT PRIMARY KEY NOT NULL,
        owner_kind TEXT NOT NULL,
        owner_id TEXT NOT NULL,
        parent_step_id TEXT,
        title TEXT NOT NULL,
        is_completed INTEGER NOT NULL DEFAULT 0,
        position INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL,
        completed_at TEXT
      );
      CREATE INDEX IF NOT EXISTS idx_etapes_owner ON etapes(owner_kind, owner_id);
      CREATE INDEX IF NOT EXISTS idx_etapes_parent ON etapes(parent_step_id);
      -- Les sous-taches et les listes des rappels y sont recopiees. Les anciennes tables restent
      -- telles quelles, comme filet, jusqu a la fiche 077.
      ${RECOPIE_VERS_ETAPES_SQL}
    `,
  },
  {
    version: 48,
    name: 'add_step_time',
    sql: `
      -- L heure d une etape d un moment (fiche 069) : le choix, et pour « choisie » l ecart en minutes avec le debut
      ALTER TABLE etapes ADD COLUMN rappel_mode TEXT;
      ALTER TABLE etapes ADD COLUMN rappel_ecart INTEGER;
    `,
  },
  {
    version: 49,
    name: 'add_step_date',
    sql: `
      -- Le jour et l heure d une etape d un « a faire », qui n a pas d heure (fiche 069 b)
      ALTER TABLE etapes ADD COLUMN rappel_le TEXT;
    `,
  },
];

