import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { Kysely } from "kysely";
import { PATCH as movePatch } from "@/app/api/tasks/[id]/move/route";
import { POST as boardsPost } from "@/app/api/boards/route";
import { createDb, type DB } from "@/server/db/client";
import { makeMigrator, migrateDown, migrateToLatest } from "@/server/db/migrate";
import { ensureBlockedColumns } from "@/server/db/migrations/003_people_blocked_column";
import { createRepositories, type Repositories } from "@/server/repositories";
import { loadTasksWithBoard, summarizeBoards } from "@/server/services/today";
import { makeDb } from "./helpers";

const g = globalThis as unknown as { __workhubRepos?: Repositories };
const ISO = "2026-01-10T10:00:00.000Z";
type Loose = Kysely<Record<string, Record<string, unknown>>>;

/* ---------- banco antigo (só até a migration 002), montado à mão ---------- */
async function makeLegacyDb(): Promise<DB> {
  const pg = process.env.DB_DRIVER === "postgres";
  const db = pg ? createDb() : createDb({ driver: "sqlite", url: ":memory:" });
  if (pg) await migrateDown(db);
  const { error } = await makeMigrator(db).migrateTo("002_task_is_bug");
  if (error) throw error;
  return db;
}

interface LegacyCol { id: string; name: string; done?: boolean; position: number }
interface LegacyTask { id: string; col: string; number: number; title: string; position: number; doneAt?: string | null; prev?: string | null }

async function legacyBoard(db: DB, key: string, cols: LegacyCol[], tasks: LegacyTask[], nextNumber: number, boardPos = 1024) {
  const q = db as unknown as Loose;
  const boardId = `b-${key}`;
  await q.insertInto("boards").values({ id: boardId, name: key, key, color: "slate", position: boardPos, created_at: ISO }).execute();
  await q.insertInto("columns").values(cols.map((c) => ({
    id: c.id, board_id: boardId, name: c.name, color: "stone", is_done: c.done ? 1 : 0, position: c.position,
  }))).execute();
  if (tasks.length) {
    await q.insertInto("tasks").values(tasks.map((t) => ({
      id: t.id, board_id: boardId, column_id: t.col, number: t.number, title: t.title, description: "", priority: 2,
      due: null, done_at: t.doneAt ?? null, prev_column_id: t.prev ?? null, position: t.position, created_at: ISO, updated_at: ISO, is_bug: 0,
    }))).execute();
  }
  await q.insertInto("board_counters").values({ board_id: boardId, next_number: nextNumber }).execute();
  return boardId;
}

const std4 = (p: string): LegacyCol[] => [
  { id: `${p}-bl`, name: "Backlog", position: 1024 },
  { id: `${p}-ip`, name: "Em progresso", position: 2048 },
  { id: `${p}-rv`, name: "Revisão", position: 3072 },
  { id: `${p}-dn`, name: "Concluído", done: true, position: 4096 },
];

async function columnsOf(db: DB, boardId: string) {
  return db.selectFrom("columns").selectAll().where("board_id", "=", boardId).orderBy("position").execute();
}

/* ======================= T-13 · coluna Bloqueada no banco ======================= */
describe("coluna Bloqueada no banco", () => {
  let db: DB;
  afterEach(async () => { await db?.destroy(); });

  it("AC-01 quadro novo nasce com Bloqueada entre Revisão e Concluído", async () => {
    db = await makeDb();
    const repos = createRepositories(db);
    g.__workhubRepos = repos;
    const res = await boardsPost(new Request("http://x/api/boards", {
      method: "POST", body: JSON.stringify({ name: "Teste", key: "TST", color: "slate" }),
    }));
    expect(res.status).toBe(201);
    const board = await res.json();
    expect(board.key).toBe("TST");
    expect(board.columns.map((c: { name: string }) => c.name)).toEqual(["Backlog", "Em progresso", "Revisão", "Bloqueada", "Concluído"]);
    const blocked = board.columns.filter((c: { isBlocked: boolean }) => c.isBlocked);
    expect(blocked).toHaveLength(1);
    expect(blocked[0].name).toBe("Bloqueada");
    expect(blocked[0].isDone).toBe(false);
    expect(board.columns.filter((c: { isDone: boolean }) => c.isDone).map((c: { name: string }) => c.name)).toEqual(["Concluído"]);
    // persistido
    const again = (await repos.boards.get(board.id))!;
    expect(again.columns.map((c) => c.name)).toEqual(["Backlog", "Em progresso", "Revisão", "Bloqueada", "Concluído"]);
  });

  it("AC-02 quadro existente recebe Bloqueada vazia antes de Concluído, sem perder nada", async () => {
    db = await makeLegacyDb();
    const cols = std4("api");
    const boardId = await legacyBoard(db, "API", cols, [
      { id: "api-12", col: "api-ip", number: 12, title: "API-12", position: 2048 },
      { id: "api-3", col: "api-dn", number: 3, title: "API-3", position: 1024, doneAt: "2026-01-05T12:00:00.000Z", prev: "api-ip" },
    ], 13);
    await migrateToLatest(db);

    const after = await columnsOf(db, boardId);
    expect(after.map((c) => c.name)).toEqual(["Backlog", "Em progresso", "Revisão", "Bloqueada", "Concluído"]);
    const blocked = after.filter((c) => c.is_blocked === 1);
    expect(blocked).toHaveLength(1);
    expect(blocked[0].name).toBe("Bloqueada");
    expect(blocked[0].is_done).toBe(0);
    const doneIdx = after.findIndex((c) => c.is_done === 1);
    expect(after[doneIdx - 1].id).toBe(blocked[0].id);
    expect(after[doneIdx].id).toBe("api-dn");
    const inBlocked = await db.selectFrom("tasks").select("id").where("column_id", "=", blocked[0].id).execute();
    expect(inBlocked).toHaveLength(0);

    const t12 = await db.selectFrom("tasks").selectAll().where("id", "=", "api-12").executeTakeFirstOrThrow();
    expect(t12.column_id).toBe("api-ip");
    expect(t12.position).toBe(2048);
    const t3 = await db.selectFrom("tasks").selectAll().where("id", "=", "api-3").executeTakeFirstOrThrow();
    expect(t3.column_id).toBe("api-dn");
    expect(t3.done_at).toBe("2026-01-05T12:00:00.000Z");
    const counter = await db.selectFrom("board_counters").selectAll().where("board_id", "=", boardId).executeTakeFirstOrThrow();
    expect(counter.next_number).toBe(13);
  });

  it("AC-03 passo de dados e migrateToLatest de novo mantêm uma única Bloqueada", async () => {
    db = await makeLegacyDb();
    const boardId = await legacyBoard(db, "API", std4("api"), [], 1);
    await migrateToLatest(db);
    const before = await columnsOf(db, boardId);
    await ensureBlockedColumns(db);
    await ensureBlockedColumns(db);
    await migrateToLatest(db);
    const after = await columnsOf(db, boardId);
    expect(after).toEqual(before);
    expect(after.filter((c) => c.is_blocked === 1)).toHaveLength(1);
    expect(after).toHaveLength(5);
  });

  it("AC-21 coluna Bloqueada que já existia é aproveitada", async () => {
    db = await makeLegacyDb();
    const cols: LegacyCol[] = [
      { id: "ops-bl", name: "Backlog", position: 1024 },
      { id: "ops-ip", name: "Em progresso", position: 2048 },
      { id: "ops-blk", name: "Bloqueada", position: 3072 },
      { id: "ops-dn", name: "Concluído", done: true, position: 4096 },
    ];
    const boardId = await legacyBoard(db, "OPS", cols, [{ id: "ops-5", col: "ops-blk", number: 5, title: "OPS-5", position: 1024 }], 6);
    await migrateToLatest(db);
    const after = await columnsOf(db, boardId);
    expect(after.map((c) => c.name)).toEqual(["Backlog", "Em progresso", "Bloqueada", "Concluído"]);
    expect(after).toHaveLength(4);
    const blocked = after.filter((c) => c.is_blocked === 1);
    expect(blocked.map((c) => c.id)).toEqual(["ops-blk"]);
    expect(blocked[0].position).toBe(3072);
    const t = await db.selectFrom("tasks").select("column_id").where("id", "=", "ops-5").executeTakeFirstOrThrow();
    expect(t.column_id).toBe("ops-blk");
  });

  it("AC-22 Bloqueada renomeada para Impedida continua reconhecida", async () => {
    db = await makeDb();
    const repos = createRepositories(db);
    const board = await repos.boards.create({ name: "API", key: "API", color: "slate" });
    const blocked = board.columns.find((c) => c.isBlocked)!;
    await repos.boards.updateColumn(blocked.id, { name: "Impedida" });
    await ensureBlockedColumns(db);
    await migrateToLatest(db);
    const after = await columnsOf(db, board.id);
    expect(after).toHaveLength(5);
    expect(after.filter((c) => c.name === "Bloqueada")).toHaveLength(0);
    const marked = after.filter((c) => c.is_blocked === 1);
    expect(marked).toHaveLength(1);
    expect(marked[0].id).toBe(blocked.id);
    expect(marked[0].name).toBe("Impedida");
  });

  it("AC-21 Q11 'bloqueada ' com outra caixa e espaços é aproveitada", async () => {
    db = await makeLegacyDb();
    const cols = std4("q");
    cols[2] = { id: "q-rv", name: "bloqueada ", position: 3072 };
    const boardId = await legacyBoard(db, "QQQ", cols, [], 1);
    await migrateToLatest(db);
    const after = await columnsOf(db, boardId);
    expect(after).toHaveLength(4);
    expect(after.filter((c) => c.is_blocked === 1).map((c) => c.id)).toEqual(["q-rv"]);
  });

  it("AC-21 Q11 duas colunas Bloqueada: a primeira pela posição é a marcada, nenhuma é criada", async () => {
    db = await makeLegacyDb();
    const cols: LegacyCol[] = [
      { id: "d-bl", name: "Backlog", position: 1024 },
      { id: "d-b1", name: "Bloqueada", position: 2048 },
      { id: "d-b2", name: "Bloqueada", position: 3072 },
      { id: "d-dn", name: "Concluído", done: true, position: 4096 },
    ];
    const boardId = await legacyBoard(db, "DUP", cols, [], 1);
    await migrateToLatest(db);
    const after = await columnsOf(db, boardId);
    expect(after).toHaveLength(4);
    expect(after.filter((c) => c.is_blocked === 1).map((c) => c.id)).toEqual(["d-b1"]);
  });

  it("AC-21 Q11 a única 'Bloqueada' é a concluída: cria uma nova Bloqueada antes dela", async () => {
    db = await makeLegacyDb();
    const cols: LegacyCol[] = [
      { id: "c-bl", name: "Backlog", position: 1024 },
      { id: "c-ip", name: "Em progresso", position: 2048 },
      { id: "c-dn", name: "Bloqueada", done: true, position: 3072 },
    ];
    const boardId = await legacyBoard(db, "CDN", cols, [], 1);
    await migrateToLatest(db);
    const after = await columnsOf(db, boardId);
    expect(after).toHaveLength(4);
    const marked = after.filter((c) => c.is_blocked === 1);
    expect(marked).toHaveLength(1);
    expect(marked[0].id).not.toBe("c-dn");
    expect(marked[0].is_done).toBe(0);
    expect(marked[0].name).toBe("Bloqueada");
    const doneCol = after.find((c) => c.id === "c-dn")!;
    expect(doneCol.is_blocked).toBe(0);
    expect(after[after.findIndex((c) => c.id === "c-dn") - 1].id).toBe(marked[0].id);
  });

  it("AC-02 Q4 quadro sem coluna concluída recebe a Bloqueada no fim do quadro", async () => {
    db = await makeLegacyDb();
    const cols: LegacyCol[] = [
      { id: "n-bl", name: "Backlog", position: 1024 },
      { id: "n-ip", name: "Em progresso", position: 2048 },
    ];
    const boardId = await legacyBoard(db, "NDN", cols, [], 1);
    await migrateToLatest(db);
    const after = await columnsOf(db, boardId);
    expect(after.map((c) => c.name)).toEqual(["Backlog", "Em progresso", "Bloqueada"]);
    expect(after[2].is_blocked).toBe(1);
    expect(after[2].is_done).toBe(0);
  });
});

/* ======================= T-14 · regras com Bloqueada ======================= */
describe("regras com a coluna Bloqueada", () => {
  let db: DB;
  let repos: Repositories;
  beforeEach(async () => {
    db = await makeDb();
    repos = createRepositories(db);
    g.__workhubRepos = repos;
  });
  afterEach(async () => { await db.destroy(); });

  async function boardWith(key: string) {
    const b = await repos.boards.create({ name: key, key, color: "slate" });
    const col = (name: string) => b.columns.find((c) => c.name === name)!;
    return { b, backlog: col("Backlog"), doing: col("Em progresso"), review: col("Revisão"), blocked: b.columns.find((c) => c.isBlocked)!, done: col("Concluído") };
  }

  it("AC-04 mover card para Bloqueada mantém sem done_at e persiste", async () => {
    const { b, doing, blocked } = await boardWith("API");
    const t = await repos.tasks.create({ boardId: b.id, title: "API-12", columnId: doing.id });
    expect(t.doneAt).toBeNull();
    const moved = (await repos.tasks.move(t.id, { columnId: blocked.id }))!;
    expect(moved.columnId).toBe(blocked.id);
    expect(moved.doneAt).toBeNull();
    const reloaded = (await repos.tasks.get(t.id))!;
    expect(reloaded.columnId).toBe(blocked.id);
    expect(reloaded.doneAt).toBeNull();
    expect((await repos.tasks.list({ boardId: b.id })).find((x) => x.id === t.id)!.columnId).toBe(blocked.id);
  });

  it("AC-05 tirar card de Bloqueada para Em progresso, sem done_at", async () => {
    const { b, doing, blocked } = await boardWith("API");
    const t = await repos.tasks.create({ boardId: b.id, title: "API-12", columnId: blocked.id });
    const moved = (await repos.tasks.move(t.id, { columnId: doing.id }))!;
    expect(moved.columnId).toBe(doing.id);
    expect(moved.doneAt).toBeNull();
    expect((await repos.tasks.get(t.id))!.columnId).toBe(doing.id);
  });

  it("AC-06 mover para Bloqueada pela edição (columnId)", async () => {
    const { b, review, blocked } = await boardWith("API");
    const t = await repos.tasks.create({ boardId: b.id, title: "API-12", columnId: review.id });
    const updated = (await repos.tasks.update(t.id, { columnId: blocked.id }))!;
    expect(updated.columnId).toBe(blocked.id);
    expect(updated.doneAt).toBeNull();
    expect((await repos.tasks.get(t.id))!.columnId).toBe(blocked.id);
  });

  it("AC-07 Bloqueada de outro quadro é rejeitada com 400 e a tarefa não muda", async () => {
    const api = await boardWith("API");
    const web = await boardWith("WEB");
    const t = await repos.tasks.create({ boardId: api.b.id, title: "API-12", columnId: api.doing.id });
    const res = await movePatch(
      new Request(`http://x/api/tasks/${t.id}/move`, { method: "PATCH", body: JSON.stringify({ columnId: web.blocked.id }) }),
      { params: Promise.resolve({ id: t.id }) },
    );
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.error).toBe("Coluna inválida para este quadro");
    const after = (await repos.tasks.get(t.id))!;
    expect(after.columnId).toBe(api.doing.id);
    expect(after.boardId).toBe(api.b.id);
  });

  it("AC-08 concluir a partir de Bloqueada grava done_at e prev_column_id = Bloqueada", async () => {
    const { b, blocked, done } = await boardWith("API");
    const t = await repos.tasks.create({ boardId: b.id, title: "API-12", columnId: blocked.id });
    const closed = (await repos.tasks.toggleDone(t.id))!;
    expect(closed.columnId).toBe(done.id);
    expect(closed.doneAt).not.toBeNull();
    expect(closed.prevColumnId).toBe(blocked.id);
  });

  it("AC-09 reabrir tarefa que estava em Bloqueada volta para Bloqueada, sem done_at", async () => {
    const { b, blocked, done } = await boardWith("API");
    const t = await repos.tasks.create({ boardId: b.id, title: "API-12", columnId: blocked.id });
    await repos.tasks.toggleDone(t.id);
    const closed = (await repos.tasks.get(t.id))!;
    expect(closed.columnId).toBe(done.id);
    expect(closed.prevColumnId).toBe(blocked.id);
    const reopened = (await repos.tasks.toggleDone(t.id))!;
    expect(reopened.columnId).toBe(blocked.id);
    expect(reopened.doneAt).toBeNull();
  });

  it("AC-10 tarefa nova sem coluna vai para Backlog", async () => {
    const { b, backlog } = await boardWith("API");
    const t = await repos.tasks.create({ boardId: b.id, title: "Nova" });
    expect(t.columnId).toBe(backlog.id);
  });

  it("AC-10 Q1 Bloqueada aproveitada como primeira coluna: tarefa nova vai para a seguinte não concluída", async () => {
    await db.destroy();
    db = await makeLegacyDb();
    const cols: LegacyCol[] = [
      { id: "z-blk", name: "Bloqueada", position: 1024 },
      { id: "z-ip", name: "Em progresso", position: 2048 },
      { id: "z-dn", name: "Concluído", done: true, position: 3072 },
    ];
    const boardId = await legacyBoard(db, "ZZZ", cols, [], 1);
    await migrateToLatest(db);
    repos = createRepositories(db);
    g.__workhubRepos = repos;
    const t = await repos.tasks.create({ boardId, title: "Nova" });
    expect(t.columnId).toBe("z-ip");
  });

  it("AC-10 Q1 se Bloqueada é a única coluna não concluída, a tarefa nova cai nela", async () => {
    await db.destroy();
    db = await makeLegacyDb();
    const cols: LegacyCol[] = [
      { id: "y-blk", name: "Bloqueada", position: 1024 },
      { id: "y-dn", name: "Concluído", done: true, position: 2048 },
    ];
    const boardId = await legacyBoard(db, "YYY", cols, [], 1);
    await migrateToLatest(db);
    repos = createRepositories(db);
    g.__workhubRepos = repos;
    const t = await repos.tasks.create({ boardId, title: "Nova" });
    expect(t.columnId).toBe("y-blk");
  });

  it("AC-11 Bloqueada conta como aberta e aparece com 1 no resumo do quadro", async () => {
    const { b, backlog, doing, blocked, done } = await boardWith("API");
    await repos.tasks.create({ boardId: b.id, title: "a", columnId: backlog.id });
    await repos.tasks.create({ boardId: b.id, title: "b", columnId: doing.id });
    await repos.tasks.create({ boardId: b.id, title: "c", columnId: blocked.id });
    await repos.tasks.create({ boardId: b.id, title: "d", columnId: done.id });
    const { boards, tasks } = await loadTasksWithBoard(repos);
    const sum = summarizeBoards(boards, tasks, "2026-12-02").find((s) => s.id === b.id)!;
    expect(sum.open).toBe(3);
    expect(sum.done).toBe(1);
    expect(sum.columns.map((c) => c.name)).toEqual(["Backlog", "Em progresso", "Revisão", "Bloqueada", "Concluído"]);
    const seg = sum.columns.find((c) => c.id === blocked.id)!;
    expect(seg.name).toBe("Bloqueada");
    expect(seg.count).toBe(1);
    expect(seg.isDone).toBe(false);
  });

  it("AC-12 mover para Bloqueada só precisa da coluna, sem motivo nem formulário", async () => {
    const { b, doing, blocked } = await boardWith("API");
    const t = await repos.tasks.create({ boardId: b.id, title: "API-12", columnId: doing.id });
    const res = await movePatch(
      new Request(`http://x/api/tasks/${t.id}/move`, { method: "PATCH", body: JSON.stringify({ columnId: blocked.id }) }),
      { params: Promise.resolve({ id: t.id }) },
    );
    expect(res.status).toBe(200);
    const moved = await res.json();
    expect(moved.columnId).toBe(blocked.id);
    expect(moved.doneAt).toBeNull();
    expect((await repos.tasks.get(t.id))!.columnId).toBe(blocked.id);
  });
});
