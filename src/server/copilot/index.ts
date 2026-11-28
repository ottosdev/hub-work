import { relativeDay } from "@/lib/dates";
import { plural } from "@/lib/text";
import type { CopilotReply } from "@/lib/types";
import type { Repositories } from "../repositories";
import { buildToday } from "../services/today";
import { GitHubModelsProvider } from "./github";
import { MockProvider } from "./mock";
import type { CopilotProvider, CopilotTools } from "./provider";

const SYSTEM_PROMPT_TOKENS = 64;
export const estimateTokens = (s: string) => Math.ceil(s.length / 4);

export function getProvider(): CopilotProvider {
  const name = process.env.COPILOT_PROVIDER ?? "mock";
  if (name === "mock") return new MockProvider();
  if (name === "github") return new GitHubModelsProvider();
  throw new Error(`COPILOT_PROVIDER "${name}" desconhecido (use "mock" ou "github")`);
}

function makeTools(repos: Repositories): CopilotTools {
  return {
    async createTask({ title, due, boardKey, priority }) {
      const boards = await repos.boards.list();
      const board = boards.find((b) => b.key === boardKey) ?? boards[0];
      if (!board) throw new Error("Nenhum quadro disponível");
      const t = await repos.tasks.create({ boardId: board.id, title, due, priority: priority ?? 2 });
      return { type: "task", taskId: t.id, boardId: t.boardId, key: t.key, title: t.title, due: t.due };
    },
    async readSummary() {
      const d = await buildToday(repos);
      const parts = [
        `${plural(d.overdue.length, "atrasada", "atrasadas")}, ${plural(d.today.length, "para hoje", "para hoje")} e ${plural(d.next7.length, "nos próximos 7 dias", "nos próximos 7 dias")}.`,
      ];
      const top = [...d.overdue, ...d.today].slice(0, 3);
      if (top.length) parts.push("Prioridades: " + top.map((t) => `${t.key} ${t.title} (${relativeDay(t.due!, d.date)})`).join("; ") + ".");
      const hot = d.expiring.filter((e) => e.daysLeft <= 3);
      if (hot.length) parts.push(`Atenção: ${hot.map((e) => `${e.name} vence ${relativeDay(e.expires, d.date)}`).join(", ")}.`);
      parts.push(`Anel do dia: ${d.ring.done}/${d.ring.total}.`);
      return parts.join(" ");
    },
  };
}

export async function runCopilot(repos: Repositories, message: string): Promise<CopilotReply> {
  const provider = getProvider();
  const result = await provider.respond(message, makeTools(repos));
  const tokensIn = result.usage?.tokensIn ?? SYSTEM_PROMPT_TOKENS + estimateTokens(message);
  const tokensOut = result.usage?.tokensOut ?? estimateTokens(result.reply);
  await repos.copilot.addMessage({ role: "user", content: message, tokens: tokensIn });
  await repos.copilot.addMessage({ role: "assistant", content: result.reply, tokens: tokensOut });
  const usage = await repos.copilot.addUsage(tokensIn, tokensOut);
  return { reply: result.reply, card: result.card, usage };
}
