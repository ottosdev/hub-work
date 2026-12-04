import type { Board, Column } from "@/lib/types";
import type { DB } from "../../db/client";
import type { BoardRepository } from "../types";
import { bool, groupBy, int, nowIso, uid } from "./util";

const toColumn = (c: { id: string; board_id: string; name: string; color: string; is_done: number; is_blocked: number; position: number }): Column => ({
  id: c.id, boardId: c.board_id, name: c.name, color: c.color, isDone: bool(c.is_done), isBlocked: bool(c.is_blocked), position: c.position,
});

export class KyselyBoardRepository implements BoardRepository {
  constructor(private db: DB) {}

  async list(): Promise<Board[]> {
    const boards = await this.db.selectFrom("boards").selectAll().orderBy("position").execute();
    const cols = await this.db.selectFrom("columns").selectAll().orderBy("position").execute();
    const by = groupBy(cols, (c) => c.board_id);
    return boards.map((b) => ({
      id: b.id, name: b.name, key: b.key, color: b.color, position: b.position, createdAt: b.created_at,
      columns: (by.get(b.id) ?? []).map(toColumn),
    }));
  }

  async get(id: string): Promise<Board | null> {
    return (await this.list()).find((b) => b.id === id) ?? null;
  }

  /** Cria o quadro com as 5 colunas padrão (Bloqueada entre Revisão e Concluído) e o contador de chaves, numa transação. */
  async create(input: { name: string; key: string; color: string }): Promise<Board> {
    const id = await this.db.transaction().execute(async (trx) => {
      const last = await trx.selectFrom("boards").select("position").orderBy("position", "desc").limit(1).executeTakeFirst();
      const boardId = uid();
      await trx.insertInto("boards").values({ id: boardId, name: input.name, key: input.key, color: input.color, position: (last?.position ?? 0) + 1024, created_at: nowIso() }).execute();
      const cols = [["Backlog", "stone", false, false], ["Em progresso", "slate", false, false], ["Revisão", "plum", false, false], ["Bloqueada", "ochre", false, true], ["Concluído", "sage", true, false]] as const; // PROP-04
      await trx.insertInto("columns").values(cols.map(([name, color, done, blocked], i) => ({ id: uid(), board_id: boardId, name, color, is_done: int(done), is_blocked: int(blocked), position: (i + 1) * 1024 }))).execute();
      await trx.insertInto("board_counters").values({ board_id: boardId, next_number: 1 }).execute();
      return boardId;
    });
    return (await this.get(id))!;
  }

  async updateColumn(id: string, patch: { name?: string; color?: string }): Promise<Column | null> {
    const set: Record<string, string> = {};
    if (patch.name !== undefined) set.name = patch.name;
    if (patch.color !== undefined) set.color = patch.color;
    if (Object.keys(set).length) await this.db.updateTable("columns").set(set).where("id", "=", id).execute();
    const row = await this.db.selectFrom("columns").selectAll().where("id", "=", id).executeTakeFirst();
    return row ? toColumn(row) : null;
  }
}
