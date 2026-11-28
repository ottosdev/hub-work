import { type Kysely } from "kysely";

/* Somente schema builder: portável entre SQLite e Postgres. */
export async function up(db: Kysely<unknown>): Promise<void> {
  await db.schema.createTable("boards")
    .addColumn("id", "text", (c) => c.primaryKey())
    .addColumn("name", "text", (c) => c.notNull())
    .addColumn("key", "text", (c) => c.notNull().unique())
    .addColumn("color", "text", (c) => c.notNull())
    .addColumn("position", "double precision", (c) => c.notNull())
    .addColumn("created_at", "text", (c) => c.notNull())
    .execute();

  await db.schema.createTable("columns")
    .addColumn("id", "text", (c) => c.primaryKey())
    .addColumn("board_id", "text", (c) => c.notNull().references("boards.id").onDelete("cascade"))
    .addColumn("name", "text", (c) => c.notNull())
    .addColumn("color", "text", (c) => c.notNull())
    .addColumn("is_done", "integer", (c) => c.notNull().defaultTo(0))
    .addColumn("position", "double precision", (c) => c.notNull())
    .execute();
  await db.schema.createIndex("columns_board_idx").on("columns").column("board_id").execute();

  await db.schema.createTable("tasks")
    .addColumn("id", "text", (c) => c.primaryKey())
    .addColumn("board_id", "text", (c) => c.notNull().references("boards.id").onDelete("cascade"))
    .addColumn("column_id", "text", (c) => c.notNull().references("columns.id").onDelete("cascade"))
    .addColumn("number", "integer", (c) => c.notNull())
    .addColumn("title", "text", (c) => c.notNull())
    .addColumn("description", "text", (c) => c.notNull().defaultTo(""))
    .addColumn("priority", "integer", (c) => c.notNull().defaultTo(2))
    .addColumn("due", "text")
    .addColumn("done_at", "text")
    .addColumn("prev_column_id", "text")
    .addColumn("position", "double precision", (c) => c.notNull())
    .addColumn("created_at", "text", (c) => c.notNull())
    .addColumn("updated_at", "text", (c) => c.notNull())
    .addUniqueConstraint("tasks_board_number_uq", ["board_id", "number"])
    .execute();
  await db.schema.createIndex("tasks_column_idx").on("tasks").column("column_id").execute();
  await db.schema.createIndex("tasks_due_idx").on("tasks").column("due").execute();

  await db.schema.createTable("task_tags")
    .addColumn("task_id", "text", (c) => c.notNull().references("tasks.id").onDelete("cascade"))
    .addColumn("tag", "text", (c) => c.notNull())
    .addPrimaryKeyConstraint("task_tags_pk", ["task_id", "tag"])
    .execute();

  await db.schema.createTable("checklist_items")
    .addColumn("id", "text", (c) => c.primaryKey())
    .addColumn("task_id", "text", (c) => c.notNull().references("tasks.id").onDelete("cascade"))
    .addColumn("text", "text", (c) => c.notNull())
    .addColumn("done", "integer", (c) => c.notNull().defaultTo(0))
    .addColumn("position", "double precision", (c) => c.notNull())
    .execute();
  await db.schema.createIndex("checklist_task_idx").on("checklist_items").column("task_id").execute();

  await db.schema.createTable("board_counters")
    .addColumn("board_id", "text", (c) => c.primaryKey().references("boards.id").onDelete("cascade"))
    .addColumn("next_number", "integer", (c) => c.notNull())
    .execute();

  await db.schema.createTable("snippets")
    .addColumn("id", "text", (c) => c.primaryKey())
    .addColumn("kind", "text", (c) => c.notNull())
    .addColumn("title", "text", (c) => c.notNull())
    .addColumn("lang", "text", (c) => c.notNull().defaultTo("text"))
    .addColumn("code", "text", (c) => c.notNull())
    .addColumn("created_at", "text", (c) => c.notNull())
    .addColumn("updated_at", "text", (c) => c.notNull())
    .execute();

  await db.schema.createTable("snippet_tags")
    .addColumn("snippet_id", "text", (c) => c.notNull().references("snippets.id").onDelete("cascade"))
    .addColumn("tag", "text", (c) => c.notNull())
    .addPrimaryKeyConstraint("snippet_tags_pk", ["snippet_id", "tag"])
    .execute();

  await db.schema.createTable("standups")
    .addColumn("id", "text", (c) => c.primaryKey())
    .addColumn("date", "text", (c) => c.notNull().unique())
    .addColumn("yesterday", "text", (c) => c.notNull().defaultTo(""))
    .addColumn("today", "text", (c) => c.notNull().defaultTo(""))
    .addColumn("blockers", "text", (c) => c.notNull().defaultTo(""))
    .addColumn("updated_at", "text", (c) => c.notNull())
    .execute();

  await db.schema.createTable("vault_items")
    .addColumn("id", "text", (c) => c.primaryKey())
    .addColumn("type", "text", (c) => c.notNull())
    .addColumn("name", "text", (c) => c.notNull())
    .addColumn("username", "text", (c) => c.notNull().defaultTo(""))
    .addColumn("secret_ciphertext", "text", (c) => c.notNull())
    .addColumn("secret_iv", "text", (c) => c.notNull())
    .addColumn("secret_tag", "text", (c) => c.notNull())
    .addColumn("favorite", "integer", (c) => c.notNull().defaultTo(0))
    .addColumn("expires", "text")
    .addColumn("created_at", "text", (c) => c.notNull())
    .execute();

  await db.schema.createTable("vault_meta")
    .addColumn("id", "integer", (c) => c.primaryKey())
    .addColumn("salt", "text", (c) => c.notNull())
    .addColumn("kdf_params", "text", (c) => c.notNull())
    .addColumn("verifier", "text", (c) => c.notNull())
    .execute();

  await db.schema.createTable("copilot_usage")
    .addColumn("id", "integer", (c) => c.primaryKey())
    .addColumn("tokens_in", "integer", (c) => c.notNull().defaultTo(0))
    .addColumn("tokens_out", "integer", (c) => c.notNull().defaultTo(0))
    .addColumn("reset_at", "text", (c) => c.notNull())
    .execute();

  await db.schema.createTable("copilot_messages")
    .addColumn("id", "text", (c) => c.primaryKey())
    .addColumn("role", "text", (c) => c.notNull())
    .addColumn("content", "text", (c) => c.notNull())
    .addColumn("tokens", "integer", (c) => c.notNull().defaultTo(0))
    .addColumn("created_at", "text", (c) => c.notNull())
    .execute();
}

export async function down(db: Kysely<unknown>): Promise<void> {
  for (const t of [
    "copilot_messages", "copilot_usage", "vault_meta", "vault_items", "standups", "snippet_tags", "snippets",
    "board_counters", "checklist_items", "task_tags", "tasks", "columns", "boards",
  ]) {
    await db.schema.dropTable(t).ifExists().execute();
  }
}
