import { promises as fs } from "node:fs";
import path from "node:path";
import { FileMigrationProvider, Migrator } from "kysely/migration";
import type { DB } from "./client";

export function makeMigrator(db: DB) {
  return new Migrator({
    db,
    provider: new FileMigrationProvider({ fs, path, migrationFolder: path.join(__dirname, "migrations") }),
  });
}

export async function migrateToLatest(db: DB): Promise<void> {
  const { error, results } = await makeMigrator(db).migrateToLatest();
  for (const r of results ?? []) {
    if (r.status === "Error") console.error(`✗ migration ${r.migrationName}`);
  }
  if (error) throw error;
}

export async function migrateDown(db: DB): Promise<void> {
  const m = makeMigrator(db);
  for (;;) {
    const { error, results } = await m.migrateDown();
    if (error) throw error;
    if (!results || results.length === 0) break;
  }
}
