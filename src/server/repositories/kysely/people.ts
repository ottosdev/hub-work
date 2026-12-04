import type { Kysely } from "kysely";
import { normalizePeople, personKey } from "@/lib/people";
import type { Person } from "@/lib/types";
import type { DB } from "../../db/client";
import type { Database } from "../../db/types";
import type { PersonRepository } from "../types";
import { nowIso, uid } from "./util";

type Q = Kysely<Database>;

/**
 * Liga cada nome a uma pessoa da lista própria, criando-a se não existir (PROP-02).
 * Roda dentro da transação da tarefa. O nome guardado é o digitado na primeira vez (decisão 0011).
 */
export async function resolvePeople(q: Q, names: string[]): Promise<Person[]> {
  const list = normalizePeople(names);
  if (list.length === 0) return [];
  const rows = await q.selectFrom("people").selectAll().where("name_key", "in", list.map(personKey)).execute();
  const byKey = new Map(rows.map((r) => [r.name_key, r]));
  const out: Person[] = [];
  for (const name of list) {
    const key = personKey(name);
    let row = byKey.get(key);
    if (!row) {
      row = { id: uid(), name, name_key: key, created_at: nowIso() };
      await q.insertInto("people").values(row).execute();
      byKey.set(key, row);
    }
    out.push({ id: row.id, name: row.name });
  }
  return out;
}

export class KyselyPersonRepository implements PersonRepository {
  constructor(private db: DB) {}

  async list(): Promise<Person[]> {
    const rows = await this.db.selectFrom("people").select(["id", "name"]).orderBy("name").execute();
    return rows.map((r) => ({ id: r.id, name: r.name }));
  }
}
