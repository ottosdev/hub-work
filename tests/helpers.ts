import { createDb, type DB } from "@/server/db/client";
import { migrateDown, migrateToLatest } from "@/server/db/migrate";
import { seed } from "@/server/db/seed";
import { createRepositories } from "@/server/repositories";

/** SQLite em memória por padrão; com DB_DRIVER=postgres roda a mesma suíte no Postgres. */
export async function makeDb(): Promise<DB> {
  const pg = process.env.DB_DRIVER === "postgres";
  const db = pg ? createDb() : createDb({ driver: "sqlite", url: ":memory:" });
  if (pg) await migrateDown(db);
  await migrateToLatest(db);
  return db;
}
export async function makeSeeded() {
  const db = await makeDb();
  await seed(db);
  return { db, repos: createRepositories(db) };
}
