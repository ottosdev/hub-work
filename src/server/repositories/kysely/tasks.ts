import type { Kysely } from "kysely";
import { computePosition } from "@/lib/position";
import type { ChecklistItem, Person, Priority, Task } from "@/lib/types";
import type { DB } from "../../db/client";
import type { Database, TasksTable } from "../../db/types";
import type { MoveInput, TaskInput, TaskPatch, TaskRepository } from "../types";
import { resolvePeople } from "./people";
import { bool, clampPriority, groupBy, int, nowIso, uid } from "./util";

type Q = Kysely<Database>;

export { computePosition };

async function hydrate(q: Q, rows: TasksTable[]): Promise<Task[]> {
  if (rows.length === 0) return [];
  const ids = rows.map((r) => r.id);
  const boardIds = [...new Set(rows.map((r) => r.board_id))];
  const [tags, people, items, boards] = await Promise.all([
    q.selectFrom("task_tags").selectAll().where("task_id", "in", ids).orderBy("tag").execute(),
    q.selectFrom("task_people").innerJoin("people", "people.id", "task_people.person_id")
      .select(["task_people.task_id", "people.id", "people.name"]).where("task_people.task_id", "in", ids)
      .orderBy("task_people.position").execute(), // PROP-02: ordem de inclusão (decisão 0012)
    q.selectFrom("checklist_items").selectAll().where("task_id", "in", ids).orderBy("position").execute(),
    q.selectFrom("boards").select(["id", "key"]).where("id", "in", boardIds).execute(),
  ]);
  const tagMap = groupBy(tags, (t) => t.task_id);
  const peopleMap = groupBy(people, (p) => p.task_id);
  const itemMap = groupBy(items, (t) => t.task_id);
  const keyMap = new Map(boards.map((b) => [b.id, b.key]));
  return rows.map((r) => ({
    id: r.id, boardId: r.board_id, columnId: r.column_id, number: r.number,
    key: `${keyMap.get(r.board_id) ?? "?"}-${r.number}`,
    title: r.title, description: r.description, priority: clampPriority(r.priority) as Priority, isBug: bool(r.is_bug), due: r.due,
    doneAt: r.done_at, prevColumnId: r.prev_column_id, position: r.position,
    createdAt: r.created_at, updatedAt: r.updated_at,
    tags: (tagMap.get(r.id) ?? []).map((t) => t.tag),
    people: (peopleMap.get(r.id) ?? []).map((p): Person => ({ id: p.id, name: p.name })),
    checklist: (itemMap.get(r.id) ?? []).map((c): ChecklistItem => ({ id: c.id, text: c.text, done: bool(c.done), position: c.position })),
  }));
}

async function getOne(q: Q, id: string): Promise<Task | null> {
  const row = await q.selectFrom("tasks").selectAll().where("id", "=", id).executeTakeFirst();
  return row ? (await hydrate(q, [row]))[0] : null;
}

/** Liga as pessoas à tarefa na ordem de inclusão; cria as que não existem (PROP-02). */
async function linkPeople(q: Q, taskId: string, names: string[]): Promise<void> {
  const people = await resolvePeople(q, names);
  if (people.length === 0) return;
  await q.insertInto("task_people").values(people.map((p, i) => ({ task_id: taskId, person_id: p.id, position: (i + 1) * 1024 }))).execute();
}

async function moveIn(q: Q, id: string, input: MoveInput): Promise<boolean> {
  const t = await q.selectFrom("tasks").selectAll().where("id", "=", id).executeTakeFirst();
  if (!t) return false;
  const target = await q.selectFrom("columns").selectAll().where("id", "=", input.columnId).executeTakeFirst();
  if (!target || target.board_id !== t.board_id) throw new Error("Coluna inválida para este quadro");
  const old = await q.selectFrom("columns").selectAll().where("id", "=", t.column_id).executeTakeFirst();
  const siblings = await q.selectFrom("tasks").select(["id", "position"]).where("column_id", "=", input.columnId)
    .where("id", "!=", id).orderBy("position").execute();
  let position = computePosition(siblings, input.beforeId, input.afterId);
  const gapTooSmall = siblings.some((s) => Math.abs(s.position - position) < 1e-9);
  if (gapTooSmall) {
    // renumera a coluna para reabrir espaço
    for (let i = 0; i < siblings.length; i++) {
      await q.updateTable("tasks").set({ position: (i + 1) * 1024 }).where("id", "=", siblings[i].id).execute();
    }
    const fresh = siblings.map((s, i) => ({ id: s.id, position: (i + 1) * 1024 }));
    position = computePosition(fresh, input.beforeId, input.afterId);
  }
  const wasDone = !!old && bool(old.is_done);
  const nowDone = bool(target.is_done);
  let doneAt = t.done_at;
  let prev = t.prev_column_id;
  if (nowDone && !wasDone) { doneAt = nowIso(); prev = t.column_id; }
  else if (!nowDone && wasDone) { doneAt = null; }
  await q.updateTable("tasks").set({ column_id: input.columnId, position, done_at: doneAt, prev_column_id: prev, updated_at: nowIso() })
    .where("id", "=", id).execute();
  return true;
}

export class KyselyTaskRepository implements TaskRepository {
  constructor(private db: DB) {}

  async list(filter: { boardId?: string } = {}): Promise<Task[]> {
    let q = this.db.selectFrom("tasks").selectAll();
    if (filter.boardId) q = q.where("board_id", "=", filter.boardId);
    const rows = await q.orderBy("position").execute();
    return hydrate(this.db, rows);
  }

  get(id: string) {
    return getOne(this.db, id);
  }

  async create(input: TaskInput): Promise<Task> {
    const id = await this.db.transaction().execute(async (trx) => {
      const cols = await trx.selectFrom("columns").selectAll().where("board_id", "=", input.boardId).orderBy("position").execute();
      if (cols.length === 0) throw new Error("Quadro sem colunas");
      // AC-10 / decisão 0016: sem coluna, a primeira não concluída que não seja a Bloqueada; só cai nela se não houver outra
      const fallback = cols.find((c) => !bool(c.is_done) && !bool(c.is_blocked)) ?? cols.find((c) => !bool(c.is_done));
      const col = (input.columnId ? cols.find((c) => c.id === input.columnId) : fallback) ?? cols[0];
      const counter = await trx.updateTable("board_counters").set((eb) => ({ next_number: eb("next_number", "+", 1) }))
        .where("board_id", "=", input.boardId).returning("next_number").executeTakeFirst();
      if (!counter) throw new Error("Contador do quadro não encontrado");
      const number = counter.next_number - 1;
      const last = await trx.selectFrom("tasks").select("position").where("column_id", "=", col.id).orderBy("position", "desc").limit(1).executeTakeFirst();
      const now = nowIso();
      const taskId = uid();
      await trx.insertInto("tasks").values({
        id: taskId, board_id: input.boardId, column_id: col.id, number, title: input.title,
        description: input.description ?? "", priority: clampPriority(input.priority), is_bug: int(!!input.isBug), due: input.due ?? null,
        done_at: bool(col.is_done) ? now : null, prev_column_id: null,
        position: last ? last.position + 1024 : 1024, created_at: now, updated_at: now,
      }).execute();
      const tags = [...new Set((input.tags ?? []).map((t) => t.trim()).filter(Boolean))];
      if (tags.length) await trx.insertInto("task_tags").values(tags.map((tag) => ({ task_id: taskId, tag }))).execute();
      await linkPeople(trx, taskId, input.people ?? []);
      const items = input.checklist ?? [];
      if (items.length) {
        await trx.insertInto("checklist_items").values(items.map((c, i) => ({
          id: uid(), task_id: taskId, text: c.text, done: int(!!c.done), position: (i + 1) * 1024,
        }))).execute();
      }
      return taskId;
    });
    return (await getOne(this.db, id))!;
  }

  async update(id: string, patch: TaskPatch): Promise<Task | null> {
    const ok = await this.db.transaction().execute(async (trx) => {
      const t = await trx.selectFrom("tasks").select("id").where("id", "=", id).executeTakeFirst();
      if (!t) return false;
      const set: Partial<TasksTable> = { updated_at: nowIso() };
      if (patch.title !== undefined) set.title = patch.title;
      if (patch.description !== undefined) set.description = patch.description;
      if (patch.priority !== undefined) set.priority = clampPriority(patch.priority);
      if (patch.isBug !== undefined) set.is_bug = int(patch.isBug);
      if (patch.due !== undefined) set.due = patch.due;
      await trx.updateTable("tasks").set(set).where("id", "=", id).execute();
      if (patch.columnId !== undefined) {
        const cur = await trx.selectFrom("tasks").select("column_id").where("id", "=", id).executeTakeFirstOrThrow();
        if (cur.column_id !== patch.columnId) await moveIn(trx, id, { columnId: patch.columnId });
      }
      if (patch.tags) {
        await trx.deleteFrom("task_tags").where("task_id", "=", id).execute();
        const tags = [...new Set(patch.tags.map((x) => x.trim()).filter(Boolean))];
        if (tags.length) await trx.insertInto("task_tags").values(tags.map((tag) => ({ task_id: id, tag }))).execute();
      }
      if (patch.people) {
        await trx.deleteFrom("task_people").where("task_id", "=", id).execute();
        await linkPeople(trx, id, patch.people);
      }
      if (patch.checklist) {
        await trx.deleteFrom("checklist_items").where("task_id", "=", id).execute();
        if (patch.checklist.length) {
          await trx.insertInto("checklist_items").values(patch.checklist.map((c, i) => ({
            id: c.id ?? uid(), task_id: id, text: c.text, done: int(c.done), position: (i + 1) * 1024,
          }))).execute();
        }
      }
      return true;
    });
    return ok ? getOne(this.db, id) : null;
  }

  async move(id: string, input: MoveInput): Promise<Task | null> {
    const ok = await this.db.transaction().execute((trx) => moveIn(trx, id, input));
    return ok ? getOne(this.db, id) : null;
  }

  async toggleDone(id: string): Promise<Task | null> {
    const ok = await this.db.transaction().execute(async (trx) => {
      const t = await trx.selectFrom("tasks").selectAll().where("id", "=", id).executeTakeFirst();
      if (!t) return false;
      const cols = await trx.selectFrom("columns").selectAll().where("board_id", "=", t.board_id).orderBy("position").execute();
      const cur = cols.find((c) => c.id === t.column_id);
      if (cur && bool(cur.is_done)) {
        const back = cols.find((c) => c.id === t.prev_column_id && !bool(c.is_done)) ?? cols.find((c) => !bool(c.is_done));
        if (!back) return true;
        return moveIn(trx, id, { columnId: back.id });
      }
      const done = cols.find((c) => bool(c.is_done));
      if (!done) throw new Error("Quadro sem coluna de conclusão");
      return moveIn(trx, id, { columnId: done.id });
    });
    return ok ? getOne(this.db, id) : null;
  }

  async delete(id: string): Promise<boolean> {
    const r = await this.db.deleteFrom("tasks").where("id", "=", id).executeTakeFirst();
    return Number(r.numDeletedRows) > 0;
  }
}
