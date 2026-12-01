import type { Kysely } from "kysely";

/** Marca uma tarefa como bug. Inteiro 0/1 (portável entre SQLite e Postgres). */
export async function up(db: Kysely<unknown>): Promise<void> {
  await db.schema.alterTable("tasks").addColumn("is_bug", "integer", (c) => c.notNull().defaultTo(0)).execute();
}

export async function down(db: Kysely<unknown>): Promise<void> {
  await db.schema.alterTable("tasks").dropColumn("is_bug").execute();
}
