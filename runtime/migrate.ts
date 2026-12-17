import { readFileSync } from 'node:fs';
import type Database from 'better-sqlite3';
import { AppError } from './protocol.js';

const migrations = ['001-foundation.sql', '002-run-requests.sql', '003-conversation.sql', '004-budget-pools.sql', '005-task-memory.sql', '006-process-leases.sql', '007-journal-indexes.sql', '008-repository-operations.sql', '009-budget-revisions.sql', '010-repository-setup.sql', '011-usage-snapshots.sql', '012-budget-alerts.sql', '013-queue-autosend.sql', '014-usage-overview.sql', '015-crosswalk-jobs.sql']
  .map(name => ({ name, version: Number(name.slice(0, 3)) }));

function adoptCrosswalkPreview(db: Database.Database) {
  const preview = db.prepare(`SELECT 1 FROM migrations WHERE version=14
    AND EXISTS (SELECT 1 FROM sqlite_master WHERE type='table' AND name='crosswalk_jobs')
    AND EXISTS (SELECT 1 FROM sqlite_master WHERE type='table' AND name='crosswalk_connection')`).get();
  if (!preview) return false;
  // The local Crosswalk pilot used 014 before that slot was reserved for quota evidence.
  const usage = db.prepare("SELECT 1 FROM sqlite_master WHERE type='index' AND name='events_provider_quota'").get();
  if (!usage) db.prepare('DELETE FROM migrations WHERE version=14').run();
  return true;
}

export function migrate(db: Database.Database) {
  db.exec('CREATE TABLE IF NOT EXISTS migrations(version INTEGER PRIMARY KEY, applied_at TEXT NOT NULL)');
  const applied = db.prepare('SELECT version FROM migrations ORDER BY version').all() as { version: number }[];
  if (applied.some(row => row.version > migrations.at(-1)!.version)) throw new AppError(409, 'Archivio creato da una versione più recente di Lagoto');
  const recordMigration = db.prepare('INSERT INTO migrations(version,applied_at) VALUES(?,?)');
  if (applied.some(row => row.version === 14) && !applied.some(row => row.version === 15)) {
    db.transaction(() => {
      if (adoptCrosswalkPreview(db)) recordMigration.run(15, new Date().toISOString());
    }).immediate();
  }
  const hasMigration = db.prepare('SELECT 1 FROM migrations WHERE version=?');
  for (const { name, version } of migrations) {
    if (hasMigration.get(version)) continue;
    db.transaction(() => {
      db.exec(readFileSync(new URL(`migrations/${name}`, import.meta.url), 'utf8'));
      // Early P00 databases contained this table before versioned migration 002.
      if (version === 2 && !(db.pragma('table_info(run_requests)') as { name: string }[]).some(row => row.name === 'fingerprint'))
        db.exec('ALTER TABLE run_requests ADD COLUMN fingerprint TEXT');
      recordMigration.run(version, new Date().toISOString());
    }).immediate();
  }
}
