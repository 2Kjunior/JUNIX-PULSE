# FICHE OPÉRATOIRE N° 060 — Les fondations du modèle 3-C

Projet : **Junix Pulse** · Date : 10 décembre 2026 · Suite de : [FICHE 059](FICHE-059-bande-cette-semaine.md) · Décidé dans : [ÉTUDE 002](../etudes/ETUDE-002-modele-de-l-appli.md), sections 8, 23, 24 et 27

---

## 1. Objectif

C'est la première fiche de la feuille de route 3-C. Elle pose ce sur quoi tout le reste s'appuie. **Rien ne change à l'écran, et c'est voulu.**

| Ce que demande 3-C | Ce que fait cette fiche |
|---|---|
| un élément peut avoir un **parent** (un moment qui contient ses tâches et ses rappels) | trois colonnes sur les trois tables : `parent_kind`, `parent_id`, `position` |
| rien ne se perd quand un élément **change de sorte** | les champs communs qui manquaient : échéance, objectif, lieu, minutes de Focus, durée |
| des **étapes** pour les trois sortes, sur autant de niveaux que voulu | la table **`etapes`** ; les sous-tâches et les listes des rappels y sont **recopiées** |
| les sauvegardes | elles emportent tout cela ; **une ancienne sauvegarde se relit** et ses étapes sont recopiées |

En chemin, deux défauts trouvés et corrigés :

| Défaut (existait avant cette fiche) | Conséquence | Correction |
|---|---|---|
| la sauvegarde refusait les **minutes** ajoutées par la fiche 033 (durée d'un rappel, minutes de Focus d'une tâche) | une sauvegarde contenant un rappel avec une durée **ne se restaurait pas** : « Format de sauvegarde invalide : reminders[0].estimated_minutes doit être du texte » (vérifié en rejouant le test sur l'ancien code) | ces colonnes sont déclarées comme nombres |
| « Effacer toutes les données » oubliait **deux tables** : objectifs ↔ habitudes (`goal_habits`) et invitations (`item_invites`) | après un effacement, ces liens restaient dans la base | elles sont effacées, avec `etapes` |

![Les étapes sur le web](images/fiche-060-etapes-web.jpg)

*Figure 60-1 — Sur le web, après la migration : une tâche créée avec deux étapes, la première cochée. Après rechargement, « 1 / 2 done » : les étapes vivent maintenant dans `etapes`.*

## 2. État de départ

| À vérifier | Comment | Résultat attendu |
|---|---|---|
| L'étude 002 est commitée | `git log --oneline -1` | `39acb96 docs(etude): study 002, the 3-C roadmap (sheets 060 to 077)` |
| Tout passe | `npx jest` | `Tests: 2423 passed` |
| La base est à la migration 46 | `src/database/migrations.ts` | la dernière est `add_color_library` |

## 3. Matériel

Rien de nouveau dans l'appli. Pour l'essai de la section 8, **Python** (déjà sur la machine, avec son SQLite 3.50) : aucune dépendance ajoutée au projet.

## 4. Hypothèses

- **Migration en ajout seulement.** Des colonnes et une table sont ajoutées. Rien n'est supprimé, renommé ni réécrit. Les anciennes valeurs restent intactes, les nouvelles colonnes sont vides (vérifié, section 8).
- **`etapes` devient la seule source des étapes dès cette fiche.** Les dépôts lisent et écrivent dans `etapes`. `subtasks` et `reminder_checklist_items` restent **telles qu'au moment de la migration**, comme filet, et ne bougent plus. Elles seront retirées (ou gardées en lecture seule) à la fiche 077.
- **Les noms.** La table s'appelle `etapes` (décision du 10 décembre). Ses colonnes sont en anglais, comme toutes les colonnes de la base (convention du 2 décembre : les noms de la base ne changent pas de langue). Les sortes y sont écrites `task`, `reminder`, `event`, comme dans `item_invites`.
- **Une étape a toujours un propriétaire** (`owner_kind` + `owner_id`). `parent_step_id` vide : elle est au premier niveau. Les niveaux suivants serviront à la fiche 065. D'ici là, les écrans ne lisent que le premier niveau.
- **La recopie ne tourne qu'une fois** : à la migration, ou à la restauration d'une sauvegarde **faite avant cette fiche** (elle n'a pas de clé `etapes`). Une sauvegarde récente apporte ses étapes telles quelles. Sans cette règle, une étape supprimée reviendrait depuis le filet.
- **Pas de lien SQL (`FOREIGN KEY`) sur `etapes`** : son propriétaire peut être dans trois tables. Comme les éléments ne sont jamais vraiment effacés (seulement marqués `deleted_at`), rien ne reste orphelin.
- Les nouveaux champs des entités (`parentKind`, `parentId`, `position`, et les champs communs) sont **lus et écrits** par les dépôts. Aucun écran ne les montre encore.

## 5. Carte de l'intervention

| Fichier | Action |
|---|---|
| `database/migrations.ts` | la migration **47** `add_3c_foundations` ; la recopie partagée `RECOPIE_VERS_ETAPES_SQL` |
| `domain/entities/index.ts` | le type `SorteElement` ; les nouveaux champs de `Rappel`, `Tache`, `Evenement` |
| `repositories/champs-communs.ts` (**nouveau**) | lire le parent d'une ligne |
| `repositories/task-repository.ts` | les champs ; les sous-tâches dans `etapes` |
| `repositories/reminder-repository.ts` | les champs ; la liste du rappel dans `etapes` |
| `repositories/event-repository.ts` | les champs |
| `services/backup-service.ts` | `etapes`, les nouvelles colonnes, les nombres oubliés, la recopie à la restauration |
| `database/seed.ts` | l'effacement complet : `etapes`, `goal_habits`, `item_invites` |
| `__tests__/fondations-3c.test.ts` (**nouveau**), `__tests__/persistence.test.ts` | les tests |
| `docs/fiches/outils/extraire-migrations.js`, `essai-migration-47.py` (**nouveaux**) | l'essai sur une base pleine |

## 6. Sauvegarde

- `git status` : seuls les fichiers de la section 5 (hors `docs/motion/` et FICHE-M01).
- **Sur ton téléphone**, avant d'installer un APK qui contient cette fiche : fais une sauvegarde depuis Réglages. La migration est en ajout, mais une sauvegarde reste la règle avant tout changement de base.

## 7. Pas à pas

### 7.1 La migration 47

Dans `src/database/migrations.ts`, **avant** `export const MIGRATIONS`, la recopie partagée (la migration et la restauration s'en servent) :

```ts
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
```

Une ligne de liste de rappel n'a pas de date de création : elle prend celle de son rappel.

À la fin du tableau `MIGRATIONS`, la migration 47 :

```ts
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
```

**Attention aux commentaires** : aucune apostrophe dans une ligne `--` (« d un », « jusqu a »). Sur le web, SQLite lirait l'apostrophe comme le début d'un texte et sauterait la suite sans erreur. Le test `migrations-sql.test.ts` le vérifie.

Le runner (`sqlite.ts`) applique chaque migration **dans une transaction** : si une ligne échoue, rien n'est appliqué, et la migration sera retentée au prochain lancement.

### 7.2 Les entités

Dans `src/domain/entities/index.ts` :

```ts
/** Les trois sortes d'élément, telles qu'écrites dans la base (fiche 060 : parents et étapes). */
export type SorteElement = 'task' | 'reminder' | 'event';

/** Ce sur quoi une étiquette peut se poser. */
export type SorteElementEtiquette = SorteElement;
```

Et dans `Rappel`, `Tache` et `Evenement`, le même bloc :

```ts
  /** Le parent de cet élément (fiche 060, modèle 3-C) ; absent, c'est un élément seul. */
  parentKind?: SorteElement;
  parentId?: string;
  /** Sa place parmi les enfants de son parent. */
  position?: number;
```

Plus les champs communs qui manquaient : `dueDate`, `goalId`, `location`, `focusMinutes` pour `Rappel` ; `location` pour `Tache` ; `dueDate`, `goalId`, `estimatedMinutes`, `focusMinutes` pour `Evenement`. Tous sont **facultatifs** (`?`) : le reste du code n'a rien à changer.

### 7.3 Lire le parent d'une ligne

Nouveau fichier `src/repositories/champs-communs.ts` :

```ts
import type { SorteElement } from '../domain/entities';

const SORTES: readonly SorteElement[] = ['task', 'reminder', 'event'];

/** Une sorte lue dans la base ; une valeur inconnue ou vide ne donne rien. */
export function sorteElementDe(valeur: unknown): SorteElement | undefined {
  return SORTES.includes(valeur as SorteElement) ? (valeur as SorteElement) : undefined;
}

/** Le parent et la place d'un élément, lus dans sa ligne. Sans parent connu, pas de parent du tout. */
export function parentDeLigne(ligne: Record<string, unknown>): {
  parentKind?: SorteElement;
  parentId?: string;
  position?: number;
} {
  const parentKind = sorteElementDe(ligne.parent_kind);
  const parentId = typeof ligne.parent_id === 'string' && ligne.parent_id ? ligne.parent_id : undefined;
  const position = typeof ligne.position === 'number' ? ligne.position : undefined;
  return parentKind && parentId ? { parentKind, parentId, position } : { position };
}
```

Un parent à moitié écrit (une sorte sans id, ou une sorte inconnue) est ignoré : l'élément reste seul plutôt que de pointer vers rien.

### 7.4 Les dépôts : les nouveaux champs

Le même geste dans les trois dépôts, illustré avec les tâches (`task-repository.ts`) :

1. **Lire** : dans `rowToTask`, après `personId` :
   ```ts
       location: (row.location as string | null) ?? undefined,
       ...parentDeLigne(row),
   ```
2. **Créer** : la requête `INSERT INTO tasks` reçoit `location, parent_kind, parent_id, position` (et quatre `?` de plus), avec les valeurs `task.location ?? null, task.parentKind ?? null, task.parentId ?? null, task.position ?? null`.
3. **Modifier** : dans `update`, un bloc par champ, sur le modèle des autres :
   ```ts
       if (params.parentKind !== undefined) {
         setClauses.push('parent_kind = ?');
         values.push(params.parentKind);
       }
   ```

Pour les rappels, `CreateReminderParams` et `UpdateReminderParams` sont écrits à la main : ils reçoivent les sept champs (`parentKind`, `parentId`, `position`, `dueDate`, `goalId`, `location`, `focusMinutes`). Pour les tâches et les moments, les paramètres de `update` viennent de l'entité : ils suivent seuls.

### 7.5 Les dépôts : les étapes dans `etapes`

**Tâches** (`task-repository.ts`) : les quatre fonctions des sous-tâches gardent leur nom et leur forme (`SousTache`). Seule la table change :

```ts
  async createSubtask(subtask: SousTache): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
      `INSERT INTO etapes (id, owner_kind, owner_id, parent_step_id, title, is_completed, position, created_at)
       VALUES (?, 'task', ?, NULL, ?, 0, ?, ?)`,
      subtask.id, subtask.taskId, subtask.title, subtask.position, subtask.createdAt
    );
  },

  async findSubtasks(taskId: string): Promise<SousTache[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<Record<string, unknown>>(
      `SELECT * FROM etapes WHERE owner_kind = 'task' AND owner_id = ? AND parent_step_id IS NULL ORDER BY position ASC`,
      taskId
    );
    return rows.map(rowToSubtask);
  },
```

`updateSubtask` et `deleteSubtask` visent `etapes`. Dans `rowToSubtask`, `taskId` se lit dans `owner_id`.

**Rappels** (`reminder-repository.ts`) : même chose pour la liste, avec `'reminder'`. Cocher une ligne note maintenant **quand** elle a été cochée (`completed_at`), comme pour une tâche.

### 7.6 La sauvegarde

Dans `src/services/backup-service.ts` :

- `BACKUP_TABLES` : `'etapes'` après `'subtasks'`.
- `TABLE_COLUMNS` : les nouvelles colonnes de `reminders`, `tasks`, `events`, et celles de `etapes`.
- `REQUIRED_COLUMNS.etapes` : `id`, `owner_kind`, `owner_id`, `title`, `is_completed`, `position`, `created_at`.
- `INTEGER_COLUMNS` (**la correction du défaut**) :
  ```ts
    // Since sheet 060, the minutes added by sheet 033 too: a backup holding them restores again
    tasks: ['estimated_minutes', 'focus_minutes', 'position'],
    reminders: ['requires_confirmation', 'estimated_minutes', 'focus_minutes', 'position'],
    subtasks: ['is_completed', 'position'],
    etapes: ['is_completed', 'position'],
    events: ['travel_buffer_minutes', 'estimated_minutes', 'focus_minutes', 'position'],
  ```
- `ENUM_COLUMNS` : `parent_kind` et `owner_kind` n'acceptent que `task`, `reminder`, `event`. Une sauvegarde avec une autre valeur est refusée.
- Le schéma : `etapes: z.array(BackupRowSchema).optional()`. **`optional` et non `default([])`** : il faut savoir si la clé manque (sauvegarde ancienne) ou si elle est vide (sauvegarde récente sans étape).
- `validateRows` et `importBackup` lisent `data[table] ?? []`.
- À la fin de la transaction de `importBackup` :
  ```ts
      // A backup made before sheet 060 has no steps: they come from its subtasks and lists
      if (data.etapes === undefined) {
        await db.execAsync(RECOPIE_VERS_ETAPES_SQL);
      }
  ```

### 7.7 L'effacement complet

Dans `src/database/seed.ts`, `clearAllData`, la liste des tables gagne `goal_habits` (avant `habits`), `item_invites` et `etapes` (avant `goals`… dans l'ordre : les liens d'abord). Le test de `persistence.test.ts` suit.

### 7.8 Les tests

`src/__tests__/fondations-3c.test.ts` (13 tests) vérifie :
- la migration : son nom, les colonnes, la table, la recopie, et qu'elle ne contient ni `DROP` ni `DELETE` ;
- le parent lu dans une ligne : sorte connue, parent à moitié écrit ignoré ;
- les étapes lues et écrites dans `etapes` (tâche et rappel) ;
- la sauvegarde : une ancienne est relue et recopiée, une récente garde ses étapes sans recopie, une sorte inconnue est refusée, **les minutes d'un rappel et d'une tâche sont restaurées**, le parent et les champs communs passent.

## 8. Vérification

| Contrôle | Commande | Résultat |
|---|---|---|
| Tous les tests | `npx jest` | `Test Suites: 117 passed`, `Tests: 2437 passed` |
| Les types | `npx tsc --noEmit` | aucune erreur |
| Le style du code | `npx eslint` sur les fichiers touchés | aucune erreur |
| Le défaut de la sauvegarde existait | le test « restaure la durée d'un rappel… » rejoué sur l'ancien `backup-service.ts` | **échoue** : « reminders[0].estimated_minutes doit être du texte » ; il passe avec la correction |
| La migration sur une base pleine | voir ci-dessous | `TOUT BON` (11 contrôles) |
| Sur le web, base existante (migration 46) | lancer l'appli, créer une tâche avec 2 étapes, en cocher une, recharger | la migration passe sans erreur ; « 1 / 2 done » après rechargement (figure 60-1) |

**L'essai sur une base pleine** (SQLite 3.50, en mémoire) :

```powershell
node docs/fiches/outils/extraire-migrations.js . $env:TEMP\migrations.json
python -I docs/fiches/outils/essai-migration-47.py $env:TEMP\migrations.json
```

Le script applique les migrations 1 à 46. Il remplit la base avec 200 tâches (3 étapes chacune), 100 rappels (une liste de 2) et 50 moments, puis applique la 47 et contrôle :
- 800 étapes, identiques ligne à ligne à leurs sous-tâches et listes ;
- les anciennes tables inchangées ;
- les anciennes colonnes intactes et les nouvelles vides ;
- une recopie rejouée ne double rien ;
- l'intégrité de la base et de ses liens.

## 9. Retour arrière

**Avant le commit** :

```powershell
git checkout -- src/__tests__/persistence.test.ts src/database/migrations.ts src/database/seed.ts src/domain/entities/index.ts src/repositories/event-repository.ts src/repositories/reminder-repository.ts src/repositories/task-repository.ts src/services/backup-service.ts
```

Puis supprimer les fichiers nouveaux : `src/repositories/champs-communs.ts`, `src/__tests__/fondations-3c.test.ts`, les deux outils, l'image et cette fiche.

**Après installation sur un téléphone**, on ne revient pas en arrière dans la base : une migration appliquée ne se défait pas. Ce n'est pas un risque pour tes données, puisque tout est en ajout. Une ancienne version de l'appli ignorerait les nouvelles colonnes et verrait les étapes telles qu'au moment de la migration (le filet).

## 10. Bilan

- **Fait** : la base est prête pour 3-C (parents, champs communs, étapes des trois sortes). Les étapes passent par `etapes`, et la sauvegarde suit. Deux défauts anciens sont corrigés : les minutes refusées à la restauration, deux tables oubliées à l'effacement.
- **Vérifié** : 2437 tests, les types, le style, l'essai sur une base pleine, le web sur une base existante.
- **Pas vérifié** : sur un téléphone Android (SQLCipher). La migration n'utilise que du SQL simple (`ALTER TABLE ADD COLUMN`, `CREATE TABLE`, `INSERT … SELECT`), le même que les 46 précédentes. **À voir au prochain APK.**
- Pas d'APK. La prochaine fiche est la **061 : les couleurs du thème partout** (maquette d'abord).
