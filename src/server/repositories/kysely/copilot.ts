import type { CopilotMessage, CopilotUsage } from "@/lib/types";
import type { DB } from "../../db/client";
import type { CopilotUsageRepository } from "../types";
import { nowIso, uid } from "./util";

export const PRICE_IN_PER_M = 0.15;
export const PRICE_OUT_PER_M = 0.6;

/** Orçamento de tokens (COPILOT_TOKEN_LIMIT, padrão 100.000) usado para calcular o que falta. */
const tokenLimit = () => Math.max(1, Number(process.env.COPILOT_TOKEN_LIMIT) || 100_000);

export class KyselyCopilotUsageRepository implements CopilotUsageRepository {
  constructor(private db: DB) {}

  private async ensure() {
    await this.db.insertInto("copilot_usage").values({ id: 1, tokens_in: 0, tokens_out: 0, reset_at: nowIso() })
      .onConflict((oc) => oc.column("id").doNothing()).execute();
  }

  async getUsage(): Promise<CopilotUsage> {
    await this.ensure();
    const r = await this.db.selectFrom("copilot_usage").selectAll().where("id", "=", 1).executeTakeFirstOrThrow();
    const limit = tokenLimit();
    return {
      tokensIn: r.tokens_in, tokensOut: r.tokens_out, resetAt: r.reset_at, limit, remaining: Math.max(0, limit - r.tokens_in - r.tokens_out),
      costUsd: (r.tokens_in * PRICE_IN_PER_M + r.tokens_out * PRICE_OUT_PER_M) / 1_000_000,
    };
  }

  async addUsage(tokensIn: number, tokensOut: number) {
    await this.ensure();
    await this.db.updateTable("copilot_usage").set((eb) => ({
      tokens_in: eb("tokens_in", "+", tokensIn), tokens_out: eb("tokens_out", "+", tokensOut),
    })).where("id", "=", 1).execute();
    return this.getUsage();
  }

  async reset() {
    await this.ensure();
    await this.db.transaction().execute(async (trx) => {
      await trx.updateTable("copilot_usage").set({ tokens_in: 0, tokens_out: 0, reset_at: nowIso() }).where("id", "=", 1).execute();
      await trx.deleteFrom("copilot_messages").execute();
    });
    return this.getUsage();
  }

  async addMessage(m: { role: "user" | "assistant"; content: string; tokens: number }): Promise<CopilotMessage> {
    const row = { id: uid(), role: m.role, content: m.content, tokens: m.tokens, created_at: nowIso() };
    await this.db.insertInto("copilot_messages").values(row).execute();
    return { id: row.id, role: m.role, content: m.content, tokens: m.tokens, createdAt: row.created_at };
  }

  async listMessages(limit = 50): Promise<CopilotMessage[]> {
    const rows = await this.db.selectFrom("copilot_messages").selectAll().orderBy("created_at", "desc").limit(limit).execute();
    return rows.reverse().map((r) => ({ id: r.id, role: r.role as "user" | "assistant", content: r.content, tokens: r.tokens, createdAt: r.created_at }));
  }
}
