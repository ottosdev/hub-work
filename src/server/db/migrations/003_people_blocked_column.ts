import { type Kysely } from "kysely";
import type { Database } from "../types";

/* Somente schema builder e Kysely tipado: portável entre SQLite e Postgres. */
export async function up(db: Kysely<unknown>): Promise<void> {
  // Marca da coluna Bloqueada: inteiro 0/1 (PROP-03)
  await db.schema.alterTable("columns").addColumn("is_blocked", "integer", (c) => c.notNull().defaultTo(0)).execute();

  await db.schema.createTable("people")
    .addColumn("id", "text", (c) => c.primaryKey())
    .addColumn("name", "text", (c) => c.notNull())
    .addColumn("name_key", "text", (c) => c.notNull().unique())
    .addColumn("created_at", "text", (c) => c.notNull())
    .execute();

  await db.schema.createTable("task_people")
    .addColumn("task_id", "text", (c) => c.notNull().references("tasks.id").onDelete("cascade"))
    .addColumn("person_id", "text", (c) => c.notNull().references("people.id"))
    .addColumn("position", "double precision", (c) => c.notNull())
    .addPrimaryKeyConstraint("task_people_pk", ["task_id", "person_id"])
    .execute();
  await db.schema.createIndex("task_people_person_idx").on("task_people").column("person_id").execute();

  await ensureBlockedColumns(db as Kysely<Database>);
}

export async function down(db: Kysely<unknown>): Promise<void> {
  await db.schema.dropTable("task_people").execute();
  await db.schema.dropTable("people").execute();
  await db.schema.alterTable("columns").dropColumn("is_blocked").execute();
}

const isBlockedName = (name: string) => name.trim().toLocaleLowerCase("pt-BR") === "bloqueada";

/**
 * Passo de dados da migration, idempotente por quadro (decisão 0015).
 * Não abre transação própria: roda dentro da do migrator ou direto no `db` recebido.
 * Para cada quadro: se já há coluna marcada, nada; senão marca a primeira coluna não concluída
 * chamada "Bloqueada" (ignora caixa e espaços nas pontas); senão cria a coluna.
 */
export async function ensureBlockedColumns(db: Kysely<Database>): Promise<void> {
  const boards = await db.selectFrom("boards").select("id").execute();
  for (const b of boards) {
    const cols = await db.selectFrom("columns").selectAll().where("board_id", "=", b.id).orderBy("position").execute();
    if (cols.some((c) => c.is_blocked === 1)) continue; // PROP-07
    const existing = cols.find((c) => c.is_done === 0 && isBlockedName(c.name)); // PROP-09
    if (existing) {
      await db.updateTable("columns").set({ is_blocked: 1 }).where("id", "=", existing.id).execute();
      continue;
    }
    // PROP-04: nova "Bloqueada" antes da primeira concluída; sem concluída, no fim do quadro
    const doneIdx = cols.findIndex((c) => c.is_done === 1);
    let position: number;
    if (doneIdx === -1) position = (cols.length ? cols[cols.length - 1].position : 0) + 1024;
    else position = ((doneIdx > 0 ? cols[doneIdx - 1].position : 0) + cols[doneIdx].position) / 2;
    await db.insertInto("columns").values({
      id: crypto.randomUUID(), board_id: b.id, name: "Bloqueada", color: "ochre", is_done: 0, is_blocked: 1, position,
    }).execute();
  }
}
