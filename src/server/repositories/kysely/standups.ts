import type { Standup } from "@/lib/types";
import type { DB } from "../../db/client";
import type { StandupRepository } from "../types";
import { nowIso, uid } from "./util";

const map = (r: { id: string; date: string; yesterday: string; today: string; blockers: string; updated_at: string }): Standup => ({
  id: r.id, date: r.date, yesterday: r.yesterday, today: r.today, blockers: r.blockers, updatedAt: r.updated_at,
});

export class KyselyStandupRepository implements StandupRepository {
  constructor(private db: DB) {}

  async list(limit = 60) {
    return (await this.db.selectFrom("standups").selectAll().orderBy("date", "desc").limit(limit).execute()).map(map);
  }

  async getByDate(date: string) {
    const r = await this.db.selectFrom("standups").selectAll().where("date", "=", date).executeTakeFirst();
    return r ? map(r) : null;
  }

  async upsert(input: { date: string; yesterday: string; today: string; blockers: string }): Promise<Standup> {
    await this.db.transaction().execute(async (trx) => {
      const ex = await trx.selectFrom("standups").select("id").where("date", "=", input.date).executeTakeFirst();
      if (ex) {
        await trx.updateTable("standups").set({ yesterday: input.yesterday, today: input.today, blockers: input.blockers, updated_at: nowIso() }).where("id", "=", ex.id).execute();
      } else {
        await trx.insertInto("standups").values({ id: uid(), ...input, updated_at: nowIso() }).execute();
      }
    });
    return (await this.getByDate(input.date))!;
  }
}
