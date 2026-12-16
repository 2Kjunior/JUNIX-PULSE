// Aller-retour d'une sauvegarde sur une vraie base SQLite, créée par les vraies migrations.
import { MIGRATIONS } from '../database/migrations';
import { createBackup, importBackup, parseBackup } from '../services/backup-service';

jest.mock('../services/sanctum-auth-service', () => ({
  SanctumAuthService: { exportBackupKeys: async () => null },
}));

const { DatabaseSync } = require('node:sqlite');

// Une base neuve, habillée des quelques méthodes d'expo-sqlite utilisées par le service
function baseNeuve() {
  const base = new DatabaseSync(':memory:');
  for (const migration of MIGRATIONS) base.exec(migration.sql);
  return {
    base,
    getAllAsync: async (sql: string) => base.prepare(sql).all().map((ligne: object) => ({ ...ligne })),
    runAsync: async (sql: string, valeurs: unknown[]) => base.prepare(sql).run(...valeurs),
    execAsync: async (sql: string) => base.exec(sql),
    withTransactionAsync: async (travail: () => Promise<void>) => travail(),
  };
}

// Remplit toutes les colonnes des réglages, comme sur un téléphone utilisé depuis un moment
function remplirLesReglages(base: any) {
  base.exec('DELETE FROM settings');
  base.exec(`INSERT INTO settings (id, timezone, created_at, updated_at, ambient_background, color_theme,
    app_lock_enabled, device_calendar_enabled, reduce_transparency)
    VALUES ('default', 'Africa/Abidjan', '2026-12-01', '2026-12-01', 1, 'violet', 1, 1, 1)`);
}

describe('sauvegarde : aller-retour', () => {
  it('relit sa propre sauvegarde et la restaure sur une base neuve', async () => {
    const ancien = baseNeuve();
    remplirLesReglages(ancien.base);

    const contenu = await createBackup(ancien as never);
    const donnees = parseBackup(contenu);
    expect(donnees.settings[0]).not.toHaveProperty('app_lock_enabled');

    const nouveau = baseNeuve();
    nouveau.base.exec('DELETE FROM settings');
    await importBackup(nouveau as never, donnees);
    const [reglages] = await nouveau.getAllAsync('SELECT * FROM settings');
    expect(reglages).toMatchObject({ ambient_background: 1, color_theme: 'violet', app_lock_enabled: 0 });
  });

  it('accepte les fichiers déjà créés, qui portent les réglages propres au téléphone', async () => {
    const ancien = baseNeuve();
    remplirLesReglages(ancien.base);
    const contenu = JSON.parse(await createBackup(ancien as never));
    contenu.data.settings = await ancien.getAllAsync('SELECT * FROM settings');

    expect(() => parseBackup(JSON.stringify(contenu))).not.toThrow();
  });

  it('connaît toutes les colonnes des tables sauvegardées', async () => {
    const { base } = baseNeuve();
    const { TABLE_COLUMNS, COLONNES_DU_TELEPHONE } = require('../services/backup-service');
    for (const [table, colonnes] of Object.entries(TABLE_COLUMNS as Record<string, string[]>)) {
      const reelles = base.prepare(`PRAGMA table_info(${table})`).all().map((c: any) => c.name);
      const propres = table === 'settings' ? COLONNES_DU_TELEPHONE : [];
      const oubliees = reelles.filter((c: string) => !colonnes.includes(c) && !propres.includes(c));
      expect({ table, oubliees }).toEqual({ table, oubliees: [] });
    }
  });
});
