import fs from "node:fs";
import path from "node:path";
import Sqlite from "better-sqlite3";
import { Kysely, PostgresDialect, SqliteDialect, type Dialect } from "kysely";
import { Pool } from "pg";
import type { Database } from "./types";

export type DB = Kysely<Database>;

function sqlitePath(url: string): string {
  if (url === ":memory:" || url === "file::memory:") return ":memory:";
  return url.replace(/^file:/, "");
}

/** Cria um Kysely conforme as variáveis de ambiente. Único lugar que conhece os drivers. */
export function createDb(opts: { driver?: string; url?: string } = {}): DB {
  const driver = opts.driver ?? process.env.DB_DRIVER ?? "sqlite";
  let dialect: Dialect;
  if (driver === "postgres") {
    const url = opts.url ?? process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL é obrigatório com DB_DRIVER=postgres");
    dialect = new PostgresDialect({ pool: new Pool({ connectionString: url, max: 10 }) });
  } else if (driver === "sqlite") {
    const url = opts.url ?? process.env.DATABASE_URL ?? "file:./data/workhub.db";
    const file = sqlitePath(url);
    if (file !== ":memory:") fs.mkdirSync(path.dirname(path.resolve(/*turbopackIgnore: true*/ file)), { recursive: true });
    const database = new Sqlite(file);
    database.pragma("journal_mode = WAL");
    database.pragma("foreign_keys = ON");
    dialect = new SqliteDialect({ database });
  } else {
    throw new Error(`DB_DRIVER inválido: ${driver}`);
  }
  return new Kysely<Database>({ dialect });
}

const g = globalThis as unknown as { __workhubDb?: DB };

/** Singleton em globalThis para sobreviver ao hot-reload. */
export function getDb(): DB {
  if (!g.__workhubDb) g.__workhubDb = createDb();
  return g.__workhubDb;
}
