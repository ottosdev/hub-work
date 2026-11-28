import type { Snippet, SnippetKind } from "@/lib/types";
import type { DB } from "../../db/client";
import type { SnippetInput, SnippetRepository } from "../types";
import { groupBy, nowIso, uid } from "./util";

export class KyselySnippetRepository implements SnippetRepository {
  constructor(private db: DB) {}

  private async hydrate(rows: { id: string; kind: string; title: string; lang: string; code: string; created_at: string; updated_at: string }[]): Promise<Snippet[]> {
    if (!rows.length) return [];
    const tags = await this.db.selectFrom("snippet_tags").selectAll().where("snippet_id", "in", rows.map((r) => r.id)).orderBy("tag").execute();
    const by = groupBy(tags, (t) => t.snippet_id);
    return rows.map((r) => ({
      id: r.id, kind: r.kind as SnippetKind, title: r.title, lang: r.lang, code: r.code,
      tags: (by.get(r.id) ?? []).map((t) => t.tag), createdAt: r.created_at, updatedAt: r.updated_at,
    }));
  }

  async list(filter: { kind?: SnippetKind } = {}) {
    let q = this.db.selectFrom("snippets").selectAll();
    if (filter.kind) q = q.where("kind", "=", filter.kind);
    return this.hydrate(await q.orderBy("title").execute());
  }

  async get(id: string) {
    const row = await this.db.selectFrom("snippets").selectAll().where("id", "=", id).executeTakeFirst();
    return row ? (await this.hydrate([row]))[0] : null;
  }

  async create(input: SnippetInput): Promise<Snippet> {
    const id = uid();
    const now = nowIso();
    await this.db.transaction().execute(async (trx) => {
      await trx.insertInto("snippets").values({ id, kind: input.kind, title: input.title, lang: input.lang, code: input.code, created_at: now, updated_at: now }).execute();
      const tags = [...new Set(input.tags.map((t) => t.trim()).filter(Boolean))];
      if (tags.length) await trx.insertInto("snippet_tags").values(tags.map((tag) => ({ snippet_id: id, tag }))).execute();
    });
    return (await this.get(id))!;
  }

  async update(id: string, input: Partial<SnippetInput>): Promise<Snippet | null> {
    const ok = await this.db.transaction().execute(async (trx) => {
      const ex = await trx.selectFrom("snippets").select("id").where("id", "=", id).executeTakeFirst();
      if (!ex) return false;
      const { tags, ...rest } = input;
      await trx.updateTable("snippets").set({ ...rest, updated_at: nowIso() }).where("id", "=", id).execute();
      if (tags) {
        await trx.deleteFrom("snippet_tags").where("snippet_id", "=", id).execute();
        const clean = [...new Set(tags.map((t) => t.trim()).filter(Boolean))];
        if (clean.length) await trx.insertInto("snippet_tags").values(clean.map((tag) => ({ snippet_id: id, tag }))).execute();
      }
      return true;
    });
    return ok ? this.get(id) : null;
  }

  async delete(id: string) {
    const r = await this.db.deleteFrom("snippets").where("id", "=", id).executeTakeFirst();
    return Number(r.numDeletedRows) > 0;
  }
}
